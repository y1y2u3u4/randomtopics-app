// Pure BMI calculation, unit conversion, and WHO reference data for /bmi-calculator (Item #1411).
// Zero external dependencies, zero AI cost, deterministic adult BMI math.

export type BmiUnitSystem = "imperial" | "metric";

export type BmiCategoryId = "underweight" | "normal" | "overweight" | "obese";

export interface BmiCategoryInfo {
  id: BmiCategoryId;
  label: string;
  shortLabel: string;
  rangeLabel: string;
  subClass?: string;
}

export interface BmiPreset {
  id: string;
  label: string;
  feet: number;
  inches: number;
  weightLbs: number;
}

export interface ImperialValues {
  feet: number;
  inches: number;
  weightLbs: number;
}

export interface MetricValues {
  heightCm: number;
  weightKg: number;
}

export interface BmiCalculationResult {
  valid: boolean;
  unit: BmiUnitSystem;
  heightMeters: number;
  heightCm: number;
  totalInches: number;
  feet: number;
  inches: number;
  weightKg: number;
  weightLbs: number;
  bmiRaw: number;
  bmi: number; // Rounded to 1 decimal place
  category: BmiCategoryInfo;
  bmiPrime: number; // Rounded to 2 decimal places (BMI / 25)
  ponderalIndex: number; // Rounded to 1 decimal place (kg / m^3)
  healthyMinKg: number;
  healthyMaxKg: number;
  healthyMinLbs: number;
  healthyMaxLbs: number;
  healthyRangeImperial: string;
  healthyRangeMetric: string;
  weightGuidance: string;
  scalePercent: number; // 0..100 for visual gauge pointer across BMI 14..40
}

export const KG_PER_LB = 0.45359237;
export const CM_PER_INCH = 2.54;
export const BMI_HEALTHY_MIN = 18.5;
export const BMI_HEALTHY_MAX = 24.9;
export const BMI_SCALE_MIN = 14;
export const BMI_SCALE_MAX = 40;

export const DEFAULT_IMPERIAL: ImperialValues = {
  feet: 5,
  inches: 9,
  weightLbs: 165,
};

export const BMI_PRESETS: readonly BmiPreset[] = [
  { id: "5ft4-130", label: "5'4\" · 130 lbs", feet: 5, inches: 4, weightLbs: 130 },
  { id: "5ft9-165", label: "5'9\" · 165 lbs", feet: 5, inches: 9, weightLbs: 165 },
  { id: "6ft0-215", label: "6'0\" · 215 lbs", feet: 6, inches: 0, weightLbs: 215 },
] as const;

export const BMI_SCALE_ZONES = [
  {
    id: "underweight" as const,
    label: "Underweight",
    range: "< 18.5",
    min: 14,
    max: 18.5,
    widthPercent: ((18.5 - 14) / (40 - 14)) * 100,
  },
  {
    id: "normal" as const,
    label: "Normal",
    range: "18.5–24.9",
    min: 18.5,
    max: 25,
    widthPercent: ((25 - 18.5) / (40 - 14)) * 100,
  },
  {
    id: "overweight" as const,
    label: "Overweight",
    range: "25.0–29.9",
    min: 25,
    max: 30,
    widthPercent: ((30 - 25) / (40 - 14)) * 100,
  },
  {
    id: "obese" as const,
    label: "Obese",
    range: "≥ 30.0",
    min: 30,
    max: 40,
    widthPercent: ((40 - 30) / (40 - 14)) * 100,
  },
] as const;

export interface WhoBmiRow {
  category: string;
  bmiRange: string;
  bmiPrime: string;
  notes: string;
}

export const WHO_BMI_TABLE: readonly WhoBmiRow[] = [
  {
    category: "Underweight",
    bmiRange: "Below 18.5",
    bmiPrime: "< 0.74",
    notes: "May indicate insufficient body weight or nutrient deficiency; discuss with a clinician.",
  },
  {
    category: "Normal weight",
    bmiRange: "18.5 – 24.9",
    bmiPrime: "0.74 – 1.00",
    notes: "WHO reference range associated with lowest population-level weight-related risk.",
  },
  {
    category: "Overweight",
    bmiRange: "25.0 – 29.9",
    bmiPrime: "1.00 – 1.20",
    notes: "Above WHO reference range; muscular athletes can also fall here despite low body fat.",
  },
  {
    category: "Obesity Class I",
    bmiRange: "30.0 – 34.9",
    bmiPrime: "1.20 – 1.40",
    notes: "Moderate elevation above reference range; waist circumference and labs add key context.",
  },
  {
    category: "Obesity Class II",
    bmiRange: "35.0 – 39.9",
    bmiPrime: "1.40 – 1.60",
    notes: "Elevated population risk; clinical guidance can help evaluate overall cardiometabolic health.",
  },
  {
    category: "Obesity Class III",
    bmiRange: "40.0 and above",
    bmiPrime: "≥ 1.60",
    notes: "Severe elevation above reference range; individualized medical assessment is recommended.",
  },
] as const;

