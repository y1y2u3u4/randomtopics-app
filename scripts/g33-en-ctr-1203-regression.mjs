// 2026-12-03 G-33 EN Tier-1 CTR metadata regression:
// 4 high-impression English pages tightened to
// title <= 58 chars (absolute, no template suffix) and description 135–152 chars:
//   - /most-likely-to
//   - /discord-qotd-bot
//   - /random-team-generator
//   - /hot-seat-questions
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (p) => readFileSync(p, "utf8");
const sitemap = read("src/app/sitemap.ts");

const mltSrc = read("src/app/most-likely-to/page.tsx");
const mltTitle = mltSrc.match(/title:\s*\{\s*absolute:\s*"([^"]+)"\s*\}/)?.[1];
const mltDesc = mltSrc.match(/description:\s*\n\s*"([^"]+)"/)?.[1];
assert.ok(mltTitle && mltDesc, "/most-likely-to: missing title.absolute or description");

const botSrc = read("src/app/discord-qotd-bot/page.tsx");
assert.match(botSrc, /title:\s*\{\s*absolute:\s*TITLE\s*\}/, "/discord-qotd-bot: must use title.absolute");
const botTitle = botSrc.match(/const TITLE = "([^"]+)";/)?.[1];
const botDesc = botSrc.match(/const DESCRIPTION =\s*\n\s*"([^"]+)";/)?.[1];
assert.ok(botTitle && botDesc, "/discord-qotd-bot: missing TITLE or DESCRIPTION");

const teamSrc = read("src/app/random-team-generator/page.tsx");
assert.match(teamSrc, /title:\s*\{\s*absolute:\s*TITLE\s*\}/, "/random-team-generator: must use title.absolute");
const teamTitle = teamSrc.match(/const TITLE = "([^"]+)";/)?.[1];
const teamDesc = teamSrc.match(/const DESCRIPTION =\s*\n\s*"([^"]+)";/)?.[1];
assert.ok(teamTitle && teamDesc, "/random-team-generator: missing TITLE or DESCRIPTION");

const hotSrc = read("src/app/hot-seat-questions/page.tsx");
const hotTitle = hotSrc.match(/title:\s*\{\s*absolute:\s*"([^"]+)"\s*\}/)?.[1];
const hotDesc = hotSrc.match(/description:\s*\n\s*"([^"]+)"/)?.[1];
assert.ok(hotTitle && hotDesc, "/hot-seat-questions: missing title.absolute or description");

const pages = [
  {
    path: "/most-likely-to",
    title: mltTitle,
    description: mltDesc,
    expectedTitle: "Most Likely To Questions Generator — Clean & Funny (Free)",
    expectedDesc:
      "Free Most Likely To question generator: clean, funny prompts for parties, classrooms & team building. One click per question, no repeats, no signup.",
    sitemapToken: "most-likely-to",
  },
  {
    path: "/discord-qotd-bot",
    title: botTitle,
    description: botDesc,
    expectedTitle: "Discord QOTD Bot — Question of the Day for Your Server",
    expectedDesc:
      "Discord QOTD bot that posts a daily question of the day via webhook. Pick category, days & time. Works with Slack & Teams too. 7 days free, $7/mo.",
    sitemapToken: "discord-qotd-bot",
  },
  {
    path: "/random-team-generator",
    title: teamTitle,
    description: teamDesc,
    expectedTitle: "Random Team & Group Generator — Balanced Teams in 1 Click",
    expectedDesc:
      "Free random team & group generator: paste names to split into fair or balanced teams by group count or size. Lock players, share links, no signup.",
    sitemapToken: "random-team-generator",
  },
  {
    path: "/hot-seat-questions",
    title: hotTitle,
    description: hotDesc,
    expectedTitle: "75 Hot Seat Questions for Friends: Spicy & Clean (2026)",
    expectedDesc:
      "75 hot seat questions to put friends on the spot — warm-ups, revealing prompts, rapid-fire rounds & deep cuts. Party-safe, no repeats, free online.",
    sitemapToken: "hot-seat-questions",
  },
];

const seenTitles = new Set();

for (const p of pages) {
  assert.equal(p.title, p.expectedTitle, `${p.path}: title mismatch`);
  assert.equal(p.description, p.expectedDesc, `${p.path}: description mismatch`);
  assert.ok(
    !p.title.includes("| RandomTopics") &&
      !p.title.includes("| Random Topics") &&
      !p.title.includes("| Random Topic Generator"),
    `${p.path}: title must not contain brand suffix`,
  );
  assert.ok(p.title.length >= 50 && p.title.length <= 58, `${p.path}: title ${p.title.length} not in 50–58: ${p.title}`);
  assert.ok(p.description.length >= 135 && p.description.length <= 152, `${p.path}: desc ${p.description.length} not in 135–152: ${p.description}`);

  const key = p.title.toLowerCase();
  assert.ok(!seenTitles.has(key), `${p.path}: duplicate title "${p.title}"`);
  seenTitles.add(key);

  assert.ok(sitemap.includes(p.sitemapToken), `${p.path}: missing ${p.sitemapToken} in src/app/sitemap.ts`);
  console.log(`PASS ${p.path}: title=${p.title.length}/58 desc=${p.description.length}/152`);
}

console.log("PASS G-33 EN CTR metadata regression (4 Tier-1 pages: title 50-58, desc 135-152 verified)");
