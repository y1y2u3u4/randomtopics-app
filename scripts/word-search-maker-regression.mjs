// /word-search-maker: every word is in the grid exactly once and reads back, overlaps agree, the answer key is the
// puzzle with filler removed, levels and shapes are honoured, share links rebuild the same puzzle, and the page
// keeps its promises (free, no sign-up, no watermark).
import assert from "node:assert/strict";
import { readFileSync, existsSync, statSync } from "node:fs";
import { load } from "./lib/load-typescript.mjs";

const ws = load("src/lib/generators/wordSearch.ts");
const { CROSSWORD_THEMES } = load("src/data/crosswordThemes.ts");
const read = (p) => readFileSync(new URL("../" + p, import.meta.url), "utf8");
const DIAG = (p) => p.dr !== 0 && p.dc !== 0, BACK = (p) => p.dr < 0 || p.dc < 0 || (p.dr < 0 && p.dc > 0);

function check(x, o, label) {
  const mask = ws.shapeMask(x.shape, x.size);
  assert.equal(x.grid.length, x.size);
  for (let r = 0; r < x.size; r++) for (let c = 0; c < x.size; c++) {
    assert.equal(Boolean(x.grid[r][c]), mask[r][c], `${label} every square in the shape has a letter, none outside (${r},${c})`);
    if (x.grid[r][c]) assert.match(x.grid[r][c], /^[A-Z]$/, label);
    if (x.answer[r][c]) assert.equal(x.answer[r][c], x.grid[r][c], `${label} answer key matches puzzle (${r},${c})`);
  }
  const used = new Set();
  for (const p of x.placed) {
    const cells = ws.cellsOf(p);
    assert.equal(cells.map(([r, c]) => x.grid[r][c]).join(""), p.word, `${label} ${p.word} reads back`);
    assert.equal(cells.map(([r, c]) => x.answer[r][c]).join(""), p.word, `${label} ${p.word} in answer key`);
    for (const [r, c] of cells) used.add(`${r},${c}`);
    if (o.level === "easy") assert.ok((p.dr === 0 && p.dc === 1) || (p.dr === 1 && p.dc === 0), `${label} easy: ${p.word} across/down only`);
    if (o.level === "medium") assert.ok(p.dc >= 0 && !(p.dr === -1 && p.dc === 0) && (p.dr >= 0 || p.dc === 1), `${label} medium: ${p.word} never backwards`);
    // Exactly once, unless the word is a piece of a longer word in the list.
    const inside = x.placed.some((q) => q !== p && (q.word.includes(p.word) || [...q.word].reverse().join("").includes(p.word)));
    if (!inside) assert.equal(ws.findAll(x.grid, p.word).length, 1, `${label} ${p.word} appears exactly once`);
  }
  // Answer grid holds only the words.
  for (let r = 0; r < x.size; r++) for (let c = 0; c < x.size; c++) assert.equal(Boolean(x.answer[r][c]), used.has(`${r},${c}`), `${label} no filler in answer key`);
}

// Parsing shares the crossword's separators.
assert.deepEqual(ws.cleanWords(ws.parseEntries("Candy cane\ncandy-cane\nelf: helper\na\n")).map((e) => e.word), ["CANDYCANE", "ELF"]);

// Every theme × level × shape: all words placed, valid grid.
let full = 0, runs = 0, diag = 0, back = 0, mediumWords = 0, hardWords = 0;
for (const t of CROSSWORD_THEMES) for (const level of ws.LEVELS) for (const shape of ws.SHAPES) for (let seed = 1; seed <= 3; seed++) {
  const o = { level, shape, size: null };
  const t0 = performance.now();
  const x = ws.buildWordSearch(t.entries, seed, o);
  assert.ok(performance.now() - t0 < 800, `${t.id} ${level} ${shape} fast enough`);
  check(x, o, `${t.id}/${level}/${shape}#${seed}`);
  runs++; if (!x.skipped.length) full++;
  if (level === "medium") { mediumWords += x.placed.length; diag += x.placed.filter(DIAG).length; }
  if (level === "hard") { hardWords += x.placed.length; back += x.placed.filter(BACK).length; }
  assert.equal(x.placed.length + x.skipped.length, ws.cleanWords(t.entries).length);
}
assert.equal(full, runs, `all words placed in ${full}/${runs} theme layouts`);
assert.ok(diag / mediumWords >= 0.3, `medium really uses diagonals (${diag}/${mediumWords})`);
assert.ok(back / hardWords >= 0.3, `hard really hides words backwards (${back}/${hardWords})`);

