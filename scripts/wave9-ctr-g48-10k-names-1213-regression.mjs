// 2026-12-13 Wave-9 CTR (3 rising pages) + G-48 10,000 unique full names CSV/TXT export regression (Item #1261):
// 1) Wave-9 3 rising pages verified for title <=58 chars (absolute), description 140-148 chars (<=148), and aligned H1:
//    - /random-object-generator
//    - /my-9-manga
//    - /paranoia-questions
// 2) G-48 pure-browser 10,000 unique random full names generator + CSV/TXT formatter on /random-name-generator:
//    - Exact 10,000 count, 100% deduplicated across all/female/male filters, fast execution, valid CSV/TXT output
// 3) Guardrails: Mediavine tag & /ads.txt 301 intact.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { load } from "./lib/load-typescript.mjs";

const read = (p) => readFileSync(p, "utf8");

// --- 1. Wave-9 3 rising pages CTR metadata & H1 ---
const pickerSrc = read("src/components/RandomPickerPage.tsx");
const objectLine = pickerSrc.split("\n").find((l) => l.includes('slug:"random-object-generator"'));
assert.ok(objectLine, "Missing object picker entry in RandomPickerPage.tsx");
assert.match(pickerSrc, /title:\{absolute:c\.title\}/, "/random-object-generator must use title.absolute");
const objectTitle = objectLine.match(/title:"([^"]+)"/)?.[1];
const objectDesc = objectLine.match(/description:"([^"]+)"/)?.[1];

const mangaSrc = read("src/app/my-9-manga/page.tsx");
assert.match(mangaSrc, /title:\s*\{\s*absolute:\s*TITLE\s*\}/, "/my-9-manga must use title.absolute");
const mangaTitle = mangaSrc.match(/const TITLE =\s*"([^"]+)";/)?.[1];
const mangaDesc = mangaSrc.match(/const DESCRIPTION =\s*\n?\s*"([^"]+)";/)?.[1];

const paranoiaSrc = read("src/app/paranoia-questions/page.tsx");
assert.match(paranoiaSrc, /title:\s*\{\s*absolute:\s*TITLE\s*\}/, "/paranoia-questions must use title.absolute");
const paranoiaTitle = paranoiaSrc.match(/const TITLE =\s*"([^"]+)";/)?.[1];
const paranoiaDesc = paranoiaSrc.match(/const DESCRIPTION =\s*\n?\s*"([^"]+)";/)?.[1];

const wave9Pages = [
  {
    path: "/random-object-generator",
    title: objectTitle,
    desc: objectDesc,
    startsWith: "Random Object & Random Thing Generator",
    titleHooks: ["72 Items", "Free"],
    descHooks: ["Free random thing & object generator", "1–10", "random things", "72 items", "6 categories", "no login"],
    h1Check: () => objectLine.includes('h1:"Random Object & Random Thing Generator: 1-Click 72 Items"'),
  },
  {
    path: "/my-9-manga",
    title: mangaTitle,
    desc: mangaDesc,
    startsWith: "My 9 Manga",
    titleHooks: ["Grid Maker", "Free 3x3", "Manga Chart Generator"],
    descHooks: ["Free My 9 Manga (#my9manga)", "3x3 grid & chart maker", "HD PNG", "no watermark", "no login"],
    h1Check: () => mangaSrc.includes('heading={["My 9 Manga Grid Maker:", "Free 3x3 Manga Chart"]}'),
  },
  {
    path: "/paranoia-questions",
    title: paranoiaTitle,
    desc: paranoiaDesc,
    startsWith: "Paranoia Questions Generator",
    titleHooks: ["Free Instant", "60+ Prompts"],
    descHooks: ["Free instant Paranoia Questions Generator", "60+ clean", "flip a coin", "no signup"],
    h1Check: () => paranoiaSrc.includes('title="Paranoia Questions Generator"'),
  },
];

const seenTitles = new Set();
for (const p of wave9Pages) {
  assert.ok(p.title && p.title.length > 0 && p.title.length <= 58, `${p.path}: title ${p.title?.length}/58: ${p.title}`);
  assert.ok(p.desc && p.desc.length >= 140 && p.desc.length <= 148, `${p.path}: desc ${p.desc?.length}/140-148: ${p.desc}`);
  assert.ok(p.title.startsWith(p.startsWith), `${p.path}: title must start with "${p.startsWith}", got "${p.title}"`);
  for (const hook of p.titleHooks) {
    assert.ok(p.title.includes(hook), `${p.path}: title missing hook "${hook}": ${p.title}`);
  }
  for (const hook of p.descHooks) {
    assert.ok(p.desc.toLowerCase().includes(hook.toLowerCase()), `${p.path}: desc missing hook "${hook}": ${p.desc}`);
  }
  assert.ok(p.h1Check(), `${p.path}: H1 not aligned with Wave-9 spec`);
  const key = p.title.toLowerCase();
  assert.ok(!seenTitles.has(key), `${p.path}: duplicate title "${p.title}"`);
  seenTitles.add(key);
  console.log(`PASS ${p.path}: title=${p.title.length}/58 desc=${p.desc.length}/148`);
}

