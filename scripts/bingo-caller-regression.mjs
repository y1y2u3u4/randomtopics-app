// Regression suite for /bingo-caller (Item #2637, 2027-01-01):
//  1. Pure domain logic: 75-Ball B-I-N-G-O letter mapping, UK 90-Ball calls (1–90), Custom range clamping,
//     no-repeat draw pool depletion, Undo Last, recent 5 calls rail, Quick Winner Check parsing & verification,
//     localStorage sanitizer, and plain-text call log builder.
//  2. SEO/GEO + Mediavine guardrails: exact Title, 145–155c meta description, muted-by-default sound & voice,
//     watermark-free 1080x1350 PNG poster dimensions, zero AI/network/Adsterra/AggregateRating,
//     3-card Play Next bar, reciprocal SSR links to /bingo-card-generator (hub), /2027-bingo-card,
//     /valentines-day-bingo, /super-bowl-bingo, /online-scoreboard, uncooled inbound links,
//     sitemap, adPublicPaths, EN_ONLY_PATHS, llms.txt & global tool registry wiring.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { load } from "./lib/load-typescript.mjs";
import { assertSitemap, SITEMAP_BASELINE, sitemapAdditions } from "./lib/assert-sitemap.mjs";

const read = (p) => readFileSync(p, "utf8");
const bc = load("src/lib/bingoCaller.ts");
const pageMod = load("src/app/bingo-caller/page.tsx");
const { RANDOM_GENERATORS } = load("src/data/generators/registry.ts");
const { RELATED_TOOLS } = load("src/data/relatedTools.ts");
const { TOY_PLAY_NEXT } = load("src/data/toyPlayNext.ts");
const { NEXT_STEPS } = load("src/data/nextCards.ts");
const { EN_ONLY_PATHS } = load("src/i18n/config.ts");
const sitemap = load("src/app/sitemap.ts").default();
const PATH = "/bingo-caller";

// 1. Pure domain logic verification ------------------------------------------
assert.equal(bc.getBingoLetter(1), "B");
assert.equal(bc.getBingoLetter(15), "B");
assert.equal(bc.getBingoLetter(16), "I");
assert.equal(bc.getBingoLetter(30), "I");
assert.equal(bc.getBingoLetter(31), "N");
assert.equal(bc.getBingoLetter(45), "N");
assert.equal(bc.getBingoLetter(46), "G");
assert.equal(bc.getBingoLetter(60), "G");
assert.equal(bc.getBingoLetter(61), "O");
assert.equal(bc.getBingoLetter(75), "O");

// UK 90-ball traditional calls cover all 90 balls cleanly
assert.equal(Object.keys(bc.UK_BINGO_CALLS).length, 90, "All 90 UK bingo calls defined");
assert.equal(bc.formatBallCall(11, "90", { showUkCalls: true }).nickname, "Legs Eleven");
assert.equal(bc.formatBallCall(42, "75").shortLabel, "N-42");

// Range & custom clamping
assert.deepEqual(bc.getModeRange("75"), { min: 1, max: 75, total: 75 });
assert.deepEqual(bc.getModeRange("90"), { min: 1, max: 90, total: 90 });
assert.deepEqual(bc.clampCustomRange(50, 50), { min: 50, max: 51, total: 2 });
assert.deepEqual(bc.clampCustomRange(-10, 999), { min: 1, max: 200, total: 200 });
assert.equal(bc.clampAutoCallSeconds(1), 3);
assert.equal(bc.clampAutoCallSeconds(99), 15);

// Exhaustive no-repeat draw on custom 10..15 (6 balls)
let called = [];
for (let i = 0; i < 6; i++) {
  const res = bc.drawNextBall(called, 10, 15, () => 0.5);
  assert.ok(res.next !== null && res.next >= 10 && res.next <= 15);
  called = res.called;
  assert.equal(res.remainingCount, 5 - i);
}
assert.equal(new Set(called).size, 6, "All 6 balls drawn without repeats");
const exhausted = bc.drawNextBall(called, 10, 15);
assert.equal(exhausted.next, null, "Exhausted cage returns null");
assert.equal(exhausted.remainingCount, 0);

// Undo & recent 5 calls rail
const undone = bc.undoLastCall(called);
assert.equal(undone.removed, called[called.length - 1]);
assert.equal(undone.called.length, 5);
const recentPrev = bc.getRecentCalls([4, 19, 37, 52, 68, 12, 74], 5, true);
assert.deepEqual(recentPrev, [12, 68, 52, 37, 19], "Recent 5 excludes spotlight latest ball, newest first");

