// 2026-12-20 Item #1913 Mediavine Wave-44 0-new-page CTR rescue regression:
// 1) Verifies strict 0-new-page in-place Title (50-58 chars <=60, absolute, no brand suffix),
//    Meta Description (140-148 chars <=155), H1, above-the-fold direct-answer hooks, and
//    high-relevance cross-page internal links on 5 high-impression low-CTR / Christmas sprint pages:
//    - /wheel-of-names (8,675 imp 2.0x surge / 63 clicks, 0.7% CTR, pos 6.3, +284.0)
//    - /random-country-generator (3,646 imp / 15 clicks, 0.4% CTR, pos 8.1, +76.2)
//    - /last-name-generator (3,572 imp / 55 clicks, 1.5% CTR, pos 7.5, +87.9)
//    - /topics/random-questions-to-ask-friends (1,265 imp / 30 clicks, 2.4% CTR, pos 3.5, +52.2)
//    - /question-of-the-day/christmas (1,939 imp 4.6x surge + Bing 439 imp, final 5-day Christmas sprint)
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
const { COUNTRIES } = load("src/data/geo/countries.ts");
const { LAST_NAMES, ORIGIN_LABELS } = load("src/lib/generators/lastNames.ts");
const { SEO_ARTICLES } = load("src/data/seoContent.ts");
const { CHRISTMAS_QOTD_CONFIG } = load("src/data/seasonalQotd.ts");
const { articleToPages } = load("src/data/internalLinks.ts");

assert.equal(COUNTRIES.length, 195, `COUNTRIES expected 195, got ${COUNTRIES.length}`);
assert.ok(LAST_NAMES.length >= 485, `LAST_NAMES expected >=485, got ${LAST_NAMES.length}`);
assert.equal(Object.keys(ORIGIN_LABELS).length, 22, "ORIGIN_LABELS expected 22");
assert.equal(CHRISTMAS_QOTD_CONFIG.items.length, 40, `CHRISTMAS_QOTD_CONFIG expected 40, got ${CHRISTMAS_QOTD_CONFIG.items.length}`);

const extractConst = (src, name) => {
  const m = src.match(new RegExp(`const ${name} =\\s*(?:"([^"]+)"|\\n\\s*"([^"]+)"|\`([^\`]+)\`);`, "s"));
  assert.ok(m, `Missing const ${name}`);
  return m[1] ?? m[2] ?? m[3];
};

// Strict 0 new URLs guardrail
for (const forbidden of [
  "src/app/wheel-of-names-spinner",
  "src/app/random-country-by-continent",
  "src/app/random-last-name-generator",
  "src/app/topics/random-questions-to-ask-friends-2026",
  "src/app/christmas-question-of-the-day",
]) {
  assert.ok(!existsSync(forbidden), `Strict 0 new pages: ${forbidden} must not exist`);
}

// Shared shells Mediavine + CLS + single FaqSchema guardrails
for (const [label, file] of [
  ["GeneratorPageShell", "src/components/generators/GeneratorPageShell.tsx"],
  ["PremiumCollectionPage", "src/components/PremiumCollectionPage.tsx"],
]) {
  const s = read(file);
  assert.match(s, /<article\b[^>]*mv-article-body/, `${label} missing mv-article-body`);
  assert.ok(s.includes("<ToolSidebar"), `${label} missing <ToolSidebar>`);
  assert.ok(s.includes("xl:max-w-[calc(100%-332px)]"), `${label} missing PR #419 CLS reservation`);
  assert.ok(s.includes("getMainSemanticClassName"), `${label} missing Mediavine semantic main class`);
  assert.equal((s.match(/<FaqSchema\b/g) || []).length, 1, `${label} must mount exactly one <FaqSchema>`);
}

