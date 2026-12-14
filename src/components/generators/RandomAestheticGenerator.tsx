"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useBrowserSnapshot } from "@/components/useBrowserSnapshot";
import {
  AESTHETIC_CATEGORIES,
  AESTHETIC_STYLES,
  formatAestheticCard,
  formatPaletteHexes,
  isLightHex,
  type AestheticCategoryId,
  type AestheticStyle,
} from "@/data/aesthetics";
import { track } from "@/lib/track";

type ActiveTab = "history" | "favorites";

const FAVORITES_STORAGE_KEY = "rt_aesthetic_favorites_v1";

const CATEGORY_MAP = Object.fromEntries(
  AESTHETIC_CATEGORIES.map((c) => [c.id, c]),
) as Record<AestheticCategoryId, (typeof AESTHETIC_CATEGORIES)[number]>;

const STYLE_MAP = Object.fromEntries(
  AESTHETIC_STYLES.map((s) => [s.id, s]),
) as Record<string, AestheticStyle>;

function shuffle<T>(arr: readonly T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export default function RandomAestheticGenerator() {
  const initialStyle = AESTHETIC_STYLES[0];

  const [category, setCategory] = useState<AestheticCategoryId | "all">("all");
  const [current, setCurrent] = useState<AestheticStyle>(initialStyle);
  const [usedIds, setUsedIds] = useState<string[]>([initialStyle.id]);
  const [history, setHistory] = useState<AestheticStyle[]>([initialStyle]);
  const storedFavorites = useBrowserSnapshot(() => {
    try {
      const parsed = JSON.parse(window.localStorage.getItem(FAVORITES_STORAGE_KEY) ?? "[]");
      if (Array.isArray(parsed)) return parsed.filter((id): id is string => typeof id === "string" && Boolean(STYLE_MAP[id]));
    } catch {
      // Storage may be blocked.
    }
    return [];
  });
  const [editedFavorites, setFavoriteIds] = useState<string[]>();
  const favoriteIds = useMemo(() => editedFavorites ?? storedFavorites ?? [], [editedFavorites, storedFavorites]);
  const [activeTab, setActiveTab] = useState<ActiveTab>("history");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const feedbackTimerRef = useRef<number | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (feedbackTimerRef.current) window.clearTimeout(feedbackTimerRef.current);
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  const persistFavorites = useCallback((next: string[]) => {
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

  const pool = useMemo(() => {
    if (category === "all") return AESTHETIC_STYLES;
    return AESTHETIC_STYLES.filter((s) => s.category === category);
  }, [category]);

  const remainingCount = useMemo(() => {
    const usedSet = new Set(usedIds);
    return pool.filter((s) => !usedSet.has(s.id)).length;
  }, [pool, usedIds]);

  const favoriteItems = useMemo(
    () =>
      favoriteIds
        .map((id) => STYLE_MAP[id])
        .filter((s): s is AestheticStyle => Boolean(s)),
    [favoriteIds],
  );

  const favoriteSet = useMemo(() => new Set(favoriteIds), [favoriteIds]);

  const drawAesthetic = useCallback(
    (
      targetCategory: AestheticCategoryId | "all",
      currentUsed: string[],
      emitTrack: boolean,
    ) => {
      const targetPool =
        targetCategory === "all"
          ? AESTHETIC_STYLES
          : AESTHETIC_STYLES.filter((s) => s.category === targetCategory);
      if (targetPool.length === 0) return;

      const usedSet = new Set(currentUsed);
      const fresh = shuffle(targetPool.filter((s) => !usedSet.has(s.id)));
      let picked: AestheticStyle;
      let nextUsed = [...currentUsed];
      let reshuffled = false;

      if (fresh.length > 0) {
        picked = fresh[0];
        nextUsed.push(picked.id);
      } else {
        reshuffled = true;
        const poolIds = new Set(targetPool.map((p) => p.id));
        nextUsed = nextUsed.filter((id) => !poolIds.has(id));
        const refill = shuffle(
          targetPool.filter((s) => s.id !== current.id),
        );
        picked = refill[0] ?? targetPool[0];
        nextUsed.push(picked.id);
      }

      setCurrent(picked);
      setUsedIds(nextUsed);
      setHistory((prev) => [
        picked,
        ...prev.filter((item) => item.id !== picked.id),
      ].slice(0, 66));

      if (reshuffled) {
        showFeedback("All aesthetics in this category drawn — deck reshuffled!");
      }
      if (emitTrack) {
        track("generate_success", {
          generator: "random-aesthetic-generator",
          category: targetCategory,
          aesthetic: picked.id,
        });
      }
    },
    [current.id, showFeedback],
  );

  const handleCategoryChange = (nextCategory: AestheticCategoryId | "all") => {
    setCategory(nextCategory);
    drawAesthetic(nextCategory, usedIds, true);
  };

  const handleToggleFavorite = (id: string) => {
    const exists = favoriteIds.includes(id);
    const next = exists ? favoriteIds.filter((x) => x !== id) : [id, ...favoriteIds];
    persistFavorites(next);
    showFeedback(
      exists ? "Removed aesthetic from favorites." : "Saved aesthetic to favorites!",
    );
    setFavoriteIds(next);
  };

  const handleResetDeck = () => {
    setUsedIds([]);
    setHistory([]);
    drawAesthetic(category, [], false);
    showFeedback(
      `Deck reset — all ${AESTHETIC_STYLES.length} aesthetics ready without repeats.`,
    );
  };

  const handleSelectFromList = (item: AestheticStyle) => {
    setCurrent(item);
    showFeedback(`Loaded ${item.name} palette & prompts.`);
  };

  const currentCat = CATEGORY_MAP[current.category];
  const isFav = favoriteSet.has(current.id);

  return (
    <section className="max-w-3xl mx-auto px-4 sm:px-6 pb-8 space-y-5">
      {/* Main Generator Controls & Result Card */}
      <div className="glass-card p-5 sm:p-7 space-y-5">
        {/* 1. Category Filter */}
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
            <span className="text-xs font-bold uppercase tracking-widest text-[var(--text-muted)]">
              1. Pick a Vibe Category
            </span>
            <span className="text-xs text-[var(--text-muted)]">
              {remainingCount} of {pool.length} fresh in deck
            </span>
          </div>
          <div
            className="flex flex-wrap gap-2"
            role="group"
            aria-label="Aesthetic categories"
          >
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
              ✨ All ({AESTHETIC_STYLES.length})
            </button>
            {AESTHETIC_CATEGORIES.map((cat) => {
              const count = AESTHETIC_STYLES.filter(
                (s) => s.category === cat.id,
              ).length;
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
                  {cat.emoji} {cat.label} ({count})
                </button>
              );
            })}
          </div>
        </div>

        {/* 2. Primary Action Row */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
          <button
            type="button"
            onClick={() => drawAesthetic(category, usedIds, true)}
            data-generate-aesthetic-btn
            className="w-full sm:w-auto flex-1 rounded-xl bg-[var(--neon-cyan)] px-5 py-3 text-sm sm:text-base font-extrabold text-slate-950 shadow-lg shadow-cyan-500/20 hover:brightness-110 active:scale-[0.99] transition-all"
          >
            🎨 Generate Random Aesthetic
          </button>
          <button
            type="button"
            onClick={handleResetDeck}
            className="rounded-xl border border-white/15 bg-[var(--bg-secondary)] px-4 py-3 text-xs sm:text-sm font-semibold text-[var(--text-secondary)] hover:border-white/30 transition-colors"
          >
            ↺ Reset Deck
          </button>
        </div>

        {/* Stable-height Feedback Slot (0 CLS) */}
        <div
          className="min-h-[20px] text-xs font-semibold text-[var(--neon-cyan)]"
          role="status"
          aria-live="polite"
        >
          {feedback ?? ""}
        </div>

        {/* Result Inspiration Card */}
        <div
          className="rounded-2xl border border-white/12 bg-[var(--bg-secondary)] p-4 sm:p-6 space-y-5"
          data-aesthetic-card
        >
          {/* Card Header */}
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1.5 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-full border border-[var(--neon-cyan)]/35 bg-[rgba(0,229,255,0.1)] px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-[var(--neon-cyan)]">
                  {currentCat.emoji} {currentCat.label}
                </span>
                <span className="text-xs text-[var(--text-muted)]">
                  {currentCat.signatureMood}
                </span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[var(--text-primary)] tracking-tight break-words">
                {current.emoji} {current.name}
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  copyText(
                    formatAestheticCard(current),
                    "card",
                    `Copied full ${current.name} inspiration card!`,
                  )
                }
                data-copy-card-btn
                className="rounded-lg border border-white/15 bg-black/25 px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--neon-cyan)]/50 transition-colors"
              >
                {copiedKey === "card" ? "✓ Card Copied" : "📋 Copy Card"}
              </button>
              <button
                type="button"
                onClick={() => handleToggleFavorite(current.id)}
                aria-pressed={isFav}
                className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  isFav
                    ? "border-[var(--neon-yellow)]/60 bg-[rgba(255,215,0,0.12)] text-[var(--neon-yellow)]"
                    : "border-white/15 bg-black/25 text-[var(--text-secondary)] hover:border-white/30"
                }`}
              >
                {isFav ? "★ Saved" : "☆ Save"}
              </button>
            </div>
          </div>

          {/* Mood Description */}
          <p className="text-sm sm:text-base leading-relaxed text-[var(--text-secondary)]">
            {current.vibe}
          </p>

          {/* 5-Color Click-to-Copy HEX Palette */}
          <div className="space-y-2.5" data-aesthetic-palette>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-widest text-[var(--text-muted)]">
                5-Color HEX Palette (Click Any Swatch to Copy)
              </span>
              <button
                type="button"
                onClick={() =>
                  copyText(
                    formatPaletteHexes(current),
                    "palette",
                    `Copied all 5 HEX codes for ${current.name}!`,
                  )
                }
                className="text-xs font-semibold text-[var(--neon-cyan)] hover:underline"
              >
                {copiedKey === "palette" ? "✓ All 5 Copied" : "Copy all 5 HEX"}
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
              {current.palette.map((swatch, idx) => {
                const light = isLightHex(swatch.hex);
                const swatchKey = `hex-${idx}-${swatch.hex}`;
                const isCopied = copiedKey === swatchKey;
                return (
                  <button
                    key={swatchKey}
                    type="button"
                    onClick={() =>
                      copyText(
                        swatch.hex,
                        swatchKey,
                        `Copied ${swatch.hex} (${swatch.name})!`,
                      )
                    }
                    data-hex-swatch={swatch.hex}
                    aria-label={`Copy ${swatch.name} color ${swatch.hex}`}
                    className={`group rounded-xl border border-white/15 p-3 min-h-[96px] flex flex-col justify-between text-left transition-transform hover:scale-[1.02] active:scale-[0.98] ${
                      idx === 4 ? "col-span-2 sm:col-span-1" : ""
                    }`}
                    style={{ backgroundColor: swatch.hex }}
                  >
                    <span
                      className={`text-[11px] font-bold leading-tight ${
                        light ? "text-slate-900/90" : "text-white/95"
                      }`}
                    >
                      {swatch.name}
                    </span>
                    <span
                      className={`mt-3 inline-flex items-center justify-between gap-1 rounded-md px-1.5 py-0.5 font-mono text-xs font-bold ${
                        light
                          ? "bg-black/10 text-slate-950"
                          : "bg-black/30 text-white"
                      }`}
                    >
                      <span>{isCopied ? "✓ Copied" : swatch.hex}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Core Element Keywords: Outfit / Room Decor / OC & Art Prompts */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="rounded-xl border border-white/10 bg-black/20 p-3.5 space-y-2">
              <p className="text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
                👗 Outfit Elements
              </p>
              <div className="flex flex-wrap gap-1.5">
                {current.outfitKeywords.map((kw) => {
                  const key = `outfit-${kw}`;
                  return (
                    <button
                      key={kw}
                      type="button"
                      onClick={() => copyText(kw, key, `Copied "${kw}"!`)}
                      className="rounded-lg border border-white/10 bg-white/[0.04] px-2 py-1 text-xs text-[var(--text-secondary)] hover:border-[var(--neon-cyan)]/45 hover:text-[var(--text-primary)] transition-colors text-left"
                    >
                      {copiedKey === key ? "✓ " : ""}
                      {kw}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="rounded-xl border border-white/10 bg-black/20 p-3.5 space-y-2">
              <p className="text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
                🛋️ Room Decor
              </p>
              <div className="flex flex-wrap gap-1.5">
                {current.roomKeywords.map((kw) => {
                  const key = `room-${kw}`;
                  return (
                    <button
                      key={kw}
                      type="button"
                      onClick={() => copyText(kw, key, `Copied "${kw}"!`)}
                      className="rounded-lg border border-white/10 bg-white/[0.04] px-2 py-1 text-xs text-[var(--text-secondary)] hover:border-[var(--neon-cyan)]/45 hover:text-[var(--text-primary)] transition-colors text-left"
                    >
                      {copiedKey === key ? "✓ " : ""}
                      {kw}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="rounded-xl border border-white/10 bg-black/20 p-3.5 space-y-2">
              <p className="text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
                🎨 OC &amp; Art Prompts
              </p>
              <div className="flex flex-wrap gap-1.5">
                {current.ocPromptKeywords.map((kw) => {
                  const key = `oc-${kw}`;
                  return (
                    <button
                      key={kw}
                      type="button"
                      onClick={() => copyText(kw, key, `Copied "${kw}"!`)}
                      className="rounded-lg border border-white/10 bg-white/[0.04] px-2 py-1 text-xs text-[var(--text-secondary)] hover:border-[var(--neon-cyan)]/45 hover:text-[var(--text-primary)] transition-colors text-left"
                    >
                      {copiedKey === key ? "✓ " : ""}
                      {kw}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* History & Favorites Drawer */}
      <div className="glass-card p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "history"}
              onClick={() => setActiveTab("history")}
              className={`rounded-lg px-3 py-1.5 text-xs sm:text-sm font-bold border transition-colors ${
                activeTab === "history"
                  ? "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.12)] text-[var(--neon-cyan)]"
                  : "border-white/10 bg-[var(--bg-secondary)] text-[var(--text-secondary)]"
              }`}
            >
              🕒 History ({history.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "favorites"}
              onClick={() => setActiveTab("favorites")}
              className={`rounded-lg px-3 py-1.5 text-xs sm:text-sm font-bold border transition-colors ${
                activeTab === "favorites"
                  ? "border-[var(--neon-yellow)]/70 bg-[rgba(255,215,0,0.12)] text-[var(--neon-yellow)]"
                  : "border-white/10 bg-[var(--bg-secondary)] text-[var(--text-secondary)]"
              }`}
            >
              ★ Favorites ({favoriteItems.length})
            </button>
          </div>
        </div>

        {activeTab === "history" ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {history.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-[var(--bg-secondary)] px-3 py-2.5"
              >
                <button
                  type="button"
                  onClick={() => handleSelectFromList(item)}
                  className="min-w-0 flex-1 text-left"
                >
                  <p className="text-sm font-bold text-[var(--text-primary)] truncate hover:text-[var(--neon-cyan)]">
                    {item.emoji} {item.name}
                  </p>
                  <div className="mt-1 flex items-center gap-1">
                    {item.palette.map((c) => (
                      <span
                        key={c.hex}
                        className="inline-block h-3.5 w-3.5 rounded-full border border-white/20"
                        style={{ backgroundColor: c.hex }}
                        title={`${c.name} ${c.hex}`}
                      />
                    ))}
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => handleToggleFavorite(item.id)}
                  aria-label={`Toggle favorite for ${item.name}`}
                  className="rounded-md px-2 py-1 text-xs font-bold text-[var(--text-secondary)] hover:text-[var(--neon-yellow)]"
                >
                  {favoriteSet.has(item.id) ? "★" : "☆"}
                </button>
              </div>
            ))}
          </div>
        ) : favoriteItems.length === 0 ? (
          <p className="text-sm text-[var(--text-muted)]">
            No saved aesthetics yet — click <strong>☆ Save</strong> on any aesthetic card to build your personal moodboard list.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {favoriteItems.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-[var(--bg-secondary)] px-3 py-2.5"
              >
                <button
                  type="button"
                  onClick={() => handleSelectFromList(item)}
                  className="min-w-0 flex-1 text-left"
                >
                  <p className="text-sm font-bold text-[var(--text-primary)] truncate hover:text-[var(--neon-cyan)]">
                    {item.emoji} {item.name}
                  </p>
                  <div className="mt-1 flex items-center gap-1">
                    {item.palette.map((c) => (
                      <span
                        key={c.hex}
                        className="inline-block h-3.5 w-3.5 rounded-full border border-white/20"
                        style={{ backgroundColor: c.hex }}
                        title={`${c.name} ${c.hex}`}
                      />
                    ))}
                  </div>
                </button>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() =>
                      copyText(
                        formatAestheticCard(item),
                        `fav-${item.id}`,
                        `Copied ${item.name} card!`,
                      )
                    }
                    className="rounded-md border border-white/15 px-2 py-1 text-[11px] font-semibold text-[var(--text-secondary)] hover:border-[var(--neon-cyan)]/50"
                  >
                    {copiedKey === `fav-${item.id}` ? "✓" : "Copy"}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleToggleFavorite(item.id)}
                    aria-label={`Remove ${item.name} from favorites`}
                    className="rounded-md px-1.5 py-1 text-xs font-bold text-[var(--neon-yellow)]"
                  >
                    ★
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
