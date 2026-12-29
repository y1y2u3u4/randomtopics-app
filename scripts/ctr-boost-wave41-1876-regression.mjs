// 2026-12-20 Item #1876 Mediavine Wave-41 0-new-page CTR rescue regression:
// 1) Verifies strict 0-new-page in-place Title (EN/ES 50-58 chars <=60, absolute,
//    no brand suffix), Meta Description (EN/ES 140-148 chars <=155), H1, and
//    above-the-fold direct-answer hook upgrades on 5 high-impression low-CTR /
//    dual-engine surging pages:
//    - /wheel-of-names (GSC 8,718 imp / 69 clicks 2.4x surge, +279.7 weekly potential)
//    - /random-country-generator (GSC 3,483 imp / 21 clicks 0.6% CTR, +118.3 weekly potential)
//    - /question-of-the-day/christmas (GSC 1,397<-373 3.7x + 1,231<-661 1.9x + Bing 375<-223 + 131<-96)
//    - /es/generador-de-temas-para-estudiar (Google 25<-6 + Bing 10<-6 idiomatic ES)
//    - /scenario-generator (Google 115<-107 + Bing 17<-15 + AI 3 writing/RP/team-building)
// 2) Guardrails: strict 0 new pages, Mediavine tag + PR #419 CLS reservation
//    (xl:max-w-[calc(100%-332px)]) intact, single FAQPage JSON-LD, canonical &
//    hreflang intact, /ads.txt 301 intact, 0 popunder/Adsterra/AdSense/YMYL.
import { titleLength } from './lib/long-title-exceptions.mjs';
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { load } from "./lib/load-typescript.mjs";

const read = (p) => readFileSync(p, "utf8");
const sitemap = load("src/app/sitemap.ts").default;
const sitemapUrls = new Set(sitemap().map((e) => e.url));
const { COUNTRIES } = load("src/data/geo/countries.ts");
const { CHRISTMAS_QOTD_CONFIG } = load("src/data/seasonalQotd.ts");
const { PURPOSE_GENERATORS_ES } = load("src/data/purposeGenerators.es.ts");
const { SCENARIOS } = load("src/lib/generators/scenarios.ts");

assert.equal(COUNTRIES.length, 195, `COUNTRIES expected 195, got ${COUNTRIES.length}`);
assert.equal(CHRISTMAS_QOTD_CONFIG.items.length, 40, `CHRISTMAS_QOTD_CONFIG expected 40, got ${CHRISTMAS_QOTD_CONFIG.items.length}`);
assert.equal(SCENARIOS.length, 240, `SCENARIOS expected 240, got ${SCENARIOS.length}`);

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

// Strict 0 new URLs guardrail
for (const forbidden of [
  "src/app/wheel-of-names-spinner",
  "src/app/random-country-by-continent",
  "src/app/christmas-question-of-the-day",
  "src/app/es/temas-para-estudiar",
  "src/app/random-scenario-generator",
]) {
  assert.ok(!existsSync(forbidden), `Strict 0 new pages: ${forbidden} must not exist`);
}

// Shared shells Mediavine + CLS + single FaqSchema guardrails
for (const [label, file] of [
  ["GeneratorPageShell", "src/components/generators/GeneratorPageShell.tsx"],
  ["PremiumCollectionPage", "src/components/PremiumCollectionPage.tsx"],
  ["PurposeGeneratorPage", "src/components/PurposeGeneratorPage.tsx"],
]) {
  const s = read(file);
  assert.match(s, /<article\b[^>]*mv-article-body/, `${label} missing mv-article-body`);
  assert.ok(s.includes("<ToolSidebar"), `${label} missing <ToolSidebar>`);
  assert.ok(s.includes("xl:max-w-[calc(100%-332px)]"), `${label} missing PR #419 CLS reservation`);
  assert.ok(s.includes("getMainSemanticClassName"), `${label} missing Mediavine semantic main class`);
  assert.equal((s.match(/<FaqSchema\b/g) || []).length, 1, `${label} must mount exactly one <FaqSchema>`);
}

