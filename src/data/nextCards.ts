// "Next" recommendations driven by scene, not rotation (2026-10-28).
// Umami (Oct 27-28): switch-category chips that stay in the same scene ("This or That" ->
// couples / kids / work) were clicked ~10x more than the generic row, and every
// click that arrived on the target page went on to use it. So cards now stay in
// the visitor's scene (party -> party, classroom -> classroom, couples -> couples),
// and a result-level "next step" points at the next game and its full list.
import { RELATED_TOOLS } from "@/data/relatedTools";

export type NextTool = { href: string; label: string; emoji: string };
export type Scene = "couples" | "classroom" | "work" | "party";

const BY_HREF = new Map(RELATED_TOOLS.map((t) => [t.href, t]));
/** Tool entry for a href; label/emoji fall back to the RELATED_TOOLS entry. */
function t(href: string, label?: string, emoji?: string): NextTool {
  const known = BY_HREF.get(href);
  return { href, label: label ?? known?.label ?? href, emoji: emoji ?? known?.emoji ?? "🎲" };
}

// members: pages that belong to the scene (exclusive). picks: what they recommend, in order.
export const SCENES: { scene: Scene; members: string[]; picks: NextTool[] }[] = [
  {
    // Game-day pool page: football/party picks, not the seasonal (Christmas) party rotation.
    scene: "party",
    members: ["/super-bowl-squares", "/super-bowl-bingo", "/march-madness-bracket-generator"],
    picks: [
      t("/march-madness-bracket-generator", "March Madness Bracket Generator", "🏀"),
      t("/trivia-questions", "Trivia Questions", "❓"), t("/bingo-card-generator", "Bingo Card Generator", "🎱"),
      t("/bracket-maker", "Bracket Maker", "🏆"), t("/random-team-generator"), t("/charades"),
    ],
  },
  {
    scene: "couples",
    members: [
      "/couples-daily-question", "/this-or-that/couples", "/21-questions", "/deep-conversation-question-generator",
      "/topics/first-date-conversation-topics", "/topics/conversation-starters-for-couples", "/topics/couples-game-night-questions",
      "/date-ideas-generator", "/double-date-ideas", "/group-date-ideas", "/cheap-date-ideas", "/date-night-generator",
    ],
    picks: [
      t("/couples-daily-question", "Couples Daily Question", "💞"), t("/this-or-that/couples", "This or That for couples", "💞"),
      t("/date-ideas-generator", "Date Ideas Generator", "💘"),
      t("/21-questions"), t("/deep-conversation-question-generator"), t("/topics/first-date-conversation-topics", "First date topics", "☕"),
      t("/topics/couples-game-night-questions", "Couples game night", "🎲"), t("/would-you-rather"),
    ],
  },
  {
    scene: "classroom",
    members: [
      "/question-of-the-day-for-students", "/this-or-that/kids", "/would-you-rather/kids", "/charades/kids", "/riddles-for-kids",
      "/morning-meeting-questions", "/random-name-picker", "/random-group-generator", "/classroom-timer",
      "/topics/get-to-know-you-questions-for-students", "/topics/ethical-dilemmas-for-students",
    ],
    picks: [
      t("/question-of-the-day-for-students"), t("/this-or-that/kids", "This or That for kids", "🧒"), t("/would-you-rather/kids", "Would You Rather for kids", "🧒"),
      t("/charades/kids"), t("/riddles-for-kids"), t("/morning-meeting-questions"), t("/random-name-picker"), t("/random-group-generator"),
      t("/topics/get-to-know-you-questions-for-students", "Get-to-know-you questions", "🤝"),
    ],
  },
  {
    scene: "work",
    members: ["/question-of-the-day-for-work", "/this-or-that/work", "/topics/team-building-questions", "/topics/workplace-ethical-dilemmas"],
    picks: [
      t("/question-of-the-day-for-work"), t("/this-or-that/work", "This or That for work", "💼"),
      t("/topics/team-building-questions", "Team building questions", "🤝"), t("/icebreaker"), t("/two-truths-and-a-lie"),
      t("/random-team-generator"), t("/spin-the-wheel"),
    ],
  },
  {
    scene: "party",
    members: [
      "/truth-or-dare", "/spin-the-bottle", "/never-have-i-ever", "/most-likely-to", "/friends-wrapped", "/would-you-rather", "/this-or-that", "/charades", "/scattergories-list-generator", "/pictionary-word-generator",
      "/pictionary-words", "/pictionary-phrase-generator", "/two-truths-and-a-lie", "/hot-seat-questions", "/paranoia-questions", "/put-a-finger-down",
      "/yo-mama-randomizer", "/magic-8-ball", "/topics/truth-or-dare-questions", "/topics/never-have-i-ever-questions", "/topics/most-likely-to-questions",
      "/topics/would-you-rather-questions", "/topics/this-or-that-questions", "/topics/random-questions-to-ask-friends",
    ],
    picks: [
      t("/truth-or-dare"), t("/spin-the-bottle"), t("/never-have-i-ever"), t("/most-likely-to"), t("/would-you-rather"), t("/this-or-that"), t("/charades"),
      t("/two-truths-and-a-lie"), t("/scattergories-list-generator"), t("/pictionary-word-generator"), t("/hot-seat-questions"), t("/paranoia-questions"), t("/put-a-finger-down"),
    ],
  },
];

