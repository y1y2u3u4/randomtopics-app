export type WorldStyle =
  | "High Fantasy"
  | "Dark Fantasy"
  | "Mythic"
  | "Celestial"
  | "Norse"
  | "Arcane";

export type WorldRegion =
  | "World"
  | "Continent"
  | "Kingdom"
  | "Empire"
  | "Archipelago"
  | "Realm";

export type WorldSyllables = "Short (2)" | "Medium (3)" | "Epic (4+)";

export interface FantasyWorldNameResult {
  id: string;
  name: string;
  epithet: string;
  fullName: string;
  style: WorldStyle;
  region: WorldRegion;
  syllables: WorldSyllables;
  climate: string;
  loreHook: string;
}

export interface FantasyWorldFilters {
  style: WorldStyle | "all";
  region: WorldRegion | "all";
  syllables: WorldSyllables | "all";
  includeTitle: boolean;
}

export const WORLD_STYLES: readonly WorldStyle[] = [
  "High Fantasy",
  "Dark Fantasy",
  "Mythic",
  "Celestial",
  "Norse",
  "Arcane",
];

export const WORLD_REGIONS: readonly WorldRegion[] = [
  "World",
  "Continent",
  "Kingdom",
  "Empire",
  "Archipelago",
  "Realm",
];

export const WORLD_SYLLABLES: readonly WorldSyllables[] = [
  "Short (2)",
  "Medium (3)",
  "Epic (4+)",
];

// Each root has 1 syllable; middles have 1 syllable; endings have 1 or 2 syllables.
// Short (2) = root (1) + shortEnd (1)
// Medium (3) = root (1) + mid (1) + shortEnd (1)  OR  root (1) + longEnd (2)
// Epic (4+) = root (1) + mid (1) + longEnd (2)
const STYLE_ROOTS: Record<WorldStyle, readonly string[]> = {
  "High Fantasy": [
    "Ael", "Val", "Eld", "Syl", "Cal", "Lor", "Thal", "Gald", "Mir", "Fael", "Ser", "Bel",
  ],
  "Dark Fantasy": [
    "Mor", "Drak", "Vex", "Krag", "Blight", "Nox", "Grim", "Dread", "Scour", "Ash", "Mour", "Vorn",
  ],
  Mythic: [
    "Olym", "Thyr", "Kyr", "Aeg", "Pel", "Orph", "Tyr", "Sol", "Cyp", "Del", "Ily", "Zeph",
  ],
  Celestial: [
    "Ast", "Lum", "Cel", "Aur", "Vesp", "Ser", "Eos", "Nov", "Sol", "Lyr", "Cael", "Hal",
  ],
  Norse: [
    "Skal", "Fjord", "Valk", "Hrim", "Jot", "Sval", "Bjor", "Kald", "Ragn", "Ulf", "Thor", "Nifl",
  ],
  Arcane: [
    "Zyr", "Qel", "Vael", "Xan", "Aeth", "Nyr", "Orv", "Thaum", "Kael", "Ryn", "Vyr", "Oph",
  ],
};

const STYLE_MIDS: Record<WorldStyle, readonly string[]> = {
  "High Fantasy": ["en", "or", "al", "in", "ar", "el", "is", "an"],
  "Dark Fantasy": ["ul", "ak", "or", "az", "un", "ek", "oth", "ar"],
  Mythic: ["an", "er", "os", "il", "at", "on", "yr", "es"],
  Celestial: ["ar", "el", "is", "or", "en", "ul", "ai", "on"],
  Norse: ["ur", "an", "ok", "en", "ar", "is", "al", "od"],
  Arcane: ["ix", "ae", "or", "en", "ul", "yr", "as", "el"],
};

