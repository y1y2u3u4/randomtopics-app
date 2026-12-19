"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import {
  ART_DIFFICULTIES,
  ART_LIGHTINGS,
  ART_MEDIA,
  ART_THEMES,
  INITIAL_ART_PROMPTS,
  formatArtPromptCopyText,
  generateArtPromptBatch,
  type ArtDifficulty,
  type ArtLighting,
  type ArtMedium,
  type ArtPromptResult,
  type ArtTheme,
} from "@/data/artPrompts";
import { track } from "@/lib/track";

const STORAGE_KEY = "rt_art_prompt_favorites_v1";
const STORAGE_CHANGE_EVENT = "rt:art-prompt-favorites-change";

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

function writeFavorites(next: ArtPromptResult[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event(STORAGE_CHANGE_EVENT));
  } catch {
    // Ignore storage errors
  }
}

function parseFavorites(raw: string): ArtPromptResult[] {
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (x): x is ArtPromptResult =>
        Boolean(x) &&
        typeof x.id === "string" &&
        typeof x.title === "string" &&
        typeof x.prompt === "string",
    );
  } catch {
    return [];
  }
}

const THEME_BADGE: Record<ArtTheme, string> = {
  Character: "bg-fuchsia-500/15 text-fuchsia-300 border-fuchsia-400/35",
  Landscape: "bg-emerald-500/15 text-emerald-300 border-emerald-400/35",
  Creature: "bg-amber-500/15 text-amber-300 border-amber-400/35",
  Architecture: "bg-sky-500/15 text-sky-300 border-sky-400/35",
  "Still Life": "bg-orange-500/15 text-orange-300 border-orange-400/35",
  "Sci-Fi & Cyberpunk": "bg-cyan-500/15 text-cyan-300 border-cyan-400/35",
};

