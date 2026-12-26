"use client";

import { useEffect, useRef, useState } from "react";
import { copyText } from "@/lib/clipboard";
import { track } from "@/lib/track";
import { signs, toHieroglyphs, fromHieroglyphs } from "@/lib/generators/hieroglyphs";
import { drawCartouche, themes, type Theme } from "@/lib/generators/cartouche";

const EV = { tool_type: "hieroglyphics_translator", locale: "en" };
const button = "rounded-xl px-3 py-2 border border-white/15 text-sm hover:border-amber-300 aria-pressed:bg-amber-100 aria-pressed:text-stone-900 disabled:opacity-50";
// A single X expands into two signs, and a single pool reads back as SH.
const limit = (s: string, length: number) => Array.from(s).slice(0, length).join("");

function Cartouche({ text, vertical, theme }: { text: string; vertical: boolean; theme: Theme }) {
  const [image, setImage] = useState("");
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let active = true;
    drawCartouche(text, vertical, theme).then(
      url => { if (active) setImage(url); },
      () => { if (active) setFailed(true); },
    );
    return () => { active = false; };
  }, [text, vertical, theme]);

  return (
    <div className="text-center">
      <div className="name-ring flex items-center justify-center rounded-xl min-h-24 my-3" style={{ backgroundColor: themes[theme][0], color: themes[theme][1] }}>
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element -- local canvas export
          <img className={vertical ? "max-h-[36svh] w-auto" : "max-h-52 max-w-full"} src={image} alt={text} />
        ) : <span className="break-all text-2xl">{text}</span>}
      </div>
      {failed ? <p role="alert">Couldn’t draw the signs. Reload to retry the font download.</p> :
        <a className="inline-block text-sm font-bold underline underline-offset-4" href={image || undefined} download="cartouche.png"
          onClick={() => image && track("hieroglyphics_translator_download", EV)}>Download PNG</a>}
    </div>
  );
}

