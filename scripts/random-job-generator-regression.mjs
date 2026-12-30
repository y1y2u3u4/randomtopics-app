// Positive regression suite for /random-job-generator (Item #2506, 2026-12-30):
//  1. Zero-AI curated dataset integrity: 192 unique brand-safe jobs across 8 industries,
//     all 3 modes (real/quirky/fantasy), 4 US salary bands, and 4 education levels.
//  2. Deterministic rollJobs (1-20 batch, no-repeat tracking, pool cycling), Character Mode
//     writing dossiers, plain-text formatting, and watermark-free 1080x1350 card filename helpers.
//  3. WCAG AA >= 4.5:1 contrast verification across all studio UI surfaces & badges.
//  4. Positive SEO/GEO & Mediavine guardrails: Title/H1 include Random Job Generator + Free/No Sign-Up,
//     0 AggregateRating, 0 Adsterra, 0 banned my-9-games, Play Next 3-card bar, sitemap, llms.txt,
//     adPublicPaths, EN_ONLY_PATHS, 3 uncooled hub SSR links & 0 cooldown page diffs vs origin/main.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { execSync } from "node:child_process";
import { renderToStaticMarkup } from "react-dom/server";
import { load } from "./lib/load-typescript.mjs";
import { assertSitemap } from "./lib/assert-sitemap.mjs";

const read = (p) => readFileSync(p, "utf8");

const jobsMod = load("src/lib/generators/randomJobs.ts");
const shareMod = load("src/lib/generators/randomJobsShareCard.ts");
const pageMod = load("src/app/random-job-generator/page.tsx");
const { RANDOM_GENERATORS } = load("src/data/generators/registry.ts");
const { RELATED_TOOLS } = load("src/data/relatedTools.ts");
const { TOY_PLAY_NEXT } = load("src/data/toyPlayNext.ts");
const { EN_ONLY_PATHS } = load("src/i18n/config.ts");
const sitemap = load("src/app/sitemap.ts").default();

// =========================================================================
// 1. Dataset Integrity, Brand Safety & Multi-Filter Coverage
// =========================================================================
assert.equal(jobsMod.RANDOM_JOBS.length, 192, `Expected 192 curated jobs, got ${jobsMod.RANDOM_JOBS.length}`);
assert.equal(jobsMod.JOB_INDUSTRIES.length, 8, "Expected 8 career industries");
assert.equal(jobsMod.SALARY_TIERS.length, 4, "Expected 4 US salary bands");
assert.equal(jobsMod.EDUCATION_LEVELS.length, 4, "Expected 4 education levels");
assert.equal(jobsMod.CHARACTER_TONES.length, 4, "Expected 4 character writing tones");

const ids = new Set();
const titles = new Set();
const unsafePattern =
  /\b(weapon|gun|murder|kill|gore|blood|drug|cocaine|meth|alcohol|vodka|beer|whiskey|gambl|casino|nsfw|porn|sex|assassin|hitman|escort|stripper)\b/i;

for (const job of jobsMod.RANDOM_JOBS) {
  assert.ok(!ids.has(job.id), `Duplicate job id: ${job.id}`);
  assert.ok(!titles.has(job.title.toLowerCase()), `Duplicate job title: ${job.title}`);
  ids.add(job.id);
  titles.add(job.title.toLowerCase());
  // Pay must come from BLS OEWS (May 2025) or be absent — never an invented range (Item #594, 2026-12-30).
  assert.ok(!("salaryMin" in job) && !("salaryMax" in job), `Invented salary range fields must not return on ${job.id}`);
  if (job.mode !== "real") {
    assert.equal(job.pay, null, `Unusual/fantasy job ${job.id} must not show a salary`);
    assert.equal(job.salaryTier, null, `Unusual/fantasy job ${job.id} must not sit in a pay band`);
  }
  if (job.pay) {
    assert.match(job.pay.soc, /^\d{2}-\d{4}$/, `Bad SOC code on ${job.id}`);
    assert.ok(job.pay.occupation.length > 3, `Missing BLS occupation title on ${job.id}`);
    assert.ok(Number.isInteger(job.pay.median) && job.pay.median >= 25000 && job.pay.median <= 400000, `Implausible BLS median on ${job.id}: ${job.pay.median}`);
    assert.ok(jobsMod.formatJobPay(job).startsWith("$"), `Pay label must show the median on ${job.id}`);
  } else {
    assert.ok(!/\$/.test(jobsMod.formatJobPay(job)), `Job without BLS data must not show a dollar figure: ${job.id}`);
  }
  assert.ok(job.summary.length >= 35 && job.summary.endsWith("."), `Summary must be a full sentence on ${job.id}`);
  const combined = `${job.title} ${job.summary} ${job.signatureProp} ${job.workplaceVibe}`;
  assert.doesNotMatch(combined, unsafePattern, `Mediavine brand-unsafe copy on ${job.id}: ${combined}`);
}

