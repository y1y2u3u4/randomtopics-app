// Pure browser-side math for /break-even-calculator (Item #1516).
// Inputs: Monthly Fixed Costs ($), Selling Price per Unit ($), Variable Cost per Unit ($),
//         and optional Target Monthly Profit ($).
// Outputs: Contribution Margin ($), Contribution Margin Ratio (%), Break-Even Units (exact + ceil),
//          Break-Even Revenue ($), Target Profit Units & Revenue, sensitivity table & SVG chart coordinates.

export interface BreakEvenInput {
  fixedCosts: number;
  sellingPrice: number;
  variableCost: number;
  targetProfit: number;
}

export interface BreakEvenSensitivityRow {
  id: string;
  label: string;
  units: number;
  revenue: number;
  variableCosts: number;
  totalCosts: number;
  netProfit: number;
  isBreakEven?: boolean;
  isTargetProfit?: boolean;
}

export interface BreakEvenResult {
  valid: boolean;
  error?: string;
  fixedCosts: number;
  sellingPrice: number;
  variableCost: number;
  targetProfit: number;
  contributionMargin: number;
  contributionMarginRatioPercent: number;
  breakEvenUnitsExact: number;
  breakEvenUnits: number;
  breakEvenRevenue: number;
  breakEvenRevenueAtWholeUnits: number;
  targetProfitUnitsExact: number;
  targetProfitUnits: number;
  targetProfitRevenue: number;
  extraUnitsForTargetProfit: number;
  chartMaxUnits: number;
  chartMaxDollars: number;
  sensitivityRows: BreakEvenSensitivityRow[];
}

export interface BreakEvenPreset {
  id: "coffee-shop" | "ecommerce-store" | "b2b-saas";
  label: string;
  unitLabel: string;
  tagline: string;
  input: BreakEvenInput;
}

export const BREAK_EVEN_DISCLAIMER =
  "For informational estimates only — not accounting, tax, or financial advice.";

export const BREAK_EVEN_PRESETS: BreakEvenPreset[] = [
  {
    id: "coffee-shop",
    label: "Coffee Shop",
    unitLabel: "cups",
    tagline: "$12k fixed/mo · $6.50 cup · $1.80 variable · $6k profit goal",
    input: {
      fixedCosts: 12000,
      sellingPrice: 6.5,
      variableCost: 1.8,
      targetProfit: 6000,
    },
  },
  {
    id: "ecommerce-store",
    label: "E-Commerce Store",
    unitLabel: "orders",
    tagline: "$6.5k fixed/mo · $58 order · $24 COGS+ship · $10k profit goal",
    input: {
      fixedCosts: 6500,
      sellingPrice: 58,
      variableCost: 24,
      targetProfit: 10000,
    },
  },
  {
    id: "b2b-saas",
    label: "SaaS Startup",
    unitLabel: "subscribers",
    tagline: "$18k fixed/mo · $79/mo seat · $9 variable · $15k profit goal",
    input: {
      fixedCosts: 18000,
      sellingPrice: 79,
      variableCost: 9,
      targetProfit: 15000,
    },
  },
];

export const DEFAULT_BREAK_EVEN_INPUT: BreakEvenInput =
  BREAK_EVEN_PRESETS[0].input;

export interface BreakEvenBenchmarkRow {
  businessModel: string;
  fixedCosts: string;
  pricePerUnit: string;
  variableCost: string;
  cmRatio: string;
  breakEvenOutput: string;
}

export const BREAK_EVEN_BENCHMARK_TABLE: BreakEvenBenchmarkRow[] = [
  {
    businessModel: "Coffee Shop / Café",
    fixedCosts: "$12,000 / mo",
    pricePerUnit: "$6.50 / cup",
    variableCost: "$1.80 / cup",
    cmRatio: "72.3%",
    breakEvenOutput: "2,554 cups ($16,596/mo)",
  },
  {
    businessModel: "E-Commerce DTC Store",
    fixedCosts: "$6,500 / mo",
    pricePerUnit: "$58.00 / order",
    variableCost: "$24.00 / order",
    cmRatio: "58.6%",
    breakEvenOutput: "192 orders ($11,088/mo)",
  },
  {
    businessModel: "B2B SaaS Subscription",
    fixedCosts: "$18,000 / mo",
    pricePerUnit: "$79.00 / mo",
    variableCost: "$9.00 / mo",
    cmRatio: "88.6%",
    breakEvenOutput: "258 seats ($20,314/mo)",
  },
  {
    businessModel: "Boutique Fitness Studio",
    fixedCosts: "$14,000 / mo",
    pricePerUnit: "$160.00 / member",
    variableCost: "$20.00 / member",
    cmRatio: "87.5%",
    breakEvenOutput: "100 members ($16,000/mo)",
  },
  {
    businessModel: "Boutique Agency / Retainer",
    fixedCosts: "$24,000 / mo",
    pricePerUnit: "$3,500 / client",
    variableCost: "$1,100 / client",
    cmRatio: "68.6%",
    breakEvenOutput: "10 clients ($35,000/mo)",
  },
  {
    businessModel: "Food Truck / Fast Casual",
    fixedCosts: "$5,200 / mo",
    pricePerUnit: "$14.00 / meal",
    variableCost: "$4.90 / meal",
    cmRatio: "65.0%",
    breakEvenOutput: "572 meals ($8,000/mo)",
  },
];

