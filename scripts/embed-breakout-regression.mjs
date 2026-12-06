// G-RA-06 regression: iframe embed breakout detection, canonical URL builder,
// sandbox fallback navigation, GA4+Umami tracking, session-deduped landing +
// history.replaceState cleanup, zero-DOM normal rendering, and layout wiring.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { load } from "./lib/load-typescript.mjs";

const tracked = [];
const embed = load("src/lib/embedBreakout.ts", {
  "./track": {
    track: (name, params) => tracked.push([name, params]),
  },
});

// 1. Frame & preview detection
const sameWin = {};
sameWin.self = sameWin;
sameWin.top = sameWin;
assert.equal(embed.isFramed(sameWin), false, "top-level window is not framed");

const framedWin = { self: {}, top: {} };
assert.equal(embed.isFramed(framedWin), true, "window.self !== window.top is framed");

const crossOriginWin = {
  self: {},
  get top() {
    throw new Error("SecurityError: Blocked a frame with origin");
  },
};
assert.equal(embed.isFramed(crossOriginWin), true, "cross-origin SecurityError counts as framed");
assert.equal(embed.isFramed(undefined), false, "undefined window is not framed");

assert.equal(embed.isEmbedPreview("?embed_preview=1"), true);
assert.equal(embed.isEmbedPreview("?foo=bar&embed_preview=1"), true);
assert.equal(embed.isEmbedPreview("?embed_preview=0"), false);
assert.equal(embed.isEmbedPreview("?embed_preview=true"), false);
assert.equal(embed.isEmbedPreview(""), false);

assert.equal(embed.isEmbedded(sameWin, ""), false, "normal top-level visit is not embedded");
assert.equal(embed.isEmbedded(sameWin, "?embed_preview=1"), true, "?embed_preview=1 enables QA embedded mode");
assert.equal(embed.isEmbedded(framedWin, ""), true, "iframe enables embedded mode");
assert.equal(embed.isEmbedded(crossOriginWin, ""), true, "cross-origin iframe enables embedded mode");

// 2. Excluded paths (dedicated /embed widgets, /internal, /privacy)
for (const path of ["/embed", "/embed/qotd", "/embed/wheel", "/internal", "/internal/analytics", "/privacy", "/es/privacy", "/ja/privacy"]) {
  assert.equal(embed.isBreakoutExcludedPath(path), true, `exclude ${path}`);
}
for (const path of ["/", "/spin-the-wheel", "/charades", "/es/conversation", "/question-of-the-day-widget", "/random-word-generator"]) {
  assert.equal(embed.isBreakoutExcludedPath(path), false, `allow ${path}`);
}

// 3. Canonical breakout URL construction
assert.equal(
  embed.buildEmbedBreakoutUrl("https://randomtopics.app/?embed_preview=1"),
  "https://randomtopics.app/?from=embed_breakout&src=iframe",
  "strips embed_preview and sets from=embed_breakout&src=iframe on root",
);
assert.equal(
  embed.buildEmbedBreakoutUrl("http://localhost:3000/spin-the-wheel/?embed_preview=1&theme=dark#wheel"),
  "https://randomtopics.app/spin-the-wheel?theme=dark&from=embed_breakout&src=iframe#wheel",
  "canonicalizes host + trailing slash, preserves query & hash, strips embed_preview",
);
assert.equal(
  embed.buildEmbedBreakoutUrl("https://www.randomtopics.app/es/conversation?from=other&src=old"),
  "https://randomtopics.app/es/conversation?from=embed_breakout&src=iframe",
  "canonicalizes www host and overwrites from/src",
);

// 4. stripEmbedLandingParams
assert.equal(
  embed.stripEmbedLandingParams("https://randomtopics.app/?from=embed_breakout&src=iframe"),
  "/",
);
assert.equal(
  embed.stripEmbedLandingParams("https://randomtopics.app/spin-the-wheel?from=embed_breakout&src=iframe&mode=party#top"),
  "/spin-the-wheel?mode=party#top",
);
assert.equal(
  embed.stripEmbedLandingParams("https://randomtopics.app/charades?ref=share&src=custom"),
  "/charades?ref=share&src=custom",
  "unrelated query params stay untouched when from !== embed_breakout",
);

