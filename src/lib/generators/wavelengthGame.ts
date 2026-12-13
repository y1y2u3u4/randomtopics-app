export type WavelengthCategoryId = "everyday" | "fun-spicy" | "holiday";
export type SpectrumCategoryOrCustom = WavelengthCategoryId | "custom";

export type WavelengthMode = "teams" | "coop";

export interface WavelengthCategoryMeta {
  id: WavelengthCategoryId;
  label: string;
  emoji: string;
  blurb: string;
}

export interface SpectrumPair {
  id: string;
  left: string;
  right: string;
  category: SpectrumCategoryOrCustom;
}

export type WavelengthScoreBand = "bullseye" | "close" | "grazing" | "miss";

export interface WavelengthScoreResult {
  points: 0 | 2 | 3 | 4;
  band: WavelengthScoreBand;
  label: string;
  distance: number;
}

export const TARGET_SCORE_OPTIONS = [6, 10, 15, 20] as const;
export const TARGET_MIN = 14;
export const TARGET_MAX = 86;

export const BULLSEYE_TOLERANCE = 4;
export const CLOSE_TOLERANCE = 10;
export const GRAZING_TOLERANCE = 16;

export const WAVELENGTH_CATEGORIES: readonly WavelengthCategoryMeta[] = [
  {
    id: "everyday",
    label: "Everyday",
    emoji: "☀️",
    blurb: "Classic opposites about daily habits, food, travel, tech, and life.",
  },
  {
    id: "fun-spicy",
    label: "Fun & Spicy",
    emoji: "🔥",
    blurb: "Hot takes, guilty pleasures, social quirks, and hilarious party debates.",
  },
  {
    id: "holiday",
    label: "Holiday & Winter",
    emoji: "🎄",
    blurb: "Christmas gifts, winter weather, family dinners, and New Year vibes.",
  },
] as const;

