// 2026-12-16 Item #1626 Mediavine Wave-6 dual-engine CTR regression (0 new pages):
// 1) All 4 surging / high-impression low-CTR existing pages verified for front-loaded
//    Google & Bing native query alignment, tight Title (<=58) & Meta Description (135-152),
//    aligned H1, concise above-the-fold direct answer, and FAQ schema coverage:
//    - /pt/gerador-de-palavras-aleatorias (GSC "gerador de palavras aleatórias", 382 PT words)
//    - /pt/verdade-ou-desafio (GSC "verdade ou desafio perguntas", 72 PT prompts)
//    - /de/frage-des-tages (GSC + Bing "frage des tages", 70 DE questions)
//    - /es/generador-de-palabras-aleatorias (GSC + Bing "palabras aleatorias", 1172 ES words)
// 2) Guardrails: 0 new pages, sitemap unchanged (all 4 URLs present), Mediavine tag +
//    CLS reservation intact, canonical & hreflang intact, /ads.txt 301 intact, 0 Adsterra/Popunder.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { load } from "./lib/load-typescript.mjs";

const read = (p) => readFileSync(p, "utf8");

const { PT_PAGES } = load("src/data/localePages/pt.ts");
const { PT_BATCH1 } = load("src/data/localePages/pt.batch1.ts");
const { DE_BATCH1 } = load("src/data/localePages/de.batch1.ts");
const { WORDS } = load("src/lib/generators/words.ts");
const sitemap = load("src/app/sitemap.ts").default;
const sitemapUrls = new Set(sitemap().map((e) => e.url));

// 1. /pt/gerador-de-palavras-aleatorias
const ptWords = PT_PAGES.find((p) => p.path === "/pt/gerador-de-palavras-aleatorias");
assert.ok(ptWords, "Missing /pt/gerador-de-palavras-aleatorias");
const ptWordsTotal = ptWords.groups.reduce((n, g) => n + g.topics.length, 0);
assert.equal(ptWordsTotal, 382, `/pt/gerador-de-palavras-aleatorias total should be 382, got ${ptWordsTotal}`);
const ptWordsTitle = ptWords.metaTitle.replaceAll("{n}", String(ptWordsTotal));
const ptWordsDesc = ptWords.description.replaceAll("{n}", String(ptWordsTotal));
const ptWordsLead = ptWords.lead.replaceAll("{n}", String(ptWordsTotal));
assert.ok(ptWordsTitle.length >= 45 && ptWordsTitle.length <= 58, `/pt/gerador-de-palavras-aleatorias title ${ptWordsTitle.length}/45-58: ${ptWordsTitle}`);
assert.ok(ptWordsDesc.length >= 135 && ptWordsDesc.length <= 152, `/pt/gerador-de-palavras-aleatorias desc ${ptWordsDesc.length}/135-152: ${ptWordsDesc}`);
assert.ok(ptWordsTitle.startsWith("Gerador de Palavras Aleatórias"), `/pt/gerador-de-palavras-aleatorias title prefix: ${ptWordsTitle}`);
for (const hook of ["Grátis", "382", "Português"]) {
  assert.ok(ptWordsTitle.includes(hook), `/pt/gerador-de-palavras-aleatorias title missing "${hook}": ${ptWordsTitle}`);
}
for (const hook of ["gerador de palavras aleatórias grátis", "382 palavras", "stop", "forca", "mímica", "sem cadastro"]) {
  assert.ok(ptWordsDesc.toLowerCase().includes(hook), `/pt/gerador-de-palavras-aleatorias desc missing "${hook}": ${ptWordsDesc}`);
}
assert.ok(ptWords.title.startsWith("Gerador de Palavras Aleatórias:") && ptWords.title.includes("382") && !/[{}]/.test(ptWords.title), `/pt/gerador-de-palavras-aleatorias H1: ${ptWords.title}`);
assert.ok(ptWordsLead.toLowerCase().includes("382 palavras aleatórias") && ptWordsLead.length >= 90 && ptWordsLead.length <= 200, `/pt/gerador-de-palavras-aleatorias lead: ${ptWordsLead}`);
assert.equal(ptWords.faq.length, 6, `/pt/gerador-de-palavras-aleatorias faq should be 6, got ${ptWords.faq.length}`);
assert.ok(ptWords.faq.some((f) => /stop|forca|mímica/i.test(f.question)), "/pt/gerador-de-palavras-aleatorias missing Stop/forca/mímica FAQ");
assert.ok(sitemapUrls.has("https://randomtopics.app/pt/gerador-de-palavras-aleatorias"), "Missing /pt/gerador-de-palavras-aleatorias in sitemap");
console.log(`PASS /pt/gerador-de-palavras-aleatorias: title=${ptWordsTitle.length}/58 desc=${ptWordsDesc.length}/152 total=${ptWordsTotal} faq=${ptWords.faq.length}`);

