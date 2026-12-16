"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { copyText } from "@/lib/clipboard";
import { track } from "@/lib/track";
import {
  BATCH_SIZES,
  COIN_STYLE_OPTIONS,
  DECISION_PRESETS,
  DEFAULT_COIN_LABELS,
  MAX_HISTORY_DOTS,
  MAX_LABEL_LENGTH,
  MAX_STORED_HISTORY,
  SERIES_LENGTHS,
  advanceSeriesScore,
  computeCoinStats,
  createEmptySeries,
  flipBatchCoins,
  flipSingleCoin,
  formatCoinResultCopy,
  isCustomLabelsActive,
  labelForSide,
  resolveLabels,
  winsNeededForSeries,
  type BatchFlipResult,
  type BatchSize,
  type CoinFlipMode,
  type CoinLabels,
  type CoinSide,
  type CoinStyleId,
  type SeriesLength,
  type SeriesScore,
} from "@/lib/generators/coinFlip";

type AudioContextCtor = typeof AudioContext;

function getAudioContextCtor(): AudioContextCtor | null {
  if (typeof window === "undefined") return null;
  const w = window as Window & { webkitAudioContext?: AudioContextCtor };
  return window.AudioContext ?? w.webkitAudioContext ?? null;
}

function playMetallicSound(
  ctxRef: React.MutableRefObject<AudioContext | null>,
  phase: "toss" | "land",
): void {
  try {
    const Ctor = getAudioContextCtor();
    if (!Ctor) return;
    if (!ctxRef.current) {
      ctxRef.current = new Ctor();
    }
    const ctx = ctxRef.current;
    if (ctx.state === "suspended") {
      void ctx.resume();
    }

    const now = ctx.currentTime;
    const partials =
      phase === "toss"
        ? [
            { freq: 2560, gain: 0.085, dur: 0.28, type: "sine" as OscillatorType },
            { freq: 3940, gain: 0.05, dur: 0.22, type: "triangle" as OscillatorType },
            { freq: 5620, gain: 0.025, dur: 0.14, type: "sine" as OscillatorType },
          ]
        : [
            { freq: 1960, gain: 0.075, dur: 0.16, type: "sine" as OscillatorType },
            { freq: 3280, gain: 0.045, dur: 0.12, type: "triangle" as OscillatorType },
            { freq: 4920, gain: 0.02, dur: 0.09, type: "sine" as OscillatorType },
          ];

    for (const p of partials) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = p.type;
      osc.frequency.setValueAtTime(p.freq, now);
      if (phase === "toss") {
        osc.frequency.exponentialRampToValueAtTime(p.freq * 1.03, now + p.dur);
      } else {
        osc.frequency.exponentialRampToValueAtTime(p.freq * 0.96, now + p.dur);
      }
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(p.gain, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + p.dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + p.dur + 0.02);
    }
  } catch {
    // Web Audio is optional decoration; never interrupt flips.
  }
}

interface FaceTheme {
  surface: string;
  ring: string;
  rim: string;
  text: string;
  subtext: string;
  glow: string;
}

function getCoinTheme(style: CoinStyleId): { heads: FaceTheme; tails: FaceTheme; edgeColor: string } {
  if (style === "silver-quarter") {
    return {
      edgeColor: "#8f9db0",
      heads: {
        surface:
          "radial-gradient(circle at 30% 25%, #ffffff 0%, #e5ecf5 28%, #b7c3d3 68%, #7d8b9f 100%)",
        ring: "rgba(255, 255, 255, 0.72)",
        rim: "#9aa8ba",
        text: "#1e293b",
        subtext: "#334155",
        glow: "rgba(203, 213, 225, 0.35)",
      },
      tails: {
        surface:
          "radial-gradient(circle at 30% 25%, #f3f7fc 0%, #cfd9e6 35%, #95a4b8 72%, #64748b 100%)",
        ring: "rgba(241, 245, 249, 0.65)",
        rim: "#7c8ba0",
        text: "#0f172a",
        subtext: "#334155",
        glow: "rgba(148, 163, 184, 0.32)",
      },
    };
  }

  if (style === "custom-decision") {
    return {
      edgeColor: "#38bdf8",
      heads: {
        surface:
          "radial-gradient(circle at 30% 24%, #67e8f9 0%, #0ea5e9 40%, #1d4ed8 82%, #172554 100%)",
        ring: "rgba(165, 243, 252, 0.75)",
        rim: "#22d3ee",
        text: "#ffffff",
        subtext: "rgba(224, 242, 254, 0.9)",
        glow: "rgba(0, 229, 255, 0.45)",
      },
      tails: {
        surface:
          "radial-gradient(circle at 30% 24%, #f9a8d4 0%, #ec4899 40%, #9333ea 82%, #3b0764 100%)",
        ring: "rgba(251, 207, 232, 0.75)",
        rim: "#f472b6",
        text: "#ffffff",
        subtext: "rgba(252, 231, 243, 0.92)",
        glow: "rgba(255, 45, 120, 0.45)",
      },
    };
  }

  return {
    edgeColor: "#b47808",
    heads: {
      surface:
        "radial-gradient(circle at 30% 24%, #fff6be 0%, #ffd95a 28%, #e2a418 68%, #9a6206 100%)",
      ring: "rgba(255, 247, 196, 0.78)",
      rim: "#d69412",
      text: "#4e2d00",
      subtext: "#6e4200",
      glow: "rgba(255, 210, 74, 0.42)",
    },
    tails: {
      surface:
        "radial-gradient(circle at 30% 24%, #ffeb99 0%, #eab32a 34%, #bd7f0d 74%, #7c4d04 100%)",
      ring: "rgba(254, 240, 178, 0.7)",
      rim: "#b97b0b",
      text: "#452600",
      subtext: "#653b00",
      glow: "rgba(234, 179, 42, 0.36)",
    },
  };
}

