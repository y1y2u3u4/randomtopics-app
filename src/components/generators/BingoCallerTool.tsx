"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { copyText } from "@/lib/clipboard";
import { track } from "@/lib/track";
import { isToySfxEnabled, playToyClick, playToyWin } from "@/lib/toy/sfx";
import { exportToyCardBlob } from "@/lib/toy/shareCard";
import ToySoundToggle from "@/components/toy/ToySoundToggle";
import ToyPlayNextBar from "@/components/toy/ToyPlayNextBar";
import { TOY_PLAY_NEXT } from "@/data/toyPlayNext";
import {
  BINGO_LETTERS,
  BINGO_LETTER_STYLES,
  CUSTOM_RANGE_PRESETS,
  MAX_AUTO_CALL_SECONDS,
  MAX_CUSTOM_NUMBER,
  MAX_TITLE_LEN,
  MIN_AUTO_CALL_SECONDS,
  MIN_CUSTOM_NUMBER,
  UK_BINGO_CALLS,
  buildBingoSummaryText,
  clampAutoCallSeconds,
  clampCustomRange,
  createInitialBingoState,
  drawNextBall,
  formatBallCall,
  getModeLabel,
  getModeRange,
  getRecentCalls,
  parseWinnerCheckNumbers,
  sanitizePersistedBingoState,
  undoLastCall,
  verifyWinnerNumbers,
  type BingoMode,
  type PersistedBingoCallerState,
} from "@/lib/bingoCaller";
import { renderBingoCallerPosterBlob } from "@/lib/bingoCallerShareCanvas";

const TOOL = "bingo_caller";
const PATH = "/bingo-caller";
const STORAGE_KEY = "rt_bingo_caller_v1";

const pillBase =
  "toy-press inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs sm:text-sm font-bold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--neon-cyan)]";
const pillActive =
  "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.16)] text-[#eefaff] shadow-[0_0_16px_rgba(0,229,255,0.16)]";
const pillIdle =
  "border-white/15 bg-white/[0.04] text-[#dbe4f7] hover:border-[var(--neon-cyan)]/55 hover:text-[#ffffff]";
const actionBtn =
  "toy-press inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-white/18 bg-white/[0.05] px-3.5 py-2 text-xs sm:text-sm font-bold text-[#f1f5ff] transition-colors hover:border-[var(--neon-cyan)]/60 hover:bg-[rgba(0,229,255,0.12)] hover:text-[#ffffff] disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--neon-cyan)]";

// Decorative tumbling balls inside the 3D brass wire cage
const CAGE_BALLS: readonly { cx: number; cy: number; r: number; color: string; num: string }[] = [
  { cx: 88, cy: 118, r: 12, color: "#00c8f0", num: "7" },
  { cx: 112, cy: 124, r: 12.5, color: "#ff3b7f", num: "24" },
  { cx: 136, cy: 119, r: 12, color: "#10b981", num: "38" },
  { cx: 100, cy: 101, r: 12, color: "#f59e0b", num: "52" },
  { cx: 124, cy: 102, r: 12, color: "#a855f7", num: "69" },
  { cx: 78, cy: 103, r: 11.5, color: "#f59e0b", num: "48" },
  { cx: 146, cy: 103, r: 11.5, color: "#00c8f0", num: "14" },
  { cx: 112, cy: 84, r: 11.5, color: "#10b981", num: "41" },
];

function slugifyFilename(value: string): string {
  const clean = value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 44);
  return clean || "bingo-caller-summary";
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

function isInteractiveControl(target: EventTarget | null): boolean {
  if (!target || typeof target !== "object") return false;
  if (!("closest" in target) || typeof (target as Element).closest !== "function") return false;
  return Boolean(
    (target as Element).closest(
      'button, a, input, textarea, select, summary, [role="button"], [contenteditable="true"], [contenteditable=""]',
    ),
  );
}

function speakAnnouncement(text: string): void {
  if (typeof window === "undefined") return;
  try {
    const synth = window.speechSynthesis;
    if (!synth || typeof SpeechSynthesisUtterance === "undefined") return;
    synth.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.rate = 0.96;
    utter.pitch = 1.0;
    utter.lang = "en-US";
    synth.speak(utter);
  } catch {
    /* speech synthesis is strictly optional */
  }
}

function cancelSpeech(): void {
  if (typeof window === "undefined") return;
  try {
    window.speechSynthesis?.cancel();
  } catch {
    /* ignore */
  }
}

let bingoAudioCtx: AudioContext | null = null;

/** Crisp brass bingo-cage tumble ticks & warm two-note reveal chime (strictly muted by default). */
function playToyBingoChime(): void {
  if (!isToySfxEnabled() || typeof window === "undefined") return;
  try {
    const w = window as Window & { webkitAudioContext?: typeof AudioContext };
    const Ctor = window.AudioContext ?? w.webkitAudioContext;
    if (!Ctor) return;
    if (!bingoAudioCtx) bingoAudioCtx = new Ctor();
    if (bingoAudioCtx.state === "suspended") {
      void bingoAudioCtx.resume().catch(() => {});
    }
    const ctx = bingoAudioCtx;
    const now = ctx.currentTime;
    [0, 0.045, 0.09].forEach((offset, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(520 + idx * 110, now + offset);
      osc.frequency.exponentialRampToValueAtTime(220, now + offset + 0.028);
      gain.gain.setValueAtTime(0.036, now + offset);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + offset + 0.032);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + offset);
      osc.stop(now + offset + 0.035);
    });
    [659.25, 987.77].forEach((freq, idx) => {
      const start = now + 0.125 + idx * 0.07;
      const dur = idx === 1 ? 0.3 : 0.19;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.068, start + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0008, start + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + dur + 0.02);
    });
  } catch {
    /* Web Audio chime is strictly optional */
  }
}

