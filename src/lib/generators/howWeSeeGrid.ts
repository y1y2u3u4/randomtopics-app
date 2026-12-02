// "How We See Each Other" 2-person 3x3 grid template logic.
// Strict per-person state isolation, customizable prompt labels (never image filenames),
// spoiler-free pass-and-play phase transitions, and HD side-by-side PNG layout math.

export const PROMPT_COUNT = 9;

export const DEFAULT_TITLE = "How We See Each Other";

export const DEFAULT_PROMPTS: readonly string[] = [
  "Animal",
  "Place",
  "Color",
  "Food",
  "Season",
  "Drink",
  "Vibe",
  "Object",
  "Song / Hobby",
];

export type PersonId = "a" | "b";

export const DEFAULT_NAMES: Record<PersonId, string> = {
  a: "Person A",
  b: "Person B",
};

export const LIMITS = {
  title: 60,
  name: 30,
  prompt: 24,
} as const;

export type HowWeSeePhase = "personA" | "handoff" | "personB" | "revealed";

/** Uploaded image for one prompt slot. Intentionally stores no filename so captions always render prompt text. */
export interface PromptTileImage {
  image: string;
}

export type PersonSlots = (PromptTileImage | null)[];

export interface HowWeSeeState {
  title: string;
  names: Record<PersonId, string>;
  prompts: string[];
  slots: Record<PersonId, PersonSlots>;
  phase: HowWeSeePhase;
}

export function emptyPersonSlots(): PersonSlots {
  return Array.from({ length: PROMPT_COUNT }, () => null);
}

export function createInitialState(): HowWeSeeState {
  return {
    title: DEFAULT_TITLE,
    names: { a: DEFAULT_NAMES.a, b: DEFAULT_NAMES.b },
    prompts: [...DEFAULT_PROMPTS],
    slots: { a: emptyPersonSlots(), b: emptyPersonSlots() },
    phase: "personA",
  };
}

export function partnerOf(person: PersonId): PersonId {
  return person === "a" ? "b" : "a";
}

export function displayName(state: HowWeSeeState, person: PersonId): string {
  const trimmed = state.names[person].trim().slice(0, LIMITS.name);
  return trimmed || DEFAULT_NAMES[person];
}

export function panelHeading(state: HowWeSeeState, person: PersonId): string {
  return `${displayName(state, person)} sees ${displayName(state, partnerOf(person))}`;
}

export function promptLabel(prompts: readonly string[], index: number): string {
  const raw = prompts[index]?.trim().slice(0, LIMITS.prompt);
  if (raw) return raw;
  return DEFAULT_PROMPTS[index] ?? `Prompt ${index + 1}`;
}

export function setTitle(state: HowWeSeeState, title: string): HowWeSeeState {
  return { ...state, title: title.slice(0, LIMITS.title) };
}

export function setPersonName(state: HowWeSeeState, person: PersonId, name: string): HowWeSeeState {
  return {
    ...state,
    names: { ...state.names, [person]: name.slice(0, LIMITS.name) },
  };
}

export function setPrompt(state: HowWeSeeState, index: number, value: string): HowWeSeeState {
  if (index < 0 || index >= PROMPT_COUNT) return state;
  const prompts = state.prompts.slice();
  prompts[index] = value.slice(0, LIMITS.prompt);
  return { ...state, prompts };
}

export function resetPrompts(state: HowWeSeeState): HowWeSeeState {
  return { ...state, prompts: [...DEFAULT_PROMPTS] };
}

export function placePersonImage(
  state: HowWeSeeState,
  person: PersonId,
  image: string,
  target: number | null,
): { state: HowWeSeeState; index: number } | null {
  const current = state.slots[person];
  const index = target !== null && target >= 0 && target < PROMPT_COUNT
    ? target
    : current.findIndex((s) => !s);
  if (index < 0) return null;
  const nextPersonSlots = current.slice();
  nextPersonSlots[index] = { image };
  return {
    index,
    state: {
      ...state,
      slots: { ...state.slots, [person]: nextPersonSlots },
    },
  };
}

