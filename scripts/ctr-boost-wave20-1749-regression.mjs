// 2026-12-18 Item #1749 Mediavine Wave-20 0-new-page CTR rescue regression:
// 1) All 4 GSC x Bing dual-engine surging pages (~6,400 surging impressions, 0 overlap with Wave-17/18/19)
//    verified for exact front-loaded search intent Title (50-58 chars, <=60, no brand suffix),
//    tight Meta Description (140-148 chars, <=155), aligned H1 & above-the-fold direct-action copy,
//    synchronized visible FAQ + single FAQPage JSON-LD, fresh 2026-12-18 date, and relevant tool cross-links:
//    - /mixtape-for-you ("mixtape-for-you. replit. app", 2,266 imp, pos 6.0-8.6; honest independent web app framing)
//    - /question-of-the-day/christmas ("question of the day christmas edition" 1,111 + "christmas question of the day" 1,002 + Bing 604)
//    - /random-object-generator ("random object generator" 807 + "random thing generator" 526, pos 7.6-9.1)
//    - /random-person-generator ("random person" 1,071, pos 7.3)
// 2) Guardrails: strict 0 new pages, Mediavine tag + PR #419 CLS reservation
//    (xl:max-w-[calc(100%-332px)]) intact, canonical & hreflang intact,
//    /ads.txt 301 intact, 0 popunder/Adsterra/AdSense, 0 YMYL content.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { load } from "./lib/load-typescript.mjs";

const read = (p) => readFileSync(p, "utf8");

const { STYLES, MAX_TRACKS } = load("src/lib/generators/mixtape.ts");
const { CHRISTMAS_QOTD_CONFIG } = load("src/data/seasonalQotd.ts");
const { pickerItems } = load("src/data/randomPickers.ts");
const { JOBS } = load("src/lib/generators/randomPerson.ts");
const sitemap = load("src/app/sitemap.ts").default;
const sitemapUrls = new Set(sitemap().map((e) => e.url));

assert.equal(STYLES.length, 6, `STYLES expected 6, got ${STYLES.length}`);
assert.equal(MAX_TRACKS, 12, `MAX_TRACKS expected 12, got ${MAX_TRACKS}`);
assert.equal(CHRISTMAS_QOTD_CONFIG.items.length, 40, `CHRISTMAS_QOTD_CONFIG expected 40, got ${CHRISTMAS_QOTD_CONFIG.items.length}`);
assert.equal(pickerItems("object").length, 72, `object pool expected 72, got ${pickerItems("object").length}`);
assert.equal(JOBS.length, 82, `JOBS expected 82, got ${JOBS.length}`);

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
  ["PremiumCollectionPage", "src/components/PremiumCollectionPage.tsx"],
  ["RandomPickerPage", "src/components/RandomPickerPage.tsx"],
]) {
  const s = read(file);
  assert.match(s, /<article\b[^>]*mv-article-body/, `${label} missing <article ... mv-article-body>`);
  assert.ok(s.includes("<ToolSidebar"), `${label} missing <ToolSidebar>`);
  assert.ok(s.includes("TOOL_DESKTOP_SHELL_CLASS"), `${label} missing TOOL_DESKTOP_SHELL_CLASS`);
  assert.ok(s.includes("xl:max-w-[calc(100%-332px)]"), `${label} missing PR #419 CLS reservation`);
  assert.ok(s.includes("getMainSemanticClassName"), `${label} missing Mediavine semantic main class`);
  assert.equal((s.match(/<FaqSchema\b/g) || []).length, 1, `${label} must mount exactly one <FaqSchema>`);
}

const mixtapeSrc = read("src/app/mixtape-for-you/page.tsx");
const xmasPageSrc = read("src/app/question-of-the-day/christmas/page.tsx");
const pickerSrc = read("src/components/RandomPickerPage.tsx");
const personSrc = read("src/app/random-person-generator/page.tsx");

