import type { GeneratorResult } from "@/components/generators/GeneratorUI";

export function mergeLockedResults(locked: GeneratorResult[], fresh: GeneratorResult[], count: number) {
  const keys = new Set(locked.map(({ key }) => key));
  const titles = new Set(locked.map(({ title }) => title));
  return [...locked, ...fresh.filter(({ key, title }) => !keys.has(key) && !titles.has(title)).slice(0, Math.max(0, count - locked.length))];
}
