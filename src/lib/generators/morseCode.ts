// Pure zero-AI International Morse Code (ITU-R M.1677-1) bidirectional encoder,
// decoder, PARIS WPM timeline scheduler, and telegraph tap classifier.

export const MIN_MORSE_WPM = 5;
export const MAX_MORSE_WPM = 35;
export const DEFAULT_MORSE_WPM = 15;

export const MIN_MORSE_HZ = 400;
export const MAX_MORSE_HZ = 900;
export const DEFAULT_MORSE_HZ = 650;

export interface MorseCharSpec {
  char: string;
  code: string;
  group: "letter" | "number" | "punctuation";
  rhythm: string;
}

const LETTER_SPECS: readonly [string, string, string][] = [
  ["A", ".-", "di-dah"],
  ["B", "-...", "dah-di-di-dit"],
  ["C", "-.-.", "dah-di-dah-dit"],
  ["D", "-..", "dah-di-dit"],
  ["E", ".", "dit"],
  ["F", "..-.", "di-di-dah-dit"],
  ["G", "--.", "dah-dah-dit"],
  ["H", "....", "di-di-di-dit"],
  ["I", "..", "di-dit"],
  ["J", ".---", "di-dah-dah-dah"],
  ["K", "-.-", "dah-di-dah"],
  ["L", ".-..", "di-dah-di-dit"],
  ["M", "--", "dah-dah"],
  ["N", "-.", "dah-dit"],
  ["O", "---", "dah-dah-dah"],
  ["P", ".--.", "di-dah-dah-dit"],
  ["Q", "--.-", "dah-dah-di-dah"],
  ["R", ".-.", "di-dah-dit"],
  ["S", "...", "di-di-dit"],
  ["T", "-", "dah"],
  ["U", "..-", "di-di-dah"],
  ["V", "...-", "di-di-di-dah"],
  ["W", ".--", "di-dah-dah"],
  ["X", "-..-", "dah-di-di-dah"],
  ["Y", "-.--", "dah-di-dah-dah"],
  ["Z", "--..", "dah-dah-di-dit"],
];

const NUMBER_SPECS: readonly [string, string, string][] = [
  ["0", "-----", "dah-dah-dah-dah-dah"],
  ["1", ".----", "di-dah-dah-dah-dah"],
  ["2", "..---", "di-di-dah-dah-dah"],
  ["3", "...--", "di-di-di-dah-dah"],
  ["4", "....-", "di-di-di-di-dah"],
  ["5", ".....", "di-di-di-di-dit"],
  ["6", "-....", "dah-di-di-di-dit"],
  ["7", "--...", "dah-dah-di-di-dit"],
  ["8", "---..", "dah-dah-dah-di-dit"],
  ["9", "----.", "dah-dah-dah-dah-dit"],
];

const PUNCTUATION_SPECS: readonly [string, string, string][] = [
  [".", ".-.-.-", "Period"],
  [",", "--..--", "Comma"],
  ["?", "..--..", "Question mark"],
  ["'", ".----.", "Apostrophe"],
  ["!", "-.-.--", "Exclamation"],
  ["/", "-..-.", "Slash"],
  ["(", "-.--.", "Open paren"],
  [")", "-.--.-", "Close paren"],
  ["&", ".-...", "Ampersand"],
  [":", "---...", "Colon"],
  [";", "-.-.-.", "Semicolon"],
  ["=", "-...-", "Equals"],
  ["+", ".-.-.", "Plus"],
  ["-", "-....-", "Hyphen"],
  ["_", "..--.-", "Underscore"],
  ['"', ".-..-.", "Quote"],
  ["$", "...-..-", "Dollar"],
  ["@", ".--.-.", "At sign"],
];

export const MORSE_REFERENCE_TABLE: readonly MorseCharSpec[] = [
  ...LETTER_SPECS.map(([char, code, rhythm]) => ({ char, code, group: "letter" as const, rhythm })),
  ...NUMBER_SPECS.map(([char, code, rhythm]) => ({ char, code, group: "number" as const, rhythm })),
  ...PUNCTUATION_SPECS.map(([char, code, rhythm]) => ({ char, code, group: "punctuation" as const, rhythm })),
];

export const CHAR_TO_MORSE: Readonly<Record<string, string>> = Object.freeze(
  Object.fromEntries(MORSE_REFERENCE_TABLE.map((item) => [item.char, item.code])),
);

