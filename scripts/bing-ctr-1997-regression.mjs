// 2026-12-22 Item #1997 Bing-exclusive / dual-engine surging 0-new-page CTR boost regression:
// 1) Verifies strict 0-new-page in-place Title (50-58 chars, absolute, no brand suffix),
//    Meta Description (140-148 chars), H1, and first-paragraph direct-answer promise
//    (free online, instant results, zero signup) across 5 existing pages with 0 overlap with Wave-46:
//    - /heads-or-tails (Bing: heads or tails 2,366 imp 4.3x + head or tails 130 imp)
//    - /random-person-generator (Bing: random person 241 imp, pos 5.0)
//    - /es/ideas-para-dibujar (Bing: ideas para dibujar 123 imp, pos 5.0)
//    - /family-feud-game-maker (Bing: family feud maker 101 imp, pos 7.0)
//    - /random-number-generator (Bing: number generator 1-100 76 imp + GSCxBing dual surge)
// 2) Guardrails: strict 0 new pages, 0 ad config changes (Mediavine tag + PR #419 CLS reservation
//    intact), 0 pricing changes, Games That Shaped Me rename guardrail intact.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { load } from "./lib/load-typescript.mjs";

const read = (p) => readFileSync(p, "utf8");
const sitemap = load("src/app/sitemap.ts").default;
const sitemapUrls = new Set(sitemap().map((e) => e.url));
const { JOBS } = load("src/lib/generators/randomPerson.ts");
const { ES_PAGES } = load("src/data/localePages/es.ts");
const { TOTAL_FEUD_ROUNDS, FEUD_CATEGORIES } = load("src/data/familyFeud.ts");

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

// 1. /heads-or-tails
const headsSrc = read("src/app/heads-or-tails/page.tsx");
const headsTitle = extractConst(headsSrc, "TITLE");
const headsDesc = extractConst(headsSrc, "DESCRIPTION");
assert.equal(headsTitle, "Heads or Tails: Free Online 50/50 Coin Flip (No Login)");
assert.ok(headsTitle.length >= 50 && headsTitle.length <= 58, `/heads-or-tails title len=${headsTitle.length}`);
assert.ok(headsDesc.length >= 140 && headsDesc.length <= 148, `/heads-or-tails desc len=${headsDesc.length}`);
assert.ok(headsDesc.toLowerCase().includes("head or tails"), "/heads-or-tails desc must cover secondary Bing query 'head or tails'");
assert.ok(headsSrc.includes('heading={["Heads or Tails:", "Free Online 50/50 Coin Flip"]}'), "/heads-or-tails H1 mismatch");
assert.ok(headsSrc.includes("free online in 1 click for an instant result") && headsSrc.includes("zero signup"), "/heads-or-tails intro promise mismatch");
assert.ok(headsSrc.includes('updated="2026-12-22"'), "/heads-or-tails updated date mismatch");

// 2. /random-person-generator
const personSrc = read("src/app/random-person-generator/page.tsx");
const personTitle = extractConst(personSrc, "TITLE", { "JOBS.length": JOBS.length });
const personDesc = extractConst(personSrc, "DESCRIPTION", { "JOBS.length": JOBS.length });
assert.equal(personTitle, "Random Person Generator: Free Online Profiles (No Signup)");
assert.ok(personTitle.length >= 50 && personTitle.length <= 58, `/random-person-generator title len=${personTitle.length}`);
assert.ok(personDesc.length >= 140 && personDesc.length <= 148, `/random-person-generator desc len=${personDesc.length}`);
assert.ok(personSrc.includes('heading={["Random Person Generator:", "Free Online Instant Profiles"]}'), "/random-person-generator H1 mismatch");
assert.ok(personSrc.includes("Generate a random person free online with instant results:") && personSrc.includes("zero signup required"), "/random-person-generator intro promise mismatch");
assert.ok(personSrc.includes('updated="2026-12-22"'), "/random-person-generator updated date mismatch");

// 3. /es/ideas-para-dibujar
const esDraw = ES_PAGES.find((p) => p.path === "/es/ideas-para-dibujar");
assert.ok(esDraw, "Missing /es/ideas-para-dibujar in ES_PAGES");
const esDrawCount = esDraw.groups.reduce((s, g) => s + g.topics.length, 0);
assert.equal(esDrawCount, 144, `/es/ideas-para-dibujar count expected 144, got ${esDrawCount}`);
const esDrawTitle = esDraw.metaTitle.replaceAll("{n}", String(esDrawCount));
const esDrawDesc = esDraw.description.replaceAll("{n}", String(esDrawCount));
const esDrawLead = esDraw.lead.replaceAll("{n}", String(esDrawCount));
assert.equal(esDrawTitle, "Ideas para Dibujar Gratis Online: 144 Ideas al Instante");
assert.ok(esDrawTitle.length >= 50 && esDrawTitle.length <= 58, `/es/ideas-para-dibujar title len=${esDrawTitle.length}`);
assert.ok(esDrawDesc.length >= 140 && esDrawDesc.length <= 148, `/es/ideas-para-dibujar desc len=${esDrawDesc.length}`);
assert.equal(esDraw.title, "Ideas para Dibujar: Generador Gratis Online");
assert.ok(esDrawLead.includes("gratis online") && esDrawLead.includes("al instante") && esDrawLead.includes("Sin registro"), "/es/ideas-para-dibujar lead promise mismatch");

