"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type MutableRefObject,
} from "react";
import { copyText } from "@/lib/clipboard";
import { track } from "@/lib/track";
import {
  MAX_LAPS,
  MAX_LAP_NOTE_LENGTH,
  computeElapsedMs,
  computeLapStats,
  createInitialStopwatchState,
  formatLapsCsv,
  formatLapsPlainText,
  formatStopwatchDisplay,
  formatStopwatchParts,
  formatStopwatchTabTitle,
  pauseStopwatch,
  recordLap,
  resetStopwatch,
  startStopwatch,
  updateLapNote,
  type PrecisionMode,
  type StopwatchLap,
  type StopwatchState,
} from "@/lib/generators/stopwatch";

type AudioContextCtor = typeof AudioContext;
type FeedbackTone = "start" | "pause" | "lap" | "reset";

function getAudioContextCtor(): AudioContextCtor | null {
  if (typeof window === "undefined") return null;
  const w = window as Window & { webkitAudioContext?: AudioContextCtor };
  return window.AudioContext ?? w.webkitAudioContext ?? null;
}

function getMonoNow(): number | null {
  if (typeof performance !== "undefined" && typeof performance.now === "function") {
    return performance.now();
  }
  return null;
}

function ensureAudioContext(
  ctxRef: MutableRefObject<AudioContext | null>,
): AudioContext | null {
  try {
    const Ctor = getAudioContextCtor();
    if (!Ctor) return null;
    if (!ctxRef.current) {
      ctxRef.current = new Ctor();
    }
    const ctx = ctxRef.current;
    if (ctx.state === "suspended") {
      void ctx.resume();
    }
    return ctx;
  } catch {
    return null;
  }
}

/**
 * Synthesizes crisp, zero-asset Web Audio API tactile ticks for Start, Pause,
 * Lap, and Reset actions. Never throws or blocks stopwatch timing.
 */
function playFeedbackSound(
  ctxRef: MutableRefObject<AudioContext | null>,
  tone: FeedbackTone,
): void {
  const ctx = ensureAudioContext(ctxRef);
  if (!ctx) return;

  try {
    const now = ctx.currentTime + 0.005;

    if (tone === "start") {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(740, now);
      osc.frequency.exponentialRampToValueAtTime(987.77, now + 0.065);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.11, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.12);
      return;
    }

    if (tone === "pause") {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(622.25, now);
      osc.frequency.exponentialRampToValueAtTime(466.16, now + 0.07);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.09, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.1);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.11);
      return;
    }

    if (tone === "lap") {
      const notes = [
        { delay: 0, freq: 1174.66, dur: 0.08, vol: 0.1 },
        { delay: 0.055, freq: 1567.98, dur: 0.12, vol: 0.09 },
      ];
      for (const n of notes) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(n.freq, now + n.delay);
        gain.gain.setValueAtTime(0.0001, now + n.delay);
        gain.gain.exponentialRampToValueAtTime(n.vol, now + n.delay + 0.008);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + n.delay + n.dur);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + n.delay);
        osc.stop(now + n.delay + n.dur + 0.02);
      }
      return;
    }

    // reset
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(392, now);
    osc.frequency.exponentialRampToValueAtTime(293.66, now + 0.08);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.08, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.1);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.11);
  } catch {
    // Web Audio is optional; never disrupt timing.
  }
}

const EDITABLE_SELECTOR =
  'input, textarea, select, [contenteditable="true"], [contenteditable=""], [contenteditable="plaintext-only"]';
const INTERACTIVE_SELECTOR = `${EDITABLE_SELECTOR}, button, a, summary, [role="button"], [role="link"], [role="menuitem"], [role="tab"], [role="checkbox"], [role="radio"], [role="switch"]`;

function closestMatches(node: EventTarget | null, selector: string): boolean {
  if (!node || typeof node !== "object") return false;
  if ("closest" in node && typeof (node as Element).closest === "function") {
    return Boolean((node as Element).closest(selector));
  }
  if ("parentElement" in node) {
    const parent = (node as Node).parentElement;
    if (parent && typeof parent.closest === "function") {
      return Boolean(parent.closest(selector));
    }
  }
  return false;
}

