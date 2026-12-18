// 2026-12-18 Item #1753 Mediavine Wave-21 0-new-page CTR rescue regression:
// 1) All 4 GSC x Bing surging pages (~3,650 surging impressions, 0 overlap with Wave-17/18/19/20)
//    verified for exact front-loaded search intent Title (EN/TR 50-58 chars, JA <=32 chars, no brand suffix),
//    tight Meta Description (EN/TR 140-148 chars, JA 70-80 chars), aligned H1 & ATF direct-answer copy,
//    synchronized visible FAQ + single FAQPage JSON-LD, fresh 2026-12-18 / Aralık 2026 / 2026年12月 date,
//    and same-language related tool cross-links:
//    - /tr/bu-mu-su-mu (TR "o mu bu mu" 1,280 imp NEW, 35 clicks, pos 6.9; 70 choices across 5 categories)
//    - /nickname-generator (EN "nickname" 1,172 imp NEW, 15 clicks, pos 7.6; 150 curated + 50 custom)
//    - /ja/gesture-game-odai (JA "ジェスチャーゲーム お題" 749 imp NEW + Bing 43, 34 clicks, pos 8.0; 154 topics, 7 genres)
//    - /woman-name-generator (EN "random girl name generator" 410 imp NEW, 5 clicks, pos 7.3; 237 real names, 15 cultures)
// 2) Guardrails: strict 0 new pages, Mediavine tag + PR #419 CLS reservation
//    (xl:max-w-[calc(100%-332px)]) intact, canonical & hreflang intact,
//    /ads.txt 301 intact, 0 popunder/Adsterra/AdSense, 0 YMYL content.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { load } from "./lib/load-typescript.mjs";

const read = (p) => readFileSync(p, "utf8");

const { TR_BATCH1 } = load("src/data/localePages/tr.batch1.ts");
const { TR_PAGES, trCopy } = load("src/data/trPageCopy.ts");
const { JA_BATCH1 } = load("src/data/localePages/ja.batch1.ts");
const { JA_SIBLINGS, jaCopy } = load("src/data/jaPageCopy.ts");
const { tryNextFor, siblingsFor } = load("src/lib/localePageRegistry.ts");
const { CURATED_NICKNAMES, NICKNAME_STYLES, generatePersonalizedNicknames } = load("src/data/nicknameIdeas.ts");
const { WOMAN_NAMES, WOMAN_ORIGINS, womanGenerator } = load("src/lib/generators/womanNames.ts");
const sitemap = load("src/app/sitemap.ts").default;
const sitemapUrls = new Set(sitemap().map((e) => e.url));

assert.equal(CURATED_NICKNAMES.length, 150, `CURATED_NICKNAMES expected 150, got ${CURATED_NICKNAMES.length}`);
assert.equal(NICKNAME_STYLES.length, 5, `NICKNAME_STYLES expected 5, got ${NICKNAME_STYLES.length}`);
assert.equal(generatePersonalizedNicknames("Alex", "all").length, 50, "Custom nickname blender expected 50 picks");
assert.equal(WOMAN_NAMES.length, 237, `WOMAN_NAMES expected 237, got ${WOMAN_NAMES.length}`);
assert.equal(WOMAN_ORIGINS.length, 15, `WOMAN_ORIGINS expected 15, got ${WOMAN_ORIGINS.length}`);
assert.equal(womanGenerator.poolSize({}), 2370, `womanGenerator.poolSize({}) expected 2370, got ${womanGenerator.poolSize({})}`);
assert.equal(JA_BATCH1.length, 2, `JA_BATCH1 must stay 2 (0 new JA pages), got ${JA_BATCH1.length}`);

const extractConst = (src, name) => {
  const m = src.match(new RegExp(`const ${name} =\\s*(?:"([^"]+)"|\\n\\s*"([^"]+)");`, "s"));
  assert.ok(m, `Missing const ${name}`);
  return m[1] ?? m[2];
};

// Shared shell Mediavine + CLS + single FAQPage guardrails
const genShellSrc = read("src/components/generators/GeneratorPageShell.tsx");
const localeShellSrc = read("src/components/LocaleToolPage.tsx");

