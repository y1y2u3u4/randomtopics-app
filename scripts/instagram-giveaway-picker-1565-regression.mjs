// Regression test for Item #1565: /instagram-giveaway-picker
// Verifies:
// - 100 sample Instagram comments (unique handles + intentional duplicates + #hashtags)
// - Comment/@handle parser (single-line @handle, @handle: comment, plain names, comma-separated, IG UI chrome stripping, multi-line comment blocks)
// - Remove Duplicates (case-insensitive per @handle) + Keyword/#hashtag filter + Host @handle exclusion
// - Unbiased winner draw (1–10 winners + 0–5 backups, zero overlap between winners & backups)
// - Winner Certificate text formatting (Draw ID, timestamp, entrant counts, winners & backups)
// - Meta limits (Title <= 60, Description <= 155), PR #410 Mediavine 3-piece, PR #419 CLS 0.0000 guardrail, PR #431 ATF CTA order-1
// - Full site registration (sitemap.ts, EN_ONLY_PATHS, adPublicPaths.json, public/llms.txt, RANDOM_GENERATORS, RELATED_TOOLS, NEXT_GENERATORS)
// - Bidirectional native <a href> interlinks with /, /wheel-of-names, /random-name-picker, /instagram-font-generator
// - 0 AI calls, 0 IG API/login wall, 0 Popunder/Adsterra, 0 off-topic finance/tax terms
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { load } from "./lib/load-typescript.mjs";

const root = resolve(import.meta.dirname, "..");
const read = (p) => readFileSync(resolve(root, p), "utf8");

function makeSeededRng(seed = 1565) {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

// ── 1. Pure Engine, Sample Data, Parsing, Filtering & Draw Invariants ────────
const ig = load("src/lib/generators/instagramGiveaway.ts");

assert.equal(
  ig.SAMPLE_GIVEAWAY_LINES.length,
  100,
  `Expected exactly 100 sample entries, got ${ig.SAMPLE_GIVEAWAY_LINES.length}`,
);

const sampleDedup = ig.prepareGiveawayPool(ig.SAMPLE_GIVEAWAY_TEXT, {
  removeDuplicates: true,
  keywordFilter: "",
});
assert.equal(sampleDedup.totalParsed, 100, "All 100 sample lines must parse cleanly");
assert.equal(sampleDedup.uniqueHandleCount, 86, "Expected 86 unique handles in 100 sample comments");
assert.equal(sampleDedup.duplicatesRemoved, 14, "Expected 14 duplicate comments removed");
assert.equal(sampleDedup.eligible.length, 86, "Eligible deduplicated pool should be 86");

const sampleWithDupes = ig.prepareGiveawayPool(ig.SAMPLE_GIVEAWAY_TEXT, {
  removeDuplicates: false,
  keywordFilter: "",
});
assert.equal(sampleWithDupes.eligible.length, 100, "Allowing duplicates must keep all 100 entries");
assert.equal(sampleWithDupes.duplicatesRemoved, 0);

// Keyword / #hashtag filter
const holidayFiltered = ig.prepareGiveawayPool(ig.SAMPLE_GIVEAWAY_TEXT, {
  removeDuplicates: true,
  keywordFilter: "#holiday2026",
});
assert.ok(holidayFiltered.eligible.length > 10 && holidayFiltered.eligible.length < 86, "Expected subset matching #holiday2026");
assert.ok(
  holidayFiltered.eligible.every((e) => e.comment.toLowerCase().includes("#holiday2026")),
  "Every filtered entry must match #holiday2026",
);

// Parser edge cases: IG UI noise, multi-line comment blocks, comma-separated handles, case-insensitive dedupe
const messyPaste = [
  "1. @Alice.Creates: Love this! #giveaway",
  "Reply",
  "2h",
  "12 likes",
  "alice.creates",
  "Second comment from Alice without hashtag",
  "bob_photo",
  "Count me in for this prize bundle! #giveaway",
  "Liked by author",
  "See translation",
  "@charlie.dev, @dana_design, @evan.art",
  "View replies (3)",
  "@host_shop: Good luck everyone! #giveaway",
].join("\n");

const parsedMessy = ig.parseInstagramEntries(messyPaste);
assert.ok(parsedMessy.some((e) => e.normalizedHandle === "alice.creates"), "Must parse @Alice.Creates");
assert.ok(parsedMessy.some((e) => e.normalizedHandle === "bob_photo" && e.comment.includes("#giveaway")), "Must pair multi-line IG comment block");
assert.ok(parsedMessy.some((e) => e.normalizedHandle === "charlie.dev"), "Must split comma-separated @handles");
assert.ok(parsedMessy.some((e) => e.normalizedHandle === "dana_design"), "Must split comma-separated @handles");
assert.ok(!parsedMessy.some((e) => /^(reply|2h|12 likes|see translation|liked by author)$/i.test(e.normalizedHandle)), "Must strip IG UI chrome");

const filteredMessy = ig.prepareGiveawayPool(messyPaste, {
  removeDuplicates: true,
  keywordFilter: "#giveaway",
  excludeHandles: "@host_shop",
});
assert.equal(filteredMessy.excludedCount, 1, "Host handle must be excluded");
assert.deepEqual(
  filteredMessy.eligible.map((e) => e.normalizedHandle).sort(),
  ["alice.creates", "bob_photo"],
  "Filter-before-dedupe + host exclusion should leave Alice and Bob",
);

// Draw 1–10 winners + 0–5 backups with zero overlap
{
  const rng = makeSeededRng(1565);
  const draw = ig.drawGiveawayWinners(sampleDedup.eligible, 10, 5, {
    title: "Holiday Creator Giveaway",
    totalParsed: sampleDedup.totalParsed,
    duplicatesRemoved: sampleDedup.duplicatesRemoved,
    keywordFilter: "#giveaway",
    removeDuplicates: true,
    now: new Date("2026-12-15T05:00:00Z"),
    rng,
  });
  assert.equal(draw.winners.length, 10, "Must support up to 10 winners");
  assert.equal(draw.backups.length, 5, "Must support up to 5 backup winners");
  assert.match(draw.drawId, /^IG-20261215-[A-Z2-9]{4}$/, `Unexpected Draw ID: ${draw.drawId}`);

  const allHandles = [...draw.winners, ...draw.backups].map((x) => x.normalizedHandle);
  assert.equal(new Set(allHandles).size, 15, "Winners and backup winners must never overlap");

  const certText = ig.formatCertificateText(draw);
  assert.ok(certText.includes("HOLIDAY CREATOR GIVEAWAY"), "Certificate text must include title");
  assert.ok(certText.includes(draw.drawId), "Certificate text must include Draw ID");
  assert.ok(certText.includes("100 total"), "Certificate text must include total parsed count");
  assert.ok(certText.includes("86 eligible"), "Certificate text must include eligible count");
  assert.ok(certText.includes("BACKUP WINNERS (5)"), "Certificate text must include backup winners");
  assert.ok(certText.includes(draw.winners[0].handle), "Certificate text must include winner handle");
  assert.ok(certText.includes(draw.backups[0].handle), "Certificate text must include backup handle");
}

// ── 2. Route, Meta Limits, Mediavine PR #410, CLS PR #419 & ATF CTA PR #431 ──
const PATH = "/instagram-giveaway-picker";
const PAGE_FILE = "src/app/instagram-giveaway-picker/page.tsx";
const COMP_FILE = "src/components/generators/InstagramGiveawayPicker.tsx";

assert.ok(existsSync(resolve(root, PAGE_FILE)), `Missing ${PAGE_FILE}`);
assert.ok(existsSync(resolve(root, COMP_FILE)), `Missing ${COMP_FILE}`);

const pageSrc = read(PAGE_FILE);
const compSrc = read(COMP_FILE);
const shellSrc = read("src/components/generators/GeneratorPageShell.tsx");

const titleMatch = pageSrc.match(/const TITLE\s*=\s*"([^"]+)"/);
assert.ok(titleMatch, "Missing const TITLE");
assert.ok(titleMatch[1].length <= 60, `TITLE too long (${titleMatch[1].length} > 60): ${titleMatch[1]}`);

