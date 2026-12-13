// Regression test for /imposter-game and /wavelength-game party games (Item #1398).
// Run: node scripts/imposter-wavelength-games-regression.mjs
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { load } from "./lib/load-typescript.mjs";

const root = resolve(import.meta.dirname, "..");
const read = (p) => readFileSync(resolve(root, p), "utf8");

// 1. Imposter Game data & pure logic checks
const imp = load("src/lib/generators/imposterGame.ts");

assert.equal(imp.IMPOSTER_CATEGORIES.length, 6, "Imposter must have 6 categories");
assert.ok(
  imp.IMPOSTER_WORDS.length >= 180,
  `Imposter word bank must have >= 180 words (got ${imp.IMPOSTER_WORDS.length})`,
);

// Zero duplicates across entire Imposter bank (normalized lowercase)
const impWordSet = new Set();
const impIdSet = new Set();
for (const entry of imp.IMPOSTER_WORDS) {
  const norm = entry.word.trim().toLowerCase();
  assert.ok(norm.length >= 3, `Invalid imposter word: ${entry.word}`);
  assert.ok(!impWordSet.has(norm), `Duplicate imposter word: ${entry.word}`);
  assert.ok(!impIdSet.has(entry.id), `Duplicate imposter id: ${entry.id}`);
  impWordSet.add(norm);
  impIdSet.add(entry.id);
}

// Each of the 6 categories has >= 30 words
for (const cat of imp.IMPOSTER_CATEGORIES) {
  const count = imp.IMPOSTER_WORDS.filter((w) => w.category === cat.id).length;
  assert.ok(count >= 30, `Imposter category ${cat.id} must have >= 30 words (got ${count})`);
}

// Player clamping & imposter count bounds
assert.equal(imp.clampPlayerCount(1), 3);
assert.equal(imp.clampPlayerCount(3), 3);
assert.equal(imp.clampPlayerCount(12), 12);
assert.equal(imp.clampPlayerCount(99), 12);
assert.equal(imp.maxImpostersForPlayers(3), 1);
assert.equal(imp.maxImpostersForPlayers(4), 1);
assert.equal(imp.maxImpostersForPlayers(5), 2);
assert.equal(imp.maxImpostersForPlayers(12), 2);
assert.equal(imp.clampImposterCount(2, 4), 1);
assert.equal(imp.clampImposterCount(2, 6), 2);

// Name sanitization
const sanitized = imp.sanitizePlayerNames(["  Alice  ", "", "Bob"], 4);
assert.deepEqual(sanitized, ["Alice", "Player 2", "Bob", "Player 4"]);

// Deal round & vote evaluation
const dealt = imp.dealImposterRound(
  {
    roundNumber: 1,
    playerNames: ["Alice", "Bob", "Cara", "Dan", "Eve", "Finn"],
    playerCount: 6,
    imposterCount: 2,
    category: "holiday-christmas",
    hintEnabled: true,
    discussionSeconds: 180,
    usedWordIds: [],
  },
  () => 0.25,
);
assert.equal(dealt.round.players.length, 6);
assert.equal(dealt.round.imposterIndices.length, 2);
assert.equal(dealt.round.secretWord.category, "holiday-christmas");
assert.equal(dealt.round.hintEnabled, true);
assert.equal(dealt.nextUsedWordIds.length, 1);

const impIdx = dealt.round.imposterIndices[0];
const civIdx = dealt.round.players.find((p) => !p.isImposter).index;
const crewWin = imp.evaluateImposterVote(dealt.round, impIdx);
assert.equal(crewWin.caughtImposter, true);
assert.equal(crewWin.winner, "crew");
const impWin = imp.evaluateImposterVote(dealt.round, civIdx);
assert.equal(impWin.caughtImposter, false);
assert.equal(impWin.winner, "imposter");

// No-repeat deck reshuffle check for a single category
{
  const catWords = imp.IMPOSTER_WORDS.filter((w) => w.category === "food-drinks");
  let used = [];
  const seen = new Set();
  for (let i = 0; i < catWords.length; i++) {
    const draw = imp.drawImposterWord("food-drinks", used, () => 0);
    assert.equal(draw.reshuffled, false);
    assert.ok(!seen.has(draw.word.id), `Repeated word before deck exhausted: ${draw.word.id}`);
    seen.add(draw.word.id);
    used = draw.nextUsedIds;
  }
  const wrap = imp.drawImposterWord("food-drinks", used, () => 0);
  assert.equal(wrap.reshuffled, true, "Deck should reshuffle cleanly once exhausted");
}
assert.equal(imp.formatCountdown(125), "2:05");
assert.equal(imp.formatCountdown(0), "0:00");

