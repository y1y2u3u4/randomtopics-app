// After `npm run build`: every sitemap URL must be linked from at least MIN other pages.
// Pages that Google reports as "Discovered / unknown" are almost always under-linked.
// Usage: node scripts/inlinks-regression.mjs [min=3]
// Supports both prerendered `.next/server/app/*.html` builds and SSR builds
// (via `SEO_BASE_URL` or an ephemeral local `next start` server).
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { execFileSync, spawn } from "node:child_process";
import { createServer } from "node:net";
import { join } from "node:path";
import { load } from "./lib/load-typescript.mjs";

const { MODES, CATEGORIES } = load("src/data/types.ts");

const MIN = Number(process.argv[2] ?? 3);
const root = ".next/server/app";
const norm = (p) => p.replace(/\/+$/, "") || "/";
const walk = (d) =>
  readdirSync(d).flatMap((f) => {
    const p = join(d, f);
    return statSync(p).isDirectory() ? walk(p) : p.endsWith(".html") ? [p] : [];
  });

const evergreenRoutes = new Map([
  ["/phone-down-challenge", "/truth-or-dare"],
  ["/mcu-team-generator", "/random-marvel-character-generator"],
  ["/charades/actions", "/charades"],
  ["/charades/adults", "/charades"],
  ["/es/charades/adultos", "/es/charades"],
]);
const verified = new Set();
const existingSources = new Map([...evergreenRoutes.keys()].map(path => [path, new Set()]));

function recordLinks(self, html, inlinks) {
  if (evergreenRoutes.has(self)) {
    const canonical = [...html.matchAll(/<link\b[^>]*rel="canonical"[^>]*>/g)]
      .map(([tag]) => tag.match(/href="([^"]+)"/)?.[1]);
    assert.deepEqual(canonical, [`https://randomtopics.app${self}`], self);
    assert.ok(html.includes('"@type":"WebApplication"') && html.includes('"@type":"FAQPage"'), self);
    verified.add(self);
  }
  if (!evergreenRoutes.has(self) && urls.includes(self)) {
    for (const [, href] of html.matchAll(/<a\b[^>]*?\shref="([^"]+)"/g)) {
      existingSources.get(norm(href))?.add(self);
    }
  }
  for (const m of html.matchAll(/href="(\/[^"#?]*)"/g)) {
    const to = norm(m[1]);
    if (to !== self) (inlinks.get(to) ?? inlinks.set(to, new Set()).get(to)).add(self);
  }
}

async function getFreePort() {
  return await new Promise((resolve, reject) => {
    const srv = createServer();
    srv.unref();
    srv.on("error", reject);
    srv.listen(0, "127.0.0.1", () => {
      const addr = srv.address();
      const port = typeof addr === "object" && addr ? addr.port : 3031;
      srv.close(() => resolve(port));
    });
  });
}

async function runWithServer(baseUrl, urls, inlinks) {
  const origin = baseUrl.replace(/\/$/, "");
  const queue = [...urls];
  const workers = Array.from({ length: 12 }, async () => {
    while (queue.length > 0) {
      const urlPath = queue.shift();
      if (!urlPath) break;
      const res = await fetch(`${origin}${urlPath}`);
      if (!res.ok) continue;
      const html = await res.text();
      recordLinks(urlPath, html, inlinks);
    }
  });
  await Promise.all(workers);
}

