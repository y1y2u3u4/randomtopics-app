"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import {
  MIDDLE_NAME_CATALOG,
  MIDDLE_NAME_GENDERS,
  MIDDLE_NAME_INITIALS,
  MIDDLE_NAME_STYLES,
  MIDDLE_NAME_SYLLABLES,
  buildFullNamePreview,
  drawMiddleNames,
  filterMiddleNames,
  formatMiddleNamesCopyText,
  getFlowBadge,
  type MiddleNameEntry,
  type MiddleNameGender,
  type MiddleNameStyle,
  type MiddleNameSyllables,
} from "@/data/middleNames";
import { track } from "@/lib/track";

const STORAGE_KEY = "rt_middle_name_favorites_v1";
const STORAGE_CHANGE_EVENT = "rt:middle-name-favorites-change";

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

function writeFavorites(next: MiddleNameEntry[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event(STORAGE_CHANGE_EVENT));
  } catch {
    // Ignore private-mode or quota errors
  }
}

function parseFavorites(raw: string): MiddleNameEntry[] {
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (x): x is MiddleNameEntry =>
        Boolean(x) &&
        typeof x.id === "string" &&
        typeof x.name === "string" &&
        typeof x.gender === "string" &&
        typeof x.meaning === "string",
    );
  } catch {
    return [];
  }
}

const STYLE_BADGE: Record<MiddleNameStyle, string> = {
  Classic: "bg-sky-500/15 text-sky-300 border-sky-400/35",
  Vintage: "bg-amber-500/15 text-amber-300 border-amber-400/35",
  Modern: "bg-fuchsia-500/15 text-fuchsia-300 border-fuchsia-400/35",
  Nature: "bg-emerald-500/15 text-emerald-300 border-emerald-400/35",
  Literary: "bg-violet-500/15 text-violet-300 border-violet-400/35",
};

const INITIAL_MIDDLE_NAMES: MiddleNameEntry[] = [
  MIDDLE_NAME_CATALOG[0],   // Grace (Girl, 1 syl, Classic)
  MIDDLE_NAME_CATALOG[9],   // Mae (Girl, 1 syl, Vintage)
  MIDDLE_NAME_CATALOG[42],  // Clara (Girl, 2 syl, Vintage)
  MIDDLE_NAME_CATALOG[92],  // James (Boy, 1 syl, Classic)
  MIDDLE_NAME_CATALOG[133], // Arthur (Boy, 2 syl, Vintage)
  MIDDLE_NAME_CATALOG[160], // Theodore (Boy, 3 syl, Classic)
  MIDDLE_NAME_CATALOG[182], // Quinn (Gender-Neutral, 1 syl, Classic)
  MIDDLE_NAME_CATALOG[223], // Rowan (Gender-Neutral, 2 syl, Nature)
].filter(Boolean);

