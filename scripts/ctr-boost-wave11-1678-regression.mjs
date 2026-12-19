// 2026-12-17 Item #1678 Mediavine Wave-11 0-new-page CTR rescue regression:
// 1) All 4 surging high-impression pages (steward/bing-diff/2026-12-17.md §7) verified for
//    exact front-loaded primary query, tight absolute Title (50-58 chars, no double brand suffix),
//    tight Meta Description (135-152 chars), aligned H1 & concise ATF hook copy,
//    synchronized visible FAQ + FAQPage JSON-LD, and internal cross-links:
//    - /tr/bu-mu-su-mu ("o mu bu mu", 70 Turkish choices, 5 categories, 8 FAQs, /tr/ hub & tryNext cross-links)
//    - /country-name-generator ("country name generator", 144 fictional/fantasy names, 1-click copy, 7 FAQs, no 195 claim)
//    - /fantasy-name-generator ("fantasy name generator", Elf/Dwarf/Orc/D&D/RPG, 1-click copy, 8 FAQs)
//    - /woman-name-generator ("random girl name generator", 237 real names, 15 cultures, 1-click copy, 8 FAQs)
// 2) Guardrails: 0 new pages/routes, Mediavine tag + PR #419 CLS reservation
//    (xl:max-w-[calc(100%-332px)]) intact, canonical & hreflang intact,
//    /ads.txt 301 intact, 0 popunder/Adsterra/AdSense.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { load } from "./lib/load-typescript.mjs";

const read = (p) => readFileSync(p, "utf8");

const { TR_BATCH1 } = load("src/data/localePages/tr.batch1.ts");
const { TR_PAGES } = load("src/data/trPageCopy.ts");
const { tryNextFor, siblingsFor } = load("src/lib/localePageRegistry.ts");
const { pickerItems } = load("src/data/randomPickers.ts");
const { WOMAN_NAMES, WOMAN_ORIGINS } = load("src/lib/generators/womanNames.ts");
const sitemap = load("src/app/sitemap.ts").default;
const sitemapUrls = new Set(sitemap().map((e) => e.url));

const extractConst = (src, name) => {
  const m = src.match(new RegExp(`const ${name} =\\s*(?:"([^"]+)"|\\n\\s*"([^"]+)");`, "s"));
  assert.ok(m, `Missing const ${name}`);
  return m[1] ?? m[2];
};

const shellSrc = read("src/components/generators/GeneratorPageShell.tsx");
const pickerSrc = read("src/components/RandomPickerPage.tsx");
const localeShellSrc = read("src/components/LocaleToolPage.tsx");
const fantasySrc = read("src/app/fantasy-name-generator/page.tsx");
const womanSrc = read("src/app/woman-name-generator/page.tsx");

// Shared Mediavine + CLS + FAQPage guardrails
assert.match(shellSrc, /<article\b[^>]*mv-article-body/, "GeneratorPageShell missing <article ... mv-article-body>");
assert.ok(shellSrc.includes("<ToolSidebar"), "GeneratorPageShell missing <ToolSidebar>");
assert.ok(shellSrc.includes("TOOL_DESKTOP_SHELL_CLASS"), "GeneratorPageShell missing TOOL_DESKTOP_SHELL_CLASS");
assert.ok(shellSrc.includes("xl:max-w-[calc(100%-332px)]"), "GeneratorPageShell missing PR #419 CLS column reservation");
assert.ok(shellSrc.includes("<FaqSchema items={faq} />"), "GeneratorPageShell missing <FaqSchema items={faq} />");
assert.ok(shellSrc.includes("getMainSemanticClassName"), "GeneratorPageShell missing Mediavine semantic main class");

assert.match(pickerSrc, /<article\b[^>]*mv-article-body/, "RandomPickerPage missing <article ... mv-article-body>");
assert.ok(pickerSrc.includes("xl:max-w-[calc(100%-332px)]"), "RandomPickerPage missing PR #419 CLS column reservation");
assert.ok(pickerSrc.includes("<FaqSchema"), "RandomPickerPage missing <FaqSchema>");
assert.ok(pickerSrc.includes("getMainSemanticClassName"), "RandomPickerPage missing Mediavine semantic main class");

assert.match(localeShellSrc, /<article\b[^>]*mv-article-body/, "LocaleToolPage missing <article ... mv-article-body>");
assert.ok(localeShellSrc.includes("<FaqSchema items={faq} />"), "LocaleToolPage missing <FaqSchema items={faq} />");
assert.ok(localeShellSrc.includes("getMainSemanticClassName"), "LocaleToolPage missing Mediavine semantic main class");