// 1. /wheel-of-names
const wheelSrc = read("src/app/wheel-of-names/page.tsx");
const wheelTitle = extractConst(wheelSrc, "TITLE");
const wheelDesc = extractConst(wheelSrc, "DESCRIPTION");
assert.ok(titleLength(wheelTitle) >= 50 && titleLength(wheelTitle) <= 58, `/wheel-of-names title ${titleLength(wheelTitle)}/50-58: ${wheelTitle}`);
assert.ok(wheelDesc.length >= 140 && wheelDesc.length <= 148, `/wheel-of-names desc ${wheelDesc.length}/140-148: ${wheelDesc}`);
assert.ok(wheelTitle.startsWith("Wheel of Names:"), `/wheel-of-names title prefix: ${wheelTitle}`);
assert.match(wheelSrc, /title:\s*\{\s*absolute:\s*TITLE\s*\}/, "/wheel-of-names must use title.absolute");
for (const h of ["Free Random Name Picker", "1 Click"]) {
  assert.ok(wheelTitle.includes(h), `/wheel-of-names title missing "${h}" -> ${wheelTitle}`);
}
for (const h of ["spin this free wheel of names random name picker", "200 names or csv", "200 names", "csv", "remove winners", "set weights", "remove winners", "no login"]) {
  assert.ok(wheelDesc.toLowerCase().includes(h), `/wheel-of-names desc missing "${h}" -> ${wheelDesc}`);
}
assert.ok(wheelSrc.includes('heading={["Wheel of Names:", "Free Random Name Picker (Spin in 1 Click)"]}'), "/wheel-of-names H1 mismatch");
assert.ok(wheelSrc.includes("Paste up to 200 names (or import a CSV)"), "/wheel-of-names ATF hook mismatch");
assert.ok(wheelSrc.includes("compactHeroOnMobile"), "/wheel-of-names compactHeroOnMobile intact");
assert.ok(wheelSrc.includes('updated="2026-12-21"'), "/wheel-of-names updated date mismatch");
assert.equal((wheelSrc.match(/<FaqSchema\b/g) || []).length, 0, "/wheel-of-names delegates <FaqSchema> to GeneratorPageShell");
assert.ok(!wheelSrc.includes("next/link"), "/wheel-of-names must use native <a href>");
assert.ok(wheelSrc.includes("alternates: { canonical: PATH, languages: hreflangAlternates(PATH) }"), "/wheel-of-names canonical/hreflang intact");
assert.ok(sitemapUrls.has("https://randomtopics.app/wheel-of-names"), "/wheel-of-names missing from sitemap");

