export type ImposterCategoryId =
  | "food-drinks"
  | "movies-pop"
  | "everyday-places"
  | "animals-nature"
  | "holiday-christmas"
  | "jobs-hobbies";

export type ImposterPlayMode = "pass" | "zoom";

export interface ImposterCategoryMeta {
  id: ImposterCategoryId;
  label: string;
  emoji: string;
  blurb: string;
}

export interface ImposterWord {
  id: string;
  word: string;
  category: ImposterCategoryId;
}

export interface ImposterPlayerRole {
  index: number;
  name: string;
  isImposter: boolean;
}

export interface ImposterRoundState {
  roundNumber: number;
  secretWord: ImposterWord;
  categoryLabel: string;
  categoryEmoji: string;
  players: ImposterPlayerRole[];
  imposterIndices: number[];
  hintEnabled: boolean;
  startingPlayerIndex: number;
  discussionSeconds: number;
}

export interface ImposterOutcome {
  votedPlayerIndex: number;
  votedPlayerName: string;
  caughtImposter: boolean;
  winner: "crew" | "imposter";
  imposterNames: string[];
  secretWord: string;
  categoryLabel: string;
}

export const MIN_IMPOSTER_PLAYERS = 3;
export const MAX_IMPOSTER_PLAYERS = 12;
export const DISCUSSION_PRESETS = [60, 120, 180, 300] as const;

export const IMPOSTER_CATEGORIES: readonly ImposterCategoryMeta[] = [
  {
    id: "food-drinks",
    label: "Food & Drinks",
    emoji: "🍕",
    blurb: "Comfort dishes, café favorites, desserts, and party snacks everyone knows.",
  },
  {
    id: "movies-pop",
    label: "Movies & Pop Culture",
    emoji: "🎬",
    blurb: "Screen tropes, entertainment icons, music moments, and fandom staples.",
  },
  {
    id: "everyday-places",
    label: "Everyday Places",
    emoji: "🗺️",
    blurb: "Familiar hangouts, travel stops, and venues easy to hint without giving away.",
  },
  {
    id: "animals-nature",
    label: "Animals & Nature",
    emoji: "🦊",
    blurb: "Wild creatures, backyard pets, weather wonders, and outdoor landscapes.",
  },
  {
    id: "holiday-christmas",
    label: "Holiday & Christmas",
    emoji: "🎄",
    blurb: "Festive winter traditions, Christmas treats, New Year countdowns, and cozy vibes.",
  },
  {
    id: "jobs-hobbies",
    label: "Jobs & Hobbies",
    emoji: "🎨",
    blurb: "Everyday careers, weekend crafts, sports pastimes, and creative pursuits.",
  },
] as const;