// 1. /mixtape-for-you
const mixtapeTitle = extractConst(mixtapeSrc, "TITLE");
const mixtapeDesc = extractConst(mixtapeSrc, "DESCRIPTION");
assert.ok(mixtapeTitle.length >= 50 && mixtapeTitle.length <= 58, `/mixtape-for-you title ${mixtapeTitle.length}/50-58: ${mixtapeTitle}`);
assert.ok(mixtapeDesc.length >= 140 && mixtapeDesc.length <= 148, `/mixtape-for-you desc ${mixtapeDesc.length}/140-148: ${mixtapeDesc}`);
assert.ok(mixtapeTitle.startsWith("Mixtape for You:"), `/mixtape-for-you title prefix: ${mixtapeTitle}`);
assert.ok(!/replit/i.test(mixtapeTitle), `/mixtape-for-you must not put competitor brand in title: ${mixtapeTitle}`);
for (const h of ["Make a Cassette", "Web App", "Free", "No Login"]) {
  assert.ok(mixtapeTitle.includes(h), `/mixtape-for-you title missing "${h}" -> ${mixtapeTitle}`);
}
for (const h of ["make a mixtape for you", "6 cassette styles", "6–12 spotify/youtube songs", "share link", "png", "free, no login", "unofficial"]) {
  assert.ok(mixtapeDesc.toLowerCase().includes(h), `/mixtape-for-you desc missing "${h}" -> ${mixtapeDesc}`);
}
assert.ok(mixtapeSrc.includes('heading={["Mixtape for You:", "Free Online Cassette Maker & Web App"]}'), "/mixtape-for-you H1 aligned");
assert.ok(mixtapeSrc.includes("compactHeroOnMobile"), "/mixtape-for-you compactHeroOnMobile intact");
assert.ok(mixtapeSrc.includes('updated="2026-12-19"'), "/mixtape-for-you updated date fresh");
assert.ok(mixtapeSrc.includes('question: "Is this the viral Mixtape for You web app (like the Replit site)?"'), "/mixtape-for-you Wave-20 honest web-app FAQ present");
assert.ok(mixtapeSrc.includes('href: "/friends-wrapped"'), "/mixtape-for-you cross-links /friends-wrapped");
assert.equal((mixtapeSrc.match(/<FaqSchema\b/g) || []).length, 0, "/mixtape-for-you delegates single <FaqSchema> to GeneratorPageShell");
assert.ok(mixtapeSrc.includes("alternates: { canonical: PATH, languages: hreflangAlternates(PATH) }"), "/mixtape-for-you canonical/hreflang intact");
assert.ok(sitemapUrls.has("https://randomtopics.app/mixtape-for-you"), "/mixtape-for-you missing from sitemap");
console.log(`PASS /mixtape-for-you: title=${mixtapeTitle.length}/58 desc=${mixtapeDesc.length}/148`);

