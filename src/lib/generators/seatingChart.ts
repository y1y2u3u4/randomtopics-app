// Pure logic for /seating-chart-generator (Classroom Grid, Wedding Round Tables, Banquet Long Tables).
// Zero external dependencies, 100% browser-side, deterministic when given a custom rng.

export type SeatingLayout = "classroom" | "round" | "banquet";

export interface KeepApartRule {
  a: string;
  b: string;
}

export interface SeatingOptions {
  layout: SeatingLayout;
  /** Classroom grid rows (2..10). */
  rows: number;
  /** Classroom grid columns (2..10). */
  cols: number;
  /** Round table seats per table (6, 8, or 10) or Banquet seats per table (8, 12, or 16). */
  seatsPerTable: number;
}

export interface SeatingPreset {
  id: string;
  label: string;
  shortLabel: string;
  emoji: string;
  description: string;
  layout: SeatingLayout;
  rows: number;
  cols: number;
  seatsPerTable: number;
  names: string[];
  keepApartText: string;
}

export interface KeepApartConflict {
  rule: KeepApartRule;
  seatA: number;
  seatB: number;
  reason: string;
}

export interface SeatingAssignmentResult {
  seats: (string | null)[];
  unseated: string[];
  conflicts: KeepApartConflict[];
  tableCount: number;
  effectiveRows: number;
  effectiveCols: number;
  seatsPerTable: number;
}

export interface SeatingLayoutGuideRow {
  layout: string;
  capacityRange: string;
  bestFor: string;
  ruleBehavior: string;
  printTip: string;
}

export const SEATING_PRESETS: SeatingPreset[] = [
  {
    id: "classroom-24",
    label: "Classroom (24 Students)",
    shortLabel: "Classroom 24",
    emoji: "🏫",
    description: "4 rows × 6 columns facing the Front Board",
    layout: "classroom",
    rows: 4,
    cols: 6,
    seatsPerTable: 8,
    names: [
      "Alex Rivera",
      "Jordan Brooks",
      "Maya Patel",
      "Liam Chen",
      "Sofia Morales",
      "Ethan Nguyen",
      "Chloe Bennett",
      "Noah Kim",
      "Ava Foster",
      "Lucas Ward",
      "Zoe Ramirez",
      "Owen Mitchell",
      "Hannah Park",
      "Caleb Torres",
      "Grace Sullivan",
      "Daniel Hayes",
      "Nora Jenkins",
      "Mason Kelly",
      "Lily Cooper",
      "Isaac Reed",
      "Ruby Price",
      "Julian Ross",
      "Ella Murphy",
      "Henry Adams",
    ],
    keepApartText: "Alex Rivera, Jordan Brooks\nLiam Chen, Noah Kim",
  },
  {
    id: "wedding-32",
    label: "Wedding Reception (32 Guests)",
    shortLabel: "Wedding 32",
    emoji: "💍",
    description: "4 round tables of 8 guests with table separation rules",
    layout: "round",
    rows: 4,
    cols: 8,
    seatsPerTable: 8,
    names: [
      "Clara Vance",
      "Arthur Vance",
      "Elena Morales",
      "Mateo Morales",
      "Uncle Robert",
      "Aunt Diane",
      "Cousin Rachel",
      "Marcus Grant",
      "Priya Nair",
      "Devon Sharma",
      "Tessa Sterling",
      "Gavin Cole",
      "Naomi Brooks",
      "Victor Alvarez",
      "Claire Donovan",
      "Samuel Park",
      "Audrey Lin",
      "Benjamin Foster",
      "Fiona Gallagher",
      "Owen Gallagher",
      "Lydia Harper",
      "Julian Mercer",
      "Camila Ortiz",
      "Derek Chen",
      "Hazel Bennett",
      "Miles Carter",
      "Beatrice Walsh",
      "Simon Hughes",
      "Isabelle Reid",
      "Trevor Quinn",
      "Evelyn Shaw",
      "Nathaniel Ross",
    ],
    keepApartText: "Uncle Robert, Aunt Diane\nMarcus Grant, Gavin Cole",
  },
  {
    id: "dinner-12",
    label: "Dinner Party (12 Guests)",
    shortLabel: "Dinner 12",
    emoji: "🍽️",
    description: "Double-sided long banquet table (6 seats per side)",
    layout: "banquet",
    rows: 2,
    cols: 6,
    seatsPerTable: 12,
    names: [
      "Maya Lin",
      "Noah Carter",
      "Sienna Hayes",
      "Leo Brooks",
      "Amara Okafor",
      "Julian Vega",
      "Claire Park",
      "Theo Bennett",
      "Elena Rossi",
      "Samir Patel",
      "Freya Lindholm",
      "Caleb Grant",
    ],
    keepApartText: "Maya Lin, Noah Carter\nLeo Brooks, Theo Bennett",
  },
];

