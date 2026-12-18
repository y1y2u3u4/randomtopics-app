// 2026-12-16 Item #1616 Mediavine Wave-3 CTR & bidirectional interlinking regression (0 new pages):
// 1) All 4 high-impression low-CTR / seasonal pages verified for exact front-loaded US Google & Bing query,
//    <=58 char absolute title with strong CTR hooks, <=152 char meta description, aligned H1 & hero value prop,
//    expanded FAQ + FAQPage JSON-LD, and fresh modified date:
//    - /last-name-generator
//    - /topics/random-questions-to-ask-friends
//    - /random-object-generator
//    - /question-of-the-day/christmas
// 2) Bidirectional internal links between these 4 pages and high-traffic related hubs verified.
// 3) Guardrails: 0 new pages/routes, Mediavine tag + CLS reservation (xl:max-w-[calc(100%-332px)]) intact,
//    canonical & hreflang intact, /ads.txt 301 intact, 0 popunder/Adsterra.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { load } from "./lib/load-typescript.mjs";

const read = (p) => readFileSync(p, "utf8");

const lastNamesMod = load("src/lib/generators/lastNames.ts");
const { SEO_ARTICLES } = load("src/data/seoContent.ts");
const { seoTitle } = load("src/lib/seoTitle.ts");
const { pickerItems } = load("src/data/randomPickers.ts");
const { CHRISTMAS_QOTD_CONFIG } = load("src/data/seasonalQotd.ts");
const { articleToPages } = load("src/data/internalLinks.ts");
const { NEXT_STEPS, SCENES } = load("src/data/nextCards.ts");

assert.equal(lastNamesMod.LAST_NAMES.length, 485, "LAST_NAMES pool must remain 485");
assert.equal(Object.keys(lastNamesMod.ORIGIN_LABELS).length, 22, "ORIGIN_LABELS must remain 22");
assert.equal(pickerItems("object").length, 72, "random-object-generator pool must remain 72");
assert.equal(CHRISTMAS_QOTD_CONFIG.items.length, 40, "christmas QOTD pool must remain 40");

const extractConst = (src, name) => {
  const m = src.match(new RegExp(`const ${name} =\\s*(?:"([^"]+)"|\\n\\s*"([^"]+)");`, "s"));
  assert.ok(m, `Missing const ${name}`);
  return m[1] ?? m[2];
};

const lnSrc = read("src/app/last-name-generator/page.tsx");
const friendsArticle = SEO_ARTICLES.find((a) => a.slug === "random-questions-to-ask-friends");
assert.ok(friendsArticle, "Missing random-questions-to-ask-friends article");
const pickerSrc = read("src/components/RandomPickerPage.tsx");
const objectLine = pickerSrc.split("\n").find((l) => l.includes('slug:"random-object-generator"'));
assert.ok(objectLine, "Missing object entry in RandomPickerPage.tsx");
const xmasPageSrc = read("src/app/question-of-the-day/christmas/page.tsx");
const topicsPageSrc = read("src/app/topics/[slug]/page.tsx");

// Shared shell + Mediavine CLS guardrails
for (const shellFile of [
  "src/components/generators/GeneratorPageShell.tsx",
  "src/components/RandomPickerPage.tsx",
  "src/components/PremiumCollectionPage.tsx",
]) {
  const s = read(shellFile);
  assert.ok(s.includes("TOOL_DESKTOP_SHELL_CLASS"), `${shellFile}: missing TOOL_DESKTOP_SHELL_CLASS`);
  assert.ok(s.includes("xl:max-w-[calc(100%-332px)]"), `${shellFile}: missing PR #419 CLS column reservation`);
  assert.ok(s.includes("<ToolSidebar"), `${shellFile}: missing <ToolSidebar>`);
  assert.ok(s.includes("<FaqSchema"), `${shellFile}: missing <FaqSchema>`);
  assert.ok(s.includes("getMainSemanticClassName"), `${shellFile}: missing Mediavine semantic main class`);
}

// Canonical & hreflang guardrails
assert.ok(lnSrc.includes("alternates: { canonical: PATH, languages: hreflangAlternates(PATH) }"), "/last-name-generator: canonical/hreflang must stay intact");
assert.ok(topicsPageSrc.includes("canonical: `/topics/${article.slug}`"), "/topics/[slug]: canonical must stay intact");
assert.ok(topicsPageSrc.includes("languages: hreflangAlternates(`/topics/${article.slug}`)"), "/topics/[slug]: hreflang must stay intact");
assert.ok(pickerSrc.includes("alternates:{canonical:path,languages:hreflangAlternates(path)}"), "/random-object-generator: canonical/hreflang must stay intact");
assert.ok(xmasPageSrc.includes("alternates: { canonical: config.path }"), "/question-of-the-day/christmas: canonical must stay intact");

