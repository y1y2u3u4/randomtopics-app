// 2026-12-19 Item #1796 Mediavine Wave-31 0-new-page CTR rescue & cross-link regression:
// 1) All 4 surging GSC x Bing pages (0 overlap with Wave-27/28/29/30) verified for exact
//    front-loaded search intent Title (EN/TR 50-58 chars, JA <=32 chars, no brand suffix,
//    no competitor brand in Title/H1), tight Meta Description (EN/TR 140-148 chars, JA 70-80 chars),
//    aligned H1 & concise above-the-fold subtitle, synchronized visible FAQ + single FAQPage JSON-LD,
//    fresh 2026-12-19 / Aralık 2026 / 2026年12月 date, native <a href> navigation (0 next/link),
//    and verified high-relevance cross-page internal links:
//    - /mixtape-for-you (GSC: mixtape-for-you.replit.app 1,760 imp 7.6x + 506 imp NEW = 2,266 imp, pos 6.0-8.6)
//    - /tr/bu-mu-su-mu (GSC: o mu bu mu 1,280 imp NEW, 35 clicks, pos 6.9)
//    - /ja/gesture-game-odai (GSC: ジェスチャーゲーム お題 749 imp NEW + Bing 43 imp, 31 clicks)
//    - /woman-name-generator (GSC: random girl name generator 410 imp NEW, 5 clicks, pos 7.3)
// 2) Guardrails: strict 0 new pages, Mediavine tag + PR #419 CLS reservation
//    (xl:max-w-[calc(100%-332px)]) intact, native <a href> on generator & locale tool shells,
//    canonical & hreflang intact, /ads.txt 301 intact, 0 popunder/Adsterra/AdSense, 0 YMYL content.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { load } from "./lib/load-typescript.mjs";

const read = (p) => readFileSync(p, "utf8");

const { STYLES, MAX_TRACKS } = load("src/lib/generators/mixtape.ts");
const { TR_BATCH1 } = load("src/data/localePages/tr.batch1.ts");
const { TR_PAGES, trCopy } = load("src/data/trPageCopy.ts");
const { JA_BATCH1 } = load("src/data/localePages/ja.batch1.ts");
const { JA_SIBLINGS, jaCopy } = load("src/data/jaPageCopy.ts");
const { tryNextFor, siblingsFor } = load("src/lib/localePageRegistry.ts");
const { NEXT_STEPS } = load("src/data/nextCards.ts");
const { WOMAN_NAMES, WOMAN_ORIGINS, womanGenerator } = load("src/lib/generators/womanNames.ts");
const sitemap = load("src/app/sitemap.ts").default;
const sitemapUrls = new Set(sitemap().map((e) => e.url));

assert.equal(STYLES.length, 6, `STYLES expected 6, got ${STYLES.length}`);
assert.equal(MAX_TRACKS, 12, `MAX_TRACKS expected 12, got ${MAX_TRACKS}`);
assert.equal(WOMAN_NAMES.length, 237, `WOMAN_NAMES expected 237, got ${WOMAN_NAMES.length}`);
assert.equal(WOMAN_ORIGINS.length, 15, `WOMAN_ORIGINS expected 15, got ${WOMAN_ORIGINS.length}`);
assert.equal(womanGenerator.poolSize({}), 2370, `womanGenerator.poolSize({}) expected 2370, got ${womanGenerator.poolSize({})}`);
assert.equal(JA_BATCH1.length, 2, `JA_BATCH1 must stay 2 (0 new JA pages), got ${JA_BATCH1.length}`);

const extractConst = (src, name) => {
  const m = src.match(new RegExp(`const ${name} =\\s*(?:"([^"]+)"|\\n\\s*"([^"]+)");`, "s"));
  assert.ok(m, `Missing const ${name}`);
  return m[1] ?? m[2];
};

// Shared shell Mediavine + CLS + single FAQPage + native <a> guardrails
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
assert.ok(!localeShellSrc.includes("next/link"), "LocaleToolPage must use native <a href> for Mediavine full-document loads");

const mixtapeSrc = read("src/app/mixtape-for-you/page.tsx");
const womanSrc = read("src/app/woman-name-generator/page.tsx");

