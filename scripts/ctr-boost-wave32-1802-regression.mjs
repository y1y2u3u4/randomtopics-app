// 2026-12-19 Item #1802 Mediavine Wave-32 0-new-page CTR rescue & cross-link regression:
// 1) Original 4 prompt slots (/random-number-generator, /de/frage-des-tages, /what-should-i-eat,
//    /random-date-generator) were either already optimized in Wave-23 (fea5f32, 2026-12-18) or
//    non-existent (/what-should-i-eat). Per Item #1802 replacement rule, all 4 slots are replaced
//    with untouched, real existing high-impr Bing-exclusive pages from 2026-12-18 bing-diff (Section 3B):
//    - /heads-or-tails (Bing: heads or tails 545 NEW + heads or tails flip 188 + heads and tails 87 = 820 imp)
//    - /number-randomizer (Bing: 1 or 2 285 imp + number generator 1-100 49 NEW = 334 imp)
//    - /food-wheel (Bing: what should i eat 102 NEW pos 3.0 + random food generator 43 NEW = 145 imp)
//    - /funny-question-of-the-day (Bing: question of the day funny 135 imp pos 4.0)
// 2) Verifies front-loaded Title (50-58 chars, title.absolute, no brand suffix), tight Meta Description
//    (140-148 chars), aligned H1 & ATF subtitle, synchronized visible FAQ + single FAQPage JSON-LD,
//    fresh 2026-12-19 date, 100% native <a href> navigation (0 next/link), and verified cross-links.
// 3) Guardrails: strict 0 new pages, Mediavine tag + PR #419 CLS reservation
//    (xl:max-w-[calc(100%-332px)]) intact, canonical & hreflang intact, /ads.txt 301 intact,
//    0 popunder/Adsterra/AdSense, 0 YMYL content.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { load } from "./lib/load-typescript.mjs";

const read = (p) => readFileSync(p, "utf8");

const { WHEEL_TEMPLATES } = load("src/data/wheelTemplates.ts");
const { FUNNY_QOTD_CONFIG } = load("src/data/premiumFunnyQotd.ts");
const { NEXT_STEPS } = load("src/data/nextCards.ts");
const sitemap = load("src/app/sitemap.ts").default;
const sitemapUrls = new Set(sitemap().map((e) => e.url));

const extractConst = (src, name) => {
  const m = src.match(new RegExp(`const ${name} =\\s*(?:"([^"]+)"|\\n\\s*"([^"]+)");`, "s"));
  assert.ok(m, `Missing const ${name}`);
  return m[1] ?? m[2];
};

// Shared shells: Mediavine + CLS + single FAQPage + native <a> guardrails
const genShellSrc = read("src/components/generators/GeneratorPageShell.tsx");
const wheelShellSrc = read("src/components/generators/WheelTemplatePage.tsx");
const premiumShellSrc = read("src/components/PremiumCollectionPage.tsx");

for (const [label, src] of [
  ["GeneratorPageShell", genShellSrc],
  ["PremiumCollectionPage", premiumShellSrc],
]) {
  assert.match(src, /<article\b[^>]*mv-article-body/, `${label} missing <article ... mv-article-body>`);
  assert.ok(src.includes("<ToolSidebar"), `${label} missing <ToolSidebar>`);
  assert.ok(src.includes("TOOL_DESKTOP_SHELL_CLASS"), `${label} missing TOOL_DESKTOP_SHELL_CLASS`);
  assert.ok(src.includes("xl:max-w-[calc(100%-332px)]"), `${label} missing PR #419 CLS reservation`);
  assert.ok(src.includes("getMainSemanticClassName"), `${label} missing Mediavine semantic main class`);
  assert.equal((src.match(/<FaqSchema\b/g) || []).length, 1, `${label} must mount exactly one <FaqSchema>`);
}
assert.ok(!wheelShellSrc.includes("next/link"), "WheelTemplatePage must use native <a href> for Mediavine full-document loads");
assert.ok(!premiumShellSrc.includes("next/link"), "PremiumCollectionPage must use native <a href> for Mediavine full-document loads");

