"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import GeneratorUI, {
  GENERATOR_STRINGS_EN,
  GENERATOR_STRINGS_ES,
  type FilterGroup,
  type FilterState,
} from "./GeneratorUI";
import { wordFilters, wordGenerator } from "@/lib/generators/words";
import { copyText } from "@/lib/clipboard";
import { track } from "@/lib/track";
import { newSeed } from "@/lib/randomGenerators";
import { decodeShareKeys, encodeShareKeys } from "@/lib/generators/shareKeys";
import type { GeneratorResult } from "@/lib/generators/types";
import ToySoundToggle from "@/components/toy/ToySoundToggle";
import ToyPlayNextBar from "@/components/toy/ToyPlayNextBar";
import { TOY_PLAY_NEXT } from "@/data/toyPlayNext";
import { launchToyConfetti, prefersReducedMotion } from "@/lib/toy/confetti";
import { playToyClick, playToyFlip, playToyTick, playToyWin } from "@/lib/toy/sfx";
import { exportToyCardBlob, renderRandomWordCardBlob } from "@/lib/toy/shareCard";

const REEL_MS = 280;
const EN_COUNTS = [1, 3, 5, 10, 20, 50];
const EN_DEFAULT_COUNT = 5;

const WORD_PRESETS: readonly {
  id: string;
  label: string;
  modeTitle: string;
  count: number;
  filters: FilterState;
}[] = [
  {
    id: "pictionary",
    label: "🎨 Pictionary (3)",
    modeTitle: "Pictionary Drawable Deck",
    count: 3,
    filters: { use: ["draw"], level: ["easy", "medium"] },
  },
  {
    id: "story-spark",
    label: "✍️ 3-Word Story",
    modeTitle: "3-Word Story Prompt",
    count: 3,
    filters: {},
  },
  {
    id: "vocab",
    label: "📚 Vocab Spark (5)",
    modeTitle: "Advanced Vocabulary Deck",
    count: 5,
    filters: { level: ["hard"] },
  },
  {
    id: "party",
    label: "🎉 Party Deck (10)",
    modeTitle: "Party Word Deck",
    count: 10,
    filters: {},
  },
];

const readSearch = () => window.location.search;
const emptySearch = () => "";
function subscribeSearch(callback: () => void) {
  window.addEventListener("popstate", callback);
  return () => window.removeEventListener("popstate", callback);
}

function readWordUrlState(search: string, filters: FilterGroup[]) {
  const params = new URLSearchParams(search);
  const state: FilterState = {};
  for (const g of filters) {
    const allowed = new Set(g.options.map((o) => o.value));
    const raw = (params.get(g.id) ?? "").split(",").filter((v) => allowed.has(v));
    state[g.id] = g.multi ? raw : raw.slice(0, 1);
  }
  const n = Number(params.get("n"));
  const count = EN_COUNTS.includes(n) ? n : EN_DEFAULT_COUNT;
  const keys = decodeShareKeys(params.get("r") ?? "");
  return { state, count, keys };
}

