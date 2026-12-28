// 100% browser-local, zero-AI FIGlet / Unicode ASCII Art banner font engine.
// Includes 8 built-in fonts: Classic Standard, Cyber Slant, Bold Block, 3D Shadow,
// Unix Banner, Double Box, Compact Mini, and High-Res Braille.

export type AsciiFontId =
  | "standard"
  | "slant"
  | "block"
  | "shadow"
  | "banner"
  | "box"
  | "mini"
  | "braille";

export type AsciiFrameId = "none" | "single" | "double" | "comment" | "hash";

export interface AsciiFontMeta {
  id: AsciiFontId;
  name: string;
  badge: string;
  height: number;
  style: "ASCII" | "Unicode";
  description: string;
  bestFor: string;
}

export interface AsciiFrameMeta {
  id: AsciiFrameId;
  label: string;
  preview: string;
}

export interface RenderTextAsciiOptions {
  font: AsciiFontId;
  letterSpacing?: number; // 0..3
  frame?: AsciiFrameId;
  maxLineChars?: number; // soft word-wrap input chars per banner line (0 = no wrap)
}

export interface RenderTextAsciiResult {
  art: string;
  lines: number;
  width: number;
  chars: number;
  font: AsciiFontMeta;
}

export const ASCII_FONTS: readonly AsciiFontMeta[] = [
  {
    id: "standard",
    name: "Standard FIGlet",
    badge: "Classic",
    height: 5,
    style: "ASCII",
    description: "Classic 5-row outlined ASCII banner letters using slashes, bars, and underscores.",
    bestFor: "README headers, CLI welcome screens & code comments",
  },
  {
    id: "slant",
    name: "Slant FIGlet",
    badge: "Italic",
    height: 5,
    style: "ASCII",
    description: "Forward-leaning italic ASCII banner lettering with dynamic diagonal strokes.",
    bestFor: "Retro game titles, terminal MOTDs & Discord headers",
  },
  {
    id: "block",
    name: "Solid Block",
    badge: "Bold",
    height: 4,
    style: "Unicode",
    description: "High-impact Unicode half-block (█▀▄) arcade typography with crisp edges.",
    bestFor: "Discord announcements, GitHub profiles & Twitch panels",
  },
  {
    id: "shadow",
    name: "3D Shadow",
    badge: "Depth",
    height: 6,
    style: "Unicode",
    description: "Heavy solid blocks paired with a 1-cell southeast shade (░) drop shadow.",
    bestFor: "Hero banners, game-over screens & retro posters",
  },
  {
    id: "banner",
    name: "Unix Banner",
    badge: "Retro",
    height: 7,
    style: "ASCII",
    description: "Traditional 7-row hash (#) dot-matrix banner modeled after classic Unix terminals.",
    bestFor: "Pure 7-bit ASCII logs, shell scripts & email signatures",
  },
  {
    id: "box",
    name: "Double Box",
    badge: "Geometric",
    height: 5,
    style: "Unicode",
    description: "Architectural double-line Unicode box-drawing (╔═╗║╚╝) display letters.",
    bestFor: "Documentation dividers, changelogs & TUI dashboards",
  },
  {
    id: "mini",
    name: "Compact Mini",
    badge: "3-Row",
    height: 3,
    style: "ASCII",
    description: "Ultra-compact 3-line pure ASCII lettering built to fit narrow mobile viewports.",
    bestFor: "Mobile chats, short bios & inline section markers",
  },
  {
    id: "braille",
    name: "Braille Dots",
    badge: "Micro",
    height: 2,
    style: "Unicode",
    description: "Subpixel 2×4 Unicode Braille matrix packing a full 5×7 glyph into just 2 rows.",
    bestFor: "Compact signatures, Discord statuses & micro-banners",
  },
] as const;

export const ASCII_FRAMES: readonly AsciiFrameMeta[] = [
  { id: "none", label: "No Border", preview: "Plain" },
  { id: "single", label: "Single Box", preview: "┌──┐" },
  { id: "double", label: "Double Box", preview: "╔══╗" },
  { id: "comment", label: "Code Comment", preview: "/* */" },
  { id: "hash", label: "Hash Banner", preview: "####" },
] as const;

export const ASCII_TEXT_PRESETS = [
  { label: "ASCII ART", text: "ASCII ART", font: "standard" as AsciiFontId },
  { label: "HELLO", text: "HELLO", font: "block" as AsciiFontId },
  { label: "GAME OVER", text: "GAME OVER", font: "shadow" as AsciiFontId },
  { label: "RETRO 2027", text: "RETRO 2027", font: "slant" as AsciiFontId },
  { label: "README", text: "README", font: "box" as AsciiFontId },
  { label: "CYBER", text: "CYBER", font: "banner" as AsciiFontId },
] as const;

