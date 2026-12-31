// Coat of arms maker (/coat-of-arms-maker): pure design model, seeded random and SVG renderer.
// No DOM here, so the page can render the first design on the server and tests can render hundreds.

/** One traced figure. Coordinates are integers in a box `w` × `h`; `hull` is its convex hull as [x0, y0, x1, y1, …]. */
export interface FigureArt { w: number; h: number; sil: string; ink: string; hull: number[] }
/** Charges, crowns and helmets by id, plus motto letter outlines as [advance, path] on a 1000-unit em. */
export interface CoatArt { figures: Record<string, FigureArt>; glyphs: Record<string, [number, string]> }

export type TinctureId = "or" | "argent" | "gules" | "azure" | "vert" | "sable" | "purpure";
export const TINCTURES: { id: TinctureId; label: string; blazon: string; hex: string; kind: "metal" | "color" }[] = [
  { id: "or", label: "Gold", blazon: "Or", hex: "#f0bd2f", kind: "metal" },
  { id: "argent", label: "Silver", blazon: "Argent", hex: "#f5f2e8", kind: "metal" },
  { id: "gules", label: "Red", blazon: "Gules", hex: "#b5202e", kind: "color" },
  { id: "azure", label: "Blue", blazon: "Azure", hex: "#1d4f9f", kind: "color" },
  { id: "vert", label: "Green", blazon: "Vert", hex: "#1b7043", kind: "color" },
  { id: "sable", label: "Black", blazon: "Sable", hex: "#222126", kind: "color" },
  { id: "purpure", label: "Purple", blazon: "Purpure", hex: "#6b2f8a", kind: "color" },
];
const TINCTURE = Object.fromEntries(TINCTURES.map((t) => [t.id, t])) as Record<TinctureId, (typeof TINCTURES)[number]>;
export const tincture = (id: TinctureId) => TINCTURE[id];
const isMetal = (id: TinctureId) => TINCTURE[id].kind === "metal";

/** Shield outlines share one 400 × 480 box so every division, ordinary and slot works on all of them. */
export const SHIELD_W = 400;
export const SHIELD_H = 480;
export const SHIELDS = [
  { id: "heater", label: "Heater", d: "M0,0H400V200C400,330 310,430 200,480C90,430 0,330 0,200Z" },
  { id: "french", label: "French", d: "M0,0H400V400Q400,440 360,440H260Q215,440 200,480Q185,440 140,440H40Q0,440 0,400Z" },
  { id: "spanish", label: "Spanish", d: "M0,0H400V280C400,391 310,480 200,480C90,480 0,391 0,280Z" },
  { id: "swiss", label: "Swiss", d: "M0,14C70,42 140,40 200,0C260,40 330,42 400,14C382,90 400,150 400,215C400,340 310,430 200,480C90,430 0,340 0,215C0,150 18,90 0,14Z" },
  { id: "kite", label: "Kite", d: "M200,0C320,0 400,62 400,150C400,290 290,410 200,480C110,410 0,290 0,150C0,62 80,0 200,0Z" },
  { id: "round", label: "Round", d: "M200,40C310,40 400,130 400,240C400,350 310,440 200,440C90,440 0,350 0,240C0,130 90,40 200,40Z" },
  { id: "oval", label: "Oval", d: "M200,0C300,0 375,107 375,240C375,373 300,480 200,480C100,480 25,373 25,240C25,107 100,0 200,0Z" },
  { id: "banner", label: "Banner", d: "M0,20H400V460H0Z" },
] as const;
export type ShieldId = (typeof SHIELDS)[number]["id"];

export type DivisionId = "plain" | "per-pale" | "per-fess" | "per-bend" | "per-bend-sinister" | "per-chevron" | "per-saltire" | "quarterly" | "gyronny" | "paly" | "barry" | "bendy" | "checky" | "lozengy";
/** `region` is the part painted in the second color. `split` divisions can counterchange their charges. */
export const DIVISIONS: { id: DivisionId; label: string; region: string; split?: boolean }[] = [
  { id: "plain", label: "Plain", region: "" },
  { id: "per-pale", label: "Halves", region: "M200,0H400V480H200Z", split: true },
  { id: "per-fess", label: "Top / bottom", region: "M0,215H400V480H0Z", split: true },
  { id: "per-bend", label: "Diagonal", region: "M0,15L400,415V480H0Z", split: true },
  { id: "per-bend-sinister", label: "Diagonal left", region: "M400,15L0,415V480H400Z", split: true },
  { id: "per-chevron", label: "Chevron split", region: "M200,185L420,405V480H-20V405Z", split: true },
  { id: "per-saltire", label: "X split", region: "M200,215L-20,-5V435ZM200,215L420,-5V435Z", split: true },
  { id: "quarterly", label: "Quarters", region: "M200,0H400V215H200ZM0,215H200V480H0Z", split: true },
  { id: "gyronny", label: "Pinwheel", region: gyronny() },
  { id: "paly", label: "Pales", region: stripes(6, "x") },
  { id: "barry", label: "Bars", region: stripes(8, "y") },
  { id: "bendy", label: "Bends", region: bendy() },
  { id: "checky", label: "Checks", region: checky() },
  { id: "lozengy", label: "Diamonds", region: lozengy() },
];

