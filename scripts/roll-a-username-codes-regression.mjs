import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { load } from "./lib/load-typescript.mjs";

const {
  LAST_CHECKED,
  GAME_URL,
  SOURCES,
  ACTIVE_CODES,
  EXPIRED_CODES,
} = load("src/lib/data/rollAUsernameCodes.ts");

let passed = 0;
const test = (name, fn) => {
  try {
    fn();
    passed++;
  } catch (error) {
    console.error(`✗ ${name}`);
    throw error;
  }
};

test("ACTIVE_CODES is non-empty with unique, whitespace-free codes and rewards", () => {
  assert.ok(Array.isArray(ACTIVE_CODES) && ACTIVE_CODES.length > 0, "ACTIVE_CODES must be non-empty");
  const seen = new Set();
  for (const item of ACTIVE_CODES) {
    assert.equal(typeof item.code, "string");
    assert.ok(item.code.length > 0, "code must be non-empty");
    assert.doesNotMatch(item.code, /\s/, `code must not contain whitespace: ${JSON.stringify(item.code)}`);
    assert.ok(!seen.has(item.code), `duplicate code: ${item.code}`);
    seen.add(item.code);
    assert.equal(typeof item.reward, "string");
    assert.ok(item.reward.trim().length > 0, `empty reward for ${item.code}`);
  }
  assert.ok(Array.isArray(EXPIRED_CODES), "EXPIRED_CODES must be an array");
});

test("LAST_CHECKED is YYYY-MM-DD and not in the future", () => {
  assert.match(LAST_CHECKED, /^\d{4}-\d{2}-\d{2}$/, `invalid LAST_CHECKED format: ${LAST_CHECKED}`);
  const parsed = new Date(`${LAST_CHECKED}T00:00:00Z`);
  assert.ok(!Number.isNaN(parsed.getTime()), `unparseable LAST_CHECKED: ${LAST_CHECKED}`);
  const today = new Date().toISOString().slice(0, 10);
  assert.ok(LAST_CHECKED <= today, `LAST_CHECKED ${LAST_CHECKED} is after today ${today}`);
});

test("SOURCES has at least 2 https sources and GAME_URL is https", () => {
  assert.ok(Array.isArray(SOURCES) && SOURCES.length >= 2, "SOURCES must have >= 2 entries");
  for (const source of SOURCES) {
    assert.ok(typeof source.name === "string" && source.name.trim().length > 0, "source name required");
    assert.ok(typeof source.url === "string" && source.url.startsWith("https://"), `source must be https: ${source.url}`);
  }
  assert.ok(typeof GAME_URL === "string" && GAME_URL.startsWith("https://"), "GAME_URL must be https");
});

test("roll-a-username-codes page links to /username-generator and TITLE <= 60 chars", () => {
  const src = readFileSync("src/app/roll-a-username-codes/page.tsx", "utf8");
  assert.ok(src.includes('href="/username-generator"'), "page must link to /username-generator");
  const title = src.match(/const TITLE = "([^"]+)";/)?.[1];
  assert.ok(title, "missing const TITLE");
  assert.ok(title.length <= 60, `TITLE is ${title.length} chars (> 60): ${title}`);
  assert.ok(!src.includes("hreflangAlternates"), "EN-only page must not emit hreflang languages");
});

test("sitemap.ts and i18n/config.ts register /roll-a-username-codes", () => {
  const sitemap = readFileSync("src/app/sitemap.ts", "utf8");
  assert.ok(sitemap.includes('"/roll-a-username-codes"'), "sitemap.ts must include /roll-a-username-codes");

  const i18nConfig = readFileSync("src/i18n/config.ts", "utf8");
  const enOnlyBlock = i18nConfig.match(/export const EN_ONLY_PATHS[\s\S]*?new Set\(\[([\s\S]*?)\]\);/)?.[1];
  assert.ok(enOnlyBlock, "missing EN_ONLY_PATHS in src/i18n/config.ts");
  assert.ok(enOnlyBlock.includes('"/roll-a-username-codes"'), "EN_ONLY_PATHS must include /roll-a-username-codes");
});

test("random-place-generator TITLE includes Location Generator", () => {
  const src = readFileSync("src/app/random-place-generator/page.tsx", "utf8");
  const title = src.match(/const TITLE = "([^"]+)";/)?.[1];
  assert.ok(title, "missing const TITLE in random-place-generator/page.tsx");
  assert.ok(title.includes("Location Generator"), `TITLE must include "Location Generator": ${title}`);
});

console.log(`✓ ${passed} roll-a-username-codes tests`);
