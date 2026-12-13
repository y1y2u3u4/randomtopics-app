// Pure browser-side College & High School 4.0 GPA Calculator engine.
// Supports unweighted 4.0, weighted High School (Honors +0.5, AP/IB +1.0),
// and optional Cumulative GPA + delta calculation. Zero network/AI calls.

export type LetterGrade =
  | "A+"
  | "A"
  | "A-"
  | "B+"
  | "B"
  | "B-"
  | "C+"
  | "C"
  | "C-"
  | "D+"
  | "D"
  | "F";

export type CourseWeight = "regular" | "honors" | "ap-ib";

export interface CourseInput {
  id: string;
  name: string;
  credits: number;
  grade: LetterGrade;
  weight: CourseWeight;
}

export interface GradeScaleRow {
  grade: LetterGrade;
  percentRange: string;
  unweightedPoints: number;
  honorsPoints: number;
  apIbPoints: number;
  standingNote: string;
}

export interface CourseWeightOption {
  id: CourseWeight;
  label: string;
  shortLabel: string;
  bonus: number;
}

export interface HonorsStanding {
  label: string;
  tier: "summa" | "magna" | "deans" | "good" | "satisfactory" | "probation";
  benchmark: string;
}

export interface CourseBreakdownItem {
  id: string;
  name: string;
  credits: number;
  grade: LetterGrade;
  weight: CourseWeight;
  unweightedGradePoints: number;
  effectiveGradePoints: number;
  unweightedQualityPoints: number;
  effectiveQualityPoints: number;
}

export interface CumulativeGpaResult {
  enabled: boolean;
  valid: boolean;
  error?: string;
  previousGpa: number;
  previousCredits: number;
  previousQualityPoints: number;
  totalCumulativeCredits: number;
  totalCumulativeQualityPoints: number;
  newCumulativeGpa: number;
  delta: number;
  deltaFormatted: string;
}

export interface GpaCalculationInput {
  courses: CourseInput[];
  weightedMode?: boolean;
  previousGpa?: number | null;
  previousCredits?: number | null;
}

export interface GpaCalculationResult {
  valid: boolean;
  error?: string;
  weightedMode: boolean;
  maxScale: number;
  courseCount: number;
  totalCredits: number;
  qualityPoints: number;
  semesterGpa: number;
  unweightedQualityPoints: number;
  unweightedGpa: number;
  honors: HonorsStanding;
  breakdown: CourseBreakdownItem[];
  cumulative: CumulativeGpaResult;
}

export interface GpaPreset {
  id: string;
  label: string;
  shortNote: string;
  weightedMode: boolean;
  previousGpa: string;
  previousCredits: string;
  courses: Omit<CourseInput, "id">[];
}

export const GPA_GRADE_SCALE: readonly GradeScaleRow[] = [
  { grade: "A+", percentRange: "97–100%", unweightedPoints: 4.0, honorsPoints: 4.5, apIbPoints: 5.0, standingNote: "Highest distinction (4.0 cap)" },
  { grade: "A", percentRange: "93–96%", unweightedPoints: 4.0, honorsPoints: 4.5, apIbPoints: 5.0, standingNote: "Excellent" },
  { grade: "A-", percentRange: "90–92%", unweightedPoints: 3.7, honorsPoints: 4.2, apIbPoints: 4.7, standingNote: "High honors" },
  { grade: "B+", percentRange: "87–89%", unweightedPoints: 3.3, honorsPoints: 3.8, apIbPoints: 4.3, standingNote: "Very good" },
  { grade: "B", percentRange: "83–86%", unweightedPoints: 3.0, honorsPoints: 3.5, apIbPoints: 4.0, standingNote: "Above average" },
  { grade: "B-", percentRange: "80–82%", unweightedPoints: 2.7, honorsPoints: 3.2, apIbPoints: 3.7, standingNote: "Solid passing" },
  { grade: "C+", percentRange: "77–79%", unweightedPoints: 2.3, honorsPoints: 2.8, apIbPoints: 3.3, standingNote: "Above satisfactory" },
  { grade: "C", percentRange: "73–76%", unweightedPoints: 2.0, honorsPoints: 2.5, apIbPoints: 3.0, standingNote: "Satisfactory (min. graduation)" },
  { grade: "C-", percentRange: "70–72%", unweightedPoints: 1.7, honorsPoints: 2.2, apIbPoints: 2.7, standingNote: "Below 2.0 threshold" },
  { grade: "D+", percentRange: "67–69%", unweightedPoints: 1.3, honorsPoints: 1.8, apIbPoints: 2.3, standingNote: "Marginal pass" },
  { grade: "D", percentRange: "60–66%", unweightedPoints: 1.0, honorsPoints: 1.5, apIbPoints: 2.0, standingNote: "Minimum pass" },
  { grade: "F", percentRange: "0–59%", unweightedPoints: 0.0, honorsPoints: 0.0, apIbPoints: 0.0, standingNote: "Failing (no weight bonus)" },
];