// 30 typed words, fixed sizes, and a too-small grid reports what didn't fit.
const thirty = "apple banana cherry grape lemon mango melon olive peach pear plum kiwi lime date fig guava papaya orange apricot coconut raisin tomato carrot potato onion pepper celery radish turnip garlic".split(" ").map((word) => ({ word, clue: "" }));
for (const shape of ws.SHAPES) { const o = { level: "hard", shape, size: null }; const x = ws.buildWordSearch(thirty, 9, o); check(x, o, "thirty/" + shape); assert.equal(x.skipped.length, 0, "30 words fit: " + shape); assert.ok(x.size <= ws.MAX_SIZE); }
for (const size of [10, 12, 15, 18, 20]) { const o = { level: "medium", shape: "square", size }; const x = ws.buildWordSearch(CROSSWORD_THEMES[1].entries, 4, o); assert.equal(x.size, size); check(x, o, "size" + size); }
const tiny = ws.buildWordSearch(thirty, 2, { level: "easy", shape: "square", size: 8 });
check(tiny, { level: "easy" }, "tiny"); assert.ok(tiny.skipped.length > 0 && tiny.placed.length + tiny.skipped.length === 30, "overflow is reported, not dropped silently");
// Substring words (STAR in STARFISH) and palindromes still build.
const sub = ws.buildWordSearch([{ word: "starfish", clue: "" }, { word: "star", clue: "" }, { word: "level", clue: "" }, { word: "fish", clue: "" }], 5, { level: "hard", shape: "square", size: null });
check(sub, { level: "hard" }, "substrings"); assert.equal(sub.skipped.length, 0);

// Same seed → same puzzle; shuffle → different.
const o = { level: "hard", shape: "heart", size: null };
assert.deepEqual(ws.buildWordSearch(CROSSWORD_THEMES[0].entries, 7, o), ws.buildWordSearch(CROSSWORD_THEMES[0].entries, 7, o));
assert.notDeepEqual(ws.buildWordSearch(CROSSWORD_THEMES[0].entries, 7, o).grid, ws.buildWordSearch(CROSSWORD_THEMES[0].entries, 8, o).grid);

// Solving: first+last letter in either order finds the word; anything else doesn't.
const a = ws.buildWordSearch(CROSSWORD_THEMES[2].entries, 3, { level: "hard", shape: "square", size: null });
for (const p of a.placed) {
  const cells = ws.cellsOf(p), s = cells[0], e = cells[cells.length - 1];
  assert.equal(ws.matchSelection(a, s, e)?.word, p.word); assert.equal(ws.matchSelection(a, e, s)?.word, p.word);
  assert.deepEqual(ws.lineCells(s, e), cells.map(([r, c]) => [r, c]));
}
assert.equal(ws.matchSelection(a, [0, 0], [0, 0]), null);
assert.equal(ws.lineCells([0, 0], [1, 2]), null, "knight moves aren't a line");

// Printing: the grid and its word list fit one letter page (9.35in under the header), letters readable.
for (const t of CROSSWORD_THEMES) for (const large of [false, true]) for (const hints of [false, true]) {
  const x = ws.buildWordSearch(t.entries, 5, { level: "medium", shape: "square", size: null });
  const reserve = ws.listInches(x, large, hints), cell = ws.printCell(x, reserve, large);
  assert.ok(x.size * cell + reserve <= 9.35 + 1e-9, `${t.id}: grid + list fits one page`);
  assert.ok(cell >= 0.34, `${t.id}: letters big enough (${cell.toFixed(2)}in)`);
}
const big = ws.buildWordSearch(thirty, 9, { level: "hard", shape: "square", size: 20 });
assert.ok(20 * ws.printCell(big, ws.listInches(big, true, false), true) + ws.listInches(big, true, false) <= 9.35 + 1e-9, "20×20 large print still one page");

