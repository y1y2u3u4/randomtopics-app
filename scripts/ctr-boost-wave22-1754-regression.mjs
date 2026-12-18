// 2026-12-18 Item #1754 Mediavine Wave-22 0-new-page CTR rescue regression:
// 1) All 4 high-impression low-CTR / Bing-surging pages verified for exact front-loaded search
//    intent Title (50-58 chars, <=60, no brand suffix), tight Meta Description (140-148 chars, <=155),
//    aligned H1 & above-the-fold subtitle, synchronized visible FAQ + single FAQPage JSON-LD,
//    fresh 2026-12-18 date, and same-language cross-links:
//    - /last-name-generator (GSC: last name generator 3,523 imp / 1.6% CTR / pos 7.7 / +84.9 potential)
//    - /topics/random-questions-to-ask-friends (GSC: random questions to ask your friends 1,233 imp / 2.4% CTR / pos 3.9 / +51.1)
//    - /es/generador-de-palabras-aleatorias (GSC: palabras aleatorias 859 imp / 1.4% CTR / pos 5.0 / +43.8)
//    - /coin-flip (Bing exclusive surge: heads or tails 545 imp NEW / heads or tails flip 188 / heads and tails 87 + GSC toss a coin 5,096)
// 2) Guardrails: strict 0 new pages, Mediavine tag + PR #419 CLS reservation
//    (xl:max-w-[calc(100%-332px)]) intact, native <a href> on generator pages,
//    canonical & hreflang intact, /ads.txt 301 intact, 0 popunder/Adsterra/AdSense, 0 YMYL content.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { load } from "./lib/load-typescript.mjs";

const read = (p) => readFileSync(p, "utf8");

const { LAST_NAMES, ORIGIN_LABELS } = load("src/lib/generators/lastNames.ts");
const { WORDS } = load("src/lib/generators/words.ts");
const { SEO_ARTICLES } = load("src/data/seoContent.ts");
const { seoTitle } = load("src/lib/seoTitle.ts");
const sitemap = load("src/app/sitemap.ts").default;
const sitemapUrls = new Set(sitemap().map((e) => e.url));

assert.equal(LAST_NAMES.length, 485, `LAST_NAMES expected 485, got ${LAST_NAMES.length}`);
assert.equal(Object.keys(ORIGIN_LABELS).length, 22, `ORIGIN_LABELS expected 22, got ${Object.keys(ORIGIN_LABELS).length}`);
assert.equal(WORDS.es.length, 1172, `WORDS.es expected 1172, got ${WORDS.es.length}`);

const friendsArticle = SEO_ARTICLES.find((a) => a.slug === "random-questions-to-ask-friends");
assert.ok(friendsArticle, "Missing random-questions-to-ask-friends in SEO_ARTICLES");
assert.equal(
  friendsArticle.sections.reduce((n, s) => n + s.items.length, 0),
  70,
  "random-questions-to-ask-friends count must remain 70",
);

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

// Shared GeneratorPageShell Mediavine + CLS + single FAQPage guardrails
const shellSrc = read("src/components/generators/GeneratorPageShell.tsx");
assert.match(shellSrc, /<article\b[^>]*mv-article-body/, "GeneratorPageShell missing <article ... mv-article-body>");
assert.ok(shellSrc.includes("<ToolSidebar"), "GeneratorPageShell missing <ToolSidebar>");
assert.ok(shellSrc.includes("TOOL_DESKTOP_SHELL_CLASS"), "GeneratorPageShell missing TOOL_DESKTOP_SHELL_CLASS");
assert.ok(shellSrc.includes("xl:max-w-[calc(100%-332px)]"), "GeneratorPageShell missing PR #419 CLS reservation");
assert.ok(shellSrc.includes("getMainSemanticClassName"), "GeneratorPageShell missing Mediavine semantic main class");
assert.equal((shellSrc.match(/<FaqSchema\b/g) || []).length, 1, "GeneratorPageShell must mount exactly one <FaqSchema>");

const lnSrc = read("src/app/last-name-generator/page.tsx");
const esWordsSrc = read("src/app/es/generador-de-palabras-aleatorias/page.tsx");
const coinSrc = read("src/app/coin-flip/page.tsx");
const topicsPageSrc = read("src/app/topics/[slug]/page.tsx");

