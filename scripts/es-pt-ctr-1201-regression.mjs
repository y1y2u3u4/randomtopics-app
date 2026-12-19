// 2026-12-01 ES/PT CTR titles + homepage research-topic anchor handoff regression:
// 1) /es/conversation title <=59 (fronts "Temas de Conversación", free + no-signup + question count) & desc <=155.
// 2) /pt/gerador-de-nomes-japoneses title <=59 (fronts "Gerador de Nomes Japoneses", free + meanings) & desc <=155.
// 3) Homepage / and /es carry exact-match anchor handoffs to /research-topic-generator and
//    /es/generador-de-temas-para-investigar, without creating duplicate URLs.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { load } from "./lib/load-typescript.mjs";

const read = (p) => readFileSync(p, "utf8");
const sitemap = read("src/app/sitemap.ts");

// 1. /es/conversation metadata checks
const esConv = read("src/app/es/conversation/page.tsx");
const esTitle = esConv.match(/title: \{ absolute: "([^"]+)" \}/)?.[1];
const esDesc = esConv.match(/description:\s*\n\s*"([^"]+)"/)?.[1];
assert.ok(esTitle && esTitle.length <= 60, `/es/conversation: title ${esTitle?.length}/60: ${esTitle}`);
assert.ok(esDesc && esDesc.length <= 155, `/es/conversation: desc ${esDesc?.length}/155: ${esDesc}`);
assert.ok(esTitle.startsWith("Temas de Conversación"), `/es/conversation: title must start with Temas de Conversación: ${esTitle}`);
assert.ok(/gratis/i.test(esTitle), `/es/conversation: title should highlight Gratis: ${esTitle}`);
assert.ok(/generador/i.test(esTitle) || /preguntas/i.test(esTitle) || /ideas/i.test(esTitle), `/es/conversation: title should highlight Generador, Preguntas or Ideas: ${esTitle}`);
assert.ok(/pareja/i.test(esDesc) && (/amigos/i.test(esDesc) || /fiestas/i.test(esDesc)), `/es/conversation: desc should highlight pareja & amigos/fiestas: ${esDesc}`);
assert.ok(/16 categor/i.test(esDesc), `/es/conversation: desc should highlight 16 categorías: ${esDesc}`);
assert.ok(/sin registro/i.test(esDesc), `/es/conversation: desc should highlight Sin registro: ${esDesc}`);
console.log(`PASS /es/conversation: title=${esTitle.length}/60 desc=${esDesc.length}/155`);

// 2. /pt/gerador-de-nomes-japoneses metadata checks
const { PT_B } = load("src/data/localePages/batch1/pt-b.ts");
const ptJp = PT_B.find((p) => p.path === "/pt/gerador-de-nomes-japoneses");
assert.ok(ptJp, "Missing /pt/gerador-de-nomes-japoneses config in PT_B");
const ptTotal = ptJp.groups.reduce((n, g) => n + g.topics.length, 0);
const ptTitle = ptJp.metaTitle.replaceAll("{n}", String(ptTotal));
const ptDesc = ptJp.description.replaceAll("{n}", String(ptTotal));
assert.ok(ptTitle.length > 0 && ptTitle.length <= 59, `/pt/gerador-de-nomes-japoneses: title ${ptTitle.length}/59: ${ptTitle}`);
assert.ok(ptDesc.length >= 120 && ptDesc.length <= 155, `/pt/gerador-de-nomes-japoneses: desc ${ptDesc.length}/155: ${ptDesc}`);
assert.ok(ptTitle.startsWith("Gerador de Nomes Japoneses"), `/pt/gerador-de-nomes-japoneses: title must start with Gerador de Nomes Japoneses: ${ptTitle}`);
assert.ok(/gr[aá]tis/i.test(ptTitle), `/pt/gerador-de-nomes-japoneses: title should highlight Grátis: ${ptTitle}`);
assert.ok(/significado/i.test(ptTitle), `/pt/gerador-de-nomes-japoneses: title should highlight Significados: ${ptTitle}`);
console.log(`PASS /pt/gerador-de-nomes-japoneses: title=${ptTitle.length}/59 desc=${ptDesc.length}/155 (n=${ptTotal})`);

// 3. Homepage / & /es exact-match research-topic anchor handoffs
const homeEn = read("src/app/page.tsx");
assert.ok(homeEn.includes('href="/research-topic-generator"'), "/: missing link to /research-topic-generator");
assert.ok(homeEn.includes("Random Research Topic Generator →"), "/: missing high-intent handoff anchor for Random Research Topic Generator");
assert.ok(homeEn.includes(">random research topic generator</Link>"), "/: missing body anchor 'random research topic generator'");
assert.ok(homeEn.includes('label: "Random Research Topic Generator"'), "/: missing task-grid label 'Random Research Topic Generator'");

const homeEs = read("src/app/es/page.tsx");
assert.ok(homeEs.includes('href="/es/generador-de-temas-para-investigar"'), "/es: missing link to /es/generador-de-temas-para-investigar");
assert.ok(homeEs.includes("Temas aleatorios para investigar →"), "/es: missing high-intent handoff anchor 'Temas aleatorios para investigar →'");
assert.ok(homeEs.includes(">temas aleatorios para investigar</Link>"), "/es: missing body anchor 'temas aleatorios para investigar'");
assert.ok(homeEs.includes('title: "Temas Aleatorios para Investigar"'), "/es: missing POPULAR_TOOLS card 'Temas Aleatorios para Investigar'");

for (const forbidden of ["/random-research-topic-generator", "/es/temas-aleatorios-para-investigar"]) {
  assert.ok(!sitemap.includes(forbidden), `sitemap must not add duplicate URL ${forbidden}`);
}
console.log("PASS homepage / & /es exact-match research-topic anchors, zero duplicate URLs");
