import { titleLength } from './lib/long-title-exceptions.mjs';
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { load } from "./lib/load-typescript.mjs";

const PAGES = [
  {
    route: "/yo-mama-randomizer",
    file: "src/app/yo-mama-randomizer/page.tsx",
    expectedTitle: "Yo Mama Randomizer: Spin 648 Funny Jokes Free (1-Click)",
    expectedDesc:
      "Spin this free yo mama randomizer & joke generator: 72 clean funny jokes or 576 absurd remixes in 6 themes—1-click copy, no repeats, no login.",
  },
  {
    route: "/wheel-of-names",
    file: "src/app/wheel-of-names/page.tsx",
    expectedTitle: "Wheel of Names: Free Random Name Picker (Spin in 1 Click), No Sign-Up",
    expectedDesc:
      "Spin this free Wheel of Names random name picker in 1 click: paste 200 names or CSV, remove winners, set weights & share—100% free, no login.",
  },
  {
    route: "/speech",
    file: "src/app/speech/page.tsx",
    expectedTitle: "Speech Topic Generator: 296 Free Instant Topics + Timer, No Sign-Up",
    expectedDesc:
      "Instant free speech topic generator: get 1–10 of 296 impromptu, persuasive & informative topics in 1 click—with 3-point outlines & timer. No login.",
  },
  {
    route: "/coin-flip",
    file: "src/app/coin-flip/page.tsx",
    expectedTitle: "Toss a Coin: 3D Heads or Tails Coin Flip (50/50 & 100x)",
    expectedDesc:
      "Toss a coin online with a 1-click 3D coin flip: fair 50/50 heads or tails, Spacebar, Best of 3/5/7, 10–100 multi-toss & custom labels. No login.",
  },
  {
    route: "/wu-tang-name-generator",
    file: "src/app/wu-tang-name-generator/page.tsx",
    expectedTitle: "Wu Tang Name Generator: Classic Wu-Tang Clan Name (Free)",
    expectedDesc:
      "Free instant Wu Tang Clan name generator: type any name for a classic 90s kung-fu rap alias (25,500 combos), 1-click copy & PNG card. No login.",
  },
];

for (const page of PAGES) {
  const mod = load(page.file);
  const title = mod.metadata?.title?.absolute;
  const desc = mod.metadata?.description;
  assert.equal(title, page.expectedTitle, `${page.route} title mismatch`);
  assert.equal(desc, page.expectedDesc, `${page.route} description mismatch`);
  assert.ok(titleLength(title) >= 50 && titleLength(title) <= 60, `${page.route} title length ${titleLength(title)} out of 50-60`);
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
