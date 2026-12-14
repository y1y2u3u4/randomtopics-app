export type FilingStatus = "single" | "married-joint" | "head-of-household";
export type HoldingPeriod = "long-term" | "short-term";

export interface CapitalGainsInput {
  buyPrice: number;
  sellPrice: number;
  holdingPeriod: HoldingPeriod;
  filingStatus: FilingStatus;
  taxableAnnualIncome: number;
  includeNiit: boolean;
}

export interface TaxBracketSlice {
  ratePercent: number;
  taxableAmount: number;
  taxAmount: number;
  bracketRangeLabel: string;
}

export interface CapitalGainsBreakdown {
  holdingPeriod: HoldingPeriod;
  baseFederalTax: number;
  niitTax: number;
  totalFederalTax: number;
  effectiveTaxRatePercent: number;
  marginalRatePercent: number;
  netProfitAfterTax: number;
  netProceedsAfterTax: number;
  slices: TaxBracketSlice[];
}

export interface CapitalGainsResult {
  valid: boolean;
  error?: string;
  buyPrice: number;
  sellPrice: number;
  holdingPeriod: HoldingPeriod;
  filingStatus: FilingStatus;
  taxableAnnualIncome: number;
  includeNiit: boolean;
  capitalGain: number;
  isLoss: boolean;
  returnPercent: number;
  selected: CapitalGainsBreakdown;
  shortTerm: CapitalGainsBreakdown;
  longTerm: CapitalGainsBreakdown;
  /** Dollars saved by holding >= 1 year instead of < 1 year */
  longTermTaxSavings: number;
  niitThreshold: number;
  niitApplies: boolean;
}

export interface CapitalGainsPreset {
  id: "etf-long-term" | "short-term-swing" | "mfj-large-sale";
  label: string;
  tagline: string;
  input: CapitalGainsInput;
}

export interface BracketBoundary {
  ratePercent: number;
  min: number;
  max: number; // Infinity for top bracket
}

export const FILING_STATUS_LABELS: Record<FilingStatus, string> = {
  single: "Single",
  "married-joint": "Married Filing Jointly",
  "head-of-household": "Head of Household",
};

export const CAPITAL_GAINS_DISCLAIMER =
  "For informational estimates only (2026 US federal tax brackets) — not tax, legal, or financial advice. Excludes state/local capital gains taxes, AMT, collectibles 28% rate, Section 1250 recapture, and wash-sale adjustments.";

/**
 * 2026 US Federal Long-Term Capital Gains Tax Brackets (Taxable Income).
 * Indexed for 2026 under IRS Rev. Proc. 2025-32.
 */
export const FEDERAL_2026_LTCG_BRACKETS: Record<FilingStatus, BracketBoundary[]> = {
  single: [
    { ratePercent: 0, min: 0, max: 49450 },
    { ratePercent: 15, min: 49450, max: 545500 },
    { ratePercent: 20, min: 545500, max: Number.POSITIVE_INFINITY },
  ],
  "married-joint": [
    { ratePercent: 0, min: 0, max: 98900 },
    { ratePercent: 15, min: 98900, max: 613700 },
    { ratePercent: 20, min: 613700, max: Number.POSITIVE_INFINITY },
  ],
  "head-of-household": [
    { ratePercent: 0, min: 0, max: 66200 },
    { ratePercent: 15, min: 66200, max: 579600 },
    { ratePercent: 20, min: 579600, max: Number.POSITIVE_INFINITY },
  ],
};

/**
 * 2026 US Federal Ordinary Income Tax Brackets (used for Short-Term Capital Gains < 1 year).
 * Indexed for 2026 under IRS Rev. Proc. 2025-32.
 */
export const FEDERAL_2026_ORDINARY_BRACKETS: Record<
  FilingStatus,
  BracketBoundary[]
