// Regression for /friends-wrapped (2026-12-02): an ideas page that sends people to
// the standalone maker (friendshipwrapped.com). Run: node scripts/friends-wrapped-regression.mjs
import assert from "node:assert/strict";
import { existsSync, readFileSync, statSync } from "node:fs";
import { resolve } from "node:path";
import { load } from "./lib/load-typescript.mjs";

const root = resolve(import.meta.dirname, "..");
const read = (p) => readFileSync(resolve(root, p), "utf8");
const D = load("src/data/generators/friendsWrapped.ts");

// Idea lists: unique, enough of each, short enough to read on a phone
for (const [name, list, min] of [["AWARDS", D.AWARDS, 16], ["PERSONALITIES", D.PERSONALITIES, 12]]) {
  assert.ok(list.length >= min, `${name} has at least ${min}`);
  assert.equal(new Set(list.map((x) => x.id)).size, list.length, `duplicate ${name} ids`);
}
assert.ok(D.CATEGORIES.length >= 10 && new Set(D.CATEGORIES.map((c) => c.name)).size === D.CATEGORIES.length);
assert.ok(D.QUESTIONS.length >= 20 && new Set(D.QUESTIONS).size === D.QUESTIONS.length);
for (const q of D.QUESTIONS) assert.ok(q.endsWith("?"), `question needs a ?: ${q}`);
for (const p of D.PERSONALITIES) for (const t of p.tags) assert.ok(t in D.TAG_LABELS, `${p.id}: unknown tag ${t}`);
for (const k of ["spot", "song", "joke", "moment", "goal"]) assert.ok(D.SUGGESTIONS[k].length >= 4, `${k} ideas`);
console.log("PASS idea lists");

// The CTA goes to the standalone maker over https with referral tags, and fires an outbound event
assert.match(D.WRAPPED_MAKER_URL, /^https:\/\/[a-z0-9.-]+\/$/);
const cta = read("src/components/generators/WrappedMakerCta.tsx");
assert.ok(cta.includes("utm_source=randomtopics"), "CTA carries utm_source");
assert.ok(cta.includes('track("outbound_click"'), "CTA click is tracked");
const page = read("src/app/friends-wrapped/page.tsx");
assert.ok((page.match(/<WrappedMakerCta /g) ?? []).length >= 2, "CTA above the fold and after the examples");
// This page must stay an ideas page — the generator lives on the standalone site.
assert.ok(!existsSync(resolve(root, "src/components/generators/FriendsWrapped.tsx")), "no full generator on randomtopics");
assert.ok(!/Generator/.test(page.match(/const TITLE = "([^"]+)"/)[1]), "title must not compete with the standalone generator");
console.log("PASS CTA");

// Example images referenced by the page exist and are light
const imgs = [...page.matchAll(/"(college|bestie|squad)-[a-z]+"/g)].map((m) => m[0].slice(1, -1));
assert.ok(imgs.length >= 9);
for (const n of new Set(imgs)) {
  const f = resolve(root, `public/generators/friends-wrapped/${n}.webp`);
  assert.ok(existsSync(f), `missing ${n}.webp`);
  assert.ok(statSync(f).size < 80_000, `${n}.webp too heavy`);
}
console.log("PASS example images");

// Page wiring: discoverable and indexable
assert.match(page, /title: \{ absolute: TITLE \}/);
assert.match(page, /canonical: PATH/);
for (const f of ["src/app/sitemap.ts", "src/data/adPublicPaths.json", "src/data/generators/registry.ts", "src/data/relatedTools.ts", "src/i18n/config.ts", "public/llms.txt", "src/data/nextCards.ts"]) {
  assert.ok(read(f).includes("friends-wrapped"), `${f} is missing /friends-wrapped`);
}
assert.ok(statSync(resolve(root, "public/og/friends-wrapped.jpg")).size > 10_000, "OG image exists");
console.log("PASS page wiring");
