"use client";

import {
  useCallback,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import {
  PARAGRAPHS,
  PARAGRAPH_CATEGORIES,
  computeParagraphStats,
  countCharacters,
  countSentences,
  countWords,
  formatParagraphsHtml,
  formatParagraphsPlainText,
  type ParagraphCategoryId,
  type ParagraphItem,
} from "@/data/paragraphs";
import { track } from "@/lib/track";

type BatchSize = 1 | 3 | 5;
type ActiveTab = "history" | "favorites";

const BATCH_OPTIONS: readonly BatchSize[] = [1, 3, 5];
const FAVORITES_STORAGE_KEY = "rt_random_paragraph_favorites_v1";
const FAVORITES_CHANGE_EVENT = "rt-random-paragraph-favorites-change";
const EMPTY_FAVORITES: readonly string[] = [];

let cachedFavRaw: string | null = null;
let cachedFavList: readonly string[] = EMPTY_FAVORITES;

function readFavoritesSnapshot(): readonly string[] {
  try {
    const raw = window.localStorage.getItem(FAVORITES_STORAGE_KEY);
    if (raw === cachedFavRaw) return cachedFavList;
    cachedFavRaw = raw;
    if (!raw) {
      cachedFavList = EMPTY_FAVORITES;
      return cachedFavList;
    }
    const parsed = JSON.parse(raw);
    cachedFavList = Array.isArray(parsed)
      ? parsed.filter(
          (id): id is string =>
            typeof id === "string" && Boolean(PARAGRAPH_MAP[id]),
        )
      : EMPTY_FAVORITES;
    return cachedFavList;
  } catch {
    return EMPTY_FAVORITES;
  }
}

function getServerFavoritesSnapshot(): readonly string[] {
  return EMPTY_FAVORITES;
}

function subscribeFavorites(callback: () => void): () => void {
  const onStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === FAVORITES_STORAGE_KEY) {
      callback();
    }
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(FAVORITES_CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(FAVORITES_CHANGE_EVENT, callback);
  };
}

const CATEGORY_MAP = Object.fromEntries(
  PARAGRAPH_CATEGORIES.map((c) => [c.id, c]),
) as Record<ParagraphCategoryId, (typeof PARAGRAPH_CATEGORIES)[number]>;

const PARAGRAPH_MAP = Object.fromEntries(
  PARAGRAPHS.map((p) => [p.id, p]),
) as Record<string, ParagraphItem>;

