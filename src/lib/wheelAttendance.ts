export interface ClassRosterEntry {
  index: number;
  name: string;
}

export interface ClassAttendanceState {
  /** Roster indices temporarily marked absent/skipped for this class. */
  absent: number[];
  /** Roster indices removed after being picked during this class (when removeWinner is on). */
  picked: number[];
}

export const EMPTY_ATTENDANCE: ClassAttendanceState = { absent: [], picked: [] };

export function normalizeAttendance(
  state: ClassAttendanceState,
  rosterLength: number
): ClassAttendanceState {
  const valid = (arr: number[]) =>
    [...new Set(arr)]
      .filter((i) => Number.isInteger(i) && i >= 0 && i < rosterLength)
      .sort((a, b) => a - b);
  const absent = valid(state.absent);
  const absentSet = new Set(absent);
  const picked = valid(state.picked).filter((i) => !absentSet.has(i));
  return { absent, picked };
}

export function toggleAbsentStudent(
  state: ClassAttendanceState,
  index: number,
  rosterLength: number
): ClassAttendanceState {
  if (!Number.isInteger(index) || index < 0 || index >= rosterLength) {
    return normalizeAttendance(state, rosterLength);
  }
  const norm = normalizeAttendance(state, rosterLength);
  const isAbsent = norm.absent.includes(index);
  const absent = isAbsent
    ? norm.absent.filter((i) => i !== index)
    : [...norm.absent, index].sort((a, b) => a - b);
  const picked = isAbsent ? norm.picked : norm.picked.filter((i) => i !== index);
  return { absent, picked };
}

export function markPickedStudent(
  state: ClassAttendanceState,
  index: number,
  rosterLength: number
): ClassAttendanceState {
  if (!Number.isInteger(index) || index < 0 || index >= rosterLength) {
    return normalizeAttendance(state, rosterLength);
  }
  const norm = normalizeAttendance(state, rosterLength);
  if (norm.absent.includes(index) || norm.picked.includes(index)) return norm;
  return {
    absent: norm.absent,
    picked: [...norm.picked, index].sort((a, b) => a - b),
  };
}

export function restoreFullClass(): ClassAttendanceState {
  return { absent: [], picked: [] };
}

export function getActiveClassEntries(
  roster: string[],
  state: ClassAttendanceState
): ClassRosterEntry[] {
  const norm = normalizeAttendance(state, roster.length);
  const excluded = new Set([...norm.absent, ...norm.picked]);
  const active: ClassRosterEntry[] = [];
  for (let i = 0; i < roster.length; i++) {
    if (!excluded.has(i)) active.push({ index: i, name: roster[i] });
  }
  return active;
}

export function getAttendanceSummary(roster: string[], state: ClassAttendanceState) {
  const norm = normalizeAttendance(state, roster.length);
  const active = getActiveClassEntries(roster, norm);
  const allAbsent = roster.length > 0 && norm.absent.length === roster.length;
  const allPresentPicked = roster.length > 0 && !allAbsent && active.length === 0;
  const hasSessionChanges = norm.absent.length > 0 || norm.picked.length > 0;
  return {
    total: roster.length,
    absent: norm.absent,
    picked: norm.picked,
    absentCount: norm.absent.length,
    pickedCount: norm.picked.length,
    activeCount: active.length,
    active,
    allAbsent,
    allPresentPicked,
    hasSessionChanges,
  };
}
