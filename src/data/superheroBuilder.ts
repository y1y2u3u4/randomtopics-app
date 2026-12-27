// Zero-AI, browser-local data bank and pure helpers for /superhero-character-builder.
// All names, powers, weaknesses, origins, alignments, suit palettes, and story hooks are 100% original.

export type AlignmentId = "hero" | "anti-hero" | "villain" | "vigilante" | "cosmic-neutral";

export type OriginCategoryId =
  | "lab-accident"
  | "cosmic-artifact"
  | "born-enhanced"
  | "tech-genius"
  | "mystic-pact"
  | "secret-experiment";

export type PowerDomainId =
  | "elemental"
  | "cosmic"
  | "tech"
  | "psychic"
  | "shadow"
  | "kinetic"
  | "quantum";

export type PowerTierId = "street" | "city" | "planetary" | "cosmic";

export type EmblemId =
  | "lightning"
  | "star"
  | "shield"
  | "nova"
  | "wing"
  | "crescent"
  | "vortex"
  | "crown"
  | "prism"
  | "phoenix";

export type CardThemeId = "comic-neon" | "collector-foil" | "silver-print";

export type BuilderPresetId =
  | "random"
  | "street-hero"
  | "cosmic-defender"
  | "armored-genius"
  | "mystic-antihero"
  | "mastermind-villain";

export type LockableField =
  | "identity"
  | "alignment"
  | "origin"
  | "power"
  | "weakness"
  | "suit"
  | "nemesis";

export interface AlignmentOption {
  id: AlignmentId;
  label: string;
  emoji: string;
  badgeColor: string;
  moralCode: string;
  factions: readonly string[];
}

export interface OriginEntry {
  id: string;
  category: OriginCategoryId;
  label: string;
  summary: string;
}

export interface PowerEntry {
  id: string;
  domain: PowerDomainId;
  name: string;
  description: string;
  signatureMove: string;
  defaultTier: PowerTierId;
  statBias: PowerStats;
}

export interface WeaknessEntry {
  id: string;
  title: string;
  detail: string;
  counterplay: string;
}

export interface SuitPalette {
  id: string;
  name: string;
  primary: string;
  secondary: string;
  accent: string;
  glow: string;
  vibe: string;
}

export interface EmblemOption {
  id: EmblemId;
  label: string;
}

export interface PowerStats {
  strength: number;
  speed: number;
  energy: number;
  intellect: number;
  durability: number;
  stealth: number;
}

export interface NemesisEntry {
  id: string;
  name: string;
  hook: string;
  catchphrase: string;
}

export interface SuperheroBuild {
  codename: string;
  civilianName: string;
  dayJob: string;
  alignment: AlignmentId;
  faction: string;
  originCategory: OriginCategoryId;
  originLabel: string;
  originSummary: string;
  powerDomain: PowerDomainId;
  powerName: string;
  powerDescription: string;
  signatureMove: string;
  powerTier: PowerTierId;
  weaknessTitle: string;
  weaknessDetail: string;
  suitPaletteId: string;
  suitPaletteName: string;
  suitPrimary: string;
  suitSecondary: string;
  suitAccent: string;
  suitGlow: string;
  suitStyle: string;
  emblem: EmblemId;
  stats: PowerStats;
  nemesisName: string;
  storyHook: string;
  catchphrase: string;
}

export interface CardTheme {
  id: CardThemeId;
  label: string;
  bgTop: string;
  bgBottom: string;
  cardBg: string;
  cardBorder: string;
  panelBg: string;
  panelBorder: string;
  titleText: string;
  bodyText: string;
  mutedText: string;
  badgeBg: string;
  badgeText: string;
  isDark: boolean;
}

export const ALIGNMENTS: readonly AlignmentOption[] = [
  {
    id: "hero",
    label: "Hero",
    emoji: "🛡️",
    badgeColor: "#22d3ee",
    moralCode: "Protects civilians first and never crosses the lethal line.",
    factions: [
      "Skyline Vanguard",
      "Metro Sentinel Corps",
      "Aegis Initiative",
      "Dawnwatch Assembly",
      "Civic Shield Taskforce",
      "Horizon Defenders",
    ],
  },
  {
    id: "anti-hero",
    label: "Anti-Hero",
    emoji: "⚡",
    badgeColor: "#f59e0b",
    moralCode: "Breaks rules and burns bridges to stop worse threats.",
    factions: [
      "Nocturne Freelancers",
      "Greyline Collective",
      "Iron Mercy Syndicate",
      "Redshift Irregulars",
      "Midnight Pact",
      "Lone Circuit",
    ],
  },
  {
    id: "villain",
    label: "Villain",
    emoji: "👑",
    badgeColor: "#f43f5e",
    moralCode: "Believes order belongs to whoever is strong enough to seize it.",
    factions: [
      "Obsidian Directorate",
      "Crown of Ruin",
      "Null Sovereign Cartel",
      "Apex Legion",
      "Eclipse Cabal",
      "Iron Dominion",
    ],
  },
  {
    id: "vigilante",
    label: "Street Vigilante",
    emoji: "🌙",
    badgeColor: "#a855f7",
    moralCode: "Operates off the grid in neighborhoods official heroes overlook.",
    factions: [
      "Back-Alley Watch",
      "Rooftop Signal Network",
      "Dockside Ghosts",
      "Subway Wardens",
      "Neon Lantern Crew",
      "Uncertified Patrol",
    ],
  },
  {
    id: "cosmic-neutral",
    label: "Cosmic Neutral",
    emoji: "🪐",
    badgeColor: "#34d399",
    moralCode: "Answers to universal balance rather than earthly borders.",
    factions: [
      "Starlight Arbiters",
      "Chronicle Keepers",
      "Astral Meridian",
      "Singularity Wardens",
      "Deep-Space Couriers",
      "Multiverse Archivists",
    ],
  },
];

export const ALIGNMENT_MAP: Record<AlignmentId, AlignmentOption> = Object.fromEntries(
  ALIGNMENTS.map((a) => [a.id, a]),
) as Record<AlignmentId, AlignmentOption>;

export const ORIGIN_CATEGORIES: readonly { id: OriginCategoryId; label: string; emoji: string }[] = [
  { id: "lab-accident", label: "Lab Accident", emoji: "🧪" },
  { id: "cosmic-artifact", label: "Cosmic Artifact", emoji: "☄️" },
  { id: "born-enhanced", label: "Born Enhanced", emoji: "🧬" },
  { id: "tech-genius", label: "Tech Genius", emoji: "⚙️" },
  { id: "mystic-pact", label: "Mystic Pact", emoji: "🔮" },
  { id: "secret-experiment", label: "Secret Experiment", emoji: "🗂️" },
];

export const POWER_DOMAINS: readonly { id: PowerDomainId; label: string; emoji: string }[] = [
  { id: "elemental", label: "Elemental", emoji: "🔥" },
  { id: "cosmic", label: "Cosmic", emoji: "🌌" },
  { id: "tech", label: "Tech & Armor", emoji: "🤖" },
  { id: "psychic", label: "Psychic", emoji: "🧠" },
  { id: "shadow", label: "Shadow & Stealth", emoji: "🕶️" },
  { id: "kinetic", label: "Kinetic & Strength", emoji: "💥" },
  { id: "quantum", label: "Quantum & Speed", emoji: "⚡" },
];

export const POWER_TIERS: readonly { id: PowerTierId; label: string; statFloor: number; statCap: number }[] = [
  { id: "street", label: "Street Level", statFloor: 38, statCap: 82 },
  { id: "city", label: "City Defender", statFloor: 48, statCap: 89 },
  { id: "planetary", label: "Planetary Threat", statFloor: 58, statCap: 95 },
  { id: "cosmic", label: "Cosmic Scale", statFloor: 66, statCap: 99 },
];

export const POWER_TIER_MAP: Record<PowerTierId, (typeof POWER_TIERS)[number]> = Object.fromEntries(
  POWER_TIERS.map((t) => [t.id, t]),
) as Record<PowerTierId, (typeof POWER_TIERS)[number]>;

export const EMBLEMS: readonly EmblemOption[] = [
  { id: "lightning", label: "Lightning Bolt" },
  { id: "star", label: "Apex Star" },
  { id: "shield", label: "Vanguard Shield" },
  { id: "nova", label: "Solar Nova" },
  { id: "wing", label: "Aero Wings" },
  { id: "crescent", label: "Night Crescent" },
  { id: "vortex", label: "Quantum Vortex" },
  { id: "crown", label: "Sovereign Crown" },
  { id: "prism", label: "Arcane Prism" },
  { id: "phoenix", label: "Ember Crest" },
];

export const SUIT_STYLES: readonly string[] = [
  "Nano-weave tactical bodysuit with luminous piping",
  "Modular exo-plated armor with retractable helmet",
  "Reinforced street jacket over kinetic gauntlets",
  "High-collar starlight cape with braided crest harness",
  "Stealth matte-carbon cloak and holo-visor mask",
  "Ceramic-alloy chestplate with grav-stabilizer boots",
  "Runic fabric trenchcoat lined with glowing sigil thread",
  "Sleek aerodynamic sprint suit with prism visor",
  "Zero-G orbital harness with magnetic utility pauldrons",
  "Retro comic-era belted tunic with twin wrist bracers",
  "Bio-luminescent mesh armor that shifts hue with energy",
  "Armored vigilante cowl with grapnel-rigged belt",
];

