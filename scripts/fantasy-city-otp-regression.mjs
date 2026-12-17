// Regression test for evergreen Mediavine generators:
//   - /fantasy-city-name-generator (6 kingdom styles x 3 settlement scales + 1-sentence lore hooks)
//   - /otp-prompt-generator (216 PG-13 prompts across 6 moods + live Character A/B name replacement)
// Verifies data invariants, non-repeating draws, live name substitution, meta limits (Title <= 60,
// Description <= 155), SoftwareApplication + FAQPage JSON-LD, Mediavine PR #410/#419/#431 guardrails,
// full registration (sitemap, llms.txt, adPublicPaths, EN_ONLY_PATHS, registry, relatedTools,
// NEXT_GENERATORS, homepage), bidirectional SSR links & 0 AI/Popunder.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { load } from "./lib/load-typescript.mjs";

const root = resolve(import.meta.dirname, "..");
const read = (p) => readFileSync(resolve(root, p), "utf8");

function makeSeededRng(seed = 20261217) {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

// ── 1. Fantasy City Name Generator Data & Engine ────────────────────────────
const fcity = load("src/data/fantasyCityNames.ts");
assert.deepEqual([...fcity.FANTASY_CITY_STYLES], [
  "High Fantasy",
  "Dark",
  "Elven",
  "Dwarven",
  "Coastal",
  "Desert",
]);
assert.deepEqual([...fcity.FANTASY_CITY_SCALES], ["Village", "City", "Capital"]);

const totalCityCombos = fcity.getFantasyCityPoolSize("all", "all");
assert.ok(
  totalCityCombos >= 20000,
  `Expected >= 20,000 fantasy city combinations, got ${totalCityCombos}`,
);

{
  const rng = makeSeededRng(101);
  for (const style of fcity.FANTASY_CITY_STYLES) {
    for (const scale of fcity.FANTASY_CITY_SCALES) {
      const { drawn } = fcity.generateFantasyCities(style, scale, 8, [], true, rng);
      assert.equal(drawn.length, 8);
      assert.equal(
        new Set(drawn.map((x) => x.name.toLowerCase())).size,
        8,
        `${style}/${scale}: duplicate city name within batch`,
      );
      for (const item of drawn) {
        assert.equal(item.style, style);
        assert.equal(item.scale, scale);
        assert.ok(item.name.length >= 4, `${item.name}: too short`);
        assert.ok(item.population.length >= 5, `${item.name}: missing population`);
        assert.ok(item.landmark.length >= 4, `${item.name}: missing landmark`);
        assert.ok(item.loreHook.length >= 40, `${item.name}: lore hook too short`);
      }
    }
  }

  // No-repeat across consecutive draws
  const d1 = fcity.generateFantasyCities("Elven", "Capital", 10, [], true, rng);
  const d2 = fcity.generateFantasyCities("Elven", "Capital", 10, d1.nextUsed, true, rng);
  const seen1 = new Set(d1.drawn.map((x) => x.name.toLowerCase()));
  for (const item of d2.drawn) {
    assert.ok(!seen1.has(item.name.toLowerCase()), `No-repeat draw repeated city: ${item.name}`);
  }
  const copyText = fcity.formatFantasyCitiesCopyText(d1.drawn);
  assert.ok(copyText.includes(d1.drawn[0].name), "City copy text must include name");
  assert.ok(copyText.includes(d1.drawn[0].loreHook), "City copy text must include lore hook");
}

// ── 2. OTP Prompt Generator Data & Live Name Replacement ────────────────────
const otp = load("src/data/otpPrompts.ts");
assert.deepEqual([...otp.OTP_MOODS], [
  "Fluff",
  "Angst",
  "Enemies-to-Lovers",
  "AU",
  "Humor",
  "Slow Burn",
]);
assert.ok(otp.OTP_PROMPTS.length >= 200, `Expected >= 200 OTP prompts, got ${otp.OTP_PROMPTS.length}`);
assert.equal(
  new Set(otp.OTP_PROMPTS.map((p) => p.id)).size,
  otp.OTP_PROMPTS.length,
  "OTP prompt IDs must be unique",
);
assert.equal(
  new Set(otp.OTP_PROMPTS.map((p) => p.template)).size,
  otp.OTP_PROMPTS.length,
  "OTP prompt templates must have zero duplicates",
);

for (const mood of otp.OTP_MOODS) {
  const pool = otp.filterOtpPrompts(mood);
  assert.ok(pool.length >= 30, `Mood ${mood} must have >= 30 prompts, got ${pool.length}`);
}

for (const p of otp.OTP_PROMPTS) {
  assert.ok(p.template.includes("{A}") && p.template.includes("{B}"), `${p.id}: must contain {A} and {B}`);
  assert.ok(p.trope.length >= 3, `${p.id}: missing trope label`);
  assert.ok(p.sceneSpark.length >= 12, `${p.id}: missing sceneSpark`);
  const rendered = otp.renderOtpText(p.template, "Rowan", "Sage");
  assert.ok(rendered.includes("Rowan") && rendered.includes("Sage"), `${p.id}: name replacement failed`);
  assert.ok(!rendered.includes("{A}") && !rendered.includes("{B}"), `${p.id}: leftover placeholder`);
}

// Fallback when blank names are supplied
assert.equal(otp.renderOtpText("{A} meets {B}.", "   ", ""), "Person A meets Person B.");

{
  const rng = makeSeededRng(202);
  const d1 = otp.drawOtpPrompts("Enemies-to-Lovers", 10, [], true, rng);
  assert.equal(d1.drawn.length, 10);
  assert.equal(new Set(d1.drawn.map((x) => x.id)).size, 10);
  const d2 = otp.drawOtpPrompts("Enemies-to-Lovers", 10, d1.nextUsed, true, rng);
  const seen1 = new Set(d1.drawn.map((x) => x.id));
  for (const item of d2.drawn) {
    assert.ok(!seen1.has(item.id), `No-repeat OTP draw repeated ${item.id}`);
  }
  const copyText = otp.formatOtpPromptsCopyText(d1.drawn, "Clara", "Julian");
  assert.ok(copyText.includes("Clara") && copyText.includes("Julian"), "OTP copy text must substitute custom names");
}

// ── 3. Routes, Meta, SoftwareApplication + FAQPage, Mediavine & Registration ─
const ROUTES = [
  {
    path: "/fantasy-city-name-generator",
    file: "src/app/fantasy-city-name-generator/page.tsx",
    component: "src/components/generators/FantasyCityNameGenerator.tsx",
    filterMarker: "FANTASY_CITY_STYLES.map",
    expectedNext: [
      "/city-name-generator",
      "/fantasy-world-generator",
      "/town-name-generator",
    ],
  },
  {
    path: "/otp-prompt-generator",
    file: "src/app/otp-prompt-generator/page.tsx",
    component: "src/components/generators/OtpPromptGenerator.tsx",
    filterMarker: "OTP_MOODS.map",
    expectedNext: [
      "/story-prompt-generator",
      "/ship-dynamic-template",
      "/random-character-generator",
    ],
  },
];

const BANNED_AD_OR_AI =
  /adsterra|popunder|highperformanceformat|effectivegatecpm|profitableratecpm|window\.open|openrouter|openai\.com|anthropic/i;
const { getPageSemanticInfo } = load("src/lib/semanticClasses.ts");
const { NEXT_GENERATORS } = load("src/data/nextGenerator.ts");
const { RANDOM_GENERATORS } = load("src/data/generators/registry.ts");
const { RELATED_TOOLS } = load("src/data/relatedTools.ts");
const { EN_ONLY_PATHS } = load("src/i18n/config.ts");
const ToolSidebar = load("src/components/ToolSidebar.tsx").default;
const sitemap = load("src/app/sitemap.ts").default();
const sitemapPaths = new Set(sitemap.map((e) => new URL(e.url).pathname.replace(/\/$/, "") || "/"));
const adPublicPaths = new Set(JSON.parse(read("src/data/adPublicPaths.json")));
const llmsTxt = read("public/llms.txt");
const homeSrc = read("src/app/page.tsx");
const shellSrc = read("src/components/generators/GeneratorPageShell.tsx");

// PR #419 & PR #431 shell guardrails intact
assert.ok(
  shellSrc.includes("xl:max-w-[calc(100%-332px)]"),
  "GeneratorPageShell must preserve PR #419 300px sidebar reservation",
);
assert.match(
  shellSrc,
  /<header\s+className=/,
  "GeneratorPageShell must preserve PR #431 <header> hero coupling",
);
assert.match(
  shellSrc,
  /<article\b[^>]*mv-article-body/,
  "GeneratorPageShell must wrap guide/FAQ in <article ... mv-article-body>",
);

for (const r of ROUTES) {
  assert.ok(existsSync(resolve(root, r.file)), `Missing page file: ${r.file}`);
  assert.ok(existsSync(resolve(root, r.component)), `Missing component file: ${r.component}`);
  const src = read(r.file);
  const compSrc = read(r.component);

  const titleMatch = src.match(/const TITLE\s*=\s*"([^"]+)"/);
  assert.ok(titleMatch, `${r.path}: missing const TITLE`);
  assert.ok(
    titleMatch[1].length <= 60,
    `${r.path}: TITLE too long (${titleMatch[1].length} > 60): ${titleMatch[1]}`,
  );

  const descMatch = src.match(/const DESCRIPTION\s*=\s*\n?\s*"([^"]+)"/);
  assert.ok(descMatch, `${r.path}: missing const DESCRIPTION`);
  assert.ok(
    descMatch[1].length <= 155,
    `${r.path}: DESCRIPTION too long (${descMatch[1].length} > 155): ${descMatch[1]}`,
  );

  assert.ok(src.includes("<GeneratorPageShell"), `${r.path}: must use GeneratorPageShell`);
  assert.ok(src.includes('schemaType="SoftwareApplication"'), `${r.path}: must emit SoftwareApplication JSON-LD`);
  assert.ok(src.includes("compactHeroOnMobile"), `${r.path}: must enable compactHeroOnMobile for ATF CTA`);
  assert.ok(src.includes("inShort="), `${r.path}: missing GEO inShort direct answer`);
  assert.ok(src.includes("faq={FAQ}"), `${r.path}: missing FAQPage JSON-LD wiring`);
  assert.ok(!src.includes("next/link"), `${r.path}: cross-tool links must use native <a href>, not next/link`);
  assert.ok(!src.includes("</script>"), `${r.path}: must not contain raw </script>`);

  // PR #431: primary Generate CTA (btn-generate) must appear in order-1 BEFORE filter pills
  const jsxPart = compSrc.slice(compSrc.indexOf('id="tool"'));
  assert.ok(jsxPart.includes("order-1"), `${r.component}: missing order-1 primary CTA container`);
  assert.ok(jsxPart.includes("btn-generate"), `${r.component}: missing btn-generate primary CTA`);
  assert.ok(
    jsxPart.indexOf("btn-generate") < jsxPart.indexOf(r.filterMarker),
    `${r.component}: primary Generate CTA must precede filter pills for ATF adhesion clearance`,
  );

  assert.ok(compSrc.includes('track("generate_success"'), `${r.component}: must emit generate_success`);
  assert.ok(compSrc.includes('track("copy_result"'), `${r.component}: must emit copy_result`);
  assert.ok(compSrc.includes("localStorage"), `${r.component}: must persist favorites locally`);

  assert.doesNotMatch(src, BANNED_AD_OR_AI, `${r.file}: forbidden ad/popup/AI pattern`);
  assert.doesNotMatch(compSrc, BANNED_AD_OR_AI, `${r.component}: forbidden ad/popup/AI pattern`);

  const semantic = getPageSemanticInfo(r.path);
  assert.ok(semantic.mainClasses.includes("mv-content"), `${r.path}: missing mv-content semantic class`);
  assert.ok(semantic.bodyClasses.includes(r.path.slice(1)), `${r.path}: missing slug body class`);

  // Verify 300px ToolSidebar renders native <a href> links
  const sidebarHtml = renderToStaticMarkup(React.createElement(ToolSidebar, { path: r.path, locale: "en" }));
  assert.match(sidebarHtml, /^<aside\b/, `${r.path}: ToolSidebar must render semantic <aside>`);
  assert.ok(sidebarHtml.includes("xl:w-[300px]"), `${r.path}: ToolSidebar must reserve 300px desktop width`);
  assert.ok(!sidebarHtml.includes(`href="${r.path}"`), `${r.path}: ToolSidebar must not link to itself`);

  assert.deepEqual(
    NEXT_GENERATORS[r.path]?.map((c) => c.href),
    r.expectedNext,
    `${r.path}: NextGenerator targets mismatch`,
  );

  assert.ok(sitemapPaths.has(r.path), `${r.path}: missing from sitemap.ts`);
  assert.ok(EN_ONLY_PATHS.has(r.path), `${r.path}: missing from EN_ONLY_PATHS`);
  assert.ok(adPublicPaths.has(r.path), `${r.path}: missing from adPublicPaths.json`);
  assert.ok(llmsTxt.includes(`https://randomtopics.app${r.path}`), `${r.path}: missing from public/llms.txt`);
  assert.ok(
    RANDOM_GENERATORS.some((g) => g.href === r.path && !g.crossLinkOnly),
    `${r.path}: must be listed in RANDOM_GENERATORS`,
  );
  assert.ok(
    RELATED_TOOLS.some((t) => t.href === r.path),
    `${r.path}: must be listed in RELATED_TOOLS`,
  );
  assert.ok(homeSrc.includes(`"${r.path}"`), `${r.path}: missing homepage SSR link in src/app/page.tsx`);
}

