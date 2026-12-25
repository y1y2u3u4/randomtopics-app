"use client";

import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { copyText } from "@/lib/clipboard";
import {
  CLAN_TAG_PRESETS,
  PLATFORM_LIMITS,
  STYLISH_CATEGORIES,
  STYLISH_RANDOM_IDEAS,
  SYMBOL_FRAMES,
  formatStylishFavoritesCopyText,
  generateStylishNames,
  graphemeCount,
  type StylishCategory,
} from "@/lib/generators/stylishNames";
import { track } from "@/lib/track";

const STORAGE_KEY = "rt_stylish_name_favorites_v1";
const STORAGE_CHANGE_EVENT = "rt:stylish-name-favorites-change";
const MAX_INPUT_LENGTH = 40;

const CATEGORY_LABELS: Record<Exclude<StylishCategory, "all">, string> = {
  gaming: "Gaming",
  "ff-bgmi": "FF / BGMI",
  instagram: "IG Bio",
  aesthetic: "Aesthetic",
  minimal: "Minimal",
  clan: "Clan",
};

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

function writeFavorites(next: string[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event(STORAGE_CHANGE_EVENT));
  } catch {
    // Ignore storage restrictions
  }
}

function parseFavorites(raw: string): string[] {
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((x): x is string => typeof x === "string" && x.trim().length > 0);
  } catch {
    return [];
  }
}

function CopyButton({ text, source = "list" }: { text: string; source?: string }) {
  const [feedback, setFeedback] = useState("");
  useEffect(() => {
    if (!feedback) return;
    const timer = setTimeout(() => setFeedback(""), 1600);
    return () => clearTimeout(timer);
  }, [feedback]);

  async function onCopy() {
    const ok = await copyText(text);
    setFeedback(ok ? "Copied!" : "Copy manually");
    if (ok) {
      track("copy_result", {
        tool_type: "stylish_name_generator",
        source,
      });
    }
  }

  return (
    <button
      type="button"
      onClick={onCopy}
      aria-live="polite"
      className="min-h-10 min-w-[74px] shrink-0 cursor-pointer rounded-lg bg-cyan-300/15 px-3 text-xs font-bold text-cyan-100 transition-colors hover:bg-cyan-300/25"
    >
      {feedback || "Copy"}
    </button>
  );
}

