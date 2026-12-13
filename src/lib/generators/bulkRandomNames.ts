import { NATIONALITIES, feminineSurname, type FakeGender } from "./fakeNames";
import { LAST_NAMES, type LastName } from "./lastNames";
import { createRng, newSeed } from "@/lib/randomGenerators";

export type BulkGenderFilter = "all" | FakeGender;

export interface BulkNameRow {
  fullName: string;
  firstName: string;
  lastName: string;
  gender: FakeGender;
  origin: string;
}

export interface BulkNameOptions {
  count?: number;
  gender?: BulkGenderFilter;
  originIds?: string[];
  seed?: number;
}

export interface BulkNameResult {
  rows: BulkNameRow[];
  totalPool: number;
  requested: number;
  seed: number;
}

export const BULK_EXPORT_DEFAULT_COUNT = 10_000;
export const BULK_EXPORT_PRESET_COUNTS = [1_000, 5_000, 10_000] as const;

const surnamesByOrigin = new Map<string, LastName[]>();
for (const l of LAST_NAMES) {
  const bucket = surnamesByOrigin.get(l.origin);
  if (bucket) bucket.push(l);
  else surnamesByOrigin.set(l.origin, [l]);
}

function buildUniquePool(genderFilter: BulkGenderFilter, originIds?: string[]): BulkNameRow[] {
  const nats =
    originIds && originIds.length > 0
      ? NATIONALITIES.filter((n) => originIds.includes(n.id))
      : NATIONALITIES;
  const genders: readonly FakeGender[] =
    genderFilter === "all" ? (["female", "male"] as const) : ([genderFilter] as const);

  const seen = new Set<string>();
  const pool: BulkNameRow[] = [];

  for (const nat of nats) {
    const surnames: LastName[] = [];
    for (const o of nat.origins) {
      const list = surnamesByOrigin.get(o);
      if (list) {
        for (let i = 0; i < list.length; i++) surnames.push(list[i]);
      }
    }

    for (const gender of genders) {
      const givens = nat[gender];
      for (let g = 0; g < givens.length; g++) {
        const given = givens[g];
        for (let s = 0; s < surnames.length; s++) {
          const rawLast = surnames[s].name;
          const family = gender === "female" ? feminineSurname(rawLast, nat.feminine) : rawLast;
          const fullName = nat.familyFirst ? `${family} ${given}` : `${given} ${family}`;
          if (seen.has(fullName)) continue;
          seen.add(fullName);
          pool.push({
            fullName,
            firstName: given,
            lastName: family,
            gender,
            origin: nat.label,
          });
        }
      }
    }
  }

  return pool;
}

const poolCache = new Map<string, BulkNameRow[]>();

function getCachedUniquePool(genderFilter: BulkGenderFilter, originIds?: string[]): BulkNameRow[] {
  const key = `${genderFilter}|${originIds && originIds.length > 0 ? [...originIds].sort().join(",") : "*"}`;
  let cached = poolCache.get(key);
  if (!cached) {
    cached = buildUniquePool(genderFilter, originIds);
    poolCache.set(key, cached);
  }
  return cached;
}

export function getBulkNamePoolSize(genderFilter: BulkGenderFilter = "all", originIds?: string[]): number {
  return getCachedUniquePool(genderFilter, originIds).length;
}

/**
 * Generates up to `count` guaranteed-unique culturally coherent full names in O(N)
 * using partial Fisher-Yates over the deduplicated pool. Runs in <10ms in browser.
 */
export function generateBulkRandomNames(options: BulkNameOptions = {}): BulkNameResult {
  const requested = Math.max(1, Math.floor(options.count ?? BULK_EXPORT_DEFAULT_COUNT));
  const gender: BulkGenderFilter = options.gender ?? "all";
  const seed = options.seed ?? newSeed();
  const basePool = getCachedUniquePool(gender, options.originIds);
  const totalPool = basePool.length;
  const take = Math.min(requested, totalPool);

  if (take === 0) {
    return { rows: [], totalPool: 0, requested, seed };
  }

  const copy = basePool.slice();
  const rng = createRng(seed);
  for (let i = 0; i < take; i++) {
    const j = i + Math.floor(rng() * (totalPool - i));
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }

  return {
    rows: copy.slice(0, take),
    totalPool,
    requested,
    seed,
  };
}

function escapeCsvField(value: string): string {
  if (value.includes(",") || value.includes('"') || value.includes("\n") || value.includes("\r")) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

export function formatBulkNamesCsv(rows: BulkNameRow[]): string {
  const lines = new Array<string>(rows.length + 1);
  lines[0] = "full_name,first_name,last_name,gender,origin";
  for (let i = 0; i < rows.length; i++) {
    const r = rows[i];
    lines[i + 1] = `${escapeCsvField(r.fullName)},${escapeCsvField(r.firstName)},${escapeCsvField(r.lastName)},${r.gender},${escapeCsvField(r.origin)}`;
  }
  return lines.join("\n") + "\n";
}

export function formatBulkNamesTxt(rows: BulkNameRow[]): string {
  const lines = new Array<string>(rows.length);
  for (let i = 0; i < rows.length; i++) {
    lines[i] = rows[i].fullName;
  }
  return lines.join("\n") + "\n";
}
