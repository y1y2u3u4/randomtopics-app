"use client";

import { useEffect, useState } from "react";
import { copyText } from "@/lib/clipboard";
import { freeFireNames, graphemeCount, IDEAS, VIBES, type Vibe } from "@/lib/generators/freeFireNames";
import { MAX_SOCIAL_FONT_LENGTH } from "@/lib/generators/socialFonts";

type Props = { locale: "en" | "es" };
const spanish: Record<Vibe, string> = {
  Clean: "Simple", Pro: "Pro", Royal: "Real", Dark: "Oscuro", Cute: "Tierno", Anime: "Anime", Esports: "Competitivo",
};

function CopyButton({ text, locale }: Props & { text: string }) {
  const es = locale === "es";
  const [feedback, setFeedback] = useState("");
  useEffect(() => {
    if (!feedback) return;
    const timer = setTimeout(() => setFeedback(""), 1800);
    return () => clearTimeout(timer);
  }, [feedback]);
  async function copy() {
    const ok = await copyText(text);
    setFeedback(ok ? (es ? "Copiado" : "Copied") : (es ? "Copia a mano" : "Copy manually"));
  }
  return (
    <button type="button" onClick={copy} aria-live="polite"
      className="min-h-10 min-w-16 cursor-pointer rounded-lg bg-cyan-300/10 px-3 text-sm font-bold text-cyan-200 hover:bg-cyan-300/20">
      {feedback || (es ? "Copiar" : "Copy")}
    </button>
  );
}

export function FreeFireSymbols({ locale }: Props) {
  return (
    <table className="w-full text-left [&_tr]:border-b [&_tr]:border-white/10 [&_td]:py-1">
      <thead><tr><th>{locale === "es" ? "Símbolo" : "Symbol"}</th><th className="text-right">{locale === "es" ? "Acción" : "Action"}</th></tr></thead>
      <tbody>{["꧁", "꧂", "亗", "么", "★", "×͜×", "ツ", "彡", "⚡", "♡"].map(symbol => (
        <tr key={symbol}><td className="select-all text-xl">{symbol}</td><td className="text-right"><CopyButton text={symbol} locale={locale} /></td></tr>
      ))}</tbody>
    </table>
  );
}

export default function FreeFireNameGenerator({ locale }: Props) {
  const es = locale === "es";
  const [input, setInput] = useState("Shadow");
  const [vibe, setVibe] = useState<Vibe>("Pro");
  const [shuffle, setShuffle] = useState(0);
  const [selected, setSelected] = useState(0);
  const names = freeFireNames(input, vibe, shuffle);
  const preview = names[selected] ?? names[0];
  const label = es ? "Tu nombre" : "Your name";

  function update(value: string) {
    setInput(value);
    setSelected(0);
  }

  function suggest() {
    const options = IDEAS.filter(word => word !== input);
    update(options[Math.floor(Math.random() * options.length)]);
  }

  return (
    <section aria-label={es ? "Estilos de nombre" : "Name styles"} className="mx-auto max-w-4xl space-y-3 px-4 sm:px-6">
      <div className="flex items-center justify-between text-sm font-semibold">
        <label htmlFor="ff-name">{label}</label>
        <button type="button" onClick={suggest} className="cursor-pointer py-1 text-cyan-300 hover:underline">
          {es ? "¿Sin nombre? Dame ideas" : "No name yet? Get ideas"}
        </button>
      </div>
      <div className="relative">
        <input id="ff-name" value={input} maxLength={MAX_SOCIAL_FONT_LENGTH} placeholder={label}
          onChange={event => update(event.target.value)} autoComplete="off" spellCheck={false}
          className="w-full rounded-xl border border-white/20 bg-white/5 py-3 pl-4 pr-20 text-base font-semibold focus:outline-cyan-300" />
        <span className="absolute top-3 right-4 font-mono text-slate-300">{graphemeCount(input.trim())}/12</span>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {VIBES.map(item => (
          <button key={item} type="button" aria-pressed={item === vibe} onClick={() => { setVibe(item); setSelected(0); }}
            className="min-h-9 grow cursor-pointer rounded-full border border-white/15 px-3 text-sm font-semibold hover:border-cyan-300 aria-pressed:bg-cyan-300 aria-pressed:text-slate-950">
            {es ? spanish[item] : item}
          </button>
        ))}
      </div>
      <div className="flex items-center gap-4 overflow-hidden rounded-xl border-l-4 border-amber-300 bg-linear-to-r from-indigo-950 via-violet-900/60 to-amber-400/15 p-4 shadow-lg sm:px-6">
        <div aria-hidden="true" className="grid size-10 shrink-0 rotate-45 place-items-center rounded-md border-2 border-amber-300 bg-amber-400/15 shadow-[0_0_18px_#fbbf2444]">
          <span className="-rotate-45 text-2xl text-amber-300">★</span>
        </div>
        <div className="min-w-0 flex-1 pl-1">
          <p className="text-[10px] font-bold tracking-widest text-amber-200 uppercase">{es ? "Vista previa en la sala" : "Lobby preview"}</p>
          <p aria-live="polite" className="text-xl font-bold wrap-anywhere text-white sm:text-3xl">{preview || label}</p>
        </div>
        {preview && <span className="font-mono text-sm text-amber-100">{graphemeCount(preview)}/12</span>}
        <div aria-hidden="true" className="hidden h-10 w-3 -skew-x-20 border-x-4 border-amber-300 sm:block" />
      </div>
      <div className="flex items-center justify-between gap-2 text-sm">
        <p className="text-slate-300">{es ? "Toca un nombre para verlo en la sala" : "Tap a name to preview it"}</p>
        <button type="button" disabled={!preview} onClick={() => { setShuffle(shuffle + 1); setSelected(0); }}
          className="min-h-10 cursor-pointer rounded-lg border border-white/20 px-3 font-semibold whitespace-nowrap hover:border-cyan-300">
          ↻ {es ? "Mezclar" : "Shuffle"}
        </button>
      </div>
      <ul className="grid gap-2 sm:grid-cols-2 sm:gap-3">
        {names.map((name, index) => {
          const count = graphemeCount(name);
          const fits = count <= 12;
          return (
            <li key={name} className={`flex items-center gap-2 rounded-xl border px-3 py-2 ${name === preview ? "border-cyan-300/70 bg-cyan-300/5" : "border-white/10 bg-white/4"}`}>
              <button type="button" onClick={() => setSelected(index)} aria-pressed={name === preview}
                className="min-w-0 flex-1 cursor-pointer text-left">
                <bdi className="block select-all text-lg wrap-anywhere">{name}</bdi>
                <span className="mr-2 font-mono text-xs text-slate-300">{count}/12</span>
                <span className={`rounded px-1.5 py-0.5 text-xs ${fits ? "bg-emerald-400/10 text-emerald-300" : "bg-amber-400/10 text-amber-300"}`}>
                  {fits ? (es ? "Hasta 12" : "Fits 12") : (es ? "Más de 12" : "Over 12")}
                </span>
              </button>
              <CopyButton text={name} locale={locale} />
            </li>
          );
        })}
      </ul>
      <p className="text-sm text-slate-300">{es
        ? "Los nombres de Free Fire suelen tener un límite de 12 caracteres. Compruébalo en el juego antes de pagar por el cambio de nombre."
        : "Free Fire nicknames are commonly limited to 12 characters — check in-game before paying for a name change."}</p>
    </section>
  );
}
