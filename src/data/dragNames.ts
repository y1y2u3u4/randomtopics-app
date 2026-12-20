// Pure deterministic data and engine for /drag-name-generator.
// Zero server-side AI calls; runs 100% locally in the browser.

export const DRAG_PERSONAS = ["Queen", "King", "Royalty"] as const;
export type DragPersona = (typeof DRAG_PERSONAS)[number];

export const DRAG_STYLES = ["Camp", "Glamour", "Punny", "Edgy", "Pageant"] as const;
export type DragStyle = (typeof DRAG_STYLES)[number];

export interface DragNameResult {
  id: string;
  name: string;
  persona: DragPersona;
  style: DragStyle;
  haus: string;
  vibe: string;
  fullName: string;
}

export interface DragNameFilters {
  persona: DragPersona | "all";
  style: DragStyle | "all";
  includeHaus: boolean;
}

const FIRST_NAMES: Record<DragPersona, Record<DragStyle, readonly string[]>> = {
  Queen: {
    Camp: [
      "Trixie", "Bambi", "Peaches", "Lola", "Dolly", "Bubbles", "Kitty", "Mimi",
      "Sissy", "Fifi", "Gigi", "Pippa", "Cupcake", "Cherry", "Taffy", "Sparkle",
    ],
    Glamour: [
      "Valentina", "Seraphina", "Violetta", "Celeste", "Giselle", "Anastasia",
      "Evangeline", "Ophelia", "Veronica", "Camille", "Vivienne", "Genevieve",
      "Isabella", "Bianca", "Tatiana", "Chanel",
    ],
    Punny: [
      "Anita", "Ivana", "Eileen", "Ella", "Paige", "Sue", "Penny", "Mona",
      "Tessa", "Polly", "Rhoda", "Nora", "Wanda", "Bea", "Carrie", "Dinah",
    ],
    Edgy: [
      "Raven", "Vesper", "Nyx", "Lilith", "Scarlett", "Sable", "Electra", "Vex",
      "Tempest", "Belladonna", "Jezebel", "Crimson", "Roxy", "Xena", "Zara", "Kobra",
    ],
    Pageant: [
      "Dominique", "Monique", "Chantelle", "Desiree", "Aaliyah", "Diamond",
      "Tiffany", "Krystal", "Shanel", "Angelique", "Felicia", "Savannah",
      "Victoria", "Sasha", "Naomi", "Aurelia",
    ],
  },
  King: {
    Camp: [
      "Johnny", "Ricky", "Bucky", "Sparky", "Disco", "Rocky", "Chaz", "Skippy",
      "Elvis", "Fabio", "Rocco", "Sunny", "Ziggy", "Teddy", "Buster", "Toby",
    ],
    Glamour: [
      "Julian", "Dante", "Sebastian", "Lorenzo", "Casanova", "Orlando",
      "Fabian", "Alistair", "Raphael", "Sterling", "Maximilian", "Vincenzo",
      "Armand", "Lucien", "Romeo", "Bastian",
    ],
    Punny: [
      "Justin", "Phil", "Hugh", "Barry", "Jack", "Artie", "Ben", "Chris",
      "Dick", "Gene", "Harry", "Lou", "Max", "Neil", "Otto", "Will",
    ],
    Edgy: [
      "Blade", "Axel", "Viper", "Jagger", "Damien", "Knox", "Maverick", "Razor",
      "Diesel", "Slade", "Rogue", "Talon", "Cinder", "Draven", "Ryder", "Ozzy",
    ],
    Pageant: [
      "Donovan", "Derrick", "Reginald", "Marquis", "Kensington", "Trey",
      "Preston", "Kameron", "Bryson", "Devin", "Darius", "Gideon",
      "Hendrix", "Kingston", "Quentin", "Vaughn",
    ],
  },
  Royalty: {
    Camp: [
      "Pixie", "Fizz", "Jubilee", "Confetti", "Velvet", "Glitter", "Moxie", "Dazzle",
      "Zuzu", "Poppy", "Tinsel", "Bling", "Pizzazz", "Razzle", "Wink", "Snazzy",
    ],
    Glamour: [
      "Sovereign", "Lumiere", "Solstice", "Aurelia", "Chateau", "Vogue", "Mirage",
      "Bijou", "Couture", "Etoile", "Monarch", "Velour", "Satin", "Noir", "Caviar", "Champagne",
    ],
    Punny: [
      "Robin", "Sam", "Alex", "Taylor", "Casey", "Jordan", "Morgan", "Riley",
      "Jamie", "Avery", "Quinn", "Skyler", "Frankie", "Charlie", "Drew", "Pat",
    ],
    Edgy: [
      "Onyx", "Phantom", "Chaos", "Obsidian", "Venom", "Eclipse", "Riot", "Vortex",
      "Shadow", "Fury", "Anarchy", "Hex", "Cinder", "Banshee", "Havoc", "Zero",
    ],
    Pageant: [
      "Majesty", "Regal", "Crown", "Imperial", "Duchess", "Emperor", "Prestige", "Dynasty",
      "Legacy", "Icon", "Opulence", "Triumph", "Sterling", "Noble", "Scepter", "Tiara",
    ],
  },
};

