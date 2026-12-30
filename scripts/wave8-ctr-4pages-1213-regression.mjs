// 2026-12-13 Wave-8 high-impression low-CTR 4-page optimization regression (Item #1240):
// 1) All 4 pages verified for title <=58 chars (absolute, no template suffix), core search term + Free/Instant front-loaded,
//    meta description <=148 chars (140-148, no truncation), and search-aligned H1:
//    - /charades
//    - /games-that-shaped-me
//    - /cursed-text-generator
//    - /wheel-of-names
// 2) Guardrails: Mediavine tag & semantic containers intact, /ads.txt 301 intact (public/ads.txt absent), 0 new pages added.
import { titleLength } from './lib/long-title-exceptions.mjs';
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { load } from "./lib/load-typescript.mjs";

const read = (p) => readFileSync(p, "utf8");

const charadesData = load("src/data/charades.ts");
const charadesCount = charadesData.CHARADES_WORDS.length;
const charadesCats = charadesData.CHARADES_CATEGORIES.length;

const charadesSrc = read("src/app/charades/page.tsx");
const my9Src = read("src/app/games-that-shaped-me/page.tsx");
const cursedPageSrc = read("src/app/cursed-text-generator/page.tsx");
const textToolsSrc = read("src/data/textToolPages.tsx");
const wheelSrc = read("src/app/wheel-of-names/page.tsx");

const cursedBlock = textToolsSrc.slice(
  textToolsSrc.indexOf("  cursed: {"),
  textToolsSrc.indexOf("  glitch: {"),
);

assert.match(charadesSrc, /title:\s*\{\s*absolute:\s*`[^`]+`\s*\}/, "/charades: must use title.absolute");
assert.match(my9Src, /title:\s*\{\s*absolute:\s*TITLE\s*\}/, "/games-that-shaped-me: must use title.absolute");
assert.match(cursedPageSrc, /title:\s*\{\s*absolute:\s*P\.title\s*\}/, "/cursed-text-generator: must use title.absolute");
assert.match(wheelSrc, /title:\s*\{\s*absolute:\s*TITLE\s*\}/, "/wheel-of-names: must use title.absolute");

const charadesTitle = charadesSrc
  .match(/title:\s*\{\s*absolute:\s*`([^`]+)`\s*\}/)?.[1]
  ?.replace("${CHARADES_WORDS.length}", String(charadesCount));
const charadesDesc = charadesSrc
  .match(/description:\s*\n?\s*`([^`]+)`/)?.[1]
  ?.replace("${CHARADES_WORDS.length}", String(charadesCount))
  ?.replace("${CHARADES_CATEGORIES.length}", String(charadesCats));

const my9Title = my9Src.match(/const TITLE =\s*"([^"]+)";/)?.[1];
const my9Desc = my9Src.match(/const DESCRIPTION =\s*\n?\s*"([^"]+)";/)?.[1];

const cursedTitle = cursedBlock.match(/title:\s*"([^"]+)"/)?.[1];
const cursedDesc = cursedBlock.match(/description:\s*\n?\s*"([^"]+)"/)?.[1];

const wheelTitle = wheelSrc.match(/const TITLE =\s*"([^"]+)";/)?.[1];
const wheelDesc = wheelSrc.match(/const DESCRIPTION =\s*\n?\s*"([^"]+)";/)?.[1];

const pages = [
  {
    path: "/charades",
    title: charadesTitle,
    desc: charadesDesc,
    startsWith: "Charades Generator",
    titleHooks: ["Free", `${charadesCount} Free Words`, "Printable"],
    descHooks: ["Instant free charades generator", String(charadesCount), "hide-word timer", "no login"],
    h1Check: () => charadesSrc.includes('Charades <span className="gradient-text">Generator</span>: {CHARADES_WORDS.length} Free Random Words'),
  },
  {
    path: "/games-that-shaped-me",
    title: my9Title,
    desc: my9Desc,
    startsWith: "Games That Shaped Me",
    titleHooks: ["Games That Shaped Me", "Free", "3x3 Video Game Grid Maker"],
    descHooks: ["9 video games that shaped you", "box art", "HD PNG", "no watermark", "no login"],
    h1Check: () => my9Src.includes('heading={["Games That Shaped Me:", "Free 3×3 Video Game Grid Maker"]}'),
  },
  {
    path: "/cursed-text-generator",
    title: cursedTitle,
    desc: cursedDesc,
    startsWith: "Cursed Text & Zalgo Text Generator",
    titleHooks: ["Cursed Text", "Zalgo Text Generator", "1-Tap Copy", "Free"],
    descHooks: ["Type & 1-tap copy cursed & Zalgo text", "1–10", "creepy glitch styles", "no login"],
    h1Check: () => cursedBlock.includes('heading: ["Zalgo Text Generator", "& Cursed Text"]'),
  },
  {
    path: "/wheel-of-names",
    title: wheelTitle,
    desc: wheelDesc,
    startsWith: "Wheel of Names",
    titleHooks: ["Free Random Name Picker", "1 Click"],
    descHooks: ["Spin this free Wheel of Names random name picker", "1 click", "remove winners", "no login"],
    h1Check: () => wheelSrc.includes('heading={["Wheel of Names:", "Free Random Name Picker (Spin in 1 Click)"]}'),
  },
];

const seen = new Set();
for (const p of pages) {
  assert.ok(p.title && titleLength(p.title) > 0 && titleLength(p.title) <= 58, `${p.path}: title ${titleLength(p.title)}/58: ${p.title}`);
  assert.ok(p.desc && p.desc.length >= 140 && p.desc.length <= 148, `${p.path}: desc ${p.desc?.length}/140-148: ${p.desc}`);
  assert.ok(p.title.startsWith(p.startsWith), `${p.path}: title must start with "${p.startsWith}", got "${p.title}"`);
  for (const hook of p.titleHooks) {
    assert.ok(p.title.includes(hook), `${p.path}: title missing hook "${hook}": ${p.title}`);
  }
  for (const hook of p.descHooks) {
    assert.ok(p.desc.toLowerCase().includes(hook.toLowerCase()), `${p.path}: desc missing hook "${hook}": ${p.desc}`);
  }
  assert.ok(p.h1Check(), `${p.path}: H1 not aligned with Wave-8 spec`);
  const key = p.title.toLowerCase();
  assert.ok(!seen.has(key), `${p.path}: duplicate title "${p.title}"`);
  seen.add(key);
  console.log(`PASS ${p.path}: title=${p.title.length}/58 desc=${p.desc.length}/148`);
}

// Guardrails: Mediavine tag intact, /ads.txt 301 intact.
const layoutSrc = read("src/app/layout.tsx");
assert.ok(
  layoutSrc.includes("//scripts.mediavine.com/tags/51520d4c-eae4-4841-abd8-a6bdbba1f11d.js"),
  "Mediavine script tag must remain intact in src/app/layout.tsx",
);
assert.ok(!existsSync("public/ads.txt"), "public/ads.txt must stay removed so /ads.txt 301 redirect works");
const redirects = await load("next.config.ts").default.redirects();
const adsTxtRule = redirects.find((r) => r.source === "/ads.txt");
assert.ok(adsTxtRule && adsTxtRule.statusCode === 301, "/ads.txt 301 redirect must remain intact");
console.log("PASS Wave-8 CTR (4 pages) & Mediavine guardrails verified");