export const SEATING_LAYOUT_TABLE: SeatingLayoutGuideRow[] = [
  {
    layout: "Classroom Grid",
    capacityRange: "4 – 100 desks (2×2 to 10×10)",
    bestFor: "Teachers, exam halls, workshops, training rooms",
    ruleBehavior: "Prevents pairs from sitting left/right or front/back (and minimizes diagonals)",
    printTip: "Front Board banner stays pinned at the top of the printed sheet",
  },
  {
    layout: "Wedding Round Tables",
    capacityRange: "6, 8, or 10 guests per round table",
    bestFor: "Wedding receptions, galas, fundraisers, milestone birthdays",
    ruleBehavior: "Assigns keep-apart guests to completely separate tables",
    printTip: "Exports clean table cards & CSV for venue caterers and place cards",
  },
  {
    layout: "Banquet Long Tables",
    capacityRange: "8, 12, or 16 guests per double-sided table",
    bestFor: "Dinner parties, rehearsal dinners, holiday feasts, boardroom lunches",
    ruleBehavior: "Separates pairs across tables, or away from side-by-side & facing seats",
    printTip: "Labels Side A & Side B seats cleanly for place-setting setup",
  },
];

export const ROUND_TABLE_SIZES = [6, 8, 10] as const;
export const BANQUET_TABLE_SIZES = [8, 12, 16] as const;

export function clampGridDimension(value: number, min = 2, max = 10): number {
  if (!Number.isFinite(value)) return min;
  return Math.max(min, Math.min(max, Math.round(value)));
}

export function normalizeName(name: string): string {
  return name.trim().replace(/\s+/g, " ").toLowerCase();
}

/**
 * Parse a multi-line guest roster.
 * - Multi-line input splits by newline so "Last, First" stays intact.
 * - Single-line comma-separated input splits by comma for convenience.
 */
export function parseGuestNames(raw: string): string[] {
  const trimmed = raw.trim();
  if (!trimmed) return [];
  const lines = trimmed.split(/\r?\n/);
  const parts =
    lines.length === 1 && trimmed.includes(",")
      ? trimmed.split(",")
      : lines;

  const seen = new Map<string, number>();
  const out: string[] = [];
  for (const part of parts) {
    const clean = part.trim().replace(/\s+/g, " ");
    if (!clean) continue;
    const key = clean.toLowerCase();
    const count = seen.get(key) ?? 0;
    seen.set(key, count + 1);
    // Keep duplicate names distinct with a subtle suffix only if exact duplicates exist
    out.push(count === 0 ? clean : `${clean} (${count + 1})`);
  }
  return out;
}

/**
 * Parse Keep-Apart rules, one pair per line.
 * Supports: "Alex, Jordan", "Alex + Jordan", "Alex | Jordan", "Alex / Jordan", "Alex & Jordan".
 */
export function parseKeepApartRules(raw: string): KeepApartRule[] {
  const rules: KeepApartRule[] = [];
  const seen = new Set<string>();
  for (const line of raw.split(/\r?\n/)) {
    const cleaned = line.trim();
    if (!cleaned) continue;
    const pieces = cleaned
      .split(/\s*(?:,|\+|\||\/|&|\bvs\.?\b)\s*/i)
      .map((s) => s.trim().replace(/\s+/g, " "))
      .filter(Boolean);
    if (pieces.length < 2) continue;
    // Support chaining 3+ names on one line ("A, B, C" -> A-B, A-C, B-C)
    for (let i = 0; i < pieces.length; i++) {
      for (let j = i + 1; j < pieces.length; j++) {
        const na = normalizeName(pieces[i]);
        const nb = normalizeName(pieces[j]);
        if (!na || !nb || na === nb) continue;
        const key = na < nb ? `${na}::${nb}` : `${nb}::${na}`;
        if (seen.has(key)) continue;
        seen.add(key);
        rules.push({ a: pieces[i], b: pieces[j] });
      }
    }
  }
  return rules;
}

