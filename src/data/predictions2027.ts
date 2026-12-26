export type PredictionCategoryId =
  | "personal"
  | "career"
  | "fun"
  | "friends"
  | "travel";

export type PredictionCategoryFilter = "mixed" | PredictionCategoryId;

export type PredictionCount = 1 | 3 | 5 | 10;

export type PredictionCardThemeId = "midnight-gold" | "neon-arcade" | "warm-ivory";

export interface PredictionCategory {
  id: PredictionCategoryId;
  label: string;
  shortLabel: string;
  emoji: string;
  description: string;
  predictions: string[];
}

export interface PredictionItem {
  id: string;
  category: PredictionCategoryId;
  text: string;
  isCustom?: boolean;
  pinned?: boolean;
}

export interface PredictionCardTheme {
  id: PredictionCardThemeId;
  name: string;
  bgTop: string;
  bgBottom: string;
  cardBg: string;
  cardBorder: string;
  badgeBg: string;
  badgeText: string;
  titleText: string;
  bodyText: string;
  mutedText: string;
  accent: string;
  rowBg: string;
  rowBorder: string;
  isDark: boolean;
}

export const CARD_THEMES: Record<PredictionCardThemeId, PredictionCardTheme> = {
  "midnight-gold": {
    id: "midnight-gold",
    name: "Midnight Gold",
    bgTop: "#090D24",
    bgBottom: "#141A3A",
    cardBg: "#0F1532",
    cardBorder: "#F5C451",
    badgeBg: "#F5C451",
    badgeText: "#0B1026",
    titleText: "#F8FAFC",
    bodyText: "#EEF2FF",
    mutedText: "#CBD5E1",
    accent: "#F5C451",
    rowBg: "rgba(255, 255, 255, 0.06)",
    rowBorder: "rgba(245, 196, 81, 0.32)",
    isDark: true,
  },
  "neon-arcade": {
    id: "neon-arcade",
    name: "Neon Arcade",
    bgTop: "#08080F",
    bgBottom: "#130D2A",
    cardBg: "#0E0E1F",
    cardBorder: "#00E5FF",
    badgeBg: "#00E5FF",
    badgeText: "#08080F",
    titleText: "#F8FAFC",
    bodyText: "#EEF2FF",
    mutedText: "#CBD5E1",
    accent: "#FF4D94",
    rowBg: "rgba(0, 229, 255, 0.07)",
    rowBorder: "rgba(0, 229, 255, 0.30)",
    isDark: true,
  },
  "warm-ivory": {
    id: "warm-ivory",
    name: "Warm Ivory",
    bgTop: "#F6EFE2",
    bgBottom: "#EDE2CE",
    cardBg: "#FFFDF8",
    cardBorder: "#B4532A",
    badgeBg: "#B4532A",
    badgeText: "#FFFDF8",
    titleText: "#1C1917",
    bodyText: "#292524",
    mutedText: "#57534E",
    accent: "#B4532A",
    rowBg: "#F8F2E7",
    rowBorder: "#DFCBB2",
    isDark: false,
  },
};

export const CARD_THEME_LIST: PredictionCardTheme[] = [
  CARD_THEMES["midnight-gold"],
  CARD_THEMES["neon-arcade"],
  CARD_THEMES["warm-ivory"],
];