function BingoCageGraphic({
  spinPulse,
  latestColor,
  remaining,
  onClick,
  disabled,
}: {
  spinPulse: number;
  latestColor: string;
  remaining: number;
  onClick: () => void;
  disabled: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      data-bingo-cage="true"
      aria-label={disabled ? "Bingo cage empty" : "Spin bingo cage and draw next ball"}
      className="group relative flex h-[194px] w-[236px] shrink-0 items-center justify-center rounded-2xl border border-white/12 bg-[radial-gradient(circle_at_50%_38%,rgba(0,229,255,0.12),rgba(8,12,26,0.92)_74%)] transition-colors hover:border-[var(--neon-cyan)]/50 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--neon-cyan)]"
    >
      <svg
        viewBox="0 0 240 190"
        width={224}
        height={178}
        className="overflow-visible select-none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="bingo-brass-stand" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fde68a" />
            <stop offset="45%" stopColor="#d97706" />
            <stop offset="100%" stopColor="#78350f" />
          </linearGradient>
          <radialGradient id="bingo-drum-bg" cx="38%" cy="32%" r="68%">
            <stop offset="0%" stopColor="rgba(255,255,255,0.16)" />
            <stop offset="65%" stopColor="rgba(15,23,48,0.68)" />
            <stop offset="100%" stopColor="rgba(7,10,22,0.94)" />
          </radialGradient>
          <linearGradient id="bingo-chute-metal" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#94a3b8" />
            <stop offset="50%" stopColor="#e2e8f0" />
            <stop offset="100%" stopColor="#64748b" />
          </linearGradient>
        </defs>

        {/* Ground shadow */}
        <ellipse cx="114" cy="173" rx="78" ry="9" fill="rgba(0,0,0,0.52)" />

        {/* Brass base legs & stand */}
        <path
          d="M54 166 L80 96 L92 96 L72 166 Z"
          fill="url(#bingo-brass-stand)"
          stroke="rgba(255,255,255,0.22)"
          strokeWidth="1"
        />
        <path
          d="M174 166 L148 96 L136 96 L156 166 Z"
          fill="url(#bingo-brass-stand)"
          stroke="rgba(255,255,255,0.22)"
          strokeWidth="1"
        />
        <rect
          x="44"
          y="162"
          width="140"
          height="10"
          rx="5"
          fill="url(#bingo-brass-stand)"
          stroke="rgba(255,255,255,0.28)"
          strokeWidth="1"
        />

        {/* Curved ball delivery chute */}
        <path
          d="M158 122 C188 128, 206 140, 218 158 L206 166 C195 151, 180 142, 152 136 Z"
          fill="url(#bingo-chute-metal)"
          stroke="rgba(255,255,255,0.35)"
          strokeWidth="1.2"
        />

        {/* Rotating wire cage drum */}
        <g
          key={spinPulse}
          className={`bingo-cage-drum${spinPulse > 0 ? " bingo-cage-spinning" : ""}`}
        >
          {/* Back wire rings */}
          <circle cx="114" cy="94" r="61" fill="url(#bingo-drum-bg)" stroke="#f59e0b" strokeWidth="3.5" />
          <ellipse cx="114" cy="94" rx="58" ry="22" fill="none" stroke="rgba(253,230,138,0.42)" strokeWidth="1.6" />
          <ellipse cx="114" cy="94" rx="26" ry="58" fill="none" stroke="rgba(253,230,138,0.42)" strokeWidth="1.6" />
          <line x1="54" y1="94" x2="174" y2="94" stroke="rgba(253,230,138,0.35)" strokeWidth="1.4" />
          <line x1="114" y1="34" x2="114" y2="154" stroke="rgba(253,230,138,0.35)" strokeWidth="1.4" />

          {/* Colorful tumbling bingo balls inside */}
          {remaining > 0 &&
            CAGE_BALLS.slice(0, Math.min(CAGE_BALLS.length, remaining)).map((b, i) => (
              <g
                key={b.num}
                className={spinPulse > 0 ? "bingo-cage-ball-tumble" : undefined}
                style={spinPulse > 0 ? { animationDelay: `${(i % 4) * 24}ms` } : undefined}
              >
                <circle cx={b.cx} cy={b.cy} r={b.r} fill={b.color} stroke="rgba(255,255,255,0.55)" strokeWidth="1" />
                <circle cx={b.cx - 3} cy={b.cy - 3} r={b.r * 0.34} fill="rgba(255,255,255,0.42)" />
                <circle cx={b.cx} cy={b.cy + 1} r={b.r * 0.56} fill="#ffffff" />
                <text
                  x={b.cx}
                  y={b.cy + 4}
                  textAnchor="middle"
                  fontSize="7.5"
                  fontWeight="900"
                  fill="#0b1020"
                  fontFamily="ui-monospace, monospace"
                >
                  {b.num}
                </text>
              </g>
            ))}

          {/* Front wire highlights */}
          <ellipse cx="114" cy="94" rx="44" ry="59" fill="none" stroke="rgba(253,230,138,0.58)" strokeWidth="1.8" />
          <circle cx="114" cy="94" r="61" fill="none" stroke="url(#bingo-brass-stand)" strokeWidth="4" />
          <circle cx="114" cy="94" r="9" fill="url(#bingo-brass-stand)" stroke="#fff7d6" strokeWidth="1.5" />
        </g>

        {/* Brass crank handle on right */}
        <path
          d="M175 94 L196 94 L196 66 L212 66"
          fill="none"
          stroke="url(#bingo-brass-stand)"
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <rect x="206" y="59" width="16" height="14" rx="6" fill={latestColor} stroke="#ffffff" strokeWidth="1.5" />
      </svg>
      <span className="pointer-events-none absolute bottom-2 right-2.5 rounded-full border border-white/15 bg-[#0b1022]/90 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#cbd5e1] group-hover:border-[var(--neon-cyan)]/50 group-hover:text-[#eefaff]">
        {disabled ? "Empty" : "Tap Cage"}
      </span>
    </button>
  );
}

