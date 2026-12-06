"use client";

import { useState, useSyncExternalStore } from "react";
import { copyText } from "@/lib/clipboard";
import { secureInt } from "@/lib/generators/secure";
import {
  CHARACTER_RACES, CLASSES, FIELDS, METHODS, characterFromKey, characterKey, generateCharacter, rerollCharacter,
  type Character, type Field, type StatMethod,
} from "@/lib/generators/dndCharacter";
import { ABILITIES, fmtMod } from "@/lib/generators/pointBuy";
import print from "./DndCharacterGenerator.module.css";

const button = "rounded-xl border border-white/20 px-3 py-2";
const primary = `${button} bg-[var(--neon-cyan)] font-bold text-slate-950`;
const seed = () => secureInt(0x1_0000_0000);
const labels: Record<Field, string> = { race: "Race", class: "Class", background: "Background", scores: "Scores", name: "Name", backstory: "Backstory" };
const readSearch = () => window.location.search;
const emptySearch = () => "";
function subscribe(callback: () => void) {
  window.addEventListener("popstate", callback);
  return () => window.removeEventListener("popstate", callback);
}

function CharacterCard({ c }: { c: Character }) {
  return (
    <article className={`${print.sheet} min-w-0 rounded-2xl border border-white/15 p-4`}>
      <h3 className="text-xl font-bold">{c.name}</h3>
      <p>Level 1 {c.race.label} {c.job} · {c.background} · {c.alignment}</p>
      <p className="mt-2">HP {c.hp} · AC {c.ac} (estimate) · Proficiency +{c.proficiency}</p>
      <p className="mt-3 text-sm">{METHODS[c.method]}</p>
      <dl className="my-2 grid grid-cols-3 gap-2 sm:grid-cols-6">
        {ABILITIES.map((ability, i) => (
          <div className="rounded-lg bg-white/5 p-2 text-center" key={ability}>
            <dt className="text-xs">{ability}</dt>
            <dd className="font-bold">{c.scores[i]} ({fmtMod(c.mods[i])})</dd>
            {c.dice && <dd className="text-xs" aria-label={`${ability} rolls ${c.dice[i].join(", ")}`}>{c.dice[i].join(" · ")}</dd>}
          </div>
        ))}
      </dl>
      <p><strong>Starting gear</strong></p>
      <ul className="mb-2 list-disc pl-5">{c.gear.map((item) => <li key={item}>{item}</li>)}</ul>
      <p><strong>Trait</strong> {c.trait}</p>
      <p><strong>Ideal</strong> {c.ideal}</p>
      <p><strong>Bond</strong> {c.bond}</p>
      <p><strong>Flaw</strong> {c.flaw}</p>
      <p className="mt-2"><strong>Backstory</strong> {c.backstory}</p>
    </article>
  );
}

function asText(c: Character) {
  return [
    `${c.name} — Level 1 ${c.race.label} ${c.job}`,
    `${c.background} · ${c.alignment}`,
    `HP ${c.hp} · AC ${c.ac} (estimate) · Proficiency +${c.proficiency}`,
    METHODS[c.method],
    ...ABILITIES.map((ability, i) => `${ability} ${c.scores[i]} (${fmtMod(c.mods[i])})${c.dice ? ` · Rolled ${c.dice[i].join(", ")}` : ""}`),
    "Starting gear", ...c.gear,
    `Trait — ${c.trait}`, `Ideal — ${c.ideal}`, `Bond — ${c.bond}`, `Flaw — ${c.flaw}`, `Backstory — ${c.backstory}`,
  ].join("\n");
}

const STARTER = [generateCharacter(20261206, { race: "", method: "roll" })];

