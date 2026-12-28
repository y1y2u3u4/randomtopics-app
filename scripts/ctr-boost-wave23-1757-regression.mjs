// 2026-12-18 Item #1757 Mediavine Wave-23 0-new-page Bing-diff & Dual-Engine CTR rescue regression:
// 1) All 4 Bing-exclusive surging / dual-engine rising existing pages verified for exact front-loaded
//    search intent Title (50-58 chars, <=60, no brand suffix), tight Meta Description (140-148 chars, <=155),
//    aligned H1 & above-the-fold subtitle, synchronized visible FAQ + single FAQPage JSON-LD,
//    fresh 2026-12-18 / Dezember 2026 date, real uninflated counts, and same-language cross-links:
//    - /random-food-generator (Bing exclusive: "what should i eat" 102 impr pos 3 + "random food generator" 43 impr pos 4; 391 dishes / 20 cuisines)
//    - /random-date-generator (Bing exclusive: "random date generator" 118 impr NEW; 1-100 dates, any range, ISO/US/EU & CSV)
//    - /random-number-generator (Bing exclusive "1 or 2" 285 impr pos 5 + "number generator 1-100" 49 impr pos 6 + dual-engine surge)
//    - /de/frage-des-tages (GSC 333 impr 30 clicks + Bing 29 impr dual-engine surge "frage des tages"; 70 DE questions in 5 categories)
// 2) Guardrails: strict 0 new pages, Mediavine tag + PR #419 CLS reservation
//    (xl:max-w-[calc(100%-332px)]) intact, native <a href> on EN generator pages,
//    canonical & hreflang intact, /ads.txt 301 intact, 0 popunder/Adsterra/AdSense, 0 YMYL content.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { load } from "./lib/load-typescript.mjs";

const read = (p) => readFileSync(p, "utf8");

const { FOODS, CUISINES } = load("src/lib/generators/foods.ts");
const { DE_BATCH1 } = load("src/data/localePages/de.batch1.ts");
const { DE_SIBLINGS, deCopy } = load("src/data/dePageCopy.ts");
const sitemap = load("src/app/sitemap.ts").default;
const sitemapUrls = new Set(sitemap().map((e) => e.url));

assert.equal(FOODS.length, 391, `FOODS expected 391, got ${FOODS.length}`);
assert.equal(Object.keys(CUISINES).length, 20, `CUISINES expected 20, got ${Object.keys(CUISINES).length}`);

