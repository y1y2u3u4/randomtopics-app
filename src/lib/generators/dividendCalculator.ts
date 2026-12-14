// Pure DRIP Dividend Reinvestment Calculator logic (0 AI cost, 100% browser-side).

export type DividendInputMode = "amount" | "shares";

export type DividendPayoutFrequency =
  | "monthly"
  | "quarterly"
  | "semiannual"
  | "annual";

export interface DividendCalculatorInput {
  inputMode: DividendInputMode;
  initialAmount: number;
  initialShares: number;
  sharePrice: number;
  dividendYieldPercent: number;
  dividendGrowthPercent: number;
  sharePriceGrowthPercent: number;
  monthlyContribution: number;
  years: number;
  payoutFrequency: DividendPayoutFrequency;
  reinvestDividends: boolean;
}

export interface DividendYearRow {
  year: number;
  sharePrice: number;
  annualDividendPerShare: number;
  endingShares: number;
  annualDividend: number;
  cumulativeDividends: number;
  totalContributions: number;
  endingPortfolioValue: number;
  cashDividendsHeld: number;
  totalWealthWithCash: number;
  yieldOnCostPercent: number;
}

export interface DividendDripComparison {
  withDripEndingValue: number;
  withoutDripStockValue: number;
  withoutDripTotalWealth: number;
  withDripAnnualDividend: number;
  withoutDripAnnualDividend: number;
  dripValueAdvantage: number;
  dripTotalWealthAdvantage: number;
  dripIncomeAdvantage: number;
}

export interface DividendCalculatorResult {
  valid: boolean;
  error?: string;
  input: DividendCalculatorInput;
  startingInvestment: number;
  startingShares: number;
  startingAnnualDividendPerShare: number;
  startingAnnualDividend: number;
  endingSharePrice: number;
  endingShares: number;
  dripSharesAdded: number;
  endingPortfolioValue: number;
  cashDividendsHeld: number;
  totalWealthWithCash: number;
  totalContributions: number;
  totalDividendsEarned: number;
  totalCapitalGain: number;
  finalAnnualDividendIncome: number;
  finalMonthlyDividendIncome: number;
  forwardAnnualDividendIncome: number;
  yieldOnCostPercent: number;
  totalReturnDollars: number;
  totalReturnPercent: number;
  schedule: DividendYearRow[];
  dripComparison: DividendDripComparison;
}

export interface DividendPreset {
  id: "blue-chip" | "high-yield" | "dividend-growth";
  label: string;
  badge: string;
  subtitle: string;
  input: DividendCalculatorInput;
}

export const DIVIDEND_DISCLAIMER =
  "For informational estimates only — not financial, investment, or tax advice. Real stock prices and dividends fluctuate, companies can cut payouts, and taxable brokerage accounts owe federal/state dividend taxes even when DRIP is enabled.";

export const DIVIDEND_YEAR_CHIPS = [5, 10, 15, 20, 25, 30] as const;

export const DIVIDEND_FREQUENCY_OPTIONS: {
  id: DividendPayoutFrequency;
  label: string;
  payoutsPerYear: number;
}[] = [
  { id: "quarterly", label: "Quarterly (4×/yr)", payoutsPerYear: 4 },
  { id: "monthly", label: "Monthly (12×/yr)", payoutsPerYear: 12 },
  { id: "semiannual", label: "Semi-Annual (2×/yr)", payoutsPerYear: 2 },
  { id: "annual", label: "Annual (1×/yr)", payoutsPerYear: 1 },
];

export const DEFAULT_DIVIDEND_INPUT: DividendCalculatorInput = {
  inputMode: "amount",
  initialAmount: 25000,
  initialShares: 500,
  sharePrice: 50,
  dividendYieldPercent: 3.5,
  dividendGrowthPercent: 7.0,
  sharePriceGrowthPercent: 5.0,
  monthlyContribution: 500,
  years: 20,
  payoutFrequency: "quarterly",
  reinvestDividends: true,
};

