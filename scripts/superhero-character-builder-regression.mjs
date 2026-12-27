// Focused regression test for /superhero-character-builder (Item #2273):
// 1. Original data banks (56 powers, 45 weaknesses, 48 origins, 5 alignments, 16 palettes, 10 emblems, 24 nemeses)
// 2. Zero YMYL & zero trademarked Marvel/DC character names in generated outputs
// 3. Per-field locking, single-field reroll, and all 6 presets
// 4. Share-link encode/decode round-trip & malformed/oversized safety guards
// 5. Title/H1 cannibalization guard (NEVER contains "random marvel character"), meta limits,
//    Canvas PNG export, Mediavine protection, 0 AggregateRating, sitemap, adPublicPaths, llms.txt,
//    and bidirectional SSR link with /random-marvel-character-generator via uncooled TryOneMoreBar.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { load } from "./lib/load-typescript.mjs";

const root = resolve(import.meta.dirname, "..");
const read = (p) => readFileSync(resolve(root, p), "utf8");

const sb = load("src/data/superheroBuilder.ts");

// 1. Data bank counts & integrity
assert.equal(sb.ALIGNMENTS.length, 5, "expected 5 alignments");
assert.equal(sb.ORIGIN_CATEGORIES.length, 6, "expected 6 origin categories");
assert.equal(sb.POWER_DOMAINS.length, 7, "expected 7 power domains");
assert.equal(sb.POWER_TIERS.length, 4, "expected 4 power tiers");
assert.equal(sb.EMBLEMS.length, 10, "expected 10 emblems");
assert.ok(sb.ORIGINS.length >= 48, `expected >=48 origins, got ${sb.ORIGINS.length}`);
assert.ok(sb.POWERS.length >= 56, `expected >=56 powers, got ${sb.POWERS.length}`);
assert.ok(sb.WEAKNESSES.length >= 45, `expected >=45 weaknesses, got ${sb.WEAKNESSES.length}`);
assert.ok(sb.SUIT_PALETTES.length >= 16, `expected >=16 suit palettes, got ${sb.SUIT_PALETTES.length}`);
assert.ok(sb.NEMESES.length >= 24, `expected >=24 nemeses, got ${sb.NEMESES.length}`);

assert.equal(new Set(sb.ORIGINS.map((o) => o.id)).size, sb.ORIGINS.length, "unique origin IDs");
assert.equal(new Set(sb.POWERS.map((p) => p.id)).size, sb.POWERS.length, "unique power IDs");
assert.equal(new Set(sb.WEAKNESSES.map((w) => w.id)).size, sb.WEAKNESSES.length, "unique weakness IDs");
assert.equal(new Set(sb.SUIT_PALETTES.map((p) => p.id)).size, sb.SUIT_PALETTES.length, "unique palette IDs");

const HEX_RE = /^#[0-9a-fA-F]{6}$/;
for (const p of sb.SUIT_PALETTES) {
  for (const c of [p.primary, p.secondary, p.accent, p.glow]) {
    assert.match(c, HEX_RE, `${p.id}: invalid hex ${c}`);
  }
}

// Zero YMYL & zero trademarked character names in original bank
const FORBIDDEN_BANK = /\b(spider-man|iron man|thor|hulk|batman|superman|wolverine|deadpool|avengers|x-men|crypto|bitcoin|mortgage|diagnosis|prescrip|popunder)\b/i;
for (const text of [
  ...sb.ORIGINS.map((o) => `${o.label} ${o.summary}`),
  ...sb.POWERS.map((p) => `${p.name} ${p.description} ${p.signatureMove}`),
  ...sb.WEAKNESSES.map((w) => `${w.title} ${w.detail}`),
  ...sb.NEMESES.map((n) => `${n.name} ${n.hook} ${n.catchphrase}`),
]) {
  assert.ok(!FORBIDDEN_BANK.test(text), `Forbidden term found in bank: ${text}`);
}
console.log(`PASS bank (${sb.POWERS.length} powers, ${sb.WEAKNESSES.length} weaknesses, ${sb.ORIGINS.length} origins, ${sb.SUIT_PALETTES.length} palettes)`);

