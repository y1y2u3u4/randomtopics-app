"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { copyText } from "@/lib/clipboard";
import { track } from "@/lib/track";
import { newSeed } from "@/lib/randomGenerators";
import { decodeShareKeys, encodeShareKeys } from "@/lib/generators/shareKeys";
import type { GeneratorResult } from "@/lib/generators/types";
import type { FilterGroup, FilterState, GeneratorStrings } from "./GeneratorUI";
import ToySoundToggle from "@/components/toy/ToySoundToggle";
import ToyPlayNextBar from "@/components/toy/ToyPlayNextBar";
import { TOY_PLAY_NEXT, type ToyPlayNextRoute } from "@/data/toyPlayNext";
import { launchToyConfetti, prefersReducedMotion } from "@/lib/toy/confetti";
import { playToyClick, playToyFlip, playToyTick, playToyWin } from "@/lib/toy/sfx";
import {
  exportToyCardBlob,
  renderAestheticUsernameCardBlob,
  renderBusinessNamesCardBlob,
  renderCharacterNamesCardBlob,
  renderCoveyNamesCardBlob,
  renderCyberpunkNamesCardBlob,
  renderDndNamesCardBlob,
  renderDragonbornNamesCardBlob,
  renderDwarfNamesCardBlob,
  renderElfNamesCardBlob,
  renderEnglishNameCardBlob,
  renderFantasyNamesCardBlob,
  renderGermanNameCardBlob,
  renderGnomeNamesCardBlob,
  renderLastNameCardBlob,
  renderMegacorpNamesCardBlob,
  renderOcCardBlob,
  renderOrcNamesCardBlob,
  renderPaladinNamesCardBlob,
  renderPirateNamesCardBlob,
  renderRandomCharacterCardBlob,
  renderRandomPersonCardBlob,
  renderVampireNamesCardBlob,
  renderVikingNamesCardBlob,
  renderWesternBabyNamesCardBlob,
  renderWizardNamesCardBlob,
  renderWomanNameCardBlob,
} from "@/lib/toy/shareCard";

export type ToyNameTheme =
  | "last_name"
  | "oc"
  | "woman"
  | "english"
  | "german"
  | "person"
  | "wizard"
  | "pirate"
  | "aesthetic_username"
  | "vampire"
  | "fantasy"
  | "dnd"
  | "elf"
  | "character"
  | "orc"
  | "dwarf"
  | "dragonborn"
  | "viking"
  | "gnome"
  | "paladin"
  | "cyberpunk"
  | "western_baby"
  | "business"
  | "megacorp"
  | "covey"
  | "random_character";

export interface ToyNameStudioProps {
  toolType: string;
  playNextRoute: ToyPlayNextRoute;
  playNextHeading: string;
  theme: ToyNameTheme;
  badgeEmoji: string;
  badgeLabel: string;
  strings: GeneratorStrings;
  filters: FilterGroup[];
  counts: number[];
  defaultCount: number;
  poolSize: (filters: FilterState) => number;
  generate: (filters: FilterState, count: number, used: string[], seed: number) => { results: GeneratorResult[]; used: string[] };
  resolve: (key: string, filters: FilterState) => GeneratorResult | null;
}

const REEL_MS = 320;
const readSearch = () => window.location.search;
const emptySearch = () => "";
function subscribeSearch(callback: () => void) {
  window.addEventListener("popstate", callback);
  return () => window.removeEventListener("popstate", callback);
}

function readUrlState(search: string, filters: FilterGroup[], counts: number[], defaultCount: number) {
  const params = new URLSearchParams(search);
  const state: FilterState = {};
  for (const g of filters) {
    const allowed = new Set(g.options.map((o) => o.value));
    const raw = (params.get(g.id) ?? "").split(",").filter((v) => allowed.has(v));
    state[g.id] = g.multi ? raw : raw.slice(0, 1);
  }
  const n = Number(params.get("n"));
  const count = counts.includes(n) ? n : defaultCount;
  const keys = decodeShareKeys(params.get("r") ?? "");
  return { state, count, keys };
}

