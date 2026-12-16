"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import {
  ROMAN_STYLES,
  formatRomanCopyText,
  generateOneRomanName,
  generateRomanNames,
  getRomanPoolSize,
  type RomanNameEntry,
  type RomanStyle,
} from "@/data/romanNames";
import { track } from "@/lib/track";

const STORAGE_KEY = "rt_roman_names_favorites_v1";
const STORAGE_CHANGE_EVENT = "rt:roman-favorites-change";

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

function writeFavorites(next: RomanNameEntry[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event(STORAGE_CHANGE_EVENT));
  } catch {
    // Ignore storage quota or private-mode restrictions
  }
}

function parseFavorites(raw: string): RomanNameEntry[] {
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (x): x is RomanNameEntry =>
        Boolean(x) &&
        typeof x.id === "string" &&
        typeof x.fullName === "string" &&
        typeof x.latinSummary === "string",
    );
  } catch {
    return [];
  }
}

const STYLE_BADGE: Record<RomanStyle, string> = {
  Male: "bg-sky-500/15 text-sky-300 border-sky-400/35",
  Female: "bg-rose-500/15 text-rose-300 border-rose-400/35",
  Senator: "bg-purple-500/15 text-purple-300 border-purple-400/35",
  Gladiator: "bg-orange-500/15 text-orange-300 border-orange-400/35",
  Imperial: "bg-amber-500/15 text-amber-300 border-amber-400/35",
};

// Deterministic initial SSR preview cards (historically accurate Tria Nomina, zero CLS on hydrate)
const INITIAL_ROMAN_NAMES: RomanNameEntry[] = [
  {
    id: "roman-male-marcus-valerius-maximus",
    fullName: "Marcus Valerius Maximus",
    style: "Male",
    abbreviation: "M. Valerius Maximus",
    parts: [
      { label: "Praenomen", value: "Marcus (M.)", meaning: "Dedicated to Mars, god of war" },
      { label: "Nomen (Gens)", value: "Valerius", meaning: "Strong, healthy, vigorous (valere)" },
      { label: "Cognomen", value: "Maximus", meaning: "Greatest" },
    ],
    latinSummary: 'Dedicated to Mars · Clan Valerius (Strong) · "Greatest"',
    historicalNote:
      "Classical citizen Tria Nomina (Patrician gens). Founding patrician clan of the Roman Republic, champions of citizen legal rights.",
  },
  {
    id: "roman-female-cornelia-sabina",
    fullName: "Cornelia Sabina",
    style: "Female",
    parts: [
      { label: "Nomen (Gens)", value: "Cornelia", meaning: "Horn-like; from cornu (strength or cornel tree)" },
      { label: "Cognomen", value: "Sabina", meaning: "Of the Sabine people" },
    ],
    latinSummary: "Cornelia (strength) · Sabina (Of the Sabine people)",
    historicalNote:
      "Roman women traditionally took the feminine form of their father's clan name (Cornelia) plus a distinguishing cognomen. One of Rome's largest and most influential patrician clans.",
  },
  {
    id: "roman-senator-publius-cornelius-scipio",
    fullName: "Publius Cornelius Scipio",
    style: "Senator",
    abbreviation: "P. Cornelius Scipio",
    parts: [
      { label: "Praenomen", value: "Publius (P.)", meaning: "Of the people (populus)" },
      { label: "Nomen (Gens)", value: "Cornelius", meaning: "Horn-like; from cornu" },
      { label: "Cognomen", value: "Scipio", meaning: "Staff, rod of command" },
    ],
    latinSummary: 'Of the people · Clan Cornelius · "Staff, rod of command"',
    historicalNote:
      "Senatorial Tria Nomina (Patrician rank). One of Rome's largest and most influential patrician clans, home of the Scipiones and Sulla.",
  },
  {
    id: "roman-gladiator-flamma",
    fullName: "Flamma (Secutor)",
    style: "Gladiator",
    parts: [
      { label: "Arena Name", value: "Flamma", meaning: "Flame" },
      { label: "Fighting Class", value: "Secutor", meaning: "Pursuer with smooth helmet, gladius & tall shield" },
    ],
    latinSummary: '"Flame" — Secutor arena combatant',
    historicalNote:
      "Attested on a Sicilian gravestone: a Syrian gladiator who won freedom four times yet chose to keep fighting.",
  },
  {
    id: "roman-imperial-titus-flavius-augustus",
    fullName: "Titus Flavius Augustus",
    style: "Imperial",
    abbreviation: "Imp. T. Flavius Augustus",
    parts: [
      { label: "Praenomen", value: "Titus (T.)", meaning: "Honored; Sabine origin tied to protection" },
      { label: "Imperial Gens", value: "Flavius", meaning: "Golden-haired, tawny (flavus)" },
      { label: "Honorific Cognomen", value: "Augustus", meaning: "Venerable, majestic, consecrated" },
    ],
    latinSummary: 'Honored · Imperial Gens Flavius · "Venerable, majestic"',
    historicalNote:
      "Imperial dynastic naming pairing a classic praenomen with an imperial gens and honorific title. Sabine plebeian clan that founded the Flavian dynasty and built the Colosseum.",
  },
  {
    id: "roman-male-lucius-aurelius-clemens",
    fullName: "Lucius Aurelius Clemens",
    style: "Male",
    abbreviation: "L. Aurelius Clemens",
    parts: [
      { label: "Praenomen", value: "Lucius (L.)", meaning: "Born at daybreak; light (lux)" },
      { label: "Nomen (Gens)", value: "Aurelius", meaning: "Golden; gilded (aureus)" },
      { label: "Cognomen", value: "Clemens", meaning: "Merciful, gentle, calm" },
    ],
    latinSummary: 'Born at daybreak · Clan Aurelius (Golden) · "Merciful, calm"',
    historicalNote:
      "Classical citizen Tria Nomina (Imperial gens). Prominent gens elevated to imperial stature under Marcus Aurelius and the Antonines.",
  },
];

