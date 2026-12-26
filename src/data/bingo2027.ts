// Hand-crafted 2027 Goal Bingo data, themes, grid helpers, winning-line detection,
// and read-only share-link encode/decode (no editKey ever leaves the creator's device).

export type GoalCategoryId =
  | "health"
  | "money"
  | "travel"
  | "reading"
  | "relationships"
  | "fun"
  | "little-joys";

export type BingoSize = 3 | 4 | 5;
export type ThemeId = "cozy-paper" | "pastel-scrapbook" | "botanical-sage" | "midnight-sparkle";

export interface GoalCategory {
  id: GoalCategoryId;
  label: string;
  emoji: string;
  goals: string[];
}

export interface BingoTheme {
  id: ThemeId;
  name: string;
  tagline: string;
  canvasBg: string;
  cardBg: string;
  cardBorder: string;
  cellBg: string;
  cellBorder: string;
  cellText: string;
  mutedText: string;
  accent: string;
  accentSoft: string;
  accentText: string;
  freeBg: string;
  freeText: string;
  checkedBg: string;
  checkedText: string;
  stampBg: string;
  stampText: string;
  headerBadgeBg: string;
  headerBadgeText: string;
  dotColor: string;
  shadow: string;
  confetti: string[];
  /** Tailwind/CSS dot pattern background for tactile paper feel. */
  paperPattern: string;
  isDark?: boolean;
}