// ── 4. Bidirectional SSR Internal Links from Sibling Pages ──────────────────
for (const [file, target] of [
  ["src/app/city-name-generator/page.tsx", "/fantasy-city-name-generator"],
  ["src/app/town-name-generator/page.tsx", "/fantasy-city-name-generator"],
  ["src/app/village-name-generator/page.tsx", "/fantasy-city-name-generator"],
  ["src/app/fantasy-name-generator/page.tsx", "/fantasy-city-name-generator"],
  ["src/app/fantasy-world-generator/page.tsx", "/fantasy-city-name-generator"],
  ["src/app/planet-name-generator/page.tsx", "/fantasy-city-name-generator"],
  ["src/app/random-name-generator/page.tsx", "/fantasy-city-name-generator"],
  ["src/app/character-name-generator/page.tsx", "/fantasy-city-name-generator"],
  ["src/app/story-prompt-generator/page.tsx", "/fantasy-city-name-generator"],
  ["src/app/story-prompt-generator/page.tsx", "/otp-prompt-generator"],
  ["src/app/ship-dynamic-template/page.tsx", "/otp-prompt-generator"],
  ["src/app/ship-tier-list/page.tsx", "/otp-prompt-generator"],
  ["src/app/random-character-generator/page.tsx", "/otp-prompt-generator"],
  ["src/app/character-name-generator/page.tsx", "/otp-prompt-generator"],
  ["src/app/random-name-generator/page.tsx", "/otp-prompt-generator"],
]) {
  assert.ok(read(file).includes(target), `${file}: missing bidirectional link to ${target}`);
}

console.log(
  `PASS: /fantasy-city-name-generator (${totalCityCombos.toLocaleString("en-US")} combos across 6 styles x 3 scales) & /otp-prompt-generator (${otp.OTP_PROMPTS.length} prompts across 6 moods with live A/B substitution) verified — SoftwareApplication + FAQPage JSON-LD, Mediavine PR #410/#419/#431, full registration & bidirectional SSR links.`,
);