// 2. /question-of-the-day/christmas
const xmasTitle = CHRISTMAS_QOTD_CONFIG.metaTitle;
const xmasDesc = CHRISTMAS_QOTD_CONFIG.metaDescription;
assert.ok(xmasTitle.length >= 50 && xmasTitle.length <= 58, `/question-of-the-day/christmas title ${xmasTitle.length}/50-58: ${xmasTitle}`);
assert.ok(xmasDesc.length >= 140 && xmasDesc.length <= 148, `/question-of-the-day/christmas desc ${xmasDesc.length}/140-148: ${xmasDesc}`);
assert.ok(xmasTitle.startsWith("Question of the Day Christmas Edition"), `/question-of-the-day/christmas title prefix: ${xmasTitle}`);
for (const h of ["Christmas Edition", "2026", "Free Printable"]) {
  assert.ok(xmasTitle.includes(h), `/question-of-the-day/christmas title missing "${h}" -> ${xmasTitle}`);
}
for (const h of ["2026", "christmas question of the day", "christmas edition", "40 free printable prompts", "classroom", "parties", "work", "5-day planner", "no login"]) {
  assert.ok(xmasDesc.toLowerCase().includes(h), `/question-of-the-day/christmas desc missing "${h}" -> ${xmasDesc}`);
}
assert.equal(CHRISTMAS_QOTD_CONFIG.title, "Question of the Day Christmas Edition: 40 Free Printable (2026)");
assert.equal(CHRISTMAS_QOTD_CONFIG.updated, "2026-12-19");
assert.equal(CHRISTMAS_QOTD_CONFIG.faqSchema, true);
assert.ok(CHRISTMAS_QOTD_CONFIG.faq.length >= 12, `/question-of-the-day/christmas expected >=12 FAQs, got ${CHRISTMAS_QOTD_CONFIG.faq.length}`);
assert.ok(
  CHRISTMAS_QOTD_CONFIG.faq.some((f) => f.question.includes("What are the best Question of the Day: Christmas Edition prompts")),
  "/question-of-the-day/christmas Wave-20 FAQ present",
);
assert.equal(CHRISTMAS_QOTD_CONFIG.relatedLinks[0].href, "/charades/christmas", "xmas QOTD top relatedLink #1 -> /charades/christmas");
assert.equal(CHRISTMAS_QOTD_CONFIG.relatedLinks[1].href, "/christmas-name-generator", "xmas QOTD top relatedLink #2 -> /christmas-name-generator");
assert.equal((xmasPageSrc.match(/<FaqSchema\b/g) || []).length, 0, "/question-of-the-day/christmas delegates single <FaqSchema> to PremiumCollectionPage");
assert.ok(xmasPageSrc.includes("alternates: { canonical: config.path }"), "/question-of-the-day/christmas canonical intact");
assert.ok(sitemapUrls.has("https://randomtopics.app/question-of-the-day/christmas"), "/question-of-the-day/christmas missing from sitemap");
console.log(`PASS /question-of-the-day/christmas: title=${xmasTitle.length}/58 desc=${xmasDesc.length}/148 faq=${CHRISTMAS_QOTD_CONFIG.faq.length}`);

// 3. /random-object-generator
const objectLine = pickerSrc.split("\n").find((l) => l.includes('slug:"random-object-generator"'));
assert.ok(objectLine, "Missing object entry in RandomPickerPage.tsx");
const objTitle = objectLine.match(/title:"([^"]+)"/)?.[1];
const objDesc = objectLine.match(/description:"([^"]+)"/)?.[1];
const objH1 = objectLine.match(/h1:"([^"]+)"/)?.[1];
const objIntro = objectLine.match(/intro:"([^"]+)"/)?.[1];
assert.ok(objTitle && objTitle.length >= 50 && objTitle.length <= 58, `/random-object-generator title ${objTitle?.length}/50-58: ${objTitle}`);
assert.ok(objDesc && objDesc.length >= 140 && objDesc.length <= 148, `/random-object-generator desc ${objDesc?.length}/140-148: ${objDesc}`);
assert.ok(objTitle.startsWith("Random Object Generator:"), `/random-object-generator title prefix: ${objTitle}`);
for (const h of ["72 Random Things", "Free, No Login"]) {
  assert.ok(objTitle.includes(h), `/random-object-generator title missing "${h}" -> ${objTitle}`);
}
for (const h of ["free random object & random thing generator", "1–10", "72 things", "6 categories", "drawing", "pictionary", "no repeats", "1-click copy", "no login"]) {
  assert.ok(objDesc.toLowerCase().includes(h), `/random-object-generator desc missing "${h}" -> ${objDesc}`);
}
assert.equal(objH1, "Random Object Generator: 72 Free Random Things");
assert.ok(objIntro && objIntro.includes("Gimme a random object or random thing") && objIntro.includes("72 everyday") && objIntro.toLowerCase().includes("no login"));
const objFaqMatches = objectLine.slice(objectLine.indexOf("faq:[")).match(/\["[^"]+"\s*,\s*"[^"]+"\]/g) || [];
assert.ok(objFaqMatches.length >= 6, `/random-object-generator faq expected >=6, got ${objFaqMatches.length}`);
assert.ok(objectLine.includes("Can I use this as a free random thing generator with no repeats?"), "/random-object-generator Wave-20 random-thing FAQ present");
assert.ok(pickerSrc.includes('{ href: "/random-person-generator", name: "Random Person Generator" }'), "/random-object-generator cross-links /random-person-generator");
assert.ok(pickerSrc.includes("alternates:{canonical:path,languages:hreflangAlternates(path)}"), "/random-object-generator canonical/hreflang intact");
assert.ok(sitemapUrls.has("https://randomtopics.app/random-object-generator"), "/random-object-generator missing from sitemap");
console.log(`PASS /random-object-generator: title=${objTitle.length}/58 desc=${objDesc.length}/148 faq=${objFaqMatches.length}`);

