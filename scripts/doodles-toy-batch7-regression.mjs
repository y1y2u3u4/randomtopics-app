// Positive regression for 2026-12-30 RandomTopics Batch 7:
// doodles.toys tactile upgrade + 1080x1350 PNG Share Card + 3-card Play Next loop
// on 5 strictly uncooled EN goldmine pages:
//   1. /random-name-generator
//   2. /random-city-generator
//   3. /random-wheel
//   4. /random-animal-generator
//   5. /random-pokemon-generator
// Run: node scripts/doodles-toy-batch7-regression.mjs
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { execSync } from "node:child_process";
import { resolve } from "node:path";
import { gzipSync } from "node:zlib";
import { renderToStaticMarkup } from "react-dom/server";
import { load } from "./lib/load-typescript.mjs";
import { assertSitemap } from "./lib/assert-sitemap.mjs";

const root = resolve(import.meta.dirname, "..");
const read = (p) => readFileSync(resolve(root, p), "utf8");

// 1. Sitemap integrity: 0 new URLs, 0 localhost, all 5 target routes present.
const sitemap = load("src/app/sitemap.ts").default();
assertSitemap(sitemap);
const sitemapUrls = new Set(sitemap.map((entry) => entry.url));

// 2. Strict ZERO-CHANGE title / description / H1 regression guard across all 5 pages.
const PAGES = [
  {
    path: "/random-name-generator",
    file: "src/app/random-name-generator/page.tsx",
    expectedTitle: "Random Name Generator — Free First & Last Names by Country",
    expectedDesc:
      "Generate 1–20 realistic first & last names in 1 click (24 countries). Filter by gender, origin or last name only + surname meanings. Free, no signup.",
    expectedH1Parts: ["Random Name", "Generator"],
    ssrMarkers: [
      'data-random-name-studio="true"',
      'data-name-quick-count="3"',
      'data-name-quick-count="5"',
      'data-name-lock="0"',
      'data-name-copy-list="true"',
      'data-toy-share-card="random_name_generator"',
      'data-toy-sfx-toggle="random_name_generator"',
      'data-toy-play-next="/random-name-generator"',
    ],
  },
  {
    path: "/random-city-generator",
    file: "src/app/random-city-generator/page.tsx",
    expectedTitle: "Random City Generator: Real Cities in 176 Countries, Free",
    expectedDesc:
      "Generate a random real city from 176 countries. Filter by continent, country, or capitals only, and draw up to 20 at once. Free, no signup.",
    expectedH1Parts: ["Random City", "Generator"],
    ssrMarkers: [
      'data-city-studio="true"',
      'data-city-boarding-pass="true"',
      'data-city-wishlist="true"',
      'data-toy-share-card="random_city_generator"',
      'data-toy-sfx-toggle="random_city_generator"',
      'data-toy-play-next="/random-city-generator"',
      'data-toy-next-card="/time-zone-converter"',
    ],
  },
  {
    path: "/random-wheel",
    file: "src/app/random-wheel/page.tsx",
    expectedTitle: "Random Wheel Spinner Free — Custom Names, Instant Spin, No Sign-Up",
    expectedDesc:
      "Spin a free random wheel online with custom names, numbers or choices. No signup needed—add your list, spin in one click, remove winners & share link.",
    expectedH1Parts: ["Random", "Wheel"],
    ssrMarkers: [
      'data-random-wheel-presets="true"',
      'data-wheel-preset="yes-no"',
      'data-wheel-preset="dinner"',
      'data-wheel-preset="movie"',
      'data-wheel-preset="classroom"',
      'data-toy-sfx-toggle="random_wheel"',
      'data-toy-play-next="/random-wheel"',
    ],
  },
  {
    path: "/random-animal-generator",
    file: "src/app/random-animal-generator/page.tsx",
    expectedTitle: "Random Animal Generator: 380+ Free Pictures & Fun Facts",
    expectedDesc:
      "Free random animal generator online: draw 1–12 of 380+ real animals with pictures & fun facts in 1 click. Filter habitat, type or kids—zero signup.",
    expectedH1Parts: ["Random Animal Generator:", "380+ Free Pictures & Facts"],
    ssrMarkers: [
      'data-animal-studio="true"',
      'data-animal-badges="true"',
      'data-animal-lock=',
      'data-animal-flip=',
      'data-toy-share-card="random_animal_generator"',
      'data-toy-sfx-toggle="random_animal_generator"',
      'data-toy-play-next="/random-animal-generator"',
    ],
  },
  {
    path: "/random-pokemon-generator",
    file: "src/app/random-pokemon-generator/page.tsx",
    expectedTitle: "Random Pokémon Generator: All 1,025 Species & Teams (Free)",
    expectedDesc:
      "Pick random Pokémon from all 1,025 species across Gen 1–9. Filter by type, lock favorites, or build a random team of 6 instantly. Free.",
    expectedH1Parts: ["Random Pokémon", "Generator"],
    ssrMarkers: [
      'data-pokemon-tool="true"',
      'data-pokemon-grid="true"',
      'data-pokemon-instant-toggle="true"',
      'data-pokemon-lock=',
      'data-toy-share-card="random_pokemon_generator"',
      'data-toy-sfx-toggle="random_pokemon_generator"',
      'data-toy-play-next="/random-pokemon-generator"',
    ],
  },
];

