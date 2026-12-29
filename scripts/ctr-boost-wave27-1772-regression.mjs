// 2026-12-19 Item #1772 Mediavine Wave-27 0-new-page CTR rescue regression:
// 1) Top-4 highest weekly click potential EN Mediavine pages (+1,111.0 weekly click potential
//    across 28,319 impressions, all untouched in Wave-20~26) verified for exact front-loaded
//    search intent Title (50-58 chars, <=60, no brand suffix, no competitor brand in Title/H1),
//    tight Meta Description (140-148 chars, <=155), concise above-the-fold H1 & instant-play hook,
//    single synchronized visible FAQ + FAQPage JSON-LD, enriched native <a> cross-links, and
//    fresh 2026-12-19 date:
//    - /yo-mama-randomizer (7,053 impr / 84 clicks / 1.2% CTR / +374.4 potential)
//    - /wu-tang-name-generator (9,366 impr / 36 clicks / 0.4% CTR / +338.6 potential)
//    - /wheel-of-names (7,884 impr / 54 clicks / 0.7% CTR / +261.4 potential)
//    - /random-country-generator (4,016 impr / 24 clicks / 0.6% CTR / +136.6 potential)
// 2) Guardrails: strict 0 new pages, Mediavine tag + PR #419 CLS reservation
//    (xl:max-w-[calc(100%-332px)]) intact, canonical & hreflang intact,
//    /ads.txt 301 intact, 0 popunder/Adsterra/AdSense, 0 YMYL content.
import { titleLength } from './lib/long-title-exceptions.mjs';
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { load } from "./lib/load-typescript.mjs";

const read = (p) => readFileSync(p, "utf8");

const ym = load("src/data/yoMama.ts");
const wu = load("src/lib/generators/wuTang.ts");
const geo = load("src/data/geo/countries.ts");
const sitemap = load("src/app/sitemap.ts").default;
const sitemapUrls = new Set(sitemap().map((e) => e.url));

assert.equal(ym.YO_MAMA_JOKES.length, 72, "YO_MAMA_JOKES must remain 72");
const ymCombos = ym.YO_MAMA_SETUPS.length * ym.YO_MAMA_ENDINGS.length;
assert.equal(ymCombos, 576, "yoMama combinations must remain 576");
const ymTotal = ym.YO_MAMA_JOKES.length + ymCombos;
assert.equal(ymTotal, 648, "yoMama total must remain 648");
assert.equal(wu.WU_COMBINATIONS, 25500, "WU_COMBINATIONS must remain 25,500");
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

// Shared GeneratorPageShell Mediavine + CLS + single FAQPage guardrails
const shellSrc = read("src/components/generators/GeneratorPageShell.tsx");
assert.match(shellSrc, /<article\b[^>]*mv-article-body/, "GeneratorPageShell missing <article ... mv-article-body>");
assert.ok(shellSrc.includes("<ToolSidebar"), "GeneratorPageShell missing <ToolSidebar>");
assert.ok(shellSrc.includes("TOOL_DESKTOP_SHELL_CLASS"), "GeneratorPageShell missing TOOL_DESKTOP_SHELL_CLASS");
assert.ok(shellSrc.includes("xl:max-w-[calc(100%-332px)]"), "GeneratorPageShell missing PR #419 CLS column reservation");
assert.ok(shellSrc.includes("getMainSemanticClassName"), "GeneratorPageShell missing Mediavine semantic main class");
assert.equal((shellSrc.match(/<FaqSchema\b/g) || []).length, 1, "GeneratorPageShell must mount exactly one <FaqSchema>");

const ymSrc = read("src/app/yo-mama-randomizer/page.tsx");
const wuSrc = read("src/app/wu-tang-name-generator/page.tsx");
const wheelSrc = read("src/app/wheel-of-names/page.tsx");
const countrySrc = read("src/app/random-country-generator/page.tsx");

