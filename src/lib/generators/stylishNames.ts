import { convertSocialFont } from "./socialFonts";
import { graphemeCount } from "./freeFireNames";

export { graphemeCount };

export type StylishCategory =
  | "all"
  | "gaming"
  | "ff-bgmi"
  | "instagram"
  | "aesthetic"
  | "minimal"
  | "clan";

export const STYLISH_CATEGORIES: readonly { id: StylishCategory; label: string }[] = [
  { id: "all", label: "All (44)" },
  { id: "gaming", label: "Gaming & Pro" },
  { id: "ff-bgmi", label: "Free Fire & BGMI" },
  { id: "instagram", label: "Instagram Bio" },
  { id: "aesthetic", label: "Aesthetic & Cute" },
  { id: "minimal", label: "Minimal & Clean" },
  { id: "clan", label: "Clan & Squad" },
] as const;

export type PlatformLimit = {
  id: "freefire" | "pubg" | "instagram";
  label: string;
  limit: number;
};

export const PLATFORM_LIMITS: readonly PlatformLimit[] = [
  { id: "freefire", label: "Free Fire", limit: 12 },
  { id: "pubg", label: "PUBG / BGMI", limit: 14 },
  { id: "instagram", label: "Instagram", limit: 30 },
] as const;

export type SymbolFrame = {
  id: string;
  label: string;
  left: string;
  right: string;
};

export const SYMBOL_FRAMES: readonly SymbolFrame[] = [
  { id: "auto", label: "Default frames", left: "", right: "" },
  { id: "none", label: "Plain", left: "", right: "" },
  { id: "wings", label: "꧁༒…༒꧂", left: "꧁༒", right: "༒꧂" },
  { id: "star-slash", label: "★彡…彡★", left: "★彡", right: "彡★" },
  { id: "brackets", label: "『…』", left: "『", right: "』" },
  { id: "flower", label: "✿…✿", left: "✿", right: "✿" },
  { id: "bolt", label: "⚡…⚡", left: "⚡", right: "⚡" },
  { id: "sweaty", label: "×͜×…亗", left: "×͜×", right: "亗" },
  { id: "crown", label: "♛…♛", left: "♛", right: "♛" },
  { id: "moon", label: "☾…☽", left: "☾", right: "☽" },
  { id: "heart", label: "♡…♡", left: "♡", right: "♡" },
  { id: "corner", label: "【…】", left: "【", right: "】" },
  { id: "smiley", label: "ツ…ツ", left: "ツ", right: "ツ" },
] as const;

export const CLAN_TAG_PRESETS: readonly string[] = [
  "",
  "ᵀᴹ",
  "ᴹⱽᴾ",
  "ᴳᴳ",
  "亗",
  "PRO",
  "YT",
  "VIP",
  "OG",
] as const;

export type StylishTemplate = {
  id: string;
  name: string;
  category: Exclude<StylishCategory, "all">;
  fontId: string;
  left: string;
  right: string;
  defaultTag?: string;
};

