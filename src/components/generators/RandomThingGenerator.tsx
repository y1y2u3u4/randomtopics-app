"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import {
  INITIAL_RANDOM_THINGS,
  THING_CATEGORIES,
  formatRandomThingCopyText,
  generateRandomThingBatch,
  type RandomThingResult,
  type ThingCategory,
} from "@/data/randomThings";
import { track } from "@/lib/track";

const STORAGE_KEY = "rt_random_thing_favorites_v1";
const STORAGE_CHANGE_EVENT = "rt:random-thing-favorites-change";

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

function writeFavorites(next: RandomThingResult[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event(STORAGE_CHANGE_EVENT));
  } catch {
    // Ignore storage errors
  }
}

function parseFavorites(raw: string): RandomThingResult[] {
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (x): x is RandomThingResult =>
        Boolean(x) &&
        typeof x.id === "string" &&
        typeof x.thing === "string" &&
        typeof x.category === "string",
    );
  } catch {
    return [];
  }
}

const CATEGORY_BADGE: Record<ThingCategory, string> = {
  "Everyday Objects": "bg-sky-500/15 text-sky-300 border-sky-400/35",
  Weird: "bg-fuchsia-500/15 text-fuchsia-300 border-fuchsia-400/35",
  Drawing: "bg-amber-500/15 text-amber-300 border-amber-400/35",
  Writing: "bg-violet-500/15 text-violet-300 border-violet-400/35",
  Party: "bg-emerald-500/15 text-emerald-300 border-emerald-400/35",
};

export default function RandomThingGenerator() {
  const [category, setCategory] = useState<ThingCategory | "all">("all");
  const [includeTwist, setIncludeTwist] = useState<boolean>(true);
  const [count, setCount] = useState<number>(6);
  const [noRepeat, setNoRepeat] = useState<boolean>(true);

  const [results, setResults] = useState<RandomThingResult[]>([...INITIAL_RANDOM_THINGS]);
  const [usedKeys, setUsedKeys] = useState<string[]>(
    INITIAL_RANDOM_THINGS.map((t) => t.thing.toLowerCase()),
  );

  const rawFavorites = useSyncExternalStore(
    subscribeFavorites,
    getFavoritesSnapshot,
    getServerFavoritesSnapshot,
  );
  const favorites = useMemo(() => parseFavorites(rawFavorites), [rawFavorites]);
  const favoriteThings = useMemo(() => new Set(favorites.map((f) => f.thing)), [favorites]);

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
    const { drawn, nextUsed } = generateRandomThingBatch(
      { category, includeTwist },
      count,
      usedKeys,
      noRepeat,
    );
    setResults(drawn);
    setUsedKeys(nextUsed.slice(-240));
    track("generate_success", {
      tool_type: "random_thing_generator",
      category,
      include_twist: includeTwist,
      count: drawn.length,
    });
  }, [category, includeTwist, count, usedKeys, noRepeat]);

  const handleRerollOne = useCallback(
    (index: number) => {
      const { drawn, nextUsed } = generateRandomThingBatch(
        { category, includeTwist },
        1,
        usedKeys,
        true,
      );
      if (drawn.length === 0) return;
      setResults((prev) => prev.map((item, i) => (i === index ? drawn[0] : item)));
      setUsedKeys(nextUsed.slice(-240));
    },
    [category, includeTwist, usedKeys],
  );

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
    (entry: RandomThingResult) => {
      const exists = favorites.some((f) => f.thing === entry.thing);
      const next = exists
        ? favorites.filter((f) => f.thing !== entry.thing)
        : [entry, ...favorites].slice(0, 60);
      writeFavorites(next);
      showFeedback(exists ? `Removed ${entry.thing}` : `Saved ${entry.thing}`);
    },
    [favorites, showFeedback],
  );

  return (
    <div className="space-y-5" data-random-thing-generator>
      {/* Controls */}
      <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 sm:p-5 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label className="block space-y-1.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Category
            </span>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as ThingCategory | "all")}
              className="w-full rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-sm text-white focus:border-[var(--neon-cyan)] focus:outline-none"
            >
              <option value="all">All Categories</option>
              {THING_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              How Many Things
            </span>
            <select
              value={count}
              onChange={(e) => setCount(Number(e.target.value))}
              className="w-full rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-sm text-white focus:border-[var(--neon-cyan)] focus:outline-none"
            >
              {[1, 3, 6, 9, 12].map((n) => (
                <option key={n} value={n}>
                  {n} {n === 1 ? "Thing" : "Things"}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleGenerate}
              className="rounded-xl bg-[var(--neon-cyan)] px-5 py-2.5 text-sm font-bold text-slate-950 shadow-lg shadow-cyan-500/20 transition hover:brightness-110 active:scale-[0.98]"
            >
              Generate Random Things
            </button>

            <label className="inline-flex items-center gap-1.5 text-xs text-white/85 cursor-pointer">
              <input
                type="checkbox"
                checked={includeTwist}
                onChange={(e) => setIncludeTwist(e.target.checked)}
                className="accent-[var(--neon-cyan)]"
              />
              <span>Include Prompt Twist</span>
            </label>

            <label className="inline-flex items-center gap-1.5 text-xs text-[var(--text-muted)] cursor-pointer">
              <input
                type="checkbox"
                checked={noRepeat}
                onChange={(e) => setNoRepeat(e.target.checked)}
                className="accent-[var(--neon-cyan)]"
              />
              <span>No repeats</span>
            </label>
          </div>

          <button
            type="button"
            onClick={() =>
              handleCopy(
                formatRandomThingCopyText(results, includeTwist),
                "copy-all",
                `${results.length} random things`,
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
          const isSaved = favoriteThings.has(entry.thing);
          const copyValue = includeTwist ? `${entry.thing} — ${entry.twist}` : entry.thing;

          return (
            <div
              key={`${entry.id}-${idx}`}
              className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 flex flex-col justify-between gap-3 hover:border-white/20 transition"
            >
              <div className="space-y-1.5">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-base font-bold text-white tracking-tight">{entry.thing}</p>
                  <span
                    className={`shrink-0 rounded-full border px-2 py-0.5 text-[11px] font-semibold ${CATEGORY_BADGE[entry.category]}`}
                  >
                    {entry.category}
                  </span>
                </div>

                {includeTwist && (
                  <p className="text-xs text-white/75">
                    <span className="font-semibold text-[var(--neon-cyan)]">Twist:</span>{" "}
                    {entry.twist}
                  </p>
                )}
              </div>

              <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/[0.06]">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleCopy(copyValue, entry.id, entry.thing)}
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
                  aria-label={`Re-roll ${entry.thing}`}
                >
                  Re-roll ↻
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Saved Favorites */}
      <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-white">
            Saved Random Things ({favorites.length})
          </h2>
          {favorites.length > 0 && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  handleCopy(
                    formatRandomThingCopyText(favorites, includeTwist),
                    "copy-favs",
                    `${favorites.length} saved random things`,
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
                  showFeedback("Cleared saved things");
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
            Tap <strong>Save ☆</strong> on any card to build a reusable list for drawing, writing,
            or party games.
          </p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {favorites.map((fav) => (
              <span
                key={fav.thing}
                className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/30 bg-amber-500/10 px-3 py-1 text-xs text-amber-100"
              >
                <span>{fav.thing}</span>
                <button
                  type="button"
                  onClick={() => handleToggleFavorite(fav)}
                  className="text-amber-300/80 hover:text-white"
                  aria-label={`Remove ${fav.thing}`}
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