// Share links: survive chat apps and rebuild the identical puzzle.
const puzzle = { title: "Zoë's «Ü» 🐋 hunt", seed: 123456789, opts: { level: "hard", shape: "circle", size: 15 }, entries: [{ word: "Ünïcode", clue: "50% -- (a_b) “quotes” 🐋" }, ...CROSSWORD_THEMES[3].entries] };
const link = ws.encodeSearch(puzzle);
assert.match(link, /^1[A-Za-z0-9.-]+z$/, "no underscores and ends in a letter");
const backP = ws.decodeSearch(link);
assert.equal(backP.title, puzzle.title); assert.deepEqual(backP.opts, puzzle.opts);
assert.deepEqual(ws.buildWordSearch(backP.entries, backP.seed, backP.opts), ws.buildWordSearch(puzzle.entries, puzzle.seed, puzzle.opts));
assert.deepEqual(ws.decodeSearch(ws.encodeSearch({ ...puzzle, opts: { level: "easy", shape: "square", size: null } })).opts.size, null);
assert.ok(ws.encodeSearch({ title: "x", seed: 1, opts: o, entries: CROSSWORD_THEMES[0].entries.map((e) => ({ word: e.word, clue: "" })) }).length < 600, "a 20-word link is short");
for (const bad of ["", "1", "1z", "x" + link.slice(1), link.slice(0, -1), link.slice(0, 20) + "z", "1" + btoa('["t",1,9,0,0,[["ab"],["cd"]]]') + "z", "1" + btoa('["t",1,0,0,7,[["ab"],["cd"]]]') + "z", "1" + btoa('["t",1,0,0,0,[["a"]]]') + "z", "1" + "A".repeat(11000) + "z"]) assert.equal(ws.decodeSearch(bad), null, bad.slice(0, 30));

// Page promises and wiring.
const tool = read("src/components/generators/WordSearchMaker.tsx"), page = read("src/app/word-search-maker/page.tsx");
assert.ok(tool.indexOf("history.replaceState") < tool.indexOf('track("word_search_open"'), "the link's contents leave the address bar before the first event");
for (const [, args] of tool.matchAll(/track\("[a-z_]+", (\{[^}]*\})/g)) assert.doesNotMatch(args, /title|hint|word:|encode/, "no puzzle text in analytics: " + args);
assert.doesNotMatch(tool, /randomtopics\.app/i, "printouts carry no watermark");
assert.match(tool, /answer key/i, "prints an answer page");
const { umamiDirectEvent } = load("src/lib/track.ts");
for (const e of ["generate", "shuffle", "print", "share", "open", "solved"]) assert.ok(umamiDirectEvent("word_search_" + e), e);
const title = /const TITLE = "([^"]+)"/.exec(page)[1], description = /DESCRIPTION =\s*"([^"]+)"/.exec(page)[1];
assert.ok(title.length <= 60 && /^Free /.test(title) && /Maker/.test(title) && /No Sign-Up/.test(title) && /Printable PDF/.test(title), title);
assert.ok(description.length >= 120 && description.length <= 160, String(description.length));
assert.match(page, /HowTo/, "HowTo JSON-LD");
for (const f of ["src/app/sitemap.ts", "src/i18n/config.ts", "src/data/adPublicPaths.json", "public/llms.txt", "scripts/lib/assert-sitemap.mjs", "src/app/crossword-puzzle-maker/page.tsx", "src/app/bingo-card-generator/page.tsx"]) assert.ok(read(f).includes("/word-search-maker"), f);
assert.ok(page.includes('href="/crossword-puzzle-maker"'), "links back to the crossword maker");
assert.ok(existsSync(new URL("../public/og/word-search-maker.jpg", import.meta.url)) && statSync(new URL("../public/og/word-search-maker.jpg", import.meta.url)).size > 10_000, "OG image");
console.log(`word-search-maker: ok (${full}/${runs} layouts complete; diagonals ${diag}/${mediumWords} in medium, backwards ${back}/${hardWords} in hard)`);
