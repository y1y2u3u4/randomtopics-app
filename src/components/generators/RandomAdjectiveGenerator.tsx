"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ADJECTIVE_CATEGORIES,
  ALL_ADJECTIVES,
  LETTERS_AZ,
  SYLLABLE_OPTIONS,
  drawAdjectives,
  filterAdjectives,
  type AdjectiveCategory,
  type AdjectiveEntry,
  type SyllableBucket,
} from "@/data/randomAdjectives";
import { track } from "@/lib/track";

const CATEGORY_BADGE_CLASS: Record<AdjectiveCategory, string> = {
  Positive: "bg-emerald-500/15 text-emerald-300 border-emerald-400/30",
  Creative: "bg-fuchsia-500/15 text-fuchsia-300 border-fuchsia-400/30",
  Descriptive: "bg-sky-500/15 text-sky-300 border-sky-400/30",
  Personality: "bg-amber-500/15 text-amber-300 border-amber-400/30",
  "Dark-Moody": "bg-violet-500/15 text-violet-300 border-violet-400/30",
};

const INITIAL_PICKS: AdjectiveEntry[] = [
  ALL_ADJECTIVES[3],
  ALL_ADJECTIVES[58],
  ALL_ADJECTIVES[114],
  ALL_ADJECTIVES[165],
  ALL_ADJECTIVES[220],
  ALL_ADJECTIVES[37],
];

