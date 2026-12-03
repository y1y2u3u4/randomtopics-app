// 2026-12-03 G-32 EN Tier-1 CTR metadata regression:
// 4 high-impression English pages tightened to
// title <= 58 chars (absolute, no template suffix) and description 135–152 chars:
//   - /dnd-name-generator
//   - /gnome-name-generator
//   - /random-drawing-generator
//   - /topics/never-have-i-ever-questions
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { load } from "./lib/load-typescript.mjs";

const read = (p) => readFileSync(p, "utf8");
const sitemap = read("src/app/sitemap.ts");

const { DND_FIRST, DND_FAMILY } = load("src/lib/generators/dnd.ts");
const { GNOME_FIRST, GNOME_NICKNAMES, GNOME_CLANS } = load("src/lib/generators/gnome.ts");
const { SEO_ARTICLES } = load("src/data/seoContent.ts");

const dndTotal = DND_FIRST.length + DND_FAMILY.length;
const gnomeTotal = GNOME_FIRST.length + GNOME_NICKNAMES.length + GNOME_CLANS.length;

assert.equal(DND_FIRST.length, 420, `dnd-name-generator first=${DND_FIRST.length} must match 420`);
assert.equal(DND_FAMILY.length, 180, `dnd-name-generator family=${DND_FAMILY.length} must match 180`);
assert.equal(dndTotal, 600, `dnd-name-generator total=${dndTotal} must match 600`);
assert.equal(GNOME_FIRST.length, 150, `gnome-name-generator first=${GNOME_FIRST.length} must match 150`);
assert.equal(GNOME_NICKNAMES.length, 95, `gnome-name-generator nicknames=${GNOME_NICKNAMES.length} must match 95`);
assert.equal(GNOME_CLANS.length, 100, `gnome-name-generator clans=${GNOME_CLANS.length} must match 100`);
assert.equal(gnomeTotal, 345, `gnome-name-generator total=${gnomeTotal} must match 345`);

const dndSrc = read("src/app/dnd-name-generator/page.tsx");
assert.match(dndSrc, /title:\s*\{\s*absolute:\s*TITLE\s*\}/, "/dnd-name-generator: must use title.absolute");
const dndTitleRaw = dndSrc.match(/const TITLE = `([^`]+)`;/)?.[1];
const dndDescRaw = dndSrc.match(/const DESCRIPTION = `([^`]+)`;/)?.[1];
assert.ok(dndTitleRaw && dndDescRaw, "/dnd-name-generator: missing TITLE/DESCRIPTION template");
const dndTitle = dndTitleRaw.replace("${DND_FIRST.length + DND_FAMILY.length}", String(dndTotal));
const dndDesc = dndDescRaw
  .replace("${DND_FIRST.length}", String(DND_FIRST.length))
  .replace("${DND_FAMILY.length}", String(DND_FAMILY.length));

const gnomeSrc = read("src/app/gnome-name-generator/page.tsx");
assert.match(gnomeSrc, /title:\s*\{\s*absolute:\s*TITLE\s*\}/, "/gnome-name-generator: must use title.absolute");
const gnomeTitleRaw = gnomeSrc.match(/const TITLE = `([^`]+)`;/)?.[1];
const gnomeDescRaw = gnomeSrc.match(/const DESCRIPTION = `([^`]+)`;/)?.[1];
assert.ok(gnomeTitleRaw && gnomeDescRaw, "/gnome-name-generator: missing TITLE/DESCRIPTION template");
const gnomeTitle = gnomeTitleRaw.replace(
  "${GNOME_FIRST.length + GNOME_NICKNAMES.length + GNOME_CLANS.length}",
  String(gnomeTotal),
);
const gnomeDesc = gnomeDescRaw
  .replace("${GNOME_FIRST.length}", String(GNOME_FIRST.length))
  .replace("${GNOME_NICKNAMES.length}", String(GNOME_NICKNAMES.length))
  .replace("${GNOME_CLANS.length}", String(GNOME_CLANS.length));

const drawSrc = read("src/app/random-drawing-generator/page.tsx");
assert.match(drawSrc, /title:\s*\{\s*absolute:\s*title\s*\}/, "/random-drawing-generator: must use title.absolute");
const drawTitle = drawSrc.match(/const title = "([^"]+)";/)?.[1];
const drawDesc = drawSrc.match(/const description = "([^"]+)";/)?.[1];
assert.ok(drawTitle && drawDesc, "/random-drawing-generator: missing title/description");