const phoneSources = ["/truth-or-dare", "/conversation", "/conversation-starters"];
const phonePath = "/phone-down-challenge";
let urls;
if (process.env.INLINKS_OFFLINE === "phone-down") {
  const { createElement } = await import("react");
  const { renderToStaticMarkup } = await import("react-dom/server");
  const { createRequire } = await import("node:module");
  const navigation = createRequire(import.meta.url)("next/navigation");
  urls = load("src/app/sitemap.ts").default().map(entry => new URL(entry.url).pathname);
  const cache = new Map();
  let pathname;
  const overrides = { "next/navigation": {
    ...navigation, useRouter: () => ({}), useSearchParams: () => new URLSearchParams(), usePathname: () => pathname,
  } };
  const links = new Map();
  for (pathname of [phonePath, ...phoneSources]) {
    assert.equal(urls.filter(p => p === pathname).length, 1, pathname);
    const page = load("src/app" + pathname + "/page.tsx", overrides, cache);
    const html = renderToStaticMarkup(createElement(page.default));
    if (pathname === phonePath) {
      assert.equal(page.metadata.alternates.canonical, phonePath);
      assert.ok(html.includes('"@type":"WebApplication"') && html.includes('"@type":"FAQPage"'));
    } else recordLinks(pathname, html, links);
  }
  assert.deepEqual(existingSources.get(phonePath), new Set(phoneSources));
  console.log("PASS offline React render: /phone-down-challenge canonical metadata, schema, sitemap and 3 party inlinks (scoped, no full crawl)");
  process.exit(0);
}

const sitemap = join(root, "sitemap.xml.body");
if (!existsSync(sitemap) || !existsSync(".next/BUILD_ID")) {
  execFileSync("npm", ["run", "build"], { stdio: "inherit" });
}
const xml = readFileSync(sitemap, "utf8");
urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, url]) => norm(new URL(url).pathname));
if (!urls.includes("/")) throw new Error("Sitemap crawl must include the homepage");
const modeCategoryUrls = MODES.flatMap((m) =>
  CATEGORIES.map((c) => `/${m.slug}/${c.id}`),
);
const crawlUrls = [...new Set([...urls, ...modeCategoryUrls])];
const inlinks = new Map();

const htmlFiles = walk(root).filter((f) => !norm(f.slice(root.length, -5).replace(/\/index$/, "")).startsWith("/_"));

if (process.env.SEO_BASE_URL) {
  await runWithServer(process.env.SEO_BASE_URL, crawlUrls, inlinks);
} else if (htmlFiles.length > 0) {
  for (const f of htmlFiles) {
    const self = norm(f.slice(root.length, -5).replace(/\/index$/, ""));
    recordLinks(self, readFileSync(f, "utf8"), inlinks);
  }
} else {
  const port = await getFreePort();
  const baseUrl = `http://127.0.0.1:${port}`;
  const child = spawn("npx", ["next", "start", "--hostname", "127.0.0.1", "--port", String(port)], {
    stdio: "ignore",
  });
  try {
    let ready = false;
    for (let i = 0; i < 40; i++) {
      try {
        const res = await fetch(`${baseUrl}/sitemap.xml`);
        if (res.ok) {
          ready = true;
          break;
        }
      } catch {
        // Server still booting
      }
      await new Promise((r) => setTimeout(r, 500));
    }
    if (!ready) throw new Error(`Timed out waiting for local Next server on ${baseUrl}`);
    await runWithServer(baseUrl, crawlUrls, inlinks);
  } finally {
    child.kill("SIGTERM");
  }
}

for (const [path, hub] of evergreenRoutes) {
  assert.equal(urls.filter(url => url === path).length, 1, `Sitemap entry for ${path}`);
  assert.ok(verified.has(path), `Missing rendered page for ${path}`);
  const sources = [...existingSources.get(path)];
  assert.ok(sources.includes(hub) && sources.length >= 3, `${path} linked from ${sources}`);
  console.log(`PASS ${path} canonical, schema, sitemap, ${sources.length} existing inbound links`);
}

for (const source of phoneSources) assert.ok(existingSources.get(phonePath).has(source), source);

const weak = urls.filter((u) => (inlinks.get(u)?.size ?? 0) < MIN).map((u) => `${inlinks.get(u)?.size ?? 0} ${u}`);
console.log(`${urls.length} sitemap URLs, min inlinks ${MIN}, weak: ${weak.length}`);
if (weak.length) {
  console.log(weak.join("\n"));
  process.exit(1);
}
