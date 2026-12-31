"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { copyText } from "@/lib/clipboard";
import { track } from "@/lib/track";
import { playToyClick, playToyFlip, playToyWin } from "@/lib/toy/sfx";
import { exportToyCardBlob } from "@/lib/toy/shareCard";
import ToySoundToggle from "@/components/toy/ToySoundToggle";
import ToyPlayNextBar from "@/components/toy/ToyPlayNextBar";
import { TOY_PLAY_NEXT } from "@/data/toyPlayNext";
import {
  BYE_INDEX,
  COURT_LABEL_OPTIONS,
  DEFAULT_PRESET,
  MAX_TEAMS,
  MAX_TEAM_NAME_LEN,
  MAX_TITLE_LEN,
  MIN_TEAMS,
  ROUND_ROBIN_PRESETS,
  SCORING_PRESETS,
  buildRoundRobinCsv,
  computeStandings,
  countScoredMatches,
  deserializeRoundRobinShare,
  generateRoundRobinSchedule,
  moveTeam,
  parseScoreValue,
  parseTeamLines,
  sanitizeScoreInput,
  serializeRoundRobinShare,
  shuffleTeams,
  type RoundRobinFormat,
  type RoundRobinPreset,
  type RoundRobinRound,
  type ScoreMap,
  type ScoringPresetId,
  type ScoringRules,
} from "@/lib/roundRobin";
import { renderRoundRobinPosterBlob } from "@/lib/roundRobinShareCanvas";

const TOOL = "round_robin_generator";
const PATH = "/round-robin-generator";
const STORAGE_KEY = "rt_round_robin_v1";

interface PersistedState {
  title: string;
  teams: string[];
  format: RoundRobinFormat;
  courtEnabled: boolean;
  courtLabel: string;
  courtCount: number;
  scoringPreset: ScoringPresetId;
  rules: ScoringRules;
  scores: ScoreMap;
}

const pillBase =
  "toy-press inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs sm:text-sm font-semibold transition-colors";
const pillActive =
  "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.14)] text-[#e0faff] shadow-[0_0_16px_rgba(0,229,255,0.16)]";
const pillIdle =
  "border-white/12 bg-white/[0.03] text-[#cbd5e1] hover:border-[var(--neon-cyan)]/45 hover:text-[#eef2ff]";
const actionBtn =
  "toy-press inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-3.5 py-2 text-xs sm:text-sm font-bold text-[#eef2ff] transition-colors hover:border-[var(--neon-cyan)]/60 hover:bg-[rgba(0,229,255,0.1)] hover:text-[#e0faff]";

function slugifyFilename(value: string): string {
  const clean = value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 48);
  return clean || "round-robin-schedule";
}

function shortLabel(name: string, maxLen = 10): string {
  const trimmed = name.trim();
  if (trimmed.length <= maxLen) return trimmed;
  return `${trimmed.slice(0, maxLen - 1)}…`;
}

