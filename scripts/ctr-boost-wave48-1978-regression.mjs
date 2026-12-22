// 2026-12-22 Item #1978 Wave-48: 0-new-page high-impression low-CTR Wave 3
// (remaining 5 pages from steward/bing-diff/2026-12-21.md):
//   1. /headcanon-generator (headcanon generator: 2,857 impr / 51 clicks / +63.3 weekly pot, pos 6.5)
//   2. /question-of-the-day/christmas (christmas question of the day 2,339 + question of the day christmas edition 1,599 + christmas themed question of the day 607)
//   3. /random-word-generator (random word generator: 2,357 impr / 17 clicks / 1.9x surge, pos 8.1)
//   4. /random-website-generator (random website 850 NEW + random website generator 370 GSC / 50 Bing)
//   5. /group-discussion-topics (group discussion topics: 632 impr NEW, pos 4.9)
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { load } from "./lib/load-typescript.mjs";

const read = (p) => readFileSync(p, "utf8");
const { HEADCANONS } = load("src/lib/generators/headcanons.ts");
const { WORDS } = load("src/lib/generators/words.ts");
const { CURATED_WEBSITES } = load("src/data/randomWebsites.ts");
const { CHRISTMAS_QOTD_CONFIG } = load("src/data/seasonalQotd.ts");
const sitemap = load("src/app/sitemap.ts").default;
const sitemapUrls = new Set(sitemap().map((e) => e.url));

const PAGES = [
  {
    route: "/headcanon-generator",
    file: "src/app/headcanon-generator/page.tsx",
    expectedTitle: `Headcanon Generator: ${HEADCANONS.length} Free OC & Ship Ideas (Any Name)`,
    expectedDesc: `Free headcanon generator: enter any character name for 1–10 of ${HEADCANONS.length} original OC, ship & fandom headcanons in 6 moods. 1-click copy, no login.`,
    needles: [
      'heading={["Headcanon Generator:", `${HEADCANONS.length} Free Character & OC Ideas`]}',
      "Is this headcanon generator free to use with any character name and no login?",
      "head canon generator",
      'updated="2026-12-22"',
    ],
  },
  {
    route: "/question-of-the-day/christmas",
    file: "src/app/question-of-the-day/christmas/page.tsx",
    dataFile: "src/data/seasonalQotd.ts",
    expectedTitle: "Christmas Question of the Day: Christmas Edition (40 Free)",
    expectedDesc:
      "Today's Christmas themed question of the day (Christmas edition): 40 free printable prompts for class, work, kids & parties—1-click copy, no login.",
    needles: [
      "christmas themed question of the day",
    ],
    dataNeedles: [
      'title: "Christmas Question of the Day: Christmas Edition (40 Free)"',
      'eyebrow: "Christmas Themed Question of the Day · 40 Free Printable Prompts"',
      'updated: "2026-12-22"',
      "What are good Christmas themed question of the day ideas for class, work, and parties?",
    ],
  },
  {
    route: "/random-word-generator",
    file: "src/app/random-word-generator/page.tsx",
    expectedTitle: `Random Word Generator: ${WORDS.en.length} Free Words (1–50 Instant)`,
    expectedDesc: `Free random word generator: draw 1–50 of ${WORDS.en.length} English words—filter nouns, verbs, adjectives, A–Z letter, length or Pictionary. Copy, no login.`,
    needles: [
      'heading={["Random Word Generator:", "Free 1–50 Words by Type & Letter"]}',
      "Roll 1–50 random words in 1 click",
      'updated="2026-12-22"',
    ],
  },
  {
    route: "/random-website-generator",
    file: "src/app/random-website-generator/page.tsx",
    expectedTitle: `Random Website Generator: ${CURATED_WEBSITES.length} Safe, Fun Sites (No Popups)`,
    expectedDesc: `Free random website generator: roll ${CURATED_WEBSITES.length} hand-picked fun, science, art & game sites. Preview each random website first—100% safe, no popups, no login.`,
    needles: [
      'heading={["Random Website Generator:", `${CURATED_WEBSITES.length} Safe, Fun Sites to Visit`]}',
      '"random website"',
      "What is the safest way to find a random website when bored?",
      'const UPDATED = "2026-12-22";',
    ],
  },
  {
    route: "/group-discussion-topics",
    file: "src/app/group-discussion-topics/page.tsx",
    expectedTitle: "Group Discussion Topics: 110+ GD Topics & Prep Tips (2026)",
    expectedDesc:
      "Browse 110+ group discussion topics (GD topics) for 2026: current affairs, AI, abstract & situation prompts for students, MBA & placements. Free.",
    needles: [
      'Group Discussion <span className="gradient-text">Topics</span>: 110+ GD Topics (2026)',
      "What are the best group discussion topics for students, classrooms, and clubs?",
      "Updated December 22, 2026",
    ],
  },
];

