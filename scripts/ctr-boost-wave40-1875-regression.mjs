// 2026-12-19 Item #1875 Mediavine Wave-40 0-new-page CTR rescue regression:
// 1) Verifies strict 0-new-page in-place Title (EN/TR/FR 50-58 chars <=60, JA <=32 chars,
//    absolute, no brand suffix), Meta Description (EN/TR/FR 140-148 chars <=155, JA 70-80 chars),
//    H1, and above-the-fold action hook upgrades on 5 surging / dual-engine pages:
//    - /tr/bu-mu-su-mu (TR "o mu bu mu", GSC 3.7x surge 1,257 imp 34 clicks pos 7.2)
//    - /ja/gesture-game-odai (JA "ジェスチャーゲーム お題", GSC NEW 769 imp 32 clicks + Bing 43<-4 pos 5)
//    - /fr/questions-droles (FR dual-engine rising: Google 77<-50 + Bing 15<-9)
//    - /random-object-generator (EN "random thing generator", GSC NEW 489 imp 5 clicks pos 7.7)
//    - /woman-name-generator (EN "random girl name generator", GSC NEW 460 imp 12 clicks pos 7.1)
// 2) Guardrails: strict 0 new pages, Mediavine tag + PR #419 CLS reservation
//    (xl:max-w-[calc(100%-332px)]) intact, single FAQPage JSON-LD, native <a href> (0 next/link),
//    canonical & hreflang intact, /ads.txt 301 intact, 0 popunder/Adsterra/AdSense/YMYL.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { load } from "./lib/load-typescript.mjs";

const read = (p) => readFileSync(p, "utf8");
const sitemap = load("src/app/sitemap.ts").default;
const sitemapUrls = new Set(sitemap().map((e) => e.url));
const { TR_BATCH1 } = load("src/data/localePages/tr.batch1.ts");
const { JA_BATCH1 } = load("src/data/localePages/ja.batch1.ts");
const { FR_BATCH1 } = load("src/data/localePages/fr.batch1.ts");
const { pickerItems } = load("src/data/randomPickers.ts");
const { WOMAN_NAMES, WOMAN_ORIGINS } = load("src/lib/generators/womanNames.ts");

const extractConst = (src, name) => {
  const m = src.match(new RegExp(`const ${name} =\\s*(?:"([^"]+)"|\\n\\s*"([^"]+)");`, "s"));
  assert.ok(m, `Missing const ${name}`);
  return m[1] ?? m[2];
};

// Strict 0 new URLs guardrail (note: /random-thing-generator launched later in Item #1899)
for (const forbidden of [
  "src/app/tr/bu-mu-su-mu",
  "src/app/ja/gesture-game-odai",
  "src/app/fr/questions-droles",
  "src/app/random-girl-name-generator",
]) {
  assert.ok(!existsSync(forbidden), `Strict 0 new pages: ${forbidden} must not exist`);
}
assert.equal(JA_BATCH1.length, 2, `JA_BATCH1 must stay 2 (0 new JA pages), got ${JA_BATCH1.length}`);

// Shared shells Mediavine + CLS + single FaqSchema guardrails
for (const [label, file] of [
  ["GeneratorPageShell", "src/components/generators/GeneratorPageShell.tsx"],
  ["RandomPickerPage", "src/components/RandomPickerPage.tsx"],
]) {
  const s = read(file);
  assert.match(s, /<article\b[^>]*mv-article-body/, `${label} missing mv-article-body`);
  assert.ok(s.includes("<ToolSidebar"), `${label} missing <ToolSidebar>`);
  assert.ok(s.includes("xl:max-w-[calc(100%-332px)]"), `${label} missing PR #419 CLS reservation`);
  assert.ok(s.includes("getMainSemanticClassName"), `${label} missing Mediavine semantic main class`);
  assert.equal((s.match(/<FaqSchema\b/g) || []).length, 1, `${label} must mount exactly one <FaqSchema>`);
}
const localeShellSrc = read("src/components/LocaleToolPage.tsx");
assert.match(localeShellSrc, /<article\b[^>]*mv-article-body/, "LocaleToolPage missing mv-article-body");
assert.ok(localeShellSrc.includes("getMainSemanticClassName"), "LocaleToolPage missing Mediavine semantic main class");
assert.equal((localeShellSrc.match(/<FaqSchema\b/g) || []).length, 1, "LocaleToolPage must mount exactly one <FaqSchema>");
assert.ok(!localeShellSrc.includes("next/link"), "LocaleToolPage must use native <a href>");

