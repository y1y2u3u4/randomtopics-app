// Regression for /friends-wrapped (2026-12-02). Run: node scripts/friends-wrapped-regression.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { load } from "./lib/load-typescript.mjs";

const read = (p) => readFileSync(resolve(import.meta.dirname, "..", p), "utf8");
const D = load("src/data/generators/friendsWrapped.ts");
const L = load("src/lib/generators/friendsWrapped.ts");

// Data integrity
for (const [name, list] of [["AWARDS", D.AWARDS], ["PERSONALITIES", D.PERSONALITIES], ["THEMES", D.THEMES], ["EXAMPLE_GROUPS", D.EXAMPLE_GROUPS]]) {
  assert.equal(new Set(list.map((x) => x.id)).size, list.length, `duplicate ${name} ids`);
}
assert.ok(D.AWARDS.length >= L.MAX_FRIENDS * 2, "enough awards that 8 friends never run out");
for (const p of D.PERSONALITIES) for (const t of p.tags) assert.ok(t in D.TAG_LABELS, `${p.id}: unknown tag ${t}`);
for (const k of ["spot", "song", "joke", "moment", "goal"]) {
  assert.ok(D.SUGGESTIONS[k].length >= 4, `${k} needs 4 suggestions`);
  for (const x of D.SUGGESTIONS[k]) assert.ok(x.length <= L.TEXT_MAX, `suggestion too long for the field: ${x}`);
}
const FALLBACK = D.EXAMPLE_GROUPS[0].state;
for (const ex of D.EXAMPLE_GROUPS) assert.deepEqual(L.sanitize(ex.state, FALLBACK), ex.state, `${ex.id} example is not already clean`);
console.log("PASS data integrity");

// Share link round-trip, including non-ASCII names and hand-picked awards
const s = { ...FALLBACK, names: ["Zoë", "陈静", "José", "Ana"], group: "Los Amigos 🎉", awards: ["chaos", "", "dj", ""] };
const clean = L.sanitize(s, FALLBACK);
const back = L.decodeState(L.encodeState(clean), FALLBACK);
assert.deepEqual(back, clean, "encode → decode must be lossless");
assert.match(L.encodeState(clean), /^[A-Za-z0-9_-]+$/, "share code must be URL-safe");
console.log("PASS share link round-trip");

// Hostile or broken links never throw and never escape the limits
for (const bad of [null, "", "!!!", "e30", "bm90IGpzb24", "x".repeat(5000)]) {
  const r = L.decodeState(bad, FALLBACK);
  assert.ok(r === null || r.names.length >= L.MIN_FRIENDS, `bad code ${String(bad).slice(0, 10)}`);
}
const hostile = L.sanitize({
  names: Array.from({ length: 30 }, (_, i) => `<b>${"n".repeat(50)}${i}</b>`), group: "g\u0000".repeat(100), hangouts: -5, messages: 1e12,
  year: "1066", theme: "javascript:", tags: ["chaos", "chaos", "evil", "night", "deep", "food"], seed: "abc", awards: ["late", 7, "nope"],
}, FALLBACK);
assert.equal(hostile.names.length, L.MAX_FRIENDS);
assert.ok(hostile.names.every((n) => n.length <= L.NAME_MAX));
assert.ok(hostile.group.length <= L.TEXT_MAX && !hostile.group.includes("\u0000"));
assert.equal(hostile.hangouts, 0);
assert.equal(hostile.messages, 9_999_999);
assert.equal(hostile.year, 2000);
assert.equal(hostile.theme, FALLBACK.theme);
assert.deepEqual(hostile.tags, ["chaos", "night", "deep"]);
assert.equal(hostile.seed, FALLBACK.seed);
assert.deepEqual(hostile.awards, ["late", "", ""]);
assert.deepEqual(L.sanitize({ names: ["Solo"] }, FALLBACK).names, FALLBACK.names, "one friend falls back to a valid group");
console.log("PASS sanitize");

