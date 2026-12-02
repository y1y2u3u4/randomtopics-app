// 2026-12-02 P1 G-02 ES CTR metadata regression:
// 3 untouched high-impression, low-CTR Spanish topic pages tightened to
// rendered title <=58 chars (via title.absolute + seoTitle) and description <=152 chars
// with core CTR keywords preserved:
//   - /es/topics/truth-or-dare-questions
//   - /es/topics/controversial-topics-to-discuss
//   - /es/topics/conversation-starters-for-couples
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { load } from "./lib/load-typescript.mjs";

const read = (p) => readFileSync(p, "utf8");

// Ensure the dynamic ES topic page renders metadata via title.absolute so the root
// template suffix never appends and truncates the optimized title.
const topicPageSrc = read("src/app/es/topics/[slug]/page.tsx");
assert.match(
  topicPageSrc,
  /title:\s*\{\s*absolute:\s*seoTitle\(article\.metaTitle\)\s*\}/,
  "/es/topics/[slug]: must use title.absolute with seoTitle(article.metaTitle)",
);
assert.match(
  topicPageSrc,
  /description:\s*article\.metaDescription/,
  "/es/topics/[slug]: must pass article.metaDescription as metadata.description",
);

const { seoTitle } = load("src/lib/seoTitle.ts");
const { SEO_ARTICLES_ES } = load("src/data/seoContent.es.ts");
const sitemapSrc = read("src/app/sitemap.ts");
assert.ok(sitemapSrc.includes("SEO_ARTICLES_ES"), "src/app/sitemap.ts must include SEO_ARTICLES_ES");

const pages = [
  {
    slug: "truth-or-dare-questions",
    startsWith: "Preguntas de Verdad o Reto:",
    titleMust: ["150 Ideas", "Gratis", "Amigos"],
    descMust: [
      "150 preguntas de Verdad o Reto para amigos, parejas y adolescentes",
      "limpias y atrevidas",
      "generador aleatorio gratis sin registro",
    ],
  },
  {
    slug: "controversial-topics-to-discuss",
    startsWith: "Temas Polémicos para Debatir:",
    titleMust: ["55 Ideas", "Controversiales"],
    descMust: [
      "55 temas polémicos y controversiales para debatir en clase o con amigos",
      "argumentos a favor y en contra",
      "gratis sin registro",
    ],
  },
  {
    slug: "conversation-starters-for-couples",
    startsWith: "Temas de Conversación para Parejas,",
    titleMust: ["Novio o Novia", "(60)"],
    descMust: [
      "60 temas y preguntas para hablar con tu pareja, novio o novia",
      "por chat/WhatsApp o en citas",
      "profundas y divertidas, gratis",
    ],
  },
];

const seenTitles = new Set();

for (const p of pages) {
  const path = `/es/topics/${p.slug}`;
  const article = SEO_ARTICLES_ES.find((a) => a.slug === p.slug);
  assert.ok(article, `${path}: missing article in SEO_ARTICLES_ES`);

  const title = seoTitle(article.metaTitle);
  const description = article.metaDescription;

  assert.ok(title.length > 0 && title.length <= 58, `${path}: rendered title ${title.length}/58: ${title}`);
  assert.ok(!/\|\s*Random\s*Topics/i.test(title), `${path}: rendered title must not include brand suffix: ${title}`);
  assert.ok(description.length > 0 && description.length <= 152, `${path}: desc ${description.length}/152: ${description}`);
  assert.ok(title.startsWith(p.startsWith), `${path}: title must start with "${p.startsWith}", got "${title}"`);

  for (const needle of p.titleMust) {
    assert.ok(title.includes(needle), `${path}: title missing "${needle}": ${title}`);
  }
  for (const needle of p.descMust) {
    assert.ok(
      description.toLowerCase().includes(needle.toLowerCase()),
      `${path}: desc missing "${needle}": ${description}`,
    );
  }

  const key = title.toLowerCase();
  assert.ok(!seenTitles.has(key), `${path}: duplicate title "${title}"`);
  seenTitles.add(key);

  console.log(`PASS ${path}: title=${title.length}/58 desc=${description.length}/152`);
}

console.log("PASS G-02 ES CTR metadata regression (3 ES topic pages: title <=58, desc <=152, core keywords verified)");
