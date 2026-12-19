// 2026-12-19 Item #1859 Mediavine Wave-38 0-new-page CTR rescue regression:
// 1) Verifies strict 0-new-page in-place Title (50-58 chars <=60, absolute, no brand suffix),
//    Meta Description (140-148 chars <=155), H1, and above-the-fold direct-answer/action hook
//    upgrades on 5 high-impression low-CTR pages (+353 weekly clicks, bing-diff/2026-12-19.md §5):
//    - /es/conversation (temas de conversacion / temas de conversación, 3,542 imp / 21 clicks)
//    - /last-name-generator (last name generator, 3,319 imp / 54 clicks)
//    - /nickname-generator (nickname / nickname generator, 1,883 imp / 20 clicks)
//    - /topics/random-questions-to-ask-friends (random questions to ask your friends, 1,218 imp / 25 clicks)
//    - /es/generador-de-palabras-aleatorias (palabras aleatorias, 851 imp / 11 clicks)
// 2) Guardrails: strict 0 new pages, Mediavine tag + PR #419 CLS reservation
//    (xl:max-w-[calc(100%-332px)]) intact, single FAQPage JSON-LD, native <a href> (0 next/link),
//    canonical & hreflang intact, /ads.txt 301 intact, 0 popunder/Adsterra/AdSense/YMYL.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { load } from "./lib/load-typescript.mjs";

const read = (p) => readFileSync(p, "utf8");
const sitemap = load("src/app/sitemap.ts").default;
const sitemapUrls = new Set(sitemap().map((e) => e.url));
const { WORDS } = load("src/lib/generators/words.ts");
const { SEO_ARTICLES } = load("src/data/seoContent.ts");

const extractConst = (src, name, vars = {}) => {
  const m = src.match(new RegExp(`const ${name} =\\s*(?:([\`"])([\\s\\S]*?)\\1);`));
  assert.ok(m, `Missing const ${name}`);
  let val = m[2];
  for (const [k, v] of Object.entries(vars)) {
    val = val.replaceAll(`\${${k}}`, String(v));
  }
  return val;
};

// Shared GeneratorPageShell Mediavine + CLS + single FaqSchema guardrails
const genShellSrc = read("src/components/generators/GeneratorPageShell.tsx");
assert.match(genShellSrc, /<article\b[^>]*mv-article-body/, "GeneratorPageShell missing mv-article-body");
assert.ok(genShellSrc.includes("<ToolSidebar"), "GeneratorPageShell missing <ToolSidebar>");
assert.ok(genShellSrc.includes("xl:max-w-[calc(100%-332px)]"), "GeneratorPageShell missing PR #419 CLS reservation");
assert.equal((genShellSrc.match(/<FaqSchema\b/g) || []).length, 1, "GeneratorPageShell must mount exactly one <FaqSchema>");

// 1. /es/conversation
const esConvSrc = read("src/app/es/conversation/page.tsx");
const esConvTitle = esConvSrc.match(/title:\s*\{\s*absolute:\s*"([^"]+)"\s*\}/)?.[1];
const esConvDesc = esConvSrc.match(/description:\s*\n?\s*"([^"]+)"/)?.[1];
assert.ok(esConvTitle && esConvTitle.length >= 50 && esConvTitle.length <= 58, `/es/conversation title ${esConvTitle?.length}/50-58: ${esConvTitle}`);
assert.ok(esConvDesc && esConvDesc.length >= 140 && esConvDesc.length <= 148, `/es/conversation desc ${esConvDesc?.length}/140-148: ${esConvDesc}`);
assert.ok(esConvTitle.startsWith("Temas de Conversación"), `/es/conversation title prefix: ${esConvTitle}`);
for (const h of ["al Azar", "320 Ideas Gratis", "1 Clic"]) {
  assert.ok(esConvTitle.includes(h), `/es/conversation title missing "${h}" -> ${esConvTitle}`);
}
for (const h of ["genera 320 temas de conversación al azar", "1 clic", "16 categorías", "romper el hielo", "fiestas", "pareja", "whatsapp", "copia gratis", "sin registro"]) {
  assert.ok(esConvDesc.toLowerCase().includes(h), `/es/conversation desc missing "${h}" -> ${esConvDesc}`);
}
assert.ok(esConvSrc.includes(`title: "${esConvTitle}"`), "/es/conversation openGraph.title must match metadata title");
assert.ok(esConvSrc.includes(`"${esConvDesc}"`), "/es/conversation openGraph/JSON-LD description must match metadata description");
assert.ok(esConvSrc.includes('title="Temas de Conversación al Azar: 320 Ideas Gratis en 1 Clic"'), "/es/conversation H1 mismatch");
assert.ok(esConvSrc.includes("Pulsa Generar y saca 1 de 320 temas de conversación al azar"), "/es/conversation ATF hook mismatch");
assert.equal((esConvSrc.match(/<FaqSchema\b/g) || []).length, 1, "/es/conversation must mount single <FaqSchema>");
assert.ok(esConvSrc.includes("mv-content-conversation") && esConvSrc.includes("xl:max-w-[calc(100%-332px)]"), "/es/conversation Mediavine/CLS intact");
assert.ok(!esConvSrc.includes("next/link"), "/es/conversation must use native <a href>");
assert.ok(sitemapUrls.has("https://randomtopics.app/es/conversation"), "/es/conversation missing from sitemap");

