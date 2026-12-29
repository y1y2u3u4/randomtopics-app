// 2026-12-19 Item #1839 Mediavine Wave-35 0-new-page CTR rescue regression:
// 1) Verifies strict 0-new-page in-place Title (EN/TR 50-58 chars <=60, JA <=32 chars),
//    Meta Description (EN/TR 140-148 chars <=155, JA 70-80 chars), H1, above-the-fold
//    interactive hook & FAQ upgrades on 5 high-impression low-CTR / surging pages:
//    - /wheel-of-names (GSC 8,718 imp / 69 clicks / 0.8% CTR / pos 6.4 / +279.7 weekly potential)
//    - /random-country-generator (GSC 3,483 imp / 21 clicks / 0.6% CTR / pos 7.8 / +118.3 weekly potential)
//    - /question-of-the-day/christmas (GSC 3.7x surge 2,628 imp / 40 clicks + Bing 375 imp)
//    - /tr/bu-mu-su-mu (TR 3.7x surge 1,257 imp / 34 clicks)
//    - /ja/gesture-game-odai (JA NEW surge 769 imp / 32 clicks + Bing rising)
// 2) Guardrails: strict 0 new pages, Mediavine tag + PR #419 CLS reservation
//    (xl:max-w-[calc(100%-332px)]) intact, single FAQPage JSON-LD, native <a href>,
//    canonical & hreflang intact, /ads.txt 301 intact, 0 popunder/Adsterra/AdSense.
import { titleLength } from './lib/long-title-exceptions.mjs';
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { load } from "./lib/load-typescript.mjs";

const read = (p) => readFileSync(p, "utf8");
const sitemap = load("src/app/sitemap.ts").default;
const sitemapUrls = new Set(sitemap().map((e) => e.url));
const { COUNTRIES } = load("src/data/geo/countries.ts");
const { CHRISTMAS_QOTD_CONFIG } = load("src/data/seasonalQotd.ts");
const { TR_BATCH1 } = load("src/data/localePages/tr.batch1.ts");
const { JA_BATCH1 } = load("src/data/localePages/ja.batch1.ts");

assert.equal(COUNTRIES.length, 195, `COUNTRIES expected 195, got ${COUNTRIES.length}`);
assert.equal(CHRISTMAS_QOTD_CONFIG.items.length, 40, `CHRISTMAS_QOTD_CONFIG expected 40, got ${CHRISTMAS_QOTD_CONFIG.items.length}`);
assert.equal(JA_BATCH1.length, 2, `JA_BATCH1 must stay 2 (0 new JA pages), got ${JA_BATCH1.length}`);

const extractConst = (src, name) => {
  const m = src.match(new RegExp(`const ${name} =\\s*(?:"([^"]+)"|\\n\\s*"([^"]+)");`, "s"));
  assert.ok(m, `Missing const ${name}`);
  return m[1] ?? m[2];
};

// Shared shells Mediavine + CLS + single FaqSchema guardrails
for (const [label, file] of [
  ["GeneratorPageShell", "src/components/generators/GeneratorPageShell.tsx"],
  ["PremiumCollectionPage", "src/components/PremiumCollectionPage.tsx"],
]) {
  const s = read(file);
  assert.match(s, /<article\b[^>]*mv-article-body/, `${label} missing mv-article-body`);
  assert.ok(s.includes("<ToolSidebar"), `${label} missing <ToolSidebar>`);
  assert.ok(s.includes("xl:max-w-[calc(100%-332px)]"), `${label} missing CLS reservation`);
  assert.equal((s.match(/<FaqSchema\b/g) || []).length, 1, `${label} must mount single <FaqSchema>`);
}
const localeShellSrc = read("src/components/LocaleToolPage.tsx");
assert.match(localeShellSrc, /<article\b[^>]*mv-article-body/, "LocaleToolPage missing mv-article-body");
assert.equal((localeShellSrc.match(/<FaqSchema\b/g) || []).length, 1, "LocaleToolPage must mount single <FaqSchema>");
assert.ok(!localeShellSrc.includes("next/link"), "LocaleToolPage must use native <a href>");

