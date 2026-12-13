// Pure browser-side Running Pace & Race Split Calculator engine (zero deps, zero AI).
// Supports 3-way solving: Calculate Pace, Calculate Finish Time, or Calculate Distance,
// plus per-mile & per-kilometer cumulative split tables and equivalent race finish times.

export const KM_PER_MILE = 1.609344;

export type PaceSolveMode = "pace" | "time" | "distance";
export type DistanceUnit = "mi" | "km";

export type RacePresetId =
  | "5k"
  | "10k"
  | "half-marathon"
  | "marathon"
  | "1-mile"
  | "custom";

export interface RacePreset {
  id: RacePresetId;
  label: string;
  shortLabel: string;
  chipLabel: string;
  distanceKm: number;
  distanceMi: number;
  defaultUnit: DistanceUnit;
}

export const RACE_PRESETS: RacePreset[] = [
  {
    id: "5k",
    label: "5K",
    shortLabel: "5K",
    chipLabel: "5K (3.11 mi)",
    distanceKm: 5,
    distanceMi: 5 / KM_PER_MILE,
    defaultUnit: "km",
  },
  {
    id: "10k",
    label: "10K",
    shortLabel: "10K",
    chipLabel: "10K (6.21 mi)",
    distanceKm: 10,
    distanceMi: 10 / KM_PER_MILE,
    defaultUnit: "km",
  },
  {
    id: "half-marathon",
    label: "Half Marathon",
    shortLabel: "Half",
    chipLabel: "Half Marathon (13.11 mi)",
    distanceKm: 21.0975,
    distanceMi: 21.0975 / KM_PER_MILE,
    defaultUnit: "mi",
  },
  {
    id: "marathon",
    label: "Marathon",
    shortLabel: "Marathon",
    chipLabel: "Marathon (26.22 mi)",
    distanceKm: 42.195,
    distanceMi: 42.195 / KM_PER_MILE,
    defaultUnit: "mi",
  },
  {
    id: "1-mile",
    label: "1 Mile",
    shortLabel: "1 Mi",
    chipLabel: "1 Mile",
    distanceKm: KM_PER_MILE,
    distanceMi: 1,
    defaultUnit: "mi",
  },
  {
    id: "custom",
    label: "Custom",
    shortLabel: "Custom",
    chipLabel: "Custom",
    distanceKm: 8.04672,
    distanceMi: 5,
    defaultUnit: "mi",
  },
];

export interface SplitRow {
  index: number;
  markerLabel: string;
  distanceValue: number;
  segmentSeconds: number;
  cumulativeSeconds: number;
  segmentFormatted: string;
  cumulativeFormatted: string;
  isFinish: boolean;
  checkpointNote?: string;
}

export interface EquivalentRaceProjection {
  id: string;
  label: string;
  distanceLabel: string;
  finishSeconds: number;
  finishFormatted: string;
}

export interface PaceCalcInput {
  mode: PaceSolveMode;
  /** Distance value (used in "pace" and "time" modes). */
  distance: number;
  distanceUnit: DistanceUnit;
  /** Finish time components (used in "pace" and "distance" modes). */
  timeHours: number;
  timeMinutes: number;
  timeSeconds: number;
  /** Pace components (used in "time" and "distance" modes). */
  paceMinutes: number;
  paceSeconds: number;
  paceUnit: DistanceUnit;
}

export interface PaceCalcResult {
  valid: boolean;
  error?: string;
  mode: PaceSolveMode;
  distanceKm: number;
  distanceMi: number;
  distanceMeters: number;
  totalSeconds: number;
  finishTimeFormatted: string;
  paceSecPerMi: number;
  paceSecPerKm: number;
  pacePerMiFormatted: string;
  pacePerKmFormatted: string;
  speedMph: number;
  speedKmh: number;
  splitsMi: SplitRow[];
  splitsKm: SplitRow[];
  equivalentRaces: EquivalentRaceProjection[];
}

export interface PaceChartRow {
  pacePerMi: string;
  pacePerKm: string;
  speedMph: string;
  speedKmh: string;
  time5k: string;
  time10k: string;
  timeHalf: string;
  timeMarathon: string;
}

function pad2(n: number): string {
  return String(Math.max(0, Math.floor(n))).padStart(2, "0");
}

export function hmsToSeconds(hours: number, minutes: number, seconds: number): number {
  const h = Number.isFinite(hours) ? hours : 0;
  const m = Number.isFinite(minutes) ? minutes : 0;
  const s = Number.isFinite(seconds) ? seconds : 0;
  if (h < 0 || m < 0 || s < 0) return -1;
  return h * 3600 + m * 60 + s;
}

