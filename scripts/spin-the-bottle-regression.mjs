// Regression suite for /spin-the-bottle (2026-12-28):
//  1. Physics & angle-to-sector mapping math across 2..16 players, wrap-around, negative angles,
//     damped easing curve monotonicity, and no-repeat cycle resets.
//  2. >=120 unique, 100% Mediavine brand-safe prompts across 4 packs + strict blocklist check.
//  3. Page metadata (Title <=58c, Meta 140-155c, title.absolute), SoftwareApplication + FAQPage JSON-LD,
//     0 AggregateRating, 0 AI APIs, 0 Adsterra/adsbygoogle, Mediavine tag intact, public/ads.txt absent.
//  4. Non-orphan SSR inbound links, reciprocal outbound links, sitemap (664 URLs, 0 localhost),
//     llms.txt (2026-12-28), adPublicPaths.json, EN_ONLY_PATHS, and 0 diff on cooldown/occupied pages.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { execSync } from "node:child_process";
import { load } from "./lib/load-typescript.mjs";

const read = (p) => readFileSync(p, "utf8");

const data = load("src/data/spinTheBottle.ts");
const engine = load("src/lib/generators/spinTheBottle.ts");
const { RANDOM_GENERATORS } = load("src/data/generators/registry.ts");
const { RELATED_TOOLS } = load("src/data/relatedTools.ts");
const { EN_ONLY_PATHS } = load("src/i18n/config.ts");
const sitemap = load("src/app/sitemap.ts").default();

// =========================================================================
// 1. Physics & Angle-to-Sector Mapping Math
// =========================================================================
assert.equal(engine.MIN_PLAYERS, 2);
assert.equal(engine.MAX_PLAYERS, 16);
assert.equal(engine.DEFAULT_PLAYERS.length, 6);

assert.equal(engine.normalizeAngle(0), 0);
assert.equal(engine.normalizeAngle(360), 0);
assert.equal(engine.normalizeAngle(-30), 330);
assert.equal(engine.normalizeAngle(750), 30);
assert.equal(engine.normalizeAngle(Number.NaN), 0);

// Exact sector mapping for every player count 2..16
for (let count = 2; count <= 16; count++) {
  const span = 360 / count;
  assert.equal(engine.sectorSpan(count), span);
  for (let i = 0; i < count; i++) {
    const center = engine.sectorCenterAngle(i, count);
    assert.equal(
      engine.sectorIndexFromAngle(center, count),
      i,
      `count=${count} center=${center} should map to ${i}`,
    );
    assert.equal(
      engine.sectorIndexFromAngle(center + span * 0.4, count),
      i,
      `count=${count} center+0.4*span should map to ${i}`,
    );
    assert.equal(
      engine.sectorIndexFromAngle(center - span * 0.4, count),
      i,
      `count=${count} center-0.4*span should map to ${i}`,
    );
    // Wrap-around + multi-rotation invariance
    assert.equal(
      engine.sectorIndexFromAngle(center + 360 * 7, count),
      i,
      `count=${count} center+7 turns should map to ${i}`,
    );
    assert.equal(
      engine.sectorIndexFromAngle(center - 360 * 3, count),
      i,
      `count=${count} center-3 turns should map to ${i}`,
    );
  }
}

// Damped spin progress curve: 0 -> 1, strictly monotonic, decelerating near end
assert.equal(engine.dampedSpinProgress(0), 0);
assert.equal(engine.dampedSpinProgress(1), 1);
let prevProg = -1;
for (let step = 0; step <= 100; step++) {
  const p = engine.dampedSpinProgress(step / 100);
  assert.ok(p >= prevProg && p >= 0 && p <= 1, `dampedSpinProgress monotonic at ${step}%`);
  prevProg = p;
}
const earlyGain = engine.dampedSpinProgress(0.2) - engine.dampedSpinProgress(0);
const lateGain = engine.dampedSpinProgress(1.0) - engine.dampedSpinProgress(0.8);
assert.ok(earlyGain > lateGain * 5, `expected strong deceleration: early=${earlyGain}, late=${lateGain}`);

// Deterministic spin plan tests: lands strictly inside target sector, 5..8 turns, no-repeat coverage
let seed = 1337;
const seededRng = () => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 4294967296;
};