// 1. /tr/bu-mu-su-mu
const trPage = TR_BATCH1.find((p) => p.path === "/tr/bu-mu-su-mu");
assert.ok(trPage, "Missing /tr/bu-mu-su-mu in TR_BATCH1");
const trTotal = trPage.groups.reduce((n, g) => n + g.topics.length, 0);
assert.equal(trTotal, 70, `/tr/bu-mu-su-mu total expected 70, got ${trTotal}`);
assert.equal(trPage.groups.length, 5, `/tr/bu-mu-su-mu expected 5 categories, got ${trPage.groups.length}`);
const trTitle = trPage.metaTitle.replaceAll("{n}", String(trTotal));
const trDesc = trPage.description.replaceAll("{n}", String(trTotal));
const trLead = trPage.lead.replaceAll("{n}", String(trTotal));
assert.ok(trTitle.length >= 45 && trTitle.length <= 58, `/tr/bu-mu-su-mu title ${trTitle.length}/45-58: ${trTitle}`);
assert.ok(trDesc.length >= 135 && trDesc.length <= 152, `/tr/bu-mu-su-mu desc ${trDesc.length}/135-152: ${trDesc}`);
assert.ok(trTitle.startsWith("O mu Bu mu?"), `/tr/bu-mu-su-mu title must front-load "O mu Bu mu?": ${trTitle}`);
for (const h of ["Bu mu Şu mu", "70 Komik Soru", "2026 Üyeliksiz"]) {
  assert.ok(trTitle.includes(h), `/tr/bu-mu-su-mu title missing "${h}" -> ${trTitle}`);
}
for (const h of ["o mu bu mu", "bu mu şu mu", "5 kategoride", "70 en komik soru", "tek tıkla", "ücretsiz & üyeliksiz"]) {
  assert.ok(trDesc.toLowerCase().includes(h), `/tr/bu-mu-su-mu desc missing "${h}" -> ${trDesc}`);
}
assert.equal(trPage.title, "O mu Bu mu? 70 En Komik Soru — Bu mu Şu mu Oyunu (2026)");
assert.ok(trLead.toLowerCase().includes("o mu bu mu") && trLead.includes("5 kategoride 70"), `/tr/bu-mu-su-mu lead: ${trLead}`);
assert.equal(trPage.faq.length, 8, `/tr/bu-mu-su-mu faq expected 8, got ${trPage.faq.length}`);
assert.ok(trPage.faq.some((f) => f.question.includes("hangi kategoriler var")), "/tr/bu-mu-su-mu missing categories FAQ");
assert.ok(trPage.faq.some((f) => f.question.includes("ücretsiz mi")), "/tr/bu-mu-su-mu missing free/no-login FAQ");
assert.ok(TR_PAGES.some((p) => p.href === "/tr/bu-mu-su-mu" && p.label.includes("O mu Bu mu")), "TR_PAGES must include /tr/bu-mu-su-mu");
assert.ok(tryNextFor("tr", "/tr/gunun-sorusu").some((t) => t.href === "/tr/bu-mu-su-mu"), "/tr/gunun-sorusu tryNext must link to /tr/bu-mu-su-mu");
assert.ok(siblingsFor("tr", "/tr/bu-mu-su-mu").some((s) => s.href === "/tr/hangisini-tercih-edersin"), "/tr/bu-mu-su-mu siblings must link to /tr/hangisini-tercih-edersin");
assert.ok(sitemapUrls.has("https://randomtopics.app/tr/bu-mu-su-mu"), "/tr/bu-mu-su-mu missing from sitemap");
console.log(`PASS /tr/bu-mu-su-mu: title=${trTitle.length}/58 desc=${trDesc.length}/152 total=${trTotal} faq=${trPage.faq.length}`);

