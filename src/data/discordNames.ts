export type DiscordStyle = "Aesthetic" | "Gaming" | "Funny" | "Minimal";
export type DiscordLength = "Short" | "Medium" | "Long";

export interface DiscordNameEntry {
  id: string;
  displayName: string;
  handle: string;
  style: DiscordStyle;
  lengthBucket: DiscordLength;
  hasSymbols: boolean;
  vibe: string;
}

export const DISCORD_STYLES: readonly DiscordStyle[] = [
  "Aesthetic",
  "Gaming",
  "Funny",
  "Minimal",
];

export const DISCORD_LENGTHS: readonly DiscordLength[] = [
  "Short",
  "Medium",
  "Long",
];

const STYLE_WORDS: Record<
  DiscordStyle,
  {
    prefixes: readonly string[];
    suffixes: readonly string[];
    shortStems: readonly string[];
    vibes: readonly string[];
  }
> = {
  Aesthetic: {
    prefixes: [
      "velvet", "lunar", "pastel", "misty", "celestial", "clover", "mochi",
      "ivory", "satin", "dreamy", "lilac", "peony", "starlit", "cloud",
      "amber", "solstice", "sakura", "haze", "aurora", "dewdrop",
    ],
    suffixes: [
      "bloom", "drift", "glow", "petal", "sigh", "echo", "whisper",
      "lullaby", "reverie", "mist", "haven", "charm", "gleam", "velour",
      "meadow", "spark", "solace", "muse", "halo", "skies",
    ],
    shortStems: [
      "lune", "milo", "sora", "kiro", "nyx", "faye", "yuzu", "mori",
      "ciel", "vivi", "ren", "lyra", "koko", "aura", "noa", "zoe",
    ],
    vibes: [
      "Soft pastel profile & cozy server aesthetic",
      "Dreamy lo-fi vibes for chill study & art servers",
      "Celestial display name with clean readability",
    ],
  },
  Gaming: {
    prefixes: [
      "Shadow", "Apex", "Hyper", "Vortex", "Cyber", "Phantom", "Nova",
      "Rogue", "Turbo", "Clutch", "Pixel", "Glitch", "Neon", "Frost",
      "Blitz", "Titan", "Venom", "Strike", "Krypton", "Flux",
    ],
    suffixes: [
      "Viper", "Sniper", "Fang", "Reaper", "Pulse", "Drift", "Knight",
      "Raider", "Specter", "Slayer", "Core", "Byte", "Runner", "Wolf",
      "Hawk", "Spark", "Force", "Blade", "Prime", "Ace",
    ],
    shortStems: [
      "Krix", "Vex", "Zyn", "Jett", "Raze", "Onyx", "Koda", "Dax",
      "Fury", "Nero", "Bolt", "Trix", "Pyro", "Zero", "Zed", "Riot",
    ],
    vibes: [
      "Clean esports-ready tag for ranked lobbies",
      "High-impact gamer handle for FPS & co-op squads",
      "Crisp clan-friendly name built for voice channels",
    ],
  },
  Funny: {
    prefixes: [
      "Lagging", "Caffeinated", "Sleepy", "Soggy", "Chaotic", "Suspicious",
      "Accidental", "Toaster", "Bread", "Noodle", "Goblin", "Potato",
      "Crispy", "Wobbly", "Sneaky", "Dramatic", "Budget", "Certified",
      "Unlicensed", "Sarcastic",
    ],
    suffixes: [
      "Waffle", "Gremlin", "Taco", "Penguin", "Duck", "Nugget", "Wizard",
      "Biscuit", "Pickle", "Bandit", "Pigeon", "Burrito", "Moose", "Goose",
      "Hamster", "Llama", "Crouton", "Shrimp", "Yeti", "Turnip",
    ],
    shortStems: [
      "Bork", "Bonk", "Derp", "Honk", "Spud", "Blep", "Chonk", "Mlem",
      "Boop", "Snek", "Yolo", "Noot", "Tofu", "Bean", "Pug", "Loaf",
    ],
    vibes: [
      "Instant icebreaker for friend-group servers",
      "Meme-ready nickname that stands out in voice chat",
      "Playful chaos without crossing server rules",
    ],
  },
  Minimal: {
    prefixes: [
      "mono", "nord", "echo", "zero", "quiet", "slate", "cedar", "ash",
      "linen", "stone", "pine", "moss", "dusk", "reed", "vale", "kestrel",
      "birch", "flint", "cove", "sol",
    ],
    suffixes: [
      "line", "form", "note", "tone", "mark", "field", "craft", "space",
      "shift", "frame", "works", "grid", "arc", "loop", "way", "point",
      "base", "room", "desk", "studio",
    ],
    shortStems: [
      "kai", "ren", "sol", "ash", "leo", "max", "eli", "rio",
      "nori", "sven", "tate", "finn", "jude", "wren", "gray", "cole",
    ],
    vibes: [
      "Ultra-clean modern handle for dev & creator servers",
      "Understated lowercase style with zero clutter",
      "Timeless minimalist tag that looks sharp anywhere",
    ],
  },
};