assert.match(genShellSrc, /<article\b[^>]*mv-article-body/, "GeneratorPageShell missing <article ... mv-article-body>");
assert.ok(genShellSrc.includes("<ToolSidebar"), "GeneratorPageShell missing <ToolSidebar>");
assert.ok(genShellSrc.includes("TOOL_DESKTOP_SHELL_CLASS"), "GeneratorPageShell missing TOOL_DESKTOP_SHELL_CLASS");
assert.ok(genShellSrc.includes("xl:max-w-[calc(100%-332px)]"), "GeneratorPageShell missing PR #419 CLS reservation");
assert.ok(genShellSrc.includes("getMainSemanticClassName"), "GeneratorPageShell missing Mediavine semantic main class");
assert.equal((genShellSrc.match(/<FaqSchema\b/g) || []).length, 1, "GeneratorPageShell must mount exactly one <FaqSchema>");

assert.match(localeShellSrc, /<article\b[^>]*mv-article-body/, "LocaleToolPage missing <article ... mv-article-body>");
assert.ok(localeShellSrc.includes("getMainSemanticClassName"), "LocaleToolPage missing Mediavine semantic main class");
assert.equal((localeShellSrc.match(/<FaqSchema\b/g) || []).length, 1, "LocaleToolPage must mount exactly one <FaqSchema>");

// 1. /tr/bu-mu-su-mu
const trPage = TR_BATCH1.find((p) => p.path === "/tr/bu-mu-su-mu");
assert.ok(trPage, "Missing /tr/bu-mu-su-mu in TR_BATCH1");
const trTotal = trPage.groups.reduce((n, g) => n + g.topics.length, 0);
assert.equal(trTotal, 70, `/tr/bu-mu-su-mu total expected 70, got ${trTotal}`);
assert.equal(trPage.groups.length, 5, `/tr/bu-mu-su-mu groups expected 5, got ${trPage.groups.length}`);
const trTitle = trPage.metaTitle.replaceAll("{n}", String(trTotal));
const trDesc = trPage.description.replaceAll("{n}", String(trTotal));
const trLead = trPage.lead.replaceAll("{n}", String(trTotal));
assert.ok(trTitle.length >= 50 && trTitle.length <= 58, `/tr/bu-mu-su-mu title ${trTitle.length}/50-58: ${trTitle}`);
assert.ok(trDesc.length >= 140 && trDesc.length <= 148, `/tr/bu-mu-su-mu desc ${trDesc.length}/140-148: ${trDesc}`);
assert.ok(trTitle.startsWith("O mu Bu mu?"), `/tr/bu-mu-su-mu title prefix: ${trTitle}`);
assert.ok(!trTitle.includes("| RandomTopics"), "/tr/bu-mu-su-mu must not append brand suffix");
for (const h of ["70 Komik Soru", "Bu mu Şu mu Oyunu", "Ücretsiz"]) {
  assert.ok(trTitle.includes(h), `/tr/bu-mu-su-mu title missing "${h}" -> ${trTitle}`);
}
for (const h of ["o mu bu mu", "bu mu şu mu", "5 kategoride", "70 komik ve eğlenceli soru", "arkadaşlar ve çiftler", "tek tıkla", "ücretsiz, kayıtsız"]) {
  assert.ok(trDesc.toLowerCase().includes(h), `/tr/bu-mu-su-mu desc missing "${h}" -> ${trDesc}`);
}
assert.equal(trPage.title, "O mu Bu mu? 70 Komik & Eğlenceli Soru (Bu mu Şu mu)");
assert.ok(trLead.toLowerCase().includes("o mu bu mu") && trLead.includes("5 kategoride 70 komik"), `/tr/bu-mu-su-mu lead: ${trLead}`);
assert.equal(trPage.faq.length, 8, `/tr/bu-mu-su-mu faq expected 8, got ${trPage.faq.length}`);
assert.ok(trPage.faq.some((f) => f.question.includes("O mu bu mu (bu mu şu mu) oyunu nasıl oynanır?")), "/tr/bu-mu-su-mu missing upgraded how-to-play FAQ");
assert.ok(trCopy("This or That", "Soru getir").meta.includes("Aralık 2026"), "trCopy meta must reflect Aralık 2026");
assert.ok(TR_PAGES.some((p) => p.href === "/tr/bu-mu-su-mu" && p.detail.includes("70 komik")), "TR_PAGES must include upgraded /tr/bu-mu-su-mu detail");
assert.ok(tryNextFor("tr", "/tr/bu-mu-su-mu").length === 4, "/tr/bu-mu-su-mu tryNext must expose 4 Turkish tools");
assert.ok(siblingsFor("tr", "/tr/bu-mu-su-mu").some((s) => s.href === "/tr/hangisini-tercih-edersin"), "/tr/bu-mu-su-mu siblings must link to /tr/hangisini-tercih-edersin");
assert.ok(sitemapUrls.has("https://randomtopics.app/tr/bu-mu-su-mu"), "/tr/bu-mu-su-mu missing from sitemap");
console.log(`PASS /tr/bu-mu-su-mu: title=${trTitle.length}/58 desc=${trDesc.length}/148 total=${trTotal} faq=${trPage.faq.length}`);