// 1. /wheel-of-names
const wheelSrc = read("src/app/wheel-of-names/page.tsx");
const wheelTitle = extractConst(wheelSrc, "TITLE");
const wheelDesc = extractConst(wheelSrc, "DESCRIPTION");
assert.ok(titleLength(wheelTitle) >= 50 && titleLength(wheelTitle) <= 58, `/wheel-of-names title ${titleLength(wheelTitle)}/50-58: ${wheelTitle}`);
assert.ok(wheelDesc.length >= 140 && wheelDesc.length <= 148, `/wheel-of-names desc ${wheelDesc.length}/140-148: ${wheelDesc}`);
assert.ok(wheelTitle.startsWith("Wheel of Names:"), `/wheel-of-names title prefix: ${wheelTitle}`);
assert.match(wheelSrc, /title:\s*\{\s*absolute:\s*TITLE\s*\}/, "/wheel-of-names must use title.absolute");
for (const h of ["Free Random Name Picker", "Spin in 1 Click", "1 Click"]) {
  assert.ok(wheelTitle.includes(h), `/wheel-of-names title missing "${h}" -> ${wheelTitle}`);
}
for (const h of ["spin this free wheel of names random name picker", "200 names or csv", "remove winners", "remove winners", "set weights", "no login"]) {
  assert.ok(wheelDesc.toLowerCase().includes(h), `/wheel-of-names desc missing "${h}" -> ${wheelDesc}`);
}
assert.ok(wheelSrc.includes('heading={["Wheel of Names:", "Free Random Name Picker (Spin in 1 Click)"]}'), "/wheel-of-names H1 mismatch");
assert.ok(wheelSrc.includes("Paste up to 200 names (or import a CSV)"), "/wheel-of-names ATF hook mismatch");
assert.ok(wheelSrc.includes("compactHeroOnMobile"), "/wheel-of-names compactHeroOnMobile intact");
assert.ok(wheelSrc.includes('updated="2026-12-21"'), "/wheel-of-names updated date mismatch");
for (const href of ["/classroom-name-picker-wheel", "/random-group-generator", "/random-number-generator", "/christmas-name-generator"]) {
  assert.ok(wheelSrc.includes(`href: "${href}"`), `/wheel-of-names missing cross-link ${href}`);
}
assert.equal((wheelSrc.match(/<FaqSchema\b/g) || []).length, 0, "/wheel-of-names delegates <FaqSchema> to GeneratorPageShell");
assert.ok(!wheelSrc.includes("next/link"), "/wheel-of-names must use native <a href>");
assert.ok(wheelSrc.includes("alternates: { canonical: PATH, languages: hreflangAlternates(PATH) }"), "/wheel-of-names canonical/hreflang intact");
assert.ok(sitemapUrls.has("https://randomtopics.app/wheel-of-names"), "/wheel-of-names missing from sitemap");

// 2. /random-country-generator
const countrySrc = read("src/app/random-country-generator/page.tsx");
const countryTitle = extractConst(countrySrc, "TITLE");
const countryDesc = extractConst(countrySrc, "DESCRIPTION");
assert.ok(countryTitle.length >= 50 && countryTitle.length <= 58, `/random-country-generator title ${countryTitle.length}/50-58: ${countryTitle}`);
assert.ok(countryDesc.length >= 140 && countryDesc.length <= 148, `/random-country-generator desc ${countryDesc.length}/140-148: ${countryDesc}`);
assert.ok(countryTitle.startsWith("Random Country Generator:"), `/random-country-generator title prefix: ${countryTitle}`);
assert.match(countrySrc, /title:\s*\{\s*absolute:\s*TITLE\s*\}/, "/random-country-generator must use title.absolute");
for (const h of ["Pick 1–20 of 195 Flags", "195 Flags (Free)"]) {
  assert.ok(countryTitle.includes(h), `/random-country-generator title missing "${h}" -> ${countryTitle}`);
}
for (const h of ["pick 1–20 of 195 un countries in 1 click", "195 un countries", "flag, capital, world map & 6-continent filter", "no repeats", "no login"]) {
  assert.ok(countryDesc.toLowerCase().includes(h), `/random-country-generator desc missing "${h}" -> ${countryDesc}`);
}
assert.ok(countrySrc.includes('heading={["Random Country Generator:", "Pick 1–20 of 195 Countries, Flags & Map"]}'), "/random-country-generator H1 mismatch");
assert.ok(countrySrc.includes("Pick 1 to 20 random countries in 1 click from all 195 UN nations"), "/random-country-generator ATF hook mismatch");
assert.ok(countrySrc.includes("compactHeroOnMobile"), "/random-country-generator compactHeroOnMobile intact");
assert.ok(countrySrc.includes('updated="2026-12-21"'), "/random-country-generator updated date mismatch");
for (const href of ["/random-number-generator", "/last-name-generator", "/trivia-questions", "/fantasy-city-name-generator"]) {
  assert.ok(countrySrc.includes(`href: "${href}"`), `/random-country-generator missing cross-link ${href}`);
}
assert.equal((countrySrc.match(/<FaqSchema\b/g) || []).length, 0, "/random-country-generator delegates <FaqSchema> to GeneratorPageShell");
assert.ok(!countrySrc.includes("next/link"), "/random-country-generator must use native <a href>");
assert.ok(countrySrc.includes("alternates: { canonical: PATH, languages: hreflangAlternates(PATH) }"), "/random-country-generator canonical/hreflang intact");
assert.ok(sitemapUrls.has("https://randomtopics.app/random-country-generator"), "/random-country-generator missing from sitemap");

