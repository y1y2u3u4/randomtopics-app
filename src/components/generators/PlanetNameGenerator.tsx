"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import {
  ALL_PLANETS,
  PLANET_STYLES,
  drawPlanets,
  filterPlanets,
  formatPlanetsCopyText,
  type PlanetEntry,
  type PlanetStyle,
} from "@/data/planetNames";
import { track } from "@/lib/track";

const STORAGE_KEY = "rt_planet_favorites_v1";
const STORAGE_CHANGE_EVENT = "rt:planet-favorites-change";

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

function writeFavorites(next: PlanetEntry[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event(STORAGE_CHANGE_EVENT));
  } catch {
    // Ignore storage restrictions
  }
}

function parseFavorites(raw: string): PlanetEntry[] {
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (x): x is PlanetEntry =>
        Boolean(x) &&
        typeof x.id === "string" &&
        typeof x.name === "string" &&
        typeof x.summary === "string",
    );
  } catch {
    return [];
  }
}

const STYLE_BADGE: Record<PlanetStyle, string> = {
  "Sci-Fi": "bg-sky-500/15 text-sky-300 border-sky-400/35",
  Fantasy: "bg-fuchsia-500/15 text-fuchsia-300 border-fuchsia-400/35",
  "Gas Giant": "bg-amber-500/15 text-amber-300 border-amber-400/35",
  Habitable: "bg-emerald-500/15 text-emerald-300 border-emerald-400/35",
  Alien: "bg-violet-500/15 text-violet-300 border-violet-400/35",
};

const INITIAL_PLANETS: PlanetEntry[] = [
  ALL_PLANETS[0],   // Kepler-442 Prime (Sci-Fi)
  ALL_PLANETS[30],  // Aethelgard (Fantasy)
  ALL_PLANETS[60],  // Jovian IX (Gas Giant)
  ALL_PLANETS[90],  // Veridia Nova (Habitable)
  ALL_PLANETS[120], // Xyloth-7 (Alien)
  ALL_PLANETS[2],   // Novaris Prime (Sci-Fi)
];