// ---------------------------------------------------------------------------
// 1. Original 5x7 Bitmap Matrix (drives Solid Block, Unix Banner, Braille Dots)
//    Every glyph is strictly 7 rows x 5 columns ('1' = ink, '0' = empty).
// ---------------------------------------------------------------------------
const BITMAP_5X7: Record<string, readonly string[]> = {
  " ": ["0000", "0000", "0000", "0000", "0000", "0000", "0000"],
  A: ["01110", "10001", "10001", "11111", "10001", "10001", "10001"],
  B: ["11110", "10001", "10001", "11110", "10001", "10001", "11110"],
  C: ["01110", "10001", "10000", "10000", "10000", "10001", "01110"],
  D: ["11110", "10001", "10001", "10001", "10001", "10001", "11110"],
  E: ["11111", "10000", "10000", "11110", "10000", "10000", "11111"],
  F: ["11111", "10000", "10000", "11110", "10000", "10000", "10000"],
  G: ["01110", "10001", "10000", "10111", "10001", "10001", "01110"],
  H: ["10001", "10001", "10001", "11111", "10001", "10001", "10001"],
  I: ["11111", "00100", "00100", "00100", "00100", "00100", "11111"],
  J: ["00111", "00010", "00010", "00010", "10010", "10010", "01100"],
  K: ["10001", "10010", "10100", "11000", "10100", "10010", "10001"],
  L: ["10000", "10000", "10000", "10000", "10000", "10000", "11111"],
  M: ["10001", "11011", "10101", "10101", "10001", "10001", "10001"],
  N: ["10001", "11001", "10101", "10011", "10001", "10001", "10001"],
  O: ["01110", "10001", "10001", "10001", "10001", "10001", "01110"],
  P: ["11110", "10001", "10001", "11110", "10000", "10000", "10000"],
  Q: ["01110", "10001", "10001", "10001", "10101", "10010", "01101"],
  R: ["11110", "10001", "10001", "11110", "10100", "10010", "10001"],
  S: ["01111", "10000", "10000", "01110", "00001", "00001", "11110"],
  T: ["11111", "00100", "00100", "00100", "00100", "00100", "00100"],
  U: ["10001", "10001", "10001", "10001", "10001", "10001", "01110"],
  V: ["10001", "10001", "10001", "10001", "10001", "01010", "00100"],
  W: ["10001", "10001", "10001", "10101", "10101", "11011", "10001"],
  X: ["10001", "10001", "01010", "00100", "01010", "10001", "10001"],
  Y: ["10001", "10001", "01010", "00100", "00100", "00100", "00100"],
  Z: ["11111", "00001", "00010", "00100", "01000", "10000", "11111"],
  "0": ["01110", "10001", "10011", "10101", "11001", "10001", "01110"],
  "1": ["00100", "01100", "00100", "00100", "00100", "00100", "01110"],
  "2": ["01110", "10001", "00001", "00110", "01000", "10000", "11111"],
  "3": ["11110", "00001", "00001", "01110", "00001", "00001", "11110"],
  "4": ["00010", "00110", "01010", "10010", "11111", "00010", "00010"],
  "5": ["11111", "10000", "11110", "00001", "00001", "10001", "01110"],
  "6": ["01110", "10000", "11110", "10001", "10001", "10001", "01110"],
  "7": ["11111", "00001", "00010", "00100", "01000", "01000", "01000"],
  "8": ["01110", "10001", "10001", "01110", "10001", "10001", "01110"],
  "9": ["01110", "10001", "10001", "01111", "00001", "00010", "01100"],
  "!": ["010", "010", "010", "010", "010", "000", "010"],
  "?": ["01110", "10001", "00001", "00110", "00100", "00000", "00100"],
  ".": ["000", "000", "000", "000", "000", "010", "010"],
  ",": ["000", "000", "000", "000", "000", "010", "100"],
  "-": ["00000", "00000", "00000", "11111", "00000", "00000", "00000"],
  "_": ["00000", "00000", "00000", "00000", "00000", "00000", "11111"],
  ":": ["000", "010", "010", "000", "010", "010", "000"],
  "+": ["00000", "00100", "00100", "11111", "00100", "00100", "00000"],
  "/": ["00001", "00010", "00010", "00100", "01000", "01000", "10000"],
  "#": ["01010", "01010", "11111", "01010", "11111", "01010", "01010"],
  "@": ["01110", "10001", "10111", "10101", "10111", "10000", "01110"],
  "&": ["01100", "10010", "10100", "01000", "10101", "10010", "01101"],
  "(": ["0010", "0100", "1000", "1000", "1000", "0100", "0010"],
  ")": ["0100", "0010", "0001", "0001", "0001", "0010", "0100"],
  "'": ["010", "010", "000", "000", "000", "000", "000"],
  "\"": ["101", "101", "000", "000", "000", "000", "000"],
  "*": ["00000", "10101", "01110", "11111", "01110", "10101", "00000"],
  "=": ["00000", "00000", "11111", "00000", "11111", "00000", "00000"],
  "~": ["00000", "00000", "01001", "10110", "00000", "00000", "00000"],
};