export const LETTER_GRADES: readonly LetterGrade[] = GPA_GRADE_SCALE.map((r) => r.grade);

export const GRADE_POINTS_MAP: Record<LetterGrade, number> = Object.fromEntries(
  GPA_GRADE_SCALE.map((row) => [row.grade, row.unweightedPoints]),
) as Record<LetterGrade, number>;

export const COURSE_WEIGHT_OPTIONS: readonly CourseWeightOption[] = [
  { id: "regular", label: "Regular (+0.0)", shortLabel: "Regular", bonus: 0.0 },
  { id: "honors", label: "Honors (+0.5)", shortLabel: "Honors +0.5", bonus: 0.5 },
  { id: "ap-ib", label: "AP / IB (+1.0)", shortLabel: "AP/IB +1.0", bonus: 1.0 },
];

export const WEIGHT_BONUS_MAP: Record<CourseWeight, number> = {
  regular: 0.0,
  honors: 0.5,
  "ap-ib": 1.0,
};

export const GPA_PRESETS: readonly GpaPreset[] = [
  {
    id: "college-15-credit",
    label: "College 15-Credit Semester",
    shortNote: "5 courses (15 cr) + prior 3.45 GPA (45 cr)",
    weightedMode: false,
    previousGpa: "3.45",
    previousCredits: "45",
    courses: [
      { name: "Calculus I", credits: 3, grade: "A-", weight: "regular" },
      { name: "Intro to Psychology", credits: 3, grade: "A", weight: "regular" },
      { name: "English Composition", credits: 3, grade: "B+", weight: "regular" },
      { name: "Microeconomics", credits: 3, grade: "A", weight: "regular" },
      { name: "World History", credits: 3, grade: "B+", weight: "regular" },
    ],
  },
  {
    id: "pre-med-stem",
    label: "Pre-Med STEM Load",
    shortNote: "16-credit lab sciences (Orgo, Cell Bio, Physics)",
    weightedMode: false,
    previousGpa: "3.62",
    previousCredits: "60",
    courses: [
      { name: "Organic Chemistry I", credits: 4, grade: "A-", weight: "regular" },
      { name: "Cell Biology + Lab", credits: 4, grade: "A", weight: "regular" },
      { name: "General Physics I", credits: 4, grade: "B+", weight: "regular" },
      { name: "Biostatistics", credits: 3, grade: "A", weight: "regular" },
      { name: "Bioethics Seminar", credits: 1, grade: "A", weight: "regular" },
    ],
  },
  {
    id: "high-school-ap-weighted",
    label: "High School AP Weighted",
    shortNote: "3 AP (+1.0), 2 Honors (+0.5), 1 Regular",
    weightedMode: true,
    previousGpa: "",
    previousCredits: "",
    courses: [
      { name: "AP Calculus BC", credits: 1, grade: "A", weight: "ap-ib" },
      { name: "AP Biology", credits: 1, grade: "A-", weight: "ap-ib" },
      { name: "AP English Lit", credits: 1, grade: "A", weight: "ap-ib" },
      { name: "Honors US History", credits: 1, grade: "A", weight: "honors" },
      { name: "Honors Physics", credits: 1, grade: "A-", weight: "honors" },
      { name: "Spanish III", credits: 1, grade: "B+", weight: "regular" },
    ],
  },
];

function roundTo(n: number, decimals: number): number {
  const factor = 10 ** decimals;
  return Math.round((n + Number.EPSILON) * factor) / factor;
}

