export const MAX_INPUT_LENGTH = 60;

export type FontStyle = { id: string; label: string; vibe: "preppy" | "cute" | "bold" | "classic" };

export const FONT_STYLES: readonly FontStyle[] = [
  { id: "preppy", label: "Preppy (¢σρу style)", vibe: "preppy" },
  { id: "bubble", label: "Bubble", vibe: "cute" },
  { id: "bubble-dark", label: "Dark Bubble", vibe: "bold" },
  { id: "small-caps", label: "Small Caps", vibe: "classic" },
  { id: "tiny", label: "Tiny", vibe: "cute" },
  { id: "bold", label: "Bold", vibe: "bold" },
  { id: "bold-serif", label: "Bold Serif", vibe: "bold" },
  { id: "bold-italic", label: "Bold Italic", vibe: "bold" },
  { id: "script", label: "Bold Script", vibe: "preppy" },
  { id: "cursive", label: "Cursive", vibe: "preppy" },
  { id: "double", label: "Double-Struck", vibe: "classic" },
  { id: "gothic", label: "Gothic", vibe: "bold" },
  { id: "typewriter", label: "Typewriter", vibe: "classic" },
  { id: "wide", label: "Wide", vibe: "classic" },
  { id: "squares", label: "Squares", vibe: "preppy" },
  { id: "squares-dark", label: "Dark Squares", vibe: "bold" },
  { id: "hearts", label: "Hearts", vibe: "cute" },
];

const LOWERCASE = "abcdefghijklmnopqrstuvwxyz";
const UPPERCASE = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const DIGITS = "0123456789";

function glyphMap(
  lowercase: string | number,
  uppercase: string | number = lowercase,
  digits?: string | number,
  exceptions: Record<string, string> = {},
): Map<string, string> {
  const glyphs = new Map<string, string>();
  const ranges = [[LOWERCASE, lowercase], [UPPERCASE, uppercase], [DIGITS, digits]] as const;
  for (const [source, target] of ranges) {
    if (target === undefined) continue;
    const characters = typeof target === "string" ? Array.from(target) : undefined;
    Array.from(source).forEach((character, index) => {
      const glyph = typeof target === "number" ? String.fromCodePoint(target + index) : characters?.[index];
      if (glyph !== undefined) glyphs.set(character, glyph);
    });
  }
  for (const [character, glyph] of Object.entries(exceptions)) glyphs.set(character, glyph);
  return glyphs;
}

export const EXTRA_FONT_STYLES: readonly FontStyle[] = [
  { id: "sans", label: "Arcade Sans", vibe: "classic" },
  { id: "sans-italic", label: "Speed Run Italic", vibe: "classic" },
  { id: "serif-italic", label: "Quest Italic", vibe: "classic" },
];

const GLYPH_MAPS = new Map([
  ["preppy", glyphMap("αв¢∂єƒgнιנкℓмησρqяѕтυνωχуz")],
  ["bubble", glyphMap(0x24D0, 0x24B6, "⓪①②③④⑤⑥⑦⑧⑨")],
  ["bubble-dark", glyphMap(0x1F150, 0x1F150, "⓿➊➋➌➍➎➏➐➑➒")],
  ["small-caps", glyphMap("ᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘǫʀꜱᴛᴜᴠᴡxʏᴢ")],
  ["tiny", glyphMap("ᵃᵇᶜᵈᵉᶠᵍʰⁱʲᵏˡᵐⁿᵒᵖqʳˢᵗᵘᵛʷˣʸᶻ", undefined, "⁰¹²³⁴⁵⁶⁷⁸⁹")],
  ["bold", glyphMap(0x1D5EE, 0x1D5D4, 0x1D7EC)],
  ["bold-serif", glyphMap(0x1D41A, 0x1D400, 0x1D7CE)],
  ["bold-italic", glyphMap(0x1D656, 0x1D63C, 0x1D7EC)],
  ["script", glyphMap(0x1D4EA, 0x1D4D0)],
  ["cursive", glyphMap(0x1D4B6, 0x1D49C, undefined, {
    B: "ℬ", E: "ℰ", F: "ℱ", H: "ℋ", I: "ℐ", L: "ℒ", M: "ℳ", R: "ℛ", e: "ℯ", g: "ℊ", o: "ℴ",
  })],
  ["double", glyphMap(0x1D552, 0x1D538, 0x1D7D8, {
    C: "ℂ", H: "ℍ", N: "ℕ", P: "ℙ", Q: "ℚ", R: "ℝ", Z: "ℤ",
  })],
  ["gothic", glyphMap(0x1D586, 0x1D56C)],
  ["typewriter", glyphMap(0x1D68A, 0x1D670, 0x1D7F6)],
  ["sans", glyphMap(0x1D5BA, 0x1D5A0, 0x1D7E2)],
  ["sans-italic", glyphMap(0x1D622, 0x1D608)],
  ["serif-italic", glyphMap(0x1D44E, 0x1D434, undefined, { h: "ℎ" })],
  ["wide", glyphMap(0xFF41, 0xFF21, 0xFF10, { "!": "！", "?": "？", ".": "．", ",": "，", " ": "　" })],
  ["squares", glyphMap(0x1F130)],
  ["squares-dark", glyphMap(0x1F170)],
]);