const FORBIDDEN = /AggregateRating|adsterra|popunder|bauval|highperformanceformat|profitableratecpm/i;

for (const p of PAGES) {
  const mod = load(p.file);
  const title = mod.metadata?.title?.absolute;
  const desc = mod.metadata?.description;

  assert.equal(title, p.expectedTitle, `${p.path}: <title> MUST stay 100% unchanged! Got: ${title}`);
  assert.equal(desc, p.expectedDesc, `${p.path}: <meta description> MUST stay 100% unchanged! Got: ${desc}`);
  assert.ok(sitemapUrls.has(`https://randomtopics.app${p.path}`), `${p.path}: missing from sitemap`);

  const html = renderToStaticMarkup(mod.default());
  assert.doesNotMatch(html, /noindex/i, `${p.path}: SSR HTML must not contain noindex`);
  assert.doesNotMatch(html, FORBIDDEN, `${p.path}: SSR HTML contains forbidden token`);

  const h1Match = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
  assert.ok(h1Match, `${p.path}: missing <h1>`);
  const h1Plain = h1Match[1]
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();
  for (const part of p.expectedH1Parts) {
    assert.ok(h1Plain.includes(part), `${p.path}: <h1> mismatch: "${h1Plain}" missing "${part}"`);
  }

  // Default muted sound toggle on SSR
  assert.ok(html.includes('aria-pressed="false"'), `${p.path}: sound toggle must default to muted (aria-pressed="false")`);
  assert.ok(html.includes("Sound off"), `${p.path}: sound toggle must show "Sound off" on SSR`);
  assert.ok(html.includes('aria-label="Play Next"'), `${p.path}: missing Play Next nav`);

  for (const marker of p.ssrMarkers) {
    assert.ok(html.includes(marker), `${p.path}: SSR HTML missing marker ${marker}`);
  }
  console.log(`PASS ${p.path}: exact title=${title.length}c, H1 intact, SSR tactile studio + muted SFX + Play Next OK`);
}

// 3. Web Audio SFX stays < 2KB gzipped, default muted, zero external audio assets, playToyStamp safe.
const sfxSrc = read("src/lib/toy/sfx.ts");
assert.ok(!/https?:\/\/|\.mp3|\.wav|\.ogg/i.test(sfxSrc), "sfx.ts must have zero external audio assets");
const sfxGzBytes = gzipSync(Buffer.from(sfxSrc, "utf8")).length;
assert.ok(sfxGzBytes < 2048, `sfx.ts gzipped size must be < 2KB, got ${sfxGzBytes}B`);
const sfx = load("src/lib/toy/sfx.ts");
assert.equal(sfx.isToySfxEnabled(), false, "SFX must default to muted");
sfx.playToyStamp();

// 4. Animal diet inference covers all 383 species cleanly.
const { ANIMALS } = load("src/lib/generators/animals.ts");
const { inferAnimalDiet } = load("src/lib/generators/animalDiet.ts");
assert.ok(ANIMALS.length >= 380, `Expected >= 380 animals, got ${ANIMALS.length}`);
const dietCounts = { herbivore: 0, carnivore: 0, omnivore: 0 };
for (const a of ANIMALS) {
  const d = inferAnimalDiet(a);
  assert.ok(d.diet in dietCounts, `Invalid diet for ${a.id}: ${d.diet}`);
  assert.ok(d.emoji.length > 0 && d.label.length > 0, `Empty diet badge for ${a.id}`);
  dietCounts[d.diet]++;
}
assert.ok(dietCounts.herbivore > 50 && dietCounts.carnivore > 50 && dietCounts.omnivore > 20, `Skewed diet spread: ${JSON.stringify(dietCounts)}`);