function WordDeckStudioEn() {
  const gen = useMemo(() => wordGenerator("en"), []);
  const filters = useMemo(() => wordFilters("en"), []);
  const search = useSyncExternalStore(subscribeSearch, readSearch, emptySearch);
  const restored = useMemo(() => readWordUrlState(search, filters), [search, filters]);
  const shared = useMemo(
    () => restored.keys.map((key) => gen.resolve(key, restored.state)).filter((r): r is GeneratorResult => !!r),
    [restored, gen],
  );

  const [stateDraft, setState] = useState<FilterState>();
  const [countDraft, setCount] = useState<number>();
  const [resultDraft, setResults] = useState<GeneratorResult[]>();
  const [usedDraft, setUsed] = useState<string[]>();
  const [rollingWords, setRollingWords] = useState<GeneratorResult[] | null>(null);
  const [rollNumber, setRollNumber] = useState<number>(0);
  const [activePreset, setActivePreset] = useState<string>("");
  const [pinned, setPinned] = useState<GeneratorResult[]>([]);
  const [copiedKey, setCopiedKey] = useState<string>("");
  const [flash, setFlash] = useState<string>("");
  const [cardBusy, setCardBusy] = useState<boolean>(false);
  const [cardMsg, setCardMsg] = useState<string>("");
  const rafRef = useRef<number>(0);

  const state = stateDraft ?? restored.state;
  const count = countDraft ?? restored.count;
  const results = resultDraft ?? shared;
  const used = useMemo(() => usedDraft ?? shared.map(({ key }) => key), [usedDraft, shared]);
  const size = useMemo(() => gen.poolSize(state), [gen, state]);

  const cancelReel = useCallback(() => {
    if (rafRef.current) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }
  }, []);

  useEffect(() => cancelReel, [cancelReel]);

  const writeUrl = useCallback(
    (nextState: FilterState, nextCount: number, nextResults: GeneratorResult[]) => {
      const params = new URLSearchParams();
      for (const g of filters) if (nextState[g.id]?.length) params.set(g.id, nextState[g.id].join(","));
      if (nextCount !== EN_DEFAULT_COUNT) params.set("n", String(nextCount));
      if (nextResults.length) params.set("r", encodeShareKeys(nextResults.map((r) => r.key)));
      const qs = params.toString();
      window.history.replaceState(null, "", `${window.location.pathname}${qs ? `?${qs}` : ""}`);
    },
    [filters],
  );

  // Deterministic SSR preview so first paint is rich and 0 CLS
  const preview = useMemo(() => {
    const empty = Object.fromEntries(filters.map((g) => [g.id, [] as string[]]));
    return gen.generate(empty, 5, [], 1).results;
  }, [filters, gen]);

  const flashFor = (what: string) => {
    setFlash(what);
    window.setTimeout(() => setFlash(""), 1600);
  };

  const animateShuffle = useCallback(
    (st: FilterState, targetCount: number) => {
      cancelReel();
      if (prefersReducedMotion() || typeof window === "undefined") {
        setRollingWords(null);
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
            const decoy = gen.generate(st, sampleCount, [], newSeed()).results;
            setRollingWords(decoy);
            playToyTick(raw);
          }
          rafRef.current = window.requestAnimationFrame(step);
        } else {
          rafRef.current = 0;
          setRollingWords(null);
          playToyWin();
          launchToyConfetti({
            originX: 0.5,
            originY: 0.34,
            count: 38,
            colors: ["#ffe234", "#00e5ff", "#ff2d78", "#34d399", "#b14eff"],
          });
        }
      };

      rafRef.current = window.requestAnimationFrame(step);
    },
    [cancelReel, gen],
  );

  const runWith = useCallback(
    (st: FilterState, n: number, prevUsed: string[]) => {
      if (gen.poolSize(st) === 0) return;
      playToyClick();
      setCardMsg("");
      track("generate_start", { tool_type: "random_word_generator", requested_count: n, locale: "en" });
      const out = gen.generate(st, n, prevUsed, newSeed());
      setResults(out.results);
      setUsed(out.used);
      setRollNumber((r) => r + 1);
      writeUrl(st, n, out.results);
      animateShuffle(st, out.results.length);
      track("generate_success", {
        tool_type: "random_word_generator",
        result_count: out.results.length,
        result_source: "editorial_pool",
        locale: "en",
      });
      track("toy_play_complete", { tool_type: "random_word_generator", action: "generate", locale: "en" });
    },
    [gen, writeUrl, animateShuffle],
  );

  const run = useCallback(() => runWith(state, count, used), [runWith, state, count, used]);

  const applyPreset = (presetId: string) => {
    const preset = WORD_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    const nextState = Object.fromEntries(filters.map((g) => [g.id, preset.filters[g.id] ?? []]));
    setActivePreset(preset.id);
    setState(nextState);
    setCount(preset.count);
    setUsed([]);
    runWith(nextState, preset.count, []);
  };

  const toggleFilter = useCallback(
    (group: FilterGroup, value: string) => {
      playToyClick();
      setActivePreset("");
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
      setState(next);
      writeUrl(next, count, []);
      setUsed([]);
      setResults([]);
      track("filter_select", {
        tool_type: "random_word_generator",
        filter_name: group.id,
        filter_value: value || "all",
        locale: "en",
      });
    },
    [state, count, writeUrl],
  );

  const pinnedKeys = useMemo(() => new Set(pinned.map((x) => x.key)), [pinned]);

  const togglePin = (item: GeneratorResult) => {
    playToyClick();
    setPinned((prev) => {
      if (prev.some((x) => x.key === item.key)) {
        return prev.filter((x) => x.key !== item.key);
      }
      return [item, ...prev].slice(0, 24);
    });
  };

  const copyOne = async (item: GeneratorResult) => {
    playToyClick();
    if (await copyText(item.title)) {
      setCopiedKey(item.key);
      window.setTimeout(() => setCopiedKey((cur) => (cur === item.key ? "" : cur)), 1400);
      track("copy_result", { tool_type: "random_word_generator", content_source: "single_tile", locale: "en" });
    }
  };

  const copyAllWords = async () => {
    const source = results.length ? results : preview;
    if (!source.length) return;
    playToyClick();
    if (await copyText(source.map((r) => r.title).join("\n"))) {
      flashFor("copy");
      track("copy_result", { tool_type: "random_word_generator", locale: "en" });
    }
  };

  const copyPinnedWords = async () => {
    if (!pinned.length) return;
    playToyClick();
    if (await copyText(pinned.map((r) => r.title).join("\n"))) {
      flashFor("pinned");
      track("copy_result", { tool_type: "random_word_generator", content_source: "shortlist", locale: "en" });
    }
  };

  const copyShareLink = async () => {
    playToyClick();
    if (await copyText(window.location.href)) {
      flashFor("share");
      track("share_click", { tool_type: "random_word_generator", locale: "en" });
    }
  };

  const exportCard = async (forcePinned = false) => {
    if (cardBusy) return;
    const usePinned = forcePinned && pinned.length > 0;
    const targetList = usePinned ? pinned : results.length ? results : preview;
    if (!targetList.length) return;

    playToyClick();
    setCardBusy(true);
    try {
      const presetObj = WORD_PRESETS.find((p) => p.id === activePreset);
      const blob = await renderRandomWordCardBlob({
        words: targetList.map((r) => ({ word: r.title, subtitle: r.subtitle })),
        modeLabel: usePinned ? "Pinned Word Deck" : presetObj?.modeTitle,
        isShortlist: usePinned,
        rollNumber: Math.max(1, rollNumber),
      });
      const leadSlug = targetList[0].title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "words";
      const res = await exportToyCardBlob(
        blob,
        `${leadSlug}-word-deck-1080x1350.png`,
        `${targetList.slice(0, 3).map((r) => r.title).join(" · ")} — word deck`,
      );
      if (res.status === "native" || res.status === "downloaded" || res.status === "copied_and_downloaded") {
        setCardMsg("PNG saved ✓");
        window.setTimeout(() => setCardMsg(""), 2400);
        track("toy_share_card", { tool_type: "random_word_generator", share_method: res.status, locale: "en" });
      }
    } finally {
      setCardBusy(false);
    }
  };

  const chip = (active: boolean) =>
    `toy-press text-sm px-3 py-1.5 rounded-lg border transition-colors cursor-pointer ${
      active
        ? "border-[var(--neon-cyan)] text-[var(--neon-cyan)] bg-[rgba(0,229,255,0.12)] font-semibold"
        : "border-white/15 text-[#c7d0e6] hover:border-[var(--neon-cyan)]/50 hover:text-white"
    }`;

  const shown = rollingWords ?? results;
  const isRolling = rollingWords !== null;
  const displayList = shown.length > 0 ? shown : preview;
  const isPreviewOnly = shown.length === 0;

  return (
    <section id="tool" className="max-w-4xl mx-auto px-4 sm:px-6 scroll-mt-20" data-word-studio="true">
      <div className="glass-card p-5 sm:p-8 flex flex-col">
        {/* Top bar: Badge + Default-Muted SFX toggle */}
        <div className="order-1">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.05] px-3 py-1 text-xs font-bold tracking-wide text-[var(--text-primary)]">
              <span aria-hidden="true">🎲</span>
              <span>Word Deck Studio · Instant Non-Repeating Tiles</span>
            </span>
            <ToySoundToggle toolType="random_word_generator" locale="en" />
          </div>

          {/* Quick-mode tactile preset pills */}
          <div className="flex flex-wrap items-center justify-center gap-2 mb-4" role="group" aria-label="Quick word presets">
            {WORD_PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                data-word-preset={p.id}
                onClick={() => applyPreset(p.id)}
                className={`toy-press rounded-full border px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                  activePreset === p.id
                    ? "border-[var(--neon-yellow)] bg-[var(--neon-yellow)]/15 text-[var(--neon-yellow)]"
                    : "border-white/15 bg-white/[0.03] text-[#c7d0e6] hover:border-[var(--neon-cyan)]/50 hover:text-white"
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          <div className="flex items-center justify-center gap-2.5">
            <label className="flex items-center gap-1.5 text-sm text-[#c7d0e6] shrink-0">
              <span>{GENERATOR_STRINGS_EN.howMany}</span>
              <select
                value={count}
                onChange={(e) => {
                  playToyClick();
                  const next = Number(e.target.value);
                  setCount(next);
                  writeUrl(state, next, results);
                }}
                className="bg-[var(--bg-secondary)] border border-white/15 rounded-lg px-2 py-1.5 text-[var(--text-primary)]"
              >
                {EN_COUNTS.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </label>
            <button
              type="button"
              onClick={run}
              disabled={size === 0}
              className="btn-generate toy-press disabled:opacity-40 whitespace-nowrap !px-6 sm:!px-10"
            >
              <span aria-hidden="true">🎲</span> {results.length ? GENERATOR_STRINGS_EN.again : GENERATOR_STRINGS_EN.generate}
            </button>
          </div>
          <p className="text-xs text-[#b4bfd8] text-center mt-2.5">
            {size === 0 ? GENERATOR_STRINGS_EN.noMatch : GENERATOR_STRINGS_EN.poolSize(size)}
          </p>
        </div>

        {/* Fixed-height Word Tile Deck (strict 0 CLS) */}
        <div aria-live="polite" className="order-2 mt-5" data-generator-results>
          <div className="flex items-center justify-between gap-2 mb-2 h-[22px] overflow-hidden">
            <p className="text-xs font-bold uppercase tracking-wider text-[#b4bfd8] truncate">
              {isPreviewOnly
                ? "Sample deck · press Generate or pick a preset"
                : isRolling
                  ? "Shuffling word tiles…"
                  : `Draw #${Math.max(1, rollNumber)} · ${results.length} ${results.length === 1 ? "word" : "words"}`}
            </p>
            <p className="hidden sm:block text-xs text-[#b4bfd8] shrink-0">
              Tap any tile to copy · ★ Pin favorites
            </p>
          </div>

          <ul
            key={isRolling ? "word-rolling" : `word-roll-${rollNumber}-${isPreviewOnly ? "preview" : "live"}`}
            className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 content-start rounded-2xl border p-3.5 ${
              isPreviewOnly ? "border-white/10 bg-white/[0.02]" : "border-[var(--neon-cyan)]/35 bg-black/35"
            } h-[340px] sm:h-[360px] overflow-y-auto ${isRolling ? "opacity-75" : ""}`}
            style={{ contain: "layout paint" }}
          >
            {displayList.map((r, idx) => {
              const isPinned = pinnedKeys.has(r.key);
              const isCopied = copiedKey === r.key;
              return (
                <li
                  key={`${r.key}-${idx}`}
                  data-word-tile={r.key}
                  style={
                    !isPreviewOnly && !isRolling
                      ? { animationDelay: `${Math.min(idx * 24, 200)}ms` }
                      : undefined
                  }
                  className={`flex flex-col justify-between gap-2 rounded-xl border p-3.5 transition-colors ${
                    !isPreviewOnly && !isRolling ? "toy-card-flip" : ""
                  } ${
                    isCopied
                      ? "border-emerald-400/70 bg-emerald-950/35"
                      : "border-white/12 bg-[var(--bg-secondary)]/90 hover:border-[var(--neon-cyan)]/45"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => copyOne(r)}
                    className="text-left group cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--neon-cyan)] rounded"
                  >
                    <span
                      className="block text-xl font-extrabold text-[var(--text-primary)] group-hover:text-[var(--neon-cyan)] break-words"
                      style={{ fontFamily: "var(--font-display)" }}
                    >
                      {r.title}
                    </span>
                    {r.subtitle && (
                      <span className="mt-0.5 block text-xs font-semibold text-[#b4bfd8]">
                        {r.subtitle}
                      </span>
                    )}
                  </button>

                  <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-white/10">
                    <button
                      type="button"
                      onClick={() => copyOne(r)}
                      aria-label={`Copy ${r.title}`}
                      className="toy-press text-xs font-bold text-[#7ef2ff] hover:underline cursor-pointer"
                    >
                      {isCopied ? "✓ Copied" : "Copy"}
                    </button>
                    <button
                      type="button"
                      aria-pressed={isPinned}
                      data-word-pin={r.key}
                      onClick={() => togglePin(r)}
                      className={`toy-press rounded-md border px-2 py-0.5 text-xs font-bold transition-colors cursor-pointer ${
                        isPinned
                          ? "border-[var(--neon-yellow)]/70 bg-[var(--neon-yellow)]/15 text-[var(--neon-yellow)]"
                          : "border-white/15 text-[#c7d0e6] hover:border-[var(--neon-yellow)]/50 hover:text-white"
                      }`}
                    >
                      {isPinned ? "★ Pinned" : "☆ Pin"}
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>

          {/* Action bar (3-column grid -> 0 CLS) */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 mt-4">
            <button
              type="button"
              onClick={() => exportCard(false)}
              disabled={cardBusy}
              data-toy-share-card="random_word_generator"
              className="toy-press inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl border border-[var(--neon-pink)]/55 bg-[var(--neon-pink)]/15 px-3 py-2 text-sm font-bold text-[#ffd6e7] hover:bg-[var(--neon-pink)]/25 disabled:opacity-50 transition-colors whitespace-nowrap cursor-pointer"
            >
              <span aria-hidden="true">📸</span>
              <span>{cardBusy ? "Rendering…" : cardMsg || "Save PNG Deck"}</span>
            </button>
            <button
              type="button"
              onClick={copyAllWords}
              className="toy-press min-h-10 px-3 py-2 rounded-xl text-sm font-semibold border border-white/15 text-[#d4dcf0] hover:border-[var(--neon-cyan)]/60 hover:text-white transition-colors whitespace-nowrap cursor-pointer"
            >
              {flash === "copy" ? GENERATOR_STRINGS_EN.copied : `📋 ${GENERATOR_STRINGS_EN.copy}`}
            </button>
            <button
              type="button"
              onClick={copyShareLink}
              className="toy-press min-h-10 px-3 py-2 rounded-xl text-sm font-semibold border border-white/15 text-[#d4dcf0] hover:border-[var(--neon-cyan)]/60 hover:text-white transition-colors whitespace-nowrap cursor-pointer"
            >
              {flash === "share" ? GENERATOR_STRINGS_EN.shared : `🔗 ${GENERATOR_STRINGS_EN.share}`}
            </button>
          </div>

          {/* Reserved-height Pinned Words tray (0 CLS) */}
          <div
            className="mt-4 h-[112px] overflow-y-auto rounded-xl border border-white/15 bg-white/[0.025] p-3.5"
            style={{ contain: "layout paint" }}
            data-word-shortlist="true"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <p className="text-xs font-bold uppercase tracking-wider text-[var(--neon-yellow)]">
                ★ Pinned Words ({pinned.length})
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={!pinned.length}
                  onClick={copyPinnedWords}
                  className="toy-press rounded-lg border border-white/15 px-2.5 py-1 text-xs font-semibold text-[#c7d0e6] hover:border-[var(--neon-yellow)]/60 hover:text-white disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                >
                  {flash === "pinned" ? "Pinned copied ✓" : "📋 Copy pinned"}
                </button>
                <button
                  type="button"
                  disabled={!pinned.length || cardBusy}
                  onClick={() => exportCard(true)}
                  className="toy-press rounded-lg border border-white/15 px-2.5 py-1 text-xs font-semibold text-[#c7d0e6] hover:border-[var(--neon-pink)]/60 hover:text-white disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                >
                  📸 Export PNG
                </button>
                <button
                  type="button"
                  disabled={!pinned.length}
                  onClick={() => {
                    playToyClick();
                    setPinned([]);
                  }}
                  className="toy-press rounded-lg border border-white/15 px-2.5 py-1 text-xs font-semibold text-[#c7d0e6] hover:border-white/30 hover:text-white disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                >
                  Clear
                </button>
              </div>
            </div>
            {pinned.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {pinned.map((item) => (
                  <span
                    key={item.key}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--neon-yellow)]/45 bg-[var(--neon-yellow)]/12 px-2.5 py-1 text-xs font-semibold text-[var(--text-primary)]"
                  >
                    <span>{item.title}</span>
                    <button
                      type="button"
                      aria-label={`Unpin ${item.title}`}
                      onClick={() => togglePin(item)}
                      className="text-[#c7d0e6] hover:text-[var(--neon-pink)] font-bold leading-none cursor-pointer"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-xs text-[#b4bfd8]">
                Pin words across rolls to build a custom story prompt, spelling quiz, or Pictionary list — then copy or export a 1080×1350 PNG deck.
              </p>
            )}
          </div>
        </div>

        {/* Filters */}
        <div className="order-3 mt-5 pt-5 border-t border-white/10">
          {filters.map((group) => (
            <div key={group.id} className="mb-4 last:mb-0">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#b4bfd8] mb-2">
                {group.label}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {group.multi && (
                  <button
                    type="button"
                    onClick={() => toggleFilter(group, "")}
                    className={chip((state[group.id] ?? []).length === 0)}
                  >
                    {GENERATOR_STRINGS_EN.all}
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
        from="/random-word-generator"
        toolType="random_word_generator"
        items={TOY_PLAY_NEXT["/random-word-generator"]}
        heading="Play Next · More Word & Party Game Toys"
        locale="en"
      />
    </section>
  );
}

export default function WordGenerator({ locale = "en" }: { locale?: "en" | "es" }) {
  const gen = useMemo(() => wordGenerator(locale), [locale]);
  const filters = useMemo(() => wordFilters(locale), [locale]);

  if (locale === "en") {
    return <WordDeckStudioEn />;
  }

  return (
    <GeneratorUI
      toolType="random_word_generator"
      locale={locale}
      strings={GENERATOR_STRINGS_ES}
      filters={filters}
      counts={[1, 3, 5, 10, 20, 50]}
      defaultCount={5}
      poolSize={gen.poolSize}
      generate={gen.generate}
      resolve={gen.resolve}
      layout="words"
    />
  );
}
