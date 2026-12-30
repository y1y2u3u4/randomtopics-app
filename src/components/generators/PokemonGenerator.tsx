"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { copyText } from "@/lib/clipboard";
import { track } from "@/lib/track";
import { createRng, newSeed } from "@/lib/randomGenerators";
import {
  DEFAULT_FILTERS, GENERATIONS, GEN_REGION, MAX_COUNT, POKEMON, POKEMON_TYPES, TYPE_COLORS,
  dexLabel, drawSlots, drawTeam, filterPokemon, filterSummary, parseShare, rerollOne, resultFromShare, resultsText, shareQuery, teamTypes,
  type Kind, type Mode, type Pokemon, type PokemonFilters, type PokemonType, type Special,
} from "@/lib/pokemon";
import ToySoundToggle from "@/components/toy/ToySoundToggle";
import ToyPlayNextBar from "@/components/toy/ToyPlayNextBar";
import { TOY_PLAY_NEXT } from "@/data/toyPlayNext";
import { launchToyConfetti, prefersReducedMotion } from "@/lib/toy/confetti";
import { playToyClick, playToyFlip, playToyTick, playToyWin } from "@/lib/toy/sfx";
import { exportToyCardBlob, renderPokemonDreamTeamCardBlob } from "@/lib/toy/shareCard";

const TOOL = "random_pokemon_generator";
const PATH = "/random-pokemon-generator";
const PAGE_URL = "https://randomtopics.app/random-pokemon-generator";
const ACCENT = "var(--neon-yellow)";
const COUNTS = [1, 2, 3, 4, 5, 6, 8, 10, 12, 18, 24];
const REVEAL_MS = 420;
const selectClass = "w-full rounded-lg border border-white/15 bg-[var(--bg-secondary)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--neon-yellow)] focus:outline-none";
const mono = { fontVariantNumeric: "tabular-nums" as const };

// Deterministic SSR 6-slot draw so first paint has exact final card height (0 CLS).
const INITIAL_SEED = 1;
const INITIAL_SLOTS = drawSlots([], new Set(), 6, DEFAULT_FILTERS, [], createRng(INITIAL_SEED)).slots;

function PokeballGlyph({ accent }: { accent: string }) {
  return (
    <svg width="58" height="58" viewBox="0 0 64 64" aria-hidden="true" className="toy-pokeball-wobble drop-shadow-[0_6px_14px_rgba(0,0,0,0.45)]">
      <circle cx="32" cy="32" r="28" fill="#171b30" stroke="#eef2ff" strokeWidth="3.5" />
      <path d="M4 32 A28 28 0 0 1 60 32 Z" fill={accent} stroke="#eef2ff" strokeWidth="3" />
      <line x1="4" y1="32" x2="60" y2="32" stroke="#0c0f1d" strokeWidth="6" />
      <circle cx="32" cy="32" r="10" fill="#eef2ff" stroke="#0c0f1d" strokeWidth="4" />
      <circle cx="32" cy="32" r="4" fill="#ffe234" />
    </svg>
  );
}