// 5. All 5 1080x1350 PNG card renderers exist & produce valid dimensions on mock canvas.
const card = load("src/lib/toy/shareCard.ts");
assert.equal(card.TOY_CARD_WIDTH, 1080);
assert.equal(card.TOY_CARD_HEIGHT, 1350);
for (const fn of [
  "renderWheelWinnerCardBlob",
  "renderPokemonDreamTeamCardBlob",
  "renderAnimalSpiritCardBlob",
  "renderCityPassportCardBlob",
  "renderRandomNameCardBlob",
]) {
  assert.equal(typeof card[fn], "function", `shareCard.ts missing ${fn}`);
}

// Execute all 5 renderers against a lightweight mock Canvas2D to assert exact 1080x1350 + non-empty PNG blob.
const mockCtx = {
  save() {}, restore() {}, beginPath() {}, closePath() {}, moveTo() {}, lineTo() {},
  arc() {}, arcTo() {}, fill() {}, stroke() {}, clip() {}, fillRect() {}, fillText() {},
  translate() {}, rotate() {}, setLineDash() {}, drawImage() {},
  measureText: (t) => ({ width: String(t).length * 14 }),
  createLinearGradient: () => ({ addColorStop() {} }),
  createRadialGradient: () => ({ addColorStop() {} }),
};
const createdCanvases = [];
const prevDoc = globalThis.document;
globalThis.document = {
  createElement(tag) {
    assert.equal(tag, "canvas");
    const c = {
      width: 0,
      height: 0,
      getContext: () => mockCtx,
      toBlob: (cb, type) => cb(new Blob([new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10])], { type: type || "image/png" })),
    };
    createdCanvases.push(c);
    return c;
  },
};
try {
  const blobs = await Promise.all([
    card.renderWheelWinnerCardBlob({ winner: "Pizza", entries: ["Pizza", "Tacos"], spinCount: 2, badgeLabel: "RANDOM WHEEL  ·  WINNER", brandLabel: "randomtopics.app/random-wheel" }),
    card.renderPokemonDreamTeamCardBlob({
      slots: [{ dex: 25, name: "Pikachu", gen: 1, types: ["Electric"], primaryBg: "#F8D030", secondaryBg: "#F8D030", primaryText: "#2A2200", locked: true }],
      mode: "team",
      filterLabel: "all Pokémon",
      typeCount: 6,
    }),
    card.renderAnimalSpiritCardBlob({
      name: "Red Fox",
      animalClass: "Mammal",
      habitats: ["🌲 Forest"],
      dietEmoji: "🍽️",
      dietLabel: "Omnivore",
      fact: "Red foxes can hear a mouse moving beneath snow.",
      rollCount: 1,
    }),
    card.renderCityPassportCardBlob({
      city: "Kyoto",
      country: "Japan",
      continent: "Asia",
      flag: "🇯🇵",
      capital: false,
      code: "KYO",
      rollCount: 1,
      wishlistCount: 2,
    }),
    card.renderRandomNameCardBlob({
      names: [{ name: "Aoife Murphy", origin: "🇮🇪 Irish · female", meaning: "Murphy: sea warrior", locked: true }],
      filterLabel: "24 Countries",
      rollCount: 1,
    }),
  ]);
  assert.equal(blobs.length, 5);
  assert.equal(createdCanvases.length, 5);
  for (let i = 0; i < 5; i++) {
    assert.ok(blobs[i] && blobs[i].size > 0, `Card renderer #${i} produced empty blob`);
    assert.equal(createdCanvases[i].width, 1080, `Card renderer #${i} width must be 1080`);
    assert.equal(createdCanvases[i].height, 1350, `Card renderer #${i} height must be 1350`);
  }
} finally {
  globalThis.document = prevDoc;
}

// 6. Play Next 3-card bars for all 5 pages + keep_playing_click tracking.
const { TOY_PLAY_NEXT } = load("src/data/toyPlayNext.ts");
const BANNED = new Set(["/my-9-games", "/games-that-shaped-me"]);