/**
 * Formats an elapsed time in seconds as HH:MM:SS (or MM:SS when < 1 hour if compact=true).
 * Rounds cleanly to the nearest second with full carry-over so :60 never appears.
 */
export function formatDurationSeconds(totalSeconds: number, forceHours = false): string {
  if (!Number.isFinite(totalSeconds) || totalSeconds < 0) return "—";
  const rounded = Math.round(totalSeconds);
  const hours = Math.floor(rounded / 3600);
  const rem = rounded % 3600;
  const minutes = Math.floor(rem / 60);
  const seconds = rem % 60;
  if (hours > 0 || forceHours) {
    return `${hours}:${pad2(minutes)}:${pad2(seconds)}`;
  }
  return `${minutes}:${pad2(seconds)}`;
}

/**
 * Formats a pace in seconds per unit as M:SS (or H:MM:SS if >= 60 minutes per unit).
 */
export function formatPaceSeconds(secondsPerUnit: number): string {
  if (!Number.isFinite(secondsPerUnit) || secondsPerUnit <= 0) return "—";
  const rounded = Math.round(secondsPerUnit);
  const hours = Math.floor(rounded / 3600);
  const rem = rounded % 3600;
  const minutes = Math.floor(rem / 60);
  const seconds = rem % 60;
  if (hours > 0) {
    return `${hours}:${pad2(minutes)}:${pad2(seconds)}`;
  }
  return `${minutes}:${pad2(seconds)}`;
}

function formatDistanceValue(val: number): string {
  if (!Number.isFinite(val)) return "—";
  const rounded = Math.round(val * 100) / 100;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(2).replace(/0$/, "");
}

function getCheckpointNote(unit: DistanceUnit, distanceVal: number, totalDistance: number): string | undefined {
  const half = totalDistance / 2;
  if (totalDistance >= 4 && Math.abs(distanceVal - half) < 0.08) {
    return "Halfway";
  }
  if (unit === "km") {
    if (Math.abs(distanceVal - 5) < 0.02 && totalDistance > 5.2) return "5K";
    if (Math.abs(distanceVal - 10) < 0.02 && totalDistance > 10.2) return "10K";
    if (Math.abs(distanceVal - 21.0975) < 0.12 && totalDistance > 22) return "Half";
    if (Math.abs(distanceVal - 30) < 0.02 && totalDistance > 31) return "30K";
    if (Math.abs(distanceVal - 40) < 0.02 && totalDistance > 41) return "40K";
  } else {
    if (Math.abs(distanceVal - 13.1094) < 0.12 && totalDistance > 14) return "Halfway";
    if (Math.abs(distanceVal - 20) < 0.02 && totalDistance > 21) return "Mile 20";
  }
  return undefined;
}

export function buildRaceSplits(
  totalDistance: number,
  paceSecPerUnit: number,
  unit: DistanceUnit,
): SplitRow[] {
  if (!Number.isFinite(totalDistance) || totalDistance <= 0 || !Number.isFinite(paceSecPerUnit) || paceSecPerUnit <= 0) {
    return [];
  }

  // Keep DOM fast even for ultra-custom distances (e.g. 200 miles).
  // Any standard race up to Marathon (26.22 mi / 42.20 km) or 50K uses step = 1.
  let step = 1;
  if (totalDistance > 200) step = 25;
  else if (totalDistance > 100) step = 10;
  else if (totalDistance > 60) step = 5;

  const prefix = unit === "mi" ? "Mile" : "KM";
  const unitSuffix = unit === "mi" ? "mi" : "km";
  const rows: SplitRow[] = [];

  let prevDist = 0;
  let nextMarker = step;
  const EPS = 0.005;

  while (nextMarker < totalDistance - EPS) {
    const segDist = nextMarker - prevDist;
    const segSec = segDist * paceSecPerUnit;
    const cumSec = nextMarker * paceSecPerUnit;
    rows.push({
      index: rows.length + 1,
      markerLabel: `${prefix} ${nextMarker}`,
      distanceValue: nextMarker,
      segmentSeconds: segSec,
      cumulativeSeconds: cumSec,
      segmentFormatted: formatDurationSeconds(segSec),
      cumulativeFormatted: formatDurationSeconds(cumSec),
      isFinish: false,
      checkpointNote: getCheckpointNote(unit, nextMarker, totalDistance),
    });
    prevDist = nextMarker;
    nextMarker += step;
  }

  // Final finish row (exact totalDistance)
  const finalSegDist = totalDistance - prevDist;
  const finalSegSec = finalSegDist * paceSecPerUnit;
  const finalCumSec = totalDistance * paceSecPerUnit;
  const exactWhole = Math.abs(totalDistance - Math.round(totalDistance)) < EPS;
  const finishLabel = exactWhole
    ? `${prefix} ${Math.round(totalDistance)} (Finish)`
    : `${formatDistanceValue(totalDistance)} ${unitSuffix} (Finish)`;

  rows.push({
    index: rows.length + 1,
    markerLabel: finishLabel,
    distanceValue: totalDistance,
    segmentSeconds: finalSegSec,
    cumulativeSeconds: finalCumSec,
    segmentFormatted: formatDurationSeconds(finalSegSec),
    cumulativeFormatted: formatDurationSeconds(finalCumSec),
    isFinish: true,
    checkpointNote: "Finish",
  });

  return rows;
}

