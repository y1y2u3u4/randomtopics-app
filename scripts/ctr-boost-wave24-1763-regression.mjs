// 2026-12-18 Item #1763 Mediavine Wave-24 0-new-page Dual-Engine CTR rescue regression:
// 1) All 4 dual-engine rising existing pages verified for exact front-loaded
//    native search intent Title (50-58 chars, <=60, no brand suffix), tight Meta Description
//    (140-148 chars, <=155), aligned H1 & above-the-fold instant-play hook, synchronized
//    visible 6-question FAQ + single FAQPage JSON-LD, fresh 2026-12-18 / décembre 2026 date,
//    real uninflated counts, and intact canonical/hreflang:
//    - /es/spin-the-wheel (Google 180 vs 166 / Bing 21 vs 17; 517 temas / 16 categorías)
//    - /fr/questions-droles (Google 76 vs 47 / Bing 14 vs 10; 58 questions / 5 catégories)
//    - /fr/tu-preferes (Google 41 vs 29 / Bing 10 vs 3; 40 questions / 5 catégories)
//    - /topic-of-the-day (Google 24 vs 19 / Bing 25 vs 18; 517 topics / 16 categories)
// 2) Guardrails: strict 0 new pages, Mediavine tag + semantic mv-content classes + CLS-safe
//    ATF intact, canonical & hreflang intact, /ads.txt 301 intact, 0 popunder/Adsterra/AdSense,
//    0 YMYL content.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { load } from "./lib/load-typescript.mjs";

const read = (p) => readFileSync(p, "utf8");

const { topics } = load("src/data/topics.ts");
const { CATEGORIES } = load("src/data/types.ts");
const { FR_BATCH1 } = load("src/data/localePages/fr.batch1.ts");
const { FR_WOULD_YOU_RATHER } = load("src/data/frenchTopics.ts");
const { frCopy } = load("src/data/frPageCopy.ts");
const sitemap = load("src/app/sitemap.ts").default;
const sitemapUrls = new Set(sitemap().map((e) => e.url));

assert.equal(topics.length, 517, `topics expected 517, got ${topics.length}`);
assert.equal(CATEGORIES.length, 16, `CATEGORIES expected 16, got ${CATEGORIES.length}`);

// Strict 0 new URLs check
for (const forbidden of [
  "src/app/es/ruleta-de-temas",
  "src/app/fr/questions-droles",
  "src/app/daily-discussion-topic",
]) {
  assert.ok(!existsSync(forbidden), `Strict 0 new pages: ${forbidden} must not exist`);
}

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

// Shared LocaleToolPage Mediavine + single FAQPage guardrails
const localeToolSrc = read("src/components/LocaleToolPage.tsx");
assert.match(localeToolSrc, /<article\b[^>]*mv-article-body/, "LocaleToolPage missing <article ... mv-article-body>");
assert.ok(localeToolSrc.includes("getMainSemanticClassName"), "LocaleToolPage missing Mediavine semantic main class");
assert.equal((localeToolSrc.match(/<FaqSchema\b/g) || []).length, 1, "LocaleToolPage must mount exactly one <FaqSchema>");

