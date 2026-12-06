"use client";

import { useState } from "react";
import { convert, decorate, DECORATIONS, MAX_INPUT_LENGTH } from "@/lib/generators/adoptMeFont";
import { checkUsername, ROBLOX_STYLES, usernameSuggestion } from "@/lib/generators/robloxFont";
import TextResultCard from "./TextResultCard";
import { copyText } from "@/lib/clipboard";

const QUICK = ["Obby King", "Tycoon Pro", "Noob Slayer", "Brick Scout"];
const field = "w-full min-w-0 rounded-lg border border-white/15 bg-[var(--bg-secondary)] p-2 text-sm";

export default function RobloxFontGenerator() {
  const [text, setText] = useState(QUICK[0]);
  const [frame, setFrame] = useState("none");
  const [feedback, setFeedback] = useState("");
  const length = Array.from(text).length;
  const rules = checkUsername(text);
  const validUsername = rules.every(({ pass }) => pass);
  const safe = usernameSuggestion(text);

  return (
    <section aria-label="Roblox font generator tool" id="tool" className="mx-auto max-w-3xl space-y-3 px-4 sm:px-6">
      <div className="grid grid-cols-[minmax(0,2fr)_minmax(0,1fr)] gap-2">
        <label className="text-sm">Your text
          <input className={field} value={text} onChange={(event) => {
            setText(Array.from(event.target.value).slice(0, MAX_INPUT_LENGTH).join(""));
            setFeedback("");
          }} />
        </label>
        <label className="text-sm">Frame
          <select className={field} value={frame} onChange={(event) => setFrame(event.target.value)}>
            {DECORATIONS.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}
          </select>
        </label>
      </div>
      <div className="flex flex-wrap gap-2">
        {QUICK.map((name) => <button key={name} type="button" className="rounded-lg border border-white/15 px-2 py-1.5 text-xs hover:bg-white/10" onClick={() => { setText(name); setFeedback(""); }}>{name}</button>)}
      </div>
      <p className={`text-xs ${length < 3 || length > 20 ? "text-red-400" : "text-[var(--text-secondary)]"}`}>Display name: {length} characters (3–20)</p>
      <div className="rounded-xl border border-white/10 p-3">
        <h2 className="text-sm font-semibold">Roblox username checker</h2>
        <ul className="mt-1 grid gap-1 text-xs sm:grid-cols-2">
          {rules.map(({ label, pass }) => <li key={label}>{pass ? "✓ Pass" : "✗ Fail"} · {label}</li>)}
        </ul>
        {!validUsername && safe && <button type="button" className="mt-2 text-sm text-[var(--neon-cyan)] [overflow-wrap:anywhere]" onClick={async () => setFeedback(await copyText(safe) ? "Username suggestion copied" : safe)}>
          Copy username-safe suggestion: {safe}
        </button>}
        <span role="status" className="ml-2 text-xs">{feedback}</span>
      </div>
      <p className="text-xs text-[var(--text-secondary)]">Roblox may hashtag or strip these characters. Try the style in your bio first. Frames add more symbols.</p>
      <div className="grid gap-2 sm:grid-cols-2">
        {ROBLOX_STYLES.map(({ id, label, tier }) => {
          const output = decorate(convert(text, id), frame);
          const outputLength = Array.from(output).length;
          return <TextResultCard key={id} label={label} text={output}>
            <p className="mt-2 text-xs text-[var(--text-secondary)]">{tier} · Username ✗</p>
            <p className="mt-1 text-xs text-[var(--text-muted)]">Display name, bio and chat may be filtered.</p>
            {output && <p className={`text-xs ${outputLength < 3 || outputLength > 20 ? "text-red-400" : "text-[var(--text-muted)]"}`}>Styled display name: {outputLength} / 20</p>}
          </TextResultCard>;
        })}
      </div>
    </section>
  );
}