// ---------------------------------------------------------------------------
// 2. Original 5x5 Bitmap Matrix (drives 3D Shadow 6-row font)
// ---------------------------------------------------------------------------
const BITMAP_5X5: Record<string, readonly string[]> = {
  " ": ["000", "000", "000", "000", "000"],
  A: ["01110", "10001", "11111", "10001", "10001"],
  B: ["11110", "10001", "11110", "10001", "11110"],
  C: ["01111", "10000", "10000", "10000", "01111"],
  D: ["11110", "10001", "10001", "10001", "11110"],
  E: ["11111", "10000", "11110", "10000", "11111"],
  F: ["11111", "10000", "11110", "10000", "10000"],
  G: ["01111", "10000", "10111", "10001", "01110"],
  H: ["10001", "10001", "11111", "10001", "10001"],
  I: ["11111", "00100", "00100", "00100", "11111"],
  J: ["00111", "00010", "00010", "10010", "01100"],
  K: ["10001", "10010", "11100", "10010", "10001"],
  L: ["10000", "10000", "10000", "10000", "11111"],
  M: ["10001", "11011", "10101", "10001", "10001"],
  N: ["10001", "11001", "10101", "10011", "10001"],
  O: ["01110", "10001", "10001", "10001", "01110"],
  P: ["11110", "10001", "11110", "10000", "10000"],
  Q: ["01110", "10001", "10101", "10010", "01101"],
  R: ["11110", "10001", "11110", "10010", "10001"],
  S: ["01111", "10000", "01110", "00001", "11110"],
  T: ["11111", "00100", "00100", "00100", "00100"],
  U: ["10001", "10001", "10001", "10001", "01110"],
  V: ["10001", "10001", "10001", "01010", "00100"],
  W: ["10001", "10001", "10101", "11011", "10001"],
  X: ["10001", "01010", "00100", "01010", "10001"],
  Y: ["10001", "01010", "00100", "00100", "00100"],
  Z: ["11111", "00010", "00100", "01000", "11111"],
  "0": ["01110", "10011", "10101", "11001", "01110"],
  "1": ["00100", "01100", "00100", "00100", "01110"],
  "2": ["01110", "10001", "00110", "01000", "11111"],
  "3": ["11110", "00001", "01110", "00001", "11110"],
  "4": ["10010", "10010", "11111", "00010", "00010"],
  "5": ["11111", "10000", "11110", "00001", "11110"],
  "6": ["01111", "10000", "11110", "10001", "01110"],
  "7": ["11111", "00010", "00100", "01000", "01000"],
  "8": ["01110", "10001", "01110", "10001", "01110"],
  "9": ["01110", "10001", "01111", "00001", "11110"],
  "!": ["1", "1", "1", "0", "1"],
  "?": ["01110", "00001", "00110", "00000", "00100"],
  ".": ["0", "0", "0", "0", "1"],
  ",": ["00", "00", "00", "01", "10"],
  "-": ["0000", "0000", "1111", "0000", "0000"],
  "_": ["0000", "0000", "0000", "0000", "1111"],
  ":": ["0", "1", "0", "1", "0"],
  "+": ["00100", "00100", "11111", "00100", "00100"],
  "/": ["0001", "0010", "0100", "1000", "1000"],
  "#": ["01010", "11111", "01010", "11111", "01010"],
  "@": ["01110", "10111", "10101", "10000", "01110"],
  "&": ["01100", "10010", "01101", "10010", "01101"],
  "(": ["01", "10", "10", "10", "01"],
  ")": ["10", "01", "01", "01", "10"],
  "'": ["1", "1", "0", "0", "0"],
  "\"": ["101", "101", "000", "000", "000"],
  "*": ["10101", "01110", "11111", "01110", "10101"],
  "=": ["0000", "1111", "0000", "1111", "0000"],
  "~": ["00000", "01001", "10110", "00000", "00000"],
};

