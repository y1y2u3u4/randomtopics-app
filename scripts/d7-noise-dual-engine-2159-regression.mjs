// Regression test for Item #2159:
// D+7 orphan rescue (/classroom-noise-monitor) & uncooled dual-engine internal links
//   - 0 new pages (sitemap stays at 642 URLs)
//   - Homepage Title/Meta/H1 unchanged, includes native SSR link to /classroom-noise-monitor
//   - /classroom-noise-monitor meta description 140-152 chars, links back to / and /essay-topic-generator
//   - /essay-topic-generator title 54-60 chars, links to /topics/random-essay-topics-for-college & /classroom-noise-monitor
//   - /free-fire-name-generator <-> /es/nombres-de-free-fire & /cyberpunk-name-generator & /discord-name-generator
//   - /pictionary-words & /es/ideas-para-dibujar & /random-drawing-generator & /es cross-links
//   - public/llms.txt Updated: 2026-12-25

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { load } from "./lib/load-typescript.mjs";

const read = (p) => readFileSync(p, "utf8");

// 1. Sitemap is 643 URLs (updated from 642 when /stylish-name-generator launched on 2026-12-25)
const sitemap = load("src/app/sitemap.ts").default();
assert.equal(sitemap.length, 643, `Expected sitemap length 643, got ${sitemap.length}`);

// 2. Homepage Title/Meta/H1 unchanged + native SSR link to /classroom-noise-monitor
const home = read("src/app/page.tsx");
assert.ok(
  home.includes('const HOME_TITLE = "Random Topic Generator: Topic Randomizer (Pick a Topic)";'),
  "Homepage HOME_TITLE must remain unchanged",
);
assert.ok(
  home.includes('Free topic randomizer to pick a random topic in 1 click—500+ ideas for speaking, research, debate, writing & chat across 16 categories. No signup.'),
  "Homepage HOME_DESCRIPTION must remain unchanged",
);
assert.ok(
  home.includes('title="Random Topic Generator & Topic Randomizer"'),
  "Homepage H1 must remain unchanged",
);
assert.ok(
  home.includes('href: "/classroom-noise-monitor", native: true'),
  "Homepage must render native <a href='/classroom-noise-monitor'>",
);

// 3. /classroom-noise-monitor meta description 140-152 chars + backlinks
const { pages } = load("src/data/noisePages.ts");
assert.ok(typeof pages.main.description === "string", "pages.main.description missing");
assert.ok(
  pages.main.description.length >= 140 && pages.main.description.length <= 152,
  `Expected /classroom-noise-monitor description 140-152 chars, got ${pages.main.description.length}: ${pages.main.description}`,
);
for (const kw of ["Animals", "Monster", "Fish", "Alarm"]) {
  assert.ok(pages.main.description.includes(kw), `Missing theme keyword "${kw}" in noise monitor description`);
}
const noisePage = read("src/components/noise/NoisePage.tsx");
assert.ok(noisePage.includes('href: "/essay-topic-generator"'), "NoisePage must link to /essay-topic-generator");
assert.ok(noisePage.includes('href: es ? "/es" : "/"'), "NoisePage must link back to / (and /es)");

// 4. /essay-topic-generator Title 54-60 chars + bidirectional SSR links
const essay = read("src/app/essay-topic-generator/page.tsx");
const essayTitleMatch = essay.match(/title:\s*\{\s*absolute:\s*"([^"]+)"\s*\}/);
assert.ok(essayTitleMatch, "/essay-topic-generator must use title.absolute");
const essayTitle = essayTitleMatch[1];
assert.ok(
  essayTitle.length >= 54 && essayTitle.length <= 60,
  `Expected /essay-topic-generator title 54-60 chars, got ${essayTitle.length}: ${essayTitle}`,
);
assert.ok(
  essay.includes('<a href="/topics/random-essay-topics-for-college"'),
  "/essay-topic-generator must have native <a> link to /topics/random-essay-topics-for-college",
);
assert.ok(
  essay.includes('<a href="/classroom-noise-monitor"'),
  "/essay-topic-generator must have native <a> link to /classroom-noise-monitor",
);

// 5. /free-fire-name-generator mutual native SSR links
const ff = read("src/app/free-fire-name-generator/page.tsx");
assert.ok(ff.includes('href: "/es/nombres-de-free-fire"'), "FF must link to /es/nombres-de-free-fire");
assert.ok(ff.includes('href: "/discord-name-generator"'), "FF must link to /discord-name-generator");
assert.ok(ff.includes('href: "/cyberpunk-name-generator"'), "FF must link to /cyberpunk-name-generator");
const cyber = read("src/app/cyberpunk-name-generator/page.tsx");
assert.ok(cyber.includes('href: "/free-fire-name-generator"'), "Cyberpunk must link back to /free-fire-name-generator");
const discord = read("src/app/discord-name-generator/page.tsx");
assert.ok(discord.includes('href: "/free-fire-name-generator"'), "Discord must link back to /free-fire-name-generator");

// 6. /pictionary-words & /es/ideas-para-dibujar & /random-drawing-generator & /es cross-links
const pic = read("src/app/pictionary-words/page.tsx");
assert.ok(pic.includes('href: "/es/ideas-para-dibujar"'), "/pictionary-words must link to /es/ideas-para-dibujar");
assert.ok(pic.includes('href: "/es/palabras-para-pictionary"'), "/pictionary-words must link to /es/palabras-para-pictionary");
const draw = read("src/app/random-drawing-generator/page.tsx");
assert.ok(draw.includes('<a href="/pictionary-words"'), "/random-drawing-generator must have native <a> to /pictionary-words");
assert.ok(draw.includes('<a href="/es/ideas-para-dibujar"'), "/random-drawing-generator must have native <a> to /es/ideas-para-dibujar");
const esHome = read("src/app/es/page.tsx");
assert.ok(esHome.includes('href: "/es/ideas-para-dibujar", native: true'), "/es must render native <a> to /es/ideas-para-dibujar");
assert.ok(
  esHome.includes('const ES_TITLE = "Generador de Temas Aleatorios: 500+ Temas al Azar (Gratis)";'),
  "/es title must remain unchanged",
);

// 7. public/llms.txt refreshed to 2026-12-25
const llms = read("public/llms.txt");
assert.ok(llms.includes("Updated: 2026-12-25."), "public/llms.txt must show Updated: 2026-12-25.");

console.log(
  `PASS Item #2159: sitemap=${sitemap.length}, noiseDesc=${pages.main.description.length}c, essayTitle=${essayTitle.length}c, llms=2026-12-25 OK`,
);