// 2. /last-name-generator
const lnSrc = read("src/app/last-name-generator/page.tsx");
const lnTitle = extractConst(lnSrc, "TITLE");
const lnDesc = extractConst(lnSrc, "DESCRIPTION");
assert.ok(lnTitle.length >= 50 && lnTitle.length <= 58, `/last-name-generator title ${lnTitle.length}/50-58: ${lnTitle}`);
assert.ok(lnDesc.length >= 140 && lnDesc.length <= 148, `/last-name-generator desc ${lnDesc.length}/140-148: ${lnDesc}`);
assert.ok(lnTitle.startsWith("Last Name Generator:"), `/last-name-generator title prefix: ${lnTitle}`);
assert.match(lnSrc, /title:\s*\{\s*absolute:\s*TITLE\s*\}/, "/last-name-generator must use title.absolute");
for (const h of ["485+ Surnames", "Filter & Batch Copy"]) {
  assert.ok(lnTitle.includes(h), `/last-name-generator title missing "${h}" -> ${lnTitle}`);
}
for (const h of ["filter 485+ real last names", "22 origins & style", "writing or characters", "batch copy with meanings", "1 click", "free, no login"]) {
  assert.ok(lnDesc.toLowerCase().includes(h), `/last-name-generator desc missing "${h}" -> ${lnDesc}`);
}
assert.ok(lnSrc.includes('heading={["Last Name Generator:", "Filter 22 Origins & Batch Copy 485+ Surnames"]}'), "/last-name-generator H1 mismatch");
assert.ok(lnSrc.includes("1-click batch copy with meanings, free & no login."), "/last-name-generator ATF hook mismatch");
assert.ok(lnSrc.includes("compactHeroOnMobile"), "/last-name-generator compactHeroOnMobile intact");
assert.equal((lnSrc.match(/<FaqSchema\b/g) || []).length, 0, "/last-name-generator delegates <FaqSchema> to GeneratorPageShell");
assert.ok(!lnSrc.includes("next/link"), "/last-name-generator must use native <a href>");
assert.ok(sitemapUrls.has("https://randomtopics.app/last-name-generator"), "/last-name-generator missing from sitemap");