export function sceneOf(path: string): Scene | undefined {
  return SCENES.find((s) => s.members.includes(path))?.scene;
}

/** Same-scene picks for a page (null when the page is not in a scene), skipping itself. */
export function sceneNext(path: string, count = 3): NextTool[] | null {
  const hit = SCENES.find((s) => s.members.includes(path));
  if (!hit) return null;
  const others = hit.picks.filter((p) => p.href !== path);
  // Start after the page's own position among the picks so neighbours differ.
  const at = hit.picks.findIndex((p) => p.href === path);
  const ordered = at >= 0 ? [...hit.picks.slice(at + 1), ...hit.picks.slice(0, at)] : others;
  return ordered.filter((p) => p.href !== path).slice(0, count);
}

// "Next step" row under the result: the next game in the same scene, and after a few
// generations the full list/collection of this page's own type.
export type NextStep = { next: NextTool; collection: NextTool };
export const NEXT_STEPS: Record<string, NextStep> = {
  "/charades": { next: t("/this-or-that", "Play This or That next", "⚖️"), collection: t("/charades/kids", "Easy charades for kids", "🧸") },
  "/charades/kids": { next: t("/riddles-for-kids", "Try riddles for kids next", "🧩"), collection: t("/charades", "All 500+ charades words", "🎭") },
  "/charades/christmas": { next: t("/question-of-the-day/christmas", "Christmas question of the day", "🎄"), collection: t("/trivia-questions/christmas", "Christmas trivia questions", "🎅") },
  "/question-of-the-day/christmas": { next: t("/charades/christmas", "Play Christmas charades next", "🎅"), collection: t("/christmas-name-generator", "Get a Christmas & Santa name", "🎁") },
  "/paladin-name-generator": { next: t("/dnd-character-generator", "Roll a character sheet", "🛡️"), collection: t("/dnd-name-generator", "Find more fantasy names", "✨") },
  "/dnd-character-generator": { next: t("/point-buy-calculator-5e", "Adjust your point buy", "🐉"), collection: t("/dnd-name-generator", "Find fantasy names", "✨") },
  "/random-string-generator": { next: t("/random-letter-generator", "Generate random letters", "🔑"), collection: t("/username-generator", "Generate a username", "✨") },
  "/pixel-font-generator": { next: t("/small-caps-generator", "Try small caps", "👾"), collection: t("/fancy-text-generator", "Browse Unicode styles", "✨") },
  "/small-caps-generator": { next: t("/fancy-text-generator", "Try more Unicode styles", "🔡"), collection: t("/subscript-generator", "Try subscript and superscript", "✨") },
  "/christmas-name-generator": { next: t("/secret-santa-generator", "Draw Secret Santa names next", "🎁"), collection: t("/charades/christmas", "Christmas charades words", "🎅") },
  "/new-years-resolution-generator": { next: t("/most-likely-to", "Play Most Likely To next", "👉"), collection: t("/question-of-the-day/christmas", "Christmas question of the day", "🎄") },
  "/aesthetic-bio-maker": { next: t("/aesthetic-username-generator", "Match it with an aesthetic username", "✨"), collection: t("/fancy-text-generator", "Fancy Unicode text generator", "🔤") },
  "/cyberpunk-name-generator": { next: t("/character-name-generator", "Roll a full character name next", "🎭"), collection: t("/oc-name-generator", "OC name generator", "🖋️") },
  "/roblox-font-generator": { next: t("/adopt-me-font-generator", "Try Adopt Me bubble PNG fonts next", "🐾"), collection: t("/aesthetic-bio-maker", "Build an aesthetic bio", "✨") },
  "/secret-santa-generator": { next: t("/charades/christmas", "Play Christmas charades next", "🎅"), collection: t("/question-of-the-day/christmas", "Christmas question of the day", "🎄") },
  "/pictionary-word-generator": { next: t("/charades", "Act it out: Charades", "🎭"), collection: t("/pictionary-words", "240 Pictionary words to print", "🖍️") },
  "/scattergories-list-generator": { next: t("/charades", "Play Charades next", "🎭"), collection: t("/random-category-generator", "All 150+ random categories", "🔤") },
  "/this-or-that": { next: t("/would-you-rather", "Play Would You Rather next", "🤔"), collection: t("/topics/this-or-that-questions", "Full This or That question list", "📋") },
  "/would-you-rather": { next: t("/this-or-that", "Play This or That next", "⚖️"), collection: t("/topics/would-you-rather-questions", "Full Would You Rather list", "📋") },
  "/truth-or-dare": { next: t("/never-have-i-ever", "Play Never Have I Ever next", "🙊"), collection: t("/topics/truth-or-dare-questions", "Full Truth or Dare list", "📋") },
  "/never-have-i-ever": { next: t("/truth-or-dare", "Play Truth or Dare next", "🎲"), collection: t("/topics/never-have-i-ever-questions", "Full Never Have I Ever list", "📋") },
  "/friends-wrapped": { next: t("/most-likely-to", "Play Most Likely To next", "👉"), collection: t("/topics/random-questions-to-ask-friends", "Questions to ask friends", "💬") },
  "/most-likely-to": { next: t("/never-have-i-ever", "Play Never Have I Ever next", "🙊"), collection: t("/topics/most-likely-to-questions", "Full Most Likely To list", "📋") },
  "/two-truths-and-a-lie": { next: t("/hot-seat-questions", "Hot Seat questions next", "🔥"), collection: t("/topics/two-truths-and-a-lie-ideas", "Two Truths ideas list", "📋") },
  "/hot-seat-questions": { next: t("/truth-or-dare", "Play Truth or Dare next", "🎲"), collection: t("/question-generator", "500+ questions for any group", "🎯") },
  "/conversation": { next: t("/deep-conversation-question-generator", "Go deeper: deep questions", "🌊"), collection: t("/topics/funny-conversation-topics", "Funny conversation topics list", "📋") },
  "/question-of-the-day": { next: t("/would-you-rather", "Play Would You Rather next", "🤔"), collection: t("/topic-of-the-day", "Today's discussion topic", "📅") },
  "/question-of-the-day-for-students": { next: t("/this-or-that/kids", "This or That for kids next", "🧒"), collection: t("/topics/get-to-know-you-questions-for-students", "Get-to-know-you question list", "📋") },
  "/question-of-the-day-for-work": { next: t("/icebreaker", "Icebreaker questions next", "🧊"), collection: t("/topics/team-building-questions", "Team building question list", "📋") },
  "/couples-daily-question": { next: t("/this-or-that/couples", "This or That for couples next", "💞"), collection: t("/topics/first-date-conversation-topics", "First date topics list", "📋") },
  "/icebreaker": { next: t("/two-truths-and-a-lie", "Two Truths and a Lie next", "🕵️"), collection: t("/topics/team-building-questions", "Team building question list", "📋") },
  "/spin-the-wheel": { next: t("/decision-maker", "Let it decide: Decision Maker", "🧭"), collection: t("/question-generator", "500+ questions to spin on", "🎯") },
  "/debate": { next: t("/group-discussion-topics", "Group discussion topics next", "🧑‍🤝‍🧑"), collection: t("/debate/motions", "Debate motions list", "📜") },
  "/speech": { next: t("/impromptu-speech-topics", "Practice impromptu topics next", "⏱️"), collection: t("/5-minute-speech-topics", "5-minute speech topics", "🕔") },
  "/writing": { next: t("/story-prompt-generator", "Story prompts next", "📖"), collection: t("/journal-prompts", "Journal prompts to keep going", "📓") },
  "/random-idea-generator": { next: t("/random-character-generator", "Make a character next", "🎭"), collection: t("/writing", "500+ writing prompts", "✍️") },
  "/magic-8-ball": { next: t("/decision-maker", "Let it decide: Decision Maker", "🧭"), collection: t("/yes-or-no-wheel", "Spin the yes or no wheel", "🎡") },
  "/random-pokemon-generator": { next: t("/random-team-generator", "Split into teams next", "👥"), collection: t("/random-nba-player-generator", "Random NBA players next", "🏀") },
  "/tarkov-random-weapon-generator": { next: t("/random-team-generator", "Split your squad into teams", "👥"), collection: t("/random-pokemon-generator", "Random Pokémon next", "⚡") },
  "/trivia-questions": { next: t("/charades", "Charades next", "🎭"), collection: t("/trivia-questions/halloween", "Halloween trivia", "🎃") },
};