const SHORT_ENDS: Record<WorldStyle, readonly string[]> = {
  "High Fantasy": ["dor", "gard", "vale", "mere", "crest", "wyn", "holm", "fell"],
  "Dark Fantasy": ["mourn", "scar", "blight", "maw", "mire", "fang", "dread", "tomb"],
  Mythic: ["os", "is", "on", "a", "us", "ar", "es", "or"],
  Celestial: ["is", "ael", "ion", "or", "yn", "ar", "eth", "um"],
  Norse: ["heim", "gard", "mark", "fell", "vik", "hold", "strand", "dal"],
  Arcane: ["yx", "eth", "on", "ar", "is", "um", "or", "al"],
};

const LONG_ENDS: Record<WorldStyle, readonly string[]> = {
  "High Fantasy": ["oria", "aland", "enia", "adel", "avale", "elion", "aria", "ethia"],
  "Dark Fantasy": ["agoth", "amire", "orath", "evor", "ashar", "ulor", "adread", "omorn"],
  Mythic: ["opol", "adia", "eria", "esia", "onus", "alys", "oria", "athe"],
  Celestial: ["elia", "oria", "alyn", "erion", "astis", "elion", "aura", "ethia"],
  Norse: ["agard", "aheim", "arok", "efell", "avik", "alund", "amark", "arim"],
  Arcane: ["orium", "alyx", "ethra", "avion", "azyr", "elix", "orath", "aegis"],
};

const REGION_EPITHETS: Record<WorldRegion, readonly string[]> = {
  World: [
    "World of the Shattered Moons",
    "The Seven-Sunned Sphere",
    "World of Wandering Seas",
    "The Ever-Turning Crucible",
    "World of the Hollow Sky",
    "The Gilded Expanse",
  ],
  Continent: [
    "Continent of Endless Steppe",
    "The Sundered Heartland",
    "Continent of Iron Peaks",
    "The Ashen Frontier",
    "Continent of Glass Rivers",
    "The Sun-Crowned Reach",
  ],
  Kingdom: [
    "Kingdom of the Silver Stag",
    "The Emerald Crownlands",
    "Kingdom of Whispering Pines",
    "The Dawnbreaker Throne",
    "Kingdom of Salt & Amber",
    "The Oathbound Marches",
  ],
  Empire: [
    "The Undying Sovereign Empire",
    "Empire of the Obsidian Sun",
    "The Thousand-Banner Dominion",
    "Empire of Bronze & Starlight",
    "The Ironclad Hegemony",
    "Empire of the Nine Spires",
  ],
  Archipelago: [
    "Isles of the Singing Tide",
    "The Storm-Wreathed Atolls",
    "Archipelago of Coral Spires",
    "The Mist-Bound Keys",
    "Isles of Sunken Lanterns",
    "The Driftwood Crown",
  ],
  Realm: [
    "Realm of Perpetual Twilight",
    "The Astral Threshold",
    "Realm of Woven Mirrors",
    "The Frost-Crowned Verge",
    "Realm of Living Stone",
    "The Echoing Veil",
  ],
};

const STYLE_CLIMATES: Record<WorldStyle, readonly string[]> = {
  "High Fantasy": [
    "Temperate highland valleys & mist-wreathed forests",
    "Sunlit emerald plains & glacial river deltas",
    "Golden autumn foothills & sapphire coastlines",
  ],
  "Dark Fantasy": [
    "Perpetual ash-fall over basalt wastes & dead marshes",
    "Storm-lashed obsidian cliffs & sunless thornwoods",
    "Bitter iron-gray moors shrouded in low fog",
  ],
  Mythic: [
    "Sun-drenched marble coasts & olive-clad mountain ridges",
    "Volcanic archipelagos & wine-dark inland seas",
    "Cedar-scented plateaus beneath towering storm peaks",
  ],
  Celestial: [
    "Floating alabaster plateaus bathed in aurora light",
    "Starlight-drenched crystal steppes & silver clouds",
    "Luminous twilight valleys where two moons never set",
  ],
  Norse: [
    "Subarctic pine fjords & wind-carved glacier ridges",
    "Frozen tundra broken by steaming geothermal springs",
    "Snow-draped granite peaks overlooking icy straits",
  ],
  Arcane: [
    "Ley-line canyons humming with crystalline storms",
    "Bioluminescent spore forests & gravity-warped mesas",
    "Glass-sand deserts beneath shimmering mana auroras",
  ],
};