const descMatch = pageSrc.match(/const DESCRIPTION\s*=\s*\n?\s*"([^"]+)"/);
assert.ok(descMatch, "Missing const DESCRIPTION");
assert.ok(descMatch[1].length <= 155, `DESCRIPTION too long (${descMatch[1].length} > 155): ${descMatch[1]}`);

assert.ok(pageSrc.includes("<GeneratorPageShell"), "Page must use GeneratorPageShell");
assert.ok(pageSrc.includes("compactHeroOnMobile"), "Page must enable compactHeroOnMobile for 390px ATF CTA");
assert.ok(pageSrc.includes("inShort="), "Page must include GEO inShort answer");
assert.ok(pageSrc.includes("faq={FAQ}"), "Page must wire FAQ");
assert.ok(!pageSrc.includes("next/link"), "Cross-tool links on page must use native <a href>, not next/link");
assert.ok(!pageSrc.includes("</script>"), "Page must not contain raw </script>");

// PR #431 ATF Primary CTA guardrail
assert.ok(compSrc.includes('className="order-1'), "Primary CTA bar must render order-1 above filters & textarea");
assert.ok(
  compSrc.indexOf("btn-generate") < compSrc.indexOf("ig-giveaway-entries"),
  "Primary Pick Winners CTA must precede entries textarea in markup",
);
assert.ok(compSrc.includes('track("generate_success"'), "Component must emit generate_success");
assert.ok(compSrc.includes('track("copy_result"'), "Component must emit copy_result");
assert.ok(compSrc.includes("data-winner-certificate"), "Component must render Winner Certificate card");
assert.ok(compSrc.includes("localStorage"), "Component must persist local state/history");