// "Switch category" families added 2026-10-28 for pages that had no switch row.
export const EXTRA_CATEGORY_FAMILIES: NextTool[][] = [
  [t("/topics/team-building-questions", "Team building", "🤝"), t("/topics/workplace-ethical-dilemmas", "Workplace ethics", "⚖️"), t("/question-of-the-day-for-work", "Daily for work", "💼"), t("/this-or-that/work", "This or That at work", "💼")],
  [t("/date-ideas-generator", "Date ideas", "💘"), t("/double-date-ideas", "Double dates", "👯"), t("/group-date-ideas", "Group dates", "🎉"), t("/cheap-date-ideas", "Cheap dates", "🪙"), t("/date-night-generator", "Date night", "🕯️")],
  [t("/topics/couples-game-night-questions", "Game night", "🎲"), t("/topics/conversation-starters-for-couples", "Conversation starters", "💬"), t("/couples-daily-question", "Daily question", "💞"), t("/this-or-that/couples", "This or That", "⚖️")],
  [t("/topics/get-to-know-you-questions-for-students", "Get to know you", "🤝"), t("/question-of-the-day-for-students", "Daily for students", "🎒"), t("/this-or-that/kids", "This or That", "🧒"), t("/would-you-rather/kids", "Would You Rather", "🤔"), t("/charades/kids", "Charades", "🧸")],
  [t("/topics/ethical-dilemma-questions", "Ethical dilemmas", "⚖️"), t("/topics/ethical-dilemmas-for-adults", "For adults", "🧑"), t("/topics/ethical-dilemmas-for-students", "For students", "🎒"), t("/moral-dilemma-examples", "Famous dilemmas", "📚"), t("/philosophical-questions", "Philosophical", "🤔")],
  [t("/writing", "Writing prompts", "✍️"), t("/writing-topic-generator", "Writing topics", "🖋️"), t("/story-prompt-generator", "Story prompts", "📖"), t("/journal-prompts", "Journal prompts", "📓"), t("/essay-topic-generator", "Essay topics", "📝")],
  [t("/icebreaker", "Icebreakers", "🧊"), t("/two-truths-and-a-lie", "Two Truths", "🕵️"), t("/hot-seat-questions", "Hot Seat", "🔥"), t("/morning-meeting-questions", "Morning meeting", "🌅"), t("/question-of-the-day-for-work", "For work", "💼")],
  [t("/funny", "Funny topics", "🤪"), t("/funny-question-of-the-day", "Funny daily", "😄"), t("/topics/funny-conversation-topics", "Funny conversation", "😂"), t("/yo-mama-randomizer", "Yo Mama", "😂"), t("/debate/funny", "Funny debates", "🎤")],
  [t("/random-food-generator", "Random food", "🍜"), t("/food-wheel", "Food wheel", "🎡"), t("/random-recipe-generator", "Random recipes", "🍳"), t("/random-dessert-generator", "Random desserts", "🍰"), t("/random-cocktail-generator", "Random cocktails", "🍹")],
  [t("/username-generator", "Usernames", "🎮"), t("/aesthetic-username-generator", "Aesthetic usernames", "✨"), t("/discord-name-generator", "Discord names", "💬"), t("/xbox-username-generator", "Xbox gamertags", "🕹️"), t("/stylish-name-generator", "Stylish names", "🖋️")],
  [t("/japanese-name-generator", "Japanese names", "🇯🇵"), t("/japanese-name-converter", "Katakana converter", "🈷️"), t("/chinese-name-generator", "Chinese names", "🏮"), t("/korean-name-generator", "Korean names", "🇰🇷"), t("/french-name-generator", "French names", "🇫🇷"), t("/italian-name-generator", "Italian names", "🇮🇹")],
  [t("/decision-maker", "Decision maker", "🧭"), t("/yes-or-no-wheel", "Yes or No wheel", "✅"), t("/heads-or-tails", "Heads or Tails", "🪙"), t("/magic-8-ball", "Magic 8 Ball", "🎱"), t("/random-name-picker", "Name picker", "🎩")],
  [t("/god-name-generator", "God names", "⚡"), t("/fantasy-name-generator", "Fantasy names", "✨"), t("/dnd-name-generator", "D&D names", "⚔️"), t("/wizard-name-generator", "Wizard names", "🧙"), t("/dragonborn-name-generator", "Dragonborn names", "🐉")],
  [t("/random-4-digit-number-generator", "4-digit PINs", "🔢"), t("/random-number-generator", "Number generator", "🎯"), t("/number-randomizer", "Number randomizer", "🎲"), t("/1-or-2", "1 or 2 picker", "⚖️"), t("/random-password-generator", "Passwords", "🔐")],
  [t("/roast-me-in-one-sentence", "One-line roasts", "🔥"), t("/incorrect-quote-generator", "Incorrect quotes", "💬"), t("/hot-seat-questions", "Hot Seat", "🌶️"), t("/most-likely-to", "Most Likely To", "👉"), t("/two-truths-and-a-lie", "Two Truths", "🕵️")],
  [t("/morse-code-generator", "Morse Code", "📡"), t("/ascii-art-generator", "ASCII Art", "⌨️"), t("/pixel-font-generator", "Pixel Fonts", "👾"), t("/fancy-text-generator", "Fancy Text", "✨"), t("/glitch-text-generator", "Glitch Text", "⚡"), t("/small-caps-generator", "Small Caps", "🔡")],
  [t("/tier-list-maker", "Tier List Maker", "🏆"), t("/bracket-maker", "Bracket Maker", "⚔️"), t("/ship-tier-list", "Ship Tier List", "💞"), t("/my-9-movies", "My 9 Movies", "🎞️"), t("/my-9-albums", "My 9 Albums", "💿"), t("/my-9-books", "My 9 Books", "📚"), t("/book-bracket", "Book Bracket", "📖")],
];

