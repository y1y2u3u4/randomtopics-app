"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import {
  SURNAME_CATALOG,
  SURNAME_LETTERS,
  SURNAME_ORIGINS,
  SURNAME_RARITIES,
  drawSurnames,
  filterSurnames,
  formatSurnamesCopyText,
  type SurnameEntry,
  type SurnameLetter,
  type SurnameOrigin,
  type SurnameRarity,
} from "@/data/surnameCatalog";
import { track } from "@/lib/track";
import ToySoundToggle from "@/components/toy/ToySoundToggle";
import ToyPlayNextBar from "@/components/toy/ToyPlayNextBar";
import { TOY_PLAY_NEXT } from "@/data/toyPlayNext";
import { launchToyConfetti } from "@/lib/toy/confetti";
import { playToyClick, playToyFlip, playToyWin } from "@/lib/toy/sfx";
import { exportToyCardBlob, renderSurnamesCardBlob } from "@/lib/toy/shareCard";

const STORAGE_KEY = "rt_surname_favorites_v1";
const STORAGE_CHANGE_EVENT = "rt:surname-favorites-change";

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

function writeFavorites(next: SurnameEntry[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event(STORAGE_CHANGE_EVENT));
  } catch {
    // Ignore storage quota or private-mode restrictions
  }
}

function parseFavorites(raw: string): SurnameEntry[] {
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (x): x is SurnameEntry =>
        Boolean(x) &&
        typeof x.id === "string" &&
        typeof x.surname === "string" &&
        typeof x.origin === "string" &&
        typeof x.meaning === "string",
    );
  } catch {
    return [];
  }
}

const RARITY_BADGE: Record<SurnameRarity, string> = {
  Common: "bg-emerald-500/15 text-emerald-300 border-emerald-400/35",
  Uncommon: "bg-sky-500/15 text-sky-300 border-sky-400/35",
  Rare: "bg-amber-500/15 text-amber-300 border-amber-400/35",
};

const INITIAL_SURNAMES: SurnameEntry[] = [
  SURNAME_CATALOG[1],   // Ashworth (English, Rare)
  SURNAME_CATALOG[30],  // Brennan (Irish & Scottish, Common)
  SURNAME_CATALOG[55],  // Beaumont (French, Uncommon)
  SURNAME_CATALOG[78],  // Adler (German, Uncommon)
  SURNAME_CATALOG[103], // Bellini (Italian, Uncommon)
  SURNAME_CATALOG[126], // Castillo (Spanish & Portuguese, Common)
  SURNAME_CATALOG[158], // Lindqvist (Nordic, Common)
  SURNAME_CATALOG[227], // Hoshino (East Asian, Rare)
];