// ---------------------------------------------------------------------------
// 3. Hand-crafted Classic FIGlet Standard (5-row ASCII)
// ---------------------------------------------------------------------------
const STANDARD_5: Record<string, readonly string[]> = {
  " ": ["    ", "    ", "    ", "    ", "    "],
  A: ["   _   ", "  /_\\  ", " / _ \\ ", "/_/ \\_\\", "       "],
  B: [" ___  ", "| _ ) ", "| _ \\ ", "|___/ ", "      "],
  C: ["  ___ ", " / __|", "| (__ ", " \\___|", "      "],
  D: [" ___  ", "|   \\ ", "| |) |", "|___/ ", "      "],
  E: [" ___ ", "| __|", "| _| ", "|___|", "     "],
  F: [" ___ ", "| __|", "| _| ", "|_|  ", "     "],
  G: ["  ___ ", " / __|", "| (_ |", " \\___|", "      "],
  H: [" _  _ ", "| || |", "| __ |", "|_||_|", "      "],
  I: [" ___ ", "|_ _|", " | | ", "|___|", "     "],
  J: ["    _ ", " _ | |", "| || |", " \\__/ ", "      "],
  K: [" _  __", "| |/ /", "| ' < ", "|_|\\_\\", "      "],
  L: [" _    ", "| |   ", "| |__ ", "|____|", "      "],
  M: [" __  __ ", "|  \\/  |", "| |\\/| |", "|_|  |_|", "        "],
  N: [" _  _ ", "| \\| |", "| .` |", "|_|\\_|", "      "],
  O: ["  ___  ", " / _ \\ ", "| (_) |", " \\___/ ", "       "],
  P: [" ___  ", "| _ \\ ", "|  _/ ", "|_|   ", "      "],
  Q: ["  ___  ", " / _ \\ ", "| (_) |", " \\__\\_\\", "       "],
  R: [" ___  ", "| _ \\ ", "|   / ", "|_|_\\ ", "      "],
  S: [" ___ ", "/ __|", "\\__ \\", "|___/", "     "],
  T: [" _____ ", "|_   _|", "  | |  ", "  |_|  ", "       "],
  U: [" _   _ ", "| | | |", "| |_| |", " \\___/ ", "       "],
  V: ["__   __", "\\ \\ / /", " \\ V / ", "  \\_/  ", "       "],
  W: ["__      __", "\\ \\    / /", " \\ \\/\\/ / ", "  \\_/\\_/  ", "          "],
  X: ["__  __", "\\ \\/ /", " >  < ", "/_/\\_\\", "      "],
  Y: ["__   __", "\\ \\ / /", " \\ V / ", "  |_|  ", "       "],
  Z: [" ____", "|_  /", " / / ", "/___|", "     "],
  "0": ["  __  ", " /  \\ ", "| () |", " \\__/ ", "      "],
  "1": [" _ ", "/ |", "| |", "|_|", "   "],
  "2": [" ___ ", "|_  )", " / / ", "/___|", "     "],
  "3": [" ____", "|__ /", " |_ \\", "|___/", "     "],
  "4": [" _ _  ", "| | | ", "|_  _|", "  |_| ", "      "],
  "5": [" ___ ", "| __|", "|__ \\", "|___/", "     "],
  "6": ["  __ ", " / / ", "/ _ \\", "\\___/", "     "],
  "7": [" ____", "|__  |", "  / / ", " /_/  ", "      "],
  "8": [" ___ ", "( _ )", "/ _ \\", "\\___/", "     "],
  "9": [" ___ ", "/ _ \\", "\\_, /", " /_/ ", "     "],
  "!": [" _ ", "| |", "|_|", "(_)", "   "],
  "?": [" ___ ", "|__ \\", "  /_/", " (_) ", "     "],
  ".": ["   ", "   ", " _ ", "(_)", "   "],
  ",": ["   ", "   ", " _ ", "( )", "|/ "],
  "-": ["     ", " ___ ", "|___|", "     ", "     "],
  "_": ["     ", "     ", "     ", "_____", "     "],
  ":": ["   ", "(_)", " _ ", "(_)", "   "],
  "+": ["     ", " _| |_", "|_   _|", "  |_|  ", "       "],
  "/": ["    __", "   / /", "  / / ", " /_/  ", "      "],
  "#": ["  _ _  ", "_| | |_", "_     _", " |_|_| ", "       "],
  "@": ["  ____  ", " / __ \\ ", "| / _` |", " \\__,_| ", "        "],
  "&": ["  __  ", " / _| ", "| (_\\ ", " \\__/\\", "      "],
  "(": ["  __", " / /", "| | ", " \\_\\", "    "],
  ")": ["__  ", "\\ \\ ", " | |", "/_/ ", "    "],
  "'": [" _ ", "( )", "|/ ", "   ", "   "],
  "\"": [" _ _ ", "( | )", " V V ", "     ", "     "],
  "*": ["     ", " \\|/ ", "--*--", " /|\\ ", "     "],
  "=": ["     ", " ___ ", "|___|", "|___|", "     "],
  "~": ["      ", " /\\/\\ ", "/    \\", "      ", "      "],
};

