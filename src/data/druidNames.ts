export type DruidTradition = "D&D 5e" | "WoW" | "Celtic" | "Nature" | "Primal";
export type DruidRace = "Elf" | "Human" | "Tauren" | "Firbolg" | "Worgen" | "Halfling";
export type DruidElement = "Forest" | "Moon" | "Storm" | "Wildfire" | "Earth" | "Tide";
export type DruidGender = "Feminine" | "Masculine" | "Neutral";

export interface DruidNameResult {
  id: string;
  name: string;
  title: string;
  fullName: string;
  tradition: DruidTradition;
  race: DruidRace;
  element: DruidElement;
  gender: DruidGender;
  circle: string;
  totem: string;
  meaning: string;
}

export const DRUID_TRADITIONS: readonly DruidTradition[] = [
  "D&D 5e",
  "WoW",
  "Celtic",
  "Nature",
  "Primal",
];

export const DRUID_RACES: readonly DruidRace[] = [
  "Elf",
  "Human",
  "Tauren",
  "Firbolg",
  "Worgen",
  "Halfling",
];

export const DRUID_ELEMENTS: readonly DruidElement[] = [
  "Forest",
  "Moon",
  "Storm",
  "Wildfire",
  "Earth",
  "Tide",
];

export const DRUID_GENDERS: readonly DruidGender[] = [
  "Feminine",
  "Masculine",
  "Neutral",
];

const FIRST_NAMES: Record<DruidRace, Record<DruidGender, readonly string[]>> = {
  Elf: {
    Feminine: [
      "Sylvara", "Aelindra", "Lyralei", "Thalassa", "Elowen", "Vaelis",
      "Miriel", "Naerys", "Faelina", "Seraphine", "Caelia", "Yavanna",
    ],
    Masculine: [
      "Thalor", "Faelar", "Caelum", "Aelar", "Galen", "Orin",
      "Sylvanus", "Lorien", "Valen", "Eryndor", "Kaelen", "Rhydian",
    ],
    Neutral: [
      "Aelir", "Sylven", "Lirien", "Vaelen", "Orenth", "Caelis",
      "Taelor", "Faelin", "Nymir", "Shaelis", "Erynn", "Sorel",
    ],
  },
  Human: {
    Feminine: [
      "Brynna", "Rowena", "Maeve", "Gwendolyn", "Rhiannon", "Aisling",
      "Brigid", "Isolde", "Maren", "Freya", "Tamsin", "Sorcha",
    ],
    Masculine: [
      "Cernunnos", "Cormac", "Garrick", "Alaric", "Bramwell", "Torin",
      "Gavin", "Ewan", "Oisin", "Ronan", "Alden", "Taliesin",
    ],
    Neutral: [
      "Rowan", "Briar", "Linden", "Sage", "Arden", "Wren",
      "Morgan", "Bryn", "Fenn", "Taran", "Kestrel", "Avery",
    ],
  },
  Tauren: {
    Feminine: [
      "Tala", "Maha", "Koya", "Nawa", "Sora", "Chapa",
      "Aponi", "Yuma", "Halona", "Kimi", "Nita", "Tiva",
    ],
    Masculine: [
      "Baine", "Hamuul", "Tagar", "Korm", "Marn", "Orah",
      "Taurak", "Runok", "Chogan", "Dakon", "Gorn", "Koda",
    ],
    Neutral: [
      "Kani", "Talaan", "Mako", "Soka", "Rani", "Nokah",
      "Haku", "Yona", "Tawi", "Paka", "Oka", "Suni",
    ],
  },
  Firbolg: {
    Feminine: [
      "Mossia", "Fernis", "Bramblina", "Willowyn", "Clovera", "Oakhild",
      "Thistla", "Sorrelia", "Myrra", "Berrin", "Dahlia", "Lichena",
    ],
    Masculine: [
      "Bramble", "Alder", "Oakhart", "Thorne", "Cairn", "Cedric",
      "Barrow", "Tangle", "Fenwick", "Hickory", "Grove", "Loam",
    ],
    Neutral: [
      "Moss", "Fern", "Clover", "Sorrel", "Lichen", "Acorn",
      "Bramble", "Bough", "Thistle", "Reed", "Spore", "Pebble",
    ],
  },
  Worgen: {
    Feminine: [
      "Vespera", "Lupa", "Gwendra", "Selene", "Morwen", "Fenna",
      "Astrid", "Corvina", "Lyca", "Bracken", "Sabine", "Willa",
    ],
    Masculine: [
      "Fenrir", "Greymane", "Ulric", "Wulfgar", "Bram", "Darius",
      "Hound", "Kieran", "Lycan", "Vance", "Gideon", "Rolf",
    ],
    Neutral: [
      "Ashfang", "Dusk", "Vesper", "Bracken", "Shade", "Hollow",
      "Riven", "Feralis", "Sable", "Cinder", "Gale", "Briar",
    ],
  },
  Halfling: {
    Feminine: [
      "Pippa", "Marigold", "Posy", "Brambleberry", "Clover", "Tansy",
      "Poppy", "Rosie", "Daisy", "Hazel", "Winnie", "Mina",
    ],
    Masculine: [
      "Milo", "Pippin", "Bram", "Finley", "Jasper", "Toby",
      "Samwise", "Merric", "Barnaby", "Cade", "Otis", "Perrin",
    ],
    Neutral: [
      "Pip", "Clover", "Tansy", "Bramble", "Acorn", "Sprout",
      "Cricket", "Robin", "Thistle", "Pebble", "Maple", "Berry",
    ],
  },
};

