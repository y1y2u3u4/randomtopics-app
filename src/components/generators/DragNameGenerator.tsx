"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import {
  DRAG_PERSONAS,
  DRAG_STYLES,
  INITIAL_DRAG_NAMES,
  formatDragCopyText,
  generateDragNameBatch,
  type DragNameResult,
  type DragPersona,
  type DragStyle,
} from "@/data/dragNames";
import { track } from "@/lib/track";

const STORAGE_KEY = "rt_drag_name_favorites_v1";
const STORAGE_CHANGE_EVENT = "rt:drag-name-favorites-change";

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

function writeFavorites(next: DragNameResult[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event(STORAGE_CHANGE_EVENT));
  } catch {
    // Ignore storage errors
  }
}

function parseFavorites(raw: string): DragNameResult[] {
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (x): x is DragNameResult =>
        Boolean(x) &&
        typeof x.id === "string" &&
        typeof x.name === "string" &&
        typeof x.haus === "string",
    );
  } catch {
    return [];
  }
}

const STYLE_BADGE: Record<DragStyle, string> = {
  Camp: "bg-amber-500/15 text-amber-300 border-amber-400/35",
  Glamour: "bg-pink-500/15 text-pink-300 border-pink-400/35",
  Punny: "bg-cyan-500/15 text-cyan-300 border-cyan-400/35",
  Edgy: "bg-purple-500/15 text-purple-300 border-purple-400/35",
  Pageant: "bg-rose-500/15 text-rose-300 border-rose-400/35",
};

