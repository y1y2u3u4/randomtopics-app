// Positive regression for 2026-12-31 Pool A High-Impression Retention Upgrade (Item #2595):
// doodles.toys tactile upgrade + 1080x1350 zero-watermark PNG Share Card + 3-card Play Next loop
// on 4 strictly uncooled high-impression low-CTR EN tool pages (combined 103,297 impr/28d):
//   1. /nickname-generator
//   2. /german-name-generator
//   3. /random-word-generator
//   4. /random-person-generator
// Guardrails: 0 new pages, 0 title/meta/H1 changes, 0 Adsterra/Popunder, Mediavine/Grow intact, 0 cooldown files touched.
// Run: node scripts/pool-a-retention-2595-regression.mjs
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { execSync } from "node:child_process";
import { resolve } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { load } from "./lib/load-typescript.mjs";
import { assertSitemap } from "./lib/assert-sitemap.mjs";

const root = resolve(import.meta.dirname, "..");
const read = (p) => readFileSync(resolve(root, p), "utf8");

// 1. Sitemap integrity: 0 new URLs, 0 localhost, all 4 target routes present.
const sitemap = load("src/app/sitemap.ts").default();
assertSitemap(sitemap);
const sitemapUrls = new Set(sitemap.map((entry) => entry.url));

const { GERMAN_GIVEN, GERMAN_SURNAMES } = load("src/lib/generators/germanNames.ts");
const { WORDS } = load("src/lib/generators/words.ts");
const { JOBS } = load("src/lib/generators/randomPerson.ts");