// 1. /es/spin-the-wheel
const esWheelSrc = read("src/app/es/spin-the-wheel/page.tsx");
const esTitle = extractConst(esWheelSrc, "TITLE", { TOPIC_COUNT: topics.length, CATEGORY_COUNT: CATEGORIES.length });
const esDesc = extractConst(esWheelSrc, "DESCRIPTION", { TOPIC_COUNT: topics.length, CATEGORY_COUNT: CATEGORIES.length });
assert.ok(esTitle.length >= 50 && esTitle.length <= 58, `/es/spin-the-wheel title ${esTitle.length}/50-58: ${esTitle}`);
assert.ok(esDesc.length >= 140 && esDesc.length <= 148, `/es/spin-the-wheel desc ${esDesc.length}/140-148: ${esDesc}`);
assert.ok(esTitle.startsWith("Ruleta de Temas Aleatorios:"), `/es/spin-the-wheel title prefix: ${esTitle}`);
assert.ok(!esTitle.includes("| RandomTopics"), "/es/spin-the-wheel must not append brand suffix");
assert.match(esWheelSrc, /title:\s*\{\s*absolute:\s*TITLE\s*\}/, "/es/spin-the-wheel must use title.absolute");
for (const h of ["Ruleta de Temas Aleatorios", "517 Ideas", "1 Clic", "Gratis"]) {
  assert.ok(esTitle.includes(h), `/es/spin-the-wheel title missing "${h}" -> ${esTitle}`);
}
for (const h of ["gira la ruleta de temas aleatorios", "1 clic", "517 temas", "16 categorías", "sin repetir", "registro", "gratis"]) {
  assert.ok(esDesc.toLowerCase().includes(h), `/es/spin-the-wheel desc missing "${h}" -> ${esDesc}`);
}
assert.ok(esWheelSrc.includes("title={`Ruleta de Temas Aleatorios: ${TOPIC_COUNT} Ideas en 1 Clic`}"), "/es/spin-the-wheel H1 aligned");
assert.ok(esWheelSrc.includes("más de 500 temas"), "/es/spin-the-wheel must keep seo-audit body token");
assert.ok(esWheelSrc.includes('mv-content mv-content-spin-the-wheel'), "/es/spin-the-wheel Mediavine semantic main class intact");
assert.equal((esWheelSrc.match(/<FaqSchema\b/g) || []).length, 1, "/es/spin-the-wheel must mount exactly one <FaqSchema>");
const esFaqCount = (esWheelSrc.slice(esWheelSrc.indexOf("const FAQ_ITEMS ="), esWheelSrc.indexOf("export default")).match(/question:/g) || []).length;
assert.equal(esFaqCount, 6, `/es/spin-the-wheel expected 6 FAQs, got ${esFaqCount}`);
assert.ok(esWheelSrc.includes('canonical: "/es/spin-the-wheel"'), "/es/spin-the-wheel canonical intact");
assert.ok(esWheelSrc.includes('languages: hreflangAlternates("/spin-the-wheel")'), "/es/spin-the-wheel hreflang intact");
assert.ok(sitemapUrls.has("https://randomtopics.app/es/spin-the-wheel"), "/es/spin-the-wheel missing from sitemap");
console.log(`PASS /es/spin-the-wheel: title=${esTitle.length}/58 desc=${esDesc.length}/148 faq=${esFaqCount}`);

// 2. /fr/questions-droles
const frQd = FR_BATCH1.find((p) => p.path === "/fr/questions-droles");
assert.ok(frQd, "Missing /fr/questions-droles in FR_BATCH1");
const frQdTotal = frQd.groups.reduce((n, g) => n + g.topics.length, 0);
assert.equal(frQdTotal, 58, `/fr/questions-droles pool expected 58, got ${frQdTotal}`);
assert.equal(frQd.groups.length, 5, `/fr/questions-droles groups expected 5, got ${frQd.groups.length}`);
const frQdTitle = frQd.metaTitle.replaceAll("{n}", String(frQdTotal));
const frQdDesc = frQd.description.replaceAll("{n}", String(frQdTotal));
const frQdLead = frQd.lead.replaceAll("{n}", String(frQdTotal));
assert.ok(frQdTitle.length >= 50 && frQdTitle.length <= 58, `/fr/questions-droles title ${frQdTitle.length}/50-58: ${frQdTitle}`);
assert.ok(frQdDesc.length >= 140 && frQdDesc.length <= 148, `/fr/questions-droles desc ${frQdDesc.length}/140-148: ${frQdDesc}`);
assert.ok(frQdTitle.startsWith("Questions Drôles à Poser :"), `/fr/questions-droles title prefix: ${frQdTitle}`);
assert.ok(!frQdTitle.includes("| RandomTopics"), "/fr/questions-droles must not append brand suffix");
for (const h of ["58 Idées Marrantes", "Gratuit"]) {
  assert.ok(frQdTitle.includes(h), `/fr/questions-droles title missing "${h}" -> ${frQdTitle}`);
}
for (const h of ["58 questions drôles à poser", "marrantes", "1 clic", "amis", "soirée", "famille", "gratuit", "sans répétition", "inscription"]) {
  assert.ok(frQdDesc.toLowerCase().includes(h), `/fr/questions-droles desc missing "${h}" -> ${frQdDesc}`);
}
assert.equal(frQd.title, "Questions drôles à poser : 58 idées marrantes en 1 clic");
assert.ok(frQdLead.includes("58 idées marrantes") && frQdLead.includes("5 catégories") && frQdLead.toLowerCase().includes("sans répétition"));
assert.equal(frQd.faq.length, 6, `/fr/questions-droles expected 6 FAQs, got ${frQd.faq.length}`);
assert.ok(frCopy("Funny Topics", "Tirer une question").meta.includes("décembre 2026"), "frPageCopy meta date must be décembre 2026");
assert.ok(sitemapUrls.has("https://randomtopics.app/fr/questions-droles"), "/fr/questions-droles missing from sitemap");
console.log(`PASS /fr/questions-droles: title=${frQdTitle.length}/58 desc=${frQdDesc.length}/148 faq=${frQd.faq.length}`);

