// Pure browser-side math for /cagr-calculator (Item #1518).
// Dual mode:
//   1. "solve-cagr": Beginning Value + Ending Value + Years -> CAGR % + Year-by-Year Compounding Schedule
//   2. "project-ending": Beginning Value + Annual CAGR % + Years -> Projected Ending Value + Year-by-Year Schedule

export type CagrMode = "solve-cagr" | "project-ending";

export interface CagrInput {
  mode: CagrMode;
  beginningValue: number;
  endingValue: number;
  cagrPercent: number;
  years: number;
}

export interface CagrScheduleRow {
  year: number;
  label: string;
  startValue: number;
  annualGrowth: number;
  endValue: number;
  cumulativeGain: number;
  cumulativeReturnPercent: number;
}

export interface CagrResult {
  valid: boolean;
  error?: string;
  mode: CagrMode;
  beginningValue: number;
  endingValue: number;
  cagrPercent: number;
  years: number;
  totalGain: number;
  totalGrowthPercent: number;
  growthMultiple: number;
  doublingYears: number | null;
  isDecline: boolean;
  schedule: CagrScheduleRow[];
}

export interface CagrPreset {
  id: "sp500-decade" | "saas-arr" | "forecast-20yr";
  label: string;
  tagline: string;
  input: CagrInput;
}

export const CAGR_DISCLAIMER =
  "For informational estimates only — not financial, investment, or tax advice.";

export const CAGR_PRESETS: CagrPreset[] = [
  {
    id: "sp500-decade",
    label: "S&P 500 10-Yr Index",
    tagline: "$10,000 → $25,937 in 10 yrs (~10.00% CAGR)",
    input: {
      mode: "solve-cagr",
      beginningValue: 10000,
      endingValue: 25937.42,
      cagrPercent: 10,
      years: 10,
    },
  },
  {
    id: "saas-arr",
    label: "SaaS Startup ARR",
    tagline: "$250k → $2.0M revenue in 5 yrs (+51.6% CAGR)",
    input: {
      mode: "solve-cagr",
      beginningValue: 250000,
      endingValue: 2000000,
      cagrPercent: 51.57,
      years: 5,
    },
  },
  {
    id: "forecast-20yr",
    label: "20-Yr 8% Forecast",
    tagline: "$50,000 at 8.0% CAGR for 20 yrs → $233,048",
    input: {
      mode: "project-ending",
      beginningValue: 50000,
      endingValue: 233047.86,
      cagrPercent: 8,
      years: 20,
    },
  },
];

export const DEFAULT_CAGR_INPUT: CagrInput = CAGR_PRESETS[0].input;

export interface CagrReferenceRow {
  cagrLabel: string;
  doublingTime: string;
  mult5Yr: string;
  mult10Yr: string;
  mult20Yr: string;
  mult30Yr: string;
}

export const CAGR_MULTIPLIER_TABLE: CagrReferenceRow[] = [
  {
    cagrLabel: "4% CAGR",
    doublingTime: "17.7 yrs",
    mult5Yr: "1.22×",
    mult10Yr: "1.48×",
    mult20Yr: "2.19×",
    mult30Yr: "3.24×",
  },
  {
    cagrLabel: "6% CAGR",
    doublingTime: "11.9 yrs",
    mult5Yr: "1.34×",
    mult10Yr: "1.79×",
    mult20Yr: "3.21×",
    mult30Yr: "5.74×",
  },
  {
    cagrLabel: "8% CAGR",
    doublingTime: "9.0 yrs",
    mult5Yr: "1.47×",
    mult10Yr: "2.16×",
    mult20Yr: "4.66×",
    mult30Yr: "10.06×",
  },
  {
    cagrLabel: "10% CAGR",
    doublingTime: "7.3 yrs",
    mult5Yr: "1.61×",
    mult10Yr: "2.59×",
    mult20Yr: "6.73×",
    mult30Yr: "17.45×",
  },
  {
    cagrLabel: "12% CAGR",
    doublingTime: "6.1 yrs",
    mult5Yr: "1.76×",
    mult10Yr: "3.11×",
    mult20Yr: "9.65×",
    mult30Yr: "29.96×",
  },
  {
    cagrLabel: "15% CAGR",
    doublingTime: "5.0 yrs",
    mult5Yr: "2.01×",
    mult10Yr: "4.05×",
    mult20Yr: "16.37×",
    mult30Yr: "66.21×",
  },
  {
    cagrLabel: "20% CAGR",
    doublingTime: "3.8 yrs",
    mult5Yr: "2.49×",
    mult10Yr: "6.19×",
    mult20Yr: "38.34×",
    mult30Yr: "237.38×",
  },
];

