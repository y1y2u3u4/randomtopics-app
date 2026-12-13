// Pure Mifflin-St Jeor BMR, TDEE, goal calorie targets, and macronutrient gram
// calculator for /calorie-calculator (Item #1422). Zero external dependencies,
// zero AI cost, deterministic adult calorie estimation.

export type CalorieUnitSystem = "imperial" | "metric";
export type BiologicalSex = "male" | "female";
export type ActivityLevelId = "sedentary" | "light" | "moderate" | "active" | "very-active";
export type CalorieGoalId = "maintain" | "mild-loss" | "weight-loss" | "lean-gain";
export type MacroPresetId = "balanced" | "high-protein" | "low-carb";

export interface ActivityLevelOption {
  id: ActivityLevelId;
  label: string;
  shortLabel: string;
  multiplier: number;
  description: string;
  weeklyExample: string;
}

export interface CalorieGoalCard {
  id: CalorieGoalId;
  label: string;
  deltaKcal: number;
  deltaLabel: string;
  calories: number;
  weeklyPaceLabel: string;
  belowGeneralFloor: boolean;
}

export interface MacroPresetDef {
  id: MacroPresetId;
  label: string;
  ratioLabel: string;
  proteinPct: number;
  carbsPct: number;
  fatPct: number;
  bestFor: string;
}

export interface MacroBreakdown {
  id: MacroPresetId;
  label: string;
  ratioLabel: string;
  bestFor: string;
  targetCalories: number;
  proteinPct: number;
  carbsPct: number;
  fatPct: number;
  proteinGrams: number;
  carbsGrams: number;
  fatGrams: number;
  proteinKcal: number;
  carbsKcal: number;
  fatKcal: number;
}

export interface ImperialBodyValues {
  feet: number;
  inches: number;
  weightLbs: number;
}

export interface MetricBodyValues {
  heightCm: number;
  weightKg: number;
}

export interface CalorieCalculationResult {
  valid: true;
  unit: CalorieUnitSystem;
  age: number;
  sex: BiologicalSex;
  activity: ActivityLevelOption;
  heightCm: number;
  weightKg: number;
  feet: number;
  inches: number;
  weightLbs: number;
  bmrRaw: number;
  bmr: number;
  tdeeRaw: number;
  tdee: number;
  goals: CalorieGoalCard[];
  selectedGoal: CalorieGoalCard;
  macrosByPreset: Record<MacroPresetId, MacroBreakdown>;
  activeMacro: MacroBreakdown;
  generalFloorKcal: number;
}

export interface CalorieCalculationError {
  valid: false;
  error: string;
}

export type CalorieCalculationOutput = CalorieCalculationResult | CalorieCalculationError;

export const KG_PER_LB = 0.45359237;
export const CM_PER_INCH = 2.54;
export const KCAL_PER_GRAM_PROTEIN = 4;
export const KCAL_PER_GRAM_CARBS = 4;
export const KCAL_PER_GRAM_FAT = 9;

export const DEFAULT_CALORIE_INPUT = {
  unit: "imperial" as CalorieUnitSystem,
  age: 30,
  sex: "male" as BiologicalSex,
  feet: 5,
  inches: 9,
  weightLbs: 165,
  activityId: "moderate" as ActivityLevelId,
  goalId: "maintain" as CalorieGoalId,
  macroId: "balanced" as MacroPresetId,
};

export const ACTIVITY_LEVELS: readonly ActivityLevelOption[] = [
  {
    id: "sedentary",
    label: "Sedentary (×1.2)",
    shortLabel: "Sedentary",
    multiplier: 1.2,
    description: "Little or no structured exercise, mostly desk work",
    weeklyExample: "Desk job + < 4,000 steps/day",
  },
  {
    id: "light",
    label: "Light (×1.375)",
    shortLabel: "Light",
    multiplier: 1.375,
    description: "Light exercise or sports 1–3 days per week",
    weeklyExample: "Walking, yoga, or 2–3 light gym sessions/wk",
  },
  {
    id: "moderate",
    label: "Moderate (×1.55)",
    shortLabel: "Moderate",
    multiplier: 1.55,
    description: "Moderate exercise or training 3–5 days per week",
    weeklyExample: "3–5 lifting, running, or cycling workouts/wk",
  },
  {
    id: "active",
    label: "Active (×1.725)",
    shortLabel: "Active",
    multiplier: 1.725,
    description: "Hard exercise or competitive sports 6–7 days per week",
    weeklyExample: "Daily training or active hospitality/trade job",
  },
  {
    id: "very-active",
    label: "Very Active (×1.9)",
    shortLabel: "Very Active",
    multiplier: 1.9,
    description: "Very intense daily training or physically demanding job",
    weeklyExample: "Two-a-day athlete training or heavy manual labor",
  },
] as const;