const SURNAME_PREFIXES: Record<DruidElement, readonly string[]> = {
  Forest: ["Moss", "Oak", "Thorn", "Briar", "Fern", "Leaf", "Bark", "Root", "Pine", "Willow"],
  Moon: ["Moon", "Star", "Silver", "Night", "Lunar", "Twilight", "Dream", "Astral", "Gloom", "Mist"],
  Storm: ["Storm", "Thunder", "Gale", "Tempest", "Sky", "Wind", "Cloud", "Lightning", "Zephyr", "Rain"],
  Wildfire: ["Ember", "Cinder", "Ash", "Flame", "Blaze", "Sun", "Pyre", "Hearth", "Spark", "Scorch"],
  Earth: ["Stone", "Crag", "Iron", "Granite", "Clay", "Amber", "Deep", "Boulder", "Cairn", "Terra"],
  Tide: ["Tide", "Wave", "Brook", "River", "Coral", "Foam", "Mist", "Reed", "Salt", "Spring"],
};

const SURNAME_SUFFIXES: Record<DruidTradition, readonly string[]> = {
  "D&D 5e": ["whisper", "stride", "weaver", "walker", "bloom", "bough", "mantle", "heart"],
  WoW: ["claw", "totem", "mane", "fury", "rage", "runner", "song", "pelt"],
  Celtic: ["glen", "moor", "fell", "cairn", "wood", "vale", "brook", "thorn"],
  Nature: ["grove", "bloom", "leaf", "root", "crest", "shade", "meadow", "branch"],
  Primal: ["fang", "horn", "howl", "talon", "spirit", "scar", "blood", "roar"],
};

const TITLES_BY_ELEMENT: Record<DruidElement, readonly string[]> = {
  Forest: [
    "Keeper of the Emerald Bough",
    "Warden of the Ancient Canopy",
    "Speaker of the Living Root",
    "Shepherd of the Wildwood",
    "Guardian of the Mossy Cairn",
    "Voice of the Deep Thicket",
  ],
  Moon: [
    "Seer of the Silver Crescent",
    "Watcher of the Starlit Glade",
    "Herald of the Lunar Tide",
    "Dreamer of the Pale Veil",
    "Archdruid of the Night Bloom",
    "Oracle of the Twin Moons",
  ],
  Storm: [
    "Caller of the High Tempest",
    "Rider of the North Gale",
    "Voice of the Rolling Thunder",
    "Harbinger of the Skyfire",
    "Tamer of the Monsoon",
    "Sentinel of the Cloudspire",
  ],
  Wildfire: [
    "Bearer of the Renewal Flame",
    "Keeper of the Ashen Seed",
    "Kindler of the Sunlit Grove",
    "Warden of the Cinder Cycle",
    "Phoenix of the Scorched Vale",
    "Tender of the Sacred Hearth",
  ],
  Earth: [
    "Pillar of the Living Stone",
    "Warden of the Deep Cavern",
    "Shaper of the Ancient Crag",
    "Keeper of the Bedrock Oath",
    "Sentinel of the Moss-Grown Peak",
    "Heart of the Mountain Root",
  ],
  Tide: [
    "Speaker of the Rising Tide",
    "Keeper of the Salt Marsh",
    "Guardian of the Whispering Brook",
    "Navigator of the Mistwater",
    "Warden of the Coral Shoal",
    "Voice of the Springwell",
  ],
};

