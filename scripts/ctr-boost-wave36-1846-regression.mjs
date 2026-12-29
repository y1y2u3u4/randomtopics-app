// 2026-12-19 Item #1846 Mediavine Wave-36 0-new-page CTR rescue regression:
// 1) Verifies strict 0-new-page in-place Title (50-58 chars <=60, absolute, no brand suffix),
//    Meta Description (140-148 chars <=155), H1 & above-the-fold direct-answer hook upgrades
//    on 5 high-impression low-CTR / surging pages uncovered in Wave-34/35:
//    - /coin-flip (GSC "toss a coin" 5,096 imp 0.1% CTR +122 + Bing "heads or tails" 820 imp)
//    - /games-that-shaped-me (GSC "Games That Shaped Me" 2,115 imp 0.8% CTR pos 4.6 +121)
//    - /speech (GSC "speechtopicgen" 8,970 imp 7.1x + "speech topic gen/generator" 3,481 imp +95)
//    - /random-object-generator (GSC "random thing generator" 489 imp NEW pos 7.7)
//    - /woman-name-generator (GSC "random girl name generator" 460 imp NEW pos 7.1)
// 2) Guardrails: strict 0 new pages, Mediavine tag + PR #419 CLS reservation
//    (xl:max-w-[calc(100%-332px)]) intact, single FAQPage JSON-LD, native <a href>,
//    canonical & hreflang intact, /ads.txt 301 intact, 0 popunder/Adsterra/AdSense/YMYL.
import { titleLength } from './lib/long-title-exceptions.mjs';
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { load } from "./lib/load-typescript.mjs";

const read = (p) => readFileSync(p, "utf8");
const sitemap = load("src/app/sitemap.ts").default;
const sitemapUrls = new Set(sitemap().map((e) => e.url));
const { topics } = load("src/data/topics.ts");
const { pickerItems } = load("src/data/randomPickers.ts");
const { WOMAN_NAMES, WOMAN_ORIGINS } = load("src/lib/generators/womanNames.ts");

assert.equal(topics.filter((t) => t.modes.includes("speech")).length, 296, "/speech pool must remain 296");
assert.equal(pickerItems("object").length, 72, "/random-object-generator pool must remain 72");
assert.equal(WOMAN_NAMES.length, 237, "WOMAN_NAMES must remain 237");
assert.equal(WOMAN_ORIGINS.length, 15, "WOMAN_ORIGINS must remain 15");

const extractConst = (src, name) => {
  const m = src.match(new RegExp(`const ${name} =\\s*(?:"([^"]+)"|\\n\\s*"([^"]+)");`, "s"));
  assert.ok(m, `Missing const ${name}`);
  return m[1] ?? m[2];
};

// Shared shell Mediavine + CLS + single FaqSchema guardrails
for (const [label, file] of [
  ["GeneratorPageShell", "src/components/generators/GeneratorPageShell.tsx"],
  ["RandomPickerPage", "src/components/RandomPickerPage.tsx"],
]) {
  const s = read(file);
  assert.match(s, /<article\b[^>]*mv-article-body/, `${label} missing mv-article-body`);
  assert.ok(s.includes("<ToolSidebar"), `${label} missing <ToolSidebar>`);
  assert.ok(s.includes("xl:max-w-[calc(100%-332px)]"), `${label} missing CLS reservation`);
  assert.equal((s.match(/<FaqSchema\b/g) || []).length, 1, `${label} must mount single <FaqSchema>`);
}

// 1. /coin-flip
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
for (const h of ["coin flip", "toss a coin", "1-click", "50/50", "3d", "heads or tails", "spacebar", "best of 3/5/7", "10–100 multi-toss", "no login"]) {
  assert.ok(coinDesc.toLowerCase().includes(h), `/coin-flip desc missing "${h}" -> ${coinDesc}`);
}
assert.ok(coinSrc.includes('heading={["Toss a Coin Online:", "Free 3D Heads or Tails Coin Flip (50/50)"]}'), "/coin-flip H1 mismatch");
assert.ok(coinSrc.includes("Click the 3D coin or press Spacebar to toss a coin right now for an exact 50/50 heads or tails result"), "/coin-flip ATF hook mismatch");
assert.ok(coinSrc.includes("compactHeroOnMobile"), "/coin-flip compactHeroOnMobile intact");
assert.equal((coinSrc.match(/<FaqSchema\b/g) || []).length, 0, "/coin-flip delegates <FaqSchema> to GeneratorPageShell");
assert.ok(!coinSrc.includes("next/link"), "/coin-flip must use native <a href>");
assert.ok(sitemapUrls.has("https://randomtopics.app/coin-flip"), "/coin-flip missing from sitemap");

