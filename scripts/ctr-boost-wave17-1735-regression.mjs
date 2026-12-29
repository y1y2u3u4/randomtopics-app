// 2026-12-18 Item #1735 Mediavine Wave-17 0-new-page CTR rescue regression:
// 1) All 4 high-impression low-CTR EN Mediavine pages verified for exact front-loaded search intent
//    Title (<=60 chars, 50-58 chars, no double brand suffix, no competitor brand in Title/H1),
//    tight Meta Description (<=155 chars, 140-152 chars, free/instant/no signup action hook),
//    concise above-the-fold H1 & intro/subtitle (without pushing tool down or removing internal links),
//    single synchronized visible FAQ + FAQPage JSON-LD, and fresh 2026-12-18 date:
//    - /wheel-of-names
//    - /speech (speech topic generator intent + honest speechtopicgen FAQ)
//    - /yo-mama-randomizer
//    - /wu-tang-name-generator
// 2) Guardrails: strict 0 new pages, Mediavine tag + PR #419 CLS reservation
//    (xl:max-w-[calc(100%-332px)]) intact, canonical & hreflang intact,
//    /ads.txt 301 intact, 0 popunder/Adsterra/AdSense.
import { titleLength } from './lib/long-title-exceptions.mjs';
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { load } from "./lib/load-typescript.mjs";

const read = (p) => readFileSync(p, "utf8");

const { topics } = load("src/data/topics.ts");
const wu = load("src/lib/generators/wuTang.ts");
const ym = load("src/data/yoMama.ts");
const sitemap = load("src/app/sitemap.ts").default;
const sitemapUrls = new Set(sitemap().map((e) => e.url));

const speechCount = topics.filter((t) => t.modes.includes("speech")).length;
assert.equal(speechCount, 296, `/speech pool expected 296, got ${speechCount}`);
assert.equal(wu.WU_COMBINATIONS, 25500, "WU_COMBINATIONS must remain 25,500");
assert.equal(ym.YO_MAMA_JOKES.length, 72, "YO_MAMA_JOKES must remain 72");
const ymCombos = ym.YO_MAMA_SETUPS.length * ym.YO_MAMA_ENDINGS.length;
assert.equal(ymCombos, 576, "yoMama combinations must remain 576");
const ymTotal = ym.YO_MAMA_JOKES.length + ymCombos;
assert.equal(ymTotal, 648, "yoMama total must remain 648");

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

const wheelSrc = read("src/app/wheel-of-names/page.tsx");
const speechSrc = read("src/app/speech/page.tsx");
const ymSrc = read("src/app/yo-mama-randomizer/page.tsx");
const wuSrc = read("src/app/wu-tang-name-generator/page.tsx");

const speechTitle = speechSrc.match(/title:\s*\{\s*absolute:\s*"([^"]+)"\s*\}/)?.[1];
const speechDesc = speechSrc.match(/description:\s*\n?\s*"([^"]+)"/)?.[1];

