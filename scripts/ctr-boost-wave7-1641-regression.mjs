// 2026-12-17 Item #1641 Mediavine Wave-7 EN 0-new-page CTR rescue regression:
// 1) All 4 high-impression low-CTR English pages verified for exact front-loaded US search intent,
//    50-58 char absolute title (no brand suffix), 140-152 char meta description (<=148 for object),
//    strong CTR differentiators (Instant / Free / No Sign-up / Copyable / Filterable), aligned H1,
//    high-match above-the-fold intro, expanded FAQ + FAQPage JSON-LD, and fresh modified date:
//    - /last-name-generator
//    - /topics/random-questions-to-ask-friends
//    - /random-object-generator
//    - /random-person-generator
// 2) Guardrails: 0 new pages/routes, Mediavine tag + PR #419 CLS reservation intact,
//    canonical & hreflang intact, /ads.txt 301 intact, 0 popunder/Adsterra.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { load } from "./lib/load-typescript.mjs";

const read = (p) => readFileSync(p, "utf8");

const lastNamesMod = load("src/lib/generators/lastNames.ts");
const { SEO_ARTICLES } = load("src/data/seoContent.ts");
const { seoTitle } = load("src/lib/seoTitle.ts");
const { pickerItems } = load("src/data/randomPickers.ts");
const { JOBS } = load("src/lib/generators/randomPerson.ts");

assert.equal(lastNamesMod.LAST_NAMES.length, 485, "LAST_NAMES pool must remain 485");
assert.equal(Object.keys(lastNamesMod.ORIGIN_LABELS).length, 22, "ORIGIN_LABELS must remain 22");
assert.equal(pickerItems("object").length, 72, "random-object-generator pool must remain 72");
assert.equal(JOBS.length, 82, "random-person-generator JOBS pool must remain 82");

const extractConst = (src, name, vars = {}) => {
  const m = src.match(new RegExp(`const ${name} =\\s*(?:"([^"]+)"|\\n\\s*"([^"]+)"|\`([^\`]+)\`);`, "s"));
  assert.ok(m, `Missing const ${name}`);
  const raw = m[1] ?? m[2] ?? m[3];
  return raw.replace(/\$\{([^}]+)\}/g, (_, k) => {
    if (!(k in vars)) throw new Error(`Unknown template var: ${k}`);
    return String(vars[k]);
  });
};

const lnSrc = read("src/app/last-name-generator/page.tsx");
const friendsArticle = SEO_ARTICLES.find((a) => a.slug === "random-questions-to-ask-friends");
assert.ok(friendsArticle, "Missing random-questions-to-ask-friends in SEO_ARTICLES");
assert.equal(
  friendsArticle.sections.reduce((n, s) => n + s.items.length, 0),
  70,
  "random-questions-to-ask-friends count must remain 70",
);
const pickerSrc = read("src/components/RandomPickerPage.tsx");
const objectLine = pickerSrc.split("\n").find((l) => l.includes('slug:"random-object-generator"'));
assert.ok(objectLine, "Missing object entry in RandomPickerPage.tsx");
const personSrc = read("src/app/random-person-generator/page.tsx");
const topicsPageSrc = read("src/app/topics/[slug]/page.tsx");

// Shared shell + Mediavine CLS guardrails
for (const shellFile of [
  "src/components/generators/GeneratorPageShell.tsx",
  "src/components/RandomPickerPage.tsx",
]) {
  const s = read(shellFile);
  assert.ok(s.includes("TOOL_DESKTOP_SHELL_CLASS"), `${shellFile}: missing TOOL_DESKTOP_SHELL_CLASS`);
  assert.ok(s.includes("xl:max-w-[calc(100%-332px)]"), `${shellFile}: missing PR #419 CLS column reservation`);
  assert.ok(s.includes("<ToolSidebar"), `${shellFile}: missing <ToolSidebar>`);
  assert.ok(s.includes("<FaqSchema"), `${shellFile}: missing <FaqSchema>`);
  assert.ok(s.includes("getMainSemanticClassName"), `${shellFile}: missing Mediavine semantic main class`);
}

// Canonical & hreflang guardrails
assert.ok(lnSrc.includes("alternates: { canonical: PATH, languages: hreflangAlternates(PATH) }"), "/last-name-generator canonical/hreflang");
assert.ok(personSrc.includes("alternates: { canonical: PATH, languages: hreflangAlternates(PATH) }"), "/random-person-generator canonical/hreflang");
assert.ok(pickerSrc.includes("alternates:{canonical:path,languages:hreflangAlternates(path)}"), "/random-object-generator canonical/hreflang");
assert.ok(topicsPageSrc.includes("canonical: `/topics/${article.slug}`"), "/topics/[slug] canonical");
assert.ok(topicsPageSrc.includes("languages: hreflangAlternates(`/topics/${article.slug}`)"), "/topics/[slug] hreflang");

