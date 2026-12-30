"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import GeneratorUI, { GENERATOR_STRINGS_ES, type FilterGroup, type FilterState, type GeneratorResult } from "./GeneratorUI";
import { ANIMALS, ANIMAL_IMAGES, animalFilters, animalGenerator, type Animal } from "@/lib/generators/animals";
import { HABITAT_BADGE_MAP, inferAnimalDiet } from "@/lib/generators/animalDiet";
import { copyText } from "@/lib/clipboard";
import { track } from "@/lib/track";
import { newSeed } from "@/lib/randomGenerators";
import { decodeShareKeys, encodeShareKeys } from "@/lib/generators/shareKeys";
import { mergeLockedResults } from "@/lib/generators/lockedResults";
import ToySoundToggle from "@/components/toy/ToySoundToggle";
import ToyPlayNextBar from "@/components/toy/ToyPlayNextBar";
import { TOY_PLAY_NEXT } from "@/data/toyPlayNext";
import { launchToyConfetti, prefersReducedMotion } from "@/lib/toy/confetti";
import { playToyClick, playToyFlip, playToyTick, playToyWin } from "@/lib/toy/sfx";
import { exportToyCardBlob, renderAnimalSpiritCardBlob } from "@/lib/toy/shareCard";

const TOOL = "random_animal_generator";
const PATH = "/random-animal-generator";
const COUNTS = [1, 3, 6, 9, 12] as const;
const DEFAULT_COUNT = 3;
const FLIP_MS = 300;

const ANIMAL_BY_ID = new Map<string, Animal>(ANIMALS.map((a) => [a.id, a]));
const CLASS_LABEL: Record<Animal["class"], string> = {
  mammal: "Mammal",
  bird: "Bird",
  reptile: "Reptile",
  amphibian: "Amphibian",
  fish: "Fish",
  invertebrate: "Bug / Sea Life",
};

const readSearch = () => window.location.search;
const emptySearch = () => "";
function subscribeSearch(callback: () => void) {
  window.addEventListener("popstate", callback);
  return () => window.removeEventListener("popstate", callback);
}

function readUrlState(search: string, filters: FilterGroup[]) {
  const params = new URLSearchParams(search);
  const state: FilterState = {};
  for (const g of filters) {
    const allowed = new Set(g.options.map((o) => o.value));
    const raw = (params.get(g.id) ?? "").split(",").filter((v) => allowed.has(v));
    state[g.id] = g.multi ? raw : raw.slice(0, 1);
  }
  const n = Number(params.get("n"));
  const count = (COUNTS as readonly number[]).includes(n) ? n : DEFAULT_COUNT;
  const keys = decodeShareKeys(params.get("r") ?? "");
  return { state, count, keys };
}

