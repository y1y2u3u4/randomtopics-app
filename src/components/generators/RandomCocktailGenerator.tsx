"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import {
  COCKTAIL_BASES,
  COCKTAIL_CATEGORIES,
  COCKTAIL_FLAVORS,
  COCKTAIL_METHODS,
  INITIAL_RANDOM_COCKTAILS,
  formatRandomCocktailCopyText,
  generateRandomCocktailBatch,
  getMatchingCocktails,
  type CocktailBase,
  type CocktailCategory,
  type CocktailEntry,
  type CocktailFlavor,
  type CocktailMethod,
} from "@/data/randomCocktails";
import { track } from "@/lib/track";

const STORAGE_KEY = "rt_random_cocktail_favorites_v1";
const STORAGE_CHANGE_EVENT = "rt:random-cocktail-favorites-change";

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

function writeFavorites(next: CocktailEntry[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event(STORAGE_CHANGE_EVENT));
  } catch {
    // Ignore storage errors
  }
}

function parseFavorites(raw: string): CocktailEntry[] {
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (x): x is CocktailEntry =>
        Boolean(x) &&
        typeof x.id === "string" &&
        typeof x.name === "string" &&
        typeof x.category === "string",
    );
  } catch {
    return [];
  }
}

const CATEGORY_BADGE: Record<CocktailCategory, string> = {
  "Classic Spirits": "bg-amber-500/15 text-amber-300 border-amber-400/35",
  "Refreshing & Highball": "bg-sky-500/15 text-sky-300 border-sky-400/35",
  "Tropical & Tiki": "bg-fuchsia-500/15 text-fuchsia-300 border-fuchsia-400/35",
  "Sour & Citrus": "bg-lime-500/15 text-lime-300 border-lime-400/35",
  "Creamy & Dessert": "bg-rose-500/15 text-rose-300 border-rose-400/35",
  "Zero-Proof Mocktails": "bg-emerald-500/15 text-emerald-300 border-emerald-400/35",
};

