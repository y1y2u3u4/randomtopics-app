// 2026-12-17 Item #1644 Mediavine Wave-8 EN 0-new-page CTR rescue regression:
// 1) All 4 high-impression low-CTR US high-RPM pages verified for exact front-loaded main query
//    + variants, tight absolute Title (50-58 chars, no double suffix, Free Instant / 1-Click / No Signup),
//    tight Meta Description (135-155 chars, <=148), aligned H1 & concise above-the-fold intro
//    (without pushing primary interactive tool down), synchronized visible FAQ + FAQPage JSON-LD,
//    and fresh modified date (2026-12-17):
//    - /yo-mama-randomizer
//    - /wu-tang-name-generator
//    - /random-country-generator
//    - /coin-flip
// 2) Guardrails: 0 new pages/routes, Mediavine tag + 3-piece + PR #419 CLS reservation
//    (xl:max-w-[calc(100%-332px)]) intact, 100% native <a href>, canonical & hreflang intact,
//    /ads.txt 301 intact, 0 popunder/Adsterra.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { load } from "./lib/load-typescript.mjs";

const read = (p) => readFileSync(p, "utf8");

const wu = load("src/lib/generators/wuTang.ts");
const ym = load("src/data/yoMama.ts");
const geo = load("src/data/geo/countries.ts");

assert.equal(wu.WU_COMBINATIONS, 25500, "WU_COMBINATIONS must remain 25,500");
assert.equal(ym.YO_MAMA_JOKES.length, 72, "YO_MAMA_JOKES must remain 72");
const ymCombos = ym.YO_MAMA_SETUPS.length * ym.YO_MAMA_ENDINGS.length;
assert.equal(ymCombos, 576, "yoMama combinations must remain 576");
const ymTotal = ym.YO_MAMA_JOKES.length + ymCombos;
assert.equal(ymTotal, 648, "yoMama total must remain 648");
assert.equal(geo.COUNTRIES.length, 195, "COUNTRIES must remain 195");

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

const ymSrc = read("src/app/yo-mama-randomizer/page.tsx");
const wuSrc = read("src/app/wu-tang-name-generator/page.tsx");
const countrySrc = read("src/app/random-country-generator/page.tsx");
const coinSrc = read("src/app/coin-flip/page.tsx");
const shellSrc = read("src/components/generators/GeneratorPageShell.tsx");

// Shared GeneratorPageShell Mediavine + CLS + FaqSchema guardrails
assert.match(shellSrc, /<article\b[^>]*mv-article-body/, "GeneratorPageShell missing <article ... mv-article-body>");
assert.ok(shellSrc.includes("<ToolSidebar"), "GeneratorPageShell missing <ToolSidebar>");
assert.ok(shellSrc.includes("TOOL_DESKTOP_SHELL_CLASS"), "GeneratorPageShell missing TOOL_DESKTOP_SHELL_CLASS");
assert.ok(shellSrc.includes("xl:max-w-[calc(100%-332px)]"), "GeneratorPageShell missing PR #419 CLS column reservation");
assert.ok(shellSrc.includes("<FaqSchema items={faq} />"), "GeneratorPageShell missing <FaqSchema items={faq} />");
assert.ok(shellSrc.includes("getMainSemanticClassName"), "GeneratorPageShell missing Mediavine semantic main class");

