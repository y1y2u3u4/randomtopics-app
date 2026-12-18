// 2026-12-17 Item #1676 Mediavine Wave-10 0-new-page CTR rescue regression:
// 1) All 4 surging high-impression low-CTR pages verified for exact front-loaded primary query,
//    tight absolute Title (EN 50-58 chars, JA <=32 chars / <=58 visual, no double brand suffix),
//    tight Meta Description (EN 135-155 chars, JA 70-80 chars), aligned H1 & concise ATF hook copy,
//    synchronized visible FAQ + FAQPage JSON-LD, and fresh date (2026-12-17):
//    - /topics/random-questions-to-ask-friends (random questions to ask your friends, 70 questions)
//    - /nickname-generator (nickname / nickname generator, 150+ curated + custom blender)
//    - /ja/gesture-game-odai (ジェスチャーゲーム お題 / ジェスチャーゲーム お題 ランダム, 154 topics)
//    - /ja/kyukyoku-no-nitaku (究極の二択 恋愛 / 2択 どっち派, 150 topics)
// 2) Guardrails: 0 new pages/routes, Mediavine tag + PR #419 CLS reservation
//    (xl:max-w-[calc(100%-332px)]) intact, native <a href> on /nickname-generator,
//    /roll-a-username-codes inlink preserved, canonical & hreflang intact,
//    /ads.txt 301 intact, 0 popunder/Adsterra/AdSense.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { load } from "./lib/load-typescript.mjs";

const read = (p) => readFileSync(p, "utf8");

const { SEO_ARTICLES } = load("src/data/seoContent.ts");
const { seoTitle } = load("src/lib/seoTitle.ts");
const { CURATED_NICKNAMES, NICKNAME_STYLES } = load("src/data/nicknameIdeas.ts");
const { JA_BATCH1 } = load("src/data/localePages/ja.batch1.ts");
const sitemap = load("src/app/sitemap.ts").default;
const sitemapUrls = new Set(sitemap().map((e) => e.url));

assert.equal(CURATED_NICKNAMES.length, 150, `CURATED_NICKNAMES.length expected 150, got ${CURATED_NICKNAMES.length}`);
assert.equal(NICKNAME_STYLES.length, 5, `NICKNAME_STYLES.length expected 5, got ${NICKNAME_STYLES.length}`);
assert.equal(JA_BATCH1.length, 2, `JA_BATCH1.length must stay 2 (0 new JA pages), got ${JA_BATCH1.length}`);

const extractConst = (src, name) => {
  const m = src.match(new RegExp(`const ${name} =\\s*(?:"([^"]+)"|\\n\\s*"([^"]+)");`, "s"));
  assert.ok(m, `Missing const ${name}`);
  return m[1] ?? m[2];
};

const friendsArticle = SEO_ARTICLES.find((a) => a.slug === "random-questions-to-ask-friends");
assert.ok(friendsArticle, "Missing random-questions-to-ask-friends in SEO_ARTICLES");
const friendsCount = friendsArticle.sections.reduce((n, s) => n + s.items.length, 0);
assert.equal(friendsCount, 70, `random-questions-to-ask-friends count expected 70, got ${friendsCount}`);

const topicsPageSrc = read("src/app/topics/[slug]/page.tsx");
const nickSrc = read("src/app/nickname-generator/page.tsx");
const shellSrc = read("src/components/generators/GeneratorPageShell.tsx");
const localeShellSrc = read("src/components/LocaleToolPage.tsx");

// Shared Mediavine + CLS + FAQPage guardrails
assert.match(shellSrc, /<article\b[^>]*mv-article-body/, "GeneratorPageShell missing <article ... mv-article-body>");
assert.ok(shellSrc.includes("<ToolSidebar"), "GeneratorPageShell missing <ToolSidebar>");
assert.ok(shellSrc.includes("TOOL_DESKTOP_SHELL_CLASS"), "GeneratorPageShell missing TOOL_DESKTOP_SHELL_CLASS");
assert.ok(shellSrc.includes("xl:max-w-[calc(100%-332px)]"), "GeneratorPageShell missing PR #419 CLS column reservation");
assert.ok(shellSrc.includes("<FaqSchema items={faq} />"), "GeneratorPageShell missing <FaqSchema items={faq} />");
assert.ok(shellSrc.includes("getMainSemanticClassName"), "GeneratorPageShell missing Mediavine semantic main class");

