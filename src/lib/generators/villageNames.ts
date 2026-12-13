export type VillageStyleId = "cozy" | "fantasy" | "medieval" | "coastal" | "mountain" | "gothic";

export interface VillageStyleMeta {
  id: VillageStyleId;
  label: string;
  short: string;
  emoji: string;
}

export const VILLAGE_STYLES: readonly VillageStyleMeta[] = [
  { id: "cozy", label: "🌾 Cozy & Rustic", short: "Cozy", emoji: "🌾" },
  { id: "fantasy", label: "🧝 Fantasy", short: "Fantasy", emoji: "🧝" },
  { id: "medieval", label: "🏡 Medieval", short: "Medieval", emoji: "🏡" },
  { id: "coastal", label: "🐟 Coastal", short: "Coastal", emoji: "🐟" },
  { id: "mountain", label: "⛰️ Alpine", short: "Alpine", emoji: "⛰️" },
  { id: "gothic", label: "🌫️ Haunted", short: "Haunted", emoji: "🌫️" },
];

const ROOTS: Record<VillageStyleId, readonly string[]> = {
  cozy: [
    "Bramble", "Meadow", "Fern", "Barley", "Clover", "Hazel", "Moss", "Acorn",
    "Willow", "Apple", "Honey", "Wren", "Poppy", "Thistle", "Cider", "Butter",
    "Daisy", "Pebble", "Robin", "Oat", "Berry", "Hedge", "Birch", "Nettle",
    "Primrose", "Sorrel", "Linden", "Chamomile", "Dandelion", "Sweet",
  ],
  fantasy: [
    "Moon", "Star", "Dew", "Elder", "Sylvan", "Fae", "Glimmer", "Silver",
    "Loom", "Petal", "Wisp", "Amber", "Briar", "Dream", "Lark", "Mist",
    "Dawn", "Sun", "Aether", "Emerald", "Song", "Rune", "Leaf", "Thorn",
    "Shade", "Whisper", "Willow", "Crystal", "Grove", "Vale",
  ],
  medieval: [
    "Little", "Thatch", "Mill", "Sheep", "Ash", "Alder", "Bram", "Croft",
    "Dun", "Elm", "Fen", "Green", "Hay", "Oak", "Plough", "Red",
    "Stone", "Sutton", "West", "Whit", "Wood", "Yew", "Cobb", "Malt",
    "Barrow", "Tallow", "Wain", "Hurst", "Marsh", "Rye",
  ],
  coastal: [
    "Shell", "Kelp", "Pebble", "Herring", "Gull", "Tide", "Salt", "Drift",
    "Seal", "Oyster", "Barnacle", "Cove", "Sand", "Brine", "Foam", "Net",
    "Reed", "Sedge", "Tern", "Whelk", "Clam", "Shoal", "Creek", "Mussel",
    "Silt", "Spray", "Wick", "Marsh", "Jetty", "Plover",
  ],
  mountain: [
    "Pine", "Frost", "Stone", "Goat", "Snow", "Crag", "High", "Spruce",
    "Timber", "Wolf", "Eagle", "Cold", "Granite", "Larch", "Peak", "Slate",
    "Ridge", "Boulder", "Cairn", "Flint", "Heather", "Mist", "Stag", "Cloud",
    "Kestrel", "Tarn", "Scree", "Glacier", "Cedar", "Marmot",
  ],
  gothic: [
    "Fog", "Crow", "Pale", "Thistle", "Ash", "Hollow", "Bleak", "Murk",
    "Grim", "Blight", "Dusk", "Grave", "Mire", "Wither", "Shade", "Sorrow",
    "Bramble", "Cinder", "Dread", "Fen", "Gloom", "Hex", "Moss", "Night",
    "Omen", "Peat", "Raven", "Ruin", "Shroud", "Wraith",
  ],
};

const SUFFIXES: Record<VillageStyleId, readonly string[]> = {
  cozy: ["wick", "green", "hollow", "croft", "brook", "dell", "mead", "nook", "lea", "fold", "hurst", "well", "shaw", "cot", "vale", "glade"],
  fantasy: ["glade", "whisper", "bloom", "haven", "mere", "dell", "wood", "vale", "brook", "grove", "rest", "leaf", "fall", "watch", "spring", "hollow"],
  medieval: ["ford", "by", "thorpe", "stead", "ham", "ton", "wick", "worth", "cott", "ley", "well", "bridge", "field", "marsh", "hurst", "gate"],
  coastal: ["cove", "wick", "strand", "bay", "ness", "mouth", "pool", "haven", "reach", "shore", "nook", "hook", "bar", "point", "ford", "quay"],
  mountain: ["crag", "glen", "pass", "fell", "tarn", "ridge", "dale", "hollow", "peak", "ledge", "hearth", "brook", "watch", "cairn", "fold", "slope"],
  gothic: ["mire", "croft", "wick", "grave", "fen", "moor", "barrow", "hollow", "wold", "marsh", "hallow", "wood", "pit", "shroud", "cairn", "dell"],
};