const SYMBOL_DECORATORS: Record<DiscordStyle, readonly [string, string][]> = {
  Aesthetic: [
    ["✧ ", " ✧"],
    ["⋆ ", " ⋆"],
    ["☾ ", " ☽"],
    ["♡ ", " ♡"],
    ["˚₊· ", " ·₊˚"],
    ["✿ ", " ✿"],
  ],
  Gaming: [
    ["⚡", "⚡"],
    ["「", "」"],
    ["『", "』"],
    ["★ ", " ★"],
    ["彡", "彡"],
    ["[", "]"],
  ],
  Funny: [
    ["", " ツ"],
    ["(", ")"],
    ["~ ", " ~"],
    ["★ ", ""],
    ["", " ඞ"],
    ["«", "»"],
  ],
  Minimal: [
    ["· ", " ·"],
    ["/ ", ""],
    ["— ", ""],
    ["• ", ""],
    ["", " ·"],
    ["[", "]"],
  ],
};

/**
 * Converts any display name into a strictly valid Discord @username:
 * 2–32 chars, lowercase a-z, 0-9, single `.` or `_`, no leading/trailing `.` or `..`.
 */
export function toDiscordHandle(raw: string, fallbackTag = ""): string {
  const ascii = raw
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9._]+/g, "_")
    .replace(/\.{2,}/g, ".")
    .replace(/_{2,}/g, "_")
    .replace(/^[._]+|[._]+$/g, "");

  let handle = ascii || "user";
  if (fallbackTag && handle.length + fallbackTag.length + 1 <= 32) {
    handle = `${handle}${fallbackTag}`;
  }
  handle = handle.replace(/\.{2,}/g, ".").replace(/^[._]+|[._]+$/g, "");
  if (handle.length < 2) handle = `${handle}01`;
  return handle.slice(0, 32);
}

export function classifyDiscordLength(name: string): DiscordLength {
  const len = [...name].length;
  if (len <= 10) return "Short";
  if (len <= 18) return "Medium";
  return "Long";
}

function pick<T>(arr: readonly T[], rng: () => number): T {
  return arr[Math.floor(rng() * arr.length)];
}

function capitalize(str: string): string {
  if (!str) return "";
  return str[0].toUpperCase() + str.slice(1);
}

export interface DiscordFilter {
  style: DiscordStyle | "all";
  length: DiscordLength | "all";
  symbols: boolean;
  keyword: string;
}

