// 2026-12-11 Wave-6 CTR (4 high-impression low-CTR pages) + /question-of-the-day/christmas sprint regression (Item #1169):
// 1) All 5 pages verified for title <=58 chars (absolute, no template suffix), core search term front-loaded,
//    concrete number/Free/Instant/2026 hook, meta description 140-155 chars (no truncation), and concise H1/intro:
//    - /headcanon-generator
//    - /games-that-shaped-me
//    - /last-name-generator
//    - /random-movie-generator
//    - /question-of-the-day/christmas
// 2) Guardrails: Mediavine tag intact, /ads.txt 301 intact (public/ads.txt absent), 0 new pages added.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { load } from "./lib/load-typescript.mjs";

const read = (p) => readFileSync(p, "utf8");

const headcanonsCount = load("src/lib/generators/headcanons.ts").HEADCANONS.length;
const lastNamesMod = load("src/lib/generators/lastNames.ts");
const lastNamesCount = lastNamesMod.LAST_NAMES.length;
const lastNamesOrigins = Object.keys(lastNamesMod.ORIGIN_LABELS).length;
const movieCount = `${Math.floor(load("src/lib/generators/movies.ts").movieStats().total / 50) * 50}+`;
const { CHRISTMAS_QOTD_CONFIG } = load("src/data/seasonalQotd.ts");

const evalTemplate = (tpl, vars) =>
  tpl.replace(/\$\{([^}]+)\}/g, (_, k) => {
    if (!(k in vars)) throw new Error(`Unknown template var: ${k}`);
    return String(vars[k]);
  });

const extractConst = (src, name, vars = {}) => {
  const m = src.match(new RegExp(`const ${name} =\\s*(?:"([^"]+)"|\\n\\s*"([^"]+)"|\`([^\`]+)\`);`, "s"));
  assert.ok(m, `Missing const ${name}`);
  return m[1] ?? m[2] ?? evalTemplate(m[3], vars);
};

const hcSrc = read("src/app/headcanon-generator/page.tsx");
const my9Src = read("src/app/games-that-shaped-me/page.tsx");
const lnSrc = read("src/app/last-name-generator/page.tsx");
const mvSrc = read("src/app/random-movie-generator/page.tsx");
const xmasPageSrc = read("src/app/question-of-the-day/christmas/page.tsx");

assert.match(hcSrc, /title:\s*\{\s*absolute:\s*TITLE\s*\}/, "/headcanon-generator: must use title.absolute");
assert.match(my9Src, /title:\s*\{\s*absolute:\s*TITLE\s*\}/, "/games-that-shaped-me: must use title.absolute");
assert.match(lnSrc, /title:\s*\{\s*absolute:\s*TITLE\s*\}/, "/last-name-generator: must use title.absolute");
assert.match(mvSrc, /title:\s*\{\s*absolute:\s*TITLE\s*\}/, "/random-movie-generator: must use title.absolute");
assert.match(xmasPageSrc, /title:\s*\{\s*absolute:\s*config\.metaTitle\s*\}/, "/question-of-the-day/christmas: must use title.absolute");

const pages = [
  {
    path: "/headcanon-generator",
    title: extractConst(hcSrc, "TITLE", { "HEADCANONS.length": headcanonsCount }),
    desc: extractConst(hcSrc, "DESCRIPTION", { "HEADCANONS.length": headcanonsCount }),
    startsWith: "Headcanon Generator",
    titleHooks: [String(headcanonsCount), "Free", "Any Name"],
    h1Check: () => hcSrc.includes('heading={["Headcanon Generator:", `${HEADCANONS.length} Free Character & OC Ideas`]}'),
  },
  {
    path: "/games-that-shaped-me",
    title: extractConst(my9Src, "TITLE"),
    desc: extractConst(my9Src, "DESCRIPTION"),
    startsWith: "Games That Shaped Me",
    titleHooks: ["Games That Shaped Me", "Free", "3x3 Video Game Grid Maker"],
    h1Check: () => my9Src.includes('heading={["Games That Shaped Me:", "Free 3×3 Video Game Grid Maker"]}'),
  },
  {
    path: "/last-name-generator",
    title: extractConst(lnSrc, "TITLE"),
    desc: extractConst(lnSrc, "DESCRIPTION"),
    startsWith: "Last Name Generator",
    titleHooks: [`${lastNamesCount}`, "Surnames", "Free", "No Sign-Up"],
    descHooks: [`${lastNamesCount}`, `${lastNamesOrigins} origins`, "No sign-up"],
    h1Check: () => lnSrc.includes('heading={["Last Name Generator:", "Free 485+ Random Surnames by Origin & Meaning"]}'),
  },
  {
    path: "/random-movie-generator",
    title: extractConst(mvSrc, "TITLE", { COUNT: movieCount }),
    desc: extractConst(mvSrc, "DESCRIPTION", { COUNT: movieCount }),
    startsWith: "Random Movie Generator",
    // Updated by Item #2234 (2026-12-26) CTR burst: Genre & Streaming hook
    titleHooks: ["Genre & Streaming", "Free", "2026"],
    h1Check: () => mvSrc.includes('heading={["Random Movie", "Generator"]}'),
  },
  {
    path: "/question-of-the-day/christmas",
    title: CHRISTMAS_QOTD_CONFIG.metaTitle,
    desc: CHRISTMAS_QOTD_CONFIG.metaDescription,
    startsWith: "Christmas Question of the Day",
    titleHooks: ["Christmas Edition", "40 Free"],
    h1Check: () =>
      CHRISTMAS_QOTD_CONFIG.title === "Christmas Question of the Day: Christmas Edition (40 Free)" &&
      CHRISTMAS_QOTD_CONFIG.subtitle.length <= 150,
  },
];

const seen = new Set();
for (const p of pages) {
  assert.ok(p.title && p.title.length > 0 && p.title.length <= 58, `${p.path}: title ${p.title?.length}/58: ${p.title}`);
  assert.ok(p.desc && p.desc.length >= 140 && p.desc.length <= 155, `${p.path}: desc ${p.desc?.length}/140-155: ${p.desc}`);
  assert.ok(p.title.startsWith(p.startsWith), `${p.path}: title must start with "${p.startsWith}", got "${p.title}"`);
  for (const hook of p.titleHooks) {
    assert.ok(p.title.includes(hook), `${p.path}: title missing hook "${hook}": ${p.title}`);
  }
  for (const hook of p.descHooks ?? []) {
    assert.ok(p.desc.includes(hook), `${p.path}: desc missing hook "${hook}": ${p.desc}`);
  }
  assert.ok(p.h1Check(), `${p.path}: H1/intro not aligned with Wave-6 spec`);
  const key = p.title.toLowerCase();
  assert.ok(!seen.has(key), `${p.path}: duplicate title "${p.title}"`);
  seen.add(key);
  console.log(`PASS ${p.path}: title=${p.title.length}/58 desc=${p.desc.length}/155`);
}

// Guardrails: Mediavine tag intact, /ads.txt 301 intact.
const layoutSrc = read("src/app/layout.tsx");
assert.ok(
  layoutSrc.includes("//scripts.mediavine.com/tags/51520d4c-eae4-4841-abd8-a6bdbba1f11d.js"),
  "Mediavine script tag must remain intact in src/app/layout.tsx",
);
assert.ok(!existsSync("public/ads.txt"), "public/ads.txt must stay removed so /ads.txt 301 redirect works");
console.log("PASS Wave-6 CTR + Christmas QOTD sprint & Mediavine guardrails verified (5 pages)");
