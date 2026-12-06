import { EXTRA_FONT_STYLES, FONT_STYLES, toPlainGlyphs } from "./adoptMeFont";

export const ROBLOX_STYLES = [...FONT_STYLES, ...EXTRA_FONT_STYLES].map((style) => ({
  ...style,
  tier: ["small-caps", "tiny", "wide"].includes(style.id) ? "Letter variants" :
    ["bubble", "bubble-dark", "squares", "squares-dark"].includes(style.id) ? "Enclosed letters" :
      ["preppy", "hearts"].includes(style.id) ? "Mixed letters or symbols" : "Math letters",
}));

export function checkUsername(text: string) {
  const count = Array.from(text).length;
  return [
    { label: "3–20 characters", pass: count >= 3 && count <= 20 },
    { label: "Only A–Z, a–z, 0–9 or underscore", pass: text.length > 0 && !/[^A-Za-z0-9_]/.test(text) },
    { label: "At most one underscore", pass: (text.match(/_/g)?.length ?? 0) <= 1 },
    { label: "No underscore at either end", pass: !text.startsWith("_") && !text.endsWith("_") },
  ];
}

export function usernameSuggestion(text: string) {
  const cleaned = toPlainGlyphs(text).normalize("NFKD")
    .replace(/\s+/g, "_")
    .replace(/[^A-Za-z0-9_]/g, "")
    .replace(/_+/g, "_")
    .replace(/^_|_$/g, "")
    .replace(/_(?=.*_)/g, "")
    .slice(0, 20)
    .replace(/_$/, "");
  return cleaned ? cleaned.padEnd(3, "0") : "";
}
