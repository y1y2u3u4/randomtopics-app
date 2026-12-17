"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import {
  OTP_MOODS,
  OTP_PROMPTS,
  OTP_SAMPLE_PAIRS,
  drawOtpPrompts,
  filterOtpPrompts,
  formatOtpPromptsCopyText,
  normalizeCharacterName,
  renderOtpText,
  type OtpMood,
  type OtpPromptEntry,
} from "@/data/otpPrompts";
import { track } from "@/lib/track";

const STORAGE_KEY = "rt_otp_prompts_favorites_v1";
const STORAGE_CHANGE_EVENT = "rt:otp-favorites-change";

interface SavedOtpItem {
  id: string;
  mood: OtpMood;
  trope: string;
  renderedText: string;
  renderedSpark: string;
}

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

function writeFavorites(next: SavedOtpItem[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event(STORAGE_CHANGE_EVENT));
  } catch {
    // Ignore storage quota or private-mode restrictions
  }
}

function parseFavorites(raw: string): SavedOtpItem[] {
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (x): x is SavedOtpItem =>
        Boolean(x) &&
        typeof x.id === "string" &&
        typeof x.renderedText === "string" &&
        typeof x.mood === "string",
    );
  } catch {
    return [];
  }
}

const MOOD_BADGE: Record<OtpMood, string> = {
  Fluff: "bg-pink-500/15 text-pink-300 border-pink-400/35",
  Angst: "bg-indigo-500/15 text-indigo-300 border-indigo-400/35",
  "Enemies-to-Lovers": "bg-rose-500/15 text-rose-300 border-rose-400/35",
  AU: "bg-purple-500/15 text-purple-300 border-purple-400/35",
  Humor: "bg-amber-500/15 text-amber-300 border-amber-400/35",
  "Slow Burn": "bg-cyan-500/15 text-cyan-300 border-cyan-400/35",
};

// Deterministic initial SSR preview cards (1 per mood, zero CLS on hydrate)
const INITIAL_OTP_PROMPTS: OtpPromptEntry[] = OTP_MOODS.map((m) =>
  OTP_PROMPTS.find((p) => p.mood === m)!,
);

const PROMPT_BY_ID = new Map<string, OtpPromptEntry>(OTP_PROMPTS.map((p) => [p.id, p]));

function subscribeShareSearch(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("popstate", callback);
  return () => window.removeEventListener("popstate", callback);
}

function getShareSearchSnapshot(): string {
  try {
    const params = new URLSearchParams(window.location.search);
    if (!params.has("a") && !params.has("b") && !params.has("mood") && !params.has("ids")) {
      return "";
    }
    return window.location.search;
  } catch {
    return "";
  }
}

function getServerShareSearchSnapshot(): string {
  return "";
}

