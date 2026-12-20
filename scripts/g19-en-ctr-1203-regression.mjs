// 2026-12-03 G-19 EN Tier-1 CTR metadata regression:
// 4 untouched high-impression, truncated English pages tightened to
// title <=58 chars (absolute, no template suffix) and description <=152 chars:
//   - /aesthetic-username-generator
//   - /would-you-rather
//   - /question-generator
//   - /truth-or-dare
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { load } from "./lib/load-typescript.mjs";

const read = (p) => readFileSync(p, "utf8");
const sitemap = read("src/app/sitemap.ts");
const { AESTHETIC_HANDLES, AESTHETIC_VIBES } = load("src/lib/generators/aestheticUsername.ts");
const aestheticCount = AESTHETIC_HANDLES.length.toLocaleString("en-US");
const aestheticVibesCount = String(AESTHETIC_VIBES.length);

const aestheticSrc = read("src/app/aesthetic-username-generator/page.tsx");
assert.match(aestheticSrc, /title:\s*\{\s*absolute:\s*TITLE\s*\}/, "/aesthetic-username-generator: must use title.absolute");
const aestheticTitle = aestheticSrc
  .match(/const TITLE =\s*`([^`]+)`;/)?.[1]
  ?.replace("${COUNT}", aestheticCount);
const aestheticDesc = aestheticSrc
  .match(/const DESCRIPTION =\s*`([^`]+)`;/)?.[1]
  ?.replace("${COUNT}", aestheticCount)
  ?.replace("${AESTHETIC_VIBES.length}", aestheticVibesCount);

const wyrSrc = read("src/app/would-you-rather/page.tsx");
assert.match(wyrSrc, /title:\s*\{\s*absolute:\s*TITLE\s*\}/, "/would-you-rather: must use title.absolute");
const wyrTitle = wyrSrc.match(/const TITLE =\s*"([^"]+)";/)?.[1];
const wyrDesc = wyrSrc.match(/const DESCRIPTION =\s*\n?\s*"([^"]+)";/)?.[1];

const qgSrc = read("src/app/question-generator/page.tsx");
assert.match(qgSrc, /title:\s*\{\s*absolute:\s*TITLE\s*\}/, "/question-generator: must use title.absolute");
const qgTitle = qgSrc.match(/const TITLE =\s*"([^"]+)";/)?.[1];
const qgDesc = qgSrc.match(/const DESCRIPTION =\s*\n?\s*"([^"]+)";/)?.[1];

const todSrc = read("src/app/truth-or-dare/page.tsx");
assert.match(todSrc, /title:\s*\{\s*absolute:\s*TITLE\s*\}/, "/truth-or-dare: must use title.absolute");
const todTitle = todSrc.match(/const TITLE =\s*"([^"]+)";/)?.[1];
const todDesc = todSrc.match(/const DESCRIPTION =\s*\n?\s*"([^"]+)";/)?.[1];

const pages = [
  {
    path: "/aesthetic-username-generator",
    title: aestheticTitle,
    description: aestheticDesc,
    expectedTitle: `Aesthetic Username Generator — ${aestheticCount} Soft, Dark & Y2K`,
    expectedDesc: `Free aesthetic username generator: ${aestheticCount} handles in ${aestheticVibesCount} vibes (cottagecore, dark academia, kawaii, Y2K, grunge). Fits Instagram, TikTok & Discord.`,
    sitemapToken: "aesthetic-username-generator",
  },
  {
    path: "/would-you-rather",
    title: wyrTitle,
    description: wyrDesc,
    expectedTitle: "Would You Rather Generator: 60+ Free Questions (1-Click)",
    expectedDesc:
      "Play 60+ clean Would You Rather questions in 1 click—no-repeat deck for parties, couples, kids, classrooms & road trips. Printable, free, no login.",
    sitemapToken: "would-you-rather",
  },
  {
    path: "/question-generator",
    title: qgTitle,
    description: qgDesc,
    expectedTitle: "Random Question Generator: 500+ Questions to Ask (Free)",
    expectedDesc:
      "Generate 500+ random questions to ask friends or groups: icebreakers, deep & funny prompts across 16 categories. Filter by depth. Free, no signup.",
    sitemapToken: "question-generator",
  },
  {
    path: "/truth-or-dare",
    title: todTitle,
    description: todDesc,
    expectedTitle: "Truth or Dare Generator: Clean Questions & Dares (Free)",
    expectedDesc:
      "Generate clean, party-safe Truth or Dare questions and dares with no repeats. One click per prompt for parties, sleepovers & family nights. Free.",
    sitemapToken: "truth-or-dare",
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

console.log("PASS G-19 EN CTR metadata regression (4 Tier-1 pages: title <=58, desc <=152 verified)");
