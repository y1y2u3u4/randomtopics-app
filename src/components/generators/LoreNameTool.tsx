"use client";

import { useEffect, useRef, useState } from "react";
import { ANY, defaultFilters, drawBatch, seededRandom, type FilterDef, type Filters, type LoreName, type Rng } from "@/data/loreNames/engine";
import { track } from "@/lib/track";
import { useFavoriteNames } from "@/lib/useFavoriteNames";

export type LoreTheme = "wow" | "medieval" | "tiefling" | "greek" | "exile";

interface Skin {
  panel: string; field: string; primary: string; list: string; card: string;
  token: string; tones: string[]; name: string; muted: string; action: string;
}

// One material per page: war banners, vellum with painted initials, wax seals
// on a dark contract, and black-figure pottery.
const SKINS: Record<LoreTheme, Skin> = {
  exile: {
    panel: "bg-[#17191a] text-[#ebe3d2]",
    field: "border-[#82786a] bg-[#2b2f30] text-[#ebe3d2]",
    primary: "bg-[#d9622f] text-[#100d0b] hover:bg-[#ed7743]",
    list: "gap-3 md:grid-cols-2",
    card: "items-center bg-[#2b2f30] px-3 py-2 [clip-path:polygon(10px_0,calc(100%_-_10px)_0,100%_10px,100%_calc(100%_-_10px),calc(100%_-_10px)_100%,10px_100%,0_calc(100%_-_10px),0_10px)]",
    token: "size-4 rounded-full border-2 border-[#82786a]",
    tones: ["bg-[#17191a]"],
    name: "font-serif text-xl [font-variant:small-caps]", muted: "text-[#b5ada0]", action: "text-[#ffa37a]",
  },
  wow: {
    panel: "bg-[#131c2c] text-[#e9eef7]",
    field: "border-[#4a5d7e] bg-[#1e2a40] text-white",
    primary: "bg-[#f2b33d] text-[#1d1503] hover:bg-[#ffc95f]",
    list: "gap-3 sm:grid-cols-2",
    card: "rounded-sm bg-[#1e2a40] pr-3 pb-3 pl-3",
    token: "h-16 w-11 self-start pt-2 text-white [clip-path:polygon(0_0,100%_0,100%_100%,50%_78%,0_100%)]",
    tones: ["bg-[#2459a8]", "bg-[#a32a22]", "bg-[#2f7a5c]"],
    name: "font-serif text-[1.45rem]", muted: "text-[#b3c0d6]", action: "text-[#ffd27a]",
  },
  medieval: {
    panel: "bg-[#f0e3c6] text-[#2a1d10]",
    field: "border-[#a58a5a] bg-[#fbf4e1] text-[#2a1d10]",
    primary: "bg-[#1f3f86] text-white hover:bg-[#2c53aa]",
    list: "gap-x-8 sm:grid-cols-2",
    card: "border-b border-[#c5ab78] py-3",
    token: "size-12 border-2 border-[#c9972b] text-[#ffe9a8] outline-1 outline-[#2a1d10]",
    tones: ["bg-[#1f3f86]", "bg-[#a83220]", "bg-[#356338]"],
    name: "font-serif text-[1.45rem]", muted: "text-[#5c4526]", action: "text-[#8b2415]",
  },
  tiefling: {
    panel: "bg-[#1a0c17] text-[#f6e6ea]",
    field: "border-[#6d3a56] bg-[#2b1526] text-white",
    primary: "bg-[#f0692f] text-[#210a05] hover:bg-[#ff854f]",
    list: "gap-3 sm:grid-cols-2",
    card: "rounded-lg border border-[#4d2740] bg-[#271322] p-3",
    token: "size-12 -rotate-6 rounded-[47%_53%_44%_56%/55%_45%_58%_42%] text-[#ffe3dc] ring-4 ring-black/25 ring-inset",
    tones: ["bg-[#a81e2c]", "bg-[#4d6b1f]", "bg-[#5d3c9c]"],
    name: "font-serif text-[1.45rem]", muted: "text-[#d3b3c2]", action: "text-[#ff9f73]",
  },
  greek: {
    panel: "bg-[#de6c28] text-[#1c100a]",
    field: "border-[#1c100a] bg-[#f4dcc0] text-[#1c100a]",
    primary: "bg-[#1c100a] text-[#f8d9b4] hover:bg-[#3a2115]",
    list: "gap-2 sm:grid-cols-2",
    card: "bg-[#1c100a] p-3 text-[#fbe6cd]",
    token: "size-12 rounded-full border-2 border-[#e58a58] text-[#e58a58]",
    tones: ["bg-transparent", "bg-[#472312]"],
    name: "font-serif text-xl", muted: "text-[#e0bd9b]", action: "text-[#ffb184]",
  },
};

function CopyButton({ text, label = "Copy", tool, className }: { text: string; label?: string; tool: string; className: string }) {
  const [status, setStatus] = useState("");
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setStatus("Copied");
      track("copy_result", { tool_type: tool });
    } catch {
      setStatus("Copy failed");
    }
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setStatus(""), 1800);
  }
  return <button type="button" className={className} onClick={copy} aria-live="polite">{status || label}</button>;
}

function Options({ def }: { def: FilterDef }) {
  const groups = [...new Set(def.options.map(o => o.group))];
  return groups.map(group => {
    const options = def.options.filter(o => o.group === group)
      .map(o => <option key={o.value} value={o.value}>{o.label}</option>);
    return group ? <optgroup key={group} label={group}>{options}</optgroup> : options;
  });
}

interface Props {
  tool: string;
  theme: LoreTheme;
  filters: FilterDef[];
  draw: (filters: Filters, random: Rng, index: number) => LoreName;
  seed: number;
}