function gyronny(): string {
  const [cx, cy, r] = [200, 215, 600];
  let d = "";
  for (let i = 0; i < 8; i += 2) {
    const [a, b] = [i, i + 1].map((k) => (k * Math.PI) / 4 - Math.PI / 2);
    d += `M${cx},${cy}L${Math.round(cx + r * Math.cos(a))},${Math.round(cy + r * Math.sin(a))}L${Math.round(cx + r * Math.cos(b))},${Math.round(cy + r * Math.sin(b))}Z`;
  }
  return d;
}
function stripes(n: number, axis: "x" | "y"): string {
  const size = (axis === "x" ? SHIELD_W : SHIELD_H) / n;
  let d = "";
  for (let i = 1; i < n; i += 2) d += axis === "x" ? `M${round(i * size)},0h${round(size)}V480h${-round(size)}Z` : `M0,${round(i * size)}H400v${round(size)}H0Z`;
  return d;
}
function bendy(): string {
  let d = "";
  for (let y = -400; y < 480; y += 150) d += `M0,${y}L400,${y + 400}V${y + 475}L0,${y + 75}Z`;
  return d;
}
function checky(): string {
  let d = "";
  for (let row = 0; row < 8; row++) for (let col = row % 2; col < 7; col += 2) d += `M${round((col * 400) / 7)},${row * 60}h${round(400 / 7)}v60h${-round(400 / 7)}Z`;
  return d;
}
function lozengy(): string {
  let d = "";
  for (let y = 0; y < 6; y++) for (let x = 0; x < 6; x++) d += `M${x * 80},${y * 96 - 48}l40,48l-40,48l-40,-48Z`;
  return d;
}

export type OrdinaryId = "none" | "chief" | "bordure" | "fess" | "pale" | "bend" | "bend-sinister" | "chevron" | "cross" | "saltire";
export const ORDINARIES: { id: OrdinaryId; label: string; d: string }[] = [
  { id: "none", label: "None", d: "" },
  { id: "chief", label: "Top band", d: "M-5,-5H405V125H-5Z" },
  { id: "bordure", label: "Border", d: "" },
  { id: "fess", label: "Middle band", d: "M-5,160H405V265H-5Z" },
  { id: "pale", label: "Center stripe", d: "M145,-5H255V485H145Z" },
  { id: "bend", label: "Sash", d: "M-5,-55L405,355V480L-5,70Z" },
  { id: "bend-sinister", label: "Sash left", d: "M405,-55L-5,355V480L405,70Z" },
  { id: "chevron", label: "Chevron", d: "M200,130L405,304V394L200,220L-5,394V304Z" },
  { id: "cross", label: "Cross", d: "M160,-5H240V170H405V250H240V485H160V250H-5V170H160Z" },
  { id: "saltire", label: "X cross", d: "M-5,-46L200,159L405,-46V66L256,215L405,364V476L200,271L-5,476V364L144,215L-5,66Z" },
];

export type ChargeGroup = "beasts" | "birds" | "mythical" | "symbols" | "nature";
export interface Charge { id: string; label: string; blazon: string; plural?: string; group: ChargeGroup }

export interface CoatConfig {
  shield: ShieldId;
  division: DivisionId;
  field: TinctureId;
  field2: TinctureId;
  ordinary: OrdinaryId;
  ordinaryColor: TinctureId;
  charge: string;
  chargeColor: TinctureId;
  count: 1 | 2 | 3 | 4;
  counterchange: boolean;
  top: string;
  topColor: TinctureId;
  motto: string;
  ribbon: TinctureId;
  shine: boolean;
}

export const MOTTO_MAX = 32;

// ---------------------------------------------------------------- placement