function resolveSeatDimensions(
  guestCount: number,
  options: SeatingOptions,
): { totalSlots: number; tableCount: number; effectiveRows: number; effectiveCols: number; seatsPerTable: number } {
  if (options.layout === "classroom") {
    const effectiveRows = clampGridDimension(options.rows, 2, 10);
    const effectiveCols = clampGridDimension(options.cols, 2, 10);
    return {
      totalSlots: effectiveRows * effectiveCols,
      tableCount: 1,
      effectiveRows,
      effectiveCols,
      seatsPerTable: effectiveRows * effectiveCols,
    };
  }
  if (options.layout === "round") {
    const spt = (ROUND_TABLE_SIZES as readonly number[]).includes(options.seatsPerTable)
      ? options.seatsPerTable
      : 8;
    const tableCount = Math.max(1, Math.ceil(Math.max(1, guestCount) / spt));
    return {
      totalSlots: tableCount * spt,
      tableCount,
      effectiveRows: 1,
      effectiveCols: spt,
      seatsPerTable: spt,
    };
  }
  // banquet
  const spt = (BANQUET_TABLE_SIZES as readonly number[]).includes(options.seatsPerTable)
    ? options.seatsPerTable
    : 12;
  const tableCount = Math.max(1, Math.ceil(Math.max(1, guestCount) / spt));
  return {
    totalSlots: tableCount * spt,
    tableCount,
    effectiveRows: 2,
    effectiveCols: spt / 2,
    seatsPerTable: spt,
  };
}

/**
 * Evaluate conflict weight and human-readable reason between two seat indices.
 * Hard conflict returns weight >= 10 (reported to user as violation).
 * Soft conflict (classroom diagonal) returns weight 1 (avoided during shuffle when possible, not flagged as hard violation).
 */
function seatPairPenalty(
  seatA: number,
  seatB: number,
  layout: SeatingLayout,
  dims: { effectiveRows: number; effectiveCols: number; seatsPerTable: number; tableCount: number },
): { hard: boolean; weight: number; reason: string } {
  if (seatA === seatB) return { hard: false, weight: 0, reason: "" };

  if (layout === "classroom") {
    const rA = Math.floor(seatA / dims.effectiveCols);
    const cA = seatA % dims.effectiveCols;
    const rB = Math.floor(seatB / dims.effectiveCols);
    const cB = seatB % dims.effectiveCols;
    const dr = Math.abs(rA - rB);
    const dc = Math.abs(cA - cB);
    if (dr + dc === 1) {
      return {
        hard: true,
        weight: 10,
        reason: dr === 0 ? `Adjacent desks in Row ${rA + 1}` : `Front/back desks in Column ${cA + 1}`,
      };
    }
    if (dr === 1 && dc === 1) {
      return { hard: false, weight: 1, reason: "Diagonal desks" };
    }
    return { hard: false, weight: 0, reason: "" };
  }

  if (layout === "round") {
    const tA = Math.floor(seatA / dims.seatsPerTable);
    const tB = Math.floor(seatB / dims.seatsPerTable);
    if (tA === tB) {
      return {
        hard: true,
        weight: 10,
        reason: `Both seated at Round Table ${tA + 1}`,
      };
    }
    return { hard: false, weight: 0, reason: "" };
  }

  // Banquet long tables: each table has 2 sides (top row = 0..half-1, bottom row = half..spt-1)
  const spt = dims.seatsPerTable;
  const half = spt / 2;
  const tA = Math.floor(seatA / spt);
  const tB = Math.floor(seatB / spt);
  if (tA !== tB) return { hard: false, weight: 0, reason: "" };

  // Multiple banquet tables: prefer separating across tables as a hard rule
  if (dims.tableCount > 1) {
    return {
      hard: true,
      weight: 10,
      reason: `Both seated at Banquet Table ${tA + 1}`,
    };
  }

  // Single banquet table: prevent side-by-side or directly facing seats
  const localA = seatA % spt;
  const localB = seatB % spt;
  const sideA = localA < half ? 0 : 1;
  const sideB = localB < half ? 0 : 1;
  const posA = localA % half;
  const posB = localB % half;
  const dPos = Math.abs(posA - posB);
  if (sideA === sideB && dPos === 1) {
    return {
      hard: true,
      weight: 10,
      reason: `Sitting side-by-side on Side ${sideA === 0 ? "A" : "B"}`,
    };
  }
  if (sideA !== sideB && dPos === 0) {
    return {
      hard: true,
      weight: 10,
      reason: `Sitting directly across from each other at Seat ${posA + 1}`,
    };
  }
  if (sideA !== sideB && dPos === 1) {
    return { hard: false, weight: 2, reason: "Diagonally across banquet table" };
  }
  return { hard: false, weight: 0, reason: "" };
}

