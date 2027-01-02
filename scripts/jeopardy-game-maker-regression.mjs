// Regression suite for /jeopardy-game-maker + /word-of-the-year-generator homepage link (Item #2661):
//  1. Pure domain logic: 4 presets (120 clues), 5x5 & 6x5 boards, $100-$500 & $200-$1000 scales,
//     Daily Double wager bounds, 2-6 teams scoring & clamping, 50-step Undo stack, ranking & ties,
//     JSON export/import round-trip, localStorage sanitizer, and compact URL share codec (preset + custom LZ).
//  2. SEO / GEO / Guardrails: exact title "Jeopardy Game Maker — Free, No Signup Classroom Board",
//     Sony/Jeopardy! trademark disclaimer, Factile & JeopardyLabs comparison table, default-muted audio,
//     1080x1350 PNG card dimensions, zero AI/network/Adsterra/AggregateRating/banned legacy names,
//     3-card Play Next, reciprocal links, homepage links for /jeopardy-game-maker & /word-of-the-year-generator,
//     sitemap, adPublicPaths, EN_ONLY_PATHS, llms.txt & global tool registry wiring.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { load } from "./lib/load-typescript.mjs";
import { assertSitemap, SITEMAP_BASELINE, sitemapAdditions } from "./lib/assert-sitemap.mjs";

const read = (p) => readFileSync(p, "utf8");
const jg = load("src/lib/jeopardyGame.ts");
const pageMod = load("src/app/jeopardy-game-maker/page.tsx");
const homeMod = load("src/app/page.tsx");
const { RANDOM_GENERATORS } = load("src/data/generators/registry.ts");
const { RELATED_TOOLS } = load("src/data/relatedTools.ts");
const { TOY_PLAY_NEXT } = load("src/data/toyPlayNext.ts");
const { NEXT_STEPS } = load("src/data/nextCards.ts");
const { EN_ONLY_PATHS } = load("src/i18n/config.ts");
const sitemap = load("src/app/sitemap.ts").default();
const PATH = "/jeopardy-game-maker";
const WOTY_PATH = "/word-of-the-year-generator";

// 1. Presets & Board Structure -----------------------------------------------
assert.equal(jg.JEOPARDY_PRESETS.length, 4, "Must ship 4 ready-made playable presets");
for (const preset of jg.JEOPARDY_PRESETS) {
  assert.equal(preset.categories.length, 6, `${preset.id}: must have 6 categories for 5x5 & 6x5 modes`);
  for (const cat of preset.categories) {
    assert.ok(cat.title.trim().length >= 3, `${preset.id}: category title non-empty`);
    assert.equal(cat.clues.length, 5, `${preset.id}/${cat.title}: must have 5 clues`);
    for (const q of cat.clues) {
      assert.ok(q.clue.trim().length >= 12, `${preset.id}/${cat.title}: clue text present`);
      assert.ok(q.answer.trim().length >= 3, `${preset.id}/${cat.title}: answer text present`);
    }
  }
  assert.ok(jg.getDailyDoubleIndices(preset.categories, 5).length >= 1, `${preset.id}: at least 1 Daily Double in 5x5`);
  assert.ok(jg.getDailyDoubleIndices(preset.categories, 6).length >= 2, `${preset.id}: at least 2 Daily Doubles in 6x5`);
}

// 2. Team Scoring, Bounds, Ranking & 50-Step Undo ----------------------------
const init = jg.createInitialGameState();
assert.equal(init.cols, 5);
assert.equal(init.scale, 100);
assert.equal(init.teams.length, 3, "Starts with 3 ready teams");

let teams = init.teams;
for (let i = 0; i < 10; i++) teams = jg.addTeam(teams);
assert.equal(teams.length, 6, "Caps cleanly at 6 teams");
assert.equal(new Set(teams.map((t) => t.id)).size, 6, "All team IDs unique");
assert.equal(new Set(teams.map((t) => t.colorId)).size, 6, "6 distinct palettes");

for (let i = 0; i < 10; i++) teams = jg.removeTeam(teams, teams[teams.length - 1].id);
assert.equal(teams.length, 2, "Never drops below 2 teams");

let scored = jg.applyTeamScoreDelta(init.teams, "team-1", 400);
scored = jg.applyTeamScoreDelta(scored, "team-2", -200);
scored = jg.applyTeamScoreDelta(scored, "team-3", 400);
assert.equal(scored[0].score, 400);
assert.equal(scored[1].score, -200);
assert.equal(jg.formatCurrency(-200), "-$200");
assert.equal(jg.formatCurrency(1400), "$1,400");
assert.equal(jg.applyTeamScoreDelta(init.teams, "team-1", 9999999)[0].score, jg.MAX_SCORE);
assert.equal(jg.applyTeamScoreDelta(init.teams, "team-1", -9999999)[0].score, jg.MIN_SCORE);