// 2. /random-country-generator
const countrySrc = read("src/app/random-country-generator/page.tsx");
const countryTitle = extractConst(countrySrc, "TITLE");
const countryDesc = extractConst(countrySrc, "DESCRIPTION");
assert.ok(countryTitle.length >= 50 && countryTitle.length <= 58, `/random-country-generator title ${countryTitle.length}/50-58: ${countryTitle}`);
assert.ok(countryDesc.length >= 140 && countryDesc.length <= 148, `/random-country-generator desc ${countryDesc.length}/140-148: ${countryDesc}`);
assert.ok(countryTitle.startsWith("Random Country Generator:"), `/random-country-generator title prefix: ${countryTitle}`);
assert.match(countrySrc, /title:\s*\{\s*absolute:\s*TITLE\s*\}/, "/random-country-generator must use title.absolute");
for (const h of ["Pick 1–20 of 195 Flags", "195 Flags (Free)"]) {
  assert.ok(countryTitle.includes(h), `/random-country-generator title missing "${h}" -> ${countryTitle}`);
}
for (const h of ["pick 1–20 of 195 un countries in 1 click", "195 un countries", "1 click", "continent filter", "flag, capital, world map", "no repeats", "no login"]) {
  assert.ok(countryDesc.toLowerCase().includes(h), `/random-country-generator desc missing "${h}" -> ${countryDesc}`);
}
assert.ok(countrySrc.includes('heading={["Random Country Generator:", "Pick 1–20 of 195 Countries, Flags & Map"]}'), "/random-country-generator H1 mismatch");
assert.ok(countrySrc.includes("Pick 1 to 20 random countries in 1 click from all 195 UN nations"), "/random-country-generator ATF hook mismatch");
assert.ok(countrySrc.includes("compactHeroOnMobile"), "/random-country-generator compactHeroOnMobile intact");
assert.ok(countrySrc.includes('updated="2026-12-21"'), "/random-country-generator updated date mismatch");
assert.equal((countrySrc.match(/<FaqSchema\b/g) || []).length, 0, "/random-country-generator delegates <FaqSchema> to GeneratorPageShell");
assert.ok(!countrySrc.includes("next/link"), "/random-country-generator must use native <a href>");
assert.ok(countrySrc.includes("alternates: { canonical: PATH, languages: hreflangAlternates(PATH) }"), "/random-country-generator canonical/hreflang intact");
assert.ok(sitemapUrls.has("https://randomtopics.app/random-country-generator"), "/random-country-generator missing from sitemap");

// 3. /question-of-the-day/christmas
const xmasPageSrc = read("src/app/question-of-the-day/christmas/page.tsx");
const xmasTitle = CHRISTMAS_QOTD_CONFIG.metaTitle;
const xmasDesc = CHRISTMAS_QOTD_CONFIG.metaDescription;
assert.ok(xmasTitle.length >= 50 && xmasTitle.length <= 58, `/question-of-the-day/christmas title ${xmasTitle.length}/50-58: ${xmasTitle}`);
assert.ok(xmasDesc.length >= 140 && xmasDesc.length <= 148, `/question-of-the-day/christmas desc ${xmasDesc.length}/140-148: ${xmasDesc}`);
assert.ok(xmasTitle.startsWith("Christmas Question of the Day:"), `/question-of-the-day/christmas title prefix: ${xmasTitle}`);
assert.match(xmasPageSrc, /title:\s*\{\s*absolute:\s*config\.metaTitle\s*\}/, "/question-of-the-day/christmas must use title.absolute");
for (const h of ["Christmas Edition", "40 Free"]) {
  assert.ok(xmasTitle.includes(h), `/question-of-the-day/christmas title missing "${h}" -> ${xmasTitle}`);
}
for (const h of ["today's christmas themed question of the day", "40 free printable prompts", "class, work, kids & parties", "1-click copy", "no login"]) {
  assert.ok(xmasDesc.toLowerCase().includes(h), `/question-of-the-day/christmas desc missing "${h}" -> ${xmasDesc}`);
}
assert.equal(CHRISTMAS_QOTD_CONFIG.title, "Christmas Question of the Day: Christmas Edition (40 Free)");
assert.ok(CHRISTMAS_QOTD_CONFIG.eyebrow.includes("Christmas Themed Question of the Day"), "/question-of-the-day/christmas eyebrow mismatch");
assert.ok(
  CHRISTMAS_QOTD_CONFIG.subtitle.length <= 150 &&
    CHRISTMAS_QOTD_CONFIG.subtitle.includes("Christmas themed question of the day (Christmas edition)") &&
    CHRISTMAS_QOTD_CONFIG.subtitle.includes("class, work"),
  "/question-of-the-day/christmas subtitle mismatch",
);
assert.equal(CHRISTMAS_QOTD_CONFIG.updated, "2026-12-22");
assert.equal(CHRISTMAS_QOTD_CONFIG.faqSchema, true);
assert.ok(CHRISTMAS_QOTD_CONFIG.faq.length >= 13);
assert.equal((xmasPageSrc.match(/<FaqSchema\b/g) || []).length, 0, "/question-of-the-day/christmas delegates <FaqSchema> to PremiumCollectionPage");
assert.ok(sitemapUrls.has("https://randomtopics.app/question-of-the-day/christmas"), "/question-of-the-day/christmas missing from sitemap");

