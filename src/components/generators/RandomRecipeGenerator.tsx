"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import {
  INITIAL_RANDOM_RECIPES,
  RECIPE_CUISINES,
  RECIPE_DIETARY_TAGS,
  RECIPE_MEAL_TYPES,
  RECIPE_PREP_TIMES,
  formatRandomRecipeCopyText,
  generateRandomRecipeBatch,
  getMatchingRecipes,
  type RecipeCuisine,
  type RecipeDietaryTag,
  type RecipeEntry,
  type RecipeMealType,
  type RecipePrepTime,
} from "@/data/randomRecipes";
import { track } from "@/lib/track";

const STORAGE_KEY = "rt_random_recipe_favorites_v1";
const STORAGE_CHANGE_EVENT = "rt:random-recipe-favorites-change";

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

function writeFavorites(next: RecipeEntry[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event(STORAGE_CHANGE_EVENT));
  } catch {
    // Ignore storage errors
  }
}

function parseFavorites(raw: string): RecipeEntry[] {
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (x): x is RecipeEntry =>
        Boolean(x) &&
        typeof x.id === "string" &&
        typeof x.name === "string" &&
        typeof x.mealType === "string" &&
        Array.isArray(x.ingredients),
    );
  } catch {
    return [];
  }
}

const MEAL_BADGE: Record<RecipeMealType, string> = {
  Breakfast: "bg-amber-500/15 text-amber-300 border-amber-400/35",
  Lunch: "bg-emerald-500/15 text-emerald-300 border-emerald-400/35",
  Dinner: "bg-sky-500/15 text-sky-300 border-sky-400/35",
  Dessert: "bg-rose-500/15 text-rose-300 border-rose-400/35",
  Snack: "bg-violet-500/15 text-violet-300 border-violet-400/35",
  Baking: "bg-orange-500/15 text-orange-300 border-orange-400/35",
};

