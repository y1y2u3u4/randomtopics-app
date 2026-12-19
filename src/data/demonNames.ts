export type DemonStyle =
  | "Abyssal"
  | "Infernal"
  | "D&D Fiend"
  | "Gothic"
  | "Ancient"
  | "Shadow";

export type DemonFaction =
  | "Blood Legion"
  | "Obsidian Court"
  | "Void Cult"
  | "Cinder Pact"
  | "Archfiend House"
  | "Blight Swarm";

export type DemonTone = "Masculine" | "Feminine" | "Eldritch";

export interface DemonNameResult {
  id: string;
  name: string;
  title: string;
  fullName: string;
  style: DemonStyle;
  faction: DemonFaction;
  tone: DemonTone;
  domain: string;
  meaning: string;
}

export interface DemonFilters {
  style: DemonStyle | "all";
  faction: DemonFaction | "all";
  tone: DemonTone | "all";
  includeTitle: boolean;
}

export const DEMON_STYLES: readonly DemonStyle[] = [
  "Abyssal",
  "Infernal",
  "D&D Fiend",
  "Gothic",
  "Ancient",
  "Shadow",
];

export const DEMON_FACTIONS: readonly DemonFaction[] = [
  "Blood Legion",
  "Obsidian Court",
  "Void Cult",
  "Cinder Pact",
  "Archfiend House",
  "Blight Swarm",
];

export const DEMON_TONES: readonly DemonTone[] = [
  "Masculine",
  "Feminine",
  "Eldritch",
];

const PREFIXES_BY_STYLE: Record<DemonStyle, readonly string[]> = {
  Abyssal: ["Azr", "Khor", "Gorg", "Thrax", "Vorg", "Malg", "Zul", "Krath", "Xorg", "Drak"],
  Infernal: ["Mal", "Bel", "Asmod", "Ign", "Cind", "Pyrr", "Val", "Sarg", "Luc", "Bael"],
  "D&D Fiend": ["Graz", "Orc", "Demog", "Yeen", "Zug", "Baph", "Fraz", "Mephist", "Disp", "Lev"],
  Gothic: ["Vesp", "Morn", "Noct", "Corv", "Sabl", "Drav", "Lucr", "Mort", "Umbr", "Rav"],
  Ancient: ["Paz", "Lamas", "Ahrim", "Nerg", "Mol", "Sheol", "Abad", "Behem", "Sama", "Azaz"],
  Shadow: ["Nyx", "Vex", "Shad", "Obli", "Null", "Wraith", "Gloom", "Rift", "Voil", "Dusk"],
};

const CORES_BY_TONE: Record<DemonTone, readonly string[]> = {
  Masculine: ["ak", "or", "ul", "az", "ar", "on", "ok", "ur", "ek", "ath"],
  Feminine: ["ar", "el", "is", "yn", "ae", "il", "es", "or", "ia", "eth"],
  Eldritch: ["'th", "zh", "'kh", "xx", "qz", "'ul", "vr", "zz", "'ar", "gh"],
};

const SUFFIXES_BY_TONE: Record<DemonTone, readonly string[]> = {
  Masculine: ["or", "ath", "us", "ok", "an", "oth", "ek", "on", "ar", "ul"],
  Feminine: ["a", "ith", "ara", "ess", "iel", "yne", "ora", "is", "ia", "eth"],
  Eldritch: ["oth", "ul", "yx", "ash", "ogg", "eth", "aak", "uum", "ix", "orr"],
};

const TITLES_BY_FACTION: Record<DemonFaction, readonly string[]> = {
  "Blood Legion": [
    "Warlord of the Crimson Breach",
    "Breaker of Iron Shields",
    "Scourge of the Red Plains",
    "General of the Endless Charge",
    "Reaper of Fallen Banners",
    "Champion of the Gore-Spire",
  ],
  "Obsidian Court": [
    "Chancellor of Broken Vows",
    "Duchess of the Glass Throne",
    "Arbiter of Gilded Chains",
    "Whisperer in the Velvet Hall",
    "Sovereign of Black Contracts",
    "Envoy of the Sealed Crown",
  ],
  "Void Cult": [
    "Herald of the Unlit Star",
    "Voice Beneath the Silence",
    "Keeper of the Hollow Gate",
    "Devourer of Forgotten Names",
    "Prophet of the Null Tide",
    "Watcher Beyond the Rift",
  ],
  "Cinder Pact": [
    "Sovereign of Ashen Forges",
    "Bearer of the Pale Flame",
    "Lord of the Brimstone Kiln",
    "Kindler of Ruined Cities",
    "Warden of Molten Oaths",
    "Archon of the Scorched Sky",
  ],
  "Archfiend House": [
    "Heir to the Ninth Circle",
    "Tyrant of the Horned Citadel",
    "High Magistrate of Torment",
    "Monarch of the Iron Spire",
    "Patriarch of the Sulfur Court",
    "Regent of the Sundered Pit",
  ],
  "Blight Swarm": [
    "Matron of the Locust Cloud",
    "Weaver of the Rust Plague",
    "Shepherd of Withering Roots",
    "Herald of the Blighted Harvest",
    "Mistress of Venomous Spores",
    "Gorger of Rotten Crowns",
  ],
};

