export const MAX_SOCIAL_FONT_LENGTH = 80;

export type SocialFontCategory = "all" | "bio" | "username" | "captions";

export interface SocialFontStyle {
  id: string;
  label: string;
  categories: readonly Exclude<SocialFontCategory, "all">[];
  featuredOn?: "freaky" | "instagram" | "both";
}

export const SOCIAL_FONT_CATEGORIES: readonly { id: SocialFontCategory; label: string }[] = [
  { id: "all", label: "All styles" },
  { id: "bio", label: "Bio" },
  { id: "username", label: "Username" },
  { id: "captions", label: "Captions" },
];

export const SOCIAL_FONT_STYLES: readonly SocialFontStyle[] = [
  { id: "freaky-cursive", label: "Freaky Cursive (Bold Script)", categories: ["bio", "captions"], featuredOn: "freaky" },
  { id: "cursive", label: "Classic Cursive", categories: ["bio", "captions"], featuredOn: "both" },
  { id: "gothic", label: "Bold Gothic / Fraktur", categories: ["bio", "username", "captions"], featuredOn: "freaky" },
  { id: "fraktur", label: "Old English Fraktur", categories: ["bio", "captions"], featuredOn: "freaky" },
  { id: "bold-serif", label: "Bold Serif", categories: ["bio", "username", "captions"], featuredOn: "instagram" },
  { id: "bold-sans", label: "Bold Sans", categories: ["bio", "username", "captions"], featuredOn: "instagram" },
  { id: "italic-serif", label: "Italic Serif", categories: ["bio", "captions"], featuredOn: "instagram" },
  { id: "bold-italic", label: "Bold Italic", categories: ["bio", "captions"], featuredOn: "both" },
  { id: "small-caps", label: "Small Caps", categories: ["bio", "username"], featuredOn: "instagram" },
  { id: "bubble", label: "Bubble Letters", categories: ["bio", "username"], featuredOn: "both" },
  { id: "bubble-dark", label: "Dark Bubble", categories: ["bio", "username"], featuredOn: "both" },
  { id: "aesthetic-wide", label: "Aesthetic Wide", categories: ["bio", "captions"], featuredOn: "instagram" },
  { id: "double-struck", label: "Double-Struck", categories: ["bio", "username", "captions"], featuredOn: "both" },
  { id: "monospace", label: "Typewriter / Mono", categories: ["bio", "username", "captions"], featuredOn: "instagram" },
  { id: "preppy", label: "Preppy / Cute", categories: ["bio", "username"], featuredOn: "instagram" },
  { id: "tiny", label: "Tiny Superscript", categories: ["bio", "username"], featuredOn: "instagram" },
  { id: "squares", label: "Squared Letters", categories: ["username", "bio"], featuredOn: "both" },
  { id: "squares-dark", label: "Dark Squares", categories: ["username", "bio"], featuredOn: "both" },
  { id: "sparkle", label: "Sparkle Script", categories: ["bio", "captions"], featuredOn: "both" },
  { id: "hearts", label: "Heart Spaced", categories: ["bio", "captions"], featuredOn: "instagram" },
  { id: "freaky-spaced", label: "Freaky Spaced", categories: ["bio", "captions"], featuredOn: "freaky" },
  { id: "upside-down", label: "Upside Down", categories: ["captions", "bio"], featuredOn: "freaky" },
  { id: "strikethrough", label: "Strikethrough", categories: ["captions", "bio"], featuredOn: "both" },
  { id: "underline", label: "Underline", categories: ["bio", "captions"], featuredOn: "instagram" },
];

const LOWERCASE = "abcdefghijklmnopqrstuvwxyz";
const UPPERCASE = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const DIGITS = "0123456789";

function buildGlyphMap(
  lowercase: string | number,
  uppercase: string | number = lowercase,
  digits?: string | number,
  exceptions: Record<string, string> = {},
): Map<string, string> {
  const glyphs = new Map<string, string>();
  const ranges = [
    [LOWERCASE, lowercase],
    [UPPERCASE, uppercase],
    [DIGITS, digits],
  ] as const;

  for (const [source, target] of ranges) {
    if (target === undefined) continue;
    const chars = typeof target === "string" ? Array.from(target) : undefined;
    Array.from(source).forEach((ch, i) => {
      const mapped = typeof target === "number" ? String.fromCodePoint(target + i) : chars?.[i];
      if (mapped !== undefined) glyphs.set(ch, mapped);
    });
  }
  for (const [ch, mapped] of Object.entries(exceptions)) glyphs.set(ch, mapped);
  return glyphs;
}

