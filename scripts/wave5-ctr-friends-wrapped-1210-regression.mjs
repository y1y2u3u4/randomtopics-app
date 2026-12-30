// 2026-12-10 Wave-5 CTR (4 high-impression low-CTR pages) + orphan /friends-wrapped internal links regression (Item #1082):
// 1) 4 high-impression low-CTR pages verified for title <=60 chars (absolute, <=58), desc 140-155 chars, and keyword-aligned H1:
//    - /charades (charades generator)
//    - /number-randomizer (pick a number)
//    - /cursed-text-generator (zalgo text / zalgo text generator)
//    - /my-9-albums (my 9 albums)
// 2) Prominent internal links added from homepage (/) and related generator pages to /friends-wrapped.
// 3) Guardrails: Mediavine tag intact, 0 new pages added, /ads.txt 301 intact.
import { titleLength } from './lib/long-title-exceptions.mjs';
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { load } from "./lib/load-typescript.mjs";

const read = (p) => readFileSync(p, "utf8");
const charadesData = load("src/data/charades.ts");
const charadesCount = charadesData.CHARADES_WORDS.length;
const charadesCats = charadesData.CHARADES_CATEGORIES.length;

const charadesSrc = read("src/app/charades/page.tsx");
const numSrc = read("src/app/number-randomizer/page.tsx");
const cursedPageSrc = read("src/app/cursed-text-generator/page.tsx");
const textToolsSrc = read("src/data/textToolPages.tsx");
const albumsSrc = read("src/app/my-9-albums/page.tsx");

const cursedBlock = textToolsSrc.slice(
  textToolsSrc.indexOf("  cursed: {"),
  textToolsSrc.indexOf("  glitch: {"),
);

const charadesTitle = charadesSrc
  .match(/title:\s*\{\s*absolute:\s*`([^`]+)`\s*\}/)?.[1]
  ?.replace("${CHARADES_WORDS.length}", String(charadesCount));
const charadesDesc = charadesSrc
  .match(/description:\s*\n?\s*`([^`]+)`/)?.[1]
  ?.replace("${CHARADES_WORDS.length}", String(charadesCount))
  ?.replace("${CHARADES_CATEGORIES.length}", String(charadesCats));

const numTitle = numSrc.match(/const TITLE =\s*"([^"]+)";/)?.[1];
const numDesc = numSrc.match(/const META_DESCRIPTION =\s*\n?\s*"([^"]+)";/)?.[1];

assert.match(cursedPageSrc, /title:\s*\{\s*absolute:\s*P\.title\s*\}/, "/cursed-text-generator: must use title.absolute");
const cursedTitle = cursedBlock.match(/title:\s*"([^"]+)"/)?.[1];
const cursedDesc = cursedBlock.match(/description:\s*\n?\s*"([^"]+)"/)?.[1];

const albumsTitle = albumsSrc.match(/const TITLE =\s*"([^"]+)";/)?.[1];
const albumsDesc = albumsSrc.match(/const DESCRIPTION =\s*\n?\s*"([^"]+)";/)?.[1];

const ctrPages = [
  {
    path: "/charades",
    title: charadesTitle,
    desc: charadesDesc,
    startsWith: "Charades Generator",
    h1Check: () => charadesSrc.includes('Charades <span className="gradient-text">Generator</span>'),
  },
  {
    path: "/number-randomizer",
    title: numTitle,
    desc: numDesc,
    startsWith: "Number Randomizer:",
    h1Check: () => numSrc.includes('heading={["Pick a Number Randomizer:", "1–10, 1–100 & 1 or 2"]}'),
  },
  {
    path: "/cursed-text-generator",
    title: cursedTitle,
    desc: cursedDesc,
    startsWith: "Cursed Text & Zalgo Text Generator",
    h1Check: () => cursedBlock.includes('heading: ["Zalgo Text Generator", "& Cursed Text"]'),
  },
  {
    path: "/my-9-albums",
    title: albumsTitle,
    desc: albumsDesc,
    startsWith: "My 9 Albums",
    h1Check: () => albumsSrc.includes('heading={["My 9 Albums", "Free 3×3 Grid Maker"]}'),
  },
];

const seen = new Set();
for (const p of ctrPages) {
  assert.ok(p.title && titleLength(p.title) <= 60, `${p.path}: title ${titleLength(p.title)}/60: ${p.title}`);
  assert.ok(p.desc && p.desc.length >= 140 && p.desc.length <= 155, `${p.path}: desc ${p.desc?.length}/140-155: ${p.desc}`);
  assert.ok(p.title.startsWith(p.startsWith), `${p.path}: title must start with "${p.startsWith}", got "${p.title}"`);
  assert.ok(p.h1Check(), `${p.path}: H1 not aligned with Wave-5 target keyword`);
  assert.ok(!seen.has(p.title.toLowerCase()), `${p.path}: duplicate title "${p.title}"`);
  seen.add(p.title.toLowerCase());
  console.log(`PASS ${p.path}: title=${p.title.length}/60 desc=${p.desc.length}/155`);
}

// 2. Orphan /friends-wrapped internal links on homepage + related generator pages.
const linkSources = [
  "src/app/page.tsx",
  "src/app/my-9-albums/page.tsx",
  "src/app/my-9-songs/page.tsx",
  "src/app/most-likely-to/page.tsx",
  "src/app/secret-santa-generator/page.tsx",
  "src/app/new-years-resolution-generator/page.tsx",
  "src/app/group-date-ideas/page.tsx",
];
for (const file of linkSources) {
  assert.ok(read(file).includes("/friends-wrapped"), `${file}: missing contextual link to /friends-wrapped`);
}
console.log(`PASS /friends-wrapped internal links verified across ${linkSources.length} pages (including homepage)`);

// 3. Guardrails: Mediavine tag intact, /ads.txt 301 intact.
const layoutSrc = read("src/app/layout.tsx");
assert.ok(
  layoutSrc.includes("//scripts.mediavine.com/tags/51520d4c-eae4-4841-abd8-a6bdbba1f11d.js"),
  "Mediavine script tag must remain intact in src/app/layout.tsx",
);
assert.ok(!existsSync("public/ads.txt"), "public/ads.txt must stay removed so /ads.txt 301 redirect works");
console.log("PASS Mediavine script & /ads.txt guardrails intact");
