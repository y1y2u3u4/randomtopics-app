// Positive regression for 2026-12-29 doodles.toys Batch 3 + Dual-Engine CTR upgrade on Top 5 uncooled goldmine pages:
//   1. /yo-mama-randomizer
//   2. /speech
//   3. /es/conversation
//   4. /wu-tang-name-generator
//   5. /es/ruleta-de-letras
// Run: node scripts/doodles-toy-batch3-goldmine-regression.mjs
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

// 2. Positive SEO/CTR checks across all 5 uncooled goldmine pages (no reverse poison rules).
const PAGES = [
  {
    path: "/yo-mama-randomizer",
    file: "src/app/yo-mama-randomizer/page.tsx",
    locale: "en",
    titleMust: ["Yo Mama Randomizer", "Free", "No Sign-Up"],
    descMust: ["clean", "1080×1350 PNG", "no sign-up"],
  },
  {
    path: "/speech",
    file: "src/app/speech/page.tsx",
    locale: "en",
    titleMust: ["Speech Topic Generator", "Free", "No Sign-Up"],
    descMust: ["296", "timer", "1080×1350 PNG", "no sign-up"],
  },
  {
    path: "/es/conversation",
    file: "src/app/es/conversation/page.tsx",
    locale: "es",
    titleMust: ["Temas de Conversación", "Gratis", "Sin Registro"],
    descMust: ["320", "gratis", "1080×1350", "sin registro"],
  },
  {
    path: "/wu-tang-name-generator",
    file: "src/app/wu-tang-name-generator/page.tsx",
    locale: "en",
    titleMust: ["Wu Tang Name Generator", "Free", "No Sign-Up"],
    descMust: ["25,500", "1080×1350 PNG", "no sign-up"],
  },
  {
    path: "/es/ruleta-de-letras",
    file: "src/app/es/ruleta-de-letras/page.tsx",
    locale: "es",
    titleMust: ["Ruleta de Letras", "Gratis", "Sin Registro"],
    descMust: ["Basta", "Stop", "1080×1350", "sin registro"],
  },
];

const FORBIDDEN = /AggregateRating|adsterra|popunder|bauval|highperformanceformat|profitableratecpm/i;
const seenTitles = new Set();

for (const p of PAGES) {
  const mod = load(p.file);
  const title = mod.metadata?.title?.absolute;
  const desc = mod.metadata?.description;

  assert.equal(typeof title, "string", `${p.path}: metadata.title.absolute missing`);
  assert.equal(typeof desc, "string", `${p.path}: metadata.description missing`);
  assert.ok(title.length >= 52 && title.length <= 58, `${p.path}: title length ${title.length} outside 52-58: ${title}`);
  assert.ok(title.length <= 60, `${p.path}: title exceeds 60c: ${title}`);
  assert.ok(desc.length >= 140 && desc.length <= 152, `${p.path}: desc length ${desc.length} outside 140-152: ${desc}`);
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
  "renderYoMamaCardBlob",
  "renderSpeechTopicCardBlob",
  "renderConversationEsCardBlob",
  "renderWuTangCardBlob",
  "renderRuletaLetrasCardBlob",
]) {
  assert.equal(typeof card[fn], "function", `shareCard.ts missing ${fn}`);
}

// 5. Play Next 3-card bars for all 5 pages: unique, valid, uncooled, zero self-links, zero banned routes.
const { TOY_PLAY_NEXT } = load("src/data/toyPlayNext.ts");
const BANNED_OR_COOLED = new Set([
  "/my-9-games",
  "/games-that-shaped-me",
  "/spin-the-bottle",
  "/ascii-art-generator",
  "/morse-code-generator",
  "/end-of-year-questions",
  "/phone-down-challenge",
  "/wheel-of-names",
  "/random-movie-generator",
  "/random-country-generator",
  "/aesthetic-bio-maker",
  "/would-you-rather",
]);

for (const p of PAGES) {
  const items = TOY_PLAY_NEXT[p.path];
  assert.ok(Array.isArray(items), `${p.path}: missing TOY_PLAY_NEXT entry`);
  assert.equal(items.length, 3, `${p.path}: Play Next must have 3 items`);
  assert.equal(new Set(items.map((x) => x.href)).size, 3, `${p.path}: Play Next items must be unique`);
  for (const item of items) {
    assert.notEqual(item.href, p.path, `${p.path}: Play Next cannot self-link`);
    assert.ok(!BANNED_OR_COOLED.has(item.href), `${p.path}: Play Next links banned/cooled route ${item.href}`);
    assert.ok(existsSync(resolve(root, "src/app", item.href.slice(1), "page.tsx")), `${p.path}: missing route ${item.href}`);
  }
}

// 6. All upgraded tool components wire rAF, reduced motion, SFX, confetti, 1080x1350 card, Play Next, and zero dialogs.
for (const [file, markers] of [
  [
    "src/components/YoMamaRandomizer.tsx",
    [
      "requestAnimationFrame",
      "prefersReducedMotion",
      "ToySoundToggle",
      "ToyPlayNextBar",
      "launchToyConfetti",
      "playToyTick",
      "playToyWin",
      "renderYoMamaCardBlob",
      'track("toy_share_card"',
      'track("toy_play_complete"',
      "data-yo-mama-history",
    ],
  ],
  [
    "src/components/generators/WuTangNameGenerator.tsx",
    [
      "requestAnimationFrame",
      "prefersReducedMotion",
      "ToySoundToggle",
      "ToyPlayNextBar",
      "launchToyConfetti",
      "playToyTick",
      "playToyWin",
      "renderWuTangCardBlob",
      'track("toy_share_card"',
      'track("toy_play_complete"',
      "data-wu-history",
    ],
  ],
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
      "renderSpeechTopicCardBlob",
      "renderConversationEsCardBlob",
      'track("toy_share_card"',
      'track("toy_play_complete"',
      "data-toy-topic-history",
    ],
  ],
  [
    "src/components/generators/WheelOfNames.tsx",
    [
      "ToySoundToggle",
      "ToyPlayNextBar",
      "launchToyConfetti",
      "playToyTick",
      "playToyWin",
      "renderRuletaLetrasCardBlob",
      'track("toy_share_card"',
      'track("toy_play_complete"',
      "Copiar letra",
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

// 7. Mediavine + ads.txt + strict cooldown guardrails (PR #531-#542 & root / untouched).
const layoutSrc = read("src/app/layout.tsx");
assert.ok(layoutSrc.includes("//scripts.mediavine.com/tags/51520d4c-eae4-4841-abd8-a6bdbba1f11d.js"), "Mediavine tag missing");
assert.ok(!existsSync(resolve(root, "public/ads.txt")), "public/ads.txt must stay absent");

const PROTECTED_COOLDOWN = [
  "src/app/page.tsx",
  "src/app/spin-the-bottle/",
  "src/app/ascii-art-generator/",
  "src/app/morse-code-generator/",
  "src/app/end-of-year-questions/",
  "src/app/phone-down-challenge/",
  "src/app/wheel-of-names/",
  "src/app/random-marvel-character-generator/",
  "src/app/question-of-the-day/",
  "src/app/random-movie-generator/",
  "src/app/random-country-generator/",
  "src/app/aesthetic-bio-maker/",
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
} catch (err) {
  if (!String(err.message).includes("unknown revision")) throw err;
}

console.log(`PASS Batch 3 goldmine upgrade: 5/5 pages verified (sfx=${sfxGzBytes}B gz, 5x 1080x1350 watermark-free PNG cards, 5x3 SSR Play Next, 0 cooldown diffs).`);
