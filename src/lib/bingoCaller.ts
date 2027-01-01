// Pure browser-local domain logic for /bingo-caller (75-Ball B-I-N-G-O, UK 90-Ball, Custom Range).
// Zero network calls, zero AI, deterministic & unit-testable.

export type BingoMode = "75" | "90" | "custom";
export type BingoLetter = "B" | "I" | "N" | "G" | "O";

export const BINGO_LETTERS: readonly BingoLetter[] = ["B", "I", "N", "G", "O"];

export const MIN_CUSTOM_NUMBER = 1;
export const MAX_CUSTOM_NUMBER = 200;
export const DEFAULT_CUSTOM_MIN = 1;
export const DEFAULT_CUSTOM_MAX = 50;

export const MIN_AUTO_CALL_SECONDS = 3;
export const MAX_AUTO_CALL_SECONDS = 15;
export const DEFAULT_AUTO_CALL_SECONDS = 6;
export const MAX_TITLE_LEN = 64;

export interface BallStyle {
  id: string;
  label: string;
  ring: string;
  glow: string;
  badgeBg: string;
  badgeText: string;
  boardActiveBg: string;
  boardActiveBorder: string;
  boardActiveText: string;
}

export const BINGO_LETTER_STYLES: Record<BingoLetter, BallStyle> = {
  B: {
    id: "B",
    label: "B · 1–15",
    ring: "#00c8f0",
    glow: "rgba(0, 200, 240, 0.36)",
    badgeBg: "#0369a1",
    badgeText: "#ffffff",
    boardActiveBg: "rgba(0, 200, 240, 0.22)",
    boardActiveBorder: "#38bdf8",
    boardActiveText: "#eefaff",
  },
  I: {
    id: "I",
    label: "I · 16–30",
    ring: "#ff3b7f",
    glow: "rgba(255, 59, 127, 0.36)",
    badgeBg: "#be123c",
    badgeText: "#ffffff",
    boardActiveBg: "rgba(255, 59, 127, 0.22)",
    boardActiveBorder: "#fb7185",
    boardActiveText: "#fff1f5",
  },
  N: {
    id: "N",
    label: "N · 31–45",
    ring: "#10b981",
    glow: "rgba(16, 185, 129, 0.36)",
    badgeBg: "#047857",
    badgeText: "#ffffff",
    boardActiveBg: "rgba(16, 185, 129, 0.22)",
    boardActiveBorder: "#34d399",
    boardActiveText: "#ecfdf5",
  },
  G: {
    id: "G",
    label: "G · 46–60",
    ring: "#f59e0b",
    glow: "rgba(245, 158, 11, 0.36)",
    badgeBg: "#b45309",
    badgeText: "#ffffff",
    boardActiveBg: "rgba(245, 158, 11, 0.22)",
    boardActiveBorder: "#fbbf24",
    boardActiveText: "#fffbeb",
  },
  O: {
    id: "O",
    label: "O · 61–75",
    ring: "#a855f7",
    glow: "rgba(168, 85, 247, 0.36)",
    badgeBg: "#7e22ce",
    badgeText: "#ffffff",
    boardActiveBg: "rgba(168, 85, 247, 0.24)",
    boardActiveBorder: "#c084fc",
    boardActiveText: "#faf5ff",
  },
};

const UK_DECADE_STYLES: readonly BallStyle[] = [
  BINGO_LETTER_STYLES.B,
  BINGO_LETTER_STYLES.I,
  BINGO_LETTER_STYLES.N,
  BINGO_LETTER_STYLES.G,
  BINGO_LETTER_STYLES.O,
];

