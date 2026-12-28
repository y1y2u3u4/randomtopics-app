// 2026-12-18 Item #1768 Mediavine Wave-26 0-new-page CTR & Dual-Engine Hub Rescue regression:
// 1) All 4 high-leverage hub / Bing-exclusive existing pages verified for exact front-loaded
//    native search intent Title (50-58 chars, <=60, no brand suffix), tight Meta Description
//    (140-148 chars, <=155), aligned H1 & above-the-fold quick-select / instant-play hook,
//    synchronized visible FAQ + single FAQPage JSON-LD, fresh 2026-12-18 date, real uninflated
//    counts, and intact canonical/hreflang:
//    - / (EN home: random research topic generator 121 imp/39 clicks, pick a topic 81 imp,
//         random topic for speaking 54 imp, topic randomizer 53 imp; 517 curated topics / 16 categories)
//    - /es (ES home, Google 277 + Bing 27 rising: temas al azar 61 imp/pos 2.5, temas aleatorios
//           56 imp/pos 2.0; 517 ES topics / 16 categorías)
//    - /tr (TR home: rastgele konu seçici 99 imp/42 clicks/pos 2.2; 72 TR topics / 6 categories)
//    - /1-or-2 (Bing-exclusive 1 or 2 285 imp/1 click/pos 5.0; fair 50/50 picker + Best of 3/5)
// 2) Guardrails: strict 0 new pages, Mediavine tag + semantic mv-content classes + CLS-safe
//    ATF intact, canonical & hreflang intact, /ads.txt 301 intact, 0 popunder/Adsterra/AdSense,
//    0 YMYL content.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { load } from "./lib/load-typescript.mjs";

const read = (p) => readFileSync(p, "utf8");

const { getLocalizedTopics } = load("src/data/topics.es.ts");
const { CATEGORIES } = load("src/data/types.ts");
const { TR_GENERAL_TOPICS } = load("src/data/turkishTopics.ts");
const sitemap = load("src/app/sitemap.ts").default;
const sitemapUrls = new Set(sitemap().map((e) => e.url));

const enCount = getLocalizedTopics("en").length;
const esCount = getLocalizedTopics("es").length;
const trCount = TR_GENERAL_TOPICS.reduce((n, g) => n + g.topics.length, 0);
assert.ok(enCount >= 500, `EN topic pool expected >=500, got ${enCount}`);
assert.ok(esCount >= 500, `ES topic pool expected >=500, got ${esCount}`);
assert.equal(CATEGORIES.length, 16, `Categories expected 16, got ${CATEGORIES.length}`);
assert.equal(trCount, 72, `TR general topics expected 72, got ${trCount}`);
assert.equal(TR_GENERAL_TOPICS.length, 6, `TR groups expected 6, got ${TR_GENERAL_TOPICS.length}`);

// Strict 0 new URLs check
for (const forbidden of [
  "src/app/topic-randomizer",
  "src/app/pick-a-topic",
  "src/app/random-topic-for-speaking",
  "src/app/random-research-topic-generator",
  "src/app/es/temas-al-azar",
  "src/app/es/temas-aleatorios",
  "src/app/tr/rastgele-konu-secici",
  "src/app/pick-1-or-2",
  "src/app/1-or-2-generator",
]) {
  assert.ok(!existsSync(forbidden), `Strict 0 new pages: ${forbidden} must not exist`);
}

const extractConst = (src, name) => {
  const m = src.match(new RegExp(`const ${name} =\\s*(?:"([^"]+)"|\\n\\s*"([^"]+)")`, "s"));
  assert.ok(m, `Missing const ${name}`);
  return m[1] ?? m[2];
};

// Shared shell Mediavine + CLS + single FAQPage guardrails
const genShell = read("src/components/generators/GeneratorPageShell.tsx");
assert.match(genShell, /<article\b[^>]*mv-article-body/, "GeneratorPageShell missing <article ... mv-article-body>");
assert.ok(genShell.includes("<ToolSidebar"), "GeneratorPageShell missing <ToolSidebar>");
assert.ok(genShell.includes("TOOL_DESKTOP_SHELL_CLASS"), "GeneratorPageShell missing TOOL_DESKTOP_SHELL_CLASS");
assert.ok(genShell.includes("xl:max-w-[calc(100%-332px)]"), "GeneratorPageShell missing CLS reservation");
assert.ok(genShell.includes("getMainSemanticClassName"), "GeneratorPageShell missing Mediavine semantic main class");
assert.equal((genShell.match(/<FaqSchema\b/g) || []).length, 1, "GeneratorPageShell must mount exactly one <FaqSchema>");

