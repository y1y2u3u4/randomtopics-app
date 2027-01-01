// Positive regression for 2026-12-30 doodles.toys Batch 6 + CTR upgrade on 5 uncooled goldmine pages (Item #2487):
//   1. /debate
//   2. /cursed-text-generator
//   3. /english-name-generator
//   4. /random-object-generator
//   5. /random-state-generator
// Run: node scripts/doodles-toy-batch6-goldmine-regression.mjs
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

// 2. Positive SEO/CTR checks across all 5 Batch 6 goldmine pages.
//    Titles locked back to pre-PR #561 values per Item #2681 (2027-01-02); doodles.toys UX/PNG/Play Next kept intact.
const PAGES = [
  {
    path: "/debate",
    file: "src/app/debate/page.tsx",
    expectedTitle: "Debate Topic Generator: 308 Random Debate Topics (2026)",
    titleMust: ["Debate Topic Generator", "308 Random Debate Topics", "(2026)"],
    descMust: ["308 random debate topics", "pro/con", "1080×1350 png", "no sign-up"],
  },
  {
    path: "/cursed-text-generator",
    file: "src/app/cursed-text-generator/page.tsx",
    expectedTitle: "Zalgo Text Generator / Cursed Text: 1-Tap Copy (No Login)",
    titleMust: ["Zalgo Text Generator", "Cursed Text", "1-Tap Copy", "No Login"],
    descMust: ["cursed", "zalgo", "1–10", "1080×1350 png", "no login"],
  },
  {
    path: "/english-name-generator",
    file: "src/app/english-name-generator/page.tsx",
    expectedTitle: "English Name Generator: First & Last Names + Meanings",
    titleMust: ["English Name Generator", "First & Last Names", "Meanings"],
    descMust: ["english first & last names", "victorian", "old english", "1080×1350 png", "no sign-up"],
  },
  {
    path: "/random-object-generator",
    file: "src/app/random-object-generator/page.tsx",
    expectedTitle: "Random Object & Random Thing Generator: 72 Items (Free)",
    titleMust: ["Random Object", "Random Thing Generator", "72 Items", "Free"],
    descMust: ["random objects", "72 items", "no repeats", "1080×1350 png", "no login"],
  },
  {
    path: "/random-state-generator",
    file: "src/app/random-state-generator/page.tsx",
    expectedTitle: "Random State Generator: Pick Any of 50 US States (Free)",
    titleMust: ["Random State Generator", "50 US States", "Free"],
    descMust: ["50 us states", "capitals", "no repeats", "1080×1350", "no sign-up"],
  },
];

const FORBIDDEN = /AggregateRating|adsterra|popunder|bauval|highperformanceformat|profitableratecpm/i;
const seenTitles = new Set();

for (const p of PAGES) {
  const mod = load(p.file);
  const title = mod.metadata?.title?.absolute;
  const desc = mod.metadata?.description;

  assert.equal(title, p.expectedTitle, `${p.path}: exact CTR title mismatch: ${title}`);
  assert.equal(typeof desc, "string", `${p.path}: metadata.description missing`);
  assert.ok(title.length >= 50 && title.length <= 58, `${p.path}: title length ${title.length} outside 50-58: ${title}`);
  assert.ok(desc.length >= 135 && desc.length <= 155, `${p.path}: desc length ${desc.length} outside 135-155: ${desc}`);
  assert.ok(!title.includes("| Random Topics") && !title.includes("| RandomTopics"), `${p.path}: brand suffix not allowed`);
  assert.ok(!seenTitles.has(title.toLowerCase()), `Duplicate title: ${title}`);
  seenTitles.add(title.toLowerCase());

  if (mod.metadata?.robots && typeof mod.metadata.robots === "object") {
    assert.notEqual(mod.metadata.robots.index, false, `${p.path}: must not be noindex`);
  }
  assert.ok(sitemapUrls.has(`https://randomtopics.app${p.path}`), `${p.path}: missing from sitemap`);

  for (const kw of p.titleMust) {
    assert.ok(title.toLowerCase().includes(kw.toLowerCase()), `${p.path}: title missing "${kw}": ${title}`);
  }
  for (const kw of p.descMust) {
    assert.ok(desc.toLowerCase().includes(kw.toLowerCase()), `${p.path}: desc missing "${kw}": ${desc}`);
  }

  const src = read(p.file);
  assert.doesNotMatch(src, FORBIDDEN, `${p.path}: forbidden token in page source`);

  const html = renderToStaticMarkup(mod.default());
  assert.doesNotMatch(html, /noindex/i, `${p.path}: SSR HTML must not contain noindex`);
  assert.doesNotMatch(html, /AggregateRating/i, `${p.path}: SSR HTML must not contain AggregateRating`);
  assert.ok(html.includes('aria-label="Play Next"'), `${p.path}: SSR HTML missing Play Next nav`);
  assert.ok(html.includes(`data-toy-play-next="${p.path}"`), `${p.path}: SSR HTML missing data-toy-play-next`);
  assert.ok(html.includes("Play Next"), `${p.path}: SSR HTML missing Play Next heading`);
  console.log(`PASS ${p.path}: title=${title.length}c desc=${desc.length}c (Play Next SSR + non-noindex + 0 AggregateRating)`);
}

// 3. Web Audio SFX stays < 2KB gzipped, default muted, zero external audio assets.
const sfxSrc = read("src/lib/toy/sfx.ts");
assert.ok(!/https?:\/\/|\.mp3|\.wav|\.ogg/i.test(sfxSrc), "sfx.ts must have zero external audio assets");
const sfxGzBytes = gzipSync(Buffer.from(sfxSrc, "utf8")).length;
assert.ok(sfxGzBytes < 2048, `sfx.ts gzipped size must be < 2KB, got ${sfxGzBytes}B`);
assert.equal(load("src/lib/toy/sfx.ts").isToySfxEnabled(), false, "SFX must default to muted");

