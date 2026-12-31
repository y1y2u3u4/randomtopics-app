// Regression suite for /online-scoreboard (2026-12-31):
//  1. Pure domain logic: 2–8 team add/remove bounds, score deltas & clamping, 50-step undo stack,
//     period counter, ranking & ties, countdown clock formatting & custom clamping, localStorage sanitizer,
//     and plain-text match summary export.
//  2. SEO/GEO + Mediavine guardrails: exact 54c title, Dec 2026 verification note, default-muted audio,
//     1080x1350 PNG poster dimensions, zero AI/network/Adsterra/AggregateRating, 3-card Play Next
//     (/round-robin-generator, /countdown-timer, /random-team-generator), sitemap,
//     adPublicPaths, EN_ONLY_PATHS, llms.txt & global tool registry wiring.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { load } from "./lib/load-typescript.mjs";
import { assertSitemap, SITEMAP_BASELINE, sitemapAdditions } from "./lib/assert-sitemap.mjs";

const read = (p) => readFileSync(p, "utf8");
const sb = load("src/lib/onlineScoreboard.ts");
const pageMod = load("src/app/online-scoreboard/page.tsx");
const { RANDOM_GENERATORS } = load("src/data/generators/registry.ts");
const { RELATED_TOOLS } = load("src/data/relatedTools.ts");
const { TOY_PLAY_NEXT } = load("src/data/toyPlayNext.ts");
const { NEXT_STEPS } = load("src/data/nextCards.ts");
const { EN_ONLY_PATHS } = load("src/i18n/config.ts");
const sitemap = load("src/app/sitemap.ts").default();
const PATH = "/online-scoreboard";

// 1. Pure domain logic verification ------------------------------------------
const init = sb.createInitialScoreboard();
assert.equal(init.teams.length, 2, "Default scoreboard starts with 2 teams");
assert.equal(init.period, 1);
assert.equal(init.periodLabel, "Round");
assert.equal(init.customStep, 5);

// Add up to 8 teams, clamp at MAX_TEAMS=8, remove down to MIN_TEAMS=2
let teams = init.teams;
for (let i = 0; i < 10; i++) teams = sb.addTeam(teams);
assert.equal(teams.length, 8, "Cannot exceed 8 teams");
assert.equal(new Set(teams.map((t) => t.id)).size, 8, "All team IDs unique");
assert.equal(new Set(teams.map((t) => t.colorId)).size, 8, "8 distinct palette colors assigned");

for (let i = 0; i < 10; i++) teams = sb.removeTeam(teams, teams[teams.length - 1].id);
assert.equal(teams.length, 2, "Cannot drop below 2 teams");

// Score deltas, custom step, clamping & undo stack
let scored = sb.applyScoreDelta(init.teams, "team-1", 1);
scored = sb.applyScoreDelta(scored, "team-1", 3);
scored = sb.applyScoreDelta(scored, "team-2", 2);
scored = sb.applyScoreDelta(scored, "team-1", -1);
assert.equal(scored[0].score, 3);
assert.equal(scored[1].score, 2);

assert.equal(sb.applyScoreDelta(init.teams, "team-1", 999999)[0].score, sb.MAX_SCORE);
assert.equal(sb.applyScoreDelta(init.teams, "team-1", -999999)[0].score, sb.MIN_SCORE);

let history = [];
for (let i = 0; i < 60; i++) {
  history = sb.pushUndoSnapshot(
    history,
    sb.createSnapshot({ teams: init.teams, period: i + 1, periodLabel: "Round" }, `step ${i + 1}`),
  );
}
assert.equal(history.length, sb.MAX_UNDO_HISTORY, "Undo history caps cleanly at 50");
const popped = sb.popUndoSnapshot(history);
assert.equal(popped.snapshot.period, 60);
assert.equal(popped.remaining.length, 49);

// Ranking & ties
const rankedLead = sb.rankTeams([
  { id: "a", name: "Alpha", score: 12, colorId: "cyan" },
  { id: "b", name: "Beta", score: 18, colorId: "rose" },
  { id: "c", name: "Gamma", score: 12, colorId: "gold" },
]);
assert.deepEqual(
  rankedLead.map((r) => [r.rank, r.name, r.isLeader, r.isTiedLeader]),
  [
    [1, "Beta", true, false],
    [2, "Alpha", false, false],
    [2, "Gamma", false, false],
  ],
);

