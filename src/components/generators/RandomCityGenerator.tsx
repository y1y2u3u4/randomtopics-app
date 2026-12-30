"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { copyText } from "@/lib/clipboard";
import { track } from "@/lib/track";
import { newSeed } from "@/lib/randomGenerators";
import { decodeShareKeys, encodeShareKeys } from "@/lib/generators/shareKeys";
import { cityFilters, cityGenerator } from "@/lib/generators/geo";
import { CITIES, type City } from "@/data/geo/cities";
import { CONTINENTS } from "@/data/geo/countries";
import type { FilterGroup, FilterState, GeneratorResult } from "./GeneratorUI";
import ToySoundToggle from "@/components/toy/ToySoundToggle";
import ToyPlayNextBar from "@/components/toy/ToyPlayNextBar";
import { TOY_PLAY_NEXT } from "@/data/toyPlayNext";
import { launchToyConfetti, prefersReducedMotion } from "@/lib/toy/confetti";
import { playToyClick, playToyStamp, playToyTick, playToyWin } from "@/lib/toy/sfx";
import { exportToyCardBlob, renderCityPassportCardBlob } from "@/lib/toy/shareCard";

const TOOL = "random_city_generator";
const PATH = "/random-city-generator";
const COUNTS = [1, 5, 10, 20] as const;
const DEFAULT_COUNT = 1;
const SPIN_MS = 360;
const WISHLIST_KEY = "rt_city_wishlist_v1";

const CITY_BY_ID = new Map<string, City>(CITIES.map((c) => [c.id, c]));

const CONTINENT_ACCENT: Record<string, string> = {
  Africa: "#f59e0b",
  Asia: "#ff4d6d",
  Europe: "#38bdf8",
  "North America": "#34d399",
  "South America": "#a78bfa",
  Oceania: "#00e5ff",
};

function cityAirportCode(name: string): string {
  const letters = name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^A-Za-z]/g, "").toUpperCase();
  return (letters.slice(0, 3) || "WLD").padEnd(3, "X");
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

const readSearch = () => window.location.search;
const emptySearch = () => "";
function subscribeSearch(callback: () => void) {
  window.addEventListener("popstate", callback);
  return () => window.removeEventListener("popstate", callback);
}

// Wishlist store backed by localStorage (SSR-safe 0 CLS)
const wishlistListeners = new Set<() => void>();
let cachedWishlistRaw: string | null = null;
let cachedWishlistIds: string[] = [];

function getWishlistIds(): string[] {
  if (typeof window === "undefined") return EMPTY_WISHLIST;
  try {
    const raw = window.localStorage.getItem(WISHLIST_KEY) ?? "";
    if (raw === cachedWishlistRaw) return cachedWishlistIds;
    cachedWishlistRaw = raw;
    const parsed = raw ? JSON.parse(raw) : [];
    cachedWishlistIds = Array.isArray(parsed)
      ? parsed.filter((x): x is string => typeof x === "string" && CITY_BY_ID.has(x)).slice(0, 40)
      : [];
    return cachedWishlistIds;
  } catch {
    return EMPTY_WISHLIST;
  }
}

const EMPTY_WISHLIST: string[] = [];
const getServerWishlist = () => EMPTY_WISHLIST;

function subscribeWishlist(cb: () => void) {
  wishlistListeners.add(cb);
  return () => {
    wishlistListeners.delete(cb);
  };
}

function saveWishlistIds(next: string[]) {
  const unique = [...new Set(next)].filter((id) => CITY_BY_ID.has(id)).slice(0, 40);
  const raw = JSON.stringify(unique);
  cachedWishlistRaw = raw;
  cachedWishlistIds = unique;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(WISHLIST_KEY, raw);
    } catch {
      /* storage unavailable */
    }
  }
  wishlistListeners.forEach((fn) => fn());
}