// 1. /heads-or-tails
const headsSrc = read("src/app/heads-or-tails/page.tsx");
const headsTitle = extractConst(headsSrc, "TITLE");
const headsDesc = extractConst(headsSrc, "DESCRIPTION");
assert.ok(headsTitle.length >= 50 && headsTitle.length <= 58, `/heads-or-tails title ${headsTitle.length}/50-58: ${headsTitle}`);
assert.ok(headsDesc.length >= 140 && headsDesc.length <= 148, `/heads-or-tails desc ${headsDesc.length}/140-148: ${headsDesc}`);
assert.ok(headsTitle.startsWith("Heads or Tails Flip:"), `/heads-or-tails title prefix: ${headsTitle}`);
assert.ok(!headsTitle.includes("| RandomTopics") && !headsTitle.includes("| Random Topics"), "/heads-or-tails must not append brand suffix");
assert.match(headsSrc, /title:\s*\{\s*absolute:\s*TITLE\s*\}/, "/heads-or-tails must use title.absolute");
for (const h of ["Heads or Tails Flip", "Free", "Instant", "50/50", "No Login"]) {
  assert.ok(headsTitle.includes(h), `/heads-or-tails title missing "${h}" -> ${headsTitle}`);
}
for (const h of ["heads or tails?", "50/50", "heads or tails flip", "1 click", "heads and tails", "best of 3, 5 or 7", "live streaks", "no signup"]) {
  assert.ok(headsDesc.toLowerCase().includes(h), `/heads-or-tails desc missing "${h}" -> ${headsDesc}`);
}
assert.ok(headsSrc.includes('heading={["Heads or Tails", "Flip Online (50/50)"]}'), "/heads-or-tails H1 mismatch");
assert.ok(headsSrc.includes("compactHeroOnMobile"), "/heads-or-tails must enable compactHeroOnMobile");
assert.ok(headsSrc.includes('updated="2026-12-19"'), "/heads-or-tails updated must be 2026-12-19");
assert.ok(headsSrc.includes("How do I do an instant heads or tails flip online with no login?"), "/heads-or-tails missing Wave-32 FAQ");
assert.ok(!headsSrc.includes("next/link"), "/heads-or-tails must use native <a href>");
assert.equal((headsSrc.match(/<FaqSchema\b/g) || []).length, 0, "/heads-or-tails must rely on GeneratorPageShell FaqSchema");
for (const href of [
  "/coin-flip",
  "/decision-maker",
  "/wheel-of-names",
  "/scattergories-list-generator",
  "/question-of-the-day",
  "/flip-a-coin",
  "/toss-a-coin",
  "/yes-or-no-wheel",
  "/dice-roller",
  "/1-or-2",
  "/number-randomizer",
  "/magic-8-ball",
  "/picker-wheel",
]) {
  assert.ok(headsSrc.includes(`"${href}"`), `/heads-or-tails missing cross-link ${href}`);
  assert.ok(sitemapUrls.has(`https://randomtopics.app${href}`), `/heads-or-tails cross-link ${href} missing from sitemap`);
}
assert.ok(headsSrc.includes("alternates: { canonical: PATH, languages: hreflangAlternates(PATH) }"), "/heads-or-tails canonical/hreflang intact");
assert.ok(sitemapUrls.has("https://randomtopics.app/heads-or-tails"), "/heads-or-tails missing from sitemap");
console.log(`PASS /heads-or-tails: title=${headsTitle.length}/58 desc=${headsDesc.length}/148 native-a+FAQPage+Mediavine+CLS=OK`);