for (let count = 2; count <= 16; count++) {
  let angle = 0;
  const used = new Set();
  for (let round = 0; round < count; round++) {
    const plan = engine.computeSpinPlan({
      currentAngle: angle,
      playerCount: count,
      usedIndices: used,
      avoidRepeats: true,
      rng: seededRng,
    });
    assert.equal(plan.resetCycle, false, `round ${round}/${count} should not reset yet`);
    assert.ok(!used.has(plan.targetIndex), `no-repeat violated at count=${count} round=${round}`);
    assert.ok(plan.turns >= 5 && plan.turns <= 8, `turns out of bounds: ${plan.turns}`);
    assert.ok(plan.targetAngle > angle + 5 * 360 - 0.001, "must rotate forward at least 5 full turns");
    assert.equal(
      engine.sectorIndexFromAngle(plan.targetAngle, count),
      plan.targetIndex,
      `targetAngle ${plan.targetAngle} did not resolve to targetIndex ${plan.targetIndex} (count=${count})`,
    );
    used.add(plan.targetIndex);
    angle = plan.targetAngle;
  }
  assert.equal(used.size, count, `all ${count} players should be picked exactly once per cycle`);

  // Next spin must reset cycle cleanly
  const nextCyclePlan = engine.computeSpinPlan({
    currentAngle: angle,
    playerCount: count,
    usedIndices: used,
    avoidRepeats: true,
    rng: seededRng,
  });
  assert.equal(nextCyclePlan.resetCycle, true, `cycle should reset after ${count} picks`);
  assert.equal(engine.sectorIndexFromAngle(nextCyclePlan.targetAngle, count), nextCyclePlan.targetIndex);
}
console.log("PASS 1/4: Physics, angle-to-sector mapping (2..16 players), damped easing & no-repeat cycle verified");

// =========================================================================
// 2. >=120 Brand-Safe Prompts + Strict Mediavine Blocklist Audit
// =========================================================================
assert.equal(data.SPIN_PACKS.length, 4, "Expected 4 brand-safe packs");
assert.ok(data.SPIN_PROMPTS.length >= 120, `Expected >=120 prompts, got ${data.SPIN_PROMPTS.length}`);

const ids = new Set();
const texts = new Set();
for (const pack of data.SPIN_PACKS) {
  const packPrompts = data.SPIN_PROMPTS.filter((p) => p.pack === pack.id);
  assert.ok(packPrompts.length >= 30, `Pack ${pack.id} must have >=30 prompts (got ${packPrompts.length})`);
}

// Mediavine brand-safety blocklist (adult/explicit/romance/alcohol/drinking)
const BRAND_SAFETY_BLOCKLIST = [
  /\bkiss(?:es|ed|ing)?\b/i,
  /\bmake\s*out\b/i,
  /\bsex(?:y|ual)?\b/i,
  /\bnaked\b/i,
  /\bnude\b/i,
  /\bstrip(?:ping|ped)?\b/i,
  /\bdrunk\b/i,
  /\balcohol\b/i,
  /\bbeer\b/i,
  /\bwine\b/i,
  /\bvodka\b/i,
  /\btequila\b/i,
  /\bwhiskey\b/i,
  /\bchampagne\b/i,
  /\bcocktail\b/i,
  /\bbooze\b/i,
  /\bliquor\b/i,
  /\bshots?\b/i,
  /\bhangover\b/i,
  /\bdrinking\b/i,
  /\bhook\s*up\b/i,
  /\bcrush(?:es)?\b/i,
  /\bnsfw\b/i,
  /\bspicy\b/i,
  /\bnaughty\b/i,
  /\b18\+\b/i,
  /\bex-?(?:boyfriend|girlfriend|partner)\b/i,
];

for (const p of data.SPIN_PROMPTS) {
  assert.ok(!ids.has(p.id), `Duplicate prompt id: ${p.id}`);
  ids.add(p.id);
  const normText = p.text.trim().toLowerCase();
  assert.ok(!texts.has(normText), `Duplicate prompt text: ${p.text}`);
  texts.add(normText);
  assert.ok(p.text.length >= 25, `Prompt too short: ${p.id}`);
  for (const banned of BRAND_SAFETY_BLOCKLIST) {
    assert.ok(!banned.test(p.text), `Brand-safety violation in ${p.id} (${banned}): ${p.text}`);
  }
}

// Verify Truth or Dare pack has both clean truths and clean dares
const todPrompts = data.SPIN_PROMPTS.filter((p) => p.pack === "truth-or-dare");
assert.ok(todPrompts.filter((p) => p.kind === "truth").length >= 15, "Need >=15 clean truths");
assert.ok(todPrompts.filter((p) => p.kind === "dare").length >= 15, "Need >=15 clean dares");

