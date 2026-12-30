"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import BulkRandomNameExporter from "./BulkRandomNameExporter";
import { randomNameFilters, randomNames } from "@/lib/generators/randomName";
import type { FilterGroup, FilterState, GeneratorResult } from "./GeneratorUI";
import { copyText } from "@/lib/clipboard";
import { track } from "@/lib/track";
import { newSeed } from "@/lib/randomGenerators";
import { decodeShareKeys, encodeShareKeys } from "@/lib/generators/shareKeys";
import ToySoundToggle from "@/components/toy/ToySoundToggle";
import ToyPlayNextBar from "@/components/toy/ToyPlayNextBar";
import { TOY_PLAY_NEXT } from "@/data/toyPlayNext";
import { launchToyConfetti, prefersReducedMotion } from "@/lib/toy/confetti";
import { playToyClick, playToyFlip, playToyTick, playToyWin } from "@/lib/toy/sfx";
import { exportToyCardBlob, renderRandomNameCardBlob } from "@/lib/toy/shareCard";

const TOOL = "random_name_generator";
const PATH = "/random-name-generator";
const COUNTS = [1, 3, 5, 10, 20] as const;
const DEFAULT_COUNT = 5;
const DEAL_MS = 280;

const readSearch = () => window.location.search;
const emptySearch = () => "";
function subscribeSearch(callback: () => void) {
  window.addEventListener("popstate", callback);
  return () => window.removeEventListener("popstate", callback);
}

function readUrlState(search: string) {
  const params = new URLSearchParams(search);
  const state: FilterState = {};
  for (const g of randomNameFilters) {
    const allowed = new Set(g.options.map((o) => o.value));
    const raw = (params.get(g.id) ?? "").split(",").filter((v) => allowed.has(v));
    state[g.id] = g.multi ? raw : raw.slice(0, 1);
  }
  const n = Number(params.get("n"));
  const count = (COUNTS as readonly number[]).includes(n) ? n : DEFAULT_COUNT;
  const keys = decodeShareKeys(params.get("r") ?? "");
  return { state, count, keys };
}