// 5. Navigation + sandbox fallback
{
  const openCalls = [];
  const winTopAllowed = {
    self: {},
    top: {},
    open: (url, target, features) => {
      openCalls.push([url, target, features]);
      return target === "_top" ? {} : null;
    },
  };
  let prevented = false;
  tracked.length = 0;
  const method = embed.handleEmbedBreakoutClick(
    { preventDefault: () => { prevented = true; }, button: 0 },
    { url: "https://randomtopics.app/charades?from=embed_breakout&src=iframe", path: "/charades/", locale: "en", win: winTopAllowed },
  );
  assert.equal(method, "top");
  assert.equal(prevented, true);
  assert.deepEqual(openCalls, [["https://randomtopics.app/charades?from=embed_breakout&src=iframe", "_top", undefined]]);
  assert.deepEqual(tracked, [["embed_breakout_click", { path: "/charades", src: "iframe", locale: "en" }]]);
}

{
  // Sandboxed iframe throws on _top -> gracefully falls back to window.open(url, '_blank', 'noopener,noreferrer')
  const openCalls = [];
  const winSandboxed = {
    self: {},
    top: {},
    open: (url, target, features) => {
      openCalls.push([url, target, features]);
      if (target === "_top") throw new Error("Blocked top navigation in sandboxed iframe");
      return null; // HTML spec: noopener returns null even on success
    },
  };
  const method = embed.openBreakoutUrl("https://randomtopics.app/?from=embed_breakout&src=iframe", winSandboxed);
  assert.equal(method, "blank");
  assert.deepEqual(openCalls, [
    ["https://randomtopics.app/?from=embed_breakout&src=iframe", "_top", undefined],
    ["https://randomtopics.app/?from=embed_breakout&src=iframe", "_blank", "noopener,noreferrer"],
  ]);
}

{
  // Modifier click (Cmd/Ctrl/middle button) tracks click and preserves native anchor navigation
  tracked.length = 0;
  let prevented = false;
  const method = embed.handleEmbedBreakoutClick(
    { preventDefault: () => { prevented = true; }, metaKey: true, button: 0 },
    { url: "https://randomtopics.app/?from=embed_breakout&src=iframe", path: "/", locale: "en" },
  );
  assert.equal(method, "native");
  assert.equal(prevented, false);
  assert.deepEqual(tracked, [["embed_breakout_click", { path: "/", src: "iframe", locale: "en" }]]);
}