const rankedTie = sb.rankTeams([
  { id: "a", name: "Alpha", score: 10, colorId: "cyan" },
  { id: "b", name: "Beta", score: 10, colorId: "rose" },
]);
assert.equal(rankedTie[0].isLeader, false);
assert.equal(rankedTie[0].isTiedLeader, true);
assert.equal(rankedTie[1].isTiedLeader, true);

// Period stepping & timer formatting
assert.equal(sb.stepPeriod(1, -1), 1, "Period clamps at min 1");
assert.equal(sb.stepPeriod(1, 2), 3);
assert.equal(sb.formatClockMs(300_000), "05:00");
assert.equal(sb.formatClockMs(59_100), "01:00");
assert.equal(sb.formatClockMs(0), "00:00");
assert.equal(sb.clampTimerSeconds(0, 0), 1);
assert.equal(sb.clampTimerSeconds(12, 30), 750);

// Text summary & persistence sanitizer
const summary = sb.buildScoreboardTextSummary({
  title: "Trivia Night",
  teams: scored,
  period: 2,
  periodLabel: "Round",
  clockRemainingMs: 120_000,
});
assert.ok(summary.includes("Trivia Night — Round 2"));
assert.ok(summary.includes("Clock: 02:00"));
assert.ok(summary.includes("#1 Home: 3 🏆"));
assert.ok(summary.includes("#2 Away: 2"));

const restored = sb.sanitizePersistedState({
  title: "Finals",
  teams: [
    { id: "team-1", name: "Red", score: 7, colorId: "rose" },
    { id: "team-2", name: "Blue", score: 5, colorId: "cyan" },
    { id: "team-3", name: "Gold", score: 9, colorId: "gold" },
  ],
  period: 3,
  periodLabel: "Quarter",
  customStep: 10,
  timerDurationSec: 600,
  timerRemainingMs: 245_000,
});
assert.ok(restored && restored.teams.length === 3 && restored.teams[2].score === 9 && restored.periodLabel === "Quarter");
assert.equal(sb.sanitizePersistedState({ teams: [{ id: "only-one", name: "Solo", score: 1 }] }), null);
console.log("PASS 1: Online scoreboard domain logic (2–8 teams, undo, ranking, clock, sanitizer, summary)");

// 2. SEO / GEO / Mediavine / Site Wiring -------------------------------------
const pageSrc = read("src/app/online-scoreboard/page.tsx");
const toolSrc = read("src/components/generators/OnlineScoreboardTool.tsx");
const canvasSrc = read("src/lib/onlineScoreboardShareCanvas.ts");
const libSrc = read("src/lib/onlineScoreboard.ts");

const title = pageSrc.match(/const TITLE =\s*"([^"]+)"/)[1];
const desc = pageSrc.match(/const DESCRIPTION =\s*\n?\s*"([^"]+)"/)[1];
assert.equal(title, "Online Scoreboard — Free, Fullscreen, No Signup Needed");
assert.equal(title.length, 54, `Title must be exactly 54 chars, got ${title.length}`);
assert.ok(desc.length >= 130 && desc.length <= 160, `Description length ${desc.length}`);
assert.match(desc, /online scoreboard/i);
assert.match(pageSrc, /Dec 2026/, "Comparison table must include public verification date Dec 2026");