// ---------------------------------------------------------------------------
// 4. Hand-crafted Double-Line Unicode Box Font (5-row)
// ---------------------------------------------------------------------------
const BOX_5: Record<string, readonly string[]> = {
  " ": ["    ", "    ", "    ", "    ", "    "],
  A: ["╔═══╗", "║   ║", "╠═══╣", "║   ║", "╚   ╝"],
  B: ["╔══╗ ", "║  ║ ", "╠══╩╗", "║   ║", "╚═══╝"],
  C: ["╔═══╗", "║    ", "║    ", "║    ", "╚═══╝"],
  D: ["╔══╗ ", "║  ╚╗", "║   ║", "║  ╔╝", "╚══╝ "],
  E: ["╔═══╗", "║    ", "╠══╗ ", "║    ", "╚═══╝"],
  F: ["╔═══╗", "║    ", "╠══╗ ", "║    ", "╚    "],
  G: ["╔═══╗", "║    ", "║ ╔═╗", "║   ║", "╚═══╝"],
  H: ["╔   ╗", "║   ║", "╠═══╣", "║   ║", "╚   ╝"],
  I: ["╔═╦═╗", "  ║  ", "  ║  ", "  ║  ", "╚═╩═╝"],
  J: ["  ╔═╗", "    ║", "    ║", "║   ║", "╚═══╝"],
  K: ["╔  ╔╝", "║ ╔╝ ", "╠═╩╗ ", "║  ╚╗", "╚   ╝"],
  L: ["╔    ", "║    ", "║    ", "║    ", "╚═══╝"],
  M: ["╔╗ ╔╗", "║╚╦╝║", "║ ║ ║", "║   ║", "╚   ╝"],
  N: ["╔╗  ╗", "║╚╗ ║", "║ ╚╗║", "║  ╚║", "╚   ╝"],
  O: ["╔═══╗", "║   ║", "║   ║", "║   ║", "╚═══╝"],
  P: ["╔═══╗", "║   ║", "╠═══╝", "║    ", "╚    "],
  Q: ["╔═══╗", "║   ║", "║   ║", "║ ╚╗║", "╚══╩╝"],
  R: ["╔═══╗", "║   ║", "╠══╦╝", "║  ╚╗", "╚   ╝"],
  S: ["╔═══╗", "║    ", "╚═══╗", "    ║", "╚═══╝"],
  T: ["╔═╦═╗", "  ║  ", "  ║  ", "  ║  ", "  ╩  "],
  U: ["╔   ╗", "║   ║", "║   ║", "║   ║", "╚═══╝"],
  V: ["╔   ╗", "║   ║", "║   ║", "╚╗ ╔╝", " ╚═╝ "],
  W: ["╔   ╗", "║   ║", "║ ║ ║", "║╔╩╗║", "╚╝ ╚╝"],
  X: ["╔   ╗", "╚╗ ╔╝", " ╠═╣ ", "╔╝ ╚╗", "╚   ╝"],
  Y: ["╔   ╗", "╚╗ ╔╝", " ╚╦╝ ", "  ║  ", "  ╩  "],
  Z: ["╔═══╗", "   ╔╝", "  ╔╝ ", " ╔╝  ", "╚═══╝"],
  "0": ["╔═══╗", "║  ╔║", "║ ╔╝║", "║╔╝ ║", "╚═══╝"],
  "1": [" ╔╗  ", "╔╝║  ", "  ║  ", "  ║  ", "╚═╩═╝"],
  "2": ["╔═══╗", "    ║", "╔═══╝", "║    ", "╚═══╝"],
  "3": ["╔═══╗", "    ║", " ═══╣", "    ║", "╚═══╝"],
  "4": ["╔   ╗", "║   ║", "╚═══╣", "    ║", "    ╩"],
  "5": ["╔═══╗", "║    ", "╚═══╗", "    ║", "╚═══╝"],
  "6": ["╔═══╗", "║    ", "╠═══╗", "║   ║", "╚═══╝"],
  "7": ["╔═══╗", "    ║", "   ╔╝", "  ╔╝ ", "  ╩  "],
  "8": ["╔═══╗", "║   ║", "╠═══╣", "║   ║", "╚═══╝"],
  "9": ["╔═══╗", "║   ║", "╚═══╣", "    ║", "╚═══╝"],
  "!": ["╔╗", "║║", "║║", "  ", "╚╝"],
  "?": ["╔═══╗", "    ║", "  ╔═╝", "     ", "  ╩  "],
  ".": ["  ", "  ", "  ", "╔╗", "╚╝"],
  ",": ["  ", "  ", "  ", "╔╗", "╔╝"],
  "-": ["     ", "     ", "═════", "     ", "     "],
  "_": ["     ", "     ", "     ", "     ", "═════"],
  ":": ["  ", "╔╗", "  ", "╔╗", "  "],
  "+": ["  ╦  ", "  ║  ", "══╬══", "  ║  ", "  ╩  "],
  "/": ["    ╔", "   ╔╝", "  ╔╝ ", " ╔╝  ", "╔╝   "],
  "#": [" ╦ ╦ ", "═╬═╬═", " ║ ║ ", "═╬═╬═", " ╩ ╩ "],
  "@": ["╔═══╗", "║╔═╗║", "║║ ║║", "║╚═╩╝", "╚═══╝"],
  "&": ["╔══╗ ", "║  ║ ", "╠══╩╗", "║  ╔╝", "╚══╩╗"],
  "(": [" ╔╗", "╔╝ ", "║  ", "╚╗ ", " ╚╝"],
  ")": ["╔╗ ", " ╚╗", "  ║", " ╔╝", "╚╝ "],
  "'": ["╔╗", "╚╝", "  ", "  ", "  "],
  "\"": ["╔╗╔╗", "╚╝╚╝", "    ", "    ", "    "],
  "*": ["     ", "╚╗╔╝ ", "═╬╬═ ", "╔╝╚╗ ", "     "],
  "=": ["     ", "═════", "     ", "═════", "     "],
  "~": ["     ", "     ", "╔╗ ╔╗", "╚╝═╚╝", "     "],
};

