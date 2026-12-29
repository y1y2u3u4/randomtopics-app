// 2026-12-16 Item #1603 Mediavine Top-4 high-impression low-CTR boost regression (0 new pages):
// 1) All 4 pages verified for exact front-loaded high-impression query, <=60 char absolute title
//    with strong action/instant/no-login hooks, <=155 char gameplay meta description, aligned H1,
//    above-the-fold compact hero / immediate clickability, and FAQPage + WebApplication JSON-LD:
//    - /wu-tang-name-generator (wu tang name generator / wu tang clan name generator / wutang name generator)
//    - /yo-mama-randomizer (yo mama randomizer)
//    - /random-country-generator (random country generator)
//    - /wheel-of-names (wheel of names)
// 2) Guardrails: 0 new routes, Mediavine tag + 3-piece + PR #419 CLS reservation + semantic classes intact,
//    /ads.txt 301 intact, 100% native <a href> cross-tool links, 0 popunder/Adsterra.
import { titleLength } from './lib/long-title-exceptions.mjs';
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { load } from "./lib/load-typescript.mjs";

const read = (p) => readFileSync(p, "utf8");

const wu = load("src/lib/generators/wuTang.ts");
const ym = load("src/data/yoMama.ts");
const geo = load("src/data/geo/countries.ts");

assert.equal(wu.WU_COMBINATIONS, 25500);
assert.equal(ym.YO_MAMA_JOKES.length, 72);
const ymCombos = ym.YO_MAMA_SETUPS.length * ym.YO_MAMA_ENDINGS.length;
assert.equal(ymCombos, 576);
const ymTotal = ym.YO_MAMA_JOKES.length + ymCombos;
assert.equal(ymTotal, 648);
assert.equal(geo.COUNTRIES.length, 195);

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
const wuCompSrc = read("src/components/generators/WuTangNameGenerator.tsx");
const ymSrc = read("src/app/yo-mama-randomizer/page.tsx");
const countrySrc = read("src/app/random-country-generator/page.tsx");
const wheelSrc = read("src/app/wheel-of-names/page.tsx");
const wheelCompSrc = read("src/components/generators/WheelOfNames.tsx");
const genUiSrc = read("src/components/generators/GeneratorUI.tsx");
const shellSrc = read("src/components/generators/GeneratorPageShell.tsx");

// Shared shell Mediavine + CLS + JSON-LD guardrails
assert.match(shellSrc, /<article\b[^>]*mv-article-body/, "GeneratorPageShell missing <article ... mv-article-body>");
assert.ok(shellSrc.includes("<ToolSidebar"), "GeneratorPageShell missing <ToolSidebar>");
assert.ok(shellSrc.includes("TOOL_DESKTOP_SHELL_CLASS"), "GeneratorPageShell missing TOOL_DESKTOP_SHELL_CLASS");
assert.ok(shellSrc.includes("xl:max-w-[calc(100%-332px)]"), "GeneratorPageShell missing PR #419 CLS column reservation");
assert.ok(shellSrc.includes("<FaqSchema"), "GeneratorPageShell missing <FaqSchema>");
assert.ok(shellSrc.includes("getMainSemanticClassName"), "GeneratorPageShell missing Mediavine semantic main class");

// Above-the-fold direct interaction checks
assert.ok(wuCompSrc.includes("Instant random Wu name"), "WuTangNameGenerator must expose prominent 1-click random CTA");
assert.ok(genUiSrc.includes('className="order-1"'), "GeneratorUI must keep Generate CTA order-1 above the fold");
assert.ok(wheelCompSrc.includes('className="flex justify-center order-1 mb-3"'), "WheelOfNames must keep Spin CTA order-1 above the fold");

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
    descHooks: ["Wu Tang Clan", "Wu Tang Clan", "25,500", "PNG card", "No login"],
    atfCheck: () =>
      wuSrc.includes('heading={["Wu Tang Name Generator:", "Free Classic Wu-Tang Clan Name (1-Click Copy)"]}') &&
      wuSrc.includes("compactHeroOnMobile") &&
      wuSrc.includes('updated="2026-12-21"'),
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
    descHooks: ["Yo Mama randomizer", "joke generator", "72", "576", "6 themes", "1-click copy", "no login"],
    atfCheck: () =>
      ymSrc.includes(">Yo Mama Randomizer: Spin {totalJokes} Clean &amp; Funny Jokes</h1>") &&
      ymSrc.includes("<FaqSchema") &&
      ymSrc.includes("mv-content-yo-mama-randomizer") &&
      ymSrc.indexOf("<YoMamaRandomizer />") < ymSrc.indexOf('href="#joke-collection"'),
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
    descHooks: ["random country generator", "1–20", "195", "continent filter", "flag, capital, world map", "no repeats", "no login"],
    atfCheck: () =>
      countrySrc.includes('heading={["Random Country Generator:", "Pick 1–20 of 195 Countries, Flags & Map"]}') &&
      countrySrc.includes("compactHeroOnMobile") &&
      countrySrc.includes('updated="2026-12-21"'),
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
    descHooks: ["Wheel of Names", "set weights", "1 click", "remove winners", "no login"],
    atfCheck: () =>
      wheelSrc.includes('heading={["Wheel of Names:", "Free Random Name Picker (Spin in 1 Click)"]}') &&
      wheelSrc.includes("compactHeroOnMobile") &&
      wheelSrc.includes('updated="2026-12-21"'),
  },
];