export const MACRO_PRESETS: readonly MacroPresetDef[] = [
  {
    id: "balanced",
    label: "Balanced",
    ratioLabel: "30P / 40C / 30F",
    proteinPct: 30,
    carbsPct: 40,
    fatPct: 30,
    bestFor: "Everyday maintenance, steady energy & sustainable eating",
  },
  {
    id: "high-protein",
    label: "High-Protein",
    ratioLabel: "40P / 35C / 25F",
    proteinPct: 40,
    carbsPct: 35,
    fatPct: 25,
    bestFor: "Muscle retention during fat loss or strength training",
  },
  {
    id: "low-carb",
    label: "Low-Carb",
    ratioLabel: "35P / 20C / 45F",
    proteinPct: 35,
    carbsPct: 20,
    fatPct: 45,
    bestFor: "Lower-starch meal plans prioritizing protein & healthy fats",
  },
] as const;

export const CALORIE_GOAL_DEFS: readonly {
  id: CalorieGoalId;
  label: string;
  deltaKcal: number;
  deltaLabel: string;
  weeklyPaceLabel: string;
}[] = [
  {
    id: "maintain",
    label: "Maintain Weight",
    deltaKcal: 0,
    deltaLabel: "TDEE (0 kcal)",
    weeklyPaceLabel: "Hold current weight",
  },
  {
    id: "mild-loss",
    label: "Mild Weight Loss",
    deltaKcal: -250,
    deltaLabel: "−250 kcal/day",
    weeklyPaceLabel: "~0.5 lb (0.23 kg)/wk",
  },
  {
    id: "weight-loss",
    label: "Weight Loss",
    deltaKcal: -500,
    deltaLabel: "−500 kcal/day",
    weeklyPaceLabel: "~1.0 lb (0.45 kg)/wk",
  },
  {
    id: "lean-gain",
    label: "Lean Weight Gain",
    deltaKcal: 300,
    deltaLabel: "+300 kcal/day",
    weeklyPaceLabel: "~0.6 lb (0.27 kg)/wk",
  },
] as const;

function roundTo(value: number, decimals: number): number {
  const factor = 10 ** decimals;
  return Math.round((value + Number.EPSILON) * factor) / factor;
}

export function imperialBodyToMetric(input: ImperialBodyValues): MetricBodyValues {
  const safeFeet = Number.isFinite(input.feet) && input.feet >= 0 ? input.feet : 0;
  const safeInches = Number.isFinite(input.inches) && input.inches >= 0 ? input.inches : 0;
  const safeLbs = Number.isFinite(input.weightLbs) && input.weightLbs >= 0 ? input.weightLbs : 0;
  const totalInches = safeFeet * 12 + safeInches;
  return {
    heightCm: roundTo(totalInches * CM_PER_INCH, 1),
    weightKg: roundTo(safeLbs * KG_PER_LB, 1),
  };
}

export function metricBodyToImperial(input: MetricBodyValues): ImperialBodyValues {
  const safeCm = Number.isFinite(input.heightCm) && input.heightCm >= 0 ? input.heightCm : 0;
  const safeKg = Number.isFinite(input.weightKg) && input.weightKg >= 0 ? input.weightKg : 0;
  const totalInches = safeCm / CM_PER_INCH;
  let feet = Math.floor(totalInches / 12);
  let inches = roundTo(totalInches - feet * 12, 1);
  if (inches >= 12) {
    feet += 1;
    inches = 0;
  }
  return {
    feet,
    inches,
    weightLbs: roundTo(safeKg / KG_PER_LB, 1),
  };
}