const rankedTie = jg.rankJeopardyTeams(scored);
assert.equal(rankedTie[0].isTiedLeader, true);
assert.equal(rankedTie[1].isTiedLeader, true);
assert.equal(rankedTie[2].rank, 3);

const scoredLead = jg.applyTeamScoreDelta(scored, "team-1", 500);
const rankedLead = jg.rankJeopardyTeams(scoredLead);
assert.equal(rankedLead[0].id, "team-1");
assert.equal(rankedLead[0].isLeader, true);
assert.equal(rankedLead[0].isTiedLeader, false);

// Daily Double wager rules
assert.equal(jg.getMaxWager(0, 100), 500, "Max wager when $0 on $100-$500 board is $500");
assert.equal(jg.getMaxWager(-300, 200), 1000, "Max wager when negative on $200-$1000 board is $1,000");
assert.equal(jg.getMaxWager(2400, 100), 2400, "Max wager scales to full team score when higher than board max");
assert.equal(jg.clampWager(9999, 600, 100), 600);
assert.equal(jg.clampWager(-10, 600, 100), jg.MIN_WAGER);

// Undo stack caps at 50 & pops LIFO
let stack = [];
for (let i = 0; i < 65; i++) {
  stack = jg.pushUndoSnapshot(
    stack,
    jg.createUndoSnapshot(
      jg.applyTeamScoreDelta(init.teams, "team-1", i * 100),
      { "0-0": i % 2 === 0 },
      `action-${i + 1}`,
    ),
  );
}
assert.equal(stack.length, jg.MAX_UNDO_HISTORY, "Undo stack caps at 50");
const popped = jg.popUndoSnapshot(stack);
assert.equal(popped.snapshot.label, "action-65");
assert.equal(popped.snapshot.teams[0].score, 6400);
assert.equal(popped.remaining.length, 49);

// 3. Compact URL Share Codec (Preset Shorthand + Custom LZ Round-Trip) -------
const presetBoard = jg.createBoardFromPreset("science-space", 6, 200);
const presetToken = jg.encodeBoardToShareToken(presetBoard);
assert.ok(presetToken.startsWith("p1."), `Preset board should use ultra-compact p1 token, got ${presetToken.slice(0, 12)}`);
assert.ok(presetToken.length < 180, `Preset share token should be compact (<180 chars), got ${presetToken.length}`);
const presetDecoded = jg.decodeBoardFromShareToken(presetToken);
assert.ok(presetDecoded);
assert.equal(presetDecoded.title, presetBoard.title);
assert.equal(presetDecoded.cols, 6);
assert.equal(presetDecoded.scale, 200);
assert.equal(presetDecoded.categories[5].title, "Space Missions");
assert.deepEqual(
  jg.getDailyDoubleIndices(presetDecoded.categories, 6),
  jg.getDailyDoubleIndices(presetBoard.categories, 6),
);

// Custom edited board with Unicode, emoji & punctuation round-trip
const customBoard = jg.createBoardFromPreset("general-knowledge", 5, 100);
customBoard.title = "Mrs. López's 5th Period Review 🌟";
customBoard.presetId = null;
customBoard.categories[0].title = "Fractions & Ratios";
customBoard.categories[0].clues[0] = {
  clue: "Equivalent to 3/4 as a percentage — café math warm-up!",
  answer: "What is 75%?",
  dailyDouble: true,
};
customBoard.categories[4].clues[4] = {
  clue: "What Japanese word means 'folded paper' (折り紙)?",
  answer: "What is origami?",
};

const customToken = jg.encodeBoardToShareToken(customBoard);
assert.ok(customToken.startsWith("j1.") || customToken.startsWith("j2."), `Custom board uses j1/j2 codec, got ${customToken.slice(0, 6)}`);
assert.ok(/^[A-Za-z0-9._-]+$/.test(customToken), "Share token is strictly URL-safe");
const customShareUrl = jg.buildShareUrl("https://randomtopics.app", customBoard);
assert.ok(customShareUrl.startsWith("https://randomtopics.app/jeopardy-game-maker#board="));
const extracted = jg.extractShareTokenFromHash(new URL(customShareUrl).hash);
assert.equal(extracted, customToken);

const customDecoded = jg.decodeBoardFromShareToken(customToken);
assert.ok(customDecoded, "Custom board decodes cleanly");
assert.equal(customDecoded.title, customBoard.title);
assert.equal(customDecoded.cols, 5);
assert.equal(customDecoded.scale, 100);
assert.equal(customDecoded.categories[0].title, "Fractions & Ratios");
assert.equal(customDecoded.categories[0].clues[0].clue, customBoard.categories[0].clues[0].clue);
assert.equal(customDecoded.categories[0].clues[0].answer, "What is 75%?");
assert.equal(customDecoded.categories[0].clues[0].dailyDouble, true);
assert.equal(customDecoded.categories[4].clues[4].clue, customBoard.categories[4].clues[4].clue);