assert.match(localeShellSrc, /<article\b[^>]*mv-article-body/, "LocaleToolPage missing <article ... mv-article-body>");
assert.ok(localeShellSrc.includes("<FaqSchema items={faq} />"), "LocaleToolPage missing <FaqSchema items={faq} />");
assert.ok(localeShellSrc.includes("getMainSemanticClassName"), "LocaleToolPage missing Mediavine semantic main class");

// 1. /topics/random-questions-to-ask-friends
const friendsTitle = seoTitle(friendsArticle.metaTitle);
const friendsDesc = friendsArticle.metaDescription;
assert.ok(friendsTitle.length >= 50 && friendsTitle.length <= 58, `/topics/random-questions-to-ask-friends title ${friendsTitle.length}/50-58: ${friendsTitle}`);
assert.ok(friendsDesc.length >= 135 && friendsDesc.length <= 155, `/topics/random-questions-to-ask-friends desc ${friendsDesc.length}/135-155: ${friendsDesc}`);
assert.ok(friendsTitle.startsWith("Random Questions to Ask Your Friends"), `/topics/random-questions-to-ask-friends title must front-load exact query: ${friendsTitle}`);
assert.ok(!friendsTitle.includes("| RandomTopics"), "/topics/random-questions-to-ask-friends must not append brand suffix");
for (const h of ["Funny, Deep & Weird"]) {
  assert.ok(friendsTitle.includes(h), `/topics/random-questions-to-ask-friends title missing "${h}" -> ${friendsTitle}`);
}
for (const h of ["instant generator", "70 funny, deep & weird random questions to ask your friends", "1-click next question", "copy", "pdf", "free, no signup"]) {
  assert.ok(friendsDesc.toLowerCase().includes(h), `/topics/random-questions-to-ask-friends desc missing "${h}" -> ${friendsDesc}`);
}
assert.equal(friendsArticle.heroTitle, "70 Funny, Deep & Weird Random Questions to Ask Your Friends");
assert.ok(friendsArticle.heroSubtitle.includes("ask your friends") && friendsArticle.heroSubtitle.includes("no signup"), "friends heroSubtitle hook missing");
assert.equal(friendsArticle.lastModified, "2026-12-18", "friends lastModified must be 2026-12-18");
assert.ok(friendsArticle.faq.length >= 9, `friends faq expected >= 9, got ${friendsArticle.faq.length}`);
assert.ok(
  friendsArticle.faq.some((f) => f.question.includes("random questions to ask your friends over text")),
  "friends missing new text/call FAQ item",
);
assert.ok(topicsPageSrc.includes('"@type": "FAQPage"'), "/topics/[slug] must emit FAQPage JSON-LD");
assert.ok(topicsPageSrc.includes("Instant Friend Question Generator (Funny, Deep & Weird)"), "/topics/[slug] InlineQuestionGenerator title mismatch");
assert.ok(topicsPageSrc.includes("canonical: `/topics/${article.slug}`"), "/topics/[slug] canonical must stay intact");
assert.ok(topicsPageSrc.includes("languages: hreflangAlternates(`/topics/${article.slug}`)"), "/topics/[slug] hreflang must stay intact");
assert.ok(sitemapUrls.has("https://randomtopics.app/topics/random-questions-to-ask-friends"), "/topics/random-questions-to-ask-friends missing from sitemap");
console.log(`PASS /topics/random-questions-to-ask-friends: title=${friendsTitle.length}/58 desc=${friendsDesc.length}/155 faq=${friendsArticle.faq.length}`);

