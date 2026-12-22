"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import {
  DESSERT_CATEGORIES,
  DESSERT_DIETS,
  DESSERT_EFFORTS,
  DESSERT_FLAVORS,
  INITIAL_RANDOM_DESSERTS,
  formatRandomDessertCopyText,
  generateRandomDessertBatch,
  getMatchingDesserts,
  type DessertCategory,
  type DessertDiet,
  type DessertEffort,
  type DessertEntry,
  type DessertFlavor,
} from "@/data/randomDesserts";
import { track } from "@/lib/track";

const STORAGE_KEY = "rt_random_dessert_favorites_v1";
const STORAGE_CHANGE_EVENT = "rt:random-dessert-favorites-change";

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

function writeFavorites(next: DessertEntry[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event(STORAGE_CHANGE_EVENT));
  } catch {
    // Ignore storage errors
  }
}

function parseFavorites(raw: string): DessertEntry[] {
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (x): x is DessertEntry =>
        Boolean(x) &&
        typeof x.id === "string" &&
        typeof x.name === "string" &&
        typeof x.category === "string",
    );
  } catch {
    return [];
  }
}

const CATEGORY_BADGE: Record<DessertCategory, string> = {
  "Cakes & Cheesecakes": "bg-rose-500/15 text-rose-300 border-rose-400/35",
  "Cookies & Bars": "bg-amber-500/15 text-amber-300 border-amber-400/35",
  "Frozen & Chilled": "bg-sky-500/15 text-sky-300 border-sky-400/35",
  "Pastries & Tarts": "bg-orange-500/15 text-orange-300 border-orange-400/35",
  "Puddings & Custards": "bg-violet-500/15 text-violet-300 border-violet-400/35",
  "Global Classics": "bg-emerald-500/15 text-emerald-300 border-emerald-400/35",
};