const pages = [
  {
    path: "/yo-mama-randomizer",
    src: ymSrc,
    title: extractConst(ymSrc, "title", { "YO_MAMA_JOKES.length": 72, combinations: 576, totalJokes: 648 }),
    desc: extractConst(ymSrc, "description", { "YO_MAMA_JOKES.length": 72, combinations: 576, totalJokes: 648 }),
    startsWith: "Yo Mama Randomizer:",
    titleHooks: ["Spin 648 Funny Jokes Free", "648"],
    descHooks: ["spin this free yo mama randomizer & joke generator", "72", "576", "6 themes", "1-click copy", "no login"],
    relatedHrefs: ["/funny", "/funny-question-of-the-day", "/roast-me-in-one-sentence", "/would-you-rather", "/this-or-that", "/wheel-of-names", "/wu-tang-name-generator", "/truth-or-dare"],
    extra: () =>
      ymSrc.includes(">Yo Mama Randomizer: Spin {totalJokes} Clean &amp; Funny Jokes</h1>") &&
      ymSrc.includes("How do I generate a random yo mama joke or remix in 1 tap?") &&
      ymSrc.includes('dateTime="2026-12-21"') &&
      ymSrc.includes('dateModified: "2026-12-21"') &&
      (ymSrc.match(/<FaqSchema\b/g) || []).length === 1 &&
      ymSrc.includes("mv-content-yo-mama-randomizer") &&
      ymSrc.includes("<ToolSidebar") &&
      ymSrc.includes("xl:max-w-[calc(100%-332px)]") &&
      ymSrc.includes("alternates: { canonical: path, languages: hreflangAlternates(path) }") &&
      !ymSrc.includes("next/link"),
  },
  {
    path: "/wu-tang-name-generator",
    src: wuSrc,
    title: extractConst(wuSrc, "TITLE"),
    desc: extractConst(wuSrc, "DESCRIPTION"),
    startsWith: "Wu Tang Name Generator:",
    titleHooks: ["Free", "Classic Wu-Tang Clan Name", "Classic"],
    descHooks: ["free instant wu tang clan name generator", "25,500 combos", "png card", "no login"],
    relatedHrefs: ["/character-name-generator", "/nickname-generator", "/username-generator", "/random-name-generator", "/superhero-name-generator", "/japanese-name-generator", "/viking-name-generator", "/wheel-of-names", "/yo-mama-randomizer", "/games-that-shaped-me"],
    extra: () =>
      wuSrc.includes('heading={["Wu Tang Name Generator:", "Free Classic Wu-Tang Clan Name (1-Click Copy)"]}') &&
      wuSrc.includes("Can I generate Wu-Tang Clan names for friends, groups, or playlists?") &&
      wuSrc.includes("compactHeroOnMobile") &&
      wuSrc.includes('updated="2026-12-21"') &&
      wuSrc.includes("faq={FAQ}") &&
      (wuSrc.match(/<FaqSchema\b/g) || []).length === 0 &&
      wuSrc.includes("alternates: { canonical: PATH, languages: hreflangAlternates(PATH) }") &&
      !wuSrc.includes("next/link"),
  },
  {
    path: "/wheel-of-names",
    src: wheelSrc,
    title: extractConst(wheelSrc, "TITLE"),
    desc: extractConst(wheelSrc, "DESCRIPTION"),
    startsWith: "Wheel of Names:",
    titleHooks: ["Free Random Name Picker", "1 Click"],
    descHooks: ["spin this free wheel of names random name picker", "200 names", "csv", "set weights", "1 click", "remove winners", "no login"],
    relatedHrefs: ["/instagram-giveaway-picker", "/secret-santa-generator", "/random-name-picker", "/spin-the-wheel", "/raffle-wheel", "/random-team-generator", "/decision-maker", "/heads-or-tails", "/random-date-generator", "/random-country-generator", "/yes-or-no-wheel"],
    extra: () =>
      wheelSrc.includes('heading={["Wheel of Names:", "Free Random Name Picker (Spin in 1 Click)"]}') &&
      wheelSrc.includes("How do I pick multiple random winners on Wheel of Names?") &&
      wheelSrc.includes("compactHeroOnMobile") &&
      wheelSrc.includes('updated="2026-12-21"') &&
      wheelSrc.includes("faq={FAQ}") &&
      (wheelSrc.match(/<FaqSchema\b/g) || []).length === 0 &&
      wheelSrc.includes("alternates: { canonical: PATH, languages: hreflangAlternates(PATH) }") &&
      !wheelSrc.includes("next/link"),
  },
  {
    path: "/random-country-generator",
    src: countrySrc,
    title: extractConst(countrySrc, "TITLE"),
    desc: extractConst(countrySrc, "DESCRIPTION"),
    startsWith: "Random Country Generator:",
    titleHooks: ["Pick 1–20 of 195 Flags", "195 Flags (Free)"],
    descHooks: ["195 un countries", "1 click", "continent filter", "flag, capital, world map", "no repeats", "no login"],
    relatedHrefs: ["/random-city-generator", "/random-state-generator", "/random-date-generator", "/wheel-of-names", "/spin-the-wheel", "/question-of-the-day", "/scattergories-list-generator", "/country-name-generator", "/random-food-generator", "/speech"],
    extra: () =>
      countrySrc.includes('heading={["Random Country Generator:", "Pick 1–20 of 195 Countries, Flags & Map"]}') &&
      countrySrc.includes("Can I pick a random country from Europe, Asia, or Africa only?") &&
      countrySrc.includes("compactHeroOnMobile") &&
      countrySrc.includes('updated="2026-12-21"') &&
      countrySrc.includes("faq={FAQ}") &&
      (countrySrc.match(/<FaqSchema\b/g) || []).length === 0 &&
      countrySrc.includes("alternates: { canonical: PATH, languages: hreflangAlternates(PATH) }") &&
      !countrySrc.includes("next/link"),
  },
];

