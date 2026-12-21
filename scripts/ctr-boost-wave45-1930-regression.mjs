import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { load } from "./lib/load-typescript.mjs";

const PAGES = [
  {
    route: "/yo-mama-randomizer",
    file: "src/app/yo-mama-randomizer/page.tsx",
    expectedTitle: "Yo Mama Randomizer: 648 Free Funny Jokes (No Login)",
    expectedDesc:
      "Free yo mama randomizer & joke generator: roll 72 clean funny jokes or 576 absurd remixes across 6 themes—1-click copy, no repeats & no login.",
  },
  {
    route: "/wheel-of-names",
    file: "src/app/wheel-of-names/page.tsx",
    expectedTitle: "Wheel of Names: Free Spinner — Pick a Winner in 1 Click",
    expectedDesc:
      "Free Wheel of Names spinner: paste 200 names or import CSV, spin for a fair winner in 1 click, remove winners, set weights & share—free, no login.",
  },
  {
    route: "/speech",
    file: "src/app/speech/page.tsx",
    expectedTitle: "Speech Topic Generator: 296 Free Topics + Outline & Timer",
    expectedDesc:
      "Free speech topic generator: draw 1–10 of 296 persuasive, informative & impromptu topics in 1 click with 3-point outlines & 1–5 min timer. No login.",
  },
  {
    route: "/coin-flip",
    file: "src/app/coin-flip/page.tsx",
    expectedTitle: "Toss a Coin Online: Free 50/50 Heads or Tails Coin Flip",
    expectedDesc:
      "Toss a coin online with a free 1-click coin flip: fair 50/50 3D heads or tails, Spacebar, Best of 3/5/7, 10–100 multi-toss & sound. No login.",
  },
  {
    route: "/wu-tang-name-generator",
    file: "src/app/wu-tang-name-generator/page.tsx",
    expectedTitle: "Wu-Tang Name Generator: Get Your Clan Name Free (25,500)",
    expectedDesc:
      "Free Wu-Tang name generator: type any name to reveal your Wu-Tang Clan alias from 25,500 rap combos, plus origin legend & PNG card. No login.",
  },
];

for (const page of PAGES) {
  const mod = load(page.file);
  const title = mod.metadata?.title?.absolute;
  const desc = mod.metadata?.description;
  assert.equal(title, page.expectedTitle, `${page.route} title mismatch`);
  assert.equal(desc, page.expectedDesc, `${page.route} description mismatch`);
  assert.ok(title.length >= 50 && title.length <= 60, `${page.route} title length ${title.length} out of 50-60`);
  assert.ok(desc.length >= 140 && desc.length <= 160, `${page.route} desc length ${desc.length} out of 140-160`);
  assert.ok(readFileSync(page.file, "utf8").includes("rollback"), `${page.route} missing rollback comment`);
  console.log(`Wave-45 OK: ${page.route} (${title.length}/${desc.length})`);
}

const ES_FF = "/es/nombres-de-free-fire";
const ES_INBOUND = [
  "src/app/es/page.tsx",
  "src/app/es/generador-de-apellidos/page.tsx",
  "src/app/es/generador-de-equipos-aleatorios/page.tsx",
  "src/app/es/ruleta-de-nombres/page.tsx",
  "src/app/es/generador-de-palabras-aleatorias/page.tsx",
];
for (const file of ES_INBOUND) {
  const html = renderToStaticMarkup(load(file).default());
  assert.ok(html.includes(`href="${ES_FF}"`), `${file} missing SSR link to ${ES_FF}`);
  console.log(`Wave-45 SSR link OK: ${file} -> ${ES_FF}`);
}

console.log("Wave-45 Item #1930 regression OK");
