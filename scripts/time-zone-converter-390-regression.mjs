// Regression for /time-zone-converter + utc-to-pst, est-to-pst, ist-to-est (queue #390).
// Daylight saving rules come from Intl; these cases pin the switch days so a
// hand-written offset or a naive Date.UTC shortcut can never sneak back in.
// Run: node scripts/time-zone-converter-390-regression.mjs
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { load } from "./lib/load-typescript.mjs";

const root = resolve(import.meta.dirname, "..");
const read = (p) => readFileSync(resolve(root, p), "utf8");
const tz = load("src/lib/generators/timeZoneConverter.ts");
const LA = "America/Los_Angeles";
const NY = "America/New_York";
const IN = "Asia/Kolkata";
const clock = (w) => tz.formatClock(w);
const wall = (year, month, day, hour, minute = 0) => ({ year, month, day, hour, minute });

// ── UTC → PST/PDT follows the season ──────────────────────────────────────────
{
  const winter = tz.convertWall(wall(2026, 12, 29, 15), "UTC", LA);
  assert.equal(clock(winter.to), "7:00 AM");
  assert.equal(tz.zoneAbbr(winter.ms, LA), "PST");
  const summer = tz.convertWall(wall(2026, 7, 1, 15), "UTC", LA);
  assert.equal(clock(summer.to), "8:00 AM");
  assert.equal(tz.zoneAbbr(summer.ms, LA), "PDT");
  // 03:00 UTC is still the previous evening in California.
  const late = tz.convertWall(wall(2026, 12, 29, 3), "UTC", LA);
  assert.equal(clock(late.to), "7:00 PM");
  assert.equal(late.dayDelta, -1);
  assert.equal(tz.dayDeltaLabel(late.dayDelta), "previous day");
}
// Switch days: PST→PDT on Sun Mar 14 2027 at 10:00 UTC (2 AM local), back on Nov 7 2027.
{
  assert.equal(clock(tz.convertWall(wall(2027, 3, 14, 9, 59), "UTC", LA).to), "1:59 AM");
  assert.equal(clock(tz.convertWall(wall(2027, 3, 14, 10, 0), "UTC", LA).to), "3:00 AM");
  const next = tz.nextTransition(LA, Date.UTC(2026, 11, 29, 12));
  assert.equal(new Date(next.ms).toISOString(), "2027-03-14T10:00:00.000Z");
  assert.equal(next.fromOffset, -480);
  assert.equal(next.toOffset, -420);
  const fall = tz.nextTransition(LA, Date.UTC(2027, 5, 1));
  assert.equal(new Date(fall.ms).toISOString(), "2027-11-07T09:00:00.000Z");
  assert.equal(tz.nextTransition("UTC", Date.UTC(2026, 0, 1)), null);
  assert.equal(tz.nextTransition(IN, Date.UTC(2026, 0, 1)), null);
}

// ── EST → PST is 3 hours all year, outside the few hours of each switch night ─
for (const [y, m, d] of [[2026, 1, 15], [2026, 3, 8], [2026, 7, 4], [2026, 11, 1], [2027, 3, 14]]) {
  for (const hour of [0, 9, 12, 17, 23]) {
    const c = tz.convertWall(wall(y, m, d, hour), NY, LA);
    if (c.gap) continue;
    assert.equal(tz.offsetDifference(c.ms, NY, LA), -180, `${y}-${m}-${d} ${hour}:00`);
  }
}
{
  const c = tz.convertWall(wall(2026, 12, 29, 9), NY, LA);
  assert.equal(clock(c.to), "6:00 AM");
  const midnight = tz.convertWall(wall(2026, 12, 29, 1), NY, LA);
  assert.equal(clock(midnight.to), "10:00 PM");
  assert.equal(midnight.dayDelta, -1);
  assert.equal(tz.describeDifference(-180, "Eastern", "Pacific"), "Pacific is 3 hours behind Eastern");
}
// Each coast switches at its own 2 AM, so for ~3 hours the gap is 4 h (March) or 2 h (November).
assert.equal(tz.offsetDifference(tz.wallToUtc(wall(2026, 3, 8, 4), NY).ms, NY, LA), -240);
assert.equal(tz.offsetDifference(tz.wallToUtc(wall(2026, 11, 1, 2), NY).ms, NY, LA), -120);
// Spring-forward gap: 2:30 AM on Mar 8 2026 never happens in New York.
{
  const g = tz.wallToUtc(wall(2026, 3, 8, 2, 30), NY);
  assert.equal(g.gap, true);
  assert.equal(clock(tz.wallParts(g.ms, NY)), "3:30 AM");
}
// Fall-back overlap: 1:30 AM on Nov 1 2026 happens twice; first one is EDT.
{
  const a = tz.wallToUtc(wall(2026, 11, 1, 1, 30), NY);
  assert.equal(a.ambiguous, true);
  assert.equal(new Date(a.ms).toISOString(), "2026-11-01T05:30:00.000Z");
}