type Slot = [cx: number, cy: number, w: number, h: number];
const THREE: Slot[] = [[108, 122, 145, 155], [292, 122, 145, 155], [200, 325, 155, 175]];
const SLOTS: Record<OrdinaryId, Partial<Record<1 | 2 | 3 | 4, Slot[]>>> = {
  none: {
    1: [[200, 222, 320, 360]],
    2: [[108, 205, 160, 270], [292, 205, 160, 270]],
    3: THREE,
    4: [[106, 112, 140, 160], [294, 112, 140, 160], [122, 310, 130, 150], [278, 310, 130, 150]],
  },
  chief: {
    1: [[200, 292, 270, 290]],
    2: [[115, 255, 140, 210], [285, 255, 140, 210]],
    3: [[112, 205, 125, 125], [288, 205, 125, 125], [200, 362, 125, 140]],
  },
  bordure: {
    1: [[200, 222, 235, 275]],
    2: [[130, 210, 115, 210], [270, 210, 115, 210]],
    3: [[128, 135, 110, 125], [272, 135, 110, 125], [200, 310, 115, 140]],
  },
  fess: { 1: [[200, 212, 290, 300]], 3: [[106, 85, 125, 115], [294, 85, 125, 115], [200, 352, 150, 140]] },
  pale: { 1: [[200, 222, 290, 320]], 2: [[74, 190, 112, 230], [326, 190, 112, 230]] },
  bend: { 1: [[200, 212, 290, 310]], 2: [[305, 95, 140, 140], [102, 300, 130, 140]] },
  "bend-sinister": { 1: [[200, 212, 290, 310]], 2: [[95, 95, 140, 140], [298, 300, 130, 140]] },
  chevron: { 1: [[200, 222, 280, 310]], 3: [[84, 98, 120, 130], [316, 98, 120, 130], [200, 365, 130, 150]] },
  cross: { 1: [[200, 212, 290, 310]], 4: [[80, 85, 110, 125], [320, 85, 110, 125], [92, 328, 105, 115], [308, 328, 105, 115]] },
  saltire: { 1: [[200, 215, 290, 310]], 4: [[200, 72, 130, 105], [200, 362, 125, 130], [72, 215, 105, 130], [328, 215, 105, 130]] },
};
/** How many charges make sense with this ordinary (1 sits on top of it, more sit around it). */
export const countsFor = (o: OrdinaryId): (1 | 2 | 3 | 4)[] => ([1, 2, 3, 4] as const).filter((n) => SLOTS[o][n]);

const flat = new Map<string, [number, number][]>();
/** Shield outline as a polygon (each curve sampled), used to keep charges inside it. */
export function shieldPolygon(id: ShieldId): [number, number][] {
  const cached = flat.get(id);
  if (cached) return cached;
  const d = SHIELDS.find((s) => s.id === id)!.d;
  const out: [number, number][] = [];
  let p: [number, number] = [0, 0];
  for (const [, cmd, args] of d.matchAll(/([MLHVCQZ])([^MLHVCQZ]*)/g)) {
    const n = (args.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number);
    if (cmd === "Z") break;
    if (cmd === "H") p = [n[0], p[1]];
    else if (cmd === "V") p = [p[0], n[0]];
    else if (cmd === "M" || cmd === "L") p = [n[0], n[1]];
    else {
      const pts = [p, ...Array.from({ length: n.length / 2 }, (_, i) => [n[i * 2], n[i * 2 + 1]] as [number, number])];
      const size = cmd === "C" ? 3 : 2;
      for (let i = 0; i + size < pts.length; i += size) for (let k = 1; k <= 12; k++) out.push(bezier(pts.slice(i, i + size + 1), k / 12));
      p = pts[pts.length - 1];
      continue;
    }
    out.push(p);
  }
  flat.set(id, out);
  return out;
}
function bezier(pts: [number, number][], t: number): [number, number] {
  let q = pts;
  while (q.length > 1) q = q.slice(1).map((b, i) => [q[i][0] + (b[0] - q[i][0]) * t, q[i][1] + (b[1] - q[i][1]) * t]);
  return q[0];
}
const nearEdge = (poly: [number, number][], x: number, y: number, margin: number) =>
  poly.some(([ax, ay], i) => {
    const [bx, by] = poly[(i + 1) % poly.length];
    if (x < Math.min(ax, bx) - margin || x > Math.max(ax, bx) + margin ||
        y < Math.min(ay, by) - margin || y > Math.max(ay, by) + margin) return false;
    const len = (bx - ax) ** 2 + (by - ay) ** 2;
    const t = len ? Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / len)) : 0;
    return (ax + t * (bx - ax) - x) ** 2 + (ay + t * (by - ay) - y) ** 2 < margin ** 2;
  });
const contains = (poly: [number, number][], x: number, y: number) => {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [[ax, ay], [bx, by]] = [poly[i], poly[j]];
    if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) inside = !inside;
  }
  return inside;
};
/** Inside the polygon and at least `margin` away from every edge. */
export const insideBy = (poly: [number, number][], [x, y]: [number, number], margin: number) => contains(poly, x, y) && !nearEdge(poly, x, y, margin);
/** Outside the polygon and at least `margin` away from every edge. */
export const outsideBy = (poly: [number, number][], [x, y]: [number, number], margin: number) => !contains(poly, x, y) && !nearEdge(poly, x, y, margin);

export interface Placed { x: number; y: number; scale: number }
/** Clear space between a charge and the shield edge; the border takes 32 of its 48. */
export const marginFor = (o: OrdinaryId) => (o === "bordure" ? 48 : 16);

