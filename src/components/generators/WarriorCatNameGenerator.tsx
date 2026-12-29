"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { copyText } from "@/lib/clipboard";
import { track } from "@/lib/track";
import { newSeed } from "@/lib/randomGenerators";
import { decodeShareKeys, encodeShareKeys } from "@/lib/generators/shareKeys";
import type { GeneratorResult } from "@/lib/generators/types";
import { GENERATOR_STRINGS_EN, type FilterGroup, type FilterState } from "./GeneratorUI";
import { catFilters, catGenerator, RANK_ENDINGS, type CatRank } from "@/lib/generators/warriorCat";
import ToySoundToggle from "@/components/toy/ToySoundToggle";
import ToyPlayNextBar from "@/components/toy/ToyPlayNextBar";
import { TOY_PLAY_NEXT } from "@/data/toyPlayNext";
import { launchToyConfetti, prefersReducedMotion } from "@/lib/toy/confetti";
import { playToyClick, playToyFlip, playToyTick, playToyWin } from "@/lib/toy/sfx";
import { exportToyCardBlob, renderWarriorCatCardBlob } from "@/lib/toy/shareCard";

const TOOL = "warrior_cat_name_generator";
const COUNTS = [1, 5, 10, 20];
const DEFAULT_COUNT = 10;
const REEL_MS = 320;
const RANK_ORDER: readonly CatRank[] = ["kit", "apprentice", "warrior", "leader"];

function accentForSubtitle(subtitle?: string): string {
  const s = (subtitle ?? "").toLowerCase();
  if (s.includes("fire")) return "#ff6b35";
  if (s.includes("water")) return "#00e5ff";
  if (s.includes("plant")) return "#00ff88";
  if (s.includes("sky")) return "#b14eff";
  if (s.includes("stone")) return "#94a3b8";
  if (s.includes("wild")) return "#ffe234";
  return "#ff2d78";
}

function evolveCatName(item: GeneratorResult, targetRank: CatRank): string {
  const [rawName, clanRest] = item.title.split(" of ");
  const prefix = item.key.split("~")[0] || rawName.replace(/(kit|paw|star)$/i, "");
  let evolved: string;
  if (targetRank === "warrior") {
    const [, extra] = item.key.split("~");
    const suffix = extra?.split("|")[1];
    evolved = suffix ? `${prefix}${suffix}` : `${prefix}claw`;
  } else {
    evolved = `${prefix}${RANK_ENDINGS[targetRank].ending}`;
  }
  return clanRest ? `${evolved} of ${clanRest}` : evolved;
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
  for (const g of catFilters) {
    const allowed = new Set(g.options.map((o) => o.value));
    const raw = (params.get(g.id) ?? "").split(",").filter((v) => allowed.has(v));
    state[g.id] = g.multi ? raw : raw.slice(0, 1);
  }
  const n = Number(params.get("n"));
  const count = COUNTS.includes(n) ? n : DEFAULT_COUNT;
  const keys = decodeShareKeys(params.get("r") ?? "");
  return { state, count, keys };
}

