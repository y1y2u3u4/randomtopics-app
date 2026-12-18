// 2026-12-18 Item #1714 Mediavine Wave-16 0-new-page CTR & cross-link regression:
// 1) All 4 high-impression / dual-engine surging pages verified for front-loaded primary query,
//    tight absolute Title (50-58 chars, <=60, no brand suffix), tight Meta Description (140-148 chars),
//    aligned H1 + above-the-fold direct-action copy, expanded FAQ + FAQPage JSON-LD, fresh 2026-12-18
//    date, and bidirectional cross-page internal links:
//    - /es/conversation (temas de conversacion / temas de conversación, 320 ES questions, generator intent)
//    - /es/generador-de-palabras-aleatorias (palabras aleatorias, 1172 ES words, GSC x Bing dual surge)
//    - /topics/random-questions-to-ask-friends (random questions to ask your friends, 70 picks, 6-vibe picker)
//    - /question-of-the-day/christmas (question of the day christmas edition + christmas question of the day,
//      2026 final 7-day sprint, classroom/party scenes, bidirectional links with /charades/christmas & /christmas-name-generator)
// 2) Guardrails: strict 0 new pages/routes, Mediavine tag + PR #419 CLS reservation intact,
//    canonical & hreflang intact, /ads.txt 301 intact, 0 popunder/Adsterra/AdSense.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { load } from "./lib/load-typescript.mjs";

const read = (p) => readFileSync(p, "utf8");

const { WORDS } = load("src/lib/generators/words.ts");
const { SEO_ARTICLES } = load("src/data/seoContent.ts");
const { seoTitle } = load("src/lib/seoTitle.ts");
const { CHRISTMAS_QOTD_CONFIG } = load("src/data/seasonalQotd.ts");
const { NEXT_STEPS } = load("src/data/nextCards.ts");
const sitemap = load("src/app/sitemap.ts").default;
const sitemapUrls = new Set(sitemap().map((e) => e.url));

const esWordsCount = WORDS.es.length;
assert.equal(esWordsCount, 1172, `WORDS.es.length expected 1172, got ${esWordsCount}`);
assert.equal(CHRISTMAS_QOTD_CONFIG.items.length, 40, `CHRISTMAS_QOTD_CONFIG items expected 40, got ${CHRISTMAS_QOTD_CONFIG.items.length}`);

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

// Shared Mediavine + CLS + single FAQPage guardrails
for (const [label, file] of [
  ["GeneratorPageShell", "src/components/generators/GeneratorPageShell.tsx"],
  ["PremiumCollectionPage", "src/components/PremiumCollectionPage.tsx"],
]) {
  const s = read(file);
  assert.match(s, /<article\b[^>]*mv-article-body/, `${label} missing <article ... mv-article-body>`);
  assert.ok(s.includes("<ToolSidebar"), `${label} missing <ToolSidebar>`);
  assert.ok(s.includes("TOOL_DESKTOP_SHELL_CLASS"), `${label} missing TOOL_DESKTOP_SHELL_CLASS`);
  assert.ok(s.includes("xl:max-w-[calc(100%-332px)]"), `${label} missing PR #419 CLS reservation`);
  assert.ok(s.includes("getMainSemanticClassName"), `${label} missing Mediavine semantic main class`);
  assert.equal((s.match(/<FaqSchema\b/g) || []).length, 1, `${label} must mount exactly one <FaqSchema>`);
}

const esConvSrc = read("src/app/es/conversation/page.tsx");
const esWordsSrc = read("src/app/es/generador-de-palabras-aleatorias/page.tsx");
const topicsPageSrc = read("src/app/topics/[slug]/page.tsx");
const xmasPageSrc = read("src/app/question-of-the-day/christmas/page.tsx");
const xmasCharadesSrc = read("src/app/charades/christmas/page.tsx");
const xmasNamesSrc = read("src/app/christmas-name-generator/page.tsx");