/** Interactive SVG Circle-Method diagram visualizing Seat 1 anchored & seats 2..M rotating clockwise. */
function CircleRotationDiagram({
  round,
  teams,
  highlightedTeam,
}: {
  round: RoundRobinRound;
  teams: readonly string[];
  highlightedTeam: number | null;
}) {
  const order = round.circleOrder;
  const m = order.length;

  // For larger tournaments (>16 slots), render a clean, legible pair-matrix strip instead of cramped SVG nodes.
  if (m > 16) {
    return (
      <div className="rounded-2xl border border-white/10 bg-[#0b1022]/90 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <p className="text-xs font-bold uppercase tracking-wider text-[var(--neon-cyan)]">
            Circle Method · Round {round.round} Rotation ({m} seats)
          </p>
          <span className="text-xs text-[#b4bfd8]">
            Seat #1 anchored ({teams[order[0]] ?? "Seed 1"}) · Seats 2–{m} rotated clockwise
          </span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 text-xs">
          {round.matches.map((match) => {
            const active =
              highlightedTeam !== null &&
              (match.home === highlightedTeam || match.away === highlightedTeam);
            return (
              <div
                key={match.id}
                className={`rounded-lg border px-2.5 py-2 ${
                  active
                    ? "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.12)] text-[#eef2ff]"
                    : "border-white/10 bg-white/[0.03] text-[#cbd5e1]"
                }`}
              >
                <p className="truncate font-semibold">{teams[match.home]}</p>
                <p className="text-[11px] text-[#94a3b8]">vs</p>
                <p className="truncate font-semibold">{teams[match.away]}</p>
              </div>
            );
          })}
          {round.bye !== null && (
            <div className="rounded-lg border border-amber-400/40 bg-amber-950/60 px-2.5 py-2 text-amber-200">
              <p className="text-[11px] font-bold uppercase">Auto BYE</p>
              <p className="truncate font-semibold">{teams[round.bye]}</p>
            </div>
          )}
        </div>
      </div>
    );
  }

  const cx = 210;
  const cy = 148;
  const rx = 148;
  const ry = 104;

  const points = order.map((teamIdx, pos) => {
    const angle = -Math.PI / 2 + (2 * Math.PI * pos) / m;
    return {
      pos,
      teamIdx,
      x: cx + rx * Math.cos(angle),
      y: cy + ry * Math.sin(angle),
    };
  });

  const half = m / 2;

  return (
    <div className="rounded-2xl border border-white/10 bg-[#0b1022]/90 p-3.5 sm:p-4">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
        <p className="text-xs font-bold uppercase tracking-wider text-[var(--neon-cyan)]">
          Circle Rotation · Round {round.round}
        </p>
        <p className="text-xs text-[#b4bfd8]">
          Seat 1 stays fixed · Seats 2–{m} rotate clockwise ↻
        </p>
      </div>
      <div className="mx-auto max-w-[440px]">
        <svg
          viewBox="0 0 420 296"
          role="img"
          aria-label={`Circle-Method pairing diagram for Round ${round.round}`}
          className="h-auto w-full select-none"
        >
          {/* Orbit ring */}
          <ellipse
            cx={cx}
            cy={cy}
            rx={rx}
            ry={ry}
            fill="none"
            stroke="rgba(148, 163, 184, 0.22)"
            strokeWidth="1.5"
            strokeDasharray="5 5"
          />

          {/* Pairing lines connecting position k and m - 1 - k */}
          {Array.from({ length: half }, (_, k) => {
            const pA = points[k];
            const pB = points[m - 1 - k];
            const isByeLine = pA.teamIdx === BYE_INDEX || pB.teamIdx === BYE_INDEX;
            const isFocus =
              highlightedTeam !== null &&
              (pA.teamIdx === highlightedTeam || pB.teamIdx === highlightedTeam);
            return (
              <line
                key={`${k}-${m - 1 - k}`}
                x1={pA.x}
                y1={pA.y}
                x2={pB.x}
                y2={pB.y}
                stroke={
                  isFocus
                    ? "#00e5ff"
                    : isByeLine
                      ? "rgba(251, 191, 36, 0.55)"
                      : "rgba(177, 78, 255, 0.55)"
                }
                strokeWidth={isFocus ? "2.8" : "1.8"}
                strokeDasharray={isByeLine ? "4 4" : undefined}
              />
            );
          })}

          {/* Nodes */}
          {points.map((pt) => {
            const isAnchor = pt.pos === 0;
            const isBye = pt.teamIdx === BYE_INDEX;
            const isHighlighted = highlightedTeam !== null && pt.teamIdx === highlightedTeam;
            const label = isBye ? "BYE" : shortLabel(teams[pt.teamIdx] ?? `T${pt.teamIdx + 1}`, m > 10 ? 7 : 10);
            const pillW = Math.max(54, Math.min(96, label.length * 7.2 + 20));
            const pillH = 26;

            return (
              <g key={`${pt.pos}-${pt.teamIdx}`} transform={`translate(${pt.x}, ${pt.y})`}>
                <rect
                  x={-pillW / 2}
                  y={-pillH / 2}
                  width={pillW}
                  height={pillH}
                  rx={13}
                  fill={
                    isBye
                      ? "#3b2708"
                      : isHighlighted
                        ? "#0a3345"
                        : isAnchor
                          ? "#112840"
                          : "#151b33"
                  }
                  stroke={
                    isBye
                      ? "#fbbf24"
                      : isHighlighted || isAnchor
                        ? "#00e5ff"
                        : "rgba(255,255,255,0.22)"
                  }
                  strokeWidth={isAnchor || isHighlighted ? "2" : "1.2"}
                />
                <text
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill={isBye ? "#fde68a" : "#eef2ff"}
                  fontSize={m > 12 ? "10" : "11"}
                  fontWeight="700"
                  fontFamily="ui-sans-serif, system-ui, sans-serif"
                >
                  {isAnchor ? `★ ${label}` : label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}

export default function RoundRobinGeneratorTool() {
  const [title, setTitle] = useState<string>(DEFAULT_PRESET.title);
  const [teams, setTeams] = useState<string[]>([...DEFAULT_PRESET.teams]);
  const [bulkText, setBulkText] = useState<string>(DEFAULT_PRESET.teams.join("\n"));
  const [overLimitCount, setOverLimitCount] = useState<number>(0);
  const [rosterTab, setRosterTab] = useState<"paste" | "seeds">("paste");
  const [newTeamName, setNewTeamName] = useState<string>("");
  const [dragIndex, setDragIndex] = useState<number | null>(null);

  const [format, setFormat] = useState<RoundRobinFormat>(DEFAULT_PRESET.format);
  const [courtEnabled, setCourtEnabled] = useState<boolean>(DEFAULT_PRESET.courtEnabled);
  const [courtLabel, setCourtLabel] = useState<string>(DEFAULT_PRESET.courtLabel);
  const [courtCount, setCourtCount] = useState<number>(DEFAULT_PRESET.courtCount);
  const [scoringPreset, setScoringPreset] = useState<ScoringPresetId>(DEFAULT_PRESET.scoringPreset);
  const [rules, setRules] = useState<ScoringRules>(SCORING_PRESETS[DEFAULT_PRESET.scoringPreset].rules);

  const [scores, setScores] = useState<ScoreMap>({});
  const [activePresetId, setActivePresetId] = useState<string>(DEFAULT_PRESET.id);
  const [selectedRound, setSelectedRound] = useState<number | "all">("all");
  const [circleRound, setCircleRound] = useState<number>(1);
  const [showCircle, setShowCircle] = useState<boolean>(true);
  const [filterTeam, setFilterTeam] = useState<number | "all">("all");
  const [flash, setFlash] = useState<string>("");
  const [exportingPng, setExportingPng] = useState<boolean>(false);

  const hydratedRef = useRef(false);
  const flashTimerRef = useRef<number | null>(null);

  const notify = useCallback((msg: string) => {
    setFlash(msg);
    if (flashTimerRef.current !== null) window.clearTimeout(flashTimerRef.current);
    flashTimerRef.current = window.setTimeout(() => setFlash(""), 2600);
  }, []);

  // One-time hydration from ?rr=... share link OR localStorage (deferred via microtask for clean React 19 effect lint).
  useEffect(() => {
    let live = true;
    void Promise.resolve().then(() => {
      if (!live) return;
      const params = new URLSearchParams(window.location.search);
      const shared = deserializeRoundRobinShare(params.get("rr"));
      if (shared) {
        setTitle(shared.title);
        setTeams(shared.teams);
        setBulkText(shared.teams.join("\n"));
        setFormat(shared.format);
        setCourtEnabled(shared.courtEnabled);
        setCourtLabel(shared.courtLabel);
        setCourtCount(shared.courtCount);
        setScoringPreset(shared.scoringPreset);
        setRules(shared.rules);
        setActivePresetId("");
        setScores({});
        hydratedRef.current = true;
        track("shared_result_open", { tool_type: TOOL, locale: "en" });
        return;
      }

      try {
        const raw = window.localStorage?.getItem(STORAGE_KEY);
        if (raw) {
          const saved = JSON.parse(raw) as Partial<PersistedState>;
          if (Array.isArray(saved.teams) && saved.teams.length >= MIN_TEAMS && saved.teams.length <= MAX_TEAMS) {
            const cleanTeams = saved.teams.map((s) => String(s).trim().slice(0, MAX_TEAM_NAME_LEN)).filter(Boolean);
            if (cleanTeams.length >= MIN_TEAMS) {
              setTitle(String(saved.title ?? DEFAULT_PRESET.title).slice(0, MAX_TITLE_LEN));
              setTeams(cleanTeams);
              setBulkText(cleanTeams.join("\n"));
              setFormat(saved.format === "double" ? "double" : "single");
              setCourtEnabled(saved.courtEnabled !== false);
              setCourtLabel(String(saved.courtLabel ?? "Court").slice(0, 18) || "Court");
              if (Number.isInteger(saved.courtCount) && (saved.courtCount as number) >= 1 && (saved.courtCount as number) <= 16) {
                setCourtCount(saved.courtCount as number);
              }
              if (saved.scoringPreset === "soccer" || saved.scoringPreset === "win2" || saved.scoringPreset === "custom") {
                setScoringPreset(saved.scoringPreset);
              }
              if (saved.rules && Number.isFinite(saved.rules.win) && Number.isFinite(saved.rules.draw) && Number.isFinite(saved.rules.loss)) {
                setRules({
                  win: Math.round(saved.rules.win),
                  draw: Math.round(saved.rules.draw),
                  loss: Math.round(saved.rules.loss),
                });
              }
              if (saved.scores && typeof saved.scores === "object") {
                const cleanScores: ScoreMap = {};
                for (const [k, v] of Object.entries(saved.scores)) {
                  if (v && typeof v === "object") {
                    cleanScores[k] = {
                      home: sanitizeScoreInput(String(v.home ?? "")),
                      away: sanitizeScoreInput(String(v.away ?? "")),
                    };
                  }
                }
                setScores(cleanScores);
              }
              setActivePresetId("");
            }
          }
        }
      } catch {
        /* localStorage disabled or malformed */
      }
      hydratedRef.current = true;
    });
    return () => {
      live = false;
      if (flashTimerRef.current !== null) window.clearTimeout(flashTimerRef.current);
    };
  }, []);

  // Auto-persist tournament & live scores to localStorage after hydration.
  useEffect(() => {
    if (!hydratedRef.current) return;
    try {
      const state: PersistedState = {
        title,
        teams,
        format,
        courtEnabled,
        courtLabel,
        courtCount,
        scoringPreset,
        rules,
        scores,
      };
      window.localStorage?.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* storage quota or privacy mode */
    }
  }, [title, teams, format, courtEnabled, courtLabel, courtCount, scoringPreset, rules, scores]);

  const schedule = useMemo(
    () =>
      generateRoundRobinSchedule(teams, {
        format,
        courtEnabled,
        courtLabel,
        courtCount,
      }),
    [teams, format, courtEnabled, courtLabel, courtCount],
  );

  const standings = useMemo(
    () => computeStandings(teams, schedule.rounds, scores, rules),
    [teams, schedule.rounds, scores, rules],
  );

  const scoredCount = useMemo(
    () => countScoredMatches(schedule.rounds, scores),
    [schedule.rounds, scores],
  );

  const safeCircleRound = schedule.totalRounds > 0 ? Math.min(circleRound, schedule.totalRounds) : 1;
  const currentCircleObj = schedule.rounds[safeCircleRound - 1] ?? null;
  const activeFilterTeam = filterTeam !== "all" && filterTeam < teams.length ? filterTeam : null;

  const visibleRounds = useMemo(() => {
    if (selectedRound === "all") return schedule.rounds;
    const target = schedule.rounds.find((r) => r.round === selectedRound);
    return target ? [target] : schedule.rounds;
  }, [schedule.rounds, selectedRound]);

  const syncTeams = useCallback((nextTeams: string[], clearScores = true) => {
    const clamped = nextTeams.slice(0, MAX_TEAMS);
    setTeams(clamped);
    setBulkText(clamped.join("\n"));
    setOverLimitCount(Math.max(0, nextTeams.length - MAX_TEAMS));
    setActivePresetId("");
    setSelectedRound("all");
    setCircleRound(1);
    setFilterTeam("all");
    if (clearScores) setScores({});
  }, []);

  const applyPreset = (preset: RoundRobinPreset) => {
    playToyFlip();
    setTitle(preset.title);
    setTeams([...preset.teams]);
    setBulkText(preset.teams.join("\n"));
    setOverLimitCount(0);
    setFormat(preset.format);
    setCourtEnabled(preset.courtEnabled);
    setCourtLabel(preset.courtLabel);
    setCourtCount(preset.courtCount);
    setScoringPreset(preset.scoringPreset);
    setRules(SCORING_PRESETS[preset.scoringPreset].rules);
    setScores({});
    setActivePresetId(preset.id);
    setSelectedRound("all");
    setCircleRound(1);
    setFilterTeam("all");
    notify(`Loaded ${preset.label}`);
    track("round_robin_generator_use", {
      tool_type: TOOL,
      preset: preset.id,
      team_count: preset.teams.length,
      format: preset.format,
      locale: "en",
    });
  };

  const handleBulkChange = (raw: string) => {
    setBulkText(raw);
    const parsed = parseTeamLines(raw);
    setTeams(parsed.teams);
    setOverLimitCount(parsed.overLimitCount);
    setActivePresetId("");
    setSelectedRound("all");
    setCircleRound(1);
    setFilterTeam("all");
    setScores({});
  };

  const handleAddTeam = () => {
    const clean = newTeamName.trim().slice(0, MAX_TEAM_NAME_LEN);
    if (!clean) return;
    if (teams.length >= MAX_TEAMS) {
      notify(`Maximum ${MAX_TEAMS} teams reached`);
      return;
    }
    playToyClick();
    syncTeams([...teams, clean], true);
    setNewTeamName("");
  };

  const handleRemoveTeam = (index: number) => {
    if (teams.length <= MIN_TEAMS) {
      notify(`At least ${MIN_TEAMS} teams required`);
      return;
    }
    playToyClick();
    syncTeams(
      teams.filter((_, i) => i !== index),
      true,
    );
  };

  const handleMoveTeam = (from: number, to: number) => {
    if (to < 0 || to >= teams.length || from === to) return;
    playToyClick();
    syncTeams(moveTeam(teams, from, to), true);
  };

  const handleShuffleSeeds = () => {
    if (teams.length < MIN_TEAMS) return;
    playToyFlip();
    syncTeams(shuffleTeams(teams), true);
    notify("Seeds shuffled");
    track("generate_success", { tool_type: TOOL, action: "shuffle_seeds", team_count: teams.length, locale: "en" });
    track("round_robin_generator_use", { tool_type: TOOL, action: "shuffle_seeds", team_count: teams.length, format, locale: "en" });
  };

  const handleFormatChange = (nextFormat: RoundRobinFormat) => {
    if (nextFormat === format) return;
    playToyClick();
    setFormat(nextFormat);
    setSelectedRound("all");
    setCircleRound(1);
    track("round_robin_generator_use", {
      tool_type: TOOL,
      action: "toggle_format",
      format: nextFormat,
      team_count: teams.length,
      locale: "en",
    });
  };

  const handleScoringPreset = (preset: ScoringPresetId) => {
    playToyClick();
    setScoringPreset(preset);
    if (preset !== "custom") {
      setRules(SCORING_PRESETS[preset].rules);
    }
  };

  const handleRuleInput = (field: keyof ScoringRules, raw: string) => {
    const parsed = Number(raw);
    const val = Number.isFinite(parsed) ? Math.max(-10, Math.min(20, Math.round(parsed))) : 0;
    setScoringPreset("custom");
    setRules((prev) => ({ ...prev, [field]: val }));
  };

  const handleScoreChange = (matchId: string, side: "home" | "away", raw: string) => {
    const cleaned = sanitizeScoreInput(raw);
    setScores((prev) => {
      const current = prev[matchId] ?? { home: "", away: "" };
      const updated = { ...current, [side]: cleaned };
      const wasComplete = parseScoreValue(current.home) !== null && parseScoreValue(current.away) !== null;
      const isComplete = parseScoreValue(updated.home) !== null && parseScoreValue(updated.away) !== null;
      if (!wasComplete && isComplete) {
        playToyClick();
        track("round_robin_generator_score", {
          tool_type: TOOL,
          team_count: teams.length,
          format,
          locale: "en",
        });
      }
      return { ...prev, [matchId]: updated };
    });
  };

  const handleResetScores = () => {
    playToyClick();
    setScores({});
    notify("Scores cleared");
  };

  const handleExportCsv = () => {
    if (schedule.totalMatches === 0) return;
    playToyWin();
    const csv = buildRoundRobinCsv({
      title,
      teams,
      schedule,
      scores,
      standings,
    });
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${slugifyFilename(title)}.csv`;
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1200);
    notify("CSV downloaded (zero watermark)");
    track("round_robin_generator_download", { tool_type: TOOL, share_method: "csv", team_count: teams.length, locale: "en" });
  };

  const handleExportPng = async () => {
    if (schedule.totalMatches === 0 || exportingPng) return;
    setExportingPng(true);
    try {
      const blob = await renderRoundRobinPosterBlob({
        title,
        teams,
        schedule,
        scores,
        standings,
        focusRound: selectedRound === "all" ? safeCircleRound : selectedRound,
      });
      const res = await exportToyCardBlob(
        blob,
        `${slugifyFilename(title)}-1080x1350.png`,
        `${title || "Round Robin Schedule"} (${schedule.teamCount} teams, ${schedule.totalRounds} rounds)`,
        { preferDownload: true },
      );
      if (res.status !== "failed" && res.status !== "aborted") {
        playToyWin();
        notify("1080×1350 PNG saved (zero watermark)");
        track("round_robin_generator_download", { tool_type: TOOL, share_method: "png", team_count: teams.length, locale: "en" });
        track("share_result", { tool_type: TOOL, share_method: "png", locale: "en" });
      }
    } finally {
      setExportingPng(false);
    }
  };

  const handlePrint = () => {
    if (schedule.totalMatches === 0) return;
    playToyClick();
    track("round_robin_generator_download", { tool_type: TOOL, share_method: "print", team_count: teams.length, locale: "en" });
    window.print();
  };

  const handleShareLink = async () => {
    if (teams.length < MIN_TEAMS) return;
    playToyClick();
    const encoded = serializeRoundRobinShare({
      title,
      teams,
      format,
      courtEnabled,
      courtLabel,
      courtCount,
      scoringPreset,
      rules,
    });
    const nextPath = `${window.location.pathname}?rr=${encoded}`;
    window.history.replaceState(null, "", nextPath);
    const fullUrl = `${window.location.origin}${nextPath}`;
    const ok = await copyText(fullUrl);
    notify(ok ? "Share link copied!" : "Link updated in address bar");
    track("share_result", { tool_type: TOOL, share_method: "link", locale: "en" });
  };

  const progressPct =
    schedule.totalMatches > 0 ? Math.round((scoredCount / schedule.totalMatches) * 100) : 0;

  return (
    <section
      className="max-w-5xl mx-auto px-4 sm:px-6 pb-8"
      data-round-robin-studio="true"
      aria-label="Round Robin Schedule Generator"
    >
      {/* Main Interactive Card (hidden only during print in favor of clean white print sheet) */}
      <div className="glass-card p-4 sm:p-6 md:p-7 space-y-5 print:hidden" data-round-robin-controls="true">
        {/* Top Hard-Boundary Spec Strip + Default-Muted Audio Toggle */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
            <span className="rounded-full border border-[var(--neon-cyan)]/40 bg-[rgba(0,229,255,0.1)] px-2.5 py-1 text-[#d5fbff]">
              2–32 Teams
            </span>
            <span className="rounded-full border border-white/15 bg-white/[0.04] px-2.5 py-1 text-[#dbe4f8]">
              Single &amp; Double
            </span>
            <span className="rounded-full border border-amber-400/35 bg-amber-950/60 px-2.5 py-1 text-amber-200">
              Auto BYE
            </span>
            <span className="rounded-full border border-emerald-400/35 bg-emerald-950/60 px-2.5 py-1 text-emerald-200">
              100% Local · No Sign-Up
            </span>
            <span className="rounded-full border border-white/15 bg-white/[0.04] px-2.5 py-1 text-[#dbe4f8]">
              Zero-Watermark CSV / PNG / Print
            </span>
          </div>
          <ToySoundToggle toolType={TOOL} />
        </div>

        {/* One-Click Presets */}
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#b4bfd8] mb-2">
            Quick Start Presets
          </p>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
            {ROUND_ROBIN_PRESETS.map((preset) => {
              const isActive = activePresetId === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  data-rr-preset={preset.id}
                  aria-pressed={isActive}
                  onClick={() => applyPreset(preset)}
                  className={`${pillBase} justify-start text-left px-3 py-2 ${isActive ? pillActive : pillIdle}`}
                >
                  <span aria-hidden="true" className="text-base shrink-0">
                    {preset.emoji}
                  </span>
                  <span className="truncate">{preset.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Setup Grid: Left = Roster Input, Right = Format + Courts + Scoring */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Roster Column */}
          <div className="lg:col-span-6 rounded-2xl border border-white/10 bg-[#0b0f20]/85 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label htmlFor="rr-title-input" className="text-xs font-bold uppercase tracking-wider text-[#b4bfd8]">
                Tournament Title
              </label>
              <span className="font-mono text-xs font-bold tabular-nums text-[var(--neon-cyan)]">
                {teams.length} / {MAX_TEAMS} teams
              </span>
            </div>
            <input
              id="rr-title-input"
              type="text"
              value={title}
              maxLength={MAX_TITLE_LEN}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Saturday Pickleball League"
              className="w-full rounded-xl border border-white/15 bg-[#111730] px-3 py-2 text-sm font-semibold text-[#eef2ff] placeholder:text-[#94a3b8] focus:border-[var(--neon-cyan)] focus:outline-none"
            />

            {/* Roster Mode Tabs + Shuffle */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <div className="inline-flex rounded-xl border border-white/12 bg-white/[0.03] p-0.5" role="tablist" aria-label="Roster editor mode">
                <button
                  type="button"
                  role="tab"
                  aria-selected={rosterTab === "paste"}
                  onClick={() => {
                    playToyClick();
                    setRosterTab("paste");
                  }}
                  className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                    rosterTab === "paste" ? "bg-[rgba(0,229,255,0.18)] text-[#e0faff]" : "text-[#cbd5e1] hover:text-[#eef2ff]"
                  }`}
                >
                  📋 Bulk Paste
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={rosterTab === "seeds"}
                  onClick={() => {
                    playToyClick();
                    setRosterTab("seeds");
                  }}
                  className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                    rosterTab === "seeds" ? "bg-[rgba(0,229,255,0.18)] text-[#e0faff]" : "text-[#cbd5e1] hover:text-[#eef2ff]"
                  }`}
                >
                  ↕ Reorder Seeds ({teams.length})
                </button>
              </div>
              <button
                type="button"
                onClick={handleShuffleSeeds}
                data-rr-shuffle="true"
                className="toy-press inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.04] px-3 py-1 text-xs font-bold text-[#eef2ff] hover:border-[var(--neon-cyan)]/60 hover:text-[var(--neon-cyan)]"
              >
                <span aria-hidden="true">🔀</span> Shuffle Seeds
              </button>
            </div>

            {rosterTab === "paste" ? (
              <div>
                <label htmlFor="rr-teams-textarea" className="sr-only">
                  Enter one team or player per line (2 to 32)
                </label>
                <textarea
                  id="rr-teams-textarea"
                  rows={6}
                  value={bulkText}
                  onChange={(e) => handleBulkChange(e.target.value)}
                  placeholder={"Team Alpha\nTeam Bravo\nTeam Charlie\nTeam Delta"}
                  className="w-full rounded-xl border border-white/15 bg-[#111730] px-3 py-2.5 font-mono text-sm leading-6 text-[#eef2ff] placeholder:text-[#94a3b8] focus:border-[var(--neon-cyan)] focus:outline-none"
                />
                <p className="mt-1.5 text-xs text-[#b4bfd8]">
                  Paste one team or player per line (2–32 entries). Odd counts automatically insert a fair <strong className="text-amber-200">BYE</strong> rotation.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newTeamName}
                    maxLength={MAX_TEAM_NAME_LEN}
                    onChange={(e) => setNewTeamName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleAddTeam();
                      }
                    }}
                    placeholder="Add team or player..."
                    aria-label="Add team or player"
                    className="min-w-0 flex-1 rounded-xl border border-white/15 bg-[#111730] px-3 py-2 text-sm text-[#eef2ff] placeholder:text-[#94a3b8] focus:border-[var(--neon-cyan)] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleAddTeam}
                    disabled={teams.length >= MAX_TEAMS || !newTeamName.trim()}
                    className="toy-press rounded-xl border border-[var(--neon-cyan)]/50 bg-[rgba(0,229,255,0.14)] px-3.5 py-2 text-xs font-bold text-[#e0faff] disabled:opacity-40"
                  >
                    + Add
                  </button>
                </div>
                <ul className="max-h-52 overflow-y-auto space-y-1.5 pr-1" aria-label="Team seed order">
                  {teams.map((team, idx) => (
                    <li
                      key={`${team}-${idx}`}
                      draggable
                      onDragStart={() => setDragIndex(idx)}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={() => {
                        if (dragIndex !== null && dragIndex !== idx) {
                          handleMoveTeam(dragIndex, idx);
                        }
                        setDragIndex(null);
                      }}
                      onDragEnd={() => setDragIndex(null)}
                      className={`flex items-center gap-2 rounded-xl border px-2.5 py-1.5 text-sm ${
                        dragIndex === idx
                          ? "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.14)]"
                          : "border-white/10 bg-white/[0.03]"
                      }`}
                    >
                      <span aria-hidden="true" className="cursor-grab text-[#94a3b8]" title="Drag to reorder">
                        ⋮⋮
                      </span>
                      <span className="w-6 shrink-0 font-mono text-xs font-bold tabular-nums text-[var(--neon-cyan)]">
                        #{idx + 1}
                      </span>
                      <span className="min-w-0 flex-1 truncate font-medium text-[#eef2ff]">{team}</span>
                      <button
                        type="button"
                        onClick={() => handleMoveTeam(idx, idx - 1)}
                        disabled={idx === 0}
                        aria-label={`Move ${team} up`}
                        className="rounded-md border border-white/12 px-1.5 py-0.5 text-xs text-[#cbd5e1] hover:border-[var(--neon-cyan)] disabled:opacity-30"
                      >
                        ↑
                      </button>
                      <button
                        type="button"
                        onClick={() => handleMoveTeam(idx, idx + 1)}
                        disabled={idx === teams.length - 1}
                        aria-label={`Move ${team} down`}
                        className="rounded-md border border-white/12 px-1.5 py-0.5 text-xs text-[#cbd5e1] hover:border-[var(--neon-cyan)] disabled:opacity-30"
                      >
                        ↓
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemoveTeam(idx)}
                        disabled={teams.length <= MIN_TEAMS}
                        aria-label={`Remove ${team}`}
                        className="rounded-md border border-rose-400/30 px-1.5 py-0.5 text-xs text-rose-200 hover:bg-rose-950/60 disabled:opacity-30"
                      >
                        ✕
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {overLimitCount > 0 && (
              <p role="alert" className="rounded-xl border border-amber-400/45 bg-amber-950/70 px-3 py-2 text-xs font-semibold text-amber-200">
                Showing first {MAX_TEAMS} of {MAX_TEAMS + overLimitCount} lines — maximum {MAX_TEAMS} teams supported per schedule.
              </p>
            )}
            {teams.length < MIN_TEAMS && (
              <p role="alert" className="rounded-xl border border-rose-400/45 bg-rose-950/70 px-3 py-2 text-xs font-semibold text-rose-200">
                Enter at least {MIN_TEAMS} teams or players to build a round robin schedule.
              </p>
            )}
          </div>

          {/* Settings Column */}
          <div className="lg:col-span-6 rounded-2xl border border-white/10 bg-[#0b0f20]/85 p-4 space-y-4">
            {/* Format Toggle */}
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#b4bfd8] mb-2">
                Schedule Format
              </p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  data-rr-format="single"
                  aria-pressed={format === "single"}
                  onClick={() => handleFormatChange("single")}
                  className={`${pillBase} flex-col py-2.5 ${format === "single" ? pillActive : pillIdle}`}
                >
                  <span>Single Round Robin</span>
                  <span className="font-mono text-[11px] font-normal tabular-nums text-[#b4bfd8]">
                    {schedule.roundsPerLeg || 0} rounds · play once
                  </span>
                </button>
                <button
                  type="button"
                  data-rr-format="double"
                  aria-pressed={format === "double"}
                  onClick={() => handleFormatChange("double")}
                  className={`${pillBase} flex-col py-2.5 ${format === "double" ? pillActive : pillIdle}`}
                >
                  <span>Double Round Robin</span>
                  <span className="font-mono text-[11px] font-normal tabular-nums text-[#b4bfd8]">
                    {(schedule.roundsPerLeg || 0) * 2} rounds · Home &amp; Away
                  </span>
                </button>
              </div>
            </div>

            {/* Court / Field Venue Tags */}
            <div className="rounded-xl border border-white/10 bg-white/[0.025] p-3 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <label className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#dbe4f8] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={courtEnabled}
                    onChange={(e) => {
                      playToyClick();
                      setCourtEnabled(e.target.checked);
                    }}
                    className="h-4 w-4 accent-[#00e5ff]"
                  />
                  Court / Field Labels
                </label>
                {courtEnabled && (
                  <span className="font-mono text-xs tabular-nums text-[#b4bfd8]">
                    {courtLabel} 1–{courtCount}
                  </span>
                )}
              </div>
              {courtEnabled && (
                <div className="grid grid-cols-2 gap-2.5">
                  <label className="text-xs text-[#b4bfd8]">
                    <span className="block mb-1">Label</span>
                    <select
                      value={courtLabel}
                      onChange={(e) => {
                        playToyClick();
                        setCourtLabel(e.target.value);
                      }}
                      className="w-full rounded-lg border border-white/15 bg-[#111730] px-2.5 py-1.5 text-sm text-[#eef2ff]"
                    >
                      {COURT_LABEL_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="text-xs text-[#b4bfd8]">
                    <span className="block mb-1">Venues (1–16)</span>
                    <input
                      type="number"
                      min={1}
                      max={16}
                      value={courtCount}
                      onChange={(e) => {
                        const n = Math.max(1, Math.min(16, Math.round(Number(e.target.value) || 1)));
                        setCourtCount(n);
                      }}
                      className="w-full rounded-lg border border-white/15 bg-[#111730] px-2.5 py-1.5 font-mono text-sm tabular-nums text-[#eef2ff]"
                    />
                  </label>
                </div>
              )}
            </div>

            {/* Scoring Rules */}
            <div className="rounded-xl border border-white/10 bg-white/[0.025] p-3 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-bold uppercase tracking-wider text-[#dbe4f8]">
                  Standings Points
                </p>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    aria-pressed={scoringPreset === "soccer"}
                    onClick={() => handleScoringPreset("soccer")}
                    className={`rounded-lg border px-2 py-1 text-[11px] font-bold ${
                      scoringPreset === "soccer" ? pillActive : pillIdle
                    }`}
                  >
                    3 / 1 / 0
                  </button>
                  <button
                    type="button"
                    aria-pressed={scoringPreset === "win2"}
                    onClick={() => handleScoringPreset("win2")}
                    className={`rounded-lg border px-2 py-1 text-[11px] font-bold ${
                      scoringPreset === "win2" ? pillActive : pillIdle
                    }`}
                  >
                    2 / 0 / 0
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    ["win", "Win"],
                    ["draw", "Draw"],
                    ["loss", "Loss"],
                  ] as const
                ).map(([key, label]) => (
                  <label key={key} className="text-xs text-[#b4bfd8]">
                    <span className="block mb-1">{label}</span>
                    <input
                      type="number"
                      min={-10}
                      max={20}
                      value={rules[key]}
                      onChange={(e) => handleRuleInput(key, e.target.value)}
                      className="w-full rounded-lg border border-white/15 bg-[#111730] px-2.5 py-1.5 font-mono text-sm tabular-nums text-[#eef2ff]"
                    />
                  </label>
                ))}
              </div>
            </div>

            {/* Summary KPI Bar */}
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="rounded-xl border border-white/10 bg-white/[0.03] px-2 py-2">
                <p className="font-mono text-lg font-extrabold tabular-nums text-[var(--neon-cyan)]">
                  {schedule.totalRounds}
                </p>
                <p className="text-[11px] font-semibold text-[#b4bfd8]">Rounds</p>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/[0.03] px-2 py-2">
                <p className="font-mono text-lg font-extrabold tabular-nums text-[#eef2ff]">
                  {schedule.totalMatches}
                </p>
                <p className="text-[11px] font-semibold text-[#b4bfd8]">Matches</p>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/[0.03] px-2 py-2">
                <p className="font-mono text-lg font-extrabold tabular-nums text-emerald-300">
                  {schedule.matchesPerTeam}
                </p>
                <p className="text-[11px] font-semibold text-[#b4bfd8]">Per Team</p>
              </div>
            </div>
          </div>
        </div>

        {/* Zero-Watermark Export & Share Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-white/10 bg-[#0b1022]/90 p-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleExportCsv}
              disabled={schedule.totalMatches === 0}
              data-rr-export="csv"
              className={`${actionBtn} disabled:opacity-40`}
            >
              <span aria-hidden="true">📊</span> Export CSV
            </button>
            <button
              type="button"
              onClick={handleExportPng}
              disabled={schedule.totalMatches === 0 || exportingPng}
              data-rr-export="png"
              data-toy-share-card={TOOL}
              className={`${actionBtn} border-[var(--neon-cyan)]/45 bg-[rgba(0,229,255,0.1)] text-[#e0faff] disabled:opacity-40`}
            >
              <span aria-hidden="true">🖼️</span> {exportingPng ? "Rendering..." : "PNG Card (1080×1350)"}
            </button>
            <button
              type="button"
              onClick={handlePrint}
              disabled={schedule.totalMatches === 0}
              data-rr-export="print"
              className={`${actionBtn} disabled:opacity-40`}
            >
              <span aria-hidden="true">🖨️</span> Print Schedule
            </button>
            <button
              type="button"
              onClick={handleShareLink}
              disabled={teams.length < MIN_TEAMS}
              data-rr-export="share"
              className={`${actionBtn} disabled:opacity-40`}
            >
              <span aria-hidden="true">🔗</span> Share Link
            </button>
          </div>
          {flash && (
            <span
              role="status"
              aria-live="polite"
              className="rounded-lg border border-emerald-400/40 bg-emerald-950/75 px-3 py-1.5 text-xs font-bold text-emerald-200"
            >
              ✓ {flash}
            </span>
          )}
        </div>

        {/* Live Standings Table (tabular-nums, auto-sorted) */}
        {schedule.totalMatches > 0 && (
          <div className="rounded-2xl border border-[var(--neon-cyan)]/25 bg-[#0a0f22]/90 p-4 space-y-3" data-rr-standings="true">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base sm:text-lg font-extrabold text-[#eef2ff]" style={{ fontFamily: "var(--font-display)" }}>
                  Live Standings Table
                </h2>
                <p className="text-xs text-[#b4bfd8] font-mono tabular-nums">
                  {scoredCount} / {schedule.totalMatches} matches scored ({progressPct}%) · W={rules.win} D={rules.draw} L={rules.loss}
                </p>
              </div>
              <div className="flex items-center gap-2">
                {scoredCount > 0 && standings[0] && (
                  <span className="rounded-full border border-amber-400/40 bg-amber-950/65 px-2.5 py-1 text-xs font-bold text-amber-200">
                    👑 Leader: {standings[0].team}
                  </span>
                )}
                <button
                  type="button"
                  onClick={handleResetScores}
                  disabled={scoredCount === 0}
                  data-rr-reset-scores="true"
                  className="toy-press rounded-lg border border-white/15 bg-white/[0.04] px-3 py-1.5 text-xs font-bold text-[#dbe4f8] hover:border-rose-400/50 hover:text-rose-200 disabled:opacity-40"
                >
                  ↺ Reset Scores
                </button>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10" aria-hidden="true">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#ff2d78] via-[#b14eff] to-[#00e5ff] transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>

            <div className="overflow-x-auto -mx-1 px-1">
              <table className="w-full min-w-[520px] border-collapse text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-white/15 text-[11px] font-bold uppercase tracking-wider text-[#b4bfd8]">
                    <th scope="col" className="py-2 pr-2 w-10">Rank</th>
                    <th scope="col" className="py-2 pr-3">Team</th>
                    <th scope="col" className="py-2 px-1.5 text-right font-mono">P</th>
                    <th scope="col" className="py-2 px-1.5 text-right font-mono">W</th>
                    <th scope="col" className="py-2 px-1.5 text-right font-mono">D</th>
                    <th scope="col" className="py-2 px-1.5 text-right font-mono">L</th>
                    <th scope="col" className="py-2 px-1.5 text-right font-mono">GF</th>
                    <th scope="col" className="py-2 px-1.5 text-right font-mono">GA</th>
                    <th scope="col" className="py-2 px-1.5 text-right font-mono">GD</th>
                    <th scope="col" className="py-2 pl-2 text-right font-mono text-[var(--neon-cyan)]">Pts</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/8">
                  {standings.map((row) => {
                    const isLeader = scoredCount > 0 && row.rank === 1;
                    const isSelected = activeFilterTeam === row.teamIndex;
                    return (
                      <tr
                        key={row.teamIndex}
                        data-rr-standing-row={row.team}
                        className={`transition-colors ${
                          isSelected
                            ? "bg-[rgba(0,229,255,0.14)]"
                            : isLeader
                              ? "bg-[rgba(0,229,255,0.07)]"
                              : "hover:bg-white/[0.03]"
                        }`}
                      >
                        <td className="py-2 pr-2 font-mono font-bold tabular-nums text-[#dbe4f8]">
                          {isLeader ? "🥇" : row.rank}
                        </td>
                        <td className="py-2 pr-3 font-semibold text-[#eef2ff]">
                          <button
                            type="button"
                            onClick={() => {
                              playToyClick();
                              setFilterTeam(activeFilterTeam === row.teamIndex ? "all" : row.teamIndex);
                            }}
                            className="text-left hover:text-[var(--neon-cyan)] hover:underline"
                            title="Click to highlight this team's matches"
                          >
                            {row.team}
                          </button>
                        </td>
                        <td className="py-2 px-1.5 text-right font-mono tabular-nums text-[#cbd5e1]">{row.played}</td>
                        <td className="py-2 px-1.5 text-right font-mono tabular-nums text-emerald-300">{row.won}</td>
                        <td className="py-2 px-1.5 text-right font-mono tabular-nums text-[#cbd5e1]">{row.drawn}</td>
                        <td className="py-2 px-1.5 text-right font-mono tabular-nums text-rose-200">{row.lost}</td>
                        <td className="py-2 px-1.5 text-right font-mono tabular-nums text-[#cbd5e1]">{row.gf}</td>
                        <td className="py-2 px-1.5 text-right font-mono tabular-nums text-[#cbd5e1]">{row.ga}</td>
                        <td
                          className={`py-2 px-1.5 text-right font-mono font-semibold tabular-nums ${
                            row.gd > 0 ? "text-emerald-300" : row.gd < 0 ? "text-rose-200" : "text-[#cbd5e1]"
                          }`}
                        >
                          {row.gd > 0 ? `+${row.gd}` : row.gd}
                        </td>
                        <td className="py-2 pl-2 text-right font-mono font-extrabold tabular-nums text-[var(--neon-cyan)]">
                          {row.pts}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Circle Rotation Visualizer + Round Navigator + Team Filter */}
        {schedule.totalMatches > 0 && currentCircleObj && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    playToyClick();
                    setShowCircle((v) => !v);
                  }}
                  aria-expanded={showCircle}
                  className={`${pillBase} ${showCircle ? pillActive : pillIdle}`}
                >
                  <span aria-hidden="true">⭕</span> {showCircle ? "Hide Circle View" : "Show Circle View"}
                </button>
                {showCircle && (
                  <div className="inline-flex items-center gap-1 rounded-xl border border-white/12 bg-white/[0.03] px-1.5 py-1">
                    <button
                      type="button"
                      onClick={() => {
                        playToyClick();
                        setCircleRound((r) => (r <= 1 ? schedule.totalRounds : r - 1));
                      }}
                      aria-label="Previous round in circle view"
                      className="rounded-lg px-2 py-1 text-xs font-bold text-[#eef2ff] hover:bg-white/10"
                    >
                      ◀
                    </button>
                    <span className="px-2 font-mono text-xs font-bold tabular-nums text-[var(--neon-cyan)]">
                      R{safeCircleRound} / {schedule.totalRounds}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        playToyClick();
                        setCircleRound((r) => (r >= schedule.totalRounds ? 1 : r + 1));
                      }}
                      aria-label="Next round in circle view"
                      className="rounded-lg px-2 py-1 text-xs font-bold text-[#eef2ff] hover:bg-white/10"
                    >
                      ▶
                    </button>
                  </div>
                )}
              </div>

              <label className="flex items-center gap-2 text-xs font-semibold text-[#dbe4f8]">
                <span>Highlight Team:</span>
                <select
                  value={filterTeam === "all" ? "all" : String(filterTeam)}
                  onChange={(e) => {
                    playToyClick();
                    setFilterTeam(e.target.value === "all" ? "all" : Number(e.target.value));
                  }}
                  aria-label="Highlight or filter a single team"
                  className="min-h-9 rounded-lg border border-white/15 bg-[#111730] px-2.5 py-1 text-xs sm:text-sm text-[#eef2ff]"
                >
                  <option value="all">All Teams ({teams.length})</option>
                  {teams.map((t, idx) => (
                    <option key={`${t}-${idx}`} value={idx}>
                      {t}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {showCircle && (
              <CircleRotationDiagram
                round={currentCircleObj}
                teams={teams}
                highlightedTeam={activeFilterTeam}
              />
            )}

            {/* Round Filter Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1" role="tablist" aria-label="Filter rounds">
              <button
                type="button"
                role="tab"
                aria-selected={selectedRound === "all"}
                onClick={() => {
                  playToyClick();
                  setSelectedRound("all");
                }}
                className={`shrink-0 rounded-lg border px-3 py-1.5 text-xs font-bold ${
                  selectedRound === "all" ? pillActive : pillIdle
                }`}
              >
                All Rounds ({schedule.totalRounds})
              </button>
              {schedule.rounds.map((rd) => (
                <button
                  key={rd.round}
                  type="button"
                  role="tab"
                  aria-selected={selectedRound === rd.round}
                  onClick={() => {
                    playToyClick();
                    setSelectedRound(rd.round);
                    setCircleRound(rd.round);
                  }}
                  className={`shrink-0 rounded-lg border px-2.5 py-1.5 font-mono text-xs font-bold tabular-nums ${
                    selectedRound === rd.round ? pillActive : pillIdle
                  }`}
                >
                  R{rd.round}
                </button>
              ))}
            </div>

            {/* Rounds & Live Score Entry Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5" data-rr-rounds="true">
              {visibleRounds.map((rd) => {
                const filteredMatches =
                  activeFilterTeam === null
                    ? rd.matches
                    : rd.matches.filter((m) => m.home === activeFilterTeam || m.away === activeFilterTeam);
                const isTeamBye = activeFilterTeam !== null && rd.bye === activeFilterTeam;
                if (activeFilterTeam !== null && filteredMatches.length === 0 && !isTeamBye) {
                  return null;
                }

                return (
                  <div
                    key={rd.round}
                    data-rr-round={rd.round}
                    className="rounded-2xl border border-white/10 bg-[#0b1022]/90 p-3.5 sm:p-4 space-y-2.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2">
                      <div className="flex items-center gap-2">
                        <h3 className="font-mono text-sm font-extrabold tabular-nums text-[var(--neon-cyan)]">
                          Round {rd.round}
                        </h3>
                        {schedule.format === "double" && (
                          <span className="rounded-md border border-purple-400/35 bg-purple-950/60 px-2 py-0.5 text-[11px] font-bold text-purple-200">
                            Leg {rd.leg}
                          </span>
                        )}
                      </div>
                      {rd.bye !== null && (
                        <span
                          data-rr-bye={teams[rd.bye]}
                          className="rounded-full border border-amber-400/40 bg-amber-950/70 px-2.5 py-0.5 text-xs font-bold text-amber-200"
                        >
                          ☕ BYE: {teams[rd.bye]}
                        </span>
                      )}
                    </div>

                    <ul className="space-y-2">
                      {filteredMatches.map((m) => {
                        const sc = scores[m.id] ?? { home: "", away: "" };
                        const hs = parseScoreValue(sc.home);
                        const as = parseScoreValue(sc.away);
                        const done = hs !== null && as !== null;
                        const homeWon = done && hs > as;
                        const awayWon = done && as > hs;
                        const homeName = teams[m.home] ?? "";
                        const awayName = teams[m.away] ?? "";

                        return (
                          <li
                            key={m.id}
                            data-rr-match={m.id}
                            className={`rounded-xl border px-2.5 py-2 transition-colors ${
                              done
                                ? "border-emerald-400/30 bg-emerald-950/20"
                                : "border-white/10 bg-white/[0.025]"
                            }`}
                          >
                            {m.court && (
                              <p className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-[#94a3b8]">
                                {m.court}
                              </p>
                            )}
                            <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2">
                              <span
                                className={`truncate text-right text-xs sm:text-sm font-bold ${
                                  homeWon ? "text-emerald-300" : "text-[#eef2ff]"
                                }`}
                                title={homeName}
                              >
                                {homeName}
                              </span>

                              <div className="flex items-center gap-1 shrink-0">
                                <input
                                  type="text"
                                  inputMode="numeric"
                                  pattern="[0-9]*"
                                  value={sc.home}
                                  onChange={(e) => handleScoreChange(m.id, "home", e.target.value)}
                                  aria-label={`${homeName} score in Round ${rd.round}`}
                                  data-rr-score-home={m.id}
                                  placeholder="–"
                                  className="h-9 w-10 sm:w-11 rounded-lg border border-white/20 bg-[#121933] text-center font-mono text-sm font-bold tabular-nums text-[#eef2ff] placeholder:text-[#94a3b8] focus:border-[var(--neon-cyan)] focus:outline-none"
                                />
                                <span aria-hidden="true" className="text-xs font-bold text-[#94a3b8]">
                                  :
                                </span>
                                <input
                                  type="text"
                                  inputMode="numeric"
                                  pattern="[0-9]*"
                                  value={sc.away}
                                  onChange={(e) => handleScoreChange(m.id, "away", e.target.value)}
                                  aria-label={`${awayName} score in Round ${rd.round}`}
                                  data-rr-score-away={m.id}
                                  placeholder="–"
                                  className="h-9 w-10 sm:w-11 rounded-lg border border-white/20 bg-[#121933] text-center font-mono text-sm font-bold tabular-nums text-[#eef2ff] placeholder:text-[#94a3b8] focus:border-[var(--neon-cyan)] focus:outline-none"
                                />
                              </div>

                              <span
                                className={`truncate text-left text-xs sm:text-sm font-bold ${
                                  awayWon ? "text-emerald-300" : "text-[#eef2ff]"
                                }`}
                                title={awayName}
                              >
                                {awayName}
                              </span>
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Dedicated Zero-Watermark Printable Schedule & Standings Sheet (shown ONLY on @media print) */}
      <div className="hidden print:block" data-round-robin-print="true">
        <div className="rr-print-header">
          <h1>{title || "Round Robin Schedule"}</h1>
          <p>
            {schedule.format === "double" ? "Double Round Robin (Home & Away)" : "Single Round Robin"} · {schedule.teamCount} Teams ·{" "}
            {schedule.totalRounds} Rounds · {schedule.totalMatches} Matches
            {schedule.isOdd ? " · Auto BYE" : ""}
          </p>
        </div>

        <h2 className="rr-print-section">Standings Table</h2>
        <table className="rr-print-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Team</th>
              <th>P</th>
              <th>W</th>
              <th>D</th>
              <th>L</th>
              <th>GF</th>
              <th>GA</th>
              <th>GD</th>
              <th>Pts</th>
            </tr>
          </thead>
          <tbody>
            {standings.map((row) => (
              <tr key={row.teamIndex}>
                <td>{row.rank}</td>
                <td>{row.team}</td>
                <td>{row.played}</td>
                <td>{row.won}</td>
                <td>{row.drawn}</td>
                <td>{row.lost}</td>
                <td>{row.gf}</td>
                <td>{row.ga}</td>
                <td>{row.gd > 0 ? `+${row.gd}` : row.gd}</td>
                <td><strong>{row.pts}</strong></td>
              </tr>
            ))}
          </tbody>
        </table>

        <h2 className="rr-print-section">Match Schedule</h2>
        <div className="rr-print-rounds">
          {schedule.rounds.map((rd) => (
            <div key={rd.round} className="rr-print-round">
              <div className="rr-print-round-head">
                <strong>Round {rd.round}{schedule.format === "double" ? ` (Leg ${rd.leg})` : ""}</strong>
                {rd.bye !== null && <span>BYE: {teams[rd.bye]}</span>}
              </div>
              {rd.matches.map((m) => {
                const sc = scores[m.id];
                const hs = sc ? parseScoreValue(sc.home) : null;
                const as = sc ? parseScoreValue(sc.away) : null;
                const scoreStr = hs !== null && as !== null ? `${hs} - ${as}` : "____ - ____";
                return (
                  <div key={m.id} className="rr-print-match">
                    <span>{m.court ? `[${m.court}] ` : ""}{teams[m.home]} vs {teams[m.away]}</span>
                    <span className="rr-print-score">{scoreStr}</span>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* 3-Card Play Next Retention Bar (native <a href>, tracks toy_next_click + keep_playing_click) */}
      <ToyPlayNextBar
        from={PATH}
        toolType={TOOL}
        items={TOY_PLAY_NEXT[PATH]}
      />
    </section>
  );
}