// ---------------------------------------------------------------------------
// 5. Hand-crafted Compact Mini (3-row ASCII)
// ---------------------------------------------------------------------------
const MINI_3: Record<string, readonly string[]> = {
  " ": ["   ", "   ", "   "],
  A: [" _ ", "|_|", "| |"],
  B: [" _ ", "|_)", "|_)"],
  C: [" _ ", "/  ", "\\_ "],
  D: [" _ ", "| \\", "|_/"],
  E: [" _ ", "|_ ", "|_ "],
  F: [" _ ", "|_ ", "|  "],
  G: [" _ ", "/ _", "\\_|"],
  H: ["   ", "|_|", "| |"],
  I: [" _ ", " | ", "_|_"],
  J: ["  _", "  |", "|_|"],
  K: ["   ", "|/ ", "|\\ "],
  L: ["   ", "|  ", "|_ "],
  M: ["    ", "|\\/|", "|  |"],
  N: ["   ", "|\\|", "| |"],
  O: [" _ ", "| |", "|_|"],
  P: [" _ ", "|_|", "|  "],
  Q: [" _ ", "| |", "|_\\"],
  R: [" _ ", "|_|", "| \\"],
  S: [" _ ", "|_ ", " _|"],
  T: ["___", " | ", " | "],
  U: ["   ", "| |", "|_|"],
  V: ["   ", "\\ /", " V "],
  W: ["    ", "|  |", "|/\\|"],
  X: ["   ", "\\_/", "/ \\"],
  Y: ["   ", "\\_/", " | "],
  Z: ["__ ", " / ", "/__"],
  "0": [" _ ", "|/|", "|_|"],
  "1": ["   ", "/| ", " | "],
  "2": [" _ ", " _)", "/_ "],
  "3": [" _ ", " _)", " _)"],
  "4": ["   ", "|_|", "  |"],
  "5": [" _ ", "|_ ", " _)"],
  "6": [" _ ", "|_ ", "|_|"],
  "7": ["__ ", " / ", "/  "],
  "8": [" _ ", "(_)", "(_)"],
  "9": [" _ ", "|_|", " _|"],
  "!": [" ", "|", "."],
  "?": ["_ ", "_)", ". "],
  ".": [" ", " ", "."],
  ",": [" ", " ", ","],
  "-": ["   ", "---", "   "],
  "_": ["   ", "   ", "___"],
  ":": [" ", ".", "."],
  "+": ["   ", "-+-", "   "],
  "/": ["  /", " / ", "/  "],
  "#": ["   ", "+#+", "+#+"],
  "@": [" _ ", "(@)", "|_ "],
  "&": [" _ ", "(&)", "(_\\"],
  "(": [" /", "| ", " \\"],
  ")": ["\\ ", " |", "/ "],
  "'": ["'", " ", " "],
  "\"": ["\"\"", "  ", "  "],
  "*": ["   ", "\\*/", "   "],
  "=": ["   ", "===", "   "],
  "~": ["   ", "~~~", "   "],
};

// Normalize every glyph in a map so all rows have identical character width.
function padGlyphRows(rows: readonly string[]): string[] {
  const maxW = Math.max(1, ...rows.map((r) => [...r].length));
  return rows.map((r) => {
    const len = [...r].length;
    return len < maxW ? r + " ".repeat(maxW - len) : r;
  });
}