export const DIVIDEND_PRESETS: DividendPreset[] = [
  {
    id: "blue-chip",
    label: "Blue-Chip 3.5%",
    badge: "3.5% Yield",
    subtitle: "$25k start · $500/mo · 7% div growth · 20 yrs",
    input: {
      inputMode: "amount",
      initialAmount: 25000,
      initialShares: 500,
      sharePrice: 50,
      dividendYieldPercent: 3.5,
      dividendGrowthPercent: 7.0,
      sharePriceGrowthPercent: 5.0,
      monthlyContribution: 500,
      years: 20,
      payoutFrequency: "quarterly",
      reinvestDividends: true,
    },
  },
  {
    id: "high-yield",
    label: "High-Yield 6%",
    badge: "6.0% Yield",
    subtitle: "$50k start · $400/mo · Monthly REIT/ETF · 15 yrs",
    input: {
      inputMode: "amount",
      initialAmount: 50000,
      initialShares: 1250,
      sharePrice: 40,
      dividendYieldPercent: 6.0,
      dividendGrowthPercent: 2.5,
      sharePriceGrowthPercent: 2.5,
      monthlyContribution: 400,
      years: 15,
      payoutFrequency: "monthly",
      reinvestDividends: true,
    },
  },
  {
    id: "dividend-growth",
    label: "Dividend Growth",
    badge: "10% Div Gr.",
    subtitle: "$15k start · $750/mo · 2.2% yield · 25 yrs",
    input: {
      inputMode: "amount",
      initialAmount: 15000,
      initialShares: 150,
      sharePrice: 100,
      dividendYieldPercent: 2.2,
      dividendGrowthPercent: 10.0,
      sharePriceGrowthPercent: 7.5,
      monthlyContribution: 750,
      years: 25,
      payoutFrequency: "quarterly",
      reinvestDividends: true,
    },
  },
];

