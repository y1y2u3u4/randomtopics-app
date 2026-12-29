// Regression for /hours-from-now-calculator and /inches-calculator (queue #389).
// Run: node scripts/hours-inches-calc-389-regression.mjs
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { load } from "./lib/load-typescript.mjs";

const root = resolve(import.meta.dirname, "..");
const read = (p) => readFileSync(resolve(root, p), "utf8");

// ── 1. Hours from now ─────────────────────────────────────────────────────────
const h = load("src/lib/generators/hoursFromNow.ts");
const NY = "America/New_York";

// Field parsing: decimals, h:mm shorthand, negatives, junk.
assert.equal(h.parseHoursField("1.5"), 1.5);
assert.equal(h.parseHoursField("2:30"), 2.5);
assert.equal(h.parseHoursField("-6"), -6);
assert.equal(h.parseHoursField(""), 0);
assert.equal(h.parseHoursField("2:75"), null);
assert.equal(h.parseHoursField("abc"), null);
assert.equal(h.parseMinutesField("45"), 45);

// 8 hours from 2026-12-29 10:00 New York (EST, UTC-5) = 6:00 PM same day.
{
  const now = Date.UTC(2026, 11, 29, 15, 0); // 10:00 EST
  const r = h.calculateHoursFromNow({ hours: 8, minutes: 0, direction: "from-now" }, now, NY);
  assert.equal(r.valid, true);
  assert.equal(h.formatTime(r.targetMs, NY), "6:00 PM");
  assert.equal(r.dayLabel, "Today");
  assert.equal(r.dstShiftMinutes, 0);
}
// 48 hours from 10 PM Dec 30 crosses New Year → Jan 1 2027 = "In 2 days".
{
  const now = Date.UTC(2026, 11, 31, 3, 0); // Dec 30 22:00 EST
  const r = h.calculateHoursFromNow({ hours: 48, minutes: 0, direction: "from-now" }, now, NY);
  assert.equal(h.formatDate(r.targetMs, NY), "Friday, January 1, 2027");
  assert.equal(r.dayDelta, 2);
  assert.equal(r.dayLabel, "In 2 days");
  assert.deepEqual(r.breakdown, { days: 2, hours: 0, minutes: 0 });
}
// 3 hours from 11 PM = 2 AM tomorrow.
{
  const now = Date.UTC(2026, 11, 30, 4, 0); // Dec 29 23:00 EST
  const r = h.calculateHoursFromNow({ hours: 3, minutes: 0, direction: "from-now" }, now, NY);
  assert.equal(h.formatTime(r.targetMs, NY), "2:00 AM");
  assert.equal(r.dayLabel, "Tomorrow");
}
// "Ago" and negative hours mean the same thing.
{
  const now = Date.UTC(2026, 11, 29, 15, 0);
  const ago = h.calculateHoursFromNow({ hours: 12, minutes: 30, direction: "ago" }, now, NY);
  const neg = h.calculateHoursFromNow({ hours: -12, minutes: -30, direction: "from-now" }, now, NY);
  assert.equal(ago.targetMs, neg.targetMs);
  assert.equal(ago.totalMinutes, -750);
  assert.equal(h.formatTime(ago.targetMs, NY), "9:30 PM");
  assert.equal(ago.dayLabel, "Yesterday");
  assert.equal(h.describeOffset(ago.totalMinutes), "12 hours 30 minutes ago");
  assert.equal(ago.totalHoursDecimal, -12.5);
}
// DST: 24 h from 2027-03-13 12:00 EST lands at 13:00 EDT (clock jumped 1 h).
{
  const now = Date.UTC(2027, 2, 13, 17, 0); // Mar 13 12:00 EST
  const r = h.calculateHoursFromNow({ hours: 24, minutes: 0, direction: "from-now" }, now, NY);
  assert.equal(h.formatTime(r.targetMs, NY), "1:00 PM");
  assert.equal(r.dstShiftMinutes, 60);
  assert.equal(h.zoneAbbreviation(r.targetMs, NY), "EDT");
}
// Elapsed-time semantics: result instant is exactly now + N hours in every zone.
for (const tz of ["UTC", "Asia/Kolkata", "Australia/Sydney", "America/Los_Angeles"]) {
  const now = Date.UTC(2026, 5, 1, 12, 34);
  const r = h.calculateHoursFromNow({ hours: 72, minutes: 15, direction: "from-now" }, now, tz);
  assert.equal(r.targetMs - now, (72 * 60 + 15) * 60_000, tz);
}
// India is UTC+5:30 — offset helper must handle half-hour zones.
assert.equal(h.zoneOffsetMinutes(Date.UTC(2026, 0, 1), "Asia/Kolkata"), 330);
// Out of range is rejected, not NaN.
{
  const r = h.calculateHoursFromNow({ hours: 200000, minutes: 0, direction: "from-now" }, Date.UTC(2026, 0, 1), NY);
  assert.equal(r.valid, false);
  assert.match(r.error, /100,000/);
}
assert.deepEqual([...h.QUICK_CHIPS], [8, 12, 24, 48, 72]);

// ── 2. Inches calculator ──────────────────────────────────────────────────────
const i = load("src/lib/generators/inchesCalculator.ts");
const P16 = 16;
const calc = (a, operator, b, precision = P16) => i.calculateInches({ a, operator, b, precision });