export default function OtpPromptGenerator() {
  const rawShareSearch = useSyncExternalStore(
    subscribeShareSearch,
    getShareSearchSnapshot,
    getServerShareSearchSnapshot,
  );

  const sharedParams = useMemo(() => {
    if (!rawShareSearch) return null;
    const params = new URLSearchParams(rawShareSearch);
    const paramA = params.get("a");
    const paramB = params.get("b");
    const paramMood = params.get("mood");
    const paramIds = params.get("ids");
    const matched = paramIds
      ? paramIds
          .split(",")
          .map((id) => PROMPT_BY_ID.get(id.trim()))
          .filter((item): item is OtpPromptEntry => Boolean(item))
          .slice(0, 10)
      : [];
    return {
      nameA: paramA ? normalizeCharacterName(paramA, "Person A") : null,
      nameB: paramB ? normalizeCharacterName(paramB, "Person B") : null,
      mood:
        paramMood && (OTP_MOODS as readonly string[]).includes(paramMood)
          ? (paramMood as OtpMood)
          : null,
      results: matched.length > 0 ? matched : null,
    };
  }, [rawShareSearch]);

  const [moodOverride, setMood] = useState<OtpMood | "all" | null>(null);
  const [countOverride, setCount] = useState<number | null>(null);
  const [noRepeat, setNoRepeat] = useState<boolean>(true);
  const [showSpark, setShowSpark] = useState<boolean>(true);
  const [nameAOverride, setNameA] = useState<string | null>(null);
  const [nameBOverride, setNameB] = useState<string | null>(null);
  const [sampleIndex, setSampleIndex] = useState<number>(0);

  const [resultsOverride, setResults] = useState<OtpPromptEntry[] | null>(null);
  const [usedIds, setUsedIds] = useState<string[]>(INITIAL_OTP_PROMPTS.map((p) => p.id));

  const mood = moodOverride ?? sharedParams?.mood ?? "all";
  const results = resultsOverride ?? sharedParams?.results ?? INITIAL_OTP_PROMPTS;
  const count = countOverride ?? (sharedParams?.results ? sharedParams.results.length : 6);
  const nameA = nameAOverride ?? sharedParams?.nameA ?? "Person A";
  const nameB = nameBOverride ?? sharedParams?.nameB ?? "Person B";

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

  const showFeedback = useCallback((msg: string) => {
    setFeedback(msg);
    if (feedbackTimerRef.current) window.clearTimeout(feedbackTimerRef.current);
    feedbackTimerRef.current = window.setTimeout(() => setFeedback(null), 2400);
  }, []);

  const poolSize = useMemo(() => filterOtpPrompts(mood).length, [mood]);
  const favoriteIds = useMemo(() => new Set(favorites.map((f) => f.id)), [favorites]);

  const effectiveA = normalizeCharacterName(nameA, "Person A");
  const effectiveB = normalizeCharacterName(nameB, "Person B");

  const handleGenerate = useCallback(
    (overrideMood?: OtpMood | "all", overrideCount?: number) => {
      const activeMood = overrideMood ?? mood;
      const target = Math.max(1, Math.min(10, overrideCount ?? count));
      const { drawn, nextUsed, reshuffled } = drawOtpPrompts(
        activeMood,
        target,
        usedIds,
        noRepeat,
      );
      setResults(drawn);
      setUsedIds(nextUsed);
      if (reshuffled) {
        showFeedback("You saw every prompt in this mood — pool reshuffled!");
      }
      track("generate_success", {
        tool_type: "otp_prompt_generator",
        mood: activeMood,
        count: drawn.length,
      });
    },
    [mood, count, usedIds, noRepeat, showFeedback],
  );

  const handleRerollOne = useCallback(
    (index: number) => {
      const activeMood = mood === "all" ? (results[index]?.mood ?? "all") : mood;
      const exclude = [
        ...(noRepeat ? usedIds : []),
        ...results.map((r) => r.id),
      ];
      const { drawn } = drawOtpPrompts(activeMood, 1, exclude, true);
      const replacement = drawn[0];
      if (!replacement) return;
      setResults((prev) => (prev ?? results).map((item, i) => (i === index ? replacement : item)));
      if (noRepeat) {
        setUsedIds((prev) => [...prev, replacement.id]);
      }
      track("generate_success", {
        tool_type: "otp_prompt_generator",
        mood: activeMood,
        count: 1,
        single_reroll: true,
      });
    },
    [mood, results, noRepeat, usedIds],
  );

  const handleSwapNames = useCallback(() => {
    setNameA(nameB);
    setNameB(nameA);
    showFeedback("Swapped Character A and Character B across all prompts.");
  }, [nameA, nameB, showFeedback]);

  const handleSampleNames = useCallback(() => {
    const [pairA, pairB] = OTP_SAMPLE_PAIRS[sampleIndex % OTP_SAMPLE_PAIRS.length];
    setNameA(pairA);
    setNameB(pairB);
    setSampleIndex((i) => i + 1);
    showFeedback(`Applied sample pair: ${pairA} & ${pairB}`);
  }, [sampleIndex, showFeedback]);

  const buildShareUrl = useCallback(
    (items: OtpPromptEntry[]) => {
      const origin =
        typeof window !== "undefined" ? window.location.origin : "https://randomtopics.app";
      const params = new URLSearchParams();
      if (effectiveA !== "Person A") params.set("a", effectiveA);
      if (effectiveB !== "Person B") params.set("b", effectiveB);
      if (mood !== "all") params.set("mood", mood);
      params.set("ids", items.map((i) => i.id).join(","));
      return `${origin}/otp-prompt-generator?${params.toString()}`;
    },
    [effectiveA, effectiveB, mood],
  );

  const handleCopyOne = useCallback(
    async (item: OtpPromptEntry) => {
      try {
        const text = renderOtpText(item.template, effectiveA, effectiveB);
        const spark = renderOtpText(item.sceneSpark, effectiveA, effectiveB);
        const payload = showSpark
          ? `[${item.mood} · ${item.trope}] ${text}\nOpening spark: ${spark}`
          : `[${item.mood} · ${item.trope}] ${text}`;
        await navigator.clipboard.writeText(payload);
        setCopiedId(item.id);
        if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
        copyTimerRef.current = window.setTimeout(() => setCopiedId(null), 1500);
        showFeedback("Copied OTP prompt to clipboard!");
        track("copy_result", { tool_type: "otp_prompt_generator", single: true });
      } catch {
        showFeedback("Copy failed — select text manually.");
      }
    },
    [effectiveA, effectiveB, showSpark, showFeedback],
  );

  const handleCopyAll = useCallback(async () => {
    if (results.length === 0) return;
    try {
      await navigator.clipboard.writeText(formatOtpPromptsCopyText(results, effectiveA, effectiveB));
      showFeedback(`Copied ${results.length} OTP prompts for ${effectiveA} & ${effectiveB}!`);
      track("copy_result", { tool_type: "otp_prompt_generator", single: false });
    } catch {
      showFeedback("Copy failed — select text manually.");
    }
  }, [results, effectiveA, effectiveB, showFeedback]);

  const handleShareLink = useCallback(
    async (items: OtpPromptEntry[]) => {
      try {
        const url = buildShareUrl(items);
        await navigator.clipboard.writeText(url);
        showFeedback("Copied shareable prompt link to clipboard!");
        track("copy_result", { tool_type: "otp_prompt_generator", share_link: true });
      } catch {
        showFeedback("Could not copy share link — copy the URL from your address bar.");
      }
    },
    [buildShareUrl, showFeedback],
  );

  const handleToggleFavorite = useCallback(
    (item: OtpPromptEntry) => {
      const exists = favorites.some((f) => f.id === item.id);
      if (exists) {
        writeFavorites(favorites.filter((f) => f.id !== item.id));
        showFeedback("Removed prompt from saved list.");
      } else {
        const saved: SavedOtpItem = {
          id: item.id,
          mood: item.mood,
          trope: item.trope,
          renderedText: renderOtpText(item.template, effectiveA, effectiveB),
          renderedSpark: renderOtpText(item.sceneSpark, effectiveA, effectiveB),
        };
        writeFavorites([saved, ...favorites]);
        showFeedback("Saved OTP prompt to your shortlist!");
      }
    },
    [favorites, effectiveA, effectiveB, showFeedback],
  );

  const handleCopyFavorites = useCallback(async () => {
    if (favorites.length === 0) return;
    try {
      const text = favorites
        .map(
          (f, idx) =>
            `${idx + 1}. [${f.mood} · ${f.trope}] ${f.renderedText}\n   Opening spark: ${f.renderedSpark}`,
        )
        .join("\n\n");
      await navigator.clipboard.writeText(text);
      showFeedback(`Copied ${favorites.length} saved OTP prompts!`);
      track("copy_result", { tool_type: "otp_prompt_generator", favorites: true });
    } catch {
      showFeedback("Copy failed — select text manually.");
    }
  }, [favorites, showFeedback]);

  const handleReset = useCallback(() => {
    setMood("all");
    setCount(6);
    setNameA("Person A");
    setNameB("Person B");
    setUsedIds(INITIAL_OTP_PROMPTS.map((p) => p.id));
    setResults(INITIAL_OTP_PROMPTS);
    showFeedback("Reset names, mood filter, and prompt pool.");
  }, [showFeedback]);

  return (
    <section id="tool" className="max-w-4xl mx-auto px-4 sm:px-6 pb-8 scroll-mt-20">
      <div className="glass-card p-4 sm:p-6 flex flex-col gap-5">
        {/* PR #431: Primary Generate CTA stays first (order-1) above filters & inputs so it clears bottom Mediavine adhesion bars on 390px & 1280px viewports. */}
        <div className="order-1 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => handleGenerate()}
              data-otp-generate
              className="btn-generate"
            >
              <span aria-hidden="true">💘</span> Generate OTP Prompts
            </button>
            <label className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[var(--text-secondary)]">
              <span>Count</span>
              <select
                id="otp-count-select"
                value={count}
                onChange={(e) => setCount(Number(e.target.value))}
                aria-label="Number of OTP prompts to generate"
                className="rounded-xl border border-white/15 bg-slate-950/80 px-2.5 py-2 text-sm text-white focus:border-[var(--neon-cyan)] focus:outline-none"
              >
                {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
            </label>
            <button
              type="button"
              onClick={handleCopyAll}
              data-otp-copy-all
              className="rounded-xl border border-white/15 bg-[var(--bg-secondary)] px-3.5 py-2 text-xs sm:text-sm font-bold text-[var(--text-primary)] hover:border-[var(--neon-cyan)]/40 cursor-pointer"
            >
              📋 Copy All
            </button>
            <button
              type="button"
              onClick={() => handleShareLink(results)}
              data-otp-share-all
              className="rounded-xl border border-white/15 bg-[var(--bg-secondary)] px-3.5 py-2 text-xs sm:text-sm font-bold text-[var(--neon-cyan)] hover:border-[var(--neon-cyan)]/40 cursor-pointer"
            >
              🔗 Share Link
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--text-secondary)]">
            <label className="inline-flex items-center gap-1.5 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={noRepeat}
                onChange={(e) => setNoRepeat(e.target.checked)}
                className="accent-[var(--neon-cyan)]"
              />
              <span>No repeats ({poolSize} prompts)</span>
            </label>
            <label className="inline-flex items-center gap-1.5 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={showSpark}
                onChange={(e) => setShowSpark(e.target.checked)}
                className="accent-[var(--neon-cyan)]"
              />
              <span>Dialogue spark</span>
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

        {/* Custom Character A / B Live Name Inputs + Mood Filter Pills */}
        <div className="order-2 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr_auto] items-end gap-2.5 rounded-2xl border border-white/10 bg-slate-950/60 p-3">
            <label className="block space-y-1">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--neon-cyan)]">
                Character A
              </span>
              <input
                id="otp-name-a"
                type="text"
                value={nameA}
                maxLength={40}
                onChange={(e) => setNameA(e.target.value)}
                placeholder="Person A"
                data-otp-name-a
                className="w-full rounded-xl border border-white/15 bg-slate-900/90 px-3 py-2 text-sm font-semibold text-white placeholder:text-[var(--text-muted)] focus:border-[var(--neon-cyan)] focus:outline-none"
              />
            </label>

            <button
              type="button"
              onClick={handleSwapNames}
              data-otp-swap
              title="Swap Character A and Character B"
              className="rounded-xl border border-white/15 bg-slate-900/90 px-3 py-2 text-xs font-bold text-[var(--text-secondary)] hover:border-[var(--neon-cyan)]/45 hover:text-[var(--neon-cyan)] cursor-pointer"
            >
              ⇄ Swap
            </button>

            <label className="block space-y-1">
              <span className="text-[11px] font-bold uppercase tracking-wider text-pink-300">
                Character B
              </span>
              <input
                id="otp-name-b"
                type="text"
                value={nameB}
                maxLength={40}
                onChange={(e) => setNameB(e.target.value)}
                placeholder="Person B"
                data-otp-name-b
                className="w-full rounded-xl border border-white/15 bg-slate-900/90 px-3 py-2 text-sm font-semibold text-white placeholder:text-[var(--text-muted)] focus:border-[var(--neon-cyan)] focus:outline-none"
              />
            </label>

            <button
              type="button"
              onClick={handleSampleNames}
              data-otp-sample-pair
              className="rounded-xl border border-white/15 bg-slate-900/90 px-3 py-2 text-xs font-bold text-[var(--text-primary)] hover:border-[var(--neon-cyan)]/45 hover:text-[var(--neon-cyan)] cursor-pointer whitespace-nowrap"
            >
              🎲 Sample Pair
            </button>
          </div>

          <div
            className="flex flex-wrap items-center gap-2"
            role="group"
            aria-label="OTP prompt mood filter"
          >
            <button
              type="button"
              onClick={() => {
                setMood("all");
                handleGenerate("all");
              }}
              className={`rounded-full px-3.5 py-1.5 text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                mood === "all"
                  ? "bg-[var(--neon-cyan)] text-slate-950"
                  : "border border-white/15 text-[var(--text-secondary)] hover:border-white/30"
              }`}
            >
              All Moods
            </button>
            {OTP_MOODS.map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => {
                  setMood(m);
                  handleGenerate(m);
                }}
                data-otp-mood={m}
                className={`rounded-full px-3.5 py-1.5 text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                  mood === m
                    ? "bg-[var(--neon-cyan)] text-slate-950"
                    : "border border-white/15 text-[var(--text-secondary)] hover:border-white/30"
                }`}
              >
                {m}
              </button>
            ))}
          </div>
        </div>

        {feedback && (
          <p
            role="status"
            data-otp-feedback
            className="order-3 rounded-xl border border-[var(--neon-cyan)]/35 bg-[rgba(0,229,255,0.08)] px-3.5 py-2 text-xs font-semibold text-[var(--neon-cyan)]"
          >
            {feedback}
          </p>
        )}

        {/* Result Cards */}
        <div className="order-4 grid grid-cols-1 md:grid-cols-2 gap-3" data-otp-results>
          {results.map((item, index) => {
            const isCopied = copiedId === item.id;
            const isFav = favoriteIds.has(item.id);
            const promptText = renderOtpText(item.template, effectiveA, effectiveB);
            const sparkText = renderOtpText(item.sceneSpark, effectiveA, effectiveB);
            return (
              <div
                key={`${item.id}-${index}`}
                data-otp-card={item.id}
                className={`rounded-2xl border p-4 transition-all flex flex-col justify-between gap-3 ${
                  isCopied
                    ? "border-emerald-400/70 bg-emerald-950/30"
                    : "border-white/15 bg-slate-900/90 hover:border-[var(--neon-cyan)]/45"
                }`}
              >
                <div className="space-y-2.5 min-w-0">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${MOOD_BADGE[item.mood]}`}
                    >
                      {item.mood}
                    </span>
                    <span className="rounded-full border border-white/12 bg-white/[0.04] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--text-muted)]">
                      {item.trope}
                    </span>
                  </div>

                  <p
                    data-otp-prompt-text
                    className="text-sm text-white leading-relaxed font-medium"
                  >
                    {promptText}
                  </p>

                  {showSpark && (
                    <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 text-xs text-[var(--text-secondary)]">
                      <span className="font-bold text-[var(--neon-cyan)]">Dialogue spark:</span>{" "}
                      <span className="italic">{sparkText}</span>
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-end gap-2 pt-1 border-t border-white/10">
                  <button
                    type="button"
                    onClick={() => handleRerollOne(index)}
                    data-otp-reroll-one
                    className="rounded-lg border border-white/15 px-2.5 py-1.5 text-xs font-bold text-[var(--text-secondary)] hover:border-[var(--neon-cyan)]/50 hover:text-[var(--neon-cyan)] cursor-pointer"
                  >
                    ↻ Re-roll
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCopyOne(item)}
                    data-otp-copy-one
                    className="rounded-lg border border-white/15 px-2.5 py-1.5 text-xs font-bold text-[var(--text-primary)] hover:border-[var(--neon-cyan)]/50 hover:text-[var(--neon-cyan)] cursor-pointer"
                  >
                    {isCopied ? "✓ Copied" : "Copy"}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleShareLink([item])}
                    data-otp-share-one
                    className="rounded-lg border border-white/15 px-2.5 py-1.5 text-xs font-bold text-[var(--text-secondary)] hover:border-[var(--neon-cyan)]/50 hover:text-[var(--neon-cyan)] cursor-pointer"
                  >
                    🔗 Share
                  </button>
                  <button
                    type="button"
                    onClick={() => handleToggleFavorite(item)}
                    data-otp-fav-toggle
                    aria-pressed={isFav}
                    className={`rounded-lg border px-2.5 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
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

        {/* Saved Prompts Shortlist */}
        <div
          data-otp-favorites
          className="order-5 rounded-2xl border border-white/12 bg-slate-950/60 p-4 space-y-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3
              className="text-sm font-bold text-white"
              style={{ fontFamily: "var(--font-display)" }}
            >
              ★ Saved OTP Prompts ({favorites.length})
            </h3>
            {favorites.length > 0 && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyFavorites}
                  data-otp-copy-favorites
                  className="rounded-lg border border-white/15 px-2.5 py-1 text-xs font-bold text-[var(--neon-cyan)] hover:border-[var(--neon-cyan)]/50 cursor-pointer"
                >
                  Copy Shortlist
                </button>
                <button
                  type="button"
                  onClick={() => {
                    writeFavorites([]);
                    showFeedback("Cleared saved OTP prompts.");
                  }}
                  data-otp-clear-favorites
                  className="rounded-lg border border-white/15 px-2.5 py-1 text-xs font-semibold text-[var(--text-muted)] hover:text-rose-300 cursor-pointer"
                >
                  Clear All
                </button>
              </div>
            )}
          </div>

          {favorites.length === 0 ? (
            <p className="text-xs text-[var(--text-muted)]">
              Type your two character names above and tap <strong>☆ Save</strong> on any prompt to
              keep your favorite ship ideas locally in your browser.
            </p>
          ) : (
            <ul className="space-y-2">
              {favorites.map((fav) => (
                <li
                  key={fav.id}
                  data-otp-fav-item={fav.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-slate-900/70 px-3 py-2 text-xs"
                >
                  <div className="min-w-0 flex-1">
                    <span className="font-bold text-[var(--neon-cyan)]">
                      [{fav.mood} · {fav.trope}]
                    </span>{" "}
                    <span className="text-white">{fav.renderedText}</span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          await navigator.clipboard.writeText(
                            `[${fav.mood} · ${fav.trope}] ${fav.renderedText}\nOpening spark: ${fav.renderedSpark}`,
                          );
                          showFeedback("Copied saved OTP prompt!");
                        } catch {
                          showFeedback("Copy failed — select text manually.");
                        }
                      }}
                      className="text-[var(--neon-cyan)] hover:underline font-semibold cursor-pointer"
                    >
                      Copy
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        writeFavorites(favorites.filter((item) => item.id !== fav.id));
                        showFeedback("Removed prompt from saved list.");
                      }}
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