export const BINGO_THEMES: Record<ThemeId, BingoTheme> = {
  "cozy-paper": {
    id: "cozy-paper",
    name: "Cozy Paper",
    tagline: "Warm cream & terracotta ink",
    canvasBg: "#F4EDE1",
    cardBg: "#FFFBF3",
    cardBorder: "#2D241E",
    cellBg: "#FFFDF8",
    cellBorder: "#DCCFC0",
    cellText: "#2D241E",
    mutedText: "#7C6B5B",
    accent: "#C85A32",
    accentSoft: "#FBE9E1",
    accentText: "#FFFFFF",
    freeBg: "#C85A32",
    freeText: "#FFFBF3",
    checkedBg: "#F8E3D9",
    checkedText: "#5B2613",
    stampBg: "#C85A32",
    stampText: "#FFFBF3",
    headerBadgeBg: "#2D241E",
    headerBadgeText: "#FFFBF3",
    dotColor: "rgba(45, 36, 30, 0.08)",
    shadow: "0 10px 0 #2D241E, 0 22px 44px rgba(45, 36, 30, 0.16)",
    confetti: ["#C85A32", "#E8A838", "#3B7A57", "#2D241E", "#E67E5F"],
    paperPattern: "radial-gradient(rgba(45, 36, 30, 0.09) 1px, transparent 1px)",
  },
  "pastel-scrapbook": {
    id: "pastel-scrapbook",
    name: "Pastel Scrapbook",
    tagline: "Blush, butter & sticker tape",
    canvasBg: "#FCEEF4",
    cardBg: "#FFF9FC",
    cardBorder: "#4A2E4B",
    cellBg: "#FFFFFF",
    cellBorder: "#EAC8DA",
    cellText: "#3C253D",
    mutedText: "#8C688D",
    accent: "#D95D8F",
    accentSoft: "#FDE7F0",
    accentText: "#FFFFFF",
    freeBg: "#FFE28A",
    freeText: "#4A2E4B",
    checkedBg: "#E6F4EE",
    checkedText: "#245440",
    stampBg: "#D95D8F",
    stampText: "#FFFFFF",
    headerBadgeBg: "#8B6FC7",
    headerBadgeText: "#FFFFFF",
    dotColor: "rgba(139, 111, 199, 0.12)",
    shadow: "0 10px 0 #4A2E4B, 0 22px 44px rgba(74, 46, 75, 0.15)",
    confetti: ["#D95D8F", "#FFE28A", "#8B6FC7", "#6EC6A8", "#FF9BB8"],
    paperPattern: "radial-gradient(rgba(217, 93, 143, 0.12) 1.2px, transparent 1.2px)",
  },
  "botanical-sage": {
    id: "botanical-sage",
    name: "Botanical Sage",
    tagline: "Eucalyptus green & warm sand",
    canvasBg: "#E7EEE7",
    cardBg: "#F7FAF6",
    cardBorder: "#233B2E",
    cellBg: "#FFFFFF",
    cellBorder: "#C5D4C6",
    cellText: "#1E3328",
    mutedText: "#5B7366",
    accent: "#3F6D52",
    accentSoft: "#E3EFE7",
    accentText: "#FFFFFF",
    freeBg: "#3F6D52",
    freeText: "#F7FAF6",
    checkedBg: "#D6E7DA",
    checkedText: "#193525",
    stampBg: "#C78B3A",
    stampText: "#FFFFFF",
    headerBadgeBg: "#233B2E",
    headerBadgeText: "#F7FAF6",
    dotColor: "rgba(35, 59, 46, 0.08)",
    shadow: "0 10px 0 #233B2E, 0 22px 44px rgba(35, 59, 46, 0.16)",
    confetti: ["#3F6D52", "#C78B3A", "#8FB09A", "#E6D2B5", "#233B2E"],
    paperPattern: "radial-gradient(rgba(35, 59, 46, 0.09) 1px, transparent 1px)",
  },
  "midnight-sparkle": {
    id: "midnight-sparkle",
    name: "Midnight Sparkle",
    tagline: "NYE navy & champagne gold",
    canvasBg: "#121329",
    cardBg: "#1B1D3B",
    cardBorder: "#E6C27A",
    cellBg: "#24274E",
    cellBorder: "#3A3F73",
    cellText: "#F8F3E6",
    mutedText: "#B7B9D9",
    accent: "#E6C27A",
    accentSoft: "rgba(230, 194, 122, 0.16)",
    accentText: "#1B1D3B",
    freeBg: "#E6C27A",
    freeText: "#1B1D3B",
    checkedBg: "#33426B",
    checkedText: "#FFE7B3",
    stampBg: "#E6C27A",
    stampText: "#1B1D3B",
    headerBadgeBg: "#E6C27A",
    headerBadgeText: "#1B1D3B",
    dotColor: "rgba(230, 194, 122, 0.14)",
    shadow: "0 10px 0 #0B0C1D, 0 24px 48px rgba(0, 0, 0, 0.45)",
    confetti: ["#E6C27A", "#FFF1C9", "#F472B6", "#7DD3FC", "#A78BFA"],
    paperPattern: "radial-gradient(rgba(230, 194, 122, 0.14) 1px, transparent 1px)",
    isDark: true,
  },
};

export const THEME_LIST: BingoTheme[] = [
  BINGO_THEMES["cozy-paper"],
  BINGO_THEMES["pastel-scrapbook"],
  BINGO_THEMES["botanical-sage"],
  BINGO_THEMES["midnight-sparkle"],
];