/**
 * Find a guest's seat index matching a rule token.
 * Matches exact normalized name first; falls back to unique first-name match if unambiguous.
 */
function findSeatForRuleName(
  seats: (string | null)[],
  ruleName: string,
): number {
  const target = normalizeName(ruleName);
  if (!target) return -1;

  for (let i = 0; i < seats.length; i++) {
    const s = seats[i];
    if (s && normalizeName(s) === target) return i;
  }

  // Fallback: match by first name if exact full name wasn't typed (e.g. "Alex" -> "Alex Rivera")
  const firstMatches: number[] = [];
  for (let i = 0; i < seats.length; i++) {
    const s = seats[i];
    if (!s) continue;
    const first = normalizeName(s).split(" ")[0];
    if (first === target) firstMatches.push(i);
  }
  return firstMatches.length === 1 ? firstMatches[0] : -1;
}

export function findKeepApartConflicts(
  seats: (string | null)[],
  options: SeatingOptions,
  rules: KeepApartRule[],
): KeepApartConflict[] {
  const occupiedCount = seats.filter(Boolean).length;
  const dims = resolveSeatDimensions(Math.max(occupiedCount, seats.length), options);
  // Respect actual seat array table count for round/banquet
  const tableCount =
    options.layout === "classroom"
      ? 1
      : Math.max(1, Math.ceil(seats.length / dims.seatsPerTable));
  const evalDims = { ...dims, tableCount };

  const conflicts: KeepApartConflict[] = [];
  for (const rule of rules) {
    const seatA = findSeatForRuleName(seats, rule.a);
    const seatB = findSeatForRuleName(seats, rule.b);
    if (seatA < 0 || seatB < 0) continue;
    const check = seatPairPenalty(seatA, seatB, options.layout, evalDims);
    if (check.hard) {
      conflicts.push({
        rule,
        seatA,
        seatB,
        reason: check.reason,
      });
    }
  }
  return conflicts;
}

function scoreAssignment(
  seats: (string | null)[],
  layout: SeatingLayout,
  dims: { effectiveRows: number; effectiveCols: number; seatsPerTable: number; tableCount: number },
  rules: KeepApartRule[],
): number {
  let score = 0;
  for (const rule of rules) {
    const seatA = findSeatForRuleName(seats, rule.a);
    const seatB = findSeatForRuleName(seats, rule.b);
    if (seatA < 0 || seatB < 0) continue;
    score += seatPairPenalty(seatA, seatB, layout, dims).weight;
  }
  return score;
}

function shuffleArray<T>(items: T[], rng: () => number): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Place guests evenly into slot array so round/banquet tables stay balanced
 * (e.g., 30 guests across 4 tables of 8 become 8, 8, 7, 7 rather than 8, 8, 8, 6).
 */
function buildBalancedSlots(
  shuffledGuests: string[],
  layout: SeatingLayout,
  dims: { totalSlots: number; tableCount: number; seatsPerTable: number },
): (string | null)[] {
  const slots: (string | null)[] = Array(dims.totalSlots).fill(null);

  if (layout === "classroom") {
    for (let i = 0; i < Math.min(shuffledGuests.length, dims.totalSlots); i++) {
      slots[i] = shuffledGuests[i];
    }
    return slots;
  }

  // Round-robin fill across tables so every table gets balanced headcount
  const perTableBuckets: string[][] = Array.from({ length: dims.tableCount }, () => []);
  for (let i = 0; i < shuffledGuests.length; i++) {
    perTableBuckets[i % dims.tableCount].push(shuffledGuests[i]);
  }
  for (let t = 0; t < dims.tableCount; t++) {
    const bucket = perTableBuckets[t];
    for (let s = 0; s < bucket.length; s++) {
      slots[t * dims.seatsPerTable + s] = bucket[s];
    }
  }
  return slots;
}

/**
 * Generate a shuffled seating chart that satisfies Keep-Apart rules whenever feasible.
 */