export function swapPersonSlots(state: HowWeSeeState, person: PersonId, from: number, to: number): HowWeSeeState {
  if (from < 0 || from >= PROMPT_COUNT || to < 0 || to >= PROMPT_COUNT || from === to) return state;
  const nextPersonSlots = state.slots[person].slice();
  [nextPersonSlots[from], nextPersonSlots[to]] = [nextPersonSlots[to], nextPersonSlots[from]];
  return {
    ...state,
    slots: { ...state.slots, [person]: nextPersonSlots },
  };
}

export function removePersonSlot(state: HowWeSeeState, person: PersonId, index: number): HowWeSeeState {
  if (index < 0 || index >= PROMPT_COUNT) return state;
  const nextPersonSlots = state.slots[person].slice();
  nextPersonSlots[index] = null;
  return {
    ...state,
    slots: { ...state.slots, [person]: nextPersonSlots },
  };
}

export function clearPersonSlots(state: HowWeSeeState, person: PersonId): HowWeSeeState {
  return {
    ...state,
    slots: { ...state.slots, [person]: emptyPersonSlots() },
  };
}

export function filledCount(slots: PersonSlots): number {
  return slots.filter(Boolean).length;
}

/** Whether a person's grid may be rendered on screen in the current phase (prevents spoilers). */
export function isPersonGridVisible(phase: HowWeSeePhase, person: PersonId): boolean {
  if (phase === "revealed") return true;
  if (phase === "personA") return person === "a";
  if (phase === "personB") return person === "b";
  return false;
}

export function lockAndPass(state: HowWeSeeState): HowWeSeeState {
  return { ...state, phase: "handoff" };
}

export function startPartnerTurn(state: HowWeSeeState): HowWeSeeState {
  return { ...state, phase: "personB" };
}

export function revealSideBySide(state: HowWeSeeState): HowWeSeeState {
  return { ...state, phase: "revealed" };
}

export interface SideBySidePanelLayout {
  x: number;
  y: number;
  width: number;
  height: number;
  headerY: number;
  tiles: { x: number; y: number; captionY: number }[];
}

export interface SideBySideLayout {
  width: number;
  height: number;
  padX: number;
  titleY: number;
  subtitleY: number;
  dividerX: number;
  dividerTop: number;
  dividerBottom: number;
  tileSize: number;
  captionH: number;
  tileGap: number;
  panels: Record<PersonId, SideBySidePanelLayout>;
}

/** HD side-by-side comparison PNG geometry (2160x1360) with dedicated prompt caption strips. */
export function sideBySideLayout(): SideBySideLayout {
  const width = 2160;
  const height = 1360;
  const padX = 64;
  const headerH = 168;
  const panelGap = 72;
  const panelPad = 24;
  const panelHeaderH = 60;
  const tileGap = 16;
  const captionH = 40;

  const panelW = Math.floor((width - padX * 2 - panelGap) / 2); // 980
  const gridW = panelW - panelPad * 2; // 932
  const tileSize = Math.floor((gridW - tileGap * 2) / 3); // 300
  const actualGridW = tileSize * 3 + tileGap * 2;
  const gridInsetX = Math.floor((panelW - actualGridW) / 2);
  const gridH = tileSize * 3 + captionH * 3 + tileGap * 2; // 1052
  const panelH = panelHeaderH + gridH + panelPad; // 1136

  const buildPanel = (panelX: number): SideBySidePanelLayout => {
    const startX = panelX + gridInsetX;
    const startY = headerH + panelHeaderH;
    const tiles = Array.from({ length: PROMPT_COUNT }, (_, i) => {
      const col = i % 3;
      const row = Math.floor(i / 3);
      const x = startX + col * (tileSize + tileGap);
      const y = startY + row * (tileSize + captionH + tileGap);
      return { x, y, captionY: y + tileSize + 27 };
    });
    return {
      x: panelX,
      y: headerH,
      width: panelW,
      height: panelH,
      headerY: headerH + 40,
      tiles,
    };
  };

  return {
    width,
    height,
    padX,
    titleY: 84,
    subtitleY: 132,
    dividerX: Math.floor(width / 2),
    dividerTop: headerH + 20,
    dividerBottom: headerH + panelH - 20,
    tileSize,
    captionH,
    tileGap,
    panels: {
      a: buildPanel(padX),
      b: buildPanel(padX + panelW + panelGap),
    },
  };
}
