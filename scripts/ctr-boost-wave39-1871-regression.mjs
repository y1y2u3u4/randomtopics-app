// 2026-12-19 Item #1871 Mediavine Wave-39 0-new-page CTR rescue regression:
// 1) Verifies strict 0-new-page in-place Title (50-58 chars <=60, absolute, no brand suffix),
//    Meta Description (140-148 chars <=155), H1, ATF high-intent hook, and synchronized FAQ
//    upgrades on 5 existing pages from bing-diff/2026-12-19.md §4/§3B/§4B/§6 (zero overlap with Wave-34~38):
//    - /random-superpower-generator (Google 1093<-971 + Bing 6<-1 dual-engine rising top page)
//    - /random-food-generator (Bing exclusive "what should i eat" 102 imp pos 3.0 + "random food generator" 43 imp pos 4.0)
//    - /random-date-generator (Bing exclusive "random date generator" 118 imp NEW pos 9.0)
//    - /research-topic-generator (Google 21<-11 + Bing 19<-13 dual-engine rising + homepage mismatch "random research topic generator" 125 imp 41 clicks)
//    - /de/frage-des-tages (GSC 340<-295 imp 33 clicks + Bing 29<-18 imp dual-engine rising)
// 2) Guardrails: strict 0 new pages, Mediavine tag + PR #419 CLS reservation
//    (xl:max-w-[calc(100%-332px)]) intact, single FAQPage JSON-LD, native <a href> (0 next/link) on
//    EN generator pages, canonical & hreflang intact, /ads.txt 301 intact, 0 popunder/Adsterra/AdSense/YMYL.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { load } from "./lib/load-typescript.mjs";

const read = (p) => readFileSync(p, "utf8");
const sitemap = load("src/app/sitemap.ts").default;
const sitemapUrls = new Set(sitemap().map((e) => e.url));
const { POWERS } = load("src/lib/generators/superpower.ts");
const { FOODS, CUISINES } = load("src/lib/generators/foods.ts");
const { PURPOSE_GENERATORS } = load("src/data/purposeGenerators.ts");
const { DE_BATCH1 } = load("src/data/localePages/de.batch1.ts");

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
  "src/app/what-should-i-eat",
  "src/app/random-research-topic-generator",
  "src/app/random-ability-generator",
]) {
  assert.ok(!existsSync(forbidden), `Strict 0 new pages: ${forbidden} must not exist`);
}

// Shared shells: Mediavine + CLS + single FaqSchema guardrails
const genShellSrc = read("src/components/generators/GeneratorPageShell.tsx");
const purposeShellSrc = read("src/components/PurposeGeneratorPage.tsx");
const localeToolSrc = read("src/components/LocaleToolPage.tsx");

for (const [label, src] of [
  ["GeneratorPageShell", genShellSrc],
  ["PurposeGeneratorPage", purposeShellSrc],
]) {
  assert.match(src, /<article\b[^>]*mv-article-body/, `${label} missing mv-article-body`);
  assert.ok(src.includes("<ToolSidebar"), `${label} missing <ToolSidebar>`);
  assert.ok(src.includes("xl:max-w-[calc(100%-332px)]"), `${label} missing PR #419 CLS reservation`);
  assert.ok(src.includes("getMainSemanticClassName"), `${label} missing Mediavine semantic main class`);
  assert.equal((src.match(/<FaqSchema\b/g) || []).length, 1, `${label} must mount exactly one <FaqSchema>`);
}
assert.match(localeToolSrc, /<article\b[^>]*mv-article-body/, "LocaleToolPage missing mv-article-body");
assert.ok(localeToolSrc.includes("getMainSemanticClassName"), "LocaleToolPage missing Mediavine semantic main class");
assert.equal((localeToolSrc.match(/<FaqSchema\b/g) || []).length, 1, "LocaleToolPage must mount exactly one <FaqSchema>");