// Zoom / Remote Host DM formatters (Item #1433)
{
  const civDm = imp.formatZoomPlayerMessage(dealt.round, civIdx);
  assert.ok(civDm.includes("CIVILIAN"), "Civilian Zoom DM must state CIVILIAN");
  assert.ok(
    civDm.includes(dealt.round.secretWord.word),
    "Civilian Zoom DM must include the secret word",
  );

  const impDm = imp.formatZoomPlayerMessage(dealt.round, impIdx);
  assert.ok(impDm.includes("YOU ARE THE IMPOSTER"), "Imposter Zoom DM must state Imposter role");
  assert.ok(
    !impDm.includes(dealt.round.secretWord.word),
    "Imposter Zoom DM must NEVER leak the secret word",
  );
  assert.ok(
    impDm.includes(dealt.round.categoryLabel),
    "Imposter Zoom DM with hintEnabled=true must include category hint",
  );

  const hardDealt = imp.dealImposterRound(
    {
      roundNumber: 2,
      playerNames: ["A", "B", "C", "D"],
      playerCount: 4,
      imposterCount: 1,
      category: "food-drinks",
      hintEnabled: false,
      discussionSeconds: 120,
      usedWordIds: [],
    },
    () => 0.1,
  );
  const hardImpDm = imp.formatZoomPlayerMessage(hardDealt.round, hardDealt.round.imposterIndices[0]);
  assert.ok(hardImpDm.includes("No category hint"), "Hard mode Imposter DM must hide category hint");
  assert.ok(
    !hardImpDm.includes(hardDealt.round.secretWord.word),
    "Hard mode Imposter DM must never leak secret word",
  );

  const roomMsg = imp.formatZoomRoomAnnouncement(dealt.round);
  assert.ok(roomMsg.includes("Speaking Order:"), "Zoom room announcement must include speaking order");
  assert.ok(
    !roomMsg.includes(dealt.round.secretWord.word),
    "Zoom room announcement must NEVER leak the secret word",
  );
}
console.log(
  `PASS imposter-game logic + Zoom DM helpers: ${imp.IMPOSTER_WORDS.length} unique words across ${imp.IMPOSTER_CATEGORIES.length} packs`,
);

// 2. Wavelength Game data & pure logic checks
const wl = load("src/lib/generators/wavelengthGame.ts");

assert.equal(wl.WAVELENGTH_CATEGORIES.length, 3, "Wavelength must have 3 categories");
assert.ok(
  wl.WAVELENGTH_SPECTRUMS.length >= 100,
  `Wavelength must have >= 100 spectrum pairs (got ${wl.WAVELENGTH_SPECTRUMS.length})`,
);

const pairSet = new Set();
const pairIdSet = new Set();
for (const p of wl.WAVELENGTH_SPECTRUMS) {
  const leftNorm = p.left.trim().toLowerCase();
  const rightNorm = p.right.trim().toLowerCase();
  assert.ok(leftNorm.length >= 2 && rightNorm.length >= 2, `Invalid spectrum pair: ${p.id}`);
  assert.notEqual(leftNorm, rightNorm, `Spectrum poles must differ: ${p.id}`);
  const canonical = [leftNorm, rightNorm].sort().join("::");
  assert.ok(!pairSet.has(canonical), `Duplicate spectrum pair: ${p.left} <-> ${p.right}`);
  assert.ok(!pairIdSet.has(p.id), `Duplicate spectrum id: ${p.id}`);
  pairSet.add(canonical);
  pairIdSet.add(p.id);
}

// Scoring accuracy boundaries (4 / 3 / 2 / 0)
assert.equal(wl.scoreWavelengthGuess(50, 50).points, 4);
assert.equal(wl.scoreWavelengthGuess(54, 50).points, 4);
assert.equal(wl.scoreWavelengthGuess(46, 50).points, 4);
assert.equal(wl.scoreWavelengthGuess(55, 50).points, 3);
assert.equal(wl.scoreWavelengthGuess(60, 50).points, 3);
assert.equal(wl.scoreWavelengthGuess(61, 50).points, 2);
assert.equal(wl.scoreWavelengthGuess(66, 50).points, 2);
assert.equal(wl.scoreWavelengthGuess(67, 50).points, 0);
assert.equal(wl.scoreWavelengthGuess(0, 50).points, 0);

