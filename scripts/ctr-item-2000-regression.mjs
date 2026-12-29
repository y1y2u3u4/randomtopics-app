// 2026-12-22 Item #2000 0-new-page CTR optimization regression across 7 untouched surging pages:
// Zero overlap with #1987 (Wave-46 PR #497) and #1997 (PR #499) and all git log -n 15 CTR waves:
//   - /random-animal-generator (GSC §7: random animal generator 1,633 impr 2.2x, 0.8% CTR)
//   - /random-concept-generator (GA4 §4 dual-engine: Google 105(68) +54%, Bing 6(1) 6x)
//   - /random-theme-generator (GSCxBing §4B: give me a theme 643 GSC + 16 Bing, 1.1% CTR)
//   - /random-celebrity-generator (GA4 §4 dual-engine: Google 36(0) NEW, Bing 8(0) NEW)
//   - /this-or-that/christmas (Bing §3B: this or that christmas/holiday edition 94+64 impr)
//   - /es/ruleta-de-numeros (GA4 §3 Bing surge: Bing 25(11) +14)
//   - /conversation (Bing §3B: topics to talk about 50(16) 3.1x, pos 7.0)
// Guardrails: 0 new URLs, 0 ad/CLS changes, Games That Shaped Me intact.
import { titleLength } from './lib/long-title-exceptions.mjs';
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { load } from "./lib/load-typescript.mjs";

const read = (p) => readFileSync(p, "utf8");
const sitemap = load("src/app/sitemap.ts").default;
const sitemapUrls = new Set(sitemap().map((e) => e.url));
const { CONCEPTS } = load("src/lib/generators/concepts.ts");
const { THEMES } = load("src/lib/generators/themes.ts");
const { getThisOrThatCollection } = load("src/data/thisOrThatCollections.ts");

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

// 1. /random-animal-generator
const animalSrc = read("src/app/random-animal-generator/page.tsx");
const animalTitle = extractConst(animalSrc, "TITLE");
const animalDesc = extractConst(animalSrc, "DESCRIPTION");
assert.equal(animalTitle, "Random Animal Generator: 380+ Free Pictures & Fun Facts");
assert.ok(animalTitle.length >= 50 && animalTitle.length <= 58, `/random-animal-generator title len=${animalTitle.length}`);
assert.ok(animalDesc.length >= 140 && animalDesc.length <= 148, `/random-animal-generator desc len=${animalDesc.length}`);
assert.ok(animalSrc.includes('updated="2026-12-22"'), "/random-animal-generator updated date mismatch");

// 2. /random-concept-generator
const conceptSrc = read("src/app/random-concept-generator/page.tsx");
const conceptTitle = extractConst(conceptSrc, "TITLE", { "CONCEPTS.length": CONCEPTS.length });
const conceptDesc = extractConst(conceptSrc, "DESCRIPTION", { "CONCEPTS.length": CONCEPTS.length });
assert.equal(conceptTitle, `Random Concept Generator: ${CONCEPTS.length} Free Art, Story & Game Ideas`);
assert.ok(conceptTitle.length >= 50 && conceptTitle.length <= 58, `/random-concept-generator title len=${conceptTitle.length}`);
assert.ok(conceptDesc.length >= 140 && conceptDesc.length <= 148, `/random-concept-generator desc len=${conceptDesc.length}`);
assert.ok(conceptSrc.includes('updated="2026-12-22"'), "/random-concept-generator updated date mismatch");

// 3. /random-theme-generator
const themeSrc = read("src/app/random-theme-generator/page.tsx");
const themeTitle = extractConst(themeSrc, "TITLE", { "THEMES.length": THEMES.length });
const themeDesc = extractConst(themeSrc, "DESCRIPTION", { "THEMES.length": THEMES.length });
assert.equal(themeTitle, `Random Theme Generator: Give Me a Theme (${THEMES.length}+ Free Ideas)`);
assert.ok(themeTitle.length >= 50 && themeTitle.length <= 58, `/random-theme-generator title len=${themeTitle.length}`);
assert.ok(themeDesc.length >= 140 && themeDesc.length <= 148, `/random-theme-generator desc len=${themeDesc.length}`);
assert.ok(themeDesc.toLowerCase().includes("give me a theme"), "/random-theme-generator desc must cover 'give me a theme'");
assert.ok(themeSrc.includes('updated="2026-12-22"'), "/random-theme-generator updated date mismatch");

