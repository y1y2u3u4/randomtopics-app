// 100% Zero-AI Pure Browser 180° Rotational Ambigram Engine.
// All broad-pen calligraphic, geometric monoline, and brush script SVG paths
// are original vector coordinates centered at (0, 0) (waist y=0, x-height [-28, 28]).
// Exact rotational symmetry invariant: drawPair(b, a) === rotate180(drawPair(a, b)).

import { isToySfxEnabled } from "@/lib/toy/sfx";

export type AmbigramStyleId = "geometric" | "gothic" | "brush";
export type StrokeWeightId = "thin" | "medium" | "bold" | "heavy";
export type ShadowStyleId = "none" | "soft" | "neon" | "offset";
export type PairTier = "natural" | "crafted" | "morph";

export interface AmbigramStylePreset {
  id: AmbigramStyleId;
  name: string;
  tagline: string;
  badge: string;
}

export interface AmbigramTheme {
  id: string;
  name: string;
  bg: string;
  stageBg: string;
  ink: string;
  accent: string;
  labelInk: string;
  border: string;
}

export interface AmbigramPreset {
  id: string;
  label: string;
  top: string;
  bottom: string;
  mode: "single" | "dual";
  style: AmbigramStyleId;
  themeId: string;
  badge: string;
  note: string;
}

export interface AmbigramCell {
  front: string;
  back: string;
  id: string;
  advance: number;
  tier: PairTier;
  tierLabel: string;
}

export interface AmbigramLayoutResult {
  top: string;
  bottom: string;
  isDual: boolean;
  cells: AmbigramCell[];
  symmetryScore: number;
  naturalCount: number;
  craftedCount: number;
  morphCount: number;
  honestNote: string;
}

export interface RenderAmbigramOptions {
  top: string;
  bottom?: string;
  style?: AmbigramStyleId;
  inkColor?: string;
  backgroundColor?: string;
  strokeWeight?: StrokeWeightId;
  shadowStyle?: ShadowStyleId;
  ornaments?: boolean;
}

export interface RenderedAmbigram {
  svg: string;
  width: number;
  height: number;
  layout: AmbigramLayoutResult;
}

export const MAX_WORD_LENGTH = 12;

export const AMBIGRAM_STYLES: readonly AmbigramStylePreset[] = [
  {
    id: "geometric",
    name: "Modern Geometric",
    tagline: "Crisp monoline arcs & balanced architectural symmetry",
    badge: "Clean Logo",
  },
  {
    id: "gothic",
    name: "Gothic Ink",
    tagline: "Broad-pen calligraphic strokes with pointed nib exits",
    badge: "Tattoo Ink",
  },
  {
    id: "brush",
    name: "Clean Brush",
    tagline: "Flowing rounded script strokes with dynamic forward tilt",
    badge: "Studio Brush",
  },
];

// All themes verified >= 4.5:1 WCAG AA contrast for ink-on-stageBg and labelInk-on-bg.
export const AMBIGRAM_THEMES: readonly AmbigramTheme[] = [
  {
    id: "obsidian-cyan",
    name: "Obsidian Cyan",
    bg: "#090b16",
    stageBg: "#0d1122",
    ink: "#00e5ff",
    accent: "#7df9ff",
    labelInk: "#e8f6ff",
    border: "rgba(0, 229, 255, 0.34)",
  },
  {
    id: "ivory-ink",
    name: "Ivory Ink",
    bg: "#f7f3eb",
    stageBg: "#fbf8f2",
    ink: "#141218",
    accent: "#2e2938",
    labelInk: "#1d1a24",
    border: "rgba(20, 18, 24, 0.2)",
  },
  {
    id: "royal-gold",
    name: "Royal Gold",
    bg: "#110e1a",
    stageBg: "#171324",
    ink: "#f7ca4f",
    accent: "#ffe699",
    labelInk: "#fff6db",
    border: "rgba(247, 202, 79, 0.34)",
  },
  {
    id: "rose-studio",
    name: "Crimson Ink",
    bg: "#170b12",
    stageBg: "#200f19",
    ink: "#ff6699",
    accent: "#ffb3cc",
    labelInk: "#ffedf3",
    border: "rgba(255, 102, 153, 0.36)",
  },
  {
    id: "emerald-mint",
    name: "Mint Circuit",
    bg: "#081412",
    stageBg: "#0c1d19",
    ink: "#38f5b8",
    accent: "#9effdf",
    labelInk: "#e6fff6",
    border: "rgba(56, 245, 184, 0.34)",
  },
];

export const STROKE_WEIGHTS: readonly { id: StrokeWeightId; label: string; geoWidth: number; brushWidth: number; gothicPad: number }[] = [
  { id: "thin", label: "Fine", geoWidth: 4.4, brushWidth: 5.2, gothicPad: 0 },
  { id: "medium", label: "Medium", geoWidth: 6.2, brushWidth: 7.2, gothicPad: 0.7 },
  { id: "bold", label: "Bold", geoWidth: 8.0, brushWidth: 9.2, gothicPad: 1.5 },
  { id: "heavy", label: "Heavy", geoWidth: 9.8, brushWidth: 11.2, gothicPad: 2.3 },
];

export const SHADOW_STYLES: readonly { id: ShadowStyleId; label: string }[] = [
  { id: "none", label: "Flat" },
  { id: "soft", label: "Soft Drop" },
  { id: "neon", label: "Neon Glow" },
  { id: "offset", label: "Ink Offset" },
];

export const AMBIGRAM_PRESETS: readonly AmbigramPreset[] = [
  {
    id: "swims",
    label: "SWIMS",
    top: "SWIMS",
    bottom: "SWIMS",
    mode: "single",
    style: "geometric",
    themeId: "obsidian-cyan",
    badge: "100% Natural",
    note: "Classic 180° ambigram: S↔S, W↔M, and I↔I flip cleanly into themselves.",
  },
  {
    id: "wow-mom",
    label: "WOW ↔ MOM",
    top: "WOW",
    bottom: "MOM",
    mode: "dual",
    style: "brush",
    themeId: "rose-studio",
    badge: "2-Word Magic",
    note: "Two-word rotational ambigram: flip WOW 180° and it literally reads MOM.",
  },
  {
    id: "suns",
    label: "SUNS",
    top: "SUNS",
    bottom: "SUNS",
    mode: "single",
    style: "gothic",
    themeId: "royal-gold",
    badge: "Letter Swap",
    note: "Natural rotational mates: U flips into N while S stays S upside-down.",
  },
  {
    id: "emma",
    label: "EMMA",
    top: "EMMA",
    bottom: "EMMA",
    mode: "single",
    style: "gothic",
    themeId: "ivory-ink",
    badge: "Name Tattoo",
    note: "Hand-cut name pairing: E↔A and symmetric M↔M create a balanced personal emblem.",
  },
];