// Strict 0 new pages guardrail
for (const forbidden of [
  "src/app/head-canon-generator",
  "src/app/random-website",
  "src/app/christmas-question-of-the-day",
  "src/app/gd-topics",
]) {
  assert.ok(!existsSync(forbidden), `Strict 0 new pages: ${forbidden} must not exist`);
}

const BANNED_NAME = /my-9-games|my\s*(?:9|nine)\s*games|my9games/i;
const BANNED_YMYL = /\b(medical advice|diagnose|prescription|tax advice|legal advice|investment advice)\b/i;
const BANNED_AD = /popunder|adsterra|adsbygoogle|doubleclick\.net|googlesyndication/i;

assert.equal(CHRISTMAS_QOTD_CONFIG.items.length, 40, "Christmas QOTD items must remain 40");
assert.ok(CHRISTMAS_QOTD_CONFIG.subtitle.length <= 150, `Christmas QOTD subtitle too long (${CHRISTMAS_QOTD_CONFIG.subtitle.length})`);

for (const page of PAGES) {
  const src = read(page.file);
  const dataSrc = page.dataFile ? read(page.dataFile) : src;
  const mod = load(page.file);
  const title = mod.metadata?.title?.absolute;
  const desc = mod.metadata?.description;
  assert.equal(title, page.expectedTitle, `${page.route} title mismatch`);
  assert.equal(desc, page.expectedDesc, `${page.route} description mismatch`);
  assert.ok(title.length >= 50 && title.length <= 58, `${page.route} title length ${title.length} out of 50-58`);
  assert.ok(desc.length >= 140 && desc.length <= 148, `${page.route} desc length ${desc.length} out of 140-148`);
  assert.ok(!title.includes("| RandomTopics") && !title.includes("| Random Topics"), `${page.route} title must not append brand suffix`);
  assert.ok(dataSrc.includes("rollback"), `${page.route} missing rollback comment`);
  for (const needle of page.needles) {
    assert.ok(src.includes(needle), `${page.route} missing "${needle}"`);
  }
  for (const needle of page.dataNeedles ?? []) {
    assert.ok(dataSrc.includes(needle), `${page.route} data missing "${needle}"`);
  }
  assert.doesNotMatch(src, BANNED_NAME, `${page.route} contains banned My 9 Games reference`);
  assert.doesNotMatch(src, BANNED_YMYL, `${page.route} contains banned YMYL copy`);
  assert.doesNotMatch(src, BANNED_AD, `${page.route} contains banned ad pattern`);
  assert.ok(sitemapUrls.has(`https://randomtopics.app${page.route}`), `${page.route} missing from sitemap`);
  console.log(`Wave-48 OK: ${page.route} (${title.length}/${desc.length})`);
}

// Mediavine + ads.txt guardrails intact
const layoutSrc = read("src/app/layout.tsx");
assert.ok(layoutSrc.includes("51520d4c-eae4-4841-abd8-a6bdbba1f11d.js"), "Mediavine tag missing from layout.tsx");
assert.ok(!existsSync("public/ads.txt"), "public/ads.txt must stay absent");

console.log("PASS Wave-48 Item #1978 regression OK (5 CTR pages)");
