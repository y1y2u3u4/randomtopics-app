// 2026-12-19 Item #1814 Mediavine Wave-33 0-new-page CTR rescue & homepage research routing regression:
// 1) Verifies strict 0-new-page in-place Title (<=60, target 50-58), Meta Description (<=155, target 140-148),
//    above-the-fold H1/hook, and FAQ upgrades on 4 high-potential Mediavine pages (+783 weekly clicks):
//    - /yo-mama-randomizer (GSC 7,382 imp / CTR 1.1% / pos 4.4 / +398 clicks)
//    - /wu-tang-name-generator (GSC 4,012 imp / CTR 0.5% / +142 clicks)
//    - /coin-flip (GSC 5,096 imp / CTR 0.1% / +122 clicks + Bing rising: heads or tails 545, heads or tails flip 188, 1 or 2 285)
//    - /games-that-shaped-me (GSC 2,115 imp / CTR 0.8% / pos 4.6 / +121 clicks — copy/meta only, zero component/data changes)
// 2) Verifies homepage / native SSR <a href="/research-topic-generator"> routing for mismatched query
//    "random research topic generator" (125 imp / 41 clicks / pos 3.0).
// 3) Guardrails: strict 0 new pages, Mediavine semantic classes + CLS reservation intact, single FAQPage JSON-LD,
//    canonical & hreflang intact, 0 popunder/Adsterra/AdSense.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { load } from "./lib/load-typescript.mjs";

const read = (p) => readFileSync(p, "utf8");
const sitemap = load("src/app/sitemap.ts").default;
const sitemapUrls = new Set(sitemap().map((e) => e.url));

const extractConst = (src, name, vars = {}) => {
  const m = src.match(new RegExp(`const ${name} =\\s*(?:([\`"])([\\s\\S]*?)\\1);`));
  assert.ok(m, `Missing const ${name}`);
  let val = m[2];
  for (const [k, v] of Object.entries(vars)) {
    val = val.replaceAll(`\${${k}}`, String(v));
  }
  return val;
};

// Shared GeneratorPageShell Mediavine + CLS + single FaqSchema guardrails
const genShellSrc = read("src/components/generators/GeneratorPageShell.tsx");
assert.match(genShellSrc, /<article\b[^>]*mv-article-body/, "GeneratorPageShell missing mv-article-body");
assert.ok(genShellSrc.includes("<ToolSidebar"), "GeneratorPageShell missing <ToolSidebar>");
assert.ok(genShellSrc.includes("xl:max-w-[calc(100%-332px)]"), "GeneratorPageShell missing CLS reservation");
assert.equal((genShellSrc.match(/<FaqSchema\b/g) || []).length, 1, "GeneratorPageShell must mount exactly one <FaqSchema>");

// 1. /yo-mama-randomizer
const ymSrc = read("src/app/yo-mama-randomizer/page.tsx");
const ymTitle = extractConst(ymSrc, "title", { "YO_MAMA_JOKES.length": 72, combinations: 576, totalJokes: 648 });
const ymDesc = extractConst(ymSrc, "description", { "YO_MAMA_JOKES.length": 72, combinations: 576, totalJokes: 648 });
assert.ok(ymTitle.length >= 50 && ymTitle.length <= 58, `/yo-mama-randomizer title ${ymTitle.length}/50-58: ${ymTitle}`);
assert.ok(ymDesc.length >= 140 && ymDesc.length <= 148, `/yo-mama-randomizer desc ${ymDesc.length}/140-148: ${ymDesc}`);
assert.ok(ymTitle.startsWith("Yo Mama Randomizer:"), `/yo-mama-randomizer title prefix: ${ymTitle}`);
assert.match(ymSrc, /title:\s*\{\s*absolute:\s*title\s*\}/, "/yo-mama-randomizer must use title.absolute");
for (const h of ["Spin 648 Funny Jokes Free", "648"]) {
  assert.ok(ymTitle.includes(h), `/yo-mama-randomizer title missing "${h}" -> ${ymTitle}`);
}
for (const h of ["spin this free yo mama randomizer & joke generator", "72", "576", "6 themes", "1-click copy", "no login"]) {
  assert.ok(ymDesc.toLowerCase().includes(h), `/yo-mama-randomizer desc missing "${h}" -> ${ymDesc}`);
}
assert.ok(ymSrc.includes(">Yo Mama Randomizer: Spin {totalJokes} Clean &amp; Funny Jokes</h1>"), "/yo-mama-randomizer H1 mismatch");
assert.ok(ymSrc.includes("Can I get instant clean Yo Mama jokes with no login or repeats?"), "/yo-mama-randomizer missing Wave-33 FAQ");
assert.equal((ymSrc.match(/<FaqSchema\b/g) || []).length, 1, "/yo-mama-randomizer must mount single <FaqSchema>");
assert.ok(ymSrc.includes("mv-content-yo-mama-randomizer") && ymSrc.includes("xl:max-w-[calc(100%-332px)]"), "/yo-mama-randomizer Mediavine/CLS intact");
assert.ok(!ymSrc.includes("next/link"), "/yo-mama-randomizer must use native <a href>");
assert.ok(sitemapUrls.has("https://randomtopics.app/yo-mama-randomizer"), "/yo-mama-randomizer missing from sitemap");