const trShell = read("src/components/TurkishToolPage.tsx");
assert.match(trShell, /<article\b[^>]*mv-article-body/, "TurkishToolPage missing <article ... mv-article-body>");
assert.ok(trShell.includes("getMainSemanticClassName"), "TurkishToolPage missing Mediavine semantic main class");
assert.equal((trShell.match(/<FaqSchema\b/g) || []).length, 1, "TurkishToolPage must mount exactly one <FaqSchema>");

// 1. / (EN homepage)
const homeSrc = read("src/app/page.tsx");
const homeTitle = extractConst(homeSrc, "HOME_TITLE");
const homeDesc = extractConst(homeSrc, "HOME_DESCRIPTION");
assert.ok(homeTitle.length >= 50 && homeTitle.length <= 58, `/ title ${homeTitle.length}/50-58: ${homeTitle}`);
assert.ok(homeDesc.length >= 140 && homeDesc.length <= 148, `/ desc ${homeDesc.length}/140-148: ${homeDesc}`);
assert.ok(homeTitle.startsWith("Random Topic Generator:"), `/ title prefix: ${homeTitle}`);
assert.ok(!homeTitle.includes("| RandomTopics") && !homeTitle.includes("| Random Topics"), "/ must not append brand suffix");
assert.match(homeSrc, /title:\s*\{\s*absolute:\s*HOME_TITLE\s*\}/, "/ must use title.absolute");
for (const h of ["Random Topic Generator", "Topic Randomizer", "Pick a Topic"]) {
  assert.ok(homeTitle.includes(h), `/ title missing "${h}" -> ${homeTitle}`);
}
for (const h of ["free topic randomizer", "pick a random topic", "1 click", "500+ ideas", "speaking", "research", "16 categories", "no signup"]) {
  assert.ok(homeDesc.toLowerCase().includes(h), `/ desc missing "${h}" -> ${homeDesc}`);
}
assert.ok(homeSrc.includes('title="Random Topic Generator & Topic Randomizer"'), "/ H1 aligned");
assert.ok(homeSrc.includes("compactMobileHero"), "/ compactMobileHero intact");
assert.ok(homeSrc.includes('mv-content mv-content-home'), "/ Mediavine semantic main class intact");
assert.ok(homeSrc.includes('dateModified: "2026-12-18"'), "/ dateModified fresh");
assert.ok(homeSrc.includes('canonical: "/"') && homeSrc.includes('hreflangAlternates("/")'), "/ canonical/hreflang intact");
assert.equal((homeSrc.match(/"@type":\s*"FAQPage"/g) || []).length, 1, "/ must have exactly one FAQPage schema");
for (const q of [
  "Can this topic randomizer pick a random topic for speaking or presentations?",
  "Where can I find a random research topic generator for a paper or school project?",
]) {
  assert.ok(homeSrc.split(q).length - 1 >= 2, `/ Wave-26 FAQ synced in JSON-LD + visible HTML: ${q}`);
}
for (const href of ["/speech", "/research-topic-generator", "/spin-the-wheel", "/debate", "/writing-topic-generator", "/1-or-2"]) {
  assert.ok(homeSrc.includes(`href: "${href}"`), `/ quick-select missing ${href}`);
}
assert.ok(sitemapUrls.has("https://randomtopics.app"), "/ missing from sitemap");
console.log(`PASS /: title=${homeTitle.length}/58 desc=${homeDesc.length}/148`);

