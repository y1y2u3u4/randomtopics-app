// Pure browser-side math for /profit-margin-calculator (Item #1516).
// Supports dual modes:
//   1. "cost-price": Cost + Selling Price -> Gross Margin %, Gross Profit ($), Markup %, Multiplier
//   2. "cost-margin": Cost + Target Gross Margin % -> Suggested Selling Price, Gross Profit ($), Markup %

export type ProfitMarginMode = "cost-price" | "cost-margin";

export interface ProfitMarginInput {
  mode: ProfitMarginMode;
  cost: number;
  sellingPrice: number;
  targetMarginPercent: number;
}

export interface ProfitMarginLadderRow {
  marginPercent: number;
  sellingPrice: number;
  grossProfit: number;
  markupPercent: number;
  multiplier: number;
}

export interface ProfitMarginResult {
  valid: boolean;
  error?: string;
  mode: ProfitMarginMode;
  cost: number;
  sellingPrice: number;
  grossProfit: number;
  grossMarginPercent: number;
  markupPercent: number | null;
  priceMultiplier: number | null;
  costSharePercent: number;
  profitSharePercent: number;
  isLoss: boolean;
  ladder: ProfitMarginLadderRow[];
}

export interface ProfitMarginPreset {
  id: "ecommerce-dtc" | "b2b-saas" | "retail-keystone";
  label: string;
  tagline: string;
  input: ProfitMarginInput;
}

export const PROFIT_MARGIN_DISCLAIMER =
  "For informational estimates only — not accounting, tax, or financial advice.";

export const PROFIT_MARGIN_LADDER_TIERS = [
  10, 20, 25, 30, 35, 40, 50, 60, 70, 75, 80,
] as const;

export const PROFIT_MARGIN_PRESETS: ProfitMarginPreset[] = [
  {
    id: "ecommerce-dtc",
    label: "E-Commerce DTC",
    tagline: "$22 COGS → $65 retail price (~66% gross margin)",
    input: {
      mode: "cost-price",
      cost: 22,
      sellingPrice: 65,
      targetMarginPercent: 66.15,
    },
  },
  {
    id: "b2b-saas",
    label: "B2B SaaS Plan",
    tagline: "$12 infra/seat → $99/mo subscription (~88% margin)",
    input: {
      mode: "cost-price",
      cost: 12,
      sellingPrice: 99,
      targetMarginPercent: 87.88,
    },
  },
  {
    id: "retail-keystone",
    label: "Brick & Mortar Retail",
    tagline: "$40 wholesale → $80 keystone price (50% margin)",
    input: {
      mode: "cost-price",
      cost: 40,
      sellingPrice: 80,
      targetMarginPercent: 50,
    },
  },
];

export const DEFAULT_PROFIT_MARGIN_INPUT: ProfitMarginInput =
  PROFIT_MARGIN_PRESETS[0].input;

export interface ProfitMarginIndustryRow {
  industry: string;
  typicalMargin: string;
  typicalMarkup: string;
  priceOn100Cost: string;
  pricingNote: string;
}

export const PROFIT_MARGIN_INDUSTRY_TABLE: ProfitMarginIndustryRow[] = [
  {
    industry: "Grocery & Supermarkets",
    typicalMargin: "20% – 30%",
    typicalMarkup: "25% – 43%",
    priceOn100Cost: "$125 – $143",
    pricingNote: "High inventory turnover offsets thin unit margins",
  },
  {
    industry: "Wholesale & Distribution",
    typicalMargin: "20% – 35%",
    typicalMarkup: "25% – 54%",
    priceOn100Cost: "$125 – $154",
    pricingNote: "B2B volume contracts with lower marketing overhead",
  },
  {
    industry: "Brick-and-Mortar Retail",
    typicalMargin: "45% – 55%",
    typicalMarkup: "82% – 122%",
    priceOn100Cost: "$182 – $222",
    pricingNote: "Keystone pricing (50% margin = 100% markup) is the classic benchmark",
  },
  {
    industry: "E-Commerce DTC Brands",
    typicalMargin: "55% – 70%",
    typicalMarkup: "122% – 233%",
    priceOn100Cost: "$222 – $333",
    pricingNote: "Absorbs paid acquisition (CAC), shipping & return rates",
  },
  {
    industry: "Restaurants & Cafés (Food/Drink)",
    typicalMargin: "65% – 75%",
    typicalMarkup: "186% – 300%",
    priceOn100Cost: "$286 – $400",
    pricingNote: "High gross margin covers rent, kitchen labor & spoilage",
  },
  {
    industry: "B2B SaaS & Digital Products",
    typicalMargin: "75% – 90%",
    typicalMarkup: "300% – 900%",
    priceOn100Cost: "$400 – $1,000",
    pricingNote: "Low marginal hosting/support cost per incremental seat",
  },
];

function sanitizeNumber(value: number): number {
  return Number.isFinite(value) ? value : 0;
}

export function buildProfitMarginLadder(cost: number): ProfitMarginLadderRow[] {
  const safeCost = Math.max(0, sanitizeNumber(cost));
  return PROFIT_MARGIN_LADDER_TIERS.map((marginPercent) => {
    const divisor = 1 - marginPercent / 100;
    const sellingPrice = safeCost > 0 ? safeCost / divisor : 0;
    const grossProfit = sellingPrice - safeCost;
    const markupPercent = (marginPercent / (100 - marginPercent)) * 100;
    const multiplier = 1 / divisor;
    return {
      marginPercent,
      sellingPrice,
      grossProfit,
      markupPercent,
      multiplier,
    };
  });
}