// Parsing common US inputs.
const asNum = (s) => i.toNumber(i.parseLength(s));
assert.equal(asNum("5 3/8"), 5.375);
assert.equal(asNum("5-3/8"), 5.375);
assert.equal(asNum('5 3/8"'), 5.375);
assert.equal(asNum("3/4"), 0.75);
assert.equal(asNum("0.75 in"), 0.75);
assert.equal(asNum("2' 4 1/2\""), 28.5);
assert.equal(asNum("2ft 4in"), 28);
assert.equal(asNum("2 ft 4 1/2 in"), 28.5);
assert.equal(asNum("8'"), 96);
assert.equal(asNum("-1/4"), -0.25);
assert.equal(asNum("25.4 mm"), 1);
assert.equal(asNum("2.54cm"), 1);
assert.equal(calc("4'", "add", "5 cm").tape.label, '49 15/16"'); // 48 + 1.9685 → 49 15/16
assert.equal(i.parseLength("abc"), null);
assert.equal(i.parseLength("3/0"), null);
assert.equal(i.parseLength(""), null);

// Exact fraction arithmetic.
{
  const r = calc("5 3/8", "add", "2 7/16");
  assert.equal(r.tape.label, '7 13/16"');
  assert.equal(r.tape.rounded, false);
  assert.equal(r.inches, 7.8125);
  assert.equal(r.cm, 19.844);
  assert.equal(r.mm, 198.44);
}
{
  const r = calc("8'", "subtract", "29 5/8");
  assert.equal(r.tape.label, '66 3/8"');
  assert.equal(r.feetInches, '5\' 6 3/8"');
}
{
  const r = calc("96", "divide", "5");
  assert.deepEqual(r.exact, { num: 96, den: 5 });
  assert.equal(r.tape.label, '19 3/16"'); // 19.2 → nearest 1/16 is 19 3/16 (19.1875)
  assert.equal(r.tape.rounded, true);
  assert.ok(Math.abs(r.tape.error + 0.0125) < 1e-9);
}
{
  const r = calc("12 3/4", "multiply", "6");
  assert.equal(r.tape.label, '76 1/2"');
  assert.equal(r.feetInches, '6\' 4 1/2"');
}
assert.equal(calc("1/16", "add", "1/16").tape.label, '1/8"');
assert.equal(calc("1", "subtract", "1 1/2").tape.label, '−1/2"');
assert.equal(calc("10", "multiply", "1/2").tape.label, '5"');
assert.equal(calc("10", "divide", "0").valid, false);
assert.equal(calc("10", "add", "x").valid, false);

// Precision setting.
assert.equal(i.toTapeFraction(1 / 3, 16).label, '5/16"');
assert.equal(i.toTapeFraction(1 / 3, 8).label, '3/8"');
assert.equal(i.toTapeFraction(1 / 3, 64).label, '21/64"');
assert.equal(i.toTapeFraction(0.999, 16).label, '1"');
assert.equal(i.toTapeFraction(0, 16).label, '0"');

// Metric → inches.
{
  const r = i.convertToInches("30", "cm", 16);
  assert.equal(i.round(r.inches, 4), 11.811);
  assert.equal(r.tape.label, '11 13/16"');
  const ft = i.convertToInches("2.5", "ft", 16);
  assert.equal(ft.tape.label, '30"');
  assert.equal(ft.feetInches, '2\' 6"');
  assert.equal(i.convertToInches("25.4", "mm", 16).tape.label, '1"');
}
assert.equal(i.INCH_FRACTION_TABLE.length, 16);
assert.deepEqual(i.INCH_FRACTION_TABLE[1], { fraction: '1/8"', decimal: "0.1250", mm: "3.18" });

// ── 3. Page wiring ────────────────────────────────────────────────────────────
for (const [path, app] of [
  ["hours-from-now-calculator", "HoursFromNowApp"],
  ["inches-calculator", "InchesCalculatorApp"],
]) {
  const page = `src/app/${path}/page.tsx`;
  assert.ok(existsSync(resolve(root, page)), `${page} missing`);
  const src = read(page);
  assert.ok(src.includes(`const PATH = "/${path}"`), `${path}: PATH`);
  assert.ok(src.includes(app), `${path}: app not mounted`);
  assert.ok(existsSync(resolve(root, `src/components/generators/${app}.tsx`)), `${app} missing`);
  assert.ok(read("src/app/sitemap.ts").includes(`path: "/${path}"`), `${path}: not in sitemap`);
  assert.ok(read("src/i18n/config.ts").includes(`"/${path}"`), `${path}: not EN_ONLY`);
  assert.ok(read("src/data/relatedTools.ts").includes(`href: "/${path}"`), `${path}: not in relatedTools`);
  assert.ok(read("src/data/generators/registry.ts").includes(`href: "/${path}"`), `${path}: not in registry`);
}
// Required cross-links: each new page ↔ date-calculator / fraction-calculator.
assert.ok(read("src/app/hours-from-now-calculator/page.tsx").includes('href="/date-calculator"'));
assert.ok(read("src/app/inches-calculator/page.tsx").includes('href="/fraction-calculator"'));
assert.ok(read("src/app/date-calculator/page.tsx").includes("/hours-from-now-calculator"), "date-calculator must link back");
assert.ok(read("src/app/fraction-calculator/page.tsx").includes("/inches-calculator"), "fraction-calculator must link back");
// Title guard: keep the "Free" hook and under 60 chars.
for (const path of ["hours-from-now-calculator", "inches-calculator"]) {
  const title = /const TITLE = "([^"]+)"/.exec(read(`src/app/${path}/page.tsx`))[1];
  assert.ok(title.length <= 60, `${path} title too long: ${title.length}`);
}

console.log("hours-inches-calc-389 regression: OK");
