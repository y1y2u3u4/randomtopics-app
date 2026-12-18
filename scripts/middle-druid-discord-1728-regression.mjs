// Regression checks for Item #1728:
//   1. /middle-name-generator (gender, syllables, style, last-name initial flow, favorites, copy)
//   2. /druid-name-generator (D&D 5e, WoW, Celtic, Nature, Primal; race, element, gender, titles)
//   3. /discord-name-generator (Aesthetic, Gaming, Funny, Minimal; symbols, length, valid @handle)
// Also checks: meta lengths, SoftwareApplication + FAQPage schema via GeneratorPageShell,
// sitemap, llms.txt, adPublicPaths.json, registry, nextGenerator, relatedTools, i18n,
// homepage + bidirectional peer SSR links, and 0 Popunder/Adsterra.
// Run: node scripts/middle-druid-discord-1728-regression.mjs

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { load } from "./lib/load-typescript.mjs";

const root = resolve(import.meta.dirname, "..");
const read = (p) => readFileSync(resolve(root, p), "utf8");

function makeRng(seed = 1728) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0x100000000;
  };
}

// 1. Middle Name Generator data & filters
const mn = load("src/data/middleNames.ts");
assert.ok(mn.MIDDLE_NAME_CATALOG.length >= 240, `Expected >=240 middle names, got ${mn.MIDDLE_NAME_CATALOG.length}`);
for (const gender of mn.MIDDLE_NAME_GENDERS) {
  const byGender = mn.filterMiddleNames({ gender, syllables: "all", style: "all", lastNameInitial: "all" });
  assert.ok(byGender.length >= 65, `Expected >=65 middle names for ${gender}, got ${byGender.length}`);
}
for (const syl of mn.MIDDLE_NAME_SYLLABLES) {
  const bySyl = mn.filterMiddleNames({ gender: "all", syllables: syl, style: "all", lastNameInitial: "all" });
  assert.ok(bySyl.length >= 60, `Expected >=60 middle names for ${syl} syllables, got ${bySyl.length}`);
}
for (const style of mn.MIDDLE_NAME_STYLES) {
  const byStyle = mn.filterMiddleNames({ gender: "all", syllables: "all", style, lastNameInitial: "all" });
  assert.ok(byStyle.length >= 30, `Expected >=30 middle names for style ${style}, got ${byStyle.length}`);
}
const smoothS = mn.filterMiddleNames({ gender: "all", syllables: "all", style: "all", lastNameInitial: "S" });
assert.ok(smoothS.every((e) => e.endsWith !== "S"), "Last-name initial S filter must avoid ending-S collisions");
const preview = mn.buildFullNamePreview("Mae", "Elena", "Bennett", "B");
assert.equal(preview.display, "Elena Mae Bennett");
assert.equal(preview.initials, "E.M.B.");
const mnDraw = mn.drawMiddleNames(mn.MIDDLE_NAME_CATALOG, 8, [], true, makeRng(11));
assert.equal(mnDraw.drawn.length, 8);
assert.equal(new Set(mnDraw.drawn.map((x) => x.id)).size, 8);

// 2. Druid Name Generator data & generator
const dr = load("src/data/druidNames.ts");
assert.ok(dr.getDruidComboCount() >= 10000, `Expected >=10,000 druid combos, got ${dr.getDruidComboCount()}`);
for (const tradition of dr.DRUID_TRADITIONS) {
  for (const race of dr.DRUID_RACES) {
    const batch = dr.generateDruidBatch(
      { tradition, race, element: "all", gender: "all", includeTitle: true },
      4,
      [],
      true,
      makeRng(42),
    );
    assert.equal(batch.drawn.length, 4, `Druid batch failed for ${tradition} + ${race}`);
    for (const item of batch.drawn) {
      assert.equal(item.tradition, tradition);
      assert.equal(item.race, race);
      assert.ok(item.fullName.includes(item.title), "includeTitle=true must include title in fullName");
    }
  }
}

// 3. Discord Name Generator data, handle validation & length cap
const dc = load("src/data/discordNames.ts");
for (const style of dc.DISCORD_STYLES) {
  for (const symbols of [true, false]) {
    const batch = dc.generateDiscordBatch(
      { style, length: "all", symbols, keyword: "" },
      6,
      [],
      true,
      makeRng(99),
    );
    assert.equal(batch.drawn.length, 6, `Discord batch failed for ${style} symbols=${symbols}`);
    for (const item of batch.drawn) {
      assert.ok([...item.displayName].length <= 32, `Display name >32 chars: ${item.displayName}`);
      assert.match(item.handle, /^[a-z0-9._]{2,32}$/, `Invalid Discord @handle: ${item.handle}`);
      assert.ok(!item.handle.includes(".."), `Consecutive dots in @handle: ${item.handle}`);
    }
  }
}
const kwBatch = dc.generateDiscordBatch(
  { style: "Aesthetic", length: "Medium", symbols: true, keyword: "Luna" },
  4,
  [],
  true,
  makeRng(7),
);
assert.ok(kwBatch.drawn.every((d) => d.displayName.toLowerCase().includes("luna")), "Keyword must appear in generated Discord names");

// 4. Wiring, SEO limits, JSON-LD, bidirectional SSR links, and 0 Popunder
const routes = [
  {
    path: "/middle-name-generator",
    page: "src/app/middle-name-generator/page.tsx",
    peers: [
      "src/app/western-baby-name-generator/page.tsx",
      "src/app/surname-generator/page.tsx",
      "src/app/last-name-generator/page.tsx",
    ],
  },
  {
    path: "/druid-name-generator",
    page: "src/app/druid-name-generator/page.tsx",
    peers: [
      "src/app/dnd-name-generator/page.tsx",
      "src/app/elf-name-generator/page.tsx",
      "src/app/paladin-name-generator/page.tsx",
    ],
  },
  {
    path: "/discord-name-generator",
    page: "src/app/discord-name-generator/page.tsx",
    peers: [
      "src/app/username-generator/page.tsx",
      "src/app/aesthetic-username-generator/page.tsx",
      "src/app/nickname-generator/page.tsx",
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
  `PASS: Item #1728 verified — Middle Names (${mn.MIDDLE_NAME_CATALOG.length} entries), Druid Names (${dr.getDruidComboCount().toLocaleString("en-US")}+ combos), Discord Names (4 styles + valid @handles), meta limits, SoftwareApplication + FAQPage, sitemap, llms.txt, adPublicPaths, registry, nextGenerator, relatedTools, i18n, bidirectional SSR links & 0 Popunder.`,
);
