"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  LIST_SIZE_OPTIONS,
  NATO_PHONETIC,
  SCATTERGORIES_DECKS,
  TIMER_PRESETS,
  TOTAL_SCATTERGORIES_CATEGORIES,
  type ListSize,
  type ScattergoriesDeckId,
  getDeckById,
} from "@/data/scattergories";
import {
  DEFAULT_TIMER_SECONDS,
  type DieMode,
  buildShareQuery,
  drawCategories,
  formatPlainTextList,
  formatTimer,
  generateSeed,
  getInitialRound,
  getLetterPool,
  isValidDeckId,
  parseDieMode,
  parseLetter,
  parseListSize,
  parseSeed,
  pickReplacementCategory,
  rollDieLetter,
} from "@/lib/scattergories";
import { NEXT_GENERATOR_RESULT_EVENT } from "@/data/nextGenerator";
import { track as trackEvent } from "@/lib/track";

function playTone(freq: number, durationMs: number, type: OscillatorType = "sine", volume = 0.12) {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(volume, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + durationMs / 1000);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + durationMs / 1000);
    window.setTimeout(() => {
      ctx.close().catch(() => {});
    }, durationMs + 80);
  } catch {
    // Web Audio unavailable or blocked by autoplay policy.
  }
}

function playBuzzer() {
  playTone(520, 180, "sawtooth", 0.14);
  window.setTimeout(() => playTone(390, 260, "sawtooth", 0.14), 200);
  window.setTimeout(() => playTone(280, 420, "sawtooth", 0.16), 470);
}

const INITIAL = getInitialRound();