export default function DragNameGenerator() {
  const [persona, setPersona] = useState<DragPersona | "all">("all");
  const [style, setStyle] = useState<DragStyle | "all">("all");
  const [includeHaus, setIncludeHaus] = useState<boolean>(true);
  const [count, setCount] = useState<number>(6);
  const [noRepeat, setNoRepeat] = useState<boolean>(true);

  const [results, setResults] = useState<DragNameResult[]>([...INITIAL_DRAG_NAMES]);
  const [usedKeys, setUsedKeys] = useState<string[]>(
    INITIAL_DRAG_NAMES.map((d) => d.name.toLowerCase()),
  );

  const rawFavorites = useSyncExternalStore(
    subscribeFavorites,
    getFavoritesSnapshot,
    getServerFavoritesSnapshot,
  );
  const favorites = useMemo(() => parseFavorites(rawFavorites), [rawFavorites]);
  const favoriteNames = useMemo(() => new Set(favorites.map((f) => f.name)), [favorites]);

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
    const { drawn, nextUsed } = generateDragNameBatch(
      { persona, style, includeHaus },
      count,
      usedKeys,
      noRepeat,
    );
    setResults(drawn);
    setUsedKeys(nextUsed.slice(-240));
    track("generate_success", {
      tool_type: "drag_name_generator",
      persona,
      style,
      include_haus: includeHaus,
      count: drawn.length,
    });
  }, [persona, style, includeHaus, count, usedKeys, noRepeat]);

  const handleRerollOne = useCallback(
    (index: number) => {
      const { drawn, nextUsed } = generateDragNameBatch(
        { persona, style, includeHaus },
        1,
        usedKeys,
        true,
      );
      if (drawn.length === 0) return;
      setResults((prev) => prev.map((item, i) => (i === index ? drawn[0] : item)));
      setUsedKeys(nextUsed.slice(-240));
    },
    [persona, style, includeHaus, usedKeys],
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
    (entry: DragNameResult) => {
      const exists = favorites.some((f) => f.name === entry.name);
      const next = exists
        ? favorites.filter((f) => f.name !== entry.name)
        : [entry, ...favorites].slice(0, 60);
      writeFavorites(next);
      showFeedback(exists ? `Removed ${entry.name}` : `Saved ${entry.name}`);
    },
    [favorites, showFeedback],
  );

  return (
    <div className="space-y-5" data-drag-name-generator>
      {/* Controls */}
      <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 sm:p-5 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label className="block space-y-1.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Drag Persona
            </span>
            <select
              value={persona}
              onChange={(e) => setPersona(e.target.value as DragPersona | "all")}
              className="w-full rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-sm text-white focus:border-[var(--neon-cyan)] focus:outline-none"
            >
              <option value="all">All Personas (Queen, King &amp; Royalty)</option>
              {DRAG_PERSONAS.map((p) => (
                <option key={p} value={p}>
                  Drag {p}
                </option>
              ))}
            </select>
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Drag Style
            </span>
            <select
              value={style}
              onChange={(e) => setStyle(e.target.value as DragStyle | "all")}
              className="w-full rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-sm text-white focus:border-[var(--neon-cyan)] focus:outline-none"
            >
              <option value="all">All Styles (Camp, Glamour, Punny, Edgy &amp; Pageant)</option>
              {DRAG_STYLES.map((s) => (
                <option key={s} value={s}>
                  {s}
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
              Generate Drag Names
            </button>

            <label className="inline-flex items-center gap-1.5 text-xs text-white/85 cursor-pointer">
              <input
                type="checkbox"
                checked={includeHaus}
                onChange={(e) => setIncludeHaus(e.target.checked)}
                className="accent-[var(--neon-cyan)]"
              />
              <span>Include Haus / House</span>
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
                formatDragCopyText(results, includeHaus),
                "copy-all",
                `${results.length} drag names`,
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
          const isSaved = favoriteNames.has(entry.name);
          const copyValue = includeHaus ? `${entry.name} — ${entry.haus}` : entry.name;

          return (
            <div
              key={`${entry.id}-${idx}`}
              className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 flex flex-col justify-between gap-3 hover:border-white/20 transition"
            >
              <div className="space-y-1.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-lg font-bold text-white tracking-tight">{entry.name}</p>
                    {includeHaus && (
                      <p className="text-xs font-medium text-[var(--neon-cyan)]">{entry.haus}</p>
                    )}
                  </div>
                  <span
                    className={`shrink-0 rounded-full border px-2 py-0.5 text-[11px] font-semibold ${STYLE_BADGE[entry.style]}`}
                  >
                    {entry.style}
                  </span>
                </div>

                <p className="text-xs text-white/75">{entry.vibe}</p>

                <div className="flex flex-wrap gap-1.5 pt-0.5 text-[11px] text-[var(--text-muted)]">
                  <span className="rounded-md bg-white/5 px-2 py-0.5">Drag {entry.persona}</span>
                  <span className="rounded-md bg-white/5 px-2 py-0.5">{entry.style}</span>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/[0.06]">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleCopy(copyValue, entry.id, entry.name)}
                    className="rounded-lg border border-white/15 bg-white/5 px-2.5 py-1 text-xs font-semibold text-white hover:bg-white/10 transition"
                  >
                    {copiedId === entry.id ? "Copied ✓" : "Copy"}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleToggleFavorite(entry)}
                    className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition ${
                      isSaved
                        ? "border-pink-400/50 bg-pink-500/20 text-pink-200"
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

      {/* Saved Favorites */}
      <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-white">
            Saved Drag Name Shortlist ({favorites.length})
          </h2>
          {favorites.length > 0 && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  handleCopy(
                    formatDragCopyText(favorites, includeHaus),
                    "copy-favs",
                    `${favorites.length} saved drag names`,
                  )
                }
                className="rounded-lg border border-white/15 bg-white/5 px-2.5 py-1 text-xs font-semibold text-white hover:bg-white/10 transition"
              >
                {copiedId === "copy-favs" ? "Copied ✓" : "Copy Shortlist"}
              </button>
              <button
                type="button"
                onClick={() => {
                  writeFavorites([]);
                  showFeedback("Cleared saved drag names");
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
            Tap <strong>Save ☆</strong> on any card to keep your favorite stage names in this
            browser.
          </p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {favorites.map((fav) => (
              <span
                key={fav.name}
                className="inline-flex items-center gap-1.5 rounded-full border border-pink-400/30 bg-pink-500/10 px-3 py-1 text-xs text-pink-100"
              >
                <span>{includeHaus ? `${fav.name} (${fav.haus})` : fav.name}</span>
                <button
                  type="button"
                  onClick={() => handleToggleFavorite(fav)}
                  className="text-pink-300/80 hover:text-white"
                  aria-label={`Remove ${fav.name}`}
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
