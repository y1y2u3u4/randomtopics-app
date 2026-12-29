// 2026-12-26 Item #2234 — 0-new-page high-impression low-CTR burst + bidirectional SSR links:
//   - /random-movie-generator
//   - /es/ruleta-de-letras
//   - /aesthetic-bio-maker
//   - /my-9-grid
//   - /my-9-anime
// Reciprocal SSR links added (no Title/Meta/H1 changes on neighbors):
//   - /my-9-movies -> /random-movie-generator
//   - /adopt-me-font-generator -> /aesthetic-bio-maker
// Guardrails: 0 new pages (646 original paths), Mediavine tag intact, public/ads.txt absent,
// no AggregateRating, zero modifications to Wave-45/46 or PR #507-#512 cooldown pages.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { execSync } from "node:child_process";
import { evergreenPaths, partyPaths } from "./lib/assert-sitemap.mjs";
import { load } from "./lib/load-typescript.mjs";

const read = (p) => readFileSync(p, "utf8");

const movieCount = `${Math.floor(load("src/lib/generators/movies.ts").movieStats().total / 50) * 50}+`;
const sitemap = load("src/app/sitemap.ts").default();
const laterPages = ["/super-bowl-bingo", "/hieroglyphics-translator", "/2027-prediction-generator", "/new-year-trivia-generator", "/superhero-character-builder", "/oscar-ballot", "/march-madness-bracket-generator", "/old-english-translator", "/old-norse-translator", "/spin-the-bottle", "/ascii-art-generator", "/end-of-year-questions", "/morse-code-generator", "/tier-list-maker", "/raffle-ticket-maker", "/hours-from-now-calculator", "/inches-calculator", "/time-zone-converter", "/utc-to-pst", "/est-to-pst", "/ist-to-est", "/es/ruleta-de-preguntas", "/ambigram-generator", ...evergreenPaths, ...partyPaths];
const paths = sitemap.map(entry => new URL(entry.url).pathname);
for (const path of laterPages) assert.equal(paths.filter(p => p === path).length, 1, path);
assert.equal(paths.filter(p => !laterPages.includes(p)).length, 646, "Preserve the original CTR sitemap baseline");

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

const targets = [
  {
    path: "/random-movie-generator",
    file: "src/app/random-movie-generator/page.tsx",
    vars: { COUNT: movieCount },
    titleMust: ["Random Movie Generator", "Genre & Streaming", "2026"],
    descMust: ["genre", "streaming originals", "no signup"],
  },
  {
    path: "/es/ruleta-de-letras",
    file: "src/app/es/ruleta-de-letras/page.tsx",
    vars: {},
    titleMust: ["Ruleta de Letras", "Basta", "Stop", "Gratis", "Sin Registro"],
    descMust: ["Basta", "Stop", "Tutti Frutti", "gratis", "sin registro"],
  },
  {
    path: "/aesthetic-bio-maker",
    file: "src/app/aesthetic-bio-maker/page.tsx",
    vars: {},
    titleMust: ["Aesthetic Bio Maker", "Instagram", "TikTok", "Symbols", "Fonts"],
    descMust: ["symbols", "fonts", "One-click copy"],
  },
  {
    path: "/my-9-grid",
    file: "src/app/my-9-grid/page.tsx",
    vars: {},
    titleMust: ["Put 9 Characters You Like Template", "3x3 Grid Maker"],
    descMust: ["Put 9 Characters You Like template", "no login", "1080×1080 PNG"],
  },
  {
    path: "/my-9-anime",
    file: "src/app/my-9-anime/page.tsx",
    vars: {},
    titleMust: ["Put 9 Anime Characters You Like", "3x3 Anime Grid Maker"],
    descMust: ["Put 9 Anime Characters You Like", "no login", "1080×1080 PNG"],
  },
];

const seenTitles = new Set();
const sitemapSet = new Set(sitemap.map((e) => e.url));