export const PREDICTION_CATEGORIES: PredictionCategory[] = [
  {
    id: "personal",
    label: "Personal",
    shortLabel: "Personal",
    emoji: "✨",
    description: "Everyday plot twists, cozy breakthroughs, hobbies, and surprising personal wins.",
    predictions: [
      "You finally finish a creative hobby you have talked about starting for three years.",
      "A random Tuesday walk leads you to your new favorite neighborhood spot.",
      "You master one signature homemade dish that everyone asks you to bring to gatherings.",
      "You discover a book in spring that changes how you spend your Sunday mornings.",
      "You declutter one chaotic closet and find something genuinely sentimental you forgot you owned.",
      "You pick up a tactile offline hobby that makes you forget where your phone is for two hours.",
      "You say yes to a last-minute invitation you almost skipped and it becomes a top-five memory.",
      "You accidentally become the person in your circle who keeps a houseplant thriving all year.",
      "You learn a practical fix-it skill from scratch and feel unstoppable for a week.",
      "You stop apologizing for leaving early when you actually want a cozy night in.",
      "A playlist you build in February becomes the unofficial soundtrack of your entire 2027.",
      "You replace one doomscroll habit with a 15-minute ritual you genuinely look forward to.",
      "You photograph an ordinary afternoon that ends up as your favorite framed picture of the year.",
      "You try a cuisine you have never ordered before and immediately crave it again the next week.",
      "You spend a rainy weekend rearranging your space and fall back in love with your home.",
      "You write a short note to your future self and laugh out loud when you reopen it in December.",
      "You finally retire an old jacket or mug that has been hanging on by sheer nostalgia.",
      "You hear a song in a coffee shop that unlocks a whole new genre phase for you.",
      "You host a tiny, zero-stress dinner where the conversation runs two hours past dessert.",
      "You figure out your ideal morning pace and stop trying to copy everyone else's routine.",
      "You take yourself on a solo outing—movie, museum, or bakery—and wonder why you waited so long.",
      "You keep a photo-a-week album that turns into the best recap you have ever scrolled through.",
      "You learn how to brew a café-level drink at home and become mildly dramatic about it.",
      "You adopt a small boundary that gives you back at least three peaceful hours every week.",
      "You stumble across an antique or thrift find that looks like it was made specifically for your room.",
      "You finish an entire notebook from cover to cover for the first time in years.",
      "You surprise yourself by enjoying a quiet hobby you once swore would be way too slow for you.",
      "You reconnect with an old personal dream and realize a lighter version of it fits right now.",
      "You celebrate a small milestone properly instead of brushing past it to the next item.",
      "You find a signature cozy sweater or pair of shoes that carries you through three seasons.",
      "You spend one screen-free Sunday afternoon that resets your mood for the whole month.",
      "You learn the names of five local trees, birds, or constellations just because you got curious.",
      "You bake or cook something ambitious from memory and nail it on the first try.",
      "You turn a minor scheduling mishap into an unexpectedly great detour.",
      "You discover that an activity you hated as a kid is actually deeply relaxing as an adult.",
      "By December 2027, you look back and realize your calmest choice was also your bravest one.",
    ],
  },
  {
    id: "career",
    label: "Career & Habits",
    shortLabel: "Career & Habits",
    emoji: "🚀",
    description: "Skill leaps, creative side projects, cleaner focus routines, and satisfying work wins.",
    predictions: [
      "A tiny side project you start for fun sparks the best professional conversation of your year.",
      "You automate or simplify one repetitive weekly chore and save hours every single month.",
      "Someone you respect unexpectedly recommends your work in a room you are not even in.",
      "You learn a new tool or workflow in a single weekend that makes Mondays noticeably lighter.",
      "You finally hit publish on something you have been quietly drafting in private.",
      "You turn a messy folder of half-finished notes into one clean system you actually use.",
      "A short cold message or polite follow-up opens a door you assumed was permanently closed.",
      "You protect one deep-focus block a day and finish a big project ahead of schedule.",
      "You give a presentation or share an idea while nervous and get the warmest applause in the room.",
      "You decline a time-draining commitment politely and use that energy on a flagship win.",
      "A former teammate or classmate reaches out with an exciting collaboration out of nowhere.",
      "You build a 30-day streak on a small daily habit without tracking it obsessively.",
      "You organize your workspace so well that sitting down actually feels inviting again.",
      "You teach someone else a skill you learned recently and realize how far you have come.",
      "You discover a shortcut that makes your least favorite recurring task take half the time.",
      "You stop waiting for perfect conditions and ship a version one that people genuinely appreciate.",
      "You take a real unplugged day off and come back with your sharpest idea of the quarter.",
      "You clean out 1,000+ old emails or tabs in one deeply cathartic afternoon.",
      "You find a mentor, peer group, or accountability buddy who matches your exact pace.",
      "You spot a creative angle everyone else overlooked during a routine brainstorm.",
      "You switch from juggling ten half-done tasks to finishing three things you are genuinely proud of.",
      "A constructive piece of feedback early in the year becomes the blueprint for your biggest win.",
      "You build a reusable checklist or template that saves you during a busy autumn week.",
      "You finally stop answering non-urgent messages late at night and sleep better for it.",
      "You learn a fresh creative or technical skill just to scratch an itch—and end up using it all year.",
      "You document your small wins every Friday so you never forget what you accomplished.",
      "You turn an awkward networking moment into a genuinely friendly connection.",
      "You redesign your calendar with real breathing room between back-to-back calls.",
      "You earn genuine praise for staying calm when everyone else in the room is scrambling.",
      "You experiment with a new creative format and discover it fits your voice effortlessly.",
      "You batch your errands and admin into one tidy hour and win back your whole weekend.",
      "You revive an idea from your 2025 or 2026 notes and realize 2027 is its exact moment.",
      "You ask one clear, direct question in a meeting that saves everyone two weeks of confusion.",
      "You create a simple portfolio, showcase, or archive of your favorite projects to date.",
      "You ditch a productivity app you never liked in favor of plain paper and feel instantly faster.",
      "By autumn 2027, a skill that felt intimidating in January feels like pure muscle memory.",
    ],
  },
  {
    id: "fun",
    label: "Fun & Pop Culture",
    shortLabel: "Fun & Pop Culture",
    emoji: "🎬",
    description: "Nostalgia comebacks, movies, music, cozy aesthetics, food trends, and meme moments.",
    predictions: [
      "An unexpected early-2000s gadget or fashion staple stages a massive nostalgic comeback.",
      "A tiny indie movie with almost zero marketing becomes the movie everyone quotes all summer.",
      "A two-ingredient snack hack takes over every video feed for three intense weeks.",
      "A classic 1990s sitcom clip turns into the single most reused reaction meme of 2027.",
      "A cozy low-stakes puzzle or farming game quietly steals 60 hours of your free time.",
      "A surprise concert tour announcement breaks group chats across at least three time zones.",
      "Board game nights officially beat loud bars as the top Saturday plan of the year.",
      "A forgotten song from 15 years ago rockets back to the top of streaming charts overnight.",
      "Everyone briefly becomes an amateur baker obsessed with one hyper-specific pastry.",
      "An animated film aimed at families delivers the most emotionally devastating scene of 2027.",
      "A weird niche trivia fact you read once wins you bragging rights at a party.",
      "Throwback physical media—vinyl, CDs, or disposable cameras—shows up at every hangout.",
      "A surprise sequel you were skeptical about turns out to be shockingly fun.",
      "A chaotic pet video becomes the universally beloved comfort clip of the internet.",
      "You fall down a midnight rabbit hole about a bizarre historical mystery and tell five people.",
      "A local pop-up dessert flavor triggers lines around the block all spring.",
      "One dramatic plot twist in a prestige TV finale keeps your group chat buzzing until 2 a.m.",
      "Retro diner aesthetics and checkerboard prints make a cheerful return everywhere.",
      "You finally watch a critically acclaimed classic everyone assumed you saw years ago.",
      "A lighthearted comedy series brings back the golden era of weekly watch parties.",
      "A silly themed dress-code party becomes the most photogenic night on your camera roll.",
      "A bizarre mashup recipe sounds terrible on paper and somehow tastes incredible.",
      "An underdog indie artist you discovered early blows up so fast you get to say you knew first.",
      "Oversized scarves, vintage varsity jackets, or colorful sneakers dominate street style.",
      "A wildly competitive trivia or charades round ends in an iconic tiebreaker.",
      "You find a comfort podcast that turns every commute and chore into prime entertainment.",
      "A wholesome viral trend convinces thousands of strangers to leave kind notes in library books.",
      "A classic childhood snack returns in a limited-edition flavor and sparks an instant treasure hunt.",
      "A sleeper sci-fi or fantasy novel sparks the biggest book club debate of the autumn.",
      "Someone at a karaoke night picks an absurdly dramatic ballad and brings the house down.",
      "A minimalist cozy desk or reading-nook trend inspires a weekend glow-up across social feeds.",
      "A live-action adaptation actually respects the source material and surprises the whole fandom.",
      "Your favorite meme of 2027 involves an overly dramatic cat, raccoon, or seagull.",
      "You discover an obscure retro arcade or tabletop game and become fiercely loyal to it.",
      "A summer anthem with an irresistible chorus plays in every grocery store by July.",
      "A nostalgic reunion special delivers genuine joy without feeling forced.",
    ],
  },
  {
    id: "friends",
    label: "Friends & Party",
    shortLabel: "Friends & Party",
    emoji: "🥂",
    description: "Group chat legends, spontaneous hangouts, reunions, game nights, and midnight toasts.",
    predictions: [
      "The group chat trip that has been in the planning stage for two years finally gets booked.",
      "An inside joke born in January still makes everyone cry-laugh by December.",
      "You host or join a potluck where nobody coordinates dishes and somehow the spread is perfection.",
      "A friend you have not seen in ages texts out of the blue and you pick up right where you left off.",
      "A casual coffee catch-up accidentally turns into a four-hour life update.",
      "Your friend group invents a silly annual award ceremony that immediately becomes tradition.",
      "Someone brings a brand-new party game to game night and sparks a friendly rivalry for months.",
      "You make a genuinely great new friend through a completely random shared interest.",
      "A spontaneous backyard or living-room movie marathon beats every fancy night out.",
      "You become the designated photographer of one unforgettable celebration.",
      "A group trivia team with a ridiculous name actually takes home first place.",
      "You trade favorite playlists or book recommendations with a friend and find a new obsession.",
      "A late-night diner run after an event becomes the highlight everyone remembers most.",
      "You celebrate a friend's big milestone so wholeheartedly that they still talk about it in fall.",
      "A hilarious misunderstanding in the group chat gets pinned forever.",
      "You pull off a genuinely thoughtful surprise that leaves a friend completely speechless.",
      "A low-key pajama or craft night turns into the coziest hangout of the entire winter.",
      "Two friends from totally different chapters of your life meet and instantly hit it off.",
      "You and a friend start a tiny shared ritual—weekly walks, Wordle, or Sunday voice notes.",
      "Someone in your circle finally brings their legendary secret recipe to the table.",
      "A rainy-day backup plan for a party turns out ten times funnier than the original plan.",
      "You spend an evening reminiscing over old photos and realize how much good has happened.",
      "A friend asks for your honest advice and tells you later it was exactly what they needed.",
      "You join a themed dinner night where everyone commits way too hard to the bit.",
      "A spontaneous karaoke or dance-in-the-kitchen moment cures a whole week of stress.",
      "Your group chat adopts a new catchphrase that confuses every outsider who hears it.",
      "You organize a low-pressure reunion that gets everyone in the same room again.",
      "A friend gifts you something small and weirdly specific that proves they really know you.",
      "You and your crew discover a new go-to hangout spot where the staff starts recognizing you.",
      "A friendly bet over something totally trivial turns into the funniest trophy handoff of 2027.",
      "You send a heartfelt voice note instead of a quick text and make someone's whole week.",
      "A midnight countdown toast you make this year comes true faster than anyone expected.",
      "You laugh so hard with friends at an ordinary table that neighboring tables start smiling too.",
      "Someone in your crew launches a fun passion project and everyone shows up to cheer them on.",
      "You try a group cooking or crafting challenge where the chaotic result is half the fun.",
      "By New Year's Eve 2027, your inner circle feels smaller, warmer, and closer than ever.",
    ],
  },
  {
    id: "travel",
    label: "Travel & Adventure",
    shortLabel: "Travel & Adventure",
    emoji: "🧭",
    description: "Scenic detours, weekend road trips, unforgettable sunrises, and passport-worthy moments.",
    predictions: [
      "A spontaneous weekend road trip produces the best sunset photo on your phone.",
      "You take the scenic backroad instead of the highway and discover a hidden town worth returning to.",
      "You eat the best meal of your year at a tiny tucked-away spot you found purely by wandering.",
      "You catch a sunrise or starry sky somewhere quiet enough to hear the wind.",
      "You travel light with just one carry-on bag and swear you will never overpack again.",
      "A scenic train, ferry, or coastal drive becomes your favorite hour of the whole trip.",
      "You visit a local market or bakery while traveling and bring home a flavor you try to recreate.",
      "You explore a park, trail, or lookout less than two hours from home that feels worlds away.",
      "A sudden weather detour leads you straight into the coziest bookstore or café in town.",
      "You witness an unforgettable golden hour over water, mountains, or city rooftops.",
      "You finally check off a place that has been sitting on your saved-map pins for years.",
      "You strike up a five-minute chat with a local who gives you the single best tip of the trip.",
      "You spend a crisp morning walking through an unfamiliar neighborhood before the crowds wake up.",
      "You pack a picnic for a scenic overlook and stay until the sky turns purple.",
      "You take a day trip by yourself or with one close friend with zero rigid itinerary.",
      "You try an outdoor activity outside your usual comfort zone—kayaking, stargazing, or a scenic climb.",
      "You collect a tiny souvenir—postcard, magnet, or ticket stub—that instantly brings back the trip.",
      "You navigate a new transit system like a pro by day two.",
      "You discover an underrated shoulder-season destination with perfect weather and half the crowds.",
      "You stumble upon live street music in a plaza and linger for the whole set.",
      "You wake up early on vacation once on purpose and agree it was worth every minute of sleep.",
      "You find a quiet botanical garden, lighthouse, or boardwalk that feels like a movie set.",
      "You share a long playlist-powered drive where every song hits at the exact right mile.",
      "You stay somewhere with a memorable view—balcony, cabin porch, or treetop window.",
      "You get mildly lost on foot for twenty minutes and find the coolest street in the city.",
      "You sample a regional street food you cannot pronounce yet and order a second round immediately.",
      "You spend a weekend near water—ocean, lake, or river—and return feeling completely recharged.",
      "You cross a bridge, mountain pass, or border you have never crossed before.",
      "You watch fireworks, lanterns, or city lights from an unexpectedly great vantage point.",
      "You play tourist in your own city for one full Saturday and discover three gems you missed.",
      "You take a memorable photo with strangers who kindly offer to snap the picture for you.",
      "You experience a season at its peak—cherry blossoms, summer coastline, autumn leaves, or fresh snow.",
      "You bring back a travel habit—like afternoon espresso or evening strolls—into everyday life.",
      "You plan a trip around a concert, festival, or sporting event and turn it into a mini adventure.",
      "You fill an entire afternoon hopping between viewpoints, bakeries, and quirky local shops.",
      "One map pin you drop in 2027 becomes the place you recommend to everyone who asks.",
    ],
  },
];