function swatchHex(word: string): string {
  const s = word.toLowerCase();
  if (s.includes("sakura") || s.includes("strawberry") || s.includes("rose") || s.includes("pink")) return "#ff6ba8";
  if (s.includes("coral") || s.includes("peach")) return "#ff8566";
  if (s.includes("crimson") || s.includes("blood") || s.includes("wine") || s.includes("red")) return "#e11d48";
  if (s.includes("amber") || s.includes("mustard") || s.includes("honey") || s.includes("gold") || s.includes("yellow") || s.includes("lemon") || s.includes("butter")) return "#fbbf24";
  if (s.includes("orange") || s.includes("ember") || s.includes("rust") || s.includes("bronze")) return "#f97316";
  if (s.includes("mint") || s.includes("matcha") || s.includes("lime") || s.includes("sage") || s.includes("moss") || s.includes("olive") || s.includes("green")) return "#34d399";
  if (s.includes("teal") || s.includes("cyan") || s.includes("sky") || s.includes("ice") || s.includes("powder") || s.includes("baby blue")) return "#38bdf8";
  if (s.includes("navy") || s.includes("midnight") || s.includes("space") || s.includes("denim") || s.includes("blue")) return "#3b82f6";
  if (s.includes("lilac") || s.includes("lavender") || s.includes("violet") || s.includes("purple") || s.includes("plum")) return "#a855f7";
  if (s.includes("silver") || s.includes("chrome") || s.includes("metal") || s.includes("ash") || s.includes("steel") || s.includes("grey") || s.includes("gray") || s.includes("graphite")) return "#94a3b8";
  if (s.includes("cream") || s.includes("ivory") || s.includes("bone") || s.includes("parchment") || s.includes("pearl") || s.includes("sand") || s.includes("white")) return "#f1f5f9";
  if (s.includes("tan") || s.includes("brown") || s.includes("driftwood")) return "#b48a64";
  if (s.includes("black") || s.includes("charcoal") || s.includes("ink")) return "#334155";
  return "#00e5ff";
}

function extractOcPalette(detail?: string): string[] {
  if (!detail) return [];
  const seg = detail.split(" · ").find((s) => s.startsWith("Palette:"));
  if (!seg) return [];
  return seg
    .replace(/^Palette:\s*/i, "")
    .split(",")
    .map((c) => c.trim())
    .filter(Boolean)
    .slice(0, 3);
}