// 1. /random-superpower-generator
const spSrc = read("src/app/random-superpower-generator/page.tsx");
const spTitle = extractConst(spSrc, "TITLE", { "POWERS.length": POWERS.length });
const spDesc = extractConst(spSrc, "DESCRIPTION", { "POWERS.length": POWERS.length });
assert.equal(POWERS.length, 100, `POWERS expected 100, got ${POWERS.length}`);
assert.ok(spTitle.length >= 50 && spTitle.length <= 58, `/random-superpower-generator title ${spTitle.length}/50-58: ${spTitle}`);
assert.ok(spDesc.length >= 140 && spDesc.length <= 148, `/random-superpower-generator desc ${spDesc.length}/140-148: ${spDesc}`);
assert.ok(spTitle.startsWith("Random Superpower Generator:"), `/random-superpower-generator title prefix: ${spTitle}`);
assert.match(spSrc, /title:\s*\{\s*absolute:\s*TITLE\s*\}/, "/random-superpower-generator must use title.absolute");
for (const h of [String(POWERS.length), "Powers", "Weaknesses", "Free"]) {
  assert.ok(spTitle.includes(h), `/random-superpower-generator title missing "${h}" -> ${spTitle}`);
}
for (const h of ["roll 10 random superpowers", "1 click", `${POWERS.length} abilities`, "power levels & weaknesses", "elemental, mind, cosmic or funny", "free, no login"]) {
  assert.ok(spDesc.toLowerCase().includes(h), `/random-superpower-generator desc missing "${h}" -> ${spDesc}`);
}
assert.ok(spSrc.includes('heading={["Random Superpower Generator:", `${POWERS.length} Powers, Levels & Weaknesses`]}'), "/random-superpower-generator H1 mismatch");
assert.ok(spSrc.includes("Roll 10 random superpowers or abilities in 1 click"), "/random-superpower-generator ATF hook mismatch");
assert.ok(spSrc.includes("Can I roll 10 random superpowers with weaknesses in 1 click with no login?"), "/random-superpower-generator Wave-39 FAQ missing");
assert.ok(spSrc.includes("compactHeroOnMobile"), "/random-superpower-generator compactHeroOnMobile required");
assert.ok(spSrc.includes('updated="2026-12-19"'), "/random-superpower-generator updated must be 2026-12-19");
assert.ok(!spSrc.includes("next/link"), "/random-superpower-generator must use native <a href>");
assert.equal((spSrc.match(/<FaqSchema\b/g) || []).length, 0, "/random-superpower-generator delegates <FaqSchema> to GeneratorPageShell");
assert.ok(spSrc.includes("alternates: { canonical: PATH, languages: hreflangAlternates(PATH) }"), "/random-superpower-generator canonical/hreflang intact");
assert.ok(sitemapUrls.has("https://randomtopics.app/random-superpower-generator"), "/random-superpower-generator missing from sitemap");

// 2. /random-food-generator
const foodSrc = read("src/app/random-food-generator/page.tsx");
const foodTitle = extractConst(foodSrc, "TITLE", { "FOODS.length": FOODS.length });
const foodDesc = extractConst(foodSrc, "DESCRIPTION", {
  "FOODS.length": FOODS.length,
  "Object.keys(CUISINES).length": Object.keys(CUISINES).length,
});
assert.equal(FOODS.length, 391, `FOODS expected 391, got ${FOODS.length}`);
assert.ok(foodTitle.length >= 50 && foodTitle.length <= 58, `/random-food-generator title ${foodTitle.length}/50-58: ${foodTitle}`);
assert.ok(foodDesc.length >= 140 && foodDesc.length <= 148, `/random-food-generator desc ${foodDesc.length}/140-148: ${foodDesc}`);
assert.ok(foodTitle.startsWith("What Should I Eat? Random Food Generator:"), `/random-food-generator title prefix: ${foodTitle}`);
assert.match(foodSrc, /title:\s*\{\s*absolute:\s*TITLE\s*\}/, "/random-food-generator must use title.absolute");
for (const h of ["What Should I Eat?", "Random Food Generator", `${FOODS.length} Free Meals`]) {
  assert.ok(foodTitle.includes(h), `/random-food-generator title missing "${h}" -> ${foodTitle}`);
}
for (const h of ["what should i eat tonight?", "1-click random food generator", "dinner, lunch & meals", `${FOODS.length} dishes`, `${Object.keys(CUISINES).length} cuisines`, "diet filters", "free, no login"]) {
  assert.ok(foodDesc.toLowerCase().includes(h), `/random-food-generator desc missing "${h}" -> ${foodDesc}`);
}
assert.ok(foodSrc.includes('heading={["What Should I Eat? Random Food Generator", `1-Click Dinner & Lunch Picker (${FOODS.length} Dishes)`]}'), "/random-food-generator H1 mismatch");
assert.ok(foodSrc.includes("Can't decide what to eat? Tap Generate"), "/random-food-generator ATF hook mismatch");
assert.ok(foodSrc.includes("How do I decide what I should eat right now when nothing sounds good?"), "/random-food-generator Wave-39 FAQ missing");
assert.ok(foodSrc.includes("compactHeroOnMobile"), "/random-food-generator compactHeroOnMobile intact");
assert.ok(foodSrc.includes('updated="2026-12-19"'), "/random-food-generator updated must be 2026-12-19");
assert.ok(!foodSrc.includes("next/link"), "/random-food-generator must use native <a href>");
assert.equal((foodSrc.match(/<FaqSchema\b/g) || []).length, 0, "/random-food-generator delegates <FaqSchema> to GeneratorPageShell");
assert.ok(foodSrc.includes("alternates: { canonical: PATH, languages: hreflangAlternates(PATH) }"), "/random-food-generator canonical/hreflang intact");
assert.ok(sitemapUrls.has("https://randomtopics.app/random-food-generator"), "/random-food-generator missing from sitemap");