for (const ind of jobsMod.JOB_INDUSTRIES) {
  const matched = jobsMod.filterJobs({ ...jobsMod.DEFAULT_JOB_FILTERS, industry: ind.id });
  assert.equal(matched.length, 24, `Industry ${ind.id} expected 24 jobs, got ${matched.length}`);
}
for (const tier of jobsMod.SALARY_TIERS) {
  const matched = jobsMod.filterJobs({ ...jobsMod.DEFAULT_JOB_FILTERS, salaryTier: tier.id });
  assert.ok(matched.length >= 5, `Salary tier ${tier.id} too sparse: ${matched.length}`);
  assert.ok(matched.every((j) => j.pay), `Salary tier ${tier.id} must only contain jobs with BLS pay`);
}
for (const edu of jobsMod.EDUCATION_LEVELS) {
  const matched = jobsMod.filterJobs({ ...jobsMod.DEFAULT_JOB_FILTERS, education: edu.id });
  assert.ok(matched.length >= 20, `Education level ${edu.id} too sparse: ${matched.length}`);
}
for (const mode of ["real", "quirky", "fantasy"]) {
  const matched = jobsMod.filterJobs({ ...jobsMod.DEFAULT_JOB_FILTERS, mode });
  assert.ok(matched.length >= 24, `Mode ${mode} too sparse: ${matched.length}`);
}

const paid = jobsMod.RANDOM_JOBS.filter((j) => j.pay);
assert.ok(paid.length >= 100, `Expected >=100 jobs with BLS pay, got ${paid.length}`);
assert.equal(jobsMod.BLS_PAY_SOURCE.period, "May 2025");
assert.match(jobsMod.JOB_PAY_SOURCE_NOTE, /Bureau of Labor Statistics[\s\S]*May 2025/);
// Spot-check figures against the BLS API pull of 2026-12-30 (OEWS national median, May 2025).
const byId = Object.fromEntries(jobsMod.RANDOM_JOBS.map((j) => [j.id, j]));
assert.deepEqual([byId["software-engineer"].pay.soc, byId["software-engineer"].pay.median], ["15-1252", 135980]);
assert.equal(byId["registered-nurse"].pay.soc, "29-1141");
assert.equal(byId["ai-ml-engineer"].pay, null, "ML engineer has no close SOC match, must show no pay");

console.log("PASS 1/4: 192 brand-safe unique jobs across 8 industries, 3 modes, 4 salary bands & 4 education levels verified");

// =========================================================================
// 2. Roll 1-20, No-Repeats, Character Dossier & Watermark-Free Card Helpers
// =========================================================================
for (const count of [1, 3, 5, 10, 20]) {
  const r = jobsMod.rollJobs(jobsMod.DEFAULT_JOB_FILTERS, count, { seed: 42 + count });
  assert.equal(r.jobs.length, count, `rollJobs(${count}) returned ${r.jobs.length}`);
  assert.equal(new Set(r.jobs.map((j) => j.id)).size, count, `rollJobs(${count}) returned duplicate IDs`);
}

// Clamping bounds (0 -> 1, 99 -> 20)
assert.equal(jobsMod.rollJobs(jobsMod.DEFAULT_JOB_FILTERS, 0, { seed: 1 }).jobs.length, 1);
assert.equal(jobsMod.rollJobs(jobsMod.DEFAULT_JOB_FILTERS, 99, { seed: 1 }).jobs.length, 20);

// No-repeat pool cycling on a 24-job industry pool
const first20 = jobsMod.rollJobs({ ...jobsMod.DEFAULT_JOB_FILTERS, industry: "fantasy" }, 20, { seed: 7 });
const next10 = jobsMod.rollJobs(
  { ...jobsMod.DEFAULT_JOB_FILTERS, industry: "fantasy" },
  10,
  { excludeIds: first20.jobs.map((j) => j.id), seed: 8 },
);
assert.equal(next10.jobs.length, 10);
assert.equal(next10.cycledPool, true, "Should flag cycledPool when remaining fresh jobs < count");
assert.equal(new Set(next10.jobs.map((j) => j.id)).size, 10);

// Character Mode dossier
const sampleJob = jobsMod.RANDOM_JOBS[0];
const dossier = jobsMod.buildCharacterProfile(sampleJob, {
  characterName: "Maya Vance",
  tone: "drama",
  seed: 99,
});
assert.equal(dossier.characterName, "Maya Vance");
assert.ok(dossier.openingSpark.includes("Maya Vance"), "Opening spark must inject custom character name");
const sheetText = jobsMod.formatCharacterSheetPlainText(dossier);
assert.ok(sheetText.includes(sampleJob.title) && sheetText.includes("US Median Pay:"));