const LANDMARKS: Record<VillageStyleId, readonly string[]> = {
  cozy: [
    "Thatched bakery famous for warm honey-oat loaves at dawn",
    "Old waterwheel mill beside a wooden bridge covered in ivy",
    "Village green with a painted maypole and three gossiping geese",
    "Stone well where locals toss copper coins before the harvest",
    "Red-roofed apiary producing wildflower honey for the whole valley",
    "Tiny post office that doubles as a tea room on rainy afternoons",
  ],
  fantasy: [
    "Hollow silver-bark tree housing the village's glowing shrine",
    "Mossy stepping-stone ford guarded by friendly river sprites",
    "Lantern-lit herb garden tended by a retired hedge-wizard",
    "Ring of standing stones that hums softly during the full moon",
    "Creekside apothecary trading starlight dew and dried moonpetal",
    "Floating willow cottages tethered above a clear sapphire pond",
  ],
  medieval: [
    "Whitewashed parish chapel with a crooked timber bell-cote",
    "Blacksmith forge whose anvil rings out across the wheat fields",
    "Common pasture ringed by dry-stone walls and grazed by wool sheep",
    "Half-timbered alehouse serving dark barley brew since the last king",
    "Wooden stocks beside the crossroad signpost—mostly used for sitting",
    "Tithe barn packed high with sheaves before the autumn frost",
  ],
  coastal: [
    "Weathered wooden jetty lined with tarred skiffs and drying nets",
    "Salt-crusted smokehouse turning fresh herring golden over oak chips",
    "Whitewashed lookout cottage perched above a rocky seal cove",
    "Tidal rock-pool harbor where children hunt crabs at low water",
    "Driftwood tavern decorated with glass floats and brass compasses",
    "Narrow stone slipway cut straight into the chalk cliff",
  ],
  mountain: [
    "Timber-shingled lodge with blue shutters and stacked firewood",
    "Stone-arch footbridge spanning an icy snowmelt cascade",
    "High pasture bell-tower that warns shepherds of incoming blizzards",
    "Steep slate-roofed dairy famous for aged alpine wheel cheese",
    "Cairn-marked trailhead leading to the frozen summit pass",
    "Hot-spring bathhouse steaming beneath tall spruce trees",
  ],
  gothic: [
    "Sunken stone well said to echo voices from a century ago",
    "Leaning iron-fenced churchyard swallowed by knee-high mist",
    "Boarded-up windmill whose sails still turn on windless nights",
    "Twisted hangman's oak at the edge of the peat bog",
    "Lantern-post crossroads where travelers never linger past dusk",
    "Cracked stone bridge spanning a slow, black-water creek",
  ],
};

export interface VillageNameItem {
  id: string;
  name: string;
  styleId: VillageStyleId;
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

export function joinVillageName(root: string, suffix: string): string {
  const last = root.slice(-1).toLowerCase();
  const first = suffix[0].toLowerCase();
  if (last === first && "aeiou".includes(last)) return root + suffix.slice(1);
  return root + suffix;
}

export function villagePoolSize(styles: VillageStyleId[]): number {
  const active = styles.length > 0 ? styles : VILLAGE_STYLES.map((s) => s.id);
  return active.reduce((sum, id) => sum + ROOTS[id].length * SUFFIXES[id].length, 0);
}

export function generateVillageNames(
  styles: VillageStyleId[],
  count: number,
  seed: number,
  excludeNames: ReadonlySet<string> = new Set(),
): VillageNameItem[] {
  const active = styles.length > 0 ? styles : VILLAGE_STYLES.map((s) => s.id);
  const rng = mulberry32(seed);
  const results: VillageNameItem[] = [];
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
    const name = joinVillageName(root, suffix);
    if (seen.has(name)) continue;
    seen.add(name);

    const styleMeta = VILLAGE_STYLES.find((s) => s.id === styleId)!;
    const pop = Math.round((45 + rng() * 605) / 5) * 5;
    const hamletLabel = pop < 160 ? "Hamlet" : pop < 380 ? "Village" : "Parish Village";
    const landmarks = LANDMARKS[styleId];
    const hook = landmarks[Math.floor(rng() * landmarks.length)];

    results.push({
      id: `${styleId}-${name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
      name,
      styleId,
      styleLabel: styleMeta.label,
      meta: `${hamletLabel} · pop. ${pop}`,
      hook,
    });
  }

  return results;
}
