// Pure browser-local Web Crypto password & passphrase engine.
// Strictly uses globalThis.crypto.getRandomValues with unbiased 32-bit rejection sampling.
// NEVER uses non-cryptographic PRNGs and NEVER transmits or persists generated passwords.

import { PASSPHRASE_WORDS } from "@/data/passphraseWords";

export const PASSWORD_CHARSETS = {
  uppercase: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  lowercase: "abcdefghijklmnopqrstuvwxyz",
  numbers: "0123456789",
  symbols: "!@#$%^&*()-_=+[]{}:,.?",
} as const;

export const AMBIGUOUS_CHARS = "0O1lI";
export const MIN_PASSWORD_LENGTH = 8;
export const MAX_PASSWORD_LENGTH = 64;
export const DEFAULT_PASSWORD_LENGTH = 16;

export const MIN_PASSPHRASE_WORDS = 3;
export const MAX_PASSPHRASE_WORDS = 8;
export const DEFAULT_PASSPHRASE_WORDS = 4;

export const BATCH_SIZES = [1, 5, 10] as const;
export type BatchSize = (typeof BATCH_SIZES)[number];

export const PASSPHRASE_SEPARATORS = [
  { value: "-", label: "Hyphen (-)" },
  { value: "_", label: "Underscore (_)" },
  { value: ".", label: "Period (.)" },
  { value: " ", label: "Space ( )" },
] as const;

export type PassphraseSeparator = (typeof PASSPHRASE_SEPARATORS)[number]["value"];
export type PasswordMode = "random" | "passphrase";

export interface RandomPasswordOptions {
  length: number;
  uppercase: boolean;
  lowercase: boolean;
  numbers: boolean;
  symbols: boolean;
  excludeAmbiguous: boolean;
}

export interface PassphraseOptions {
  wordCount: number;
  separator: PassphraseSeparator;
  capitalize: boolean;
  includeNumber: boolean;
}

export type StrengthLevel = "weak" | "fair" | "strong" | "very-strong";

export interface PasswordStrength {
  entropyBits: number;
  level: StrengthLevel;
  label: "Weak" | "Fair" | "Strong" | "Very Strong";
  crackTime: string;
  poolSize: number;
}

export const DEFAULT_RANDOM_OPTIONS: RandomPasswordOptions = {
  length: DEFAULT_PASSWORD_LENGTH,
  uppercase: true,
  lowercase: true,
  numbers: true,
  symbols: true,
  excludeAmbiguous: false,
};

export const DEFAULT_PASSPHRASE_OPTIONS: PassphraseOptions = {
  wordCount: DEFAULT_PASSPHRASE_WORDS,
  separator: "-",
  capitalize: true,
  includeNumber: true,
};

/**
 * Cryptographically secure unbiased integer in [0, max).
 * Strictly requires Web Crypto (crypto.getRandomValues) and uses 32-bit rejection
 * sampling to eliminate modulo bias completely. Never falls back to non-cryptographic PRNGs.
 */
export function cryptoInt(max: number): number {
  if (!Number.isInteger(max) || max < 1 || max > 0x1_0000_0000) {
    throw new RangeError(`cryptoInt max must be an integer between 1 and 2^32, got ${max}.`);
  }
  if (max === 1) return 0;

  const webCrypto = typeof globalThis !== "undefined" ? globalThis.crypto : undefined;
  if (!webCrypto || typeof webCrypto.getRandomValues !== "function") {
    throw new Error("Secure Web Crypto API (crypto.getRandomValues) is unavailable in this browser.");
  }

  const limit = 0x1_0000_0000 - (0x1_0000_0000 % max);
  const buf = new Uint32Array(1);
  do {
    webCrypto.getRandomValues(buf);
  } while (buf[0] >= limit);
  return buf[0] % max;
}

/** Cryptographically unbiased Fisher-Yates shuffle using cryptoInt. */
export function cryptoShuffle<T>(items: readonly T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = cryptoInt(i + 1);
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}

function stripAmbiguous(chars: string, excludeAmbiguous: boolean): string {
  if (!excludeAmbiguous) return chars;
  return Array.from(chars)
    .filter((ch) => !AMBIGUOUS_CHARS.includes(ch))
    .join("");
}

