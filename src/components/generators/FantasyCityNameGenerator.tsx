"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import {
  FANTASY_CITY_SCALES,
  FANTASY_CITY_STYLES,
  formatFantasyCitiesCopyText,
  generateFantasyCities,
  generateOneFantasyCity,
  getFantasyCityPoolSize,
  type FantasyCityEntry,
  type FantasyCityScale,
  type FantasyCityStyle,
} from "@/data/fantasyCityNames";
import { track } from "@/lib/track";

const STORAGE_KEY = "rt_fantasy_cities_favorites_v1";
const STORAGE_CHANGE_EVENT = "rt:fantasy-city-favorites-change";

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

function writeFavorites(next: FantasyCityEntry[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event(STORAGE_CHANGE_EVENT));
  } catch {
    // Ignore storage quota or private-mode restrictions
  }
}

function parseFavorites(raw: string): FantasyCityEntry[] {
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (x): x is FantasyCityEntry =>
        Boolean(x) &&
        typeof x.id === "string" &&
        typeof x.name === "string" &&
        typeof x.loreHook === "string",
    );
  } catch {
    return [];
  }
}

const STYLE_BADGE: Record<FantasyCityStyle, string> = {
  "High Fantasy": "bg-amber-500/15 text-amber-300 border-amber-400/35",
  Dark: "bg-rose-500/15 text-rose-300 border-rose-400/35",
  Elven: "bg-emerald-500/15 text-emerald-300 border-emerald-400/35",
  Dwarven: "bg-orange-500/15 text-orange-300 border-orange-400/35",
  Coastal: "bg-sky-500/15 text-sky-300 border-sky-400/35",
  Desert: "bg-yellow-500/15 text-yellow-200 border-yellow-400/35",
};

const SCALE_BADGE: Record<FantasyCityScale, string> = {
  Village: "bg-white/5 text-[var(--text-secondary)] border-white/15",
  City: "bg-cyan-500/10 text-[var(--neon-cyan)] border-[var(--neon-cyan)]/30",
  Capital: "bg-purple-500/15 text-purple-300 border-purple-400/35",
};

// Deterministic initial SSR preview cards covering all 6 kingdom styles & 3 scales (zero CLS on hydrate)
const INITIAL_FANTASY_CITIES: FantasyCityEntry[] = [
  {
    id: "fcity-high-fantasy-capital-silvercrown",
    name: "Silvercrown",
    style: "High Fantasy",
    scale: "Capital",
    population: "~340,000 inhabitants",
    landmark: "Sunburst Spire",
    loreHook:
      "The radiant seat of the realm, crowned by terraced white towers and a sky-bridge lit by captured starlight.",
    rootNote: "Silver + crown (High Fantasy · Capital)",
  },
  {
    id: "fcity-dark-city-cinderscar",
    name: "Cinderscar",
    style: "Dark",
    scale: "City",
    population: "~38,500 citizens",
    landmark: "Cinder Foundry",
    loreHook:
      "Built across a volcanic fissure whose rising ash turns midday skies amber and warms the lower tenements.",
    rootNote: "Cinder + scar (Dark · City)",
  },
  {
    id: "fcity-elven-capital-aelthalas",
    name: "Aelthalas",
    style: "Elven",
    scale: "Capital",
    population: "~185,000 inhabitants",
    landmark: "Star-Crown Sanctuary",
    loreHook:
      "The timeless jewel of the elven courts, where alabaster spires entwine with sky-scraping world-trees.",
    rootNote: "Ael + thalas (Elven · Capital)",
  },
  {
    id: "fcity-dwarven-city-khaz-forge",
    name: "Khaz-Forge",
    style: "Dwarven",
    scale: "City",
    population: "~46,000 citizens",
    landmark: "Magma-Channel Foundry",
    loreHook:
      "A terraced mountain fortress where water-powered trip-hammers echo day and night through vaulted granite halls.",
    rootNote: "Khaz + forge (Dwarven · City)",
  },
  {
    id: "fcity-coastal-village-saltcove",
    name: "Saltcove",
    style: "Coastal",
    scale: "Village",
    population: "~620 residents",
    landmark: "Barnacle Pier",
    loreHook:
      "A windswept fishing cove perched on sea-stacks, where every roof is weighted with smooth stones against autumn gales.",
    rootNote: "Salt + cove (Coastal · Village)",
  },
  {
    id: "fcity-desert-city-qarmar",
    name: "Qarmar",
    style: "Desert",
    scale: "City",
    population: "~52,000 citizens",
    landmark: "Canvas-Shaded Grand Suq",
    loreHook:
      "A vibrant ochre trade-city cooled by subterranean qanat channels and shaded by miles of indigo bazaar awnings.",
    rootNote: "Qar + mar (Desert · City)",
  },
];

