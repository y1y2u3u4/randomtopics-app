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
] as const;

export const TRY_ONE_MORE: Record<string, readonly TryOneMorePick[]> = {
  "/yo-mama-randomizer": [PICKS.wuTang, PICKS.charades, PICKS.qotd, PICKS.coin],
  "/wheel-of-names": [PICKS.coin, PICKS.charades, PICKS.qotd, PICKS.yoMama],
  "/speech": [PICKS.qotd, PICKS.podcast, PICKS.wheel, PICKS.charades],
  "/coin-flip": [PICKS.wheel, PICKS.yoMama, PICKS.qotd, PICKS.charades],
  "/wu-tang-name-generator": [PICKS.yoMama, PICKS.marvel, PICKS.podcast, PICKS.wheel],
  "/question-of-the-day": [PICKS.speech, PICKS.charades, PICKS.yoMama, PICKS.birds],
  "/charades": [PICKS.wheel, PICKS.yoMama, PICKS.qotd, PICKS.coin],
  "/random-marvel-character-generator": [PICKS.wuTang, PICKS.birds, PICKS.yoMama, PICKS.wheel],
};