// Share card dimensions & filenames (zero watermark)
assert.equal(shareMod.JOB_SHARE_CARD_WIDTH, 1080);
assert.equal(shareMod.JOB_SHARE_CARD_HEIGHT, 1350);
assert.match(
  shareMod.buildJobCardFilename({ kind: "spotlight", job: sampleJob, badge: "Pick" }),
  /^random-job-[a-z0-9-]+\.png$/,
);
assert.match(
  shareMod.buildJobCardFilename({ kind: "character", profile: dossier }),
  /^character-job-[a-z0-9-]+\.png$/,
);
assert.equal(
  shareMod.buildJobCardFilename({ kind: "batch", jobs: first20.jobs.slice(0, 5), filterSummary: "All" }),
  "random-jobs-5-list.png",
);
const shareSrc = read("src/lib/generators/randomJobsShareCard.ts");
assert.doesNotMatch(shareSrc, /randomtopics\.app/i, "1080x1350 PNG card must remain strictly watermark-free");

console.log("PASS 2/4: 1-20 batch roll, no-repeat cycling, Character Mode dossier & watermark-free 1080x1350 card helpers verified");

// =========================================================================
// 3. WCAG AA >= 4.5:1 Contrast Verification
// =========================================================================
for (const [label, bg, fg] of [
  ["Primary Roll CTA", "#00e5ff", "#08080f"],
  ["Active Tab / Pill", "#0d2c38", "#e0fbff"],
  ["Secondary Button", "#161a2e", "#eef2ff"],
  ["Job Card Title", "#101428", "#f8fafc"],
  ["Job Card Summary", "#101428", "#e2e8f0"],
  ["Salary Badge (tabular-nums)", "#0b2724", "#a7f3d0"],
  ["Education Badge", "#1a1f3c", "#e0e7ff"],
  ["Locked Card Pill", "#332b0d", "#fef08a"],
  ["Character Conflict Box", "#241127", "#fdf2f8"],
  ["Character Opening Spark Box", "#0b2230", "#ecfeff"],
]) {
  const ratio = jobsMod.contrastRatio(fg, bg);
  assert.ok(ratio >= 4.5, `UI pair ${label} (${fg} on ${bg}) failed WCAG AA: ${ratio.toFixed(2)}:1`);
}
console.log("PASS 3/4: WCAG AA >= 4.5:1 verified across all 10 studio UI contrast pairs");

// =========================================================================
// 4. Positive SEO/GEO, Mediavine Brand Safety, SSR & Cooldown Guardrails
// =========================================================================
const pageSrc = read("src/app/random-job-generator/page.tsx");
const toolSrc = read("src/components/generators/RandomJobGeneratorTool.tsx");
const titleMatch = pageSrc.match(/const TITLE =\s*"([^"]+)"/);
const descMatch = pageSrc.match(/const DESCRIPTION =\s*\n?\s*"([^"]+)"/);
assert.ok(titleMatch && descMatch, "Missing TITLE or DESCRIPTION constants");
const title = titleMatch[1];
const desc = descMatch[1];
assert.ok(title.includes("Random Job Generator"), `Title must include Random Job Generator: ${title}`);
assert.ok(/free/i.test(title) && /no sign-up/i.test(title), `Title must include Free & No Sign-Up: ${title}`);
assert.ok(title.length >= 45 && title.length <= 62, `Title length out of range (${title.length}): ${title}`);
assert.ok(desc.length >= 130 && desc.length <= 160, `Description length out of range (${desc.length}): ${desc}`);

const ssrHtml = renderToStaticMarkup(pageMod.default());
assert.match(ssrHtml, /<h1\b[^>]*>[\s\S]*Random Job Generator[\s\S]*Free, No Sign-Up[\s\S]*<\/h1>/i, "H1 must contain Random Job Generator & Free, No Sign-Up");
assert.ok(ssrHtml.includes('"@type":"SoftwareApplication"'), "Missing SoftwareApplication JSON-LD");
assert.ok(ssrHtml.includes('"@type":"FAQPage"'), "Missing FAQPage JSON-LD");
assert.ok(!/AggregateRating/i.test(ssrHtml), "Must NOT emit AggregateRating");
assert.ok(ssrHtml.includes('data-random-job-studio="true"'), "SSR HTML missing interactive studio");
assert.ok(ssrHtml.includes('data-toy-play-next="/random-job-generator"'), "SSR HTML missing 3-card Play Next bar");
assert.ok(ssrHtml.includes('data-toy-sfx-toggle="random_job_generator"'), "SSR HTML missing default-muted sound toggle");
assert.ok(ssrHtml.includes("tabular-nums"), "SSR HTML must use tabular-nums for pay figures");
assert.ok(ssrHtml.includes('data-pay-source="true"') && /Bureau of Labor Statistics/.test(ssrHtml) && ssrHtml.includes("May 2025"), "SSR HTML must cite BLS OEWS May 2025 next to pay figures");
assert.ok(!/\(Eq\.\)/.test(ssrHtml), "No fictional salary equivalents");
assert.ok(ssrHtml.includes("mv-content"), "SSR HTML missing Mediavine .mv-content wrapper");
assert.ok(!/my-9-games/i.test(ssrHtml), "SSR HTML must never reference banned my-9-games route");
assert.ok(!/adsterra|popunder|highperformanceformat|profitablecpmrate/i.test(ssrHtml), "Zero Adsterra/popunder allowed");
assert.ok(toolSrc.includes("requestAnimationFrame"), "Wheel mode must use requestAnimationFrame physics");

