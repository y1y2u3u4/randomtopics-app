"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import { copyText } from "@/lib/clipboard";
import { track } from "@/lib/track";
import { newSeed } from "@/lib/randomGenerators";
import {
  TOWN_STYLES,
  generateTownNames,
  townPoolSize,
  type TownStyleId,
} from "@/lib/generators/townNames";
import {
  VILLAGE_STYLES,
  generateVillageNames,
  villagePoolSize,
  type VillageStyleId,
} from "@/lib/generators/villageNames";
import {
  WITCH_GENDERS,
  WITCH_STYLES,
  generateWitchNames,
  witchPoolSize,
  type WitchGender,
  type WitchStyleId,
} from "@/lib/generators/witchNames";

export type NameClusterMode = "town" | "village" | "witch";

interface GeneratedNameItem {
  id: string;
  name: string;
  styleId: string;
  styleLabel: string;
  meta: string;
  hook: string;
}

const COUNTS = [1, 5, 10] as const;

const MODE_CONFIG: Record<
  NameClusterMode,
  {
    toolType: string;
    initialSeed: number;
    noun: string;
    buttonLabel: string;
    styles: readonly { id: string; label: string }[];
  }
> = {
  town: {
    toolType: "town_name_generator",
    initialSeed: 101,
    noun: "town",
    buttonLabel: "Generate Town Names",
    styles: TOWN_STYLES,
  },
  village: {
    toolType: "village_name_generator",
    initialSeed: 202,
    noun: "village",
    buttonLabel: "Generate Village Names",
    styles: VILLAGE_STYLES,
  },
  witch: {
    toolType: "witch_name_generator",
    initialSeed: 303,
    noun: "witch",
    buttonLabel: "Generate Witch Names",
    styles: WITCH_STYLES,
  },
};

function rollForMode(
  mode: NameClusterMode,
  styles: string[],
  gender: WitchGender,
  count: number,
  seed: number,
  exclude: ReadonlySet<string>,
): GeneratedNameItem[] {
  if (mode === "town") {
    return generateTownNames(styles as TownStyleId[], count, seed, exclude);
  }
  if (mode === "village") {
    return generateVillageNames(styles as VillageStyleId[], count, seed, exclude);
  }
  return generateWitchNames(styles as WitchStyleId[], gender, count, seed, exclude);
}

function getPoolSize(mode: NameClusterMode, styles: string[], gender: WitchGender): number {
  if (mode === "town") return townPoolSize(styles as TownStyleId[]);
  if (mode === "village") return villagePoolSize(styles as VillageStyleId[]);
  return witchPoolSize(styles as WitchStyleId[], gender);
}

