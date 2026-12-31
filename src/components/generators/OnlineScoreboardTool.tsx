"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { copyText } from "@/lib/clipboard";
import { track } from "@/lib/track";
import {
  isToySfxEnabled,
  playToyBuzzer,
  playToyClick,
  playToyFlip,
  playToyWin,
} from "@/lib/toy/sfx";
import { exportToyCardBlob } from "@/lib/toy/shareCard";
import ToySoundToggle from "@/components/toy/ToySoundToggle";
import ToyPlayNextBar from "@/components/toy/ToyPlayNextBar";
import { TOY_PLAY_NEXT } from "@/data/toyPlayNext";
import {
  DEFAULT_TIMER_SECONDS,
  MAX_TEAMS,
  MAX_TITLE_LEN,
  MIN_TEAMS,
  PERIOD_LABELS,
  TEAM_PALETTES,
  TIMER_PRESETS,
  addTeam,
  applyScoreDelta,
  buildScoreboardTextSummary,
  clampCustomStep,
  clampTimerSeconds,
  createInitialScoreboard,
  createSnapshot,
  finalizeTeamName,
  formatClockMs,
  getPaletteById,
  popUndoSnapshot,
  pushUndoSnapshot,
  rankTeams,
  removeTeam,
  resetAllScores,
  sanitizePersistedState,
  stepPeriod,
  updateTeamColor,
  updateTeamName,
  type PeriodLabel,
  type PersistedScoreboardState,
  type ScoreboardSnapshot,
  type ScoreboardTeam,
} from "@/lib/onlineScoreboard";
import { renderScoreboardPosterBlob } from "@/lib/onlineScoreboardShareCanvas";

const TOOL = "online_scoreboard";
const PATH = "/online-scoreboard";
const STORAGE_KEY = "rt_online_scoreboard_v1";

const pillBase =
  "toy-press inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs sm:text-sm font-bold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--neon-cyan)]";
const pillActive =
  "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.16)] text-[#eefaff] shadow-[0_0_16px_rgba(0,229,255,0.16)]";
const pillIdle =
  "border-white/15 bg-white/[0.04] text-[#dbe4f7] hover:border-[var(--neon-cyan)]/55 hover:text-[#ffffff]";
const actionBtn =
  "toy-press inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-white/18 bg-white/[0.05] px-3.5 py-2 text-xs sm:text-sm font-bold text-[#f1f5ff] transition-colors hover:border-[var(--neon-cyan)]/60 hover:bg-[rgba(0,229,255,0.12)] hover:text-[#ffffff] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--neon-cyan)]";

function slugifyFilename(value: string): string {
  const clean = value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 44);
  return clean || "online-scoreboard";
}

function isEditableElement(target: EventTarget | null): boolean {
  if (!target || typeof target !== "object") return false;
  if (!("closest" in target) || typeof (target as Element).closest !== "function") return false;
  return Boolean(
    (target as Element).closest(
      'input, textarea, select, [contenteditable="true"], [contenteditable=""]',
    ),
  );
}

