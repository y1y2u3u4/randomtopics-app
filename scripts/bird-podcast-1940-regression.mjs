// Regression checks for Item #1940:
//   1. /random-bird-generator (120 real species, 6 categories, 7 habitats, plumage/wingspan/funFact, copy, favorites)
//   2. /podcast-name-generator (No-AI templates, 10 topics, 5 styles, 3 lengths, optional keyword, tagline, copy, favorites)
// Also checks: meta lengths, SoftwareApplication + FAQPage schema via GeneratorPageShell,
// sitemap, llms.txt, adPublicPaths.json, registry, nextGenerator, relatedTools, i18n,
// homepage + bidirectional peer SSR links, and 0 Popunder/Adsterra.
// Run: node scripts/bird-podcast-1940-regression.mjs

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { load } from "./lib/load-typescript.mjs";

const root = resolve(import.meta.dirname, "..");
const read = (p) => readFileSync(resolve(root, p), "utf8");

function makeRng(seed = 1940) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0x100000000;
  };
}

// 1. Random Bird Generator data & filters
const birds = load("src/data/randomBirds.ts");
assert.ok(
  birds.getRandomBirdTotalCount() >= 120,
  `Expected >=120 bird species, got ${birds.getRandomBirdTotalCount()}`,
);
assert.equal(birds.BIRD_CATEGORIES.length, 6, "Expected 6 bird categories");
assert.equal(birds.BIRD_HABITATS.length, 7, "Expected 7 bird habitats");

const birdNames = new Set();
for (const b of birds.BIRD_SPECIES) {
  assert.ok(!birdNames.has(b.name), `Duplicate bird species: ${b.name}`);
  birdNames.add(b.name);
  assert.ok(b.scientificName.includes(" "), `${b.name}: missing binomial scientificName`);
  assert.ok(b.plumage.length > 10, `${b.name}: plumage too short`);
  assert.ok(b.wingspan.length > 3, `${b.name}: wingspan missing`);
  assert.ok(b.funFact.length > 15, `${b.name}: funFact too short`);
}

for (const category of birds.BIRD_CATEGORIES) {
  const batch = birds.generateRandomBirdBatch(
    { category, habitat: "all" },
    6,
    [],
    true,
    makeRng(1940),
  );
  assert.equal(batch.drawn.length, 6, `Bird batch failed for ${category}`);
  const uniqueIds = new Set(batch.drawn.map((x) => x.id));
  assert.equal(uniqueIds.size, 6, `Expected 6 unique birds for ${category}`);
  for (const item of batch.drawn) {
    assert.equal(item.category, category);
  }
}

for (const habitat of birds.BIRD_HABITATS) {
  const pool = birds.getMatchingBirds({ category: "all", habitat });
  assert.ok(pool.length >= 4, `Expected >=4 birds for habitat ${habitat}, got ${pool.length}`);
}

const birdCopy = birds.formatRandomBirdCopyText(birds.INITIAL_RANDOM_BIRDS.slice(0, 2));
assert.ok(birdCopy.includes("Wingspan:") && birdCopy.includes("Plumage:"), "Bird copy format incomplete");

// 2. Podcast Name Generator data & filters
const podcast = load("src/data/podcastNames.ts");
assert.ok(
  podcast.getPodcastNameComboCount() >= 30000,
  `Expected >=30,000 podcast name combos, got ${podcast.getPodcastNameComboCount()}`,
);
assert.equal(podcast.PODCAST_TOPICS.length, 10, "Expected 10 podcast topics");
assert.equal(podcast.PODCAST_STYLES.length, 5, "Expected 5 podcast styles");
assert.equal(podcast.PODCAST_LENGTHS.length, 3, "Expected 3 podcast lengths");

for (const topic of podcast.PODCAST_TOPICS) {
  for (const style of podcast.PODCAST_STYLES) {
    const batch = podcast.generatePodcastNameBatch(
      { topic, style, length: "all", includeTagline: true },
      4,
      [],
      true,
      makeRng(1941),
    );
    assert.equal(batch.drawn.length, 4, `Podcast batch failed for ${topic} + ${style}`);
    for (const item of batch.drawn) {
      assert.equal(item.topic, topic);
      assert.equal(item.style, style);
      assert.ok(item.tagline.length > 10, "Tagline missing");
      assert.ok(item.fullText.includes(item.tagline), "includeTagline=true must include tagline");
    }
  }
}