// Coin and wheel phrasing pages (2026-10-28).
NEXT_STEPS["/toss-a-coin"] = { next: t("/dice-roller", "Roll a dice next", "🎲"), collection: t("/flip-a-coin", "Flip up to 10 coins at once", "🪙") };
NEXT_STEPS["/heads-or-tails"] = { next: t("/yes-or-no-wheel", "Spin the yes or no wheel", "✅"), collection: t("/decision-maker", "Choose between 3 or more options", "🧭") };
NEXT_STEPS["/picker-wheel"] = { next: t("/decision-maker", "Let it decide: Decision Maker", "🧭"), collection: t("/random-name-picker", "Draw several names at once", "🎩") };
NEXT_STEPS["/food-wheel"] = { next: t("/random-food-generator", "Get a dish idea", "🍜"), collection: t("/decision-maker", "Choose between 3 or more options", "🧭") };
NEXT_STEPS["/random-food-generator"] = { next: t("/food-wheel", "Spin your takeout picks on Food Wheel", "🎡"), collection: t("/random-recipe-generator", "Get a full random recipe next", "🍳") };
NEXT_STEPS["/funny-question-of-the-day"] = { next: t("/would-you-rather", "Play Would You Rather next", "🤔"), collection: t("/question-of-the-day", "General question of the day", "📅") };
NEXT_STEPS["/name-wheel"] = { next: t("/random-name-picker", "Draw several names at once", "🎩"), collection: t("/raffle-wheel", "Run a raffle draw", "🎟️") };
NEXT_STEPS["/spin-the-wheel-custom"] = { next: t("/picker-wheel", "Saved lists: Picker Wheel", "🎡"), collection: t("/spin-the-wheel", "Spin the topic wheel", "🎡") };
NEXT_STEPS["/random-wheel"] = { next: t("/number-randomizer", "Random number in any range", "🔢"), collection: t("/spin-the-wheel-custom", "Make your own wheel", "🎛️") };
NEXT_STEPS["/classroom-name-picker-wheel"] = { next: t("/random-team-generator", "Split the class into teams", "👥"), collection: t("/random-name-picker", "Draw several names at once", "🎩") };
NEXT_STEPS["/raffle-wheel"] = { next: t("/random-name-picker", "Draw several winners at once", "🎩"), collection: t("/wheel-of-names", "Plain wheel of names", "🎡") };
NEXT_STEPS["/yes-or-no-wheel"] = { next: t("/magic-8-ball", "Ask the Magic 8 Ball", "🎱"), collection: t("/spin-the-wheel-custom", "Make your own wheel", "🎛️") };
NEXT_STEPS["/wheel-of-names"] = { next: t("/raffle-wheel", "Run a raffle draw", "🎟️"), collection: t("/spin-the-wheel", "Spin the topic wheel", "🎡") };
NEXT_STEPS["/random-name-picker"] = { next: t("/wheel-of-names", "Spin it as a wheel", "🎡"), collection: t("/spin-the-wheel", "Spin the topic wheel", "🎡") };

