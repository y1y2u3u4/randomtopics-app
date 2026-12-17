// 2026-12-16 Item #1625 Mediavine Wave-5 dual-engine CTR regression (0 new pages):
// 1) All 4 surging pages verified for front-loaded Google & Bing native query alignment,
//    tight Title (<=58) & Meta Description (140-152, <=148 on /coin-flip), aligned H1 &
//    concise above-the-fold direct answer, plus FAQ schema coverage:
//    - /coin-flip (GSC "toss a coin" + Bing "heads or tails" / "heads or tails flip")
//    - /country-name-generator (GSC "country name generator", 144 fictional names, no 195 claim)
//    - /tr/bu-mu-su-mu (GSC "o mu bu mu" + "bu mu şu mu", 70 Turkish choices)
//    - /pt/eu-nunca (GSC "eu nunca" party questions, 72 Portuguese phrases)
// 2) Guardrails: 0 new pages, Mediavine tag + CLS reservation intact,
//    canonical & hreflang intact, /ads.txt 301 intact, 0 popunder/Adsterra.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { load } from "./lib/load-typescript.mjs";

const read = (p) => readFileSync(p, "utf8");

const { pickerItems } = load("src/data/randomPickers.ts");
const { TR_BATCH1 } = load("src/data/localePages/tr.batch1.ts");
const { PT_BATCH1 } = load("src/data/localePages/pt.batch1.ts");

// 1. /coin-flip
const coinSrc = read("src/app/coin-flip/page.tsx");
assert.match(coinSrc, /title:\s*\{\s*absolute:\s*TITLE\s*\}/, "/coin-flip: must use title.absolute");
const coinTitle = coinSrc.match(/const TITLE = "([^"]+)";/)?.[1];
const coinDesc = coinSrc.match(/const DESCRIPTION =\s*\n?\s*"([^"]+)";/)?.[1];
assert.ok(coinTitle && coinTitle.length >= 50 && coinTitle.length <= 58, `/coin-flip title ${coinTitle?.length}/50-58: ${coinTitle}`);
assert.ok(coinDesc && coinDesc.length >= 140 && coinDesc.length <= 148, `/coin-flip desc ${coinDesc?.length}/140-148: ${coinDesc}`);
assert.ok(coinTitle.startsWith("Flip a Coin / Toss a Coin"), `/coin-flip title prefix: ${coinTitle}`);
assert.ok(/heads or tails/i.test(coinTitle), `/coin-flip title missing heads or tails: ${coinTitle}`);
assert.ok(/50\/50/.test(coinTitle), `/coin-flip title missing 50/50: ${coinTitle}`);
for (const hook of ["flip a coin", "toss a coin", "50/50", "heads or tails flip", "heads and tails", "spacebar", "best of 3/5/7", "multi-toss", "no signup"]) {
  assert.ok(coinDesc.toLowerCase().includes(hook), `/coin-flip desc missing "${hook}": ${coinDesc}`);
}
assert.ok(coinSrc.includes('heading={["Flip a Coin / Toss a Coin:", "Instant Heads or Tails (Fair 50/50)"]}'), "/coin-flip: upgraded H1 missing");
assert.ok(coinSrc.includes("compactHeroOnMobile"), "/coin-flip: compactHeroOnMobile must stay enabled");
assert.ok(coinSrc.includes("alternates: { canonical: PATH, languages: hreflangAlternates(PATH) }"), "/coin-flip: canonical/hreflang must stay intact");
console.log(`PASS /coin-flip: title=${coinTitle.length}/58 desc=${coinDesc.length}/148`);