> = {
  single: [
    { ratePercent: 10, min: 0, max: 12400 },
    { ratePercent: 12, min: 12400, max: 50400 },
    { ratePercent: 22, min: 50400, max: 105700 },
    { ratePercent: 24, min: 105700, max: 201775 },
    { ratePercent: 32, min: 201775, max: 256225 },
    { ratePercent: 35, min: 256225, max: 640600 },
    { ratePercent: 37, min: 640600, max: Number.POSITIVE_INFINITY },
  ],
  "married-joint": [
    { ratePercent: 10, min: 0, max: 24800 },
    { ratePercent: 12, min: 24800, max: 100800 },
    { ratePercent: 22, min: 100800, max: 211400 },
    { ratePercent: 24, min: 211400, max: 403550 },
    { ratePercent: 32, min: 403550, max: 512450 },
    { ratePercent: 35, min: 512450, max: 768700 },
    { ratePercent: 37, min: 768700, max: Number.POSITIVE_INFINITY },
  ],
  "head-of-household": [
    { ratePercent: 10, min: 0, max: 17700 },
    { ratePercent: 12, min: 17700, max: 67450 },
    { ratePercent: 22, min: 67450, max: 105700 },
    { ratePercent: 24, min: 105700, max: 201750 },
    { ratePercent: 32, min: 201750, max: 256200 },
    { ratePercent: 35, min: 256200, max: 640600 },
    { ratePercent: 37, min: 640600, max: Number.POSITIVE_INFINITY },
  ],
};

/** Statutory Net Investment Income Tax (NIIT) 3.8% thresholds (IRC §1411, unindexed) */
export const NIIT_THRESHOLDS: Record<FilingStatus, number> = {
  single: 200000,
  "married-joint": 250000,
  "head-of-household": 200000,
};

export const CAPITAL_GAINS_PRESETS: CapitalGainsPreset[] = [
  {
    id: "etf-long-term",
    label: "Long-Term ETF Sale",
    tagline: "Single · $25k → $45k · ≥1 yr · $85k income",
    input: {
      buyPrice: 25000,
      sellPrice: 45000,
      holdingPeriod: "long-term",
      filingStatus: "single",
      taxableAnnualIncome: 85000,
      includeNiit: false,
    },
  },
  {
    id: "short-term-swing",
    label: "Short-Term Stock Trade",
    tagline: "Single · $15k → $27k · <1 yr · $95k income",
    input: {
      buyPrice: 15000,
      sellPrice: 27000,
      holdingPeriod: "short-term",
      filingStatus: "single",
      taxableAnnualIncome: 95000,
      includeNiit: false,
    },
  },
  {
    id: "mfj-large-sale",
    label: "Married Joint Sale",
    tagline: "MFJ · $120k → $240k · ≥1 yr · $180k income",
    input: {
      buyPrice: 120000,
      sellPrice: 240000,
      holdingPeriod: "long-term",
      filingStatus: "married-joint",
      taxableAnnualIncome: 180000,
      includeNiit: true,
    },
  },
];

export const DEFAULT_CAPITAL_GAINS_INPUT: CapitalGainsInput =
  CAPITAL_GAINS_PRESETS[0].input;

function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

export function formatUsd(amount: number, decimals = 0): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(safe);
}

export function formatPercent(value: number, decimals = 2): string {
  const safe = Number.isFinite(value) ? value : 0;
  return `${safe.toFixed(decimals)}%`;
}

function formatBracketRange(b: BracketBoundary): string {
  if (!Number.isFinite(b.max)) return `Over ${formatUsd(b.min)}`;
  return `${formatUsd(b.min)} – ${formatUsd(b.max)}`;
}

