import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import "next/dist/server/node-environment.js";
import { unstable_getResponseFromNextConfig } from "next/experimental/testing/server.js";
import { load } from "./lib/load-typescript.mjs";

const from = "/my-9-games";
const to = "/games-that-shaped-me";
const name = "Games That Shaped Me";
const errors = [];
if (existsSync(`src/app${from}`)) errors.push("old route still exists");
const files = readdirSync("src", { recursive: true, withFileTypes: true })
  .filter(entry => entry.isFile())
  .map(entry => join(entry.parentPath, entry.name));
for (const file of [...files, "public/llms.txt"]) {
  const text = readFileSync(file, "utf8");
  if (/my-9-games|my\s*(?:9|nine)\s*games/i.test(text)) errors.push(file);
}
const nextConfig = load("next.config.ts").default;
const redirects = await nextConfig.redirects();
const rule = redirects.find(r => r.source === from);
if (rule?.destination !== to || rule.statusCode !== 301 || rule.has || rule.missing) {
  errors.push("missing unconditional 301");
}
assert.equal(errors.length, 0, errors.join("\n"));
assert.ok(existsSync(`public/og${to}.jpg`));
assert.ok(!existsSync(`public/og${from}.jpg`));
const page = readFileSync(`src/app${to}/page.tsx`, "utf8");
assert.ok(page.includes(`const TITLE = "${name}: Free 3x3 Video Game Grid Maker"`));
assert.ok(page.includes(`card: "${to.slice(1)}"`));

const queryString = "?i=1.2&t=x";
const request = path => unstable_getResponseFromNextConfig({
  url: `https://example.test${path}${queryString}`, nextConfig,
});
for (const path of [from, from + "/"]) {
  let response = await request(path);
  if (path.endsWith("/") && response.status === 308) {
    assert.equal(response.headers.get("location"), `https://example.test${from}${queryString}`);
    response = await request(from);
  }
  assert.equal(response.status, 301);
  assert.equal(response.headers.get("location"), `https://example.test${to}${queryString}`);
}

const { KINDS, encodeShare, decodeShare } = load("src/lib/generators/nineGrid.ts");
const { defaultTitle, toolType } = KINDS.games;
assert.equal(defaultTitle, name);
assert.equal(toolType, "my_9_games");
for (const [query, expected] of [["i=1.2", name], ["i=1.2&t=custom", "custom"]]) {
  const { ids, title } = decodeShare(`?${query}`);
  assert.equal(title ?? defaultTitle, expected);
  assert.equal(encodeShare(ids.map(id => id ? { id } : null), expected, defaultTitle), query);
}
console.log("PASS Games That Shaped Me renamed, 301 and share links");
