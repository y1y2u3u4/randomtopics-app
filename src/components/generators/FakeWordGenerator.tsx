"use client";

import { useState } from "react";
import { copyText } from "@/lib/clipboard";
import { track } from "@/lib/track";
import {
  LENGTH_CHOICES, SYLLABLE_CHOICES, generateFakeWords,
  type FakeWord, type LengthChoice, type SyllableChoice,
} from "@/lib/generators/fakeWords";

const COUNTS = [10, 20, 50];
const TOOL = "fake_word_generator";

const chip = (active: boolean) =>
  `text-sm px-3.5 py-1.5 rounded-lg border transition-all ${
    active
      ? "border-[var(--neon-cyan)] text-[var(--neon-cyan)] bg-[rgba(0,229,255,0.08)]"
      : "border-[rgba(255,255,255,0.08)] text-[var(--text-secondary)] hover:border-[var(--neon-cyan)]/40"
  }`;

// Fixed seed for the first render so server and client markup match.
const INITIAL_SEED = 20261202;

export default function FakeWordGenerator() {
  const [syllables, setSyllables] = useState<SyllableChoice>(2);
  const [length, setLength] = useState<LengthChoice>("any");
  const [count, setCount] = useState(10);
  const [words, setWords] = useState<FakeWord[]>(() => generateFakeWords({ syllables: 2, length: "any" }, 10, INITIAL_SEED));
  const [showSyllables, setShowSyllables] = useState(false);
  const [flash, setFlash] = useState(false);

  const run = (s = syllables, l = length, n = count) => {
    const seed = crypto.getRandomValues(new Uint32Array(1))[0];
    setWords(generateFakeWords({ syllables: s, length: l }, n, seed));
    track("generate_success", { tool_type: TOOL, result_count: n, locale: "en" });
  };

  const copy = async () => {
    if (!(await copyText(words.map((w) => w.word).join("\n")))) return;
    setFlash(true);
    setTimeout(() => setFlash(false), 1500);
    track("copy_result", { tool_type: TOOL, locale: "en" });
  };

  return (
    <section id="tool" className="max-w-4xl mx-auto px-4 sm:px-6 scroll-mt-20">
      <div className="glass-card p-5 sm:p-8">
        <div className="mb-4">
          <p className="text-xs uppercase tracking-widest text-[var(--text-muted)] mb-2">Syllables</p>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Syllables">
            {SYLLABLE_CHOICES.map((o) => (
              <button key={o.value} type="button" aria-pressed={syllables === o.value} className={chip(syllables === o.value)}
                onClick={() => { setSyllables(o.value); run(o.value, length, count); }}>{o.label}</button>
            ))}
          </div>
        </div>
        <div className="mb-4">
          <p className="text-xs uppercase tracking-widest text-[var(--text-muted)] mb-2">Word length (letters)</p>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Word length">
            {LENGTH_CHOICES.map((o) => (
              <button key={o.value} type="button" aria-pressed={length === o.value} className={chip(length === o.value)}
                onClick={() => { setLength(o.value); run(syllables, o.value, count); }}>{o.label}</button>
            ))}
          </div>
        </div>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mt-6">
          <label className="flex items-center gap-2 text-sm text-[var(--text-secondary)]">
            How many
            <select value={count} onChange={(e) => setCount(Number(e.target.value))}
              className="bg-[var(--bg-secondary)] border border-white/10 rounded-lg px-2 py-1.5 text-[var(--text-primary)]">
              {COUNTS.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </label>
          <label className="flex items-center gap-2 text-sm text-[var(--text-secondary)]">
            <input type="checkbox" checked={showSyllables} onChange={(e) => setShowSyllables(e.target.checked)} />
            Show how to say it
          </label>
          <button type="button" onClick={() => run()} className="btn-generate">Generate fake words</button>
        </div>
        <div aria-live="polite" className="mt-6 min-h-[22rem]" data-generator-results>
          <ul className="flex flex-wrap justify-center gap-3">
            {words.map((w) => (
              <li key={w.word} className="rounded-2xl border border-white/10 bg-white/[0.03] px-5 py-3 text-center">
                <span className="block text-2xl sm:text-3xl font-bold text-[var(--text-primary)]" style={{ fontFamily: "var(--font-display)" }}>{w.word}</span>
                <span className="block text-[11px] text-[var(--text-muted)] mt-0.5 min-h-[1rem]">
                  {showSyllables ? w.hyphenated : `${w.syllables} syllable${w.syllables > 1 ? "s" : ""} · ${w.word.length} letters`}
                </span>
              </li>
            ))}
          </ul>
        </div>
        <div className="flex justify-center mt-4">
          <button type="button" onClick={copy} className={chip(false)}>{flash ? "Copied!" : "Copy list"}</button>
        </div>
      </div>
    </section>
  );
}