const RAW_WORD_BANKS: Record<ImposterCategoryId, readonly string[]> = {
  "food-drinks": [
    "Margherita Pizza",
    "Iced Matcha Latte",
    "Cinnamon Roll",
    "Avocado Toast",
    "Spicy Ramen",
    "Blueberry Pancakes",
    "Caramel Popcorn",
    "Garlic Bread",
    "Mango Smoothie",
    "Beef Tacos",
    "Chocolate Fondue",
    "Crispy Waffles",
    "Caesar Salad",
    "Bubble Tea",
    "Grilled Cheese",
    "Churro Bites",
    "Sushi Roll",
    "Tomato Soup",
    "Peanut Butter Cup",
    "French Onion Dip",
    "Lemonade Pitcher",
    "Pretzel Bites",
    "Tiramisu",
    "Mac and Cheese",
    "Cold Brew Coffee",
    "Nacho Platter",
    "Apple Pie",
    "Dumpling Basket",
    "Sourdough Bagel",
    "Mint Chocolate Chip",
    "Pad Thai",
    "Hot Fudge Sundae",
  ],
  "movies-pop": [
    "Red Carpet Premiere",
    "Plot Twist",
    "Post-Credits Scene",
    "Karaoke Duet",
    "Vinyl Record",
    "Cliffhanger Finale",
    "Action Stunt Double",
    "Binge-Watch Marathon",
    "Popcorn Bucket",
    "Concert Encore",
    "Silent Film",
    "Spoiler Alert",
    "Movie Trailer",
    "Soundtrack Album",
    "Standing Ovation",
    "Superhero Cape",
    "Time Travel Portal",
    "Award Show Speech",
    "Cosplay Costume",
    "Drive-In Theater",
    "Flashback Scene",
    "Music Festival Wristband",
    "Podcast Microphone",
    "Viral Dance Challenge",
    "Sitcom Laugh Track",
    "Mystery Whodunit",
    "Animated Sidekick",
    "Box Office Hit",
    "Backstage Pass",
    "Fantasy Dragon",
    "Sci-Fi Spaceship",
    "Director Clapperboard",
  ],
  "everyday-places": [
    "Airport Gate",
    "Bowling Alley",
    "Farmers Market",
    "Public Library",
    "Coffee Shop",
    "Laundromat",
    "Movie Theater",
    "Botanical Garden",
    "Hardware Store",
    "Subway Platform",
    "Dentist Waiting Room",
    "Skate Park",
    "Hotel Lobby",
    "Bookstore Aisle",
    "Gas Station",
    "Roof Terrace",
    "Bowling Lane",
    "Ice Skating Rink",
    "Art Museum",
    "Bakery Counter",
    "Aquarium Tunnel",
    "Food Court",
    "Camping Ground",
    "Post Office",
    "Ferris Wheel",
    "Beach Boardwalk",
    "Train Station",
    "Thrift Shop",
    "Dog Park",
    "Gym Locker Room",
    "Barber Shop",
    "Arcade Room",
  ],
  "animals-nature": [
    "Emperor Penguin",
    "Red Panda",
    "Hummingbird",
    "Sea Otter",
    "Snow Leopard",
    "Monarch Butterfly",
    "Golden Retriever",
    "Giant Octopus",
    "Arctic Fox",
    "Flamingo Flock",
    "Koala Bear",
    "Cactus Flower",
    "Northern Lights",
    "Coral Reef",
    "Thunderstorm Cloud",
    "Weeping Willow",
    "Honeybee Hive",
    "Bottlenose Dolphin",
    "Hedgehog",
    "Bald Eagle",
    "Firefly Glow",
    "Volcano Crater",
    "Waterfall Mist",
    "Chameleon",
    "Polar Bear",
    "Shooting Star",
    "Sunflower Field",
    "Mountain Glacier",
    "Squirrel Acorn",
    "Meerkat Lookout",
    "Manta Ray",
    "Autumn Maple Leaf",
  ],
  "holiday-christmas": [
    "Gingerbread House",
    "Ugly Christmas Sweater",
    "Secret Santa Gift",
    "Candy Cane",
    "Mistletoe Branch",
    "Eggnog Mug",
    "Snow Globe",
    "Sleigh Bells",
    "Fireplace Stocking",
    "Tinsel Garland",
    "Christmas Carolers",
    "Reindeer Antlers",
    "Hot Cocoa Marshmallows",
    "White Elephant Swap",
    "Nutcracker Soldier",
    "New Year Countdown",
    "Champagne Toast",
    "Midnight Fireworks",
    "Wrapping Paper Roll",
    "Snowman Carrot Nose",
    "Peppermint Bark",
    "Twinkling Fairy Lights",
    "Holiday Cookie Tin",
    "Winter Sledding Hill",
    "Pinecone Wreath",
    "Yule Log Cake",
    "Matching Pajamas",
    "Tree Topper Star",
    "Roasted Chestnuts",
    "Confetti Cannon",
    "Advent Calendar",
    "Mulled Apple Cider",
  ],
  "jobs-hobbies": [
    "Pastry Chef",
    "Wedding Photographer",
    "Airline Pilot",
    "Stand-Up Comedian",
    "Astronomer",
    "Pottery Wheel",
    "Rock Climbing",
    "Origami Folding",
    "Firefighter",
    "Sourdough Baking",
    "Jigsaw Puzzle",
    "Podcast Host",
    "Marine Biologist",
    "Urban Sketching",
    "Chess Grandmaster",
    "Scuba Diving",
    "Interior Designer",
    "Guitar Strumming",
    "Crossword Solving",
    "Beekeeper",
    "Barista Latte Art",
    "Bird Watching",
    "Knitting Scarf",
    "DJ Turntable",
    "Florist Bouquet",
    "Woodworking",
    "Stargazing Telescope",
    "Marathon Runner",
    "Librarian",
    "Magic Card Trick",
    "Gardening Trowel",
    "Board Game Designer",
  ],
};

// Replace any accidentally similar place label ("Bowling Lane" vs "Bowling Alley") before exporting.
const CLEAN_RAW_BANKS: Record<ImposterCategoryId, readonly string[]> = {
  ...RAW_WORD_BANKS,
  "everyday-places": RAW_WORD_BANKS["everyday-places"].map((w) =>
    w === "Bowling Lane" ? "Mini Golf Course" : w,
  ),
};