function sanitizeFinite(value: number): number {
  return Number.isFinite(value) ? value : 0;
}

export function buildCagrSchedule(
  beginningValue: number,
  cagrDecimal: number,
  years: number,
): CagrScheduleRow[] {
  const safeYears = Math.min(60, Math.max(0, years));
  const wholeYears = Math.floor(safeYears);
  const rows: CagrScheduleRow[] = [];

  let prevValue = beginningValue;
  for (let y = 1; y <= wholeYears; y++) {
    const endValue = beginningValue * Math.pow(1 + cagrDecimal, y);
    const annualGrowth = endValue - prevValue;
    const cumulativeGain = endValue - beginningValue;
    const cumulativeReturnPercent =
      beginningValue > 0 ? (cumulativeGain / beginningValue) * 100 : 0;
    rows.push({
      year: y,
      label: `Year ${y}`,
      startValue: prevValue,
      annualGrowth,
      endValue,
      cumulativeGain,
      cumulativeReturnPercent,
    });
    prevValue = endValue;
  }

  // Handle fractional year tail (e.g., 5.5 years)
  if (safeYears - wholeYears > 0.005) {
    const endValue = beginningValue * Math.pow(1 + cagrDecimal, safeYears);
    const annualGrowth = endValue - prevValue;
    const cumulativeGain = endValue - beginningValue;
    const cumulativeReturnPercent =
      beginningValue > 0 ? (cumulativeGain / beginningValue) * 100 : 0;
    rows.push({
      year: Number(safeYears.toFixed(2)),
      label: `Year ${Number(safeYears.toFixed(2))}`,
      startValue: prevValue,
      annualGrowth,
      endValue,
      cumulativeGain,
      cumulativeReturnPercent,
    });
  }

  return rows;
}