const DOMAINS_BY_FACTION: Record<DemonFaction, readonly string[]> = {
  "Blood Legion": ["The Iron Slaughterfields", "Crimson Bastion", "Shattered War-Gate"],
  "Obsidian Court": ["Hall of Gilded Contracts", "Velvet Labyrinth", "Mirror-Shard Palace"],
  "Void Cult": ["The Starless Chasm", "Sanctum of Echoes", "Threshold of Unmaking"],
  "Cinder Pact": ["The Brimstone Crucible", "Ashen Caldera", "Furnace of Broken Crowns"],
  "Archfiend House": ["Citadel of Nine Chains", "Obsidian Throne-Spire", "Vault of Infernal Law"],
  "Blight Swarm": ["The Spore-Choked Fen", "Withered Orchard", "Hive of Rust & Rot"],
};

const MEANINGS_BY_STYLE: Record<DemonStyle, readonly string[]> = {
  Abyssal: [
    "Rooted in primordial chaos and unbridled fury",
    "Whispered in the bottomless rifts where laws unravel",
    "Forbidding true-name carved into jagged abyssal stone",
  ],
  Infernal: [
    "Bound in sulfurous flame and iron-clad hierarchy",
    "Inscribed on brass pact-scrolls signed in ember ink",
    "Signifies ruthless ambition and disciplined tyranny",
  ],
  "D&D Fiend": [
    "Built for tabletop boss encounters, warlock patrons & planar intrigue",
    "Carries the resonance of Blood War generals and outer-plane barons",
    "Ideal for fiendish lieutenants, cult masters, or tempting pact-givers",
  ],
  Gothic: [
    "Evokes candlelit cathedrals, velvet shadows, and tragic curses",
    "Suited to aristocratic fiends and moonlit dark-fantasy antagonists",
    "Blends courtly elegance with creeping supernatural dread",
  ],
  Ancient: [
    "Draws cadence from mythic desert storms and forgotten bronze tablets",
    "Feels like an older-than-history spirit feared by ancient kings",
    "Echoes archaic invocations from lost temples and sealed tombs",
  ],
  Shadow: [
    "Slick, sibilant syllables that slip through darkness unseen",
    "Marks an assassin, illusionist, or whisper-broker of the gloom",
    "Designed to sound like static between heartbeats in a dark corridor",
  ],
};

function pick<T>(arr: readonly T[], rng: () => number): T {
  return arr[Math.floor(rng() * arr.length) % arr.length];
}

function buildDemonName(
  style: DemonStyle,
  tone: DemonTone,
  rng: () => number,
): string {
  const prefix = pick(PREFIXES_BY_STYLE[style], rng);
  const core = pick(CORES_BY_TONE[tone], rng);
  const suffix = pick(SUFFIXES_BY_TONE[tone], rng);
  const raw = rng() < 0.35 ? `${prefix}${suffix}` : `${prefix}${core}${suffix}`;
  // Clean triple-vowel or awkward duplicate letters
  return raw.replace(/([a-z])\1\1+/gi, "$1$1");
}

export function getDemonComboCount(): number {
  let total = 0;
  for (const style of DEMON_STYLES) {
    const p = PREFIXES_BY_STYLE[style].length;
    for (const tone of DEMON_TONES) {
      const c = CORES_BY_TONE[tone].length;
      const s = SUFFIXES_BY_TONE[tone].length;
      total += p * (s + c * s) * DEMON_FACTIONS.length;
    }
  }
  return total;
}

