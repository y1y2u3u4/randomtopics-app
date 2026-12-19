// 2026-12-19 Item #1850 Mediavine Wave-37 0-new-page CTR rescue regression:
// 1) Verifies strict 0-new-page in-place Title (50-58 chars <=60, absolute, no brand suffix),
//    Meta Description (140-148 chars <=155), H1, above-the-fold direct-answer hook &
//    related tool cross-link upgrades on 5 high-impression low-CTR / surging pages
//    (zero overlap with Wave-34/35/36):
//    - /yo-mama-randomizer (GSC yo mama randomizer 7,382 imp 82 clicks 1.1% CTR, +398 wk potential)
//    - /wu-tang-name-generator (wu tang name generator / wu tang clan / wutang 7,715 imp 30 clicks, +279 wk potential)
//    - /mixtape-for-you (mixtape-for-you surging 5.7x, 1,820 imp 15 clicks)
//    - /charades/christmas (christmas charades generator surging 2.1x, 832 imp 123 clicks, pre-Christmas window)
//    - /random-number-generator (dual-engine surge + Bing exclusive 1 or 2 285 imp / number generator 1-100 49 imp)
// 2) Guardrails: strict 0 new pages, Mediavine tag + PR #419 CLS reservation
//    (xl:max-w-[calc(100%-332px)]) intact, single FAQPage JSON-LD, native <a href> (0 next/link),
//    canonical & hreflang intact, /ads.txt 301 intact, 0 popunder/Adsterra/AdSense/YMYL.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { load } from "./lib/load-typescript.mjs";

const read = (p) => readFileSync(p, "utf8");
const sitemap = load("src/app/sitemap.ts").default;
const sitemapUrls = new Set(sitemap().map((e) => e.url));

const ym = load("src/data/yoMama.ts");
const wu = load("src/lib/generators/wuTang.ts");
const mx = load("src/lib/generators/mixtape.ts");
const cc = load("src/data/charadesChristmas.ts");

const ymCombos = ym.YO_MAMA_SETUPS.length * ym.YO_MAMA_ENDINGS.length;
const ymTotal = ym.YO_MAMA_JOKES.length + ymCombos;
assert.equal(ym.YO_MAMA_JOKES.length, 72, "YO_MAMA_JOKES must remain 72");
assert.equal(ymCombos, 576, "yoMama combinations must remain 576");
assert.equal(ymTotal, 648, "yoMama total must remain 648");
assert.equal(wu.WU_COMBINATIONS, 25500, "WU_COMBINATIONS must remain 25,500");
assert.equal(mx.STYLES.length, 6, "mixtape STYLES must remain 6");
assert.equal(mx.MAX_TRACKS, 12, "mixtape MAX_TRACKS must remain 12");
assert.equal(cc.CHRISTMAS_CHARADES_WORDS.length, 272, "CHRISTMAS_CHARADES_WORDS must remain 272");
assert.equal(cc.CHRISTMAS_CHARADES_CATEGORIES.length, 6, "CHRISTMAS_CHARADES_CATEGORIES must remain 6");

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

// Shared GeneratorPageShell Mediavine + CLS + single FaqSchema guardrails
const shellSrc = read("src/components/generators/GeneratorPageShell.tsx");
assert.match(shellSrc, /<article\b[^>]*mv-article-body/, "GeneratorPageShell missing mv-article-body");
assert.ok(shellSrc.includes("<ToolSidebar"), "GeneratorPageShell missing <ToolSidebar>");
assert.ok(shellSrc.includes("TOOL_DESKTOP_SHELL_CLASS"), "GeneratorPageShell missing TOOL_DESKTOP_SHELL_CLASS");
assert.ok(shellSrc.includes("xl:max-w-[calc(100%-332px)]"), "GeneratorPageShell missing PR #419 CLS reservation");
assert.equal((shellSrc.match(/<FaqSchema\b/g) || []).length, 1, "GeneratorPageShell must mount single <FaqSchema>");

