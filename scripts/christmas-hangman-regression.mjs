// Christmas Hangman classroom pack regression test (G-08).
// Verifies original word list, letter-count grouping, view toggles, and
// cross-link from /charades/christmas without altering existing titles/meta.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { load } from "./lib/load-typescript.mjs";

const root = resolve(import.meta.dirname, "..");
let checks = 0;
const check = (ok, message) => { assert.ok(ok, message); checks++; };

const data = load("src/data/christmasHangman.ts");
const groups = data.CHRISTMAS_HANGMAN_GROUPS;
check(Array.isArray(groups) && groups.length === 3, "Three difficulty/length groups exist");
check(
  groups.map((g) => g.id).join(",") === "easy,medium,challenge",
  "Groups are ordered easy, medium, challenge",
);

const seen = new Set();
const UNSUITABLE = /\b(sex|sexual|drugs?|alcohol|beer|wine|drunk|kill|suicide|guns?|weapon\w*)\b/i;

for (const group of groups) {
  check(group.words.length >= 12, `${group.id}: at least 12 words (${group.words.length})`);
  for (const entry of group.words) {
    const key = entry.word.toLowerCase();
    check(!seen.has(key), `No duplicate word: ${entry.word}`);
    seen.add(key);

    const letters = data.countLetters(entry.word);
    if (group.id === "easy") {
      check(letters >= 4 && letters <= 6, `Easy word has 4-6 letters: ${entry.word} (${letters})`);
    } else if (group.id === "medium") {
      check(letters >= 7 && letters <= 9, `Medium word has 7-9 letters: ${entry.word} (${letters})`);
    } else {
      check(letters >= 10, `Challenge word/phrase has 10+ letters: ${entry.word} (${letters})`);
    }

    check(entry.clue && entry.clue.length >= 12, `Clue present for ${entry.word}`);
    check(entry.category && entry.category.length >= 3, `Category present for ${entry.word}`);
    check(!UNSUITABLE.test(`${entry.word} ${entry.clue}`), `Classroom-safe wording: ${entry.word}`);

    const blanks = data.formatHangmanBlanks(entry.word);
    const blankCount = (blanks.match(/_/g) || []).length;
    check(blankCount === letters, `Hangman blanks match letter count for ${entry.word}`);
  }
}

check(data.CHRISTMAS_HANGMAN_TOTAL === seen.size, `Total count matches unique words (${seen.size})`);

// Page & component wiring
const classroomPage = readFileSync(resolve(root, "src/app/classroom-packs/page.tsx"), "utf8");
check(classroomPage.includes("ChristmasHangmanPack"), "/classroom-packs renders ChristmasHangmanPack");
check(
  classroomPage.includes('title: { absolute: "Classroom Packs: Question of the Day, Debate & Speech Topics" }'),
  "/classroom-packs title unchanged",
);

const component = readFileSync(resolve(root, "src/components/ChristmasHangmanPack.tsx"), "utf8");
check(component.includes('id="christmas-hangman"'), "ChristmasHangmanPack has #christmas-hangman anchor");
check(component.includes("Classroom Projection / Printable Word List"), "Has Classroom Projection / Printable Word List view");
check(component.includes("Teacher Answer Key / Clues"), "Has Teacher Answer Key / Clues view");
check(component.includes("window.print()"), "Supports printing");

const charadesPage = readFileSync(resolve(root, "src/app/charades/christmas/page.tsx"), "utf8");
check(
  charadesPage.includes('href: "/classroom-packs#christmas-hangman"'),
  "/charades/christmas links to /classroom-packs#christmas-hangman",
);
check(
  charadesPage.includes("const TITLE = `Christmas Charades: ${COUNT} Free Words, 1-Tap Draw + Timer`;"),
  "/charades/christmas title matches Wave-43 CTR title",
);

console.log(`PASS ${checks} Christmas Hangman classroom pack assertions.`);
