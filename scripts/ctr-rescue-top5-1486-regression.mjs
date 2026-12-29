// 2026-12-14 Item #1486 Top-5 high-impression low-CTR rescue + Mediavine 3-piece verification:
// 1) All 5 pages verified for title <=58 chars (absolute, no template suffix), high-frequency search variants,
//    CTR hooks (Instant, Free, No Signup, 2026/Fresh), description 140-148 chars, and aligned H1/intro/FAQ:
//    - /wu-tang-name-generator (Wu-Tang Clan Name Generator / Wutang Name Generator)
//    - /yo-mama-randomizer (Yo Mama Joke Randomizer)
//    - /random-country-generator (Random Country Generator With Flag & Map + real View on Map link)
//    - /charades (Free Charades Word Generator)
//    - /wheel-of-names (Free Wheel of Names Spinner)
// 2) PR #410 Mediavine 3-piece verified on all 5 pages:
//    - semantic <article class="... mv-article-body ..."> (direct or via GeneratorPageShell)
//    - 300px desktop <ToolSidebar> inside TOOL_DESKTOP_SHELL_CLASS
//    - 100% native <a href> cross-tool links (zero next/link imports on all 5 pages + RankBoost)
// 3) Guardrails: 0 new pages, 0 popunders, Mediavine tag & /ads.txt 301 intact.
import { titleLength } from './lib/long-title-exceptions.mjs';
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { load } from "./lib/load-typescript.mjs";

const read = (p) => readFileSync(p, "utf8");

const wu = load("src/lib/generators/wuTang.ts");
const ym = load("src/data/yoMama.ts");
const geo = load("src/data/geo/countries.ts");
const charades = load("src/data/charades.ts");

assert.equal(wu.WU_COMBINATIONS, 25500);
assert.equal(ym.YO_MAMA_JOKES.length, 72);
const ymCombos = ym.YO_MAMA_SETUPS.length * ym.YO_MAMA_ENDINGS.length;
assert.equal(ymCombos, 576);
assert.equal(geo.COUNTRIES.length, 195);
const charadesCount = charades.CHARADES_WORDS.length;
const charadesCats = charades.CHARADES_CATEGORIES.length;

const evalTemplate = (tpl, vars) =>
  tpl.replace(/\$\{([^}]+)\}/g, (_, k) => {
    if (!(k in vars)) throw new Error(`Unknown template var: ${k}`);
    return String(vars[k]);
  });

const extractConst = (src, name, vars = {}) => {
  const m = src.match(new RegExp(`const ${name} =\\s*(?:"([^"]+)"|\\n\\s*"([^"]+)"|\`([^\`]+)\`);`, "s"));
  assert.ok(m, `Missing const ${name}`);
  return m[1] ?? m[2] ?? evalTemplate(m[3], vars);
};

const wuSrc = read("src/app/wu-tang-name-generator/page.tsx");
const ymSrc = read("src/app/yo-mama-randomizer/page.tsx");
const countrySrc = read("src/app/random-country-generator/page.tsx");
const countryCompSrc = read("src/components/generators/RandomCountryGenerator.tsx");
const charadesSrc = read("src/app/charades/page.tsx");
const rankBoostSrc = read("src/components/RankBoost.tsx");
const wheelSrc = read("src/app/wheel-of-names/page.tsx");
const shellSrc = read("src/components/generators/GeneratorPageShell.tsx");