export function calculateProfitMargin(
  rawInput: ProfitMarginInput,
): ProfitMarginResult {
  const mode: ProfitMarginMode =
    rawInput.mode === "cost-margin" ? "cost-margin" : "cost-price";
  const cost = sanitizeNumber(rawInput.cost);
  const inputPrice = sanitizeNumber(rawInput.sellingPrice);
  const targetMargin = sanitizeNumber(rawInput.targetMarginPercent);

  if (cost < 0) {
    return {
      valid: false,
      error: "Cost cannot be negative.",
      mode,
      cost: 0,
      sellingPrice: 0,
      grossProfit: 0,
      grossMarginPercent: 0,
      markupPercent: null,
      priceMultiplier: null,
      costSharePercent: 0,
      profitSharePercent: 0,
      isLoss: false,
      ladder: buildProfitMarginLadder(0),
    };
  }

  if (mode === "cost-price") {
    if (inputPrice <= 0) {
      return {
        valid: false,
        error: "Enter a Selling Price greater than $0 to compute gross margin.",
        mode,
        cost,
        sellingPrice: 0,
        grossProfit: -cost,
        grossMarginPercent: 0,
        markupPercent: null,
        priceMultiplier: null,
        costSharePercent: 100,
        profitSharePercent: 0,
        isLoss: cost > 0,
        ladder: buildProfitMarginLadder(cost),
      };
    }

    const grossProfit = inputPrice - cost;
    const grossMarginPercent = (grossProfit / inputPrice) * 100;
    const markupPercent = cost > 0 ? (grossProfit / cost) * 100 : null;
    const priceMultiplier = cost > 0 ? inputPrice / cost : null;
    const isLoss = grossProfit < 0;
    const costSharePercent = isLoss
      ? 100
      : Math.min(100, Math.max(0, (cost / inputPrice) * 100));
    const profitSharePercent = isLoss
      ? 0
      : Math.min(100, Math.max(0, 100 - costSharePercent));

    return {
      valid: true,
      mode,
      cost,
      sellingPrice: inputPrice,
      grossProfit,
      grossMarginPercent,
      markupPercent,
      priceMultiplier,
      costSharePercent,
      profitSharePercent,
      isLoss,
      ladder: buildProfitMarginLadder(cost),
    };
  }

  // Mode: "cost-margin" (reverse-calculate Suggested Selling Price from Cost + Target Gross Margin %)
  if (cost <= 0) {
    return {
      valid: false,
      error:
        "Enter a unit Cost greater than $0 to calculate a suggested selling price.",
      mode,
      cost: 0,
      sellingPrice: 0,
      grossProfit: 0,
      grossMarginPercent: targetMargin,
      markupPercent: null,
      priceMultiplier: null,
      costSharePercent: 0,
      profitSharePercent: 0,
      isLoss: false,
      ladder: buildProfitMarginLadder(0),
    };
  }

  if (targetMargin < 0 || targetMargin >= 100) {
    return {
      valid: false,
      error:
        "Target Gross Margin % must be at least 0% and strictly below 100% (a 100% margin is unreachable when cost > $0).",
      mode,
      cost,
      sellingPrice: 0,
      grossProfit: 0,
      grossMarginPercent: targetMargin,
      markupPercent: null,
      priceMultiplier: null,
      costSharePercent: 100,
      profitSharePercent: 0,
      isLoss: false,
      ladder: buildProfitMarginLadder(cost),
    };
  }

  const divisor = 1 - targetMargin / 100;
  const sellingPrice = cost / divisor;
  const grossProfit = sellingPrice - cost;
  const markupPercent = (grossProfit / cost) * 100;
  const priceMultiplier = sellingPrice / cost;
  const costSharePercent = Math.min(100, Math.max(0, 100 - targetMargin));
  const profitSharePercent = Math.min(100, Math.max(0, targetMargin));

  return {
    valid: true,
    mode,
    cost,
    sellingPrice,
    grossProfit,
    grossMarginPercent: targetMargin,
    markupPercent,
    priceMultiplier,
    costSharePercent,
    profitSharePercent,
    isLoss: false,
    ladder: buildProfitMarginLadder(cost),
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

export function formatPercent(value: number, decimals = 2): string {
  const safe = Number.isFinite(value) ? value : 0;
  return `${safe.toFixed(decimals)}%`;
}

export function formatProfitMarginSummary(result: ProfitMarginResult): string {
  const modeLabel =
    result.mode === "cost-price"
      ? "Cost + Selling Price → Gross Margin"
      : "Cost + Target Margin % → Suggested Selling Price";
  const markupText =
    result.markupPercent === null ? "N/A (Cost = $0)" : formatPercent(result.markupPercent);
  const multiplierText =
    result.priceMultiplier === null ? "N/A" : `${result.priceMultiplier.toFixed(2)}×`;

  const lines = [
    "Profit Margin Calculator Summary",
    `Mode: ${modeLabel}`,
    `Cost of Goods (COGS): ${formatUsd(result.cost)}`,
    `${result.mode === "cost-margin" ? "Suggested Selling Price" : "Selling Price"}: ${formatUsd(result.sellingPrice)}`,
    `Gross Profit per Unit: ${formatUsd(result.grossProfit)}`,
    `Gross Profit Margin: ${formatPercent(result.grossMarginPercent)}`,
    `Equivalent Markup: ${markupText}`,
    `Price Multiplier: ${multiplierText}`,
    PROFIT_MARGIN_DISCLAIMER,
    "https://randomtopics.app/profit-margin-calculator",
  ];
  return lines.join("\n");
}
