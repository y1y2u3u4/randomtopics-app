// Deterministic regression test for Chinese name generator + EN/ID hreflang & switcher invariants.
// Run: node scripts/chinese-names-regression.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { pinyin } from "pinyin-pro";
import { load } from "./lib/load-typescript.mjs";

const root = resolve(import.meta.dirname, "..");
const cnData = JSON.parse(readFileSync(resolve(root, "src/data/generators/chineseNames.json"), "utf8"));
const overrides = {
  "@/data/generators/chineseNames.json": cnData,
};

const cn = load("src/lib/generators/chinese.ts", overrides);
const i18n = load("src/i18n/config.ts");

// 1. Data bank size, uniqueness, required fields, and pinyin-pro tone verification.
assert.ok(cn.CN_CHARACTERS.length >= 120, `expected >= 120 characters, got ${cn.CN_CHARACTERS.length}`);
assert.equal(cn.CN_SURNAMES.length, 30, `expected 30 common surnames, got ${cn.CN_SURNAMES.length}`);

const seenChars = new Set();
for (const c of cn.CN_CHARACTERS) {
  assert.ok(/^[\u4e00-\u9fff]$/.test(c.hanzi), `invalid hanzi: ${c.hanzi}`);
  assert.ok(!seenChars.has(c.hanzi), `duplicate given hanzi: ${c.hanzi}`);
  seenChars.add(c.hanzi);
  assert.ok(["m", "f", "n"].includes(c.gender), `invalid gender for ${c.hanzi}: ${c.gender}`);
  assert.ok(c.meaning_en?.trim().length > 0, `missing meaning_en for ${c.hanzi}`);
  assert.ok(c.meaning_id?.trim().length > 0, `missing meaning_id for ${c.hanzi}`);

  const validReadings = pinyin(c.hanzi, { multiple: true, type: "array" }).map((p) => p.toLowerCase());
  assert.ok(
    validReadings.includes(c.pinyin.toLowerCase()),
    `pinyin mismatch for ${c.hanzi}: got "${c.pinyin}", pinyin-pro readings: [${validReadings.join(", ")}]`,
  );
}

const seenSurnames = new Set();
for (const s of cn.CN_SURNAMES) {
  assert.ok(/^[\u4e00-\u9fff]$/.test(s.hanzi), `invalid surname hanzi: ${s.hanzi}`);
  assert.ok(!seenSurnames.has(s.hanzi), `duplicate surname hanzi: ${s.hanzi}`);
  seenSurnames.add(s.hanzi);
  assert.ok(s.meaning_en?.trim().length > 0 && s.meaning_id?.trim().length > 0, `missing meaning for surname ${s.hanzi}`);

  const validReadings = pinyin(s.hanzi, { multiple: true, type: "array", mode: "surname" }).map((p) => p.toLowerCase());
  const generalReadings = pinyin(s.hanzi, { multiple: true, type: "array" }).map((p) => p.toLowerCase());
  const allValid = new Set([...validReadings, ...generalReadings]);
  assert.ok(
    allValid.has(s.pinyin.toLowerCase()),
    `surname pinyin mismatch for ${s.hanzi}: got "${s.pinyin}", pinyin-pro: [${[...allValid].join(", ")}]`,
  );
}

// 2. Determinism: identical inputs always produce identical output.
const first = cn.generateChineseName({ name: "  Rina  ", surname: "Tan", gender: "f", attempt: 0 });
const second = cn.generateChineseName({ name: "rina", surname: "tan", gender: "f", attempt: 0 });
assert.deepEqual(first, second, "deterministic generation failed for identical inputs");

const variants = new Set(
  Array.from({ length: 6 }, (_, attempt) =>
    cn.generateChineseName({ name: "Rina", surname: "Tan", gender: "f", attempt }).hanziFull,
  ),
);
assert.ok(variants.size >= 3, `expected attempt rolls to vary output, got ${[...variants].join(", ")}`);