// 1. /mixtape-for-you
const mixtapeTitle = extractConst(mixtapeSrc, "TITLE");
const mixtapeDesc = extractConst(mixtapeSrc, "DESCRIPTION");
assert.ok(mixtapeTitle.length >= 50 && mixtapeTitle.length <= 58, `/mixtape-for-you title ${mixtapeTitle.length}/50-58: ${mixtapeTitle}`);
assert.ok(mixtapeDesc.length >= 140 && mixtapeDesc.length <= 148, `/mixtape-for-you desc ${mixtapeDesc.length}/140-148: ${mixtapeDesc}`);
assert.ok(mixtapeTitle.startsWith("Mixtape for You:"), `/mixtape-for-you title prefix: ${mixtapeTitle}`);
assert.ok(!/replit/i.test(mixtapeTitle), `/mixtape-for-you must not put competitor brand in title: ${mixtapeTitle}`);
assert.ok(!mixtapeTitle.includes("| RandomTopics") && !mixtapeTitle.includes("| Random Topics"), "/mixtape-for-you must not append brand suffix");
assert.match(mixtapeSrc, /title:\s*\{\s*absolute:\s*TITLE\s*\}/, "/mixtape-for-you must use title.absolute");
for (const h of ["Make a Cassette", "Web App", "Free", "No Login"]) {
  assert.ok(mixtapeTitle.includes(h), `/mixtape-for-you title missing "${h}" -> ${mixtapeTitle}`);
}
for (const h of ["make a mixtape for you", "1 min", "6 cassette styles", "6–12 spotify/youtube songs", "share link", "png", "free, no login", "unofficial"]) {
  assert.ok(mixtapeDesc.toLowerCase().includes(h), `/mixtape-for-you desc missing "${h}" -> ${mixtapeDesc}`);
}
assert.ok(mixtapeSrc.includes('heading={["Mixtape for You:", "Free Online Cassette Maker & Web App"]}'), "/mixtape-for-you H1 mismatch");
assert.ok(mixtapeSrc.includes("compactHeroOnMobile"), "/mixtape-for-you must keep compactHeroOnMobile");
assert.ok(mixtapeSrc.includes('updated="2026-12-19"'), "/mixtape-for-you updated must be 2026-12-19");
assert.ok(mixtapeSrc.includes("Can I make and open a Mixtape for You cassette on iPhone, Android, or desktop without an app?"), "/mixtape-for-you missing Wave-31 mobile FAQ");
assert.ok(!mixtapeSrc.includes("next/link"), "/mixtape-for-you must use native <a href>");
assert.equal((mixtapeSrc.match(/<FaqSchema\b/g) || []).length, 0, "/mixtape-for-you must rely on GeneratorPageShell FaqSchema");
assert.ok(NEXT_STEPS["/mixtape-for-you"]?.next.href === "/my-9-songs", "/mixtape-for-you NEXT_STEPS must link to /my-9-songs");
for (const href of [
  "/random-album-generator",
  "/my-9-songs",
  "/my-9-albums",
  "/my-9-artists",
  "/my-9-grid",
  "/friends-wrapped",
  "/band-name-generator",
  "/date-ideas-generator",
  "/aesthetic-bio-maker",
  "/my-9-movies",
]) {
  assert.ok(mixtapeSrc.includes(`"${href}"`), `/mixtape-for-you missing cross-link ${href}`);
  assert.ok(sitemapUrls.has(`https://randomtopics.app${href}`), `/mixtape-for-you cross-link ${href} missing from sitemap`);
}
assert.ok(mixtapeSrc.includes("alternates: { canonical: PATH, languages: hreflangAlternates(PATH) }"), "/mixtape-for-you canonical/hreflang intact");
assert.ok(sitemapUrls.has("https://randomtopics.app/mixtape-for-you"), "/mixtape-for-you missing from sitemap");
console.log(`PASS /mixtape-for-you: title=${mixtapeTitle.length}/58 desc=${mixtapeDesc.length}/148 native-a+FAQPage+Mediavine+CLS=OK`);