const REGION_LORE_HOOKS: Record<WorldRegion, readonly string[]> = {
  World: [
    "Every century, the twin moons align and unlock sunken monoliths across all oceans.",
    "Cartographers swear the outer rim shifts whenever a major dynasty falls.",
    "Ancient sky-bridges once linked the hemispheres before the Great Silence.",
  ],
  Continent: [
    "A single transcontinental salt road dictates the fate of six rival merchant leagues.",
    "Wild magic pools in the central basin, warping compasses within fifty leagues.",
    "Three ancient mountain chains divide the landmass into fiercely guarded climate zones.",
  ],
  Kingdom: [
    "Succession is decided not by bloodline, but by an ordeal in the Whispering Vaults.",
    "Its border fortresses are built atop the petrified ribs of an ancient leviathan.",
    "Bell-towers across every shire ring in coded chimes whenever a storm fleet approaches.",
  ],
  Empire: [
    "Imperial road-stones glow faintly at dusk, guiding legions across conquered provinces.",
    "Every vassal state must send one master artisan each decade to the capital citadel.",
    "Its gilded bureaucracy runs on magically sealed wax edicts that burn if forged.",
  ],
  Archipelago: [
    "Tide-charts are guarded like state secrets because half the islands vanish at high water.",
    "Bioluminescent reefs light the shipping lanes for fearless night-pilots.",
    "Rival island-lords settle disputes by racing wind-skiffs through the whirlpool straits.",
  ],
  Realm: [
    "Time moves slower near the inner sanctuary, aging visitors by hours instead of years.",
    "Mortals can only enter when standing between two lanterns during an eclipse.",
    "Every spoken oath takes physical shape as a silver thread woven into the sky.",
  ],
};

function pick<T>(arr: readonly T[], rng: () => number): T {
  return arr[Math.floor(rng() * arr.length) % arr.length];
}

function buildName(
  style: WorldStyle,
  syllables: WorldSyllables,
  rng: () => number,
): string {
  const root = pick(STYLE_ROOTS[style], rng);
  if (syllables === "Short (2)") {
    const end = pick(SHORT_ENDS[style], rng);
    return `${root}${end}`;
  }
  if (syllables === "Medium (3)") {
    if (rng() < 0.5) {
      return `${root}${pick(STYLE_MIDS[style], rng)}${pick(SHORT_ENDS[style], rng)}`;
    }
    return `${root}${pick(LONG_ENDS[style], rng)}`;
  }
  return `${root}${pick(STYLE_MIDS[style], rng)}${pick(LONG_ENDS[style], rng)}`;
}

export function getFantasyWorldComboCount(): number {
  let total = 0;
  for (const style of WORLD_STYLES) {
    const roots = STYLE_ROOTS[style].length;
    const mids = STYLE_MIDS[style].length;
    const shorts = SHORT_ENDS[style].length;
    const longs = LONG_ENDS[style].length;
    // Short + Medium + Epic per style, times 6 regions
    const namesPerStyle = roots * shorts + roots * (mids * shorts + longs) + roots * mids * longs;
    total += namesPerStyle * WORLD_REGIONS.length;
  }
  return total;
}

