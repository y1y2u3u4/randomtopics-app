// 2026-12-21 Item #1970 Wave-47: 0-new-page high-impression low-CTR Wave 2
// (+791.8 weekly potential clicks from bing-diff/2026-12-21.md §5 & §7) +
// in-place enhancement on /bracket-maker (printable & random bracket generator).
import { titleLength } from './lib/long-title-exceptions.mjs';
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { load } from "./lib/load-typescript.mjs";

const read = (p) => readFileSync(p, "utf8");
const { CHARADES_WORDS, CHARADES_CATEGORIES } = load("src/data/charades.ts");
const sitemap = load("src/app/sitemap.ts").default;
const sitemapUrls = new Set(sitemap().map((e) => e.url));

const PAGES = [
  {
    route: "/wu-tang-name-generator",
    file: "src/app/wu-tang-name-generator/page.tsx",
    expectedTitle: "Wu Tang Name Generator: Your Clan Name — Free, No Sign-Up",
    expectedDesc:
      "Type any name or roll random for a Wu-Tang Clan alias (25,500 combos) with origin legend, 1-click copy & 1080×1350 PNG card. Free, no sign-up.",
    needles: [
      'heading={["Wu Tang Name Generator:", "Free Classic Wu-Tang Clan Name (1-Click Copy)"]}',
      "Can I copy my classic Wu Tang Clan name in 1 click for free?",
      'updated="2026-12-21"',
    ],
  },
  {
    route: "/charades",
    file: "src/app/charades/page.tsx",
    expectedTitle: `Charades Generator: ${CHARADES_WORDS.length} Free Words, Timer & Printable, No Sign-Up`,
    expectedDesc: `Instant free charades generator: ${CHARADES_WORDS.length} actable words in ${CHARADES_CATEGORIES.length} categories (kids & adults) with hide-word timer, team scores & printable cards. No login.`,
    needles: [
      'Charades <span className="gradient-text">Generator</span>: {CHARADES_WORDS.length} Free Random Words',
      "clean, popup-free screen. No login.",
      'dateModified: "2026-12-21"',
    ],
  },
  {
    route: "/last-name-generator",
    file: "src/app/last-name-generator/page.tsx",
    expectedTitle: "Last Name Generator: 485 Real Surnames & Meanings (Free)",
    expectedDesc:
      "Free last name generator: roll 1–20 of 485 real surnames across 22 origins (Irish, Italian, Japanese & more) with meanings & 1-click copy. No login.",
    needles: [
      'heading={["Last Name Generator:", "Free 485+ Random Surnames by Origin & Meaning"]}',
      "Roll 1–20 real random last names in 1 click",
      'updated="2026-12-21"',
    ],
  },
  {
    route: "/nickname-generator",
    file: "src/app/nickname-generator/page.tsx",
    expectedTitle: "Nickname Generator: 150 Free Cute, Cool & Gaming Ideas",
    expectedDesc:
      "Free nickname generator: roll 150 cute, cool, funny, gaming & BFF picks—or type any name for 50 custom nicknames. 1-click copy, free, no login.",
    needles: [
      'heading={["Nickname Generator:", "150+ Free Nickname Ideas & Custom Name Maker"]}',
      "Find a catchy nickname fast",
      'const UPDATED = "2026-12-21";',
    ],
  },
  {
    route: "/random-country-generator",
    file: "src/app/random-country-generator/page.tsx",
    expectedTitle: "Random Country Generator: Pick 1–20 of 195 Flags (Free)",
    expectedDesc:
      "Free random country generator: pick 1–20 of 195 UN countries in 1 click with flag, capital, world map & 6-continent filter. No repeats, no login.",
    needles: [
      'heading={["Random Country Generator:", "Pick 1–20 of 195 Countries, Flags & Map"]}',
      "Pick 1 to 20 random countries in 1 click from all 195 UN nations",
      'updated="2026-12-21"',
    ],
  },
  {
    route: "/es/conversation",
    file: "src/app/es/conversation/page.tsx",
    expectedTitle: "Temas de Conversación: 320 Preguntas Gratis, Sin Registro",
    expectedDesc:
      "Genera 320 temas de conversación gratis en 1 clic: 16 categorías para pareja, amigos, citas o WhatsApp con tarjeta PNG 1080×1350. Sin registro.",
    needles: [
      'title="Temas de Conversación Gratis: 320 Ideas para Hablar"',
      "Pulsa Generar para sacar al instante uno de 320 temas de conversación en español",
      'dateModified: "2026-12-21"',
    ],
  },
  {
    route: "/bracket-maker",
    file: "src/app/bracket-maker/page.tsx",
    expectedTitle: "Bracket Maker: Free Printable & Random Bracket Generator",
    expectedDesc:
      "Free printable & random bracket generator for 2–64 teams: single or double elimination tournament brackets, 1-click Print/PDF & live share link.",
    needles: [
      'heading={["Bracket Maker:", "Free Printable & Random Tournament Bracket Generator"]}',
      "Printable bracket generator (1-click Print &amp; Save as PDF)",
      "Random bracket generator: single vs. double elimination",
      "How do I use this as a printable bracket generator or save a bracket as PDF?",
      "Does it support single elimination and double elimination?",
      'updated="2026-12-22"',
    ],
  },
];