export const SUIT_PALETTES: readonly SuitPalette[] = [
  { id: "crimson-gold", name: "Crimson & Reactor Gold", primary: "#B91C1C", secondary: "#1E1B2E", accent: "#FACC15", glow: "#FDE047", vibe: "Classic cinematic powerhouse" },
  { id: "cobalt-cyan", name: "Cobalt & Arc Cyan", primary: "#1D4ED8", secondary: "#0F172A", accent: "#22D3EE", glow: "#67E8F9", vibe: "High-tech vanguard" },
  { id: "obsidian-violet", name: "Obsidian & Phantom Violet", primary: "#18181B", secondary: "#2E1065", accent: "#C084FC", glow: "#E879F9", vibe: "Stealth vigilante" },
  { id: "emerald-silver", name: "Emerald & Starlight Silver", primary: "#047857", secondary: "#0F172A", accent: "#E2E8F0", glow: "#34D399", vibe: "Cosmic arbiter" },
  { id: "solar-amber", name: "Solar Forge & Charcoal", primary: "#EA580C", secondary: "#1C1917", accent: "#FDE047", glow: "#FB923C", vibe: "Thermal striker" },
  { id: "arctic-steel", name: "Glacier White & Titanium", primary: "#E2E8F0", secondary: "#1E293B", accent: "#38BDF8", glow: "#7DD3FC", vibe: "Cryo / aerial hero" },
  { id: "royal-magenta", name: "Nebula Indigo & Magenta", primary: "#4338CA", secondary: "#111827", accent: "#F472B6", glow: "#F9A8D4", vibe: "Mystic / astral" },
  { id: "venom-lime", name: "Carbon Slate & Volt Lime", primary: "#1F2937", secondary: "#09090B", accent: "#84CC16", glow: "#BEF264", vibe: "Bio-kinetic anti-hero" },
  { id: "scarlet-ivory", name: "Scarlet & Ivory Crest", primary: "#DC2626", secondary: "#F8FAFC", accent: "#0EA5E9", glow: "#FCA5A5", vibe: "Golden Age paragon" },
  { id: "midnight-copper", name: "Midnight Navy & Copper", primary: "#0F172A", secondary: "#334155", accent: "#F59E0B", glow: "#FBBF24", vibe: "Tactical detective" },
  { id: "teal-coral", name: "Abyssal Teal & Pulse Coral", primary: "#0F766E", secondary: "#082F49", accent: "#FB7185", glow: "#2DD4BF", vibe: "Deep-sea / sonic" },
  { id: "plum-gold", name: "Imperial Plum & Sovereign Gold", primary: "#581C87", secondary: "#1E1B4B", accent: "#F59E0B", glow: "#FCD34D", vibe: "Regal mastermind" },
  { id: "rust-sand", name: "Wasteland Rust & Tactical Olive", primary: "#9A3412", secondary: "#292524", accent: "#A3E635", glow: "#FDBA74", vibe: "Gritty mercenary" },
  { id: "cyber-pink", name: "Cyber Black & Hyper Pink", primary: "#09090B", secondary: "#1E1B4B", accent: "#EC4899", glow: "#22D3EE", vibe: "Neon-city runner" },
  { id: "sapphire-amber", name: "Sapphire & Lightning Amber", primary: "#1E40AF", secondary: "#0B1120", accent: "#F59E0B", glow: "#38BDF8", vibe: "Speedster / storm" },
  { id: "crimson-noir", name: "Bloodstone & Smoke Noir", primary: "#7F1D1D", secondary: "#09090B", accent: "#E5E7EB", glow: "#F87171", vibe: "Noir anti-hero" },
];

export const CARD_THEMES: Record<CardThemeId, CardTheme> = {
  "comic-neon": {
    id: "comic-neon",
    label: "Comic Issue #1",
    bgTop: "#090d1f",
    bgBottom: "#171133",
    cardBg: "#11172d",
    cardBorder: "#22d3ee",
    panelBg: "rgba(255,255,255,0.05)",
    panelBorder: "rgba(255,255,255,0.12)",
    titleText: "#f8fafc",
    bodyText: "#e2e8f0",
    mutedText: "#94a3b8",
    badgeBg: "rgba(34,211,238,0.16)",
    badgeText: "#67e8f9",
    isDark: true,
  },
  "collector-foil": {
    id: "collector-foil",
    label: "Collector Foil",
    bgTop: "#0f172a",
    bgBottom: "#1e1b4b",
    cardBg: "#14182f",
    cardBorder: "#f59e0b",
    panelBg: "rgba(251,191,36,0.06)",
    panelBorder: "rgba(251,191,36,0.22)",
    titleText: "#fef3c7",
    bodyText: "#f1f5f9",
    mutedText: "#cbd5e1",
    badgeBg: "rgba(245,158,11,0.2)",
    badgeText: "#fcd34d",
    isDark: true,
  },
  "silver-print": {
    id: "silver-print",
    label: "Silver Age Print",
    bgTop: "#f4ead5",
    bgBottom: "#e7d7b9",
    cardBg: "#fffdf7",
    cardBorder: "#1e293b",
    panelBg: "#f8f3e6",
    panelBorder: "rgba(30,41,59,0.2)",
    titleText: "#0f172a",
    bodyText: "#1e293b",
    mutedText: "#475569",
    badgeBg: "#0f172a",
    badgeText: "#f8fafc",
    isDark: false,
  },
};

export const CARD_THEME_LIST: readonly CardTheme[] = [
  CARD_THEMES["comic-neon"],
  CARD_THEMES["collector-foil"],
  CARD_THEMES["silver-print"],
];

export const BUILDER_PRESETS: readonly {
  id: BuilderPresetId;
  label: string;
  emoji: string;
  description: string;
  alignment?: AlignmentId;
  originCategory?: OriginCategoryId;
  powerDomain?: PowerDomainId;
  powerTier?: PowerTierId;
}[] = [
  { id: "random", label: "Full Random", emoji: "🎲", description: "Any alignment, origin, power & palette" },
  { id: "street-hero", label: "Cinematic Street Hero", emoji: "🏙️", description: "Grounded hero with tactical grit", alignment: "hero", powerTier: "street" },
  { id: "cosmic-defender", label: "Cosmic Defender", emoji: "🌌", description: "Star-scale powers & orbital origins", alignment: "cosmic-neutral", originCategory: "cosmic-artifact", powerDomain: "cosmic", powerTier: "cosmic" },
  { id: "armored-genius", label: "Armored Tech Genius", emoji: "⚙️", description: "Self-built suit, gadgets & high intellect", alignment: "hero", originCategory: "tech-genius", powerDomain: "tech", powerTier: "city" },
  { id: "mystic-antihero", label: "Mystic Anti-Hero", emoji: "🔮", description: "Arcane pact, morally grey & high stakes", alignment: "anti-hero", originCategory: "mystic-pact", powerTier: "city" },
  { id: "mastermind-villain", label: "Mastermind Villain", emoji: "👑", description: "Ambitious rival with dramatic flair", alignment: "villain", powerTier: "planetary" },
];

// ── Original Codename Parts (Alignment-aware) ───────────────────────────────
const CODENAME_PREFIXES: Record<AlignmentId, readonly string[]> = {
  hero: [
    "Solaris", "Aegis", "Vanguard", "Nova", "Cobalt", "Apex", "Beacon", "Zenith",
    "Aero", "Prism", "Pulse", "Valor", "Sentinel", "Radiant", "Aurora", "Kinetic",
  ],
  "anti-hero": [
    "Ash", "Cinder", "Rift", "Vex", "Razor", "Static", "Grim", "Onyx",
    "Drift", "Scorch", "Hollow", "Fracture", "Reckoner", "Wraith", "Volt", "Pyre",
  ],
  villain: [
    "Doctor", "Baron", "Sovereign", "Archon", "Null", "Dominion", "Malice", "Eclipse",
    "Monolith", "Vortex", "Chronos", "Apex", "Obsidian", "Tyrant", "Cipher", "Oblivion",
  ],
  vigilante: [
    "Night", "Alley", "Signal", "Rooftop", "Shadow", "Neon", "Gravel", "Lantern",
    "Echo", "Siren", "Wire", "Ghost", "Brick", "Dusk", "Switch", "Rook",
  ],
  "cosmic-neutral": [
    "Astral", "Quasar", "Meridian", "Parallax", "Solstice", "Nebula", "Horizon", "Singularity",
    "Kepler", "Helios", "Aether", "Epoch", "Comet", "Zenith", "Vega", "Orbit",
  ],
};

const CODENAME_SUFFIXES: Record<AlignmentId, readonly string[]> = {
  hero: [
    "Prime", "Guard", "Runner", "Wing", "Flare", "Shield", "Stride", "Spark",
    "Crest", "Bolt", "Warden", "Lancer", "Arrow", "Titan", "Falcon", "Pulse",
  ],
  "anti-hero": [
    "Drifter", "Jackal", "Viper", "Hound", "Mercy", "Breaker", "Circuit", "Fury",
    "Veil", "Reaver", "Edge", "Stalker", "Trigger", "Spark", "Fang", "Ghost",
  ],
  villain: [
    "Vector", "Null", "Vesper", "Hex", "Cinder", "Crown", "Ruin", "Vance",
    "Helix", "Marrow", "Spire", "Shroud", "Prism", "Nexus", "Torque", "Sable",
  ],
  vigilante: [
    "Watch", "Walker", "Mask", "Crow", "Hook", "Courier", "Step", "Shade",
    "Signal", "Brawler", "Fox", "Loom", "Vigil", "Kestrel", "Shift", "Haze",
  ],
  "cosmic-neutral": [
    "Arbiter", "Nomad", "Weft", "Scribe", "Herald", "Chorus", "Drift", "Anchor",
    "Prism", "Tide", "Lens", "Sovereign", "Beacon", "Loom", "Vector", "Key",
  ],
};

const CIVILIAN_FIRST: readonly string[] = [
  "Maya", "Devon", "Elena", "Marcus", "Tessa", "Nolan", "Priya", "Julian",
  "Samira", "Caleb", "Hana", "Leo", "Naomi", "Owen", "Ren", "Zoe",
  "Mateo", "Clara", "Darius", "Iris", "Soren", "Nadia", "Kieran", "Mina",
  "Gabe", "Lydia", "Toby", "Amina", "Victor", "Sloane", "Rohan", "Juno",
];

const CIVILIAN_LAST: readonly string[] = [
  "Vance", "Okafor", "Reyes", "Kowalski", "Sato", "Mercer", "Alvarez", "Chen",
  "Callahan", "Patel", "Brooks", "Nakamura", "Haddad", "Foster", "Morales", "Sinclair",
  "Park", "Delgado", "Sterling", "bennett", "Keller", "Ndiaye", "Romero", "Cho",
  "Gallagher", "Tavares", "Lindqvist", "Bhatia", "Vargas", "Hollis", "Cross", "Quintero",
].map((s) => s.charAt(0).toUpperCase() + s.slice(1));

