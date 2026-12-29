// 2026-12-22 Item #2006 0-new-page Bing+GSC remaining untouched surging/high-impr CTR boost:
// Zero overlap with Wave-46 (#1987 PR #497), Item #1965/#1970/#1978, Item #1997 (PR #499), and Item #2000 (PR #500):
//   - /my-9-grid (GSC §7: put 9 characters you like template 1,251 impr NEW, pos 5.8)
//   - /my-9-characters (GA4 §3/§4 Bing +52 [54 vs 2] & dual-engine surge)
//   - /my-9-anime (GSC §7: put 9 characters you like 1,107 impr NEW, 1.0% CTR, pos 7.9)
//   - /free-fire-name-generator (GA4 §4 dual-engine: Google 30(1) 30x, Bing 8(0) NEW)
//   - /pictionary-word-generator (GSCxBing §4B: pictionary words 377 GSC + 40 Bing NEW; title was 62 > 60)
//   - /presentation-topic-generator (GSC §6: random presentation topics 38 impr landing on /)
// Guardrails: 0 new URLs, 0 ad/CLS changes, Games That Shaped Me rename compliance intact.
import { titleLength } from './lib/long-title-exceptions.mjs';
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { load } from "./lib/load-typescript.mjs";

const read = (p) => readFileSync(p, "utf8");
const sitemap = load("src/app/sitemap.ts").default;
const sitemapUrls = new Set(sitemap().map((e) => e.url));
const { PICTIONARY_WORDS } = load("src/data/pictionary.ts");
const { PURPOSE_GENERATORS } = load("src/data/purposeGenerators.ts");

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

// 1. /my-9-grid (updated by Item #2234 2026-12-26 CTR burst)
const gridSrc = read("src/app/my-9-grid/page.tsx");
const gridTitle = extractConst(gridSrc, "TITLE");
const gridDesc = extractConst(gridSrc, "DESCRIPTION");
assert.equal(gridTitle, "Put 9 Characters You Like Template — 3x3 Grid Maker (Free)");
assert.ok(gridTitle.length >= 50 && gridTitle.length <= 58, `/my-9-grid title len=${gridTitle.length}`);
assert.ok(gridDesc.length >= 140 && gridDesc.length <= 155, `/my-9-grid desc len=${gridDesc.length}`);
assert.ok(gridDesc.toLowerCase().includes("put 9 characters you like template"), "/my-9-grid desc must cover surging query");
assert.ok(gridSrc.includes('updated="2026-12-26"'), "/my-9-grid updated date mismatch");
assert.ok(!/my-9-games|my\s*(?:9|nine)\s*games|my9games/i.test(gridSrc), "/my-9-grid rename guardrail");

// 2. /my-9-characters
const charsSrc = read("src/app/my-9-characters/page.tsx");
const charsTitle = extractConst(charsSrc, "TITLE");
const charsDesc = extractConst(charsSrc, "DESCRIPTION");
assert.equal(charsTitle, "My 9 Characters Template: Free 3x3 Character Grid Maker, No Sign-Up");
assert.ok(titleLength(charsTitle) >= 50 && titleLength(charsTitle) <= 58, `/my-9-characters title len=${titleLength(charsTitle)}`);
assert.ok(charsDesc.length >= 140 && charsDesc.length <= 148, `/my-9-characters desc len=${charsDesc.length}`);
assert.ok(charsDesc.toLowerCase().includes("put 9 characters you like"), "/my-9-characters desc must cover surging query");
assert.ok(charsSrc.includes('updated="2026-12-22"'), "/my-9-characters updated date mismatch");
assert.ok(!/my-9-games|my\s*(?:9|nine)\s*games|my9games/i.test(charsSrc), "/my-9-characters rename guardrail");

// 3. /my-9-anime (updated by Item #2234 2026-12-26 CTR burst)
const animeSrc = read("src/app/my-9-anime/page.tsx");
const animeTitle = extractConst(animeSrc, "TITLE");
const animeDesc = extractConst(animeSrc, "DESCRIPTION");
assert.equal(animeTitle, "Put 9 Anime Characters You Like — 3x3 Anime Grid Maker");
assert.ok(animeTitle.length >= 50 && animeTitle.length <= 58, `/my-9-anime title len=${animeTitle.length}`);
assert.ok(animeDesc.length >= 140 && animeDesc.length <= 155, `/my-9-anime desc len=${animeDesc.length}`);
assert.ok(animeSrc.includes('updated="2026-12-26"'), "/my-9-anime updated date mismatch");
assert.ok(!/my-9-games|my\s*(?:9|nine)\s*games|my9games/i.test(animeSrc), "/my-9-anime rename guardrail");