// 2. Presets, per-field locking, and single-field rerolling
for (const preset of sb.BUILDER_PRESETS) {
  const hero = sb.generateSuperhero({ preset: preset.id, rng: sb.createSeededRng(2273) });
  assert.ok(hero.codename.length >= 3, `${preset.id}: missing codename`);
  if (preset.alignment) assert.equal(hero.alignment, preset.alignment, `${preset.id}: alignment mismatch`);
  if (preset.originCategory) assert.equal(hero.originCategory, preset.originCategory, `${preset.id}: originCategory mismatch`);
  if (preset.powerDomain) assert.equal(hero.powerDomain, preset.powerDomain, `${preset.id}: powerDomain mismatch`);
  if (preset.powerTier) assert.equal(hero.powerTier, preset.powerTier, `${preset.id}: powerTier mismatch`);
  const ovr = sb.overallPowerRating(hero.stats);
  assert.ok(ovr >= 35 && ovr <= 99, `${preset.id}: OVR out of range (${ovr})`);
}

const baseHero = sb.INITIAL_HERO;
const lockedAll = {
  identity: true,
  alignment: true,
  origin: true,
  power: true,
  weakness: true,
  suit: true,
  nemesis: true,
};
const unchanged = sb.generateSuperhero({ current: baseHero, locks: lockedAll, rng: sb.createSeededRng(999) });
assert.deepEqual(unchanged, baseHero, "Locking all 7 fields must keep build identical");

// Lock power & suit, reroll everything else
const partial = sb.generateSuperhero({
  current: baseHero,
  locks: { power: true, suit: true },
  rng: sb.createSeededRng(777),
});
assert.equal(partial.powerName, baseHero.powerName, "locked power must stay");
assert.equal(partial.suitPrimary, baseHero.suitPrimary, "locked suit must stay");
assert.equal(partial.emblem, baseHero.emblem, "locked emblem must stay");
assert.notEqual(partial.weaknessTitle, baseHero.weaknessTitle, "unlocked weakness should reroll");

// Single-field reroll
const rerolledWeakness = sb.rerollSingleField(baseHero, "weakness", sb.createSeededRng(555));
assert.notEqual(rerolledWeakness.weaknessTitle, baseHero.weaknessTitle, "single-field reroll changes weakness");
assert.equal(rerolledWeakness.codename, baseHero.codename, "single-field reroll preserves codename");
assert.equal(rerolledWeakness.powerName, baseHero.powerName, "single-field reroll preserves power");
assert.equal(rerolledWeakness.suitPrimary, baseHero.suitPrimary, "single-field reroll preserves suit");
console.log("PASS presets, full/partial locks & single-field reroll");

// 3. Share link round-trip & copy text attribution
const code = sb.encodeSuperheroShare(baseHero, "collector-foil");
assert.match(code, /^[A-Za-z0-9_-]+$/, "share code must be URL-safe base64url");
const decoded = sb.decodeSuperheroShare(code);
assert.ok(decoded, "decoded share payload should be valid");
assert.equal(decoded.theme, "collector-foil");
assert.equal(decoded.hero.codename, baseHero.codename);
assert.equal(decoded.hero.powerName, baseHero.powerName);
assert.equal(decoded.hero.weaknessTitle, baseHero.weaknessTitle);
assert.equal(decoded.hero.suitPrimary, baseHero.suitPrimary);
assert.equal(decoded.hero.emblem, baseHero.emblem);
assert.equal(sb.decodeSuperheroShare("!!!invalid!!!"), null, "corrupt share returns null");
assert.equal(sb.decodeSuperheroShare("a".repeat(5000)), null, "oversized share returns null");

const copyText = sb.formatSuperheroCopyText(baseHero);
assert.ok(copyText.includes(baseHero.codename.toUpperCase()), "copy text includes codename");
assert.ok(copyText.includes("https://randomtopics.app/superhero-character-builder"), "copy text includes URL");
console.log("PASS share link round-trip & copy formatter");

// 4. Page SEO, anti-cannibalization, Mediavine, Canvas PNG & bidirectional SSR links
const pageSrc = read("src/app/superhero-character-builder/page.tsx");
const titleMatch = pageSrc.match(/const TITLE = "([^"]+)";/);
assert.ok(titleMatch, "missing const TITLE");
const title = titleMatch[1];
assert.ok(title.length <= 60, `TITLE too long (${title.length} > 60): ${title}`);
assert.ok(!title.toLowerCase().includes("random marvel character"), `TITLE must NEVER contain "random marvel character": ${title}`);

