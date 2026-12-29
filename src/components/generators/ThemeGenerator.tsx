"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { copyText } from "@/lib/clipboard";
import { track } from "@/lib/track";
import { newSeed } from "@/lib/randomGenerators";
import { decodeShareKeys, encodeShareKeys } from "@/lib/generators/shareKeys";
import type { GeneratorResult } from "@/lib/generators/types";
import { GENERATOR_STRINGS_EN, type FilterGroup, type FilterState } from "./GeneratorUI";
import { themeFilters, themeGenerator, type ThemeMood } from "@/lib/generators/themes";
import ToySoundToggle from "@/components/toy/ToySoundToggle";
import ToyPlayNextBar from "@/components/toy/ToyPlayNextBar";
import { TOY_PLAY_NEXT } from "@/data/toyPlayNext";
import { launchToyConfetti, prefersReducedMotion } from "@/lib/toy/confetti";
import { playToyClick, playToyFlip, playToyTick, playToyWin } from "@/lib/toy/sfx";
import { exportToyCardBlob, renderThemeMoodboardCardBlob } from "@/lib/toy/shareCard";

const TOOL = "random_theme_generator";
const COUNTS = [1, 3, 5, 10];
const DEFAULT_COUNT = 3;
const REEL_MS = 320;

const MOOD_SWATCHES: Record<ThemeMood, readonly string[]> = {
  playful: ["#ff2d78", "#ffe234", "#00e5ff", "#00ff88"],
  elegant: ["#e9c46a", "#a78bfa", "#38bdf8", "#f4f1de"],
  cozy: ["#f4a261", "#e76f51", "#2a9d8f", "#e9c46a"],
  dark: ["#b14eff", "#ff2d78", "#38bdf8", "#475569"],
  bold: ["#ff6b35", "#ff2d78", "#ffe234", "#00e5ff"],
};

function swatchesForSubtitle(subtitle?: string): readonly string[] {
  const s = (subtitle ?? "").toLowerCase();
  if (s.includes("elegant")) return MOOD_SWATCHES.elegant;
  if (s.includes("cozy")) return MOOD_SWATCHES.cozy;
  if (s.includes("dark")) return MOOD_SWATCHES.dark;
  if (s.includes("bold")) return MOOD_SWATCHES.bold;
  return MOOD_SWATCHES.playful;
}

const readSearch = () => window.location.search;
const emptySearch = () => "";
function subscribeSearch(callback: () => void) {
  window.addEventListener("popstate", callback);
  return () => window.removeEventListener("popstate", callback);
}

function readUrlState(search: string) {
  const params = new URLSearchParams(search);
  const state: FilterState = {};
  for (const g of themeFilters) {
    const allowed = new Set(g.options.map((o) => o.value));
    const raw = (params.get(g.id) ?? "").split(",").filter((v) => allowed.has(v));
    state[g.id] = g.multi ? raw : raw.slice(0, 1);
  }
  const n = Number(params.get("n"));
  const count = COUNTS.includes(n) ? n : DEFAULT_COUNT;
  const keys = decodeShareKeys(params.get("r") ?? "");
  return { state, count, keys };
}