// 2. /number-randomizer
const numSrc = read("src/app/number-randomizer/page.tsx");
const numTitle = extractConst(numSrc, "TITLE");
const numDesc = extractConst(numSrc, "META_DESCRIPTION");
assert.ok(numTitle.length >= 50 && numTitle.length <= 58, `/number-randomizer title ${numTitle.length}/50-58: ${numTitle}`);
assert.ok(numDesc.length >= 140 && numDesc.length <= 148, `/number-randomizer desc ${numDesc.length}/140-148: ${numDesc}`);
assert.ok(numTitle.startsWith("Pick a Number:"), `/number-randomizer title prefix: ${numTitle}`);
assert.ok(!numTitle.includes("| RandomTopics") && !numTitle.includes("| Random Topics"), "/number-randomizer must not append brand suffix");
assert.match(numSrc, /title:\s*\{\s*absolute:\s*TITLE\s*\}/, "/number-randomizer must use title.absolute");
for (const h of ["Pick a Number", "1–100", "1–10", "1 or 2", "RNG", "Free", "No Login"]) {
  assert.ok(numTitle.includes(h), `/number-randomizer title missing "${h}" -> ${numTitle}`);
}
for (const h of ["pick a number", "1 click", "number generator 1–100", "1–10 rng", "1 or 2", "raffle", "no repeats", "csv", "no signup"]) {
  assert.ok(numDesc.toLowerCase().includes(h), `/number-randomizer desc missing "${h}" -> ${numDesc}`);
}
assert.ok(numSrc.includes('heading={["Pick a Number Randomizer:", "1–10, 1–100 & 1 or 2"]}'), "/number-randomizer H1 mismatch");
assert.ok(numSrc.includes("compactHeroOnMobile"), "/number-randomizer must enable compactHeroOnMobile");
assert.ok(numSrc.includes('updated="2026-12-19"'), "/number-randomizer updated must be 2026-12-19");
assert.ok(numSrc.includes("How does the number generator 1–100 work for raffles, games, and classroom draws?"), "/number-randomizer missing Wave-32 FAQ");
assert.ok(!numSrc.includes("next/link"), "/number-randomizer must use native <a href>");
assert.equal((numSrc.match(/<FaqSchema\b/g) || []).length, 0, "/number-randomizer must rely on GeneratorPageShell FaqSchema");
assert.equal(NEXT_STEPS["/number-randomizer"]?.next.href, "/1-or-2", "/number-randomizer NEXT_STEPS must link to /1-or-2");
for (const href of [
  "/random-name-picker",
  "/random-letter-generator",
  "/random-team-generator",
  "/spin-the-wheel",
  "/decision-maker",
  "/random-number-generator",
  "/1-or-2",
  "/heads-or-tails",
  "/coin-flip",
  "/dice-roller",
  "/wheel-of-names",
  "/random-date-generator",
  "/yes-or-no-wheel",
]) {
  assert.ok(numSrc.includes(`"${href}"`), `/number-randomizer missing cross-link ${href}`);
  assert.ok(sitemapUrls.has(`https://randomtopics.app${href}`), `/number-randomizer cross-link ${href} missing from sitemap`);
}
assert.ok(numSrc.includes("alternates: { canonical: PATH, languages: hreflangAlternates(PATH) }"), "/number-randomizer canonical/hreflang intact");
assert.ok(sitemapUrls.has("https://randomtopics.app/number-randomizer"), "/number-randomizer missing from sitemap");
console.log(`PASS /number-randomizer: title=${numTitle.length}/58 desc=${numDesc.length}/148 native-a+FAQPage+Mediavine+CLS=OK`);

