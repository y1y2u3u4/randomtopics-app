"use client";

import { useState } from "react";
import { ages, matchTraps, materials, times } from "@/data/leprechaunTraps";
import { usePartyPrint } from "./PartyPrint";

const notes = {
  "cheeky": [
    "My left boot got away first. My right boot took a little convincing. Next year I might have to visit in my socks!",
    "I nearly called for the Leprechaun Rescue Squad. Then I remembered the emergency rainbow tucked in my hat. Whoosh!",
  ],
  "sorry-I-escaped": [
    "I’m sorry I slipped away before breakfast. A rainbow was missing its green stripe, and I had to stitch it back in before sunrise.",
    "I’m sorry I couldn’t stay. My pocket watch rang at dawn and I had just enough time to catch the last snail home.",
  ],
  "proud-of-you": [
    "I’m proud of the way you turned ordinary things into an invention. I had to stop and think twice before I found a way out.",
    "You thought like an engineer and built like an artist. I’m so proud of you! I sketched your design in my little book of clever things.",
  ],
};
const clues = {
  "tiny footprints": "Look for tiny footprints. Can you tell where I hopped?",
  "gold coins": "I left some gold coins for you to count.",
  "green milk": "I left you green milk. My clover spoon does that!",
  "messy room": "That messy room is my doing. I turned a somersault on the way out!",
  "rainbow trail": "Follow the rainbow trail to see where I went.",
};
const field = "mt-1 block min-h-11 w-full rounded-xl border border-white/30 bg-[var(--bg-primary)] px-3";

export function Letter({ name, trap, clue, tone, version }: {
  name: string; trap: string; clue: keyof typeof clues | ""; tone: keyof typeof notes; version: number;
}) {
  return (
    <article style={{ background: "white", border: "2px solid #17623d", padding: "2mm", breakInside: "avoid", overflowWrap: "anywhere" }}>
      <div style={{ border: "1px solid #ad790d", padding: "8% 7%", color: "#15422e", font: "15pt/1.55 Georgia, serif" }}>
        <h2 style={{ textAlign: "center", fontSize: "21pt", fontWeight: "bold", lineHeight: 1.2 }}>A Letter from a Leprechaun</h2>
        <p style={{ marginTop: "8mm" }}>Dear {Array.from(name.trim()).slice(0, 30).join("") || "________________"},</p>
        <p style={{ marginTop: "5mm" }}>I visited {trap.trim() || "your trap"} last night. What a surprise!</p>
        <p style={{ marginTop: "5mm" }}>{notes[tone][version]}</p>
        {clue && <p style={{ marginTop: "5mm" }}>{clues[clue]}</p>}
        <p style={{ marginTop: "8mm" }}>Happy St. Patrick’s Day!<br /><em>Your neighborhood leprechaun</em></p>
      </div>
    </article>
  );
}

export default function LeprechaunTraps() {
  const [selected, setSelected] = useState<(typeof materials)[number][]>([]);
  const [time, setTime] = useState("");
  const [age, setAge] = useState("");
  const [name, setName] = useState("");
  const [trap, setTrap] = useState("");
  const [clue, setClue] = useState<keyof typeof clues | "">("");
  const [tone, setTone] = useState<keyof typeof notes>("cheeky");
  const [version, setVersion] = useState(0);
  const { print, portal } = usePartyPrint();
  const results = matchTraps(selected, time, age);
  const letter = (blank: boolean) => <Letter name={blank ? "" : name} trap={trap} tone={tone} version={version} clue={clue} />;

  return (
    <div className="mx-auto max-w-3xl space-y-5 px-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-xl font-bold">What do you have?</h2>
        <a href="#letter" className="text-cyan-200 underline">Skip to printable letter</a>
      </div>
      <div className="flex flex-wrap gap-2">
        {materials.map(item => (
          <button key={item} aria-pressed={selected.includes(item)}
            className="min-h-10 rounded-full border border-white/30 px-3 text-sm aria-pressed:bg-emerald-200 aria-pressed:text-slate-950"
            onClick={() => setSelected(selected.includes(item) ? selected.filter(m => m !== item) : [...selected, item])}>
            {item}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap items-end gap-3">
        <label className="flex-1">Time
          <select className={field} value={time} onChange={e => setTime(e.target.value)}>
            <option value="">Any time</option>
            {times.map(t => <option key={t}>{t}</option>)}
          </select>
        </label>
        <label className="flex-1">Age
          <select className={field} value={age} onChange={e => setAge(e.target.value)}>
            <option value="">All ages</option>
            {ages.map(a => <option key={a}>{a}</option>)}
          </select>
        </label>
        <button className="min-h-11 underline" onClick={() => { setSelected([]); setTime(""); setAge(""); }}>Reset</button>
      </div>
      <p className="text-sm text-[var(--text-muted)]">Build with a grown-up. Keep small pieces and string away from little children. Use a plastic jar and large paper coins for younger helpers.</p>
      <p aria-live="polite" className="font-bold">{results.length ? `${results.length} trap ${results.length === 1 ? "idea" : "ideas"}` : "No traps within one material. Add supplies or reset the filters."}</p>
      <div className="space-y-2">
        {results.map(({ trap: idea, missing }) => (
          <details key={idea.name} className="rounded-xl border border-white/15 p-3">
            <summary className="cursor-pointer font-semibold">{idea.name} · {idea.time} · Ages {idea.age}
              {!!selected.length && !!missing.length && <span className="block text-sm text-amber-200">Missing 1 material: {missing[0]}</span>}
            </summary>
            <p className="my-3 text-emerald-200">{idea.materials.join(" · ")}</p>
            <ol className="list-decimal space-y-1 pl-5">{idea.steps.map(step => <li key={step}>{step}</li>)}</ol>
            <p className="my-3"><strong>Bait:</strong> {idea.bait}</p>
            <a href="#letter" className="underline" onClick={() => setTrap(idea.name)}>Use this trap in my letter</a>
          </details>
        ))}
      </div>
      <section id="letter" className="scroll-mt-24 space-y-4">
        <h2 className="text-2xl font-bold">Printable leprechaun letter</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <label>Child’s name (required for personalized print)
            <input required className={field} maxLength={30} value={name} onChange={e => setName(e.target.value)} />
          </label>
          <label>Trap name (optional)
            <input className={field} maxLength={40} value={trap} onChange={e => setTrap(e.target.value)} />
          </label>
          <label>Clue left behind
            <select className={field} value={clue} onChange={e => setClue(e.target.value as typeof clue)}>
              <option value="">No clue</option>
              {Object.keys(clues).map(c => <option key={c}>{c}</option>)}
            </select>
          </label>
          <label>Tone
            <select className={field} value={tone} onChange={e => { setTone(e.target.value as typeof tone); setVersion(0); }}>
              {Object.keys(notes).map(t => <option key={t}>{t}</option>)}
            </select>
          </label>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <button className="btn-generate disabled:opacity-50" disabled={!name.trim()} onClick={() => print(letter(false))}>Print letter</button>
          <button className="underline" onClick={() => print(letter(true))}>Print blank name</button>
          <button className="underline" onClick={() => setVersion((version + 1) % notes[tone].length)}>Generate another letter</button>
        </div>
        {letter(false)}
      </section>
      {portal}
    </div>
  );
}