export default function RandomNameGenerator() {
  const search = useSyncExternalStore(subscribeSearch, readSearch, emptySearch);
  const restored = useMemo(() => readUrlState(search), [search]);
  const shared = useMemo<GeneratorResult[]>(
    () =>
      restored.keys
        .map((key) => randomNames.resolve(key, restored.state))
        .filter((r): r is NonNullable<typeof r> => r !== null),
    [restored],
  );

  // Deterministic SSR initial 5-card burst for 0 CLS on first paint.
  const initialNames = useMemo(() => {
    const empty = Object.fromEntries(randomNameFilters.map((g) => [g.id, [] as string[]]));
    return randomNames.generate(empty, DEFAULT_COUNT, [], 1).results;
  }, []);

  const [stateDraft, setState] = useState<FilterState>();
  const [countDraft, setCount] = useState<number>();
  const [resultDraft, setResults] = useState<GeneratorResult[]>();
  const [usedDraft, setUsed] = useState<string[]>();
  const [lockedKeys, setLockedKeys] = useState<string[]>([]);
  const [dealing, setDealing] = useState(false);
  const [rollCount, setRollCount] = useState(0);
  const [dealTick, setDealTick] = useState(0);
  const [flash, setFlash] = useState<"" | "copy" | "share">("");
  const [copiedKey, setCopiedKey] = useState("");
  const [cardBusy, setCardBusy] = useState(false);
  const [cardMsg, setCardMsg] = useState("");
  const rafRef = useRef<number>(0);

  const state = stateDraft ?? restored.state;
  const count = countDraft ?? restored.count;
  const results = resultDraft ?? (shared.length > 0 ? shared : initialNames);
  const used = useMemo(() => usedDraft ?? results.map(({ key }) => key), [usedDraft, results]);
  const size = useMemo(() => randomNames.poolSize(state), [state]);

  const cancelDeal = useCallback(() => {
    if (rafRef.current) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }
  }, []);

  useEffect(() => cancelDeal, [cancelDeal]);

  const writeUrl = useCallback((nextState: FilterState, nextCount: number, nextResults: GeneratorResult[]) => {
    const params = new URLSearchParams();
    for (const g of randomNameFilters) if (nextState[g.id]?.length) params.set(g.id, nextState[g.id].join(","));
    if (nextCount !== DEFAULT_COUNT) params.set("n", String(nextCount));
    if (nextResults.length) params.set("r", encodeShareKeys(nextResults.map((r) => r.key)));
    const qs = params.toString();
    window.history.replaceState(null, "", `${window.location.pathname}${qs ? `?${qs}` : ""}`);
  }, []);

  const dealWith = useCallback(
    (st: FilterState, targetCount: number, currentResults: GeneratorResult[], currentUsed: string[]) => {
      if (randomNames.poolSize(st) === 0) return;
      cancelDeal();
      playToyClick();
      track("generate_start", { tool_type: TOOL, requested_count: targetCount, locale: "en" });

      // Preserve locked slots in their exact indices
      const slotMap = new Map<number, GeneratorResult>();
      currentResults.forEach((item, idx) => {
        if (idx < targetCount && lockedKeys.includes(item.key)) slotMap.set(idx, item);
      });
      const lockedSet = new Set([...slotMap.values()].map((r) => r.key));
      const need = Math.max(0, targetCount - slotMap.size);
      const out = need > 0
        ? randomNames.generate(st, need, [...currentUsed, ...lockedSet], newSeed())
        : { results: [], used: currentUsed };

      const freshQueue = [...out.results];
      const nextResults: GeneratorResult[] = [];
      for (let i = 0; i < targetCount; i++) {
        const pinned = slotMap.get(i);
        if (pinned) nextResults.push(pinned);
        else {
          const next = freshQueue.shift();
          if (next) nextResults.push(next);
        }
      }

      const commit = () => {
        setDealing(false);
        setResults(nextResults);
        setUsed(out.used);
        setRollCount((c) => c + 1);
        setDealTick((t) => t + 1);
        setCardMsg("");
        writeUrl(st, targetCount, nextResults);
        playToyFlip();
        playToyWin();
        launchToyConfetti({
          originX: 0.5,
          originY: 0.34,
          count: 36,
          colors: ["#00e5ff", "#ff2d78", "#ffe234", "#34d399"],
        });
        track("generate_success", {
          tool_type: TOOL,
          result_count: nextResults.length,
          result_source: "editorial_pool",
          locale: "en",
        });
        track("toy_play_complete", {
          tool_type: TOOL,
          action: "name_spring_deal",
          result_count: nextResults.length,
          locale: "en",
        });
      };

      if (prefersReducedMotion() || typeof window === "undefined") {
        commit();
        return;
      }

      setDealing(true);
      const start = performance.now();
      let lastTick = -1;
      const step = (now: number) => {
        const t = Math.min(1, (now - start) / DEAL_MS);
        const tickStep = Math.floor(t * 3);
        if (tickStep !== lastTick && tickStep < 3) {
          lastTick = tickStep;
          playToyTick(t);
        }
        if (t < 1) {
          rafRef.current = window.requestAnimationFrame(step);
        } else {
          rafRef.current = 0;
          commit();
        }
      };
      rafRef.current = window.requestAnimationFrame(step);
    },
    [cancelDeal, lockedKeys, writeUrl],
  );

  const run = useCallback(() => dealWith(state, count, results, used), [dealWith, state, count, results, used]);

  const quickBurst = (n: 3 | 5) => {
    setCount(n);
    dealWith(state, n, results, used);
  };

  const toggleFilter = useCallback(
    (group: FilterGroup, value: string) => {
      cancelDeal();
      setDealing(false);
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
      setUsed([]);
      const fresh = randomNames.generate(next, count, lockedKeys, newSeed());
      setResults(fresh.results);
      writeUrl(next, count, fresh.results);
      track("filter_select", { tool_type: TOOL, filter_name: group.id, filter_value: value || "all", locale: "en" });
    },
    [cancelDeal, state, count, lockedKeys, writeUrl],
  );

  const toggleLock = (key: string) => {
    playToyClick();
    setLockedKeys((prev) => (prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]));
  };

  const rerollSlot = (idx: number) => {
    if (size <= 1) return;
    playToyFlip();
    const out = randomNames.generate(state, 1, results.map((r) => r.key), newSeed());
    if (!out.results[0]) return;
    const next = [...results];
    const oldKey = next[idx]?.key;
    next[idx] = out.results[0];
    setResults(next);
    if (oldKey && lockedKeys.includes(oldKey)) {
      setLockedKeys((prev) => prev.filter((k) => k !== oldKey));
    }
    setDealTick((t) => t + 1);
    writeUrl(state, count, next);
  };

  const copySingle = async (item: GeneratorResult) => {
    playToyClick();
    if (await copyText(item.title)) {
      setCopiedKey(item.key);
      window.setTimeout(() => setCopiedKey(""), 1300);
      track("copy_result", { tool_type: TOOL, locale: "en" });
    }
  };

  const listText = results.map((r) => r.title).join("\n");

  const doCopy = async (what: "copy" | "share") => {
    playToyClick();
    const ok = await copyText(what === "copy" ? listText : window.location.href);
    if (!ok) return;
    setFlash(what);
    window.setTimeout(() => setFlash(""), 1500);
    track(what === "copy" ? "copy_result" : "share_click", { tool_type: TOOL, locale: "en" });
  };

  const filterSummaryLabel = useMemo(() => {
    const parts: string[] = [];
    if (state.gender?.length) parts.push(state.gender.map((g) => g[0].toUpperCase() + g.slice(1)).join(" & "));
    if (state.origin?.length) parts.push(`${state.origin.length} origin${state.origin.length > 1 ? "s" : ""}`);
    const style = state.style?.[0] ?? "full";
    if (style === "first") parts.push("First names");
    else if (style === "last") parts.push("Last names");
    return parts.length ? parts.join(" · ") : "24 Countries · Real Surnames & Meanings";
  }, [state]);

  const saveNameCard = async () => {
    if (cardBusy || dealing || !results.length) return;
    playToyClick();
    setCardBusy(true);
    try {
      const blob = await renderRandomNameCardBlob({
        names: results.slice(0, 5).map((r) => ({
          name: r.title,
          origin: r.subtitle ?? "World Origin",
          meaning: r.detail,
          locked: lockedKeys.includes(r.key),
        })),
        filterLabel: filterSummaryLabel,
        rollCount: Math.max(1, rollCount),
      });
      const res = await exportToyCardBlob(
        blob,
        `random-names-card-${Date.now()}.png`,
        `🪪 Random Name Shortlist: ${results.slice(0, 5).map((r) => r.title).join(", ")} — https://randomtopics.app${PATH}`,
      );
      if (res.status === "native" || res.status === "downloaded" || res.status === "copied_and_downloaded") {
        playToyWin();
        setCardMsg(res.status === "copied_and_downloaded" ? "Name Card copied & saved ✓" : "1080×1350 Name Card saved ✓");
        window.setTimeout(() => setCardMsg(""), 2400);
        track("toy_share_card", { tool_type: TOOL, share_method: res.status, locale: "en" });
      }
    } finally {
      setCardBusy(false);
    }
  };

  const chip = (active: boolean) =>
    `toy-press text-xs sm:text-sm px-3 py-1.5 rounded-lg border font-semibold transition-all ${
      active
        ? "border-[var(--neon-cyan)] text-[var(--neon-cyan)] bg-[rgba(0,229,255,0.12)]"
        : "border-white/15 text-[#c5cfe6] hover:border-[var(--neon-cyan)]/45 hover:text-[#f4f7ff]"
    }`;

  const lockedCount = results.filter((r) => lockedKeys.includes(r.key)).length;

  return (
    <>
      <section id="tool" className="max-w-4xl mx-auto px-4 sm:px-6 scroll-mt-20" data-random-name-studio>
        <div className="glass-card p-5 sm:p-8 flex flex-col">
          <div className="order-1">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--neon-cyan)]/40 bg-[rgba(0,229,255,0.12)] px-3.5 py-1 text-xs font-extrabold text-[#7ceeff]">
                <span aria-hidden="true">🪪</span> Spring Card Deck · 24 Cultures
              </span>
              <ToySoundToggle toolType={TOOL} locale="en" />
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2.5">
              {/* 3 / 5 Spring Burst quick pills */}
              <div role="group" aria-label="Quick card count" className="inline-flex rounded-xl border border-white/15 bg-white/[0.03] p-1">
                {([3, 5] as const).map((n) => (
                  <button
                    key={n}
                    type="button"
                    data-name-quick-count={n}
                    aria-pressed={count === n}
                    onClick={() => quickBurst(n)}
                    className={`toy-press min-h-9 rounded-lg px-3 text-xs font-extrabold transition-colors ${
                      count === n
                        ? "bg-[var(--neon-cyan)] text-[#08101c]"
                        : "text-[#c5cfe6] hover:text-white"
                    }`}
                  >
                    {n} Cards
                  </button>
                ))}
              </div>

              <label className="flex items-center gap-1.5 text-xs font-semibold text-[#c5cfe6]">
                More
                <select
                  aria-label="How many names"
                  value={count}
                  onChange={(e) => {
                    playToyClick();
                    const next = Number(e.target.value);
                    setCount(next);
                    writeUrl(state, next, results);
                  }}
                  className="bg-[var(--bg-secondary)] border border-white/15 rounded-lg px-2 py-1.5 text-sm text-[var(--text-primary)]"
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
                data-name-generate
                className="btn-generate toy-press disabled:opacity-40"
              >
                <span aria-hidden="true">🎲</span>{" "}
                {dealing
                  ? "Dealing cards…"
                  : lockedCount > 0
                    ? `Reroll unlocked (${lockedCount} locked)`
                    : rollCount > 0
                      ? "Deal again"
                      : `Deal ${count} names`}
              </button>
            </div>

            <p className="text-xs text-[#b8c3e0] text-center mt-2.5">
              {size === 0
                ? "Nothing matches these filters — clear one to see results."
                : `${size.toLocaleString("en-US")} possible pairings · lock favorites and reroll the rest`}
            </p>
          </div>

          {/* Spring-Deal Name Cards */}
          <div aria-live="polite" className="order-2 mt-5" data-generator-results>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3" data-name-cards>
              {results.map((r, idx) => {
                const isLocked = lockedKeys.includes(r.key);
                const accents = ["#00e5ff", "#ff2d78", "#ffe234", "#34d399", "#b14eff"];
                const accent = isLocked ? "#ffe234" : accents[idx % accents.length];
                return (
                  <li
                    key={`${r.key}-${isLocked ? "locked" : dealTick}`}
                    data-name-card={idx}
                    className={`${!isLocked && dealTick > 0 ? "toy-spring-card " : ""}relative flex min-h-[126px] flex-col justify-between rounded-2xl border bg-[#111528] p-4 transition-colors`}
                    style={{
                      animationDelay: !isLocked && dealTick > 0 ? `${Math.min(idx, 6) * 45}ms` : undefined,
                      borderColor: isLocked ? "#ffe234" : "rgba(255,255,255,0.12)",
                      boxShadow: isLocked ? "0 0 0 2px rgba(255,226,52,0.45)" : undefined,
                    }}
                  >
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-y-3 left-0 w-1 rounded-r-full"
                      style={{ background: accent }}
                    />
                    <div className="pl-2">
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-xl font-extrabold text-[#f4f7ff] leading-snug" style={{ fontFamily: "var(--font-display)" }}>
                          {r.title}
                        </p>
                        <span className="shrink-0 text-[11px] font-bold text-[#9aa7c7]">
                          #{idx + 1}
                        </span>
                      </div>
                      {r.subtitle && <p className="mt-0.5 text-xs font-semibold text-[#7ceeff]">{r.subtitle}</p>}
                      {r.detail && <p className="mt-1 text-xs text-[#cfd7eb]">{r.detail}</p>}
                    </div>

                    <div className="mt-3 pl-2 flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => toggleLock(r.key)}
                        aria-pressed={isLocked}
                        data-name-lock={idx}
                        className={`toy-press min-h-8 rounded-lg border px-2.5 py-1 text-xs font-bold transition-colors ${
                          isLocked
                            ? "border-[#ffe234] bg-[#ffe234]/18 text-[#ffe234]"
                            : "border-white/15 bg-white/[0.04] text-[#dce4f8] hover:border-[#ffe234]/60"
                        }`}
                      >
                        {isLocked ? "🔒 Locked" : "🔓 Lock"}
                      </button>
                      <button
                        type="button"
                        onClick={() => rerollSlot(idx)}
                        data-name-reroll={idx}
                        aria-label={`Reroll ${r.title}`}
                        className="toy-press min-h-8 rounded-lg border border-white/15 bg-white/[0.04] px-2.5 py-1 text-xs font-bold text-[#dce4f8] hover:border-[var(--neon-cyan)]/60"
                      >
                        🎲 Reroll
                      </button>
                      <button
                        type="button"
                        onClick={() => copySingle(r)}
                        className="toy-press min-h-8 rounded-lg border border-white/15 bg-white/[0.04] px-2.5 py-1 text-xs font-semibold text-[#c5cfe6] hover:border-white/40"
                      >
                        {copiedKey === r.key ? "Copied ✓" : "Copy"}
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>

            <div className="flex flex-wrap items-center justify-center gap-2.5 mt-4">
              <button
                type="button"
                onClick={saveNameCard}
                disabled={cardBusy || dealing}
                data-toy-share-card={TOOL}
                className="toy-press inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-[var(--neon-cyan)]/55 bg-[rgba(0,229,255,0.14)] px-4 py-2 text-sm font-extrabold text-[#7ceeff] hover:bg-[rgba(0,229,255,0.22)] disabled:opacity-50"
              >
                <span aria-hidden="true">📸</span>
                <span>{cardBusy ? "Rendering…" : cardMsg || "Save Name Card PNG"}</span>
              </button>
              <button
                type="button"
                onClick={() => doCopy("copy")}
                data-name-copy-list
                className="toy-press min-h-10 px-4 py-2 rounded-xl text-sm font-bold border border-white/20 bg-white/[0.05] text-[#f4f7ff] hover:border-[var(--neon-cyan)]/50 transition-colors"
              >
                {flash === "copy" ? "List copied ✓" : "Copy full list"}
              </button>
              <button
                type="button"
                onClick={() => doCopy("share")}
                className="toy-press min-h-10 px-4 py-2 rounded-xl text-sm font-semibold border border-white/15 text-[#dce4f8] hover:border-[var(--neon-cyan)]/50 transition-colors"
              >
                {flash === "share" ? "Link copied ✓" : "Copy share link"}
              </button>
            </div>
          </div>

          {/* Filters */}
          <div className="order-3 mt-5 pt-5 border-t border-white/10">
            {randomNameFilters.map((group) => (
              <div key={group.id} className="mb-4 last:mb-0">
                <p className="text-xs font-bold uppercase tracking-widest text-[#b8c3e0] mb-2">{group.label}</p>
                <div className="flex flex-wrap gap-1.5">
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
          heading="Play Next · More Name & World Toys"
        />
      </section>
      <BulkRandomNameExporter />
    </>
  );
}
