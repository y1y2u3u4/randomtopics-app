// 2026-12-02 Batch 2 regression:
// 1) /secret-santa-generator Google indexability hardening (<=59 title, <=155 desc, canonical,
//    explicit robots index/follow, JSON-LD via GeneratorPageShell, sitemap entry, rich SSR copy)
//    + bidirectional exact-anchor interlinking with Christmas & December pages.
// 2) 3 untouched high-impression low-CTR pages tightened (<=59 title, <=155 desc, strong CTR hooks):
//    /yo-mama-randomizer, /my-9-albums, /german-name-generator.
// 3) Zero duplicate near-synonym URLs in sitemap.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { load } from "./lib/load-typescript.mjs";

const read = (p) => readFileSync(p, "utf8");
const sitemap = read("src/app/sitemap.ts");

const ym = load("src/data/yoMama.ts");
const gn = load("src/lib/generators/germanNames.ts");
const { CHRISTMAS_QOTD_CONFIG, DECEMBER_QOTD_CONFIG } = load("src/data/seasonalQotd.ts");
const { getThisOrThatCollection } = load("src/data/thisOrThatCollections.ts");
const { getWouldYouRatherCollection } = load("src/data/wouldYouRatherCollections.ts");
const { NEXT_STEPS } = load("src/data/nextCards.ts");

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

// 1. Metadata checks (<=59 title, <=155 description, explicit canonical & robots, sitemap presence).
const pages = [
  {
    path: "/secret-santa-generator",
    file: "src/app/secret-santa-generator/page.tsx",
    titleVar: "TITLE",
    descVar: "DESCRIPTION",
    vars: {},
    startsWith: "Secret Santa Generator",
    titleMust: ["Exclusions", "No Email"],
    descMust: ["Secret Santa", "exclusions", "private reveal links"],
  },
  {
    path: "/yo-mama-randomizer",
    file: "src/app/yo-mama-randomizer/page.tsx",
    titleVar: "title",
    descVar: "description",
    vars: {
      "YO_MAMA_JOKES.length": ym.YO_MAMA_JOKES.length,
      combinations: ym.YO_MAMA_SETUPS.length * ym.YO_MAMA_ENDINGS.length,
      totalJokes: ym.YO_MAMA_JOKES.length + ym.YO_MAMA_SETUPS.length * ym.YO_MAMA_ENDINGS.length,
    },
    startsWith: "Yo Mama Randomizer",
    titleMust: ["648 Funny Jokes — Free", "648"],
    descMust: ["yo mama", "absurd remixes", "1080×1350 png card", "no sign-up"],
  },
  {
    path: "/my-9-albums",
    file: "src/app/my-9-albums/page.tsx",
    titleVar: "TITLE",
    descVar: "DESCRIPTION",
    vars: {},
    startsWith: "My 9 Albums",
    titleMust: ["Free", "3×3", "Album Grid Maker", "No Signup"],
    descMust: ["My 9 Albums", "My9Albums", "3×3", "PNG", "no watermark"],
  },
  {
    path: "/german-name-generator",
    file: "src/app/german-name-generator/page.tsx",
    titleVar: "TITLE",
    descVar: "DESCRIPTION",
    vars: {
      "GERMAN_GIVEN.length": gn.GERMAN_GIVEN.length,
      "GERMAN_SURNAMES.length": gn.GERMAN_SURNAMES.length,
    },
    startsWith: "German Name Generator",
    titleMust: ["107", "First", "40", "Surnames", "Free"],
    descMust: ["real", "male", "female", "surnames", "meanings", "no login"],
  },
];