// 1. /wheel-of-names
const wheelSrc = read("src/app/wheel-of-names/page.tsx");
const wheelTitle = extractConst(wheelSrc, "TITLE");
const wheelDesc = extractConst(wheelSrc, "DESCRIPTION");
assert.ok(titleLength(wheelTitle) >= 50 && titleLength(wheelTitle) <= 58, `/wheel-of-names title ${titleLength(wheelTitle)}/50-58: ${wheelTitle}`);
assert.ok(wheelDesc.length >= 140 && wheelDesc.length <= 148, `/wheel-of-names desc ${wheelDesc.length}/140-148: ${wheelDesc}`);
assert.ok(wheelTitle.startsWith("Wheel of Names:"), `/wheel-of-names title prefix: ${wheelTitle}`);
assert.match(wheelSrc, /title:\s*\{\s*absolute:\s*TITLE\s*\}/, "/wheel-of-names must use title.absolute");
for (const h of ["Free Random Name Picker", "1 Click"]) {
  assert.ok(wheelTitle.includes(h), `/wheel-of-names title missing "${h}" -> ${wheelTitle}`);
}
for (const h of ["spin this free wheel of names random name picker", "200 names", "csv", "set weights", "1 click", "remove winners", "no login"]) {
  assert.ok(wheelDesc.toLowerCase().includes(h), `/wheel-of-names desc missing "${h}" -> ${wheelDesc}`);
}
assert.ok(wheelSrc.includes('heading={["Wheel of Names:", "Free Random Name Picker (Spin in 1 Click)"]}'), "/wheel-of-names H1 mismatch");
assert.ok(wheelSrc.includes("Paste up to 200 names (or import a CSV)"), "/wheel-of-names ATF hook mismatch");
assert.ok(wheelSrc.includes("compactHeroOnMobile"), "/wheel-of-names compactHeroOnMobile intact");
assert.ok(wheelSrc.includes('updated="2026-12-21"'), "/wheel-of-names updated date mismatch");
assert.equal((wheelSrc.match(/<FaqSchema\b/g) || []).length, 0, "/wheel-of-names delegates <FaqSchema> to GeneratorPageShell");
assert.ok(!wheelSrc.includes("next/link"), "/wheel-of-names must use native <a href>");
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
for (const h of ["pick 1–20 of 195 un countries in 1 click", "195 un countries", "1 click", "continent filter", "flag, capital, world map", "no repeats", "no login"]) {
  assert.ok(countryDesc.toLowerCase().includes(h), `/random-country-generator desc missing "${h}" -> ${countryDesc}`);
}
assert.ok(countrySrc.includes('heading={["Random Country Generator:", "Pick 1–20 of 195 Countries, Flags & Map"]}'), "/random-country-generator H1 mismatch");
assert.ok(countrySrc.includes("Pick 1 to 20 random countries in 1 click"), "/random-country-generator ATF hook mismatch");
assert.ok(countrySrc.includes("compactHeroOnMobile"), "/random-country-generator compactHeroOnMobile intact");
assert.ok(countrySrc.includes('updated="2026-12-21"'), "/random-country-generator updated date mismatch");
assert.equal((countrySrc.match(/<FaqSchema\b/g) || []).length, 0, "/random-country-generator delegates <FaqSchema> to GeneratorPageShell");
assert.ok(!countrySrc.includes("next/link"), "/random-country-generator must use native <a href>");
assert.ok(sitemapUrls.has("https://randomtopics.app/random-country-generator"), "/random-country-generator missing from sitemap");

// 3. /question-of-the-day/christmas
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
assert.ok(CHRISTMAS_QOTD_CONFIG.subtitle.length <= 150 && CHRISTMAS_QOTD_CONFIG.subtitle.includes("Christmas themed question of the day (Christmas edition)"), "/question-of-the-day/christmas subtitle mismatch");
assert.equal(CHRISTMAS_QOTD_CONFIG.updated, "2026-12-22");
assert.equal(CHRISTMAS_QOTD_CONFIG.faqSchema, true);
assert.ok(CHRISTMAS_QOTD_CONFIG.faq.length >= 13);
assert.equal((xmasPageSrc.match(/<FaqSchema\b/g) || []).length, 0, "/question-of-the-day/christmas delegates <FaqSchema> to PremiumCollectionPage");
assert.ok(sitemapUrls.has("https://randomtopics.app/question-of-the-day/christmas"), "/question-of-the-day/christmas missing from sitemap");

// 4. /tr/bu-mu-su-mu
const trPage = TR_BATCH1.find((p) => p.path === "/tr/bu-mu-su-mu");
assert.ok(trPage, "Missing /tr/bu-mu-su-mu in TR_BATCH1");
const trTotal = trPage.groups.reduce((n, g) => n + g.topics.length, 0);
assert.equal(trTotal, 70, `/tr/bu-mu-su-mu total expected 70, got ${trTotal}`);
const trTitle = trPage.metaTitle.replaceAll("{n}", String(trTotal));
const trDesc = trPage.description.replaceAll("{n}", String(trTotal));
const trLead = trPage.lead.replaceAll("{n}", String(trTotal));
assert.ok(trTitle.length >= 50 && trTitle.length <= 58, `/tr/bu-mu-su-mu title ${trTitle.length}/50-58: ${trTitle}`);
assert.ok(trDesc.length >= 140 && trDesc.length <= 148, `/tr/bu-mu-su-mu desc ${trDesc.length}/140-148: ${trDesc}`);
assert.ok(trTitle.startsWith("O mu Bu mu?"), `/tr/bu-mu-su-mu title prefix: ${trTitle}`);
for (const h of ["70 Komik Soru Oyna", "Bu mu Şu mu", "Ücretsiz"]) {
  assert.ok(trTitle.includes(h), `/tr/bu-mu-su-mu title missing "${h}" -> ${trTitle}`);
}
for (const h of ["o mu bu mu", "bu mu şu mu", "hemen oyna", "5 kategoride", "70 en komik soru", "arkadaşlar, sevgililer", "tek tıkla", "ücretsiz, üyeliksiz"]) {
  assert.ok(trDesc.toLowerCase().includes(h), `/tr/bu-mu-su-mu desc missing "${h}" -> ${trDesc}`);
}
assert.equal(trPage.title, "O mu Bu mu? 70 En Komik Soru Oyna — Bu mu Şu mu (Ücretsiz)");
assert.ok(trLead.startsWith("Tek tıkla hemen oyna!") && trLead.includes("üyeliksiz"), `/tr/bu-mu-su-mu lead: ${trLead}`);
assert.equal(trPage.faq.length, 8);
assert.ok(sitemapUrls.has("https://randomtopics.app/tr/bu-mu-su-mu"), "/tr/bu-mu-su-mu missing from sitemap");

