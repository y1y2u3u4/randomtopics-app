// 2026-11-30 Item #75 regression:
// 1) Second-round December seasonal entries & bidirectional internal links for
//    /charades/christmas and /question-of-the-day/christmas.
// 2) CTR title/description tightening (<=60 / <=155) for high-impression low-CTR pages.
// 3) Natural variant phrasings added on existing pages (never near-synonym new URLs).
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { load } from "./lib/load-typescript.mjs";

const read = (p) => readFileSync(p, "utf8");
const sitemap = read("src/app/sitemap.ts");

const counts = {
  xmasCharades: load("src/data/charadesChristmas.ts").CHRISTMAS_CHARADES_WORDS.length,
  xmasCats: load("src/data/charadesChristmas.ts").CHRISTMAS_CHARADES_CATEGORIES.length,
  wordsEn: load("src/lib/generators/words.ts").WORDS.en.length,
  powers: load("src/lib/generators/superpower.ts").POWERS.length,
  jobs: load("src/lib/generators/randomPerson.ts").JOBS.length,
};

const { CHRISTMAS_QOTD_CONFIG, DECEMBER_QOTD_CONFIG } = load("src/data/seasonalQotd.ts");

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

// 1. Titles (<=60) & descriptions (<=155) across all updated pages.
const titleChecks = [
  {
    path: "/charades/christmas",
    title: extractConst(read("src/app/charades/christmas/page.tsx"), "TITLE", { COUNT: counts.xmasCharades }),
    description: extractConst(read("src/app/charades/christmas/page.tsx"), "DESCRIPTION", {
      COUNT: counts.xmasCharades,
      "CHRISTMAS_CHARADES_CATEGORIES.length": counts.xmasCats,
    }),
    startsWith: "Christmas Charades",
  },
  {
    path: "/question-of-the-day/christmas",
    title: CHRISTMAS_QOTD_CONFIG.metaTitle,
    description: CHRISTMAS_QOTD_CONFIG.metaDescription,
    startsWith: "Question of the Day: Christmas Edition",
  },
  {
    path: "/random-country-generator",
    title: extractConst(read("src/app/random-country-generator/page.tsx"), "TITLE"),
    description: extractConst(read("src/app/random-country-generator/page.tsx"), "DESCRIPTION"),
    startsWith: "Random Country Generator",
  },
  {
    path: "/wu-tang-name-generator",
    title: extractConst(read("src/app/wu-tang-name-generator/page.tsx"), "TITLE"),
    description: extractConst(read("src/app/wu-tang-name-generator/page.tsx"), "DESCRIPTION"),
    startsWith: "Wu-Tang Name Generator",
  },
  {
    path: "/random-word-generator",
    title: extractConst(read("src/app/random-word-generator/page.tsx"), "TITLE", { "WORDS.en.length": counts.wordsEn }),
    description: extractConst(read("src/app/random-word-generator/page.tsx"), "DESCRIPTION", { "WORDS.en.length": counts.wordsEn }),
    startsWith: "Random Word Generator",
  },
  {
    path: "/es/conversation",
    title: read("src/app/es/conversation/page.tsx").match(/title: \{ absolute: "([^"]+)" \}/)[1],
    description: read("src/app/es/conversation/page.tsx").match(/description:\s*\n\s*"([^"]+)"/)[1],
    startsWith: "Temas de Conversación",
  },
  {
    path: "/random-person-generator",
    title: extractConst(read("src/app/random-person-generator/page.tsx"), "TITLE", { "JOBS.length": counts.jobs }),
    description: extractConst(read("src/app/random-person-generator/page.tsx"), "DESCRIPTION", { "JOBS.length": counts.jobs }),
    startsWith: "Random Person Generator",
  },
  {
    path: "/random-superpower-generator",
    title: extractConst(read("src/app/random-superpower-generator/page.tsx"), "TITLE", { "POWERS.length": counts.powers }),
    description: extractConst(read("src/app/random-superpower-generator/page.tsx"), "DESCRIPTION", { "POWERS.length": counts.powers }),
    startsWith: "Random Superpower Generator",
  },
];

for (const c of titleChecks) {
  assert.ok(c.title.length > 0 && c.title.length <= 60, `${c.path}: title ${c.title.length}/60: ${c.title}`);
  assert.ok(c.description.length > 0 && c.description.length <= 155, `${c.path}: desc ${c.description.length}/155: ${c.description}`);
  assert.ok(c.title.startsWith(c.startsWith), `${c.path}: title should start with "${c.startsWith}", got "${c.title}"`);
  console.log(`PASS ${c.path}: title=${c.title.length}/60 desc=${c.description.length}/155`);
}

// 2. Christmas seasonal entries & bidirectional internal links.
for (const file of [
  "src/app/page.tsx",
  "src/app/categories/page.tsx",
  "src/app/charades/page.tsx",
  "src/app/question-of-the-day/page.tsx",
  "src/app/trivia-questions/christmas/page.tsx",
  "src/app/secret-santa-generator/page.tsx",
]) {
  const src = read(file);
  assert.ok(src.includes('"/charades/christmas"'), `${file}: missing link to /charades/christmas`);
  assert.ok(src.includes('"/question-of-the-day/christmas"'), `${file}: missing link to /question-of-the-day/christmas`);
}
assert.ok(read("src/app/charades/christmas/page.tsx").includes('"/question-of-the-day/christmas"'), "christmas charades -> christmas QOTD");
assert.ok(CHRISTMAS_QOTD_CONFIG.relatedLinks.some((l) => l.href === "/charades/christmas"), "christmas QOTD -> christmas charades");
assert.equal(
  new Set(CHRISTMAS_QOTD_CONFIG.relatedLinks.map((l) => l.href)).size,
  CHRISTMAS_QOTD_CONFIG.relatedLinks.length,
  "christmas QOTD relatedLinks must not contain duplicate hrefs",
);
assert.ok(DECEMBER_QOTD_CONFIG.relatedLinks.some((l) => l.href === "/charades/christmas"), "december QOTD -> christmas charades");
assert.ok(read("src/components/TryNext.tsx").includes('href: "/question-of-the-day/christmas"'), "TryNext QOTD family includes Christmas");
console.log("PASS Christmas seasonal entries & bidirectional links");

// 3. Variant phrasings on existing pages (and no duplicate near-synonym URLs in sitemap).
const variants = [
  { file: "src/app/headcanon-generator/page.tsx", phrase: "head canon generator", forbiddenSlug: "/head-canon-generator" },
  { file: "src/app/random-person-generator/page.tsx", phrase: "random human", forbiddenSlug: "/random-human-generator" },
  { file: "src/app/random-superpower-generator/page.tsx", phrase: "random ability generator", forbiddenSlug: "/random-ability-generator" },
  { file: "src/app/decision-maker/page.tsx", phrase: "choose between two things", forbiddenSlug: "/choose-between-two-things" },
  { file: "src/data/seoExtras.es.ts", phrase: "si o no sin debatir preguntas", forbiddenSlug: "/si-o-no-sin-debatir" },
];
for (const v of variants) {
  const src = read(v.file).toLowerCase();
  assert.ok(src.includes(v.phrase), `${v.file}: missing variant phrasing "${v.phrase}"`);
  assert.ok(!sitemap.includes(v.forbiddenSlug), `sitemap must not add near-synonym URL ${v.forbiddenSlug}`);
}
console.log(`PASS ${variants.length} variant phrasings on existing pages, zero duplicate URLs`);