const RAW_SPECTRUM_BANKS: Record<WavelengthCategoryId, readonly [string, string][]> = {
  everyday: [
    ["Cold", "Hot"],
    ["Underrated", "Overrated"],
    ["Easy to Spell", "Impossible to Spell"],
    ["Cheap", "Expensive"],
    ["Healthy", "Unhealthy"],
    ["Quiet", "Loud"],
    ["Soft", "Hard"],
    ["Fast", "Slow"],
    ["Old-Fashioned", "Futuristic"],
    ["Boring", "Exciting"],
    ["Useless", "Essential"],
    ["Messy", "Spotless"],
    ["Sweet", "Savory"],
    ["Morning Activity", "Late-Night Activity"],
    ["Tiny", "Enormous"],
    ["Fragile", "Indestructible"],
    ["Relaxing", "Stressful"],
    ["Easy to Cook", "Chef-Level Hard"],
    ["Needs Instructions", "Totally Intuitive"],
    ["Better Homemade", "Better Store-Bought"],
    ["Short Wait", "Feels Like Forever"],
    ["Common Name", "Rare Name"],
    ["Indoor Vibe", "Outdoor Adventure"],
    ["Plain", "Fancy"],
    ["Light Snack", "Full Feast"],
    ["Easy to Lose", "Hard to Lose"],
    ["Forgotten Quickly", "Unforgettable"],
    ["Kid-Friendly", "Adults Only"],
    ["Low Tech", "High Tech"],
    ["Dry", "Soggy"],
    ["Smooth", "Crunchy"],
    ["Minimalist", "Cluttered"],
    ["Safe Choice", "Risky Move"],
    ["Quick Errand", "All-Day Project"],
    ["Quiet Hobby", "Adrenaline Sport"],
    ["Weak Smell", "Overpowering Smell"],
    ["Simple Rule", "Complicated Rule"],
    ["Everyday Outfit", "Black-Tie Formal"],
    ["Easy to Carry", "Needs Two People"],
    ["Cheap Thrill", "Luxury Splurge"],
  ],
  "fun-spicy": [
    ["Guilty Pleasure", "Proudly Love"],
    ["Red Flag", "Green Flag"],
    ["Main Character", "NPC Energy"],
    ["Totally Normal", "Deeply Weird"],
    ["Harmless White Lie", "Instant Betrayal"],
    ["Good First Date", "Awkward First Date"],
    ["Text Message", "Needs a Phone Call"],
    ["Bad Superpower", "Overpowered Superpower"],
    ["Iconic", "Forgettable"],
    ["Unspoken Rule", "Strict Law"],
    ["Cringe", "Cool"],
    ["Low-Stakes Drama", "Group-Chat Meltdown"],
    ["Funny Once", "Always Hilarious"],
    ["Good Excuse", "Obvious Lie"],
    ["Looks Easy", "Secretly Brutal"],
    ["Bad Tattoo Idea", "Awesome Tattoo Idea"],
    ["Hero Move", "Villain Move"],
    ["Weird Flex", "Legit Achievement"],
    ["Small Pet Peeve", "Instant Dealbreaker"],
    ["Casual Fan", "Obsessed Superfan"],
    ["Terrible Advice", "Life-Changing Wisdom"],
    ["Mildly Annoying", "Pure Chaos"],
    ["Unpopular Opinion", "Universal Truth"],
    ["Smooth Talker", "Foot in Mouth"],
    ["Good Band Name", "Terrible Band Name"],
    ["Impulse Buy", "Careful Investment"],
    ["Cozy Introvert", "Life of the Party"],
    ["Bad Movie Ending", "Masterpiece Ending"],
    ["Mildly Embarrassing", "Move to a New Country"],
    ["Easy to Fake", "Impossible to Fake"],
    ["Bad Karaoke Song", "Crowd-Pleaser Karaoke"],
    ["Lame Costume", "Best Costume at the Party"],
    ["Overthinking It", "Did Not Think at All"],
    ["Cute Animal", "Terrifying Animal"],
    ["Needs Coffee First", "Wide Awake Immediately"],
    ["Worth the Hype", "Total Letdown"],
    ["Good Road Trip Song", "Instant Skip"],
    ["Silly Fear", "Completely Rational Fear"],
  ],
  holiday: [
    ["Terrible Gift", "Best Christmas Gift"],
    ["Grinch Energy", "Peak Holiday Spirit"],
    ["Ugly Sweater", "Cozy Winter Classic"],
    ["Tacky Decoration", "Magazine-Worthy Decor"],
    ["Holiday Hit Song", "Overplayed by December 2"],
    ["Awkward Dinner Topic", "Safe Family Small Talk"],
    ["Last-Minute Gift", "Planned Since July"],
    ["Easy to Wrap", "Impossible to Wrap"],
    ["Bland Side Dish", "Star of the Feast"],
    ["Frosty Flurry", "Full Blizzard"],
    ["Early Bird Shopper", "Christmas Eve Panic"],
    ["Warm & Toasty", "Freezing Cold"],
    ["Budget Stocking Stuffer", "Big-Ticket Present"],
    ["Cozy Cabin Night", "Wild New Year Party"],
    ["Realistic Resolution", "Broken by January 3"],
    ["Kids Table Chaos", "Quiet Fireside Chat"],
    ["Sweet Holiday Treat", "Too Much Sugar"],
    ["Classic Tradition", "Brand-New Habit"],
    ["Easy Secret Santa", "Impossible to Shop For"],
    ["Subtle Twinkle Lights", "Visible From Space"],
    ["Chill Winter Morning", "Airport Holiday Rush"],
    ["Best Leftover Food", "Never Tastes Good Reheated"],
    ["Fun Snow Activity", "Miserable Winter Chore"],
    ["Naughty List", "Nice List"],
    ["Low-Effort Potluck", "Showstopper Dessert"],
    ["Holiday Movie Classic", "Cheesy Guilty Watch"],
    ["Quiet Countdown at Home", "Times Square Crowd"],
    ["Thoughtful Handmade Card", "Generic Gift Card"],
    ["Instant Holiday Mood", "Needs More Hot Cocoa"],
    ["Best Part of December", "Glad It Is Over"],
  ],
};

