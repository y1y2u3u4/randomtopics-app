import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { load } from "./lib/load-typescript.mjs";
import { renderToStaticMarkup as render } from "react-dom/server";

const cache = new Map();
const targets = [
  ["charades", "character-name-generator", "charades generator"],
  ["last-name-generator", "fantasy-name-generator", "last name generator"],
  ["random-country-generator", "random-team-generator", "random country generator"],
  ["es/ruleta-de-letras", "es/debate", "ruleta de letras"],
  ["es/conversation", "es/would-you-rather", "temas de conversación"],
];
const page = path => load(`src/app/${path}/page.tsx`, {}, cache);
const plain = html => html.replace(/<[^>]+>/g, "").replaceAll("&amp;", "&").trim();
const h1 = html => plain(html.match(/<h1\b[^>]*>(.*?)<\/h1>/s)[1]);

// Rendered from origin/main 659f6b0e before content changes, including the three other cooled pages and all sources.
const baseline = {
  "charades": [
    "Charades Generator: 621 Free Words, Timer & Printable, No Sign-Up",
    "Instant free charades generator: 621 actable words in 13 categories (kids & adults) with hide-word timer, team scores & printable cards. No login.",
    "Charades Generator: 621 Free Random Words"
  ],
  "last-name-generator": [
    "Last Name Generator: 485 Real Surnames & Meanings (Free)",
    "Free last name generator: roll 1–20 of 485 real surnames across 22 origins (Irish, Italian, Japanese & more) with meanings & 1-click copy. No login.",
    "Last Name Generator: Free 485+ Random Surnames by Origin & Meaning"
  ],
  "random-country-generator": [
    "Random Country Generator: Pick 1–20 of 195 Flags (Free)",
    "Free random country generator: pick 1–20 of 195 UN countries in 1 click with flag, capital, world map & 6-continent filter. No repeats, no login.",
    "Random Country Generator: Pick 1–20 of 195 Countries, Flags & Map"
  ],
  "es/ruleta-de-letras": [
    "Ruleta de Letras: Abecedario para Basta y Stop (Gratis)",
    "Ruleta de letras del abecedario con Ñ gratis online. Gira para jugar Basta, Stop o Tutti Frutti, quita letras repetidas y comparte enlace sin registro.",
    "Ruleta de letras"
  ],
  "es/conversation": [
    "Temas de Conversación: 320 Ideas para Hablar Hoy (Gratis)",
    "Generador de temas de conversación gratis con 320 preguntas en 16 categorías para amigos, pareja, citas o WhatsApp. Copia al instante, sin registro.",
    "Temas de Conversación Gratis: 320 Ideas para Hablar"
  ],
  "speech": [
    "Speech Topic Generator: 296 Free Instant Topics + Timer, No Sign-Up",
    "Instant free speech topic generator: get 1–10 of 296 impromptu, persuasive & informative topics in 1 click—with 3-point outlines & timer. No login.",
    "Speech Topic Generator: 296 Free Instant Topics & Timer"
  ],
  "yo-mama-randomizer": [
    "Yo Mama Randomizer: Spin 648 Funny Jokes Free (1-Click)",
    "Spin this free yo mama randomizer & joke generator: 72 clean funny jokes or 576 absurd remixes in 6 themes—1-click copy, no repeats, no login.",
    "Yo Mama Randomizer: Spin 648 Clean & Funny Jokes"
  ],
  "wu-tang-name-generator": [
    "Wu Tang Name Generator: Classic Wu-Tang Clan Name (Free)",
    "Free instant Wu Tang Clan name generator: type any name for a classic 90s kung-fu rap alias (25,500 combos), 1-click copy & PNG card. No login.",
    "Wu Tang Name Generator: Free Classic Wu-Tang Clan Name (1-Click Copy)"
  ],
  "character-name-generator": [
    "Character Name Generator: 432+ Names by Genre (Free)",
    "Free character name generator: 432+ first names & 275+ surnames with meanings for fantasy, sci-fi, modern & historical stories. Filter by gender.",
    "Character Name Generator"
  ],
  "fantasy-name-generator": [
    "Fantasy Name Generator: Elf, Dwarf, Orc & D&D RPG (Free)",
    "Free fantasy name generator for D&D & RPG characters: 1,000+ Elf, Dwarf, Orc & 14-race names with surnames, meanings & 1-click copy. No login.",
    "Fantasy Name Generator: Elf, Dwarf, Orc & RPG Names"
  ],
  "random-team-generator": [
    "Random Team & Group Generator — Balanced Teams in 1 Click",
    "Free random team & group generator: paste names to split into fair or balanced teams by group count or size. Lock players, share links, no signup.",
    "Random Team & Group Generator"
  ],
  "es/debate": [
    "Generador de Temas de Debate al Azar — Más de 300 Temas con Argumentos a Favor y en Contra | Random Topics",
    "Genera temas de debate al azar al instante: más de 300 temas argumentativos con puntos a favor y en contra para el aula, los clubes de debate y las rondas de práctica. También funciona como generador de argumentos al azar para ensayos y discusiones. Gratis, sin registro.",
    "Generador de Temas de Debate"
  ],
  "es/would-you-rather": [
    "Generador de ¿Qué Prefieres? — Más de 60 Preguntas, Sin Repetir | Random Topics",
    "Generador gratuito de preguntas de ¿Qué prefieres?: más de 60 dilemas limpios y aptos para fiestas con mazo sin repeticiones. Un clic por pregunta, perfecto para fiestas, viajes en carretera, aulas y rompehielos.",
    "Generador de ¿Qué Prefieres?"
  ]
};