export function getGradePoints(
  grade: LetterGrade,
  weight: CourseWeight = "regular",
  weightedMode = false,
): number {
  const base = GRADE_POINTS_MAP[grade] ?? 0;
  // Standard US High School weighted convention: failing F (0.0) earns zero weight bonus.
  if (!weightedMode || grade === "F") {
    return base;
  }
  const bonus = WEIGHT_BONUS_MAP[weight] ?? 0;
  return roundTo(base + bonus, 2);
}

export function getAcademicHonorsStanding(unweightedGpa: number): HonorsStanding {
  if (unweightedGpa >= 3.9) {
    return {
      label: "Summa Cum Laude",
      tier: "summa",
      benchmark: "Typical ≥ 3.90 (4.0 scale)",
    };
  }
  if (unweightedGpa >= 3.7) {
    return {
      label: "Magna Cum Laude",
      tier: "magna",
      benchmark: "Typical 3.70–3.89 (4.0 scale)",
    };
  }
  if (unweightedGpa >= 3.5) {
    return {
      label: "Dean's List / Cum Laude",
      tier: "deans",
      benchmark: "Typical 3.50–3.69 (4.0 scale)",
    };
  }
  if (unweightedGpa >= 3.0) {
    return {
      label: "Good Academic Standing",
      tier: "good",
      benchmark: "Typical 3.00–3.49 (B average+)",
    };
  }
  if (unweightedGpa >= 2.0) {
    return {
      label: "Satisfactory Standing",
      tier: "satisfactory",
      benchmark: "Typical 2.00–2.99 (graduation min.)",
    };
  }
  return {
    label: "Academic Probation Risk",
    tier: "probation",
    benchmark: "Below typical 2.00 minimum",
  };
}

export function formatGpaDelta(delta: number): string {
  const rounded = roundTo(delta, 2);
  if (Math.abs(rounded) < 0.005) return "0.00";
  return rounded > 0 ? `+${rounded.toFixed(2)}` : rounded.toFixed(2);
}