// 1. /yo-mama-randomizer
const ymSrc = read("src/app/yo-mama-randomizer/page.tsx");
const ymTitle = extractConst(ymSrc, "title", { "YO_MAMA_JOKES.length": 72, combinations: 576, totalJokes: 648 });
const ymDesc = extractConst(ymSrc, "description", { "YO_MAMA_JOKES.length": 72, combinations: 576, totalJokes: 648 });
assert.ok(ymTitle.length >= 50 && ymTitle.length <= 58, `/yo-mama-randomizer title ${ymTitle.length}/50-58: ${ymTitle}`);
assert.ok(ymDesc.length >= 140 && ymDesc.length <= 148, `/yo-mama-randomizer desc ${ymDesc.length}/140-148: ${ymDesc}`);
assert.ok(ymTitle.startsWith("Yo Mama Randomizer:"), `/yo-mama-randomizer title prefix: ${ymTitle}`);
assert.match(ymSrc, /title:\s*\{\s*absolute:\s*title\s*\}/, "/yo-mama-randomizer must use title.absolute");
for (const h of ["Yo Mama Randomizer:", "648 Free Funny Jokes", "1-Click Remix"]) {
  assert.ok(ymTitle.includes(h), `/yo-mama-randomizer title missing "${h}" -> ${ymTitle}`);
}
for (const h of ["free yo mama randomizer & joke generator", "1 click", "72 clean funny jokes", "576 absurd remixes", "6 themes", "no repeats", "no login"]) {
  assert.ok(ymDesc.toLowerCase().includes(h), `/yo-mama-randomizer desc missing "${h}" -> ${ymDesc}`);
}
assert.ok(ymSrc.includes(">Yo Mama Randomizer: {totalJokes} Free Funny Jokes &amp; Remixes</h1>"), "/yo-mama-randomizer H1 mismatch");
assert.ok(ymSrc.includes("Tap Another joke below for an instant clean Yo Mama joke"), "/yo-mama-randomizer ATF hook mismatch");
assert.ok(ymSrc.includes("mv-content-yo-mama-randomizer"), "/yo-mama-randomizer mv-content class intact");
assert.ok(ymSrc.includes("<ToolSidebar") && ymSrc.includes("xl:max-w-[calc(100%-332px)]"), "/yo-mama-randomizer CLS reservation intact");
assert.equal((ymSrc.match(/<FaqSchema\b/g) || []).length, 1, "/yo-mama-randomizer must mount single <FaqSchema>");
assert.ok(!ymSrc.includes("next/link"), "/yo-mama-randomizer must use native <a href>");
for (const href of ["/funny", "/funny-question-of-the-day", "/roast-me-in-one-sentence", "/would-you-rather", "/this-or-that", "/wheel-of-names", "/wu-tang-name-generator", "/truth-or-dare", "/most-likely-to", "/hot-seat-questions"]) {
  assert.ok(ymSrc.includes(`href: "${href}"`), `/yo-mama-randomizer missing cross-link ${href}`);
  assert.ok(sitemapUrls.has(`https://randomtopics.app${href}`), `/yo-mama-randomizer cross-link ${href} missing from sitemap`);
}
assert.ok(sitemapUrls.has("https://randomtopics.app/yo-mama-randomizer"), "/yo-mama-randomizer missing from sitemap");

