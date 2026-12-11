import data from "@/data/generators/koreanNames.json";
import { createRng, pick, seededRng } from "./core";

export type KoreanGender = "m" | "f" | "n";
export type KoreanMeaningTag = "strong" | "beautiful" | "wise" | "light" | "grace" | "nature";

export interface KoreanSurname {
  hangul: string;
  rr: string;
  hanja: string;
  meaning_en: string;
  meaning_id: string;
  share_pct?: number;
}

export interface KoreanGivenName {
  hangul: string;
  rr: string;
  hanja?: string;
  meaning_en: string;
  meaning_id: string;
  gender: KoreanGender;
  tags: KoreanMeaningTag[];
}

export const KO_SURNAMES: readonly KoreanSurname[] = data.surnames as KoreanSurname[];
export const KO_GIVEN: readonly KoreanGivenName[] = data.given as KoreanGivenName[];

export const KO_MEANING_TAGS: readonly { id: KoreanMeaningTag; en: string; idLabel: string }[] = [
  { id: "strong", en: "Strong", idLabel: "Kuat" },
  { id: "beautiful", en: "Beautiful", idLabel: "Cantik" },
  { id: "wise", en: "Wise", idLabel: "Bijak" },
  { id: "light", en: "Light", idLabel: "Cahaya" },
  { id: "grace", en: "Grace", idLabel: "Anggun" },
  { id: "nature", en: "Nature", idLabel: "Alam" },
];

export interface KoreanNameResult {
  hangulFull: string;
  rrFull: string;
  hanjaFull?: string;
  surname: KoreanSurname;
  given: KoreanGivenName;
}

function buildResult(surname: KoreanSurname, given: KoreanGivenName): KoreanNameResult {
  return {
    hangulFull: `${surname.hangul}${given.hangul}`,
    rrFull: `${surname.rr} ${given.rr}`,
    hanjaFull: given.hanja ? `${surname.hanja}${given.hanja}` : undefined,
    surname,
    given,
  };
}

export function filterKoreanGiven(opts: {
  gender?: KoreanGender | "all";
  tag?: KoreanMeaningTag | "all";
}): KoreanGivenName[] {
  return KO_GIVEN.filter((g) => {
    if (opts.gender && opts.gender !== "all" && g.gender !== opts.gender) return false;
    if (opts.tag && opts.tag !== "all" && !g.tags.includes(opts.tag)) return false;
    return true;
  });
}

/** Deterministic Korean name from a user's own name (same inputs → same output). */
export function generateKoreanNameFromInput(input: {
  name: string;
  gender?: KoreanGender | "all";
  tag?: KoreanMeaningTag | "all";
  attempt?: number;
}): KoreanNameResult {
  const norm = input.name.trim().toLowerCase();
  const gender = input.gender ?? "all";
  const tag = input.tag ?? "all";
  const attempt = Math.max(0, Math.floor(input.attempt ?? 0));
  const rng = seededRng(`ko|${norm}|${gender}|${tag}|${attempt}`);

  const pool = filterKoreanGiven({ gender, tag });
  const effectivePool = pool.length > 0 ? pool : KO_GIVEN;
  const surname = pick(KO_SURNAMES, rng);
  const given = pick(effectivePool, rng);
  return buildResult(surname, given);
}

/** Random Korean name(s) using a numeric seed. */
export function generateRandomKoreanNames(opts: {
  count: number;
  gender?: KoreanGender | "all";
  tag?: KoreanMeaningTag | "all";
  seed: number;
}): KoreanNameResult[] {
  const rng = createRng(opts.seed);
  const pool = filterKoreanGiven({ gender: opts.gender, tag: opts.tag });
  const effectivePool = pool.length > 0 ? pool : KO_GIVEN;
  const count = Math.max(1, Math.min(opts.count, effectivePool.length));

  const remaining = effectivePool.slice();
  const results: KoreanNameResult[] = [];
  for (let i = 0; i < count; i++) {
    const idx = Math.floor(rng() * remaining.length);
    const [given] = remaining.splice(idx, 1);
    const surname = pick(KO_SURNAMES, rng);
    results.push(buildResult(surname, given));
  }
  return results;
}
