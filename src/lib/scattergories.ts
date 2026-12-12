import {
  ALL_SCATTERGORIES_CATEGORIES,
  CLASSIC_20_DIE_LETTERS,
  FULL_26_LETTERS,
  LIST_SIZE_OPTIONS,
  SCATTERGORIES_DECKS,
  type ListSize,
  type ScattergoriesDeckId,
  getDeckById,
} from "@/data/scattergories";

export type DieMode = "20" | "26";

export interface ScattergoriesRound {
  deck: ScattergoriesDeckId;
  count: ListSize;
  die: DieMode;
  letter: string;
  seed: number;
  categories: string[];
}

export const DEFAULT_SEED = 202612;
export const DEFAULT_DECK: ScattergoriesDeckId = "classic";
export const DEFAULT_COUNT: ListSize = 12;
export const DEFAULT_DIE: DieMode = "20";
export const DEFAULT_LETTER = "S";
export const DEFAULT_TIMER_SECONDS = 180;

/** Deterministic Mulberry32 PRNG for reproducible shareable lists. */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function getLetterPool(die: DieMode): readonly string[] {
  return die === "26" ? FULL_26_LETTERS : CLASSIC_20_DIE_LETTERS;
}

export function getCategoryPool(deck: ScattergoriesDeckId): readonly string[] {
  if (deck === "all") return ALL_SCATTERGORIES_CATEGORIES;
  return getDeckById(deck)?.categories ?? SCATTERGORIES_DECKS[0].categories;
}

/** Pick `count` unique categories deterministically from `deck` using `seed`. */
export function drawCategories(
  deck: ScattergoriesDeckId,
  count: ListSize,
  seed: number,
): string[] {
  const pool = [...getCategoryPool(deck)];
  const rng = mulberry32(seed);
  // Fisher-Yates shuffle
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, Math.min(count, pool.length));
}

/** Pick a replacement category not already on the current card. */
export function pickReplacementCategory(
  deck: ScattergoriesDeckId,
  current: readonly string[],
  rng: () => number = Math.random,
): string {
  const pool = getCategoryPool(deck);
  const used = new Set(current);
  const available = pool.filter((c) => !used.has(c));
  const source = available.length > 0 ? available : pool;
  return source[Math.floor(rng() * source.length)];
}

/** Roll next letter from the 20-sided or 26-letter die without repeats until exhausted. */
export function rollDieLetter(
  die: DieMode,
  usedLetters: readonly string[],
  rng: () => number = Math.random,
): { letter: string; usedLetters: string[]; bagReset: boolean } {
  const pool = getLetterPool(die);
  const usedSet = new Set(usedLetters);
  const remaining = pool.filter((l) => !usedSet.has(l));
  if (remaining.length === 0) {
    const picked = pool[Math.floor(rng() * pool.length)];
    return { letter: picked, usedLetters: [picked], bagReset: true };
  }
  const picked = remaining[Math.floor(rng() * remaining.length)];
  return { letter: picked, usedLetters: [...usedLetters, picked], bagReset: false };
}

export function generateSeed(): number {
  return Math.floor(100000 + Math.random() * 899999);
}

export function isValidDeckId(value: string | null): value is ScattergoriesDeckId {
  if (!value) return false;
  if (value === "all") return true;
  return SCATTERGORIES_DECKS.some((d) => d.id === value);
}

export function parseListSize(value: string | null): ListSize {
  const n = Number(value);
  return (LIST_SIZE_OPTIONS as readonly number[]).includes(n) ? (n as ListSize) : DEFAULT_COUNT;
}

export function parseDieMode(value: string | null): DieMode {
  return value === "26" ? "26" : "20";
}

export function parseLetter(value: string | null, die: DieMode): string {
  const clean = (value ?? "").trim().toUpperCase();
  const pool = getLetterPool(die);
  return pool.includes(clean) ? clean : DEFAULT_LETTER;
}

export function parseSeed(value: string | null): number {
  const n = Number(value);
  return Number.isInteger(n) && n > 0 && n <= 2147483647 ? n : DEFAULT_SEED;
}

export function buildShareQuery(params: {
  deck: ScattergoriesDeckId;
  count: ListSize;
  die: DieMode;
  letter: string;
  seed: number;
}): string {
  const sp = new URLSearchParams({
    deck: params.deck,
    count: String(params.count),
    die: params.die,
    letter: params.letter,
    seed: String(params.seed),
  });
  return sp.toString();
}

export function formatTimer(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${mins}:${String(secs).padStart(2, "0")}`;
}

export function formatPlainTextList(params: {
  deckLabel: string;
  letter: string;
  categories: readonly string[];
  timerSeconds: number;
}): string {
  const header = `Scattergories List — ${params.deckLabel} | Letter: ${params.letter} | Timer: ${formatTimer(params.timerSeconds)}`;
  const lines = params.categories.map((cat, idx) => `${idx + 1}. ${cat}`);
  return `${header}\n\n${lines.join("\n")}\n\nPlay free: https://randomtopics.app/scattergories-list-generator`;
}

export function getInitialRound(): ScattergoriesRound {
  return {
    deck: DEFAULT_DECK,
    count: DEFAULT_COUNT,
    die: DEFAULT_DIE,
    letter: DEFAULT_LETTER,
    seed: DEFAULT_SEED,
    categories: drawCategories(DEFAULT_DECK, DEFAULT_COUNT, DEFAULT_SEED),
  };
}