export function calculateGpa(input: GpaCalculationInput): GpaCalculationResult {
  const weightedMode = Boolean(input.weightedMode);
  const maxScale = weightedMode ? 5.0 : 4.0;

  const emptyCumulative: CumulativeGpaResult = {
    enabled: false,
    valid: true,
    previousGpa: 0,
    previousCredits: 0,
    previousQualityPoints: 0,
    totalCumulativeCredits: 0,
    totalCumulativeQualityPoints: 0,
    newCumulativeGpa: 0,
    delta: 0,
    deltaFormatted: "0.00",
  };

  const breakdown: CourseBreakdownItem[] = [];
  let totalCredits = 0;
  let effectiveQualityPoints = 0;
  let unweightedQualityPoints = 0;

  for (const course of input.courses) {
    if (!Number.isFinite(course.credits) || course.credits <= 0) {
      continue;
    }
    const credits = roundTo(course.credits, 3);
    const unweightedGradePoints = GRADE_POINTS_MAP[course.grade] ?? 0;
    const effectiveGradePoints = getGradePoints(course.grade, course.weight, weightedMode);
    const courseUnweightedQP = roundTo(credits * unweightedGradePoints, 4);
    const courseEffectiveQP = roundTo(credits * effectiveGradePoints, 4);

    totalCredits = roundTo(totalCredits + credits, 3);
    unweightedQualityPoints = roundTo(unweightedQualityPoints + courseUnweightedQP, 4);
    effectiveQualityPoints = roundTo(effectiveQualityPoints + courseEffectiveQP, 4);

    breakdown.push({
      id: course.id,
      name: course.name.trim() || `Course ${breakdown.length + 1}`,
      credits,
      grade: course.grade,
      weight: course.weight,
      unweightedGradePoints,
      effectiveGradePoints,
      unweightedQualityPoints: courseUnweightedQP,
      effectiveQualityPoints: courseEffectiveQP,
    });
  }

  if (totalCredits <= 0 || breakdown.length === 0) {
    return {
      valid: false,
      error: "Add at least one course with credits greater than 0.",
      weightedMode,
      maxScale,
      courseCount: 0,
      totalCredits: 0,
      qualityPoints: 0,
      semesterGpa: 0,
      unweightedQualityPoints: 0,
      unweightedGpa: 0,
      honors: getAcademicHonorsStanding(0),
      breakdown: [],
      cumulative: emptyCumulative,
    };
  }

  const semesterGpa = roundTo(effectiveQualityPoints / totalCredits, 4);
  const unweightedGpa = roundTo(unweightedQualityPoints / totalCredits, 4);
  const honors = getAcademicHonorsStanding(unweightedGpa);

  // Optional Cumulative GPA calculation
  let cumulative: CumulativeGpaResult = emptyCumulative;
  const hasPrevGpa = input.previousGpa !== null && input.previousGpa !== undefined;
  const hasPrevCredits = input.previousCredits !== null && input.previousCredits !== undefined;

  if (hasPrevGpa || hasPrevCredits) {
    const prevGpa = input.previousGpa ?? NaN;
    const prevCredits = input.previousCredits ?? NaN;

    if (
      !Number.isFinite(prevGpa) ||
      !Number.isFinite(prevCredits) ||
      prevGpa < 0 ||
      prevGpa > maxScale ||
      prevCredits <= 0 ||
      prevCredits > 500
    ) {
      cumulative = {
        ...emptyCumulative,
        enabled: true,
        valid: false,
        error: `Enter a Previous GPA (0.00–${maxScale.toFixed(1)}) and Completed Credits (> 0) to project Cumulative GPA.`,
      };
    } else {
      const previousQualityPoints = roundTo(prevGpa * prevCredits, 4);
      const totalCumulativeCredits = roundTo(prevCredits + totalCredits, 3);
      const totalCumulativeQualityPoints = roundTo(
        previousQualityPoints + effectiveQualityPoints,
        4,
      );
      const newCumulativeGpa = roundTo(
        totalCumulativeQualityPoints / totalCumulativeCredits,
        4,
      );
      const delta = roundTo(newCumulativeGpa - prevGpa, 4);

      cumulative = {
        enabled: true,
        valid: true,
        previousGpa: roundTo(prevGpa, 4),
        previousCredits: roundTo(prevCredits, 3),
        previousQualityPoints,
        totalCumulativeCredits,
        totalCumulativeQualityPoints,
        newCumulativeGpa,
        delta,
        deltaFormatted: formatGpaDelta(delta),
      };
    }
  }

  return {
    valid: true,
    weightedMode,
    maxScale,
    courseCount: breakdown.length,
    totalCredits,
    qualityPoints: roundTo(effectiveQualityPoints, 2),
    semesterGpa,
    unweightedQualityPoints: roundTo(unweightedQualityPoints, 2),
    unweightedGpa,
    honors,
    breakdown,
    cumulative,
  };
}

export function formatGpaSummary(result: GpaCalculationResult): string {
  if (!result.valid) return "Invalid GPA calculation.";
  const lines = [
    `${result.weightedMode ? "Weighted High School" : "College 4.0"} Semester GPA: ${result.semesterGpa.toFixed(2)} / ${result.maxScale.toFixed(1)}`,
    `Total Credits: ${result.totalCredits} | Quality Points: ${result.qualityPoints.toFixed(2)}`,
    `Academic Standing Benchmark: ${result.honors.label} (${result.honors.benchmark})`,
  ];
  if (result.weightedMode) {
    lines.push(`Unweighted 4.0 GPA Equivalent: ${result.unweightedGpa.toFixed(2)} / 4.0`);
  }
  if (result.cumulative.enabled && result.cumulative.valid) {
    lines.push(
      `New Cumulative GPA: ${result.cumulative.newCumulativeGpa.toFixed(2)} (${result.cumulative.deltaFormatted} from ${result.cumulative.previousGpa.toFixed(2)}) across ${result.cumulative.totalCumulativeCredits} total credits`,
    );
  }
  lines.push("Courses:");
  for (const item of result.breakdown) {
    const weightTag = result.weightedMode && item.weight !== "regular" ? ` [${item.weight.toUpperCase()}]` : "";
    lines.push(
      `- ${item.name}: ${item.grade}${weightTag} × ${item.credits} cr = ${item.effectiveQualityPoints.toFixed(2)} pts`,
    );
  }
  lines.push("Calculated with https://randomtopics.app/gpa-calculator");
  return lines.join("\n");
}