// 2. /nickname-generator
const nickTitle = extractConst(nickSrc, "TITLE");
const nickDesc = extractConst(nickSrc, "DESCRIPTION");
assert.ok(nickTitle.length >= 50 && nickTitle.length <= 58, `/nickname-generator title ${nickTitle.length}/50-58: ${nickTitle}`);
assert.ok(nickDesc.length >= 135 && nickDesc.length <= 155, `/nickname-generator desc ${nickDesc.length}/135-155: ${nickDesc}`);
assert.ok(nickTitle.startsWith("Nickname Generator:"), `/nickname-generator title must start with "Nickname Generator:": ${nickTitle}`);
assert.ok(!nickTitle.includes("| RandomTopics"), "/nickname-generator must not append brand suffix");
assert.match(nickSrc, /title:\s*\{\s*absolute:\s*TITLE\s*\}/, "/nickname-generator must use title.absolute");
for (const h of ["150+", "Cute, Funny & Gaming", "Ideas", "Free"]) {
  assert.ok(nickTitle.includes(h), `/nickname-generator title missing "${h}" -> ${nickTitle}`);
}
for (const h of ["free nickname generator", "150+", "cute, funny, gaming, cool", "bff", "50 custom picks", "1-click copy", "no login"]) {
  assert.ok(nickDesc.toLowerCase().includes(h), `/nickname-generator desc missing "${h}" -> ${nickDesc}`);
}
assert.ok(nickSrc.includes('heading={["Nickname Generator:", "150+ Cute, Funny & Gaming Ideas"]}'), "/nickname-generator H1 mismatch");
assert.ok(nickSrc.includes('const UPDATED = "2026-12-18";'), "/nickname-generator UPDATED must be 2026-12-18");
assert.ok(nickSrc.includes("compactHeroOnMobile"), "/nickname-generator must keep compactHeroOnMobile");
assert.ok(nickSrc.includes("Is this nickname generator free to use with no login or signup?"), "/nickname-generator missing new FAQ");
assert.ok(nickSrc.includes('href: "/roll-a-username-codes"'), "/nickname-generator must preserve #444 /roll-a-username-codes inlink");
assert.ok(!nickSrc.includes("next/link"), "/nickname-generator must use native <a href>");
assert.ok(nickSrc.includes("alternates: { canonical: PATH, languages: hreflangAlternates(PATH) }"), "/nickname-generator canonical/hreflang must stay intact");
assert.ok(sitemapUrls.has("https://randomtopics.app/nickname-generator"), "/nickname-generator missing from sitemap");
console.log(`PASS /nickname-generator: title=${nickTitle.length}/58 desc=${nickDesc.length}/155 FAQPage+Mediavine+CLS=OK`);

// 3. /ja/gesture-game-odai
const gesture = JA_BATCH1.find((p) => p.path === "/ja/gesture-game-odai");
assert.ok(gesture, "Missing /ja/gesture-game-odai");
const gestureTotal = gesture.groups.reduce((n, g) => n + g.topics.length, 0);
assert.equal(gestureTotal, 154, `/ja/gesture-game-odai count expected 154, got ${gestureTotal}`);
const gestureTitle = gesture.metaTitle.replaceAll("{n}", String(gestureTotal));
const gestureDesc = gesture.description.replaceAll("{n}", String(gestureTotal));
assert.ok(gestureTitle.length <= 32, `/ja/gesture-game-odai title ${gestureTitle.length}/32: ${gestureTitle}`);
assert.ok(gestureTitle.startsWith("ジェスチャーゲーム お題 154選"), `/ja/gesture-game-odai title prefix: ${gestureTitle}`);
for (const h of ["無料", "ランダム", "出題", "面白い", "一覧"]) {
  assert.ok(gestureTitle.includes(h), `/ja/gesture-game-odai title missing "${h}" -> ${gestureTitle}`);
}
assert.ok(gestureDesc.length >= 70 && gestureDesc.length <= 80, `/ja/gesture-game-odai desc ${gestureDesc.length}/70-80: ${gestureDesc}`);
for (const h of ["ジェスチャーゲームのお題154選", "無料ランダム出題", "7ジャンル", "パーティー", "登録不要"]) {
  assert.ok(gestureDesc.includes(h), `/ja/gesture-game-odai desc missing "${h}" -> ${gestureDesc}`);
}
assert.equal(gesture.title, "ジェスチャーゲーム お題 154選｜面白い・簡単〜難しい一覧＆無料ランダム出題");
assert.equal(gesture.faq.length, 8, `/ja/gesture-game-odai faq count expected 8, got ${gesture.faq.length}`);
assert.ok(
  gesture.faq.some((f) => f.question.includes("ジェスチャーゲームのお題を無料でランダム出題できますか")),
  "/ja/gesture-game-odai missing upgraded random-draw FAQ",
);
assert.ok(sitemapUrls.has("https://randomtopics.app/ja/gesture-game-odai"), "/ja/gesture-game-odai missing from sitemap");
console.log(`PASS /ja/gesture-game-odai: title=${gestureTitle.length}/32 desc=${gestureDesc.length}/80 faq=${gesture.faq.length}`);