// 3. /last-name-generator
const lnSrc = read("src/app/last-name-generator/page.tsx");
const lnTitle = extractConst(lnSrc, "TITLE");
const lnDesc = extractConst(lnSrc, "DESCRIPTION");
assert.ok(lnTitle.length >= 50 && lnTitle.length <= 58, `/last-name-generator title ${lnTitle.length}/50-58: ${lnTitle}`);
assert.ok(lnDesc.length >= 140 && lnDesc.length <= 148, `/last-name-generator desc ${lnDesc.length}/140-148: ${lnDesc}`);
assert.ok(lnTitle.startsWith("Last Name Generator:"), `/last-name-generator title prefix: ${lnTitle}`);
assert.match(lnSrc, /title:\s*\{\s*absolute:\s*TITLE\s*\}/, "/last-name-generator must use title.absolute");
for (const h of ["485 Real", "485 Real Surnames", "(Free)"]) {
  assert.ok(lnTitle.includes(h), `/last-name-generator title missing "${h}" -> ${lnTitle}`);
}
for (const h of ["free last name generator: roll 1–20 of 485 real surnames", "485 real surnames", "22 origins", "irish, italian, japanese", "no login"]) {
  assert.ok(lnDesc.toLowerCase().includes(h), `/last-name-generator desc missing "${h}" -> ${lnDesc}`);
}
assert.ok(lnSrc.includes('heading={["Last Name Generator:", "Free 485+ Random Surnames by Origin & Meaning"]}'), "/last-name-generator H1 mismatch");
assert.ok(lnSrc.includes("Roll 1–20 real random last names in 1 click"), "/last-name-generator ATF hook mismatch");
assert.ok(lnSrc.includes("compactHeroOnMobile"), "/last-name-generator compactHeroOnMobile intact");
assert.ok(lnSrc.includes('updated="2026-12-21"'), "/last-name-generator updated date mismatch");
for (const href of ["/italian-name-generator", "/roman-name-generator", "/viking-name-generator", "/wheel-of-names"]) {
  assert.ok(lnSrc.includes(`href: "${href}"`), `/last-name-generator missing cross-link ${href}`);
}
assert.equal((lnSrc.match(/<FaqSchema\b/g) || []).length, 0, "/last-name-generator delegates <FaqSchema> to GeneratorPageShell");
assert.ok(!lnSrc.includes("next/link"), "/last-name-generator must use native <a href>");
assert.ok(lnSrc.includes("alternates: { canonical: PATH, languages: hreflangAlternates(PATH) }"), "/last-name-generator canonical/hreflang intact");
assert.ok(sitemapUrls.has("https://randomtopics.app/last-name-generator"), "/last-name-generator missing from sitemap");