/**
 * Exact Mifflin-St Jeor equation (1990):
 *   Male:   BMR = 10 * weight(kg) + 6.25 * height(cm) - 5 * age + 5
 *   Female: BMR = 10 * weight(kg) + 6.25 * height(cm) - 5 * age - 161
 */
export function computeMifflinStJeorBmr(params: {
  sex: BiologicalSex;
  weightKg: number;
  heightCm: number;
  age: number;
}): number {
  const base = 10 * params.weightKg + 6.25 * params.heightCm - 5 * params.age;
  return params.sex === "male" ? base + 5 : base - 161;
}

export function computeMacroBreakdown(
  targetCalories: number,
  preset: MacroPresetDef,
): MacroBreakdown {
  const safeCalories = Math.max(0, Math.round(targetCalories));
  const proteinKcal = (safeCalories * preset.proteinPct) / 100;
  const carbsKcal = (safeCalories * preset.carbsPct) / 100;
  const fatKcal = (safeCalories * preset.fatPct) / 100;
  const proteinGrams = Math.round(proteinKcal / KCAL_PER_GRAM_PROTEIN);
  const carbsGrams = Math.round(carbsKcal / KCAL_PER_GRAM_CARBS);
  const fatGrams = Math.round(fatKcal / KCAL_PER_GRAM_FAT);

  return {
    id: preset.id,
    label: preset.label,
    ratioLabel: preset.ratioLabel,
    bestFor: preset.bestFor,
    targetCalories: safeCalories,
    proteinPct: preset.proteinPct,
    carbsPct: preset.carbsPct,
    fatPct: preset.fatPct,
    proteinGrams,
    carbsGrams,
    fatGrams,
    proteinKcal: proteinGrams * KCAL_PER_GRAM_PROTEIN,
    carbsKcal: carbsGrams * KCAL_PER_GRAM_CARBS,
    fatKcal: fatGrams * KCAL_PER_GRAM_FAT,
  };
}

export function calculateCalories(params: {
  unit: CalorieUnitSystem;
  age: number;
  sex: BiologicalSex;
  activityId: ActivityLevelId;
  goalId?: CalorieGoalId;
  macroId?: MacroPresetId;
  feet?: number;
  inches?: number;
  weightLbs?: number;
  heightCm?: number;
  weightKg?: number;
}): CalorieCalculationOutput {
  const age = Number.isFinite(params.age) ? params.age : 0;
  if (age < 15 || age > 100) {
    return { valid: false, error: "Enter an adult/teen age between 15 and 100 years." };
  }

  let heightCm = 0;
  let weightKg = 0;
  let feet = 0;
  let inches = 0;
  let weightLbs = 0;

  if (params.unit === "imperial") {
    feet = Number.isFinite(params.feet) && (params.feet ?? 0) >= 0 ? (params.feet ?? 0) : 0;
    inches = Number.isFinite(params.inches) && (params.inches ?? 0) >= 0 ? (params.inches ?? 0) : 0;
    weightLbs =
      Number.isFinite(params.weightLbs) && (params.weightLbs ?? 0) >= 0
        ? (params.weightLbs ?? 0)
        : 0;
    const totalInches = feet * 12 + inches;
    heightCm = totalInches * CM_PER_INCH;
    weightKg = weightLbs * KG_PER_LB;
  } else {
    heightCm =
      Number.isFinite(params.heightCm) && (params.heightCm ?? 0) >= 0 ? (params.heightCm ?? 0) : 0;
    weightKg =
      Number.isFinite(params.weightKg) && (params.weightKg ?? 0) >= 0 ? (params.weightKg ?? 0) : 0;
    const imp = metricBodyToImperial({ heightCm, weightKg });
    feet = imp.feet;
    inches = imp.inches;
    weightLbs = weightKg / KG_PER_LB;
  }

  if (heightCm < 90 || heightCm > 275) {
    return { valid: false, error: "Enter a realistic height (3 ft–9 ft / 90–275 cm)." };
  }
  if (weightKg < 25 || weightKg > 450) {
    return { valid: false, error: "Enter a realistic weight (55–990 lbs / 25–450 kg)." };
  }

  const activity =
    ACTIVITY_LEVELS.find((a) => a.id === params.activityId) ?? ACTIVITY_LEVELS[2];

  const bmrRaw = computeMifflinStJeorBmr({
    sex: params.sex,
    weightKg,
    heightCm,
    age,
  });
  const bmr = Math.max(0, Math.round(bmrRaw));
  const tdeeRaw = bmrRaw * activity.multiplier;
  const tdee = Math.max(0, Math.round(tdeeRaw));
  const generalFloorKcal = params.sex === "male" ? 1500 : 1200;

  const goals: CalorieGoalCard[] = CALORIE_GOAL_DEFS.map((def) => {
    const calories = Math.max(0, tdee + def.deltaKcal);
    return {
      id: def.id,
      label: def.label,
      deltaKcal: def.deltaKcal,
      deltaLabel: def.deltaLabel,
      calories,
      weeklyPaceLabel: def.weeklyPaceLabel,
      belowGeneralFloor: def.deltaKcal < 0 && calories < generalFloorKcal,
    };
  });

  const selectedGoalId = params.goalId ?? "maintain";
  const selectedGoal = goals.find((g) => g.id === selectedGoalId) ?? goals[0];

  const macrosByPreset = Object.fromEntries(
    MACRO_PRESETS.map((preset) => [
      preset.id,
      computeMacroBreakdown(selectedGoal.calories, preset),
    ]),
  ) as Record<MacroPresetId, MacroBreakdown>;

  const activeMacroId = params.macroId ?? "balanced";
  const activeMacro = macrosByPreset[activeMacroId] ?? macrosByPreset.balanced;

  return {
    valid: true,
    unit: params.unit,
    age,
    sex: params.sex,
    activity,
    heightCm: roundTo(heightCm, 1),
    weightKg: roundTo(weightKg, 1),
    feet,
    inches,
    weightLbs: roundTo(weightLbs, 1),
    bmrRaw,
    bmr,
    tdeeRaw,
    tdee,
    goals,
    selectedGoal,
    macrosByPreset,
    activeMacro,
    generalFloorKcal,
  };
}

