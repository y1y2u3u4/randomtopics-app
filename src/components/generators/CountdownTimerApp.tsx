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
  ALARM_SOUND_OPTIONS,
  DEFAULT_TIMER_SECONDS,
  DURATION_PRESETS,
  MAX_LABEL_LENGTH,
  MAX_MULTI_TIMERS,
  MULTI_TIMER_TEMPLATES,
  QUICK_LABEL_CHIPS,
  adjustTimerSlotMs,
  canAddMultiTimer,
  clampHms,
  computeEventCountdown,
  computeEventPresetTarget,
  computeProgressRatio,
  createTimerSlot,
  formatDurationClock,
  formatEventShareSummary,
  formatTabTitle,
  msToHms,
  pad2,
  parseDateTimeLocalInput,
  pauseTimerSlot,
  resetTimerSlot,
  sanitizeTimerLabel,
  selectTabTitleTimer,
  setTimerSlotDuration,
  startTimerSlot,
  tickTimerSlot,
  type AlarmSoundId,
  type EventPresetId,
  type TimerMode,
  type TimerSlot,
} from "@/lib/generators/countdownTimer";

type AudioContextCtor = typeof AudioContext;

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
 * Synthesizes 4 distinct, zero-asset Web Audio API alarm tones:
 * Soft Bell, Digital Beep, Warm Chime, Gentle Gong.
 */
