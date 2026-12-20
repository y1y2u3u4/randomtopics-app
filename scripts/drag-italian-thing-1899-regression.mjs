// Regression checks for Item #1899:
//   1. /drag-name-generator (Queen/King/Royalty, Camp/Glamour/Punny/Edgy/Pageant, Haus, copy, favorites)
//   2. /italian-name-generator (Male/Female/Neutral, Classic/Modern/Regional/Aristocratic, surnames, regions, meanings, copy, favorites)
//   3. /random-thing-generator (Everyday Objects/Weird/Drawing/Writing/Party, batch count, twist, copy, favorites)
// Also checks: meta lengths, SoftwareApplication + FAQPage schema via GeneratorPageShell,
// sitemap, llms.txt, adPublicPaths.json, registry, nextGenerator, relatedTools, i18n,
// homepage + bidirectional peer SSR links, and 0 Popunder/Adsterra.
// Run: node scripts/drag-italian-thing-1899-regression.mjs

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { load } from "./lib/load-typescript.mjs";

const root = resolve(import.meta.dirname, "..");
const read = (p) => readFileSync(resolve(root, p), "utf8");

function makeRng(seed = 1899) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0x100000000;
  };
}

// 1. Drag Name Generator data & filters
const drag = load("src/data/dragNames.ts");
assert.ok(
  drag.getDragNameComboCount() >= 15000,
  `Expected >=15,000 drag name combos, got ${drag.getDragNameComboCount()}`,
);
for (const persona of drag.DRAG_PERSONAS) {
  for (const style of drag.DRAG_STYLES) {
    const batch = drag.generateDragNameBatch(
      { persona, style, includeHaus: true },
      4,
      [],
      true,
      makeRng(1899),
    );
    assert.equal(batch.drawn.length, 4, `Drag batch failed for ${persona} + ${style}`);
    for (const item of batch.drawn) {
      assert.equal(item.persona, persona);
      assert.equal(item.style, style);
      assert.ok(item.fullName.includes(item.haus), "includeHaus=true must include haus");
    }
  }
}

// 2. Italian Name Generator data & filters
const it = load("src/data/italianNames.ts");
assert.ok(
  it.getItalianNameComboCount() >= 3000,
  `Expected >=3,000 Italian name combos, got ${it.getItalianNameComboCount()}`,
);
for (const gender of it.ITALIAN_GENDERS) {
  for (const style of it.ITALIAN_STYLES) {
    const batch = it.generateItalianNameBatch(
      { gender, style, region: "all", format: "full" },
      4,
      [],
      true,
      makeRng(1900),
    );
    assert.equal(batch.drawn.length, 4, `Italian batch failed for ${gender} + ${style}`);
    for (const item of batch.drawn) {
      assert.equal(item.gender, gender);
      assert.ok(item.displayName.includes(" "), "full format must have first + surname");
      assert.ok(item.meaning.length > 0 && item.pronunciation.length > 0);
    }
  }
}
const surnameOnly = it.generateItalianNameBatch(
  { gender: "all", style: "all", region: "all", format: "surname" },
  6,
  [],
  true,
  makeRng(1901),
);
assert.equal(surnameOnly.drawn.length, 6, "Italian surname-only batch must return 6 items");
for (const item of surnameOnly.drawn) {
  assert.equal(item.displayName, item.surname);
}

// 3. Random Thing Generator data & filters
const rt = load("src/data/randomThings.ts");
assert.ok(
  rt.getRandomThingTotalItems() >= 250,
  `Expected >=250 random things, got ${rt.getRandomThingTotalItems()}`,
);
assert.ok(
  rt.getRandomThingComboCount() >= 1500,
  `Expected >=1,500 random thing + twist combos, got ${rt.getRandomThingComboCount()}`,
);
for (const category of rt.THING_CATEGORIES) {
  const batch = rt.generateRandomThingBatch(
    { category, includeTwist: true },
    6,
    [],
    true,
    makeRng(1902),
  );
  assert.equal(batch.drawn.length, 6, `Random thing batch failed for ${category}`);
  const uniqueThings = new Set(batch.drawn.map((x) => x.thing));
  assert.equal(uniqueThings.size, 6, `Expected 6 unique things for ${category}`);
  for (const item of batch.drawn) {
    assert.equal(item.category, category);
    assert.ok(item.fullText.includes(item.twist), "includeTwist=true must include twist");
  }
}

