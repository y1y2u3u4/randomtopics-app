import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import sharp from "sharp";
import { load } from "./load-typescript.mjs";

const root = new URL("../../", import.meta.url);
export const source = (path) => readFileSync(new URL(path, root), "utf8");

export async function checkWiring(slug) {
  const path = `/${slug}`;
  for (const file of [
    "src/app/sitemap.ts", "src/i18n/config.ts", "src/data/generators/registry.ts", "src/data/relatedTools.ts",
    "src/data/nextCards.ts", "src/data/adPublicPaths.json", "scripts/seo-audit.mjs",
  ]) assert.ok(source(file).includes(`"${path}"`), `${path} missing from ${file}`);
  assert.ok(source("public/llms.txt").includes(`https://randomtopics.app${path})`));
  const page = source(`src/app${path}/page.tsx`);
  assert.match(page, /title: \{ absolute:/);
  assert.match(page, /hreflangAlternates/);
  assert.match(page, /generatorSocial/);
  const card = await sharp(new URL(`public/og/${slug}.jpg`, root).pathname).metadata();
  assert.deepEqual([card.width, card.height, card.format], [1200, 630, "jpeg"]);
}

export function checkParams(params) {
  const { PUBLIC_STATE_PARAMS } = load("src/lib/adsense.ts");
  for (const key of params) assert.ok(PUBLIC_STATE_PARAMS.has(key), key);
}