// 1. /last-name-generator
const lnTitle = extractConst(lnSrc, "TITLE");
const lnDesc = extractConst(lnSrc, "DESCRIPTION");
assert.ok(lnTitle.length >= 50 && lnTitle.length <= 58, `/last-name-generator title ${lnTitle.length}/50-58: ${lnTitle}`);
assert.ok(lnDesc.length >= 140 && lnDesc.length <= 148, `/last-name-generator desc ${lnDesc.length}/140-148: ${lnDesc}`);
assert.ok(lnTitle.startsWith("Random Last Name Generator:"), `/last-name-generator title prefix: ${lnTitle}`);
assert.ok(!lnTitle.includes("| RandomTopics"), "/last-name-generator must not append brand suffix");
assert.match(lnSrc, /title:\s*\{\s*absolute:\s*TITLE\s*\}/, "/last-name-generator must use title.absolute");
for (const h of ["485+", "Real Surnames", "No Signup"]) {
  assert.ok(lnTitle.includes(h), `/last-name-generator title missing "${h}" -> ${lnTitle}`);
}
for (const h of ["instant random last name generator", "1–20", "485+ realistic surnames", "meanings", "22 origins", "free, no signup"]) {
  assert.ok(lnDesc.toLowerCase().includes(h), `/last-name-generator desc missing "${h}" -> ${lnDesc}`);
}
assert.ok(lnSrc.includes('heading={["Instant Random Last Name Generator:", "485+ Real Surnames & Meanings"]}'), "/last-name-generator H1 aligned");
assert.ok(lnSrc.includes("compactHeroOnMobile"), "/last-name-generator compactHeroOnMobile intact");
assert.ok(lnSrc.includes("inShort="), "/last-name-generator inShort direct answer present");
assert.ok(lnSrc.includes("Quick use-case guide"), "/last-name-generator quick use-case guide present");
assert.ok(lnSrc.includes("Are these realistic surnames or fantasy last names, and is it free with no signup?"), "/last-name-generator Wave-22 FAQ present");
assert.ok(!lnSrc.includes("next/link"), "/last-name-generator must use native <a href> for Mediavine full-document loads");
assert.equal((lnSrc.match(/<FaqSchema\b/g) || []).length, 0, "/last-name-generator delegates single <FaqSchema> to GeneratorPageShell");
for (const href of ["/surname-generator", "/random-name-generator", "/middle-name-generator", "/character-name-generator", "/fantasy-name-generator", "/dnd-name-generator", "/druid-name-generator", "/woman-name-generator", "/nickname-generator", "/username-generator"]) {
  assert.ok(lnSrc.includes(`href: "${href}"`), `/last-name-generator missing related link ${href}`);
}
assert.ok(lnSrc.includes("alternates: { canonical: PATH, languages: hreflangAlternates(PATH) }"), "/last-name-generator canonical/hreflang intact");
assert.ok(sitemapUrls.has("https://randomtopics.app/last-name-generator"), "/last-name-generator missing from sitemap");
console.log(`PASS /last-name-generator: title=${lnTitle.length}/58 desc=${lnDesc.length}/148`);