// Awards: one per friend, unique, stable for a seed, hand-picks respected
for (let n = L.MIN_FRIENDS; n <= L.MAX_FRIENDS; n++) {
  for (let seed = 1; seed < 40; seed++) {
    const st = { ...FALLBACK, names: Array.from({ length: n }, (_, i) => `F${i}`), seed };
    const a = L.awardsFor(st);
    assert.equal(a.length, n);
    assert.equal(new Set(a.map((x) => x.award.id)).size, n, "awards must be unique");
    assert.deepEqual(L.awardsFor(st).map((x) => x.award.id), a.map((x) => x.award.id), "same seed, same awards");
  }
}
const manual = L.awardsFor({ ...FALLBACK, awards: ["ghost", "", "ghost", "dj"] });
assert.equal(manual[0].award.id, "ghost");
assert.equal(manual[3].award.id, "dj");
assert.notEqual(manual[2].award.id, "ghost", "a duplicate hand-pick must not give two people the same award");
assert.equal(new Set(manual.map((x) => x.award.id)).size, 4);
// Cycling walks to a free award and keeps everyone unique
let st = { ...FALLBACK };
const seen = new Set();
for (let i = 0; i < D.AWARDS.length; i++) {
  st = { ...st, awards: L.cycleAward(st, 1) };
  const ids = L.awardsFor(st).map((x) => x.award.id);
  assert.equal(new Set(ids).size, ids.length);
  seen.add(ids[1]);
}
assert.equal(seen.size, D.AWARDS.length - (FALLBACK.names.length - 1), "cycling reaches every free award");
console.log("PASS awards");

// Personality follows the vibe chips and is stable for a shared link
for (const p of D.PERSONALITIES) {
  for (let seed = 1; seed < 15; seed++) {
    const got = L.personalityFor({ ...FALLBACK, tags: p.tags, seed });
    const score = got.tags.filter((t) => p.tags.includes(t)).length;
    assert.equal(score, p.tags.length, `tags ${p.tags} should give a full match, got ${got.id}`);
  }
}
assert.equal(L.personalityFor(FALLBACK).id, L.personalityFor({ ...FALLBACK }).id);
console.log("PASS personality");

// Copy helpers
assert.equal(L.joinNames(["A", "B", "C"]), "A, B & C");
assert.equal(L.fmt(18400), "18.4K");
assert.equal(L.fmt(36500), "36.5K");
assert.equal(L.fmt(2_500_000), "2.5M");
assert.equal(L.fmt(950), "950");
assert.ok(L.isDuo({ ...FALLBACK, names: ["A", "B"] }));
const text = L.summaryText(FALLBACK);
for (const n of FALLBACK.names) assert.ok(text.includes(n), `recap mentions ${n}`);
assert.ok(text.includes(FALLBACK.song));
assert.deepEqual([...L.SLIDES], ["cover", "numbers", "awards", "soundtrack", "moment", "personality", "summary"]);
console.log("PASS copy helpers");

// Page wiring: discoverable and indexable
const page = read("src/app/friends-wrapped/page.tsx");
assert.match(page, /title: \{ absolute: TITLE \}/);
assert.match(page, /canonical: PATH/);
for (const f of ["src/app/sitemap.ts", "src/data/adPublicPaths.json", "src/data/generators/registry.ts", "src/data/relatedTools.ts", "src/i18n/config.ts", "public/llms.txt", "src/data/nextCards.ts"]) {
  assert.ok(read(f).includes("friends-wrapped"), `${f} is missing /friends-wrapped`);
}
assert.ok(readFileSync(resolve(import.meta.dirname, "../public/og/friends-wrapped.jpg")).length > 10_000, "OG image exists");
// The share code lives in the hash: a ?query would switch ads off and split the canonical URL.
assert.ok(read("src/components/generators/FriendsWrapped.tsx").includes("#w=${encodeState"), "share link must use #w=, not ?w=");
console.log("PASS page wiring");