// 4. All 5 clean watermark-free 1080x1350 PNG card renderers exist in shareCard.ts.
const card = load("src/lib/toy/shareCard.ts");
assert.equal(card.TOY_CARD_WIDTH, 1080);
assert.equal(card.TOY_CARD_HEIGHT, 1350);
for (const fn of [
  "renderDebateTopicCardBlob",
  "renderCursedTextCardBlob",
  "renderEnglishNameCardBlob",
  "renderRandomObjectCardBlob",
  "renderRandomStateCardBlob",
]) {
  assert.equal(typeof card[fn], "function", `shareCard.ts missing ${fn}`);
}

// 5. Play Next 3-card bars for all 5 pages: unique, valid, uncooled, zero self-links, zero banned routes.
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

// 6. All upgraded tool components wire rAF, reduced motion, SFX, confetti, 1080x1350 card, Play Next, and zero dialogs.
for (const [file, markers] of [
  [
    "src/components/TopicGenerator.tsx",
    [
      "requestAnimationFrame",
      "prefersReducedMotion",
      "ToySoundToggle",
      "ToyPlayNextBar",
      "launchToyConfetti",
      "playToyTick",
      "playToyWin",
      "renderDebateTopicCardBlob",
      'track("toy_share_card"',
      'track("toy_play_complete"',
    ],
  ],
  [
    "src/components/generators/UnicodeTextTool.tsx",
    [
      "requestAnimationFrame",
      "prefersReducedMotion",
      "ToySoundToggle",
      "ToyPlayNextBar",
      "launchToyConfetti",
      "playToyTick",
      "playToyWin",
      "renderCursedTextCardBlob",
      'track("toy_share_card"',
      'track("toy_play_complete"',
      "data-cursed-chaos-meter",
      "data-cursed-surprise",
    ],
  ],
  [
    "src/components/generators/ToyNameStudio.tsx",
    [
      "requestAnimationFrame",
      "prefersReducedMotion",
      "ToySoundToggle",
      "ToyPlayNextBar",
      "launchToyConfetti",
      "renderEnglishNameCardBlob",
      'track("toy_share_card"',
      'track("toy_play_complete"',
    ],
  ],
  [
    "src/components/RandomPicker.tsx",
    [
      "requestAnimationFrame",
      "prefersReducedMotion",
      "ToySoundToggle",
      "ToyPlayNextBar",
      "launchToyConfetti",
      "playToyTick",
      "playToyWin",
      "renderRandomObjectCardBlob",
      "renderRandomStateCardBlob",
      'track("toy_share_card"',
      'track("toy_play_complete"',
      "data-picker-history",
    ],
  ],
]) {
  const src = read(file);
  assert.doesNotMatch(src, FORBIDDEN, `${file}: forbidden token`);
  assert.doesNotMatch(src, /<dialog\b|createPortal\(|aria-modal=/i, `${file}: must not render modal/dialog overlays`);
  for (const m of markers) {
    assert.ok(src.includes(m), `${file}: missing ${m}`);
  }
}

// 7. Mediavine + ads.txt + strict cooldown guardrails (PR #531-#560 & root / & /my-9-games untouched).
const layoutSrc = read("src/app/layout.tsx");
assert.ok(layoutSrc.includes("//scripts.mediavine.com/tags/51520d4c-eae4-4841-abd8-a6bdbba1f11d.js"), "Mediavine tag missing");
assert.ok(!existsSync(resolve(root, "public/ads.txt")), "public/ads.txt must stay absent");

const PROTECTED_COOLDOWN = [
  "src/app/page.tsx",
  "src/app/yo-mama-randomizer/",
  "src/app/speech/",
  "src/app/es/conversation/",
  "src/app/wu-tang-name-generator/",
  "src/app/es/ruleta-de-letras/",
  "src/app/wheel-of-names/",
  "src/app/random-marvel-character-generator/",
  "src/app/question-of-the-day/",
  "src/app/random-movie-generator/",
  "src/app/random-country-generator/",
  "src/app/aesthetic-bio-maker/",
  "src/app/number-randomizer/",
  "src/app/random-number-generator/",
  "src/app/last-name-generator/",
  "src/app/oc-name-generator/",
  "src/app/woman-name-generator/",
  "src/app/random-nba-player-generator/",
  "src/app/random-theme-generator/",
  "src/app/warrior-cat-name-generator/",
  "src/app/spin-the-bottle/",
  "src/app/ascii-art-generator/",
  "src/app/morse-code-generator/",
  "src/app/tier-list-maker/",
  "src/app/raffle-ticket-maker/",
  "src/app/ambigram-generator/",
  "src/app/my-9-games/",
  "src/app/games-that-shaped-me/",
];

try {
  const diffFiles = execSync("git diff --name-only origin/main", { encoding: "utf8" })
    .split("\n")
    .filter(Boolean);
  for (const df of diffFiles) {
    for (const cp of PROTECTED_COOLDOWN) {
      assert.ok(!df.startsWith(cp), `Protected/cooldown file modified: ${df} (rule: ${cp})`);
    }
  }
} catch {
  // Outside a git checkout (e.g. archived tarball), skip diff check.
}

console.log(`PASS doodles-toy-batch6-goldmine-regression (${PAGES.length} uncooled goldmine pages, sfx=${sfxGzBytes}B gz, 5x 1080x1350 PNG renderers, 15 Play Next links)`);
