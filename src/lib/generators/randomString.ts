import { secureInt } from "./secure";

export const CHARSETS = {
  upper: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  lower: "abcdefghijklmnopqrstuvwxyz",
  digits: "0123456789",
  symbols: "!@#$%^&*()-_=+[]{}:,.?",
  custom: "",
} as const;
export type Charset = keyof typeof CHARSETS;
export const PRESETS = {
  alphanumeric: { label: "Alphanumeric", chars: CHARSETS.upper + CHARSETS.lower + CHARSETS.digits, length: 16 },
  hex: { label: "Hex", chars: CHARSETS.digits + "abcdef", length: 32 },
  base64url: { label: "Base64url", chars: CHARSETS.upper + CHARSETS.lower + CHARSETS.digits + "-_", length: 22 },
  pin: { label: "Digits / PIN", chars: CHARSETS.digits, length: 6 },
  uuid: { label: "UUID v4", chars: "", length: 36 },
  api: { label: "API key", chars: CHARSETS.upper + CHARSETS.lower + CHARSETS.digits, length: 32 },
  password: { label: "Password", chars: CHARSETS.upper + CHARSETS.lower + CHARSETS.digits + CHARSETS.symbols, length: 20 },
} as const;
export type Preset = keyof typeof PRESETS;
export type Separator = "newline" | "comma" | "space";
export type StringSettings = {
  preset: Preset | "custom";
  length: number;
  count: number;
  groups: Charset[];
  exclude: boolean;
  unique: boolean;
  custom: string;
  prefix: string;
  separator: Separator;
};
export const DEFAULT_SETTINGS: StringSettings = {
  preset: "alphanumeric", length: 16, count: 5, groups: ["upper", "lower", "digits"], exclude: false,
  unique: false, custom: "", prefix: "sk_", separator: "newline",
};

export function stringAlphabet(s: StringSettings) {
  const chars = s.preset === "custom"
    ? s.groups.map((group) => group === "custom" ? s.custom : CHARSETS[group]).join("")
    : PRESETS[s.preset].chars;
  return [...new Set(Array.from(chars))].filter((char) => !/[\r\n]/u.test(char) && !(s.exclude && "0O1lI".includes(char)));
}

export function entropyBits(length: number, alphabetSize: number, unique = false) {
  if (alphabetSize < 1 || (unique && length > alphabetSize)) return 0;
  if (!unique) return length * Math.log2(alphabetSize);
  return Array.from({ length }, (_, i) => Math.log2(alphabetSize - i)).reduce((sum, bits) => sum + bits, 0);
}

function uuidV4() {
  const hex = "0123456789abcdef";
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (char) =>
    char === "x" ? hex[secureInt(16)] : hex[8 + secureInt(4)]);
}

export function randomStrings(s: StringSettings) {
  if (!Number.isInteger(s.length) || s.length < 1 || s.length > 256 || !Number.isInteger(s.count) || s.count < 1 || s.count > 500) {
    throw new RangeError("Use a length of 1–256 and a count of 1–500.");
  }
  if (!globalThis.crypto?.getRandomValues) throw new Error("Secure randomness is unavailable in this browser.");
  if (s.preset === "uuid") return Array.from({ length: s.count }, uuidV4);
  const alphabet = stringAlphabet(s);
  if (!alphabet.length) throw new RangeError("Choose at least one character.");
  if (s.unique && s.length > alphabet.length) throw new RangeError("Length exceeds the number of distinct characters.");
  return Array.from({ length: s.count }, () => {
    const pool = s.unique ? [...alphabet] : alphabet;
    const body = Array.from({ length: s.length }, () => {
      const index = secureInt(pool.length);
      return s.unique ? pool.splice(index, 1)[0] : pool[index];
    }).join("");
    return s.preset === "api" ? s.prefix + body : body;
  });
}

export function stringSettingsQuery(s: StringSettings) {
  return new URLSearchParams({
    type: s.preset, length: String(s.length), n: String(s.count), chars: s.groups.join(","),
    u: s.unique ? "1" : "0", mode: s.exclude ? "1" : "0", format: s.separator,
  });
}

export function readStringSettings(search: string): StringSettings {
  const p = new URLSearchParams(search);
  const type = p.get("type") ?? "";
  const chars = p.get("chars");
  const separator = p.get("format");
  const readInt = (key: string, fallback: number, max: number) => {
    const raw = p.get(key) ?? "";
    const value = Number(raw);
    return /^\d+$/.test(raw) && value >= 1 && value <= max ? value : fallback;
  };
  return {
    ...DEFAULT_SETTINGS,
    preset: type === "custom" || Object.hasOwn(PRESETS, type) ? type as StringSettings["preset"] : DEFAULT_SETTINGS.preset,
    length: readInt("length", DEFAULT_SETTINGS.length, 256), count: readInt("n", DEFAULT_SETTINGS.count, 500),
    groups: chars === null ? DEFAULT_SETTINGS.groups : chars.split(",").filter((id): id is Charset => Object.hasOwn(CHARSETS, id)),
    exclude: p.get("mode") === "1", unique: p.get("u") === "1",
    separator: separator === "comma" || separator === "space" ? separator : "newline",
  };
}