const EQUIVALENT_RACES = [
  { id: "1-mile", label: "1 Mile", distanceLabel: "1.00 mi / 1.61 km", distanceKm: KM_PER_MILE },
  { id: "5k", label: "5K", distanceLabel: "3.11 mi / 5.00 km", distanceKm: 5 },
  { id: "10k", label: "10K", distanceLabel: "6.21 mi / 10.00 km", distanceKm: 10 },
  { id: "10-mile", label: "10 Mile", distanceLabel: "10.00 mi / 16.09 km", distanceKm: 10 * KM_PER_MILE },
  { id: "half-marathon", label: "Half Marathon", distanceLabel: "13.11 mi / 21.10 km", distanceKm: 21.0975 },
  { id: "marathon", label: "Marathon", distanceLabel: "26.22 mi / 42.20 km", distanceKm: 42.195 },
];

export function calculatePaceResult(input: PaceCalcInput): PaceCalcResult {
  const empty: PaceCalcResult = {
    valid: false,
    mode: input.mode,
    distanceKm: 0,
    distanceMi: 0,
    distanceMeters: 0,
    totalSeconds: 0,
    finishTimeFormatted: "—",
    paceSecPerMi: 0,
    paceSecPerKm: 0,
    pacePerMiFormatted: "—",
    pacePerKmFormatted: "—",
    speedMph: 0,
    speedKmh: 0,
    splitsMi: [],
    splitsKm: [],
    equivalentRaces: [],
  };

  let distanceKm = 0;
  let totalSeconds = 0;
  let paceSecPerKm = 0;

  if (input.mode === "pace") {
    if (!Number.isFinite(input.distance) || input.distance <= 0) {
      return { ...empty, error: "Enter a positive race distance." };
    }
    const sec = hmsToSeconds(input.timeHours, input.timeMinutes, input.timeSeconds);
    if (sec <= 0) {
      return { ...empty, error: "Enter a finish time greater than 0 seconds." };
    }
    distanceKm = input.distanceUnit === "km" ? input.distance : input.distance * KM_PER_MILE;
    totalSeconds = sec;
    paceSecPerKm = totalSeconds / distanceKm;
  } else if (input.mode === "time") {
    if (!Number.isFinite(input.distance) || input.distance <= 0) {
      return { ...empty, error: "Enter a positive race distance." };
    }
    const paceSec = hmsToSeconds(0, input.paceMinutes, input.paceSeconds);
    if (paceSec <= 0) {
      return { ...empty, error: "Enter a target pace greater than 0:00." };
    }
    distanceKm = input.distanceUnit === "km" ? input.distance : input.distance * KM_PER_MILE;
    paceSecPerKm = input.paceUnit === "km" ? paceSec : paceSec / KM_PER_MILE;
    totalSeconds = distanceKm * paceSecPerKm;
  } else {
    // mode === "distance"
    const sec = hmsToSeconds(input.timeHours, input.timeMinutes, input.timeSeconds);
    if (sec <= 0) {
      return { ...empty, error: "Enter a running time greater than 0 seconds." };
    }
    const paceSec = hmsToSeconds(0, input.paceMinutes, input.paceSeconds);
    if (paceSec <= 0) {
      return { ...empty, error: "Enter a running pace greater than 0:00." };
    }
    totalSeconds = sec;
    paceSecPerKm = input.paceUnit === "km" ? paceSec : paceSec / KM_PER_MILE;
    distanceKm = totalSeconds / paceSecPerKm;
  }

  const distanceMi = distanceKm / KM_PER_MILE;
  const distanceMeters = distanceKm * 1000;
  const paceSecPerMi = paceSecPerKm * KM_PER_MILE;
  const speedKmh = 3600 / paceSecPerKm;
  const speedMph = 3600 / paceSecPerMi;

  const equivalentRaces: EquivalentRaceProjection[] = EQUIVALENT_RACES.map((race) => {
    const finishSeconds = race.distanceKm * paceSecPerKm;
    return {
      id: race.id,
      label: race.label,
      distanceLabel: race.distanceLabel,
      finishSeconds,
      finishFormatted: formatDurationSeconds(finishSeconds),
    };
  });

  return {
    valid: true,
    mode: input.mode,
    distanceKm,
    distanceMi,
    distanceMeters,
    totalSeconds,
    finishTimeFormatted: formatDurationSeconds(totalSeconds),
    paceSecPerMi,
    paceSecPerKm,
    pacePerMiFormatted: formatPaceSeconds(paceSecPerMi),
    pacePerKmFormatted: formatPaceSeconds(paceSecPerKm),
    speedMph,
    speedKmh,
    splitsMi: buildRaceSplits(distanceMi, paceSecPerMi, "mi"),
    splitsKm: buildRaceSplits(distanceKm, paceSecPerKm, "km"),
    equivalentRaces,
  };
}

