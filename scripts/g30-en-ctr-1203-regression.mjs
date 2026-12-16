// 2026-12-03 G-30 EN Tier-1 CTR metadata regression:
// 4 zero-overlap high-impression English pages tightened to
// title 50–58 chars (absolute, no template suffix) and description 135–152 chars:
//   - /debate/motions
//   - /viking-name-generator
//   - /country-name-generator
//   - /dwarf-name-generator
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { load } from "./lib/load-typescript.mjs";

const read = (p) => readFileSync(p, "utf8");
const sitemap = read("src/app/sitemap.ts");

const { VIKING_NAMES, BYNAMES } = load("src/lib/generators/viking.ts");
const { DWARF_NAMES, DWARF_CLANS } = load("src/lib/generators/dwarf.ts");
const { pickerItems } = load("src/data/randomPickers.ts");

const motionsPageSrc = read("src/app/debate/motions/page.tsx");
const motionsCount = (motionsPageSrc.match(/"This House [^"]+"/g) || []).length;
assert.equal(motionsCount, 104, `debate/motions items=${motionsCount} must match 104`);
assert.equal(VIKING_NAMES.length, 395, `viking-name-generator names=${VIKING_NAMES.length} must match 395`);
assert.equal(BYNAMES.length, 109, `viking-name-generator bynames=${BYNAMES.length} must match 109`);
const countryCount = pickerItems("country").length;
assert.equal(countryCount, 144, `country-name-generator items=${countryCount} must match 144`);
assert.equal(DWARF_NAMES.length, 680, `dwarf-name-generator names=${DWARF_NAMES.length} must match 680`);
assert.equal(DWARF_CLANS.length, 48, `dwarf-name-generator clans=${DWARF_CLANS.length} must match 48`);

assert.match(motionsPageSrc, /title:\s*\{\s*absolute:\s*"([^"]+)"\s*\}/, "/debate/motions: must use title.absolute");
const motionsTitle = motionsPageSrc.match(/title:\s*\{\s*absolute:\s*"([^"]+)"\s*\}/)?.[1];
const motionsDesc = motionsPageSrc.match(/description:\s*\n?\s*"([^"]+)"/)?.[1];
assert.ok(motionsTitle && motionsDesc, "/debate/motions: missing title/description");

const vikingPageSrc = read("src/app/viking-name-generator/page.tsx");
assert.match(vikingPageSrc, /title:\s*\{\s*absolute:\s*TITLE\s*\}/, "/viking-name-generator: must use title.absolute");
const vikingTitleRaw = vikingPageSrc.match(/const TITLE = `([^`]+)`;/)?.[1];
const vikingDescRaw = vikingPageSrc.match(/const DESCRIPTION = `([^`]+)`;/)?.[1];
assert.ok(vikingTitleRaw && vikingDescRaw, "/viking-name-generator: missing TITLE/DESCRIPTION template");
const vikingTitle = vikingTitleRaw.replace("${VIKING_NAMES.length}", String(VIKING_NAMES.length));
const vikingDesc = vikingDescRaw
  .replace("${VIKING_NAMES.length}", String(VIKING_NAMES.length))
  .replace("${BYNAMES.length}", String(BYNAMES.length));

const pickerPageSrc = read("src/components/RandomPickerPage.tsx");
assert.match(pickerPageSrc, /title:\{absolute:c\.title\}/, "/country-name-generator: must use title.absolute");
const countryLine = pickerPageSrc.split("\n").find((l) => l.includes('slug:"country-name-generator"'));
assert.ok(countryLine, "/country-name-generator: missing country config in RandomPickerPage.tsx");
const countryTitle = countryLine.match(/title:"([^"]+)"/)?.[1];
const countryDesc = countryLine.match(/description:"([^"]+)"/)?.[1];
assert.ok(countryTitle && countryDesc, "/country-name-generator: missing title/description in RandomPickerPage.tsx");

