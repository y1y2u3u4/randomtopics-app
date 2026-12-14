"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import {
  COMIC_ERAS,
  CURATED_SUPERHEROES,
  SUPERHERO_ALIGNMENTS,
  SUPERHERO_POWERS,
  drawSuperheroes,
  filterSuperheroes,
  formatSuperheroesCopyText,
  type ComicEra,
  type SuperheroAlignment,
  type SuperheroEntry,
  type SuperheroPower,
} from "@/data/superheroNames";
import { track } from "@/lib/track";

const STORAGE_KEY = "rt_superhero_favorites_v1";
const STORAGE_CHANGE_EVENT = "rt:superhero-favorites-change";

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

function writeFavorites(next: SuperheroEntry[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event(STORAGE_CHANGE_EVENT));
  } catch {
    // Ignore storage quota / private-mode restrictions
  }
}

function parseFavorites(raw: string): SuperheroEntry[] {
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (x): x is SuperheroEntry =>
        Boolean(x) &&
        typeof x.id === "string" &&
        typeof x.name === "string" &&
        typeof x.origin === "string",
    );
  } catch {
    return [];
  }
}

const ALIGNMENT_BADGE: Record<SuperheroAlignment, string> = {
  Hero: "bg-emerald-500/15 text-emerald-300 border-emerald-400/35",
  Villain: "bg-rose-500/15 text-rose-300 border-rose-400/35",
  "Anti-Hero": "bg-amber-500/15 text-amber-300 border-amber-400/35",
};

const INITIAL_SUPERHEROES: SuperheroEntry[] = [
  CURATED_SUPERHEROES[0],  // Solaris Prime (Hero)
  CURATED_SUPERHEROES[50], // Doctor Obsidian (Villain)
  CURATED_SUPERHEROES[100], // Nightveil (Anti-Hero)
  CURATED_SUPERHEROES[3],  // Zephyr Bolt (Hero)
  CURATED_SUPERHEROES[53], // Chrome Overlord (Villain)
  CURATED_SUPERHEROES[102], // Ghost Circuit (Anti-Hero)
];

