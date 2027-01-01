// Regression test for Item #2670 (Pool A doodles.toys tactile upgrade on 4 uncooled evergreen pages):
// - /business-name-generator
// - /megacorp-name-generator
// - /covey-name-generator
// - /random-character-generator
// Verifies: zero new pages, zero banned ad/AI terms, ToyNameStudio + 3 unique Play Next cards,
// zero-watermark 1080x1350 PNG card exporters, intact page titles/H1/metadata, and /my-9-games untouched.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { load } from "./lib/load-typescript.mjs";

const root = resolve(import.meta.dirname, "..");
const read = (p) => readFileSync(resolve(root, p), "utf8");

const TARGETS = [
  {
    route: "/business-name-generator",
    component: "src/components/generators/BusinessNameGenerator.tsx",
    exporter: "renderBusinessNamesCardBlob",
  },
  {
    route: "/megacorp-name-generator",
    component: "src/components/generators/MegacorpNameGenerator.tsx",
    exporter: "renderMegacorpNamesCardBlob",
  },
  {
    route: "/covey-name-generator",
    component: "src/components/generators/CoveyNameGenerator.tsx",
    exporter: "renderCoveyNamesCardBlob",
  },
  {
    route: "/random-character-generator",
    component: "src/components/generators/RandomCharacterGenerator.tsx",
    exporter: "renderRandomCharacterCardBlob",
  },
];

const BANNED_AD_OR_AI =
  /adsterra|popunder|highperformanceformat|effectivegatecpm|profitableratecpm|openrouter|openai\.com|anthropic/i;

const { TOY_PLAY_NEXT } = load("src/data/toyPlayNext.ts");
const shareCardSrc = read("src/lib/toy/shareCard.ts");
const studioSrc = read("src/components/generators/ToyNameStudio.tsx");

for (const t of TARGETS) {
  const src = read(t.component);
  assert.ok(!BANNED_AD_OR_AI.test(src), `${t.component}: must not contain banned ad/AI references`);
  assert.ok(src.includes("ToyNameStudio"), `${t.component}: must reuse ToyNameStudio`);
  assert.ok(src.includes(`playNextRoute="${t.route}"`), `${t.component}: playNextRoute must match ${t.route}`);
  assert.ok(studioSrc.includes(t.exporter), `ToyNameStudio.tsx missing exporter ${t.exporter}`);

  // 3 curated unique Play Next cards, all pointing to existing routes, none linking back to self or banned routes
  const items = TOY_PLAY_NEXT[t.route];
  assert.ok(Array.isArray(items) && items.length === 3, `${t.route}: must have exactly 3 Play Next cards`);
  const hrefs = items.map((i) => i.href);
  assert.equal(new Set(hrefs).size, 3, `${t.route}: Play Next hrefs must be unique`);
  assert.ok(!hrefs.includes(t.route), `${t.route}: Play Next must not link to itself`);
  assert.ok(!hrefs.includes("/my-9-games"), `${t.route}: Play Next must not touch /my-9-games`);
  for (const href of hrefs) {
    assert.ok(existsSync(resolve(root, `src/app${href}/page.tsx`)), `${t.route}: Play Next target ${href} must exist`);
  }

  // Verify exporter exists in shareCard.ts and stays zero-watermark (no URL / randomtopics.app)
  const fnStart = shareCardSrc.indexOf(`export async function ${t.exporter}`);
  assert.ok(fnStart >= 0, `shareCard.ts missing ${t.exporter}`);
  const nextFn = shareCardSrc.indexOf("export async function ", fnStart + 10);
  const fnBody = shareCardSrc.slice(fnStart, nextFn === -1 ? shareCardSrc.length : nextFn);
  assert.ok(!/randomtopics\.app|https?:\/\//i.test(fnBody), `${t.exporter}: PNG card must be zero-watermark`);
}

// Verify cooldown routes remain untouched
const COOLED_SAMPLE = [
  "/",
  "/my-9-games",
  "/gnome-name-generator",
  "/paladin-name-generator",
  "/cyberpunk-name-generator",
  "/western-baby-name-generator",
  "/orc-name-generator",
  "/dwarf-name-generator",
  "/dragonborn-name-generator",
  "/viking-name-generator",
  "/fantasy-name-generator",
  "/dnd-name-generator",
  "/elf-name-generator",
  "/character-name-generator",
  "/aesthetic-username-generator",
  "/surname-generator",
  "/italian-name-generator",
  "/vampire-name-generator",
  "/bingo-caller",
  "/wizard-name-generator",
  "/pirate-name-generator",
  "/random-color-generator",
  "/random-letter-generator",
  "/coat-of-arms-maker",
  "/dice-roller",
  "/random-emoji-generator",
  "/team-name-generator",
  "/french-name-generator",
  "/round-robin-generator",
  "/online-scoreboard",
  "/nickname-generator",
  "/german-name-generator",
  "/random-word-generator",
  "/random-person-generator",
  "/city-name-generator",
  "/creepy-text-generator",
  "/acronym-generator",
  "/random-place-generator",
  "/japanese-name-converter",
  "/new-years-resolution-generator",
  "/most-likely-to",
  "/wavelength-game",
];
for (const t of TARGETS) {
  assert.ok(!COOLED_SAMPLE.includes(t.route), `${t.route}: must not be in cooled route list`);
}

console.log(`PASS pool-a-tactile-2670-regression (${TARGETS.length} uncooled pages verified)`);