// 5. /ja/gesture-game-odai
const gesture = JA_BATCH1.find((p) => p.path === "/ja/gesture-game-odai");
assert.ok(gesture, "Missing /ja/gesture-game-odai in JA_BATCH1");
const gestureTotal = gesture.groups.reduce((n, g) => n + g.topics.length, 0);
assert.equal(gestureTotal, 154, `/ja/gesture-game-odai total expected 154, got ${gestureTotal}`);
const gestureTitle = gesture.metaTitle.replaceAll("{n}", String(gestureTotal));
const gestureDesc = gesture.description.replaceAll("{n}", String(gestureTotal));
const gestureLead = gesture.lead.replaceAll("{n}", String(gestureTotal));
assert.ok(gestureTitle.length <= 32, `/ja/gesture-game-odai title ${gestureTitle.length}/32: ${gestureTitle}`);
assert.ok(gestureDesc.length >= 70 && gestureDesc.length <= 80, `/ja/gesture-game-odai desc ${gestureDesc.length}/70-80: ${gestureDesc}`);
assert.ok(gestureTitle.startsWith("ジェスチャーゲーム お題 154選"), `/ja/gesture-game-odai title prefix: ${gestureTitle}`);
for (const h of ["【無料】", "面白い一覧＆ランダム"]) {
  assert.ok(gestureTitle.includes(h), `/ja/gesture-game-odai title missing "${h}" -> ${gestureTitle}`);
}
for (const h of ["ジェスチャーゲームのお題154選", "無料1タップランダム出題", "全7ジャンル一覧", "面白い・簡単〜難しい上級", "忘年会・飲み会", "登録不要"]) {
  assert.ok(gestureDesc.includes(h), `/ja/gesture-game-odai desc missing "${h}" -> ${gestureDesc}`);
}
assert.equal(gesture.title, "ジェスチャーゲーム お題 154選【無料】面白い・簡単〜難しい一覧＆1タップランダム出題");
assert.ok(gestureLead.startsWith("「お題を出す」を1タップするだけで今すぐ無料ランダム出題") && gestureLead.includes("忘年会・飲み会"), `/ja/gesture-game-odai lead: ${gestureLead}`);
assert.equal(gesture.faq.length, 8);
assert.ok(sitemapUrls.has("https://randomtopics.app/ja/gesture-game-odai"), "/ja/gesture-game-odai missing from sitemap");

// Uniqueness + Mediavine + ads.txt + 0-popunder guardrails
const allTitles = [wheelTitle, countryTitle, xmasTitle, trTitle, gestureTitle];
assert.equal(new Set(allTitles.map((t) => t.toLowerCase())).size, 5, "All 5 Wave-35 titles must be unique");

const BANNED = /adsterra|popunder|googlesyndication|adsbygoogle/i;
for (const [label, src] of [
  ["/wheel-of-names", wheelSrc],
  ["/random-country-generator", countrySrc],
  ["/question-of-the-day/christmas", xmasPageSrc],
  ["/tr/bu-mu-su-mu", `${trTitle} ${trDesc} ${trLead}`],
  ["/ja/gesture-game-odai", `${gestureTitle} ${gestureDesc} ${gestureLead}`],
]) {
  assert.doesNotMatch(src, BANNED, `${label}: forbidden ad pattern`);
}

const layoutSrc = read("src/app/layout.tsx");
assert.ok(
  layoutSrc.includes("//scripts.mediavine.com/tags/51520d4c-eae4-4841-abd8-a6bdbba1f11d.js"),
  "Mediavine script tag must remain intact in src/app/layout.tsx",
);
assert.ok(!existsSync("public/ads.txt"), "public/ads.txt must stay absent so /ads.txt 301 redirect works");

console.log(
  `PASS Wave-35 (#1839): /wheel-of-names (${wheelTitle.length}/${wheelDesc.length}), /random-country-generator (${countryTitle.length}/${countryDesc.length}), /question-of-the-day/christmas (${xmasTitle.length}/${xmasDesc.length}), /tr/bu-mu-su-mu (${trTitle.length}/${trDesc.length}), /ja/gesture-game-odai (${gestureTitle.length}/${gestureDesc.length}) OK`,
);