// 3. /random-date-generator
const dateSrc = read("src/app/random-date-generator/page.tsx");
const dateTitle = extractConst(dateSrc, "TITLE");
const dateDesc = extractConst(dateSrc, "DESCRIPTION");
assert.ok(dateTitle.length >= 50 && dateTitle.length <= 58, `/random-date-generator title ${dateTitle.length}/50-58: ${dateTitle}`);
assert.ok(dateDesc.length >= 140 && dateDesc.length <= 148, `/random-date-generator desc ${dateDesc.length}/140-148: ${dateDesc}`);
assert.ok(dateTitle.startsWith("Random Date Generator:"), `/random-date-generator title prefix: ${dateTitle}`);
assert.match(dateSrc, /title:\s*\{\s*absolute:\s*TITLE\s*\}/, "/random-date-generator must use title.absolute");
for (const h of ["Random Date Generator", "1–100 Dates", "Any Range", "No Login"]) {
  assert.ok(dateTitle.includes(h), `/random-date-generator title missing "${h}" -> ${dateTitle}`);
}
for (const h of ["1-click random date generator", "1–100 dates", "in any range", "birthdays", "exclude weekends", "no repeats", "iso/us/eu & csv", "no login"]) {
  assert.ok(dateDesc.toLowerCase().includes(h), `/random-date-generator desc missing "${h}" -> ${dateDesc}`);
}
assert.ok(dateSrc.includes('heading={["Random Date Generator:", "1-Click Picker for Any Range (1–100 Dates)"]}'), "/random-date-generator H1 mismatch");
assert.ok(dateSrc.includes("Pick 1–100 fair random calendar dates between any two dates in 1 click"), "/random-date-generator ATF hook mismatch");
assert.ok(dateSrc.includes("How does this free random date generator pick dates between two years without bias?"), "/random-date-generator Wave-39 FAQ missing");
assert.ok(dateSrc.includes("compactHeroOnMobile"), "/random-date-generator compactHeroOnMobile intact");
assert.ok(dateSrc.includes('updated="2026-12-19"'), "/random-date-generator updated must be 2026-12-19");
assert.ok(!dateSrc.includes("next/link"), "/random-date-generator must use native <a href>");
assert.equal((dateSrc.match(/<FaqSchema\b/g) || []).length, 0, "/random-date-generator delegates <FaqSchema> to GeneratorPageShell");
assert.ok(dateSrc.includes("alternates: { canonical: PATH, languages: hreflangAlternates(PATH) }"), "/random-date-generator canonical/hreflang intact");
assert.ok(sitemapUrls.has("https://randomtopics.app/random-date-generator"), "/random-date-generator missing from sitemap");

// 4. /research-topic-generator
const research = PURPOSE_GENERATORS.research;
const researchPageSrc = read("src/app/research-topic-generator/page.tsx");
assert.equal(research.prompts.length, 96, `research prompts expected 96, got ${research.prompts.length}`);
assert.ok(research.metaTitle.length >= 50 && research.metaTitle.length <= 58, `/research-topic-generator title ${research.metaTitle.length}/50-58: ${research.metaTitle}`);
assert.ok(research.metaDescription.length >= 140 && research.metaDescription.length <= 148, `/research-topic-generator desc ${research.metaDescription.length}/140-148: ${research.metaDescription}`);
assert.ok(research.metaTitle.startsWith("Random Research Topic Generator:"), `/research-topic-generator title prefix: ${research.metaTitle}`);
assert.match(researchPageSrc, /title:\s*\{\s*absolute:\s*config\.metaTitle\s*\}/, "/research-topic-generator must use title.absolute");
for (const h of ["Random Research Topic Generator", "96 Ideas", "by Field", "Free"]) {
  assert.ok(research.metaTitle.includes(h), `/research-topic-generator title missing "${h}" -> ${research.metaTitle}`);
}
for (const h of ["free random research topic generator", "96 research questions", "8 fields", "scope notes", "college & school papers", "1-click, no login"]) {
  assert.ok(research.metaDescription.toLowerCase().includes(h), `/research-topic-generator desc missing "${h}" -> ${research.metaDescription}`);
}
assert.equal(research.title, "Random Research Topic Generator: 96 Ideas by Field", "/research-topic-generator H1 mismatch");
assert.ok(research.subtitle.includes("Roll a random research topic in 1 click") && research.subtitle.includes("no login"), "/research-topic-generator ATF subtitle mismatch");
assert.ok(research.faq.some((f) => f.question === "How does this random research topic generator pick a paper-ready question?"), "/research-topic-generator Wave-39 FAQ missing");
assert.ok(sitemapUrls.has("https://randomtopics.app/research-topic-generator"), "/research-topic-generator missing from sitemap");