export default function WarriorCatNameGenerator() {
  const search = useSyncExternalStore(subscribeSearch, readSearch, emptySearch);
  const restored = useMemo(() => readUrlState(search), [search]);
  const shared = useMemo(
    () => restored.keys.map((key) => catGenerator.resolve(key, restored.state)).filter((r): r is GeneratorResult => !!r),
    [restored],
  );

  const [stateDraft, setState] = useState<FilterState>();
  const [countDraft, setCount] = useState<number>();
  const [resultDraft, setResults] = useState<GeneratorResult[]>();
  const [usedDraft, setUsed] = useState<string[]>();
  const [rollingCards, setRollingCards] = useState<GeneratorResult[] | null>(null);
  const [rollNumber, setRollNumber] = useState(0);
  const [ceremonyRank, setCeremonyRank] = useState<CatRank | null>(null);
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
  const size = useMemo(() => catGenerator.poolSize(state), [state]);

  const cancelReel = useCallback(() => {
    if (rafRef.current) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }
  }, []);

  useEffect(() => cancelReel, [cancelReel]);

  const writeUrl = useCallback((nextState: FilterState, nextCount: number, nextResults: GeneratorResult[]) => {
    const params = new URLSearchParams();
    for (const g of catFilters) if (nextState[g.id]?.length) params.set(g.id, nextState[g.id].join(","));
    if (nextCount !== DEFAULT_COUNT) params.set("n", String(nextCount));
    if (nextResults.length) params.set("r", encodeShareKeys(nextResults.map((r) => r.key)));
    const qs = params.toString();
    window.history.replaceState(null, "", `${window.location.pathname}${qs ? `?${qs}` : ""}`);
  }, []);

  // Deterministic SSR preview so first paint is rich and 0-CLS layout-stable
  const preview = useMemo(() => {
    const empty = Object.fromEntries(catFilters.map((g) => [g.id, [] as string[]]));
    return catGenerator.generate(empty, 4, [], 17).results;
  }, []);

  const flashFor = (what: string) => {
    setFlash(what);
    window.setTimeout(() => setFlash(""), 1600);
  };

  const animateCeremonyRoll = useCallback(
    (st: FilterState, finalResults: GeneratorResult[]) => {
      cancelReel();
      const leadAccent = accentForSubtitle(finalResults[0]?.subtitle);
      if (prefersReducedMotion() || typeof window === "undefined") {
        setRollingCards(null);
        playToyFlip();
        return;
      }

      const start = performance.now();
      let lastTick = 0;
      const sampleCount = Math.min(finalResults.length, 4);

      const step = (now: number) => {
        const raw = Math.min(1, (now - start) / REEL_MS);
        if (raw < 1) {
          if (now - lastTick >= 64) {
            lastTick = now;
            setRollingCards(catGenerator.generate(st, sampleCount, [], newSeed()).results);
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
            count: 42,
            colors: [leadAccent, "#ffe234", "#00e5ff", "#00ff88"],
          });
        }
      };

      rafRef.current = window.requestAnimationFrame(step);
    },
    [cancelReel],
  );

  const run = useCallback(() => {
    if (catGenerator.poolSize(state) === 0) return;
    playToyClick();
    setCardMsg("");
    setCeremonyRank(null);
    track("generate_start", { tool_type: TOOL, requested_count: count, locale: "en" });
    const out = catGenerator.generate(state, count, used, newSeed());
    setResults(out.results);
    setUsed(out.used);
    setRollNumber((n) => n + 1);
    writeUrl(state, count, out.results);
    animateCeremonyRoll(state, out.results);
    track("generate_success", { tool_type: TOOL, result_count: out.results.length, result_source: "editorial_pool", locale: "en" });
    track("toy_play_complete", { tool_type: TOOL, action: "generate", locale: "en" });
  }, [state, count, used, writeUrl, animateCeremonyRoll]);

  const toggleFilter = useCallback(
    (group: FilterGroup, value: string) => {
      playToyClick();
      setCeremonyRank(null);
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
      return [item, ...prev].slice(0, 20);
    });
  };

  const triggerRankCeremony = (rank: CatRank) => {
    setCeremonyRank(rank);
    if (rank === "leader") {
      playToyWin();
      launchToyConfetti({
        originX: 0.5,
        originY: 0.34,
        count: 46,
        colors: ["#ffe234", "#00e5ff", "#ff6b35", "#00ff88"],
      });
    } else {
      playToyFlip();
    }
    track("toy_play_complete", { tool_type: TOOL, action: `ceremony_${rank}`, locale: "en" });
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

  const copyOne = async (item: GeneratorResult, customTitle?: string) => {
    playToyClick();
    const text = [customTitle ?? item.title, item.subtitle, item.detail].filter(Boolean).join(" — ");
    if (await copyText(text)) {
      setCopiedKey(item.key);
      window.setTimeout(() => setCopiedKey((cur) => (cur === item.key ? "" : cur)), 1400);
      track("copy_result", { tool_type: TOOL, content_source: "single_card", locale: "en" });
    }
  };

  const activeFilterSummary = useMemo(() => {
    const picked: string[] = [];
    for (const g of catFilters) {
      for (const v of state[g.id] ?? []) {
        const opt = g.options.find((o) => o.value === v);
        if (opt) picked.push(opt.label.replace(/^[^\w]+/, "").trim());
      }
    }
    return picked.length ? picked.slice(0, 3).join(" · ") : undefined;
  }, [state]);

  const shown = rollingCards ?? results;
  const isRolling = rollingCards !== null;
  const displayList = shown.length > 0 ? shown : preview;
  const isPreviewOnly = shown.length === 0;
  const leadCat = displayList[0];
  const leadDisplayTitle = leadCat && ceremonyRank ? evolveCatName(leadCat, ceremonyRank) : leadCat?.title ?? "";

  const exportCard = async (forceShortlist = false) => {
    if (cardBusy) return;
    const useShortlist = forceShortlist && shortlist.length > 0;
    const targetList = useShortlist ? shortlist : displayList;
    if (!targetList.length) return;

    playToyClick();
    setCardBusy(true);
    try {
      const blob = await renderWarriorCatCardBlob({
        entries: targetList.map((r, idx) => ({
          title: !useShortlist && idx === 0 && ceremonyRank ? evolveCatName(r, ceremonyRank) : r.title,
          subtitle: r.subtitle,
          detail: r.detail,
          accent: accentForSubtitle(r.subtitle),
        })),
        isShortlist: useShortlist,
        filterLabel: activeFilterSummary,
        rollNumber: Math.max(1, rollNumber),
      });
      const leadTitle = !useShortlist && ceremonyRank ? leadDisplayTitle : targetList[0].title;
      const leadSlug = leadTitle.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "warrior-cat";
      const res = await exportToyCardBlob(
        blob,
        `${leadSlug}-clan-card-1080x1350.png`,
        `${leadTitle} — Warrior Cat Clan Card`,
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

  const strings = GENERATOR_STRINGS_EN;
  const leadAccent = accentForSubtitle(leadCat?.subtitle);

  return (
    <section id="tool" className="max-w-4xl mx-auto px-4 sm:px-6 scroll-mt-20">
      <div className="glass-card p-5 sm:p-8 flex flex-col">
        {/* Top bar */}
        <div className="order-1">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-3 py-1 text-xs font-bold tracking-wide text-[var(--text-primary)]">
              <span aria-hidden="true">🐈</span>
              <span>Clan Naming Ceremony Studio</span>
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
              <span aria-hidden="true">🐾</span> {results.length ? strings.again : strings.generate}
            </button>
          </div>
          <p className="text-xs text-[#b8c4e0] text-center mt-2.5">
            {size === 0 ? strings.noMatch : strings.poolSize(size)}
          </p>
        </div>

        {/* Featured Clan Ceremony spotlight + Rank Promotion bar (0 CLS) */}
        <div aria-live="polite" className="order-2 mt-5" data-generator-results>
          {leadCat && (
            <div
              key={isRolling ? "lead-rolling" : `lead-${rollNumber}-${ceremonyRank ?? "base"}`}
              className={`toy-shimmer-card mb-4 rounded-2xl border p-4 sm:p-5 ${isRolling ? "opacity-80" : "toy-reveal"}`}
              style={{
                borderColor: `${leadAccent}66`,
                background: `linear-gradient(145deg, ${leadAccent}1e 0%, rgba(14,14,26,0.92) 70%)`,
              }}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-[11px] font-extrabold uppercase tracking-[0.16em]" style={{ color: leadAccent }}>
                  {isPreviewOnly ? "Featured Clan Cat · Press Generate" : `Clan Roll #${Math.max(1, rollNumber)} Spotlight`}
                </p>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => copyOne(leadCat, leadDisplayTitle)}
                    className="toy-press rounded-lg border border-white/20 bg-white/[0.06] px-2.5 py-1 text-xs font-semibold text-[#e2e8f0]"
                  >
                    {copiedKey === leadCat.key ? "Copied ✓" : "Copy"}
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleShortlist(ceremonyRank ? { ...leadCat, title: leadDisplayTitle } : leadCat)}
                    aria-pressed={shortlistKeys.has(leadCat.key)}
                    className={`toy-press rounded-lg border px-2.5 py-1 text-xs font-semibold ${
                      shortlistKeys.has(leadCat.key)
                        ? "border-[var(--neon-yellow)] bg-[rgba(255,226,52,0.16)] text-[var(--neon-yellow)]"
                        : "border-white/20 bg-white/[0.06] text-[#e2e8f0]"
                    }`}
                  >
                    {shortlistKeys.has(leadCat.key) ? "★ Saved" : "☆ Save"}
                  </button>
                </div>
              </div>

              <p className="mt-2 text-2xl sm:text-3xl font-extrabold text-[var(--text-primary)] leading-tight" style={{ fontFamily: "var(--font-display)" }}>
                {leadDisplayTitle}
              </p>
              {leadCat.subtitle && (
                <p className="mt-1 text-xs font-semibold text-[var(--neon-yellow)]">{leadCat.subtitle}</p>
              )}
              {leadCat.detail && (
                <p className="mt-1.5 text-xs sm:text-sm text-[#cbd5e1] leading-relaxed">{leadCat.detail}</p>
              )}

              {/* Interactive Clan Rank Ceremony buttons */}
              <div className="mt-3.5 flex flex-wrap items-center gap-1.5" data-rank-ceremony>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#b8c4e0] mr-1">
                  Rank ceremony:
                </span>
                {RANK_ORDER.map((rk) => {
                  const activeRank = ceremonyRank === rk;
                  const label =
                    rk === "kit"
                      ? "-kit"
                      : rk === "apprentice"
                        ? "-paw"
                        : rk === "warrior"
                          ? "Warrior"
                          : "★ -star";
                  return (
                    <button
                      key={rk}
                      type="button"
                      onClick={() => triggerRankCeremony(rk)}
                      aria-pressed={activeRank}
                      className={`toy-press rounded-full border px-3 py-1 text-xs font-bold transition-colors ${
                        activeRank
                          ? "border-[var(--neon-yellow)] bg-[rgba(255,226,52,0.18)] text-[var(--neon-yellow)]"
                          : "border-white/20 bg-white/[0.05] text-[#e2e8f0] hover:border-[var(--neon-cyan)]/60"
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Full roll list */}
          <div className="flex items-center justify-between gap-2 mb-2 h-[22px] overflow-hidden">
            <p className="text-xs font-bold uppercase tracking-wider text-[#b8c4e0] truncate">
              {isPreviewOnly
                ? "Sample clan roster · press Generate"
                : isRolling
                  ? "Calling the Clan…"
                  : `All ${results.length} ${results.length === 1 ? "cat" : "cats"} from Roll #${Math.max(1, rollNumber)}`}
            </p>
            <p className="hidden sm:block text-xs text-[#b8c4e0] shrink-0">
              Tap ☆ Save to pin Clan favorites
            </p>
          </div>

          <ul
            key={isRolling ? "list-rolling" : `cat-list-${rollNumber}-${isPreviewOnly ? "preview" : "live"}`}
            className={`divide-y divide-white/10 rounded-2xl border ${
              isPreviewOnly ? "border-white/10 bg-white/[0.02]" : "border-[var(--neon-cyan)]/35 bg-white/[0.035]"
            } ${isRolling ? "opacity-80" : "toy-card-flip"}`}
          >
            {displayList.map((r) => {
              const saved = shortlistKeys.has(r.key);
              const accent = accentForSubtitle(r.subtitle);
              return (
                <li key={r.key} className="toy-shimmer-card flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 px-4 py-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="inline-block h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: accent }} aria-hidden="true" />
                      <p className="text-base font-extrabold text-[var(--text-primary)] truncate" style={{ fontFamily: "var(--font-display)" }}>
                        {r.title}
                      </p>
                    </div>
                    {r.subtitle && <p className="mt-0.5 text-xs font-semibold text-[var(--neon-yellow)]">{r.subtitle}</p>}
                    {r.detail && <p className="mt-0.5 text-xs text-[#cbd5e1] leading-relaxed">{r.detail}</p>}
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
              data-warrior-share-card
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
                  ★ Saved Clan Roster ({shortlist.length})
                </p>
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    data-copy-shortlist
                    onClick={copyShortlist}
                    className="toy-press rounded-lg border border-white/20 bg-white/[0.06] px-2.5 py-1 text-xs font-semibold text-[var(--text-primary)]"
                  >
                    {flash === "shortlist" ? "Copied ✓" : "Copy roster"}
                  </button>
                  <button
                    type="button"
                    onClick={() => exportCard(true)}
                    disabled={cardBusy}
                    className="toy-press rounded-lg border border-[var(--neon-yellow)]/45 bg-[rgba(255,226,52,0.14)] px-2.5 py-1 text-xs font-bold text-[var(--neon-yellow)]"
                  >
                    📸 Export Clan PNG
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
                    title="Remove from Clan roster"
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
          {catFilters.map((g) => {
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
            from="/warrior-cat-name-generator"
            toolType={TOOL}
            items={TOY_PLAY_NEXT["/warrior-cat-name-generator"]}
            heading="Play Next · More Fantasy & OC Name Toys"
          />
        </div>
      </div>
    </section>
  );
}