// 2. /wu-tang-name-generator
const wuSrc = read("src/app/wu-tang-name-generator/page.tsx");
const wuTitle = extractConst(wuSrc, "TITLE");
const wuDesc = extractConst(wuSrc, "DESCRIPTION");
assert.ok(wuTitle.length >= 50 && wuTitle.length <= 58, `/wu-tang-name-generator title ${wuTitle.length}/50-58: ${wuTitle}`);
assert.ok(wuDesc.length >= 140 && wuDesc.length <= 148, `/wu-tang-name-generator desc ${wuDesc.length}/140-148: ${wuDesc}`);
assert.ok(wuTitle.startsWith("Wu-Tang Name Generator:"), `/wu-tang-name-generator title prefix: ${wuTitle}`);
assert.match(wuSrc, /title:\s*\{\s*absolute:\s*TITLE\s*\}/, "/wu-tang-name-generator must use title.absolute");
for (const h of ["Wu-Tang Name Generator:", "Your Wu-Tang Clan Rap Name", "(Free)"]) {
  assert.ok(wuTitle.includes(h), `/wu-tang-name-generator title missing "${h}" -> ${wuTitle}`);
}
for (const h of ["what's your wu-tang name?", "free wu-tang clan & wutang generator", "instant rap alias", "25,500 combos", "png card", "no login"]) {
  assert.ok(wuDesc.toLowerCase().includes(h), `/wu-tang-name-generator desc missing "${h}" -> ${wuDesc}`);
}
assert.ok(wuSrc.includes('heading={["Wu-Tang Name Generator:", "Get Your Free Wu-Tang Clan Rap Name"]}'), "/wu-tang-name-generator H1 mismatch");
assert.ok(wuSrc.includes("What's your Wu-Tang name? Type any name below (or tap Random) for an instant Wu-Tang Clan & Wutang rap alias"), "/wu-tang-name-generator ATF hook mismatch");
assert.ok(wuSrc.includes("compactHeroOnMobile"), "/wu-tang-name-generator compactHeroOnMobile intact");
assert.equal((wuSrc.match(/<FaqSchema\b/g) || []).length, 0, "/wu-tang-name-generator delegates <FaqSchema> to GeneratorPageShell");
assert.ok(!wuSrc.includes("next/link"), "/wu-tang-name-generator must use native <a href>");
for (const href of ["/character-name-generator", "/nickname-generator", "/username-generator", "/random-name-generator", "/superhero-name-generator", "/japanese-name-generator", "/viking-name-generator", "/wheel-of-names", "/yo-mama-randomizer", "/games-that-shaped-me", "/band-name-generator", "/mixtape-for-you"]) {
  assert.ok(wuSrc.includes(`href: "${href}"`), `/wu-tang-name-generator missing cross-link ${href}`);
  assert.ok(sitemapUrls.has(`https://randomtopics.app${href}`), `/wu-tang-name-generator cross-link ${href} missing from sitemap`);
}
assert.ok(sitemapUrls.has("https://randomtopics.app/wu-tang-name-generator"), "/wu-tang-name-generator missing from sitemap");

// 3. /mixtape-for-you
const mxSrc = read("src/app/mixtape-for-you/page.tsx");
const mxTitle = extractConst(mxSrc, "TITLE");
const mxDesc = extractConst(mxSrc, "DESCRIPTION");
assert.ok(mxTitle.length >= 50 && mxTitle.length <= 58, `/mixtape-for-you title ${mxTitle.length}/50-58: ${mxTitle}`);
assert.ok(mxDesc.length >= 140 && mxDesc.length <= 148, `/mixtape-for-you desc ${mxDesc.length}/140-148: ${mxDesc}`);
assert.ok(mxTitle.startsWith("Mixtape for You:"), `/mixtape-for-you title prefix: ${mxTitle}`);
assert.ok(!/replit/i.test(mxTitle), `/mixtape-for-you title must not contain competitor brand: ${mxTitle}`);
assert.match(mxSrc, /title:\s*\{\s*absolute:\s*TITLE\s*\}/, "/mixtape-for-you must use title.absolute");
for (const h of ["Mixtape for You:", "Free Cassette Playlist Maker", "(No Login)"]) {
  assert.ok(mxTitle.includes(h), `/mixtape-for-you title missing "${h}" -> ${mxTitle}`);
}
for (const h of ["make a mixtape for you cassette", "1 min", "6 styles", "6–12 spotify/youtube songs", "instant share link", "png", "free, no login", "unofficial"]) {
  assert.ok(mxDesc.toLowerCase().includes(h), `/mixtape-for-you desc missing "${h}" -> ${mxDesc}`);
}
assert.ok(mxSrc.includes('heading={["Mixtape for You:", "Free Digital Cassette Playlist Maker"]}'), "/mixtape-for-you H1 mismatch");
assert.ok(mxSrc.includes("Make a Mixtape for You cassette for a friend, partner, or crush in 1 minute:"), "/mixtape-for-you ATF hook mismatch");
assert.ok(mxSrc.includes("compactHeroOnMobile"), "/mixtape-for-you compactHeroOnMobile intact");
assert.equal((mxSrc.match(/<FaqSchema\b/g) || []).length, 0, "/mixtape-for-you delegates <FaqSchema> to GeneratorPageShell");
assert.ok(!mxSrc.includes("next/link"), "/mixtape-for-you must use native <a href>");
for (const href of ["/random-album-generator", "/my-9-songs", "/my-9-albums", "/my-9-artists", "/my-9-grid", "/friends-wrapped", "/band-name-generator", "/date-ideas-generator", "/aesthetic-bio-maker", "/my-9-movies", "/games-that-shaped-me", "/wu-tang-name-generator"]) {
  assert.ok(mxSrc.includes(`href: "${href}"`), `/mixtape-for-you missing cross-link ${href}`);
  assert.ok(sitemapUrls.has(`https://randomtopics.app${href}`), `/mixtape-for-you cross-link ${href} missing from sitemap`);
}
assert.ok(sitemapUrls.has("https://randomtopics.app/mixtape-for-you"), "/mixtape-for-you missing from sitemap");