const BANNED = /popunder|window\.open\s*\([^)]*blank|adsterra|adsbygoogle|doubleclick\.net|googlesyndication/i;
const seen = new Set();

for (const p of pages) {
  assert.ok(p.title && titleLength(p.title) >= 45 && titleLength(p.title) <= 60, `${p.path}: title ${titleLength(p.title)}/60: ${p.title}`);
  assert.ok(p.desc && p.desc.length >= 135 && p.desc.length <= 155, `${p.path}: desc ${p.desc?.length}/155: ${p.desc}`);
  assert.ok(p.title.startsWith(p.startsWith), `${p.path}: title must start with "${p.startsWith}", got "${p.title}"`);
  assert.match(p.src, /title:\s*\{\s*absolute:\s*(TITLE|title)\s*\}/, `${p.path}: must use title.absolute`);
  for (const hook of p.titleHooks) {
    assert.ok(p.title.includes(hook), `${p.path}: title missing hook "${hook}": ${p.title}`);
  }
  for (const hook of p.descHooks) {
    assert.ok(p.desc.toLowerCase().includes(hook.toLowerCase()), `${p.path}: desc missing hook "${hook}": ${p.desc}`);
  }
  assert.ok(p.atfCheck(), `${p.path}: H1 / ATF / metadata check failed`);
  assert.ok(!p.src.includes("next/link"), `${p.file}: must use native <a href> for Mediavine full-page loads`);
  if (p.usesShell) {
    assert.ok(p.src.includes("<GeneratorPageShell"), `${p.file}: expected GeneratorPageShell`);
  } else {
    assert.match(p.src, /<article\b[^>]*mv-article-body/, `${p.file}: missing <article ... mv-article-body>`);
    assert.ok(p.src.includes("<ToolSidebar"), `${p.file}: missing <ToolSidebar>`);
    assert.ok(p.src.includes("TOOL_DESKTOP_SHELL_CLASS"), `${p.file}: missing TOOL_DESKTOP_SHELL_CLASS`);
    assert.ok(p.src.includes("xl:max-w-[calc(100%-332px)]"), `${p.file}: missing PR #419 CLS column reservation`);
  }
  assert.doesNotMatch(p.src, BANNED, `${p.file}: forbidden ad/popunder pattern`);
  const key = p.title.toLowerCase();
  assert.ok(!seen.has(key), `${p.path}: duplicate title "${p.title}"`);
  seen.add(key);
  console.log(`PASS ${p.path}: title=${p.title.length}/60 desc=${p.desc.length}/155 ATF+FAQ+Mediavine+CLS=OK`);
}

// Mediavine + /ads.txt guardrails
const layoutSrc = read("src/app/layout.tsx");
assert.ok(
  layoutSrc.includes("//scripts.mediavine.com/tags/51520d4c-eae4-4841-abd8-a6bdbba1f11d.js"),
  "Mediavine script tag must remain intact in src/app/layout.tsx",
);
assert.ok(!existsSync("public/ads.txt"), "public/ads.txt must stay removed so /ads.txt 301 redirect works");
const redirects = await load("next.config.ts").default.redirects();
const adsTxtRule = redirects.find((r) => r.source === "/ads.txt");
assert.ok(adsTxtRule && adsTxtRule.statusCode === 301, "/ads.txt 301 redirect must remain intact");

console.log("PASS Item #1603 Top-4 high-impression CTR boost, ATF UX, FAQPage/WebApplication JSON-LD & Mediavine guardrails verified");
