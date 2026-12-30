"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { copyText } from "@/lib/clipboard";
import { track } from "@/lib/track";
import { newSeed } from "@/lib/randomGenerators";
import { decodeShareKeys, encodeShareKeys } from "@/lib/generators/shareKeys";
import { countryFilters, countryGenerator } from "@/lib/generators/geo";
import { COUNTRIES, POP_BANDS, type Country } from "@/data/geo/countries";
import type { FilterGroup, FilterState, GeneratorResult } from "./GeneratorUI";
import { launchToyConfetti, prefersReducedMotion } from "@/lib/toy/confetti";
import { playToyClick, playToyTick, playToyWin } from "@/lib/toy/sfx";
import {
  exportToyCardBlob,
  renderCountryPassportCardBlob,
  type CountryPassportEntry,
} from "@/lib/toy/shareCard";
import ToySoundToggle from "@/components/toy/ToySoundToggle";
import ToyPlayNextBar from "@/components/toy/ToyPlayNextBar";
import { TOY_PLAY_NEXT } from "@/data/toyPlayNext";

const TOOL = "random_country_generator";
const PATH = "/random-country-generator";
const COUNTS = [1, 5, 10, 20] as const;
const DEFAULT_COUNT = 1;
const SPIN_DURATION_MS = 380;

const BY_ISO = new Map<string, Country>(COUNTRIES.map((c) => [c.iso, c]));
const POP_LABEL = (band: number) => POP_BANDS.find((p) => p.id === band)?.label ?? "";

const CONTINENT_COLORS: Record<string, string> = {
  Africa: "#f59e0b",
  Asia: "#ff4d6d",
  Europe: "#38bdf8",
  "North America": "#34d399",
  "South America": "#a78bfa",
  Oceania: "#00e5ff",
};

function readUrlState(search: string) {
  const params = new URLSearchParams(search);
  const state: FilterState = {};
  for (const g of countryFilters) {
    const allowed = new Set(g.options.map((o) => o.value));
    const raw = (params.get(g.id) ?? "").split(",").filter((v) => allowed.has(v));
    state[g.id] = g.multi ? raw : raw.slice(0, 1);
  }
  const n = Number(params.get("n"));
  const count = (COUNTS as readonly number[]).includes(n) ? n : DEFAULT_COUNT;
  const keys = decodeShareKeys(params.get("r") ?? "");
  const flagOnly = params.get("flags") === "1";
  return { state, count, keys, flagOnly };
}

const readSearch = () => window.location.search;
const emptySearch = () => "";
function subscribeSearch(callback: () => void) {
  window.addEventListener("popstate", callback);
  return () => window.removeEventListener("popstate", callback);
}

function toPassportEntries(results: readonly GeneratorResult[]): CountryPassportEntry[] {
  return results.map((r) => {
    const c = BY_ISO.get(r.key);
    return {
      iso: r.key,
      name: c?.name ?? r.title,
      flag: c?.flag ?? r.emoji ?? "🌍",
      capital: c?.capital ?? (r.subtitle?.replace(/^Capital:\s*/i, "").split(" · ")[0] || "—"),
      continent: c?.continent ?? (r.subtitle?.split(" · ")[1] || "World"),
      populationLabel: c ? POP_LABEL(c.band) : (r.detail?.replace(/^Population:\s*/i, "") || "—"),
    };
  });
}

