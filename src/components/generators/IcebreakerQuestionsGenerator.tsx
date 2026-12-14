"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import { useBrowserSnapshot } from "@/components/useBrowserSnapshot";
import {
  ICEBREAKER_CATEGORIES,
  ICEBREAKER_QUESTIONS,
  type IcebreakerCategoryId,
  type IcebreakerQuestion,
} from "@/data/icebreakerQuestions";
import { track } from "@/lib/track";

type BatchSize = 1 | 5 | 10;
type ActiveTab = "history" | "favorites";

const BATCH_OPTIONS: readonly BatchSize[] = [1, 5, 10];
const FAVORITES_STORAGE_KEY = "rt_icebreaker_favorites_v1";

const CATEGORY_MAP = Object.fromEntries(
  ICEBREAKER_CATEGORIES.map((c) => [c.id, c]),
) as Record<IcebreakerCategoryId, (typeof ICEBREAKER_CATEGORIES)[number]>;

const QUESTION_MAP = Object.fromEntries(
  ICEBREAKER_QUESTIONS.map((q) => [q.id, q]),
) as Record<string, IcebreakerQuestion>;

function shuffle<T>(arr: readonly T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function formatMeetingList(items: IcebreakerQuestion[], title: string): string {
  const lines = [
    `${title} (${items.length}):`,
    ...items.map((item, idx) => {
      const cat = CATEGORY_MAP[item.category];
      return `${idx + 1}. ${item.question} [${cat.shortLabel} · ${item.timeHint}]`;
    }),
    "",
    "Source: https://randomtopics.app/icebreaker-questions",
  ];
  return lines.join("\n");
}

export default function IcebreakerQuestionsGenerator() {
  const [category, setCategory] = useState<IcebreakerCategoryId | "all">("all");
  const [batchSize, setBatchSize] = useState<BatchSize>(1);
  const [drawn, setDrawn] = useState<IcebreakerQuestion[]>([ICEBREAKER_QUESTIONS[0]]);
  const [usedIds, setUsedIds] = useState<string[]>([ICEBREAKER_QUESTIONS[0].id]);
  const [history, setHistory] = useState<IcebreakerQuestion[]>([ICEBREAKER_QUESTIONS[0]]);
  const storedFavorites = useBrowserSnapshot(() => {
    try {
      const parsed = JSON.parse(window.localStorage.getItem(FAVORITES_STORAGE_KEY) ?? "[]");
      if (Array.isArray(parsed)) return parsed.filter((id): id is string => typeof id === "string" && Boolean(QUESTION_MAP[id]));
    } catch {
      // Storage may be blocked.
    }
    return [];
  });
  const [editedFavorites, setFavoriteIds] = useState<string[]>();
  const favoriteIds = useMemo(() => editedFavorites ?? storedFavorites ?? [], [editedFavorites, storedFavorites]);
  const [activeTab, setActiveTab] = useState<ActiveTab>("history");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const feedbackTimerRef = useRef<number | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  const persistFavorites = useCallback((next: string[]) => {
    try {
      window.localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage errors.
    }
  }, []);

  const showFeedback = useCallback((msg: string) => {
    setFeedback(msg);
    if (feedbackTimerRef.current) window.clearTimeout(feedbackTimerRef.current);
    feedbackTimerRef.current = window.setTimeout(() => setFeedback(null), 2600);
  }, []);

  const copyText = useCallback(
    async (text: string, key: string, message: string) => {
      try {
        await navigator.clipboard.writeText(text);
        setCopiedKey(key);
        showFeedback(message);
        if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
        copyTimerRef.current = window.setTimeout(() => setCopiedKey(null), 1800);
      } catch {
        showFeedback("Copy failed — select and copy manually.");
      }
    },
    [showFeedback],
  );

  const pool = useMemo(() => {
    if (category === "all") return ICEBREAKER_QUESTIONS;
    return ICEBREAKER_QUESTIONS.filter((q) => q.category === category);
  }, [category]);

  const remainingCount = useMemo(() => {
    const usedSet = new Set(usedIds);
    return pool.filter((q) => !usedSet.has(q.id)).length;
  }, [pool, usedIds]);

  const favoriteItems = useMemo(
    () => favoriteIds.map((id) => QUESTION_MAP[id]).filter((q): q is IcebreakerQuestion => Boolean(q)),
    [favoriteIds],
  );

  const favoriteSet = useMemo(() => new Set(favoriteIds), [favoriteIds]);

  const drawQuestions = useCallback(
    (
      targetCategory: IcebreakerCategoryId | "all",
      count: BatchSize,
      currentUsed: string[],
      emitTrack: boolean,
    ) => {
      const targetPool =
        targetCategory === "all"
          ? ICEBREAKER_QUESTIONS
          : ICEBREAKER_QUESTIONS.filter((q) => q.category === targetCategory);
      if (targetPool.length === 0) return;

      const usedSet = new Set(currentUsed);
      const fresh = shuffle(targetPool.filter((q) => !usedSet.has(q.id)));
      const picks: IcebreakerQuestion[] = [];
      let nextUsed = [...currentUsed];
      let reshuffled = false;

      for (const item of fresh) {
        if (picks.length >= count) break;
        picks.push(item);
        nextUsed.push(item.id);
      }

      if (picks.length < count) {
        reshuffled = true;
        const pickedIds = new Set(picks.map((p) => p.id));
        const poolIds = new Set(targetPool.map((p) => p.id));
        nextUsed = nextUsed.filter((id) => !poolIds.has(id));
        const refill = shuffle(targetPool.filter((q) => !pickedIds.has(q.id)));
        for (const item of refill) {
          if (picks.length >= count) break;
          picks.push(item);
        }
        for (const p of picks) {
          if (!nextUsed.includes(p.id)) nextUsed.push(p.id);
        }
      }

      setDrawn(picks);
      setUsedIds(nextUsed);
      setHistory((prev) => {
        const seen = new Set(picks.map((p) => p.id));
        return [...picks, ...prev.filter((item) => !seen.has(item.id))].slice(0, 60);
      });

      if (reshuffled) {
        showFeedback("All questions in this category drawn — deck reshuffled!");
      }
      if (emitTrack) {
        track("generate_success", {
          generator: "icebreaker-questions",
          category: targetCategory,
          count: picks.length,
        });
      }
    },
    [showFeedback],
  );

  const handleCategoryChange = (nextCategory: IcebreakerCategoryId | "all") => {
    setCategory(nextCategory);
    drawQuestions(nextCategory, batchSize, usedIds, true);
  };

  const handleBatchChange = (nextBatch: BatchSize) => {
    setBatchSize(nextBatch);
    drawQuestions(category, nextBatch, usedIds, true);
  };

  const handleToggleFavorite = (id: string) => {
    const exists = favoriteIds.includes(id);
    const next = exists ? favoriteIds.filter((x) => x !== id) : [id, ...favoriteIds];
    persistFavorites(next);
    showFeedback(exists ? "Removed from favorites." : "Saved to favorites!");
    setFavoriteIds(next);
  };

  const handleResetDeck = () => {
    setUsedIds([]);
    setHistory([]);
    drawQuestions(category, batchSize, [], false);
    showFeedback("Deck reset — all 252 questions ready without repeats.");
  };

  const activeCategoryLabel =
    category === "all" ? "Meeting Icebreaker Questions" : `${CATEGORY_MAP[category].label} Icebreakers`;

  return (
    <section className="max-w-3xl mx-auto px-4 sm:px-6 pb-8">
      <div className="glass-card p-5 sm:p-7 space-y-5">
        {/* Category Filter */}
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
            <span className="text-xs font-bold uppercase tracking-widest text-[var(--text-muted)]">
              1. Pick a Category
            </span>
            <span className="text-xs text-[var(--text-muted)]">
              {remainingCount} of {pool.length} fresh in deck
            </span>
          </div>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Icebreaker categories">
            <button
              type="button"
              onClick={() => handleCategoryChange("all")}
              aria-pressed={category === "all"}
              className={`rounded-xl px-3 py-2 text-xs sm:text-sm font-semibold border transition-all ${
                category === "all"
                  ? "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.12)] text-[var(--neon-cyan)]"
                  : "border-white/10 bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:border-white/25"
              }`}
            >
              ✨ All ({ICEBREAKER_QUESTIONS.length})
            </button>
            {ICEBREAKER_CATEGORIES.map((cat) => {
              const count = ICEBREAKER_QUESTIONS.filter((q) => q.category === cat.id).length;
              const active = category === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => handleCategoryChange(cat.id)}
                  aria-pressed={active}
                  className={`rounded-xl px-3 py-2 text-xs sm:text-sm font-semibold border transition-all ${
                    active
                      ? "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.12)] text-[var(--neon-cyan)]"
                      : "border-white/10 bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:border-white/25"
                  }`}
                >
                  {cat.emoji} {cat.shortLabel} ({count})
                </button>
              );
            })}
          </div>
        </div>

        {/* Batch Size + Primary Actions */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1 border-t border-white/10">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-bold uppercase tracking-widest text-[var(--text-muted)]">
              Draw:
            </span>
            <div className="inline-flex rounded-xl border border-white/10 bg-[var(--bg-secondary)] p-1">
              {BATCH_OPTIONS.map((size) => (
                <button
                  key={size}
                  type="button"
                  onClick={() => handleBatchChange(size)}
                  aria-pressed={batchSize === size}
                  className={`rounded-lg px-3 py-1.5 text-xs sm:text-sm font-bold transition-all ${
                    batchSize === size
                      ? "bg-[var(--neon-cyan)] text-[#0a0a0f]"
                      : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  {size === 1 ? "1 Question" : `${size} Questions`}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => drawQuestions(category, batchSize, usedIds, true)}
              className="flex-1 sm:flex-none rounded-xl bg-gradient-to-r from-[var(--neon-cyan)] to-[var(--neon-pink)] px-5 py-2.5 text-sm font-extrabold text-[#0a0a0f] shadow-lg transition-transform active:scale-[0.98]"
            >
              🎲 {batchSize === 1 ? "New Icebreaker" : `Draw ${batchSize} Icebreakers`}
            </button>
            <button
              type="button"
              onClick={() =>
                copyText(
                  formatMeetingList(drawn, activeCategoryLabel),
                  "copy-list",
                  `Copied ${drawn.length === 1 ? "question" : `${drawn.length}-question meeting list`}!`,
                )
              }
              className="rounded-xl border border-[var(--neon-cyan)]/40 bg-[rgba(0,229,255,0.08)] px-4 py-2.5 text-xs sm:text-sm font-semibold text-[var(--neon-cyan)] hover:border-[var(--neon-cyan)] transition-colors"
            >
              {copiedKey === "copy-list" ? "✓ Copied List" : "📋 Copy Meeting List"}
            </button>
          </div>
        </div>

        {/* Feedback banner */}
        {feedback && (
          <p
            role="status"
            aria-live="polite"
            className="rounded-xl border border-[var(--neon-cyan)]/30 bg-[rgba(0,229,255,0.08)] px-3.5 py-2 text-xs font-semibold text-[var(--neon-cyan)]"
          >
            {feedback}
          </p>
        )}

        {/* Result Cards */}
        <div className="space-y-3" data-icebreaker-results>
          {drawn.map((item, idx) => {
            const cat = CATEGORY_MAP[item.category];
            const isFav = favoriteSet.has(item.id);
            const isSingle = drawn.length === 1;
            return (
              <div
                key={item.id}
                className={`rounded-2xl border border-white/15 bg-[var(--bg-secondary)]/90 ${
                  isSingle ? "p-6 sm:p-8 text-center" : "p-4 sm:p-5"
                }`}
              >
                <div
                  className={`flex flex-wrap items-center gap-2 ${
                    isSingle ? "justify-center mb-4" : "justify-between mb-2"
                  }`}
                >
                  <div className="flex flex-wrap items-center gap-1.5">
                    {!isSingle && (
                      <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-white/10 text-xs font-bold text-[var(--text-primary)]">
                        {idx + 1}
                      </span>
                    )}
                    <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 text-xs font-semibold text-[var(--neon-cyan)]">
                      {cat.emoji} {cat.shortLabel}
                    </span>
                    <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 text-xs text-[var(--text-muted)]">
                      ⏱️ {item.timeHint}
                    </span>
                    <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 text-xs text-[var(--text-muted)]">
                      {item.setting}
                    </span>
                  </div>
                </div>

                <p
                  className={`font-bold text-[var(--text-primary)] leading-snug break-words ${
                    isSingle ? "text-xl sm:text-3xl" : "text-base sm:text-lg"
                  }`}
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  {item.question}
                </p>

                <div
                  className={`mt-4 flex flex-wrap items-center gap-2 ${
                    isSingle ? "justify-center" : "justify-end"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => handleToggleFavorite(item.id)}
                    aria-pressed={isFav}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                      isFav
                        ? "border-amber-400/50 bg-amber-400/15 text-amber-300"
                        : "border-white/10 bg-white/[0.03] text-[var(--text-secondary)] hover:border-white/25"
                    }`}
                  >
                    {isFav ? "★ Saved" : "☆ Favorite"}
                  </button>
                  <button
                    type="button"
                    onClick={() => copyText(item.question, item.id, "Question copied to clipboard!")}
                    className="rounded-lg border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs font-semibold text-[var(--text-secondary)] hover:border-[var(--neon-cyan)]/40 hover:text-[var(--neon-cyan)] transition-colors"
                  >
                    {copiedKey === item.id ? "✓ Copied" : "Copy"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* History & Favorites Tabs */}
        <div className="pt-2 border-t border-white/10">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div className="inline-flex rounded-xl border border-white/10 bg-[var(--bg-secondary)] p-1">
              <button
                type="button"
                onClick={() => setActiveTab("history")}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                  activeTab === "history"
                    ? "bg-white/15 text-[var(--text-primary)]"
                    : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                }`}
              >
                History ({history.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("favorites")}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                  activeTab === "favorites"
                    ? "bg-amber-400/20 text-amber-300"
                    : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                }`}
              >
                ★ Favorites ({favoriteItems.length})
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {activeTab === "favorites" && favoriteItems.length > 0 && (
                <button
                  type="button"
                  onClick={() =>
                    copyText(
                      formatMeetingList(favoriteItems, "Favorite Icebreaker Questions"),
                      "copy-favs",
                      `Copied ${favoriteItems.length} favorite icebreakers!`,
                    )
                  }
                  className="rounded-lg border border-amber-400/35 bg-amber-400/10 px-3 py-1.5 text-xs font-semibold text-amber-300 hover:border-amber-400/60"
                >
                  {copiedKey === "copy-favs" ? "✓ Copied Favorites" : "📋 Copy Favorites List"}
                </button>
              )}
              <button
                type="button"
                onClick={handleResetDeck}
                className="rounded-lg border border-white/10 px-3 py-1.5 text-xs font-semibold text-[var(--text-muted)] hover:border-white/25 hover:text-[var(--text-primary)]"
              >
                ↺ Reset Deck
              </button>
            </div>
          </div>

          {activeTab === "history" ? (
            <ul className="space-y-2 max-h-64 overflow-y-auto pr-1" aria-label="Drawn icebreaker history">
              {history.map((item) => {
                const cat = CATEGORY_MAP[item.category];
                const isFav = favoriteSet.has(item.id);
                return (
                  <li
                    key={item.id}
                    className="flex items-start justify-between gap-3 rounded-xl border border-white/10 bg-[var(--bg-secondary)]/60 px-3.5 py-2.5 text-xs sm:text-sm"
                  >
                    <div className="min-w-0">
                      <span className="text-xs text-[var(--neon-cyan)] font-semibold">
                        {cat.emoji} {cat.shortLabel}
                      </span>
                      <p className="text-[var(--text-primary)] mt-0.5 break-words">{item.question}</p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleToggleFavorite(item.id)}
                        aria-label={isFav ? "Remove from favorites" : "Add to favorites"}
                        className={`rounded-md border px-2 py-1 text-xs ${
                          isFav
                            ? "border-amber-400/40 text-amber-300"
                            : "border-white/10 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                        }`}
                      >
                        {isFav ? "★" : "☆"}
                      </button>
                      <button
                        type="button"
                        onClick={() => copyText(item.question, `hist-${item.id}`, "Copied!")}
                        className="rounded-md border border-white/10 px-2 py-1 text-xs text-[var(--text-muted)] hover:text-[var(--neon-cyan)]"
                      >
                        {copiedKey === `hist-${item.id}` ? "✓" : "Copy"}
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : favoriteItems.length === 0 ? (
            <p className="rounded-xl border border-dashed border-white/15 px-4 py-6 text-center text-xs sm:text-sm text-[var(--text-muted)]">
              No favorites saved yet. Tap <strong>☆ Favorite</strong> on any icebreaker to build your custom meeting
              agenda.
            </p>
          ) : (
            <ul className="space-y-2 max-h-64 overflow-y-auto pr-1" aria-label="Favorite icebreaker questions">
              {favoriteItems.map((item) => {
                const cat = CATEGORY_MAP[item.category];
                return (
                  <li
                    key={item.id}
                    className="flex items-start justify-between gap-3 rounded-xl border border-amber-400/20 bg-[var(--bg-secondary)]/70 px-3.5 py-2.5 text-xs sm:text-sm"
                  >
                    <div className="min-w-0">
                      <span className="text-xs text-amber-300 font-semibold">
                        {cat.emoji} {cat.shortLabel}
                      </span>
                      <p className="text-[var(--text-primary)] mt-0.5 break-words">{item.question}</p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => copyText(item.question, `fav-${item.id}`, "Copied!")}
                        className="rounded-md border border-white/10 px-2 py-1 text-xs text-[var(--text-muted)] hover:text-[var(--neon-cyan)]"
                      >
                        {copiedKey === `fav-${item.id}` ? "✓" : "Copy"}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleToggleFavorite(item.id)}
                        aria-label="Remove favorite"
                        className="rounded-md border border-white/10 px-2 py-1 text-xs text-[var(--text-muted)] hover:text-rose-400"
                      >
                        ✕
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