// 4. Wiring, SEO limits, JSON-LD, bidirectional SSR links, and 0 Popunder
const routes = [
  {
    path: "/drag-name-generator",
    page: "src/app/drag-name-generator/page.tsx",
    peers: [
      "src/app/random-name-generator/page.tsx",
      "src/app/nickname-generator/page.tsx",
      "src/app/character-name-generator/page.tsx",
    ],
  },
  {
    path: "/italian-name-generator",
    page: "src/app/italian-name-generator/page.tsx",
    peers: [
      "src/app/random-name-generator/page.tsx",
      "src/app/french-name-generator/page.tsx",
      "src/app/roman-name-generator/page.tsx",
      "src/app/surname-generator/page.tsx",
    ],
  },
  {
    path: "/random-thing-generator",
    page: "src/app/random-thing-generator/page.tsx",
    peers: [
      "src/app/random-name-generator/page.tsx",
      "src/app/art-prompt-generator/page.tsx",
      "src/app/random-idea-generator/page.tsx",
      "src/app/story-prompt-generator/page.tsx",
    ],
  },
];

const sitemap = read("src/app/sitemap.ts");
const llms = read("public/llms.txt");
const adPublicPaths = new Set(JSON.parse(read("src/data/adPublicPaths.json")));
const registry = read("src/data/generators/registry.ts");
const nextGen = read("src/data/nextGenerator.ts");
const relatedTools = read("src/data/relatedTools.ts");
const i18nConfig = read("src/i18n/config.ts");
const home = read("src/app/page.tsx");

for (const r of routes) {
  const src = read(r.page);
  const title = src.match(/const TITLE =\s*"([^"]+)"/)?.[1];
  const desc = src.match(/const DESCRIPTION =\s*\n?\s*"([^"]+)"/)?.[1];
  assert.ok(title && title.length <= 65, `${r.path}: title missing or >65 chars (${title?.length})`);
  assert.ok(desc && desc.length <= 160, `${r.path}: description missing or >160 chars (${desc?.length})`);
  assert.ok(src.includes('schemaType="SoftwareApplication"'), `${r.path}: missing SoftwareApplication schema`);
  assert.ok(src.includes("faq={FAQ}"), `${r.path}: missing FAQPage wiring`);
  assert.ok(!/popunder|adsterra/i.test(src), `${r.path}: forbidden ad string found`);
  assert.ok(!/my 9 games|my9games/i.test(src), `${r.path}: forbidden string found`);

  assert.ok(sitemap.includes(`"${r.path}"`), `${r.path}: missing from sitemap.ts`);
  assert.ok(llms.includes(`https://randomtopics.app${r.path}`), `${r.path}: missing from public/llms.txt`);
  assert.ok(adPublicPaths.has(r.path), `${r.path}: missing from adPublicPaths.json`);
  assert.ok(registry.includes(`"${r.path}"`), `${r.path}: missing from generators/registry.ts`);
  assert.ok(nextGen.includes(`"${r.path}"`), `${r.path}: missing from nextGenerator.ts`);
  assert.ok(relatedTools.includes(`"${r.path}"`), `${r.path}: missing from relatedTools.ts`);
  assert.ok(i18nConfig.includes(`"${r.path}"`), `${r.path}: missing from i18n/config.ts`);
  assert.ok(home.includes(`"${r.path}"`), `${r.path}: missing homepage SSR link`);

  for (const peer of r.peers) {
    assert.ok(read(peer).includes(`"${r.path}"`), `${peer}: missing bidirectional link to ${r.path}`);
  }
}

console.log(
  `PASS: Item #1899 verified — Drag Names (${drag.getDragNameComboCount().toLocaleString("en-US")}+ combos), Italian Names (${it.getItalianNameComboCount().toLocaleString("en-US")}+ combos), Random Things (${rt.getRandomThingTotalItems()} items / ${rt.getRandomThingComboCount().toLocaleString("en-US")}+ twists), meta limits, SoftwareApplication + FAQPage, sitemap, llms.txt, adPublicPaths, registry, nextGenerator, relatedTools, i18n, bidirectional SSR links & 0 Popunder.`,
);