export default function RandomAdjectiveGenerator() {
  const [category, setCategory] = useState<AdjectiveCategory | "all">("all");
  const [letter, setLetter] = useState<string>("all");
  const [syllables, setSyllables] = useState<SyllableBucket | "all">("all");
  const [count, setCount] = useState<number>(6);
  const [noRepeat, setNoRepeat] = useState<boolean>(true);

  const [results, setResults] = useState<AdjectiveEntry[]>(INITIAL_PICKS);
  const [usedWords, setUsedWords] = useState<string[]>(
    INITIAL_PICKS.map((a) => a.word),
  );
  const [copiedWord, setCopiedWord] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const feedbackTimerRef = useRef<number | null>(null);
  const wordTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (feedbackTimerRef.current) window.clearTimeout(feedbackTimerRef.current);
      if (wordTimerRef.current) window.clearTimeout(wordTimerRef.current);
    };
  }, []);

  const showFeedback = useCallback((msg: string) => {
    setFeedback(msg);
    if (feedbackTimerRef.current) window.clearTimeout(feedbackTimerRef.current);
    feedbackTimerRef.current = window.setTimeout(() => setFeedback(null), 2400);
  }, []);

  const pool = useMemo(
    () => filterAdjectives({ category, letter, syllables }),
    [category, letter, syllables],
  );

  const remainingCount = useMemo(() => {
    const usedSet = new Set(usedWords);
    return pool.filter((a) => !usedSet.has(a.word)).length;
  }, [pool, usedWords]);

  const handleGenerate = useCallback(
    (overrideCount?: number) => {
      const target = Math.max(1, Math.min(20, overrideCount ?? count));
      if (pool.length === 0) {
        showFeedback("No adjectives match that exact filter combo — try loosening one filter.");
        return;
      }
      const { drawn, nextUsed, reshuffled } = drawAdjectives(
        pool,
        target,
        usedWords,
        noRepeat,
      );
      setResults(drawn);
      setUsedWords(nextUsed);
      if (reshuffled) {
        showFeedback("Every matching adjective shown — reshuffled fresh pool!");
      }
      track("generate_success", {
        tool_type: "random_adjective_generator",
        category,
        letter,
        syllables: String(syllables),
        count: drawn.length,
      });
    },
    [count, pool, usedWords, noRepeat, category, letter, syllables, showFeedback],
  );

  const handleCopyOne = useCallback(
    async (word: string) => {
      try {
        await navigator.clipboard.writeText(word);
        setCopiedWord(word);
        if (wordTimerRef.current) window.clearTimeout(wordTimerRef.current);
        wordTimerRef.current = window.setTimeout(() => setCopiedWord(null), 1500);
        showFeedback(`Copied "${word}" to clipboard!`);
        track("copy_result", { tool_type: "random_adjective_generator", single: true });
      } catch {
        showFeedback("Copy failed — select text manually.");
      }
    },
    [showFeedback],
  );

  const handleCopyAll = useCallback(async () => {
    if (results.length === 0) return;
    const text = results.map((a) => a.word).join(", ");
    try {
      await navigator.clipboard.writeText(text);
      showFeedback(`Copied ${results.length} adjectives to clipboard!`);
      track("copy_result", { tool_type: "random_adjective_generator", single: false });
    } catch {
      showFeedback("Copy failed — select text manually.");
    }
  }, [results, showFeedback]);

  const handleResetFilters = useCallback(() => {
    setCategory("all");
    setLetter("all");
    setSyllables("all");
    setUsedWords([]);
    showFeedback("Filters and pool reset.");
  }, [showFeedback]);

  return (
    <section className="max-w-4xl mx-auto px-4 sm:px-6 pb-8">
      <div className="glass-card p-4 sm:p-6 space-y-5">
        {/* Category Quick Pills */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setCategory("all")}
            className={`rounded-full px-3.5 py-1.5 text-xs sm:text-sm font-bold transition-all ${
              category === "all"
                ? "bg-[var(--neon-cyan)] text-slate-950"
                : "border border-white/15 text-[var(--text-secondary)] hover:border-white/30"
            }`}
          >
            All ({ALL_ADJECTIVES.length})
          </button>
          {ADJECTIVE_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-full px-3.5 py-1.5 text-xs sm:text-sm font-bold transition-all ${
                category === cat
                  ? "bg-[var(--neon-cyan)] text-slate-950"
                  : "border border-white/15 text-[var(--text-secondary)] hover:border-white/30"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Filters Row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label
              htmlFor="adj-letter-select"
              className="block text-xs font-semibold text-[var(--text-muted)] mb-1"
            >
              Starting Letter (A–Z)
            </label>
            <select
              id="adj-letter-select"
              value={letter}
              onChange={(e) => setLetter(e.target.value)}
              aria-label="Filter adjectives by starting letter"
              className="w-full rounded-xl border border-white/15 bg-slate-950/80 px-3 py-2 text-sm text-white focus:border-[var(--neon-cyan)] focus:outline-none"
            >
              <option value="all">Any Letter (A–Z)</option>
              {LETTERS_AZ.map((ch) => (
                <option key={ch} value={ch}>
                  Starts with {ch}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="adj-syllables-select"
              className="block text-xs font-semibold text-[var(--text-muted)] mb-1"
            >
              Syllables
            </label>
            <select
              id="adj-syllables-select"
              value={syllables === "all" ? "all" : String(syllables)}
              onChange={(e) => {
                const v = e.target.value;
                setSyllables(v === "all" ? "all" : (Number(v) as SyllableBucket));
              }}
              aria-label="Filter adjectives by syllable count"
              className="w-full rounded-xl border border-white/15 bg-slate-950/80 px-3 py-2 text-sm text-white focus:border-[var(--neon-cyan)] focus:outline-none"
            >
              <option value="all">Any Syllables</option>
              {SYLLABLE_OPTIONS.map((opt) => (
                <option key={opt.value} value={String(opt.value)}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="adj-count-select"
              className="block text-xs font-semibold text-[var(--text-muted)] mb-1"
            >
              Number of Adjectives (1–20)
            </label>
            <select
              id="adj-count-select"
              value={count}
              onChange={(e) => setCount(Number(e.target.value))}
              aria-label="Number of adjectives to generate"
              className="w-full rounded-xl border border-white/15 bg-slate-950/80 px-3 py-2 text-sm text-white focus:border-[var(--neon-cyan)] focus:outline-none"
            >
              {Array.from({ length: 20 }, (_, i) => i + 1).map((n) => (
                <option key={n} value={n}>
                  {n} {n === 1 ? "adjective" : "adjectives"}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => handleGenerate()}
              data-adj-generate
              className="rounded-xl bg-gradient-to-r from-[var(--neon-cyan)] to-emerald-400 px-5 py-2.5 text-sm font-extrabold text-slate-950 hover:opacity-95 transition-opacity"
            >
              ✨ Generate Adjectives
            </button>
            <button
              type="button"
              onClick={handleCopyAll}
              data-adj-copy-all
              className="rounded-xl border border-white/15 bg-[var(--bg-secondary)] px-3.5 py-2.5 text-xs sm:text-sm font-bold text-[var(--text-primary)] hover:border-[var(--neon-cyan)]/40"
            >
              📋 Copy All
            </button>
          </div>

          <div className="flex items-center gap-3 text-xs text-[var(--text-secondary)]">
            <label className="inline-flex items-center gap-1.5 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={noRepeat}
                onChange={(e) => setNoRepeat(e.target.checked)}
                className="accent-[var(--neon-cyan)]"
              />
              <span>
                No repeats ({remainingCount}/{pool.length} matching)
              </span>
            </label>
            <button
              type="button"
              onClick={handleResetFilters}
              className="text-xs font-semibold text-[var(--text-muted)] hover:text-white underline"
            >
              Reset
            </button>
          </div>
        </div>

        {feedback && (
          <p
            role="status"
            data-adj-feedback
            className="rounded-xl border border-[var(--neon-cyan)]/35 bg-[rgba(0,229,255,0.08)] px-3.5 py-2 text-xs font-semibold text-[var(--neon-cyan)]"
          >
            {feedback}
          </p>
        )}

        {/* Word Cards — tap any card to copy */}
        <p className="text-xs text-[var(--text-muted)]">
          Tap any adjective card below to copy that single word instantly.
        </p>
        <div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3"
          data-adj-results
        >
          {results.map((item) => {
            const isCopied = copiedWord === item.word;
            return (
              <button
                key={item.word}
                type="button"
                onClick={() => handleCopyOne(item.word)}
                data-adj-word={item.word}
                className={`text-left rounded-2xl border p-4 transition-all group ${
                  isCopied
                    ? "border-emerald-400/70 bg-emerald-950/30"
                    : "border-white/15 bg-slate-900/90 hover:border-[var(--neon-cyan)]/50"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <span
                    className="text-lg font-extrabold text-white group-hover:text-[var(--neon-cyan)] transition-colors"
                    style={{ fontFamily: "var(--font-display)" }}
                  >
                    {item.word}
                  </span>
                  <span className="shrink-0 text-[11px] font-bold text-[var(--text-muted)]">
                    {isCopied ? "✓ Copied" : item.syllables === 3 ? "3+ syl" : `${item.syllables} syl`}
                  </span>
                </div>
                <p className="text-xs text-[var(--text-secondary)] mt-1.5 leading-relaxed">
                  {item.meaning}
                </p>
                <div className="mt-2.5 flex items-center justify-between gap-2">
                  <span
                    className={`inline-block rounded-full border px-2 py-0.5 text-[10px] font-bold ${CATEGORY_BADGE_CLASS[item.category]}`}
                  >
                    {item.category}
                  </span>
                  <span className="text-[10px] text-[var(--text-muted)] opacity-80 group-hover:opacity-100">
                    Click to copy
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
