// 2026-12-03 G-12 EN Tier-1 CTR metadata regression:
// 4 untouched high-impression, low-CTR English generator pages tightened to
// title <=58 chars (absolute, no template suffix) and description <=152 chars:
//   - /god-name-generator
//   - /random-place-generator
//   - /random-pokemon-generator
//   - /random-state-generator
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (p) => readFileSync(p, "utf8");
const sitemap = read("src/app/sitemap.ts");

const extractConst = (src, name) => {
  const m = src.match(new RegExp(`const ${name} =\\s*(?:"([^"]+)"|\\n\\s*"([^"]+)");`, "s"));
  assert.ok(m, `Missing const ${name}`);
  return m[1] ?? m[2];
};

const extractPickerStateMeta = () => {
  const pickerSrc = read("src/components/RandomPickerPage.tsx");
  assert.match(pickerSrc, /title:\s*\{\s*absolute:\s*c\.title\s*\}/, "RandomPickerPage must use title.absolute");
  const idx = pickerSrc.indexOf('state: { slug:"random-state-generator"');
  assert.ok(idx !== -1, 'Missing state entry in src/components/RandomPickerPage.tsx');
  const slice = pickerSrc.slice(idx, idx + 600);
  const title = slice.match(/title:"([^"]+)"/)?.[1];
  const description = slice.match(/description:"([^"]+)"/)?.[1];
  assert.ok(title, "Missing state title in RandomPickerPage.tsx");
  assert.ok(description, "Missing state description in RandomPickerPage.tsx");
  return { title, description };
};

const pages = [
  {
    path: "/god-name-generator",
    pageFile: "src/app/god-name-generator/page.tsx",
    getMeta: (src) => ({
      title: extractConst(src, "TITLE"),
      description: extractConst(src, "DESCRIPTION"),
    }),
    absoluteRe: /title:\s*\{\s*absolute:\s*TITLE\s*\}/,
    // Updated by Wave-47 Item #2352 (2026-12-28)
    expectedTitle: "God Name Generator: 703 Goddess & Fantasy Deities (Free)",
    expectedDesc:
      "Free god & goddess name generator: roll 703 original fantasy deity names across 12 domains with meanings, epithets & holy symbols for D&D. No login.",
    inSitemap: "god-name-generator",
  },
  {
    path: "/random-place-generator",
    pageFile: "src/app/random-place-generator/page.tsx",
    getMeta: (src) => ({
      title: extractConst(src, "TITLE"),
      description: extractConst(src, "DESCRIPTION"),
    }),
    absoluteRe: /title:\s*\{\s*absolute:\s*TITLE\s*\}/,
    expectedTitle: "Random Place & Location Generator: 208 Real & Fantasy",
    expectedDesc:
      "Pick from 208 random places—everyday settings, real landmarks, cities & fantasy worlds—filtered by type and mood for writing or games. Free.",
    inSitemap: "random-place-generator",
  },
  {
    path: "/random-pokemon-generator",
    pageFile: "src/app/random-pokemon-generator/page.tsx",
    getMeta: (src) => ({
      title: extractConst(src, "TITLE"),
      description: extractConst(src, "DESCRIPTION"),
    }),
    absoluteRe: /title:\s*\{\s*absolute:\s*TITLE\s*\}/,
    expectedTitle: "Random Pokémon Generator: All 1,025 Species & Teams (Free)",
    expectedDesc:
      "Pick random Pokémon from all 1,025 species across Gen 1–9. Filter by type, lock favorites, or build a random team of 6 instantly. Free.",
    inSitemap: "random-pokemon-generator",
  },
  {
    path: "/random-state-generator",
    pageFile: "src/app/random-state-generator/page.tsx",
    getMeta: () => extractPickerStateMeta(),
    absoluteRe: /pickerMetadata\("state"\)/,
    expectedTitle: "Random State Generator: Pick Any of 50 US States (Free)",
    expectedDesc:
      "Spin any of 50 US states with region & lower-48 filters, tap-to-reveal capitals quiz, no repeats & 1080×1350 state postcard PNG. Free, no sign-up.",
    inSitemap: "random-state-generator",
  },
];

const seenTitles = new Set();

for (const p of pages) {
  const src = read(p.pageFile);
  assert.match(src, p.absoluteRe, `${p.path}: must use title.absolute to avoid root template truncation`);
  const { title, description } = p.getMeta(src);
  assert.equal(title, p.expectedTitle, `${p.path}: title mismatch`);
  assert.equal(description, p.expectedDesc, `${p.path}: description mismatch`);
  assert.ok(title.length > 0 && title.length <= 58, `${p.path}: title ${title.length}/58: ${title}`);
  assert.ok(description.length > 0 && description.length <= 152, `${p.path}: desc ${description.length}/152: ${description}`);
  const key = title.toLowerCase();
  assert.ok(!seenTitles.has(key), `${p.path}: duplicate title "${title}"`);
  seenTitles.add(key);
  assert.ok(sitemap.includes(p.inSitemap), `${p.path}: missing from src/app/sitemap.ts`);
  console.log(`PASS ${p.path}: title=${title.length}/58 desc=${description.length}/152`);
}

console.log("PASS G-12 EN CTR metadata regression (4 Tier-1 pages: title <=58, desc <=152 verified)");
