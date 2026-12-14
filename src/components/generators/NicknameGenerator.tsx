"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import {
  CURATED_NICKNAMES,
  NICKNAME_STYLES,
  drawNicknames,
  formatNicknamesCopyText,
  getNicknamePool,
  sanitizeBaseName,
  type NicknameEntry,
  type NicknameStyle,
} from "@/data/nicknameIdeas";
import { track } from "@/lib/track";

const STORAGE_KEY = "rt_nickname_favorites_v1";
const STORAGE_CHANGE_EVENT = "rt:nickname-favorites-change";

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

function writeFavorites(next: NicknameEntry[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event(STORAGE_CHANGE_EVENT));
  } catch {
    // Ignore storage restrictions
  }
}

function parseFavorites(raw: string): NicknameEntry[] {
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (x): x is NicknameEntry =>
        Boolean(x) &&
        typeof x.id === "string" &&
        typeof x.nickname === "string" &&
        typeof x.style === "string",
    );
  } catch {
    return [];
  }
}

const STYLE_BADGE: Record<NicknameStyle, string> = {
  Cute: "bg-pink-500/15 text-pink-300 border-pink-400/35",
  Funny: "bg-amber-500/15 text-amber-300 border-amber-400/35",
  Gaming: "bg-violet-500/15 text-violet-300 border-violet-400/35",
  Cool: "bg-sky-500/15 text-sky-300 border-sky-400/35",
  "Best Friend": "bg-emerald-500/15 text-emerald-300 border-emerald-400/35",
};

const INITIAL_NICKNAMES: NicknameEntry[] = [
  CURATED_NICKNAMES[0],   // Mochi Bean (Cute)
  CURATED_NICKNAMES[30],  // Captain Chaos (Funny)
  CURATED_NICKNAMES[60],  // ShadowClutch (Gaming)
  CURATED_NICKNAMES[90],  // Ace (Cool)
  CURATED_NICKNAMES[120], // Ride-or-Die (Best Friend)
  CURATED_NICKNAMES[32],  // Snack Bandit (Funny)
];

