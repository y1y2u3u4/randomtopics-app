// 2026-12-28 Item #2333 — 0-new-page uncooled 6-page dual-engine CTR + Mediavine retention bar regression:
//   1. 6 completely uncooled pages from bing-diff/2026-12-28.md:
//      - /random-food-generator (Bing +100% 22<-11, Google 23; "what should i eat" Bing pos 2.0)
//      - /catchphrase-generator (Dual-engine surge: Google 31<-28, Bing 12<-11)
//      - /es/nombres-de-free-fire (Dual-engine surge: GSC 604<-0 / 15 clicks, Bing 47<-0 / 3 clicks; 75c -> 58c)
//      - /es (ruleta de temas para investigar 36 clicks / temas aleatorios 21 clicks / temas random 7 clicks)
//      - /pt (gerador de temas aleatórios pos 9.9; 67c/175c -> 56c/151c + withSocial + quickLinks + TryNext)
//      - /tr (rastgele konu seçici 36 clicks pos 2.1 + TryNext retention bar on TurkishToolPage)
//   2. Title 50-60c (absolute, no brand suffix), Meta Description 135-158c, native <a href> SSR interlinking,
//      NextGenerator / NextStepRow / TryNext retention bars wired across all 6 pages.
//   3. Strict guardrails: 0 new sitemap URLs (exact parity), 0 AggregateRating, 0 Adsterra/Popunder/YMYL,
//      Mediavine tag intact, public/ads.txt absent, 0 diffs on Wave-45/46, PR #507-#532, #272/#273/#274, /my-9-games.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { execSync } from "node:child_process";
import { renderToStaticMarkup } from "react-dom/server";
import { load } from "./lib/load-typescript.mjs";
import { assertSitemap } from "./lib/assert-sitemap.mjs";

const read = (p) => readFileSync(p, "utf8");
const sitemap = load("src/app/sitemap.ts").default();
assertSitemap(sitemap);
const sitemapSet = new Set(sitemap.map((e) => e.url));

const { FOODS, CUISINES } = load("src/lib/generators/foods.ts");
const { CATCH_CATS, CATCH_TOTAL } = load("src/lib/generators/catchphrase.ts");
const { PT_CONVERSATION, PT_DEBATE, PT_QOTD } = load("src/data/portugueseTopics.ts");
const ptCount = [...PT_CONVERSATION, ...PT_DEBATE, ...PT_QOTD].reduce((n, g) => n + g.topics.length, 0);
const { NEXT_GENERATORS } = load("src/data/nextGenerator.ts");
const { NEXT_STEPS, EXTRA_CATEGORY_FAMILIES } = load("src/data/nextCards.ts");

const PAGES = [
  {
    path: "/random-food-generator",
    file: "src/app/random-food-generator/page.tsx",
    expectedTitle: `What Should I Eat? Random Food Generator: ${FOODS.length} Dinner Ideas`,
    expectedDesc: `What should I eat tonight? 1-click random food generator picks dinner, lunch & meals from ${FOODS.length} dishes (${Object.keys(CUISINES).length} cuisines) + diet filters. Free, no login.`,
    mustLinks: ["/food-wheel", "/random-recipe-generator", "/random-dessert-generator", "/random-cocktail-generator"],
  },
  {
    path: "/catchphrase-generator",
    file: "src/app/catchphrase-generator/page.tsx",
    expectedTitle: `Catchphrase Generator: ${CATCH_TOTAL.toLocaleString("en-US")} Original Catchphrases (Free)`,
    expectedDesc: `Free catchphrase generator: roll 10 of ${CATCH_TOTAL.toLocaleString("en-US")} original lines in ${CATCH_CATS.length} styles (hero, villain, funny, streamer, motto & brand slogan). 1 click, no signup.`,
    mustLinks: ["/character-name-generator", "/superhero-character-builder", "/random-superpower-generator", "/username-generator", "/band-name-generator"],
  },
  {
    path: "/es/nombres-de-free-fire",
    file: "src/app/es/nombres-de-free-fire/page.tsx",
    expectedTitle: "Nombres para Free Fire: Letras y Símbolos (Copiar y Pegar)",
    expectedDesc: "Generador gratis de nombres para Free Fire con letras bonitas y símbolos (꧁༒, ★, ツ, 亗): 7 estilos Pro, Clan y Tryhard, límite 12 letras, sin registro.",
    mustLinks: ["/es/generador-de-apellidos", "/es/generador-de-equipos-aleatorios", "/es/ruleta-de-nombres", "/es/ruleta-de-numeros", "/es/spin-the-wheel"],
  },
  {
    path: "/es",
    file: "src/app/es/page.tsx",
    expectedTitle: "Generador de Temas Aleatorios: Ruleta y 500+ Temas al Azar",
    expectedDesc: "Generador y ruleta de temas aleatorios, temas random y temas al azar en 1 clic: 500+ ideas para investigar, exponer, debatir o conversar. Sin registro.",
    mustLinks: ["/es/spin-the-wheel", "/es/generador-de-temas-para-investigar", "/es/nombres-de-free-fire", "/es/ruleta-de-numeros"],
  },
  {
    path: "/pt",
    file: "src/app/pt/page.tsx",
    expectedTitle: `Gerador de Temas Aleatórios: ${ptCount} Temas Grátis (1 Clique)`,
    expectedDesc: `Gerador de temas aleatórios grátis em português: sorteie ${ptCount} temas para conversar, debater, apresentar ou escrever sem repetir. 1 clique, sem cadastro.`,
    mustLinks: ["/pt/roleta-de-temas", "/pt/pergunta-do-dia", "/pt/voce-prefere", "/pt/temas-para-conversar", "/pt/temas-para-debate"],
  },
  {
    path: "/tr",
    file: "src/app/tr/page.tsx",
    expectedTitle: "Rastgele Konu Seçici: 72 Türkçe Konu & Çark (Tek Tıkla)",
    expectedDesc: "Ücretsiz rastgele konu seçici ve çark: tek tıkla 72 Türkçe sohbet, münazara, sunum ve araştırma konusu çek. 6 kategori, tekrarsız deste, kayıt yok.",
    mustLinks: ["/tr/rastgele-konu-carki", "/tr/bu-mu-su-mu", "/tr/gunun-sorusu", "/tr/hangisini-tercih-edersin", "/tr/1-dakika-konusma-konulari"],
  },
];

