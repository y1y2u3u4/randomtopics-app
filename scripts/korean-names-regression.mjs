// Deterministic regression test for Korean name generator data bank and logic.
// Run: node scripts/korean-names-regression.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { load } from "./lib/load-typescript.mjs";

const root = resolve(import.meta.dirname, "..");
const koData = JSON.parse(readFileSync(resolve(root, "src/data/generators/koreanNames.json"), "utf8"));
const ko = load("src/lib/generators/korean.ts", {
  "@/data/generators/koreanNames.json": koData,
});

const HANGUL_RE = /^[\uAC00-\uD7A3]+$/;
const VALID_TAGS = new Set(ko.KO_MEANING_TAGS.map((t) => t.id));

// 1. Data bank counts and completeness.
assert.ok(ko.KO_GIVEN.length >= 80, `expected >= 80 Korean given names, got ${ko.KO_GIVEN.length}`);
assert.equal(ko.KO_SURNAMES.length, 20, `expected 20 Korean surnames, got ${ko.KO_SURNAMES.length}`);

const seenGiven = new Set();
for (const g of ko.KO_GIVEN) {
  assert.ok(HANGUL_RE.test(g.hangul), `non-Hangul given name: ${g.hangul}`);
  assert.ok(!seenGiven.has(g.hangul), `duplicate given hangul: ${g.hangul}`);
  seenGiven.add(g.hangul);
  assert.ok(g.rr?.trim().length > 0, `missing rr for ${g.hangul}`);
  assert.ok(g.meaning_en?.trim().length > 0, `missing meaning_en for ${g.hangul}`);
  assert.ok(g.meaning_id?.trim().length > 0, `missing meaning_id for ${g.hangul}`);
  assert.ok(["m", "f", "n"].includes(g.gender), `invalid gender for ${g.hangul}: ${g.gender}`);
  assert.ok(Array.isArray(g.tags) && g.tags.length > 0, `missing meaning tags for ${g.hangul}`);
  for (const tag of g.tags) {
    assert.ok(VALID_TAGS.has(tag), `unknown meaning tag "${tag}" on ${g.hangul}`);
  }
}

const seenSurnames = new Set();
for (const s of ko.KO_SURNAMES) {
  assert.ok(HANGUL_RE.test(s.hangul), `non-Hangul surname: ${s.hangul}`);
  assert.ok(!seenSurnames.has(s.hangul), `duplicate surname hangul: ${s.hangul}`);
  seenSurnames.add(s.hangul);
  assert.ok(s.rr?.trim().length > 0 && s.hanja?.trim().length > 0, `missing rr/hanja for ${s.hangul}`);
  assert.ok(s.meaning_en?.trim().length > 0 && s.meaning_id?.trim().length > 0, `missing meaning for ${s.hangul}`);
}

// Verify KOSTAT 2015 top 5 shares.
const byHangul = new Map(ko.KO_SURNAMES.map((s) => [s.hangul, s]));
for (const [h, pct] of [
  ["김", 21.5],
  ["이", 14.7],
  ["박", 8.4],
  ["최", 4.7],
  ["정", 4.3],
]) {
  assert.equal(byHangul.get(h)?.share_pct, pct, `expected ${h} share_pct=${pct}`);
}

// 2. Determinism for "From your name" mode.
const a = ko.generateKoreanNameFromInput({ name: "  Siti  ", gender: "f", tag: "all", attempt: 0 });
const b = ko.generateKoreanNameFromInput({ name: "siti", gender: "f", tag: "all", attempt: 0 });
assert.deepEqual(a, b, "same input must produce identical Korean name");
assert.ok(HANGUL_RE.test(a.hangulFull), `generated hangulFull must be Hangul: ${a.hangulFull}`);

// 3. Gender and meaning-tag filters.
for (const gender of ["m", "f", "n"]) {
  const res = ko.generateRandomKoreanNames({ count: 5, gender, tag: "all", seed: 42 });
  assert.equal(res.length, 5);
  for (const r of res) assert.equal(r.given.gender, gender);
}
for (const tag of VALID_TAGS) {
  const res = ko.generateRandomKoreanNames({ count: 3, gender: "all", tag, seed: 7 });
  assert.ok(res.length > 0);
  for (const r of res) assert.ok(r.given.tags.includes(tag), `expected tag ${tag} on ${r.given.hangul}`);
}

console.log(`korean-names regression ok: ${ko.KO_GIVEN.length} given names, ${ko.KO_SURNAMES.length} surnames verified`);