function roundTo(value: number, decimals: number): number {
  const factor = 10 ** decimals;
  return Math.round((value + Number.EPSILON) * factor) / factor;
}

export function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

export function imperialToMetric(input: ImperialValues): MetricValues {
  const safeFeet = Number.isFinite(input.feet) && input.feet >= 0 ? input.feet : 0;
  const safeInches = Number.isFinite(input.inches) && input.inches >= 0 ? input.inches : 0;
  const safeLbs = Number.isFinite(input.weightLbs) && input.weightLbs >= 0 ? input.weightLbs : 0;
  const totalInches = safeFeet * 12 + safeInches;
  return {
    heightCm: roundTo(totalInches * CM_PER_INCH, 1),
    weightKg: roundTo(safeLbs * KG_PER_LB, 1),
  };
}

export function metricToImperial(input: MetricValues): ImperialValues {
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

export function classifyBmi(bmiRounded: number): BmiCategoryInfo {
  if (bmiRounded < 18.5) {
    return {
      id: "underweight",
      label: "Underweight",
      shortLabel: "Underweight",
      rangeLabel: "< 18.5",
    };
  }
  if (bmiRounded < 25) {
    return {
      id: "normal",
      label: "Normal weight",
      shortLabel: "Normal",
      rangeLabel: "18.5–24.9",
    };
  }
  if (bmiRounded < 30) {
    return {
      id: "overweight",
      label: "Overweight",
      shortLabel: "Overweight",
      rangeLabel: "25.0–29.9",
    };
  }
  const subClass =
    bmiRounded >= 40 ? "Class III (≥ 40)" : bmiRounded >= 35 ? "Class II (35–39.9)" : "Class I (30–34.9)";
  return {
    id: "obese",
    label: "Obese",
    shortLabel: "Obese",
    rangeLabel: "≥ 30.0",
    subClass,
  };
}

export function bmiToScalePercent(bmi: number): number {
  if (!Number.isFinite(bmi) || bmi <= BMI_SCALE_MIN) return 0;
  if (bmi >= BMI_SCALE_MAX) return 100;
  return roundTo(((bmi - BMI_SCALE_MIN) / (BMI_SCALE_MAX - BMI_SCALE_MIN)) * 100, 2);
}

export function calculateBmi(params: {
  unit: BmiUnitSystem;
  feet?: number;
  inches?: number;
  weightLbs?: number;
  heightCm?: number;
  weightKg?: number;
}): BmiCalculationResult {
  let heightCm = 0;
  let weightKg = 0;
  let totalInches = 0;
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
    totalInches = feet * 12 + inches;
    heightCm = totalInches * CM_PER_INCH;
    weightKg = weightLbs * KG_PER_LB;
  } else {
    heightCm =
      Number.isFinite(params.heightCm) && (params.heightCm ?? 0) >= 0 ? (params.heightCm ?? 0) : 0;
    weightKg =
      Number.isFinite(params.weightKg) && (params.weightKg ?? 0) >= 0 ? (params.weightKg ?? 0) : 0;
    totalInches = heightCm / CM_PER_INCH;
    const conv = metricToImperial({ heightCm, weightKg });
    feet = conv.feet;
    inches = conv.inches;
    weightLbs = weightKg / KG_PER_LB;
  }

  const heightMeters = heightCm / 100;
  const valid = heightMeters > 0.3 && heightMeters <= 3.0 && weightKg > 1 && weightKg <= 700;

  if (!valid) {
    return {
      valid: false,
      unit: params.unit,
      heightMeters: 0,
      heightCm: roundTo(heightCm, 1),
      totalInches: roundTo(totalInches, 1),
      feet,
      inches,
      weightKg: roundTo(weightKg, 1),
      weightLbs: roundTo(weightLbs, 1),
      bmiRaw: 0,
      bmi: 0,
      category: classifyBmi(0),
      bmiPrime: 0,
      ponderalIndex: 0,
      healthyMinKg: 0,
      healthyMaxKg: 0,
      healthyMinLbs: 0,
      healthyMaxLbs: 0,
      healthyRangeImperial: "—",
      healthyRangeMetric: "—",
      weightGuidance: "Enter a valid adult height and weight to see your BMI.",
      scalePercent: 0,
    };
  }

  const bmiRaw = weightKg / (heightMeters * heightMeters);
  const bmi = roundTo(bmiRaw, 1);
  const category = classifyBmi(bmi);
  const bmiPrime = roundTo(bmiRaw / 25, 2);
  const ponderalIndex = roundTo(weightKg / (heightMeters * heightMeters * heightMeters), 1);

  const healthyMinKgRaw = BMI_HEALTHY_MIN * heightMeters * heightMeters;
  const healthyMaxKgRaw = BMI_HEALTHY_MAX * heightMeters * heightMeters;
  const healthyMinKg = roundTo(healthyMinKgRaw, 1);
  const healthyMaxKg = roundTo(healthyMaxKgRaw, 1);
  const healthyMinLbs = Math.round(healthyMinKgRaw / KG_PER_LB);
  const healthyMaxLbs = Math.round(healthyMaxKgRaw / KG_PER_LB);

  const healthyRangeImperial = `${healthyMinLbs}–${healthyMaxLbs} lbs`;
  const healthyRangeMetric = `${healthyMinKg.toFixed(1)}–${healthyMaxKg.toFixed(1)} kg`;

  let weightGuidance = "Within the WHO healthy weight range (18.5–24.9 BMI) for your height.";
  if (bmi < BMI_HEALTHY_MIN) {
    const gainLbs = Math.max(1, Math.round(healthyMinLbs - weightLbs));
    const gainKg = roundTo(Math.max(0.1, healthyMinKgRaw - weightKg), 1);
    weightGuidance =
      params.unit === "imperial"
        ? `About ${gainLbs} lbs (${gainKg.toFixed(1)} kg) below the 18.5 BMI threshold.`
        : `About ${gainKg.toFixed(1)} kg (${gainLbs} lbs) below the 18.5 BMI threshold.`;
  } else if (bmi >= 25) {
    const loseLbs = Math.max(1, Math.round(weightLbs - healthyMaxLbs));
    const loseKg = roundTo(Math.max(0.1, weightKg - healthyMaxKgRaw), 1);
    weightGuidance =
      params.unit === "imperial"
        ? `About ${loseLbs} lbs (${loseKg.toFixed(1)} kg) above the 24.9 BMI threshold.`
        : `About ${loseKg.toFixed(1)} kg (${loseLbs} lbs) above the 24.9 BMI threshold.`;
  }

  return {
    valid: true,
    unit: params.unit,
    heightMeters,
    heightCm: roundTo(heightCm, 1),
    totalInches: roundTo(totalInches, 1),
    feet,
    inches,
    weightKg: roundTo(weightKg, 1),
    weightLbs: roundTo(weightLbs, 1),
    bmiRaw,
    bmi,
    category,
    bmiPrime,
    ponderalIndex,
    healthyMinKg,
    healthyMaxKg,
    healthyMinLbs,
    healthyMaxLbs,
    healthyRangeImperial,
    healthyRangeMetric,
    weightGuidance,
    scalePercent: bmiToScalePercent(bmiRaw),
  };
}