// 2. /es (ES homepage)
const esSrc = read("src/app/es/page.tsx");
const esTitle = extractConst(esSrc, "ES_TITLE");
const esDesc = extractConst(esSrc, "ES_DESCRIPTION");
assert.ok(esTitle.length >= 50 && esTitle.length <= 58, `/es title ${esTitle.length}/50-58: ${esTitle}`);
assert.ok(esDesc.length >= 140 && esDesc.length <= 155, `/es desc ${esDesc.length}/140-155: ${esDesc}`);
assert.ok(esTitle.startsWith("Generador de Temas Aleatorios:"), `/es title prefix: ${esTitle}`);
assert.ok(!esTitle.includes("| RandomTopics") && !esTitle.includes("| Random Topics"), "/es must not append brand suffix");
assert.match(esSrc, /title:\s*\{\s*absolute:\s*ES_TITLE\s*\}/, "/es must use title.absolute");
for (const h of ["Generador de Temas Aleatorios", "Ruleta", "500+", "Temas al Azar"]) {
  assert.ok(esTitle.includes(h), `/es title missing "${h}" -> ${esTitle}`);
}
for (const h of ["temas aleatorios", "temas random", "temas al azar", "1 clic", "500+ ideas", "conversar", "debatir", "exponer", "investigar", "sin registro"]) {
  assert.ok(esDesc.toLowerCase().includes(h), `/es desc missing "${h}" -> ${esDesc}`);
}
assert.ok(esSrc.includes('title="Generador de Temas Aleatorios y Temas al Azar"'), "/es H1 aligned");
assert.ok(esSrc.includes("compactMobileHero"), "/es compactMobileHero intact");
assert.ok(esSrc.includes('mv-content mv-content-home'), "/es Mediavine semantic main class intact");
assert.ok(esSrc.includes('dateModified: "2026-12-28"'), "/es dateModified fresh");
assert.ok(esSrc.includes('canonical: "/es"') && esSrc.includes('hreflangAlternates("/")'), "/es canonical/hreflang intact");
assert.equal((esSrc.match(/"@type":\s*"FAQPage"/g) || []).length, 1, "/es must have exactly one FAQPage schema");
assert.ok(
  esSrc.includes("¿Cómo sacar temas aleatorios o temas al azar para exponer, debatir o investigar?"),
  "/es Wave-26 FAQ present in shared FAQ array",
);
for (const href of [
  "/es/spin-the-wheel",
  "/es/conversation",
  "/es/generador-de-temas-para-investigar",
  "/es/generador-de-temas-para-exponer",
  "/es/debate",
  "/es/most-likely-to",
]) {
  assert.ok(esSrc.includes(`href: "${href}"`), `/es quick-select missing ${href}`);
}
assert.ok(sitemapUrls.has("https://randomtopics.app/es"), "/es missing from sitemap");
console.log(`PASS /es: title=${esTitle.length}/58 desc=${esDesc.length}/148`);