// 2. /games-that-shaped-me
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
assert.ok(my9Src.includes("Build your Games That Shaped Me grid."), "/games-that-shaped-me ATF hook mismatch");
assert.ok(my9Src.includes("compactHeroOnMobile"), "/games-that-shaped-me compactHeroOnMobile intact");
assert.equal((my9Src.match(/<FaqSchema\b/g) || []).length, 0, "/games-that-shaped-me delegates <FaqSchema> to GeneratorPageShell");
assert.ok(!my9Src.includes("next/link"), "/games-that-shaped-me must use native <a href>");
assert.ok(sitemapUrls.has("https://randomtopics.app/games-that-shaped-me"), "/games-that-shaped-me missing from sitemap");

// 3. /speech
const speechSrc = read("src/app/speech/page.tsx");
const speechTitle = speechSrc.match(/title:\s*\{\s*absolute:\s*"([^"]+)"\s*\}/)?.[1];
const speechDesc = speechSrc.match(/description:\s*\n?\s*"([^"]+)"/)?.[1];
assert.ok(speechTitle && titleLength(speechTitle) >= 50 && titleLength(speechTitle) <= 58, `/speech title ${titleLength(speechTitle)}/50-58: ${speechTitle}`);
assert.ok(speechDesc && speechDesc.length >= 140 && speechDesc.length <= 148, `/speech desc ${speechDesc?.length}/140-148: ${speechDesc}`);
assert.ok(speechTitle.startsWith("Speech Topic Generator:"), `/speech title prefix: ${speechTitle}`);
assert.ok(!/speechtopicgen|speech topic gen\b/i.test(speechTitle), `/speech title must not contain competitor brand: ${speechTitle}`);
for (const h of ["Speech Topic Generator", "296 Free Instant Topics", "Instant Topics + Timer"]) {
  assert.ok(speechTitle.includes(h), `/speech title missing "${h}" -> ${speechTitle}`);
}
for (const h of ["instant free speech topic generator", "1 click", "296 impromptu, persuasive & informative topics", "3-point outlines", "timer", "no login"]) {
  assert.ok(speechDesc.toLowerCase().includes(h), `/speech desc missing "${h}" -> ${speechDesc}`);
}
assert.ok(speechSrc.includes('title="Speech Topic Generator: 296 Free Instant Topics & Timer"'), "/speech H1 mismatch");
assert.ok(speechSrc.includes("Click Generate for an instant speech topic from 296 impromptu, persuasive & informative prompts"), "/speech ATF subtitle mismatch");
assert.ok(speechSrc.includes("compactMobileHero"), "/speech compactMobileHero intact");
assert.equal((speechSrc.match(/<FaqSchema\b/g) || []).length, 1, "/speech must mount single <FaqSchema>");
assert.ok(speechSrc.includes("mv-content-speech"), "/speech mv-content-speech intact");
assert.ok(!speechSrc.includes("next/link"), "/speech must use native <a href>");
assert.ok(sitemapUrls.has("https://randomtopics.app/speech"), "/speech missing from sitemap");

// 4. /random-object-generator
const pickerSrc = read("src/components/RandomPickerPage.tsx");
const objectLine = pickerSrc.split("\n").find((l) => l.includes('slug:"random-object-generator"'));
assert.ok(objectLine, "Missing object entry in RandomPickerPage.tsx");
const objTitle = objectLine.match(/title:"([^"]+)"/)?.[1];
const objDesc = objectLine.match(/description:"([^"]+)"/)?.[1];
const objH1 = objectLine.match(/h1:"([^"]+)"/)?.[1];
const objIntro = objectLine.match(/intro:"([^"]+)"/)?.[1];
assert.ok(objTitle && objTitle.length >= 50 && objTitle.length <= 58, `/random-object-generator title ${objTitle?.length}/50-58: ${objTitle}`);
assert.ok(objDesc && objDesc.length >= 140 && objDesc.length <= 148, `/random-object-generator desc ${objDesc?.length}/140-148: ${objDesc}`);
assert.ok(objTitle.startsWith("Random Object & Random Thing Generator:"), `/random-object-generator title prefix: ${objTitle}`);
for (const h of ["Random Object & Random Thing Generator", "72 Items", "Free"]) {
  assert.ok(objTitle.includes(h), `/random-object-generator title missing "${h}" -> ${objTitle}`);
}
for (const h of ["free random thing & object generator", "1–10 random things", "72 items", "6 categories", "drawing", "pictionary", "no repeats", "no login"]) {
  assert.ok(objDesc.toLowerCase().includes(h), `/random-object-generator desc missing "${h}" -> ${objDesc}`);
}
assert.equal(objH1, "Random Object & Random Thing Generator: 1-Click 72 Items");
assert.ok(objIntro && objIntro.length <= 165 && objIntro.includes("Tap Pick to gimme a random object or random thing in 1 click!"), "/random-object-generator ATF intro mismatch");
assert.ok(!pickerSrc.includes("next/link"), "RandomPickerPage must use native <a href>");
assert.ok(sitemapUrls.has("https://randomtopics.app/random-object-generator"), "/random-object-generator missing from sitemap");