// Clean, family-friendly traditional UK 90-ball bingo callouts (1–90).
export const UK_BINGO_CALLS: Readonly<Record<number, string>> = {
  1: "Kelly's Eye",
  2: "One Little Duck",
  3: "Cup of Tea",
  4: "Knock at the Door",
  5: "Man Alive",
  6: "Half a Dozen",
  7: "Lucky Seven",
  8: "Garden Gate",
  9: "Doctor's Orders",
  10: "Prime Minister's Den",
  11: "Legs Eleven",
  12: "One Dozen",
  13: "Unlucky for Some",
  14: "Valentine's Day",
  15: "Young and Keen",
  16: "Sweet Sixteen",
  17: "Dancing Queen",
  18: "Coming of Age",
  19: "Goodbye Teens",
  20: "One Score",
  21: "Key of the Door",
  22: "Two Little Ducks",
  23: "Thee and Me",
  24: "Two Dozen",
  25: "Duck and Dive",
  26: "Half a Crown",
  27: "Gateway to Heaven",
  28: "In a State",
  29: "Rise and Shine",
  30: "Dirty Gertie",
  31: "Get Up and Run",
  32: "Buckle My Shoe",
  33: "All the Threes",
  34: "Ask for More",
  35: "Jump and Jive",
  36: "Three Dozen",
  37: "More Than Eleven",
  38: "Christmas Cake",
  39: "Steps to Heaven",
  40: "Life Begins",
  41: "Time for Fun",
  42: "Winnie the Pooh",
  43: "Down on Your Knees",
  44: "Droopy Drawers",
  45: "Halfway There",
  46: "Up to Tricks",
  47: "Four and Seven",
  48: "Four Dozen",
  49: "PC Forty-Nine",
  50: "Half a Century",
  51: "Tweak of the Thumb",
  52: "Deck of Cards",
  53: "Here Comes Herbie",
  54: "Clean the Floor",
  55: "Snakes Alive",
  56: "Was She Worth It",
  57: "Heinz Varieties",
  58: "Make Them Wait",
  59: "Brighton Line",
  60: "Five Dozen",
  61: "Baker's Bun",
  62: "Tickety-Boo",
  63: "Tickle Me",
  64: "Red Raw",
  65: "Old Age Pension",
  66: "Clickety Click",
  67: "Stairway to Heaven",
  68: "Saving Grace",
  69: "Favourite of Mine",
  70: "Three Score and Ten",
  71: "Bang on the Drum",
  72: "Six Dozen",
  73: "Queen Bee",
  74: "Hit the Floor",
  75: "Strive and Strive",
  76: "Trombones",
  77: "Sunset Strip",
  78: "Heaven's Gate",
  79: "One More Time",
  80: "Eight and Blank",
  81: "Stop and Run",
  82: "Straight On Through",
  83: "Time for Tea",
  84: "Seven Dozen",
  85: "Staying Alive",
  86: "Between the Sticks",
  87: "Torquay in Devon",
  88: "Two Fat Ladies",
  89: "Nearly There",
  90: "Top of the Shop",
};

export interface BingoRange {
  min: number;
  max: number;
  total: number;
}

export interface FormattedBallCall {
  number: number;
  letter: BingoLetter | null;
  shortLabel: string;
  fullLabel: string;
  spokenText: string;
  nickname: string | null;
  style: BallStyle;
}

export interface PersistedBingoCallerState {
  mode: BingoMode;
  customMin: number;
  customMax: number;
  called: number[];
  autoCallSeconds: number;
  showUkCalls: boolean;
  gameTitle: string;
}

export interface WinnerCheckParseResult {
  valid: number[];
  outOfRange: number[];
  invalidTokens: string[];
}

export interface WinnerCheckReport {
  total: number;
  matched: number[];
  missing: number[];
  isWinner: boolean;
  matchRate: number;
}

export const CUSTOM_RANGE_PRESETS: readonly { label: string; min: number; max: number }[] = [
  { label: "1–30 Quick", min: 1, max: 30 },
  { label: "1–50 Party", min: 1, max: 50 },
  { label: "1–100 Mega", min: 1, max: 100 },
];

export function clampCustomRange(rawMin: number, rawMax: number): BingoRange {
  let min = Number.isFinite(rawMin) ? Math.floor(rawMin) : DEFAULT_CUSTOM_MIN;
  let max = Number.isFinite(rawMax) ? Math.floor(rawMax) : DEFAULT_CUSTOM_MAX;
  min = Math.max(MIN_CUSTOM_NUMBER, Math.min(MAX_CUSTOM_NUMBER - 1, min));
  max = Math.max(MIN_CUSTOM_NUMBER + 1, Math.min(MAX_CUSTOM_NUMBER, max));
  if (max <= min) {
    if (min < MAX_CUSTOM_NUMBER) {
      max = min + 1;
    } else {
      min = MAX_CUSTOM_NUMBER - 1;
      max = MAX_CUSTOM_NUMBER;
    }
  }
  return { min, max, total: max - min + 1 };
}

export function clampAutoCallSeconds(seconds: number): number {
  if (!Number.isFinite(seconds)) return DEFAULT_AUTO_CALL_SECONDS;
  return Math.max(MIN_AUTO_CALL_SECONDS, Math.min(MAX_AUTO_CALL_SECONDS, Math.round(seconds)));
}

export function getModeRange(mode: BingoMode, customMin = DEFAULT_CUSTOM_MIN, customMax = DEFAULT_CUSTOM_MAX): BingoRange {
  if (mode === "75") return { min: 1, max: 75, total: 75 };
  if (mode === "90") return { min: 1, max: 90, total: 90 };
  return clampCustomRange(customMin, customMax);
}

export function getBingoLetter(n: number): BingoLetter {
  if (n <= 15) return "B";
  if (n <= 30) return "I";
  if (n <= 45) return "N";
  if (n <= 60) return "G";
  return "O";
}