function CoinEmblem({
  style,
  side,
}: {
  style: CoinStyleId;
  side: CoinSide;
}) {
  if (style === "custom-decision") {
    return (
      <svg
        width="30"
        height="30"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className="opacity-90 shrink-0"
      >
        {side === "heads" ? (
          <path d="M12 2l2.7 5.5 6.1.9-4.4 4.3 1 6.1L12 16l-5.4 2.8 1-6.1-4.4-4.3 6.1-.9L12 2z" />
        ) : (
          <>
            <polygon points="12 2 22 12 12 22 2 12 12 2" />
            <circle cx="12" cy="12" r="3" />
          </>
        )}
      </svg>
    );
  }

  if (style === "silver-quarter") {
    return (
      <svg
        width="34"
        height="34"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className="opacity-85 shrink-0"
      >
        {side === "heads" ? (
          <>
            <path d="M12 3l7 3v5c0 4.6-3 8.2-7 10-4-1.8-7-5.4-7-10V6l7-3z" />
            <path d="M12 7.5l1.3 2.7 3 .4-2.2 2.1.5 3-2.6-1.4-2.6 1.4.5-3-2.2-2.1 3-.4L12 7.5z" />
          </>
        ) : (
          <>
            <path d="M3 10c2.5-3 5.5-4.5 9-4.5S18.5 7 21 10" />
            <path d="M5 13.5c2-1.8 4.4-2.8 7-2.8s5 1 7 2.8" />
            <path d="M8.5 17.5L12 14l3.5 3.5" />
            <circle cx="12" cy="8.5" r="1.4" fill="currentColor" />
          </>
        )}
      </svg>
    );
  }

  return (
    <svg
      width="36"
      height="36"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="opacity-85 shrink-0"
    >
      {side === "heads" ? (
        <>
          <path d="M3 17l2-9 4.5 4L12 5l2.5 7L19 8l2 9H3z" />
          <path d="M4 20h16" />
        </>
      ) : (
        <>
          <circle cx="12" cy="12" r="7.5" />
          <path d="M12 7v10" />
          <path d="M8.5 10.5L12 7l3.5 3.5" />
          <path d="M9.5 15h5" />
        </>
      )}
    </svg>
  );
}

const EDGE_SLICES = [-4, -3, -2, -1, 0, 1, 2, 3, 4];