export default function RandomCityGenerator() {
  const search = useSyncExternalStore(subscribeSearch, readSearch, emptySearch);
  const wishlistIds = useSyncExternalStore(subscribeWishlist, getWishlistIds, getServerWishlist);
  const restored = useMemo(() => readUrlState(search), [search]);
  const shared = useMemo(
    () =>
      restored.keys
        .map((key) => cityGenerator.resolve(key, restored.state))
        .filter((r): r is GeneratorResult => Boolean(r)),
    [restored],
  );

  // Deterministic SSR initial city for 0 CLS
  const initialCity = useMemo(() => {
    const empty = Object.fromEntries(cityFilters.map((g) => [g.id, [] as string[]]));
    return cityGenerator.generate(empty, 1, [], 1).results;
  }, []);

  const [stateDraft, setState] = useState<FilterState>();
  const [countDraft, setCount] = useState<number>();
  const [resultDraft, setResults] = useState<GeneratorResult[]>();
  const [usedDraft, setUsed] = useState<string[]>();
  const [lockedKeys, setLockedKeys] = useState<string[]>([]);
  const [reelPreview, setReelPreview] = useState<GeneratorResult | null>(null);
  const [spinning, setSpinning] = useState(false);
  const [rollCount, setRollCount] = useState(0);
  const [stampTick, setStampTick] = useState(0);
  const [flash, setFlash] = useState<"" | "copy" | "share" | "wish">("");
  const [cardBusy, setCardBusy] = useState(false);
  const [cardMsg, setCardMsg] = useState("");
  const rafRef = useRef<number>(0);

  const state = stateDraft ?? restored.state;
  const count = countDraft ?? restored.count;
  const results = resultDraft ?? (shared.length > 0 ? shared : initialCity);
  const used = useMemo(() => usedDraft ?? results.map(({ key }) => key), [usedDraft, results]);
  const size = useMemo(() => cityGenerator.poolSize(state), [state]);

  const cancelSpin = useCallback(() => {
    if (rafRef.current) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }
  }, []);

  useEffect(() => cancelSpin, [cancelSpin]);

  const writeUrl = useCallback((nextState: FilterState, nextCount: number, nextResults: GeneratorResult[]) => {
    const params = new URLSearchParams();
    for (const g of cityFilters) if (nextState[g.id]?.length) params.set(g.id, nextState[g.id].join(","));
    if (nextCount !== DEFAULT_COUNT) params.set("n", String(nextCount));
    if (nextResults.length) params.set("r", encodeShareKeys(nextResults.map((r) => r.key)));
    const qs = params.toString();
    window.history.replaceState(null, "", `${window.location.pathname}${qs ? `?${qs}` : ""}`);
  }, []);

  const finalizeRun = useCallback(
    (st: FilterState, n: number, nextResults: GeneratorResult[], nextUsed: string[]) => {
      setReelPreview(null);
      setSpinning(false);
      setResults(nextResults);
      setUsed(nextUsed);
      setRollCount((c) => c + 1);
      setStampTick((t) => t + 1);
      setCardMsg("");
      writeUrl(st, n, nextResults);
      playToyStamp();
      playToyWin();
      const lead = nextResults[0] ? CITY_BY_ID.get(nextResults[0].key) : null;
      const accent = lead ? CONTINENT_ACCENT[lead.continent] ?? "#00e5ff" : "#00e5ff";
      launchToyConfetti({
        originX: 0.5,
        originY: 0.34,
        count: 42,
        colors: [accent, "#f2d388", "#00e5ff", "#eef2ff"],
      });
      track("generate_success", {
        tool_type: TOOL,
        result_count: nextResults.length,
        result_source: "editorial_pool",
        locale: "en",
      });
      track("toy_play_complete", {
        tool_type: TOOL,
        action: "city_boarding_stamp",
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

    const lockedItems = count > 1 ? results.filter((r) => lockedKeys.includes(r.key)) : [];
    const need = Math.max(0, count - lockedItems.length);
    const out = need > 0
      ? cityGenerator.generate(state, need, [...used, ...lockedItems.map((r) => r.key)], newSeed())
      : { results: [], used };
    const nextResults = count > 1 ? [...lockedItems, ...out.results].slice(0, count) : out.results;
    if (!nextResults.length) return;

    if (prefersReducedMotion() || size <= 1 || typeof window === "undefined") {
      finalizeRun(state, count, nextResults, out.used);
      return;
    }

    const decoys = cityGenerator.generate(state, Math.min(9, size), [], newSeed()).results;
    const lead = nextResults[0];
    const sequence = [...decoys.filter((r) => r.key !== lead.key).slice(0, 8), lead];

    setSpinning(true);
    setCardMsg("");
    const start = performance.now();
    let lastIdx = -1;

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / SPIN_MS);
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
        finalizeRun(state, count, nextResults, out.used);
      }
    };
    rafRef.current = window.requestAnimationFrame(tick);
  }, [size, cancelSpin, count, results, lockedKeys, state, used, finalizeRun]);

  const toggleFilter = useCallback(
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
      setUsed([]);
      const fresh = cityGenerator.generate(next, count, [], newSeed()).results;
      setResults(fresh);
      writeUrl(next, count, fresh);
      track("filter_select", { tool_type: TOOL, filter_name: group.id, filter_value: value || "all", locale: "en" });
    },
    [cancelSpin, state, count, writeUrl],
  );

  const toggleWishlist = (cityId: string) => {
    playToyClick();
    if (wishlistIds.includes(cityId)) {
      saveWishlistIds(wishlistIds.filter((id) => id !== cityId));
    } else {
      saveWishlistIds([cityId, ...wishlistIds]);
    }
  };

  const toggleLock = (key: string) => {
    playToyClick();
    setLockedKeys((prev) => (prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]));
  };

  const activeResult = reelPreview ?? results[0];
  const activeCity = activeResult ? CITY_BY_ID.get(activeResult.key) : undefined;
  const activeAccent = activeCity ? CONTINENT_ACCENT[activeCity.continent] ?? "#00e5ff" : "#00e5ff";

  const resultText = results.map((r) => [r.title, r.subtitle, r.detail].filter(Boolean).join(" — ")).join("\n");

  const doCopy = async (what: "copy" | "share") => {
    playToyClick();
    const ok = await copyText(what === "copy" ? resultText : window.location.href);
    if (!ok) return;
    setFlash(what);
    window.setTimeout(() => setFlash(""), 1500);
    track(what === "copy" ? "copy_result" : "share_click", { tool_type: TOOL, locale: "en" });
  };

  const copyWishlist = async () => {
    if (!wishlistIds.length) return;
    playToyClick();
    const lines = wishlistIds
      .map((id) => CITY_BY_ID.get(id))
      .filter((c): c is City => Boolean(c))
      .map((c) => `${c.flag} ${c.name}, ${c.country} (${c.continent})`);
    if (await copyText(lines.join("\n"))) {
      setFlash("wish");
      window.setTimeout(() => setFlash(""), 1500);
      track("copy_result", { tool_type: TOOL, locale: "en" });
    }
  };

  const savePassportCard = async () => {
    if (cardBusy || spinning || !activeCity) return;
    playToyClick();
    setCardBusy(true);
    try {
      const extras = results
        .slice(1, 4)
        .map((r) => CITY_BY_ID.get(r.key))
        .filter((c): c is City => Boolean(c))
        .map((c) => ({ name: c.name, flag: c.flag, country: c.country }));
      const blob = await renderCityPassportCardBlob({
        city: activeCity.name,
        country: activeCity.country,
        continent: activeCity.continent,
        flag: activeCity.flag,
        capital: activeCity.capital,
        code: cityAirportCode(activeCity.name),
        rollCount: Math.max(1, rollCount),
        wishlistCount: wishlistIds.length,
        extraCities: extras,
      });
      const res = await exportToyCardBlob(
        blob,
        `boarding-pass-${activeCity.id.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${Date.now()}.png`,
        `✈️ Next stop: ${activeCity.flag} ${activeCity.name}, ${activeCity.country} — https://randomtopics.app${PATH}`,
      );
      if (res.status === "native" || res.status === "downloaded" || res.status === "copied_and_downloaded") {
        playToyWin();
        setCardMsg(res.status === "copied_and_downloaded" ? "Ticket copied & saved ✓" : "1080×1350 ticket saved ✓");
        window.setTimeout(() => setCardMsg(""), 2400);
        track("toy_share_card", { tool_type: TOOL, share_method: res.status, locale: "en" });
      }
    } finally {
      setCardBusy(false);
    }
  };

  const continentGroup = cityFilters[0];
  const countryGroup = cityFilters[1];
  const typeGroup = cityFilters[2];
  const capitalsOnly = (state.type?.[0] ?? "any") === "capital";

  const chip = (active: boolean) =>
    `toy-press text-xs sm:text-sm px-3 py-1.5 rounded-lg border font-semibold transition-all ${
      active
        ? "border-[var(--neon-cyan)] text-[var(--neon-cyan)] bg-[rgba(0,229,255,0.12)]"
        : "border-white/15 text-[#c5cfe6] hover:border-[var(--neon-cyan)]/45 hover:text-[#f4f7ff]"
    }`;

  return (
    <section id="tool" className="max-w-4xl mx-auto px-4 sm:px-6 scroll-mt-20" data-city-studio>
      <div className="glass-card p-5 sm:p-8 flex flex-col">
        {/* Top bar + Primary Stamp CTA */}
        <div className="order-1">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#f2d388]/45 bg-[#f2d388]/12 px-3.5 py-1 text-xs font-extrabold text-[#f2d388]">
              <span aria-hidden="true">✈️</span>
              <span>{spinning ? "Clearing flight gate…" : `Boarding Pass · ${CITIES.length} World Cities`}</span>
            </span>
            <ToySoundToggle toolType={TOOL} locale="en" />
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <label className="flex items-center gap-2 text-sm font-semibold text-[#c5cfe6]">
              How many
              <select
                value={count}
                onChange={(e) => {
                  playToyClick();
                  const next = Number(e.target.value);
                  setCount(next);
                  writeUrl(state, next, results);
                }}
                className="bg-[var(--bg-secondary)] border border-white/15 rounded-lg px-2.5 py-1.5 text-[var(--text-primary)]"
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
              data-city-generate
              className="btn-generate toy-press disabled:opacity-40"
            >
              <span aria-hidden="true">🛫</span>{" "}
              {spinning ? "Stamping pass…" : rollCount > 0 ? "Stamp next city" : "Draw random city"}
            </button>
          </div>

          {/* Fast Continent Filter Strip */}
          <div className="mt-4 flex flex-wrap items-center justify-center gap-1.5" role="group" aria-label="Continent filter">
            <button
              type="button"
              onClick={() => toggleFilter(continentGroup, "")}
              aria-pressed={(state.where ?? []).length === 0}
              className={chip((state.where ?? []).length === 0)}
            >
              All Continents
            </button>
            {CONTINENTS.map((cont) => {
              const active = (state.where ?? []).includes(cont);
              return (
                <button
                  key={cont}
                  type="button"
                  onClick={() => toggleFilter(continentGroup, cont)}
                  aria-pressed={active}
                  className={chip(active)}
                >
                  {cont}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => toggleFilter(typeGroup, capitalsOnly ? "any" : "capital")}
              aria-pressed={capitalsOnly}
              className={`toy-press text-xs sm:text-sm px-3 py-1.5 rounded-lg border font-bold transition-all ${
                capitalsOnly
                  ? "border-[#f2d388] bg-[#f2d388]/18 text-[#f2d388]"
                  : "border-white/15 text-[#c5cfe6] hover:border-[#f2d388]/50"
              }`}
            >
              ★ Capitals only
            </button>
          </div>

          <p className="text-xs text-[#b8c3e0] text-center mt-2.5">
            {size === 0
              ? "Nothing matches these filters — clear a continent or country filter."
              : `${size.toLocaleString("en-US")} matching cities · no repeats until you've visited them all`}
          </p>
        </div>

        {/* Boarding-Pass Spotlight or Multi-City Itinerary */}
        <div aria-live="polite" className="order-2 mt-5" data-generator-results>
          {results.length === 0 ? (
            <div className="min-h-[248px] rounded-2xl border border-white/10 bg-white/[0.02] p-6 flex items-center justify-center text-sm text-[#b8c3e0]">
              No cities match these filters — clear one above.
            </div>
          ) : results.length === 1 && activeCity ? (
            <article
              key={`boarding-${stampTick}-${activeCity.id}`}
              data-city-boarding-pass
              className="relative min-h-[248px] overflow-hidden rounded-2xl border border-[#f2d388]/45 bg-gradient-to-br from-[#121c38] via-[#10162c] to-[#0a0f1f] p-5 sm:p-6 shadow-[0_12px_32px_rgba(0,0,0,0.4)]"
            >
              {/* Top Boarding Pass Header */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-dashed border-[#f2d388]/30 pb-3">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#f2d388]">
                    Boarding Pass
                  </span>
                  <span className="rounded-md bg-white/10 px-2 py-0.5 text-[11px] font-extrabold tracking-widest text-[#eef2ff]">
                    {cityAirportCode(activeCity.name)}
                  </span>
                </div>
                <span
                  key={`stamp-${stampTick}`}
                  className={`${stampTick > 0 && !spinning ? "toy-boarding-stamp " : ""}inline-flex items-center gap-1 rounded-full border-2 border-dashed border-[#fb7185]/80 bg-[#fb7185]/15 px-3 py-0.5 text-[11px] font-black uppercase tracking-widest text-[#fda4af]`}
                >
                  ✦ {spinning ? "BOARDING…" : `STAMPED #${Math.max(1, rollCount)}`}
                </span>
              </div>

              <div className="mt-4 flex flex-col sm:flex-row items-center sm:items-start gap-5">
                <div
                  className="flex h-20 w-20 sm:h-24 sm:w-24 shrink-0 flex-col items-center justify-center rounded-2xl border shadow-inner"
                  style={{ background: `${activeAccent}22`, borderColor: `${activeAccent}66` }}
                >
                  <span className="text-4xl sm:text-5xl leading-none" aria-hidden="true">
                    {activeCity.flag}
                  </span>
                  <span className="mt-1 text-[10px] font-extrabold tracking-widest text-[#eef2ff]">
                    {activeCity.iso}
                  </span>
                </div>

                <div className="min-w-0 flex-1 text-center sm:text-left">
                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-1.5">
                    <span
                      className="inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-extrabold"
                      style={{ background: `${activeAccent}28`, color: "#eef2ff", border: `1px solid ${activeAccent}66` }}
                    >
                      {activeCity.continent}
                    </span>
                    {activeCity.capital && (
                      <span className="inline-flex items-center rounded-full border border-[#f2d388]/60 bg-[#f2d388]/18 px-2.5 py-0.5 text-[11px] font-extrabold text-[#f2d388]">
                        ★ National Capital
                      </span>
                    )}
                  </div>

                  <p
                    className="mt-2 text-3xl sm:text-4xl font-extrabold text-[#ffffff] break-words"
                    style={{ fontFamily: "var(--font-display)" }}
                    data-city-spotlight-name
                  >
                    {activeCity.name}
                  </p>
                  <p className="mt-1 text-sm font-semibold text-[#7ceeff]">
                    {activeCity.flag} {activeCity.country}
                  </p>

                  <div className="mt-4 flex flex-wrap items-center justify-center sm:justify-start gap-2">
                    <button
                      type="button"
                      onClick={() => toggleWishlist(activeCity.id)}
                      aria-pressed={wishlistIds.includes(activeCity.id)}
                      data-city-wishlist-toggle={activeCity.id}
                      className={`toy-press inline-flex min-h-9 items-center gap-1.5 rounded-xl border px-3.5 py-1.5 text-xs font-extrabold transition-colors ${
                        wishlistIds.includes(activeCity.id)
                          ? "border-[#ff2d78] bg-[#ff2d78]/20 text-[#ff8ab5]"
                          : "border-white/20 bg-white/[0.06] text-[#eef2ff] hover:border-[#ff2d78]/60"
                      }`}
                    >
                      <span>{wishlistIds.includes(activeCity.id) ? "♥ In Wishlist" : "♡ Save to Wishlist"}</span>
                    </button>
                    <button
                      type="button"
                      onClick={savePassportCard}
                      disabled={cardBusy || spinning}
                      data-toy-share-card={TOOL}
                      className="toy-press inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-[#f2d388]/55 bg-[#f2d388]/15 px-3.5 py-1.5 text-xs font-extrabold text-[#f2d388] hover:bg-[#f2d388]/25 disabled:opacity-50"
                    >
                      <span aria-hidden="true">📸</span>
                      <span>{cardBusy ? "Rendering…" : cardMsg || "Save Passport Ticket PNG"}</span>
                    </button>
                    <a
                      href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${activeCity.name}, ${activeCity.country}`)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => {
                        playToyClick();
                        track("outbound_click", { tool_type: TOOL, locale: "en", link_target: "google_maps" });
                      }}
                      className="toy-press inline-flex min-h-9 items-center gap-1 rounded-xl border border-[var(--neon-cyan)]/45 bg-[rgba(0,229,255,0.1)] px-3 py-1.5 text-xs font-bold text-[#7ceeff] hover:bg-[rgba(0,229,255,0.2)]"
                    >
                      🗺️ Map ↗
                    </a>
                  </div>
                </div>
              </div>
            </article>
          ) : (
            <ul className="divide-y divide-white/10 rounded-2xl border border-white/15 bg-[#101528]/90">
              {results.map((r, idx) => {
                const c = CITY_BY_ID.get(r.key);
                const isLocked = lockedKeys.includes(r.key);
                const isSaved = wishlistIds.includes(r.key);
                return (
                  <li
                    key={`${r.key}-${stampTick}`}
                    className="toy-spring-card flex flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-5"
                    style={{ animationDelay: `${Math.min(idx, 8) * 35}ms` }}
                  >
                    <div className="min-w-0">
                      <p className="text-lg font-bold text-[#f4f7ff]" style={{ fontFamily: "var(--font-display)" }}>
                        <span aria-hidden="true">{r.emoji} </span>
                        {r.title}
                        <span className="ml-2 text-xs font-semibold text-[#7ceeff]">{r.subtitle}</span>
                      </p>
                      {c?.capital && (
                        <span className="text-xs font-bold text-[#f2d388]">★ National capital</span>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => toggleLock(r.key)}
                        aria-pressed={isLocked}
                        className={`toy-press min-h-8 rounded-lg border px-2.5 py-1 text-xs font-bold ${
                          isLocked
                            ? "border-[#ffe234] bg-[#ffe234]/18 text-[#ffe234]"
                            : "border-white/15 text-[#c5cfe6]"
                        }`}
                      >
                        {isLocked ? "🔒 Locked" : "🔓 Lock"}
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleWishlist(r.key)}
                        aria-pressed={isSaved}
                        data-city-wishlist-toggle={r.key}
                        className={`toy-press min-h-8 rounded-lg border px-2.5 py-1 text-xs font-bold ${
                          isSaved
                            ? "border-[#ff2d78] bg-[#ff2d78]/20 text-[#ff8ab5]"
                            : "border-white/15 text-[#c5cfe6]"
                        }`}
                      >
                        {isSaved ? "♥ Saved" : "♡ Save"}
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}

          {/* Action row */}
          <div className="flex flex-wrap items-center justify-center gap-2.5 mt-4">
            {results.length > 1 && (
              <button
                type="button"
                onClick={savePassportCard}
                disabled={cardBusy || spinning}
                data-toy-share-card={TOOL}
                className="toy-press inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-[#f2d388]/55 bg-[#f2d388]/15 px-4 py-2 text-sm font-extrabold text-[#f2d388] hover:bg-[#f2d388]/25 disabled:opacity-50"
              >
                <span aria-hidden="true">📸</span>
                <span>{cardBusy ? "Rendering…" : cardMsg || "Save Passport Ticket PNG"}</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => doCopy("copy")}
              disabled={spinning}
              className="toy-press min-h-10 px-4 py-2 rounded-xl text-sm font-semibold border border-white/15 text-[#dce4f8] hover:border-[var(--neon-cyan)]/50 transition-colors"
            >
              {flash === "copy" ? "Copied ✓" : "Copy results"}
            </button>
            <button
              type="button"
              onClick={() => doCopy("share")}
              disabled={spinning}
              className="toy-press min-h-10 px-4 py-2 rounded-xl text-sm font-semibold border border-white/15 text-[#dce4f8] hover:border-[var(--neon-cyan)]/50 transition-colors"
            >
              {flash === "share" ? "Link copied ✓" : "Copy share link"}
            </button>
          </div>

          {/* LocalStorage Travel Wishlist Shelf (fixed min-height prevents CLS) */}
          <div
            data-city-wishlist
            className="mt-4 min-h-[60px] rounded-xl border border-white/12 bg-white/[0.03] px-4 py-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#ff8ab5]">
                ♥ Travel Wishlist ({wishlistIds.length})
              </p>
              {wishlistIds.length > 0 && (
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={copyWishlist}
                    className="text-xs font-bold text-[#7ceeff] hover:underline"
                  >
                    {flash === "wish" ? "Wishlist copied ✓" : "Copy wishlist"}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      playToyClick();
                      saveWishlistIds([]);
                    }}
                    className="text-xs font-semibold text-[#b8c3e0] hover:text-white"
                  >
                    Clear
                  </button>
                </div>
              )}
            </div>
            {wishlistIds.length === 0 ? (
              <p className="mt-1 text-xs text-[#b8c3e0]">
                Tap &ldquo;Save to Wishlist&rdquo; on any boarding pass to keep a local travel bucket list in this browser.
              </p>
            ) : (
              <ul className="mt-2 flex flex-wrap gap-1.5">
                {wishlistIds.map((id) => {
                  const c = CITY_BY_ID.get(id);
                  if (!c) return null;
                  return (
                    <li
                      key={id}
                      className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#12162b] px-3 py-1 text-xs font-semibold text-[#eef2ff]"
                    >
                      <span aria-hidden="true">{c.flag}</span>
                      <span>{c.name}</span>
                      <button
                        type="button"
                        aria-label={`Remove ${c.name} from wishlist`}
                        onClick={() => toggleWishlist(id)}
                        className="ml-0.5 text-[#b8c3e0] hover:text-white"
                      >
                        ×
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>

        {/* Collapsible Country filter (keeps 176 countries tidy & fast) */}
        <details className="order-3 mt-5 pt-4 border-t border-white/10" open={(state.origin ?? []).length > 0 || undefined}>
          <summary className="cursor-pointer text-xs font-bold uppercase tracking-widest text-[#c5cfe6]">
            Filter by Country {(state.origin ?? []).length > 0 ? `(${state.origin.length} selected)` : "(176 countries)"}
          </summary>
          <div className="mt-3 flex max-h-48 flex-wrap gap-1.5 overflow-y-auto pr-1">
            <button
              type="button"
              onClick={() => toggleFilter(countryGroup, "")}
              className={chip((state.origin ?? []).length === 0)}
            >
              All countries
            </button>
            {countryGroup.options.map((o) => {
              const active = (state.origin ?? []).includes(o.value);
              return (
                <button
                  key={o.value}
                  type="button"
                  onClick={() => toggleFilter(countryGroup, o.value)}
                  className={chip(active)}
                  aria-pressed={active}
                >
                  {o.label}
                </button>
              );
            })}
          </div>
        </details>
      </div>

      <ToyPlayNextBar
        from={PATH}
        toolType={TOOL}
        items={TOY_PLAY_NEXT[PATH]}
        heading="Play Next · World Time & Travel Toys"
      />
    </section>
  );
}
