// Logic for the random name picker and the number randomizer. Pure functions
// over an injected RNG so they can be unit-tested.
import { shuffle, type Rng } from "@/lib/randomGenerators";

/** Unbiased integer in [min, max] (inclusive). */
export function randomInt(min: number, max: number, rng: Rng): number {
  return min + Math.floor(rng() * (max - min + 1));
}

export interface NumberDraw { numbers: number[]; error?: string }

export type NumberInterval = readonly [number, number];

export interface ParsedExclusions {
  /** Sorted, non-overlapping, merged inclusive integer intervals. */
  intervals: NumberInterval[];
  /** Total deduplicated integer count covered by `intervals`. */
  excludedCount: number;
  /** Tokens that could not be parsed as an integer or range within ±MAX_RANGE. */
  invalidTokens: string[];
}

export interface PoolSummary {
  valid: boolean;
  min: number;
  max: number;
  totalCount: number;
  excludedInRange: number;
  remainingCount: number;
  validIntervals: NumberInterval[];
}

export const MAX_NUMBERS = 1000;
export const MAX_RANGE = 1_000_000_000;

function mergeIntervals(raw: readonly NumberInterval[]): NumberInterval[] {
  if (raw.length === 0) return [];
  const sorted = [...raw].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const merged: [number, number][] = [[sorted[0][0], sorted[0][1]]];
  for (let i = 1; i < sorted.length; i++) {
    const [start, end] = sorted[i];
    const last = merged[merged.length - 1];
    if (start <= last[1] + 1) {
      if (end > last[1]) last[1] = end;
    } else {
      merged.push([start, end]);
    }
  }
  return merged;
}

/**
 * Parse a free-form exclusion list of single integers and inclusive ranges
 * separated by commas, semicolons, spaces, or newlines (e.g. "4, 10-25, 42").
 * Overlapping, adjacent, reversed, and duplicate entries are merged.
 */
export function parseExcludedNumbers(input: string): ParsedExclusions {
  if (!input || !input.trim()) {
    return { intervals: [], excludedCount: 0, invalidTokens: [] };
  }
  const normalized = input.replace(/[\u2010-\u2015\u2212]/g, "-");
  const segments = normalized.split(/[,;\n\r]+/);
  const raw: NumberInterval[] = [];
  const invalidTokens: string[] = [];

  for (const seg of segments) {
    const cleaned = seg
      .trim()
      .replace(/(\d)\s+to\s+(-?\d)/gi, "$1..$2")
      .replace(/\s*\.\.\s*/g, "..")
      .replace(/(\d)\s+-\s+(-?\d)/g, "$1-$2");
    if (!cleaned) continue;
    for (const token of cleaned.split(/\s+/)) {
      if (!token) continue;
      if (/^-?\d+$/.test(token)) {
        const n = Number(token);
        if (Number.isSafeInteger(n) && Math.abs(n) <= MAX_RANGE) {
          raw.push([n, n]);
        } else {
          invalidTokens.push(token);
        }
        continue;
      }
      const rangeMatch = token.match(/^(-?\d+)(?:-|\.\.)(-?\d+)$/);
      if (rangeMatch) {
        const a = Number(rangeMatch[1]);
        const b = Number(rangeMatch[2]);
        if (
          Number.isSafeInteger(a) &&
          Number.isSafeInteger(b) &&
          Math.abs(a) <= MAX_RANGE &&
          Math.abs(b) <= MAX_RANGE
        ) {
          raw.push(a <= b ? [a, b] : [b, a]);
        } else {
          invalidTokens.push(token);
        }
        continue;
      }
      invalidTokens.push(token);
    }
  }

  const intervals = mergeIntervals(raw);
  let excludedCount = 0;
  for (const [s, e] of intervals) excludedCount += e - s + 1;
  return { intervals, excludedCount, invalidTokens };
}

/** Check whether an integer falls inside a sorted list of inclusive intervals. */
export function isNumberExcluded(n: number, intervals: readonly NumberInterval[]): boolean {
  let lo = 0;
  let hi = intervals.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >>> 1;
    const [s, e] = intervals[mid];
    if (n < s) hi = mid - 1;
    else if (n > e) lo = mid + 1;
    else return true;
  }
  return false;
}

/** Compute the remaining valid pool and complementary valid intervals for [min, max] \ excluded. */
export function summarizeNumberPool(
  min: number,
  max: number,
  excluded: readonly NumberInterval[] = [],
): PoolSummary {
  if (
    !Number.isInteger(min) ||
    !Number.isInteger(max) ||
    Math.abs(min) > MAX_RANGE ||
    Math.abs(max) > MAX_RANGE
  ) {
    return { valid: false, min, max, totalCount: 0, excludedInRange: 0, remainingCount: 0, validIntervals: [] };
  }
  const lo = Math.min(min, max);
  const hi = Math.max(min, max);
  const totalCount = hi - lo + 1;

  const clippedRaw: NumberInterval[] = [];
  for (const [a, b] of excluded) {
    const s = Math.max(lo, Math.min(a, b));
    const e = Math.min(hi, Math.max(a, b));
    if (s <= e) clippedRaw.push([s, e]);
  }
  const clipped = mergeIntervals(clippedRaw);

  const validIntervals: NumberInterval[] = [];
  let cursor = lo;
  let excludedInRange = 0;
  for (const [s, e] of clipped) {
    excludedInRange += e - s + 1;
    if (s > cursor) validIntervals.push([cursor, s - 1]);
    cursor = e + 1;
  }
  if (cursor <= hi) validIntervals.push([cursor, hi]);

  return {
    valid: true,
    min: lo,
    max: hi,
    totalCount,
    excludedInRange,
    remainingCount: totalCount - excludedInRange,
    validIntervals,
  };
}