// 2. /topics/random-questions-to-ask-friends
const friendsTitle = seoTitle(friendsArticle.metaTitle);
const friendsDesc = friendsArticle.metaDescription;
assert.ok(friendsTitle.length >= 50 && friendsTitle.length <= 58, `/topics/random-questions-to-ask-friends title ${friendsTitle.length}/50-58: ${friendsTitle}`);
assert.ok(friendsDesc.length >= 140 && friendsDesc.length <= 148, `/topics/random-questions-to-ask-friends desc ${friendsDesc.length}/140-148: ${friendsDesc}`);
assert.ok(friendsTitle.startsWith("Random Questions to Ask Your Friends:"), `/topics/random-questions-to-ask-friends title prefix: ${friendsTitle}`);
assert.ok(!friendsTitle.includes("| RandomTopics"), "/topics/random-questions-to-ask-friends must not append brand suffix");
assert.ok(friendsTitle.includes("Funny, Deep & Weird"), `/topics/random-questions-to-ask-friends title missing Funny, Deep & Weird -> ${friendsTitle}`);
for (const h of ["instant generator", "70 funny, deep & weird random questions to ask your friends", "6 vibes", "1-click next question", "copy", "pdf", "free, no signup"]) {
  assert.ok(friendsDesc.toLowerCase().includes(h), `/topics/random-questions-to-ask-friends desc missing "${h}" -> ${friendsDesc}`);
}
assert.equal(friendsArticle.heroTitle, "70 Funny, Deep & Weird Random Questions to Ask Your Friends");
assert.equal(friendsArticle.lastModified, "2026-12-18");
assert.ok(friendsArticle.faq.length >= 11, `/topics/random-questions-to-ask-friends expected >=11 FAQs, got ${friendsArticle.faq.length}`);
assert.ok(
  friendsArticle.faq.some((f) => f.question.includes("How do I use this instant generator for funny, deep, and weird questions to ask friends?")),
  "/topics/random-questions-to-ask-friends Wave-22 FAQ missing",
);
for (const href of ["/most-likely-to", "/never-have-i-ever", "/21-questions", "/hot-seat-questions", "/paranoia-questions", "/deep-conversation-question-generator", "/two-truths-and-a-lie", "/friends-wrapped", "/question-generator", "/this-or-that", "/truth-or-dare"]) {
  assert.ok(friendsArticle.relatedLinks.some((l) => l.href === href), `/topics/random-questions-to-ask-friends missing party/Q&A link ${href}`);
}
assert.ok(topicsPageSrc.includes("Instant Friend Question Generator (Funny, Deep & Weird)"), "/topics/[slug] InlineQuestionGenerator title updated");
assert.ok(topicsPageSrc.includes('"@type": "FAQPage"'), "/topics/[slug] FAQPage JSON-LD intact");
assert.ok(sitemapUrls.has("https://randomtopics.app/topics/random-questions-to-ask-friends"), "/topics/random-questions-to-ask-friends missing from sitemap");
console.log(`PASS /topics/random-questions-to-ask-friends: title=${friendsTitle.length}/58 desc=${friendsDesc.length}/148 faq=${friendsArticle.faq.length}`);

// 3. /es/generador-de-palabras-aleatorias
const esWordsTitle = extractConst(esWordsSrc, "TITLE", { "WORDS.es.length": WORDS.es.length });
const esWordsDesc = extractConst(esWordsSrc, "DESCRIPTION", { "WORDS.es.length": WORDS.es.length });
assert.ok(esWordsTitle.length >= 50 && esWordsTitle.length <= 58, `/es/generador-de-palabras-aleatorias title ${esWordsTitle.length}/50-58: ${esWordsTitle}`);
assert.ok(esWordsDesc.length >= 140 && esWordsDesc.length <= 148, `/es/generador-de-palabras-aleatorias desc ${esWordsDesc.length}/140-148: ${esWordsDesc}`);
assert.ok(esWordsTitle.startsWith("Generador de Palabras Aleatorias Online Gratis"), `/es/generador-de-palabras-aleatorias title prefix: ${esWordsTitle}`);
assert.ok(esWordsTitle.includes(String(WORDS.es.length)), `/es/generador-de-palabras-aleatorias title missing count: ${esWordsTitle}`);
for (const h of ["generador de palabras aleatorias online gratis", "1–50", String(WORDS.es.length), "1 clic", "sustantivo", "verbo", "adjetivo", "letra", "basta", "mímica", "sin registro"]) {
  assert.ok(esWordsDesc.toLowerCase().includes(h), `/es/generador-de-palabras-aleatorias desc missing "${h}" -> ${esWordsDesc}`);
}
assert.ok(esWordsSrc.includes('heading={["Generador de Palabras Aleatorias", `Online Gratis (${WORDS.es.length})`]}'), "/es/generador-de-palabras-aleatorias H1 aligned");
assert.ok(esWordsSrc.includes("compactHeroOnMobile"), "/es/generador-de-palabras-aleatorias compactHeroOnMobile intact");
assert.ok(esWordsSrc.includes("¿Cómo usar este generador de palabras aleatorias online gratis sin instalar nada?"), "/es/generador-de-palabras-aleatorias Wave-22 FAQ present");
for (const href of ["/es/palabras-para-pictionary", "/es/ruleta-de-letras", "/es/charades", "/es/ideas-para-dibujar", "/es/ideas-para-escribir-historias", "/es/conversation", "/es/writing", "/es/question-generator", "/es/ruleta-de-nombres", "/es/ruleta-si-o-no", "/es/adivinanzas-para-ninos"]) {
  assert.ok(esWordsSrc.includes(`href: "${href}"`), `/es/generador-de-palabras-aleatorias missing Spanish related link ${href}`);
}
assert.ok(!esWordsSrc.includes("next/link"), "/es/generador-de-palabras-aleatorias must use native <a href>");
assert.ok(esWordsSrc.includes('updated="2026-12-18"'), "/es/generador-de-palabras-aleatorias updated date fresh");
assert.ok(sitemapUrls.has("https://randomtopics.app/es/generador-de-palabras-aleatorias"), "/es/generador-de-palabras-aleatorias missing from sitemap");
console.log(`PASS /es/generador-de-palabras-aleatorias: title=${esWordsTitle.length}/58 desc=${esWordsDesc.length}/148`);