// 2. /nickname-generator
const nickSrc = read("src/app/nickname-generator/page.tsx");
const nickTitle = extractConst(nickSrc, "TITLE");
const nickDesc = extractConst(nickSrc, "DESCRIPTION");
assert.ok(nickTitle.length >= 50 && nickTitle.length <= 58, `/nickname-generator title ${nickTitle.length}/50-58: ${nickTitle}`);
assert.ok(nickDesc.length >= 140 && nickDesc.length <= 148, `/nickname-generator desc ${nickDesc.length}/140-148: ${nickDesc}`);
assert.ok(nickTitle.startsWith("Nickname Generator:"), `/nickname-generator title prefix: ${nickTitle}`);
assert.ok(!nickTitle.includes("| RandomTopics"), "/nickname-generator must not append brand suffix");
assert.match(nickSrc, /title:\s*\{\s*absolute:\s*TITLE\s*\}/, "/nickname-generator must use title.absolute");
for (const h of ["150+", "Cute, Funny, Cool & Custom", "Free"]) {
  assert.ok(nickTitle.includes(h), `/nickname-generator title missing "${h}" -> ${nickTitle}`);
}
for (const h of ["free nickname generator", "150+", "cute, funny, cool, gaming & bff nicknames", "50 custom picks", "1-click copy", "no login"]) {
  assert.ok(nickDesc.toLowerCase().includes(h), `/nickname-generator desc missing "${h}" -> ${nickDesc}`);
}
assert.ok(nickSrc.includes('heading={["Nickname Generator:", "150+ Cute, Funny, Cool & Custom Nicknames"]}'), "/nickname-generator H1 mismatch");
assert.ok(nickSrc.includes('const UPDATED = "2026-12-19";'), "/nickname-generator UPDATED must be 2026-12-19");
assert.ok(nickSrc.includes("compactHeroOnMobile"), "/nickname-generator must keep compactHeroOnMobile");
assert.ok(nickSrc.includes("What makes a good nickname for a friend, partner, or gamer tag?"), "/nickname-generator missing Wave-21 FAQ");
assert.equal((nickSrc.match(/<FaqSchema\b/g) || []).length, 0, "/nickname-generator must rely on GeneratorPageShell FaqSchema");
assert.ok(!nickSrc.includes("next/link"), "/nickname-generator must use native <a href>");
for (const href of ["/discord-name-generator", "/username-generator", "/roll-a-username-codes", "/woman-name-generator", "/middle-name-generator"]) {
  assert.ok(nickSrc.includes(`href: "${href}"`), `/nickname-generator missing related link ${href}`);
}
assert.ok(nickSrc.includes("alternates: { canonical: PATH, languages: hreflangAlternates(PATH) }"), "/nickname-generator canonical/hreflang intact");
assert.ok(sitemapUrls.has("https://randomtopics.app/nickname-generator"), "/nickname-generator missing from sitemap");
console.log(`PASS /nickname-generator: title=${nickTitle.length}/58 desc=${nickDesc.length}/148 FAQPage+Mediavine+CLS=OK`);