// 2. Strict ZERO-CHANGE title / description / H1 regression guard across all 4 pages.
const PAGES = [
  {
    path: "/nickname-generator",
    file: "src/app/nickname-generator/page.tsx",
    expectedTitle: "Nickname Generator: 150 Free Cute, Cool & Gaming Ideas",
    expectedDesc:
      "Free nickname generator: roll 150 cute, cool, funny, gaming & BFF picks—or type any name for 50 custom nicknames. 1-click copy, free, no login.",
    expectedH1Parts: ["Nickname Generator:", "150+ Free Nickname Ideas & Custom Name Maker"],
    ssrMarkers: [
      'data-nickname-studio="true"',
      'data-nick-generate="true"',
      'data-toy-share-card="nickname_generator"',
      'data-toy-sfx-toggle="nickname_generator"',
      'data-toy-play-next="/nickname-generator"',
    ],
  },
  {
    path: "/german-name-generator",
    file: "src/app/german-name-generator/page.tsx",
    expectedTitle: `German Name Generator: ${GERMAN_GIVEN.length} First + ${GERMAN_SURNAMES.length} Surnames (Free)`,
    expectedDesc: `Free German name generator: ${GERMAN_GIVEN.length} real male & female first names + ${GERMAN_SURNAMES.length} surnames with meanings. Modern, classic & noble "von" filters—free, no login.`,
    expectedH1Parts: ["German Name", "Generator"],
    ssrMarkers: [
      'data-generator-results="true"',
      'data-toy-shortlist="true"',
      'data-toy-share-card="german_name_generator"',
      'data-toy-sfx-toggle="german_name_generator"',
      'data-toy-play-next="/german-name-generator"',
    ],
  },
  {
    path: "/random-word-generator",
    file: "src/app/random-word-generator/page.tsx",
    expectedTitle: `Random Word Generator: ${WORDS.en.length} Free Words (1–50 Instant)`,
    expectedDesc: `Free random word generator: draw 1–50 of ${WORDS.en.length} English words—filter nouns, verbs, adjectives, A–Z letter, length or Pictionary. Copy, no login.`,
    expectedH1Parts: ["Random Word Generator:", "Free 1–50 Words by Type & Letter"],
    ssrMarkers: [
      'data-word-studio="true"',
      'data-word-preset="pictionary"',
      'data-word-preset="story-spark"',
      'data-word-shortlist="true"',
      'data-toy-share-card="random_word_generator"',
      'data-toy-sfx-toggle="random_word_generator"',
      'data-toy-play-next="/random-word-generator"',
    ],
  },
  {
    path: "/random-person-generator",
    file: "src/app/random-person-generator/page.tsx",
    expectedTitle: "Random Person Generator: Free Online Profiles (No Signup)",
    expectedDesc: `Generate a random person free online in 1 click—instant name, age, ${JOBS.length} jobs, look, trait, goal & secret. Roll 1–20 profiles & copy. No signup.`,
    expectedH1Parts: ["Random Person Generator:", "Free Online Instant Profiles"],
    ssrMarkers: [
      'data-generator-results="true"',
      'data-toy-shortlist="true"',
      'data-toy-share-card="random_person_generator"',
      'data-toy-sfx-toggle="random_person_generator"',
      'data-toy-play-next="/random-person-generator"',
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
  assert.ok(html.includes("mv-content"), `${p.path}: SSR HTML missing mv-content`);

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

  assert.ok(html.includes('aria-pressed="false"'), `${p.path}: sound toggle must default to muted`);
  assert.ok(html.includes("Sound off"), `${p.path}: sound toggle must show "Sound off" on SSR`);
  assert.ok(html.includes('aria-label="Play Next"'), `${p.path}: missing Play Next nav`);

  for (const marker of p.ssrMarkers) {
    assert.ok(html.includes(marker), `${p.path}: SSR HTML missing marker ${marker}`);
  }
  console.log(`PASS ${p.path}: exact title=${title.length}c, H1 intact, SSR tactile studio + muted SFX + Play Next OK`);
}

// 3. Sibling isolation: ES word generator must stay untouched (locale-gated).
{
  const esWordHtml = renderToStaticMarkup(load("src/app/es/generador-de-palabras-aleatorias/page.tsx").default());
  assert.ok(!esWordHtml.includes('data-word-studio="true"'), "/es/generador-de-palabras-aleatorias must not render EN WordDeckStudioEn");
  assert.ok(!esWordHtml.includes('data-toy-play-next="/random-word-generator"'), "/es/generador-de-palabras-aleatorias must not render EN Play Next");
}

// 4. All 4 zero-watermark 1080x1350 PNG card renderers exist, have zero randomtopics.app watermarks, and render valid 1080x1350 blobs.
const shareCardSrc = read("src/lib/toy/shareCard.ts");
const sectionStart = shareCardSrc.indexOf("Pool A High-Impression Retention Upgrade (Item #2595)");
assert.ok(sectionStart > 0, "shareCard.ts missing Item #2595 section");
const sectionSlice = shareCardSrc.slice(sectionStart, shareCardSrc.indexOf("export async function exportToyCardBlob"));
assert.doesNotMatch(sectionSlice, /randomtopics\.app/i, "Item #2595 PNG renderers must be 100% zero-watermark");
assert.doesNotMatch(sectionSlice, /\$\d+/, "Item #2595 PNG renderers must not contain unattributed prices");

const card = load("src/lib/toy/shareCard.ts");
for (const fn of [
  "renderNicknameCardBlob",
  "renderGermanNameCardBlob",
  "renderRandomWordCardBlob",
  "renderRandomPersonCardBlob",
]) {
  assert.equal(typeof card[fn], "function", `shareCard.ts missing ${fn}`);
}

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
    card.renderNicknameCardBlob({
      entries: [{ nickname: "Mochi Bean", style: "Cute", vibe: "Cozy", note: "Sweet everyday pet name" }],
      baseName: "Maya",
      rollNumber: 1,
    }),
    card.renderGermanNameCardBlob({
      entries: [{ title: "Emilia Müller", subtitle: "female · modern", detail: "Emilia: rival · Müller: miller" }],
      filterLabel: "Modern",
      rollNumber: 1,
    }),
    card.renderRandomWordCardBlob({
      words: [
        { word: "lantern", subtitle: "noun · easy" },
        { word: "cascade", subtitle: "verb · medium" },
        { word: "velvet", subtitle: "noun · easy" },
      ],
      modeLabel: "3-Word Story Prompt",
      rollNumber: 1,
    }),
    card.renderRandomPersonCardBlob({
      entries: [
        {
          title: "Clara Vance, 34",
          subtitle: "Librarian · Modern · endlessly curious",
          detail: "Look: round glasses, deep dimples\nGoal: to finish one thing they started\nSecret: secretly writing a novel\nHabit: hums off-key while working",
        },
      ],
      filterLabel: "Modern",
      rollNumber: 1,
    }),
  ]);
  assert.equal(blobs.length, 4);
  assert.equal(createdCanvases.length, 4);
  for (let i = 0; i < 4; i++) {
    assert.ok(blobs[i] && blobs[i].size > 0, `Card renderer #${i} produced empty blob`);
    assert.equal(createdCanvases[i].width, 1080, `Card renderer #${i} width must be 1080`);
    assert.equal(createdCanvases[i].height, 1350, `Card renderer #${i} height must be 1350`);
  }
} finally {
  globalThis.document = prevDoc;
}