export default function HieroglyphicsTranslator() {
  const [input, setInput] = useState("");
  const [decode, setDecode] = useState(false);
  const [vertical, setVertical] = useState(false);
  const [theme, setTheme] = useState<Theme>("Papyrus");
  const [status, setStatus] = useState("");
  const [hint, setHint] = useState("");
  const field = useRef<HTMLInputElement>(null);
  const held = useRef(false);
  const timer = useRef<number | undefined>(undefined);
  const symbols = decode ? input : toHieroglyphs(input);
  const output = decode ? fromHieroglyphs(input) : symbols;

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const color = params.get("theme");
    if (params.has("name")) {
      const frame = requestAnimationFrame(() => {
        const restored = limit(params.get("name") ?? "", 192);
        setInput(restored);
        setDecode(params.get("mode") === "read");
        setVertical(params.get("layout") === "vertical");
        if (color && Object.hasOwn(themes, color)) setTheme(color as Theme);
      });
      return () => cancelAnimationFrame(frame);
    }
  }, []);

  function edit(value: string, source: string) {
    setStatus("");
    const max = Math.max(96, Array.from(input).length);
    if (source !== "swap" && Array.from(value).length > max) {
      setStatus("Name is too long. Try a shorter spelling.");
      return;
    }
    setInput(value);
    if (source !== "typing" || (!input && value)) track("hieroglyphics_translator_use", { ...EV, content_source: source });
  }

  function insert(glyph: string) {
    const start = field.current?.selectionStart ?? input.length;
    const end = field.current?.selectionEnd ?? start;
    const before = input.slice(0, start) + glyph;
    edit(before + input.slice(end), "keyboard");
    requestAnimationFrame(() => field.current?.setSelectionRange(before.length, before.length));
  }

  async function share() {
    const url = new URL(location.pathname, location.origin);
    url.searchParams.set("name", input);
    if (decode) url.searchParams.set("mode", "read");
    if (vertical) url.searchParams.set("layout", "vertical");
    url.searchParams.set("theme", theme);
    if (navigator.share) {
      try {
        await navigator.share({ title: "My Egyptian cartouche", url: url.href });
        track("share_result", { ...EV, content_source: "native" });
        return;
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") return;
      }
    }
    const copied = await copyText(url.href);
    setStatus(copied ? "Link copied" : url.href);
    if (copied) track("share_result", { ...EV, content_source: "link" });
  }

  return (
    <section id="tool" className="egyptian max-w-3xl mx-auto px-4 sm:px-6 scroll-mt-20">
      <div className="glass-card p-3 sm:p-6 space-y-3">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Translation direction">
          {["English → Signs", "Signs → Letters"].map((label, i) =>
            <button key={label} className={button} aria-pressed={decode === !!i} onClick={() => {
              if (decode !== !!i) { edit(output, "swap"); setDecode(!!i); }
            }}>{label}</button>)}
        </div>
        <input ref={field} value={input} onChange={e => edit(e.target.value, "typing")} spellCheck={false}
          aria-label={decode ? "Paste hieroglyphs" : "Your name"} placeholder={decode ? "Paste signs or tap the keyboard" : "Type your name…"}
          className="w-full rounded-xl text-xl p-3 bg-[var(--bg-secondary)] border border-white/15" />
        <div className="flex gap-4 text-sm items-center">
          {["Cleopatra", "Alexander"].map(name => <button key={name} onClick={() => { edit(name, "sample"); setDecode(false); }}>{name}</button>)}
          <button onClick={() => edit("", "clear")}>Clear</button>
          <small className="ml-auto">{Array.from(input).length}/{Math.max(96, Array.from(input).length)}</small>
        </div>
        <div className="flex justify-between gap-2 flex-wrap">
          <select aria-label="Layout" className={button} value={vertical ? "Vertical" : "Horizontal"} onChange={e => setVertical(e.target.value === "Vertical")}>
            <option>Horizontal</option><option>Vertical</option>
          </select>
          <select aria-label="Theme" className={button} value={theme} onChange={e => setTheme(e.target.value as Theme)}>
            {Object.keys(themes).map(color => <option key={color}>{color}</option>)}
          </select>
        </div>
        <div aria-live="polite" className="break-all text-center">
          {decode ? output : <span className="sr-only">{output}</span>}
          {symbols.trim() ? <Cartouche key={JSON.stringify([symbols, vertical, theme])} text={symbols} vertical={vertical} theme={theme} />
            : <p className="name-ring rounded-xl p-6 bg-[#f7e3b6] text-[#452c19]">Your cartouche will appear here</p>}
        </div>
        <div className="flex gap-2 justify-center">
          <button className={button} disabled={!output.trim()} onClick={async () => {
            const ok = await copyText(output);
            setStatus(ok ? "Copied ✓" : output);
            if (ok) track("copy_result", EV);
          }}>Copy result</button>
          <button className={button} disabled={!output.trim()} onClick={share}>Share link</button>
        </div>
        <p role="status" className="text-xs break-all text-center">{status || "Shared links include your input."}</p>
      </div>
      <div className="glass-card p-4 mt-5">
        <h2 className="font-bold text-lg">Hieroglyph keyboard</h2>
        <p className="text-sm min-h-12" aria-live="polite">{hint || "Tap to insert a sign. Hover or hold to see its Gardiner number and sound."}</p>
        <div className="grid grid-cols-5 sm:grid-cols-9 gap-1">
          {signs.map(({ glyph, code, letters, sound, description }) => {
            const info = `${code} · ${description} · ${sound}`;
            return <button key={code} aria-label={info} className="rounded-lg border border-white/15 hover:border-amber-300 select-none py-1"
              onMouseEnter={() => setHint(info)} onFocus={() => setHint(info)}
              onPointerDown={() => {
                held.current = false;
                timer.current = window.setTimeout(() => { held.current = true; setHint(info); }, 450);
              }}
              onPointerUp={() => clearTimeout(timer.current)} onPointerCancel={() => clearTimeout(timer.current)}
              onContextMenu={e => e.preventDefault()}
              onClick={e => { if (!held.current || !e.detail) insert(glyph); setHint(info); }}>
              <span className="block text-2xl">{glyph}</span><span className="text-xs">{letters}</span>
            </button>;
          })}
        </div>
      </div>
    </section>
  );
}
