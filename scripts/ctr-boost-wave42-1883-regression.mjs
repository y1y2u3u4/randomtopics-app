// 2026-12-20 Item #1883 Mediavine Wave-42 0-new-page CTR rescue regression:
// 1) Verifies strict 0-new-page in-place Title (50-58 chars <=60, absolute, no brand suffix),
//    Meta Description (140-148 chars <=155), H1, and above-the-fold direct-answer hook upgrades
//    on 5 high-impression low-CTR / dual-engine surging pages:
//    - /yo-mama-randomizer (GSC 7,382 imp / 1.1% CTR pos 4.4: yo mama randomizer / yo mama joke generator)
//    - /wu-tang-name-generator (GSC 7,715 imp / 0.4% CTR pos 7.1-7.5: wu tang name generator / wu tang clan name generator)
//    - /coin-flip (GSC toss a coin NEW 5,096 imp 0.1% CTR + Bing heads or tails 733 imp: Coin Flip / Toss a Coin / Heads or Tails)
//    - /speech (GSC 7.1x surge 8,970 + 2,254 imp + dual-engine rising; zero competitor brand in Title/H1)
//    - /random-number-generator (dual-engine rising + Bing number generator 1-100 49 imp pos 6)
// 2) Guardrails: strict 0 new pages, Mediavine tag + PR #419 CLS reservation
//    (xl:max-w-[calc(100%-332px)]) intact, single FAQPage JSON-LD, native <a href> (0 next/link),
//    canonical & hreflang intact, /ads.txt 301 intact, 0 popunder/Adsterra/AdSense/YMYL.
import { titleLength } from './lib/long-title-exceptions.mjs';
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { load } from "./lib/load-typescript.mjs";

const read = (p) => readFileSync(p, "utf8");
const sitemap = load("src/app/sitemap.ts").default;
const sitemapUrls = new Set(sitemap().map((e) => e.url));

const ym = load("src/data/yoMama.ts");
const wu = load("src/lib/generators/wuTang.ts");
const { topics } = load("src/data/topics.ts");

const ymCombos = ym.YO_MAMA_SETUPS.length * ym.YO_MAMA_ENDINGS.length;
const ymTotal = ym.YO_MAMA_JOKES.length + ymCombos;
assert.equal(ym.YO_MAMA_JOKES.length, 72, "YO_MAMA_JOKES must remain 72");
assert.equal(ymCombos, 576, "yoMama combinations must remain 576");
assert.equal(ymTotal, 648, "yoMama total must remain 648");
assert.equal(wu.WU_COMBINATIONS, 25500, "WU_COMBINATIONS must remain 25,500");
assert.equal(topics.filter((t) => t.modes.includes("speech")).length, 296, "/speech pool must remain 296");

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

// Strict 0 new pages guardrail
for (const forbidden of [
  "src/app/yo-mama-joke-generator",
  "src/app/wu-tang-clan-name-generator",
  "src/app/toss-a-coin-online",
  "src/app/speech-topic-gen",
  "src/app/number-generator-1-100",
]) {
  assert.ok(!existsSync(forbidden), `Strict 0 new pages: ${forbidden} must not exist`);
}

// Shared GeneratorPageShell Mediavine + CLS + single FaqSchema guardrails
const shellSrc = read("src/components/generators/GeneratorPageShell.tsx");
assert.match(shellSrc, /<article\b[^>]*mv-article-body/, "GeneratorPageShell missing mv-article-body");
assert.ok(shellSrc.includes("<ToolSidebar"), "GeneratorPageShell missing <ToolSidebar>");
assert.ok(shellSrc.includes("TOOL_DESKTOP_SHELL_CLASS"), "GeneratorPageShell missing TOOL_DESKTOP_SHELL_CLASS");
assert.ok(shellSrc.includes("xl:max-w-[calc(100%-332px)]"), "GeneratorPageShell missing PR #419 CLS reservation");
assert.ok(shellSrc.includes("getMainSemanticClassName"), "GeneratorPageShell missing Mediavine semantic main class");
assert.equal((shellSrc.match(/<FaqSchema\b/g) || []).length, 1, "GeneratorPageShell must mount exactly one <FaqSchema>");