// 4. /topics/random-questions-to-ask-friends
const friendsArticle = SEO_ARTICLES.find((a) => a.slug === "random-questions-to-ask-friends");
assert.ok(friendsArticle, "Missing random-questions-to-ask-friends in SEO_ARTICLES");
const friendsCount = friendsArticle.sections.reduce((sum, s) => sum + s.items.length, 0);
assert.equal(friendsCount, 70, `random-questions-to-ask-friends expected 70, got ${friendsCount}`);
const friendsTitle = friendsArticle.metaTitle;
const friendsDesc = friendsArticle.metaDescription;
assert.ok(friendsTitle.length >= 50 && friendsTitle.length <= 58, `/topics/random-questions-to-ask-friends title ${friendsTitle.length}/50-58: ${friendsTitle}`);
assert.ok(friendsDesc.length >= 140 && friendsDesc.length <= 148, `/topics/random-questions-to-ask-friends desc ${friendsDesc.length}/140-148: ${friendsDesc}`);
assert.ok(friendsTitle.startsWith("Random Questions to Ask Your Friends:"), `/topics/random-questions-to-ask-friends title prefix: ${friendsTitle}`);
for (const h of ["70", "Funny", "Deep", "Free"]) {
  assert.ok(friendsTitle.includes(h), `/topics/random-questions-to-ask-friends title missing "${h}" -> ${friendsTitle}`);
}
for (const h of ["spin 70 random questions to ask your friends", "funny, deep & late-night", "group chat copy & pdf", "100% free, no login"]) {
  assert.ok(friendsDesc.toLowerCase().includes(h), `/topics/random-questions-to-ask-friends desc missing "${h}" -> ${friendsDesc}`);
}
assert.equal(friendsArticle.heroTitle, "70 Random Questions to Ask Your Friends (Free Instant Picker)", "/topics/random-questions-to-ask-friends H1 mismatch");
assert.ok(friendsArticle.heroSubtitle.includes("Tap once below to shuffle 70") && friendsArticle.heroSubtitle.includes("Free, no login"), "/topics/random-questions-to-ask-friends heroSubtitle mismatch");
assert.ok(friendsArticle.directAnswer?.includes("Tap Give Me a Question above") && friendsArticle.directAnswer?.includes("100% free with no login"), "/topics/random-questions-to-ask-friends directAnswer mismatch");
assert.equal(friendsArticle.lastModified, "2026-12-20", "/topics/random-questions-to-ask-friends lastModified mismatch");
for (const href of ["/hypothetical-questions", "/icebreaker-questions", "/trivia-questions", "/charades/christmas"]) {
  assert.ok(friendsArticle.relatedLinks.some((l) => l.href === href), `/topics/random-questions-to-ask-friends missing relatedLink ${href}`);
}
assert.ok(articleToPages["random-questions-to-ask-friends"]?.tools?.some((t) => t.href === "/question-generator"), "friends tools missing /question-generator");
assert.ok(articleToPages["random-questions-to-ask-friends"]?.tools?.some((t) => t.href === "/hypothetical-questions"), "friends tools missing /hypothetical-questions");
assert.ok(sitemapUrls.has("https://randomtopics.app/topics/random-questions-to-ask-friends"), "/topics/random-questions-to-ask-friends missing from sitemap");