// Verify prompt deck draws without repeats across entire mode pool
const usedPromptIds = new Set();
for (let i = 0; i < data.SPIN_PROMPTS.length; i++) {
  const { prompt, resetDeck } = engine.pickNextPrompt({
    mode: "all",
    usedPromptIds,
    rng: seededRng,
  });
  assert.equal(resetDeck, false, `prompt deck reset early at ${i}`);
  assert.ok(!usedPromptIds.has(prompt.id), `duplicate prompt drawn: ${prompt.id}`);
  usedPromptIds.add(prompt.id);
}
const { resetDeck } = engine.pickNextPrompt({ mode: "all", usedPromptIds, rng: seededRng });
assert.equal(resetDeck, true, "prompt deck should reset once all prompts are drawn");

console.log(`PASS 2/4: ${data.SPIN_PROMPTS.length} unique brand-safe prompts across 4 packs passed Mediavine blocklist & no-repeat deck tests`);

// =========================================================================
// 3. Page Metadata, JSON-LD, Brand Safety & Mediavine Guardrails
// =========================================================================
const pageSrc = read("src/app/spin-the-bottle/page.tsx");
const toolSrc = read("src/components/generators/SpinTheBottleTool.tsx");
const cardSrc = read("src/lib/generators/spinTheBottleCard.ts");

const titleMatch = pageSrc.match(/const TITLE = "([^"]+)";/);
const descMatch = pageSrc.match(/const DESCRIPTION =\s*\n?\s*"([^"]+)";/);
assert.ok(titleMatch, "Missing TITLE constant");
assert.ok(descMatch, "Missing DESCRIPTION constant");
const TITLE = titleMatch[1];
const DESCRIPTION = descMatch[1];

assert.ok(TITLE.length > 0 && TITLE.length <= 58, `TITLE too long (${TITLE.length}c > 58c): ${TITLE}`);
assert.ok(DESCRIPTION.length >= 140 && DESCRIPTION.length <= 155, `DESCRIPTION length ${DESCRIPTION.length}c not in 140-155c: ${DESCRIPTION}`);
assert.match(pageSrc, /title:\s*\{\s*absolute:\s*TITLE\s*\}/, "Must use title.absolute");
assert.ok(pageSrc.includes('schemaType="SoftwareApplication"'), "Must emit SoftwareApplication JSON-LD");
assert.ok(pageSrc.includes("faq={FAQ}"), "Must emit FAQPage JSON-LD");
assert.ok(pageSrc.includes("inShort={"), "Must render first-screen In Short direct answer");
assert.ok(pageSrc.includes('updated="2026-12-28"'), "Updated date must be 2026-12-28");

// Zero AggregateRating, zero AI API, zero Adsterra/adsbygoogle
for (const [label, src] of [
  ["page.tsx", pageSrc],
  ["SpinTheBottleTool.tsx", toolSrc],
  ["spinTheBottleCard.ts", cardSrc],
]) {
  assert.ok(!/AggregateRating|adsterra|adsbygoogle|openai|anthropic|openrouter|\/api\/ai/i.test(src), `${label}: forbidden token found`);
}

// Verify 1080x1350 PNG card export dimensions + Web Audio + Spacebar shortcut
assert.ok(cardSrc.includes("CARD_WIDTH = 1080") && cardSrc.includes("CARD_HEIGHT = 1350"), "PNG export must be 1080x1350");
assert.ok(toolSrc.includes("AudioContext") && toolSrc.includes('event.code !== "Space"'), "Must support Web Audio & Spacebar shortcut");

// Check Mediavine script intact & public/ads.txt absent
const layoutSrc = read("src/app/layout.tsx");
assert.ok(layoutSrc.includes("//scripts.mediavine.com/tags/51520d4c-eae4-4841-abd8-a6bdbba1f11d.js"), "Mediavine tag must stay intact");
assert.ok(!existsSync("public/ads.txt"), "public/ads.txt must stay absent");

console.log(`PASS 3/4: Metadata (title=${TITLE.length}c, desc=${DESCRIPTION.length}c), JSON-LD, 1080x1350 PNG, Web Audio & Mediavine intact`);

// =========================================================================
// 4. Non-Orphan Inlinks, Outbound Links, Sitemap (664), llms.txt & 0 Cooldown Diff
// =========================================================================
// Sitemap & EN_ONLY_PATHS & adPublicPaths.json
assert.ok(EN_ONLY_PATHS.has("/spin-the-bottle"), "/spin-the-bottle must be in EN_ONLY_PATHS");
assert.equal(sitemap.length, 664, `Expected 664 sitemap URLs, got ${sitemap.length}`);
assert.ok(sitemap.some((e) => e.url === "https://randomtopics.app/spin-the-bottle"), "sitemap missing /spin-the-bottle");
assert.ok(sitemap.every((e) => !/localhost/i.test(e.url)), "sitemap must not contain localhost");