const pages = [
  {
    path: "/last-name-generator",
    title: extractConst(lnSrc, "TITLE"),
    desc: extractConst(lnSrc, "DESCRIPTION"),
    startsWith: "Random Last Name Generator:",
    titleHooks: ["485+", "Real Surnames", "No Signup"],
    descHooks: ["random last name generator", "485+", "22 origins", "meanings", "no signup"],
    extraCheck: () =>
      lnSrc.includes('heading={["Instant Random Last Name Generator:", "485+ Real Surnames & Meanings"]}') &&
      lnSrc.includes("compactHeroOnMobile") &&
      lnSrc.includes('updated="2026-12-18"') &&
      lnSrc.includes("Can I generate a full first and last name together?"),
  },
  {
    path: "/topics/random-questions-to-ask-friends",
    title: seoTitle(friendsArticle.metaTitle),
    desc: friendsArticle.metaDescription,
    startsWith: "Random Questions to Ask Your Friends",
    titleHooks: ["Funny, Deep & Weird"],
    descHooks: ["70 funny, deep & weird random questions to ask your friends", "instant generator", "PDF", "no signup"],
    extraCheck: () =>
      friendsArticle.heroTitle.includes("Random Questions to Ask Your Friends") &&
      friendsArticle.heroTitle.includes("70") &&
      Boolean(friendsArticle.directAnswer && friendsArticle.directAnswer.length > 80) &&
      friendsArticle.lastModified === "2026-12-18" &&
      friendsArticle.faq.length >= 9 &&
      topicsPageSrc.includes('"random-questions-to-ask-friends": {'),
  },
  {
    path: "/random-object-generator",
    title: objectLine.match(/title:"([^"]+)"/)?.[1],
    desc: objectLine.match(/description:"([^"]+)"/)?.[1],
    startsWith: "Random Object Generator:",
    titleHooks: ["Free Random Thing Picker", "72"],
    descHooks: ["1–10", "72 items", "6 categories", "Pictionary", "no login"],
    extraCheck: () =>
      objectLine.includes('h1:"Random Object Generator: 72 Free Things (Thing Picker)"') &&
      objectLine.includes("Can I use this random object generator for drawing, Pictionary, or classroom games?") &&
      objectLine.includes("Which object categories can I filter by?") &&
      pickerSrc.includes("<FaqSchema"),
  },
  {
    path: "/question-of-the-day/christmas",
    title: CHRISTMAS_QOTD_CONFIG.metaTitle,
    desc: CHRISTMAS_QOTD_CONFIG.metaDescription,
    startsWith: "Question of the Day: Christmas Edition",
    titleHooks: ["Christmas Edition", "40", "Free", "No Login"],
    descHooks: ["Christmas question of the day", "Christmas edition", "40 free printable prompts", "classroom", "parties", "work", "no login"],
    extraCheck: () =>
      CHRISTMAS_QOTD_CONFIG.title === "Question of the Day: Christmas Edition (40 Free Prompts)" &&
      CHRISTMAS_QOTD_CONFIG.updated === "2026-12-18" &&
      CHRISTMAS_QOTD_CONFIG.faq.length >= 12 &&
      CHRISTMAS_QOTD_CONFIG.faq.some((f) => f.question.includes("Christmas Edition")) &&
      CHRISTMAS_QOTD_CONFIG.faq.some((f) => f.question.toLowerCase().includes("printable")) &&
      xmasPageSrc.includes('"question of the day christmas edition"'),
  },
];

const seen = new Set();
for (const p of pages) {
  assert.ok(p.title && p.title.length >= 50 && p.title.length <= 58, `${p.path}: title ${p.title?.length}/50-58: ${p.title}`);
  assert.ok(p.desc && p.desc.length >= 140 && p.desc.length <= 152, `${p.path}: desc ${p.desc?.length}/140-152: ${p.desc}`);
  assert.ok(p.title.startsWith(p.startsWith), `${p.path}: title must start with "${p.startsWith}", got "${p.title}"`);
  assert.ok(!p.title.includes("| RandomTopics") && !p.title.includes("| Random Topics"), `${p.path}: must not append brand suffix`);
  for (const h of p.titleHooks) assert.ok(p.title.includes(h), `${p.path}: title missing "${h}" -> ${p.title}`);
  for (const h of p.descHooks) assert.ok(p.desc.toLowerCase().includes(h.toLowerCase()), `${p.path}: desc missing "${h}" -> ${p.desc}`);
  assert.ok(p.extraCheck(), `${p.path}: H1 / hero / FAQ / schema check failed`);
  const key = p.title.toLowerCase();
  assert.ok(!seen.has(key), `${p.path}: duplicate title "${p.title}"`);
  seen.add(key);
  console.log(`PASS ${p.path}: title=${p.title.length}/58 desc=${p.desc.length}/152`);
}

