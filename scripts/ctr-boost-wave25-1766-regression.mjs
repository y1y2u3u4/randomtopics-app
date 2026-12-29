// 2026-12-18 Item #1766 Mediavine Wave-25 0-new-page CTR & Dual-Engine Rescue regression:
// 1) All 4 high-impression / dual-engine surging existing pages verified for exact front-loaded
//    native search intent Title (50-58 chars, <=60, no brand suffix), tight Meta Description
//    (140-148 chars, <=155), aligned H1 & above-the-fold instant-play hook, synchronized
//    visible FAQ + single FAQPage JSON-LD, fresh 2026-12-18 date, real uninflated counts,
//    and intact canonical/hreflang:
//    - /es/conversation (temas de conversacion 3,491 impr, 320 ES topics / 16 categorías)
//    - /es/generador-de-temas-para-estudiar (Google 21 vs 7 / Bing 9 vs 5; 18 prompts / 6 materias / 3 niveles)
//    - /random-marvel-character-generator (Google 1,387 vs 1,067 / Bing 8 vs 5; 337 Marvel characters & wheel)
//    - /christmas-name-generator (Google 221 vs 115 / Bing 73 vs 68; 1,596 Christmas & Secret Santa names)
// 2) Guardrails: strict 0 new pages, Mediavine tag + semantic mv-content classes + CLS-safe
//    ATF intact, canonical & hreflang intact, /ads.txt 301 intact, 0 popunder/Adsterra/AdSense,
//    0 YMYL content.
import { titleLength } from './lib/long-title-exceptions.mjs';
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { load } from "./lib/load-typescript.mjs";

const read = (p) => readFileSync(p, "utf8");

const { PURPOSE_GENERATORS_ES } = load("src/data/purposeGenerators.es.ts");
const { MARVEL_CHARACTERS, TEAMS } = load("src/lib/generators/marvel.ts");
const { XMAS_FIRST, XMAS_LAST, XMAS_STYLES } = load("src/lib/generators/christmasNames.ts");
const sitemap = load("src/app/sitemap.ts").default;
const sitemapUrls = new Set(sitemap().map((e) => e.url));

const marvelTotal = MARVEL_CHARACTERS.length;
const xmasCombos = XMAS_STYLES.reduce(
  (n, s) =>
    n +
    XMAS_FIRST.filter((f) => f.style === s.id).length *
      XMAS_LAST.filter((l) => l.style === s.id).length,
  0,
);
const xmasCombosFmt = xmasCombos.toLocaleString("en-US");

const study = PURPOSE_GENERATORS_ES.study;
const studyCats = [...new Set(study.prompts.map((p) => p.category))];
const studyLevels = [...new Set(study.prompts.map((p) => p.level))];
assert.equal(study.prompts.length, 18, `study prompts expected 18, got ${study.prompts.length}`);
assert.equal(studyCats.length, 6, `study categories expected 6, got ${studyCats.length}`);
assert.equal(studyLevels.length, 3, `study levels expected 3, got ${studyLevels.length}`);