export function formatRacePlanSummary(
  result: PaceCalcResult,
  splitUnit: DistanceUnit,
  raceLabel?: string,
): string {
  if (!result.valid) return "";
  const splits = splitUnit === "mi" ? result.splitsMi : result.splitsKm;
  const unitTag = splitUnit === "mi" ? "Per Mile" : "Per KM";
  const title = raceLabel ? `Running Race Plan — ${raceLabel}` : "Running Race Plan";

  const lines: string[] = [
    title,
    `Distance: ${result.distanceMi.toFixed(2)} mi (${result.distanceKm.toFixed(2)} km)`,
    `Finish Time: ${result.finishTimeFormatted}`,
    `Pace: ${result.pacePerMiFormatted} /mi · ${result.pacePerKmFormatted} /km`,
    `Speed: ${result.speedMph.toFixed(2)} mph (${result.speedKmh.toFixed(2)} km/h)`,
    "",
    `Splits (${unitTag}):`,
  ];

  // Include all splits if <= 14 rows; otherwise sample key milestones + finish so clipboard text stays crisp
  if (splits.length <= 14) {
    for (const s of splits) {
      lines.push(`  ${s.markerLabel}: ${s.cumulativeFormatted}`);
    }
  } else {
    const keyIndices = new Set<number>([0, splits.length - 1]);
    const stride = splitUnit === "mi" ? 5 : 5;
    splits.forEach((s, idx) => {
      if (s.checkpointNote || (Number.isInteger(s.distanceValue) && s.distanceValue % stride === 0)) {
        keyIndices.add(idx);
      }
    });
    for (const idx of [...keyIndices].sort((a, b) => a - b)) {
      const s = splits[idx];
      const note = s.checkpointNote && !s.isFinish ? ` (${s.checkpointNote})` : "";
      lines.push(`  ${s.markerLabel}${note}: ${s.cumulativeFormatted}`);
    }
  }

  lines.push("");
  lines.push("Projected Equivalent Race Times:");
  for (const eq of result.equivalentRaces) {
    lines.push(`  ${eq.label}: ${eq.finishFormatted}`);
  }
  lines.push("Calculated with https://randomtopics.app/pace-calculator");

  return lines.join("\n");
}

// Standard US & metric running pace chart (6:00/mi through 12:00/mi in 30s steps)
export const PACE_REFERENCE_CHART: PaceChartRow[] = [
  360, 390, 420, 450, 480, 510, 540, 570, 600, 630, 660, 690, 720,
].map((secPerMi) => {
  const secPerKm = secPerMi / KM_PER_MILE;
  const mph = 3600 / secPerMi;
  const kmh = 3600 / secPerKm;
  return {
    pacePerMi: `${formatPaceSeconds(secPerMi)} /mi`,
    pacePerKm: `${formatPaceSeconds(secPerKm)} /km`,
    speedMph: `${mph.toFixed(2)} mph`,
    speedKmh: `${kmh.toFixed(2)} km/h`,
    time5k: formatDurationSeconds(5 * secPerKm),
    time10k: formatDurationSeconds(10 * secPerKm),
    timeHalf: formatDurationSeconds(21.0975 * secPerKm),
    timeMarathon: formatDurationSeconds(42.195 * secPerKm),
  };
});