// 3. /food-wheel
const foodWheel = WHEEL_TEMPLATES.find((t) => t.slug === "food-wheel");
assert.ok(foodWheel, "Missing food-wheel in WHEEL_TEMPLATES");
const foodTitle = foodWheel.title;
const foodDesc = foodWheel.description;
assert.ok(foodTitle.length >= 50 && foodTitle.length <= 58, `/food-wheel title ${foodTitle.length}/50-58: ${foodTitle}`);
assert.ok(foodDesc.length >= 140 && foodDesc.length <= 148, `/food-wheel desc ${foodDesc.length}/140-148: ${foodDesc}`);
assert.ok(foodTitle.startsWith("What Should I Eat?"), `/food-wheel title prefix: ${foodTitle}`);
assert.ok(!foodTitle.includes("| RandomTopics") && !foodTitle.includes("| Random Topics"), "/food-wheel must not append brand suffix");
for (const h of ["What Should I Eat?", "Free", "Food Wheel", "Random Meal Picker"]) {
  assert.ok(foodTitle.includes(h), `/food-wheel title missing "${h}" -> ${foodTitle}`);
}
for (const h of ["what should i eat?", "free food wheel", "random food generator", "dinner, lunch & takeout", "edit dishes", "weights", "no login"]) {
  assert.ok(foodDesc.toLowerCase().includes(h), `/food-wheel desc missing "${h}" -> ${foodDesc}`);
}
assert.deepEqual(foodWheel.heading, ["What Should I Eat?", "Free Food Wheel"], "/food-wheel H1 mismatch");
assert.equal(foodWheel.updated, "2026-12-19", "/food-wheel updated must be 2026-12-19");
assert.equal(foodWheel.compactHeroOnMobile, true, "/food-wheel must enable compactHeroOnMobile");
assert.ok(foodWheel.faq.length >= 6, `/food-wheel faq expected >=6, got ${foodWheel.faq.length}`);
assert.ok(
  foodWheel.faq.some((f) => f.question.includes("Can I use this food wheel as a random food generator for dinner, lunch, or takeout?")),
  "/food-wheel missing Wave-32 FAQ",
);
const foodInShortWords = foodWheel.inShort.trim().split(/\s+/).length;
assert.ok(foodInShortWords >= 40 && foodInShortWords <= 80, `/food-wheel inShort words ${foodInShortWords}/40-80`);
assert.equal(NEXT_STEPS["/food-wheel"]?.next.href, "/random-food-generator", "/food-wheel NEXT_STEPS must link to /random-food-generator");
for (const href of [
  "/random-food-generator",
  "/decision-maker",
  "/picker-wheel",
  "/yes-or-no-wheel",
  "/date-ideas-generator",
  "/heads-or-tails",
  "/this-or-that",
  "/would-you-rather",
  "/categories/food-travel",
]) {
  assert.ok(foodWheel.related.some((r) => r.href === href), `/food-wheel missing related cross-link ${href}`);
  assert.ok(sitemapUrls.has(`https://randomtopics.app${href}`), `/food-wheel cross-link ${href} missing from sitemap`);
}
assert.ok(sitemapUrls.has("https://randomtopics.app/food-wheel"), "/food-wheel missing from sitemap");
console.log(`PASS /food-wheel: title=${foodTitle.length}/58 desc=${foodDesc.length}/148 faq=${foodWheel.faq.length} native-a+FAQPage+CLS=OK`);