export default function BingoCallerTool() {
  const initial = useMemo(() => createInitialBingoState(), []);
  const [mode, setMode] = useState<BingoMode>(initial.mode);
  const [customMin, setCustomMin] = useState<number>(initial.customMin);
  const [customMax, setCustomMax] = useState<number>(initial.customMax);
  const [customMinDraft, setCustomMinDraft] = useState<string>(String(initial.customMin));
  const [customMaxDraft, setCustomMaxDraft] = useState<string>(String(initial.customMax));
  const [called, setCalled] = useState<number[]>(initial.called);
  const [autoCallSeconds, setAutoCallSeconds] = useState<number>(initial.autoCallSeconds);
  const [showUkCalls, setShowUkCalls] = useState<boolean>(initial.showUkCalls);
  const [gameTitle, setGameTitle] = useState<string>(initial.gameTitle);

  // Playback, animation, voice, fullscreen, winner check & export state
  const [autoCalling, setAutoCalling] = useState<boolean>(false);
  const [autoCallProgress, setAutoCallProgress] = useState<number>(0);
  const [voiceEnabled, setVoiceEnabled] = useState<boolean>(false); // STRICTLY muted by default
  const [spinPulse, setSpinPulse] = useState<number>(0);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [confirmReset, setConfirmReset] = useState<boolean>(false);
  const [winnerInput, setWinnerInput] = useState<string>("");
  const [exportingPng, setExportingPng] = useState<boolean>(false);
  const [flash, setFlash] = useState<string>("");

  const hydratedRef = useRef<boolean>(false);
  const flashTimerRef = useRef<number | null>(null);
  const nextAutoTickRef = useRef<number>(0);

  const range = useMemo(
    () => getModeRange(mode, customMin, customMax),
    [mode, customMin, customMax],
  );
  const modeLabel = useMemo(
    () => getModeLabel(mode, range.min, range.max),
    [mode, range.min, range.max],
  );
  const calledSet = useMemo(() => new Set(called), [called]);
  const remainingCount = Math.max(0, range.total - called.length);
  const latestNum = called.length > 0 ? called[called.length - 1] : null;
  const latestCall = useMemo(
    () =>
      latestNum !== null
        ? formatBallCall(latestNum, mode, { showUkCalls, customMin: range.min })
        : null,
    [latestNum, mode, showUkCalls, range.min],
  );
  const previousFive = useMemo(() => getRecentCalls(called, 5, true), [called]);

  const winnerParsed = useMemo(
    () => parseWinnerCheckNumbers(winnerInput, range.min, range.max),
    [winnerInput, range.min, range.max],
  );
  const winnerReport = useMemo(
    () => verifyWinnerNumbers(winnerParsed.valid, called),
    [winnerParsed.valid, called],
  );
  const checkedSet = useMemo(() => new Set(winnerParsed.valid), [winnerParsed.valid]);

  const notify = useCallback((msg: string) => {
    setFlash(msg);
    if (flashTimerRef.current !== null) window.clearTimeout(flashTimerRef.current);
    flashTimerRef.current = window.setTimeout(() => setFlash(""), 2600);
  }, []);

  useEffect(() => {
    return () => {
      if (flashTimerRef.current !== null) window.clearTimeout(flashTimerRef.current);
      cancelSpeech();
    };
  }, []);

  // One-time hydration from localStorage (deferred via microtask for 0 SSR mismatch & clean React 19 lint)
  useEffect(() => {
    let live = true;
    void Promise.resolve().then(() => {
      if (!live) return;
      try {
        const raw = window.localStorage?.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = sanitizePersistedBingoState(JSON.parse(raw));
          if (parsed) {
            setMode(parsed.mode);
            setCustomMin(parsed.customMin);
            setCustomMax(parsed.customMax);
            setCustomMinDraft(String(parsed.customMin));
            setCustomMaxDraft(String(parsed.customMax));
            setCalled(parsed.called);
            setAutoCallSeconds(parsed.autoCallSeconds);
            setShowUkCalls(parsed.showUkCalls);
            setGameTitle(parsed.gameTitle);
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

  // Persist session to localStorage after hydration
  useEffect(() => {
    if (!hydratedRef.current) return;
    try {
      const payload: PersistedBingoCallerState = {
        mode,
        customMin,
        customMax,
        called,
        autoCallSeconds,
        showUkCalls,
        gameTitle,
      };
      window.localStorage?.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      /* storage quota / private mode */
    }
  }, [mode, customMin, customMax, called, autoCallSeconds, showUkCalls, gameTitle]);

  const handleDraw = useCallback(
    (source: "manual" | "auto" | "keyboard" = "manual") => {
      setConfirmReset(false);
      const outcome = drawNextBall(called, range.min, range.max);
      if (outcome.next === null) {
        setAutoCalling(false);
        setAutoCallProgress(0);
        notify("All balls have been called! Start a new game to play again.");
        return;
      }
      setCalled(outcome.called);
      setSpinPulse((p) => p + 1);
      playToyBingoChime();

      const info = formatBallCall(outcome.next, mode, {
        showUkCalls,
        customMin: range.min,
      });
      if (voiceEnabled) {
        speakAnnouncement(info.spokenText);
      }

      if (outcome.remainingCount === 0) {
        setAutoCalling(false);
        setAutoCallProgress(0);
        playToyWin();
        notify(`Final ball called: ${info.fullLabel}!`);
      }

      if (source !== "auto") {
        track("bingo_caller_use", {
          action: "draw",
          mode,
          source,
          called_count: outcome.called.length,
        });
      }
    },
    [called, range.min, range.max, mode, showUkCalls, voiceEnabled, notify],
  );

  // Auto-call interval loop with smooth progress indicator
  useEffect(() => {
    if (!autoCalling) return;
    if (remainingCount <= 0) {
      void Promise.resolve().then(() => {
        setAutoCalling(false);
        setAutoCallProgress(0);
      });
      return;
    }

    const durationMs = autoCallSeconds * 1000;
    nextAutoTickRef.current = Date.now() + durationMs;

    const id = window.setInterval(() => {
      const left = nextAutoTickRef.current - Date.now();
      if (left <= 0) {
        handleDraw("auto");
        nextAutoTickRef.current = Date.now() + durationMs;
        setAutoCallProgress(0);
      } else {
        const pct = Math.min(100, Math.max(0, ((durationMs - left) / durationMs) * 100));
        setAutoCallProgress(pct);
      }
    }, 100);

    return () => window.clearInterval(id);
  }, [autoCalling, autoCallSeconds, remainingCount, handleDraw]);

  const handleToggleAutoCall = useCallback(() => {
    setConfirmReset(false);
    if (autoCalling) {
      setAutoCalling(false);
      setAutoCallProgress(0);
      playToyClick();
      notify("Auto-Call paused");
      return;
    }
    if (remainingCount <= 0) {
      notify("All balls called — press New Game first.");
      return;
    }
    playToyClick();
    setAutoCalling(true);
    setAutoCallProgress(0);
    track("bingo_caller_use", {
      action: "autocall_start",
      mode,
      pace_sec: autoCallSeconds,
    });
  }, [autoCalling, remainingCount, mode, autoCallSeconds, notify]);

  const handleUndo = useCallback(() => {
    setConfirmReset(false);
    setAutoCalling(false);
    setAutoCallProgress(0);
    cancelSpeech();
    const { removed, called: nextCalled } = undoLastCall(called);
    if (removed === null) return;
    setCalled(nextCalled);
    playToyClick();
    const info = formatBallCall(removed, mode, { customMin: range.min });
    notify(`Undid ${info.fullLabel}`);
    track("bingo_caller_use", { action: "undo", mode, called_count: nextCalled.length });
  }, [called, mode, range.min, notify]);

  const handleResetGame = useCallback(() => {
    setAutoCalling(false);
    setAutoCallProgress(0);
    setConfirmReset(false);
    cancelSpeech();
    setCalled([]);
    setWinnerInput("");
    playToyClick();
    notify("Fresh cage ready — 0 balls called");
    track("bingo_caller_use", { action: "reset", mode });
  }, [mode, notify]);

  const handleModeChange = useCallback(
    (nextMode: BingoMode) => {
      if (nextMode === mode) return;
      setAutoCalling(false);
      setAutoCallProgress(0);
      setConfirmReset(false);
      cancelSpeech();
      setMode(nextMode);
      setCalled([]);
      setWinnerInput("");
      playToyClick();
      notify(`Switched to ${getModeLabel(nextMode, customMin, customMax)}`);
      track("bingo_caller_use", { action: "mode_switch", mode: nextMode });
    },
    [mode, customMin, customMax, notify],
  );

  const handleApplyCustomRange = useCallback(
    (rawMin: number, rawMax: number) => {
      const clamped = clampCustomRange(rawMin, rawMax);
      setAutoCalling(false);
      setAutoCallProgress(0);
      setConfirmReset(false);
      cancelSpeech();
      setCustomMin(clamped.min);
      setCustomMax(clamped.max);
      setCustomMinDraft(String(clamped.min));
      setCustomMaxDraft(String(clamped.max));
      setCalled([]);
      setWinnerInput("");
      playToyClick();
      notify(`Custom range set to ${clamped.min}–${clamped.max} (${clamped.total} balls)`);
      track("bingo_caller_use", {
        action: "custom_range",
        min: clamped.min,
        max: clamped.max,
      });
    },
    [notify],
  );

  const handleToggleVoice = useCallback(() => {
    const next = !voiceEnabled;
    setVoiceEnabled(next);
    playToyClick();
    if (!next) {
      cancelSpeech();
      notify("Voice announcer muted");
    } else {
      notify("Voice announcer enabled");
      if (latestCall) {
        speakAnnouncement(latestCall.spokenText);
      }
    }
    track("bingo_caller_use", { action: "voice_toggle", enabled: next, mode });
  }, [voiceEnabled, latestCall, mode, notify]);

  const handleToggleFullscreen = useCallback(() => {
    playToyClick();
    if (isFullscreen) {
      setIsFullscreen(false);
      if (typeof document !== "undefined" && document.fullscreenElement) {
        void document.exitFullscreen?.().catch(() => {});
      }
      return;
    }
    setIsFullscreen(true);
    if (typeof document !== "undefined" && document.documentElement?.requestFullscreen) {
      void document.documentElement.requestFullscreen().catch(() => {
        /* graceful CSS fullscreen overlay fallback */
      });
    }
    track("bingo_caller_flashboard", { action: "enter", mode, called_count: called.length });
  }, [isFullscreen, mode, called.length]);

  // Sync native fullscreen exit (e.g. browser Escape key)
  useEffect(() => {
    const onFsChange = () => {
      if (!document.fullscreenElement) {
        setIsFullscreen((prev) => (prev ? false : prev));
      }
    };
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  // Global keyboard shortcuts: Space to draw, Ctrl/Cmd+Z to undo, Escape to exit fullscreen
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isFullscreen) {
        e.preventDefault();
        setIsFullscreen(false);
        if (document.fullscreenElement) {
          void document.exitFullscreen?.().catch(() => {});
        }
        return;
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z" && !e.shiftKey) {
        if (isEditableElement(e.target)) return;
        e.preventDefault();
        handleUndo();
        return;
      }
      if (e.code === "Space" && !e.metaKey && !e.ctrlKey && !e.altKey) {
        if (isInteractiveControl(e.target)) return;
        e.preventDefault();
        handleDraw("keyboard");
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isFullscreen, handleUndo, handleDraw]);

  const handleBoardNumberClick = useCallback(
    (num: number) => {
      playToyClick();
      const existing = parseWinnerCheckNumbers(winnerInput, range.min, range.max).valid;
      const next = existing.includes(num)
        ? existing.filter((n) => n !== num)
        : [...existing, num];
      setWinnerInput(next.join(", "));
      const report = verifyWinnerNumbers(next, called);
      if (report.isWinner && next.length >= 4) {
        playToyWin();
      }
      track("bingo_caller_winner_check", {
        action: "board_tap",
        checked_count: next.length,
        is_winner: report.isWinner,
      });
    },
    [winnerInput, range.min, range.max, called],
  );

  const handleCopySummary = useCallback(async () => {
    const summary = buildBingoSummaryText({
      gameTitle,
      mode,
      customMin: range.min,
      customMax: range.max,
      called,
      showUkCalls,
    });
    const ok = await copyText(summary);
    playToyClick();
    notify(ok ? "Copied call log to clipboard" : "Copy blocked by browser");
    track("bingo_caller_download", { action: "copy_log", mode, called_count: called.length });
  }, [gameTitle, mode, range.min, range.max, called, showUkCalls, notify]);

  const handleExportPng = useCallback(async () => {
    if (exportingPng) return;
    setExportingPng(true);
    playToyClick();
    try {
      const blob = await renderBingoCallerPosterBlob({
        gameTitle,
        mode,
        customMin: range.min,
        customMax: range.max,
        called,
        showUkCalls,
      });
      const filename = `${slugifyFilename(gameTitle)}-${mode}ball.png`;
      const result = await exportToyCardBlob(
        blob,
        filename,
        `${gameTitle} — ${modeLabel} (${called.length}/${range.total} called)`,
        { preferDownload: true },
      );
      if (result.status === "downloaded" || result.status === "copied_and_downloaded") {
        playToyWin();
        notify("Saved 1080×1350 PNG summary card (no watermark)");
      } else if (result.status === "native") {
        notify("Shared 1080×1350 PNG summary card");
      } else if (result.status === "failed") {
        notify("PNG export unavailable in this browser");
      }
      track("bingo_caller_download", {
        action: "png_export",
        mode,
        called_count: called.length,
        status: result.status,
      });
    } finally {
      setExportingPng(false);
    }
  }, [exportingPng, gameTitle, mode, range.min, range.max, range.total, called, showUkCalls, modeLabel, notify]);

  const renderFlashboardGrid = (fullscreenView: boolean) => {
    if (mode === "75") {
      return (
        <div className={fullscreenView ? "space-y-3" : "space-y-2.5"}>
          {BINGO_LETTERS.map((letter, rowIdx) => {
            const st = BINGO_LETTER_STYLES[letter];
            return (
              <div
                key={letter}
                className="flex flex-col sm:flex-row sm:items-stretch gap-1.5 sm:gap-2"
              >
                <div
                  className={`flex shrink-0 items-center justify-center rounded-xl font-black tracking-wider ${
                    fullscreenView
                      ? "h-10 sm:h-auto sm:w-14 text-2xl"
                      : "h-8 sm:h-auto sm:w-10 text-base sm:text-lg"
                  }`}
                  style={{ backgroundColor: st.badgeBg, color: st.badgeText }}
                >
                  {letter}
                </div>
                <div className="grid flex-1 grid-cols-5 sm:grid-cols-[repeat(15,minmax(0,1fr))] gap-1 sm:gap-1.5">
                  {Array.from({ length: 15 }, (_, colIdx) => {
                    const num = rowIdx * 15 + colIdx + 1;
                    const isCalled = calledSet.has(num);
                    const isLatest = num === latestNum;
                    const isChecked = checkedSet.has(num);
                    return (
                      <button
                        key={num}
                        type="button"
                        onClick={() => handleBoardNumberClick(num)}
                        data-bingo-cell={num}
                        data-called={isCalled ? "true" : "false"}
                        data-latest={isLatest ? "true" : "false"}
                        aria-label={`${letter}-${num}${isLatest ? ", latest called" : isCalled ? ", called" : ", not called"}${isChecked ? ", selected for winner check" : ""}`}
                        className={`relative flex items-center justify-center rounded-lg border font-mono font-extrabold tabular-nums transition-all focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--neon-cyan)] ${
                          fullscreenView
                            ? "min-h-[44px] sm:min-h-[54px] text-base sm:text-xl"
                            : "min-h-[38px] sm:min-h-[36px] text-xs sm:text-sm"
                        } ${
                          isLatest
                            ? "border-[#fde047] bg-[#fde047] text-[#060913] shadow-[0_0_20px_rgba(253,224,71,0.55)] scale-[1.03] z-10"
                            : isCalled
                              ? "text-[#ffffff]"
                              : "border-white/10 bg-white/[0.03] text-[#a7b5d4] hover:border-white/30 hover:text-[#ffffff]"
                        }`}
                        style={
                          isCalled && !isLatest
                            ? {
                                backgroundColor: st.boardActiveBg,
                                borderColor: st.boardActiveBorder,
                              }
                            : undefined
                        }
                      >
                        <span>{num}</span>
                        {isChecked && (
                          <span
                            aria-hidden="true"
                            className={`absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border border-[#060913] ${
                              isCalled ? "bg-[#34d399]" : "bg-[#fb7185]"
                            }`}
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      );
    }

    // 90-Ball UK or Custom Range grid
    const totalNums = range.total;
    const nums = Array.from({ length: totalNums }, (_, i) => range.min + i);
    return (
      <div
        className={`grid gap-1.5 ${
          fullscreenView
            ? "grid-cols-5 sm:grid-cols-10"
            : "grid-cols-5 sm:grid-cols-10"
        }`}
      >
        {nums.map((num) => {
          const isCalled = calledSet.has(num);
          const isLatest = num === latestNum;
          const isChecked = checkedSet.has(num);
          const info = formatBallCall(num, mode, { customMin: range.min });
          const ukNick = mode === "90" ? UK_BINGO_CALLS[num] : undefined;

          return (
            <button
              key={num}
              type="button"
              onClick={() => handleBoardNumberClick(num)}
              title={ukNick ? `#${num} — ${ukNick}` : `#${num}`}
              data-bingo-cell={num}
              data-called={isCalled ? "true" : "false"}
              data-latest={isLatest ? "true" : "false"}
              aria-label={`Number ${num}${ukNick ? ` (${ukNick})` : ""}${isLatest ? ", latest called" : isCalled ? ", called" : ", not called"}`}
              className={`relative flex items-center justify-center rounded-lg border font-mono font-extrabold tabular-nums transition-all focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--neon-cyan)] ${
                fullscreenView
                  ? "min-h-[44px] sm:min-h-[52px] text-base sm:text-xl"
                  : "min-h-[38px] text-xs sm:text-sm"
              } ${
                isLatest
                  ? "border-[#fde047] bg-[#fde047] text-[#060913] shadow-[0_0_20px_rgba(253,224,71,0.55)] scale-[1.03] z-10"
                  : isCalled
                    ? "text-[#ffffff]"
                    : "border-white/10 bg-white/[0.03] text-[#a7b5d4] hover:border-white/30 hover:text-[#ffffff]"
              }`}
              style={
                isCalled && !isLatest
                  ? {
                      backgroundColor: info.style.boardActiveBg,
                      borderColor: info.style.boardActiveBorder,
                    }
                  : undefined
              }
            >
              <span>{num}</span>
              {isChecked && (
                <span
                  aria-hidden="true"
                  className={`absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border border-[#060913] ${
                    isCalled ? "bg-[#34d399]" : "bg-[#fb7185]"
                  }`}
                />
              )}
            </button>
          );
        })}
      </div>
    );
  };

  return (
    <section
      aria-label="Free Online Bingo Caller"
      data-bingo-caller-studio="true"
      className="max-w-4xl mx-auto px-4 sm:px-6 pb-4"
    >
      {/* Above-the-fold GEO hard-boundary spec bar */}
      <div
        data-bingo-caller-hard-boundary="true"
        className="mb-4 flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 rounded-2xl border border-[var(--neon-cyan)]/25 bg-[rgba(0,229,255,0.06)] px-3.5 py-2.5 text-center text-xs font-semibold text-[#e6f7ff]"
      >
        <span>100% Free</span>
        <span aria-hidden="true" className="text-[var(--neon-cyan)]">·</span>
        <span>No Sign-Up</span>
        <span aria-hidden="true" className="text-[var(--neon-cyan)]">·</span>
        <span>75-Ball, 90-Ball &amp; Custom</span>
        <span aria-hidden="true" className="text-[var(--neon-cyan)]">·</span>
        <span>Fullscreen Flashboard</span>
        <span aria-hidden="true" className="text-[var(--neon-cyan)]">·</span>
        <span>Runs 100% Locally</span>
      </div>

      <div className="glass-card p-4 sm:p-6 space-y-5">
        {/* Top utility row: editable title + audio/voice/fullscreen controls */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-4">
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <label htmlFor="bingo-game-title" className="sr-only">
              Game title
            </label>
            <input
              id="bingo-game-title"
              type="text"
              maxLength={MAX_TITLE_LEN}
              value={gameTitle}
              onChange={(e) => setGameTitle(e.target.value)}
              placeholder="Bingo Night"
              className="min-h-10 w-full sm:max-w-[260px] rounded-xl border border-white/15 bg-[#0b1022] px-3 py-1.5 text-sm font-bold text-[#eef2ff] placeholder:text-[#9aa8c7] focus:border-[var(--neon-cyan)] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <ToySoundToggle toolType={TOOL} />

            <button
              type="button"
              onClick={handleToggleVoice}
              aria-pressed={voiceEnabled}
              data-bingo-voice-toggle="true"
              className={`toy-press inline-flex min-h-10 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-bold tracking-wide transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--neon-cyan)] ${
                voiceEnabled
                  ? "border-[#fde047]/65 bg-[rgba(253,224,71,0.14)] text-[#fef08a]"
                  : "border-white/15 bg-white/[0.04] text-[#dbe4f7] hover:border-white/30 hover:text-[#ffffff]"
              }`}
            >
              <span aria-hidden="true">{voiceEnabled ? "🗣️" : "🔇"}</span>
              <span>{voiceEnabled ? "Voice on" : "Voice off"}</span>
            </button>

            <button
              type="button"
              onClick={handleToggleFullscreen}
              data-bingo-fullscreen-btn="true"
              className="toy-press inline-flex min-h-10 items-center gap-1.5 rounded-full border border-[var(--neon-cyan)]/45 bg-[rgba(0,229,255,0.12)] px-3.5 py-1.5 text-xs font-bold text-[#eefaff] transition-colors hover:border-[var(--neon-cyan)] hover:bg-[rgba(0,229,255,0.2)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--neon-cyan)]"
            >
              <span aria-hidden="true">⛶</span>
              <span>Fullscreen Flashboard</span>
            </button>
          </div>
        </div>

        {/* Mode selector: 75-Ball, 90-Ball, Custom */}
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Bingo mode">
            <button
              type="button"
              onClick={() => handleModeChange("75")}
              aria-pressed={mode === "75"}
              data-bingo-mode="75"
              className={`${pillBase} ${mode === "75" ? pillActive : pillIdle}`}
            >
              75-Ball (B-I-N-G-O)
            </button>
            <button
              type="button"
              onClick={() => handleModeChange("90")}
              aria-pressed={mode === "90"}
              data-bingo-mode="90"
              className={`${pillBase} ${mode === "90" ? pillActive : pillIdle}`}
            >
              90-Ball (UK)
            </button>
            <button
              type="button"
              onClick={() => handleModeChange("custom")}
              aria-pressed={mode === "custom"}
              data-bingo-mode="custom"
              className={`${pillBase} ${mode === "custom" ? pillActive : pillIdle}`}
            >
              Custom Range
            </button>
          </div>

          <div className="flex items-center gap-3 text-xs font-bold font-mono tabular-nums text-[#dbe4f7]">
            <span className="rounded-lg border border-white/12 bg-[#0b1022] px-2.5 py-1">
              Called: <strong className="text-[var(--neon-cyan)]">{called.length}</strong> / {range.total}
            </span>
            <span className="rounded-lg border border-white/12 bg-[#0b1022] px-2.5 py-1">
              Left: <strong className="text-[#fef08a]">{remainingCount}</strong>
            </span>
          </div>
        </div>

        {/* Custom range configuration bar (shown only when Custom mode is selected) */}
        {mode === "custom" && (
          <div
            data-bingo-custom-bar="true"
            className="flex flex-wrap items-center gap-2.5 rounded-xl border border-white/12 bg-[#0b1022]/90 p-3"
          >
            <div className="flex items-center gap-2">
              <label htmlFor="bingo-custom-min" className="text-xs font-bold text-[#dbe4f7]">
                From
              </label>
              <input
                id="bingo-custom-min"
                type="number"
                min={MIN_CUSTOM_NUMBER}
                max={MAX_CUSTOM_NUMBER - 1}
                value={customMinDraft}
                onChange={(e) => setCustomMinDraft(e.target.value)}
                className="min-h-9 w-20 rounded-lg border border-white/18 bg-[#121a35] px-2.5 text-sm font-mono font-bold text-[#ffffff] focus:border-[var(--neon-cyan)] focus:outline-none"
              />
              <label htmlFor="bingo-custom-max" className="text-xs font-bold text-[#dbe4f7]">
                To
              </label>
              <input
                id="bingo-custom-max"
                type="number"
                min={MIN_CUSTOM_NUMBER + 1}
                max={MAX_CUSTOM_NUMBER}
                value={customMaxDraft}
                onChange={(e) => setCustomMaxDraft(e.target.value)}
                className="min-h-9 w-20 rounded-lg border border-white/18 bg-[#121a35] px-2.5 text-sm font-mono font-bold text-[#ffffff] focus:border-[var(--neon-cyan)] focus:outline-none"
              />
              <button
                type="button"
                onClick={() =>
                  handleApplyCustomRange(Number(customMinDraft), Number(customMaxDraft))
                }
                className="toy-press min-h-9 rounded-lg border border-[var(--neon-cyan)]/60 bg-[rgba(0,229,255,0.16)] px-3 text-xs font-bold text-[#eefaff] hover:bg-[rgba(0,229,255,0.26)]"
              >
                Apply
              </button>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {CUSTOM_RANGE_PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => handleApplyCustomRange(preset.min, preset.max)}
                  className="toy-press min-h-8 rounded-lg border border-white/15 bg-white/[0.04] px-2.5 text-xs font-bold text-[#dbe4f7] hover:border-[var(--neon-cyan)]/50 hover:text-[#ffffff]"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Hero Stage: 3D Bingo Cage + Latest Ball Reveal Pedestal (fixed height for 0 CLS) */}
        <div
          data-bingo-ball-stage="true"
          className="grid grid-cols-1 md:grid-cols-[auto_1fr] items-center gap-5 rounded-2xl border border-white/12 bg-[linear-gradient(145deg,rgba(14,20,44,0.92),rgba(8,11,24,0.96))] p-4 sm:p-5"
        >
          <div className="flex justify-center">
            <BingoCageGraphic
              spinPulse={spinPulse}
              latestColor={latestCall?.style.ring ?? "#00c8f0"}
              remaining={remainingCount}
              onClick={() => handleDraw("manual")}
              disabled={remainingCount === 0}
            />
          </div>

          <div className="flex flex-col items-center md:items-start justify-center gap-3 min-h-[214px]">
            <div className="flex flex-col sm:flex-row items-center gap-4 w-full">
              {/* Fixed-size 3D Glossy Bingo Ball reveal well (0 CLS) */}
              <div className="relative flex h-[144px] w-[144px] sm:h-[154px] sm:w-[154px] shrink-0 items-center justify-center">
                {latestCall ? (
                  <div
                    key={spinPulse}
                    data-bingo-current-ball={latestCall.shortLabel}
                    className="bingo-ball-pop relative flex h-[138px] w-[138px] sm:h-[148px] sm:w-[148px] items-center justify-center rounded-full border-2 border-white/45"
                    style={{
                      background: `radial-gradient(circle at 32% 28%, #ffffff 0%, ${latestCall.style.ring} 26%, #0b1224 100%)`,
                      boxShadow: `0 0 34px ${latestCall.style.glow}, inset 0 -10px 18px rgba(0,0,0,0.45)`,
                    }}
                  >
                    <div className="flex h-[96px] w-[96px] sm:h-[104px] sm:w-[104px] flex-col items-center justify-center rounded-full bg-[#ffffff] shadow-inner">
                      {latestCall.letter && (
                        <span
                          className="text-sm sm:text-base font-black leading-none tracking-widest"
                          style={{ color: latestCall.style.badgeBg }}
                        >
                          {latestCall.letter}
                        </span>
                      )}
                      <span
                        className="font-mono text-4xl sm:text-5xl font-black leading-none tracking-tight text-[#090d1b] tabular-nums"
                        style={{ fontFamily: "var(--font-display)" }}
                      >
                        {latestCall.number}
                      </span>
                    </div>
                  </div>
                ) : (
                  <div
                    data-bingo-current-ball="ready"
                    className="flex h-[138px] w-[138px] sm:h-[148px] sm:w-[148px] flex-col items-center justify-center rounded-full border-2 border-dashed border-white/25 bg-white/[0.03] text-center px-3"
                  >
                    <span className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-[var(--neon-cyan)]">
                      {mode === "75" ? "B·I·N·G·O" : mode === "90" ? "UK 90-BALL" : "CUSTOM"}
                    </span>
                    <span className="mt-1 text-lg font-extrabold text-[#eef2ff]">Ready</span>
                    <span className="mt-0.5 text-[11px] text-[#b8c4de]">
                      {range.total} balls
                    </span>
                  </div>
                )}
              </div>

              {/* Call details + Primary CTA */}
              <div className="flex flex-1 flex-col items-center sm:items-start text-center sm:text-left min-w-0 w-full">
                <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-[var(--neon-cyan)]">
                  {latestCall
                    ? `Call #${called.length} of ${range.total} · ${modeLabel}`
                    : `${modeLabel} · Press Draw or Space`}
                </p>
                <p className="mt-1 text-2xl sm:text-3xl font-black text-[#ffffff] tabular-nums whitespace-nowrap">
                  {latestCall ? latestCall.fullLabel : "Ready to Draw"}
                </p>
                {/* Reserved subtitle line for UK 90-ball callouts / status (fixed height = 0 CLS) */}
                <p className="mt-1 min-h-[24px] text-sm font-semibold text-[#fef08a]">
                  {latestCall && mode === "90" && showUkCalls && latestCall.nickname
                    ? `“${latestCall.nickname}”`
                    : remainingCount === 0
                      ? "All balls called — start a fresh game below."
                      : latestCall
                        ? `${remainingCount} balls left in cage`
                        : "Zero sign-up · Auto-saves in your browser"}
                </p>

                {/* Primary Draw Ball Button */}
                <div className="mt-3 flex flex-wrap items-center justify-center sm:justify-start gap-2 w-full">
                  <button
                    type="button"
                    onClick={() => handleDraw("manual")}
                    disabled={remainingCount === 0}
                    data-bingo-draw-btn="true"
                    className="toy-press inline-flex min-h-12 flex-1 sm:flex-none sm:min-w-[176px] items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm sm:text-base font-black text-[#060913] shadow-[0_6px_26px_rgba(255,45,120,0.32)] transition-transform whitespace-nowrap disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#fde047]"
                    style={{ background: "var(--grad-btn)" }}
                  >
                    <span>{remainingCount === 0 ? "Cage Empty" : "Draw Next Ball"}</span>
                    <kbd className="hidden sm:inline-block rounded-md bg-[#060913]/20 px-1.5 py-0.5 font-mono text-[11px] font-extrabold text-[#060913]">
                      Space
                    </kbd>
                  </button>

                  <button
                    type="button"
                    onClick={handleUndo}
                    disabled={called.length === 0}
                    data-bingo-undo-btn="true"
                    className={`${actionBtn} whitespace-nowrap`}
                  >
                    <span aria-hidden="true">↩</span>
                    <span>Undo Last</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Last 5 Called Balls Rail (always 5 fixed slots = 0 CLS) */}
            <div className="w-full pt-2 border-t border-white/10">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#b8c4de]">
                  Last 5 Called
                </span>
                <div
                  data-bingo-recent-rail="true"
                  className="flex items-center gap-2 min-h-[46px]"
                >
                  {Array.from({ length: 5 }, (_, slotIdx) => {
                    const num = previousFive[slotIdx];
                    if (num === undefined) {
                      return (
                        <span
                          key={`empty-${slotIdx}`}
                          aria-hidden="true"
                          className="flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-full border border-dashed border-white/15 bg-white/[0.02] font-mono text-xs text-[#9aa8c7]"
                        >
                          —
                        </span>
                      );
                    }
                    const info = formatBallCall(num, mode, { customMin: range.min });
                    return (
                      <span
                        key={`prev-${num}`}
                        data-bingo-recent-ball={info.shortLabel}
                        className="flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-full border-2 font-mono text-xs font-black text-[#090d1b] tabular-nums shadow-sm"
                        style={{
                          borderColor: info.style.ring,
                          backgroundColor: "#ffffff",
                        }}
                      >
                        {info.shortLabel}
                      </span>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Auto-Call Pace Bar + Reset Control */}
        <div className="rounded-2xl border border-white/12 bg-[#0b1022]/85 p-3.5 sm:p-4 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleToggleAutoCall}
                disabled={remainingCount === 0 && !autoCalling}
                data-bingo-autocall-btn="true"
                aria-pressed={autoCalling}
                className={`toy-press inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border px-4 py-2 text-xs sm:text-sm font-extrabold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--neon-cyan)] ${
                  autoCalling
                    ? "border-[#34d399] bg-[rgba(16,185,129,0.2)] text-[#ecfdf5]"
                    : "border-[var(--neon-cyan)]/45 bg-[rgba(0,229,255,0.12)] text-[#eefaff] hover:border-[var(--neon-cyan)]"
                } disabled:cursor-not-allowed disabled:opacity-45`}
              >
                <span aria-hidden="true">{autoCalling ? "⏸" : "▶"}</span>
                <span>{autoCalling ? "Pause Auto-Call" : "Start Auto-Call"}</span>
              </button>

              <div className="flex items-center gap-2.5">
                <label
                  htmlFor="bingo-pace-slider"
                  className="text-xs font-bold text-[#dbe4f7] whitespace-nowrap"
                >
                  Pace:{" "}
                  <strong className="font-mono text-[var(--neon-cyan)] tabular-nums">
                    {autoCallSeconds}s
                  </strong>
                </label>
                <input
                  id="bingo-pace-slider"
                  type="range"
                  min={MIN_AUTO_CALL_SECONDS}
                  max={MAX_AUTO_CALL_SECONDS}
                  step={1}
                  value={autoCallSeconds}
                  data-bingo-pace-slider="true"
                  onChange={(e) => setAutoCallSeconds(clampAutoCallSeconds(Number(e.target.value)))}
                  className="w-28 sm:w-36 accent-[var(--neon-cyan)] cursor-pointer"
                />
              </div>

              {mode === "90" && (
                <button
                  type="button"
                  onClick={() => {
                    setShowUkCalls((v) => !v);
                    playToyClick();
                  }}
                  aria-pressed={showUkCalls}
                  className={`${pillBase} ${showUkCalls ? pillActive : pillIdle}`}
                >
                  UK Rhymes: {showUkCalls ? "On" : "Off"}
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              {!confirmReset ? (
                <button
                  type="button"
                  onClick={() => {
                    if (called.length === 0) {
                      notify("Cage is already fresh!");
                      return;
                    }
                    playToyClick();
                    setConfirmReset(true);
                  }}
                  data-bingo-reset-btn="true"
                  className={actionBtn}
                >
                  New Game
                </button>
              ) : (
                <div className="flex items-center gap-1.5 rounded-xl border border-rose-400/50 bg-rose-950/50 px-2.5 py-1">
                  <span className="text-xs font-bold text-rose-100">Reset board?</span>
                  <button
                    type="button"
                    onClick={handleResetGame}
                    data-bingo-reset-confirm="true"
                    className="toy-press min-h-9 rounded-lg bg-[#be123c] px-2.5 text-xs font-extrabold text-[#ffffff] hover:bg-[#9f1239]"
                  >
                    Yes, Reset
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="toy-press min-h-9 rounded-lg border border-white/20 px-2 text-xs font-bold text-[#eef2ff]"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Fixed-height auto-call countdown progress bar (0 CLS) */}
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10" aria-hidden="true">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[var(--neon-cyan)] via-[#34d399] to-[#fde047] transition-[width] duration-100"
              style={{ width: `${autoCalling ? autoCallProgress : 0}%` }}
            />
          </div>
        </div>

        {/* Live status toast line (fixed min-height = 0 CLS) */}
        <p
          role="status"
          aria-live="polite"
          className="min-h-[20px] text-center text-xs font-bold text-[var(--neon-cyan)]"
        >
          {flash}
        </p>

        {/* Master Flashboard Grid */}
        <div
          data-bingo-flashboard="true"
          className="rounded-2xl border border-white/12 bg-[#0b1022]/90 p-3.5 sm:p-4 space-y-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2
                className="text-sm sm:text-base font-extrabold text-[#eef2ff]"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Live Flashboard ({modeLabel})
              </h2>
              <p className="text-xs text-[#b8c4de]">
                Yellow highlights the latest call. Tap any number to add or remove it in Winner Check.
              </p>
            </div>
            <button
              type="button"
              onClick={handleToggleFullscreen}
              className="toy-press inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.04] px-3 text-xs font-bold text-[#eefaff] hover:border-[var(--neon-cyan)]/55"
            >
              <span aria-hidden="true">📺</span>
              <span>TV / Projector Mode</span>
            </button>
          </div>

          {renderFlashboardGrid(false)}
        </div>

        {/* Quick Winner Check Helper */}
        <div
          data-bingo-winner-check="true"
          className="rounded-2xl border border-white/12 bg-[#0b1022]/90 p-3.5 sm:p-4 space-y-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2
                className="text-sm sm:text-base font-extrabold text-[#eef2ff]"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Quick Winner Check
              </h2>
              <p className="text-xs text-[#b8c4de]">
                Type a player&apos;s numbers (e.g.{" "}
                <code className="text-[#eefaff]">4, 19, 37, 52, 68</code> or{" "}
                <code className="text-[#eefaff]">B4 I19 N37</code>) or tap numbers on the board above.
              </p>
            </div>
            {winnerInput.trim().length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setWinnerInput("");
                  playToyClick();
                }}
                className="toy-press min-h-9 rounded-lg border border-white/15 bg-white/[0.04] px-3 text-xs font-bold text-[#dbe4f7] hover:text-[#ffffff]"
              >
                Clear Check
              </button>
            )}
          </div>

          <div className="flex flex-col sm:flex-row gap-2">
            <label htmlFor="bingo-winner-input" className="sr-only">
              Enter winning card numbers to check
            </label>
            <input
              id="bingo-winner-input"
              type="text"
              value={winnerInput}
              onChange={(e) => setWinnerInput(e.target.value)}
              placeholder={
                mode === "75"
                  ? "Enter numbers: e.g. B4, I19, N37, G52, O68"
                  : `Enter numbers between ${range.min} and ${range.max}: e.g. 5, 18, 42, 67, 88`
              }
              data-bingo-winner-input="true"
              className="min-h-11 flex-1 rounded-xl border border-white/18 bg-[#121a35] px-3.5 py-2 text-sm font-mono text-[#ffffff] placeholder:text-[#9aa8c7] focus:border-[var(--neon-cyan)] focus:outline-none"
            />
          </div>

          {/* Fixed min-height verdict area (0 CLS) */}
          <div
            data-bingo-winner-result="true"
            className={`min-h-[68px] rounded-xl border p-3 transition-colors ${
              winnerReport.total === 0
                ? "border-white/10 bg-white/[0.02]"
                : winnerReport.isWinner
                  ? "border-[#34d399]/60 bg-[rgba(16,185,129,0.14)]"
                  : "border-amber-400/50 bg-[rgba(245,158,11,0.12)]"
            }`}
          >
            {winnerReport.total === 0 ? (
              <p className="text-xs font-semibold text-[#b8c4de]">
                Ready to verify a winning line. Enter 4–5 card numbers or click cells on the Flashboard to see instant green/red call verification.
              </p>
            ) : (
              <div className="space-y-2">
                <p
                  className={`text-sm font-extrabold ${
                    winnerReport.isWinner ? "text-[#a7f3d0]" : "text-[#fde68a]"
                  }`}
                >
                  {winnerReport.isWinner
                    ? `✓ VALID BINGO! All ${winnerReport.total} of ${winnerReport.total} checked numbers were called.`
                    : `Not a Bingo yet — ${winnerReport.matched.length} of ${winnerReport.total} called (${winnerReport.missing.length} not called yet).`}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {winnerParsed.valid.map((num) => {
                    const ok = calledSet.has(num);
                    const info = formatBallCall(num, mode, { customMin: range.min });
                    return (
                      <span
                        key={`chk-${num}`}
                        className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-mono text-xs font-extrabold ${
                          ok
                            ? "border-[#34d399]/70 bg-[#047857] text-[#ffffff]"
                            : "border-rose-400/70 bg-[#be123c] text-[#ffffff]"
                        }`}
                      >
                        <span aria-hidden="true">{ok ? "✓" : "✕"}</span>
                        <span>{info.shortLabel}</span>
                      </span>
                    );
                  })}
                  {winnerParsed.outOfRange.length > 0 && (
                    <span className="inline-flex items-center rounded-full border border-white/20 bg-white/10 px-2.5 py-0.5 text-xs font-bold text-[#fef08a]">
                      Out of range: {winnerParsed.outOfRange.join(", ")}
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Full Called History & Export Strip */}
        <div
          data-bingo-history="true"
          className="rounded-2xl border border-white/12 bg-[#0b1022]/90 p-3.5 sm:p-4 space-y-3"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div>
              <h2
                className="text-sm sm:text-base font-extrabold text-[#eef2ff]"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Full Call History ({called.length})
              </h2>
              <p className="text-xs text-[#b8c4de]">
                Exact chronological order from first ball to latest call.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleCopySummary}
                className={actionBtn}
              >
                <span aria-hidden="true">📋</span>
                <span>Copy Call Log</span>
              </button>
              <button
                type="button"
                onClick={handleExportPng}
                disabled={exportingPng}
                data-bingo-save-card="true"
                className="toy-press inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[var(--neon-cyan)]/60 bg-[rgba(0,229,255,0.16)] px-4 py-2 text-xs sm:text-sm font-extrabold text-[#eefaff] transition-colors hover:bg-[rgba(0,229,255,0.26)] disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--neon-cyan)]"
              >
                <span aria-hidden="true">🖼️</span>
                <span>{exportingPng ? "Rendering PNG…" : "Save 1080×1350 PNG"}</span>
              </button>
            </div>
          </div>

          <div className="min-h-[44px] max-h-[140px] overflow-y-auto rounded-xl border border-white/10 bg-white/[0.02] p-2.5">
            {called.length === 0 ? (
              <p className="text-xs font-semibold text-[#b8c4de]">
                No balls drawn yet. Every ball you call will appear here in exact draw order.
              </p>
            ) : (
              <ol className="flex flex-wrap gap-1.5">
                {called.map((num, idx) => {
                  const info = formatBallCall(num, mode, { customMin: range.min });
                  const isLast = idx === called.length - 1;
                  return (
                    <li
                      key={`hist-${idx}-${num}`}
                      className={`inline-flex items-center gap-1 rounded-lg border px-2 py-0.5 font-mono text-xs font-bold tabular-nums ${
                        isLast
                          ? "border-[#fde047] bg-[#fde047] text-[#060913]"
                          : "border-white/15 bg-white/[0.05] text-[#eef2ff]"
                      }`}
                    >
                      <span className={isLast ? "text-[#060913]/70" : "text-[#b8c4de]"}>
                        #{idx + 1}
                      </span>
                      <span>{info.shortLabel}</span>
                    </li>
                  );
                })}
              </ol>
            )}
          </div>
        </div>
      </div>

      {/* 3-Card Play Next Bar */}
      <ToyPlayNextBar
        from={PATH}
        toolType={TOOL}
        items={TOY_PLAY_NEXT[PATH]}
        heading="Play Next · Keep Game Night Rolling"
      />

      {/* Fullscreen TV / Projector Flashboard Overlay */}
      {isFullscreen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Fullscreen Bingo Flashboard"
          data-bingo-flashboard-fullscreen="true"
          className="fixed inset-0 z-50 flex flex-col overflow-y-auto bg-[#060913] p-4 sm:p-6 text-[#eef2ff]"
        >
          <div className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col gap-4">
            {/* Fullscreen top bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/12 pb-3">
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-lg sm:text-2xl font-black text-[#ffffff]">
                  {gameTitle.trim() || "Bingo Night"}
                </span>
                <span className="rounded-full border border-[var(--neon-cyan)]/45 bg-[rgba(0,229,255,0.12)] px-3 py-1 font-mono text-xs font-bold text-[#eefaff]">
                  {modeLabel} · {called.length}/{range.total} Called
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleDraw("manual")}
                  disabled={remainingCount === 0}
                  className="toy-press min-h-11 rounded-xl px-4 py-2 text-sm font-black text-[#060913] disabled:opacity-45"
                  style={{ background: "var(--grad-btn)" }}
                >
                  Draw Ball (Space)
                </button>
                <button
                  type="button"
                  onClick={handleToggleAutoCall}
                  disabled={remainingCount === 0 && !autoCalling}
                  className={actionBtn}
                >
                  {autoCalling ? "⏸ Pause Auto" : `▶ Auto (${autoCallSeconds}s)`}
                </button>
                <button
                  type="button"
                  onClick={handleUndo}
                  disabled={called.length === 0}
                  className={actionBtn}
                >
                  ↩ Undo
                </button>
                <ToySoundToggle toolType={TOOL} />
                <button
                  type="button"
                  onClick={handleToggleVoice}
                  aria-pressed={voiceEnabled}
                  className={actionBtn}
                >
                  {voiceEnabled ? "🗣️ Voice on" : "🔇 Voice off"}
                </button>
                <button
                  type="button"
                  onClick={handleToggleFullscreen}
                  data-bingo-exit-fullscreen-btn="true"
                  className="toy-press min-h-11 rounded-xl border border-rose-400/50 bg-[#be123c] px-4 py-2 text-sm font-extrabold text-[#ffffff] hover:bg-[#9f1239]"
                >
                  Exit Fullscreen (Esc)
                </button>
              </div>
            </div>

            {/* Fullscreen main body: spotlight ball + last 5 + giant flashboard */}
            <div className="grid flex-1 grid-cols-1 lg:grid-cols-[310px_1fr] gap-5 items-start">
              <div className="flex flex-col items-center rounded-2xl border border-white/14 bg-[#0d142a] p-5 text-center space-y-4">
                <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[var(--neon-cyan)]">
                  Latest Called Ball
                </p>
                {latestCall ? (
                  <div
                    key={`fs-${spinPulse}`}
                    className="bingo-ball-pop flex h-[196px] w-[196px] items-center justify-center rounded-full border-4 border-[#fde047]"
                    style={{
                      background: `radial-gradient(circle at 32% 28%, #ffffff 0%, ${latestCall.style.ring} 26%, #0b1224 100%)`,
                      boxShadow: `0 0 42px ${latestCall.style.glow}`,
                    }}
                  >
                    <div className="flex h-[138px] w-[138px] flex-col items-center justify-center rounded-full bg-[#ffffff]">
                      {latestCall.letter && (
                        <span
                          className="text-xl font-black leading-none"
                          style={{ color: latestCall.style.badgeBg }}
                        >
                          {latestCall.letter}
                        </span>
                      )}
                      <span className="font-mono text-6xl font-black leading-none text-[#090d1b] tabular-nums">
                        {latestCall.number}
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="flex h-[196px] w-[196px] items-center justify-center rounded-full border-2 border-dashed border-white/25 text-lg font-extrabold text-[#dbe4f7]">
                    Press Space
                  </div>
                )}

                <p className="min-h-[28px] text-base font-bold text-[#fef08a]">
                  {latestCall && mode === "90" && showUkCalls && latestCall.nickname
                    ? `“${latestCall.nickname}”`
                    : `${remainingCount} remaining in cage`}
                </p>

                <div className="w-full border-t border-white/12 pt-3 space-y-2">
                  <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#b8c4de]">
                    Last 5 Balls
                  </p>
                  <div className="flex items-center justify-center gap-2">
                    {Array.from({ length: 5 }, (_, idx) => {
                      const num = previousFive[idx];
                      if (num === undefined) {
                        return (
                          <span
                            key={`fs-empty-${idx}`}
                            className="flex h-11 w-11 items-center justify-center rounded-full border border-dashed border-white/15 font-mono text-xs text-[#9aa8c7]"
                          >
                            —
                          </span>
                        );
                      }
                      const info = formatBallCall(num, mode, { customMin: range.min });
                      return (
                        <span
                          key={`fs-prev-${num}`}
                          className="flex h-11 w-11 items-center justify-center rounded-full border-2 bg-[#ffffff] font-mono text-xs font-black text-[#090d1b]"
                          style={{ borderColor: info.style.ring }}
                        >
                          {info.shortLabel}
                        </span>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-white/14 bg-[#0d142a] p-4 sm:p-5">
                {renderFlashboardGrid(true)}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