// 1. /tr/bu-mu-su-mu
const trPage = TR_BATCH1.find((p) => p.path === "/tr/bu-mu-su-mu");
assert.ok(trPage, "Missing /tr/bu-mu-su-mu in TR_BATCH1");
const trTotal = trPage.groups.reduce((n, g) => n + g.topics.length, 0);
assert.equal(trTotal, 70, `/tr/bu-mu-su-mu expected 70 questions, got ${trTotal}`);
assert.equal(trPage.groups.length, 5, `/tr/bu-mu-su-mu expected 5 categories, got ${trPage.groups.length}`);
const trTitle = trPage.metaTitle.replaceAll("{n}", String(trTotal));
const trDesc = trPage.description.replaceAll("{n}", String(trTotal));
const trLead = trPage.lead.replaceAll("{n}", String(trTotal));
assert.ok(trTitle.length >= 50 && trTitle.length <= 58, `/tr/bu-mu-su-mu title ${trTitle.length}/50-58: ${trTitle}`);
assert.ok(trDesc.length >= 140 && trDesc.length <= 148, `/tr/bu-mu-su-mu desc ${trDesc.length}/140-148: ${trDesc}`);
assert.ok(trTitle.startsWith("O mu Bu mu?"), `/tr/bu-mu-su-mu title prefix: ${trTitle}`);
for (const h of ["70 Komik Soru Oyna", "Bu mu Şu mu", "Ücretsiz"]) {
  assert.ok(trTitle.includes(h), `/tr/bu-mu-su-mu title missing "${h}" -> ${trTitle}`);
}
for (const h of ["o mu bu mu", "bu mu şu mu", "tek tıkla hemen oyna", "5 kategoride", "70 en komik soru", "arkadaşlar, sevgililer", "ücretsiz, üyeliksiz"]) {
  assert.ok(trDesc.toLowerCase().includes(h), `/tr/bu-mu-su-mu desc missing "${h}" -> ${trDesc}`);
}
assert.equal(trPage.title, "O mu Bu mu? 70 En Komik Soru Oyna — Bu mu Şu mu (Ücretsiz)");
assert.ok(trLead.startsWith("Tek tıkla hemen oyna!") && trLead.includes("5 kategoride 70 en komik") && trLead.includes("üyeliksiz"), `/tr/bu-mu-su-mu lead: ${trLead}`);
assert.equal(trPage.faq.length, 8);
assert.ok(sitemapUrls.has("https://randomtopics.app/tr/bu-mu-su-mu"), "/tr/bu-mu-su-mu missing from sitemap");

// 2. /ja/gesture-game-odai
const gesture = JA_BATCH1.find((p) => p.path === "/ja/gesture-game-odai");
assert.ok(gesture, "Missing /ja/gesture-game-odai in JA_BATCH1");
const gestureTotal = gesture.groups.reduce((n, g) => n + g.topics.length, 0);
assert.equal(gestureTotal, 154, `/ja/gesture-game-odai expected 154 prompts, got ${gestureTotal}`);
assert.equal(gesture.groups.length, 7, `/ja/gesture-game-odai expected 7 categories, got ${gesture.groups.length}`);
const gestureTitle = gesture.metaTitle.replaceAll("{n}", String(gestureTotal));
const gestureDesc = gesture.description.replaceAll("{n}", String(gestureTotal));
const gestureLead = gesture.lead.replaceAll("{n}", String(gestureTotal));
assert.ok(gestureTitle.length <= 32, `/ja/gesture-game-odai title ${gestureTitle.length}/32: ${gestureTitle}`);
assert.ok(gestureDesc.length >= 70 && gestureDesc.length <= 80, `/ja/gesture-game-odai desc ${gestureDesc.length}/70-80: ${gestureDesc}`);
assert.ok(gestureTitle.startsWith("ジェスチャーゲーム お題 154選"), `/ja/gesture-game-odai title prefix: ${gestureTitle}`);
for (const h of ["【無料】", "面白い一覧＆ランダム"]) {
  assert.ok(gestureTitle.includes(h), `/ja/gesture-game-odai title missing "${h}" -> ${gestureTitle}`);
}
for (const h of ["ジェスチャーゲームのお題154選", "無料1タップランダム出題", "全7ジャンル一覧", "面白い・簡単〜難しい上級", "忘年会・飲み会", "重複なし登録不要"]) {
  assert.ok(gestureDesc.includes(h), `/ja/gesture-game-odai desc missing "${h}" -> ${gestureDesc}`);
}
assert.equal(gesture.title, "ジェスチャーゲーム お題 154選【無料】面白い・簡単〜難しい一覧＆1タップランダム出題");
assert.ok(gestureLead.startsWith("「お題を出す」を1タップするだけで今すぐ無料ランダム出題") && gestureLead.includes("154選を全7ジャンル収録"), `/ja/gesture-game-odai lead: ${gestureLead}`);
assert.equal(gesture.faq.length, 8);
assert.ok(sitemapUrls.has("https://randomtopics.app/ja/gesture-game-odai"), "/ja/gesture-game-odai missing from sitemap");

