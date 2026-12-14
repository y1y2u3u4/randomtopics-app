// Regression test for Item #1469:
//   - /random-nhl-team-generator (32 NHL teams, 2 conferences x 16, 4 divisions x 8)
//   - /random-album-generator (120+ classic albums, zero duplicates, decades/genres, localStorage checklist)
//   - /random-adjective-generator (240+ adjectives, 5 categories, A-Z letters, 1/2/3+ syllables, dedupe)
// Verifies data integrity, filtering/drawing helpers, meta limits (Title <= 60, Description <= 155),
// GEO/JSON-LD shell, Mediavine semantic classes, NextGenerator, sitemap, llms.txt, adPublicPaths.json,
// bidirectional SSR links, and 0 Popunder/Adsterra/AI-cost violations.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { load } from "./lib/load-typescript.mjs";

const root = resolve(import.meta.dirname, "..");
const read = (p) => readFileSync(resolve(root, p), "utf8");

function makeSeededRng(seed = 1469) {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

// ── 1. NHL Teams (32 teams, 2 conferences x 16, 4 divisions x 8) ─────────────
const nhl = load("src/data/nhlTeams.ts");
assert.equal(nhl.ALL_NHL_TEAMS.length, 32, `Expected 32 NHL teams, got ${nhl.ALL_NHL_TEAMS.length}`);
assert.equal(new Set(nhl.ALL_NHL_TEAMS.map((t) => t.id)).size, 32, "NHL team IDs must be unique");
assert.equal(new Set(nhl.ALL_NHL_TEAMS.map((t) => t.abbr)).size, 32, "NHL team abbreviations must be unique");
assert.equal(new Set(nhl.ALL_NHL_TEAMS.map((t) => t.name)).size, 32, "NHL team names must be unique");
assert.deepEqual([...nhl.NHL_CONFERENCES], ["Eastern", "Western"]);
assert.equal(nhl.ALL_NHL_TEAMS.filter((t) => t.conference === "Eastern").length, 16, "Eastern must have 16 teams");
assert.equal(nhl.ALL_NHL_TEAMS.filter((t) => t.conference === "Western").length, 16, "Western must have 16 teams");
assert.equal(nhl.NHL_DIVISIONS.length, 4, "NHL must have 4 divisions");
for (const d of nhl.NHL_DIVISIONS) {
  const count = nhl.ALL_NHL_TEAMS.filter((t) => t.division === d.division).length;
  assert.equal(count, 8, `NHL ${d.division} division must have 8 teams, got ${count}`);
}
for (const requiredTeam of ["Utah Hockey Club", "Seattle Kraken", "Vegas Golden Knights"]) {
  assert.ok(
    nhl.ALL_NHL_TEAMS.some((t) => t.name === requiredTeam),
    `Missing required modern NHL franchise: ${requiredTeam}`,
  );
}
for (const t of nhl.ALL_NHL_TEAMS) {
  assert.ok(t.city.length >= 2, `${t.name}: missing city`);
  assert.match(t.primary, /^#[0-9A-Fa-f]{6}$/, `${t.name}: invalid primary hex`);
  assert.match(t.secondary, /^#[0-9A-Fa-f]{6}$/, `${t.name}: invalid secondary hex`);
}
// Filter & No-Repeat Draw test
assert.equal(nhl.filterNhlTeams("Western", "Pacific").length, 8);
{
  const pacific = nhl.filterNhlTeams("Western", "Pacific");
  const rng = makeSeededRng(101);
  const d1 = nhl.drawNhlTeams(pacific, 4, [], true, rng);
  assert.equal(d1.drawn.length, 4);
  assert.equal(new Set(d1.drawn.map((t) => t.id)).size, 4);
  assert.equal(d1.reshuffled, false);

  const d2 = nhl.drawNhlTeams(pacific, 4, d1.nextUsed, true, rng);
  assert.equal(d2.drawn.length, 4);
  const combined = new Set([...d1.drawn, ...d2.drawn].map((t) => t.id));
  assert.equal(combined.size, 8, "Two 4-team draws from 8-team division must yield all 8 unique teams");

  const d3 = nhl.drawNhlTeams(pacific, 2, d2.nextUsed, true, rng);
  assert.equal(d3.reshuffled, true, "9th team draw should trigger automatic pool reshuffle");
  assert.equal(d3.drawn.length, 2);
}

// ── 2. Classic Albums (120+, zero duplicates, 7 decades, 8 genres) ───────────
const albums = load("src/data/randomAlbums.ts");
assert.ok(
  albums.ALL_ALBUMS.length >= 120,
  `Expected >= 120 classic albums, got ${albums.ALL_ALBUMS.length}`,
);
assert.equal(
  new Set(albums.ALL_ALBUMS.map((a) => a.id)).size,
  albums.ALL_ALBUMS.length,
  "Album IDs must be unique",
);
assert.equal(
  new Set(albums.ALL_ALBUMS.map((a) => `${a.title.toLowerCase()}::${a.artist.toLowerCase()}`)).size,
  albums.ALL_ALBUMS.length,
  "Albums must have zero title+artist duplicates",
);
const expectedDecades = ["1960s", "1970s", "1980s", "1990s", "2000s", "2010s", "2020s"];
const expectedGenres = ["Rock", "Pop", "Hip-Hop", "Jazz", "Electronic", "R&B", "Indie", "Alternative"];
assert.deepEqual([...albums.ALBUM_DECADES], expectedDecades);
assert.deepEqual([...albums.ALBUM_GENRES], expectedGenres);
for (const decade of expectedDecades) {
  const count = albums.ALL_ALBUMS.filter((a) => a.decade === decade).length;
  assert.ok(count >= 8, `Decade ${decade} must have >= 8 albums, got ${count}`);
}
for (const genre of expectedGenres) {
  const count = albums.ALL_ALBUMS.filter((a) => a.genre === genre).length;
  assert.ok(count >= 12, `Genre ${genre} must have >= 12 albums, got ${count}`);
}
for (const a of albums.ALL_ALBUMS) {
  const expectedDecade = `${Math.floor(a.year / 10) * 10}s`;
  assert.equal(a.decade, expectedDecade, `${a.title} (${a.year}) decade mismatch: ${a.decade}`);
  assert.ok(a.highlight.length >= 20, `${a.title}: highlight too short`);
}
// Filtering & hiding listened
{
  const rock90s = albums.filterAlbums("1990s", "Rock", false, []);
  assert.ok(rock90s.length >= 1, "Expected at least 1 1990s Rock album");
  const allJazz = albums.filterAlbums("all", "Jazz", false, []);
  const hidden = albums.filterAlbums("all", "Jazz", true, [allJazz[0].id, allJazz[1].id]);
  assert.equal(hidden.length, allJazz.length - 2, "hideListened must exclude listened album IDs");

  const rng = makeSeededRng(202);
  const draw3 = albums.pickRandomAlbums(allJazz, 3, [], rng);
  assert.equal(draw3.drawn.length, 3);
  assert.equal(new Set(draw3.drawn.map((a) => a.id)).size, 3);
  const copyText = albums.formatAlbumsCopyText(draw3.drawn);
  assert.ok(copyText.includes(draw3.drawn[0].title), "Copy text must include album title");
}

// ── 3. Adjectives (240+, 5 categories, A–Z letters, 1/2/3+ syllables, dedupe) ─
const adj = load("src/data/randomAdjectives.ts");
assert.ok(
  adj.ALL_ADJECTIVES.length >= 240,
  `Expected >= 240 adjectives, got ${adj.ALL_ADJECTIVES.length}`,
);
assert.equal(
  new Set(adj.ALL_ADJECTIVES.map((a) => a.word.toLowerCase())).size,
  adj.ALL_ADJECTIVES.length,
  "Adjectives must have zero duplicates",
);
const expectedAdjCats = ["Positive", "Creative", "Descriptive", "Personality", "Dark-Moody"];
assert.deepEqual([...adj.ADJECTIVE_CATEGORIES], expectedAdjCats);
for (const cat of expectedAdjCats) {
  const count = adj.ALL_ADJECTIVES.filter((a) => a.category === cat).length;
  assert.ok(count >= 45, `Adjective category ${cat} must have >= 45 words, got ${count}`);
}
for (const syl of [1, 2, 3]) {
  const count = adj.ALL_ADJECTIVES.filter((a) => a.syllables === syl).length;
  assert.ok(count >= 20, `Syllable bucket ${syl} must have >= 20 adjectives, got ${count}`);
}
for (const ch of adj.LETTERS_AZ) {
  const matches = adj.filterAdjectives({ category: "all", letter: ch, syllables: "all" });
  assert.ok(matches.length >= 1, `Starting letter ${ch} must have at least 1 adjective`);
}
for (const a of adj.ALL_ADJECTIVES) {
  assert.ok(a.meaning.length >= 10, `${a.word}: definition too short`);
}
// Filter & 1–20 draw + dedupe
{
  const darkTwoSyl = adj.filterAdjectives({ category: "Dark-Moody", letter: "all", syllables: 2 });
  assert.ok(darkTwoSyl.length >= 20, `Expected >= 20 Dark-Moody 2-syllable adjectives, got ${darkTwoSyl.length}`);
  const rng = makeSeededRng(303);
  const batch = adj.drawAdjectives(darkTwoSyl, 20, [], true, rng);
  assert.equal(batch.drawn.length, 20);
  assert.equal(new Set(batch.drawn.map((a) => a.word)).size, 20, "20-word draw must have zero duplicates");
  assert.ok(batch.drawn.every((a) => a.category === "Dark-Moody" && a.syllables === 2));

  // Verify next draw avoids repeats from first batch
  const next = adj.drawAdjectives(darkTwoSyl, 5, batch.nextUsed, true, rng);
  const firstWords = new Set(batch.drawn.map((a) => a.word));
  if (!next.reshuffled) {
    for (const w of next.drawn) {
      assert.ok(!firstWords.has(w.word), `No-repeat draw repeated word: ${w.word}`);
    }
  }
}

// ── 4. Routes, Meta limits, GEO/JSON-LD, Mediavine, Registries & 0 Popunder ──
const ROUTES = [
  {
    path: "/random-nhl-team-generator",
    file: "src/app/random-nhl-team-generator/page.tsx",
    component: "src/components/generators/RandomNhlTeamGenerator.tsx",
    expectedNext: ["/random-nfl-team-generator", "/random-nba-team-generator", "/random-mlb-team-generator"],
  },
  {
    path: "/random-album-generator",
    file: "src/app/random-album-generator/page.tsx",
    component: "src/components/generators/RandomAlbumGenerator.tsx",
    expectedNext: ["/my-9-albums", "/mixtape-for-you", "/random-movie-generator"],
  },
  {
    path: "/random-adjective-generator",
    file: "src/app/random-adjective-generator/page.tsx",
    component: "src/components/generators/RandomAdjectiveGenerator.tsx",
    expectedNext: ["/random-word-generator", "/random-noun-generator", "/random-sentence-generator"],
  },
];

const BANNED_AD = /adsterra|popunder|highperformanceformat|effectivegatecpm|profitableratecpm|window\.open/i;
const { getPageSemanticInfo } = load("src/lib/semanticClasses.ts");
const { NEXT_GENERATORS } = load("src/data/nextGenerator.ts");
const { RANDOM_GENERATORS } = load("src/data/generators/registry.ts");
const { RELATED_TOOLS } = load("src/data/relatedTools.ts");
const { EN_ONLY_PATHS } = load("src/i18n/config.ts");
const sitemap = load("src/app/sitemap.ts").default();
const sitemapPaths = new Set(sitemap.map((e) => new URL(e.url).pathname.replace(/\/$/, "") || "/"));
const adPublicPaths = new Set(JSON.parse(read("src/data/adPublicPaths.json")));
const llmsTxt = read("public/llms.txt");
const homeSrc = read("src/app/page.tsx");

for (const r of ROUTES) {
  assert.ok(existsSync(resolve(root, r.file)), `Missing page file: ${r.file}`);
  assert.ok(existsSync(resolve(root, r.component)), `Missing component file: ${r.component}`);
  const src = read(r.file);
  const compSrc = read(r.component);

  const titleMatch = src.match(/const TITLE\s*=\s*"([^"]+)"/);
  assert.ok(titleMatch, `${r.path}: missing const TITLE`);
  assert.ok(titleMatch[1].length <= 60, `${r.path}: TITLE too long (${titleMatch[1].length} > 60): ${titleMatch[1]}`);

  const descMatch = src.match(/const DESCRIPTION\s*=\s*\n?\s*"([^"]+)"/);
  assert.ok(descMatch, `${r.path}: missing const DESCRIPTION`);
  assert.ok(descMatch[1].length <= 155, `${r.path}: DESCRIPTION too long (${descMatch[1].length} > 155): ${descMatch[1]}`);

  assert.ok(src.includes("<GeneratorPageShell"), `${r.path}: must use GeneratorPageShell`);
  assert.ok(src.includes("inShort="), `${r.path}: missing GEO inShort direct answer`);
  assert.ok(src.includes("faq={FAQ}"), `${r.path}: missing FAQ wiring`);
  assert.ok(!src.includes("</script>"), `${r.path}: must not contain raw </script>`);
  assert.ok(compSrc.includes('track("generate_success"'), `${r.component}: must emit generate_success`);
  assert.ok(compSrc.includes('track("copy_result"'), `${r.component}: must emit copy_result`);

  assert.doesNotMatch(src, BANNED_AD, `${r.file}: forbidden ad/popup code`);
  assert.doesNotMatch(compSrc, BANNED_AD, `${r.component}: forbidden ad/popup code`);

  const semantic = getPageSemanticInfo(r.path);
  assert.ok(semantic.mainClasses.includes("mv-content"), `${r.path}: missing mv-content semantic class`);
  assert.ok(semantic.bodyClasses.includes(r.path.slice(1)), `${r.path}: missing slug body class`);

  assert.deepEqual(
    NEXT_GENERATORS[r.path]?.map((c) => c.href),
    r.expectedNext,
    `${r.path}: NextGenerator targets mismatch`,
  );

  assert.ok(sitemapPaths.has(r.path), `${r.path}: missing from sitemap.ts`);
  assert.ok(EN_ONLY_PATHS.has(r.path), `${r.path}: missing from EN_ONLY_PATHS`);
  assert.ok(adPublicPaths.has(r.path), `${r.path}: missing from adPublicPaths.json`);
  assert.ok(llmsTxt.includes(`https://randomtopics.app${r.path}`), `${r.path}: missing from public/llms.txt`);
  assert.ok(
    RANDOM_GENERATORS.some((g) => g.href === r.path && !g.crossLinkOnly),
    `${r.path}: must be listed in RANDOM_GENERATORS`,
  );
  assert.ok(
    RELATED_TOOLS.some((t) => t.href === r.path),
    `${r.path}: must be listed in RELATED_TOOLS`,
  );
  assert.ok(homeSrc.includes(`"${r.path}"`), `${r.path}: missing homepage SSR link in src/app/page.tsx`);
}

// ── 5. Bidirectional SSR internal links from sibling pages ───────────────────
for (const [file, target] of [
  ["src/app/random-nfl-team-generator/page.tsx", "/random-nhl-team-generator"],
  ["src/app/random-nba-team-generator/page.tsx", "/random-nhl-team-generator"],
  ["src/app/random-mlb-team-generator/page.tsx", "/random-nhl-team-generator"],
  ["src/app/my-9-albums/page.tsx", "/random-album-generator"],
  ["src/app/mixtape-for-you/page.tsx", "/random-album-generator"],
  ["src/app/random-movie-generator/page.tsx", "/random-album-generator"],
  ["src/app/random-word-generator/page.tsx", "/random-adjective-generator"],
  ["src/app/random-noun-generator/page.tsx", "/random-adjective-generator"],
  ["src/app/random-sentence-generator/page.tsx", "/random-adjective-generator"],
]) {
  assert.ok(read(file).includes(target), `${file}: missing bidirectional link to ${target}`);
}

console.log(
  `PASS: Item #1469 verified — NHL (${nhl.ALL_NHL_TEAMS.length} teams), Albums (${albums.ALL_ALBUMS.length} classics), Adjectives (${adj.ALL_ADJECTIVES.length} words A–Z), meta limits, Mediavine semantic classes, NextGenerator, sitemap, llms.txt, adPublicPaths, bidirectional SSR links & 0 Popunder.`,
);