export const WAVELENGTH_SPECTRUMS: readonly SpectrumPair[] = WAVELENGTH_CATEGORIES.flatMap((cat) =>
  RAW_SPECTRUM_BANKS[cat.id].map(([left, right], idx) => ({
    id: `${cat.id}-${idx + 1}`,
    left,
    right,
    category: cat.id,
  })),
);

export const WAVELENGTH_CATEGORY_MAP: Readonly<Record<WavelengthCategoryId, WavelengthCategoryMeta>> =
  Object.fromEntries(WAVELENGTH_CATEGORIES.map((c) => [c.id, c])) as Record<
    WavelengthCategoryId,
    WavelengthCategoryMeta
  >;

export const WAVELENGTH_SCORING_TABLE = [
  {
    zone: "Center Bullseye",
    accuracy: "Within ±4 of target",
    points: "4 pts",
    color: "Gold / Amber",
    note: "Dead-on psychic sync — huge swing in 2-team matches.",
  },
  {
    zone: "Inner Ring (Close)",
    accuracy: "Within ±5 to ±10",
    points: "3 pts",
    color: "Coral Orange",
    note: "Strong read of the Psychic's clue.",
  },
  {
    zone: "Outer Ring (Grazing)",
    accuracy: "Within ±11 to ±16",
    points: "2 pts",
    color: "Electric Cyan",
    note: "Right neighborhood — still banks 2 points on the board.",
  },
  {
    zone: "Outside Target (Miss)",
    accuracy: "More than 16 away",
    points: "0 pts",
    color: "Dial Track",
    note: "Cue hilarious post-reveal debate over what the clue meant!",
  },
] as const;

export function clampDialValue(value: number): number {
  if (!Number.isFinite(value)) return 50;
  return Math.max(0, Math.min(100, Math.round(value)));
}

export function generateTargetValue(rng: () => number = Math.random): number {
  const span = TARGET_MAX - TARGET_MIN + 1;
  return TARGET_MIN + Math.min(span - 1, Math.floor(rng() * span));
}

export function scoreWavelengthGuess(guess: number, target: number): WavelengthScoreResult {
  const safeGuess = clampDialValue(guess);
  const safeTarget = clampDialValue(target);
  const distance = Math.abs(safeGuess - safeTarget);

  if (distance <= BULLSEYE_TOLERANCE) {
    return { points: 4, band: "bullseye", label: "Bullseye!", distance };
  }
  if (distance <= CLOSE_TOLERANCE) {
    return { points: 3, band: "close", label: "Close!", distance };
  }
  if (distance <= GRAZING_TOLERANCE) {
    return { points: 2, band: "grazing", label: "Grazing!", distance };
  }
  return { points: 0, band: "miss", label: "Miss", distance };
}

export const MAX_CUSTOM_POLE_LENGTH = 36;

export function createCustomSpectrumPair(
  leftRaw: string,
  rightRaw: string,
  sequence = 1,
): SpectrumPair | null {
  const left = leftRaw.trim().replace(/\s+/g, " ").slice(0, MAX_CUSTOM_POLE_LENGTH);
  const right = rightRaw.trim().replace(/\s+/g, " ").slice(0, MAX_CUSTOM_POLE_LENGTH);
  if (left.length < 2 || right.length < 2) return null;
  if (left.toLowerCase() === right.toLowerCase()) return null;
  return {
    id: `custom-${Math.max(1, Math.floor(sequence))}`,
    left,
    right,
    category: "custom",
  };
}

