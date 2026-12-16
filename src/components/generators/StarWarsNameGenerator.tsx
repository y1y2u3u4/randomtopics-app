"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import {
  STAR_WARS_STYLES,
  formatStarWarsCopyText,
  generateOneStarWarsName,
  generateStarWarsNames,
  getStarWarsPoolSize,
  type StarWarsNameEntry,
  type StarWarsStyle,
} from "@/data/starWarsNames";
import { track } from "@/lib/track";

const STORAGE_KEY = "rt_star_wars_names_favorites_v1";
const STORAGE_CHANGE_EVENT = "rt:star-wars-favorites-change";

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

function writeFavorites(next: StarWarsNameEntry[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event(STORAGE_CHANGE_EVENT));
  } catch {
    // Ignore storage quota or private-mode restrictions
  }
}

function parseFavorites(raw: string): StarWarsNameEntry[] {
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (x): x is StarWarsNameEntry =>
        Boolean(x) &&
        typeof x.id === "string" &&
        typeof x.name === "string" &&
        typeof x.backstory === "string",
    );
  } catch {
    return [];
  }
}

const STYLE_BADGE: Record<StarWarsStyle, string> = {
  "Jedi-inspired": "bg-sky-500/15 text-sky-300 border-sky-400/35",
  Smuggler: "bg-amber-500/15 text-amber-300 border-amber-400/35",
  Droid: "bg-cyan-500/15 text-cyan-300 border-cyan-400/35",
  "Bounty Hunter": "bg-rose-500/15 text-rose-300 border-rose-400/35",
  "Alien Species": "bg-emerald-500/15 text-emerald-300 border-emerald-400/35",
};

// Deterministic initial SSR preview cards (100% original sci-fi names, zero CLS on hydrate)
const INITIAL_GALAXY_NAMES: StarWarsNameEntry[] = [
  {
    id: "jedi-inspired-kaelen-voryn",
    name: "Kaelen Voryn",
    style: "Jedi-inspired",
    role: "Archivist Sentinel",
    homeworld: "Veridia Prime",
    backstory: "Archivist Sentinel out of Veridia Prime who keeps a centuries-old star atlas memorized for charting forgotten hyper-lanes.",
  },
  {
    id: "smuggler-jax-corran",
    name: "Jax Corran",
    style: "Smuggler",
    role: "Hyper-Lane Courier",
    homeworld: "Korrath Drift",
    backstory: "Hyper-Lane Courier out of Korrath Drift who knows seven unmapped asteroid shortcuts that shave two days off any customs patrol.",
  },
  {
    id: "droid-kx-714",
    name: "KX-714",
    style: "Droid",
    role: "Astromech Navigator",
    homeworld: "Foundry Arc-9",
    backstory: "Astromech Navigator out of Foundry Arc-9 who retains three decades of un-wiped star-chart telemetry and a sarcastic chime vocabulary.",
  },
  {
    id: "bounty-hunter-torv-krell",
    name: "Torv Krell",
    style: "Bounty Hunter",
    role: "Deep-Rim Tracker",
    homeworld: "Obsidian Fringe",
    backstory: "Deep-Rim Tracker out of Obsidian Fringe who tracks targets across dust moons using a modified acoustic visor and silent repulsor boots.",
  },
  {
    id: "alien-species-zha-len-oru",
    name: "Zha'len Oru",
    style: "Alien Species",
    role: "Nebula Cartographer",
    homeworld: "cloud spires of Xeloria",
    backstory: "Nebula Cartographer from the cloud spires of Xeloria who navigates solar currents by sensing subtle shifts in planetary magnetic fields.",
  },
  {
    id: "jedi-inspired-soraia-solen",
    name: "Soraia Solen",
    style: "Jedi-inspired",
    role: "Starlight Mediator",
    homeworld: "Aurelon IV",
    backstory: "Starlight Mediator out of Aurelon IV who prefers quiet diplomacy over drawn blades, earning allies across three sectors.",
  },
];

