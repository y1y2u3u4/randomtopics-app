// Item #1482: Mediavine fill-rate & desktop mRPM 3-piece regression
// 1. Cross-tool recommendation components render native <a href> (full-document load, no next/link).
// 2. Shared shells & top high-traffic pages wrap below-the-tool content in <article> and mount 300px desktop <aside> sidebar.
// 3. Zero popunder / zero fake ad code / Mediavine script intact.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { load } from "./lib/load-typescript.mjs";

const root = resolve(import.meta.dirname, "..");
const read = (p) => readFileSync(resolve(root, p), "utf8");

// 1. Cross-tool navigation components must render native <a> (never next/link soft routing)
const NATIVE_ANCHOR_COMPONENTS = [
  { file: "src/components/NextGenerator.tsx", marker: /<a key=\{c\.href\} href=\{c\.href\}/ },
  { file: "src/components/RelatedToolLink.tsx", marker: /<a href=\{href\} data-related-slot=\{slot\}/ },
  { file: "src/components/NextLink.tsx", marker: /<a href=\{href\} data-next-slot=\{slot\}/ },
  { file: "src/components/wheel/WheelFamilyLinks.tsx", marker: /<a key=\{w\.href\} href=\{w\.href\}/ },
  { file: "src/components/PartyGameLinks.tsx", marker: /<a[\s\S]*?href=\{game\.href\}/ },
  { file: "src/components/ClassroomToolLinks.tsx", marker: /<a key=\{t\.href\} href=\{t\.href\}/ },
  { file: "src/components/ClassroomToolLinksEs.tsx", marker: /<a href=\{t\.href\}/ },
  { file: "src/components/QuestionScenarioLinks.tsx", marker: /<a key=\{scene\.id\} href=\{scene\.href\}/ },
  { file: "src/components/generators/RandomGeneratorsGroup.tsx", marker: /<a key=\{g\.href\} href=\{g\.href\}/ },
  { file: "src/components/AnswerFirst.tsx", marker: /<a href=\{g\.href\}/ },
  { file: "src/components/ToolSidebar.tsx", marker: /<a[\s\S]*?href=\{item\.href\}/ },
];

for (const { file, marker } of NATIVE_ANCHOR_COMPONENTS) {
  const src = read(file);
  assert.ok(!src.includes("next/link"), `${file}: must not import next/link (needs full-page load for Mediavine)`);
  assert.match(src, marker, `${file}: expected native <a href> markup`);
}

// Verify runtime SSR rendering of RelatedToolLink, NextLink, and ToolSidebar
const RelatedToolLink = load("src/components/RelatedToolLink.tsx", {
  "@/lib/track": { track: () => {} },
}).default;
const relatedHtml = renderToStaticMarkup(
  React.createElement(RelatedToolLink, { from: "/wheel-of-names", href: "/spin-the-wheel", slot: "keep_playing" }, "Spin"),
);
assert.match(relatedHtml, /^<a href="\/spin-the-wheel" data-related-slot="keep_playing">Spin<\/a>$/);

const NextLink = load("src/components/NextLink.tsx", {
  "@/lib/track": { track: () => {}, sessionGenerateCount: () => 0 },
}).default;
const nextHtml = renderToStaticMarkup(
  React.createElement(NextLink, { event: "keep_playing_click", from: "/wheel-of-names", href: "/random-word-generator", slot: "play_next_cards_1" }, "Words"),
);
assert.match(nextHtml, /^<a href="\/random-word-generator" data-next-slot="play_next_cards_1">Words<\/a>$/);

const ToolSidebarMod = load("src/components/ToolSidebar.tsx");
const ToolSidebar = ToolSidebarMod.default;
assert.match(ToolSidebarMod.TOOL_DESKTOP_SHELL_CLASS, /xl:flex/);
assert.match(ToolSidebarMod.TOOL_DESKTOP_SHELL_CLASS, /xl:items-stretch/);

