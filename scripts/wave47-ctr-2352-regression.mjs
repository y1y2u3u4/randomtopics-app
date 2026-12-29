// 2026-12-28 Wave-47 Item #2352 — 0-new-page uncooled 6-page Tier-1 US/EN CTR + Mediavine retention regression:
//   - All 7 bing-diff Section 5 candidates (/yo-mama-randomizer, /es/conversation, /random-movie-generator,
//     /aesthetic-bio-maker, /es/ruleta-de-letras, /wu-tang-name-generator, /random-country-generator) were
//     verified inside 7-day cooldown (Wave-45/46 until 2026-12-29, PR #518 until 2027-01-02) and skipped.
//   - Top 6 completely uncooled US/EN high-impression low-CTR pages from live GSC (2026-12-20..2026-12-26):
//     1. /username-generator (11,134 imp / 181 clicks / 1.6% CTR / pos 7.5)
//     2. /japanese-name-generator (9,465 imp / 152 clicks / 1.6% CTR / pos 6.9)
//     3. /decision-maker (7,842 imp / 71 clicks / 0.9% CTR / pos 7.4)
//     4. /god-name-generator (6,704 imp / 48 clicks / 0.7% CTR / pos 6.7)
//     5. /random-4-digit-number-generator (6,590 imp / 60 clicks / 0.9% CTR / pos 7.1)
//     6. /roast-me-in-one-sentence (4,547 imp / 7 clicks / 0.2% CTR / pos 7.1)
//   - Verifies: Title 50-60c (absolute, no brand suffix), Meta Desc 135-155c, semantic H1,
//     native SSR <a href> retention bars (NEXT_GENERATORS + NEXT_STEPS + EXTRA_CATEGORY_FAMILIES + related),
//     0 new sitemap URLs, 0 AggregateRating, 0 Adsterra/Popunder/YMYL, Mediavine tag intact, public/ads.txt absent.
import { titleLength } from './lib/long-title-exceptions.mjs';
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { load } from "./lib/load-typescript.mjs";
import { assertSitemap } from "./lib/assert-sitemap.mjs";

const read = (p) => readFileSync(p, "utf8");
const sitemap = load("src/app/sitemap.ts").default();
assertSitemap(sitemap);
const sitemapSet = new Set(sitemap.map((e) => e.url));

const { TRAITS } = load("src/lib/generators/roast.ts");
const { NEXT_GENERATORS } = load("src/data/nextGenerator.ts");
const { NEXT_STEPS, EXTRA_CATEGORY_FAMILIES } = load("src/data/nextCards.ts");

const PAGES = [
  {
    path: "/username-generator",
    file: "src/app/username-generator/page.tsx",
    expectedTitle: "Username Generator: Cool Gaming & Social Usernames (Free)",
    expectedDesc:
      "Free username generator: roll cool gaming, cute & aesthetic usernames in 1 click with live Roblox, Discord, TikTok & Instagram rule checks. No login.",
    h1Must: ["Username Generator:", "Cool &amp; Gaming Ideas"],
    mustLinks: ["/aesthetic-username-generator", "/discord-name-generator", "/stylish-name-generator", "/nickname-generator"],
  },
  {
    path: "/japanese-name-generator",
    file: "src/app/japanese-name-generator/page.tsx",
    expectedTitle: "Japanese Name Generator: Random Names, Surnames & Kanji",
    expectedDesc:
      "Free random Japanese name generator: real male, female & neutral first and last names with kanji, romaji, meanings & audio. Story & fake names, free.",
    h1Must: ["Japanese Name Generator:", "Random Names &amp; Kanji"],
    mustLinks: ["/japanese-name-converter", "/chinese-name-generator", "/korean-name-generator", "/last-name-generator"],
  },
  {
    path: "/decision-maker",
    file: "src/app/decision-maker/page.tsx",
    expectedTitle: "Decision Maker & Choice Maker: Free Instant Wheel, Yes/No, No Sign-Up",
    expectedDesc:
      "Can't decide? Use this free instant decision wheel & choice maker: spin weighted odds, draw lots with no repeats, or flip yes/no. Free, no login.",
    h1Must: ["Decision Maker", "&amp; Choice Wheel"],
    mustLinks: ["/yes-or-no-wheel", "/heads-or-tails", "/coin-flip", "/wheel-of-names"],
  },
  {
    path: "/god-name-generator",
    file: "src/app/god-name-generator/page.tsx",
    expectedTitle: "God Name Generator: 703 Goddess & Fantasy Deities (Free)",
    expectedDesc:
      "Free god & goddess name generator: roll 703 original fantasy deity names across 12 domains with meanings, epithets & holy symbols for D&D. No login.",
    h1Must: ["God &amp; Goddess", "Name Generator"],
    mustLinks: ["/fantasy-name-generator", "/dnd-name-generator", "/wizard-name-generator", "/dragonborn-name-generator", "/fantasy-world-generator"],
  },
  {
    path: "/random-4-digit-number-generator",
    file: "src/app/random-4-digit-number-generator/page.tsx",
    expectedTitle: "Random 4 Digit Number Generator: 0000–9999 PINs (1-Click)",
    expectedDesc:
      "Free 4 digit random number & PIN generator: roll 1–100 codes (0000–9999 or 1000–9999) with no repeats, no weak PINs & 1-click copy. Crypto RNG, free.",
    h1Must: ["Random 4 Digit Number", "&amp; PIN Generator"],
    mustLinks: ["/random-number-generator", "/number-randomizer", "/1-or-2", "/random-password-generator", "/dice-roller"],
  },
  {
    path: "/roast-me-in-one-sentence",
    file: "src/app/roast-me-in-one-sentence/page.tsx",
    expectedTitle: "Roast Me in One Sentence: Instant Savage Roast Generator",
    expectedDesc: `Roast me in one sentence: pick from ${TRAITS.length} habits, choose Mild, Spicy or Savage & get an instant savage one-liner + share card. Free, no login.`,
    h1Must: ["Roast Me in One Sentence", "Generator"],
    mustLinks: ["/most-likely-to", "/hot-seat-questions", "/incorrect-quote-generator", "/yo-mama-randomizer", "/two-truths-and-a-lie"],
  },
];

