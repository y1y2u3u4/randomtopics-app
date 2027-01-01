"use client";

import { useEffect, useMemo, useState } from "react";
import { NEXT_GENERATOR_RESULT_EVENT } from "@/data/nextGenerator";
import { track } from "@/lib/track";
import { runs, generate, limit, type Candidate, type Lock, type Style } from "@/data/shipNames/engine";
import { decodeShare, encodeShare, example, type Selection } from "@/data/shipNames/share";
import { downloadCard, ink, inks, paper } from "@/data/shipNames/card";

declare global {
  interface Window { __rtShipFragment?: string }
}

const examples = [example.names, ["Kenji", "Lucia"], ["Juno", "Theo", "Wren"]];
const styles: Style[] = ["Blend", "Imagery", "Tags"];
const storageKey = "rt-ship-favorites-v1";
const button = "min-h-11 min-w-11 cursor-pointer px-2 font-semibold hover:underline focus-visible:outline-2";
const batch = 4;
const shareKey = "rt-ship-share-v1";

function readFavorites(): Selection[] {
  try {
    const links = JSON.parse(localStorage.getItem(storageKey) ?? "[]");
    return Array.isArray(links) ? links.slice(0, 50).filter((s) => typeof s === "string")
      .map(decodeShare).filter(s => s.selected) : [];
  } catch {
    return [];
  }
}

function Lettering({ row, onLock }: { row: Candidate; onLock?: (lock: Lock) => void }) {
  const spans = runs(row.parts);
  const groups: Candidate["parts"][] = [];
  for (const p of row.parts) {
    const last = groups.at(-1);
    if (last && last[0].sources[0] === p.sources[0]) last.push(p);
    else groups.push([p]);
  }
  return groups.map((group, i) => {
    const start = row.parts.indexOf(group[0]);
    const run = spans.findLast(r => r.source === group[0].sources[0] && r.start <= start);
    const letters = group.map(({text,sources}, j) => (
      <span key={j} style={sources.length > 1
        ? { backgroundImage: ink(sources), backgroundClip: "text", color: "transparent" }
        : { color: ink(sources) }}>{text}</span>
    ));
    return run && onLock ? (
      <button key={i} className="min-h-11 max-w-full cursor-pointer relative after:absolute after:inset-y-0 after:left-1/2 after:w-full after:min-w-11 after:-translate-x-1/2 hover:underline"
        aria-label={"Lock " + run.text + " from name " + (run.source + 1)}
        onClick={() => onLock(run)}>{letters}</button>
    ) : <span key={i}>{letters}</span>;
  });
}

