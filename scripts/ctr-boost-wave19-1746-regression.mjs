// 2026-12-18 Item #1746 Mediavine Wave-19 0-new-page CTR rescue regression:
// 1) All 4 high-impression low-CTR pages (+298.5 weekly click potential, 0 overlap with Wave-17/18)
//    verified for exact front-loaded search intent Title (50-58 chars, <=60, no brand suffix),
//    tight Meta Description (140-148 chars, <=155), aligned H1 & above-the-fold direct-action copy,
//    synchronized visible FAQ + single FAQPage JSON-LD, fresh 2026-12-18 date, and relevant tool cross-links:
//    - /es/conversation (temas de conversacion / temas de conversación, 3,491 impr / 0.6% CTR / pos 5.5 / +118.7)
//    - /last-name-generator (last name generator, 3,523 impr / 1.6% CTR / pos 7.7 / +84.9)
//    - /topics/random-questions-to-ask-friends (random questions to ask your friends, 1,233 impr / 2.4% CTR / pos 3.9 / +51.1)
//    - /es/generador-de-palabras-aleatorias (palabras aleatorias, 859 impr / 1.4% CTR / pos 5.0 / +43.8)
// 2) Guardrails: strict 0 new pages, Mediavine tag + PR #419 CLS reservation
//    (xl:max-w-[calc(100%-332px)]) intact, canonical & hreflang intact,
//    /ads.txt 301 intact, 0 popunder/Adsterra/AdSense, 0 YMYL content.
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

const esConvSrc = read("src/app/es/conversation/page.tsx");
const lnSrc = read("src/app/last-name-generator/page.tsx");
const esWordsSrc = read("src/app/es/generador-de-palabras-aleatorias/page.tsx");
const topicsPageSrc = read("src/app/topics/[slug]/page.tsx");

// 1. /es/conversation
const esConvTitle = esConvSrc.match(/title:\s*\{\s*absolute:\s*"([^"]+)"\s*\}/)?.[1];
const esConvDesc = esConvSrc.match(/description:\s*\n\s*"([^"]+)"/)?.[1];
assert.ok(esConvTitle && esConvTitle.length >= 50 && esConvTitle.length <= 58, `/es/conversation title ${esConvTitle?.length}/50-58: ${esConvTitle}`);
assert.ok(esConvDesc && esConvDesc.length >= 140 && esConvDesc.length <= 148, `/es/conversation desc ${esConvDesc?.length}/140-148: ${esConvDesc}`);
assert.ok(esConvTitle.startsWith("Temas de Conversación:"), `/es/conversation title prefix: ${esConvTitle}`);
for (const h of ["320 Preguntas", "Generador Gratis"]) {
  assert.ok(esConvTitle.includes(h), `/es/conversation title missing "${h}" -> ${esConvTitle}`);
}
for (const h of ["generador gratis con 320 temas de conversación", "en 1 clic", "16 categorías", "pareja", "amigos", "citas", "whatsapp", "12 con repreguntas", "sin registro"]) {
  assert.ok(esConvDesc.toLowerCase().includes(h), `/es/conversation desc missing "${h}" -> ${esConvDesc}`);
}
assert.ok(esConvSrc.includes(`title: "${esConvTitle}"`), "/es/conversation openGraph.title synced");
assert.ok(esConvSrc.split(`"${esConvDesc}"`).length - 1 >= 3, "/es/conversation metadata/OG/WebApplication description synced");
assert.ok(esConvSrc.includes('title="Temas de Conversación: 320 Preguntas (Generador Gratis)"'), "/es/conversation H1 aligned");
assert.ok(esConvSrc.includes("compactMobileHero"), "/es/conversation compactMobileHero intact");
assert.ok(
  esConvSrc.split("¿Qué temas de conversación funcionan mejor para romper el hielo por WhatsApp o en persona?").length - 1 >= 2,
  "/es/conversation Wave-19 FAQ synced in schema + visible HTML",
);
assert.ok(esConvSrc.includes('href="/es/21-preguntas-para-conocer-a-alguien"'), "/es/conversation cross-links /es/21-preguntas-para-conocer-a-alguien");
assert.ok(esConvSrc.includes('href="/es/generador-de-palabras-aleatorias"'), "/es/conversation cross-links /es/generador-de-palabras-aleatorias");
assert.ok(esConvSrc.includes("xl:max-w-[calc(100%-332px)]"), "/es/conversation CLS reservation intact");
assert.ok(esConvSrc.includes('dateModified: "2026-12-18"'), "/es/conversation dateModified fresh");
assert.ok(!esConvSrc.includes("next/link"), "/es/conversation must use native <a href>");
assert.ok(esConvSrc.includes('canonical: "/es/conversation"') && esConvSrc.includes('hreflangAlternates("/conversation")'), "/es/conversation canonical/hreflang intact");
assert.ok(sitemapUrls.has("https://randomtopics.app/es/conversation"), "/es/conversation missing from sitemap");
console.log(`PASS /es/conversation: title=${esConvTitle.length}/58 desc=${esConvDesc.length}/148`);