export function getBallStyle(n: number, mode: BingoMode, min = 1): BallStyle {
  if (mode === "75") {
    return BINGO_LETTER_STYLES[getBingoLetter(n)];
  }
  if (mode === "90") {
    const decade = Math.floor(Math.max(0, n - 1) / 10);
    return UK_DECADE_STYLES[decade % UK_DECADE_STYLES.length];
  }
  const bucket = Math.floor(Math.max(0, n - min) / 10);
  return UK_DECADE_STYLES[bucket % UK_DECADE_STYLES.length];
}

export function formatBallCall(
  n: number,
  mode: BingoMode,
  options: { showUkCalls?: boolean; customMin?: number } = {},
): FormattedBallCall {
  const style = getBallStyle(n, mode, options.customMin ?? 1);
  if (mode === "75") {
    const letter = getBingoLetter(n);
    const digits = n >= 10 ? `${Math.floor(n / 10)}, ${n % 10}` : String(n);
    return {
      number: n,
      letter,
      shortLabel: `${letter}-${n}`,
      fullLabel: `${letter}-${n}`,
      spokenText: n >= 10 ? `${letter} ${n}. ${letter}, ${digits}.` : `${letter} ${n}.`,
      nickname: null,
      style,
    };
  }
  if (mode === "90") {
    const nickname = UK_BINGO_CALLS[n] ?? null;
    const spokenText = options.showUkCalls && nickname ? `${nickname}, number ${n}.` : `Number ${n}.`;
    return {
      number: n,
      letter: null,
      shortLabel: String(n),
      fullLabel: `#${n}`,
      spokenText,
      nickname,
      style,
    };
  }
  return {
    number: n,
    letter: null,
    shortLabel: String(n),
    fullLabel: `#${n}`,
    spokenText: `Number ${n}.`,
    nickname: null,
    style,
  };
}

export function getModeLabel(mode: BingoMode, customMin = DEFAULT_CUSTOM_MIN, customMax = DEFAULT_CUSTOM_MAX): string {
  if (mode === "75") return "75-Ball (B-I-N-G-O)";
  if (mode === "90") return "90-Ball (UK)";
  const range = clampCustomRange(customMin, customMax);
  return `Custom (${range.min}–${range.max})`;
}

export function getUnbiasedRandom(): number {
  if (typeof globalThis !== "undefined" && globalThis.crypto?.getRandomValues) {
    const buf = new Uint32Array(1);
    globalThis.crypto.getRandomValues(buf);
    return buf[0] / 4294967296;
  }
  return Math.random();
}

export function getRemainingPool(called: readonly number[], min: number, max: number): number[] {
  const calledSet = new Set(called);
  const remaining: number[] = [];
  for (let n = min; n <= max; n++) {
    if (!calledSet.has(n)) remaining.push(n);
  }
  return remaining;
}

export function drawNextBall(
  called: readonly number[],
  min: number,
  max: number,
  rng: () => number = getUnbiasedRandom,
): { next: number | null; called: number[]; remainingCount: number } {
  const remaining = getRemainingPool(called, min, max);
  if (remaining.length === 0) {
    return { next: null, called: [...called], remainingCount: 0 };
  }
  const raw = rng();
  const clamped = Number.isFinite(raw) ? Math.max(0, Math.min(0.999999999, raw)) : 0;
  const idx = Math.floor(clamped * remaining.length);
  const next = remaining[idx];
  return {
    next,
    called: [...called, next],
    remainingCount: remaining.length - 1,
  };
}

export function undoLastCall(called: readonly number[]): { removed: number | null; called: number[] } {
  if (called.length === 0) {
    return { removed: null, called: [] };
  }
  return {
    removed: called[called.length - 1],
    called: called.slice(0, -1),
  };
}

/**
 * Returns up to `limit` most recently called balls in reverse-chronological order.
 * Pass `skipLatest = true` to show the previous 5 balls next to the spotlighted current ball.
 */
export function getRecentCalls(
  called: readonly number[],
  limit = 5,
  skipLatest = false,
): number[] {
  const sliceEnd = skipLatest ? Math.max(0, called.length - 1) : called.length;
  const start = Math.max(0, sliceEnd - limit);
  const out: number[] = [];
  for (let i = sliceEnd - 1; i >= start; i--) {
    out.push(called[i]);
  }
  return out;
}

/**
 * Parses user-entered card numbers for Winner Check.
 * Accepts formats like "4, 19, 37, 52, 68", "B4 I-19 N37 G52 O68", or newline-separated lists.
 */
