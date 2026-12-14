// Pure browser-side math for /roi-calculator (Item #1518).
// Supports dual input modes:
//   1. "final-value": Initial Investment + Final Value + Holding Period (years or months)
//   2. "net-gain": Initial Investment + Net Gain/Loss + Holding Period (years or months)
// Outputs Total ROI %, Net Profit/Loss ($), Annualized ROI %, Investment Multiple, and Holding-Period Sensitivity.

export type RoiInputMode = "final-value" | "net-gain";
export type RoiDurationUnit = "years" | "months";

export interface RoiInput {
  mode: RoiInputMode;
  initialInvestment: number;
  finalValue: number;
  netGain: number;
  duration: number;
  durationUnit: RoiDurationUnit;
}

export interface RoiHorizonRow {
  label: string;
  years: number;
  annualizedRoiPercent: number | null;
  isCurrent: boolean;
}

export interface RoiResult {
  valid: boolean;
  error?: string;
  mode: RoiInputMode;
  initialInvestment: number;
  finalValue: number;
  netGain: number;
  duration: number;
  durationUnit: RoiDurationUnit;
  holdingYears: number;
  holdingMonths: number;
  totalRoiPercent: number;
  annualizedRoiPercent: number | null;
  monthlyEquivalentPercent: number | null;
  investmentMultiple: number;
  isLoss: boolean;
  horizonTable: RoiHorizonRow[];
}

export interface RoiPreset {
  id: "stocks-sp500" | "real-estate" | "paid-ads";
  label: string;
  tagline: string;
  input: RoiInput;
}

export const ROI_DISCLAIMER =
  "For informational estimates only — not financial, investment, or tax advice.";

export const ROI_PRESETS: RoiPreset[] = [
  {
    id: "stocks-sp500",
    label: "Stocks / S&P 500",
    tagline: "$25,000 → $42,500 over 5 years (+70% ROI, 11.2% annualized)",
    input: {
      mode: "final-value",
      initialInvestment: 25000,
      finalValue: 42500,
      netGain: 17500,
      duration: 5,
      durationUnit: "years",
    },
  },
  {
    id: "real-estate",
    label: "Real Estate Deal",
    tagline: "$80,000 cash in → $124,000 out over 3 years (+55% ROI)",
    input: {
      mode: "final-value",
      initialInvestment: 80000,
      finalValue: 124000,
      netGain: 44000,
      duration: 3,
      durationUnit: "years",
    },
  },
  {
    id: "paid-ads",
    label: "Paid Ads Campaign",
    tagline: "$5,000 ad spend → $14,500 return in 3 months (2.9× ROAS)",
    input: {
      mode: "final-value",
      initialInvestment: 5000,
      finalValue: 14500,
      netGain: 9500,
      duration: 3,
      durationUnit: "months",
    },
  },
];

export const DEFAULT_ROI_INPUT: RoiInput = ROI_PRESETS[0].input;

export interface RoiBenchmarkRow {
  assetClass: string;
  typicalAnnualized: string;
  typicalHorizon: string;
  riskProfile: string;
  contextNote: string;
}

export const ROI_BENCHMARK_TABLE: RoiBenchmarkRow[] = [
  {
    assetClass: "US High-Yield Savings / T-Bills",
    typicalAnnualized: "3.5% – 5.0%",
    typicalHorizon: "0.5 – 2 years",
    riskProfile: "Very Low",
    contextNote: "FDIC-insured cash or US Treasury liquidity benchmark",
  },
  {
    assetClass: "Investment-Grade US Bonds",
    typicalAnnualized: "4.0% – 6.0%",
    typicalHorizon: "3 – 10 years",
    riskProfile: "Low – Moderate",
    contextNote: "Fixed-income ballast with lower volatility than equities",
  },
  {
    assetClass: "S&P 500 Index (Historical Nominal)",
    typicalAnnualized: "9.0% – 10.5%",
    typicalHorizon: "10+ years",
    riskProfile: "Moderate – High",
    contextNote: "Long-run US large-cap average including reinvested dividends",
  },
  {
    assetClass: "Residential Rental Real Estate",
    typicalAnnualized: "8.0% – 15.0%",
    typicalHorizon: "5 – 15 years",
    riskProfile: "Moderate – High",
    contextNote: "Combines cash-on-cash rental yield, appreciation & mortgage paydown",
  },
  {
    assetClass: "Performance Marketing / Paid Ads",
    typicalAnnualized: "100% – 300% total ROI",
    typicalHorizon: "1 – 6 months",
    riskProfile: "High / Active",
    contextNote: "Usually measured per campaign cycle (2×–4× ROAS) rather than annualized",
  },
  {
    assetClass: "Small Business / Private Equity",
    typicalAnnualized: "15.0% – 25.0%+",
    typicalHorizon: "3 – 7 years",
    riskProfile: "High / Illiquid",
    contextNote: "Requires active execution and compensates for illiquidity risk",
  },
];

const HORIZON_COMPARISON_TIERS = [
  { label: "6 Months", years: 0.5 },
  { label: "1 Year", years: 1 },
  { label: "2 Years", years: 2 },
  { label: "3 Years", years: 3 },
  { label: "5 Years", years: 5 },
  { label: "10 Years", years: 10 },
] as const;

