// Pure browser-side math for /markup-calculator (Item #1516).
// Inputs: Cost of Goods ($), Markup Percentage (%), optional Batch Quantity (default 1).
// Outputs: Selling Price ($), Profit per Unit ($), Equivalent Gross Margin (%), Price Multiplier,
// plus a live Margin vs. Markup conversion table.

export interface MarkupInput {
  cost: number;
  markupPercent: number;
  quantity?: number;
}

export interface MarkupComparisonRow {
  markupPercent: number;
  grossMarginPercent: number;
  multiplier: number;
  sellingPrice: number;
  unitProfit: number;
}

export interface MarkupResult {
  valid: boolean;
  error?: string;
  cost: number;
  markupPercent: number;
  quantity: number;
  sellingPrice: number;
  unitProfit: number;
  grossMarginPercent: number;
  priceMultiplier: number;
  totalCost: number;
  totalRevenue: number;
  totalProfit: number;
  costSharePercent: number;
  profitSharePercent: number;
  comparisonRows: MarkupComparisonRow[];
}

export interface MarkupPreset {
  id: "keystone-retail" | "wholesale-distribution" | "dtc-apparel";
  label: string;
  tagline: string;
  input: Required<MarkupInput>;
}

export const MARKUP_DISCLAIMER =
  "For informational estimates only — not accounting, tax, or financial advice.";

export const MARKUP_QUICK_CHIPS = [25, 50, 75, 100, 150, 200, 300] as const;

export const MARKUP_COMPARISON_TIERS = [
  10, 20, 25, 33.33, 50, 75, 100, 150, 200, 250, 300, 400,
] as const;

export const MARKUP_PRESETS: MarkupPreset[] = [
  {
    id: "keystone-retail",
    label: "Keystone Retail (100%)",
    tagline: "$35 wholesale + 100% markup → $70 price (50% margin)",
    input: {
      cost: 35,
      markupPercent: 100,
      quantity: 1,
    },
  },
  {
    id: "wholesale-distribution",
    label: "Wholesale Distribution (35%)",
    tagline: "$80 cost + 35% markup × 10 units → $108/unit (25.9% margin)",
    input: {
      cost: 80,
      markupPercent: 35,
      quantity: 10,
    },
  },
  {
    id: "dtc-apparel",
    label: "DTC Apparel / Beauty (250%)",
    tagline: "$18 landed cost + 250% markup → $63 price (71.4% margin)",
    input: {
      cost: 18,
      markupPercent: 250,
      quantity: 1,
    },
  },
];

export const DEFAULT_MARKUP_INPUT: Required<MarkupInput> =
  MARKUP_PRESETS[0].input;

export interface MarkupReferenceRow {
  markupLabel: string;
  marginLabel: string;
  multiplierLabel: string;
  priceOn100: string;
  profitOn100: string;
  commonUse: string;
}

export const MARKUP_VS_MARGIN_REFERENCE_TABLE: MarkupReferenceRow[] = [
  {
    markupLabel: "10%",
    marginLabel: "9.09%",
    multiplierLabel: "1.10×",
    priceOn100: "$110.00",
    profitOn100: "$10.00",
    commonUse: "High-volume commodities & electronics",
  },
  {
    markupLabel: "25%",
    marginLabel: "20.00%",
    multiplierLabel: "1.25×",
    priceOn100: "$125.00",
    profitOn100: "$25.00",
    commonUse: "Grocery staples & B2B wholesale",
  },
  {
    markupLabel: "33.33%",
    marginLabel: "25.00%",
    multiplierLabel: "1.33×",
    priceOn100: "$133.33",
    profitOn100: "$33.33",
    commonUse: "Quarter-margin trade & hardware",
  },
  {
    markupLabel: "50%",
    marginLabel: "33.33%",
    multiplierLabel: "1.50×",
    priceOn100: "$150.00",
    profitOn100: "$50.00",
    commonUse: "General consumer goods & marketplace sellers",
  },
  {
    markupLabel: "75%",
    marginLabel: "42.86%",
    multiplierLabel: "1.75×",
    priceOn100: "$175.00",
    profitOn100: "$75.00",
    commonUse: "Mid-tier specialty retail",
  },
  {
    markupLabel: "100% (Keystone)",
    marginLabel: "50.00%",
    multiplierLabel: "2.00×",
    priceOn100: "$200.00",
    profitOn100: "$100.00",
    commonUse: "Classic retail double-cost pricing",
  },
  {
    markupLabel: "150%",
    marginLabel: "60.00%",
    multiplierLabel: "2.50×",
    priceOn100: "$250.00",
    profitOn100: "$150.00",
    commonUse: "Private-label e-commerce & home goods",
  },
  {
    markupLabel: "200%",
    marginLabel: "66.67%",
    multiplierLabel: "3.00×",
    priceOn100: "$300.00",
    profitOn100: "$200.00",
    commonUse: "DTC apparel, accessories & restaurant entrées",
  },
  {
    markupLabel: "300%",
    marginLabel: "75.00%",
    multiplierLabel: "4.00×",
    priceOn100: "$400.00",
    profitOn100: "$300.00",
    commonUse: "Luxury cosmetics, coffee & specialty beverages",
  },
  {
    markupLabel: "400%",
    marginLabel: "80.00%",
    multiplierLabel: "5.00×",
    priceOn100: "$500.00",
    profitOn100: "$400.00",
    commonUse: "Premium digital goods & boutique luxury",
  },
];

