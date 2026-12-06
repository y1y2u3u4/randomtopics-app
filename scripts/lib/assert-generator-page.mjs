import assert from "node:assert/strict";
import { existsSync, readFileSync, statSync } from "node:fs";
import { resolve } from "node:path";
import sharp from "sharp";

const root = resolve(import.meta.dirname, "../..");
const read = (file) => readFileSync(resolve(root, file), "utf8");

export async function assertGeneratorPage(slug, component) {
  const page = read(`src/app/${slug}/page.tsx`);
  for (const pattern of [/title: \{ absolute: TITLE \}/, /canonical: PATH/, /hreflangAlternates\(PATH\)/, /generatorSocial\(/, /compactHeroOnMobile/, /updated="2026-12-04"/, /faq=\{FAQ\}/, /inShort=/, /<table/]) {
    assert.match(page, pattern);
  }
  assert.ok(page.includes(`<${component} />`));
  if (component !== "CyberpunkNameGenerator") {
    const tool = read(`src/components/generators/${component}.tsx`);
    assert.match(tool, /id="tool" className="[^"]*max-w-3xl[^"]*px-4/);
    const css = read("src/app/globals.css");
    for (const [, token] of tool.matchAll(/var\((--bg-[\w-]+)\)/g)) assert.ok(css.includes(`${token}:`), token);
  }
  for (const file of ["src/app/sitemap.ts", "src/data/adPublicPaths.json", "src/data/generators/registry.ts",
    "src/data/relatedTools.ts", "src/i18n/config.ts", "public/llms.txt", "src/data/nextCards.ts", "scripts/og/render-generator-og.mjs"]) {
    assert.ok(read(file).includes(slug), `${slug} missing in ${file}`);
  }
  const card = resolve(root, `public/og/${slug}.jpg`);
  assert.ok(existsSync(card) && statSync(card).size > 10_000, `${slug} OG card`);
  const { format, width, height } = await sharp(card).metadata();
  assert.deepEqual({ format, width, height }, { format: "jpeg", width: 1200, height: 630 });
  for (const [, href] of page.matchAll(/href: "(\/[a-z0-9/-]+)"/g)) {
    assert.ok(existsSync(resolve(root, `src/app${href}/page.tsx`)), `dead related link: ${href}`);
  }
}