export function convert(text: string, styleId: string, limit = MAX_INPUT_LENGTH): string {
  const glyphs = GLYPH_MAPS.get(styleId);
  if (!glyphs && styleId !== "hearts") return text;

  const characters = Array.from(text).slice(0, limit);
  if (glyphs) return characters.map((character) => glyphs.get(character) ?? character).join("");

  return characters.join("").replace(/[A-Za-z0-9]+/g, (word) => Array.from(word).join("♡"));
}

export type Decoration = { id: string; label: string; left: string; right: string };

export const DECORATIONS: readonly Decoration[] = [
  { id: "none", label: "None", left: "", right: "" },
  { id: "bow", label: "Bow", left: "ʚ ", right: " ɞ" },
  { id: "sparkle", label: "Sparkle", left: "₊˚⊹♡ ", right: " ♡⊹˚₊" },
  { id: "stars", label: "Stars", left: "⋆｡°✩ ", right: " ✩°｡⋆" },
  { id: "cloud", label: "Cloud", left: "꒰ ", right: " ꒱" },
  { id: "paws", label: "Paws", left: "🐾 ", right: " 🐾" },
  { id: "flower", label: "Flower", left: "✿ ", right: " ✿" },
  { id: "heart", label: "Heart", left: "♡ ", right: " ♡" },
  { id: "rainbow", label: "Rainbow", left: "🌈 ", right: " 🦄" },
  { id: "crown", label: "Crown", left: "👑 ", right: " 👑" },
];

export function decorate(text: string, decorationId: string): string {
  if (!text.trim()) return "";
  const frame = DECORATIONS.find(({ id }) => id === decorationId);
  return frame ? frame.left + text + frame.right : text;
}

export function convertAll(text: string, decorationId = "none"): { style: FontStyle; output: string }[] {
  return FONT_STYLES.map((style) => ({ style, output: decorate(convert(text, style.id), decorationId) }));
}

export function shareUrl(origin: string, text: string, decorationId: string): string {
  const url = `${origin}/adopt-me-font-generator/?text=${encodeURIComponent(text)}`;
  return decorationId === "none" ? url : `${url}&deco=${encodeURIComponent(decorationId)}`;
}

export function readShareParams(search: string): { text: string; decorationId: string } {
  const params = new URLSearchParams(search);
  const rawText = params.get("text");
  if (rawText === null) return { text: "", decorationId: "none" };

  const text = Array.from(rawText.trim()).slice(0, MAX_INPUT_LENGTH).join("");
  const decoration = DECORATIONS.find(({ id }) => id === params.get("deco"));
  return { text, decorationId: decoration?.id ?? "none" };
}

const REVERSE_GLYPHS = new Map<string, string>();
for (const map of GLYPH_MAPS.values()) {
  for (const [plain, glyph] of map) {
    if (!REVERSE_GLYPHS.has(glyph) && glyph.codePointAt(0)! > 127) REVERSE_GLYPHS.set(glyph, plain);
  }
}

export function toPlainGlyphs(text: string) {
  return Array.from(text, (glyph) => REVERSE_GLYPHS.get(glyph) ?? glyph).join("");
}
