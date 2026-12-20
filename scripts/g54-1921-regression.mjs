// 2026-12-20 G-54 (Item #1921) regression:
// 1) Rollback Title/Meta on /oc-name-generator (from G-01 507a82f) and
//    /aesthetic-username-generator (from G-19 6fcaaa2) toward pre-change
//    high-CTR originals while staying <=58 title / <=152 description.
// 2) Add lightweight bottom "New Year's Eve" native <a href> SSR link strip
//    on /charades/christmas and /christmas-name-generator pointing to the
//    3 New Year pages without altering their Title/Meta or ATF layout.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { load } from "./lib/load-typescript.mjs";

const read = (p) => readFileSync(p, "utf8");

// 1. /oc-name-generator rollback
const oc = load("src/lib/generators/oc.ts");
const ocCount = oc.OC_FIRST.length + oc.OC_LAST.length;
const ocSrc = read("src/app/oc-name-generator/page.tsx");
const ocTitle = ocSrc
  .match(/const TITLE =\s*`([^`]+)`;/)?.[1]
  ?.replace("${OC_FIRST.length + OC_LAST.length}", String(ocCount));
const ocDesc = ocSrc.match(/const DESCRIPTION =\s*\n?\s*"([^"]+)";/)?.[1];
assert.equal(ocTitle, `OC Name Generator — ${ocCount} Original Character Names + Quirk`);
assert.equal(
  ocDesc,
  "Free OC name generator: original character names for anime, fantasy, sci-fi, modern, gothic & cute OCs with meaning, quirk, palette & item. 10/click.",
);
assert.ok(ocTitle.length <= 58, `oc title ${ocTitle.length}/58`);
assert.ok(ocDesc.length <= 152, `oc desc ${ocDesc.length}/152`);
console.log(`PASS /oc-name-generator rollback: title=${ocTitle.length}/58 desc=${ocDesc.length}/152`);

// 2. /aesthetic-username-generator rollback
const ae = load("src/lib/generators/aestheticUsername.ts");
const aeCount = ae.AESTHETIC_HANDLES.length.toLocaleString("en-US");
const aeVibes = String(ae.AESTHETIC_VIBES.length);
const aeSrc = read("src/app/aesthetic-username-generator/page.tsx");
const aeTitle = aeSrc
  .match(/const TITLE =\s*`([^`]+)`;/)?.[1]
  ?.replace("${COUNT}", aeCount);
const aeDesc = aeSrc
  .match(/const DESCRIPTION =\s*`([^`]+)`;/)?.[1]
  ?.replace("${COUNT}", aeCount)
  ?.replace("${AESTHETIC_VIBES.length}", aeVibes);
assert.equal(aeTitle, `Aesthetic Username Generator — ${aeCount} Soft, Dark & Y2K`);
assert.equal(
  aeDesc,
  `Free aesthetic username generator: ${aeCount} handles in ${aeVibes} vibes (cottagecore, dark academia, kawaii, Y2K, grunge). Fits Instagram, TikTok & Discord.`,
);
assert.ok(aeTitle.length <= 58, `ae title ${aeTitle.length}/58`);
assert.ok(aeDesc.length <= 152, `ae desc ${aeDesc.length}/152`);
console.log(`PASS /aesthetic-username-generator rollback: title=${aeTitle.length}/58 desc=${aeDesc.length}/152`);

// 3. New Year's Eve native <a href> SSR link strips on Christmas surge pages
const nyeTargets = [
  "/new-years-resolution-generator",
  "/trivia-questions/new-year",
  "/would-you-rather/new-year",
];
for (const file of [
  "src/app/charades/christmas/page.tsx",
  "src/app/christmas-name-generator/page.tsx",
]) {
  const src = read(file);
  assert.ok(
    src.includes('aria-label="New Year\'s Eve party links"'),
    `${file}: missing New Year's Eve party links aside`,
  );
  for (const href of nyeTargets) {
    assert.ok(
      src.includes(`<a href="${href}"`),
      `${file}: missing native <a href="${href}">`,
    );
  }
  console.log(`PASS ${file}: 3 NYE native SSR <a href> links verified`);
}

console.log("PASS G-54 (Item #1921) regression");