// 3. /fr/questions-droles
const frQd = FR_BATCH1.find((p) => p.path === "/fr/questions-droles");
assert.ok(frQd, "Missing /fr/questions-droles in FR_BATCH1");
const frTotal = frQd.groups.reduce((n, g) => n + g.topics.length, 0);
assert.equal(frTotal, 58, `/fr/questions-droles expected 58 questions, got ${frTotal}`);
assert.equal(frQd.groups.length, 5, `/fr/questions-droles expected 5 categories, got ${frQd.groups.length}`);
const frTitle = frQd.metaTitle.replaceAll("{n}", String(frTotal));
const frDesc = frQd.description.replaceAll("{n}", String(frTotal));
const frLead = frQd.lead.replaceAll("{n}", String(frTotal));
assert.ok(frTitle.length >= 50 && frTitle.length <= 58, `/fr/questions-droles title ${frTitle.length}/50-58: ${frTitle}`);
assert.ok(frDesc.length >= 140 && frDesc.length <= 148, `/fr/questions-droles desc ${frDesc.length}/140-148: ${frDesc}`);
assert.ok(frTitle.startsWith("Questions Drôles à Poser :"), `/fr/questions-droles title prefix: ${frTitle}`);
for (const h of ["58 Idées Marrantes", "Gratuit"]) {
  assert.ok(frTitle.includes(h), `/fr/questions-droles title missing "${h}" -> ${frTitle}`);
}
for (const h of ["58 questions drôles à poser", "1 clic", "marrantes", "amis", "soirée", "famille", "gratuit", "sans répétition", "inscription"]) {
  assert.ok(frDesc.toLowerCase().includes(h), `/fr/questions-droles desc missing "${h}" -> ${frDesc}`);
}
assert.equal(frQd.title, "Questions drôles à poser : 58 idées marrantes en 1 clic");
assert.ok(frLead.startsWith("Clique sur « Tirer une question »") && frLead.includes("58 idées marrantes") && frLead.includes("sans répétition ni inscription"), `/fr/questions-droles lead: ${frLead}`);
assert.equal(frQd.faq.length, 6);
assert.ok(sitemapUrls.has("https://randomtopics.app/fr/questions-droles"), "/fr/questions-droles missing from sitemap");

// 4. /random-object-generator
assert.equal(pickerItems("object").length, 72, "/random-object-generator pool must remain 72");
const pickerSrc = read("src/components/RandomPickerPage.tsx");
assert.match(pickerSrc, /title:\{absolute:c\.title\}/, "/random-object-generator must use title.absolute");
const objectLine = pickerSrc.split("\n").find((l) => l.includes('slug:"random-object-generator"'));
assert.ok(objectLine, "Missing object entry in RandomPickerPage.tsx");
const objTitle = objectLine.match(/title:"([^"]+)"/)?.[1];
const objDesc = objectLine.match(/description:"([^"]+)"/)?.[1];
const objH1 = objectLine.match(/h1:"([^"]+)"/)?.[1];
const objIntro = objectLine.match(/intro:"([^"]+)"/)?.[1];
assert.ok(objTitle && objTitle.length >= 50 && objTitle.length <= 58, `/random-object-generator title ${objTitle?.length}/50-58: ${objTitle}`);
assert.ok(objDesc && objDesc.length >= 140 && objDesc.length <= 148, `/random-object-generator desc ${objDesc?.length}/140-148: ${objDesc}`);
assert.ok(objTitle.startsWith("Random Object & Random Thing Generator:"), `/random-object-generator title prefix: ${objTitle}`);
for (const h of ["Random Object", "Random Thing Generator", "72 Items", "Free"]) {
  assert.ok(objTitle.includes(h), `/random-object-generator title missing "${h}" -> ${objTitle}`);
}
for (const h of ["free random thing & object generator", "roll 1–10 random things", "1 click", "72 items", "6 categories", "drawing", "pictionary", "no repeats", "no login"]) {
  assert.ok(objDesc.toLowerCase().includes(h), `/random-object-generator desc missing "${h}" -> ${objDesc}`);
}
assert.equal(objH1, "Random Object & Random Thing Generator: 1-Click 72 Items");
assert.ok(objIntro && objIntro.length <= 165 && objIntro.startsWith("Tap Pick to gimme a random object or random thing in 1 click!"), "/random-object-generator ATF intro mismatch");
assert.ok(!pickerSrc.includes("next/link"), "RandomPickerPage must use native <a href>");
assert.ok(pickerSrc.includes("alternates:{canonical:path,languages:hreflangAlternates(path)}"), "/random-object-generator canonical/hreflang intact");
assert.ok(sitemapUrls.has("https://randomtopics.app/random-object-generator"), "/random-object-generator missing from sitemap");