// 4. /es/generador-de-temas-para-estudiar
const study = PURPOSE_GENERATORS_ES.study;
const esStudyPageSrc = read("src/app/es/generador-de-temas-para-estudiar/page.tsx");
const studyCats = [...new Set(study.prompts.map((p) => p.category))];
const studyLevels = [...new Set(study.prompts.map((p) => p.level))];
assert.equal(study.prompts.length, 18, `study prompts expected 18, got ${study.prompts.length}`);
assert.equal(studyCats.length, 6, `study categories expected 6, got ${studyCats.length}`);
assert.equal(studyLevels.length, 3, `study levels expected 3, got ${studyLevels.length}`);
const esStudyTitle = study.metaTitle;
const esStudyDesc = study.metaDescription;
assert.ok(esStudyTitle.length >= 50 && esStudyTitle.length <= 58, `/es/generador-de-temas-para-estudiar title ${esStudyTitle.length}/50-58: ${esStudyTitle}`);
assert.ok(esStudyDesc.length >= 140 && esStudyDesc.length <= 148, `/es/generador-de-temas-para-estudiar desc ${esStudyDesc.length}/140-148: ${esStudyDesc}`);
assert.ok(esStudyTitle.startsWith("Generador de Temas para Estudiar"), `/es/generador-de-temas-para-estudiar title prefix: ${esStudyTitle}`);
for (const h of ["al Azar", "Ideas Gratis"]) {
  assert.ok(esStudyTitle.includes(h), `/es/generador-de-temas-para-estudiar title missing "${h}" -> ${esStudyTitle}`);
}
for (const h of ["¿no sabes qué estudiar hoy?", "temas para estudiar al azar", "6 materias", "3 niveles", "pregunta guía", "sin registro"]) {
  assert.ok(esStudyDesc.toLowerCase().includes(h), `/es/generador-de-temas-para-estudiar desc missing "${h}" -> ${esStudyDesc}`);
}
assert.equal(study.title, "Generador de Temas para Estudiar al Azar por Materia y Nivel");
assert.ok(
  study.subtitle.startsWith("¿No sabes qué estudiar hoy?") &&
    study.subtitle.includes("pregunta guía") &&
    study.subtitle.toLowerCase().includes("sin registro"),
  `/es/generador-de-temas-para-estudiar subtitle: ${study.subtitle}`,
);
assert.equal(study.actionLabel, "Dame un tema para estudiar", "/es/generador-de-temas-para-estudiar seo-audit CTA intact");
assert.match(esStudyPageSrc, /title:\s*\{\s*absolute:\s*config\.metaTitle\s*\}/, "/es/generador-de-temas-para-estudiar must use title.absolute");
assert.ok(esStudyPageSrc.includes("canonical: `/es/${config.slug}`"), "/es/generador-de-temas-para-estudiar canonical intact");
assert.ok(esStudyPageSrc.includes('hreflangAlternates("/random-learning-topic-generator")'), "/es/generador-de-temas-para-estudiar hreflang intact");
assert.ok(sitemapUrls.has("https://randomtopics.app/es/generador-de-temas-para-estudiar"), "/es/generador-de-temas-para-estudiar missing from sitemap");

