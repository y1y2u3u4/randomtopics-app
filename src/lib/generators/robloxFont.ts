import { FONT_STYLES, MAX_INPUT_LENGTH, convert, type FontStyle } from "./adoptMeFont";

export { FONT_STYLES, MAX_INPUT_LENGTH, convert, type FontStyle };

export type RobloxDecoration = { id: string; label: string; left: string; right: string };

export const ROBLOX_DECORATIONS: readonly RobloxDecoration[] = [
  { id: "none", label: "None", left: "", right: "" },
  { id: "sparkle", label: "Sparkle", left: "₊˚⊹♡ ", right: " ♡⊹˚₊" },
  { id: "stars", label: "Stars", left: "⋆｡°✩ ", right: " ✩°｡⋆" },
  { id: "crown", label: "Crown", left: "👑 ", right: " 👑" },
  { id: "swords", label: "Gamer", left: "⚔️ ", right: " ⚔️" },
  { id: "brackets", label: "Brackets", left: "『 ", right: " 』" },
  { id: "wings", label: "Wings", left: "꧁ ", right: " ꧂" },
  { id: "bow", label: "Preppy", left: "ʚ ", right: " ɞ" },
  { id: "bolt", label: "Bolt", left: "⚡ ", right: " ⚡" },
  { id: "heart", label: "Heart", left: "♡ ", right: " ♡" },
];

export function decorateRoblox(text: string, decorationId: string): string {
  if (!text.trim()) return "";
  const frame = ROBLOX_DECORATIONS.find(({ id }) => id === decorationId);
  return frame ? frame.left + text + frame.right : text;
}

export function convertAllRoblox(text: string, decorationId = "none"): { style: FontStyle; output: string }[] {
  return FONT_STYLES.map((style) => ({ style, output: decorateRoblox(convert(text, style.id), decorationId) }));
}

export function shareUrl(origin: string, text: string, decorationId: string): string {
  const url = `${origin}/roblox-font-generator/?text=${encodeURIComponent(text)}`;
  return decorationId === "none" ? url : `${url}&deco=${encodeURIComponent(decorationId)}`;
}

export function readShareParams(search: string): { text: string; decorationId: string } {
  const params = new URLSearchParams(search);
  const rawText = params.get("text");
  if (rawText === null) return { text: "", decorationId: "none" };

  const text = Array.from(rawText.trim()).slice(0, MAX_INPUT_LENGTH).join("");
  const decoration = ROBLOX_DECORATIONS.find(({ id }) => id === params.get("deco"));
  return { text, decorationId: decoration?.id ?? "none" };
}
