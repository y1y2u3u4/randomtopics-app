"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import {
  FRENCH_GENDERS,
  FRENCH_STYLES,
  buildFrenchNamePool,
  drawFrenchNames,
  formatFrenchNamesCopyText,
  type FrenchGender,
  type FrenchNameEntry,
  type FrenchStyle,
} from "@/data/frenchNames";
import { track } from "@/lib/track";
import ToySoundToggle from "@/components/toy/ToySoundToggle";
import ToyPlayNextBar from "@/components/toy/ToyPlayNextBar";
import { TOY_PLAY_NEXT } from "@/data/toyPlayNext";
import { playToyClick, playToyFlip, playToyWin } from "@/lib/toy/sfx";
import { exportToyCardBlob, renderFrenchNamesCardBlob } from "@/lib/toy/shareCard";

const STORAGE_KEY = "rt_french_name_favorites_v1";
const STORAGE_CHANGE_EVENT = "rt:french-name-favorites-change";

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

function writeFavorites(next: FrenchNameEntry[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event(STORAGE_CHANGE_EVENT));
  } catch {
    // Ignore storage quota or private-mode restrictions
  }
}

function parseFavorites(raw: string): FrenchNameEntry[] {
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (x): x is FrenchNameEntry =>
        Boolean(x) &&
        typeof x.id === "string" &&
        typeof x.fullName === "string" &&
        typeof x.pronunciation === "string",
    );
  } catch {
    return [];
  }
}

const GENDER_BADGE: Record<FrenchGender, string> = {
  Male: "bg-sky-500/15 text-sky-300 border-sky-400/35",
  Female: "bg-rose-500/15 text-rose-300 border-rose-400/35",
  Unisex: "bg-violet-500/15 text-violet-300 border-violet-400/35",
};

const FULL_POOL_DEFAULT = buildFrenchNamePool({
  gender: "all",
  style: "all",
  includeSurname: true,
});

const INITIAL_FRENCH_NAMES: FrenchNameEntry[] = [
  FULL_POOL_DEFAULT.find((n) => n.firstName === "Henri") ?? FULL_POOL_DEFAULT[0],
  FULL_POOL_DEFAULT.find((n) => n.firstName === "Amélie") ?? FULL_POOL_DEFAULT[1],
  FULL_POOL_DEFAULT.find((n) => n.firstName === "Camille") ?? FULL_POOL_DEFAULT[2],
  FULL_POOL_DEFAULT.find((n) => n.firstName === "Léo") ?? FULL_POOL_DEFAULT[3],
  FULL_POOL_DEFAULT.find((n) => n.firstName === "Aliénor") ?? FULL_POOL_DEFAULT[4],
  FULL_POOL_DEFAULT.find((n) => n.firstName === "Armand") ?? FULL_POOL_DEFAULT[5],
];