// 3. /fr/tu-preferes
const frTpSrc = read("src/app/fr/tu-preferes/page.tsx");
const frTpCount = FR_WOULD_YOU_RATHER.reduce((n, g) => n + g.topics.length, 0);
assert.equal(frTpCount, 40, `/fr/tu-preferes pool expected 40, got ${frTpCount}`);
const frTpTitle = extractConst(frTpSrc, "TITLE", { COUNT: frTpCount });
const frTpDesc = extractConst(frTpSrc, "DESCRIPTION", { COUNT: frTpCount });
assert.ok(frTpTitle.length >= 50 && frTpTitle.length <= 58, `/fr/tu-preferes title ${frTpTitle.length}/50-58: ${frTpTitle}`);
assert.ok(frTpDesc.length >= 140 && frTpDesc.length <= 148, `/fr/tu-preferes desc ${frTpDesc.length}/140-148: ${frTpDesc}`);
assert.ok(frTpTitle.startsWith("Tu Préfères :"), `/fr/tu-preferes title prefix: ${frTpTitle}`);
assert.ok(!frTpTitle.includes("| RandomTopics"), "/fr/tu-preferes must not append brand suffix");
assert.match(frTpSrc, /title:\s*\{\s*absolute:\s*TITLE\s*\}/, "/fr/tu-preferes must use title.absolute");
for (const h of ["40 Questions", "Drôles", "Amis & Couple", "Gratuit"]) {
  assert.ok(frTpTitle.includes(h), `/fr/tu-preferes title missing "${h}" -> ${frTpTitle}`);
}
for (const h of ["« tu préfères »", "gratuit", "1 clic", "40 questions drôles", "entre amis", "en couple", "whatsapp", "sans répétition", "inscription"]) {
  assert.ok(frTpDesc.toLowerCase().includes(h), `/fr/tu-preferes desc missing "${h}" -> ${frTpDesc}`);
}
assert.ok(frTpSrc.includes("title={`Tu préfères ? ${COUNT} questions drôles, amis & couple`}"), "/fr/tu-preferes H1 aligned");
assert.equal((frTpSrc.match(/<FaqSchema\b/g) || []).length, 0, "/fr/tu-preferes delegates single <FaqSchema> to LocaleToolPage");
const frTpFaqCount = (frTpSrc.slice(frTpSrc.indexOf("faq={[")).match(/question:/g) || []).length;
assert.equal(frTpFaqCount, 6, `/fr/tu-preferes expected 6 FAQs, got ${frTpFaqCount}`);
assert.ok(frTpSrc.includes('alternates: { canonical: path, languages: hreflangAlternates("/would-you-rather") }'), "/fr/tu-preferes canonical/hreflang intact");
assert.ok(sitemapUrls.has("https://randomtopics.app/fr/tu-preferes"), "/fr/tu-preferes missing from sitemap");
console.log(`PASS /fr/tu-preferes: title=${frTpTitle.length}/58 desc=${frTpDesc.length}/148 faq=${frTpFaqCount}`);