/** Returns each enabled character set (filtered for ambiguous chars if requested). */
export function getEnabledCharSets(opts: RandomPasswordOptions): string[] {
  const sets: string[] = [];
  if (opts.uppercase) sets.push(stripAmbiguous(PASSWORD_CHARSETS.uppercase, opts.excludeAmbiguous));
  if (opts.lowercase) sets.push(stripAmbiguous(PASSWORD_CHARSETS.lowercase, opts.excludeAmbiguous));
  if (opts.numbers) sets.push(stripAmbiguous(PASSWORD_CHARSETS.numbers, opts.excludeAmbiguous));
  if (opts.symbols) sets.push(stripAmbiguous(PASSWORD_CHARSETS.symbols, opts.excludeAmbiguous));
  return sets.filter((s) => s.length > 0);
}

/** Returns the combined unique character alphabet for random character mode. */
export function getRandomAlphabet(opts: RandomPasswordOptions): string {
  const sets = getEnabledCharSets(opts);
  return Array.from(new Set(sets.join(""))).join("");
}

/**
 * Generates one cryptographically strong random character password.
 * Guarantees every enabled character set appears at least once, then shuffles
 * uniformly with Web Crypto Fisher-Yates so no position is predictable.
 */
export function generateRandomPassword(opts: RandomPasswordOptions): string {
  if (
    !Number.isInteger(opts.length) ||
    opts.length < MIN_PASSWORD_LENGTH ||
    opts.length > MAX_PASSWORD_LENGTH
  ) {
    throw new RangeError(
      `Password length must be an integer between ${MIN_PASSWORD_LENGTH} and ${MAX_PASSWORD_LENGTH}.`,
    );
  }

  const sets = getEnabledCharSets(opts);
  if (sets.length === 0) {
    throw new RangeError("Enable at least one character set to generate a password.");
  }

  const combined = getRandomAlphabet(opts);
  const chars: string[] = [];

  // Guarantee at least one character from each enabled character set.
  for (const set of sets) {
    chars.push(set[cryptoInt(set.length)]);
  }

  // Fill remaining characters uniformly from the full enabled pool.
  while (chars.length < opts.length) {
    chars.push(combined[cryptoInt(combined.length)]);
  }

  // Shuffle uniformly so guaranteed characters are distributed across all positions.
  return cryptoShuffle(chars).join("");
}

const VALID_SEPARATORS = new Set<string>(PASSPHRASE_SEPARATORS.map((s) => s.value));

/**
 * Generates one cryptographically random memorable passphrase from the curated wordlist.
 */
export function generatePassphrase(opts: PassphraseOptions): string {
  if (
    !Number.isInteger(opts.wordCount) ||
    opts.wordCount < MIN_PASSPHRASE_WORDS ||
    opts.wordCount > MAX_PASSPHRASE_WORDS
  ) {
    throw new RangeError(
      `Passphrase word count must be an integer between ${MIN_PASSPHRASE_WORDS} and ${MAX_PASSPHRASE_WORDS}.`,
    );
  }
  if (!VALID_SEPARATORS.has(opts.separator)) {
    throw new RangeError("Unsupported passphrase separator.");
  }

  const words: string[] = [];
  for (let i = 0; i < opts.wordCount; i++) {
    const raw = PASSPHRASE_WORDS[cryptoInt(PASSPHRASE_WORDS.length)];
    words.push(opts.capitalize ? raw[0].toUpperCase() + raw.slice(1) : raw);
  }

  const base = words.join(opts.separator);
  if (!opts.includeNumber) return base;
  const digit = cryptoInt(10);
  return `${base}${digit}`;
}

/** Generates a batch of 1, 5, or 10 passwords locally via Web Crypto. */
export function generatePasswordBatch(
  mode: PasswordMode,
  randomOpts: RandomPasswordOptions,
  passphraseOpts: PassphraseOptions,
  count: BatchSize,
): string[] {
  if (!BATCH_SIZES.includes(count)) {
    throw new RangeError("Batch count must be 1, 5, or 10.");
  }
  return Array.from({ length: count }, () =>
    mode === "random"
      ? generateRandomPassword(randomOpts)
      : generatePassphrase(passphraseOpts),
  );
}

