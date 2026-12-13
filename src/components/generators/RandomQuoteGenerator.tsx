"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  QUOTES,
  QUOTE_CATEGORIES,
  formatQuoteAttribution,
  formatQuoteCopy,
  quoteOfTheDayIndexForDate,
  type QuoteCategoryId,
  type QuoteItem,
} from "@/data/quotes";
import { track } from "@/lib/track";

type BatchSize = 1 | 5;
type ActiveTab = "history" | "favorites";

const BATCH_OPTIONS: readonly BatchSize[] = [1, 5];
const FAVORITES_STORAGE_KEY = "rt_random_quote_favorites_v1";

const CATEGORY_MAP = Object.fromEntries(
  QUOTE_CATEGORIES.map((c) => [c.id, c]),
) as Record<QuoteCategoryId, (typeof QUOTE_CATEGORIES)[number]>;

const QUOTE_MAP = Object.fromEntries(
  QUOTES.map((q) => [q.id, q]),
) as Record<string, QuoteItem>;

function shuffle<T>(arr: readonly T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function formatQuoteBatch(items: QuoteItem[], heading: string): string {
  if (items.length === 1) {
    return formatQuoteCopy(items[0]);
  }
  const lines = [
    `${heading} (${items.length} Quotes):`,
    "",
    ...items.map((item, idx) => `${idx + 1}. ${formatQuoteCopy(item)}`),
    "",
    "Source: https://randomtopics.app/random-quote-generator",
  ];
  return lines.join("\n");
}

interface Props {
  initialDailyIndex: number;
  initialDateLabel: string;
}

export default function RandomQuoteGenerator({
  initialDailyIndex,
  initialDateLabel,
}: Props) {
  const safeInitialIdx =
    initialDailyIndex >= 0 && initialDailyIndex < QUOTES.length
      ? initialDailyIndex
      : 0;
  const initialQuote = QUOTES[safeInitialIdx];

  const [dailyQuote, setDailyQuote] = useState<QuoteItem>(initialQuote);
  const [dateLabel, setDateLabel] = useState<string>(initialDateLabel);
  const [category, setCategory] = useState<QuoteCategoryId | "all">("all");
  const [batchSize, setBatchSize] = useState<BatchSize>(1);
  const [drawn, setDrawn] = useState<QuoteItem[]>([initialQuote]);
  const [usedIds, setUsedIds] = useState<string[]>([initialQuote.id]);
  const [history, setHistory] = useState<QuoteItem[]>([initialQuote]);
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState<ActiveTab>("history");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const feedbackTimerRef = useRef<number | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  // Sync Quote of the Day to visitor's local timezone after mount + load saved favorites.
  useEffect(() => {
    const now = new Date();
    const localIdx = quoteOfTheDayIndexForDate(now);
    const localLabel = now.toLocaleDateString("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric",
    });
    setDailyQuote(QUOTES[localIdx]);
    setDateLabel(localLabel);

    try {
      const raw = window.localStorage.getItem(FAVORITES_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        setFavoriteIds(
          parsed.filter(
            (id): id is string =>
              typeof id === "string" && Boolean(QUOTE_MAP[id]),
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
    if (category === "all") return QUOTES;
    return QUOTES.filter((q) => q.category === category);
  }, [category]);

  const remainingCount = useMemo(() => {
    const usedSet = new Set(usedIds);
    return pool.filter((q) => !usedSet.has(q.id)).length;
  }, [pool, usedIds]);

  const favoriteItems = useMemo(
    () =>
      favoriteIds
        .map((id) => QUOTE_MAP[id])
        .filter((q): q is QuoteItem => Boolean(q)),
    [favoriteIds],
  );

  const favoriteSet = useMemo(() => new Set(favoriteIds), [favoriteIds]);

  const drawQuotes = useCallback(
    (
      targetCategory: QuoteCategoryId | "all",
      count: BatchSize,
      currentUsed: string[],
      emitTrack: boolean,
    ) => {
      const targetPool =
        targetCategory === "all"
          ? QUOTES
          : QUOTES.filter((q) => q.category === targetCategory);
      if (targetPool.length === 0) return;

      const usedSet = new Set(currentUsed);
      const fresh = shuffle(targetPool.filter((q) => !usedSet.has(q.id)));
      const picks: QuoteItem[] = [];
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
        return [...picks, ...prev.filter((item) => !seen.has(item.id))].slice(
          0,
          60,
        );
      });

      if (reshuffled) {
        showFeedback("All quotes in this category drawn — deck reshuffled!");
      }
      if (emitTrack) {
        track("generate_success", {
          generator: "random-quote-generator",
          category: targetCategory,
          count: picks.length,
        });
      }
    },
    [showFeedback],
  );

  const handleCategoryChange = (nextCategory: QuoteCategoryId | "all") => {
    setCategory(nextCategory);
    drawQuotes(nextCategory, batchSize, usedIds, true);
  };

  const handleBatchChange = (nextBatch: BatchSize) => {
    setBatchSize(nextBatch);
    drawQuotes(category, nextBatch, usedIds, true);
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
    drawQuotes(category, batchSize, [], false);
    showFeedback(
      `Deck reset — all ${QUOTES.length} curated quotes ready without repeats.`,
    );
  };

  const activeCategoryLabel =
    category === "all"
      ? "Random Quotes"
      : `${CATEGORY_MAP[category].label} Quotes`;

  const dailyCat = CATEGORY_MAP[dailyQuote.category];
  const dailyFav = favoriteSet.has(dailyQuote.id);

  return (
    <section className="max-w-3xl mx-auto px-4 sm:px-6 pb-8 space-y-5">
      {/* Quote of the Day Card (deterministic by date) */}
      <div
        className="glass-card p-5 sm:p-6 border-[var(--neon-cyan)]/30 bg-[rgba(0,229,255,0.04)]"
        data-quote-of-the-day
      >
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--neon-cyan)]/35 bg-[rgba(0,229,255,0.12)] px-3 py-1 text-xs font-bold uppercase tracking-wider text-[var(--neon-cyan)]">
              ☀️ Quote of the Day
            </span>
            <span className="text-xs text-[var(--text-muted)]">{dateLabel}</span>
          </div>
          <span className="text-xs font-semibold text-[var(--text-secondary)]">
            {dailyCat.emoji} {dailyCat.label}
          </span>
        </div>

        <blockquote className="text-base sm:text-lg leading-relaxed text-[var(--text-primary)] font-medium break-words">
          &ldquo;{dailyQuote.text}&rdquo;
        </blockquote>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm font-bold text-[var(--neon-cyan)]">
            — {formatQuoteAttribution(dailyQuote)}
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() =>
                copyText(
                  formatQuoteCopy(dailyQuote),
                  "daily",
                  "Quote of the Day copied with author attribution!",
                )
              }
              className="rounded-lg border border-white/15 bg-[var(--bg-secondary)] px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--neon-cyan)]/50 transition-colors"
            >
              {copiedKey === "daily" ? "✓ Copied" : "📋 Copy Quote"}
            </button>
            <button
              type="button"
              onClick={() => handleToggleFavorite(dailyQuote.id)}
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
        {/* 1. Category Filter */}
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
            <span className="text-xs font-bold uppercase tracking-widest text-[var(--text-muted)]">
              1. Pick a Category
            </span>
            <span className="text-xs text-[var(--text-muted)]">
              {remainingCount} of {pool.length} fresh in deck
            </span>
          </div>
          <div
            className="flex flex-wrap gap-2"
            role="group"
            aria-label="Quote categories"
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
              ✨ All ({QUOTES.length})
            </button>
            {QUOTE_CATEGORIES.map((cat) => {
              const count = QUOTES.filter((q) => q.category === cat.id).length;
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
                  {size === 1 ? "1 Quote" : "5 Quotes"}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => drawQuotes(category, batchSize, usedIds, true)}
              className="flex-1 sm:flex-initial rounded-xl bg-gradient-to-r from-[var(--neon-cyan)] to-[var(--neon-pink)] px-5 py-2.5 text-sm font-bold text-[#07070c] shadow-lg hover:opacity-95 active:scale-[0.99] transition-all"
            >
              🎲 {batchSize === 1 ? "New Random Quote" : "Draw 5 Quotes"}
            </button>
            <button
              type="button"
              onClick={() =>
                copyText(
                  formatQuoteBatch(drawn, activeCategoryLabel),
                  "batch",
                  drawn.length === 1
                    ? "Quote copied with author attribution!"
                    : `Copied all ${drawn.length} quotes with authors!`,
                )
              }
              className="rounded-xl border border-white/15 bg-[var(--bg-secondary)] px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-[var(--text-primary)] hover:border-[var(--neon-cyan)]/50 transition-colors"
            >
              {copiedKey === "batch"
                ? "✓ Copied"
                : drawn.length === 1
                  ? "📋 Copy Quote"
                  : "📋 Copy All 5"}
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
        <div className="space-y-3" data-drawn-quotes>
          {drawn.map((quote, idx) => {
            const cat = CATEGORY_MAP[quote.category];
            const isFav = favoriteSet.has(quote.id);
            const copyId = `drawn-${quote.id}`;
            return (
              <article
                key={quote.id}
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
                  </div>
                  {quote.source && (
                    <span className="text-xs font-medium text-[var(--text-muted)] italic">
                      {quote.source}
                    </span>
                  )}
                </div>

                <blockquote
                  className={`${
                    drawn.length === 1
                      ? "text-lg sm:text-xl leading-relaxed"
                      : "text-base sm:text-lg leading-relaxed"
                  } text-[var(--text-primary)] font-medium break-words`}
                >
                  &ldquo;{quote.text}&rdquo;
                </blockquote>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <cite className="not-italic text-sm sm:text-base font-bold text-[var(--neon-cyan)]">
                    — {quote.author}
                  </cite>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        copyText(
                          formatQuoteCopy(quote),
                          copyId,
                          `Copied quote by ${quote.author}!`,
                        )
                      }
                      className="rounded-lg border border-white/15 bg-white/[0.03] px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--neon-cyan)]/50 transition-colors"
                    >
                      {copiedKey === copyId ? "✓ Copied" : "📋 Copy"}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleFavorite(quote.id)}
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
                      formatQuoteBatch(favoriteItems, "Favorite Quotes"),
                      "favorites",
                      `Copied ${favoriteItems.length} favorite quote${favoriteItems.length === 1 ? "" : "s"}!`,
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
                        {cat.emoji} {formatQuoteAttribution(item)}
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
                            formatQuoteCopy(item),
                            key,
                            `Copied quote by ${item.author}!`,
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
              No saved quotes yet. Tap <strong>☆ Favorite</strong> on any quote
              to keep a personal collection in this browser.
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
                        {cat.emoji} {formatQuoteAttribution(item)}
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
                            formatQuoteCopy(item),
                            key,
                            `Copied quote by ${item.author}!`,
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