export default function ScattergoriesGenerator() {
  const [deck, setDeck] = useState<ScattergoriesDeckId>(INITIAL.deck);
  const [count, setCount] = useState<ListSize>(INITIAL.count);
  const [die, setDie] = useState<DieMode>(INITIAL.die);
  const [letter, setLetter] = useState<string>(INITIAL.letter);
  const [seed, setSeed] = useState<number>(INITIAL.seed);
  const [categories, setCategories] = useState<string[]>(INITIAL.categories);
  const [usedLetters, setUsedLetters] = useState<string[]>([INITIAL.letter]);
  const [rolling, setRolling] = useState(false);

  // Timer state
  const [durationSec, setDurationSec] = useState<number>(DEFAULT_TIMER_SECONDS);
  const [remainingSec, setRemainingSec] = useState<number>(DEFAULT_TIMER_SECONDS);
  const [running, setRunning] = useState(false);
  const [soundOn, setSoundOn] = useState(true);
  const [timeUp, setTimeUp] = useState(false);

  // Playable answer sheet mode
  const [answerMode, setAnswerMode] = useState(false);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [crossed, setCrossed] = useState<Record<number, boolean>>({});

  // Feedback toast
  const [feedback, setFeedback] = useState<string | null>(null);
  const feedbackTimerRef = useRef<number | null>(null);
  const rollIntervalRef = useRef<number | null>(null);

  const showFeedback = useCallback((msg: string) => {
    setFeedback(msg);
    if (feedbackTimerRef.current) window.clearTimeout(feedbackTimerRef.current);
    feedbackTimerRef.current = window.setTimeout(() => setFeedback(null), 2400);
  }, []);

  // Hydrate from URL query params on mount if present (shared round link)
  useEffect(() => {
    const sp = new URLSearchParams(window.location.search);
    if (!sp.has("deck") && !sp.has("letter") && !sp.has("seed") && !sp.has("count")) return;
    const nextDeck = isValidDeckId(sp.get("deck")) ? (sp.get("deck") as ScattergoriesDeckId) : INITIAL.deck;
    const nextCount = parseListSize(sp.get("count"));
    const nextDie = parseDieMode(sp.get("die"));
    const nextLetter = parseLetter(sp.get("letter"), nextDie);
    const nextSeed = parseSeed(sp.get("seed"));
    const rafId = window.requestAnimationFrame(() => {
      setDeck(nextDeck);
      setCount(nextCount);
      setDie(nextDie);
      setLetter(nextLetter);
      setSeed(nextSeed);
      setCategories(drawCategories(nextDeck, nextCount, nextSeed));
      setUsedLetters([nextLetter]);
    });
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  // Countdown tick
  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setRemainingSec((prev) => {
        if (prev <= 1) {
          setRunning(false);
          setTimeUp(true);
          if (soundOn) playBuzzer();
          return 0;
        }
        const next = prev - 1;
        if (soundOn && next <= 10 && next > 0) {
          playTone(next <= 3 ? 880 : 660, 70, "sine", 0.08);
        }
        return next;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, soundOn]);

  useEffect(() => {
    return () => {
      if (feedbackTimerRef.current) window.clearTimeout(feedbackTimerRef.current);
      if (rollIntervalRef.current) window.clearInterval(rollIntervalRef.current);
    };
  }, []);

  const syncUrl = useCallback(
    (next: { deck: ScattergoriesDeckId; count: ListSize; die: DieMode; letter: string; seed: number }) => {
      try {
        const qs = buildShareQuery(next);
        window.history.replaceState(null, "", `${window.location.pathname}?${qs}`);
      } catch {
        // Ignore history restrictions.
      }
    },
    [],
  );

  const notifyResult = useCallback((action: string, deckId: ScattergoriesDeckId, letterVal: string) => {
    trackEvent("generate_success", {
      tool_type: "scattergories_list_generator",
      generator: "scattergories-list-generator",
      generator_category: deckId,
      reason: action,
    });
    try {
      window.dispatchEvent(new CustomEvent(NEXT_GENERATOR_RESULT_EVENT, { detail: { letter: letterVal, deck: deckId } }));
    } catch {
      // Ignore event dispatch errors.
    }
  }, []);

  const handleRollLetter = useCallback(
    (overrideDie?: DieMode, overrideUsed?: string[]) => {
      const targetDie = overrideDie ?? die;
      const targetUsed = overrideUsed ?? usedLetters;
      const result = rollDieLetter(targetDie, targetUsed);
      const pool = getLetterPool(targetDie);

      if (rollIntervalRef.current) window.clearInterval(rollIntervalRef.current);
      setRolling(true);
      let ticks = 0;
      rollIntervalRef.current = window.setInterval(() => {
        ticks += 1;
        if (ticks < 6) {
          setLetter(pool[Math.floor(Math.random() * pool.length)]);
          return;
        }
        if (rollIntervalRef.current) window.clearInterval(rollIntervalRef.current);
        rollIntervalRef.current = null;
        setLetter(result.letter);
        setUsedLetters(result.usedLetters);
        setRolling(false);
        if (soundOn) playTone(740, 80, "triangle", 0.08);
        syncUrl({ deck, count, die: targetDie, letter: result.letter, seed });
        notifyResult("roll_letter", deck, result.letter);
        if (result.bagReset) {
          showFeedback("All letters used — die bag reset!");
        }
      }, 45);
    },
    [count, deck, die, notifyResult, seed, showFeedback, soundOn, syncUrl, usedLetters],
  );

  const handleNewList = useCallback(
    (nextDeck: ScattergoriesDeckId = deck, nextCount: ListSize = count) => {
      const nextSeed = generateSeed();
      const nextCategories = drawCategories(nextDeck, nextCount, nextSeed);
      setDeck(nextDeck);
      setCount(nextCount);
      setSeed(nextSeed);
      setCategories(nextCategories);
      setAnswers({});
      setCrossed({});
      syncUrl({ deck: nextDeck, count: nextCount, die, letter, seed: nextSeed });
      notifyResult("new_list", nextDeck, letter);
    },
    [count, deck, die, letter, notifyResult, syncUrl],
  );

  const handleNewRound = useCallback(() => {
    const nextSeed = generateSeed();
    const nextCategories = drawCategories(deck, count, nextSeed);
    setSeed(nextSeed);
    setCategories(nextCategories);
    setAnswers({});
    setCrossed({});
    setRunning(false);
    setTimeUp(false);
    setRemainingSec(durationSec);
    const result = rollDieLetter(die, usedLetters);
    setLetter(result.letter);
    setUsedLetters(result.usedLetters);
    if (soundOn) playTone(740, 80, "triangle", 0.08);
    syncUrl({ deck, count, die, letter: result.letter, seed: nextSeed });
    notifyResult("new_round", deck, result.letter);
    showFeedback(`New round ready — Letter ${result.letter}!`);
  }, [count, deck, die, durationSec, notifyResult, showFeedback, soundOn, syncUrl, usedLetters]);

  const handleSwapRow = useCallback(
    (index: number) => {
      setCategories((prev) => {
        const replacement = pickReplacementCategory(deck, prev);
        const next = [...prev];
        next[index] = replacement;
        return next;
      });
      setAnswers((prev) => {
        const next = { ...prev };
        delete next[index];
        return next;
      });
      setCrossed((prev) => {
        const next = { ...prev };
        delete next[index];
        return next;
      });
    },
    [deck],
  );

  const handleSwitchDie = useCallback(
    (nextDie: DieMode) => {
      if (nextDie === die) return;
      setDie(nextDie);
      const pool = getLetterPool(nextDie);
      const validLetter = pool.includes(letter) ? letter : pool[0];
      const nextUsed = [validLetter];
      setLetter(validLetter);
      setUsedLetters(nextUsed);
      syncUrl({ deck, count, die: nextDie, letter: validLetter, seed });
    },
    [count, deck, die, letter, seed, syncUrl],
  );

  const handleSelectTimer = useCallback((seconds: number) => {
    const clamped = Math.max(15, Math.min(600, seconds));
    setDurationSec(clamped);
    setRemainingSec(clamped);
    setRunning(false);
    setTimeUp(false);
  }, []);

  const handleToggleTimer = useCallback(() => {
    if (remainingSec <= 0) {
      setRemainingSec(durationSec);
      setTimeUp(false);
      setRunning(true);
      return;
    }
    setTimeUp(false);
    setRunning((prev) => !prev);
  }, [durationSec, remainingSec]);

  const handleResetTimer = useCallback(() => {
    setRunning(false);
    setTimeUp(false);
    setRemainingSec(durationSec);
  }, [durationSec]);

  const deckMeta = useMemo(() => getDeckById(deck), [deck]);
  const deckLabel = deck === "all" ? "All Decks Mix" : (deckMeta?.label ?? "Classic Party");

  const handleCopyList = useCallback(async () => {
    const text = formatPlainTextList({
      deckLabel,
      letter,
      categories,
      timerSeconds: durationSec,
    });
    try {
      await navigator.clipboard.writeText(text);
      trackEvent("copy_result", { tool_type: "scattergories_list_generator", generator: "scattergories-list-generator" });
      showFeedback("List copied to clipboard!");
    } catch {
      showFeedback("Copy failed — select and copy manually.");
    }
  }, [categories, deckLabel, durationSec, letter, showFeedback]);

  const handleShareLink = useCallback(async () => {
    const qs = buildShareQuery({ deck, count, die, letter, seed });
    const url = `${window.location.origin}/scattergories-list-generator?${qs}`;
    trackEvent("share_result", { tool_type: "scattergories_list_generator", share_method: "link" });
    if (navigator.share) {
      try {
        await navigator.share({
          title: `Scattergories List — Letter ${letter} (${deckLabel})`,
          text: `Play this Scattergories round with letter ${letter} (${count} categories)!`,
          url,
        });
        return;
      } catch {
        // User cancelled or share unsupported; fall back to clipboard.
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      showFeedback("Shareable round link copied!");
    } catch {
      showFeedback("Copy link from your address bar.");
    }
  }, [count, deck, deckLabel, die, letter, seed, showFeedback]);

  const handlePrint = useCallback(() => {
    trackEvent("scattergories_print", { tool_type: "scattergories_list_generator", generator_category: deck });
    window.print();
  }, [deck]);

  const scoreCount = useMemo(() => {
    return categories.reduce((acc, _, idx) => {
      const val = (answers[idx] ?? "").trim();
      if (val.length > 0 && !crossed[idx]) return acc + 1;
      return acc;
    }, 0);
  }, [answers, categories, crossed]);

  const progressPct = durationSec > 0 ? Math.max(0, Math.min(100, (remainingSec / durationSec) * 100)) : 0;
  const diePoolSize = getLetterPool(die).length;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6">
      {/* Main interactive stage (hidden when printing) */}
      <div className="print:hidden space-y-5">
        {/* Top Deck & Size Controls */}
        <div className="glass-card p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Choose a themed deck ({TOTAL_SCATTERGORIES_CATEGORIES} prompts)
            </span>
            <div className="flex items-center gap-1.5" role="group" aria-label="List size">
              <span className="text-xs text-[var(--text-muted)] mr-1">List size:</span>
              {LIST_SIZE_OPTIONS.map((size) => (
                <button
                  key={size}
                  type="button"
                  onClick={() => handleNewList(deck, size)}
                  aria-pressed={count === size}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    count === size
                      ? "bg-[var(--neon-cyan)] text-[#08080f]"
                      : "bg-white/5 text-[var(--text-secondary)] hover:bg-white/10"
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap gap-2" role="group" aria-label="Category decks">
            {SCATTERGORIES_DECKS.map((d) => {
              const active = deck === d.id;
              return (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => handleNewList(d.id, count)}
                  aria-pressed={active}
                  className={`px-3 py-1.5 rounded-xl text-xs sm:text-sm font-medium border transition-colors cursor-pointer ${
                    active
                      ? "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.14)] text-[var(--text-primary)]"
                      : "border-white/10 bg-white/[0.03] text-[var(--text-secondary)] hover:border-white/25 hover:text-[var(--text-primary)]"
                  }`}
                >
                  <span aria-hidden="true" className="mr-1.5">{d.emoji}</span>
                  {d.label}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => handleNewList("all", count)}
              aria-pressed={deck === "all"}
              className={`px-3 py-1.5 rounded-xl text-xs sm:text-sm font-medium border transition-colors cursor-pointer ${
                deck === "all"
                  ? "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.14)] text-[var(--text-primary)]"
                  : "border-white/10 bg-white/[0.03] text-[var(--text-secondary)] hover:border-white/25 hover:text-[var(--text-primary)]"
              }`}
            >
              <span aria-hidden="true" className="mr-1.5">✨</span>
              All Decks Mix
            </button>
          </div>
        </div>

        {/* Two-column Playable Area: Left = 20-Sided Die + Timer, Right = Category List Card */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left Column: Letter Die & Countdown Timer */}
          <div className="lg:col-span-5 space-y-5">
            {/* 20-Sided Letter Die Card */}
            <div className="glass-card p-5 text-center space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-bold uppercase tracking-wider text-[var(--text-primary)]">
                  20-Sided Letter Die
                </h2>
                <div className="inline-flex rounded-lg border border-white/10 bg-black/20 p-0.5 text-xs">
                  <button
                    type="button"
                    onClick={() => handleSwitchDie("20")}
                    aria-pressed={die === "20"}
                    className={`px-2 py-1 rounded-md font-medium transition-colors cursor-pointer ${
                      die === "20" ? "bg-[var(--neon-cyan)] text-[#08080f]" : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    20-Die
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSwitchDie("26")}
                    aria-pressed={die === "26"}
                    className={`px-2 py-1 rounded-md font-medium transition-colors cursor-pointer ${
                      die === "26" ? "bg-[var(--neon-cyan)] text-[#08080f]" : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    All 26
                  </button>
                </div>
              </div>

              {/* Fixed-dimension Die Visual (prevents CLS) */}
              <div className="flex flex-col items-center justify-center py-1">
                <div
                  aria-live="polite"
                  className="relative w-32 h-32 flex items-center justify-center select-none"
                >
                  <svg
                    viewBox="0 0 120 120"
                    className={`absolute inset-0 w-full h-full transition-transform duration-200 ${rolling ? "scale-95 rotate-6" : "scale-100 rotate-0"}`}
                    aria-hidden="true"
                  >
                    <polygon
                      points="60,4 112,32 112,88 60,116 8,88 8,32"
                      fill="rgba(0, 229, 255, 0.08)"
                      stroke="rgba(0, 229, 255, 0.55)"
                      strokeWidth="2.5"
                    />
                    <polygon
                      points="60,14 102,38 102,82 60,106 18,82 18,38"
                      fill="rgba(255, 45, 120, 0.06)"
                      stroke="rgba(255, 255, 255, 0.14)"
                      strokeWidth="1.2"
                    />
                  </svg>
                  <span
                    className="relative z-10 text-6xl font-extrabold text-[var(--text-primary)] leading-none"
                    style={{ fontFamily: "var(--font-display)" }}
                  >
                    {letter}
                  </span>
                </div>
                <p className="text-xs text-[var(--text-muted)] mt-1 h-4">
                  {NATO_PHONETIC[letter] ?? letter} · {usedLetters.length}/{diePoolSize} rolled
                </p>
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => handleRollLetter()}
                  disabled={rolling}
                  className="flex-1 btn-generate !py-3 !px-4 !text-sm"
                >
                  {rolling ? "Rolling..." : "Roll Letter Die"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setUsedLetters([letter]);
                    showFeedback("Used letter history cleared.");
                  }}
                  className="px-3 py-2.5 rounded-xl border border-white/10 bg-white/5 text-xs font-semibold text-[var(--text-secondary)] hover:bg-white/10 cursor-pointer"
                  title="Reset no-repeat letter history"
                >
                  Reset Bag
                </button>
              </div>

              {/* Recent rolled letters */}
              <div className="min-h-7 flex flex-wrap items-center justify-center gap-1 pt-1">
                {usedLetters.slice(-10).map((l, i) => (
                  <span
                    key={`${l}-${i}`}
                    className={`inline-flex items-center justify-center w-6 h-6 rounded-md text-xs font-bold ${
                      i === usedLetters.slice(-10).length - 1
                        ? "bg-[var(--neon-cyan)] text-[#08080f]"
                        : "bg-white/5 text-[var(--text-muted)]"
                    }`}
                  >
                    {l}
                  </span>
                ))}
              </div>
            </div>

            {/* Adjustable Countdown Timer Card */}
            <div className="glass-card p-5 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-bold uppercase tracking-wider text-[var(--text-primary)]">
                  Round Timer
                </h2>
                <button
                  type="button"
                  onClick={() => setSoundOn((s) => !s)}
                  aria-pressed={soundOn}
                  className="px-2.5 py-1 rounded-lg border border-white/10 bg-white/5 text-xs text-[var(--text-secondary)] hover:bg-white/10 cursor-pointer"
                >
                  {soundOn ? "🔊 Buzzer On" : "🔇 Muted"}
                </button>
              </div>

              <div className="text-center">
                <div
                  aria-live="off"
                  className={`text-5xl font-extrabold tabular-nums tracking-tight ${
                    timeUp
                      ? "text-[#ff4d8d]"
                      : remainingSec <= 15 && running
                        ? "text-[#ffb84d]"
                        : "text-[var(--text-primary)]"
                  }`}
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  {formatTimer(remainingSec)}
                </div>
                <p className="text-xs text-[var(--text-muted)] mt-1 h-4">
                  {timeUp ? "Time's up! Pens down & score your answers." : running ? "Round in progress…" : "Ready — pick a duration and press Start"}
                </p>
              </div>

              {/* Progress bar (fixed height, zero CLS) */}
              <div className="h-2 w-full rounded-full bg-white/10 overflow-hidden">
                <div
                  className="h-full rounded-full transition-[width] duration-300"
                  style={{
                    width: `${progressPct}%`,
                    background: timeUp ? "#ff2d78" : remainingSec <= 15 ? "#ffb84d" : "var(--neon-cyan)",
                  }}
                />
              </div>

              {/* Presets & fine-tune */}
              <div className="flex flex-wrap items-center justify-center gap-1.5">
                {TIMER_PRESETS.map((p) => (
                  <button
                    key={p.seconds}
                    type="button"
                    onClick={() => handleSelectTimer(p.seconds)}
                    aria-pressed={durationSec === p.seconds}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                      durationSec === p.seconds
                        ? "bg-[var(--neon-cyan)] text-[#08080f]"
                        : "bg-white/5 text-[var(--text-secondary)] hover:bg-white/10"
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => handleSelectTimer(durationSec - 15)}
                  className="px-2 py-1 rounded-lg bg-white/5 text-xs text-[var(--text-muted)] hover:bg-white/10 hover:text-[var(--text-primary)] cursor-pointer"
                  aria-label="Subtract 15 seconds"
                >
                  −15s
                </button>
                <button
                  type="button"
                  onClick={() => handleSelectTimer(durationSec + 15)}
                  className="px-2 py-1 rounded-lg bg-white/5 text-xs text-[var(--text-muted)] hover:bg-white/10 hover:text-[var(--text-primary)] cursor-pointer"
                  aria-label="Add 15 seconds"
                >
                  +15s
                </button>
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleToggleTimer}
                  className="flex-1 py-2.5 px-4 rounded-xl font-bold text-sm bg-white/10 hover:bg-white/15 text-[var(--text-primary)] border border-white/15 transition-colors cursor-pointer"
                >
                  {running ? "Pause" : remainingSec === 0 ? "Restart Timer" : "Start Timer"}
                </button>
                <button
                  type="button"
                  onClick={handleResetTimer}
                  className="px-4 py-2.5 rounded-xl text-sm font-semibold border border-white/10 bg-white/5 text-[var(--text-secondary)] hover:bg-white/10 cursor-pointer"
                >
                  Reset
                </button>
              </div>
            </div>
          </div>

          {/* Right Column: Category List Card */}
          <div className="lg:col-span-7 glass-card p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
              <div>
                <h2 className="text-lg font-bold text-[var(--text-primary)]" style={{ fontFamily: "var(--font-display)" }}>
                  {deckMeta?.emoji ?? "✨"} {deckLabel} — List #{seed % 999}
                </h2>
                <p className="text-xs text-[var(--text-muted)]">
                  Every answer must start with <strong className="text-[var(--neon-cyan)]">{letter}</strong>
                  {answerMode ? ` · Your score: ${scoreCount}/${categories.length}` : ""}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setAnswerMode((m) => !m)}
                aria-pressed={answerMode}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                  answerMode
                    ? "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.14)] text-[var(--text-primary)]"
                    : "border-white/10 bg-white/5 text-[var(--text-secondary)] hover:bg-white/10"
                }`}
              >
                {answerMode ? "✓ Answer Sheet On" : "✏️ Type Answers"}
              </button>
            </div>

            {/* Category Rows */}
            <ol className="space-y-2">
              {categories.map((cat, idx) => {
                const isCrossed = Boolean(crossed[idx]);
                return (
                  <li
                    key={`${idx}-${cat}`}
                    className="flex flex-col sm:flex-row sm:items-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.025] px-3.5 py-2.5"
                  >
                    <div className="flex items-center gap-2.5 flex-1 min-w-0">
                      <span className="inline-flex items-center justify-center w-6 h-6 rounded-md bg-white/10 text-xs font-bold text-[var(--neon-cyan)] shrink-0">
                        {idx + 1}
                      </span>
                      <span className="text-sm sm:text-[15px] font-medium text-[var(--text-primary)] leading-snug">
                        {cat}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      {answerMode && (
                        <>
                          <input
                            type="text"
                            value={answers[idx] ?? ""}
                            onChange={(e) => setAnswers((prev) => ({ ...prev, [idx]: e.target.value }))}
                            placeholder={`${letter}...`}
                            aria-label={`Answer for ${cat}`}
                            className={`w-40 sm:w-44 rounded-lg border border-white/15 bg-black/30 px-2.5 py-1 text-xs sm:text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--neon-cyan)] ${
                              isCrossed ? "line-through opacity-50" : ""
                            }`}
                          />
                          <button
                            type="button"
                            onClick={() => setCrossed((prev) => ({ ...prev, [idx]: !prev[idx] }))}
                            title={isCrossed ? "Restore answer" : "Cross out duplicate answer"}
                            className="px-2 py-1 rounded-lg border border-white/10 bg-white/5 text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                          >
                            {isCrossed ? "↩" : "✕"}
                          </button>
                        </>
                      )}
                      <button
                        type="button"
                        onClick={() => handleSwapRow(idx)}
                        title="Swap this category"
                        aria-label={`Swap category ${idx + 1}: ${cat}`}
                        className="px-2 py-1 rounded-lg border border-white/10 bg-white/5 text-xs text-[var(--text-muted)] hover:text-[var(--neon-cyan)] hover:border-[var(--neon-cyan)]/40 transition-colors cursor-pointer"
                      >
                        ↻
                      </button>
                    </div>
                  </li>
                );
              })}
            </ol>

            {/* Primary Action Bar */}
            <div className="flex flex-wrap gap-2 pt-2 border-t border-white/10">
              <button
                type="button"
                onClick={handleNewRound}
                className="btn-generate !py-2.5 !px-5 !text-sm"
              >
                New Round (List + Die)
              </button>
              <button
                type="button"
                onClick={() => handleNewList(deck, count)}
                className="px-4 py-2.5 rounded-xl border border-white/15 bg-white/5 hover:bg-white/10 text-sm font-semibold text-[var(--text-primary)] transition-colors cursor-pointer"
              >
                New List
              </button>
              <button
                type="button"
                onClick={handleCopyList}
                className="px-3.5 py-2.5 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
              >
                Copy List
              </button>
              <button
                type="button"
                onClick={handleShareLink}
                className="px-3.5 py-2.5 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
              >
                Share Link
              </button>
              <button
                type="button"
                onClick={handlePrint}
                className="px-3.5 py-2.5 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
              >
                🖨️ Print Sheet
              </button>
            </div>

            {/* Status toast (fixed min-height so it never shifts layout) */}
            <p
              role="status"
              aria-live="polite"
              className="text-xs text-[var(--neon-cyan)] min-h-4"
            >
              {feedback ?? ""}
            </p>
          </div>
        </div>
      </div>

      {/* Print-only clean 3-round Scattergories Sheet */}
      <section data-scattergories-print-sheet className="hidden print:block">
        <div className="sg-print-header">
          <h1>Scattergories List — {deckLabel}</h1>
          <p>
            Letter: <strong>{letter}</strong> · Timer: <strong>{formatTimer(durationSec)}</strong> · List #{seed % 999} · randomtopics.app/scattergories-list-generator
          </p>
        </div>
        <table className="sg-print-table">
          <thead>
            <tr>
              <th style={{ width: "6%" }}>#</th>
              <th style={{ width: "34%" }}>Category</th>
              <th style={{ width: "20%" }}>Round 1 (Letter: {letter})</th>
              <th style={{ width: "20%" }}>Round 2 (Letter: ___)</th>
              <th style={{ width: "20%" }}>Round 3 (Letter: ___)</th>
            </tr>
          </thead>
          <tbody>
            {categories.map((cat, idx) => (
              <tr key={`print-${idx}-${cat}`}>
                <td className="sg-print-num">{idx + 1}</td>
                <td className="sg-print-cat">{cat}</td>
                <td className="sg-print-blank" />
                <td className="sg-print-blank" />
                <td className="sg-print-blank" />
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <td colSpan={2} className="sg-print-total-label">Round Score</td>
              <td className="sg-print-blank" />
              <td className="sg-print-blank" />
              <td className="sg-print-blank" />
            </tr>
          </tfoot>
        </table>
      </section>
    </div>
  );
}