function shuffle<T>(arr: readonly T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export default function RandomParagraphGenerator() {
  const initialParagraph = PARAGRAPHS[0];

  const [category, setCategory] = useState<ParagraphCategoryId | "all">("all");
  const [batchSize, setBatchSize] = useState<BatchSize>(1);
  const [drawn, setDrawn] = useState<ParagraphItem[]>([initialParagraph]);
  const [usedIds, setUsedIds] = useState<string[]>([initialParagraph.id]);
  const [history, setHistory] = useState<ParagraphItem[]>([initialParagraph]);
  const favoriteIds = useSyncExternalStore(
    subscribeFavorites,
    readFavoritesSnapshot,
    getServerFavoritesSnapshot,
  );
  const [activeTab, setActiveTab] = useState<ActiveTab>("history");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const feedbackTimerRef = useRef<number | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  const persistFavorites = useCallback((next: string[]) => {
    try {
      const serialized = JSON.stringify(next);
      window.localStorage.setItem(FAVORITES_STORAGE_KEY, serialized);
      cachedFavRaw = serialized;
      cachedFavList = next;
      window.dispatchEvent(new Event(FAVORITES_CHANGE_EVENT));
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
    if (category === "all") return PARAGRAPHS;
    return PARAGRAPHS.filter((p) => p.category === category);
  }, [category]);

  const remainingCount = useMemo(() => {
    const usedSet = new Set(usedIds);
    return pool.filter((p) => !usedSet.has(p.id)).length;
  }, [pool, usedIds]);

  const liveStats = useMemo(() => computeParagraphStats(drawn), [drawn]);

  const favoriteItems = useMemo(
    () =>
      favoriteIds
        .map((id) => PARAGRAPH_MAP[id])
        .filter((p): p is ParagraphItem => Boolean(p)),
    [favoriteIds],
  );

  const favoriteSet = useMemo(() => new Set(favoriteIds), [favoriteIds]);

  const drawParagraphs = useCallback(
    (
      targetCategory: ParagraphCategoryId | "all",
      count: BatchSize,
      currentUsed: string[],
      emitTrack: boolean,
    ) => {
      const targetPool =
        targetCategory === "all"
          ? PARAGRAPHS
          : PARAGRAPHS.filter((p) => p.category === targetCategory);
      if (targetPool.length === 0) return;

      const usedSet = new Set(currentUsed);
      const fresh = shuffle(targetPool.filter((p) => !usedSet.has(p.id)));
      const picks: ParagraphItem[] = [];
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
        const refill = shuffle(targetPool.filter((p) => !pickedIds.has(p.id)));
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
        showFeedback("All paragraphs in this category drawn — deck reshuffled!");
      }
      if (emitTrack) {
        track("generate_success", {
          generator: "random-paragraph-generator",
          category: targetCategory,
          count: picks.length,
        });
      }
    },
    [showFeedback],
  );

  const handleCategoryChange = (nextCategory: ParagraphCategoryId | "all") => {
    setCategory(nextCategory);
    drawParagraphs(nextCategory, batchSize, usedIds, true);
  };

  const handleBatchChange = (nextBatch: BatchSize) => {
    setBatchSize(nextBatch);
    drawParagraphs(category, nextBatch, usedIds, true);
  };

  const handleToggleFavorite = (id: string) => {
    const exists = favoriteIds.includes(id);
    const next = exists
      ? favoriteIds.filter((x) => x !== id)
      : [id, ...favoriteIds];
    persistFavorites(next);
    showFeedback(
      exists
        ? "Removed paragraph from favorites."
        : "Saved paragraph to favorites!",
    );
  };

  const handleResetDeck = () => {
    setUsedIds([]);
    setHistory([]);
    drawParagraphs(category, batchSize, [], false);
    showFeedback(
      `Deck reset — all ${PARAGRAPHS.length} original paragraphs ready without repeats.`,
    );
  };

  return (
    <section className="max-w-3xl mx-auto px-4 sm:px-6 pb-8 space-y-5">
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
            aria-label="Paragraph categories"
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
              ✨ All ({PARAGRAPHS.length})
            </button>
            {PARAGRAPH_CATEGORIES.map((cat) => {
              const count = PARAGRAPHS.filter((p) => p.category === cat.id).length;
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

        {/* 2. Paragraph Count + Generate & Export Actions */}
        <div className="space-y-3 pt-1">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div
              className="flex flex-wrap items-center gap-2"
              role="group"
              aria-label="Paragraph count"
            >
              <span className="text-xs font-bold uppercase tracking-widest text-[var(--text-muted)] mr-1">
                2. Count:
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
                    {size === 1 ? "1 Paragraph" : `${size} Paragraphs`}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => drawParagraphs(category, batchSize, usedIds, true)}
              data-generate-paragraphs
              className="rounded-xl bg-gradient-to-r from-[var(--neon-cyan)] to-[var(--neon-pink)] px-5 py-2.5 text-sm font-bold text-[#07070c] shadow-lg hover:opacity-95 active:scale-[0.99] transition-all"
            >
              🎲{" "}
              {batchSize === 1
                ? "Generate Paragraph"
                : `Generate ${batchSize} Paragraphs`}
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() =>
                copyText(
                  formatParagraphsPlainText(drawn),
                  "copy-plain",
                  `Copied ${drawn.length} paragraph${drawn.length === 1 ? "" : "s"} as plain text!`,
                )
              }
              data-copy-plain
              className="rounded-xl border border-white/15 bg-[var(--bg-secondary)] px-3.5 py-2 text-xs sm:text-sm font-semibold text-[var(--text-primary)] hover:border-[var(--neon-cyan)]/50 transition-colors"
            >
              {copiedKey === "copy-plain"
                ? "✓ Copied Plain Text"
                : "📋 Copy Plain Text"}
            </button>
            <button
              type="button"
              onClick={() =>
                copyText(
                  formatParagraphsHtml(drawn),
                  "copy-html",
                  `Copied ${drawn.length} paragraph${drawn.length === 1 ? "" : "s"} as HTML <p> tags!`,
                )
              }
              data-copy-html
              className="rounded-xl border border-white/15 bg-[var(--bg-secondary)] px-3.5 py-2 text-xs sm:text-sm font-semibold text-[var(--text-primary)] hover:border-[var(--neon-cyan)]/50 transition-colors"
            >
              {copiedKey === "copy-html"
                ? "✓ Copied HTML <p>"
                : "</> Copy HTML <p>"}
            </button>
          </div>
        </div>

        {/* Live Word / Sentence / Character Counter */}
        <div
          className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 rounded-2xl border border-white/10 bg-[var(--bg-secondary)]/80 p-3.5"
          data-paragraph-stats
        >
          <div className="rounded-xl bg-white/[0.03] px-3 py-2 text-center">
            <p className="text-lg sm:text-xl font-extrabold text-[var(--neon-cyan)] tabular-nums">
              {liveStats.paragraphs}
            </p>
            <p className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
              {liveStats.paragraphs === 1 ? "Paragraph" : "Paragraphs"}
            </p>
          </div>
          <div className="rounded-xl bg-white/[0.03] px-3 py-2 text-center">
            <p className="text-lg sm:text-xl font-extrabold text-[var(--text-primary)] tabular-nums">
              {liveStats.words}
            </p>
            <p className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
              Words
            </p>
          </div>
          <div className="rounded-xl bg-white/[0.03] px-3 py-2 text-center">
            <p className="text-lg sm:text-xl font-extrabold text-[var(--text-primary)] tabular-nums">
              {liveStats.sentences}
            </p>
            <p className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
              Sentences
            </p>
          </div>
          <div className="rounded-xl bg-white/[0.03] px-3 py-2 text-center">
            <p className="text-lg sm:text-xl font-extrabold text-[var(--text-primary)] tabular-nums">
              {liveStats.characters}
            </p>
            <p className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
              Characters
            </p>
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

        {/* Drawn Paragraph Cards */}
        <div className="space-y-3.5" data-drawn-paragraphs>
          {drawn.map((para, idx) => {
            const cat = CATEGORY_MAP[para.category];
            const isFav = favoriteSet.has(para.id);
            const plainKey = `plain-${para.id}`;
            const htmlKey = `html-${para.id}`;
            const words = countWords(para.text);
            const sentences = countSentences(para.text);
            const chars = countCharacters(para.text);

            return (
              <article
                key={para.id}
                className="rounded-2xl border border-white/12 bg-[var(--bg-secondary)] p-4 sm:p-6 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2 text-xs min-w-0">
                    {drawn.length > 1 && (
                      <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white/10 font-bold text-[var(--text-primary)]">
                        {idx + 1}
                      </span>
                    )}
                    <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 font-semibold text-[var(--text-secondary)]">
                      {cat.emoji} {cat.label}
                    </span>
                    <span className="text-xs font-semibold text-[var(--neon-cyan)] truncate">
                      {para.title}
                    </span>
                  </div>
                  <span className="text-[11px] font-medium text-[var(--text-muted)] tabular-nums">
                    {words} words · {sentences} sentences · {chars} chars
                  </span>
                </div>

                <p className="text-sm sm:text-base leading-relaxed text-[var(--text-primary)] break-words">
                  {para.text}
                </p>

                <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() =>
                      copyText(
                        para.text,
                        plainKey,
                        `Copied "${para.title}" as plain text!`,
                      )
                    }
                    className="rounded-lg border border-white/15 bg-white/[0.03] px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--neon-cyan)]/50 transition-colors"
                  >
                    {copiedKey === plainKey ? "✓ Copied" : "📋 Copy"}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      copyText(
                        formatParagraphsHtml([para]),
                        htmlKey,
                        `Copied "${para.title}" as HTML <p>!`,
                      )
                    }
                    className="rounded-lg border border-white/15 bg-white/[0.03] px-3 py-1.5 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--neon-cyan)]/50 transition-colors"
                  >
                    {copiedKey === htmlKey ? "✓ <p>" : "</> <p>"}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleToggleFavorite(para.id)}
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

            <div className="flex flex-wrap items-center gap-2">
              {activeTab === "favorites" && favoriteItems.length > 0 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      copyText(
                        formatParagraphsPlainText(favoriteItems),
                        "fav-plain",
                        `Copied ${favoriteItems.length} favorite paragraph${favoriteItems.length === 1 ? "" : "s"}!`,
                      )
                    }
                    className="rounded-lg border border-white/15 bg-[var(--bg-secondary)] px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--neon-cyan)]/50 transition-colors"
                  >
                    {copiedKey === "fav-plain" ? "✓ Copied" : "📋 Copy Favorites"}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      copyText(
                        formatParagraphsHtml(favoriteItems),
                        "fav-html",
                        `Copied ${favoriteItems.length} favorite paragraph${favoriteItems.length === 1 ? "" : "s"} as HTML <p>!`,
                      )
                    }
                    className="rounded-lg border border-white/15 bg-[var(--bg-secondary)] px-3 py-1.5 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--neon-cyan)]/50 transition-colors"
                  >
                    {copiedKey === "fav-html" ? "✓ HTML" : "</> HTML"}
                  </button>
                </>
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
                        {cat.emoji} {item.title}{" "}
                        <span className="font-normal text-[var(--text-muted)]">
                          · {countWords(item.text)}w
                        </span>
                      </p>
                      <p className="text-xs sm:text-sm text-[var(--text-secondary)] line-clamp-2 break-words mt-0.5">
                        {item.text}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          copyText(
                            item.text,
                            key,
                            `Copied "${item.title}"!`,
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
              No saved paragraphs yet. Tap <strong>☆ Favorite</strong> on any
              paragraph to keep a personal shortlist in this browser.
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
                        {cat.emoji} {item.title}{" "}
                        <span className="font-normal text-[var(--text-muted)]">
                          · {countWords(item.text)}w
                        </span>
                      </p>
                      <p className="text-xs sm:text-sm text-[var(--text-secondary)] line-clamp-2 break-words mt-0.5">
                        {item.text}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          copyText(
                            item.text,
                            key,
                            `Copied "${item.title}"!`,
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
