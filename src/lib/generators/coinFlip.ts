// Strict Web Crypto 50/50 coin flip engine & pure state/stats helpers for /coin-flip.
// Zero non-cryptographic fallback: relies exclusively on crypto.getRandomValues so every
// single flip has an exact, cryptographically unbiased 50/50 distribution.

export type CoinSide = "heads" | "tails";
export type CoinStyleId = "classic-gold" | "silver-quarter" | "custom-decision";
export type CoinFlipMode = "single" | "series" | "batch";
export type SeriesLength = 3 | 5 | 7;
export type BatchSize = 10 | 50 | 100;

export interface CoinLabels {
  heads: string;
  tails: string;
}

export interface CoinStyleOption {
  id: CoinStyleId;
  label: string;
  shortLabel: string;
  description: string;
}

export interface DecisionPreset {
  id: string;
  label: string;
  heads: string;
  tails: string;
}

export interface BatchFlipResult {
  flips: CoinSide[];
  heads: number;
  tails: number;
  headsPct: number;
  tailsPct: number;
}

export interface CoinStats {
  total: number;
  heads: number;
  tails: number;
  headsPct: number;
  tailsPct: number;
  currentStreak: number;
  currentStreakSide: CoinSide | null;
  longestStreak: number;
  longestStreakSide: CoinSide | null;
  recentHistory: CoinSide[];
}

export interface SeriesScore {
  heads: number;
  tails: number;
  rounds: CoinSide[];
  winner: CoinSide | null;
}

export interface StreakProbabilityRow {
  consecutive: number;
  fraction: string;
  probabilityPct: string;
  oneIn: string;
  note: string;
}

export const SERIES_LENGTHS: readonly SeriesLength[] = [3, 5, 7];
export const BATCH_SIZES: readonly BatchSize[] = [10, 50, 100];
export const MAX_HISTORY_DOTS = 50;
export const MAX_STORED_HISTORY = 1000;
export const MAX_LABEL_LENGTH = 28;

export const DEFAULT_COIN_LABELS: CoinLabels = {
  heads: "Heads",
  tails: "Tails",
};

export const COIN_STYLE_OPTIONS: readonly CoinStyleOption[] = [
  {
    id: "classic-gold",
    label: "Classic Gold",
    shortLabel: "Gold",
    description: "Warm 24k metallic finish with embossed crown & star relief",
  },
  {
    id: "silver-quarter",
    label: "Silver Quarter",
    shortLabel: "Silver",
    description: "Brushed sterling silver quarter with milled reeded rim",
  },
  {
    id: "custom-decision",
    label: "Custom Decision",
    shortLabel: "Custom",
    description: "Dual-tone neon medallion showing your custom two-choice labels",
  },
];

export const DECISION_PRESETS: readonly DecisionPreset[] = [
  {
    id: "pizza-cook",
    label: "Pizza vs Cook",
    heads: "Order Pizza",
    tails: "Cook at Home",
  },
  {
    id: "yes-no",
    label: "Yes vs No",
    heads: "Yes",
    tails: "No",
  },
  {
    id: "stay-go",
    label: "Stay In vs Go Out",
    heads: "Stay In",
    tails: "Go Out",
  },
  {
    id: "coffee-tea",
    label: "Coffee vs Tea",
    heads: "Coffee",
    tails: "Tea",
  },
  {
    id: "classic",
    label: "Heads vs Tails",
    heads: "Heads",
    tails: "Tails",
  },
];

