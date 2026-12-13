// G-46 /number-randomizer exclusion list & range regression (Item #698):
// Covers interval parsing, deduplication/merging, empty-pool protection,
// zero-leakage draw invariants (small & 1e9 ranges), CSV export formatting,
// and UI/page wiring without adding new pages.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { load } from "./lib/load-typescript.mjs";

const {
  parseExcludedNumbers,
  isNumberExcluded,
  summarizeNumberPool,
  formatExcludedIntervals,
  formatNumberDrawCsv,
  drawNumbers,
} = load("src/lib/generators/picker.ts");
const { createRng } = load("src/lib/randomGenerators.ts");

// 1. Parsing: commas, spaces, semicolons, newlines, ranges, unicode dashes, reversed ranges
{
  const parsed = parseExcludedNumbers("4, 10-25\n30 35; 42-40, 50–52, 60 .. 62, 70 to 72, 80 - 82");
  assert.deepEqual(parsed.invalidTokens, []);
  assert.deepEqual(parsed.intervals, [
    [4, 4],
    [10, 25],
    [30, 30],
    [35, 35],
    [40, 42],
    [50, 52],
    [60, 62],
    [70, 72],
    [80, 82],
  ]);
  assert.equal(parsed.excludedCount, 1 + 16 + 1 + 1 + 3 + 3 + 3 + 3 + 3);
  assert.equal(formatExcludedIntervals(parsed.intervals), "4, 10-25, 30, 35, 40-42, 50-52, 60-62, 70-72, 80-82");
}

// 2. Negative numbers vs ranges
{
  const parsed = parseExcludedNumbers("10 -5, -10--8, -3");
  assert.deepEqual(parsed.invalidTokens, []);
  assert.deepEqual(parsed.intervals, [
    [-10, -8],
    [-5, -5],
    [-3, -3],
    [10, 10],
  ]);
  assert.equal(parsed.excludedCount, 6);
}

// 3. Deduplication & merging overlapping / adjacent intervals
{
  const parsed = parseExcludedNumbers("10-20, 15-25, 26, 20, 10, 12-18");
  assert.deepEqual(parsed.invalidTokens, []);
  assert.deepEqual(parsed.intervals, [[10, 26]]);
  assert.equal(parsed.excludedCount, 17);
  assert.equal(isNumberExcluded(9, parsed.intervals), false);
  assert.equal(isNumberExcluded(10, parsed.intervals), true);
  assert.equal(isNumberExcluded(26, parsed.intervals), true);
  assert.equal(isNumberExcluded(27, parsed.intervals), false);
}

// 4. Invalid token isolation
{
  const parsed = parseExcludedNumbers("abc, 5, 10-12, 99999999999, 12x");
  assert.deepEqual(parsed.intervals, [
    [5, 5],
    [10, 12],
  ]);
  assert.deepEqual(parsed.invalidTokens, ["abc", "99999999999", "12x"]);
}

// 5. Pool summary & out-of-range clipping
{
  const excl = parseExcludedNumbers("-50-0, 10-25, 50, 101-500").intervals;
  const summary = summarizeNumberPool(1, 100, excl);
  assert.equal(summary.valid, true);
  assert.equal(summary.totalCount, 100);
  assert.equal(summary.excludedInRange, 17); // 10..25 (16) + 50 (1)
  assert.equal(summary.remainingCount, 83);
  assert.deepEqual(summary.validIntervals, [
    [1, 9],
    [26, 49],
    [51, 100],
  ]);
}

// 6. Empty-pool protection (unique and non-unique)
{
  const allOut = parseExcludedNumbers("1-50, 51-100").intervals;
  const s = summarizeNumberPool(1, 100, allOut);
  assert.equal(s.remainingCount, 0);
  assert.deepEqual(s.validIntervals, []);

  const r1 = drawNumbers(1, 100, 1, true, createRng(1), allOut);
  assert.deepEqual(r1.numbers, []);
  assert.match(r1.error ?? "", /No valid numbers left/);

  const r2 = drawNumbers(1, 100, 5, false, createRng(2), allOut);
  assert.deepEqual(r2.numbers, []);
  assert.match(r2.error ?? "", /No valid numbers left/);
}

// 7. Count > remaining valid pool protection
{
  const excl = parseExcludedNumbers("1-97").intervals; // only 98, 99, 100 left
  const tooMany = drawNumbers(1, 100, 4, true, createRng(3), excl);
  assert.deepEqual(tooMany.numbers, []);
  assert.match(tooMany.error ?? "", /only 3 valid numbers left/);

  const exact = drawNumbers(1, 100, 3, true, createRng(4), excl);
  assert.equal(exact.error, undefined);
  assert.deepEqual([...exact.numbers].sort((a, b) => a - b), [98, 99, 100]);

  const withRepeats = drawNumbers(1, 100, 20, false, createRng(5), excl);
  assert.equal(withRepeats.error, undefined);
  assert.equal(withRepeats.numbers.length, 20);
  assert.ok(withRepeats.numbers.every((n) => n === 98 || n === 99 || n === 100));
}

// 8. Zero leakage across 500 draws + full reachability of valid numbers
{
  const excl = parseExcludedNumbers("1-10, 20-35, 50, 80-95").intervals;
  const seen = new Set();
  for (let seed = 1; seed <= 500; seed++) {
    const uq = drawNumbers(1, 100, 15, true, createRng(seed), excl);
    assert.equal(uq.error, undefined);
    assert.equal(new Set(uq.numbers).size, 15);
    for (const n of uq.numbers) {
      assert.ok(n >= 1 && n <= 100, `out of range: ${n}`);
      assert.equal(isNumberExcluded(n, excl), false, `leaked excluded number: ${n}`);
      seen.add(n);
    }
  }
  // 100 - (10 + 16 + 1 + 16) = 57 valid numbers; all 57 should be reached across 7,500 draws.
  assert.equal(seen.size, 57, `expected all 57 valid numbers reachable, saw ${seen.size}`);
}

// 9. Huge range (1..1,000,000,000) with 999,999,990 excluded -> O(1) exact draw
{
  const excl = parseExcludedNumbers("1-999999990").intervals;
  const res = drawNumbers(1, 1_000_000_000, 10, true, createRng(42), excl);
  assert.equal(res.error, undefined);
  assert.deepEqual(
    [...res.numbers].sort((a, b) => a - b),
    [999999991, 999999992, 999999993, 999999994, 999999995, 999999996, 999999997, 999999998, 999999999, 1000000000],
  );
}

// 10. CSV export format
{
  const csv = formatNumberDrawCsv([42, 7, 100]);
  assert.equal(csv, "draw_order,number\n1,42\n2,7\n3,100\n");
}

// 11. Component & page wiring sanity
{
  const nrSrc = readFileSync("src/components/generators/NumberRandomizer.tsx", "utf8");
  for (const token of [
    "exclude-numbers-input",
    "data-remaining-tickets",
    "data-clear-exclusions",
    "data-export-csv",
    "parseExcludedNumbers",
    "summarizeNumberPool",
    "formatNumberDrawCsv",
  ]) {
    assert.ok(nrSrc.includes(token), `NumberRandomizer.tsx missing ${token}`);
  }
  const pageSrc = readFileSync("src/app/number-randomizer/page.tsx", "utf8");
  assert.ok(pageSrc.includes("unsold or void"), "page.tsx should mention unsold or void ticket exclusion");
}

console.log("PASS: G-46 /number-randomizer exclusion list, range merging, empty-pool protection & CSV export verified.");
