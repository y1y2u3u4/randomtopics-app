// 2026-12-17 Item #1688 Mediavine Wave-13 0-new-page CTR rescue regression:
// 1) All 4 high-impression / dual-engine surging pages verified for exact front-loaded
//    EN/DE/FR query intent, tight absolute Title (50-58 chars, no brand suffix),
//    tight Meta Description (140-152 chars, <=148 for object), aligned H1 & concise ATF
//    instant-play hook, and single synchronized visible 5-question FAQ + FAQPage JSON-LD:
//    - /random-object-generator ("random object generator": 72 things, 1-click, no login)
//    - /de/frage-des-tages ("frage des tages": 70 Fragen, per 1 Klick, ohne Anmeldung)
//    - /pictionary-words ("pictionary words": 240 easy-to-hard + 1-click picker, no login)
//    - /fr/tu-preferes ("tu préfères": 40 questions en 1 clic, sans inscription)
// 2) Guardrails: 0 new pages/routes, Mediavine tag + PR #419 CLS reservation intact,
//    canonical & hreflang intact, /ads.txt 301 intact, 0 popunder/Adsterra/AdSense.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { load } from "./lib/load-typescript.mjs";

const read = (p) => readFileSync(p, "utf8");

const { pickerItems } = load("src/data/randomPickers.ts");
const { DE_BATCH1 } = load("src/data/localePages/de.batch1.ts");
const { PICTIONARY_WORDS } = load("src/data/pictionary.ts");
const { FR_WOULD_YOU_RATHER } = load("src/data/frenchTopics.ts");
const sitemap = load("src/app/sitemap.ts").default;
const sitemapUrls = new Set(sitemap().map((e) => e.url));

const pickerSrc = read("src/components/RandomPickerPage.tsx");
const shellSrc = read("src/components/generators/GeneratorPageShell.tsx");
const localeToolSrc = read("src/components/LocaleToolPage.tsx");
const picSrc = read("src/app/pictionary-words/page.tsx");
const frSrc = read("src/app/fr/tu-preferes/page.tsx");

// Shared Mediavine + CLS + single FAQPage guardrails
for (const [label, src] of [
  ["RandomPickerPage", pickerSrc],
  ["GeneratorPageShell", shellSrc],
]) {
  assert.match(src, /<article\b[^>]*mv-article-body/, `${label} missing <article ... mv-article-body>`);
  assert.ok(src.includes("<ToolSidebar"), `${label} missing <ToolSidebar>`);
  assert.ok(src.includes("TOOL_DESKTOP_SHELL_CLASS"), `${label} missing TOOL_DESKTOP_SHELL_CLASS`);
  assert.ok(src.includes("xl:max-w-[calc(100%-332px)]"), `${label} missing PR #419 CLS column reservation`);
  assert.ok(src.includes("getMainSemanticClassName"), `${label} missing Mediavine semantic main class`);
  assert.equal((src.match(/<FaqSchema\b/g) || []).length, 1, `${label} must mount exactly one <FaqSchema>`);
}
assert.match(localeToolSrc, /<article\b[^>]*mv-article-body/, "LocaleToolPage missing <article ... mv-article-body>");
assert.ok(localeToolSrc.includes("getMainSemanticClassName"), "LocaleToolPage missing Mediavine semantic main class");
assert.equal((localeToolSrc.match(/<FaqSchema\b/g) || []).length, 1, "LocaleToolPage must mount exactly one <FaqSchema>");

// 1. /random-object-generator
assert.equal(pickerItems("object").length, 72, "/random-object-generator pool must remain 72");
const objectLine = pickerSrc.split("\n").find((l) => l.includes('slug:"random-object-generator"'));
assert.ok(objectLine, "Missing object entry in RandomPickerPage.tsx");
const objTitle = objectLine.match(/title:"([^"]+)"/)?.[1];
const objDesc = objectLine.match(/description:"([^"]+)"/)?.[1];
const objH1 = objectLine.match(/h1:"([^"]+)"/)?.[1];
const objIntro = objectLine.match(/intro:"([^"]+)"/)?.[1];
assert.ok(objTitle && objTitle.length >= 50 && objTitle.length <= 58, `/random-object-generator title ${objTitle?.length}/50-58: ${objTitle}`);
assert.ok(objDesc && objDesc.length >= 140 && objDesc.length <= 148, `/random-object-generator desc ${objDesc?.length}/140-148: ${objDesc}`);
assert.ok(objTitle.startsWith("Random Object & Random Thing Generator:"), `/random-object-generator title prefix: ${objTitle}`);
assert.ok(!objTitle.includes("| RandomTopics"), "/random-object-generator must not append brand suffix");
for (const h of ["72 Items", "Free"]) {
  assert.ok(objTitle.includes(h), `/random-object-generator title missing "${h}" -> ${objTitle}`);
}
for (const h of ["free random thing & object generator", "1–10", "random things", "72 items", "6 categories", "pictionary", "no repeats", "no login"]) {
  assert.ok(objDesc.toLowerCase().includes(h), `/random-object-generator desc missing "${h}" -> ${objDesc}`);
}
assert.equal(objH1, "Random Object & Random Thing Generator: 1-Click 72 Items");
assert.ok(objIntro && objIntro.includes("gimme a random object or random thing") && objIntro.includes("1 click") && objIntro.toLowerCase().includes("no login"));
const objFaqMatches = objectLine.slice(objectLine.indexOf("faq:[")).match(/\["[^"]+"\s*,\s*"[^"]+"\]/g) || [];
assert.ok(objFaqMatches.length >= 5, `/random-object-generator faq expected >=5, got ${objFaqMatches.length}`);
assert.ok(pickerSrc.includes("alternates:{canonical:path,languages:hreflangAlternates(path)}"), "/random-object-generator canonical/hreflang intact");
assert.ok(sitemapUrls.has("https://randomtopics.app/random-object-generator"), "/random-object-generator missing from sitemap");
console.log(`PASS /random-object-generator: title=${objTitle.length}/58 desc=${objDesc.length}/148 faq=${objFaqMatches.length}`);