export function parseWinnerCheckNumbers(
  raw: string,
  min: number,
  max: number,
): WinnerCheckParseResult {
  const tokens = raw
    .split(/[\s,;|/]+/)
    .map((t) => t.trim())
    .filter(Boolean);

  const valid: number[] = [];
  const seenValid = new Set<number>();
  const outOfRange: number[] = [];
  const seenOut = new Set<number>();
  const invalidTokens: string[] = [];

  for (const token of tokens) {
    const match = token.match(/^(?:[BINGO]-?|#)?(\d+)$/i);
    if (!match) {
      invalidTokens.push(token);
      continue;
    }
    const n = Number.parseInt(match[1], 10);
    if (!Number.isFinite(n)) {
      invalidTokens.push(token);
      continue;
    }
    if (n < min || n > max) {
      if (!seenOut.has(n)) {
        seenOut.add(n);
        outOfRange.push(n);
      }
      continue;
    }
    if (!seenValid.has(n)) {
      seenValid.add(n);
      valid.push(n);
    }
  }

  return { valid, outOfRange, invalidTokens };
}

export function verifyWinnerNumbers(
  inputNumbers: readonly number[],
  called: readonly number[],
): WinnerCheckReport {
  const calledSet = new Set(called);
  const uniqueInputs = [...new Set(inputNumbers)];
  const matched: number[] = [];
  const missing: number[] = [];
  for (const n of uniqueInputs) {
    if (calledSet.has(n)) matched.push(n);
    else missing.push(n);
  }
  const total = uniqueInputs.length;
  return {
    total,
    matched,
    missing,
    isWinner: total > 0 && missing.length === 0,
    matchRate: total > 0 ? matched.length / total : 0,
  };
}

export function createInitialBingoState(): PersistedBingoCallerState {
  return {
    mode: "75",
    customMin: DEFAULT_CUSTOM_MIN,
    customMax: DEFAULT_CUSTOM_MAX,
    called: [],
    autoCallSeconds: DEFAULT_AUTO_CALL_SECONDS,
    showUkCalls: true,
    gameTitle: "Bingo Night",
  };
}

export function sanitizePersistedBingoState(raw: unknown): PersistedBingoCallerState | null {
  if (!raw || typeof raw !== "object") return null;
  const obj = raw as Record<string, unknown>;
  const mode: BingoMode = obj.mode === "75" || obj.mode === "90" || obj.mode === "custom" ? obj.mode : "75";
  const customRange = clampCustomRange(
    typeof obj.customMin === "number" ? obj.customMin : DEFAULT_CUSTOM_MIN,
    typeof obj.customMax === "number" ? obj.customMax : DEFAULT_CUSTOM_MAX,
  );
  const activeRange = getModeRange(mode, customRange.min, customRange.max);

  const called: number[] = [];
  const seen = new Set<number>();
  if (Array.isArray(obj.called)) {
    for (const item of obj.called) {
      if (typeof item !== "number" || !Number.isInteger(item)) continue;
      if (item < activeRange.min || item > activeRange.max) continue;
      if (seen.has(item)) continue;
      seen.add(item);
      called.push(item);
    }
  }

  const autoCallSeconds = clampAutoCallSeconds(
    typeof obj.autoCallSeconds === "number" ? obj.autoCallSeconds : DEFAULT_AUTO_CALL_SECONDS,
  );
  const showUkCalls = typeof obj.showUkCalls === "boolean" ? obj.showUkCalls : true;
  const rawTitle = typeof obj.gameTitle === "string" ? obj.gameTitle.trim().slice(0, MAX_TITLE_LEN) : "";
  const gameTitle = rawTitle || "Bingo Night";

  return {
    mode,
    customMin: customRange.min,
    customMax: customRange.max,
    called,
    autoCallSeconds,
    showUkCalls,
    gameTitle,
  };
}

export function buildBingoSummaryText(input: {
  gameTitle: string;
  mode: BingoMode;
  customMin: number;
  customMax: number;
  called: readonly number[];
  showUkCalls?: boolean;
}): string {
  const title = input.gameTitle.trim() || "Bingo Night";
  const range = getModeRange(input.mode, input.customMin, input.customMax);
  const modeLabel = getModeLabel(input.mode, range.min, range.max);
  const latest = input.called.length > 0 ? input.called[input.called.length - 1] : null;
  const latestText =
    latest !== null
      ? formatBallCall(latest, input.mode, { showUkCalls: input.showUkCalls, customMin: range.min }).fullLabel
      : "None yet";

  const lines = [
    `${title} — ${modeLabel}`,
    `Called: ${input.called.length} / ${range.total} (Remaining: ${range.total - input.called.length})`,
    `Latest Ball: ${latestText}`,
  ];

  if (input.called.length > 0) {
    const formatted = input.called.map((n) =>
      formatBallCall(n, input.mode, { customMin: range.min }).shortLabel,
    );
    lines.push(`Call Order: ${formatted.join(", ")}`);
  }

  return lines.join("\n");
}