// 1. /es/conversation
const esConvTitle = esConvSrc.match(/title:\s*\{\s*absolute:\s*"([^"]+)"\s*\}/)?.[1];
const esConvDesc = esConvSrc.match(/description:\s*\n\s*"([^"]+)"/)?.[1];
assert.ok(esConvTitle && esConvTitle.length >= 50 && esConvTitle.length <= 58, `/es/conversation title ${esConvTitle?.length}/50-58: ${esConvTitle}`);
assert.ok(esConvDesc && esConvDesc.length >= 140 && esConvDesc.length <= 148, `/es/conversation desc ${esConvDesc?.length}/140-148: ${esConvDesc}`);
assert.ok(esConvTitle.startsWith("Temas de Conversación:"), `/es/conversation title prefix: ${esConvTitle}`);
for (const h of ["Generador Gratis", "320 Preguntas"]) {
  assert.ok(esConvTitle.includes(h), `/es/conversation title missing "${h}" -> ${esConvTitle}`);
}
for (const h of ["generador gratis con 320 temas de conversación", "en 1 clic", "16 categorías", "pareja", "amigos", "citas", "whatsapp", "sin registro"]) {
  assert.ok(esConvDesc.toLowerCase().includes(h), `/es/conversation desc missing "${h}" -> ${esConvDesc}`);
}
assert.ok(esConvSrc.includes(`title: "${esConvTitle}"`), "/es/conversation openGraph.title synced");
assert.ok(esConvSrc.split(`"${esConvDesc}"`).length - 1 >= 3, "/es/conversation metadata/OG/WebApplication description synced");
assert.ok(esConvSrc.includes('title="Temas de Conversación: 320 Preguntas (Generador Gratis)"'), "/es/conversation H1 aligned");
assert.ok(esConvSrc.includes("compactMobileHero"), "/es/conversation compactMobileHero intact");
assert.ok(esConvSrc.split("¿Cómo usar el generador de temas de conversación para WhatsApp, amigos o una cita?").length - 1 >= 2, "/es/conversation new FAQ synced in schema + visible HTML");
assert.ok(esConvSrc.includes('href="/es/generador-de-palabras-aleatorias"'), "/es/conversation cross-links /es/generador-de-palabras-aleatorias");
assert.ok(esConvSrc.includes('dateModified: "2026-12-18"'), "/es/conversation dateModified updated");
assert.ok(!esConvSrc.includes("next/link"), "/es/conversation must use native <a href>");
assert.ok(esConvSrc.includes('canonical: "/es/conversation"') && esConvSrc.includes('hreflangAlternates("/conversation")'), "/es/conversation canonical/hreflang intact");
assert.ok(sitemapUrls.has("https://randomtopics.app/es/conversation"), "/es/conversation missing from sitemap");
console.log(`PASS /es/conversation: title=${esConvTitle.length}/58 desc=${esConvDesc.length}/148`);

// 2. /es/generador-de-palabras-aleatorias
const esWordsTitle = extractConst(esWordsSrc, "TITLE", { "WORDS.es.length": esWordsCount });
const esWordsDesc = extractConst(esWordsSrc, "DESCRIPTION", { "WORDS.es.length": esWordsCount });
assert.ok(esWordsTitle.length >= 50 && esWordsTitle.length <= 58, `/es/generador-de-palabras-aleatorias title ${esWordsTitle.length}/50-58: ${esWordsTitle}`);
assert.ok(esWordsDesc.length >= 140 && esWordsDesc.length <= 148, `/es/generador-de-palabras-aleatorias desc ${esWordsDesc.length}/140-148: ${esWordsDesc}`);
assert.ok(esWordsTitle.startsWith("Palabras Aleatorias en Español:"), `/es/generador-de-palabras-aleatorias title prefix: ${esWordsTitle}`);
for (const h of ["Generador Gratis", String(esWordsCount), "en Español"]) {
  assert.ok(esWordsTitle.includes(h), `/es/generador-de-palabras-aleatorias title missing "${h}" -> ${esWordsTitle}`);
}
for (const h of ["generador gratis de palabras aleatorias en español", "1–50", "en 1 clic", String(esWordsCount), "sustantivo", "verbo", "adjetivo", "basta", "mímica", "sin registro"]) {
  assert.ok(esWordsDesc.toLowerCase().includes(h), `/es/generador-de-palabras-aleatorias desc missing "${h}" -> ${esWordsDesc}`);
}
assert.ok(esWordsSrc.includes('heading={["Palabras Aleatorias en Español:", `Generador Gratis (${WORDS.es.length})`]}'), "/es/generador-de-palabras-aleatorias H1 aligned");
assert.ok(esWordsSrc.includes("compactHeroOnMobile"), "/es/generador-de-palabras-aleatorias compactHeroOnMobile intact");
assert.ok(esWordsSrc.includes("¿Sirve este generador de palabras aleatorias para freestyle, clase o juegos de mesa?"), "/es/generador-de-palabras-aleatorias new FAQ present");
assert.ok(esWordsSrc.includes('href: "/es/conversation"') && esWordsSrc.includes('href="/es/conversation"'), "/es/generador-de-palabras-aleatorias cross-links /es/conversation");
assert.ok(esWordsSrc.includes('href: "/es/palabras-para-pictionary"'), "/es/generador-de-palabras-aleatorias cross-links /es/palabras-para-pictionary");
assert.ok(esWordsSrc.includes('updated="2026-12-18"'), "/es/generador-de-palabras-aleatorias updated date");
assert.ok(!esWordsSrc.includes("next/link"), "/es/generador-de-palabras-aleatorias must use native <a href>");
assert.ok(sitemapUrls.has("https://randomtopics.app/es/generador-de-palabras-aleatorias"), "/es/generador-de-palabras-aleatorias missing from sitemap");
console.log(`PASS /es/generador-de-palabras-aleatorias: title=${esWordsTitle.length}/58 desc=${esWordsDesc.length}/148`);

