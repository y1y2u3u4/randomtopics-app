export type TownStyleId = "fantasy" | "medieval" | "cozy" | "coastal" | "gothic" | "modern";

export interface TownStyleMeta {
  id: TownStyleId;
  label: string;
  short: string;
  emoji: string;
}

export const TOWN_STYLES: readonly TownStyleMeta[] = [
  { id: "fantasy", label: "🏰 Fantasy", short: "Fantasy", emoji: "🏰" },
  { id: "medieval", label: "🛡️ Medieval", short: "Medieval", emoji: "🛡️" },
  { id: "cozy", label: "☕ Cozy", short: "Cozy", emoji: "☕" },
  { id: "coastal", label: "⚓ Coastal", short: "Coastal", emoji: "⚓" },
  { id: "gothic", label: "🕯️ Gothic", short: "Gothic", emoji: "🕯️" },
  { id: "modern", label: "🛣️ Modern", short: "Modern", emoji: "🛣️" },
];

const ROOTS: Record<TownStyleId, readonly string[]> = {
  fantasy: [
    "Silver", "Amber", "Thorn", "Willow", "Star", "Moon", "Dawn", "Frost",
    "Glimmer", "Elder", "Briar", "Oaken", "Mist", "Bright", "Iron", "Gold",
    "Sun", "Lark", "Crystal", "Dragon", "Aether", "Emerald", "Shadow", "Cloud",
    "Swan", "Falcon", "Runic", "Bramble", "Velvet", "Saffron", "Hearth", "Azure",
  ],
  medieval: [
    "Kings", "Ald", "Brad", "Hart", "Lang", "Ox", "Red", "Staf",
    "Whit", "Wey", "Cran", "Dun", "Harrow", "Bram", "Mar", "Shel",
    "Rother", "Thorn", "Ash", "Black", "North", "West", "Stone", "Mill",
    "Bridge", "Abbey", "Crown", "Guild", "Keep", "Cross", "York", "Tudor",
  ],
  cozy: [
    "Honey", "Clover", "Maple", "Apple", "Acorn", "Butter", "Cinnamon", "Daisy",
    "Hazel", "Meadow", "Peach", "Pumpkin", "Robin", "Berry", "Sunbeam", "Teacup",
    "Wren", "Fern", "Linden", "Juniper", "Bramble", "Pebble", "Willow", "Poppy",
    "Ginger", "Hearth", "Cider", "Marigold", "Thimble", "Orchard", "Bluebell", "Nutmeg",
  ],
  coastal: [
    "Salt", "Drift", "Gull", "Tide", "Harbor", "Coral", "Shell", "Anchor",
    "Beacon", "Bay", "Cliff", "Oyster", "Seabreeze", "Kelp", "Marina", "Osprey",
    "Pebble", "Sable", "Sand", "Spray", "Storm", "Wave", "Whale", "Windward",
    "Cove", "Jetty", "Lantern", "Shoal", "Spindrift", "Surf", "Port", "Brig",
  ],
  gothic: [
    "Raven", "Grim", "Black", "Ash", "Dread", "Gloom", "Bleak", "Cinder",
    "Crow", "Dusk", "Ember", "Fang", "Hex", "Mourn", "Murk", "Night",
    "Obsidian", "Pale", "Shade", "Sorrow", "Thistle", "Vesper", "Wither", "Blight",
    "Hollow", "Omen", "Barrow", "Crag", "Nocturne", "Shroud", "Umber", "Wraith",
  ],
  modern: [
    "Cedar", "Pine", "Oak", "River", "Summit", "Spring", "Clear", "Pleasant",
    "Green", "Fair", "Lake", "Grand", "High", "Valley", "Union", "Liberty",
    "Forest", "Silver", "Maple", "Willow", "Prairie", "Ridge", "Park", "Meadow",
    "Canyon", "Sierra", "Harbor", "Vista", "Crest", "Brook", "Stone", "Walnut",
  ],
};

const SUFFIXES: Record<TownStyleId, readonly string[]> = {
  fantasy: ["haven", "brook", "watch", "ford", "vale", "crest", "wick", "glen", "hold", "spire", "gate", "rest", "mere", "fall", "reach", "hollow"],
  medieval: ["ton", "bury", "ford", "ham", "worth", "bridge", "stead", "wick", "field", "minster", "chester", "ley", "gate", "well", "by", "combe"],
  cozy: ["brook", "wood", "field", "glen", "hollow", "creek", "meadow", "vale", "ridge", "grove", "corner", "hill", "berry", "wick", "pond", "lane"],
  coastal: ["port", "bay", "haven", "cove", "harbor", "point", "mouth", "water", "cliff", "shore", "reach", "sound", "pier", "beach", "quay", "bluff"],
  gothic: ["moor", "hollow", "fen", "barrow", "mire", "grave", "crag", "hallow", "wold", "rook", "hold", "spire", "veil", "crypt", "marsh", "bluff"],
  modern: [" Creek", " Ridge", " Valley", " Falls", " Springs", " View", " Park", " Grove", " Hills", " Lake", " Crossing", " Station", " Heights", " Bluff", " Harbor", " Meadows"],
};