export default function RandomRecipeGenerator() {
  const [query, setQuery] = useState<string>("");
  const [mealType, setMealType] = useState<RecipeMealType | "all">("all");
  const [cuisine, setCuisine] = useState<RecipeCuisine | "all">("all");
  const [dietary, setDietary] = useState<RecipeDietaryTag | "all">("all");
  const [prepTime, setPrepTime] = useState<RecipePrepTime | "all">("all");
  const [count, setCount] = useState<number>(6);
  const [noRepeat, setNoRepeat] = useState<boolean>(true);

  const [results, setResults] = useState<RecipeEntry[]>([...INITIAL_RANDOM_RECIPES]);
  const [history, setHistory] = useState<RecipeEntry[]>([]);
  const [usedKeys, setUsedKeys] = useState<string[]>(
    INITIAL_RANDOM_RECIPES.map((r) => r.name.toLowerCase()),
  );
  const [noMatchFallback, setNoMatchFallback] = useState<boolean>(false);

  const rawFavorites = useSyncExternalStore(
    subscribeFavorites,
    getFavoritesSnapshot,
    getServerFavoritesSnapshot,
  );
  const favorites = useMemo(() => parseFavorites(rawFavorites), [rawFavorites]);
  const favoriteIds = useMemo(() => new Set(favorites.map((r) => r.id)), [favorites]);

  const matchingCount = useMemo(
    () => getMatchingRecipes({ query, mealType, cuisine, dietary, prepTime }).length,
    [query, mealType, cuisine, dietary, prepTime],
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
    const { drawn, nextUsed, usedFallback } = generateRandomRecipeBatch(
      { query, mealType, cuisine, dietary, prepTime },
      count,
      usedKeys,
      noRepeat,
    );
    setResults(drawn);
    setNoMatchFallback(usedFallback);
    setUsedKeys(nextUsed.slice(-120));
    setHistory((prev) => {
      const seen = new Set(drawn.map((x) => x.id));
      return [...drawn, ...prev.filter((x) => !seen.has(x.id))].slice(0, 12);
    });
    if (usedFallback) {
      showFeedback("No exact match — showing picks from all 120 recipes");
    }
    track("generate_success", {
      tool_type: "random_recipe_generator",
      meal_type: mealType,
      cuisine,
      dietary,
      prep_time: prepTime,
      has_query: query.trim().length > 0,
      count: drawn.length,
    });
  }, [query, mealType, cuisine, dietary, prepTime, count, usedKeys, noRepeat, showFeedback]);

  const handleRerollOne = useCallback(
    (index: number) => {
      const { drawn, nextUsed, usedFallback } = generateRandomRecipeBatch(
        { query, mealType, cuisine, dietary, prepTime },
        1,
        usedKeys,
        true,
      );
      if (drawn.length === 0) return;
      setNoMatchFallback(usedFallback);
      setResults((prev) => prev.map((item, i) => (i === index ? drawn[0] : item)));
      setUsedKeys(nextUsed.slice(-120));
      setHistory((prev) => [drawn[0], ...prev.filter((x) => x.id !== drawn[0].id)].slice(0, 12));
    },
    [query, mealType, cuisine, dietary, prepTime, usedKeys],
  );

  const handleResetFilters = useCallback(() => {
    setQuery("");
    setMealType("all");
    setCuisine("all");
    setDietary("all");
    setPrepTime("all");
    setNoMatchFallback(false);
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

  const handleShare = useCallback(
    async (entry?: RecipeEntry) => {
      const shareUrl =
        typeof window !== "undefined"
          ? window.location.href
          : "https://randomtopics.app/random-recipe-generator";
      const text = entry
        ? `${formatRandomRecipeCopyText([entry])}\n${shareUrl}`
        : `${formatRandomRecipeCopyText(results.slice(0, 3))}\n${shareUrl}`;
      const title = entry ? `${entry.name} — Random Recipe Generator` : "Random Recipe Picks";
      try {
        if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
          await navigator.share({ title, text, url: shareUrl });
          showFeedback("Shared!");
          return;
        }
        await navigator.clipboard.writeText(text);
        showFeedback("Share text copied to clipboard");
      } catch {
        // User cancelled share or clipboard unavailable
      }
    },
    [results, showFeedback],
  );

  const handleToggleFavorite = useCallback(
    (entry: RecipeEntry) => {
      const exists = favorites.some((r) => r.id === entry.id);
      const next = exists
        ? favorites.filter((r) => r.id !== entry.id)
        : [entry, ...favorites].slice(0, 60);
      writeFavorites(next);
      showFeedback(exists ? `Removed ${entry.name}` : `Saved ${entry.name}`);
    },
    [favorites, showFeedback],
  );

  const handleClearFavorites = useCallback(() => {
    writeFavorites([]);
    showFeedback("Cleared saved recipes");
  }, [showFeedback]);

  return (
    <div className="space-y-5" data-random-recipe-generator>
      {/* Controls */}
      <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 sm:p-5 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <label className="block space-y-1.5 sm:col-span-2 lg:col-span-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Ingredient or Keyword
            </span>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="e.g. chickpeas, salmon, garlic, lemon, oats..."
              className="w-full rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-sm text-white placeholder:text-white/35 focus:border-[var(--neon-cyan)] focus:outline-none"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Meal Type
            </span>
            <select
              value={mealType}
              onChange={(e) => setMealType(e.target.value as RecipeMealType | "all")}
              className="w-full rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-sm text-white focus:border-[var(--neon-cyan)] focus:outline-none"
            >
              <option value="all">All Meal Types</option>
              {RECIPE_MEAL_TYPES.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Cuisine
            </span>
            <select
              value={cuisine}
              onChange={(e) => setCuisine(e.target.value as RecipeCuisine | "all")}
              className="w-full rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-sm text-white focus:border-[var(--neon-cyan)] focus:outline-none"
            >
              <option value="all">All Cuisines</option>
              {RECIPE_CUISINES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Dietary Preference
            </span>
            <select
              value={dietary}
              onChange={(e) => setDietary(e.target.value as RecipeDietaryTag | "all")}
              className="w-full rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-sm text-white focus:border-[var(--neon-cyan)] focus:outline-none"
            >
              <option value="all">Any Diet</option>
              {RECIPE_DIETARY_TAGS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Prep Time
            </span>
            <select
              value={prepTime}
              onChange={(e) => setPrepTime(e.target.value as RecipePrepTime | "all")}
              className="w-full rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-sm text-white focus:border-[var(--neon-cyan)] focus:outline-none"
            >
              <option value="all">Any Prep Time</option>
              {RECIPE_PREP_TIMES.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex items-center gap-2 text-xs text-[var(--text-muted)]">
              <span>Count</span>
              <select
                value={count}
                onChange={(e) => setCount(Number(e.target.value))}
                className="rounded-lg border border-white/15 bg-black/40 px-2.5 py-1.5 text-xs text-white focus:border-[var(--neon-cyan)] focus:outline-none"
              >
                {[1, 3, 6, 9, 12].map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
            </label>

            <label className="inline-flex items-center gap-2 text-xs text-[var(--text-muted)] cursor-pointer select-none">
              <input
                type="checkbox"
                checked={noRepeat}
                onChange={(e) => setNoRepeat(e.target.checked)}
                className="rounded border-white/20 bg-black/40 text-[var(--neon-cyan)] focus:ring-[var(--neon-cyan)]"
              />
              No repeats
            </label>

            <span className="text-xs text-[var(--text-muted)]">
              {matchingCount} matching {matchingCount === 1 ? "recipe" : "recipes"}
            </span>

            {(query || mealType !== "all" || cuisine !== "all" || dietary !== "all" || prepTime !== "all") && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="text-xs text-[var(--neon-cyan)] hover:underline cursor-pointer"
              >
                Reset filters
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleGenerate}
              className="rounded-xl bg-[var(--neon-cyan)] px-4 py-2 text-sm font-semibold text-black hover:opacity-90 transition cursor-pointer"
            >
              Spin Again
            </button>
            <button
              type="button"
              onClick={() =>
                handleCopy(formatRandomRecipeCopyText(results), "all", `${results.length} recipes`)
              }
              className="rounded-xl border border-white/15 bg-white/[0.04] px-3.5 py-2 text-sm font-medium text-white hover:border-[var(--neon-cyan)]/50 transition cursor-pointer"
            >
              {copiedId === "all" ? "Copied!" : "Copy All"}
            </button>
            <button
              type="button"
              onClick={() => handleShare()}
              className="rounded-xl border border-white/15 bg-white/[0.04] px-3.5 py-2 text-sm font-medium text-white hover:border-[var(--neon-cyan)]/50 transition cursor-pointer"
            >
              Share
            </button>
          </div>
        </div>

        {(feedback || noMatchFallback) && (
          <p className="text-xs text-[var(--neon-cyan)]" role="status" aria-live="polite">
            {feedback ?? "No recipes matched every active filter — displaying picks from all 120 recipes."}
          </p>
        )}
      </div>

      {/* Results Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {results.map((entry, idx) => {
          const isFav = favoriteIds.has(entry.id);
          return (
            <article
              key={`${entry.id}-${idx}`}
              className="flex flex-col justify-between rounded-2xl border border-white/10 bg-white/[0.03] p-4 space-y-3 hover:border-[var(--neon-cyan)]/40 transition"
            >
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${MEAL_BADGE[entry.mealType]}`}
                  >
                    {entry.mealType}
                  </span>
                  <span className="text-[11px] text-[var(--text-muted)]">
                    {entry.prepTime} · {entry.difficulty}
                  </span>
                </div>

                <div>
                  <h3 className="text-base font-semibold text-white leading-snug">{entry.name}</h3>
                  <p className="text-xs text-[var(--neon-cyan)] mt-0.5">{entry.cuisine}</p>
                </div>

                <p className="text-xs leading-relaxed text-white/80">{entry.cookingIdea}</p>

                <div className="flex flex-wrap gap-1.5">
                  {entry.ingredients.map((ing) => (
                    <span
                      key={ing}
                      className="rounded-md bg-white/[0.06] px-2 py-0.5 text-[11px] text-white/75"
                    >
                      {ing}
                    </span>
                  ))}
                </div>

                {entry.dietaryTags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {entry.dietaryTags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full border border-emerald-400/25 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-medium text-emerald-300"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-white/[0.06]">
                <button
                  type="button"
                  onClick={() => handleToggleFavorite(entry)}
                  className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition cursor-pointer ${
                    isFav
                      ? "border-amber-400/50 bg-amber-500/15 text-amber-200"
                      : "border-white/10 bg-white/[0.03] text-white/80 hover:border-white/25"
                  }`}
                >
                  {isFav ? "Saved ★" : "Save ☆"}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    handleCopy(formatRandomRecipeCopyText([entry]), entry.id, entry.name)
                  }
                  className="rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-1 text-xs text-white/80 hover:border-white/25 transition cursor-pointer"
                >
                  {copiedId === entry.id ? "Copied" : "Copy"}
                </button>
                <button
                  type="button"
                  onClick={() => handleShare(entry)}
                  className="rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-1 text-xs text-white/80 hover:border-white/25 transition cursor-pointer"
                >
                  Share
                </button>
                <button
                  type="button"
                  onClick={() => handleRerollOne(idx)}
                  className="ml-auto rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-1 text-xs text-[var(--neon-cyan)] hover:border-[var(--neon-cyan)]/40 transition cursor-pointer"
                >
                  Reroll
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {/* Saved Favorites */}
      {favorites.length > 0 && (
        <section className="rounded-2xl border border-amber-400/20 bg-amber-500/[0.03] p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-amber-200">
              Saved Recipes ({favorites.length})
            </h3>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() =>
                  handleCopy(
                    formatRandomRecipeCopyText(favorites),
                    "favorites",
                    `${favorites.length} saved recipes`,
                  )
                }
                className="text-xs text-[var(--neon-cyan)] hover:underline cursor-pointer"
              >
                {copiedId === "favorites" ? "Copied!" : "Copy Saved"}
              </button>
              <button
                type="button"
                onClick={handleClearFavorites}
                className="text-xs text-white/60 hover:text-white cursor-pointer"
              >
                Clear All
              </button>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {favorites.map((fav) => (
              <span
                key={fav.id}
                className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-black/30 px-3 py-1 text-xs text-white/90"
              >
                <span>{fav.name}</span>
                <button
                  type="button"
                  onClick={() => handleToggleFavorite(fav)}
                  aria-label={`Remove ${fav.name} from saved recipes`}
                  className="text-white/45 hover:text-white cursor-pointer"
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        </section>
      )}

      {/* Session History */}
      {history.length > 0 && (
        <section className="rounded-2xl border border-white/10 bg-white/[0.02] p-4 space-y-2">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            Recent Spins
          </h3>
          <div className="flex flex-wrap gap-2">
            {history.map((item) => (
              <span
                key={item.id}
                className="rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 text-xs text-white/75"
              >
                {item.name} · <span className="text-white/45">{item.mealType}</span>
              </span>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
