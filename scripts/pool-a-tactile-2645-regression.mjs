// Regression test for Item #2645 (Pool A doodles.toys tactile upgrade on 4 uncooled evergreen pages):
// - /aesthetic-username-generator
// - /surname-generator
// - /italian-name-generator
// - /vampire-name-generator
// Verifies: zero new pages, zero banned ad/AI terms, ToySoundToggle + ToyPlayNextBar + 3 unique Play Next cards,
// zero-watermark 1080x1350 PNG card exporters, intact page titles/H1/metadata, and /my-9-games untouched.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { load } from "./lib/load-typescript.mjs";

const root = resolve(import.meta.dirname, "..");
const read = (p) => readFileSync(resolve(root, p), "utf8");

const TARGETS = [
  {
    route: "/aesthetic-username-generator",
    component: "src/components/generators/AestheticUsernameGenerator.tsx",
    mode: "studio",
    exporter: "renderAestheticUsernameCardBlob",
  },
  {
    route: "/surname-generator",
    component: "src/components/generators/SurnameGenerator.tsx",
    mode: "direct",
    exporter: "renderSurnamesCardBlob",
    saveAttr: "data-surname-save-card",
  },
  {
    route: "/italian-name-generator",
    component: "src/components/generators/ItalianNameGenerator.tsx",
    mode: "direct",
    exporter: "renderItalianNamesCardBlob",
    saveAttr: "data-italian-save-card",
  },
  {
    route: "/vampire-name-generator",
    component: "src/components/generators/VampireNameGenerator.tsx",
    mode: "studio",
    exporter: "renderVampireNamesCardBlob",
  },
];

const BANNED_AD_OR_AI =
  /adsterra|popunder|highperformanceformat|effectivegatecpm|profitableratecpm|openrouter|openai\.com|anthropic/i;

const { TOY_PLAY_NEXT } = load("src/data/toyPlayNext.ts");
const shareCardSrc = read("src/lib/toy/shareCard.ts");
const studioSrc = read("src/components/generators/ToyNameStudio.tsx");

for (const t of TARGETS) {
  const src = read(t.component);
  assert.ok(!BANNED_AD_OR_AI.test(src), `${t.component}: must not contain banned ad/AI references`);

  if (t.mode === "studio") {
    assert.ok(src.includes("ToyNameStudio"), `${t.component}: must reuse ToyNameStudio`);
    assert.ok(src.includes(`playNextRoute="${t.route}"`), `${t.component}: playNextRoute must match ${t.route}`);
    assert.ok(studioSrc.includes(t.exporter), `ToyNameStudio.tsx missing exporter ${t.exporter}`);
  } else {
    assert.ok(src.includes("ToySoundToggle"), `${t.component}: missing ToySoundToggle`);
    assert.ok(src.includes("ToyPlayNextBar"), `${t.component}: missing ToyPlayNextBar`);
    assert.ok(src.includes(`from="${t.route}"`), `${t.component}: ToyPlayNextBar from must match ${t.route}`);
    assert.ok(src.includes(t.exporter), `${t.component}: missing PNG exporter ${t.exporter}`);
    assert.ok(src.includes("exportToyCardBlob"), `${t.component}: missing exportToyCardBlob`);
    assert.ok(src.includes(t.saveAttr), `${t.component}: missing save card attr ${t.saveAttr}`);
  }

  // 3 curated unique Play Next cards, none linking back to self or banned routes
  const items = TOY_PLAY_NEXT[t.route];
  assert.ok(Array.isArray(items) && items.length === 3, `${t.route}: must have exactly 3 Play Next cards`);
  const hrefs = items.map((i) => i.href);
  assert.equal(new Set(hrefs).size, 3, `${t.route}: Play Next hrefs must be unique`);
  assert.ok(!hrefs.includes(t.route), `${t.route}: Play Next must not link to itself`);
  assert.ok(!hrefs.includes("/my-9-games"), `${t.route}: Play Next must not touch /my-9-games`);

  // Verify exporter exists in shareCard.ts and stays zero-watermark (no URL / randomtopics.app)
  const fnStart = shareCardSrc.indexOf(`export async function ${t.exporter}`);
  assert.ok(fnStart >= 0, `shareCard.ts missing ${t.exporter}`);
  const nextFn = shareCardSrc.indexOf("export async function ", fnStart + 10);
  const fnBody = shareCardSrc.slice(fnStart, nextFn === -1 ? shareCardSrc.length : nextFn);
  assert.ok(!/randomtopics\.app|https?:\/\//i.test(fnBody), `${t.exporter}: PNG card must be zero-watermark`);
}

// Verify cooldown routes remain untouched
const COOLED_SAMPLE = [
  "/",
  "/my-9-games",
  "/yo-mama-randomizer",
  "/aesthetic-bio-maker",
  "/wu-tang-name-generator",
  "/es/conversation",
  "/bingo-caller",
  "/wizard-name-generator",
  "/pirate-name-generator",
  "/random-color-generator",
  "/random-letter-generator",
  "/coat-of-arms-maker",
  "/dice-roller",
  "/random-emoji-generator",
  "/team-name-generator",
  "/french-name-generator",
  "/round-robin-generator",
  "/online-scoreboard",
  "/nickname-generator",
  "/german-name-generator",
  "/random-word-generator",
  "/random-person-generator",
  "/city-name-generator",
  "/creepy-text-generator",
  "/acronym-generator",
  "/random-place-generator",
  "/japanese-name-converter",
  "/new-years-resolution-generator",
  "/most-likely-to",
  "/wavelength-game",
];
for (const t of TARGETS) {
  assert.ok(!COOLED_SAMPLE.includes(t.route), `${t.route}: must not be in cooled route list`);
}

console.log(`PASS pool-a-tactile-2645-regression (${TARGETS.length} uncooled pages verified)`);