export function generateFantasyWorldBatch(
  filters: FantasyWorldFilters,
  count: number,
  usedKeys: readonly string[] = [],
  noRepeat = true,
  rng: () => number = Math.random,
): { drawn: FantasyWorldNameResult[]; nextUsed: string[] } {
  const styles = filters.style === "all" ? WORLD_STYLES : [filters.style];
  const regions = filters.region === "all" ? WORLD_REGIONS : [filters.region];
  const syllableOptions = filters.syllables === "all" ? WORLD_SYLLABLES : [filters.syllables];

  const usedSet = new Set(noRepeat ? usedKeys : []);
  const drawn: FantasyWorldNameResult[] = [];
  let attempts = 0;
  const maxAttempts = Math.max(count * 30, 120);

  while (drawn.length < count && attempts < maxAttempts) {
    attempts += 1;
    const style = pick(styles, rng);
    const region = pick(regions, rng);
    const syllables = pick(syllableOptions, rng);
    const name = buildName(style, syllables, rng);
    const key = name.toLowerCase();

    if (usedSet.has(key)) continue;
    usedSet.add(key);

    const epithet = pick(REGION_EPITHETS[region], rng);
    const climate = pick(STYLE_CLIMATES[style], rng);
    const loreHook = pick(REGION_LORE_HOOKS[region], rng);
    const fullName = filters.includeTitle ? `${name} — ${epithet}` : name;

    drawn.push({
      id: `${key}-${region.toLowerCase()}-${drawn.length}`,
      name,
      epithet,
      fullName,
      style,
      region,
      syllables,
      climate,
      loreHook,
    });
  }

  return { drawn, nextUsed: Array.from(usedSet) };
}

export function formatFantasyWorldCopyText(
  items: readonly FantasyWorldNameResult[],
  includeTitle: boolean,
): string {
  return items
    .map((item) =>
      includeTitle
        ? `${item.name} — ${item.epithet} (${item.style} ${item.region})`
        : `${item.name} (${item.style} ${item.region})`,
    )
    .join("\n");
}

export const INITIAL_FANTASY_WORLD_NAMES: readonly FantasyWorldNameResult[] = [
  {
    id: "aelenoria-world-0",
    name: "Aelenoria",
    epithet: "World of the Shattered Moons",
    fullName: "Aelenoria — World of the Shattered Moons",
    style: "High Fantasy",
    region: "World",
    syllables: "Epic (4+)",
    climate: "Temperate highland valleys & mist-wreathed forests",
    loreHook:
      "Every century, the twin moons align and unlock sunken monoliths across all oceans.",
  },
  {
    id: "kaldheim-kingdom-1",
    name: "Kaldheim",
    epithet: "The Oathbound Marches",
    fullName: "Kaldheim — The Oathbound Marches",
    style: "Norse",
    region: "Kingdom",
    syllables: "Short (2)",
    climate: "Subarctic pine fjords & wind-carved glacier ridges",
    loreHook:
      "Its border fortresses are built atop the petrified ribs of an ancient leviathan.",
  },
  {
    id: "morskar-empire-2",
    name: "Morulscar",
    epithet: "Empire of the Obsidian Sun",
    fullName: "Morulscar — Empire of the Obsidian Sun",
    style: "Dark Fantasy",
    region: "Empire",
    syllables: "Medium (3)",
    climate: "Storm-lashed obsidian cliffs & sunless thornwoods",
    loreHook:
      "Imperial road-stones glow faintly at dusk, guiding legions across conquered provinces.",
  },
  {
    id: "aurelion-realm-3",
    name: "Aurelion",
    epithet: "The Astral Threshold",
    fullName: "Aurelion — The Astral Threshold",
    style: "Celestial",
    region: "Realm",
    syllables: "Medium (3)",
    climate: "Floating alabaster plateaus bathed in aurora light",
    loreHook:
      "Every spoken oath takes physical shape as a silver thread woven into the sky.",
  },
  {
    id: "zyrixorium-continent-4",
    name: "Zyrixorium",
    epithet: "Continent of Glass Rivers",
    fullName: "Zyrixorium — Continent of Glass Rivers",
    style: "Arcane",
    region: "Continent",
    syllables: "Epic (4+)",
    climate: "Ley-line canyons humming with crystalline storms",
    loreHook:
      "Wild magic pools in the central basin, warping compasses within fifty leagues.",
  },
  {
    id: "thyros-archipelago-5",
    name: "Thyros",
    epithet: "Isles of the Singing Tide",
    fullName: "Thyros — Isles of the Singing Tide",
    style: "Mythic",
    region: "Archipelago",
    syllables: "Short (2)",
    climate: "Volcanic archipelagos & wine-dark inland seas",
    loreHook:
      "Tide-charts are guarded like state secrets because half the islands vanish at high water.",
  },
];