function Card({
  p,
  index,
  locked,
  wobbling,
  animTick,
  onLock,
  onReroll,
}: {
  p: Pokemon;
  index: number;
  locked: boolean;
  wobbling: boolean;
  animTick: number;
  onLock: () => void;
  onReroll: () => void;
}) {
  const first = TYPE_COLORS[p.types[0]];
  const last = TYPE_COLORS[p.types[p.types.length - 1]];

  if (wobbling && !locked) {
    return (
      <li
        data-pokemon-card
        data-pokemon-wobbling="true"
        className="relative flex min-h-[208px] flex-col items-center justify-center overflow-hidden rounded-2xl border border-white/20 bg-[#12162b] p-4 text-center"
        style={{ boxShadow: `inset 0 0 28px ${first.bg}22` }}
      >
        <PokeballGlyph accent={first.bg} />
        <span className="mt-3 text-xs font-extrabold uppercase tracking-[0.16em] text-[#ffe234]">
          Opening Slot #{index + 1}…
        </span>
      </li>
    );
  }

  return (
    <li
      key={`${p.dex}-${locked ? "locked" : animTick}`}
      data-pokemon-card
      data-pokemon-locked={locked ? "true" : "false"}
      className={`${!locked && animTick > 0 ? "toy-card-flip " : ""}relative flex min-h-[208px] flex-col justify-between overflow-hidden rounded-2xl border bg-[#12162b] p-4 text-left transition-colors`}
      style={{
        animationDelay: !locked && animTick > 0 ? `${Math.min(index, 5) * 45}ms` : undefined,
        borderColor: locked ? "#ffe234" : `${first.bg}88`,
        boxShadow: locked ? "0 0 0 2px rgba(255,226,52,0.55), 0 10px 26px rgba(0,0,0,0.35)" : "0 8px 22px rgba(0,0,0,0.28)",
      }}
    >
      {/* Vibrant dual-type top accent ribbon */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-2"
        style={{ background: `linear-gradient(90deg, ${first.bg} 0%, ${last.bg} 100%)` }}
      />

      <div>
        <div className="mt-1 flex items-start justify-between gap-2">
          <span className="text-xs font-extrabold tracking-wide text-[#b8c3e0]" style={mono}>
            {dexLabel(p)}
          </span>
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#c5cfe6]">
            Gen {p.gen}{p.special ? ` · ${p.special}` : ""}
          </span>
        </div>

        <h3
          className="mt-2 text-xl font-extrabold leading-tight text-[#f4f7ff] sm:text-2xl"
          style={{ fontFamily: "var(--font-display)" }}
        >
          {p.name}
        </h3>

        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {p.types.map((t) => {
            const c = TYPE_COLORS[t];
            return (
              <span
                key={t}
                className="rounded-full px-2.5 py-0.5 text-[11px] font-extrabold tracking-wide"
                style={{ background: c.bg, color: c.text }}
              >
                {t}
              </span>
            );
          })}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={onLock}
          aria-pressed={locked}
          data-pokemon-lock={p.dex}
          className={`toy-press min-h-8 rounded-lg border px-2.5 py-1 text-xs font-bold transition-colors ${
            locked
              ? "border-[#ffe234] bg-[#ffe234]/20 text-[#ffe234]"
              : "border-white/20 bg-white/[0.06] text-[#e6eefc] hover:border-[#ffe234]/60"
          }`}
        >
          {locked ? "🔒 Locked" : "🔓 Lock"}
        </button>
        <button
          type="button"
          onClick={onReroll}
          data-pokemon-reroll={index}
          aria-label={`Replace ${p.name}`}
          className="toy-press min-h-8 rounded-lg border border-white/20 bg-white/[0.06] px-2.5 py-1 text-xs font-bold text-[#e6eefc] hover:border-[var(--neon-cyan)]/60 hover:text-[var(--neon-cyan)]"
        >
          🎲 Replace
        </button>
      </div>
    </li>
  );
}

export default function PokemonGenerator() {
  const [filters, setFilters] = useState<PokemonFilters>(DEFAULT_FILTERS);
  const [count, setCount] = useState(6);
  const [mode, setMode] = useState<Mode>("random");
  const [slots, setSlots] = useState<Pokemon[]>(INITIAL_SLOTS);
  const [locked, setLocked] = useState<Set<number>>(() => new Set());
  const [used, setUsed] = useState<string[]>([]);
  const [short, setShort] = useState(false);
  const [balanced, setBalanced] = useState(true);
  const [seed, setSeed] = useState<number | null>(INITIAL_SEED);
  const [note, setNote] = useState("");
  const [revealing, setRevealing] = useState(false);
  const [instantReveal, setInstantReveal] = useState(false);
  const [animTick, setAnimTick] = useState(0);
  const [cardBusy, setCardBusy] = useState(false);
  const [cardMsg, setCardMsg] = useState("");
  const started = useRef(false);
  const rafRef = useRef<number>(0);
  const pendingCommitRef = useRef<(() => void) | null>(null);

  const pool = useMemo(() => filterPokemon(filters).length, [filters]);
  const flash = (m: string) => {
    setNote(m);
    window.setTimeout(() => setNote(""), 1800);
  };

  const cancelReveal = useCallback(() => {
    if (rafRef.current) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }
    pendingCommitRef.current = null;
  }, []);

  useEffect(() => cancelReveal, [cancelReveal]);

  const skipRevealNow = useCallback(() => {
    playToyClick();
    if (rafRef.current) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }
    const commit = pendingCommitRef.current;
    pendingCommitRef.current = null;
    if (commit) commit();
    else setRevealing(false);
  }, []);

  const draw = useCallback(
    (opts: { f?: PokemonFilters; m?: Mode; n?: number; keepLocks?: boolean; fresh?: boolean } = {}) => {
      cancelReveal();
      const f = opts.f ?? filters;
      const m = opts.m ?? mode;
      const n = opts.n ?? count;
      if (filterPokemon(f).length === 0) return;
      playToyClick();

      const s = newSeed();
      const rng = createRng(s);
      const keep = opts.keepLocks === false ? new Set<number>() : locked;

      let nextSlots: Pokemon[] = [];
      let nextUsed: string[] = [];
      let nextShort = false;
      let nextBalanced = true;

      if (m === "team") {
        if (keep.size > 0) {
          // Keep locked slots in Dream Team mode and complete up to 6 unique picks
          const out = drawSlots(slots, keep, 6, f, [], rng);
          nextSlots = out.slots;
          const allTypes = nextSlots.flatMap((p) => p.types);
          nextBalanced = new Set(allTypes).size === allTypes.length;
          nextShort = nextSlots.length < 6;
        } else {
          const out = drawTeam(f, rng);
          nextSlots = out.team;
          nextBalanced = out.balanced;
          nextShort = out.team.length < 6;
        }
      } else {
        const out = drawSlots(slots, keep, n, f, opts.fresh ? [] : used, rng);
        nextSlots = out.slots;
        nextUsed = out.used;
        nextShort = out.short;
      }

      const commit = () => {
        setRevealing(false);
        setSlots(nextSlots);
        setUsed(nextUsed);
        setShort(nextShort);
        setBalanced(nextBalanced);
        if (opts.keepLocks === false) setLocked(new Set());
        setSeed(s);
        setAnimTick((t) => t + 1);
        setCardMsg("");
        playToyFlip();
        playToyWin();
        launchToyConfetti({
          originX: 0.5,
          originY: 0.34,
          count: 42,
          colors: ["#ffe234", "#ff3b4e", "#00e5ff", "#78c850", "#b14eff"],
        });
        track("generate_success", { tool_type: TOOL, result_count: nextSlots.length, locale: "en", mode: m });
        track(`${TOOL}_use`, { tool_type: TOOL, mode: m, locale: "en" });
        track("toy_play_complete", { tool_type: TOOL, action: m === "team" ? "pokemon_dream_team" : "pokemon_flip_draw", locale: "en" });
      };

      if (instantReveal || prefersReducedMotion() || typeof window === "undefined") {
        commit();
        return;
      }

      setRevealing(true);
      pendingCommitRef.current = commit;
      const start = performance.now();
      let lastTickStep = -1;

      const step = (now: number) => {
        const progress = Math.min(1, (now - start) / REVEAL_MS);
        const tickStep = Math.floor(progress * 4);
        if (tickStep !== lastTickStep && tickStep < 4) {
          lastTickStep = tickStep;
          playToyTick(progress);
        }
        if (progress < 1) {
          rafRef.current = window.requestAnimationFrame(step);
        } else {
          rafRef.current = 0;
          pendingCommitRef.current = null;
          commit();
        }
      };

      rafRef.current = window.requestAnimationFrame(step);
    },
    [cancelReveal, filters, mode, count, locked, slots, used, instantReveal],
  );

  // Restore exact result if opened from a share link.
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    const shared = parseShare(window.location.search);
    if (shared) {
      /* eslint-disable react-hooks/set-state-in-effect -- apply a share link once after hydration */
      setFilters(shared.filters);
      setCount(shared.count);
      setMode(shared.mode);
      setSlots(resultFromShare(shared));
      setSeed(shared.seed);
      /* eslint-enable react-hooks/set-state-in-effect */
    }
  }, []);

  const change = (next: PokemonFilters, name: string, value: string) => {
    playToyClick();
    setFilters(next);
    setUsed([]);
    track("filter_select", { tool_type: TOOL, filter_name: name, filter_value: value, locale: "en" });
  };
  const toggleGen = (g: number) => change({ ...filters, gens: filters.gens.includes(g) ? filters.gens.filter((x) => x !== g) : [...filters.gens, g] }, "generation", String(g));
  const toggleType = (t: PokemonType) => change({ ...filters, types: filters.types.includes(t) ? filters.types.filter((x) => x !== t) : [...filters.types, t] }, "type", t);
  const switchMode = (m: Mode) => {
    setMode(m);
    setLocked(new Set());
    draw({ m, keepLocks: false, fresh: true });
  };

  const toggleLock = (dex: number) => {
    playToyClick();
    setLocked((prev) => {
      const n = new Set(prev);
      if (n.has(dex)) n.delete(dex);
      else n.add(dex);
      return n;
    });
  };

  const replace = (i: number) => {
    playToyFlip();
    setSlots((prev) => rerollOne(prev, i, filters, createRng(newSeed())));
    setSeed(null);
    setAnimTick((t) => t + 1);
    track(`${TOOL}_use`, { tool_type: TOOL, mode: "replace", locale: "en" });
  };

  const text = resultsText(slots, mode === "team" ? "My random Pokémon team" : "Random Pokémon");
  const link = seed !== null && locked.size === 0 ? `${PAGE_URL}?${shareQuery({ filters, count, mode, seed })}` : PAGE_URL;

  const copy = async () => {
    playToyClick();
    if (await copyText(text)) {
      flash("Copied ✓");
      track("copy_result", { tool_type: TOOL, result_count: slots.length, locale: "en" });
    }
  };

  const share = async () => {
    playToyClick();
    const message = `${text}\n${link}`;
    try {
      if (typeof navigator.share === "function") {
        await navigator.share({ title: "Random Pokémon", text, url: link });
        track("share_click", { tool_type: TOOL, share_method: "native", locale: "en" });
        track(`${TOOL}_share`, { tool_type: TOOL, share_method: "native", locale: "en" });
        return;
      }
    } catch {
      /* cancelled: fall back to copy */
    }
    if (await copyText(message)) {
      flash("Link and list copied ✓");
      track("share_click", { tool_type: TOOL, share_method: "copy_link", locale: "en" });
      track(`${TOOL}_share`, { tool_type: TOOL, share_method: "copy_link", locale: "en" });
    }
  };

  const covered = teamTypes(slots);

  const saveDreamTeamCard = async () => {
    if (cardBusy || revealing || !slots.length) return;
    playToyClick();
    setCardBusy(true);
    try {
      const blob = await renderPokemonDreamTeamCardBlob({
        slots: slots.slice(0, 6).map((p) => {
          const first = TYPE_COLORS[p.types[0]];
          const last = TYPE_COLORS[p.types[p.types.length - 1]];
          return {
            dex: p.dex,
            name: p.name,
            gen: p.gen,
            types: p.types,
            primaryBg: first.bg,
            secondaryBg: last.bg,
            primaryText: first.text,
            locked: locked.has(p.dex),
            special: p.special,
          };
        }),
        mode,
        filterLabel: filterSummary(filters),
        typeCount: covered.length,
      });
      const res = await exportToyCardBlob(
        blob,
        `pokemon-dream-team-${seed ?? animTick + 1}.png`,
        `🔮 My Pokémon Dream Team (${slots.slice(0, 6).map((s) => s.name).join(", ")}) — ${PAGE_URL}`,
      );
      if (res.status === "native" || res.status === "downloaded" || res.status === "copied_and_downloaded") {
        playToyWin();
        setCardMsg(res.status === "copied_and_downloaded" ? "Card copied & saved ✓" : "1080×1350 Dream Team saved ✓");
        window.setTimeout(() => setCardMsg(""), 2400);
        track("toy_share_card", { tool_type: TOOL, share_method: res.status, locale: "en" });
        track("share_click", { tool_type: TOOL, share_method: "image", locale: "en" });
        track(`${TOOL}_share`, { tool_type: TOOL, share_method: "image", locale: "en" });
      }
    } catch {
      flash("Could not create the image");
    } finally {
      setCardBusy(false);
    }
  };

  const chip = (on: boolean) =>
    `toy-press rounded-lg border px-2.5 py-1.5 text-sm font-semibold transition-colors ${
      on
        ? "border-[var(--neon-yellow)] bg-[var(--neon-yellow)]/18 text-[#ffe234]"
        : "border-white/15 bg-white/[0.03] text-[#c5cfe6] hover:border-[var(--neon-yellow)]/50 hover:text-[#f4f7ff]"
    }`;

  const lockedCount = slots.filter((p) => locked.has(p.dex)).length;

  return (
    <section className="mx-auto max-w-4xl px-4 sm:px-6" data-pokemon-tool>
      <div className="rounded-2xl border p-4 sm:p-6" style={{ borderColor: "rgba(255,226,52,0.32)", background: "rgba(14,14,26,0.78)" }}>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#ffe234]/40 bg-[#ffe234]/12 px-3 py-1 text-xs font-extrabold text-[#ffe234]">
            <span aria-hidden="true">🔮</span> 6-Slot Pokéball Studio · 1,025 Species
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              aria-pressed={instantReveal}
              data-pokemon-instant-toggle
              onClick={() => {
                playToyClick();
                const next = !instantReveal;
                setInstantReveal(next);
                if (next && revealing) skipRevealNow();
              }}
              className={`toy-press inline-flex min-h-10 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold transition-colors ${
                instantReveal
                  ? "border-[#ffe234]/65 bg-[#ffe234]/15 text-[#ffe234]"
                  : "border-white/15 bg-white/[0.04] text-[#c5cfe6] hover:border-white/30 hover:text-[#f4f7ff]"
              }`}
            >
              <span aria-hidden="true">⚡</span>
              <span>{instantReveal ? "Instant: ON" : "Skip anim"}</span>
            </button>
            <ToySoundToggle toolType={TOOL} locale="en" />
          </div>
        </div>

        <div role="group" aria-label="Mode" className="flex gap-2">
          <button type="button" aria-pressed={mode === "random"} className={`${chip(mode === "random")} flex-1`} onClick={() => switchMode("random")}>
            Random Pokémon
          </button>
          <button type="button" aria-pressed={mode === "team"} className={`${chip(mode === "team")} flex-1`} onClick={() => switchMode("team")}>
            Dream Team of 6
          </button>
        </div>

        <div className="mt-3 flex flex-wrap items-end gap-3">
          {mode === "random" && (
            <label className="w-28 text-xs font-semibold text-[#b8c3e0]">
              How many
              <select
                className={`${selectClass} mt-1`}
                value={count}
                onChange={(e) => {
                  playToyClick();
                  setCount(Number(e.target.value));
                }}
              >
                {COUNTS.filter((n) => n <= MAX_COUNT).map((n) => (
                  <option key={n} value={n}>{n}</option>
                ))}
              </select>
            </label>
          )}
          <button
            type="button"
            data-pokemon-generate
            onClick={() => draw()}
            disabled={pool === 0}
            className="toy-press min-h-11 flex-1 rounded-xl px-6 py-3 text-base font-extrabold disabled:opacity-40 sm:flex-none"
            style={{ background: ACCENT, color: "#141100", fontFamily: "var(--font-display)" }}
          >
            {revealing
              ? "Shaking Pokéballs…"
              : lockedCount > 0
                ? `Reroll unlocked (${lockedCount} locked)`
                : mode === "team"
                  ? "Build Dream Team"
                  : "Generate Pokémon"}
          </button>
          {revealing && (
            <button
              type="button"
              data-pokemon-skip-anim
              onClick={skipRevealNow}
              className="toy-press min-h-11 rounded-xl border border-[#ffe234]/60 bg-[#ffe234]/12 px-4 py-2 text-xs font-extrabold text-[#ffe234] hover:bg-[#ffe234]/22"
            >
              ⏭ Skip animation
            </button>
          )}
        </div>

        <fieldset className="mt-3">
          <legend className="mb-1.5 text-xs font-semibold text-[#b8c3e0]">
            Generation {filters.gens.length === 0 && "(all)"}
          </legend>
          <div className="flex flex-wrap gap-1.5">
            {GENERATIONS.map((g) => (
              <button
                key={g}
                type="button"
                aria-pressed={filters.gens.includes(g)}
                className={chip(filters.gens.includes(g))}
                onClick={() => toggleGen(g)}
                title={GEN_REGION[g - 1]}
              >
                Gen {g}
              </button>
            ))}
            {filters.gens.length > 0 && (
              <button
                type="button"
                className="px-2 text-xs font-semibold text-[#c5cfe6] underline"
                onClick={() => change({ ...filters, gens: [] }, "generation", "all")}
              >
                clear
              </button>
            )}
          </div>
        </fieldset>

        <details className="mt-3" open={filters.types.length > 0 || undefined}>
          <summary className="cursor-pointer text-xs font-semibold text-[#c5cfe6]">
            Type {filters.types.length ? `(${filters.types.join(", ")})` : "(any)"} · more filters
          </summary>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {POKEMON_TYPES.map((t) => {
              const on = filters.types.includes(t);
              const c = TYPE_COLORS[t];
              return (
                <button
                  key={t}
                  type="button"
                  aria-pressed={on}
                  onClick={() => toggleType(t)}
                  className="toy-press rounded-full border px-2.5 py-1 text-xs font-extrabold"
                  style={
                    on
                      ? { background: c.bg, color: c.text, borderColor: "#ffffff" }
                      : { background: "rgba(255,255,255,0.03)", color: "#c5cfe6", borderColor: "rgba(255,255,255,0.2)" }
                  }
                >
                  {t}
                </button>
              );
            })}
            {filters.types.length > 0 && (
              <button
                type="button"
                className="px-2 text-xs font-semibold text-[#c5cfe6] underline"
                onClick={() => change({ ...filters, types: [] }, "type", "any")}
              >
                clear
              </button>
            )}
          </div>
          <div className="mt-3 grid grid-cols-2 gap-3">
            <label className="text-xs font-semibold text-[#b8c3e0]">
              Typing
              <select
                className={`${selectClass} mt-1`}
                value={filters.kind}
                onChange={(e) => change({ ...filters, kind: e.target.value as Kind }, "kind", e.target.value)}
              >
                <option value="any">Single or dual type</option>
                <option value="single">Single type only</option>
                <option value="dual">Dual type only</option>
              </select>
            </label>
            <label className="text-xs font-semibold text-[#b8c3e0]">
              Legendary and mythical
              <select
                className={`${selectClass} mt-1`}
                value={filters.special}
                onChange={(e) => change({ ...filters, special: e.target.value as Special }, "legendary", e.target.value)}
              >
                <option value="any">Include</option>
                <option value="no">Exclude</option>
                <option value="only">Only these</option>
              </select>
            </label>
          </div>
        </details>

        <p className="mt-3 text-xs text-[#b8c3e0]" style={mono}>
          {pool === 0
            ? "No Pokémon match these filters. Clear one."
            : `${pool} of ${POKEMON.length} Pokémon match · ${filterSummary(filters)}`}
        </p>
      </div>

      {slots.length > 0 && (
        <>
          <ul
            className="mt-5 grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 lg:grid-cols-3"
            aria-live="polite"
            data-pokemon-grid
          >
            {slots.map((p, i) => (
              <Card
                key={`${p.dex}-${i}`}
                p={p}
                index={i}
                locked={locked.has(p.dex)}
                wobbling={revealing}
                animTick={animTick}
                onLock={() => toggleLock(p.dex)}
                onReroll={() => replace(i)}
              />
            ))}
          </ul>

          {mode === "team" && (
            <p className="mt-3 text-center text-sm text-[#d4ddf2]" data-pokemon-team-note>
              {balanced
                ? `No shared types: this team covers ${covered.length} different types.`
                : `Your filters are narrow for six unique types, so some repeat. This team covers ${covered.length}.`}{" "}
              <span className="text-[#b8c3e0]">{covered.join(", ")}</span>
            </p>
          )}
          {short && (
            <p className="mt-3 text-center text-sm text-[#b8c3e0]">
              Only {slots.length} Pokémon match these filters, so that is all you get.
            </p>
          )}

          <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={saveDreamTeamCard}
              disabled={cardBusy || revealing}
              data-toy-share-card={TOOL}
              className="toy-press inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-[#ffe234]/60 bg-[#ffe234]/15 px-4 py-2 text-sm font-extrabold text-[#ffe234] hover:bg-[#ffe234]/24 disabled:opacity-50"
            >
              <span aria-hidden="true">📸</span>
              <span>{cardBusy ? "Rendering…" : cardMsg || "Save Dream Team PNG"}</span>
            </button>
            <button
              type="button"
              onClick={share}
              className="toy-press min-h-10 rounded-xl px-4 py-2 text-sm font-extrabold"
              style={{ background: ACCENT, color: "#141100" }}
            >
              Share link
            </button>
            <button
              type="button"
              onClick={copy}
              className="toy-press min-h-10 rounded-xl border border-white/20 bg-white/[0.04] px-4 py-2 text-sm font-semibold text-[#dce4f8] hover:border-white/40"
            >
              Copy list
            </button>
            {note && (
              <span role="status" className="text-sm font-semibold text-[var(--neon-green)]">
                {note}
              </span>
            )}
          </div>
          <p className="mt-2 text-center text-xs text-[#b8c3e0]">
            Lock any slot to keep it on reroll, or press Replace on one card. Share links reproduce unlocked draws.
          </p>
        </>
      )}

      <p className="mt-4 text-center text-xs text-[#b8c3e0]" data-pokemon-disclaimer-short>
        Unofficial fan tool. Not affiliated with Nintendo, Game Freak or The Pokémon Company. No official artwork is used.
      </p>

      <ToyPlayNextBar
        from={PATH}
        toolType={TOOL}
        items={TOY_PLAY_NEXT[PATH]}
        heading="Play Next · Spin Another Toy"
      />
    </section>
  );
}
