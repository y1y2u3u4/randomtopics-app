import { convertSocialFont } from "./socialFonts";

const segmenter = typeof Intl.Segmenter === "function"
  ? new Intl.Segmenter(undefined, { granularity: "grapheme" })
  : null;

export function graphemeCount(text: string) {
  return segmenter ? Array.from(segmenter.segment(text)).length : Array.from(text).length;
}

const motifs = {
  Clean: ["·", "✧", "◇", "°", "•", "ˣ", "⁺", "✦", "⁰", "⁷"],
  Pro: ["亗", "꧁༒", "么", "ツ", "★", "彡", "⚡", "×͜×", "々", "〆"],
  Royal: ["♛", "꧁༒", "꧁", "♚", "⚜", "♕", "♔", "✵", "✧", "♦"],
  Dark: ["☾", "꧁༒", "†", "☠", "✖", "♠", "☽", "✞", "✶", "×͜×"],
  Cute: ["♡", "✿", "ღ", "☁", "❀", "♥", "ツ", "♫", "✩", "❥"],
  Anime: ["彡", "忍", "炎", "桜", "龍", "ツ", "影", "月", "神", "ミ"],
  Esports: ["⚡", "ᴳᴳ", "ᵀᴹ", "ᵀᵛ", "么", "乂", "ᴹⱽᴾ", "〆", "亗", "ᴳᵒ"],
  Clan: ["꧁༒", "ᵀᴹ", "亗", "么", "乂", "★", "⚡", "ᴳᴳ", "〆", "彡"],
  Girl: ["♡", "✿", "꧁", "ღ", "❀", "★", "ツ", "❥", "✧", "✩"],
  Boy: ["꧁༒", "★", "ツ", "么", "亗", "⚡", "彡", "☠", "乂", "×͜×"],
  Sweaty: ["×͜×", "꧁༒", "亗", "〆", "么", "⚡", "ツ", "乂", "ᴹⱽᴾ", "★"],
};

export type Vibe = "Clean" | "Pro" | "Royal" | "Dark" | "Cute" | "Anime" | "Esports";
export const VIBES: Vibe[] = ["Clean", "Pro", "Royal", "Dark", "Cute", "Anime", "Esports"];

export type FreeFireStyle = keyof typeof motifs;
export const FF_STYLES: readonly FreeFireStyle[] = [
  "Pro",
  "Clan",
  "Girl",
  "Boy",
  "Sweaty",
  "Royal",
  "Dark",
  "Cute",
  "Anime",
  "Esports",
  "Clean",
] as const;

const fonts = [
  "bold-sans",
  "small-caps",
  "freaky-cursive",
  "double-struck",
  "fraktur",
  "monospace",
  "bubble",
  "gothic",
  "bold-italic",
  "cursive",
  "bold-serif",
  "aesthetic-wide",
];

function wrapWithMotif(name: string, motif: string, layout: number): string {
  if (motif === "꧁༒") {
    return layout === 1 ? `꧁༒${name}༒꧂` : layout === 2 ? `꧁༒★${name}★༒꧂` : `꧁༒${name}ツ༒꧂`;
  }
  if (motif === "꧁") {
    return layout === 1 ? `꧁${name}꧂` : layout === 2 ? `꧁★${name}★꧂` : `꧁ツ${name}ツ꧂`;
  }
  return (layout === 1 ? "" : motif) + name + (layout === 2 ? "" : motif);
}