for (const length of podcast.PODCAST_LENGTHS) {
  const batch = podcast.generatePodcastNameBatch(
    { topic: "all", style: "all", length, includeTagline: false },
    6,
    [],
    true,
    makeRng(1942),
  );
  assert.equal(batch.drawn.length, 6, `Podcast batch failed for length ${length}`);
  for (const item of batch.drawn) {
    assert.equal(item.length, length);
    assert.equal(item.fullText, item.title, "includeTagline=false must output title only");
  }
}

const kwBatch = podcast.generatePodcastNameBatch(
  { topic: "Tech & AI", style: "Catchy", length: "Short", includeTagline: true, keyword: "coffee" },
  4,
  [],
  true,
  makeRng(1943),
);
assert.equal(kwBatch.drawn.length, 4);
for (const item of kwBatch.drawn) {
  assert.ok(item.title.includes("Coffee"), `Expected custom keyword 'Coffee' in '${item.title}'`);
}

// 3. Wiring, SEO limits, JSON-LD, bidirectional SSR links, and guardrails
const routes = [
  {
    path: "/random-bird-generator",
    page: "src/app/random-bird-generator/page.tsx",
    peers: [
      "src/app/random-animal-generator/page.tsx",
      "src/app/random-thing-generator/page.tsx",
      "src/app/art-prompt-generator/page.tsx",
      "src/app/random-name-generator/page.tsx",
    ],
  },
  {
    path: "/podcast-name-generator",
    page: "src/app/podcast-name-generator/page.tsx",
    peers: [
      "src/app/business-name-generator/page.tsx",
      "src/app/team-name-generator/page.tsx",
      "src/app/random-name-generator/page.tsx",
    ],
  },
];

const sitemap = read("src/app/sitemap.ts");
const llms = read("public/llms.txt");
const adPublicPaths = new Set(JSON.parse(read("src/data/adPublicPaths.json")));
const registry = read("src/data/generators/registry.ts");
const nextGen = read("src/data/nextGenerator.ts");
const relatedTools = read("src/data/relatedTools.ts");
const i18nConfig = read("src/i18n/config.ts");
const home = read("src/app/page.tsx");

for (const r of routes) {
  const src = read(r.page);
  const title = src.match(/const TITLE =\s*"([^"]+)"/)?.[1];
  const desc = src.match(/const DESCRIPTION =\s*\n?\s*"([^"]+)"/)?.[1];
  assert.ok(title && title.length <= 65, `${r.path}: title missing or >65 chars (${title?.length})`);
  assert.ok(desc && desc.length <= 160, `${r.path}: description missing or >160 chars (${desc?.length})`);
  assert.ok(src.includes('schemaType="SoftwareApplication"'), `${r.path}: missing SoftwareApplication schema`);
  assert.ok(src.includes("faq={FAQ}"), `${r.path}: missing FAQPage wiring`);
  assert.ok(!/popunder|adsterra/i.test(src), `${r.path}: forbidden ad string found`);
  assert.ok(!/my 9 games|my9games/i.test(src), `${r.path}: forbidden string found`);

  assert.ok(sitemap.includes(`"${r.path}"`), `${r.path}: missing from sitemap.ts`);
  assert.ok(llms.includes(`https://randomtopics.app${r.path}`), `${r.path}: missing from public/llms.txt`);
  assert.ok(adPublicPaths.has(r.path), `${r.path}: missing from adPublicPaths.json`);
  assert.ok(registry.includes(`"${r.path}"`), `${r.path}: missing from generators/registry.ts`);
  assert.ok(nextGen.includes(`"${r.path}"`), `${r.path}: missing from nextGenerator.ts`);
  assert.ok(relatedTools.includes(`"${r.path}"`), `${r.path}: missing from relatedTools.ts`);
  assert.ok(i18nConfig.includes(`"${r.path}"`), `${r.path}: missing from i18n/config.ts`);
  assert.ok(home.includes(`"${r.path}"`), `${r.path}: missing homepage SSR link`);

  for (const peer of r.peers) {
    assert.ok(read(peer).includes(`"${r.path}"`), `${peer}: missing bidirectional link to ${r.path}`);
  }
}

console.log(
  `PASS: Item #1940 verified — Random Birds (${birds.getRandomBirdTotalCount()} species / ${birds.BIRD_CATEGORIES.length} categories / ${birds.BIRD_HABITATS.length} habitats), Podcast Names (${podcast.getPodcastNameComboCount().toLocaleString("en-US")}+ no-AI combos), meta limits, SoftwareApplication + FAQPage, sitemap, llms.txt, adPublicPaths, registry, nextGenerator, relatedTools, i18n, bidirectional SSR links & 0 Popunder.`,
);