export default function StylishNameGenerator() {
  const [input, setInput] = useState("Shadow");
  const [category, setCategory] = useState<StylishCategory>("all");
  const [frameId, setFrameId] = useState("auto");
  const [clanTag, setClanTag] = useState("");
  const [tagPosition, setTagPosition] = useState<"prefix" | "suffix">("prefix");
  const [shuffle, setShuffle] = useState(0);
  const [selectedId, setSelectedId] = useState<string>("");
  const [copiedAllSaved, setCopiedAllSaved] = useState(false);

  const rawFavorites = useSyncExternalStore(
    subscribeFavorites,
    getFavoritesSnapshot,
    getServerFavoritesSnapshot,
  );
  const favorites = useMemo(() => parseFavorites(rawFavorites), [rawFavorites]);
  const favoriteSet = useMemo(() => new Set(favorites), [favorites]);

  const results = useMemo(
    () =>
      generateStylishNames({
        input,
        category,
        frameId,
        clanTag,
        tagPosition,
        shuffle,
      }),
    [input, category, frameId, clanTag, tagPosition, shuffle],
  );

  const preview = useMemo(() => {
    if (results.length === 0) return null;
    return results.find((item) => item.id === selectedId) ?? results[0];
  }, [results, selectedId]);

  const inputLength = graphemeCount(input.trim());

  useEffect(() => {
    if (!copiedAllSaved) return;
    const timer = setTimeout(() => setCopiedAllSaved(false), 1800);
    return () => clearTimeout(timer);
  }, [copiedAllSaved]);

  const handleRandomIdea = useCallback(() => {
    const pool = STYLISH_RANDOM_IDEAS[category];
    const candidates = pool.filter((w) => w.toLowerCase() !== input.trim().toLowerCase());
    const next = candidates[Math.floor(Math.random() * candidates.length)] ?? pool[0];
    setInput(next);
    setShuffle((prev) => prev + 1);
    setSelectedId("");
    track("generate_success", {
      tool_type: "stylish_name_generator",
      category,
      action: "random_idea",
    });
  }, [category, input]);

  const handleShuffle = useCallback(() => {
    setShuffle((prev) => prev + 1);
    setSelectedId("");
    track("generate_success", {
      tool_type: "stylish_name_generator",
      category,
      action: "shuffle",
    });
  }, [category]);

  const toggleFavorite = useCallback(
    (name: string) => {
      const next = favoriteSet.has(name)
        ? favorites.filter((item) => item !== name)
        : [name, ...favorites].slice(0, 50);
      writeFavorites(next);
    },
    [favorites, favoriteSet],
  );

  const copyAllSaved = useCallback(async () => {
    if (favorites.length === 0) return;
    const ok = await copyText(formatStylishFavoritesCopyText(favorites));
    if (ok) {
      setCopiedAllSaved(true);
      track("copy_result", {
        tool_type: "stylish_name_generator",
        source: "favorites_all",
        count: favorites.length,
      });
    }
  }, [favorites]);

  const clearSaved = useCallback(() => {
    writeFavorites([]);
  }, []);

  return (
    <section
      aria-label="Stylish name generator tool"
      className="mx-auto max-w-4xl space-y-4 px-4 sm:px-6"
    >
      {/* Input row */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label htmlFor="stylish-name-input" className="text-sm font-semibold text-white">
            Your nickname or bio name
          </label>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleRandomIdea}
              data-sn-random-btn="true"
              className="min-h-9 cursor-pointer rounded-lg border border-cyan-300/40 bg-cyan-300/10 px-3 text-xs font-bold text-cyan-100 transition-colors hover:bg-cyan-300/20"
            >
              🎲 Random Idea
            </button>
            <button
              type="button"
              onClick={handleShuffle}
              disabled={!preview}
              data-sn-shuffle-btn="true"
              className="min-h-9 cursor-pointer rounded-lg border border-white/20 bg-white/5 px-3 text-xs font-semibold text-white transition-colors hover:border-cyan-300 disabled:opacity-40"
            >
              ↻ Shuffle
            </button>
          </div>
        </div>
        <div className="relative">
          <input
            id="stylish-name-input"
            value={input}
            maxLength={MAX_INPUT_LENGTH}
            onChange={(e) => {
              setInput(e.target.value);
              setSelectedId("");
            }}
            placeholder="Type any name (e.g. Shadow, Luna, Apex...)"
            autoComplete="off"
            spellCheck={false}
            className="w-full rounded-xl border border-white/20 bg-white/5 py-3 pl-4 pr-20 text-base font-semibold text-white placeholder:text-slate-400 focus:border-cyan-300 focus:outline-none"
          />
          <span className="pointer-events-none absolute top-3.5 right-4 font-mono text-xs text-slate-300">
            {inputLength}/{MAX_INPUT_LENGTH}
          </span>
        </div>
      </div>

      {/* Category filter pills */}
      <div
        className="flex flex-wrap gap-1.5"
        role="group"
        aria-label="Filter stylish name categories"
      >
        {STYLISH_CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            data-sn-category={cat.id}
            aria-pressed={category === cat.id}
            onClick={() => {
              setCategory(cat.id);
              setSelectedId("");
            }}
            className="min-h-9 cursor-pointer rounded-full border border-white/15 bg-white/[0.03] px-3 text-xs font-semibold text-slate-200 transition-colors hover:border-cyan-300 aria-pressed:border-cyan-300 aria-pressed:bg-cyan-300 aria-pressed:text-slate-950"
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Symbol Frame Picker & Clan Tag Slot */}
      <div className="rounded-xl border border-white/12 bg-white/[0.03] p-3.5 space-y-3">
        <div className="space-y-1.5">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-300">
            Symbol frame picker
          </p>
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Symbol frame picker">
            {SYMBOL_FRAMES.map((frame) => (
              <button
                key={frame.id}
                type="button"
                data-sn-frame={frame.id}
                aria-pressed={frameId === frame.id}
                onClick={() => setFrameId(frame.id)}
                className="min-h-8 cursor-pointer rounded-lg border border-white/15 bg-white/5 px-2.5 text-xs font-semibold text-slate-100 transition-colors hover:border-cyan-300 aria-pressed:border-cyan-300 aria-pressed:bg-cyan-300/20 aria-pressed:text-cyan-100"
              >
                {frame.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-white/10">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
            Clan / Guild tag:
          </span>
          <div className="flex flex-wrap gap-1">
            {CLAN_TAG_PRESETS.map((tag) => (
              <button
                key={tag || "none"}
                type="button"
                aria-pressed={clanTag === tag}
                onClick={() => setClanTag(tag)}
                className="min-h-8 cursor-pointer rounded-md border border-white/15 bg-white/5 px-2 text-xs font-semibold text-slate-100 transition-colors hover:border-amber-300 aria-pressed:border-amber-300 aria-pressed:bg-amber-300/20 aria-pressed:text-amber-100"
              >
                {tag || "None"}
              </button>
            ))}
          </div>
          <input
            aria-label="Custom clan tag"
            value={clanTag}
            maxLength={8}
            onChange={(e) => setClanTag(e.target.value)}
            placeholder="Custom"
            className="h-8 w-24 rounded-md border border-white/20 bg-white/5 px-2 text-xs font-semibold text-white placeholder:text-slate-400 focus:border-amber-300 focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setTagPosition((prev) => (prev === "prefix" ? "suffix" : "prefix"))}
            className="min-h-8 cursor-pointer rounded-md border border-white/15 bg-white/5 px-2.5 text-xs font-semibold text-slate-200 hover:border-cyan-300"
          >
            Slot: {tagPosition === "prefix" ? "Prefix" : "Suffix"}
          </button>
        </div>
      </div>

      {/* Live Preview Banner with Platform Limits */}
      {preview && (
        <div
          data-sn-preview="true"
          className="rounded-xl border-l-4 border-cyan-300 bg-linear-to-r from-slate-900 via-indigo-950/80 to-cyan-500/10 p-4 shadow-lg space-y-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-bold uppercase tracking-widest text-cyan-200">
                Selected style · {preview.label}
              </p>
              <p
                aria-live="polite"
                className="mt-1 text-2xl font-bold wrap-anywhere text-white sm:text-3xl"
              >
                {preview.text}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => toggleFavorite(preview.text)}
                aria-pressed={favoriteSet.has(preview.text)}
                className={`min-h-10 cursor-pointer rounded-lg border px-3 text-xs font-bold transition-colors ${
                  favoriteSet.has(preview.text)
                    ? "border-amber-300 bg-amber-300/20 text-amber-100"
                    : "border-white/20 bg-white/5 text-slate-100 hover:border-amber-300/60"
                }`}
              >
                {favoriteSet.has(preview.text) ? "★ Saved" : "☆ Save"}
              </button>
              <CopyButton text={preview.text} source="preview" />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {PLATFORM_LIMITS.map((p) => {
              const fits = preview.length <= p.limit;
              return (
                <span
                  key={p.id}
                  className={`rounded-full border px-2.5 py-0.5 font-mono text-xs font-semibold ${
                    fits
                      ? "border-emerald-400/40 bg-emerald-400/10 text-emerald-200"
                      : "border-amber-400/40 bg-amber-400/10 text-amber-200"
                  }`}
                >
                  {p.label}: {preview.length}/{p.limit} {fits ? "OK" : "Over"}
                </span>
              );
            })}
          </div>
        </div>
      )}

      {/* Results list */}
      <div className="flex items-center justify-between text-xs text-slate-300">
        <p>
          Showing <strong className="text-white">{results.length}</strong> styled names · tap any row to preview
        </p>
        {shuffle > 0 && (
          <button
            type="button"
            onClick={() => setShuffle(0)}
            className="cursor-pointer underline hover:text-cyan-200"
          >
            Reset fonts
          </button>
        )}
      </div>

      {results.length === 0 ? (
        <div className="rounded-xl border border-white/10 bg-white/[0.03] p-6 text-center text-sm text-slate-300">
          Type a name above or click <strong>Random Idea</strong> to generate 44 stylish combos.
        </div>
      ) : (
        <ul className="grid gap-2.5 sm:grid-cols-2" data-sn-results="true">
          {results.map((item) => {
            const isSelected = preview?.id === item.id;
            const isSaved = favoriteSet.has(item.text);
            return (
              <li
                key={item.id}
                className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 transition-colors ${
                  isSelected
                    ? "border-cyan-300/70 bg-cyan-300/10"
                    : "border-white/10 bg-white/[0.04] hover:border-white/25"
                }`}
              >
                <button
                  type="button"
                  onClick={() => setSelectedId(item.id)}
                  aria-pressed={isSelected}
                  className="min-w-0 flex-1 cursor-pointer text-left"
                >
                  <bdi className="block select-all text-base font-semibold text-white wrap-anywhere sm:text-lg">
                    {item.text}
                  </bdi>
                  <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px]">
                    <span className="text-slate-300">
                      {item.label} · {CATEGORY_LABELS[item.category]}
                    </span>
                    <span
                      className={`rounded px-1.5 py-0.5 font-mono ${
                        item.fitsFreeFire
                          ? "bg-emerald-400/15 text-emerald-200"
                          : "bg-amber-400/15 text-amber-200"
                      }`}
                    >
                      FF {item.length}/12
                    </span>
                    <span
                      className={`rounded px-1.5 py-0.5 font-mono ${
                        item.fitsPubg
                          ? "bg-emerald-400/15 text-emerald-200"
                          : "bg-amber-400/15 text-amber-200"
                      }`}
                    >
                      PUBG {item.length}/14
                    </span>
                    <span
                      className={`rounded px-1.5 py-0.5 font-mono ${
                        item.fitsInstagram
                          ? "bg-cyan-400/15 text-cyan-200"
                          : "bg-amber-400/15 text-amber-200"
                      }`}
                    >
                      IG {item.length}/30
                    </span>
                  </div>
                </button>
                <button
                  type="button"
                  data-sn-save-btn="true"
                  onClick={() => toggleFavorite(item.text)}
                  aria-pressed={isSaved}
                  aria-label={isSaved ? `Remove ${item.text} from favorites` : `Save ${item.text} to favorites`}
                  className={`min-h-10 min-w-10 shrink-0 cursor-pointer rounded-lg border text-sm font-bold transition-colors ${
                    isSaved
                      ? "border-amber-300/70 bg-amber-300/20 text-amber-100"
                      : "border-white/15 bg-white/5 text-slate-200 hover:border-amber-300/60"
                  }`}
                >
                  {isSaved ? "★" : "☆"}
                </button>
                <CopyButton text={item.text} />
              </li>
            );
          })}
        </ul>
      )}

      {/* Local Favorites */}
      <div
        data-sn-favorites="true"
        className="rounded-xl border border-white/12 bg-white/[0.03] p-4 space-y-3"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-bold text-white">★ Saved favorites</h2>
            <span className="rounded-full bg-amber-400/20 px-2 py-0.5 font-mono text-xs font-bold text-amber-100">
              {favorites.length}
            </span>
          </div>
          {favorites.length > 0 && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={copyAllSaved}
                className="min-h-8 cursor-pointer rounded-lg border border-cyan-300/40 bg-cyan-300/15 px-2.5 text-xs font-bold text-cyan-100 hover:bg-cyan-300/25"
              >
                {copiedAllSaved ? "Copied list!" : "Copy all saved"}
              </button>
              <button
                type="button"
                onClick={clearSaved}
                className="min-h-8 cursor-pointer rounded-lg border border-white/15 px-2.5 text-xs font-semibold text-slate-200 hover:border-rose-400/60 hover:text-rose-100"
              >
                Clear
              </button>
            </div>
          )}
        </div>
        {favorites.length === 0 ? (
          <p className="text-xs text-slate-300">
            Tap ☆ on any stylish name to pin it locally in your browser so you can compare picks for your squad or bio.
          </p>
        ) : (
          <ul className="grid gap-2 sm:grid-cols-2">
            {favorites.map((savedName) => (
              <li
                key={savedName}
                className="flex items-center justify-between gap-2 rounded-lg border border-amber-300/30 bg-amber-400/5 px-3 py-2"
              >
                <span className="min-w-0 flex-1 truncate text-base font-semibold text-white">
                  {savedName}
                </span>
                <div className="flex shrink-0 items-center gap-1.5">
                  <CopyButton text={savedName} source="favorite_item" />
                  <button
                    type="button"
                    onClick={() => toggleFavorite(savedName)}
                    aria-label={`Remove ${savedName}`}
                    className="min-h-10 min-w-9 cursor-pointer rounded-lg border border-white/15 px-2 text-xs text-slate-200 hover:border-rose-400/60 hover:text-rose-100"
                  >
                    ✕
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