const BANNED_AD = /popunder|window\.open\s*\([^)]*blank|adsterra|adsbygoogle|doubleclick\.net|googlesyndication/i;
const BANNED_YMYL = /\b(medical advice|diagnose|prescription|tax advice|legal advice|investment advice)\b/i;
const seen = new Set();

for (const p of pages) {
  assert.ok(p.title && titleLength(p.title) >= 50 && titleLength(p.title) <= 58, `${p.path}: title ${titleLength(p.title)}/50-58: ${p.title}`);
  assert.ok(p.desc && p.desc.length >= 140 && p.desc.length <= 148, `${p.path}: desc ${p.desc?.length}/140-148: ${p.desc}`);
  assert.ok(p.title.startsWith(p.startsWith), `${p.path}: title must start with "${p.startsWith}", got "${p.title}"`);
  assert.ok(!p.title.includes("| RandomTopics") && !p.title.includes("| Random Topics"), `${p.path}: must not append brand suffix`);
  for (const h of p.titleHooks) assert.ok(p.title.includes(h), `${p.path}: title missing "${h}" -> ${p.title}`);
  for (const h of p.descHooks) assert.ok(p.desc.toLowerCase().includes(h.toLowerCase()), `${p.path}: desc missing "${h}" -> ${p.desc}`);
  for (const href of p.relatedHrefs) {
    assert.ok(p.src.includes(`href: "${href}"`), `${p.path}: missing cross-link "${href}"`);
    assert.ok(sitemapUrls.has(`https://randomtopics.app${href}`), `${p.path}: cross-link "${href}" missing from sitemap`);
  }
  assert.ok(p.extra(), `${p.path}: H1 / hero / FAQ / schema / canonical / CLS check failed`);
  assert.doesNotMatch(p.src, BANNED_AD, `${p.path}: forbidden ad/popunder pattern`);
  assert.doesNotMatch(p.src, BANNED_YMYL, `${p.path}: forbidden YMYL pattern`);
  assert.ok(sitemapUrls.has(`https://randomtopics.app${p.path}`), `${p.path}: missing from sitemap`);
  const key = p.title.toLowerCase();
  assert.ok(!seen.has(key), `${p.path}: duplicate title "${p.title}"`);
  seen.add(key);
  console.log(`PASS ${p.path}: title=${p.title.length}/58 desc=${p.desc.length}/148 links=${p.relatedHrefs.length} FAQPage+Mediavine+CLS=OK`);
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

console.log("PASS Item #1772 Wave-27 4-page 0-new-page EN Mediavine CTR rescue & guardrails verified");