function sanitizeNumber(value: number): number {
  return Number.isFinite(value) ? value : 0;
}

export function calculateBreakEven(rawInput: BreakEvenInput): BreakEvenResult {
  const fixedCosts = sanitizeNumber(rawInput.fixedCosts);
  const sellingPrice = sanitizeNumber(rawInput.sellingPrice);
  const variableCost = sanitizeNumber(rawInput.variableCost);
  const targetProfit = Math.max(0, sanitizeNumber(rawInput.targetProfit));

  const contributionMargin = sellingPrice - variableCost;
  const contributionMarginRatioPercent =
    sellingPrice > 0 ? (contributionMargin / sellingPrice) * 100 : 0;

  if (fixedCosts < 0 || variableCost < 0) {
    return {
      valid: false,
      error: "Fixed Costs and Variable Cost per Unit cannot be negative.",
      fixedCosts: Math.max(0, fixedCosts),
      sellingPrice: Math.max(0, sellingPrice),
      variableCost: Math.max(0, variableCost),
      targetProfit,
      contributionMargin,
      contributionMarginRatioPercent,
      breakEvenUnitsExact: 0,
      breakEvenUnits: 0,
      breakEvenRevenue: 0,
      breakEvenRevenueAtWholeUnits: 0,
      targetProfitUnitsExact: 0,
      targetProfitUnits: 0,
      targetProfitRevenue: 0,
      extraUnitsForTargetProfit: 0,
      chartMaxUnits: 100,
      chartMaxDollars: 1000,
      sensitivityRows: [],
    };
  }

  if (sellingPrice <= 0) {
    return {
      valid: false,
      error: "Enter a Selling Price per Unit greater than $0.",
      fixedCosts,
      sellingPrice: 0,
      variableCost,
      targetProfit,
      contributionMargin,
      contributionMarginRatioPercent: 0,
      breakEvenUnitsExact: 0,
      breakEvenUnits: 0,
      breakEvenRevenue: 0,
      breakEvenRevenueAtWholeUnits: 0,
      targetProfitUnitsExact: 0,
      targetProfitUnits: 0,
      targetProfitRevenue: 0,
      extraUnitsForTargetProfit: 0,
      chartMaxUnits: 100,
      chartMaxDollars: 1000,
      sensitivityRows: [],
    };
  }

  if (contributionMargin <= 0) {
    return {
      valid: false,
      error:
        "Selling Price per Unit must exceed Variable Cost per Unit (positive Contribution Margin) to ever break even.",
      fixedCosts,
      sellingPrice,
      variableCost,
      targetProfit,
      contributionMargin,
      contributionMarginRatioPercent,
      breakEvenUnitsExact: 0,
      breakEvenUnits: 0,
      breakEvenRevenue: 0,
      breakEvenRevenueAtWholeUnits: 0,
      targetProfitUnitsExact: 0,
      targetProfitUnits: 0,
      targetProfitRevenue: 0,
      extraUnitsForTargetProfit: 0,
      chartMaxUnits: 100,
      chartMaxDollars: Math.max(1000, fixedCosts * 2),
      sensitivityRows: [],
    };
  }

  const breakEvenUnitsExact = fixedCosts / contributionMargin;
  const breakEvenUnits = Math.ceil(breakEvenUnitsExact);
  const breakEvenRevenue = breakEvenUnitsExact * sellingPrice;
  const breakEvenRevenueAtWholeUnits = breakEvenUnits * sellingPrice;

  const targetProfitUnitsExact = (fixedCosts + targetProfit) / contributionMargin;
  const targetProfitUnits = Math.ceil(targetProfitUnitsExact);
  const targetProfitRevenue = targetProfitUnitsExact * sellingPrice;
  const extraUnitsForTargetProfit = Math.max(
    0,
    targetProfitUnitsExact - breakEvenUnitsExact,
  );

  const buildRow = (
    id: string,
    label: string,
    units: number,
    flags?: { isBreakEven?: boolean; isTargetProfit?: boolean },
  ): BreakEvenSensitivityRow => {
    const safeUnits = Math.max(0, units);
    const revenue = safeUnits * sellingPrice;
    const varTotal = safeUnits * variableCost;
    const totalCosts = fixedCosts + varTotal;
    const netProfit = revenue - totalCosts;
    return {
      id,
      label,
      units: safeUnits,
      revenue,
      variableCosts: varTotal,
      totalCosts,
      netProfit,
      isBreakEven: flags?.isBreakEven,
      isTargetProfit: flags?.isTargetProfit,
    };
  };

  const baseScale = breakEvenUnitsExact > 0 ? breakEvenUnitsExact : Math.max(10, targetProfitUnitsExact);
  const rows: BreakEvenSensitivityRow[] = [
    buildRow("p50", "50% of Break-Even", Math.round(baseScale * 0.5)),
    buildRow("p75", "75% of Break-Even", Math.round(baseScale * 0.75)),
    buildRow("bep", "100% Break-Even Point", breakEvenUnits, { isBreakEven: true }),
    buildRow("p125", "125% of Break-Even", Math.round(baseScale * 1.25)),
    buildRow("p150", "150% of Break-Even", Math.round(baseScale * 1.5)),
  ];

  if (targetProfit > 0) {
    rows.push(
      buildRow("target", "Target Profit Volume", targetProfitUnits, {
        isTargetProfit: true,
      }),
    );
  }

  // Sort by units ascending so the sensitivity table reads smoothly from loss to profit.
  rows.sort((a, b) => a.units - b.units);

  const chartMaxUnits = Math.max(
    10,
    Math.ceil(Math.max(breakEvenUnitsExact * 1.65, targetProfitUnitsExact * 1.18)),
  );
  const maxRevAtChartEnd = chartMaxUnits * sellingPrice;
  const maxCostAtChartEnd = fixedCosts + chartMaxUnits * variableCost;
  const chartMaxDollars = Math.max(
    100,
    Math.max(maxRevAtChartEnd, maxCostAtChartEnd) * 1.08,
  );

  return {
    valid: true,
    fixedCosts,
    sellingPrice,
    variableCost,
    targetProfit,
    contributionMargin,
    contributionMarginRatioPercent,
    breakEvenUnitsExact,
    breakEvenUnits,
    breakEvenRevenue,
    breakEvenRevenueAtWholeUnits,
    targetProfitUnitsExact,
    targetProfitUnits,
    targetProfitRevenue,
    extraUnitsForTargetProfit,
    chartMaxUnits,
    chartMaxDollars,
    sensitivityRows: rows,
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

export function formatWholeUsd(value: number): string {
  return formatUsd(value, 0);
}

export function formatPercent(value: number, decimals = 1): string {
  const safe = Number.isFinite(value) ? value : 0;
  return `${safe.toFixed(decimals)}%`;
}

export function formatBreakEvenSummary(
  result: BreakEvenResult,
  unitLabel = "units",
): string {
  const lines = [
    "Break-Even Point Calculator Summary",
    `Monthly Fixed Costs: ${formatUsd(result.fixedCosts)}`,
    `Selling Price per Unit: ${formatUsd(result.sellingPrice)}`,
    `Variable Cost per Unit: ${formatUsd(result.variableCost)}`,
    `Contribution Margin: ${formatUsd(result.contributionMargin)} / unit (${formatPercent(result.contributionMarginRatioPercent)} CM Ratio)`,
    `Break-Even Volume: ${result.breakEvenUnits.toLocaleString("en-US")} ${unitLabel} (${result.breakEvenUnitsExact.toFixed(2)} exact)`,
    `Break-Even Revenue: ${formatUsd(result.breakEvenRevenue)} / month`,
  ];
  if (result.targetProfit > 0) {
    lines.push(
      `Target Profit Goal (${formatUsd(result.targetProfit)}/mo): ${result.targetProfitUnits.toLocaleString("en-US")} ${unitLabel} (${formatUsd(result.targetProfitRevenue)} revenue)`,
    );
  }
  lines.push(BREAK_EVEN_DISCLAIMER);
  lines.push("https://randomtopics.app/break-even-calculator");
  return lines.join("\n");
}
