// Shared deterministic, zero-AI browser-local lexicon + rule engine for
// historical language translators (Old English & Old Norse).
//
// Design principles:
// 1. Honest transparency: every output token records whether it came from a
//    curated phrase, direct lexicon hit, light morphological stem match, or
//    unknown-word passthrough — never silently hallucinating forms.
// 2. Preserves capitalization (Title Case / UPPERCASE / lowercase), punctuation,
//    numbers, emojis, and line breaks.
// 3. Supports bidirectional translation (Modern English -> Historical and
//    Historical -> Modern English) with diacritic-tolerant reverse lookup.

export type LexiconCategory =
  | "Greetings"
  | "Nature"
  | "Battle & Myth"
  | "People & Kin"
  | "Verbs & Actions"
  | "Everyday & Qualities";

export interface LexiconEntry {
  /** Primary Modern English headword (lowercase). */
  en: string;
  /** Additional Modern English synonyms/forms that map to this historical form. */
  enAliases?: string[];
  /** Normalized historical spelling (with macrons/diacritics). */
  target: string;
  /** Additional historical inflected/alternate spellings recognized in reverse mode. */
  targetAliases?: string[];
  /** Plain-English phonetic approximation (e.g. "KOO-ning"). */
  pronunciation: string;
  /** Grammatical class or scholarly note. */
  pos: string;
  /** Glossary category for the interactive reference table. */
  category: LexiconCategory;
  /** Optional short etymology/usage note shown in glossary. */
  note?: string;
}

export interface PhraseEntry {
  /** Modern English multi-word phrase (lowercase, normalized spacing). */
  en: string;
  /** Optional Modern English variant phrases. */
  enAliases?: string[];
  /** Idiomatic historical rendering. */
  target: string;
  /** Optional historical alternate spellings recognized in reverse mode. */
  targetAliases?: string[];
  /** Plain-English phonetic guide for the whole phrase. */
  pronunciation: string;
  /** Short literal gloss or historical source note. */
  note: string;
  category: LexiconCategory;
}

export interface TokenBreakdown {
  source: string;
  output: string;
  pronunciation: string;
  matched: boolean;
  matchType: "phrase" | "exact" | "stem" | "passthrough";
  note?: string;
}

export interface TranslationResult {
  output: string;
  pronunciation: string;
  tokens: TokenBreakdown[];
  matchedWords: number;
  totalWords: number;
  coveragePct: number;
}

export interface TranslatorConfig {
  entries: LexiconEntry[];
  phrases: PhraseEntry[];
  normalizeHistorical: (s: string) => string;
  pronounceHistorical: (s: string) => string;
  stripDiacritics?: (s: string) => string;
}

const EN_CONTRACTIONS: Record<string, string> = {
  "i'm": "i am",
  "i've": "i have",
  "i'll": "i will",
  "i'd": "i would",
  "you're": "you are",
  "you've": "you have",
  "you'll": "you will",
  "he's": "he is",
  "she's": "she is",
  "it's": "it is",
  "we're": "we are",
  "we've": "we have",
  "we'll": "we will",
  "they're": "they are",
  "they've": "they have",
  "they'll": "they will",
  "don't": "do not",
  "doesn't": "does not",
  "didn't": "did not",
  "won't": "will not",
  "can't": "can not",
  "cannot": "can not",
  "isn't": "is not",
  "aren't": "are not",
  "wasn't": "was not",
  "weren't": "were not",
  "haven't": "have not",
  "hasn't": "has not",
  "hadn't": "had not",
  "what's": "what is",
  "who's": "who is",
  "where's": "where is",
  "that's": "that is",
  "there's": "there is",
  "let's": "let us",
};

interface Segment {
  type: "word" | "sep";
  raw: string;
}