export default function FantasyCityNameGenerator() {
  const [style, setStyle] = useState<FantasyCityStyle | "all">("all");
  const [scale, setScale] = useState<FantasyCityScale | "all">("all");
  const [count, setCount] = useState<number>(6);
  const [noRepeat, setNoRepeat] = useState<boolean>(true);
  const [showRoots, setShowRoots] = useState<boolean>(true);

  const [results, setResults] = useState<FantasyCityEntry[]>(INITIAL_FANTASY_CITIES);
  const [usedNames, setUsedNames] = useState<string[]>(
    INITIAL_FANTASY_CITIES.map((c) => c.name.toLowerCase()),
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

  const poolSize = useMemo(() => getFantasyCityPoolSize(style, scale), [style, scale]);
  const favoriteIds = useMemo(() => new Set(favorites.map((f) => f.id)), [favorites]);

  const handleGenerate = useCallback(
    (
      overrideStyle?: FantasyCityStyle | "all",
      overrideScale?: FantasyCityScale | "all",
      overrideCount?: number,
    ) => {
      const activeStyle = overrideStyle ?? style;
      const activeScale = overrideScale ?? scale;
      const target = Math.max(1, Math.min(10, overrideCount ?? count));
      const { drawn, nextUsed } = generateFantasyCities(
        activeStyle,
        activeScale,
        target,
        usedNames,
        noRepeat,
      );
      setResults(drawn);
      setUsedNames(nextUsed);
      track("generate_success", {
        tool_type: "fantasy_city_name_generator",
        style: activeStyle,
        scale: activeScale,
        count: drawn.length,
      });
    },
    [style, scale, count, usedNames, noRepeat],
  );

  const handleRerollOne = useCallback(
    (index: number) => {
      const current = results[index];
      const targetStyle = current?.style ?? (style === "all" ? "High Fantasy" : style);
      const targetScale = current?.scale ?? (scale === "all" ? "City" : scale);
      const exclude = new Set([
        ...(noRepeat ? usedNames : []),
        ...results.map((r) => r.name.toLowerCase()),
      ]);
      const replacement = generateOneFantasyCity(targetStyle, targetScale, Math.random, exclude);
      setResults((prev) => prev.map((item, i) => (i === index ? replacement : item)));
      if (noRepeat) {
        setUsedNames((prev) => [...prev, replacement.name.toLowerCase()].slice(-600));
      }
      track("generate_success", {
        tool_type: "fantasy_city_name_generator",
        style: targetStyle,
        scale: targetScale,
        count: 1,
        single_reroll: true,
      });
    },
    [results, style, scale, noRepeat, usedNames],
  );

  const handleCopyOne = useCallback(
    async (item: FantasyCityEntry) => {
      try {
        const text = `${item.name} [${item.style} · ${item.scale} · ${item.population}] — ${item.loreHook} (Landmark: ${item.landmark})`;
        await navigator.clipboard.writeText(text);
        setCopiedId(item.id);
        if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
        copyTimerRef.current = window.setTimeout(() => setCopiedId(null), 1500);
        showFeedback(`Copied "${item.name}" to clipboard!`);
        track("copy_result", { tool_type: "fantasy_city_name_generator", single: true });
      } catch {
        showFeedback("Copy failed — select text manually.");
      }
    },
    [showFeedback],
  );

  const handleCopyAll = useCallback(async () => {
    if (results.length === 0) return;
    try {
      await navigator.clipboard.writeText(formatFantasyCitiesCopyText(results));
      showFeedback(`Copied ${results.length} fantasy city names to clipboard!`);
      track("copy_result", { tool_type: "fantasy_city_name_generator", single: false });
    } catch {
      showFeedback("Copy failed — select text manually.");
    }
  }, [results, showFeedback]);

  const handleToggleFavorite = useCallback(
    (item: FantasyCityEntry) => {
      const exists = favorites.some((f) => f.id === item.id);
      if (exists) {
        writeFavorites(favorites.filter((f) => f.id !== item.id));
        showFeedback(`Removed "${item.name}" from saved cities.`);
      } else {
        writeFavorites([item, ...favorites]);
        showFeedback(`Saved "${item.name}" to your kingdom shortlist!`);
      }
    },
    [favorites, showFeedback],
  );

  const handleCopyFavorites = useCallback(async () => {
    if (favorites.length === 0) return;
    try {
      await navigator.clipboard.writeText(formatFantasyCitiesCopyText(favorites));
      showFeedback(`Copied ${favorites.length} saved fantasy cities!`);
      track("copy_result", { tool_type: "fantasy_city_name_generator", favorites: true });
    } catch {
      showFeedback("Copy failed — select text manually.");
    }
  }, [favorites, showFeedback]);

  const handleReset = useCallback(() => {
    setStyle("all");
    setScale("all");
    setCount(6);
    setUsedNames(INITIAL_FANTASY_CITIES.map((c) => c.name.toLowerCase()));
    setResults(INITIAL_FANTASY_CITIES);
    showFeedback("Filters and city name pool reset.");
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
              data-fcity-generate
              className="btn-generate"
            >
              <span aria-hidden="true">🏰</span> Generate Fantasy Cities
            </button>
            <label className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[var(--text-secondary)]">
              <span>Count</span>
              <select
                id="fcity-count-select"
                value={count}
                onChange={(e) => setCount(Number(e.target.value))}
                aria-label="Number of fantasy city names to generate"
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
              data-fcity-copy-all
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
              <span>No repeats ({poolSize.toLocaleString("en-US")} combos)</span>
            </label>
            <label className="inline-flex items-center gap-1.5 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={showRoots}
                onChange={(e) => setShowRoots(e.target.checked)}
                className="accent-[var(--neon-cyan)]"
              />
              <span>Root &amp; landmark</span>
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

        {/* Kingdom Style + Settlement Scale Filters */}
        <div className="order-2 space-y-2.5">
          <div
            className="flex flex-wrap items-center gap-2"
            role="group"
            aria-label="Kingdom style filter"
          >
            <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)] mr-1">
              Style:
            </span>
            <button
              type="button"
              onClick={() => {
                setStyle("all");
                handleGenerate("all", scale);
              }}
              className={`rounded-full px-3 py-1.5 text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                style === "all"
                  ? "bg-[var(--neon-cyan)] text-slate-950"
                  : "border border-white/15 text-[var(--text-secondary)] hover:border-white/30"
              }`}
            >
              All Styles
            </button>
            {FANTASY_CITY_STYLES.map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => {
                  setStyle(st);
                  handleGenerate(st, scale);
                }}
                data-fcity-style={st}
                className={`rounded-full px-3 py-1.5 text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                  style === st
                    ? "bg-[var(--neon-cyan)] text-slate-950"
                    : "border border-white/15 text-[var(--text-secondary)] hover:border-white/30"
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          <div
            className="flex flex-wrap items-center gap-2"
            role="group"
            aria-label="Settlement scale filter"
          >
            <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)] mr-1">
              Scale:
            </span>
            <button
              type="button"
              onClick={() => {
                setScale("all");
                handleGenerate(style, "all");
              }}
              className={`rounded-full px-3 py-1.5 text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                scale === "all"
                  ? "bg-[var(--neon-cyan)] text-slate-950"
                  : "border border-white/15 text-[var(--text-secondary)] hover:border-white/30"
              }`}
            >
              All Scales
            </button>
            {FANTASY_CITY_SCALES.map((sc) => (
              <button
                key={sc}
                type="button"
                onClick={() => {
                  setScale(sc);
                  handleGenerate(style, sc);
                }}
                data-fcity-scale={sc}
                className={`rounded-full px-3 py-1.5 text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                  scale === sc
                    ? "bg-[var(--neon-cyan)] text-slate-950"
                    : "border border-white/15 text-[var(--text-secondary)] hover:border-white/30"
                }`}
              >
                {sc}
              </button>
            ))}
          </div>
        </div>

        {feedback && (
          <p
            role="status"
            data-fcity-feedback
            className="order-3 rounded-xl border border-[var(--neon-cyan)]/35 bg-[rgba(0,229,255,0.08)] px-3.5 py-2 text-xs font-semibold text-[var(--neon-cyan)]"
          >
            {feedback}
          </p>
        )}

        {/* Result Cards */}
        <div className="order-4 grid grid-cols-1 md:grid-cols-2 gap-3" data-fcity-results>
          {results.map((item, index) => {
            const isCopied = copiedId === item.id;
            const isFav = favoriteIds.has(item.id);
            return (
              <div
                key={`${item.id}-${index}`}
                data-fcity-card={item.id}
                className={`rounded-2xl border p-4 transition-all flex flex-col justify-between gap-3 ${
                  isCopied
                    ? "border-emerald-400/70 bg-emerald-950/30"
                    : "border-white/15 bg-slate-900/90 hover:border-[var(--neon-cyan)]/45"
                }`}
              >
                <div className="space-y-2.5 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h2
                        className="text-lg font-extrabold text-white break-words"
                        style={{ fontFamily: "var(--font-display)" }}
                      >
                        {item.name}
                      </h2>
                      <p className="text-[11px] font-semibold text-[var(--text-muted)]">
                        {item.population}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center justify-end gap-1.5 shrink-0">
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${STYLE_BADGE[item.style]}`}
                      >
                        {item.style}
                      </span>
                      <span
                        className={`rounded-full border px-2 py-0.5 text-[11px] font-bold ${SCALE_BADGE[item.scale]}`}
                      >
                        {item.scale}
                      </span>
                    </div>
                  </div>

                  <p className="text-xs sm:text-[13px] text-[var(--text-secondary)] leading-relaxed">
                    {item.loreHook}
                  </p>

                  {showRoots && (
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl border border-white/10 bg-white/[0.03] px-2.5 py-1.5 text-[11px] text-[var(--text-muted)]">
                      <span>
                        <strong className="text-[var(--neon-cyan)]">Landmark:</strong> {item.landmark}
                      </span>
                      <span>
                        <strong className="text-white/80">Roots:</strong> {item.rootNote}
                      </span>
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-end gap-2 pt-1 border-t border-white/10">
                  <button
                    type="button"
                    onClick={() => handleRerollOne(index)}
                    data-fcity-reroll-one
                    className="rounded-lg border border-white/15 px-2.5 py-1.5 text-xs font-bold text-[var(--text-secondary)] hover:border-[var(--neon-cyan)]/50 hover:text-[var(--neon-cyan)] cursor-pointer"
                  >
                    ↻ Re-roll
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCopyOne(item)}
                    data-fcity-copy-one
                    className="rounded-lg border border-white/15 px-2.5 py-1.5 text-xs font-bold text-[var(--text-primary)] hover:border-[var(--neon-cyan)]/50 hover:text-[var(--neon-cyan)] cursor-pointer"
                  >
                    {isCopied ? "✓ Copied" : "Copy"}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleToggleFavorite(item)}
                    data-fcity-fav-toggle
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
          data-fcity-favorites
          className="order-5 rounded-2xl border border-white/12 bg-slate-950/60 p-4 space-y-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3
              className="text-sm font-bold text-white"
              style={{ fontFamily: "var(--font-display)" }}
            >
              ★ Saved Fantasy Cities ({favorites.length})
            </h3>
            {favorites.length > 0 && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyFavorites}
                  data-fcity-copy-favorites
                  className="rounded-lg border border-white/15 px-2.5 py-1 text-xs font-bold text-[var(--neon-cyan)] hover:border-[var(--neon-cyan)]/50 cursor-pointer"
                >
                  Copy Shortlist
                </button>
                <button
                  type="button"
                  onClick={() => {
                    writeFavorites([]);
                    showFeedback("Cleared saved fantasy cities.");
                  }}
                  data-fcity-clear-favorites
                  className="rounded-lg border border-white/15 px-2.5 py-1 text-xs font-semibold text-[var(--text-muted)] hover:text-rose-300 cursor-pointer"
                >
                  Clear All
                </button>
              </div>
            )}
          </div>

          {favorites.length === 0 ? (
            <p className="text-xs text-[var(--text-muted)]">
              Tap <strong>☆ Save</strong> on any city card above to build your realm&apos;s atlas
              locally in your browser.
            </p>
          ) : (
            <ul className="space-y-2">
              {favorites.map((fav) => (
                <li
                  key={fav.id}
                  data-fcity-fav-item={fav.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-slate-900/70 px-3 py-2 text-xs"
                >
                  <div className="min-w-0 flex-1">
                    <span className="font-bold text-white">{fav.name}</span>{" "}
                    <span className="text-[var(--neon-cyan)]">
                      ({fav.style} · {fav.scale})
                    </span>{" "}
                    <span className="text-[var(--text-muted)]">— {fav.loreHook}</span>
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
