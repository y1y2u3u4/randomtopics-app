export interface NetWorthInput {
  cash: number;
  investments: number;
  retirement: number;
  realEstate: number;
  vehicles: number;
  mortgage: number;
  autoLoans: number;
  studentLoans: number;
  creditCards: number;
}

export interface NetWorthBreakdownItem {
  key: string;
  label: string;
  amount: number;
  sharePercent: number;
  barColor: string;
  textColorClass: string;
}

export interface NetWorthResult {
  valid: boolean;
  error?: string;
  totalAssets: number;
  totalLiabilities: number;
  netWorth: number;
  debtToAssetRatioPercent: number;
  equityRatioPercent: number;
  liquidAssets: number;
  nonMortgageDebt: number;
  liquidNetWorth: number;
  healthLabel: string;
  healthTone: "emerald" | "cyan" | "amber" | "rose";
  assetItems: NetWorthBreakdownItem[];
  liabilityItems: NetWorthBreakdownItem[];
}

export interface NetWorthPreset {
  id: "young-professional" | "middle-class-family" | "pre-retiree-household";
  label: string;
  badge: string;
  subtitle: string;
  input: NetWorthInput;
}

export interface NetWorthBenchmarkRow {
  ageGroup: string;
  medianNetWorth: string;
  averageNetWorth: string;
  typicalFocus: string;
}

export const NET_WORTH_DISCLAIMER =
  "For informational estimates only — not financial, legal, or tax advice. All figures stay 100% private in your browser and are never uploaded.";

export const DEFAULT_NET_WORTH_INPUT: NetWorthInput = {
  cash: 28000,
  investments: 65000,
  retirement: 195000,
  realEstate: 460000,
  vehicles: 38000,
  mortgage: 315000,
  autoLoans: 22000,
  studentLoans: 14000,
  creditCards: 4500,
};

export const NET_WORTH_PRESETS: NetWorthPreset[] = [
  {
    id: "young-professional",
    label: "Young Professional (20s–30s)",
    badge: "$46.5k Net",
    subtitle: "Renter · $38k 401(k) · $14k cash · $26k student loans",
    input: {
      cash: 14000,
      investments: 18000,
      retirement: 38000,
      realEstate: 0,
      vehicles: 16000,
      mortgage: 0,
      autoLoans: 11000,
      studentLoans: 26000,
      creditCards: 2500,
    },
  },
  {
    id: "middle-class-family",
    label: "Middle-Class Homeowner",
    badge: "$430.5k Net",
    subtitle: "$460k home · $195k 401(k)/IRA · $315k mortgage · 45% debt ratio",
    input: {
      cash: 28000,
      investments: 65000,
      retirement: 195000,
      realEstate: 460000,
      vehicles: 38000,
      mortgage: 315000,
      autoLoans: 22000,
      studentLoans: 14000,
      creditCards: 4500,
    },
  },
  {
    id: "pre-retiree-household",
    label: "Pre-Retiree Household (55–64)",
    badge: "$1.64M Net",
    subtitle: "$780k retirement · $620k home · $240k brokerage · $110k mortgage",
    input: {
      cash: 75000,
      investments: 240000,
      retirement: 780000,
      realEstate: 620000,
      vehicles: 48000,
      mortgage: 110000,
      autoLoans: 8000,
      studentLoans: 0,
      creditCards: 1500,
    },
  },
];

// U.S. Federal Reserve Survey of Consumer Finances (SCF) reference medians & means
export const NET_WORTH_BENCHMARK_TABLE: NetWorthBenchmarkRow[] = [
  {
    ageGroup: "Under 35",
    medianNetWorth: "$39,000",
    averageNetWorth: "$183,500",
    typicalFocus: "Emergency fund, 401(k) match & student loan payoff",
  },
  {
    ageGroup: "35–44",
    medianNetWorth: "$135,600",
    averageNetWorth: "$549,600",
    typicalFocus: "Home equity buildup, retirement compounding & childcare",
  },
  {
    ageGroup: "45–54",
    medianNetWorth: "$247,200",
    averageNetWorth: "$975,800",
    typicalFocus: "Peak earning years, brokerage growth & catch-up prep",
  },
  {
    ageGroup: "55–64",
    medianNetWorth: "$364,500",
    averageNetWorth: "$1,566,900",
    typicalFocus: "Mortgage paydown, age 50+ catch-up & pre-retirement liquidity",
  },
  {
    ageGroup: "65–74",
    medianNetWorth: "$409,900",
    averageNetWorth: "$1,794,600",
    typicalFocus: "Debt-free living, 4% Rule drawdowns & RMD tax planning",
  },
  {
    ageGroup: "75+",
    medianNetWorth: "$335,600",
    averageNetWorth: "$1,624,100",
    typicalFocus: "Capital preservation, healthcare reserves & estate planning",
  },
];