function EnglishAnimalStudio() {
  const gen = useMemo(() => animalGenerator("en"), []);
  const filters = useMemo(() => animalFilters("en"), []);
  const search = useSyncExternalStore(subscribeSearch, readSearch, emptySearch);
  const restored = useMemo(() => readUrlState(search, filters), [search, filters]);
  const shared = useMemo(
    () =>
      restored.keys
        .map((key) => gen.resolve(key, restored.state))
        .filter((r): r is GeneratorResult => Boolean(r)),
    [restored, gen],
  );

  // Deterministic SSR initial 3 cards for 0 CLS on load.
  const initialPreview = useMemo(() => {
    const empty = Object.fromEntries(filters.map((g) => [g.id, [] as string[]]));
    return gen.generate(empty, DEFAULT_COUNT, [], 1).results;
  }, [filters, gen]);

  const [stateDraft, setState] = useState<FilterState>();
  const [countDraft, setCount] = useState<number>();
  const [resultDraft, setResults] = useState<GeneratorResult[]>();
  const [usedDraft, setUsed] = useState<string[]>();
  const [lockedKeys, setLockedKeys] = useState<string[]>([]);
  const [flippedKeys, setFlippedKeys] = useState<Record<string, boolean>>({});
  const [flipping, setFlipping] = useState(false);
  const [rollCount, setRollCount] = useState(0);
  const [animTick, setAnimTick] = useState(0);
  const [flash, setFlash] = useState<"" | "copy" | "share">("");
  const [cardBusy, setCardBusy] = useState(false);
  const [cardMsg, setCardMsg] = useState("");
  const rafRef = useRef<number>(0);

  const state = stateDraft ?? restored.state;
  const count = countDraft ?? restored.count;
  const results = resultDraft ?? (shared.length > 0 ? shared : initialPreview);
  const used = useMemo(() => usedDraft ?? results.map(({ key }) => key), [usedDraft, results]);
  const locked = useMemo(() => results.filter(({ key }) => lockedKeys.includes(key)), [results, lockedKeys]);
  const size = useMemo(() => gen.poolSize(state), [gen, state]);

  const cancelFlip = useCallback(() => {
    if (rafRef.current) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }
  }, []);

  useEffect(() => cancelFlip, [cancelFlip]);

  const writeUrl = useCallback(
    (nextState: FilterState, nextCount: number, nextResults: GeneratorResult[]) => {
      const params = new URLSearchParams();
      for (const g of filters) if (nextState[g.id]?.length) params.set(g.id, nextState[g.id].join(","));
      if (nextCount !== DEFAULT_COUNT) params.set("n", String(nextCount));
      if (nextResults.length) params.set("r", encodeShareKeys(nextResults.map((r) => r.key)));
      const qs = params.toString();
      window.history.replaceState(null, "", `${window.location.pathname}${qs ? `?${qs}` : ""}`);
    },
    [filters],
  );

  const run = useCallback(() => {
    if (size === 0) return;
    cancelFlip();
    playToyClick();
    track("generate_start", { tool_type: TOOL, requested_count: count, locale: "en" });

    const out = gen.generate(state, count, lockedKeys.length ? [...used, ...lockedKeys] : used, newSeed());
    const nextResults = mergeLockedResults(locked, out.results, count);

    const commit = () => {
      setFlipping(false);
      setResults(nextResults);
      setUsed(out.used);
      setFlippedKeys({});
      setRollCount((c) => c + 1);
      setAnimTick((t) => t + 1);
      setCardMsg("");
      writeUrl(state, count, nextResults);
      playToyFlip();
      playToyWin();
      launchToyConfetti({
        originX: 0.5,
        originY: 0.34,
        count: 40,
        colors: ["#34d399", "#00e5ff", "#ffe234", "#fb7185", "#eef2ff"],
      });
      track("generate_success", {
        tool_type: TOOL,
        result_count: nextResults.length,
        result_source: "editorial_pool",
        locale: "en",
      });
      track("toy_play_complete", {
        tool_type: TOOL,
        action: "animal_field_flip",
        result_count: nextResults.length,
        locale: "en",
      });
    };

    if (prefersReducedMotion() || typeof window === "undefined") {
      commit();
      return;
    }

    setFlipping(true);
    const start = performance.now();
    let lastTick = -1;
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / FLIP_MS);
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
  }, [size, cancelFlip, count, gen, state, lockedKeys, used, locked, writeUrl]);

  const toggleFilter = useCallback(
    (group: FilterGroup, value: string) => {
      cancelFlip();
      setFlipping(false);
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
      const fresh = gen.generate(next, count, lockedKeys, newSeed());
      const merged = mergeLockedResults(locked, fresh.results, count);
      setResults(merged);
      writeUrl(next, count, merged);
      track("filter_select", { tool_type: TOOL, filter_name: group.id, filter_value: value || "all", locale: "en" });
    },
    [cancelFlip, state, gen, count, lockedKeys, locked, writeUrl],
  );

  const toggleLock = (key: string) => {
    playToyClick();
    setLockedKeys((prev) => (prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]));
  };

  const rerollSingle = (index: number) => {
    if (size <= 1) return;
    playToyFlip();
    const existingKeys = results.map((r) => r.key);
    const out = gen.generate(state, 1, existingKeys, newSeed());
    if (!out.results[0]) return;
    const next = [...results];
    next[index] = out.results[0];
    setResults(next);
    setAnimTick((t) => t + 1);
    writeUrl(state, count, next);
  };

  const toggleCardFlip = (key: string) => {
    playToyFlip();
    setFlippedKeys((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const resultText = results.map((r) => [r.title, r.subtitle, r.detail].filter(Boolean).join(" — ")).join("\n");

  const doCopy = async (what: "copy" | "share") => {
    playToyClick();
    const ok = await copyText(what === "copy" ? resultText : window.location.href);
    if (!ok) return;
    setFlash(what);
    window.setTimeout(() => setFlash(""), 1500);
    track(what === "copy" ? "copy_result" : "share_click", { tool_type: TOOL, locale: "en" });
  };

  const spotlightResult = locked[0] ?? results[0];
  const spotlightAnimal = spotlightResult ? ANIMAL_BY_ID.get(spotlightResult.key) : undefined;

  const saveSpiritCard = async () => {
    if (cardBusy || flipping || !spotlightAnimal) return;
    playToyClick();
    setCardBusy(true);
    try {
      const diet = inferAnimalDiet(spotlightAnimal);
      const habs = spotlightAnimal.habitats.map((h) => {
        const badge = HABITAT_BADGE_MAP[h];
        return badge ? `${badge.emoji} ${badge.label}` : h;
      });
      const blob = await renderAnimalSpiritCardBlob({
        name: spotlightAnimal.en,
        animalClass: CLASS_LABEL[spotlightAnimal.class],
        habitats: habs,
        dietEmoji: diet.emoji,
        dietLabel: diet.label,
        fact: spotlightAnimal.fact.en,
        imageUrl: ANIMAL_IMAGES.has(spotlightAnimal.id) ? `/generators/animals/${spotlightAnimal.id}.webp` : undefined,
        rollCount: Math.max(1, rollCount),
      });
      const res = await exportToyCardBlob(
        blob,
        `spirit-animal-${spotlightAnimal.id}-${Date.now()}.png`,
        `🐾 My Spirit Animal: ${spotlightAnimal.en} (${diet.label}) — https://randomtopics.app${PATH}`,
      );
      if (res.status === "native" || res.status === "downloaded" || res.status === "copied_and_downloaded") {
        playToyWin();
        setCardMsg(res.status === "copied_and_downloaded" ? "Spirit Card copied & saved ✓" : "1080×1350 Spirit Card saved ✓");
        window.setTimeout(() => setCardMsg(""), 2400);
        track("toy_share_card", { tool_type: TOOL, share_method: res.status, locale: "en" });
      }
    } finally {
      setCardBusy(false);
    }
  };

  const chip = (active: boolean) =>
    `toy-press text-sm px-3.5 py-1.5 rounded-lg border font-medium transition-all ${
      active
        ? "border-[var(--neon-cyan)] text-[var(--neon-cyan)] bg-[rgba(0,229,255,0.1)]"
        : "border-white/15 text-[#c5cfe6] hover:border-[var(--neon-cyan)]/45 hover:text-[#f4f7ff]"
    }`;

  return (
    <section id="tool" className="max-w-4xl mx-auto px-4 sm:px-6 scroll-mt-20" data-animal-studio>
      <div className="glass-card p-5 sm:p-8 flex flex-col">
        <div className="order-1">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#34d399]/40 bg-[#34d399]/12 px-3 py-1 text-xs font-extrabold text-[#6ee7b7]">
              <span aria-hidden="true">🦊</span> Field-Guide Flip Deck · {ANIMALS.length} Species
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
              data-animal-generate
              className="btn-generate toy-press disabled:opacity-40"
            >
              <span aria-hidden="true">🐾</span>{" "}
              {flipping
                ? "Flipping deck…"
                : locked.length > 0
                  ? `Draw unlocked (${locked.length} locked)`
                  : rollCount > 0
                    ? "Draw again"
                    : "Draw animals"}
            </button>
          </div>

          <p className="text-xs text-[#b8c3e0] text-center mt-2.5">
            {size === 0
              ? "Nothing matches these filters — clear one to see animals."
              : `${size.toLocaleString("en-US")} matching animals · tap any card to flip field notes or lock to compare`}
          </p>
        </div>

        <div aria-live="polite" className="order-2 mt-5" data-generator-results>
          {results.length === 0 ? (
            <div className="min-h-[260px] rounded-2xl border border-white/10 bg-white/[0.02] p-6 flex items-center justify-center text-center text-sm text-[#b8c3e0]">
              Nothing matches these filters — clear one to draw wild animals.
            </div>
          ) : (
            <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {results.map((r, idx) => {
                const animal = ANIMAL_BY_ID.get(r.key);
                const diet = animal ? inferAnimalDiet(animal) : null;
                const isLocked = lockedKeys.includes(r.key);
                const isFlipped = Boolean(flippedKeys[r.key]);
                const habBadges = (animal?.habitats ?? []).slice(0, 2).map((h) => HABITAT_BADGE_MAP[h] ?? { emoji: "🌍", label: h });

                return (
                  <li
                    key={`${r.key}-${isLocked ? "locked" : animTick}`}
                    data-animal-card={r.key}
                    className={`music-flip-scene ${!isLocked && animTick > 0 ? "toy-animal-flip" : ""}`}
                    style={{ animationDelay: !isLocked && animTick > 0 ? `${Math.min(idx, 5) * 55}ms` : undefined }}
                  >
                    <div
                      className="music-flip-card h-full rounded-2xl"
                      data-flipped={isFlipped ? "true" : "false"}
                    >
                      {/* Front face: portrait + habitat/diet micro-badges + lock/flip controls */}
                      <article
                        className="music-flip-face flex h-full flex-col overflow-hidden rounded-2xl border bg-[#111526]"
                        style={{
                          borderColor: isLocked ? "#ffe234" : "rgba(255,255,255,0.12)",
                          boxShadow: isLocked ? "0 0 0 2px rgba(255,226,52,0.45)" : undefined,
                        }}
                      >
                        {r.image ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={r.image}
                            alt={r.title}
                            width={512}
                            height={512}
                            loading={idx < 3 ? "eager" : "lazy"}
                            className="w-full aspect-square object-cover bg-[#f3efe6]"
                          />
                        ) : (
                          <div className="w-full aspect-square flex items-center justify-center text-6xl bg-white/[0.04]" aria-hidden="true">
                            {r.emoji ?? "🐾"}
                          </div>
                        )}
                        <div className="flex flex-1 flex-col p-4">
                          <div className="flex items-start justify-between gap-2">
                            <p className="text-lg font-extrabold text-[#f4f7ff]" style={{ fontFamily: "var(--font-display)" }}>
                              {r.title}
                            </p>
                            {animal && (
                              <span className="shrink-0 rounded-md border border-white/15 bg-white/[0.06] px-2 py-0.5 text-[11px] font-bold text-[#c5cfe6]">
                                {CLASS_LABEL[animal.class]}
                              </span>
                            )}
                          </div>

                          {/* Habitat + Diet micro-badges */}
                          <div className="mt-2 flex flex-wrap gap-1.5" data-animal-badges>
                            {diet && (
                              <span
                                className="inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-bold"
                                style={{
                                  borderColor: `${diet.color}66`,
                                  background: `${diet.color}1a`,
                                  color: diet.color,
                                }}
                              >
                                <span aria-hidden="true">{diet.emoji}</span>
                                <span>{diet.label}</span>
                              </span>
                            )}
                            {habBadges.map((h) => (
                              <span
                                key={h.label}
                                className="inline-flex items-center gap-1 rounded-full border border-[var(--neon-cyan)]/35 bg-[rgba(0,229,255,0.1)] px-2 py-0.5 text-[11px] font-semibold text-[#7ceeff]"
                              >
                                <span aria-hidden="true">{h.emoji}</span>
                                <span>{h.label}</span>
                              </span>
                            ))}
                          </div>

                          {r.detail && (
                            <p className="mt-2.5 flex-1 text-sm leading-relaxed text-[#cfd7eb]">
                              {r.detail}
                            </p>
                          )}

                          <div className="mt-3 flex flex-wrap gap-1.5 pt-2 border-t border-white/10">
                            <button
                              type="button"
                              onClick={() => toggleLock(r.key)}
                              aria-pressed={isLocked}
                              data-animal-lock={r.key}
                              className={`toy-press min-h-8 rounded-lg border px-2.5 py-1 text-xs font-bold transition-colors ${
                                isLocked
                                  ? "border-[#ffe234] bg-[#ffe234]/18 text-[#ffe234]"
                                  : "border-white/20 bg-white/[0.04] text-[#dce4f8] hover:border-[#ffe234]/60"
                              }`}
                            >
                              {isLocked ? "🔒 Locked" : "🔓 Lock"}
                            </button>
                            <button
                              type="button"
                              onClick={() => toggleCardFlip(r.key)}
                              data-animal-flip={r.key}
                              className="toy-press min-h-8 rounded-lg border border-white/20 bg-white/[0.04] px-2.5 py-1 text-xs font-bold text-[#7ceeff] hover:border-[var(--neon-cyan)]/60"
                            >
                              ↻ Field card
                            </button>
                            <button
                              type="button"
                              onClick={() => rerollSingle(idx)}
                              aria-label={`Replace ${r.title}`}
                              className="toy-press min-h-8 rounded-lg border border-white/15 bg-white/[0.04] px-2 py-1 text-xs font-bold text-[#c5cfe6] hover:border-white/40"
                            >
                              🎲
                            </button>
                          </div>
                        </div>
                      </article>

                      {/* Back face: Field Guide quick-facts card */}
                      <article className="music-flip-back flex flex-col justify-between rounded-2xl border border-[#34d399]/50 bg-gradient-to-br from-[#0e2220] via-[#11192e] to-[#0b1020] p-5 text-left">
                        <div>
                          <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#6ee7b7]">
                            Field Guide Dossier
                          </p>
                          <p className="mt-1 text-2xl font-extrabold text-[#f4f7ff]" style={{ fontFamily: "var(--font-display)" }}>
                            {r.title}
                          </p>
                          <dl className="mt-4 space-y-2.5 text-sm">
                            <div className="flex justify-between gap-2 border-b border-white/10 pb-1.5">
                              <dt className="text-[#9aa7c7]">Class</dt>
                              <dd className="font-bold text-[#f4f7ff]">{animal ? CLASS_LABEL[animal.class] : "Wild"}</dd>
                            </div>
                            <div className="flex justify-between gap-2 border-b border-white/10 pb-1.5">
                              <dt className="text-[#9aa7c7]">Diet</dt>
                              <dd className="font-bold text-[#6ee7b7]">{diet ? `${diet.emoji} ${diet.label}` : "—"}</dd>
                            </div>
                            <div className="flex justify-between gap-2 border-b border-white/10 pb-1.5">
                              <dt className="text-[#9aa7c7]">Habitats</dt>
                              <dd className="text-right font-semibold text-[#dce4f8]">
                                {habBadges.map((h) => h.label).join(", ")}
                              </dd>
                            </div>
                            <div className="flex justify-between gap-2 border-b border-white/10 pb-1.5">
                              <dt className="text-[#9aa7c7]">Level</dt>
                              <dd className="font-semibold text-[#ffe234]">
                                {animal?.kids ? "Kids-friendly" : "Wildlife trivia"}
                              </dd>
                            </div>
                          </dl>
                          {r.detail && <p className="mt-3 text-xs leading-relaxed text-[#cfd7eb]">{r.detail}</p>}
                        </div>
                        <button
                          type="button"
                          onClick={() => toggleCardFlip(r.key)}
                          className="toy-press mt-4 w-full min-h-9 rounded-xl border border-[#34d399]/50 bg-[#34d399]/15 px-3 py-1.5 text-xs font-extrabold text-[#6ee7b7]"
                        >
                          ↺ Flip back to picture
                        </button>
                      </article>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}

          {/* Lock & Compare Tray (renders cleanly when 2+ animals are locked) */}
          {locked.length >= 2 && (
            <div
              data-animal-compare
              className="mt-4 rounded-2xl border border-[#ffe234]/40 bg-[#ffe234]/[0.06] p-4"
            >
              <div className="mb-2 flex items-center justify-between gap-2">
                <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#ffe234]">
                  ⚖️ Locked Animal Comparison ({locked.length})
                </p>
                <button
                  type="button"
                  onClick={() => {
                    playToyClick();
                    setLockedKeys([]);
                  }}
                  className="text-xs font-semibold text-[#d4ddf2] underline hover:text-white"
                >
                  Unlock all
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-[#dce4f8]">
                  <thead>
                    <tr className="border-b border-white/10 text-[#b8c3e0]">
                      <th className="py-1.5 pr-3">Animal</th>
                      <th className="py-1.5 pr-3">Class</th>
                      <th className="py-1.5 pr-3">Diet</th>
                      <th className="py-1.5">Habitat</th>
                    </tr>
                  </thead>
                  <tbody>
                    {locked.map((item) => {
                      const a = ANIMAL_BY_ID.get(item.key);
                      const d = a ? inferAnimalDiet(a) : null;
                      return (
                        <tr key={item.key} className="border-b border-white/5 last:border-0">
                          <td className="py-1.5 pr-3 font-bold text-[#f4f7ff]">{item.title}</td>
                          <td className="py-1.5 pr-3">{a ? CLASS_LABEL[a.class] : "—"}</td>
                          <td className="py-1.5 pr-3">{d ? `${d.emoji} ${d.label}` : "—"}</td>
                          <td className="py-1.5">
                            {(a?.habitats ?? []).map((h) => HABITAT_BADGE_MAP[h]?.label ?? h).join(", ")}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {results.length > 0 && (
            <div className="flex flex-wrap items-center justify-center gap-2.5 mt-4">
              <button
                type="button"
                onClick={saveSpiritCard}
                disabled={cardBusy || flipping}
                data-toy-share-card={TOOL}
                className="toy-press inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-[#34d399]/55 bg-[#34d399]/14 px-4 py-2 text-sm font-extrabold text-[#6ee7b7] hover:bg-[#34d399]/24 disabled:opacity-50"
              >
                <span aria-hidden="true">📸</span>
                <span>{cardBusy ? "Rendering…" : cardMsg || "Save Spirit Animal PNG"}</span>
              </button>
              <button
                type="button"
                onClick={() => doCopy("copy")}
                className="toy-press min-h-10 px-4 py-2 rounded-xl text-sm font-semibold border border-white/15 text-[#dce4f8] hover:border-[var(--neon-cyan)]/50 transition-colors"
              >
                {flash === "copy" ? "Copied ✓" : "Copy results"}
              </button>
              <button
                type="button"
                onClick={() => doCopy("share")}
                className="toy-press min-h-10 px-4 py-2 rounded-xl text-sm font-semibold border border-white/15 text-[#dce4f8] hover:border-[var(--neon-cyan)]/50 transition-colors"
              >
                {flash === "share" ? "Link copied ✓" : "Copy share link"}
              </button>
            </div>
          )}
        </div>

        <div className="order-3 mt-5 pt-5 border-t border-white/10">
          {filters.map((group) => (
            <div key={group.id} className="mb-4 last:mb-0">
              <p className="text-xs font-bold uppercase tracking-widest text-[#b8c3e0] mb-2">{group.label}</p>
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
                  const active = (state[group.id] ?? []).includes(o.value);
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
        heading="Play Next · More Wildlife & Toys"
      />
    </section>
  );
}

export default function AnimalGenerator({ locale = "en" }: { locale?: "en" | "es" }) {
  const gen = useMemo(() => animalGenerator(locale), [locale]);
  const filters = useMemo(() => animalFilters(locale), [locale]);
  if (locale === "en") return <EnglishAnimalStudio />;
  return (
    <GeneratorUI
      toolType="random_animal_generator"
      locale={locale}
      strings={GENERATOR_STRINGS_ES}
      filters={filters}
      counts={[1, 3, 6, 9, 12]}
      defaultCount={3}
      poolSize={gen.poolSize}
      generate={gen.generate}
      resolve={gen.resolve}
      layout="cards"
    />
  );
}