const GLYPH_MAPS = new Map<string, Map<string, string>>([
  ["freaky-cursive", buildGlyphMap(0x1d4ea, 0x1d4d0)],
  [
    "cursive",
    buildGlyphMap(0x1d4b6, 0x1d49c, undefined, {
      B: "ℬ", E: "ℰ", F: "ℱ", H: "ℋ", I: "ℐ", L: "ℒ", M: "ℳ", R: "ℛ", e: "ℯ", g: "ℊ", o: "ℴ",
    }),
  ],
  ["gothic", buildGlyphMap(0x1d586, 0x1d56c)],
  [
    "fraktur",
    buildGlyphMap(0x1d51e, 0x1d504, undefined, {
      C: "ℭ", H: "ℌ", I: "ℑ", R: "ℜ", Z: "ℨ",
    }),
  ],
  ["bold-serif", buildGlyphMap(0x1d41a, 0x1d400, 0x1d7ce)],
  ["bold-sans", buildGlyphMap(0x1d5ee, 0x1d5d4, 0x1d7ec)],
  ["italic-serif", buildGlyphMap(0x1d44e, 0x1d434, undefined, { h: "ℎ" })],
  ["bold-italic", buildGlyphMap(0x1d482, 0x1d468, 0x1d7ce)],
  ["small-caps", buildGlyphMap("ᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘǫʀꜱᴛᴜᴠᴡxʏᴢ")],
  ["bubble", buildGlyphMap(0x24d0, 0x24b6, "⓪①②③④⑤⑥⑦⑧⑨")],
  ["bubble-dark", buildGlyphMap(0x1f150, 0x1f150, "⓿➊➋➌➍➎➏➐➑➒")],
  ["aesthetic-wide", buildGlyphMap(0xff41, 0xff21, 0xff10, { "!": "！", "?": "？", ".": "．", ",": "，", " ": "　" })],
  [
    "double-struck",
    buildGlyphMap(0x1d552, 0x1d538, 0x1d7d8, {
      C: "ℂ", H: "ℍ", N: "ℕ", P: "ℙ", Q: "ℚ", R: "ℝ", Z: "ℤ",
    }),
  ],
  ["monospace", buildGlyphMap(0x1d68a, 0x1d670, 0x1d7f6)],
  ["preppy", buildGlyphMap("αв¢∂єƒgнιנкℓмησρqяѕтυνωχуz")],
  ["tiny", buildGlyphMap("ᵃᵇᶜᵈᵉᶠᵍʰⁱʲᵏˡᵐⁿᵒᵖqʳˢᵗᵘᵛʷˣʸᶻ", undefined, "⁰¹²³⁴⁵⁶⁷⁸⁹")],
  ["squares", buildGlyphMap(0x1f130)],
  ["squares-dark", buildGlyphMap(0x1f170)],
]);

const UPSIDE_DOWN_MAP: Record<string, string> = {
  a: "ɐ", b: "q", c: "ɔ", d: "p", e: "ǝ", f: "ɟ", g: "ƃ", h: "ɥ", i: "ı",
  j: "ɾ", k: "ʞ", l: "l", m: "ɯ", n: "u", o: "o", p: "d", q: "b", r: "ɹ",
  s: "s", t: "ʇ", u: "n", v: "ʌ", w: "ʍ", x: "x", y: "ʎ", z: "z",
  A: "∀", B: "𐐒", C: "Ɔ", D: "◖", E: "Ǝ", F: "Ⅎ", G: "פ", H: "H", I: "I",
  J: "ſ", K: "ʞ", L: "˥", M: "W", N: "N", O: "O", P: "Ԁ", Q: "Ό", R: "ᴚ",
  S: "S", T: "⊥", U: "∩", V: "Λ", W: "M", X: "X", Y: "⅄", Z: "Z",
  "1": "Ɩ", "2": "ᄅ", "3": "Ɛ", "4": "ㄣ", "5": "ϛ", "6": "9", "7": "ㄥ", "8": "8", "9": "6", "0": "0",
  "!": "¡", "?": "¿", ".": "˙", ",": "'", "'": ",", "(": ")", ")": "(", "[": "]", "]": "[",
};