// 4. /topic-of-the-day
const totdSrc = read("src/app/topic-of-the-day/page.tsx");
const totdTitle = extractConst(totdSrc, "TITLE");
const totdDesc = extractConst(totdSrc, "DESCRIPTION", { "topics.length": topics.length });
assert.ok(totdTitle.length >= 50 && totdTitle.length <= 58, `/topic-of-the-day title ${totdTitle.length}/50-58: ${totdTitle}`);
assert.ok(totdDesc.length >= 140 && totdDesc.length <= 148, `/topic-of-the-day desc ${totdDesc.length}/140-148: ${totdDesc}`);
assert.ok(totdTitle.startsWith("Topic of the Day:"), `/topic-of-the-day title prefix: ${totdTitle}`);
assert.ok(!totdTitle.includes("| RandomTopics"), "/topic-of-the-day must not append brand suffix");
assert.match(totdSrc, /title:\s*\{\s*absolute:\s*TITLE\s*\}/, "/topic-of-the-day must use title.absolute");
for (const h of ["Topic of the Day", "Free Daily Discussion", "Talking Points"]) {
  assert.ok(totdTitle.includes(h), `/topic-of-the-day title missing "${h}" -> ${totdTitle}`);
}
for (const h of ["today's topic of the day", "talking points", "new at midnight", "517 topics", "class, work & dinners", "1-click copy", "no signup"]) {
  assert.ok(totdDesc.toLowerCase().includes(h), `/topic-of-the-day desc missing "${h}" -> ${totdDesc}`);
}
assert.ok(totdSrc.includes("Topic of the Day: Today&apos;s Discussion &amp; Talking Points"), "/topic-of-the-day H1 aligned");
assert.ok(totdSrc.includes('const UPDATED = "2026-12-18";'), "/topic-of-the-day UPDATED date fresh");
assert.ok(totdSrc.includes("mv-content mv-content-topic"), "/topic-of-the-day Mediavine semantic main class intact");
assert.equal((totdSrc.match(/<FaqSchema\b/g) || []).length, 1, "/topic-of-the-day must mount exactly one <FaqSchema>");
const totdFaqCount = (totdSrc.slice(totdSrc.indexOf("const faqs ="), totdSrc.indexOf("const currentDay")).match(/question:/g) || []).length;
assert.equal(totdFaqCount, 6, `/topic-of-the-day expected 6 FAQs, got ${totdFaqCount}`);
assert.ok(totdSrc.includes("alternates: { canonical: path }"), "/topic-of-the-day canonical intact");
assert.ok(sitemapUrls.has("https://randomtopics.app/topic-of-the-day"), "/topic-of-the-day missing from sitemap");
console.log(`PASS /topic-of-the-day: title=${totdTitle.length}/58 desc=${totdDesc.length}/148 faq=${totdFaqCount}`);

// Uniqueness + Mediavine + ads.txt + 0-popunder + 0-YMYL guardrails
const titles = [esTitle, frQdTitle, frTpTitle, totdTitle];
assert.equal(new Set(titles.map((t) => t.toLowerCase())).size, 4, "All 4 Wave-24 titles must be unique");

const BANNED_AD = /popunder|window\.open\s*\([^)]*blank|adsterra|adsbygoogle|doubleclick\.net|googlesyndication/i;
const BANNED_YMYL = /\b(medical advice|diagnose|prescription|tax advice|legal advice|investment advice)\b/i;
for (const [label, src] of [
  ["/es/spin-the-wheel", esWheelSrc],
  ["/fr/questions-droles", `${frQdTitle} ${frQdDesc} ${frQd.title} ${frQdLead} ${frQd.faq.map((f) => `${f.question} ${f.answer}`).join(" ")}`],
  ["/fr/tu-preferes", frTpSrc],
  ["/topic-of-the-day", totdSrc],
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

console.log("PASS Item #1763 Wave-24 4-page 0-new-page CTR rescue & Mediavine/CLS/YMYL guardrails verified");