const LAST_NAMES: Record<DragStyle, readonly string[]> = {
  Camp: [
    "Boom-Boom", "Fizzle", "Sprinkles", "McFluff", "Bananarama", "Tinsel",
    "Wiggles", "Pizzazz", "Gigglefit", "Sparkleton", "Buttercup", "Sassafras",
    "Kaboom", "Doodle", "Twinkletoes", "Jukebox", "Balloons", "Disco",
  ],
  Glamour: [
    "DeVille", "LaRue", "Saint-Clair", "Von Teese", "Delacroix", "Montague",
    "Bellucci", "Versace", "Dupont", "Vandenberg", "L'Amour", "Beaumont",
    "D'Angelo", "Cartier", "Fontaine", "Marchetti", "Valentino", "Riviera",
  ],
  Punny: [
    "Napp", "Drink", "Over", "Vator", "Turner", "Preme", "Drop", "Lott",
    "Conda", "Knees", "Mansion", "More", "Stage", "Slay", "Fabulous",
    "Drama", "Wig", "Heels",
  ],
  Edgy: [
    "Vicious", "Nightshade", "Sinclair", "Blackwood", "Venom", "Riot",
    "Cross", "Thorne", "Vexx", "Razor", "Darkmore", "Stiletto",
    "Shadow", "Hexx", "Steel", "Reaper", "Fang", "Voltage",
  ],
  Pageant: [
    "Dupree", "O'Hara", "Edwards", "Brooks", "Davenport", "Montrese",
    "St. James", "Michaels", "Andrews", "Chambers", "Colby", "Royale",
    "Diamond", "Monroe", "Sterling", "Vance", "DeVore", "Leigh",
  ],
};

const HAUS_NAMES: Record<DragStyle, readonly string[]> = {
  Camp: [
    "Haus of Confetti",
    "House of Technicolor",
    "Haus of Extra",
    "House of Rhinestone",
    "Haus of Campfire",
    "House of Glitterbomb",
  ],
  Glamour: [
    "Maison Velour",
    "House of Champagne",
    "Haus of Couture",
    "House of Stardust",
    "Maison Lumière",
    "House of Silk & Gold",
  ],
  Punny: [
    "Haus of Punchlines",
    "House of Wordplay",
    "Haus of Mic Drop",
    "House of Double Take",
    "Haus of Shade & Wit",
    "House of Comedy",
  ],
  Edgy: [
    "Haus of Neon Noir",
    "House of Velvet Dagger",
    "Haus of Afterhours",
    "House of Rebel Chrome",
    "Haus of Midnight",
    "House of Electric Riot",
  ],
  Pageant: [
    "House of Crown",
    "Haus of Dynasty",
    "House of Legacy",
    "Haus of Opulence",
    "House of Sovereign",
    "Haus of Tiara",
  ],
};

const STYLE_VIBES: Record<DragStyle, readonly string[]> = {
  Camp: [
    "Big hair, bigger props, and comedy lip-syncs that bring down the house.",
    "Over-the-top cartoon glamour with punchy reveals and fearless color.",
    "Pure theatrical chaos—equal parts vintage sitcom and disco fever dream.",
  ],
  Glamour: [
    "Old-Hollywood silhouettes, floor-sweeping gowns, and effortless spotlight poise.",
    "High-fashion editorial energy built for red carpets and dramatic ballrooms.",
    "Dripping in crystals, velvet gloves, and timeless Parisian cabaret allure.",
  ],
  Punny: [
    "Razor-sharp wordplay that gets a laugh before the first beat even drops.",
    "Host-with-the-most banter, clever double-entendres, and effortless crowd work.",
    "Playful, memorable, and tailor-made for marquee posters and brunch mics.",
  ],
  Edgy: [
    "Punk leather, neon eyeliner, and high-voltage rock-and-roll stage presence.",
    "Club-kid silhouettes, gothic drama, and unapologetic alt-drag attitude.",
    "Dark, sleek, and electric—built for late-night underground runways.",
  ],
  Pageant: [
    "Immaculate gowns, precision choreography, and crowned main-stage polish.",
    "Regal poise, dazzling talent numbers, and unmistakable winner energy.",
    "Classic ballroom prestige with show-stopping elegance from head to heel.",
  ],
};

function pick<T>(arr: readonly T[], rng: () => number): T {
  return arr[Math.floor(rng() * arr.length)];
}

