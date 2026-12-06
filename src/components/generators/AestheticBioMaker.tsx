"use client";

import { useState, useSyncExternalStore } from "react";
import { BIO_FONTS, BIO_PLATFORMS, BIO_VIBES, bioShareSearch, countBioCharacters, generateBios, readBioShare } from "@/lib/generators/aestheticBio";
import { convert, decorate, DECORATIONS } from "@/lib/generators/adoptMeFont";
import { newSeed } from "@/lib/randomGenerators";
import { copyText } from "@/lib/clipboard";
import TextResultCard from "./TextResultCard";

const field = "w-full min-w-0 rounded-lg border border-white/15 bg-[var(--bg-secondary)] p-2 text-sm";
const button = "rounded-lg border border-white/15 px-3 py-2 text-sm hover:bg-white/10";
const subscribe = () => () => {};

export default function AestheticBioMaker() {
  const search = useSyncExternalStore(subscribe, () => location.search, () => "");
  const [changes, setChanges] = useState<Partial<ReturnType<typeof readBioShare>>>({});
  const settings = { ...readBioShare(search), ...changes };
  const { mode, vibe, frame, seed } = settings;
  const [name, setName] = useState("");
  const [input, setInput] = useState("");
  const [linkStatus, setLinkStatus] = useState("");
  const platform = BIO_PLATFORMS.find(({ id }) => id === settings.platform) ?? BIO_PLATFORMS[0];
  const update = (change: typeof changes) => {
    setChanges((previous) => ({ ...previous, ...change }));
    setLinkStatus("");
  };
  const generated = generateBios(vibe, platform.limit, name, [], seed).results;
  const cards = mode === "generate"
    ? generated.map((bio, index) => ({ id: bio.id, label: `Bio ${index + 1}`, text: bio.text }))
    : BIO_FONTS.map(({ id, label }) => ({ id, label, text: decorate(convert(input, id, 500), frame) }));

  return (
    <section aria-label="Aesthetic bio maker tool" id="tool" className="mx-auto max-w-3xl space-y-3 px-4 sm:px-6">
      <div className="flex flex-wrap gap-2">
        <button type="button" aria-pressed={mode === "generate"} className={`${button} aria-pressed:border-[var(--neon-cyan)]`} onClick={() => update({ mode: "generate" })}>Generate</button>
        <button type="button" aria-pressed={mode === "decorate"} className={`${button} aria-pressed:border-[var(--neon-cyan)]`} onClick={() => update({ mode: "decorate" })}>Decorate my text</button>
      </div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        <label className="text-sm">Platform
          <select className={field} value={platform.id} onChange={(event) => update({ platform: event.target.value as typeof platform.id })}>
            {BIO_PLATFORMS.map(({ id, label, limit }) => <option key={id} value={id}>{label} ({limit})</option>)}
          </select>
        </label>
        {mode === "generate" ? <>
          <label className="text-sm">Vibe
            <select className={field} value={vibe} onChange={(event) => update({ vibe: event.target.value as typeof vibe })}>
              {BIO_VIBES.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}
            </select>
          </label>
          <label className="col-span-2 text-sm sm:col-span-1">Name (optional)
            <input className={field} value={name} onChange={(event) => setName(Array.from(event.target.value).slice(0, 24).join(""))} />
          </label>
        </> : (
          <label className="text-sm">Frame
            <select className={field} value={frame} onChange={(event) => update({ frame: event.target.value })}>
              {DECORATIONS.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}
            </select>
          </label>
        )}
      </div>
      {mode === "decorate" && <label className="block text-sm">Your bio
        <textarea className={field} rows={3} value={input} onChange={(event) => setInput(Array.from(event.target.value).slice(0, 500).join(""))} />
      </label>}
      <div className="flex flex-wrap items-center gap-2">
        {mode === "generate" && <button type="button" className="btn-generate !px-5 !py-2" onClick={() => update({ seed: newSeed() })}>Shuffle bios</button>}
        <button type="button" className={button} onClick={async () => {
          const url = new URL(location.pathname, location.origin);
          url.search = bioShareSearch(settings);
          setLinkStatus(await copyText(url.href) ? "Settings link copied" : url.href);
        }}>Copy settings link</button>
        <span role="status" className="min-w-0 text-xs [overflow-wrap:anywhere]">{linkStatus}</span>
      </div>
      <div className="grid gap-2 sm:grid-cols-2">
        {cards.map(({ id, label, text }) => {
          const count = countBioCharacters(text);
          return <TextResultCard key={id} label={label} text={text}>
            <p className={`mt-2 text-xs ${count > platform.limit ? "text-red-400" : "text-[var(--text-muted)]"}`}>
              {count} / {platform.limit} characters{count > platform.limit && " · over limit"}
            </p>
          </TextResultCard>;
        })}
      </div>
    </section>
  );
}