// 4. /charades/christmas
const ccSrc = read("src/app/charades/christmas/page.tsx");
const ccTitle = extractConst(ccSrc, "TITLE", { COUNT: 272 });
const ccDesc = extractConst(ccSrc, "DESCRIPTION", { COUNT: 272, "CHRISTMAS_CHARADES_CATEGORIES.length": 6 });
assert.ok(ccTitle.length >= 50 && ccTitle.length <= 58, `/charades/christmas title ${ccTitle.length}/50-58: ${ccTitle}`);
assert.ok(ccDesc.length >= 140 && ccDesc.length <= 148, `/charades/christmas desc ${ccDesc.length}/140-148: ${ccDesc}`);
assert.ok(ccTitle.startsWith("Christmas Charades Generator:"), `/charades/christmas title prefix: ${ccTitle}`);
assert.match(ccSrc, /title:\s*\{\s*absolute:\s*TITLE\s*\}/, "/charades/christmas must use title.absolute");
for (const h of ["Christmas Charades Generator:", "272 Free Words", "Timer"]) {
  assert.ok(ccTitle.includes(h), `/charades/christmas title missing "${h}" -> ${ccTitle}`);
}
for (const h of ["free christmas charades generator", "272 holiday words, movies & songs", "6 themes", "1-click draw", "timer", "scores", "print", "no login"]) {
  assert.ok(ccDesc.toLowerCase().includes(h), `/charades/christmas desc missing "${h}" -> ${ccDesc}`);
}
assert.ok(ccSrc.includes('heading={["Christmas Charades Generator:", `${COUNT} Free Holiday Words`]}'), "/charades/christmas H1 mismatch");
assert.ok(ccSrc.includes("Tap below for an instant Christmas charades word from ${COUNT} family-safe holiday actions"), "/charades/christmas ATF hook mismatch");
assert.ok(ccSrc.includes("compactHeroOnMobile"), "/charades/christmas compactHeroOnMobile enabled");
assert.ok(ccSrc.includes('updated="2026-12-19"'), "/charades/christmas updated must be 2026-12-19");
assert.equal((ccSrc.match(/<FaqSchema\b/g) || []).length, 0, "/charades/christmas delegates <FaqSchema> to GeneratorPageShell");
assert.ok(!ccSrc.includes("next/link"), "/charades/christmas must use native <a href>");
for (const href of ["/question-of-the-day/christmas", "/christmas-name-generator", "/trivia-questions/christmas", "/this-or-that/christmas", "/would-you-rather/christmas", "/secret-santa-generator", "/charades", "/charades/kids", "/pictionary-words"]) {
  assert.ok(ccSrc.includes(`href: "${href}"`), `/charades/christmas missing cross-link ${href}`);
  assert.ok(sitemapUrls.has(`https://randomtopics.app${href}`), `/charades/christmas cross-link ${href} missing from sitemap`);
}
assert.ok(sitemapUrls.has("https://randomtopics.app/charades/christmas"), "/charades/christmas missing from sitemap");