const pages = [
  {
    path: "/yo-mama-randomizer",
    file: "src/app/yo-mama-randomizer/page.tsx",
    src: ymSrc,
    usesShell: false,
    title: extractConst(ymSrc, "title", { "YO_MAMA_JOKES.length": 72, combinations: 576, totalJokes: 648 }),
    desc: extractConst(ymSrc, "description", { "YO_MAMA_JOKES.length": 72, combinations: 576, totalJokes: 648 }),
    startsWith: "Yo Mama Randomizer:",
    titleHooks: ["Free Instant", "Joke Generator", "648"],
    descHooks: ["1-click", "free instant", "yo mama randomizer", "joke generator", "72", "576", "6 themes", "instant copy", "no signup"],
    extraCheck: () =>
      ymSrc.includes(">Yo Mama Randomizer: Free Joke Generator</h1>") &&
      ymSrc.includes("<FaqSchema") &&
      ymSrc.includes("Can I filter yo mama jokes by theme and copy them with no signup?") &&
      ymSrc.includes('dateTime="2026-12-17"') &&
      ymSrc.includes('dateModified: "2026-12-17"') &&
      ymSrc.includes("alternates: { canonical: path, languages: hreflangAlternates(path) }") &&
      ymSrc.indexOf("<YoMamaRandomizer />") < ymSrc.indexOf('href="#joke-collection"'),
  },
  {
    path: "/wu-tang-name-generator",
    file: "src/app/wu-tang-name-generator/page.tsx",
    src: wuSrc,
    usesShell: true,
    title: extractConst(wuSrc, "TITLE"),
    desc: extractConst(wuSrc, "DESCRIPTION"),
    startsWith: "Wu-Tang Name Generator:",
    titleHooks: ["Free", "1-Click", "Clan Name", "No Signup"],
    descHooks: ["free instant", "wu-tang clan", "wutang name generator", "1-click", "25,500", "png card", "no signup"],
    extraCheck: () =>
      wuSrc.includes('heading={["Wu-Tang Name Generator:", "Free Clan Name Maker"]}') &&
      wuSrc.includes("compactHeroOnMobile") &&
      wuSrc.includes("Is this Wu-Tang name generator free with no signup?") &&
      wuSrc.includes('updated="2026-12-17"') &&
      wuSrc.includes("alternates: { canonical: PATH, languages: hreflangAlternates(PATH) }"),
  },
  {
    path: "/random-country-generator",
    file: "src/app/random-country-generator/page.tsx",
    src: countrySrc,
    usesShell: true,
    title: extractConst(countrySrc, "TITLE"),
    desc: extractConst(countrySrc, "DESCRIPTION"),
    startsWith: "Random Country Generator:",
    titleHooks: ["195 Flags & Map", "Free", "1-Click"],
    descHooks: ["free instant", "random country generator", "1-click", "1–20", "195", "flag, capital, world map & continent filter", "no repeats", "no signup"],
    extraCheck: () =>
      countrySrc.includes('heading={["Random Country Generator:", "195 Flags & Map"]}') &&
      countrySrc.includes("compactHeroOnMobile") &&
      countrySrc.includes("Is this random country generator free with no signup?") &&
      countrySrc.includes('updated="2026-12-17"') &&
      countrySrc.includes("alternates: { canonical: PATH, languages: hreflangAlternates(PATH) }"),
  },
  {
    path: "/coin-flip",
    file: "src/app/coin-flip/page.tsx",
    src: coinSrc,
    usesShell: true,
    title: extractConst(coinSrc, "TITLE"),
    desc: extractConst(coinSrc, "DESCRIPTION"),
    startsWith: "Flip a Coin / Toss a Coin",
    titleHooks: ["Flip a Coin", "Toss a Coin", "Heads or Tails", "Fair 50/50"],
    descHooks: ["flip a coin", "toss a coin", "instant fair 50/50", "heads or tails flip", "heads and tails", "spacebar", "best of 3/5/7", "multi-toss", "no signup"],
    extraCheck: () =>
      coinSrc.includes('heading={["Flip a Coin / Toss a Coin:", "Instant Heads or Tails (Fair 50/50)"]}') &&
      coinSrc.includes("compactHeroOnMobile") &&
      coinSrc.includes("Can I flip a coin or toss heads and tails instantly with no signup?") &&
      coinSrc.includes('const UPDATED = "2026-12-17"') &&
      coinSrc.includes("alternates: { canonical: PATH, languages: hreflangAlternates(PATH) }"),
  },
];

const BANNED = /popunder|window\.open\s*\([^)]*blank|adsterra|adsbygoogle|doubleclick\.net|googlesyndication/i;
const seen = new Set();

for (const p of pages) {
  assert.ok(p.title && p.title.length >= 50 && p.title.length <= 58, `${p.path}: title ${p.title?.length}/50-58: ${p.title}`);
  assert.ok(p.desc && p.desc.length >= 135 && p.desc.length <= 148, `${p.path}: desc ${p.desc?.length}/135-148: ${p.desc}`);
  assert.ok(p.title.startsWith(p.startsWith), `${p.path}: title must start with "${p.startsWith}", got "${p.title}"`);
  assert.ok(!p.title.includes("| RandomTopics") && !p.title.includes("| Random Topics"), `${p.path}: must not append brand suffix`);
  assert.match(p.src, /title:\s*\{\s*absolute:\s*(TITLE|title)\s*\}/, `${p.path}: must use title.absolute`);
  for (const h of p.titleHooks) assert.ok(p.title.includes(h), `${p.path}: title missing "${h}" -> ${p.title}`);
  for (const h of p.descHooks) assert.ok(p.desc.toLowerCase().includes(h.toLowerCase()), `${p.path}: desc missing "${h}" -> ${p.desc}`);
  assert.ok(p.extraCheck(), `${p.path}: H1 / hero / FAQ / schema / canonical check failed`);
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
  console.log(`PASS ${p.path}: title=${p.title.length}/58 desc=${p.desc.length}/148 FAQPage+Mediavine+CLS=OK`);
}

// Mediavine + ads.txt guardrails
const layoutSrc = read("src/app/layout.tsx");
assert.ok(
  layoutSrc.includes("//scripts.mediavine.com/tags/51520d4c-eae4-4841-abd8-a6bdbba1f11d.js"),
  "Mediavine script tag must remain intact in src/app/layout.tsx",
);
assert.ok(!/adsterra|popunder/i.test(layoutSrc), "No Adsterra/Popunder allowed in layout.tsx");
assert.ok(!existsSync("public/ads.txt"), "public/ads.txt must stay absent so /ads.txt 301 redirect works");
const redirects = await load("next.config.ts").default.redirects();
const adsTxtRule = redirects.find((r) => r.source === "/ads.txt");
assert.ok(adsTxtRule && adsTxtRule.statusCode === 301, "/ads.txt 301 redirect must remain intact");

console.log("PASS Item #1644 Wave-8 EN 4-page 0-new-page CTR rescue & Mediavine guardrails verified");
