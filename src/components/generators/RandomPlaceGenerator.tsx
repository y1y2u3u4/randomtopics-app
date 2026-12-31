"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { copyText } from "@/lib/clipboard";
import { track } from "@/lib/track";
import { newSeed } from "@/lib/randomGenerators";
import { decodeShareKeys, encodeShareKeys } from "@/lib/generators/shareKeys";
import { PLACE_CATEGORIES, PLACES, placeFilters, placeGenerator, type Place } from "@/lib/generators/randomPlace";
import type { FilterGroup, FilterState, GeneratorResult } from "./GeneratorUI";
import ToySoundToggle from "@/components/toy/ToySoundToggle";
import ToyPlayNextBar from "@/components/toy/ToyPlayNextBar";
import { TOY_PLAY_NEXT } from "@/data/toyPlayNext";
import { launchToyConfetti, prefersReducedMotion } from "@/lib/toy/confetti";
import { playToyClick, playToyFlip, playToyStamp, playToyTick, playToyWin } from "@/lib/toy/sfx";
import { exportToyCardBlob, renderPlacePostcardBlob } from "@/lib/toy/shareCard";

const TOOL = "random_place_generator";
const PATH = "/random-place-generator";
const COUNTS = [1, 5, 10, 20] as const;
const DEFAULT_COUNT = 10;
const REEL_MS = 320;
const WISHLIST_KEY = "rt_place_wishlist_v1";

const PLACE_BY_NAME = new Map<string, Place>(PLACES.map((p) => [p.name, p]));
const CATEGORY_SHORT = new Map(PLACE_CATEGORIES.map((c) => [c.id, c.short]));

const MOOD_ACCENT: Record<string, { border: string; badge: string; label: string }> = {
  cozy: { border: "border-amber-400/40", badge: "bg-amber-400/15 text-amber-200 border-amber-400/40", label: "☕ Cozy" },
  eerie: { border: "border-purple-400/40", badge: "bg-purple-400/15 text-purple-200 border-purple-400/40", label: "🌫️ Eerie" },
  busy: { border: "border-orange-400/40", badge: "bg-orange-400/15 text-orange-200 border-orange-400/40", label: "🚦 Busy" },
  awe: { border: "border-cyan-400/40", badge: "bg-cyan-400/15 text-cyan-200 border-cyan-400/40", label: "✨ Awe" },
};

const readSearch = () => window.location.search;
const emptySearch = () => "";
function subscribeSearch(callback: () => void) {
  window.addEventListener("popstate", callback);
  return () => window.removeEventListener("popstate", callback);
}

function readUrlState(search: string) {
  const params = new URLSearchParams(search);
  const state: FilterState = {};
  for (const g of placeFilters) {
    const allowed = new Set(g.options.map((o) => o.value));
    const raw = (params.get(g.id) ?? "").split(",").filter((v) => allowed.has(v));
    state[g.id] = g.multi ? raw : raw.slice(0, 1);
  }
  const n = Number(params.get("n"));
  const count = (COUNTS as readonly number[]).includes(n) ? n : DEFAULT_COUNT;
  const keys = decodeShareKeys(params.get("r") ?? "");
  return { state, count, keys };
}

// Persistent Travel Wishlist store backed by localStorage (SSR-safe 0 CLS)
const EMPTY_WISHLIST: string[] = [];
const wishlistListeners = new Set<() => void>();
let cachedWishlistRaw: string | null = null;
let cachedWishlistNames: string[] = EMPTY_WISHLIST;

function getWishlistNames(): string[] {
  if (typeof window === "undefined") return EMPTY_WISHLIST;
  try {
    const raw = window.localStorage.getItem(WISHLIST_KEY) ?? "";
    if (raw === cachedWishlistRaw) return cachedWishlistNames;
    cachedWishlistRaw = raw;
    const parsed = raw ? JSON.parse(raw) : [];
    cachedWishlistNames = Array.isArray(parsed)
      ? parsed.filter((x): x is string => typeof x === "string" && PLACE_BY_NAME.has(x)).slice(0, 30)
      : EMPTY_WISHLIST;
    return cachedWishlistNames;
  } catch {
    return EMPTY_WISHLIST;
  }
}

