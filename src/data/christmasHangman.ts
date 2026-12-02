export type HangmanDifficultyId = "easy" | "medium" | "challenge";

export interface HangmanWord {
  word: string;
  clue: string;
  category: string;
}

export interface HangmanGroup {
  id: HangmanDifficultyId;
  label: string;
  rangeLabel: string;
  description: string;
  words: HangmanWord[];
}

export function countLetters(word: string): number {
  return (word.match(/[A-Za-z]/g) ?? []).length;
}

export function formatHangmanBlanks(word: string): string {
  return word
    .trim()
    .split(/\s+/)
    .map((part) =>
      part
        .split("")
        .map((ch) => (/[A-Za-z]/.test(ch) ? "_" : ch))
        .join(" "),
    )
    .join("   /   ");
}

export const CHRISTMAS_HANGMAN_GROUPS: HangmanGroup[] = [
  {
    id: "easy",
    label: "Easy",
    rangeLabel: "4–6 letters",
    description: "Short, familiar holiday words for quick warm-ups and younger grades.",
    words: [
      { word: "BELL", clue: "Rings on a sleigh or hangs as a shiny ornament.", category: "Music" },
      { word: "STAR", clue: "Bright shape placed at the very top of the tree.", category: "Decor" },
      { word: "GIFT", clue: "Wrapped in paper and tied with a ribbon.", category: "Tradition" },
      { word: "SLED", clue: "Wooden runner used to glide down snowy hills.", category: "Winter" },
      { word: "SNOW", clue: "Soft white flakes that fall from winter clouds.", category: "Winter" },
      { word: "PINE", clue: "Evergreen tree with needles that stays green all winter.", category: "Nature" },
      { word: "HOLLY", clue: "Prickly green leaves paired with bright red berries.", category: "Decor" },
      { word: "CAROL", clue: "A festive song sung together in December.", category: "Music" },
      { word: "FROST", clue: "Thin layer of ice crystals on a chilly morning window.", category: "Winter" },
      { word: "SANTA", clue: "Jolly gift-giver in a red suit who drives a sleigh.", category: "Characters" },
      { word: "ANGEL", clue: "Winged figure often seen on holiday cards and treetops.", category: "Decor" },
      { word: "COCOA", clue: "Warm chocolate drink topped with tiny marshmallows.", category: "Treats" },
      { word: "WREATH", clue: "Circular ring of evergreens hung on a front door.", category: "Decor" },
      { word: "TINSEL", clue: "Sparkling silver strands draped around tree branches.", category: "Decor" },
      { word: "SLEIGH", clue: "Open winter carriage pulled across the snow by reindeer.", category: "Characters" },
      { word: "CANDLE", clue: "Wax light placed on a table or windowsill for warmth.", category: "Decor" },
    ],
  },
  {
    id: "medium",
    label: "Medium",
    rangeLabel: "7–9 letters",
    description: "Mid-length seasonal vocabulary for upper elementary and middle school classes.",
    words: [
      { word: "SNOWMAN", clue: "Built from three stacked snowballs with a carrot nose.", category: "Winter" },
      { word: "CHIMNEY", clue: "Brick passage on the roof where smoke rises out.", category: "Tradition" },
      { word: "PRESENT", clue: "A surprise box waiting under the tree.", category: "Tradition" },
      { word: "GARLAND", clue: "Long decorative chain of greenery or beads.", category: "Decor" },
      { word: "LANTERN", clue: "Portable lamp that glows along a snowy path.", category: "Decor" },
      { word: "MITTENS", clue: "Warm knit hand-covers that keep thumbs separate.", category: "Winter" },
      { word: "ICICLES", clue: "Pointed spikes of frozen water hanging from eaves.", category: "Winter" },
      { word: "STOCKING", clue: "Oversized sock hung by the hearth for small treats.", category: "Tradition" },
      { word: "REINDEER", clue: "Antlered Arctic animals that pull the holiday sleigh.", category: "Characters" },
      { word: "ORNAMENT", clue: "Glass or wooden keepsake hung on an evergreen branch.", category: "Decor" },
      { word: "DECEMBER", clue: "The twelfth and final month of the calendar year.", category: "Tradition" },
      { word: "WORKSHOP", clue: "Busy North Pole room where wooden toys are built.", category: "Characters" },
      { word: "SNOWFLAKE", clue: "Six-sided ice crystal with a one-of-a-kind pattern.", category: "Winter" },
      { word: "MISTLETOE", clue: "Winter plant with white berries hung in a doorway.", category: "Decor" },
      { word: "FIREPLACE", clue: "Cozy stone hearth where logs crackle on cold nights.", category: "Tradition" },
      { word: "EVERGREEN", clue: "Tree that keeps its needles bright through winter.", category: "Nature" },
    ],
  },
  {
    id: "challenge",
    label: "Challenge",
    rangeLabel: "10+ letters & phrases",
    description: "Longer words and two-word holiday phrases for team rounds and tiebreakers.",
    words: [
      { word: "PEPPERMINT", clue: "Cool, minty flavor found in red-and-white striped treats.", category: "Treats" },
      { word: "NUTCRACKER", clue: "Painted wooden soldier famous from a winter ballet.", category: "Characters" },
      { word: "POINSETTIA", clue: "Potted holiday plant known for its bright red leaves.", category: "Nature" },
      { word: "GINGERBREAD", clue: "Spiced cookie dough baked into houses and little figures.", category: "Treats" },
      { word: "CANDLELIGHT", clue: "Soft golden glow from wicks during an evening concert.", category: "Decor" },
      { word: "WINTERTIME", clue: "The coldest season of the year, full of short days.", category: "Winter" },
      { word: "HOT CHOCOLATE", clue: "Steaming mug of rich cocoa topped with whipped cream.", category: "Treats" },
      { word: "CANDY CANES", clue: "Hook-shaped peppermint sweets hung on tree branches.", category: "Treats" },
      { word: "SNOW ANGELS", clue: "Winged outlines made by lying back in fresh powder.", category: "Winter" },
      { word: "JINGLE BELLS", clue: "Classic upbeat tune about a one-horse open sleigh.", category: "Music" },
      { word: "SILENT NIGHT", clue: "Peaceful, slow carol often sung by candlelight.", category: "Music" },
      { word: "SLEIGH BELLS", clue: "Small metal jingles fastened to a winter harness.", category: "Music" },
      { word: "WINTER BREAK", clue: "School holiday between December and the New Year.", category: "Tradition" },
      { word: "CHRISTMAS EVE", clue: "The evening right before December twenty-fifth.", category: "Tradition" },
      { word: "HOLIDAY CHEER", clue: "Warm, generous spirit shared with friends and neighbors.", category: "Tradition" },
      { word: "SNOWBALL FIGHT", clue: "Playful outdoor game of tossing packed snow.", category: "Winter" },
    ],
  },
];

export const CHRISTMAS_HANGMAN_TOTAL = CHRISTMAS_HANGMAN_GROUPS.reduce(
  (sum, group) => sum + group.words.length,
  0,
);