// 6. Landing detection, session dedup, history.replaceState cleanup, and src sanitization
{
  const storeMap = new Map();
  const storage = {
    getItem: (k) => storeMap.get(k) ?? null,
    setItem: (k, v) => storeMap.set(k, v),
  };
  const replaced = [];
  const hist = {
    state: { existing: true },
    replaceState: (state, title, url) => replaced.push({ state, title, url }),
  };

  embed.resetEmbedLandingStateForTest();
  tracked.length = 0;

  // Should NOT fire when framed
  assert.equal(
    embed.trackEmbedLandingIfNeeded({
      href: "https://randomtopics.app/?from=embed_breakout&src=iframe",
      win: framedWin,
      storage,
      hist,
      locale: "en",
    }),
    false,
    "never fire embed_landing inside an iframe",
  );
  assert.equal(tracked.length, 0);
  assert.equal(replaced.length, 0);

  // Should NOT fire on normal visit
  assert.equal(
    embed.trackEmbedLandingIfNeeded({
      href: "https://randomtopics.app/spin-the-wheel?mode=party",
      win: sameWin,
      storage,
      hist,
      locale: "en",
    }),
    false,
  );
  assert.equal(tracked.length, 0);
  assert.equal(replaced.length, 0);

  // First top-level landing fires once and cleans URL via history.replaceState
  assert.equal(
    embed.trackEmbedLandingIfNeeded({
      href: "https://randomtopics.app/spin-the-wheel?from=embed_breakout&src=iframe&mode=party#wheel",
      win: sameWin,
      storage,
      hist,
      locale: "en",
    }),
    true,
  );
  assert.deepEqual(tracked, [["embed_landing", { path: "/spin-the-wheel", src: "iframe", locale: "en" }]]);
  assert.equal(storeMap.get(embed.EMBED_LANDING_STORAGE_KEY), "1");
  assert.deepEqual(replaced, [{ state: { existing: true }, title: "", url: "/spin-the-wheel?mode=party#wheel" }]);

  // Repeat call in same session does NOT double-count, but still cleans URL
  assert.equal(
    embed.trackEmbedLandingIfNeeded({
      href: "https://randomtopics.app/charades?from=embed_breakout&src=iframe",
      win: sameWin,
      storage,
      hist,
      locale: "en",
    }),
    false,
    "session-deduped repeat landing does not fire again",
  );
  assert.equal(tracked.length, 1);
  assert.equal(replaced.length, 2);
  assert.equal(replaced[1].url, "/charades");

  // Reload simulation (in-memory reset, sessionStorage preserved) still dedups
  embed.resetEmbedLandingStateForTest();
  assert.equal(
    embed.trackEmbedLandingIfNeeded({
      href: "https://randomtopics.app/?from=embed_breakout&src=iframe",
      win: sameWin,
      storage,
      hist,
      locale: "en",
    }),
    false,
    "sessionStorage prevents double-count across reloads",
  );
  assert.equal(tracked.length, 1);

  // Untrusted src is sanitized to default 'iframe'
  storeMap.clear();
  embed.resetEmbedLandingStateForTest();
  tracked.length = 0;
  assert.equal(
    embed.trackEmbedLandingIfNeeded({
      href: "https://randomtopics.app/?from=embed_breakout&src=hello%20secret%20text",
      win: sameWin,
      storage,
      hist,
      locale: "es",
    }),
    true,
  );
  assert.deepEqual(tracked, [["embed_landing", { path: "/", src: "iframe", locale: "es" }]]);
}

// 7. Zero extra DOM on SSR / normal top-level render
{
  const EmbedBreakoutBanner = load("src/components/EmbedBreakoutBanner.tsx", {
    "next/navigation": { usePathname: () => "/" },
    "@/lib/embedBreakout": embed,
  }).default;
  const html = renderToStaticMarkup(React.createElement(EmbedBreakoutBanner));
  assert.equal(html, "", "SSR / normal top-level render must emit ZERO DOM nodes");
}

// 8. Static layout wiring & hard-redline verification
{
  const layout = readFileSync("src/app/layout.tsx", "utf8");
  assert.equal((layout.match(/<EmbedBreakoutBanner \/>/g) || []).length, 1, "EmbedBreakoutBanner mounted once in RootLayout");
  assert.ok(
    layout.indexOf("<EmbedBreakoutBanner />") < layout.indexOf("{children}"),
    "EmbedBreakoutBanner mounts before {children} so landing URL cleanup runs before ad components",
  );
  const bannerSrc = readFileSync("src/components/EmbedBreakoutBanner.tsx", "utf8");
  assert.match(bannerSrc, /Open Full Version on RandomTopics\.app ↗/);
  assert.match(bannerSrc, /target="_top"/);
  assert.doesNotMatch(bannerSrc, /popunder|adsterra|adsbygoogle|mediavine/i, "no ad/popunder interference");
  const libSrc = readFileSync("src/lib/embedBreakout.ts", "utf8");
  assert.doesNotMatch(libSrc, /popunder|adsterra|adsbygoogle|mediavine/i, "no ad/popunder interference");
}

console.log("PASS: G-RA-06 embed breakout detection, canonical URL, sandbox fallback, GA4+Umami deduped landing, zero-DOM SSR, and layout wiring.");
