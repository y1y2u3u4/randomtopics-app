"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import {
  CELEBRITIES,
  CELEBRITY_CATEGORIES,
  drawCelebrities,
  filterCelebrities,
  formatCelebritiesCopyText,
  type CelebrityCategory,
  type CelebrityEntry,
} from "@/data/celebrities";
import { track } from "@/lib/track";

const STORAGE_KEY = "rt_celebrity_favorites_v1";
const STORAGE_CHANGE_EVENT = "rt:celebrity-favorites-change";

function subscribeFavorites(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const onStorage = (e: StorageEvent) => {
    if (e.key === null || e.key === STORAGE_KEY) callback();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(STORAGE_CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(STORAGE_CHANGE_EVENT, callback);
  };
}

function getFavoritesSnapshot(): string {
  try {
    return window.localStorage.getItem(STORAGE_KEY) ?? "[]";
  } catch {
    return "[]";
  }
}

function getServerFavoritesSnapshot(): string {
  return "[]";
}

function writeFavorites(next: CelebrityEntry[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event(STORAGE_CHANGE_EVENT));
  } catch {
    // Ignore storage quota or private-mode restrictions
  }
}

function parseFavorites(raw: string): CelebrityEntry[] {
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (x): x is CelebrityEntry =>
        Boolean(x) &&
        typeof x.id === "string" &&
        typeof x.name === "string" &&
        typeof x.bio === "string",
    );
  } catch {
    return [];
  }
}

const CATEGORY_BADGE: Record<CelebrityCategory, string> = {
  Actors: "bg-sky-500/15 text-sky-300 border-sky-400/35",
  Musicians: "bg-fuchsia-500/15 text-fuchsia-300 border-fuchsia-400/35",
  Athletes: "bg-emerald-500/15 text-emerald-300 border-emerald-400/35",
  Icons: "bg-amber-500/15 text-amber-300 border-amber-400/35",
  Historical: "bg-violet-500/15 text-violet-300 border-violet-400/35",
};

const INITIAL_CELEBRITIES: CelebrityEntry[] = [
  CELEBRITIES.find((c) => c.name === "Tom Hanks") ?? CELEBRITIES[0],
  CELEBRITIES.find((c) => c.name === "Taylor Swift") ?? CELEBRITIES[1],
  CELEBRITIES.find((c) => c.name === "Michael Jordan") ?? CELEBRITIES[2],
  CELEBRITIES.find((c) => c.name === "Albert Einstein") ?? CELEBRITIES[3],
  CELEBRITIES.find((c) => c.name === "Hayao Miyazaki") ?? CELEBRITIES[4],
  CELEBRITIES.find((c) => c.name === "Serena Williams") ?? CELEBRITIES[5],
];

