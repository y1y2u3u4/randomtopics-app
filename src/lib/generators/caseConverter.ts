// Pure text transformation engine and reference data for /case-converter (Item #1407).
// Zero external dependencies, zero AI cost, deterministic English & developer case transforms.

export type CaseModeId =
  | "sentence"
  | "lower"
  | "upper"
  | "title"
  | "capitalized"
  | "camel"
  | "snake"
  | "kebab";

export interface CaseModeMeta {
  id: CaseModeId;
  label: string;
  badge: string;
  group: "editorial" | "code";
  description: string;
}

export const CASE_MODES: readonly CaseModeMeta[] = [
  {
    id: "sentence",
    label: "Sentence case",
    badge: "Aa.",
    group: "editorial",
    description: "Capitalizes the first letter of each sentence and lowercases the rest.",
  },
  {
    id: "lower",
    label: "lower case",
    badge: "aa",
    group: "editorial",
    description: "Converts every letter to lowercase.",
  },
  {
    id: "upper",
    label: "UPPER CASE",
    badge: "AA",
    group: "editorial",
    description: "Converts every letter to ALL CAPS.",
  },
  {
    id: "title",
    label: "Title Case",
    badge: "AP",
    group: "editorial",
    description: "AP Style headline capitalization — keeps short minor words lowercase.",
  },
  {
    id: "capitalized",
    label: "Capitalized Case",
    badge: "Aa Aa",
    group: "editorial",
    description: "Capitalizes the first letter of every word.",
  },
  {
    id: "camel",
    label: "camelCase",
    badge: "aB",
    group: "code",
    description: "JavaScript / TypeScript / Java variable & property naming.",
  },
  {
    id: "snake",
    label: "snake_case",
    badge: "a_b",
    group: "code",
    description: "Python, Ruby, Rust, and SQL column naming.",
  },
  {
    id: "kebab",
    label: "kebab-case",
    badge: "a-b",
    group: "code",
    description: "SEO URL slugs, CSS classes, and CLI flags.",
  },
] as const;

/**
 * AP Stylebook minor words (articles, coordinating conjunctions, and prepositions
 * of 3 letters or fewer) that stay lowercase in Title Case unless they appear
 * as the first or last word of a title or immediately after a colon / dash.
 */
export const AP_MINOR_WORDS: ReadonlySet<string> = new Set([
  "a",
  "an",
  "the",
  "and",
  "but",
  "for",
  "nor",
  "or",
  "so",
  "yet",
  "as",
  "at",
  "by",
  "in",
  "of",
  "off",
  "on",
  "out",
  "per",
  "to",
  "up",
  "via",
]);

export const SAMPLE_TEXT = `the quick brown fox jumps over a lazy dog in the park.
a practical guide to working with apis: an introduction for web developers!
HOW TO FIX ACCIDENTAL CAPS LOCK IN ONE CLICK?
user_profile_settings
totalBillAmountPerPerson`;

export interface TextStats {
  characters: number;
  charactersNoSpaces: number;
  words: number;
  sentences: number;
  lines: number;
}

export function computeTextStats(text: string): TextStats {
  if (!text) {
    return {
      characters: 0,
      charactersNoSpaces: 0,
      words: 0,
      sentences: 0,
      lines: 0,
    };
  }

  const characters = text.length;
  const charactersNoSpaces = text.replace(/\s/g, "").length;
  const trimmed = text.trim();
  const words = trimmed.length === 0 ? 0 : trimmed.split(/\s+/).length;
  const lines = text.split(/\r?\n/).length;

  let sentences = 0;
  if (trimmed.length > 0) {
    const rawLines = text.split(/\r?\n/);
    for (const line of rawLines) {
      const cleanLine = line.trim();
      if (!cleanLine) continue;
      const parts = cleanLine
        .split(/[.!?]+(?:\s+|$)/)
        .map((p) => p.trim())
        .filter((p) => /[a-zA-Z0-9]/.test(p));
      sentences += parts.length > 0 ? parts.length : 1;
    }
  }

  return {
    characters,
    charactersNoSpaces,
    words,
    sentences,
    lines,
  };
}

