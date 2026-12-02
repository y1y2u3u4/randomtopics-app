import { createRng, type Rng } from "@/lib/randomGenerators";
import { WORDS } from "./words";

// Fake (invented) word generator. Words are assembled locally from original
// syllable rules: an onset, a vowel nucleus and an optional coda, so every
// result is pronounceable. No third-party word list is used or copied; the
// real-word list is only used to REJECT results that happen to be real words.

export type SyllableChoice = 0 | 1 | 2 | 3 | 4; // 0 = any (1-3)
export type LengthChoice = "any" | "short" | "medium" | "long";

export const SYLLABLE_CHOICES: { value: SyllableChoice; label: string }[] = [
  { value: 0, label: "Any" },
  { value: 1, label: "1" },
  { value: 2, label: "2" },
  { value: 3, label: "3" },
  { value: 4, label: "4" },
];

export const LENGTH_CHOICES: { value: LengthChoice; label: string; min: number; max: number }[] = [
  { value: "any", label: "Any length", min: 2, max: 14 },
  { value: "short", label: "Short (3–5)", min: 3, max: 5 },
  { value: "medium", label: "Medium (6–8)", min: 6, max: 8 },
  { value: "long", label: "Long (9+)", min: 9, max: 14 },
];

const ONSETS = "b d f g h j k l m n p r s t v z br dr fl gr kl kr pl pr sk sl sm sn sp st tr th sh ch vl zr".split(" ");
const NUCLEI = "a e i o u a e i o u ae ia io ou ei oo".split(" ");
const CODAS = ["", "", "", "n", "r", "l", "s", "m", "k", "th", "x", "nd", "rk", "sh"];
const FINAL_BLOCK = /(?:fuck|shit|cunt|dick|cock|piss|tit|rape|nazi|slut|whor|fag|nig|cum|sex|ass)/;
const REAL = new Set(WORDS.en.map((w) => w.w.toLowerCase()));

const pick = <T,>(list: readonly T[], rng: Rng): T => list[Math.floor(rng() * list.length)];

function syllable(rng: Rng, first: boolean, last: boolean): string {
  let onset = pick(ONSETS, rng);
  if (!first && onset.length === 2 && rng() < 0.5) onset = onset[0];
  const nucleus = pick(NUCLEI, rng);
  const coda = last || rng() < 0.3 ? pick(CODAS, rng) : "";
  return onset + nucleus + coda;
}

export interface FakeWordOptions { syllables: SyllableChoice; length: LengthChoice }
export interface FakeWord { word: string; syllables: number; hyphenated: string }

export function buildFakeWord(rng: Rng, opts: FakeWordOptions): FakeWord | null {
  const range = LENGTH_CHOICES.find((l) => l.value === opts.length) ?? LENGTH_CHOICES[0];
  const count = opts.syllables === 0 ? 1 + Math.floor(rng() * 3) : opts.syllables;
  const parts: string[] = [];
  for (let i = 0; i < count; i++) parts.push(syllable(rng, i === 0, i === count - 1));
  const word = parts.join("");
  if (word.length < range.min || word.length > range.max) return null;
  if (/(.)\1\1/.test(word) || /[aeiou]{3,}/.test(word) || /[^aeiou]{4,}/.test(word)) return null;
  if (FINAL_BLOCK.test(word) || REAL.has(word)) return null;
  const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
  return { word: cap(word), syllables: count, hyphenated: parts.map((p) => p).join("·") };
}

/** Generate `count` unique fake words (deterministic for a given seed). */
export function generateFakeWords(opts: FakeWordOptions, count: number, seed: number, used: string[] = []): FakeWord[] {
  const rng = createRng(seed);
  const seen = new Set(used.map((u) => u.toLowerCase()));
  const out: FakeWord[] = [];
  for (let tries = 0; out.length < count && tries < count * 400; tries++) {
    const w = buildFakeWord(rng, opts);
    if (!w || seen.has(w.word.toLowerCase())) continue;
    seen.add(w.word.toLowerCase());
    out.push(w);
  }
  return out;
}

export const FAKE_WORD_FORMULA = "onset + vowel + optional ending, repeated per syllable";
