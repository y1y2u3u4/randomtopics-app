"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import {
  INITIAL_ITALIAN_NAMES,
  ITALIAN_GENDERS,
  ITALIAN_REGIONS,
  ITALIAN_STYLES,
  formatItalianCopyText,
  generateItalianNameBatch,
  type ItalianFormatMode,
  type ItalianGender,
  type ItalianNameResult,
  type ItalianRegion,
  type ItalianStyle,
} from "@/data/italianNames";
import { track } from "@/lib/track";
import ToySoundToggle from "@/components/toy/ToySoundToggle";
import ToyPlayNextBar from "@/components/toy/ToyPlayNextBar";
import { TOY_PLAY_NEXT } from "@/data/toyPlayNext";
import { launchToyConfetti } from "@/lib/toy/confetti";
import { playToyClick, playToyFlip, playToyWin } from "@/lib/toy/sfx";
import { exportToyCardBlob, renderItalianNamesCardBlob } from "@/lib/toy/shareCard";

const STORAGE_KEY = "rt_italian_name_favorites_v1";
const STORAGE_CHANGE_EVENT = "rt:italian-name-favorites-change";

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

function writeFavorites(next: ItalianNameResult[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event(STORAGE_CHANGE_EVENT));
  } catch {
    // Ignore storage errors
  }
}

function parseFavorites(raw: string): ItalianNameResult[] {
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (x): x is ItalianNameResult =>
        Boolean(x) &&
        typeof x.id === "string" &&
        typeof x.displayName === "string" &&
        typeof x.meaning === "string",
    );
  } catch {
    return [];
  }
}

const STYLE_BADGE: Record<ItalianStyle, string> = {
  Classic: "bg-emerald-500/15 text-emerald-300 border-emerald-400/35",
  Modern: "bg-cyan-500/15 text-cyan-300 border-cyan-400/35",
  Regional: "bg-amber-500/15 text-amber-300 border-amber-400/35",
  Aristocratic: "bg-purple-500/15 text-purple-300 border-purple-400/35",
};

