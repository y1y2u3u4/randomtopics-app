// 2026-12-02 P1 G-01 EN Tier-1 CTR metadata regression:
// 4 untouched high-impression, low-CTR English generator pages tightened to
// title <=58 chars (absolute, no template suffix) and description <=152 chars
// with core CTR keywords preserved:
//   - /oc-name-generator
//   - /cursed-text-generator
//   - /last-name-generator
//   - /japanese-name-generator
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { load } from "./lib/load-typescript.mjs";

const read = (p) => readFileSync(p, "utf8");
const sitemap = read("src/app/sitemap.ts");
const oc = load("src/lib/generators/oc.ts");
const ocCount = oc.OC_FIRST.length + oc.OC_LAST.length;

const evalTemplate = (tpl, vars) =>
  tpl.replace(/\$\{([^}]+)\}/g, (_, k) => {
    if (!(k in vars)) throw new Error(`Unknown template var: ${k}`);
    return String(vars[k]);
  });

const extractConst = (src, name, vars = {}) => {
  const m = src.match(new RegExp(`const ${name} =\\s*(?:"([^"]+)"|\`([^\`]+)\`);`, "s"));
  assert.ok(m, `Missing const ${name}`);
  return m[1] ?? evalTemplate(m[2], vars);
};

const extractCursedMeta = () => {
  const src = read("src/data/textToolPages.tsx");
  const start = src.indexOf("  cursed: {");
  const end = src.indexOf("  glitch: {", start);
  assert.ok(start !== -1 && end !== -1, "Missing cursed block in src/data/textToolPages.tsx");
  const block = src.slice(start, end);
  const title = block.match(/title:\s*"([^"]+)"/)?.[1];
  const description = block.match(/description:\s*\n?\s*"([^"]+)"/)?.[1];
  assert.ok(title, "Missing cursed.title in src/data/textToolPages.tsx");
  assert.ok(description, "Missing cursed.description in src/data/textToolPages.tsx");
  return { title, description };
};

const cursedMeta = extractCursedMeta();

const pages = [
  {
    path: "/oc-name-generator",
    pageFile: "src/app/oc-name-generator/page.tsx",
    getMeta: (src) => ({
      title: extractConst(src, "TITLE", { "OC_FIRST.length + OC_LAST.length": ocCount }),
      description: extractConst(src, "DESCRIPTION"),
    }),
    absoluteRe: /title:\s*\{\s*absolute:\s*TITLE\s*\}/,
    startsWith: "OC Name Generator:",
    titleMust: ["OC Names", "Quirks", "Free", "No Sign-Up"],
    descStartsWith: "Free OC name generator",
    descMust: ["anime, fantasy, sci-fi & gothic", "quirks, palettes, shortlist", "1080×1350 png", "no sign-up"],
  },
  {
    path: "/cursed-text-generator",
    pageFile: "src/app/cursed-text-generator/page.tsx",
    getMeta: () => cursedMeta,
    absoluteRe: /title:\s*\{\s*absolute:\s*P\.title\s*\}/,
    startsWith: "Cursed Text & Zalgo Text Generator",
    titleMust: ["Cursed Text", "Zalgo Text Generator", "1-Tap Copy", "Free"],
    descStartsWith: "Type & 1-tap copy cursed & Zalgo text",
    descMust: ["Discord & TikTok", "no login"],
  },
  {
    path: "/last-name-generator",
    pageFile: "src/app/last-name-generator/page.tsx",
    getMeta: (src) => ({
      title: extractConst(src, "TITLE"),
      description: extractConst(src, "DESCRIPTION"),
    }),
    absoluteRe: /title:\s*\{\s*absolute:\s*TITLE\s*\}/,
    startsWith: "Last Name Generator:",
    titleMust: ["Surnames", "485", "Free", "No Sign-Up"],
    descStartsWith: "Free last name generator: roll 485",
    descMust: ["22 origins", "meanings", "no sign-up"],
  },
  {
    path: "/japanese-name-generator",
    pageFile: "src/app/japanese-name-generator/page.tsx",
    getMeta: (src) => ({
      title: extractConst(src, "TITLE"),
      description: extractConst(src, "DESCRIPTION"),
    }),
    absoluteRe: /title:\s*\{\s*absolute:\s*TITLE\s*\}/,
    // Updated by Wave-47 Item #2352 (2026-12-28)
    startsWith: "Japanese Name Generator:",
    titleMust: ["Random Names", "Surnames", "Kanji"],
    descStartsWith: null,
    descMust: [
      "male, female & neutral first and last names",
      "kanji, romaji, meanings",
      "story & fake names, free",
    ],
  },
];

const seenTitles = new Set();

for (const p of pages) {
  const src = read(p.pageFile);
  assert.match(src, p.absoluteRe, `${p.path}: must use title.absolute to avoid root template truncation`);
  const { title, description } = p.getMeta(src);
  assert.ok(title.length > 0 && title.length <= 58, `${p.path}: title ${title.length}/58: ${title}`);
  assert.ok(description.length > 0 && description.length <= 152, `${p.path}: desc ${description.length}/152: ${description}`);
  assert.ok(title.startsWith(p.startsWith), `${p.path}: title must start with "${p.startsWith}", got "${title}"`);
  for (const needle of p.titleMust) {
    assert.ok(title.includes(needle), `${p.path}: title missing "${needle}": ${title}`);
  }
  if (p.descStartsWith) {
    assert.ok(description.startsWith(p.descStartsWith), `${p.path}: desc must start with "${p.descStartsWith}", got "${description}"`);
  }
  for (const needle of p.descMust) {
    assert.ok(
      description.toLowerCase().includes(needle.toLowerCase()),
      `${p.path}: desc missing "${needle}": ${description}`,
    );
  }
  const key = title.toLowerCase();
  assert.ok(!seenTitles.has(key), `${p.path}: duplicate title "${title}"`);
  seenTitles.add(key);
  assert.ok(sitemap.includes(p.path.slice(1)), `${p.path}: missing from src/app/sitemap.ts`);
  console.log(`PASS ${p.path}: title=${title.length}/58 desc=${description.length}/152`);
}

console.log("PASS G-01 EN CTR metadata regression (4 Tier-1 pages: title <=58, desc <=152, core keywords verified)");
