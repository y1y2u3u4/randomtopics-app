"use client";

import { useState } from "react";
import { track } from "@/lib/track";
import { copyText } from "@/lib/clipboard";
import { pickOneOrTwo, scoreSeries, type BestOf, type Pick } from "@/lib/generators/oneOrTwo";

const ev = { tool_type: "one_or_two", locale: "en" };

export default function OneOrTwo() {
  const [labels, setLabels] = useState<[string, string]>(["", ""]);
  const [bestOf, setBestOf] = useState<BestOf>(1);
  const [series, setSeries] = useState<Pick[]>([]);
  const [history, setHistory] = useState<Pick[]>([]);
  const [copied, setCopied] = useState(false);

  const last = series.at(-1) ?? null;
  const score = scoreSeries(series, bestOf);
  const name = (p: Pick) => labels[p - 1].trim();
  const winnerText = score.winner ? `${score.winner}${name(score.winner) ? ` — ${name(score.winner)}` : ""}` : "";

  function pick() {
    const next = pickOneOrTwo();
    setSeries((s) => (scoreSeries(s, bestOf).winner ? [next] : [...s, next]));
    setHistory((h) => [next, ...h].slice(0, 20));
    setCopied(false);
    track("generate_success", { ...ev, result_count: 1 });
  }

  return (
    <section className="max-w-3xl mx-auto px-4 sm:px-6">
      <div className="glass-card p-5 sm:p-8 text-center">
        <div className="grid grid-cols-2 gap-3 sm:gap-5">
          {([1, 2] as const).map((p) => (
            <div key={p}>
              <div data-picked={last === p}
                className={`flex h-28 sm:h-40 items-center justify-center rounded-2xl border-2 text-6xl sm:text-8xl font-extrabold transition-all ${last === p ? "border-[var(--neon-cyan)] text-[var(--neon-cyan)] scale-105" : `border-[var(--glass-border,rgba(255,255,255,0.12))] text-[var(--text-muted)] ${last ? "opacity-40" : ""}`}`}>
                {p}
              </div>
              <input value={labels[p - 1]} maxLength={40} aria-label={`What option ${p} means (optional)`} placeholder={`${p} means… (optional)`}
                onChange={(e) => setLabels((l) => (p === 1 ? [e.target.value, l[1]] : [l[0], e.target.value]))}
                className="mt-2 w-full rounded-lg border border-white/10 bg-transparent px-3 py-2 text-center text-sm text-[var(--text-primary)] outline-none focus:border-[var(--neon-cyan)]" />
            </div>
          ))}
        </div>
        <p aria-live="polite" className="mt-4 min-h-[3.5rem] text-xl sm:text-2xl font-bold text-[var(--text-primary)]">
          {!last ? "Tap the button to get 1 or 2"
            : bestOf === 1 ? `It's ${winnerText}`
              : score.winner ? `${winnerText} wins ${Math.max(score.one, score.two)}–${Math.min(score.one, score.two)}`
                : `Round ${series.length}: ${last} · score ${score.one}–${score.two}`}
        </p>
        <button onClick={pick} className="btn-generate">{last ? "Pick again" : "Pick 1 or 2"}</button>
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2" role="group" aria-label="Series length">
          {([1, 3, 5] as const).map((n) => (
            <button key={n} aria-pressed={bestOf === n} className={`mode-chip ${bestOf === n ? "!border-[var(--neon-cyan)] !text-[var(--neon-cyan)]" : ""}`}
              onClick={() => { setBestOf(n); setSeries([]); }}>
              {n === 1 ? "One pick" : `Best of ${n}`}
            </button>
          ))}
          {score.winner && (
            <button className="mode-chip" onClick={() => void copyText(`1 or 2? It picked ${winnerText}. randomtopics.app/1-or-2`).then(setCopied)}>
              {copied ? "Copied ✓" : "Copy result"}
            </button>
          )}
        </div>
        {history.length > 1 && (
          <p className="mt-4 text-xs text-[var(--text-muted)]">
            Last {history.length}: {history.join(" ")} · 1 came up {history.filter((h) => h === 1).length}×, 2 came up {history.filter((h) => h === 2).length}×
          </p>
        )}
      </div>
    </section>
  );
}