function sanitizeNumber(value: number): number {
  return Number.isFinite(value) ? value : 0;
}

export function markupToGrossMargin(markupPercent: number): number {
  const m = sanitizeNumber(markupPercent);
  if (m <= -100) return 0;
  return (m / (100 + m)) * 100;
}

export function buildMarkupComparisonTable(cost: number): MarkupComparisonRow[] {
  const safeCost = Math.max(0, sanitizeNumber(cost));
  return MARKUP_COMPARISON_TIERS.map((markupPercent) => {
    const multiplier = 1 + markupPercent / 100;
    const sellingPrice = safeCost * multiplier;
    const unitProfit = sellingPrice - safeCost;
    const grossMarginPercent = markupToGrossMargin(markupPercent);
    return {
      markupPercent,
      grossMarginPercent,
      multiplier,
      sellingPrice,
      unitProfit,
    };
  });
}

export function calculateMarkup(rawInput: MarkupInput): MarkupResult {
  const cost = sanitizeNumber(rawInput.cost);
  const markupPercent = sanitizeNumber(rawInput.markupPercent);
  const quantity = Math.max(1, Math.floor(sanitizeNumber(rawInput.quantity ?? 1)));

  if (cost <= 0) {
    return {
      valid: false,
      error: "Enter a unit Cost greater than $0 to calculate selling price and markup.",
      cost: 0,
      markupPercent,
      quantity,
      sellingPrice: 0,
      unitProfit: 0,
      grossMarginPercent: 0,
      priceMultiplier: 1 + Math.max(0, markupPercent) / 100,
      totalCost: 0,
      totalRevenue: 0,
      totalProfit: 0,
      costSharePercent: 0,
      profitSharePercent: 0,
      comparisonRows: buildMarkupComparisonTable(0),
    };
  }

  if (markupPercent < 0) {
    return {
      valid: false,
      error: "Markup % must be 0% or higher.",
      cost,
      markupPercent,
      quantity,
      sellingPrice: cost,
      unitProfit: 0,
      grossMarginPercent: 0,
      priceMultiplier: 1,
      totalCost: cost * quantity,
      totalRevenue: cost * quantity,
      totalProfit: 0,
      costSharePercent: 100,
      profitSharePercent: 0,
      comparisonRows: buildMarkupComparisonTable(cost),
    };
  }

  const priceMultiplier = 1 + markupPercent / 100;
  const unitProfit = cost * (markupPercent / 100);
  const sellingPrice = cost + unitProfit;
  const grossMarginPercent =
    sellingPrice > 0 ? (unitProfit / sellingPrice) * 100 : 0;
  const totalCost = cost * quantity;
  const totalRevenue = sellingPrice * quantity;
  const totalProfit = unitProfit * quantity;
  const profitSharePercent = Math.min(100, Math.max(0, grossMarginPercent));
  const costSharePercent = Math.max(0, 100 - profitSharePercent);

  return {
    valid: true,
    cost,
    markupPercent,
    quantity,
    sellingPrice,
    unitProfit,
    grossMarginPercent,
    priceMultiplier,
    totalCost,
    totalRevenue,
    totalProfit,
    costSharePercent,
    profitSharePercent,
    comparisonRows: buildMarkupComparisonTable(cost),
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

export function formatMarkupSummary(result: MarkupResult): string {
  const lines = [
    "Markup Calculator Summary",
    `Unit Cost: ${formatUsd(result.cost)}`,
    `Markup Percentage: ${formatPercent(result.markupPercent)} (${result.priceMultiplier.toFixed(2)}× multiplier)`,
    `Selling Price: ${formatUsd(result.sellingPrice)}`,
    `Profit per Unit: ${formatUsd(result.unitProfit)}`,
    `Equivalent Gross Margin: ${formatPercent(result.grossMarginPercent)}`,
  ];
  if (result.quantity > 1) {
    lines.push(
      `Batch (${result.quantity.toLocaleString("en-US")} units): Cost ${formatUsd(result.totalCost)} → Revenue ${formatUsd(result.totalRevenue)} | Total Profit ${formatUsd(result.totalProfit)}`,
    );
  }
  lines.push(MARKUP_DISCLAIMER);
  lines.push("https://randomtopics.app/markup-calculator");
  return lines.join("\n");
}
