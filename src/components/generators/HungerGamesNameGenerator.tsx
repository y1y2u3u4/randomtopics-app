"use client";

import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { districts, formatReaping, generateBatch, generateReaping, seededRandom, type Filters } from "@/data/hungerGamesNames";
import { track } from "@/lib/track";

const storageKey = "rt_hunger_games_favorites_v1";
const storageChange = "rt:hunger-games-favorites-change";
const defaults: Filters = { district: 0, gender: "Any", style: "District" };
const initial = generateBatch(defaults, seededRandom(13));
const tool_type = "hunger_games_name_generator";
const primary = "w-full rounded-lg bg-[#ff863e] py-3 font-bold text-[#221d19] hover:bg-[#ffa969]";
const select = "mt-1 block w-full rounded-md border border-[#756959] bg-[#302e2b] px-2 py-2 text-base text-white";

function subscribe(refresh: () => void) {
  function onStorage(event: StorageEvent) {
    if (event.key === null || event.key === storageKey) refresh();
  }
  window.addEventListener("storage", onStorage);
  window.addEventListener(storageChange, refresh);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(storageChange, refresh);
  };
}

function snapshot() {
  try {
    return localStorage.getItem(storageKey);
  } catch {
    return null;
  }
}

function readNames(value: string | null): string[] {
  try {
    const data = JSON.parse(value ?? "[]");
    return Array.isArray(data) ? [...new Set<string>(data.filter(n => typeof n === "string"))] : [];
  } catch {
    return [];
  }
}

function CopyButton({ text, label = "Copy" }: { text: string; label?: string }) {
  const [status, setStatus] = useState("");
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setStatus("Copied");
      track("copy_result", { tool_type });
    } catch {
      setStatus("Copy failed");
    }
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setStatus(""), 1800);
  }

  return (
    <button type="button" className="rounded border border-current/40 px-3 py-2 text-sm font-bold" onClick={copy} aria-live="polite">
      {status || label}
    </button>
  );
}

export default function HungerGamesNameGenerator() {
  const [filters, setFilters] = useState(defaults);
  const [{ tickets, reaping }, setBatch] = useState({ tickets: initial, reaping: false });
  const simulatorText = reaping ? formatReaping(tickets) : "";
  const saved = useSyncExternalStore(subscribe, snapshot, () => null);
  const [pending, setFavorites] = useState<string[] | null>(null);
  const favorites = pending ?? readNames(saved);
  const results = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (!pending) return;
    try {
      localStorage.setItem(storageKey, JSON.stringify(pending));
    } catch {
      return;
    }
    window.dispatchEvent(new Event(storageChange));
  }, [pending]);

  useEffect(() => subscribe(() => setFavorites(null)), []);

  function toggle(name: string) {
    setFavorites(prev => {
      const names = prev ?? readNames(saved);
      return names.includes(name) ? names.filter(n => n !== name) : [...names, name];
    });
  }

  function generate(isReaping: boolean) {
    const batch = isReaping ? generateReaping() : generateBatch(filters);
    setBatch({ tickets: batch, reaping: isReaping });
    results.current?.focus({ preventScroll: true });
    results.current?.scrollIntoView({ block: "start" });
    track("generate_success", {
      tool_type, count: batch.length,
      ...(isReaping ? { mode: "reaping", style: "Tribute" } : { mode: "standard", ...filters }),
    });
  }

  return (
    <div className="mx-auto max-w-4xl rounded-2xl bg-[#211f1c] p-4 text-[#faebc8] sm:p-6" data-hunger-games-name-generator>
      <div className="mb-4 grid grid-cols-2 gap-3 text-sm font-semibold sm:grid-cols-3">
        <label>District
          <select className={select} value={filters.district} onChange={e => setFilters({ ...filters, district: Number(e.target.value) })}>
            <option value={0}>Any</option>
            {districts.map((d, i) => <option key={d.industry} value={i + 1}>District {i + 1}</option>)}
          </select>
        </label>
        <label>Gender
          <select className={select} value={filters.gender} onChange={e => setFilters({ ...filters, gender: e.target.value as Filters["gender"] })}>
            <option>Any</option><option>Female</option><option>Male</option>
          </select>
        </label>
        <label className="col-span-2 sm:col-span-1">Style
          <select className={select} value={filters.style} onChange={e => setFilters({ ...filters, style: e.target.value as Filters["style"] })}>
            <option value="Capitol">Capitol — ornate</option>
            <option value="District">District — plain</option>
            <option value="Tribute">Tribute — arena-ready</option>
          </select>
        </label>
      </div>
      <div className="grid grid-cols-2 gap-3 text-sm sm:text-base">
        <button className={primary} onClick={() => generate(false)}>Generate 10 names</button>
        <button className="rounded-lg border border-[#ff863e] px-2 py-2 font-bold hover:bg-white/10" onClick={() => generate(true)}>
          Reaping mode (24 tributes)
        </button>
      </div>
      <div ref={results} tabIndex={-1} aria-label="Generated names" role="region" className="my-5 grid scroll-mt-24 gap-3 sm:grid-cols-2">
        {reaping && (
          <div className="flex flex-wrap items-center justify-between gap-3 sm:col-span-2">
            <p className="text-sm">Districts 1–12 · One female and one male per district</p>
            <CopyButton key={simulatorText} text={simulatorText} label="Copy all 24 for a Hunger Games simulator" />
          </div>
        )}
        {tickets.map(({ name, district, setting, gender }) => (
          <div key={name} className="relative rounded-md bg-[#f5e4bc] p-4 text-[#29211a] [mask:radial-gradient(circle_at_0_50%,transparent_6px,black_7px)_left/51%_100%_no-repeat,radial-gradient(circle_at_100%_50%,transparent_6px,black_7px)_right/51%_100%_no-repeat]">
            <div className="flex items-center gap-3">
              <span aria-label={`District ${district}`} className="-rotate-12 rounded-full border-4 border-double border-[#983916] p-2 font-mono text-lg font-bold leading-6 text-[#983916]">
                {String(district).padStart(2, "0")}
              </span>
              <strong className="flex-1 font-serif text-2xl leading-tight">{name}{reaping && <small className="text-base"> ({gender[0]})</small>}</strong>
              <button aria-label={`Favorite ${name}`} aria-pressed={favorites.includes(name)} className="size-11 text-3xl text-[#983916]" onClick={() => toggle(name)}>
                {favorites.includes(name) ? "★" : "☆"}
              </button>
            </div>
            <div className="mt-3 flex items-center justify-between gap-2 border-t border-dashed border-[#967953] pt-3">
              <p className="text-sm">{setting}</p>
              <CopyButton text={name} />
            </div>
          </div>
        ))}
      </div>
      <button className={primary} onClick={() => generate(reaping)}>Generate another batch</button>
      <div className="mt-6 flex items-center justify-between">
        <strong className="text-lg">Favorites</strong>
        {favorites.length > 0 && <CopyButton key={favorites.join()} text={favorites.join("\n")} label="Copy all" />}
      </div>
      {pending && <p role="status">Storage unavailable. Favorites last until you leave this page.</p>}
      {!favorites.length && <p className="text-sm">Star a name to save it here.</p>}
      {favorites.map(name => (
        <div className="flex items-center justify-between border-b border-white/20 py-2" key={name}>
          {name}
          <button className="p-2 text-sm underline" aria-label={`Remove ${name}`} onClick={() => toggle(name)}>Remove</button>
        </div>
      ))}
    </div>
  );
}