// 2. /de/frage-des-tages
const deFdt = DE_BATCH1.find((p) => p.path === "/de/frage-des-tages");
assert.ok(deFdt, "Missing /de/frage-des-tages");
const deTotal = deFdt.groups.reduce((n, g) => n + g.topics.length, 0);
assert.equal(deTotal, 70, `/de/frage-des-tages pool expected 70, got ${deTotal}`);
const deTitle = deFdt.metaTitle.replaceAll("{n}", String(deTotal));
const deDesc = deFdt.description.replaceAll("{n}", String(deTotal));
const deLead = deFdt.lead.replaceAll("{n}", String(deTotal));
assert.ok(deTitle.length >= 50 && deTitle.length <= 58, `/de/frage-des-tages title ${deTitle.length}/50-58: ${deTitle}`);
assert.ok(deDesc.length >= 140 && deDesc.length <= 152, `/de/frage-des-tages desc ${deDesc.length}/140-152: ${deDesc}`);
assert.ok(deTitle.startsWith("Frage des Tages:"), `/de/frage-des-tages title prefix: ${deTitle}`);
for (const h of ["70 Gratis Fragen", "Lustig", "Nachdenken"]) {
  assert.ok(deTitle.includes(h), `/de/frage-des-tages title missing "${h}" -> ${deTitle}`);
}
for (const h of ["frage des tages", "70 fragen", "lustig", "zum nachdenken", "1 klick", "gratis", "ohne anmeldung"]) {
  assert.ok(deDesc.toLowerCase().includes(h), `/de/frage-des-tages desc missing "${h}" -> ${deDesc}`);
}
assert.equal(deFdt.title, "Frage des Tages: 70 Gratis Fragen (Lustig, Nachdenken & Team)");
assert.ok(deLead.toLowerCase().includes("frage des tages") && deLead.includes("70 Fragen") && deLead.toLowerCase().includes("ohne anmeldung"));
assert.ok(deFdt.faq.length >= 5, `/de/frage-des-tages faq expected >=5, got ${deFdt.faq.length}`);
assert.ok(sitemapUrls.has("https://randomtopics.app/de/frage-des-tages"), "/de/frage-des-tages missing from sitemap");
console.log(`PASS /de/frage-des-tages: title=${deTitle.length}/58 desc=${deDesc.length}/152 faq=${deFdt.faq.length}`);

