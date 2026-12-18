"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import {
  DISCORD_LENGTHS,
  DISCORD_STYLES,
  INITIAL_DISCORD_NAMES,
  formatDiscordCopyText,
  generateDiscordBatch,
  type DiscordLength,
  type DiscordNameEntry,
  type DiscordStyle,
} from "@/data/discordNames";
import { track } from "@/lib/track";

const STORAGE_KEY = "rt_discord_name_favorites_v1";
const STORAGE_CHANGE_EVENT = "rt:discord-name-favorites-change";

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

function writeFavorites(next: DiscordNameEntry[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event(STORAGE_CHANGE_EVENT));
  } catch {
    // Ignore storage errors
  }
}

function parseFavorites(raw: string): DiscordNameEntry[] {
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (x): x is DiscordNameEntry =>
        Boolean(x) &&
        typeof x.id === "string" &&
        typeof x.displayName === "string" &&
        typeof x.handle === "string",
    );
  } catch {
    return [];
  }
}

const STYLE_BADGE: Record<DiscordStyle, string> = {
  Aesthetic: "bg-fuchsia-500/15 text-fuchsia-300 border-fuchsia-400/35",
  Gaming: "bg-cyan-500/15 text-cyan-300 border-cyan-400/35",
  Funny: "bg-amber-500/15 text-amber-300 border-amber-400/35",
  Minimal: "bg-slate-400/15 text-slate-200 border-slate-400/35",
};