export default function LoreNameTool({ tool, theme, filters: defs, draw, seed }: Props) {
  const skin = SKINS[theme];
  const [filters, setFilters] = useState(() => defaultFilters(defs));
  const [batch, setBatch] = useState(() => drawBatch(draw, defaultFilters(defs), seededRandom(seed)));
  const { favorites, toggle, unsaved } = useFavoriteNames(`rt_${tool}_favorites_v1`);
  const results = useRef<HTMLDivElement>(null);
  const small = `min-h-11 px-2 text-sm font-bold underline-offset-4 hover:underline ${skin.action}`;
  const primary = `min-h-12 w-full rounded-md px-4 font-bold ${skin.primary}`;

  function generate(next: Filters, jump = false) {
    const names = drawBatch(draw, next);
    setBatch(names);
    track("generate_success", { tool_type: tool, count: names.length, ...next });
    if (!jump) return;
    results.current?.focus({ preventScroll: true });
    results.current?.scrollIntoView({ block: "start" });
  }

  function change(id: string, value: string) {
    const next = { ...filters, [id]: value };
    setFilters(next);
    generate(next);
  }

  const exile = theme === "exile";
  const options = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const details = options.current;
    if (!details) return;
    const wide = window.matchMedia("(min-width: 40rem)");
    const sync = () => { details.open = wide.matches; };
    sync();
    wide.addEventListener("change", sync);
    return () => wide.removeEventListener("change", sync);
  }, []);

  const controls = defs.map((def, i) => (
    <label key={def.id} className={!exile && i === 0 ? "col-span-2 sm:col-span-1" : ""}>{def.label}
      <select className={`mt-1 block ${exile && i === 0 ? "h-12" : "min-h-11"} w-full rounded-md border px-2 text-base ${skin.field}`}
        value={filters[def.id] ?? ANY} onChange={e => change(def.id, e.target.value)}>
        <Options def={def} />
      </select>
    </label>
  ));
  const reroll = <button type="button" className={`${exile ? "h-12" : "mt-3"} ${primary}`} onClick={() => generate(filters)}>Generate 10 names</button>;

  return (
    <div className={`mx-auto max-w-4xl p-4 sm:rounded-b-2xl sm:p-6 ${skin.panel}`} data-lore-name-tool={tool}>
      {exile ? (
        <div className="grid grid-cols-2 items-end gap-x-3 text-sm font-semibold">
          {controls[0]}
          {reroll}
          <details ref={options} className="col-span-2 sm:mt-3">
            <summary className="cursor-pointer py-3 text-[#ffa37a] sm:hidden">More options</summary>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">{controls.slice(1)}</div>
          </details>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 text-sm font-semibold sm:grid-cols-3">{controls}</div>
          {reroll}
        </>
      )}
      <div ref={results} tabIndex={-1} role="region" aria-label="Generated names" className={`mt-4 grid scroll-mt-24 outline-none ${skin.list}`}>
        {batch.map(item => {
          const starred = favorites.includes(item.name);
          return (
            <div key={item.name} className={`flex gap-3 ${skin.card}`} data-name={item.name}>
              <span aria-hidden="true" className={`flex shrink-0 items-center justify-center font-serif text-2xl font-bold ${skin.token} ${skin.tones[item.tone]}`}>
                {!exile && (item.script ?? item.name).normalize("NFD")[0]}
              </span>
              <div className="min-w-0 flex-1 pt-1">
                <strong className={`block leading-tight break-words ${skin.name}`}>{item.name}</strong>
                {item.script && <span lang="el" className="block text-lg leading-snug">{item.script}</span>}
                <span className={`block text-xs font-semibold ${skin.muted}`}>{item.tag}{exile && ` · ${item.name.length}/23`}</span>
                <p className="mt-1 text-sm leading-5">{item.note}</p>
              </div>
              <div className="flex shrink-0 flex-col items-end">
                <button type="button" aria-label={`Favorite ${item.name}`} aria-pressed={starred} className={`size-11 text-2xl ${skin.action}`} onClick={() => toggle(item.name)}>
                  {starred ? "★" : "☆"}
                </button>
                <CopyButton text={item.script ? `${item.name} (${item.script})` : item.name} tool={tool} className={small} />
              </div>
            </div>
          );
        })}
      </div>
      <div className="mt-4 grid gap-2 sm:grid-cols-[1fr_auto]">
        <button type="button" className={primary} onClick={() => generate(filters, true)}>Generate another batch</button>
        <CopyButton key={batch[0].name} text={batch.map(n => n.name).join("\n")} label="Copy all 10" tool={tool} className={`min-h-12 rounded-md border px-5 font-bold ${skin.field}`} />
      </div>
      <div className="mt-5 flex min-h-11 items-center justify-between">
        <strong className="text-lg">Favorites</strong>
        {favorites.length > 0 && <CopyButton key={favorites.join()} text={favorites.join("\n")} label="Copy all" tool={tool} className={`min-h-11 rounded-md border px-3 text-sm font-bold ${skin.field}`} />}
      </div>
      {unsaved && <p role="status" className="text-sm">Storage unavailable. Favorites last until you leave this page.</p>}
      {!favorites.length && <p className="text-sm">Star a name to save it here.</p>}
      {favorites.map(name => (
        <div className="flex items-center justify-between border-b border-current/20" key={name}>
          {name}
          <button type="button" className="min-h-11 px-2 text-sm underline" aria-label={`Remove ${name}`} onClick={() => toggle(name)}>Remove</button>
        </div>
      ))}
    </div>
  );
}