const descMatch = pageSrc.match(/const DESCRIPTION =\s*\n?\s*"([^"]+)";/);
assert.ok(descMatch, "missing const DESCRIPTION");
const desc = descMatch[1];
assert.ok(desc.length >= 135 && desc.length <= 155, `DESCRIPTION length ${desc.length} not in 135-155`);

const headingMatch = pageSrc.match(/heading=\{\[([^\]]+)\]\}/);
assert.ok(headingMatch, "missing H1 heading prop");
assert.ok(!headingMatch[1].toLowerCase().includes("random marvel character"), `H1 must NEVER contain "random marvel character": ${headingMatch[1]}`);

assert.ok(pageSrc.includes('schemaType="SoftwareApplication"'), "must emit SoftwareApplication JSON-LD");
assert.ok(pageSrc.includes("faq={FAQ}"), "must emit FAQPage JSON-LD");
assert.ok(!pageSrc.includes("AggregateRating"), "must not emit AggregateRating");
assert.ok(!pageSrc.includes("next/link"), "cross-tool links should use native <a href>");
assert.ok(pageSrc.includes('href: "/random-marvel-character-generator"'), "must link to /random-marvel-character-generator");

const compSrc = read("src/components/generators/SuperheroCharacterBuilder.tsx");
assert.ok(compSrc.includes('toDataURL("image/png")'), "must export local Canvas PNG");
assert.ok(compSrc.includes("randomtopics.app/superhero-character-builder"), "Canvas PNG card must carry site watermark");
assert.ok(compSrc.includes('track("generate_success"'), "must track generate_success");
assert.ok(compSrc.includes('track("copy_result"'), "must track copy_result");
assert.ok(compSrc.includes("localStorage"), "must persist local saved roster");

// Registries, sitemap, i18n, ads, llms.txt & reciprocal SSR links
const sitemap = load("src/app/sitemap.ts").default();
const sitemapPaths = new Set(sitemap.map((e) => new URL(e.url).pathname));
assert.ok(sitemapPaths.has("/superhero-character-builder"), "sitemap missing /superhero-character-builder");
assert.ok(load("src/i18n/config.ts").EN_ONLY_PATHS.has("/superhero-character-builder"), "i18n EN_ONLY missing /superhero-character-builder");
const adPublicPaths = new Set(JSON.parse(read("src/data/adPublicPaths.json")));
assert.ok(adPublicPaths.has("/superhero-character-builder"), "adPublicPaths.json missing /superhero-character-builder");
assert.ok(read("public/llms.txt").includes("https://randomtopics.app/superhero-character-builder"), "llms.txt missing /superhero-character-builder");
assert.ok(read("src/app/page.tsx").includes('"/superhero-character-builder"'), "homepage missing SSR link");

// Bidirectional SSR link from /random-marvel-character-generator via uncooled TryOneMoreBar
const { TRY_ONE_MORE } = load("src/data/tryOneMore.ts");
assert.ok(
  TRY_ONE_MORE["/random-marvel-character-generator"].some((p) => p.href === "/superhero-character-builder"),
  "/random-marvel-character-generator TryOneMoreBar must link to /superhero-character-builder",
);
assert.ok(read("src/app/superhero-name-generator/page.tsx").includes('"/superhero-character-builder"'), "/superhero-name-generator missing reciprocal link");
assert.ok(read("src/app/random-character-generator/page.tsx").includes('"/superhero-character-builder"'), "/random-character-generator missing reciprocal link");
assert.ok(read("src/app/dnd-character-generator/page.tsx").includes('"/superhero-character-builder"'), "/dnd-character-generator missing reciprocal link");

// Mediavine tag & ads.txt guardrail
const layoutSrc = read("src/app/layout.tsx");
assert.ok(layoutSrc.includes("//scripts.mediavine.com/tags/51520d4c-eae4-4841-abd8-a6bdbba1f11d.js"), "Mediavine tag must stay intact");
assert.ok(!existsSync(resolve(root, "public/ads.txt")), "public/ads.txt must stay absent");

console.log(`PASS /superhero-character-builder (title=${title.length}c, desc=${desc.length}c, 0 cannibalization, Canvas PNG, bidirectional SSR links, Mediavine intact)`);