// Match words including Old English / Old Norse letters, apostrophes inside words.
const WORD_RE = /[\p{L}]+(?:['’][\p{L}]+)*/gu;

function tokenize(text: string): Segment[] {
  const out: Segment[] = [];
  let last = 0;
  for (const m of text.matchAll(WORD_RE)) {
    const idx = m.index ?? 0;
    if (idx > last) out.push({ type: "sep", raw: text.slice(last, idx) });
    out.push({ type: "word", raw: m[0] });
    last = idx + m[0].length;
  }
  if (last < text.length) out.push({ type: "sep", raw: text.slice(last) });
  return out;
}

function applyCasing(sample: string, target: string): string {
  if (!sample || !target) return target;
  // Don't force-alter proper nouns that are already capitalized in target unless sample is ALL CAPS.
  const lettersOnly = sample.replace(/[^a-zA-Z\p{L}]/gu, "");
  if (!lettersOnly) return target;
  const isAllUpper =
    lettersOnly.length > 1 &&
    lettersOnly === lettersOnly.toUpperCase() &&
    lettersOnly !== lettersOnly.toLowerCase();
  if (isAllUpper) return target.toUpperCase();
  const first = lettersOnly[0];
  const isCapitalized = first === first.toUpperCase() && first !== first.toLowerCase();
  if (isCapitalized) {
    const chars = Array.from(target);
    chars[0] = chars[0].toUpperCase();
    return chars.join("");
  }
  return target;
}

function expandEnglishContractions(segments: Segment[]): Segment[] {
  const out: Segment[] = [];
  for (const seg of segments) {
    if (seg.type !== "word") {
      out.push(seg);
      continue;
    }
    const key = seg.raw.toLowerCase().replace(/’/g, "'");
    const expanded = EN_CONTRACTIONS[key];
    if (!expanded) {
      out.push(seg);
      continue;
    }
    const parts = expanded.split(" ");
    parts.forEach((part, idx) => {
      if (idx > 0) out.push({ type: "sep", raw: " " });
      out.push({ type: "word", raw: idx === 0 ? applyCasing(seg.raw, part) : part });
    });
  }
  return out;
}

/** Light English stemmer to catch regular plurals, -ed, -ing, -s/-es forms. */
function englishStemCandidates(lower: string): string[] {
  const cands: string[] = [];
  if (lower.length > 4 && lower.endsWith("ies")) cands.push(lower.slice(0, -3) + "y");
  if (lower.length > 4 && lower.endsWith("ves")) {
    cands.push(lower.slice(0, -3) + "f");
    cands.push(lower.slice(0, -3) + "fe");
  }
  if (lower.length > 4 && (lower.endsWith("ches") || lower.endsWith("shes") || lower.endsWith("xes") || lower.endsWith("ses"))) {
    cands.push(lower.slice(0, -2));
  }
  if (lower.length > 3 && lower.endsWith("s") && !lower.endsWith("ss") && !lower.endsWith("us") && !lower.endsWith("is")) {
    cands.push(lower.slice(0, -1));
  }
  if (lower.length > 4 && lower.endsWith("ing")) {
    const base = lower.slice(0, -3);
    cands.push(base, base + "e");
    if (base.length >= 2 && base[base.length - 1] === base[base.length - 2]) {
      cands.push(base.slice(0, -1));
    }
  }
  if (lower.length > 4 && lower.endsWith("ed")) {
    const base = lower.slice(0, -2);
    cands.push(base, base + "e");
    if (base.endsWith("i")) cands.push(base.slice(0, -1) + "y");
    if (base.length >= 2 && base[base.length - 1] === base[base.length - 2]) {
      cands.push(base.slice(0, -1));
    }
  }
  if (lower.length > 4 && lower.endsWith("er")) cands.push(lower.slice(0, -2), lower.slice(0, -1));
  if (lower.length > 5 && lower.endsWith("est")) cands.push(lower.slice(0, -3), lower.slice(0, -2));
  if (lower.length > 4 && lower.endsWith("'s")) cands.push(lower.slice(0, -2));
  if (lower.length > 4 && lower.endsWith("’s")) cands.push(lower.slice(0, -2));
  return cands;
}

export function createHistoricalTranslator(config: TranslatorConfig) {
  const enToTarget = new Map<string, LexiconEntry>();
  const targetToEn = new Map<string, LexiconEntry>();
  const enPhrases = new Map<string, PhraseEntry>();
  const targetPhrases = new Map<string, PhraseEntry>();

  const normEn = (s: string) => s.toLowerCase().replace(/’/g, "'").replace(/\s+/g, " ").trim();
  const normHist = (s: string) => config.normalizeHistorical(s).replace(/\s+/g, " ").trim();

  for (const entry of config.entries) {
    const k = normEn(entry.en);
    if (!enToTarget.has(k)) enToTarget.set(k, entry);
    for (const alias of entry.enAliases ?? []) {
      const ak = normEn(alias);
      if (!enToTarget.has(ak)) enToTarget.set(ak, entry);
    }
    const tk = normHist(entry.target);
    if (!targetToEn.has(tk)) targetToEn.set(tk, entry);
    for (const talias of entry.targetAliases ?? []) {
      const tak = normHist(talias);
      if (!targetToEn.has(tak)) targetToEn.set(tak, entry);
    }
  }

  let maxEnPhraseWords = 1;
  let maxTargetPhraseWords = 1;

  for (const phrase of config.phrases) {
    for (const key of [phrase.en, ...(phrase.enAliases ?? [])]) {
      const nk = normEn(key);
      if (!enPhrases.has(nk)) enPhrases.set(nk, phrase);
      const count = nk.split(" ").length;
      if (count > maxEnPhraseWords) maxEnPhraseWords = count;
    }
    for (const tkey of [phrase.target, ...(phrase.targetAliases ?? [])]) {
      const ntk = normHist(tkey);
      if (!targetPhrases.has(ntk)) targetPhrases.set(ntk, phrase);
      const count = ntk.split(" ").length;
      if (count > maxTargetPhraseWords) maxTargetPhraseWords = count;
    }
  }

  function translate(
    input: string,
    direction: "toHistorical" | "toEnglish",
    opts: { stripDiacritics?: boolean } = {},
  ): TranslationResult {
    if (!input) {
      return { output: "", pronunciation: "", tokens: [], matchedWords: 0, totalWords: 0, coveragePct: 100 };
    }

    const rawSegments = tokenize(input);
    const segments = direction === "toHistorical" ? expandEnglishContractions(rawSegments) : rawSegments;

    const outParts: string[] = [];
    const pronParts: string[] = [];
    const tokens: TokenBreakdown[] = [];
    let matchedWords = 0;
    let totalWords = 0;

    const formatTarget = (s: string) =>
      opts.stripDiacritics && config.stripDiacritics ? config.stripDiacritics(s) : s;

    let i = 0;
    while (i < segments.length) {
      const seg = segments[i];
      if (seg.type === "sep") {
        outParts.push(seg.raw);
        pronParts.push(seg.raw);
        i++;
        continue;
      }

      // Attempt longest multi-word phrase match across single-space separators.
      const maxSpan = direction === "toHistorical" ? maxEnPhraseWords : maxTargetPhraseWords;
      let phraseMatched = false;

      for (let span = maxSpan; span >= 2; span--) {
        const endIdx = i + (span - 1) * 2;
        if (endIdx >= segments.length) continue;

        let validSpan = true;
        const words: string[] = [];
        const rawSlice: string[] = [];
        for (let k = i; k <= endIdx; k++) {
          const cur = segments[k];
          rawSlice.push(cur.raw);
          if ((k - i) % 2 === 0) {
            if (cur.type !== "word") {
              validSpan = false;
              break;
            }
            words.push(cur.raw);
          } else {
            if (cur.type !== "sep" || !/^[ \t]+$/.test(cur.raw)) {
              validSpan = false;
              break;
            }
          }
        }
        if (!validSpan) continue;

        const phraseKey =
          direction === "toHistorical"
            ? normEn(words.join(" "))
            : normHist(words.join(" "));
        const hit =
          direction === "toHistorical"
            ? enPhrases.get(phraseKey)
            : targetPhrases.get(phraseKey);
        if (hit) {
          const sourceText = rawSlice.join("");
          const rawOut = direction === "toHistorical" ? formatTarget(hit.target) : hit.en;
          const rendered = applyCasing(words[0], rawOut);
          const pron = direction === "toHistorical" ? hit.pronunciation : hit.en;
          outParts.push(rendered);
          pronParts.push(pron);
          tokens.push({
            source: sourceText,
            output: rendered,
            pronunciation: pron,
            matched: true,
            matchType: "phrase",
            note: hit.note,
          });
          matchedWords += words.length;
          totalWords += words.length;
          i = endIdx + 1;
          phraseMatched = true;
          break;
        }
      }

      if (phraseMatched) continue;

      // Single-word lookup
      totalWords += 1;
      const word = seg.raw;

      if (direction === "toHistorical") {
        const lower = normEn(word);
        let entry = enToTarget.get(lower);
        let matchType: TokenBreakdown["matchType"] = "exact";

        if (!entry) {
          for (const stem of englishStemCandidates(lower)) {
            const candidate = enToTarget.get(stem);
            if (candidate) {
              entry = candidate;
              matchType = "stem";
              break;
            }
          }
        }

        if (entry) {
          const rawOut = formatTarget(entry.target);
          const rendered = applyCasing(word, rawOut);
          outParts.push(rendered);
          pronParts.push(entry.pronunciation);
          tokens.push({
            source: word,
            output: rendered,
            pronunciation: entry.pronunciation,
            matched: true,
            matchType,
            note: matchType === "stem" ? `${entry.pos} · matched via "${entry.en}"` : entry.pos,
          });
          matchedWords += 1;
        } else {
          outParts.push(word);
          pronParts.push(word);
          tokens.push({
            source: word,
            output: word,
            pronunciation: word,
            matched: false,
            matchType: "passthrough",
            note: "Not in core lexicon — kept as-is",
          });
        }
      } else {
        const key = normHist(word);
        let entry = targetToEn.get(key);
        let matchType: TokenBreakdown["matchType"] = "exact";

        // Light historical suffix stripping for common inflected endings
        if (!entry && key.length > 3) {
          const suffixes = ["as", "um", "an", "es", "en", "ar", "ir", "ur", "in", "inn", "num", "na", "r", "s", "a", "e", "i", "u"];
          for (const suf of suffixes) {
            if (key.endsWith(suf) && key.length - suf.length >= 2) {
              const stem = key.slice(0, -suf.length);
              const candidate = targetToEn.get(stem) ?? targetToEn.get(stem + "r") ?? targetToEn.get(stem + "a");
              if (candidate) {
                entry = candidate;
                matchType = "stem";
                break;
              }
            }
          }
        }

        if (entry) {
          const rendered = applyCasing(word, entry.en);
          outParts.push(rendered);
          pronParts.push(config.pronounceHistorical(word));
          tokens.push({
            source: word,
            output: rendered,
            pronunciation: entry.pronunciation,
            matched: true,
            matchType,
            note: matchType === "stem" ? `${entry.pos} · root "${entry.target}"` : entry.pos,
          });
          matchedWords += 1;
        } else {
          outParts.push(word);
          pronParts.push(config.pronounceHistorical(word));
          tokens.push({
            source: word,
            output: word,
            pronunciation: config.pronounceHistorical(word),
            matched: false,
            matchType: "passthrough",
            note: "Not in core lexicon — kept as-is",
          });
        }
      }

      i++;
    }

    const coveragePct = totalWords === 0 ? 100 : Math.round((matchedWords / totalWords) * 100);
    return {
      output: outParts.join(""),
      pronunciation: pronParts.join("").replace(/\s+/g, " ").trim(),
      tokens,
      matchedWords,
      totalWords,
      coveragePct,
    };
  }

  return {
    translate,
    stats: {
      lexiconEntries: config.entries.length,
      searchableForms: enToTarget.size,
      phrases: config.phrases.length,
      reverseForms: targetToEn.size,
    },
  };
}