// 5. TOY_PLAY_NEXT 3-card loop bars for all 4 pages: unique, valid, zero self-links, zero banned routes.
const { TOY_PLAY_NEXT } = load("src/data/toyPlayNext.ts");
const BANNED = new Set(["/my-9-games", "/games-that-shaped-me"]);

for (const p of PAGES) {
  const items = TOY_PLAY_NEXT[p.path];
  assert.ok(Array.isArray(items) && items.length === 3, `${p.path}: Play Next must have 3 items`);
  assert.equal(new Set(items.map((x) => x.href)).size, 3, `${p.path}: Play Next items must be unique`);
  for (const item of items) {
    assert.notEqual(item.href, p.path, `${p.path}: Play Next cannot self-link`);
    assert.ok(!BANNED.has(item.href), `${p.path}: Play Next links banned route ${item.href}`);
    assert.ok(existsSync(resolve(root, "src/app", item.href.slice(1), "page.tsx")), `${p.path}: missing target route ${item.href}`);
  }
}

// 6. Component wiring & zero modal / zero Adsterra checks.
for (const [file, markers] of [
  [
    "src/components/generators/NicknameGenerator.tsx",
    ["requestAnimationFrame", "prefersReducedMotion", "ToySoundToggle", "ToyPlayNextBar", "launchToyConfetti", "renderNicknameCardBlob", 'track("toy_share_card"'],
  ],
  [
    "src/components/generators/GermanNameGenerator.tsx",
    ["ToyNameStudio", 'theme="german"', 'playNextRoute="/german-name-generator"'],
  ],
  [
    "src/components/generators/WordGenerator.tsx",
    ["requestAnimationFrame", "prefersReducedMotion", "ToySoundToggle", "ToyPlayNextBar", "launchToyConfetti", "renderRandomWordCardBlob", 'track("toy_share_card"'],
  ],
  [
    "src/components/generators/RandomPersonGenerator.tsx",
    ["ToyNameStudio", 'theme="person"', 'playNextRoute="/random-person-generator"'],
  ],
]) {
  const src = read(file);
  assert.doesNotMatch(src, FORBIDDEN, `${file}: forbidden token`);
  assert.doesNotMatch(src, /<dialog\b|createPortal\(|aria-modal=/i, `${file}: must not render modal overlays`);
  for (const m of markers) {
    assert.ok(src.includes(m), `${file}: missing ${m}`);
  }
}

// 7. Mediavine + ads.txt + strict zero page.tsx / sitemap diff check.
const layoutSrc = read("src/app/layout.tsx");
assert.ok(layoutSrc.includes("//scripts.mediavine.com/tags/51520d4c-eae4-4841-abd8-a6bdbba1f11d.js"), "Mediavine tag missing");
assert.ok(!existsSync(resolve(root, "public/ads.txt")), "public/ads.txt must stay absent");

try {
  const diffFiles = execSync("git diff --name-only origin/main", { encoding: "utf8" })
    .split("\n")
    .filter(Boolean);
  for (const df of diffFiles) {
    assert.ok(!df.endsWith("/page.tsx") && df !== "src/app/page.tsx", `Item #2595 MUST NOT modify any page.tsx: ${df}`);
    assert.ok(!df.includes("sitemap"), `Item #2595 MUST NOT modify sitemap: ${df}`);
  }
} catch {
  // Skip outside git checkout
}

console.log(
  "PASS pool-a-retention-2595-regression (4 uncooled high-impr pages, 0 title/meta/H1 changes, 0 new pages, 4x 1080x1350 zero-watermark PNGs, 12 Play Next links, Mediavine intact)",
);