// Small random tools (2026-10-28): link the six pages to each other and to the topic wheel.
NEXT_STEPS["/random-letter-generator"] = { next: t("/spin-the-wheel", "Spin the wheel for a category", "🎡"), collection: t("/random-word-generator", "Random words next", "🔠") };
NEXT_STEPS["/random-group-generator"] = { next: t("/random-team-generator", "Balance teams by skill", "👥"), collection: t("/spin-the-wheel", "Spin the wheel for a group topic", "🎡") };
NEXT_STEPS["/random-team-generator"] = { next: t("/spin-the-wheel", "Spin the wheel for a team challenge", "🎡"), collection: t("/random-group-generator", "Groups with together/apart rules", "🧩") };
NEXT_STEPS["/decision-maker"] = { next: t("/spin-the-wheel", "Spin the topic wheel next", "🎡"), collection: t("/yes-or-no-wheel", "Spin the yes or no wheel", "✅") };
NEXT_STEPS["/number-randomizer"] = { next: t("/1-or-2", "1-tap 1 or 2 picker", "🔢"), collection: t("/random-number-generator", "Random number generator 1–100", "🔢") };
NEXT_STEPS["/random-number-generator"] = { next: t("/spin-the-wheel", "Spin the wheel instead", "🎡"), collection: t("/number-randomizer", "Pick a number: 1 or 2, 1–10", "🔢") };
NEXT_STEPS["/username-generator"] = { next: t("/aesthetic-username-generator", "Try aesthetic usernames next", "✨"), collection: t("/discord-name-generator", "Discord & gaming names", "💬") };
NEXT_STEPS["/japanese-name-generator"] = { next: t("/japanese-name-converter", "Write your name in katakana", "🇯🇵"), collection: t("/chinese-name-generator", "Chinese name generator", "🏮") };
NEXT_STEPS["/god-name-generator"] = { next: t("/fantasy-world-generator", "Build a world for your pantheon", "🌍"), collection: t("/dnd-name-generator", "More D&D & fantasy names", "⚔️") };
NEXT_STEPS["/random-4-digit-number-generator"] = { next: t("/random-number-generator", "Pick any custom number range", "🔢"), collection: t("/random-password-generator", "Generate a strong password", "🔐") };
NEXT_STEPS["/roast-me-in-one-sentence"] = { next: t("/most-likely-to", "Play Most Likely To next", "👉"), collection: t("/yo-mama-randomizer", "648 clean Yo Mama jokes", "😂") };

// ---------------------------------------------------------------- other languages
export type LocaleCode = "es" | "pt" | "fr" | "tr" | "de" | "ja";

export function localeOfPath(path: string): LocaleCode | null {
  const seg = path.split("/")[1];
  return seg === "es" || seg === "pt" || seg === "fr" || seg === "tr" || seg === "de" || seg === "ja" ? seg : null;
}