export const NATURAL_SYMMETRY_GUIDE: readonly {
  category: string;
  letters: string;
  quality: string;
  explanation: string;
}[] = [
  {
    category: "Exact Self-Symmetric",
    letters: "H · I · N · O · S · X · Z",
    quality: "Best (95–100%)",
    explanation: "These letters already read identically when rotated 180°, so words built from them stay crisp in every style.",
  },
  {
    category: "Natural Rotational Mates",
    letters: "n↔u · m↔w · d↔p · b↔q · h↔y · e↔a · i↔l",
    quality: "Excellent (85–98%)",
    explanation: "Flipping one letter naturally forms its partner—why SWIMS, SUNS, POD, NOON, and WOW↔MOM look effortless.",
  },
  {
    category: "Hand-Crafted Pairs",
    letters: "A↔A · E↔E · T↔T · M↔M · C↔O · C↔E · O↔A · L↔O · S↔N · O↔F",
    quality: "Strong (70–88%)",
    explanation: "Our glyph engine uses custom shared-spine strokes so popular names (like EMMA or LOVE↔LIFE) hold clean structure.",
  },
  {
    category: "Artistic Morphs (Hardest)",
    letters: "G · J · K · Q · R · Unequal word lengths",
    quality: "Experimental (45–68%)",
    explanation: "Letters with asymmetric hooks or diagonal arms—or pairing 4 letters against 7—require merged strokes that read more stylized than literal.",
  },
];

// =========================================================================
// Input sanitization & contrast helpers
// =========================================================================

export function sanitizeAmbigramWord(raw: string): string {
  return raw.replace(/[^a-zA-Z]/g, "").toUpperCase().slice(0, MAX_WORD_LENGTH);
}

export function getThemeById(id: string): AmbigramTheme {
  return AMBIGRAM_THEMES.find((t) => t.id === id) ?? AMBIGRAM_THEMES[0];
}

export function getStyleById(id: AmbigramStyleId): AmbigramStylePreset {
  return AMBIGRAM_STYLES.find((s) => s.id === id) ?? AMBIGRAM_STYLES[0];
}