export default function FrenchNameGenerator() {
  const [gender, setGender] = useState<FrenchGender | "all">("all");
  const [style, setStyle] = useState<FrenchStyle | "all">("all");
  const [includeSurname, setIncludeSurname] = useState<boolean>(true);
  const [count, setCount] = useState<number>(6);
  const [noRepeat, setNoRepeat] = useState<boolean>(true);

  const [results, setResults] = useState<FrenchNameEntry[]>(INITIAL_FRENCH_NAMES);
  const [usedIds, setUsedIds] = useState<string[]>(INITIAL_FRENCH_NAMES.map((n) => n.id));
  const rawFavorites = useSyncExternalStore(
    subscribeFavorites,
    getFavoritesSnapshot,
    getServerFavoritesSnapshot,
  );
  const favorites = useMemo(() => parseFavorites(rawFavorites), [rawFavorites]);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [drawTick, setDrawTick] = useState(0);
  const [cardState, setCardState] = useState<"idle" | "saving" | "done" | "error">("idle");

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
    () => buildFrenchNamePool({ gender, style, includeSurname }),
    [gender, style, includeSurname],
  );

  const remainingCount = useMemo(() => {
    const usedSet = new Set(usedIds);
    return pool.filter((item) => !usedSet.has(item.id)).length;
  }, [pool, usedIds]);

  const favoriteIds = useMemo(() => new Set(favorites.map((f) => f.id)), [favorites]);

  const handleGenerate = useCallback(
    (overrideCount?: number) => {
      const target = Math.max(1, Math.min(10, overrideCount ?? count));
      const { drawn, nextUsed, reshuffled } = drawFrenchNames(pool, target, usedIds, noRepeat);
      setResults(drawn);
      setUsedIds(nextUsed);
      setDrawTick((t) => t + 1);
      setCardState("idle");
      playToyFlip();
      if (reshuffled) {
        showFeedback("Every matching French name shown — reshuffled a fresh pool!");
      }
      track("generate_success", {
        tool_type: "french_name_generator",
        gender,
        style,
        include_surname: includeSurname,
        count: drawn.length,
      });
    },
    [count, pool, usedIds, noRepeat, gender, style, includeSurname, showFeedback],
  );

  const handleCopyOne = useCallback(
    async (item: FrenchNameEntry) => {
      try {
        const text = item.lastName
          ? `${item.fullName} [${item.pronunciation}] — ${item.firstName}: ${item.firstMeaning}; ${item.lastName}: ${item.surnameMeaning}`
          : `${item.fullName} [${item.pronunciation}] — ${item.firstMeaning}`;
        await navigator.clipboard.writeText(text);
        setCopiedId(item.id);
        if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
        copyTimerRef.current = window.setTimeout(() => setCopiedId(null), 1500);
        showFeedback(`Copied "${item.fullName}" to clipboard!`);
        track("copy_result", { tool_type: "french_name_generator", single: true });
      } catch {
        showFeedback("Copy failed — select text manually.");
      }
    },
    [showFeedback],
  );

  const handleCopyAll = useCallback(async () => {
    if (results.length === 0) return;
    try {
      await navigator.clipboard.writeText(formatFrenchNamesCopyText(results));
      showFeedback(`Copied ${results.length} French names to clipboard!`);
      track("copy_result", { tool_type: "french_name_generator", single: false });
    } catch {
      showFeedback("Copy failed — select text manually.");
    }
  }, [results, showFeedback]);

  const handleToggleFavorite = useCallback(
    (item: FrenchNameEntry) => {
      const exists = favorites.some((f) => f.id === item.id);
      if (exists) {
        playToyClick();
        writeFavorites(favorites.filter((f) => f.id !== item.id));
        showFeedback(`Removed "${item.fullName}" from favorites.`);
      } else {
        playToyWin();
        writeFavorites([item, ...favorites]);
        showFeedback(`Saved "${item.fullName}" to favorites!`);
      }
    },
    [favorites, showFeedback],
  );

  const handleSaveCard = useCallback(async () => {
    if (results.length === 0 || cardState === "saving") return;
    playToyClick();
    setCardState("saving");
    const subtitleParts = [
      gender === "all" ? "All Genders" : gender,
      style === "all" ? "All Styles" : style,
      includeSurname ? "Full Names" : "First Names",
    ];
    const blob = await renderFrenchNamesCardBlob({
      subtitle: subtitleParts.join("  ·  ").toUpperCase(),
      items: results.slice(0, 6).map((it) => ({
        fullName: it.fullName,
        pronunciation: it.pronunciation,
        gender: it.gender,
        style: it.style,
        meaning: it.lastName ? `${it.firstName}: ${it.firstMeaning} · ${it.lastName}: ${it.surnameMeaning}` : it.firstMeaning,
      })),
    });
    const res = await exportToyCardBlob(
      blob,
      `french-names-${results.length}.png`,
      `French name picks: ${results.slice(0, 4).map((r) => r.fullName).join(", ")}`,
    );
    if (res.status === "failed") {
      setCardState("error");
    } else {
      setCardState("done");
      track("toy_share_card", { tool_type: "french_name_generator", status: res.status });
      window.setTimeout(() => setCardState("idle"), 2400);
    }
  }, [results, cardState, gender, style, includeSurname]);

  const handleCopyFavorites = useCallback(async () => {
    if (favorites.length === 0) return;
    try {
      await navigator.clipboard.writeText(formatFrenchNamesCopyText(favorites));
      showFeedback(`Copied ${favorites.length} saved French names!`);
      track("copy_result", { tool_type: "french_name_generator", favorites: true });
    } catch {
      showFeedback("Copy failed — select text manually.");
    }
  }, [favorites, showFeedback]);

  const handleReset = useCallback(() => {
    setGender("all");
    setStyle("all");
    setIncludeSurname(true);
    setCount(6);
    setUsedIds([]);
    setResults(INITIAL_FRENCH_NAMES);
    showFeedback("Filters and draw pool reset.");
  }, [showFeedback]);

  return (
    <section className="max-w-4xl mx-auto px-4 sm:px-6 pb-8">
      <div className="glass-card p-4 sm:p-6 space-y-5">
        {/* Gender Quick Pills */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Gender filter">
            <button
              type="button"
              onClick={() => {
                playToyClick();
                setGender("all");
              }}
              className={`toy-press rounded-full px-3.5 py-1.5 text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                gender === "all"
                  ? "bg-[var(--neon-cyan)] text-slate-950"
                  : "border border-white/15 text-[var(--text-secondary)] hover:border-white/30"
              }`}
            >
              All Genders
            </button>
            {FRENCH_GENDERS.map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => {
                  playToyClick();
                  setGender(g);
                }}
                data-french-gender={g}
                className={`toy-press rounded-full px-3.5 py-1.5 text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                  gender === g
                    ? "bg-[var(--neon-cyan)] text-slate-950"
                    : "border border-white/15 text-[var(--text-secondary)] hover:border-white/30"
                }`}
              >
                {g}
              </button>
            ))}
          </div>
          <ToySoundToggle toolType="french_name_generator" />
        </div>

        {/* Style, Format & Count */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label
              htmlFor="french-style-select"
              className="block text-xs font-semibold text-[var(--text-muted)] mb-1"
            >
              Name Style
            </label>
            <select
              id="french-style-select"
              value={style}
              onChange={(e) => setStyle(e.target.value as FrenchStyle | "all")}
              aria-label="Filter French names by style"
              className="w-full rounded-xl border border-white/15 bg-slate-950/80 px-3 py-2 text-sm text-white focus:border-[var(--neon-cyan)] focus:outline-none"
            >
              <option value="all">All Styles (Classic, Modern, Noble)</option>
              {FRENCH_STYLES.map((st) => (
                <option key={st} value={st}>
                  {st === "Noble" ? "Noble (de / du / d')" : st}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="french-format-select"
              className="block text-xs font-semibold text-[var(--text-muted)] mb-1"
            >
              Output Format
            </label>
            <select
              id="french-format-select"
              value={includeSurname ? "full" : "first"}
              onChange={(e) => setIncludeSurname(e.target.value === "full")}
              aria-label="Choose full French name or first name only"
              className="w-full rounded-xl border border-white/15 bg-slate-950/80 px-3 py-2 text-sm text-white focus:border-[var(--neon-cyan)] focus:outline-none"
            >
              <option value="full">Full Name (First + Surname)</option>
              <option value="first">First Name Only</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="french-count-select"
              className="block text-xs font-semibold text-[var(--text-muted)] mb-1"
            >
              Names per Batch (1–10)
            </label>
            <select
              id="french-count-select"
              value={count}
              onChange={(e) => setCount(Number(e.target.value))}
              aria-label="Number of French names to generate"
              className="w-full rounded-xl border border-white/15 bg-slate-950/80 px-3 py-2 text-sm text-white focus:border-[var(--neon-cyan)] focus:outline-none"
            >
              {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
                <option key={n} value={n}>
                  {n} {n === 1 ? "name" : "names"}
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
              data-french-generate
              className="toy-press rounded-xl bg-gradient-to-r from-[var(--neon-cyan)] to-emerald-400 px-5 py-2.5 text-sm font-extrabold text-slate-950 hover:opacity-95 transition-opacity cursor-pointer"
            >
              🇫🇷 Generate French Names
            </button>
            <button
              type="button"
              onClick={handleCopyAll}
              data-french-copy-all
              className="toy-press rounded-xl border border-white/15 bg-[var(--bg-secondary)] px-3.5 py-2.5 text-xs sm:text-sm font-bold text-[var(--text-primary)] hover:border-[var(--neon-cyan)]/40 cursor-pointer"
            >
              📋 Copy All
            </button>
            <button
              type="button"
              onClick={handleSaveCard}
              disabled={cardState === "saving" || results.length === 0}
              data-french-save-card
              className="toy-press rounded-xl border border-sky-300/45 bg-sky-400/10 px-3.5 py-2.5 text-xs sm:text-sm font-bold text-[#dbeafe] hover:border-sky-300 disabled:opacity-60 cursor-pointer"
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
            data-french-feedback
            className="rounded-xl border border-[var(--neon-cyan)]/35 bg-[rgba(0,229,255,0.08)] px-3.5 py-2 text-xs font-semibold text-[var(--neon-cyan)]"
          >
            {feedback}
          </p>
        )}

        {/* Result Cards */}
        <div key={drawTick} className="grid grid-cols-1 md:grid-cols-2 gap-3" data-french-results>
          {results.map((item, idx) => {
            const isCopied = copiedId === item.id;
            const isFav = favoriteIds.has(item.id);
            return (
              <div
                key={item.id}
                data-french-card={item.id}
                style={{ animationDelay: `${Math.min(idx * 35, 220)}ms` }}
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
                      {item.fullName}
                    </h2>
                    <span
                      className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${GENDER_BADGE[item.gender]}`}
                    >
                      {item.gender}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold">
                    <span className="rounded-md bg-white/[0.06] border border-white/10 px-2 py-0.5 text-[var(--neon-cyan)]">
                      🗣️ {item.pronunciation}
                    </span>
                    <span className="rounded-md bg-white/[0.06] border border-white/10 px-2 py-0.5 text-amber-300">
                      {item.style}
                    </span>
                  </div>

                  <div className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed space-y-1">
                    <p>
                      <strong className="text-white">{item.firstName}:</strong> {item.firstMeaning}
                    </p>
                    {item.lastName && (
                      <p>
                        <strong className="text-white">{item.lastName}:</strong> {item.surnameMeaning}
                      </p>
                    )}
                    <p className="text-[11px] text-[var(--text-muted)]">{item.regionNote}</p>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 pt-1 border-t border-white/10">
                  <button
                    type="button"
                    onClick={() => handleCopyOne(item)}
                    data-french-copy-one
                    className="rounded-lg border border-white/15 px-3 py-1.5 text-xs font-bold text-[var(--text-primary)] hover:border-[var(--neon-cyan)]/50 hover:text-[var(--neon-cyan)] cursor-pointer"
                  >
                    {isCopied ? "✓ Copied" : "Copy"}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleToggleFavorite(item)}
                    data-french-fav-toggle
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
          data-french-favorites
          className="rounded-2xl border border-white/12 bg-slate-950/60 p-4 space-y-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3
              className="text-sm font-bold text-white"
              style={{ fontFamily: "var(--font-display)" }}
            >
              ★ Saved French Names ({favorites.length})
            </h3>
            {favorites.length > 0 && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyFavorites}
                  data-french-copy-favorites
                  className="rounded-lg border border-white/15 px-2.5 py-1 text-xs font-bold text-[var(--neon-cyan)] hover:border-[var(--neon-cyan)]/50 cursor-pointer"
                >
                  Copy Shortlist
                </button>
                <button
                  type="button"
                  onClick={() => {
                    writeFavorites([]);
                    showFeedback("Cleared saved French names.");
                  }}
                  data-french-clear-favorites
                  className="rounded-lg border border-white/15 px-2.5 py-1 text-xs font-semibold text-[var(--text-muted)] hover:text-rose-300 cursor-pointer"
                >
                  Clear All
                </button>
              </div>
            )}
          </div>

          {favorites.length === 0 ? (
            <p className="text-xs text-[var(--text-muted)]">
              Tap <strong>☆ Save</strong> on any French name card above to save your favorites locally in your browser.
            </p>
          ) : (
            <ul className="space-y-2">
              {favorites.map((fav) => (
                <li
                  key={fav.id}
                  data-french-fav-item={fav.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-slate-900/70 px-3 py-2 text-xs"
                >
                  <div className="min-w-0 flex-1">
                    <span className="font-bold text-white">{fav.fullName}</span>{" "}
                    <span className="text-[var(--neon-cyan)]">[{fav.pronunciation}]</span>{" "}
                    <span className="text-[var(--text-muted)]">
                      ({fav.gender} · {fav.style})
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
        from="/french-name-generator"
        toolType="french_name_generator"
        items={TOY_PLAY_NEXT["/french-name-generator"]}
      />
    </section>
  );
}