const pages = new Map();
for (const [path, expected] of Object.entries(baseline)) {
  const { metadata, default: Page } = page(path);
  const html = render(await Page());
  assert.equal(html.match(/<h1\b/g)?.length, 1, path);
  assert.deepEqual([metadata.title.absolute ?? metadata.title, metadata.description, h1(html)], expected, path);
  assert.doesNotMatch(html, /<dialog\b|role="(?:alert)?dialog"|aria-modal="true"/i, path);
  pages.set(path, html);
}
console.log("PASS 13 title/description/H1 snapshots and no SSR dialogs");

const components = [
  "AnswerFirst", "CharadesGenerator", "ConversationExamplesEs", "GeneratorAnswers", "TopicGenerator",
  "generators/GeneratorPageShell", "generators/GeneratorUI", "generators/WheelOfNames",
];
for (const file of [
  ...components.map(name => `src/components/${name}.tsx`),
  ...Object.keys(baseline).map(path => `src/app/${path}/page.tsx`),
]) {
  const source = readFileSync(file, "utf8");
  assert.doesNotMatch(source, /<\w*(?:Modal|Popup|Dialog|Overlay)\b|<dialog\b|createPortal\(/i, file);
  const dialogs = source.match(/aria-modal=|role=["'](?:alert)?dialog["']/g) ?? [];
  assert.equal(dialogs.length, file.endsWith("/CharadesGenerator.tsx") ? 1 : 0, file);
}

const failures = [];
for (const [path, source, anchor] of targets) {
  const html = pages.get(path);
  const block = html.match(/<section data-direct-answer="[^"]+"[^>]*>(.*?)<\/section>/s)?.[1];
  if (!block) failures.push('/' + path + ' missing SSR answer');
  else {
    assert.ok(block.includes('<h2') && !/\bhidden\b|display:none/.test(block), path);
    assert.equal(new Set([...block.matchAll(/<li\b[^>]*>(.*?)<\/li>/gs)].map(m => plain(m[1]))).size,
      path === "es/ruleta-de-letras" ? 3 : 10, path);
    assert.ok(render(await page(path).default()).includes(block), path + " unstable answer");
  }
  // None of these pairs had an editorial link at 659f6b0e. Exclude shared directories and footer.
  const links = [...pages.get(source).matchAll(/<(?:p|li)\b[^>]*>((?:(?!<\/(?:p|li)>).)*?)<\/(?:p|li)>/gs)];
  const contextual = links.some(([, body]) =>
    plain(body).length > anchor.length + 15 &&
    [...body.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>(.*?)<\/a>/gs)].some(
      ([, href, label]) => href === "/" + path && plain(label).includes(anchor)
    )
  );
  if (!contextual) failures.push(`/${source} missing contextual link to /${path}`);
}
assert.deepEqual(failures, []);
assert.match(pages.get("charades"), /data-charades-result="true"[^>]*>Brushing your teeth/);
assert.match(pages.get("charades"), /Brushing your teeth.*Deal a Word.*Start round/s);
assert.match(pages.get("charades"), /620 unseen/);
assert.match(pages.get("charades"), /Dumb charades.*movie title/is);
for (const path of ["last-name-generator", "random-country-generator"]) {
  assert.match(pages.get(path), /class="order-2 mt-5" data-generator-results[^>]*>.*?<strong[^>]*>[^<]+</s);
}
const surnames = load("src/lib/generators/lastNames.ts", {}, cache).lastNameGenerator("en");
const countries = load("src/lib/generators/geo.ts", {}, cache).countryGenerator;
const answerText = path => plain(pages.get(path).match(/<section data-direct-answer=.*?<\/section>/s)[0])
  .replaceAll("&#x27;", "'").replaceAll("&quot;", '"');
const names = answerText("last-name-generator");
for (const r of surnames.generate({}, 10, [], 434).results) {
  assert.ok(names.includes(`${r.title} (${r.subtitle}) — ${r.detail}`), r.title);
}
const country = answerText("random-country-generator");
const [first, ...others] = countries.generate({}, 11, [], 1).results;
assert.ok(country.includes(`Your random country${first.emoji} ${first.title} · ${first.subtitle}`));
for (const r of others) assert.ok(country.includes(`${r.emoji} ${r.title}`));
assert.match(pages.get("es/ruleta-de-letras"), /Letra para empezar.*elegir una letra.*Girar la ruleta/s);
assert.match(pages.get("es/ruleta-de-letras"), /K, W, X, Y o Ñ.*conserva la Ñ/s);
assert.match(pages.get("es/conversation"), /¿Qué .*?Generar.*?Empieza a conversar/s);
console.log("PASS 5 stable SSR answers, first results and 5 contextual links");