// 1. /yo-mama-randomizer
const ymSrc = read("src/app/yo-mama-randomizer/page.tsx");
const ymTitle = extractConst(ymSrc, "title", { "YO_MAMA_JOKES.length": 72, combinations: 576, totalJokes: 648 });
const ymDesc = extractConst(ymSrc, "description", { "YO_MAMA_JOKES.length": 72, combinations: 576, totalJokes: 648 });
assert.ok(ymTitle.length >= 50 && ymTitle.length <= 58, `/yo-mama-randomizer title ${ymTitle.length}/50-58: ${ymTitle}`);
assert.ok(ymDesc.length >= 140 && ymDesc.length <= 148, `/yo-mama-randomizer desc ${ymDesc.length}/140-148: ${ymDesc}`);
assert.ok(ymTitle.startsWith("Yo Mama Randomizer:"), `/yo-mama-randomizer title prefix: ${ymTitle}`);
assert.match(ymSrc, /title:\s*\{\s*absolute:\s*title\s*\}/, "/yo-mama-randomizer must use title.absolute");
for (const h of ["Yo Mama Randomizer:", "Spin 648 Funny Jokes Free", "648"]) {
  assert.ok(ymTitle.includes(h), `/yo-mama-randomizer title missing "${h}" -> ${ymTitle}`);
}
for (const h of ["spin this free yo mama randomizer & joke generator", "72 clean funny jokes", "576 absurd remixes", "6 themes", "no repeats", "1-click copy", "no login"]) {
  assert.ok(ymDesc.toLowerCase().includes(h), `/yo-mama-randomizer desc missing "${h}" -> ${ymDesc}`);
}
assert.ok(ymSrc.includes(">Yo Mama Randomizer: Spin {totalJokes} Clean &amp; Funny Jokes</h1>"), "/yo-mama-randomizer H1 mismatch");
assert.ok(ymSrc.includes("Tap Another joke below to spin an instant clean Yo Mama joke"), "/yo-mama-randomizer ATF hook mismatch");
assert.ok(ymSrc.includes('dateTime="2026-12-21"') && ymSrc.includes('dateModified: "2026-12-21"'), "/yo-mama-randomizer updated date mismatch");
assert.ok(ymSrc.includes("mv-content-yo-mama-randomizer") && ymSrc.includes("xl:max-w-[calc(100%-332px)]"), "/yo-mama-randomizer Mediavine/CLS intact");
assert.equal((ymSrc.match(/<FaqSchema\b/g) || []).length, 1, "/yo-mama-randomizer must mount single <FaqSchema>");
assert.ok(!ymSrc.includes("next/link"), "/yo-mama-randomizer must use native <a href>");
assert.ok(ymSrc.includes("alternates: { canonical: path, languages: hreflangAlternates(path) }"), "/yo-mama-randomizer canonical/hreflang intact");
assert.ok(sitemapUrls.has("https://randomtopics.app/yo-mama-randomizer"), "/yo-mama-randomizer missing from sitemap");