// Quick Winner Check parser & verifier
const parsed = bc.parseWinnerCheckNumbers("B4, I-19 N37 #52 68 999 xyz", 1, 75);
assert.deepEqual(parsed.valid, [4, 19, 37, 52, 68]);
assert.deepEqual(parsed.outOfRange, [999]);
assert.deepEqual(parsed.invalidTokens, ["xyz"]);

const winCheck = bc.verifyWinnerNumbers([4, 19, 37, 52, 68], [4, 19, 37, 52, 68, 12]);
assert.equal(winCheck.isWinner, true);
assert.equal(winCheck.matched.length, 5);
assert.equal(winCheck.missing.length, 0);

const missCheck = bc.verifyWinnerNumbers([4, 19, 75], [4, 19, 37]);
assert.equal(missCheck.isWinner, false);
assert.deepEqual(missCheck.matched, [4, 19]);
assert.deepEqual(missCheck.missing, [75]);

// Persistence sanitizer & plain-text summary
const sanitized = bc.sanitizePersistedBingoState({
  mode: "90",
  customMin: 1,
  customMax: 40,
  called: [11, 22, 22, 999, 88],
  autoCallSeconds: 20,
  showUkCalls: false,
  gameTitle: "Friday Hall",
});
assert.ok(sanitized);
assert.equal(sanitized.mode, "90");
assert.deepEqual(sanitized.called, [11, 22, 88]);
assert.equal(sanitized.autoCallSeconds, 15);
assert.equal(sanitized.showUkCalls, false);
assert.equal(sanitized.gameTitle, "Friday Hall");

const summaryText = bc.buildBingoSummaryText({
  gameTitle: "Family Bingo",
  mode: "75",
  customMin: 1,
  customMax: 75,
  called: [4, 42, 71],
});
assert.ok(summaryText.includes("Family Bingo — 75-Ball (B-I-N-G-O)"));
assert.ok(summaryText.includes("Called: 3 / 75 (Remaining: 72)"));
assert.ok(summaryText.includes("Latest Ball: O-71"));
assert.ok(summaryText.includes("B-4, N-42, O-71"));
console.log("PASS 1: Bingo Caller domain logic (75/90/Custom, draw, undo, recent 5, winner check, persistence, summary)");

// 2. SEO / GEO / Mediavine / Watermark-free PNG / Site Wiring ----------------
const pageSrc = read("src/app/bingo-caller/page.tsx");
const toolSrc = read("src/components/generators/BingoCallerTool.tsx");
const canvasSrc = read("src/lib/bingoCallerShareCanvas.ts");
const libSrc = read("src/lib/bingoCaller.ts");

const title = pageSrc.match(/const TITLE =\s*"([^"]+)"/)[1];
const desc = pageSrc.match(/const DESCRIPTION =\s*\n?\s*"([^"]+)"/)[1];
assert.equal(title, "Free Online Bingo Caller — 75 & 90 Ball, No Sign-Up");
assert.ok(desc.length >= 145 && desc.length <= 155, `Description must be 145–155 chars, got ${desc.length}`);
assert.match(desc, /online bingo caller/i);