// 5. /scenario-generator
const scenarioSrc = read("src/app/scenario-generator/page.tsx");
const scenarioTitle = extractConst(scenarioSrc, "TITLE", { N: SCENARIOS.length });
const scenarioDesc = extractConst(scenarioSrc, "DESCRIPTION", { N: SCENARIOS.length });
assert.ok(titleLength(scenarioTitle) >= 50 && titleLength(scenarioTitle) <= 58, `/scenario-generator title ${titleLength(scenarioTitle)}/50-58: ${scenarioTitle}`);
assert.ok(scenarioDesc.length >= 140 && scenarioDesc.length <= 148, `/scenario-generator desc ${scenarioDesc.length}/140-148: ${scenarioDesc}`);
assert.ok(scenarioTitle.startsWith("Random Scenario Generator:"), `/scenario-generator title prefix: ${scenarioTitle}`);
assert.match(scenarioSrc, /title:\s*\{\s*absolute:\s*TITLE\s*\}/, "/scenario-generator must use title.absolute");
for (const h of [String(SCENARIOS.length), "Writing", "RP", "Team Ideas"]) {
  assert.ok(scenarioTitle.includes(h), `/scenario-generator title missing "${h}" -> ${scenarioTitle}`);
}
for (const h of ["free random scenario generator", `${SCENARIOS.length} writing, rp, oc & team-building prompts`, "1 click", "group size", "no login"]) {
  assert.ok(scenarioDesc.toLowerCase().includes(h), `/scenario-generator desc missing "${h}" -> ${scenarioDesc}`);
}
assert.ok(scenarioSrc.includes('heading={["Random Scenario Generator:", `${N} Writing, RP & Team Prompts`]}'), "/scenario-generator H1 mismatch");
assert.ok(scenarioSrc.includes("Tap to draw from ${N} original scenarios for writing, roleplay, OCs & team-building"), "/scenario-generator ATF hook mismatch");
assert.ok(scenarioSrc.includes("compactHeroOnMobile"), "/scenario-generator compactHeroOnMobile intact");
assert.ok(scenarioSrc.includes('updated="2026-12-20"'), "/scenario-generator updated date mismatch");
assert.equal((scenarioSrc.match(/<FaqSchema\b/g) || []).length, 0, "/scenario-generator delegates <FaqSchema> to GeneratorPageShell");
assert.ok(scenarioSrc.includes("alternates: { canonical: PATH, languages: hreflangAlternates(PATH) }"), "/scenario-generator canonical/hreflang intact");
assert.ok(sitemapUrls.has("https://randomtopics.app/scenario-generator"), "/scenario-generator missing from sitemap");

// Uniqueness + Mediavine + ads.txt + 0-popunder + 0-YMYL guardrails
const allTitles = [wheelTitle, countryTitle, xmasTitle, esStudyTitle, scenarioTitle];
assert.equal(new Set(allTitles.map((t) => t.toLowerCase())).size, 5, "All 5 Wave-41 titles must be unique");
for (const t of allTitles) {
  assert.ok(!t.includes("| RandomTopics") && !t.includes("| Random Topics"), `Must not append brand suffix: ${t}`);
}

const BANNED_AD = /popunder|window\.open\s*\([^)]*blank|adsterra|adsbygoogle|doubleclick\.net|googlesyndication/i;
const BANNED_YMYL = /\b(medical advice|diagnose|prescription|tax advice|legal advice|investment advice)\b/i;
for (const [label, src] of [
  ["/wheel-of-names", wheelSrc],
  ["/random-country-generator", countrySrc],
  ["/question-of-the-day/christmas", `${xmasTitle} ${xmasDesc} ${CHRISTMAS_QOTD_CONFIG.title} ${CHRISTMAS_QOTD_CONFIG.subtitle}`],
  ["/es/generador-de-temas-para-estudiar", `${esStudyTitle} ${esStudyDesc} ${study.title} ${study.subtitle}`],
  ["/scenario-generator", scenarioSrc],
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
  `PASS Wave-41 (#1876): /wheel-of-names (${wheelTitle.length}/${wheelDesc.length}), /random-country-generator (${countryTitle.length}/${countryDesc.length}), /question-of-the-day/christmas (${xmasTitle.length}/${xmasDesc.length}), /es/generador-de-temas-para-estudiar (${esStudyTitle.length}/${esStudyDesc.length}), /scenario-generator (${scenarioTitle.length}/${scenarioDesc.length}) OK`,
);