const getServerWishlist = () => EMPTY_WISHLIST;

function subscribeWishlist(cb: () => void) {
  wishlistListeners.add(cb);
  return () => {
    wishlistListeners.delete(cb);
  };
}

function saveWishlistNames(next: string[]) {
  const unique = [...new Set(next)].filter((name) => PLACE_BY_NAME.has(name)).slice(0, 30);
  const raw = JSON.stringify(unique);
  cachedWishlistRaw = raw;
  cachedWishlistNames = unique;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(WISHLIST_KEY, raw);
    } catch {
      /* storage unavailable */
    }
  }
  wishlistListeners.forEach((fn) => fn());
}

export default function RandomPlaceGenerator() {
  const search = useSyncExternalStore(subscribeSearch, readSearch, emptySearch);
  const wishlistNames = useSyncExternalStore(subscribeWishlist, getWishlistNames, getServerWishlist);
  const restored = useMemo(() => readUrlState(search), [search]);
  const shared = useMemo(
    () =>
      restored.keys
        .map((key) => placeGenerator.resolve(key, restored.state))
        .filter((r): r is GeneratorResult => Boolean(r)),
    [restored],
  );

  // Deterministic SSR preview (seed 1) for instant postcard stage & 0 CLS
  const preview = useMemo(() => {
    const empty = Object.fromEntries(placeFilters.map((g) => [g.id, [] as string[]]));
    return placeGenerator.generate(empty, 5, [], 1).results;
  }, []);

  const [stateDraft, setState] = useState<FilterState>();
  const [countDraft, setCount] = useState<number>();
  const [resultDraft, setResults] = useState<GeneratorResult[]>();
  const [usedDraft, setUsed] = useState<string[]>();
  const [lockedKeys, setLockedKeys] = useState<string[]>([]);
  const [rollingCards, setRollingCards] = useState<GeneratorResult[] | null>(null);
  const [rollNumber, setRollNumber] = useState(0);
  const [flipTick, setFlipTick] = useState(0);
  const [flash, setFlash] = useState<"" | "copy" | "share" | "wish">("");
  const [copiedKey, setCopiedKey] = useState("");
  const [cardBusy, setCardBusy] = useState(false);
  const [cardMsg, setCardMsg] = useState("");
  const rafRef = useRef<number>(0);

  const state = stateDraft ?? restored.state;
  const count = countDraft ?? restored.count;
  const results = resultDraft ?? shared;
  const used = useMemo(() => usedDraft ?? shared.map(({ key }) => key), [usedDraft, shared]);
  const size = useMemo(() => placeGenerator.poolSize(state), [state]);

  const wishlistSet = useMemo(() => new Set(wishlistNames), [wishlistNames]);
  const lockedSet = useMemo(() => new Set(lockedKeys), [lockedKeys]);

  const cancelReel = useCallback(() => {
    if (rafRef.current) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }
  }, []);

  useEffect(() => cancelReel, [cancelReel]);

  const writeUrl = useCallback((nextState: FilterState, nextCount: number, nextResults: GeneratorResult[]) => {
    const params = new URLSearchParams();
    for (const g of placeFilters) if (nextState[g.id]?.length) params.set(g.id, nextState[g.id].join(","));
    if (nextCount !== DEFAULT_COUNT) params.set("n", String(nextCount));
    if (nextResults.length) params.set("r", encodeShareKeys(nextResults.map((r) => r.key)));
    const qs = params.toString();
    window.history.replaceState(null, "", `${window.location.pathname}${qs ? `?${qs}` : ""}`);
  }, []);

  const flashFor = (what: "copy" | "share" | "wish") => {
    setFlash(what);
    window.setTimeout(() => setFlash(""), 1600);
  };

  const run = useCallback(() => {
    if (size === 0) return;
    cancelReel();
    playToyClick();
    setCardMsg("");
    track("generate_start", { tool_type: TOOL, requested_count: count, locale: "en" });

    const sourceList = results.length ? results : preview;
    const pinnedBySlot = new Map<number, GeneratorResult>();
    sourceList.forEach((item, idx) => {
      if (idx < count && lockedSet.has(item.key)) pinnedBySlot.set(idx, item);
    });
    const pinnedKeys = [...pinnedBySlot.values()].map((r) => r.key);
    const need = Math.max(0, count - pinnedBySlot.size);
    const out =
      need > 0
        ? placeGenerator.generate(state, need, [...used, ...pinnedKeys], newSeed())
        : { results: [], used };

    const freshQueue = [...out.results];
    const nextResults: GeneratorResult[] = [];
    for (let i = 0; i < count; i++) {
      const pinned = pinnedBySlot.get(i);
      if (pinned) nextResults.push(pinned);
      else {
        const next = freshQueue.shift();
        if (next) nextResults.push(next);
      }
    }

    const commit = () => {
      setRollingCards(null);
      setResults(nextResults);
      setUsed(out.used);
      setRollNumber((n) => n + 1);
      setFlipTick((t) => t + 1);
      writeUrl(state, count, nextResults);
      playToyStamp();
      playToyWin();
      launchToyConfetti({
        originX: 0.5,
        originY: 0.34,
        count: 38,
        colors: ["#00e5ff", "#fbbf24", "#ff6b35", "#b14eff"],
      });
      track("generate_success", {
        tool_type: TOOL,
        result_count: nextResults.length,
        result_source: "editorial_pool",
        locale: "en",
      });
      track("toy_play_complete", {
        tool_type: TOOL,
        action: "place_postcard_flip",
        result_count: nextResults.length,
        locale: "en",
      });
    };

    if (prefersReducedMotion() || typeof window === "undefined") {
      commit();
      return;
    }

    const start = performance.now();
    let lastTick = 0;
    const sampleCount = Math.min(count, 4);
    const step = (now: number) => {
      const raw = Math.min(1, (now - start) / REEL_MS);
      if (raw < 1) {
        if (now - lastTick >= 65) {
          lastTick = now;
          const decoy = placeGenerator.generate(state, sampleCount, pinnedKeys, newSeed()).results;
          setRollingCards(decoy);
          playToyTick(raw);
        }
        rafRef.current = window.requestAnimationFrame(step);
      } else {
        rafRef.current = 0;
        commit();
      }
    };
    rafRef.current = window.requestAnimationFrame(step);
  }, [size, cancelReel, count, results, preview, lockedSet, state, used, writeUrl]);

  const toggleFilter = useCallback(
    (group: FilterGroup, value: string) => {
      cancelReel();
      setRollingCards(null);
      playToyClick();
      const current = state[group.id] ?? [];
      const nextValues =
        value === ""
          ? []
          : group.multi
            ? current.includes(value)
              ? current.filter((v) => v !== value)
              : [...current, value]
            : [value];
      const next = { ...state, [group.id]: nextValues };
      const keptLocked = (results.length ? results : []).filter((r) => lockedSet.has(r.key));
      setState(next);
      setUsed([]);
      setResults(keptLocked);
      writeUrl(next, count, keptLocked);
      track("filter_select", { tool_type: TOOL, filter_name: group.id, filter_value: value || "all", locale: "en" });
    },
    [cancelReel, state, results, lockedSet, count, writeUrl],
  );

  const toggleLock = (item: GeneratorResult) => {
    playToyClick();
    if (!results.length) {
      setResults(preview);
      setRollNumber((n) => Math.max(1, n));
    }
    setLockedKeys((prev) => (prev.includes(item.key) ? prev.filter((k) => k !== item.key) : [...prev, item.key]));
  };

  const toggleWishlist = (name: string) => {
    if (!PLACE_BY_NAME.has(name)) return;
    playToyFlip();
    if (wishlistSet.has(name)) {
      saveWishlistNames(wishlistNames.filter((x) => x !== name));
    } else {
      saveWishlistNames([name, ...wishlistNames]);
    }
  };

  const formatEntries = (list: readonly GeneratorResult[]) =>
    list.map((r) => [r.title, r.subtitle, r.detail].filter(Boolean).join(" — ")).join("\n");

  const copyAll = async () => {
    const source = results.length ? results : preview;
    if (!source.length) return;
    playToyClick();
    if (await copyText(formatEntries(source))) {
      flashFor("copy");
      track("copy_result", { tool_type: TOOL, locale: "en" });
    }
  };

  const copyWishlist = async () => {
    if (!wishlistNames.length) return;
    playToyClick();
    const text = wishlistNames
      .map((name) => {
        const p = PLACE_BY_NAME.get(name);
        return p ? `${p.name} (${CATEGORY_SHORT.get(p.category) ?? p.category} · ${p.mood}) — ${p.line}.` : name;
      })
      .join("\n");
    if (await copyText(text)) {
      flashFor("wish");
      track("copy_result", { tool_type: TOOL, content_source: "wishlist", locale: "en" });
    }
  };

  const copyShareLink = async () => {
    playToyClick();
    if (await copyText(window.location.href)) {
      flashFor("share");
      track("share_click", { tool_type: TOOL, locale: "en" });
    }
  };

  const copyOne = async (item: GeneratorResult) => {
    playToyClick();
    if (await copyText([item.title, item.subtitle, item.detail].filter(Boolean).join(" — "))) {
      setCopiedKey(item.key);
      window.setTimeout(() => setCopiedKey((cur) => (cur === item.key ? "" : cur)), 1400);
      track("copy_result", { tool_type: TOOL, content_source: "single_card", locale: "en" });
    }
  };

  const exportPostcard = async (preferWishlist = false) => {
    if (cardBusy) return;
    const live = results.length ? results : preview;
    const wishPlaces = wishlistNames.map((n) => PLACE_BY_NAME.get(n)).filter((p): p is Place => Boolean(p));
    const livePlaces = live.map((r) => PLACE_BY_NAME.get(r.key)).filter((p): p is Place => Boolean(p));
    const ordered = preferWishlist && wishPlaces.length > 0
      ? wishPlaces
      : [
          ...livePlaces.filter((p) => lockedSet.has(p.name)),
          ...livePlaces.filter((p) => !lockedSet.has(p.name)),
        ];
    const lead = ordered[0];
    if (!lead) return;

    playToyClick();
    setCardBusy(true);
    try {
      const extras = (wishPlaces.length > 1 ? wishPlaces : ordered)
        .filter((p) => p.name !== lead.name)
        .slice(0, 3)
        .map((p) => ({
          name: p.name,
          categoryLabel: CATEGORY_SHORT.get(p.category) ?? p.category,
          mood: p.mood,
        }));
      const blob = await renderPlacePostcardBlob({
        lead: {
          name: lead.name,
          categoryLabel: CATEGORY_SHORT.get(lead.category) ?? lead.category,
          mood: lead.mood,
          description: lead.line,
          saved: wishlistSet.has(lead.name),
        },
        itinerary: extras,
        wishlistCount: wishlistNames.length,
        rollCount: Math.max(1, rollNumber),
      });
      const slug = lead.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 32) || "place";
      const res = await exportToyCardBlob(
        blob,
        `${slug}-postcard-1080x1350.png`,
        `${lead.name} — destination postcard`,
      );
      if (res.status === "native" || res.status === "downloaded" || res.status === "copied_and_downloaded") {
        setCardMsg("1080×1350 Postcard saved ✓");
        window.setTimeout(() => setCardMsg(""), 2400);
        track("toy_share_card", { tool_type: TOOL, share_method: res.status, locale: "en" });
      }
    } finally {
      setCardBusy(false);
    }
  };

  const chip = (active: boolean) =>
    `toy-press text-sm px-3.5 py-1.5 rounded-lg border transition-colors ${
      active
        ? "border-[var(--neon-cyan)] text-[var(--neon-cyan)] bg-[rgba(0,229,255,0.12)] font-semibold"
        : "border-white/15 text-[#cbd5e1] hover:border-[var(--neon-cyan)]/50 hover:text-[var(--text-primary)]"
    }`;

  const shown = rollingCards ?? results;
  const isRolling = rollingCards !== null;
  const displayList = shown.length > 0 ? shown : preview;
  const isPreviewOnly = shown.length === 0;

  return (
    <section id="tool" className="max-w-4xl mx-auto px-4 sm:px-6 scroll-mt-20" data-place-studio="true">
      <div className="glass-card p-5 sm:p-8 flex flex-col">
        {/* Top bar */}
        <div className="order-1">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--neon-cyan)]/40 bg-[rgba(0,229,255,0.10)] px-3 py-1 text-xs font-bold tracking-wide text-[#e0f7ff]">
              <span aria-hidden="true">🧭</span>
              <span>Destination Postcard Studio</span>
            </span>
            <ToySoundToggle toolType={TOOL} locale="en" />
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <label className="flex items-center gap-1.5 text-sm text-[#cbd5e1] shrink-0">
              <span>How many</span>
              <select
                value={count}
                onChange={(e) => {
                  const next = Number(e.target.value);
                  setCount(next);
                  writeUrl(state, next, results);
                }}
                className="bg-[var(--bg-secondary)] border border-white/20 rounded-lg px-2.5 py-1.5 text-[var(--text-primary)]"
              >
                {COUNTS.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </label>
            <button
              type="button"
              onClick={run}
              disabled={size === 0}
              data-place-generate="true"
              className="btn-generate toy-press disabled:opacity-40 whitespace-nowrap !px-6 sm:!px-10"
            >
              <span aria-hidden="true">🎲</span> {results.length ? "Generate again" : "Generate"}
            </button>
          </div>
          <p className="text-xs text-[#b4bfd8] text-center mt-2.5">
            {size === 0
              ? "Nothing matches these filters — clear one to see results."
              : `${size.toLocaleString("en-US")} places ready · flip cards, lock picks & build your itinerary wishlist`}
          </p>
        </div>

        {/* Fixed-height Flip Deck Stage (0 CLS) */}
        <div aria-live="polite" className="order-2 mt-5" data-generator-results="true">
          <div className="flex items-center justify-between gap-2 mb-2 h-[22px] overflow-hidden">
            <p className="text-xs font-bold uppercase tracking-wider text-[#b4bfd8] truncate">
              {isPreviewOnly
                ? "Sample destinations · press Generate to flip new cards"
                : isRolling
                  ? "Flipping destination postcards…"
                  : `Stop #${Math.max(1, rollNumber)} · ${results.length} ${results.length === 1 ? "place" : "places"}`}
            </p>
            <p className="hidden sm:block text-xs text-[#b4bfd8] shrink-0">
              Lock pins on re-roll · ♥ saves to Trip Wishlist
            </p>
          </div>

          <ul
            key={isRolling ? "rolling" : `places-${flipTick}-${isPreviewOnly ? "preview" : "live"}`}
            className={`divide-y divide-white/10 rounded-2xl border ${
              isPreviewOnly ? "border-white/15 bg-white/[0.02]" : "border-[var(--neon-cyan)]/35 bg-black/35"
            } h-[420px] sm:h-[452px] overflow-y-auto ${isRolling ? "opacity-75" : ""}`}
            style={{ contain: "layout paint" }}
          >
            {displayList.map((r, idx) => {
              const place = PLACE_BY_NAME.get(r.key);
              const moodMeta = MOOD_ACCENT[place?.mood ?? "awe"] ?? MOOD_ACCENT.awe;
              const isLocked = lockedSet.has(r.key);
              const isWished = wishlistSet.has(r.key);
              return (
                <li
                  key={`${r.key}-${idx}`}
                  className={`px-4 sm:px-5 py-3.5 transition-colors hover:bg-white/[0.03] ${
                    !isPreviewOnly && !isRolling && !isLocked ? "toy-animal-flip" : ""
                  } ${isLocked ? "bg-[rgba(0,229,255,0.06)]" : ""}`}
                  style={
                    !isPreviewOnly && !isRolling && !isLocked
                      ? { animationDelay: `${Math.min(idx * 32, 220)}ms` }
                      : undefined
                  }
                >
                  <div className="flex flex-wrap items-start justify-between gap-2.5">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p
                          className="text-lg sm:text-xl font-bold text-[var(--text-primary)] leading-snug break-words"
                          style={{ fontFamily: "var(--font-display)" }}
                        >
                          {r.title}
                        </p>
                        <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-bold ${moodMeta.badge}`}>
                          {moodMeta.label}
                        </span>
                        {place && (
                          <span className="text-xs font-semibold text-[var(--neon-cyan)]">
                            {CATEGORY_SHORT.get(place.category) ?? place.category}
                          </span>
                        )}
                      </div>
                      {r.detail && (
                        <p className="text-sm text-[#cbd5e1] mt-1 leading-relaxed">
                          {r.detail}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        aria-pressed={isLocked}
                        data-place-lock={r.key}
                        onClick={() => toggleLock(r)}
                        className={`toy-press inline-flex min-h-9 items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-bold transition-colors ${
                          isLocked
                            ? "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.16)] text-[var(--neon-cyan)]"
                            : "border-white/20 bg-white/[0.04] text-[#cbd5e1] hover:border-[var(--neon-cyan)]/60 hover:text-[var(--text-primary)]"
                        }`}
                      >
                        <span aria-hidden="true">{isLocked ? "🔒" : "🔓"}</span>
                        <span>{isLocked ? "Locked" : "Lock"}</span>
                      </button>
                      <button
                        type="button"
                        aria-pressed={isWished}
                        data-place-save={r.key}
                        onClick={() => toggleWishlist(r.key)}
                        className={`toy-press inline-flex min-h-9 items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-bold transition-colors ${
                          isWished
                            ? "border-[var(--neon-pink)]/75 bg-[var(--neon-pink)]/16 text-[#ffd6e7]"
                            : "border-white/20 bg-white/[0.04] text-[#cbd5e1] hover:border-[var(--neon-pink)]/60 hover:text-[var(--text-primary)]"
                        }`}
                      >
                        <span aria-hidden="true">{isWished ? "♥" : "♡"}</span>
                        <span>{isWished ? "Saved" : "Wishlist"}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => void copyOne(r)}
                        aria-label={`Copy ${r.title}`}
                        className="toy-press inline-flex min-h-9 items-center rounded-lg border border-white/20 bg-white/[0.04] px-2.5 py-1 text-xs font-semibold text-[#cbd5e1] hover:border-[var(--neon-cyan)]/60 hover:text-[var(--text-primary)] transition-colors"
                      >
                        {copiedKey === r.key ? "Copied ✓" : "Copy"}
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>

          {/* Action bar (3-column fixed grid -> 0 CLS) */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 mt-4">
            <button
              type="button"
              onClick={() => void exportPostcard(false)}
              disabled={cardBusy}
              data-toy-share-card={TOOL}
              className="toy-press inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl border border-[var(--neon-pink)]/60 bg-[var(--neon-pink)]/16 px-3 py-2 text-sm font-bold text-[#ffd6e7] hover:bg-[var(--neon-pink)]/25 disabled:opacity-50 transition-colors whitespace-nowrap"
            >
              <span aria-hidden="true">📮</span>
              <span>
                {cardBusy
                  ? "Rendering…"
                  : cardMsg || (wishlistNames.length > 0 ? `Save Postcard (${wishlistNames.length})` : "Save Postcard PNG")}
              </span>
            </button>
            <button
              type="button"
              onClick={() => void copyAll()}
              className="toy-press min-h-10 px-3 py-2 rounded-xl text-sm font-semibold border border-white/20 text-[#cbd5e1] hover:border-[var(--neon-cyan)]/60 hover:text-[var(--text-primary)] transition-colors whitespace-nowrap"
            >
              {flash === "copy" ? "Copied ✓" : "📋 Copy results"}
            </button>
            <button
              type="button"
              onClick={() => void copyShareLink()}
              className="toy-press min-h-10 px-3 py-2 rounded-xl text-sm font-semibold border border-white/20 text-[#cbd5e1] hover:border-[var(--neon-cyan)]/60 hover:text-[var(--text-primary)] transition-colors whitespace-nowrap"
            >
              {flash === "share" ? "Link copied ✓" : "🔗 Copy share link"}
            </button>
          </div>

          {/* Reserved Travel Itinerary Wishlist Tray (fixed height -> 0 CLS) */}
          <div
            className="mt-4 h-[120px] overflow-y-auto rounded-xl border border-white/15 bg-white/[0.025] p-3.5"
            style={{ contain: "layout paint" }}
            data-place-wishlist="true"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <p className="text-xs font-bold uppercase tracking-wider text-[#ffd6e7]">
                ♥ Trip Wishlist ({wishlistNames.length})
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={!wishlistNames.length}
                  data-copy-wishlist="true"
                  onClick={() => void copyWishlist()}
                  className="toy-press rounded-lg border border-white/20 px-2.5 py-1 text-xs font-semibold text-[#cbd5e1] hover:border-[var(--neon-pink)]/60 hover:text-[var(--text-primary)] disabled:opacity-45 disabled:cursor-not-allowed transition-colors"
                >
                  {flash === "wish" ? "Wishlist copied ✓" : "📋 Copy itinerary"}
                </button>
                <button
                  type="button"
                  disabled={!wishlistNames.length || cardBusy}
                  onClick={() => void exportPostcard(true)}
                  className="toy-press rounded-lg border border-white/20 px-2.5 py-1 text-xs font-semibold text-[#cbd5e1] hover:border-[var(--neon-cyan)]/60 hover:text-[var(--text-primary)] disabled:opacity-45 disabled:cursor-not-allowed transition-colors"
                >
                  📮 Export Postcard
                </button>
                <button
                  type="button"
                  disabled={!wishlistNames.length}
                  onClick={() => {
                    playToyClick();
                    saveWishlistNames([]);
                  }}
                  className="toy-press rounded-lg border border-white/20 px-2.5 py-1 text-xs font-semibold text-[#cbd5e1] hover:border-white/35 hover:text-[var(--text-primary)] disabled:opacity-45 disabled:cursor-not-allowed transition-colors"
                >
                  Clear
                </button>
              </div>
            </div>
            {wishlistNames.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {wishlistNames.map((name) => (
                  <span
                    key={name}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--neon-pink)]/50 bg-[var(--neon-pink)]/12 px-2.5 py-1 text-xs font-semibold text-[var(--text-primary)]"
                  >
                    <span>{name}</span>
                    <button
                      type="button"
                      aria-label={`Remove ${name} from trip wishlist`}
                      onClick={() => toggleWishlist(name)}
                      className="text-[#cbd5e1] hover:text-[var(--neon-cyan)] font-bold leading-none"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-xs text-[#b4bfd8]">
                Tap ♡ Wishlist on any destination to save your bucket-list itinerary locally and stamp a 1080×1350 Destination Postcard PNG.
              </p>
            )}
          </div>
        </div>

        {/* Filters */}
        <div className="order-3 mt-5 pt-5 border-t border-white/10">
          {placeFilters.map((group) => (
            <div key={group.id} className="mb-4 last:mb-0">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#b4bfd8] mb-2">
                {group.label}
              </p>
              <div className="flex flex-wrap gap-2">
                {group.multi && (
                  <button
                    type="button"
                    onClick={() => toggleFilter(group, "")}
                    className={chip((state[group.id] ?? []).length === 0)}
                  >
                    All
                  </button>
                )}
                {group.options.map((o) => {
                  const active = group.multi
                    ? (state[group.id] ?? []).includes(o.value)
                    : (state[group.id]?.[0] ?? group.options[0].value) === o.value;
                  return (
                    <button
                      key={o.value}
                      type="button"
                      onClick={() => toggleFilter(group, o.value)}
                      className={chip(active)}
                      aria-pressed={active}
                    >
                      {o.label}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      <ToyPlayNextBar
        from={PATH}
        toolType={TOOL}
        items={TOY_PLAY_NEXT[PATH]}
        heading="Play Next · Keep Exploring Worlds"
        locale="en"
      />
    </section>
  );
}
