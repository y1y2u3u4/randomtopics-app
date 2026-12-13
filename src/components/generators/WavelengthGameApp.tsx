"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  BULLSEYE_TOLERANCE,
  CLOSE_TOLERANCE,
  GRAZING_TOLERANCE,
  MAX_CUSTOM_POLE_LENGTH,
  TARGET_SCORE_OPTIONS,
  WAVELENGTH_CATEGORIES,
  WAVELENGTH_SPECTRUMS,
  clampDialValue,
  createCustomSpectrumPair,
  describeDialWedge,
  dialValueToAngleDeg,
  drawSpectrumPair,
  generateTargetValue,
  pointerCoordsToDialValue,
  polarToCartesian,
  scoreWavelengthGuess,
  type SpectrumPair,
  type WavelengthCategoryId,
  type WavelengthMode,
  type WavelengthScoreResult,
} from "@/lib/generators/wavelengthGame";
import { NEXT_GENERATOR_RESULT_EVENT } from "@/data/nextGenerator";
import { track } from "@/lib/track";

type RoundPhase = "psychic" | "guess" | "reveal";
type TeamId = "red" | "blue";

interface RoundLogEntry {
  round: number;
  teamLabel: string;
  pair: SpectrumPair;
  clue: string;
  target: number;
  guess: number;
  result: WavelengthScoreResult;
}

const SVG_W = 400;
const SVG_H = 228;
const CX = 200;
const CY = 196;
const OUTER_R = 164;
const INNER_R = 58;
const LABEL_R = 114;

function playScoreChime(points: number, muted: boolean): void {
  if (muted || typeof window === "undefined") return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = points >= 3 ? "triangle" : "sine";
    const freq = points === 4 ? 784 : points === 3 ? 659.25 : points === 2 ? 523.25 : 220;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    gain.gain.setValueAtTime(0.09, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.3);
    window.setTimeout(() => {
      ctx.close().catch(() => {});
    }, 420);
  } catch {
    // Optional sound feedback only.
  }
}

// Deterministic initial card & target so SSR and first hydration match cleanly (zero mismatch).
const INITIAL_PAIR = WAVELENGTH_SPECTRUMS[0];
const INITIAL_TARGET = 68;