// 3. /nickname-generator
const nickSrc = read("src/app/nickname-generator/page.tsx");
const nickTitle = extractConst(nickSrc, "TITLE");
const nickDesc = extractConst(nickSrc, "DESCRIPTION");
assert.ok(nickTitle.length >= 50 && nickTitle.length <= 58, `/nickname-generator title ${nickTitle.length}/50-58: ${nickTitle}`);
assert.ok(nickDesc.length >= 140 && nickDesc.length <= 148, `/nickname-generator desc ${nickDesc.length}/140-148: ${nickDesc}`);
assert.ok(nickTitle.startsWith("Nickname Generator:"), `/nickname-generator title prefix: ${nickTitle}`);
assert.match(nickSrc, /title:\s*\{\s*absolute:\s*TITLE\s*\}/, "/nickname-generator must use title.absolute");
for (const h of ["Cute", "Cool", "Gaming", "Couple Nicknames"]) {
  assert.ok(nickTitle.includes(h), `/nickname-generator title missing "${h}" -> ${nickTitle}`);
}
for (const h of ["1-click nickname generator", "cute, cool, funny, gaming & couple nicknames", "150+ ideas", "50 custom picks", "free, no login"]) {
  assert.ok(nickDesc.toLowerCase().includes(h), `/nickname-generator desc missing "${h}" -> ${nickDesc}`);
}
assert.ok(nickSrc.includes('heading={["Nickname Generator:", "Cute, Cool, Gaming & Couple Nicknames (1-Click)"]}'), "/nickname-generator H1 mismatch");
assert.ok(nickSrc.includes("for instant couple, friend & gamer nicknames"), "/nickname-generator ATF hook mismatch");
assert.ok(nickSrc.includes("compactHeroOnMobile"), "/nickname-generator compactHeroOnMobile intact");
assert.equal((nickSrc.match(/<FaqSchema\b/g) || []).length, 0, "/nickname-generator delegates <FaqSchema> to GeneratorPageShell");
assert.ok(!nickSrc.includes("next/link"), "/nickname-generator must use native <a href>");
assert.ok(sitemapUrls.has("https://randomtopics.app/nickname-generator"), "/nickname-generator missing from sitemap");

// 4. /topics/random-questions-to-ask-friends
const friendsArticle = SEO_ARTICLES.find((a) => a.slug === "random-questions-to-ask-friends");
assert.ok(friendsArticle, "Missing random-questions-to-ask-friends in SEO_ARTICLES");
const friendsCount = friendsArticle.sections.reduce((sum, s) => sum + s.items.length, 0);
assert.equal(friendsCount, 70, "random-questions-to-ask-friends count must remain 70");
assert.ok(friendsArticle.metaTitle.length >= 50 && friendsArticle.metaTitle.length <= 58, `/topics/random-questions-to-ask-friends title ${friendsArticle.metaTitle.length}/50-58: ${friendsArticle.metaTitle}`);
assert.ok(friendsArticle.metaDescription.length >= 140 && friendsArticle.metaDescription.length <= 148, `/topics/random-questions-to-ask-friends desc ${friendsArticle.metaDescription.length}/140-148: ${friendsArticle.metaDescription}`);
assert.ok(friendsArticle.metaTitle.startsWith("Random Questions to Ask Your Friends:"), `/topics/random-questions-to-ask-friends title prefix: ${friendsArticle.metaTitle}`);
for (const h of ["70", "Funny", "Deep", "2AM"]) {
  assert.ok(friendsArticle.metaTitle.includes(h), `/topics/random-questions-to-ask-friends title missing "${h}" -> ${friendsArticle.metaTitle}`);
}
for (const h of ["draw 70 random questions to ask your friends", "1 click", "funny, deep & late-night", "end awkward silences", "chat or pdf", "no login"]) {
  assert.ok(friendsArticle.metaDescription.toLowerCase().includes(h), `/topics/random-questions-to-ask-friends desc missing "${h}" -> ${friendsArticle.metaDescription}`);
}
assert.equal(friendsArticle.heroTitle, "70 Random Questions to Ask Your Friends: Funny, Deep & Late-Night", "/topics/random-questions-to-ask-friends H1 mismatch");
assert.ok(friendsArticle.heroSubtitle.includes("Skip awkward silences") && friendsArticle.heroSubtitle.includes("free with no login"), "/topics/random-questions-to-ask-friends heroSubtitle mismatch");
assert.ok(friendsArticle.directAnswer?.includes("Tap Give Me a Question above") && friendsArticle.directAnswer?.includes("100% free with no login"), "/topics/random-questions-to-ask-friends directAnswer mismatch");
assert.ok(sitemapUrls.has("https://randomtopics.app/topics/random-questions-to-ask-friends"), "/topics/random-questions-to-ask-friends missing from sitemap");