// 4. /free-fire-name-generator
const ffSrc = read("src/app/free-fire-name-generator/page.tsx");
const ffTitle = extractConst(ffSrc, "TITLE");
const ffDesc = extractConst(ffSrc, "DESCRIPTION");
assert.equal(ffTitle, "Free Fire Name Generator: Stylish FF Symbols (Copy Paste)");
assert.ok(ffTitle.length >= 50 && ffTitle.length <= 58, `/free-fire-name-generator title len=${ffTitle.length}`);
assert.ok(ffDesc.length >= 140 && ffDesc.length <= 148, `/free-fire-name-generator desc len=${ffDesc.length}`);
assert.ok(ffSrc.includes('updated="2026-12-22"'), "/free-fire-name-generator updated date mismatch");

// 5. /pictionary-word-generator
const picSrc = read("src/app/pictionary-word-generator/page.tsx");
const picTitle = extractConst(picSrc, "TITLE", { "PICTIONARY_WORDS.length": PICTIONARY_WORDS.length });
const picDesc = extractConst(picSrc, "DESCRIPTION", { "PICTIONARY_WORDS.length": PICTIONARY_WORDS.length });
assert.equal(picTitle, `Pictionary Word Generator: ${PICTIONARY_WORDS.length} Words + 60s Timer (Free)`);
assert.ok(picTitle.length >= 50 && picTitle.length <= 58, `/pictionary-word-generator title len=${picTitle.length}`);
assert.ok(picDesc.length >= 140 && picDesc.length <= 148, `/pictionary-word-generator desc len=${picDesc.length}`);
assert.ok(picSrc.includes('updated="2026-12-22"'), "/pictionary-word-generator updated date mismatch");

// 6. /presentation-topic-generator
const pres = PURPOSE_GENERATORS.presentation;
assert.equal(pres.metaTitle, "Presentation Topic Generator: Random Presentation Topics");
assert.ok(pres.metaTitle.length >= 50 && pres.metaTitle.length <= 58, `/presentation-topic-generator title len=${pres.metaTitle.length}`);
assert.ok(pres.metaDescription.length >= 140 && pres.metaDescription.length <= 148, `/presentation-topic-generator desc len=${pres.metaDescription.length}`);
assert.ok(pres.metaDescription.toLowerCase().includes("random presentation topics"), "/presentation-topic-generator desc must cover exact query");

// Uniqueness + sitemap + guardrails
const allTitles = [gridTitle, charsTitle, animeTitle, ffTitle, picTitle, pres.metaTitle];
assert.equal(new Set(allTitles.map((t) => t.toLowerCase())).size, 6, "All 6 Item #2006 titles must be unique");
for (const t of allTitles) {
  assert.ok(!t.includes("| RandomTopics") && !t.includes("| Random Topics"), `Must not append brand suffix: ${t}`);
}
for (const path of [
  "/my-9-grid",
  "/my-9-characters",
  "/my-9-anime",
  "/free-fire-name-generator",
  "/pictionary-word-generator",
  "/presentation-topic-generator",
]) {
  assert.ok(sitemapUrls.has(`https://randomtopics.app${path}`), `${path} missing from sitemap`);
}

// Guardrails: Mediavine + ads.txt + Games That Shaped Me rename guardrail
const layoutSrc = read("src/app/layout.tsx");
assert.ok(layoutSrc.includes("//scripts.mediavine.com/tags/51520d4c-eae4-4841-abd8-a6bdbba1f11d.js"), "Mediavine tag must stay intact");
assert.ok(!existsSync("public/ads.txt"), "public/ads.txt must stay absent");
assert.ok(!existsSync("src/app/my-9-games"), "Games That Shaped Me rename guardrail intact");

console.log(
  `PASS Item #2006 CTR (6 untouched Bing+GSC surging pages): /my-9-grid (${gridTitle.length}/${gridDesc.length}), /my-9-characters (${charsTitle.length}/${charsDesc.length}), /my-9-anime (${animeTitle.length}/${animeDesc.length}), /free-fire-name-generator (${ffTitle.length}/${ffDesc.length}), /pictionary-word-generator (${picTitle.length}/${picDesc.length}), /presentation-topic-generator (${pres.metaTitle.length}/${pres.metaDescription.length}) OK`,
);