export default function SuperheroNameGenerator() {
  const [alignment, setAlignment] = useState<SuperheroAlignment | "all">("all");
  const [power, setPower] = useState<SuperheroPower | "all">("all");
  const [era, setEra] = useState<ComicEra | "all">("all");
  const [count, setCount] = useState<number>(6);
  const [noRepeat, setNoRepeat] = useState<boolean>(true);

  const [results, setResults] = useState<SuperheroEntry[]>(INITIAL_SUPERHEROES);
  const [usedIds, setUsedIds] = useState<string[]>(INITIAL_SUPERHEROES.map((h) => h.id));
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

  const persistFavorites = useCallback((next: SuperheroEntry[]) => {
    writeFavorites(next);
  }, []);

  const showFeedback = useCallback((msg: string) => {
    setFeedback(msg);
    if (feedbackTimerRef.current) window.clearTimeout(feedbackTimerRef.current);
    feedbackTimerRef.current = window.setTimeout(() => setFeedback(null), 2400);
  }, []);

  const pool = useMemo(
    () => filterSuperheroes({ alignment, power, era }),
    [alignment, power, era],
  );

  const remainingCount = useMemo(() => {
    const usedSet = new Set(usedIds);
    return pool.filter((item) => !usedSet.has(item.id)).length;
  }, [pool, usedIds]);

  const favoriteIds = useMemo(() => new Set(favorites.map((f) => f.id)), [favorites]);

  const handleGenerate = useCallback(
    (overrideCount?: number) => {
      const target = Math.max(1, Math.min(10, overrideCount ?? count));
      const { drawn, nextUsed, reshuffled } = drawSuperheroes(pool, target, usedIds, noRepeat);
      setResults(drawn);
      setUsedIds(nextUsed);
      if (reshuffled) {
        showFeedback("Every matching identity shown — reshuffled a fresh pool!");
      }
      track("generate_success", {
        tool_type: "superhero_name_generator",
        alignment,
        power,
        era,
        count: drawn.length,
      });
    },
    [count, pool, usedIds, noRepeat, alignment, power, era, showFeedback],
  );

  const handleCopyOne = useCallback(
    async (item: SuperheroEntry) => {
      try {
        await navigator.clipboard.writeText(`${item.name} — ${item.origin}`);
        setCopiedId(item.id);
        if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
        copyTimerRef.current = window.setTimeout(() => setCopiedId(null), 1500);
        showFeedback(`Copied "${item.name}" to clipboard!`);
        track("copy_result", { tool_type: "superhero_name_generator", single: true });
      } catch {
        showFeedback("Copy failed — select text manually.");
      }
    },
    [showFeedback],
  );

  const handleCopyAll = useCallback(async () => {
    if (results.length === 0) return;
    try {
      await navigator.clipboard.writeText(formatSuperheroesCopyText(results));
      showFeedback(`Copied ${results.length} superhero names to clipboard!`);
      track("copy_result", { tool_type: "superhero_name_generator", single: false });
    } catch {
      showFeedback("Copy failed — select text manually.");
    }
  }, [results, showFeedback]);

  const handleToggleFavorite = useCallback(
    (item: SuperheroEntry) => {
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
      await navigator.clipboard.writeText(formatSuperheroesCopyText(favorites));
      showFeedback(`Copied ${favorites.length} saved favorite names!`);
      track("copy_result", { tool_type: "superhero_name_generator", favorites: true });
    } catch {
      showFeedback("Copy failed — select text manually.");
    }
  }, [favorites, showFeedback]);

  const handleReset = useCallback(() => {
    setAlignment("all");
    setPower("all");
    setEra("all");
    setCount(6);
    setUsedIds([]);
    showFeedback("Filters and draw pool reset.");
  }, [showFeedback]);

  return (
    <section className="max-w-4xl mx-auto px-4 sm:px-6 pb-8">
      <div className="glass-card p-4 sm:p-6 space-y-5">
        {/* Alignment Quick Pills */}
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Alignment filter">
          <button
            type="button"
            onClick={() => setAlignment("all")}
            className={`rounded-full px-3.5 py-1.5 text-xs sm:text-sm font-bold transition-all ${
              alignment === "all"
                ? "bg-[var(--neon-cyan)] text-slate-950"
                : "border border-white/15 text-[var(--text-secondary)] hover:border-white/30"
            }`}
          >
            All ({CURATED_SUPERHEROES.length}+)
          </button>
          {SUPERHERO_ALIGNMENTS.map((al) => (
            <button
              key={al}
              type="button"
              onClick={() => setAlignment(al)}
              data-hero-alignment={al}
              className={`rounded-full px-3.5 py-1.5 text-xs sm:text-sm font-bold transition-all ${
                alignment === al
                  ? "bg-[var(--neon-cyan)] text-slate-950"
                  : "border border-white/15 text-[var(--text-secondary)] hover:border-white/30"
              }`}
            >
              {al}
            </button>
          ))}
        </div>

        {/* Filters Row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label
              htmlFor="hero-power-select"
              className="block text-xs font-semibold text-[var(--text-muted)] mb-1"
            >
              Power Type
            </label>
            <select
              id="hero-power-select"
              value={power}
              onChange={(e) => setPower(e.target.value as SuperheroPower | "all")}
              aria-label="Filter superheroes by power type"
              className="w-full rounded-xl border border-white/15 bg-slate-950/80 px-3 py-2 text-sm text-white focus:border-[var(--neon-cyan)] focus:outline-none"
            >
              <option value="all">Any Power Type</option>
              {SUPERHERO_POWERS.map((pw) => (
                <option key={pw} value={pw}>
                  {pw}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="hero-era-select"
              className="block text-xs font-semibold text-[var(--text-muted)] mb-1"
            >
              Comic Era Style
            </label>
            <select
              id="hero-era-select"
              value={era}
              onChange={(e) => setEra(e.target.value as ComicEra | "all")}
              aria-label="Filter superheroes by comic era style"
              className="w-full rounded-xl border border-white/15 bg-slate-950/80 px-3 py-2 text-sm text-white focus:border-[var(--neon-cyan)] focus:outline-none"
            >
              <option value="all">Any Comic Era</option>
              {COMIC_ERAS.map((er) => (
                <option key={er} value={er}>
                  {er}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="hero-count-select"
              className="block text-xs font-semibold text-[var(--text-muted)] mb-1"
            >
              Names per Batch (1–10)
            </label>
            <select
              id="hero-count-select"
              value={count}
              onChange={(e) => setCount(Number(e.target.value))}
              aria-label="Number of superhero names to generate"
              className="w-full rounded-xl border border-white/15 bg-slate-950/80 px-3 py-2 text-sm text-white focus:border-[var(--neon-cyan)] focus:outline-none"
            >
              {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
                <option key={n} value={n}>
                  {n} {n === 1 ? "name" : "names"}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => handleGenerate()}
              data-hero-generate
              className="rounded-xl bg-gradient-to-r from-[var(--neon-cyan)] to-emerald-400 px-5 py-2.5 text-sm font-extrabold text-slate-950 hover:opacity-95 transition-opacity cursor-pointer"
            >
              ⚡ Generate Names
            </button>
            <button
              type="button"
              onClick={handleCopyAll}
              data-hero-copy-all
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
            data-hero-feedback
            className="rounded-xl border border-[var(--neon-cyan)]/35 bg-[rgba(0,229,255,0.08)] px-3.5 py-2 text-xs font-semibold text-[var(--neon-cyan)]"
          >
            {feedback}
          </p>
        )}

        {/* Result Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3" data-hero-results>
          {results.map((item) => {
            const isCopied = copiedId === item.id;
            const isFav = favoriteIds.has(item.id);
            return (
              <div
                key={item.id}
                data-hero-card={item.id}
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
                      className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${ALIGNMENT_BADGE[item.alignment]}`}
                    >
                      {item.alignment}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-1.5 text-[11px] font-semibold">
                    <span className="rounded-md bg-white/[0.06] border border-white/10 px-2 py-0.5 text-[var(--neon-cyan)]">
                      {item.power}
                    </span>
                    <span className="rounded-md bg-white/[0.06] border border-white/10 px-2 py-0.5 text-[var(--text-secondary)]">
                      {item.era}
                    </span>
                  </div>

                  <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                    {item.origin}
                  </p>
                </div>

                <div className="flex items-center justify-end gap-2 pt-1 border-t border-white/10">
                  <button
                    type="button"
                    onClick={() => handleCopyOne(item)}
                    data-hero-copy-one
                    className="rounded-lg border border-white/15 px-3 py-1.5 text-xs font-bold text-[var(--text-primary)] hover:border-[var(--neon-cyan)]/50 hover:text-[var(--neon-cyan)] cursor-pointer"
                  >
                    {isCopied ? "✓ Copied" : "Copy"}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleToggleFavorite(item)}
                    data-hero-fav-toggle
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
          data-hero-favorites
          className="rounded-2xl border border-white/12 bg-slate-950/60 p-4 space-y-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3
              className="text-sm font-bold text-white"
              style={{ fontFamily: "var(--font-display)" }}
            >
              ★ Saved Favorites ({favorites.length})
            </h3>
            {favorites.length > 0 && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyFavorites}
                  data-hero-copy-favorites
                  className="rounded-lg border border-white/15 px-2.5 py-1 text-xs font-bold text-[var(--neon-cyan)] hover:border-[var(--neon-cyan)]/50 cursor-pointer"
                >
                  Copy Shortlist
                </button>
                <button
                  type="button"
                  onClick={() => {
                    persistFavorites([]);
                    showFeedback("Cleared saved favorites.");
                  }}
                  data-hero-clear-favorites
                  className="rounded-lg border border-white/15 px-2.5 py-1 text-xs font-semibold text-[var(--text-muted)] hover:text-rose-300 cursor-pointer"
                >
                  Clear All
                </button>
              </div>
            )}
          </div>

          {favorites.length === 0 ? (
            <p className="text-xs text-[var(--text-muted)]">
              Tap <strong>☆ Save</strong> on any hero, villain, or anti-hero card above to build your shortlist locally in your browser.
            </p>
          ) : (
            <ul className="space-y-2">
              {favorites.map((fav) => (
                <li
                  key={fav.id}
                  data-hero-fav-item={fav.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-slate-900/70 px-3 py-2 text-xs"
                >
                  <div className="min-w-0 flex-1">
                    <span className="font-bold text-white">{fav.name}</span>{" "}
                    <span className="text-[var(--text-muted)]">
                      ({fav.alignment} · {fav.power} · {fav.era})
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