// 2. /last-name-generator
const lnTitle = extractConst(lnSrc, "TITLE");
const lnDesc = extractConst(lnSrc, "DESCRIPTION");
assert.ok(lnTitle.length >= 50 && lnTitle.length <= 58, `/last-name-generator title ${lnTitle.length}/50-58: ${lnTitle}`);
assert.ok(lnDesc.length >= 140 && lnDesc.length <= 148, `/last-name-generator desc ${lnDesc.length}/140-148: ${lnDesc}`);
assert.ok(lnTitle.startsWith("Random Last Name Generator:"), `/last-name-generator title prefix: ${lnTitle}`);
for (const h of ["485+", "Real Surnames", "No Signup"]) {
  assert.ok(lnTitle.includes(h), `/last-name-generator title missing "${h}" -> ${lnTitle}`);
}
for (const h of ["instant random last name generator", "1–20", "485+ realistic surnames", "meanings", "22 origins", "irish, italian, japanese", "free, no signup"]) {
  assert.ok(lnDesc.toLowerCase().includes(h), `/last-name-generator desc missing "${h}" -> ${lnDesc}`);
}
assert.ok(lnSrc.includes('heading={["Instant Random Last Name Generator:", "485+ Real Surnames & Meanings"]}'), "/last-name-generator H1 aligned");
assert.ok(lnSrc.includes("compactHeroOnMobile"), "/last-name-generator compactHeroOnMobile intact");
assert.ok(lnSrc.includes('updated="2026-12-18"'), "/last-name-generator updated date fresh");
assert.ok(
  lnSrc.includes("Can I copy random last names with their origins and meanings in one click?"),
  "/last-name-generator Wave-19 FAQ present",
);
assert.equal((lnSrc.match(/<FaqSchema\b/g) || []).length, 0, "/last-name-generator delegates single <FaqSchema> to GeneratorPageShell");
assert.ok(lnSrc.includes("alternates: { canonical: PATH, languages: hreflangAlternates(PATH) }"), "/last-name-generator canonical/hreflang intact");
assert.ok(sitemapUrls.has("https://randomtopics.app/last-name-generator"), "/last-name-generator missing from sitemap");
console.log(`PASS /last-name-generator: title=${lnTitle.length}/58 desc=${lnDesc.length}/148`);

// 3. /topics/random-questions-to-ask-friends
const friendsTitle = seoTitle(friendsArticle.metaTitle);
const friendsDesc = friendsArticle.metaDescription;
assert.ok(friendsTitle.length >= 50 && friendsTitle.length <= 58, `/topics/random-questions-to-ask-friends title ${friendsTitle.length}/50-58: ${friendsTitle}`);
assert.ok(friendsDesc.length >= 140 && friendsDesc.length <= 148, `/topics/random-questions-to-ask-friends desc ${friendsDesc.length}/140-148: ${friendsDesc}`);
assert.ok(friendsTitle.startsWith("Random Questions to Ask Your Friends:"), `/topics/random-questions-to-ask-friends title prefix: ${friendsTitle}`);
for (const h of ["Funny, Deep & Weird"]) {
  assert.ok(friendsTitle.includes(h), `/topics/random-questions-to-ask-friends title missing "${h}" -> ${friendsTitle}`);
}
for (const h of ["instant generator", "70 funny, deep & weird random questions to ask your friends", "6 vibes", "1-click next question", "copy", "pdf", "free, no signup"]) {
  assert.ok(friendsDesc.toLowerCase().includes(h), `/topics/random-questions-to-ask-friends desc missing "${h}" -> ${friendsDesc}`);
}
assert.equal(friendsArticle.heroTitle, "70 Funny, Deep & Weird Random Questions to Ask Your Friends");
assert.equal(friendsArticle.lastModified, "2026-12-18");
assert.ok(friendsArticle.faq.length >= 10, `/topics/random-questions-to-ask-friends expected >=10 FAQs, got ${friendsArticle.faq.length}`);
assert.ok(
  friendsArticle.faq.some((f) => f.question.includes("How does the free random friend question picker work without repeating?")),
  "/topics/random-questions-to-ask-friends Wave-19 FAQ missing",
);
assert.ok(friendsArticle.relatedLinks.some((l) => l.href === "/question-generator"), "/topics/random-questions-to-ask-friends cross-links /question-generator");
assert.ok(friendsArticle.relatedLinks.some((l) => l.href === "/friends-wrapped"), "/topics/random-questions-to-ask-friends cross-links /friends-wrapped");
assert.ok(topicsPageSrc.includes('"@type": "FAQPage"'), "/topics/[slug] FAQPage JSON-LD intact");
assert.ok(sitemapUrls.has("https://randomtopics.app/topics/random-questions-to-ask-friends"), "/topics/random-questions-to-ask-friends missing from sitemap");
console.log(`PASS /topics/random-questions-to-ask-friends: title=${friendsTitle.length}/58 desc=${friendsDesc.length}/148 faq=${friendsArticle.faq.length}`);