function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

export function calculateNetWorth(input: NetWorthInput): NetWorthResult {
  const fields: (keyof NetWorthInput)[] = [
    "cash",
    "investments",
    "retirement",
    "realEstate",
    "vehicles",
    "mortgage",
    "autoLoans",
    "studentLoans",
    "creditCards",
  ];

  const clean: Record<keyof NetWorthInput, number> = {
    cash: 0,
    investments: 0,
    retirement: 0,
    realEstate: 0,
    vehicles: 0,
    mortgage: 0,
    autoLoans: 0,
    studentLoans: 0,
    creditCards: 0,
  };

  for (const key of fields) {
    const val = Number(input[key]);
    if (!Number.isFinite(val) || val < 0 || val > 1_000_000_000) {
      return {
        valid: false,
        error: "All asset and liability amounts must be $0 or greater.",
        totalAssets: 0,
        totalLiabilities: 0,
        netWorth: 0,
        debtToAssetRatioPercent: 0,
        equityRatioPercent: 0,
        liquidAssets: 0,
        nonMortgageDebt: 0,
        liquidNetWorth: 0,
        healthLabel: "Invalid Input",
        healthTone: "rose",
        assetItems: [],
        liabilityItems: [],
      };
    }
    clean[key] = round2(val);
  }

  const totalAssets = round2(
    clean.cash +
      clean.investments +
      clean.retirement +
      clean.realEstate +
      clean.vehicles,
  );
  const totalLiabilities = round2(
    clean.mortgage +
      clean.autoLoans +
      clean.studentLoans +
      clean.creditCards,
  );
  const netWorth = round2(totalAssets - totalLiabilities);

  const debtToAssetRatioPercent =
    totalAssets > 0
      ? round2((totalLiabilities / totalAssets) * 100)
      : totalLiabilities > 0
        ? 100
        : 0;
  const equityRatioPercent =
    totalAssets > 0 ? round2((netWorth / totalAssets) * 100) : 0;

  const liquidAssets = round2(clean.cash + clean.investments);
  const nonMortgageDebt = round2(
    clean.autoLoans + clean.studentLoans + clean.creditCards,
  );
  const liquidNetWorth = round2(liquidAssets - nonMortgageDebt);

  let healthLabel = "Strong Equity Position";
  let healthTone: NetWorthResult["healthTone"] = "emerald";
  if (netWorth < 0 || debtToAssetRatioPercent > 100) {
    healthLabel = "Negative Net Worth (Debt > Assets)";
    healthTone = "rose";
  } else if (totalAssets === 0 && totalLiabilities === 0) {
    healthLabel = "Blank Balance Sheet";
    healthTone = "cyan";
  } else if (debtToAssetRatioPercent > 65) {
    healthLabel = "High Leverage (>65% Debt Ratio)";
    healthTone = "amber";
  } else if (debtToAssetRatioPercent > 35) {
    healthLabel = "Balanced Household Equity";
    healthTone = "cyan";
  }

  const assetItems: NetWorthBreakdownItem[] = [
    {
      key: "cash",
      label: "Cash & Savings",
      amount: clean.cash,
      sharePercent: totalAssets > 0 ? round2((clean.cash / totalAssets) * 100) : 0,
      barColor: "#00e5ff",
      textColorClass: "text-[var(--neon-cyan)]",
    },
    {
      key: "investments",
      label: "Investments & Brokerage",
      amount: clean.investments,
      sharePercent:
        totalAssets > 0 ? round2((clean.investments / totalAssets) * 100) : 0,
      barColor: "#34d399",
      textColorClass: "text-emerald-300",
    },
    {
      key: "retirement",
      label: "Retirement (401k / IRA)",
      amount: clean.retirement,
      sharePercent:
        totalAssets > 0 ? round2((clean.retirement / totalAssets) * 100) : 0,
      barColor: "#a78bfa",
      textColorClass: "text-purple-300",
    },
    {
      key: "realEstate",
      label: "Real Estate & Home",
      amount: clean.realEstate,
      sharePercent:
        totalAssets > 0 ? round2((clean.realEstate / totalAssets) * 100) : 0,
      barColor: "#fbbf24",
      textColorClass: "text-amber-300",
    },
    {
      key: "vehicles",
      label: "Vehicles & Valuables",
      amount: clean.vehicles,
      sharePercent:
        totalAssets > 0 ? round2((clean.vehicles / totalAssets) * 100) : 0,
      barColor: "#38bdf8",
      textColorClass: "text-sky-300",
    },
  ];

  const liabilityItems: NetWorthBreakdownItem[] = [
    {
      key: "mortgage",
      label: "Mortgage Balance",
      amount: clean.mortgage,
      sharePercent:
        totalLiabilities > 0
          ? round2((clean.mortgage / totalLiabilities) * 100)
          : 0,
      barColor: "#fb7185",
      textColorClass: "text-rose-300",
    },
    {
      key: "autoLoans",
      label: "Auto Loans",
      amount: clean.autoLoans,
      sharePercent:
        totalLiabilities > 0
          ? round2((clean.autoLoans / totalLiabilities) * 100)
          : 0,
      barColor: "#fb923c",
      textColorClass: "text-orange-300",
    },
    {
      key: "studentLoans",
      label: "Student Loans",
      amount: clean.studentLoans,
      sharePercent:
        totalLiabilities > 0
          ? round2((clean.studentLoans / totalLiabilities) * 100)
          : 0,
      barColor: "#facc15",
      textColorClass: "text-yellow-300",
    },
    {
      key: "creditCards",
      label: "Credit Cards & Other Debt",
      amount: clean.creditCards,
      sharePercent:
        totalLiabilities > 0
          ? round2((clean.creditCards / totalLiabilities) * 100)
          : 0,
      barColor: "#e879f9",
      textColorClass: "text-fuchsia-300",
    },
  ];

  return {
    valid: true,
    totalAssets,
    totalLiabilities,
    netWorth,
    debtToAssetRatioPercent,
    equityRatioPercent,
    liquidAssets,
    nonMortgageDebt,
    liquidNetWorth,
    healthLabel,
    healthTone,
    assetItems,
    liabilityItems,
  };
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

export function formatPercent(value: number, decimals = 1): string {
  const safe = Number.isFinite(value) ? value : 0;
  return `${safe.toFixed(decimals)}%`;
}

export function buildNetWorthCsv(result: NetWorthResult): string {
  if (!result.valid) return "";
  const lines: string[] = [
    "Section,Category,Amount ($),Share of Section (%)",
  ];
  for (const item of result.assetItems) {
    lines.push(
      `Asset,"${item.label}",${item.amount.toFixed(2)},${item.sharePercent.toFixed(1)}%`,
    );
  }
  for (const item of result.liabilityItems) {
    lines.push(
      `Liability,"${item.label}",${item.amount.toFixed(2)},${item.sharePercent.toFixed(1)}%`,
    );
  }
  lines.push(`Summary,"Total Assets",${result.totalAssets.toFixed(2)},100.0%`);
  lines.push(
    `Summary,"Total Liabilities",${result.totalLiabilities.toFixed(2)},${result.debtToAssetRatioPercent.toFixed(1)}%`,
  );
  lines.push(
    `Summary,"Net Worth",${result.netWorth.toFixed(2)},${result.equityRatioPercent.toFixed(1)}%`,
  );
  return `${lines.join("\n")}\n`;
}

export function formatNetWorthSummary(result: NetWorthResult): string {
  if (!result.valid) {
    return "Personal Net Worth Calculator — Enter valid asset and liability amounts.";
  }
  const assetsLine = result.assetItems
    .filter((i) => i.amount > 0)
    .map((i) => `${i.label}: ${formatUsd(i.amount)}`)
    .join(" | ");
  const debtLine = result.liabilityItems
    .filter((i) => i.amount > 0)
    .map((i) => `${i.label}: ${formatUsd(i.amount)}`)
    .join(" | ");

  return [
    "Personal Net Worth Snapshot",
    `Net Worth: ${formatUsd(result.netWorth)} (${result.healthLabel})`,
    `Total Assets: ${formatUsd(result.totalAssets)} · Total Liabilities: ${formatUsd(result.totalLiabilities)}`,
    `Debt-to-Asset Ratio: ${formatPercent(result.debtToAssetRatioPercent, 1)} · Liquid Net Worth: ${formatUsd(result.liquidNetWorth)}`,
    assetsLine ? `Assets — ${assetsLine}` : "Assets — $0",
    debtLine ? `Liabilities — ${debtLine}` : "Liabilities — $0",
    "Calculate yours: https://randomtopics.app/net-worth-calculator",
  ].join("\n");
}
