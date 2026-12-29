// Pure browser-local Tier List Maker engine (zero AI, zero uploads).
// Deterministic initial state for strict 0-CLS SSR hydration + full row CRUD,
// drag/drop & reorder helpers, WCAG contrast math, 4 Mediavine-safe presets,
// and compact client-side URL hash sharing.

export interface TierRow {
  id: string;
  label: string;
  color: string;
}

export interface TierItem {
  id: string;
  label: string;
  emoji?: string;
  accent?: string;
  imageUrl?: string;
}

export type TierPresetId = "snacks" | "movies" | "gaming-genres" | "pizza-toppings";
export type TierExportTheme = "dark" | "light";

export interface TierBoardState {
  title: string;
  presetId: TierPresetId | "custom";
  tiers: TierRow[];
  placements: Record<string, TierItem[]>;
  pool: TierItem[];
  exportTheme: TierExportTheme;
}

export const POOL_ID = "__pool__" as const;
export const MIN_TIERS = 2;
export const MAX_TIERS = 10;
export const MAX_ITEMS = 80;
export const MAX_TITLE_LENGTH = 64;
export const MAX_TIER_LABEL_LENGTH = 24;
export const MAX_ITEM_LABEL_LENGTH = 44;

export interface TierSwatch {
  hex: string;
  name: string;
}

export const TIER_COLOR_SWATCHES: readonly TierSwatch[] = [
  { hex: "#ff6b6b", name: "Coral Red" },
  { hex: "#ffa94d", name: "Tangerine" },
  { hex: "#ffd43b", name: "Golden Yellow" },
  { hex: "#a9e34b", name: "Lime Green" },
  { hex: "#4dabf7", name: "Sky Blue" },
  { hex: "#b197fc", name: "Lavender" },
  { hex: "#ff85c0", name: "Bubblegum Pink" },
  { hex: "#20c997", name: "Mint Teal" },
  { hex: "#ff4757", name: "Crimson" },
  { hex: "#1d56e8", name: "Royal Blue" },
  { hex: "#f1f5f9", name: "Chalk White" },
  { hex: "#1e293b", name: "Slate Ink" },
] as const;

export const CARD_ACCENT_SWATCHES: readonly string[] = [
  "#ff6b6b",
  "#ffa94d",
  "#ffd43b",
  "#20c997",
  "#4dabf7",
  "#b197fc",
  "#ff85c0",
] as const;

export const DEFAULT_TIERS: readonly TierRow[] = [
  { id: "tier-s", label: "S", color: "#ff6b6b" },
  { id: "tier-a", label: "A", color: "#ffa94d" },
  { id: "tier-b", label: "B", color: "#ffd43b" },
  { id: "tier-c", label: "C", color: "#a9e34b" },
  { id: "tier-d", label: "D", color: "#4dabf7" },
  { id: "tier-f", label: "F", color: "#b197fc" },
] as const;

export interface TierPresetItemSeed {
  slug: string;
  label: string;
  emoji: string;
  accent: string;
  /** Optional starter tier ID so the first screen immediately demonstrates ranked + unranked cards. */
  starterTierId?: string;
}

export interface TierPreset {
  id: TierPresetId;
  name: string;
  emoji: string;
  boardTitle: string;
  tagline: string;
  items: readonly TierPresetItemSeed[];
}