export default function NameClusterGenerator({ mode }: { mode: NameClusterMode }) {
  const cfg = MODE_CONFIG[mode];
  const [selectedStyles, setSelectedStyles] = useState<string[]>([]);
  const [gender, setGender] = useState<WitchGender>("any");
  const [count, setCount] = useState<number>(5);
  const [items, setItems] = useState<GeneratedNameItem[]>(() =>
    rollForMode(mode, [], "any", 5, cfg.initialSeed, new Set()),
  );
  const [favorites, setFavorites] = useState<string[]>([]);
  const [history, setHistory] = useState<string[]>([]);
  const [copiedKey, setCopiedKey] = useState<string>("");
  const seenNamesRef = useRef<Set<string>>(new Set(items.map((item) => item.name)));

  const poolTotal = useMemo(
    () => getPoolSize(mode, selectedStyles, gender),
    [mode, selectedStyles, gender],
  );

  const runRoll = useCallback(
    (nextStyles: string[], nextGender: WitchGender, nextCount: number) => {
      const seen = seenNamesRef.current;
      let next = rollForMode(mode, nextStyles, nextGender, nextCount, newSeed(), seen);
      if (next.length < nextCount) {
        seen.clear();
        next = rollForMode(mode, nextStyles, nextGender, nextCount, newSeed(), seen);
      }
      for (const item of next) seen.add(item.name);

      setItems((prev) => {
        const prevNames = prev.map((p) => p.name);
        setHistory((h) => {
          const merged = [...prevNames, ...h];
          const deduped: string[] = [];
          for (const n of merged) {
            if (!deduped.includes(n)) deduped.push(n);
            if (deduped.length >= 16) break;
          }
          return deduped;
        });
        return next;
      });

      track("generate_success", {
        tool_type: cfg.toolType,
        result_count: next.length,
        result_source: "editorial_pool",
        locale: "en",
      });
      track("tool_use", { tool_type: cfg.toolType, action: "generate", locale: "en" });
    },
    [mode, cfg.toolType],
  );

  const toggleStyle = (styleId: string) => {
    const nextStyles =
      styleId === ""
        ? []
        : selectedStyles.includes(styleId)
          ? selectedStyles.filter((s) => s !== styleId)
          : [...selectedStyles, styleId];
    setSelectedStyles(nextStyles);
    seenNamesRef.current.clear();
    runRoll(nextStyles, gender, count);
    track("filter_select", {
      tool_type: cfg.toolType,
      filter_name: "style",
      filter_value: styleId || "all",
      locale: "en",
    });
  };

  const selectGender = (nextGender: WitchGender) => {
    setGender(nextGender);
    seenNamesRef.current.clear();
    runRoll(selectedStyles, nextGender, count);
    track("filter_select", {
      tool_type: cfg.toolType,
      filter_name: "gender",
      filter_value: nextGender,
      locale: "en",
    });
  };

  const selectCount = (nextCount: number) => {
    setCount(nextCount);
    runRoll(selectedStyles, gender, nextCount);
  };

  const copyOne = async (key: string, value: string) => {
    if (await copyText(value)) {
      setCopiedKey(key);
      setTimeout(() => setCopiedKey((c) => (c === key ? "" : c)), 1500);
      track("copy_result", { tool_type: cfg.toolType, locale: "en", result_type: key });
    }
  };

  const toggleFavorite = (name: string) => {
    setFavorites((prev) =>
      prev.includes(name) ? prev.filter((item) => item !== name) : [name, ...prev].slice(0, 30),
    );
  };

  const chip = (active: boolean) =>
    `text-xs sm:text-sm px-3 py-1.5 rounded-lg border transition-all ${
      active
        ? "border-[var(--neon-cyan)] text-[var(--neon-cyan)] bg-[rgba(0,229,255,0.10)]"
        : "border-white/10 text-[var(--text-secondary)] hover:border-[var(--neon-cyan)]/40"
    }`;

  return (
    <section id="tool" className="max-w-4xl mx-auto px-4 sm:px-6 scroll-mt-20">
      <div className="glass-card p-5 sm:p-8">
        <div className="mb-4">
          <p className="text-xs uppercase tracking-widest text-[var(--text-muted)] mb-2">Style</p>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Style filters">
            <button
              type="button"
              onClick={() => toggleStyle("")}
              className={chip(selectedStyles.length === 0)}
              aria-pressed={selectedStyles.length === 0}
            >
              All styles
            </button>
            {cfg.styles.map((style) => {
              const active = selectedStyles.includes(style.id);
              return (
                <button
                  key={style.id}
                  type="button"
                  onClick={() => toggleStyle(style.id)}
                  className={chip(active)}
                  aria-pressed={active}
                >
                  {style.label}
                </button>
              );
            })}
          </div>
        </div>

        {mode === "witch" && (
          <div className="mb-4">
            <p className="text-xs uppercase tracking-widest text-[var(--text-muted)] mb-2">Gender / Vibe</p>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Gender filter">
              {WITCH_GENDERS.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => selectGender(g.id)}
                  className={chip(gender === g.id)}
                  aria-pressed={gender === g.id}
                >
                  {g.label}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 pb-4 border-b border-white/10">
          <div className="flex items-center gap-2" role="group" aria-label="Batch count">
            <span className="text-xs uppercase tracking-widest text-[var(--text-muted)]">Count:</span>
            {COUNTS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => selectCount(c)}
                className={chip(count === c)}
                aria-pressed={count === c}
              >
                {c}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => runRoll(selectedStyles, gender, count)}
            className="btn-generate"
          >
            <span aria-hidden="true">🎲</span> {cfg.buttonLabel}
          </button>
        </div>

        <p className="text-xs text-[var(--text-muted)] mt-3">
          {poolTotal.toLocaleString("en-US")} unique {cfg.noun} name combinations · no repeats in session
        </p>

        <ul className="mt-4 divide-y divide-white/10 rounded-2xl border border-white/10 bg-white/[0.02]" aria-live="polite" data-generator-results>
          {items.map((item) => {
            const isFav = favorites.includes(item.name);
            const isCopied = copiedKey === item.id;
            return (
              <li
                key={item.id}
                className="px-4 sm:px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-baseline gap-2">
                    <span
                      className="text-lg sm:text-xl font-bold text-[var(--text-primary)] break-words"
                      style={{ fontFamily: "var(--font-display)" }}
                    >
                      {item.name}
                    </span>
                    <span className="text-xs text-[var(--neon-cyan)]">
                      {item.styleLabel} · {item.meta}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-0.5">{item.hook}</p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => copyOne(item.id, item.name)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                      isCopied
                        ? "border-[var(--neon-green)]/40 bg-[var(--neon-green)]/15 text-[var(--neon-green)]"
                        : "border-white/10 bg-white/[0.04] text-[var(--text-secondary)] hover:border-[var(--neon-cyan)]/50 hover:text-[var(--text-primary)]"
                    }`}
                  >
                    {isCopied ? "Copied!" : "Copy"}
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleFavorite(item.name)}
                    aria-pressed={isFav}
                    aria-label={isFav ? `Remove ${item.name} from favorites` : `Save ${item.name} to favorites`}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                      isFav
                        ? "border-[var(--neon-pink)]/50 bg-[var(--neon-pink)]/15 text-[var(--neon-pink)]"
                        : "border-white/10 bg-white/[0.04] text-[var(--text-muted)] hover:border-[var(--neon-pink)]/40 hover:text-[var(--text-primary)]"
                    }`}
                  >
                    {isFav ? "★ Saved" : "☆ Save"}
                  </button>
                </div>
              </li>
            );
          })}
        </ul>

        <div className="flex flex-wrap items-center justify-center gap-2 mt-4">
          <button
            type="button"
            onClick={() => copyOne("batch-all", items.map((i) => i.name).join("\n"))}
            className="px-4 py-2 rounded-xl text-xs sm:text-sm border border-white/10 text-[var(--text-secondary)] hover:border-[var(--neon-cyan)]/50 hover:text-[var(--text-primary)] transition-colors"
          >
            {copiedKey === "batch-all" ? "Copied all ✓" : `Copy all ${items.length} names`}
          </button>
        </div>

        {favorites.length > 0 && (
          <div className="mt-6 rounded-xl border border-[var(--neon-pink)]/25 bg-[var(--neon-pink)]/[0.05] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
              <p className="text-xs uppercase tracking-widest text-[var(--neon-pink)] font-semibold">
                ★ Saved Favorites ({favorites.length})
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => copyOne("fav-all", favorites.join("\n"))}
                  className="text-xs px-2.5 py-1 rounded-md border border-white/15 text-[var(--text-primary)] hover:border-[var(--neon-cyan)]/50"
                >
                  {copiedKey === "fav-all" ? "Copied!" : "Copy favorites"}
                </button>
                <button
                  type="button"
                  onClick={() => setFavorites([])}
                  className="text-xs px-2.5 py-1 rounded-md border border-white/10 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                >
                  Clear
                </button>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {favorites.map((fav) => (
                <button
                  key={fav}
                  type="button"
                  onClick={() => copyOne(`fav-${fav}`, fav)}
                  className="text-xs px-2.5 py-1 rounded-lg border border-white/15 bg-white/[0.05] text-[var(--text-primary)] hover:border-[var(--neon-cyan)]/50"
                >
                  {copiedKey === `fav-${fav}` ? `${fav} ✓` : fav}
                </button>
              ))}
            </div>
          </div>
        )}

        {history.length > 0 && (
          <div className="mt-5 pt-4 border-t border-white/10">
            <p className="text-xs uppercase tracking-widest text-[var(--text-muted)] mb-2">
              Recent history (click any name to copy)
            </p>
            <div className="flex flex-wrap gap-1.5">
              {history.slice(0, 12).map((name) => (
                <button
                  key={name}
                  type="button"
                  onClick={() => copyOne(`hist-${name}`, name)}
                  className="text-xs px-2.5 py-1 rounded-md border border-white/10 bg-white/[0.02] text-[var(--text-secondary)] hover:border-[var(--neon-cyan)]/40 hover:text-[var(--text-primary)]"
                >
                  {copiedKey === `hist-${name}` ? `${name} ✓` : name}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