export default function ItalianNameGenerator() {
  const [gender, setGender] = useState<ItalianGender | "all">("all");
  const [style, setStyle] = useState<ItalianStyle | "all">("all");
  const [region, setRegion] = useState<ItalianRegion | "all">("all");
  const [format, setFormat] = useState<ItalianFormatMode>("full");
  const [count, setCount] = useState<number>(6);
  const [noRepeat, setNoRepeat] = useState<boolean>(true);

  const [results, setResults] = useState<ItalianNameResult[]>([...INITIAL_ITALIAN_NAMES]);
  const [usedKeys, setUsedKeys] = useState<string[]>(
    INITIAL_ITALIAN_NAMES.map((n) => n.displayName.toLowerCase()),
  );

  const rawFavorites = useSyncExternalStore(
    subscribeFavorites,
    getFavoritesSnapshot,
    getServerFavoritesSnapshot,
  );
  const favorites = useMemo(() => parseFavorites(rawFavorites), [rawFavorites]);
  const favoriteNames = useMemo(() => new Set(favorites.map((f) => f.displayName)), [favorites]);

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

  const handleGenerate = useCallback(() => {
    const { drawn, nextUsed } = generateItalianNameBatch(
      { gender, style, region, format },
      count,
      usedKeys,
      noRepeat,
    );
    setResults(drawn);
    setUsedKeys(nextUsed.slice(-240));
    setRollNumber((n) => n + 1);
    playToyWin();
    launchToyConfetti({
      originX: 0.5,
      originY: 0.34,
      count: 34,
      colors: ["#34d399", "#f8fafc", "#fb7185", "#ffe234"],
    });
    track("generate_success", {
      tool_type: "italian_name_generator",
      gender,
      style,
      region,
      format,
      count: drawn.length,
    });
  }, [gender, style, region, format, count, usedKeys, noRepeat]);

  const handleRerollOne = useCallback(
    (index: number) => {
      const { drawn, nextUsed } = generateItalianNameBatch(
        { gender, style, region, format },
        1,
        usedKeys,
        true,
      );
      if (drawn.length === 0) return;
      playToyFlip();
      setResults((prev) => prev.map((item, i) => (i === index ? drawn[0] : item)));
      setUsedKeys(nextUsed.slice(-240));
    },
    [gender, style, region, format, usedKeys],
  );

  const handleSaveCard = useCallback(async () => {
    const sourceList = results.length > 0 ? results : favorites;
    if (sourceList.length === 0 || cardBusy) return;
    playToyClick();
    setCardBusy(true);
    try {
      const filterLabel = [
        gender === "all" ? "All Genders" : gender,
        style === "all" ? "All Styles" : style,
        region === "all" ? "All Regions" : region,
      ].join(" · ");
      const blob = await renderItalianNamesCardBlob({
        entries: sourceList.slice(0, 6).map((entry) => ({
          title: entry.displayName,
          subtitle: `${entry.pronunciation} · ${entry.region} · ${entry.style}`,
          detail: entry.meaning,
        })),
        isShortlist: results.length === 0 && favorites.length > 0,
        filterLabel,
        rollNumber,
      });
      const lead = sourceList[0].displayName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "italian";
      const res = await exportToyCardBlob(
        blob,
        `${lead}-italian-names-1080x1350.png`,
        `${sourceList[0].displayName} — Italian name card`,
      );
      if (res.status === "native" || res.status === "downloaded" || res.status === "copied_and_downloaded") {
        showFeedback("Saved 1080×1350 PNG card ✓");
        track("toy_share_card", { tool_type: "italian_name_generator", share_method: res.status, locale: "en" });
      }
    } finally {
      setCardBusy(false);
    }
  }, [results, favorites, cardBusy, gender, style, region, rollNumber, showFeedback]);

  const handleCopy = useCallback(
    async (text: string, id: string, label: string) => {
      playToyClick();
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
    (entry: ItalianNameResult) => {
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
    <div className="space-y-5" data-italian-name-generator>
      {/* Controls */}
      <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 sm:p-5 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <label className="block space-y-1.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Gender
            </span>
            <select
              value={gender}
              onChange={(e) => setGender(e.target.value as ItalianGender | "all")}
              className="w-full rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-sm text-white focus:border-[var(--neon-cyan)] focus:outline-none"
            >
              <option value="all">All Genders</option>
              {ITALIAN_GENDERS.map((g) => (
                <option key={g} value={g}>
                  {g}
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
              onChange={(e) => setStyle(e.target.value as ItalianStyle | "all")}
              className="w-full rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-sm text-white focus:border-[var(--neon-cyan)] focus:outline-none"
            >
              <option value="all">All Styles</option>
              {ITALIAN_STYLES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Italian Region
            </span>
            <select
              value={region}
              onChange={(e) => setRegion(e.target.value as ItalianRegion | "all")}
              className="w-full rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-sm text-white focus:border-[var(--neon-cyan)] focus:outline-none"
            >
              <option value="all">All Regions</option>
              {ITALIAN_REGIONS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Name Format
            </span>
            <select
              value={format}
              onChange={(e) => setFormat(e.target.value as ItalianFormatMode)}
              className="w-full rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-sm text-white focus:border-[var(--neon-cyan)] focus:outline-none"
            >
              <option value="full">Full Name (First + Surname)</option>
              <option value="first">First Name Only</option>
              <option value="surname">Italian Surname Only</option>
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
              Generate Italian Names
            </button>

            <label className="inline-flex items-center gap-2 text-xs text-[var(--text-muted)]">
              <span>Batch:</span>
              <select
                value={count}
                onChange={(e) => setCount(Number(e.target.value))}
                className="rounded-lg border border-white/15 bg-black/40 px-2 py-1 text-xs text-white"
              >
                {[4, 6, 8, 12].map((n) => (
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

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() =>
                handleCopy(
                  formatItalianCopyText(results),
                  "copy-all",
                  `${results.length} Italian names`,
                )
              }
              className="toy-press rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/10 transition"
            >
              {copiedId === "copy-all" ? "Copied All ✓" : "Copy All"}
            </button>
            <button
              type="button"
              onClick={handleSaveCard}
              disabled={cardBusy || (results.length === 0 && favorites.length === 0)}
              data-italian-save-card
              className="toy-press rounded-lg border border-emerald-400/40 bg-emerald-500/12 px-3 py-1.5 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/20 disabled:opacity-50 transition"
            >
              {cardBusy ? "Saving..." : "🖼️ Save PNG"}
            </button>
            <ToySoundToggle toolType="italian_name_generator" />
          </div>
        </div>

        <div className="min-h-[20px] text-xs text-[var(--neon-cyan)]" aria-live="polite">
          {feedback ?? ""}
        </div>
      </div>

      {/* Results Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {results.map((entry, idx) => {
          const isSaved = favoriteNames.has(entry.displayName);

          return (
            <div
              key={`${rollNumber}-${entry.id}-${idx}`}
              onClick={() => playToyFlip()}
              className="toy-card-flip rounded-2xl border border-white/10 bg-white/[0.03] p-4 flex flex-col justify-between gap-3 hover:border-white/20 transition"
            >
              <div className="space-y-1.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-lg font-bold text-white tracking-tight">
                      {entry.displayName}
                    </p>
                    <p className="text-xs font-medium text-[var(--neon-cyan)]">
                      Pronounced: {entry.pronunciation}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full border px-2 py-0.5 text-[11px] font-semibold ${STYLE_BADGE[entry.style]}`}
                  >
                    {entry.style}
                  </span>
                </div>

                <p className="text-xs text-white/75">{entry.meaning}</p>

                <div className="flex flex-wrap gap-1.5 pt-0.5 text-[11px] text-[var(--text-muted)]">
                  {entry.format !== "surname" && (
                    <span className="rounded-md bg-white/5 px-2 py-0.5">{entry.gender}</span>
                  )}
                  <span className="rounded-md bg-white/5 px-2 py-0.5">{entry.region}</span>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/[0.06]">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleCopy(entry.displayName, entry.id, entry.displayName)}
                    className="rounded-lg border border-white/15 bg-white/5 px-2.5 py-1 text-xs font-semibold text-white hover:bg-white/10 transition"
                  >
                    {copiedId === entry.id ? "Copied ✓" : "Copy"}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleToggleFavorite(entry)}
                    className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition ${
                      isSaved
                        ? "border-emerald-400/50 bg-emerald-500/20 text-emerald-200"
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
            Saved Italian Names ({favorites.length})
          </h2>
          {favorites.length > 0 && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  handleCopy(
                    formatItalianCopyText(favorites),
                    "copy-favs",
                    `${favorites.length} saved Italian names`,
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
                  showFeedback("Cleared saved Italian names");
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
            Tap <strong>Save ☆</strong> on any card to build your Italian name shortlist across
            visits.
          </p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {favorites.map((fav) => (
              <span
                key={fav.displayName}
                className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-3 py-1 text-xs text-emerald-100"
              >
                <span>{fav.displayName}</span>
                <button
                  type="button"
                  onClick={() => handleToggleFavorite(fav)}
                  className="text-emerald-300/80 hover:text-white"
                  aria-label={`Remove ${fav.displayName}`}
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        )}
      </div>

      <ToyPlayNextBar
        from="/italian-name-generator"
        toolType="italian_name_generator"
        items={TOY_PLAY_NEXT["/italian-name-generator"]}
        heading="Play Next · European & Surname Studios"
      />
    </div>
  );
}