export const ALL_PREDICTIONS: PredictionItem[] = PREDICTION_CATEGORIES.flatMap((cat) =>
  cat.predictions.map((text, idx) => ({
    id: `${cat.id}-${idx + 1}`,
    category: cat.id,
    text,
  })),
);

export const CATEGORY_META: Record<
  PredictionCategoryFilter,
  { id: PredictionCategoryFilter; label: string; shortLabel: string; emoji: string }
> = {
  mixed: { id: "mixed", label: "Mixed", shortLabel: "Mixed", emoji: "🔮" },
  personal: { id: "personal", label: "Personal", shortLabel: "Personal", emoji: "✨" },
  career: { id: "career", label: "Career & Habits", shortLabel: "Career & Habits", emoji: "🚀" },
  fun: { id: "fun", label: "Fun & Pop Culture", shortLabel: "Fun & Pop Culture", emoji: "🎬" },
  friends: { id: "friends", label: "Friends & Party", shortLabel: "Friends & Party", emoji: "🥂" },
  travel: { id: "travel", label: "Travel & Adventure", shortLabel: "Travel & Adventure", emoji: "🧭" },
};

export const CATEGORY_FILTERS: PredictionCategoryFilter[] = [
  "mixed",
  "personal",
  "career",
  "fun",
  "friends",
  "travel",
];