const charadesTitle = charadesSrc
  .match(/title:\s*\{\s*absolute:\s*`([^`]+)`\s*\}/)?.[1]
  ?.replace("${CHARADES_WORDS.length}", String(charadesCount));
const charadesDesc = charadesSrc
  .match(/description:\s*\n?\s*`([^`]+)`/)?.[1]
  ?.replace("${CHARADES_WORDS.length}", String(charadesCount))
  ?.replace("${CHARADES_CATEGORIES.length}", String(charadesCats));

const pages = [
  {
    path: "/wu-tang-name-generator",
    file: "src/app/wu-tang-name-generator/page.tsx",
    src: wuSrc,
    usesShell: true,
    title: extractConst(wuSrc, "TITLE"),
    desc: extractConst(wuSrc, "DESCRIPTION"),
    startsWith: "Wu Tang Name Generator",
    titleHooks: ["Free", "Classic Wu-Tang Clan Name", "Classic"],
    descHooks: ["Wu Tang Clan", "Wu Tang Clan", "25,500", "No login"],
    h1Check: () =>
      wuSrc.includes('heading={["Wu Tang Name Generator:", "Free Classic Wu-Tang Clan Name (1-Click Copy)"]}') &&
      wuSrc.includes("Wutang name generator") &&
      wuSrc.includes("25,500 combos"),
  },
  {
    path: "/yo-mama-randomizer",
    file: "src/app/yo-mama-randomizer/page.tsx",
    src: ymSrc,
    usesShell: false,
    title: extractConst(ymSrc, "title", { "YO_MAMA_JOKES.length": 72, combinations: 576, totalJokes: 648 }),
    desc: extractConst(ymSrc, "description", { "YO_MAMA_JOKES.length": 72, combinations: 576, totalJokes: 648 }),
    startsWith: "Yo Mama Randomizer",
    titleHooks: ["Spin 648 Funny Jokes Free", "648"],
    descHooks: ["Yo Mama randomizer", "joke generator", "72", "576", "1-click copy", "no login"],
    h1Check: () =>
      ymSrc.includes(">Yo Mama Randomizer: Spin {totalJokes} Clean &amp; Funny Jokes</h1>") &&
      ymSrc.includes("1-click copy"),
  },
  {
    path: "/random-country-generator",
    file: "src/app/random-country-generator/page.tsx",
    src: countrySrc,
    usesShell: true,
    title: extractConst(countrySrc, "TITLE"),
    desc: extractConst(countrySrc, "DESCRIPTION"),
    startsWith: "Random Country Generator",
    titleHooks: ["Pick 1–20 of 195 Flags", "195 Flags (Free)"],
    descHooks: ["random country generator", "continent filter", "flag, capital, world map", "195", "1–20", "no repeats", "no login"],
    h1Check: () =>
      countrySrc.includes('heading={["Random Country Generator:", "Pick 1–20 of 195 Countries, Flags & Map"]}') &&
      countrySrc.includes("filter by continent or population") &&
      countryCompSrc.includes("View on Map"),
  },
  {
    path: "/charades",
    file: "src/app/charades/page.tsx",
    src: charadesSrc,
    usesShell: false,
    title: charadesTitle,
    desc: charadesDesc,
    startsWith: "Charades Generator",
    titleHooks: ["Free", `${charadesCount} Free Words`, "Printable"],
    descHooks: ["Instant free charades generator", String(charadesCount), "actable words", "hide-word timer", "no login"],
    h1Check: () =>
      charadesSrc.includes('Charades <span className="gradient-text">Generator</span>: {CHARADES_WORDS.length} Free Random Words') &&
      charadesSrc.includes("Deal free random charades words in 1 tap"),
  },
  {
    path: "/wheel-of-names",
    file: "src/app/wheel-of-names/page.tsx",
    src: wheelSrc,
    usesShell: true,
    title: extractConst(wheelSrc, "TITLE"),
    desc: extractConst(wheelSrc, "DESCRIPTION"),
    startsWith: "Wheel of Names",
    titleHooks: ["Free Random Name Picker", "1 Click"],
    descHooks: ["Spin this free Wheel of Names random name picker", "1 click", "remove winners", "no login"],
    h1Check: () =>
      wheelSrc.includes('heading={["Wheel of Names:", "Free Random Name Picker (Spin in 1 Click)"]}') &&
      wheelSrc.includes("fair random winner"),
  },
];

// Verify GeneratorPageShell carries Mediavine 3-piece
assert.match(shellSrc, /<article\b[^>]*mv-article-body/, "GeneratorPageShell missing <article ... mv-article-body>");
assert.ok(shellSrc.includes("<ToolSidebar"), "GeneratorPageShell missing <ToolSidebar>");
assert.ok(shellSrc.includes("TOOL_DESKTOP_SHELL_CLASS"), "GeneratorPageShell missing TOOL_DESKTOP_SHELL_CLASS");

const BANNED_POPUNDER = /popunder|window\.open\s*\([^)]*blank|adsterra|adsbygoogle|doubleclick\.net|googlesyndication/i;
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
  assert.ok(p.h1Check(), `${p.path}: H1/subtitle/tool check failed`);
  assert.ok(!p.src.includes("next/link"), `${p.file}: must use native <a href> instead of next/link for Mediavine full-page loads`);
  if (p.usesShell) {
    assert.ok(p.src.includes("<GeneratorPageShell"), `${p.file}: expected GeneratorPageShell`);
  } else {
    assert.match(p.src, /<article\b[^>]*mv-article-body/, `${p.file}: missing <article ... mv-article-body>`);
    assert.ok(p.src.includes("<ToolSidebar"), `${p.file}: missing <ToolSidebar>`);
    assert.ok(p.src.includes("TOOL_DESKTOP_SHELL_CLASS"), `${p.file}: missing TOOL_DESKTOP_SHELL_CLASS`);
  }
  assert.doesNotMatch(p.src, BANNED_POPUNDER, `${p.file}: forbidden ad/popunder pattern`);
  const key = p.title.toLowerCase();
  assert.ok(!seen.has(key), `${p.path}: duplicate title "${p.title}"`);
  seen.add(key);
  console.log(`PASS ${p.path}: title=${p.title.length}/58 desc=${p.desc.length}/148 Mediavine-3pc=OK`);
}

assert.ok(!rankBoostSrc.includes("next/link"), "RankBoost.tsx: must use native <a href> instead of next/link");
assert.doesNotMatch(countryCompSrc, BANNED_POPUNDER, "RandomCountryGenerator.tsx: forbidden ad/popunder pattern");

// Guardrails: Mediavine script intact, /ads.txt 301 intact
const layoutSrc = read("src/app/layout.tsx");
assert.ok(
  layoutSrc.includes("//scripts.mediavine.com/tags/51520d4c-eae4-4841-abd8-a6bdbba1f11d.js"),
  "Mediavine script tag must remain intact in src/app/layout.tsx",
);
assert.ok(!existsSync("public/ads.txt"), "public/ads.txt must stay removed so /ads.txt 301 redirect works");
const redirects = await load("next.config.ts").default.redirects();
const adsTxtRule = redirects.find((r) => r.source === "/ads.txt");
assert.ok(adsTxtRule && adsTxtRule.statusCode === 301, "/ads.txt 301 redirect must remain intact");

console.log("PASS Item #1486 Top-5 CTR rescue & Mediavine 3-piece guardrails verified");