// 3. /tr (TR homepage)
const trSrc = read("src/app/tr/page.tsx");
const trTitle = extractConst(trSrc, "TITLE");
const trDesc = extractConst(trSrc, "DESCRIPTION");
assert.ok(trTitle.length >= 50 && trTitle.length <= 58, `/tr title ${trTitle.length}/50-58: ${trTitle}`);
assert.ok(trDesc.length >= 140 && trDesc.length <= 155, `/tr desc ${trDesc.length}/140-155: ${trDesc}`);
assert.ok(trTitle.startsWith("Rastgele Konu Seçici:"), `/tr title prefix: ${trTitle}`);
assert.ok(!trTitle.includes("| RandomTopics") && !trTitle.includes("| Random Topics"), "/tr must not append brand suffix");
assert.match(trSrc, /title:\s*\{\s*absolute:\s*TITLE\s*\}/, "/tr must use title.absolute");
for (const h of ["Rastgele Konu Seçici", "72", "Türkçe Konu", "Çark", "Tek Tıkla"]) {
  assert.ok(trTitle.includes(h), `/tr title missing "${h}" -> ${trTitle}`);
}
for (const h of ["ücretsiz rastgele konu seçici", "çark", "tek tıkla", "72 türkçe", "sohbet", "münazara", "sunum", "araştırma", "6 kategori", "tekrarsız deste", "kayıt yok"]) {
  assert.ok(trDesc.toLowerCase().includes(h), `/tr desc missing "${h}" -> ${trDesc}`);
}
assert.ok(trSrc.includes('title="Rastgele Konu Seçici: 72 Ücretsiz Türkçe Konu"'), "/tr H1 aligned");
assert.ok(trSrc.includes('dateModified="2026-12-28"'), "/tr dateModified fresh");
assert.ok(trSrc.includes('alternates: { canonical: path, languages: hreflangAlternates("/") }'), "/tr canonical/hreflang intact");
assert.equal((trSrc.match(/<FaqSchema\b/g) || []).length, 0, "/tr delegates single <FaqSchema> to TurkishToolPage");
const trFaqCount = (trSrc.match(/question:\s*"/g) || []).length;
assert.ok(trFaqCount >= 5, `/tr expected >=5 FAQs, got ${trFaqCount}`);
assert.ok(
  trSrc.includes("Rastgele konu seçici ile çark çevirme veya 1 dakikalık konuşma nasıl yapılır?"),
  "/tr Wave-26 FAQ present",
);
for (const href of [
  "/tr/rastgele-konu-carki",
  "/tr/1-dakika-konusma-konulari",
  "/tr/rastgele-arastirma-konulari",
  "/tr/munazara-konulari",
  "/tr/sohbet-konulari",
  "/tr/gunun-sorusu",
]) {
  assert.ok(trSrc.includes(`href: "${href}"`), `/tr quick-select missing ${href}`);
}
assert.ok(sitemapUrls.has("https://randomtopics.app/tr"), "/tr missing from sitemap");
console.log(`PASS /tr: title=${trTitle.length}/58 desc=${trDesc.length}/148 faq=${trFaqCount}`);

// 4. /1-or-2 (Bing-exclusive 1 or 2 decision page)
const oneTwoSrc = read("src/app/1-or-2/page.tsx");
const oneTwoTitle = extractConst(oneTwoSrc, "TITLE");
const oneTwoDesc = extractConst(oneTwoSrc, "DESCRIPTION");
assert.ok(oneTwoTitle.length >= 50 && oneTwoTitle.length <= 58, `/1-or-2 title ${oneTwoTitle.length}/50-58: ${oneTwoTitle}`);
assert.ok(oneTwoDesc.length >= 140 && oneTwoDesc.length <= 148, `/1-or-2 desc ${oneTwoDesc.length}/140-148: ${oneTwoDesc}`);
assert.ok(oneTwoTitle.startsWith("1 or 2?"), `/1-or-2 title prefix: ${oneTwoTitle}`);
assert.ok(!oneTwoTitle.includes("| RandomTopics") && !oneTwoTitle.includes("| Random Topics"), "/1-or-2 must not append brand suffix");
assert.match(oneTwoSrc, /title:\s*\{\s*absolute:\s*TITLE\s*\}/, "/1-or-2 must use title.absolute");
for (const h of ["1 or 2", "Pick 1 or 2", "Free", "50/50", "Random Picker"]) {
  assert.ok(oneTwoTitle.includes(h), `/1-or-2 title missing "${h}" -> ${oneTwoTitle}`);
}
for (const h of ["pick 1 or 2", "1 click", "50/50 random picker", "option 1 and 2", "best of 3 or 5", "history", "copy results", "free, no signup"]) {
  assert.ok(oneTwoDesc.toLowerCase().includes(h), `/1-or-2 desc missing "${h}" -> ${oneTwoDesc}`);
}
assert.ok(oneTwoSrc.includes('heading={["1 or 2?", "Pick 1 or 2 Instantly (50/50)"]}'), "/1-or-2 H1 aligned");
assert.ok(oneTwoSrc.includes("compactHeroOnMobile"), "/1-or-2 compactHeroOnMobile intact");
assert.ok(oneTwoSrc.includes('updated="2026-12-18"'), "/1-or-2 updated date fresh");
assert.ok(oneTwoSrc.includes("alternates: { canonical: PATH, languages: hreflangAlternates(PATH) }"), "/1-or-2 canonical/hreflang intact");
assert.equal((oneTwoSrc.match(/<FaqSchema\b/g) || []).length, 0, "/1-or-2 delegates single <FaqSchema> to GeneratorPageShell");
const oneTwoFaqCount = (oneTwoSrc.match(/question:\s*"/g) || []).length;
assert.ok(oneTwoFaqCount >= 6, `/1-or-2 expected >=6 FAQs, got ${oneTwoFaqCount}`);
assert.ok(
  oneTwoSrc.includes("How do I pick 1 or 2 randomly without flipping a coin?"),
  "/1-or-2 Wave-26 FAQ present",
);
assert.ok(sitemapUrls.has("https://randomtopics.app/1-or-2"), "/1-or-2 missing from sitemap");
console.log(`PASS /1-or-2: title=${oneTwoTitle.length}/58 desc=${oneTwoDesc.length}/148 faq=${oneTwoFaqCount}`);

// Uniqueness + Mediavine + ads.txt + 0-popunder + 0-YMYL guardrails
const titles = [homeTitle, esTitle, trTitle, oneTwoTitle];
assert.equal(new Set(titles.map((t) => t.toLowerCase())).size, 4, "All 4 Wave-26 titles must be unique");

const BANNED_AD = /popunder|window\.open\s*\([^)]*blank|adsterra|adsbygoogle|doubleclick\.net|googlesyndication/i;
const BANNED_YMYL = /\b(medical advice|diagnose|prescription|tax advice|legal advice|investment advice)\b/i;
for (const [label, src] of [
  ["/", homeSrc],
  ["/es", esSrc],
  ["/tr", trSrc],
  ["/1-or-2", oneTwoSrc],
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

console.log("PASS Item #1768 Wave-26 4-page 0-new-page CTR rescue & Mediavine/CLS/YMYL guardrails verified");