export const STYLISH_TEMPLATES: readonly StylishTemplate[] = [
  // Gaming & Pro (8)
  { id: "pro-wings", name: "Winged Pro", category: "gaming", fontId: "bold-sans", left: "꧁༒", right: "༒꧂" },
  { id: "pro-star-slash", name: "Star Slash", category: "gaming", fontId: "bold-italic", left: "★彡", right: "彡★" },
  { id: "pro-bolt", name: "Thunder Strike", category: "gaming", fontId: "fraktur", left: "⚡", right: "⚡" },
  { id: "pro-boss", name: "Apex Boss", category: "gaming", fontId: "gothic", left: "♛", right: "亗" },
  { id: "pro-cyber", name: "Cyber Brackets", category: "gaming", fontId: "monospace", left: "『", right: "』" },
  { id: "pro-dark-moon", name: "Night Stalker", category: "gaming", fontId: "double-struck", left: "☾", right: "☽" },
  { id: "pro-heavy", name: "Heavy Edge", category: "gaming", fontId: "bold-serif", left: "◥", right: "◤" },
  { id: "pro-x", name: "Crossfire", category: "gaming", fontId: "squares-dark", left: "×", right: "×" },

  // Free Fire & BGMI (8)
  { id: "ff-king", name: "FF Legend", category: "ff-bgmi", fontId: "bold-sans", left: "꧁༒★", right: "★༒꧂" },
  { id: "ff-sweaty", name: "Sweaty One-Tap", category: "ff-bgmi", fontId: "bold-italic", left: "×͜×", right: "亗" },
  { id: "ff-raider", name: "BGMI Raider", category: "ff-bgmi", fontId: "small-caps", left: "么", right: "么" },
  { id: "ff-smile", name: "Classic Smiley", category: "ff-bgmi", fontId: "fraktur", left: "★", right: "ツ" },
  { id: "ff-sniper", name: "Scope Lock", category: "ff-bgmi", fontId: "double-struck", left: "〆", right: "〆" },
  { id: "ff-royal", name: "Royal Guard", category: "ff-bgmi", fontId: "bold-serif", left: "꧁", right: "꧂" },
  { id: "ff-ace", name: "Ace Rank", category: "ff-bgmi", fontId: "monospace", left: "【", right: "】" },
  { id: "ff-fury", name: "Fury Blade", category: "ff-bgmi", fontId: "gothic", left: "乂", right: "乂" },

  // Instagram Bio (7)
  { id: "ig-sparkle", name: "Sparkle Bio", category: "instagram", fontId: "cursive", left: "✧･ﾟ", right: "･ﾟ✧" },
  { id: "ig-bold-serif", name: "Editorial Serif", category: "instagram", fontId: "bold-serif", left: "• ", right: " •" },
  { id: "ig-small-caps", name: "Clean Bio Caps", category: "instagram", fontId: "small-caps", left: "— ", right: " —" },
  { id: "ig-freaky", name: "Viral Script", category: "instagram", fontId: "freaky-cursive", left: "⋆", right: "⋆" },
  { id: "ig-italic", name: "Soft Italic", category: "instagram", fontId: "italic-serif", left: "« ", right: " »" },
  { id: "ig-wide", name: "Wide Aesthetic", category: "instagram", fontId: "aesthetic-wide", left: "｜", right: "｜" },
  { id: "ig-underline", name: "Underlined Chic", category: "instagram", fontId: "underline", left: "°", right: "°" },

  // Aesthetic & Cute (8)
  { id: "aes-flower", name: "Blossom Tag", category: "aesthetic", fontId: "cursive", left: "✿", right: "✿" },
  { id: "aes-heart", name: "Sweet Heart", category: "aesthetic", fontId: "bubble", left: "♡", right: "♡" },
  { id: "aes-cloud", name: "Soft Cloud", category: "aesthetic", fontId: "preppy", left: "☁ ", right: " ☁" },
  { id: "aes-petal", name: "Petal Crown", category: "aesthetic", fontId: "freaky-cursive", left: "❀", right: "❀" },
  { id: "aes-angel", name: "Angel Wings", category: "aesthetic", fontId: "sparkle", left: "ʚ", right: "ɞ" },
  { id: "aes-moon", name: "Dreamy Moon", category: "aesthetic", fontId: "italic-serif", left: "☾˙", right: "˙☽" },
  { id: "aes-ribbon", name: "Ribbon Bow", category: "aesthetic", fontId: "bubble-dark", left: "❥", right: "❥" },
  { id: "aes-star", name: "Starlight", category: "aesthetic", fontId: "small-caps", left: "₊˚", right: "˚₊" },

  // Minimal & Clean (6)
  { id: "min-dot", name: "Dot Framed", category: "minimal", fontId: "small-caps", left: "·", right: "·" },
  { id: "min-sans", name: "Clean Bold", category: "minimal", fontId: "bold-sans", left: "", right: "" },
  { id: "min-mono", name: "Mono Tag", category: "minimal", fontId: "monospace", left: "[", right: "]" },
  { id: "min-tiny", name: "Tiny Super", category: "minimal", fontId: "tiny", left: "", right: "" },
  { id: "min-strike", name: "Strike Line", category: "minimal", fontId: "strikethrough", left: "", right: "" },
  { id: "min-diamond", name: "Diamond Minimal", category: "minimal", fontId: "double-struck", left: "◇ ", right: " ◇" },

  // Clan & Squad (7)
  { id: "clan-tm", name: "Trademark Squad", category: "clan", fontId: "bold-sans", left: "ᵀᴹ", right: "亗", defaultTag: "ᵀᴹ" },
  { id: "clan-mvp", name: "MVP Leader", category: "clan", fontId: "bold-italic", left: "ᴹⱽᴾ", right: "★", defaultTag: "ᴹⱽᴾ" },
  { id: "clan-gg", name: "GG Crew", category: "clan", fontId: "small-caps", left: "ᴳᴳ", right: "ツ", defaultTag: "ᴳᴳ" },
  { id: "clan-elite", name: "Elite Bracket", category: "clan", fontId: "gothic", left: "『", right: "』", defaultTag: "PRO" },
  { id: "clan-vanguard", name: "Vanguard Wing", category: "clan", fontId: "fraktur", left: "꧁", right: "꧂", defaultTag: "VIP" },
  { id: "clan-box", name: "Boxed Tag", category: "clan", fontId: "squares", left: "【", right: "】", defaultTag: "OG" },
  { id: "clan-flash", name: "Flash Roster", category: "clan", fontId: "bold-serif", left: "⚡", right: "⚡", defaultTag: "YT" },
] as const;