// 4. /ja/kyukyoku-no-nitaku
const nitaku = JA_BATCH1.find((p) => p.path === "/ja/kyukyoku-no-nitaku");
assert.ok(nitaku, "Missing /ja/kyukyoku-no-nitaku");
const nitakuTotal = nitaku.groups.reduce((n, g) => n + g.topics.length, 0);
assert.equal(nitakuTotal, 150, `/ja/kyukyoku-no-nitaku count expected 150, got ${nitakuTotal}`);
const nitakuTitle = nitaku.metaTitle.replaceAll("{n}", String(nitakuTotal));
const nitakuDesc = nitaku.description.replaceAll("{n}", String(nitakuTotal));
assert.ok(nitakuTitle.length <= 32, `/ja/kyukyoku-no-nitaku title ${nitakuTitle.length}/32: ${nitakuTitle}`);
assert.ok(nitakuTitle.startsWith("究極の二択 恋愛"), `/ja/kyukyoku-no-nitaku title must front-load "究極の二択 恋愛": ${nitakuTitle}`);
for (const h of ["面白い", "150選", "どっち派", "無料", "ランダム"]) {
  assert.ok(nitakuTitle.includes(h), `/ja/kyukyoku-no-nitaku title missing "${h}" -> ${nitakuTitle}`);
}
assert.ok(nitakuDesc.length >= 70 && nitakuDesc.length <= 80, `/ja/kyukyoku-no-nitaku desc ${nitakuDesc.length}/70-80: ${nitakuDesc}`);
for (const h of ["究極の二択", "恋愛", "150問", "どっち派", "7ジャンル", "無料ランダム出題", "登録不要"]) {
  assert.ok(nitakuDesc.includes(h), `/ja/kyukyoku-no-nitaku desc missing "${h}" -> ${nitakuDesc}`);
}
assert.equal(nitaku.title, "究極の二択 恋愛・面白い150選｜2択どっち派を無料ランダム出題");
assert.equal(nitaku.faq.length, 8, `/ja/kyukyoku-no-nitaku faq count expected 8, got ${nitaku.faq.length}`);
assert.ok(
  nitaku.faq.some((f) => f.question.includes("究極の二択の恋愛お題は初対面や好きな人とも使えますか")),
  "/ja/kyukyoku-no-nitaku missing upgraded romance FAQ",
);
assert.ok(sitemapUrls.has("https://randomtopics.app/ja/kyukyoku-no-nitaku"), "/ja/kyukyoku-no-nitaku missing from sitemap");
console.log(`PASS /ja/kyukyoku-no-nitaku: title=${nitakuTitle.length}/32 desc=${nitakuDesc.length}/80 faq=${nitaku.faq.length}`);

// Mediavine + ads.txt + 0-popunder guardrails
const BANNED = /popunder|window\.open\s*\([^)]*blank|adsterra|adsbygoogle|doubleclick\.net|googlesyndication/i;
assert.doesNotMatch(nickSrc, BANNED, "/nickname-generator forbidden ad/popunder pattern");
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

console.log("PASS Item #1676 Wave-10 4-page 0-new-page CTR rescue & Mediavine guardrails verified");