// 2. /country-name-generator
assert.equal(pickerItems("country").length, 144, "/country-name-generator pool must remain 144");
const pickerSrc = read("src/components/RandomPickerPage.tsx");
assert.match(pickerSrc, /title:\{absolute:c\.title\}/, "/country-name-generator: must use title.absolute");
const countryLine = pickerSrc.split("\n").find((l) => l.includes('slug:"country-name-generator"'));
assert.ok(countryLine, "Missing country config in RandomPickerPage.tsx");
const countryTitle = countryLine.match(/title:"([^"]+)"/)?.[1];
const countryDesc = countryLine.match(/description:"([^"]+)"/)?.[1];
const countryH1 = countryLine.match(/h1:"([^"]+)"/)?.[1];
const countryIntro = countryLine.match(/intro:"([^"]+)"/)?.[1];
assert.ok(countryTitle && countryTitle.length >= 50 && countryTitle.length <= 58, `/country-name-generator title ${countryTitle?.length}/50-58: ${countryTitle}`);
assert.ok(countryDesc && countryDesc.length >= 140 && countryDesc.length <= 152, `/country-name-generator desc ${countryDesc?.length}/140-152: ${countryDesc}`);
assert.ok(countryTitle.startsWith("Country Name Generator:"), `/country-name-generator title prefix: ${countryTitle}`);
for (const hook of ["Fictional", "Fantasy", "Free", "Copy"]) {
  assert.ok(countryTitle.includes(hook), `/country-name-generator title missing "${hook}": ${countryTitle}`);
}
for (const hook of ["1–10 fictional country names", "144 fantasy, modern & sci-fi", "kingdom/republic", "1-click copy", "rpgs", "free, no login"]) {
  assert.ok(countryDesc.toLowerCase().includes(hook), `/country-name-generator desc missing "${hook}": ${countryDesc}`);
}
assert.equal(countryH1, "Country Name Generator: Fictional & Fantasy World Names");
assert.ok(countryIntro && countryIntro.includes("144 Fantasy, Modern & Sci-Fi") && countryIntro.includes("Kingdom or Republic"), "/country-name-generator intro mismatch");
assert.ok(!countryTitle.includes("195") && !countryDesc.includes("195") && !countryIntro.includes("195"), "/country-name-generator must never claim 195 real countries");
assert.ok(countryLine.includes("Can I generate fantasy, modern, or sci-fi country names in batches?"), "/country-name-generator missing batch FAQ");
assert.ok(countryLine.includes("How do I format Kingdom or Republic country names for maps and RPGs?"), "/country-name-generator missing Kingdom/Republic FAQ");
console.log(`PASS /country-name-generator: title=${countryTitle.length}/58 desc=${countryDesc.length}/152`);

// 3. /tr/bu-mu-su-mu
const trPage = TR_BATCH1.find((p) => p.path === "/tr/bu-mu-su-mu");
assert.ok(trPage, "Missing /tr/bu-mu-su-mu");
const trTotal = trPage.groups.reduce((n, g) => n + g.topics.length, 0);
assert.equal(trTotal, 70, `/tr/bu-mu-su-mu total should be 70, got ${trTotal}`);
const trTitle = trPage.metaTitle.replaceAll("{n}", String(trTotal));
const trDesc = trPage.description.replaceAll("{n}", String(trTotal));
const trLead = trPage.lead.replaceAll("{n}", String(trTotal));
assert.ok(trTitle.length >= 45 && trTitle.length <= 58, `/tr/bu-mu-su-mu title ${trTitle.length}/45-58: ${trTitle}`);
assert.ok(trDesc.length >= 135 && trDesc.length <= 152, `/tr/bu-mu-su-mu desc ${trDesc.length}/135-152: ${trDesc}`);
assert.ok(trTitle.startsWith("O mu Bu mu"), `/tr/bu-mu-su-mu title must front-load "O mu Bu mu": ${trTitle}`);
for (const hook of ["Bu mu Şu mu", "70", "Ücretsiz"]) {
  assert.ok(trTitle.includes(hook), `/tr/bu-mu-su-mu title missing "${hook}": ${trTitle}`);
}
for (const hook of ["o mu bu mu", "bu mu şu mu", "70 eğlenceli soru", "ücretsiz"]) {
  assert.ok(trDesc.toLowerCase().includes(hook), `/tr/bu-mu-su-mu desc missing "${hook}": ${trDesc}`);
}
assert.ok(trPage.title.startsWith("O mu Bu mu?") && trPage.title.includes("Bu mu Şu mu") && !/[{}]/.test(trPage.title), `/tr/bu-mu-su-mu H1: ${trPage.title}`);
assert.ok(trLead.toLowerCase().includes("o mu bu mu") && trLead.toLowerCase().includes("bu mu şu mu") && trLead.length >= 90, `/tr/bu-mu-su-mu lead: ${trLead}`);
assert.ok(trPage.faq.length >= 6 && trPage.faq.length <= 8, `/tr/bu-mu-su-mu faq should be 6-8, got ${trPage.faq.length}`);
assert.ok(trPage.faq.some((f) => f.question.toLowerCase().includes("o mu bu mu") && f.question.toLowerCase().includes("bu mu şu mu")), "/tr/bu-mu-su-mu missing O mu bu mu FAQ");
console.log(`PASS /tr/bu-mu-su-mu: title=${trTitle.length}/58 desc=${trDesc.length}/152 total=${trTotal} faq=${trPage.faq.length}`);