export const STREAK_PROBABILITY_TABLE: readonly StreakProbabilityRow[] = [
  {
    consecutive: 2,
    fraction: "1 / 4",
    probabilityPct: "25.00%",
    oneIn: "1 in 4",
    note: "Happens roughly once every 4 flips",
  },
  {
    consecutive: 3,
    fraction: "1 / 8",
    probabilityPct: "12.50%",
    oneIn: "1 in 8",
    note: "Common in almost every 20-flip session",
  },
  {
    consecutive: 4,
    fraction: "1 / 16",
    probabilityPct: "6.25%",
    oneIn: "1 in 16",
    note: "Expected within 30–40 flips",
  },
  {
    consecutive: 5,
    fraction: "1 / 32",
    probabilityPct: "3.13%",
    oneIn: "1 in 32",
    note: "Over 80% chance to appear in 100 flips",
  },
  {
    consecutive: 6,
    fraction: "1 / 64",
    probabilityPct: "1.56%",
    oneIn: "1 in 64",
    note: "Roughly 55% chance in a 100-flip batch",
  },
  {
    consecutive: 7,
    fraction: "1 / 128",
    probabilityPct: "0.78%",
    oneIn: "1 in 128",
    note: "Unusual streak — about 1% per 7-flip run",
  },
  {
    consecutive: 8,
    fraction: "1 / 256",
    probabilityPct: "0.39%",
    oneIn: "1 in 256",
    note: "Less than 1 in 250 consecutive runs",
  },
  {
    consecutive: 9,
    fraction: "1 / 512",
    probabilityPct: "0.20%",
    oneIn: "1 in 512",
    note: "Rare — about 2 times per 1,000 runs",
  },
  {
    consecutive: 10,
    fraction: "1 / 1,024",
    probabilityPct: "0.10%",
    oneIn: "1 in 1,024",
    note: "10 straight heads — classic probability milestone",
  },
];

function getCryptoSource(): Pick<Crypto, "getRandomValues"> {
  const c = typeof globalThis !== "undefined" ? globalThis.crypto : undefined;
  if (!c || typeof c.getRandomValues !== "function") {
    throw new Error(
      "Web Crypto API (window.crypto.getRandomValues) is required for unbiased 50/50 coin flips.",
    );
  }
  return c;
}

/**
 * Cryptographically unbiased 50/50 coin flip using Web Crypto API.
 * Because 2^32 is an exact multiple of 2, reading the least-significant bit
 * of a uniform 32-bit unsigned integer yields zero modulo bias.
 */
export function flipSingleCoin(): CoinSide {
  const cryptoObj = getCryptoSource();
  const buf = new Uint32Array(1);
  cryptoObj.getRandomValues(buf);
  return (buf[0] & 1) === 0 ? "heads" : "tails";
}

/**
 * Unbiased batch coin flip (e.g. 10, 50, or 100 coins in one click).
 * Pulls a single Uint32Array of length `count` directly from crypto.getRandomValues.
 */
export function flipBatchCoins(count: number): BatchFlipResult {
  if (!Number.isInteger(count) || count < 1 || count > 1000) {
    throw new Error("Batch flip count must be an integer between 1 and 1000.");
  }
  const cryptoObj = getCryptoSource();
  const buf = new Uint32Array(count);
  cryptoObj.getRandomValues(buf);

  const flips: CoinSide[] = new Array(count);
  let heads = 0;
  for (let i = 0; i < count; i++) {
    const side: CoinSide = (buf[i] & 1) === 0 ? "heads" : "tails";
    flips[i] = side;
    if (side === "heads") heads++;
  }
  const tails = count - heads;
  const headsPct = Number(((heads / count) * 100).toFixed(1));
  const tailsPct = Number((100 - headsPct).toFixed(1));

  return { flips, heads, tails, headsPct, tailsPct };
}

export function resolveLabels(labels: CoinLabels): CoinLabels {
  const heads = labels.heads.trim().slice(0, MAX_LABEL_LENGTH) || DEFAULT_COIN_LABELS.heads;
  const tails = labels.tails.trim().slice(0, MAX_LABEL_LENGTH) || DEFAULT_COIN_LABELS.tails;
  return { heads, tails };
}

export function labelForSide(side: CoinSide, labels: CoinLabels): string {
  const resolved = resolveLabels(labels);
  return side === "heads" ? resolved.heads : resolved.tails;
}

export function isCustomLabelsActive(labels: CoinLabels): boolean {
  const resolved = resolveLabels(labels);
  return (
    resolved.heads.toLowerCase() !== "heads" ||
    resolved.tails.toLowerCase() !== "tails"
  );
}

export function winsNeededForSeries(bestOf: SeriesLength): number {
  return Math.ceil(bestOf / 2);
}

