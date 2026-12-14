import { convertSocialFont } from "./socialFonts";

const segmenter = typeof Intl.Segmenter === "function"
  ? new Intl.Segmenter(undefined, { granularity: "grapheme" })
  : null;

export function graphemeCount(text: string) {
  return segmenter ? Array.from(segmenter.segment(text)).length : Array.from(text).length;
}

const motifs = {
  Clean: ["·", "✧", "◇", "°", "•", "ˣ", "⁺", "✦", "⁰", "⁷"],
  Pro: ["亗", "么", "ツ", "★", "彡", "⚡", "×͜×", "々", "〆", "乂"],
  Royal: ["♛", "꧁", "♚", "⚜", "♕", "♔", "✵", "✧", "♦", "✦"],
  Dark: ["☾", "†", "☠", "✖", "♠", "☽", "✞", "✶", "☣", "×͜×"],
  Cute: ["♡", "✿", "ღ", "☁", "❀", "♥", "ツ", "♫", "✩", "❥"],
  Anime: ["彡", "忍", "炎", "桜", "龍", "ツ", "影", "月", "神", "ミ"],
  Esports: ["⚡", "ᴳᴳ", "ᵀᴹ", "ᵀᵛ", "么", "乂", "ᴹⱽᴾ", "〆", "亗", "ᴳᵒ"],
};
export type Vibe = keyof typeof motifs;
export const VIBES = Object.keys(motifs) as Vibe[];
const fonts = ["bold-sans", "small-caps", "freaky-cursive", "double-struck", "fraktur", "monospace",
  "bubble", "gothic", "bold-italic", "cursive", "bold-serif", "aesthetic-wide"];

export function freeFireNames(input: string, vibe: Vibe = "Pro", shuffle = 0) {
  const base = input.trim();
  if (!base) return [];
  const symbols = motifs[vibe];
  const names = new Set<string>();
  const styles = fonts.map(font => convertSocialFont(base, font));
  for (let i = 0; i < symbols.length * 3 && names.size < 24; i++) {
    const left = symbols[(i + shuffle) % symbols.length];
    const name = styles[i % styles.length];
    const layout = (i + shuffle) % 3;
    if (left === "꧁") {
      names.add(`꧁${name}꧂`);
    } else {
      names.add((layout === 1 ? "" : left) + name + (layout === 2 ? "" : left));
    }
  }
  return [...names];
}

export const IDEAS = [
  "Shadow", "Blaze", "Frost", "Viper", "Echo", "Nova", "Ghost", "Raven", "Wolf", "Storm",
  "Pixel", "Ace", "Sky", "Hunter", "Bolt", "Zero", "Drift", "Luna", "Onyx", "Spike",
  "Phantom", "Flare", "Ember", "Jade", "Fox", "Ash", "Rift", "Sonic", "Cosmo", "Flash",
  "Night", "Dusk", "Neon", "Titan", "Orion", "Zen", "Rogue", "Pulse", "Void", "Axel",
  "Kira", "Tango", "Sol", "Lobo", "Rayo", "Fuego", "Nube", "Hielo", "Sombra", "Trueno",
  "Atlas", "Halo", "Glitch", "Orbit", "Mochi", "Panda", "Tiger", "Jinx", "Rush", "Chaos",
];