export interface SocialDecoration {
  id: string;
  label: string;
  left: string;
  right: string;
}

export const SOCIAL_DECORATIONS: readonly SocialDecoration[] = [
  { id: "none", label: "No frame", left: "", right: "" },
  { id: "sparkle", label: "Sparkle", left: "₊˚⊹♡ ", right: " ♡⊹˚₊" },
  { id: "stars", label: "Stars", left: "⋆｡°✩ ", right: " ✩°｡⋆" },
  { id: "wings", label: "Wings", left: "꧁ ", right: " ꧂" },
  { id: "brackets", label: "Brackets", left: "『 ", right: " 』" },
  { id: "hearts", label: "Hearts", left: "♡ ", right: " ♡" },
  { id: "flame", label: "Fire", left: "🔥 ", right: " 🔥" },
  { id: "moon", label: "Moon", left: "☾ ", right: " ☽" },
];

export function convertSocialFont(text: string, styleId: string): string {
  const sliced = Array.from(text).slice(0, MAX_SOCIAL_FONT_LENGTH);
  const glyphMap = GLYPH_MAPS.get(styleId);
  if (glyphMap) {
    return sliced.map((ch) => glyphMap.get(ch) ?? ch).join("");
  }

  switch (styleId) {
    case "sparkle": {
      const script = GLYPH_MAPS.get("freaky-cursive")!;
      const body = sliced.map((ch) => script.get(ch) ?? ch).join("");
      return `✨ ${body} ✨`;
    }
    case "hearts":
      return sliced.join("").replace(/[A-Za-z0-9]+/g, (word) => Array.from(word).join("♡"));
    case "freaky-spaced": {
      const script = GLYPH_MAPS.get("freaky-cursive")!;
      return sliced.map((ch) => (ch === " " ? "  " : script.get(ch) ?? ch)).join(" ");
    }
    case "upside-down":
      return sliced
        .map((ch) => UPSIDE_DOWN_MAP[ch] ?? ch)
        .reverse()
        .join("");
    case "strikethrough":
      return sliced.map((ch) => (ch === " " ? " " : `${ch}\u0336`)).join("");
    case "underline":
      return sliced.map((ch) => (ch === " " ? " " : `${ch}\u0332`)).join("");
    default:
      return sliced.join("");
  }
}

export function decorateSocialFont(text: string, decorationId: string): string {
  if (!text.trim()) return "";
  const frame = SOCIAL_DECORATIONS.find((d) => d.id === decorationId);
  return frame ? `${frame.left}${text}${frame.right}` : text;
}

export function getOrderedStylesForMode(mode: "freaky" | "instagram", category: SocialFontCategory = "all"): SocialFontStyle[] {
  const filtered =
    category === "all"
      ? [...SOCIAL_FONT_STYLES]
      : SOCIAL_FONT_STYLES.filter((s) => s.categories.includes(category));

  if (mode === "freaky") {
    const priority = new Set(["freaky-cursive", "gothic", "fraktur", "freaky-spaced", "upside-down", "sparkle", "cursive"]);
    return filtered.sort((a, b) => Number(priority.has(b.id)) - Number(priority.has(a.id)));
  }

  const priority = new Set(["cursive", "bold-serif", "small-caps", "aesthetic-wide", "bold-sans", "bubble", "sparkle", "freaky-cursive"]);
  return filtered.sort((a, b) => Number(priority.has(b.id)) - Number(priority.has(a.id)));
}

export function convertAllSocialFonts(
  text: string,
  mode: "freaky" | "instagram",
  category: SocialFontCategory = "all",
  decorationId = "none",
): { style: SocialFontStyle; output: string }[] {
  return getOrderedStylesForMode(mode, category).map((style) => ({
    style,
    output: decorateSocialFont(convertSocialFont(text, style.id), decorationId),
  }));
}