// 2. /pt/verdade-ou-desafio
const ptVod = PT_BATCH1.find((p) => p.path === "/pt/verdade-ou-desafio");
assert.ok(ptVod, "Missing /pt/verdade-ou-desafio");
const ptVodTotal = ptVod.groups.reduce((n, g) => n + g.topics.length, 0);
assert.equal(ptVodTotal, 72, `/pt/verdade-ou-desafio total should be 72, got ${ptVodTotal}`);
const ptVodTitle = ptVod.metaTitle.replaceAll("{n}", String(ptVodTotal));
const ptVodDesc = ptVod.description.replaceAll("{n}", String(ptVodTotal));
const ptVodLead = ptVod.lead.replaceAll("{n}", String(ptVodTotal));
assert.ok(ptVodTitle.length >= 45 && ptVodTitle.length <= 58, `/pt/verdade-ou-desafio title ${ptVodTitle.length}/45-58: ${ptVodTitle}`);
assert.ok(ptVodDesc.length >= 135 && ptVodDesc.length <= 152, `/pt/verdade-ou-desafio desc ${ptVodDesc.length}/135-152: ${ptVodDesc}`);
assert.ok(ptVodTitle.startsWith("Verdade ou Desafio:"), `/pt/verdade-ou-desafio title prefix: ${ptVodTitle}`);
for (const hook of ["72 Perguntas", "Grátis", "Amigos e Casal"]) {
  assert.ok(ptVodTitle.includes(hook), `/pt/verdade-ou-desafio title missing "${hook}": ${ptVodTitle}`);
}
for (const hook of ["verdade ou desafio", "72 perguntas e desafios", "amigos", "casal", "whatsapp", "sem cadastro"]) {
  assert.ok(ptVodDesc.toLowerCase().includes(hook), `/pt/verdade-ou-desafio desc missing "${hook}": ${ptVodDesc}`);
}
assert.ok(ptVod.title.startsWith("Verdade ou Desafio:") && ptVod.title.includes("72 Perguntas") && !/[{}]/.test(ptVod.title), `/pt/verdade-ou-desafio H1: ${ptVod.title}`);
assert.ok(ptVodLead.toLowerCase().includes("72 perguntas") && ptVodLead.length >= 90 && ptVodLead.length <= 200, `/pt/verdade-ou-desafio lead: ${ptVodLead}`);
assert.equal(ptVod.faq.length, 6, `/pt/verdade-ou-desafio faq should be 6, got ${ptVod.faq.length}`);
assert.ok(ptVod.faq.some((f) => /casal/i.test(f.question)), "/pt/verdade-ou-desafio missing casal FAQ");
assert.ok(sitemapUrls.has("https://randomtopics.app/pt/verdade-ou-desafio"), "Missing /pt/verdade-ou-desafio in sitemap");
console.log(`PASS /pt/verdade-ou-desafio: title=${ptVodTitle.length}/58 desc=${ptVodDesc.length}/152 total=${ptVodTotal} faq=${ptVod.faq.length}`);

// 3. /de/frage-des-tages
const deFdt = DE_BATCH1.find((p) => p.path === "/de/frage-des-tages");
assert.ok(deFdt, "Missing /de/frage-des-tages");
const deFdtTotal = deFdt.groups.reduce((n, g) => n + g.topics.length, 0);
assert.equal(deFdtTotal, 70, `/de/frage-des-tages total should be 70, got ${deFdtTotal}`);
const deFdtTitle = deFdt.metaTitle.replaceAll("{n}", String(deFdtTotal));
const deFdtDesc = deFdt.description.replaceAll("{n}", String(deFdtTotal));
const deFdtLead = deFdt.lead.replaceAll("{n}", String(deFdtTotal));
assert.ok(deFdtTitle.length >= 45 && deFdtTitle.length <= 58, `/de/frage-des-tages title ${deFdtTitle.length}/45-58: ${deFdtTitle}`);
assert.ok(deFdtDesc.length >= 135 && deFdtDesc.length <= 152, `/de/frage-des-tages desc ${deFdtDesc.length}/135-152: ${deFdtDesc}`);
assert.ok(deFdtTitle.startsWith("Frage des Tages:"), `/de/frage-des-tages title prefix: ${deFdtTitle}`);
for (const hook of ["70 Fragen", "Lustig", "Nachdenken", "Gratis"]) {
  assert.ok(deFdtTitle.includes(hook), `/de/frage-des-tages title missing "${hook}": ${deFdtTitle}`);
}
for (const hook of ["frage des tages", "1 klick", "70 fragen", "lustig", "zum nachdenken", "gratis", "ohne anmeldung"]) {
  assert.ok(deFdtDesc.toLowerCase().includes(hook), `/de/frage-des-tages desc missing "${hook}": ${deFdtDesc}`);
}
assert.ok(deFdt.title.startsWith("Frage des Tages:") && deFdt.title.includes("70 Fragen") && !/[{}]/.test(deFdt.title), `/de/frage-des-tages H1: ${deFdt.title}`);
assert.ok(deFdtLead.toLowerCase().includes("frage des tages") && deFdtLead.length >= 90 && deFdtLead.length <= 240, `/de/frage-des-tages lead: ${deFdtLead}`);
assert.ok(deFdt.faq.length >= 5, `/de/frage-des-tages faq should be >=5, got ${deFdt.faq.length}`);
assert.ok(deFdt.faq.some((f) => /whatsapp|freunde/i.test(f.question)), "/de/frage-des-tages missing Freunde/WhatsApp FAQ");
assert.ok(sitemapUrls.has("https://randomtopics.app/de/frage-des-tages"), "Missing /de/frage-des-tages in sitemap");
console.log(`PASS /de/frage-des-tages: title=${deFdtTitle.length}/58 desc=${deFdtDesc.length}/152 total=${deFdtTotal} faq=${deFdt.faq.length}`);