const bands = new Map<OrdinaryId, [number, number][]>();
/** Outline of a band that crosses the shield; charges placed around it must not touch it. */
export function bandPolygon(id: OrdinaryId): [number, number][] {
  const cached = bands.get(id);
  if (cached) return cached;
  const out: [number, number][] = [];
  let p: [number, number] = [0, 0];
  for (const [, cmd, args] of ORDINARIES.find((o) => o.id === id)!.d.matchAll(/([MLHV])([^MLHVZ]*)/g)) {
    const n = (args.match(/-?\d+/g) ?? []).map(Number);
    p = cmd === "H" ? [n[0], p[1]] : cmd === "V" ? [p[0], n[0]] : [n[0], n[1]];
    out.push(p);
  }
  bands.set(id, out);
  return out;
}
/** Does a charge drawn at `p` stay inside the shield and, when it stands beside a band, off that band? */
export function fits(c: CoatConfig, points: [number, number][]): boolean {
  const poly = shieldPolygon(c.shield);
  const margin = marginFor(c.ordinary);
  if (!points.every((p) => insideBy(poly, p, margin))) return false;
  if (c.ordinary === "none" || c.ordinary === "bordure" || (c.count === 1 && c.ordinary !== "chief")) return true;
  return points.every((p) => outsideBy(bandPolygon(c.ordinary), p, 6));
}
/** Corners plus points along the edges, so a narrow band can't slip between two corners. */
function outlinePoints(hull: number[]): [number, number][] {
  const out: [number, number][] = [];
  for (let i = 0; i < hull.length; i += 2) {
    const [ax, ay, bx, by] = [hull[i], hull[i + 1], hull[(i + 2) % hull.length], hull[(i + 3) % hull.length]];
    const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) / 160));
    for (let k = 0; k < n; k++) out.push([ax + ((bx - ax) * k) / n, ay + ((by - ay) * k) / n]);
  }
  return out;
}

/** Where each charge goes: near its slot, as large as the shield and the band leave room for. */
export function placeCharges(c: CoatConfig, art: FigureArt): Placed[] {
  const slots = SLOTS[c.ordinary][c.count] ?? SLOTS[c.ordinary][1]!;
  // Fit the figure together with its mirror image: left and right slots then get the same size and height.
  const half = outlinePoints(art.hull).map(([x, y]) => [x - art.w / 2, y - art.h / 2] as [number, number]);
  const shape = [...half, ...half.map(([x, y]) => [-x, y] as [number, number])];
  const largest = (cx: number, cy: number, max: number, floor: number) => {
    const middle = cx === 200 ? Infinity : Math.abs(cx - 200) - 5; // a left charge stays left of the middle
    const ok = (s: number) => (art.w / 2) * s <= middle && fits(c, shape.map(([x, y]) => [cx + x * s, cy + y * s]));
    if (ok(max)) return max;
    if (!ok(floor)) return 0;
    let [lo, hi] = [floor, max];
    for (let i = 0; i < 7; i++) { const m = (lo + hi) / 2; if (ok(m)) lo = m; else hi = m; }
    return lo;
  };
  const spots: { cx: number; cy: number; scale: number }[] = [];
  slots.forEach(([sx, sy, w, h], i) => {
    const twin = slots.findIndex(([x, y], j) => j < i && x === 400 - sx && y === sy);
    if (twin >= 0) { spots.push({ ...spots[twin], cx: 400 - spots[twin].cx }); return; }
    const max = Math.min(w / art.w, h / art.h);
    let best = { cx: sx, cy: sy, scale: 0, score: -1 };
    for (let dy = -40; dy <= 40; dy += 20) for (let dx = -40; dx <= 40; dx += 20) {
      if (sx === 200 && dx) continue;
      const cost = Math.hypot(dx, dy) * 0.004;
      const floor = (best.score + cost) * max; // anything smaller can't beat the best so far
      if (floor >= max) continue;
      const scale = largest(sx + dx, sy + dy, max, Math.max(floor, max * 0.05));
      if (scale && scale / max - cost > best.score) best = { cx: sx + dx, cy: sy + dy, scale, score: scale / max - cost };
    }
    spots.push(best);
  });
  const min = Math.min(...spots.map((p) => p.scale));
  return spots.map(({ cx, cy, scale }) => {
    const s = Math.min(scale, min * 1.25); // charges on one shield look like a set
    return { x: cx - (art.w * s) / 2, y: cy - (art.h * s) / 2, scale: s };
  });
}
export const hullPoints = (art: FigureArt, p: Placed): [number, number][] =>
  Array.from({ length: art.hull.length / 2 }, (_, i) => [p.x + art.hull[i * 2] * p.scale, p.y + art.hull[i * 2 + 1] * p.scale]);