for (const p of pages) {
  const src = read(p.file);
  const title = extractConst(src, p.titleVar, p.vars);
  const desc = extractConst(src, p.descVar, p.vars);
  assert.ok(title.length > 0 && title.length <= 59, `${p.path}: title ${title.length}/59: ${title}`);
  assert.ok(desc.length > 0 && desc.length <= 155, `${p.path}: desc ${desc.length}/155: ${desc}`);
  assert.ok(title.startsWith(p.startsWith), `${p.path}: title must start with "${p.startsWith}", got "${title}"`);
  for (const needle of p.titleMust) {
    assert.ok(title.includes(needle), `${p.path}: title missing "${needle}": ${title}`);
  }
  for (const needle of p.descMust) {
    assert.ok(desc.toLowerCase().includes(needle.toLowerCase()), `${p.path}: desc missing "${needle}": ${desc}`);
  }
  assert.ok(/canonical:\s*(PATH|path)/.test(src), `${p.path}: missing canonical metadata`);
  assert.ok(/robots:\s*\{\s*index:\s*true,\s*follow:\s*true\s*\}/.test(src), `${p.path}: missing explicit robots index/follow`);
  assert.ok(sitemap.includes(p.path.slice(1)), `${p.path}: missing from src/app/sitemap.ts`);
  console.log(`PASS ${p.path}: title=${title.length}/59 desc=${desc.length}/155`);
}

// 2. /secret-santa-generator Google enrichment & bidirectional exact-anchor Christmas interlinking.
const ssSrc = read("src/app/secret-santa-generator/page.tsx");
for (const target of [
  "/question-of-the-day/christmas",
  "/question-of-the-day/december",
  "/charades/christmas",
  "/trivia-questions/christmas",
  "/this-or-that/christmas",
  "/would-you-rather/christmas",
]) {
  assert.ok(ssSrc.includes(`"${target}"`), `/secret-santa-generator: missing outbound link to ${target}`);
}
assert.ok(ssSrc.includes("<CompareTable"), "/secret-santa-generator: missing CompareTable for SSR depth");
assert.ok(NEXT_STEPS["/secret-santa-generator"], "nextCards: missing NEXT_STEPS entry for /secret-santa-generator");

// Incoming exact-anchor links from Christmas / December & name-draw pages into /secret-santa-generator.
assert.ok(
  CHRISTMAS_QOTD_CONFIG.relatedLinks.some((l) => l.href === "/secret-santa-generator" && /secret santa generator/i.test(l.label)),
  "/question-of-the-day/christmas -> /secret-santa-generator",
);
assert.ok(
  DECEMBER_QOTD_CONFIG.relatedLinks.some((l) => l.href === "/secret-santa-generator" && /secret santa generator/i.test(l.label)),
  "/question-of-the-day/december -> /secret-santa-generator",
);
assert.ok(
  getThisOrThatCollection("christmas").related?.some((l) => l.href === "/secret-santa-generator" && /secret santa generator/i.test(l.label)),
  "/this-or-that/christmas -> /secret-santa-generator",
);
assert.ok(
  getWouldYouRatherCollection("christmas").related.some((l) => l.href === "/secret-santa-generator" && /secret santa generator/i.test(l.label)),
  "/would-you-rather/christmas -> /secret-santa-generator",
);
for (const file of [
  "src/app/charades/christmas/page.tsx",
  "src/app/trivia-questions/christmas/page.tsx",
  "src/app/question-of-the-day/page.tsx",
  "src/app/charades/page.tsx",
  "src/app/random-name-picker/page.tsx",
  "src/app/wheel-of-names/page.tsx",
]) {
  const src = read(file);
  assert.ok(src.includes('"/secret-santa-generator"'), `${file}: missing link to /secret-santa-generator`);
  assert.ok(/secret santa generator/i.test(src), `${file}: missing exact anchor "Secret Santa generator"`);
}
console.log("PASS /secret-santa-generator bidirectional Christmas & name-draw interlinking");

// 3. Zero duplicate near-synonym URLs in sitemap.
for (const forbidden of [
  "/secret-santa-name-generator",
  "/yo-momma-randomizer",
  "/top-9-albums-grid-maker",
  "/german-last-name-generator",
]) {
  assert.ok(!sitemap.includes(forbidden), `sitemap must not add duplicate near-synonym URL ${forbidden}`);
}
console.log("PASS zero duplicate near-synonym URLs");
