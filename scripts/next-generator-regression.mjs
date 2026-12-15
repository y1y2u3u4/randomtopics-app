// Regression for the 2026-11-29 post-result "Play another generator" row.
// Run: node scripts/next-generator-regression.mjs
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { load } from "./lib/load-typescript.mjs";

const root = resolve(import.meta.dirname, "..");
const read = (p) => readFileSync(resolve(root, p), "utf8");
const { NEXT_GENERATORS } = load("src/data/nextGenerator.ts");

const expected = [
  "/401k-calculator",
  "/age-calculator",
  "/apr-calculator",
  "/auto-loan-calculator",
  "/bingo-card-generator",
  "/bmi-calculator",
  "/break-even-calculator",
  "/budget-calculator",
  "/cagr-calculator",
  "/calorie-calculator",
  "/capital-gains-tax-calculator",
  "/car-lease-calculator",
  "/case-converter",
  "/cd-calculator",
  "/character-counter",
  "/charades-generator",
  "/christmas-name-generator",
  "/coin-flip",
  "/compound-interest-calculator",
  "/conversation",
  "/countdown-timer",
  "/credit-card-payoff-calculator",
  "/date-calculator",
  "/debate",
  "/debt-snowball-calculator",
  "/decision-maker",
  "/discount-calculator",
  "/dividend-calculator",
  "/dnd-loot-generator",
  "/down-payment-calculator",
  "/emergency-fund-calculator",
  "/es/nombres-de-free-fire",
  "/es/topics/most-likely-to-questions",
  "/family-feud-game-maker",
  "/fire-calculator",
  "/fraction-calculator",
  "/freaky-font-generator",
  "/free-fire-name-generator",
  "/freelance-rate-calculator",
  "/french-name-generator",
  "/gpa-calculator",
  "/heads-or-tails",
  "/heloc-calculator",
  "/home-affordability-calculator",
  "/hourly-to-salary-calculator",
  "/icebreaker-questions",
  "/imposter-game",
  "/inflation-calculator",
  "/instagram-font-generator",
  "/investment-calculator",
  "/last-name-generator",
  "/loan-calculator",
  "/markup-calculator",
  "/mortgage-calculator",
  "/my-9-manga",
  "/net-worth-calculator",
  "/nickname-generator",
  "/pace-calculator",
  "/paycheck-calculator",
  "/percentage-calculator",
  "/personal-loan-calculator",
  "/planet-name-generator",
  "/profit-margin-calculator",
  "/question-of-the-day",
  "/random-adjective-generator",
  "/random-aesthetic-generator",
  "/random-album-generator",
  "/random-bible-verse-generator",
  "/random-color-generator",
  "/random-country-generator",
  "/random-date-generator",
  "/random-marvel-character-generator",
  "/random-mlb-team-generator",
  "/random-nba-team-generator",
  "/random-nfl-team-generator",
  "/random-nhl-team-generator",
  "/random-paragraph-generator",
  "/random-password-generator",
  "/random-quote-generator",
  "/random-superpower-generator",
  "/random-theme-generator",
  "/random-website-generator",
  "/random-word-generator",
  "/refinance-calculator",
  "/rent-vs-buy-calculator",
  "/rental-property-calculator",
  "/retirement-calculator",
  "/roi-calculator",
  "/roth-ira-calculator",
  "/salary-calculator",
  "/salary-to-hourly-calculator",
  "/sales-tax-calculator",
  "/savings-calculator",
  "/scattergories-list-generator",
  "/seating-chart-generator",
  "/self-employment-tax-calculator",
  "/speech",
  "/spin-the-wheel",
  "/stopwatch",
  "/student-loan-calculator",
  "/superhero-name-generator",
  "/surname-generator",
  "/team-name-generator",
  "/this-or-that",
  "/time-duration-calculator",
  "/tip-calculator",
  "/town-name-generator",
  "/unit-converter",
  "/village-name-generator",
  "/wavelength-game",
  "/witch-name-generator",
  "/yes-or-no-wheel",
];
assert.deepEqual(Object.keys(NEXT_GENERATORS).sort(), expected);
const shell = read("src/components/generators/GeneratorPageShell.tsx");
assert.ok(shell.includes("{NEXT_GENERATORS[path] && <NextGenerator path={path} />}"), "GeneratorPageShell must mount NextGenerator for listed paths");
for (const [path, cards] of Object.entries(NEXT_GENERATORS)) {
  assert.equal(cards.length, 3, `${path}: needs 3 cards`);
  assert.equal(new Set(cards.map((c) => c.href)).size, 3, `${path}: duplicate card`);
  for (const c of cards) {
    assert.notEqual(c.href, path, `${path}: links to itself`);
    assert.ok(existsSync(resolve(root, "src/app", c.href.slice(1), "page.tsx")), `${path}: ${c.href} is not a real route`);
  }
  const pagePath = existsSync(resolve(root, `src/app${path}/page.tsx`))
    ? `src/app${path}/page.tsx`
    : path.startsWith("/es/topics/")
      ? "src/app/es/topics/[slug]/page.tsx"
      : `src/app${path}/page.tsx`;
  const page = read(pagePath);
  const mounted = page.includes(`<NextGenerator path="${path}" />`) || page.includes("<GeneratorPageShell");
  assert.ok(mounted, `${path}: row not mounted`);
}
console.log(`PASS cards: ${expected.length} pages, 3 real targets each, mounted`);

const component = read("src/components/NextGenerator.tsx");
assert.ok(component.includes('track("next_generator_click"'), "click event missing");
assert.ok(component.includes('["rt:generate", NEXT_GENERATOR_RESULT_EVENT]'), "row must wait for a result");
// Tools that do not report generate_success (the wheels and Marvel daily guess) signal the row themselves.
assert.ok(read("src/components/WheelGenerator.tsx").includes("if (picked) window.dispatchEvent(new Event(NEXT_GENERATOR_RESULT_EVENT));"), "wheel never reveals the row");
assert.ok(read("src/components/generators/MarvelCharacterGenerator.tsx").includes("window.dispatchEvent(new Event(NEXT_GENERATOR_RESULT_EVENT))"), "marvel wheel/daily never reveals the row");
// Wave-4 pages all report generate_success (which dispatches rt:generate via src/lib/track.ts).
assert.ok(read("src/components/generators/GeneratorUI.tsx").includes('track("generate_success"'), "GeneratorUI (WordGenerator) never reveals the row");
assert.ok(read("src/components/generators/YesNoWheel.tsx").includes('track("generate_success"'), "YesNoWheel never reveals the row");
assert.ok(read("src/components/generators/BingoCardGenerator.tsx").includes('track("generate_success"'), "BingoCardGenerator never reveals the row");
assert.ok(read("src/components/generators/ColorGenerator.tsx").includes('track("generate_success"'), "ColorGenerator never reveals the row");
assert.ok(/<a key=\{c\.href\} href=\{c\.href\}/.test(component) && !component.includes("next/link"), "must be a full page load, not client navigation");
for (const banned of ["adsbygoogle", "setInterval", "setTimeout", "location.reload", "location.replace", "googletag", "window.open"]) {
  assert.ok(!component.includes(banned), `ad refresh / popup code not allowed: ${banned}`);
}
console.log("PASS behaviour: full navigation, one event, no ad refresh or popup code");

assert.ok(read("src/app/globals.css").includes("main:has([data-next-generator]) [data-play-next] { display: none; }"), "two card rows would show at once");
console.log("PASS layout: static Play next cards step aside");
