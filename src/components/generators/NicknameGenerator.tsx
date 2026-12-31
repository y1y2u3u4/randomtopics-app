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
import ToySoundToggle from "@/components/toy/ToySoundToggle";
import ToyPlayNextBar from "@/components/toy/ToyPlayNextBar";
import { TOY_PLAY_NEXT } from "@/data/toyPlayNext";
import { launchToyConfetti, prefersReducedMotion } from "@/lib/toy/confetti";
import { playToyClick, playToyFlip, playToyTick, playToyWin } from "@/lib/toy/sfx";
import { exportToyCardBlob, renderNicknameCardBlob } from "@/lib/toy/shareCard";

const STORAGE_KEY = "rt_nickname_favorites_v1";
const STORAGE_CHANGE_EVENT = "rt:nickname-favorites-change";
const REEL_MS = 280;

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
  Cute: "bg-pink-500/20 text-pink-200 border-pink-400/45",
  Funny: "bg-amber-500/20 text-amber-200 border-amber-400/45",
  Gaming: "bg-violet-500/20 text-violet-200 border-violet-400/45",
  Cool: "bg-sky-500/20 text-sky-200 border-sky-400/45",
  "Best Friend": "bg-emerald-500/20 text-emerald-200 border-emerald-400/45",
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
  const [rollingCards, setRollingCards] = useState<NicknameEntry[] | null>(null);
  const [rollNumber, setRollNumber] = useState<number>(0);
  const [usedIds, setUsedIds] = useState<string[]>(INITIAL_NICKNAMES.map((n) => n.id));
  const rawFavorites = useSyncExternalStore(
    subscribeFavorites,
    getFavoritesSnapshot,
    getServerFavoritesSnapshot,
  );
  const favorites = useMemo(() => parseFavorites(rawFavorites), [rawFavorites]);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [cardBusy, setCardBusy] = useState<boolean>(false);
  const [cardMsg, setCardMsg] = useState<string>("");

  const feedbackTimerRef = useRef<number | null>(null);
  const copyTimerRef = useRef<number | null>(null);
  const rafRef = useRef<number>(0);

  const cancelReel = useCallback(() => {
    if (rafRef.current) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }
  }, []);

  useEffect(() => {
    return () => {
      cancelReel();
      if (feedbackTimerRef.current) window.clearTimeout(feedbackTimerRef.current);
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    };
  }, [cancelReel]);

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

  const animateShuffle = useCallback(
    (activePool: NicknameEntry[], targetCount: number) => {
      cancelReel();
      if (prefersReducedMotion() || typeof window === "undefined" || activePool.length === 0) {
        setRollingCards(null);
        playToyFlip();
        return;
      }
      const start = performance.now();
      let lastTick = 0;
      const sampleCount = Math.min(targetCount, 6);

      const step = (now: number) => {
        const raw = Math.min(1, (now - start) / REEL_MS);
        if (raw < 1) {
          if (now - lastTick >= 65) {
            lastTick = now;
            const decoy = drawNicknames(activePool, sampleCount, [], false).drawn;
            setRollingCards(decoy);
            playToyTick(raw);
          }
          rafRef.current = window.requestAnimationFrame(step);
        } else {
          rafRef.current = 0;
          setRollingCards(null);
          playToyWin();
          launchToyConfetti({
            originX: 0.5,
            originY: 0.34,
            count: 38,
            colors: ["#00e5ff", "#ff2d78", "#ffe234", "#34d399", "#a78bfa"],
          });
        }
      };

      rafRef.current = window.requestAnimationFrame(step);
    },
    [cancelReel],
  );

  const handleGenerate = useCallback(
    (overrideCount?: number, overrideName?: string) => {
      playToyClick();
      setCardMsg("");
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
      setRollNumber((n) => n + 1);
      animateShuffle(activePool, drawn.length);
      if (reshuffled) {
        showFeedback("All matching nicknames shown — reshuffled a fresh batch!");
      }
      track("generate_success", {
        tool_type: "nickname_generator",
        style,
        personalized: Boolean(overrideName !== undefined ? sanitizeBaseName(overrideName) : cleanName),
        count: drawn.length,
      });
      track("toy_play_complete", {
        tool_type: "nickname_generator",
        action: "generate",
        locale: "en",
      });
    },
    [count, pool, usedIds, noRepeat, style, cleanName, showFeedback, animateShuffle],
  );

  const handleCopyOne = useCallback(
    async (item: NicknameEntry) => {
      playToyClick();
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
    playToyClick();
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
      playToyClick();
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
    playToyClick();
    try {
      await navigator.clipboard.writeText(formatNicknamesCopyText(favorites));
      showFeedback(`Copied ${favorites.length} saved nicknames!`);
      track("copy_result", { tool_type: "nickname_generator", favorites: true });
    } catch {
      showFeedback("Copy failed — select text manually.");
    }
  }, [favorites, showFeedback]);

  const handleExportPng = useCallback(
    async (preferFavorites = false) => {
      if (cardBusy) return;
      const useFavs = preferFavorites && favorites.length > 0;
      const source = useFavs ? favorites : results;
      if (source.length === 0) return;

      playToyClick();
      setCardBusy(true);
      try {
        const blob = await renderNicknameCardBlob({
          entries: source.map((item) => ({
            nickname: item.nickname,
            style: item.style,
            vibe: item.vibe,
            note: item.note,
          })),
          baseName: cleanName || undefined,
          isShortlist: useFavs,
          styleLabel: style === "all" ? "All Styles" : style,
          rollNumber: Math.max(1, rollNumber),
        });
        const slug = (cleanName || source[0].nickname)
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, "") || "nicknames";
        const res = await exportToyCardBlob(
          blob,
          `${slug}-nicknames-1080x1350.png`,
          `${source[0].nickname} — nickname card`,
        );
        if (res.status === "native" || res.status === "downloaded" || res.status === "copied_and_downloaded") {
          setCardMsg("PNG saved ✓");
          showFeedback("1080×1350 watermark-free PNG card saved!");
          window.setTimeout(() => setCardMsg(""), 2400);
          track("toy_share_card", {
            tool_type: "nickname_generator",
            share_method: res.status,
            locale: "en",
          });
        }
      } finally {
        setCardBusy(false);
      }
    },
    [cardBusy, favorites, results, cleanName, style, rollNumber, showFeedback],
  );

  const handleReset = useCallback(() => {
    playToyClick();
    setStyle("all");
    setBaseName("");
    setCount(6);
    setUsedIds([]);
    showFeedback("Name input, style filter, and pool reset.");
  }, [showFeedback]);

  const isRolling = rollingCards !== null;
  const displayedCards = rollingCards ?? results;

  return (
    <section className="max-w-4xl mx-auto px-4 sm:px-6 pb-8" data-nickname-studio="true">
      <div className="glass-card p-4 sm:p-6 space-y-5">
        {/* Top Studio Bar: Badge + Default-Muted Web Audio SFX Toggle */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.05] px-3 py-1 text-xs font-bold tracking-wide text-[var(--text-primary)]">
            <span aria-hidden="true">✨</span>
            <span>Nickname Forge · {CURATED_NICKNAMES.length}+ Ideas + Custom Blender</span>
          </span>
          <ToySoundToggle toolType="nickname_generator" locale="en" />
        </div>

        {/* Style Quick Pills */}
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Nickname style filter">
          <button
            type="button"
            onClick={() => {
              playToyClick();
              setStyle("all");
            }}
            className={`toy-press rounded-full px-3.5 py-1.5 text-xs sm:text-sm font-bold transition-all cursor-pointer ${
              style === "all"
                ? "bg-[var(--neon-cyan)] text-slate-950 shadow-[0_0_16px_rgba(0,229,255,0.28)]"
                : "border border-white/15 text-[#c7d0e6] hover:border-white/35 hover:text-white"
            }`}
          >
            All Styles ({CURATED_NICKNAMES.length}+)
          </button>
          {NICKNAME_STYLES.map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => {
                playToyClick();
                setStyle(st);
              }}
              data-nick-style={st}
              className={`toy-press rounded-full px-3.5 py-1.5 text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                style === st
                  ? "bg-[var(--neon-cyan)] text-slate-950 shadow-[0_0_16px_rgba(0,229,255,0.28)]"
                  : "border border-white/15 text-[#c7d0e6] hover:border-white/35 hover:text-white"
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
              className="block text-xs font-semibold text-[#b4bfd8] mb-1"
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
                className="w-full rounded-xl border border-white/15 bg-slate-950/80 px-3.5 py-2 pr-14 text-sm text-white placeholder:text-[#98a6c7] focus:border-[var(--neon-cyan)] focus:outline-none"
              />
              {baseName && (
                <button
                  type="button"
                  onClick={() => {
                    playToyClick();
                    setBaseName("");
                    setUsedIds([]);
                  }}
                  className="absolute right-2.5 rounded-md px-2 py-0.5 text-xs font-semibold text-[#b4bfd8] hover:text-white cursor-pointer"
                >
                  Clear
                </button>
              )}
            </div>
          </div>

          <div>
            <label
              htmlFor="nick-count-select"
              className="block text-xs font-semibold text-[#b4bfd8] mb-1"
            >
              Nicknames per Batch (1–10)
            </label>
            <select
              id="nick-count-select"
              value={count}
              onChange={(e) => {
                playToyClick();
                setCount(Number(e.target.value));
              }}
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
              className="toy-press rounded-xl bg-gradient-to-r from-[var(--neon-cyan)] to-emerald-400 px-5 py-2.5 text-sm font-extrabold text-slate-950 hover:opacity-95 transition-opacity cursor-pointer"
            >
              {cleanName ? `🎲 Generate for ${cleanName}` : "🎲 Generate Nicknames"}
            </button>
            <button
              type="button"
              onClick={handleCopyAll}
              data-nick-copy-all
              className="toy-press rounded-xl border border-white/15 bg-[var(--bg-secondary)] px-3.5 py-2.5 text-xs sm:text-sm font-bold text-[var(--text-primary)] hover:border-[var(--neon-cyan)]/40 cursor-pointer"
            >
              📋 Copy All
            </button>
            <button
              type="button"
              onClick={() => handleExportPng(false)}
              disabled={cardBusy}
              data-toy-share-card="nickname_generator"
              className="toy-press rounded-xl border border-[var(--neon-pink)]/55 bg-[var(--neon-pink)]/15 px-3.5 py-2.5 text-xs sm:text-sm font-bold text-[#ffd6e7] hover:bg-[var(--neon-pink)]/25 disabled:opacity-50 transition-colors cursor-pointer"
            >
              {cardBusy ? "⏳ Rendering…" : cardMsg || "📸 Save PNG Card"}
            </button>
          </div>

          <div className="flex items-center gap-3 text-xs text-[#b4bfd8]">
            <label className="inline-flex items-center gap-1.5 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={noRepeat}
                onChange={(e) => {
                  playToyClick();
                  setNoRepeat(e.target.checked);
                }}
                className="accent-[var(--neon-cyan)]"
              />
              <span>
                No repeats ({remainingCount}/{pool.length} left)
              </span>
            </label>
            <button
              type="button"
              onClick={handleReset}
              className="text-xs font-semibold text-[#b4bfd8] hover:text-white underline cursor-pointer"
            >
              Reset
            </button>
          </div>
        </div>

        {/* Reserved-height feedback bar (strict 0 CLS) */}
        <div className="min-h-[34px] flex items-center" aria-live="polite">
          {feedback ? (
            <p
              role="status"
              data-nick-feedback
              className="w-full rounded-xl border border-[var(--neon-cyan)]/35 bg-[rgba(0,229,255,0.10)] px-3.5 py-1.5 text-xs font-semibold text-[#8bf3ff]"
            >
              {feedback}
            </p>
          ) : (
            <p className="text-xs font-semibold text-[#b4bfd8]">
              {isRolling
                ? "Shuffling nicknames…"
                : rollNumber > 0
                  ? `Roll #${rollNumber} · Tap Copy or ☆ Save on any card, or export a 1080×1350 PNG card.`
                  : "Sample picks ready · Press Generate or type any name for 50 custom blends."}
            </p>
          )}
        </div>

        {/* Result Cards */}
        <div
          key={isRolling ? "nick-rolling" : `nick-roll-${rollNumber}`}
          className={`grid grid-cols-1 sm:grid-cols-2 gap-3 ${isRolling ? "opacity-75" : ""}`}
          data-nick-results
        >
          {displayedCards.map((item, idx) => {
            const isCopied = copiedId === item.id;
            const isFav = favoriteIds.has(item.id);
            return (
              <div
                key={`${item.id}-${idx}`}
                data-nick-card={item.id}
                style={
                  !isRolling && rollNumber > 0
                    ? { animationDelay: `${Math.min(idx * 35, 220)}ms` }
                    : undefined
                }
                className={`rounded-2xl border p-4 transition-all flex flex-col justify-between gap-3 ${
                  !isRolling && rollNumber > 0 ? "toy-card-flip" : ""
                } ${
                  isCopied
                    ? "border-emerald-400/70 bg-emerald-950/35"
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
                    <span className="rounded-md bg-white/[0.06] border border-white/10 px-2 py-0.5 text-[#7ef2ff]">
                      {item.vibe}
                    </span>
                    {item.personalized && (
                      <span className="rounded-md bg-emerald-500/20 border border-emerald-400/35 px-2 py-0.5 text-emerald-200">
                        Personalized
                      </span>
                    )}
                  </div>

                  <p className="text-xs sm:text-sm text-[#c7d0e6] leading-relaxed">
                    {item.note}
                  </p>
                </div>

                <div className="flex items-center justify-end gap-2 pt-1 border-t border-white/10">
                  <button
                    type="button"
                    onClick={() => handleCopyOne(item)}
                    data-nick-copy-one
                    className="toy-press rounded-lg border border-white/15 px-3 py-1.5 text-xs font-bold text-[var(--text-primary)] hover:border-[var(--neon-cyan)]/50 hover:text-[var(--neon-cyan)] cursor-pointer"
                  >
                    {isCopied ? "✓ Copied" : "Copy"}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleToggleFavorite(item)}
                    data-nick-fav-toggle
                    aria-pressed={isFav}
                    className={`toy-press rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                      isFav
                        ? "border-amber-400/60 bg-amber-500/20 text-amber-200"
                        : "border-white/15 text-[#c7d0e6] hover:border-amber-400/40 hover:text-amber-200"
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
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyFavorites}
                  data-nick-copy-favorites
                  className="toy-press rounded-lg border border-white/15 px-2.5 py-1 text-xs font-bold text-[var(--neon-cyan)] hover:border-[var(--neon-cyan)]/50 cursor-pointer"
                >
                  Copy Shortlist
                </button>
                <button
                  type="button"
                  onClick={() => handleExportPng(true)}
                  disabled={cardBusy}
                  className="toy-press rounded-lg border border-[var(--neon-pink)]/45 bg-[var(--neon-pink)]/10 px-2.5 py-1 text-xs font-bold text-[#ffd6e7] hover:bg-[var(--neon-pink)]/20 disabled:opacity-50 cursor-pointer"
                >
                  📸 Export PNG
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playToyClick();
                    persistFavorites([]);
                    showFeedback("Cleared saved nicknames.");
                  }}
                  data-nick-clear-favorites
                  className="toy-press rounded-lg border border-white/15 px-2.5 py-1 text-xs font-semibold text-[#b4bfd8] hover:text-rose-200 cursor-pointer"
                >
                  Clear All
                </button>
              </div>
            )}
          </div>

          {favorites.length === 0 ? (
            <p className="text-xs text-[#b4bfd8]">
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
                    <span className="text-[#b4bfd8]">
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
                      className="text-[#b4bfd8] hover:text-rose-200 font-semibold cursor-pointer"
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

      <ToyPlayNextBar
        from="/nickname-generator"
        toolType="nickname_generator"
        items={TOY_PLAY_NEXT["/nickname-generator"]}
        heading="Play Next · More Name & Handle Toys"
        locale="en"
      />
    </section>
  );
}