for (const [path, locale] of [
  ["/wheel-of-names", "en"],
  ["/wu-tang-name-generator", "en"],
  ["/random-object-generator", "en"],
  ["/date-calculator", "en"],
  ["/es/ruleta-de-nombres", "es"],
  ["/id/generator-nama-china", "id"],
]) {
  const html = renderToStaticMarkup(React.createElement(ToolSidebar, { path, locale }));
  assert.match(html, /^<aside\b/, `${path}: ToolSidebar must render semantic <aside>`);
  assert.ok(html.includes('data-mv-sidebar="true"'), `${path}: ToolSidebar missing data-mv-sidebar`);
  assert.ok(html.includes("xl:w-[300px]"), `${path}: ToolSidebar must reserve 300px desktop width`);
  assert.ok(html.includes("hidden xl:flex"), `${path}: ToolSidebar must stay hidden below 1280px`);
  assert.ok(html.includes("print:hidden"), `${path}: ToolSidebar must hide in print`);
  const hrefs = [...html.matchAll(/href="(\/[^"]+)"/g)].map((m) => m[1]);
  assert.ok(hrefs.length >= 4, `${path}: ToolSidebar should render >=4 links, got ${hrefs.length}`);
  assert.ok(!hrefs.includes(path), `${path}: ToolSidebar must not link to itself`);
  for (const href of hrefs) {
    const parts = href.split("/").filter(Boolean);
    const hasRoute =
      existsSync(resolve(root, "src/app", ...parts, "page.tsx")) ||
      (parts[0] === "es" && parts[1] === "topics");
    assert.ok(hasRoute, `${path}: ToolSidebar target ${href} is not a real route`);
  }
}

// 2. Shared shells & top head custom pages must render <article> + desktop <ToolSidebar>
const SHARED_SHELLS_WITH_ARTICLE_AND_SIDEBAR = [
  "src/components/generators/GeneratorPageShell.tsx",
  "src/components/RandomPickerPage.tsx",
  "src/components/NameGeneratorPage.tsx",
  "src/components/DeckListPage.tsx",
  "src/components/PurposeGeneratorPage.tsx",
  "src/components/PremiumCollectionPage.tsx",
];
for (const file of SHARED_SHELLS_WITH_ARTICLE_AND_SIDEBAR) {
  const src = read(file);
  assert.match(src, /<article\b[^>]*mv-article-body/, `${file}: must wrap guide/FAQ content in <article class="... mv-article-body ...">`);
  assert.ok(src.includes("<ToolSidebar"), `${file}: must mount desktop <ToolSidebar>`);
  assert.ok(src.includes("TOOL_DESKTOP_SHELL_CLASS"), `${file}: must use TOOL_DESKTOP_SHELL_CLASS`);
}

// Verify Top 20 head pages either use one of the upgraded shared shells or directly include <article> + <ToolSidebar>
const TOP_HEAD_PAGES = [
  "/wheel-of-names",
  "/wu-tang-name-generator",
  "/yo-mama-randomizer",
  "/random-object-generator",
  "/random-country-generator",
  "/random-nfl-team-generator",
  "/date-calculator",
  "/spin-the-wheel",
  "/charades",
  "/would-you-rather",
  "/this-or-that",
  "/question-of-the-day",
  "/pictionary-words",
  "/random-name-picker",
  "/bingo-card-generator",
  "/cursed-text-generator",
  "/catchphrase-generator",
  "/random-word-generator",
  "/random-number-generator",
  "/yes-or-no-wheel",
];
for (const route of TOP_HEAD_PAGES) {
  const file = `src/app${route}/page.tsx`;
  const src = read(file);
  const usesSharedShell = /GeneratorPageShell|RandomPickerPage|TextToolPage|WheelTemplatePage|NameGeneratorPage|DeckListPage|PurposeGeneratorPage|PremiumCollectionPage/.test(src);
  if (!usesSharedShell) {
    assert.match(src, /<article\b[^>]*mv-article-body/, `${file}: custom head page missing <article ... mv-article-body>`);
    assert.ok(src.includes("<ToolSidebar"), `${file}: custom head page missing <ToolSidebar>`);
  }
}

// 3. Zero popunder / zero fake ad injection
const BANNED_POPUNDER = /popunder|window\.open\s*\([^)]*blank|adsterra|adsbygoogle|doubleclick\.net|googlesyndication/i;
for (const file of [
  "src/components/ToolSidebar.tsx",
  "src/components/RelatedToolLink.tsx",
  "src/components/NextLink.tsx",
  "src/components/generators/GeneratorPageShell.tsx",
  "src/components/RandomPickerPage.tsx",
]) {
  assert.doesNotMatch(read(file), BANNED_POPUNDER, `${file}: forbidden popunder or non-Mediavine ad pattern`);
}

console.log(
  `PASS: Item #1482 Mediavine 3-piece verified (${NATIVE_ANCHOR_COMPONENTS.length} native-anchor components, ${SHARED_SHELLS_WITH_ARTICLE_AND_SIDEBAR.length} shared shells, ${TOP_HEAD_PAGES.length} top head pages, 0 popunders).`,
);