// ---------------------------------------------------------------- color rule

/** Tinctures lying directly behind the charges. */
export function groundOf(c: CoatConfig): TinctureId[] {
  const field: TinctureId[] = c.division === "plain" ? [c.field] : [c.field, c.field2];
  const crossing = c.ordinary !== "none" && c.ordinary !== "chief" && c.ordinary !== "bordure";
  return crossing && c.count === 1 ? [...field, c.ordinaryColor] : field;
}
/**
 * The rule of tincture: metal never on metal, color never on color. A field divided into one of each is
 * neutral in heraldry; there we ask for counterchanged charges, which always contrast.
 */
export function clashes(c: CoatConfig): string[] {
  const out: string[] = [];
  const same = (a: TinctureId, b: TinctureId) => isMetal(a) === isMetal(b);
  const field: TinctureId[] = c.division === "plain" ? [c.field] : [c.field, c.field2];
  if (c.charge !== "none" && !usesCounterchange(c)) {
    const bad = groundOf(c).find((g) => same(g, c.chargeColor));
    if (bad) out.push(`${tincture(c.chargeColor).label} on ${tincture(bad).label.toLowerCase()}`);
  }
  if (c.ordinary !== "none") {
    const bad = field.find((g) => same(g, c.ordinaryColor));
    if (bad) out.push(`${tincture(c.ordinaryColor).label} on ${tincture(bad).label.toLowerCase()}`);
  }
  return out;
}
export const canCounterchange = (c: CoatConfig) => !!DIVISIONS.find((d) => d.id === c.division)?.split && isMetal(c.field) !== isMetal(c.field2);
const usesCounterchange = (c: CoatConfig) => c.counterchange && canCounterchange(c);

// ---------------------------------------------------------------- random

export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const SEED_MAX = 999999;
export const parseSeed = (v: string | null): number | null => (v && /^\d{1,6}$/.test(v) && Number(v) > 0 ? Number(v) : null);

export const MOTTOES: [latin: string, meaning: string][] = [
  ["Fortis et fidelis", "Strong and faithful"], ["Semper paratus", "Always ready"], ["Veritas vincit", "Truth conquers"],
  ["Ad astra", "To the stars"], ["Virtute et labore", "By courage and work"], ["Spero meliora", "I hope for better things"],
  ["Nil desperandum", "Never despair"], ["Fide et amore", "By faith and love"], ["Per aspera", "Through hardship"],
  ["Lux in tenebris", "Light in darkness"], ["Sapere aude", "Dare to be wise"], ["Audentes fortuna iuvat", "Fortune favors the bold"],
  ["Esto perpetua", "May it last forever"], ["Concordia", "Harmony"], ["Non sibi", "Not for oneself"], ["Vigilans", "Watchful"],
];

/** Two strong colors that stay apart next to each other (red with green or blue with purple do not). */
const COLOR_PAIRS: readonly [TinctureId, TinctureId][] = [["gules", "azure"], ["azure", "gules"], ["gules", "sable"], ["sable", "gules"], ["azure", "sable"], ["vert", "sable"], ["sable", "vert"], ["purpure", "sable"]];

/**
 * A complete design from one number. The number is what people share, so this must never change for v1 numbers:
 * add new charges to CHARGES freely, but not to RANDOM_POOLS.
 */
export function randomCoat(seed: number, pools: { charges: readonly string[]; tops: readonly string[] }): CoatConfig {
  const r = mulberry32(seed);
  const pick = <T,>(xs: readonly T[]): T => xs[Math.floor(r() * xs.length)];
  const metals: TinctureId[] = ["or", "argent"];
  const colors: TinctureId[] = ["gules", "gules", "azure", "azure", "vert", "sable", "purpure"];
  const metalField = r() < 0.32;
  const ground = pick(metalField ? metals : colors);
  const contrast = pick(metalField ? colors : metals);
  const c: CoatConfig = {
    shield: pick(["heater", "heater", "french", "spanish", "swiss", "kite", "round", "oval", "banner"] as const),
    division: "plain", field: ground, field2: contrast, ordinary: "none", ordinaryColor: contrast,
    charge: pick(pools.charges), chargeColor: contrast, count: 1, counterchange: false,
    top: "none", topColor: "or", motto: pick(MOTTOES)[0], ribbon: "argent", shine: true,
  };
  const style = r();
  if (style < 0.26) {
    // one bold charge, sometimes under a chief or inside a border
    c.ordinary = pick(["none", "none", "chief", "bordure"] as const);
    c.count = pick([1, 1, 1, 3] as const);
  } else if (style < 0.52) {
    // counterchanged on a field split into a metal and a color
    c.division = pick(["per-pale", "per-pale", "per-fess", "per-bend", "per-bend-sinister", "per-chevron", "quarterly"] as const);
    c.counterchange = true;
  } else if (style < 0.72) {
    // two colors (or both metals) with one contrasting charge
    c.division = pick(["per-pale", "per-fess", "per-bend", "per-saltire", "quarterly", "gyronny", "paly"] as const);
    if (metalField) c.field2 = ground === "or" ? "argent" : "or";
    else [c.field, c.field2] = pick(COLOR_PAIRS);
    c.count = pick([1, 1, 3] as const);
  } else {
    // an ordinary between charges
    c.ordinary = pick(["chevron", "chevron", "fess", "bend", "cross", "saltire"] as const);
    const counts = countsFor(c.ordinary).filter((n) => n > 1);
    c.count = pick(counts);
  }
  if (r() < 0.72) {
    c.top = pick(pools.tops);
    c.topColor = r() < 0.75 ? "or" : "argent";
  }
  c.ribbon = pick(["argent", "argent", "or", "gules", "azure"] as const);
  return c;
}