const adPublicPaths = JSON.parse(read("src/data/adPublicPaths.json"));
assert.ok(adPublicPaths.includes("/spin-the-bottle"), "adPublicPaths.json missing /spin-the-bottle");

const llmsTxt = read("public/llms.txt");
assert.ok(llmsTxt.includes("https://randomtopics.app/spin-the-bottle"), "llms.txt missing /spin-the-bottle");
assert.ok(llmsTxt.includes("2026-12-28"), "llms.txt missing 2026-12-28 stamp");

// Native SSR inbound link sources (>=3)
assert.ok(
  RANDOM_GENERATORS.some((g) => g.href === "/spin-the-bottle" && !g.crossLinkOnly),
  "RANDOM_GENERATORS must include /spin-the-bottle (Homepage, /categories, Footer)",
);
assert.ok(RELATED_TOOLS.some((t) => t.href === "/spin-the-bottle"), "RELATED_TOOLS missing /spin-the-bottle");
assert.ok(read("src/components/PartyGameLinks.tsx").includes('"/spin-the-bottle"'), "PartyGameLinks missing /spin-the-bottle");

// Reciprocal outbound links inside /spin-the-bottle
for (const outHref of [
  "/truth-or-dare",
  "/would-you-rather",
  "/wheel-of-names",
  "/2027-bingo-card",
  "/new-year-trivia-generator",
]) {
  assert.ok(pageSrc.includes(outHref), `/spin-the-bottle missing outbound link to ${outHref}`);
}

// Cooldown & occupied page protection vs origin/main
const cooldownPageDirs = [
  "src/app/yo-mama-randomizer/",
  "src/app/wheel-of-names/",
  "src/app/speech/",
  "src/app/coin-flip/",
  "src/app/wu-tang-name-generator/",
  "src/app/charades/",
  "src/app/nickname-generator/",
  "src/app/question-of-the-day/",
  "src/app/last-name-generator/",
  "src/app/es/conversation/",
  "src/app/random-country-generator/",
  "src/app/random-word-generator/",
  "src/app/headcanon-generator/",
  "src/app/german-name-generator/",
  "src/app/2027-bingo-card/",
  "src/app/2027-prediction-generator/",
  "src/app/new-year-trivia-generator/",
  "src/app/random-movie-generator/",
  "src/app/aesthetic-bio-maker/",
  "src/app/es/ruleta-de-letras/",
  "src/app/oscar-ballot/",
  "src/app/march-madness-bracket-generator/",
  "src/app/old-english-translator/",
  "src/app/old-norse-translator/",
  "src/app/random-superpower-generator/",
  "src/app/moral-dilemma-examples/",
  "src/app/xbox-username-generator/",
  "src/app/tarkov-random-weapon-generator/",
  "src/app/instagram-giveaway-picker/",
  "src/app/superhero-character-builder/",
  "src/app/hieroglyphics-translator/",
  "src/app/word-of-the-year-generator/",
  "src/app/will-you-be-my-valentine/",
  "src/app/super-bowl-bingo/",
  "src/app/super-bowl-squares/",
  "src/app/my-9-games/",
  "src/app/games-that-shaped-me/",
  "src/app/random-dessert-generator/",
  "src/app/random-cocktail-generator/",
  "src/app/random-recipe-generator/",
  "src/app/my-9-characters/",
  "src/app/my-9-grid/",
  "src/app/my-9-anime/",
  "src/app/random-marvel-character-generator/",
  "src/app/random-website-generator/",
  "src/app/family-feud-game-maker/",
  "src/app/fr/idees-de-mime/",
  "src/app/stylish-name-generator/",
  "src/app/classroom-noise-monitor/",
  "src/app/fantasy-world-generator/",
  "src/app/es/question-generator/",
  "src/app/journal-prompts/",
  "src/app/trivia-questions/",
  "src/app/fantasy-map-maker/",
  "src/app/friends-wrapped/",
  "src/app/would-you-rather/",
  "src/app/writing/",
];

try {
  const diffFiles = execSync("git diff --name-only origin/main", { encoding: "utf8" })
    .split("\n")
    .filter(Boolean);
  for (const df of diffFiles) {
    for (const cp of cooldownPageDirs) {
      assert.ok(!df.startsWith(cp), `Cooldown/occupied page modified: ${df} (rule: ${cp})`);
    }
  }
} catch (err) {
  if (!String(err.message).includes("unknown revision")) throw err;
}

console.log(`PASS 4/4: Sitemap=${sitemap.length} (0 localhost), llms.txt, adPublicPaths, SSR inlinks & 0 cooldown diffs verified`);
