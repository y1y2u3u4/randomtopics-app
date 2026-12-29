// 2026-12-24 Item #2132 Dual-Engine CTR & Internal-Link Boost regression:
// Verifies strict 0-new-page optimization across the 5 unlocked surging targets:
//   1. /my-9-characters
//   2. /random-marvel-character-generator
//   3. /random-website-generator
//   4. /family-feud-game-maker
//   5. /fr/idees-de-mime
// Guardrails: sitemap size and uniqueness, Mediavine tag intact, public/ads.txt absent,
// rename guardrail intact, no edits to locked URLs, SSR internal links wired from unlocked hubs.
import { titleLength } from './lib/long-title-exceptions.mjs';
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { assertSitemap } from "./lib/assert-sitemap.mjs";
import { load } from "./lib/load-typescript.mjs";

const read = (p) => readFileSync(p, "utf8");
const sitemap = load("src/app/sitemap.ts").default;
const sitemapEntries = sitemap();
const sitemapUrls = new Set(sitemapEntries.map((e) => e.url));
const { MARVEL_CHARACTERS } = load("src/lib/generators/marvel.ts");
const { CURATED_WEBSITES } = load("src/data/randomWebsites.ts");
const { FR_CHARADES } = load("src/data/frenchTopics.ts");
const { tryNextFor } = load("src/lib/localePageRegistry.ts");

assertSitemap(sitemapEntries);

const frCount = FR_CHARADES.reduce((n, g) => n + g.topics.length, 0);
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

// 1. /my-9-characters
const charsSrc = read("src/app/my-9-characters/page.tsx");
const charsTitle = extractConst(charsSrc, "TITLE");
const charsDesc = extractConst(charsSrc, "DESCRIPTION");
assert.ok(titleLength(charsTitle) >= 52 && titleLength(charsTitle) <= 60, `/my-9-characters title len=${titleLength(charsTitle)}`);
assert.ok(charsDesc.length >= 140 && charsDesc.length <= 155, `/my-9-characters desc len=${charsDesc.length}`);
assert.ok(charsDesc.toLowerCase().includes("put 9 characters you like"), "/my-9-characters desc missing primary query");
assert.ok(charsDesc.toLowerCase().includes("no sign-up") && charsDesc.toLowerCase().includes("no watermark"), "/my-9-characters desc missing CTR hooks");
assert.ok(charsSrc.includes('aria-label="Quick 3x3 preset jumps"'), "/my-9-characters missing preset jump pills");
assert.ok(!/my-9-games|my\s*(?:9|nine)\s*games|my9games/i.test(charsSrc), "/my-9-characters rename guardrail violated");