// 4. /pt/eu-nunca
const ptPage = PT_BATCH1.find((p) => p.path === "/pt/eu-nunca");
assert.ok(ptPage, "Missing /pt/eu-nunca");
const ptTotal = ptPage.groups.reduce((n, g) => n + g.topics.length, 0);
assert.equal(ptTotal, 72, `/pt/eu-nunca total should be 72, got ${ptTotal}`);
const ptTitle = ptPage.metaTitle.replaceAll("{n}", String(ptTotal));
const ptDesc = ptPage.description.replaceAll("{n}", String(ptTotal));
const ptLead = ptPage.lead.replaceAll("{n}", String(ptTotal));
assert.ok(ptTitle.length >= 45 && ptTitle.length <= 58, `/pt/eu-nunca title ${ptTitle.length}/45-58: ${ptTitle}`);
assert.ok(ptDesc.length >= 135 && ptDesc.length <= 152, `/pt/eu-nunca desc ${ptDesc.length}/135-152: ${ptDesc}`);
assert.ok(ptTitle.startsWith("Eu Nunca:"), `/pt/eu-nunca title must front-load "Eu Nunca:": ${ptTitle}`);
for (const hook of ["72 Perguntas", "Festa", "Amigos e Casais", "Grátis"]) {
  assert.ok(ptTitle.includes(hook), `/pt/eu-nunca title missing "${hook}": ${ptTitle}`);
}
for (const hook of ["eu nunca", "72 perguntas de festa", "amigos", "casais", "sem cadastro"]) {
  assert.ok(ptDesc.toLowerCase().includes(hook), `/pt/eu-nunca desc missing "${hook}": ${ptDesc}`);
}
assert.ok(ptPage.title.startsWith("Eu Nunca:") && ptPage.title.includes("Festa") && !/[{}]/.test(ptPage.title), `/pt/eu-nunca H1: ${ptPage.title}`);
assert.ok(ptLead.toLowerCase().includes("eu nunca") && ptLead.toLowerCase().includes("festa") && ptLead.length >= 90 && ptLead.length <= 200, `/pt/eu-nunca lead: ${ptLead}`);
assert.equal(ptPage.faq.length, 6, `/pt/eu-nunca faq should be 6, got ${ptPage.faq.length}`);
assert.ok(ptPage.faq.some((f) => f.question.toLowerCase().includes("festa")), "/pt/eu-nunca missing festa FAQ");
console.log(`PASS /pt/eu-nunca: title=${ptTitle.length}/58 desc=${ptDesc.length}/152 total=${ptTotal} faq=${ptPage.faq.length}`);

// 5. Mediavine, CLS & ads.txt guardrails
const layoutSrc = read("src/app/layout.tsx");
assert.ok(layoutSrc.includes("//scripts.mediavine.com/tags/51520d4c-eae4-4841-abd8-a6bdbba1f11d.js"), "Mediavine script intact");
assert.ok(!/adsterra|popunder/i.test(layoutSrc), "No Adsterra/Popunder allowed");
assert.ok(!existsSync("public/ads.txt"), "public/ads.txt must stay absent so /ads.txt 301 works");
const shellSrc = read("src/components/generators/GeneratorPageShell.tsx");
assert.ok(shellSrc.includes("xl:max-w-[calc(100%-332px)]"), "GeneratorPageShell CLS column reservation intact");
assert.ok(pickerSrc.includes("xl:max-w-[calc(100%-332px)]"), "RandomPickerPage CLS column reservation intact");
assert.ok(pickerSrc.includes("<FaqSchema"), "RandomPickerPage FaqSchema intact");
assert.ok(read("src/components/LocaleToolPage.tsx").includes("<FaqSchema items={faq} />"), "LocaleToolPage FaqSchema intact");

console.log("PASS Item #1625 Wave-5 4-page dual-engine CTR & Mediavine guardrails verified");
