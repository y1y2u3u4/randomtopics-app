// 2026-12-01 GSC B-line 5-page regression:
// 1) All 4 high-impression low-CTR pages keep titles <=59 chars and meta descriptions <=155 chars
//    (verifying PR #284 wins on country/wu-tang/word are preserved and /mixtape-for-you is tightened).
// 2) /headcanon-generator (3.3x surging page) has <=59 title, <=155 description, inShort summary,
//    all 6 category templates & example sets, scenario examples, expanded FAQs, and zero duplicate URLs.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { load } from "./lib/load-typescript.mjs";

const read = (p) => readFileSync(p, "utf8");
const sitemap = read("src/app/sitemap.ts");

const wordsEn = load("src/lib/generators/words.ts").WORDS.en.length;
const headcanons = load("src/lib/generators/headcanons.ts").HEADCANONS;

const evalTemplate = (tpl, vars) =>
  tpl.replace(/\$\{([^}]+)\}/g, (_, k) => {
    if (!(k in vars)) throw new Error(`Unknown template var: ${k}`);
    return String(vars[k]);
  });

const extractConst = (src, name, vars = {}) => {
  const m = src.match(new RegExp(`const ${name} =\\s*(?:"([^"]+)"|\`([^\`]+)\`);`, "s"));
  assert.ok(m, `Missing const ${name}`);
  return m[1] ?? evalTemplate(m[2], vars);
};

const ctrPages = [
  {
    path: "/random-country-generator",
    file: "src/app/random-country-generator/page.tsx",
    vars: {},
    startsWith: "Random Country Generator",
  },
  {
    path: "/wu-tang-name-generator",
    file: "src/app/wu-tang-name-generator/page.tsx",
    vars: {},
    startsWith: "Wu Tang Name Generator",
  },
  {
    path: "/random-word-generator",
    file: "src/app/random-word-generator/page.tsx",
    vars: { "WORDS.en.length": wordsEn },
    startsWith: "Random Word Generator",
  },
  {
    path: "/mixtape-for-you",
    file: "src/app/mixtape-for-you/page.tsx",
    vars: {},
    startsWith: "Mixtape for You",
  },
  {
    path: "/headcanon-generator",
    file: "src/app/headcanon-generator/page.tsx",
    vars: { "HEADCANONS.length": headcanons.length },
    startsWith: "Character Headcanon Generator",
  },
];

for (const p of ctrPages) {
  const src = read(p.file);
  const title = extractConst(src, "TITLE", p.vars);
  const desc = extractConst(src, "DESCRIPTION", p.vars);
  assert.ok(title.length > 0 && title.length <= 59, `${p.path}: title ${title.length}/59: ${title}`);
  assert.ok(desc.length > 0 && desc.length <= 155, `${p.path}: desc ${desc.length}/155: ${desc}`);
  assert.ok(title.startsWith(p.startsWith), `${p.path}: title must start with "${p.startsWith}", got "${title}"`);
  console.log(`PASS ${p.path}: title=${title.length}/59 desc=${desc.length}/155`);
}

// /mixtape-for-you specifics: keeps unofficial disclosure and core phrases.
const mixtapeSrc = read("src/app/mixtape-for-you/page.tsx");
assert.ok(mixtapeSrc.includes("Cassette"), "/mixtape-for-you: title/copy should include Cassette");
assert.ok(/no signup/i.test(mixtapeSrc), "/mixtape-for-you: should highlight no signup");
assert.ok(/unofficial/i.test(mixtapeSrc), "/mixtape-for-you: must keep unofficial disclosure");

// /headcanon-generator content expansion checks.
const hcSrc = read("src/app/headcanon-generator/page.tsx");
assert.ok(hcSrc.includes("inShort={"), "/headcanon-generator: missing inShort summary");
for (const section of [
  "Six category templates explained",
  "Three ready-to-use headcanon templates",
  "Scenario examples: where to use generated headcanons",
  "Head canon generator for OCs, ships and fandoms",
  "Examples across all six categories",
]) {
  assert.ok(hcSrc.includes(section), `/headcanon-generator: missing section "${section}"`);
}
for (const cat of ["wholesome", "funny", "angsty-lite", "habits", "relationships", "modern-au"]) {
  assert.ok(hcSrc.includes(`cat: ["${cat}"]`), `/headcanon-generator: EXAMPLES missing category "${cat}"`);
  assert.ok(hcSrc.includes(`countByCat("${cat}")`), `/headcanon-generator: missing dynamic count for "${cat}"`);
}
for (const faqQ of [
  "Is a head canon generator the same as a headcanon generator?",
  "Can I generate ship or two-character headcanons?",
  "How do I use headcanons for D&D, TTRPG or OC character sheets?",
  "Can I combine multiple headcanon categories in one roll?",
]) {
  assert.ok(hcSrc.includes(faqQ), `/headcanon-generator: missing FAQ "${faqQ}"`);
}
for (const forbidden of ["/head-canon-generator", "/oc-headcanon-generator", "/ship-headcanon-generator"]) {
  assert.ok(!sitemap.includes(forbidden), `sitemap must not add near-synonym URL ${forbidden}`);
}

console.log("PASS /mixtape-for-you CTR title/desc & /headcanon-generator 6-category templates, scenarios, FAQs, zero duplicate URLs");