// Watermark-free 1080x1350 PNG card, zero AI/network calls, zero banned ad tokens
assert.ok(canvasSrc.includes("BINGO_POSTER_WIDTH = 1080") && canvasSrc.includes("BINGO_POSTER_HEIGHT = 1350"));
assert.ok(!/randomtopics\.app|https?:\/\//i.test(canvasSrc), "1080x1350 PNG summary card must be strictly watermark-free");
for (const [name, src] of [["lib", libSrc], ["canvas", canvasSrc], ["tool", toolSrc], ["page", pageSrc]]) {
  assert.doesNotMatch(src, /openrouter|openai|anthropic|fetch\(/i, `${name}: zero AI / zero network calls`);
  assert.doesNotMatch(src, /adsterra|popunder|highperformanceformat|profitableratecpm/i, `${name}: zero banned ad tokens`);
}
assert.doesNotMatch(toolSrc, /\b(alert|confirm|prompt)\(/, "No blocking browser dialogs");

const html = renderToStaticMarkup(pageMod.default());
assert.match(html, /<h1\b[^>]*>[\s\S]*Free Online[\s\S]*Bingo Caller[\s\S]*<\/h1>/i);
assert.ok(html.includes('"@type":"WebApplication"') && html.includes('"@type":"FAQPage"'));
assert.ok(!/AggregateRating/i.test(html), "Zero AggregateRating");
assert.ok(!/noindex/i.test(html), "Zero noindex");
assert.ok(html.includes("mv-content"), "Mediavine semantic wrapper");
assert.ok(html.includes('data-bingo-caller-studio="true"'), "Bingo caller studio renders in SSR");
assert.ok(html.includes('data-bingo-caller-hard-boundary="true"'), "GEO hard-boundary strip renders in SSR");
assert.ok(html.includes('data-bingo-cage="true"'), "3D Bingo cage renders in SSR");
assert.ok(html.includes('data-bingo-flashboard="true"'), "Flashboard renders in SSR");
assert.ok(html.includes('data-bingo-winner-check="true"'), "Quick Winner Check renders in SSR");
assert.ok(html.includes('data-bingo-save-card="true"'), "1080x1350 PNG button renders in SSR");
assert.ok(html.includes('data-toy-sfx-toggle="bingo_caller"') && html.includes("Sound off"), "Web Audio defaults muted on SSR");
assert.ok(html.includes('data-bingo-voice-toggle="true"') && html.includes("Voice off"), "Voice announcer defaults muted on SSR");
assert.ok(html.includes(`data-toy-play-next="${PATH}"`), "3-card Play Next bar renders in SSR");

// Required reciprocal SSR links on /bingo-caller
for (const target of [
  "/bingo-card-generator",
  "/2027-bingo-card",
  "/valentines-day-bingo",
  "/super-bowl-bingo",
  "/online-scoreboard",
]) {
  assert.ok(html.includes(`href="${target}"`), `/bingo-caller SSR missing reciprocal link to ${target}`);
}

// Inbound links on uncooled bingo pages without altering their Title
const hubSrc = read("src/app/bingo-card-generator/page.tsx");
assert.ok(hubSrc.includes('"/bingo-caller"'), "/bingo-card-generator missing inbound link to /bingo-caller");
assert.ok(
  hubSrc.includes('const TITLE = "Bingo Card Generator — Free Bingo Maker, Printable Cards & Caller";'),
  "/bingo-card-generator TITLE must remain untouched",
);
const valSrc = read("src/app/valentines-day-bingo/page.tsx");
assert.ok(valSrc.includes('"/bingo-caller"'), "/valentines-day-bingo missing inbound link to /bingo-caller");
assert.ok(
  valSrc.includes('const TITLE = "Valentine\'s Day Bingo — Free Printable Cards Generator";'),
  "/valentines-day-bingo TITLE must remain untouched",
);

// Sitemap, adPublicPaths, EN_ONLY_PATHS, llms.txt & global registries
assert.ok(EN_ONLY_PATHS.has(PATH), "EN_ONLY_PATHS includes /bingo-caller");
assert.ok(sitemap.some((e) => e.url === `https://randomtopics.app${PATH}`), "sitemap includes /bingo-caller");
assert.equal(sitemap.length, SITEMAP_BASELINE + sitemapAdditions.length, `Expected ${SITEMAP_BASELINE + sitemapAdditions.length} sitemap URLs, got ${sitemap.length}`);
assert.ok(sitemap.every((e) => !/localhost|127\.0\.0\.1|vercel\.app/i.test(e.url)), "sitemap has zero localhost/vercel.app");
assertSitemap(sitemap);
assert.ok(JSON.parse(read("src/data/adPublicPaths.json")).includes(PATH), "adPublicPaths.json includes /bingo-caller");
assert.ok(read("public/llms.txt").includes(`https://randomtopics.app${PATH}`), "llms.txt includes /bingo-caller");
assert.ok(RANDOM_GENERATORS.some((g) => g.href === PATH && !g.crossLinkOnly), "RANDOM_GENERATORS includes /bingo-caller");
assert.ok(RELATED_TOOLS.some((t) => t.href === PATH), "RELATED_TOOLS includes /bingo-caller");
assert.ok(NEXT_STEPS[PATH]?.next?.href === "/bingo-card-generator", "NEXT_STEPS configured");

const playNext = TOY_PLAY_NEXT[PATH];
assert.equal(playNext.length, 3, "TOY_PLAY_NEXT has 3 cards");
assert.equal(new Set(playNext.map((i) => i.href)).size, 3, "Play Next cards must be unique");
for (const item of playNext) {
  assert.notEqual(item.href, PATH);
  assert.ok(existsSync(`src/app${item.href}/page.tsx`), `Play Next route exists: ${item.href}`);
}
console.log("PASS 2: SEO/GEO, exact Title, 145-155c desc, muted audio/voice, watermark-free PNG, Mediavine, Play Next, reciprocal links & site wiring");
