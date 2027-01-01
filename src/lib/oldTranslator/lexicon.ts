import type { LexiconEntry } from "../generators/historicalEngine";

export const normalize = (s: string) => s.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replaceAll("ð", "þ");
export const tokens = (s: string) => s.match(/[\p{L}\p{M}\p{N}]+/gu) ?? [];

const irregular = new Map(Object.entries({
  am: "be", is: "be", are: "be", was: "be", were: "be", been: "be", being: "be",
  has: "have", had: "have", did: "do", done: "do", gave: "give", given: "give",
  went: "go", gone: "go", saw: "see", seen: "see", slept: "sleep", came: "come",
  men: "man", women: "woman", children: "child", feet: "foot", teeth: "tooth", wolves: "wolf",
}));

export function base(word: string) {
  return irregular.get(word) ?? word.replace(/ies$/, "y").replace(/(ch|sh|ss|x|z)es$/, "$1").replace(/([^siu])s$/, "$1");
}

export const fillers = new Set("a an the of to in on at for by from with and or but i you he she it we they me him her us them my your his our their".split(" "));
const meanings = (text: string) => tokens(text.toLowerCase()).map(base);

function agrees(entry: LexiconEntry, gloss: string, content: boolean) {
  const words = meanings(gloss);
  return [entry.en, ...(entry.enAliases ?? [])].some(meaning => {
    const keys = meanings(meaning);
    if (!content) return keys.length > 0 && keys.join(" ") === words.join(" ");
    return keys.some(key => !fillers.has(key) && words.some(word => {
      if (word === key) return true;
      const stem = word.replace(/(ing|ed)$/, "");
      return stem !== word && (stem === key || stem + "e" === key || stem.replace(/(.)\1$/, "$1") === key);
    }));
  });
}

export const contentParts = new Set(["noun", "verb", "adjective", "adverb", "numeral"]);

export function dictionary(entries: LexiconEntry[]) {
  const index = new Map<string, LexiconEntry[]>();
  for (const entry of entries) {
    for (const spelling of [entry.target, ...(entry.targetAliases ?? [])]) {
      const key = normalize(spelling);
      const candidates = index.get(key) ?? [];
      candidates.push(entry);
      index.set(key, candidates);
    }
  }
  return {
    has: (surface: string) => index.has(normalize(surface)),
    verify(lemma: string, pos: string, gloss: string) {
      const entry = index.get(normalize(lemma))?.find(item => agrees(item, gloss, contentParts.has(pos)));
      return {
        inLexicon: !!entry, approximate: !entry,
        source: entry ? { headword: entry.target, meaning: entry.en, note: entry.note } : undefined,
        verb: entry?.pos.startsWith("verb"),
      };
    },
  };
}