export default function RomanNameGenerator() {
  const [style, setStyle] = useState<RomanStyle | "all">("all");
  const [count, setCount] = useState<number>(6);
  const [noRepeat, setNoRepeat] = useState<boolean>(true);
  const [showBreakdown, setShowBreakdown] = useState<boolean>(true);

  const [results, setResults] = useState<RomanNameEntry[]>(INITIAL_ROMAN_NAMES);
  const [usedNames, setUsedNames] = useState<string[]>(
    INITIAL_ROMAN_NAMES.map((n) =>
      n.style === "Gladiator" ? n.parts[0].value.toLowerCase() : n.fullName.toLowerCase(),
    ),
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

  const poolSize = useMemo(() => getRomanPoolSize(style), [style]);
  const favoriteIds = useMemo(() => new Set(favorites.map((f) => f.id)), [favorites]);

  const handleGenerate = useCallback(
    (overrideStyle?: RomanStyle | "all", overrideCount?: number) => {
      const activeStyle = overrideStyle ?? style;
      const target = Math.max(1, Math.min(10, overrideCount ?? count));
      const { drawn, nextUsed } = generateRomanNames(
        activeStyle,
        target,
        usedNames,
        noRepeat,
      );
      setResults(drawn);
      setUsedNames(nextUsed);
      track("generate_success", {
        tool_type: "roman_name_generator",
        style: activeStyle,
        count: drawn.length,
      });
    },
    [style, count, usedNames, noRepeat],
  );

  const handleRerollOne = useCallback(
    (index: number) => {
      const targetStyle = results[index]?.style ?? (style === "all" ? "Male" : style);
      const exclude = new Set([
        ...(noRepeat ? usedNames : []),
        ...results.map((r) =>
          r.style === "Gladiator" ? r.parts[0].value.toLowerCase() : r.fullName.toLowerCase(),
        ),
      ]);
      const replacement = generateOneRomanName(targetStyle, Math.random, exclude);
      setResults((prev) => prev.map((item, i) => (i === index ? replacement : item)));
      if (noRepeat) {
        const key =
          replacement.style === "Gladiator"
            ? replacement.parts[0].value.toLowerCase()
            : replacement.fullName.toLowerCase();
        setUsedNames((prev) => [...prev, key].slice(-400));
      }
      track("generate_success", {
        tool_type: "roman_name_generator",
        style: targetStyle,
        count: 1,
        single_reroll: true,
      });
    },
    [results, style, noRepeat, usedNames],
  );

  const handleCopyOne = useCallback(
    async (item: RomanNameEntry) => {
      try {
        const text = `${item.fullName} [${item.style}] — ${item.latinSummary} | ${item.historicalNote}`;
        await navigator.clipboard.writeText(text);
        setCopiedId(item.id);
        if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
        copyTimerRef.current = window.setTimeout(() => setCopiedId(null), 1500);
        showFeedback(`Copied "${item.fullName}" to clipboard!`);
        track("copy_result", { tool_type: "roman_name_generator", single: true });
      } catch {
        showFeedback("Copy failed — select text manually.");
      }
    },
    [showFeedback],
  );

  const handleCopyAll = useCallback(async () => {
    if (results.length === 0) return;
    try {
      await navigator.clipboard.writeText(formatRomanCopyText(results));
      showFeedback(`Copied ${results.length} Roman names to clipboard!`);
      track("copy_result", { tool_type: "roman_name_generator", single: false });
    } catch {
      showFeedback("Copy failed — select text manually.");
    }
  }, [results, showFeedback]);

  const handleToggleFavorite = useCallback(
    (item: RomanNameEntry) => {
      const exists = favorites.some((f) => f.id === item.id);
      if (exists) {
        writeFavorites(favorites.filter((f) => f.id !== item.id));
        showFeedback(`Removed "${item.fullName}" from saved list.`);
      } else {
        writeFavorites([item, ...favorites]);
        showFeedback(`Saved "${item.fullName}" to your shortlist!`);
      }
    },
    [favorites, showFeedback],
  );

  const handleCopyFavorites = useCallback(async () => {
    if (favorites.length === 0) return;
    try {
      await navigator.clipboard.writeText(formatRomanCopyText(favorites));
      showFeedback(`Copied ${favorites.length} saved Roman names!`);
      track("copy_result", { tool_type: "roman_name_generator", favorites: true });
    } catch {
      showFeedback("Copy failed — select text manually.");
    }
  }, [favorites, showFeedback]);

  const handleReset = useCallback(() => {
    setStyle("all");
    setCount(6);
    setUsedNames([]);
    setResults(INITIAL_ROMAN_NAMES);
    showFeedback("Filters and draw pool reset.");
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
              data-roman-generate
              className="btn-generate"
            >
              <span aria-hidden="true">🏛️</span> Generate Roman Names
            </button>
            <label className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[var(--text-secondary)]">
              <span>Count</span>
              <select
                id="roman-count-select"
                value={count}
                onChange={(e) => setCount(Number(e.target.value))}
                aria-label="Number of Roman names to generate"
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
              data-roman-copy-all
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
                checked={showBreakdown}
                onChange={(e) => setShowBreakdown(e.target.checked)}
                className="accent-[var(--neon-cyan)]"
              />
              <span>Tria Nomina breakdown</span>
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

        {/* Role / Rank Filter Pills */}
        <div
          className="order-2 flex flex-wrap items-center gap-2"
          role="group"
          aria-label="Roman social role filter"
        >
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
            All Roman Roles
          </button>
          {ROMAN_STYLES.map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => {
                setStyle(st);
                handleGenerate(st);
              }}
              data-roman-style={st}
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

        {feedback && (
          <p
            role="status"
            data-roman-feedback
            className="order-3 rounded-xl border border-[var(--neon-cyan)]/35 bg-[rgba(0,229,255,0.08)] px-3.5 py-2 text-xs font-semibold text-[var(--neon-cyan)]"
          >
            {feedback}
          </p>
        )}

        {/* Result Cards */}
        <div className="order-4 grid grid-cols-1 md:grid-cols-2 gap-3" data-roman-results>
          {results.map((item, index) => {
            const isCopied = copiedId === item.id;
            const isFav = favoriteIds.has(item.id);
            return (
              <div
                key={`${item.id}-${index}`}
                data-roman-card={item.id}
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
                        {item.fullName}
                      </h2>
                      {item.abbreviation && (
                        <p className="text-[11px] font-semibold text-[var(--neon-cyan)]">
                          Epigraphic form: {item.abbreviation}
                        </p>
                      )}
                    </div>
                    <span
                      className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${STYLE_BADGE[item.style]}`}
                    >
                      {item.style}
                    </span>
                  </div>

                  {showBreakdown && (
                    <div className="space-y-1 rounded-xl border border-white/10 bg-white/[0.03] p-2.5 text-xs">
                      {item.parts.map((part) => (
                        <div key={`${item.id}-${part.label}`} className="leading-snug">
                          <span className="font-bold text-[var(--neon-cyan)]">{part.label}:</span>{" "}
                          <strong className="text-white">{part.value}</strong>{" "}
                          <span className="text-[var(--text-muted)]">— {part.meaning}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                    {item.historicalNote}
                  </p>
                </div>

                <div className="flex items-center justify-end gap-2 pt-1 border-t border-white/10">
                  <button
                    type="button"
                    onClick={() => handleRerollOne(index)}
                    data-roman-reroll-one
                    className="rounded-lg border border-white/15 px-2.5 py-1.5 text-xs font-bold text-[var(--text-secondary)] hover:border-[var(--neon-cyan)]/50 hover:text-[var(--neon-cyan)] cursor-pointer"
                  >
                    ↻ Re-roll
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCopyOne(item)}
                    data-roman-copy-one
                    className="rounded-lg border border-white/15 px-2.5 py-1.5 text-xs font-bold text-[var(--text-primary)] hover:border-[var(--neon-cyan)]/50 hover:text-[var(--neon-cyan)] cursor-pointer"
                  >
                    {isCopied ? "✓ Copied" : "Copy"}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleToggleFavorite(item)}
                    data-roman-fav-toggle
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
          data-roman-favorites
          className="order-5 rounded-2xl border border-white/12 bg-slate-950/60 p-4 space-y-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3
              className="text-sm font-bold text-white"
              style={{ fontFamily: "var(--font-display)" }}
            >
              ★ Saved Roman Names ({favorites.length})
            </h3>
            {favorites.length > 0 && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyFavorites}
                  data-roman-copy-favorites
                  className="rounded-lg border border-white/15 px-2.5 py-1 text-xs font-bold text-[var(--neon-cyan)] hover:border-[var(--neon-cyan)]/50 cursor-pointer"
                >
                  Copy Shortlist
                </button>
                <button
                  type="button"
                  onClick={() => {
                    writeFavorites([]);
                    showFeedback("Cleared saved Roman names.");
                  }}
                  data-roman-clear-favorites
                  className="rounded-lg border border-white/15 px-2.5 py-1 text-xs font-semibold text-[var(--text-muted)] hover:text-rose-300 cursor-pointer"
                >
                  Clear All
                </button>
              </div>
            )}
          </div>

          {favorites.length === 0 ? (
            <p className="text-xs text-[var(--text-muted)]">
              Tap <strong>☆ Save</strong> on any Roman name card above to keep your historical
              characters, senators, or gladiators locally in your browser.
            </p>
          ) : (
            <ul className="space-y-2">
              {favorites.map((fav) => (
                <li
                  key={fav.id}
                  data-roman-fav-item={fav.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-slate-900/70 px-3 py-2 text-xs"
                >
                  <div className="min-w-0 flex-1">
                    <span className="font-bold text-white">{fav.fullName}</span>{" "}
                    <span className="text-[var(--neon-cyan)]">({fav.style})</span>{" "}
                    <span className="text-[var(--text-muted)]">· {fav.latinSummary}</span>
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
