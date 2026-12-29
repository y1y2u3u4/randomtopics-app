// Queue #405 (2026-12-29): /es/ruleta-de-preguntas rebuilt from stale PR #245.
// GSC 90d: "ruleta de preguntas (para parejas/amigos/adultos)" ~137 impressions landing on
// unrelated pages. Guard: page exists, is registered everywhere a Spanish-only page must be,
// links only to live pages, and does not resurrect the 9 PR #245 pages GSC showed no demand for.
import { readFileSync, existsSync } from "node:fs";
import assert from "node:assert/strict";

const page = readFileSync("src/app/es/ruleta-de-preguntas/page.tsx", "utf8");
const sitemap = readFileSync("src/app/sitemap.ts", "utf8");
const config = readFileSync("src/i18n/config.ts", "utf8");
const ads = JSON.parse(readFileSync("src/data/adPublicPaths.json", "utf8"));
const spin = readFileSync("src/app/es/spin-the-wheel/page.tsx", "utf8");
const hub = readFileSync("src/app/es/topics/page.tsx", "utf8");


assert.match(page, /title: \{ absolute: TITLE \}/);
assert.match(page, /const TITLE = "Ruleta de Preguntas[^"]*Gratis[^"]*"/, "title keeps the core word Gratis");
assert.ok(page.includes('canonical: PATH'), "self canonical");
assert.ok(page.includes('removeDefault: true'), "no repeats by default");
assert.ok(sitemap.includes('"/es/ruleta-de-preguntas"'), "in sitemap");
assert.ok(config.includes('"/ruleta-de-preguntas"'), "in ES_ONLY_PATHS");
assert.ok(ads.includes("/es/ruleta-de-preguntas"), "in adPublicPaths");
assert.ok(spin.includes('href="/es/ruleta-de-preguntas"'), "inlink from /es/spin-the-wheel");
assert.ok(hub.includes('href: "/es/ruleta-de-preguntas"'), "inlink from /es/topics hub");

// Every internal /es link on the page must resolve to a real route (PR #245 linked to pages that never shipped).
const hrefs = [...page.matchAll(/href[=:] ?\{?"(\/es\/[^"]+)"/g)].map((m) => m[1]);
assert.ok(hrefs.length >= 5);
for (const h of new Set(hrefs)) {
  const rel = h.replace(/^\/es\//, "");
  const direct = existsSync(`src/app/es/${rel}/page.tsx`);
  const dynTopic = rel.startsWith("topics/") && existsSync("src/app/es/topics/[slug]/page.tsx");
  assert.ok(direct || dynTopic, `dead link ${h}`);
}
for (const dead of ["ruleta-de-retos", "generador-de-nombres-aleatorios", "topics/juegos-para-whatsapp", "topics/yo-nunca-nunca-picante", "topics/preguntas-rompehielos-divertidas", "topics/que-prefieres-preguntas-dificiles", "topics/temas-de-conversacion-para-whatsapp", "topics/verdad-o-reto-parejas", "topics/preguntas-para-conocer-a-alguien"]) {
  assert.ok(!page.includes(`/es/${dead}"`), `links skipped page ${dead}`);
  assert.ok(!sitemap.includes(`"/es/${dead}"`), `sitemap lists skipped page ${dead}`);
}
const n = (readFileSync("src/data/spanishWheels.ts", "utf8").match(/^  "¿/gm) || []).length;
assert.equal(n, 42, "42 preset questions");

console.log("es-ruleta-de-preguntas-405 regression: ok");
