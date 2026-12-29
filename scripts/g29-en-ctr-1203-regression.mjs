// 2026-12-03 G-29 EN Tier-1 CTR metadata regression:
// 4 zero-overlap high-impression English pages tightened to
// title 50–58 chars (absolute, no template suffix) and description 135–152 chars:
//   - /strikethrough-text-generator
//   - /5-minute-speech-topics
//   - /scenario-generator
//   - /categories/philosophy
import { titleLength } from './lib/long-title-exceptions.mjs';
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { load } from "./lib/load-typescript.mjs";

const read = (p) => readFileSync(p, "utf8");
const sitemap = read("src/app/sitemap.ts");

const { FIVE_MINUTE_SPEECH_CONFIG, FIVE_MINUTE_SPEECH_TOPICS } = load("src/data/premiumFiveMinuteSpeech.ts");
const { SCENARIOS } = load("src/lib/generators/scenarios.ts");
const { topics } = load("src/data/topics.ts");

assert.equal(FIVE_MINUTE_SPEECH_TOPICS.length, 80, `5-minute-speech-topics items=${FIVE_MINUTE_SPEECH_TOPICS.length} must match 80`);
const scenarioCount = SCENARIOS.length;
assert.equal(scenarioCount, 240, `scenario-generator items=${scenarioCount} must match 240`);
const philCount = topics.filter((t) => t.category === "philosophy").length;
assert.equal(philCount, 32, `categories/philosophy items=${philCount} must match 32`);

const strikePageSrc = read("src/app/strikethrough-text-generator/page.tsx");
assert.match(strikePageSrc, /title:\s*\{\s*absolute:\s*P\.title\s*\}/, "/strikethrough-text-generator: must use title.absolute");
const textToolSrc = read("src/data/textToolPages.tsx");
const strikeBlock = textToolSrc.slice(textToolSrc.indexOf("strike: {"), textToolSrc.indexOf("script: {"));
const strikeTitle = strikeBlock.match(/title:\s*"([^"]+)"/)?.[1];
const strikeDesc = strikeBlock.match(/description:\s*\n?\s*"([^"]+)"/)?.[1];
assert.ok(strikeTitle && strikeDesc, "/strikethrough-text-generator: missing title/description in textToolPages.tsx");

const speechPageSrc = read("src/app/5-minute-speech-topics/page.tsx");
assert.match(speechPageSrc, /title:\s*\{\s*absolute:\s*config\.metaTitle\s*\}/, "/5-minute-speech-topics: must use title.absolute");

const scenarioPageSrc = read("src/app/scenario-generator/page.tsx");
assert.match(scenarioPageSrc, /title:\s*\{\s*absolute:\s*TITLE\s*\}/, "/scenario-generator: must use title.absolute");
const scenarioTitleRaw = scenarioPageSrc.match(/const TITLE = `([^`]+)`;/)?.[1];
const scenarioDescRaw = scenarioPageSrc.match(/const DESCRIPTION = `([^`]+)`;/)?.[1];
assert.ok(scenarioTitleRaw && scenarioDescRaw, "/scenario-generator: missing TITLE/DESCRIPTION template");
const scenarioTitle = scenarioTitleRaw.replace("${N}", String(scenarioCount));
const scenarioDesc = scenarioDescRaw.replace("${N}", String(scenarioCount));

const categoryPageSrc = read("src/app/categories/[category]/page.tsx");
const philBlockMatch = categoryPageSrc.match(/if\s*\(category === "philosophy"\)\s*\{[\s\S]*?return\s*\{([\s\S]*?)\};\s*\}/);
assert.ok(philBlockMatch, "/categories/philosophy: missing philosophy override in generateMetadata");
const philTitleRaw = philBlockMatch[1].match(/title:\s*\{\s*absolute:\s*`([^`]+)`\s*\}/)?.[1];
const philDescRaw = philBlockMatch[1].match(/description:\s*`([^`]+)`/)?.[1];
assert.ok(philTitleRaw && philDescRaw, "/categories/philosophy: missing title.absolute/description template");
const philTitle = philTitleRaw.replace("${count}", String(philCount));
const philDesc = philDescRaw.replace("${count}", String(philCount));

const pages = [
  {
    path: "/strikethrough-text-generator",
    title: strikeTitle,
    description: strikeDesc,
    expectedTitle: "Strikethrough Text Generator: 12 Cross-Out Styles (Free)",
    expectedDesc:
      "Free strikethrough text generator with 12 cross-out, slash, underline & overline styles. Copy and paste into Instagram, X, Discord or LinkedIn.",
    sitemapToken: "strikethrough-text-generator",
  },
  {
    path: "/5-minute-speech-topics",
    title: FIVE_MINUTE_SPEECH_CONFIG.metaTitle,
    description: FIVE_MINUTE_SPEECH_CONFIG.metaDescription,
    expectedTitle: "5 Minute Speech Topics: 80 Ideas & Built-In Timer (Free)",
    expectedDesc:
      "80 free 5-minute speech topics for students, college & work. Filter by informative, persuasive or story, grab a timed outline & practice now.",
    sitemapToken: "5-minute-speech-topics",
  },
  {
    path: "/scenario-generator",
    title: scenarioTitle,
    description: scenarioDesc,
    expectedTitle: `Random Scenario Generator: ${scenarioCount} Writing, RP & Team Ideas, Free, No Sign-Up`,
    expectedDesc: `Free random scenario generator: roll ${scenarioCount} writing, RP, OC & team-building prompts in 1 click. Filter genre, tone & group size, add twists—no login.`,
    sitemapToken: "scenario-generator",
  },
  {
    path: "/categories/philosophy",
    title: philTitle,
    description: philDesc,
    expectedTitle: `Philosophy Topics: ${philCount} Deep Questions & Prompts (Free)`,
    expectedDesc: `Explore ${philCount} curated philosophy topics on ethics, free will, consciousness & meaning of life. Spin a random prompt with talking points for free.`,
    sitemapToken: "CATEGORIES",
  },
];

const seenTitles = new Set();

for (const p of pages) {
  assert.equal(p.title, p.expectedTitle, `${p.path}: title mismatch`);
  assert.equal(p.description, p.expectedDesc, `${p.path}: description mismatch`);
  assert.ok(!p.title.includes("| RandomTopics"), `${p.path}: title must not contain "| RandomTopics"`);
  assert.ok(titleLength(p.title) >= 50 && titleLength(p.title) <= 58, `${p.path}: title ${titleLength(p.title)} not in 50–58: ${p.title}`);
  assert.ok(p.description.length >= 135 && p.description.length <= 152, `${p.path}: desc ${p.description.length} not in 135–152: ${p.description}`);

  const key = p.title.toLowerCase();
  assert.ok(!seenTitles.has(key), `${p.path}: duplicate title "${p.title}"`);
  seenTitles.add(key);

  assert.ok(sitemap.includes(p.sitemapToken), `${p.path}: missing ${p.sitemapToken} in src/app/sitemap.ts`);
  console.log(`PASS ${p.path}: title=${p.title.length}/58 desc=${p.description.length}/152`);
}

console.log("PASS G-29 EN CTR metadata regression (4 Tier-1 pages: title 50-58, desc 135-152 verified)");