const topicPageSrc = read("src/app/topics/[slug]/page.tsx");
assert.match(topicPageSrc, /title:\s*\{\s*absolute:\s*seoTitle\(article\.metaTitle\)\s*\}/, "/topics/[slug]: must use title.absolute");
const nhieArticle = SEO_ARTICLES.find((a) => a.slug === "never-have-i-ever-questions");
assert.ok(nhieArticle, "/topics/never-have-i-ever-questions: article not found in SEO_ARTICLES");

const pages = [
  {
    path: "/dnd-name-generator",
    title: dndTitle,
    description: dndDesc,
    expectedTitle: `D&D Name Generator: ${dndTotal}+ D&D Names by Race & Gender (Free)`,
    expectedDesc: `Free D&D name generator with ${DND_FIRST.length}+ first & ${DND_FAMILY.length}+ clan names for elves, dwarves, tieflings, dragonborn & more. Filter by race & gender, no signup.`,
    maxDesc: 152,
    sitemapToken: "dnd-name-generator",
  },
  {
    path: "/gnome-name-generator",
    title: gnomeTitle,
    description: gnomeDesc,
    expectedTitle: `Gnome Name Generator: ${gnomeTotal}+ Gnome Names & Meanings (Free)`,
    expectedDesc: `Free gnome name generator for D&D: ${GNOME_FIRST.length}+ first names, ${GNOME_NICKNAMES.length}+ nicknames & ${GNOME_CLANS.length}+ clan names with meanings for rock, forest & tinker gnomes. No signup.`,
    maxDesc: 152,
    sitemapToken: "gnome-name-generator",
  },
  {
    path: "/random-drawing-generator",
    title: drawTitle,
    description: drawDesc,
    expectedTitle: "Random Drawing Generator: What to Draw & Prompts (Free)",
    expectedDesc:
      "Not sure what to draw? Get free random drawing ideas & prompts with sketch tips. Filter by subject and difficulty, draw without repeats. No signup.",
    maxDesc: 150,
    sitemapToken: "random-drawing-generator",
  },
  {
    path: "/topics/never-have-i-ever-questions",
    title: nhieArticle.metaTitle,
    description: nhieArticle.metaDescription,
    expectedTitle: "200 Never Have I Ever Questions — Clean & Funny (Free)",
    expectedDesc:
      "200 never have I ever questions for teens, friends, couples & work — clean, funny & bold. Free printable list + random generator, no signup.",
    maxDesc: 152,
    sitemapToken: "SEO_ARTICLES",
  },
];

const seenTitles = new Set();

for (const p of pages) {
  assert.equal(p.title, p.expectedTitle, `${p.path}: title mismatch`);
  assert.equal(p.description, p.expectedDesc, `${p.path}: description mismatch`);
  assert.ok(!p.title.includes("| RandomTopics") && !p.title.includes("| Random Topics"), `${p.path}: title must not contain brand suffix`);
  assert.ok(p.title.length >= 50 && p.title.length <= 58, `${p.path}: title ${p.title.length} not in 50–58: ${p.title}`);
  assert.ok(p.description.length >= 135 && p.description.length <= p.maxDesc, `${p.path}: desc ${p.description.length} not in 135–${p.maxDesc}: ${p.description}`);

  const key = p.title.toLowerCase();
  assert.ok(!seenTitles.has(key), `${p.path}: duplicate title "${p.title}"`);
  seenTitles.add(key);

  assert.ok(sitemap.includes(p.sitemapToken), `${p.path}: missing ${p.sitemapToken} in src/app/sitemap.ts`);
  console.log(`PASS ${p.path}: title=${p.title.length}/58 desc=${p.description.length}/${p.maxDesc}`);
}

console.log("PASS G-32 EN CTR metadata regression (4 Tier-1 pages: title 50-58, desc 135-152 verified)");