function computeStackedTax(
  gain: number,
  sellPrice: number,
  taxableAnnualIncome: number,
  filingStatus: FilingStatus,
  holdingPeriod: HoldingPeriod,
  includeNiit: boolean,
): CapitalGainsBreakdown {
  if (gain <= 0) {
    return {
      holdingPeriod,
      baseFederalTax: 0,
      niitTax: 0,
      totalFederalTax: 0,
      effectiveTaxRatePercent: 0,
      marginalRatePercent: 0,
      netProfitAfterTax: round2(gain),
      netProceedsAfterTax: round2(sellPrice),
      slices: [],
    };
  }

  const brackets =
    holdingPeriod === "long-term"
      ? FEDERAL_2026_LTCG_BRACKETS[filingStatus]
      : FEDERAL_2026_ORDINARY_BRACKETS[filingStatus];

  const startIncome = Math.max(0, taxableAnnualIncome);
  const endIncome = startIncome + gain;

  const slices: TaxBracketSlice[] = [];
  let baseFederalTax = 0;
  let marginalRatePercent = 0;

  for (const b of brackets) {
    if (endIncome <= b.min) break;
    if (startIncome >= b.max) continue;
    const overlapStart = Math.max(startIncome, b.min);
    const overlapEnd = Math.min(endIncome, b.max);
    const taxableAmount = round2(Math.max(0, overlapEnd - overlapStart));
    if (taxableAmount <= 0) continue;
    const taxAmount = round2(taxableAmount * (b.ratePercent / 100));
    baseFederalTax += taxAmount;
    marginalRatePercent = b.ratePercent;
    slices.push({
      ratePercent: b.ratePercent,
      taxableAmount,
      taxAmount,
      bracketRangeLabel: formatBracketRange(b),
    });
  }

  baseFederalTax = round2(baseFederalTax);

  // 3.8% NIIT applies to lesser of (net investment income = gain) or (excess over NIIT threshold)
  const niitThreshold = NIIT_THRESHOLDS[filingStatus];
  const excessOverThreshold = Math.max(0, endIncome - niitThreshold);
  const niitBase = includeNiit ? Math.min(gain, excessOverThreshold) : 0;
  const niitTax = round2(niitBase * 0.038);

  const totalFederalTax = round2(baseFederalTax + niitTax);
  const effectiveTaxRatePercent =
    gain > 0 ? round2((totalFederalTax / gain) * 100) : 0;
  const netProfitAfterTax = round2(gain - totalFederalTax);
  const netProceedsAfterTax = round2(sellPrice - totalFederalTax);

  return {
    holdingPeriod,
    baseFederalTax,
    niitTax,
    totalFederalTax,
    effectiveTaxRatePercent,
    marginalRatePercent,
    netProfitAfterTax,
    netProceedsAfterTax,
    slices,
  };
}

export function calculateCapitalGainsTax(
  input: CapitalGainsInput,
): CapitalGainsResult {
  const empty = (hp: HoldingPeriod): CapitalGainsBreakdown => ({
    holdingPeriod: hp,
    baseFederalTax: 0,
    niitTax: 0,
    totalFederalTax: 0,
    effectiveTaxRatePercent: 0,
    marginalRatePercent: 0,
    netProfitAfterTax: 0,
    netProceedsAfterTax: 0,
    slices: [],
  });

  if (
    !Number.isFinite(input.buyPrice) ||
    input.buyPrice < 0 ||
    !Number.isFinite(input.sellPrice) ||
    input.sellPrice < 0 ||
    !Number.isFinite(input.taxableAnnualIncome) ||
    input.taxableAnnualIncome < 0
  ) {
    return {
      valid: false,
      error: "Buy price, sell price, and taxable annual income must be $0 or greater.",
      buyPrice: 0,
      sellPrice: 0,
      holdingPeriod: input.holdingPeriod,
      filingStatus: input.filingStatus,
      taxableAnnualIncome: 0,
      includeNiit: input.includeNiit,
      capitalGain: 0,
      isLoss: false,
      returnPercent: 0,
      selected: empty(input.holdingPeriod),
      shortTerm: empty("short-term"),
      longTerm: empty("long-term"),
      longTermTaxSavings: 0,
      niitThreshold: NIIT_THRESHOLDS[input.filingStatus],
      niitApplies: false,
    };
  }

  const buyPrice = round2(input.buyPrice);
  const sellPrice = round2(input.sellPrice);
  const taxableAnnualIncome = round2(input.taxableAnnualIncome);
  const capitalGain = round2(sellPrice - buyPrice);
  const isLoss = capitalGain < 0;
  const returnPercent =
    buyPrice > 0 ? round2((capitalGain / buyPrice) * 100) : 0;

  const shortTerm = computeStackedTax(
    capitalGain,
    sellPrice,
    taxableAnnualIncome,
    input.filingStatus,
    "short-term",
    input.includeNiit,
  );
  const longTerm = computeStackedTax(
    capitalGain,
    sellPrice,
    taxableAnnualIncome,
    input.filingStatus,
    "long-term",
    input.includeNiit,
  );
  const selected =
    input.holdingPeriod === "long-term" ? longTerm : shortTerm;
  const longTermTaxSavings = round2(
    Math.max(0, shortTerm.totalFederalTax - longTerm.totalFederalTax),
  );
  const niitThreshold = NIIT_THRESHOLDS[input.filingStatus];
  const niitApplies =
    capitalGain > 0 && taxableAnnualIncome + capitalGain > niitThreshold;

  return {
    valid: true,
    buyPrice,
    sellPrice,
    holdingPeriod: input.holdingPeriod,
    filingStatus: input.filingStatus,
    taxableAnnualIncome,
    includeNiit: input.includeNiit,
    capitalGain,
    isLoss,
    returnPercent,
    selected,
    shortTerm,
    longTerm,
    longTermTaxSavings,
    niitThreshold,
    niitApplies,
  };
}