export default function RandomCountryGenerator() {
  const search = useSyncExternalStore(subscribeSearch, readSearch, emptySearch);
  const restored = useMemo(() => readUrlState(search), [search]);
  const shared = useMemo(
    () =>
      restored.keys
        .map((key) => countryGenerator.resolve(key, restored.state))
        .filter((r): r is GeneratorResult => Boolean(r)),
    [restored],
  );

  const [stateDraft, setState] = useState<FilterState>();
  const [countDraft, setCount] = useState<number>();
  const [resultDraft, setResults] = useState<GeneratorResult[]>();
  const [usedDraft, setUsed] = useState<string[]>();
  const [reelPreview, setReelPreview] = useState<GeneratorResult | null>(null);
  const [spinning, setSpinning] = useState(false);
  const [rollCount, setRollCount] = useState(0);
  const [landTick, setLandTick] = useState(0);
  const [flash, setFlash] = useState<"" | "copy" | "share">("");
  const [cardBusy, setCardBusy] = useState(false);
  const [cardMsg, setCardMsg] = useState("");
  const [spinLockH, setSpinLockH] = useState<number | null>(null);
  const [flagDraft, setFlagOnly] = useState<boolean>();
  const [revealed, setRevealed] = useState<ReadonlySet<string>>(() => new Set());
  const stageRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef<number>(0);

  const state = stateDraft ?? restored.state;
  const count = countDraft ?? restored.count;
  // Flag-only mode: show just the flag, country name stays hidden until the player taps Reveal.
  const flagOnly = flagDraft ?? restored.flagOnly;
  const isHidden = (key: string) => flagOnly && !revealed.has(key);
  const reveal = (key: string) => {
    playToyClick();
    setRevealed((prev) => new Set(prev).add(key));
    track("generator_flag_reveal", { tool_type: TOOL, locale: "en" });
  };
  const results = resultDraft ?? shared;
  const used = useMemo(() => usedDraft ?? shared.map(({ key }) => key), [usedDraft, shared]);
  const size = useMemo(() => countryGenerator.poolSize(state), [state]);

  // Deterministic SSR preview matching seed 1 (locked by ctr-content-links-434-regression.mjs).
  const preview = useMemo(() => {
    const empty = Object.fromEntries(countryFilters.map((g) => [g.id, [] as string[]]));
    return countryGenerator.generate(empty, DEFAULT_COUNT, [], 1).results;
  }, []);

  const cancelSpin = useCallback(() => {
    if (rafRef.current) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }
  }, []);

  useEffect(() => cancelSpin, [cancelSpin]);

  const writeUrl = useCallback((nextState: FilterState, nextCount: number, nextResults: GeneratorResult[]) => {
    const params = new URLSearchParams();
    for (const g of countryFilters) if (nextState[g.id]?.length) params.set(g.id, nextState[g.id].join(","));
    if (nextCount !== DEFAULT_COUNT) params.set("n", String(nextCount));
    if (nextResults.length) params.set("r", encodeShareKeys(nextResults.map((r) => r.key)));
    if (new URLSearchParams(window.location.search).get("flags") === "1") params.set("flags", "1");
    const qs = params.toString();
    window.history.replaceState(null, "", `${window.location.pathname}${qs ? `?${qs}` : ""}`);
  }, []);

  const finalizeRun = useCallback(
    (st: FilterState, n: number, nextResults: GeneratorResult[], nextUsed: string[]) => {
      setReelPreview(null);
      setSpinning(false);
      setSpinLockH(null);
      setResults(nextResults);
      setUsed(nextUsed);
      setRevealed(new Set());
      setRollCount((c) => c + 1);
      setLandTick((t) => t + 1);
      setCardMsg("");
      writeUrl(st, n, nextResults);
      playToyWin();
      const leadCountry = nextResults[0] ? BY_ISO.get(nextResults[0].key) : null;
      const accent = leadCountry ? CONTINENT_COLORS[leadCountry.continent] ?? "#00e5ff" : "#00e5ff";
      launchToyConfetti({
        originX: 0.5,
        originY: 0.34,
        count: 44,
        colors: [accent, "#f2d388", "#00e5ff", "#34d399", "#eef2ff"],
      });
      track("generate_success", {
        tool_type: TOOL,
        result_count: nextResults.length,
        result_source: "editorial_pool",
        locale: "en",
      });
      track("toy_play_complete", {
        tool_type: TOOL,
        action: "country_passport_stamp",
        result_count: nextResults.length,
        locale: "en",
      });
    },
    [writeUrl],
  );

  const run = useCallback(() => {
    if (size === 0) return;
    cancelSpin();
    playToyClick();
    track("generate_start", { tool_type: TOOL, requested_count: count, locale: "en" });
    const out = countryGenerator.generate(state, count, used, newSeed());
    if (!out.results.length) return;

    if (prefersReducedMotion() || size <= 1) {
      finalizeRun(state, count, out.results, out.used);
      return;
    }

    // Pull up to 10 matching countries for the decelerating globe-stamp reel.
    const decoyDraw = countryGenerator.generate(state, Math.min(10, size), [], newSeed()).results;
    const targetLead = out.results[0];
    const sequence = [...decoyDraw.filter((r) => r.key !== targetLead.key).slice(0, 10), targetLead];

    const measuredH = stageRef.current?.offsetHeight ?? 0;
    if (measuredH > 0) setSpinLockH(measuredH);
    setSpinning(true);
    setCardMsg("");
    const start = performance.now();
    let lastIdx = -1;

    const tick = (now: number) => {
      const elapsed = now - start;
      const t = Math.min(1, elapsed / SPIN_DURATION_MS);
      const eased = 1 - Math.pow(1 - t, 3);
      const idx = Math.min(sequence.length - 1, Math.floor(eased * sequence.length));
      if (idx !== lastIdx) {
        lastIdx = idx;
        setReelPreview(sequence[idx]);
        if (idx < sequence.length - 1) playToyTick(t);
      }
      if (t < 1) {
        rafRef.current = window.requestAnimationFrame(tick);
      } else {
        rafRef.current = 0;
        finalizeRun(state, count, out.results, out.used);
      }
    };

    rafRef.current = window.requestAnimationFrame(tick);
  }, [size, cancelSpin, count, state, used, finalizeRun]);

  const toggle = useCallback(
    (group: FilterGroup, value: string) => {
      cancelSpin();
      setSpinning(false);
      setReelPreview(null);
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
    [cancelSpin, state, count, writeUrl],
  );

  const shown = results.length ? results : [];
  const exportTargets = shown.length ? shown : preview;
  const resultText = exportTargets.map((r) => [r.title, r.subtitle, r.detail].filter(Boolean).join(" — ")).join("\n");

  const doCopy = async (what: "copy" | "share") => {
    playToyClick();
    const ok = await copyText(what === "copy" ? resultText : window.location.href);
    if (!ok) return;
    setFlash(what);
    window.setTimeout(() => setFlash(""), 1500);
    track(what === "copy" ? "copy_result" : "share_click", { tool_type: TOOL, locale: "en" });
  };

  const savePassportCard = async () => {
    if (cardBusy || spinning || !exportTargets.length) return;
    playToyClick();
    setCardBusy(true);
    try {
      const entries = toPassportEntries(exportTargets);
      const blob = await renderCountryPassportCardBlob({
        countries: entries,
        rollCount,
      });
      const lead = entries[0];
      const res = await exportToyCardBlob(
        blob,
        `passport-${lead.iso.toLowerCase()}-${Date.now()}.png`,
        `🌍 My random destination: ${lead.flag} ${lead.name} (${lead.capital}) — https://randomtopics.app${PATH}`,
      );
      if (res.status === "native" || res.status === "downloaded" || res.status === "copied_and_downloaded") {
        playToyWin();
        setCardMsg(res.status === "copied_and_downloaded" ? "Passport copied & saved ✓" : "1080×1350 passport saved ✓");
        window.setTimeout(() => setCardMsg(""), 2400);
        track("toy_share_card", { tool_type: TOOL, share_method: res.status, locale: "en" });
      }
    } finally {
      setCardBusy(false);
    }
  };

  const chip = (active: boolean) =>
    `toy-press text-sm px-3.5 py-1.5 rounded-lg border transition-all ${
      active
        ? "border-[var(--neon-cyan)] text-[var(--neon-cyan)] bg-[rgba(0,229,255,0.08)]"
        : "border-[rgba(255,255,255,0.08)] text-[var(--text-secondary)] hover:border-[var(--neon-cyan)]/40"
    }`;

  const spotlight = reelPreview ?? (shown.length === 1 ? shown[0] : null);
  const spotlightCountry = spotlight ? BY_ISO.get(spotlight.key) : null;
  const spotlightAccent = spotlightCountry ? CONTINENT_COLORS[spotlightCountry.continent] ?? "#00e5ff" : "#00e5ff";

  return (
    <section id="tool" className="max-w-4xl mx-auto px-4 sm:px-6 scroll-mt-20">
      <div className="glass-card p-5 sm:p-8 flex flex-col">
        {/* Primary action stays first so Generate / Generate again is always above the fold and clear of bottom adhesion bars on mobile & desktop. */}
        <div className="order-1">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1 text-xs font-semibold text-[var(--text-secondary)]">
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                className={`h-4 w-4 text-[var(--neon-cyan)] ${spinning ? "toy-globe-spin" : ""}`}
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <circle cx="12" cy="12" r="9" />
                <path d="M3.6 9h16.8M3.6 15h16.8M12 3a13 13 0 0 1 0 18M12 3a13 13 0 0 0 0 18" />
              </svg>
              <span>{spinning ? "Spinning globe…" : rollCount > 0 ? `World Passport · Stamp #${rollCount}` : "World Passport · 195 UN Nations"}</span>
            </div>
            <ToySoundToggle toolType={TOOL} locale="en" />
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <label className="flex items-center gap-2 text-sm text-[var(--text-secondary)]">
              How many
              <select
                value={count}
                onChange={(e) => {
                  playToyClick();
                  const next = Number(e.target.value);
                  setCount(next);
                  writeUrl(state, next, results);
                }}
                className="bg-[var(--bg-secondary)] border border-white/10 rounded-lg px-2 py-1.5 text-[var(--text-primary)]"
              >
                {COUNTS.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </label>
            <button
              type="button"
              aria-pressed={flagOnly}
              data-country-flag-only={flagOnly ? "true" : "false"}
              onClick={() => {
                playToyClick();
                const next = !flagOnly;
                setFlagOnly(next);
                setRevealed(new Set());
                const params = new URLSearchParams(window.location.search);
                if (next) params.set("flags", "1");
                else params.delete("flags");
                const qs = params.toString();
                window.history.replaceState(null, "", `${window.location.pathname}${qs ? `?${qs}` : ""}`);
                track("generator_flag_only_toggle", { tool_type: TOOL, locale: "en", enabled: next ? "1" : "0" });
              }}
              className={`toy-press inline-flex min-h-10 items-center gap-1.5 rounded-xl border px-3.5 py-2 text-sm font-semibold transition-colors ${
                flagOnly
                  ? "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.12)] text-[var(--neon-cyan)]"
                  : "border-white/15 text-[var(--text-secondary)] hover:border-[var(--neon-cyan)]/50"
              }`}
            >
              <span aria-hidden="true">🏁</span> Flags only{flagOnly ? " ✓" : ""}
            </button>
            <button type="button" onClick={run} disabled={size === 0} data-country-spin className="btn-generate toy-press disabled:opacity-40">
              <span aria-hidden="true">🌍</span> {spinning ? "Spinning…" : shown.length ? "Generate again" : "Generate"}
            </button>
          </div>
          <p className="text-xs text-[var(--text-muted)] text-center mt-2.5">
            {size === 0
              ? "Nothing matches these filters — clear one to see results."
              : `${size.toLocaleString("en-US")} possible results · no repeats until you've seen them all`}
          </p>
        </div>

        <div ref={stageRef} aria-live="polite" className="order-2 mt-5" data-generator-results data-country-spinning={spinning ? "true" : "false"}>
          {spinning && spotlight ? (
            <div
              style={spinLockH ? { minHeight: `${spinLockH}px` } : undefined}
              className="min-h-[212px] rounded-2xl border border-[var(--neon-cyan)]/45 bg-white/[0.03] p-5 sm:p-6 flex flex-col sm:flex-row items-center gap-5 overflow-hidden shadow-[0_0_24px_rgba(0,229,255,0.14)]"
            >
              <div
                className="flex h-20 w-20 sm:h-24 sm:w-24 shrink-0 items-center justify-center rounded-2xl text-5xl sm:text-6xl"
                style={{ background: `${spotlightAccent}22`, border: `1px solid ${spotlightAccent}66` }}
                aria-hidden="true"
              >
                {spotlight.emoji ?? "🌍"}
              </div>
              <div className="min-w-0 flex-1 text-center sm:text-left">
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[var(--neon-cyan)]">
                  Spinning world globe…
                </p>
                <p className="mt-1 text-2xl sm:text-3xl font-extrabold text-[var(--text-primary)] break-words" style={{ fontFamily: "var(--font-display)" }}>
                  {flagOnly ? "Which country is this?" : spotlight.title}
                </p>
                {!flagOnly && spotlight.subtitle && <p className="mt-1 text-sm text-[var(--text-secondary)]">{spotlight.subtitle}</p>}
              </div>
            </div>
          ) : shown.length === 0 ? (
            <div className="min-h-[196px] rounded-2xl border border-white/10 bg-white/[0.025] p-5 sm:p-6 flex flex-col justify-center text-center">
              <p className="text-[var(--text-muted)] text-sm mb-3">
                Pick your filters (or leave them on All) and press Generate.
              </p>
              {preview.length > 0 && (
                <ul className="text-left max-w-md mx-auto space-y-2 opacity-90">
                  {preview.map((r) => (
                    <li key={r.key} className="rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-[var(--text-secondary)]">
                      <strong className="text-base text-[var(--text-primary)]">
                        {r.emoji ? `${r.emoji} ` : ""}{r.title}
                      </strong>
                      {r.subtitle ? <span className="block text-xs text-[var(--neon-cyan)] mt-0.5">{r.subtitle}</span> : null}
                      {r.detail ? <span className="block text-xs text-[var(--text-muted)] mt-0.5">{r.detail}</span> : null}
                    </li>
                  ))}
                </ul>
              )}
              <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={savePassportCard}
                  disabled={cardBusy}
                  data-toy-share-card={TOOL}
                  className="toy-press inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-[#f2d388]/45 bg-[#f2d388]/10 px-4 py-2 text-xs font-bold text-[#f2d388] hover:bg-[#f2d388]/20 disabled:opacity-50"
                >
                  <span aria-hidden="true">📸</span>
                  <span>{cardBusy ? "Rendering…" : cardMsg || "Save 1080×1350 passport"}</span>
                </button>
              </div>
            </div>
          ) : shown.length === 1 && spotlight ? (
            <article
              key={`country-stamp-${landTick}-${spotlight.key}`}
              className="toy-stamp-fly toy-winner-glow min-h-[196px] relative rounded-2xl border border-[var(--neon-cyan)]/40 bg-white/[0.03] p-5 sm:p-6 overflow-hidden"
              style={{ background: `linear-gradient(135deg, ${spotlightAccent}1c, rgba(255,255,255,0.02) 65%)` }}
            >
              <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5">
                <div
                  className={`flex shrink-0 items-center justify-center rounded-2xl shadow-inner ${flagOnly ? "h-32 w-32 sm:h-36 sm:w-36 text-8xl" : "h-20 w-20 sm:h-24 sm:w-24 text-5xl sm:text-6xl"}`}
                  style={{ background: `${spotlightAccent}22`, border: `1px solid ${spotlightAccent}66` }}
                  aria-hidden="true"
                >
                  {spotlight.emoji ?? "🌍"}
                </div>
                <div className="min-w-0 flex-1 text-center sm:text-left">
                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                    <span className="inline-flex items-center rounded-full border border-[#f2d388]/55 bg-[#f2d388]/15 px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-[#f2d388]">
                      ✦ Passport Stamp{isHidden(spotlight.key) ? "" : ` · ${spotlight.key}`}
                    </span>
                    {spotlightCountry && !isHidden(spotlight.key) && (
                      <span
                        className="inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold"
                        style={{ background: `${spotlightAccent}24`, color: spotlightAccent }}
                      >
                        {spotlightCountry.continent}
                      </span>
                    )}
                  </div>
                  {isHidden(spotlight.key) ? (
                    <div className="mt-2" data-country-flag-hidden="true">
                      <p className="text-2xl sm:text-3xl font-extrabold text-[var(--text-primary)]" style={{ fontFamily: "var(--font-display)" }}>
                        Which country is this?
                      </p>
                      <button
                        type="button"
                        onClick={() => reveal(spotlight.key)}
                        className="toy-press mt-2 inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-[var(--neon-cyan)]/50 bg-[rgba(0,229,255,0.1)] px-4 py-2 text-sm font-bold text-[var(--neon-cyan)]"
                      >
                        👀 Reveal country
                      </button>
                    </div>
                  ) : (
                    <>
                      <p className="mt-2 text-2xl sm:text-3xl font-extrabold text-[var(--text-primary)] break-words" style={{ fontFamily: "var(--font-display)" }}>
                        <strong>{spotlight.emoji ? `${spotlight.emoji} ` : ""}{spotlight.title}</strong>
                      </p>
                      {spotlight.subtitle && <p className="mt-1 text-sm font-semibold text-[var(--neon-cyan)]">{spotlight.subtitle}</p>}
                      {spotlight.detail && <p className="mt-1 text-sm text-[var(--text-secondary)]">{spotlight.detail}</p>}
                    </>
                  )}
                  <div className="mt-3.5 flex flex-wrap items-center justify-center sm:justify-start gap-2.5">
                    {!isHidden(spotlight.key) && <a
                      href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(spotlight.title)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => { playToyClick(); track("outbound_click", { tool_type: TOOL, locale: "en", link_target: "google_maps" }); }}
                      className="toy-press inline-flex items-center gap-1.5 rounded-xl border border-[var(--neon-cyan)]/40 bg-[rgba(0,229,255,0.08)] px-3.5 py-1.5 text-xs font-semibold text-[var(--neon-cyan)] hover:bg-[rgba(0,229,255,0.16)] transition-colors"
                    >
                      🗺️ View on Map ↗
                    </a>}
                    <button
                      type="button"
                      onClick={savePassportCard}
                      disabled={cardBusy}
                      data-toy-share-card={TOOL}
                      className="toy-press inline-flex items-center gap-1.5 rounded-xl border border-[#f2d388]/50 bg-[#f2d388]/12 px-3.5 py-1.5 text-xs font-bold text-[#f2d388] hover:bg-[#f2d388]/22 disabled:opacity-50"
                    >
                      <span aria-hidden="true">📸</span>
                      <span>{cardBusy ? "Rendering…" : cardMsg || "Save 1080×1350 passport"}</span>
                    </button>
                  </div>
                </div>
              </div>
            </article>
          ) : (
            <ul className="divide-y divide-white/5 rounded-2xl border border-white/10 bg-white/[0.02]">
              {shown.map((r, idx) => (
                <li
                  key={`${r.key}-${landTick}`}
                  className="toy-stamp-fly px-4 sm:px-5 py-3"
                  style={{ animationDelay: `${Math.min(idx, 8) * 35}ms` }}
                >
                  {isHidden(r.key) ? (
                    <div className="flex items-center gap-4" data-country-flag-hidden="true">
                      <span className="text-5xl leading-none" role="img" aria-label={`Flag #${idx + 1}`}>{r.emoji ?? "🏳️"}</span>
                      <button
                        type="button"
                        onClick={() => reveal(r.key)}
                        className="toy-press inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-[var(--neon-cyan)]/45 px-3.5 py-1.5 text-sm font-semibold text-[var(--neon-cyan)]"
                      >
                        👀 Reveal
                      </button>
                    </div>
                  ) : (
                    <>
                      <p className="text-lg font-semibold text-[var(--text-primary)]" style={{ fontFamily: "var(--font-display)" }}>
                        <strong>{r.emoji ? `${r.emoji} ` : ""}{r.title}</strong>
                        {r.subtitle && <span className="text-xs font-normal text-[var(--neon-cyan)] ml-2 align-middle">{r.subtitle}</span>}
                      </p>
                      {r.detail && <p className="text-sm text-[var(--text-secondary)] mt-0.5 whitespace-pre-line">{r.detail}</p>}
                    </>
                  )}
                  <div className={`mt-2 flex flex-wrap items-center gap-2 ${isHidden(r.key) ? "hidden" : ""}`}>
                    <a
                      href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(r.title)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="toy-press inline-flex items-center gap-1 rounded-lg border border-white/15 px-3 py-1 text-xs text-[var(--neon-cyan)] hover:border-[var(--neon-cyan)]/50 transition-colors"
                    >
                      🗺️ View on Map ↗
                    </a>
                  </div>
                </li>
              ))}
            </ul>
          )}

          <div className="flex flex-wrap items-center justify-center gap-3 mt-4">
            {shown.length > 1 && (
              <button
                type="button"
                onClick={savePassportCard}
                disabled={cardBusy}
                data-toy-share-card={TOOL}
                className="toy-press inline-flex items-center gap-1.5 rounded-xl border border-[#f2d388]/50 bg-[#f2d388]/12 px-4 py-2.5 text-sm font-bold text-[#f2d388] hover:bg-[#f2d388]/22 disabled:opacity-50"
              >
                <span aria-hidden="true">📸</span>
                <span>{cardBusy ? "Rendering…" : cardMsg || "Save 1080×1350 passport"}</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => doCopy("copy")}
              disabled={spinning}
              className="toy-press px-5 py-2.5 rounded-xl text-sm border border-white/10 text-[var(--text-secondary)] hover:border-[var(--neon-cyan)]/50 transition-colors disabled:opacity-50"
            >
              {flash === "copy" ? "Copied ✓" : "Copy results"}
            </button>
            <button
              type="button"
              onClick={() => doCopy("share")}
              disabled={spinning}
              className="toy-press px-5 py-2.5 rounded-xl text-sm border border-white/10 text-[var(--text-secondary)] hover:border-[var(--neon-cyan)]/50 transition-colors disabled:opacity-50"
            >
              {flash === "share" ? "Link copied ✓" : "Copy share link"}
            </button>
          </div>
        </div>

        <div className="order-3 mt-5 pt-5 border-t border-white/5">
          {countryFilters.map((group) => (
            <div key={group.id} className="mb-4 last:mb-0">
              <p className="text-xs uppercase tracking-widest text-[var(--text-muted)] mb-2">{group.label}</p>
              <div className="flex flex-wrap gap-2">
                {group.multi && (
                  <button
                    type="button"
                    onClick={() => toggle(group, "")}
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
                      onClick={() => toggle(group, o.value)}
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
        heading="Play Next · Spin Another Toy"
      />
    </section>
  );
}