// 2. /random-marvel-character-generator
const marvelSrc = read("src/app/random-marvel-character-generator/page.tsx");
const marvelTitle = extractConst(marvelSrc, "TITLE", { TOTAL: MARVEL_CHARACTERS.length });
const marvelDesc = extractConst(marvelSrc, "DESCRIPTION", { TOTAL: MARVEL_CHARACTERS.length });
assert.ok(titleLength(marvelTitle) >= 52 && titleLength(marvelTitle) <= 60, `/random-marvel-character-generator title len=${titleLength(marvelTitle)}`);
assert.ok(marvelDesc.length >= 140 && marvelDesc.length <= 155, `/random-marvel-character-generator desc len=${marvelDesc.length}`);
assert.ok((marvelSrc.match(/question:\s*"/g) || []).length >= 8, "/random-marvel-character-generator FAQ count too low");

// 3. /random-website-generator
const webSrc = read("src/app/random-website-generator/page.tsx");
const webTitle = extractConst(webSrc, "TITLE", { "CURATED_WEBSITES.length": CURATED_WEBSITES.length });
const webDesc = extractConst(webSrc, "DESCRIPTION", { "CURATED_WEBSITES.length": CURATED_WEBSITES.length });
assert.ok(webTitle.length >= 52 && webTitle.length <= 60, `/random-website-generator title len=${webTitle.length}`);
assert.ok(webDesc.length >= 140 && webDesc.length <= 155, `/random-website-generator desc len=${webDesc.length}`);

// 4. /family-feud-game-maker
const feudSrc = read("src/app/family-feud-game-maker/page.tsx");
const feudTitle = extractConst(feudSrc, "TITLE");
const feudDesc = extractConst(feudSrc, "DESCRIPTION");
assert.ok(feudTitle.length >= 52 && feudTitle.length <= 60, `/family-feud-game-maker title len=${feudTitle.length}`);
assert.ok(feudDesc.length >= 140 && feudDesc.length <= 155, `/family-feud-game-maker desc len=${feudDesc.length}`);
assert.ok(feudSrc.includes("Host quick-start:"), "/family-feud-game-maker missing host quick-start block");

// 5. /fr/idees-de-mime
const frMod = load("src/app/fr/idees-de-mime/page.tsx");
const frSrc = read("src/app/fr/idees-de-mime/page.tsx");
const frTitle = frMod.metadata?.title?.absolute;
const frDesc = frMod.metadata?.description;
assert.ok(frTitle && frTitle.length >= 52 && frTitle.length <= 60, `/fr/idees-de-mime title len=${frTitle?.length}: ${frTitle}`);
assert.ok(frDesc && frDesc.length >= 140 && frDesc.length <= 155, `/fr/idees-de-mime desc len=${frDesc?.length}: ${frDesc}`);
assert.ok(frTitle.includes(String(frCount)), `/fr/idees-de-mime title must include count ${frCount}`);
assert.ok(frSrc.includes("tryNext={tryNextFor(\"fr\", path)}"), "/fr/idees-de-mime must render tryNext chips");

// All 5 present in sitemap
for (const p of [
  "/my-9-characters",
  "/random-marvel-character-generator",
  "/random-website-generator",
  "/family-feud-game-maker",
  "/fr/idees-de-mime",
]) {
  assert.ok(sitemapUrls.has(`https://randomtopics.app${p}`), `${p} missing from sitemap`);
}

// Inbound SSR links from unlocked hubs
assert.ok(read("src/app/random-superpower-generator/page.tsx").includes('"/random-marvel-character-generator"'), "superpower hub missing marvel link");
assert.ok(read("src/app/random-pokemon-generator/page.tsx").includes('"/random-marvel-character-generator"'), "pokemon hub missing marvel link");
assert.ok(read("src/app/pictionary-word-generator/page.tsx").includes('"/family-feud-game-maker"'), "pictionary hub missing family-feud link");
assert.ok(read("src/app/random-category-generator/page.tsx").includes('"/family-feud-game-maker"'), "category hub missing family-feud link");
assert.ok(read("src/app/random-category-generator/page.tsx").includes('"/random-website-generator"'), "category hub missing random-website link");
assert.ok(tryNextFor("fr", "/fr/question-du-jour").some((t) => t.href === "/fr/idees-de-mime"), "FR tryNext must link to /fr/idees-de-mime");

// llms.txt freshness + coverage
const llms = read("public/llms.txt");
const llmsUpdatedMatch = llms.match(/Updated:\s*(\d{4}-\d{2}-\d{2})/);
assert.ok(llmsUpdatedMatch && llmsUpdatedMatch[1] >= "2026-12-24", `public/llms.txt Updated date must be >= 2026-12-24, got ${llmsUpdatedMatch?.[1]}`);
assert.ok(llms.includes("/random-marvel-character-generator"), "llms.txt missing /random-marvel-character-generator");
assert.ok(llms.includes("/fr/idees-de-mime"), "llms.txt missing /fr/idees-de-mime");

// Ad & rename guardrails
assert.ok(read("src/app/layout.tsx").includes("51520d4c-eae4-4841-abd8-a6bdbba1f11d.js"), "Mediavine tag missing");
assert.ok(!existsSync("public/ads.txt"), "public/ads.txt must remain absent");
assert.ok(!existsSync("src/app/my-9-games"), "src/app/my-9-games must remain absent");

console.log(
  `PASS Item #2132 dual-engine CTR boost: /my-9-characters (${charsTitle.length}/${charsDesc.length}), /random-marvel-character-generator (${marvelTitle.length}/${marvelDesc.length}), /random-website-generator (${webTitle.length}/${webDesc.length}), /family-feud-game-maker (${feudTitle.length}/${feudDesc.length}), /fr/idees-de-mime (${frTitle.length}/${frDesc.length}), sitemap=${sitemapEntries.length}`,
);