export default function SurnameGenerator() {
  const [origin, setOrigin] = useState<SurnameOrigin | "all">("all");
  const [letter, setLetter] = useState<SurnameLetter | "all">("all");
  const [rarity, setRarity] = useState<SurnameRarity | "all">("all");
  const [count, setCount] = useState<number>(8);
  const [noRepeat, setNoRepeat] = useState<boolean>(true);

  const [results, setResults] = useState<SurnameEntry[]>(INITIAL_SURNAMES);
  const [usedIds, setUsedIds] = useState<string[]>(INITIAL_SURNAMES.map((s) => s.id));
  const rawFavorites = useSyncExternalStore(
    subscribeFavorites,
    getFavoritesSnapshot,
    getServerFavoritesSnapshot,
  );
  const favorites = useMemo(() => parseFavorites(rawFavorites), [rawFavorites]);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [rollNumber, setRollNumber] = useState<number>(1);
  const [cardBusy, setCardBusy] = useState<boolean>(false);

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

  const pool = useMemo(
    () => filterSurnames({ origin, letter, rarity }),
    [origin, letter, rarity],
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
        showFeedback("No surnames match that exact Origin + Letter + Rarity combo. Try setting one filter to Any.");
        return;
      }
      const target = Math.max(1, Math.min(20, overrideCount ?? count));
      const { drawn, nextUsed, reshuffled } = drawSurnames(pool, target, usedIds, noRepeat);
      setResults(drawn);
      setUsedIds(nextUsed);
      setRollNumber((n) => n + 1);
      playToyWin();
      launchToyConfetti({
        originX: 0.5,
        originY: 0.34,
        count: 34,
        colors: ["#34d399", "#00e5ff", "#ffe234", "#f8fafc"],
      });
      if (reshuffled) {
        showFeedback("Every matching surname shown — reshuffled a fresh pool!");
      }
      track("generate_success", {
        tool_type: "surname_generator",
        origin,
        letter,
        rarity,
        count: drawn.length,
      });
    },
    [pool, count, usedIds, noRepeat, origin, letter, rarity, showFeedback],
  );

  const handleCopyOne = useCallback(
    async (item: SurnameEntry) => {
      playToyClick();
      try {
        await navigator.clipboard.writeText(`${item.surname} (${item.origin}) — ${item.meaning}`);
        setCopiedId(item.id);
        if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
        copyTimerRef.current = window.setTimeout(() => setCopiedId(null), 1500);
        showFeedback(`Copied "${item.surname}" to clipboard!`);
        track("copy_result", { tool_type: "surname_generator", single: true });
      } catch {
        showFeedback("Copy failed — select text manually.");
      }
    },
    [showFeedback],
  );

  const handleCopyAll = useCallback(async () => {
    if (results.length === 0) return;
    try {
      await navigator.clipboard.writeText(formatSurnamesCopyText(results));
      showFeedback(`Copied ${results.length} surnames to clipboard!`);
      track("copy_result", { tool_type: "surname_generator", single: false });
    } catch {
      showFeedback("Copy failed — select text manually.");
    }
  }, [results, showFeedback]);

  const handleToggleFavorite = useCallback(
    (item: SurnameEntry) => {
      const exists = favorites.some((f) => f.id === item.id);
      if (exists) {
        writeFavorites(favorites.filter((f) => f.id !== item.id));
        showFeedback(`Removed "${item.surname}" from favorites.`);
      } else {
        writeFavorites([item, ...favorites]);
        showFeedback(`Saved "${item.surname}" to favorites!`);
      }
    },
    [favorites, showFeedback],
  );

  const handleCopyFavorites = useCallback(async () => {
    if (favorites.length === 0) return;
    try {
      await navigator.clipboard.writeText(formatSurnamesCopyText(favorites));
      showFeedback(`Copied ${favorites.length} saved surnames!`);
      track("copy_result", { tool_type: "surname_generator", favorites: true });
    } catch {
      showFeedback("Copy failed — select text manually.");
    }
  }, [favorites, showFeedback]);

  const handleSaveCard = useCallback(async () => {
    const sourceList = results.length > 0 ? results : favorites;
    if (sourceList.length === 0 || cardBusy) return;
    playToyClick();
    setCardBusy(true);
    try {
      const filterLabel = [
        origin === "all" ? "All 12 Origins" : origin,
        rarity === "all" ? "All Tiers" : rarity,
        letter === "all" ? "A–Z" : `Starts with ${letter}`,
      ].join(" · ");
      const blob = await renderSurnamesCardBlob({
        entries: sourceList.slice(0, 6).map((item) => ({
          title: item.surname,
          subtitle: `${item.origin} · ${item.rarity} · ${item.type}`,
          detail: item.meaning,
        })),
        isShortlist: results.length === 0 && favorites.length > 0,
        filterLabel,
        rollNumber,
      });
      const lead = sourceList[0].surname.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "surnames";
      const res = await exportToyCardBlob(
        blob,
        `${lead}-surnames-1080x1350.png`,
        `${sourceList[0].surname} — surname shortlist card`,
      );
      if (res.status === "native" || res.status === "downloaded" || res.status === "copied_and_downloaded") {
        showFeedback("Saved 1080×1350 PNG card ✓");
        track("toy_share_card", { tool_type: "surname_generator", share_method: res.status, locale: "en" });
      }
    } finally {
      setCardBusy(false);
    }
  }, [results, favorites, cardBusy, origin, rarity, letter, rollNumber, showFeedback]);

  const handleReset = useCallback(() => {
    playToyClick();
    setOrigin("all");
    setLetter("all");
    setRarity("all");
    setCount(8);
    setUsedIds([]);
    setResults(INITIAL_SURNAMES);
    showFeedback("Filters and draw pool reset.");
  }, [showFeedback]);

  return (
    <section className="max-w-4xl mx-auto px-4 sm:px-6 pb-8">
      <div className="glass-card p-4 sm:p-6 space-y-5">
        {/* Rarity Quick Pills */}
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Surname rarity filter">
          <button
            type="button"
            onClick={() => setRarity("all")}
            className={`rounded-full px-3.5 py-1.5 text-xs sm:text-sm font-bold transition-all cursor-pointer ${
              rarity === "all"
                ? "bg-[var(--neon-cyan)] text-slate-950"
                : "border border-white/15 text-[var(--text-secondary)] hover:border-white/30"
            }`}
          >
            All Tiers ({SURNAME_CATALOG.length})
          </button>
          {SURNAME_RARITIES.map((tier) => (
            <button
              key={tier}
              type="button"
              onClick={() => setRarity(tier)}
              data-surname-rarity={tier}
              className={`rounded-full px-3.5 py-1.5 text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                rarity === tier
                  ? "bg-[var(--neon-cyan)] text-slate-950"
                  : "border border-white/15 text-[var(--text-secondary)] hover:border-white/30"
              }`}
            >
              {tier}
            </button>
          ))}
        </div>

        {/* Filter Controls */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label
              htmlFor="surname-origin-select"
              className="block text-xs font-semibold text-[var(--text-muted)] mb-1"
            >
              Origin / Region
            </label>
            <select
              id="surname-origin-select"
              value={origin}
              onChange={(e) => setOrigin(e.target.value as SurnameOrigin | "all")}
              aria-label="Filter surnames by origin or region"
              className="w-full rounded-xl border border-white/15 bg-slate-950/80 px-3 py-2 text-sm text-white focus:border-[var(--neon-cyan)] focus:outline-none"
            >
              <option value="all">All 12 Origins</option>
              {SURNAME_ORIGINS.map((orig) => (
                <option key={orig} value={orig}>
                  {orig}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="surname-letter-select"
              className="block text-xs font-semibold text-[var(--text-muted)] mb-1"
            >
              Starting Letter (A–Z)
            </label>
            <select
              id="surname-letter-select"
              value={letter}
              onChange={(e) => setLetter(e.target.value as SurnameLetter | "all")}
              aria-label="Filter surnames by starting letter"
              className="w-full rounded-xl border border-white/15 bg-slate-950/80 px-3 py-2 text-sm text-white focus:border-[var(--neon-cyan)] focus:outline-none"
            >
              <option value="all">Any Letter (A–Z)</option>
              {SURNAME_LETTERS.map((ch) => (
                <option key={ch} value={ch}>
                  Starts with {ch}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="surname-count-select"
              className="block text-xs font-semibold text-[var(--text-muted)] mb-1"
            >
              Batch Size (1–20)
            </label>
            <select
              id="surname-count-select"
              value={count}
              onChange={(e) => setCount(Number(e.target.value))}
              aria-label="Number of surnames to generate"
              className="w-full rounded-xl border border-white/15 bg-slate-950/80 px-3 py-2 text-sm text-white focus:border-[var(--neon-cyan)] focus:outline-none"
            >
              {[1, 4, 6, 8, 10, 12, 16, 20].map((n) => (
                <option key={n} value={n}>
                  {n} {n === 1 ? "surname" : "surnames"}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Action Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => handleGenerate()}
              data-surname-generate
              className="toy-press rounded-xl bg-gradient-to-r from-[var(--neon-cyan)] to-emerald-400 px-5 py-2.5 text-sm font-extrabold text-slate-950 hover:opacity-95 transition-opacity cursor-pointer"
            >
              🎲 Generate Surnames
            </button>
            <button
              type="button"
              onClick={handleCopyAll}
              data-surname-copy-all
              className="toy-press rounded-xl border border-white/15 bg-[var(--bg-secondary)] px-3.5 py-2.5 text-xs sm:text-sm font-bold text-[var(--text-primary)] hover:border-[var(--neon-cyan)]/40 cursor-pointer"
            >
              📋 Copy All
            </button>
            <button
              type="button"
              onClick={handleSaveCard}
              disabled={cardBusy || (results.length === 0 && favorites.length === 0)}
              data-surname-save-card
              className="toy-press rounded-xl border border-emerald-400/40 bg-emerald-500/12 px-3.5 py-2.5 text-xs sm:text-sm font-bold text-emerald-200 hover:bg-emerald-500/20 disabled:opacity-50 cursor-pointer"
            >
              {cardBusy ? "Saving..." : "🖼️ Save PNG Card"}
            </button>
            <ToySoundToggle toolType="surname_generator" />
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
            data-surname-feedback
            className="rounded-xl border border-[var(--neon-cyan)]/35 bg-[rgba(0,229,255,0.08)] px-3.5 py-2 text-xs font-semibold text-[var(--neon-cyan)]"
          >
            {feedback}
          </p>
        )}

        {/* Result Cards */}
        {results.length === 0 ? (
          <div className="rounded-2xl border border-white/12 bg-slate-950/60 p-6 text-center space-y-3">
            <p className="text-sm text-[var(--text-secondary)]">
              No surnames matched that exact filter combination. Broaden Origin, Letter, or Rarity and roll again.
            </p>
            <button
              type="button"
              onClick={handleReset}
              className="rounded-xl border border-[var(--neon-cyan)]/40 px-4 py-2 text-xs font-bold text-[var(--neon-cyan)] hover:bg-[rgba(0,229,255,0.08)] cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3" data-surname-results>
            {results.map((item) => {
              const isCopied = copiedId === item.id;
              const isFav = favoriteIds.has(item.id);
              return (
                <div
                  key={`${rollNumber}-${item.id}`}
                  data-surname-card={item.id}
                  onClick={() => playToyFlip()}
                  className={`toy-card-flip rounded-2xl border p-4 transition-all flex flex-col justify-between gap-3 ${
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
                        {item.surname}
                      </h2>
                      <span
                        className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${RARITY_BADGE[item.rarity]}`}
                      >
                        {item.rarity}
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-1.5 text-[11px] font-semibold">
                      <span className="rounded-md bg-white/[0.06] border border-white/10 px-2 py-0.5 text-[var(--neon-cyan)]">
                        {item.origin}
                      </span>
                      <span className="rounded-md bg-white/[0.06] border border-white/10 px-2 py-0.5 text-[var(--text-secondary)]">
                        {item.type}
                      </span>
                    </div>

                    <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                      {item.meaning}
                    </p>
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-1 border-t border-white/10">
                    <button
                      type="button"
                      onClick={() => handleCopyOne(item)}
                      data-surname-copy-one
                      className="rounded-lg border border-white/15 px-3 py-1.5 text-xs font-bold text-[var(--text-primary)] hover:border-[var(--neon-cyan)]/50 hover:text-[var(--neon-cyan)] cursor-pointer"
                    >
                      {isCopied ? "✓ Copied" : "Copy"}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleFavorite(item)}
                      data-surname-fav-toggle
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
        )}

        {/* Saved Favorites Shortlist */}
        <div
          data-surname-favorites
          className="rounded-2xl border border-white/12 bg-slate-950/60 p-4 space-y-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3
              className="text-sm font-bold text-white"
              style={{ fontFamily: "var(--font-display)" }}
            >
              ★ Saved Surnames ({favorites.length})
            </h3>
            {favorites.length > 0 && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyFavorites}
                  data-surname-copy-favorites
                  className="rounded-lg border border-white/15 px-2.5 py-1 text-xs font-bold text-[var(--neon-cyan)] hover:border-[var(--neon-cyan)]/50 cursor-pointer"
                >
                  Copy Shortlist
                </button>
                <button
                  type="button"
                  onClick={() => {
                    writeFavorites([]);
                    showFeedback("Cleared saved surnames.");
                  }}
                  data-surname-clear-favorites
                  className="rounded-lg border border-white/15 px-2.5 py-1 text-xs font-semibold text-[var(--text-muted)] hover:text-rose-300 cursor-pointer"
                >
                  Clear All
                </button>
              </div>
            )}
          </div>

          {favorites.length === 0 ? (
            <p className="text-xs text-[var(--text-muted)]">
              Tap <strong>☆ Save</strong> on any surname card above to keep your favorite family names stored locally in your browser.
            </p>
          ) : (
            <ul className="space-y-2">
              {favorites.map((fav) => (
                <li
                  key={fav.id}
                  data-surname-fav-item={fav.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-slate-900/70 px-3 py-2 text-xs"
                >
                  <div className="min-w-0 flex-1">
                    <span className="font-bold text-white">{fav.surname}</span>{" "}
                    <span className="text-[var(--text-muted)]">
                      ({fav.origin} · {fav.rarity}) — {fav.meaning}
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

      <ToyPlayNextBar
        from="/surname-generator"
        toolType="surname_generator"
        items={TOY_PLAY_NEXT["/surname-generator"]}
        heading="Play Next · Family & Character Names"
      />
    </section>
  );
}