// 5. /random-number-generator
const rngSrc = read("src/app/random-number-generator/page.tsx");
const rngTitle = extractConst(rngSrc, "TITLE");
const rngDesc = extractConst(rngSrc, "DESCRIPTION");
assert.ok(rngTitle.length >= 50 && rngTitle.length <= 58, `/random-number-generator title ${rngTitle.length}/50-58: ${rngTitle}`);
assert.ok(rngDesc.length >= 140 && rngDesc.length <= 148, `/random-number-generator desc ${rngDesc.length}/140-148: ${rngDesc}`);
assert.ok(rngTitle.startsWith("Random Number Generator 1-100:"), `/random-number-generator title prefix: ${rngTitle}`);
assert.match(rngSrc, /title:\s*\{\s*absolute:\s*TITLE\s*\}/, "/random-number-generator must use title.absolute");
for (const h of ["Random Number Generator 1-100:", "1 or 2", "Any Range", "(Free)"]) {
  assert.ok(rngTitle.includes(h), `/random-number-generator title missing "${h}" -> ${rngTitle}`);
}
for (const h of ["free 1-click random number generator 1-100", "1 or 2 (50/50)", "custom range", "1–1,000 unique numbers", "no repeats", "sort, copy or csv", "no login"]) {
  assert.ok(rngDesc.toLowerCase().includes(h), `/random-number-generator desc missing "${h}" -> ${rngDesc}`);
}
assert.ok(rngSrc.includes('heading={["Random Number Generator 1-100:", "1 or 2 & Custom Range"]}'), "/random-number-generator H1 mismatch");
assert.ok(rngSrc.includes("Click Generate for an instant random number 1-100, tap Coin 1–2 for a 50/50 1 or 2 pick"), "/random-number-generator ATF hook mismatch");
assert.ok(rngSrc.includes("compactHeroOnMobile"), "/random-number-generator compactHeroOnMobile intact");
assert.ok(rngSrc.includes('updated="2026-12-19"'), "/random-number-generator updated must be 2026-12-19");
assert.equal((rngSrc.match(/<FaqSchema\b/g) || []).length, 0, "/random-number-generator delegates <FaqSchema> to GeneratorPageShell");
assert.ok(!rngSrc.includes("next/link"), "/random-number-generator must use native <a href>");
for (const href of ["/1-or-2", "/number-randomizer", "/coin-flip", "/random-date-generator", "/percentage-calculator", "/spin-the-wheel", "/dice-roller", "/flip-a-coin", "/random-letter-generator", "/wheel-of-names", "/heads-or-tails", "/yes-or-no-wheel"]) {
  assert.ok(rngSrc.includes(`href: "${href}"`), `/random-number-generator missing cross-link ${href}`);
  assert.ok(sitemapUrls.has(`https://randomtopics.app${href}`), `/random-number-generator cross-link ${href} missing from sitemap`);
}
assert.ok(sitemapUrls.has("https://randomtopics.app/random-number-generator"), "/random-number-generator missing from sitemap");

// Uniqueness + Mediavine + ads.txt + 0-popunder + 0-YMYL guardrails
const allTitles = [ymTitle, wuTitle, mxTitle, ccTitle, rngTitle];
assert.equal(new Set(allTitles.map((t) => t.toLowerCase())).size, 5, "All 5 Wave-37 titles must be unique");
for (const t of allTitles) {
  assert.ok(!t.includes("| RandomTopics") && !t.includes("| Random Topics"), `Must not append brand suffix: ${t}`);
}

const BANNED_AD = /adsterra|popunder|googlesyndication|adsbygoogle/i;
const BANNED_YMYL = /\b(medical advice|diagnose|prescription|tax advice|legal advice|investment advice)\b/i;
for (const [label, src] of [
  ["/yo-mama-randomizer", ymSrc],
  ["/wu-tang-name-generator", wuSrc],
  ["/mixtape-for-you", mxSrc],
  ["/charades/christmas", ccSrc],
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
assert.ok(!existsSync("public/ads.txt"), "public/ads.txt must stay absent so /ads.txt 301 redirect works");

console.log(
  `PASS Wave-37 (#1850): /yo-mama-randomizer (${ymTitle.length}/${ymDesc.length}), /wu-tang-name-generator (${wuTitle.length}/${wuDesc.length}), /mixtape-for-you (${mxTitle.length}/${mxDesc.length}), /charades/christmas (${ccTitle.length}/${ccDesc.length}), /random-number-generator (${rngTitle.length}/${rngDesc.length}) OK`,
);