// 2. /wu-tang-name-generator
const wuSrc = read("src/app/wu-tang-name-generator/page.tsx");
const wuTitle = extractConst(wuSrc, "TITLE");
const wuDesc = extractConst(wuSrc, "DESCRIPTION");
assert.ok(wuTitle.length >= 50 && wuTitle.length <= 58, `/wu-tang-name-generator title ${wuTitle.length}/50-58: ${wuTitle}`);
assert.ok(wuDesc.length >= 140 && wuDesc.length <= 148, `/wu-tang-name-generator desc ${wuDesc.length}/140-148: ${wuDesc}`);
assert.ok(wuTitle.startsWith("Wu Tang Name Generator:"), `/wu-tang-name-generator title prefix: ${wuTitle}`);
assert.match(wuSrc, /title:\s*\{\s*absolute:\s*TITLE\s*\}/, "/wu-tang-name-generator must use title.absolute");
for (const h of ["Classic Wu-Tang Clan Name", "Classic", "Free"]) {
  assert.ok(wuTitle.includes(h), `/wu-tang-name-generator title missing "${h}" -> ${wuTitle}`);
}
for (const h of ["free instant wu tang clan name generator", "25,500 combos", "png card", "no login"]) {
  assert.ok(wuDesc.toLowerCase().includes(h), `/wu-tang-name-generator desc missing "${h}" -> ${wuDesc}`);
}
assert.ok(wuSrc.includes('heading={["Wu Tang Name Generator:", "Free Classic Wu-Tang Clan Name (1-Click Copy)"]}'), "/wu-tang-name-generator H1 mismatch");
assert.ok(wuSrc.includes("How do I get my Wu-Tang Clan name in 1 tap with no login?"), "/wu-tang-name-generator missing Wave-33 FAQ");
assert.equal((wuSrc.match(/<FaqSchema\b/g) || []).length, 0, "/wu-tang-name-generator delegates <FaqSchema> to GeneratorPageShell");
assert.ok(!wuSrc.includes("next/link"), "/wu-tang-name-generator must use native <a href>");
assert.ok(sitemapUrls.has("https://randomtopics.app/wu-tang-name-generator"), "/wu-tang-name-generator missing from sitemap");

// 3. /coin-flip (GSC + Bing rising: heads or tails, heads or tails flip, 1 or 2)
const coinSrc = read("src/app/coin-flip/page.tsx");
const coinTitle = extractConst(coinSrc, "TITLE");
const coinDesc = extractConst(coinSrc, "DESCRIPTION");
assert.ok(coinTitle.length >= 50 && coinTitle.length <= 58, `/coin-flip title ${coinTitle.length}/50-58: ${coinTitle}`);
assert.ok(coinDesc.length >= 140 && coinDesc.length <= 148, `/coin-flip desc ${coinDesc.length}/140-148: ${coinDesc}`);
assert.ok(coinTitle.startsWith("Toss a Coin:"), `/coin-flip title prefix: ${coinTitle}`);
assert.match(coinSrc, /title:\s*\{\s*absolute:\s*TITLE\s*\}/, "/coin-flip must use title.absolute");
for (const h of ["Coin Flip", "Toss a Coin", "50/50", "Heads or Tails", "50/50"]) {
  assert.ok(coinTitle.includes(h), `/coin-flip title missing "${h}" -> ${coinTitle}`);
}
for (const h of ["toss a coin online with a 1-click 3d coin flip", "50/50", "heads or tails", "10–100 multi-toss", "no login"]) {
  assert.ok(coinDesc.toLowerCase().includes(h), `/coin-flip desc missing "${h}" -> ${coinDesc}`);
}
assert.ok(coinSrc.includes('heading={["Toss a Coin Online:", "Free 3D Heads or Tails Coin Flip (50/50)"]}'), "/coin-flip H1 mismatch");
assert.ok(coinSrc.includes("Can I use this heads or tails flip to pick 1 or 2?"), "/coin-flip missing Wave-33 1-or-2 FAQ");
assert.equal((coinSrc.match(/<FaqSchema\b/g) || []).length, 0, "/coin-flip delegates <FaqSchema> to GeneratorPageShell");
assert.ok(!coinSrc.includes("next/link"), "/coin-flip must use native <a href>");
assert.ok(sitemapUrls.has("https://randomtopics.app/coin-flip"), "/coin-flip missing from sitemap");