export function calculateCagr(rawInput: CagrInput): CagrResult {
  const mode: CagrMode =
    rawInput.mode === "project-ending" ? "project-ending" : "solve-cagr";
  const beginningValue = sanitizeFinite(rawInput.beginningValue);
  const inputEnding = sanitizeFinite(rawInput.endingValue);
  const inputCagrPercent = sanitizeFinite(rawInput.cagrPercent);
  const years = sanitizeFinite(rawInput.years);

  if (beginningValue <= 0) {
    return {
      valid: false,
      error: "Enter a Beginning Value greater than $0 to calculate CAGR.",
      mode,
      beginningValue: 0,
      endingValue: 0,
      cagrPercent: 0,
      years,
      totalGain: 0,
      totalGrowthPercent: 0,
      growthMultiple: 0,
      doublingYears: null,
      isDecline: false,
      schedule: [],
    };
  }

  if (years <= 0 || years > 60) {
    return {
      valid: false,
      error: "Enter a compounding period between 0.1 and 60 years.",
      mode,
      beginningValue,
      endingValue: 0,
      cagrPercent: 0,
      years: 0,
      totalGain: 0,
      totalGrowthPercent: 0,
      growthMultiple: 0,
      doublingYears: null,
      isDecline: false,
      schedule: [],
    };
  }

  let endingValue: number;
  let cagrPercent: number;

  if (mode === "solve-cagr") {
    if (inputEnding <= 0) {
      return {
        valid: false,
        error:
          "Enter an Ending Value greater than $0 (CAGR requires a positive ending value).",
        mode,
        beginningValue,
        endingValue: 0,
        cagrPercent: 0,
        years,
        totalGain: -beginningValue,
        totalGrowthPercent: -100,
        growthMultiple: 0,
        doublingYears: null,
        isDecline: true,
        schedule: [],
      };
    }
    endingValue = inputEnding;
    cagrPercent = (Math.pow(endingValue / beginningValue, 1 / years) - 1) * 100;
  } else {
    if (inputCagrPercent <= -100 || inputCagrPercent > 500) {
      return {
        valid: false,
        error:
          "Annual CAGR % must be greater than -100% and at most 500%.",
        mode,
        beginningValue,
        endingValue: 0,
        cagrPercent: inputCagrPercent,
        years,
        totalGain: 0,
        totalGrowthPercent: 0,
        growthMultiple: 0,
        doublingYears: null,
        isDecline: inputCagrPercent < 0,
        schedule: [],
      };
    }
    cagrPercent = inputCagrPercent;
    endingValue = beginningValue * Math.pow(1 + cagrPercent / 100, years);
  }

  const cagrDecimal = cagrPercent / 100;
  const totalGain = endingValue - beginningValue;
  const totalGrowthPercent = (totalGain / beginningValue) * 100;
  const growthMultiple = endingValue / beginningValue;
  const doublingYears =
    cagrDecimal > 0 ? Math.log(2) / Math.log(1 + cagrDecimal) : null;
  const schedule = buildCagrSchedule(beginningValue, cagrDecimal, years);

  return {
    valid: true,
    mode,
    beginningValue,
    endingValue,
    cagrPercent,
    years,
    totalGain,
    totalGrowthPercent,
    growthMultiple,
    doublingYears,
    isDecline: cagrPercent < 0,
    schedule,
  };
}

export function formatUsd(value: number, decimals = 2): string {
  const safe = Number.isFinite(value) ? value : 0;
  const sign = safe < 0 ? "-" : "";
  return `${sign}$${Math.abs(safe).toLocaleString("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}`;
}

export function formatSignedPercent(value: number, decimals = 2): string {
  const safe = Number.isFinite(value) ? value : 0;
  const prefix = safe > 0 ? "+" : "";
  return `${prefix}${safe.toFixed(decimals)}%`;
}

export function formatCagrSummary(result: CagrResult): string {
  const modeLabel =
    result.mode === "solve-cagr"
      ? "Beginning + Ending + Years → Solve CAGR %"
      : "Beginning + CAGR % + Years → Forecast Ending Value";
  const doublingText =
    result.doublingYears !== null
      ? `${result.doublingYears.toFixed(1)} years`
      : "N/A (non-positive CAGR)";

  const lines = [
    "CAGR Calculator Summary",
    `Mode: ${modeLabel}`,
    `Beginning Value: ${formatUsd(result.beginningValue)}`,
    `${result.mode === "project-ending" ? "Projected Ending Value" : "Ending Value"}: ${formatUsd(result.endingValue)}`,
    `Compounding Period: ${result.years} ${result.years === 1 ? "year" : "years"}`,
    `Compound Annual Growth Rate (CAGR): ${formatSignedPercent(result.cagrPercent)}`,
    `Total Dollar Growth: ${result.totalGain > 0 ? "+" : ""}${formatUsd(result.totalGain)} (${formatSignedPercent(result.totalGrowthPercent)})`,
    `Growth Multiple: ${result.growthMultiple.toFixed(2)}×`,
    `Doubling Time (Exact): ${doublingText}`,
    CAGR_DISCLAIMER,
    "https://randomtopics.app/cagr-calculator",
  ];
  return lines.join("\n");
}
