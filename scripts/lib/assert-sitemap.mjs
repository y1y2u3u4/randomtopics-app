import assert from "node:assert/strict";

export function assertSitemap(entries) {
  const urls = new Set(entries.map(({ url }) => url));
  assert.equal(entries.length, 646, "Unexpected sitemap size");
  assert.equal(urls.size, entries.length, "Duplicate sitemap URL");
}