export function formatCaloriePlanSummary(result: CalorieCalculationOutput): string {
  if (!result.valid) {
    return "Calorie & TDEE Calculator — Estimate daily calories at https://randomtopics.app/calorie-calculator";
  }
  const heightStr =
    result.unit === "imperial"
      ? `${result.feet} ft ${result.inches} in (${result.heightCm.toFixed(1)} cm)`
      : `${result.heightCm.toFixed(1)} cm (${result.feet} ft ${result.inches} in)`;
  const weightStr =
    result.unit === "imperial"
      ? `${result.weightLbs.toFixed(1)} lbs (${result.weightKg.toFixed(1)} kg)`
      : `${result.weightKg.toFixed(1)} kg (${result.weightLbs.toFixed(1)} lbs)`;

  const goalLines = result.goals.map(
    (g) => `  • ${g.label} (${g.deltaLabel}): ${g.calories.toLocaleString("en-US")} kcal/day`,
  );

  const m = result.activeMacro;
  return [
    "Daily Calorie & TDEE Plan (Mifflin-St Jeor)",
    `Profile: ${result.age} yrs · ${result.sex === "male" ? "Male" : "Female"} · ${heightStr} · ${weightStr}`,
    `Activity: ${result.activity.label}`,
    `BMR: ${result.bmr.toLocaleString("en-US")} kcal/day | TDEE (Maintenance): ${result.tdee.toLocaleString("en-US")} kcal/day`,
    "Daily Calorie Targets:",
    ...goalLines,
    `Selected Macro Split — ${m.label} (${m.ratioLabel}) for ${result.selectedGoal.label} (${m.targetCalories.toLocaleString("en-US")} kcal):`,
    `  • Protein (${m.proteinPct}%): ${m.proteinGrams}g (${m.proteinKcal} kcal)`,
    `  • Carbs (${m.carbsPct}%): ${m.carbsGrams}g (${m.carbsKcal} kcal)`,
    `  • Fat (${m.fatPct}%): ${m.fatGrams}g (${m.fatKcal} kcal)`,
    "Disclaimer: Informational estimate only — not medical or nutritional diagnosis/advice.",
    "Calculated at https://randomtopics.app/calorie-calculator",
  ].join("\n");
}