export default function CoinFlip3D() {
  const [coinStyle, setCoinStyle] = useState<CoinStyleId>("classic-gold");
  const [mode, setMode] = useState<CoinFlipMode>("single");
  const [seriesLength, setSeriesLength] = useState<SeriesLength>(3);
  const [batchSize, setBatchSize] = useState<BatchSize>(10);

  const [labels, setLabels] = useState<CoinLabels>(DEFAULT_COIN_LABELS);
  const [showCustomEditor, setShowCustomEditor] = useState(false);

  const [soundEnabled, setSoundEnabled] = useState(true);
  const [flipping, setFlipping] = useState(false);
  const [tossKey, setTossKey] = useState(0);
  const [rotation, setRotation] = useState({ y: 0, x: 0 });
  const [lastSide, setLastSide] = useState<CoinSide | null>(null);

  const [history, setHistory] = useState<CoinSide[]>([]);
  const [seriesScore, setSeriesScore] = useState<SeriesScore>(createEmptySeries);
  const [lastBatch, setLastBatch] = useState<BatchFlipResult | null>(null);
  const [copied, setCopied] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const timerRef = useRef<number | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const rotationRef = useRef({ y: 0, x: 0 });

  const resolvedLabels = useMemo(() => resolveLabels(labels), [labels]);
  const customActive = useMemo(() => isCustomLabelsActive(labels), [labels]);
  const stats = useMemo(() => computeCoinStats(history), [history]);
  const theme = useMemo(() => getCoinTheme(coinStyle), [coinStyle]);
  const seriesTarget = winsNeededForSeries(seriesLength);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const triggerSingleOrSeriesFlip = useCallback(() => {
    if (flipping) return;
    setErrorMsg(null);

    let outcome: CoinSide;
    try {
      outcome = flipSingleCoin();
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Web Crypto API is unavailable in this browser.",
      );
      return;
    }

    const reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    // Calculate next target Y/X angles so Heads always lands at multiple of 360deg
    // and Tails always lands at multiple of 360deg + 180deg, while tumbling in 3D.
    const currentY = rotationRef.current.y;
    const currentX = rotationRef.current.x;
    const desiredMod = outcome === "heads" ? 0 : 180;
    const currentMod = ((currentY % 360) + 360) % 360;
    const deltaParity = (desiredMod - currentMod + 360) % 360;
    const spinTurns = reducedMotion ? 0 : 1800; // 5 full 360deg rotations
    const nextY = currentY + spinTurns + deltaParity;
    const nextX = currentX + (reducedMotion ? 0 : 360);

    rotationRef.current = { y: nextY, x: nextX };
    setRotation({ y: nextY, x: nextX });

    const commit = () => {
      setLastSide(outcome);
      setHistory((prev) => [...prev, outcome].slice(-MAX_STORED_HISTORY));
      if (mode === "series") {
        setSeriesScore((prev) => advanceSeriesScore(prev, seriesLength, outcome));
      }
      setFlipping(false);
      if (soundEnabled && !reducedMotion) {
        playMetallicSound(audioCtxRef, "land");
      }
      track("generate_success", {
        tool_type: "coin_flip",
        locale: "en",
        result_count: 1,
      });
    };

    if (reducedMotion) {
      commit();
      return;
    }

    if (soundEnabled) {
      playMetallicSound(audioCtxRef, "toss");
    }
    setFlipping(true);
    setTossKey((k) => k + 1);

    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(commit, 820);
  }, [flipping, mode, seriesLength, soundEnabled]);

  const triggerBatchFlip = useCallback(
    (overrideSize?: BatchSize) => {
      if (flipping) return;
      setErrorMsg(null);
      const count = overrideSize ?? batchSize;

      let batch: BatchFlipResult;
      try {
        batch = flipBatchCoins(count);
      } catch (err) {
        setErrorMsg(
          err instanceof Error
            ? err.message
            : "Web Crypto API is unavailable in this browser.",
        );
        return;
      }

      const majoritySide: CoinSide = batch.heads >= batch.tails ? "heads" : "tails";
      const reducedMotion =
        typeof window !== "undefined" &&
        window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

      const currentY = rotationRef.current.y;
      const currentX = rotationRef.current.x;
      const desiredMod = majoritySide === "heads" ? 0 : 180;
      const currentMod = ((currentY % 360) + 360) % 360;
      const deltaParity = (desiredMod - currentMod + 360) % 360;
      const nextY = currentY + (reducedMotion ? 0 : 1440) + deltaParity;
      const nextX = currentX + (reducedMotion ? 0 : 360);

      rotationRef.current = { y: nextY, x: nextX };
      setRotation({ y: nextY, x: nextX });

      const commit = () => {
        setLastBatch(batch);
        setLastSide(majoritySide);
        setHistory((prev) => [...prev, ...batch.flips].slice(-MAX_STORED_HISTORY));
        setFlipping(false);
        if (soundEnabled && !reducedMotion) {
          playMetallicSound(audioCtxRef, "land");
        }
        track("generate_success", {
          tool_type: "coin_flip",
          locale: "en",
          result_count: batch.flips.length,
        });
      };

      if (reducedMotion) {
        commit();
        return;
      }

      if (soundEnabled) {
        playMetallicSound(audioCtxRef, "toss");
      }
      setFlipping(true);
      setTossKey((k) => k + 1);

      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
      timerRef.current = window.setTimeout(commit, 560);
    },
    [batchSize, flipping, soundEnabled],
  );

  const handlePrimaryFlip = useCallback(() => {
    if (mode === "batch") {
      triggerBatchFlip();
    } else {
      triggerSingleOrSeriesFlip();
    }
  }, [mode, triggerBatchFlip, triggerSingleOrSeriesFlip]);

  // Global Spacebar shortcut to flip immediately (never intercepts typing in inputs).
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code !== "Space" && e.key !== " ") return;
      if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (target) {
        const tag = target.tagName;
        if (
          tag === "INPUT" ||
          tag === "TEXTAREA" ||
          tag === "SELECT" ||
          tag === "BUTTON" ||
          tag === "A" ||
          target.isContentEditable
        ) {
          return;
        }
      }
      e.preventDefault();
      handlePrimaryFlip();
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handlePrimaryFlip]);

  const handleStyleSelect = (nextStyle: CoinStyleId) => {
    setCoinStyle(nextStyle);
    if (nextStyle === "custom-decision") {
      setShowCustomEditor(true);
    }
  };

  const handleModeSelect = (nextMode: CoinFlipMode) => {
    setMode(nextMode);
    if (nextMode === "series") {
      setSeriesScore(createEmptySeries());
    }
  };

  const handleSeriesLengthSelect = (len: SeriesLength) => {
    setSeriesLength(len);
    setSeriesScore(createEmptySeries());
  };

  const handleResetStats = () => {
    setHistory([]);
    setLastSide(null);
    setLastBatch(null);
    setSeriesScore(createEmptySeries());
    setCopied(false);
  };

  const handleCopyResult = async () => {
    const text = formatCoinResultCopy({
      mode,
      lastSide,
      labels,
      seriesLength,
      seriesScore,
      lastBatch,
      stats,
    });
    if (await copyText(text)) {
      setCopied(true);
      track("copy_result", { tool_type: "coin_flip", locale: "en" });
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  const handleSwapLabels = () => {
    setLabels((prev) => ({ heads: prev.tails, tails: prev.heads }));
  };

  const activeHeadline = (() => {
    if (flipping) {
      return mode === "batch" ? `Flipping ${batchSize} coins…` : "Flipping…";
    }
    if (mode === "batch" && lastBatch) {
      return `${lastBatch.heads} ${resolvedLabels.heads} · ${lastBatch.tails} ${resolvedLabels.tails}`;
    }
    if (mode === "series" && seriesScore.winner) {
      return `${labelForSide(seriesScore.winner, resolvedLabels)} Wins!`;
    }
    if (lastSide) {
      return labelForSide(lastSide, resolvedLabels);
    }
    return `${resolvedLabels.heads} or ${resolvedLabels.tails}?`;
  })();

  const primaryButtonLabel = (() => {
    if (flipping) return mode === "batch" ? `Flipping ${batchSize}…` : "Flipping…";
    if (mode === "batch") return `Flip ${batchSize} Coins`;
    if (mode === "series") {
      if (seriesScore.winner) return `New Best of ${seriesLength}`;
      return seriesScore.rounds.length > 0 ? "Flip Next Round" : `Start Best of ${seriesLength}`;
    }
    return history.length > 0 ? "Flip Again" : "Flip the Coin";
  })();

  const pillClass = (active: boolean) =>
    `px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl text-xs sm:text-sm font-semibold border transition-all cursor-pointer ${
      active
        ? "border-[var(--neon-cyan)] bg-[var(--neon-cyan)]/15 text-[var(--text-primary)] shadow-[0_0_16px_rgba(0,229,255,0.18)]"
        : "border-white/10 bg-white/[0.02] text-[var(--text-secondary)] hover:border-white/25 hover:text-[var(--text-primary)]"
    }`;

  const flipDurationMs = mode === "batch" ? 560 : 820;

  return (
    <section className="max-w-3xl mx-auto px-4 sm:px-6" data-coin-flip-app>
      <style>{`
        @keyframes coinArcJump {
          0%   { transform: translateY(0px) scale(1); }
          42%  { transform: translateY(-52px) scale(1.09); }
          75%  { transform: translateY(-14px) scale(1.03); }
          90%  { transform: translateY(4px) scale(0.98); }
          100% { transform: translateY(0px) scale(1); }
        }
        @keyframes coinShadowPulse {
          0%   { transform: scale(1); opacity: 0.55; }
          42%  { transform: scale(0.58); opacity: 0.22; }
          90%  { transform: scale(1.06); opacity: 0.62; }
          100% { transform: scale(1); opacity: 0.55; }
        }
        .coin-arc-active {
          animation: coinArcJump var(--coin-dur, 820ms) cubic-bezier(0.25, 0.9, 0.35, 1) forwards;
        }
        .coin-shadow-active {
          animation: coinShadowPulse var(--coin-dur, 820ms) cubic-bezier(0.25, 0.9, 0.35, 1) forwards;
        }
        @media (prefers-reduced-motion: reduce) {
          .coin-arc-active, .coin-shadow-active {
            animation: none !important;
          }
        }
      `}</style>

      <div className="glass-card p-4 sm:p-6 overflow-hidden">
        {/* Top Row: Mode Switcher + Sound Toggle */}
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-white/10">
          <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Coin flip mode">
            <button
              type="button"
              role="tab"
              aria-selected={mode === "single"}
              data-mode-btn="single"
              className={pillClass(mode === "single")}
              onClick={() => handleModeSelect("single")}
            >
              Single Flip
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === "series"}
              data-mode-btn="series"
              className={pillClass(mode === "series")}
              onClick={() => handleModeSelect("series")}
            >
              Best of 3 / 5 / 7
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === "batch"}
              data-mode-btn="batch"
              className={pillClass(mode === "batch")}
              onClick={() => handleModeSelect("batch")}
            >
              Multi-Flip
            </button>
          </div>

          <button
            type="button"
            aria-pressed={soundEnabled}
            data-sound-toggle
            onClick={() => setSoundEnabled((s) => !s)}
            className="px-3 py-1.5 rounded-xl text-xs font-semibold border border-white/10 bg-white/[0.03] text-[var(--text-secondary)] hover:border-white/25 hover:text-[var(--text-primary)] transition-colors cursor-pointer"
            title={soundEnabled ? "Mute metallic coin sound" : "Enable metallic coin sound"}
          >
            {soundEnabled ? "🔊 Sound On" : "🔇 Muted"}
          </button>
        </div>

        {/* Mode-specific Sub-Controls */}
        {mode === "series" && (
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2" role="group" aria-label="Series length">
            <span className="text-xs uppercase tracking-widest text-[var(--text-muted)] mr-1">
              Series
            </span>
            {SERIES_LENGTHS.map((len) => (
              <button
                key={len}
                type="button"
                aria-pressed={seriesLength === len}
                data-series-length={len}
                className={pillClass(seriesLength === len)}
                onClick={() => handleSeriesLengthSelect(len)}
              >
                Best of {len}
              </button>
            ))}
          </div>
        )}

        {mode === "batch" && (
          <div className="mt-3 flex flex-wrap items-center justify-center gap-2" role="group" aria-label="Multi-flip coin count">
            <span className="text-xs uppercase tracking-widest text-[var(--text-muted)] mr-1">
              Batch
            </span>
            {BATCH_SIZES.map((sz) => (
              <button
                key={sz}
                type="button"
                aria-pressed={batchSize === sz}
                data-batch-size={sz}
                className={pillClass(batchSize === sz)}
                onClick={() => {
                  setBatchSize(sz);
                }}
              >
                {sz} Coins
              </button>
            ))}
          </div>
        )}

        {/* 3D Metallic Coin Stage + Primary CTA (paired side-by-side on desktop, compact stack on mobile so Flip CTA stays well clear of Mediavine bottom adhesion) */}
        <div className="mt-3 mb-1 flex flex-col sm:flex-row sm:items-center sm:justify-center sm:gap-8">
          <div
            className="relative flex flex-col items-center justify-center pt-5 pb-2 sm:py-4 shrink-0 select-none"
            style={{
              perspective: "1100px",
              ["--coin-dur" as string]: `${flipDurationMs}ms`,
            }}
          >
            <button
              type="button"
              onClick={handlePrimaryFlip}
              disabled={flipping}
              aria-label={primaryButtonLabel}
              data-coin-button
              data-coin-style={coinStyle}
              data-coin-side={lastSide ?? "ready"}
              className="group relative flex items-center justify-center rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--neon-cyan)] focus-visible:ring-offset-4 focus-visible:ring-offset-[var(--bg-primary)] cursor-pointer disabled:cursor-wait w-[156px] h-[156px] sm:w-[168px] sm:h-[168px]"
            >
            <div
              key={tossKey}
              className={`relative w-full h-full ${flipping ? "coin-arc-active" : "transition-transform duration-200 group-hover:scale-[1.03] group-active:scale-[0.97]"}`}
              style={{ transformStyle: "preserve-3d" }}
            >
              <div
                className="relative w-full h-full"
                style={{
                  transformStyle: "preserve-3d",
                  transform: `rotateY(${rotation.y}deg) rotateX(${rotation.x}deg)`,
                  transition: `transform ${flipDurationMs}ms cubic-bezier(0.2, 0.9, 0.25, 1)`,
                }}
              >
                {/* Solid Metallic Rim Thickness Layers */}
                {EDGE_SLICES.map((z) => (
                  <div
                    key={z}
                    aria-hidden="true"
                    className="absolute inset-0 rounded-full pointer-events-none"
                    style={{
                      transform: `translateZ(${z}px)`,
                      background: `conic-gradient(from 0deg, ${theme.edgeColor}, #ffffff44 12%, ${theme.edgeColor} 25%, #00000044 38%, ${theme.edgeColor} 50%, #ffffff55 62%, ${theme.edgeColor} 75%, #00000044 88%, ${theme.edgeColor})`,
                      border: `1px solid ${theme.edgeColor}`,
                    }}
                  />
                ))}

                {/* Front Face — Heads */}
                <div
                  className="absolute inset-0 rounded-full flex flex-col items-center justify-center p-4 text-center"
                  style={{
                    transform: "translateZ(5px)",
                    backfaceVisibility: "hidden",
                    WebkitBackfaceVisibility: "hidden",
                    background: theme.heads.surface,
                    color: theme.heads.text,
                    boxShadow: `inset 0 0 0 6px ${theme.heads.rim}, inset 0 0 0 9px ${theme.heads.ring}, 0 12px 34px ${theme.heads.glow}`,
                  }}
                >
                  <div
                    aria-hidden="true"
                    className="absolute inset-3 rounded-full border border-dashed pointer-events-none opacity-45"
                    style={{ borderColor: theme.heads.text }}
                  />
                  <span
                    className="text-[10px] font-bold uppercase tracking-[0.2em] mb-1"
                    style={{ color: theme.heads.subtext }}
                  >
                    {customActive ? "HEADS" : "50 / 50"}
                  </span>
                  <CoinEmblem style={coinStyle} side="heads" />
                  <span
                    className="mt-1.5 font-extrabold leading-tight line-clamp-2 max-w-[134px] break-words"
                    style={{
                      fontFamily: "var(--font-display)",
                      fontSize: resolvedLabels.heads.length > 12 ? "1rem" : "1.35rem",
                    }}
                  >
                    {resolvedLabels.heads}
                  </span>
                </div>

                {/* Back Face — Tails */}
                <div
                  className="absolute inset-0 rounded-full flex flex-col items-center justify-center p-4 text-center"
                  style={{
                    transform: "rotateY(180deg) translateZ(5px)",
                    backfaceVisibility: "hidden",
                    WebkitBackfaceVisibility: "hidden",
                    background: theme.tails.surface,
                    color: theme.tails.text,
                    boxShadow: `inset 0 0 0 6px ${theme.tails.rim}, inset 0 0 0 9px ${theme.tails.ring}, 0 12px 34px ${theme.tails.glow}`,
                  }}
                >
                  <div
                    aria-hidden="true"
                    className="absolute inset-3 rounded-full border border-dashed pointer-events-none opacity-45"
                    style={{ borderColor: theme.tails.text }}
                  />
                  <span
                    className="text-[10px] font-bold uppercase tracking-[0.2em] mb-1"
                    style={{ color: theme.tails.subtext }}
                  >
                    {customActive ? "TAILS" : "50 / 50"}
                  </span>
                  <CoinEmblem style={coinStyle} side="tails" />
                  <span
                    className="mt-1.5 font-extrabold leading-tight line-clamp-2 max-w-[134px] break-words"
                    style={{
                      fontFamily: "var(--font-display)",
                      fontSize: resolvedLabels.tails.length > 12 ? "1rem" : "1.35rem",
                    }}
                  >
                    {resolvedLabels.tails}
                  </span>
                </div>
              </div>
            </div>
          </button>

            {/* Dynamic Ground Shadow */}
            <div
              key={`shadow-${tossKey}`}
              aria-hidden="true"
              className={`mt-2.5 h-3 w-28 rounded-full bg-black/70 blur-md ${flipping ? "coin-shadow-active" : ""}`}
            />
          </div>

          {/* Result Headline & Primary Action Row */}
          <div className="text-center sm:text-left sm:flex-1 sm:max-w-sm">
            <p
              className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--text-primary)] min-h-8 sm:min-h-10 break-words"
              style={{ fontFamily: "var(--font-display)" }}
              aria-live="polite"
              data-coin-result
            >
              {activeHeadline}
            </p>

            {errorMsg && (
              <p className="mt-2 text-xs text-rose-400" role="alert">
                {errorMsg}
              </p>
            )}

            <div className="mt-3 flex flex-wrap items-center justify-center sm:justify-start gap-2.5">
              <button
                type="button"
                onClick={handlePrimaryFlip}
                disabled={flipping}
                data-flip-cta
                className="btn-generate px-6 py-3 text-sm sm:text-base cursor-pointer disabled:opacity-60"
              >
                🪙 {primaryButtonLabel}
              </button>

              <button
                type="button"
                onClick={handleCopyResult}
                data-copy-result
                className="px-4 py-3 rounded-xl text-sm font-semibold border border-white/15 bg-white/[0.03] text-[var(--text-secondary)] hover:border-[var(--neon-cyan)]/50 hover:text-[var(--text-primary)] transition-colors cursor-pointer"
              >
                {copied ? "✓ Copied" : "Copy Result"}
              </button>
            </div>

            <p className="mt-2.5 text-xs text-[var(--text-muted)]">
              Click the coin or press{" "}
              <kbd className="rounded border border-white/15 bg-white/[0.06] px-1.5 py-0.5 font-mono text-[11px] text-[var(--text-secondary)]">
                Space
              </kbd>{" "}
              to flip · Powered by <code className="text-[var(--text-secondary)]">crypto.getRandomValues</code> (50/50)
            </p>
          </div>
        </div>

        {/* Mode-specific Live Boards */}
        <div className="text-center">
          {/* Best of 3 / 5 / 7 Live Scoreboard */}
          {mode === "series" && (
            <div
              className="mt-4 rounded-2xl border border-white/10 bg-white/[0.03] p-4"
              data-series-board
            >
              <div className="flex items-center justify-between gap-3 text-center">
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-[var(--text-muted)] truncate">
                    {resolvedLabels.heads}
                  </p>
                  <p
                    className="text-2xl sm:text-3xl font-extrabold tabular-nums text-[#ffd95a]"
                    data-series-heads-score
                  >
                    {seriesScore.heads}
                  </p>
                </div>
                <div className="px-2">
                  <span className="inline-block rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                    Best of {seriesLength}
                  </span>
                  <p className="mt-1 text-[11px] text-[var(--text-muted)]">
                    First to {seriesTarget}
                  </p>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-[var(--text-muted)] truncate">
                    {resolvedLabels.tails}
                  </p>
                  <p
                    className="text-2xl sm:text-3xl font-extrabold tabular-nums text-[var(--neon-cyan)]"
                    data-series-tails-score
                  >
                    {seriesScore.tails}
                  </p>
                </div>
              </div>

              {/* Round progress indicators */}
              <div className="mt-3 flex flex-wrap items-center justify-center gap-1.5" aria-label="Series rounds">
                {Array.from({ length: seriesLength }).map((_, idx) => {
                  const roundSide = seriesScore.rounds[idx];
                  return (
                    <span
                      key={idx}
                      className={`h-6 min-w-6 px-1.5 rounded-full text-[11px] font-bold inline-flex items-center justify-center border ${
                        roundSide === "heads"
                          ? "border-[#ffd95a]/60 bg-[#ffd95a]/20 text-[#ffe899]"
                          : roundSide === "tails"
                            ? "border-[var(--neon-cyan)]/60 bg-[var(--neon-cyan)]/20 text-[#99f6ff]"
                            : "border-white/10 bg-white/[0.02] text-[var(--text-muted)]"
                      }`}
                    >
                      {roundSide ? (roundSide === "heads" ? "H" : "T") : idx + 1}
                    </span>
                  );
                })}
              </div>

              {seriesScore.winner && (
                <div
                  className="mt-3 rounded-xl border border-[var(--neon-green)]/40 bg-[var(--neon-green)]/10 px-3 py-2 text-xs sm:text-sm font-bold text-[var(--neon-green)]"
                  data-series-winner
                >
                  🏆 {labelForSide(seriesScore.winner, resolvedLabels)} wins Best of {seriesLength} ({Math.max(seriesScore.heads, seriesScore.tails)}–{Math.min(seriesScore.heads, seriesScore.tails)})
                </div>
              )}
            </div>
          )}

          {/* Multi-Flip (10 / 50 / 100) Distribution Bar */}
          {mode === "batch" && lastBatch && (
            <div
              className="mt-4 rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-left"
              data-multi-flip-bar
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm font-semibold mb-2">
                <span className="text-[#ffd95a] tabular-nums">
                  {resolvedLabels.heads}: {lastBatch.heads} ({lastBatch.headsPct}%)
                </span>
                <span className="text-xs text-[var(--text-muted)] tabular-nums">
                  {lastBatch.flips.length} coins flipped
                </span>
                <span className="text-[var(--neon-cyan)] tabular-nums">
                  {resolvedLabels.tails}: {lastBatch.tails} ({lastBatch.tailsPct}%)
                </span>
              </div>

              <div className="h-4 w-full rounded-full overflow-hidden bg-white/10 flex">
                <div
                  className="h-full transition-all duration-500"
                  style={{
                    width: `${lastBatch.headsPct}%`,
                    background: "linear-gradient(90deg, #e2a418, #ffd95a)",
                  }}
                />
                <div
                  className="h-full transition-all duration-500"
                  style={{
                    width: `${lastBatch.tailsPct}%`,
                    background: "linear-gradient(90deg, #00e5ff, #b14eff)",
                  }}
                />
              </div>

              <div
                className="mt-3 flex flex-wrap gap-1"
                aria-label={`Batch of ${lastBatch.flips.length} coin results`}
                data-multi-flip-dots
              >
                {lastBatch.flips.map((side, i) => (
                  <span
                    key={i}
                    title={`#${i + 1}: ${labelForSide(side, resolvedLabels)}`}
                    className={`w-5 h-5 rounded-full text-[10px] font-bold inline-flex items-center justify-center ${
                      side === "heads"
                        ? "bg-[#e6b422] text-[#452600]"
                        : "bg-[#38bdf8] text-[#082f49]"
                    }`}
                  >
                    {side === "heads" ? "H" : "T"}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Style & Custom Decision Toggle Bar (below primary CTA to protect ATF Mediavine adhesion clearance) */}
        <div className="mt-5 flex flex-wrap items-center justify-center gap-1.5 sm:gap-2" role="group" aria-label="Coin finish style">
          {COIN_STYLE_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              aria-pressed={coinStyle === opt.id}
              data-coin-style-btn={opt.id}
              onClick={() => handleStyleSelect(opt.id)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                coinStyle === opt.id
                  ? "border-[var(--neon-yellow)]/70 bg-[var(--neon-yellow)]/15 text-[var(--text-primary)]"
                  : "border-white/10 bg-white/[0.02] text-[var(--text-muted)] hover:border-white/25 hover:text-[var(--text-secondary)]"
              }`}
            >
              {opt.label}
            </button>
          ))}
          <button
            type="button"
            aria-expanded={showCustomEditor}
            data-custom-toggle
            onClick={() => setShowCustomEditor((open) => !open)}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
              showCustomEditor || customActive
                ? "border-[var(--neon-pink)]/65 bg-[var(--neon-pink)]/15 text-[var(--text-primary)]"
                : "border-white/10 bg-white/[0.02] text-[var(--text-muted)] hover:border-white/25 hover:text-[var(--text-secondary)]"
            }`}
          >
            ✏️ {customActive ? "Custom Labels Active" : "Customize Heads / Tails"}
          </button>
        </div>

        {/* Custom Decision Two-Option Editor */}
        {showCustomEditor && (
          <div
            className="mt-4 rounded-2xl border border-[var(--neon-pink)]/25 bg-white/[0.03] p-3.5 sm:p-4 text-left"
            data-custom-editor
          >
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <p className="text-xs font-bold uppercase tracking-widest text-[var(--neon-cyan)]">
                Two-Option Decision Mode
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleSwapLabels}
                  className="text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] underline cursor-pointer"
                >
                  ⇄ Swap
                </button>
                <button
                  type="button"
                  onClick={() => setLabels(DEFAULT_COIN_LABELS)}
                  className="text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] underline cursor-pointer"
                >
                  Reset
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="block min-w-0">
                <span className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                  Heads Side Label
                </span>
                <input
                  type="text"
                  value={labels.heads}
                  maxLength={MAX_LABEL_LENGTH}
                  placeholder="Order Pizza"
                  data-heads-input
                  onChange={(e) => setLabels((prev) => ({ ...prev, heads: e.target.value }))}
                  className="w-full rounded-xl border border-white/15 bg-black/35 px-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--neon-cyan)] focus:outline-none"
                />
              </label>

              <label className="block min-w-0">
                <span className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                  Tails Side Label
                </span>
                <input
                  type="text"
                  value={labels.tails}
                  maxLength={MAX_LABEL_LENGTH}
                  placeholder="Cook at Home"
                  data-tails-input
                  onChange={(e) => setLabels((prev) => ({ ...prev, tails: e.target.value }))}
                  className="w-full rounded-xl border border-white/15 bg-black/35 px-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--neon-pink)] focus:outline-none"
                />
              </label>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] text-[var(--text-muted)] mr-1">Presets:</span>
              {DECISION_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  data-preset-btn={preset.id}
                  onClick={() => setLabels({ heads: preset.heads, tails: preset.tails })}
                  className="px-2.5 py-1 rounded-lg text-xs border border-white/10 bg-white/[0.03] text-[var(--text-secondary)] hover:border-[var(--neon-cyan)]/50 hover:text-[var(--text-primary)] transition-colors cursor-pointer"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Real-Time Stats & Recent 50 History */}
        <div
          className="mt-6 rounded-2xl border border-white/10 bg-white/[0.02] p-4"
          data-coin-stats
        >
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <h2 className="text-xs font-bold uppercase tracking-widest text-[var(--text-muted)]">
              Live Session Stats ({stats.total} {stats.total === 1 ? "flip" : "flips"})
            </h2>
            {stats.total > 0 && (
              <button
                type="button"
                onClick={handleResetStats}
                data-reset-stats
                className="text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--neon-pink)] underline cursor-pointer"
              >
                Reset Stats
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center">
            <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-3 min-w-0">
              <p className="text-xl sm:text-2xl font-extrabold tabular-nums text-[#ffd95a]" data-stat-heads>
                {stats.heads}
              </p>
              <p className="text-[11px] text-[var(--text-muted)] truncate">
                {resolvedLabels.heads} ({stats.headsPct}%)
              </p>
            </div>

            <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-3 min-w-0">
              <p className="text-xl sm:text-2xl font-extrabold tabular-nums text-[var(--neon-cyan)]" data-stat-tails>
                {stats.tails}
              </p>
              <p className="text-[11px] text-[var(--text-muted)] truncate">
                {resolvedLabels.tails} ({stats.tailsPct}%)
              </p>
            </div>

            <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-3 min-w-0">
              <p className="text-xl sm:text-2xl font-extrabold tabular-nums text-[var(--text-primary)]" data-stat-current-streak>
                {stats.currentStreak}
              </p>
              <p className="text-[11px] text-[var(--text-muted)] truncate">
                Current Streak
                {stats.currentStreakSide
                  ? ` (${labelForSide(stats.currentStreakSide, resolvedLabels)})`
                  : ""}
              </p>
            </div>

            <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-3 min-w-0">
              <p className="text-xl sm:text-2xl font-extrabold tabular-nums text-[var(--neon-pink)]" data-stat-longest-streak>
                {stats.longestStreak}
              </p>
              <p className="text-[11px] text-[var(--text-muted)] truncate">
                Longest Streak
                {stats.longestStreakSide
                  ? ` (${labelForSide(stats.longestStreakSide, resolvedLabels)})`
                  : ""}
              </p>
            </div>
          </div>

          {stats.total > 0 && (
            <div className="mt-3">
              <div className="h-2 w-full rounded-full overflow-hidden bg-white/10 flex" aria-hidden="true">
                <div
                  className="h-full transition-all duration-300"
                  style={{
                    width: `${stats.headsPct}%`,
                    background: "linear-gradient(90deg, #e2a418, #ffd95a)",
                  }}
                />
                <div
                  className="h-full transition-all duration-300"
                  style={{
                    width: `${stats.tailsPct}%`,
                    background: "linear-gradient(90deg, #00e5ff, #b14eff)",
                  }}
                />
              </div>

              <div className="mt-3 flex items-center justify-between text-[11px] text-[var(--text-muted)]">
                <span className="uppercase tracking-widest font-semibold">
                  Recent {Math.min(stats.recentHistory.length, MAX_HISTORY_DOTS)} Flips
                </span>
                <span>Newest on right →</span>
              </div>

              <div
                className="mt-1.5 flex flex-wrap gap-1"
                aria-label="Recent coin flip history"
                data-coin-history
              >
                {stats.recentHistory.map((side, i) => (
                  <span
                    key={i}
                    title={`Flip #${stats.total - stats.recentHistory.length + i + 1}: ${labelForSide(side, resolvedLabels)}`}
                    className={`w-6 h-6 rounded-full text-[11px] font-bold inline-flex items-center justify-center ${
                      side === "heads"
                        ? "bg-[#e6b422] text-[#452600]"
                        : "bg-[#38bdf8] text-[#082f49]"
                    }`}
                  >
                    {side === "heads" ? "H" : "T"}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