export default function DiscordNameGenerator() {
  const [style, setStyle] = useState<DiscordStyle | "all">("all");
  const [length, setLength] = useState<DiscordLength | "all">("all");
  const [symbols, setSymbols] = useState<boolean>(true);
  const [keyword, setKeyword] = useState<string>("");
  const [count, setCount] = useState<number>(8);
  const [noRepeat, setNoRepeat] = useState<boolean>(true);

  const [results, setResults] = useState<DiscordNameEntry[]>([...INITIAL_DISCORD_NAMES]);
  const [usedKeys, setUsedKeys] = useState<string[]>(
    INITIAL_DISCORD_NAMES.map((d) => d.displayName.toLowerCase()),
  );

  const rawFavorites = useSyncExternalStore(
    subscribeFavorites,
    getFavoritesSnapshot,
    getServerFavoritesSnapshot,
  );
  const favorites = useMemo(() => parseFavorites(rawFavorites), [rawFavorites]);
  const favoriteDisplayNames = useMemo(
    () => new Set(favorites.map((f) => f.displayName)),
    [favorites],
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
    const { drawn, nextUsed } = generateDiscordBatch(
      { style, length, symbols, keyword },
      count,
      usedKeys,
      noRepeat,
    );
    setResults(drawn);
    setUsedKeys(nextUsed.slice(-240));
    track("generate_success", {
      tool_type: "discord_name_generator",
      style,
      length,
      symbols,
      has_keyword: Boolean(keyword.trim()),
      count: drawn.length,
    });
  }, [style, length, symbols, keyword, count, usedKeys, noRepeat]);

  const handleRerollOne = useCallback(
    (index: number) => {
      const { drawn, nextUsed } = generateDiscordBatch(
        { style, length, symbols, keyword },
        1,
        usedKeys,
        true,
      );
      if (drawn.length === 0) return;
      setResults((prev) => prev.map((item, i) => (i === index ? drawn[0] : item)));
      setUsedKeys(nextUsed.slice(-240));
    },
    [style, length, symbols, keyword, usedKeys],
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
    (entry: DiscordNameEntry) => {
      const exists = favorites.some((f) => f.displayName === entry.displayName);
      const next = exists
        ? favorites.filter((f) => f.displayName !== entry.displayName)
        : [entry, ...favorites].slice(0, 60);
      writeFavorites(next);
      showFeedback(exists ? `Removed ${entry.displayName}` : `Saved ${entry.displayName}`);
    },
    [favorites, showFeedback],
  );

  return (
    <div className="space-y-5" data-discord-name-generator>
      {/* Controls */}
      <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 sm:p-5 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <label className="block space-y-1.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Style
            </span>
            <select
              value={style}
              onChange={(e) => setStyle(e.target.value as DiscordStyle | "all")}
              className="w-full rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-sm text-white focus:border-[var(--neon-cyan)] focus:outline-none"
            >
              <option value="all">All Styles</option>
              {DISCORD_STYLES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Length
            </span>
            <select
              value={length}
              onChange={(e) => setLength(e.target.value as DiscordLength | "all")}
              className="w-full rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-sm text-white focus:border-[var(--neon-cyan)] focus:outline-none"
            >
              <option value="all">Any Length (≤32 chars)</option>
              {DISCORD_LENGTHS.map((len) => (
                <option key={len} value={len}>
                  {len === "Short"
                    ? "Short (≤10 chars)"
                    : len === "Medium"
                      ? "Medium (11–18 chars)"
                      : "Long (19–32 chars)"}
                </option>
              ))}
            </select>
          </label>

          <label className="block space-y-1.5 sm:col-span-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Custom Word / Vibe (Optional)
            </span>
            <input
              type="text"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value.slice(0, 14))}
              placeholder="e.g. luna, kai, pixel, mochi"
              className="w-full rounded-xl border border-white/15 bg-black/30 px-3 py-2 text-sm text-white placeholder:text-white/35 focus:border-[var(--neon-cyan)] focus:outline-none"
            />
          </label>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleGenerate}
              className="rounded-xl bg-[var(--neon-cyan)] px-5 py-2.5 text-sm font-bold text-slate-950 shadow-lg shadow-cyan-500/20 transition hover:brightness-110 active:scale-[0.98]"
            >
              Generate Discord Names
            </button>

            <label className="inline-flex items-center gap-1.5 text-xs text-white/85 cursor-pointer">
              <input
                type="checkbox"
                checked={symbols}
                onChange={(e) => setSymbols(e.target.checked)}
                className="accent-[var(--neon-cyan)]"
              />
              <span>Include Symbols (✧ ⚡ ツ)</span>
            </label>

            <label className="inline-flex items-center gap-2 text-xs text-[var(--text-muted)]">
              <span>Batch:</span>
              <select
                value={count}
                onChange={(e) => setCount(Number(e.target.value))}
                className="rounded-lg border border-white/15 bg-black/40 px-2 py-1 text-xs text-white"
              >
                {[6, 8, 12].map((n) => (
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
                formatDiscordCopyText(results),
                "copy-all",
                `${results.length} Discord names`,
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
          const isSaved = favoriteDisplayNames.has(entry.displayName);
          const charCount = [...entry.displayName].length;

          return (
            <div
              key={`${entry.id}-${idx}`}
              className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 flex flex-col justify-between gap-3 hover:border-white/20 transition"
            >
              <div className="space-y-1.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-lg font-bold text-white tracking-tight break-words">
                      {entry.displayName}
                    </p>
                    <p className="text-xs font-mono text-[var(--neon-cyan)]">@{entry.handle}</p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full border px-2 py-0.5 text-[11px] font-semibold ${STYLE_BADGE[entry.style]}`}
                  >
                    {entry.style}
                  </span>
                </div>

                <p className="text-xs text-white/75">{entry.vibe}</p>

                <div className="flex flex-wrap gap-1.5 pt-0.5 text-[11px] text-[var(--text-muted)]">
                  <span className="rounded-md bg-white/5 px-2 py-0.5">{charCount}/32 chars</span>
                  <span className="rounded-md bg-white/5 px-2 py-0.5">{entry.lengthBucket}</span>
                  <span className="rounded-md bg-white/5 px-2 py-0.5">
                    {entry.hasSymbols ? "Symbols On" : "Clean Text"}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/[0.06]">
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleCopy(entry.displayName, `${entry.id}-name`, entry.displayName)}
                    className="rounded-lg border border-white/15 bg-white/5 px-2.5 py-1 text-xs font-semibold text-white hover:bg-white/10 transition"
                  >
                    {copiedId === `${entry.id}-name` ? "Copied ✓" : "Copy Name"}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCopy(entry.handle, `${entry.id}-handle`, `@${entry.handle}`)}
                    className="rounded-lg border border-white/15 bg-white/5 px-2.5 py-1 text-xs font-semibold text-white/90 hover:bg-white/10 transition"
                  >
                    {copiedId === `${entry.id}-handle` ? "Copied ✓" : "Copy @handle"}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleToggleFavorite(entry)}
                    className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition ${
                      isSaved
                        ? "border-fuchsia-400/50 bg-fuchsia-500/20 text-fuchsia-200"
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
                  aria-label={`Re-roll ${entry.displayName}`}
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
            Saved Discord Names ({favorites.length})
          </h2>
          {favorites.length > 0 && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  handleCopy(
                    formatDiscordCopyText(favorites),
                    "copy-favs",
                    `${favorites.length} saved Discord names`,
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
                  showFeedback("Cleared saved Discord names");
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
            Click <strong>Save ☆</strong> on any name to keep a shortlist of display names and @handles.
          </p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {favorites.map((fav) => (
              <span
                key={fav.displayName}
                className="inline-flex items-center gap-1.5 rounded-full border border-fuchsia-400/30 bg-fuchsia-500/10 px-3 py-1 text-xs text-fuchsia-100"
              >
                <span>
                  {fav.displayName} <span className="opacity-70">(@{fav.handle})</span>
                </span>
                <button
                  type="button"
                  onClick={() => handleToggleFavorite(fav)}
                  className="text-fuchsia-300/80 hover:text-white"
                  aria-label={`Remove ${fav.displayName}`}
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
