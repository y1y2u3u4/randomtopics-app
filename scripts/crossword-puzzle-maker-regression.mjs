// /crossword-puzzle-maker: every word lands in the grid, no stray letter runs, the answer key matches the puzzle,
// share links rebuild the same puzzle, and the page keeps its promises (free, no sign-up, no watermark).
import assert from "node:assert/strict";
import { readFileSync, existsSync, statSync } from "node:fs";
import { load } from "./lib/load-typescript.mjs";

const cw = load("src/lib/generators/crossword.ts");
const { CROSSWORD_THEMES } = load("src/data/crosswordThemes.ts");
const read = (p) => readFileSync(new URL("../" + p, import.meta.url), "utf8");

/** Every maximal run of 2+ letters is a placed word, every placed word reads back, and the grid is one piece. */
function checkGrid(x, label) {
  for (const p of x.placed) assert.equal(cw.readWord(x.grid, p), p.word, label + " readback " + p.word);
  const runs = [];
  for (let r = 0; r < x.rows; r++) { let s = ""; for (let c = 0; c <= x.cols; c++) { const ch = c < x.cols ? x.grid[r][c] : null; if (ch) s += ch; else { if (s.length > 1) runs.push(`A${r},${c - s.length}:${s}`); s = ""; } } }
  for (let c = 0; c < x.cols; c++) { let s = ""; for (let r = 0; r <= x.rows; r++) { const ch = r < x.rows ? x.grid[r][c] : null; if (ch) s += ch; else { if (s.length > 1) runs.push(`D${r - s.length},${c}:${s}`); s = ""; } } }
  assert.deepEqual(runs.sort(), x.placed.map((p) => `${p.dir === "across" ? "A" : "D"}${p.row},${p.col}:${p.word}`).sort(), label + " no stray runs / conflicts");
  const cells = x.grid.flatMap((row, r) => row.map((ch, c) => (ch ? [r, c] : null)).filter(Boolean));
  const seen = new Set([cells[0].join()]); const q = [cells[0]];
  while (q.length) { const [r, c] = q.pop(); for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = `${r + dr},${c + dc}`; if (!seen.has(k) && x.grid[r + dr]?.[c + dc]) { seen.add(k); q.push([r + dr, c + dc]); } } }
  assert.equal(seen.size, cells.length, label + " connected");
  assert.ok(x.rows <= cw.MAX_LEN && x.cols <= cw.MAX_LEN, label + " fits");
  // Numbers: unique per start cell, ascending in reading order.
  const nums = [...new Set(x.placed.map((p) => p.row * 1000 + p.col))].sort((a, b) => a - b).map((k) => cw.cellNumbers(x).get(k));
  assert.deepEqual(nums, nums.map((_, i) => i + 1), label + " numbering");
}

// Parsing: the separators teachers paste.
assert.deepEqual(cw.parseEntries("Santa: man in red\nelf - helper\nsleigh\t flies\n\n star "), [
  { word: "Santa", clue: "man in red" }, { word: "elf", clue: "helper" }, { word: "sleigh", clue: "flies" }, { word: "star", clue: "" },
]);
assert.equal(cw.cleanEntries([{ word: "Candy cane", clue: "x" }, { word: "candy-cane", clue: "dup" }, { word: "a", clue: "" }], 19).entries.length, 1, "spaces and dashes removed, duplicates dropped");

// Every theme: all words placed for most seeds, and always a valid grid.
let full = 0, runs = 0;
for (const t of CROSSWORD_THEMES) {
  assert.ok(t.entries.length >= 15 && t.entries.every((e) => e.clue.length > 5), t.id + " has clues");
  for (let seed = 1; seed <= 6; seed++) {
    const t0 = performance.now();
    const x = cw.buildCrossword(t.entries, seed);
    assert.ok(performance.now() - t0 < 2500, t.id + " fast enough");
    checkGrid(x, `${t.id}#${seed}`);
    runs++; if (!x.skipped.length) full++;
  }
}
assert.ok(full / runs >= 0.9, `all words placed in ${full}/${runs} theme layouts`);

// 30 typed words with no clues still makes a valid grid.
const thirty = "apple banana cherry grape lemon mango melon olive peach pear plum kiwi lime date fig guava papaya orange apricot coconut raisin tomato carrot potato onion pepper celery radish turnip garlic".split(" ").map((word) => ({ word, clue: "" }));
const big = cw.buildCrossword(thirty, 3);
checkGrid(big, "thirty");
assert.ok(big.placed.length >= 26, "most of 30 words fit: " + big.placed.length);
assert.equal(big.placed.length + big.skipped.length, 30);

// Shuffle changes the layout; same seed gives the same one.
const a1 = cw.buildCrossword(CROSSWORD_THEMES[0].entries, 7), a2 = cw.buildCrossword(CROSSWORD_THEMES[0].entries, 7), b1 = cw.buildCrossword(CROSSWORD_THEMES[0].entries, 8);
assert.deepEqual(a1, a2);
assert.notDeepEqual(a1.grid, b1.grid);

