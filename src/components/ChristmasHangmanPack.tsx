"use client";

import { useState } from "react";
import Link from "next/link";
import {
  CHRISTMAS_HANGMAN_GROUPS,
  CHRISTMAS_HANGMAN_TOTAL,
  countLetters,
  formatHangmanBlanks,
  type HangmanDifficultyId,
} from "@/data/christmasHangman";

type ViewMode = "projection" | "teacher";
type GroupFilter = "all" | HangmanDifficultyId;

export default function ChristmasHangmanPack() {
  const [viewMode, setViewMode] = useState<ViewMode>("projection");
  const [groupFilter, setGroupFilter] = useState<GroupFilter>("all");

  const visibleGroups =
    groupFilter === "all"
      ? CHRISTMAS_HANGMAN_GROUPS
      : CHRISTMAS_HANGMAN_GROUPS.filter((g) => g.id === groupFilter);

  return (
    <section id="christmas-hangman" className="max-w-3xl mx-auto px-4 sm:px-6 pb-10 scroll-mt-20">
      <div className="glass-card p-6 sm:p-8 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[var(--neon-cyan)]">
              Free seasonal activity pack · {CHRISTMAS_HANGMAN_TOTAL} original words
            </p>
            <h2 className="text-2xl font-bold text-[var(--text-primary)] mt-1">
              Christmas Hangman Words
            </h2>
            <p className="text-sm text-[var(--text-secondary)] mt-2 leading-relaxed">
              Original classroom-safe holiday word list grouped by letter count. Project the blank
              word list on your board or print a copy, then switch to the Teacher Answer Key for
              answers and hints.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
          <div
            role="group"
            aria-label="Christmas Hangman view mode"
            className="inline-flex flex-wrap rounded-xl border border-white/15 bg-white/5 p-1 gap-1"
          >
            <button
              type="button"
              onClick={() => setViewMode("projection")}
              aria-pressed={viewMode === "projection"}
              className={`rounded-lg px-3 py-1.5 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                viewMode === "projection"
                  ? "bg-[var(--neon-cyan)] text-slate-950"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              Classroom Projection / Printable Word List
            </button>
            <button
              type="button"
              onClick={() => setViewMode("teacher")}
              aria-pressed={viewMode === "teacher"}
              className={`rounded-lg px-3 py-1.5 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                viewMode === "teacher"
                  ? "bg-[var(--neon-cyan)] text-slate-950"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              Teacher Answer Key / Clues
            </button>
          </div>

          <button
            type="button"
            onClick={() => window.print()}
            className="rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs sm:text-sm font-medium text-[var(--text-primary)] hover:border-[var(--neon-cyan)]/60 transition-colors cursor-pointer"
          >
            {viewMode === "projection" ? "Print word list" : "Print answer key"}
          </button>
        </div>

        <div className="flex flex-wrap gap-2 print:hidden" role="group" aria-label="Filter by letter count">
          <button
            type="button"
            onClick={() => setGroupFilter("all")}
            aria-pressed={groupFilter === "all"}
            className={`rounded-full px-3 py-1 text-xs font-medium border transition-colors cursor-pointer ${
              groupFilter === "all"
                ? "border-[var(--neon-cyan)] bg-[var(--neon-cyan)]/15 text-[var(--neon-cyan)]"
                : "border-white/15 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            }`}
          >
            All groups ({CHRISTMAS_HANGMAN_TOTAL})
          </button>
          {CHRISTMAS_HANGMAN_GROUPS.map((group) => (
            <button
              key={group.id}
              type="button"
              onClick={() => setGroupFilter(group.id)}
              aria-pressed={groupFilter === group.id}
              className={`rounded-full px-3 py-1 text-xs font-medium border transition-colors cursor-pointer ${
                groupFilter === group.id
                  ? "border-[var(--neon-cyan)] bg-[var(--neon-cyan)]/15 text-[var(--neon-cyan)]"
                  : "border-white/15 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              {group.label} ({group.rangeLabel})
            </button>
          ))}
        </div>

        <div className="space-y-6">
          {visibleGroups.map((group) => (
            <div key={group.id} className="rounded-xl border border-white/10 p-4 sm:p-5 space-y-3">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="text-lg font-semibold text-[var(--text-primary)]">
                  {group.label} · {group.rangeLabel}
                </h3>
                <span className="text-xs text-[var(--text-muted)]">
                  {group.words.length} words
                </span>
              </div>
              <p className="text-xs sm:text-sm text-[var(--text-muted)]">{group.description}</p>

              {viewMode === "projection" ? (
                <ol className="grid gap-2.5 sm:grid-cols-2">
                  {group.words.map((item, idx) => {
                    const letters = countLetters(item.word);
                    return (
                      <li
                        key={item.word}
                        className="rounded-lg border border-white/10 bg-white/[0.02] p-3 flex flex-col gap-1"
                      >
                        <div className="flex items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
                          <span>#{idx + 1} · {item.category}</span>
                          <span>{letters} letters</span>
                        </div>
                        <p className="font-mono text-sm sm:text-base tracking-wider text-[var(--text-primary)]">
                          {formatHangmanBlanks(item.word)}
                        </p>
                      </li>
                    );
                  })}
                </ol>
              ) : (
                <ol className="grid gap-2.5 sm:grid-cols-2">
                  {group.words.map((item, idx) => {
                    const letters = countLetters(item.word);
                    return (
                      <li
                        key={item.word}
                        className="rounded-lg border border-white/10 bg-white/[0.02] p-3 flex flex-col gap-1"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-sm sm:text-base text-[var(--text-primary)]">
                            {idx + 1}. {item.word}
                          </span>
                          <span className="text-xs text-[var(--neon-cyan)]">
                            {letters} letters · {item.category}
                          </span>
                        </div>
                        <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                          Clue: {item.clue}
                        </p>
                      </li>
                    );
                  })}
                </ol>
              )}
            </div>
          ))}
        </div>

        <p className="text-sm text-[var(--text-secondary)] print:hidden">
          Pair with{" "}
          <Link
            prefetch={false}
            href="/charades/christmas"
            className="text-[var(--neon-cyan)] underline-offset-4 hover:underline"
          >
            Christmas Charades
          </Link>{" "}
          or{" "}
          <Link
            prefetch={false}
            href="/trivia-questions/christmas"
            className="text-[var(--neon-cyan)] underline-offset-4 hover:underline"
          >
            Christmas Trivia
          </Link>{" "}
          for a full holiday class party.
        </p>
      </div>
    </section>
  );
}