for (const t of targets) {
  const src = read(t.file);
  const title = extractConst(src, "TITLE", t.vars);
  const desc = extractConst(src, "DESCRIPTION", t.vars);

  assert.match(src, /title:\s*\{\s*absolute:\s*TITLE\s*\}/, `${t.path}: must use title.absolute`);
  assert.ok(title.length > 0 && title.length <= 60, `${t.path}: title len=${title.length} (>60): ${title}`);
  assert.ok(desc.length >= 135 && desc.length <= 155, `${t.path}: desc len=${desc.length} (not 135-155): ${desc}`);
  assert.ok(src.includes('updated="2026-12-26"'), `${t.path}: updated date must be 2026-12-26`);
  assert.ok(!/AggregateRating/i.test(src), `${t.path}: must not contain AggregateRating`);
  assert.ok(sitemapSet.has(`https://randomtopics.app${t.path}`), `${t.path}: missing from sitemap`);

  for (const kw of t.titleMust) {
    assert.ok(title.toLowerCase().includes(kw.toLowerCase()), `${t.path}: title missing "${kw}": ${title}`);
  }
  for (const kw of t.descMust) {
    assert.ok(desc.toLowerCase().includes(kw.toLowerCase()), `${t.path}: desc missing "${kw}": ${desc}`);
  }

  assert.ok(!seenTitles.has(title.toLowerCase()), `Duplicate title: ${title}`);
  seenTitles.add(title.toLowerCase());
  console.log(`PASS ${t.path}: title=${title.length}/60 desc=${desc.length}/155`);
}

// Bidirectional SSR internal links
const linkChecks = [
  ["src/app/my-9-grid/page.tsx", 'href="/my-9-anime"'],
  ["src/app/my-9-anime/page.tsx", 'href="/my-9-grid"'],
  ["src/app/random-movie-generator/page.tsx", 'href: "/my-9-movies"'],
  ["src/app/my-9-movies/page.tsx", 'href: "/random-movie-generator"'],
  ["src/app/aesthetic-bio-maker/page.tsx", 'href: "/adopt-me-font-generator"'],
  ["src/app/adopt-me-font-generator/page.tsx", 'href: "/aesthetic-bio-maker"'],
  ["src/app/es/ruleta-de-letras/page.tsx", 'href: "/es/spin-the-wheel"'],
  ["src/app/es/ruleta-de-letras/page.tsx", 'href: "/es/ruleta-de-nombres"'],
  ["src/app/es/ruleta-de-letras/page.tsx", 'href: "/es/ruleta-de-numeros"'],
  ["src/app/es/ruleta-de-letras/page.tsx", 'href: "/es/ruleta-si-o-no"'],
  ["src/app/es/ruleta-de-letras/page.tsx", 'href: "/es/generador-de-palabras-aleatorias"'],
];
for (const [file, needle] of linkChecks) {
  assert.ok(read(file).includes(needle), `${file}: missing reciprocal link ${needle}`);
}

// Cooldown protection: ensure remaining protected pages are untouched vs origin/main
// (2026-12-29: /yo-mama-randomizer, /es/conversation, /wu-tang-name-generator, /speech exited 7-day cooldown)
const cooldownPaths = [
  "src/app/charades/page.tsx",
  "src/app/last-name-generator/",
  "src/app/headcanon-generator/",
  "src/app/random-country-generator/",
  "src/app/question-of-the-day/",
  "src/app/wheel-of-names/",
  "src/app/nickname-generator/",
  "src/app/2027-bingo-card/",
  "src/app/stylish-name-generator/",
  "src/app/my-9-characters/",
  "src/app/random-marvel-character-generator/",
  "src/app/random-website-generator/",
  "src/app/family-feud-game-maker/",
  "src/app/fr/idees-de-mime/",
  "src/app/classroom-noise-monitor/",
  "src/app/essay-topic-generator/",
  "src/app/free-fire-name-generator/",
  "src/app/es/ideas-para-dibujar/",
];

try {
  const diffFiles = execSync("git diff --name-only origin/main", { encoding: "utf8" })
    .split("\n")
    .filter(Boolean);
  for (const df of diffFiles) {
    for (const cp of cooldownPaths) {
      assert.ok(!df.startsWith(cp), `Cooldown page modified: ${df} (rule: ${cp})`);
    }
  }
} catch (err) {
  // Ignore only if origin/main ref is unavailable in a shallow CI clone
  if (!String(err.message).includes("unknown revision")) throw err;
}

// Mediavine + ads.txt guardrails
const layoutSrc = read("src/app/layout.tsx");
assert.ok(layoutSrc.includes("//scripts.mediavine.com/tags/51520d4c-eae4-4841-abd8-a6bdbba1f11d.js"), "Mediavine tag must stay intact");
assert.ok(!existsSync("public/ads.txt"), "public/ads.txt must stay absent");

console.log("PASS Item #2234 CTR burst (5 pages, 0 new URLs, 646 original paths, cooldown untouched, Mediavine intact)");