const dwarfPageSrc = read("src/app/dwarf-name-generator/page.tsx");
assert.match(dwarfPageSrc, /title:\s*\{\s*absolute:\s*TITLE\s*\}/, "/dwarf-name-generator: must use title.absolute");
const dwarfTitleRaw = dwarfPageSrc.match(/const TITLE = `([^`]+)`;/)?.[1];
const dwarfDescRaw = dwarfPageSrc.match(/const DESCRIPTION = `([^`]+)`;/)?.[1];
assert.ok(dwarfTitleRaw && dwarfDescRaw, "/dwarf-name-generator: missing TITLE/DESCRIPTION template");
const dwarfTitle = dwarfTitleRaw
  .replace("${DWARF_NAMES.length}", String(DWARF_NAMES.length))
  .replace("${DWARF_CLANS.length}", String(DWARF_CLANS.length));
const dwarfDesc = dwarfDescRaw
  .replace("${DWARF_NAMES.length}", String(DWARF_NAMES.length))
  .replace("${DWARF_CLANS.length}", String(DWARF_CLANS.length));

const pages = [
  {
    path: "/debate/motions",
    title: motionsTitle,
    description: motionsDesc,
    expectedTitle: "Debate Motions: 104 This House Would Examples (Free List)",
    expectedDesc:
      "104 ready-to-use debate motions (This House Would & Believes) across 8 themes: politics, AI, ethics, education & fun—plus BP/WSDC case prep. Free!",
    sitemapToken: "debate/motions",
  },
  {
    path: "/viking-name-generator",
    title: vikingTitle,
    description: vikingDesc,
    expectedTitle: `Viking Name Generator: ${VIKING_NAMES.length} Old Norse Names & Meanings`,
    expectedDesc: `Free Viking name generator with ${VIKING_NAMES.length} real Old Norse male & female names, patronymics & ${BYNAMES.length} bynames like Ironside — every part with its meaning.`,
    sitemapToken: "viking-name-generator",
  },
  {
    path: "/country-name-generator",
    title: countryTitle,
    description: countryDesc,
    expectedTitle: "Country Name Generator: 144 Instant Fictional Names (Free)",
    expectedDesc:
      "Generate 1–10 fictional country names in 1 click! 144 Fantasy, Modern & Sci-Fi nation ideas with Kingdom/Republic forms for maps & RPGs. Free, no login.",
    sitemapToken: "country-name-generator",
  },
  {
    path: "/dwarf-name-generator",
    title: dwarfTitle,
    description: dwarfDesc,
    expectedTitle: `Dwarf Name Generator: ${DWARF_NAMES.length} Names & ${DWARF_CLANS.length} Clans with Meanings`,
    expectedDesc: `Free dwarf name generator with ${DWARF_NAMES.length} male, female & neutral names and ${DWARF_CLANS.length} clans with meanings. Filter mountain, hill, deep or frost for D&D 5e.`,
    sitemapToken: "dwarf-name-generator",
  },
];

const seenTitles = new Set();

for (const p of pages) {
  assert.equal(p.title, p.expectedTitle, `${p.path}: title mismatch`);
  assert.equal(p.description, p.expectedDesc, `${p.path}: description mismatch`);
  assert.ok(!p.title.includes("| RandomTopics") && !p.title.includes("| Random Topics"), `${p.path}: title must not contain brand suffix`);
  assert.ok(p.title.length >= 50 && p.title.length <= 58, `${p.path}: title ${p.title.length} not in 50–58: ${p.title}`);
  assert.ok(p.description.length >= 135 && p.description.length <= 152, `${p.path}: desc ${p.description.length} not in 135–152: ${p.description}`);

  const key = p.title.toLowerCase();
  assert.ok(!seenTitles.has(key), `${p.path}: duplicate title "${p.title}"`);
  seenTitles.add(key);

  assert.ok(sitemap.includes(p.sitemapToken), `${p.path}: missing ${p.sitemapToken} in src/app/sitemap.ts`);
  console.log(`PASS ${p.path}: title=${p.title.length}/58 desc=${p.description.length}/152`);
}

console.log("PASS G-30 EN CTR metadata regression (4 Tier-1 pages: title 50-58, desc 135-152 verified)");