export function getStrokeWeightSpec(id: StrokeWeightId) {
  return STROKE_WEIGHTS.find((w) => w.id === id) ?? STROKE_WEIGHTS[1];
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace("#", "").trim();
  const full = clean.length === 3 ? clean.split("").map((c) => c + c).join("") : clean;
  const num = Number.parseInt(full, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function relativeLuminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastRatio(hexA: string, hexB: string): number {
  const l1 = relativeLuminance(hexA);
  const l2 = relativeLuminance(hexB);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

// =========================================================================
// Pair classification (honest symmetry scoring)
// =========================================================================

const NATURAL_PAIR_KEYS = new Set([
  "HH", "II", "NN", "OO", "SS", "XX", "ZZ",
  "NU", "UN", "DP", "PD", "BQ", "QB", "MW", "WM",
  "HY", "YH", "EA", "AE", "IL", "LI", "AV", "VA",
]);

function orderedKey(a: string, b: string): string {
  return a.length === 1 && b.length === 1 ? a + b : `${a}/${b}`;
}

function chunks(name: string, count: number): string[] {
  const boundary = (i: number) => Math.ceil((i * name.length) / count);
  return Array.from({ length: count }, (_, i) => name.slice(boundary(i), boundary(i + 1)));
}

// =========================================================================
// STYLE 1: GOTHIC INK (Broad-pen calligraphic rotational cuts + composer)
// =========================================================================

const gInk = (d: string) => `<path fill="currentColor" stroke="none" d="${d}"/>`;
const gLine = (d: string, width = 3.2) =>
  `<path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="${width}" d="${d}"/>`;
const turn = (s: string) => `<g transform="rotate(180)">${s}</g>`;
const both = (s: string) => s + turn(s);
const move = (x: number, s: string) => `<g transform="translate(${x} 0)">${s}</g>`;
const squeeze = (scale: number, s: string) => `<g transform="scale(${scale} 1)">${s}</g>`;

const gStem = gInk("M-10 -22 Q-4 -26 0 -31 L6 -25 Q4 -17 5 17 Q5 25 13 20 Q8 27 2 31 L-5 25 V-17 Q-5 -24 -10 -20Z");
const gTall = gInk("M-6 -38 Q2 -41 11 -52 Q4 -39 5 -23 V16 Q5 25 14 19 Q10 26 1 31 L-6 24 Q-3 1 -6 -38Z");
const gDot = gInk("M-6 -41 L1 -49 L7 -43 L0 -35Z");
const gLeft = move(-16, gStem);
const gRight = turn(gLeft);
const gUp = move(-16, gTall);
const gDown = turn(gUp);
const gSide = gInk("M6 -31 Q-8 -27 -21 -17 V12 Q-21 24 -5 31 L9 23 Q-11 22 -11 11 V-14 Q-11 -23 6 -28Z");
const gOval = both(gSide);
const gCurl = gInk("M-12 -21 Q-1 -29 5 -31 Q15 -26 23 -27 L15 -16 Q3 -24 -12 -18Z");
const gFoot = gInk("M-10 19 Q10 29 23 12 Q18 23 4 29 L-8 24Z");
const gC = gSide + gCurl + gFoot;
const gBar = gLine("M-16 4 Q0 -4 16 -4", 4.2);
const gCross = gInk("M-23 -12 Q-6 -10 23 -17 L16 -9 Q-12 -4 -23 -12Z");
const gArch = gInk("M-18 -10 Q-6 -26 6 -31 Q11 -27 20 -24 V14 Q19 25 27 19 L17 31 L10 25 V-14 Q8 -31 -18 -6Z");
const gN = gLeft + gArch;
const gA = gSide + move(15, gStem) + gLine("M-9 -22 Q3 -29 14 -19", 5);
const gE = gSide + gFoot + gInk("M-9 -22 L6 -31 Q12 -23 22 -15 Q9 -3 -15 5 L-14 1 Q-1 -4 10 -13 Q2 -24 -9 -22Z");
const gSwash = gInk("M-21 -13 C-23 -37 9 -23 23 -38 C16 -17 -14 -30 -21 -13Z");
const gSlash = gInk("M-21 31 Q-6 -9 22 -32 Q6 -10 -12 30Z");
const gDiagonal = gInk("M-23 -26 L-12 -31 C-2 -9 7 7 23 26 L12 31 C2 9 -7 -7 -23 -26Z");
const gS = gInk("M22 -35 Q18 -15 0 -21 Q-22 -28 -9 -10 L0 -6 C37 8 14 30 0 30 Q-16 27 -22 35 Q-18 15 0 21 Q22 28 9 10 L0 6 C-37 -8 -14 -30 0 -30 Q16 -27 22 -35Z");
const gJ = gInk("M4 -26 L16 -32 V13 C16 32 1 38 -21 31 L-14 19 Q6 35 6 11Z");
const gKArm = gInk("M-15 2 Q9 -10 14 -33 L23 -25 L1 -5 Q14 17 26 23 L14 31 Q6 23 -6 0 L-15 6Z");
const gRArm = gInk("M-17 -7 Q-8 -25 7 -31 L22 -24 L13 -14 L4 -21 Q0 -25 -17 -3Z");
const gV = gInk("M-25 -24 L-16 -31 Q-8 -29 -7 -15 L0 22 Q19 5 12 -24 L20 -31 Q28 2 -4 32 Q-9 28 -12 16 L-18 -15 Q-19 -24 -25 -21Z");
const gM = squeeze(0.78, move(-16, gLeft + gArch) + move(16, gArch));
const gZ = gSwash + gLine("M-19 27 C-10 7 10 -7 19 -27", 8) + turn(gSwash);
const gTail = gInk("M11 14 Q12 54 -22 40 L-15 51 Q21 53 20 12Z");
const gEa = gInk("M-23 -32 Q-17 -35 -10 -43 Q-13 -30 -13 -19 V9 Q-13 28 18 15 Q7 27 -4 30 Q-23 24 -23 13Z")
  + gInk("M-18 -20 L2 -31 Q9 -20 16 -14 Q6 0 -18 5 L-17 1 Q-1 -4 5 -13 L-3 -23 L-18 -14Z");
const gI = gStem + gDot;
const gH = gUp + gArch;
const gP = gOval + turn(move(16, gTall));
const gF = gInk("M-5 26 V-22 Q-6 -55 23 -48 L17 -38 Q5 -46 5 -20 V23 L-5 31Z") + gCross;
const gT = gTall + gCross;
const gU = turn(gN);
const gSmallLoop = gLine("M-14 -12 Q8 -42 14 -13 Q21 17 -14 21", 4.2);
const gBowl = gInk("M-16 -19 Q5 -40 20 -21 Q23 3 -16 5 V1 Q13 -3 9 -19 Q3 -29 -16 -15Z");
const gSpine = gInk("M-5 -24 L5 -31 V24 L-5 31Z");
const gCapA = both(gInk("M-23 25 Q-16 -9 -4 -30 L2 -31 Q8 -23 14 4 L11 4 Q5 -9 0 -21 Q-10 4 -13 31Z")) + both(gLine("M-14 2 L0 0", 4));

const GOTHIC_CUTS: Record<string, string> = {
  EA: gEa,
  NU: gN,
  DP: turn(gP),
  BQ: gUp + gSmallLoop,
  MW: gM,
  HY: gH + gTail,
  CE: gC + gLine("M-16 6 Q0 4 12 -8"),
  CO: gC + gLine("M15 -20 Q24 -3 15 19", 2.5),
  GG: both(gSide + gTail + gLine("M5 4 L16 0", 4)),
  HH: both(gLeft) + both(gLine("M-16 4 L0 0", 4.5)),
  II: both(gSpine + gDot),
  LL: gInk("M-5 38 V-38 Q6 -43 14 -52 Q4 -38 5 -8 V38 Q-6 43 -14 52 Q-4 38 -5 8Z"),
  NN: both(gLeft) + gDiagonal,
  OO: gOval,
  SS: gS,
  TT: both(gSpine + gCross),
  XX: gDiagonal + both(gLine("M0 0 L19 -28", 4.5)),
  ZZ: gZ,
  AA: gCapA,
  CC: both(gCurl + gInk("M-21 -15 Q-10 -26 1 -29 Q-15 -19 -11 16 L-21 21Z")),
  EE: both(gInk("M-20 13 Q-23 -20 4 -31 L18 -17 Q14 -10 -17 7 L-17 2 Q2 -7 10 -16 Q-9 -35 -12 8Z")) + gLine("M-16 6 L16 -6", 4),
  MM: both(move(-23, gSpine) + gSpine + gInk("M-23 -13 Q-19 -22 -8 -31 L0 -25 Q-10 -25 -23 -10Z M0 -12 Q9 -26 17 -31 L24 -24 Q14 -26 0 -9Z")),
  VV: gInk("M-17 -25 L-7 -31 Q0 3 17 25 L7 31 Q0 -3 -17 -25Z") + both(gInk("M8 23 Q21 -2 16 -24 L21 -30 Q25 -4 12 28Z")),
  OA: gOval + gInk("M-11 -10 Q-14 -34 -26 -19 L-17 -32 L-11 -28Z"),
  OF: gOval + turn(gCross) + gLine("M12 10 Q16 36 -8 46", 4.2),
  IL: gI,
  IV: move(-6, gI) + gInk("M-8 -28 Q21 -15 13 27 Q12 -8 -7 -19Z"),
  HN: gLeft + gRight + gInk("M-16 -16 Q-3 -4 17 4 L16 14 Q-5 4 -16 -12Z"),
  ML: move(21, turn(gTall)) + squeeze(0.7, move(-17, gLeft + gArch) + move(15, gInk("M-17 -10 Q14 -44 20 -16 L10 -16 Q7 -32 -17 -6Z"))),
  AI: move(11, turn(gI)) + gInk("M-19 -14 Q-5 -35 14 -17 L11 -14 Q-4 -29 -19 -14Z M13 -5 Q-12 -4 -21 14 L-7 30 Q5 23 12 11 Q-7 26 -14 12 Q-10 5 13 -2Z"),
  MA: squeeze(0.78, move(-16, gLeft) + move(16, gArch)) + gInk("M-24 -11 Q-10 -35 0 -25 Q5 -21 2 12 Q-1 26 -23 21 Q-4 19 -4 8 V-14 Q-6 -28 -24 -7Z"),
  AS: gS + gInk("M14 -24 Q21 11 10 28 L17 21 Q23 -3 14 -24Z M-16 0 Q-28 25 -9 28 L-10 22 Q-20 17 -16 0Z"),
  IO: move(-9, gI) + gInk("M-10 -18 Q18 -49 20 -5 Q23 26 -10 26 L-9 22 Q15 21 14 -6 Q12 -36 -10 -14Z"),
  PH: move(-16, turn(gTall)) + gBowl + gDown + gLine("M-14 13 Q-3 22 15 4", 3.2),
  JS: gJ + gSwash + gInk("M-13 -23 Q-24 -8 12 5 L12 -1 Q-15 -9 -13 -23Z"),
  LS: turn(gS + gInk("M11 -25 Q18 4 10 45 L17 37 Q24 -8 11 -25Z")),
  UA: gU + gInk("M-17 -3 Q-11 -23 18 -21 L16 -16 Q-7 -19 -17 -3Z"),
  GE: gE + gInk("M12 -6 L18 -11 C24 42 13 58 -17 46 L-19 37 Q16 53 12 -6Z"),
  RC: gLeft + gRArm + gInk("M-16 14 Q11 36 14 -9 L19 -12 Q23 33 -5 29Z"),
  JK: gJ + turn(gInk("M-13 3 Q10 -13 14 -33 L21 -24 L1 -4 Q12 14 23 20 L15 29 Q4 21 -5 0 L-15 6Z")),
  AC: gA + gInk("M-11 -21 Q-3 -32 25 -26 L16 -20Z"),
  LO: move(-9, gTall) + gInk("M-3 -16 C26 -34 29 21 -10 28 L-9 21 C20 19 22 -30 -3 -16Z"),
  LY: move(-5, gTall) + gInk("M-7 11 Q14 7 11 31 Q23 3 -5 5Z"),
  EN: gE + gInk("M-11 23 Q12 32 16 -7 L21 -12 V23 L15 29 L15 18 Q0 33 -10 26Z"),
  TA: move(5, gT) + gInk("M9 2 Q-29 -11 -16 20 Q-8 32 10 15 L7 12 Q-10 29 -10 9 Q-10 -2 10 7Z"),
  HO: gH + gLine("M-13 12 Q-2 32 13 18", 4),
  MN: squeeze(0.8, move(-16, gLeft + gArch) + move(16, gArch)) + gLine("M-23 9 Q-12 33 0 14 Q9 30 24 9", 3.2),
  ZE: gZ + turn(gInk("M-14 10 Q-19 -18 1 -26 L-10 -24 Q-26 -15 -20 22Z")) + gBar,
  DL: move(13, gTall) + gInk("M14 -13 C-25 -56 -39 50 14 16 L14 12 C-24 39 -19 -44 14 -8Z"),
  NI: gN + move(16, turn(gDot)),
  EH: gE + gInk("M12 16 Q16 6 16 -8 L21 -13 V35 L11 46 Q12 40 12 16Z"),
  MO: gM + gInk("M-24 12 Q-17 33 24 15 L24 19 Q-14 41 -24 18Z"),
  AN: gA + turn(gArch),
  "LI/A": move(-16, gTall) + move(14, gI) + both(gLine("M-16 -16 Q-3 -34 16 -13", 3.2)),
  AV: gInk("M-20 24 Q-15 -7 -3 -31 L5 -26 L20 24 L11 30 L0 -19 Q-9 -4 -12 31Z") + gBar,
  EI: gE + move(-16, turn(gDot)),
  AL: move(13, turn(gTall)) + gSide + gLine("M-9 -22 Q3 -29 14 -19", 5),
  JE: gJ + gSwash + turn(gInk("M-16 5 Q-5 1 14 -12 Q0 -28 -15 -20 Q-1 -31 6 -29 L21 -13 Q3 2 -16 8Z")) + gLine("M-14 -22 Q-17 -17 -10 -6"),
  KR: gUp + gKArm + turn(gRArm) + gLine("M14 -15 V19", 3.2),
  AK: gA + turn(gInk("M-17 5 Q4 -9 13 -26 L18 -21 L1 -3 L21 21 L13 25 L-6 1Z")),
  NR: gN + turn(gRArm),
  LN: gUp + turn(gArch) + gLine("M16 15 V-25", 4),
  LW: move(-22, gTall) + turn(gM),
  YO: turn(gN) + gTail + gLine("M-15 -16 Q-1 -33 15 -16"),
  SN: gS + gRight + gLine("M-16 -18 V15 Q-19 35 16 11"),
  AH: gA + gDown,
  RO: gLeft + gRArm + gSmallLoop,
  AJ: turn(gJ + gSwash) + gInk("M-12 -16 Q19 -30 19 -8 V23 L12 28 V-11 Q6 -24 -11 -11Z"),
  KE: gUp + gKArm + turn(gCurl) + turn(gBar) + gLine("M18 -20 V22", 4),
  TU: move(-6, gT) + gInk("M-8 -12 Q20 -45 19 -10 V20 L12 28 V-8 Q12 -31 -8 -7Z"),
  EL: move(-14, gTall) + gInk("M-14 -15 Q-1 -28 8 -29 L20 -16 Q8 -3 -16 4 V0 L10 -14 L2 -23 L-14 -12Z M-14 18 Q11 27 23 11 Q11 31 -11 27Z"),
  AR: turn(gLeft + gRArm + gSmallLoop),
  MZ: gM + turn(gSwash) + gLine("M-20 25 L20 -23", 4),
  "AD/E": move(-16, squeeze(0.72, gA)) + move(16, squeeze(0.72, gOval + move(15, gTall))) + gBar,
  ER: gE + gRight + turn(gRArm),
  DR: gOval + move(16, gTall) + turn(gRArm),
  ET: gE + turn(gCross) + gDown,
  LR: gTall + turn(gRArm),
  AD: gA + turn(gUp),
  DW: gOval + move(16, gTall) + gSpine,
  EF: gE + turn(gF),
  LT: gTall + turn(gCross),
  BE: gUp + gSmallLoop + turn(gCurl) + gBar,
  CL: gC + gDown,
  DI: gOval + move(16, gTall) + move(16, turn(gDot)),
  FF: both(gCross + gSpine + gSwash),
  HT: gH + turn(gCross),
  RT: gLeft + gRArm + turn(gCross) + gDown,
  DE: gOval + move(16, gTall) + gBar,
  DH: gOval + move(16, gTall) + gDown,
  DY: gOval + move(16, gTall) + turn(gTail),
  HR: gH + turn(gRArm),
  IR: gI + turn(gRArm),
  NW: gN + gSpine,
  RR: both(gLeft + gRArm + gLine("M-15 -7 Q-1 -1 10 22", 5)),
  RU: gN + gRArm,
  ST: gS + turn(gCross) + gSpine,
  AF: gA + turn(gCross) + gDown,
  AG: gA + turn(gTail),
  AW: gA + gSpine,
  CH: gC + gDown + turn(gArch),
  DO: gOval + move(16, gTall),
  DU: gOval + move(16, gTall) + gLeft,
  EU: gE + gArch,
  FR: gF + turn(gRArm),
  OS: gOval + gLine("M-12 -10 C0 -2 12 2 14 14", 4),
  OT: gOval + turn(gCross),
  MR: gM + turn(gRArm),
  MS: gM + gLine("M-20 18 Q0 30 20 12", 3.5),
};

type GothicStroke = { column: number; shape: string; rank: number; returnLine: string };
function gStroke(column: number, shape: string, rank = 1, returnLine = ""): GothicStroke {
  return { column, shape, rank, returnLine };
}

const gPost = gStroke(-1, gLeft);
const gRiser = gStroke(-1, gUp, 4);
const gBow = gStroke(-1, gSide, 2, gLine("M-16 -13 Q-12 -25 5 -29 M-16 12 Q-15 28 5 24"));
const gShoulder = gStroke(1, gArch, 3, gLine("M-15 -10 Q12 -40 16 -14"));
const gStaff = gStroke(0, gTall, 4);
const gAscender = gStroke(1, move(16, gTall), 4);

function flipGothic(part: GothicStroke): GothicStroke {
  return gStroke(-part.column, turn(part.shape), part.rank, part.returnLine ? turn(part.returnLine) : "");
}

type GothicLetter = (GothicStroke | string)[];
const GOTHIC_LETTERS: Record<string, GothicLetter> = {
  A: [gBow, flipGothic(gPost), gCurl],
  B: [gRiser, gSmallLoop],
  C: [gBow, gCurl, gFoot],
  D: [gBow, gAscender, flipGothic(gBow).returnLine],
  E: [gBow, gFoot, gBar, gCurl],
  F: [gStroke(0, gF, 5)],
  G: [gBow, flipGothic(gPost), gCurl, gTail],
  H: [gRiser, gShoulder],
  I: [gStroke(0, gStem), gDot],
  J: [gJ],
  K: [gRiser, gKArm],
  L: [gStaff],
  M: [gM],
  N: [gPost, gShoulder],
  O: [gBow, flipGothic(gBow)],
  P: [flipGothic(gAscender), flipGothic(gBow), gBow.returnLine],
  Q: [flipGothic(gRiser), turn(gSmallLoop)],
  R: [gPost, gRArm],
  S: [gS],
  T: [gStaff, gCross],
  U: [flipGothic(gPost), flipGothic(gShoulder)],
  V: [gV],
  W: [turn(gM)],
  X: [gDiagonal, gSlash],
  Y: [flipGothic(gPost), flipGothic(gShoulder), gTail],
  Z: [gZ],
};

function gothicParts(text: string): GothicLetter {
  if (text.length === 1) return GOTHIC_LETTERS[text] ?? [gOval];
  const word = [...text]
    .map((letter, index) => {
      const shape = (GOTHIC_LETTERS[letter] ?? [gOval])
        .map((part) => (typeof part === "string" ? part : part.shape))
        .join("");
      return move((index - (text.length - 1) / 2) * 53, shape);
    })
    .join("");
  return [squeeze(1.4 / text.length, word)];
}

function composeGothic(a: string, b: string): string {
  const reverse = gothicParts(b).map((part) =>
    typeof part === "string" ? turn(part) : flipGothic(part),
  );
  const columns = new Map<number, GothicStroke>();
  const accents = new Set<string>();
  for (const part of [...gothicParts(a), ...reverse]) {
    if (typeof part === "string") {
      accents.add(part);
      continue;
    }
    const current = columns.get(part.column);
    if (!current || part.rank > current.rank) {
      if (current?.returnLine) accents.add(current.returnLine);
      columns.set(part.column, part);
    } else if (current.rank !== part.rank && part.returnLine) {
      accents.add(part.returnLine);
    }
  }
  return [...columns.values()].map((part) => part.shape).join("") + [...accents].join("");
}

function drawGothicPair(a: string, b: string): string {
  const k1 = orderedKey(a, b);
  if (GOTHIC_CUTS[k1]) return GOTHIC_CUTS[k1];
  const k2 = orderedKey(b, a);
  if (GOTHIC_CUTS[k2]) return turn(GOTHIC_CUTS[k2]);
  return a <= b ? composeGothic(a, b) : turn(composeGothic(b, a));
}

// =========================================================================
// STYLE 2 & 3: MODERN GEOMETRIC & CLEAN BRUSH (Monoline & Script Engines)
// =========================================================================

function makeStrokePath(d: string, widthScale = 1, filledDot?: { cx: number; cy: number; r: number }): string {
  if (filledDot) {
    return `<circle cx="${filledDot.cx}" cy="${filledDot.cy}" r="${filledDot.r}" fill="currentColor" stroke="none"/>`;
  }
  if (widthScale === 1) return `<path d="${d}"/>`;
  return `<path d="${d}" data-w="${widthScale}"/>`;
}

// Clean architectural geometric primitives (x in [-18, 18], y in [-28, 28], asc/desc +-42)
const GEO_CUTS: Record<string, string> = {
  // Exact 180° self-symmetrics
  HH: makeStrokePath("M-15 -28 V28 M15 -28 V28 M-15 0 H15"),
  II: makeStrokePath("M0 -28 V28 M-11 -28 H11 M-11 28 H11"),
  NN: makeStrokePath("M-15 28 V-28 L15 28 V-28"),
  OO: makeStrokePath("M-15 -13 A15 15 0 0 1 15 -13 V13 A15 15 0 0 1 -15 13 Z"),
  SS: makeStrokePath("M14 -17 C14 -28 -14 -28 -14 -14 C-14 -1 14 1 14 14 C14 28 -14 28 -14 17"),
  XX: makeStrokePath("M-15 -28 L15 28 M15 -28 L-15 28"),
  ZZ: makeStrokePath("M-15 -28 H15 L-15 28 H15"),

  // Exact natural rotational mates
  NU: makeStrokePath("M-15 28 V-25 M-15 -10 C-15 -28 15 -28 15 -10 V28"),
  DP: makeStrokePath("M15 -42 V28 M15 -8 C15 -28 -15 -28 -15 0 C-15 28 15 28 15 8"),
  BQ: makeStrokePath("M-15 -42 V28 M-15 -8 C-15 -28 15 -28 15 0 C15 28 -15 28 -15 8"),
  MW: makeStrokePath("M-20 28 V-25 M-20 -11 C-20 -27 0 -27 0 -11 V28 M0 -11 C0 -27 20 -27 20 -11 V28"),
  HY: makeStrokePath("M-15 -42 V28 M-15 -8 C-15 -27 15 -27 15 -8 V28 M-15 -42 C-15 -48 -5 -48 0 -44"),
  EA: makeStrokePath("M-14 0 H14 C14 -26 -14 -26 -14 0 C-14 26 12 28 15 18 M-14 -26 C-14 -36 -4 -38 4 -34"),
  IL: makeStrokePath("M0 -24 V28") + makeStrokePath("", 1, { cx: 0, cy: -38, r: 4.5 }),
  AV: makeStrokePath("M-16 28 L0 -28 L16 28 M-9 7 H9"),

  // Hand-crafted high-value geometric rotational pairs
  AA: both(makeStrokePath("M-17 28 L-2 -28 L13 18 M-11 4 H6")),
  CC: both(makeStrokePath("M12 -22 C-14 -28 -16 14 -6 24")),
  EE: both(makeStrokePath("M14 -24 C-14 -28 -16 2 -14 24")) + makeStrokePath("M-13 0 H13"),
  FF: both(makeStrokePath("M-4 28 V-28 C-4 -40 12 -40 16 -34 M-14 -8 H12")),
  GG: both(makeStrokePath("M14 -16 C12 -28 -15 -26 -15 0 C-15 24 8 28 15 14 V2 H3")),
  LL: makeStrokePath("M0 -40 V40 M0 -40 H12 M0 40 H-12"),
  MM: both(makeStrokePath("M-20 28 V-26 L0 2 L20 -26")),
  RR: both(makeStrokePath("M-14 28 V-26 H4 C16 -26 16 -4 4 -4 H-14 M2 -4 L15 24")),
  TT: both(makeStrokePath("M0 -32 V32 M-16 -24 H16")),
  VV: both(makeStrokePath("M-16 -28 L0 26 L12 -14")),
  CO: makeStrokePath("M14 -18 C8 -29 -15 -26 -15 0 C-15 26 8 29 14 18 M15 -10 V10", 0.55),
  CE: makeStrokePath("M14 -18 C8 -29 -15 -26 -15 0 C-15 26 8 29 14 18 M-14 0 H12"),
  OA: makeStrokePath("M-15 -12 A15 15 0 0 1 15 -12 V12 A15 15 0 0 1 -15 12 Z M-15 -18 C-15 -30 -4 -32 4 -28"),
  OF: makeStrokePath("M-15 -12 A15 15 0 0 1 15 -12 V12 A15 15 0 0 1 -15 12 Z M15 10 V34 C15 44 2 44 -4 40 M-2 16 H20"),
  EL: makeStrokePath("M-14 -40 V28 M-14 0 H12 C12 -24 -14 -24 -14 0 M-14 26 H14"),
  IV: makeStrokePath("M-10 -24 V28 M-10 -24 L14 26 L14 -24") + makeStrokePath("", 1, { cx: -10, cy: -38, r: 4.2 }),
  HN: makeStrokePath("M-15 -40 V28 M-15 -6 C-15 -26 15 -26 15 -6 V28 M-15 -14 L15 16"),
  MN: makeStrokePath("M-20 28 V-24 M-20 -10 C-20 -26 0 -26 0 -10 V28 M0 -10 C0 -26 20 -26 20 -10 V28 M-18 16 Q0 28 18 16"),
  MO: makeStrokePath("M-20 28 V-24 M-20 -10 C-20 -26 0 -26 0 -10 V28 M0 -10 C0 -26 20 -26 20 -10 V28 M-20 14 C-14 30 14 30 20 14"),
  AN: makeStrokePath("M-15 28 V-10 C-15 -27 15 -27 15 -10 V28 M15 0 C15 24 -15 24 -15 6"),
  HO: makeStrokePath("M-15 -40 V28 M-15 -8 C-15 -27 15 -27 15 -8 V28 M-15 12 C-15 28 15 28 15 12"),
  LO: makeStrokePath("M-12 -40 V26 M-12 -10 C-12 -28 16 -28 16 0 C16 28 -12 28 -12 10"),
  RO: makeStrokePath("M-15 28 V-26 M-15 -8 C-15 -27 15 -27 15 -8 C15 12 -15 14 -15 -4"),
  SN: makeStrokePath("M14 -18 C14 -28 -14 -28 -14 -14 C-14 -2 14 2 14 14 C14 28 -14 28 -14 16 M14 -24 V28 M-14 -24 V28"),
  ST: makeStrokePath("M14 -17 C14 -28 -14 -28 -14 -14 C-14 -1 14 1 14 14 C14 28 -14 28 -14 17 M0 -32 V32 M-16 26 H16"),
  DE: makeStrokePath("M15 -40 V28 M15 -8 C15 -28 -15 -28 -15 0 C-15 28 15 28 15 8 M-14 0 H14"),
  DO: makeStrokePath("M15 -40 V28 M15 -10 C15 -28 -15 -28 -15 0 C-15 28 15 28 15 10"),
  ER: makeStrokePath("M-14 0 H14 C14 -26 -14 -26 -14 0 C-14 26 12 28 15 18 M15 -24 V26"),
  AI: makeStrokePath("M12 -24 V28 M12 -8 C12 -26 -15 -26 -15 4 C-15 26 12 26 12 8") + makeStrokePath("", 1, { cx: 12, cy: 38, r: 4.2 }),
  AL: makeStrokePath("M14 -24 V40 M14 -8 C14 -26 -15 -26 -15 4 C-15 26 14 26 14 8"),
  MA: makeStrokePath("M-20 28 V-24 M-20 -10 C-20 -26 0 -26 0 -10 V28 M0 -10 C0 -26 20 -26 20 -10 V28 M-20 12 C-20 26 0 26 0 12"),
  TA: makeStrokePath("M0 -38 V28 M-16 -20 H16 M0 2 C-16 0 -16 26 0 24"),
  NI: makeStrokePath("M-15 28 V-25 M-15 -10 C-15 -28 15 -28 15 -10 V28") + makeStrokePath("", 1, { cx: 15, cy: 39, r: 4.2 }),
  EI: makeStrokePath("M-14 0 H14 C14 -26 -14 -26 -14 0 C-14 26 12 28 15 18") + makeStrokePath("", 1, { cx: -14, cy: 39, r: 4.2 }),
  DI: makeStrokePath("M15 -40 V28 M15 -8 C15 -28 -15 -28 -15 0 C-15 28 15 28 15 8") + makeStrokePath("", 1, { cx: 15, cy: 39, r: 4.2 }),
};

const GEO_LETTERS: Record<string, string> = {
  A: makeStrokePath("M-15 28 L0 -26 L15 28 M-9 8 H9"),
  B: makeStrokePath("M-14 -40 V28 M-14 -8 C-14 -26 14 -26 14 0 C14 26 -14 26 -14 8"),
  C: makeStrokePath("M13 -18 C8 -28 -15 -26 -15 0 C-15 26 8 28 13 18"),
  D: makeStrokePath("M14 -40 V28 M14 -8 C14 -26 -14 -26 -14 0 C-14 26 14 26 14 8"),
  E: makeStrokePath("M-14 0 H14 C14 -26 -14 -26 -14 0 C-14 26 12 28 14 18"),
  F: makeStrokePath("M-4 28 V-24 C-4 -40 12 -40 16 -34 M-14 -8 H10"),
  G: makeStrokePath("M14 -16 C12 -28 -14 -26 -14 0 C-14 24 14 24 14 4 V30 C14 44 -10 44 -14 36"),
  H: makeStrokePath("M-15 -40 V28 M-15 -8 C-15 -26 15 -26 15 -8 V28"),
  I: makeStrokePath("M0 -24 V28") + makeStrokePath("", 1, { cx: 0, cy: -38, r: 4.5 }),
  J: makeStrokePath("M8 -24 V28 C8 44 -12 44 -15 34") + makeStrokePath("", 1, { cx: 8, cy: -38, r: 4.5 }),
  K: makeStrokePath("M-14 -40 V28 M14 -24 L-14 4 M-4 -4 L15 28"),
  L: makeStrokePath("M-2 -40 V24 C-2 28 6 28 12 26"),
  M: makeStrokePath("M-20 28 V-24 M-20 -10 C-20 -26 0 -26 0 -10 V28 M0 -10 C0 -26 20 -26 20 -10 V28"),
  N: makeStrokePath("M-15 28 V-24 M-15 -10 C-15 -26 15 -26 15 -10 V28"),
  O: makeStrokePath("M-15 -13 A15 15 0 0 1 15 -13 V13 A15 15 0 0 1 -15 13 Z"),
  P: makeStrokePath("M-14 -24 V42 M-14 -8 C-14 -26 14 -26 14 0 C14 26 -14 26 -14 8"),
  Q: makeStrokePath("M14 -24 V42 M14 -8 C14 -26 -14 -26 -14 0 C-14 26 14 26 14 8"),
  R: makeStrokePath("M-12 28 V-24 M-12 -8 C-12 -26 12 -26 15 -16"),
  S: makeStrokePath("M14 -17 C14 -28 -14 -28 -14 -14 C-14 -1 14 1 14 14 C14 28 -14 28 -14 17"),
  T: makeStrokePath("M0 -38 V22 C0 28 10 28 14 24 M-14 -16 H14"),
  U: makeStrokePath("M-15 -24 V10 C-15 26 15 26 15 10 V-24"),
  V: makeStrokePath("M-15 -24 L0 26 L15 -24"),
  W: makeStrokePath("M-20 -24 V10 C-20 26 0 26 0 10 V-24 M0 10 C0 26 20 26 20 10 V-24"),
  X: makeStrokePath("M-15 -26 L15 26 M15 -26 L-15 26"),
  Y: makeStrokePath("M-15 -24 V6 C-15 24 15 24 15 6 V-24 M15 6 V30 C15 44 -8 44 -14 38"),
  Z: makeStrokePath("M-15 -26 H15 L-15 26 H15"),
};

function drawGeoWordChunk(text: string): string {
  if (text.length === 1) return GEO_LETTERS[text] ?? GEO_LETTERS.O;
  const inner = [...text]
    .map((ch, i) => move((i - (text.length - 1) / 2) * 44, GEO_LETTERS[ch] ?? GEO_LETTERS.O))
    .join("");
  return squeeze(1.32 / text.length, inner);
}

function drawGeometricPair(a: string, b: string): string {
  const k1 = orderedKey(a, b);
  if (GEO_CUTS[k1]) return GEO_CUTS[k1];
  const k2 = orderedKey(b, a);
  if (GEO_CUTS[k2]) return turn(GEO_CUTS[k2]);
  // Deterministic symmetric blend for non-cut pairs:
  // Render primary read + subtle secondary rotated stroke unified on shared center
  if (a <= b) {
    return `${drawGeoWordChunk(a)}<g opacity="0.92">${turn(drawGeoWordChunk(b))}</g>`;
  }
  return turn(`${drawGeoWordChunk(b)}<g opacity="0.92">${turn(drawGeoWordChunk(a))}</g>`);
}

// =========================================================================
// Layout & Symmetry Engine
// =========================================================================

export function classifyPair(front: string, back: string): PairTier {
  if (front.length > 1 || back.length > 1) return "morph";
  const k1 = orderedKey(front, back);
  const k2 = orderedKey(back, front);
  if (NATURAL_PAIR_KEYS.has(k1) || NATURAL_PAIR_KEYS.has(k2)) return "natural";
  if (GOTHIC_CUTS[k1] || GOTHIC_CUTS[k2] || GEO_CUTS[k1] || GEO_CUTS[k2]) return "crafted";
  return "morph";
}

function tierLabel(tier: PairTier): string {
  if (tier === "natural") return "Natural 180°";
  if (tier === "crafted") return "Hand-Crafted";
  return "Artistic Morph";
}

function cellAdvance(front: string, back: string): number {
  const joined = front + back;
  if (front.length + back.length > 2) return 76;
  if (/^[IL]+$/.test(joined)) return 32;
  if (/[MW]/.test(joined)) return 64;
  return 50;
}

export function layoutAmbigram(topRaw: string, bottomRaw?: string): AmbigramLayoutResult {
  const top = sanitizeAmbigramWord(topRaw) || "SWIMS";
  const bottomClean = bottomRaw !== undefined ? sanitizeAmbigramWord(bottomRaw) : "";
  const bottom = bottomClean || top;
  const isDual = bottom !== top;

  const count = Math.min(top.length, bottom.length);
  const topChunks = chunks(top, count);
  const bottomChunks = chunks(bottom, count).reverse();

  let naturalCount = 0;
  let craftedCount = 0;
  let morphCount = 0;

  const cells: AmbigramCell[] = topChunks.map((front, i) => {
    const back = bottomChunks[i];
    const tier = classifyPair(front, back);
    if (tier === "natural") naturalCount += 1;
    else if (tier === "crafted") craftedCount += 1;
    else morphCount += 1;
    return {
      front,
      back,
      id: `${front}/${back}`,
      advance: cellAdvance(front, back),
      tier,
      tierLabel: tierLabel(tier),
    };
  });

  const rawPoints = cells.reduce(
    (sum, c) => sum + (c.tier === "natural" ? 100 : c.tier === "crafted" ? 80 : 54),
    0,
  );
  const lengthPenalty = Math.abs(top.length - bottom.length) * 6;
  const symmetryScore = Math.max(38, Math.min(100, Math.round(rawPoints / cells.length - lengthPenalty)));

  let honestNote: string;
  if (symmetryScore >= 92) {
    honestNote =
      "Natural symmetry hit: every letter flips cleanly into its partner with near-zero distortion.";
  } else if (symmetryScore >= 76) {
    honestNote =
      "Balanced rotational pairing: hand-crafted strokes hold both readings cleanly—try Gothic Ink or Modern Geometric.";
  } else if (top.length !== bottom.length) {
    honestNote = `Different lengths (${top.length} vs ${bottom.length}) merge extra letters into compact glyphs. Matching letter counts improves legibility.`;
  } else {
    honestNote =
      "Challenging letter pair detected: some letters (like G, K, R, or J) need stylized strokes to work upside-down. Shorter natural words read sharpest.";
  }

  return {
    top,
    bottom,
    isDual,
    cells,
    symmetryScore,
    naturalCount,
    craftedCount,
    morphCount,
    honestNote,
  };
}

export function rotateLayout(cells: readonly AmbigramCell[]): AmbigramCell[] {
  return cells
    .slice()
    .reverse()
    .map((c) => ({
      front: c.back,
      back: c.front,
      id: `${c.back}/${c.front}`,
      advance: c.advance,
      tier: c.tier,
      tierLabel: c.tierLabel,
    }));
}

// =========================================================================
// Master SVG Renderer (3 distinct styles + themes + weights + shadows)
// =========================================================================

export function renderAmbigramSvg(options: RenderAmbigramOptions): RenderedAmbigram {
  const style: AmbigramStyleId = options.style ?? "geometric";
  const inkColor = options.inkColor ?? "#00e5ff";
  const backgroundColor = options.backgroundColor ?? "transparent";
  const strokeSpec = getStrokeWeightSpec(options.strokeWeight ?? "medium");
  const shadowStyle: ShadowStyleId = options.shadowStyle ?? "none";
  const ornaments = options.ornaments ?? true;

  const layout = layoutAmbigram(options.top, options.bottom);
  const padX = 36;
  const height = 160;
  const centerY = height / 2;

  let cursor = padX;
  const cellMarkup = layout.cells
    .map(({ front, back, advance }) => {
      const cx = cursor + advance / 2;
      cursor += advance;
      const glyph =
        style === "gothic" ? drawGothicPair(front, back) : drawGeometricPair(front, back);
      return `<g transform="translate(${cx.toFixed(1)} ${centerY})">${glyph}</g>`;
    })
    .join("");

  const width = Math.round(cursor + padX);
  const centerX = width / 2;

  // Symmetric ornamental accent rules (100% 180°-rotationally symmetric around centerX, centerY)
  const barHalf = Math.max(24, Math.min(width / 2 - 26, (width - padX * 2) * 0.42));
  const ornamentMarkup = ornaments
    ? `<g fill="none" stroke="${inkColor}" opacity="0.45" stroke-linecap="round">` +
      `<path stroke-width="1.6" d="M${(centerX - barHalf).toFixed(1)} 18 H${(centerX - 10).toFixed(1)} M${(centerX + 10).toFixed(1)} 18 H${(centerX + barHalf).toFixed(1)}"/>` +
      `<path stroke-width="1.6" d="M${(centerX - barHalf).toFixed(1)} ${height - 18} H${(centerX - 10).toFixed(1)} M${(centerX + 10).toFixed(1)} ${height - 18} H${(centerX + barHalf).toFixed(1)}"/>` +
      `<polygon fill="${inkColor}" stroke="none" points="${centerX},13 ${centerX + 4.5},18 ${centerX},23 ${centerX - 4.5},18"/>` +
      `<polygon fill="${inkColor}" stroke="none" points="${centerX},${height - 23} ${centerX + 4.5},${height - 18} ${centerX},${height - 13} ${centerX - 4.5},${height - 18}"/>` +
      `</g>`
    : "";

  // Filter / shadow definitions
  let defs = "";
  let filterAttr = "";
  if (shadowStyle === "soft") {
    defs = `<defs><filter id="amb-shadow" x="-15%" y="-15%" width="130%" height="130%"><feDropShadow dx="0" dy="5" stdDeviation="4" flood-color="#000000" flood-opacity="0.45"/></filter></defs>`;
    filterAttr = ` filter="url(#amb-shadow)"`;
  } else if (shadowStyle === "neon") {
    defs = `<defs><filter id="amb-glow" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="4.5" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>`;
    filterAttr = ` filter="url(#amb-glow)"`;
  }

  // Style-specific group transforms & stroke attributes (symmetric around centerX, centerY!)
  let styleGroupOpen = "";
  const styleGroupClose = "</g>";
  if (style === "gothic") {
    const padStroke = strokeSpec.gothicPad > 0
      ? ` stroke="${inkColor}" stroke-width="${strokeSpec.gothicPad}" stroke-linejoin="round"`
      : "";
    styleGroupOpen = `<g color="${inkColor}" transform="translate(${centerX} ${centerY}) skewX(-7) translate(${-centerX} ${-centerY})"${padStroke}>`;
  } else if (style === "brush") {
    styleGroupOpen = `<g color="${inkColor}" fill="none" stroke="${inkColor}" stroke-width="${strokeSpec.brushWidth}" stroke-linecap="round" stroke-linejoin="round" transform="translate(${centerX} ${centerY}) skewX(-11) scale(1.03 0.96) translate(${-centerX} ${-centerY})">`;
  } else {
    // Modern Geometric
    styleGroupOpen = `<g color="${inkColor}" fill="none" stroke="${inkColor}" stroke-width="${strokeSpec.geoWidth}" stroke-linecap="round" stroke-linejoin="round">`;
  }

  // Ink Offset shadow renders a crisp shifted duplicate underneath
  const offsetUnderlay =
    shadowStyle === "offset"
      ? `<g transform="translate(4 4)" opacity="0.28">${styleGroupOpen}${cellMarkup}${styleGroupClose}</g>`
      : "";

  const bgRect =
    backgroundColor && backgroundColor !== "transparent"
      ? `<rect width="${width}" height="${height}" fill="${backgroundColor}"/>`
      : "";

  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${layout.isDual ? `${layout.top} and ${layout.bottom}` : layout.top} rotational ambigram">` +
    defs +
    bgRect +
    ornamentMarkup +
    `<g${filterAttr}>` +
    offsetUnderlay +
    styleGroupOpen +
    cellMarkup +
    styleGroupClose +
    `</g></svg>`;

  return { svg, width, height, layout };
}

// =========================================================================
// Lightweight (<2KB) Web Audio 180° Rotational Whoosh & Lock Chime
// Default muted — respects shared ToySoundToggle (`isToySfxEnabled()`).
// =========================================================================

let ambigramAudioCtx: AudioContext | null = null;

function getAmbigramAudioCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const w = window as Window & { webkitAudioContext?: typeof AudioContext };
  const Ctor = window.AudioContext ?? w.webkitAudioContext;
  if (!Ctor) return null;
  try {
    if (!ambigramAudioCtx) ambigramAudioCtx = new Ctor();
    if (ambigramAudioCtx.state === "suspended") void ambigramAudioCtx.resume().catch(() => {});
    return ambigramAudioCtx;
  } catch {
    return null;
  }
}

export function playAmbigramFlipSfx(inverted: boolean): void {
  if (!isToySfxEnabled()) return;
  const ctx = getAmbigramAudioCtx();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;
    // Soft rotational sweep
    const sweep = ctx.createOscillator();
    const sweepGain = ctx.createGain();
    sweep.type = "sine";
    sweep.frequency.setValueAtTime(inverted ? 260 : 420, now);
    sweep.frequency.exponentialRampToValueAtTime(inverted ? 520 : 280, now + 0.18);
    sweepGain.gain.setValueAtTime(0.001, now);
    sweepGain.gain.linearRampToValueAtTime(0.055, now + 0.04);
    sweepGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.21);
    sweep.connect(sweepGain);
    sweepGain.connect(ctx.destination);
    sweep.start(now);
    sweep.stop(now + 0.22);

    // Crisp symmetry settle lock ping
    const ping = ctx.createOscillator();
    const pingGain = ctx.createGain();
    ping.type = "triangle";
    ping.frequency.setValueAtTime(inverted ? 784 : 659.25, now + 0.16);
    pingGain.gain.setValueAtTime(0.001, now + 0.16);
    pingGain.gain.linearRampToValueAtTime(0.05, now + 0.18);
    pingGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.34);
    ping.connect(pingGain);
    pingGain.connect(ctx.destination);
    ping.start(now + 0.16);
    ping.stop(now + 0.35);
  } catch {
    /* Web Audio is strictly decorative */
  }
}