const pages = [
  {
    path: "/last-name-generator",
    title: extractConst(lnSrc, "TITLE"),
    desc: extractConst(lnSrc, "DESCRIPTION"),
    maxDesc: 152,
    startsWith: "Random Last Name Generator:",
    titleHooks: ["485+", "Real Surnames", "No Signup"],
    descHooks: ["Instant random last name generator", "485+", "22 origins", "Irish, Italian, Japanese", "no signup"],
    extraCheck: () =>
      lnSrc.includes('heading={["Instant Random Last Name Generator:", "485+ Real Surnames & Meanings"]}') &&
      lnSrc.includes("compactHeroOnMobile") &&
      lnSrc.includes('updated="2026-12-18"') &&
      lnSrc.includes("Can I filter random last names by origin and copy them without signing up?"),
  },
  {
    path: "/topics/random-questions-to-ask-friends",
    title: seoTitle(friendsArticle.metaTitle),
    desc: friendsArticle.metaDescription,
    maxDesc: 152,
    startsWith: "Random Questions to Ask Your Friends",
    titleHooks: ["Funny, Deep & Weird"],
    descHooks: ["70 funny, deep & weird random questions to ask your friends", "instant generator", "1-click next question", "PDF", "no signup"],
    extraCheck: () =>
      friendsArticle.heroTitle === "70 Funny, Deep & Weird Random Questions to Ask Your Friends" &&
      friendsArticle.heroSubtitle.includes("no signup") &&
      friendsArticle.lastModified === "2026-12-18" &&
      friendsArticle.faq.length >= 9 &&
      friendsArticle.faq.some((f) => f.question.includes("filter these friend questions by vibe and copy")),
  },
  {
    path: "/random-object-generator",
    title: objectLine.match(/title:"([^"]+)"/)?.[1],
    desc: objectLine.match(/description:"([^"]+)"/)?.[1],
    maxDesc: 148,
    startsWith: "Random Object Generator:",
    titleHooks: ["Free Random Thing Picker", "72"],
    descHooks: ["Free random object & random thing generator", "1–10", "72 items", "6 categories", "Pictionary", "no repeats", "no login"],
    extraCheck: () =>
      objectLine.includes('h1:"Random Object Generator: 72 Free Things (Thing Picker)"') &&
      objectLine.includes("Gimme a random object") &&
      objectLine.includes("Can I copy random objects in bulk with no login?"),
  },
  {
    path: "/random-person-generator",
    title: extractConst(personSrc, "TITLE", { "JOBS.length": JOBS.length }),
    desc: extractConst(personSrc, "DESCRIPTION", { "JOBS.length": JOBS.length }),
    maxDesc: 152,
    startsWith: "Random Person Generator:",
    titleHooks: ["Name, Age, Look", `${JOBS.length} Jobs`, "Free"],
    descHooks: ["Generate a random person", "1–20 people", `${JOBS.length} jobs`, "Filter genre, age & gender", "1-click copy", "no login"],
    extraCheck: () =>
      personSrc.includes('heading={["Random Person Generator:", `Name, Age, Look & ${JOBS.length} Jobs`]}') &&
      personSrc.includes("compactHeroOnMobile") &&
      personSrc.includes('updated="2026-12-18"') &&
      personSrc.includes("Can I copy or share generated random person profiles without signing up?"),
  },
];

const seen = new Set();
for (const p of pages) {
  assert.ok(p.title && p.title.length >= 50 && p.title.length <= 58, `${p.path}: title ${p.title?.length}/50-58: ${p.title}`);
  assert.ok(p.desc && p.desc.length >= 140 && p.desc.length <= p.maxDesc, `${p.path}: desc ${p.desc?.length}/140-${p.maxDesc}: ${p.desc}`);
  assert.ok(p.title.startsWith(p.startsWith), `${p.path}: title must start with "${p.startsWith}", got "${p.title}"`);
  assert.ok(!p.title.includes("| RandomTopics") && !p.title.includes("| Random Topics"), `${p.path}: must not append brand suffix`);
  for (const h of p.titleHooks) assert.ok(p.title.includes(h), `${p.path}: title missing "${h}" -> ${p.title}`);
  for (const h of p.descHooks) assert.ok(p.desc.toLowerCase().includes(h.toLowerCase()), `${p.path}: desc missing "${h}" -> ${p.desc}`);
  assert.ok(p.extraCheck(), `${p.path}: H1 / hero / FAQ / schema check failed`);
  const key = p.title.toLowerCase();
  assert.ok(!seen.has(key), `${p.path}: duplicate title "${p.title}"`);
  seen.add(key);
  console.log(`PASS ${p.path}: title=${p.title.length}/58 desc=${p.desc.length}/${p.maxDesc}`);
}

// Mediavine + ads.txt guardrails
const layoutSrc = read("src/app/layout.tsx");
assert.ok(
  layoutSrc.includes("//scripts.mediavine.com/tags/51520d4c-eae4-4841-abd8-a6bdbba1f11d.js"),
  "Mediavine script tag must remain intact in src/app/layout.tsx",
);
assert.ok(!/adsterra|popunder/i.test(layoutSrc), "No Adsterra/Popunder allowed in layout.tsx");
assert.ok(!existsSync("public/ads.txt"), "public/ads.txt must stay absent so /ads.txt 301 redirect works");

console.log("PASS Item #1641 Wave-7 EN 4-page 0-new-page CTR rescue & Mediavine guardrails verified");
