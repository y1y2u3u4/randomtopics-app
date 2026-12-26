// 2026-12-03 G-16 EN Tier-1 CTR metadata regression:
// 4 untouched high-impression, low-CTR English pages tightened to
// title <=58 chars (absolute, no template suffix) and description <=152 chars:
//   - /paranoia-questions
//   - /japanese-name-converter
//   - /my-9-anime
//   - /orc-name-generator
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (p) => readFileSync(p, "utf8");
const sitemap = read("src/app/sitemap.ts");

const extractConst = (src, name) => {
  const m = src.match(new RegExp(`const ${name} =\\s*(?:"([^"]+)"|\\n\\s*"([^"]+)"|\`([^\`]+)\`);`, "s"));
  assert.ok(m, `Missing const ${name}`);
  return m[1] ?? m[2] ?? m[3];
};

const pages = [
  {
    path: "/paranoia-questions",
    file: "src/app/paranoia-questions/page.tsx",
    expectedTitle: "Paranoia Questions Generator — Free Instant 60+ Prompts",
    expectedDesc:
      "Free instant Paranoia Questions Generator: 60+ clean, funny whisper party game prompts. Answer a name, flip a coin to reveal. One click, no signup.",
    inSitemap: "paranoia-questions",
  },
  {
    path: "/japanese-name-converter",
    file: "src/app/japanese-name-converter/page.tsx",
    expectedTitle: "Japanese Name Converter: Katakana, Romaji & Kanji (Free)",
    expectedDesc:
      "Convert any English name to Japanese instantly: get katakana, romaji, hiragana & 3 kanji spellings with character meanings. Free, no signup.",
    inSitemap: "japanese-name-converter",
  },
  {
    path: "/my-9-anime",
    file: "src/app/my-9-anime/page.tsx",
    // Updated by Item #2234 (2026-12-26) CTR burst
    expectedTitle: "Put 9 Anime Characters You Like — 3x3 Anime Grid Maker",
    expectedDesc:
      "Make your Put 9 Anime Characters You Like or My 9 Anime 3x3 grid free. Search posters, drag to rank & export HD 1080×1080 PNG—no login, no watermark.",
    inSitemap: "my-9-anime",
  },
  {
    path: "/orc-name-generator",
    file: "src/app/orc-name-generator/page.tsx",
    expectedTitle: "Orc Name Generator: 750+ Orc Names & 80 Clans (Free)",
    expectedDesc:
      "Generate 750+ orc names and 80 clan names with meanings. Filter by clan type & gender for D&D characters and fantasy writing. Free, no signup.",
    inSitemap: "orc-name-generator",
  },
];

const seenTitles = new Set();

for (const p of pages) {
  const src = read(p.file);
  assert.match(src, /title:\s*\{\s*absolute:\s*TITLE\s*\}/, `${p.path}: must use title.absolute`);
  const title = extractConst(src, "TITLE");
  const description = extractConst(src, "DESCRIPTION");

  assert.equal(title, p.expectedTitle, `${p.path}: title mismatch`);
  assert.equal(description, p.expectedDesc, `${p.path}: description mismatch`);
  assert.ok(title.length > 0 && title.length <= 58, `${p.path}: title ${title.length}/58: ${title}`);
  assert.ok(description.length > 0 && description.length <= 152, `${p.path}: desc ${description.length}/152: ${description}`);

  const key = title.toLowerCase();
  assert.ok(!seenTitles.has(key), `${p.path}: duplicate title "${title}"`);
  seenTitles.add(key);

  assert.ok(sitemap.includes(p.inSitemap), `${p.path}: missing ${p.inSitemap} in src/app/sitemap.ts`);
  console.log(`PASS ${p.path}: title=${title.length}/58 desc=${description.length}/152`);
}

console.log("PASS G-16 EN CTR metadata regression (4 Tier-1 pages: title <=58, desc <=152 verified)");
