import assert from "node:assert/strict";

export const evergreenPaths = [
  "/mcu-team-generator", "/charades/actions", "/charades/adults", "/es/charades/adultos",
];

export const partyPaths = ["/phone-down-challenge", "/super-bowl-prop-bets", "/valentines-day-bingo", "/leprechaun-trap-ideas", "/all-about-my-mom-printable"];

export function assertSitemap(entries) {
  const urls = new Set(entries.map(({ url }) => url));
  const additions = ["/will-you-be-my-valentine", "/super-bowl-bingo", "/2027-prediction-generator", "/new-year-trivia-generator", "/superhero-character-builder", "/oscar-ballot", "/march-madness-bracket-generator", "/old-english-translator", "/old-norse-translator", "/spin-the-bottle", "/ascii-art-generator", "/end-of-year-questions", "/morse-code-generator", "/tier-list-maker", "/raffle-ticket-maker", "/hours-from-now-calculator", "/inches-calculator", "/time-zone-converter", "/utc-to-pst", "/est-to-pst", "/ist-to-est", "/es/ruleta-de-preguntas", "/ambigram-generator",
    ...partyPaths,
    ...evergreenPaths,
  ];
  for (const path of additions) assert.ok(entries.some(e => new URL(e.url).pathname === path), path);
  assert.equal(entries.length, 646 + additions.length, "Unexpected sitemap size");
  assert.equal(urls.size, entries.length, "Duplicate sitemap URL");
}