// Bidirectional internal link checks
// 1) /last-name-generator <-> /character-name-generator & /surname-generator
assert.ok(lnSrc.includes('href: "/character-name-generator"'), "/last-name-generator -> /character-name-generator");
assert.ok(lnSrc.includes('href: "/surname-generator"'), "/last-name-generator -> /surname-generator");
assert.ok(read("src/app/character-name-generator/page.tsx").includes('"/last-name-generator"'), "/character-name-generator -> /last-name-generator");
assert.ok(NEXT_STEPS["/last-name-generator"], "NEXT_STEPS must include /last-name-generator");

// 2) /topics/random-questions-to-ask-friends <-> /most-likely-to, /would-you-rather, /friends-wrapped
assert.ok(friendsArticle.relatedLinks.some((l) => l.href === "/most-likely-to"), "friends -> /most-likely-to");
assert.ok(articleToPages["random-questions-to-ask-friends"].tools?.some((t) => t.href === "/would-you-rather"), "friends tools -> /would-you-rather");
assert.ok(read("src/app/most-likely-to/page.tsx").includes('"/topics/random-questions-to-ask-friends"'), "/most-likely-to -> friends");
assert.ok(SCENES.some((s) => s.scene === "party" && s.members.includes("/topics/random-questions-to-ask-friends")), "party scene includes friends");
assert.ok(NEXT_STEPS["/topics/random-questions-to-ask-friends"], "NEXT_STEPS must include friends");

// 3) /random-object-generator <-> /pictionary-word-generator, /random-word-generator, /random-noun-generator, /random-drawing-generator
for (const href of ["/random-drawing-generator", "/pictionary-word-generator", "/random-word-generator", "/random-noun-generator", "/charades"]) {
  assert.ok(pickerSrc.includes(`"${href}"`), `/random-object-generator -> ${href}`);
}
for (const file of [
  "src/app/random-drawing-generator/page.tsx",
  "src/app/pictionary-word-generator/page.tsx",
  "src/app/random-word-generator/page.tsx",
  "src/app/random-noun-generator/page.tsx",
]) {
  assert.ok(read(file).includes('"/random-object-generator"'), `${file} -> /random-object-generator`);
}
assert.ok(NEXT_STEPS["/random-object-generator"], "NEXT_STEPS must include /random-object-generator");

// 4) /question-of-the-day/christmas <-> /christmas-name-generator, /charades/christmas, /secret-santa-generator
assert.ok(CHRISTMAS_QOTD_CONFIG.relatedLinks.some((l) => l.href === "/christmas-name-generator"), "xmas QOTD -> /christmas-name-generator");
assert.ok(CHRISTMAS_QOTD_CONFIG.relatedLinks.some((l) => l.href === "/question-of-the-day/december"), "xmas QOTD -> /question-of-the-day/december");
assert.equal(
  new Set(CHRISTMAS_QOTD_CONFIG.relatedLinks.map((l) => l.href)).size,
  CHRISTMAS_QOTD_CONFIG.relatedLinks.length,
  "xmas QOTD relatedLinks must be deduplicated",
);
assert.ok(read("src/app/christmas-name-generator/page.tsx").includes('"/question-of-the-day/christmas"'), "/christmas-name-generator -> xmas QOTD");

// Mediavine + ads.txt guardrails
const layoutSrc = read("src/app/layout.tsx");
assert.ok(
  layoutSrc.includes("//scripts.mediavine.com/tags/51520d4c-eae4-4841-abd8-a6bdbba1f11d.js"),
  "Mediavine script tag must remain intact in src/app/layout.tsx",
);
assert.ok(!/adsterra|popunder/i.test(layoutSrc), "No Adsterra/Popunder allowed in layout.tsx");
assert.ok(!existsSync("public/ads.txt"), "public/ads.txt must stay absent so /ads.txt 301 redirect works");

console.log("PASS Item #1616 Wave-3 4-page CTR, FAQ schema, bidirectional links & Mediavine guardrails verified");
