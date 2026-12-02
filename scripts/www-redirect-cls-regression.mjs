// G-05 regression: www -> apex permanent redirect config + real-visitor CLS sampling contract.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { load } from "./lib/load-typescript.mjs";

// 1. Verify next.config.ts www -> apex permanent redirect rule
const nextConfigMod = load("next.config.ts", {}, new Map());
const nextConfig = nextConfigMod.default ?? nextConfigMod;
assert.equal(typeof nextConfig.redirects, "function", "next.config.ts must export redirects()");
const redirects = await nextConfig.redirects();
const wwwRule = redirects.find(
  (r) =>
    r.source === "/:path*" &&
    r.destination === "https://randomtopics.app/:path*" &&
    r.permanent === true &&
    Array.isArray(r.has) &&
    r.has.some((h) => h.type === "host" && h.value === "www.randomtopics.app"),
);
assert.ok(wwwRule, "www.randomtopics.app -> https://randomtopics.app/:path* permanent redirect must be configured");
assert.equal(
  wwwRule.has.length,
  1,
  "www redirect host condition must strictly match www.randomtopics.app only (no apex loop)",
);

// 2. Verify CLS sampling, bucketing, device detection, and session-window calculation
const cls = load("src/lib/cwvCls.ts", {}, new Map());

assert.equal(cls.CWV_CLS_SAMPLE, 0.1);
assert.equal(cls.cwvClsSampled(0), true);
assert.equal(cls.cwvClsSampled(0.0999), true);
assert.equal(cls.cwvClsSampled(0.1), false);
assert.equal(cls.cwvClsSampled(0.5), false);
assert.equal(cls.cwvClsSampled(-0.01), false);
assert.equal(cls.cwvClsSampled(Number.NaN), false);

assert.equal(cls.roundCls(-0.1), 0);
assert.equal(cls.roundCls(Number.NaN), 0);
assert.equal(cls.roundCls(0), 0);
assert.equal(cls.roundCls(0.0426), 0.043);
assert.equal(cls.roundCls(0.1234), 0.123);

assert.equal(cls.clsBucket(-1), "good");
assert.equal(cls.clsBucket(0), "good");
assert.equal(cls.clsBucket(0.1), "good");
assert.equal(cls.clsBucket(0.101), "ni");
assert.equal(cls.clsBucket(0.25), "ni");
assert.equal(cls.clsBucket(0.251), "poor");

assert.equal(cls.detectDevice(375), "mobile");
assert.equal(cls.detectDevice(767), "mobile");
assert.equal(cls.detectDevice(768), "desktop");
assert.equal(cls.detectDevice(1440), "desktop");

// Session-window CLS tracker:
// - ignores hadRecentInput: true
// - accumulates shifts within <=1000ms gap and <=5000ms span
// - starts new window on >1000ms gap or >5000ms span
// - returns max window
const tracker = cls.createClsSessionTracker();
tracker.add({ value: 0.05, startTime: 100, hadRecentInput: false });
tracker.add({ value: 0.2, startTime: 200, hadRecentInput: true }); // ignored
tracker.add({ value: 0.04, startTime: 900, hadRecentInput: false }); // window 1 = 0.09
tracker.add({ value: 0.08, startTime: 2200, hadRecentInput: false }); // gap 1300ms > 1000ms -> window 2 = 0.08
tracker.add({ value: 0.06, startTime: 3000, hadRecentInput: false }); // window 2 = 0.14
tracker.add({ value: 0.03, startTime: 7500, hadRecentInput: false }); // span > 5000ms -> window 3 = 0.03
assert.equal(cls.roundCls(tracker.value()), 0.14);

assert.deepEqual(
  cls.cwvClsProps({ path: "/random-word-generator", cls: 0.0846, width: 390 }),
  { path: "/random-word-generator", cls: 0.085, device: "mobile", bucket: "good" },
);
assert.deepEqual(
  cls.cwvClsProps({ path: "/", cls: 0.3121, width: 1280 }),
  { path: "/", cls: 0.312, device: "desktop", bucket: "poor" },
);

// 3. Verify ClsBeacon wiring and non-interference with ads
const layout = readFileSync("src/app/layout.tsx", "utf8");
assert.equal((layout.match(/<ClsBeacon \/>/g) || []).length, 1, "ClsBeacon must be mounted once in RootLayout");
const beacon = readFileSync("src/components/ClsBeacon.tsx", "utf8");
assert.match(beacon, /PerformanceObserver/);
assert.match(beacon, /layout-shift/);
assert.match(beacon, /visibilitychange/);
assert.match(beacon, /pagehide/);
assert.match(beacon, /cwv_cls/);
assert.doesNotMatch(beacon, /adsbygoogle|loadAdSense|pauseAdRequests/, "ClsBeacon must not touch ad containers or requests");

console.log("PASS: G-05 www redirect config and CLS sampling contract");