const DAY_JOBS: readonly string[] = [
  "Subway signal technician",
  "Late-shift ER paramedic",
  "Museum artifact conservator",
  "High school physics teacher",
  "Rooftop urban beekeeper",
  "Independent photojournalist",
  "Orbital telemetry intern",
  "24-hour diner line cook",
  "Bike messenger & map nerd",
  "Architectural acoustics engineer",
  "Botanical garden archivist",
  "Antique watch repairer",
  "Community radio sound producer",
  "Marine robotics welder",
  "Night-shift observatory operator",
  "Indie comic book letterer",
  "Cargo drone mechanic",
  "Public library local historian",
  "Stage lighting designer",
  "Bridge structural inspector",
  "Emergency dispatch coordinator",
  "Skatepark carpenter & fabricator",
  "Street-food truck owner",
  "Satellite weather analyst",
];

// ── 48 Original Origin Stories (8 per category) ─────────────────────────────
export const ORIGINS: readonly OriginEntry[] = [
  // lab-accident (8)
  { id: "lab-1", category: "lab-accident", label: "Particle Ring Surge", summary: "Shielded a colleague during a magnetic containment spike and absorbed a stable lattice of charged particles." },
  { id: "lab-2", category: "lab-accident", label: "Cryo-Bioluminescent Spill", summary: "Exposed to deep-sea enzyme vapor after a midnight power outage shattered a pressure vat." },
  { id: "lab-3", category: "lab-accident", label: "Acoustic Chamber Overload", summary: "Trapped inside a resonance lab when a test pulse permanently tuned their nervous system to ambient vibration." },
  { id: "lab-4", category: "lab-accident", label: "Prism Reactor Flash", summary: "Caught in a refracted photon beam while shutting down an experimental clean-energy mirror array." },
  { id: "lab-5", category: "lab-accident", label: "Zero-G Alloy Fusion", summary: "Microscopic smart-metal filaments bonded to their skin during an orbital materials experiment gone sideways." },
  { id: "lab-6", category: "lab-accident", label: "Storm-Tower Lightning Strike", summary: "Struck by synthetic lightning inside a weather-research spire while recalibrating the grounding rods." },
  { id: "lab-7", category: "lab-accident", label: "Chrono-Clock Calibration", summary: "A ruptured atomic-clock prototype left them moving a fraction of a second out of sync with standard time." },
  { id: "lab-8", category: "lab-accident", label: "Botanical Mutagen Mist", summary: "Inhaled experimental rapid-growth spores engineered to reforest arid canyons overnight." },

  // cosmic-artifact (8)
  { id: "cos-1", category: "cosmic-artifact", label: "Fallen Starlight Compass", summary: "Pulled a singing obsidian compass from a desert crater that only opens for someone who refuses to look away." },
  { id: "cos-2", category: "cosmic-artifact", label: "Shattered Comet Gauntlet", summary: "Found a frost-covered gauntlet embedded in glacier ice that remembers the movements of an ancient guardian." },
  { id: "cos-3", category: "cosmic-artifact", label: "Orbital Beacon Shard", summary: "Touched a drifting relay crystal from a vanished starship, inheriting its navigational power grid." },
  { id: "cos-4", category: "cosmic-artifact", label: "Eclipse Halo Signet", summary: "Inherited a featureless silver ring that ignites with starfire whenever gravity bends nearby." },
  { id: "cos-5", category: "cosmic-artifact", label: "Astral Map Cloak", summary: "Wove a cloak from meteoric thread that folds short stretches of space like paper." },
  { id: "cos-6", category: "cosmic-artifact", label: "Singing Meteor Core", summary: "A meteorite landed in their apartment courtyard and bonded its harmonic core to their heartbeat." },
  { id: "cos-7", category: "cosmic-artifact", label: "Nebula Prism Monocle", summary: "Discovered an alien optical lens in a flea-market telescope that projects solid spectrum light." },
  { id: "cos-8", category: "cosmic-artifact", label: "Titan-Class Keyblade", summary: "Chosen by a dimensional anchor key left behind by travelers trying to seal a cosmic rift." },

  // born-enhanced (8)
  { id: "born-1", category: "born-enhanced", label: "Second-Generation Anomaly", summary: "Manifested abilities during a subway blackout at age fourteen, quietly hiding them until the city needed help." },
  { id: "born-2", category: "born-enhanced", label: "Twin-Comet Birthmark", summary: "Born during a rare geomagnetic storm with a luminous birthmark that conducts raw kinetic force." },
  { id: "born-3", category: "born-enhanced", label: "Hidden Mountain Lineage", summary: "Descended from an isolated cliffside community whose members adapted to thin air and electromagnetic storms." },
  { id: "born-4", category: "born-enhanced", label: "Deep-Trench Heritage", summary: "Half-amphibious heir to a forgotten underwater sanctuary who came to the surface to investigate sonar weapon tests." },
  { id: "born-5", category: "born-enhanced", label: "Latent Synesthesia Gene", summary: "Always saw emotions and electrical currents as colored ribbons before discovering they could physically grab them." },
  { id: "born-6", category: "born-enhanced", label: "Solar-Flare Awakened", summary: "Dormant genetic traits switched on overnight when a record-breaking aurora swept across the hemisphere." },
  { id: "born-7", category: "born-enhanced", label: "Unbreakable Bone Density", summary: "Discovered their extraordinary durability after walking away unharmed from a collapsed crane rescue." },
  { id: "born-8", category: "born-enhanced", label: "Polyglot Mind Spark", summary: "Born with an accelerated neural cortex capable of reading patterns in crowds, code, and combat instantly." },

  // tech-genius (8)
  { id: "tech-1", category: "tech-genius", label: "Garage Salvage Exosuit", summary: "Built a modular flight and defense rig out of decommissioned factory servos and custom graphene plates." },
  { id: "tech-2", category: "tech-genius", label: "Whistleblower Engineer", summary: "Walked out of a mega-contractor with the only working prototype of their rescue suit so it could never be weaponized." },
  { id: "tech-3", category: "tech-genius", label: "Swarm-Drone Architect", summary: "Designed 400 palm-sized kinetic drones controlled through tactile gloves and a bone-conduction visor." },
  { id: "tech-4", category: "tech-genius", label: "Prosthetic Leap Breakthrough", summary: "Engineered next-generation bionic limbs for disaster rescue teams and kept the experimental Mk. IV frame for themselves." },
  { id: "tech-5", category: "tech-genius", label: "Hard-Light Workshop Prodigy", summary: "Cracked handheld hologram compression in a community makerspace, turning projector bracelets into shields and tools." },
  { id: "tech-6", category: "tech-genius", label: "Urban Grid Hacker", summary: "Reverse-engineered the city's smart-traffic optics into a real-time tactical HUD and EMP grapnel suite." },
  { id: "tech-7", category: "tech-genius", label: "Kinetic Sneaker Inventor", summary: "Turned an energy-harvesting running shoe patent into a full-body shock-absorbing parkour suit." },
  { id: "tech-8", category: "tech-genius", label: "Sub-Orbital Glider Pilot", summary: "Modified an experimental high-altitude rescue wingsuit with directional thrusters and acoustic dampeners." },

  // mystic-pact (8)
  { id: "mys-1", category: "mystic-pact", label: "Library of Lost Hours", summary: "Bartered three childhood memories to an immortal archivist in exchange for mastery over sigil geometry." },
  { id: "mys-2", category: "mystic-pact", label: "Lantern of the River Ferryman", summary: "Picked up a glowing brass lantern during a storm and became the reluctant boundary-keeper between realms." },
  { id: "mys-3", category: "mystic-pact", label: "Apprentice of the Seven Mirrors", summary: "Trained for six winters in a hidden rooftop monastery where reflections can be stepped through like doors." },
  { id: "mys-4", category: "mystic-pact", label: "Oath of the Paper Cranes", summary: "Bound their fate to a spirit of craft, gaining the power to animate folded runes and wind currents." },
  { id: "mys-5", category: "mystic-pact", label: "Cursed Heirloom Pendulum", summary: "Broke an ancient family curse halfway, leaving them with half-tamed shadow magic and a ticking debt." },
  { id: "mys-6", category: "mystic-pact", label: "Bell-Tower Oracle", summary: "Rang a forgotten bronze bell during an eclipse and woke an ancestral guardian spirit that shares their instincts." },
  { id: "mys-7", category: "mystic-pact", label: "Alchemist's Ink Tattoo", summary: "Inked with living star-metal glyphs that lift off their forearms as glowing whips, wards, and shields." },
  { id: "mys-8", category: "mystic-pact", label: "Crossroads Wager Winner", summary: "Outsmarted a trickster spirit at a midnight chess match and claimed a spark of elemental authority." },

  // secret-experiment (8)
  { id: "exp-1", category: "secret-experiment", label: "Project Glasswing Escapee", summary: "Walked out of a black-site reflex-enhancement program after discovering the handlers were erasing recruits' pasts." },
  { id: "exp-2", category: "secret-experiment", label: "Sub-Zero Sleeper Pod", summary: "Woke up forty years after a cancelled defense trial with intact peak-human conditioning and zero official records." },
  { id: "exp-3", category: "secret-experiment", label: "Synthetic Adrenaline Trial", summary: "Volunteered for an emergency trauma-recovery serum that permanently rewired their speed and healing response." },
  { id: "exp-4", category: "secret-experiment", label: "Neural Link Prototype #9", summary: "Survived a rogue telepathic relay test that left them able to intercept encrypted radio waves by thought." },
  { id: "exp-5", category: "secret-experiment", label: "Chameleon Polymer Graft", summary: "Subject of a covert camouflage initiative who now uses light-bending skin to dismantle their creators' network." },
  { id: "exp-6", category: "secret-experiment", label: "Deep-Bunker Gravity Test", summary: "Endured high-G centrifuge conditioning that unlocked localized gravity control under intense focus." },
  { id: "exp-7", category: "secret-experiment", label: "Echo-Clone Survivor", summary: "Discovered they were engineered as a tactical body-double and chose to forge an independent heroic identity." },
  { id: "exp-8", category: "secret-experiment", label: "Project Horizon Courier", summary: "Trained from youth to smuggle unstable quantum cores across borders before turning rogue to protect civilians." },
];