// Strict 0 new pages guardrail
for (const forbidden of [
  "src/app/printable-bracket-generator",
  "src/app/random-bracket-generator",
  "src/app/wu-tang-clan-name-generator",
  "src/app/charades-word-generator",
]) {
  assert.ok(!existsSync(forbidden), `Strict 0 new pages: ${forbidden} must not exist`);
}

const BANNED_NAME = /my-9-games|my\s*(?:9|nine)\s*games|my9games/i;
const BANNED_YMYL = /\b(medical advice|diagnose|prescription|tax advice|legal advice|investment advice)\b/i;
const BANNED_AD = /popunder|adsterra|adsbygoogle|doubleclick\.net|googlesyndication/i;

for (const page of PAGES) {
  const src = read(page.file);
  const mod = load(page.file);
  const title = mod.metadata?.title?.absolute;
  const desc = mod.metadata?.description;
  assert.equal(title, page.expectedTitle, `${page.route} title mismatch`);
  assert.equal(desc, page.expectedDesc, `${page.route} description mismatch`);
  assert.ok(titleLength(title) >= 50 && titleLength(title) <= 58, `${page.route} title length ${titleLength(title)} out of 50-58`);
  assert.ok(desc.length >= 140 && desc.length <= 148, `${page.route} desc length ${desc.length} out of 140-148`);
  assert.ok(!title.includes("| RandomTopics") && !title.includes("| Random Topics"), `${page.route} title must not append brand suffix`);
  assert.ok(src.includes("rollback"), `${page.route} missing rollback comment`);
  for (const needle of page.needles) {
    assert.ok(src.includes(needle), `${page.route} missing "${needle}"`);
  }
  assert.doesNotMatch(src, BANNED_NAME, `${page.route} contains banned My 9 Games reference`);
  assert.doesNotMatch(src, BANNED_YMYL, `${page.route} contains banned YMYL copy`);
  assert.doesNotMatch(src, BANNED_AD, `${page.route} contains banned ad pattern`);
  assert.ok(sitemapUrls.has(`https://randomtopics.app${page.route}`), `${page.route} missing from sitemap`);
  console.log(`Wave-47 OK: ${page.route} (${title.length}/${desc.length})`);
}

// Mediavine + ads.txt guardrails intact
const layoutSrc = read("src/app/layout.tsx");
assert.ok(layoutSrc.includes("51520d4c-eae4-4841-abd8-a6bdbba1f11d.js"), "Mediavine tag missing from layout.tsx");
assert.ok(!existsSync("public/ads.txt"), "public/ads.txt must stay absent");

console.log("PASS Wave-47 Item #1970 regression OK (7 CTR/enhanced pages)");