function payoutsPerYearFor(freq: DividendPayoutFrequency): number {
  switch (freq) {
    case "monthly":
      return 12;
    case "quarterly":
      return 4;
    case "semiannual":
      return 2;
    case "annual":
      return 1;
  }
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

function round4(n: number): number {
  return Math.round(n * 10000) / 10000;
}

interface SimulationOutput {
  startingInvestment: number;
  startingShares: number;
  startingAnnualDividendPerShare: number;
  startingAnnualDividend: number;
  endingSharePrice: number;
  endingShares: number;
  dripSharesAdded: number;
  endingPortfolioValue: number;
  cashDividendsHeld: number;
  totalWealthWithCash: number;
  totalContributions: number;
  totalDividendsEarned: number;
  totalCapitalGain: number;
  finalAnnualDividendIncome: number;
  finalMonthlyDividendIncome: number;
  forwardAnnualDividendIncome: number;
  yieldOnCostPercent: number;
  totalReturnDollars: number;
  totalReturnPercent: number;
  schedule: DividendYearRow[];
}

function runDividendSimulation(
  input: DividendCalculatorInput,
  reinvestOverride: boolean,
): SimulationOutput {
  const sharePrice0 = input.sharePrice;
  const startingShares =
    input.inputMode === "shares"
      ? input.initialShares
      : input.initialAmount / sharePrice0;
  const startingInvestment = startingShares * sharePrice0;
  const yieldRate = input.dividendYieldPercent / 100;
  const divGrowthRate = input.dividendGrowthPercent / 100;
  const priceGrowthRate = input.sharePriceGrowthPercent / 100;
  const dps0 = sharePrice0 * yieldRate;
  const startingAnnualDividend = startingShares * dps0;

  const payoutsPerYear = payoutsPerYearFor(input.payoutFrequency);
  const payoutIntervalMonths = 12 / payoutsPerYear;
  const monthlyPriceFactor = Math.pow(1 + priceGrowthRate, 1 / 12);

  let shares = startingShares;
  let price = sharePrice0;
  let dripSharesAdded = 0;
  let totalContributions = startingInvestment;
  let cumulativeDividends = 0;
  let cashDividendsHeld = 0;
  const schedule: DividendYearRow[] = [];

  for (let year = 1; year <= input.years; year++) {
    const yearAnnualDps = dps0 * Math.pow(1 + divGrowthRate, year - 1);
    const periodDps = yearAnnualDps / payoutsPerYear;
    let yearDividends = 0;

    for (let month = 1; month <= 12; month++) {
      price = price * monthlyPriceFactor;

      if (input.monthlyContribution > 0 && price > 0) {
        shares += input.monthlyContribution / price;
        totalContributions += input.monthlyContribution;
      }

      if (month % payoutIntervalMonths === 0 && periodDps > 0) {
        const periodDividend = shares * periodDps;
        yearDividends += periodDividend;
        cumulativeDividends += periodDividend;

        if (reinvestOverride && price > 0) {
          const added = periodDividend / price;
          shares += added;
          dripSharesAdded += added;
        } else {
          cashDividendsHeld += periodDividend;
        }
      }
    }

    const endingPortfolioValue = shares * price;
    const totalWealthWithCash = endingPortfolioValue + cashDividendsHeld;
    const yieldOnCostPercent =
      totalContributions > 0 ? (yearDividends / totalContributions) * 100 : 0;

    schedule.push({
      year,
      sharePrice: round2(price),
      annualDividendPerShare: round4(yearAnnualDps),
      endingShares: round4(shares),
      annualDividend: round2(yearDividends),
      cumulativeDividends: round2(cumulativeDividends),
      totalContributions: round2(totalContributions),
      endingPortfolioValue: round2(endingPortfolioValue),
      cashDividendsHeld: round2(cashDividendsHeld),
      totalWealthWithCash: round2(totalWealthWithCash),
      yieldOnCostPercent: round2(yieldOnCostPercent),
    });
  }

  const lastRow = schedule[schedule.length - 1];
  const endingPortfolioValue = shares * price;
  const totalWealthWithCash = endingPortfolioValue + cashDividendsHeld;
  const totalReturnDollars = totalWealthWithCash - totalContributions;
  const totalReturnPercent =
    totalContributions > 0 ? (totalReturnDollars / totalContributions) * 100 : 0;
  const totalCapitalGain = totalReturnDollars - cumulativeDividends;
  const finalAnnualDividendIncome = lastRow ? lastRow.annualDividend : 0;
  const forwardAnnualDividendIncome =
    shares * dps0 * Math.pow(1 + divGrowthRate, input.years);
  const yieldOnCostPercent =
    totalContributions > 0
      ? (finalAnnualDividendIncome / totalContributions) * 100
      : 0;

  return {
    startingInvestment: round2(startingInvestment),
    startingShares: round4(startingShares),
    startingAnnualDividendPerShare: round4(dps0),
    startingAnnualDividend: round2(startingAnnualDividend),
    endingSharePrice: round2(price),
    endingShares: round4(shares),
    dripSharesAdded: round4(dripSharesAdded),
    endingPortfolioValue: round2(endingPortfolioValue),
    cashDividendsHeld: round2(cashDividendsHeld),
    totalWealthWithCash: round2(totalWealthWithCash),
    totalContributions: round2(totalContributions),
    totalDividendsEarned: round2(cumulativeDividends),
    totalCapitalGain: round2(totalCapitalGain),
    finalAnnualDividendIncome: round2(finalAnnualDividendIncome),
    finalMonthlyDividendIncome: round2(finalAnnualDividendIncome / 12),
    forwardAnnualDividendIncome: round2(forwardAnnualDividendIncome),
    yieldOnCostPercent: round2(yieldOnCostPercent),
    totalReturnDollars: round2(totalReturnDollars),
    totalReturnPercent: round2(totalReturnPercent),
    schedule,
  };
}

function emptyResult(
  input: DividendCalculatorInput,
  error: string,
): DividendCalculatorResult {
  return {
    valid: false,
    error,
    input,
    startingInvestment: 0,
    startingShares: 0,
    startingAnnualDividendPerShare: 0,
    startingAnnualDividend: 0,
    endingSharePrice: 0,
    endingShares: 0,
    dripSharesAdded: 0,
    endingPortfolioValue: 0,
    cashDividendsHeld: 0,
    totalWealthWithCash: 0,
    totalContributions: 0,
    totalDividendsEarned: 0,
    totalCapitalGain: 0,
    finalAnnualDividendIncome: 0,
    finalMonthlyDividendIncome: 0,
    forwardAnnualDividendIncome: 0,
    yieldOnCostPercent: 0,
    totalReturnDollars: 0,
    totalReturnPercent: 0,
    schedule: [],
    dripComparison: {
      withDripEndingValue: 0,
      withoutDripStockValue: 0,
      withoutDripTotalWealth: 0,
      withDripAnnualDividend: 0,
      withoutDripAnnualDividend: 0,
      dripValueAdvantage: 0,
      dripTotalWealthAdvantage: 0,
      dripIncomeAdvantage: 0,
    },
  };
}

export function calculateDividendDrip(
  rawInput: DividendCalculatorInput,
): DividendCalculatorResult {
  const input: DividendCalculatorInput = {
    ...rawInput,
    years: Math.round(rawInput.years),
  };

  if (!Number.isFinite(input.sharePrice) || input.sharePrice <= 0) {
    return emptyResult(input, "Share price must be greater than $0.");
  }
  if (input.inputMode === "amount") {
    if (!Number.isFinite(input.initialAmount) || input.initialAmount < 0) {
      return emptyResult(input, "Initial investment must be $0 or more.");
    }
  } else {
    if (!Number.isFinite(input.initialShares) || input.initialShares < 0) {
      return emptyResult(input, "Initial shares must be 0 or more.");
    }
  }
  const startCash =
    input.inputMode === "shares"
      ? input.initialShares * input.sharePrice
      : input.initialAmount;
  if (startCash === 0 && input.monthlyContribution <= 0) {
    return emptyResult(
      input,
      "Enter a starting amount/shares or a monthly contribution above $0.",
    );
  }
  if (
    !Number.isFinite(input.dividendYieldPercent) ||
    input.dividendYieldPercent < 0 ||
    input.dividendYieldPercent > 40
  ) {
    return emptyResult(input, "Annual dividend yield must be between 0% and 40%.");
  }
  if (
    !Number.isFinite(input.dividendGrowthPercent) ||
    input.dividendGrowthPercent < -20 ||
    input.dividendGrowthPercent > 30
  ) {
    return emptyResult(
      input,
      "Annual dividend growth rate must be between -20% and 30%.",
    );
  }
  if (
    !Number.isFinite(input.sharePriceGrowthPercent) ||
    input.sharePriceGrowthPercent < -20 ||
    input.sharePriceGrowthPercent > 30
  ) {
    return emptyResult(
      input,
      "Annual share price growth must be between -20% and 30%.",
    );
  }
  if (!Number.isFinite(input.monthlyContribution) || input.monthlyContribution < 0) {
    return emptyResult(input, "Monthly contribution cannot be negative.");
  }
  if (!Number.isFinite(input.years) || input.years < 1 || input.years > 50) {
    return emptyResult(input, "Investment horizon must be between 1 and 50 years.");
  }

  const primary = runDividendSimulation(input, input.reinvestDividends);
  const alternate = runDividendSimulation(input, !input.reinvestDividends);
  const withDrip = input.reinvestDividends ? primary : alternate;
  const withoutDrip = input.reinvestDividends ? alternate : primary;

  return {
    valid: true,
    input,
    ...primary,
    dripComparison: {
      withDripEndingValue: withDrip.endingPortfolioValue,
      withoutDripStockValue: withoutDrip.endingPortfolioValue,
      withoutDripTotalWealth: withoutDrip.totalWealthWithCash,
      withDripAnnualDividend: withDrip.finalAnnualDividendIncome,
      withoutDripAnnualDividend: withoutDrip.finalAnnualDividendIncome,
      dripValueAdvantage: round2(
        withDrip.endingPortfolioValue - withoutDrip.endingPortfolioValue,
      ),
      dripTotalWealthAdvantage: round2(
        withDrip.endingPortfolioValue - withoutDrip.totalWealthWithCash,
      ),
      dripIncomeAdvantage: round2(
        withDrip.finalAnnualDividendIncome - withoutDrip.finalAnnualDividendIncome,
      ),
    },
  };
}

export function formatUsd(value: number, decimals = 0): string {
  const sign = value < 0 ? "-" : "";
  const abs = Math.abs(value);
  return (
    sign +
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(abs)
  );
}

export function formatPercent(value: number, decimals = 2): string {
  return `${value.toFixed(decimals)}%`;
}

export function formatDividendSummary(res: DividendCalculatorResult): string {
  if (!res.valid) {
    return "DRIP Dividend Reinvestment Calculator Summary: invalid input.";
  }
  const { input } = res;
  return [
    "DRIP Dividend Reinvestment Calculator Summary",
    `Starting Investment: ${formatUsd(res.startingInvestment, 2)} (${res.startingShares.toFixed(2)} shares @ ${formatUsd(input.sharePrice, 2)})`,
    `Monthly Contribution: ${formatUsd(input.monthlyContribution, 0)}/mo | Horizon: ${input.years} years | DRIP: ${input.reinvestDividends ? "ON (Reinvested)" : "OFF (Cash Payouts)"}`,
    `Yield: ${formatPercent(input.dividendYieldPercent)} | Div Growth: ${formatPercent(input.dividendGrowthPercent)}/yr | Price Growth: ${formatPercent(input.sharePriceGrowthPercent)}/yr`,
    `Ending Stock Portfolio Value: ${formatUsd(res.endingPortfolioValue, 2)} (${res.endingShares.toFixed(2)} shares)`,
    ...(input.reinvestDividends
      ? []
      : [`Cash Dividends Collected: ${formatUsd(res.cashDividendsHeld, 2)} | Total Wealth: ${formatUsd(res.totalWealthWithCash, 2)}`]),
    `Year ${input.years} Annual Dividend Income: ${formatUsd(res.finalAnnualDividendIncome, 2)} (${formatUsd(res.finalMonthlyDividendIncome, 2)}/mo)`,
    `Total Contributions: ${formatUsd(res.totalContributions, 2)} | Cumulative Dividends: ${formatUsd(res.totalDividendsEarned, 2)} | Yield on Cost: ${formatPercent(res.yieldOnCostPercent)}`,
    `DRIP Advantage vs. Cash Payouts: +${formatUsd(res.dripComparison.dripTotalWealthAdvantage, 0)} total wealth & +${formatUsd(res.dripComparison.dripIncomeAdvantage, 0)}/yr passive income`,
    "Source: https://randomtopics.app/dividend-calculator",
  ].join("\n");
}

export function buildDividendCsv(res: DividendCalculatorResult): string {
  const header = [
    "Year",
    "Share Price ($)",
    "Annual DPS ($)",
    "Ending Shares",
    "Annual Dividend ($)",
    "Cumulative Dividends ($)",
    "Total Contributions ($)",
    "Stock Portfolio Value ($)",
    "Cash Dividends Held ($)",
    "Total Wealth ($)",
    "Yield on Cost (%)",
  ].join(",");

  const rows = res.schedule.map((r) =>
    [
      r.year,
      r.sharePrice.toFixed(2),
      r.annualDividendPerShare.toFixed(4),
      r.endingShares.toFixed(4),
      r.annualDividend.toFixed(2),
      r.cumulativeDividends.toFixed(2),
      r.totalContributions.toFixed(2),
      r.endingPortfolioValue.toFixed(2),
      r.cashDividendsHeld.toFixed(2),
      r.totalWealthWithCash.toFixed(2),
      r.yieldOnCostPercent.toFixed(2),
    ].join(","),
  );
  return [header, ...rows].join("\n");
}

export interface DividendReferenceRow {
  horizonLabel: string;
  totalContributed: string;
  dripOffPortfolio: string;
  dripOnPortfolio: string;
  dripOnAnnualIncome: string;
  yieldOnCost: string;
}

export const DIVIDEND_REFERENCE_TABLE: DividendReferenceRow[] = [
  5, 10, 15, 20, 25, 30,
].map((yrs) => {
  const on = calculateDividendDrip({
    ...DEFAULT_DIVIDEND_INPUT,
    years: yrs,
    reinvestDividends: true,
  });
  const off = calculateDividendDrip({
    ...DEFAULT_DIVIDEND_INPUT,
    years: yrs,
    reinvestDividends: false,
  });
  return {
    horizonLabel: `${yrs} Years`,
    totalContributed: formatUsd(on.totalContributions, 0),
    dripOffPortfolio: formatUsd(off.endingPortfolioValue, 0),
    dripOnPortfolio: formatUsd(on.endingPortfolioValue, 0),
    dripOnAnnualIncome: `${formatUsd(on.finalAnnualDividendIncome, 0)}/yr`,
    yieldOnCost: formatPercent(on.yieldOnCostPercent, 1),
  };
});