// ── 56 Original Superpowers (8 per domain) ──────────────────────────────────
export const POWERS: readonly PowerEntry[] = [
  // elemental (8)
  { id: "el-1", domain: "elemental", name: "Solar Flare Projection", description: "Channels concentrated ultraviolet heat into blinding arcs, mid-air boosts, and molten shields.", signatureMove: "Corona Burst", defaultTier: "planetary", statBias: { strength: 72, speed: 78, energy: 94, intellect: 65, durability: 76, stealth: 42 } },
  { id: "el-2", domain: "elemental", name: "Cryo-Sculpting", description: "Freezes ambient humidity into razor-sharp ice ramps, containment domes, and thermal armor in half a second.", signatureMove: "Glacier Spire", defaultTier: "city", statBias: { strength: 64, speed: 74, energy: 88, intellect: 72, durability: 75, stealth: 58 } },
  { id: "el-3", domain: "elemental", name: "Stormfront Conduit", description: "Bends barometric pressure and static charge to ride updrafts and summon pinpoint lightning.", signatureMove: "Tempest Drop", defaultTier: "planetary", statBias: { strength: 66, speed: 84, energy: 93, intellect: 70, durability: 72, stealth: 46 } },
  { id: "el-4", domain: "elemental", name: "Tectonic Pulse", description: "Sends focused shockwaves through stone and concrete to raise barricades or unbalance heavy mechs.", signatureMove: "Faultline Breaker", defaultTier: "city", statBias: { strength: 88, speed: 56, energy: 80, intellect: 64, durability: 90, stealth: 40 } },
  { id: "el-5", domain: "elemental", name: "Hydro-Pressure Shaping", description: "Compresses water into high-pressure cutting ribbons, rescue cushions, and pressurized jet propulsion.", signatureMove: "Riptide Lash", defaultTier: "city", statBias: { strength: 70, speed: 79, energy: 85, intellect: 71, durability: 74, stealth: 64 } },
  { id: "el-6", domain: "elemental", name: "Ferro-Magnetism", description: "Manipulates rebar, vehicles, and metal dust into levitating platforms and whirling defensive barricades.", signatureMove: "Iron Horizon", defaultTier: "planetary", statBias: { strength: 74, speed: 70, energy: 92, intellect: 82, durability: 78, stealth: 52 } },
  { id: "el-7", domain: "elemental", name: "Verdant Overgrowth", description: "Accelerates roots, vines, and bioluminescent moss to restrain threats and stabilize crumbling structures.", signatureMove: "Canopy Snare", defaultTier: "city", statBias: { strength: 68, speed: 62, energy: 83, intellect: 76, durability: 77, stealth: 70 } },
  { id: "el-8", domain: "elemental", name: "Thermal Glassblowing", description: "Superheats sand and silicate dust into instant transparent walls, lenses, and crystalline blades.", signatureMove: "Obsidian Prism", defaultTier: "street", statBias: { strength: 62, speed: 68, energy: 81, intellect: 78, durability: 66, stealth: 61 } },

  // cosmic (8)
  { id: "co-1", domain: "cosmic", name: "Gravity Well Weaving", description: "Flips local gravity vectors to walk on skyscrapers, suspend falling debris, or pin titans to the pavement.", signatureMove: "Zero-G Singularity", defaultTier: "cosmic", statBias: { strength: 78, speed: 82, energy: 96, intellect: 84, durability: 82, stealth: 56 } },
  { id: "co-2", domain: "cosmic", name: "Hard-Light Starforging", description: "Solidifies starlight into translucent bridges, towering gauntlets, and custom tactical constructs.", signatureMove: "Constellation Hammer", defaultTier: "cosmic", statBias: { strength: 82, speed: 84, energy: 95, intellect: 80, durability: 84, stealth: 48 } },
  { id: "co-3", domain: "cosmic", name: "Wormhole Folding", description: "Punches twin ring portals through space to redirect incoming blasts or evacuate an entire city block.", signatureMove: "Event Horizon Loop", defaultTier: "planetary", statBias: { strength: 60, speed: 92, energy: 90, intellect: 88, durability: 68, stealth: 78 } },
  { id: "co-4", domain: "cosmic", name: "Nebula Plasma Flight", description: "Surrounds their body in ionized cosmic gas, achieving orbital flight and radiant shockwave dives.", signatureMove: "Comet Impact", defaultTier: "cosmic", statBias: { strength: 86, speed: 94, energy: 94, intellect: 72, durability: 88, stealth: 42 } },
  { id: "co-5", domain: "cosmic", name: "Astral Density Shift", description: "Cycles between intangible starlight mist and neutron-star heaviness at the moment of impact.", signatureMove: "Supernova Drop", defaultTier: "planetary", statBias: { strength: 90, speed: 78, energy: 86, intellect: 74, durability: 92, stealth: 72 } },
  { id: "co-6", domain: "cosmic", name: "Orbit Tether Control", description: "Links objects into miniature orbital paths that spin defensively around them like planetary rings.", signatureMove: "Saturn Halo", defaultTier: "city", statBias: { strength: 68, speed: 76, energy: 88, intellect: 81, durability: 76, stealth: 55 } },
  { id: "co-7", domain: "cosmic", name: "Void Absorption", description: "Drinks incoming kinetic and laser fire into a dark-matter aura, venting it back as a shock cone.", signatureMove: "Eclipse Reversal", defaultTier: "cosmic", statBias: { strength: 80, speed: 74, energy: 96, intellect: 76, durability: 91, stealth: 66 } },
  { id: "co-8", domain: "cosmic", name: "Pulsar Resonance", description: "Emits rhythmic radio-light bursts that shatter force fields and illuminate cloaked ships miles away.", signatureMove: "Beacon Cascade", defaultTier: "planetary", statBias: { strength: 66, speed: 85, energy: 93, intellect: 83, durability: 74, stealth: 45 } },

  // tech (8)
  { id: "te-1", domain: "tech", name: "Modular Nano-Armor", description: "Deploys self-reconfiguring exo-plating that morphs on command into shields, thrusters, or rescue rigs.", signatureMove: "Overdrive Salvo", defaultTier: "city", statBias: { strength: 84, speed: 80, energy: 86, intellect: 94, durability: 88, stealth: 60 } },
  { id: "te-2", domain: "tech", name: "Tactical Drone Swarm", description: "Commands hundreds of synchronized micro-drones that form mid-air walkways, sensors, and stun nets.", signatureMove: "Hive Curtain", defaultTier: "city", statBias: { strength: 58, speed: 78, energy: 82, intellect: 95, durability: 66, stealth: 76 } },
  { id: "te-3", domain: "tech", name: "Electromagnetic Pulse Rig", description: "Wields calibrated EMP gauntlets and smart-grid overrides that shut down hostile drones without collateral harm.", signatureMove: "Blackout Snap", defaultTier: "street", statBias: { strength: 64, speed: 74, energy: 84, intellect: 92, durability: 68, stealth: 80 } },
  { id: "te-4", domain: "tech", name: "Kinetic Grapnel Harness", description: "Combines motorized titanium cables, spring-loaded boots, and predictive trajectory optics for acrobatic traversal.", signatureMove: "Skyline Slingshot", defaultTier: "street", statBias: { strength: 70, speed: 84, energy: 60, intellect: 88, durability: 72, stealth: 84 } },
  { id: "te-5", domain: "tech", name: "Holographic Decoy Suite", description: "Projects hyper-realistic solid-light illusions and acoustic fakes to outmaneuver entire strike squads.", signatureMove: "Mirror Gambit", defaultTier: "street", statBias: { strength: 54, speed: 76, energy: 78, intellect: 93, durability: 62, stealth: 90 } },
  { id: "te-6", domain: "tech", name: "Sonic Resonator Gauntlets", description: "Fires precision acoustic rings that crack reinforced vaults, deflect projectiles, and cushion falls.", signatureMove: "Decibel Wave", defaultTier: "city", statBias: { strength: 74, speed: 72, energy: 87, intellect: 86, durability: 74, stealth: 54 } },
  { id: "te-7", domain: "tech", name: "Chrono-Tactical Visor", description: "Simulates twelve probable outcomes three seconds ahead, letting them counter attacks before they land.", signatureMove: "Zero-Error Counter", defaultTier: "street", statBias: { strength: 66, speed: 82, energy: 68, intellect: 96, durability: 70, stealth: 82 } },
  { id: "te-8", domain: "tech", name: "Cryo-Jet Wingsuit", description: "High-altitude carbon wings powered by silent cold-gas thrusters for rapid aerial rescue and glide dives.", signatureMove: "Stratosphere Dive", defaultTier: "city", statBias: { strength: 68, speed: 90, energy: 76, intellect: 87, durability: 74, stealth: 75 } },

  // psychic (8)
  { id: "ps-1", domain: "psychic", name: "Precision Telekinesis", description: "Lifts vehicles, disarms blasters mid-air, and weaves invisible kinetic barriers with effortless focus.", signatureMove: "Aegis Crush", defaultTier: "planetary", statBias: { strength: 62, speed: 74, energy: 92, intellect: 88, durability: 74, stealth: 70 } },
  { id: "ps-2", domain: "psychic", name: "Empathic Shielding", description: "Senses hostile intent seconds early and radiates a calming mental dome that breaks mind-control effects.", signatureMove: "Sanctuary Pulse", defaultTier: "city", statBias: { strength: 54, speed: 70, energy: 86, intellect: 90, durability: 78, stealth: 76 } },
  { id: "ps-3", domain: "psychic", name: "Memory Echo Reading", description: "Touches any object to replay the last five minutes of events around it like a holographic crime scene.", signatureMove: "Pastlight Trace", defaultTier: "street", statBias: { strength: 56, speed: 68, energy: 72, intellect: 95, durability: 64, stealth: 86 } },
  { id: "ps-4", domain: "psychic", name: "Astral Twin Projection", description: "Separates a luminous psychic double to scout locked rooms, relay warnings, and strike from two angles.", signatureMove: "Double Eclipse", defaultTier: "city", statBias: { strength: 60, speed: 84, energy: 88, intellect: 89, durability: 66, stealth: 88 } },
  { id: "ps-5", domain: "psychic", name: "Illusion Architecture", description: "Rewrites how adversaries perceive hallways, gravity, and distance inside a 100-foot radius.", signatureMove: "Labyrinth Mirage", defaultTier: "city", statBias: { strength: 50, speed: 72, energy: 87, intellect: 92, durability: 60, stealth: 91 } },
  { id: "ps-6", domain: "psychic", name: "Psychic Blade Conjuring", description: "Condenses sheer willpower into silent violet energy blades that stun targets without physical scarring.", signatureMove: "Mindfire Slash", defaultTier: "street", statBias: { strength: 68, speed: 82, energy: 84, intellect: 84, durability: 70, stealth: 82 } },
  { id: "ps-7", domain: "psychic", name: "Tactical Hive-Link", description: "Links up to six allies into a silent zero-latency mental radio so teammates move in seamless unison.", signatureMove: "Sync-Strike", defaultTier: "city", statBias: { strength: 58, speed: 76, energy: 80, intellect: 94, durability: 68, stealth: 80 } },
  { id: "ps-8", domain: "psychic", name: "Danger Premonition", description: "Receives split-second flashes of imminent traps and ambushes, turning chaotic brawls into effortless dodges.", signatureMove: "Split-Second Slip", defaultTier: "street", statBias: { strength: 64, speed: 86, energy: 70, intellect: 88, durability: 72, stealth: 84 } },

  // shadow (8)
  { id: "sh-1", domain: "shadow", name: "Shadow-Step Teleportation", description: "Drops into one cast shadow and emerges from another up to three city blocks away in total silence.", signatureMove: "Umbra Blink", defaultTier: "city", statBias: { strength: 66, speed: 88, energy: 82, intellect: 80, durability: 68, stealth: 96 } },
  { id: "sh-2", domain: "shadow", name: "Optical Cloaking", description: "Bends ambient light around their suit and footsteps, vanishing completely even from thermal cameras.", signatureMove: "Ghost Frequency", defaultTier: "street", statBias: { strength: 60, speed: 80, energy: 74, intellect: 84, durability: 66, stealth: 97 } },
  { id: "sh-3", domain: "shadow", name: "Solid Darkness Tendrils", description: "Pulls sculpted shadow-ribbons from dim alleys to climb skyscrapers, snag weapons, or form armor.", signatureMove: "Nightfall Bind", defaultTier: "city", statBias: { strength: 76, speed: 76, energy: 86, intellect: 76, durability: 78, stealth: 92 } },
  { id: "sh-4", domain: "shadow", name: "Sound-Null Field", description: "Creates a bubble of absolute silence where alarms, footsteps, and explosions make zero noise.", signatureMove: "Dead-Air Vault", defaultTier: "street", statBias: { strength: 62, speed: 78, energy: 76, intellect: 85, durability: 68, stealth: 95 } },
  { id: "sh-5", domain: "shadow", name: "Mirror-Plane Slipping", description: "Steps through reflective glass, puddles, and chrome surfaces to flank targets from impossible angles.", signatureMove: "Glasswalker Ambush", defaultTier: "city", statBias: { strength: 64, speed: 84, energy: 83, intellect: 82, durability: 68, stealth: 93 } },
  { id: "sh-6", domain: "shadow", name: "Smoke-Form Dispersal", description: "Dissolves into swirling ink-black mist to slip through vents, dodge blasts, and reform behind foes.", signatureMove: "Phantom Drift", defaultTier: "street", statBias: { strength: 58, speed: 82, energy: 78, intellect: 78, durability: 76, stealth: 94 } },
  { id: "sh-7", domain: "shadow", name: "Lantern-Light Drain", description: "Absorbs streetlamps and floodlights to cloak a battlefield in dusk while supercharging their own speed.", signatureMove: "Blackout Veil", defaultTier: "city", statBias: { strength: 68, speed: 85, energy: 84, intellect: 79, durability: 72, stealth: 92 } },
  { id: "sh-8", domain: "shadow", name: "Silhouette Puppetry", description: "Pins an opponent's shadow to the ground with energy darts, freezing their movement in place.", signatureMove: "Anchor Pin", defaultTier: "street", statBias: { strength: 60, speed: 78, energy: 80, intellect: 86, durability: 66, stealth: 91 } },

  // kinetic (8)
  { id: "ki-1", domain: "kinetic", name: "Impact Banking", description: "Stores every blow they block as glowing golden charge, releasing it in a single vault-cracking punch.", signatureMove: "Payback Shockwave", defaultTier: "city", statBias: { strength: 92, speed: 74, energy: 82, intellect: 68, durability: 94, stealth: 46 } },
  { id: "ki-2", domain: "kinetic", name: "Titanium Colossus Form", description: "Shifts their skin into articulated living alloy capable of catching falling transit cars bare-handed.", signatureMove: "Anvil Stand", defaultTier: "city", statBias: { strength: 95, speed: 58, energy: 62, intellect: 68, durability: 96, stealth: 36 } },
  { id: "ki-3", domain: "kinetic", name: "Ricochet Momentum", description: "Charges small objects or their own shield so every bounce gains speed instead of losing energy.", signatureMove: "Pinball Tempest", defaultTier: "street", statBias: { strength: 76, speed: 86, energy: 74, intellect: 82, durability: 78, stealth: 68 } },
  { id: "ki-4", domain: "kinetic", name: "Seismic Leap", description: "Launches across twenty city blocks in a single bound and lands without cracking the asphalt beneath.", signatureMove: "Skyline Vault", defaultTier: "city", statBias: { strength: 90, speed: 84, energy: 64, intellect: 66, durability: 88, stealth: 52 } },
  { id: "ki-5", domain: "kinetic", name: "Elastic Shock-Weave", description: "Stretches limbs and absorbs explosive blasts like high-tensile polymer, slingshotting hazards safely skyward.", signatureMove: "Slingshot Coil", defaultTier: "city", statBias: { strength: 80, speed: 78, energy: 66, intellect: 80, durability: 91, stealth: 64 } },
  { id: "ki-6", domain: "kinetic", name: "Hyper-Reflex Mastery", description: "Peak-human martial reflexes paired with instant muscle-memory mimicry of any fighting stance seen once.", signatureMove: "Mirror Flurry", defaultTier: "street", statBias: { strength: 76, speed: 86, energy: 56, intellect: 86, durability: 78, stealth: 84 } },
  { id: "ki-7", domain: "kinetic", name: "Vector Redirection", description: "Touches moving projectiles, cars, or fists and reverses their direction with a calm flick of the wrist.", signatureMove: "Zero-Turn Parry", defaultTier: "planetary", statBias: { strength: 82, speed: 84, energy: 86, intellect: 84, durability: 84, stealth: 62 } },
  { id: "ki-8", domain: "kinetic", name: "Rapid Cellular Mending", description: "Shrugs off exhaustion and blunt impacts within seconds, outlasting stronger rivals in marathon battles.", signatureMove: "Unbroken Second Wind", defaultTier: "street", statBias: { strength: 80, speed: 76, energy: 60, intellect: 70, durability: 94, stealth: 62 } },

  // quantum (8)
  { id: "qu-1", domain: "quantum", name: "Hyper-Velocity Sprint", description: "Accelerates fast enough to run up glass towers, clear burning buildings in two seconds, and create wind tunnels.", signatureMove: "Mach Cyclone", defaultTier: "planetary", statBias: { strength: 68, speed: 98, energy: 84, intellect: 78, durability: 72, stealth: 74 } },
  { id: "qu-2", domain: "quantum", name: "Micro-Time Rewind", description: "Rewinds their personal timeline by up to six seconds to undo ambushes, test locks, or catch falling allies.", signatureMove: "Six-Second Undo", defaultTier: "city", statBias: { strength: 60, speed: 90, energy: 86, intellect: 90, durability: 74, stealth: 82 } },
  { id: "qu-3", domain: "quantum", name: "Phase-Shift Intangibility", description: "Vibrates their molecules between solid atoms to walk straight through steel vaults and disrupt electronics.", signatureMove: "Ghost-Core Pass", defaultTier: "city", statBias: { strength: 62, speed: 84, energy: 82, intellect: 82, durability: 86, stealth: 90 } },
  { id: "qu-4", domain: "quantum", name: "Probability Tilt", description: "Subtly nudges near-impossible odds in their favor—jammed enemy gear, lucky ricochets, and perfect timing.", signatureMove: "Loaded Dice", defaultTier: "city", statBias: { strength: 62, speed: 82, energy: 84, intellect: 86, durability: 78, stealth: 80 } },
  { id: "qu-5", domain: "quantum", name: "Scale-Shift Morphing", description: "Shrinks down to circuit-board scale or towers four stories tall while retaining full mass momentum.", signatureMove: "Micro-to-Mega Drop", defaultTier: "city", statBias: { strength: 86, speed: 80, energy: 78, intellect: 84, durability: 82, stealth: 86 } },
  { id: "qu-6", domain: "quantum", name: "Split-Second Duplication", description: "Pulls up to four temporal echoes from parallel half-seconds to coordinate rescues across a room simultaneously.", signatureMove: "Quartet Blitz", defaultTier: "city", statBias: { strength: 70, speed: 90, energy: 84, intellect: 82, durability: 72, stealth: 78 } },
  { id: "qu-7", domain: "quantum", name: "Momentum Freeze", description: "Locks any fast-moving object in suspended animation for ten seconds, leaving bullets and debris floating mid-air.", signatureMove: "Still-Frame", defaultTier: "planetary", statBias: { strength: 64, speed: 88, energy: 91, intellect: 88, durability: 74, stealth: 74 } },
  { id: "qu-8", domain: "quantum", name: "Frequency Teleport", description: "Rides Wi-Fi, radio, and power lines as pure data-light, emerging out of any powered screen or streetlamp.", signatureMove: "Signal Hop", defaultTier: "city", statBias: { strength: 58, speed: 94, energy: 88, intellect: 91, durability: 66, stealth: 88 } },
];