// Target value bounds
for (const sample of [0, 0.25, 0.5, 0.75, 0.9999]) {
  const t = wl.generateTargetValue(() => sample);
  assert.ok(t >= wl.TARGET_MIN && t <= wl.TARGET_MAX, `Target out of bounds: ${t}`);
}

// Geometry helpers
assert.equal(wl.dialValueToAngleDeg(0), 180);
assert.equal(wl.dialValueToAngleDeg(50), 90);
assert.equal(wl.dialValueToAngleDeg(100), 0);
assert.equal(wl.pointerCoordsToDialValue(100, 196, 200, 196), 0);
assert.equal(wl.pointerCoordsToDialValue(200, 50, 200, 196), 50);
assert.equal(wl.pointerCoordsToDialValue(300, 196, 200, 196), 100);
const wedge = wl.describeDialWedge(200, 196, 58, 164, 40, 60);
assert.ok(wedge.startsWith("M ") && wedge.endsWith("Z"), "Wedge path must be closed SVG path");

// No-repeat spectrum deck reshuffle check
{
  const holidayPairs = wl.WAVELENGTH_SPECTRUMS.filter((p) => p.category === "holiday");
  let used = [];
  for (let i = 0; i < holidayPairs.length; i++) {
    const draw = wl.drawSpectrumPair("holiday", used, () => 0);
    assert.equal(draw.reshuffled, false);
    used = draw.nextUsedIds;
  }
  const wrap = wl.drawSpectrumPair("holiday", used, () => 0);
  assert.equal(wrap.reshuffled, true, "Spectrum deck should reshuffle cleanly once exhausted");
}
// Custom spectrum pair validation & creation (Item #1433)
{
  assert.equal(wl.createCustomSpectrumPair("", "Hot", 1), null, "Empty left pole must fail");
  assert.equal(wl.createCustomSpectrumPair("A", "Hot", 1), null, "1-char pole must fail");
  assert.equal(wl.createCustomSpectrumPair("Cold", "cold", 1), null, "Identical poles must fail");
  const custom = wl.createCustomSpectrumPair("  Worst Gift  ", "Best   Gift ", 3);
  assert.ok(custom, "Valid custom pair must be created");
  assert.equal(custom.id, "custom-3");
  assert.equal(custom.left, "Worst Gift");
  assert.equal(custom.right, "Best Gift");
  assert.equal(custom.category, "custom");
}
console.log(
  `PASS wavelength-game logic + custom pairs: ${wl.WAVELENGTH_SPECTRUMS.length} unique spectrum pairs across ${wl.WAVELENGTH_CATEGORIES.length} packs`,
);

// 3. Page SEO / GEO / Compliance / Cross-link checks
const PAGES = [
  {
    route: "/imposter-game",
    file: "src/app/imposter-game/page.tsx",
    component: "src/components/generators/ImposterGameApp.tsx",
    tableAttr: "data-imposter-rules-table",
  },
  {
    route: "/wavelength-game",
    file: "src/app/wavelength-game/page.tsx",
    component: "src/components/generators/WavelengthGameApp.tsx",
    tableAttr: "data-wavelength-scoring-table",
  },
];

