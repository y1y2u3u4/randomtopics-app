// Three finished example pools for /super-bowl-squares (fictional people).
// Built with the same applyAction() the tool uses, with a fixed seed, so the
// example boards always follow the real rules.
import { applyAction, cleanSettings, newBoard, type SquaresAction, type SquaresBoard, type SquaresSettings } from "@/lib/squares";

function seeded(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function build(settings: SquaresSettings, people: [string, number][], fill: string | null, scores: [number, number][], seed: number): SquaresBoard {
  const rand = seeded(seed);
  const clean = cleanSettings(settings);
  if (!clean) throw new Error(`Bad example settings: ${settings.title}`);
  let board = newBoard(clean);
  const run = (action: SquaresAction) => {
    const result = applyAction(board, action, true, rand);
    if ("error" in result) throw new Error(`Example ${settings.title}: ${result.error}`);
    board = result.board;
  };
  const open = Array.from({ length: 100 }, (_, i) => i);
  for (const [name, count] of people) {
    for (let k = 0; k < count; k++) {
      const cell = open.splice(Math.floor(rand() * open.length), 1)[0];
      run({ type: "claim", cell, name });
      if (rand() < 0.85) run({ type: "paid", cell, paid: true });
    }
  }
  if (fill) run({ type: "fill", name: fill });
  run({ type: "lock" });
  scores.forEach(([home, away], q) => run({ type: "score", q: q as 0 | 1 | 2 | 3, score: { home, away } }));
  return board;
}

export interface SquaresExample { chip: string; title: string; setup: string; board: SquaresBoard }

export const SQUARES_EXAMPLES: SquaresExample[] = [
  {
    chip: "Office · $5",
    title: "Office pool: 24 coworkers, $5 a square",
    setup: "$5 a square, up to 6 each, 20/20/20/40 split. 24 coworkers took 94 squares; the organizer filled the last 6 with \"House\" before the draw.",
    board: build(
      { title: "Accounts Team Super Bowl Pool", home: "NFC", away: "AFC", price: "$5", maxPerPerson: 6, payouts: [20, 20, 20, 40] },
      [["Maria", 6], ["Dev", 5], ["Tasha", 4], ["Kevin", 6], ["Priya", 3], ["Luis", 4], ["Jen", 5], ["Omar", 2], ["Becca", 4], ["Sam", 6], ["Hannah", 3], ["Marcus", 4], ["Aisha", 5], ["Tom", 2], ["Nina", 4], ["Raj", 3], ["Carla", 4], ["Ethan", 5], ["Lily", 2], ["Victor", 3], ["Grace", 4], ["Ben", 3], ["Zoe", 2], ["Andre", 5]],
      "House",
      [[7, 3], [14, 10], [21, 17], [27, 24]],
      20270214,
    ),
  },
  {
    chip: "Family · $1",
    title: "Family party: 9 relatives, $1 a square",
    setup: "$1 a square, no limit, an even 25/25/25/25 split. Nine relatives filled all 100 squares, the kids splitting the leftovers.",
    board: build(
      { title: "Ortiz Family Game Day", home: "NFC", away: "AFC", price: "$1", maxPerPerson: 0, payouts: [25, 25, 25, 25] },
      [["Grandpa", 15], ["Abuela", 12], ["Uncle Joe", 14], ["Tía Rosa", 10], ["Mateo", 9], ["Sofia", 9], ["Dad", 11], ["Mom", 11], ["Kids", 9]],
      null,
      [[3, 0], [10, 7], [17, 14], [20, 17]],
      7031,
    ),
  },
  {
    chip: "Fundraiser · $10",
    title: "Booster club fundraiser: 44 parents, $10 a square",
    setup: "$10 a square, max 3 each, a 10/20/10/60 split that saves the big prize for the final. 44 parents took all 100 squares.",
    board: build(
      { title: "Lincoln High Booster Squares", home: "NFC", away: "AFC", price: "$10", maxPerPerson: 3, payouts: [10, 20, 10, 60] },
      Array.from({ length: 44 }, (_, i) => [
        ["Avery", "Blake", "Casey", "Drew", "Emery", "Finley", "Gray", "Harper", "Indie", "Jules", "Kai", "Logan", "Morgan", "Noel", "Oakley", "Parker", "Quinn", "Reese", "Sage", "Taylor", "Uma", "Val", "Wren", "Xavi", "Yara", "Zane", "Alex", "Bri", "Cam", "Dani", "Eli", "Frankie", "Gabe", "Hollis", "Ira", "Jordan", "Kendall", "Lane", "Max", "Nico", "Ollie", "Pat", "Riley", "Shay"][i],
        i < 12 ? 3 : 2,
      ] as [string, number]),
      null,
      [[0, 7], [13, 10], [16, 17], [31, 24]],
      2027,
    ),
  },
];