export function formatBmiSummary(result: BmiCalculationResult): string {
  if (!result.valid) {
    return "BMI Calculator — Enter height and weight at https://randomtopics.app/bmi-calculator";
  }
  const heightLine =
    result.unit === "imperial"
      ? `${result.feet} ft ${result.inches} in (${result.heightCm.toFixed(1)} cm)`
      : `${result.heightCm.toFixed(1)} cm (${result.feet} ft ${result.inches} in)`;
  const weightLine =
    result.unit === "imperial"
      ? `${result.weightLbs.toFixed(1)} lbs (${result.weightKg.toFixed(1)} kg)`
      : `${result.weightKg.toFixed(1)} kg (${result.weightLbs.toFixed(1)} lbs)`;

  return [
    "BMI Summary",
    `Height: ${heightLine}`,
    `Weight: ${weightLine}`,
    `BMI: ${result.bmi.toFixed(1)} (${result.category.label}${result.category.subClass ? ` · ${result.category.subClass}` : ""})`,
    `Healthy Weight Range (18.5–24.9): ${result.healthyRangeImperial} / ${result.healthyRangeMetric}`,
    `BMI Prime: ${result.bmiPrime.toFixed(2)} | Ponderal Index: ${result.ponderalIndex.toFixed(1)} kg/m³`,
    "Note: Informational only — not medical advice.",
    "Calculated at https://randomtopics.app/bmi-calculator",
  ].join("\n");
}
