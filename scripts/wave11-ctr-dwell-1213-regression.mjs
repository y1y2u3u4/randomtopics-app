// 2026-12-13 Wave-11 high-impression low-CTR 5-page rescue & dwell reinforcement regression:
// 1) All 5 pages verified for title <=58 chars (title.absolute), description 140-148 chars (<=148),
//    front-loaded core query + Free/Instant/No-login hooks, and cross-page links to hub pages:
//    - /heads-or-tails
//    - /my-9-manga
//    - /decision-maker
//    - /random-country-generator
//    - /random-date-generator
// 2) Dwell & PV/visit reinforcement:
//    - All 5 pages mounted in NEXT_GENERATORS (full-page <a> cross-navigation to boost Mediavine impressions & dwell)
//    - NineGridMaker dispatches NEXT_GENERATOR_RESULT_EVENT on first pick
//    - RandomDateGenerator includes post-result Roll again, Quick range presets, and Recent draws history
//    - Bidirectional links from /scattergories-list-generator & /wheel-of-names back to Wave-11 pages
// 3) Guardrails: 0 new pages, Mediavine script & /ads.txt 301 intact, 0 Adsterra/Popunder.
import { titleLength } from './lib/long-title-exceptions.mjs';
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { load } from "./lib/load-typescript.mjs";

const read = (p) => readFileSync(p, "utf8");

const extractConst = (src, name) => {
  const m = src.match(new RegExp(`const ${name} =\\s*(?:"([^"]+)"|\\n\\s*"([^"]+)");`, "s"));
  assert.ok(m, `Missing const ${name}`);
  return m[1] ?? m[2];
};

const { NEXT_GENERATORS } = load("src/data/nextGenerator.ts");

const pages = [
  {
    path: "/heads-or-tails",
    file: "src/app/heads-or-tails/page.tsx",
    startsWith: "Heads or Tails",
    titleHooks: ["Free", "Online", "50/50", "Coin Flip", "No Login"],
    descHooks: ["heads or tails", "free online", "50/50", "1 click", "best of 3/5/7", "no signup"],
    relatedHrefs: ["/decision-maker", "/wheel-of-names", "/scattergories-list-generator", "/question-of-the-day"],
    nextHrefs: ["/decision-maker", "/wheel-of-names", "/scattergories-list-generator"],
  },
  {
    path: "/my-9-manga",
    file: "src/app/my-9-manga/page.tsx",
    startsWith: "My 9 Manga",
    titleHooks: ["Grid Maker", "Free 3x3", "Manga Chart"],
    descHooks: ["My 9 Manga", "#my9manga", "3x3 grid & chart maker", "HD PNG", "no watermark", "no login"],
    relatedHrefs: ["/my-9-anime", "/wheel-of-names", "/question-of-the-day", "/scattergories-list-generator"],
    nextHrefs: ["/my-9-anime", "/wheel-of-names", "/question-of-the-day"],
  },
  {
    path: "/decision-maker",
    file: "src/app/decision-maker/page.tsx",
    startsWith: "Decision Maker",
    titleHooks: ["Free", "Instant", "Wheel", "Yes/No"],
    descHooks: ["Can't decide?", "free instant decision wheel", "no repeats", "no login"],
    relatedHrefs: ["/heads-or-tails", "/wheel-of-names", "/scattergories-list-generator", "/question-of-the-day"],
    nextHrefs: ["/heads-or-tails", "/wheel-of-names", "/scattergories-list-generator"],
  },
  {
    path: "/random-country-generator",
    file: "src/app/random-country-generator/page.tsx",
    startsWith: "Random Country Generator",
    titleHooks: ["Pick 1–20 of 195 Flags", "195 Flags (Free)"],
    descHooks: ["random country generator", "1–20", "195", "continent filter", "flag, capital, world map", "no login"],
    relatedHrefs: ["/random-date-generator", "/wheel-of-names", "/question-of-the-day", "/scattergories-list-generator"],
    nextHrefs: ["/random-city-generator", "/random-date-generator", "/question-of-the-day"],
  },
  {
    path: "/random-date-generator",
    file: "src/app/random-date-generator/page.tsx",
    startsWith: "Random Date Generator",
    titleHooks: ["1–100 Dates", "Any Range", "No Login"],
    descHooks: ["1-click random date generator", "1–100 dates", "in any range", "Exclude weekends", "no repeats", "CSV", "No login"],
    relatedHrefs: ["/random-country-generator", "/decision-maker", "/wheel-of-names", "/question-of-the-day", "/scattergories-list-generator"],
    nextHrefs: ["/random-country-generator", "/decision-maker", "/wheel-of-names"],
  },
];