const CIRCLES_BY_TRADITION: Record<DruidTradition, readonly string[]> = {
  "D&D 5e": [
    "Circle of the Moon",
    "Circle of the Land",
    "Circle of Stars",
    "Circle of Spores",
    "Circle of Wildfire",
    "Circle of Dreams",
    "Circle of the Shepherd",
  ],
  WoW: [
    "Cenarion Circle",
    "Dreamweavers",
    "Druids of the Claw",
    "Druids of the Talon",
    "Druids of the Wild",
    "Thornspeakers",
  ],
  Celtic: [
    "Order of the Oaken Bough",
    "Bards of the Sacred Mist",
    "Keepers of the Standing Stones",
    "Circle of the White Mistletoe",
    "Seers of the Autumn Equinox",
  ],
  Nature: [
    "Verdant Conclave",
    "Order of the Living Seed",
    "Canopy Wardens",
    "Sunleaf Enclave",
    "Whispering Root Circle",
  ],
  Primal: [
    "Pack of the First Fang",
    "Totem of the Great Bear",
    "Bloodmoon Kin",
    "Wildheart Tribe",
    "Stormhorn Conclave",
  ],
};

const TOTEMS_BY_ELEMENT: Record<DruidElement, readonly string[]> = {
  Forest: ["Silver Stag", "Dire Bear", "Emerald Owl", "Mossback Boar", "Giant Elk"],
  Moon: ["Snowy Owl", "Lunar Wolf", "Shadow Panther", "Ghost Moth", "White Fox"],
  Storm: ["Thunderhawk", "Storm Crow", "Sky Roc", "Gale Falcon", "Lightning Lynx"],
  Wildfire: ["Ember Fox", "Sun Lion", "Ash Phoenix", "Cinder Ram", "Flame Salamander"],
  Earth: ["Stone Badger", "Ancient Tortoise", "Cave Bear", "Iron Bison", "Crag Mammoth"],
  Tide: ["River Otter", "Tide Heron", "Sea Seal", "Mist Crane", "Kelp Dolphin"],
};

const ELEMENT_MEANINGS: Record<DruidElement, readonly string[]> = {
  Forest: [
    "Bound by oath to protect the oldest uncut timberland",
    "Draws healing sap and thorny wards from ancient oaks",
    "Walks unseen wherever fern and canopy meet",
  ],
  Moon: [
    "Channels lunar tides to shift seamlessly between wild forms",
    "Reads omens in starlight reflected across forest pools",
    "Guards the veil between waking groves and the Feywild",
  ],
  Storm: [
    "Summons cleansing rain and gale winds to break droughts",
    "Listens to distant thunder for warnings of encroaching foes",
    "Commands lightning-charged gusts from high mountain ridges",
  ],
  Wildfire: [
    "Guides controlled embers so fresh saplings rise from ash",
    "Wields solar warmth to purge blight from corrupted soil",
    "Honors the endless cycle of autumn decay and spring rebirth",
  ],
  Earth: [
    "Stands immovable as granite when defending sacred cairns",
    "Feels footsteps miles away through deep root networks",
    "Shapes living rock and mineral springs into sanctuary",
  ],
  Tide: [
    "Follows river currents from mountain snowmelt to coastal delta",
    "Weaves mist and surging swells to shield coastal shrines",
    "Speaks with migrating salmon, otters, and reef spirits",
  ],
};

export interface DruidFilter {
  tradition: DruidTradition | "all";
  race: DruidRace | "all";
  element: DruidElement | "all";
  gender: DruidGender | "all";
  includeTitle: boolean;
}

export function getDruidComboCount(): number {
  let firstTotal = 0;
  for (const r of DRUID_RACES) {
    for (const g of DRUID_GENDERS) {
      firstTotal += FIRST_NAMES[r][g].length;
    }
  }
  const avgPrefix = 10;
  const avgSuffix = 8;
  return firstTotal * avgPrefix * avgSuffix;
}

function pick<T>(arr: readonly T[], rng: () => number): T {
  return arr[Math.floor(rng() * arr.length)];
}