export function generateDemonBatch(
  filters: DemonFilters,
  count: number,
  usedKeys: readonly string[] = [],
  noRepeat = true,
  rng: () => number = Math.random,
): { drawn: DemonNameResult[]; nextUsed: string[] } {
  const styles = filters.style === "all" ? DEMON_STYLES : [filters.style];
  const factions = filters.faction === "all" ? DEMON_FACTIONS : [filters.faction];
  const tones = filters.tone === "all" ? DEMON_TONES : [filters.tone];

  const usedSet = new Set(noRepeat ? usedKeys : []);
  const drawn: DemonNameResult[] = [];
  let attempts = 0;
  const maxAttempts = Math.max(count * 30, 120);

  while (drawn.length < count && attempts < maxAttempts) {
    attempts += 1;
    const style = pick(styles, rng);
    const faction = pick(factions, rng);
    const tone = pick(tones, rng);
    const name = buildDemonName(style, tone, rng);
    const key = name.toLowerCase();

    if (usedSet.has(key)) continue;
    usedSet.add(key);

    const title = pick(TITLES_BY_FACTION[faction], rng);
    const domain = pick(DOMAINS_BY_FACTION[faction], rng);
    const meaning = pick(MEANINGS_BY_STYLE[style], rng);
    const fullName = filters.includeTitle ? `${name}, ${title}` : name;

    drawn.push({
      id: `${key}-${drawn.length}`,
      name,
      title,
      fullName,
      style,
      faction,
      tone,
      domain,
      meaning,
    });
  }

  return { drawn, nextUsed: Array.from(usedSet) };
}

export function formatDemonCopyText(
  items: readonly DemonNameResult[],
  includeTitle: boolean,
): string {
  return items
    .map((item) =>
      includeTitle
        ? `${item.name}, ${item.title} (${item.style} · ${item.faction})`
        : `${item.name} (${item.style} · ${item.faction})`,
    )
    .join("\n");
}

export const INITIAL_DEMON_NAMES: readonly DemonNameResult[] = [
  {
    id: "malakor-0",
    name: "Malakor",
    title: "Sovereign of Ashen Forges",
    fullName: "Malakor, Sovereign of Ashen Forges",
    style: "Infernal",
    faction: "Cinder Pact",
    tone: "Masculine",
    domain: "The Brimstone Crucible",
    meaning: "Bound in sulfurous flame and iron-clad hierarchy",
  },
  {
    id: "vespara-1",
    name: "Vespara",
    title: "Duchess of the Glass Throne",
    fullName: "Vespara, Duchess of the Glass Throne",
    style: "Gothic",
    faction: "Obsidian Court",
    tone: "Feminine",
    domain: "Hall of Gilded Contracts",
    meaning: "Evokes candlelit cathedrals, velvet shadows, and tragic curses",
  },
  {
    id: "azr'thoth-2",
    name: "Azr'thoth",
    title: "Herald of the Unlit Star",
    fullName: "Azr'thoth, Herald of the Unlit Star",
    style: "Abyssal",
    faction: "Void Cult",
    tone: "Eldritch",
    domain: "The Starless Chasm",
    meaning: "Rooted in primordial chaos and unbridled fury",
  },
  {
    id: "khorath-3",
    name: "Khorath",
    title: "Warlord of the Crimson Breach",
    fullName: "Khorath, Warlord of the Crimson Breach",
    style: "D&D Fiend",
    faction: "Blood Legion",
    tone: "Masculine",
    domain: "The Iron Slaughterfields",
    meaning: "Built for tabletop boss encounters, warlock patrons & planar intrigue",
  },
  {
    id: "nyxelis-4",
    name: "Nyxelis",
    title: "Whisperer in the Velvet Hall",
    fullName: "Nyxelis, Whisperer in the Velvet Hall",
    style: "Shadow",
    faction: "Obsidian Court",
    tone: "Feminine",
    domain: "Velvet Labyrinth",
    meaning: "Slick, sibilant syllables that slip through darkness unseen",
  },
  {
    id: "pazuul-5",
    name: "Pazuul",
    title: "Heir to the Ninth Circle",
    fullName: "Pazuul, Heir to the Ninth Circle",
    style: "Ancient",
    faction: "Archfiend House",
    tone: "Masculine",
    domain: "Citadel of Nine Chains",
    meaning: "Draws cadence from mythic desert storms and forgotten bronze tablets",
  },
];