// Printing: the puzzle and its clues share page 1 (letter, 9.35in under the header), with readable squares.
for (const [label, x, bank] of [["christmas", a1, false], ["thirty+bank", big, true], ...CROSSWORD_THEMES.map((t) => [t.id, cw.buildCrossword(t.entries, 5), false])]) {
  const reserve = cw.clueInches(x, bank), cell = cw.printCell(x, reserve);
  assert.ok(x.rows * cell + reserve <= 9.35 + 1e-9, `${label}: ${x.rows}×${cell.toFixed(2)}in + ${reserve.toFixed(2)}in clues fits one page`);
  assert.ok(cell >= 0.25, `${label}: squares big enough to write in (${cell.toFixed(2)}in)`);
}

// Solving.
const sol = {}; for (const p of a1.placed) for (const [k, [r, c]] of cw.cellsOf(p).entries()) sol[`${r},${c}`] = p.word[k].toLowerCase();
assert.equal(cw.checkAnswers(a1, sol).solved, true);
const typo = { ...sol, [Object.keys(sol)[0]]: "#" };
assert.deepEqual([cw.checkAnswers(a1, typo).solved, cw.checkAnswers(a1, typo).wrong.length], [false, 1]);
const p0 = a1.placed[0], [r0, c0] = cw.cellsOf(p0)[0];
assert.ok(cw.wordsAt(a1, r0, c0).some((p) => p === p0));

// Share links: survive chat apps and rebuild the identical puzzle (the answer key a friend sees matches yours).
const puzzle = { title: "Zoë's «Ü» 🐋 quiz", seed: 123456789, entries: [{ word: "Ünïcode", clue: "It's 50% -- (a_b) ~ “quotes” 🐋." }, ...CROSSWORD_THEMES[3].entries] };
const link = cw.encodePuzzle(puzzle);
assert.match(link, /^1[A-Za-z0-9.-]+z$/, "no underscores and ends in a letter");
const back = cw.decodePuzzle(link);
assert.equal(back.title, puzzle.title);
assert.equal(back.entries[0].clue, puzzle.entries[0].clue);
assert.deepEqual(cw.buildCrossword(back.entries, back.seed), cw.buildCrossword(puzzle.entries.slice(0, cw.MAX_WORDS), puzzle.seed));
assert.ok(cw.encodePuzzle({ title: "x", seed: 1, entries: CROSSWORD_THEMES[0].entries }).length < 2400, "a 20-clue link stays short enough for chat apps");
for (const bad of ["", "1", "1z", "x" + link.slice(1), link.slice(0, -1), link.slice(0, 20) + "z", "1" + btoa("[1,2]") + "z", "1" + btoa('["t",-1,[["ab"],["cd"]]]') + "z", "1" + btoa('["t",1,[["a"]]]') + "z", "1" + "A".repeat(13000) + "z"]) assert.equal(cw.decodePuzzle(bad), null, bad.slice(0, 30));

// Page promises and wiring.
const tool = read("src/components/generators/CrosswordPuzzleMaker.tsx"), page = read("src/app/crossword-puzzle-maker/page.tsx");
assert.ok(tool.indexOf("history.replaceState") < tool.indexOf('track("crossword_open"'), "the link's contents leave the address bar before the first event");
for (const [, args] of tool.matchAll(/track\("[a-z_]+", (\{[^}]*\})/g)) assert.doesNotMatch(args, /title|clue|word:|encode/, "no puzzle text in analytics: " + args);
assert.doesNotMatch(tool, /randomtopics\.app/i, "printouts carry no watermark");
assert.match(tool, /answer key/i, "prints an answer page");
const { umamiDirectEvent } = load("src/lib/track.ts");
for (const e of ["generate", "shuffle", "print", "share", "open", "solved"]) assert.ok(umamiDirectEvent("crossword_" + e), e);
const title = /const TITLE = "([^"]+)"/.exec(page)[1], description = /DESCRIPTION =\s*"([^"]+)"/.exec(page)[1];
assert.ok(title.length <= 60 && /^Free /.test(title) && /Maker/.test(title) && /No Sign-Up/.test(title) && /Printable PDF/.test(title), title);
assert.ok(description.length >= 120 && description.length <= 160, String(description.length));
assert.match(page, /HowTo/, "HowTo JSON-LD");
for (const f of ["src/app/sitemap.ts", "src/i18n/config.ts", "src/data/adPublicPaths.json", "public/llms.txt", "scripts/lib/assert-sitemap.mjs", "src/app/bingo-card-generator/page.tsx"]) assert.ok(read(f).includes("/crossword-puzzle-maker"), f);
assert.ok(existsSync(new URL("../public/og/crossword-puzzle-maker.jpg", import.meta.url)) && statSync(new URL("../public/og/crossword-puzzle-maker.jpg", import.meta.url)).size > 10_000, "OG image");
console.log(`crossword-puzzle-maker: ok (${full}/${runs} theme layouts complete, 30 words → ${big.placed.length} placed)`);