export default function StarWarsNameGenerator() {
  const [style, setStyle] = useState<StarWarsStyle | "all">("all");
  const [count, setCount] = useState<number>(6);
  const [noRepeat, setNoRepeat] = useState<boolean>(true);

  const [results, setResults] = useState<StarWarsNameEntry[]>(INITIAL_GALAXY_NAMES);
  const [usedNames, setUsedNames] = useState<string[]>(
    INITIAL_GALAXY_NAMES.map((n) => n.name.toLowerCase()),
  );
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

  const poolSize = useMemo(() => getStarWarsPoolSize(style), [style]);
  const favoriteIds = useMemo(() => new Set(favorites.map((f) => f.id)), [favorites]);

  const handleGenerate = useCallback(
    (overrideStyle?: StarWarsStyle | "all", overrideCount?: number) => {
      const activeStyle = overrideStyle ?? style;
      const target = Math.max(1, Math.min(10, overrideCount ?? count));
      const { drawn, nextUsed } = generateStarWarsNames(
        activeStyle,
        target,
        usedNames,
        noRepeat,
      );
      setResults(drawn);
      setUsedNames(nextUsed);
      track("generate_success", {
        tool_type: "star_wars_name_generator",
        style: activeStyle,
        count: drawn.length,
      });
    },
    [style, count, usedNames, noRepeat],
  );

  const handleRerollOne = useCallback(
    (index: number) => {
      const targetStyle = results[index]?.style ?? (style === "all" ? "Jedi-inspired" : style);
      const exclude = new Set([
        ...(noRepeat ? usedNames : []),
        ...results.map((r) => r.name.toLowerCase()),
      ]);
      const replacement = generateOneStarWarsName(targetStyle, Math.random, exclude);
      setResults((prev) => prev.map((item, i) => (i === index ? replacement : item)));
      if (noRepeat) {
        setUsedNames((prev) => [...prev, replacement.name.toLowerCase()].slice(-400));
      }
      track("generate_success", {
        tool_type: "star_wars_name_generator",
        style: targetStyle,
        count: 1,
        single_reroll: true,
      });
    },
    [results, style, noRepeat, usedNames],
  );

  const handleCopyOne = useCallback(
    async (item: StarWarsNameEntry) => {
      try {
        const text = `${item.name} [${item.style} · ${item.role} · ${item.homeworld}] — ${item.backstory}`;
        await navigator.clipboard.writeText(text);
        setCopiedId(item.id);
        if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
        copyTimerRef.current = window.setTimeout(() => setCopiedId(null), 1500);
        showFeedback(`Copied "${item.name}" to clipboard!`);
        track("copy_result", { tool_type: "star_wars_name_generator", single: true });
      } catch {
        showFeedback("Copy failed — select text manually.");
      }
    },
    [showFeedback],
  );

  const handleCopyAll = useCallback(async () => {
    if (results.length === 0) return;
    try {
      await navigator.clipboard.writeText(formatStarWarsCopyText(results));
      showFeedback(`Copied ${results.length} original sci-fi names to clipboard!`);
      track("copy_result", { tool_type: "star_wars_name_generator", single: false });
    } catch {
      showFeedback("Copy failed — select text manually.");
    }
  }, [results, showFeedback]);

  const handleToggleFavorite = useCallback(
    (item: StarWarsNameEntry) => {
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
      await navigator.clipboard.writeText(formatStarWarsCopyText(favorites));
      showFeedback(`Copied ${favorites.length} saved sci-fi names!`);
      track("copy_result", { tool_type: "star_wars_name_generator", favorites: true });
    } catch {
      showFeedback("Copy failed — select text manually.");
    }
  }, [favorites, showFeedback]);

  const handleReset = useCallback(() => {
    setStyle("all");
    setCount(6);
    setUsedNames([]);
    setResults(INITIAL_GALAXY_NAMES);
    showFeedback("Style filter and history reset.");
  }, [showFeedback]);

  return (
    <section id="tool" className="max-w-4xl mx-auto px-4 sm:px-6 pb-8 scroll-mt-20">
      <div className="glass-card p-4 sm:p-6 flex flex-col gap-5">
        {/* PR #431: Primary Generate CTA stays first (order-1) above filters so it clears bottom Mediavine adhesion bars on 390px & 1280px viewports. */}
        <div className="order-1 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => handleGenerate()}
              data-starwars-generate
              className="btn-generate"
            >
              <span aria-hidden="true">🌌</span> Generate Galaxy Names
            </button>
            <label className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[var(--text-secondary)]">
              <span>Count</span>
              <select
                id="starwars-count-select"
                value={count}
                onChange={(e) => setCount(Number(e.target.value))}
                aria-label="Number of sci-fi names to generate"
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
              data-starwars-copy-all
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
              <span>No repeats ({poolSize.toLocaleString("en-US")}+ combos)</span>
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

        {/* Unofficial Fan-Inspired Notice + Style Filter Pills */}
        <div className="order-2 space-y-2.5">
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Sci-fi archetype filter">
            <button
              type="button"
              onClick={() => {
                setStyle("all");
                handleGenerate("all");
              }}
              className={`rounded-full px-3.5 py-1.5 text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                style === "all"
                  ? "bg-[var(--neon-cyan)] text-slate-950"
                  : "border border-white/15 text-[var(--text-secondary)] hover:border-white/30"
              }`}
            >
              All Styles
            </button>
            {STAR_WARS_STYLES.map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => {
                  setStyle(st);
                  handleGenerate(st);
                }}
                data-starwars-style={st}
                className={`rounded-full px-3.5 py-1.5 text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                  style === st
                    ? "bg-[var(--neon-cyan)] text-slate-950"
                    : "border border-white/15 text-[var(--text-secondary)] hover:border-white/30"
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          <p className="text-[11px] text-[var(--text-muted)]" data-unofficial-disclaimer>
            Unofficial fan-inspired sci-fi name generator: combines 100% original galactic syllables
            and lore—never copies copyrighted character names. Not affiliated with Lucasfilm or Disney.
          </p>
        </div>

        {feedback && (
          <p
            role="status"
            data-starwars-feedback
            className="order-3 rounded-xl border border-[var(--neon-cyan)]/35 bg-[rgba(0,229,255,0.08)] px-3.5 py-2 text-xs font-semibold text-[var(--neon-cyan)]"
          >
            {feedback}
          </p>
        )}

        {/* Result Cards */}
        <div className="order-4 grid grid-cols-1 md:grid-cols-2 gap-3" data-starwars-results>
          {results.map((item, index) => {
            const isCopied = copiedId === item.id;
            const isFav = favoriteIds.has(item.id);
            return (
              <div
                key={`${item.id}-${index}`}
                data-starwars-card={item.id}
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
                      className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${STYLE_BADGE[item.style]}`}
                    >
                      {item.style}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold">
                    <span className="rounded-md bg-white/[0.06] border border-white/10 px-2 py-0.5 text-[var(--neon-cyan)]">
                      🛰️ {item.role}
                    </span>
                    <span className="rounded-md bg-white/[0.06] border border-white/10 px-2 py-0.5 text-amber-300">
                      🪐 {item.homeworld}
                    </span>
                  </div>

                  <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                    {item.backstory}
                  </p>
                </div>

                <div className="flex items-center justify-end gap-2 pt-1 border-t border-white/10">
                  <button
                    type="button"
                    onClick={() => handleRerollOne(index)}
                    data-starwars-reroll-one
                    className="rounded-lg border border-white/15 px-2.5 py-1.5 text-xs font-bold text-[var(--text-secondary)] hover:border-[var(--neon-cyan)]/50 hover:text-[var(--neon-cyan)] cursor-pointer"
                  >
                    ↻ Re-roll
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCopyOne(item)}
                    data-starwars-copy-one
                    className="rounded-lg border border-white/15 px-2.5 py-1.5 text-xs font-bold text-[var(--text-primary)] hover:border-[var(--neon-cyan)]/50 hover:text-[var(--neon-cyan)] cursor-pointer"
                  >
                    {isCopied ? "✓ Copied" : "Copy"}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleToggleFavorite(item)}
                    data-starwars-fav-toggle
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
          data-starwars-favorites
          className="order-5 rounded-2xl border border-white/12 bg-slate-950/60 p-4 space-y-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3
              className="text-sm font-bold text-white"
              style={{ fontFamily: "var(--font-display)" }}
            >
              ★ Saved Sci-Fi Characters ({favorites.length})
            </h3>
            {favorites.length > 0 && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyFavorites}
                  data-starwars-copy-favorites
                  className="rounded-lg border border-white/15 px-2.5 py-1 text-xs font-bold text-[var(--neon-cyan)] hover:border-[var(--neon-cyan)]/50 cursor-pointer"
                >
                  Copy Shortlist
                </button>
                <button
                  type="button"
                  onClick={() => {
                    writeFavorites([]);
                    showFeedback("Cleared saved sci-fi names.");
                  }}
                  data-starwars-clear-favorites
                  className="rounded-lg border border-white/15 px-2.5 py-1 text-xs font-semibold text-[var(--text-muted)] hover:text-rose-300 cursor-pointer"
                >
                  Clear All
                </button>
              </div>
            )}
          </div>

          {favorites.length === 0 ? (
            <p className="text-xs text-[var(--text-muted)]">
              Tap <strong>☆ Save</strong> on any original sci-fi character card above to keep your
              tabletop RPG crew or fan-fiction roster in your browser.
            </p>
          ) : (
            <ul className="space-y-2">
              {favorites.map((fav) => (
                <li
                  key={fav.id}
                  data-starwars-fav-item={fav.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-slate-900/70 px-3 py-2 text-xs"
                >
                  <div className="min-w-0 flex-1">
                    <span className="font-bold text-white">{fav.name}</span>{" "}
                    <span className="text-[var(--neon-cyan)]">({fav.style})</span>{" "}
                    <span className="text-[var(--text-muted)]">· {fav.role}</span>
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