export const IMPOSTER_WORDS: readonly ImposterWord[] = IMPOSTER_CATEGORIES.flatMap((cat) =>
  CLEAN_RAW_BANKS[cat.id].map((word, idx) => ({
    id: `${cat.id}-${idx + 1}`,
    word,
    category: cat.id,
  })),
);

export const IMPOSTER_CATEGORY_MAP: Readonly<Record<ImposterCategoryId, ImposterCategoryMeta>> =
  Object.fromEntries(IMPOSTER_CATEGORIES.map((c) => [c.id, c])) as Record<
    ImposterCategoryId,
    ImposterCategoryMeta
  >;

export const IMPOSTER_PLAYER_GUIDE = [
  {
    players: "3–4 Players",
    imposters: "1 Imposter",
    hintMode: "Hint On (Recommended)",
    timer: "1–2 Minutes",
    vibe: "Fast bluffing rounds — every single word clue matters.",
  },
  {
    players: "5–7 Players",
    imposters: "1 Imposter",
    hintMode: "Hint On or Off",
    timer: "2–3 Minutes",
    vibe: "Classic sweet spot for family rooms and holiday dinners.",
  },
  {
    players: "8–10 Players",
    imposters: "2 Imposters",
    hintMode: "Hint On",
    timer: "3 Minutes",
    vibe: "Chaotic group debates where imposters unintentionally echo each other.",
  },
  {
    players: "11–12 Players",
    imposters: "2 Imposters",
    hintMode: "Hint Off (Expert)",
    timer: "3–5 Minutes",
    vibe: "Full living-room party mode with dramatic vote-offs.",
  },
] as const;

export function clampPlayerCount(count: number): number {
  if (!Number.isFinite(count)) return 5;
  return Math.max(MIN_IMPOSTER_PLAYERS, Math.min(MAX_IMPOSTER_PLAYERS, Math.round(count)));
}

export function maxImpostersForPlayers(playerCount: number): 1 | 2 {
  return clampPlayerCount(playerCount) >= 5 ? 2 : 1;
}

export function clampImposterCount(imposterCount: number, playerCount: number): 1 | 2 {
  const maxAllowed = maxImpostersForPlayers(playerCount);
  if (imposterCount >= 2 && maxAllowed === 2) return 2;
  return 1;
}

export function sanitizePlayerNames(rawNames: readonly string[], count: number): string[] {
  const n = clampPlayerCount(count);
  return Array.from({ length: n }, (_, i) => {
    const trimmed = (rawNames[i] ?? "").trim();
    return trimmed.length > 0 ? trimmed.slice(0, 24) : `Player ${i + 1}`;
  });
}

export function drawImposterWord(
  category: ImposterCategoryId | "all",
  usedIds: readonly string[],
  rng: () => number = Math.random,
): { word: ImposterWord; nextUsedIds: string[]; reshuffled: boolean } {
  const pool =
    category === "all"
      ? IMPOSTER_WORDS
      : IMPOSTER_WORDS.filter((entry) => entry.category === category);

  const usedSet = new Set(usedIds);
  let candidates = pool.filter((entry) => !usedSet.has(entry.id));
  let reshuffled = false;
  let nextUsed = [...usedIds];

  if (candidates.length === 0) {
    candidates = [...pool];
    const poolIds = new Set(pool.map((w) => w.id));
    nextUsed = nextUsed.filter((id) => !poolIds.has(id));
    reshuffled = true;
  }

  const pickIndex = Math.min(candidates.length - 1, Math.floor(rng() * candidates.length));
  const chosen = candidates[pickIndex];
  nextUsed.push(chosen.id);

  return { word: chosen, nextUsedIds: nextUsed, reshuffled };
}

export interface DealImposterConfig {
  roundNumber: number;
  playerNames: readonly string[];
  playerCount: number;
  imposterCount: 1 | 2;
  category: ImposterCategoryId | "all";
  hintEnabled: boolean;
  discussionSeconds: number;
  usedWordIds: readonly string[];
}