export default function ToyNameStudio(props: ToyNameStudioProps) {
  const {
    toolType,
    playNextRoute,
    playNextHeading,
    theme,
    badgeEmoji,
    badgeLabel,
    strings,
    filters,
    counts,
    defaultCount,
    poolSize,
    generate,
    resolve,
  } = props;

  const search = useSyncExternalStore(subscribeSearch, readSearch, emptySearch);
  const restored = useMemo(() => readUrlState(search, filters, counts, defaultCount), [search, filters, counts, defaultCount]);
  const shared = useMemo(
    () => restored.keys.map((key) => resolve(key, restored.state)).filter((r): r is GeneratorResult => !!r),
    [restored, resolve],
  );

  const [stateDraft, setState] = useState<FilterState>();
  const [countDraft, setCount] = useState<number>();
  const [resultDraft, setResults] = useState<GeneratorResult[]>();
  const [usedDraft, setUsed] = useState<string[]>();
  const [rollingCards, setRollingCards] = useState<GeneratorResult[] | null>(null);
  const [rollNumber, setRollNumber] = useState(0);
  const [shortlist, setShortlist] = useState<GeneratorResult[]>([]);
  const [flash, setFlash] = useState<string>("");
  const [copiedKey, setCopiedKey] = useState<string>("");
  const [cardBusy, setCardBusy] = useState(false);
  const [cardMsg, setCardMsg] = useState("");
  const rafRef = useRef<number>(0);

  const state = stateDraft ?? restored.state;
  const count = countDraft ?? restored.count;
  const results = resultDraft ?? shared;
  const used = useMemo(() => usedDraft ?? shared.map(({ key }) => key), [usedDraft, shared]);
  const size = useMemo(() => poolSize(state), [poolSize, state]);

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
      if (nextCount !== defaultCount) params.set("n", String(nextCount));
      if (nextResults.length) params.set("r", encodeShareKeys(nextResults.map((r) => r.key)));
      const qs = params.toString();
      window.history.replaceState(null, "", `${window.location.pathname}${qs ? `?${qs}` : ""}`);
    },
    [filters, defaultCount],
  );

  // Deterministic SSR preview so first paint is rich and layout-stable
  const preview = useMemo(() => {
    const empty = Object.fromEntries(filters.map((g) => [g.id, [] as string[]]));
    return generate(empty, Math.min(defaultCount, 3), [], 1).results;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const flashFor = (what: string) => {
    setFlash(what);
    window.setTimeout(() => setFlash(""), 1600);
  };

  const animateFlip = useCallback(
    (st: FilterState, targetCount: number) => {
      cancelReel();
      if (prefersReducedMotion() || typeof window === "undefined") {
        setRollingCards(null);
        playToyFlip();
        return;
      }
      const start = performance.now();
      let lastTick = 0;
      const sampleCount = Math.min(targetCount, 4);

      const step = (now: number) => {
        const raw = Math.min(1, (now - start) / REEL_MS);
        if (raw < 1) {
          if (now - lastTick >= 65) {
            lastTick = now;
            const decoy = generate(st, sampleCount, [], newSeed()).results;
            setRollingCards(decoy);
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
            colors:
              theme === "oc"
                ? ["#ff2d78", "#00e5ff", "#ffe234", "#b14eff"]
                : theme === "woman"
                  ? ["#ff6ba8", "#ffe234", "#b14eff", "#00e5ff"]
                  : theme === "english"
                    ? ["#34d399", "#ffe234", "#00e5ff", "#f8fafc"]
                    : theme === "german"
                      ? ["#facc15", "#e11d48", "#38bdf8", "#f8fafc"]
                      : theme === "person"
                        ? ["#00e5ff", "#ffe234", "#34d399", "#ff2d78"]
                        : theme === "wizard"
                          ? ["#b14eff", "#ffe234", "#00e5ff", "#f8fafc"]
                          : theme === "pirate"
                            ? ["#ffe234", "#00e5ff", "#f97316", "#f8fafc"]
                            : theme === "aesthetic_username"
                              ? ["#ff6ba8", "#00e5ff", "#b14eff", "#ffe234"]
                              : theme === "vampire"
                                ? ["#e11d48", "#b14eff", "#ffe234", "#f8fafc"]
                                : theme === "fantasy"
                                  ? ["#b14eff", "#00e5ff", "#ffe234", "#f8fafc"]
                                  : theme === "dnd"
                                    ? ["#ffe234", "#e11d48", "#f97316", "#f8fafc"]
                                    : theme === "elf"
                                      ? ["#34d399", "#38bdf8", "#ffe234", "#f8fafc"]
                                      : theme === "character"
                                        ? ["#00e5ff", "#ff2d78", "#ffe234", "#b14eff"]
                                        : theme === "orc"
                                          ? ["#84cc16", "#f97316", "#fde047", "#f8fafc"]
                                          : theme === "dwarf"
                                            ? ["#f59e0b", "#fbbf24", "#38bdf8", "#f8fafc"]
                                            : theme === "dragonborn"
                                              ? ["#ef4444", "#f97316", "#fde047", "#f8fafc"]
                                              : theme === "viking"
                                                ? ["#38bdf8", "#e2e8f0", "#f59e0b", "#00e5ff"]
                                                : theme === "gnome"
                                                  ? ["#34d399", "#fbbf24", "#fde68a", "#f8fafc"]
                                                  : theme === "paladin"
                                                    ? ["#facc15", "#38bdf8", "#fde047", "#f8fafc"]
                                                    : theme === "cyberpunk"
                                                      ? ["#00e5ff", "#ff2d78", "#b14eff", "#ffe234"]
                                                      : theme === "western_baby"
                                                        ? ["#f59e0b", "#fbbf24", "#d97706", "#f8fafc"]
                                                        : theme === "business"
                                                          ? ["#34d399", "#38bdf8", "#a7f3d0", "#f8fafc"]
                                                          : theme === "megacorp"
                                                            ? ["#00e5ff", "#b14eff", "#38bdf8", "#f8fafc"]
                                                            : theme === "covey"
                                                              ? ["#f472b6", "#fde047", "#38bdf8", "#f8fafc"]
                                                              : theme === "random_character"
                                                                ? ["#b14eff", "#00e5ff", "#ffe234", "#f8fafc"]
                                                                : ["#00e5ff", "#ffe234", "#00ff88", "#ff2d78"],
          });
        }
      };

      rafRef.current = window.requestAnimationFrame(step);
    },
    [cancelReel, generate, theme],
  );

  const run = useCallback(() => {
    if (poolSize(state) === 0) return;
    playToyClick();
    setCardMsg("");
    track("generate_start", { tool_type: toolType, requested_count: count, locale: "en" });
    const out = generate(state, count, used, newSeed());
    setResults(out.results);
    setUsed(out.used);
    setRollNumber((n) => n + 1);
    writeUrl(state, count, out.results);
    animateFlip(state, out.results.length);
    track("generate_success", { tool_type: toolType, result_count: out.results.length, result_source: "editorial_pool", locale: "en" });
    track("toy_play_complete", { tool_type: toolType, action: "generate", locale: "en" });
  }, [poolSize, state, toolType, count, generate, used, writeUrl, animateFlip]);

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
      track("filter_select", { tool_type: toolType, filter_name: group.id, filter_value: value || "all", locale: "en" });
    },
    [state, count, writeUrl, toolType],
  );

  const shortlistKeys = useMemo(() => new Set(shortlist.map((x) => x.key)), [shortlist]);

  const toggleShortlist = (item: GeneratorResult) => {
    playToyClick();
    setShortlist((prev) => {
      if (prev.some((x) => x.key === item.key)) {
        return prev.filter((x) => x.key !== item.key);
      }
      return [item, ...prev].slice(0, 24);
    });
  };

  const formatEntriesText = (list: readonly GeneratorResult[]) =>
    list.map((r) => [r.title, r.subtitle, r.detail].filter(Boolean).join(" — ")).join("\n");

  const copyAllResults = async () => {
    const source = results.length ? results : preview;
    if (!source.length) return;
    playToyClick();
    if (await copyText(formatEntriesText(source))) {
      flashFor("copy");
      track("copy_result", { tool_type: toolType, locale: "en" });
    }
  };

  const copyShortlist = async () => {
    if (!shortlist.length) return;
    playToyClick();
    if (await copyText(formatEntriesText(shortlist))) {
      flashFor("shortlist");
      track("copy_result", { tool_type: toolType, content_source: "shortlist", locale: "en" });
    }
  };

  const copyShareLink = async () => {
    playToyClick();
    if (await copyText(window.location.href)) {
      flashFor("share");
      track("share_click", { tool_type: toolType, locale: "en" });
    }
  };

  const copyOne = async (item: GeneratorResult) => {
    playToyClick();
    if (await copyText([item.title, item.subtitle, item.detail].filter(Boolean).join(" — "))) {
      setCopiedKey(item.key);
      window.setTimeout(() => setCopiedKey((cur) => (cur === item.key ? "" : cur)), 1400);
      track("copy_result", { tool_type: toolType, content_source: "single_card", locale: "en" });
    }
  };

  const activeFilterSummary = useMemo(() => {
    const picked: string[] = [];
    for (const g of filters) {
      const vals = state[g.id] ?? [];
      for (const v of vals) {
        const opt = g.options.find((o) => o.value === v);
        if (opt) picked.push(opt.label.replace(/^[^\w]+/, "").trim());
      }
    }
    return picked.length ? picked.slice(0, 3).join(" · ") : undefined;
  }, [filters, state]);

  const exportCard = async (forceShortlist = false) => {
    if (cardBusy) return;
    const useShortlist = forceShortlist ? shortlist.length > 0 : shortlist.length > 0;
    const targetList = useShortlist ? shortlist : results.length ? results : preview;
    if (!targetList.length) return;

    playToyClick();
    setCardBusy(true);
    try {
      const payload = {
        entries: targetList.map((r) => ({ title: r.title, subtitle: r.subtitle, detail: r.detail })),
        isShortlist: useShortlist,
        filterLabel: activeFilterSummary,
        rollNumber: Math.max(1, rollNumber),
      };
      const blob =
        theme === "oc"
          ? await renderOcCardBlob(payload)
          : theme === "woman"
            ? await renderWomanNameCardBlob(payload)
            : theme === "english"
              ? await renderEnglishNameCardBlob(payload)
              : theme === "german"
                ? await renderGermanNameCardBlob(payload)
                : theme === "person"
                  ? await renderRandomPersonCardBlob(payload)
                  : theme === "wizard"
                    ? await renderWizardNamesCardBlob(payload)
                    : theme === "pirate"
                      ? await renderPirateNamesCardBlob(payload)
                      : theme === "aesthetic_username"
                        ? await renderAestheticUsernameCardBlob(payload)
                        : theme === "vampire"
                          ? await renderVampireNamesCardBlob(payload)
                          : theme === "fantasy"
                            ? await renderFantasyNamesCardBlob(payload)
                            : theme === "dnd"
                              ? await renderDndNamesCardBlob(payload)
                              : theme === "elf"
                                ? await renderElfNamesCardBlob(payload)
                                : theme === "character"
                                  ? await renderCharacterNamesCardBlob(payload)
                                  : theme === "orc"
                                    ? await renderOrcNamesCardBlob(payload)
                                    : theme === "dwarf"
                                      ? await renderDwarfNamesCardBlob(payload)
                                      : theme === "dragonborn"
                                        ? await renderDragonbornNamesCardBlob(payload)
                                        : theme === "viking"
                                          ? await renderVikingNamesCardBlob(payload)
                                          : theme === "gnome"
                                            ? await renderGnomeNamesCardBlob(payload)
                                            : theme === "paladin"
                                              ? await renderPaladinNamesCardBlob(payload)
                                              : theme === "cyberpunk"
                                                ? await renderCyberpunkNamesCardBlob(payload)
                                                : theme === "western_baby"
                                                  ? await renderWesternBabyNamesCardBlob(payload)
                                                  : theme === "business"
                                                    ? await renderBusinessNamesCardBlob(payload)
                                                    : theme === "megacorp"
                                                      ? await renderMegacorpNamesCardBlob(payload)
                                                      : theme === "covey"
                                                        ? await renderCoveyNamesCardBlob(payload)
                                                        : theme === "random_character"
                                                          ? await renderRandomCharacterCardBlob(payload)
                                                          : await renderLastNameCardBlob(payload);

      const leadSlug = targetList[0].title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "names";
      const filePrefix =
        theme === "oc"
          ? "oc-sheet"
          : theme === "woman"
            ? "woman-names"
            : theme === "english"
              ? "english-names"
              : theme === "german"
                ? "german-names"
                : theme === "person"
                  ? "person-dossier"
                  : theme === "wizard"
                    ? "wizard-names"
                    : theme === "pirate"
                      ? "pirate-names"
                      : theme === "aesthetic_username"
                        ? "aesthetic-usernames"
                        : theme === "vampire"
                          ? "vampire-names"
                          : theme === "fantasy"
                            ? "fantasy-names"
                            : theme === "dnd"
                              ? "dnd-names"
                              : theme === "elf"
                                ? "elf-names"
                                : theme === "character"
                                  ? "character-names"
                                  : theme === "orc"
                                    ? "orc-names"
                                    : theme === "dwarf"
                                      ? "dwarf-names"
                                      : theme === "dragonborn"
                                        ? "dragonborn-names"
                                        : theme === "viking"
                                          ? "viking-names"
                                          : theme === "gnome"
                                            ? "gnome-names"
                                            : theme === "paladin"
                                              ? "paladin-names"
                                              : theme === "cyberpunk"
                                                ? "cyberpunk-names"
                                                : theme === "western_baby"
                                                  ? "western-baby-names"
                                                  : theme === "business"
                                                    ? "business-names"
                                                    : theme === "megacorp"
                                                      ? "megacorp-names"
                                                      : theme === "covey"
                                                        ? "covey-names"
                                                        : theme === "random_character"
                                                          ? "random-characters"
                                                          : "last-names";
      const res = await exportToyCardBlob(
        blob,
        `${leadSlug}-${filePrefix}-1080x1350.png`,
        `${targetList[0].title} — generated ${theme === "person" ? "character dossier" : "name"} card`,
      );
      if (res.status === "native" || res.status === "downloaded" || res.status === "copied_and_downloaded") {
        setCardMsg("PNG saved ✓");
        window.setTimeout(() => setCardMsg(""), 2400);
        track("toy_share_card", { tool_type: toolType, share_method: res.status, locale: "en" });
      }
    } finally {
      setCardBusy(false);
    }
  };

  const chip = (active: boolean) =>
    `toy-press text-sm px-3.5 py-1.5 rounded-lg border transition-colors ${
      active
        ? "border-[var(--neon-cyan)] text-[var(--neon-cyan)] bg-[rgba(0,229,255,0.10)] font-semibold"
        : "border-white/15 text-[var(--text-secondary)] hover:border-[var(--neon-cyan)]/50 hover:text-[var(--text-primary)]"
    }`;

  const shown = rollingCards ?? results;
  const isRolling = rollingCards !== null;
  const displayList = shown.length > 0 ? shown : preview;
  const isPreviewOnly = shown.length === 0;

  return (
    <section id="tool" className="max-w-4xl mx-auto px-4 sm:px-6 scroll-mt-20">
      <div className="glass-card p-5 sm:p-8 flex flex-col">
        {/* Top bar: badge + default-muted SFX toggle */}
        <div className="order-1">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-3 py-1 text-xs font-bold tracking-wide text-[var(--text-primary)]">
              <span aria-hidden="true">{badgeEmoji}</span>
              <span>{badgeLabel}</span>
            </span>
            <ToySoundToggle toolType={toolType} locale="en" />
          </div>

          <div className="flex items-center justify-center gap-2.5">
            <label className="flex items-center gap-1.5 text-sm text-[var(--text-secondary)] shrink-0">
              <span>{strings.howMany}</span>
              <select
                value={count}
                onChange={(e) => {
                  const next = Number(e.target.value);
                  setCount(next);
                  writeUrl(state, next, results);
                }}
                className="bg-[var(--bg-secondary)] border border-white/15 rounded-lg px-2 py-1.5 text-[var(--text-primary)]"
              >
                {counts.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </label>
            <button type="button" onClick={run} disabled={size === 0} className="btn-generate toy-press disabled:opacity-40 whitespace-nowrap !px-6 sm:!px-10">
              <span aria-hidden="true">🎲</span> {results.length ? strings.again : strings.generate}
            </button>
          </div>
          <p className="text-xs text-[var(--text-secondary)] text-center mt-2.5">
            {size === 0 ? strings.noMatch : strings.poolSize(size)}
          </p>
        </div>

        {/* Results stage (fixed height + GPU flip animation for 0 CLS on desktop & 390px mobile) */}
        <div aria-live="polite" className="order-2 mt-5" data-generator-results>
          <div className="flex items-center justify-between gap-2 mb-2 h-[22px] overflow-hidden">
            <p className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)] truncate">
              {isPreviewOnly
                ? "Sample picks · press Generate"
                : isRolling
                  ? "Shuffling cards…"
                  : `Roll #${Math.max(1, rollNumber)} · ${results.length} ${
                      theme === "person"
                        ? results.length === 1
                          ? "person"
                          : "people"
                        : results.length === 1
                          ? "name"
                          : "names"
                    }`}
            </p>
            <p className="hidden sm:block text-xs text-[var(--text-secondary)] shrink-0">
              Tap ☆ Save on any card to shortlist
            </p>
          </div>

          <ul
            key={isRolling ? "rolling" : `roll-${rollNumber}-${isPreviewOnly ? "preview" : "live"}`}
            className={`divide-y divide-white/10 rounded-2xl border ${
              isPreviewOnly ? "border-white/10 bg-white/[0.02]" : "border-[var(--neon-cyan)]/35 bg-black/35"
            } h-[388px] sm:h-[420px] overflow-y-auto ${isRolling ? "opacity-75" : ""}`}
            style={{ contain: "layout paint" }}
          >
            {displayList.map((r, idx) => {
              const saved = shortlistKeys.has(r.key);
              const swatches = theme === "oc" ? extractOcPalette(r.detail) : [];
              return (
                <li
                  key={`${r.key}-${idx}`}
                  className={`px-4 sm:px-5 py-3.5 transition-colors hover:bg-white/[0.03] ${
                    !isPreviewOnly && !isRolling ? "toy-card-flip" : ""
                  }`}
                  style={
                    !isPreviewOnly && !isRolling
                      ? { animationDelay: `${Math.min(idx * 28, 220)}ms` }
                      : undefined
                  }
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <p
                        className="text-lg sm:text-xl font-bold text-[var(--text-primary)] leading-snug"
                        style={{ fontFamily: "var(--font-display)" }}
                      >
                        {r.emoji ? <span aria-hidden="true">{r.emoji} </span> : null}
                        {r.title}
                        {r.subtitle && (
                          <span className="text-xs font-semibold text-[var(--neon-cyan)] ml-2 align-middle">
                            {r.subtitle}
                          </span>
                        )}
                      </p>
                      {r.detail && (
                        <p className="text-sm text-[var(--text-secondary)] mt-1 leading-relaxed whitespace-pre-line">
                          {r.detail}
                        </p>
                      )}
                      {swatches.length > 0 && (
                        <div className="mt-2 flex flex-wrap items-center gap-2" aria-label="Color palette swatches">
                          {swatches.map((colorName) => (
                            <span
                              key={colorName}
                              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-2.5 py-0.5 text-xs text-[var(--text-primary)]"
                            >
                              <span
                                aria-hidden="true"
                                className="inline-block h-2.5 w-2.5 rounded-full border border-white/50"
                                style={{ backgroundColor: swatchHex(colorName) }}
                              />
                              <span>{colorName}</span>
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        aria-pressed={saved}
                        data-shortlist-toggle={r.key}
                        onClick={() => toggleShortlist(r)}
                        className={`toy-press inline-flex min-h-9 items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-bold transition-colors ${
                          saved
                            ? "border-[var(--neon-yellow)]/70 bg-[var(--neon-yellow)]/15 text-[var(--neon-yellow)]"
                            : "border-white/15 bg-white/[0.03] text-[var(--text-secondary)] hover:border-[var(--neon-yellow)]/50 hover:text-[var(--text-primary)]"
                        }`}
                      >
                        <span aria-hidden="true">{saved ? "★" : "☆"}</span>
                        <span>{saved ? "Saved" : "Save"}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => copyOne(r)}
                        aria-label={`Copy ${r.title}`}
                        className="toy-press inline-flex min-h-9 items-center rounded-lg border border-white/15 bg-white/[0.03] px-2.5 py-1 text-xs font-semibold text-[var(--text-secondary)] hover:border-[var(--neon-cyan)]/50 hover:text-[var(--text-primary)] transition-colors"
                      >
                        {copiedKey === r.key ? "Copied ✓" : "Copy"}
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>

          {/* Action bar (fixed grid -> 0 CLS on both 1280px & 390px) */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 mt-4">
            <button
              type="button"
              onClick={() => exportCard(false)}
              disabled={cardBusy}
              data-toy-share-card={toolType}
              className="toy-press inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl border border-[var(--neon-pink)]/55 bg-[var(--neon-pink)]/15 px-3 py-2 text-sm font-bold text-[#ffd6e7] hover:bg-[var(--neon-pink)]/25 disabled:opacity-50 transition-colors whitespace-nowrap"
            >
              <span aria-hidden="true">📸</span>
              <span>
                {cardBusy
                  ? "Rendering…"
                  : cardMsg || (shortlist.length > 0 ? `Save PNG (${shortlist.length})` : "Save PNG")}
              </span>
            </button>
            <button
              type="button"
              onClick={copyAllResults}
              className="toy-press min-h-10 px-3 py-2 rounded-xl text-sm font-semibold border border-white/15 text-[var(--text-secondary)] hover:border-[var(--neon-cyan)]/60 hover:text-[var(--text-primary)] transition-colors whitespace-nowrap"
            >
              {flash === "copy" ? strings.copied : `📋 ${strings.copy}`}
            </button>
            <button
              type="button"
              onClick={copyShareLink}
              className="toy-press min-h-10 px-3 py-2 rounded-xl text-sm font-semibold border border-white/15 text-[var(--text-secondary)] hover:border-[var(--neon-cyan)]/60 hover:text-[var(--text-primary)] transition-colors whitespace-nowrap"
            >
              {flash === "share" ? strings.shared : `🔗 ${strings.share}`}
            </button>
          </div>

          {/* Reserved Shortlist / Favorites tray (fixed height -> 0 CLS) */}
          <div
            className="mt-4 h-[112px] overflow-y-auto rounded-xl border border-white/15 bg-white/[0.025] p-3.5"
            style={{ contain: "layout paint" }}
            data-toy-shortlist
          >
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <p className="text-xs font-bold uppercase tracking-wider text-[var(--neon-yellow)]">
                ★ Favorites Shortlist ({shortlist.length})
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={!shortlist.length}
                  data-copy-shortlist
                  onClick={copyShortlist}
                  className="toy-press rounded-lg border border-white/15 px-2.5 py-1 text-xs font-semibold text-[var(--text-secondary)] hover:border-[var(--neon-yellow)]/60 hover:text-[var(--text-primary)] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  {flash === "shortlist" ? "Favorites copied ✓" : "📋 Copy favorites"}
                </button>
                <button
                  type="button"
                  disabled={!shortlist.length || cardBusy}
                  onClick={() => exportCard(true)}
                  className="toy-press rounded-lg border border-white/15 px-2.5 py-1 text-xs font-semibold text-[var(--text-secondary)] hover:border-[var(--neon-pink)]/60 hover:text-[var(--text-primary)] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  📸 Export PNG
                </button>
                <button
                  type="button"
                  disabled={!shortlist.length}
                  onClick={() => {
                    playToyClick();
                    setShortlist([]);
                  }}
                  className="toy-press rounded-lg border border-white/15 px-2.5 py-1 text-xs font-semibold text-[var(--text-secondary)] hover:border-white/30 hover:text-[var(--text-primary)] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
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
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--neon-yellow)]/45 bg-[var(--neon-yellow)]/10 px-2.5 py-1 text-xs font-semibold text-[var(--text-primary)]"
                  >
                    <span>{item.title}</span>
                    <button
                      type="button"
                      aria-label={`Remove ${item.title} from favorites`}
                      onClick={() => toggleShortlist(item)}
                      className="text-[var(--text-secondary)] hover:text-[var(--neon-pink)] font-bold leading-none"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-xs text-[var(--text-secondary)]">
                Save your top picks from any roll to compare side-by-side, copy as a clean list, or export a 1080×1350 PNG card.
              </p>
            )}
          </div>
        </div>

        {/* Filters */}
        {filters.length > 0 && (
          <div className="order-3 mt-5 pt-5 border-t border-white/10">
            {filters.map((group) => (
              <div key={group.id} className="mb-4 last:mb-0">
                <p className="text-xs font-semibold uppercase tracking-widest text-[var(--text-secondary)] mb-2">
                  {group.label}
                </p>
                <div className="flex flex-wrap gap-2">
                  {group.multi && (
                    <button
                      type="button"
                      onClick={() => toggleFilter(group, "")}
                      className={chip((state[group.id] ?? []).length === 0)}
                    >
                      {strings.all}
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
        )}
      </div>

      <ToyPlayNextBar
        from={playNextRoute}
        toolType={toolType}
        items={TOY_PLAY_NEXT[playNextRoute]}
        heading={playNextHeading}
        locale="en"
      />
    </section>
  );
}