// 3. /pictionary-words
const picCount = PICTIONARY_WORDS.length;
assert.equal(picCount, 240, `/pictionary-words pool expected 240, got ${picCount}`);
const picTitle = picSrc.match(/const TITLE =\s*`([^`]+)`;/)?.[1]?.replace("${TOTAL}", String(picCount));
const picDesc = picSrc.match(/const DESCRIPTION =\s*`([^`]+)`;/)?.[1]?.replace("${TOTAL}", String(picCount));
assert.ok(picTitle && picTitle.length >= 50 && picTitle.length <= 58, `/pictionary-words title ${picTitle?.length}/50-58: ${picTitle}`);
assert.ok(picDesc && picDesc.length >= 140 && picDesc.length <= 152, `/pictionary-words desc ${picDesc?.length}/140-152: ${picDesc}`);
assert.ok(picTitle.startsWith("Pictionary Words:"), `/pictionary-words title prefix: ${picTitle}`);
assert.ok(!picTitle.includes("| RandomTopics"), "/pictionary-words must not append brand suffix");
assert.match(picSrc, /title:\s*\{\s*absolute:\s*TITLE\s*\}/, "/pictionary-words must use title.absolute");
for (const h of ["240", "Easy to Hard", "Picker", "No Login"]) {
  assert.ok(picTitle.includes(h), `/pictionary-words title missing "${h}" -> ${picTitle}`);
}
for (const h of ["240 free pictionary words", "easy, medium & hard", "kids & adults", "1-click picker", "print pdf", "no login"]) {
  assert.ok(picDesc.toLowerCase().includes(h), `/pictionary-words desc missing "${h}" -> ${picDesc}`);
}
assert.ok(picSrc.includes('heading={["Pictionary Words:", `${TOTAL} Easy to Hard + 1-Click Picker`]}'), "/pictionary-words H1 mismatch");
assert.ok(picSrc.includes("compactHeroOnMobile"), "/pictionary-words must enable compactHeroOnMobile");
assert.ok(picSrc.includes('updated="2026-12-17"'), "/pictionary-words updated must be 2026-12-17");
const picFaqCount = (picSrc.slice(picSrc.indexOf("const FAQ ="), picSrc.indexOf("const COMPARE =")).match(/question:/g) || []).length;
assert.equal(picFaqCount, 5, `/pictionary-words faq expected 5, got ${picFaqCount}`);
assert.equal((picSrc.match(/<FaqSchema\b/g) || []).length, 0, "/pictionary-words must rely on GeneratorPageShell FaqSchema (no duplicate)");
assert.ok(picSrc.includes("alternates: { canonical: PATH, languages: hreflangAlternates(PATH) }"), "/pictionary-words canonical/hreflang intact");
assert.ok(sitemapUrls.has("https://randomtopics.app/pictionary-words"), "/pictionary-words missing from sitemap");
console.log(`PASS /pictionary-words: title=${picTitle.length}/58 desc=${picDesc.length}/152 faq=${picFaqCount}`);

// 4. /fr/tu-preferes
const frCount = FR_WOULD_YOU_RATHER.reduce((n, g) => n + g.topics.length, 0);
assert.equal(frCount, 40, `/fr/tu-preferes pool expected 40, got ${frCount}`);
const frTitle = frSrc.match(/const TITLE =\s*`([^`]+)`;/)?.[1]?.replace("${COUNT}", String(frCount));
const frDesc = frSrc.match(/const DESCRIPTION =\s*`([^`]+)`;/)?.[1]?.replace("${COUNT}", String(frCount));
assert.ok(frTitle && frTitle.length >= 50 && frTitle.length <= 58, `/fr/tu-preferes title ${frTitle?.length}/50-58: ${frTitle}`);
assert.ok(frDesc && frDesc.length >= 140 && frDesc.length <= 152, `/fr/tu-preferes desc ${frDesc?.length}/140-152: ${frDesc}`);
assert.ok(frTitle.startsWith("Tu Préfères :"), `/fr/tu-preferes title prefix: ${frTitle}`);
assert.ok(!frTitle.includes("| RandomTopics"), "/fr/tu-preferes must not append brand suffix");
assert.match(frSrc, /title:\s*\{\s*absolute:\s*TITLE\s*\}/, "/fr/tu-preferes must use title.absolute");
for (const h of ["40 Questions", "Drôles", "Amis & Couple", "Gratuit"]) {
  assert.ok(frTitle.includes(h), `/fr/tu-preferes title missing "${h}" -> ${frTitle}`);
}
for (const h of ["« tu préfères »", "40 questions", "drôles", "entre amis", "en couple", "1 clic", "sans répétition", "ni inscription"]) {
  assert.ok(frDesc.toLowerCase().includes(h), `/fr/tu-preferes desc missing "${h}" -> ${frDesc}`);
}
assert.ok(frSrc.includes("title={`Tu préfères ? ${COUNT} questions drôles, amis & couple`}"), "/fr/tu-preferes H1 mismatch");
assert.ok(frSrc.includes('locale: "fr_FR"'), "/fr/tu-preferes must declare fr_FR openGraph locale");
const frFaqCount = (frSrc.slice(frSrc.indexOf("faq={[")).match(/question:/g) || []).length;
assert.ok(frFaqCount >= 5, `/fr/tu-preferes faq expected >=5, got ${frFaqCount}`);
assert.equal((frSrc.match(/<FaqSchema\b/g) || []).length, 0, "/fr/tu-preferes must rely on LocaleToolPage FaqSchema (no duplicate)");
assert.ok(frSrc.includes('alternates: { canonical: path, languages: hreflangAlternates("/would-you-rather") }'), "/fr/tu-preferes canonical/hreflang intact");
assert.ok(sitemapUrls.has("https://randomtopics.app/fr/tu-preferes"), "/fr/tu-preferes missing from sitemap");
console.log(`PASS /fr/tu-preferes: title=${frTitle.length}/58 desc=${frDesc.length}/152 faq=${frFaqCount}`);

// Mediavine + ads.txt + 0-popunder guardrails
const BANNED = /popunder|window\.open\s*\([^)]*blank|adsterra|adsbygoogle|doubleclick\.net|googlesyndication/i;
for (const [label, src] of [
  ["RandomPickerPage", pickerSrc],
  ["/pictionary-words", picSrc],
  ["/fr/tu-preferes", frSrc],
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

console.log("PASS Item #1688 Wave-13 4-page 0-new-page CTR rescue & Mediavine guardrails verified");
