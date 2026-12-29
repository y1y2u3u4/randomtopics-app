// Which ready-made word list a puzzle maker opens on, by date. Shared by /crossword-puzzle-maker and
// /word-search-maker. Pages compute it on the server (UTC, revalidated) and pass it down as a prop, so the
// server HTML and the browser's first render always agree. Ids are CROSSWORD_THEMES ids.
export type SeasonalThemeId = "christmas" | "new-year" | "winter" | "valentines" | "easter" | "spring" | "summer" | "back-to-school" | "fall" | "halloween" | "thanksgiving";

export function seasonalThemeId(d: Date): SeasonalThemeId {
  const m = d.getUTCMonth() + 1, day = d.getUTCDate(), md = m * 100 + day;
  if (md >= 1226 || md <= 105) return "new-year";
  if (md <= 131) return "winter";
  if (md <= 214) return "valentines";
  if (md <= 229) return "winter";
  if (md <= 531) return "spring";
  if (md <= 814) return "summer";
  if (md <= 914) return "back-to-school";
  if (md <= 1014) return "fall";
  if (md <= 1031) return "halloween";
  if (md <= 1128) return "thanksgiving";
  return "christmas";
}