const ROTATION_FONTS = [
  "bold-sans",
  "small-caps",
  "fraktur",
  "gothic",
  "cursive",
  "freaky-cursive",
  "bold-serif",
  "bold-italic",
  "double-struck",
  "monospace",
  "bubble",
  "bubble-dark",
  "italic-serif",
  "aesthetic-wide",
  "preppy",
  "squares",
  "squares-dark",
] as const;

export const STYLISH_RANDOM_IDEAS: Record<StylishCategory, readonly string[]> = {
  all: ["Shadow", "Luna", "Viper", "Nova", "Apex", "Mochi", "Phantom", "Kira", "Blaze", "Aura"],
  gaming: ["Shadow", "Viper", "Phantom", "Titan", "Blaze", "Ghost", "Onyx", "Storm", "Wolf", "Zero"],
  "ff-bgmi": ["OneTap", "Sniper", "Clutch", "Reaper", "Killer", "Venom", "Ragnar", "Shiva", "SniperX", "Chaos"],
  instagram: ["Dreamer", "Creator", "Vibes", "Velvet", "Solace", "Muse", "Golden", "Wild", "Sora", "Bloom"],
  aesthetic: ["Mochi", "Luna", "Peaches", "Petal", "Cloudy", "Honey", "Starry", "Willow", "Neko", "Sakura"],
  minimal: ["Zen", "Echo", "Ash", "Sol", "Halo", "Koi", "Luxe", "Mint", "Noir", "Pure"],
  clan: ["Apex", "Hydra", "Vortex", "Legion", "Reign", "Kaos", "NovaX", "Fury", "Rift", "Elite"],
};

export type StylishNameResult = {
  id: string;
  label: string;
  category: Exclude<StylishCategory, "all">;
  text: string;
  length: number;
  fitsFreeFire: boolean;
  fitsPubg: boolean;
  fitsInstagram: boolean;
};

export type GenerateStylishOptions = {
  input: string;
  category?: StylishCategory;
  frameId?: string;
  clanTag?: string;
  tagPosition?: "prefix" | "suffix";
  shuffle?: number;
};

function applyFont(base: string, fontId: string, shuffle: number): string {
  if (shuffle === 0) return convertSocialFont(base, fontId);
  const idx = ROTATION_FONTS.indexOf(fontId as (typeof ROTATION_FONTS)[number]);
  const nextFont =
    idx >= 0
      ? ROTATION_FONTS[(idx + shuffle) % ROTATION_FONTS.length]
      : ROTATION_FONTS[shuffle % ROTATION_FONTS.length];
  return convertSocialFont(base, nextFont);
}

export function generateStylishNames({
  input,
  category = "all",
  frameId = "auto",
  clanTag = "",
  tagPosition = "prefix",
  shuffle = 0,
}: GenerateStylishOptions): StylishNameResult[] {
  const base = input.trim();
  if (!base) return [];

  const frameOverride =
    frameId !== "auto" ? SYMBOL_FRAMES.find((f) => f.id === frameId) : undefined;
  const customTag = clanTag.trim();

  const pool =
    category === "all"
      ? STYLISH_TEMPLATES
      : STYLISH_TEMPLATES.filter((t) => t.category === category);

  const results: StylishNameResult[] = [];
  const seen = new Set<string>();

  for (let i = 0; i < pool.length; i++) {
    const tpl = pool[i];
    const styledBase = applyFont(base, tpl.fontId, shuffle);
    const activeTag = customTag || (tpl.defaultTag && category === "clan" ? "" : "");
    const tagged = activeTag
      ? tagPosition === "prefix"
        ? `${activeTag} ${styledBase}`
        : `${styledBase} ${activeTag}`
      : styledBase;

    const left = frameOverride ? frameOverride.left : tpl.left;
    const right = frameOverride ? frameOverride.right : tpl.right;
    let text = `${left}${tagged}${right}`;

    // If frame override creates a duplicate across templates that shared a font after shuffle,
    // keep the output unique by preserving the original font ID on collision.
    if (seen.has(text)) {
      const alt = convertSocialFont(base, ROTATION_FONTS[(i + shuffle + 3) % ROTATION_FONTS.length]);
      const altTagged = activeTag
        ? tagPosition === "prefix"
          ? `${activeTag} ${alt}`
          : `${alt} ${activeTag}`
        : alt;
      text = `${left}${altTagged}${right}`;
    }

    seen.add(text);
    const length = graphemeCount(text);

    results.push({
      id: tpl.id,
      label: tpl.name,
      category: tpl.category,
      text,
      length,
      fitsFreeFire: length <= 12,
      fitsPubg: length <= 14,
      fitsInstagram: length <= 30,
    });
  }

  return results;
}

export function formatStylishFavoritesCopyText(items: string[]): string {
  return items.join("\n");
}
