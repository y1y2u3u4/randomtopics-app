// 2026-12-08 Wave-4 CTR (5 high-impression pages) + orphan internal links regression:
// 1) 5 high-impression low-CTR pages verified for title <=58 chars (absolute) and desc <=150 chars:
//    - /random-country-generator
//    - /yo-mama-randomizer
//    - /question-of-the-day (across all UTC dates 2024-2032)
//    - /es/conversation
//    - /wu-tang-name-generator
// 2) Contextual internal links added on high-authority related pages for the 2 orphan pages:
//    - /adopt-me-font-generator
//    - /date-ideas-generator
// 3) Guardrails: /ads.txt stays 154 lines Mediavine complete, observation-window pages untouched.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { load } from "./lib/load-typescript.mjs";

const read = (p) => readFileSync(p, "utf8");
const ym = load("src/data/yoMama.ts");
const jokes = ym.YO_MAMA_JOKES.length;
const combos = ym.YO_MAMA_SETUPS.length * ym.YO_MAMA_ENDINGS.length;

const extractConst = (src, name, vars = {}) => {
  const m = src.match(new RegExp(`const ${name} =\\s*(?:"([^"]+)"|\`([^\`]+)\`);`, "s"));
  assert.ok(m, `Missing const ${name}`);
  return (m[1] ?? m[2]).replace(/\$\{([^}]+)\}/g, (_, k) => {
    if (!(k in vars)) throw new Error(`Unknown template var: ${k}`);
    return String(vars[k]);
  });
};

const countrySrc = read("src/app/random-country-generator/page.tsx");
const ymSrc = read("src/app/yo-mama-randomizer/page.tsx");
const qotdSrc = read("src/app/question-of-the-day/page.tsx");
const esConvSrc = read("src/app/es/conversation/page.tsx");
const wuSrc = read("src/app/wu-tang-name-generator/page.tsx");

const qotdTitleTpl = qotdSrc.match(/title:\s*\{\s*absolute:\s*`([^`]+)`\s*\}/)?.[1];
const qotdDesc = qotdSrc.match(/description:\s*`([^`]+)`/)?.[1];
assert.ok(qotdTitleTpl && qotdDesc, "/question-of-the-day: missing title/description template");

let maxQotdLen = 0;
for (let y = 2024; y <= 2032; y++) {
  for (let m = 0; m < 12; m++) {
    for (let d = 1; d <= 31; d++) {
      const label = new Date(Date.UTC(y, m, d)).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
        timeZone: "UTC",
      });
      const len = qotdTitleTpl.replace("${day}", label).length;
      assert.ok(len <= 58, `/question-of-the-day: title exceeds 58 on ${label} (${len})`);
      if (len > maxQotdLen) maxQotdLen = len;
    }
  }
}

const ctrPages = [
  {
    path: "/random-country-generator",
    title: extractConst(countrySrc, "TITLE"),
    desc: extractConst(countrySrc, "DESCRIPTION"),
    startsWith: "Random Country Generator",
  },
  {
    path: "/yo-mama-randomizer",
    title: extractConst(ymSrc, "title", { "YO_MAMA_JOKES.length": jokes, combinations: combos }),
    desc: extractConst(ymSrc, "description", { "YO_MAMA_JOKES.length": jokes, combinations: combos }),
    startsWith: "Yo Mama Randomizer",
  },
  {
    path: "/question-of-the-day",
    title: qotdTitleTpl.replace("${day}", "Dec 28, 2026"),
    desc: qotdDesc,
    startsWith: "Question of the Day",
  },
  {
    path: "/es/conversation",
    title: esConvSrc.match(/title:\s*\{\s*absolute:\s*"([^"]+)"\s*\}/)?.[1],
    desc: esConvSrc.match(/description:\s*\n\s*"([^"]+)"/)?.[1],
    startsWith: "Temas de Conversación",
  },
  {
    path: "/wu-tang-name-generator",
    title: extractConst(wuSrc, "TITLE"),
    desc: extractConst(wuSrc, "DESCRIPTION"),
    startsWith: "Wu Tang Name Generator",
  },
];

const seen = new Set();
for (const p of ctrPages) {
  assert.ok(p.title && p.title.length <= 58, `${p.path}: title ${p.title?.length}/58: ${p.title}`);
  assert.ok(p.desc && p.desc.length <= 150, `${p.path}: desc ${p.desc?.length}/150: ${p.desc}`);
  assert.ok(p.title.startsWith(p.startsWith), `${p.path}: title must start with "${p.startsWith}"`);
  assert.ok(!seen.has(p.title.toLowerCase()), `${p.path}: duplicate title "${p.title}"`);
  seen.add(p.title.toLowerCase());
  console.log(`PASS ${p.path}: title=${p.title.length}/58 desc=${p.desc.length}/150`);
}
console.log(`PASS /question-of-the-day max title length across 2024-2032: ${maxQotdLen}/58`);

// 2. Orphan internal links on strongly related high-authority pages.
for (const file of [
  "src/app/page.tsx",
  "src/data/textToolPages.tsx",
  "src/app/username-generator/page.tsx",
  "src/app/aesthetic-bio-maker/page.tsx",
]) {
  assert.ok(read(file).includes("/adopt-me-font-generator"), `${file}: missing contextual link to /adopt-me-font-generator`);
}
for (const file of [
  "src/app/page.tsx",
  "src/app/conversation/page.tsx",
  "src/app/couples-daily-question/page.tsx",
  "src/app/decision-maker/page.tsx",
]) {
  assert.ok(read(file).includes("/date-ideas-generator"), `${file}: missing contextual link to /date-ideas-generator`);
}
console.log("PASS contextual inlinks verified for /adopt-me-font-generator and /date-ideas-generator");

// 3. Guardrail: public/ads.txt stays complete 154-line Mediavine list.
const adsLines = read("public/ads.txt").trimEnd().split(/\r?\n/);
assert.equal(adsLines.length, 154, `public/ads.txt must stay 154 lines, got ${adsLines.length}`);
assert.ok(adsLines[0].includes("Mediavine"), "public/ads.txt must remain Mediavine ads.txt");
console.log("PASS public/ads.txt guardrail (154 lines Mediavine intact)");