// 3. Gender filtering works strictly.
for (const gender of ["m", "f", "n"]) {
  for (let i = 0; i < 30; i++) {
    const out = cn.generateChineseName({ name: `User${i}`, surname: "", gender, attempt: i });
    assert.ok(out.givenChars.length === 1 || out.givenChars.length === 2, "given name must be 1 or 2 chars");
    for (const ch of out.givenChars) {
      assert.equal(ch.gender, gender, `gender filter violated: requested ${gender}, got ${ch.hanzi} (${ch.gender})`);
    }
  }
}

// 4. Every surname in the 13-row Indonesian-Chinese surname table resolves accurately.
assert.equal(cn.INDONESIAN_CHINESE_SURNAMES.length, 13, "expected exact 13 Indonesian-Chinese surname rows");
for (const row of cn.INDONESIAN_CHINESE_SURNAMES) {
  const validReadings = new Set([
    ...pinyin(row.hanzi, { multiple: true, type: "array", mode: "surname" }).map((p) => p.toLowerCase()),
    ...pinyin(row.hanzi, { multiple: true, type: "array" }).map((p) => p.toLowerCase()),
  ]);
  assert.ok(
    validReadings.has(row.pinyin.toLowerCase()),
    `Indonesian surname table pinyin mismatch for ${row.hanzi}: ${row.pinyin}`,
  );
  for (const alias of row.aliases) {
    const out = cn.generateChineseName({ name: "Budi", surname: alias.toUpperCase(), gender: "m", attempt: 0 });
    assert.equal(out.matchedSurname, true, `alias "${alias}" must match surname table`);
    assert.equal(out.surname.hanzi, row.hanzi, `alias "${alias}" expected ${row.hanzi}, got ${out.surname.hanzi}`);
  }
}

// 5. Hreflang & LocaleSwitcher invariants for all 6 CN/JP/KO EN+ID URLs (no nonexistent /es alternate).
const PAIRS = [
  ["/chinese-name-generator", "/id/generator-nama-china"],
  ["/japanese-name-generator", "/id/generator-nama-jepang"],
  ["/korean-name-generator", "/id/generator-nama-korea"],
];

for (const [enPath, idPath] of PAIRS) {
  assert.ok(i18n.EN_ONLY_PATHS.has(enPath), `${enPath} must be in EN_ONLY_PATHS`);
  const langs = i18n.hreflangAlternates(enPath);
  assert.equal(langs.en, `https://randomtopics.app${enPath}`, `${enPath}: missing en hreflang`);
  assert.equal(langs.id, `https://randomtopics.app${idPath}`, `${enPath}: missing id hreflang`);
  assert.equal(langs["x-default"], `https://randomtopics.app${enPath}`, `${enPath}: x-default must be en`);
  assert.equal(langs.es, undefined, `${enPath}: must NOT emit nonexistent es hreflang`);

  // LocaleSwitcher must never produce a 404 /es/id/... URL on /id/* pages.
  assert.equal(i18n.localeCounterpartPath(idPath, "es"), null, `${idPath}: es counterpart must be null`);
  assert.equal(i18n.localeCounterpartPath(idPath, "en"), enPath, `${idPath}: en counterpart must be ${enPath}`);
  assert.equal(i18n.localeCounterpartPath(enPath, "es"), null, `${enPath}: es counterpart must be null`);
}

// 6. Page title length guard (<= 70 chars) for all 5 new/updated pages.
for (const pageFile of [
  "src/app/chinese-name-generator/page.tsx",
  "src/app/id/generator-nama-china/page.tsx",
  "src/app/id/generator-nama-jepang/page.tsx",
  "src/app/korean-name-generator/page.tsx",
  "src/app/id/generator-nama-korea/page.tsx",
]) {
  const src = readFileSync(resolve(root, pageFile), "utf8");
  const title = src.match(/const TITLE = "([^"]+)"/)?.[1];
  assert.ok(title, `${pageFile}: missing TITLE`);
  assert.ok(title.length <= 70, `${pageFile}: title too long (${title.length}): ${title}`);
}

console.log(
  `chinese-names regression ok: ${cn.CN_CHARACTERS.length} chars, ${cn.CN_SURNAMES.length} surnames, ${cn.INDONESIAN_CHINESE_SURNAMES.length} ID-CN mappings, 6 EN/ID hreflang pairs verified`,
);