const HOOKS: Record<TownStyleId, readonly string[]> = {
  fantasy: [
    "Crossroads market town famed for lantern-lit night bazaars",
    "River-trade town built beneath an ancient elven stone bridge",
    "Hillside settlement guarding a dormant ley-line obelisk",
    "Clockwork guild town where every tower chimes on the quarter hour",
    "Waystation for sky-ship merchants trading spice and star-glass",
    "Walled border town known for its silver-smiths and mapmakers",
  ],
  medieval: [
    "Chartered market town with a cobbled square and weekly wool fair",
    "Stone-bridge town collecting tolls on the king's northern road",
    "Abbey town famous for illuminated manuscripts and cider cellars",
    "Fortified shire town perched beside a ruined Norman keep",
    "River-mill town where tanners and brewers run the town council",
    "Crossroads coaching town with three rival inns on the high street",
  ],
  cozy: [
    "Autumn-festival town famous for spiced cider and patchwork quilts",
    "Sleepy valley town with a bookshop on every corner and zero traffic",
    "Orchard town where neighbors trade homemade jam over white fences",
    "Hillside retreat known for its steam train, bakery, and Sunday market",
    "Lakeside town wrapped in wildflowers and wooden footbridges",
    "Storybook town with a lighthouse café and a resident stray-cat mayor",
  ],
  coastal: [
    "Fog-wrapped harbor town built around a century-old red lighthouse",
    "Salt-air fishing port with painted boathouses and a wooden boardwalk",
    "Cliffside cove town famous for sea-glass hunting and chowder shacks",
    "Tidal-island town reachable only when the stone causeway dries",
    "Old whaling port turned sailing hub with crooked cobbled lanes",
    "Windward bay town where lobster traps stack higher than the roofs",
  ],
  gothic: [
    "Mist-shrouded moor town whose iron bell tower rings without a ringer",
    "Wrought-iron hilltop town encircled by twisted yew trees and old crypts",
    "Gaslit canal town where no one opens their shutters after midnight",
    "Slate-roofed valley town built over flooded silver catacombs",
    "Raven-haunted border town with a crumbling clocktower frozen at 11:59",
    "Black-stone parish known for candlelit vigils and unmarked milestones",
  ],
  modern: [
    "Friendly highway-exit town with a neon diner and Friday night football",
    "Former rail-depot town revitalized with indie coffee roasters and murals",
    "Scenic river-bend community popular with weekend kayakers and hikers",
    "Quiet suburban crossroads anchored by a historic brick courthouse square",
    "Pine-lined mountain-gateway town with a classic drive-in theater",
    "Growing tech-commuter town that still hosts an annual county pie contest",
  ],
};

const TOWN_TIERS = [
  { label: "Small Town", minPop: 1200, maxPop: 4800 },
  { label: "Market Town", minPop: 3500, maxPop: 11500 },
  { label: "Crossroads Town", minPop: 2400, maxPop: 8900 },
  { label: "Shire Town", minPop: 5000, maxPop: 16500 },
] as const;

export interface TownNameItem {
  id: string;
  name: string;
  styleId: TownStyleId;
  styleLabel: string;
  meta: string;
  hook: string;
}

function mulberry32(seed: number): () => number {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

export function joinTownName(root: string, suffix: string): string {
  if (suffix.startsWith(" ") || suffix.startsWith("-")) return `${root}${suffix}`;
  const last = root.slice(-1).toLowerCase();
  const first = suffix[0].toLowerCase();
  if (last === first && "aeiou".includes(last)) return root + suffix.slice(1);
  return root + suffix;
}

export function townPoolSize(styles: TownStyleId[]): number {
  const active = styles.length > 0 ? styles : TOWN_STYLES.map((s) => s.id);
  return active.reduce((sum, id) => sum + ROOTS[id].length * SUFFIXES[id].length, 0);
}

export function generateTownNames(
  styles: TownStyleId[],
  count: number,
  seed: number,
  excludeNames: ReadonlySet<string> = new Set(),
): TownNameItem[] {
  const active = styles.length > 0 ? styles : TOWN_STYLES.map((s) => s.id);
  const rng = mulberry32(seed);
  const results: TownNameItem[] = [];
  const seen = new Set<string>(excludeNames);
  const safeCount = Math.max(1, Math.min(20, count));

  let attempts = 0;
  const maxAttempts = safeCount * 40;
  while (results.length < safeCount && attempts < maxAttempts) {
    attempts++;
    const styleId = active[Math.floor(rng() * active.length)];
    const roots = ROOTS[styleId];
    const suffixes = SUFFIXES[styleId];
    const root = roots[Math.floor(rng() * roots.length)];
    const suffix = suffixes[Math.floor(rng() * suffixes.length)];
    const name = joinTownName(root, suffix);
    if (seen.has(name)) continue;
    seen.add(name);

    const styleMeta = TOWN_STYLES.find((s) => s.id === styleId)!;
    const tier = TOWN_TIERS[Math.floor(rng() * TOWN_TIERS.length)];
    const pop = Math.round((tier.minPop + rng() * (tier.maxPop - tier.minPop)) / 50) * 50;
    const hooks = HOOKS[styleId];
    const hook = hooks[Math.floor(rng() * hooks.length)];

    results.push({
      id: `${styleId}-${name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
      name,
      styleId,
      styleLabel: styleMeta.label,
      meta: `${tier.label} · pop. ${pop.toLocaleString("en-US")}`,
      hook,
    });
  }

  return results;
}