// 3. /ja/gesture-game-odai
const gesture = JA_BATCH1.find((p) => p.path === "/ja/gesture-game-odai");
assert.ok(gesture, "Missing /ja/gesture-game-odai in JA_BATCH1");
const gestureTotal = gesture.groups.reduce((n, g) => n + g.topics.length, 0);
assert.equal(gestureTotal, 154, `/ja/gesture-game-odai total expected 154, got ${gestureTotal}`);
assert.equal(gesture.groups.length, 7, `/ja/gesture-game-odai groups expected 7, got ${gesture.groups.length}`);
const gestureTitle = gesture.metaTitle.replaceAll("{n}", String(gestureTotal));
const gestureDesc = gesture.description.replaceAll("{n}", String(gestureTotal));
const gestureLead = gesture.lead.replaceAll("{n}", String(gestureTotal));
assert.ok(gestureTitle.length <= 32, `/ja/gesture-game-odai title ${gestureTitle.length}/32: ${gestureTitle}`);
assert.ok(gestureTitle.startsWith("ジェスチャーゲーム お題 154選"), `/ja/gesture-game-odai title prefix: ${gestureTitle}`);
assert.ok(gestureTitle.indexOf("面白い一覧") < gestureTitle.indexOf("無料ランダム出題"), "/ja/gesture-game-odai must prioritize 面白い一覧 before 無料ランダム出題");
for (const h of ["面白い一覧", "無料ランダム出題"]) {
  assert.ok(gestureTitle.includes(h), `/ja/gesture-game-odai title missing "${h}" -> ${gestureTitle}`);
}
assert.ok(gestureDesc.length >= 70 && gestureDesc.length <= 80, `/ja/gesture-game-odai desc ${gestureDesc.length}/70-80: ${gestureDesc}`);
for (const h of ["ジェスチャーゲームのお題154選", "面白い・簡単〜難しい上級", "7ジャンル一覧", "無料ランダム出題", "飲み会・パーティー・子供もOK", "登録不要"]) {
  assert.ok(gestureDesc.includes(h), `/ja/gesture-game-odai desc missing "${h}" -> ${gestureDesc}`);
}
assert.equal(gesture.title, "ジェスチャーゲーム お題 154選｜面白い・簡単〜難しい一覧＆無料ランダム出題");
assert.ok(gestureLead.includes("154個・7ジャンル") && gestureLead.includes("簡単系"), `/ja/gesture-game-odai lead: ${gestureLead}`);
assert.equal(gesture.faq.length, 8, `/ja/gesture-game-odai faq expected 8, got ${gesture.faq.length}`);
assert.ok(gesture.faq.some((f) => f.question.includes("忘年会・クリスマス会")), "/ja/gesture-game-odai missing seasonal party FAQ");
assert.ok(gesture.faq.some((f) => f.question.includes("簡単なお題と難しいお題")), "/ja/gesture-game-odai missing easy/hard FAQ");
assert.ok(jaCopy("Charades", "お題を出す").meta.includes("2026年12月更新"), "jaCopy meta must reflect 2026年12月更新");
assert.ok(JA_SIBLINGS.some((s) => s.href === "/japanese-name-generator"), "JA_SIBLINGS must include /japanese-name-generator");
assert.ok(JA_SIBLINGS.some((s) => s.href === "/japanese-name-converter"), "JA_SIBLINGS must include /japanese-name-converter");
assert.ok(siblingsFor("ja", "/ja/gesture-game-odai").length === 4, "/ja/gesture-game-odai siblings must render a balanced 4-card grid");
assert.ok(tryNextFor("ja", "/ja/gesture-game-odai").some((t) => t.href === "/ja/kyukyoku-no-nitaku"), "/ja/gesture-game-odai tryNext must link to /ja/kyukyoku-no-nitaku");
assert.ok(sitemapUrls.has("https://randomtopics.app/ja/gesture-game-odai"), "/ja/gesture-game-odai missing from sitemap");
console.log(`PASS /ja/gesture-game-odai: title=${gestureTitle.length}/32 desc=${gestureDesc.length}/80 total=${gestureTotal} faq=${gesture.faq.length}`);