export function drawSpectrumPair(
  category: WavelengthCategoryId | "all",
  usedIds: readonly string[],
  rng: () => number = Math.random,
): { pair: SpectrumPair; nextUsedIds: string[]; reshuffled: boolean } {
  const pool =
    category === "all"
      ? WAVELENGTH_SPECTRUMS
      : WAVELENGTH_SPECTRUMS.filter((entry) => entry.category === category);

  const usedSet = new Set(usedIds);
  let candidates = pool.filter((entry) => !usedSet.has(entry.id));
  let reshuffled = false;
  let nextUsed = [...usedIds];

  if (candidates.length === 0) {
    candidates = [...pool];
    const poolIds = new Set(pool.map((p) => p.id));
    nextUsed = nextUsed.filter((id) => !poolIds.has(id));
    reshuffled = true;
  }

  const pickIndex = Math.min(candidates.length - 1, Math.floor(rng() * candidates.length));
  const chosen = candidates[pickIndex];
  nextUsed.push(chosen.id);

  return { pair: chosen, nextUsedIds: nextUsed, reshuffled };
}

/**
 * Convert a 0..100 dial value into a standard semicircle SVG angle in degrees:
 * 0 -> 180 deg (left horizon), 50 -> 90 deg (top center), 100 -> 0 deg (right horizon).
 */
export function dialValueToAngleDeg(value: number): number {
  const clamped = clampDialValue(value);
  return 180 - (clamped / 100) * 180;
}

export function polarToCartesian(
  cx: number,
  cy: number,
  radius: number,
  angleDeg: number,
): { x: number; y: number } {
  const rad = (angleDeg * Math.PI) / 180;
  return {
    x: cx + radius * Math.cos(rad),
    y: cy - radius * Math.sin(rad),
  };
}

/**
 * SVG path for an annular sector (wedge) spanning dial values [startVal, endVal]
 * from innerRadius to outerRadius on the upper semicircle centered at (cx, cy).
 */
export function describeDialWedge(
  cx: number,
  cy: number,
  innerRadius: number,
  outerRadius: number,
  startVal: number,
  endVal: number,
): string {
  const a = Math.max(0, Math.min(100, Math.min(startVal, endVal)));
  const b = Math.max(0, Math.min(100, Math.max(startVal, endVal)));
  const startAngle = dialValueToAngleDeg(a);
  const endAngle = dialValueToAngleDeg(b);

  const outerStart = polarToCartesian(cx, cy, outerRadius, startAngle);
  const outerEnd = polarToCartesian(cx, cy, outerRadius, endAngle);
  const innerEnd = polarToCartesian(cx, cy, innerRadius, endAngle);
  const innerStart = polarToCartesian(cx, cy, innerRadius, startAngle);

  const sweepDeg = startAngle - endAngle;
  const largeArc = sweepDeg > 180 ? 1 : 0;

  const fmt = (n: number) => n.toFixed(2);
  return [
    `M ${fmt(outerStart.x)} ${fmt(outerStart.y)}`,
    `A ${outerRadius} ${outerRadius} 0 ${largeArc} 1 ${fmt(outerEnd.x)} ${fmt(outerEnd.y)}`,
    `L ${fmt(innerEnd.x)} ${fmt(innerEnd.y)}`,
    `A ${innerRadius} ${innerRadius} 0 ${largeArc} 0 ${fmt(innerStart.x)} ${fmt(innerStart.y)}`,
    "Z",
  ].join(" ");
}

/**
 * Map a pointer position relative to the SVG dial center (cx, cy) into a 0..100 dial value.
 */
export function pointerCoordsToDialValue(
  x: number,
  y: number,
  cx: number,
  cy: number,
): number {
  const dx = x - cx;
  const dy = cy - y; // positive upward
  if (dy < 0) {
    // Below the horizontal axis: snap cleanly to whichever side (0 or 100) is closer.
    return dx < 0 ? 0 : 100;
  }
  const angleRad = Math.atan2(dy, dx); // 0..PI
  const angleDeg = (angleRad * 180) / Math.PI;
  const val = ((180 - angleDeg) / 180) * 100;
  return clampDialValue(val);
}