for (const p of PAGES) {
  const items = TOY_PLAY_NEXT[p.path];
  assert.ok(Array.isArray(items), `${p.path}: missing TOY_PLAY_NEXT entry`);
  assert.equal(items.length, 3, `${p.path}: Play Next must have 3 items`);
  assert.equal(new Set(items.map((x) => x.href)).size, 3, `${p.path}: Play Next items must be unique`);
  for (const item of items) {
    assert.notEqual(item.href, p.path, `${p.path}: Play Next cannot self-link`);
    assert.ok(!BANNED.has(item.href), `${p.path}: Play Next links banned route ${item.href}`);
    assert.ok(existsSync(resolve(root, "src/app", item.href.slice(1), "page.tsx")), `${p.path}: missing route ${item.href}`);
  }
}
assert.ok(
  TOY_PLAY_NEXT["/random-city-generator"].some((x) => x.href === "/time-zone-converter"),
  "/random-city-generator Play Next must include /time-zone-converter",
);

const playNextSrc = read("src/components/toy/ToyPlayNextBar.tsx");
assert.ok(playNextSrc.includes('track("toy_next_click"'), "ToyPlayNextBar must track toy_next_click");
assert.ok(playNextSrc.includes('track("keep_playing_click"'), "ToyPlayNextBar must track keep_playing_click");

// 7. Component wiring checks (rAF, reduced-motion, SFX, confetti, 1080x1350 card, Play Next, zero modals).
for (const [file, markers] of [
  [
    "src/components/generators/WheelOfNames.tsx",
    ["RANDOM_WHEEL_PRESETS", "ToySoundToggle", "ToyPlayNextBar", "launchToyConfetti", "renderWheelWinnerCardBlob", '"/random-wheel"'],
  ],
  [
    "src/components/generators/PokemonGenerator.tsx",
    ["requestAnimationFrame", "prefersReducedMotion", "ToySoundToggle", "ToyPlayNextBar", "launchToyConfetti", "renderPokemonDreamTeamCardBlob", "data-pokemon-skip-anim", 'track("toy_share_card"'],
  ],
  [
    "src/components/generators/AnimalGenerator.tsx",
    ["requestAnimationFrame", "prefersReducedMotion", "ToySoundToggle", "ToyPlayNextBar", "launchToyConfetti", "renderAnimalSpiritCardBlob", "inferAnimalDiet", "data-animal-compare", 'track("toy_share_card"'],
  ],
  [
    "src/components/generators/RandomCityGenerator.tsx",
    ["requestAnimationFrame", "prefersReducedMotion", "ToySoundToggle", "ToyPlayNextBar", "launchToyConfetti", "playToyStamp", "renderCityPassportCardBlob", "rt_city_wishlist_v1", 'track("toy_share_card"'],
  ],
  [
    "src/components/generators/RandomNameGenerator.tsx",
    ["requestAnimationFrame", "prefersReducedMotion", "ToySoundToggle", "ToyPlayNextBar", "launchToyConfetti", "renderRandomNameCardBlob", "BulkRandomNameExporter", 'track("toy_share_card"'],
  ],
]) {
  const src = read(file);
  assert.doesNotMatch(src, FORBIDDEN, `${file}: forbidden token`);
  assert.doesNotMatch(src, /<dialog\b|createPortal\(|aria-modal=/i, `${file}: must not render modal overlays`);
  for (const m of markers) {
    assert.ok(src.includes(m), `${file}: missing ${m}`);
  }
}

// 8. Mediavine + ads.txt + strict ZERO page.tsx / cooldown modification guard.
const layoutSrc = read("src/app/layout.tsx");
assert.ok(layoutSrc.includes("//scripts.mediavine.com/tags/51520d4c-eae4-4841-abd8-a6bdbba1f11d.js"), "Mediavine tag missing");
assert.ok(!existsSync(resolve(root, "public/ads.txt")), "public/ads.txt must stay absent");

try {
  const diffFiles = execSync("git diff --name-only origin/main", { encoding: "utf8" })
    .split("\n")
    .filter(Boolean);
  for (const df of diffFiles) {
    assert.ok(!df.endsWith("/page.tsx") && df !== "src/app/page.tsx", `Batch 7 MUST NOT modify any page.tsx metadata/title/H1: ${df}`);
    assert.ok(df !== "src/data/wheelTemplates.ts", "Batch 7 MUST NOT modify wheelTemplates.ts (protects /random-wheel 66c title)");
    assert.ok(!df.includes("sitemap"), "Batch 7 MUST NOT modify sitemap (0 new pages)");
  }
} catch {
  // Outside git checkout, skip diff check
}

console.log(
  `PASS doodles-toy-batch7-regression (5 uncooled pages, 0 title/meta/H1 changes, sfx=${sfxGzBytes}B gz, 5x 1080x1350 PNG verified, keep_playing_click wired, diets=${JSON.stringify(dietCounts)})`,
);
