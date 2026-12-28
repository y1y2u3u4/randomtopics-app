// 2026-12-03 G-22 EN Tier-1 CTR metadata regression:
// 4 untouched high-impression, truncated English pages tightened to
// title <=58 chars (absolute, no template suffix) and description <=152 chars:
//   - /roast-me-in-one-sentence
//   - /icebreaker
//   - /vampire-name-generator
//   - /debate/funny
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { load } from "./lib/load-typescript.mjs";

const read = (p) => readFileSync(p, "utf8");
const sitemap = read("src/app/sitemap.ts");

const { TRAITS } = load("src/lib/generators/roast.ts");
const { topics } = load("src/data/topics.ts");
const { VAMPIRE_FIRST, VAMPIRE_PLACES, VAMPIRE_SURNAMES } = load("src/lib/generators/vampire.ts");

const traitCount = String(TRAITS.length);
const icebreakerCount = String(topics.filter((t) => t.modes.includes("icebreaker")).length);
const vampireFirstCount = String(VAMPIRE_FIRST.length);
const vampireSurnameCount = String(VAMPIRE_SURNAMES.length);
const vampirePlaceCount = String(VAMPIRE_PLACES.length);

const roastSrc = read("src/app/roast-me-in-one-sentence/page.tsx");
assert.match(roastSrc, /title:\s*\{\s*absolute:\s*TITLE\s*\}/, "/roast-me-in-one-sentence: must use title.absolute");
const roastTitle = roastSrc.match(/const TITLE =\s*"([^"]+)";/)?.[1];
const roastDesc = roastSrc
  .match(/const DESCRIPTION =\s*`([^`]+)`;/)?.[1]
  ?.replace("${TRAITS.length}", traitCount);

const iceSrc = read("src/app/icebreaker/page.tsx");
assert.match(iceSrc, /title:\s*\{\s*absolute:\s*TITLE\s*\}/, "/icebreaker: must use title.absolute");
const iceTitle = iceSrc
  .match(/const TITLE =\s*`([^`]+)`;/)?.[1]
  ?.replace("${ICEBREAKERS.length}", icebreakerCount);
const iceDesc = iceSrc
  .match(/const DESCRIPTION =\s*`([^`]+)`;/)?.[1]
  ?.replace("${ICEBREAKERS.length}", icebreakerCount);

const vampSrc = read("src/app/vampire-name-generator/page.tsx");
assert.match(vampSrc, /title:\s*\{\s*absolute:\s*TITLE\s*\}/, "/vampire-name-generator: must use title.absolute");
const vampTitle = vampSrc
  .match(/const TITLE =\s*`([^`]+)`;/)?.[1]
  ?.replace("${VAMPIRE_FIRST.length}", vampireFirstCount);
const vampDesc = vampSrc
  .match(/const DESCRIPTION =\s*`([^`]+)`;/)?.[1]
  ?.replace("${VAMPIRE_FIRST.length}", vampireFirstCount)
  ?.replace("${VAMPIRE_SURNAMES.length}", vampireSurnameCount)
  ?.replace("${VAMPIRE_PLACES.length}", vampirePlaceCount);

const debateFunnySrc = read("src/app/debate/funny/page.tsx");
assert.match(debateFunnySrc, /title:\s*\{\s*absolute:\s*TITLE\s*\}/, "/debate/funny: must use title.absolute");
const debateFunnyTitle = debateFunnySrc.match(/const TITLE =\s*"([^"]+)";/)?.[1];
const debateFunnyDesc = debateFunnySrc.match(/const DESCRIPTION =\s*"([^"]+)";/)?.[1];

const pages = [
  {
    path: "/roast-me-in-one-sentence",
    title: roastTitle,
    description: roastDesc,
    // Updated by Wave-47 Item #2352 (2026-12-28)
    expectedTitle: "Roast Me in One Sentence: Instant Savage Roast Generator",
    expectedDesc: `Roast me in one sentence: pick from ${traitCount} habits, choose Mild, Spicy or Savage & get an instant savage one-liner + share card. Free, no login.`,
    sitemapToken: "roast-me-in-one-sentence",
  },
  {
    path: "/icebreaker",
    title: iceTitle,
    description: iceDesc,
    expectedTitle: `Ice Breaker Questions Generator: ${icebreakerCount} Fun Prompts (Free)`,
    expectedDesc: `One click for a random icebreaker question for meetings, team building, classrooms & virtual calls. All ${icebreakerCount} work-safe prompts to copy or print. Free.`,
    sitemapToken: "icebreaker",
  },
  {
    path: "/vampire-name-generator",
    title: vampTitle,
    description: vampDesc,
    expectedTitle: `Vampire Name Generator: ${vampireFirstCount} Gothic Names & Titles (Free)`,
    expectedDesc: `Free vampire name generator: ${vampireFirstCount} first names, ${vampireSurnameCount} surnames & noble titles across ${vampirePlaceCount} domains. Filter by gender & gothic, modern or ancient style.`,
    sitemapToken: "vampire-name-generator",
  },
  {
    path: "/debate/funny",
    title: debateFunnyTitle,
    description: debateFunnyDesc,
    expectedTitle: "Funny Debate Topics Generator: Silly Arguments (Free)",
    expectedDesc:
      "Generate funny debate topics: is a hot dog a sandwich, is cereal soup & 100+ silly arguments with pro/con points for parties, classrooms & icebreakers.",
    sitemapToken: "debate/funny",
  },
];

const seenTitles = new Set();

for (const p of pages) {
  assert.equal(p.title, p.expectedTitle, `${p.path}: title mismatch`);
  assert.equal(p.description, p.expectedDesc, `${p.path}: description mismatch`);
  assert.ok(p.title.length > 0 && p.title.length <= 58, `${p.path}: title ${p.title.length}/58: ${p.title}`);
  assert.ok(p.description.length > 0 && p.description.length <= 152, `${p.path}: desc ${p.description.length}/152: ${p.description}`);

  const key = p.title.toLowerCase();
  assert.ok(!seenTitles.has(key), `${p.path}: duplicate title "${p.title}"`);
  seenTitles.add(key);

  assert.ok(sitemap.includes(p.sitemapToken), `${p.path}: missing ${p.sitemapToken} in src/app/sitemap.ts`);
  console.log(`PASS ${p.path}: title=${p.title.length}/58 desc=${p.description.length}/152`);
}

console.log("PASS G-22 EN CTR metadata regression (4 Tier-1 pages: title <=58, desc <=152 verified)");