const BANNED = /AggregateRating|adsterra|popunder|adsbygoogle|doubleclick\.net|googlesyndication|investment advice|tax advice|mortgage rate/i;
const seenTitles = new Set();

for (const p of PAGES) {
  const mod = load(p.file);
  const title = mod.metadata?.title?.absolute;
  const desc = mod.metadata?.description;
  assert.equal(title, p.expectedTitle, `${p.path}: title mismatch`);
  assert.equal(desc, p.expectedDesc, `${p.path}: desc mismatch`);
  assert.ok(title.length >= 50 && title.length <= 60, `${p.path}: title len=${title.length} outside 50-60`);
  assert.ok(desc.length >= 135 && desc.length <= 158, `${p.path}: desc len=${desc.length} outside 135-158`);
  assert.ok(!title.includes("| Random Topics") && !title.includes("| RandomTopics"), `${p.path}: brand suffix not allowed`);
  assert.ok(!seenTitles.has(title.toLowerCase()), `Duplicate title: ${title}`);
  seenTitles.add(title.toLowerCase());
  assert.ok(sitemapSet.has(`https://randomtopics.app${p.path}`), `${p.path}: missing from sitemap`);

  const src = read(p.file);
  assert.doesNotMatch(src, BANNED, `${p.path}: forbidden token in source`);

  const html = renderToStaticMarkup(mod.default());
  assert.doesNotMatch(html, /AggregateRating/i, `${p.path}: AggregateRating in rendered HTML`);
  for (const href of p.mustLinks) {
    assert.ok(html.includes(`href="${href}"`), `${p.path}: missing SSR link ${href}`);
  }
  console.log(`PASS ${p.path}: title=${title.length}c desc=${desc.length}c (${p.mustLinks.length} SSR links)`);
}

// 2. Retention bars wired for Mediavine PV/visit lift
assert.deepEqual(
  NEXT_GENERATORS["/random-food-generator"]?.map((c) => c.href),
  ["/food-wheel", "/random-recipe-generator", "/random-dessert-generator"],
  "/random-food-generator NextGenerator cards missing",
);
assert.deepEqual(
  NEXT_GENERATORS["/catchphrase-generator"]?.map((c) => c.href),
  ["/character-name-generator", "/random-superpower-generator", "/username-generator"],
  "/catchphrase-generator NextGenerator cards missing",
);
assert.equal(NEXT_STEPS["/random-food-generator"]?.next.href, "/food-wheel", "/random-food-generator NextStep missing");
assert.ok(
  EXTRA_CATEGORY_FAMILIES.some((f) => f.some((x) => x.href === "/random-food-generator") && f.some((x) => x.href === "/food-wheel")),
  "Food & Drink EXTRA_CATEGORY_FAMILIES missing",
);

const catchSrc = read("src/app/catchphrase-generator/page.tsx");
assert.ok(!catchSrc.includes("next/link"), "/catchphrase-generator must use native <a href>");
assert.ok(catchSrc.includes("compactHeroOnMobile"), "/catchphrase-generator must set compactHeroOnMobile");

