// Unofficial fan-inspired original galactic sci-fi name engine for /star-wars-name-generator.
// Generates thousands of 100% original syllable-combined sci-fi names and short original lore.
// STRICT COPYRIGHT GUARDRAIL: Never reproduces copyrighted franchise character names.

export const STAR_WARS_STYLES = [
  "Jedi-inspired",
  "Smuggler",
  "Droid",
  "Bounty Hunter",
  "Alien Species",
] as const;

export type StarWarsStyle = (typeof STAR_WARS_STYLES)[number];

export interface StarWarsNameEntry {
  id: string;
  name: string;
  style: StarWarsStyle;
  role: string;
  homeworld: string;
  backstory: string;
}

// Explicit trademark / canon character blocklist so the syllable engine NEVER
// accidentally emits a copyrighted franchise character name.
export const CANON_BLOCKLIST: readonly string[] = [
  "skywalker",
  "vader",
  "kenobi",
  "yoda",
  "solo",
  "organa",
  "palpatine",
  "sidious",
  "fett",
  "maul",
  "ahsoka",
  "tano",
  "grogu",
  "windu",
  "calrissian",
  "chewbacca",
  "tarkin",
  "grievous",
  "dooku",
  "amidala",
  "padme",
  "leia",
  "anakin",
  "luke",
  "rey",
  "kylo",
  "dameron",
  "andor",
  "jabba",
  "wookiee",
  "ewok",
  "r2-d2",
  "c-3po",
  "bb-8",
  "k-2so",
  "ig-88",
  "boba",
  "jango",
  "din djarin",
  "djarin",
  "thrawn",
  "revans",
  "revan",
  "starkiller",
  "plagueis",
  "ventress",
  "cad bane",
  "bossk",
  "greedo",
  "ackbar",
  "mothma",
  "wedge antilles",
  "antilles",
  "krennic",
  "erso",
  "chirrut",
  "sabine wren",
  "ezra bridger",
  "kanan jarrus",
  "hera syndulla",
  "cal kestis",
  "kestis",
  "qui-gon",
  "jinn",
  "snoke",
  "hux",
  "phasma",
  "jar jar",
  "binks",
];