export function generateDiscordBatch(
  filter: DiscordFilter,
  count: number,
  usedKeys: readonly string[],
  noRepeat: boolean,
  rng: () => number = Math.random,
): { drawn: DiscordNameEntry[]; nextUsed: string[] } {
  const usedSet = new Set(noRepeat ? usedKeys : []);
  const drawn: DiscordNameEntry[] = [];
  const cleanKw = filter.keyword.trim().replace(/[^a-zA-Z0-9 _-]/g, "").slice(0, 12);
  let attempts = 0;
  const maxAttempts = count * 30;

  while (drawn.length < count && attempts < maxAttempts) {
    attempts++;
    const style = filter.style === "all" ? pick(DISCORD_STYLES, rng) : filter.style;
    const targetLen = filter.length === "all" ? pick(DISCORD_LENGTHS, rng) : filter.length;
    const bank = STYLE_WORDS[style];

    let core = "";
    if (cleanKw) {
      const kwFormatted = style === "Minimal" || style === "Aesthetic" ? cleanKw.toLowerCase() : capitalize(cleanKw);
      if (targetLen === "Short") {
        const tag = String(Math.floor(rng() * 89) + 10);
        core = kwFormatted.length <= 7 ? `${kwFormatted}${tag}` : kwFormatted;
      } else if (targetLen === "Medium") {
        const partner = rng() > 0.5 ? pick(bank.prefixes, rng) : pick(bank.suffixes, rng);
        const sep = style === "Minimal" ? "." : style === "Aesthetic" ? " " : "";
        core = rng() > 0.5 ? `${kwFormatted}${sep}${partner}` : `${partner}${sep}${kwFormatted}`;
      } else {
        const p = pick(bank.prefixes, rng);
        const s = pick(bank.suffixes, rng);
        const sep = style === "Minimal" ? "_" : " ";
        core = `${p}${sep}${kwFormatted}${sep}${s}`;
      }
    } else if (targetLen === "Short") {
      const stem = pick(bank.shortStems, rng);
      const addNum = rng() > 0.55 ? String(Math.floor(rng() * 90) + 10) : "";
      core = `${stem}${addNum}`;
    } else if (targetLen === "Medium") {
      const p = pick(bank.prefixes, rng);
      const s = pick(bank.suffixes, rng);
      const sep = style === "Minimal" ? "." : style === "Aesthetic" ? " " : "";
      core = `${p}${sep}${s}`;
    } else {
      const p = pick(bank.prefixes, rng);
      const s = pick(bank.suffixes, rng);
      const extra = pick(bank.shortStems, rng);
      const sep = style === "Minimal" ? "_" : " ";
      core = `${p}${sep}${s}${sep}${extra}`;
    }

    let displayName = core.trim();
    if (filter.symbols) {
      const [left, right] = pick(SYMBOL_DECORATORS[style], rng);
      const decorated = `${left}${displayName}${right}`;
      if ([...decorated].length <= 32) {
        displayName = decorated;
      }
    }

    if ([...displayName].length > 32) {
      displayName = [...displayName].slice(0, 32).join("").trim();
    }

    // Enforce target length bucket when explicitly requested (with graceful fallback on keyword)
    const bucket = classifyDiscordLength(displayName);
    if (filter.length !== "all" && !cleanKw && bucket !== filter.length && attempts < maxAttempts - count * 4) {
      continue;
    }

    const dedupeKey = displayName.toLowerCase();
    if (usedSet.has(dedupeKey)) continue;
    usedSet.add(dedupeKey);

    const handleSuffix = style === "Gaming" && rng() > 0.6 ? `_${Math.floor(rng() * 90) + 10}` : "";
    const handle = toDiscordHandle(core, handleSuffix);

    drawn.push({
      id: `dc-${handle}-${drawn.length}-${attempts}`,
      displayName,
      handle,
      style,
      lengthBucket: bucket,
      hasSymbols: filter.symbols,
      vibe: pick(bank.vibes, rng),
    });
  }

  return {
    drawn,
    nextUsed: [...usedSet],
  };
}

export const INITIAL_DISCORD_NAMES: readonly DiscordNameEntry[] = [
  {
    id: "dc-init-1",
    displayName: "✧ velvet bloom ✧",
    handle: "velvet_bloom",
    style: "Aesthetic",
    lengthBucket: "Medium",
    hasSymbols: true,
    vibe: "Soft pastel profile & cozy server aesthetic",
  },
  {
    id: "dc-init-2",
    displayName: "⚡ShadowViper⚡",
    handle: "shadowviper_42",
    style: "Gaming",
    lengthBucket: "Medium",
    hasSymbols: true,
    vibe: "Clean esports-ready tag for ranked lobbies",
  },
  {
    id: "dc-init-3",
    displayName: "LaggingWaffle ツ",
    handle: "laggingwaffle",
    style: "Funny",
    lengthBucket: "Medium",
    hasSymbols: true,
    vibe: "Instant icebreaker for friend-group servers",
  },
  {
    id: "dc-init-4",
    displayName: "· nord.line ·",
    handle: "nord.line",
    style: "Minimal",
    lengthBucket: "Medium",
    hasSymbols: true,
    vibe: "Ultra-clean modern handle for dev & creator servers",
  },
  {
    id: "dc-init-5",
    displayName: "☾ starlit echo ☽",
    handle: "starlit_echo",
    style: "Aesthetic",
    lengthBucket: "Medium",
    hasSymbols: true,
    vibe: "Dreamy lo-fi vibes for chill study & art servers",
  },
  {
    id: "dc-init-6",
    displayName: "「ApexPulse」",
    handle: "apexpulse",
    style: "Gaming",
    lengthBucket: "Medium",
    hasSymbols: true,
    vibe: "High-impact gamer handle for FPS & co-op squads",
  },
  {
    id: "dc-init-7",
    displayName: "CaffeinatedDuck ツ",
    handle: "caffeinatedduck",
    style: "Funny",
    lengthBucket: "Medium",
    hasSymbols: true,
    vibe: "Meme-ready nickname that stands out in voice chat",
  },
  {
    id: "dc-init-8",
    displayName: "· ash.form ·",
    handle: "ash.form",
    style: "Minimal",
    lengthBucket: "Medium",
    hasSymbols: true,
    vibe: "Understated lowercase style with zero clutter",
  },
];

export function formatDiscordCopyText(entries: readonly DiscordNameEntry[]): string {
  return entries
    .map((e) => `${e.displayName} (@${e.handle}) — ${e.style}`)
    .join("\n");
}