// 4. /random-celebrity-generator
const celebSrc = read("src/app/random-celebrity-generator/page.tsx");
const celebTitle = extractConst(celebSrc, "TITLE");
const celebDesc = extractConst(celebSrc, "DESCRIPTION");
assert.equal(celebTitle, "Random Celebrity Generator: Free 160+ Famous People Picker");
assert.ok(celebTitle.length >= 50 && celebTitle.length <= 58, `/random-celebrity-generator title len=${celebTitle.length}`);
assert.ok(celebDesc.length >= 140 && celebDesc.length <= 148, `/random-celebrity-generator desc len=${celebDesc.length}`);
assert.ok(celebSrc.includes('const UPDATED = "2026-12-22"'), "/random-celebrity-generator updated date mismatch");

// 5. /this-or-that/christmas
const xmasTot = getThisOrThatCollection("christmas");
assert.equal(xmasTot.title, "This or That Christmas Edition: 48 Free Holiday Questions");
assert.ok(xmasTot.title.length >= 50 && xmasTot.title.length <= 58, `/this-or-that/christmas title len=${xmasTot.title.length}`);
assert.ok(xmasTot.description.length >= 140 && xmasTot.description.length <= 148, `/this-or-that/christmas desc len=${xmasTot.description.length}`);
assert.ok(xmasTot.description.toLowerCase().includes("holiday edition"), "/this-or-that/christmas desc must cover 'holiday edition'");

// 6. /es/ruleta-de-numeros
const ruletaSrc = read("src/app/es/ruleta-de-numeros/page.tsx");
const ruletaTitle = extractConst(ruletaSrc, "TITLE");
const ruletaDesc = extractConst(ruletaSrc, "DESCRIPTION");
assert.equal(ruletaTitle, "Ruleta de Números Gratis Online: 1 al 100 (Sin Registro)");
assert.ok(ruletaTitle.length >= 50 && ruletaTitle.length <= 58, `/es/ruleta-de-numeros title len=${ruletaTitle.length}`);
assert.ok(ruletaDesc.length >= 140 && ruletaDesc.length <= 148, `/es/ruleta-de-numeros desc len=${ruletaDesc.length}`);
assert.ok(ruletaSrc.includes('updated="2026-12-22"'), "/es/ruleta-de-numeros updated date mismatch");

// 7. /conversation
const convSrc = read("src/app/conversation/page.tsx");
const convTitle = extractConst(convSrc, "TITLE");
const convDesc = extractConst(convSrc, "DESCRIPTION");
assert.equal(convTitle, "Random Conversation Generator: 320 Topics to Talk About, Free, No Sign-Up");
assert.ok(titleLength(convTitle) >= 50 && titleLength(convTitle) <= 58, `/conversation title len=${titleLength(convTitle)}`);
assert.ok(convDesc.length >= 140 && convDesc.length <= 148, `/conversation desc len=${convDesc.length}`);
assert.ok(convDesc.toLowerCase().includes("topics to talk about"), "/conversation desc must cover 'topics to talk about'");

// Uniqueness + sitemap + guardrails
const allTitles = [animalTitle, conceptTitle, themeTitle, celebTitle, xmasTot.title, ruletaTitle, convTitle];
assert.equal(new Set(allTitles.map((t) => t.toLowerCase())).size, 7, "All 7 Item #2000 titles must be unique");
for (const t of allTitles) {
  assert.ok(!t.includes("| RandomTopics") && !t.includes("| Random Topics"), `Must not append brand suffix: ${t}`);
}
for (const path of [
  "/random-animal-generator",
  "/random-concept-generator",
  "/random-theme-generator",
  "/random-celebrity-generator",
  "/this-or-that/christmas",
  "/es/ruleta-de-numeros",
  "/conversation",
]) {
  assert.ok(sitemapUrls.has(`https://randomtopics.app${path}`), `${path} missing from sitemap`);
}

// Guardrails: Mediavine + ads.txt + Games That Shaped Me rename guardrail
const layoutSrc = read("src/app/layout.tsx");
assert.ok(layoutSrc.includes("//scripts.mediavine.com/tags/51520d4c-eae4-4841-abd8-a6bdbba1f11d.js"), "Mediavine tag must stay intact");
assert.ok(!existsSync("public/ads.txt"), "public/ads.txt must stay absent");
assert.ok(!existsSync("src/app/my-9-games"), "Games That Shaped Me rename guardrail intact");

console.log(
  `PASS Item #2000 CTR (7 untouched surging pages): /random-animal-generator (${animalTitle.length}/${animalDesc.length}), /random-concept-generator (${conceptTitle.length}/${conceptDesc.length}), /random-theme-generator (${themeTitle.length}/${themeDesc.length}), /random-celebrity-generator (${celebTitle.length}/${celebDesc.length}), /this-or-that/christmas (${xmasTot.title.length}/${xmasTot.description.length}), /es/ruleta-de-numeros (${ruletaTitle.length}/${ruletaDesc.length}), /conversation (${convTitle.length}/${convDesc.length}) OK`,
);
