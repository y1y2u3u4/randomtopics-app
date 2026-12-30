// 2026-12-14 Item #1476 3-page rising-keyword CTR optimization regression (0 new pages):
// 1) All 3 pages verified for title <=60 chars (absolute, no template suffix), core search term front-loaded,
//    strong CTR action/benefit hooks, meta description <=155 chars (135-155, no truncation), and aligned H1/intro:
//    - /random-object-generator
//    - /my-9-manga
//    - /country-name-generator (fictional country names — accurate copy, no 195 real countries claim)
// 2) Guardrails: Mediavine tag intact, 0 Adsterra/Popunder, /ads.txt 301 intact (public/ads.txt absent), 0 new pages added.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { load } from "./lib/load-typescript.mjs";

const read = (p) => readFileSync(p, "utf8");

const { pickerItems } = load("src/data/randomPickers.ts");
assert.equal(pickerItems("object").length, 72, "random-object-generator pool must remain 72 items");
assert.equal(pickerItems("country").length, 144, "country-name-generator pool must remain 144 items");

const pickerSrc = read("src/components/RandomPickerPage.tsx");
assert.match(pickerSrc, /title:\{absolute:c\.title\}/, "RandomPickerPage must use title.absolute");

const objectLine = pickerSrc.split("\n").find((l) => l.includes('slug:"random-object-generator"'));
assert.ok(objectLine, "Missing object entry in RandomPickerPage.tsx");
const objectTitle = objectLine.match(/title:"([^"]+)"/)?.[1];
const objectDesc = objectLine.match(/description:"([^"]+)"/)?.[1];
const objectH1 = objectLine.match(/h1:"([^"]+)"/)?.[1];
const objectIntro = objectLine.match(/intro:"([^"]+)"/)?.[1];

const countryLine = pickerSrc.split("\n").find((l) => l.includes('slug:"country-name-generator"'));
assert.ok(countryLine, "Missing country entry in RandomPickerPage.tsx");
const countryTitle = countryLine.match(/title:"([^"]+)"/)?.[1];
const countryDesc = countryLine.match(/description:"([^"]+)"/)?.[1];
const countryH1 = countryLine.match(/h1:"([^"]+)"/)?.[1];
const countryIntro = countryLine.match(/intro:"([^"]+)"/)?.[1];

const mangaSrc = read("src/app/my-9-manga/page.tsx");
assert.match(mangaSrc, /title:\s*\{\s*absolute:\s*TITLE\s*\}/, "/my-9-manga must use title.absolute");
const mangaTitle = mangaSrc.match(/const TITLE =\s*"([^"]+)";/)?.[1];
const mangaDesc = mangaSrc.match(/const DESCRIPTION =\s*\n?\s*"([^"]+)";/)?.[1];

const pages = [
  {
    path: "/random-object-generator",
    title: objectTitle,
    desc: objectDesc,
    startsWith: "Random Object Generator: 72 Free Random Things (1-Tap)",
    titleHooks: ["72 Free Random Things", "1-Tap"],
    descHooks: ["1–10", "6 categories", "drawing", "Pictionary", "72 items", "no login"],
    h1Check: () =>
      objectH1 === "Random Object & Random Thing Generator: 1-Click 72 Items" &&
      Boolean(objectIntro?.toLowerCase().includes("gimme a random object or random thing")) &&
      Boolean(objectIntro?.includes("6 categories")) &&
      Boolean(objectIntro?.toLowerCase().includes("no login")),
  },
  {
    path: "/my-9-manga",
    title: mangaTitle,
    desc: mangaDesc,
    startsWith: "My 9 Manga Grid Maker — Free 3x3 Manga Chart Generator",
    titleHooks: ["Grid Maker", "Free 3x3", "Manga Chart Generator"],
    descHooks: ["#my9manga", "3x3 grid & chart maker", "1-click cover search", "HD PNG share images", "no watermark", "no login"],
    h1Check: () =>
      mangaSrc.includes('heading={["My 9 Manga Grid Maker:", "Free 3x3 Manga Chart"]}') &&
      mangaSrc.includes("1-click search") &&
      mangaSrc.includes("HD PNG share image"),
  },
  {
    path: "/country-name-generator",
    title: countryTitle,
    desc: countryDesc,
    startsWith: "Country Name Generator: Fictional & Fantasy (Free, Copy)",
    titleHooks: ["Fictional", "Fantasy", "Free, Copy"],
    descHooks: ["1–10 fictional country names", "144 Fantasy, Modern & Sci-Fi", "Kingdom/Republic", "1-click copy", "RPGs", "Free, no login"],
    h1Check: () =>
      countryH1 === "Country Name Generator: Fictional & Fantasy World Names" &&
      Boolean(countryIntro?.includes("144 Fantasy, Modern & Sci-Fi")) &&
      Boolean(countryIntro?.includes("Kingdom or Republic")) &&
      !countryTitle?.includes("195") &&
      !countryDesc?.includes("195") &&
      !countryIntro?.includes("195"),
  },
];

const seen = new Set();
const sitemap = read("src/app/sitemap.ts");
for (const p of pages) {
  assert.ok(p.title && p.title.length > 0 && p.title.length <= 60, `${p.path}: title ${p.title?.length}/60: ${p.title}`);
  assert.ok(p.desc && p.desc.length >= 135 && p.desc.length <= 155, `${p.path}: desc ${p.desc?.length}/135-155: ${p.desc}`);
  assert.ok(p.title.startsWith(p.startsWith), `${p.path}: title must start with "${p.startsWith}", got "${p.title}"`);
  assert.ok(!p.title.includes("| RandomTopics") && !p.title.includes("| Random Topics"), `${p.path}: title must not append brand suffix`);
  for (const hook of p.titleHooks) {
    assert.ok(p.title.includes(hook), `${p.path}: title missing hook "${hook}": ${p.title}`);
  }
  for (const hook of p.descHooks) {
    assert.ok(p.desc.toLowerCase().includes(hook.toLowerCase()), `${p.path}: desc missing hook "${hook}": ${p.desc}`);
  }
  assert.ok(p.h1Check(), `${p.path}: H1/intro not aligned with Item #1476 spec`);
  const key = p.title.toLowerCase();
  assert.ok(!seen.has(key), `${p.path}: duplicate title "${p.title}"`);
  seen.add(key);
  assert.ok(sitemap.includes(p.path.slice(1)), `${p.path}: missing from src/app/sitemap.ts`);
  console.log(`PASS ${p.path}: title=${p.title.length}/60 desc=${p.desc.length}/155`);
}

// Guardrails: Mediavine tag intact, 0 Popunder/Adsterra, /ads.txt 301 intact.
const layoutSrc = read("src/app/layout.tsx");
assert.ok(
  layoutSrc.includes("//scripts.mediavine.com/tags/51520d4c-eae4-4841-abd8-a6bdbba1f11d.js"),
  "Mediavine script tag must remain intact in src/app/layout.tsx",
);
assert.ok(!/adsterra|popunder/i.test(layoutSrc), "No Adsterra/Popunder allowed in layout.tsx");
assert.ok(!existsSync("public/ads.txt"), "public/ads.txt must stay removed so /ads.txt 301 redirect works");
const redirects = await load("next.config.ts").default.redirects();
const adsTxtRule = redirects.find((r) => r.source === "/ads.txt");
assert.ok(adsTxtRule && adsTxtRule.statusCode === 301, "/ads.txt 301 redirect must remain intact");
console.log("PASS Item #1476 3-page CTR & Mediavine guardrails verified");