function playAlarmSound(
  ctxRef: MutableRefObject<AudioContext | null>,
  soundId: AlarmSoundId,
): void {
  const ctx = ensureAudioContext(ctxRef);
  if (!ctx) return;

  try {
    const now = ctx.currentTime + 0.01;

    if (soundId === "soft-bell") {
      const notes = [
        { delay: 0, freq: 659.25, gain: 0.16, dur: 0.9 },
        { delay: 0, freq: 1318.5, gain: 0.06, dur: 0.65 },
        { delay: 0.34, freq: 783.99, gain: 0.14, dur: 1.05 },
        { delay: 0.34, freq: 1567.98, gain: 0.05, dur: 0.7 },
      ];
      for (const n of notes) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(n.freq, now + n.delay);
        gain.gain.setValueAtTime(0.0001, now + n.delay);
        gain.gain.exponentialRampToValueAtTime(n.gain, now + n.delay + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + n.delay + n.dur);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + n.delay);
        osc.stop(now + n.delay + n.dur + 0.03);
      }
      return;
    }

    if (soundId === "digital-beep") {
      for (let i = 0; i < 3; i++) {
        const t = now + i * 0.24;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "square";
        osc.frequency.setValueAtTime(1046.5, t);
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.exponentialRampToValueAtTime(0.08, t + 0.01);
        gain.gain.setValueAtTime(0.08, t + 0.11);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.15);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.17);
      }
      return;
    }

    if (soundId === "warm-chime") {
      const chord = [523.25, 659.25, 783.99, 987.77]; // C5 E5 G5 B5
      chord.forEach((freq, idx) => {
        const t = now + idx * 0.12;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.exponentialRampToValueAtTime(0.14, t + 0.025);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.95);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 1.0);
      });
      return;
    }

    // gentle-gong
    const partials = [
      { freq: 196.0, gain: 0.18, dur: 1.85, type: "sine" as OscillatorType },
      { freq: 293.66, gain: 0.09, dur: 1.5, type: "sine" as OscillatorType },
      { freq: 415.3, gain: 0.05, dur: 1.15, type: "triangle" as OscillatorType },
      { freq: 587.33, gain: 0.025, dur: 0.85, type: "sine" as OscillatorType },
    ];
    for (const p of partials) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = p.type;
      osc.frequency.setValueAtTime(p.freq, now);
      osc.frequency.exponentialRampToValueAtTime(p.freq * 0.985, now + p.dur);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(p.gain, now + 0.035);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + p.dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + p.dur + 0.04);
    }
  } catch {
    // Web Audio is optional; never disrupt timer execution.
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

const RING_SIZE = 280;
const RING_STROKE = 12;
const RING_RADIUS = (RING_SIZE - RING_STROKE * 2) / 2;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

function getRingStrokeColor(slot: TimerSlot, ratio: number): string {
  if (slot.finished) return "#ff4d8d";
  if (slot.running && slot.remainingMs <= 10_000) return "#ff5f6d";
  if (slot.running && ratio <= 0.2) return "#fbbf24";
  return "url(#countdownRingGrad)";
}

export default function CountdownTimerApp() {
  const [mode, setMode] = useState<TimerMode>("duration");

  // Multi-timer queue (1 to 4 simultaneous named countdown timers)
  const [timers, setTimers] = useState<TimerSlot[]>(() => [
    createTimerSlot({
      id: "timer-1",
      label: "Focus Timer",
      durationMs: DEFAULT_TIMER_SECONDS * 1000,
    }),
  ]);
  const [activeTimerId, setActiveTimerId] = useState<string>("timer-1");
  const nextTimerSeqRef = useRef<number>(2);

  // Custom HH : MM : SS inputs synced to focused timer
  const [customHours, setCustomHours] = useState<string>("0");
  const [customMinutes, setCustomMinutes] = useState<string>("5");
  const [customSeconds, setCustomSeconds] = useState<string>("0");

  // Audio controls
  const [alarmSound, setAlarmSound] = useState<AlarmSoundId>("soft-bell");
  const [muted, setMuted] = useState<boolean>(false);
  const [finishedBannerLabel, setFinishedBannerLabel] = useState<string | null>(
    null,
  );
  const audioCtxRef = useRef<AudioContext | null>(null);

  // Event Date Countdown state (hydrated cleanly on mount to avoid SSR mismatch)
  const [eventLabel, setEventLabel] = useState<string>("New Year");
  const [eventInputValue, setEventInputValue] = useState<string>("");
  const [eventTargetEpochMs, setEventTargetEpochMs] = useState<number | null>(
    null,
  );
  const [eventActive, setEventActive] = useState<boolean>(true);
  const [eventNowMs, setEventNowMs] = useState<number | null>(null);
  const [eventPresetActive, setEventPresetActive] =
    useState<EventPresetId | null>("new-year");
  const [eventCopied, setEventCopied] = useState<boolean>(false);
  const eventAlarmFiredRef = useRef<boolean>(false);

  // Fullscreen state
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const stageRef = useRef<HTMLDivElement | null>(null);

  // Preserve original document title for clean restore
  const baseTitleRef = useRef<string>(
    "Online Countdown Timer — Free Fullscreen & Multi-Timer",
  );
  const announcedGenerateRef = useRef<boolean>(false);

  const activeTimer = useMemo(
    () => timers.find((t) => t.id === activeTimerId) ?? timers[0],
    [timers, activeTimerId],
  );

  const notifyEngagement = useCallback((action: string, activeMode: TimerMode) => {
    track("generate_success", {
      tool_type: "countdown_timer",
      generator: action,
      mode: activeMode,
    });
    if (!announcedGenerateRef.current) {
      announcedGenerateRef.current = true;
    }
  }, []);

  // Capture initial document.title on mount and restore on unmount
  useEffect(() => {
    if (typeof document !== "undefined" && document.title) {
      baseTitleRef.current = document.title;
    }

    return () => {
      if (typeof document !== "undefined" && baseTitleRef.current) {
        document.title = baseTitleRef.current;
      }
    };
  }, []);

  // Keep custom HH:MM:SS inputs synced when switching focused timer
  const syncCustomInputsFromMs = useCallback((ms: number) => {
    const hms = msToHms(ms);
    setCustomHours(String(hms.hours));
    setCustomMinutes(String(hms.minutes));
    setCustomSeconds(String(hms.seconds));
  }, []);

  // Drift-free ticker for all running duration timers + event date countdown
  const hasRunningDuration = useMemo(
    () => timers.some((t) => t.running),
    [timers],
  );

  useEffect(() => {
    if (!hasRunningDuration) return;

    const step = () => {
      const nowEpoch = Date.now();
      const monoNow = getMonoNow();
      let finishedLabel: string | null = null;

      setTimers((prev) => {
        let changed = false;
        const next = prev.map((slot) => {
          if (!slot.running) return slot;
          const res = tickTimerSlot(slot, nowEpoch, monoNow);
          if (res.slot !== slot) changed = true;
          if (res.justFinished) {
            finishedLabel = res.slot.label;
          }
          return res.slot;
        });
        return changed ? next : prev;
      });

      if (finishedLabel) {
        setFinishedBannerLabel(finishedLabel);
        if (!muted) {
          playAlarmSound(audioCtxRef, alarmSound);
        }
      }
    };

    // Use both fast animation ticks (smooth SVG ring) and 250ms interval
    // (keeps browser tab title & completion alarm accurate in background tabs).
    let rafId = 0;
    const onFrame = () => {
      step();
      rafId = window.requestAnimationFrame(onFrame);
    };
    rafId = window.requestAnimationFrame(onFrame);
    const intervalId = window.setInterval(step, 250);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearInterval(intervalId);
    };
  }, [hasRunningDuration, alarmSound, muted]);

  // Event Date Countdown 1-second drift-free tick
  useEffect(() => {
    if (mode !== "event" || !eventActive || eventTargetEpochMs === null) return;
    const tickEvent = () => {
      const now = Date.now();
      setEventNowMs(now);
      if (now >= eventTargetEpochMs && !eventAlarmFiredRef.current) {
        eventAlarmFiredRef.current = true;
        setFinishedBannerLabel(eventLabel || "Event Countdown");
        if (!muted) {
          playAlarmSound(audioCtxRef, alarmSound);
        }
      }
    };
    const id = window.setInterval(tickEvent, 250);
    return () => window.clearInterval(id);
  }, [mode, eventActive, eventTargetEpochMs, eventLabel, alarmSound, muted]);

  const eventBreakdown = useMemo(() => {
    if (eventTargetEpochMs === null || eventNowMs === null) return null;
    return computeEventCountdown(eventTargetEpochMs, eventNowMs);
  }, [eventTargetEpochMs, eventNowMs]);

  // Sync live countdown into browser Tab title and restore when paused/reset/zero
  const titleTimer = useMemo(
    () => selectTabTitleTimer(timers, activeTimer.id),
    [timers, activeTimer.id],
  );

  useEffect(() => {
    if (typeof document === "undefined") return;
    const nextTitle = formatTabTitle({
      mode,
      baseTitle: baseTitleRef.current,
      runningSlot: titleTimer,
      eventActive: mode === "event" && eventActive,
      eventLabel,
      eventBreakdown,
    });
    if (document.title !== nextTitle) {
      document.title = nextTitle;
    }
  }, [mode, titleTimer, eventActive, eventLabel, eventBreakdown]);

  // Listen to native fullscreen exit (e.g. Esc pressed in browser fullscreen)
  useEffect(() => {
    const onFsChange = () => {
      if (typeof document === "undefined") return;
      if (!document.fullscreenElement) {
        setIsFullscreen(false);
      }
    };
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  // Duration timer actions
  const handleToggleTimer = useCallback(
    (id: string) => {
      ensureAudioContext(audioCtxRef);
      const nowEpoch = Date.now();
      const monoNow = getMonoNow();
      let started = false;
      setTimers((prev) =>
        prev.map((slot) => {
          if (slot.id !== id) return slot;
          if (slot.running) {
            return pauseTimerSlot(slot, nowEpoch, monoNow);
          }
          started = true;
          return startTimerSlot(slot, nowEpoch, monoNow);
        }),
      );
      if (started) {
        setFinishedBannerLabel(null);
        notifyEngagement("timer_start", "duration");
      }
    },
    [notifyEngagement],
  );

  const handleResetTimer = useCallback((id: string) => {
    setFinishedBannerLabel(null);
    setTimers((prev) =>
      prev.map((slot) => (slot.id === id ? resetTimerSlot(slot) : slot)),
    );
  }, []);

  const handlePresetClick = useCallback(
    (presetSeconds: number, presetTitle: string) => {
      ensureAudioContext(audioCtxRef);
      const durationMs = presetSeconds * 1000;
      const nowEpoch = Date.now();
      const monoNow = getMonoNow();
      setFinishedBannerLabel(null);
      syncCustomInputsFromMs(durationMs);
      setTimers((prev) =>
        prev.map((slot) => {
          if (slot.id !== activeTimer.id) return slot;
          const updated = setTimerSlotDuration(slot, durationMs, presetTitle);
          return startTimerSlot(updated, nowEpoch, monoNow);
        }),
      );
      notifyEngagement(`preset_${presetSeconds}s`, "duration");
    },
    [activeTimer.id, notifyEngagement, syncCustomInputsFromMs],
  );

  const handleApplyCustomTime = useCallback(
    (autoStart: boolean) => {
      const parsed = clampHms(
        Number(customHours),
        Number(customMinutes),
        Number(customSeconds),
      );
      if (parsed.totalMs <= 0) return;
      ensureAudioContext(audioCtxRef);
      const nowEpoch = Date.now();
      const monoNow = getMonoNow();
      setFinishedBannerLabel(null);
      setCustomHours(String(parsed.hours));
      setCustomMinutes(String(parsed.minutes));
      setCustomSeconds(String(parsed.seconds));
      setTimers((prev) =>
        prev.map((slot) => {
          if (slot.id !== activeTimer.id) return slot;
          const updated = setTimerSlotDuration(slot, parsed.totalMs);
          return autoStart ? startTimerSlot(updated, nowEpoch, monoNow) : updated;
        }),
      );
      if (autoStart) {
        notifyEngagement("custom_start", "duration");
      }
    },
    [
      activeTimer.id,
      customHours,
      customMinutes,
      customSeconds,
      notifyEngagement,
    ],
  );

  const handleAdjustMs = useCallback(
    (id: string, deltaMs: number) => {
      const nowEpoch = Date.now();
      const monoNow = getMonoNow();
      setTimers((prev) =>
        prev.map((slot) =>
          slot.id === id
            ? adjustTimerSlotMs(slot, deltaMs, nowEpoch, monoNow)
            : slot,
        ),
      );
    },
    [],
  );

  const handleUpdateLabel = useCallback((id: string, nextRaw: string) => {
    setTimers((prev) =>
      prev.map((slot) =>
        slot.id === id
          ? { ...slot, label: nextRaw.slice(0, MAX_LABEL_LENGTH) }
          : slot,
      ),
    );
  }, []);

  const handleBlurLabel = useCallback((id: string) => {
    setTimers((prev) =>
      prev.map((slot) =>
        slot.id === id
          ? { ...slot, label: sanitizeTimerLabel(slot.label, "Focus Timer") }
          : slot,
      ),
    );
  }, []);

  const handleAddMultiTimer = useCallback(
    (template?: { label: string; seconds: number }) => {
      ensureAudioContext(audioCtxRef);
      setTimers((prev) => {
        if (!canAddMultiTimer(prev)) return prev;
        const seq = nextTimerSeqRef.current++;
        const fallbackTemplate =
          MULTI_TIMER_TEMPLATES[(prev.length - 1) % MULTI_TIMER_TEMPLATES.length];
        const chosen = template ?? {
          label: fallbackTemplate?.label ?? `Timer ${seq}`,
          seconds: fallbackTemplate?.seconds ?? 300,
        };
        const created = createTimerSlot({
          id: `timer-${seq}`,
          label: chosen.label,
          durationMs: chosen.seconds * 1000,
        });
        return [...prev, created];
      });
      notifyEngagement("multi_timer_add", "duration");
    },
    [notifyEngagement],
  );

  const handleRemoveTimer = useCallback(
    (id: string) => {
      setTimers((prev) => {
        if (prev.length <= 1) return prev;
        const filtered = prev.filter((t) => t.id !== id);
        if (activeTimerId === id && filtered[0]) {
          setActiveTimerId(filtered[0].id);
          syncCustomInputsFromMs(filtered[0].durationMs);
        }
        return filtered;
      });
    },
    [activeTimerId, syncCustomInputsFromMs],
  );

  const handleFocusTimer = useCallback(
    (slot: TimerSlot) => {
      setActiveTimerId(slot.id);
      syncCustomInputsFromMs(slot.durationMs);
    },
    [syncCustomInputsFromMs],
  );

  // Fullscreen toggle with native Fullscreen API + fixed-overlay fallback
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
        // CSS fixed overlay fullscreen remains active even if native API is blocked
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

  // Event Date Countdown actions
  const handleSelectEventPreset = useCallback(
    (presetId: EventPresetId) => {
      const now = new Date();
      const target = computeEventPresetTarget(presetId, now);
      eventAlarmFiredRef.current = false;
      setEventLabel(target.label);
      setEventInputValue(target.isoLocal);
      setEventTargetEpochMs(target.targetDate.getTime());
      setEventNowMs(now.getTime());
      setEventPresetActive(presetId);
      setEventActive(true);
      setFinishedBannerLabel(null);
      notifyEngagement(`event_preset_${presetId}`, "event");
    },
    [notifyEngagement],
  );

  const handleEventInputChange = useCallback(
    (value: string) => {
      setEventInputValue(value);
      setEventPresetActive(null);
      const parsed = parseDateTimeLocalInput(value);
      if (parsed) {
        eventAlarmFiredRef.current = false;
        setEventTargetEpochMs(parsed.getTime());
        setEventNowMs(Date.now());
        setEventActive(true);
        notifyEngagement("event_custom_date", "event");
      }
    },
    [notifyEngagement],
  );

  const handleCopyEventSummary = useCallback(async () => {
    if (eventTargetEpochMs === null || !eventBreakdown) return;
    const summary = formatEventShareSummary({
      label: eventLabel,
      targetDate: new Date(eventTargetEpochMs),
      breakdown: eventBreakdown,
    });
    const ok = await copyText(summary);
    if (ok) {
      setEventCopied(true);
      window.setTimeout(() => setEventCopied(false), 1800);
      track("copy_result", { tool_type: "countdown_timer", mode: "event" });
    }
  }, [eventTargetEpochMs, eventBreakdown, eventLabel]);

  // Global keyboard shortcuts: Space (Pause/Resume), R (Reset), Escape (Exit Fullscreen)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;

      if (e.key === "Escape" && isFullscreen) {
        e.preventDefault();
        void handleToggleFullscreen();
        return;
      }

      if (mode !== "duration") return;

      if (e.code === "Space" || e.key === " ") {
        if (
          closestMatches(e.target, INTERACTIVE_SELECTOR) ||
          closestMatches(document.activeElement, INTERACTIVE_SELECTOR)
        ) {
          return;
        }
        e.preventDefault();
        handleToggleTimer(activeTimer.id);
        return;
      }

      if (e.key === "r" || e.key === "R") {
        if (
          closestMatches(e.target, EDITABLE_SELECTOR) ||
          closestMatches(document.activeElement, EDITABLE_SELECTOR)
        ) {
          return;
        }
        e.preventDefault();
        handleResetTimer(activeTimer.id);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    mode,
    activeTimer.id,
    isFullscreen,
    handleToggleTimer,
    handleResetTimer,
    handleToggleFullscreen,
  ]);

  const progressRatio = computeProgressRatio(
    activeTimer.remainingMs,
    activeTimer.durationMs,
  );
  const strokeDashoffset = RING_CIRCUMFERENCE * (1 - progressRatio);
  const ringStroke = getRingStrokeColor(activeTimer, progressRatio);

  const finishTimeLabel = useMemo(() => {
    if (!activeTimer.running || !activeTimer.targetEpochMs) return null;
    try {
      return new Date(activeTimer.targetEpochMs).toLocaleTimeString([], {
        hour: "numeric",
        minute: "2-digit",
      });
    } catch {
      return null;
    }
  }, [activeTimer.running, activeTimer.targetEpochMs]);

  return (
    <section
      className="max-w-3xl mx-auto px-4 sm:px-6 pb-8"
      data-countdown-timer-app
    >
      {/* Mode Switcher */}
      <div
        className="flex flex-wrap items-center justify-center gap-2 mb-4"
        role="tablist"
        aria-label="Countdown Timer Modes"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mode === "duration"}
          data-mode-tab="duration"
          onClick={() => setMode("duration")}
          className={`min-h-11 px-4 sm:px-5 py-2 rounded-full text-sm font-semibold border transition-all cursor-pointer ${
            mode === "duration"
              ? "border-[var(--neon-cyan)]/60 bg-[rgba(0,229,255,0.14)] text-[var(--neon-cyan)] shadow-[0_0_20px_rgba(0,229,255,0.16)]"
              : "border-white/10 bg-white/[0.03] text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:border-white/20"
          }`}
        >
          ⏱️ Duration Timer
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "event"}
          data-mode-tab="event"
          onClick={() => {
            const now = new Date();
            if (eventTargetEpochMs === null) {
              const ny = computeEventPresetTarget("new-year", now);
              setEventLabel(ny.label);
              setEventInputValue(ny.isoLocal);
              setEventTargetEpochMs(ny.targetDate.getTime());
              setEventPresetActive("new-year");
              setEventActive(true);
            }
            setEventNowMs(now.getTime());
            setMode("event");
            notifyEngagement("mode_event", "event");
          }}
          className={`min-h-11 px-4 sm:px-5 py-2 rounded-full text-sm font-semibold border transition-all cursor-pointer ${
            mode === "event"
              ? "border-[var(--neon-cyan)]/60 bg-[rgba(0,229,255,0.14)] text-[var(--neon-cyan)] shadow-[0_0_20px_rgba(0,229,255,0.16)]"
              : "border-white/10 bg-white/[0.03] text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:border-white/20"
          }`}
        >
          📅 Event Date Countdown
        </button>
      </div>

      {/* Finished Alarm Alert Banner */}
      {finishedBannerLabel && (
        <div
          role="alert"
          data-timer-finished-banner
          className="mb-4 rounded-2xl border border-[var(--neon-pink)]/50 bg-[rgba(255,77,141,0.14)] px-4 py-3 flex flex-wrap items-center justify-between gap-3"
        >
          <p className="text-sm font-semibold text-[var(--text-primary)]">
            🔔 Time&apos;s up — <span className="text-[var(--neon-pink)]">{finishedBannerLabel}</span> finished!
          </p>
          <button
            type="button"
            onClick={() => setFinishedBannerLabel(null)}
            className="min-h-9 px-3.5 py-1.5 rounded-full text-xs font-bold bg-[var(--neon-pink)] text-white hover:opacity-90 cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Main Stage Card (also powers Classroom / TV Fullscreen Mode) */}
      <div
        ref={stageRef}
        data-timer-stage
        data-fullscreen={isFullscreen ? "true" : "false"}
        className={
          isFullscreen
            ? "fixed inset-0 z-50 bg-[#070913] text-[var(--text-primary)] flex flex-col items-center justify-center p-4 sm:p-8 overflow-y-auto"
            : "glass-card p-5 sm:p-8"
        }
      >
        {/* Top Utility Bar: Audio Controls & Fullscreen */}
        <div
          className={`w-full flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-white/10 ${
            isFullscreen ? "max-w-4xl mb-6" : "mb-5"
          }`}
        >
          <div className="flex flex-wrap items-center gap-2">
            <label htmlFor="alarm-sound-select" className="sr-only">
              Alarm sound
            </label>
            <select
              id="alarm-sound-select"
              data-alarm-select
              value={alarmSound}
              onChange={(e) => setAlarmSound(e.target.value as AlarmSoundId)}
              className="min-h-10 rounded-xl border border-white/15 bg-white/[0.05] px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
            >
              {ALARM_SOUND_OPTIONS.map((opt) => (
                <option
                  key={opt.id}
                  value={opt.id}
                  className="bg-[#0d111e] text-white"
                >
                  🔔 {opt.label}
                </option>
              ))}
            </select>
            <button
              type="button"
              data-test-sound-btn
              onClick={() => {
                setMuted(false);
                playAlarmSound(audioCtxRef, alarmSound);
              }}
              className="min-h-10 px-3 py-1.5 rounded-xl border border-white/15 bg-white/[0.04] text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--neon-cyan)] hover:border-[var(--neon-cyan)]/40 transition-colors cursor-pointer"
            >
              ▶ Test
            </button>
            <button
              type="button"
              data-mute-btn
              aria-pressed={muted}
              onClick={() => setMuted((m) => !m)}
              className={`min-h-10 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                muted
                  ? "border-amber-400/40 bg-amber-400/10 text-amber-300"
                  : "border-white/15 bg-white/[0.04] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              {muted ? "🔇 Muted" : "🔊 Sound On"}
            </button>
          </div>

          <button
            type="button"
            data-fullscreen-btn
            onClick={() => void handleToggleFullscreen()}
            className="min-h-10 px-3.5 py-1.5 rounded-xl border border-[var(--neon-cyan)]/35 bg-[rgba(0,229,255,0.08)] text-xs font-semibold text-[var(--neon-cyan)] hover:bg-[rgba(0,229,255,0.16)] transition-colors cursor-pointer"
          >
            {isFullscreen ? "✕ Exit Fullscreen" : "⛶ Fullscreen TV"}
          </button>
        </div>

        {/* DURATION TIMER MODE */}
        {mode === "duration" ? (
          <div className={`w-full ${isFullscreen ? "max-w-4xl" : ""}`}>
            {/* Active Timer Label Input (hidden in fullscreen; label shown inside ring) */}
            {!isFullscreen && (
              <div className="mb-5">
                <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                  <label
                    htmlFor="active-timer-label"
                    className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] shrink-0"
                  >
                    Timer Label
                  </label>
                  <input
                    id="active-timer-label"
                    data-timer-label-input
                    type="text"
                    maxLength={MAX_LABEL_LENGTH}
                    value={activeTimer.label}
                    onChange={(e) =>
                      handleUpdateLabel(activeTimer.id, e.target.value)
                    }
                    onBlur={() => handleBlurLabel(activeTimer.id)}
                    placeholder="e.g. Presentation, Pasta, Study Sprint"
                    className="w-full min-h-10 rounded-xl border border-white/15 bg-white/[0.05] px-3.5 py-2 text-sm font-medium text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--neon-cyan)]"
                  />
                </div>
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {QUICK_LABEL_CHIPS.map((chip) => (
                    <button
                      key={chip}
                      type="button"
                      onClick={() => handleUpdateLabel(activeTimer.id, chip)}
                      className={`px-2.5 py-1 rounded-full text-[11px] font-medium border transition-colors cursor-pointer ${
                        activeTimer.label === chip
                          ? "border-[var(--neon-cyan)]/50 bg-[rgba(0,229,255,0.12)] text-[var(--neon-cyan)]"
                          : "border-white/10 text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:border-white/20"
                      }`}
                    >
                      {chip}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Circular SVG Progress Ring + Crisp Monospace Display */}
            <div className="flex flex-col items-center justify-center my-2 sm:my-4">
              <div
                className={`relative flex items-center justify-center ${
                  isFullscreen
                    ? "w-[min(76vw,380px)] h-[min(76vw,380px)]"
                    : "w-[248px] h-[248px] sm:w-[280px] sm:h-[280px]"
                }`}
              >
                <svg
                  viewBox={`0 0 ${RING_SIZE} ${RING_SIZE}`}
                  className="w-full h-full -rotate-90 drop-shadow-[0_0_24px_rgba(0,229,255,0.18)]"
                  aria-hidden="true"
                >
                  <defs>
                    <linearGradient
                      id="countdownRingGrad"
                      x1="0%"
                      y1="0%"
                      x2="100%"
                      y2="100%"
                    >
                      <stop offset="0%" stopColor="#00e5ff" />
                      <stop offset="100%" stopColor="#a855f7" />
                    </linearGradient>
                  </defs>
                  <circle
                    cx={RING_SIZE / 2}
                    cy={RING_SIZE / 2}
                    r={RING_RADIUS}
                    fill="none"
                    stroke="rgba(255,255,255,0.08)"
                    strokeWidth={RING_STROKE}
                  />
                  <circle
                    data-progress-ring
                    cx={RING_SIZE / 2}
                    cy={RING_SIZE / 2}
                    r={RING_RADIUS}
                    fill="none"
                    stroke={ringStroke}
                    strokeWidth={RING_STROKE}
                    strokeLinecap="round"
                    strokeDasharray={RING_CIRCUMFERENCE}
                    strokeDashoffset={strokeDashoffset}
                    className="transition-[stroke-dashoffset,stroke] duration-150 ease-linear"
                  />
                </svg>

                <div className="absolute inset-0 flex flex-col items-center justify-center px-4 text-center">
                  <span
                    className="text-xs font-semibold uppercase tracking-widest text-[var(--neon-cyan)] truncate max-w-[180px] sm:max-w-[210px] mb-1"
                    data-active-timer-name
                  >
                    {activeTimer.label || "Focus Timer"}
                  </span>
                  <div
                    data-timer-display
                    role="timer"
                    aria-live="off"
                    className={`font-mono font-extrabold tabular-nums tracking-tight text-[var(--text-primary)] ${
                      isFullscreen
                        ? "text-6xl sm:text-7xl"
                        : activeTimer.remainingMs >= 3_600_000
                          ? "text-4xl sm:text-5xl"
                          : "text-5xl sm:text-6xl"
                    }`}
                  >
                    {formatDurationClock(activeTimer.remainingMs)}
                  </div>
                  <div className="mt-2 flex items-center gap-2 text-xs text-[var(--text-muted)]">
                    <span
                      className={`inline-block w-2 h-2 rounded-full ${
                        activeTimer.finished
                          ? "bg-[var(--neon-pink)] animate-pulse"
                          : activeTimer.running
                            ? "bg-emerald-400 animate-pulse"
                            : "bg-white/30"
                      }`}
                    />
                    <span data-timer-status>
                      {activeTimer.finished
                        ? "Time's Up!"
                        : activeTimer.running
                          ? finishTimeLabel
                            ? `Running · Ends ${finishTimeLabel}`
                            : "Running"
                          : activeTimer.remainingMs < activeTimer.durationMs
                            ? "Paused"
                            : "Ready"}
                    </span>
                  </div>
                </div>
              </div>

              {/* Primary Controls */}
              <div className="flex flex-wrap items-center justify-center gap-2.5 mt-5">
                <button
                  type="button"
                  data-start-pause-btn
                  onClick={() => handleToggleTimer(activeTimer.id)}
                  className="min-h-12 min-w-[144px] px-6 py-3 rounded-full font-bold text-sm sm:text-base bg-gradient-to-r from-[var(--neon-cyan)] to-[var(--neon-purple)] text-[#070913] shadow-[0_0_24px_rgba(0,229,255,0.28)] hover:brightness-110 active:scale-[0.98] transition-all cursor-pointer"
                >
                  {activeTimer.running
                    ? "⏸ Pause"
                    : activeTimer.finished
                      ? "↻ Restart"
                      : activeTimer.remainingMs < activeTimer.durationMs
                        ? "▶ Resume"
                        : "▶ Start"}
                </button>
                <button
                  type="button"
                  data-reset-btn
                  onClick={() => handleResetTimer(activeTimer.id)}
                  className="min-h-12 px-5 py-3 rounded-full font-semibold text-sm border border-white/15 bg-white/[0.05] text-[var(--text-primary)] hover:border-white/30 hover:bg-white/[0.08] transition-colors cursor-pointer"
                >
                  ↺ Reset
                </button>
                <button
                  type="button"
                  data-add-1m-btn
                  onClick={() => handleAdjustMs(activeTimer.id, 60_000)}
                  className="min-h-12 px-3.5 py-3 rounded-full font-semibold text-xs sm:text-sm border border-white/10 bg-white/[0.03] text-[var(--text-secondary)] hover:text-[var(--neon-cyan)] hover:border-[var(--neon-cyan)]/40 transition-colors cursor-pointer"
                >
                  +1m
                </button>
                <button
                  type="button"
                  data-add-5m-btn
                  onClick={() => handleAdjustMs(activeTimer.id, 300_000)}
                  className="min-h-12 px-3.5 py-3 rounded-full font-semibold text-xs sm:text-sm border border-white/10 bg-white/[0.03] text-[var(--text-secondary)] hover:text-[var(--neon-cyan)] hover:border-[var(--neon-cyan)]/40 transition-colors cursor-pointer"
                >
                  +5m
                </button>
              </div>

              <p className="mt-3 text-[11px] text-[var(--text-muted)] text-center">
                Shortcuts:{" "}
                <kbd className="px-1.5 py-0.5 rounded bg-white/10 text-[var(--text-primary)] font-mono">
                  Space
                </kbd>{" "}
                Pause / Resume ·{" "}
                <kbd className="px-1.5 py-0.5 rounded bg-white/10 text-[var(--text-primary)] font-mono">
                  R
                </kbd>{" "}
                Reset
                {isFullscreen && (
                  <>
                    {" "}
                    ·{" "}
                    <kbd className="px-1.5 py-0.5 rounded bg-white/10 text-[var(--text-primary)] font-mono">
                      Esc
                    </kbd>{" "}
                    Exit Fullscreen
                  </>
                )}
              </p>
            </div>

            {/* Quick Presets & Custom HH:MM:SS (shown in normal view) */}
            {!isFullscreen && (
              <>
                <div className="mt-6 pt-5 border-t border-white/10">
                  <p className="text-xs font-semibold uppercase tracking-widest text-[var(--text-muted)] mb-2.5">
                    1-Click Quick Presets (starts immediately)
                  </p>
                  <div
                    className="grid grid-cols-2 sm:grid-cols-4 gap-2"
                    data-duration-presets
                  >
                    {DURATION_PRESETS.map((preset) => {
                      const isSelected =
                        activeTimer.durationMs === preset.seconds * 1000;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          data-preset={preset.id}
                          onClick={() =>
                            handlePresetClick(preset.seconds, preset.defaultTitle)
                          }
                          className={`min-h-11 px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition-all cursor-pointer ${
                            isSelected
                              ? "border-[var(--neon-cyan)]/60 bg-[rgba(0,229,255,0.14)] text-[var(--neon-cyan)]"
                              : "border-white/10 bg-white/[0.03] text-[var(--text-primary)] hover:border-[var(--neon-cyan)]/40 hover:bg-white/[0.06]"
                          }`}
                        >
                          {preset.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Custom HH : MM : SS */}
                <form
                  className="mt-5 pt-5 border-t border-white/10"
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleApplyCustomTime(true);
                  }}
                >
                  <p className="text-xs font-semibold uppercase tracking-widest text-[var(--text-muted)] mb-2.5">
                    Custom Duration (HH : MM : SS)
                  </p>
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 items-end">
                    <div>
                      <label
                        htmlFor="custom-hours"
                        className="block text-[11px] text-[var(--text-muted)] mb-1"
                      >
                        Hours
                      </label>
                      <input
                        id="custom-hours"
                        data-custom-hours
                        type="number"
                        min={0}
                        max={99}
                        inputMode="numeric"
                        value={customHours}
                        onChange={(e) => setCustomHours(e.target.value)}
                        className="w-full min-h-11 rounded-xl border border-white/15 bg-white/[0.05] px-3 py-2 text-center font-mono text-base font-bold tabular-nums text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="custom-minutes"
                        className="block text-[11px] text-[var(--text-muted)] mb-1"
                      >
                        Minutes
                      </label>
                      <input
                        id="custom-minutes"
                        data-custom-minutes
                        type="number"
                        min={0}
                        max={59}
                        inputMode="numeric"
                        value={customMinutes}
                        onChange={(e) => setCustomMinutes(e.target.value)}
                        className="w-full min-h-11 rounded-xl border border-white/15 bg-white/[0.05] px-3 py-2 text-center font-mono text-base font-bold tabular-nums text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="custom-seconds"
                        className="block text-[11px] text-[var(--text-muted)] mb-1"
                      >
                        Seconds
                      </label>
                      <input
                        id="custom-seconds"
                        data-custom-seconds
                        type="number"
                        min={0}
                        max={59}
                        inputMode="numeric"
                        value={customSeconds}
                        onChange={(e) => setCustomSeconds(e.target.value)}
                        className="w-full min-h-11 rounded-xl border border-white/15 bg-white/[0.05] px-3 py-2 text-center font-mono text-base font-bold tabular-nums text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
                      />
                    </div>
                    <button
                      type="submit"
                      data-apply-custom-btn
                      className="col-span-3 sm:col-span-1 min-h-11 px-4 py-2 rounded-xl font-bold text-sm border border-[var(--neon-cyan)]/50 bg-[rgba(0,229,255,0.12)] text-[var(--neon-cyan)] hover:bg-[rgba(0,229,255,0.2)] transition-colors cursor-pointer"
                    >
                      Set &amp; Start
                    </button>
                  </div>
                </form>
              </>
            )}
          </div>
        ) : (
          /* EVENT DATE COUNTDOWN MODE */
          <div className={`w-full ${isFullscreen ? "max-w-4xl" : ""}`}>
            {!isFullscreen && (
              <div className="space-y-4 mb-6">
                {/* 1-Click Event Presets */}
                <div>
                  <p className="text-xs font-semibold uppercase tracking-widest text-[var(--text-muted)] mb-2">
                    1-Click Event Presets
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      data-event-preset="new-year"
                      onClick={() => handleSelectEventPreset("new-year")}
                      className={`min-h-10 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition-colors cursor-pointer ${
                        eventPresetActive === "new-year"
                          ? "border-[var(--neon-cyan)]/60 bg-[rgba(0,229,255,0.14)] text-[var(--neon-cyan)]"
                          : "border-white/10 bg-white/[0.03] text-[var(--text-primary)] hover:border-white/25"
                      }`}
                    >
                      🎆 New Year
                    </button>
                    <button
                      type="button"
                      data-event-preset="christmas"
                      onClick={() => handleSelectEventPreset("christmas")}
                      className={`min-h-10 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition-colors cursor-pointer ${
                        eventPresetActive === "christmas"
                          ? "border-[var(--neon-cyan)]/60 bg-[rgba(0,229,255,0.14)] text-[var(--neon-cyan)]"
                          : "border-white/10 bg-white/[0.03] text-[var(--text-primary)] hover:border-white/25"
                      }`}
                    >
                      🎄 Christmas
                    </button>
                    <button
                      type="button"
                      data-event-preset="next-monday"
                      onClick={() => handleSelectEventPreset("next-monday")}
                      className={`min-h-10 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition-colors cursor-pointer ${
                        eventPresetActive === "next-monday"
                          ? "border-[var(--neon-cyan)]/60 bg-[rgba(0,229,255,0.14)] text-[var(--neon-cyan)]"
                          : "border-white/10 bg-white/[0.03] text-[var(--text-primary)] hover:border-white/25"
                      }`}
                    >
                      📅 Next Monday
                    </button>
                  </div>
                </div>

                {/* Custom Event Name & Target Date/Time */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="event-title-input"
                      className="block text-xs font-semibold text-[var(--text-muted)] mb-1"
                    >
                      Event Name
                    </label>
                    <input
                      id="event-title-input"
                      data-event-label-input
                      type="text"
                      maxLength={MAX_LABEL_LENGTH}
                      value={eventLabel}
                      onChange={(e) => setEventLabel(e.target.value)}
                      placeholder="e.g. Launch Day, Vacation, Exam"
                      className="w-full min-h-11 rounded-xl border border-white/15 bg-white/[0.05] px-3.5 py-2 text-sm font-medium text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="event-datetime-input"
                      className="block text-xs font-semibold text-[var(--text-muted)] mb-1"
                    >
                      Target Date &amp; Time
                    </label>
                    <input
                      id="event-datetime-input"
                      data-event-datetime-input
                      type="datetime-local"
                      value={eventInputValue}
                      onChange={(e) => handleEventInputChange(e.target.value)}
                      className="w-full min-h-11 rounded-xl border border-white/15 bg-white/[0.05] px-3 py-2 text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)] [color-scheme:dark]"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Event Countdown Live Display */}
            <div className="text-center py-4">
              <p className="text-xs sm:text-sm uppercase tracking-widest font-bold text-[var(--neon-cyan)] mb-2">
                Counting down to
              </p>
              <h2
                data-event-heading
                className="text-2xl sm:text-3xl font-extrabold text-[var(--text-primary)] mb-5"
                style={{ fontFamily: "var(--font-display)" }}
              >
                {eventLabel.trim() || "Target Event"}
              </h2>

              <div
                data-event-countdown-grid
                className="grid grid-cols-4 gap-2 sm:gap-4 max-w-xl mx-auto"
              >
                {[
                  {
                    unit: "Days",
                    value: eventBreakdown ? String(eventBreakdown.days) : "--",
                  },
                  {
                    unit: "Hours",
                    value: eventBreakdown ? pad2(eventBreakdown.hours) : "--",
                  },
                  {
                    unit: "Minutes",
                    value: eventBreakdown ? pad2(eventBreakdown.minutes) : "--",
                  },
                  {
                    unit: "Seconds",
                    value: eventBreakdown ? pad2(eventBreakdown.seconds) : "--",
                  },
                ].map((tile) => (
                  <div
                    key={tile.unit}
                    className="rounded-2xl border border-white/10 bg-white/[0.04] py-4 px-2 sm:py-6 sm:px-4"
                  >
                    <div
                      data-event-unit={tile.unit.toLowerCase()}
                      className={`font-mono font-extrabold tabular-nums text-[var(--text-primary)] ${
                        isFullscreen
                          ? "text-4xl sm:text-7xl"
                          : "text-2xl sm:text-5xl"
                      }`}
                    >
                      {tile.value}
                    </div>
                    <div className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mt-1.5">
                      {tile.unit}
                    </div>
                  </div>
                ))}
              </div>

              {eventBreakdown?.isPast && (
                <p className="mt-4 text-sm font-semibold text-[var(--neon-pink)]">
                  🎉 This date has arrived! Pick a future date or preset above.
                </p>
              )}

              <div className="flex flex-wrap items-center justify-center gap-2.5 mt-6">
                <button
                  type="button"
                  data-event-toggle-btn
                  onClick={() => setEventActive((a) => !a)}
                  className="min-h-11 px-5 py-2.5 rounded-full text-sm font-bold border border-[var(--neon-cyan)]/45 bg-[rgba(0,229,255,0.12)] text-[var(--neon-cyan)] hover:bg-[rgba(0,229,255,0.2)] cursor-pointer"
                >
                  {eventActive ? "⏸ Pause Live Tick" : "▶ Resume Live Tick"}
                </button>
                <button
                  type="button"
                  data-event-copy-btn
                  onClick={() => void handleCopyEventSummary()}
                  className="min-h-11 px-5 py-2.5 rounded-full text-sm font-semibold border border-white/15 bg-white/[0.05] text-[var(--text-primary)] hover:border-white/30 cursor-pointer"
                >
                  {eventCopied ? "✓ Copied!" : "📋 Copy Countdown"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Multi-Timer Queue (up to 4 simultaneous named timers in Duration mode) */}
      {mode === "duration" && !isFullscreen && (
        <div
          className="glass-card p-5 sm:p-6 mt-4"
          data-multi-timer-section
        >
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div>
              <h2
                className="text-base sm:text-lg font-bold text-[var(--text-primary)]"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Multi-Timer Queue ({timers.length} / {MAX_MULTI_TIMERS})
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                Run up to 4 independent named timers simultaneously for cooking,
                classrooms, or interval workouts.
              </p>
            </div>
            <button
              type="button"
              data-add-timer-btn
              disabled={!canAddMultiTimer(timers)}
              onClick={() => handleAddMultiTimer()}
              className="min-h-10 px-4 py-2 rounded-full text-xs sm:text-sm font-bold border border-[var(--neon-cyan)]/50 bg-[rgba(0,229,255,0.12)] text-[var(--neon-cyan)] hover:bg-[rgba(0,229,255,0.2)] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              {canAddMultiTimer(timers) ? "+ Add Timer" : "Max 4 Timers"}
            </button>
          </div>

          <div
            className="grid grid-cols-1 sm:grid-cols-2 gap-3"
            data-multi-timer-grid
          >
            {timers.map((slot) => {
              const isFocused = slot.id === activeTimer.id;
              const pct = Math.round(
                computeProgressRatio(slot.remainingMs, slot.durationMs) * 100,
              );
              return (
                <div
                  key={slot.id}
                  data-timer-card={slot.id}
                  className={`rounded-2xl border p-4 transition-all ${
                    slot.finished
                      ? "border-[var(--neon-pink)]/60 bg-[rgba(255,77,141,0.1)]"
                      : isFocused
                        ? "border-[var(--neon-cyan)]/50 bg-[rgba(0,229,255,0.06)]"
                        : "border-white/10 bg-white/[0.03]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <input
                      aria-label={`Name for ${slot.label}`}
                      type="text"
                      maxLength={MAX_LABEL_LENGTH}
                      value={slot.label}
                      onChange={(e) =>
                        handleUpdateLabel(slot.id, e.target.value)
                      }
                      onBlur={() => handleBlurLabel(slot.id)}
                      className="min-w-0 flex-1 bg-transparent text-sm font-bold text-[var(--text-primary)] border-b border-transparent focus:border-[var(--neon-cyan)] focus:outline-none truncate"
                    />
                    {isFocused && (
                      <span className="shrink-0 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[rgba(0,229,255,0.16)] text-[var(--neon-cyan)]">
                        Main Ring
                      </span>
                    )}
                    {slot.finished && (
                      <span className="shrink-0 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[var(--neon-pink)] text-white">
                        Done!
                      </span>
                    )}
                  </div>

                  <div className="flex items-baseline justify-between gap-2 my-2">
                    <span
                      data-timer-card-clock
                      className="font-mono text-2xl font-extrabold tabular-nums text-[var(--text-primary)]"
                    >
                      {formatDurationClock(slot.remainingMs)}
                    </span>
                    <span className="text-[11px] font-mono tabular-nums text-[var(--text-muted)]">
                      / {formatDurationClock(slot.durationMs)}
                    </span>
                  </div>

                  {/* Mini progress bar */}
                  <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden mb-3">
                    <div
                      className={`h-full rounded-full transition-all duration-150 ${
                        slot.finished
                          ? "bg-[var(--neon-pink)]"
                          : "bg-gradient-to-r from-[var(--neon-cyan)] to-[var(--neon-purple)]"
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      data-card-toggle
                      onClick={() => handleToggleTimer(slot.id)}
                      className="min-h-9 px-3 py-1 rounded-lg text-xs font-bold bg-white/10 text-[var(--text-primary)] hover:bg-[var(--neon-cyan)]/20 hover:text-[var(--neon-cyan)] transition-colors cursor-pointer"
                    >
                      {slot.running ? "⏸ Pause" : "▶ Start"}
                    </button>
                    <button
                      type="button"
                      data-card-reset
                      onClick={() => handleResetTimer(slot.id)}
                      className="min-h-9 px-2.5 py-1 rounded-lg text-xs font-semibold border border-white/10 text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
                    >
                      Reset
                    </button>
                    {!isFocused && (
                      <button
                        type="button"
                        data-card-focus
                        onClick={() => handleFocusTimer(slot)}
                        className="min-h-9 px-2.5 py-1 rounded-lg text-xs font-semibold border border-[var(--neon-cyan)]/35 text-[var(--neon-cyan)] hover:bg-[rgba(0,229,255,0.12)] transition-colors cursor-pointer"
                      >
                        Focus
                      </button>
                    )}
                    {timers.length > 1 && (
                      <button
                        type="button"
                        data-card-remove
                        onClick={() => handleRemoveTimer(slot.id)}
                        className="ml-auto min-h-9 px-2.5 py-1 rounded-lg text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--neon-pink)] transition-colors cursor-pointer"
                        aria-label={`Remove ${slot.label}`}
                      >
                        ✕
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