// 168 concrete, specific, doable 2027 goals (24 per category × 7 categories).
export const GOAL_CATEGORIES: GoalCategory[] = [
  {
    id: "health",
    label: "Health",
    emoji: "🏃",
    goals: [
      "Walk 8,000 steps five days in a row",
      "Drink water before morning coffee for a week",
      "Cook 5 new veggie-packed weeknight dinners",
      "Run or brisk-walk a local 5K",
      "Try a yoga or Pilates class",
      "Stretch for 10 minutes before bed 7 nights",
      "Book and finish my overdue annual checkup",
      "Do a full dentist cleaning",
      "Sleep 7.5+ hours for 5 straight nights",
      "No phone in bed for one full week",
      "Learn to make one gut-healthy soup from scratch",
      "Take a 20-minute outdoor walk at lunch 3x",
      "Cut soda or sugary drinks for 14 days",
      "Hit a personal record in one lift or plank",
      "Hike a trail I have never done before",
      "Go for a bike ride over 10 miles",
      "Swap takeout for home-cooked lunch all week",
      "Try cold-plunge or a brisk cold finish shower",
      "Do a screen-free hour before midnight 5x",
      "Track my protein intake for 7 days",
      "Join a drop-in sport or running club once",
      "Try a dance workout class with a friend",
      "Walk 100 miles total in a single month",
      "Do a gentle mobility routine every Sunday",
    ],
  },
  {
    id: "money",
    label: "Money",
    emoji: "💸",
    goals: [
      "Cancel 2 subscriptions I barely use",
      "Do a 7-day no-spend challenge",
      "Automate $25+ into savings every payday",
      "Build a one-month emergency buffer",
      "Sell 5 unused items from my closet",
      "Negotiate one recurring bill (phone or Wi-Fi)",
      "Pack lunch for work 10 days in a row",
      "Check and update my credit report once",
      "Cook from the pantry for 4 straight dinners",
      "Save all spare $5 bills or round-ups for a month",
      "Open a high-yield savings account",
      "Track every single expense for 30 days",
      "Set up an automatic retirement contribution bump",
      "Delete saved credit cards from shopping apps",
      "Host a clothing swap instead of buying new",
      "Fix or mend 2 things instead of replacing them",
      "Plan a grocery list before every store trip",
      "Do a zero-takeout week",
      "Ask for a raise or review my freelance rate",
      "Pay off one lingering small balance in full",
      "Compare car or renters insurance quotes",
      "Keep a 48-hour cart rule for online buys",
      "Make coffee at home for 14 mornings",
      "Hit a net-worth check-in every quarter",
    ],
  },
  {
    id: "travel",
    label: "Travel",
    emoji: "✈️",
    goals: [
      "Take a day trip to a town under 2 hours away",
      "Visit a national or state park",
      "Book a solo weekend getaway",
      "Sleep under the stars or camp one night",
      "Use a passport stamp or visit a new country",
      "Be a tourist in my own city for one Saturday",
      "Watch sunrise from a scenic viewpoint",
      "Ride a train somewhere just for the trip",
      "Visit a museum I have never stepped inside",
      "Eat at a neighborhood spot 30 min from home",
      "Take a weekend trip with carry-on only",
      "Go to a hot spring, lake, or beach off-season",
      "Try a food tour or local farmers market abroad",
      "Stay in a cabin with no TV for 2 nights",
      "Visit a lighthouse, waterfall, or botanical garden",
      "Plan a surprise road trip playlist and drive",
      "Take a ferry or boat ride somewhere new",
      "Explore a nearby town purely on foot",
      "Buy a postcard and mail it to myself",
      "Cross one bucket-list city off my map",
      "Visit a historic library or indie bookshop away",
      "Learn 15 phrases before visiting a new place",
      "Watch sunset on a rooftop or pier",
      "Pack and unpack within 24 hours of a trip",
    ],
  },
  {
    id: "reading",
    label: "Reading",
    emoji: "📚",
    goals: [
      "Finish a book in a single weekend",
      "Read a book published in 2026 or 2027",
      "Borrow 5 books from the local library",
      "Read a biography of someone I admire",
      "Finish a classic novel I skipped in school",
      "Read a book translated from another language",
      "Try an audiobook on daily walks",
      "Read 20 pages before bed 7 nights in a row",
      "Join or host a one-book mini book club",
      "Read a sci-fi or fantasy book outside my norm",
      "Visit an indie bookstore and buy staff picks",
      "Finish a short story collection",
      "Read a poetry book cover to cover",
      "Take notes on 1 favorite quote per book",
      "Re-read a childhood favorite",
      "Read a nonfiction book about history or nature",
      "Trade books with a friend and debrief over tea",
      "Do a cozy Sunday afternoon reading block",
      "Finish a book set in a place I want to visit",
      "Read 12 books total this year",
      "Unplug from social media and read 1 full hour",
      "Give a 5-star book to someone as a gift",
      "Read a graphic novel or illustrated essay",
      "Clear 3 unread books off my nightstand stack",
    ],
  },
  {
    id: "relationships",
    label: "Relationships",
    emoji: "💛",
    goals: [
      "Host a casual soup or pasta dinner night",
      "Call a grandparent or older relative just to chat",
      "Write a real handwritten thank-you card",
      "Re-connect with a friend I lost touch with",
      "Plan a phone-free coffee date with a friend",
      "Give a sincere compliment to a stranger",
      "Send a voice note instead of a long text",
      "Remember and celebrate a friend's work win",
      "Go on a spontaneous picnic with someone I love",
      "Ask my parents 3 questions about their youth",
      "Plan a game night with snacks and zero TV",
      "Do a small favor for a neighbor",
      "Volunteer 3 hours for a local cause",
      "Take a nice candid photo of a friend and send it",
      "Mail a birthday card on time (not late!)",
      "Share a meal with someone new from work/class",
      "Plan a date night doing something brand new",
      "Host a Sunday brunch for 3+ people",
      "Drop off baked goods at a friend's door",
      "Apologize cleanly when I drop the ball",
      "Set one kind, clear boundary and stick to it",
      "Have a deep 1-on-1 walk with a sibling or friend",
      "Throw a mini toast for a friend's milestone",
      "Tell 3 people specifically why I appreciate them",
    ],
  },
  {
    id: "fun",
    label: "Fun",
    emoji: "🎉",
    goals: [
      "Learn to cook a dish from a new cuisine",
      "Take a pottery, painting, or flower workshop",
      "Go to a live concert or local open-mic night",
      "See a movie in the theater completely solo",
      "Host a themed trivia or movie marathon night",
      "Learn a simple magic trick or card shuffle",
      "Try a karaoke song in front of friends",
      "Finish a 500- or 1,000-piece jigsaw puzzle",
      "Visit an arcade, bowling alley, or mini golf",
      "Start a disposable or film camera roll",
      "Bake sourdough, focaccia, or cinnamon rolls",
      "Go to a comedy show or improv night",
      "Learn 3 chords on an instrument",
      "Try kayaking, paddleboarding, or roller skating",
      "Make a 2027 soundtrack playlist of 25 songs",
      "Build a backyard blanket fort or fire pit night",
      "Attend a local street festival or night market",
      "Try a board game I have never played before",
      "Do a thrift-store outfit challenge ($20 cap)",
      "Paint or sketch something without judging it",
      "Watch a classic movie trilogy in one weekend",
      "Learn to make one signature mocktail or drink",
      "Take a night-sky or city-lights photo walk",
      "Try a trivia night at a neighborhood cafe",
    ],
  },
  {
    id: "little-joys",
    label: "Little Joys",
    emoji: "✨",
    goals: [
      "Buy fresh flowers for my own kitchen table",
      "Watch rain from the window with hot tea",
      "Light a candle just because it is Tuesday",
      "Eat ice cream outside on a sunny afternoon",
      "Declutter my phone home screen and photos",
      "Unfollow 15 accounts that drain my mood",
      "Enjoy a slow Sunday breakfast in pajamas",
      "Sit on a park bench with zero headphones for 15 min",
      "Try a bakery pastry I have never ordered",
      "Keep a fresh bouquet or herb plant alive 3 months",
      "Make my bed right after waking up 7 days straight",
      "Write down 3 good things from a hard day",
      "Wear my favorite saved outfit on a regular day",
      "Take a midday nap without setting a guilt alarm",
      "Listen to a full album start to finish",
      "Upgrade one tiny daily item (mug, pen, socks)",
      "Catch the golden hour sky and just look at it",
      "Organize one messy junk drawer completely",
      "Say no to one plan I truly dread",
      "Start a jar of tiny good memories from 2027",
      "Eat dinner by candlelight on a random weeknight",
      "Give myself a slow at-home spa or bath evening",
      "Delete 500 old screenshots from my camera roll",
      "Write a letter to open on December 31, 2027",
    ],
  },
];