// ── IST → EST: 10.5 h behind in winter, 9.5 h in summer ──────────────────────
{
  const w = tz.convertWall(wall(2026, 12, 29, 20), IN, NY);
  assert.equal(clock(w.to), "9:30 AM");
  assert.equal(tz.zoneAbbr(w.ms, IN), "IST");
  assert.equal(tz.zoneAbbr(w.ms, NY), "EST");
  assert.equal(tz.offsetDifference(w.ms, IN, NY), -630);
  assert.equal(tz.describeDifference(-630, "IST", "EST"), "EST is 10 hours 30 minutes behind IST");
  const s = tz.convertWall(wall(2026, 7, 15, 20), IN, NY);
  assert.equal(clock(s.to), "10:30 AM");
  assert.equal(tz.zoneAbbr(s.ms, NY), "EDT");
  const morning = tz.convertWall(wall(2026, 12, 29, 9), IN, NY);
  assert.equal(clock(morning.to), "10:30 PM");
  assert.equal(morning.dayDelta, -1);
  assert.equal(tz.formatOffset(330), "UTC+5:30");
  assert.equal(tz.formatOffset(-480), "UTC−8");
}

// ── Meeting strips & overlap ─────────────────────────────────────────────────
{
  // Spring-forward day in New York: hour cells are real elapsed hours, so cell 3 reads 4 AM.
  const [ny] = tz.buildStrips({ year: 2026, month: 3, day: 8 }, NY, [NY]);
  assert.equal(clock(ny[2].wall), "3:00 AM");
  assert.equal(clock(ny[3].wall), "4:00 AM");
  // NY + London in December share 9 AM–noon New York time.
  const strips = tz.buildStrips({ year: 2026, month: 12, day: 29 }, NY, [NY, "Europe/London"]);
  const o = tz.findOverlap(strips);
  assert.deepEqual(o.shared, [9, 10, 11]);
  assert.deepEqual(tz.toRanges(o.shared), [[9, 12]]);
  // NY + London + Sydney: no full 9–5 overlap, best slots still reported.
  const three = tz.findOverlap(tz.buildStrips({ year: 2026, month: 12, day: 29 }, NY, [NY, "Europe/London", "Australia/Sydney"]));
  assert.deepEqual(three.shared, []);
  assert.equal(three.bestCount, 2);
  assert.ok(three.best.length > 0);
  // India's half-hour offset shows up in the strip.
  const [, india] = tz.buildStrips({ year: 2026, month: 12, day: 29 }, NY, [NY, IN]);
  assert.equal(clock(india[0].wall), "10:30 AM");
}

// ── Share-link parsing rejects junk ──────────────────────────────────────────
assert.deepEqual(tz.parseZonesParam("UTC,Not/AZone,America/New_York,UTC"), ["UTC", NY]);
assert.deepEqual(tz.parseDateParam("2027-02-28"), { year: 2027, month: 2, day: 28 });
assert.equal(tz.parseDateParam("2027-02-30"), null);
assert.equal(tz.parseTimeParam("09:30"), 570);
assert.equal(tz.parseTimeParam("24:00"), null);
assert.equal(
  tz.buildShareQuery({ zones: [NY, LA], date: { year: 2026, month: 12, day: 29 }, minutes: 540 }, { hour: 9, minute: 0 }),
  "z=America%2FNew_York%2CAmerica%2FLos_Angeles&d=2026-12-29&t=09%3A00",
);
// No hand-written UTC offsets in the converter code.
const src = read("src/lib/generators/timeZoneConverter.ts").split("const ABBR")[0];
assert.ok(!/offset\s*[:=]\s*-?\d{3}/.test(src), "offsets must come from Intl");

// ── Page wiring ──────────────────────────────────────────────────────────────
const pages = {
  "/time-zone-converter": "Time Zone Converter",
  "/utc-to-pst": "UTC to PST",
  "/est-to-pst": "EST to PST",
  "/ist-to-est": "IST to EST",
};
const sitemap = read("src/app/sitemap.ts");
const registry = read("src/data/generators/registry.ts");
for (const [path, name] of Object.entries(pages)) {
  const file = `src/app${path}/page.tsx`;
  assert.ok(existsSync(resolve(root, file)), file);
  const page = read(file);
  assert.match(page, new RegExp(`const PATH = "${path}"`));
  assert.ok(page.includes(name), `${path} names ${name}`);
  assert.match(page, /const FAQ = \[/);
  assert.ok(sitemap.includes(`path: "${path}"`), `${path} in sitemap`);
  assert.ok(registry.includes(`href: "${path}"`), `${path} in registry`);
}
for (const path of ["/utc-to-pst", "/est-to-pst", "/ist-to-est"]) {
  assert.match(read(`src/app${path}/page.tsx`), /SeasonalTable/, `${path} ships a server-rendered table`);
}

console.log("time-zone-converter-390 regression: ok");