const ptHtml = renderToStaticMarkup(load("src/app/pt/page.tsx").default());
assert.ok(ptHtml.includes('data-play-next="cards"'), "/pt must render SSR PlayNextCards retention bar");
assert.ok(ptHtml.includes("Experimente também"), "/pt must render SSR TryNext chips");

const trHtml = renderToStaticMarkup(load("src/app/tr/page.tsx").default());
assert.ok(trHtml.includes('data-play-next="cards"'), "/tr must render SSR PlayNextCards retention bar");
assert.ok(trHtml.includes("Sırada bunlar var"), "/tr must render SSR TryNext chips");

const esHtml = renderToStaticMarkup(load("src/app/es/page.tsx").default());
assert.ok(esHtml.includes('data-play-next="cards"'), "/es must render SSR PlayNextCards retention bar");
assert.ok(esHtml.includes("Prueba también"), "/es must render SSR TryNext chips");

// 3. Cooldown & occupied pages protection vs origin/main
const cooldownPrefixes = [
  "src/app/yo-mama-randomizer/",
  "src/app/wheel-of-names/",
  "src/app/speech/",
  "src/app/coin-flip/",
  "src/app/wu-tang-name-generator/",
  "src/app/charades/",
  "src/app/nickname-generator/",
  "src/app/question-of-the-day/",
  "src/app/last-name-generator/",
  "src/app/es/conversation/",
  "src/app/random-country-generator/",
  "src/app/random-word-generator/",
  "src/app/headcanon-generator/",
  "src/app/german-name-generator/",
  "src/app/topics/random-questions-to-ask-friends/",
  "src/app/research-topic-generator/",
  "src/app/my-9-characters/",
  "src/app/random-marvel-character-generator/",
  "src/app/random-website-generator/",
  "src/app/family-feud-game-maker/",
  "src/app/fr/idees-de-mime/",
  "src/app/classroom-noise-monitor/",
  "src/app/essay-topic-generator/",
  "src/app/free-fire-name-generator/",
  "src/app/pictionary-words/",
  "src/app/es/ideas-para-dibujar/",
  "src/app/stylish-name-generator/",
  "src/app/2027-bingo-card/",
  "src/app/word-of-the-year-generator/",
  "src/app/will-you-be-my-valentine/",
  "src/app/super-bowl-bingo/",
  "src/app/super-bowl-squares/",
  "src/app/random-movie-generator/",
  "src/app/es/ruleta-de-letras/",
  "src/app/aesthetic-bio-maker/",
  "src/app/my-9-grid/",
  "src/app/my-9-anime/",
  "src/app/hieroglyphics-translator/",
  "src/app/2027-prediction-generator/",
  "src/app/new-year-trivia-generator/",
  "src/app/random-superpower-generator/",
  "src/app/moral-dilemma-examples/",
  "src/app/xbox-username-generator/",
  "src/app/tarkov-random-weapon-generator/",
  "src/app/instagram-giveaway-picker/",
  "src/app/superhero-character-builder/",
  "src/app/oscar-ballot/",
  "src/app/march-madness-bracket-generator/",
  "src/app/old-english-translator/",
  "src/app/old-norse-translator/",
  "src/app/fantasy-world-generator/",
  "src/app/es/question-generator/",
  "src/app/journal-prompts/",
  "src/app/trivia-questions/",
  "src/app/fantasy-map-maker/",
  "src/app/writing/",
  "src/app/spin-the-bottle/",
  "src/app/my-9-games/",
  "src/app/games-that-shaped-me/",
];
try {
  const diffFiles = execSync("git diff --name-only origin/main", { encoding: "utf8" }).split("\n").filter(Boolean);
  for (const df of diffFiles) {
    for (const cp of cooldownPrefixes) {
      assert.ok(!df.startsWith(cp), `Cooldown/occupied file modified: ${df} (rule: ${cp})`);
    }
  }
} catch (err) {
  if (!String(err.message).includes("unknown revision")) throw err;
}

// 4. Mediavine + ads.txt guardrails
const layoutSrc = read("src/app/layout.tsx");
assert.ok(layoutSrc.includes("//scripts.mediavine.com/tags/51520d4c-eae4-4841-abd8-a6bdbba1f11d.js"), "Mediavine script missing");
assert.ok(!existsSync("public/ads.txt"), "public/ads.txt must stay absent");

console.log(`PASS Item #2333: 6 uncooled pages CTR + retention bars verified (sitemap=${sitemap.length}, 0 new URLs, 0 cooldown diffs, Mediavine intact)`);