// 4. /woman-name-generator
const womanSrc = read("src/app/woman-name-generator/page.tsx");
const womanTitle = extractConst(womanSrc, "TITLE");
const womanDesc = extractConst(womanSrc, "DESCRIPTION");
assert.ok(womanTitle.length >= 50 && womanTitle.length <= 58, `/woman-name-generator title ${womanTitle.length}/50-58: ${womanTitle}`);
assert.ok(womanDesc.length >= 140 && womanDesc.length <= 148, `/woman-name-generator desc ${womanDesc.length}/140-148: ${womanDesc}`);
assert.ok(womanTitle.startsWith("Random Girl Name Generator:"), `/woman-name-generator title must front-load exact query: ${womanTitle}`);
assert.ok(!womanTitle.includes("| RandomTopics"), "/woman-name-generator must not append brand suffix");
assert.match(womanSrc, /title:\s*\{\s*absolute:\s*TITLE\s*\}/, "/woman-name-generator must use title.absolute");
for (const h of ["Random Girl Name Generator", "237", "Real Woman Names", "Free"]) {
  assert.ok(womanTitle.includes(h), `/woman-name-generator title missing "${h}" -> ${womanTitle}`);
}
for (const h of ["free random girl name generator", "237 real female & woman names", "15 cultures", "meanings, surnames", "1-click copy", "draw 1–20", "no login"]) {
  assert.ok(womanDesc.toLowerCase().includes(h), `/woman-name-generator desc missing "${h}" -> ${womanDesc}`);
}
assert.ok(womanSrc.includes('heading={["Random Girl Name Generator:", "237 Female & Woman Names"]}'), "/woman-name-generator H1 mismatch");
assert.ok(womanSrc.includes('updated="2026-12-18"'), "/woman-name-generator updated must be 2026-12-18");
assert.ok(womanSrc.includes("compactHeroOnMobile"), "/woman-name-generator must enable compactHeroOnMobile");
assert.ok(womanSrc.includes("How many random girl and woman name combinations can this generator make?"), "/woman-name-generator missing Wave-21 pool-size FAQ");
assert.equal((womanSrc.match(/<FaqSchema\b/g) || []).length, 0, "/woman-name-generator must rely on GeneratorPageShell FaqSchema");
for (const href of ["/random-name-generator", "/nickname-generator", "/middle-name-generator", "/character-name-generator", "/last-name-generator", "/french-name-generator", "/japanese-name-generator", "/random-person-generator", "/fake-name-generator"]) {
  assert.ok(womanSrc.includes(`href: "${href}"`), `/woman-name-generator missing related link ${href}`);
}
assert.ok(womanSrc.includes("alternates: { canonical: PATH, languages: hreflangAlternates(PATH) }"), "/woman-name-generator canonical/hreflang intact");
assert.ok(sitemapUrls.has("https://randomtopics.app/woman-name-generator"), "/woman-name-generator missing from sitemap");
console.log(`PASS /woman-name-generator: title=${womanTitle.length}/58 desc=${womanDesc.length}/148 FAQPage+Mediavine+CLS=OK`);

// Mediavine + ads.txt + 0-popunder + 0-YMYL guardrails
const BANNED_AD = /popunder|window\.open\s*\([^)]*blank|adsterra|adsbygoogle|doubleclick\.net|googlesyndication/i;
const BANNED_YMYL = /\b(medical advice|diagnose|prescription|tax advice|legal advice|investment advice)\b/i;
for (const [label, src] of [
  ["/nickname-generator", nickSrc],
  ["/woman-name-generator", womanSrc],
  ["/tr/bu-mu-su-mu", `${trTitle} ${trDesc} ${trLead}`],
  ["/ja/gesture-game-odai", `${gestureTitle} ${gestureDesc} ${gestureLead}`],
]) {
  assert.doesNotMatch(src, BANNED_AD, `${label} forbidden ad/popunder pattern`);
  assert.doesNotMatch(src, BANNED_YMYL, `${label} forbidden YMYL pattern`);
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

console.log("PASS Item #1753 Wave-21 4-page 0-new-page CTR rescue & Mediavine/CLS/YMYL guardrails verified");