// 1080x1350 PNG card, zero AI/network calls, zero banned ad tokens
assert.ok(canvasSrc.includes("SCOREBOARD_POSTER_WIDTH = 1080") && canvasSrc.includes("SCOREBOARD_POSTER_HEIGHT = 1350"));
for (const [name, src] of [["lib", libSrc], ["canvas", canvasSrc], ["tool", toolSrc], ["page", pageSrc]]) {
  assert.doesNotMatch(src, /openrouter|openai|anthropic|fetch\(/i, `${name}: zero AI / zero network calls`);
  assert.doesNotMatch(src, /adsterra|popunder|highperformanceformat|profitableratecpm/i, `${name}: zero banned ad tokens`);
}
assert.doesNotMatch(toolSrc, /\b(alert|confirm|prompt)\(/, "Tool uses lightweight inline confirmation, no blocking dialogs");

const html = renderToStaticMarkup(pageMod.default());
assert.match(html, /<h1\b[^>]*>[\s\S]*Online[\s\S]*Scoreboard[\s\S]*<\/h1>/i);
assert.ok(html.includes('"@type":"WebApplication"') && html.includes('"@type":"FAQPage"'));
assert.ok(!/AggregateRating/i.test(html), "Zero AggregateRating");
assert.ok(!/noindex/i.test(html), "Zero noindex");
assert.ok(html.includes("mv-content"), "Mediavine semantic wrapper");
assert.ok(html.includes('data-online-scoreboard-studio="true"'), "Scoreboard studio renders in SSR");
assert.ok(html.includes('data-scoreboard-hard-boundary="true"'), "Above-the-fold GEO hard-boundary renders in SSR");
assert.ok(html.includes("100% Free") && html.includes("No Sign-Up") && html.includes("Fullscreen TV &amp; Classroom Mode"));
assert.ok(html.includes('data-scoreboard-grid="true"'), "Scoreboard team grid renders in SSR");
assert.ok(html.includes('data-scoreboard-clock-panel="true"'), "Countdown clock panel renders in SSR");
assert.ok(html.includes('data-toy-sfx-toggle="online_scoreboard"'), "Sound toggle renders in SSR");
assert.ok(html.includes('aria-pressed="false"') && html.includes("Sound off"), "Audio defaults muted on SSR");
assert.ok(html.includes(`data-toy-play-next="${PATH}"`), "3-card Play Next bar renders in SSR");
assert.ok(html.includes('href="/round-robin-generator"'), "Internal cross-link to /round-robin-generator");
assert.ok(html.includes('href="/countdown-timer"'), "Internal cross-link to /countdown-timer");
assert.ok(html.includes('href="/random-team-generator"'), "Internal cross-link to /random-team-generator");
assert.ok(html.includes('href="/"'), "Internal link to main page /");

assert.ok(EN_ONLY_PATHS.has(PATH), "EN_ONLY_PATHS includes /online-scoreboard");
assert.ok(sitemap.some((e) => e.url === `https://randomtopics.app${PATH}`), "sitemap includes /online-scoreboard");
assert.equal(sitemap.length, SITEMAP_BASELINE + sitemapAdditions.length, `Expected ${SITEMAP_BASELINE + sitemapAdditions.length} sitemap URLs, got ${sitemap.length}`);
assert.ok(sitemap.every((e) => !/localhost|127\.0\.0\.1|vercel\.app/i.test(e.url)), "sitemap has zero localhost/vercel.app");
assertSitemap(sitemap);
assert.ok(JSON.parse(read("src/data/adPublicPaths.json")).includes(PATH), "adPublicPaths.json includes /online-scoreboard");
assert.ok(read("public/llms.txt").includes(`https://randomtopics.app${PATH}`), "llms.txt includes /online-scoreboard");
assert.ok(read("public/llms.txt").includes("2026-12-31"), "llms.txt includes 2026-12-31 date");
assert.ok(RANDOM_GENERATORS.some((g) => g.href === PATH && !g.crossLinkOnly), "RANDOM_GENERATORS includes /online-scoreboard");
assert.ok(RELATED_TOOLS.some((t) => t.href === PATH), "RELATED_TOOLS includes /online-scoreboard");
assert.ok(NEXT_STEPS[PATH]?.next?.href === "/round-robin-generator", "NEXT_STEPS configured");

const playNext = TOY_PLAY_NEXT[PATH];
assert.equal(playNext.length, 3, "TOY_PLAY_NEXT has 3 cards");
assert.deepEqual(
  playNext.map((item) => item.href),
  ["/round-robin-generator", "/countdown-timer", "/random-team-generator"],
  "Play Next 3 cards match spec",
);
for (const item of playNext) {
  assert.notEqual(item.href, PATH);
  assert.ok(existsSync(`src/app${item.href}/page.tsx`), `Play Next route exists: ${item.href}`);
}
console.log("PASS 2: SEO/GEO, exact 54c title, muted audio, Mediavine, Play Next (3 cards), sitemap & site wiring");