export default function RandomCelebrityGenerator() {
  const [category, setCategory] = useState<CelebrityCategory | "all">("all");
  const [count, setCount] = useState<number>(6);
  const [noRepeat, setNoRepeat] = useState<boolean>(true);
  const [showPartyHints, setShowPartyHints] = useState<boolean>(true);

  const [results, setResults] = useState<CelebrityEntry[]>(INITIAL_CELEBRITIES);
  const [usedIds, setUsedIds] = useState<string[]>(INITIAL_CELEBRITIES.map((c) => c.id));
  const rawFavorites = useSyncExternalStore(
    subscribeFavorites,
    getFavoritesSnapshot,
    getServerFavoritesSnapshot,
  );
  const favorites = useMemo(() => parseFavorites(rawFavorites), [rawFavorites]);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const feedbackTimerRef = useRef<number | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (feedbackTimerRef.current) window.clearTimeout(feedbackTimerRef.current);
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  const showFeedback = useCallback((msg: string) => {
    setFeedback(msg);
    if (feedbackTimerRef.current) window.clearTimeout(feedbackTimerRef.current);
    feedbackTimerRef.current = window.setTimeout(() => setFeedback(null), 2400);
  }, []);

  const pool = useMemo(() => filterCelebrities(category), [category]);

  const remainingCount = useMemo(() => {
    const usedSet = new Set(usedIds);
    return pool.filter((item) => !usedSet.has(item.id)).length;
  }, [pool, usedIds]);

  const favoriteIds = useMemo(() => new Set(favorites.map((f) => f.id)), [favorites]);

  const handleGenerate = useCallback(
    (overrideCategory?: CelebrityCategory | "all", overrideCount?: number) => {
      const activeCat = overrideCategory ?? category;
      const activePool = filterCelebrities(activeCat);
      const target = Math.max(1, Math.min(10, overrideCount ?? count));
      const { drawn, nextUsed, reshuffled } = drawCelebrities(
        activePool,
        target,
        usedIds,
        noRepeat,
      );
      setResults(drawn);
      setUsedIds(nextUsed);
      if (reshuffled) {
        showFeedback("Every matching figure shown — reshuffled a fresh deck!");
      }
      track("generate_success", {
        tool_type: "random_celebrity_generator",
        category: activeCat,
        count: drawn.length,
      });
    },
    [category, count, usedIds, noRepeat, showFeedback],
  );

  const handleRerollOne = useCallback(
    (index: number) => {
      const currentIds = new Set(results.map((r) => r.id));
      const exclude = noRepeat
        ? Array.from(new Set([...usedIds, ...currentIds]))
        : Array.from(currentIds);
      const { drawn, nextUsed } = drawCelebrities(pool, 1, exclude, true);
      const replacement = drawn[0];
      if (!replacement) return;
      setResults((prev) => prev.map((item, i) => (i === index ? replacement : item)));
      setUsedIds(nextUsed);
      track("generate_success", {
        tool_type: "random_celebrity_generator",
        category,
        count: 1,
        single_reroll: true,
      });
    },
    [results, usedIds, noRepeat, pool, category],
  );

  const handleCopyOne = useCallback(
    async (item: CelebrityEntry) => {
      try {
        const text = `${item.name} (${item.category} · ${item.era} · ${item.field}) — ${item.bio}`;
        await navigator.clipboard.writeText(text);
        setCopiedId(item.id);
        if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
        copyTimerRef.current = window.setTimeout(() => setCopiedId(null), 1500);
        showFeedback(`Copied "${item.name}" to clipboard!`);
        track("copy_result", { tool_type: "random_celebrity_generator", single: true });
      } catch {
        showFeedback("Copy failed — select text manually.");
      }
    },
    [showFeedback],
  );

  const handleCopyAll = useCallback(async () => {
    if (results.length === 0) return;
    try {
      await navigator.clipboard.writeText(formatCelebritiesCopyText(results));
      showFeedback(`Copied ${results.length} celebrities to clipboard!`);
      track("copy_result", { tool_type: "random_celebrity_generator", single: false });
    } catch {
      showFeedback("Copy failed — select text manually.");
    }
  }, [results, showFeedback]);

  const handleToggleFavorite = useCallback(
    (item: CelebrityEntry) => {
      const exists = favorites.some((f) => f.id === item.id);
      if (exists) {
        writeFavorites(favorites.filter((f) => f.id !== item.id));
        showFeedback(`Removed "${item.name}" from saved list.`);
      } else {
        writeFavorites([item, ...favorites]);
        showFeedback(`Saved "${item.name}" to your shortlist!`);
      }
    },
    [favorites, showFeedback],
  );

  const handleCopyFavorites = useCallback(async () => {
    if (favorites.length === 0) return;
    try {
      await navigator.clipboard.writeText(formatCelebritiesCopyText(favorites));
      showFeedback(`Copied ${favorites.length} saved celebrities!`);
      track("copy_result", { tool_type: "random_celebrity_generator", favorites: true });
    } catch {
      showFeedback("Copy failed — select text manually.");
    }
  }, [favorites, showFeedback]);

  const handleReset = useCallback(() => {
    setCategory("all");
    setCount(6);
    setUsedIds([]);
    setResults(INITIAL_CELEBRITIES);
    showFeedback("Filters and draw deck reset.");
  }, [showFeedback]);

  return (
    <section id="tool" className="max-w-4xl mx-auto px-4 sm:px-6 pb-8 scroll-mt-20">
      <div className="glass-card p-4 sm:p-6 flex flex-col gap-5">
        {/* PR #431: Primary Generate CTA stays first (order-1) above filters so it is immediately above the fold and clear of bottom Mediavine adhesion bars on 390px mobile & 1280px desktop. */}
        <div className="order-1 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => handleGenerate()}
              data-celebrity-generate
              className="btn-generate"
            >
              <span aria-hidden="true">🌟</span> Generate Celebrities
            </button>
            <label className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[var(--text-secondary)]">
              <span>Count</span>
              <select
                id="celebrity-count-select"
                value={count}
                onChange={(e) => setCount(Number(e.target.value))}
                aria-label="Number of celebrities to draw"
                className="rounded-xl border border-white/15 bg-slate-950/80 px-2.5 py-2 text-sm text-white focus:border-[var(--neon-cyan)] focus:outline-none"
              >
                {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
            </label>
            <button
              type="button"
              onClick={handleCopyAll}
              data-celebrity-copy-all
              className="rounded-xl border border-white/15 bg-[var(--bg-secondary)] px-3.5 py-2 text-xs sm:text-sm font-bold text-[var(--text-primary)] hover:border-[var(--neon-cyan)]/40 cursor-pointer"
            >
              📋 Copy All
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--text-secondary)]">
            <label className="inline-flex items-center gap-1.5 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={noRepeat}
                onChange={(e) => setNoRepeat(e.target.checked)}
                className="accent-[var(--neon-cyan)]"
              />
              <span>
                No repeats ({remainingCount}/{pool.length} left)
              </span>
            </label>
            <label className="inline-flex items-center gap-1.5 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={showPartyHints}
                onChange={(e) => setShowPartyHints(e.target.checked)}
                className="accent-[var(--neon-cyan)]"
              />
              <span>Party hints</span>
            </label>
            <button
              type="button"
              onClick={handleReset}
              className="text-xs font-semibold text-[var(--text-muted)] hover:text-white underline cursor-pointer"
            >
              Reset
            </button>
          </div>
        </div>

        {/* Category Filter Pills */}
        <div
          className="order-2 flex flex-wrap items-center gap-2"
          role="group"
          aria-label="Celebrity category filter"
        >
          <button
            type="button"
            onClick={() => {
              setCategory("all");
              handleGenerate("all");
            }}
            className={`rounded-full px-3.5 py-1.5 text-xs sm:text-sm font-bold transition-all cursor-pointer ${
              category === "all"
                ? "bg-[var(--neon-cyan)] text-slate-950"
                : "border border-white/15 text-[var(--text-secondary)] hover:border-white/30"
            }`}
          >
            All ({CELEBRITIES.length})
          </button>
          {CELEBRITY_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => {
                setCategory(cat);
                handleGenerate(cat);
              }}
              data-celebrity-category={cat}
              className={`rounded-full px-3.5 py-1.5 text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                category === cat
                  ? "bg-[var(--neon-cyan)] text-slate-950"
                  : "border border-white/15 text-[var(--text-secondary)] hover:border-white/30"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {feedback && (
          <p
            role="status"
            data-celebrity-feedback
            className="order-3 rounded-xl border border-[var(--neon-cyan)]/35 bg-[rgba(0,229,255,0.08)] px-3.5 py-2 text-xs font-semibold text-[var(--neon-cyan)]"
          >
            {feedback}
          </p>
        )}

        {/* Result Cards */}
        <div className="order-4 grid grid-cols-1 md:grid-cols-2 gap-3" data-celebrity-results>
          {results.map((item, index) => {
            const isCopied = copiedId === item.id;
            const isFav = favoriteIds.has(item.id);
            return (
              <div
                key={`${item.id}-${index}`}
                data-celebrity-card={item.id}
                className={`rounded-2xl border p-4 transition-all flex flex-col justify-between gap-3 ${
                  isCopied
                    ? "border-emerald-400/70 bg-emerald-950/30"
                    : "border-white/15 bg-slate-900/90 hover:border-[var(--neon-cyan)]/45"
                }`}
              >
                <div className="space-y-2 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <h2
                      className="text-lg font-extrabold text-white break-words"
                      style={{ fontFamily: "var(--font-display)" }}
                    >
                      {item.name}
                    </h2>
                    <span
                      className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${CATEGORY_BADGE[item.category]}`}
                    >
                      {item.category}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold">
                    <span className="rounded-md bg-white/[0.06] border border-white/10 px-2 py-0.5 text-[var(--neon-cyan)]">
                      ⏳ {item.era}
                    </span>
                    <span className="rounded-md bg-white/[0.06] border border-white/10 px-2 py-0.5 text-amber-300">
                      {item.field}
                    </span>
                  </div>

                  <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                    {item.bio}
                  </p>

                  {showPartyHints && (
                    <p className="rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-1.5 text-[11px] text-[var(--text-muted)]">
                      <strong className="text-[var(--text-primary)]">Charades / Game Tip:</strong>{" "}
                      {item.partyTip}
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-end gap-2 pt-1 border-t border-white/10">
                  <button
                    type="button"
                    onClick={() => handleRerollOne(index)}
                    data-celebrity-reroll-one
                    className="rounded-lg border border-white/15 px-2.5 py-1.5 text-xs font-bold text-[var(--text-secondary)] hover:border-[var(--neon-cyan)]/50 hover:text-[var(--neon-cyan)] cursor-pointer"
                  >
                    ↻ Re-roll
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCopyOne(item)}
                    data-celebrity-copy-one
                    className="rounded-lg border border-white/15 px-2.5 py-1.5 text-xs font-bold text-[var(--text-primary)] hover:border-[var(--neon-cyan)]/50 hover:text-[var(--neon-cyan)] cursor-pointer"
                  >
                    {isCopied ? "✓ Copied" : "Copy"}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleToggleFavorite(item)}
                    data-celebrity-fav-toggle
                    aria-pressed={isFav}
                    className={`rounded-lg border px-2.5 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                      isFav
                        ? "border-amber-400/60 bg-amber-500/15 text-amber-300"
                        : "border-white/15 text-[var(--text-secondary)] hover:border-amber-400/40 hover:text-amber-200"
                    }`}
                  >
                    {isFav ? "★ Saved" : "☆ Save"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Saved Shortlist */}
        <div
          data-celebrity-favorites
          className="order-5 rounded-2xl border border-white/12 bg-slate-950/60 p-4 space-y-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3
              className="text-sm font-bold text-white"
              style={{ fontFamily: "var(--font-display)" }}
            >
              ★ Saved Celebrities ({favorites.length})
            </h3>
            {favorites.length > 0 && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyFavorites}
                  data-celebrity-copy-favorites
                  className="rounded-lg border border-white/15 px-2.5 py-1 text-xs font-bold text-[var(--neon-cyan)] hover:border-[var(--neon-cyan)]/50 cursor-pointer"
                >
                  Copy Shortlist
                </button>
                <button
                  type="button"
                  onClick={() => {
                    writeFavorites([]);
                    showFeedback("Cleared saved celebrities.");
                  }}
                  data-celebrity-clear-favorites
                  className="rounded-lg border border-white/15 px-2.5 py-1 text-xs font-semibold text-[var(--text-muted)] hover:text-rose-300 cursor-pointer"
                >
                  Clear All
                </button>
              </div>
            )}
          </div>

          {favorites.length === 0 ? (
            <p className="text-xs text-[var(--text-muted)]">
              Tap <strong>☆ Save</strong> on any celebrity card above to build a custom Charades,
              Pictionary, or writing cast list saved locally in your browser.
            </p>
          ) : (
            <ul className="space-y-2">
              {favorites.map((fav) => (
                <li
                  key={fav.id}
                  data-celebrity-fav-item={fav.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-slate-900/70 px-3 py-2 text-xs"
                >
                  <div className="min-w-0 flex-1">
                    <span className="font-bold text-white">{fav.name}</span>{" "}
                    <span className="text-[var(--neon-cyan)]">({fav.category})</span>{" "}
                    <span className="text-[var(--text-muted)]">· {fav.field}</span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleCopyOne(fav)}
                      className="text-[var(--neon-cyan)] hover:underline font-semibold cursor-pointer"
                    >
                      Copy
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleFavorite(fav)}
                      className="text-[var(--text-muted)] hover:text-rose-300 font-semibold cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