export function formatCapitalGainsSummary(result: CapitalGainsResult): string {
  if (!result.valid) {
    return `US Capital Gains Tax Estimate\nStatus: ${result.error || "Invalid input"}\nhttps://randomtopics.app/capital-gains-tax-calculator`;
  }
  const periodLabel =
    result.holdingPeriod === "long-term"
      ? "Long-Term (>= 1 year)"
      : "Short-Term (< 1 year)";
  const lines = [
    "2026 US Federal Capital Gains Tax Estimate",
    `Filing Status: ${FILING_STATUS_LABELS[result.filingStatus]} | Holding Period: ${periodLabel}`,
    `Buy Price: ${formatUsd(result.buyPrice, 2)} | Sell Price: ${formatUsd(result.sellPrice, 2)} | ${result.isLoss ? "Capital Loss" : "Capital Gain"}: ${formatUsd(result.capitalGain, 2)}`,
    `Other Taxable Annual Income: ${formatUsd(result.taxableAnnualIncome, 0)}`,
    `Estimated Federal Tax: ${formatUsd(result.selected.totalFederalTax, 2)} (Effective Rate: ${formatPercent(result.selected.effectiveTaxRatePercent)}${result.selected.niitTax > 0 ? `, includes ${formatUsd(result.selected.niitTax, 2)} NIIT` : ""})`,
    `Net Take-Home Profit After Tax: ${formatUsd(result.selected.netProfitAfterTax, 2)} (Net Sale Proceeds: ${formatUsd(result.selected.netProceedsAfterTax, 2)})`,
    !result.isLoss
      ? `Short-Term Tax (${formatUsd(result.shortTerm.totalFederalTax, 2)}) vs. Long-Term Tax (${formatUsd(result.longTerm.totalFederalTax, 2)}) -> Long-Term Holding Saves: ${formatUsd(result.longTermTaxSavings, 2)}`
      : "Capital Loss Note: No federal capital gains tax due; up to $3,000/yr of net capital losses may offset ordinary income.",
    CAPITAL_GAINS_DISCLAIMER,
    "https://randomtopics.app/capital-gains-tax-calculator",
  ];
  return lines.join("\n");
}

export interface LtcgReferenceRow {
  rateLabel: string;
  singleRange: string;
  mfjRange: string;
  hohRange: string;
}

export const FEDERAL_2026_LTCG_REFERENCE_TABLE: LtcgReferenceRow[] = [
  {
    rateLabel: "0% LTCG",
    singleRange: "$0 – $49,450",
    mfjRange: "$0 – $98,900",
    hohRange: "$0 – $66,200",
  },
  {
    rateLabel: "15% LTCG",
    singleRange: "$49,451 – $545,500",
    mfjRange: "$98,901 – $613,700",
    hohRange: "$66,201 – $579,600",
  },
  {
    rateLabel: "20% LTCG",
    singleRange: "Over $545,500",
    mfjRange: "Over $613,700",
    hohRange: "Over $579,600",
  },
  {
    rateLabel: "+3.8% NIIT Surtax",
    singleRange: "MAGI > $200,000",
    mfjRange: "MAGI > $250,000",
    hohRange: "MAGI > $200,000",
  },
];
