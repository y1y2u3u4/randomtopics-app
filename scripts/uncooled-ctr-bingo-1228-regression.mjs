// 2026-12-28 — 0-new-page uncooled dual-engine CTR boost + /2027-bingo-card SSR inlink rescue:
//   1. >=4 high-authority uncooled SSR inbound links to /2027-bingo-card (+ cross-links to /2027-prediction-generator & /new-year-trivia-generator):
//      - Homepage (src/app/page.tsx) Party games card + RANDOM_GENERATORS (sitewide Footer + RandomGeneratorsGroup)
//      - RELATED_TOOLS (src/data/relatedTools.ts) + sitewide Footer trio (src/components/Footer.tsx)
//      - /friends-wrapped, /would-you-rather, /trivia-questions, /journal-prompts
//   2. 0-new-page CTR optimization on 5 verified uncooled truncated pages (Title <=58c, Meta 140-155c, direct answer & bidirectional SSR links):
//      - /fantasy-world-generator (77c/231c -> 54c/144c)
//      - /es/question-generator (74c/197c -> 55c/149c, targeting "preguntas random")
//      - /journal-prompts (79c/191c -> 54c/148c, title.absolute)
//      - /trivia-questions (72c/182c -> 52c/150c)
//      - /fantasy-map-maker (58c/225c -> 56c/148c)
//      - /writing verified optimal (52c/140c untouched) + reciprocal SSR links to /fantasy-world-generator & /fantasy-map-maker
//   3. Guardrails: 0 new sitemap URLs, 0 AggregateRating, Mediavine tag intact, public/ads.txt absent,
//      0 modifications to Wave-45/46, PR #504-#530, #272/#273/#274, /my-9-games, or /games-that-shaped-me.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { execSync } from "node:child_process";
import { load } from "./lib/load-typescript.mjs";

const read = (p) => readFileSync(p, "utf8");

const { WORLD_NAMES } = load("src/lib/generators/fantasyWorld.ts");
const { JOURNAL_PROMPTS } = load("src/data/journalPrompts.ts");
const { CATEGORY_TRIVIA } = load("src/lib/trivia.ts");
const { RANDOM_GENERATORS } = load("src/data/generators/registry.ts");
const { RELATED_TOOLS } = load("src/data/relatedTools.ts");
const sitemap = load("src/app/sitemap.ts").default();
const triviaCount = `${Math.floor(CATEGORY_TRIVIA.length / 50) * 50}+`;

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

// 1. /2027-bingo-card new uncooled SSR inbound links (>=4 distinct high-authority sources)
const bingoSources = [
  { name: "/friends-wrapped", file: "src/app/friends-wrapped/page.tsx", needle: '"/2027-bingo-card"' },
  { name: "/would-you-rather", file: "src/app/would-you-rather/page.tsx", needle: 'href="/2027-bingo-card"' },
  { name: "/trivia-questions", file: "src/app/trivia-questions/page.tsx", needle: '"/2027-bingo-card"' },
  { name: "/journal-prompts", file: "src/app/journal-prompts/page.tsx", needle: 'href="/2027-bingo-card"' },
];
let bingoInlinkCount = 0;
for (const s of bingoSources) {
  assert.ok(read(s.file).includes(s.needle), `${s.name} (${s.file}) missing SSR link ${s.needle}`);
  bingoInlinkCount++;
}
assert.ok(
  RANDOM_GENERATORS.some((g) => g.href === "/2027-bingo-card" && !g.crossLinkOnly),
  "RANDOM_GENERATORS must include /2027-bingo-card without crossLinkOnly (sitewide Footer + homepage & /categories RandomGeneratorsGroup)",
);
assert.ok(read("src/app/page.tsx").includes('<RandomGeneratorsGroup locale="en" />'), "homepage must render RandomGeneratorsGroup");
assert.ok(read("src/app/categories/page.tsx").includes('<RandomGeneratorsGroup locale="en" />'), "/categories must render RandomGeneratorsGroup");
bingoInlinkCount += 2; // homepage + /categories + sitewide Footer via RANDOM_GENERATORS
assert.ok(
  RELATED_TOOLS.some((t) => t.href === "/2027-bingo-card"),
  "RELATED_TOOLS must include /2027-bingo-card",
);
assert.ok(bingoInlinkCount >= 4, `Expected >=4 new SSR inbound sources for /2027-bingo-card, got ${bingoInlinkCount}`);