export default function WavelengthGameApp() {
  const [mode, setMode] = useState<WavelengthMode>("teams");
  const [category, setCategory] = useState<WavelengthCategoryId | "all">("all");
  const [targetScore, setTargetScore] = useState<number>(10);
  const [redName, setRedName] = useState<string>("Team Red");
  const [blueName, setBlueName] = useState<string>("Team Blue");
  const [showSettings, setShowSettings] = useState<boolean>(false);
  const [muted, setMuted] = useState<boolean>(false);

  // Match & round state
  const [activeTeam, setActiveTeam] = useState<TeamId>("red");
  const [redScore, setRedScore] = useState<number>(0);
  const [blueScore, setBlueScore] = useState<number>(0);
  const [coopScore, setCoopScore] = useState<number>(0);
  const [roundNumber, setRoundNumber] = useState<number>(1);
  const [usedIds, setUsedIds] = useState<string[]>([INITIAL_PAIR.id]);

  const [pair, setPair] = useState<SpectrumPair>(INITIAL_PAIR);
  const [target, setTarget] = useState<number>(INITIAL_TARGET);
  const [phase, setPhase] = useState<RoundPhase>("psychic");
  const [peeking, setPeeking] = useState<boolean>(false);
  const [clue, setClue] = useState<string>("");
  const [guess, setGuess] = useState<number>(50);
  const [lastResult, setLastResult] = useState<WavelengthScoreResult | null>(null);
  const [revealAnimKey, setRevealAnimKey] = useState<number>(0);
  const [history, setHistory] = useState<RoundLogEntry[]>([]);
  const [notice, setNotice] = useState<string | null>(null);

  // Custom opposite pair builder state
  const [showCustomBuilder, setShowCustomBuilder] = useState<boolean>(false);
  const [customLeft, setCustomLeft] = useState<string>("");
  const [customRight, setCustomRight] = useState<string>("");
  const [customError, setCustomError] = useState<string | null>(null);
  const [customPairs, setCustomPairs] = useState<SpectrumPair[]>([]);
  const customSeqRef = useRef<number>(1);

  const svgRef = useRef<SVGSVGElement | null>(null);
  const draggingRef = useRef<boolean>(false);
  const noticeTimerRef = useRef<number | null>(null);

  const showNotice = useCallback((msg: string) => {
    setNotice(msg);
    if (noticeTimerRef.current) window.clearTimeout(noticeTimerRef.current);
    noticeTimerRef.current = window.setTimeout(() => setNotice(null), 2600);
  }, []);

  useEffect(() => {
    return () => {
      if (noticeTimerRef.current) window.clearTimeout(noticeTimerRef.current);
    };
  }, []);

  const matchWinner = useMemo(() => {
    if (mode !== "teams") return null;
    if (redScore >= targetScore) return redName.trim() || "Team Red";
    if (blueScore >= targetScore) return blueName.trim() || "Team Blue";
    return null;
  }, [blueName, blueScore, mode, redName, redScore, targetScore]);

  const activeTeamLabel = useMemo(() => {
    if (mode === "coop") return "Co-op Squad";
    return activeTeam === "red" ? redName.trim() || "Team Red" : blueName.trim() || "Team Blue";
  }, [activeTeam, blueName, mode, redName]);

  const drawFreshCard = useCallback(
    (cat: WavelengthCategoryId | "all", currentUsed: string[]) => {
      const { pair: nextPair, nextUsedIds, reshuffled } = drawSpectrumPair(cat, currentUsed);
      setPair(nextPair);
      setUsedIds(nextUsedIds);
      setTarget(generateTargetValue());
      setClue("");
      setGuess(50);
      setPeeking(false);
      setLastResult(null);
      setPhase("psychic");
      if (reshuffled) {
        showNotice("All spectrum cards in this deck were played — reshuffled!");
      }
    },
    [showNotice],
  );

  const handleCategoryChange = useCallback(
    (nextCat: WavelengthCategoryId | "all") => {
      setCategory(nextCat);
      drawFreshCard(nextCat, usedIds);
    },
    [drawFreshCard, usedIds],
  );

  const handleSwapCard = useCallback(() => {
    drawFreshCard(category, usedIds);
  }, [category, drawFreshCard, usedIds]);

  const applyCustomSpectrum = useCallback(
    (customPair: SpectrumPair) => {
      setPair(customPair);
      setTarget(generateTargetValue());
      setClue("");
      setGuess(50);
      setPeeking(false);
      setLastResult(null);
      setPhase("psychic");
      setShowCustomBuilder(false);
      setCustomError(null);
      showNotice(`Custom spectrum loaded: ${customPair.left} ↔ ${customPair.right}`);
    },
    [showNotice],
  );

  const handleSubmitCustomPair = useCallback(
    (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      const created = createCustomSpectrumPair(customLeft, customRight, customSeqRef.current);
      if (!created) {
        setCustomError("Enter two different opposite labels (at least 2 characters each).");
        return;
      }
      customSeqRef.current += 1;
      setCustomPairs((prev) => [created, ...prev].slice(0, 8));
      setCustomLeft("");
      setCustomRight("");
      applyCustomSpectrum(created);
    },
    [applyCustomSpectrum, customLeft, customRight],
  );

  const handleResetMatch = useCallback(
    (nextMode: WavelengthMode = mode) => {
      setMode(nextMode);
      setRedScore(0);
      setBlueScore(0);
      setCoopScore(0);
      setActiveTeam("red");
      setRoundNumber(1);
      setHistory([]);
      drawFreshCard(category, []);
    },
    [category, drawFreshCard, mode],
  );

  const handlePeekTarget = useCallback(() => {
    setPeeking(true);
  }, []);

  const handleHideAndGiveClue = useCallback(() => {
    setPeeking(false);
    setGuess(50);
    setPhase("guess");
  }, []);

  const handleLockGuess = useCallback(() => {
    const scored = scoreWavelengthGuess(guess, target);
    setLastResult(scored);
    setRevealAnimKey((k) => k + 1);
    setPhase("reveal");
    playScoreChime(scored.points, muted);

    if (mode === "teams") {
      if (activeTeam === "red") {
        setRedScore((s) => s + scored.points);
      } else {
        setBlueScore((s) => s + scored.points);
      }
    } else {
      setCoopScore((s) => s + scored.points);
    }

    setHistory((prev) =>
      [
        {
          round: roundNumber,
          teamLabel: activeTeamLabel,
          pair,
          clue: clue.trim(),
          target,
          guess,
          result: scored,
        },
        ...prev,
      ].slice(0, 12),
    );

    track("generate_success", {
      generator: "wavelength-game",
      generator_category: pair.category,
      mode,
      points: scored.points,
    });
    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event(NEXT_GENERATOR_RESULT_EVENT));
    }
  }, [activeTeam, activeTeamLabel, clue, guess, mode, muted, pair, roundNumber, target]);

  const handleNextRound = useCallback(() => {
    if (mode === "teams") {
      setActiveTeam((t) => (t === "red" ? "blue" : "red"));
    }
    setRoundNumber((r) => r + 1);
    drawFreshCard(category, usedIds);
  }, [category, drawFreshCard, mode, usedIds]);

  // Pointer drag interaction directly on SVG dial during guessing phase
  const updateGuessFromClientPoint = useCallback((clientX: number, clientY: number) => {
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const svgX = ((clientX - rect.left) / rect.width) * SVG_W;
    const svgY = ((clientY - rect.top) / rect.height) * SVG_H;
    setGuess(pointerCoordsToDialValue(svgX, svgY, CX, CY));
  }, []);

  const handleDialPointerDown = useCallback(
    (e: React.PointerEvent<SVGSVGElement>) => {
      if (phase !== "guess") return;
      draggingRef.current = true;
      e.currentTarget.setPointerCapture?.(e.pointerId);
      updateGuessFromClientPoint(e.clientX, e.clientY);
    },
    [phase, updateGuessFromClientPoint],
  );

  const handleDialPointerMove = useCallback(
    (e: React.PointerEvent<SVGSVGElement>) => {
      if (!draggingRef.current || phase !== "guess") return;
      updateGuessFromClientPoint(e.clientX, e.clientY);
    },
    [phase, updateGuessFromClientPoint],
  );

  const handleDialPointerUp = useCallback((e: React.PointerEvent<SVGSVGElement>) => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    try {
      e.currentTarget.releasePointerCapture?.(e.pointerId);
    } catch {
      // Ignore if pointer already released.
    }
  }, []);

  const targetVisible = (phase === "psychic" && peeking) || phase === "reveal";
  const showNeedle = phase === "guess" || phase === "reveal";

  // Precompute SVG paths for target wedges
  const baseTrackPath = useMemo(() => describeDialWedge(CX, CY, INNER_R, OUTER_R, 0, 100), []);
  const grazingPath = useMemo(
    () =>
      describeDialWedge(
        CX,
        CY,
        INNER_R,
        OUTER_R,
        Math.max(0, target - GRAZING_TOLERANCE),
        Math.min(100, target + GRAZING_TOLERANCE),
      ),
    [target],
  );
  const closePath = useMemo(
    () =>
      describeDialWedge(
        CX,
        CY,
        INNER_R,
        OUTER_R,
        Math.max(0, target - CLOSE_TOLERANCE),
        Math.min(100, target + CLOSE_TOLERANCE),
      ),
    [target],
  );
  const bullseyePath = useMemo(
    () =>
      describeDialWedge(
        CX,
        CY,
        INNER_R,
        OUTER_R,
        Math.max(0, target - BULLSEYE_TOLERANCE),
        Math.min(100, target + BULLSEYE_TOLERANCE),
      ),
    [target],
  );

  const zoneLabels = useMemo(() => {
    const entries = [
      { text: "4", val: target, fill: "#0f172a" },
      { text: "3", val: target - 7, fill: "#0f172a" },
      { text: "3", val: target + 7, fill: "#0f172a" },
      { text: "2", val: target - 13, fill: "#0f172a" },
      { text: "2", val: target + 13, fill: "#0f172a" },
    ];
    return entries
      .filter((e) => e.val >= 2 && e.val <= 98)
      .map((e) => ({
        ...e,
        pos: polarToCartesian(CX, CY, LABEL_R, dialValueToAngleDeg(e.val)),
      }));
  }, [target]);

  const needleTip = useMemo(
    () => polarToCartesian(CX, CY, OUTER_R + 6, dialValueToAngleDeg(guess)),
    [guess],
  );

  const targetMarkerPos = useMemo(
    () => polarToCartesian(CX, CY, OUTER_R + 1, dialValueToAngleDeg(target)),
    [target],
  );

  const ticks = useMemo(() => {
    return Array.from({ length: 21 }, (_, idx) => {
      const val = idx * 5;
      const major = val % 25 === 0;
      const angle = dialValueToAngleDeg(val);
      const p1 = polarToCartesian(CX, CY, OUTER_R + 2, angle);
      const p2 = polarToCartesian(CX, CY, OUTER_R + (major ? 10 : 6), angle);
      return { val, major, p1, p2 };
    });
  }, []);

  return (
    <section className="max-w-4xl mx-auto px-4 sm:px-6 pb-8" data-wavelength-app>
      <div className="glass-card p-4 sm:p-8 space-y-5">
        {/* Top Mode & Scoreboard Strip */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              data-testid="wavelength-mode-teams"
              onClick={() => mode !== "teams" && handleResetMatch("teams")}
              className={`rounded-full border px-3 py-1 text-xs font-bold transition cursor-pointer ${
                mode === "teams"
                  ? "border-[var(--neon-cyan)] bg-[var(--neon-cyan)]/15 text-[var(--neon-cyan)]"
                  : "border-white/15 bg-white/5 text-[var(--text-secondary)] hover:border-white/30"
              }`}
            >
              ⚔️ 2 Teams
            </button>
            <button
              type="button"
              data-testid="wavelength-mode-coop"
              onClick={() => mode !== "coop" && handleResetMatch("coop")}
              className={`rounded-full border px-3 py-1 text-xs font-bold transition cursor-pointer ${
                mode === "coop"
                  ? "border-[var(--neon-cyan)] bg-[var(--neon-cyan)]/15 text-[var(--neon-cyan)]"
                  : "border-white/15 bg-white/5 text-[var(--text-secondary)] hover:border-white/30"
              }`}
            >
              🤝 Co-op High Score
            </button>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowSettings((s) => !s)}
              className="rounded-lg border border-white/15 bg-white/5 px-3 py-1 text-xs font-semibold text-[var(--text-secondary)] hover:border-white/30 transition cursor-pointer"
            >
              ⚙️ {showSettings ? "Hide Settings" : "Teams & Goal"}
            </button>
            <button
              type="button"
              onClick={() => setMuted((m) => !m)}
              aria-label={muted ? "Unmute sound effects" : "Mute sound effects"}
              className="rounded-lg border border-white/15 bg-white/5 px-2.5 py-1 text-xs text-[var(--text-secondary)] hover:border-white/30 transition cursor-pointer"
            >
              {muted ? "🔇" : "🔊"}
            </button>
          </div>
        </div>

        {/* Optional Match Settings Drawer */}
        {showSettings && (
          <div className="rounded-xl border border-white/10 bg-[var(--bg-secondary)] p-4 space-y-3">
            {mode === "teams" && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-rose-300 mb-1">
                    Red Team Name
                  </label>
                  <input
                    type="text"
                    value={redName}
                    maxLength={22}
                    onChange={(e) => setRedName(e.target.value)}
                    className="w-full rounded-lg border border-rose-400/30 bg-black/25 px-3 py-1.5 text-sm text-[var(--text-primary)] focus:border-rose-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-sky-300 mb-1">
                    Blue Team Name
                  </label>
                  <input
                    type="text"
                    value={blueName}
                    maxLength={22}
                    onChange={(e) => setBlueName(e.target.value)}
                    className="w-full rounded-lg border border-sky-400/30 bg-black/25 px-3 py-1.5 text-sm text-[var(--text-primary)] focus:border-sky-400 focus:outline-none"
                  />
                </div>
                <div>
                  <span className="block text-xs font-semibold text-[var(--text-muted)] mb-1">
                    Winning Score Target
                  </span>
                  <div className="grid grid-cols-4 gap-1.5">
                    {TARGET_SCORE_OPTIONS.map((pts) => (
                      <button
                        key={pts}
                        type="button"
                        onClick={() => setTargetScore(pts)}
                        className={`rounded-lg border py-1.5 text-xs font-bold transition cursor-pointer ${
                          targetScore === pts
                            ? "border-[var(--neon-cyan)] bg-[var(--neon-cyan)]/15 text-[var(--neon-cyan)]"
                            : "border-white/10 bg-white/5 text-[var(--text-secondary)]"
                        }`}
                      >
                        {pts}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <span className="text-xs text-[var(--text-muted)]">
                Match resets scores to 0 and shuffles a fresh spectrum deck.
              </span>
              <button
                type="button"
                onClick={() => handleResetMatch(mode)}
                className="rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-[var(--text-secondary)] hover:border-white/30 transition cursor-pointer"
              >
                🔄 Reset Match
              </button>
            </div>
          </div>
        )}

        {/* Scoreboard Bar */}
        {mode === "teams" ? (
          <div className="grid grid-cols-2 gap-3" data-testid="wavelength-scoreboard">
            <div
              className={`rounded-xl border p-3 sm:p-4 transition ${
                activeTeam === "red"
                  ? "border-rose-400/70 bg-rose-500/15 shadow-sm"
                  : "border-white/10 bg-[var(--bg-secondary)]"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs sm:text-sm font-bold text-rose-300 truncate">
                  🔴 {redName.trim() || "Team Red"}
                </span>
                {activeTeam === "red" && (
                  <span className="shrink-0 rounded-full bg-rose-400/20 px-2 py-0.5 text-[10px] font-bold uppercase text-rose-200">
                    Active
                  </span>
                )}
              </div>
              <p
                className="mt-1 text-2xl sm:text-3xl font-extrabold text-[var(--text-primary)] tabular-nums flex items-baseline gap-2"
                data-testid="wavelength-red-score"
              >
                <span>
                  {redScore}{" "}
                  <span className="text-xs font-medium text-[var(--text-muted)]">/ {targetScore}</span>
                </span>
                {phase === "reveal" && activeTeam === "red" && lastResult && lastResult.points > 0 && (
                  <span
                    key={`red-delta-${revealAnimKey}`}
                    className="wl-score-burst rounded-full bg-amber-400/20 border border-amber-300/50 px-2 py-0.5 text-xs font-extrabold text-amber-200"
                  >
                    +{lastResult.points}
                  </span>
                )}
              </p>
            </div>

            <div
              className={`rounded-xl border p-3 sm:p-4 transition ${
                activeTeam === "blue"
                  ? "border-sky-400/70 bg-sky-500/15 shadow-sm"
                  : "border-white/10 bg-[var(--bg-secondary)]"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs sm:text-sm font-bold text-sky-300 truncate">
                  🔵 {blueName.trim() || "Team Blue"}
                </span>
                {activeTeam === "blue" && (
                  <span className="shrink-0 rounded-full bg-sky-400/20 px-2 py-0.5 text-[10px] font-bold uppercase text-sky-200">
                    Active
                  </span>
                )}
              </div>
              <p
                className="mt-1 text-2xl sm:text-3xl font-extrabold text-[var(--text-primary)] tabular-nums flex items-baseline gap-2"
                data-testid="wavelength-blue-score"
              >
                <span>
                  {blueScore}{" "}
                  <span className="text-xs font-medium text-[var(--text-muted)]">/ {targetScore}</span>
                </span>
                {phase === "reveal" && activeTeam === "blue" && lastResult && lastResult.points > 0 && (
                  <span
                    key={`blue-delta-${revealAnimKey}`}
                    className="wl-score-burst rounded-full bg-amber-400/20 border border-amber-300/50 px-2 py-0.5 text-xs font-extrabold text-amber-200"
                  >
                    +{lastResult.points}
                  </span>
                )}
              </p>
            </div>
          </div>
        ) : (
          <div
            className="grid grid-cols-2 gap-3"
            data-testid="wavelength-coop-scoreboard"
          >
            <div className="rounded-xl border border-[var(--neon-cyan)]/40 bg-[var(--bg-secondary)] p-3.5 text-center">
              <p className="text-xs text-[var(--text-muted)]">Co-op Score</p>
              <p
                className="text-3xl font-extrabold text-[var(--neon-cyan)] tabular-nums inline-flex items-baseline justify-center gap-2"
                data-testid="wavelength-coop-score"
              >
                <span>{coopScore}</span>
                {phase === "reveal" && lastResult && lastResult.points > 0 && (
                  <span
                    key={`coop-delta-${revealAnimKey}`}
                    className="wl-score-burst rounded-full bg-amber-400/20 border border-amber-300/50 px-2 py-0.5 text-xs font-extrabold text-amber-200"
                  >
                    +{lastResult.points}
                  </span>
                )}
              </p>
            </div>
            <div className="rounded-xl border border-white/10 bg-[var(--bg-secondary)] p-3.5 text-center">
              <p className="text-xs text-[var(--text-muted)]">Round</p>
              <p className="text-3xl font-extrabold text-[var(--text-primary)] tabular-nums">
                #{roundNumber}
              </p>
            </div>
          </div>
        )}

        {/* Category Filter Pills */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => handleCategoryChange("all")}
            className={`rounded-full border px-3 py-1 text-xs font-semibold transition cursor-pointer ${
              category === "all"
                ? "border-[var(--neon-cyan)] bg-[var(--neon-cyan)]/15 text-[var(--neon-cyan)]"
                : "border-white/10 bg-white/5 text-[var(--text-secondary)] hover:border-white/25"
            }`}
          >
            ✨ All ({WAVELENGTH_SPECTRUMS.length})
          </button>
          {WAVELENGTH_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => handleCategoryChange(cat.id)}
              className={`rounded-full border px-3 py-1 text-xs font-semibold transition cursor-pointer ${
                category === cat.id && pair.category !== "custom"
                  ? "border-[var(--neon-cyan)] bg-[var(--neon-cyan)]/15 text-[var(--neon-cyan)]"
                  : "border-white/10 bg-white/5 text-[var(--text-secondary)] hover:border-white/25"
              }`}
            >
              {cat.emoji} {cat.label}
            </button>
          ))}
          <button
            type="button"
            data-testid="wavelength-custom-toggle-btn"
            aria-expanded={showCustomBuilder}
            onClick={() => {
              setShowCustomBuilder((open) => !open);
              setCustomError(null);
            }}
            className={`rounded-full border px-3 py-1 text-xs font-semibold transition cursor-pointer ${
              showCustomBuilder || pair.category === "custom"
                ? "border-[var(--neon-pink)] bg-[var(--neon-pink)]/15 text-[var(--neon-pink)]"
                : "border-white/15 bg-white/5 text-[var(--text-secondary)] hover:border-white/30"
            }`}
          >
            ✏️ Custom Pair{customPairs.length > 0 ? ` (${customPairs.length})` : ""}
          </button>
        </div>

        {/* Inline Custom Spectrum Pair Drawer */}
        {showCustomBuilder && (
          <form
            onSubmit={handleSubmitCustomPair}
            data-testid="wavelength-custom-form"
            className="rounded-xl border border-[var(--neon-pink)]/35 bg-[var(--bg-secondary)] p-4 space-y-3"
          >
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-bold uppercase tracking-wider text-[var(--neon-pink)]">
                ✏️ Create Custom Opposite Spectrum
              </p>
              <button
                type="button"
                onClick={() => setShowCustomBuilder(false)}
                className="text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                Close
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="wl-custom-left"
                  className="block text-xs font-semibold text-sky-300 mb-1"
                >
                  Left Pole (0)
                </label>
                <input
                  id="wl-custom-left"
                  type="text"
                  value={customLeft}
                  maxLength={MAX_CUSTOM_POLE_LENGTH}
                  onChange={(e) => {
                    setCustomLeft(e.target.value);
                    if (customError) setCustomError(null);
                  }}
                  placeholder="e.g. Worst White Elephant Gift"
                  data-testid="wavelength-custom-left-input"
                  className="w-full rounded-lg border border-sky-400/30 bg-black/25 px-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-sky-400 focus:outline-none"
                />
              </div>
              <div>
                <label
                  htmlFor="wl-custom-right"
                  className="block text-xs font-semibold text-amber-300 mb-1"
                >
                  Right Pole (100)
                </label>
                <input
                  id="wl-custom-right"
                  type="text"
                  value={customRight}
                  maxLength={MAX_CUSTOM_POLE_LENGTH}
                  onChange={(e) => {
                    setCustomRight(e.target.value);
                    if (customError) setCustomError(null);
                  }}
                  placeholder="e.g. Everyone Fights Over It"
                  data-testid="wavelength-custom-right-input"
                  className="w-full rounded-lg border border-amber-400/30 bg-black/25 px-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-amber-400 focus:outline-none"
                />
              </div>
            </div>
            {customError && (
              <p className="text-xs font-medium text-rose-300" role="alert">
                {customError}
              </p>
            )}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs text-[var(--text-muted)]">
                Starts a fresh Psychic round with a random hidden target.
              </span>
              <button
                type="submit"
                data-testid="wavelength-custom-apply-btn"
                className="rounded-lg bg-gradient-to-r from-[var(--neon-pink)] to-amber-400 px-4 py-2 text-xs sm:text-sm font-extrabold text-slate-950 hover:brightness-110 transition cursor-pointer"
              >
                ✨ Use Custom Spectrum
              </button>
            </div>
            {customPairs.length > 0 && (
              <div className="pt-2 border-t border-white/10 space-y-1.5">
                <p className="text-[11px] font-semibold text-[var(--text-muted)]">
                  Your Custom Pairs (click to load):
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {customPairs.map((cp) => (
                    <button
                      key={cp.id}
                      type="button"
                      onClick={() => applyCustomSpectrum(cp)}
                      className="rounded-full border border-white/15 bg-white/5 px-2.5 py-1 text-xs text-[var(--text-secondary)] hover:border-[var(--neon-pink)]/50 hover:text-[var(--text-primary)] transition cursor-pointer"
                    >
                      {cp.left} ↔ {cp.right}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </form>
        )}

        {notice && (
          <div
            role="status"
            className="rounded-xl border border-[var(--neon-cyan)]/40 bg-[rgba(0,229,255,0.08)] px-4 py-2 text-xs sm:text-sm text-[var(--neon-cyan)] font-medium"
          >
            {notice}
          </div>
        )}

        {/* Phase Header */}
        <div className="text-center space-y-1">
          <p className="text-xs uppercase tracking-widest font-bold text-[var(--neon-cyan)]">
            {phase === "psychic" && `Phase 1 · ${activeTeamLabel} — Psychic Peek`}
            {phase === "guess" && `Phase 2 · ${activeTeamLabel} — Steer the Dial`}
            {phase === "reveal" && `Phase 3 · Reveal & Score`}
          </p>
          {clue.trim() && phase !== "psychic" && (
            <p className="inline-block rounded-full border border-amber-400/40 bg-amber-400/10 px-4 py-1 text-sm font-bold text-amber-200">
              Psychic&apos;s Clue: &ldquo;{clue.trim()}&rdquo;
            </p>
          )}
        </div>

        {/* Semicircle SVG Spectrum Dial */}
        <div className="rounded-2xl border border-white/10 bg-[#0b1020] p-3 sm:p-5 space-y-3">
          <svg
            ref={svgRef}
            viewBox={`0 0 ${SVG_W} ${SVG_H}`}
            className={`w-full max-w-lg mx-auto block select-none touch-none ${
              phase === "guess" ? "cursor-grab active:cursor-grabbing" : ""
            }`}
            role="img"
            aria-label={`Wavelength spectrum dial between ${pair.left} and ${pair.right}`}
            data-testid="wavelength-dial-svg"
            onPointerDown={handleDialPointerDown}
            onPointerMove={handleDialPointerMove}
            onPointerUp={handleDialPointerUp}
            onPointerCancel={handleDialPointerUp}
          >
            <defs>
              <linearGradient id="wlShutterGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#1e293b" />
                <stop offset="50%" stopColor="#0f172a" />
                <stop offset="100%" stopColor="#1e1b4b" />
              </linearGradient>
              <filter id="wlNeedleGlow" x="-30%" y="-30%" width="160%" height="160%">
                <feDropShadow dx="0" dy="0" stdDeviation="3" floodColor="#ff2e97" floodOpacity="0.65" />
              </filter>
            </defs>

            {/* Outer degree ticks */}
            {ticks.map((t) => (
              <line
                key={t.val}
                x1={t.p1.x}
                y1={t.p1.y}
                x2={t.p2.x}
                y2={t.p2.y}
                stroke={t.major ? "rgba(255,255,255,0.45)" : "rgba(255,255,255,0.18)"}
                strokeWidth={t.major ? 2 : 1}
              />
            ))}

            {/* Base dial arc */}
            <path
              d={baseTrackPath}
              fill="#131c33"
              stroke="rgba(255,255,255,0.14)"
              strokeWidth="1.5"
            />

            {/* Colored Target Zone Wedges (revealed during Peek & Reveal) */}
            <g
              className="transition-opacity duration-500"
              style={{ opacity: targetVisible ? 1 : 0 }}
              data-testid="wavelength-target-zones"
              data-visible={targetVisible ? "true" : "false"}
            >
              <path
                d={grazingPath}
                fill="#38bdf8"
                stroke={
                  phase === "reveal" && lastResult?.band === "grazing" ? "#ffffff" : "none"
                }
                strokeWidth={phase === "reveal" && lastResult?.band === "grazing" ? 2.5 : 0}
              />
              <path
                d={closePath}
                fill="#fb923c"
                stroke={phase === "reveal" && lastResult?.band === "close" ? "#ffffff" : "none"}
                strokeWidth={phase === "reveal" && lastResult?.band === "close" ? 2.5 : 0}
              />
              <path
                d={bullseyePath}
                fill="#facc15"
                stroke={
                  phase === "reveal" && lastResult?.band === "bullseye" ? "#ffffff" : "none"
                }
                strokeWidth={phase === "reveal" && lastResult?.band === "bullseye" ? 3 : 0}
              />

              {zoneLabels.map((lbl, idx) => (
                <text
                  key={idx}
                  x={lbl.pos.x}
                  y={lbl.pos.y}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill={lbl.fill}
                  fontSize="13"
                  fontWeight="800"
                >
                  {lbl.text}
                </text>
              ))}

              {/* Target center marker diamond on outer rim during reveal */}
              {phase === "reveal" && (
                <circle
                  cx={targetMarkerPos.x}
                  cy={targetMarkerPos.y}
                  r="5.5"
                  fill="#facc15"
                  stroke="#0f172a"
                  strokeWidth="2"
                />
              )}
            </g>

            {/* Privacy Shutter Overlay when Target is Hidden */}
            <g
              className="transition-opacity duration-500 pointer-events-none"
              style={{ opacity: targetVisible ? 0 : 1 }}
            >
              <path
                d={baseTrackPath}
                fill="url(#wlShutterGrad)"
                stroke="rgba(0,229,255,0.28)"
                strokeWidth="1.5"
              />
              <path
                d={`M ${CX - 110} ${CY} A 110 110 0 0 1 ${CX + 110} ${CY}`}
                fill="none"
                stroke="rgba(255,255,255,0.08)"
                strokeDasharray="4 6"
                strokeWidth="1.5"
              />
              <text
                x={CX}
                y={CY - 78}
                textAnchor="middle"
                fill="rgba(226,232,240,0.85)"
                fontSize="12"
                fontWeight="700"
                letterSpacing="1.8"
              >
                {phase === "psychic" ? "TARGET HIDDEN" : "DRAG DIAL TO GUESS"}
              </text>
              <text
                x={CX}
                y={CY - 58}
                textAnchor="middle"
                fill="rgba(148,163,184,0.8)"
                fontSize="10.5"
              >
                {phase === "psychic"
                  ? "Psychic peeks privately below"
                  : "Touch arc or drag slider below"}
              </text>
            </g>

            {/* Guess Needle (visible during Guess & Reveal phases) */}
            {showNeedle && (
              <g filter="url(#wlNeedleGlow)" data-testid="wavelength-needle">
                <line
                  x1={CX}
                  y1={CY}
                  x2={needleTip.x}
                  y2={needleTip.y}
                  stroke="#ff2e97"
                  strokeWidth="4.5"
                  strokeLinecap="round"
                />
                <circle
                  cx={needleTip.x}
                  cy={needleTip.y}
                  r="6"
                  fill="#ffffff"
                  stroke="#ff2e97"
                  strokeWidth="2.5"
                />
              </g>
            )}

            {/* Center hub */}
            <circle
              cx={CX}
              cy={CY}
              r="20"
              fill="#0f172a"
              stroke={showNeedle ? "#ff2e97" : "rgba(0,229,255,0.5)"}
              strokeWidth="3"
            />
            <text
              x={CX}
              y={CY + 1}
              textAnchor="middle"
              dominantBaseline="central"
              fill="#f8fafc"
              fontSize="11"
              fontWeight="800"
            >
              {showNeedle ? guess : targetVisible ? target : "??"}
            </text>

            {/* Horizon baseline */}
            <line
              x1={CX - OUTER_R - 14}
              y1={CY}
              x2={CX + OUTER_R + 14}
              y2={CY}
              stroke="rgba(255,255,255,0.22)"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>

          {/* Left ↔ Right Spectrum Opposites Card */}
          <div className="space-y-2" data-testid="wavelength-spectrum-card">
            {pair.category === "custom" && (
              <div className="text-center">
                <span className="inline-block rounded-full border border-[var(--neon-pink)]/45 bg-[var(--neon-pink)]/15 px-3 py-0.5 text-[11px] font-bold text-[var(--neon-pink)]">
                  ✏️ Custom Spectrum Pair
                </span>
              </div>
            )}
            <div className="grid grid-cols-2 gap-2.5 sm:gap-4">
              <div className="rounded-xl border border-sky-400/35 bg-sky-500/10 px-3 py-3 text-left">
                <p className="text-[10px] uppercase tracking-wider font-bold text-sky-300">
                  ← Left Pole (0)
                </p>
                <p className="mt-0.5 text-sm sm:text-lg font-extrabold text-[var(--text-primary)] leading-snug">
                  {pair.left}
                </p>
              </div>
              <div className="rounded-xl border border-amber-400/35 bg-amber-500/10 px-3 py-3 text-right">
                <p className="text-[10px] uppercase tracking-wider font-bold text-amber-300">
                  Right Pole (100) →
                </p>
                <p className="mt-0.5 text-sm sm:text-lg font-extrabold text-[var(--text-primary)] leading-snug">
                  {pair.right}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* PHASE 1 CONTROLS: PSYCHIC PEEK */}
        {phase === "psychic" && (
          <div className="space-y-3" data-testid="wavelength-psychic-controls">
            {!peeking ? (
              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  type="button"
                  data-testid="wavelength-peek-btn"
                  onClick={handlePeekTarget}
                  className="flex-1 rounded-xl bg-gradient-to-r from-[var(--neon-cyan)] to-sky-400 px-6 py-4 text-base font-extrabold text-slate-950 shadow-lg hover:brightness-110 transition cursor-pointer"
                >
                  👁️ Peek Target Zone (Psychic Only)
                </button>
                <button
                  type="button"
                  data-testid="wavelength-swap-btn"
                  onClick={handleSwapCard}
                  className="rounded-xl border border-white/15 bg-white/5 px-5 py-4 text-sm font-semibold text-[var(--text-secondary)] hover:border-white/30 transition cursor-pointer"
                >
                  🔀 Swap Spectrum
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="rounded-xl border border-amber-400/35 bg-amber-500/10 px-4 py-3 text-xs sm:text-sm text-amber-100">
                  <strong>Target Position: {target} / 100.</strong> Think of a single concept,
                  person, or thing that lands right inside the gold <strong>4-point</strong> center
                  between <em>{pair.left}</em> and <em>{pair.right}</em>.
                </div>
                <input
                  type="text"
                  value={clue}
                  onChange={(e) => setClue(e.target.value.slice(0, 60))}
                  placeholder="Optional: type your clue to display on screen..."
                  aria-label="Psychic clue"
                  data-testid="wavelength-clue-input"
                  className="w-full rounded-xl border border-white/15 bg-[var(--bg-secondary)] px-4 py-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--neon-cyan)] focus:outline-none"
                />
                <button
                  type="button"
                  data-testid="wavelength-hide-btn"
                  onClick={handleHideAndGiveClue}
                  className="w-full rounded-xl bg-gradient-to-r from-[var(--neon-pink)] to-amber-400 px-6 py-4 text-base font-extrabold text-slate-950 shadow-lg hover:brightness-110 transition cursor-pointer"
                >
                  🔒 Hide Target &amp; Give Clue
                </button>
              </div>
            )}
          </div>
        )}

        {/* PHASE 2 CONTROLS: TEAM DIAL GUESS */}
        {phase === "guess" && (
          <div className="space-y-4" data-testid="wavelength-guess-controls">
            <div className="rounded-xl border border-white/10 bg-[var(--bg-secondary)] p-4 space-y-3">
              <div className="flex items-center justify-between text-xs sm:text-sm">
                <span className="font-semibold text-[var(--text-secondary)]">
                  Steer the Dial (Drag arc or slider)
                </span>
                <span
                  className="font-extrabold text-[var(--neon-pink)] tabular-nums"
                  data-testid="wavelength-guess-value"
                >
                  {guess} / 100
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={guess}
                onChange={(e) => setGuess(clampDialValue(Number(e.target.value)))}
                aria-label="Wavelength dial position from 0 to 100"
                data-testid="wavelength-dial-slider"
                className="w-full accent-[var(--neon-pink)] cursor-pointer"
              />
              <div className="grid grid-cols-4 gap-2">
                {([-5, -1, 1, 5] as const).map((delta) => (
                  <button
                    key={delta}
                    type="button"
                    onClick={() => setGuess((g) => clampDialValue(g + delta))}
                    className="rounded-lg border border-white/10 bg-white/5 py-1.5 text-xs font-bold text-[var(--text-secondary)] hover:border-white/30 transition cursor-pointer"
                  >
                    {delta > 0 ? `+${delta}` : delta}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              data-testid="wavelength-lock-btn"
              onClick={handleLockGuess}
              className="w-full rounded-xl bg-gradient-to-r from-[var(--neon-cyan)] to-[var(--neon-pink)] px-6 py-4 text-base sm:text-lg font-extrabold text-slate-950 shadow-lg hover:brightness-110 transition cursor-pointer"
            >
              🎯 Lock Guess &amp; Reveal Target
            </button>
          </div>
        )}

        {/* PHASE 3 CONTROLS: REVEAL & SCORE */}
        {phase === "reveal" && lastResult && (
          <div
            key={`reveal-panel-${revealAnimKey}`}
            className="space-y-4 text-center wl-reveal-pop"
            data-testid="wavelength-reveal-panel"
          >
            <div
              className={`rounded-2xl border p-5 space-y-2.5 ${
                lastResult.points === 4
                  ? "border-amber-400/70 bg-amber-400/15 wl-bullseye-pulse"
                  : lastResult.points === 3
                    ? "border-orange-400/60 bg-orange-400/12 wl-bullseye-pulse"
                    : lastResult.points === 2
                      ? "border-sky-400/55 bg-sky-400/12"
                      : "border-white/15 bg-[var(--bg-secondary)]"
              }`}
            >
              <div className="flex justify-center">
                <span
                  key={`score-burst-${revealAnimKey}`}
                  data-testid="wavelength-score-burst"
                  className={`wl-score-burst inline-flex items-center gap-1.5 rounded-full border px-4 py-1 text-xs sm:text-sm font-extrabold uppercase tracking-wider tabular-nums ${
                    lastResult.points === 4
                      ? "border-amber-300/70 bg-amber-400/25 text-amber-100"
                      : lastResult.points === 3
                        ? "border-orange-300/70 bg-orange-400/25 text-orange-100"
                        : lastResult.points === 2
                          ? "border-sky-300/70 bg-sky-400/25 text-sky-100"
                          : "border-white/20 bg-white/10 text-[var(--text-secondary)]"
                  }`}
                >
                  {lastResult.points > 0 ? `+${lastResult.points} PTS` : "0 PTS"} ·{" "}
                  {lastResult.label}
                </span>
              </div>
              <p
                className="text-2xl sm:text-3xl font-extrabold text-[var(--text-primary)]"
                style={{ fontFamily: "var(--font-display)" }}
                data-testid="wavelength-score-result"
              >
                {lastResult.points === 4 && "🎯 +4 pts — Bullseye!"}
                {lastResult.points === 3 && "🔥 +3 pts — Close!"}
                {lastResult.points === 2 && "✨ +2 pts — Grazing!"}
                {lastResult.points === 0 && "😅 0 pts — Miss"}
              </p>
              <p className="text-xs sm:text-sm text-[var(--text-secondary)] tabular-nums">
                Target <strong className="text-[var(--text-primary)]">{target}</strong> · Your Guess{" "}
                <strong className="text-[var(--text-primary)]">{guess}</strong> · Off by{" "}
                <strong className="text-[var(--text-primary)]">{lastResult.distance}</strong>
              </p>
            </div>

            {matchWinner ? (
              <div className="rounded-2xl border border-emerald-400/50 bg-emerald-500/15 p-5 space-y-3">
                <p
                  className="text-xl sm:text-2xl font-extrabold text-emerald-200"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  🏆 {matchWinner} Wins the Match!
                </p>
                <button
                  type="button"
                  onClick={() => handleResetMatch("teams")}
                  className="w-full sm:w-auto rounded-xl bg-emerald-400 px-6 py-3.5 text-sm font-extrabold text-slate-950 hover:brightness-110 transition cursor-pointer"
                >
                  🔄 Play New Match
                </button>
              </div>
            ) : (
              <button
                type="button"
                data-testid="wavelength-next-round-btn"
                onClick={handleNextRound}
                className="w-full rounded-xl bg-gradient-to-r from-[var(--neon-cyan)] to-[var(--neon-pink)] px-6 py-4 text-base font-extrabold text-slate-950 shadow-lg hover:brightness-110 transition cursor-pointer"
              >
                ➡️ Next Round {mode === "teams" ? "(Switch Team)" : ""}
              </button>
            )}
          </div>
        )}

        {/* Recent Rounds History */}
        {history.length > 0 && (
          <div className="rounded-xl border border-white/10 bg-[var(--bg-secondary)] p-4 space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
              Recent Rounds ({history.length})
            </p>
            <div className="divide-y divide-white/[0.06] text-xs">
              {history.slice(0, 6).map((item) => (
                <div
                  key={`${item.round}-${item.pair.id}`}
                  className="flex flex-wrap items-center justify-between gap-2 py-2"
                >
                  <div className="min-w-0">
                    <span className="font-semibold text-[var(--text-primary)]">
                      #{item.round} {item.teamLabel}:
                    </span>{" "}
                    <span className="text-[var(--text-secondary)]">
                      {item.pair.left} ↔ {item.pair.right}
                    </span>
                    {item.clue && (
                      <span className="text-[var(--text-muted)]"> · &ldquo;{item.clue}&rdquo;</span>
                    )}
                  </div>
                  <span className="shrink-0 rounded-full bg-white/10 px-2.5 py-0.5 font-bold text-[var(--neon-cyan)] tabular-nums">
                    +{item.result.points} pts (T:{item.target} / G:{item.guess})
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