// Strict 0 new URLs check
for (const forbidden of ["src/app/what-should-i-eat", "src/app/what-to-eat"]) {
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

// Shared GeneratorPageShell & LocaleToolPage Mediavine + CLS + single FAQPage guardrails
const shellSrc = read("src/components/generators/GeneratorPageShell.tsx");
assert.match(shellSrc, /<article\b[^>]*mv-article-body/, "GeneratorPageShell missing <article ... mv-article-body>");
assert.ok(shellSrc.includes("<ToolSidebar"), "GeneratorPageShell missing <ToolSidebar>");
assert.ok(shellSrc.includes("TOOL_DESKTOP_SHELL_CLASS"), "GeneratorPageShell missing TOOL_DESKTOP_SHELL_CLASS");
assert.ok(shellSrc.includes("xl:max-w-[calc(100%-332px)]"), "GeneratorPageShell missing PR #419 CLS reservation");
assert.ok(shellSrc.includes("getMainSemanticClassName"), "GeneratorPageShell missing Mediavine semantic main class");
assert.equal((shellSrc.match(/<FaqSchema\b/g) || []).length, 1, "GeneratorPageShell must mount exactly one <FaqSchema>");

const localeToolSrc = read("src/components/LocaleToolPage.tsx");
assert.match(localeToolSrc, /<article\b[^>]*mv-article-body/, "LocaleToolPage missing <article ... mv-article-body>");
assert.ok(localeToolSrc.includes("getMainSemanticClassName"), "LocaleToolPage missing Mediavine semantic main class");
assert.equal((localeToolSrc.match(/<FaqSchema\b/g) || []).length, 1, "LocaleToolPage must mount exactly one <FaqSchema>");

const foodSrc = read("src/app/random-food-generator/page.tsx");
const dateSrc = read("src/app/random-date-generator/page.tsx");
const numSrc = read("src/app/random-number-generator/page.tsx");

// 1. /random-food-generator
const foodTitle = extractConst(foodSrc, "TITLE", { "FOODS.length": FOODS.length });
const foodDesc = extractConst(foodSrc, "DESCRIPTION", {
  "FOODS.length": FOODS.length,
  "Object.keys(CUISINES).length": Object.keys(CUISINES).length,
});
assert.ok(foodTitle.length >= 50 && foodTitle.length <= 58, `/random-food-generator title ${foodTitle.length}/50-58: ${foodTitle}`);
assert.ok(foodDesc.length >= 140 && foodDesc.length <= 148, `/random-food-generator desc ${foodDesc.length}/140-148: ${foodDesc}`);
assert.ok(foodTitle.startsWith("What Should I Eat? Random Food Generator"), `/random-food-generator title prefix: ${foodTitle}`);
assert.ok(!foodTitle.includes("| RandomTopics"), "/random-food-generator must not append brand suffix");
assert.match(foodSrc, /title:\s*\{\s*absolute:\s*TITLE\s*\}/, "/random-food-generator must use title.absolute");
for (const h of ["What Should I Eat?", "Random Food Generator", `${FOODS.length} Dinner Ideas`]) {
  assert.ok(foodTitle.includes(h), `/random-food-generator title missing "${h}" -> ${foodTitle}`);
}
for (const h of ["what should i eat tonight?", "1-click random food generator", "dinner, lunch & meals", "391 dishes", "20 cuisines", "diet filters", "free, no login"]) {
  assert.ok(foodDesc.toLowerCase().includes(h), `/random-food-generator desc missing "${h}" -> ${foodDesc}`);
}
assert.ok(foodSrc.includes('heading={["What Should I Eat? Random Food Generator", `1-Click Dinner & Lunch Picker (${FOODS.length} Dishes)`]}'), "/random-food-generator H1 aligned");
assert.ok(foodSrc.includes("compactHeroOnMobile"), "/random-food-generator compactHeroOnMobile intact");
assert.ok(foodSrc.includes("inShort="), "/random-food-generator inShort direct answer present");
assert.ok(foodSrc.includes("Can I get instant dinner and meal ideas with vegetarian, vegan or gluten-free filters?"), "/random-food-generator Wave-23 FAQ present");
assert.ok(foodSrc.includes('updated="2026-12-28"'), "/random-food-generator updated date fresh");
assert.ok(!foodSrc.includes("next/link"), "/random-food-generator must use native <a href> for Mediavine full-document loads");
assert.equal((foodSrc.match(/<FaqSchema\b/g) || []).length, 0, "/random-food-generator delegates single <FaqSchema> to GeneratorPageShell");
for (const href of ["/food-wheel", "/decision-maker", "/yes-or-no-wheel", "/spin-the-wheel", "/date-ideas-generator", "/this-or-that", "/would-you-rather", "/categories/food-travel"]) {
  assert.ok(foodSrc.includes(`href: "${href}"`), `/random-food-generator missing related link ${href}`);
}
assert.ok(foodSrc.includes("alternates: { canonical: PATH, languages: hreflangAlternates(PATH) }"), "/random-food-generator canonical/hreflang intact");
assert.ok(sitemapUrls.has("https://randomtopics.app/random-food-generator"), "/random-food-generator missing from sitemap");
console.log(`PASS /random-food-generator: title=${foodTitle.length}/58 desc=${foodDesc.length}/148 dishes=${FOODS.length}`);

// 2. /random-date-generator
const dateTitle = extractConst(dateSrc, "TITLE");
const dateDesc = extractConst(dateSrc, "DESCRIPTION");
assert.ok(dateTitle.length >= 50 && dateTitle.length <= 58, `/random-date-generator title ${dateTitle.length}/50-58: ${dateTitle}`);
assert.ok(dateDesc.length >= 140 && dateDesc.length <= 148, `/random-date-generator desc ${dateDesc.length}/140-148: ${dateDesc}`);
assert.ok(dateTitle.startsWith("Random Date Generator:"), `/random-date-generator title prefix: ${dateTitle}`);
assert.ok(!dateTitle.includes("| RandomTopics"), "/random-date-generator must not append brand suffix");
assert.match(dateSrc, /title:\s*\{\s*absolute:\s*TITLE\s*\}/, "/random-date-generator must use title.absolute");
for (const h of ["Random Date Generator", "1–100 Dates", "Any Range", "No Login"]) {
  assert.ok(dateTitle.includes(h), `/random-date-generator title missing "${h}" -> ${dateTitle}`);
}
for (const h of ["1-click random date generator", "1–100 dates", "in any range", "birthdays", "exclude weekends", "no repeats", "iso/us/eu & csv", "no login"]) {
  assert.ok(dateDesc.toLowerCase().includes(h), `/random-date-generator desc missing "${h}" -> ${dateDesc}`);
}
assert.ok(dateSrc.includes('heading={["Random Date Generator:", "1-Click Picker for Any Range (1–100 Dates)"]}'), "/random-date-generator H1 aligned");
assert.ok(dateSrc.includes("compactHeroOnMobile"), "/random-date-generator compactHeroOnMobile intact");
assert.ok(dateSrc.includes("inShort="), "/random-date-generator inShort direct answer present");
assert.ok(dateSrc.includes("Can I generate a random birthday or random date between two dates in 1 click?"), "/random-date-generator Wave-23 FAQ present");
assert.ok(dateSrc.includes('updated="2026-12-19"'), "/random-date-generator updated date fresh");
assert.ok(!dateSrc.includes("next/link"), "/random-date-generator must use native <a href> for Mediavine full-document loads");
assert.equal((dateSrc.match(/<FaqSchema\b/g) || []).length, 0, "/random-date-generator delegates single <FaqSchema> to GeneratorPageShell");
for (const href of ["/random-country-generator", "/decision-maker", "/wheel-of-names", "/question-of-the-day", "/scattergories-list-generator", "/date-calculator", "/date-ideas-generator", "/random-number-generator", "/number-randomizer"]) {
  assert.ok(dateSrc.includes(`href: "${href}"`), `/random-date-generator missing related link ${href}`);
}
assert.ok(dateSrc.includes("alternates: { canonical: PATH, languages: hreflangAlternates(PATH) }"), "/random-date-generator canonical/hreflang intact");
assert.ok(sitemapUrls.has("https://randomtopics.app/random-date-generator"), "/random-date-generator missing from sitemap");
console.log(`PASS /random-date-generator: title=${dateTitle.length}/58 desc=${dateDesc.length}/148`);

// 3. /random-number-generator
const numTitle = extractConst(numSrc, "TITLE");
const numDesc = extractConst(numSrc, "DESCRIPTION");
assert.ok(numTitle.length >= 50 && numTitle.length <= 58, `/random-number-generator title ${numTitle.length}/50-58: ${numTitle}`);
assert.ok(numDesc.length >= 140 && numDesc.length <= 148, `/random-number-generator desc ${numDesc.length}/140-148: ${numDesc}`);
assert.equal(numTitle, "Random Number Generator 1-100: Free Instant (No Signup)", `/random-number-generator exact title: ${numTitle}`);
assert.ok(!numTitle.includes("| RandomTopics"), "/random-number-generator must not append brand suffix");
assert.match(numSrc, /title:\s*\{\s*absolute:\s*TITLE\s*\}/, "/random-number-generator must use title.absolute");
for (const h of ["free online", "number generator 1-100", "1 or 2", "custom range", "no repeats", "1–1,000", "sort & csv", "no signup"]) {
  assert.ok(numDesc.toLowerCase().includes(h), `/random-number-generator desc missing "${h}" -> ${numDesc}`);
}
assert.ok(numSrc.includes('heading={["Random Number Generator 1-100:", "Free Online Instant Picker"]}'), "/random-number-generator H1 aligned");
assert.ok(numSrc.includes("compactHeroOnMobile"), "/random-number-generator compactHeroOnMobile intact");
assert.ok(numSrc.includes("inShort="), "/random-number-generator inShort direct answer present");
assert.ok(numSrc.includes("How do I generate a random number 1 or 2 (50/50)?"), "/random-number-generator Wave-23 1-or-2 FAQ present");
assert.ok(numSrc.includes('updated="2026-12-22"'), "/random-number-generator updated date fresh");
assert.ok(!numSrc.includes("next/link"), "/random-number-generator must use native <a href> for Mediavine full-document loads");
assert.equal((numSrc.match(/<FaqSchema\b/g) || []).length, 0, "/random-number-generator delegates single <FaqSchema> to GeneratorPageShell");
for (const href of ["/1-or-2", "/number-randomizer", "/coin-flip", "/random-date-generator", "/percentage-calculator", "/spin-the-wheel", "/dice-roller", "/flip-a-coin", "/random-letter-generator", "/wheel-of-names"]) {
  assert.ok(numSrc.includes(`href: "${href}"`), `/random-number-generator missing related link ${href}`);
}
assert.ok(numSrc.includes("alternates: { canonical: PATH, languages: hreflangAlternates(PATH) }"), "/random-number-generator canonical/hreflang intact");
assert.ok(sitemapUrls.has("https://randomtopics.app/random-number-generator"), "/random-number-generator missing from sitemap");
console.log(`PASS /random-number-generator: title=${numTitle.length}/58 desc=${numDesc.length}/148`);

// 4. /de/frage-des-tages
const deFdt = DE_BATCH1.find((p) => p.path === "/de/frage-des-tages");
assert.ok(deFdt, "Missing /de/frage-des-tages in DE_BATCH1");
const deTotal = deFdt.groups.reduce((n, g) => n + g.topics.length, 0);
assert.equal(deTotal, 70, `/de/frage-des-tages pool expected 70, got ${deTotal}`);
assert.equal(deFdt.groups.length, 5, `/de/frage-des-tages groups expected 5, got ${deFdt.groups.length}`);
const deTitle = deFdt.metaTitle.replaceAll("{n}", String(deTotal));
const deDesc = deFdt.description.replaceAll("{n}", String(deTotal));
const deLead = deFdt.lead.replaceAll("{n}", String(deTotal));
assert.ok(deTitle.length >= 50 && deTitle.length <= 58, `/de/frage-des-tages title ${deTitle.length}/50-58: ${deTitle}`);
assert.ok(deDesc.length >= 140 && deDesc.length <= 148, `/de/frage-des-tages desc ${deDesc.length}/140-148: ${deDesc}`);
assert.ok(deTitle.startsWith("Frage des Tages:"), `/de/frage-des-tages title prefix: ${deTitle}`);
assert.ok(!deTitle.includes("| RandomTopics"), "/de/frage-des-tages must not append brand suffix");
for (const h of ["70 Gratis Fragen", "Lustig", "Nachdenken"]) {
  assert.ok(deTitle.includes(h), `/de/frage-des-tages title missing "${h}" -> ${deTitle}`);
}
for (const h of ["frage des tages", "1 klick", "70 fragen", "lustig", "zum nachdenken", "team", "freunde", "schule", "whatsapp", "gratis", "ohne anmeldung"]) {
  assert.ok(deDesc.toLowerCase().includes(h), `/de/frage-des-tages desc missing "${h}" -> ${deDesc}`);
}
assert.equal(deFdt.title, "Frage des Tages: 70 Gratis Fragen (Lustig, Nachdenken & Team)");
assert.ok(deLead.includes("Frage des Tages") && deLead.includes("70 Fragen") && deLead.includes("5 Kategorien"));
assert.ok(deFdt.faq.length >= 6, `/de/frage-des-tages expected >=6 FAQs, got ${deFdt.faq.length}`);
assert.ok(
  deFdt.faq.some((f) => f.question.includes("Wie finde ich jeden Tag eine neue Frage des Tages")),
  "/de/frage-des-tages Wave-23 FAQ missing",
);
assert.ok(deCopy("Question of the Day", "Frage des Tages ziehen").meta.includes("Dezember 2026"), "dePageCopy meta date must be Dezember 2026");
assert.ok(DE_SIBLINGS.some((s) => s.href === "/de/gespraechsthemen"), "DE_SIBLINGS should include /de/gespraechsthemen");
assert.ok(sitemapUrls.has("https://randomtopics.app/de/frage-des-tages"), "/de/frage-des-tages missing from sitemap");
console.log(`PASS /de/frage-des-tages: title=${deTitle.length}/58 desc=${deDesc.length}/148 faq=${deFdt.faq.length}`);

// Uniqueness + Mediavine + ads.txt + 0-popunder + 0-YMYL guardrails
const titles = [foodTitle, dateTitle, numTitle, deTitle];
assert.equal(new Set(titles.map((t) => t.toLowerCase())).size, 4, "All 4 Wave-23 titles must be unique");

const BANNED_AD = /popunder|window\.open\s*\([^)]*blank|adsterra|adsbygoogle|doubleclick\.net|googlesyndication/i;
const BANNED_YMYL = /\b(medical advice|diagnose|prescription|tax advice|legal advice|investment advice)\b/i;
for (const [label, src] of [
  ["/random-food-generator", foodSrc],
  ["/random-date-generator", dateSrc],
  ["/random-number-generator", numSrc],
  ["/de/frage-des-tages", `${deTitle} ${deDesc} ${deFdt.title} ${deLead} ${deFdt.faq.map((f) => `${f.question} ${f.answer}`).join(" ")}`],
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

console.log("PASS Item #1757 Wave-23 4-page 0-new-page CTR rescue & Mediavine/CLS/YMYL guardrails verified");
