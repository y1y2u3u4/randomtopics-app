// Puzzle makers open on a word list that fits the date (12/30 showed "Christmas" a week late, queue #552).
// The page computes it on the server and passes it as a prop, so server HTML and first client render match.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { load } from "./lib/load-typescript.mjs";

const { seasonalThemeId } = load("src/lib/seasonalTheme.ts");
const { CROSSWORD_THEMES } = load("src/data/crosswordThemes.ts");
const at = (s) => seasonalThemeId(new Date(s + "T12:00:00Z"));
const cases = {
  "2026-12-25": "christmas", "2026-12-26": "new-year", "2026-12-30": "new-year", "2027-01-05": "new-year",
  "2027-01-06": "winter", "2027-02-01": "valentines", "2027-02-14": "valentines", "2027-02-15": "winter",
  "2027-04-10": "spring", "2027-07-04": "summer", "2027-08-20": "back-to-school", "2027-10-20": "halloween",
  "2027-11-20": "thanksgiving", "2027-12-01": "christmas", "2028-02-29": "winter",
};
for (const [d, want] of Object.entries(cases)) assert.equal(at(d), want, d);
// Every day of a year maps to a real word list.
const ids = new Set(CROSSWORD_THEMES.map((t) => t.id));
for (let t = Date.UTC(2028, 0, 1); t < Date.UTC(2029, 0, 1); t += 864e5) assert.ok(ids.has(seasonalThemeId(new Date(t))), new Date(t).toISOString());
// UTC, not the machine's clock zone: the same instant gives the same answer everywhere.
assert.equal(seasonalThemeId(new Date("2026-12-25T23:30:00-05:00")), "new-year");

const read = (p) => readFileSync(new URL("../" + p, import.meta.url), "utf8");
for (const [page, comp] of [["src/app/crossword-puzzle-maker/page.tsx", "CrosswordPuzzleMaker"], ["src/app/word-search-maker/page.tsx", "WordSearchMaker"]]) {
  const src = read(page);
  assert.match(src, new RegExp(`<${comp} defaultThemeId=\\{seasonalThemeId\\(new Date\\(\\)\\)\\}`), page + " passes the server-side date pick");
  assert.match(src, /export const revalidate = \d+/, page + " is rebuilt so the pick moves with the calendar");
  const tool = read(`src/components/generators/${comp}.tsx`);
  assert.doesNotMatch(tool, /CROSSWORD_THEMES\[0\];/, comp + " doesn't hardcode the first theme");
  assert.doesNotMatch(tool, /new Date\(|seasonalThemeId/, comp + " doesn't read the clock while rendering");
}
console.log("seasonal-theme: ok");
