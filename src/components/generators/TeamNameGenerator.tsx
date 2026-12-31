"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import { useBrowserSnapshot } from "@/components/useBrowserSnapshot";
import {
  TEAM_NAME_CATEGORIES,
  TEAM_NAMES,
  buildKeywordTeamNames,
  normalizeTeamKeyword,
  type TeamNameCategoryId,
  type TeamNameEntry,
} from "@/data/teamNames";
import { track } from "@/lib/track";
import ToySoundToggle from "@/components/toy/ToySoundToggle";
import ToyPlayNextBar from "@/components/toy/ToyPlayNextBar";
import { TOY_PLAY_NEXT } from "@/data/toyPlayNext";
import { playToyClick, playToyFlip, playToyWin } from "@/lib/toy/sfx";
import { exportToyCardBlob, renderTeamNamesCardBlob } from "@/lib/toy/shareCard";

type BatchSize = 1 | 5 | 10;
type ActiveTab = "history" | "favorites";

const BATCH_OPTIONS: readonly BatchSize[] = [1, 5, 10];
const QUICK_KEYWORDS = ["Austin", "Coffee", "Miller", "Pixel", "Frost"] as const;
const FAVORITES_STORAGE_KEY = "rt_team_name_favorites_v1";

const CATEGORY_MAP = Object.fromEntries(
  TEAM_NAME_CATEGORIES.map((c) => [c.id, c]),
) as Record<TeamNameCategoryId, (typeof TEAM_NAME_CATEGORIES)[number]>;

function shuffle<T>(arr: readonly T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function formatTeamList(items: TeamNameEntry[], title: string): string {
  const lines = [
    `${title} (${items.length}):`,
    ...items.map((item, idx) => {
      const cat = CATEGORY_MAP[item.category];
      return `${idx + 1}. ${item.name} [${cat.shortLabel}]`;
    }),
    "",
    "Source: https://randomtopics.app/team-name-generator",
  ];
  return lines.join("\n");
}

function isValidEntry(value: unknown): value is TeamNameEntry {
  if (!value || typeof value !== "object") return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.id === "string" &&
    typeof v.name === "string" &&
    typeof v.category === "string" &&
    v.category in CATEGORY_MAP &&
    typeof v.vibe === "string"
  );
}

