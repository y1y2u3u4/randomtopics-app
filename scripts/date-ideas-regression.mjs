// Regression for the date ideas cluster (2026-12-01). Run: node scripts/date-ideas-regression.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { load } from "./lib/load-typescript.mjs";

const read = (p) => readFileSync(resolve(import.meta.dirname, "..", p), "utf8");
const { DATE_IDEAS, DATE_NIGHT_FOODS, DATE_NIGHT_TWISTS } = load("src/data/generators/dateIdeas.ts");
const L = load("src/lib/generators/dateIdeas.ts");
const { createRng } = load("src/lib/randomGenerators.ts");

// Data integrity
const ids = DATE_IDEAS.map((i) => i.id);
assert.equal(new Set(ids).size, ids.length, "duplicate idea ids");
assert.ok(DATE_IDEAS.length >= 100, "at least 100 ideas");
for (const i of DATE_IDEAS) {
  assert.equal(i.plan.length, 3, `${i.id} needs 3 plan steps`);
  assert.ok(i.who.length && ["home", "in", "out"].includes(i.where), i.id);
  assert.ok(Number.isFinite(i.usd) && i.usd >= 0, i.id);
}
assert.equal(new Set(DATE_NIGHT_FOODS.map((f) => f.id)).size, DATE_NIGHT_FOODS.length);
assert.equal(new Set(DATE_NIGHT_TWISTS.map((f) => f.id)).size, DATE_NIGHT_TWISTS.length);
for (const x of [...DATE_IDEAS, ...DATE_NIGHT_FOODS, ...DATE_NIGHT_TWISTS]) assert.ok(!x.id.includes("."), `${x.id}: '.' breaks night keys`);
console.log("PASS data integrity");

// Filters do what the chips say
const D = L.DEFAULT_FILTERS;
assert.ok(L.filterIdeas({ ...D, budget: "free" }).every((i) => i.usd === 0));
assert.ok(L.filterIdeas({ ...D, budget: "20" }).every((i) => i.usd <= 20));
assert.ok(L.filterIdeas({ ...D, budget: "splurge" }).every((i) => i.usd > 60));
assert.ok(L.filterIdeas({ ...D, crowd: "teens" }).every((i) => !i.adultsOnly), "teens must never get adults-only ideas");
assert.ok(L.filterIdeas({ ...D, who: "double" }).every((i) => i.who.includes("double")));
for (const who of ["couple", "double", "group"]) for (const budget of ["free", "10", "20"]) {
  assert.ok(L.filterIdeas({ ...D, who, budget }).length >= 3, `too few ideas for ${who}/${budget}`);
}
console.log("PASS filters");

// Draw: no repeats until the pool is exhausted, never twice in a row after reset
const pool = L.filterIdeas({ ...D, budget: "free" });
const rng = createRng(42);
let seen = [];
const got = [];
for (let k = 0; k < pool.length; k++) { const r = L.drawIdea(pool, seen, rng); seen = r.seen; got.push(r.idea.id); }
assert.equal(new Set(got).size, pool.length, "repeat before exhausting the pool");
const after = L.drawIdea(pool, seen, rng);
assert.notEqual(after.idea.id, got[got.length - 1], "same idea twice in a row after reset");
assert.equal(L.drawIdea([], [], rng).idea, null);
console.log("PASS draw without repeats");

// Daily idea: stable per day, kid-safe, respects page preset
assert.equal(L.dailyIdea("2026-12-01").id, L.dailyIdea("2026-12-01").id);
for (let d = 1; d <= 60; d++) {
  const day = new Date(Date.UTC(2026, 11, d)).toISOString().slice(0, 10);
  assert.ok(!L.dailyIdea(day).adultsOnly, `adults-only daily on ${day}`);
  assert.ok(L.dailyIdea(day, { budget: "20" }).usd <= 20, `cheap page daily over $20 on ${day}`);
}
console.log("PASS daily idea");

// Plan split + share text
const idea = L.ideaById("cooking-competition");
assert.deepEqual(L.splitPlan(idea, ["Couple A", "Couple B"]).map((s) => s.owner), ["Couple A", "Couple B", "Couple A"]);
assert.equal(L.partiesFor("group", 20).length, 8);
assert.ok(L.planText(idea, "https://randomtopics.app/x").endsWith("https://randomtopics.app/x"));
assert.equal(L.costLabel(0), "Free");
console.log("PASS plan split");

// Date night: locks hold, keys round-trip, budget cap respected
const nrng = createRng(7);
const n1 = L.rollNight(nrng, true, null);
const n2 = L.rollNight(nrng, true, null, n1, ["food"]);
assert.equal(n2.food.id, n1.food.id, "locked food changed");
assert.notEqual(n2.activity.id, n1.activity.id, "unlocked activity did not change");
assert.equal(L.nightKey(L.nightFromKey(L.nightKey(n2))), L.nightKey(n2));
for (let k = 0; k < 50; k++) { const n = L.rollNight(nrng, false, 60); assert.ok(n.activity.usd <= 60 && n.food.usd <= 60 && n.activity.where !== "home"); }
assert.equal(L.nightFromKey("nope.x.y"), null);
console.log("PASS date night");

// Pages: initial ids exist and fit their page
const pages = ["date-ideas-generator", "double-date-ideas", "group-date-ideas", "cheap-date-ideas", "date-night-generator"];
for (const p of pages) {
  const src = read(`src/app/${p}/page.tsx`);
  const init = src.match(/initialId="([^"]+)"/)?.[1];
  if (init) assert.ok(L.ideaById(init), `${p}: unknown initialId ${init}`);
  const key = src.match(/initialKey="([^"]+)"/)?.[1];
  if (key) assert.ok(L.nightFromKey(key), `${p}: bad initialKey ${key}`);
}
assert.ok(L.ideaById("stargaze").usd <= 20, "cheap page opens on a cheap idea");
assert.ok(L.ideaById("cooking-competition").who.includes("double"));
assert.ok(L.ideaById("scavenger-hunt-city").who.includes("group"));
console.log("PASS page initial state");

// Registered everywhere + linked from the couples cluster
for (const p of pages) {
  for (const f of ["src/data/adPublicPaths.json", "src/i18n/config.ts", "src/data/generators/registry.ts", "src/data/relatedTools.ts", "src/data/nextCards.ts"]) {
    assert.ok(read(f).includes(`"/${p}"`), `/${p} missing from ${f}`);
  }
  assert.ok(read("src/app/sitemap.ts").includes(`"${p}"`), `/${p} missing from sitemap`);
  assert.ok(read("public/llms.txt").includes(`https://randomtopics.app/${p}`), `/${p} missing from llms.txt`);
  assert.ok(read(`public/og/${p}.jpg`).length > 1000, `/${p} OG card missing`);
}
const seo = read("src/data/seoContent.ts");
assert.ok(seo.includes('href: "/date-ideas-generator"') && seo.includes('href: "/cheap-date-ideas"'), "couples topic pages must link the date cluster");
console.log("PASS registered and cross-linked");