export function createEmptySeries(): SeriesScore {
  return { heads: 0, tails: 0, rounds: [], winner: null };
}

export function advanceSeriesScore(
  current: SeriesScore,
  bestOf: SeriesLength,
  outcome: CoinSide,
): SeriesScore {
  const base = current.winner ? createEmptySeries() : current;
  const heads = base.heads + (outcome === "heads" ? 1 : 0);
  const tails = base.tails + (outcome === "tails" ? 1 : 0);
  const target = winsNeededForSeries(bestOf);
  const winner: CoinSide | null =
    heads >= target ? "heads" : tails >= target ? "tails" : null;
  return {
    heads,
    tails,
    rounds: [...base.rounds, outcome],
    winner,
  };
}

export function computeCoinStats(history: readonly CoinSide[]): CoinStats {
  const total = history.length;
  if (total === 0) {
    return {
      total: 0,
      heads: 0,
      tails: 0,
      headsPct: 0,
      tailsPct: 0,
      currentStreak: 0,
      currentStreakSide: null,
      longestStreak: 0,
      longestStreakSide: null,
      recentHistory: [],
    };
  }

  let heads = 0;
  let longestStreak = 0;
  let longestStreakSide: CoinSide | null = null;
  let run = 0;
  let prev: CoinSide | null = null;

  for (let i = 0; i < total; i++) {
    const s = history[i];
    if (s === "heads") heads++;
    if (s === prev) {
      run++;
    } else {
      run = 1;
      prev = s;
    }
    if (run > longestStreak) {
      longestStreak = run;
      longestStreakSide = s;
    }
  }

  const lastSide = history[total - 1];
  let currentStreak = 0;
  for (let i = total - 1; i >= 0 && history[i] === lastSide; i--) {
    currentStreak++;
  }

  const tails = total - heads;
  const headsPct = Number(((heads / total) * 100).toFixed(1));
  const tailsPct = Number((100 - headsPct).toFixed(1));

  return {
    total,
    heads,
    tails,
    headsPct,
    tailsPct,
    currentStreak,
    currentStreakSide: lastSide,
    longestStreak,
    longestStreakSide,
    recentHistory: history.slice(-MAX_HISTORY_DOTS),
  };
}

export function formatCoinResultCopy(opts: {
  mode: CoinFlipMode;
  lastSide: CoinSide | null;
  labels: CoinLabels;
  seriesLength: SeriesLength;
  seriesScore: SeriesScore;
  lastBatch: BatchFlipResult | null;
  stats: CoinStats;
}): string {
  const resolved = resolveLabels(opts.labels);

  if (opts.mode === "batch" && opts.lastBatch) {
    const b = opts.lastBatch;
    return `Coin Flip (${b.flips.length} coins): ${resolved.heads} ${b.heads} (${b.headsPct}%) vs ${resolved.tails} ${b.tails} (${b.tailsPct}%) — randomtopics.app/coin-flip`;
  }

  if (opts.mode === "series" && (opts.seriesScore.heads > 0 || opts.seriesScore.tails > 0)) {
    const { heads, tails, winner } = opts.seriesScore;
    if (winner) {
      const winnerLabel = labelForSide(winner, resolved);
      return `Best of ${opts.seriesLength} Coin Flip Winner: ${winnerLabel} (${resolved.heads} ${heads}–${tails} ${resolved.tails}) — randomtopics.app/coin-flip`;
    }
    return `Best of ${opts.seriesLength} Coin Flip: ${resolved.heads} ${heads}–${tails} ${resolved.tails} — randomtopics.app/coin-flip`;
  }

  if (opts.lastSide) {
    const landed = labelForSide(opts.lastSide, resolved);
    const statPart =
      opts.stats.total > 1
        ? ` | Session: ${resolved.heads} ${opts.stats.heads} (${opts.stats.headsPct}%), ${resolved.tails} ${opts.stats.tails} (${opts.stats.tailsPct}%)`
        : "";
    return `Coin Flip Result: ${landed}${statPart} — randomtopics.app/coin-flip`;
  }

  return "Flip a fair 3D 50/50 coin online — randomtopics.app/coin-flip";
}