export function getDragNameComboCount(): number {
  let total = 0;
  for (const persona of DRAG_PERSONAS) {
    for (const style of DRAG_STYLES) {
      const firsts = FIRST_NAMES[persona][style].length;
      const lasts = LAST_NAMES[style].length;
      const hauses = HAUS_NAMES[style].length;
      total += firsts * lasts * hauses;
    }
  }
  return total;
}

export function generateDragNameBatch(
  filters: DragNameFilters,
  count: number,
  usedKeys: readonly string[] = [],
  noRepeat = true,
  rng: () => number = Math.random,
): { drawn: DragNameResult[]; nextUsed: string[] } {
  const personaPool: readonly DragPersona[] =
    filters.persona === "all" ? DRAG_PERSONAS : [filters.persona];
  const stylePool: readonly DragStyle[] =
    filters.style === "all" ? DRAG_STYLES : [filters.style];

  const usedSet = new Set(noRepeat ? usedKeys : []);
  const drawn: DragNameResult[] = [];
  const nextUsed = [...usedKeys];

  let attempts = 0;
  const maxAttempts = Math.max(count * 30, 120);

  while (drawn.length < count && attempts < maxAttempts) {
    attempts++;
    const persona = pick(personaPool, rng);
    const style = pick(stylePool, rng);
    const first = pick(FIRST_NAMES[persona][style], rng);
    const last = pick(LAST_NAMES[style], rng);
    const name = `${first} ${last}`;
    const key = name.toLowerCase();

    if (noRepeat && usedSet.has(key)) continue;

    const haus = pick(HAUS_NAMES[style], rng);
    const vibe = pick(STYLE_VIBES[style], rng);
    const fullName = filters.includeHaus ? `${name} (${haus})` : name;

    usedSet.add(key);
    nextUsed.push(key);
    drawn.push({
      id: `${key.replace(/[^a-z0-9]+/g, "-")}-${drawn.length}`,
      name,
      persona,
      style,
      haus,
      vibe,
      fullName,
    });
  }

  // Fallback if pool exhausted under noRepeat
  while (drawn.length < count) {
    const persona = pick(personaPool, rng);
    const style = pick(stylePool, rng);
    const first = pick(FIRST_NAMES[persona][style], rng);
    const last = pick(LAST_NAMES[style], rng);
    const name = `${first} ${last}`;
    const haus = pick(HAUS_NAMES[style], rng);
    const vibe = pick(STYLE_VIBES[style], rng);
    drawn.push({
      id: `fallback-${drawn.length}-${Math.floor(rng() * 10000)}`,
      name,
      persona,
      style,
      haus,
      vibe,
      fullName: filters.includeHaus ? `${name} (${haus})` : name,
    });
  }

  return { drawn, nextUsed };
}

export function formatDragCopyText(
  items: readonly DragNameResult[],
  includeHaus: boolean,
): string {
  return items
    .map((item) => (includeHaus ? `${item.name} — ${item.haus}` : item.name))
    .join("\n");
}

export const INITIAL_DRAG_NAMES: readonly DragNameResult[] = [
  {
    id: "valentina-deville-0",
    name: "Valentina DeVille",
    persona: "Queen",
    style: "Glamour",
    haus: "Maison Velour",
    vibe: STYLE_VIBES.Glamour[0],
    fullName: "Valentina DeVille (Maison Velour)",
  },
  {
    id: "anita-napp-1",
    name: "Anita Napp",
    persona: "Queen",
    style: "Punny",
    haus: "Haus of Punchlines",
    vibe: STYLE_VIBES.Punny[0],
    fullName: "Anita Napp (Haus of Punchlines)",
  },
  {
    id: "johnny-kaboom-2",
    name: "Johnny Kaboom",
    persona: "King",
    style: "Camp",
    haus: "Haus of Confetti",
    vibe: STYLE_VIBES.Camp[0],
    fullName: "Johnny Kaboom (Haus of Confetti)",
  },
  {
    id: "raven-nightshade-3",
    name: "Raven Nightshade",
    persona: "Queen",
    style: "Edgy",
    haus: "Haus of Neon Noir",
    vibe: STYLE_VIBES.Edgy[0],
    fullName: "Raven Nightshade (Haus of Neon Noir)",
  },
  {
    id: "donovan-dupree-4",
    name: "Donovan Dupree",
    persona: "King",
    style: "Pageant",
    haus: "House of Crown",
    vibe: STYLE_VIBES.Pageant[0],
    fullName: "Donovan Dupree (House of Crown)",
  },
  {
    id: "lumiere-st-james-5",
    name: "Lumiere St. James",
    persona: "Royalty",
    style: "Glamour",
    haus: "Maison Lumière",
    vibe: STYLE_VIBES.Glamour[1],
    fullName: "Lumiere St. James (Maison Lumière)",
  },
];