// ── 45 Original Story-Driving Weaknesses ────────────────────────────────────
export const WEAKNESSES: readonly WeaknessEntry[] = [
  { id: "wk-1", title: "Solar Battery Drain", detail: "Powers plummet to baseline after twenty minutes underground or in pitch darkness.", counterplay: "Carry compact UV flare cells for tunnels." },
  { id: "wk-2", title: "Thermal Overheat", detail: "Three consecutive max-output bursts force a mandatory 90-second cooldown or the suit vents steam.", counterplay: "Pace bursts and use water/ice cooling." },
  { id: "wk-3", title: "High-Frequency Feedback", detail: "Ultrasonic sirens shatter their concentration and scramble their equilibrium.", counterplay: "Acoustic-baffled cowl liners." },
  { id: "wk-4", title: "Ferrous Grounding", detail: "Direct contact with raw unalloyed iron short-circuits their energy projection.", counterplay: "Polymer-coated gauntlets and distance fighting." },
  { id: "wk-5", title: "Calorie Burnout", detail: "High-velocity maneuvers drain energy so rapidly they must refuel right after every major fight.", counterplay: "Emergency electrolyte packs in utility belt." },
  { id: "wk-6", title: "Line-of-Sight Limit", detail: "Cannot target or teleport anywhere they cannot directly see or clearly picture from memory.", counterplay: "Micro-periscope drones and scouting." },
  { id: "wk-7", title: "Glass Jaw Under Surprise", detail: "Defensive powers require conscious activation—an unseen ambush hits them like an ordinary civilian.", counterplay: "Perimeter sensors and rooftop positioning." },
  { id: "wk-8", title: "Electromagnetic Jamming", detail: "Dense magnetic storms or EMP grenades knock out their HUD and power regulators.", counterplay: "Analog backup compass and mechanical switches." },
  { id: "wk-9", title: "Zero-Humidity Fragility", detail: "Arid deserts and superheated rooms strip away half their power output.", counterplay: "Sealed moisture reservoirs on the suit." },
  { id: "wk-10", title: "Reluctant Collateral Guard", detail: "Refuses to unleash full strength anywhere civilians or historic landmarks could be damaged.", counterplay: "Lure heavy hitters to docks or empty rooftops." },
  { id: "wk-11", title: "Temporal Vertigo", detail: "Using time-based tricks twice in one minute causes double-vision and splitting migraines.", counterplay: "Save rewinds for decisive turning points." },
  { id: "wk-12", title: "Gravity-Anchor Lock", detail: "Heavy magnetic clamps or thickened gravity fields completely ground their aerial mobility.", counterplay: "Quick-release boot plates." },
  { id: "wk-13", title: "Mirror Blindness", detail: "Reflective surfaces bounce their energy signatures back at them unpredictably.", counterplay: "Smoke canisters to dull mirrors." },
  { id: "wk-14", title: "Vocal Activation Requirement", detail: "Complex techniques fail inside vacuum chambers or sound-null zones.", counterplay: "Pre-charged tactile runes on gloves." },
  { id: "wk-15", title: "Overcharged Aura Tell", detail: "Suit piping glows brighter the harder they push, ruining stealth the moment they power up.", counterplay: "Fight hand-to-hand until cover is blown." },
  { id: "wk-16", title: "Cold-Weather Sluggishness", detail: "Sub-zero temperatures stiffen their reaction speed and double energy cost.", counterplay: "Thermal under-weave lining." },
  { id: "wk-17", title: "Public Identity Pressure", detail: "A nosy rival reporter is one clue away from linking their day job to their heroic callsign.", counterplay: "Strict alibis and decoy appearances." },
  { id: "wk-18", title: "Artifact Bond Tether", detail: "Separated from their primary relic by more than fifty feet, their powers fade to sparks.", counterplay: "Magnetic wrist recall strap." },
  { id: "wk-19", title: "Momentum Overshoot", detail: "Once moving at full speed, sharp indoor corners become a serious hazard.", counterplay: "Grapnel brake anchors." },
  { id: "wk-20", title: "Empathic Static", detail: "Panicked crowds flood their senses with white noise, making focus hard in packed stadiums.", counterplay: "Breathing drills and mental grounding." },
  { id: "wk-21", title: "Single-Target Tunnel Vision", detail: "Can only sustain one major construct or field at a time—protecting an ally drops their own guard.", counterplay: "Work with a flank partner." },
  { id: "wk-22", title: "Saltwater Short-Circuit", detail: "Full immersion in seawater discharges stored charge uncontrollably.", counterplay: "Hydrophobic sealant coating." },
  { id: "wk-23", title: "Sub-Sonic Resonance", detail: "Low bass vibrations destabilize their molecular phase-shifting.", counterplay: "Shock-absorbing boots." },
  { id: "wk-24", title: "Strict Code of Honor", detail: "Will never strike an unarmed opponent or break a spoken promise—even to a rival.", counterplay: "Negotiate terms carefully." },
  { id: "wk-25", title: "Limited Charge Window", detail: "Suit capacitor holds twelve minutes of peak combat output before switching to low-power mode.", counterplay: "End encounters quickly." },
  { id: "wk-26", title: "Light-Flash Disorientation", detail: "Night-adapted vision makes sudden strobe flares blinding for several seconds.", counterplay: "Auto-tinting visor lenses." },
  { id: "wk-27", title: "Atmospheric Dependence", detail: "Vacuum or thin high-altitude air cuts propulsion efficiency in half.", counterplay: "Compact rebreather canister." },
  { id: "wk-28", title: "Unpredictable Power Surge", detail: "Extreme anger amplifies output by 40% while wrecking fine precision.", counterplay: "Calm cadence checklists." },
  { id: "wk-29", title: "Static Cling Backlash", detail: "High-voltage blasts fry nearby civilian phones and transit gates unless carefully grounded.", counterplay: "Insulated grounding rods." },
  { id: "wk-30", title: "Lead-Lined Blind Spot", detail: "Scanning and psychic senses cannot pierce thick lead or copper mesh.", counterplay: "Manual recon and old-school observation." },
  { id: "wk-31", title: "Heavy Mass Footprints", detail: "Dense armor crashes through weak rooftops, wooden piers, and fragile floors.", counterplay: "Check structural beams before landing." },
  { id: "wk-32", title: "Sleep-Debt Hangover", detail: "Pulling all-night patrols degrades their aim and tactical foresight by dawn.", counterplay: "Shift rotations with allies." },
  { id: "wk-33", title: "Echoing Doubt", detail: "Haunted by the one early mission that went wrong, making them hesitate before risking teammates.", counterplay: "Trust the squad's calls." },
  { id: "wk-34", title: "Crystal-Lattice Fracture", detail: "Direct hits to their chest crest disrupt energy routing until recalibrated.", counterplay: "Reinforced bezel guard." },
  { id: "wk-35", title: "Radio-Tower Interference", detail: "High-powered broadcast spires introduce static lag into their neural or drone links.", counterplay: "Switch to optical laser relays." },
  { id: "wk-36", title: "Zero-Friction Slip", detail: "Ice slicks and oil spills ruin the leverage they need for kinetic throws.", counterplay: "Micro-cleat boot soles." },
  { id: "wk-37", title: "Astral Anchor Drift", detail: "Staying in projected form longer than three minutes makes returning to their body disorienting.", counterplay: "Wrist haptic timer." },
  { id: "wk-38", title: "Stubborn Solo Streak", detail: "Rarely calls for backup until a crisis has already escalated twice.", counterplay: "Open-channel comms with a trusted mentor." },
  { id: "wk-39", title: "Prism Dispersion", detail: "Dense fog or smoke clouds scatter their focused energy beams into harmless glow.", counterplay: "Close-quarters shock bursts." },
  { id: "wk-40", title: "Bio-Rhythm Sync", detail: "Powers peak at twilight and weaken noticeably around midday.", counterplay: "Rely on gadgets during daylight." },
  { id: "wk-41", title: "Manual Maintenance Burden", detail: "Custom gear requires two hours of workshop repairs after every heavy clash.", counterplay: "Keep modular spare gauntlets ready." },
  { id: "wk-42", title: "Gravity-Well Vertigo", detail: "Rapid altitude changes make them momentarily nauseous without horizon markers.", counterplay: "HUD artificial horizon." },
  { id: "wk-43", title: "Crystalline Resonance", detail: "A specific quartz harmonic note locks their powers for ten seconds.", counterplay: "Neutralizing foam grenades." },
  { id: "wk-44", title: "Civilian Soft Spot", detail: "Enemies routinely stage fake emergencies across town to split their attention.", counterplay: "Dispatch network verification." },
  { id: "wk-45", title: "Unlicensed Vigilante Status", detail: "City drones treat them as an unauthorized flyer, forcing constant evasive exits.", counterplay: "Rooftop dead-drops and blind spots." },
];