function getBitmap5x7(ch: string): readonly string[] {
  return BITMAP_5X7[ch] ?? BITMAP_5X7["?"];
}

function getBitmap5x5(ch: string): readonly string[] {
  return BITMAP_5X5[ch] ?? BITMAP_5X5["?"];
}

// Convert a 5x7 bitmap glyph to 4-row Unicode half-block characters (█ ▀ ▄)
function renderBlockGlyph(ch: string): string[] {
  const bmp = getBitmap5x7(ch);
  const rows: string[] = [];
  for (let r = 0; r < 8; r += 2) {
    const top = bmp[r] ?? "0".repeat(bmp[0].length);
    const bot = bmp[r + 1] ?? "0".repeat(bmp[0].length);
    let line = "";
    for (let c = 0; c < top.length; c++) {
      const t = top[c] === "1";
      const b = bot[c] === "1";
      line += t && b ? "█" : t ? "▀" : b ? "▄" : " ";
    }
    rows.push(line);
  }
  return rows;
}

// Convert a 5x5 bitmap glyph to 6-row 3D drop-shadow (█ foreground, ░ southeast shadow)
function renderShadowGlyph(ch: string): string[] {
  const bmp = getBitmap5x5(ch);
  const h = bmp.length;
  const w = bmp[0].length;
  const grid: string[][] = Array.from({ length: h + 1 }, () =>
    Array.from({ length: w + 1 }, () => " "),
  );
  for (let r = 0; r < h; r++) {
    for (let c = 0; c < w; c++) {
      if (bmp[r][c] === "1") {
        grid[r + 1][c + 1] = "░";
      }
    }
  }
  for (let r = 0; r < h; r++) {
    for (let c = 0; c < w; c++) {
      if (bmp[r][c] === "1") {
        grid[r][c] = "█";
      }
    }
  }
  return grid.map((row) => row.join(""));
}

// Convert a 5x7 bitmap glyph to 7-row Unix '#' banner
function renderBannerGlyph(ch: string): string[] {
  const bmp = getBitmap5x7(ch);
  return bmp.map((row) => row.replaceAll("1", "#").replaceAll("0", " "));
}

// Convert a 5x7 bitmap glyph to 2-row high-res Unicode Braille (2x4 subpixels per char)
function renderBrailleGlyph(ch: string): string[] {
  const bmp = getBitmap5x7(ch);
  const w = bmp[0].length;
  const cols = Math.ceil(w / 2);
  const dotOffsets: readonly [number, number, number][] = [
    [0, 0, 0x01],
    [1, 0, 0x02],
    [2, 0, 0x04],
    [0, 1, 0x08],
    [1, 1, 0x10],
    [2, 1, 0x20],
    [3, 0, 0x40],
    [3, 1, 0x80],
  ];
  const rows: string[] = [];
  for (let br = 0; br < 2; br++) {
    let line = "";
    for (let bc = 0; bc < cols; bc++) {
      let mask = 0;
      for (const [dr, dc, bit] of dotOffsets) {
        const r = br * 4 + dr;
        const c = bc * 2 + dc;
        if (r < bmp.length && c < w && bmp[r][c] === "1") {
          mask |= bit;
        }
      }
      line += String.fromCharCode(0x2800 + mask);
    }
    rows.push(line);
  }
  return rows;
}

// Render Slant FIGlet: transform Standard 5-row strokes to forward-slanting italic geometry
function renderSlantLine(rawText: string, spacing: number): string[] {
  const gap = " ".repeat(spacing);
  const rows = Array.from({ length: 5 }, () => "");
  const chars = Array.from(rawText.toUpperCase());
  for (let idx = 0; idx < chars.length; idx++) {
    const ch = chars[idx];
    const base = padGlyphRows(STANDARD_5[ch] ?? STANDARD_5["?"]).map((line) =>
      line.replaceAll("|", "/"),
    );
    for (let r = 0; r < 5; r++) {
      rows[r] += (idx > 0 ? gap : "") + base[r];
    }
  }
  // Apply right-leaning italic slant shear: top row shifts right by 4, bottom by 0
  return rows.map((line, r) => " ".repeat(4 - r) + line + " ".repeat(r));
}

export function getGlyphForFont(font: AsciiFontId, char: string): string[] {
  const upper = char.toUpperCase();
  switch (font) {
    case "standard":
      return padGlyphRows(STANDARD_5[upper] ?? STANDARD_5["?"]);
    case "slant":
      return padGlyphRows(STANDARD_5[upper] ?? STANDARD_5["?"]).map((line, r) =>
        " ".repeat(4 - r) + line.replaceAll("|", "/") + " ".repeat(r),
      );
    case "block":
      return renderBlockGlyph(upper);
    case "shadow":
      return renderShadowGlyph(upper);
    case "banner":
      return renderBannerGlyph(upper);
    case "box":
      return padGlyphRows(BOX_5[upper] ?? BOX_5["?"]);
    case "mini":
      return padGlyphRows(MINI_3[upper] ?? MINI_3["?"]);
    case "braille":
      return renderBrailleGlyph(upper);
  }
}

