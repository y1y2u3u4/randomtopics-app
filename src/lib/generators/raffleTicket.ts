// Pure browser-local Raffle Ticket Maker data model, presets, numbering,
// sheet layout math, contrast helpers, and optional Web Audio tear/print cues.
// Zero AI, zero server uploads, 100% Mediavine brand-safe.

import { isToySfxEnabled } from "@/lib/toy/sfx";

export type TicketPaperSize = "letter" | "a4";
export type TicketPerPage = 2 | 4 | 6 | 8;

export type RafflePresetId =
  | "school-fundraiser"
  | "holiday-gala"
  | "bake-sale"
  | "community-fair";

export interface RafflePresetTheme {
  id: RafflePresetId;
  name: string;
  emoji: string;
  tagline: string;
  /** Primary ticket banner & accent fill */
  primary: string;
  /** Secondary stripe / badge accent */
  accent: string;
  /** Light ticket stock background */
  paper: string;
  /** Stub background tint */
  stubBg: string;
  /** Main dark ink on light paper */
  ink: string;
  /** Muted ink for labels on light paper */
  mutedInk: string;
  /** Crisp ink on primary fill */
  onPrimary: string;
  /** Crisp ink on accent fill */
  onAccent: string;
  /** Subtle border / perforation rule color */
  border: string;
  /** Default editable fields */
  defaults: {
    eventTitle: string;
    organization: string;
    prize: string;
    dateTime: string;
    venue: string;
    price: string;
    prefix: string;
    footerNote: string;
  };
}

export const MAX_RAFFLE_TICKETS = 500;
export const MIN_RAFFLE_NUMBER = 1;
export const MAX_RAFFLE_NUMBER = 9999;

export const PAPER_SPECS: Record<
  TicketPaperSize,
  {
    label: string;
    shortLabel: string;
    widthIn: number;
    heightIn: number;
    widthPt: number;
    heightPt: number;
    pxWidth: number;
    pxHeight: number;
  }
> = {
  letter: {
    label: "US Letter (8.5 × 11 in)",
    shortLabel: "Letter",
    widthIn: 8.5,
    heightIn: 11,
    widthPt: 612,
    heightPt: 792,
    // 200 DPI crisp print canvas (1700 × 2200) keeps multi-page PDF fast & sharp in browser
    pxWidth: 1700,
    pxHeight: 2200,
  },
  a4: {
    label: "A4 (210 × 297 mm)",
    shortLabel: "A4",
    widthIn: 8.27,
    heightIn: 11.69,
    widthPt: 595.28,
    heightPt: 841.89,
    pxWidth: 1654,
    pxHeight: 2338,
  },
};

export const LAYOUT_OPTIONS: readonly {
  perPage: TicketPerPage;
  label: string;
  cols: number;
  rows: number;
  note: string;
}[] = [
  { perPage: 2, label: "2-up", cols: 1, rows: 2, note: "Jumbo gala ticket" },
  { perPage: 4, label: "4-up", cols: 1, rows: 4, note: "Classic event stub" },
  { perPage: 6, label: "6-up", cols: 2, rows: 3, note: "Compact fundraiser" },
  { perPage: 8, label: "8-up", cols: 2, rows: 4, note: "Max paper saver" },
];

