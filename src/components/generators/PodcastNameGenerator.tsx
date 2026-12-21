"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import {
  INITIAL_PODCAST_NAMES,
  PODCAST_LENGTHS,
  PODCAST_STYLES,
  PODCAST_TOPICS,
  formatPodcastNameCopyText,
  generatePodcastNameBatch,
  type PodcastLength,
  type PodcastNameResult,
  type PodcastStyle,
  type PodcastTopic,
} from "@/data/podcastNames";
import { track } from "@/lib/track";

const STORAGE_KEY = "rt_podcast_name_favorites_v1";
const STORAGE_CHANGE_EVENT = "rt:podcast-name-favorites-change";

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

function writeFavorites(next: PodcastNameResult[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event(STORAGE_CHANGE_EVENT));
  } catch {
    // Ignore storage errors
  }
}

function parseFavorites(raw: string): PodcastNameResult[] {
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (x): x is PodcastNameResult =>
        Boolean(x) &&
        typeof x.id === "string" &&
        typeof x.title === "string" &&
        typeof x.topic === "string",
    );
  } catch {
    return [];
  }
}

const STYLE_BADGE: Record<PodcastStyle, string> = {
  Catchy: "bg-sky-500/15 text-sky-300 border-sky-400/35",
  Minimalist: "bg-emerald-500/15 text-emerald-300 border-emerald-400/35",
  "Clever & Punny": "bg-fuchsia-500/15 text-fuchsia-300 border-fuchsia-400/35",
  Professional: "bg-amber-500/15 text-amber-300 border-amber-400/35",
  "Bold & Edgy": "bg-rose-500/15 text-rose-300 border-rose-400/35",
};