// 3. /topics/random-questions-to-ask-friends
const friendsTitle = seoTitle(friendsArticle.metaTitle);
const friendsDesc = friendsArticle.metaDescription;
assert.ok(friendsTitle.length >= 50 && friendsTitle.length <= 58, `/topics/random-questions-to-ask-friends title ${friendsTitle.length}/50-58: ${friendsTitle}`);
assert.ok(friendsDesc.length >= 140 && friendsDesc.length <= 148, `/topics/random-questions-to-ask-friends desc ${friendsDesc.length}/140-148: ${friendsDesc}`);
assert.ok(friendsTitle.startsWith("Random Questions to Ask Your Friends:"), `/topics/random-questions-to-ask-friends title prefix: ${friendsTitle}`);
for (const h of ["70", "Free", "Randomizer"]) {
  assert.ok(friendsTitle.includes(h), `/topics/random-questions-to-ask-friends title missing "${h}" -> ${friendsTitle}`);
}
for (const h of ["70 random questions to ask your friends", "6 vibes", "funny, deep, weird", "1-click randomizer", "instant text copy", "pdf", "free, no login"]) {
  assert.ok(friendsDesc.toLowerCase().includes(h), `/topics/random-questions-to-ask-friends desc missing "${h}" -> ${friendsDesc}`);
}
assert.equal(friendsArticle.heroTitle, "70 Random Questions to Ask Your Friends (Free Randomizer)");
assert.equal(friendsArticle.lastModified, "2026-12-18");
assert.ok(friendsArticle.faq.length >= 9, `/topics/random-questions-to-ask-friends expected >=9 FAQs, got ${friendsArticle.faq.length}`);
assert.ok(
  friendsArticle.faq.some((f) => f.question.includes("What categories are included in these 70 random questions")),
  "/topics/random-questions-to-ask-friends missing 6-vibe categories FAQ",
);
assert.ok(friendsArticle.relatedLinks.some((l) => l.href === "/friends-wrapped"), "/topics/random-questions-to-ask-friends cross-links /friends-wrapped");
assert.ok(topicsPageSrc.includes('"@type": "FAQPage"'), "/topics/[slug] FAQPage JSON-LD intact");
assert.ok(sitemapUrls.has("https://randomtopics.app/topics/random-questions-to-ask-friends"), "/topics/random-questions-to-ask-friends missing from sitemap");
console.log(`PASS /topics/random-questions-to-ask-friends: title=${friendsTitle.length}/58 desc=${friendsDesc.length}/148 faq=${friendsArticle.faq.length}`);