export const RAFFLE_PRESETS: readonly RafflePresetTheme[] = [
  {
    id: "school-fundraiser",
    name: "School Fundraiser",
    emoji: "🎓",
    tagline: "Crisp navy & gold PTA raffle",
    primary: "#1b365d",
    accent: "#f2a900",
    paper: "#fffdf7",
    stubBg: "#f3f6fb",
    ink: "#101b2d",
    mutedInk: "#43536b",
    onPrimary: "#ffffff",
    onAccent: "#101b2d",
    border: "#c2cede",
    defaults: {
      eventTitle: "Annual School Fundraiser",
      organization: "Oakridge Elementary PTA",
      prize: "Grand Prize: Family Bike Bundle + $250 Gift Card",
      dateTime: "Saturday, May 16 · 3:00 PM",
      venue: "School Courtyard Pavilion",
      price: "$5",
      prefix: "PTA-",
      footerNote: "Proceeds support library books & STEM lab supplies. Need not be present to win.",
    },
  },
  {
    id: "holiday-gala",
    name: "Holiday Gala",
    emoji: "✨",
    tagline: "Emerald & gold seasonal draw",
    primary: "#0d4b3b",
    accent: "#e2b857",
    paper: "#fdfbf4",
    stubBg: "#f1f6f3",
    ink: "#0e221b",
    mutedInk: "#3f5a50",
    onPrimary: "#ffffff",
    onAccent: "#0e221b",
    border: "#bdd2c9",
    defaults: {
      eventTitle: "Winter Holiday Gala Raffle",
      organization: "Civic Arts Foundation",
      prize: "Grand Prize: Weekend Cabin Getaway Package",
      dateTime: "Friday, December 18 · 8:30 PM",
      venue: "Grand Ballroom, Main Street",
      price: "$10",
      prefix: "GALA-",
      footerNote: "Present ticket stub to claim prize. All proceeds fund community youth arts.",
    },
  },
  {
    id: "bake-sale",
    name: "Bake Sale",
    emoji: "🧁",
    tagline: "Berry rose & warm apricot",
    primary: "#8f1d45",
    accent: "#f7a15c",
    paper: "#fffaf8",
    stubBg: "#faf0f4",
    ink: "#261019",
    mutedInk: "#5e3d49",
    onPrimary: "#ffffff",
    onAccent: "#261019",
    border: "#dfbec9",
    defaults: {
      eventTitle: "Spring Bake Sale Giveaway",
      organization: "Maple Street Parent Club",
      prize: "Grand Prize: Deluxe Artisan Bakery Basket",
      dateTime: "Sunday, April 12 · 1:00 PM",
      venue: "Town Hall Lawn Booth #4",
      price: "$2",
      prefix: "BAKE-",
      footerNote: "Every ticket funds fresh playground gear. Winner announced at 1:00 PM.",
    },
  },
  {
    id: "community-fair",
    name: "Community Fair",
    emoji: "🎡",
    tagline: "Teal & bright sky festival",
    primary: "#0f5e63",
    accent: "#ffcf40",
    paper: "#f9feff",
    stubBg: "#ebf6f7",
    ink: "#0c2529",
    mutedInk: "#385b61",
    onPrimary: "#ffffff",
    onAccent: "#0c2529",
    border: "#b9d7db",
    defaults: {
      eventTitle: "Summer Community Fair Raffle",
      organization: "Riverside Neighborhood Assoc.",
      prize: "Grand Prize: Local Market Prize Pack ($300 Value)",
      dateTime: "Saturday, July 11 · 5:00 PM",
      venue: "Riverside Park Main Stage",
      price: "$3",
      prefix: "FAIR-",
      footerNote: "Drop left stub in the drawing drum. One ticket per entry.",
    },
  },
];

export interface RaffleTicketConfig {
  presetId: RafflePresetId;
  eventTitle: string;
  organization: string;
  prize: string;
  dateTime: string;
  venue: string;
  price: string;
  prefix: string;
  startNumber: number;
  endNumber: number;
  perPage: TicketPerPage;
  paperSize: TicketPaperSize;
  showBuyerFields: boolean;
  showCutGuides: boolean;
  footerNote: string;
}

export function getPresetById(id: RafflePresetId): RafflePresetTheme {
  return RAFFLE_PRESETS.find((p) => p.id === id) ?? RAFFLE_PRESETS[0];
}

export function createConfigFromPreset(
  presetId: RafflePresetId,
  overrides: Partial<RaffleTicketConfig> = {},
): RaffleTicketConfig {
  const preset = getPresetById(presetId);
  return {
    presetId: preset.id,
    eventTitle: preset.defaults.eventTitle,
    organization: preset.defaults.organization,
    prize: preset.defaults.prize,
    dateTime: preset.defaults.dateTime,
    venue: preset.defaults.venue,
    price: preset.defaults.price,
    prefix: preset.defaults.prefix,
    startNumber: 1,
    endNumber: 24,
    perPage: 4,
    paperSize: "letter",
    showBuyerFields: true,
    showCutGuides: true,
    footerNote: preset.defaults.footerNote,
    ...overrides,
  };
}