// 2. /wu-tang-name-generator
const wuSrc = read("src/app/wu-tang-name-generator/page.tsx");
const wuTitle = extractConst(wuSrc, "TITLE");
const wuDesc = extractConst(wuSrc, "DESCRIPTION");
assert.ok(wuTitle.length >= 50 && wuTitle.length <= 58, `/wu-tang-name-generator title ${wuTitle.length}/50-58: ${wuTitle}`);
assert.ok(wuDesc.length >= 140 && wuDesc.length <= 148, `/wu-tang-name-generator desc ${wuDesc.length}/140-148: ${wuDesc}`);
assert.ok(wuTitle.startsWith("Wu Tang Name Generator:"), `/wu-tang-name-generator title prefix: ${wuTitle}`);
assert.match(wuSrc, /title:\s*\{\s*absolute:\s*TITLE\s*\}/, "/wu-tang-name-generator must use title.absolute");
for (const h of ["Wu Tang Name Generator:", "Classic Wu-Tang Clan Name", "Classic", "Free"]) {
  assert.ok(wuTitle.includes(h), `/wu-tang-name-generator title missing "${h}" -> ${wuTitle}`);
}
for (const h of ["free instant wu tang clan name generator", "free instant wu tang clan name generator", "25,500 combos", "png card", "no login"]) {
  assert.ok(wuDesc.toLowerCase().includes(h), `/wu-tang-name-generator desc missing "${h}" -> ${wuDesc}`);
}
assert.ok(wuSrc.includes('heading={["Wu Tang Name Generator:", "Free Classic Wu-Tang Clan Name (1-Click Copy)"]}'), "/wu-tang-name-generator H1 mismatch");
assert.ok(wuSrc.includes("Type your name (or tap Random) in this free instant Wu Tang Clan name generator"), "/wu-tang-name-generator ATF hook mismatch");
assert.ok(wuSrc.includes("compactHeroOnMobile"), "/wu-tang-name-generator compactHeroOnMobile intact");
assert.ok(wuSrc.includes('updated="2026-12-21"'), "/wu-tang-name-generator updated date mismatch");
assert.equal((wuSrc.match(/<FaqSchema\b/g) || []).length, 0, "/wu-tang-name-generator delegates <FaqSchema> to GeneratorPageShell");
assert.ok(!wuSrc.includes("next/link"), "/wu-tang-name-generator must use native <a href>");
assert.ok(wuSrc.includes("alternates: { canonical: PATH, languages: hreflangAlternates(PATH) }"), "/wu-tang-name-generator canonical/hreflang intact");
assert.ok(sitemapUrls.has("https://randomtopics.app/wu-tang-name-generator"), "/wu-tang-name-generator missing from sitemap");

// 3. /coin-flip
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
for (const h of ["toss a coin online with a 1-click 3d coin flip", "fair 50/50 heads or tails", "spacebar", "best of 3/5/7", "10–100 multi-toss", "no login"]) {
  assert.ok(coinDesc.toLowerCase().includes(h), `/coin-flip desc missing "${h}" -> ${coinDesc}`);
}
assert.ok(coinSrc.includes('heading={["Toss a Coin Online:", "Free 3D Heads or Tails Coin Flip (50/50)"]}'), "/coin-flip H1 mismatch");
assert.ok(coinSrc.includes("Click the 3D coin or press Spacebar to toss a coin right now for an exact 50/50 heads or tails result"), "/coin-flip ATF hook mismatch");
assert.ok(coinSrc.includes("compactHeroOnMobile"), "/coin-flip compactHeroOnMobile intact");
assert.ok(coinSrc.includes('const UPDATED = "2026-12-21"'), "/coin-flip updated date mismatch");
assert.equal((coinSrc.match(/<FaqSchema\b/g) || []).length, 0, "/coin-flip delegates <FaqSchema> to GeneratorPageShell");
assert.ok(!coinSrc.includes("next/link"), "/coin-flip must use native <a href>");
assert.ok(coinSrc.includes("alternates: { canonical: PATH, languages: hreflangAlternates(PATH) }"), "/coin-flip canonical/hreflang intact");
assert.ok(sitemapUrls.has("https://randomtopics.app/coin-flip"), "/coin-flip missing from sitemap");

// 4. /speech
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
for (const h of ["instant free speech topic generator", "1 click", "296 impromptu, persuasive & informative topics", "3-point outlines", "3-point outlines & timer", "no login"]) {
  assert.ok(speechDesc.toLowerCase().includes(h), `/speech desc missing "${h}" -> ${speechDesc}`);
}
assert.ok(speechSrc.includes('title="Speech Topic Generator: 296 Free Instant Topics & Timer"'), "/speech H1 mismatch");
assert.ok(speechSrc.includes("Click Generate for an instant speech topic from 296 impromptu, persuasive & informative prompts"), "/speech ATF subtitle mismatch");
assert.ok(speechSrc.includes("compactMobileHero"), "/speech compactMobileHero intact");
assert.ok(speechSrc.includes('dateModified: "2026-12-21"'), "/speech dateModified mismatch");
assert.equal((speechSrc.match(/<FaqSchema\b/g) || []).length, 1, "/speech must mount single <FaqSchema>");
assert.ok(speechSrc.includes("mv-content-speech"), "/speech mv-content-speech intact");
assert.ok(!speechSrc.includes("next/link"), "/speech must use native <a href>");
assert.ok(speechSrc.includes('canonical: "/speech"') && speechSrc.includes('hreflangAlternates("/speech")'), "/speech canonical/hreflang intact");
assert.ok(sitemapUrls.has("https://randomtopics.app/speech"), "/speech missing from sitemap");