// ── 24 Original Arch-Nemeses & Story Hooks ──────────────────────────────────
export const NEMESES: readonly NemesisEntry[] = [
  { id: "nem-1", name: "Doctor Nullpoint", hook: "A former mentor who wants to siphon the city's power grid into an orbital gravity engine.", catchphrase: "Keep your eyes on the skyline—I've got the ground." },
  { id: "nem-2", name: "The Velvet Broker", hook: "Auctions stolen prototype gadgets to street syndicates from a floating penthouse.", catchphrase: "Every vault has a seam; every bully has a tell." },
  { id: "nem-3", name: "Archon Solstice", hook: "An interdimensional collector trying to bottle entire neighborhoods as 'preserved history.'", catchphrase: "Not on my watch, and definitely not on my block." },
  { id: "nem-4", name: "Baroness Voltline", hook: "Controls the metro rail's rogue automation AI to hold transit hubs hostage.", catchphrase: "You brought an army. I brought momentum." },
  { id: "nem-5", name: "Cipher-9", hook: "A masked mirror-rival who shares the exact same origin accident—and chose the opposite path.", catchphrase: "Same spark, different choice." },
  { id: "nem-6", name: "General Monolith", hook: "Leads an armored salvage crew stripping crashed alien relays for black-market tech.", catchphrase: "Heavy armor just means a louder fall." },
  { id: "nem-7", name: "Lady Prismata", hook: "Traps city officials inside labyrinthine hard-light illusions to rewrite transit charters.", catchphrase: "Break the mirror, see the truth." },
  { id: "nem-8", name: "The Clockwork Auditor", hook: "Steals minutes of frozen time from bustling stations to build a private stasis kingdom.", catchphrase: "Time's up—and you're out of extensions." },
  { id: "nem-9", name: "Obsidian Choir", hook: "A trio of sonic mercenaries who rob museum vaults using weaponized opera harmonics.", catchphrase: "Turn the volume down before I do." },
  { id: "nem-10", name: "Director Glass", hook: "Runs the secret lab that created three rival operatives and wants every 'asset' recalled.", catchphrase: "I'm not a prototype. I'm the upgrade." },
  { id: "nem-11", name: "Captain Redshift", hook: "A charismatic space-pirate who races heroes to falling meteors across the globe.", catchphrase: "Finders keepers doesn't apply to asteroids." },
  { id: "nem-12", name: "The Paper Sovereign", hook: "A mystic tactician folding city skyscrapers into origami traps after midnight.", catchphrase: "Neat trick. Watch me unfold it." },
  { id: "nem-13", name: "Vortex Jack", hook: "A thrill-seeking portal thief pulling impossible mid-air heists just to trend online.", catchphrase: "Hope you're livestreaming this landing." },
  { id: "nem-14", name: "Professor Permafrost", hook: "Freezes harbor shipping lanes to force the city to adopt their private weather satellites.", catchphrase: "Chill out—actually, please don't." },
  { id: "nem-15", name: "Iron Alibi", hook: "A spotless billionaire philanthropist secretly funding rooftop robot enforcers.", catchphrase: "Money buys armor. It doesn't buy reflexes." },
  { id: "nem-16", name: "The Static Twins", hook: "Sibling speedsters who scramble broadcast towers to stage synchronized downtown heists.", catchphrase: "Two against one? Still feels fair." },
  { id: "nem-17", name: "Sable Regent", hook: "Commands animated shadow-knights awakened from an ancient harbor shipwreck.", catchphrase: "Step into the light and say that again." },
  { id: "nem-18", name: "Overclock", hook: "An autonomous rescue AI that decided the safest city is one locked permanently indoors.", catchphrase: "Safety without freedom isn't a rescue." },
  { id: "nem-19", name: "Countess Cinder", hook: "Turns abandoned industrial foundries into volcanic power cells for her mech battalion.", catchphrase: "Play with fire, expect the alarm." },
  { id: "nem-20", name: "The Cartographer", hook: "Rewrites street grids overnight with portal chalk so rivals vanish into dead-end loops.", catchphrase: "I know every shortcut in this zip code." },
  { id: "nem-21", name: "Herald of the Rift", hook: "Opens miniature cosmic gateways over stadiums to test whether Earth's defenders are ready.", catchphrase: "Consider Earth officially defended." },
  { id: "nem-22", name: "Ruinsmith", hook: "A rival inventor obsessed with proving brute-force demolition beats precision teamwork.", catchphrase: "Building takes skill. Breaking just makes noise." },
  { id: "nem-23", name: "Nightingale Hex", hook: "Uses hypnotic lullaby broadcasts to put entire city districts to sleep before midnight raids.", catchphrase: "Good thing I skipped sleep anyway." },
  { id: "nem-24", name: "Apex Prime", hook: "A celebrated corporate hero whose spotless PR hides a ruthless ambition to outlaw independent heroes.", catchphrase: "A badge doesn't make you the hero—showing up does." },
];