export function freeFireNames(input: string, vibe: FreeFireStyle = "Pro", shuffle = 0) {
  const base = input.trim();
  if (!base) return [];
  const symbols = motifs[vibe];
  const names = new Set<string>();
  const styles = fonts.map(font => convertSocialFont(base, font));
  for (let i = 0; i < symbols.length * 4 && names.size < 24; i++) {
    const left = symbols[(i + shuffle) % symbols.length];
    const name = styles[i % styles.length];
    const layout = (i + shuffle) % 3;
    names.add(wrapWithMotif(name, left, layout));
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

export const STYLE_IDEAS: Record<FreeFireStyle, { en: string[]; es: string[] }> = {
  Pro: {
    en: ["Shadow", "Viper", "Phantom", "Titan", "Blaze", "Ghost", "Zero", "Ace", "Onyx", "Storm"],
    es: ["Sombra", "Fuego", "Rayo", "Lobo", "Trueno", "Letal", "Cobra", "Furia", "Tigre", "Halcon"],
  },
  Clan: {
    en: ["Apex", "Hydra", "Vortex", "Kaos", "Legion", "NovaX", "Reign", "Venom", "Fury", "Rift"],
    es: ["Furia", "Kaos", "Fenix", "Titanes", "Tribu", "Elite", "Alfa", "Escuadra", "Sombra", "Lobos"],
  },
  Girl: {
    en: ["Luna", "Kira", "Jade", "Ember", "Nova", "Aura", "Siren", "Mochi", "Sky", "Valkyrie"],
    es: ["Luna", "Reina", "Diosa", "Estrella", "Nube", "Kira", "Perla", "Brisa", "Fresa", "Bella"],
  },
  Boy: {
    en: ["Wolf", "Hunter", "Raven", "Spike", "Axel", "Rogue", "Bolt", "Tiger", "Orion", "Drift"],
    es: ["Lobo", "Tigre", "Rayo", "Cazador", "Fuego", "Titan", "Trueno", "Fenix", "Cobra", "Kratos"],
  },
  Sweaty: {
    en: ["OneTap", "Clutch", "Rush", "Flick", "Chaos", "Jinx", "Zero", "Glitch", "Void", "Pulse"],
    es: ["UnTiro", "Insano", "Heroico", "Letal", "Crack", "Furia", "Rayo", "Cero", "Caos", "Brutal"],
  },
  Royal: {
    en: ["Orion", "Atlas", "Halo", "Titan", "Nova", "Ace", "Sol", "Cosmo", "Onyx", "Flare"],
    es: ["Rey", "Reina", "Corona", "Imperio", "Sol", "Oro", "Noble", "Diosa", "Titan", "Estrella"],
  },
  Dark: {
    en: ["Shadow", "Void", "Night", "Dusk", "Ghost", "Raven", "Onyx", "Ash", "Phantom", "Chaos"],
    es: ["Sombra", "Noche", "Abismo", "Espectro", "Cuervo", "Ceniza", "Hielo", "Oscuro", "Muerte", "Caos"],
  },
  Cute: {
    en: ["Mochi", "Luna", "Panda", "Fox", "Sky", "Jade", "Pixel", "Echo", "Halo", "Sol"],
    es: ["Mochi", "Nube", "Luna", "Panda", "Miel", "Sol", "Fresa", "Dulce", "Estrella", "Kira"],
  },
  Anime: {
    en: ["Kira", "Zen", "Rift", "Shadow", "Blaze", "Sonic", "Nova", "Echo", "Zero", "Frost"],
    es: ["Kira", "Zen", "Sombra", "Rayo", "Fuego", "Hielo", "Lobo", "Fenix", "Nube", "Estrella"],
  },
  Esports: {
    en: ["Ace", "Pulse", "Bolt", "Flash", "Rush", "Zero", "Drift", "Glitch", "Orbit", "Apex"],
    es: ["Crack", "Heroico", "Pro", "Elite", "Alfa", "Rayo", "Pulso", "Furia", "Letal", "Cero"],
  },
  Clean: {
    en: ["Echo", "Zen", "Sky", "Ash", "Sol", "Nova", "Fox", "Halo", "Orbit", "Jade"],
    es: ["Sol", "Luna", "Nube", "Brisa", "Zen", "Eco", "Norte", "Alba", "Mar", "Cielo"],
  },
};

export function formatFreeFireFavoritesCopyText(items: string[]): string {
  return items.join("\n");
}