// 5. /random-number-generator
const rngSrc = read("src/app/random-number-generator/page.tsx");
const rngTitle = extractConst(rngSrc, "TITLE");
const rngDesc = extractConst(rngSrc, "DESCRIPTION");
assert.ok(rngTitle.length >= 50 && rngTitle.length <= 58, `/random-number-generator title ${rngTitle.length}/50-58: ${rngTitle}`);
assert.ok(rngDesc.length >= 140 && rngDesc.length <= 148, `/random-number-generator desc ${rngDesc.length}/140-148: ${rngDesc}`);
assert.ok(rngTitle.startsWith("Random Number Generator 1-100:"), `/random-number-generator title prefix: ${rngTitle}`);
assert.match(rngSrc, /title:\s*\{\s*absolute:\s*TITLE\s*\}/, "/random-number-generator must use title.absolute");
for (const h of ["Random Number Generator 1-100:", "Free Instant", "(No Signup)"]) {
  assert.ok(rngTitle.includes(h), `/random-number-generator title missing "${h}" -> ${rngTitle}`);
}
for (const h of ["free online number generator 1-100", "custom range", "1 or 2", "1–1,000 unique numbers", "no repeats", "sort & csv", "no signup"]) {
  assert.ok(rngDesc.toLowerCase().includes(h), `/random-number-generator desc missing "${h}" -> ${rngDesc}`);
}
assert.ok(rngSrc.includes('heading={["Random Number Generator 1-100:", "Free Online Instant Picker"]}'), "/random-number-generator H1 mismatch");
assert.ok(rngSrc.includes("Use this free online number generator 1-100 for instant results with zero signup:"), "/random-number-generator ATF hook mismatch");
assert.ok(rngSrc.includes("compactHeroOnMobile"), "/random-number-generator compactHeroOnMobile intact");
assert.ok(rngSrc.includes('updated="2026-12-22"'), "/random-number-generator updated date mismatch");
assert.equal((rngSrc.match(/<FaqSchema\b/g) || []).length, 0, "/random-number-generator delegates <FaqSchema> to GeneratorPageShell");
assert.ok(!rngSrc.includes("next/link"), "/random-number-generator must use native <a href>");
assert.ok(rngSrc.includes("alternates: { canonical: PATH, languages: hreflangAlternates(PATH) }"), "/random-number-generator canonical/hreflang intact");
assert.ok(sitemapUrls.has("https://randomtopics.app/random-number-generator"), "/random-number-generator missing from sitemap");

// Uniqueness + Mediavine + ads.txt + 0-popunder + 0-YMYL guardrails
const allTitles = [ymTitle, wuTitle, coinTitle, speechTitle, rngTitle];
assert.equal(new Set(allTitles.map((t) => t.toLowerCase())).size, 5, "All 5 Wave-42 titles must be unique");
for (const t of allTitles) {
  assert.ok(!t.includes("| RandomTopics") && !t.includes("| Random Topics"), `Must not append brand suffix: ${t}`);
}

const BANNED_AD = /popunder|window\.open\s*\([^)]*blank|adsterra|adsbygoogle|doubleclick\.net|googlesyndication/i;
const BANNED_YMYL = /\b(medical advice|diagnose|prescription|tax advice|legal advice|investment advice)\b/i;
for (const [label, src] of [
  ["/yo-mama-randomizer", ymSrc],
  ["/wu-tang-name-generator", wuSrc],
  ["/coin-flip", coinSrc],
  ["/speech", speechSrc],
  ["/random-number-generator", rngSrc],
]) {
  assert.doesNotMatch(src, BANNED_AD, `${label}: forbidden ad pattern`);
  assert.doesNotMatch(src, BANNED_YMYL, `${label}: forbidden YMYL pattern`);
}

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

console.log(
  `PASS Wave-42 (#1883): /yo-mama-randomizer (${ymTitle.length}/${ymDesc.length}), /wu-tang-name-generator (${wuTitle.length}/${wuDesc.length}), /coin-flip (${coinTitle.length}/${coinDesc.length}), /speech (${speechTitle.length}/${speechDesc.length}), /random-number-generator (${rngTitle.length}/${rngDesc.length}) OK`,
);