export default function PodcastNameGenerator() {
  const [topic, setTopic] = useState<PodcastTopic | "all">("all");
  const [style, setStyle] = useState<PodcastStyle | "all">("all");
  const [length, setLength] = useState<PodcastLength | "all">("all");
  const [keyword, setKeyword] = useState<string>("");
  const [count, setCount] = useState<number>(6);
  const [includeTagline, setIncludeTagline] = useState<boolean>(true);
  const [noRepeat, setNoRepeat] = useState<boolean>(true);

  const [results, setResults] = useState<PodcastNameResult[]>([...INITIAL_PODCAST_NAMES]);
  const [usedKeys, setUsedKeys] = useState<string[]>(
    INITIAL_PODCAST_NAMES.map((p) => p.title.toLowerCase()),
  );

  const rawFavorites = useSyncExternalStore(
    subscribeFavorites,
    getFavoritesSnapshot,
    getServerFavoritesSnapshot,
  );
  const favorites = useMemo(() => parseFavorites(rawFavorites), [rawFavorites]);
  const favoriteTitles = useMemo(() => new Set(favorites.map((f) => f.title)), [favorites]);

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
    const { drawn, nextUsed } = generatePodcastNameBatch(
      { topic, style, length, includeTagline, keyword },
      count,
      usedKeys,
      noRepeat,
    );
    setResults(drawn);
    setUsedKeys(nextUsed.slice(-240));
    track("generate_success", {
      tool_type: "podcast_name_generator",
      topic,
      style,
      length,
      has_keyword: keyword.trim().length > 0,
      count: drawn.length,
    });
  }, [topic, style, length, includeTagline, keyword, count, usedKeys, noRepeat]);

  const handleRerollOne = useCallback(
    (index: number) => {
      const { drawn, nextUsed } = generatePodcastNameBatch(
        { topic, style, length, includeTagline, keyword },
        1,
        usedKeys,
        true,
      );
      if (drawn.length === 0) return;
      setResults((prev) => prev.map((item, i) => (i === index ? drawn[0] : item)));
      setUsedKeys(nextUsed.slice(-240));
    },
    [topic, style, length, includeTagline, keyword, usedKeys],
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
    (entry: PodcastNameResult) => {
      const exists = favorites.some((f) => f.title === entry.title);
      const next = exists
        ? favorites.filter((f) => f.title !== entry.title)
        : [entry, ...favorites].slice(0, 60);
      writeFavorites(next);
      showFeedback(exists ? `Removed ${entry.title}` : `Saved ${entry.title}`);
    },
    [favorites, showFeedback],
  );

  return (
    <div className="space-y-5" data-podcast-name-generator>
      {/* Controls */}
      <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 sm:p-5 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <label className="block space-y-1.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Topic / Niche
            </span>
            <select
              value={topic}
              onChange={(e) => setTopic(e.target.value as PodcastTopic | "all")}
              className="w-full rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-sm text-white focus:border-[var(--neon-cyan)] focus:outline-none"
            >
              <option value="all">All Topics</option>
              {PODCAST_TOPICS.map((t) => (
                <option key={t} value={t}>
                  {t}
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
              onChange={(e) => setStyle(e.target.value as PodcastStyle | "all")}
              className="w-full rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-sm text-white focus:border-[var(--neon-cyan)] focus:outline-none"
            >
              <option value="all">All Styles</option>
              {PODCAST_STYLES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Title Length
            </span>
            <select
              value={length}
              onChange={(e) => setLength(e.target.value as PodcastLength | "all")}
              className="w-full rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-sm text-white focus:border-[var(--neon-cyan)] focus:outline-none"
            >
              <option value="all">Any Length</option>
              {PODCAST_LENGTHS.map((l) => (
                <option key={l} value={l}>
                  {l}
                </option>
              ))}
            </select>
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              How Many Names
            </span>
            <select
              value={count}
              onChange={(e) => setCount(Number(e.target.value))}
              className="w-full rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-sm text-white focus:border-[var(--neon-cyan)] focus:outline-none"
            >
              {[1, 4, 6, 8, 12].map((n) => (
                <option key={n} value={n}>
                  {n} {n === 1 ? "Name" : "Names"}
                </option>
              ))}
            </select>
          </label>
        </div>

        <label className="block space-y-1.5">
          <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            Optional Keyword (No AI — instant template pairing)
          </span>
          <input
            type="text"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="e.g. Marathon, Coffee, Books, Startups..."
            maxLength={24}
            className="w-full rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-sm text-white placeholder:text-white/35 focus:border-[var(--neon-cyan)] focus:outline-none"
          />
        </label>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleGenerate}
              className="rounded-xl bg-[var(--neon-cyan)] px-5 py-2.5 text-sm font-bold text-slate-950 shadow-lg shadow-cyan-500/20 transition hover:brightness-110 active:scale-[0.98]"
            >
              Generate Podcast Names
            </button>

            <label className="inline-flex items-center gap-1.5 text-xs text-white/85 cursor-pointer">
              <input
                type="checkbox"
                checked={includeTagline}
                onChange={(e) => setIncludeTagline(e.target.checked)}
                className="accent-[var(--neon-cyan)]"
              />
              <span>Include Tagline</span>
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
                formatPodcastNameCopyText(results, includeTagline),
                "copy-all",
                `${results.length} podcast names`,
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
          const isSaved = favoriteTitles.has(entry.title);
          const copyValue = includeTagline ? `${entry.title} — ${entry.tagline}` : entry.title;

          return (
            <div
              key={`${entry.id}-${idx}`}
              className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 flex flex-col justify-between gap-3 hover:border-white/20 transition"
            >
              <div className="space-y-1.5">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-base font-bold text-white tracking-tight">{entry.title}</p>
                  <span
                    className={`shrink-0 rounded-full border px-2 py-0.5 text-[11px] font-semibold ${STYLE_BADGE[entry.style]}`}
                  >
                    {entry.style}
                  </span>
                </div>

                <div className="flex flex-wrap gap-1.5 text-[11px] text-[var(--text-muted)]">
                  <span>{entry.topic}</span>
                  <span>·</span>
                  <span>{entry.length}</span>
                </div>

                {includeTagline && (
                  <p className="text-xs text-white/75 leading-relaxed">{entry.tagline}</p>
                )}
              </div>

              <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/[0.06]">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleCopy(copyValue, entry.id, entry.title)}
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
                  aria-label={`Re-roll ${entry.title}`}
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
            Saved Podcast Names ({favorites.length})
          </h2>
          {favorites.length > 0 && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  handleCopy(
                    formatPodcastNameCopyText(favorites, includeTagline),
                    "copy-favs",
                    `${favorites.length} saved podcast names`,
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
                  showFeedback("Cleared saved podcast names");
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
            Tap <strong>Save ☆</strong> on any podcast title to build a shortlist before checking
            Apple Podcasts, Spotify, and domain availability.
          </p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {favorites.map((fav) => (
              <span
                key={fav.title}
                className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/30 bg-amber-500/10 px-3 py-1 text-xs text-amber-100"
              >
                <span>{fav.title}</span>
                <button
                  type="button"
                  onClick={() => handleToggleFavorite(fav)}
                  className="text-amber-300/80 hover:text-white"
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