for (const pg of PAGES) {
  assert.ok(existsSync(resolve(root, pg.file)), `Missing page: ${pg.file}`);
  assert.ok(existsSync(resolve(root, pg.component)), `Missing component: ${pg.component}`);

  const src = read(pg.file);
  const titleMatch = src.match(/const TITLE = "([^"]+)"/);
  assert.ok(titleMatch, `${pg.route}: missing TITLE constant`);
  assert.ok(
    titleMatch[1].length <= 58,
    `${pg.route}: TITLE must be <= 58 chars (got ${titleMatch[1].length}: ${titleMatch[1]})`,
  );

  const descMatch = src.match(/const DESCRIPTION =\s*"([^"]+)"/);
  assert.ok(descMatch, `${pg.route}: missing DESCRIPTION constant`);
  assert.ok(
    descMatch[1].length <= 148,
    `${pg.route}: DESCRIPTION must be <= 148 chars (got ${descMatch[1].length}: ${descMatch[1]})`,
  );

  assert.ok(src.includes("<GeneratorPageShell"), `${pg.route}: must use GeneratorPageShell`);
  assert.ok(src.includes("inShort="), `${pg.route}: must include GEO inShort block`);
  assert.ok(src.includes(pg.tableAttr), `${pg.route}: must include reference table`);
  assert.ok(src.includes("Unofficial"), `${pg.route}: must include unofficial party tool disclaimer`);

  const compSrc = read(pg.component);
  assert.ok(compSrc.includes('track("generate_success"'), `${pg.route}: must track generate_success`);
  for (const banned of ["adsterra", "popunder", "window.open(", "eval("]) {
    assert.ok(!compSrc.toLowerCase().includes(banned), `${pg.route}: banned code ${banned}`);
  }
}

// Verify Item #1433 UI polish hooks & reveal animations
const impCompSrc = read("src/components/generators/ImposterGameApp.tsx");
assert.ok(impCompSrc.includes('data-testid="imposter-mode-zoom"'), "Missing Zoom mode switcher");
assert.ok(impCompSrc.includes('data-testid="imposter-zoom-dispatch"'), "Missing Zoom DM dispatch board");
assert.ok(impCompSrc.includes('data-testid="imposter-zoom-copy-room"'), "Missing Zoom room announcement copy");

const wlCompSrc = read("src/components/generators/WavelengthGameApp.tsx");
assert.ok(wlCompSrc.includes('data-testid="wavelength-custom-toggle-btn"'), "Missing custom pair toggle");
assert.ok(wlCompSrc.includes('data-testid="wavelength-custom-form"'), "Missing custom pair form");
assert.ok(wlCompSrc.includes('data-testid="wavelength-score-burst"'), "Missing animated score burst badge");
assert.ok(wlCompSrc.includes("wl-reveal-pop"), "Missing reveal pop animation class");

const cssSrc = read("src/app/globals.css");
assert.ok(cssSrc.includes("@keyframes wl-reveal-pop"), "Missing wl-reveal-pop keyframes");
assert.ok(cssSrc.includes("@keyframes wl-score-burst"), "Missing wl-score-burst keyframes");

// 4. Site-wide registration & bidirectional SSR links
const sitemapSrc = read("src/app/sitemap.ts");
const llmsSrc = read("public/llms.txt");
const adPaths = JSON.parse(read("src/data/adPublicPaths.json"));
const registrySrc = read("src/data/generators/registry.ts");
const relatedSrc = read("src/data/relatedTools.ts");
const i18nSrc = read("src/i18n/config.ts");
const homeSrc = read("src/app/page.tsx");
const charadesSrc = read("src/app/charades-generator/page.tsx");
const feudSrc = read("src/app/family-feud-game-maker/page.tsx");
const icebreakerSrc = read("src/app/icebreaker-questions/page.tsx");

for (const route of ["/imposter-game", "/wavelength-game"]) {
  assert.ok(sitemapSrc.includes(`"${route}"`), `sitemap.ts missing ${route}`);
  assert.ok(llmsSrc.includes(`https://randomtopics.app${route}`), `llms.txt missing ${route}`);
  assert.ok(adPaths.includes(route), `adPublicPaths.json missing ${route}`);
  assert.ok(registrySrc.includes(`"${route}"`), `registry.ts missing ${route}`);
  assert.ok(relatedSrc.includes(`"${route}"`), `relatedTools.ts missing ${route}`);
  assert.ok(i18nSrc.includes(`"${route}"`), `i18n/config.ts missing ${route}`);
  assert.ok(homeSrc.includes(`"${route}"`), `homepage missing link to ${route}`);
  assert.ok(charadesSrc.includes(`"${route}"`), `charades-generator missing link to ${route}`);
  assert.ok(feudSrc.includes(`"${route}"`), `family-feud-game-maker missing link to ${route}`);
  assert.ok(icebreakerSrc.includes(`"${route}"`), `icebreaker-questions missing link to ${route}`);
}

console.log("PASS SEO/GEO, registrations & bidirectional party cross-links for /imposter-game & /wavelength-game");