// 4. /coin-flip
const coinTitle = extractConst(coinSrc, "TITLE");
const coinDesc = extractConst(coinSrc, "DESCRIPTION");
assert.ok(coinTitle.length >= 50 && coinTitle.length <= 58, `/coin-flip title ${coinTitle.length}/50-58: ${coinTitle}`);
assert.ok(coinDesc.length >= 140 && coinDesc.length <= 148, `/coin-flip desc ${coinDesc.length}/140-148: ${coinDesc}`);
assert.ok(coinTitle.startsWith("Heads or Tails Coin Flip"), `/coin-flip title prefix: ${coinTitle}`);
assert.ok(!coinTitle.includes("| RandomTopics"), "/coin-flip must not append brand suffix");
assert.match(coinSrc, /title:\s*\{\s*absolute:\s*TITLE\s*\}/, "/coin-flip must use title.absolute");
for (const h of ["Heads or Tails", "Coin Flip", "Instant 50/50", "Virtual Coin Toss"]) {
  assert.ok(coinTitle.includes(h), `/coin-flip title missing "${h}" -> ${coinTitle}`);
}
for (const h of ["toss a coin", "flip a coin", "instant 50/50", "heads or tails flip", "heads and tails", "3d spin", "spacebar", "best of 3/5/7", "10–100 multi-toss", "no signup"]) {
  assert.ok(coinDesc.toLowerCase().includes(h), `/coin-flip desc missing "${h}" -> ${coinDesc}`);
}
assert.ok(coinSrc.includes('heading={["Heads or Tails Coin Flip:", "Instant 50/50 Virtual Coin Toss"]}'), "/coin-flip H1 aligned");
assert.ok(coinSrc.includes("compactHeroOnMobile"), "/coin-flip compactHeroOnMobile intact");
assert.ok(coinSrc.includes("How does this instant 50/50 virtual coin toss work for Heads or Tails?"), "/coin-flip Wave-22 FAQ present");
assert.ok(!coinSrc.includes("next/link"), "/coin-flip must use native <a href>");
assert.equal((coinSrc.match(/<FaqSchema\b/g) || []).length, 0, "/coin-flip delegates single <FaqSchema> to GeneratorPageShell");
assert.ok(coinSrc.includes("alternates: { canonical: PATH, languages: hreflangAlternates(PATH) }"), "/coin-flip canonical/hreflang intact");
assert.ok(sitemapUrls.has("https://randomtopics.app/coin-flip"), "/coin-flip missing from sitemap");
console.log(`PASS /coin-flip: title=${coinTitle.length}/58 desc=${coinDesc.length}/148`);

// Uniqueness + Mediavine + ads.txt + 0-popunder + 0-YMYL guardrails
const titles = [lnTitle, friendsTitle, esWordsTitle, coinTitle];
assert.equal(new Set(titles.map((t) => t.toLowerCase())).size, 4, "All 4 Wave-22 titles must be unique");

const BANNED_AD = /popunder|window\.open\s*\([^)]*blank|adsterra|adsbygoogle|doubleclick\.net|googlesyndication/i;
const BANNED_YMYL = /\b(medical advice|diagnose|prescription|tax advice|legal advice|investment advice)\b/i;
for (const [label, src] of [
  ["/last-name-generator", lnSrc],
  ["/es/generador-de-palabras-aleatorias", esWordsSrc],
  ["/coin-flip", coinSrc],
  ["/topics/random-questions-to-ask-friends", `${friendsTitle} ${friendsDesc} ${friendsArticle.heroSubtitle}`],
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

console.log("PASS Item #1754 Wave-22 4-page 0-new-page CTR rescue & Mediavine/CLS/YMYL guardrails verified");