// 4. /random-person-generator
const personTitle = extractConst(personSrc, "TITLE", { "JOBS.length": JOBS.length });
const personDesc = extractConst(personSrc, "DESCRIPTION", { "JOBS.length": JOBS.length });
assert.ok(personTitle.length >= 50 && personTitle.length <= 58, `/random-person-generator title ${personTitle.length}/50-58: ${personTitle}`);
assert.ok(personDesc.length >= 140 && personDesc.length <= 148, `/random-person-generator desc ${personDesc.length}/140-148: ${personDesc}`);
assert.ok(personTitle.startsWith("Random Person Generator:"), `/random-person-generator title prefix: ${personTitle}`);
for (const h of ["1–20 Profiles", `${JOBS.length} Jobs`, "Free"]) {
  assert.ok(personTitle.includes(h), `/random-person-generator title missing "${h}" -> ${personTitle}`);
}
for (const h of ["generate a random person", "1–20 profiles", `${JOBS.length} jobs`, "look, trait, goal & secret", "filter genre, age & gender", "1-click copy", "no login"]) {
  assert.ok(personDesc.toLowerCase().includes(h), `/random-person-generator desc missing "${h}" -> ${personDesc}`);
}
assert.ok(personSrc.includes('heading={["Random Person Generator:", `1–20 Profiles, Name, Look & ${JOBS.length} Jobs`]}'), "/random-person-generator H1 aligned");
assert.ok(personSrc.includes("compactHeroOnMobile"), "/random-person-generator compactHeroOnMobile intact");
assert.ok(personSrc.includes('updated="2026-12-19"'), "/random-person-generator updated date fresh");
assert.ok(personSrc.includes("How do I generate a random person instantly with a full profile?"), "/random-person-generator Wave-20 FAQ present");
assert.ok(personSrc.includes('{ href: "/random-object-generator", label: "Random object generator" }'), "/random-person-generator cross-links /random-object-generator");
assert.equal((personSrc.match(/<FaqSchema\b/g) || []).length, 0, "/random-person-generator delegates single <FaqSchema> to GeneratorPageShell");
assert.ok(personSrc.includes("alternates: { canonical: PATH, languages: hreflangAlternates(PATH) }"), "/random-person-generator canonical/hreflang intact");
assert.ok(sitemapUrls.has("https://randomtopics.app/random-person-generator"), "/random-person-generator missing from sitemap");
console.log(`PASS /random-person-generator: title=${personTitle.length}/58 desc=${personDesc.length}/148`);

// Uniqueness + Mediavine + ads.txt + 0-popunder guardrails
const titles = [mixtapeTitle, xmasTitle, objTitle, personTitle];
assert.equal(new Set(titles.map((t) => t.toLowerCase())).size, 4, "All 4 Wave-20 titles must be unique");

const BANNED = /popunder|window\.open\s*\([^)]*blank|adsterra|adsbygoogle|doubleclick\.net|googlesyndication/i;
for (const [label, src] of [
  ["/mixtape-for-you", mixtapeSrc],
  ["/question-of-the-day/christmas", xmasPageSrc],
  ["RandomPickerPage", pickerSrc],
  ["/random-person-generator", personSrc],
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

console.log("PASS Item #1749 Wave-20 4-page 0-new-page Mediavine CTR & FAQPage Schema verified");
