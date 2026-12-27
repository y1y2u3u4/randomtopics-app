// Static SSR "Try One More · Popular Next Picks" bar for the 8 high-traffic US
// English tool pages (Item #1956). Every pick uses a native <a href> for a fresh
// full-document load so navigation stays clean and zero-CLS.

export interface TryOneMorePick {
  href: string;
  label: string;
  hook: string;
  emoji: string;
}

const PICKS = {
  yoMama: {
    href: "/yo-mama-randomizer",
    label: "Yo Mama Jokes",
    hook: "648 Clean Jokes",
    emoji: "😂",
  },
  speech: {
    href: "/speech",
    label: "Speech Topics",
    hook: "296 + Timer",
    emoji: "🎤",
  },
  wheel: {
    href: "/wheel-of-names",
    label: "Wheel of Names",
    hook: "Free Spinner",
    emoji: "🎡",
  },
  coin: {
    href: "/coin-flip",
    label: "Coin Flip",
    hook: "50/50 3D Toss",
    emoji: "🪙",
  },
  wuTang: {
    href: "/wu-tang-name-generator",
    label: "Wu-Tang Name",
    hook: "25,500 Combos",
    emoji: "🥋",
  },
  qotd: {
    href: "/question-of-the-day",
    label: "Daily Question",
    hook: "120 QOTD Ideas",
    emoji: "☀️",
  },
  charades: {
    href: "/charades",
    label: "Charades",
    hook: "621 Words + Timer",
    emoji: "🎭",
  },
  marvel: {
    href: "/random-marvel-character-generator",
    label: "Marvel Heroes",
    hook: "Heroes & Wheel",
    emoji: "🦸",
  },
  birds: {
    href: "/random-bird-generator",
    label: "Random Bird",
    hook: "New · 120 Species",
    emoji: "🦜",
  },
  podcast: {
    href: "/podcast-name-generator",
    label: "Podcast Names",
    hook: "New · No AI",
    emoji: "🎙️",
  },
  warriorCat: {
    href: "/warrior-cat-name-generator",
    label: "Warrior Cat Name",
    hook: "Clan & Rank Names",
    emoji: "🐱",
  },
  xmasQotd: {
    href: "/question-of-the-day/christmas",
    label: "Christmas QOTD",
    hook: "Holiday Daily Deck",
    emoji: "🎄",
  },
  nbaPlayer: {
    href: "/random-nba-player-generator",
    label: "NBA Player Picker",
    hook: "All 30 Teams & Eras",
    emoji: "🏀",
  },
  thisOrThat: {
    href: "/this-or-that",
    label: "This or That",
    hook: "182 Clean Picks",
    emoji: "⚖️",
  },
  superpower: {
    href: "/random-superpower-generator",
    label: "Superpower Roll",
    hook: "Powers & Weaknesses",
    emoji: "⚡",
  },
  superheroBuilder: {
    href: "/superhero-character-builder",
    label: "Superhero Builder",
    hook: "Custom OC & PNG Card",
    emoji: "🛡️",
  },
} satisfies Record<string, TryOneMorePick>;

export const TRY_ONE_MORE_PATHS = [
  "/yo-mama-randomizer",
  "/wheel-of-names",
  "/speech",
  "/coin-flip",
  "/wu-tang-name-generator",
  "/question-of-the-day",
  "/charades",
  "/random-marvel-character-generator",
  "/warrior-cat-name-generator",
  "/question-of-the-day/christmas",
  "/random-nba-player-generator",
  "/this-or-that",
  "/random-superpower-generator",
] as const;

export const TRY_ONE_MORE: Record<string, readonly TryOneMorePick[]> = {
  "/yo-mama-randomizer": [PICKS.wuTang, PICKS.charades, PICKS.qotd, PICKS.coin],
  "/wheel-of-names": [PICKS.coin, PICKS.charades, PICKS.qotd, PICKS.yoMama],
  "/speech": [PICKS.qotd, PICKS.podcast, PICKS.wheel, PICKS.charades],
  "/coin-flip": [PICKS.wheel, PICKS.yoMama, PICKS.qotd, PICKS.charades],
  "/wu-tang-name-generator": [PICKS.yoMama, PICKS.marvel, PICKS.podcast, PICKS.wheel],
  "/question-of-the-day": [PICKS.speech, PICKS.charades, PICKS.yoMama, PICKS.birds],
  "/charades": [PICKS.wheel, PICKS.yoMama, PICKS.qotd, PICKS.coin],
  "/random-marvel-character-generator": [PICKS.superheroBuilder, PICKS.wuTang, PICKS.birds, PICKS.wheel],
  // Item #2021 high-CPM US expansion (mutually cross-linked with PR #493 focus pages).
  "/warrior-cat-name-generator": [PICKS.superpower, PICKS.marvel, PICKS.wuTang, PICKS.thisOrThat],
  "/question-of-the-day/christmas": [PICKS.qotd, PICKS.thisOrThat, PICKS.charades, PICKS.wheel],
  "/random-nba-player-generator": [PICKS.wheel, PICKS.coin, PICKS.thisOrThat, PICKS.superpower],
  "/this-or-that": [PICKS.qotd, PICKS.charades, PICKS.xmasQotd, PICKS.yoMama],
  "/random-superpower-generator": [PICKS.marvel, PICKS.warriorCat, PICKS.wuTang, PICKS.nbaPlayer],
};