// 4. /question-of-the-day/christmas + bidirectional Christmas cross-links
const xmasTitle = CHRISTMAS_QOTD_CONFIG.metaTitle;
const xmasDesc = CHRISTMAS_QOTD_CONFIG.metaDescription;
assert.ok(xmasTitle.length >= 50 && xmasTitle.length <= 58, `/question-of-the-day/christmas title ${xmasTitle.length}/50-58: ${xmasTitle}`);
assert.ok(xmasDesc.length >= 140 && xmasDesc.length <= 148, `/question-of-the-day/christmas desc ${xmasDesc.length}/140-148: ${xmasDesc}`);
assert.ok(xmasTitle.startsWith("Question of the Day: Christmas Edition"), `/question-of-the-day/christmas title prefix: ${xmasTitle}`);
for (const h of ["Christmas Edition", "40 Free", "No Login"]) {
  assert.ok(xmasTitle.includes(h), `/question-of-the-day/christmas title missing "${h}" -> ${xmasTitle}`);
}
for (const h of ["2026", "christmas question of the day", "christmas edition", "40 free printable prompts", "classroom", "parties", "work", "no login"]) {
  assert.ok(xmasDesc.toLowerCase().includes(h), `/question-of-the-day/christmas desc missing "${h}" -> ${xmasDesc}`);
}
assert.equal(CHRISTMAS_QOTD_CONFIG.title, "Question of the Day: Christmas Edition (40 Free Prompts)");
assert.equal(CHRISTMAS_QOTD_CONFIG.updated, "2026-12-18");
assert.equal(CHRISTMAS_QOTD_CONFIG.faqSchema, true);
assert.ok(CHRISTMAS_QOTD_CONFIG.faq.length >= 11, `/question-of-the-day/christmas expected >=11 FAQs, got ${CHRISTMAS_QOTD_CONFIG.faq.length}`);
assert.ok(
  CHRISTMAS_QOTD_CONFIG.faq.some((f) => f.question.includes("teachers and party hosts")),
  "/question-of-the-day/christmas missing classroom/party final-week FAQ",
);
// Prominent & bidirectional cross-links with /charades/christmas and /christmas-name-generator
assert.equal(CHRISTMAS_QOTD_CONFIG.relatedLinks[0].href, "/charades/christmas", "xmas QOTD top relatedLink #1 -> /charades/christmas");
assert.equal(CHRISTMAS_QOTD_CONFIG.relatedLinks[1].href, "/christmas-name-generator", "xmas QOTD top relatedLink #2 -> /christmas-name-generator");
assert.equal(
  new Set(CHRISTMAS_QOTD_CONFIG.relatedLinks.map((l) => l.href)).size,
  CHRISTMAS_QOTD_CONFIG.relatedLinks.length,
  "xmas QOTD relatedLinks deduplicated",
);
assert.equal(NEXT_STEPS["/question-of-the-day/christmas"].next.href, "/charades/christmas", "xmas QOTD NEXT_STEPS.next -> /charades/christmas");
assert.equal(NEXT_STEPS["/question-of-the-day/christmas"].collection.href, "/christmas-name-generator", "xmas QOTD NEXT_STEPS.collection -> /christmas-name-generator");
assert.ok(xmasCharadesSrc.includes('"/question-of-the-day/christmas"') && xmasCharadesSrc.includes('"/christmas-name-generator"'), "/charades/christmas bidirectional links intact");
assert.ok(xmasNamesSrc.includes('"/question-of-the-day/christmas"') && xmasNamesSrc.includes('"/charades/christmas"'), "/christmas-name-generator bidirectional links intact");
assert.ok(xmasPageSrc.includes("alternates: { canonical: config.path }"), "/question-of-the-day/christmas canonical intact");
assert.ok(sitemapUrls.has("https://randomtopics.app/question-of-the-day/christmas"), "/question-of-the-day/christmas missing from sitemap");
console.log(`PASS /question-of-the-day/christmas: title=${xmasTitle.length}/58 desc=${xmasDesc.length}/148 faq=${CHRISTMAS_QOTD_CONFIG.faq.length} xlinks=OK`);

// Mediavine + ads.txt + 0-popunder guardrails
const BANNED = /popunder|window\.open\s*\([^)]*blank|adsterra|adsbygoogle|doubleclick\.net|googlesyndication/i;
for (const [label, src] of [
  ["/es/conversation", esConvSrc],
  ["/es/generador-de-palabras-aleatorias", esWordsSrc],
  ["/question-of-the-day/christmas", xmasPageSrc],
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

console.log("PASS Item #1714 Wave-16 4-page 0-new-page Mediavine CTR & Christmas cross-link regression verified");