// 5. /woman-name-generator
assert.equal(WOMAN_NAMES.length, 237, `WOMAN_NAMES must remain 237, got ${WOMAN_NAMES.length}`);
assert.equal(WOMAN_ORIGINS.length, 15, `WOMAN_ORIGINS must remain 15, got ${WOMAN_ORIGINS.length}`);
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
assert.ok(womanSrc.includes('updated="2026-12-19"'), "/woman-name-generator updated must be 2026-12-19");
assert.equal((womanSrc.match(/<FaqSchema\b/g) || []).length, 0, "/woman-name-generator delegates <FaqSchema> to GeneratorPageShell");
assert.ok(!womanSrc.includes("next/link"), "/woman-name-generator must use native <a href>");
assert.ok(womanSrc.includes("alternates: { canonical: PATH, languages: hreflangAlternates(PATH) }"), "/woman-name-generator canonical/hreflang intact");
assert.ok(sitemapUrls.has("https://randomtopics.app/woman-name-generator"), "/woman-name-generator missing from sitemap");

// Uniqueness + Mediavine + ads.txt + 0-popunder + 0-YMYL guardrails
const allTitles = [trTitle, gestureTitle, frTitle, objTitle, womanTitle];
assert.equal(new Set(allTitles.map((t) => t.toLowerCase())).size, 5, "All 5 Wave-40 titles must be unique");
for (const t of allTitles) {
  assert.ok(!t.includes("| RandomTopics") && !t.includes("| Random Topics"), `Must not append brand suffix: ${t}`);
}

const BANNED_AD = /popunder|window\.open\s*\([^)]*blank|adsterra|adsbygoogle|doubleclick\.net|googlesyndication/i;
const BANNED_YMYL = /\b(medical advice|diagnose|prescription|tax advice|legal advice|investment advice)\b/i;
for (const [label, src] of [
  ["/tr/bu-mu-su-mu", `${trTitle} ${trDesc} ${trPage.title} ${trLead}`],
  ["/ja/gesture-game-odai", `${gestureTitle} ${gestureDesc} ${gesture.title} ${gestureLead}`],
  ["/fr/questions-droles", `${frTitle} ${frDesc} ${frQd.title} ${frLead}`],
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
assert.ok(!/adsterra|popunder/i.test(layoutSrc), "No Adsterra/Popunder allowed in layout.tsx");
assert.ok(!existsSync("public/ads.txt"), "public/ads.txt must stay absent so /ads.txt 301 redirect works");
const redirects = await load("next.config.ts").default.redirects();
const adsTxtRule = redirects.find((r) => r.source === "/ads.txt");
assert.ok(adsTxtRule && adsTxtRule.statusCode === 301, "/ads.txt 301 redirect must remain intact");

console.log(
  `PASS Wave-40 (#1875): /tr/bu-mu-su-mu (${trTitle.length}/${trDesc.length}), /ja/gesture-game-odai (${gestureTitle.length}/${gestureDesc.length}), /fr/questions-droles (${frTitle.length}/${frDesc.length}), /random-object-generator (${objTitle.length}/${objDesc.length}), /woman-name-generator (${womanTitle.length}/${womanDesc.length}) OK`,
);
