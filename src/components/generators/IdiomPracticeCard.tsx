"use client";

import { useMemo, useState } from "react";
import { copyText } from "@/lib/clipboard";
import { newSeed } from "@/lib/randomGenerators";
import { track } from "@/lib/track";
import {
  createIdiomPracticeState,
  drawAnotherIdiom,
  filterIdioms,
  formatIdiomCopyText,
  IDIOM_CATEGORY_LABELS,
  IDIOM_CATEGORY_OPTIONS,
  IDIOM_DIFFICULTY_LABELS,
  IDIOM_DIFFICULTY_OPTIONS,
  revealCurrentIdiom,
  setIdiomFilters,
  toggleIdiomHint,
  type IdiomCategoryFilter,
  type IdiomDifficultyFilter,
} from "@/lib/generators/idioms";

const TOOL_TYPE = "random_sentence_idioms";

export default function IdiomPracticeCard() {
  // Deterministic initial seed keeps SSR/hydration stable with zero CLS.
  const [practice, setPractice] = useState(() => createIdiomPracticeState(1));
  const [copied, setCopied] = useState(false);

  const pool = useMemo(
    () => filterIdioms(practice.category, practice.difficulty),
    [practice.category, practice.difficulty],
  );

  const chipClass = (active: boolean) =>
    `text-sm px-3.5 py-1.5 rounded-lg border transition-all ${
      active
        ? "border-[var(--neon-cyan)] text-[var(--neon-cyan)] bg-[rgba(0,229,255,0.08)]"
        : "border-[rgba(255,255,255,0.08)] text-[var(--text-secondary)] hover:border-[var(--neon-cyan)]/40"
    }`;

  const handleCategoryChange = (nextCategory: IdiomCategoryFilter) => {
    if (nextCategory === practice.category) return;
    setCopied(false);
    setPractice((prev) => setIdiomFilters(prev, nextCategory, prev.difficulty, newSeed()));
    track("idioms_practice_draw", {
      tool_type: TOOL_TYPE,
      locale: "en",
      content_source: nextCategory,
      entry_point: "filter_category",
    });
  };

  const handleDifficultyChange = (nextDifficulty: IdiomDifficultyFilter) => {
    if (nextDifficulty === practice.difficulty) return;
    setCopied(false);
    setPractice((prev) => setIdiomFilters(prev, prev.category, nextDifficulty, newSeed()));
    track("idioms_practice_draw", {
      tool_type: TOOL_TYPE,
      locale: "en",
      content_source: practice.category,
      entry_point: "filter_difficulty",
    });
  };

  const handleDrawNext = () => {
    setCopied(false);
    setPractice((prev) => drawAnotherIdiom(prev, newSeed()));
    track("idioms_practice_draw", {
      tool_type: TOOL_TYPE,
      locale: "en",
      content_source: practice.category,
      entry_point: "next_button",
    });
  };

  const handleReveal = () => {
    if (!practice.current || practice.revealed) return;
    setPractice((prev) => revealCurrentIdiom(prev));
    track("idioms_practice_reveal", {
      tool_type: TOOL_TYPE,
      locale: "en",
      content_source: practice.current.category,
    });
  };

  const handleCopy = async () => {
    if (!practice.current) return;
    const ok = await copyText(formatIdiomCopyText(practice.current));
    if (!ok) return;
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
    track("idioms_practice_copy", {
      tool_type: TOOL_TYPE,
      locale: "en",
      content_source: practice.current.category,
    });
  };

  const current = practice.current;

  return (
    <section id="tool" className="max-w-4xl mx-auto px-4 sm:px-6 scroll-mt-20" data-idioms-practice>
      <div className="glass-card p-5 sm:p-8">
        <div className="mb-4">
          <p className="text-xs uppercase tracking-widest text-[var(--text-muted)] mb-2">Scenario</p>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Idiom scenario filter">
            {IDIOM_CATEGORY_OPTIONS.map((option) => {
              const active = practice.category === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => handleCategoryChange(option.value)}
                  className={chipClass(active)}
                  aria-pressed={active}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mb-5">
          <p className="text-xs uppercase tracking-widest text-[var(--text-muted)] mb-2">Difficulty</p>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Idiom difficulty filter">
            {IDIOM_DIFFICULTY_OPTIONS.map((option) => {
              const active = practice.difficulty === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => handleDifficultyChange(option.value)}
                  className={chipClass(active)}
                  aria-pressed={active}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </div>

        <p className="text-xs text-[var(--text-muted)] mb-4">
          {pool.length > 0
            ? `${practice.seenIds.length} of ${pool.length} idioms seen in this set · guess the meaning first, then reveal`
            : "No idioms match this combination — switch a filter to continue."}
        </p>

        <div
          aria-live="polite"
          className="rounded-2xl border border-white/10 bg-white/[0.02] p-5 sm:p-7 min-h-[268px] flex flex-col justify-between gap-5"
          data-idiom-card
        >
          {current ? (
            <>
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs px-2.5 py-1 rounded-full border border-[var(--neon-cyan)]/35 bg-[rgba(0,229,255,0.08)] text-[var(--neon-cyan)] font-medium">
                      {IDIOM_CATEGORY_LABELS[current.category]}
                    </span>
                    <span className="text-xs px-2.5 py-1 rounded-full border border-white/15 bg-white/[0.04] text-[var(--text-secondary)]">
                      {IDIOM_DIFFICULTY_LABELS[current.difficulty]}
                    </span>
                  </div>
                  <span className="text-xs text-[var(--text-muted)]">
                    Card {practice.seenIds.length} / {pool.length}
                  </span>
                </div>

                <h2 className="text-2xl sm:text-3xl font-bold text-[var(--text-primary)] tracking-tight leading-snug mb-3">
                  &ldquo;{current.phrase}&rdquo;
                </h2>

                {!practice.revealed ? (
                  <div className="space-y-3" data-idiom-guess-stage>
                    <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
                      Pause and guess what this idiom means — or try using it in your own sentence before revealing.
                    </p>
                    <div>
                      <button
                        type="button"
                        onClick={() => setPractice((prev) => toggleIdiomHint(prev))}
                        className="text-xs text-[var(--neon-cyan)] hover:underline underline-offset-4"
                      >
                        {practice.showHint ? "Hide context cue" : "Need a quick context cue?"}
                      </button>
                      {practice.showHint && (
                        <p className="mt-2 text-sm text-[var(--text-secondary)] rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5">
                          <span className="font-semibold text-[var(--text-primary)]">Context cue:</span> {current.hint}
                        </p>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3.5 pt-1" data-idiom-revealed-stage>
                    <div className="rounded-xl border border-[var(--neon-cyan)]/25 bg-[rgba(0,229,255,0.05)] p-3.5 sm:p-4">
                      <p className="text-xs uppercase tracking-widest text-[var(--neon-cyan)] mb-1 font-semibold">
                        Meaning
                      </p>
                      <p className="text-sm sm:text-base text-[var(--text-primary)] leading-relaxed">
                        {current.meaning}
                      </p>
                    </div>
                    <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3.5 sm:p-4">
                      <p className="text-xs uppercase tracking-widest text-[var(--text-muted)] mb-1 font-semibold">
                        Example sentence
                      </p>
                      <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
                        {current.example}
                      </p>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-white/10">
                {!practice.revealed ? (
                  <button
                    type="button"
                    onClick={handleReveal}
                    className="btn-generate min-h-[44px]"
                    data-idiom-reveal-btn
                  >
                    Reveal Meaning &amp; Example
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleDrawNext}
                    className="btn-generate min-h-[44px]"
                    data-idiom-next-btn
                  >
                    <span aria-hidden="true">🎲</span> Next Idiom
                  </button>
                )}

                {!practice.revealed && (
                  <button
                    type="button"
                    onClick={handleDrawNext}
                    className="text-sm px-4 py-2.5 min-h-[44px] rounded-xl border border-white/15 text-[var(--text-secondary)] hover:border-[var(--neon-cyan)]/50 hover:text-[var(--text-primary)] transition-colors"
                    data-idiom-next-btn
                  >
                    Skip / Next Idiom
                  </button>
                )}

                {practice.revealed && (
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="text-sm px-4 py-2.5 min-h-[44px] rounded-xl border border-white/15 text-[var(--text-secondary)] hover:border-[var(--neon-cyan)]/50 hover:text-[var(--text-primary)] transition-colors"
                    data-idiom-copy-btn
                  >
                    {copied ? "Copied ✓" : "Copy Idiom + Example"}
                  </button>
                )}
              </div>
            </>
          ) : (
            <div className="my-auto text-center py-8">
              <p className="text-sm text-[var(--text-muted)]">
                No idioms found for this filter combination.
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