// 2. /tr/bu-mu-su-mu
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
for (const h of ["70 Komik Soru", "Bu mu Şu mu", "2026 Üyeliksiz"]) {
  assert.ok(trTitle.includes(h), `/tr/bu-mu-su-mu title missing "${h}" -> ${trTitle}`);
}
for (const h of ["o mu bu mu", "bu mu şu mu", "5 kategoride", "70 en komik soru", "arkadaşlar, sevgililer", "tek tıkla", "ücretsiz & üyeliksiz"]) {
  assert.ok(trDesc.toLowerCase().includes(h), `/tr/bu-mu-su-mu desc missing "${h}" -> ${trDesc}`);
}
assert.equal(trPage.title, "O mu Bu mu? 70 En Komik Soru — Bu mu Şu mu Oyunu (2026)");
assert.ok(trLead.toLowerCase().includes("o mu bu mu") && trLead.includes("5 kategoride 70 komik"), `/tr/bu-mu-su-mu lead: ${trLead}`);
assert.equal(trPage.faq.length, 8, `/tr/bu-mu-su-mu faq expected 8, got ${trPage.faq.length}`);
assert.ok(trPage.faq.some((f) => f.question.includes("En komik o mu bu mu soruları hangileri?")), "/tr/bu-mu-su-mu missing Wave-31 FAQ");
assert.ok(trCopy("This or That", "Soru getir").meta.includes("Aralık 2026"), "trCopy meta must reflect Aralık 2026");
for (const href of ["/tr/hangisini-tercih-edersin", "/tr/dogruluk-mu-cesaret-mi", "/tr/en-cok-kim", "/tr/sevgiliye-sorulacak-sorular"]) {
  assert.ok(TR_PAGES.some((p) => p.href === href), `TR_PAGES missing party/couples cross-link ${href}`);
  assert.ok(siblingsFor("tr", "/tr/bu-mu-su-mu").some((s) => s.href === href), `/tr/bu-mu-su-mu siblings missing ${href}`);
  assert.ok(sitemapUrls.has(`https://randomtopics.app${href}`), `TR cross-link ${href} missing from sitemap`);
}
assert.equal(tryNextFor("tr", "/tr/bu-mu-su-mu").length, 4, "/tr/bu-mu-su-mu tryNext must expose 4 Turkish tools");
assert.ok(sitemapUrls.has("https://randomtopics.app/tr/bu-mu-su-mu"), "/tr/bu-mu-su-mu missing from sitemap");
console.log(`PASS /tr/bu-mu-su-mu: title=${trTitle.length}/58 desc=${trDesc.length}/148 total=${trTotal} faq=${trPage.faq.length} native-a=OK`);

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
for (const h of ["【2026】", "面白いランダム出題"]) {
  assert.ok(gestureTitle.includes(h), `/ja/gesture-game-odai title missing "${h}" -> ${gestureTitle}`);
}
assert.ok(gestureDesc.length >= 70 && gestureDesc.length <= 80, `/ja/gesture-game-odai desc ${gestureDesc.length}/70-80: ${gestureDesc}`);
for (const h of ["ジェスチャーゲームのお題154選", "1タップ無料ランダム出題", "全7ジャンル一覧", "面白い・簡単〜難しい上級", "忘年会・クリスマス会", "登録不要"]) {
  assert.ok(gestureDesc.includes(h), `/ja/gesture-game-odai desc missing "${h}" -> ${gestureDesc}`);
}
assert.equal(gesture.title, "ジェスチャーゲーム お題 154選【2026】面白い・簡単〜難しい一覧＆無料ランダム出題");
assert.ok(gestureLead.includes("154個を7ジャンル収録") && gestureLead.includes("1タップ無料ランダム出題"), `/ja/gesture-game-odai lead: ${gestureLead}`);
assert.equal(gesture.faq.length, 8, `/ja/gesture-game-odai faq expected 8, got ${gesture.faq.length}`);
assert.ok(gesture.faq.some((f) => f.answer.includes("7ジャンルを1タップでランダム出題")), "/ja/gesture-game-odai missing Wave-31 FAQ upgrade");
assert.ok(jaCopy("Charades", "お題を出す").meta.includes("2026年12月更新"), "jaCopy meta must reflect 2026年12月更新");
assert.equal(siblingsFor("ja", "/ja/gesture-game-odai").length, 4, "/ja/gesture-game-odai siblings must render a balanced 4-card grid");
for (const href of ["/ja", "/ja/kyukyoku-no-nitaku", "/japanese-name-generator", "/japanese-name-converter"]) {
  assert.ok(siblingsFor("ja", "/ja/gesture-game-odai").some((s) => s.href === href), `/ja/gesture-game-odai siblings missing ${href}`);
  assert.ok(sitemapUrls.has(`https://randomtopics.app${href}`), `JA cross-link ${href} missing from sitemap`);
}
assert.ok(JA_SIBLINGS.some((s) => s.href === "/japanese-name-generator"), "JA_SIBLINGS must include /japanese-name-generator");
assert.ok(tryNextFor("ja", "/ja/gesture-game-odai").some((t) => t.href === "/ja/kyukyoku-no-nitaku"), "/ja/gesture-game-odai tryNext must link to /ja/kyukyoku-no-nitaku");
assert.ok(sitemapUrls.has("https://randomtopics.app/ja/gesture-game-odai"), "/ja/gesture-game-odai missing from sitemap");
console.log(`PASS /ja/gesture-game-odai: title=${gestureTitle.length}/32 desc=${gestureDesc.length}/80 total=${gestureTotal} faq=${gesture.faq.length} native-a=OK`);