// 2. /country-name-generator
assert.equal(pickerItems("country").length, 144, "/country-name-generator pool must remain 144");
assert.match(pickerSrc, /title:\{absolute:c\.title\}/, "/country-name-generator must use title.absolute");
const countryLine = pickerSrc.split("\n").find((l) => l.includes('slug:"country-name-generator"'));
assert.ok(countryLine, "Missing country config in RandomPickerPage.tsx");
const countryTitle = countryLine.match(/title:"([^"]+)"/)?.[1];
const countryDesc = countryLine.match(/description:"([^"]+)"/)?.[1];
const countryH1 = countryLine.match(/h1:"([^"]+)"/)?.[1];
const countryIntro = countryLine.match(/intro:"([^"]+)"/)?.[1];
assert.ok(countryTitle && countryTitle.length >= 50 && countryTitle.length <= 58, `/country-name-generator title ${countryTitle?.length}/50-58: ${countryTitle}`);
assert.ok(countryDesc && countryDesc.length >= 135 && countryDesc.length <= 152, `/country-name-generator desc ${countryDesc?.length}/135-152: ${countryDesc}`);
assert.ok(countryTitle.startsWith("Country Name Generator:"), `/country-name-generator title prefix: ${countryTitle}`);
assert.ok(!countryTitle.includes("| RandomTopics"), "/country-name-generator must not append brand suffix");
for (const h of ["Fictional", "Fantasy", "Free", "Copy"]) {
  assert.ok(countryTitle.includes(h), `/country-name-generator title missing "${h}" -> ${countryTitle}`);
}
for (const h of ["1–10 fictional country names", "fantasy worlds", "144 fantasy, modern & sci-fi", "kingdom/republic", "1-click copy", "free, no login"]) {
  assert.ok(countryDesc.toLowerCase().includes(h), `/country-name-generator desc missing "${h}" -> ${countryDesc}`);
}
assert.equal(countryH1, "Country Name Generator: Fictional & Fantasy World Names");
assert.ok(countryIntro?.includes("fantasy world") && countryIntro.includes("1-click copy"), "/country-name-generator intro hook missing");
assert.ok(!countryTitle.includes("195") && !countryDesc.includes("195") && !countryIntro.includes("195"), "/country-name-generator must never claim 195 real countries");
assert.ok(countryLine.includes("Can I copy fictional country names in 1 click without logging in?"), "/country-name-generator missing 1-click copy FAQ");
assert.ok(countryLine.includes("How do I name a fantasy world or fictional empire with this country name generator?"), "/country-name-generator missing fantasy world FAQ");
assert.ok(sitemapUrls.has("https://randomtopics.app/country-name-generator"), "/country-name-generator missing from sitemap");
console.log(`PASS /country-name-generator: title=${countryTitle.length}/58 desc=${countryDesc.length}/152 FAQPage+Mediavine+CLS=OK`);

// 3. /fantasy-name-generator
const fantasyTitle = extractConst(fantasySrc, "TITLE");
const fantasyDesc = extractConst(fantasySrc, "DESCRIPTION");
assert.ok(fantasyTitle.length >= 50 && fantasyTitle.length <= 58, `/fantasy-name-generator title ${fantasyTitle.length}/50-58: ${fantasyTitle}`);
assert.ok(fantasyDesc.length >= 135 && fantasyDesc.length <= 152, `/fantasy-name-generator desc ${fantasyDesc.length}/135-152: ${fantasyDesc}`);
assert.ok(fantasyTitle.startsWith("Fantasy Name Generator:"), `/fantasy-name-generator title prefix: ${fantasyTitle}`);
assert.ok(!fantasyTitle.includes("| RandomTopics"), "/fantasy-name-generator must not append brand suffix");
assert.match(fantasySrc, /title:\s*\{\s*absolute:\s*TITLE\s*\}/, "/fantasy-name-generator must use title.absolute");
for (const h of ["Elf", "Dwarf", "Orc", "D&D", "RPG", "Free"]) {
  assert.ok(fantasyTitle.includes(h), `/fantasy-name-generator title missing "${h}" -> ${fantasyTitle}`);
}
for (const h of ["free fantasy name generator", "d&d & rpg characters", "1,000+", "elf, dwarf, orc", "14-race", "1-click copy", "no login"]) {
  assert.ok(fantasyDesc.toLowerCase().includes(h), `/fantasy-name-generator desc missing "${h}" -> ${fantasyDesc}`);
}
assert.ok(fantasySrc.includes('heading={["Fantasy Name Generator:", "Elf, Dwarf, Orc & RPG Names"]}'), "/fantasy-name-generator H1 mismatch");
assert.ok(fantasySrc.includes('updated="2026-12-17"'), "/fantasy-name-generator updated must be 2026-12-17");
assert.ok(fantasySrc.includes("Can I copy and share fantasy character names in 1 click without logging in?"), "/fantasy-name-generator missing 1-click copy FAQ");
assert.ok(fantasySrc.includes("How do I filter Elf, Dwarf, Orc, and D&D RPG character names?"), "/fantasy-name-generator missing race/RPG FAQ");
assert.ok(fantasySrc.includes('href: "/fantasy-city-name-generator"'), "/fantasy-name-generator must preserve /fantasy-city-name-generator inlink");
assert.ok(fantasySrc.includes('href: "/country-name-generator"'), "/fantasy-name-generator must cross-link /country-name-generator");
assert.ok(fantasySrc.includes("alternates: { canonical: PATH, languages: hreflangAlternates(PATH) }"), "/fantasy-name-generator canonical/hreflang intact");
assert.ok(sitemapUrls.has("https://randomtopics.app/fantasy-name-generator"), "/fantasy-name-generator missing from sitemap");
console.log(`PASS /fantasy-name-generator: title=${fantasyTitle.length}/58 desc=${fantasyDesc.length}/152 FAQPage+Mediavine+CLS=OK`);