export default function ThemeGenerator() {
  const search = useSyncExternalStore(subscribeSearch, readSearch, emptySearch);
  const restored = useMemo(() => readUrlState(search), [search]);
  const shared = useMemo(
    () => restored.keys.map((key) => themeGenerator.resolve(key, restored.state)).filter((r): r is GeneratorResult => !!r),
    [restored],
  );

  const [stateDraft, setState] = useState<FilterState>();
  const [countDraft, setCount] = useState<number>();
  const [resultDraft, setResults] = useState<GeneratorResult[]>();
  const [usedDraft, setUsed] = useState<string[]>();
  const [rollingCards, setRollingCards] = useState<GeneratorResult[] | null>(null);
  const [rollNumber, setRollNumber] = useState(0);
  const [shortlist, setShortlist] = useState<GeneratorResult[]>([]);
  const [flash, setFlash] = useState("");
  const [copiedKey, setCopiedKey] = useState("");
  const [cardBusy, setCardBusy] = useState(false);
  const [cardMsg, setCardMsg] = useState("");
  const rafRef = useRef<number>(0);

  const state = stateDraft ?? restored.state;
  const count = countDraft ?? restored.count;
  const results = resultDraft ?? shared;
  const used = useMemo(() => usedDraft ?? shared.map(({ key }) => key), [usedDraft, shared]);
  const size = useMemo(() => themeGenerator.poolSize(state), [state]);

  const cancelReel = useCallback(() => {
    if (rafRef.current) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }
  }, []);

  useEffect(() => cancelReel, [cancelReel]);

  const writeUrl = useCallback((nextState: FilterState, nextCount: number, nextResults: GeneratorResult[]) => {
    const params = new URLSearchParams();
    for (const g of themeFilters) if (nextState[g.id]?.length) params.set(g.id, nextState[g.id].join(","));
    if (nextCount !== DEFAULT_COUNT) params.set("n", String(nextCount));
    if (nextResults.length) params.set("r", encodeShareKeys(nextResults.map((r) => r.key)));
    const qs = params.toString();
    window.history.replaceState(null, "", `${window.location.pathname}${qs ? `?${qs}` : ""}`);
  }, []);

  // Deterministic SSR preview so first paint is rich and 0-CLS layout-stable
  const preview = useMemo(() => {
    const empty = Object.fromEntries(themeFilters.map((g) => [g.id, [] as string[]]));
    return themeGenerator.generate(empty, DEFAULT_COUNT, [], 11).results;
  }, []);

  const flashFor = (what: string) => {
    setFlash(what);
    window.setTimeout(() => setFlash(""), 1600);
  };

  const animateShuffle = useCallback(
    (st: FilterState, finalResults: GeneratorResult[]) => {
      cancelReel();
      const leadSwatches = swatchesForSubtitle(finalResults[0]?.subtitle);
      if (prefersReducedMotion() || typeof window === "undefined") {
        setRollingCards(null);
        playToyFlip();
        return;
      }

      const start = performance.now();
      let lastTick = 0;
      const sampleCount = Math.min(finalResults.length, 3);

      const step = (now: number) => {
        const raw = Math.min(1, (now - start) / REEL_MS);
        if (raw < 1) {
          if (now - lastTick >= 64) {
            lastTick = now;
            setRollingCards(themeGenerator.generate(st, sampleCount, [], newSeed()).results);
            playToyTick(raw);
          }
          rafRef.current = window.requestAnimationFrame(step);
        } else {
          rafRef.current = 0;
          setRollingCards(null);
          playToyWin();
          launchToyConfetti({
            originX: 0.5,
            originY: 0.34,
            count: 40,
            colors: leadSwatches,
          });
        }
      };

      rafRef.current = window.requestAnimationFrame(step);
    },
    [cancelReel],
  );

  const run = useCallback(() => {
    if (themeGenerator.poolSize(state) === 0) return;
    playToyClick();
    setCardMsg("");
    track("generate_start", { tool_type: TOOL, requested_count: count, locale: "en" });
    const out = themeGenerator.generate(state, count, used, newSeed());
    setResults(out.results);
    setUsed(out.used);
    setRollNumber((n) => n + 1);
    writeUrl(state, count, out.results);
    animateShuffle(state, out.results);
    track("generate_success", { tool_type: TOOL, result_count: out.results.length, result_source: "editorial_pool", locale: "en" });
    track("tool_use", { tool_type: TOOL, action: "generate", locale: "en" });
    track("toy_play_complete", { tool_type: TOOL, action: "generate", locale: "en" });
  }, [state, count, used, writeUrl, animateShuffle]);

  const toggleFilter = useCallback(
    (group: FilterGroup, value: string) => {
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
      setState(next);
      writeUrl(next, count, []);
      setUsed([]);
      setResults([]);
      track("filter_select", { tool_type: TOOL, filter_name: group.id, filter_value: value || "all", locale: "en" });
    },
    [state, count, writeUrl],
  );

  const shortlistKeys = useMemo(() => new Set(shortlist.map((x) => x.key)), [shortlist]);

  const toggleShortlist = (item: GeneratorResult) => {
    playToyClick();
    setShortlist((prev) => {
      if (prev.some((x) => x.key === item.key)) return prev.filter((x) => x.key !== item.key);
      return [item, ...prev].slice(0, 16);
    });
  };

  const formatEntriesText = (list: readonly GeneratorResult[]) =>
    list.map((r) => [r.title, r.subtitle, r.detail].filter(Boolean).join(" — ")).join("\n");

  const copyAll = async () => {
    const source = results.length ? results : preview;
    if (!source.length) return;
    playToyClick();
    if (await copyText(formatEntriesText(source))) {
      flashFor("copy");
      track("copy_result", { tool_type: TOOL, locale: "en" });
    }
  };

  const copyShortlist = async () => {
    if (!shortlist.length) return;
    playToyClick();
    if (await copyText(formatEntriesText(shortlist))) {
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
    for (const g of themeFilters) {
      for (const v of state[g.id] ?? []) {
        const opt = g.options.find((o) => o.value === v);
        if (opt) picked.push(opt.label.replace(/^[^\w]+/, "").trim());
      }
    }
    return picked.length ? picked.slice(0, 3).join(" · ") : undefined;
  }, [state]);

  const exportCard = async (forceShortlist = false) => {
    if (cardBusy) return;
    const useShortlist = forceShortlist && shortlist.length > 0;
    const targetList = useShortlist ? shortlist : results.length ? results : preview;
    if (!targetList.length) return;

    playToyClick();
    setCardBusy(true);
    try {
      const blob = await renderThemeMoodboardCardBlob({
        entries: targetList.map((r) => ({
          title: r.title,
          subtitle: r.subtitle,
          detail: r.detail,
          swatches: swatchesForSubtitle(r.subtitle),
        })),
        isShortlist: useShortlist,
        filterLabel: activeFilterSummary,
        rollNumber: Math.max(1, rollNumber),
      });
      const leadSlug = targetList[0].title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "theme";
      const res = await exportToyCardBlob(
        blob,
        `${leadSlug}-moodboard-1080x1350.png`,
        `${targetList[0].title} — Theme Moodboard Card`,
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
  const strings = GENERATOR_STRINGS_EN;

  return (
    <section id="tool" className="max-w-4xl mx-auto px-4 sm:px-6 scroll-mt-20">
      <div className="glass-card p-5 sm:p-8 flex flex-col">
        {/* Top bar */}
        <div className="order-1">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-3 py-1 text-xs font-bold tracking-wide text-[var(--text-primary)]">
              <span aria-hidden="true">🎨</span>
              <span>Theme Moodboard Studio</span>
            </span>
            <ToySoundToggle toolType={TOOL} locale="en" />
          </div>

          <div className="flex items-center justify-center gap-2.5">
            <label className="flex items-center gap-1.5 text-sm text-[#cbd5e1] shrink-0">
              <span>{strings.howMany}</span>
              <select
                value={count}
                onChange={(e) => {
                  playToyClick();
                  const next = Number(e.target.value);
                  setCount(next);
                  writeUrl(state, next, results);
                }}
                className="bg-[var(--bg-secondary)] border border-white/20 rounded-lg px-2 py-1.5 text-[var(--text-primary)]"
              >
                {COUNTS.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </label>
            <button type="button" onClick={run} disabled={size === 0} className="btn-generate toy-press disabled:opacity-40 whitespace-nowrap !px-6 sm:!px-10">
              <span aria-hidden="true">🎲</span> {results.length ? strings.again : strings.generate}
            </button>
          </div>
          <p className="text-xs text-[#b8c4e0] text-center mt-2.5">
            {size === 0 ? strings.noMatch : strings.poolSize(size)}
          </p>
        </div>

        {/* Results stage (GPU flip + swatch palettes, 0 CLS) */}
        <div aria-live="polite" className="order-2 mt-5" data-generator-results>
          <div className="flex items-center justify-between gap-2 mb-2 h-[22px] overflow-hidden">
            <p className="text-xs font-bold uppercase tracking-wider text-[#b8c4e0] truncate">
              {isPreviewOnly
                ? "Sample moodboards · press Generate"
                : isRolling
                  ? "Shuffling creative themes…"
                  : `Roll #${Math.max(1, rollNumber)} · ${results.length} ${results.length === 1 ? "theme" : "themes"}`}
            </p>
            <p className="hidden sm:block text-xs text-[#b8c4e0] shrink-0">
              Tap ☆ Save to pin favorites
            </p>
          </div>

          <ul
            key={isRolling ? "rolling" : `theme-roll-${rollNumber}-${isPreviewOnly ? "preview" : "live"}`}
            className={`divide-y divide-white/10 rounded-2xl border ${
              isPreviewOnly ? "border-white/10 bg-white/[0.02]" : "border-[var(--neon-cyan)]/35 bg-white/[0.035]"
            } ${isRolling ? "opacity-80" : "toy-card-flip"}`}
          >
            {displayList.map((r) => {
              const saved = shortlistKeys.has(r.key);
              const swatches = swatchesForSubtitle(r.subtitle);
              return (
                <li
                  key={r.key}
                  className="toy-shimmer-card flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3.5"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-base sm:text-lg font-extrabold text-[var(--text-primary)] leading-snug" style={{ fontFamily: "var(--font-display)" }}>
                        {r.title}
                      </p>
                      <span className="inline-flex items-center gap-1" aria-hidden="true">
                        {swatches.map((hex) => (
                          <span
                            key={hex}
                            className="inline-block h-3 w-3 rounded-full border border-white/30"
                            style={{ backgroundColor: hex }}
                          />
                        ))}
                      </span>
                    </div>
                    {r.subtitle && (
                      <p className="mt-0.5 text-xs font-semibold text-[var(--neon-yellow)]">
                        {r.subtitle}
                      </p>
                    )}
                    {r.detail && (
                      <p className="mt-1 text-xs sm:text-sm text-[#cbd5e1] leading-relaxed">
                        {r.detail}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => copyOne(r)}
                      className="toy-press rounded-lg border border-white/20 bg-white/[0.04] px-2.5 py-1.5 text-xs font-semibold text-[#e2e8f0] hover:border-[var(--neon-cyan)]/50"
                    >
                      {copiedKey === r.key ? "Copied ✓" : "Copy"}
                    </button>
                    <button
                      type="button"
                      data-shortlist-toggle={r.key}
                      aria-pressed={saved}
                      onClick={() => toggleShortlist(r)}
                      className={`toy-press rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                        saved
                          ? "border-[var(--neon-yellow)] bg-[rgba(255,226,52,0.16)] text-[var(--neon-yellow)]"
                          : "border-white/20 bg-white/[0.04] text-[#e2e8f0] hover:border-[var(--neon-yellow)]/50"
                      }`}
                    >
                      {saved ? "★ Saved" : "☆ Save"}
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>

          {/* Action bar */}
          <div className="mt-3.5 flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={copyAll}
              className="toy-press rounded-xl border border-white/20 bg-white/[0.04] px-3.5 py-2 text-xs sm:text-sm font-semibold text-[#e2e8f0] hover:border-[var(--neon-cyan)]/50"
            >
              {flash === "copy" ? strings.copied : strings.copy}
            </button>
            <button
              type="button"
              onClick={copyShareLink}
              className="toy-press rounded-xl border border-white/20 bg-white/[0.04] px-3.5 py-2 text-xs sm:text-sm font-semibold text-[#e2e8f0] hover:border-[var(--neon-cyan)]/50"
            >
              {flash === "share" ? strings.copied : strings.share}
            </button>
            <button
              type="button"
              data-theme-share-card
              onClick={() => exportCard(false)}
              disabled={cardBusy}
              className="toy-press rounded-xl border border-[var(--neon-cyan)]/45 bg-[rgba(0,229,255,0.10)] px-3.5 py-2 text-xs sm:text-sm font-bold text-[var(--neon-cyan)] hover:bg-[rgba(0,229,255,0.18)] disabled:opacity-50"
            >
              {cardBusy ? "Rendering…" : "📸 Save 1080×1350 PNG"}
            </button>
            {cardMsg && (
              <span role="status" className="text-xs font-semibold text-[var(--neon-green)]">
                {cardMsg}
              </span>
            )}
          </div>

          {/* Shortlist tray */}
          {shortlist.length > 0 && (
            <div data-toy-shortlist className="mt-4 rounded-xl border border-[var(--neon-yellow)]/30 bg-[rgba(255,226,52,0.06)] p-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <p className="text-xs font-bold uppercase tracking-wider text-[var(--neon-yellow)]">
                  ★ Saved Shortlist ({shortlist.length})
                </p>
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    data-copy-shortlist
                    onClick={copyShortlist}
                    className="toy-press rounded-lg border border-white/20 bg-white/[0.06] px-2.5 py-1 text-xs font-semibold text-[var(--text-primary)]"
                  >
                    {flash === "shortlist" ? "Copied ✓" : "Copy list"}
                  </button>
                  <button
                    type="button"
                    onClick={() => exportCard(true)}
                    disabled={cardBusy}
                    className="toy-press rounded-lg border border-[var(--neon-yellow)]/45 bg-[rgba(255,226,52,0.14)] px-2.5 py-1 text-xs font-bold text-[var(--neon-yellow)]"
                  >
                    📸 Export shortlist PNG
                  </button>
                </div>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {shortlist.map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => toggleShortlist(item)}
                    className="toy-press inline-flex items-center gap-1 rounded-full border border-white/20 bg-[var(--bg-secondary)] px-2.5 py-1 text-xs font-medium text-[var(--text-primary)] hover:border-white/40"
                    title="Remove from shortlist"
                  >
                    <span>{item.title}</span>
                    <span aria-hidden="true" className="text-[#9aa6c4]">×</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Filters */}
        <div className="order-3 mt-6 space-y-4 border-t border-white/10 pt-5">
          {themeFilters.map((g) => {
            const active = state[g.id] ?? [];
            const selectedSingle = active[0] ?? g.options[0]?.value;
            return (
              <div key={g.id}>
                <p className="text-xs font-bold uppercase tracking-wider text-[#b8c4e0] mb-2">{g.label}</p>
                <div className="flex flex-wrap gap-1.5">
                  {g.multi && (
                    <button type="button" onClick={() => toggleFilter(g, "")} aria-pressed={active.length === 0} className={chip(active.length === 0)}>
                      {strings.all}
                    </button>
                  )}
                  {g.options.map((o) => {
                    const isOn = g.multi ? active.includes(o.value) : selectedSingle === o.value;
                    return (
                      <button
                        key={o.value}
                        type="button"
                        onClick={() => toggleFilter(g, o.value)}
                        aria-pressed={isOn}
                        className={chip(isOn)}
                      >
                        {o.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {/* Play Next 3-card seamless discovery bar */}
        <div className="order-4">
          <ToyPlayNextBar
            from="/random-theme-generator"
            toolType={TOOL}
            items={TOY_PLAY_NEXT["/random-theme-generator"]}
            heading="Play Next · More Creative & Prompt Toys"
          />
        </div>
      </div>
    </section>
  );
}