export const MORSE_TO_CHAR: Readonly<Record<string, string>> = Object.freeze(
  Object.fromEntries(MORSE_REFERENCE_TABLE.map((item) => [item.code, item.char])),
);

export interface MorsePreset {
  id: string;
  label: string;
  text: string;
}

export const MORSE_PRESETS: readonly MorsePreset[] = [
  { id: "sos", label: "SOS", text: "SOS" },
  { id: "hello", label: "Hello World", text: "HELLO WORLD" },
  { id: "love", label: "I Love You", text: "I LOVE YOU" },
  { id: "cq", label: "CQ Ham Radio", text: "CQ CQ DE RT" },
  { id: "noon", label: "Secret Note", text: "MEET AT NOON" },
];

export interface MorseToken {
  index: number;
  char: string;
  morse: string;
  isWordGap: boolean;
  isUnsupported: boolean;
}

export interface MorseEncodeResult {
  morse: string;
  tokens: MorseToken[];
  unsupported: string[];
  ditCount: number;
  dahCount: number;
}

export interface MorseDecodeResult {
  text: string;
  unknownCodes: string[];
  normalizedMorse: string;
}

export interface MorseTimelineEvent {
  startMs: number;
  endMs: number;
  durationMs: number;
  signal: "on" | "off";
  symbol?: "." | "-";
  tokenIndex: number;
  char: string;
  morse: string;
}

export interface MorseTimeline {
  wpm: number;
  unitMs: number;
  totalDurationMs: number;
  events: MorseTimelineEvent[];
}

export function clampWpm(wpm: number): number {
  if (!Number.isFinite(wpm)) return DEFAULT_MORSE_WPM;
  return Math.round(Math.min(MAX_MORSE_WPM, Math.max(MIN_MORSE_WPM, wpm)));
}

export function clampFrequency(hz: number): number {
  if (!Number.isFinite(hz)) return DEFAULT_MORSE_HZ;
  return Math.round(Math.min(MAX_MORSE_HZ, Math.max(MIN_MORSE_HZ, hz)));
}

/** ITU PARIS standard: 1 dot unit = 1200 / WPM milliseconds. */
export function dotUnitMs(wpm: number): number {
  return 1200 / clampWpm(wpm);
}

/** Classify a human telegraph key hold duration as dit (.) or dah (-). */
export function classifyTapDuration(pressMs: number, wpm: number = DEFAULT_MORSE_WPM): "." | "-" {
  const threshold = Math.max(145, Math.min(310, dotUnitMs(wpm) * 2.1));
  return pressMs >= threshold ? "-" : ".";
}

/** Normalize user-pasted Morse glyphs (· • – — _) into clean ASCII . - / tokens. */
export function normalizeMorseInput(raw: string): string {
  return raw
    .replace(/[·•∙⋅。]/g, ".")
    .replace(/[–—−_]/g, "-")
    .replace(/[|\\]/g, "/")
    .replace(/\r?\n+/g, " / ")
    .replace(/\t+/g, " ")
    .replace(/ {3,}/g, " / ")
    .replace(/\s*\/\s*/g, " / ")
    .replace(/ {2,}/g, " ")
    .trim();
}