// 4. /es/generador-de-palabras-aleatorias
const esWordsTitle = extractConst(esWordsSrc, "TITLE", { "WORDS.es.length": WORDS.es.length });
const esWordsDesc = extractConst(esWordsSrc, "DESCRIPTION", { "WORDS.es.length": WORDS.es.length });
assert.ok(esWordsTitle.length >= 50 && esWordsTitle.length <= 58, `/es/generador-de-palabras-aleatorias title ${esWordsTitle.length}/50-58: ${esWordsTitle}`);
assert.ok(esWordsDesc.length >= 140 && esWordsDesc.length <= 148, `/es/generador-de-palabras-aleatorias desc ${esWordsDesc.length}/140-148: ${esWordsDesc}`);
assert.ok(esWordsTitle.startsWith("Generador de Palabras Aleatorias"), `/es/generador-de-palabras-aleatorias title prefix: ${esWordsTitle}`);
for (const h of ["Online Gratis", String(WORDS.es.length)]) {
  assert.ok(esWordsTitle.includes(h), `/es/generador-de-palabras-aleatorias title missing "${h}" -> ${esWordsTitle}`);
}
for (const h of ["generador de palabras aleatorias online gratis", "1–50", String(WORDS.es.length), "1 clic", "sustantivo", "verbo", "adjetivo", "letra", "basta", "mímica", "sin registro"]) {
  assert.ok(esWordsDesc.toLowerCase().includes(h), `/es/generador-de-palabras-aleatorias desc missing "${h}" -> ${esWordsDesc}`);
}
assert.ok(esWordsSrc.includes('heading={["Generador de Palabras Aleatorias", `Online Gratis (${WORDS.es.length})`]}'), "/es/generador-de-palabras-aleatorias H1 aligned");
assert.ok(esWordsSrc.includes("compactHeroOnMobile"), "/es/generador-de-palabras-aleatorias compactHeroOnMobile intact");
assert.ok(
  esWordsSrc.includes("¿Cómo generar palabras aleatorias en español por letra inicial o dificultad?"),
  "/es/generador-de-palabras-aleatorias Wave-19 FAQ present",
);
assert.ok(esWordsSrc.includes('href: "/es/ruleta-de-letras"') && esWordsSrc.includes('href: "/es/charades"'), "/es/generador-de-palabras-aleatorias cross-links ES letter/charades tools");
assert.ok(esWordsSrc.includes('updated="2026-12-18"'), "/es/generador-de-palabras-aleatorias updated date fresh");
assert.ok(!esWordsSrc.includes("next/link"), "/es/generador-de-palabras-aleatorias must use native <a href>");
assert.ok(sitemapUrls.has("https://randomtopics.app/es/generador-de-palabras-aleatorias"), "/es/generador-de-palabras-aleatorias missing from sitemap");
console.log(`PASS /es/generador-de-palabras-aleatorias: title=${esWordsTitle.length}/58 desc=${esWordsDesc.length}/148`);

// Uniqueness + Mediavine + ads.txt + 0-popunder guardrails
const titles = [esConvTitle, lnTitle, friendsTitle, esWordsTitle];
assert.equal(new Set(titles.map((t) => t.toLowerCase())).size, 4, "All 4 Wave-19 titles must be unique");

const BANNED = /popunder|window\.open\s*\([^)]*blank|adsterra|adsbygoogle|doubleclick\.net|googlesyndication/i;
for (const [label, src] of [
  ["/es/conversation", esConvSrc],
  ["/last-name-generator", lnSrc],
  ["/es/generador-de-palabras-aleatorias", esWordsSrc],
]) {
  assert.doesNotMatch(src, BANNED, `${label}: forbidden ad/popunder pattern`);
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

console.log("PASS Item #1746 Wave-19 4-page 0-new-page Mediavine CTR & FAQPage Schema verified");