export function generateDruidBatch(
  filter: DruidFilter,
  count: number,
  usedKeys: readonly string[],
  noRepeat: boolean,
  rng: () => number = Math.random,
): { drawn: DruidNameResult[]; nextUsed: string[] } {
  const usedSet = new Set(noRepeat ? usedKeys : []);
  const drawn: DruidNameResult[] = [];
  let attempts = 0;
  const maxAttempts = count * 25;

  while (drawn.length < count && attempts < maxAttempts) {
    attempts++;
    const tradition = filter.tradition === "all" ? pick(DRUID_TRADITIONS, rng) : filter.tradition;
    const race = filter.race === "all" ? pick(DRUID_RACES, rng) : filter.race;
    const element = filter.element === "all" ? pick(DRUID_ELEMENTS, rng) : filter.element;
    const gender = filter.gender === "all" ? pick(DRUID_GENDERS, rng) : filter.gender;

    const first = pick(FIRST_NAMES[race][gender], rng);
    const prefix = pick(SURNAME_PREFIXES[element], rng);
    const suffix = pick(SURNAME_SUFFIXES[tradition], rng);
    const surname = `${prefix}${suffix}`;
    const name = `${first} ${surname}`;

    if (usedSet.has(name.toLowerCase())) continue;
    usedSet.add(name.toLowerCase());

    const title = pick(TITLES_BY_ELEMENT[element], rng);
    const fullName = filter.includeTitle ? `${name}, ${title}` : name;
    const circle = pick(CIRCLES_BY_TRADITION[tradition], rng);
    const totem = pick(TOTEMS_BY_ELEMENT[element], rng);
    const meaning = pick(ELEMENT_MEANINGS[element], rng);

    drawn.push({
      id: `dr-${name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${drawn.length}`,
      name,
      title,
      fullName,
      tradition,
      race,
      element,
      gender,
      circle,
      totem,
      meaning,
    });
  }

  return {
    drawn,
    nextUsed: [...usedSet],
  };
}

export const INITIAL_DRUID_NAMES: readonly DruidNameResult[] = [
  {
    id: "dr-init-1",
    name: "Thalor Mosswhisper",
    title: "Keeper of the Emerald Bough",
    fullName: "Thalor Mosswhisper, Keeper of the Emerald Bough",
    tradition: "D&D 5e",
    race: "Elf",
    element: "Forest",
    gender: "Masculine",
    circle: "Circle of the Land",
    totem: "Silver Stag",
    meaning: "Bound by oath to protect the oldest uncut timberland",
  },
  {
    id: "dr-init-2",
    name: "Brynna Moonweaver",
    title: "Seer of the Silver Crescent",
    fullName: "Brynna Moonweaver, Seer of the Silver Crescent",
    tradition: "Celtic",
    race: "Human",
    element: "Moon",
    gender: "Feminine",
    circle: "Circle of the White Mistletoe",
    totem: "Snowy Owl",
    meaning: "Channels lunar tides to shift seamlessly between wild forms",
  },
  {
    id: "dr-init-3",
    name: "Hamuul Stormtotem",
    title: "Caller of the High Tempest",
    fullName: "Hamuul Stormtotem, Caller of the High Tempest",
    tradition: "WoW",
    race: "Tauren",
    element: "Storm",
    gender: "Masculine",
    circle: "Cenarion Circle",
    totem: "Thunderhawk",
    meaning: "Summons cleansing rain and gale winds to break droughts",
  },
  {
    id: "dr-init-4",
    name: "Rowan Emberbloom",
    title: "Bearer of the Renewal Flame",
    fullName: "Rowan Emberbloom, Bearer of the Renewal Flame",
    tradition: "Nature",
    race: "Firbolg",
    element: "Wildfire",
    gender: "Neutral",
    circle: "Verdant Conclave",
    totem: "Ember Fox",
    meaning: "Guides controlled embers so fresh saplings rise from ash",
  },
  {
    id: "dr-init-5",
    name: "Vespera Stonefang",
    title: "Pillar of the Living Stone",
    fullName: "Vespera Stonefang, Pillar of the Living Stone",
    tradition: "Primal",
    race: "Worgen",
    element: "Earth",
    gender: "Feminine",
    circle: "Pack of the First Fang",
    totem: "Cave Bear",
    meaning: "Stands immovable as granite when defending sacred cairns",
  },
  {
    id: "dr-init-6",
    name: "Pippa Tidebrook",
    title: "Speaker of the Rising Tide",
    fullName: "Pippa Tidebrook, Speaker of the Rising Tide",
    tradition: "D&D 5e",
    race: "Halfling",
    element: "Tide",
    gender: "Feminine",
    circle: "Circle of Dreams",
    totem: "River Otter",
    meaning: "Follows river currents from mountain snowmelt to coastal delta",
  },
];

export function formatDruidCopyText(
  entries: readonly DruidNameResult[],
  includeTitle: boolean,
): string {
  return entries
    .map((e) => {
      const label = includeTitle ? `${e.name}, ${e.title}` : e.name;
      return `${label} (${e.race} · ${e.tradition} · ${e.circle} · Totem: ${e.totem})`;
    })
    .join("\n");
}