export default function RandomCocktailGenerator() {
  const [category, setCategory] = useState<CocktailCategory | "all">("all");
  const [base, setBase] = useState<CocktailBase | "all">("all");
  const [flavor, setFlavor] = useState<CocktailFlavor | "all">("all");
  const [method, setMethod] = useState<CocktailMethod | "all">("all");
  const [count, setCount] = useState<number>(6);
  const [noRepeat, setNoRepeat] = useState<boolean>(true);

  const [results, setResults] = useState<CocktailEntry[]>([...INITIAL_RANDOM_COCKTAILS]);
  const [history, setHistory] = useState<CocktailEntry[]>([]);
  const [usedKeys, setUsedKeys] = useState<string[]>(
    INITIAL_RANDOM_COCKTAILS.map((c) => c.name.toLowerCase()),
  );

  const rawFavorites = useSyncExternalStore(
    subscribeFavorites,
    getFavoritesSnapshot,
    getServerFavoritesSnapshot,
  );
  const favorites = useMemo(() => parseFavorites(rawFavorites), [rawFavorites]);
  const favoriteIds = useMemo(() => new Set(favorites.map((c) => c.id)), [favorites]);

  const matchingCount = useMemo(
    () => getMatchingCocktails({ category, base, flavor, method }).length,
    [category, base, flavor, method],
  );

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

  const handleGenerate = useCallback(() => {
    const { drawn, nextUsed } = generateRandomCocktailBatch(
      { category, base, flavor, method },
      count,
      usedKeys,
      noRepeat,
    );
    setResults(drawn);
    setUsedKeys(nextUsed.slice(-120));
    setHistory((prev) => {
      const seen = new Set(drawn.map((x) => x.id));
      return [...drawn, ...prev.filter((x) => !seen.has(x.id))].slice(0, 12);
    });
    track("generate_success", {
      tool_type: "random_cocktail_generator",
      category,
      base,
      flavor,
      method,
      count: drawn.length,
    });
  }, [category, base, flavor, method, count, usedKeys, noRepeat]);

  const handleRerollOne = useCallback(
    (index: number) => {
      const { drawn, nextUsed } = generateRandomCocktailBatch(
        { category, base, flavor, method },
        1,
        usedKeys,
        true,
      );
      if (drawn.length === 0) return;
      setResults((prev) => prev.map((item, i) => (i === index ? drawn[0] : item)));
      setUsedKeys(nextUsed.slice(-120));
      setHistory((prev) => [drawn[0], ...prev.filter((x) => x.id !== drawn[0].id)].slice(0, 12));
    },
    [category, base, flavor, method, usedKeys],
  );

  const handleResetFilters = useCallback(() => {
    setCategory("all");
    setBase("all");
    setFlavor("all");
    setMethod("all");
  }, []);

  const handleCopy = useCallback(
    async (text: string, id: string, label: string) => {
      try {
        await navigator.clipboard.writeText(text);
        setCopiedId(id);
        showFeedback(`Copied ${label}`);
        if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
        copyTimerRef.current = window.setTimeout(() => setCopiedId(null), 1600);
      } catch {
        showFeedback("Copy failed — select text manually");
      }
    },
    [showFeedback],
  );

  const handleToggleFavorite = useCallback(
    (entry: CocktailEntry) => {
      const exists = favorites.some((c) => c.id === entry.id);
      const next = exists
        ? favorites.filter((c) => c.id !== entry.id)
        : [entry, ...favorites].slice(0, 60);
      writeFavorites(next);
      showFeedback(exists ? `Removed ${entry.name}` : `Saved ${entry.name}`);
    },
    [favorites, showFeedback],
  );

  return (
    <div className="space-y-5" data-random-cocktail-generator>
      {/* Controls */}
      <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 sm:p-5 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <label className="block space-y-1.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Style
            </span>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as CocktailCategory | "all")}
              className="w-full rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-sm text-white focus:border-[var(--neon-cyan)] focus:outline-none"
            >
              <option value="all">All Styles</option>
              {COCKTAIL_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Base Spirit
            </span>
            <select
              value={base}
              onChange={(e) => setBase(e.target.value as CocktailBase | "all")}
              className="w-full rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-sm text-white focus:border-[var(--neon-cyan)] focus:outline-none"
            >
              <option value="all">All Bases</option>
              {COCKTAIL_BASES.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Flavor Profile
            </span>
            <select
              value={flavor}
              onChange={(e) => setFlavor(e.target.value as CocktailFlavor | "all")}
              className="w-full rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-sm text-white focus:border-[var(--neon-cyan)] focus:outline-none"
            >
              <option value="all">All Flavors</option>
              {COCKTAIL_FLAVORS.map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </select>
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Method
            </span>
            <select
              value={method}
              onChange={(e) => setMethod(e.target.value as CocktailMethod | "all")}
              className="w-full rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-sm text-white focus:border-[var(--neon-cyan)] focus:outline-none"
            >
              <option value="all">Any Method</option>
              {COCKTAIL_METHODS.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              How Many
            </span>
            <select
              value={count}
              onChange={(e) => setCount(Number(e.target.value))}
              className="w-full rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-sm text-white focus:border-[var(--neon-cyan)] focus:outline-none"
            >
              {[1, 3, 6, 9, 12].map((n) => (
                <option key={n} value={n}>
                  {n} {n === 1 ? "Drink" : "Drinks"}
                </option>
              ))}
            </select>
          </label>
        </div>

        {/* Quick base spirit tags */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setBase("all")}
            className={`rounded-full border px-2.5 py-1 text-xs font-semibold transition ${
              base === "all"
                ? "border-[var(--neon-cyan)] bg-[var(--neon-cyan)]/20 text-[var(--neon-cyan)]"
                : "border-white/15 bg-white/5 text-white/75 hover:bg-white/10"
            }`}
          >
            All Bases
          </button>
          {COCKTAIL_BASES.map((b) => (
            <button
              key={b}
              type="button"
              onClick={() => setBase(base === b ? "all" : b)}
              className={`rounded-full border px-2.5 py-1 text-xs font-semibold transition ${
                base === b
                  ? "border-[var(--neon-cyan)] bg-[var(--neon-cyan)]/20 text-[var(--neon-cyan)]"
                  : "border-white/15 bg-white/5 text-white/75 hover:bg-white/10"
              }`}
            >
              {b}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleGenerate}
              className="rounded-xl bg-[var(--neon-cyan)] px-5 py-2.5 text-sm font-bold text-slate-950 shadow-lg shadow-cyan-500/20 transition hover:brightness-110 active:scale-[0.98]"
            >
              Pick Random Cocktails
            </button>

            <label className="inline-flex items-center gap-1.5 text-xs text-[var(--text-muted)] cursor-pointer">
              <input
                type="checkbox"
                checked={noRepeat}
                onChange={(e) => setNoRepeat(e.target.checked)}
                className="accent-[var(--neon-cyan)]"
              />
              <span>No repeats</span>
            </label>

            <span className="text-xs text-[var(--text-muted)]">
              {matchingCount > 0
                ? `${matchingCount} matching drinks`
                : "No exact match — rolling from all drinks"}
            </span>

            {(category !== "all" || base !== "all" || flavor !== "all" || method !== "all") && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="text-xs text-[var(--neon-cyan)] hover:underline"
              >
                Reset filters
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() =>
              handleCopy(
                formatRandomCocktailCopyText(results),
                "copy-all",
                `${results.length} drinks`,
              )
            }
            className="rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/10 transition"
          >
            {copiedId === "copy-all" ? "Copied All ✓" : "Copy All"}
          </button>
        </div>

        <div className="min-h-[20px] text-xs text-[var(--neon-cyan)]" aria-live="polite">
          {feedback ?? ""}
        </div>
      </div>

      {/* Results Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {results.map((entry, idx) => {
          const isSaved = favoriteIds.has(entry.id);
          const copyValue = `${entry.name} — ${entry.category} · Base: ${entry.base} · ${entry.flavor} · ${entry.method} (${entry.glassware}) | Ingredients: ${entry.keyIngredients} | Garnish: ${entry.garnish} | ${entry.note}`;

          return (
            <div
              key={`${entry.id}-${idx}`}
              className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 flex flex-col justify-between gap-3 hover:border-white/20 transition"
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-base font-bold text-white tracking-tight">{entry.name}</p>
                    <p className="text-xs text-[var(--text-muted)]">
                      {entry.method} · {entry.glassware}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full border px-2 py-0.5 text-[11px] font-semibold ${CATEGORY_BADGE[entry.category]}`}
                  >
                    {entry.category}
                  </span>
                </div>

                <div className="flex flex-wrap gap-1.5 text-[11px]">
                  <span className="rounded-md bg-white/5 border border-white/10 px-2 py-0.5 text-white/80">
                    Base: {entry.base}
                  </span>
                  <span className="rounded-md bg-white/5 border border-white/10 px-2 py-0.5 text-white/80">
                    {entry.flavor}
                  </span>
                </div>

                <p className="text-xs text-white/80 leading-relaxed">
                  <span className="font-semibold text-[var(--neon-cyan)]">Ingredients:</span>{" "}
                  {entry.keyIngredients}
                </p>
                <p className="text-xs text-white/75 leading-relaxed">
                  <span className="font-semibold text-amber-300">Garnish:</span> {entry.garnish}
                </p>
                <p className="text-xs text-white/70 leading-relaxed">{entry.note}</p>
              </div>

              <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/[0.06]">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleCopy(copyValue, entry.id, entry.name)}
                    className="rounded-lg border border-white/15 bg-white/5 px-2.5 py-1 text-xs font-semibold text-white hover:bg-white/10 transition"
                  >
                    {copiedId === entry.id ? "Copied ✓" : "Copy"}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleToggleFavorite(entry)}
                    className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition ${
                      isSaved
                        ? "border-amber-400/50 bg-amber-500/20 text-amber-200"
                        : "border-white/15 bg-white/5 text-white/80 hover:bg-white/10"
                    }`}
                  >
                    {isSaved ? "Saved ★" : "Save ☆"}
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => handleRerollOne(idx)}
                  className="text-xs text-[var(--text-muted)] hover:text-white transition"
                  aria-label={`Re-roll ${entry.name}`}
                >
                  Re-roll ↻
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Recent Draw History */}
      {history.length > 0 && (
        <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-4 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-white">Recent Picks ({history.length})</h2>
            <button
              type="button"
              onClick={() => setHistory([])}
              className="rounded-lg border border-white/10 px-2.5 py-1 text-xs text-[var(--text-muted)] hover:text-white transition"
            >
              Clear history
            </button>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {history.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleCopy(formatRandomCocktailCopyText([item]), `hist-${item.id}`, item.name)}
                className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-xs text-white/80 hover:border-[var(--neon-cyan)]/50 hover:text-white transition"
                title="Click to copy drink details"
              >
                {item.name}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Saved Favorites */}
      <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-white">Saved Drinks ({favorites.length})</h2>
          {favorites.length > 0 && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  handleCopy(
                    formatRandomCocktailCopyText(favorites),
                    "copy-favs",
                    `${favorites.length} saved drinks`,
                  )
                }
                className="rounded-lg border border-white/15 bg-white/5 px-2.5 py-1 text-xs font-semibold text-white hover:bg-white/10 transition"
              >
                {copiedId === "copy-favs" ? "Copied ✓" : "Copy Saved"}
              </button>
              <button
                type="button"
                onClick={() => {
                  writeFavorites([]);
                  showFeedback("Cleared saved drinks");
                }}
                className="rounded-lg border border-white/10 px-2.5 py-1 text-xs text-[var(--text-muted)] hover:text-white transition"
              >
                Clear
              </button>
            </div>
          )}
        </div>
        {favorites.length === 0 ? (
          <p className="text-xs text-[var(--text-muted)]">
            Tap <strong>Save ☆</strong> on any card to curate a home bar menu, dinner party list,
            or zero-proof mocktail lineup.
          </p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {favorites.map((fav) => (
              <span
                key={fav.id}
                className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/30 bg-amber-500/10 px-3 py-1 text-xs text-amber-100"
              >
                <span>{fav.name}</span>
                <button
                  type="button"
                  onClick={() => handleToggleFavorite(fav)}
                  className="text-amber-300/80 hover:text-white"
                  aria-label={`Remove ${fav.name}`}
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        )}
      </div>

      <p className="text-[11px] text-[var(--text-muted)]">
        Alcoholic cocktail suggestions are intended for adults of legal drinking age. Please enjoy
        responsibly—or filter by <strong>Zero-Proof Mocktails</strong> for alcohol-free parties.
      </p>
    </div>
  );
}
