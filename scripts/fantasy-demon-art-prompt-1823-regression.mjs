// Regression checks for Item #1823:
//   1. /fantasy-world-name-generator (style, region, syllables, epithet, favorites, copy)
//   2. /demon-name-generator (style, faction, tone, demonic title, favorites, copy)
//   3. /art-prompt-generator (theme, medium, lighting, difficulty, palette/tips, favorites, copy)
// Also checks: meta lengths, SoftwareApplication + FAQPage schema via GeneratorPageShell,
// sitemap, llms.txt, adPublicPaths.json, registry, nextGenerator, relatedTools, i18n,
// homepage + bidirectional peer SSR links, and 0 Popunder/Adsterra.
// Run: node scripts/fantasy-demon-art-prompt-1823-regression.mjs

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { load } from "./lib/load-typescript.mjs";

const root = resolve(import.meta.dirname, "..");
const read = (p) => readFileSync(resolve(root, p), "utf8");

function makeRng(seed = 1823) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0x100000000;
  };
}

// 1. Fantasy World Name Generator data & filters
const fw = load("src/data/fantasyWorldNames.ts");
assert.ok(
  fw.getFantasyWorldComboCount() >= 15000,
  `Expected >=15,000 fantasy world combos, got ${fw.getFantasyWorldComboCount()}`,
);
for (const style of fw.WORLD_STYLES) {
  for (const syllables of fw.WORLD_SYLLABLES) {
    const batch = fw.generateFantasyWorldBatch(
      { style, region: "all", syllables, includeTitle: true },
      4,
      [],
      true,
      makeRng(1823),
    );
    assert.equal(batch.drawn.length, 4, `World batch failed for ${style} + ${syllables}`);
    for (const item of batch.drawn) {
      assert.equal(item.style, style);
      assert.equal(item.syllables, syllables);
      assert.ok(item.fullName.includes(item.epithet), "includeTitle=true must include epithet");
    }
  }
}

// 2. Demon Name Generator data & filters
const dm = load("src/data/demonNames.ts");
assert.ok(
  dm.getDemonComboCount() >= 15000,
  `Expected >=15,000 demon combos, got ${dm.getDemonComboCount()}`,
);
for (const style of dm.DEMON_STYLES) {
  for (const faction of dm.DEMON_FACTIONS) {
    const batch = dm.generateDemonBatch(
      { style, faction, tone: "all", includeTitle: true },
      4,
      [],
      true,
      makeRng(666),
    );
    assert.equal(batch.drawn.length, 4, `Demon batch failed for ${style} + ${faction}`);
    for (const item of batch.drawn) {
      assert.equal(item.style, style);
      assert.equal(item.faction, faction);
      assert.ok(item.fullName.includes(item.title), "includeTitle=true must include demonic title");
    }
  }
}

// 3. Art Prompt Generator data & filters
const ap = load("src/data/artPrompts.ts");
assert.ok(
  ap.getArtPromptComboCount() >= 20000,
  `Expected >=20,000 art prompt combos, got ${ap.getArtPromptComboCount()}`,
);
for (const theme of ap.ART_THEMES) {
  for (const medium of ap.ART_MEDIA) {
    const batch = ap.generateArtPromptBatch(
      { theme, medium, lighting: "all", difficulty: "all", includeTips: true },
      4,
      [],
      true,
      makeRng(42),
    );
    assert.equal(batch.drawn.length, 4, `Art prompt batch failed for ${theme} + ${medium}`);
    for (const item of batch.drawn) {
      assert.equal(item.theme, theme);
      assert.equal(item.medium, medium);
      assert.ok(item.prompt.length >= 60, `Art prompt too short: ${item.prompt}`);
      assert.ok(item.palette.length > 0 && item.compositionTip.length > 0);
    }
  }
}

// 4. Wiring, SEO limits, JSON-LD, bidirectional SSR links, and 0 Popunder
const routes = [
  {
    path: "/fantasy-world-name-generator",
    page: "src/app/fantasy-world-name-generator/page.tsx",
    peers: [
      "src/app/fantasy-world-generator/page.tsx",
      "src/app/fantasy-city-name-generator/page.tsx",
      "src/app/planet-name-generator/page.tsx",
    ],
  },
  {
    path: "/demon-name-generator",
    page: "src/app/demon-name-generator/page.tsx",
    peers: [
      "src/app/dnd-name-generator/page.tsx",
      "src/app/vampire-name-generator/page.tsx",
      "src/app/witch-name-generator/page.tsx",
    ],
  },
  {
    path: "/art-prompt-generator",
    page: "src/app/art-prompt-generator/page.tsx",
    peers: [
      "src/app/otp-prompt-generator/page.tsx",
      "src/app/ai-prompt-generator/page.tsx",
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
  `PASS: Item #1823 verified — Fantasy World Names (${fw.getFantasyWorldComboCount().toLocaleString("en-US")}+ combos), Demon Names (${dm.getDemonComboCount().toLocaleString("en-US")}+ combos), Art Prompts (${ap.getArtPromptComboCount().toLocaleString("en-US")}+ combos), meta limits, SoftwareApplication + FAQPage, sitemap, llms.txt, adPublicPaths, registry, nextGenerator, relatedTools, i18n, bidirectional SSR links & 0 Popunder.`,
);