export function isBlockedCanonName(candidate: string): boolean {
  const normalized = candidate.toLowerCase().trim();
  const tokens = normalized.split(/[\s'-]+/).filter(Boolean);
  for (const blocked of CANON_BLOCKLIST) {
    if (normalized === blocked) return true;
    if (blocked.includes(" ") && normalized.includes(blocked)) return true;
    if (!blocked.includes(" ") && tokens.includes(blocked)) return true;
  }
  return false;
}

// ── Original Syllable Tables (Zero Canon Borrowing) ──────────────────────────

const JEDI_FIRST_START = [
  "Kae", "Sor", "The", "Nir", "Ael", "Val", "Ori", "Lyr", "Cae", "Tor",
  "Ser", "Mar", "Elo", "Vey", "Zan", "Cor", "Tal", "Ren", "Ira", "Sol",
  "Dar", "Hal", "Kel", "Ryn", "Mir", "Arv", "Tey", "Nol",
];

const JEDI_FIRST_END = [
  "len", "aia", "ron", "an", "is", "en", "or", "ia", "eth", "yn",
  "al", "us", "ir", "on", "el", "ar", "in", "os", "ae", "em",
];

const JEDI_SURNAME_START = [
  "Vor", "Sol", "Val", "Kes", "Mar", "Tov", "Dor", "Al", "Cor", "Ver",
  "Sen", "Hal", "Nyr", "Bel", "Orr", "Tal", "Zel", "Kar", "Mir", "Vel",
];

const JEDI_SURNAME_END = [
  "yn", "en", "is", "t", "an", "ar", "os", "ik", "el", "or",
  "as", "un", "ek", "in", "oth", "il",
];

const SMUGGLER_FIRST = [
  "Jax", "Vex", "Dax", "Kira", "Bram", "Tessa", "Rico", "Sable", "Cade", "Nora",
  "Jett", "Mina", "Kip", "Zara", "Flint", "Lana", "Garr", "Tess", "Rook", "Vara",
  "Cole", "Nyx", "Bex", "Tarn", "Sloan", "Kellen", "Rhea", "Dash", "Marek", "Vera",
  "Corv", "Juna", "Rafe", "Lira", "Benn", "Sora",
];

const SMUGGLER_LAST_START = [
  "Cor", "Mer", "Van", "Rel", "Stry", "Hal", "Kess", "Bran", "Var", "Torn",
  "Quil", "Dorn", "Vey", "Korr", "Mar", "Sable", "Cairn", "Drav", "Fenn", "Lorn",
  "Rask", "Trell", "Voss", "Wren",
];

const SMUGGLER_LAST_END = [
  "ran", "cer", "e", "l", "ker", "ton", "ar", "on", "ek", "is",
  "en", "ox", "in", "as", "or", "an",
];

const DROID_PREFIXES = [
  "K", "M", "T", "V", "N", "X", "Z", "P", "L", "D", "F", "H",
  "RX", "BZ", "KX", "QT", "VX", "NX", "MX", "TZ", "PX", "LX", "DX", "FX",
];

const DROID_SUFFIX_LETTERS = [
  "A", "B", "C", "E", "G", "H", "J", "K", "L", "M", "N", "P", "Q", "R", "S", "T", "V", "X", "Z",
];

const HUNTER_FIRST_START = [
  "Tor", "Zar", "Voss", "Krag", "Drak", "Morn", "Rax", "Skar", "Thrak", "Valk",
  "Brax", "Korr", "Zev", "Dorn", "Grax", "Kael", "Nyx", "Orv", "Sarn", "Vex",
  "Rov", "Tark", "Crax", "Malk",
];

const HUNTER_FIRST_END = [
  "v", "ek", "on", "ar", "is", "ul", "or", "en", "ax", "ik", "an", "os",
];

const HUNTER_CLAN = [
  "Krell", "Drath", "Skarr", "Rask", "Vorn", "Thane", "Kovak", "Marrow",
  "Valkor", "Garrick", "Strix", "Vane", "Borrak", "Kessler", "Zorath", "Draxen",
  "Orlan", "Trellis", "Vexar", "Khorv", "Mordek", "Sablek", "Rovik", "Tarnok",
];

const ALIEN_START = [
  "Zha", "T'k", "Oru", "Xel", "Qor", "V'l", "N'th", "Syr", "K'v", "Azu",
  "Yel", "Ch'r", "Th'v", "Ura", "Ixi", "M'k", "Ph'l", "Z'r", "O'v", "Esh",
  "K't", "Vra", "Nol", "Sh'k",
];

const ALIEN_MID = [
  "'len", "ori", "un", "'tira", "aal", "eia", "okk", "'vash", "iru", "eth",
  "'nari", "ool", "exa", "'siri", "uma", "ari", "'kesh", "ion", "'vel", "ora",
];

const ALIEN_SECOND = [
  "Oru", "Vel", "Ka", "Zin", "Tesh", "Vaal", "Niri", "Sora", "Keth", "Mora",
  "Xil", "Raan", "Leth", "Vori", "Qel", "Daru", "Tala", "Zeth", "Osha", "Nara",
];

// ── Original Galactic Worlds, Roles & Lore Snippets ──────────────────────────

const ORIGINAL_WORLDS: Record<StarWarsStyle, string[]> = {
  "Jedi-inspired": [
    "Veridia Prime", "Aurelon IV", "Solara Spire", "Lyra Sanctum", "Caelum Haven",
    "Ochre Cloister", "Serein Reach", "Vespera Crest", "Helios Vale", "Talis Drift",
  ],
  Smuggler: [
    "Korrath Drift", "Sable Reach", "Rustport Nine", "Cinder Belt", "Vagrant Station",
    "Ochre Rim", "Driftway Six", "Tarsus Freeport", "Gilded Crater", "Marrow Docks",
  ],
  Droid: [
    "Foundry Arc-9", "Cobalt Dockyard", "Machina Ring", "Vektor Orbital", "Aegis Works",
    "Kestrel Drydock", "Coreward Yard 4", "Alloy Spire", "Calibron Hub", "Solstice Array",
  ],
  "Bounty Hunter": [
    "Obsidian Fringe", "Redline Outpost", "Grimward Station", "Cinder Expanse", "Ironwake",
    "Kestrel Wastes", "Brimstone Spire", "Ashen Corridor", "Vortex Gulch", "Dreadmoor Rim",
  ],
  "Alien Species": [
    "Nebula of Oru", "bioluminescent reefs of Thalassa-7", "cloud spires of Xeloria",
    "crystal canyons of Vaelis", "amber marshes of Qorath", "twilight moons of Syra",
    "floating mesas of Azuron", "singing dunes of K'Vara", "emerald rings of Ixia", "mist seas of Eshara",
  ],
};

const STYLE_ROLES: Record<StarWarsStyle, string[]> = {
  "Jedi-inspired": [
    "Archivist Sentinel", "Starlight Mediator", "Temple Wayfinder", "Harmonic Guardian",
    "Chronicle Keeper", "Outer-Rim Peacekeeper", "Astral Scholar", "Luminous Warden",
  ],
  Smuggler: [
    "Hyper-Lane Courier", "Blockade Runner", "Scrap-Haul Captain", "Starport Broker",
    "Deep-Drift Navigator", "Shadow Freighter Pilot", "Rim-Route Freelancer", "Cantina Cardshark",
  ],
  Droid: [
    "Astromech Navigator", "Protocol Archivist", "Hull-Repair Automaton", "Star-Chart Analyst",
    "Cargo Logistics Unit", "Signal Decryptor", "Med-Bay Assistant", "Sensor Recon Probe",
  ],
  "Bounty Hunter": [
    "Deep-Rim Tracker", "Syndicate Marshal", "Void-Walk Enforcer", "Armored Scout",
    "Guild Recovery Agent", "Signal Hunter", "Frontier Contract Specialist", "Shadow Interceptor",
  ],
  "Alien Species": [
    "Nebula Cartographer", "Void-Coral Diplomat", "Star-Tide Mystic", "Biotech Artisan",
    "Echo-Song Emissary", "Rift-Current Pilot", "Xenobotany Ranger", "Orbital Weaver",
  ],
};

const STYLE_TRAITS: Record<StarWarsStyle, string[]> = {
  "Jedi-inspired": [
    "carries a hand-carved resonant focusing staff tuned to twin desert crystals",
    "keeps a centuries-old star atlas memorized for charting forgotten hyper-lanes",
    "prefers quiet diplomacy over drawn blades, earning allies across three sectors",
    "trained beneath twin moons to hear faint distress beacons through nebula static",
    "guards an ancient orbital library hidden inside a hollowed comet",
    "is rumored to have mediated a century-long truce between rival mining moons",
  ],
  Smuggler: [
    "flies a patched-up twin-engine courier held together by magnetic clamps and sheer nerve",
    "knows seven unmapped asteroid shortcuts that shave two days off any customs patrol",
    "never accepts a contract without checking the cargo manifest twice",
    "won a custom star-map holoprojector in a high-stakes sabacc-style dice game",
    "owes docking fees on four moons yet always lands with spare fuel to share",
    "built a hidden sensor-baffling bay inside a retired salvage tug",
  ],
  Droid: [
    "retains three decades of un-wiped star-chart telemetry and a sarcastic chime vocabulary",
    "was upgraded with an oversized plasma torch and an encyclopedic database of trade dialects",
    "refuses to let any pilot launch without running a 14-point thruster check first",
    "can triangulate a broken jump-beacon signal from half a quadrant away",
    "keeps miniature spare bolts neatly sorted inside a reinforced chest compartment",
    "once docked a disabled freighter single-handedly during an ion storm",
  ],
  "Bounty Hunter": [
    "tracks targets across dust moons using a modified acoustic visor and silent repulsor boots",
    "works strictly on verified guild writs and never leaves a trail on port registries",
    "forged matte-slate armor from salvaged deep-space hull plating",
    "pilots a needle-nosed interceptor painted to disappear against dark-matter nebulae",
    "keeps a coded ledger of every safe house between the Core and the Outer Fringe",
    "is famous along the rim for capturing fugitives without firing a single lethal shot",
  ],
  "Alien Species": [
    "communicates through harmonic undertones that carry cleanly across thin atmospheres",
    "navigates solar currents by sensing subtle shifts in planetary magnetic fields",
    "weaves starlight-reactive cloaks prized by explorers throughout the frontier",
    "keeps a living memory crystal that records the voices of ancestors",
    "can hold breath for twenty minutes while salvaging sunken starships",
    "guides merchant convoys safely past shifting gravitational anomalies",
  ],
};

function pick<T>(arr: readonly T[], rng: () => number): T {
  return arr[Math.floor(rng() * arr.length)] ?? arr[0];
}

function buildRawName(style: StarWarsStyle, rng: () => number): string {
  switch (style) {
    case "Jedi-inspired": {
      const first = `${pick(JEDI_FIRST_START, rng)}${pick(JEDI_FIRST_END, rng)}`;
      const last = `${pick(JEDI_SURNAME_START, rng)}${pick(JEDI_SURNAME_END, rng)}`;
      return `${first} ${last}`;
    }
    case "Smuggler": {
      const first = pick(SMUGGLER_FIRST, rng);
      const last = `${pick(SMUGGLER_LAST_START, rng)}${pick(SMUGGLER_LAST_END, rng)}`;
      return `${first} ${last}`;
    }
    case "Droid": {
      const prefix = pick(DROID_PREFIXES, rng);
      const mode = Math.floor(rng() * 3);
      if (mode === 0) {
        const d1 = Math.floor(rng() * 9) + 1;
        const l2 = pick(DROID_SUFFIX_LETTERS, rng);
        const d2 = Math.floor(rng() * 9) + 1;
        return `${prefix}${d1}-${l2}${d2}`;
      }
      if (mode === 1) {
        const num = Math.floor(rng() * 900) + 100;
        return `${prefix}-${num}`;
      }
      const num2 = Math.floor(rng() * 90) + 10;
      const l3 = pick(DROID_SUFFIX_LETTERS, rng);
      return `${prefix}-${num2}${l3}`;
    }
    case "Bounty Hunter": {
      const first = `${pick(HUNTER_FIRST_START, rng)}${pick(HUNTER_FIRST_END, rng)}`;
      const clan = pick(HUNTER_CLAN, rng);
      return `${first} ${clan}`;
    }
    case "Alien Species": {
      const first = `${pick(ALIEN_START, rng)}${pick(ALIEN_MID, rng)}`;
      const second = pick(ALIEN_SECOND, rng);
      return `${first} ${second}`;
    }
  }
}

export function getStarWarsPoolSize(style: StarWarsStyle | "all"): number {
  const counts: Record<StarWarsStyle, number> = {
    "Jedi-inspired":
      JEDI_FIRST_START.length *
      JEDI_FIRST_END.length *
      JEDI_SURNAME_START.length *
      JEDI_SURNAME_END.length,
    Smuggler:
      SMUGGLER_FIRST.length *
      SMUGGLER_LAST_START.length *
      SMUGGLER_LAST_END.length,
    Droid: DROID_PREFIXES.length * (9 * DROID_SUFFIX_LETTERS.length * 9 + 900 + 90 * DROID_SUFFIX_LETTERS.length),
    "Bounty Hunter":
      HUNTER_FIRST_START.length * HUNTER_FIRST_END.length * HUNTER_CLAN.length,
    "Alien Species":
      ALIEN_START.length * ALIEN_MID.length * ALIEN_SECOND.length,
  };
  if (style === "all") {
    return Object.values(counts).reduce((a, b) => a + b, 0);
  }
  return counts[style];
}

export function generateOneStarWarsName(
  style: StarWarsStyle,
  rng: () => number = Math.random,
  excludeNames: ReadonlySet<string> = new Set(),
): StarWarsNameEntry {
  let name = "";
  for (let attempt = 0; attempt < 40; attempt++) {
    const candidate = buildRawName(style, rng);
    if (!isBlockedCanonName(candidate) && !excludeNames.has(candidate.toLowerCase())) {
      name = candidate;
      break;
    }
  }
  if (!name) {
    name = `${style === "Droid" ? "VX-404" : "Kaelen Voryn"}`;
  }

  const homeworld = pick(ORIGINAL_WORLDS[style], rng);
  const role = pick(STYLE_ROLES[style], rng);
  const trait = pick(STYLE_TRAITS[style], rng);
  const id = `${style.toLowerCase().replace(/[^a-z]+/g, "-")}-${name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")}`;

  const backstory =
    style === "Alien Species"
      ? `${role} from the ${homeworld} who ${trait}.`
      : `${role} out of ${homeworld} who ${trait}.`;

  return {
    id,
    name,
    style,
    role,
    homeworld,
    backstory,
  };
}

export function generateStarWarsNames(
  style: StarWarsStyle | "all",
  count: number,
  usedIds: string[] = [],
  noRepeat = true,
  rng: () => number = Math.random,
): { drawn: StarWarsNameEntry[]; nextUsed: string[] } {
  const target = Math.max(1, Math.min(10, count));
  const exclude = new Set<string>(noRepeat ? usedIds : []);
  const drawn: StarWarsNameEntry[] = [];

  for (let i = 0; i < target; i++) {
    const chosenStyle: StarWarsStyle =
      style === "all"
        ? STAR_WARS_STYLES[Math.floor(rng() * STAR_WARS_STYLES.length)]
        : style;
    const entry = generateOneStarWarsName(chosenStyle, rng, exclude);
    exclude.add(entry.name.toLowerCase());
    exclude.add(entry.id);
    drawn.push(entry);
  }

  const nextUsed = noRepeat
    ? [...usedIds, ...drawn.map((d) => d.name.toLowerCase())].slice(-400)
    : [];

  return { drawn, nextUsed };
}

export function formatStarWarsCopyText(items: StarWarsNameEntry[]): string {
  return items
    .map(
      (item, idx) =>
        `${idx + 1}. ${item.name} [${item.style} · ${item.role} · ${item.homeworld}] — ${item.backstory}`,
    )
    .join("\n");
}