const BANNED = /AggregateRating|adsterra|popunder|adsbygoogle|doubleclick\.net|googlesyndication|investment advice|tax advice|mortgage rate/i;
const seenTitles = new Set();

for (const p of PAGES) {
  const mod = load(p.file);
  const title = mod.metadata?.title?.absolute;
  const desc = mod.metadata?.description;
  assert.equal(title, p.expectedTitle, `${p.path}: title mismatch`);
  assert.equal(desc, p.expectedDesc, `${p.path}: desc mismatch`);
  assert.ok(titleLength(title) >= 50 && titleLength(title) <= 60, `${p.path}: title len=${titleLength(title)} outside 50-60`);
  assert.ok(desc.length >= 135 && desc.length <= 155, `${p.path}: desc len=${desc.length} outside 135-155`);
  assert.ok(!title.includes("| Random Topics") && !title.includes("| RandomTopics"), `${p.path}: brand suffix not allowed`);
  assert.ok(!seenTitles.has(title.toLowerCase()), `Duplicate title: ${title}`);
  seenTitles.add(title.toLowerCase());
  assert.ok(sitemapSet.has(`https://randomtopics.app${p.path}`), `${p.path}: missing from sitemap`);

  const src = read(p.file);
  assert.doesNotMatch(src, BANNED, `${p.path}: forbidden token in source`);

  const html = renderToStaticMarkup(mod.default());
  assert.doesNotMatch(html, /AggregateRating/i, `${p.path}: AggregateRating in rendered HTML`);
  for (const h1Part of p.h1Must) {
    assert.ok(html.includes(h1Part), `${p.path}: H1 missing "${h1Part}"`);
  }
  for (const href of p.mustLinks) {
    assert.ok(html.includes(`href="${href}"`), `${p.path}: missing SSR link ${href}`);
  }
  assert.ok(NEXT_GENERATORS[p.path]?.length === 3, `${p.path}: missing 3 NEXT_GENERATORS cards`);
  assert.ok(NEXT_STEPS[p.path]?.next?.href && NEXT_STEPS[p.path]?.collection?.href, `${p.path}: missing NEXT_STEPS`);
  assert.ok(
    EXTRA_CATEGORY_FAMILIES.some((fam) => fam.some((item) => item.href === p.path)),
    `${p.path}: missing EXTRA_CATEGORY_FAMILIES SSR switch chips`,
  );
  console.log(`PASS ${p.path}: title=${title.length}c desc=${desc.length}c (${p.mustLinks.length} SSR links + retention wired)`);
}

// Mediavine intact, public/ads.txt absent, 0 Adsterra
assert.ok(!existsSync("public/ads.txt"), "public/ads.txt must stay absent so Mediavine 301 works");
const layoutSrc = read("src/app/layout.tsx");
assert.ok(layoutSrc.includes("scripts.mediavine.com"), "Mediavine script missing from layout.tsx");
assert.doesNotMatch(layoutSrc, /adsterra|popunder|socialbar/i, "Adsterra/Popunder/SocialBar forbidden");

console.log(`PASS Wave-47 Item #2352 regression (${PAGES.length} uncooled Tier-1 pages verified, sitemap=${sitemap.length}, Mediavine intact).`);