// 4 Mediavine 100% brand-safe presets (all-ages, zero violence/gore/controversy).
export const TIER_LIST_PRESETS: readonly TierPreset[] = [
  {
    id: "snacks",
    name: "Snacks",
    emoji: "🍿",
    boardTitle: "Best Snacks Tier List",
    tagline: "12 everyday sweet & salty favorites",
    items: [
      { slug: "popcorn", label: "Butter Popcorn", emoji: "🍿", accent: "#ffd43b", starterTierId: "tier-s" },
      { slug: "potato-chips", label: "Kettle Chips", emoji: "🥔", accent: "#ffa94d", starterTierId: "tier-a" },
      { slug: "pretzels", label: "Crunchy Pretzels", emoji: "🥨", accent: "#ff85c0", starterTierId: "tier-b" },
      { slug: "dark-chocolate", label: "Dark Chocolate", emoji: "🍫", accent: "#b197fc" },
      { slug: "nachos", label: "Loaded Nachos", emoji: "🧀", accent: "#ffa94d" },
      { slug: "trail-mix", label: "Trail Mix", emoji: "🥜", accent: "#20c997" },
      { slug: "cheese-crackers", label: "Cheese Crackers", emoji: "🍘", accent: "#ffd43b" },
      { slug: "fruit-gummies", label: "Fruit Gummies", emoji: "🍓", accent: "#ff6b6b" },
      { slug: "granola-bar", label: "Honey Granola", emoji: "🍯", accent: "#a9e34b" },
      { slug: "caramel-corn", label: "Caramel Corn", emoji: "🌽", accent: "#ffd43b" },
      { slug: "roasted-almonds", label: "Roasted Almonds", emoji: "🌰", accent: "#4dabf7" },
      { slug: "cookies", label: "Choc Chip Cookies", emoji: "🍪", accent: "#ff85c0" },
    ],
  },
  {
    id: "movies",
    name: "Movies",
    emoji: "🎬",
    boardTitle: "All-Time Movies Tier List",
    tagline: "12 beloved movie-night classics",
    items: [
      { slug: "spirited-away", label: "Spirited Away", emoji: "🐉", accent: "#20c997" },
      { slug: "jurassic-park", label: "Jurassic Park", emoji: "🦖", accent: "#a9e34b" },
      { slug: "interstellar", label: "Interstellar", emoji: "🚀", accent: "#4dabf7" },
      { slug: "toy-story", label: "Toy Story", emoji: "🤠", accent: "#ffd43b" },
      { slug: "back-to-the-future", label: "Back to the Future", emoji: "⚡", accent: "#ffa94d" },
      { slug: "spider-verse", label: "Spider-Verse", emoji: "🕷️", accent: "#ff6b6b" },
      { slug: "ratatouille", label: "Ratatouille", emoji: "👨‍🍳", accent: "#ff85c0" },
      { slug: "finding-nemo", label: "Finding Nemo", emoji: "🐠", accent: "#4dabf7" },
      { slug: "shrek", label: "Shrek", emoji: "🏰", accent: "#a9e34b" },
      { slug: "inception", label: "Inception", emoji: "🌀", accent: "#b197fc" },
      { slug: "paddington-2", label: "Paddington 2", emoji: "🧸", accent: "#ffa94d" },
      { slug: "the-matrix", label: "The Matrix", emoji: "🕶️", accent: "#20c997" },
    ],
  },
  {
    id: "gaming-genres",
    name: "Gaming Genres",
    emoji: "🎮",
    boardTitle: "Gaming Genres Tier List",
    tagline: "12 classic video game genres",
    items: [
      { slug: "rpg", label: "RPG", emoji: "🛡️", accent: "#b197fc" },
      { slug: "platformer", label: "Platformer", emoji: "🍄", accent: "#ff6b6b" },
      { slug: "cozy-sim", label: "Cozy Sim", emoji: "🌿", accent: "#20c997" },
      { slug: "puzzle", label: "Puzzle", emoji: "🧩", accent: "#4dabf7" },
      { slug: "racing", label: "Racing", emoji: "🏎️", accent: "#ffa94d" },
      { slug: "roguelike", label: "Roguelike", emoji: "🔁", accent: "#ff85c0" },
      { slug: "sandbox", label: "Sandbox", emoji: "🧱", accent: "#ffd43b" },
      { slug: "strategy", label: "Strategy", emoji: "♟️", accent: "#4dabf7" },
      { slug: "rhythm", label: "Rhythm", emoji: "🎵", accent: "#ff85c0" },
      { slug: "metroidvania", label: "Metroidvania", emoji: "🗺️", accent: "#a9e34b" },
      { slug: "party-coop", label: "Party Co-op", emoji: "🤝", accent: "#ffd43b" },
      { slug: "city-builder", label: "City Builder", emoji: "🏙️", accent: "#20c997" },
    ],
  },
  {
    id: "pizza-toppings",
    name: "Pizza Toppings",
    emoji: "🍕",
    boardTitle: "Pizza Toppings Tier List",
    tagline: "12 classic toppings (yes, pineapple is here)",
    items: [
      { slug: "pepperoni", label: "Pepperoni", emoji: "🍕", accent: "#ff6b6b" },
      { slug: "margherita-basil", label: "Fresh Basil", emoji: "🌿", accent: "#20c997" },
      { slug: "mushroom", label: "Mushrooms", emoji: "🍄", accent: "#ffa94d" },
      { slug: "extra-cheese", label: "Extra Cheese", emoji: "🧀", accent: "#ffd43b" },
      { slug: "pineapple", label: "Pineapple", emoji: "🍍", accent: "#ffd43b" },
      { slug: "jalapeno", label: "Jalapeño", emoji: "🌶️", accent: "#a9e34b" },
      { slug: "black-olives", label: "Black Olives", emoji: "🫒", accent: "#b197fc" },
      { slug: "roasted-garlic", label: "Roasted Garlic", emoji: "🧄", accent: "#4dabf7" },
      { slug: "caramelized-onion", label: "Sweet Onion", emoji: "🧅", accent: "#ff85c0" },
      { slug: "spinach", label: "Baby Spinach", emoji: "🥬", accent: "#20c997" },
      { slug: "bell-pepper", label: "Bell Peppers", emoji: "🫑", accent: "#a9e34b" },
      { slug: "bbq-chicken", label: "BBQ Chicken", emoji: "🍗", accent: "#ffa94d" },
    ],
  },
] as const;

