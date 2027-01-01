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
  "/age-calculator",
  "/art-prompt-generator",
  "/ascii-art-generator",
  "/auto-loan-calculator",
  "/bakery-name-generator",
  "/bingo-card-generator",
  "/bmi-calculator",
  "/budget-calculator",
  "/calorie-calculator",
  "/case-converter",
  "/catchphrase-generator",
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
  "/decision-maker",
  "/demon-name-generator",
  "/discord-name-generator",
  "/discount-calculator",
  "/dnd-loot-generator",
  "/drag-name-generator",
  "/druid-name-generator",
  "/end-of-year-questions",
  "/es/nombres-de-free-fire",
  "/es/topics/most-likely-to-questions",
  "/est-to-pst",
  "/family-feud-game-maker",
  "/fantasy-city-name-generator",
  "/fantasy-world-name-generator",
  "/fraction-calculator",
  "/freaky-font-generator",
  "/free-fire-name-generator",
  "/french-name-generator",
  "/god-name-generator",
  "/gpa-calculator",
  "/greek-name-generator",
  "/heads-or-tails",
  "/hours-from-now-calculator",
  "/hunger-games-district-quiz",
  "/hunger-games-name-generator",
  "/icebreaker-questions",
  "/imposter-game",
  "/inches-calculator",
  "/instagram-font-generator",
  "/instagram-giveaway-picker",
  "/investment-calculator",
  "/ist-to-est",
  "/italian-name-generator",
  "/japanese-name-generator",
  "/last-name-generator",
  "/loan-calculator",
  "/march-madness-bracket-generator",
  "/medieval-name-generator",
  "/middle-name-generator",
  "/mortgage-calculator",
  "/my-9-manga",
  "/nickname-generator",
  "/otp-prompt-generator",
  "/pace-calculator",
  "/paycheck-calculator",
  "/percentage-calculator",
  "/planet-name-generator",
  "/podcast-name-generator",
  "/poe2-name-generator",
  "/question-of-the-day",
  "/random-4-digit-number-generator",
  "/random-adjective-generator",
  "/random-aesthetic-generator",
  "/random-album-generator",
  "/random-bible-verse-generator",
  "/random-bird-generator",
  "/random-celebrity-generator",
  "/random-cocktail-generator",
  "/random-color-generator",
  "/random-country-generator",
  "/random-date-generator",
  "/random-dessert-generator",
  "/random-flower-generator",
  "/random-food-generator",
  "/random-marvel-character-generator",
  "/random-mlb-team-generator",
  "/random-nba-team-generator",
  "/random-nfl-team-generator",
  "/random-nhl-team-generator",
  "/random-paragraph-generator",
  "/random-password-generator",
  "/random-person-generator",
  "/random-quote-generator",
  "/random-recipe-generator",
  "/random-superpower-generator",
  "/random-theme-generator",
  "/random-thing-generator",
  "/random-website-generator",
  "/random-word-generator",
  "/retirement-calculator",
  "/roast-me-in-one-sentence",
  "/roman-name-generator",
  "/salary-calculator",
  "/sales-tax-calculator",
  "/savings-calculator",
  "/scattergories-list-generator",
  "/seating-chart-generator",
  "/ship-name-generator",
  "/speech",
  "/spin-the-bottle",
  "/spin-the-wheel",
  "/star-wars-name-generator",
  "/stopwatch",
  "/superhero-name-generator",
  "/surname-generator",
  "/team-name-generator",
  "/this-or-that",
  "/tiefling-name-generator",
  "/time-duration-calculator",
  "/time-zone-converter",
  "/tip-calculator",
  "/town-name-generator",
  "/unit-converter",
  "/username-generator",
  "/utc-to-pst",
  "/village-name-generator",
  "/wavelength-game",
  "/witch-name-generator",
  "/wow-name-generator",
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
