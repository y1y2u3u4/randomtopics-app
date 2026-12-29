// 2026-12-03 Wave-3 Dual-Engine (GSC x Bing) SEO CTR regression:
// 5 zero-overlap high-impression, low-CTR pages verified for
// title <=58 chars (absolute, no template suffix) and description <=152 chars:
//   - /last-name-generator
//   - /speech (+ persuasive speech topics FAQ & internal link)
//   - /cursed-text-generator
//   - /games-that-shaped-me
//   - /es/generador-de-palabras-aleatorias
import { titleLength } from './lib/long-title-exceptions.mjs';
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { load } from "./lib/load-typescript.mjs";

const read = (p) => readFileSync(p, "utf8");
const sitemap = read("src/app/sitemap.ts") + "\n" + read("src/i18n/config.ts");
const esWordsCount = load("src/lib/generators/words.ts").WORDS.es.length;

const lastNameSrc = read("src/app/last-name-generator/page.tsx");
assert.match(lastNameSrc, /title:\s*\{\s*absolute:\s*TITLE\s*\}/, "/last-name-generator: must use title.absolute");
const lastNameTitle = lastNameSrc.match(/const TITLE =\s*"([^"]+)";/)?.[1];
const lastNameDesc = lastNameSrc.match(/const DESCRIPTION =\s*\n?\s*"([^"]+)";/)?.[1];

const speechSrc = read("src/app/speech/page.tsx");
assert.match(speechSrc, /title:\s*\{\s*absolute:\s*"[^"]+"\s*\}/, "/speech: must use title.absolute");
const speechTitle = speechSrc.match(/title:\s*\{\s*absolute:\s*"([^"]+)"\s*\}/)?.[1];
const speechDesc = speechSrc.match(/description:\s*\n?\s*"([^"]+)"/)?.[1];
assert.ok(speechSrc.includes('question: "What are good persuasive speech topics?"'), "/speech: must include persuasive speech topics FAQ");
assert.ok(speechSrc.includes('href: "/speech/persuasive"'), "/speech: must include internal link to /speech/persuasive");

const cursedPageSrc = read("src/app/cursed-text-generator/page.tsx");
assert.match(cursedPageSrc, /title:\s*\{\s*absolute:\s*P\.title\s*\}/, "/cursed-text-generator: must use title.absolute");
const textToolsSrc = read("src/data/textToolPages.tsx");
const cursedBlock = textToolsSrc.slice(
  textToolsSrc.indexOf("  cursed: {"),
  textToolsSrc.indexOf("  glitch: {"),
);
const cursedTitle = cursedBlock.match(/title:\s*"([^"]+)"/)?.[1];
const cursedDesc = cursedBlock.match(/description:\s*\n?\s*"([^"]+)"/)?.[1];

const my9Src = read("src/app/games-that-shaped-me/page.tsx");
assert.match(my9Src, /title:\s*\{\s*absolute:\s*TITLE\s*\}/, "/games-that-shaped-me: must use title.absolute");
const my9Title = my9Src.match(/const TITLE =\s*"([^"]+)";/)?.[1];
const my9Desc = my9Src.match(/const DESCRIPTION =\s*\n?\s*"([^"]+)";/)?.[1];

const esWordsSrc = read("src/app/es/generador-de-palabras-aleatorias/page.tsx");
assert.match(esWordsSrc, /title:\s*\{\s*absolute:\s*TITLE\s*\}/, "/es/generador-de-palabras-aleatorias: must use title.absolute");
const esWordsTitle = esWordsSrc
  .match(/const TITLE =\s*["`]([^"`]+)["`];/)?.[1]
  ?.replace("${WORDS.es.length}", String(esWordsCount));
const esWordsDesc = esWordsSrc
  .match(/const DESCRIPTION =\s*`([^`]+)`;/)?.[1]
  ?.replace("${WORDS.es.length}", String(esWordsCount));

const pages = [
  {
    path: "/last-name-generator",
    title: lastNameTitle,
    description: lastNameDesc,
    titleMust: ["Last Name Generator", "485", "Surnames", "485 Real"],
    descMust: ["real surnames", "No login"],
    sitemapToken: "last-name-generator",
  },
  {
    path: "/speech",
    title: speechTitle,
    description: speechDesc,
    titleMust: ["Speech Topic Generator", "296 Free Instant Topics", "Instant Topics + Timer"],
    descMust: ["296 impromptu, persuasive & informative topics", "No login"],
    sitemapToken: '"/speech"',
  },
  {
    path: "/cursed-text-generator",
    title: cursedTitle,
    description: cursedDesc,
    titleMust: ["Zalgo Text Generator", "Cursed Text", "1-Tap Copy"],
    descMust: ["1-tap copy", "no login"],
    sitemapToken: "cursed-text-generator",
  },
  {
    path: "/games-that-shaped-me",
    title: my9Title,
    description: my9Desc,
    titleMust: ["Games That Shaped Me", "Free", "3x3 Video Game Grid Maker"],
    descMust: ["9 video games that shaped you", "no login"],
    sitemapToken: "games-that-shaped-me",
  },
  {
    path: "/es/generador-de-palabras-aleatorias",
    title: esWordsTitle,
    description: esWordsDesc,
    titleMust: ["Palabras Aleatorias:", "Gratis", "Juegos y Escribir", String(esWordsCount)],
    descMust: ["Genera y copia 1–50 palabras aleatorias", "sin registro"],
    sitemapToken: "generador-de-palabras-aleatorias",
  },
];

const seenTitles = new Set();

for (const p of pages) {
  assert.ok(p.title && titleLength(p.title) > 0 && titleLength(p.title) <= 58, `${p.path}: title ${titleLength(p.title)}/58: ${p.title}`);
  assert.ok(p.description && p.description.length > 0 && p.description.length <= 152, `${p.path}: desc ${p.description?.length}/152: ${p.description}`);

  for (const needle of p.titleMust) {
    assert.ok(p.title.includes(needle), `${p.path}: title missing "${needle}" -> "${p.title}"`);
  }
  for (const needle of p.descMust) {
    assert.ok(p.description.includes(needle), `${p.path}: desc missing "${needle}" -> "${p.description}"`);
  }

  const key = p.title.toLowerCase();
  assert.ok(!seenTitles.has(key), `${p.path}: duplicate title "${p.title}"`);
  seenTitles.add(key);

  assert.ok(sitemap.includes(p.sitemapToken), `${p.path}: missing ${p.sitemapToken} in src/app/sitemap.ts`);
  console.log(`PASS ${p.path}: title=${p.title.length}/58 desc=${p.description.length}/152`);
}

console.log("PASS Wave-3 dual-engine SEO CTR regression (5 pages: title <=58, desc <=152 verified)");