// PR #410 & PR #419 guardrails intact
assert.ok(shellSrc.includes("xl:max-w-[calc(100%-332px)]"), "GeneratorPageShell must preserve PR #419 300px sidebar reservation");
assert.match(shellSrc, /<article\b[^>]*mv-article-body/, "GeneratorPageShell must wrap guide/FAQ in <article ... mv-article-body>");

const BANNED_PATTERNS =
  /adsterra|popunder|highperformanceformat|effectivegatecpm|profitableratecpm|window\.open|openrouter|openai\.com|anthropic|graph\.instagram\.com|mortgage|401\(k\)|capital gains|tax bracket|refinance/i;
assert.doesNotMatch(pageSrc, BANNED_PATTERNS, `${PAGE_FILE}: forbidden ad/AI/IG-API/finance pattern`);
assert.doesNotMatch(compSrc, BANNED_PATTERNS, `${COMP_FILE}: forbidden ad/AI/IG-API/finance pattern`);

const { getPageSemanticInfo } = load("src/lib/semanticClasses.ts");
const semantic = getPageSemanticInfo(PATH);
assert.ok(semantic.mainClasses.includes("mv-content"), "Missing mv-content semantic class");
assert.ok(semantic.bodyClasses.includes("instagram-giveaway-picker"), "Missing slug body class");

const ToolSidebar = load("src/components/ToolSidebar.tsx").default;
const sidebarHtml = renderToStaticMarkup(React.createElement(ToolSidebar, { path: PATH, locale: "en" }));
assert.match(sidebarHtml, /^<aside\b/, "ToolSidebar must render semantic <aside>");
assert.ok(sidebarHtml.includes("xl:w-[300px]"), "ToolSidebar must reserve 300px desktop width");
assert.ok(!sidebarHtml.includes(`href="${PATH}"`), "ToolSidebar must not link to itself");

// ── 3. Full Site Registration & Bidirectional Native <a href> Links ──────────
const { NEXT_GENERATORS } = load("src/data/nextGenerator.ts");
const { RANDOM_GENERATORS } = load("src/data/generators/registry.ts");
const { RELATED_TOOLS } = load("src/data/relatedTools.ts");
const { EN_ONLY_PATHS } = load("src/i18n/config.ts");
const sitemap = load("src/app/sitemap.ts").default();
const sitemapPaths = new Set(sitemap.map((e) => new URL(e.url).pathname.replace(/\/$/, "") || "/"));
const adPublicPaths = new Set(JSON.parse(read("src/data/adPublicPaths.json")));
const llmsTxt = read("public/llms.txt");

assert.deepEqual(
  NEXT_GENERATORS[PATH]?.map((c) => c.href),
  ["/wheel-of-names", "/random-name-picker", "/instagram-font-generator"],
  "NextGenerator targets mismatch",
);
assert.ok(sitemapPaths.has(PATH), "Missing from sitemap.ts");
assert.ok(EN_ONLY_PATHS.has(PATH), "Missing from EN_ONLY_PATHS");
assert.ok(adPublicPaths.has(PATH), "Missing from adPublicPaths.json");
assert.ok(llmsTxt.includes(`https://randomtopics.app${PATH}`), "Missing from public/llms.txt");
assert.ok(
  RANDOM_GENERATORS.some((g) => g.href === PATH && !g.crossLinkOnly),
  "Must be listed in RANDOM_GENERATORS (visible on homepage RandomGeneratorsGroup)",
);
assert.ok(
  RELATED_TOOLS.some((t) => t.href === PATH),
  "Must be listed in RELATED_TOOLS",
);

// Outbound native <a href> from /instagram-giveaway-picker to /, /wheel-of-names, /random-name-picker, /instagram-font-generator
for (const target of ["/", "/wheel-of-names", "/random-name-picker", "/instagram-font-generator"]) {
  assert.ok(
    pageSrc.includes(`href="${target}"`),
    `${PAGE_FILE}: missing native <a href="${target}"> outbound link`,
  );
}

// Inbound native <a href="/instagram-giveaway-picker"> from /, /wheel-of-names, /random-name-picker, /instagram-font-generator
for (const sourceFile of [
  "src/app/page.tsx",
  "src/app/wheel-of-names/page.tsx",
  "src/app/random-name-picker/page.tsx",
  "src/app/instagram-font-generator/page.tsx",
]) {
  const src = read(sourceFile);
  assert.match(
    src,
    /<a\b[^>]*href="\/instagram-giveaway-picker"/,
    `${sourceFile}: missing native <a href="/instagram-giveaway-picker"> bidirectional link`,
  );
}

console.log(
  `PASS: Item #1565 /instagram-giveaway-picker verified (100 sample entries, 86 unique / 14 dupes, #hashtag filter, 1–10 winners + 0–5 backups, Winner Certificate, meta ${titleMatch[1].length}/${descMatch[1].length}, Mediavine PR #410 + CLS PR #419 + ATF CTA PR #431, full registration, 4x bidirectional native <a href> links, 0 AI/IG-API/Popunder/finance).`,
);