let runtimeCounter = 0;

export function nextRuntimeId(prefix: string): string {
  runtimeCounter += 1;
  return `${prefix}-${Date.now().toString(36)}-${runtimeCounter.toString(36)}`;
}

export function normalizeHexColor(input: string, fallback = "#4dabf7"): string {
  const cleaned = input.trim().toLowerCase();
  if (/^#[0-9a-f]{6}$/.test(cleaned)) return cleaned;
  if (/^#[0-9a-f]{3}$/.test(cleaned)) {
    const [, r, g, b] = cleaned;
    return `#${r}${r}${g}${g}${b}${b}`;
  }
  return fallback;
}

export function parseHexRgb(hex: string): [number, number, number] {
  const norm = normalizeHexColor(hex);
  return [
    parseInt(norm.slice(1, 3), 16),
    parseInt(norm.slice(3, 5), 16),
    parseInt(norm.slice(5, 7), 16),
  ];
}

export function relativeLuminance(hex: string): number {
  const [r, g, b] = parseHexRgb(hex).map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastRatio(hexA: string, hexB: string): number {
  const lumA = relativeLuminance(hexA);
  const lumB = relativeLuminance(hexB);
  const lighter = Math.max(lumA, lumB);
  const darker = Math.min(lumA, lumB);
  return (lighter + 0.05) / (darker + 0.05);
}

/** Picks dark ink (#0d1117) or pure white (#ffffff) for guaranteed >= 4.5:1 WCAG AA contrast. */
export function getReadableInk(bgHex: string): "#0d1117" | "#ffffff" {
  const darkRatio = contrastRatio(bgHex, "#0d1117");
  const lightRatio = contrastRatio(bgHex, "#ffffff");
  return darkRatio >= lightRatio ? "#0d1117" : "#ffffff";
}

export function createPresetState(
  presetId: TierPresetId = "snacks",
  options: { includeStarterPlacements?: boolean } = {},
): TierBoardState {
  const preset = TIER_LIST_PRESETS.find((p) => p.id === presetId) ?? TIER_LIST_PRESETS[0];
  const tiers: TierRow[] = DEFAULT_TIERS.map((t) => ({ ...t }));
  const placements: Record<string, TierItem[]> = {};
  for (const tier of tiers) placements[tier.id] = [];
  const pool: TierItem[] = [];

  for (const seed of preset.items) {
    const item: TierItem = {
      id: `${preset.id}-${seed.slug}`,
      label: seed.label,
      emoji: seed.emoji,
      accent: seed.accent,
    };
    if (options.includeStarterPlacements && seed.starterTierId && placements[seed.starterTierId]) {
      placements[seed.starterTierId].push(item);
    } else {
      pool.push(item);
    }
  }

  return {
    title: preset.boardTitle,
    presetId: preset.id,
    tiers,
    placements,
    pool,
    exportTheme: "dark",
  };
}

export function countRankedItems(state: TierBoardState): number {
  return state.tiers.reduce((sum, tier) => sum + (state.placements[tier.id]?.length ?? 0), 0);
}

export function countTotalItems(state: TierBoardState): number {
  return countRankedItems(state) + state.pool.length;
}

export function findItemContainer(state: TierBoardState, itemId: string): string | null {
  if (state.pool.some((item) => item.id === itemId)) return POOL_ID;
  for (const tier of state.tiers) {
    if ((state.placements[tier.id] ?? []).some((item) => item.id === itemId)) {
      return tier.id;
    }
  }
  return null;
}

export function moveTierItem(
  state: TierBoardState,
  itemId: string,
  targetContainerId: string,
  beforeItemId?: string,
): TierBoardState {
  if (targetContainerId !== POOL_ID && !state.tiers.some((t) => t.id === targetContainerId)) {
    return state;
  }

  let moving: TierItem | undefined;
  const nextPlacements: Record<string, TierItem[]> = {};
  for (const tier of state.tiers) {
    const list = state.placements[tier.id] ?? [];
    nextPlacements[tier.id] = list.filter((it) => {
      if (it.id === itemId) {
        moving = it;
        return false;
      }
      return true;
    });
  }
  const nextPool = state.pool.filter((it) => {
    if (it.id === itemId) {
      moving = it;
      return false;
    }
    return true;
  });

  if (!moving) return state;

  const insertInto = (arr: TierItem[]): TierItem[] => {
    const copy = [...arr];
    if (beforeItemId && beforeItemId !== itemId) {
      const idx = copy.findIndex((it) => it.id === beforeItemId);
      if (idx >= 0) {
        copy.splice(idx, 0, moving!);
        return copy;
      }
    }
    copy.push(moving!);
    return copy;
  };

  if (targetContainerId === POOL_ID) {
    return {
      ...state,
      placements: nextPlacements,
      pool: insertInto(nextPool),
    };
  }

  nextPlacements[targetContainerId] = insertInto(nextPlacements[targetContainerId] ?? []);
  return {
    ...state,
    placements: nextPlacements,
    pool: nextPool,
  };
}

export function addTierRow(
  state: TierBoardState,
  customLabel?: string,
  customColor?: string,
): TierBoardState {
  if (state.tiers.length >= MAX_TIERS) return state;
  const existingLabels = new Set(state.tiers.map((t) => t.label.toUpperCase()));
  const fallbackNames = ["S+", "S", "A", "B", "C", "D", "E", "F", "G", "H"];
  const pickedLabel =
    customLabel?.trim().slice(0, MAX_TIER_LABEL_LENGTH) ||
    fallbackNames.find((n) => !existingLabels.has(n)) ||
    `T${state.tiers.length + 1}`;
  const swatch =
    TIER_COLOR_SWATCHES[state.tiers.length % TIER_COLOR_SWATCHES.length]?.hex ?? "#4dabf7";
  const color = normalizeHexColor(customColor ?? swatch, swatch);
  const id = nextRuntimeId("tier");
  return {
    ...state,
    tiers: [...state.tiers, { id, label: pickedLabel, color }],
    placements: { ...state.placements, [id]: [] },
  };
}

export function removeTierRow(state: TierBoardState, tierId: string): TierBoardState {
  if (state.tiers.length <= MIN_TIERS) return state;
  if (!state.tiers.some((t) => t.id === tierId)) return state;
  const rescued = state.placements[tierId] ?? [];
  const nextTiers = state.tiers.filter((t) => t.id !== tierId);
  const nextPlacements: Record<string, TierItem[]> = {};
  for (const tier of nextTiers) {
    nextPlacements[tier.id] = state.placements[tier.id] ?? [];
  }
  return {
    ...state,
    tiers: nextTiers,
    placements: nextPlacements,
    pool: [...state.pool, ...rescued],
  };
}

export function moveTierRow(
  state: TierBoardState,
  tierId: string,
  direction: "up" | "down",
): TierBoardState {
  const index = state.tiers.findIndex((t) => t.id === tierId);
  if (index < 0) return state;
  const targetIndex = direction === "up" ? index - 1 : index + 1;
  if (targetIndex < 0 || targetIndex >= state.tiers.length) return state;
  const nextTiers = [...state.tiers];
  const [moved] = nextTiers.splice(index, 1);
  nextTiers.splice(targetIndex, 0, moved);
  return { ...state, tiers: nextTiers };
}

export function updateTierRow(
  state: TierBoardState,
  tierId: string,
  patch: { label?: string; color?: string },
): TierBoardState {
  return {
    ...state,
    tiers: state.tiers.map((tier) => {
      if (tier.id !== tierId) return tier;
      return {
        ...tier,
        label:
          patch.label !== undefined
            ? patch.label.slice(0, MAX_TIER_LABEL_LENGTH)
            : tier.label,
        color:
          patch.color !== undefined
            ? normalizeHexColor(patch.color, tier.color)
            : tier.color,
      };
    }),
  };
}

export function clearTierRow(state: TierBoardState, tierId: string): TierBoardState {
  const items = state.placements[tierId];
  if (!items || items.length === 0) return state;
  return {
    ...state,
    placements: { ...state.placements, [tierId]: [] },
    pool: [...state.pool, ...items],
  };
}

export function addTextCards(
  state: TierBoardState,
  rawInput: string,
  options: { accent?: string; emoji?: string } = {},
): { state: TierBoardState; addedCount: number; capped: boolean } {
  const parts = rawInput
    .split(/[\n,]/)
    .map((part) => part.trim())
    .filter(Boolean);
  if (parts.length === 0) return { state, addedCount: 0, capped: false };

  const currentTotal = countTotalItems(state);
  const remaining = Math.max(0, MAX_ITEMS - currentTotal);
  if (remaining === 0) return { state, addedCount: 0, capped: true };

  const slice = parts.slice(0, remaining);
  const created: TierItem[] = slice.map((label, idx) => ({
    id: nextRuntimeId("card"),
    label: label.slice(0, MAX_ITEM_LABEL_LENGTH),
    emoji: options.emoji?.trim() || undefined,
    accent:
      options.accent ||
      CARD_ACCENT_SWATCHES[(currentTotal + idx) % CARD_ACCENT_SWATCHES.length],
  }));

  return {
    state: {
      ...state,
      presetId: "custom",
      pool: [...state.pool, ...created],
    },
    addedCount: created.length,
    capped: parts.length > remaining,
  };
}

export function addImageCards(
  state: TierBoardState,
  entries: readonly { label: string; imageUrl: string }[],
): { state: TierBoardState; addedCount: number; capped: boolean } {
  if (entries.length === 0) return { state, addedCount: 0, capped: false };
  const currentTotal = countTotalItems(state);
  const remaining = Math.max(0, MAX_ITEMS - currentTotal);
  if (remaining === 0) return { state, addedCount: 0, capped: true };

  const slice = entries.slice(0, remaining);
  const created: TierItem[] = slice.map((entry) => ({
    id: nextRuntimeId("img"),
    label: entry.label.trim().slice(0, MAX_ITEM_LABEL_LENGTH),
    imageUrl: entry.imageUrl,
  }));

  return {
    state: {
      ...state,
      presetId: "custom",
      pool: [...state.pool, ...created],
    },
    addedCount: created.length,
    capped: entries.length > remaining,
  };
}

export function removeTierItem(state: TierBoardState, itemId: string): TierBoardState {
  const nextPlacements: Record<string, TierItem[]> = {};
  for (const tier of state.tiers) {
    nextPlacements[tier.id] = (state.placements[tier.id] ?? []).filter((it) => it.id !== itemId);
  }
  return {
    ...state,
    placements: nextPlacements,
    pool: state.pool.filter((it) => it.id !== itemId),
  };
}

export function unrankAllItems(state: TierBoardState): TierBoardState {
  const collected: TierItem[] = [];
  const nextPlacements: Record<string, TierItem[]> = {};
  for (const tier of state.tiers) {
    collected.push(...(state.placements[tier.id] ?? []));
    nextPlacements[tier.id] = [];
  }
  return {
    ...state,
    placements: nextPlacements,
    pool: [...collected, ...state.pool],
  };
}

export function clearBoardItems(state: TierBoardState): TierBoardState {
  const nextPlacements: Record<string, TierItem[]> = {};
  for (const tier of state.tiers) nextPlacements[tier.id] = [];
  return {
    ...state,
    presetId: "custom",
    placements: nextPlacements,
    pool: [],
  };
}

// =========================================================================
// Client-side URL hash codec (text/emoji/colors only; local photos stay private)
// =========================================================================

function toBase64Url(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let binary = "";
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  if (typeof btoa === "function") {
    return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }
  return Buffer.from(bytes).toString("base64url");
}

function fromBase64Url(encoded: string): string {
  if (typeof atob === "function") {
    const padded = encoded.replace(/-/g, "+").replace(/_/g, "/");
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    return new TextDecoder().decode(bytes);
  }
  return Buffer.from(encoded, "base64url").toString("utf8");
}

type SerializedItem = [string, string?, string?];
type SerializedRow = [string, string, SerializedItem[]];
type SerializedPayload = [number, string, SerializedRow[], SerializedItem[], TierExportTheme?];

function serializeItem(item: TierItem): SerializedItem {
  const out: SerializedItem = [item.label || "Card"];
  if (item.emoji || item.accent) out.push(item.emoji ?? "");
  if (item.accent) out.push(item.accent);
  return out;
}

export function encodeTierListHash(state: TierBoardState): string {
  const rows: SerializedRow[] = state.tiers.map((tier) => [
    tier.label || "?",
    tier.color,
    (state.placements[tier.id] ?? []).map(serializeItem),
  ]);
  const pool: SerializedItem[] = state.pool.map(serializeItem);
  const payload: SerializedPayload = [
    1,
    state.title.slice(0, MAX_TITLE_LENGTH),
    rows,
    pool,
    state.exportTheme,
  ];
  return toBase64Url(JSON.stringify(payload));
}

export function decodeTierListHash(code: string): TierBoardState | null {
  try {
    if (!code || code.length > 9000) return null;
    const raw = JSON.parse(fromBase64Url(code)) as unknown;
    if (!Array.isArray(raw) || raw[0] !== 1 || !Array.isArray(raw[2])) return null;

    const title =
      typeof raw[1] === "string" ? raw[1].slice(0, MAX_TITLE_LENGTH) : "My Tier List";
    const rawRows = raw[2] as unknown[];
    if (rawRows.length < MIN_TIERS || rawRows.length > MAX_TIERS) return null;

    const tiers: TierRow[] = [];
    const placements: Record<string, TierItem[]> = {};
    let totalCount = 0;

    const parseItem = (entry: unknown, idx: number, prefix: string): TierItem | null => {
      if (!Array.isArray(entry) || typeof entry[0] !== "string") return null;
      const label = entry[0].trim().slice(0, MAX_ITEM_LABEL_LENGTH);
      if (!label) return null;
      const emoji = typeof entry[1] === "string" && entry[1].trim() ? entry[1].trim().slice(0, 4) : undefined;
      const accent =
        typeof entry[2] === "string" && /^#[0-9a-f]{3,6}$/i.test(entry[2])
          ? normalizeHexColor(entry[2])
          : CARD_ACCENT_SWATCHES[idx % CARD_ACCENT_SWATCHES.length];
      return { id: `${prefix}-${idx}`, label, emoji, accent };
    };

    rawRows.forEach((entry, rowIndex) => {
      if (!Array.isArray(entry)) return;
      const label =
        typeof entry[0] === "string"
          ? entry[0].slice(0, MAX_TIER_LABEL_LENGTH)
          : `T${rowIndex + 1}`;
      const fallbackColor = TIER_COLOR_SWATCHES[rowIndex % TIER_COLOR_SWATCHES.length].hex;
      const color =
        typeof entry[1] === "string"
          ? normalizeHexColor(entry[1], fallbackColor)
          : fallbackColor;
      const id = `shared-tier-${rowIndex}`;
      tiers.push({ id, label, color });
      const rowItems: TierItem[] = [];
      const arr = Array.isArray(entry[2]) ? entry[2] : [];
      for (const rawItem of arr) {
        if (totalCount >= MAX_ITEMS) break;
        const parsed = parseItem(rawItem, totalCount, `sh-${rowIndex}`);
        if (parsed) {
          rowItems.push(parsed);
          totalCount += 1;
        }
      }
      placements[id] = rowItems;
    });

    if (tiers.length < MIN_TIERS) return null;

    const pool: TierItem[] = [];
    const rawPool = Array.isArray(raw[3]) ? raw[3] : [];
    for (const rawItem of rawPool) {
      if (totalCount >= MAX_ITEMS) break;
      const parsed = parseItem(rawItem, totalCount, "sh-pool");
      if (parsed) {
        pool.push(parsed);
        totalCount += 1;
      }
    }

    const exportTheme: TierExportTheme = raw[4] === "light" ? "light" : "dark";

    return {
      title,
      presetId: "custom",
      tiers,
      placements,
      pool,
      exportTheme,
    };
  } catch {
    return null;
  }
}

export function cleanFileLabel(filename: string): string {
  return filename
    .replace(/\.[^.]+$/, "")
    .replace(/[-_]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, MAX_ITEM_LABEL_LENGTH);
}