export const ALL_GOALS: string[] = GOAL_CATEGORIES.flatMap((c) => c.goals);

export function getCategoryGoals(category: GoalCategoryId | "all"): string[] {
  if (category === "all") return ALL_GOALS;
  return GOAL_CATEGORIES.find((c) => c.id === category)?.goals ?? ALL_GOALS;
}

// Deterministic Mulberry32 PRNG so SSR and initial client hydration match 100%.
export function createSeededRng(seed: number): () => number {
  let a = seed | 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffleWithRng<T>(items: readonly T[], rng: () => number): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function hasCenterFreeSpace(size: BingoSize): boolean {
  return size === 3 || size === 5;
}

export function getCenterIndex(size: BingoSize): number {
  return hasCenterFreeSpace(size) ? Math.floor((size * size) / 2) : -1;
}

export const DEFAULT_FREE_SPACE = "FREE SPACE";

export function buildBingoCells(
  size: BingoSize,
  category: GoalCategoryId | "all",
  rng: () => number = Math.random,
  freeText: string = DEFAULT_FREE_SPACE,
): string[] {
  const total = size * size;
  const center = getCenterIndex(size);
  const need = center >= 0 ? total - 1 : total;

  // For "all", pull balanced picks across all 7 categories so a card feels varied and intentional.
  let pool: string[];
  if (category === "all") {
    const perCat = GOAL_CATEGORIES.map((c) => shuffleWithRng(c.goals, rng));
    const interleaved: string[] = [];
    const maxLen = Math.max(...perCat.map((arr) => arr.length));
    for (let round = 0; round < maxLen; round++) {
      for (const arr of shuffleWithRng(perCat, rng)) {
        if (arr[round]) interleaved.push(arr[round]);
      }
    }
    pool = interleaved;
  } else {
    const primary = shuffleWithRng(getCategoryGoals(category), rng);
    if (primary.length >= need) {
      pool = primary;
    } else {
      const rest = shuffleWithRng(
        ALL_GOALS.filter((g) => !primary.includes(g)),
        rng,
      );
      pool = [...primary, ...rest];
    }
  }

  const cells = pool.slice(0, need);
  if (center >= 0) {
    cells.splice(center, 0, freeText);
  }
  return cells;
}

export function buildBlankCells(
  size: BingoSize,
  freeText: string = DEFAULT_FREE_SPACE,
): string[] {
  const total = size * size;
  const center = getCenterIndex(size);
  return Array.from({ length: total }, (_, idx) => (idx === center ? freeText : ""));
}

export function pickReplacementGoal(
  currentCells: readonly string[],
  category: GoalCategoryId | "all",
  rng: () => number = Math.random,
): string {
  const used = new Set(currentCells.map((c) => c.trim().toLowerCase()).filter(Boolean));
  const preferred = getCategoryGoals(category).filter((g) => !used.has(g.toLowerCase()));
  const fallback = ALL_GOALS.filter((g) => !used.has(g.toLowerCase()));
  const pool = preferred.length > 0 ? preferred : fallback.length > 0 ? fallback : ALL_GOALS;
  return pool[Math.floor(rng() * pool.length)];
}

export interface BingoLineResult {
  winningLines: number[][];
  winningIndices: Set<number>;
  isBlackout: boolean;
}

export function getAllWinningLines(size: BingoSize): number[][] {
  const lines: number[][] = [];
  // Rows
  for (let r = 0; r < size; r++) {
    lines.push(Array.from({ length: size }, (_, c) => r * size + c));
  }
  // Columns
  for (let c = 0; c < size; c++) {
    lines.push(Array.from({ length: size }, (_, r) => r * size + c));
  }
  // Main diagonal
  lines.push(Array.from({ length: size }, (_, i) => i * size + i));
  // Anti-diagonal
  lines.push(Array.from({ length: size }, (_, i) => i * size + (size - 1 - i)));
  return lines;
}

export function detectBingoLines(size: BingoSize, checked: ReadonlySet<number>): BingoLineResult {
  const total = size * size;
  const lines = getAllWinningLines(size);
  const winningLines = lines.filter((line) => line.every((idx) => checked.has(idx)));
  const winningIndices = new Set<number>();
  for (const line of winningLines) {
    for (const idx of line) winningIndices.add(idx);
  }
  let checkedInBounds = 0;
  for (let i = 0; i < total; i++) {
    if (checked.has(i)) checkedInBounds++;
  }
  return {
    winningLines,
    winningIndices,
    isBlackout: checkedInBounds === total,
  };
}

export interface SharedBingoSnapshot {
  v: 1;
  t: string; // card title
  o?: string; // optional owner/creator display name
  s: BingoSize;
  th: ThemeId;
  c: string[]; // cell texts
  k: number[]; // checked indices
}

function toBase64Url(bytes: Uint8Array): string {
  let bin = "";
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(str: string): Uint8Array | null {
  try {
    const padded = str.replace(/-/g, "+").replace(/_/g, "/");
    const padLen = (4 - (padded.length % 4)) % 4;
    const bin = atob(padded + "=".repeat(padLen));
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return bytes;
  } catch {
    return null;
  }
}

/**
 * Encodes a strictly read-only snapshot for sharing with friends.
 * Creator editKey is NEVER accepted or serialized here.
 */
const CUSTOM_CELL = "...";
const FREE_CELL = "___";

/** 3-char hash of a goal's text. Content-based, so shared links survive reordering or adding goals. */
export function goalCode(goal: string): string {
  let h = 2166136261;
  for (let i = 0; i < goal.length; i += 1) h = Math.imul(h ^ goal.charCodeAt(i), 16777619);
  return ((h >>> 0) % 46656).toString(36).padStart(3, "0");
}

const GOAL_BY_CODE = new Map(ALL_GOALS.map((g) => [goalCode(g), g]));

/** v2 wire format: known goals as codes, custom text under its square index. */
interface CompactSharedCard {
  v: 2;
  t: string;
  o?: string;
  s: BingoSize;
  th: number;
  g: string;
  x?: Record<string, string>;
  k?: number[];
}

function expandCompactCells(parsed: Record<string, unknown>): string[] | null {
  if (typeof parsed.g !== "string" || !/^(?:[a-z0-9]{3}|\.{3}|_{3})*$/.test(parsed.g)) return null;
  const custom = (parsed.x && typeof parsed.x === "object" ? parsed.x : {}) as Record<string, unknown>;
  return (parsed.g.match(/.{3}/g) ?? []).map((code, i) => {
    if (code === FREE_CELL) return DEFAULT_FREE_SPACE;
    if (code === CUSTOM_CELL) return typeof custom[i] === "string" ? (custom[i] as string) : "";
    return GOAL_BY_CODE.get(code) ?? "";
  });
}

export function encodeSharedCard(input: {
  title: string;
  owner?: string;
  size: BingoSize;
  theme: ThemeId;
  cells: readonly string[];
  checked: readonly number[] | ReadonlySet<number>;
}): string {
  const checkedArr = Array.from(new Set(Array.from(input.checked)))
    .filter((i) => Number.isInteger(i) && i >= 0 && i < input.size * input.size)
    .sort((a, b) => a - b);
  const custom: Record<string, string> = {};
  const codes = input.cells.slice(0, input.size * input.size).map((cell, i) => {
    if (cell === DEFAULT_FREE_SPACE) return FREE_CELL;
    const code = goalCode(cell);
    if (GOAL_BY_CODE.get(code) === cell) return code;
    if (cell) custom[i] = cell.slice(0, 90);
    return CUSTOM_CELL;
  });
  const payload: CompactSharedCard = {
    v: 2,
    t: input.title.trim().slice(0, 48) || "My 2027 Bingo",
    ...(input.owner?.trim() ? { o: input.owner.trim().slice(0, 32) } : {}),
    s: input.size,
    th: Math.max(0, THEME_LIST.findIndex((t) => t.id === input.theme)),
    g: codes.join(""),
    ...(Object.keys(custom).length ? { x: custom } : {}),
    ...(checkedArr.length ? { k: checkedArr } : {}),
  };
  const json = JSON.stringify(payload);
  return toBase64Url(new TextEncoder().encode(json));
}

export function decodeSharedCard(raw: string): SharedBingoSnapshot | null {
  if (!raw || raw.length > 16000) return null;
  const bytes = fromBase64Url(raw.trim());
  if (!bytes) return null;
  try {
    const parsed = JSON.parse(new TextDecoder().decode(bytes)) as Record<string, unknown>;
    if (!parsed || (parsed.v !== 1 && parsed.v !== 2)) return null;
    const size = parsed.s === 3 || parsed.s === 4 || parsed.s === 5 ? parsed.s : null;
    if (!size) return null;
    const rawCells: unknown = parsed.v === 2 ? expandCompactCells(parsed) : parsed.c;
    if (!Array.isArray(rawCells) || rawCells.length !== size * size) return null;
    const cells = rawCells.map((x) => (typeof x === "string" ? x.slice(0, 90) : ""));
    const theme: ThemeId =
      typeof parsed.th === "number"
        ? (THEME_LIST[parsed.th]?.id ?? "cozy-paper")
        : typeof parsed.th === "string" && parsed.th in BINGO_THEMES
        ? (parsed.th as ThemeId)
        : "cozy-paper";
    const total = size * size;
    const checked = Array.isArray(parsed.k)
      ? Array.from(
          new Set(
            parsed.k.filter(
              (n): n is number => typeof n === "number" && Number.isInteger(n) && n >= 0 && n < total,
            ),
          ),
        ).sort((a, b) => a - b)
      : [];
    const title = typeof parsed.t === "string" && parsed.t.trim() ? parsed.t.trim().slice(0, 48) : "2027 Bingo";
    const owner = typeof parsed.o === "string" && parsed.o.trim() ? parsed.o.trim().slice(0, 32) : undefined;
    return {
      v: 1,
      t: title,
      ...(owner ? { o: owner } : {}),
      s: size,
      th: theme,
      c: cells,
      k: checked,
    };
  } catch {
    return null;
  }
}

export function findSharedGoals(
  cellsA: readonly string[],
  cellsB: readonly string[],
): string[] {
  const norm = (s: string) => s.trim().toLowerCase();
  const setB = new Set(cellsB.map(norm).filter((s) => s && s !== "free space" && s !== "free"));
  const seen = new Set<string>();
  const matches: string[] = [];
  for (const c of cellsA) {
    const n = norm(c);
    if (n && setB.has(n) && !seen.has(n)) {
      seen.add(n);
      matches.push(c.trim());
    }
  }
  return matches;
}

export function generateEditKey(): string {
  if (typeof crypto !== "undefined" && typeof crypto.getRandomValues === "function") {
    const arr = new Uint8Array(16);
    crypto.getRandomValues(arr);
    return Array.from(arr, (b) => b.toString(16).padStart(2, "0")).join("");
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 14)}`;
}

// Initial deterministic card for SSR first paint (zero hydration mismatch, zero CLS).
export const INITIAL_2027_CELLS: string[] = buildBingoCells(
  5,
  "all",
  createSeededRng(20270101),
  DEFAULT_FREE_SPACE,
);