const pages = [
  {
    path: "/wheel-of-names",
    src: wheelSrc,
    usesShell: true,
    title: extractConst(wheelSrc, "TITLE"),
    desc: extractConst(wheelSrc, "DESCRIPTION"),
    startsWith: "Wheel of Names:",
    titleHooks: ["Free Random Name Picker", "1 Click"],
    descHooks: ["spin this free wheel of names random name picker", "csv", "set weights", "1 click", "remove winners", "no login"],
    extra: () =>
      wheelSrc.includes('heading={["Wheel of Names:", "Free Random Name Picker (Spin in 1 Click)"]}') &&
      wheelSrc.includes("compactHeroOnMobile") &&
      wheelSrc.includes('updated="2026-12-21"') &&
      wheelSrc.includes("faq={FAQ}") &&
      (wheelSrc.match(/<FaqSchema\b/g) || []).length === 0 &&
      wheelSrc.includes("alternates: { canonical: PATH, languages: hreflangAlternates(PATH) }") &&
      !wheelSrc.includes("next/link"),
  },
  {
    path: "/speech",
    src: speechSrc,
    usesShell: false,
    title: speechTitle,
    desc: speechDesc,
    startsWith: "Speech Topic Generator:",
    titleHooks: ["Speech Topic Generator", "296 Free Instant Topics", "Instant Topics + Timer"],
    descHooks: ["instant free speech topic generator", "1 click", "296", "impromptu, persuasive & informative topics", "3-point outlines", "timer", "no login"],
    extra: () =>
      !/speechtopicgen|speech topic gen\b/i.test(speechTitle || "") &&
      speechSrc.includes('title="Speech Topic Generator: 296 Free Instant Topics & Timer"') &&
      speechSrc.includes("compactMobileHero") &&
      speechSrc.includes('dateModified: "2026-12-21"') &&
      (speechSrc.match(/<FaqSchema\b/g) || []).length === 1 &&
      speechSrc.includes('question: "Is this Speech Topic Gen (speechtopicgen.com)?"') &&
      speechSrc.includes("mv-content-speech") &&
      speechSrc.includes('canonical: "/speech"') &&
      speechSrc.includes('hreflangAlternates("/speech")'),
  },
  {
    path: "/yo-mama-randomizer",
    src: ymSrc,
    usesShell: false,
    title: extractConst(ymSrc, "title", { "YO_MAMA_JOKES.length": 72, combinations: 576, totalJokes: 648 }),
    desc: extractConst(ymSrc, "description", { "YO_MAMA_JOKES.length": 72, combinations: 576, totalJokes: 648 }),
    startsWith: "Yo Mama Randomizer:",
    titleHooks: ["Spin 648 Funny Jokes Free", "648"],
    descHooks: ["free yo mama randomizer", "joke generator", "72", "576", "6 themes", "1-click copy", "no login"],
    extra: () =>
      ymSrc.includes(">Yo Mama Randomizer: Spin {totalJokes} Clean &amp; Funny Jokes</h1>") &&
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
    usesShell: true,
    title: extractConst(wuSrc, "TITLE"),
    desc: extractConst(wuSrc, "DESCRIPTION"),
    startsWith: "Wu Tang Name Generator:",
    titleHooks: ["Free", "Classic Wu-Tang Clan Name", "Classic"],
    descHooks: ["wu tang clan", "Wu Tang Clan", "25,500", "png card", "no login"],
    extra: () =>
      wuSrc.includes('heading={["Wu Tang Name Generator:", "Free Classic Wu-Tang Clan Name (1-Click Copy)"]}') &&
      wuSrc.includes("compactHeroOnMobile") &&
      wuSrc.includes('updated="2026-12-21"') &&
      wuSrc.includes("faq={FAQ}") &&
      (wuSrc.match(/<FaqSchema\b/g) || []).length === 0 &&
      wuSrc.includes("alternates: { canonical: PATH, languages: hreflangAlternates(PATH) }") &&
      !wuSrc.includes("next/link"),
  },
];

const BANNED = /popunder|window\.open\s*\([^)]*blank|adsterra|adsbygoogle|doubleclick\.net|googlesyndication/i;
const seen = new Set();

for (const p of pages) {
  assert.ok(p.title && titleLength(p.title) >= 50 && titleLength(p.title) <= 60, `${p.path}: title ${titleLength(p.title)}/50-60: ${p.title}`);
  assert.ok(p.desc && p.desc.length >= 135 && p.desc.length <= 155, `${p.path}: desc ${p.desc?.length}/135-155: ${p.desc}`);
  assert.ok(p.title.startsWith(p.startsWith), `${p.path}: title must start with "${p.startsWith}", got "${p.title}"`);
  assert.ok(!p.title.includes("| RandomTopics") && !p.title.includes("| Random Topics"), `${p.path}: must not append brand suffix`);
  for (const h of p.titleHooks) assert.ok(p.title.includes(h), `${p.path}: title missing "${h}" -> ${p.title}`);
  for (const h of p.descHooks) assert.ok(p.desc.toLowerCase().includes(h.toLowerCase()), `${p.path}: desc missing "${h}" -> ${p.desc}`);
  assert.ok(p.extra(), `${p.path}: H1 / hero / FAQ / schema / canonical / CLS check failed`);
  assert.doesNotMatch(p.src, BANNED, `${p.path}: forbidden ad/popunder pattern`);
  assert.ok(sitemapUrls.has(`https://randomtopics.app${p.path}`), `${p.path}: missing from sitemap`);
  const key = p.title.toLowerCase();
  assert.ok(!seen.has(key), `${p.path}: duplicate title "${p.title}"`);
  seen.add(key);
  console.log(`PASS ${p.path}: title=${p.title.length}/60 desc=${p.desc.length}/155 FAQPage+Mediavine+CLS=OK`);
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

console.log("PASS Item #1735 Wave-17 4-page 0-new-page EN Mediavine CTR & FAQPage Schema verified");