/** Mulberry32 deterministic PRNG for reproducible tests and hydration-safe initial render. */
export function createSeededRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffleWithRng<T>(arr: readonly T[], rng: () => number): T[] {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

const normalizeText = (s: string) => s.trim().toLowerCase().replace(/\s+/g, " ");

/**
 * Draw 1, 3, 5, or 10 unique 2027 predictions.
 * When category === "mixed", distributes across categories evenly before filling remaining slots.
 */
export function drawPredictions(
  category: PredictionCategoryFilter,
  count: PredictionCount,
  excludeTexts: readonly string[] = [],
  rng: () => number = Math.random,
): PredictionItem[] {
  const excluded = new Set(excludeTexts.map(normalizeText));

  if (category !== "mixed") {
    const pool = ALL_PREDICTIONS.filter((p) => p.category === category);
    const fresh = shuffleWithRng(
      pool.filter((p) => !excluded.has(normalizeText(p.text))),
      rng,
    );
    const fallback = shuffleWithRng(
      pool.filter((p) => excluded.has(normalizeText(p.text))),
      rng,
    );
    return [...fresh, ...fallback].slice(0, count).map((item) => ({ ...item }));
  }

  // Mixed: round-robin across shuffled categories so lists of 3/5/10 feel balanced & varied.
  const catOrder = shuffleWithRng(PREDICTION_CATEGORIES, rng);
  const buckets = catOrder.map((cat) => {
    const items = ALL_PREDICTIONS.filter((p) => p.category === cat.id);
    const fresh = shuffleWithRng(
      items.filter((p) => !excluded.has(normalizeText(p.text))),
      rng,
    );
    const fallback = shuffleWithRng(
      items.filter((p) => excluded.has(normalizeText(p.text))),
      rng,
    );
    return [...fresh, ...fallback];
  });

  const picked: PredictionItem[] = [];
  const seen = new Set<string>();
  let round = 0;
  while (picked.length < count && round < 40) {
    let addedInRound = false;
    for (const bucket of buckets) {
      if (picked.length >= count) break;
      const candidate = bucket[round];
      if (!candidate) continue;
      const key = normalizeText(candidate.text);
      if (!seen.has(key)) {
        seen.add(key);
        picked.push({ ...candidate });
        addedInRound = true;
      }
    }
    if (!addedInRound) break;
    round++;
  }
  return picked;
}

/** Pick a single fresh replacement prediction not already present in currentTexts. */
export function pickReplacementPrediction(
  currentTexts: readonly string[],
  category: PredictionCategoryFilter,
  rng: () => number = Math.random,
): PredictionItem {
  const drawn = drawPredictions(category, 1, currentTexts, rng);
  return drawn[0] ?? { ...ALL_PREDICTIONS[0] };
}

/** Format a clean plain-text copy block with site attribution. */
export function formatPredictionsCopyText(input: {
  title: string;
  owner?: string;
  items: readonly string[];
  sealedAt?: string | null;
}): string {
  const title = input.title.trim() || "My 2027 Predictions";
  const header = input.owner?.trim()
    ? `${title} — ${input.owner.trim()}`
    : title;
  const sealLine = input.sealedAt
    ? `🔒 Sealed Time Capsule (${input.sealedAt.slice(0, 10)}) · Open Dec 31, 2027`
    : "🔮 2027 Prediction List";
  const body = input.items
    .map((t) => t.trim())
    .filter(Boolean)
    .map((t, i) => `${i + 1}. ${t}`)
    .join("\n");
  return `${header}\n${sealLine}\n\n${body}\n\nMake yours free: https://randomtopics.app/2027-prediction-generator`;
}

export interface PredictionCapsulePayload {
  v: 1;
  t: string;
  o?: string;
  c: PredictionCategoryFilter;
  th: PredictionCardThemeId;
  s?: string | null;
  p: { cat: PredictionCategoryId; text: string }[];
}

function toBase64Url(str: string): string {
  if (typeof Buffer !== "undefined") {
    return Buffer.from(str, "utf8").toString("base64url");
  }
  const bytes = new TextEncoder().encode(str);
  let bin = "";
  bytes.forEach((b) => {
    bin += String.fromCharCode(b);
  });
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(encoded: string): string {
  if (typeof Buffer !== "undefined") {
    return Buffer.from(encoded, "base64url").toString("utf8");
  }
  const pad = encoded.length % 4 === 0 ? "" : "=".repeat(4 - (encoded.length % 4));
  const b64 = encoded.replace(/-/g, "+").replace(/_/g, "/") + pad;
  const bin = atob(b64);
  const bytes = Uint8Array.from(bin, (ch) => ch.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

const VALID_CATS = new Set<string>(["personal", "career", "fun", "friends", "travel"]);
const VALID_FILTERS = new Set<string>(["mixed", "personal", "career", "fun", "friends", "travel"]);
const VALID_THEMES = new Set<string>(["midnight-gold", "neon-arcade", "warm-ivory"]);

export function encodePredictionCapsule(input: {
  title: string;
  owner?: string;
  category: PredictionCategoryFilter;
  theme: PredictionCardThemeId;
  sealedAt?: string | null;
  items: readonly Pick<PredictionItem, "category" | "text">[];
}): string {
  const payload: PredictionCapsulePayload = {
    v: 1,
    t: (input.title.trim() || "My 2027 Predictions").slice(0, 64),
    c: VALID_FILTERS.has(input.category) ? input.category : "mixed",
    th: VALID_THEMES.has(input.theme) ? input.theme : "midnight-gold",
    p: input.items.slice(0, 10).map((item) => ({
      cat: VALID_CATS.has(item.category) ? item.category : "personal",
      text: item.text.trim().slice(0, 200),
    })),
  };
  if (input.owner?.trim()) payload.o = input.owner.trim().slice(0, 40);
  if (input.sealedAt) payload.s = input.sealedAt.slice(0, 24);
  return toBase64Url(JSON.stringify(payload));
}

export function decodePredictionCapsule(raw: string): PredictionCapsulePayload | null {
  if (!raw || raw.length > 6000 || !/^[A-Za-z0-9_-]+$/.test(raw)) return null;
  try {
    const parsed = JSON.parse(fromBase64Url(raw)) as Partial<PredictionCapsulePayload>;
    if (!parsed || parsed.v !== 1 || !Array.isArray(parsed.p) || parsed.p.length === 0 || parsed.p.length > 10) {
      return null;
    }
    const items = parsed.p
      .filter((x): x is { cat: PredictionCategoryId; text: string } => (
        Boolean(x) && typeof x.text === "string" && x.text.trim().length > 0
      ))
      .map((x) => ({
        cat: (VALID_CATS.has(x.cat) ? x.cat : "personal") as PredictionCategoryId,
        text: x.text.trim().slice(0, 200),
      }));
    if (items.length === 0) return null;
    return {
      v: 1,
      t: typeof parsed.t === "string" && parsed.t.trim() ? parsed.t.trim().slice(0, 64) : "My 2027 Predictions",
      o: typeof parsed.o === "string" && parsed.o.trim() ? parsed.o.trim().slice(0, 40) : undefined,
      c: (typeof parsed.c === "string" && VALID_FILTERS.has(parsed.c) ? parsed.c : "mixed") as PredictionCategoryFilter,
      th: (typeof parsed.th === "string" && VALID_THEMES.has(parsed.th) ? parsed.th : "midnight-gold") as PredictionCardThemeId,
      s: typeof parsed.s === "string" && parsed.s.trim() ? parsed.s.trim().slice(0, 24) : null,
      p: items,
    };
  } catch {
    return null;
  }
}

/** Days remaining until December 31, 2027 (UTC), clamped at >= 0. */
export function daysUntilEndOf2027(now: Date = new Date()): number {
  const target = Date.UTC(2027, 11, 31, 23, 59, 59);
  const diff = target - now.getTime();
  return Math.max(0, Math.ceil(diff / 86_400_000));
}