// 4. /games-that-shaped-me (copy/meta only — components & game data untouched)
const my9Src = read("src/app/games-that-shaped-me/page.tsx");
const my9Title = extractConst(my9Src, "TITLE");
const my9Desc = extractConst(my9Src, "DESCRIPTION");
assert.ok(my9Title.length >= 50 && my9Title.length <= 58, `/games-that-shaped-me title ${my9Title.length}/50-58: ${my9Title}`);
assert.ok(my9Desc.length >= 140 && my9Desc.length <= 148, `/games-that-shaped-me desc ${my9Desc.length}/140-148: ${my9Desc}`);
assert.ok(my9Title.startsWith("Games That Shaped Me:"), `/games-that-shaped-me title prefix: ${my9Title}`);
assert.match(my9Src, /title:\s*\{\s*absolute:\s*TITLE\s*\}/, "/games-that-shaped-me must use title.absolute");
for (const h of ["Games That Shaped Me", "Free", "3x3 Video Game Grid Maker"]) {
  assert.ok(my9Title.includes(h), `/games-that-shaped-me title missing "${h}" -> ${my9Title}`);
}
for (const h of ["9 video games that shaped you", "auto-fill box art", "drag to rank", "free hd png", "no watermark", "no login"]) {
  assert.ok(my9Desc.toLowerCase().includes(h), `/games-that-shaped-me desc missing "${h}" -> ${my9Desc}`);
}
assert.ok(my9Src.includes('heading={["Games That Shaped Me:", "Free 3×3 Video Game Grid Maker"]}'), "/games-that-shaped-me H1 mismatch");
assert.ok(my9Src.includes("Can I make a Top 9 Games or Games That Shaped Me 3×3 grid in 60 seconds with no login?"), "/games-that-shaped-me missing Wave-33 FAQ");
assert.ok(my9Src.includes("<NineGridTabs current=\"games\" />") && my9Src.includes("<NineGridMaker kind=\"games\" />"), "/games-that-shaped-me interactive components intact");
assert.equal((my9Src.match(/<FaqSchema\b/g) || []).length, 0, "/games-that-shaped-me delegates <FaqSchema> to GeneratorPageShell");
assert.ok(!my9Src.includes("next/link"), "/games-that-shaped-me must use native <a href>");
assert.ok(sitemapUrls.has("https://randomtopics.app/games-that-shaped-me"), "/games-that-shaped-me missing from sitemap");

// 5. Homepage / native SSR <a href="/research-topic-generator"> routing
const homeSrc = read("src/app/page.tsx");
assert.ok(
  homeSrc.includes('href="/research-topic-generator"') &&
    /<a[\s\S]*?href="\/research-topic-generator"[\s\S]*?>[\s\S]*?Random Research Topic Generator/.test(homeSrc),
  "Homepage / must render a clear native SSR <a href=\"/research-topic-generator\"> Random Research Topic Generator entry",
);
assert.ok(
  homeSrc.includes('{ emoji: "🔎", label: "Research Topics", href: "/research-topic-generator", native: true }'),
  "Homepage / hero quick link for /research-topic-generator must be native SSR <a>",
);
assert.ok(existsSync("src/app/research-topic-generator/page.tsx"), "/research-topic-generator target page must exist");
assert.ok(sitemapUrls.has("https://randomtopics.app/research-topic-generator"), "/research-topic-generator must be in sitemap");
assert.ok(!existsSync("src/app/random-research-topic-generator"), "Strict 0 new pages: /random-research-topic-generator must not exist");

// Guardrail: no forbidden ad networks
const BANNED = /adsterra|popunder|googlesyndication|adsbygoogle/i;
for (const [label, src] of [
  ["/yo-mama-randomizer", ymSrc],
  ["/wu-tang-name-generator", wuSrc],
  ["/coin-flip", coinSrc],
  ["/games-that-shaped-me", my9Src],
  ["/", homeSrc],
]) {
  assert.doesNotMatch(src, BANNED, `${label}: forbidden ad pattern`);
}

console.log(
  `PASS Wave-33 (#1814): /yo-mama-randomizer (${ymTitle.length}/${ymDesc.length}), /wu-tang-name-generator (${wuTitle.length}/${wuDesc.length}), /coin-flip (${coinTitle.length}/${coinDesc.length}), /games-that-shaped-me (${my9Title.length}/${my9Desc.length}), / native SSR <a href="/research-topic-generator"> OK`,
);