// Spanish pages by scene (all real routes under /es); same-language picks only.
const ES = {
  party: [
    { href: "/es/truth-or-dare", label: "Verdad o reto", emoji: "🎲" },
    { href: "/es/never-have-i-ever", label: "Yo nunca", emoji: "🙊" },
    { href: "/es/most-likely-to", label: "Quién es más probable", emoji: "👉" },
    { href: "/es/would-you-rather", label: "¿Qué prefieres?", emoji: "🤔" },
    { href: "/es/this-or-that", label: "Esto o aquello", emoji: "⚖️" },
    { href: "/es/charades", label: "Mímica", emoji: "🎭" },
    { href: "/es/two-truths-and-a-lie", label: "Dos verdades y una mentira", emoji: "🕵️" },
    { href: "/es/hot-seat-questions", label: "Silla caliente", emoji: "🔥" },
    { href: "/es/spin-the-wheel", label: "Ruleta de temas", emoji: "🎡" },
  ],
  talk: [
    { href: "/es/conversation", label: "Temas de conversación", emoji: "💬" },
    { href: "/es/preguntas-profundas", label: "Preguntas profundas", emoji: "🌊" },
    { href: "/es/preguntas-filosoficas", label: "Preguntas filosóficas", emoji: "🧠" },
    { href: "/es/dilemas-morales", label: "Dilemas morales", emoji: "⚖️" },
    { href: "/es/icebreaker", label: "Rompehielos", emoji: "🧊" },
    { href: "/es/question-of-the-day", label: "Pregunta del día", emoji: "☀️" },
    { href: "/es/pregunta-diaria-pareja", label: "Pregunta diaria en pareja", emoji: "💞" },
    { href: "/es/question-generator", label: "Generador de preguntas", emoji: "🎯" },
  ],
  learn: [
    { href: "/es/generador-de-temas-para-estudiar", label: "Temas para estudiar", emoji: "📚" },
    { href: "/es/generador-de-temas-para-exponer", label: "Temas para exponer", emoji: "🎤" },
    { href: "/es/generador-de-temas-para-investigar", label: "Temas para investigar", emoji: "🔬" },
    { href: "/es/temas-para-ensayos", label: "Temas para ensayos", emoji: "📝" },
    { href: "/es/speech", label: "Temas de discurso", emoji: "🎙️" },
    { href: "/es/debate", label: "Temas de debate", emoji: "⚔️" },
    { href: "/es/impromptu-speech-topics", label: "Discursos improvisados", emoji: "⏱️" },
    { href: "/es/generador-de-palabras-aleatorias", label: "Palabras aleatorias", emoji: "🔠" },
  ],
  fun: [
    { href: "/es/adivinanzas-para-ninos", label: "Adivinanzas para niños", emoji: "🧩" },
    { href: "/es/preguntas-de-cultura-general", label: "Cultura general", emoji: "❓" },
    { href: "/es/ideas-para-dibujar", label: "Ideas para dibujar", emoji: "✏️" },
    { href: "/es/datos-curiosos", label: "Datos curiosos", emoji: "🔎" },
    { href: "/es/funny", label: "Temas graciosos", emoji: "🤪" },
    { href: "/es/preguntas-de-paranoia", label: "Preguntas de paranoia", emoji: "🤫" },
    { href: "/es/generador-de-animales-aleatorios", label: "Animales aleatorios", emoji: "🦊" },
    { href: "/es/preguntas-para-diario", label: "Preguntas para diario", emoji: "📓" },
  ],
} satisfies Record<string, NextTool[]>;
export const ES_SCENES = ES;
export const ES_CORE: NextTool[] = [ES.party[8], ES.party[2], ES.talk[0], ES.learn[7]];

function esSceneKey(path: string): keyof typeof ES | null {
  for (const key of Object.keys(ES) as (keyof typeof ES)[]) if (ES[key].some((x) => x.href === path)) return key;
  const slug = path.startsWith("/es/topics/") ? path.slice("/es/topics/".length) : "";
  if (!slug) return null;
  if (/most-likely|truth-or-dare|never-have|would-you-rather|this-or-that|party|game|charades/.test(slug)) return "party";
  if (/speech|speaking|debate|essay|research|student|school|study|presentation|toastmasters|table-topics/.test(slug)) return "learn";
  if (/funny|riddle|trivia|drawing|animal/.test(slug)) return "fun";
  return "talk";
}

/** Same-language, same-scene picks for an /es page (config pages, generators and topics). */
export function esNext(path: string, count = 4): NextTool[] {
  const key = esSceneKey(path);
  const own = key ? ES[key] : [];
  const at = own.findIndex((x) => x.href === path);
  const ordered = at >= 0 ? [...own.slice(at + 1), ...own.slice(0, at)] : own;
  const out: NextTool[] = [];
  for (const x of [...ordered, ...ES_CORE]) if (x.href !== path && !out.some((o) => o.href === x.href) && out.length < count) out.push(x);
  return out;
}

/** Coarse scene of a locale page, judged by the English page it translates. */
export function localeSceneOf(enPath: string): "party" | "talk" | "learn" | "fun" {
  if (/would-you-rather|this-or-that|most-likely|charades|paranoia|spin-the-wheel|truth|never-have|two-truths|pictionary/.test(enPath)) return "party";
  if (/speech|impromptu|toastmasters|essay|research|subject|student|debate|journal|learning|presentation/.test(enPath)) return "learn";
  if (/riddle|trivia|drawing|food|animal|word|facts|name|character|writing|funny$/.test(enPath)) return "fun";
  return "talk";
}