// --- 2. G-48 10,000 unique full names pure-browser generator & CSV/TXT export ---
const bulk = load("src/lib/generators/bulkRandomNames.ts");
const allPool = bulk.getBulkNamePoolSize("all");
const femalePool = bulk.getBulkNamePoolSize("female");
const malePool = bulk.getBulkNamePoolSize("male");
assert.ok(allPool >= 20000, `Expected all-gender unique pool >=20,000, got ${allPool}`);
assert.ok(femalePool >= 10000, `Expected female unique pool >=10,000, got ${femalePool}`);
assert.ok(malePool >= 10000, `Expected male unique pool >=10,000, got ${malePool}`);

const t0 = performance.now();
const resAll = bulk.generateBulkRandomNames({ count: 10000, gender: "all", seed: 1261 });
const elapsedMs = performance.now() - t0;
assert.equal(resAll.rows.length, 10000, "Must return exactly 10,000 full names");
const uniqueAll = new Set(resAll.rows.map((r) => r.fullName));
assert.equal(uniqueAll.size, 10000, "All 10,000 generated full names must be strictly unique");
assert.ok(elapsedMs < 500, `10,000 name generation took too long: ${elapsedMs.toFixed(1)}ms`);

// Determinism & seed variation
const resAllRepeat = bulk.generateBulkRandomNames({ count: 10000, gender: "all", seed: 1261 });
assert.equal(resAllRepeat.rows[0].fullName, resAll.rows[0].fullName, "Same seed must be deterministic");
const resAllOther = bulk.generateBulkRandomNames({ count: 10000, gender: "all", seed: 9999 });
assert.notEqual(
  resAllOther.rows.slice(0, 10).map((r) => r.fullName).join("|"),
  resAll.rows.slice(0, 10).map((r) => r.fullName).join("|"),
  "Different seeds must produce different sequences",
);

// Gender filters also support 10,000 unique full names
for (const gender of ["female", "male"]) {
  const res = bulk.generateBulkRandomNames({ count: 10000, gender, seed: 2026 });
  assert.equal(res.rows.length, 10000, `${gender}: must return 10,000 full names`);
  assert.equal(new Set(res.rows.map((r) => r.fullName)).size, 10000, `${gender}: all 10,000 must be unique`);
  assert.ok(res.rows.every((r) => r.gender === gender), `${gender}: all rows must match requested gender`);
}

// CSV & TXT formatting checks
const csv = bulk.formatBulkNamesCsv(resAll.rows);
const csvLines = csv.trimEnd().split("\n");
assert.equal(csvLines[0], "full_name,first_name,last_name,gender,origin", "CSV header mismatch");
assert.equal(csvLines.length, 10001, "CSV must have header + 10,000 rows");

const txt = bulk.formatBulkNamesTxt(resAll.rows);
const txtLines = txt.trimEnd().split("\n");
assert.equal(txtLines.length, 10000, "TXT must have 10,000 lines");
assert.equal(new Set(txtLines).size, 10000, "TXT lines must be 10,000 unique full names");

// UI wiring check
const nameGenSrc = read("src/components/generators/RandomNameGenerator.tsx");
assert.ok(nameGenSrc.includes("BulkRandomNameExporter"), "RandomNameGenerator must render BulkRandomNameExporter");

console.log(
  `PASS G-48 10k bulk export: pool=${allPool} (F=${femalePool}, M=${malePool}), 10,000 unique generated in ${elapsedMs.toFixed(1)}ms, CSV=${csvLines.length} lines, TXT=${txtLines.length} lines`,
);

// --- 3. Mediavine & /ads.txt guardrails ---
const layoutSrc = read("src/app/layout.tsx");
assert.ok(
  layoutSrc.includes("//scripts.mediavine.com/tags/51520d4c-eae4-4841-abd8-a6bdbba1f11d.js"),
  "Mediavine script tag must remain intact in src/app/layout.tsx",
);
assert.ok(!existsSync("public/ads.txt"), "public/ads.txt must stay removed so /ads.txt 301 redirect works");
const redirects = await load("next.config.ts").default.redirects();
const adsTxtRule = redirects.find((r) => r.source === "/ads.txt");
assert.ok(adsTxtRule && adsTxtRule.statusCode === 301, "/ads.txt 301 redirect must remain intact");
console.log("PASS Wave-9 CTR (3 pages) + G-48 10k export + Mediavine guardrails verified");