// Malformed & tampered tokens safely return null
for (const bad of ["", "xx.abc", "j2.!!!", "p1.e30", "j1.YWJj", "j2." + "A".repeat(30000)]) {
  assert.equal(jg.decodeBoardFromShareToken(bad), null, `Malformed token must return null: ${bad.slice(0, 20)}`);
}

// JSON Export / Import + localStorage Sanitizer
const jsonExport = jg.exportBoardJson(customBoard, scoredLead);
const parsedImport = jg.parseBoardJson(jsonExport);
assert.ok(parsedImport && parsedImport.board.title === customBoard.title);
assert.equal(parsedImport.board.categories[0].clues[0].dailyDouble, true);
assert.deepEqual(parsedImport.teamNames, ["Team 1", "Team 2", "Team 3"]);
assert.equal(jg.parseBoardJson("{invalid"), null);

const persisted = jg.sanitizePersistedState({
  ...customBoard,
  teams: scoredLead,
  answered: { "0-0": true, "9-9": true, "1-2": false },
});
assert.ok(persisted && persisted.answered["0-0"] === true && !persisted.answered["9-9"]);
assert.equal(jg.sanitizePersistedState({ teams: [{ id: "solo", name: "One", score: 0 }] }), null);
console.log(`PASS 1: Jeopardy domain logic (4 presets/120 clues, scoring/undo, Daily Double, URL codec p1=${presetToken.length}c / custom=${customToken.length}c, JSON & sanitizer)`);

// 4. SEO / GEO / Guardrails / Site Wiring ------------------------------------
const pageSrc = read("src/app/jeopardy-game-maker/page.tsx");
const toolSrc = read("src/components/generators/JeopardyGameMakerTool.tsx");
const canvasSrc = read("src/lib/jeopardyShareCanvas.ts");
const libSrc = read("src/lib/jeopardyGame.ts");
const llmsTxt = read("public/llms.txt");

const title = pageSrc.match(/const TITLE =\s*"([^"]+)"/)[1];
const desc = pageSrc.match(/const DESCRIPTION =\s*\n?\s*"([^"]+)"/)[1];
assert.equal(title, "Jeopardy Game Maker — Free, No Signup Classroom Board");
assert.ok(desc.length >= 130 && desc.length <= 160, `Description length ${desc.length}`);
assert.match(pageSrc, /Sony Pictures Television/i, "Must include Sony Pictures Television trademark disclaimer");
assert.match(pageSrc, /Factile/i, "Must include honest comparison vs Factile");
assert.match(pageSrc, /JeopardyLabs/i, "Must include honest comparison vs JeopardyLabs");

assert.ok(
  canvasSrc.includes("JEOPARDY_CARD_WIDTH = 1080") &&
    canvasSrc.includes("JEOPARDY_CARD_HEIGHT = 1350"),
  "Victory PNG card must be 1080x1350",
);
assert.ok(canvasSrc.includes('"randomtopics.app"'), "Victory PNG card must include clean randomtopics.app footer");