export default function ShipNames() {
  const [selection, setSelection] = useState(example);
  const [lock, setLock] = useState<Lock>();
  const [offset, setOffset] = useState(0);
  const [saved, setSaved] = useState<Selection[]>([]);
  const [notice, setNotice] = useState("");
  const { names, words, style, selected } = selection;

  function reset(next: Selection) {
    setSelection(next);
    setLock(undefined);
    setOffset(0);
    setNotice("");
  }

  useEffect(() => {
    function restore(initial = false) {
      let hash = window.__rtShipFragment;
      delete window.__rtShipFragment;
      try {
        if (!hash && initial) {
          const navigation = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
          if (navigation?.type === "reload") hash = sessionStorage.getItem(shareKey) ?? undefined;
          else sessionStorage.removeItem(shareKey);
        }
      } catch { /* A fresh link still works in private browsing. */ }
      if (!hash) return;
      const restored = decodeShare(hash);
      try {
        if (restored.selected) sessionStorage.setItem(shareKey, encodeShare(restored));
        else sessionStorage.removeItem(shareKey);
      } catch { /* Reload recovery requires tab storage. */ }
      reset(restored);
    }
    let mounted = true;
    queueMicrotask(() => {
      if (!mounted) return;
      restore(true);
      window.dispatchEvent(new Event(NEXT_GENERATOR_RESULT_EVENT));
      setSaved(readFavorites());
    });
    const onHashChange = () => restore();
    window.addEventListener("hashchange", onHashChange);
    return () => {
      mounted = false;
      window.removeEventListener("hashchange", onHashChange);
    };
  }, []);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(""), 3000);
    return () => clearTimeout(timer);
  }, [notice]);

  const { results, status } = useMemo(() => generate(names, style, words, lock), [names, style, words, lock]);
  const favoriteKeys = useMemo(() => new Set(saved.map(encodeShare)), [saved]);
  const chosen = results.find(r => r.name === selected);
  const ranked = chosen ? [chosen, ...results.filter(r => r !== chosen)] : results;

  const visible = ranked.length ? [ranked[0], ...ranked.slice(1 + offset, 1 + offset + batch)] : [];
  const lastBatch = 1 + offset + batch >= ranked.length;

  function edit(field: "names" | "words", i: number, value: string) {
    reset({ ...selection, selected: "", [field]: selection[field].map((v,j) => j === i ? limit(value) : v) });
  }

  function toggleSave(item: Selection, active: boolean) {
    const next = active ? saved.filter(s => encodeShare(s) !== encodeShare(item)) : [item, ...saved];
    if (next.length > 50) return setNotice("Remove a favorite to save another.");
    setSaved(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next.map(encodeShare)));
      setNotice(active ? "Removed from favorites." : "Saved on this device.");
    } catch {
      setNotice("Storage is unavailable. Changes last until you leave.");
    }
    track("ship_save");
  }

  async function copy(item: Selection, share: boolean) {
    try {
      await navigator.clipboard.writeText(share ? location.origin + location.pathname + encodeShare(item) : item.selected);
      setNotice(share ? "Link copied. Anyone with the link can read the names." : "Name copied.");
      track(share ? "ship_share" : "ship_copy");
    } catch {
      setNotice("Couldn’t copy. Check clipboard permissions.");
    }
  }

  function pin(row: Candidate, lock: Lock) {
    setLock(lock);
    setSelection({ ...selection, selected: row.name });
    setOffset(0);
    track("ship_lock");
  }

  return (
    <div data-ship-tool data-clarity-mask="true" className="mx-auto max-w-5xl px-3 sm:px-6 text-sm">
      <div style={{ backgroundColor: paper }} className="grid grid-cols-1 gap-3 rounded-2xl px-4 py-3 text-[#222638] md:grid-cols-[38%_1fr] md:grid-rows-[auto_1fr] md:gap-7 md:p-6">
        <div data-ship-inputs className="min-w-0 scroll-mt-20">
          <div className="grid grid-cols-2 gap-2">
            {names.map((name,i) => (
              <div key={i} className="min-w-0">
                <label className="font-semibold">Name {i+1}
                  <input className="block w-full min-h-11 rounded border border-gray-400 border-l-4 bg-white px-2 text-base"
                    style={{borderLeftColor: inks[i]}} value={name} autoComplete="off" spellCheck={false}
                    onChange={e => edit("names", i, e.target.value)} />
                </label>
                {style === "Imagery" && <label>Word {i+1}
                  <input className="block w-full min-h-11 rounded border border-gray-400 bg-white px-2 text-base"
                    value={words[i]} autoComplete="off" spellCheck={false} placeholder={["moon","fox"][i]}
                    onChange={e => edit("words", i, e.target.value)} />
                </label>}
                {names.length > 2 && <button className={button} aria-label={"Remove name " + (i+1)}
                  onClick={() => reset({ ...selection, selected: "", names: names.filter((_,j) => j !== i), words: words.filter((_,j) => j !== i) })}>Remove</button>}
              </div>
            ))}
          </div>
          {names.length < 4 && <button className={button} onClick={() => reset({ ...selection, selected: "", names: [...names, ""], words: [...words, ""] })}>+ Add a name</button>}
          <div role="group" aria-label="Style" className="grid grid-cols-3 border-y border-gray-300">
            {styles.map(s => <button key={s} aria-pressed={style === s} className={button + " aria-pressed:bg-[#222638] aria-pressed:text-white"}
              onClick={() => { reset({ ...selection, style: s, selected: "" }); track("ship_style"); }}>{s}</button>)}
          </div>
          {lock && <button className={button + " mt-2 rounded bg-amber-100 break-all"} onClick={() => reset({...selection, selected: ""})}>
            Locked {lock.text} · Unlock ×
          </button>}
          <p className="mt-2 text-xs">Select a name below. Tap a colored part of the top name to lock it.</p>
        </div>
        <div className="min-w-0 md:row-span-2">
          {status === "latin" ? <p>Blends support Latin letters only. Switch to Tags to keep your names as written.</p>
            : status === "missing" ? <p>Fill in each name to see results.</p>
            : status === "words" ? <p>Enter one word for each name to create imagery names.</p>
            : !results.length && <p>No matches. Try longer names or switch to Tags.</p>}
          <ol aria-label="Ranked ship names">
            {visible.map((row,i) => {
              const item = { ...selection, selected: row.name };
              const active = favoriteKeys.has(encodeShare(item));
              const rank = i === 0 ? 1 : offset + i + 1;
              const number = <span className="font-bold tabular-nums">{String(rank).padStart(2,"0")}</span>;
              const segments = runs(row.parts);
              const sources = segments.map(({source,text}) => text + " from " + (style === "Imagery" ? words[source] : names[source]));
              const actions = <>
                <button className={button} onClick={() => copy(item,false)}>Copy</button>
                <button className={button} aria-pressed={active} onClick={() => toggleSave(item,active)}>{active ? "Saved ✓" : "Save"}</button>
              </>;
              if (i > 0) return (
                <li key={row.name} value={rank} className="flex items-center border-b border-gray-300 text-xs">
                  <button className="flex min-h-11 min-w-11 flex-1 cursor-pointer items-center gap-3 py-2 text-left"
                    aria-label={"Select " + row.name + ". " + sources.join(", ")}
                    onClick={() => { setSelection(item); setOffset(0); setNotice(row.name + " selected."); }}>
                    {number}
                    <span className="min-w-0">
                      <span className="block truncate text-2xl font-extrabold" style={{fontFamily:"var(--font-display)"}}>
                        <Lettering row={row} />
                      </span>
                      <span className="block">{sources.join(" · ")}</span>
                    </span>
                  </button>
                  {actions}
                </li>
              );
              return (
                <li key={row.name} className="border-b border-gray-300 py-1">
                  <div className="flex items-baseline gap-3">
                    {number}
                    <div aria-label={row.name} style={{ fontFamily: "var(--font-display)" }}
                      className="min-w-0 text-5xl font-extrabold leading-tight [overflow-wrap:anywhere] sm:text-6xl">
                      <Lettering row={row} onLock={run => pin(row,run)} />
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-x-1 text-xs">
                    {segments.map((run,j) => (
                      <span key={j} className="max-w-full [overflow-wrap:anywhere]">
                        {j > 0 && " · "}
                        <button className="min-h-11 min-w-11 max-w-full cursor-pointer underline decoration-dotted underline-offset-4" onClick={() => pin(row,run)}>{sources[j]}</button>
                      </span>
                    ))}
                  </div>
                  <div className="flex flex-wrap text-xs">
                    {actions}
                    <button className={button} onClick={async () => {
                      try { await downloadCard(row,names); track("ship_download"); }
                      catch { setNotice("Couldn’t create the card in this browser."); }
                    }}>Download PNG</button>
                    <button className={button} onClick={() => copy(item,true)}>Copy link</button>
                  </div>
                </li>
              );
            })}
          </ol>
          {ranked.length > batch + 1 && <button className={button} onClick={() => {
            setOffset(lastBatch ? 0 : offset + batch);
            track("ship_more");
          }}>{lastBatch ? "Back to top names" : "More names"}</button>}
        </div>
        <div className="self-start">
          <p className="font-bold">Try an example</p>
          {examples.map(group => <button key={group.join()} className={button + " block"} onClick={event => {
            reset({ ...example, names: group, words: group.map(() => "") });
            // The examples sit below the results on phones, so bring the new top name into view.
            event.currentTarget.closest("[data-ship-tool]")?.querySelector("[data-ship-inputs]")?.scrollIntoView({ block: "nearest" });
          }}>{group.join(" + ")}</button>)}
          {saved.length > 0 && <p className="mt-3 font-bold">Favorites on this device</p>}
          {saved.map(s => <button key={encodeShare(s)} className={button + " break-all"} onClick={() => reset(s)}>{s.selected}</button>)}
        </div>
      </div>
      <p role="status" aria-live="polite" className="sticky bottom-3 z-10 mx-auto w-fit rounded bg-[#222638] px-4 py-2 text-white empty:hidden">{notice}</p>
    </div>
  );
}