export default function NicknameGenerator() {
  const [style, setStyle] = useState<NicknameStyle | "all">("all");
  const [baseName, setBaseName] = useState<string>("");
  const [count, setCount] = useState<number>(6);
  const [noRepeat, setNoRepeat] = useState<boolean>(true);

  const [results, setResults] = useState<NicknameEntry[]>(INITIAL_NICKNAMES);
  const [usedIds, setUsedIds] = useState<string[]>(INITIAL_NICKNAMES.map((n) => n.id));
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

  const persistFavorites = useCallback((next: NicknameEntry[]) => {
    writeFavorites(next);
  }, []);

  const showFeedback = useCallback((msg: string) => {
    setFeedback(msg);
    if (feedbackTimerRef.current) window.clearTimeout(feedbackTimerRef.current);
    feedbackTimerRef.current = window.setTimeout(() => setFeedback(null), 2400);
  }, []);

  const cleanName = useMemo(() => sanitizeBaseName(baseName), [baseName]);

  const pool = useMemo(
    () => getNicknamePool(style, cleanName),
    [style, cleanName],
  );

  const remainingCount = useMemo(() => {
    const usedSet = new Set(usedIds);
    return pool.filter((item) => !usedSet.has(item.id)).length;
  }, [pool, usedIds]);

  const favoriteIds = useMemo(() => new Set(favorites.map((f) => f.id)), [favorites]);

  const handleGenerate = useCallback(
    (overrideCount?: number, overrideName?: string) => {
      const target = Math.max(1, Math.min(10, overrideCount ?? count));
      const activePool =
        overrideName !== undefined ? getNicknamePool(style, sanitizeBaseName(overrideName)) : pool;
      const { drawn, nextUsed, reshuffled } = drawNicknames(
        activePool,
        target,
        overrideName !== undefined ? [] : usedIds,
        noRepeat,
      );
      setResults(drawn);
      setUsedIds(nextUsed);
      if (reshuffled) {
        showFeedback("All matching nicknames shown — reshuffled a fresh batch!");
      }
      track("generate_success", {
        tool_type: "nickname_generator",
        style,
        personalized: Boolean(overrideName !== undefined ? sanitizeBaseName(overrideName) : cleanName),
        count: drawn.length,
      });
    },
    [count, pool, usedIds, noRepeat, style, cleanName, showFeedback],
  );

  const handleCopyOne = useCallback(
    async (item: NicknameEntry) => {
      try {
        await navigator.clipboard.writeText(item.nickname);
        setCopiedId(item.id);
        if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
        copyTimerRef.current = window.setTimeout(() => setCopiedId(null), 1500);
        showFeedback(`Copied "${item.nickname}" to clipboard!`);
        track("copy_result", { tool_type: "nickname_generator", single: true });
      } catch {
        showFeedback("Copy failed — select text manually.");
      }
    },
    [showFeedback],
  );

  const handleCopyAll = useCallback(async () => {
    if (results.length === 0) return;
    try {
      await navigator.clipboard.writeText(formatNicknamesCopyText(results));
      showFeedback(`Copied ${results.length} nicknames to clipboard!`);
      track("copy_result", { tool_type: "nickname_generator", single: false });
    } catch {
      showFeedback("Copy failed — select text manually.");
    }
  }, [results, showFeedback]);

  const handleToggleFavorite = useCallback(
    (item: NicknameEntry) => {
      const exists = favorites.some((f) => f.id === item.id);
      if (exists) {
        persistFavorites(favorites.filter((f) => f.id !== item.id));
        showFeedback(`Removed "${item.nickname}" from favorites.`);
      } else {
        persistFavorites([item, ...favorites]);
        showFeedback(`Saved "${item.nickname}" to favorites!`);
      }
    },
    [favorites, persistFavorites, showFeedback],
  );

  const handleCopyFavorites = useCallback(async () => {
    if (favorites.length === 0) return;
    try {
      await navigator.clipboard.writeText(formatNicknamesCopyText(favorites));
      showFeedback(`Copied ${favorites.length} saved nicknames!`);
      track("copy_result", { tool_type: "nickname_generator", favorites: true });
    } catch {
      showFeedback("Copy failed — select text manually.");
    }
  }, [favorites, showFeedback]);

  const handleReset = useCallback(() => {
    setStyle("all");
    setBaseName("");
    setCount(6);
    setUsedIds([]);
    showFeedback("Name input, style filter, and pool reset.");
  }, [showFeedback]);

  return (
    <section className="max-w-4xl mx-auto px-4 sm:px-6 pb-8">
      <div className="glass-card p-4 sm:p-6 space-y-5">
        {/* Style Quick Pills */}
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Nickname style filter">
          <button
            type="button"
            onClick={() => setStyle("all")}
            className={`rounded-full px-3.5 py-1.5 text-xs sm:text-sm font-bold transition-all ${
              style === "all"
                ? "bg-[var(--neon-cyan)] text-slate-950"
                : "border border-white/15 text-[var(--text-secondary)] hover:border-white/30"
            }`}
          >
            All Styles ({CURATED_NICKNAMES.length}+)
          </button>
          {NICKNAME_STYLES.map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStyle(st)}
              data-nick-style={st}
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

        {/* Optional Name Input + Batch Count */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="sm:col-span-2">
            <label
              htmlFor="nick-base-name"
              className="block text-xs font-semibold text-[var(--text-muted)] mb-1"
            >
              Optional: Enter a Name for Custom Nicknames
            </label>
            <div className="relative flex items-center">
              <input
                id="nick-base-name"
                type="text"
                value={baseName}
                maxLength={24}
                onChange={(e) => setBaseName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleGenerate();
                  }
                }}
                placeholder="e.g. Alex, Maya, Sam (leave blank for random)"
                data-nick-input
                className="w-full rounded-xl border border-white/15 bg-slate-950/80 px-3.5 py-2 pr-14 text-sm text-white placeholder:text-[var(--text-muted)] focus:border-[var(--neon-cyan)] focus:outline-none"
              />
              {baseName && (
                <button
                  type="button"
                  onClick={() => {
                    setBaseName("");
                    setUsedIds([]);
                  }}
                  className="absolute right-2.5 rounded-md px-2 py-0.5 text-xs font-semibold text-[var(--text-muted)] hover:text-white cursor-pointer"
                >
                  Clear
                </button>
              )}
            </div>
          </div>

          <div>
            <label
              htmlFor="nick-count-select"
              className="block text-xs font-semibold text-[var(--text-muted)] mb-1"
            >
              Nicknames per Batch (1–10)
            </label>
            <select
              id="nick-count-select"
              value={count}
              onChange={(e) => setCount(Number(e.target.value))}
              aria-label="Number of nicknames to generate"
              className="w-full rounded-xl border border-white/15 bg-slate-950/80 px-3 py-2 text-sm text-white focus:border-[var(--neon-cyan)] focus:outline-none"
            >
              {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
                <option key={n} value={n}>
                  {n} {n === 1 ? "nickname" : "nicknames"}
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
              data-nick-generate
              className="rounded-xl bg-gradient-to-r from-[var(--neon-cyan)] to-emerald-400 px-5 py-2.5 text-sm font-extrabold text-slate-950 hover:opacity-95 transition-opacity cursor-pointer"
            >
              {cleanName ? `✨ Generate for ${cleanName}` : "✨ Generate Nicknames"}
            </button>
            <button
              type="button"
              onClick={handleCopyAll}
              data-nick-copy-all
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
            data-nick-feedback
            className="rounded-xl border border-[var(--neon-cyan)]/35 bg-[rgba(0,229,255,0.08)] px-3.5 py-2 text-xs font-semibold text-[var(--neon-cyan)]"
          >
            {feedback}
          </p>
        )}

        {/* Result Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" data-nick-results>
          {results.map((item) => {
            const isCopied = copiedId === item.id;
            const isFav = favoriteIds.has(item.id);
            return (
              <div
                key={item.id}
                data-nick-card={item.id}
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
                      {item.nickname}
                    </h2>
                    <span
                      className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${STYLE_BADGE[item.style]}`}
                    >
                      {item.style}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-1.5 text-[11px] font-semibold">
                    <span className="rounded-md bg-white/[0.06] border border-white/10 px-2 py-0.5 text-[var(--neon-cyan)]">
                      {item.vibe}
                    </span>
                    {item.personalized && (
                      <span className="rounded-md bg-emerald-500/15 border border-emerald-400/30 px-2 py-0.5 text-emerald-300">
                        Personalized
                      </span>
                    )}
                  </div>

                  <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                    {item.note}
                  </p>
                </div>

                <div className="flex items-center justify-end gap-2 pt-1 border-t border-white/10">
                  <button
                    type="button"
                    onClick={() => handleCopyOne(item)}
                    data-nick-copy-one
                    className="rounded-lg border border-white/15 px-3 py-1.5 text-xs font-bold text-[var(--text-primary)] hover:border-[var(--neon-cyan)]/50 hover:text-[var(--neon-cyan)] cursor-pointer"
                  >
                    {isCopied ? "✓ Copied" : "Copy"}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleToggleFavorite(item)}
                    data-nick-fav-toggle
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
          data-nick-favorites
          className="rounded-2xl border border-white/12 bg-slate-950/60 p-4 space-y-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3
              className="text-sm font-bold text-white"
              style={{ fontFamily: "var(--font-display)" }}
            >
              ★ Saved Nicknames ({favorites.length})
            </h3>
            {favorites.length > 0 && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyFavorites}
                  data-nick-copy-favorites
                  className="rounded-lg border border-white/15 px-2.5 py-1 text-xs font-bold text-[var(--neon-cyan)] hover:border-[var(--neon-cyan)]/50 cursor-pointer"
                >
                  Copy Shortlist
                </button>
                <button
                  type="button"
                  onClick={() => {
                    persistFavorites([]);
                    showFeedback("Cleared saved nicknames.");
                  }}
                  data-nick-clear-favorites
                  className="rounded-lg border border-white/15 px-2.5 py-1 text-xs font-semibold text-[var(--text-muted)] hover:text-rose-300 cursor-pointer"
                >
                  Clear All
                </button>
              </div>
            )}
          </div>

          {favorites.length === 0 ? (
            <p className="text-xs text-[var(--text-muted)]">
              Tap <strong>☆ Save</strong> on any nickname card above to collect your favorites locally in your browser.
            </p>
          ) : (
            <ul className="space-y-2">
              {favorites.map((fav) => (
                <li
                  key={fav.id}
                  data-nick-fav-item={fav.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-slate-900/70 px-3 py-2 text-xs"
                >
                  <div className="min-w-0 flex-1">
                    <span className="font-bold text-white">{fav.nickname}</span>{" "}
                    <span className="text-[var(--text-muted)]">
                      ({fav.style} · {fav.vibe})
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