export default function PlanetNameGenerator() {
  const [style, setStyle] = useState<PlanetStyle | "all">("all");
  const [count, setCount] = useState<number>(6);
  const [noRepeat, setNoRepeat] = useState<boolean>(true);

  const [results, setResults] = useState<PlanetEntry[]>(INITIAL_PLANETS);
  const [usedIds, setUsedIds] = useState<string[]>(INITIAL_PLANETS.map((p) => p.id));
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

  const persistFavorites = useCallback((next: PlanetEntry[]) => {
    writeFavorites(next);
  }, []);

  const showFeedback = useCallback((msg: string) => {
    setFeedback(msg);
    if (feedbackTimerRef.current) window.clearTimeout(feedbackTimerRef.current);
    feedbackTimerRef.current = window.setTimeout(() => setFeedback(null), 2400);
  }, []);

  const pool = useMemo(() => filterPlanets(style), [style]);

  const remainingCount = useMemo(() => {
    const usedSet = new Set(usedIds);
    return pool.filter((item) => !usedSet.has(item.id)).length;
  }, [pool, usedIds]);

  const favoriteIds = useMemo(() => new Set(favorites.map((f) => f.id)), [favorites]);

  const handleGenerate = useCallback(
    (overrideCount?: number) => {
      const target = Math.max(1, Math.min(10, overrideCount ?? count));
      const { drawn, nextUsed, reshuffled } = drawPlanets(pool, target, usedIds, noRepeat);
      setResults(drawn);
      setUsedIds(nextUsed);
      if (reshuffled) {
        showFeedback("All matching planets shown — reshuffled a fresh star map!");
      }
      track("generate_success", {
        tool_type: "planet_name_generator",
        style,
        count: drawn.length,
      });
    },
    [count, pool, usedIds, noRepeat, style, showFeedback],
  );

  const handleCopyOne = useCallback(
    async (item: PlanetEntry) => {
      try {
        await navigator.clipboard.writeText(
          `${item.name} (${item.style} · ${item.atmosphere} · ${item.gravity} · ${item.biome}) — ${item.summary}`,
        );
        setCopiedId(item.id);
        if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
        copyTimerRef.current = window.setTimeout(() => setCopiedId(null), 1500);
        showFeedback(`Copied "${item.name}" to clipboard!`);
        track("copy_result", { tool_type: "planet_name_generator", single: true });
      } catch {
        showFeedback("Copy failed — select text manually.");
      }
    },
    [showFeedback],
  );

  const handleCopyAll = useCallback(async () => {
    if (results.length === 0) return;
    try {
      await navigator.clipboard.writeText(formatPlanetsCopyText(results));
      showFeedback(`Copied ${results.length} planet names to clipboard!`);
      track("copy_result", { tool_type: "planet_name_generator", single: false });
    } catch {
      showFeedback("Copy failed — select text manually.");
    }
  }, [results, showFeedback]);

  const handleToggleFavorite = useCallback(
    (item: PlanetEntry) => {
      const exists = favorites.some((f) => f.id === item.id);
      if (exists) {
        persistFavorites(favorites.filter((f) => f.id !== item.id));
        showFeedback(`Removed "${item.name}" from favorites.`);
      } else {
        persistFavorites([item, ...favorites]);
        showFeedback(`Saved "${item.name}" to favorites!`);
      }
    },
    [favorites, persistFavorites, showFeedback],
  );

  const handleCopyFavorites = useCallback(async () => {
    if (favorites.length === 0) return;
    try {
      await navigator.clipboard.writeText(formatPlanetsCopyText(favorites));
      showFeedback(`Copied ${favorites.length} saved planets!`);
      track("copy_result", { tool_type: "planet_name_generator", favorites: true });
    } catch {
      showFeedback("Copy failed — select text manually.");
    }
  }, [favorites, showFeedback]);

  const handleReset = useCallback(() => {
    setStyle("all");
    setCount(6);
    setUsedIds([]);
    showFeedback("Style filter and pool reset.");
  }, [showFeedback]);

  return (
    <section className="max-w-4xl mx-auto px-4 sm:px-6 pb-8">
      <div className="glass-card p-4 sm:p-6 space-y-5">
        {/* Style Quick Pills */}
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Planet style filter">
          <button
            type="button"
            onClick={() => setStyle("all")}
            className={`rounded-full px-3.5 py-1.5 text-xs sm:text-sm font-bold transition-all ${
              style === "all"
                ? "bg-[var(--neon-cyan)] text-slate-950"
                : "border border-white/15 text-[var(--text-secondary)] hover:border-white/30"
            }`}
          >
            All ({ALL_PLANETS.length})
          </button>
          {PLANET_STYLES.map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStyle(st)}
              data-planet-style={st}
              className={`rounded-full px-3.5 py-1.5 text-xs sm:text-sm font-bold transition-all ${
                style === st
                  ? "bg-[var(--neon-cyan)] text-slate-950"
                  : "border border-white/15 text-[var(--text-secondary)] hover:border-white/30"
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        {/* Batch Count & Actions */}
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="flex flex-wrap items-end gap-2.5">
            <div>
              <label
                htmlFor="planet-count-select"
                className="block text-xs font-semibold text-[var(--text-muted)] mb-1"
              >
                Worlds per Batch (1–10)
              </label>
              <select
                id="planet-count-select"
                value={count}
                onChange={(e) => setCount(Number(e.target.value))}
                aria-label="Number of planets to generate"
                className="rounded-xl border border-white/15 bg-slate-950/80 px-3 py-2 text-sm text-white focus:border-[var(--neon-cyan)] focus:outline-none"
              >
                {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
                  <option key={n} value={n}>
                    {n} {n === 1 ? "planet" : "planets"}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={() => handleGenerate()}
              data-planet-generate
              className="rounded-xl bg-gradient-to-r from-[var(--neon-cyan)] to-emerald-400 px-5 py-2.5 text-sm font-extrabold text-slate-950 hover:opacity-95 transition-opacity cursor-pointer"
            >
              🪐 Generate Planets
            </button>
            <button
              type="button"
              onClick={handleCopyAll}
              data-planet-copy-all
              className="rounded-xl border border-white/15 bg-[var(--bg-secondary)] px-3.5 py-2.5 text-xs sm:text-sm font-bold text-[var(--text-primary)] hover:border-[var(--neon-cyan)]/40 cursor-pointer"
            >
              📋 Copy All
            </button>
          </div>

          <div className="flex items-center gap-3 text-xs text-[var(--text-secondary)]">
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
            <button
              type="button"
              onClick={handleReset}
              className="text-xs font-semibold text-[var(--text-muted)] hover:text-white underline cursor-pointer"
            >
              Reset
            </button>
          </div>
        </div>

        {feedback && (
          <p
            role="status"
            data-planet-feedback
            className="rounded-xl border border-[var(--neon-cyan)]/35 bg-[rgba(0,229,255,0.08)] px-3.5 py-2 text-xs font-semibold text-[var(--neon-cyan)]"
          >
            {feedback}
          </p>
        )}

        {/* Result Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3" data-planet-results>
          {results.map((item) => {
            const isCopied = copiedId === item.id;
            const isFav = favoriteIds.has(item.id);
            return (
              <div
                key={item.id}
                data-planet-card={item.id}
                className={`rounded-2xl border p-4 transition-all flex flex-col justify-between gap-3 ${
                  isCopied
                    ? "border-emerald-400/70 bg-emerald-950/30"
                    : "border-white/15 bg-slate-900/90 hover:border-[var(--neon-cyan)]/45"
                }`}
              >
                <div className="space-y-2.5 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <h2
                      className="text-lg font-extrabold text-white break-words"
                      style={{ fontFamily: "var(--font-display)" }}
                    >
                      {item.name}
                    </h2>
                    <span
                      className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${STYLE_BADGE[item.style]}`}
                    >
                      {item.style}
                    </span>
                  </div>

                  {/* Planet Attribute Tags */}
                  <div className="flex flex-wrap gap-1.5 text-[11px] font-semibold">
                    <span className="rounded-md bg-white/[0.06] border border-white/10 px-2 py-0.5 text-[var(--neon-cyan)]">
                      {item.atmosphere}
                    </span>
                    <span className="rounded-md bg-white/[0.06] border border-white/10 px-2 py-0.5 text-emerald-300">
                      {item.gravity}
                    </span>
                    <span className="rounded-md bg-white/[0.06] border border-white/10 px-2 py-0.5 text-[var(--text-secondary)]">
                      {item.biome}
                    </span>
                    <span className="rounded-md bg-white/[0.06] border border-white/10 px-2 py-0.5 text-amber-200">
                      {item.moons}
                    </span>
                  </div>

                  <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                    {item.summary}
                  </p>
                </div>

                <div className="flex items-center justify-end gap-2 pt-1 border-t border-white/10">
                  <button
                    type="button"
                    onClick={() => handleCopyOne(item)}
                    data-planet-copy-one
                    className="rounded-lg border border-white/15 px-3 py-1.5 text-xs font-bold text-[var(--text-primary)] hover:border-[var(--neon-cyan)]/50 hover:text-[var(--neon-cyan)] cursor-pointer"
                  >
                    {isCopied ? "✓ Copied" : "Copy"}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleToggleFavorite(item)}
                    data-planet-fav-toggle
                    aria-pressed={isFav}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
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

        {/* Saved Favorites Shortlist */}
        <div
          data-planet-favorites
          className="rounded-2xl border border-white/12 bg-slate-950/60 p-4 space-y-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3
              className="text-sm font-bold text-white"
              style={{ fontFamily: "var(--font-display)" }}
            >
              ★ Saved Planets ({favorites.length})
            </h3>
            {favorites.length > 0 && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyFavorites}
                  data-planet-copy-favorites
                  className="rounded-lg border border-white/15 px-2.5 py-1 text-xs font-bold text-[var(--neon-cyan)] hover:border-[var(--neon-cyan)]/50 cursor-pointer"
                >
                  Copy Shortlist
                </button>
                <button
                  type="button"
                  onClick={() => {
                    persistFavorites([]);
                    showFeedback("Cleared saved planets.");
                  }}
                  data-planet-clear-favorites
                  className="rounded-lg border border-white/15 px-2.5 py-1 text-xs font-semibold text-[var(--text-muted)] hover:text-rose-300 cursor-pointer"
                >
                  Clear All
                </button>
              </div>
            )}
          </div>

          {favorites.length === 0 ? (
            <p className="text-xs text-[var(--text-muted)]">
              Tap <strong>☆ Save</strong> on any world card above to build your star-system shortlist locally in your browser.
            </p>
          ) : (
            <ul className="space-y-2">
              {favorites.map((fav) => (
                <li
                  key={fav.id}
                  data-planet-fav-item={fav.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-slate-900/70 px-3 py-2 text-xs"
                >
                  <div className="min-w-0 flex-1">
                    <span className="font-bold text-white">{fav.name}</span>{" "}
                    <span className="text-[var(--text-muted)]">
                      ({fav.style} · {fav.atmosphere} · {fav.gravity} · {fav.moons})
                    </span>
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
