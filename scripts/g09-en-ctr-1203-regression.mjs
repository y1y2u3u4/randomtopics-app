// 2026-12-03 G-09 EN Tier-1 CTR metadata regression:
// 4 untouched high-impression, low-CTR English tool pages tightened to
// title <=58 chars (absolute, no template suffix) and description <=152 chars:
//   - /english-name-generator
//   - /random-object-generator
//   - /random-4-digit-number-generator
//   - /writing
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (p) => readFileSync(p, "utf8");
const sitemap = read("src/app/sitemap.ts");

const extractConst = (src, name) => {
  const m = src.match(new RegExp(`const ${name} =\\s*(?:"([^"]+)"|\\n\\s*"([^"]+)");`, "s"));
  assert.ok(m, `Missing const ${name}`);
  return m[1] ?? m[2];
};

const extractObjectPickerMeta = () => {
  const src = read("src/components/RandomPickerPage.tsx");
  assert.match(src, /title:\{absolute:c\.title\}/, "RandomPickerPage must use title.absolute");
  const line = src.split("\n").find((l) => l.includes('slug:"random-object-generator"'));
  assert.ok(line, "Missing object picker line in src/components/RandomPickerPage.tsx");
  const title = line.match(/title:"([^"]+)"/)?.[1];
  const description = line.match(/description:"([^"]+)"/)?.[1];
  assert.ok(title, "Missing object.title");
  assert.ok(description, "Missing object.description");
  return { title, description };
};

const extractWritingMeta = (src) => {
  const title = src.match(/title:\s*\{\s*absolute:\s*"([^"]+)"\s*\}/)?.[1];
  const description = src.match(/description:\s*\n?\s*"([^"]+)"/)?.[1];
  assert.ok(title, "Missing /writing title.absolute");
  assert.ok(description, "Missing /writing description");
  return { title, description };
};

const pages = [
  {
    path: "/english-name-generator",
    pageFile: "src/app/english-name-generator/page.tsx",
    getMeta: (src) => ({
      title: extractConst(src, "TITLE"),
      description: extractConst(src, "DESCRIPTION"),
    }),
    absoluteRe: /title:\s*\{\s*absolute:\s*TITLE\s*\}/,
    expectedTitle: "English Name Generator: Free Names, Surnames & Meanings",
    expectedDesc:
      "Roll real English first & last names with meanings across Modern, Victorian & Old English eras. Shortlist picks & 1080×1350 PNG card. Free, no sign-up.",
  },
  {
    path: "/random-object-generator",
    pageFile: "src/app/random-object-generator/page.tsx",
    getMeta: () => extractObjectPickerMeta(),
    absoluteRe: /pickerMetadata\("object"\)/,
    expectedTitle: "Random Object Generator: 72 Free Random Things (1-Tap)",
    expectedDesc:
      "Spin 1–10 random objects & things from 72 items (6 categories) for drawing & Pictionary—no repeats, 1-tap copy & 1080×1350 PNG. Free, no login.",
  },
  {
    path: "/random-4-digit-number-generator",
    pageFile: "src/app/random-4-digit-number-generator/page.tsx",
    getMeta: (src) => ({
      title: extractConst(src, "TITLE"),
      description: extractConst(src, "DESCRIPTION"),
    }),
    absoluteRe: /title:\s*\{\s*absolute:\s*TITLE\s*\}/,
    // Updated by Wave-47 Item #2352 (2026-12-28)
    expectedTitle: "Random 4 Digit Number Generator: 0000–9999 PINs (1-Click)",
    expectedDesc:
      "Free 4 digit random number & PIN generator: roll 1–100 codes (0000–9999 or 1000–9999) with no repeats, no weak PINs & 1-click copy. Crypto RNG, free.",
  },
  {
    path: "/writing",
    pageFile: "src/app/writing/page.tsx",
    getMeta: (src) => extractWritingMeta(src),
    absoluteRe: /title:\s*\{\s*absolute:\s*"Writing Prompts Generator: 500\+ Story & Essay Topics, Free"\s*\}/,
    expectedTitle: "Writing Prompts Generator: 500+ Story & Essay Topics, Free",
    expectedDesc:
      "Need a topic to write about? Tap once for 500+ random writing prompts for stories, essays, journaling and blogs. Free, unlimited, no signup.",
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
  assert.ok(sitemap.includes(p.path.slice(1)), `${p.path}: missing from src/app/sitemap.ts`);
  console.log(`PASS ${p.path}: title=${title.length}/58 desc=${description.length}/152`);
}

console.log("PASS G-09 EN CTR metadata regression (4 Tier-1 pages: title <=58, desc <=152 verified)");
