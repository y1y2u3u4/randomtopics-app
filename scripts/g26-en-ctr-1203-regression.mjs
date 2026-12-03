// 2026-12-03 G-26 EN Tier-1 CTR metadata regression:
// 4 zero-overlap high-impression English pages tightened to
// title 50–58 chars (absolute, no template suffix) and description <=152 chars:
//   - /topics/presentation-ideas-for-school
//   - /glitch-text-generator
//   - /debate/high-school
//   - /topics/speech-topics-for-college-students
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { load } from "./lib/load-typescript.mjs";

const read = (p) => readFileSync(p, "utf8");
const sitemap = read("src/app/sitemap.ts");

const { SEO_ARTICLES } = load("src/data/seoContent.ts");

const presentation = SEO_ARTICLES.find((a) => a.slug === "presentation-ideas-for-school");
assert.ok(presentation, "missing presentation-ideas-for-school in SEO_ARTICLES");
const presentationCount = presentation.sections.reduce((sum, s) => sum + s.items.length, 0);
assert.equal(presentationCount, 75, `presentation-ideas-for-school items=${presentationCount} must match 75`);

const collegeSpeech = SEO_ARTICLES.find((a) => a.slug === "speech-topics-for-college-students");
assert.ok(collegeSpeech, "missing speech-topics-for-college-students in SEO_ARTICLES");
const collegeSpeechCount = collegeSpeech.sections.reduce((sum, s) => sum + s.items.length, 0);
assert.equal(collegeSpeechCount, 80, `speech-topics-for-college-students items=${collegeSpeechCount} must match 80`);

const topicsPageSrc = read("src/app/topics/[slug]/page.tsx");
assert.match(topicsPageSrc, /title:\s*\{\s*absolute:\s*seoTitle\(article\.metaTitle\)\s*\}/, "/topics/[slug]: must use title.absolute");

const glitchPageSrc = read("src/app/glitch-text-generator/page.tsx");
assert.match(glitchPageSrc, /title:\s*\{\s*absolute:\s*P\.title\s*\}/, "/glitch-text-generator: must use title.absolute");
const textToolsSrc = read("src/data/textToolPages.tsx");
const glitchBlock = textToolsSrc.slice(textToolsSrc.indexOf("  glitch: {"), textToolsSrc.indexOf("  weird: {"));
const glitchTitle = glitchBlock.match(/title:\s*"([^"]+)"/)?.[1];
const glitchDesc = glitchBlock.match(/description:\s*\n?\s*"([^"]+)"/)?.[1];

const hsSrc = read("src/app/debate/high-school/page.tsx");
assert.match(hsSrc, /title:\s*\{\s*absolute:\s*"([^"]+)"\s*\}/, "/debate/high-school: must use title.absolute");
const hsTitle = hsSrc.match(/title:\s*\{\s*absolute:\s*"([^"]+)"\s*\}/)?.[1];
const hsDesc = hsSrc.match(/description:\s*"([^"]+)"/)?.[1];
const hsCount = (hsSrc.match(/\["[^"]+",\s*"(Public Forum|Lincoln-Douglas|Policy|Parliamentary)"\]/g) || []).length;
assert.equal(hsCount, 60, `/debate/high-school items=${hsCount} must match 60`);

const pages = [
  {
    path: "/topics/presentation-ideas-for-school",
    title: presentation.metaTitle,
    description: presentation.metaDescription,
    expectedTitle: "75 Unique Presentation Topics for School (Easy & Free)",
    expectedDesc:
      "75 unique presentation topics for school: easy 5-minute talks, science, history, tech & current events for middle and high school. Free topic picker.",
    sitemapToken: "SEO_ARTICLES",
  },
  {
    path: "/glitch-text-generator",
    title: glitchTitle,
    description: glitchDesc,
    expectedTitle: "Glitch Text Generator: 9 Corrupted Fonts to Copy (Free)",
    expectedDesc:
      "Free glitch text generator: 9 corrupted & signal-lost styles with a 1–10 strength slider. 1-tap copy & paste for Discord, gamer tags & social bios.",
    sitemapToken: "glitch-text-generator",
  },
  {
    path: "/debate/high-school",
    title: hsTitle,
    description: hsDesc,
    expectedTitle: "Debate Topics for High School: 60 Resolutions (Free)",
    expectedDesc:
      "60 debate topics for high school (grades 9–12), tagged Public Forum, Lincoln-Douglas, Policy & parli, plus a free random generator with pro/con points.",
    sitemapToken: "debate/high-school",
  },
  {
    path: "/topics/speech-topics-for-college-students",
    title: collegeSpeech.metaTitle,
    description: collegeSpeech.metaDescription,
    expectedTitle: "80 Speech Topics for College Students: Persuasive & Easy",
    expectedDesc:
      "80 speech topics for college students: persuasive, informative, tech, health & impromptu ideas for class presentations. Free random topic generator.",
    sitemapToken: "SEO_ARTICLES",
  },
];

const seenTitles = new Set();

for (const p of pages) {
  assert.equal(p.title, p.expectedTitle, `${p.path}: title mismatch`);
  assert.equal(p.description, p.expectedDesc, `${p.path}: description mismatch`);
  assert.ok(!p.title.includes("| RandomTopics"), `${p.path}: title must not contain "| RandomTopics"`);
  assert.ok(p.title.length >= 50 && p.title.length <= 58, `${p.path}: title ${p.title.length} not in 50–58: ${p.title}`);
  assert.ok(p.description.length > 0 && p.description.length <= 152, `${p.path}: desc ${p.description.length}/152: ${p.description}`);

  const key = p.title.toLowerCase();
  assert.ok(!seenTitles.has(key), `${p.path}: duplicate title "${p.title}"`);
  seenTitles.add(key);

  assert.ok(sitemap.includes(p.sitemapToken), `${p.path}: missing ${p.sitemapToken} in src/app/sitemap.ts`);
  console.log(`PASS ${p.path}: title=${p.title.length}/58 desc=${p.description.length}/152`);
}

console.log("PASS G-26 EN CTR metadata regression (4 Tier-1 pages: title 50-58, desc <=152 verified)");