// 4. /es/generador-de-palabras-aleatorias
const esCount = WORDS.es.length;
const esSrc = read("src/app/es/generador-de-palabras-aleatorias/page.tsx");
assert.match(esSrc, /title:\s*\{\s*absolute:\s*TITLE\s*\}/, "/es/generador-de-palabras-aleatorias: must use title.absolute");
const esTitle = esSrc
  .match(/const TITLE =\s*`([^`]+)`;/)?.[1]
  ?.replace("${WORDS.es.length}", String(esCount));
const esDesc = esSrc
  .match(/const DESCRIPTION =\s*`([^`]+)`;/)?.[1]
  ?.replace("${WORDS.es.length}", String(esCount));
assert.ok(esTitle && esTitle.length >= 45 && esTitle.length <= 58, `/es/generador-de-palabras-aleatorias title ${esTitle?.length}/45-58: ${esTitle}`);
assert.ok(esDesc && esDesc.length >= 135 && esDesc.length <= 152, `/es/generador-de-palabras-aleatorias desc ${esDesc?.length}/135-152: ${esDesc}`);
assert.ok(esTitle.startsWith("Generador de Palabras Aleatorias"), `/es/generador-de-palabras-aleatorias title prefix: ${esTitle}`);
for (const hook of ["Generador de Palabras Aleatorias", "Online Gratis", String(esCount)]) {
  assert.ok(esTitle.includes(hook), `/es/generador-de-palabras-aleatorias title missing "${hook}": ${esTitle}`);
}
for (const hook of ["generador de palabras aleatorias online gratis", String(esCount), "sustantivo", "mímica", "sin registro"]) {
  assert.ok(esDesc.toLowerCase().includes(hook), `/es/generador-de-palabras-aleatorias desc missing "${hook}": ${esDesc}`);
}
assert.ok(esSrc.includes('heading={["Generador de Palabras Aleatorias", `Online Gratis (${WORDS.es.length})`]}'), "/es/generador-de-palabras-aleatorias: upgraded H1 missing");
assert.ok(esSrc.includes("compactHeroOnMobile"), "/es/generador-de-palabras-aleatorias: compactHeroOnMobile must stay enabled");
assert.ok(esSrc.includes("inShort="), "/es/generador-de-palabras-aleatorias: inShort direct answer missing");
assert.ok(esSrc.includes('alternates: { canonical: PATH, languages: hreflangAlternates("/random-word-generator") }'), "/es/generador-de-palabras-aleatorias: canonical/hreflang must stay intact");
assert.ok(esSrc.includes("¿Puedo generar varias palabras aleatorias a la vez sin que se repitan?"), "/es/generador-de-palabras-aleatorias: multi-word FAQ missing");
assert.ok(sitemapUrls.has("https://randomtopics.app/es/generador-de-palabras-aleatorias"), "Missing /es/generador-de-palabras-aleatorias in sitemap");
console.log(`PASS /es/generador-de-palabras-aleatorias: title=${esTitle.length}/58 desc=${esDesc.length}/152 count=${esCount}`);

// 5. Mediavine, CLS & ads.txt guardrails
const layoutSrc = read("src/app/layout.tsx");
assert.ok(layoutSrc.includes("//scripts.mediavine.com/tags/51520d4c-eae4-4841-abd8-a6bdbba1f11d.js"), "Mediavine script intact");
assert.ok(!/adsterra|popunder/i.test(layoutSrc), "No Adsterra/Popunder allowed");
assert.ok(!existsSync("public/ads.txt"), "public/ads.txt must stay absent so /ads.txt 301 works");
const shellSrc = read("src/components/generators/GeneratorPageShell.tsx");
assert.ok(shellSrc.includes("xl:max-w-[calc(100%-332px)]"), "GeneratorPageShell CLS column reservation intact");
assert.ok(read("src/components/LocaleToolPage.tsx").includes("<FaqSchema items={faq} />"), "LocaleToolPage FaqSchema intact");

console.log("PASS Item #1626 Wave-6 4-page dual-engine CTR & Mediavine guardrails verified");