export function getFontMeta(font: AsciiFontId): AsciiFontMeta {
  return ASCII_FONTS.find((f) => f.id === font) ?? ASCII_FONTS[0];
}

function wrapInputLines(text: string, maxChars: number): string[] {
  const rawLines = text.replace(/\r\n?/g, "\n").split("\n");
  if (!maxChars || maxChars <= 0) return rawLines;
  const wrapped: string[] = [];
  for (const line of rawLines) {
    if (line.length <= maxChars) {
      wrapped.push(line);
      continue;
    }
    const words = line.split(/(\s+)/);
    let current = "";
    for (const token of words) {
      if ((current + token).trimEnd().length <= maxChars) {
        current += token;
      } else if (current.trim().length > 0) {
        wrapped.push(current.trimEnd());
        current = token.trimStart();
      } else {
        // Hard break very long single word
        let rest = token;
        while (rest.length > maxChars) {
          wrapped.push(rest.slice(0, maxChars));
          rest = rest.slice(maxChars);
        }
        current = rest;
      }
    }
    if (current.length > 0) wrapped.push(current.trimEnd());
  }
  return wrapped;
}

function renderBannerRow(line: string, font: AsciiFontId, spacing: number): string[] {
  const meta = getFontMeta(font);
  if (!line) return Array.from({ length: meta.height }, () => "");
  if (font === "slant") {
    return renderSlantLine(line, spacing);
  }
  const gap = " ".repeat(spacing);
  const rows = Array.from({ length: meta.height }, () => "");
  const chars = Array.from(line);
  for (let idx = 0; idx < chars.length; idx++) {
    const glyph = getGlyphForFont(font, chars[idx]);
    for (let r = 0; r < meta.height; r++) {
      rows[r] += (idx > 0 ? gap : "") + (glyph[r] ?? "");
    }
  }
  return rows;
}

function applyFrame(lines: string[], frame: AsciiFrameId): string[] {
  if (frame === "none") return lines;
  const maxWidth = Math.max(1, ...lines.map((l) => [...l].length));
  const padded = lines.map((l) => {
    const len = [...l].length;
    return l + " ".repeat(maxWidth - len);
  });
  switch (frame) {
    case "single":
      return [
        `┌${"─".repeat(maxWidth + 2)}┐`,
        ...padded.map((l) => `│ ${l} │`),
        `└${"─".repeat(maxWidth + 2)}┘`,
      ];
    case "double":
      return [
        `╔${"═".repeat(maxWidth + 2)}╗`,
        ...padded.map((l) => `║ ${l} ║`),
        `╚${"═".repeat(maxWidth + 2)}╝`,
      ];
    case "comment":
      return [
        `/*${"*".repeat(maxWidth + 2)}*`,
        ...padded.map((l) => ` * ${l} *`),
        ` *${"*".repeat(maxWidth + 1)}*/`,
      ];
    case "hash":
      return [
        "#".repeat(maxWidth + 4),
        ...padded.map((l) => `# ${l} #`),
        "#".repeat(maxWidth + 4),
      ];
  }
}

export function renderTextAscii(
  input: string,
  options: RenderTextAsciiOptions,
): RenderTextAsciiResult {
  const font = options.font;
  const meta = getFontMeta(font);
  const spacing = Math.max(0, Math.min(3, Math.round(options.letterSpacing ?? 1)));
  const frame = options.frame ?? "none";
  const cleaned = input.slice(0, 120);

  if (!cleaned.trim()) {
    return { art: "", lines: 0, width: 0, chars: 0, font: meta };
  }

  const logicalLines = wrapInputLines(cleaned, options.maxLineChars ?? 0);
  const renderedBlocks: string[] = [];
  for (let i = 0; i < logicalLines.length; i++) {
    const rows = renderBannerRow(logicalLines[i], font, spacing).map((row) => row.replace(/\s+$/, ""));
    if (i > 0) renderedBlocks.push("");
    renderedBlocks.push(...rows);
  }

  // Trim trailing completely blank lines (e.g. Standard's optional descender row)
  while (renderedBlocks.length > 1 && renderedBlocks[renderedBlocks.length - 1] === "") {
    renderedBlocks.pop();
  }

  const framed = applyFrame(renderedBlocks, frame);
  const art = framed.join("\n");
  const width = Math.max(0, ...framed.map((l) => [...l].length));

  return {
    art,
    lines: framed.length,
    width,
    chars: art.length,
    font: meta,
  };
}