export default function ArtPromptGenerator() {
  const [theme, setTheme] = useState<ArtTheme | "all">("all");
  const [medium, setMedium] = useState<ArtMedium | "all">("all");
  const [lighting, setLighting] = useState<ArtLighting | "all">("all");
  const [difficulty, setDifficulty] = useState<ArtDifficulty | "all">("all");
  const [includeTips, setIncludeTips] = useState<boolean>(true);
  const [count, setCount] = useState<number>(6);
  const [noRepeat, setNoRepeat] = useState<boolean>(true);

  const [results, setResults] = useState<ArtPromptResult[]>([...INITIAL_ART_PROMPTS]);
  const [usedKeys, setUsedKeys] = useState<string[]>(
    INITIAL_ART_PROMPTS.map((p) => `${p.title.toLowerCase()}|${p.medium}|${p.lighting}`),
  );

  const rawFavorites = useSyncExternalStore(
    subscribeFavorites,
    getFavoritesSnapshot,
    getServerFavoritesSnapshot,
  );
  const favorites = useMemo(() => parseFavorites(rawFavorites), [rawFavorites]);
  const favoriteKeys = useMemo(() => new Set(favorites.map((f) => f.prompt)), [favorites]);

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
    const { drawn, nextUsed } = generateArtPromptBatch(
      { theme, medium, lighting, difficulty, includeTips },
      count,
      usedKeys,
      noRepeat,
    );
    setResults(drawn);
    setUsedKeys(nextUsed.slice(-240));
    track("generate_success", {
      tool_type: "art_prompt_generator",
      theme,
      medium,
      lighting,
      difficulty,
      count: drawn.length,
    });
  }, [theme, medium, lighting, difficulty, includeTips, count, usedKeys, noRepeat]);

  const handleRerollOne = useCallback(
    (index: number) => {
      const { drawn, nextUsed } = generateArtPromptBatch(
        { theme, medium, lighting, difficulty, includeTips },
        1,
        usedKeys,
        true,
      );
      if (drawn.length === 0) return;
      setResults((prev) => prev.map((item, i) => (i === index ? drawn[0] : item)));
      setUsedKeys(nextUsed.slice(-240));
    },
    [theme, medium, lighting, difficulty, includeTips, usedKeys],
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
    (entry: ArtPromptResult) => {
      const exists = favorites.some((f) => f.prompt === entry.prompt);
      const next = exists
        ? favorites.filter((f) => f.prompt !== entry.prompt)
        : [entry, ...favorites].slice(0, 60);
      writeFavorites(next);
      showFeedback(exists ? `Removed "${entry.title}"` : `Saved "${entry.title}"`);
    },
    [favorites, showFeedback],
  );

  return (
    <div className="space-y-5" data-art-prompt-generator>
      {/* Controls */}
      <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 sm:p-5 space-y-4">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <label className="block space-y-1.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Subject / Theme
            </span>
            <select
              value={theme}
              onChange={(e) => setTheme(e.target.value as ArtTheme | "all")}
              className="w-full rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-sm text-white focus:border-[var(--neon-cyan)] focus:outline-none"
            >
              <option value="all">All Themes</option>
              {ART_THEMES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Medium
            </span>
            <select
              value={medium}
              onChange={(e) => setMedium(e.target.value as ArtMedium | "all")}
              className="w-full rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-sm text-white focus:border-[var(--neon-cyan)] focus:outline-none"
            >
              <option value="all">All Media</option>
              {ART_MEDIA.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Lighting
            </span>
            <select
              value={lighting}
              onChange={(e) => setLighting(e.target.value as ArtLighting | "all")}
              className="w-full rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-sm text-white focus:border-[var(--neon-cyan)] focus:outline-none"
            >
              <option value="all">All Lighting</option>
              {ART_LIGHTINGS.map((l) => (
                <option key={l} value={l}>
                  {l}
                </option>
              ))}
            </select>
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Difficulty
            </span>
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value as ArtDifficulty | "all")}
              className="w-full rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-sm text-white focus:border-[var(--neon-cyan)] focus:outline-none"
            >
              <option value="all">All Levels</option>
              {ART_DIFFICULTIES.map((d) => (
                <option key={d} value={d}>
                  {d}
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
              Generate Art Prompts
            </button>

            <label className="inline-flex items-center gap-1.5 text-xs text-white/85 cursor-pointer">
              <input
                type="checkbox"
                checked={includeTips}
                onChange={(e) => setIncludeTips(e.target.checked)}
                className="accent-[var(--neon-cyan)]"
              />
              <span>Show Palette &amp; Composition Tip</span>
            </label>

            <label className="inline-flex items-center gap-2 text-xs text-[var(--text-muted)]">
              <span>Batch:</span>
              <select
                value={count}
                onChange={(e) => setCount(Number(e.target.value))}
                className="rounded-lg border border-white/15 bg-black/40 px-2 py-1 text-xs text-white"
              >
                {[4, 6, 8].map((n) => (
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

          <button
            type="button"
            onClick={() =>
              handleCopy(
                formatArtPromptCopyText(results, includeTips),
                "copy-all",
                `${results.length} art prompts`,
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
          const isSaved = favoriteKeys.has(entry.prompt);
          const copyValue = formatArtPromptCopyText([entry], includeTips);

          return (
            <div
              key={`${entry.id}-${idx}`}
              className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 flex flex-col justify-between gap-3 hover:border-white/20 transition"
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-base font-bold text-white tracking-tight">{entry.title}</p>
                  <span
                    className={`shrink-0 rounded-full border px-2 py-0.5 text-[11px] font-semibold ${THEME_BADGE[entry.theme]}`}
                  >
                    {entry.theme}
                  </span>
                </div>

                <p className="text-xs leading-relaxed text-white/85">{entry.prompt}</p>

                {includeTips && (
                  <div className="rounded-xl border border-white/[0.07] bg-black/25 p-2.5 space-y-1 text-[11px]">
                    <p className="text-white/80">
                      <span className="font-semibold text-[var(--neon-cyan)]">Palette:</span>{" "}
                      {entry.palette}
                    </p>
                    <p className="text-[var(--text-muted)]">
                      <span className="font-semibold text-white/75">Composition:</span>{" "}
                      {entry.compositionTip}
                    </p>
                  </div>
                )}

                <div className="flex flex-wrap gap-1.5 pt-0.5 text-[11px] text-[var(--text-muted)]">
                  <span className="rounded-md bg-white/5 px-2 py-0.5">{entry.medium}</span>
                  <span className="rounded-md bg-white/5 px-2 py-0.5">{entry.lighting}</span>
                  <span className="rounded-md bg-white/5 px-2 py-0.5">{entry.difficulty}</span>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/[0.06]">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleCopy(copyValue, entry.id, `"${entry.title}"`)}
                    className="rounded-lg border border-white/15 bg-white/5 px-2.5 py-1 text-xs font-semibold text-white hover:bg-white/10 transition"
                  >
                    {copiedId === entry.id ? "Copied ✓" : "Copy"}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleToggleFavorite(entry)}
                    className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition ${
                      isSaved
                        ? "border-cyan-400/50 bg-cyan-500/20 text-cyan-200"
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
                  aria-label={`Re-roll ${entry.title}`}
                >
                  Re-roll ↻
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Saved Sketchbook List */}
      <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-white">
            Saved Sketchbook Prompts ({favorites.length})
          </h2>
          {favorites.length > 0 && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  handleCopy(
                    formatArtPromptCopyText(favorites, includeTips),
                    "copy-favs",
                    `${favorites.length} saved art prompts`,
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
                  showFeedback("Cleared saved art prompts");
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
            Tap <strong>Save ☆</strong> on any prompt card to keep a sketchbook queue across visits.
          </p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {favorites.map((fav) => (
              <span
                key={fav.prompt}
                className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/30 bg-cyan-500/10 px-3 py-1 text-xs text-cyan-100"
              >
                <span>
                  {fav.title} ({fav.medium} · {fav.lighting})
                </span>
                <button
                  type="button"
                  onClick={() => handleToggleFavorite(fav)}
                  className="text-cyan-300/80 hover:text-white"
                  aria-label={`Remove ${fav.title}`}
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