export default function StopwatchApp() {
  const [swState, setSwState] = useState<StopwatchState>(
    createInitialStopwatchState,
  );
  const [precision, setPrecision] = useState<PrecisionMode>("centiseconds");
  const [laps, setLaps] = useState<StopwatchLap[]>([]);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [copiedNotice, setCopiedNotice] = useState<boolean>(false);
  const [exportedNotice, setExportedNotice] = useState<boolean>(false);

  const swStateRef = useRef<StopwatchState>(swState);
  useEffect(() => {
    swStateRef.current = swState;
  }, [swState]);

  const soundEnabledRef = useRef<boolean>(soundEnabled);
  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
  }, [soundEnabled]);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const nextLapSeqRef = useRef<number>(1);
  const lastTabTitleRef = useRef<string>("");
  const baseTitleRef = useRef<string>(
    "Online Stopwatch — Free Millisecond Timer with Laps & CSV",
  );

  // Capture initial document.title on mount and restore on unmount
  useEffect(() => {
    if (typeof document !== "undefined" && document.title) {
      baseTitleRef.current = document.title;
      lastTabTitleRef.current = document.title;
    }

    return () => {
      if (typeof document !== "undefined" && baseTitleRef.current) {
        document.title = baseTitleRef.current;
      }
    };
  }, []);

  // Sync fullscreen state when user exits via browser Escape or native controls
  useEffect(() => {
    const onFsChange = () => {
      if (!document.fullscreenElement) {
        setIsFullscreen(false);
      }
    };
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  // High-precision requestAnimationFrame display loop + background tab title sync
  useEffect(() => {
    if (!swState.running) {
      if (typeof document !== "undefined" && baseTitleRef.current) {
        if (document.title !== baseTitleRef.current) {
          document.title = baseTitleRef.current;
          lastTabTitleRef.current = baseTitleRef.current;
        }
      }
      return;
    }

    let rafId = 0;

    const syncFrame = () => {
      const current = swStateRef.current;
      if (!current.running) return;
      const nowMono = getMonoNow();
      const nowEpoch = Date.now();
      const elapsedMs = computeElapsedMs({
        running: true,
        accumulatedMs: current.accumulatedMs,
        startedMonoMs: current.startedMonoMs,
        startedEpochMs: current.startedEpochMs,
        nowMonoMs: nowMono,
        nowEpochMs: nowEpoch,
      });

      setSwState((prev) => (prev.running ? { ...prev, elapsedMs } : prev));

      if (typeof document !== "undefined") {
        const nextTitle = formatStopwatchTabTitle({
          running: true,
          elapsedMs,
          baseTitle: baseTitleRef.current,
        });
        if (nextTitle !== lastTabTitleRef.current) {
          document.title = nextTitle;
          lastTabTitleRef.current = nextTitle;
        }
      }

      rafId = window.requestAnimationFrame(syncFrame);
    };

    rafId = window.requestAnimationFrame(syncFrame);

    // Lightweight background fallback so tab title stays live even when rAF pauses in background tabs
    const bgTimer = window.setInterval(() => {
      const current = swStateRef.current;
      if (!current.running || typeof document === "undefined") return;
      const elapsedMs = computeElapsedMs({
        running: true,
        accumulatedMs: current.accumulatedMs,
        startedMonoMs: current.startedMonoMs,
        startedEpochMs: current.startedEpochMs,
        nowMonoMs: getMonoNow(),
        nowEpochMs: Date.now(),
      });
      const nextTitle = formatStopwatchTabTitle({
        running: true,
        elapsedMs,
        baseTitle: baseTitleRef.current,
      });
      if (nextTitle !== lastTabTitleRef.current) {
        document.title = nextTitle;
        lastTabTitleRef.current = nextTitle;
      }
    }, 250);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearInterval(bgTimer);
    };
  }, [swState.running]);

  const handleStartPause = useCallback(() => {
    const nowMono = getMonoNow();
    const nowEpoch = Date.now();
    const current = swStateRef.current;

    if (current.running) {
      const paused = pauseStopwatch(current, nowMono, nowEpoch);
      swStateRef.current = paused;
      setSwState(paused);
      if (soundEnabledRef.current) {
        playFeedbackSound(audioCtxRef, "pause");
      }
      return;
    }

    const started = startStopwatch(current, nowMono, nowEpoch);
    swStateRef.current = started;
    setSwState(started);
    if (soundEnabledRef.current) {
      playFeedbackSound(audioCtxRef, "start");
    }
    track("generate_success", {
      tool_type: "stopwatch",
      generator: current.elapsedMs > 0 ? "resume" : "start",
    });
  }, []);

  const handleLap = useCallback(() => {
    const current = swStateRef.current;
    if (!current.running) return;
    const nowMono = getMonoNow();
    const nowEpoch = Date.now();
    const exactElapsedMs = computeElapsedMs({
      running: true,
      accumulatedMs: current.accumulatedMs,
      startedMonoMs: current.startedMonoMs,
      startedEpochMs: current.startedEpochMs,
      nowMonoMs: nowMono,
      nowEpochMs: nowEpoch,
    });

    const lapId = `lap-${nextLapSeqRef.current++}`;
    setSwState((prev) =>
      prev.running ? { ...prev, elapsedMs: exactElapsedMs } : prev,
    );
    setLaps((prev) => recordLap(prev, exactElapsedMs, lapId));

    if (soundEnabledRef.current) {
      playFeedbackSound(audioCtxRef, "lap");
    }
    track("generate_success", {
      tool_type: "stopwatch",
      generator: "lap",
    });
  }, []);

  const handleReset = useCallback(() => {
    const fresh = resetStopwatch();
    swStateRef.current = fresh;
    setSwState(fresh);
    setLaps([]);
    nextLapSeqRef.current = 1;
    setCopiedNotice(false);
    setExportedNotice(false);

    if (typeof document !== "undefined" && baseTitleRef.current) {
      document.title = baseTitleRef.current;
      lastTabTitleRef.current = baseTitleRef.current;
    }
    if (soundEnabledRef.current) {
      playFeedbackSound(audioCtxRef, "reset");
    }
  }, []);

  const handleToggleFullscreen = useCallback(async () => {
    if (!isFullscreen) {
      setIsFullscreen(true);
      try {
        if (
          stageRef.current &&
          typeof stageRef.current.requestFullscreen === "function" &&
          !document.fullscreenElement
        ) {
          await stageRef.current.requestFullscreen();
        }
      } catch {
        // Fixed full-viewport overlay fallback stays active
      }
      return;
    }

    setIsFullscreen(false);
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      }
    } catch {
      // Ignore exit errors
    }
  }, [isFullscreen]);

  const handleLapNoteChange = useCallback((lapId: string, value: string) => {
    setLaps((prev) => updateLapNote(prev, lapId, value));
  }, []);

  const handleCopyLaps = useCallback(async () => {
    if (laps.length === 0) return;
    const text = formatLapsPlainText(laps, precision, swStateRef.current.elapsedMs);
    const ok = await copyText(text);
    if (ok) {
      setCopiedNotice(true);
      window.setTimeout(() => setCopiedNotice(false), 2000);
      track("copy_result", { tool_type: "stopwatch", generator: "copy_laps" });
    }
  }, [laps, precision]);

  const handleExportCsv = useCallback(() => {
    if (laps.length === 0) return;
    const csv = formatLapsCsv(laps, precision);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const stamp = new Date().toISOString().slice(0, 10);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `stopwatch-laps-${stamp}.csv`;
    anchor.style.display = "none";
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);

    setExportedNotice(true);
    window.setTimeout(() => setExportedNotice(false), 2000);
    track("copy_result", { tool_type: "stopwatch", generator: "export_csv" });
  }, [laps, precision]);

  // Global keyboard shortcuts: Space (Start/Pause), L (Lap), R (Reset), F (Fullscreen), Esc (Exit)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;

      if (e.key === "Escape" && isFullscreen) {
        e.preventDefault();
        void handleToggleFullscreen();
        return;
      }

      if (e.code === "Space" || e.key === " ") {
        if (
          closestMatches(e.target, INTERACTIVE_SELECTOR) ||
          closestMatches(document.activeElement, INTERACTIVE_SELECTOR)
        ) {
          return;
        }
        e.preventDefault();
        handleStartPause();
        return;
      }

      if (
        closestMatches(e.target, EDITABLE_SELECTOR) ||
        closestMatches(document.activeElement, EDITABLE_SELECTOR)
      ) {
        return;
      }

      const key = e.key.toLowerCase();
      if (key === "l") {
        if (swStateRef.current.running) {
          e.preventDefault();
          handleLap();
        }
        return;
      }

      if (key === "r") {
        if (swStateRef.current.elapsedMs > 0 || swStateRef.current.running) {
          e.preventDefault();
          handleReset();
        }
        return;
      }

      if (key === "f") {
        e.preventDefault();
        void handleToggleFullscreen();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    isFullscreen,
    handleStartPause,
    handleLap,
    handleReset,
    handleToggleFullscreen,
  ]);

  const parts = useMemo(
    () => formatStopwatchParts(swState.elapsedMs, precision),
    [swState.elapsedMs, precision],
  );

  const lapStats = useMemo(() => computeLapStats(laps), [laps]);

  const currentLapElapsedMs = useMemo(() => {
    const lastSplit = laps.length > 0 ? laps[laps.length - 1].splitMs : 0;
    return Math.max(0, swState.elapsedMs - lastSplit);
  }, [laps, swState.elapsedMs]);

  const displayLaps = useMemo(() => [...laps].reverse(), [laps]);

  const canReset = swState.running || swState.elapsedMs > 0 || laps.length > 0;
  const statusLabel = swState.running
    ? "Running"
    : swState.elapsedMs > 0
      ? "Paused"
      : "Ready";

  return (
    <section
      className="max-w-3xl mx-auto px-4 sm:px-6 pb-8"
      data-stopwatch-app
    >
      {/* Main Stopwatch Stage (also serves as Fullscreen projection target) */}
      <div
        ref={stageRef}
        data-stopwatch-stage
        data-fullscreen={isFullscreen ? "true" : "false"}
        className={
          isFullscreen
            ? "fixed inset-0 z-50 bg-[#080912] flex flex-col items-center justify-center p-5 sm:p-10 overflow-y-auto"
            : "glass-card p-5 sm:p-8 border-[var(--neon-cyan)]/25 shadow-[0_0_40px_rgba(0,229,255,0.06)]"
        }
      >
        <div className={isFullscreen ? "w-full max-w-5xl mx-auto" : "w-full"}>
          {/* Top Utility Toolbar: Status + Precision + Sound + Fullscreen */}
          <div className="flex flex-wrap items-center justify-between gap-2 mb-5 sm:mb-6">
            <div className="flex items-center gap-2">
              <span
                data-stopwatch-status
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${
                  swState.running
                    ? "border-emerald-400/40 bg-emerald-500/15 text-emerald-300"
                    : swState.elapsedMs > 0
                      ? "border-amber-400/40 bg-amber-500/15 text-amber-300"
                      : "border-white/10 bg-white/[0.04] text-[var(--text-muted)]"
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`w-2 h-2 rounded-full ${
                    swState.running
                      ? "bg-emerald-400 animate-pulse"
                      : swState.elapsedMs > 0
                        ? "bg-amber-400"
                        : "bg-white/40"
                  }`}
                />
                {statusLabel}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {/* Precision Switcher (.00 vs .000) */}
              <div
                className="inline-flex rounded-full border border-white/10 bg-white/[0.03] p-0.5"
                role="group"
                aria-label="Decimal precision"
              >
                <button
                  type="button"
                  data-precision-toggle="centiseconds"
                  aria-pressed={precision === "centiseconds"}
                  onClick={() => setPrecision("centiseconds")}
                  className={`min-h-9 px-3 rounded-full text-xs font-mono font-semibold transition-all cursor-pointer ${
                    precision === "centiseconds"
                      ? "bg-[rgba(0,229,255,0.18)] text-[var(--neon-cyan)] shadow-[0_0_12px_rgba(0,229,255,0.18)]"
                      : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  .00
                </button>
                <button
                  type="button"
                  data-precision-toggle="milliseconds"
                  aria-pressed={precision === "milliseconds"}
                  onClick={() => setPrecision("milliseconds")}
                  className={`min-h-9 px-3 rounded-full text-xs font-mono font-semibold transition-all cursor-pointer ${
                    precision === "milliseconds"
                      ? "bg-[rgba(0,229,255,0.18)] text-[var(--neon-cyan)] shadow-[0_0_12px_rgba(0,229,255,0.18)]"
                      : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  .000
                </button>
              </div>

              {/* Sound Toggle */}
              <button
                type="button"
                data-stopwatch-sound
                aria-pressed={soundEnabled}
                onClick={() => setSoundEnabled((v) => !v)}
                className={`min-h-10 px-3 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                  soundEnabled
                    ? "border-[var(--neon-cyan)]/35 bg-[rgba(0,229,255,0.1)] text-[var(--neon-cyan)]"
                    : "border-white/10 bg-white/[0.03] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                }`}
              >
                {soundEnabled ? "🔊 Sound On" : "🔇 Muted"}
              </button>

              {/* Fullscreen Toggle */}
              <button
                type="button"
                data-stopwatch-fullscreen
                onClick={() => void handleToggleFullscreen()}
                className="min-h-10 px-3 rounded-full text-xs font-semibold border border-white/15 bg-white/[0.04] text-[var(--text-primary)] hover:border-[var(--neon-cyan)]/45 hover:text-[var(--neon-cyan)] transition-all cursor-pointer"
              >
                {isFullscreen ? "✕ Exit Fullscreen" : "⛶ Fullscreen"}
              </button>
            </div>
          </div>

          {/* Giant High-Contrast Tabular Monospace Readout */}
          <div className="text-center py-4 sm:py-7">
            <div
              data-stopwatch-display
              role="timer"
              aria-live="off"
              aria-label={`Elapsed time ${parts.hours}:${parts.minutes}:${parts.seconds}.${parts.fraction}`}
              className={`font-mono tabular-nums font-extrabold tracking-tight leading-none select-all ${
                isFullscreen
                  ? "text-[clamp(2.8rem,10.5vw,8.75rem)]"
                  : precision === "milliseconds"
                    ? "text-[2.45rem] sm:text-6xl md:text-7xl"
                    : "text-[2.75rem] sm:text-7xl md:text-[5rem]"
              }`}
            >
              <span className="text-[var(--text-primary)]">
                {parts.hours}:{parts.minutes}:{parts.seconds}
              </span>
              <span
                className={`${
                  swState.running
                    ? "text-[var(--neon-cyan)]"
                    : "text-[var(--neon-pink)]"
                }`}
              >
                .{parts.fraction}
              </span>
            </div>

            {/* Active Split Preview (shown once Lap 1+ has been logged) */}
            <div className="mt-3 min-h-[1.5rem] flex items-center justify-center">
              {laps.length > 0 ? (
                <p
                  data-current-lap-preview
                  className="text-xs sm:text-sm font-mono tabular-nums text-[var(--text-muted)]"
                >
                  Current Lap #{laps.length + 1}:{" "}
                  <span className="text-[var(--text-primary)] font-semibold">
                    {formatStopwatchDisplay(currentLapElapsedMs, precision)}
                  </span>
                </p>
              ) : (
                <p className="text-xs text-[var(--text-muted)]">
                  Zero-drift <code>performance.now()</code> +{" "}
                  <code>requestAnimationFrame</code>
                </p>
              )}
            </div>
          </div>

          {/* Primary Action Controls */}
          <div className="grid grid-cols-3 gap-2.5 sm:gap-3 max-w-xl mx-auto mt-3 sm:mt-4">
            <button
              type="button"
              data-stopwatch-start-pause
              onClick={handleStartPause}
              className={`min-h-12 sm:min-h-14 px-3 sm:px-6 rounded-2xl text-sm sm:text-base font-bold transition-all cursor-pointer ${
                swState.running
                  ? "bg-amber-500/20 border border-amber-400/50 text-amber-200 hover:bg-amber-500/30"
                  : "bg-gradient-to-r from-[var(--neon-cyan)] to-[var(--neon-pink)] text-[#070812] shadow-[0_0_24px_rgba(0,229,255,0.28)] hover:brightness-110"
              }`}
            >
              {swState.running
                ? "⏸ Pause"
                : swState.elapsedMs > 0
                  ? "▶ Resume"
                  : "▶ Start"}
            </button>

            <button
              type="button"
              data-stopwatch-lap
              disabled={!swState.running || laps.length >= MAX_LAPS}
              onClick={handleLap}
              className={`min-h-12 sm:min-h-14 px-3 sm:px-5 rounded-2xl text-sm sm:text-base font-bold border transition-all ${
                swState.running && laps.length < MAX_LAPS
                  ? "border-[var(--neon-cyan)]/50 bg-[rgba(0,229,255,0.14)] text-[var(--neon-cyan)] hover:bg-[rgba(0,229,255,0.22)] cursor-pointer"
                  : "border-white/10 bg-white/[0.02] text-[var(--text-muted)] opacity-50 cursor-not-allowed"
              }`}
            >
              🏁 Lap / Split
            </button>

            <button
              type="button"
              data-stopwatch-reset
              disabled={!canReset}
              onClick={handleReset}
              className={`min-h-12 sm:min-h-14 px-3 sm:px-5 rounded-2xl text-sm sm:text-base font-bold border transition-all ${
                canReset
                  ? "border-white/15 bg-white/[0.05] text-[var(--text-primary)] hover:border-rose-400/50 hover:text-rose-200 cursor-pointer"
                  : "border-white/10 bg-white/[0.02] text-[var(--text-muted)] opacity-45 cursor-not-allowed"
              }`}
            >
              ↺ Reset
            </button>
          </div>

          {/* Keyboard Shortcuts Bar */}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-[11px] sm:text-xs text-[var(--text-muted)]">
            <span className="inline-flex items-center gap-1.5">
              <kbd className="px-1.5 py-0.5 rounded bg-white/10 border border-white/15 font-mono text-[var(--text-primary)]">
                Space
              </kbd>
              Start / Pause
            </span>
            <span className="inline-flex items-center gap-1.5">
              <kbd className="px-1.5 py-0.5 rounded bg-white/10 border border-white/15 font-mono text-[var(--text-primary)]">
                L
              </kbd>
              Lap
            </span>
            <span className="inline-flex items-center gap-1.5">
              <kbd className="px-1.5 py-0.5 rounded bg-white/10 border border-white/15 font-mono text-[var(--text-primary)]">
                R
              </kbd>
              Reset
            </span>
            <span className="inline-flex items-center gap-1.5">
              <kbd className="px-1.5 py-0.5 rounded bg-white/10 border border-white/15 font-mono text-[var(--text-primary)]">
                F
              </kbd>
              Fullscreen
            </span>
          </div>

          {/* Compact Recent Laps Preview inside Fullscreen */}
          {isFullscreen && laps.length > 0 && (
            <div className="mt-6 max-w-2xl mx-auto rounded-2xl border border-white/10 bg-white/[0.03] p-4">
              <div className="flex items-center justify-between text-xs text-[var(--text-muted)] mb-2">
                <span>Latest Laps ({laps.length})</span>
                {lapStats.count >= 2 && lapStats.averageMs !== null && (
                  <span className="font-mono text-[var(--neon-cyan)]">
                    Avg {formatStopwatchDisplay(lapStats.averageMs, precision)}
                  </span>
                )}
              </div>
              <div className="space-y-1.5 max-h-40 overflow-y-auto">
                {displayLaps.slice(0, 5).map((lap) => {
                  const isFastest = lap.id === lapStats.fastestLapId;
                  const isSlowest = lap.id === lapStats.slowestLapId;
                  return (
                    <div
                      key={lap.id}
                      className="flex items-center justify-between text-xs sm:text-sm font-mono tabular-nums px-2.5 py-1.5 rounded-lg bg-white/[0.03]"
                    >
                      <span className="text-[var(--text-secondary)]">
                        #{lap.lapNumber}
                        {lap.note ? ` · ${lap.note}` : ""}
                        {isFastest && (
                          <span className="ml-2 text-emerald-300 font-sans font-semibold">
                            Fastest
                          </span>
                        )}
                        {isSlowest && (
                          <span className="ml-2 text-rose-300 font-sans font-semibold">
                            Slowest
                          </span>
                        )}
                      </span>
                      <span className="text-[var(--text-primary)] font-semibold">
                        {formatStopwatchDisplay(lap.lapMs, precision)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Laps & Splits Recorder + Stats + Copy & CSV Export */}
      <div
        className="glass-card mt-4 p-4 sm:p-6 border-white/10"
        data-stopwatch-laps
      >
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h2
              className="text-base sm:text-lg font-bold text-[var(--text-primary)]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Laps &amp; Splits{" "}
              <span className="text-xs font-mono font-normal text-[var(--text-muted)]">
                ({laps.length})
              </span>
            </h2>
            <p className="text-xs text-[var(--text-muted)]">
              Fastest (green), Slowest (red), and Average stats appear automatically from 2+ laps.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              data-copy-laps
              disabled={laps.length === 0}
              onClick={() => void handleCopyLaps()}
              className={`min-h-10 px-3.5 rounded-xl text-xs sm:text-sm font-semibold border transition-all ${
                laps.length > 0
                  ? "border-[var(--neon-cyan)]/40 bg-[rgba(0,229,255,0.1)] text-[var(--neon-cyan)] hover:bg-[rgba(0,229,255,0.18)] cursor-pointer"
                  : "border-white/10 bg-white/[0.02] text-[var(--text-muted)] opacity-45 cursor-not-allowed"
              }`}
            >
              {copiedNotice ? "✓ Copied!" : "📋 Copy Laps"}
            </button>
            <button
              type="button"
              data-export-csv
              disabled={laps.length === 0}
              onClick={handleExportCsv}
              className={`min-h-10 px-3.5 rounded-xl text-xs sm:text-sm font-semibold border transition-all ${
                laps.length > 0
                  ? "border-[var(--neon-pink)]/40 bg-[rgba(255,45,120,0.12)] text-pink-200 hover:bg-[rgba(255,45,120,0.2)] cursor-pointer"
                  : "border-white/10 bg-white/[0.02] text-[var(--text-muted)] opacity-45 cursor-not-allowed"
              }`}
            >
              {exportedNotice ? "✓ CSV Saved!" : "⬇ Export CSV"}
            </button>
          </div>
        </div>

        {/* Summary Stats Bar (visible from 2+ laps) */}
        {lapStats.count >= 2 &&
          lapStats.fastestMs !== null &&
          lapStats.slowestMs !== null &&
          lapStats.averageMs !== null && (
            <div
              data-lap-stats
              className="grid grid-cols-3 gap-2 sm:gap-3 mb-4"
            >
              <div className="rounded-xl border border-emerald-400/30 bg-emerald-500/10 p-2.5 sm:p-3">
                <p className="text-[11px] uppercase tracking-wider font-semibold text-emerald-300">
                  Fastest Lap
                </p>
                <p
                  data-stat-fastest
                  className="mt-1 font-mono tabular-nums text-xs sm:text-base font-bold text-emerald-200"
                >
                  {formatStopwatchDisplay(lapStats.fastestMs, precision)}
                </p>
              </div>
              <div className="rounded-xl border border-rose-400/30 bg-rose-500/10 p-2.5 sm:p-3">
                <p className="text-[11px] uppercase tracking-wider font-semibold text-rose-300">
                  Slowest Lap
                </p>
                <p
                  data-stat-slowest
                  className="mt-1 font-mono tabular-nums text-xs sm:text-base font-bold text-rose-200"
                >
                  {formatStopwatchDisplay(lapStats.slowestMs, precision)}
                </p>
              </div>
              <div className="rounded-xl border border-[var(--neon-cyan)]/30 bg-[rgba(0,229,255,0.08)] p-2.5 sm:p-3">
                <p className="text-[11px] uppercase tracking-wider font-semibold text-[var(--neon-cyan)]">
                  Average Lap
                </p>
                <p
                  data-stat-average
                  className="mt-1 font-mono tabular-nums text-xs sm:text-base font-bold text-[var(--text-primary)]"
                >
                  {formatStopwatchDisplay(lapStats.averageMs, precision)}
                </p>
              </div>
            </div>
          )}

        {/* Lap List */}
        {laps.length === 0 ? (
          <div className="rounded-xl border border-dashed border-white/10 bg-white/[0.02] p-6 text-center">
            <p className="text-sm text-[var(--text-secondary)]">
              Press <strong>Start</strong>, then click{" "}
              <strong>Lap / Split</strong> (or tap <kbd className="px-1.5 py-0.5 rounded bg-white/10 font-mono text-xs">L</kbd>) to record splits.
            </p>
            <p className="text-xs text-[var(--text-muted)] mt-1">
              Add optional notes like &ldquo;Warmup&rdquo; or &ldquo;Lap 1&rdquo; to any row, then copy or export to RFC 4180 CSV.
            </p>
          </div>
        ) : (
          <div className="space-y-2" data-lap-rows>
            {/* Desktop Column Header */}
            <div className="hidden sm:grid sm:grid-cols-[5.5rem_1fr_8.25rem_8.25rem] gap-3 px-3 pb-1 text-[11px] uppercase tracking-wider font-semibold text-[var(--text-muted)] border-b border-white/10">
              <span>Lap #</span>
              <span>Note</span>
              <span className="text-right">Lap Time</span>
              <span className="text-right">Split Time</span>
            </div>

            {displayLaps.map((lap) => {
              const isFastest = lap.id === lapStats.fastestLapId;
              const isSlowest = lap.id === lapStats.slowestLapId;
              const rowToneClass = isFastest
                ? "border-emerald-400/40 bg-emerald-500/[0.11]"
                : isSlowest
                  ? "border-rose-400/40 bg-rose-500/[0.11]"
                  : "border-white/10 bg-white/[0.03]";

              return (
                <div
                  key={lap.id}
                  data-lap-row={lap.lapNumber}
                  data-lap-status={
                    isFastest ? "fastest" : isSlowest ? "slowest" : "normal"
                  }
                  className={`rounded-xl border px-3 py-2.5 transition-colors ${rowToneClass}`}
                >
                  <div className="grid grid-cols-1 sm:grid-cols-[5.5rem_1fr_8.25rem_8.25rem] gap-2 sm:gap-3 items-center">
                    {/* Lap # & Fastest/Slowest Badge */}
                    <div className="flex items-center justify-between sm:justify-start gap-2">
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono font-bold text-sm text-[var(--text-primary)]">
                          #{lap.lapNumber}
                        </span>
                        {isFastest && (
                          <span
                            data-lap-badge="fastest"
                            className="px-1.5 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wide bg-emerald-500/25 text-emerald-200 border border-emerald-400/40"
                          >
                            Fastest
                          </span>
                        )}
                        {isSlowest && (
                          <span
                            data-lap-badge="slowest"
                            className="px-1.5 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wide bg-rose-500/25 text-rose-200 border border-rose-400/40"
                          >
                            Slowest
                          </span>
                        )}
                      </div>

                      {/* Mobile compact times */}
                      <div className="flex sm:hidden items-center gap-3 font-mono tabular-nums text-xs">
                        <span className="text-[var(--text-primary)] font-bold">
                          {formatStopwatchDisplay(lap.lapMs, precision)}
                        </span>
                        <span className="text-[var(--text-muted)]">
                          {formatStopwatchDisplay(lap.splitMs, precision)}
                        </span>
                      </div>
                    </div>

                    {/* Optional Lap Note Input */}
                    <div>
                      <input
                        type="text"
                        value={lap.note}
                        maxLength={MAX_LAP_NOTE_LENGTH}
                        onChange={(e) =>
                          handleLapNoteChange(lap.id, e.target.value)
                        }
                        aria-label={`Note for Lap ${lap.lapNumber}`}
                        placeholder={`Add note (e.g. Warmup, Lap ${lap.lapNumber})`}
                        className="w-full min-h-9 px-2.5 py-1 rounded-lg text-xs sm:text-sm bg-black/25 border border-white/10 text-[var(--text-primary)] placeholder:text-[var(--text-muted)]/70 focus:outline-none focus:border-[var(--neon-cyan)]/60"
                      />
                    </div>

                    {/* Desktop Lap Time */}
                    <div className="hidden sm:block text-right font-mono tabular-nums text-sm font-bold text-[var(--text-primary)]">
                      {formatStopwatchDisplay(lap.lapMs, precision)}
                    </div>

                    {/* Desktop Split Time */}
                    <div className="hidden sm:block text-right font-mono tabular-nums text-sm text-[var(--text-secondary)]">
                      {formatStopwatchDisplay(lap.splitMs, precision)}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