// 4. /woman-name-generator
const womanTitle = extractConst(womanSrc, "TITLE");
const womanDesc = extractConst(womanSrc, "DESCRIPTION");
assert.ok(womanTitle.length >= 50 && womanTitle.length <= 58, `/woman-name-generator title ${womanTitle.length}/50-58: ${womanTitle}`);
assert.ok(womanDesc.length >= 140 && womanDesc.length <= 148, `/woman-name-generator desc ${womanDesc.length}/140-148: ${womanDesc}`);
assert.ok(womanTitle.startsWith("Random Girl & Woman Name Generator:"), `/woman-name-generator title prefix: ${womanTitle}`);
assert.ok(!womanTitle.includes("| RandomTopics") && !womanTitle.includes("| Random Topics"), "/woman-name-generator must not append brand suffix");
assert.match(womanSrc, /title:\s*\{\s*absolute:\s*TITLE\s*\}/, "/woman-name-generator must use title.absolute");
for (const h of ["Random Girl & Woman Name Generator:", "237 Names", "Meanings"]) {
  assert.ok(womanTitle.includes(h), `/woman-name-generator title missing "${h}" -> ${womanTitle}`);
}
for (const h of ["free random girl & woman name generator", "draw 1–20", "237 real female names", "15 cultures", "meanings, surnames", "1-click copy", "no login"]) {
  assert.ok(womanDesc.toLowerCase().includes(h), `/woman-name-generator desc missing "${h}" -> ${womanDesc}`);
}
assert.ok(womanSrc.includes('heading={["Random Girl & Woman Name Generator:", "237 Real Names Across 15 Cultures"]}'), "/woman-name-generator H1 mismatch");
assert.ok(womanSrc.includes("compactHeroOnMobile"), "/woman-name-generator must keep compactHeroOnMobile");
assert.ok(womanSrc.includes('updated="2026-12-19"'), "/woman-name-generator updated must be 2026-12-19");
assert.ok(womanSrc.includes("Can I generate a random girl name with a matching last name and meaning by culture?"), "/woman-name-generator missing Wave-31 FAQ");
assert.ok(!womanSrc.includes("next/link"), "/woman-name-generator must use native <a href>");
assert.equal((womanSrc.match(/<FaqSchema\b/g) || []).length, 0, "/woman-name-generator must rely on GeneratorPageShell FaqSchema");
for (const href of [
  "/random-name-generator",
  "/nickname-generator",
  "/middle-name-generator",
  "/character-name-generator",
  "/oc-name-generator",
  "/last-name-generator",
  "/surname-generator",
  "/english-name-generator",
  "/french-name-generator",
  "/japanese-name-generator",
  "/random-person-generator",
  "/fake-name-generator",
]) {
  assert.ok(womanSrc.includes(`"${href}"`), `/woman-name-generator missing cross-link ${href}`);
  assert.ok(sitemapUrls.has(`https://randomtopics.app${href}`), `/woman-name-generator cross-link ${href} missing from sitemap`);
}
assert.ok(womanSrc.includes("alternates: { canonical: PATH, languages: hreflangAlternates(PATH) }"), "/woman-name-generator canonical/hreflang intact");
assert.ok(sitemapUrls.has("https://randomtopics.app/woman-name-generator"), "/woman-name-generator missing from sitemap");
console.log(`PASS /woman-name-generator: title=${womanTitle.length}/58 desc=${womanDesc.length}/148 native-a+FAQPage+Mediavine+CLS=OK`);

// Uniqueness + Mediavine + ads.txt + 0-popunder + 0-YMYL guardrails
const allTitles = [mixtapeTitle, trTitle, gestureTitle, womanTitle];
assert.equal(new Set(allTitles.map((t) => t.toLowerCase())).size, 4, "All 4 Wave-31 titles must be unique");

const BANNED_AD = /popunder|window\.open\s*\([^)]*blank|adsterra|adsbygoogle|doubleclick\.net|googlesyndication/i;
const BANNED_YMYL = /\b(medical advice|diagnose|prescription|tax advice|legal advice|investment advice)\b/i;
for (const [label, src] of [
  ["/mixtape-for-you", mixtapeSrc],
  ["/woman-name-generator", womanSrc],
  ["/tr/bu-mu-su-mu", `${trTitle} ${trDesc} ${trLead} ${trPage.faq.map((f) => `${f.question} ${f.answer}`).join(" ")}`],
  ["/ja/gesture-game-odai", `${gestureTitle} ${gestureDesc} ${gestureLead} ${gesture.faq.map((f) => `${f.question} ${f.answer}`).join(" ")}`],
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

console.log("PASS Item #1796 Wave-31 4-page 0-new-page CTR rescue & guardrails verified");