// 5. /de/frage-des-tages
const deFdt = DE_BATCH1.find((p) => p.path === "/de/frage-des-tages");
assert.ok(deFdt, "Missing /de/frage-des-tages in DE_BATCH1");
const deTotal = deFdt.groups.reduce((n, g) => n + g.topics.length, 0);
assert.equal(deTotal, 70, `/de/frage-des-tages expected 70 questions, got ${deTotal}`);
const deTitle = deFdt.metaTitle.replaceAll("{n}", String(deTotal));
const deDesc = deFdt.description.replaceAll("{n}", String(deTotal));
const deLead = deFdt.lead.replaceAll("{n}", String(deTotal));
assert.ok(deTitle.length >= 50 && deTitle.length <= 58, `/de/frage-des-tages title ${deTitle.length}/50-58: ${deTitle}`);
assert.ok(deDesc.length >= 140 && deDesc.length <= 148, `/de/frage-des-tages desc ${deDesc.length}/140-148: ${deDesc}`);
assert.ok(deTitle.startsWith("Frage des Tages:"), `/de/frage-des-tages title prefix: ${deTitle}`);
for (const h of ["70 Gratis Fragen", "Lustig", "Nachdenken"]) {
  assert.ok(deTitle.includes(h), `/de/frage-des-tages title missing "${h}" -> ${deTitle}`);
}
for (const h of ["frage des tages sofort per 1 klick", "70 fragen", "lustig", "zum nachdenken", "team & alltag", "schule", "freunde & whatsapp", "gratis & ohne anmeldung"]) {
  assert.ok(deDesc.toLowerCase().includes(h), `/de/frage-des-tages desc missing "${h}" -> ${deDesc}`);
}
assert.equal(deFdt.title, "Frage des Tages: 70 Gratis Fragen (Lustig, Nachdenken & Team)", "/de/frage-des-tages H1 mismatch");
assert.ok(deLead.includes("Sofort per 1 Klick ziehen") && deLead.includes("70 Fragen") && deLead.includes("Gratis & ohne Anmeldung"), "/de/frage-des-tages ATF lead mismatch");
assert.ok(deFdt.faq.length >= 7 && deFdt.faq.some((f) => f.question.includes("Was macht eine gute Frage des Tages")), "/de/frage-des-tages Wave-39 FAQ missing");
assert.ok(sitemapUrls.has("https://randomtopics.app/de/frage-des-tages"), "/de/frage-des-tages missing from sitemap");

// Uniqueness + Mediavine + ads.txt + 0-popunder + 0-YMYL guardrails
const allTitles = [spTitle, foodTitle, dateTitle, research.metaTitle, deTitle];
assert.equal(new Set(allTitles.map((t) => t.toLowerCase())).size, 5, "All 5 Wave-39 titles must be unique");
for (const t of allTitles) {
  assert.ok(!t.includes("| RandomTopics") && !t.includes("| Random Topics"), `Must not append brand suffix: ${t}`);
}

const BANNED_AD = /popunder|window\.open\s*\([^)]*blank|adsterra|adsbygoogle|doubleclick\.net|googlesyndication/i;
const BANNED_YMYL = /\b(medical advice|diagnose|prescription|tax advice|legal advice|investment advice)\b/i;
for (const [label, src] of [
  ["/random-superpower-generator", spSrc],
  ["/random-food-generator", foodSrc],
  ["/random-date-generator", dateSrc],
  ["/research-topic-generator", `${research.metaTitle} ${research.metaDescription} ${research.title} ${research.subtitle} ${research.faq.map((f) => `${f.question} ${f.answer}`).join(" ")}`],
  ["/de/frage-des-tages", `${deTitle} ${deDesc} ${deFdt.title} ${deLead} ${deFdt.faq.map((f) => `${f.question} ${f.answer}`).join(" ")}`],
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
  `PASS Wave-39 (#1871): /random-superpower-generator (${spTitle.length}/${spDesc.length}), /random-food-generator (${foodTitle.length}/${foodDesc.length}), /random-date-generator (${dateTitle.length}/${dateDesc.length}), /research-topic-generator (${research.metaTitle.length}/${research.metaDescription.length}), /de/frage-des-tages (${deTitle.length}/${deDesc.length}) OK`,
);