export function generateSeatingAssignment(
  names: string[],
  options: SeatingOptions,
  rules: KeepApartRule[],
  rng: () => number = Math.random,
): SeatingAssignmentResult {
  const dims = resolveSeatDimensions(names.length, options);
  const seatedGuests = names.slice(0, dims.totalSlots);
  const unseated = names.slice(dims.totalSlots);

  const attempts = rules.length > 0 ? 180 : 1;
  let bestSeats = buildBalancedSlots(shuffleArray(seatedGuests, rng), options.layout, dims);
  let bestScore = scoreAssignment(bestSeats, options.layout, dims, rules);

  for (let attempt = 1; attempt < attempts && bestScore > 0; attempt++) {
    const candidate = buildBalancedSlots(shuffleArray(seatedGuests, rng), options.layout, dims);
    const s = scoreAssignment(candidate, options.layout, dims, rules);
    if (s < bestScore) {
      bestSeats = candidate;
      bestScore = s;
    }
  }

  // Greedy local swap repair if any conflict remains
  if (bestScore > 0 && bestSeats.length > 1) {
    for (let pass = 0; pass < 4 && bestScore > 0; pass++) {
      let improved = false;
      for (let i = 0; i < bestSeats.length && bestScore > 0; i++) {
        if (!bestSeats[i]) continue;
        for (let j = i + 1; j < bestSeats.length && bestScore > 0; j++) {
          const swapped = swapSeats(bestSeats, i, j);
          const s = scoreAssignment(swapped, options.layout, dims, rules);
          if (s < bestScore) {
            bestSeats = swapped;
            bestScore = s;
            improved = true;
          }
        }
      }
      if (!improved) break;
    }
  }

  const conflicts = findKeepApartConflicts(bestSeats, options, rules);

  return {
    seats: bestSeats,
    unseated,
    conflicts,
    tableCount: dims.tableCount,
    effectiveRows: dims.effectiveRows,
    effectiveCols: dims.effectiveCols,
    seatsPerTable: dims.seatsPerTable,
  };
}

export function swapSeats(
  seats: (string | null)[],
  indexA: number,
  indexB: number,
): (string | null)[] {
  if (
    indexA === indexB ||
    indexA < 0 ||
    indexB < 0 ||
    indexA >= seats.length ||
    indexB >= seats.length
  ) {
    return [...seats];
  }
  const next = [...seats];
  const tmp = next[indexA];
  next[indexA] = next[indexB];
  next[indexB] = tmp;
  return next;
}

export function getSeatMetadata(
  index: number,
  options: SeatingOptions,
): { seatNumber: number; zone: string; subLabel: string; position: string } {
  const seatNumber = index + 1;
  if (options.layout === "classroom") {
    const cols = clampGridDimension(options.cols, 2, 10);
    const row = Math.floor(index / cols) + 1;
    const col = (index % cols) + 1;
    return {
      seatNumber,
      zone: `Row ${row}`,
      subLabel: `Column ${col}`,
      position: `R${row}·C${col}`,
    };
  }
  if (options.layout === "round") {
    const spt = (ROUND_TABLE_SIZES as readonly number[]).includes(options.seatsPerTable)
      ? options.seatsPerTable
      : 8;
    const table = Math.floor(index / spt) + 1;
    const seat = (index % spt) + 1;
    return {
      seatNumber,
      zone: `Table ${table}`,
      subLabel: `Seat ${seat}`,
      position: `T${table}·S${seat}`,
    };
  }
  const spt = (BANQUET_TABLE_SIZES as readonly number[]).includes(options.seatsPerTable)
    ? options.seatsPerTable
    : 12;
  const half = spt / 2;
  const table = Math.floor(index / spt) + 1;
  const local = index % spt;
  const side = local < half ? "Side A" : "Side B";
  const pos = (local % half) + 1;
  return {
    seatNumber,
    zone: `Banquet Table ${table}`,
    subLabel: `${side} · Seat ${pos}`,
    position: `T${table}·${local < half ? "A" : "B"}${pos}`,
  };
}

function escapeCsvCell(value: string): string {
  if (/[",\r\n]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

/**
 * RFC 4180 compliant CSV export of the current seating arrangement.
 */
export function seatingToCsv(
  seats: (string | null)[],
  options: SeatingOptions,
): string {
  const headers = ["Seat #", "Layout", "Zone / Table", "Row / Side", "Position", "Guest Name"];
  const layoutName =
    options.layout === "classroom"
      ? "Classroom Grid"
      : options.layout === "round"
        ? "Wedding Round Tables"
        : "Banquet Long Tables";

  const rows = [headers.map(escapeCsvCell).join(",")];
  for (let i = 0; i < seats.length; i++) {
    const meta = getSeatMetadata(i, options);
    const guest = seats[i] ?? "(Empty Seat)";
    rows.push(
      [
        String(meta.seatNumber),
        layoutName,
        meta.zone,
        meta.subLabel,
        meta.position,
        guest,
      ]
        .map(escapeCsvCell)
        .join(","),
    );
  }
  return rows.join("\r\n");
}
