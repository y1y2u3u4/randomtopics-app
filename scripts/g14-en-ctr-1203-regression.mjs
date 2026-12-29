// 2026-12-03 G-14 EN Tier-1 CTR metadata regression:
// 4 untouched high-impression, low-CTR English tool pages tightened to
// title <=58 chars (absolute, no template suffix) and description <=152 chars:
//   - /random-number-generator
//   - /decision-maker
//   - /city-name-generator
//   - /random-movie-generator
import { titleLength } from './lib/long-title-exceptions.mjs';
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { load } from "./lib/load-typescript.mjs";

const read = (p) => readFileSync(p, "utf8");
const sitemap = read("src/app/sitemap.ts");
const { movieStats } = load("src/lib/generators/movies.ts");
const movieCount = `${Math.floor(movieStats().total / 50) * 50}+`;

const extractConst = (src, name) => {
  const m = src.match(new RegExp(`const ${name} =\\s*(?:"([^"]+)"|\\n\\s*"([^"]+)"|\`([^\`]+)\`);`, "s"));
  assert.ok(m, `Missing const ${name}`);
  return (m[1] ?? m[2] ?? m[3]).replace(/\$\{COUNT\}/g, movieCount);
};

const pages = [
  {
    path: "/random-number-generator",
    pageFile: "src/app/random-number-generator/page.tsx",
    expectedTitle: "Random Number Generator 1-100: Free Instant (No Signup)",
    expectedDesc:
      "Free online number generator 1-100 & custom range (plus 1 or 2): instant results for 1–1,000 unique numbers with No Repeats, sort & CSV. No signup.",
    inSitemap: "random-number-generator",
  },
  {
    path: "/decision-maker",
    pageFile: "src/app/decision-maker/page.tsx",
    // Updated by Wave-47 Item #2352 (2026-12-28)
    expectedTitle: "Decision Maker & Choice Maker: Free Instant Wheel, Yes/No, No Sign-Up",
    expectedDesc:
      "Can't decide? Use this free instant decision wheel & choice maker: spin weighted odds, draw lots with no repeats, or flip yes/no. Free, no login.",
    inSitemap: "decision-maker",
  },
  {
    path: "/city-name-generator",
    pageFile: "src/app/city-name-generator/page.tsx",
    expectedTitle: "City Name Generator: Fantasy & Real City Names (Free)",
    expectedDesc:
      "Generate fantasy, dark fantasy, sci-fi & real-style city and town names for writing and D&D. Filter by size with population & story hooks. Free.",
    inSitemap: "city-name-generator",
  },
  {
    path: "/random-movie-generator",
    pageFile: "src/app/random-movie-generator/page.tsx",
    // Updated by Item #2234 (2026-12-26) CTR burst
    expectedTitle: "Random Movie Generator: Free Genre & Streaming Pick (2026)",
    expectedDesc: `Spin ${movieCount} free movies instantly with no signup. Filter by genre, decade, runtime & streaming originals, then get 3 similar picks in one click.`,
    inSitemap: "random-movie-generator",
  },
];

const seenTitles = new Set();

for (const p of pages) {
  const src = read(p.pageFile);
  assert.match(src, /title:\s*\{\s*absolute:\s*TITLE\s*\}/, `${p.path}: must use title.absolute to avoid root template truncation`);
  const title = extractConst(src, "TITLE");
  const description = extractConst(src, "DESCRIPTION");
  assert.equal(title, p.expectedTitle, `${p.path}: title mismatch`);
  assert.equal(description, p.expectedDesc, `${p.path}: description mismatch`);
  assert.ok(titleLength(title) > 0 && titleLength(title) <= 58, `${p.path}: title ${titleLength(title)}/58: ${title}`);
  assert.ok(description.length > 0 && description.length <= 152, `${p.path}: desc ${description.length}/152: ${description}`);
  const key = title.toLowerCase();
  assert.ok(!seenTitles.has(key), `${p.path}: duplicate title "${title}"`);
  seenTitles.add(key);
  assert.ok(sitemap.includes(p.inSitemap), `${p.path}: missing from src/app/sitemap.ts`);
  console.log(`PASS ${p.path}: title=${title.length}/58 desc=${description.length}/152`);
}

console.log("PASS G-14 EN CTR metadata regression (4 Tier-1 pages: title <=58, desc <=152 verified)");
