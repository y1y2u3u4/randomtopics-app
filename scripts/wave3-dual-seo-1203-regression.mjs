// 2026-12-03 Wave-3 Dual-Engine (GSC x Bing) SEO CTR regression:
// 5 zero-overlap high-impression, low-CTR pages verified for
// title <=58 chars (absolute, no template suffix) and description <=152 chars:
//   - /last-name-generator
//   - /speech (+ persuasive speech topics FAQ & internal link)
//   - /cursed-text-generator
//   - /my-9-games
//   - /es/generador-de-palabras-aleatorias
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

const my9Src = read("src/app/my-9-games/page.tsx");
assert.match(my9Src, /title:\s*\{\s*absolute:\s*TITLE\s*\}/, "/my-9-games: must use title.absolute");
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
    titleMust: ["Random Last Name Generator", "485+", "Real Surnames", "No Signup"],
    descMust: ["realistic surnames", "no signup"],
    sitemapToken: "last-name-generator",
  },
  {
    path: "/speech",
    title: speechTitle,
    description: speechDesc,
    titleMust: ["Speech Topic Generator", "296 Free Instant Topics", "Timer"],
    descMust: ["persuasive, informative, impromptu & 1-minute topics", "No login"],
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
    path: "/my-9-games",
    title: my9Title,
    description: my9Desc,
    titleMust: ["My 9 Games", "3x3 Template", "Auto Box Art", "No Login"],
    descMust: ["My 9 Games (#my9games) 3x3 template", "no login"],
    sitemapToken: "my-9-games",
  },
  {
    path: "/es/generador-de-palabras-aleatorias",
    title: esWordsTitle,
    description: esWordsDesc,
    titleMust: ["Generador de Palabras Aleatorias", "Online Gratis", String(esWordsCount)],
    descMust: ["Generador de palabras aleatorias online gratis", "Sin registro"],
    sitemapToken: "generador-de-palabras-aleatorias",
  },
];

const seenTitles = new Set();

for (const p of pages) {
  assert.ok(p.title && p.title.length > 0 && p.title.length <= 58, `${p.path}: title ${p.title?.length}/58: ${p.title}`);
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