export default function DndCharacterGenerator() {
  const search = useSyncExternalStore(subscribe, readSearch, emptySearch);
  const [generated, setGenerated] = useState<Character[]>();
  const [locks, setLocks] = useState<Field[]>([]);
  const [race, setRace] = useState("");
  const [job, setJob] = useState("");
  const [method, setMethod] = useState<StatMethod>();
  const [party, setParty] = useState<boolean>();
  const [status, setStatus] = useState("");
  const token = new URLSearchParams(search).get("seed");
  const shared = token?.length && token.length <= 360
    ? token.split("~").slice(0, 4).map(characterFromKey).filter((c): c is Character => c !== null)
    : [];
  // First visit shows a real character (fixed seed, identical on server and client) so the sheet is visible before any click.
  const results = generated ?? (shared.length ? shared : STARTER);
  const partyMode = party ?? results.length > 1;
  const statMethod = method ?? results[0]?.method ?? "roll";
  const generate = (fieldLocks: readonly Field[] = locks) => {
    const options = { race, classIndex: job ? Number(job) : undefined, method: statMethod };
    const next = Array.from({ length: partyMode ? 4 : 1 }, (_, i) => results[i]
      ? rerollCharacter(results[i], seed(), options, fieldLocks)
      : generateCharacter(seed(), options));
    setGenerated(next);
    setStatus(partyMode ? "Party generated" : "Character generated");
  };
  const copy = async (share: boolean) => {
    const url = new URL(window.location.href);
    url.searchParams.set("seed", results.map(characterKey).join("~"));
    const ok = await copyText(share ? url.toString() : results.map(asText).join("\n\n"));
    setStatus(ok ? (share ? "Share link copied" : "Character text copied") : "Clipboard unavailable");
  };
  return (
    <section className={`${print.tool} glass-card mx-auto grid w-[calc(100%-2rem)] max-w-4xl min-w-0 gap-4 p-4 sm:p-7`} aria-label="D&D character generator">
      <div className={`${print.controls} flex flex-wrap items-center gap-2`}>
        <button className={primary} type="button" onClick={() => generate()}>{results.length ? "Reroll unlocked" : "Generate character"}</button>
        <label className="flex items-center gap-2"><input type="checkbox" checked={partyMode} onChange={(e) => setParty(e.target.checked)} /> Party of four</label>
      </div>
      <div className={`${print.controls} grid grid-cols-2 gap-2 sm:grid-cols-3`}>
        <label className="grid min-w-0 gap-1 text-sm">Race<select className={button} value={race} onChange={(e) => setRace(e.target.value)}><option value="">Any race</option>{CHARACTER_RACES.map((r) => <option key={r.id} value={r.id}>{r.label}</option>)}</select></label>
        <label className="grid min-w-0 gap-1 text-sm">Class<select className={button} value={job} onChange={(e) => setJob(e.target.value)}><option value="">Any class</option>{CLASSES.map(([name], i) => <option key={name} value={i}>{name}</option>)}</select></label>
        <label className="col-span-2 grid gap-1 text-sm sm:col-span-1">Ability scores<select className={button} value={statMethod} onChange={(e) => setMethod(e.target.value as StatMethod)}>{Object.entries(METHODS).map(([id, label]) => <option key={id} value={id}>{label}</option>)}</select></label>
      </div>
      {results.length > 0 && <>
        <fieldset className={`${print.controls} flex flex-wrap gap-2`}>
          <legend className="mb-2 text-sm">Lock fields before rerolling</legend>
          {FIELDS.map((field) => (
            <div className={`${button} flex flex-wrap items-center gap-2 text-sm`} key={field}>
              <label><input type="checkbox" checked={locks.includes(field)} onChange={() => setLocks(locks.includes(field) ? locks.filter((f) => f !== field) : [...locks, field])} /> {labels[field]}</label>
              <button type="button" disabled={locks.includes(field)} className="underline disabled:opacity-40" onClick={() => generate(FIELDS.filter((f) => f !== field))} aria-label={`Reroll ${labels[field].toLowerCase()}`}>Reroll</button>
            </div>
          ))}
        </fieldset>
        <div className={`${print.controls} flex flex-wrap gap-2`}>
          <button className={button} type="button" onClick={() => copy(false)}>Copy text</button>
          <button className={button} type="button" onClick={() => copy(true)}>Share link</button>
          <button className={button} type="button" onClick={() => window.print()}>Print sheet</button>
        </div>
        <div className={`grid gap-3 ${results.length > 1 ? "lg:grid-cols-2" : ""}`}>
          {results.map((c, i) => <CharacterCard key={i} c={c} />)}
        </div>
      </>}
      <p className={print.controls} role="status">{status}</p>
    </section>
  );
}