// Registration checks
assert.ok(EN_ONLY_PATHS.has("/random-job-generator"), "EN_ONLY_PATHS missing /random-job-generator");
assert.ok(sitemap.some((e) => e.url === "https://randomtopics.app/random-job-generator"), "sitemap missing /random-job-generator");
assertSitemap(sitemap);
const adPublicPaths = JSON.parse(read("src/data/adPublicPaths.json"));
assert.ok(adPublicPaths.includes("/random-job-generator"), "adPublicPaths.json missing /random-job-generator");
const llmsTxt = read("public/llms.txt");
assert.ok(llmsTxt.includes("https://randomtopics.app/random-job-generator"), "llms.txt missing /random-job-generator");
assert.ok(RANDOM_GENERATORS.some((g) => g.href === "/random-job-generator" && !g.crossLinkOnly), "RANDOM_GENERATORS missing /random-job-generator");
assert.ok(RELATED_TOOLS.some((t) => t.href === "/random-job-generator"), "RELATED_TOOLS missing /random-job-generator");

const playNext = TOY_PLAY_NEXT["/random-job-generator"];
assert.ok(Array.isArray(playNext) && playNext.length === 3, "TOY_PLAY_NEXT['/random-job-generator'] must have 3 cards");
for (const item of playNext) {
  assert.notEqual(item.href, "/random-job-generator", "Play Next cannot self-link");
  assert.ok(!/my-9-games/i.test(item.href), "Play Next cannot link to banned my-9-games");
  assert.ok(existsSync(`src/app${item.href}/page.tsx`), `Play Next target missing: ${item.href}`);
}

// 3 strictly uncooled sibling hub SSR inlinks
for (const hubPath of [
  "src/app/story-prompt-generator/page.tsx",
  "src/app/otp-prompt-generator/page.tsx",
  "src/app/art-prompt-generator/page.tsx",
]) {
  assert.ok(read(hubPath).includes("/random-job-generator"), `Uncooled hub missing SSR link: ${hubPath}`);
}

// Cooldown & homepage protection check vs origin/main (when git ref is available outside shallow CI)
let changedFiles = [];
try {
  changedFiles = execSync("git diff --name-only origin/main", {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "ignore"],
  })
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean);
} catch {
  changedFiles = [];
}

const forbiddenPrefixes = [
  "src/app/page.tsx",
  "src/app/debate/",
  "src/app/cursed-text-generator/",
  "src/app/english-name-generator/",
  "src/app/random-object-generator/",
  "src/app/random-state-generator/",
  "src/app/wheel-of-names/",
  "src/app/random-marvel-character-generator/",
  "src/app/question-of-the-day/",
  "src/app/yo-mama-randomizer/",
  "src/app/speech/",
  "src/app/es/conversation/",
  "src/app/wu-tang-name-generator/",
  "src/app/es/ruleta-de-letras/",
  "src/app/fantasy-world-generator/",
  "src/app/journal-prompts/",
  "src/app/trivia-questions/",
  "src/app/writing/",
  "src/app/spin-the-bottle/",
  "src/app/ascii-art-generator/",
  "src/app/random-food-generator/",
  "src/app/catchphrase-generator/",
  "src/app/username-generator/",
  "src/app/japanese-name-generator/",
  "src/app/decision-maker/",
  "src/app/god-name-generator/",
  "src/app/random-4-digit-number-generator/",
  "src/app/roast-me-in-one-sentence/",
];

for (const file of changedFiles) {
  for (const forbidden of forbiddenPrefixes) {
    assert.ok(
      !(file === forbidden || file.startsWith(forbidden)),
      `Forbidden homepage/cooldown file modified: ${file}`,
    );
  }
}

console.log("PASS 4/4: SEO/GEO, Mediavine brand safety, 3 uncooled SSR hub inlinks & 0 cooldown diffs verified");