// 4. /funny-question-of-the-day
const funnyPageSrc = read("src/app/funny-question-of-the-day/page.tsx");
const funnyTitle = FUNNY_QOTD_CONFIG.metaTitle;
const funnyDesc = FUNNY_QOTD_CONFIG.metaDescription;
assert.ok(funnyTitle.length >= 50 && funnyTitle.length <= 58, `/funny-question-of-the-day title ${funnyTitle.length}/50-58: ${funnyTitle}`);
assert.ok(funnyDesc.length >= 140 && funnyDesc.length <= 148, `/funny-question-of-the-day desc ${funnyDesc.length}/140-148: ${funnyDesc}`);
assert.ok(funnyTitle.startsWith("Funny Question of the Day:"), `/funny-question-of-the-day title prefix: ${funnyTitle}`);
assert.ok(!funnyTitle.includes("| RandomTopics") && !funnyTitle.includes("| Random Topics"), "/funny-question-of-the-day must not append brand suffix");
assert.match(funnyPageSrc, /title:\s*\{\s*absolute:\s*config\.metaTitle\s*\}/, "/funny-question-of-the-day must use title.absolute");
for (const h of ["Funny Question of the Day:", "100 Free Prompts", "Generator"]) {
  assert.ok(funnyTitle.includes(h), `/funny-question-of-the-day title missing "${h}" -> ${funnyTitle}`);
}
for (const h of ["funny question of the day?", "100 clean daily funny prompts", "work, kids, students & parties", "1-click picker", "weekly plan", "no login"]) {
  assert.ok(funnyDesc.toLowerCase().includes(h), `/funny-question-of-the-day desc missing "${h}" -> ${funnyDesc}`);
}
assert.equal(FUNNY_QOTD_CONFIG.title, "Funny Question of the Day: 100 Free Daily Prompts", "/funny-question-of-the-day H1 mismatch");
assert.equal(FUNNY_QOTD_CONFIG.updated, "2026-12-19", "/funny-question-of-the-day updated must be 2026-12-19");
assert.equal(FUNNY_QOTD_CONFIG.faqSchema, true, "/funny-question-of-the-day must emit FAQPage JSON-LD");
assert.equal(FUNNY_QOTD_CONFIG.faq.length, 6, `/funny-question-of-the-day faq expected 6, got ${FUNNY_QOTD_CONFIG.faq.length}`);
assert.ok(
  FUNNY_QOTD_CONFIG.faq.some((f) => f.question.includes("How can I get a fresh question of the day funny prompt every day without repeats?")),
  "/funny-question-of-the-day missing Wave-32 Bing FAQ",
);
assert.equal(NEXT_STEPS["/funny-question-of-the-day"]?.next.href, "/would-you-rather", "/funny-question-of-the-day NEXT_STEPS must link to /would-you-rather");
for (const href of [
  "/question-of-the-day-for-students",
  "/question-of-the-day-for-work",
  "/question-of-the-day/christmas",
  "/funny",
  "/topics/funny-conversation-topics",
  "/would-you-rather",
  "/icebreaker-questions",
]) {
  assert.ok(FUNNY_QOTD_CONFIG.relatedLinks.some((r) => r.href === href), `/funny-question-of-the-day missing related cross-link ${href}`);
  assert.ok(sitemapUrls.has(`https://randomtopics.app${href}`), `/funny-question-of-the-day cross-link ${href} missing from sitemap`);
}
assert.ok(sitemapUrls.has("https://randomtopics.app/funny-question-of-the-day"), "/funny-question-of-the-day missing from sitemap");
console.log(`PASS /funny-question-of-the-day: title=${funnyTitle.length}/58 desc=${funnyDesc.length}/148 faq=${FUNNY_QOTD_CONFIG.faq.length} faqSchema=true native-a=OK`);

// Uniqueness + Mediavine + ads.txt + 0-popunder + 0-YMYL guardrails
const allTitles = [headsTitle, numTitle, foodTitle, funnyTitle];
assert.equal(new Set(allTitles.map((t) => t.toLowerCase())).size, 4, "All 4 Wave-32 titles must be unique");

const BANNED_AD = /popunder|window\.open\s*\([^)]*blank|adsterra|adsbygoogle|doubleclick\.net|googlesyndication/i;
const BANNED_YMYL = /\b(medical advice|diagnose|prescription|tax advice|legal advice|investment advice)\b/i;
for (const [label, src] of [
  ["/heads-or-tails", headsSrc],
  ["/number-randomizer", numSrc],
  ["/food-wheel", `${foodTitle} ${foodDesc} ${foodWheel.intro} ${foodWheel.inShort} ${foodWheel.faq.map((f) => `${f.question} ${f.answer}`).join(" ")}`],
  ["/funny-question-of-the-day", `${funnyTitle} ${funnyDesc} ${FUNNY_QOTD_CONFIG.subtitle} ${FUNNY_QOTD_CONFIG.faq.map((f) => `${f.question} ${f.answer}`).join(" ")}`],
]) {
  assert.doesNotMatch(src, BANNED_AD, `${label}: forbidden ad/popunder pattern`);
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

console.log("PASS Item #1802 Wave-32 4-page 0-new-page CTR rescue & guardrails verified");