// 5. /woman-name-generator
const womanSrc = read("src/app/woman-name-generator/page.tsx");
const womanTitle = extractConst(womanSrc, "TITLE");
const womanDesc = extractConst(womanSrc, "DESCRIPTION");
assert.ok(womanTitle.length >= 50 && womanTitle.length <= 58, `/woman-name-generator title ${womanTitle.length}/50-58: ${womanTitle}`);
assert.ok(womanDesc.length >= 140 && womanDesc.length <= 148, `/woman-name-generator desc ${womanDesc.length}/140-148: ${womanDesc}`);
assert.ok(womanTitle.startsWith("Random Girl Name Generator:"), `/woman-name-generator title prefix: ${womanTitle}`);
assert.match(womanSrc, /title:\s*\{\s*absolute:\s*TITLE\s*\}/, "/woman-name-generator must use title.absolute");
for (const h of ["Random Girl Name Generator", "237 Woman Names", "Meanings"]) {
  assert.ok(womanTitle.includes(h), `/woman-name-generator title missing "${h}" -> ${womanTitle}`);
}
for (const h of ["free random girl name generator", "roll 1–20", "237 real female & woman names", "15 cultures", "meanings, surnames", "1-click copy", "no login"]) {
  assert.ok(womanDesc.toLowerCase().includes(h), `/woman-name-generator desc missing "${h}" -> ${womanDesc}`);
}
assert.ok(womanSrc.includes('heading={["Random Girl Name Generator:", "237 Real Woman Names & Meanings (15 Cultures)"]}'), "/woman-name-generator H1 mismatch");
assert.ok(womanSrc.includes("Tap Generate to roll 1–20 random girl & woman names in 1 click from ${WOMAN_NAMES.length} real female names"), "/woman-name-generator ATF hook mismatch");
assert.ok(womanSrc.includes("compactHeroOnMobile"), "/woman-name-generator compactHeroOnMobile intact");
assert.equal((womanSrc.match(/<FaqSchema\b/g) || []).length, 0, "/woman-name-generator delegates <FaqSchema> to GeneratorPageShell");
assert.ok(!womanSrc.includes("next/link"), "/woman-name-generator must use native <a href>");
assert.ok(sitemapUrls.has("https://randomtopics.app/woman-name-generator"), "/woman-name-generator missing from sitemap");

// Uniqueness + Mediavine + ads.txt + 0-popunder + 0-YMYL guardrails
const allTitles = [coinTitle, my9Title, speechTitle, objTitle, womanTitle];
assert.equal(new Set(allTitles.map((t) => t.toLowerCase())).size, 5, "All 5 Wave-36 titles must be unique");

const BANNED_AD = /adsterra|popunder|googlesyndication|adsbygoogle/i;
const BANNED_YMYL = /\b(medical advice|diagnose|prescription|tax advice|legal advice|investment advice)\b/i;
for (const [label, src] of [
  ["/coin-flip", coinSrc],
  ["/games-that-shaped-me", my9Src],
  ["/speech", speechSrc],
  ["/random-object-generator", pickerSrc],
  ["/woman-name-generator", womanSrc],
]) {
  assert.doesNotMatch(src, BANNED_AD, `${label}: forbidden ad pattern`);
  assert.doesNotMatch(src, BANNED_YMYL, `${label}: forbidden YMYL pattern`);
}

const layoutSrc = read("src/app/layout.tsx");
assert.ok(
  layoutSrc.includes("//scripts.mediavine.com/tags/51520d4c-eae4-4841-abd8-a6bdbba1f11d.js"),
  "Mediavine script tag must remain intact in src/app/layout.tsx",
);
assert.ok(!existsSync("public/ads.txt"), "public/ads.txt must stay absent so /ads.txt 301 redirect works");

console.log(
  `PASS Wave-36 (#1846): /coin-flip (${coinTitle.length}/${coinDesc.length}), /games-that-shaped-me (${my9Title.length}/${my9Desc.length}), /speech (${speechTitle.length}/${speechDesc.length}), /random-object-generator (${objTitle.length}/${objDesc.length}), /woman-name-generator (${womanTitle.length}/${womanDesc.length}) OK`,
);
