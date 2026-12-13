"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  BIBLE_VERSES,
  BIBLE_VERSE_CATEGORIES,
  formatVerseCitation,
  formatVerseCopy,
  verseOfTheDayIndexForDate,
  type BibleVerse,
  type BibleVerseCategoryId,
} from "@/data/bibleVerses";
import { track } from "@/lib/track";

type BatchSize = 1 | 3;
type ActiveTab = "history" | "favorites";

const BATCH_OPTIONS: readonly BatchSize[] = [1, 3];
const FAVORITES_STORAGE_KEY = "rt_bible_verse_favorites_v1";

const CATEGORY_MAP = Object.fromEntries(
  BIBLE_VERSE_CATEGORIES.map((c) => [c.id, c]),
) as Record<BibleVerseCategoryId, (typeof BIBLE_VERSE_CATEGORIES)[number]>;

const VERSE_MAP = Object.fromEntries(
  BIBLE_VERSES.map((v) => [v.id, v]),
) as Record<string, BibleVerse>;

function shuffle<T>(arr: readonly T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function formatVerseBatch(items: BibleVerse[], heading: string): string {
  if (items.length === 1) {
    return formatVerseCopy(items[0]);
  }
  const lines = [
    `${heading} (${items.length} KJV Verses):`,
    "",
    ...items.map((item, idx) => `${idx + 1}. ${formatVerseCopy(item)}`),
    "",
    "Source: https://randomtopics.app/random-bible-verse-generator",
  ];
  return lines.join("\n");
}

interface Props {
  initialDailyIndex: number;
  initialDateLabel: string;
}

export default function RandomBibleVerseGenerator({
  initialDailyIndex,
  initialDateLabel,
}: Props) {
  const safeInitialIdx =
    initialDailyIndex >= 0 && initialDailyIndex < BIBLE_VERSES.length
      ? initialDailyIndex
      : 0;
  const initialVerse = BIBLE_VERSES[safeInitialIdx];

  const [dailyVerse, setDailyVerse] = useState<BibleVerse>(initialVerse);
  const [dateLabel, setDateLabel] = useState<string>(initialDateLabel);
  const [category, setCategory] = useState<BibleVerseCategoryId | "all">("all");
  const [batchSize, setBatchSize] = useState<BatchSize>(1);
  const [drawn, setDrawn] = useState<BibleVerse[]>([initialVerse]);
  const [usedIds, setUsedIds] = useState<string[]>([initialVerse.id]);
  const [history, setHistory] = useState<BibleVerse[]>([initialVerse]);
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState<ActiveTab>("history");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const feedbackTimerRef = useRef<number | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  // Sync Verse of the Day to visitor's local timezone after mount + load saved favorites.
  useEffect(() => {
    const now = new Date();
    const localIdx = verseOfTheDayIndexForDate(now);
    const localLabel = now.toLocaleDateString("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric",
    });
    setDailyVerse(BIBLE_VERSES[localIdx]);
    setDateLabel(localLabel);

    try {
      const raw = window.localStorage.getItem(FAVORITES_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        setFavoriteIds(
          parsed.filter(
            (id): id is string =>
              typeof id === "string" && Boolean(VERSE_MAP[id]),
          ),
        );
      }
    } catch {
      // Ignore storage errors in restricted browsers.
    }
  }, []);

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
    if (category === "all") return BIBLE_VERSES;
    return BIBLE_VERSES.filter((v) => v.category === category);
  }, [category]);

  const remainingCount = useMemo(() => {
    const usedSet = new Set(usedIds);
    return pool.filter((v) => !usedSet.has(v.id)).length;
  }, [pool, usedIds]);

  const favoriteItems = useMemo(
    () =>
      favoriteIds
        .map((id) => VERSE_MAP[id])
        .filter((v): v is BibleVerse => Boolean(v)),
    [favoriteIds],
  );

  const favoriteSet = useMemo(() => new Set(favoriteIds), [favoriteIds]);

  const drawVerses = useCallback(
    (
      targetCategory: BibleVerseCategoryId | "all",
      count: BatchSize,
      currentUsed: string[],
      emitTrack: boolean,
    ) => {
      const targetPool =
        targetCategory === "all"
          ? BIBLE_VERSES
          : BIBLE_VERSES.filter((v) => v.category === targetCategory);
      if (targetPool.length === 0) return;

      const usedSet = new Set(currentUsed);
      const fresh = shuffle(targetPool.filter((v) => !usedSet.has(v.id)));
      const picks: BibleVerse[] = [];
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
        const refill = shuffle(targetPool.filter((v) => !pickedIds.has(v.id)));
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
        return [...picks, ...prev.filter((item) => !seen.has(item.id))].slice(
          0,
          60,
        );
      });

      if (reshuffled) {
        showFeedback("All verses in this topic drawn — deck reshuffled!");
      }
      if (emitTrack) {
        track("generate_success", {
          generator: "random-bible-verse-generator",
          category: targetCategory,
          count: picks.length,
        });
      }
    },
    [showFeedback],
  );

  const handleCategoryChange = (nextCategory: BibleVerseCategoryId | "all") => {
    setCategory(nextCategory);
    drawVerses(nextCategory, batchSize, usedIds, true);
  };

  const handleBatchChange = (nextBatch: BatchSize) => {
    setBatchSize(nextBatch);
    drawVerses(category, nextBatch, usedIds, true);
  };

  const handleToggleFavorite = (id: string) => {
    setFavoriteIds((prev) => {
      const exists = prev.includes(id);
      const next = exists ? prev.filter((x) => x !== id) : [id, ...prev];
      persistFavorites(next);
      showFeedback(exists ? "Removed from favorites." : "Saved to favorites!");
      return next;
    });
  };

  const handleResetDeck = () => {
    setUsedIds([]);
    setHistory([]);
    drawVerses(category, batchSize, [], false);
    showFeedback(
      `Deck reset — all ${BIBLE_VERSES.length} KJV verses ready without repeats.`,
    );
  };

  const activeCategoryLabel =
    category === "all"
      ? "Random Bible Verses"
      : `${CATEGORY_MAP[category].label} Bible Verses`;

  const dailyCat = CATEGORY_MAP[dailyVerse.category];
  const dailyFav = favoriteSet.has(dailyVerse.id);

  return (
    <section className="max-w-3xl mx-auto px-4 sm:px-6 pb-8 space-y-5">
      {/* Verse of the Day Card (deterministic by date) */}
      <div
        className="glass-card p-5 sm:p-6 border-[var(--neon-cyan)]/30 bg-[rgba(0,229,255,0.04)]"
        data-verse-of-the-day
      >
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--neon-cyan)]/35 bg-[rgba(0,229,255,0.12)] px-3 py-1 text-xs font-bold uppercase tracking-wider text-[var(--neon-cyan)]">
              ☀️ Verse of the Day
            </span>
            <span className="text-xs text-[var(--text-muted)]">{dateLabel}</span>
          </div>
          <span className="text-xs font-semibold text-[var(--text-secondary)]">
            {dailyCat.emoji} {dailyCat.label}
          </span>
        </div>

        <blockquote className="text-base sm:text-lg leading-relaxed text-[var(--text-primary)] font-medium break-words">
          &ldquo;{dailyVerse.text}&rdquo;
        </blockquote>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm font-bold text-[var(--neon-cyan)]">
            — {formatVerseCitation(dailyVerse)}
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() =>
                copyText(
                  formatVerseCopy(dailyVerse),
                  "daily",
                  "Verse of the Day copied with KJV citation!",
                )
              }
              className="rounded-lg border border-white/15 bg-[var(--bg-secondary)] px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--neon-cyan)]/50 transition-colors"
            >
              {copiedKey === "daily" ? "✓ Copied" : "📋 Copy Verse"}
            </button>
            <button
              type="button"
              onClick={() => handleToggleFavorite(dailyVerse.id)}
              aria-pressed={dailyFav}
              className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                dailyFav
                  ? "border-[var(--neon-yellow)]/60 bg-[rgba(255,215,0,0.12)] text-[var(--neon-yellow)]"
                  : "border-white/15 bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:border-white/30"
              }`}
            >
              {dailyFav ? "★ Saved" : "☆ Save"}
            </button>
          </div>
        </div>
      </div>

      {/* Main Random Generator Card */}
      <div className="glass-card p-5 sm:p-7 space-y-5">
        {/* 1. Topic Filter */}
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
            <span className="text-xs font-bold uppercase tracking-widest text-[var(--text-muted)]">
              1. Pick a Topic
            </span>
            <span className="text-xs text-[var(--text-muted)]">
              {remainingCount} of {pool.length} fresh in deck
            </span>
          </div>
          <div
            className="flex flex-wrap gap-2"
            role="group"
            aria-label="Bible verse topics"
          >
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
              ✨ All ({BIBLE_VERSES.length})
            </button>
            {BIBLE_VERSE_CATEGORIES.map((cat) => {
              const count = BIBLE_VERSES.filter(
                (v) => v.category === cat.id,
              ).length;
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
                  {cat.emoji} {cat.label} ({count})
                </button>
              );
            })}
          </div>
        </div>

        {/* 2. Draw Mode + Primary Action */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-widest text-[var(--text-muted)] mr-1">
              2. Draw:
            </span>
            {BATCH_OPTIONS.map((size) => {
              const active = batchSize === size;
              return (
                <button
                  key={size}
                  type="button"
                  onClick={() => handleBatchChange(size)}
                  aria-pressed={active}
                  className={`rounded-xl px-3.5 py-2 text-xs sm:text-sm font-semibold border transition-all ${
                    active
                      ? "border-[var(--neon-pink)] bg-[rgba(255,45,149,0.14)] text-[var(--text-primary)]"
                      : "border-white/10 bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:border-white/25"
                  }`}
                >
                  {size === 1 ? "1 Verse" : "3 Verses"}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => drawVerses(category, batchSize, usedIds, true)}
              className="flex-1 sm:flex-initial rounded-xl bg-gradient-to-r from-[var(--neon-cyan)] to-[var(--neon-pink)] px-5 py-2.5 text-sm font-bold text-[#07070c] shadow-lg hover:opacity-95 active:scale-[0.99] transition-all"
            >
              🎲 {batchSize === 1 ? "New Random Verse" : "Draw 3 Verses"}
            </button>
            <button
              type="button"
              onClick={() =>
                copyText(
                  formatVerseBatch(drawn, activeCategoryLabel),
                  "batch",
                  drawn.length === 1
                    ? "Verse copied with KJV citation!"
                    : `Copied all ${drawn.length} verses with KJV citations!`,
                )
              }
              className="rounded-xl border border-white/15 bg-[var(--bg-secondary)] px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-[var(--text-primary)] hover:border-[var(--neon-cyan)]/50 transition-colors"
            >
              {copiedKey === "batch"
                ? "✓ Copied"
                : drawn.length === 1
                  ? "📋 Copy Verse"
                  : "📋 Copy All 3"}
            </button>
          </div>
        </div>

        {/* Status Toast */}
        {feedback && (
          <div
            role="status"
            aria-live="polite"
            className="rounded-xl border border-[var(--neon-cyan)]/35 bg-[rgba(0,229,255,0.08)] px-3.5 py-2 text-xs sm:text-sm font-medium text-[var(--neon-cyan)]"
          >
            {feedback}
          </div>
        )}

        {/* Drawn Result Card(s) */}
        <div className="space-y-3" data-drawn-verses>
          {drawn.map((verse, idx) => {
            const cat = CATEGORY_MAP[verse.category];
            const isFav = favoriteSet.has(verse.id);
            const copyId = `drawn-${verse.id}`;
            return (
              <article
                key={verse.id}
                className="rounded-2xl border border-white/12 bg-[var(--bg-secondary)] p-4 sm:p-6 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    {drawn.length > 1 && (
                      <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-white/10 font-bold text-[var(--text-primary)]">
                        {idx + 1}
                      </span>
                    )}
                    <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 font-semibold text-[var(--text-secondary)]">
                      {cat.emoji} {cat.label}
                    </span>
                    <span className="text-[var(--text-muted)]">
                      {verse.testament}
                    </span>
                  </div>
                  <span className="text-xs font-semibold text-[var(--text-muted)]">
                    Public Domain · KJV
                  </span>
                </div>

                <blockquote
                  className={`${
                    drawn.length === 1
                      ? "text-lg sm:text-xl leading-relaxed"
                      : "text-base sm:text-lg leading-relaxed"
                  } text-[var(--text-primary)] font-medium break-words`}
                >
                  &ldquo;{verse.text}&rdquo;
                </blockquote>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <cite className="not-italic text-sm sm:text-base font-bold text-[var(--neon-cyan)]">
                    — {formatVerseCitation(verse)}
                  </cite>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        copyText(
                          formatVerseCopy(verse),
                          copyId,
                          `Copied ${formatVerseCitation(verse)}!`,
                        )
                      }
                      className="rounded-lg border border-white/15 bg-white/[0.03] px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--neon-cyan)]/50 transition-colors"
                    >
                      {copiedKey === copyId ? "✓ Copied" : "📋 Copy"}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleFavorite(verse.id)}
                      aria-pressed={isFav}
                      className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                        isFav
                          ? "border-[var(--neon-yellow)]/60 bg-[rgba(255,215,0,0.12)] text-[var(--neon-yellow)]"
                          : "border-white/15 bg-white/[0.03] text-[var(--text-secondary)] hover:border-white/30"
                      }`}
                    >
                      {isFav ? "★ Saved" : "☆ Favorite"}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* History & Favorites Drawer */}
        <div className="border-t border-white/10 pt-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "history"}
                onClick={() => setActiveTab("history")}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold border transition-colors ${
                  activeTab === "history"
                    ? "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.12)] text-[var(--neon-cyan)]"
                    : "border-white/10 bg-[var(--bg-secondary)] text-[var(--text-secondary)]"
                }`}
              >
                🕒 History ({history.length})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "favorites"}
                onClick={() => setActiveTab("favorites")}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold border transition-colors ${
                  activeTab === "favorites"
                    ? "border-[var(--neon-yellow)] bg-[rgba(255,215,0,0.12)] text-[var(--neon-yellow)]"
                    : "border-white/10 bg-[var(--bg-secondary)] text-[var(--text-secondary)]"
                }`}
              >
                ★ Favorites ({favoriteItems.length})
              </button>
            </div>

            <div className="flex items-center gap-2">
              {activeTab === "favorites" && favoriteItems.length > 0 && (
                <button
                  type="button"
                  onClick={() =>
                    copyText(
                      formatVerseBatch(favoriteItems, "Favorite Bible Verses"),
                      "favorites",
                      `Copied ${favoriteItems.length} favorite verse${favoriteItems.length === 1 ? "" : "s"}!`,
                    )
                  }
                  className="rounded-lg border border-white/15 bg-[var(--bg-secondary)] px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--neon-cyan)]/50 transition-colors"
                >
                  {copiedKey === "favorites" ? "✓ Copied" : "📋 Copy Favorites"}
                </button>
              )}
              <button
                type="button"
                onClick={handleResetDeck}
                className="rounded-lg border border-white/10 bg-[var(--bg-secondary)] px-3 py-1.5 text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:border-white/25 transition-colors"
              >
                ↻ Reset Deck
              </button>
            </div>
          </div>

          {activeTab === "history" ? (
            <ul className="space-y-2 max-h-64 overflow-y-auto pr-1">
              {history.map((item) => {
                const cat = CATEGORY_MAP[item.category];
                const isFav = favoriteSet.has(item.id);
                const key = `hist-${item.id}`;
                return (
                  <li
                    key={item.id}
                    className="rounded-xl border border-white/10 bg-[var(--bg-secondary)] px-3.5 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[var(--neon-cyan)]">
                        {cat.emoji} {formatVerseCitation(item)}
                      </p>
                      <p className="text-xs sm:text-sm text-[var(--text-secondary)] line-clamp-2 break-words mt-0.5">
                        &ldquo;{item.text}&rdquo;
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          copyText(
                            formatVerseCopy(item),
                            key,
                            `Copied ${formatVerseCitation(item)}!`,
                          )
                        }
                        className="rounded-lg border border-white/10 px-2.5 py-1 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-white/25"
                      >
                        {copiedKey === key ? "✓" : "Copy"}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleToggleFavorite(item.id)}
                        aria-label={
                          isFav ? "Remove from favorites" : "Save to favorites"
                        }
                        className={`rounded-lg border px-2.5 py-1 text-xs font-semibold ${
                          isFav
                            ? "border-[var(--neon-yellow)]/50 text-[var(--neon-yellow)]"
                            : "border-white/10 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                        }`}
                      >
                        {isFav ? "★" : "☆"}
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : favoriteItems.length === 0 ? (
            <p className="rounded-xl border border-white/10 bg-[var(--bg-secondary)] p-4 text-xs sm:text-sm text-[var(--text-muted)] text-center">
              No saved verses yet. Tap <strong>☆ Favorite</strong> on any verse
              to keep a personal reading list in this browser.
            </p>
          ) : (
            <ul className="space-y-2 max-h-64 overflow-y-auto pr-1">
              {favoriteItems.map((item) => {
                const cat = CATEGORY_MAP[item.category];
                const key = `fav-${item.id}`;
                return (
                  <li
                    key={item.id}
                    className="rounded-xl border border-white/10 bg-[var(--bg-secondary)] px-3.5 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[var(--neon-cyan)]">
                        {cat.emoji} {formatVerseCitation(item)}
                      </p>
                      <p className="text-xs sm:text-sm text-[var(--text-secondary)] line-clamp-2 break-words mt-0.5">
                        &ldquo;{item.text}&rdquo;
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          copyText(
                            formatVerseCopy(item),
                            key,
                            `Copied ${formatVerseCitation(item)}!`,
                          )
                        }
                        className="rounded-lg border border-white/10 px-2.5 py-1 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-white/25"
                      >
                        {copiedKey === key ? "✓" : "Copy"}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleToggleFavorite(item.id)}
                        aria-label="Remove from favorites"
                        className="rounded-lg border border-[var(--neon-yellow)]/50 px-2.5 py-1 text-xs font-semibold text-[var(--neon-yellow)]"
                      >
                        ★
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