function capitalizeFirstAlpha(word: string): string {
  const lower = word.toLowerCase();
  return lower.replace(/[a-z]/, (ch) => ch.toUpperCase());
}

/**
 * Sentence case: capitalizes the first letter of each sentence (start of text,
 * after `.`, `!`, `?`, or line breaks) and lowercases all other letters.
 */
export function toSentenceCase(text: string): string {
  if (!text) return "";
  const lower = text.toLowerCase();
  let shouldCap = true;
  let out = "";

  for (let i = 0; i < lower.length; i += 1) {
    const ch = lower[i];
    if (shouldCap && /[a-z]/.test(ch)) {
      out += ch.toUpperCase();
      shouldCap = false;
    } else {
      out += ch;
      if (ch === "." || ch === "!" || ch === "?" || ch === "\n") {
        shouldCap = true;
      } else if (!/[\s"'“‘(\[\{]/.test(ch)) {
        // Non-punctuation non-whitespace character (e.g. a digit starting a line) consumes sentence start
        shouldCap = false;
      }
    }
  }

  return out;
}

/**
 * Capitalized Case: capitalizes the first letter of every whitespace-separated word.
 */
export function toCapitalizedCase(text: string): string {
  if (!text) return "";
  return text
    .split(/(\s+)/)
    .map((token) => (/\s+/.test(token) ? token : capitalizeFirstAlpha(token)))
    .join("");
}

function formatApSegment(segment: string, forceCapitalize: boolean): string {
  const lower = segment.toLowerCase();
  // Strip outer punctuation to check the core word against AP minor words
  const match = /^([^a-z0-9]*)([a-z0-9'’]+)([^a-z0-9]*)$/i.exec(lower);
  if (!match) return lower;
  const [, prefix, core, suffix] = match;
  if (!forceCapitalize && AP_MINOR_WORDS.has(core)) {
    return `${prefix}${core}${suffix}`;
  }
  return `${prefix}${core.replace(/[a-z]/, (c) => c.toUpperCase())}${suffix}`;
}

/**
 * AP Style Title Case:
 * - Always capitalizes first and last word of each line.
 * - Always capitalizes words immediately following `:`, `.`, `!`, `?`, or em-dash.
 * - Capitalizes all words of 4+ letters (AP Style rule: "With", "From", "Into", "Over").
 * - Keeps 1–3 letter articles, coordinating conjunctions, and short prepositions lowercase.
 * - Handles hyphenated compounds segment-by-segment.
 */
export function toApTitleCase(text: string): string {
  if (!text) return "";

  return text
    .split("\n")
    .map((line) => {
      const tokens = line.split(/(\s+)/);
      const wordIndices: number[] = [];
      for (let i = 0; i < tokens.length; i += 1) {
        if (/[a-zA-Z]/.test(tokens[i])) {
          wordIndices.push(i);
        }
      }
      if (wordIndices.length === 0) return line;

      const firstWordIdx = wordIndices[0];
      const lastWordIdx = wordIndices[wordIndices.length - 1];
      let forceNext = false;

      return tokens
        .map((token, idx) => {
          if (!/[a-zA-Z]/.test(token)) {
            if (/[:—]$|--$/.test(token.trim())) {
              forceNext = true;
            }
            return token;
          }

          const isFirst = idx === firstWordIdx;
          const isLast = idx === lastWordIdx;
          const forceThis = isFirst || isLast || forceNext;

          // Check if this token ends a clause/subtitle so the next word is forced uppercase
          const trimmed = token.trim().replace(/["'”’)\]]+$/, "");
          forceNext = /[:.!?—]$|--$/.test(trimmed);

          if (token.includes("-")) {
            const parts = token.split("-");
            return parts
              .map((part, pIdx) => {
                const isFirstPart = pIdx === 0;
                const isLastPart = pIdx === parts.length - 1;
                const forcePart =
                  (forceThis && isFirstPart) || (isLast && isLastPart);
                return formatApSegment(part, forcePart);
              })
              .join("-");
          }

          return formatApSegment(token, forceThis);
        })
        .join("");
    })
    .join("\n");
}

/**
 * Splits a single line of prose or identifier text into normalized lowercase words
 * for code naming conversions (camelCase, snake_case, kebab-case).
 */
function extractCodeWords(line: string): string[] {
  const cleaned = line
    .trim()
    // Keep contractions together ("user's name" -> "users name")
    .replace(/['’]/g, "")
    // Split acronym followed by TitleCase word: "XMLHttpRequest" -> "XML HttpRequest"
    .replace(/([A-Z]+)([A-Z][a-z])/g, "$1 $2")
    // Split camelCase boundary: "totalBill2Go" -> "total Bill2 Go"
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2");

  return cleaned
    .split(/[^a-zA-Z0-9]+/)
    .map((w) => w.toLowerCase())
    .filter(Boolean);
}

export function toCamelCase(text: string): string {
  if (!text) return "";
  return text
    .split("\n")
    .map((line) => {
      const words = extractCodeWords(line);
      if (words.length === 0) return "";
      return words
        .map((w, idx) => (idx === 0 ? w : w[0].toUpperCase() + w.slice(1)))
        .join("");
    })
    .join("\n");
}

export function toSnakeCase(text: string): string {
  if (!text) return "";
  return text
    .split("\n")
    .map((line) => extractCodeWords(line).join("_"))
    .join("\n");
}

export function toKebabCase(text: string): string {
  if (!text) return "";
  return text
    .split("\n")
    .map((line) => extractCodeWords(line).join("-"))
    .join("\n");
}

export function convertCase(text: string, mode: CaseModeId): string {
  switch (mode) {
    case "sentence":
      return toSentenceCase(text);
    case "lower":
      return text.toLowerCase();
    case "upper":
      return text.toUpperCase();
    case "title":
      return toApTitleCase(text);
    case "capitalized":
      return toCapitalizedCase(text);
    case "camel":
      return toCamelCase(text);
    case "snake":
      return toSnakeCase(text);
    case "kebab":
      return toKebabCase(text);
  }
}

// ── SEO & GEO Reference Table (SSR-rendered on /case-converter) ──────────────

export interface CaseRuleRow {
  format: string;
  rule: string;
  example: string;
  bestFor: string;
}

const EXAMPLE_PHRASE = "the quick brown fox jumps over a lazy dog";

export const CASE_RULES_TABLE: readonly CaseRuleRow[] = [
  {
    format: "Sentence case",
    rule: "Capitalize first letter of each sentence; lowercase the rest",
    example: toSentenceCase(EXAMPLE_PHRASE),
    bestFor: "Emails, UI copy, paragraphs, fixing Caps Lock",
  },
  {
    format: "lower case",
    rule: "Convert every character to lowercase",
    example: EXAMPLE_PHRASE.toLowerCase(),
    bestFor: "Tags, email addresses, normalized database keys",
  },
  {
    format: "UPPER CASE",
    rule: "Convert every character to uppercase",
    example: EXAMPLE_PHRASE.toUpperCase(),
    bestFor: "Acronyms, constants, warning labels, banners",
  },
  {
    format: "Title Case (AP Style)",
    rule: "Capitalize first/last words & all 4+ letter words; lowercase short minor words (a, an, the, of, in, to)",
    example: toApTitleCase(EXAMPLE_PHRASE),
    bestFor: "Blog headlines, YouTube titles, news & SEO titles",
  },
  {
    format: "Capitalized Case",
    rule: "Capitalize the first letter of every single word",
    example: toCapitalizedCase(EXAMPLE_PHRASE),
    bestFor: "Proper names, navigation labels, slide titles",
  },
  {
    format: "camelCase",
    rule: "Remove spaces/punctuation; lowercase first word, capitalize subsequent words",
    example: toCamelCase(EXAMPLE_PHRASE),
    bestFor: "JavaScript, TypeScript, Java & JSON keys",
  },
  {
    format: "snake_case",
    rule: "Lowercase all words and join with underscores (_)",
    example: toSnakeCase(EXAMPLE_PHRASE),
    bestFor: "Python variables, SQL columns, analytics events",
  },
  {
    format: "kebab-case",
    rule: "Lowercase all words and join with hyphens (-)",
    example: toKebabCase(EXAMPLE_PHRASE),
    bestFor: "SEO URL slugs, CSS classes, HTML attributes",
  },
] as const;