// Verify Footer + hubs also cross-link /2027-prediction-generator & /new-year-trivia-generator
const footerSrc = read("src/components/Footer.tsx");
assert.ok(footerSrc.includes('"/2027-prediction-generator"'), "Footer missing /2027-prediction-generator");
assert.ok(footerSrc.includes('"/new-year-trivia-generator"'), "Footer missing /new-year-trivia-generator");
for (const hub of ["src/app/friends-wrapped/page.tsx", "src/app/would-you-rather/page.tsx"]) {
  const s = read(hub);
  assert.ok(s.includes("/2027-prediction-generator"), `${hub} missing /2027-prediction-generator`);
  assert.ok(s.includes("/new-year-trivia-generator"), `${hub} missing /new-year-trivia-generator`);
}
console.log(`PASS /2027-bingo-card SSR inlinks (${bingoInlinkCount} uncooled sources + Footer/RELATED_TOOLS)`);

// 2. CTR targets: Title <=58c, Meta 140-155c, title.absolute, direct answer, 0 AggregateRating
const targets = [
  {
    path: "/fantasy-world-generator",
    file: "src/app/fantasy-world-generator/page.tsx",
    vars: { "WORLD_NAMES.length": WORLD_NAMES.length },
    titleMust: ["Fantasy World Generator", "Magic Worlds"],
    descMust: ["fantasy world generator", "magic systems", "no signup"],
    directAnswerMarker: "inShort={",
  },
  {
    path: "/es/question-generator",
    file: "src/app/es/question-generator/page.tsx",
    vars: {},
    titleMust: ["Preguntas Random", "Generador de Preguntas al Azar"],
    descMust: ["preguntas random", "500+", "sin registro"],
    directAnswerMarker: "<DirectAnswer",
  },
  {
    path: "/journal-prompts",
    file: "src/app/journal-prompts/page.tsx",
    vars: { "JOURNAL_PROMPTS.length": JOURNAL_PROMPTS.length },
    titleMust: ["Journal Prompt Generator", "Daily Reflection Prompts"],
    descMust: ["daily journal prompt generator", "gratitude", "no signup"],
    directAnswerMarker: "<DirectAnswer",
  },
  {
    path: "/trivia-questions",
    file: "src/app/trivia-questions/page.tsx",
    vars: { COUNT: triviaCount },
    titleMust: ["Trivia Questions", triviaCount, "Host Timer"],
    descMust: ["trivia questions and answers", "Host Mode", "scoreboard"],
    directAnswerMarker: "inShort={",
  },
  {
    path: "/fantasy-map-maker",
    file: "src/app/fantasy-map-maker/page.tsx",
    vars: {},
    titleMust: ["Fantasy Map Maker", "World Map Generator", "PNG"],
    descMust: ["fantasy map maker", "continents", "PNG download"],
    directAnswerMarker: "inShort={",
  },
];

const sitemapSet = new Set(sitemap.map((e) => e.url));
const seenTitles = new Set();

for (const t of targets) {
  const src = read(t.file);
  const title = extractConst(src, "TITLE", t.vars);
  const desc = extractConst(src, "DESCRIPTION", t.vars);

  assert.match(src, /title:\s*\{\s*absolute:\s*TITLE\s*\}/, `${t.path}: must use title.absolute`);
  assert.ok(title.length > 0 && title.length <= 58, `${t.path}: title len=${title.length} (>58): ${title}`);
  assert.ok(desc.length >= 140 && desc.length <= 155, `${t.path}: desc len=${desc.length} (not 140-155): ${desc}`);
  assert.ok(src.includes(t.directAnswerMarker), `${t.path}: missing direct answer (${t.directAnswerMarker})`);
  assert.ok(!/AggregateRating|adsterra|adsbygoogle/i.test(src), `${t.path}: forbidden token found`);
  assert.ok(sitemapSet.has(`https://randomtopics.app${t.path}`), `${t.path}: missing from sitemap`);

  for (const kw of t.titleMust) {
    assert.ok(title.toLowerCase().includes(kw.toLowerCase()), `${t.path}: title missing "${kw}": ${title}`);
  }
  for (const kw of t.descMust) {
    assert.ok(desc.toLowerCase().includes(kw.toLowerCase()), `${t.path}: desc missing "${kw}": ${desc}`);
  }

  assert.ok(!seenTitles.has(title.toLowerCase()), `Duplicate title: ${title}`);
  seenTitles.add(title.toLowerCase());
  console.log(`PASS ${t.path}: title=${title.length}/58 desc=${desc.length}/155`);
}

// /writing verified optimal (52c/140c) + reciprocal SSR links
const writingSrc = read("src/app/writing/page.tsx");
assert.ok(writingSrc.includes('absolute: "Writing Prompts Generator: 500+ Story & Essay Topics"'), "/writing optimal title preserved");
assert.ok(writingSrc.includes("<DirectAnswer"), "/writing must keep DirectAnswer");

