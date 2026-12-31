"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { copyText } from "@/lib/clipboard";
import { track } from "@/lib/track";
import { newSeed } from "@/lib/randomGenerators";
import { decodeShareKeys, encodeShareKeys } from "@/lib/generators/shareKeys";
import { cityFilters, cityGenerator } from "@/lib/generators/cityNames";
import type { FilterGroup, FilterState, GeneratorResult } from "./GeneratorUI";
import ToySoundToggle from "@/components/toy/ToySoundToggle";
import ToyPlayNextBar from "@/components/toy/ToyPlayNextBar";
import { TOY_PLAY_NEXT } from "@/data/toyPlayNext";
import { launchToyConfetti, prefersReducedMotion } from "@/lib/toy/confetti";
import { playToyClick, playToyFlip, playToyTick, playToyWin } from "@/lib/toy/sfx";
import { exportToyCardBlob, renderCityNameCardBlob } from "@/lib/toy/shareCard";

const TOOL = "city_name_generator";
const PATH = "/city-name-generator";
const COUNTS = [1, 5, 10, 20] as const;
const DEFAULT_COUNT = 10;
const REEL_MS = 300;

const readSearch = () => window.location.search;
const emptySearch = () => "";
function subscribeSearch(callback: () => void) {
  window.addEventListener("popstate", callback);
  return () => window.removeEventListener("popstate", callback);
}

function readUrlState(search: string) {
  const params = new URLSearchParams(search);
  const state: FilterState = {};
  for (const g of cityFilters) {
    const allowed = new Set(g.options.map((o) => o.value));
    const raw = (params.get(g.id) ?? "").split(",").filter((v) => allowed.has(v));
    state[g.id] = g.multi ? raw : raw.slice(0, 1);
  }
  const n = Number(params.get("n"));
  const count = (COUNTS as readonly number[]).includes(n) ? n : DEFAULT_COUNT;
  const keys = decodeShareKeys(params.get("r") ?? "");
  return { state, count, keys };
}