export interface NormalizedRange {
  start: number;
  end: number;
  count: number;
  padWidth: number;
  clamped: boolean;
}

/**
 * Clamp user-supplied start/end values safely to [1..9999] with max 500 tickets
 * per printable batch so browser PDF generation stays instantaneous.
 */
export function normalizeTicketRange(rawStart: number, rawEnd: number): NormalizedRange {
  const safeStart = Number.isFinite(rawStart)
    ? Math.max(MIN_RAFFLE_NUMBER, Math.min(MAX_RAFFLE_NUMBER, Math.floor(rawStart)))
    : 1;
  const requestedEnd = Number.isFinite(rawEnd)
    ? Math.max(MIN_RAFFLE_NUMBER, Math.min(MAX_RAFFLE_NUMBER, Math.floor(rawEnd)))
    : safeStart;

  const start = safeStart;
  const rawHigh = Math.max(start, requestedEnd);
  const maxAllowedEnd = Math.min(MAX_RAFFLE_NUMBER, start + MAX_RAFFLE_TICKETS - 1);
  const end = Math.min(rawHigh, maxAllowedEnd);
  const count = end - start + 1;
  const padWidth = Math.max(3, String(end).length);
  const clamped = end !== requestedEnd || safeStart !== rawStart;

  return { start, end, count, padWidth, clamped };
}

export function formatSerial(prefix: string, num: number, padWidth: number): string {
  const cleanPrefix = prefix.trim().slice(0, 10);
  return `${cleanPrefix}${String(num).padStart(padWidth, "0")}`;
}

export function buildTicketNumbers(config: Pick<RaffleTicketConfig, "prefix" | "startNumber" | "endNumber">): string[] {
  const range = normalizeTicketRange(config.startNumber, config.endNumber);
  const out: string[] = [];
  for (let n = range.start; n <= range.end; n += 1) {
    out.push(formatSerial(config.prefix, n, range.padWidth));
  }
  return out;
}

export function getLayoutSpec(perPage: TicketPerPage) {
  return LAYOUT_OPTIONS.find((opt) => opt.perPage === perPage) ?? LAYOUT_OPTIONS[1];
}

export function getTotalPages(ticketCount: number, perPage: TicketPerPage): number {
  return Math.max(1, Math.ceil(ticketCount / perPage));
}

export function getPageSlice(
  tickets: readonly string[],
  pageIndex: number,
  perPage: TicketPerPage,
): { items: string[]; pageIndex: number; totalPages: number; firstIndex: number; lastIndex: number } {
  const totalPages = getTotalPages(tickets.length, perPage);
  const safePage = Math.max(0, Math.min(totalPages - 1, Math.floor(pageIndex)));
  const firstIndex = safePage * perPage;
  const items = tickets.slice(firstIndex, firstIndex + perPage);
  const lastIndex = firstIndex + items.length - 1;
  return { items, pageIndex: safePage, totalPages, firstIndex, lastIndex };
}

export interface SheetCellRect {
  x: number;
  y: number;
  w: number;
  h: number;
  stubW: number;
  bodyW: number;
}

/**
 * Pure geometry calculator for placing N tickets onto a Letter/A4 canvas page
 * with comfortable printer safe margins and uniform cutting gutters.
 */
export function computeSheetGrid(
  paperSize: TicketPaperSize,
  perPage: TicketPerPage,
): {
  pageW: number;
  pageH: number;
  marginX: number;
  marginY: number;
  gapX: number;
  gapY: number;
  cols: number;
  rows: number;
  cells: SheetCellRect[];
} {
  const spec = PAPER_SPECS[paperSize];
  const layout = getLayoutSpec(perPage);
  const pageW = spec.pxWidth;
  const pageH = spec.pxHeight;

  const marginX = Math.round(pageW * 0.045);
  const marginY = Math.round(pageH * 0.04);
  const gapX = layout.cols > 1 ? Math.round(pageW * 0.025) : 0;
  const gapY = Math.round(pageH * 0.022);

  const availW = pageW - marginX * 2 - gapX * (layout.cols - 1);
  const availH = pageH - marginY * 2 - gapY * (layout.rows - 1);
  const cellW = Math.floor(availW / layout.cols);
  const cellH = Math.floor(availH / layout.rows);
  const stubRatio = layout.cols === 1 ? 0.27 : 0.29;
  const stubW = Math.round(cellW * stubRatio);
  const bodyW = cellW - stubW;

  const cells: SheetCellRect[] = [];
  for (let r = 0; r < layout.rows; r += 1) {
    for (let c = 0; c < layout.cols; c += 1) {
      cells.push({
        x: marginX + c * (cellW + gapX),
        y: marginY + r * (cellH + gapY),
        w: cellW,
        h: cellH,
        stubW,
        bodyW,
      });
    }
  }

  return { pageW, pageH, marginX, marginY, gapX, gapY, cols: layout.cols, rows: layout.rows, cells };
}