export function textToMorse(rawText: string): MorseEncodeResult {
  const cleaned = rawText
    .replace(/\r?\n+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (!cleaned) {
    return { morse: "", tokens: [], unsupported: [], ditCount: 0, dahCount: 0 };
  }

  const tokens: MorseToken[] = [];
  const unsupported: string[] = [];
  const parts: string[] = [];
  let ditCount = 0;
  let dahCount = 0;

  for (const rawChar of Array.from(cleaned)) {
    if (rawChar === " ") {
      if (tokens.length > 0 && !tokens[tokens.length - 1].isWordGap) {
        tokens.push({
          index: tokens.length,
          char: " ",
          morse: "/",
          isWordGap: true,
          isUnsupported: false,
        });
        parts.push("/");
      }
      continue;
    }

    const upper = rawChar.toUpperCase();
    const code = CHAR_TO_MORSE[upper];
    if (code) {
      for (const sym of code) {
        if (sym === ".") ditCount++;
        else if (sym === "-") dahCount++;
      }
      tokens.push({
        index: tokens.length,
        char: upper,
        morse: code,
        isWordGap: false,
        isUnsupported: false,
      });
      parts.push(code);
    } else {
      unsupported.push(rawChar);
      tokens.push({
        index: tokens.length,
        char: rawChar,
        morse: "?",
        isWordGap: false,
        isUnsupported: true,
      });
    }
  }

  // Strip trailing word gap if input ended in unsupported whitespace
  while (tokens.length > 0 && tokens[tokens.length - 1].isWordGap) {
    tokens.pop();
    parts.pop();
  }

  return {
    morse: parts.join(" "),
    tokens,
    unsupported,
    ditCount,
    dahCount,
  };
}

export function morseToText(rawMorse: string): MorseDecodeResult {
  const normalizedMorse = normalizeMorseInput(rawMorse);
  if (!normalizedMorse) {
    return { text: "", unknownCodes: [], normalizedMorse: "" };
  }

  const unknownCodes: string[] = [];
  const wordStrings = normalizedMorse.split(" / ").filter(Boolean);
  const decodedWords: string[] = [];

  for (const wordStr of wordStrings) {
    const letterCodes = wordStr.trim().split(/\s+/).filter(Boolean);
    let wordOut = "";
    for (const code of letterCodes) {
      if (code === "/") continue;
      // Handle compact prosign SOS (...---...) cleanly
      if (code === "...---...") {
        wordOut += "SOS";
        continue;
      }
      const match = MORSE_TO_CHAR[code];
      if (match) {
        wordOut += match;
      } else {
        unknownCodes.push(code);
        wordOut += "?";
      }
    }
    if (wordOut) decodedWords.push(wordOut);
  }

  return {
    text: decodedWords.join(" "),
    unknownCodes,
    normalizedMorse,
  };
}

/**
 * Build a deterministic ITU PARIS playback timeline from plain text.
 * Dit = 1u ON, Dah = 3u ON, Intra-char = 1u OFF, Inter-char = 3u OFF, Word gap = 7u OFF.
 */
export function buildMorseTimeline(text: string, wpm: number = DEFAULT_MORSE_WPM): MorseTimeline {
  const safeWpm = clampWpm(wpm);
  const unitMs = dotUnitMs(safeWpm);
  const { tokens } = textToMorse(text);
  const playable = tokens.filter((t) => !t.isUnsupported);

  const events: MorseTimelineEvent[] = [];
  let cursorMs = 0;

  for (let i = 0; i < playable.length; i++) {
    const token = playable[i];
    if (token.isWordGap) {
      // Previous character already ended without inter-char gap if next is word gap
      const gapMs = unitMs * 7;
      events.push({
        startMs: cursorMs,
        endMs: cursorMs + gapMs,
        durationMs: gapMs,
        signal: "off",
        tokenIndex: token.index,
        char: " ",
        morse: "/",
      });
      cursorMs += gapMs;
      continue;
    }

    const symbols = Array.from(token.morse);
    for (let s = 0; s < symbols.length; s++) {
      const sym = symbols[s] as "." | "-";
      const onMs = sym === "-" ? unitMs * 3 : unitMs;
      events.push({
        startMs: cursorMs,
        endMs: cursorMs + onMs,
        durationMs: onMs,
        signal: "on",
        symbol: sym,
        tokenIndex: token.index,
        char: token.char,
        morse: token.morse,
      });
      cursorMs += onMs;

      if (s < symbols.length - 1) {
        const intraMs = unitMs;
        events.push({
          startMs: cursorMs,
          endMs: cursorMs + intraMs,
          durationMs: intraMs,
          signal: "off",
          tokenIndex: token.index,
          char: token.char,
          morse: token.morse,
        });
        cursorMs += intraMs;
      }
    }

    // Add 3-unit inter-character gap if next token is another letter/number (not word gap)
    const next = playable[i + 1];
    if (next && !next.isWordGap) {
      const interMs = unitMs * 3;
      events.push({
        startMs: cursorMs,
        endMs: cursorMs + interMs,
        durationMs: interMs,
        signal: "off",
        tokenIndex: token.index,
        char: token.char,
        morse: token.morse,
      });
      cursorMs += interMs;
    }
  }

  return {
    wpm: safeWpm,
    unitMs,
    totalDurationMs: cursorMs,
    events,
  };
}