for (const [name, src] of [
  ["lib", libSrc],
  ["canvas", canvasSrc],
  ["tool", toolSrc],
  ["page", pageSrc],
]) {
  assert.doesNotMatch(src, /openrouter|openai|anthropic|fetch\(/i, `${name}: zero AI / zero network calls`);
  assert.doesNotMatch(src, /adsterra|popunder|highperformanceformat|profitableratecpm/i, `${name}: zero banned ad tokens`);
  assert.doesNotMatch(src, /my-9-games|my\s*(?:9|nine)\s*games/i, `${name}: NEVER mention banned legacy name`);
}
assert.doesNotMatch(llmsTxt, /my-9-games|my\s*(?:9|nine)\s*games/i, "llms.txt: zero banned legacy name");
assert.doesNotMatch(toolSrc, /\b(alert|confirm|prompt)\(/, "No blocking browser alert/confirm/prompt dialogs");

const html = renderToStaticMarkup(pageMod.default());
assert.match(html, /<h1\b[^>]*>[\s\S]*Jeopardy[\s\S]*Game Maker[\s\S]*<\/h1>/i);
assert.ok(html.includes('"@type":"WebApplication"') && html.includes('"@type":"FAQPage"'));
assert.ok(!/AggregateRating/i.test(html), "Zero AggregateRating");
assert.ok(!/noindex/i.test(html), "Zero noindex");
assert.ok(html.includes("mv-content"), "Mediavine semantic wrapper");
assert.ok(html.includes('data-jeopardy-studio="true"'), "Jeopardy studio renders in SSR");
assert.ok(html.includes('data-jeopardy-board="true"'), "Jeopardy board renders in SSR");
assert.ok(html.includes('data-jeopardy-scoreboard="true"'), "Multi-team scoreboard renders in SSR");
assert.ok(html.includes('data-jeopardy-disclaimer="true"'), "Trademark disclaimer renders in SSR");
assert.ok(html.includes("Sony Pictures Television"), "Sony trademark disclaimer visible in SSR");
assert.ok(html.includes('data-toy-sfx-toggle="jeopardy_game_maker"'), "Sound toggle renders in SSR");
assert.ok(html.includes('aria-pressed="false"') && html.includes("Sound off"), "Web Audio SFX defaults muted on SSR");
assert.ok(html.includes(`data-toy-play-next="${PATH}"`), "3-card Play Next bar renders in SSR");
for (const href of ["/trivia-questions", "/online-scoreboard", "/countdown-timer", "/round-robin-generator", "/"]) {
  assert.ok(html.includes(`href="${href}"`), `Missing required cross-link: ${href}`);
}

// Homepage renders BOTH /jeopardy-game-maker AND piggyback orphan fix /word-of-the-year-generator
// with untouched homepage title!
assert.equal(
  homeMod.metadata?.title?.absolute,
  "Random Topic Generator: Topic Randomizer (Pick a Topic)",
  "Homepage title must remain untouched",
);
const homeHtml = renderToStaticMarkup(homeMod.default());
assert.ok(homeHtml.includes(`href="${PATH}"`), "Homepage must link to /jeopardy-game-maker");
assert.ok(homeHtml.includes(`href="${WOTY_PATH}"`), "Homepage must link to /word-of-the-year-generator (orphan fix)");

// Reciprocal links from siblings via reciprocalLinks.ts
for (const sibling of [
  "src/app/trivia-questions/page.tsx",
  "src/app/online-scoreboard/page.tsx",
  "src/app/countdown-timer/page.tsx",
  "src/app/round-robin-generator/page.tsx",
]) {
  const sibHtml = renderToStaticMarkup(load(sibling).default());
  assert.ok(sibHtml.includes(`href="${PATH}"`), `${sibling}: missing reciprocal link to ${PATH}`);
}

assert.ok(EN_ONLY_PATHS.has(PATH), "EN_ONLY_PATHS includes /jeopardy-game-maker");
assert.ok(sitemap.some((e) => e.url === `https://randomtopics.app${PATH}`), "sitemap includes /jeopardy-game-maker");
assert.equal(
  sitemap.length,
  SITEMAP_BASELINE + sitemapAdditions.length,
  `Expected ${SITEMAP_BASELINE + sitemapAdditions.length} sitemap URLs, got ${sitemap.length}`,
);
assert.ok(sitemap.every((e) => !/localhost|127\.0\.0\.1|vercel\.app/i.test(e.url)), "sitemap has zero localhost/vercel.app");
assertSitemap(sitemap);
assert.ok(JSON.parse(read("src/data/adPublicPaths.json")).includes(PATH), "adPublicPaths.json includes /jeopardy-game-maker");
assert.ok(llmsTxt.includes(`https://randomtopics.app${PATH}`), "llms.txt includes /jeopardy-game-maker");
assert.ok(llmsTxt.includes("2027-01-02"), "llms.txt includes 2027-01-02 date");
assert.ok(RANDOM_GENERATORS.some((g) => g.href === PATH && !g.crossLinkOnly), "RANDOM_GENERATORS includes /jeopardy-game-maker");
assert.ok(RANDOM_GENERATORS.some((g) => g.href === WOTY_PATH && !g.crossLinkOnly), "RANDOM_GENERATORS includes /word-of-the-year-generator");
assert.ok(RELATED_TOOLS.some((t) => t.href === PATH), "RELATED_TOOLS includes /jeopardy-game-maker");
assert.ok(RELATED_TOOLS.some((t) => t.href === WOTY_PATH), "RELATED_TOOLS includes /word-of-the-year-generator");
assert.ok(NEXT_STEPS[PATH]?.next?.href === "/trivia-questions", "NEXT_STEPS configured");

const playNext = TOY_PLAY_NEXT[PATH];
assert.equal(playNext.length, 3, "TOY_PLAY_NEXT has 3 cards");
assert.deepEqual(
  playNext.map((item) => item.href),
  ["/trivia-questions", "/online-scoreboard", "/countdown-timer"],
  "Play Next 3 cards match spec",
);
for (const item of playNext) {
  assert.notEqual(item.href, PATH);
  assert.ok(existsSync(`src/app${item.href}/page.tsx`), `Play Next route exists: ${item.href}`);
}
console.log("PASS 2: SEO/GEO, exact title, Sony disclaimer, muted audio, Mediavine, Play Next (3 cards), reciprocal + homepage links (/jeopardy-game-maker & /word-of-the-year-generator), sitemap & site wiring");