// ---------------------------------------------------------------- share code

/** Edited designs travel in the link as ids, so old links keep working when lists grow or are reordered. */
export function encodeCoat(c: CoatConfig): string {
  const p = new URLSearchParams({
    d: [c.shield, c.division, c.field, c.field2, c.ordinary, c.ordinaryColor, c.charge, c.chargeColor, c.count, c.counterchange ? 1 : 0, c.top, c.topColor, c.ribbon, c.shine ? 1 : 0].join("."),
  });
  if (c.motto) p.set("m", c.motto);
  return p.toString();
}
export function decodeCoat(params: URLSearchParams, ids: { charges: readonly string[]; tops: readonly string[] }): CoatConfig | null {
  const v = (params.get("d") ?? "").split(".");
  if (v.length !== 14) return null;
  const [shield, division, field, field2, ordinary, ordinaryColor, charge, chargeColor, count, cc, top, topColor, ribbon, shine] = v;
  const has = (list: readonly { id: string }[], id: string) => list.some((x) => x.id === id);
  const n = Number(count) as 1 | 2 | 3 | 4;
  const ok = /^[01]$/.test(cc) && /^[01]$/.test(shine) && String(n) === count
    && has(SHIELDS, shield) && has(DIVISIONS, division) && has(ORDINARIES, ordinary) && [field, field2, ordinaryColor, chargeColor, topColor, ribbon].every((t) => has(TINCTURES, t))
    && (charge === "none" || ids.charges.includes(charge)) && (top === "none" || ids.tops.includes(top)) && countsFor(ordinary as OrdinaryId).includes(n);
  if (!ok) return null;
  return {
    shield: shield as ShieldId, division: division as DivisionId, field: field as TinctureId, field2: field2 as TinctureId,
    ordinary: ordinary as OrdinaryId, ordinaryColor: ordinaryColor as TinctureId, charge, chargeColor: chargeColor as TinctureId, count: n,
    counterchange: cc === "1", top, topColor: topColor as TinctureId, motto: cleanMotto(params.get("m") ?? ""), ribbon: ribbon as TinctureId, shine: shine === "1",
  };
}
export const cleanMotto = (s: string) => [...s.replace(/[\u0000-\u001f\u007f<>]/g, "").replace(/\s+/g, " ")].slice(0, MOTTO_MAX).join("");

// ---------------------------------------------------------------- blazon

const NUMBER = ["", "", "two", "three", "four"];
/** The design in the traditional wording, e.g. "Azure, a chevron between three roses Or." */
export function blazon(c: CoatConfig, charge: Charge | undefined): string {
  const t = (id: TinctureId) => TINCTURE[id].blazon;
  const names: Partial<Record<DivisionId, string>> = { "per-pale": "Per pale", "per-fess": "Per fess", "per-bend": "Per bend", "per-bend-sinister": "Per bend sinister", "per-chevron": "Per chevron", "per-saltire": "Per saltire", quarterly: "Quarterly", gyronny: "Gyronny of eight", paly: "Paly of six", barry: "Barry of eight", bendy: "Bendy", checky: "Checky", lozengy: "Lozengy" };
  const field = c.division === "plain" ? t(c.field) : `${names[c.division]} ${t(c.field)} and ${t(c.field2)}`;
  const color = usesCounterchange(c) ? "counterchanged" : t(c.chargeColor);
  const one = charge ? charge.blazon : "";
  const article = (s: string) => (/^[aeiou]/i.test(s) && !s.startsWith("unicorn") ? "an " : "a ") + s;
  const many = charge ? (c.count === 1 ? article(one) : `${NUMBER[c.count]} ${charge.plural ?? `${one}s`}`) : "";
  const ordinary = c.ordinary.replace("-", " ");
  let body = "";
  if (c.ordinary === "none") body = many && `${many} ${color}`;
  else if (c.ordinary === "chief" || c.ordinary === "bordure") body = [many && `${many} ${color}`, `a ${ordinary} ${t(c.ordinaryColor)}`].filter(Boolean).join(", ");
  else if (!many) body = `a ${ordinary} ${t(c.ordinaryColor)}`;
  else if (c.count === 1) body = `a ${ordinary} ${t(c.ordinaryColor)}, overall ${many} ${color}`;
  else body = c.ordinaryColor === c.chargeColor && !usesCounterchange(c) ? `a ${ordinary} between ${many} ${color}` : `a ${ordinary} ${t(c.ordinaryColor)} between ${many} ${color}`;
  return `${field}${body ? `, ${body}` : ""}.`;
}