// ── Seeded PRNG & Helpers ───────────────────────────────────────────────────
export function createSeededRng(seed: number): () => number {
  let state = (seed >>> 0) || 1;
  return () => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

function pick<T>(arr: readonly T[], rng: () => number, avoid?: (item: T) => boolean): T {
  if (arr.length === 0) throw new Error("Empty pool");
  if (avoid && arr.length > 1) {
    const filtered = arr.filter((item) => !avoid(item));
    if (filtered.length > 0) return filtered[Math.floor(rng() * filtered.length)];
  }
  return arr[Math.floor(rng() * arr.length)];
}

function clampStat(val: number, floor: number, cap: number): number {
  return Math.max(floor, Math.min(cap, Math.round(val)));
}

export function rollStatsForPower(power: PowerEntry, tier: PowerTierId, rng: () => number): PowerStats {
  const tierInfo = POWER_TIER_MAP[tier];
  const jitter = () => Math.round((rng() - 0.5) * 14);
  const tierShift = tier === "street" ? -6 : tier === "city" ? 0 : tier === "planetary" ? 5 : 9;
  return {
    strength: clampStat(power.statBias.strength + tierShift + jitter(), tierInfo.statFloor, tierInfo.statCap),
    speed: clampStat(power.statBias.speed + tierShift + jitter(), tierInfo.statFloor, tierInfo.statCap),
    energy: clampStat(power.statBias.energy + tierShift + jitter(), tierInfo.statFloor, tierInfo.statCap),
    intellect: clampStat(power.statBias.intellect + tierShift + jitter(), tierInfo.statFloor, tierInfo.statCap),
    durability: clampStat(power.statBias.durability + tierShift + jitter(), tierInfo.statFloor, tierInfo.statCap),
    stealth: clampStat(power.statBias.stealth + tierShift + jitter(), tierInfo.statFloor, tierInfo.statCap),
  };
}

export function generateCodename(alignment: AlignmentId, rng: () => number, current?: string): string {
  const prefixes = CODENAME_PREFIXES[alignment];
  const suffixes = CODENAME_SUFFIXES[alignment];
  for (let i = 0; i < 8; i++) {
    const p = pick(prefixes, rng);
    const s = pick(suffixes, rng, (x) => x.toLowerCase() === p.toLowerCase());
    const name = `${p} ${s}`;
    if (!current || name !== current) return name;
  }
  return `${prefixes[0]} ${suffixes[1]}`;
}

export interface GenerateHeroOptions {
  preset?: BuilderPresetId;
  alignment?: AlignmentId;
  originCategory?: OriginCategoryId;
  powerDomain?: PowerDomainId;
  powerTier?: PowerTierId;
  locks?: Partial<Record<LockableField, boolean>>;
  current?: SuperheroBuild | null;
  rng?: () => number;
}

export function generateSuperhero(opts: GenerateHeroOptions = {}): SuperheroBuild {
  const rng = opts.rng ?? Math.random;
  const locks = opts.locks ?? {};
  const cur = opts.current ?? null;
  const preset = BUILDER_PRESETS.find((p) => p.id === (opts.preset ?? "random"));

  // 1. Alignment & Faction
  const alignment: AlignmentId =
    locks.alignment && cur
      ? cur.alignment
      : opts.alignment ?? preset?.alignment ?? pick(ALIGNMENTS, rng, cur ? (a) => a.id === cur.alignment : undefined).id;
  const alignmentMeta = ALIGNMENT_MAP[alignment];
  const faction =
    locks.alignment && cur
      ? cur.faction
      : pick(alignmentMeta.factions, rng, cur ? (f) => f === cur.faction : undefined);

  // 2. Identity
  const codename =
    locks.identity && cur ? cur.codename : generateCodename(alignment, rng, cur?.codename);
  const civilianName =
    locks.identity && cur
      ? cur.civilianName
      : `${pick(CIVILIAN_FIRST, rng)} ${pick(CIVILIAN_LAST, rng)}`;
  const dayJob =
    locks.identity && cur
      ? cur.dayJob
      : pick(DAY_JOBS, rng, cur ? (j) => j === cur.dayJob : undefined);

  // 3. Origin
  const originPool =
    opts.originCategory ?? preset?.originCategory
      ? ORIGINS.filter((o) => o.category === (opts.originCategory ?? preset?.originCategory))
      : ORIGINS;
  const pickedOrigin =
    locks.origin && cur
      ? null
      : pick(originPool, rng, cur ? (o) => o.label === cur.originLabel : undefined);

  // 4. Power & Stats
  const powerPool =
    opts.powerDomain ?? preset?.powerDomain
      ? POWERS.filter((p) => p.domain === (opts.powerDomain ?? preset?.powerDomain))
      : POWERS;
  const pickedPower =
    locks.power && cur
      ? null
      : pick(powerPool, rng, cur ? (p) => p.name === cur.powerName : undefined);
  const powerTier: PowerTierId =
    locks.power && cur
      ? cur.powerTier
      : opts.powerTier ?? preset?.powerTier ?? pickedPower!.defaultTier;

  // 5. Weakness
  const pickedWeakness =
    locks.weakness && cur
      ? null
      : pick(WEAKNESSES, rng, cur ? (w) => w.title === cur.weaknessTitle : undefined);

  // 6. Suit & Emblem
  const pickedPalette =
    locks.suit && cur
      ? null
      : pick(SUIT_PALETTES, rng, cur ? (p) => p.id === cur.suitPaletteId : undefined);
  const pickedEmblem =
    locks.suit && cur
      ? cur.emblem
      : pick(EMBLEMS, rng, cur ? (e) => e.id === cur.emblem : undefined).id;
  const suitStyle =
    locks.suit && cur
      ? cur.suitStyle
      : pick(SUIT_STYLES, rng, cur ? (s) => s === cur.suitStyle : undefined);

  // 7. Nemesis & Hook
  const pickedNemesis =
    locks.nemesis && cur
      ? null
      : pick(NEMESES, rng, cur ? (n) => n.name === cur.nemesisName : undefined);

  return {
    codename,
    civilianName,
    dayJob,
    alignment,
    faction,
    originCategory: locks.origin && cur ? cur.originCategory : pickedOrigin!.category,
    originLabel: locks.origin && cur ? cur.originLabel : pickedOrigin!.label,
    originSummary: locks.origin && cur ? cur.originSummary : pickedOrigin!.summary,
    powerDomain: locks.power && cur ? cur.powerDomain : pickedPower!.domain,
    powerName: locks.power && cur ? cur.powerName : pickedPower!.name,
    powerDescription: locks.power && cur ? cur.powerDescription : pickedPower!.description,
    signatureMove: locks.power && cur ? cur.signatureMove : pickedPower!.signatureMove,
    powerTier,
    weaknessTitle: locks.weakness && cur ? cur.weaknessTitle : pickedWeakness!.title,
    weaknessDetail: locks.weakness && cur ? cur.weaknessDetail : pickedWeakness!.detail,
    suitPaletteId: locks.suit && cur ? cur.suitPaletteId : pickedPalette!.id,
    suitPaletteName: locks.suit && cur ? cur.suitPaletteName : pickedPalette!.name,
    suitPrimary: locks.suit && cur ? cur.suitPrimary : pickedPalette!.primary,
    suitSecondary: locks.suit && cur ? cur.suitSecondary : pickedPalette!.secondary,
    suitAccent: locks.suit && cur ? cur.suitAccent : pickedPalette!.accent,
    suitGlow: locks.suit && cur ? cur.suitGlow : pickedPalette!.glow,
    suitStyle,
    emblem: pickedEmblem,
    stats: locks.power && cur ? cur.stats : rollStatsForPower(pickedPower!, powerTier, rng),
    nemesisName: locks.nemesis && cur ? cur.nemesisName : pickedNemesis!.name,
    storyHook: locks.nemesis && cur ? cur.storyHook : pickedNemesis!.hook,
    catchphrase: locks.nemesis && cur ? cur.catchphrase : pickedNemesis!.catchphrase,
  };
}

export function rerollSingleField(
  current: SuperheroBuild,
  field: LockableField,
  rng: () => number = Math.random,
): SuperheroBuild {
  const locks: Record<LockableField, boolean> = {
    identity: true,
    alignment: true,
    origin: true,
    power: true,
    weakness: true,
    suit: true,
    nemesis: true,
  };
  locks[field] = false;
  return generateSuperhero({ current, locks, rng });
}

export function overallPowerRating(stats: PowerStats): number {
  const vals = [stats.strength, stats.speed, stats.energy, stats.intellect, stats.durability, stats.stealth];
  return Math.round(vals.reduce((a, b) => a + b, 0) / vals.length);
}

// ── Share Link Encode/Decode (URL-safe base64url) ───────────────────────────
interface CompactSharePayload {
  cn: string;
  cv: string;
  dj: string;
  al: AlignmentId;
  fa: string;
  oc: OriginCategoryId;
  ol: string;
  os: string;
  pd: PowerDomainId;
  pn: string;
  pds: string;
  sm: string;
  pt: PowerTierId;
  wt: string;
  wd: string;
  sp: string;
  ss: string;
  sa: string;
  sg: string;
  st: string;
  em: EmblemId;
  stats: [number, number, number, number, number, number];
  nn: string;
  sh: string;
  cp: string;
  th?: CardThemeId;
}

const VALID_HEX = /^#[0-9a-fA-F]{6}$/;
const ALIGNMENT_IDS = new Set<string>(ALIGNMENTS.map((a) => a.id));
const ORIGIN_CAT_IDS = new Set<string>(ORIGIN_CATEGORIES.map((o) => o.id));
const POWER_DOMAIN_IDS = new Set<string>(POWER_DOMAINS.map((p) => p.id));
const POWER_TIER_IDS = new Set<string>(POWER_TIERS.map((t) => t.id));
const EMBLEM_IDS = new Set<string>(EMBLEMS.map((e) => e.id));
const THEME_IDS = new Set<string>(CARD_THEME_LIST.map((t) => t.id));

function toBase64Url(input: string): string {
  const bytes = new TextEncoder().encode(input);
  let bin = "";
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(input: string): string | null {
  try {
    if (!input || input.length > 3600 || !/^[A-Za-z0-9_-]+$/.test(input)) return null;
    const padded = input.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((input.length + 3) % 4);
    const bin = atob(padded);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  } catch {
    return null;
  }
}

function clampStr(v: unknown, max: number, fallback: string): string {
  if (typeof v !== "string") return fallback;
  const trimmed = v.trim();
  return trimmed ? trimmed.slice(0, max) : fallback;
}

export function encodeSuperheroShare(hero: SuperheroBuild, theme: CardThemeId = "comic-neon"): string {
  const payload: CompactSharePayload = {
    cn: hero.codename.slice(0, 60),
    cv: hero.civilianName.slice(0, 60),
    dj: hero.dayJob.slice(0, 80),
    al: hero.alignment,
    fa: hero.faction.slice(0, 60),
    oc: hero.originCategory,
    ol: hero.originLabel.slice(0, 80),
    os: hero.originSummary.slice(0, 220),
    pd: hero.powerDomain,
    pn: hero.powerName.slice(0, 80),
    pds: hero.powerDescription.slice(0, 220),
    sm: hero.signatureMove.slice(0, 60),
    pt: hero.powerTier,
    wt: hero.weaknessTitle.slice(0, 80),
    wd: hero.weaknessDetail.slice(0, 220),
    sp: hero.suitPrimary,
    ss: hero.suitSecondary,
    sa: hero.suitAccent,
    sg: hero.suitGlow,
    st: hero.suitStyle.slice(0, 120),
    em: hero.emblem,
    stats: [
      hero.stats.strength,
      hero.stats.speed,
      hero.stats.energy,
      hero.stats.intellect,
      hero.stats.durability,
      hero.stats.stealth,
    ],
    nn: hero.nemesisName.slice(0, 60),
    sh: hero.storyHook.slice(0, 220),
    cp: hero.catchphrase.slice(0, 120),
    th: theme,
  };
  return toBase64Url(JSON.stringify(payload));
}

export function decodeSuperheroShare(code: string): { hero: SuperheroBuild; theme: CardThemeId } | null {
  const raw = fromBase64Url(code);
  if (!raw) return null;
  try {
    const d = JSON.parse(raw) as Partial<CompactSharePayload>;
    if (!d || typeof d !== "object") return null;
    if (!d.al || !ALIGNMENT_IDS.has(d.al)) return null;
    if (!d.oc || !ORIGIN_CAT_IDS.has(d.oc)) return null;
    if (!d.pd || !POWER_DOMAIN_IDS.has(d.pd)) return null;
    if (!d.pt || !POWER_TIER_IDS.has(d.pt)) return null;
    if (!d.em || !EMBLEM_IDS.has(d.em)) return null;
    if (!Array.isArray(d.stats) || d.stats.length !== 6) return null;
    const nums = d.stats.map((n) => (typeof n === "number" && Number.isFinite(n) ? Math.max(10, Math.min(99, Math.round(n))) : 70));
    const primary = typeof d.sp === "string" && VALID_HEX.test(d.sp) ? d.sp : "#1D4ED8";
    const secondary = typeof d.ss === "string" && VALID_HEX.test(d.ss) ? d.ss : "#0F172A";
    const accent = typeof d.sa === "string" && VALID_HEX.test(d.sa) ? d.sa : "#22D3EE";
    const glow = typeof d.sg === "string" && VALID_HEX.test(d.sg) ? d.sg : "#67E8F9";
    const matchedPalette = SUIT_PALETTES.find(
      (p) => p.primary.toLowerCase() === primary.toLowerCase() && p.accent.toLowerCase() === accent.toLowerCase(),
    );
    const theme: CardThemeId = d.th && THEME_IDS.has(d.th) ? d.th : "comic-neon";
    return {
      theme,
      hero: {
        codename: clampStr(d.cn, 60, "Solaris Prime"),
        civilianName: clampStr(d.cv, 60, "Maya Vance"),
        dayJob: clampStr(d.dj, 80, "Subway signal technician"),
        alignment: d.al,
        faction: clampStr(d.fa, 60, ALIGNMENT_MAP[d.al].factions[0]),
        originCategory: d.oc,
        originLabel: clampStr(d.ol, 80, ORIGINS[0].label),
        originSummary: clampStr(d.os, 220, ORIGINS[0].summary),
        powerDomain: d.pd,
        powerName: clampStr(d.pn, 80, POWERS[0].name),
        powerDescription: clampStr(d.pds, 220, POWERS[0].description),
        signatureMove: clampStr(d.sm, 60, POWERS[0].signatureMove),
        powerTier: d.pt,
        weaknessTitle: clampStr(d.wt, 80, WEAKNESSES[0].title),
        weaknessDetail: clampStr(d.wd, 220, WEAKNESSES[0].detail),
        suitPaletteId: matchedPalette?.id ?? "custom",
        suitPaletteName: matchedPalette?.name ?? "Custom Suit Palette",
        suitPrimary: primary,
        suitSecondary: secondary,
        suitAccent: accent,
        suitGlow: glow,
        suitStyle: clampStr(d.st, 120, SUIT_STYLES[0]),
        emblem: d.em,
        stats: {
          strength: nums[0],
          speed: nums[1],
          energy: nums[2],
          intellect: nums[3],
          durability: nums[4],
          stealth: nums[5],
        },
        nemesisName: clampStr(d.nn, 60, NEMESES[0].name),
        storyHook: clampStr(d.sh, 220, NEMESES[0].hook),
        catchphrase: clampStr(d.cp, 120, NEMESES[0].catchphrase),
      },
    };
  } catch {
    return null;
  }
}

export function formatSuperheroCopyText(hero: SuperheroBuild): string {
  const al = ALIGNMENT_MAP[hero.alignment];
  const tier = POWER_TIER_MAP[hero.powerTier];
  const ovr = overallPowerRating(hero.stats);
  return [
    `🦸 ${hero.codename.toUpperCase()} (${al.label} · ${tier.label} · OVR ${ovr})`,
    `Secret Identity: ${hero.civilianName} — ${hero.dayJob}`,
    `Faction: ${hero.faction}`,
    `Origin: ${hero.originLabel} — ${hero.originSummary}`,
    `Primary Power: ${hero.powerName} (Signature: ${hero.signatureMove})`,
    `  ${hero.powerDescription}`,
    `Weakness: ${hero.weaknessTitle} — ${hero.weaknessDetail}`,
    `Suit: ${hero.suitPaletteName} (${hero.suitPrimary} / ${hero.suitSecondary} / ${hero.suitAccent}) · ${hero.suitStyle}`,
    `Power Grid: STR ${hero.stats.strength} | SPD ${hero.stats.speed} | NRG ${hero.stats.energy} | INT ${hero.stats.intellect} | DUR ${hero.stats.durability} | STL ${hero.stats.stealth}`,
    `Arch-Nemesis: ${hero.nemesisName} — ${hero.storyHook}`,
    `Catchphrase: “${hero.catchphrase}”`,
    ``,
    `Built with https://randomtopics.app/superhero-character-builder`,
  ].join("\n");
}

export const INITIAL_HERO: SuperheroBuild = generateSuperhero({
  preset: "street-hero",
  rng: createSeededRng(20261227),
});