/** Exact Shannon entropy in bits for Random Characters mode. */
export function calculateRandomEntropy(opts: RandomPasswordOptions): {
  entropyBits: number;
  poolSize: number;
} {
  const poolSize = getRandomAlphabet(opts).length;
  if (poolSize <= 1 || opts.length <= 0) {
    return { entropyBits: 0, poolSize };
  }
  return {
    entropyBits: opts.length * Math.log2(poolSize),
    poolSize,
  };
}

/** Exact Shannon entropy in bits for Memorable Passphrase mode. */
export function calculatePassphraseEntropy(opts: PassphraseOptions): {
  entropyBits: number;
  poolSize: number;
} {
  const poolSize = PASSPHRASE_WORDS.length;
  if (poolSize <= 1 || opts.wordCount <= 0) {
    return { entropyBits: 0, poolSize };
  }
  // Capitalization is deterministic (always Title Case when enabled), so only
  // genuine random choices (word draws + optional random digit) contribute entropy.
  const wordBits = opts.wordCount * Math.log2(poolSize);
  const digitBits = opts.includeNumber ? Math.log2(10) : 0;
  return {
    entropyBits: wordBits + digitBits,
    poolSize,
  };
}

/**
 * Estimates average offline brute-force crack time assuming a fast GPU cluster
 * attempting 100 billion (1e11) guesses per second (average crack at 50% keyspace = 2^(bits - 1)).
 */
export function formatCrackTime(entropyBits: number, guessesPerSecond = 1e11): string {
  if (!Number.isFinite(entropyBits) || entropyBits <= 0) return "Instant";

  // Average guesses = 2^(entropyBits - 1). Work in log10 space to avoid Infinity overflow.
  const log10Seconds = (entropyBits - 1) * Math.LOG10E * Math.LN2 - Math.log10(guessesPerSecond);
  if (log10Seconds < -2) return "Instant";
  if (log10Seconds < 0) return "< 1 second";

  const seconds = Math.pow(10, log10Seconds);
  if (seconds < 60) return `${Math.max(1, Math.round(seconds))} sec`;
  const minutes = seconds / 60;
  if (minutes < 60) return `${Math.round(minutes)} min`;
  const hours = minutes / 60;
  if (hours < 24) return `${Math.round(hours)} hrs`;
  const days = hours / 24;
  if (days < 30) return `${Math.round(days)} days`;
  const months = days / 30.44;
  if (months < 12) return `${Math.round(months)} months`;
  const years = days / 365.25;
  if (years < 1_000) return `${Math.round(years).toLocaleString("en-US")} yrs`;
  if (years < 1_000_000) return `${Math.round(years / 1_000).toLocaleString("en-US")}K yrs`;
  if (years < 1_000_000_000) return `${Math.round(years / 1_000_000).toLocaleString("en-US")}M yrs`;
  if (years < 1_000_000_000_000) return `${Math.round(years / 1_000_000_000).toLocaleString("en-US")}B yrs`;
  if (years < 1_000_000_000_000_000) return `${Math.round(years / 1_000_000_000_000).toLocaleString("en-US")}T yrs`;
  return "Trillions+ yrs";
}

export function evaluatePasswordStrength(
  mode: PasswordMode,
  randomOpts: RandomPasswordOptions,
  passphraseOpts: PassphraseOptions,
): PasswordStrength {
  const { entropyBits, poolSize } =
    mode === "random"
      ? calculateRandomEntropy(randomOpts)
      : calculatePassphraseEntropy(passphraseOpts);

  let level: StrengthLevel;
  let label: PasswordStrength["label"];
  if (entropyBits >= 90) {
    level = "very-strong";
    label = "Very Strong";
  } else if (entropyBits >= 65) {
    level = "strong";
    label = "Strong";
  } else if (entropyBits >= 45) {
    level = "fair";
    label = "Fair";
  } else {
    level = "weak";
    label = "Weak";
  }

  return {
    entropyBits,
    level,
    label,
    crackTime: formatCrackTime(entropyBits),
    poolSize,
  };
}