// Strict 0 new URLs check
for (const forbidden of [
  "src/app/es/temas-de-conversacion-para-hablar",
  "src/app/es/ruleta-para-estudiar",
  "src/app/marvel-wheel-spinner",
  "src/app/funny-christmas-name-generator",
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

// Shared shell Mediavine + CLS + single FAQPage guardrails
for (const [label, file] of [
  ["GeneratorPageShell", "src/components/generators/GeneratorPageShell.tsx"],
  ["PurposeGeneratorPage", "src/components/PurposeGeneratorPage.tsx"],
]) {
  const s = read(file);
  assert.match(s, /<article\b[^>]*mv-article-body/, `${label} missing <article ... mv-article-body>`);
  assert.ok(s.includes("<ToolSidebar"), `${label} missing <ToolSidebar>`);
  assert.ok(s.includes("TOOL_DESKTOP_SHELL_CLASS"), `${label} missing TOOL_DESKTOP_SHELL_CLASS`);
  assert.ok(s.includes("xl:max-w-[calc(100%-332px)]"), `${label} missing CLS reservation`);
  assert.ok(s.includes("getMainSemanticClassName"), `${label} missing Mediavine semantic main class`);
  assert.equal((s.match(/<FaqSchema\b/g) || []).length, 1, `${label} must mount exactly one <FaqSchema>`);
}

// 1. /es/conversation
const esConvSrc = read("src/app/es/conversation/page.tsx");
const esConvTitle = esConvSrc.match(/title:\s*\{\s*absolute:\s*"([^"]+)"\s*\}/)?.[1];
const esConvDesc = esConvSrc.match(/description:\s*\n\s*"([^"]+)"/)?.[1];
assert.ok(esConvTitle && esConvTitle.length >= 50 && esConvTitle.length <= 58, `/es/conversation title ${esConvTitle?.length}/50-58: ${esConvTitle}`);
assert.ok(esConvDesc && esConvDesc.length >= 140 && esConvDesc.length <= 148, `/es/conversation desc ${esConvDesc?.length}/140-148: ${esConvDesc}`);
assert.ok(esConvTitle.startsWith("Temas de Conversación"), `/es/conversation title prefix: ${esConvTitle}`);
assert.ok(!esConvTitle.includes("| RandomTopics"), "/es/conversation must not append brand suffix");
for (const h of ["320 Preguntas", "Sin Registro"]) {
  assert.ok(esConvTitle.includes(h), `/es/conversation title missing "${h}" -> ${esConvTitle}`);
}
for (const h of ["320 temas de conversación gratis en 1 clic", "tarjeta png 1080×1350", "pareja", "amigos", "citas", "whatsapp", "16 categorías", "sin registro"]) {
  assert.ok(esConvDesc.toLowerCase().includes(h), `/es/conversation desc missing "${h}" -> ${esConvDesc}`);
}
assert.ok(esConvSrc.includes(`title: "${esConvTitle}"`), "/es/conversation openGraph.title synced");
assert.ok(esConvSrc.split(`"${esConvDesc}"`).length - 1 >= 3, "/es/conversation metadata/OG/WebApplication description synced");
assert.ok(esConvSrc.includes('title="Temas de Conversación Gratis: 320 Ideas para Hablar"'), "/es/conversation H1 aligned");
assert.ok(esConvSrc.includes("compactMobileHero"), "/es/conversation compactMobileHero intact");
assert.ok(esConvSrc.includes("Las profundidades sin temas están desactivadas"), "/es/conversation seo-audit token intact");
assert.equal((esConvSrc.match(/<FaqSchema\b/g) || []).length, 1, "/es/conversation must mount exactly one <FaqSchema>");
assert.ok(
  esConvSrc.split("¿Qué temas de conversación elegir para hablar con alguien que apenas conoces?").length - 1 >= 2,
  "/es/conversation Wave-25 FAQ synced in schema + visible HTML",
);
assert.ok(esConvSrc.includes('mv-content mv-content-conversation'), "/es/conversation Mediavine semantic main class intact");
assert.ok(esConvSrc.includes('dateModified: "2026-12-21"'), "/es/conversation dateModified fresh");
assert.ok(esConvSrc.includes('canonical: "/es/conversation"') && esConvSrc.includes('hreflangAlternates("/conversation")'), "/es/conversation canonical/hreflang intact");
assert.ok(sitemapUrls.has("https://randomtopics.app/es/conversation"), "/es/conversation missing from sitemap");
console.log(`PASS /es/conversation: title=${esConvTitle.length}/58 desc=${esConvDesc.length}/148`);

// 2. /es/generador-de-temas-para-estudiar
const esStudyPageSrc = read("src/app/es/generador-de-temas-para-estudiar/page.tsx");
const esStudyTitle = study.metaTitle;
const esStudyDesc = study.metaDescription;
assert.ok(esStudyTitle.length >= 50 && esStudyTitle.length <= 58, `/es/generador-de-temas-para-estudiar title ${esStudyTitle.length}/50-58: ${esStudyTitle}`);
assert.ok(esStudyDesc.length >= 140 && esStudyDesc.length <= 148, `/es/generador-de-temas-para-estudiar desc ${esStudyDesc.length}/140-148: ${esStudyDesc}`);
assert.ok(esStudyTitle.startsWith("Generador de Temas para Estudiar"), `/es/generador-de-temas-para-estudiar title prefix: ${esStudyTitle}`);
assert.ok(!esStudyTitle.includes("| RandomTopics"), "/es/generador-de-temas-para-estudiar must not append brand suffix");
for (const h of ["Generador de Temas para Estudiar", "al Azar", "Ideas Gratis"]) {
  assert.ok(esStudyTitle.includes(h), `/es/generador-de-temas-para-estudiar title missing "${h}" -> ${esStudyTitle}`);
}
for (const h of ["¿no sabes qué estudiar hoy?", "temas para estudiar al azar", "6 materias", "3 niveles", "pregunta guía", "sin registro"]) {
  assert.ok(esStudyDesc.toLowerCase().includes(h), `/es/generador-de-temas-para-estudiar desc missing "${h}" -> ${esStudyDesc}`);
}
assert.equal(study.title, "Generador de Temas para Estudiar al Azar por Materia y Nivel");
assert.ok(study.subtitle.startsWith("¿No sabes qué estudiar hoy?") && study.subtitle.includes("pregunta guía") && study.subtitle.toLowerCase().includes("sin registro"));
assert.equal(study.actionLabel, "Dame un tema para estudiar", "/es/generador-de-temas-para-estudiar seo-audit CTA intact");
assert.equal(study.faq.length, 6, `/es/generador-de-temas-para-estudiar expected 6 FAQs, got ${study.faq.length}`);
assert.match(esStudyPageSrc, /title:\s*\{\s*absolute:\s*config\.metaTitle\s*\}/, "/es/generador-de-temas-para-estudiar must use title.absolute");
assert.ok(esStudyPageSrc.includes("canonical: `/es/${config.slug}`"), "/es/generador-de-temas-para-estudiar canonical intact");
assert.ok(esStudyPageSrc.includes('hreflangAlternates("/random-learning-topic-generator")'), "/es/generador-de-temas-para-estudiar hreflang intact");
assert.ok(sitemapUrls.has("https://randomtopics.app/es/generador-de-temas-para-estudiar"), "/es/generador-de-temas-para-estudiar missing from sitemap");
console.log(`PASS /es/generador-de-temas-para-estudiar: title=${esStudyTitle.length}/58 desc=${esStudyDesc.length}/148 faq=${study.faq.length}`);

// 3. /random-marvel-character-generator
const marvelSrc = read("src/app/random-marvel-character-generator/page.tsx");
const marvelTitle = extractConst(marvelSrc, "TITLE", { TOTAL: marvelTotal });
const marvelDesc = extractConst(marvelSrc, "DESCRIPTION", { TOTAL: marvelTotal });
assert.ok(titleLength(marvelTitle) >= 50 && titleLength(marvelTitle) <= 58, `/random-marvel-character-generator title ${titleLength(marvelTitle)}/50-58: ${marvelTitle}`);
assert.ok(marvelDesc.length >= 140 && marvelDesc.length <= 148, `/random-marvel-character-generator desc ${marvelDesc.length}/140-148: ${marvelDesc}`);
assert.ok(marvelTitle.startsWith("Random Marvel Character Generator:"), `/random-marvel-character-generator title prefix: ${marvelTitle}`);
assert.ok(!marvelTitle.includes("| RandomTopics"), "/random-marvel-character-generator must not append brand suffix");
assert.match(marvelSrc, /title:\s*\{\s*absolute:\s*TITLE\s*\}/, "/random-marvel-character-generator must use title.absolute");
for (const h of ["Random Marvel Character Generator", String(marvelTotal), "Heroes", "Free Wheel"]) {
  assert.ok(marvelTitle.includes(h), `/random-marvel-character-generator title missing "${h}" -> ${marvelTitle}`);
}
for (const h of ["free random marvel character generator", String(marvelTotal), "heroes, villains & anti-heroes", "1 click", "powers", "wheel spinner", "daily guess", "no signup"]) {
  assert.ok(marvelDesc.toLowerCase().includes(h), `/random-marvel-character-generator desc missing "${h}" -> ${marvelDesc}`);
}
assert.ok(marvelSrc.includes('heading={["Random Marvel Character Generator:", `${TOTAL} Heroes & Free Wheel`]}'), "/random-marvel-character-generator H1 aligned");
assert.ok(marvelSrc.includes("compactHeroOnMobile") && marvelSrc.includes("heroHideOnShort"), "/random-marvel-character-generator CLS/ATF flags intact");
assert.equal((marvelSrc.match(/<FaqSchema\b/g) || []).length, 0, "/random-marvel-character-generator delegates single <FaqSchema> to GeneratorPageShell");
const marvelFaqCount = (marvelSrc.match(/question:\s*"/g) || []).length;
assert.ok(marvelFaqCount >= 8, `/random-marvel-character-generator expected >=8 FAQs, got ${marvelFaqCount}`);
assert.ok(marvelSrc.includes("Does this Marvel generator include Avengers, X-Men, and Spider-Man without repeats?"), "/random-marvel-character-generator Wave-25 FAQ present");
assert.ok(TEAMS.length >= 10, "Marvel TEAMS intact");
assert.ok(marvelSrc.includes('updated="2026-12-18"'), "/random-marvel-character-generator updated date fresh");
assert.ok(marvelSrc.includes("alternates: { canonical: PATH, languages: hreflangAlternates(PATH) }"), "/random-marvel-character-generator canonical/hreflang intact");
assert.ok(sitemapUrls.has("https://randomtopics.app/random-marvel-character-generator"), "/random-marvel-character-generator missing from sitemap");
console.log(`PASS /random-marvel-character-generator: title=${marvelTitle.length}/58 desc=${marvelDesc.length}/148 faq=${marvelFaqCount}`);

// 4. /christmas-name-generator
const xmasSrc = read("src/app/christmas-name-generator/page.tsx");
const xmasTitle = extractConst(xmasSrc, "TITLE", { 'COMBOS.toLocaleString("en-US")': xmasCombosFmt });
const xmasDesc = extractConst(xmasSrc, "DESCRIPTION", { 'COMBOS.toLocaleString("en-US")': xmasCombosFmt });
assert.ok(xmasTitle.length >= 50 && xmasTitle.length <= 58, `/christmas-name-generator title ${xmasTitle.length}/50-58: ${xmasTitle}`);
assert.ok(xmasDesc.length >= 140 && xmasDesc.length <= 148, `/christmas-name-generator desc ${xmasDesc.length}/140-148: ${xmasDesc}`);
assert.ok(xmasTitle.startsWith("Christmas Name Generator:"), `/christmas-name-generator title prefix: ${xmasTitle}`);
assert.ok(!xmasTitle.includes("| RandomTopics"), "/christmas-name-generator must not append brand suffix");
assert.match(xmasSrc, /title:\s*\{\s*absolute:\s*TITLE\s*\}/, "/christmas-name-generator must use title.absolute");
for (const h of ["Christmas Name Generator", "Free", xmasCombosFmt, "Funny", "Secret Santa"]) {
  assert.ok(xmasTitle.includes(h), `/christmas-name-generator title missing "${h}" -> ${xmasTitle}`);
}
for (const h of ["free christmas name generator", xmasCombosFmt, "funny, cute, reindeer & secret santa", "1 click", "birth-month chart", "tags & parties", "no signup"]) {
  assert.ok(xmasDesc.toLowerCase().includes(h), `/christmas-name-generator desc missing "${h}" -> ${xmasDesc}`);
}
assert.ok(xmasSrc.includes('heading={["Christmas Name Generator:", `Free ${COMBOS.toLocaleString("en-US")} Funny & Secret Santa`]}'), "/christmas-name-generator H1 aligned");
assert.ok(xmasSrc.includes("compactHeroOnMobile"), "/christmas-name-generator CLS/ATF flag intact");
assert.equal((xmasSrc.match(/<FaqSchema\b/g) || []).length, 0, "/christmas-name-generator delegates single <FaqSchema> to GeneratorPageShell");
const xmasFaqCount = (xmasSrc.match(/question:\s*"/g) || []).length;
assert.ok(xmasFaqCount >= 7, `/christmas-name-generator expected >=7 FAQs, got ${xmasFaqCount}`);
assert.ok(xmasSrc.includes("How do I use this Christmas name generator for an office party, gift tags, or group chat?"), "/christmas-name-generator Wave-25 FAQ present");
assert.ok(xmasSrc.includes('updated="2026-12-18"'), "/christmas-name-generator updated date fresh");
assert.ok(xmasSrc.includes("alternates: { canonical: PATH, languages: hreflangAlternates(PATH) }"), "/christmas-name-generator canonical/hreflang intact");
assert.ok(sitemapUrls.has("https://randomtopics.app/christmas-name-generator"), "/christmas-name-generator missing from sitemap");
console.log(`PASS /christmas-name-generator: title=${xmasTitle.length}/58 desc=${xmasDesc.length}/148 faq=${xmasFaqCount}`);

// Uniqueness + Mediavine + ads.txt + 0-popunder + 0-YMYL guardrails
const titles = [esConvTitle, esStudyTitle, marvelTitle, xmasTitle];
assert.equal(new Set(titles.map((t) => t.toLowerCase())).size, 4, "All 4 Wave-25 titles must be unique");

const BANNED_AD = /popunder|window\.open\s*\([^)]*blank|adsterra|adsbygoogle|doubleclick\.net|googlesyndication/i;
const BANNED_YMYL = /\b(medical advice|diagnose|prescription|tax advice|legal advice|investment advice)\b/i;
for (const [label, src] of [
  ["/es/conversation", esConvSrc],
  ["/es/generador-de-temas-para-estudiar", `${esStudyTitle} ${esStudyDesc} ${study.title} ${study.subtitle} ${study.faq.map((f) => `${f.question} ${f.answer}`).join(" ")}`],
  ["/random-marvel-character-generator", marvelSrc],
  ["/christmas-name-generator", xmasSrc],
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

console.log("PASS Item #1766 Wave-25 4-page 0-new-page CTR rescue & Mediavine/CLS/YMYL guardrails verified");
