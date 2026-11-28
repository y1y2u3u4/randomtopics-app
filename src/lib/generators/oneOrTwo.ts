import { secureInt } from "./secure";

export type Pick = 1 | 2;
export type BestOf = 1 | 3 | 5;

export const pickOneOrTwo = (int: (n: number) => number = secureInt): Pick => (int(2) === 0 ? 1 : 2);

/** Series score; `winner` is set once a side reaches the majority of `bestOf`. */
export function scoreSeries(picks: Pick[], bestOf: BestOf): { one: number; two: number; winner: Pick | null } {
  const one = picks.filter((p) => p === 1).length;
  const two = picks.length - one;
  const need = Math.ceil(bestOf / 2);
  return { one, two, winner: one >= need ? 1 : two >= need ? 2 : null };
}