// 5. /question-of-the-day/christmas
const xmasPageSrc = read("src/app/question-of-the-day/christmas/page.tsx");
const xmasTitle = CHRISTMAS_QOTD_CONFIG.metaTitle;
const xmasDesc = CHRISTMAS_QOTD_CONFIG.metaDescription;
assert.ok(xmasTitle.length >= 50 && xmasTitle.length <= 58, `/question-of-the-day/christmas title ${xmasTitle.length}/50-58: ${xmasTitle}`);
assert.ok(xmasDesc.length >= 140 && xmasDesc.length <= 148, `/question-of-the-day/christmas desc ${xmasDesc.length}/140-148: ${xmasDesc}`);
assert.ok(xmasTitle.startsWith("Christmas Question of the Day:"), `/question-of-the-day/christmas title prefix: ${xmasTitle}`);
assert.match(xmasPageSrc, /title:\s*\{\s*absolute:\s*config\.metaTitle\s*\}/, "/question-of-the-day/christmas must use title.absolute");
for (const h of ["Christmas Edition", "40 Free"]) {
  assert.ok(xmasTitle.includes(h), `/question-of-the-day/christmas title missing "${h}" -> ${xmasTitle}`);
}
for (const h of ["today's christmas themed question of the day", "40 free printable prompts", "class, work, kids & parties", "1-click copy", "no login"]) {
  assert.ok(xmasDesc.toLowerCase().includes(h), `/question-of-the-day/christmas desc missing "${h}" -> ${xmasDesc}`);
}
assert.equal(CHRISTMAS_QOTD_CONFIG.title, "Christmas Question of the Day: Christmas Edition (40 Free)");
assert.ok(CHRISTMAS_QOTD_CONFIG.eyebrow.includes("Christmas Themed Question of the Day"), "/question-of-the-day/christmas eyebrow mismatch");
assert.ok(
  CHRISTMAS_QOTD_CONFIG.subtitle.length <= 150 &&
    CHRISTMAS_QOTD_CONFIG.subtitle.includes("Christmas themed question of the day (Christmas edition)") &&
    CHRISTMAS_QOTD_CONFIG.subtitle.includes("no login"),
  "/question-of-the-day/christmas subtitle mismatch",
);
assert.equal(CHRISTMAS_QOTD_CONFIG.updated, "2026-12-22");
assert.equal(CHRISTMAS_QOTD_CONFIG.faqSchema, true);
assert.ok(CHRISTMAS_QOTD_CONFIG.faq.length >= 13);
for (const href of ["/wheel-of-names", "/morning-meeting-questions", "/icebreaker-questions", "/topics/random-questions-to-ask-friends"]) {
  assert.ok(CHRISTMAS_QOTD_CONFIG.relatedLinks.some((l) => l.href === href), `/question-of-the-day/christmas missing relatedLink ${href}`);
}
assert.equal(
  new Set(CHRISTMAS_QOTD_CONFIG.relatedLinks.map((l) => l.href)).size,
  CHRISTMAS_QOTD_CONFIG.relatedLinks.length,
  "/question-of-the-day/christmas relatedLinks must not contain duplicates",
);
assert.equal((xmasPageSrc.match(/<FaqSchema\b/g) || []).length, 0, "/question-of-the-day/christmas delegates <FaqSchema> to PremiumCollectionPage");
assert.ok(sitemapUrls.has("https://randomtopics.app/question-of-the-day/christmas"), "/question-of-the-day/christmas missing from sitemap");

// Uniqueness + Mediavine + ads.txt + 0-popunder + 0-YMYL guardrails
const allTitles = [wheelTitle, countryTitle, lnTitle, friendsTitle, xmasTitle];
assert.equal(new Set(allTitles.map((t) => t.toLowerCase())).size, 5, "All 5 Wave-44 titles must be unique");
for (const t of allTitles) {
  assert.ok(!t.includes("| RandomTopics") && !t.includes("| Random Topics"), `Must not append brand suffix: ${t}`);
}

const BANNED_AD = /popunder|window\.open\s*\([^)]*blank|adsterra|adsbygoogle|doubleclick\.net|googlesyndication/i;
const BANNED_YMYL = /\b(medical advice|diagnose|prescription|tax advice|legal advice|investment advice)\b/i;
for (const [label, src] of [
  ["/wheel-of-names", wheelSrc],
  ["/random-country-generator", countrySrc],
  ["/last-name-generator", lnSrc],
  ["/topics/random-questions-to-ask-friends", `${friendsTitle} ${friendsDesc} ${friendsArticle.heroTitle} ${friendsArticle.heroSubtitle}`],
  ["/question-of-the-day/christmas", `${xmasTitle} ${xmasDesc} ${CHRISTMAS_QOTD_CONFIG.title} ${CHRISTMAS_QOTD_CONFIG.subtitle}`],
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
  `PASS Wave-44 (#1913): /wheel-of-names (${wheelTitle.length}/${wheelDesc.length}), /random-country-generator (${countryTitle.length}/${countryDesc.length}), /last-name-generator (${lnTitle.length}/${lnDesc.length}), /topics/random-questions-to-ask-friends (${friendsTitle.length}/${friendsDesc.length}), /question-of-the-day/christmas (${xmasTitle.length}/${xmasDesc.length}) OK`,
);