export default function CityNameGenerator() {
  const search = useSyncExternalStore(subscribeSearch, readSearch, emptySearch);
  const restored = useMemo(() => readUrlState(search), [search]);
  const shared = useMemo(
    () =>
      restored.keys
        .map((key) => cityGenerator.resolve(key, restored.state))
        .filter((r): r is GeneratorResult => Boolean(r)),
    [restored],
  );

  // Deterministic SSR initial preview (seed 1) for instant utility & strict 0 CLS
  const preview = useMemo(() => {
    const empty = Object.fromEntries(cityFilters.map((g) => [g.id, [] as string[]]));
    return cityGenerator.generate(empty, 5, [], 1).results;
  }, []);

  const [stateDraft, setState] = useState<FilterState>();
  const [countDraft, setCount] = useState<number>();
  const [resultDraft, setResults] = useState<GeneratorResult[]>();
  const [usedDraft, setUsed] = useState<string[]>();
  const [lockedKeys, setLockedKeys] = useState<string[]>([]);
  const [shortlist, setShortlist] = useState<GeneratorResult[]>([]);
  const [rollingCards, setRollingCards] = useState<GeneratorResult[] | null>(null);
  const [rollNumber, setRollNumber] = useState(0);
  const [flipTick, setFlipTick] = useState(0);
  const [flash, setFlash] = useState<"" | "copy" | "share" | "shortlist">("");
  const [copiedKey, setCopiedKey] = useState("");
  const [cardBusy, setCardBusy] = useState(false);
  const [cardMsg, setCardMsg] = useState("");
  const rafRef = useRef<number>(0);

  const state = stateDraft ?? restored.state;
  const count = countDraft ?? restored.count;
  const results = resultDraft ?? shared;
  const used = useMemo(() => usedDraft ?? shared.map(({ key }) => key), [usedDraft, shared]);
  const size = useMemo(() => cityGenerator.poolSize(state), [state]);

  const cancelReel = useCallback(() => {
    if (rafRef.current) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }
  }, []);

  useEffect(() => cancelReel, [cancelReel]);

  const writeUrl = useCallback((nextState: FilterState, nextCount: number, nextResults: GeneratorResult[]) => {
    const params = new URLSearchParams();
    for (const g of cityFilters) if (nextState[g.id]?.length) params.set(g.id, nextState[g.id].join(","));
    if (nextCount !== DEFAULT_COUNT) params.set("n", String(nextCount));
    if (nextResults.length) params.set("r", encodeShareKeys(nextResults.map((r) => r.key)));
    const qs = params.toString();
    window.history.replaceState(null, "", `${window.location.pathname}${qs ? `?${qs}` : ""}`);
  }, []);

  const flashFor = (what: "copy" | "share" | "shortlist") => {
    setFlash(what);
    window.setTimeout(() => setFlash(""), 1600);
  };

  const shortlistKeys = useMemo(() => new Set(shortlist.map((x) => x.key)), [shortlist]);
  const lockedSet = useMemo(() => new Set(lockedKeys), [lockedKeys]);

  const run = useCallback(() => {
    if (size === 0) return;
    cancelReel();
    playToyClick();
    setCardMsg("");
    track("generate_start", { tool_type: TOOL, requested_count: count, locale: "en" });

    // Preserve locked cities in their exact slots
    const sourceList = results.length ? results : preview;
    const pinnedBySlot = new Map<number, GeneratorResult>();
    sourceList.forEach((item, idx) => {
      if (idx < count && lockedSet.has(item.key)) pinnedBySlot.set(idx, item);
    });
    const pinnedKeys = [...pinnedBySlot.values()].map((r) => r.key);
    const need = Math.max(0, count - pinnedBySlot.size);
    const out =
      need > 0
        ? cityGenerator.generate(state, need, [...used, ...pinnedKeys], newSeed())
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
      playToyFlip();
      playToyWin();
      launchToyConfetti({
        originX: 0.5,
        originY: 0.34,
        count: 38,
        colors: ["#f2d388", "#00e5ff", "#b14eff", "#ff2d78"],
      });
      track("generate_success", {
        tool_type: TOOL,
        result_count: nextResults.length,
        result_source: "editorial_pool",
        locale: "en",
      });
      track("tool_use", { tool_type: TOOL, action: "generate", locale: "en" });
      track("toy_play_complete", {
        tool_type: TOOL,
        action: "city_atlas_roll",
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
          const decoy = cityGenerator.generate(state, sampleCount, pinnedKeys, newSeed()).results;
          const previewDecoy: GeneratorResult[] = [];
          const q = [...decoy];
          for (let i = 0; i < sampleCount; i++) {
            const p = pinnedBySlot.get(i);
            if (p) previewDecoy.push(p);
            else if (q.length) previewDecoy.push(q.shift()!);
          }
          setRollingCards(previewDecoy);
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
    // Ensure preview becomes active results when locking directly from first paint
    if (!results.length) {
      setResults(preview);
      setRollNumber((n) => Math.max(1, n));
    }
    setLockedKeys((prev) => (prev.includes(item.key) ? prev.filter((k) => k !== item.key) : [...prev, item.key]));
  };

  const rerollSingle = (idx: number) => {
    if (size <= 1) return;
    const base = results.length ? [...results] : [...preview];
    const target = base[idx];
    if (!target || lockedSet.has(target.key)) return;
    playToyFlip();
    const out = cityGenerator.generate(state, 1, base.map((r) => r.key), newSeed());
    if (!out.results[0]) return;
    base[idx] = out.results[0];
    setResults(base);
    setRollNumber((n) => Math.max(1, n));
    setFlipTick((t) => t + 1);
    writeUrl(state, count, base);
  };

  const toggleShortlist = (item: GeneratorResult) => {
    playToyClick();
    setShortlist((prev) => {
      if (prev.some((x) => x.key === item.key)) {
        return prev.filter((x) => x.key !== item.key);
      }
      return [item, ...prev].slice(0, 20);
    });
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

  const copyShortlist = async () => {
    if (!shortlist.length) return;
    playToyClick();
    if (await copyText(formatEntries(shortlist))) {
      flashFor("shortlist");
      track("copy_result", { tool_type: TOOL, content_source: "shortlist", locale: "en" });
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

  const activeFilterSummary = useMemo(() => {
    const picked: string[] = [];
    for (const g of cityFilters) {
      for (const v of state[g.id] ?? []) {
        const opt = g.options.find((o) => o.value === v);
        if (opt) picked.push(opt.label.replace(/^[^\w]+/, "").trim());
      }
    }
    return picked.length ? picked.slice(0, 3).join(" · ") : undefined;
  }, [state]);

  const exportCard = async (forceShortlist = false) => {
    if (cardBusy) return;
    const useShortlist = forceShortlist ? shortlist.length > 0 : shortlist.length > 0;
    const live = results.length ? results : preview;
    const orderedLive = [
      ...live.filter((r) => lockedSet.has(r.key)),
      ...live.filter((r) => !lockedSet.has(r.key)),
    ];
    const targetList = useShortlist ? shortlist : orderedLive;
    if (!targetList.length) return;

    playToyClick();
    setCardBusy(true);
    try {
      const blob = await renderCityNameCardBlob({
        entries: targetList.slice(0, 5).map((r) => ({
          title: r.title,
          subtitle: r.subtitle,
          detail: r.detail,
          locked: lockedSet.has(r.key),
          saved: shortlistKeys.has(r.key),
        })),
        isShortlist: useShortlist,
        filterLabel: activeFilterSummary,
        rollNumber: Math.max(1, rollNumber),
      });
      const leadSlug =
        targetList[0].title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "city-atlas";
      const res = await exportToyCardBlob(
        blob,
        `${leadSlug}-city-atlas-1080x1350.png`,
        `${targetList[0].title} — worldbuilding city card`,
      );
      if (res.status === "native" || res.status === "downloaded" || res.status === "copied_and_downloaded") {
        setCardMsg("1080×1350 PNG saved ✓");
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
  const lockedCount = displayList.filter((r) => lockedSet.has(r.key)).length;

  return (
    <section id="tool" className="max-w-4xl mx-auto px-4 sm:px-6 scroll-mt-20" data-city-name-studio="true">
      <div className="glass-card p-5 sm:p-8 flex flex-col">
        {/* Top bar: Worldbuilding Atlas badge + default-muted SFX toggle */}
        <div className="order-1">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#f2d388]/40 bg-[#f2d388]/10 px-3 py-1 text-xs font-bold tracking-wide text-[#f8ecd0]">
              <span aria-hidden="true">🏰</span>
              <span>Worldbuilding Atlas Studio</span>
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
              data-city-generate="true"
              className="btn-generate toy-press disabled:opacity-40 whitespace-nowrap !px-6 sm:!px-10"
            >
              <span aria-hidden="true">🎲</span> {results.length ? "Generate again" : "Generate"}
            </button>
          </div>
          <p className="text-xs text-[#b4bfd8] text-center mt-2.5">
            {size === 0
              ? "Nothing matches these filters — clear one to see results."
              : `${size.toLocaleString("en-US")} possible cities · lock favorites to keep them while re-rolling`}
          </p>
        </div>

        {/* Fixed-height Results Stage (0 CLS on 1280px & 390px) */}
        <div aria-live="polite" className="order-2 mt-5" data-generator-results="true">
          <div className="flex items-center justify-between gap-2 mb-2 h-[22px] overflow-hidden">
            <p className="text-xs font-bold uppercase tracking-wider text-[#b4bfd8] truncate">
              {isPreviewOnly
                ? "Sample settlements · press Generate or lock any city"
                : isRolling
                  ? "Charting new settlements…"
                  : `Charter #${Math.max(1, rollNumber)} · ${results.length} ${results.length === 1 ? "city" : "cities"}${lockedCount ? ` · ${lockedCount} locked` : ""}`}
            </p>
            <p className="hidden sm:block text-xs text-[#b4bfd8] shrink-0">
              Lock pins on re-roll · Save builds your Atlas Card
            </p>
          </div>

          <ul
            key={isRolling ? "rolling" : `charter-${flipTick}-${isPreviewOnly ? "preview" : "live"}`}
            className={`divide-y divide-white/10 rounded-2xl border ${
              isPreviewOnly ? "border-white/15 bg-white/[0.02]" : "border-[var(--neon-cyan)]/35 bg-black/35"
            } h-[412px] sm:h-[444px] overflow-y-auto ${isRolling ? "opacity-75" : ""}`}
            style={{ contain: "layout paint" }}
          >
            {displayList.map((r, idx) => {
              const isLocked = lockedSet.has(r.key);
              const isSaved = shortlistKeys.has(r.key);
              return (
                <li
                  key={`${r.key}-${idx}`}
                  className={`px-4 sm:px-5 py-3.5 transition-colors hover:bg-white/[0.03] ${
                    !isPreviewOnly && !isRolling && !isLocked ? "toy-card-flip" : ""
                  } ${isLocked ? "bg-[rgba(255,226,52,0.05)]" : ""}`}
                  style={
                    !isPreviewOnly && !isRolling && !isLocked
                      ? { animationDelay: `${Math.min(idx * 26, 200)}ms` }
                      : undefined
                  }
                >
                  <div className="flex flex-wrap items-start justify-between gap-2.5">
                    <div className="min-w-0 flex-1">
                      <p
                        className="text-lg sm:text-xl font-bold text-[var(--text-primary)] leading-snug break-words"
                        style={{ fontFamily: "var(--font-display)" }}
                      >
                        {r.title}
                        {r.subtitle && (
                          <span className="text-xs font-semibold text-[var(--neon-cyan)] ml-2 align-middle">
                            {r.subtitle}
                          </span>
                        )}
                      </p>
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
                        data-city-lock={r.key}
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
                      {!isLocked && (
                        <button
                          type="button"
                          onClick={() => rerollSingle(idx)}
                          aria-label={`Re-roll ${r.title}`}
                          title="Re-roll just this city"
                          className="toy-press inline-flex min-h-9 items-center rounded-lg border border-white/20 bg-white/[0.04] px-2.5 py-1 text-xs font-bold text-[#cbd5e1] hover:border-[var(--neon-cyan)]/60 hover:text-[var(--text-primary)] transition-colors"
                        >
                          ↻
                        </button>
                      )}
                      <button
                        type="button"
                        aria-pressed={isSaved}
                        data-shortlist-toggle={r.key}
                        onClick={() => toggleShortlist(r)}
                        className={`toy-press inline-flex min-h-9 items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-bold transition-colors ${
                          isSaved
                            ? "border-[var(--neon-yellow)]/75 bg-[var(--neon-yellow)]/15 text-[var(--neon-yellow)]"
                            : "border-white/20 bg-white/[0.04] text-[#cbd5e1] hover:border-[var(--neon-yellow)]/60 hover:text-[var(--text-primary)]"
                        }`}
                      >
                        <span aria-hidden="true">{isSaved ? "★" : "☆"}</span>
                        <span>{isSaved ? "Saved" : "Save"}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => copyOne(r)}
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

          {/* Action bar (fixed grid -> 0 CLS) */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 mt-4">
            <button
              type="button"
              onClick={() => void exportCard(false)}
              disabled={cardBusy}
              data-toy-share-card={TOOL}
              className="toy-press inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl border border-[#f2d388]/60 bg-[#f2d388]/15 px-3 py-2 text-sm font-bold text-[#f8ecd0] hover:bg-[#f2d388]/25 disabled:opacity-50 transition-colors whitespace-nowrap"
            >
              <span aria-hidden="true">🗺️</span>
              <span>
                {cardBusy
                  ? "Rendering…"
                  : cardMsg || (shortlist.length > 0 ? `Save Atlas PNG (${shortlist.length})` : "Save City Card PNG")}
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

          {/* Reserved Saved Atlas Shortlist tray (fixed height -> 0 CLS) */}
          <div
            className="mt-4 h-[116px] overflow-y-auto rounded-xl border border-white/15 bg-white/[0.025] p-3.5"
            style={{ contain: "layout paint" }}
            data-city-shortlist="true"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <p className="text-xs font-bold uppercase tracking-wider text-[var(--neon-yellow)]">
                ★ Saved City Atlas ({shortlist.length})
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={!shortlist.length}
                  data-copy-shortlist="true"
                  onClick={() => void copyShortlist()}
                  className="toy-press rounded-lg border border-white/20 px-2.5 py-1 text-xs font-semibold text-[#cbd5e1] hover:border-[var(--neon-yellow)]/60 hover:text-[var(--text-primary)] disabled:opacity-45 disabled:cursor-not-allowed transition-colors"
                >
                  {flash === "shortlist" ? "Atlas copied ✓" : "📋 Copy saved"}
                </button>
                <button
                  type="button"
                  disabled={!shortlist.length || cardBusy}
                  onClick={() => void exportCard(true)}
                  className="toy-press rounded-lg border border-white/20 px-2.5 py-1 text-xs font-semibold text-[#cbd5e1] hover:border-[#f2d388]/60 hover:text-[var(--text-primary)] disabled:opacity-45 disabled:cursor-not-allowed transition-colors"
                >
                  🗺️ Export PNG
                </button>
                <button
                  type="button"
                  disabled={!shortlist.length}
                  onClick={() => {
                    playToyClick();
                    setShortlist([]);
                  }}
                  className="toy-press rounded-lg border border-white/20 px-2.5 py-1 text-xs font-semibold text-[#cbd5e1] hover:border-white/35 hover:text-[var(--text-primary)] disabled:opacity-45 disabled:cursor-not-allowed transition-colors"
                >
                  Clear
                </button>
              </div>
            </div>
            {shortlist.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {shortlist.map((item) => (
                  <span
                    key={item.key}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--neon-yellow)]/50 bg-[var(--neon-yellow)]/12 px-2.5 py-1 text-xs font-semibold text-[var(--text-primary)]"
                  >
                    <span>{item.title}</span>
                    <button
                      type="button"
                      aria-label={`Remove ${item.title} from saved cities`}
                      onClick={() => toggleShortlist(item)}
                      className="text-[#cbd5e1] hover:text-[var(--neon-pink)] font-bold leading-none"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-xs text-[#b4bfd8]">
                Lock settlements to keep them across rolls, or tap ☆ Save to collect a kingdom roster and export a 1080×1350 Worldbuilding City Card PNG.
              </p>
            )}
          </div>
        </div>

        {/* Filters */}
        <div className="order-3 mt-5 pt-5 border-t border-white/10">
          {cityFilters.map((group) => (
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
        heading="Play Next · Expand Your World Map"
        locale="en"
      />
    </section>
  );
}