function sanitizeFinite(value: number): number {
  return Number.isFinite(value) ? value : 0;
}

export function computeAnnualizedRoi(
  initialInvestment: number,
  finalValue: number,
  holdingYears: number,
): number | null {
  if (initialInvestment <= 0 || holdingYears <= 0) return null;
  if (finalValue < 0) return null;
  if (finalValue === 0) return -100;
  const ratio = finalValue / initialInvestment;
  const annualized = (Math.pow(ratio, 1 / holdingYears) - 1) * 100;
  return Number.isFinite(annualized) ? annualized : null;
}

export function calculateRoi(rawInput: RoiInput): RoiResult {
  const mode: RoiInputMode =
    rawInput.mode === "net-gain" ? "net-gain" : "final-value";
  const durationUnit: RoiDurationUnit =
    rawInput.durationUnit === "months" ? "months" : "years";
  const initialInvestment = sanitizeFinite(rawInput.initialInvestment);
  const duration = sanitizeFinite(rawInput.duration);
  const rawFinal = sanitizeFinite(rawInput.finalValue);
  const rawNetGain = sanitizeFinite(rawInput.netGain);

  const finalValue =
    mode === "final-value" ? rawFinal : initialInvestment + rawNetGain;
  const netGain =
    mode === "final-value" ? rawFinal - initialInvestment : rawNetGain;

  const holdingYears = durationUnit === "months" ? duration / 12 : duration;
  const holdingMonths = durationUnit === "months" ? duration : duration * 12;

  if (initialInvestment <= 0) {
    return {
      valid: false,
      error: "Enter an Initial Investment greater than $0 to calculate ROI.",
      mode,
      initialInvestment: 0,
      finalValue,
      netGain,
      duration,
      durationUnit,
      holdingYears: Math.max(0, holdingYears),
      holdingMonths: Math.max(0, holdingMonths),
      totalRoiPercent: 0,
      annualizedRoiPercent: null,
      monthlyEquivalentPercent: null,
      investmentMultiple: 0,
      isLoss: false,
      horizonTable: [],
    };
  }

  if (duration <= 0) {
    return {
      valid: false,
      error: "Enter a Holding Period greater than 0 to compute Annualized ROI.",
      mode,
      initialInvestment,
      finalValue,
      netGain,
      duration: 0,
      durationUnit,
      holdingYears: 0,
      holdingMonths: 0,
      totalRoiPercent: (netGain / initialInvestment) * 100,
      annualizedRoiPercent: null,
      monthlyEquivalentPercent: null,
      investmentMultiple: finalValue / initialInvestment,
      isLoss: netGain < 0,
      horizonTable: [],
    };
  }

  const totalRoiPercent = (netGain / initialInvestment) * 100;
  const annualizedRoiPercent = computeAnnualizedRoi(
    initialInvestment,
    finalValue,
    holdingYears,
  );
  const monthlyEquivalentPercent =
    finalValue > 0 && holdingMonths > 0
      ? (Math.pow(finalValue / initialInvestment, 1 / holdingMonths) - 1) * 100
      : finalValue === 0
        ? -100
        : null;
  const investmentMultiple = finalValue / initialInvestment;
  const isLoss = netGain < 0;

  const horizonTable: RoiHorizonRow[] = HORIZON_COMPARISON_TIERS.map(
    (tier) => ({
      label: tier.label,
      years: tier.years,
      annualizedRoiPercent: computeAnnualizedRoi(
        initialInvestment,
        finalValue,
        tier.years,
      ),
      isCurrent: Math.abs(tier.years - holdingYears) < 0.01,
    }),
  );

  return {
    valid: true,
    mode,
    initialInvestment,
    finalValue,
    netGain,
    duration,
    durationUnit,
    holdingYears,
    holdingMonths,
    totalRoiPercent,
    annualizedRoiPercent,
    monthlyEquivalentPercent,
    investmentMultiple,
    isLoss,
    horizonTable,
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

export function formatSignedPercent(value: number | null, decimals = 2): string {
  if (value === null || !Number.isFinite(value)) return "N/A";
  const prefix = value > 0 ? "+" : "";
  return `${prefix}${value.toFixed(decimals)}%`;
}

export function formatRoiSummary(result: RoiResult): string {
  const periodLabel =
    result.durationUnit === "months"
      ? `${result.duration} ${result.duration === 1 ? "month" : "months"} (${result.holdingYears.toFixed(2)} yrs)`
      : `${result.duration} ${result.duration === 1 ? "year" : "years"}`;

  const lines = [
    "ROI Calculator Summary",
    `Initial Investment: ${formatUsd(result.initialInvestment)}`,
    `Final Value: ${formatUsd(result.finalValue)}`,
    `Net Profit / Gain: ${result.netGain > 0 ? "+" : ""}${formatUsd(result.netGain)}`,
    `Holding Period: ${periodLabel}`,
    `Total ROI: ${formatSignedPercent(result.totalRoiPercent)}`,
    `Annualized ROI: ${formatSignedPercent(result.annualizedRoiPercent)}`,
    `Investment Multiple: ${result.investmentMultiple.toFixed(2)}×`,
    ROI_DISCLAIMER,
    "https://randomtopics.app/roi-calculator",
  ];
  return lines.join("\n");
}