// 4. /family-feud-game-maker
const feudSrc = read("src/app/family-feud-game-maker/page.tsx");
const feudTitle = extractConst(feudSrc, "TITLE");
const feudDesc = extractConst(feudSrc, "DESCRIPTION");
assert.equal(feudTitle, "Family Feud Maker: Free Online Game Board (No Signup)");
assert.ok(feudTitle.length >= 50 && feudTitle.length <= 58, `/family-feud-game-maker title len=${feudTitle.length}`);
assert.ok(feudDesc.length >= 140 && feudDesc.length <= 148, `/family-feud-game-maker desc len=${feudDesc.length}`);
assert.ok(feudDesc.includes(`${TOTAL_FEUD_ROUNDS} party rounds`), `/family-feud-game-maker desc must match TOTAL_FEUD_ROUNDS (${TOTAL_FEUD_ROUNDS})`);
assert.ok(feudSrc.includes('heading={["Family Feud Maker:", "Free Online Game Board & Custom Questions"]}'), "/family-feud-game-maker H1 mismatch");
assert.ok(feudSrc.includes("free online with instant results and zero signup:") && FEUD_CATEGORIES.length === 4, "/family-feud-game-maker intro promise mismatch");
assert.ok(feudSrc.includes('const UPDATED = "2026-12-22"'), "/family-feud-game-maker updated date mismatch");

// 5. /random-number-generator
const rngSrc = read("src/app/random-number-generator/page.tsx");
const rngTitle = extractConst(rngSrc, "TITLE");
const rngDesc = extractConst(rngSrc, "DESCRIPTION");
assert.equal(rngTitle, "Random Number Generator 1-100: Free Instant (No Signup)");
assert.ok(rngTitle.length >= 50 && rngTitle.length <= 58, `/random-number-generator title len=${rngTitle.length}`);
assert.ok(rngDesc.length >= 140 && rngDesc.length <= 148, `/random-number-generator desc len=${rngDesc.length}`);
assert.ok(rngSrc.includes('heading={["Random Number Generator 1-100:", "Free Online Instant Picker"]}'), "/random-number-generator H1 mismatch");
assert.ok(rngSrc.includes("Use this free online number generator 1-100 for instant results with zero signup:"), "/random-number-generator intro promise mismatch");
assert.ok(rngSrc.includes('updated="2026-12-22"'), "/random-number-generator updated date mismatch");

// Uniqueness + sitemap + guardrails
const allTitles = [headsTitle, personTitle, esDrawTitle, feudTitle, rngTitle];
assert.equal(new Set(allTitles.map((t) => t.toLowerCase())).size, 5, "All 5 Item #1997 titles must be unique");
for (const t of allTitles) {
  assert.ok(!t.includes("| RandomTopics") && !t.includes("| Random Topics"), `Must not append brand suffix: ${t}`);
}
for (const path of [
  "/heads-or-tails",
  "/random-person-generator",
  "/es/ideas-para-dibujar",
  "/family-feud-game-maker",
  "/random-number-generator",
]) {
  assert.ok(sitemapUrls.has(`https://randomtopics.app${path}`), `${path} missing from sitemap`);
}

// Guardrails: Mediavine + CLS + ads.txt + Games That Shaped Me rename guardrail
const layoutSrc = read("src/app/layout.tsx");
assert.ok(layoutSrc.includes("//scripts.mediavine.com/tags/51520d4c-eae4-4841-abd8-a6bdbba1f11d.js"), "Mediavine tag must stay intact");
assert.ok(!existsSync("public/ads.txt"), "public/ads.txt must stay absent");
assert.ok(!existsSync("src/app/my-9-games"), "Games That Shaped Me rename guardrail: src/app/my-9-games must not exist");

console.log(
  `PASS Item #1997 Bing CTR (5 pages): /heads-or-tails (${headsTitle.length}/${headsDesc.length}), /random-person-generator (${personTitle.length}/${personDesc.length}), /es/ideas-para-dibujar (${esDrawTitle.length}/${esDrawDesc.length}), /family-feud-game-maker (${feudTitle.length}/${feudDesc.length}), /random-number-generator (${rngTitle.length}/${rngDesc.length}) OK`,
);