// 5. /es/generador-de-palabras-aleatorias
const esWordsSrc = read("src/app/es/generador-de-palabras-aleatorias/page.tsx");
const esWordsTitle = extractConst(esWordsSrc, "TITLE", { "WORDS.es.length": WORDS.es.length });
const esWordsDesc = extractConst(esWordsSrc, "DESCRIPTION", { "WORDS.es.length": WORDS.es.length });
assert.ok(esWordsTitle.length >= 50 && esWordsTitle.length <= 58, `/es/generador-de-palabras-aleatorias title ${esWordsTitle.length}/50-58: ${esWordsTitle}`);
assert.ok(esWordsDesc.length >= 140 && esWordsDesc.length <= 148, `/es/generador-de-palabras-aleatorias desc ${esWordsDesc.length}/140-148: ${esWordsDesc}`);
assert.ok(esWordsTitle.startsWith("Palabras Aleatorias:"), `/es/generador-de-palabras-aleatorias title prefix: ${esWordsTitle}`);
assert.match(esWordsSrc, /title:\s*\{\s*absolute:\s*TITLE\s*\}/, "/es/generador-de-palabras-aleatorias must use title.absolute");
for (const h of [String(WORDS.es.length), "Gratis", "Juegos y Escribir"]) {
  assert.ok(esWordsTitle.includes(h), `/es/generador-de-palabras-aleatorias title missing "${h}" -> ${esWordsTitle}`);
}
for (const h of ["genera y copia", "1–50 palabras aleatorias", String(WORDS.es.length), "longitud", "categoría", "letra", "juegos y escribir", "gratis, sin registro"]) {
  assert.ok(esWordsDesc.toLowerCase().includes(h), `/es/generador-de-palabras-aleatorias desc missing "${h}" -> ${esWordsDesc}`);
}
assert.ok(esWordsSrc.includes('heading={["Palabras Aleatorias:", `Filtra por Longitud y Tipo (${WORDS.es.length} Gratis)`]}'), "/es/generador-de-palabras-aleatorias H1 mismatch");
assert.ok(esWordsSrc.includes("compactHeroOnMobile"), "/es/generador-de-palabras-aleatorias compactHeroOnMobile intact");
assert.equal((esWordsSrc.match(/<FaqSchema\b/g) || []).length, 0, "/es/generador-de-palabras-aleatorias delegates <FaqSchema> to GeneratorPageShell");
assert.ok(!esWordsSrc.includes("next/link"), "/es/generador-de-palabras-aleatorias must use native <a href>");
assert.ok(sitemapUrls.has("https://randomtopics.app/es/generador-de-palabras-aleatorias"), "/es/generador-de-palabras-aleatorias missing from sitemap");

// Uniqueness + Mediavine + ads.txt + 0-popunder + 0-YMYL guardrails
const allTitles = [esConvTitle, lnTitle, nickTitle, friendsArticle.metaTitle, esWordsTitle];
assert.equal(new Set(allTitles.map((t) => t.toLowerCase())).size, 5, "All 5 Wave-38 titles must be unique");
for (const t of allTitles) {
  assert.ok(!t.includes("| RandomTopics") && !t.includes("| Random Topics"), `Must not append brand suffix: ${t}`);
}

const BANNED_AD = /adsterra|popunder|googlesyndication|adsbygoogle/i;
const BANNED_YMYL = /\b(medical advice|diagnose|prescription|tax advice|legal advice|investment advice)\b/i;
for (const [label, src] of [
  ["/es/conversation", esConvSrc],
  ["/last-name-generator", lnSrc],
  ["/nickname-generator", nickSrc],
  ["/es/generador-de-palabras-aleatorias", esWordsSrc],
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
  `PASS Wave-38 (#1859): /es/conversation (${esConvTitle.length}/${esConvDesc.length}), /last-name-generator (${lnTitle.length}/${lnDesc.length}), /nickname-generator (${nickTitle.length}/${nickDesc.length}), /topics/random-questions-to-ask-friends (${friendsArticle.metaTitle.length}/${friendsArticle.metaDescription.length}), /es/generador-de-palabras-aleatorias (${esWordsTitle.length}/${esWordsDesc.length}) OK`,
);
