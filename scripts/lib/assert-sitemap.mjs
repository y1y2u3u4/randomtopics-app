import assert from "node:assert/strict";

export const evergreenPaths = [
  "/mcu-team-generator", "/charades/actions", "/charades/adults", "/es/charades/adultos",
];

export const partyPaths = ["/phone-down-challenge", "/super-bowl-prop-bets", "/valentines-day-bingo", "/leprechaun-trap-ideas", "/all-about-my-mom-printable"];

// Pages added after the original 645-URL CTR baseline. Single source of truth:
// add every new sitemap URL here (both assertSitemap and the CTR regression read it).
export const SITEMAP_BASELINE = 645;
export const sitemapAdditions = [
  "/will-you-be-my-valentine",
  "/super-bowl-bingo",
  "/2027-prediction-generator",
  "/new-year-trivia-generator",
  "/superhero-character-builder",
  "/oscar-ballot",
  "/book-bracket",
  "/crossword-puzzle-maker",
  "/word-search-maker",
  "/march-madness-bracket-generator",
  "/old-english-translator",
  "/old-norse-translator",
  "/spin-the-bottle",
  "/ascii-art-generator",
  "/end-of-year-questions",
  "/morse-code-generator",
  "/tier-list-maker",
  "/raffle-ticket-maker",
  "/hours-from-now-calculator",
  "/inches-calculator",
  "/time-zone-converter",
  "/utc-to-pst",
  "/est-to-pst",
  "/ist-to-est",
  "/es/ruleta-de-preguntas",
  "/ambigram-generator",
  "/random-job-generator",
  "/random-song-generator",
  "/round-robin-generator",
  "/coat-of-arms-maker",
  "/online-scoreboard",
  "/bingo-caller",
  "/jeopardy-game-maker",
  "/hieroglyphics-translator",
  "/wow-name-generator",
  "/ship-name-generator",
  "/poe2-name-generator",
  "/medieval-name-generator",
  "/tiefling-name-generator",
  "/greek-name-generator",
  ...partyPaths,
  ...evergreenPaths,
];

export function assertSitemap(entries) {
  const urls = new Set(entries.map(({ url }) => url));
  for (const path of sitemapAdditions) assert.ok(entries.some(e => new URL(e.url).pathname === path), path);
  assert.equal(entries.length, SITEMAP_BASELINE + sitemapAdditions.length, "Unexpected sitemap size");
  assert.equal(urls.size, entries.length, "Duplicate sitemap URL");
}
