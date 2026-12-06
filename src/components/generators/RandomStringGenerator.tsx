"use client";

import { useState, useSyncExternalStore } from "react";
import { copyText } from "@/lib/clipboard";
import {
  CHARSETS, PRESETS, entropyBits, randomStrings, readStringSettings, stringAlphabet, stringSettingsQuery,
  type Charset, type Preset, type Separator, type StringSettings,
} from "@/lib/generators/randomString";

const button = "rounded-xl border border-white/20 px-3 py-2";
const groupLabels: Record<Charset, string> = { upper: "A–Z", lower: "a–z", digits: "0–9", symbols: "Symbols", custom: "Custom characters" };
const separators: Record<Separator, string> = { newline: "\n", comma: ",", space: " " };
const readSearch = () => window.location.search;
const emptySearch = () => "";
function subscribe(callback: () => void) {
  window.addEventListener("popstate", callback);
  return () => window.removeEventListener("popstate", callback);
}

export default function RandomStringGenerator() {
  const search = useSyncExternalStore(subscribe, readSearch, emptySearch);
  const [draft, setDraft] = useState<StringSettings>();
  const [output, setOutput] = useState<string[]>([]);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const s = draft ?? readStringSettings(search);
  const uuid = s.preset === "uuid";
  const bits = uuid ? 122 : entropyBits(s.length, stringAlphabet(s).length, s.unique);

  function update(patch: Partial<StringSettings>) {
    const next = { ...s, ...patch };
    setDraft(next);
    setError("");
    if (!("separator" in patch)) setOutput([]);
    const url = new URL(window.location.href);
    for (const [key, value] of stringSettingsQuery(next)) url.searchParams.set(key, value);
    window.history.replaceState(null, "", url);
  }

  function toggleGroup(group: Charset) {
    update({ preset: "custom", groups: s.groups.includes(group) ? s.groups.filter((value) => value !== group) : [...s.groups, group] });
  }

  function generate() {
    try {
      const strings = randomStrings(s);
      setOutput(strings);
      setError("");
      setStatus(`Generated ${strings.length} ${strings.length === 1 ? "string" : "strings"}`);
    } catch (cause) {
      setOutput([]);
      setStatus("");
      setError(cause instanceof Error ? cause.message : "Could not generate strings.");
    }
  }

  const joined = () => output.join(separators[s.separator]);
  const copy = async (value: string, label: string) => setStatus(await copyText(value) ? label : "Clipboard unavailable");
  function download() {
    const url = URL.createObjectURL(new Blob([joined()], { type: "text/plain;charset=utf-8" }));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "random-strings.txt";
    anchor.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <section aria-label="Random string generator" className="glass-card mx-auto grid w-[calc(100%-2rem)] max-w-4xl min-w-0 gap-4 p-4 sm:p-7">
      <div className="flex flex-wrap gap-2" aria-label="Presets">
        {(Object.entries(PRESETS) as [Preset, typeof PRESETS[Preset]][]).map(([id, preset]) => (
          <button className={`${button} text-sm aria-pressed:border-[var(--neon-cyan)] aria-pressed:text-[var(--neon-cyan)]`} type="button" key={id}
            aria-pressed={s.preset === id} onClick={() => update({
              preset: id, length: preset.length,
              groups: (Object.keys(CHARSETS) as Charset[]).filter((group) => group !== "custom" && [...CHARSETS[group]].every((char) => preset.chars.includes(char))),
              exclude: false, unique: false,
            })}>{preset.label}</button>
        ))}
      </div>
      <div className="flex flex-wrap items-end gap-3">
        <label className="grid gap-1 text-sm">Length<input className={`${button} w-24`} type="number" min="1" max="256" disabled={uuid} value={uuid ? 36 : s.length || ""} onChange={(e) => update({ length: Number(e.target.value) })} /></label>
        <label className="grid gap-1 text-sm">Count<input className={`${button} w-24`} type="number" min="1" max="500" value={s.count || ""} onChange={(e) => update({ count: Number(e.target.value) })} /></label>
        <button className={`${button} bg-[var(--neon-cyan)] font-bold text-slate-950`} type="button" onClick={generate}>Generate</button>
      </div>
      <fieldset className="flex flex-wrap gap-x-4 gap-y-2" disabled={uuid}>
        <legend className="mb-2 text-sm">Character set</legend>
        {(Object.entries(groupLabels) as [Charset, string][]).map(([id, label]) => (
          <label key={id}><input type="checkbox" checked={s.groups.includes(id)} onChange={() => toggleGroup(id)} /> {label}</label>
        ))}
      </fieldset>
      {!uuid && s.groups.includes("custom") && <label className="grid gap-1 text-sm">Custom characters<input className={button} value={s.custom} maxLength={2048} onChange={(e) => update({ custom: e.target.value })} /></label>}
      {s.preset === "api" && <label className="grid gap-1 text-sm">API key prefix<input className={button} value={s.prefix} maxLength={64} onChange={(e) => update({ prefix: e.target.value })} /></label>}
      <fieldset className="flex flex-wrap gap-x-4 gap-y-2" disabled={uuid}>
        <legend className="sr-only">Character restrictions</legend>
        <label><input type="checkbox" checked={s.exclude} onChange={(e) => update({ exclude: e.target.checked })} /> Exclude ambiguous (0O1lI)</label>
        <label><input type="checkbox" checked={s.unique} onChange={(e) => update({ unique: e.target.checked })} /> No repeated characters</label>
      </fieldset>
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <meter aria-label="Entropy in bits" min={0} max={128} low={40} high={80} optimum={128} value={Math.min(bits, 128)} />
        <span>{Math.round(bits)} bits · {bits >= 80 ? "Strong" : bits >= 40 ? "OK" : "Weak"}</span>
      </div>
      <p className="text-sm text-[var(--text-muted)]">Generated in your browser and never sent anywhere. The URL saves preset and numeric settings. Custom characters, your prefix and results stay off the URL.</p>
      {error && <p role="alert">{error}</p>}
      <p className="sr-only" role="status">{status}</p>
      {output.length > 0 && <>
        <div className="flex flex-wrap items-center gap-2">
          <label className="text-sm">Separator <select className={button} value={s.separator} onChange={(e) => update({ separator: e.target.value as Separator })}><option value="newline">Newline</option><option value="comma">Comma</option><option value="space">Space</option></select></label>
          <button className={button} type="button" onClick={() => copy(joined(), "All strings copied")}>Copy all</button>
          <button className={button} type="button" onClick={download}>Download .txt</button>
        </div>
        <ul className="max-h-96 min-w-0 divide-y divide-white/15 overflow-y-auto rounded-xl border border-white/15">
          {output.map((value, i) => <li className="flex min-w-0 items-center gap-2 p-2" key={i}>
            <code className="min-w-0 flex-1 [overflow-wrap:anywhere]">{value}</code>
            <button className={button} type="button" aria-label={`Copy string ${i + 1}`} onClick={() => copy(value, `String ${i + 1} copied`)}>Copy</button>
          </li>)}
        </ul>
      </>}
    </section>
  );
}