export function dealImposterRound(
  config: DealImposterConfig,
  rng: () => number = Math.random,
): { round: ImposterRoundState; nextUsedWordIds: string[]; reshuffled: boolean } {
  const names = sanitizePlayerNames(config.playerNames, config.playerCount);
  const actualImposterCount = clampImposterCount(config.imposterCount, names.length);
  const { word, nextUsedIds, reshuffled } = drawImposterWord(
    config.category,
    config.usedWordIds,
    rng,
  );

  // Fisher-Yates pick for unique imposter indices
  const indices = Array.from({ length: names.length }, (_, i) => i);
  for (let i = indices.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [indices[i], indices[j]] = [indices[j], indices[i]];
  }
  const imposterSet = new Set(indices.slice(0, actualImposterCount));
  const imposterIndices = [...imposterSet].sort((a, b) => a - b);

  const players: ImposterPlayerRole[] = names.map((name, index) => ({
    index,
    name,
    isImposter: imposterSet.has(index),
  }));

  const startingPlayerIndex = Math.min(
    players.length - 1,
    Math.floor(rng() * players.length),
  );
  const catMeta = IMPOSTER_CATEGORY_MAP[word.category];

  return {
    round: {
      roundNumber: config.roundNumber,
      secretWord: word,
      categoryLabel: catMeta.label,
      categoryEmoji: catMeta.emoji,
      players,
      imposterIndices,
      hintEnabled: config.hintEnabled,
      startingPlayerIndex,
      discussionSeconds: config.discussionSeconds,
    },
    nextUsedWordIds: nextUsedIds,
    reshuffled,
  };
}

export function evaluateImposterVote(
  round: ImposterRoundState,
  votedPlayerIndex: number,
): ImposterOutcome {
  const safeIndex = Math.max(0, Math.min(round.players.length - 1, votedPlayerIndex));
  const accused = round.players[safeIndex];
  const caughtImposter = accused.isImposter;
  const imposterNames = round.players.filter((p) => p.isImposter).map((p) => p.name);

  return {
    votedPlayerIndex: safeIndex,
    votedPlayerName: accused.name,
    caughtImposter,
    winner: caughtImposter ? "crew" : "imposter",
    imposterNames,
    secretWord: round.secretWord.word,
    categoryLabel: round.categoryLabel,
  };
}

export function formatCountdown(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

/**
 * Format a spoiler-safe private DM card for one player so a Zoom/Discord host can
 * paste it directly into Zoom Private Chat without exposing roles on screen.
 */
export function formatZoomPlayerMessage(
  round: ImposterRoundState,
  playerIndex: number,
): string {
  const safeIdx = Math.max(0, Math.min(round.players.length - 1, playerIndex));
  const player = round.players[safeIdx];
  const header = `🕵️ Imposter Game · Round #${round.roundNumber} (${player.name})`;

  if (player.isImposter) {
    const hintLine = round.hintEnabled
      ? `Category Hint: ${round.categoryEmoji} ${round.categoryLabel}`
      : "Hard Mode: No category hint!";
    return [
      header,
      "Role: 🕵️ YOU ARE THE IMPOSTER!",
      hintLine,
      "You do NOT know the secret word. Listen carefully on the call and give a believable 1-word clue!",
    ].join("\n");
  }

  return [
    header,
    "Role: ✅ CIVILIAN",
    `Secret Word: ${round.secretWord.word}`,
    `Category: ${round.categoryEmoji} ${round.categoryLabel}`,
    "Keep it secret! Give a subtle 1-word clue so teammates trust you without giving the word away.",
  ].join("\n");
}

/**
 * Format a spoiler-free public chat message for Zoom "Everyone" chat with clue speaking order.
 */
export function formatZoomRoomAnnouncement(round: ImposterRoundState): string {
  const order = Array.from({ length: round.players.length }, (_, offset) => {
    const p = round.players[(round.startingPlayerIndex + offset) % round.players.length];
    return `${offset + 1}. ${p.name}`;
  }).join(" → ");

  const impLabel =
    round.imposterIndices.length === 1 ? "1 Imposter" : `${round.imposterIndices.length} Imposters`;
  const packLine = round.hintEnabled
    ? `Pack: ${round.categoryEmoji} ${round.categoryLabel} (Hint ON)`
    : "Hard Mode (Category Hint OFF)";

  return [
    `🕵️ Imposter Game — Round #${round.roundNumber} has started!`,
    `${round.players.length} Players · ${impLabel} · ${packLine} · Timer: ${formatCountdown(round.discussionSeconds)}`,
    `Speaking Order: ${order}`,
    "Check your private DM for your secret role, then drop your 1-word clue in order!",
  ].join("\n");
}