export default function MiddleNameGenerator() {
  const [gender, setGender] = useState<MiddleNameGender | "all">("all");
  const [syllables, setSyllables] = useState<MiddleNameSyllables | "all">("all");
  const [style, setStyle] = useState<MiddleNameStyle | "all">("all");
  const [lastInitial, setLastInitial] = useState<string | "all">("all");
  const [firstName, setFirstName] = useState<string>("");
  const [lastName, setLastName] = useState<string>("");
  const [count, setCount] = useState<number>(8);
  const [noRepeat, setNoRepeat] = useState<boolean>(true);

  const [results, setResults] = useState<MiddleNameEntry[]>(INITIAL_MIDDLE_NAMES);
  const [usedIds, setUsedIds] = useState<string[]>(INITIAL_MIDDLE_NAMES.map((m) => m.id));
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

  const effectiveLastInitial = useMemo(() => {
    const trimmed = lastName.trim();
    if (trimmed && /^[a-zA-Z]/.test(trimmed)) return trimmed[0].toUpperCase();
    return lastInitial;
  }, [lastName, lastInitial]);

  const pool = useMemo(
    () =>
      filterMiddleNames({
        gender,
        syllables,
        style,
        lastNameInitial: effectiveLastInitial,
        avoidClashingEnding: true,
      }),
    [gender, syllables, style, effectiveLastInitial],
  );

  const remainingCount = useMemo(() => {
    const usedSet = new Set(usedIds);
    return pool.filter((item) => !usedSet.has(item.id)).length;
  }, [pool, usedIds]);

  const favoriteIds = useMemo(() => new Set(favorites.map((f) => f.id)), [favorites]);

  const handleGenerate = useCallback(
    (overrideCount?: number) => {
      if (pool.length === 0) {
        setResults([]);
        showFeedback("No middle names match that exact filter combination. Try setting one filter to All.");
        return;
      }
      const target = Math.max(1, Math.min(20, overrideCount ?? count));
      const { drawn, nextUsed, reshuffled } = drawMiddleNames(pool, target, usedIds, noRepeat);
      setResults(drawn);
      setUsedIds(nextUsed);
      if (reshuffled) {
        showFeedback("Every matching middle name shown — reshuffled a fresh pool!");
      }
      track("generate_success", {
        tool_type: "middle_name_generator",
        gender,
        syllables: String(syllables),
        style,
        last_initial: effectiveLastInitial,
        count: drawn.length,
      });
    },
    [pool, count, usedIds, noRepeat, gender, syllables, style, effectiveLastInitial, showFeedback],
  );

  const handleRerollOne = useCallback(
    (index: number) => {
      const currentIds = new Set(results.map((r) => r.id));
      const candidates = pool.filter((p) => !currentIds.has(p.id));
      const pickPool = candidates.length > 0 ? candidates : pool;
      if (pickPool.length === 0) return;
      const next = pickPool[Math.floor(Math.random() * pickPool.length)];
      setResults((prev) => prev.map((item, i) => (i === index ? next : item)));
      setUsedIds((prev) => (prev.includes(next.id) ? prev : [...prev, next.id]));
    },
    [pool, results],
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
    (entry: MiddleNameEntry) => {
      const exists = favorites.some((f) => f.id === entry.id);
      const next = exists
        ? favorites.filter((f) => f.id !== entry.id)
        : [entry, ...favorites].slice(0, 60);
      writeFavorites(next);
      showFeedback(exists ? `Removed ${entry.name} from favorites` : `Saved ${entry.name} to favorites`);
    },
    [favorites, showFeedback],
  );

  const handleClearFavorites = useCallback(() => {
    writeFavorites([]);
    showFeedback("Cleared saved middle names");
  }, [showFeedback]);

  return (
    <div className="space-y-5" data-middle-name-generator>
      {/* Controls panel */}
      <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 sm:p-5 space-y-4">
        {/* Optional First & Last Name Live Cadence Preview */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label className="block space-y-1.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              First Name (Optional Preview)
            </span>
            <input
              type="text"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value.slice(0, 24))}
              placeholder="e.g. Elena, Oliver, Avery"
              className="w-full rounded-xl border border-white/15 bg-black/30 px-3 py-2 text-sm text-white placeholder:text-white/35 focus:border-[var(--neon-cyan)] focus:outline-none"
            />
          </label>
          <label className="block space-y-1.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Last Name (Optional Preview)
            </span>
            <input
              type="text"
              value={lastName}
              onChange={(e) => setLastName(e.target.value.slice(0, 24))}
              placeholder="e.g. Bennett, Brooks, Hayes"
              className="w-full rounded-xl border border-white/15 bg-black/30 px-3 py-2 text-sm text-white placeholder:text-white/35 focus:border-[var(--neon-cyan)] focus:outline-none"
            />
          </label>
        </div>

        {/* Core Filters */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <label className="block space-y-1.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Gender
            </span>
            <select
              value={gender}
              onChange={(e) => {
                setGender(e.target.value as MiddleNameGender | "all");
                setUsedIds([]);
              }}
              className="w-full rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-sm text-white focus:border-[var(--neon-cyan)] focus:outline-none"
            >
              <option value="all">All Genders</option>
              {MIDDLE_NAME_GENDERS.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Syllables
            </span>
            <select
              value={String(syllables)}
              onChange={(e) => {
                const v = e.target.value;
                setSyllables(v === "all" ? "all" : (Number(v) as MiddleNameSyllables));
                setUsedIds([]);
              }}
              className="w-full rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-sm text-white focus:border-[var(--neon-cyan)] focus:outline-none"
            >
              <option value="all">Any Syllables</option>
              {MIDDLE_NAME_SYLLABLES.map((s) => (
                <option key={s} value={s}>
                  {s === 3 ? "3+ Syllables" : `${s} Syllable${s > 1 ? "s" : ""}`}
                </option>
              ))}
            </select>
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Style
            </span>
            <select
              value={style}
              onChange={(e) => {
                setStyle(e.target.value as MiddleNameStyle | "all");
                setUsedIds([]);
              }}
              className="w-full rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-sm text-white focus:border-[var(--neon-cyan)] focus:outline-none"
            >
              <option value="all">All Styles</option>
              {MIDDLE_NAME_STYLES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Last Name Initial
            </span>
            <select
              value={lastInitial}
              onChange={(e) => {
                setLastInitial(e.target.value);
                setUsedIds([]);
              }}
              className="w-full rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-sm text-white focus:border-[var(--neon-cyan)] focus:outline-none"
            >
              <option value="all">Any Initial (A–Z)</option>
              {MIDDLE_NAME_INITIALS.map((ch) => (
                <option key={ch} value={ch}>
                  Flows with {ch}…
                </option>
              ))}
            </select>
          </label>
        </div>

        {/* Action bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => handleGenerate()}
              className="rounded-xl bg-[var(--neon-cyan)] px-5 py-2.5 text-sm font-bold text-slate-950 shadow-lg shadow-cyan-500/20 transition hover:brightness-110 active:scale-[0.98]"
            >
              Generate Middle Names
            </button>
            <label className="inline-flex items-center gap-2 text-xs text-[var(--text-muted)]">
              <span>Batch:</span>
              <select
                value={count}
                onChange={(e) => setCount(Number(e.target.value))}
                className="rounded-lg border border-white/15 bg-black/40 px-2 py-1 text-xs text-white"
              >
                {[6, 8, 12, 20].map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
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

          <div className="flex items-center gap-2">
            <span className="text-xs text-[var(--text-muted)]">
              {pool.length} matching · {remainingCount} unseen
            </span>
            {results.length > 0 && (
              <button
                type="button"
                onClick={() =>
                  handleCopy(
                    formatMiddleNamesCopyText(results, firstName, lastName, effectiveLastInitial),
                    "copy-all",
                    `${results.length} middle names`,
                  )
                }
                className="rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/10 transition"
              >
                {copiedId === "copy-all" ? "Copied All ✓" : "Copy All"}
              </button>
            )}
          </div>
        </div>

        <div className="min-h-[20px] text-xs text-[var(--neon-cyan)]" aria-live="polite">
          {feedback ?? ""}
        </div>
      </div>

      {/* Results Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {results.map((entry, idx) => {
          const isSaved = favoriteIds.has(entry.id);
          const { display, initials } = buildFullNamePreview(
            entry.name,
            firstName,
            lastName,
            effectiveLastInitial,
          );
          const flowText = getFlowBadge(entry, effectiveLastInitial);

          return (
            <div
              key={`${entry.id}-${idx}`}
              className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 flex flex-col justify-between gap-3 hover:border-white/20 transition"
            >
              <div className="space-y-1.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-lg font-bold text-white tracking-tight">{display}</p>
                    {initials && (firstName.trim() || lastName.trim() || effectiveLastInitial !== "all") && (
                      <p className="text-xs text-[var(--text-muted)]">
                        Monogram: <span className="font-mono text-white/80">{initials}</span>
                      </p>
                    )}
                  </div>
                  <span
                    className={`shrink-0 rounded-full border px-2 py-0.5 text-[11px] font-semibold ${STYLE_BADGE[entry.style]}`}
                  >
                    {entry.style}
                  </span>
                </div>

                <p className="text-xs text-white/75">
                  <span className="font-semibold text-[var(--neon-cyan)]">{entry.origin}</span>
                  {" · "}
                  {entry.meaning}
                </p>

                <div className="flex flex-wrap gap-1.5 pt-0.5 text-[11px] text-[var(--text-muted)]">
                  <span className="rounded-md bg-white/5 px-2 py-0.5">{entry.gender}</span>
                  <span className="rounded-md bg-white/5 px-2 py-0.5">
                    {entry.syllables === 3 ? "3+ syl" : `${entry.syllables} syl`}
                  </span>
                  <span className="rounded-md bg-white/5 px-2 py-0.5">{flowText}</span>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/[0.06]">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleCopy(display, entry.id, display)}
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

      {/* Saved Favorites Shortlist */}
      <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-white">
            Saved Middle Names ({favorites.length})
          </h2>
          {favorites.length > 0 && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  handleCopy(
                    formatMiddleNamesCopyText(favorites, firstName, lastName, effectiveLastInitial),
                    "copy-favs",
                    `${favorites.length} saved middle names`,
                  )
                }
                className="rounded-lg border border-white/15 bg-white/5 px-2.5 py-1 text-xs font-semibold text-white hover:bg-white/10 transition"
              >
                {copiedId === "copy-favs" ? "Copied ✓" : "Copy Shortlist"}
              </button>
              <button
                type="button"
                onClick={handleClearFavorites}
                className="rounded-lg border border-white/10 px-2.5 py-1 text-xs text-[var(--text-muted)] hover:text-white transition"
              >
                Clear
              </button>
            </div>
          )}
        </div>
        {favorites.length === 0 ? (
          <p className="text-xs text-[var(--text-muted)]">
            Click <strong>Save ☆</strong> on any card to build your shortlist—saved locally in your browser.
          </p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {favorites.map((fav) => {
              const { display } = buildFullNamePreview(
                fav.name,
                firstName,
                lastName,
                effectiveLastInitial,
              );
              return (
                <span
                  key={fav.id}
                  className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/30 bg-amber-500/10 px-3 py-1 text-xs text-amber-100"
                >
                  <span>{display}</span>
                  <button
                    type="button"
                    onClick={() => handleToggleFavorite(fav)}
                    className="text-amber-300/80 hover:text-white"
                    aria-label={`Remove ${fav.name}`}
                  >
                    ×
                  </button>
                </span>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