export default function OnlineScoreboardTool() {
  const initial = useMemo(() => createInitialScoreboard(), []);
  const [title, setTitle] = useState<string>(initial.title);
  const [teams, setTeams] = useState<ScoreboardTeam[]>(initial.teams);
  const [period, setPeriod] = useState<number>(initial.period);
  const [periodLabel, setPeriodLabel] = useState<PeriodLabel>(initial.periodLabel);
  const [customStep, setCustomStep] = useState<number>(initial.customStep);
  const [undoStack, setUndoStack] = useState<ScoreboardSnapshot[]>([]);

  // Per-team animation pulse counter & open color picker
  const [pulseMap, setPulseMap] = useState<Record<string, number>>({});
  const [colorPickerTeamId, setColorPickerTeamId] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState<boolean>(false);

  // Built-in drift-free countdown clock
  const [timerDurationSec, setTimerDurationSec] = useState<number>(DEFAULT_TIMER_SECONDS);
  const [timerRemainingMs, setTimerRemainingMs] = useState<number>(DEFAULT_TIMER_SECONDS * 1000);
  const [timerRunning, setTimerRunning] = useState<boolean>(false);
  const [timerFinished, setTimerFinished] = useState<boolean>(false);
  const [customMinInput, setCustomMinInput] = useState<string>("5");
  const [customSecInput, setCustomSecInput] = useState<string>("00");

  // Fullscreen & export UX
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [exportingPng, setExportingPng] = useState<boolean>(false);
  const [flash, setFlash] = useState<string>("");

  const stageRef = useRef<HTMLDivElement | null>(null);
  const hydratedRef = useRef<boolean>(false);
  const targetEpochRef = useRef<number | null>(null);
  const flashTimerRef = useRef<number | null>(null);

  const notify = useCallback((msg: string) => {
    setFlash(msg);
    if (flashTimerRef.current !== null) window.clearTimeout(flashTimerRef.current);
    flashTimerRef.current = window.setTimeout(() => setFlash(""), 2600);
  }, []);

  // Cleanup flash timeout on unmount
  useEffect(() => {
    return () => {
      if (flashTimerRef.current !== null) window.clearTimeout(flashTimerRef.current);
    };
  }, []);

  // One-time hydration from localStorage (deferred via microtask for clean React 19 lint & 0 SSR mismatch)
  useEffect(() => {
    let live = true;
    void Promise.resolve().then(() => {
      if (!live) return;
      try {
        const raw = window.localStorage?.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = sanitizePersistedState(JSON.parse(raw));
          if (parsed) {
            setTitle(parsed.title);
            setTeams(parsed.teams);
            setPeriod(parsed.period);
            setPeriodLabel(parsed.periodLabel);
            setCustomStep(parsed.customStep);
            setTimerDurationSec(parsed.timerDurationSec);
            setTimerRemainingMs(parsed.timerRemainingMs);
            setCustomMinInput(String(Math.floor(parsed.timerDurationSec / 60)));
            setCustomSecInput(String(parsed.timerDurationSec % 60).padStart(2, "0"));
          }
        }
      } catch {
        /* ignore malformed or blocked storage */
      } finally {
        hydratedRef.current = true;
      }
    });
    return () => {
      live = false;
    };
  }, []);

  // Auto-save state to localStorage after hydration
  useEffect(() => {
    if (!hydratedRef.current) return;
    try {
      const payload: PersistedScoreboardState = {
        title,
        teams,
        period,
        periodLabel,
        customStep,
        timerDurationSec,
        timerRemainingMs,
      };
      window.localStorage?.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      /* storage quota / private mode */
    }
  }, [title, teams, period, periodLabel, customStep, timerDurationSec, timerRemainingMs]);

  // Drift-free countdown clock loop anchored to target epoch
  useEffect(() => {
    if (!timerRunning) return;
    if (targetEpochRef.current === null) {
      targetEpochRef.current = Date.now() + timerRemainingMs;
    }

    const tick = () => {
      if (targetEpochRef.current === null) return;
      const left = Math.max(0, targetEpochRef.current - Date.now());
      setTimerRemainingMs(left);
      if (left <= 0) {
        targetEpochRef.current = null;
        setTimerRunning(false);
        setTimerFinished(true);
        playToyBuzzer();
        notify("Time up! Buzzer triggered.");
      }
    };

    const id = window.setInterval(tick, 100);
    return () => window.clearInterval(id);
  }, [timerRunning, timerRemainingMs, notify]);

  const rankedTeams = useMemo(() => rankTeams(teams), [teams]);
  const rankById = useMemo(() => {
    const map = new Map<string, (typeof rankedTeams)[number]>();
    for (const r of rankedTeams) map.set(r.id, r);
    return map;
  }, [rankedTeams]);

  const pushHistory = useCallback(
    (label: string) => {
      setUndoStack((prev) =>
        pushUndoSnapshot(prev, createSnapshot({ teams, period, periodLabel }, label)),
      );
    },
    [teams, period, periodLabel],
  );

  const handleScoreDelta = useCallback(
    (teamId: string, delta: number) => {
      setConfirmReset(false);
      pushHistory(delta > 0 ? `+${delta} score` : `${delta} score`);
      setTeams((prev) => applyScoreDelta(prev, teamId, delta));
      setPulseMap((prev) => ({ ...prev, [teamId]: (prev[teamId] ?? 0) + 1 }));
      if (delta > 0) {
        playToyFlip();
      } else {
        playToyClick();
      }
      track("online_scoreboard_use", { action: "score", delta, teams: teams.length });
    },
    [pushHistory, teams.length],
  );

  const handleUndo = useCallback(() => {
    setConfirmReset(false);
    setUndoStack((prev) => {
      const { snapshot, remaining } = popUndoSnapshot(prev);
      if (!snapshot) return prev;
      setTeams(snapshot.teams);
      setPeriod(snapshot.period);
      setPeriodLabel(snapshot.periodLabel);
      playToyClick();
      notify(`Undid ${snapshot.label}`);
      return remaining;
    });
  }, [notify]);

  // Global keyboard shortcuts: Ctrl/Cmd+Z for Undo, Escape to exit Fullscreen
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isFullscreen) {
        setIsFullscreen(false);
        if (document.fullscreenElement) {
          void document.exitFullscreen().catch(() => {});
        }
        return;
      }
      if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === "z") {
        if (isEditableElement(e.target)) return;
        e.preventDefault();
        handleUndo();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleUndo, isFullscreen]);

  // Sync native fullscreen exit (e.g. browser Esc)
  useEffect(() => {
    const onFsChange = () => {
      if (!document.fullscreenElement) {
        setIsFullscreen(false);
      }
    };
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  const handleAddTeam = useCallback(() => {
    if (teams.length >= MAX_TEAMS) return;
    setConfirmReset(false);
    pushHistory("add team");
    setTeams((prev) => addTeam(prev));
    playToyClick();
    track("online_scoreboard_use", { action: "add_team", teams: teams.length + 1 });
  }, [pushHistory, teams.length]);

  const handleRemoveTeam = useCallback(
    (teamId: string) => {
      if (teams.length <= MIN_TEAMS) return;
      setConfirmReset(false);
      pushHistory("remove team");
      setTeams((prev) => removeTeam(prev, teamId));
      setColorPickerTeamId((curr) => (curr === teamId ? null : curr));
      playToyClick();
    },
    [pushHistory, teams.length],
  );

  const handleStepPeriod = useCallback(
    (delta: number) => {
      pushHistory(`${periodLabel} change`);
      setPeriod((prev) => stepPeriod(prev, delta));
      playToyClick();
    },
    [periodLabel, pushHistory],
  );

  const handleConfirmResetScores = useCallback(() => {
    pushHistory("reset scores");
    setTeams((prev) => resetAllScores(prev));
    setPeriod(1);
    setConfirmReset(false);
    playToyClick();
    notify("Scores & round reset (Undo available)");
    track("online_scoreboard_use", { action: "reset_scores", teams: teams.length });
  }, [notify, pushHistory, teams.length]);

  // Countdown clock actions
  const handleSelectTimerPreset = useCallback((seconds: number) => {
    targetEpochRef.current = null;
    setTimerRunning(false);
    setTimerFinished(false);
    setTimerDurationSec(seconds);
    setTimerRemainingMs(seconds * 1000);
    setCustomMinInput(String(Math.floor(seconds / 60)));
    setCustomSecInput(String(seconds % 60).padStart(2, "0"));
    playToyClick();
    track("online_scoreboard_timer", { action: "preset", seconds });
  }, []);

  const handleApplyCustomTimer = useCallback(() => {
    const mins = Number.parseInt(customMinInput || "0", 10);
    const secs = Number.parseInt(customSecInput || "0", 10);
    const total = clampTimerSeconds(mins, secs);
    targetEpochRef.current = null;
    setTimerRunning(false);
    setTimerFinished(false);
    setTimerDurationSec(total);
    setTimerRemainingMs(total * 1000);
    setCustomMinInput(String(Math.floor(total / 60)));
    setCustomSecInput(String(total % 60).padStart(2, "0"));
    playToyClick();
    notify(`Clock set to ${formatClockMs(total * 1000)}`);
    track("online_scoreboard_timer", { action: "custom_set", seconds: total });
  }, [customMinInput, customSecInput, notify]);

  const handleToggleTimer = useCallback(() => {
    if (timerRunning) {
      const left =
        targetEpochRef.current !== null
          ? Math.max(0, targetEpochRef.current - Date.now())
          : timerRemainingMs;
      targetEpochRef.current = null;
      setTimerRemainingMs(left);
      setTimerRunning(false);
      playToyClick();
      track("online_scoreboard_timer", { action: "pause" });
      return;
    }

    const startFromMs = timerRemainingMs <= 0 ? timerDurationSec * 1000 : timerRemainingMs;
    setTimerFinished(false);
    setTimerRemainingMs(startFromMs);
    targetEpochRef.current = Date.now() + startFromMs;
    setTimerRunning(true);
    playToyClick();
    track("online_scoreboard_timer", { action: "start", seconds: Math.round(startFromMs / 1000) });
  }, [timerDurationSec, timerRemainingMs, timerRunning]);

  const handleResetTimer = useCallback(() => {
    targetEpochRef.current = null;
    setTimerRunning(false);
    setTimerFinished(false);
    setTimerRemainingMs(timerDurationSec * 1000);
    playToyClick();
    track("online_scoreboard_timer", { action: "reset" });
  }, [timerDurationSec]);

  const handleTestBuzzer = useCallback(() => {
    if (!isToySfxEnabled()) {
      notify("Turn Sound on to hear the buzzer horn");
      return;
    }
    playToyBuzzer();
    notify("Buzzer horn tested");
  }, [notify]);

  // Fullscreen toggle with native API + fixed overlay fallback
  const handleToggleFullscreen = useCallback(async () => {
    if (!isFullscreen) {
      setIsFullscreen(true);
      playToyClick();
      track("online_scoreboard_fullscreen", { enabled: true });
      try {
        if (
          stageRef.current &&
          typeof stageRef.current.requestFullscreen === "function" &&
          !document.fullscreenElement
        ) {
          await stageRef.current.requestFullscreen();
        }
      } catch {
        /* fixed fullscreen overlay remains active */
      }
      return;
    }

    setIsFullscreen(false);
    playToyClick();
    track("online_scoreboard_fullscreen", { enabled: false });
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      }
    } catch {
      /* ignore */
    }
  }, [isFullscreen]);

  // Export 1080x1350 PNG match report card
  const handleDownloadPng = useCallback(async () => {
    if (exportingPng) return;
    setExportingPng(true);
    try {
      const blob = await renderScoreboardPosterBlob({
        title,
        teams,
        period,
        periodLabel,
        clockRemainingMs: timerRemainingMs,
      });
      const filename = `${slugifyFilename(title)}-scoreboard.png`;
      const res = await exportToyCardBlob(
        blob,
        filename,
        buildScoreboardTextSummary({ title, teams, period, periodLabel, clockRemainingMs: timerRemainingMs }),
        { preferDownload: true },
      );
      if (res.status === "downloaded" || res.status === "copied_and_downloaded" || res.status === "native") {
        playToyWin();
        notify("Downloaded 1080×1350 PNG score card");
        track("online_scoreboard_download", { format: "png", teams: teams.length });
        track("toy_card_download", { tool_type: TOOL, status: res.status });
      } else if (res.status === "failed") {
        notify("PNG export unavailable in this browser");
      }
    } finally {
      setExportingPng(false);
    }
  }, [exportingPng, notify, period, periodLabel, teams, timerRemainingMs, title]);

  // Copy plain-text scoreboard summary
  const handleCopySummary = useCallback(async () => {
    const summary = buildScoreboardTextSummary({
      title,
      teams,
      period,
      periodLabel,
      clockRemainingMs: timerRemainingMs,
    });
    const ok = await copyText(summary);
    playToyClick();
    notify(ok ? "Copied text score summary" : "Copy blocked by browser");
    if (ok) {
      track("online_scoreboard_download", { format: "text", teams: teams.length });
    }
  }, [notify, period, periodLabel, teams, timerRemainingMs, title]);

  const gridColsClass =
    teams.length === 2
      ? "grid-cols-1 sm:grid-cols-2"
      : teams.length === 3
        ? "grid-cols-1 sm:grid-cols-3"
        : teams.length === 4
          ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-2"
          : teams.length <= 6
            ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"
            : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4";

  const clockDisplay = formatClockMs(timerRemainingMs);
  const clockLow = timerRunning && timerRemainingMs > 0 && timerRemainingMs <= 10_000;

  return (
    <section
      aria-label="Online Scoreboard Studio"
      data-online-scoreboard-studio="true"
      className="mx-auto max-w-5xl px-4 sm:px-6 pb-8"
    >
      {/* Above-the-fold GEO hard-boundary capsule */}
      <div
        data-scoreboard-hard-boundary="true"
        className="mb-4 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1.5 rounded-2xl border border-[var(--neon-cyan)]/30 bg-[rgba(0,229,255,0.07)] px-3.5 py-2 text-center text-xs sm:text-[13px] font-semibold text-[#e6f9ff]"
      >
        <span>100% Free</span>
        <span aria-hidden="true" className="text-[var(--neon-cyan)]">·</span>
        <span>No Sign-Up</span>
        <span aria-hidden="true" className="text-[var(--neon-cyan)]">·</span>
        <span>Fullscreen TV &amp; Classroom Mode</span>
        <span aria-hidden="true" className="text-[var(--neon-cyan)]">·</span>
        <span>No Watermark</span>
        <span aria-hidden="true" className="text-[var(--neon-cyan)]">·</span>
        <span>Auto-Saved Locally</span>
      </div>

      {/* Main Scoreboard Stage (also serves as Fullscreen TV container) */}
      <div
        ref={stageRef}
        data-scoreboard-stage="true"
        data-fullscreen={isFullscreen ? "true" : "false"}
        className={
          isFullscreen
            ? "fixed inset-0 z-50 flex flex-col justify-between overflow-y-auto bg-[#060914] p-4 sm:p-8"
            : "glass-card relative overflow-hidden rounded-3xl border border-white/15 bg-[#0b1024]/92 p-4 sm:p-6 shadow-[0_24px_60px_rgba(0,0,0,0.45)]"
        }
      >
        {/* Top Match Bar: Title, Round/Period, Undo, Reset, Sound, Fullscreen */}
        <div className="flex flex-col gap-3 border-b border-white/12 pb-4">
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex min-w-0 flex-1 items-center gap-2">
              <input
                type="text"
                value={title}
                maxLength={MAX_TITLE_LEN}
                onChange={(e) => setTitle(e.target.value)}
                aria-label="Match title"
                data-scoreboard-title-input="true"
                placeholder="Match Title"
                className="min-w-0 flex-1 rounded-xl border border-white/15 bg-[#070b18] px-3 py-2 text-sm sm:text-base font-extrabold text-[#f8fafc] placeholder:text-[#94a3b8] focus:border-[var(--neon-cyan)] focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <ToySoundToggle toolType={TOOL} />

              <button
                type="button"
                onClick={handleToggleFullscreen}
                data-scoreboard-fullscreen-btn="true"
                aria-pressed={isFullscreen}
                className={`${pillBase} ${isFullscreen ? pillActive : pillIdle}`}
              >
                <span aria-hidden="true">{isFullscreen ? "✕" : "⛶"}</span>
                <span>{isFullscreen ? "Exit Fullscreen (Esc)" : "Fullscreen"}</span>
              </button>
            </div>
          </div>

          {/* Round/Period Counter + Undo + Add Team + Reset */}
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            {/* Period / Round controls */}
            <div
              data-scoreboard-period="true"
              className="inline-flex flex-wrap items-center gap-1.5 rounded-xl border border-white/14 bg-[#070b18] px-2.5 py-1.5"
            >
              <label htmlFor="sb-period-label" className="sr-only">
                Round or period label
              </label>
              <select
                id="sb-period-label"
                value={periodLabel}
                onChange={(e) => setPeriodLabel(e.target.value as PeriodLabel)}
                className="rounded-lg bg-[#101834] px-2 py-1 text-xs font-bold text-[#e2e8f0] border border-white/10 focus:border-[var(--neon-cyan)] focus:outline-none"
              >
                {PERIOD_LABELS.map((lbl) => (
                  <option key={lbl} value={lbl} className="bg-[#0b1024] text-[#f8fafc]">
                    {lbl}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => handleStepPeriod(-1)}
                disabled={period <= 1}
                aria-label={`Decrease ${periodLabel}`}
                data-period-dec="true"
                className="toy-press inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-white/[0.05] text-sm font-extrabold text-[#f8fafc] disabled:opacity-40 hover:border-[var(--neon-cyan)]/60"
              >
                −
              </button>
              <span
                data-period-value="true"
                className="min-w-[2ch] text-center font-mono text-sm font-black tabular-nums text-[#00e5ff]"
              >
                {period}
              </span>
              <button
                type="button"
                onClick={() => handleStepPeriod(1)}
                aria-label={`Increase ${periodLabel}`}
                data-period-inc="true"
                className="toy-press inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-white/[0.05] text-sm font-extrabold text-[#f8fafc] hover:border-[var(--neon-cyan)]/60"
              >
                +
              </button>
            </div>

            {/* Undo, Add Team, Reset Scores */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleUndo}
                disabled={undoStack.length === 0}
                data-scoreboard-undo="true"
                title="Undo last score change (Ctrl+Z / Cmd+Z)"
                className={`${pillBase} ${pillIdle} disabled:opacity-45 disabled:cursor-not-allowed`}
              >
                <span aria-hidden="true">↩</span>
                <span>Undo{undoStack.length > 0 ? ` (${undoStack.length})` : ""}</span>
              </button>

              <button
                type="button"
                onClick={handleAddTeam}
                disabled={teams.length >= MAX_TEAMS}
                data-scoreboard-add-team="true"
                className={`${pillBase} ${pillActive} disabled:opacity-45 disabled:cursor-not-allowed`}
              >
                <span aria-hidden="true">+</span>
                <span>Add Team ({teams.length}/{MAX_TEAMS})</span>
              </button>

              {!confirmReset ? (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  data-scoreboard-reset-btn="true"
                  className={`${pillBase} border-rose-400/35 bg-rose-500/10 text-[#fecdd3] hover:border-rose-400/70 hover:bg-rose-500/20`}
                >
                  Reset Scores
                </button>
              ) : (
                <div className="inline-flex items-center gap-1.5 rounded-xl border border-rose-400/60 bg-rose-950/80 px-2.5 py-1">
                  <span className="text-xs font-bold text-[#ffe4e6]">Zero all?</span>
                  <button
                    type="button"
                    onClick={handleConfirmResetScores}
                    data-scoreboard-reset-confirm="true"
                    className="toy-press rounded-lg bg-rose-500 px-2.5 py-1 text-xs font-extrabold text-white hover:bg-rose-400"
                  >
                    Confirm
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="toy-press rounded-lg border border-white/20 px-2 py-1 text-xs font-bold text-[#e2e8f0] hover:bg-white/10"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Built-in Match Countdown Clock & Buzzer Bar */}
        <div
          data-scoreboard-clock-panel="true"
          className={`mt-4 rounded-2xl border px-3.5 py-3 sm:px-4 transition-colors ${
            timerFinished
              ? "border-rose-400/80 bg-rose-950/45"
              : clockLow
                ? "border-amber-400/70 bg-amber-950/35"
                : "border-white/12 bg-[#070b18]/90"
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            {/* Digital clock readout + Start/Pause/Reset */}
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2.5">
                <span className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#b4c2df]">
                  Game Clock
                </span>
                <span
                  data-scoreboard-clock-display="true"
                  aria-live="off"
                  className={`font-mono font-black tabular-nums tracking-tight ${
                    isFullscreen ? "text-4xl sm:text-5xl" : "text-2xl sm:text-3xl"
                  } ${
                    timerFinished
                      ? "text-[#fda4af]"
                      : clockLow
                        ? "text-[#fde68a]"
                        : "text-[#f8fafc]"
                  }`}
                >
                  {clockDisplay}
                </span>
                {timerFinished && (
                  <span
                    data-scoreboard-time-up="true"
                    className="rounded-full bg-rose-500 px-2.5 py-0.5 text-[11px] font-black uppercase tracking-wider text-white"
                  >
                    Time Up!
                  </span>
                )}
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleToggleTimer}
                  data-clock-toggle="true"
                  className={`${pillBase} ${
                    timerRunning
                      ? "border-amber-300/70 bg-amber-400/20 text-[#fef3c7]"
                      : "border-emerald-400/60 bg-emerald-500/20 text-[#d1fae5] hover:bg-emerald-500/30"
                  }`}
                >
                  {timerRunning ? "⏸ Pause" : "▶ Start"}
                </button>
                <button
                  type="button"
                  onClick={handleResetTimer}
                  data-clock-reset="true"
                  className={`${pillBase} ${pillIdle}`}
                >
                  ↺ Reset
                </button>
                <button
                  type="button"
                  onClick={handleTestBuzzer}
                  data-clock-buzzer-test="true"
                  className={`${pillBase} ${pillIdle} hidden sm:inline-flex`}
                  title="Preview countdown buzzer horn (requires Sound on)"
                >
                  🔔 Buzzer
                </button>
              </div>
            </div>

            {/* Presets & custom MM:SS (hidden in fullscreen to keep TV display spotless) */}
            {!isFullscreen && (
              <div className="flex flex-wrap items-center gap-1.5">
                {TIMER_PRESETS.map((preset) => {
                  const active = timerDurationSec === preset.seconds;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => handleSelectTimerPreset(preset.seconds)}
                      data-clock-preset={preset.label}
                      className={`toy-press min-h-9 rounded-lg border px-2.5 py-1 font-mono text-xs font-bold tabular-nums transition-colors ${
                        active
                          ? "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.16)] text-[#e6faff]"
                          : "border-white/12 bg-white/[0.04] text-[#cbd5e1] hover:border-white/30 hover:text-white"
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}

                <div className="inline-flex items-center gap-1 rounded-lg border border-white/14 bg-[#0d142c] px-2 py-1">
                  <label htmlFor="sb-clock-min" className="sr-only">
                    Custom minutes
                  </label>
                  <input
                    id="sb-clock-min"
                    type="number"
                    min={0}
                    max={99}
                    value={customMinInput}
                    onChange={(e) => setCustomMinInput(e.target.value.slice(0, 2))}
                    className="w-10 rounded bg-[#070b18] px-1 py-0.5 text-center font-mono text-xs font-bold text-[#f8fafc] focus:outline-none focus:ring-1 focus:ring-[var(--neon-cyan)]"
                  />
                  <span className="font-mono text-xs font-bold text-[#94a3b8]">:</span>
                  <label htmlFor="sb-clock-sec" className="sr-only">
                    Custom seconds
                  </label>
                  <input
                    id="sb-clock-sec"
                    type="number"
                    min={0}
                    max={59}
                    value={customSecInput}
                    onChange={(e) => setCustomSecInput(e.target.value.slice(0, 2))}
                    className="w-10 rounded bg-[#070b18] px-1 py-0.5 text-center font-mono text-xs font-bold text-[#f8fafc] focus:outline-none focus:ring-1 focus:ring-[var(--neon-cyan)]"
                  />
                  <button
                    type="button"
                    onClick={handleApplyCustomTimer}
                    data-clock-custom-apply="true"
                    className="toy-press rounded-md bg-[rgba(0,229,255,0.2)] px-2 py-0.5 text-xs font-extrabold text-[#e6faff] hover:bg-[rgba(0,229,255,0.32)]"
                  >
                    Set
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Tactile Flip Scoreboard Grid (2–8 Teams) */}
        <div
          data-scoreboard-grid="true"
          className={`mt-4 grid gap-3.5 sm:gap-4 ${gridColsClass} ${isFullscreen ? "my-auto py-4" : ""}`}
        >
          {teams.map((team, idx) => {
            const palette = getPaletteById(team.colorId);
            const rankInfo = rankById.get(team.id);
            const isLeader = Boolean(rankInfo?.isLeader);
            const isTiedLeader = Boolean(rankInfo?.isTiedLeader);
            const pulseKey = pulseMap[team.id] ?? 0;
            const pickerOpen = colorPickerTeamId === team.id;
            const compactCards = teams.length >= 5 && !isFullscreen;

            return (
              <div
                key={team.id}
                data-team-card={team.id}
                data-team-index={idx}
                className="relative flex min-w-0 flex-col rounded-2xl border bg-[#0d142c]/95 p-3.5 sm:p-4 transition-colors"
                style={{
                  borderColor: isLeader ? palette.accent : "rgba(255, 255, 255, 0.14)",
                  boxShadow: isLeader ? `0 0 28px ${palette.accent}24` : undefined,
                }}
              >
                {/* Top team color strip */}
                <div
                  aria-hidden="true"
                  className="mb-3 h-1.5 w-full rounded-full"
                  style={{ backgroundColor: palette.swatch }}
                />

                {/* Team header row: editable name, color dot, remove */}
                <div className="mb-2.5 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setColorPickerTeamId((curr) => (curr === team.id ? null : team.id))}
                    aria-label={`Change color for ${team.name}`}
                    aria-expanded={pickerOpen}
                    data-team-color-btn={team.id}
                    className="toy-press h-7 w-7 shrink-0 rounded-full border-2 border-white/50 shadow-inner"
                    style={{ backgroundColor: palette.swatch }}
                    title={`Color: ${palette.label}`}
                  />

                  <input
                    type="text"
                    value={team.name}
                    maxLength={28}
                    onChange={(e) => setTeams((prev) => updateTeamName(prev, team.id, e.target.value))}
                    onBlur={() => setTeams((prev) => finalizeTeamName(prev, team.id))}
                    aria-label={`Team ${idx + 1} name`}
                    data-team-name-input={team.id}
                    className="min-w-0 flex-1 rounded-lg border border-transparent bg-transparent px-1.5 py-1 text-base sm:text-lg font-extrabold text-[#f8fafc] hover:border-white/15 focus:border-[var(--neon-cyan)] focus:bg-[#070b18] focus:outline-none"
                  />

                  {isLeader && (
                    <span
                      data-team-leader-badge="true"
                      className="shrink-0 rounded-full border border-amber-300/60 bg-amber-400/20 px-2 py-0.5 text-[11px] font-extrabold text-[#fef08a]"
                    >
                      🏆 #1
                    </span>
                  )}
                  {isTiedLeader && (
                    <span className="shrink-0 rounded-full border border-cyan-300/50 bg-cyan-400/15 px-2 py-0.5 text-[11px] font-extrabold text-[#cffafe]">
                      Tied
                    </span>
                  )}

                  {teams.length > MIN_TEAMS && !isFullscreen && (
                    <button
                      type="button"
                      onClick={() => handleRemoveTeam(team.id)}
                      aria-label={`Remove ${team.name}`}
                      data-team-remove={team.id}
                      className="toy-press inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/12 bg-white/[0.04] text-sm font-bold text-[#cbd5e1] hover:border-rose-400/60 hover:text-[#fda4af]"
                    >
                      ×
                    </button>
                  )}
                </div>

                {/* Expandable 8-color swatch bar */}
                {pickerOpen && (
                  <div
                    role="group"
                    aria-label={`Color presets for ${team.name}`}
                    className="mb-3 flex flex-wrap items-center gap-1.5 rounded-xl border border-white/12 bg-[#070b18] p-2"
                  >
                    {TEAM_PALETTES.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => {
                          setTeams((prev) => updateTeamColor(prev, team.id, p.id));
                          setColorPickerTeamId(null);
                          playToyClick();
                        }}
                        aria-label={p.label}
                        className={`toy-press h-7 w-7 rounded-full border-2 ${
                          team.colorId === p.id ? "border-white scale-110" : "border-transparent opacity-85 hover:opacity-100"
                        }`}
                        style={{ backgroundColor: p.swatch }}
                      />
                    ))}
                  </div>
                )}

                {/* Mechanical Split-Flap Score Tile (tap to +1) */}
                <button
                  type="button"
                  onClick={() => handleScoreDelta(team.id, 1)}
                  data-team-score-tile={team.id}
                  aria-label={`${team.name} score ${team.score}. Click to add 1 point`}
                  className={`scoreboard-flip-tile toy-press relative my-1 flex w-full flex-col items-center justify-center overflow-hidden rounded-2xl border bg-[#060a17] px-3 transition-colors hover:border-white/35 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--neon-cyan)] ${
                    isFullscreen
                      ? teams.length <= 2
                        ? "min-h-[240px] sm:min-h-[300px]"
                        : "min-h-[156px] sm:min-h-[190px]"
                      : compactCards
                        ? "min-h-[124px]"
                        : "min-h-[156px] sm:min-h-[184px]"
                  }`}
                  style={{ borderColor: `${palette.accent}55` }}
                >
                  {/* Mechanical split-flap horizontal seam */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-1/2 h-[2px] -translate-y-1/2 bg-black/75 shadow-[0_1px_0_rgba(255,255,255,0.12)]"
                  />
                  {/* Subtle top glossy half */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/[0.06] to-transparent"
                  />
                  <span
                    key={`${team.id}-${pulseKey}`}
                    data-team-score-value={team.id}
                    className={`scoreboard-flip-digit relative z-10 font-mono font-black tabular-nums leading-none tracking-tight select-none ${
                      isFullscreen
                        ? teams.length <= 2
                          ? "text-8xl sm:text-[9.5rem]"
                          : "text-6xl sm:text-8xl"
                        : compactCards
                          ? "text-5xl sm:text-6xl"
                          : "text-7xl sm:text-8xl"
                    }`}
                    style={{ color: palette.digit }}
                  >
                    {team.score}
                  </span>
                </button>

                {/* Quick tactile score buttons (-1, +1, +2, +3, +custom) */}
                <div className="mt-3 grid grid-cols-5 gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleScoreDelta(team.id, -1)}
                    data-team-btn-minus1={team.id}
                    aria-label={`Subtract 1 from ${team.name}`}
                    className="toy-press min-h-11 rounded-xl border border-white/15 bg-white/[0.04] font-mono text-sm sm:text-base font-extrabold text-[#e2e8f0] hover:border-rose-400/60 hover:bg-rose-500/15 hover:text-white"
                  >
                    −1
                  </button>
                  <button
                    type="button"
                    onClick={() => handleScoreDelta(team.id, 1)}
                    data-team-btn-plus1={team.id}
                    aria-label={`Add 1 to ${team.name}`}
                    className="toy-press min-h-11 rounded-xl border font-mono text-sm sm:text-base font-black text-[#06101c] shadow-sm hover:brightness-110"
                    style={{
                      backgroundColor: palette.swatch,
                      borderColor: palette.swatch,
                    }}
                  >
                    +1
                  </button>
                  <button
                    type="button"
                    onClick={() => handleScoreDelta(team.id, 2)}
                    data-team-btn-plus2={team.id}
                    aria-label={`Add 2 to ${team.name}`}
                    className="toy-press min-h-11 rounded-xl border border-white/15 bg-white/[0.06] font-mono text-sm sm:text-base font-extrabold text-[#f8fafc] hover:border-[var(--neon-cyan)]/60 hover:bg-[rgba(0,229,255,0.14)]"
                  >
                    +2
                  </button>
                  <button
                    type="button"
                    onClick={() => handleScoreDelta(team.id, 3)}
                    data-team-btn-plus3={team.id}
                    aria-label={`Add 3 to ${team.name}`}
                    className="toy-press min-h-11 rounded-xl border border-white/15 bg-white/[0.06] font-mono text-sm sm:text-base font-extrabold text-[#f8fafc] hover:border-[var(--neon-cyan)]/60 hover:bg-[rgba(0,229,255,0.14)]"
                  >
                    +3
                  </button>
                  <button
                    type="button"
                    onClick={() => handleScoreDelta(team.id, customStep)}
                    data-team-btn-custom={team.id}
                    aria-label={`Add ${customStep} to ${team.name}`}
                    className="toy-press min-h-11 rounded-xl border border-white/15 bg-white/[0.06] font-mono text-xs sm:text-sm font-extrabold text-[#e0faff] hover:border-[var(--neon-cyan)]/60 hover:bg-[rgba(0,229,255,0.14)]"
                  >
                    +{customStep}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom Export & Custom Step Toolbar */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/12 pt-4">
          {/* Custom step input */}
          <div className="inline-flex items-center gap-2 rounded-xl border border-white/14 bg-[#070b18] px-3 py-1.5">
            <label htmlFor="sb-custom-step" className="text-xs font-bold text-[#cbd5e1]">
              Custom Step:
            </label>
            <input
              id="sb-custom-step"
              type="number"
              min={1}
              max={100}
              value={customStep}
              onChange={(e) => setCustomStep(clampCustomStep(Number.parseInt(e.target.value || "1", 10)))}
              data-scoreboard-custom-step="true"
              className="w-14 rounded-lg border border-white/15 bg-[#0f1731] px-2 py-1 text-center font-mono text-xs font-extrabold text-[#f8fafc] focus:border-[var(--neon-cyan)] focus:outline-none"
            />
            <span className="hidden sm:inline text-xs text-[#b4c2df]">
              Tap any score tile for +1 · Ctrl/⌘+Z to Undo
            </span>
          </div>

          {/* Export PNG + Copy Text Summary */}
          {!isFullscreen && (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleDownloadPng}
                disabled={exportingPng}
                data-scoreboard-download-png="true"
                className={`${actionBtn} border-[var(--neon-cyan)]/50 bg-[rgba(0,229,255,0.12)] text-[#e6faff]`}
              >
                <span aria-hidden="true">🖼️</span>
                <span>{exportingPng ? "Rendering PNG…" : "Save 1080×1350 PNG"}</span>
              </button>

              <button
                type="button"
                onClick={handleCopySummary}
                data-scoreboard-copy-text="true"
                className={actionBtn}
              >
                <span aria-hidden="true">📋</span>
                <span>Copy Score Summary</span>
              </button>
            </div>
          )}
        </div>

        {/* Fixed-height status toast bar (reserved space prevents any CLS) */}
        <div
          aria-live="polite"
          data-scoreboard-flash="true"
          className="mt-2 min-h-[20px] text-center text-xs font-semibold text-[#7df9ff]"
        >
          {flash}
        </div>
      </div>

      {/* 3-Card Play Next Discovery Bar (reuses keep_playing_click + toy_next_click) */}
      <ToyPlayNextBar
        from={PATH}
        toolType={TOOL}
        items={TOY_PLAY_NEXT[PATH]}
        heading="Play Next · Match & Classroom Toolkit"
      />
    </section>
  );
}