/** Map a 0-based index into a sorted list of disjoint valid intervals. */
function indexToIntervalValue(
  validIntervals: readonly NumberInterval[],
  prefixEnds: readonly number[],
  index: number,
): number {
  let lo = 0;
  let hi = prefixEnds.length - 1;
  while (lo < hi) {
    const mid = (lo + hi) >>> 1;
    if (index < prefixEnds[mid]) hi = mid;
    else lo = mid + 1;
  }
  const prevEnd = lo === 0 ? 0 : prefixEnds[lo - 1];
  return validIntervals[lo][0] + (index - prevEnd);
}

/** Format merged intervals into a compact string like "5, 10-25, 30". */
export function formatExcludedIntervals(intervals: readonly NumberInterval[]): string {
  return intervals.map(([s, e]) => (s === e ? String(s) : `${s}-${e}`)).join(", ");
}

/** Format drawn numbers as a clean CSV file (draw_order,number). */
export function formatNumberDrawCsv(numbers: readonly number[]): string {
  const lines = ["draw_order,number"];
  for (let i = 0; i < numbers.length; i++) {
    lines.push(`${i + 1},${numbers[i]}`);
  }
  return `${lines.join("\n")}\n`;
}

/**
 * Draw `count` numbers between min and max, optionally excluding intervals of
 * void/unsold numbers. With `unique`, no number repeats (like drawing raffle
 * tickets); without it, each draw is independent (like dice).
 */
export function drawNumbers(
  min: number,
  max: number,
  count: number,
  unique: boolean,
  rng: Rng,
  excluded?: readonly NumberInterval[],
): NumberDraw {
  if (![min, max, count].every(Number.isInteger)) return { numbers: [], error: "Use whole numbers." };
  if (Math.abs(min) > MAX_RANGE || Math.abs(max) > MAX_RANGE) return { numbers: [], error: "Keep numbers between −1,000,000,000 and 1,000,000,000." };
  if (min > max) [min, max] = [max, min];
  if (count < 1) return { numbers: [], error: "Pick at least one number." };
  if (count > MAX_NUMBERS) return { numbers: [], error: `Pick at most ${MAX_NUMBERS} numbers at once.` };

  if (excluded && excluded.length > 0) {
    const summary = summarizeNumberPool(min, max, excluded);
    if (summary.excludedInRange > 0) {
      if (summary.remainingCount === 0) {
        return { numbers: [], error: "No valid numbers left in this range. Clear or adjust your excluded numbers." };
      }
      if (unique && count > summary.remainingCount) {
        return {
          numbers: [],
          error: `There are only ${summary.remainingCount.toLocaleString("en-US")} valid ${summary.remainingCount === 1 ? "number" : "numbers"} left between ${min} and ${max} after exclusions. Lower the count or allow repeats.`,
        };
      }
      const prefixEnds: number[] = [];
      let acc = 0;
      for (const [s, e] of summary.validIntervals) {
        acc += e - s + 1;
        prefixEnds.push(acc);
      }
      const idxDraw = drawNumbers(0, summary.remainingCount - 1, count, unique, rng);
      if (idxDraw.error) return idxDraw;
      return {
        numbers: idxDraw.numbers.map((idx) => indexToIntervalValue(summary.validIntervals, prefixEnds, idx)),
      };
    }
  }

  const size = max - min + 1;
  if (unique && count > size) return { numbers: [], error: `There are only ${size} numbers between ${min} and ${max}. Lower the count or allow repeats.` };
  if (!unique) return { numbers: Array.from({ length: count }, () => randomInt(min, max, rng)) };
  // Small ranges: shuffle the whole range. Large ranges: rejection sampling.
  if (size <= 20_000) return { numbers: shuffle(Array.from({ length: size }, (_, i) => min + i), rng).slice(0, count) };
  const seen = new Set<number>();
  const out: number[] = [];
  while (out.length < count) {
    const n = randomInt(min, max, rng);
    if (!seen.has(n)) { seen.add(n); out.push(n); }
  }
  return { numbers: out };
}

export interface NamePick { picked: string[]; remaining: string[] }

/**
 * Pick `count` names at random. With `removePicked`, winners leave the pool so
 * the next pick never repeats (pass the previous `remaining` back in).
 */
export function pickNames(pool: readonly string[], count: number, removePicked: boolean, rng: Rng): NamePick {
  const n = Math.max(0, Math.min(Math.floor(count), pool.length));
  const order = shuffle(pool, rng);
  const picked = order.slice(0, n);
  if (!removePicked) return { picked, remaining: [...pool] };
  // Remove one occurrence per pick so duplicate names in the list stay fair.
  const remaining = [...pool];
  for (const name of picked) remaining.splice(remaining.indexOf(name), 1);
  return { picked, remaining };
}

/** A random order for everyone, e.g. who presents first. */
export function randomOrder(pool: readonly string[], rng: Rng): string[] {
  return shuffle(pool, rng);
}
