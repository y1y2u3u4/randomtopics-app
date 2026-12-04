import { convert } from "./adoptMeFont";

export type BioPlatform = "instagram" | "tiktok" | "discord" | "twitter";
export type BioVibe = "soft" | "dark" | "y2k" | "minimal" | "kawaii" | "celestial";

export const BIO_PLATFORMS: readonly { id: BioPlatform; label: string; limit: number }[] = [
  { id: "instagram", label: "Instagram", limit: 150 },
  { id: "tiktok", label: "TikTok", limit: 80 },
  { id: "discord", label: "Discord", limit: 190 },
  { id: "twitter", label: "X / Twitter", limit: 160 },
];

export const BIO_VIBES: readonly { id: BioVibe; label: string; emoji: string; summary: string }[] = [
  { id: "soft", label: "Soft & Cozy", emoji: "☁️", summary: "pastel sparkles, gentle lowercase, cottagecore warmth" },
  { id: "dark", label: "Dark & Moody", emoji: "🖤", summary: "minimal gothic symbols, clean lines, late-night energy" },
  { id: "y2k", label: "Y2K & Cyber", emoji: "⚡", summary: "brackets, chrome stars, 2000s digital aesthetic" },
  { id: "minimal", label: "Clean Minimal", emoji: "✦", summary: "crisp dividers, small caps, zero clutter" },
  { id: "kawaii", label: "Kawaii & Preppy", emoji: "🎀", summary: "bows, hearts, cute frames for TikTok & Roblox" },
  { id: "celestial", label: "Celestial", emoji: "🌙", summary: "moons, constellations, dreamy night-sky vibes" },
];

export const BIO_FONTS: readonly { id: string; label: string }[] = [
  { id: "plain", label: "Clean Plain" },
  { id: "small-caps", label: "Small Caps" },
  { id: "script", label: "Bold Script" },
  { id: "cursive", label: "Cursive" },
  { id: "preppy", label: "Preppy" },
  { id: "typewriter", label: "Typewriter" },
  { id: "bold", label: "Bold" },
  { id: "bubble", label: "Bubble" },
];

export const BIO_SYMBOLS: readonly string[] = [
  "₊˚⊹♡",
  "⋆｡°✩",
  "୨୧",
  "✦",
  "☾",
  "☁️",
  "🖤",
  "⚡",
  "꒰ ꒱",
  "‧₊˚✧",
  "❀",
  "⊹",
  "♡",
  "✧",
  "「 」",
  "★",
];

export interface BioPreset {
  id: string;
  vibe: BioVibe;
  label: string;
  text: string;
}

export const BIO_PRESETS: readonly BioPreset[] = [
  // Soft
  { id: "soft-1", vibe: "soft", label: "Cozy diary", text: "₊˚⊹♡ slow mornings & iced matcha\n☁️ collecting little moments\n⊹ she/her · est. 2004" },
  { id: "soft-2", vibe: "soft", label: "Soft lowercase", text: "✿ romanticizing the quiet days\n🍵 tea, books & golden hour\n♡ dms open for friends" },
  { id: "soft-3", vibe: "soft", label: "Short & sweet", text: "꒰ soft heart, busy mind ꒱\n☁️ living in pastel" },
  // Dark
  { id: "dark-1", vibe: "dark", label: "Midnight minimal", text: "✦ lost in the late hours\n🖤 vinyl · coffee · cinema\n⊹ do not disturb" },
  { id: "dark-2", vibe: "dark", label: "Dark academia", text: "☾ ink-stained & overthinking\n📖 old books & rainy windows\n✧ archive ↓" },
  { id: "dark-3", vibe: "dark", label: "Short noir", text: "「 quiet chaos 」\n🖤 less noise, more signal" },
  // Y2K
  { id: "y2k-1", vibe: "y2k", label: "Digital angel", text: "★彡 online since 2002\n⚡ 2000s playlists & pixel art\n「 link below ↓ 」" },
  { id: "y2k-2", vibe: "y2k", label: "Cyber diary", text: "☆ loading... 99%\n💿 chrome hearts & late night drives\n⚡ afk" },
  { id: "y2k-3", vibe: "y2k", label: "Short Y2K", text: "⋆｡°✩ main character energy ✩°｡⋆\n⚡ no skips" },
  // Minimal
  { id: "min-1", vibe: "minimal", label: "Three-word bio", text: "design · coffee · travel\n✦ based in nyc\n↓ latest work" },
  { id: "min-2", vibe: "minimal", label: "Clean status", text: "creating things worth keeping\n⊹ less, but better" },
  { id: "min-3", vibe: "minimal", label: "One-liner", text: "✦ just here for the good light" },
  // Kawaii
  { id: "kaw-1", vibe: "kawaii", label: "Preppy ribbon", text: "୨୧ strawberry milk & sparkles ୨୧\n🎀 art · gaming · cozy vibes\n♡ be kind!" },
  { id: "kaw-2", vibe: "kawaii", label: "Cute gamer", text: "ʚ playing & daydreaming ɞ\n🐾 cozy games + playlists\n₊˚⊹♡ say hi!" },
  { id: "kaw-3", vibe: "kawaii", label: "Short kawaii", text: "₊˚⊹♡ 100% sugar & sparkles ♡⊹˚₊" },
  // Celestial
  { id: "cel-1", vibe: "celestial", label: "Moonlight", text: "☾ chasing constellations\n⋆｡°✩ stargazer · daydreamer\n✧ written in the stars" },
  { id: "cel-2", vibe: "celestial", label: "Night sky", text: "‧₊˚✧ moon child ✧˚₊‧\n🌙 midnight playlists & tarot\n⊹ floating through" },
  { id: "cel-3", vibe: "celestial", label: "Short celestial", text: "⋆｡°✩ head in the clouds, eyes on the moon ☾" },
];

const VIBE_FRAMES: Record<BioVibe, { top: string; mid: string; bot: string }> = {
  soft: { top: "₊˚⊹♡", mid: "☁️", bot: "⊹" },
  dark: { top: "✦", mid: "🖤", bot: "☾" },
  y2k: { top: "★", mid: "⚡", bot: "「 」" },
  minimal: { top: "✦", mid: "·", bot: "↓" },
  kawaii: { top: "୨୧", mid: "🎀", bot: "♡" },
  celestial: { top: "⋆｡°✩", mid: "🌙", bot: "✧" },
};

export function formatBioLine(text: string, fontId: string): string {
  if (!text.trim()) return "";
  return fontId === "plain" ? text.trim() : convert(text.trim(), fontId);
}

export function buildAestheticBio(opts: {
  name: string;
  mood: string;
  link: string;
  vibe: BioVibe;
  fontId: string;
}): string {
  const frame = VIBE_FRAMES[opts.vibe];
  const lines: string[] = [];

  const name = formatBioLine(opts.name, opts.fontId);
  const mood = formatBioLine(opts.mood, opts.fontId);
  const link = opts.link.trim();

  if (name) {
    lines.push(opts.vibe === "y2k" ? `「 ${name} 」` : `${frame.top} ${name}`);
  }
  if (mood) {
    lines.push(`${frame.mid} ${mood}`);
  }
  if (link) {
    lines.push(opts.vibe === "y2k" ? `⚡ ${link}` : `${frame.bot} ${link}`);
  }

  return lines.join("\n");
}