const summary = [];
const seenTitles = new Set();

for (const p of pages) {
  const src = read(p.file);
  assert.match(src, /title:\s*\{\s*absolute:\s*TITLE\s*\}/, `${p.path}: must use title.absolute`);
  const title = extractConst(src, "TITLE");
  const desc = extractConst(src, "DESCRIPTION");

  assert.ok(titleLength(title) > 0 && titleLength(title) <= 58, `${p.path}: title ${titleLength(title)}/58: ${title}`);
  assert.ok(desc.length >= 140 && desc.length <= 148, `${p.path}: desc ${desc.length}/140-148: ${desc}`);
  assert.ok(title.startsWith(p.startsWith), `${p.path}: title must start with "${p.startsWith}", got "${title}"`);
  for (const h of p.titleHooks) {
    assert.ok(title.includes(h), `${p.path}: title missing hook "${h}": ${title}`);
  }
  for (const h of p.descHooks) {
    assert.ok(desc.toLowerCase().includes(h.toLowerCase()), `${p.path}: desc missing hook "${h}": ${desc}`);
  }
  const key = title.toLowerCase();
  assert.ok(!seenTitles.has(key), `${p.path}: duplicate title "${title}"`);
  seenTitles.add(key);

  for (const href of p.relatedHrefs) {
    assert.ok(src.includes(`"${href}"`), `${p.path}: missing related cross-link ${href}`);
  }

  const nextCards = NEXT_GENERATORS[p.path]?.map((c) => c.href) ?? [];
  assert.equal(nextCards.length, 3, `${p.path}: NEXT_GENERATORS must have 3 cards`);
  for (const href of p.nextHrefs) {
    assert.ok(nextCards.includes(href), `${p.path}: NEXT_GENERATORS missing ${href}`);
  }

  summary.push(`${p.path}(${title.length}/${desc.length})`);
}

// Dwell UX micro-enhancements
const nineGridSrc = read("src/components/generators/NineGridMaker.tsx");
assert.ok(
  nineGridSrc.includes("window.dispatchEvent(new Event(NEXT_GENERATOR_RESULT_EVENT))"),
  "NineGridMaker must dispatch NEXT_GENERATOR_RESULT_EVENT on cover pick",
);

const dateGenSrc = read("src/components/generators/RandomDateGenerator.tsx");
assert.ok(dateGenSrc.includes("RANGE_PRESETS"), "RandomDateGenerator must include quick range presets");
assert.ok(dateGenSrc.includes("data-date-history"), "RandomDateGenerator must include post-result recent draws history");
assert.ok(dateGenSrc.includes("Roll again"), "RandomDateGenerator must include post-result Roll again button");

// Bidirectional links on hub pages
const scatSrc = read("src/app/scattergories-list-generator/page.tsx");
assert.ok(scatSrc.includes('"/decision-maker"'), "/scattergories-list-generator must link to /decision-maker");
assert.ok(scatSrc.includes('"/heads-or-tails"'), "/scattergories-list-generator must link to /heads-or-tails");

const wheelSrc = read("src/app/wheel-of-names/page.tsx");
assert.ok(wheelSrc.includes('"/heads-or-tails"'), "/wheel-of-names must link to /heads-or-tails");
assert.ok(wheelSrc.includes('"/random-date-generator"'), "/wheel-of-names must link to /random-date-generator");

// Guardrails: Mediavine intact, 0 Adsterra/Popunder, /ads.txt 301 intact
assert.ok(!existsSync("public/ads.txt"), "public/ads.txt must stay absent so Mediavine 301 works");
const layoutSrc = read("src/app/layout.tsx");
assert.ok(layoutSrc.includes("scripts.mediavine.com"), "Mediavine script must remain intact");
assert.ok(!/adsterra|popunder/i.test(layoutSrc), "No Adsterra/Popunder allowed");

console.log(`wave11 ctr+dwell regression ok: ${summary.join(", ")}`);