// 3. Bidirectional SSR links across optimized cluster
const reciprocalChecks = [
  ["src/app/fantasy-world-generator/page.tsx", '"/writing"'],
  ["src/app/writing/page.tsx", '"/fantasy-world-generator"'],
  ["src/app/fantasy-world-generator/page.tsx", '"/fantasy-map-maker"'],
  ["src/app/fantasy-map-maker/page.tsx", '"/fantasy-world-generator"'],
  ["src/app/fantasy-map-maker/page.tsx", '"/writing"'],
  ["src/app/writing/page.tsx", '"/fantasy-map-maker"'],
  ["src/app/journal-prompts/page.tsx", '"/writing"'],
  ["src/app/writing/page.tsx", '"/journal-prompts"'],
  ["src/app/journal-prompts/page.tsx", '"/fantasy-world-generator"'],
  ["src/app/es/question-generator/page.tsx", '"/es/would-you-rather"'],
  ["src/app/es/would-you-rather/page.tsx", '"/es/question-generator"'],
  ["src/app/es/question-generator/page.tsx", '"/es/ruleta-de-numeros"'],
];
for (const [file, needle] of reciprocalChecks) {
  assert.ok(read(file).includes(needle), `${file}: missing reciprocal SSR link ${needle}`);
}
console.log(`PASS bidirectional SSR links (${reciprocalChecks.length} checks)`);

// 4. Cooldown, occupied pages & 0-new-page protection vs origin/main
const cooldownPaths = [
  "src/app/sitemap.ts",
  "src/app/yo-mama-randomizer/",
  "src/app/wheel-of-names/",
  "src/app/speech/",
  "src/app/coin-flip/",
  "src/app/wu-tang-name-generator/",
  "src/app/charades/",
  "src/app/nickname-generator/",
  "src/app/question-of-the-day/",
  "src/app/last-name-generator/",
  "src/app/es/conversation/",
  "src/app/random-country-generator/",
  "src/app/random-word-generator/",
  "src/app/headcanon-generator/",
  "src/app/german-name-generator/",
  "src/app/2027-bingo-card/",
  "src/app/2027-prediction-generator/",
  "src/app/new-year-trivia-generator/",
  "src/app/random-movie-generator/",
  "src/app/aesthetic-bio-maker/",
  "src/app/es/ruleta-de-letras/",
  "src/app/oscar-ballot/",
  "src/app/march-madness-bracket-generator/",
  "src/app/old-english-translator/",
  "src/app/old-norse-translator/",
  "src/app/random-superpower-generator/",
  "src/app/moral-dilemma-examples/",
  "src/app/xbox-username-generator/",
  "src/app/tarkov-random-weapon-generator/",
  "src/app/instagram-giveaway-picker/",
  "src/app/superhero-character-builder/",
  "src/app/hieroglyphics-translator/",
  "src/app/word-of-the-year-generator/",
  "src/app/will-you-be-my-valentine/",
  "src/app/super-bowl-bingo/",
  "src/app/super-bowl-squares/",
  "src/app/my-9-games/",
  "src/app/games-that-shaped-me/",
  "src/app/random-dessert-generator/",
  "src/app/random-cocktail-generator/",
  "src/app/random-recipe-generator/",
  "src/app/my-9-characters/",
  "src/app/my-9-grid/",
  "src/app/my-9-anime/",
  "src/app/random-marvel-character-generator/",
  "src/app/random-website-generator/",
  "src/app/family-feud-game-maker/",
  "src/app/fr/idees-de-mime/",
  "src/app/stylish-name-generator/",
  "src/app/classroom-noise-monitor/",
];

try {
  const diffFiles = execSync("git diff --name-only origin/main", { encoding: "utf8" })
    .split("\n")
    .filter(Boolean);
  for (const df of diffFiles) {
    for (const cp of cooldownPaths) {
      assert.ok(!df.startsWith(cp), `Cooldown/occupied file modified: ${df} (rule: ${cp})`);
    }
  }
} catch (err) {
  if (!String(err.message).includes("unknown revision")) throw err;
}

// 5. Mediavine + ads.txt guardrails
const layoutSrc = read("src/app/layout.tsx");
assert.ok(layoutSrc.includes("//scripts.mediavine.com/tags/51520d4c-eae4-4841-abd8-a6bdbba1f11d.js"), "Mediavine tag must stay intact");
assert.ok(!existsSync("public/ads.txt"), "public/ads.txt must stay absent");

console.log(`PASS 2026-12-28 uncooled CTR (5 pages + /writing) & /2027-bingo-card SSR inlinks (sitemap=${sitemap.length}, 0 new URLs, 0 cooldown diffs, Mediavine intact)`);
