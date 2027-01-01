// Shared engine for the lore name pages: /wow-, /medieval-, /tiefling- and
// /greek-name-generator. Each page owns its word lists and its draw function;
// this file guarantees that a batch has no repeated names.
export type Rng = () => number;
export type Gender = "Female" | "Male";
export type Filters = Record<string, string>;

export interface LoreName {
  name: string;
  /** Second line in large type, such as the name in Greek letters. */
  script?: string;
  tag: string;
  note: string;
  /** The reusable part of the note; a batch repeats one only when the pool runs out. */
  hook?: string;
  /** Picks the colour of the initial beside the name. */
  tone: number;
}

export interface FilterDef {
  id: string;
  label: string;
  options: { value: string; label: string; group?: string }[];
}

export const BATCH_SIZE = 10;
export const ANY = "Any";
export const GENDER_FILTER: FilterDef = {
  id: "gender", label: "Gender",
  options: [ANY, "Female", "Male"].map(value => ({ value, label: value })),
};

export function pick<T>(items: readonly T[], random: Rng): T {
  return items[Math.floor(random() * items.length)];
}

export function pickGender(filters: Filters, random: Rng): Gender {
  if (filters.gender === "Female" || filters.gender === "Male") return filters.gender;
  return random() < 0.5 ? "Female" : "Male";
}

export function defaultFilters(defs: FilterDef[]): Filters {
  return Object.fromEntries(defs.map(d => [d.id, d.options[0].value]));
}

export function seededRandom(seed: number): Rng {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

/** Draws ten names whose first words all differ. */
export function drawBatch(draw: (filters: Filters, random: Rng, index: number) => LoreName, filters: Filters, random: Rng = Math.random): LoreName[] {
  const batch: LoreName[] = [];
  const firsts = new Set<string>();
  const hooks = new Set<string>();
  for (let tries = 0; batch.length < BATCH_SIZE; tries++) {
    if (tries > 5000) throw new Error(`Name pool too small for ${JSON.stringify(filters)}`);
    const next = draw(filters, random, batch.length);
    const first = next.name.split(" ")[0];
    if (firsts.has(first) || (next.hook && hooks.has(next.hook) && tries < 500)) continue;
    firsts.add(first);
    if (next.hook) hooks.add(next.hook);
    batch.push(next);
  }
  return batch;
}