// 4. /woman-name-generator
assert.equal(WOMAN_NAMES.length, 237, `WOMAN_NAMES.length expected 237, got ${WOMAN_NAMES.length}`);
assert.equal(WOMAN_ORIGINS.length, 15, `WOMAN_ORIGINS.length expected 15, got ${WOMAN_ORIGINS.length}`);
const womanTitle = extractConst(womanSrc, "TITLE");
const womanDesc = extractConst(womanSrc, "DESCRIPTION");
assert.ok(womanTitle.length >= 50 && womanTitle.length <= 58, `/woman-name-generator title ${womanTitle.length}/50-58: ${womanTitle}`);
assert.ok(womanDesc.length >= 135 && womanDesc.length <= 152, `/woman-name-generator desc ${womanDesc.length}/135-152: ${womanDesc}`);
assert.ok(womanTitle.startsWith("Random Girl & Woman Name Generator:"), `/woman-name-generator title must front-load "Random Girl & Woman Name Generator:": ${womanTitle}`);
assert.ok(!womanTitle.includes("| RandomTopics"), "/woman-name-generator must not append brand suffix");
assert.match(womanSrc, /title:\s*\{\s*absolute:\s*TITLE\s*\}/, "/woman-name-generator must use title.absolute");
for (const h of ["Random Girl & Woman Name Generator", "237", "Names", "Meanings"]) {
  assert.ok(womanTitle.includes(h), `/woman-name-generator title missing "${h}" -> ${womanTitle}`);
}
for (const h of ["random girl & woman name generator", "237 real female names", "15 cultures", "meanings, surnames", "1-click copy", "no login"]) {
  assert.ok(womanDesc.toLowerCase().includes(h), `/woman-name-generator desc missing "${h}" -> ${womanDesc}`);
}
assert.ok(womanSrc.includes('heading={["Random Girl & Woman Name Generator:", "237 Real Names Across 15 Cultures"]}'), "/woman-name-generator H1 mismatch");
assert.ok(womanSrc.includes('updated="2026-12-19"'), "/woman-name-generator updated must be 2026-12-19");
assert.ok(womanSrc.includes("How do I use this random girl name generator for characters or stories?"), "/woman-name-generator missing random girl name FAQ");
assert.ok(womanSrc.includes("Can I copy random girl and woman names in 1 click without logging in?"), "/woman-name-generator missing 1-click copy FAQ");
assert.ok(womanSrc.includes("alternates: { canonical: PATH, languages: hreflangAlternates(PATH) }"), "/woman-name-generator canonical/hreflang intact");
assert.ok(sitemapUrls.has("https://randomtopics.app/woman-name-generator"), "/woman-name-generator missing from sitemap");
console.log(`PASS /woman-name-generator: title=${womanTitle.length}/58 desc=${womanDesc.length}/152 FAQPage+Mediavine+CLS=OK`);

// Mediavine + ads.txt + 0-popunder guardrails
const BANNED = /popunder|window\.open\s*\([^)]*blank|adsterra|adsbygoogle|doubleclick\.net|googlesyndication/i;
assert.doesNotMatch(fantasySrc, BANNED, "/fantasy-name-generator forbidden ad/popunder pattern");
assert.doesNotMatch(womanSrc, BANNED, "/woman-name-generator forbidden ad/popunder pattern");
assert.doesNotMatch(pickerSrc, BANNED, "RandomPickerPage forbidden ad/popunder pattern");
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

console.log("PASS Item #1678 Wave-11 4-page 0-new-page CTR rescue & Mediavine guardrails verified");