// ---------------------------------------------------------------- SVG

const INK = "#17151a";
function round(n: number): number { return Math.round(n * 100) / 100; }
const esc = (s: string) => s.replace(/[&<>"']/g, (ch) => `&#${ch.charCodeAt(0)};`);

export interface RenderOptions {
  /** "color" (default), or "outline": white shapes with black lines for coloring in. */
  mode?: "color" | "outline";
  /** Solid page color behind the arms; transparent when omitted. */
  background?: string;
  /** Pixel width written on the root element; omit it for on-page SVG that scales with CSS. */
  width?: number;
  /** Prefix for clip ids, so several drawings can share one page. */
  idPrefix?: string;
  title?: string;
}

const CANVAS_W = 600;
const TOP_BOX = { w: 230, h: 168 };

export function renderCoat(c: CoatConfig, art: CoatArt, o: RenderOptions = {}): string {
  const id = o.idPrefix ?? "coa";
  const outline = o.mode === "outline";
  const paint = (t: TinctureId) => (outline ? "#ffffff" : TINCTURE[t].hex);
  const shield = SHIELDS.find((s) => s.id === c.shield)!;
  const division = DIVISIONS.find((d) => d.id === c.division)!;
  const ordinary = ORDINARIES.find((d) => d.id === c.ordinary)!;
  const topArt = c.top === "none" ? undefined : art.figures[c.top];
  const shieldY = topArt ? 188 : 24;
  const motto = c.motto.trim();
  const height = shieldY + SHIELD_H + (motto ? 98 : 24);

  const figure = (f: FigureArt, p: Placed, t: TinctureId) => {
    const line = !outline && t === "sable" ? "#a5a2ab" : INK;
    return `<g transform="translate(${round(p.x)} ${round(p.y)}) scale(${round(p.scale * 1000) / 1000})"><path fill="${paint(t)}" stroke="${line}" stroke-width="${round(2.2 / p.scale)}" stroke-linejoin="round" d="${f.sil}"/><path fill="${line}" fill-rule="evenodd" d="${f.ink}"/></g>`;
  };

  let defs = `<clipPath id="${id}-s"><path d="${shield.d}"/></clipPath>`;
  let inner = `<rect width="400" height="480" fill="${paint(c.field)}"/>`;
  if (division.region) inner += `<path d="${division.region}" fill="${paint(c.field2)}"${outline ? ` stroke="${INK}" stroke-width="2.5"` : ""}/>`;
  if (c.ordinary === "bordure") {
    if (outline) inner += `<path d="${shield.d}" fill="none" stroke="${INK}" stroke-width="69"/><path d="${shield.d}" fill="none" stroke="#ffffff" stroke-width="64"/>`;
    else inner += `<path d="${shield.d}" fill="none" stroke="${INK}" stroke-width="69"/><path d="${shield.d}" fill="none" stroke="${paint(c.ordinaryColor)}" stroke-width="64"/>`;
  } else if (ordinary.d) inner += `<path d="${ordinary.d}" fill="${paint(c.ordinaryColor)}" stroke="${INK}" stroke-width="2.5"/>`;

  const chargeArt = c.charge === "none" ? undefined : art.figures[c.charge];
  if (chargeArt) {
    const spots = placeCharges(c, chargeArt);
    const draw = (t: TinctureId) => spots.map((p) => figure(chargeArt, p, t)).join("");
    if (usesCounterchange(c) && !outline) {
      defs += `<clipPath id="${id}-b"><path d="${division.region}"/></clipPath>`;
      inner += draw(c.field2) + `<g clip-path="url(#${id}-b)">${draw(c.field)}</g>`;
    } else inner += draw(c.chargeColor);
  }
  if (c.shine && !outline) {
    defs += `<linearGradient id="${id}-g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff" stop-opacity=".26"/><stop offset=".48" stop-color="#ffffff" stop-opacity="0"/><stop offset="1" stop-color="#000000" stop-opacity=".24"/></linearGradient>`;
    inner += `<rect width="400" height="480" fill="url(#${id}-g)"/>`;
  }

  let body = "";
  if (topArt) {
    const scale = Math.min(TOP_BOX.w / topArt.w, TOP_BOX.h / topArt.h);
    const dip = c.shield === "round" ? 40 : c.shield === "banner" ? 20 : 0;
    body += figure(topArt, { x: (CANVAS_W - topArt.w * scale) / 2, y: shieldY + dip - 6 - topArt.h * scale, scale }, c.topColor);
  }
  body += `<g transform="translate(100 ${shieldY})"><g clip-path="url(#${id}-s)">${inner}</g><path d="${shield.d}" fill="none" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/></g>`;
  if (motto) body += ribbon(id, motto, art, shieldY + SHIELD_H, paint(c.ribbon), outline ? INK : isMetal(c.ribbon) ? INK : "#fbf7ea", outline);

  const size = o.width ? ` width="${o.width}" height="${Math.round((o.width * height) / CANVAS_W)}"` : "";
  const bg = o.background ? `<rect width="${CANVAS_W}" height="${height}" fill="${esc(o.background)}"/>` : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${CANVAS_W} ${height}"${size} role="img" aria-label="${esc(o.title ?? "Coat of arms")}"><defs>${defs}</defs>${bg}${body}</svg>`;
}

/** Curved scroll across the foot of the shield; letters are outlines, so the file looks the same without the font. */
function ribbon(id: string, text: string, art: CoatArt, foot: number, fill: string, ink: string, outline: boolean): string {
  const y = foot - 26;
  const H = 58;
  const mid: [number, number][] = [[72, y + H / 2], [300, y + H / 2 + 72], [528, y + H / 2]];
  const line = `stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"`;
  const tail = (flip: boolean) => `<g${flip ? ` transform="translate(600 0) scale(-1 1)"` : ""}><path fill="${fill}" ${line} d="M112,${y + 26}L26,${y - 4}L44,${y + 28}L22,${y + 52}L112,${y + 82}Z"/>${outline ? "" : `<path fill="#000000" fill-opacity=".22" d="M112,${y + 26}L26,${y - 4}L44,${y + 28}L22,${y + 52}L112,${y + 82}Z"/>`}<path fill="${outline ? "#ffffff" : INK}" ${line} d="M72,${y + H}L112,${y + 82}V${y + 60}Z"/></g>`;
  let out = tail(false) + tail(true);
  out += `<path fill="${fill}" ${line} d="M72,${y}Q300,${y + 72} 528,${y}V${y + H}Q300,${y + H + 72} 72,${y + H}Z"/>`;

  const chars = [...text.toUpperCase()];
  const glyphs = chars.map((ch) => art.glyphs[ch]);
  if (glyphs.some((g, i) => !g && chars[i] !== " ")) {
    // letters we have no outlines for (Cyrillic, CJK…): let the viewer's own fonts draw the line
    const size = Math.min(30, 640 / Math.max(8, chars.length));
    return `${out}<path id="${id}-motto-line" fill="none" d="M84,${y + H / 2 + 12}Q300,${y + H / 2 + 82} 516,${y + H / 2 + 12}"/><text font-family="Georgia, 'Times New Roman', serif" font-weight="700" font-size="${round(size)}" fill="${ink}" text-anchor="middle"><textPath href="#${id}-motto-line" startOffset="50%">${esc(text)}</textPath></text>`;
  }
  const SPACE = 330;
  const TRACK = 60;
  const total = glyphs.reduce((sum, g) => sum + (g ? g[0] : SPACE) + TRACK, -TRACK);
  const samples = Array.from({ length: 121 }, (_, i) => bezier(mid, i / 120));
  const lengths = [0];
  for (let i = 1; i < samples.length; i++) lengths.push(lengths[i - 1] + Math.hypot(samples[i][0] - samples[i - 1][0], samples[i][1] - samples[i - 1][1]));
  const arc = lengths[lengths.length - 1];
  const scale = Math.min(0.036, (arc - 44) / total);
  let at = (arc - total * scale) / 2;
  chars.forEach((_, i) => {
    const g = glyphs[i];
    const adv = (g ? g[0] : SPACE) * scale;
    if (g) {
      const s = at + adv / 2;
      let k = lengths.findIndex((l) => l >= s);
      if (k < 1) k = 1;
      const f = (s - lengths[k - 1]) / (lengths[k] - lengths[k - 1] || 1);
      const [a, b] = [samples[k - 1], samples[k]];
      const angle = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
      out += `<path fill="${ink}" stroke="${ink}" stroke-width="22" transform="translate(${round(a[0] + (b[0] - a[0]) * f)} ${round(a[1] + (b[1] - a[1]) * f)}) rotate(${round(angle)}) scale(${round(scale * 10000) / 10000}) translate(${-round(g[0] / 2)} 350)" d="${g[1]}"/>`;
    }
    at += adv + TRACK * scale;
  });
  return out;
}