export default function RandomDessertGenerator() {
  const [category, setCategory] = useState<DessertCategory | "all">("all");
  const [flavor, setFlavor] = useState<DessertFlavor | "all">("all");
  const [effort, setEffort] = useState<DessertEffort | "all">("all");
  const [diet, setDiet] = useState<DessertDiet | "all">("all");
  const [count, setCount] = useState<number>(6);
  const [noRepeat, setNoRepeat] = useState<boolean>(true);

  const [results, setResults] = useState<DessertEntry[]>([...INITIAL_RANDOM_DESSERTS]);
  const [history, setHistory] = useState<DessertEntry[]>([]);
  const [usedKeys, setUsedKeys] = useState<string[]>(
    INITIAL_RANDOM_DESSERTS.map((d) => d.name.toLowerCase()),
  );

  const rawFavorites = useSyncExternalStore(
    subscribeFavorites,
    getFavoritesSnapshot,
    getServerFavoritesSnapshot,
  );
  const favorites = useMemo(() => parseFavorites(rawFavorites), [rawFavorites]);
  const favoriteIds = useMemo(() => new Set(favorites.map((d) => d.id)), [favorites]);

  const matchingCount = useMemo(
    () => getMatchingDesserts({ category, flavor, effort, diet }).length,
    [category, flavor, effort, diet],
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
    const { drawn, nextUsed } = generateRandomDessertBatch(
      { category, flavor, effort, diet },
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
      tool_type: "random_dessert_generator",
      category,
      flavor,
      effort,
      diet,
      count: drawn.length,
    });
  }, [category, flavor, effort, diet, count, usedKeys, noRepeat]);

  const handleRerollOne = useCallback(
    (index: number) => {
      const { drawn, nextUsed } = generateRandomDessertBatch(
        { category, flavor, effort, diet },
        1,
        usedKeys,
        true,
      );
      if (drawn.length === 0) return;
      setResults((prev) => prev.map((item, i) => (i === index ? drawn[0] : item)));
      setUsedKeys(nextUsed.slice(-120));
      setHistory((prev) => [drawn[0], ...prev.filter((x) => x.id !== drawn[0].id)].slice(0, 12));
    },
    [category, flavor, effort, diet, usedKeys],
  );

  const handleResetFilters = useCallback(() => {
    setCategory("all");
    setFlavor("all");
    setEffort("all");
    setDiet("all");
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
    (entry: DessertEntry) => {
      const exists = favorites.some((d) => d.id === entry.id);
      const next = exists
        ? favorites.filter((d) => d.id !== entry.id)
        : [entry, ...favorites].slice(0, 60);
      writeFavorites(next);
      showFeedback(exists ? `Removed ${entry.name}` : `Saved ${entry.name}`);
    },
    [favorites, showFeedback],
  );

  return (
    <div className="space-y-5" data-random-dessert-generator>
      {/* Controls */}
      <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 sm:p-5 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <label className="block space-y-1.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Category
            </span>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as DessertCategory | "all")}
              className="w-full rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-sm text-white focus:border-[var(--neon-cyan)] focus:outline-none"
            >
              <option value="all">All Categories</option>
              {DESSERT_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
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
              onChange={(e) => setFlavor(e.target.value as DessertFlavor | "all")}
              className="w-full rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-sm text-white focus:border-[var(--neon-cyan)] focus:outline-none"
            >
              <option value="all">All Flavors</option>
              {DESSERT_FLAVORS.map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </select>
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Prep Effort
            </span>
            <select
              value={effort}
              onChange={(e) => setEffort(e.target.value as DessertEffort | "all")}
              className="w-full rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-sm text-white focus:border-[var(--neon-cyan)] focus:outline-none"
            >
              <option value="all">Any Effort</option>
              {DESSERT_EFFORTS.map((ef) => (
                <option key={ef} value={ef}>
                  {ef}
                </option>
              ))}
            </select>
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Diet Tag
            </span>
            <select
              value={diet}
              onChange={(e) => setDiet(e.target.value as DessertDiet | "all")}
              className="w-full rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-sm text-white focus:border-[var(--neon-cyan)] focus:outline-none"
            >
              <option value="all">All Diets</option>
              {DESSERT_DIETS.map((dt) => (
                <option key={dt} value={dt}>
                  {dt}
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
                  {n} {n === 1 ? "Dessert" : "Desserts"}
                </option>
              ))}
            </select>
          </label>
        </div>

        {/* Quick flavor tags */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setFlavor("all")}
            className={`rounded-full border px-2.5 py-1 text-xs font-semibold transition ${
              flavor === "all"
                ? "border-[var(--neon-cyan)] bg-[var(--neon-cyan)]/20 text-[var(--neon-cyan)]"
                : "border-white/15 bg-white/5 text-white/75 hover:bg-white/10"
            }`}
          >
            All Flavors
          </button>
          {DESSERT_FLAVORS.map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFlavor(flavor === f ? "all" : f)}
              className={`rounded-full border px-2.5 py-1 text-xs font-semibold transition ${
                flavor === f
                  ? "border-[var(--neon-cyan)] bg-[var(--neon-cyan)]/20 text-[var(--neon-cyan)]"
                  : "border-white/15 bg-white/5 text-white/75 hover:bg-white/10"
              }`}
            >
              {f}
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
              Pick Random Desserts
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
                ? `${matchingCount} matching desserts`
                : "No exact match — rolling from all desserts"}
            </span>

            {(category !== "all" || flavor !== "all" || effort !== "all" || diet !== "all") && (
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
                formatRandomDessertCopyText(results),
                "copy-all",
                `${results.length} desserts`,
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
          const copyValue = `${entry.name} (${entry.origin}) — ${entry.category} · ${entry.flavor} · ${entry.effort} · Best ${entry.servingTemp} | ${entry.description} | Pair with: ${entry.pairWith}`;

          return (
            <div
              key={`${entry.id}-${idx}`}
              className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 flex flex-col justify-between gap-3 hover:border-white/20 transition"
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-base font-bold text-white tracking-tight">{entry.name}</p>
                    <p className="text-xs text-[var(--text-muted)]">Origin: {entry.origin}</p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full border px-2 py-0.5 text-[11px] font-semibold ${CATEGORY_BADGE[entry.category]}`}
                  >
                    {entry.category}
                  </span>
                </div>

                <div className="flex flex-wrap gap-1.5 text-[11px]">
                  <span className="rounded-md bg-white/5 border border-white/10 px-2 py-0.5 text-white/80">
                    {entry.flavor}
                  </span>
                  <span className="rounded-md bg-white/5 border border-white/10 px-2 py-0.5 text-white/80">
                    {entry.effort}
                  </span>
                  <span className="rounded-md bg-white/5 border border-white/10 px-2 py-0.5 text-white/80">
                    Best {entry.servingTemp}
                  </span>
                  {entry.dietTags.slice(0, 2).map((tag) => (
                    <span
                      key={tag}
                      className="rounded-md bg-emerald-500/10 border border-emerald-400/25 px-2 py-0.5 text-emerald-200"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                <p className="text-xs text-white/80 leading-relaxed">{entry.description}</p>
                <p className="text-xs text-white/75 leading-relaxed">
                  <span className="font-semibold text-amber-300">Pair with:</span> {entry.pairWith}
                </p>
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
                onClick={() => handleCopy(formatRandomDessertCopyText([item]), `hist-${item.id}`, item.name)}
                className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-xs text-white/80 hover:border-[var(--neon-cyan)]/50 hover:text-white transition"
                title="Click to copy dessert details"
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
          <h2 className="text-sm font-bold text-white">Saved Desserts ({favorites.length})</h2>
          {favorites.length > 0 && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  handleCopy(
                    formatRandomDessertCopyText(favorites),
                    "copy-favs",
                    `${favorites.length} saved desserts`,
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
                  showFeedback("Cleared saved desserts");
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
            Tap <strong>Save ☆</strong> on any dessert card to build a baking list, party menu, or
            weekend craving shortlist.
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
    </div>
  );
}