export default function TeamNameGenerator() {
  const [category, setCategory] = useState<TeamNameCategoryId | "all">("all");
  const [batchSize, setBatchSize] = useState<BatchSize>(5);
  const [keyword, setKeyword] = useState<string>("");
  const [drawn, setDrawn] = useState<TeamNameEntry[]>(() => TEAM_NAMES.slice(0, 5));
  const [usedKeys, setUsedKeys] = useState<string[]>(() =>
    TEAM_NAMES.slice(0, 5).map((t) => t.name.toLowerCase()),
  );
  const [history, setHistory] = useState<TeamNameEntry[]>(() => TEAM_NAMES.slice(0, 5));
  const storedFavorites = useBrowserSnapshot(() => {
    try {
      const parsed = JSON.parse(window.localStorage.getItem(FAVORITES_STORAGE_KEY) ?? "[]");
      if (Array.isArray(parsed)) return parsed.filter(isValidEntry).slice(0, 100);
    } catch {
      // Storage may be blocked.
    }
    return [];
  });
  const [editedFavorites, setFavorites] = useState<TeamNameEntry[]>();
  const favorites = useMemo(() => editedFavorites ?? storedFavorites ?? [], [editedFavorites, storedFavorites]);
  const [activeTab, setActiveTab] = useState<ActiveTab>("history");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [drawTick, setDrawTick] = useState(0);
  const [cardState, setCardState] = useState<"idle" | "saving" | "done" | "error">("idle");
  const feedbackTimerRef = useRef<number | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  const persistFavorites = useCallback((next: TeamNameEntry[]) => {
    try {
      window.localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage errors.
    }
  }, []);

  const showFeedback = useCallback((msg: string) => {
    setFeedback(msg);
    if (feedbackTimerRef.current) window.clearTimeout(feedbackTimerRef.current);
    feedbackTimerRef.current = window.setTimeout(() => setFeedback(null), 2600);
  }, []);

  const copyText = useCallback(
    async (text: string, key: string, message: string) => {
      try {
        await navigator.clipboard.writeText(text);
        setCopiedKey(key);
        showFeedback(message);
        if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
        copyTimerRef.current = window.setTimeout(() => setCopiedKey(null), 1800);
      } catch {
        showFeedback("Copy failed — select and copy manually.");
      }
    },
    [showFeedback],
  );

  const normalizedKeyword = useMemo(() => normalizeTeamKeyword(keyword), [keyword]);

  const getPool = useCallback(
    (targetCategory: TeamNameCategoryId | "all", targetKeyword: string): TeamNameEntry[] => {
      const kw = normalizeTeamKeyword(targetKeyword);
      if (kw) {
        return buildKeywordTeamNames(kw, targetCategory);
      }
      if (targetCategory === "all") return [...TEAM_NAMES];
      return TEAM_NAMES.filter((t) => t.category === targetCategory);
    },
    [],
  );

  const activePool = useMemo(
    () => getPool(category, normalizedKeyword),
    [category, normalizedKeyword, getPool],
  );

  const remainingCount = useMemo(() => {
    const usedSet = new Set(usedKeys);
    return activePool.filter((t) => !usedSet.has(t.name.toLowerCase())).length;
  }, [activePool, usedKeys]);

  const favoriteNameSet = useMemo(
    () => new Set(favorites.map((f) => f.name.toLowerCase())),
    [favorites],
  );

  const drawNames = useCallback(
    (
      targetCategory: TeamNameCategoryId | "all",
      count: BatchSize,
      targetKeyword: string,
      currentUsed: string[],
      emitTrack: boolean,
    ) => {
      const targetPool = getPool(targetCategory, targetKeyword);
      if (targetPool.length === 0) return;

      const usedSet = new Set(currentUsed);
      const fresh = shuffle(targetPool.filter((t) => !usedSet.has(t.name.toLowerCase())));
      const picks: TeamNameEntry[] = [];
      let nextUsed = [...currentUsed];
      let reshuffled = false;

      for (const item of fresh) {
        if (picks.length >= count) break;
        picks.push(item);
        nextUsed.push(item.name.toLowerCase());
      }

      if (picks.length < count) {
        reshuffled = true;
        const pickedKeys = new Set(picks.map((p) => p.name.toLowerCase()));
        const poolKeys = new Set(targetPool.map((p) => p.name.toLowerCase()));
        nextUsed = nextUsed.filter((k) => !poolKeys.has(k));
        const refill = shuffle(targetPool.filter((t) => !pickedKeys.has(t.name.toLowerCase())));
        for (const item of refill) {
          if (picks.length >= count) break;
          picks.push(item);
        }
        for (const p of picks) {
          const k = p.name.toLowerCase();
          if (!nextUsed.includes(k)) nextUsed.push(k);
        }
      }

      setDrawn(picks);
      setDrawTick((t) => t + 1);
      setCardState("idle");
      setUsedKeys(nextUsed);
      setHistory((prev) => {
        const seen = new Set(picks.map((p) => p.name.toLowerCase()));
        return [...picks, ...prev.filter((item) => !seen.has(item.name.toLowerCase()))].slice(0, 60);
      });

      if (reshuffled) {
        showFeedback("All names in this pool drawn — deck reshuffled!");
      }
      if (emitTrack) {
        playToyFlip();
        track("generate_success", {
          generator: "team-name-generator",
          category: targetCategory,
          count: picks.length,
          hasKeyword: Boolean(normalizeTeamKeyword(targetKeyword)),
        });
      }
    },
    [getPool, showFeedback],
  );

  const handleCategoryChange = (nextCategory: TeamNameCategoryId | "all") => {
    setCategory(nextCategory);
    drawNames(nextCategory, batchSize, keyword, usedKeys, true);
  };

  const handleBatchChange = (nextBatch: BatchSize) => {
    setBatchSize(nextBatch);
    drawNames(category, nextBatch, keyword, usedKeys, true);
  };

  const handleKeywordChange = (nextValue: string) => {
    setKeyword(nextValue);
    drawNames(category, batchSize, nextValue, usedKeys, false);
  };

  const handleQuickKeyword = (word: string) => {
    setKeyword(word);
    drawNames(category, batchSize, word, usedKeys, true);
  };

  const handleClearKeyword = () => {
    setKeyword("");
    drawNames(category, batchSize, "", usedKeys, true);
  };

  const handleToggleFavorite = (item: TeamNameEntry) => {
    const key = item.name.toLowerCase();
    const exists = favorites.some((f) => f.name.toLowerCase() === key);
    const next = exists ? favorites.filter((f) => f.name.toLowerCase() !== key) : [item, ...favorites].slice(0, 100);
    persistFavorites(next);
    if (!exists) playToyWin();
    else playToyClick();
    showFeedback(exists ? "Removed from favorites." : `Saved "${item.name}" to favorites!`);
    setFavorites(next);
  };

  const handleSaveCard = async () => {
    if (drawn.length === 0 || cardState === "saving") return;
    playToyClick();
    setCardState("saving");
    const blob = await renderTeamNamesCardBlob({
      title: activeListTitle,
      names: drawn.map((item) => {
        const cat = CATEGORY_MAP[item.category];
        return {
          name: item.name,
          categoryLabel: cat.shortLabel,
          emoji: cat.emoji,
          vibe: item.vibe,
        };
      }),
    });
    const res = await exportToyCardBlob(
      blob,
      `team-names-${drawn.length}.png`,
      `${activeListTitle}: ${drawn.map((i) => i.name).join(", ")}`,
    );
    if (res.status === "failed") {
      setCardState("error");
    } else {
      setCardState("done");
      track("toy_share_card", { tool_type: "team_name_generator", status: res.status });
      window.setTimeout(() => setCardState("idle"), 2400);
    }
  };

  const handleResetDeck = () => {
    setUsedKeys([]);
    setHistory([]);
    drawNames(category, batchSize, keyword, [], false);
    showFeedback("Deck reset — all team names ready without repeats.");
  };

  const activeListTitle = normalizedKeyword
    ? `${normalizedKeyword} Team Names`
    : category === "all"
      ? "Creative Team Names"
      : `${CATEGORY_MAP[category].label} Team Names`;

  return (
    <section className="max-w-3xl mx-auto px-4 sm:px-6 pb-8">
      <div className="glass-card p-5 sm:p-7 space-y-5">
        {/* Category Filter */}
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
            <span className="text-xs font-bold uppercase tracking-widest text-[var(--text-muted)]">
              1. Pick a Category
            </span>
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="text-xs text-[#b4bfd8]">
                {remainingCount} of {activePool.length} fresh in deck
              </span>
              <ToySoundToggle toolType="team_name_generator" />
            </div>
          </div>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Team name categories">
            <button
              type="button"
              onClick={() => handleCategoryChange("all")}
              aria-pressed={category === "all"}
              className={`rounded-xl px-3 py-2 text-xs sm:text-sm font-semibold border transition-all ${
                category === "all"
                  ? "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.12)] text-[var(--neon-cyan)]"
                  : "border-white/10 bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:border-white/25"
              }`}
            >
              ✨ All ({TEAM_NAMES.length})
            </button>
            {TEAM_NAME_CATEGORIES.map((cat) => {
              const count = TEAM_NAMES.filter((t) => t.category === cat.id).length;
              const active = category === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => handleCategoryChange(cat.id)}
                  aria-pressed={active}
                  className={`rounded-xl px-3 py-2 text-xs sm:text-sm font-semibold border transition-all ${
                    active
                      ? "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.12)] text-[var(--neon-cyan)]"
                      : "border-white/10 bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:border-white/25"
                  }`}
                >
                  {cat.emoji} {cat.shortLabel} ({count})
                </button>
              );
            })}
          </div>
        </div>

        {/* Optional Custom Keyword Blender */}
        <div className="pt-1 border-t border-white/10">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <label
              htmlFor="team-name-keyword"
              className="text-xs font-bold uppercase tracking-widest text-[var(--text-muted)]"
            >
              2. Optional Keyword (City, Product, Last Name)
            </label>
            {normalizedKeyword && (
              <span className="text-xs font-semibold text-[var(--neon-cyan)]">
                Blending &ldquo;{normalizedKeyword}&rdquo; live
              </span>
            )}
          </div>
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1">
              <input
                id="team-name-keyword"
                type="text"
                value={keyword}
                maxLength={24}
                onChange={(e) => handleKeywordChange(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    drawNames(category, batchSize, keyword, usedKeys, true);
                  }
                }}
                placeholder="e.g. Austin, Stripe, Miller, Coffee (optional)"
                className="w-full rounded-xl border border-white/15 bg-[var(--bg-secondary)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--neon-cyan)] focus:outline-none"
              />
              {keyword && (
                <button
                  type="button"
                  onClick={handleClearKeyword}
                  aria-label="Clear custom keyword"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md px-2 py-0.5 text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                >
                  ✕
                </button>
              )}
            </div>
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] text-[var(--text-muted)]">Try:</span>
            {QUICK_KEYWORDS.map((word) => (
              <button
                key={word}
                type="button"
                onClick={() => handleQuickKeyword(word)}
                className={`rounded-full border px-2.5 py-0.5 text-xs transition-colors ${
                  normalizedKeyword.toLowerCase() === word.toLowerCase()
                    ? "border-[var(--neon-cyan)]/60 bg-[rgba(0,229,255,0.12)] text-[var(--neon-cyan)]"
                    : "border-white/10 bg-white/[0.03] text-[var(--text-secondary)] hover:border-white/25"
                }`}
              >
                {word}
              </button>
            ))}
          </div>
        </div>

        {/* Batch Size + Primary Actions */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1 border-t border-white/10">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-bold uppercase tracking-widest text-[var(--text-muted)]">
              Draw:
            </span>
            <div className="inline-flex rounded-xl border border-white/10 bg-[var(--bg-secondary)] p-1">
              {BATCH_OPTIONS.map((size) => (
                <button
                  key={size}
                  type="button"
                  onClick={() => handleBatchChange(size)}
                  aria-pressed={batchSize === size}
                  className={`rounded-lg px-3 py-1.5 text-xs sm:text-sm font-bold transition-all ${
                    batchSize === size
                      ? "bg-[var(--neon-cyan)] text-[#0a0a0f]"
                      : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  {size === 1 ? "1 Name" : `${size} Names`}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => drawNames(category, batchSize, keyword, usedKeys, true)}
              className="toy-press flex-1 sm:flex-none rounded-xl bg-gradient-to-r from-[var(--neon-cyan)] to-[var(--neon-pink)] px-5 py-2.5 text-sm font-extrabold text-[#0a0a0f] shadow-lg"
            >
              🎲 {batchSize === 1 ? "Generate Name" : `Generate ${batchSize} Names`}
            </button>
            <button
              type="button"
              onClick={() =>
                copyText(
                  formatTeamList(drawn, activeListTitle),
                  "copy-list",
                  `Copied ${drawn.length === 1 ? "team name" : `${drawn.length} team names`}!`,
                )
              }
              className="toy-press rounded-xl border border-[var(--neon-cyan)]/40 bg-[rgba(0,229,255,0.08)] px-4 py-2.5 text-xs sm:text-sm font-semibold text-[var(--neon-cyan)] hover:border-[var(--neon-cyan)] transition-colors"
            >
              {copiedKey === "copy-list" ? "✓ Copied List" : "📋 Copy List"}
            </button>
            <button
              type="button"
              onClick={handleSaveCard}
              disabled={cardState === "saving" || drawn.length === 0}
              data-team-save-card
              className="toy-press rounded-xl border border-amber-300/45 bg-amber-300/10 px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#fef08a] hover:border-amber-300 disabled:opacity-60 transition-colors"
            >
              {cardState === "saving"
                ? "Rendering…"
                : cardState === "done"
                  ? "✓ PNG Saved"
                  : cardState === "error"
                    ? "Try Again"
                    : "📸 Save PNG"}
            </button>
          </div>
        </div>

        {/* Feedback banner */}
        {feedback && (
          <p
            role="status"
            aria-live="polite"
            className="rounded-xl border border-[var(--neon-cyan)]/30 bg-[rgba(0,229,255,0.08)] px-3.5 py-2 text-xs font-semibold text-[var(--neon-cyan)]"
          >
            {feedback}
          </p>
        )}

        {/* Result Cards */}
        <div key={drawTick} className="space-y-2.5" data-team-name-results>
          {drawn.map((item, idx) => {
            const cat = CATEGORY_MAP[item.category];
            const isFav = favoriteNameSet.has(item.name.toLowerCase());
            const isSingle = drawn.length === 1;
            return (
              <div
                key={item.id}
                style={{ animationDelay: `${Math.min(idx * 35, 220)}ms` }}
                className={`toy-card-flip rounded-2xl border border-white/15 bg-[var(--bg-secondary)]/90 ${
                  isSingle ? "p-6 sm:p-8 text-center" : "p-3.5 sm:p-4"
                }`}
              >
                <div
                  className={`flex flex-wrap items-center gap-2 ${
                    isSingle ? "justify-center mb-3" : "justify-between"
                  }`}
                >
                  <div className={`flex flex-wrap items-center gap-2 min-w-0 ${isSingle ? "justify-center" : ""}`}>
                    {!isSingle && (
                      <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/10 text-xs font-bold text-[var(--text-primary)]">
                        {idx + 1}
                      </span>
                    )}
                    {!isSingle && (
                      <p
                        className="font-bold text-base sm:text-lg text-[var(--text-primary)] break-words"
                        style={{ fontFamily: "var(--font-display)" }}
                      >
                        {item.name}
                      </p>
                    )}
                    <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 text-xs font-semibold text-[var(--neon-cyan)]">
                      {cat.emoji} {cat.shortLabel}
                    </span>
                    <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 text-xs text-[var(--text-muted)]">
                      {item.vibe}
                    </span>
                  </div>

                  {!isSingle && (
                    <div className="flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleToggleFavorite(item)}
                        aria-pressed={isFav}
                        className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors ${
                          isFav
                            ? "border-amber-400/50 bg-amber-400/15 text-amber-300"
                            : "border-white/10 bg-white/[0.03] text-[var(--text-secondary)] hover:border-white/25"
                        }`}
                      >
                        {isFav ? "★ Saved" : "☆ Save"}
                      </button>
                      <button
                        type="button"
                        onClick={() => copyText(item.name, item.id, `Copied "${item.name}"!`)}
                        className="rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-1 text-xs font-semibold text-[var(--text-secondary)] hover:border-[var(--neon-cyan)]/40 hover:text-[var(--neon-cyan)] transition-colors"
                      >
                        {copiedKey === item.id ? "✓ Copied" : "Copy"}
                      </button>
                    </div>
                  )}
                </div>

                {isSingle && (
                  <>
                    <p
                      className="text-2xl sm:text-4xl font-extrabold text-[var(--text-primary)] leading-tight break-words"
                      style={{ fontFamily: "var(--font-display)" }}
                    >
                      {item.name}
                    </p>
                    <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleToggleFavorite(item)}
                        aria-pressed={isFav}
                        className={`rounded-lg border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                          isFav
                            ? "border-amber-400/50 bg-amber-400/15 text-amber-300"
                            : "border-white/10 bg-white/[0.03] text-[var(--text-secondary)] hover:border-white/25"
                        }`}
                      >
                        {isFav ? "★ Saved" : "☆ Favorite"}
                      </button>
                      <button
                        type="button"
                        onClick={() => copyText(item.name, item.id, `Copied "${item.name}"!`)}
                        className="rounded-lg border border-white/10 bg-white/[0.03] px-3.5 py-1.5 text-xs font-semibold text-[var(--text-secondary)] hover:border-[var(--neon-cyan)]/40 hover:text-[var(--neon-cyan)] transition-colors"
                      >
                        {copiedKey === item.id ? "✓ Copied" : "Copy Name"}
                      </button>
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </div>

        {/* History & Favorites Tabs */}
        <div className="pt-2 border-t border-white/10">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div className="inline-flex rounded-xl border border-white/10 bg-[var(--bg-secondary)] p-1">
              <button
                type="button"
                onClick={() => setActiveTab("history")}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                  activeTab === "history"
                    ? "bg-white/15 text-[var(--text-primary)]"
                    : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                }`}
              >
                History ({history.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("favorites")}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                  activeTab === "favorites"
                    ? "bg-amber-400/20 text-amber-300"
                    : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                }`}
              >
                ★ Favorites ({favorites.length})
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {activeTab === "favorites" && favorites.length > 0 && (
                <button
                  type="button"
                  onClick={() =>
                    copyText(
                      formatTeamList(favorites, "Favorite Team Names"),
                      "copy-favs",
                      `Copied ${favorites.length} favorite team names!`,
                    )
                  }
                  className="rounded-lg border border-amber-400/35 bg-amber-400/10 px-3 py-1.5 text-xs font-semibold text-amber-300 hover:border-amber-400/60"
                >
                  {copiedKey === "copy-favs" ? "✓ Copied Favorites" : "📋 Copy Favorites"}
                </button>
              )}
              <button
                type="button"
                onClick={handleResetDeck}
                className="rounded-lg border border-white/10 px-3 py-1.5 text-xs font-semibold text-[var(--text-muted)] hover:border-white/25 hover:text-[var(--text-primary)]"
              >
                ↺ Reset Deck
              </button>
            </div>
          </div>

          {activeTab === "history" ? (
            <ul className="space-y-2 max-h-64 overflow-y-auto pr-1" aria-label="Drawn team name history">
              {history.map((item) => {
                const cat = CATEGORY_MAP[item.category];
                const isFav = favoriteNameSet.has(item.name.toLowerCase());
                return (
                  <li
                    key={item.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-[var(--bg-secondary)]/60 px-3.5 py-2 text-xs sm:text-sm"
                  >
                    <div className="min-w-0">
                      <span className="text-[11px] text-[var(--neon-cyan)] font-semibold">
                        {cat.emoji} {cat.shortLabel}
                      </span>
                      <p className="text-[var(--text-primary)] font-semibold break-words">{item.name}</p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleToggleFavorite(item)}
                        aria-label={isFav ? "Remove from favorites" : "Add to favorites"}
                        className={`rounded-md border px-2 py-1 text-xs ${
                          isFav
                            ? "border-amber-400/40 text-amber-300"
                            : "border-white/10 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                        }`}
                      >
                        {isFav ? "★" : "☆"}
                      </button>
                      <button
                        type="button"
                        onClick={() => copyText(item.name, `hist-${item.id}`, `Copied "${item.name}"!`)}
                        className="rounded-md border border-white/10 px-2 py-1 text-xs text-[var(--text-muted)] hover:text-[var(--neon-cyan)]"
                      >
                        {copiedKey === `hist-${item.id}` ? "✓" : "Copy"}
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : favorites.length === 0 ? (
            <p className="rounded-xl border border-dashed border-white/15 px-4 py-6 text-center text-xs sm:text-sm text-[var(--text-muted)]">
              No favorites saved yet. Tap <strong>☆ Save</strong> on any team name to build your shortlist for voting.
            </p>
          ) : (
            <ul className="space-y-2 max-h-64 overflow-y-auto pr-1" aria-label="Favorite team names">
              {favorites.map((item) => {
                const cat = CATEGORY_MAP[item.category];
                return (
                  <li
                    key={item.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-amber-400/20 bg-[var(--bg-secondary)]/70 px-3.5 py-2 text-xs sm:text-sm"
                  >
                    <div className="min-w-0">
                      <span className="text-[11px] text-amber-300 font-semibold">
                        {cat.emoji} {cat.shortLabel}
                      </span>
                      <p className="text-[var(--text-primary)] font-semibold break-words">{item.name}</p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => copyText(item.name, `fav-${item.id}`, `Copied "${item.name}"!`)}
                        className="rounded-md border border-white/10 px-2 py-1 text-xs text-[var(--text-muted)] hover:text-[var(--neon-cyan)]"
                      >
                        {copiedKey === `fav-${item.id}` ? "✓" : "Copy"}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleToggleFavorite(item)}
                        aria-label="Remove favorite"
                        className="rounded-md border border-white/10 px-2 py-1 text-xs text-[var(--text-muted)] hover:text-rose-400"
                      >
                        ✕
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>

      <ToyPlayNextBar
        from="/team-name-generator"
        toolType="team_name_generator"
        items={TOY_PLAY_NEXT["/team-name-generator"]}
      />
    </section>
  );
}