export function buildRaffleFilename(
  config: Pick<RaffleTicketConfig, "prefix" | "startNumber" | "endNumber" | "eventTitle">,
  ext: "pdf" | "png",
  pageNumber?: number,
): string {
  const range = normalizeTicketRange(config.startNumber, config.endNumber);
  const slug =
    config.eventTitle
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 32) || "raffle-tickets";
  const startStr = String(range.start).padStart(range.padWidth, "0");
  const endStr = String(range.end).padStart(range.padWidth, "0");
  const pageSuffix = pageNumber ? `-page-${pageNumber}` : "";
  return `${slug}-${startStr}-${endStr}${pageSuffix}.${ext}`;
}

// =========================================================================
// WCAG Contrast Helpers (shared verification for presets & controls)
// =========================================================================

function srgbToLinear(c: number): number {
  const v = c / 255;
  return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
}

export function relativeLuminance(hex: string): number {
  const clean = hex.replace("#", "").trim();
  const full = clean.length === 3 ? clean.split("").map((ch) => ch + ch).join("") : clean;
  const n = parseInt(full, 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  return 0.2126 * srgbToLinear(r) + 0.7152 * srgbToLinear(g) + 0.0722 * srgbToLinear(b);
}

export function contrastRatio(hexA: string, hexB: string): number {
  const la = relativeLuminance(hexA);
  const lb = relativeLuminance(hexB);
  const lighter = Math.max(la, lb);
  const darker = Math.min(la, lb);
  return (lighter + 0.05) / (darker + 0.05);
}

// =========================================================================
// Optional Muted-by-Default Web Audio Perforation Tear & Print Chime SFX
// =========================================================================

let sfxCtx: AudioContext | null = null;

function ensureSfxCtx(): AudioContext | null {
  if (typeof window === "undefined" || !isToySfxEnabled()) return null;
  const w = window as Window & { webkitAudioContext?: typeof AudioContext };
  const Ctor = window.AudioContext ?? w.webkitAudioContext ?? null;
  if (!Ctor) return null;
  try {
    if (!sfxCtx) sfxCtx = new Ctor();
    if (sfxCtx.state === "suspended") void sfxCtx.resume().catch(() => {});
    return sfxCtx;
  } catch {
    return null;
  }
}

/** Short crisp paper-perforation rip sound when switching presets or flipping sheets. */
export function playTicketTearSfx(): void {
  const ctx = ensureSfxCtx();
  if (!ctx) return;
  try {
    const duration = 0.095;
    const sampleCount = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < sampleCount; i += 1) {
      const env = Math.sin((i / sampleCount) * Math.PI);
      data[i] = (Math.random() * 2 - 1) * env * 0.26;
    }
    const src = ctx.createBufferSource();
    src.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(1900, ctx.currentTime);
    filter.frequency.exponentialRampToValueAtTime(3400, ctx.currentTime + duration);
    filter.Q.value = 1.6;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start();
  } catch {
    /* strictly decorative */
  }
}

/** Soft thermal-printer confirmation chirp when exporting PDF or PNG. */
export function playTicketPrintSfx(): void {
  const ctx = ensureSfxCtx();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;
    [523.25, 783.99].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const t = now + i * 0.055;
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.055, t + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0008, t + 0.14);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.15);
    });
  } catch {
    /* strictly decorative */
  }
}
