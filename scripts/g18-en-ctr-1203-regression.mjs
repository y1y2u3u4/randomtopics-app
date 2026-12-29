// 2026-12-03 G-18 EN Tier-1 CTR metadata regression:
// 4 untouched high-impression, low-CTR English pages tightened to
// title <=58 chars (absolute, no template suffix) and description <=152 chars:
//   - /random-name-picker
//   - /username-generator
//   - /warrior-cat-name-generator
//   - /random-nba-player-generator
import { titleLength } from './lib/long-title-exceptions.mjs';
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { load } from "./lib/load-typescript.mjs";

const read = (p) => readFileSync(p, "utf8");
const sitemap = read("src/app/sitemap.ts");
const catPrefixesCount = load("src/lib/generators/warriorCat.ts").CAT_PREFIXES.length;

const namePickerSrc = read("src/app/random-name-picker/page.tsx");
assert.match(namePickerSrc, /title:\s*\{\s*absolute:\s*TITLE\s*\}/, "/random-name-picker: must use title.absolute");
const namePickerTitle = namePickerSrc.match(/const TITLE =\s*"([^"]+)";/)?.[1];
const namePickerDesc = namePickerSrc.match(/const DESCRIPTION =\s*\n?\s*"([^"]+)";/)?.[1];

const usernameSrc = read("src/app/username-generator/page.tsx");
assert.match(usernameSrc, /title:\s*\{\s*absolute:\s*TITLE\s*\}/, "/username-generator: must use title.absolute");
const usernameTitle = usernameSrc.match(/const TITLE =\s*"([^"]+)";/)?.[1];
const usernameDesc = usernameSrc.match(/const DESCRIPTION =\s*\n?\s*"([^"]+)";/)?.[1];

const warriorCatSrc = read("src/app/warrior-cat-name-generator/page.tsx");
assert.match(warriorCatSrc, /title:\s*\{\s*absolute:\s*TITLE\s*\}/, "/warrior-cat-name-generator: must use title.absolute");
const warriorCatTitle = warriorCatSrc
  .match(/const TITLE =\s*`([^`]+)`;/)?.[1]
  ?.replace("${CAT_PREFIXES.length}", String(catPrefixesCount));
const warriorCatDesc = warriorCatSrc
  .match(/const DESCRIPTION =\s*`([^`]+)`;/)?.[1]
  ?.replace("${CAT_PREFIXES.length}", String(catPrefixesCount));

const nbaSrc = read("src/app/random-nba-player-generator/page.tsx");
assert.match(nbaSrc, /title:\s*\{\s*absolute:\s*TITLE\s*\}/, "/random-nba-player-generator: must use title.absolute");
const nbaTitle = nbaSrc.match(/const TITLE =\s*"([^"]+)";/)?.[1];
const nbaDesc = nbaSrc.match(/const DESCRIPTION =\s*\n?\s*"([^"]+)";/)?.[1];

const pages = [
  {
    path: "/random-name-picker",
    title: namePickerTitle,
    description: namePickerDesc,
    expectedTitle: "Random Name Picker: Draw Names from a Hat (Free), No Sign-Up",
    expectedDesc:
      "Paste a list of names and draw winners with no repeats until everyone is picked. Ideal for raffles, giveaways & classroom cold calls. Free, no signup.",
    sitemapToken: "random-name-picker",
  },
  {
    path: "/username-generator",
    title: usernameTitle,
    description: usernameDesc,
    // Updated by Wave-47 Item #2352 (2026-12-28)
    expectedTitle: "Username Generator: Cool Gaming & Social Usernames (Free)",
    expectedDesc:
      "Free username generator: roll cool gaming, cute & aesthetic usernames in 1 click with live Roblox, Discord, TikTok & Instagram rule checks. No login.",
    sitemapToken: "username-generator",
  },
  {
    path: "/warrior-cat-name-generator",
    title: warriorCatTitle,
    description: warriorCatDesc,
    expectedTitle: `Warrior Cat Name Generator: ${catPrefixesCount} Prefixes & Ranks (Free)`,
    expectedDesc: `Generate warrior cat names from ${catPrefixesCount} prefixes & suffixes. Filter by clan, theme & rank (kit to leader) with character lore ideas. Free, no signup.`,
    sitemapToken: "warrior-cat-name-generator",
  },
  {
    path: "/random-nba-player-generator",
    title: nbaTitle,
    description: nbaDesc,
    expectedTitle: "Random NBA Player Generator: Filter by Team & Era (Free)",
    expectedDesc:
      "Pick random active and legendary NBA players by team, era & position. Build a starting five, run a draft, or play guessing games. Free, no signup.",
    sitemapToken: "random-nba-player-generator",
  },
];

const seenTitles = new Set();

for (const p of pages) {
  assert.equal(p.title, p.expectedTitle, `${p.path}: title mismatch`);
  assert.equal(p.description, p.expectedDesc, `${p.path}: description mismatch`);
  assert.ok(titleLength(p.title) > 0 && titleLength(p.title) <= 58, `${p.path}: title ${titleLength(p.title)}/58: ${p.title}`);
  assert.ok(p.description.length > 0 && p.description.length <= 152, `${p.path}: desc ${p.description.length}/152: ${p.description}`);

  const key = p.title.toLowerCase();
  assert.ok(!seenTitles.has(key), `${p.path}: duplicate title "${p.title}"`);
  seenTitles.add(key);

  assert.ok(sitemap.includes(p.sitemapToken), `${p.path}: missing ${p.sitemapToken} in src/app/sitemap.ts`);
  console.log(`PASS ${p.path}: title=${p.title.length}/58 desc=${p.description.length}/152`);
}

console.log("PASS G-18 EN CTR metadata regression (4 Tier-1 pages: title <=58, desc <=152 verified)");