// Bingo card generator (2026-11-01).
NEXT_STEPS["/bingo-card-generator"] = { next: t("/charades", "Party game next: charades", "🎭"), collection: t("/wheel-of-names", "Pick a prize winner with the wheel", "🎡") };
// Fake word generator (2026-12-02).
NEXT_STEPS["/fake-word-generator"] = { next: t("/fantasy-name-generator", "Turn them into fantasy names", "🗡️"), collection: t("/random-word-generator", "Need real words instead?", "🔠") };
// Fantasy + language name pages (2026-11-02).
NEXT_STEPS["/dragonborn-name-generator"] = { next: t("/god-name-generator", "Name the god they serve", "✨"), collection: t("/dnd-name-generator", "Names for every D&D race", "🗡️") };
NEXT_STEPS["/dwarf-name-generator"] = { next: t("/elf-name-generator", "Name an elf rival next", "🧝"), collection: t("/dnd-name-generator", "Names for every D&D race", "🗡️") };
NEXT_STEPS["/god-name-generator"] = { next: t("/fantasy-world-generator", "Build the world they rule", "🗺️"), collection: t("/fantasy-name-generator", "Names for every fantasy race", "🗡️") };
NEXT_STEPS["/german-name-generator"] = { next: t("/english-name-generator", "Try English names next", "🇬🇧"), collection: t("/last-name-generator", "Surnames from more countries", "🌍") };
NEXT_STEPS["/japanese-name-converter"] = { next: t("/japanese-name-generator", "Get a real Japanese name", "🎌"), collection: t("/last-name-generator", "Surnames from more countries", "🌍") };
NEXT_STEPS["/english-name-generator"] = { next: t("/german-name-generator", "Try German names next", "🇩🇪"), collection: t("/last-name-generator", "Surnames from more countries", "🌍") };
NEXT_STEPS["/orc-name-generator"] = { next: t("/wizard-name-generator", "Name a rival: wizard names", "🪄"), collection: t("/fantasy-name-generator", "Names for every fantasy race", "🗡️") };
NEXT_STEPS["/wizard-name-generator"] = { next: t("/random-superpower-generator", "Give them a power next", "⚡"), collection: t("/fantasy-name-generator", "Names for every fantasy race", "🗡️") };
NEXT_STEPS["/random-superpower-generator"] = { next: t("/character-name-generator", "Name your hero next", "🦸"), collection: t("/fantasy-name-generator", "More fantasy name ideas", "🗡️") };
NEXT_STEPS["/xbox-username-generator"] = { next: t("/username-generator", "Usernames for Discord, Twitch & more", "👤"), collection: t("/fantasy-name-generator", "Fantasy names for gamer tags", "🗡️") };
NEXT_STEPS["/oc-name-generator"] = { next: t("/character-name-generator", "Character names", "✍️"), collection: t("/fantasy-name-generator", "Fantasy names", "🗡️") };
NEXT_STEPS["/woman-name-generator"] = { next: t("/last-name-generator", "Last names to match", "📛"), collection: t("/random-name-generator", "Random names", "🎲") };
NEXT_STEPS["/random-person-generator"] = { next: t("/random-superpower-generator", "Give them a superpower", "⚡"), collection: t("/character-name-generator", "Character names", "✍️") };
NEXT_STEPS["/aesthetic-username-generator"] = { next: t("/username-generator", "More usernames", "👤"), collection: t("/xbox-username-generator", "Xbox gamertags", "🎮") };
NEXT_STEPS["/catchphrase-generator"] = { next: t("/character-name-generator", "Name who says it", "✍️"), collection: t("/charades", "Charades words", "🎭") };
NEXT_STEPS["/hieroglyphics-translator"] = { next: t("/wingding-translator", "Wingdings translator", "✌️"), collection: t("/fancy-text-generator", "Fancy text fonts", "✨") };
NEXT_STEPS["/wingding-translator"] = { next: t("/fancy-text-generator", "Fancy text fonts", "✨"), collection: t("/weird-text-generator", "Weird text", "🌀") };
NEXT_STEPS["/acronym-generator"] = { next: t("/username-generator", "Usernames", "👤"), collection: t("/band-name-generator", "Band names", "🎸") };
NEXT_STEPS["/random-4-digit-number-generator"] = { next: t("/random-number-generator", "Any range of numbers", "🔢"), collection: t("/number-randomizer", "Number randomizer", "🎲") };
NEXT_STEPS["/point-buy-calculator-5e"] = { next: t("/dnd-name-generator", "Name your character", "🐉"), collection: t("/dice-roller", "Dice roller", "🎲") };
NEXT_STEPS["/fantasy-world-generator"] = { next: t("/fantasy-map-maker", "Draw its map", "🗺️"), collection: t("/fantasy-name-generator", "Fantasy names", "🗡️") };
NEXT_STEPS["/random-place-generator"] = { next: t("/fantasy-world-generator", "Build a fantasy world", "🌍"), collection: t("/city-name-generator", "City names", "🏰") };
NEXT_STEPS["/last-name-generator"] = { next: t("/character-name-generator", "Pair with a character name", "✍️"), collection: t("/surname-generator", "Filter surnames A–Z & by rarity", "🏛️") };
NEXT_STEPS["/random-object-generator"] = { next: t("/random-drawing-generator", "Get a random drawing prompt", "✏️"), collection: t("/pictionary-word-generator", "Play Pictionary word generator", "🖍️") };
NEXT_STEPS["/topics/random-questions-to-ask-friends"] = { next: t("/would-you-rather", "Play Would You Rather next", "🤔"), collection: t("/most-likely-to", "Play Most Likely To with friends", "👉") };
NEXT_STEPS["/debate/motions"] = { next: t("/debate", "Spin the random debate generator", "⚔️"), collection: t("/pro-and-con-debate-topics", "100 pro and con debate topics", "⚖️") };
NEXT_STEPS["/mixtape-for-you"] = { next: t("/my-9-songs", "Make a My 9 Songs grid next", "🎵"), collection: t("/random-album-generator", "Discover a random album", "💿") };
NEXT_STEPS["/2027-prediction-generator"] = { next: t("/2027-bingo-card", "Turn predictions into a 2027 Bingo Card", "🎯"), collection: t("/new-years-resolution-generator", "Roll 2027 New Year's resolutions", "🎆") };
NEXT_STEPS["/new-year-trivia-generator"] = { next: t("/2027-prediction-generator", "Lock your 2027 Predictions time capsule", "🔮"), collection: t("/2027-bingo-card", "Build a 2027 Bingo Card", "🎯") };
NEXT_STEPS["/superhero-character-builder"] = { next: t("/random-marvel-character-generator", "Spin the Random Marvel Character Wheel", "🦸"), collection: t("/random-superpower-generator", "Roll 100+ random superpowers", "⚡") };
NEXT_STEPS["/oscar-ballot"] = { next: t("/bracket-maker", "Run a movie showdown bracket", "🏆"), collection: t("/random-celebrity-generator", "Play celebrity party charades", "🌟") };
NEXT_STEPS["/crossword-puzzle-maker"] = { next: t("/word-search-maker", "Same word list, as a word search", "🔎"), collection: t("/random-word-generator", "Need more words? Random word generator", "🔤") };
NEXT_STEPS["/word-search-maker"] = { next: t("/crossword-puzzle-maker", "Same word list, as a crossword", "✏️"), collection: t("/bingo-card-generator", "Same word list, as bingo cards", "🎱") };
NEXT_STEPS["/book-bracket"] = { next: t("/my-9-books", "Make a grid of the 9 books that made you", "📚"), collection: t("/2027-bingo-card", "Put reading goals on a 2027 bingo card", "🎯") };
NEXT_STEPS["/march-madness-bracket-generator"] = { next: t("/bracket-maker", "Build a custom 4–64 team bracket", "🏆"), collection: t("/random-nba-team-generator", "Roll random NBA teams & matchups", "🏀") };
NEXT_STEPS["/old-english-translator"] = { next: t("/old-norse-translator", "Compare with Old Norse & Younger Futhark", "ᚱ"), collection: t("/fantasy-name-generator", "Generate fantasy character names", "🗡️") };
NEXT_STEPS["/old-norse-translator"] = { next: t("/viking-name-generator", "Generate authentic Old Norse Viking names", "🛡️"), collection: t("/old-english-translator", "Compare with Anglo-Saxon Old English", "📜") };
NEXT_STEPS["/spin-the-bottle"] = { next: t("/truth-or-dare", "Play Clean Truth or Dare next", "🎭"), collection: t("/wheel-of-names", "Spin up to 200 names on the Wheel", "🎡") };
NEXT_STEPS["/end-of-year-questions"] = { next: t("/word-of-the-year-generator", "Pick your word for 2027", "🔤"), collection: t("/new-years-resolution-generator", "Roll realistic 2027 resolutions", "🎆") };
NEXT_STEPS["/ascii-art-generator"] = { next: t("/pixel-font-generator", "Make 8-bit bitmap PNG text next", "👾"), collection: t("/fancy-text-generator", "Browse 34 copy-paste Unicode fonts", "✨") };
NEXT_STEPS["/morse-code-generator"] = { next: t("/pixel-font-generator", "Make 8-bit bitmap PNG text next", "👾"), collection: t("/fancy-text-generator", "Browse 34 copy-paste Unicode fonts", "✨") };
NEXT_STEPS["/tier-list-maker"] = { next: t("/bracket-maker", "Run a 2–64 team tournament bracket", "🏆"), collection: t("/ship-tier-list", "Rank fandom ships & romance tropes", "💞") };
NEXT_STEPS["/raffle-ticket-maker"] = { next: t("/raffle-wheel", "Spin the raffle wheel to draw a winner", "🎡"), collection: t("/random-number-generator", "Draw a random winning ticket number", "🔢") };
NEXT_STEPS["/ambigram-generator"] = { next: t("/ascii-art-generator", "Turn words into 8-font FIGlet ASCII banners", "⌨️"), collection: t("/pixel-font-generator", "Export crisp 8-bit bitmap PNG text", "👾") };
NEXT_STEPS["/random-song-generator"] = { next: t("/random-album-generator", "Go deeper with a random full album", "💿"), collection: t("/my-9-songs", "Put your 9 favorite songs in a grid", "🎵") };
NEXT_STEPS["/random-job-generator"] = { next: t("/random-character-generator", "Build a complete character around this career", "🎭"), collection: t("/story-prompt-generator", "Drop your character into a fresh story prompt", "📖") };
NEXT_STEPS["/round-robin-generator"] = { next: t("/bracket-maker", "Run a single or double elimination bracket next", "🏆"), collection: t("/random-team-generator", "Split players into fair random teams first", "👥") };
NEXT_STEPS["/online-scoreboard"] = { next: t("/round-robin-generator", "Build a 2–32 team round robin schedule next", "🔄"), collection: t("/countdown-timer", "Run fullscreen & multi-timer countdown clocks", "⏱️") };
NEXT_STEPS["/coat-of-arms-maker"] = { next: t("/fantasy-city-name-generator", "Name the city that flies this banner", "🏰"), collection: t("/last-name-generator", "Find a family name for the scroll", "📜") };
NEXT_STEPS["/bingo-caller"] = { next: t("/bingo-card-generator", "Print up to 500 unique bingo cards free", "🎱"), collection: t("/online-scoreboard", "Track multi-round team scores fullscreen", "🔢") };
NEXT_STEPS["/jeopardy-game-maker"] = { next: t("/trivia-questions", "Browse 250+ trivia Q&As for new clues", "🧠"), collection: t("/online-scoreboard", "Track multi-round team scores fullscreen", "🔢") };
