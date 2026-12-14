// Pure browser-side US Rent vs. Buy Calculator engine (Item #1499).
// Zero external APIs, zero AI cost, deterministic monthly cash-flow & net-worth modeling.

export interface RentVsBuyInput {
  homePrice: number;
  downPaymentPercent: number;
  mortgageRatePercent: number;
  mortgageTermYears?: number; // default 30
  holdingYears: number;
  monthlyRent: number;
  propertyTaxPercent: number; // annual % of home value
  maintenancePercent: number; // annual % of home value (maintenance + homeowners insurance)
  investmentReturnPercent: number; // annual % return on invested cash
  homeAppreciationPercent?: number; // default 3.5%
  rentGrowthPercent?: number; // default 3.0%
  buyClosingCostPercent?: number; // default 3.0%
  sellClosingCostPercent?: number; // default 6.0%
}

export interface RentVsBuyYearlyRow {
  year: number;
  homeValue: number;
  loanBalance: number;
  homeEquityAfterSale: number;
  buyerSidePortfolio: number;
  buyerTotalNetWorth: number;
  renterPortfolio: number;
  cumulativeBuyCashOut: number;
  cumulativeRentCashOut: number;
  netBuyCost: number;
  netRentCost: number;
  netWorthAdvantageBuy: number; // positive = buying leads, negative = renting leads
  monthlyRentAtYear: number;
}

export interface RentVsBuyResult {
  valid: boolean;
  error?: string;
  input: Required<RentVsBuyInput>;
  downPaymentAmount: number;
  loanAmount: number;
  buyClosingCosts: number;
  upfrontBuyCash: number;
  monthlyMortgagePI: number;
  initialMonthlyPmi: number;
  initialMonthlyBuyTotal: number;
  initialMonthlyRent: number;
  initialMonthlyDiff: number; // buy - rent
  holdingYears: number;
  breakEvenYear: number | null; // earliest year within holdingYears where buying net worth >= renting
  extendedBreakEvenYear: number | null; // earliest year up to max(holdingYears, 30)
  winner: "buy" | "rent" | "tie";
  winnerAmount: number;
  finalHomeValue: number;
  finalLoanBalance: number;
  finalSellingCosts: number;
  buyerNetEquity: number;
  buyerSidePortfolio: number;
  buyerTotalNetWorth: number;
  renterTotalNetWorth: number;
  netWorthDifference: number; // buyerTotalNetWorth - renterTotalNetWorth
  totalBuyCashOut: number; // upfront + all monthly buy outflows
  netBuyCost: number; // totalBuyCashOut - buyerNetEquity (unrecoverable cost of buying)
  totalRentCashOut: number; // cumulative rent paid over holding period
  yearlyRows: RentVsBuyYearlyRow[];
}

export interface RentVsBuyPreset {
  id: string;
  label: string;
  badge: string;
  subtitle: string;
  input: RentVsBuyInput;
}

export const RENT_VS_BUY_DISCLAIMER =
  "For informational estimates only — not financial, real estate, or tax advice.";

export const DEFAULT_RENT_VS_BUY_INPUT: Required<RentVsBuyInput> = {
  homePrice: 420000,
  downPaymentPercent: 20,
  mortgageRatePercent: 6.5,
  mortgageTermYears: 30,
  holdingYears: 10,
  monthlyRent: 2400,
  propertyTaxPercent: 1.15,
  maintenancePercent: 1.25,
  investmentReturnPercent: 7.0,
  homeAppreciationPercent: 3.5,
  rentGrowthPercent: 3.0,
  buyClosingCostPercent: 3.0,
  sellClosingCostPercent: 6.0,
};

export const RENT_VS_BUY_PRESETS: RentVsBuyPreset[] = [
  {
    id: "starter-home",
    label: "Starter Home",
    badge: "$380k · 10% down",
    subtitle: "$380k house vs $2,150/mo rent · 10-yr stay",
    input: {
      homePrice: 380000,
      downPaymentPercent: 10,
      mortgageRatePercent: 6.5,
      mortgageTermYears: 30,
      holdingYears: 10,
      monthlyRent: 2150,
      propertyTaxPercent: 1.1,
      maintenancePercent: 1.25,
      investmentReturnPercent: 7.0,
      homeAppreciationPercent: 3.5,
      rentGrowthPercent: 3.0,
      buyClosingCostPercent: 3.0,
      sellClosingCostPercent: 6.0,
    },
  },
  {
    id: "high-cost-metro",
    label: "High-Cost Metro",
    badge: "$850k · 20% down",
    subtitle: "$850k metro home vs $3,400/mo rent · 10-yr stay",
    input: {
      homePrice: 850000,
      downPaymentPercent: 20,
      mortgageRatePercent: 6.75,
      mortgageTermYears: 30,
      holdingYears: 10,
      monthlyRent: 3400,
      propertyTaxPercent: 1.25,
      maintenancePercent: 1.0,
      investmentReturnPercent: 7.5,
      homeAppreciationPercent: 3.5,
      rentGrowthPercent: 3.0,
      buyClosingCostPercent: 3.0,
      sellClosingCostPercent: 6.0,
    },
  },
  {
    id: "five-year-stay",
    label: "5-Year Stay",
    badge: "$450k · 5 yrs",
    subtitle: "Short horizon where closing costs matter most",
    input: {
      homePrice: 450000,
      downPaymentPercent: 20,
      mortgageRatePercent: 6.5,
      mortgageTermYears: 30,
      holdingYears: 5,
      monthlyRent: 2400,
      propertyTaxPercent: 1.15,
      maintenancePercent: 1.25,
      investmentReturnPercent: 7.0,
      homeAppreciationPercent: 3.5,
      rentGrowthPercent: 3.0,
      buyClosingCostPercent: 3.0,
      sellClosingCostPercent: 6.0,
    },
  },
];

export const RENT_VS_BUY_HOLDING_CHIPS = [3, 5, 7, 10, 15, 20, 30] as const;

function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

export function formatUsd(amount: number, decimals = 0): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  const sign = safe < 0 ? "-" : "";
  return `${sign}$${Math.abs(safe).toLocaleString("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}`;
}

export function formatSignedUsd(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  if (Math.abs(safe) < 0.5) return "$0";
  const prefix = safe > 0 ? "+" : "-";
  return `${prefix}$${Math.abs(safe).toLocaleString("en-US", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  })}`;
}

export function computeMonthlyPI(
  loanAmount: number,
  annualRatePercent: number,
  termYears: number,
): number {
  if (loanAmount <= 0 || termYears <= 0) return 0;
  const n = Math.round(termYears * 12);
  if (annualRatePercent <= 0) return loanAmount / n;
  const r = annualRatePercent / 100 / 12;
  const factor = Math.pow(1 + r, n);
  return (loanAmount * (r * factor)) / (factor - 1);
}

function invalidResult(
  input: Required<RentVsBuyInput>,
  error: string,
): RentVsBuyResult {
  return {
    valid: false,
    error,
    input,
    downPaymentAmount: 0,
    loanAmount: 0,
    buyClosingCosts: 0,
    upfrontBuyCash: 0,
    monthlyMortgagePI: 0,
    initialMonthlyPmi: 0,
    initialMonthlyBuyTotal: 0,
    initialMonthlyRent: input.monthlyRent,
    initialMonthlyDiff: 0,
    holdingYears: input.holdingYears,
    breakEvenYear: null,
    extendedBreakEvenYear: null,
    winner: "tie",
    winnerAmount: 0,
    finalHomeValue: 0,
    finalLoanBalance: 0,
    finalSellingCosts: 0,
    buyerNetEquity: 0,
    buyerSidePortfolio: 0,
    buyerTotalNetWorth: 0,
    renterTotalNetWorth: 0,
    netWorthDifference: 0,
    totalBuyCashOut: 0,
    netBuyCost: 0,
    totalRentCashOut: 0,
    yearlyRows: [],
  };
}

export function calculateRentVsBuy(raw: RentVsBuyInput): RentVsBuyResult {
  const input: Required<RentVsBuyInput> = {
    homePrice: raw.homePrice,
    downPaymentPercent: raw.downPaymentPercent,
    mortgageRatePercent: raw.mortgageRatePercent,
    mortgageTermYears: raw.mortgageTermYears ?? 30,
    holdingYears: Math.round(raw.holdingYears),
    monthlyRent: raw.monthlyRent,
    propertyTaxPercent: raw.propertyTaxPercent,
    maintenancePercent: raw.maintenancePercent,
    investmentReturnPercent: raw.investmentReturnPercent,
    homeAppreciationPercent: raw.homeAppreciationPercent ?? 3.5,
    rentGrowthPercent: raw.rentGrowthPercent ?? 3.0,
    buyClosingCostPercent: raw.buyClosingCostPercent ?? 3.0,
    sellClosingCostPercent: raw.sellClosingCostPercent ?? 6.0,
  };

  if (!Number.isFinite(input.homePrice) || input.homePrice <= 0) {
    return invalidResult(input, "Enter a home price greater than $0.");
  }
  if (
    !Number.isFinite(input.downPaymentPercent) ||
    input.downPaymentPercent < 0 ||
    input.downPaymentPercent > 100
  ) {
    return invalidResult(input, "Down payment must be between 0% and 100%.");
  }
  if (
    !Number.isFinite(input.mortgageRatePercent) ||
    input.mortgageRatePercent < 0 ||
    input.mortgageRatePercent > 25
  ) {
    return invalidResult(input, "Mortgage interest rate must be between 0% and 25%.");
  }
  if (
    !Number.isFinite(input.holdingYears) ||
    input.holdingYears < 1 ||
    input.holdingYears > 30
  ) {
    return invalidResult(input, "Holding period must be between 1 and 30 years.");
  }
  if (!Number.isFinite(input.monthlyRent) || input.monthlyRent < 0) {
    return invalidResult(input, "Monthly rent must be $0 or greater.");
  }
  if (
    !Number.isFinite(input.propertyTaxPercent) ||
    input.propertyTaxPercent < 0 ||
    input.propertyTaxPercent > 10
  ) {
    return invalidResult(input, "Property tax rate must be between 0% and 10%.");
  }
  if (
    !Number.isFinite(input.maintenancePercent) ||
    input.maintenancePercent < 0 ||
    input.maintenancePercent > 10
  ) {
    return invalidResult(input, "Maintenance & insurance rate must be between 0% and 10%.");
  }
  if (
    !Number.isFinite(input.investmentReturnPercent) ||
    input.investmentReturnPercent < 0 ||
    input.investmentReturnPercent > 25
  ) {
    return invalidResult(input, "Investment return rate must be between 0% and 25%.");
  }

  const downPaymentAmount = input.homePrice * (input.downPaymentPercent / 100);
  const loanAmount = Math.max(0, input.homePrice - downPaymentAmount);
  const buyClosingCosts = input.homePrice * (input.buyClosingCostPercent / 100);
  const upfrontBuyCash = downPaymentAmount + buyClosingCosts;

  const monthlyPI = computeMonthlyPI(
    loanAmount,
    input.mortgageRatePercent,
    input.mortgageTermYears,
  );
  const monthlyMortgageRate = input.mortgageRatePercent / 100 / 12;
  const monthlyAppreciationRate =
    Math.pow(1 + input.homeAppreciationPercent / 100, 1 / 12) - 1;
  const monthlyInvestRate =
    Math.pow(1 + input.investmentReturnPercent / 100, 1 / 12) - 1;

  // Standard 0.80%/yr PMI when LTV > 80% of original purchase price
  const monthlyPmiAmount =
    input.downPaymentPercent < 20 && loanAmount > 0 ? (loanAmount * 0.008) / 12 : 0;

  const initialMonthlyTax = (input.homePrice * (input.propertyTaxPercent / 100)) / 12;
  const initialMonthlyMaint = (input.homePrice * (input.maintenancePercent / 100)) / 12;
  const initialMonthlyBuyTotal =
    monthlyPI + initialMonthlyTax + initialMonthlyMaint + monthlyPmiAmount;

  const maxSimYears = Math.max(input.holdingYears, 30);

  let homeValue = input.homePrice;
  let loanBalance = loanAmount;
  let renterPortfolio = upfrontBuyCash;
  let buyerSidePortfolio = 0;
  let cumulativeBuyCashOut = upfrontBuyCash;
  let cumulativeRentCashOut = 0;

  const allYearlyRows: RentVsBuyYearlyRow[] = [];
  let extendedBreakEvenYear: number | null = null;

  for (let year = 1; year <= maxSimYears; year++) {
    const currentMonthlyRent =
      input.monthlyRent * Math.pow(1 + input.rentGrowthPercent / 100, year - 1);

    for (let m = 1; m <= 12; m++) {
      // 1. Portfolio growth on existing balances
      renterPortfolio *= 1 + monthlyInvestRate;
      buyerSidePortfolio *= 1 + monthlyInvestRate;

      // 2. Home appreciation
      homeValue *= 1 + monthlyAppreciationRate;

      // 3. Mortgage payment
      let actualPI = 0;
      if (loanBalance > 0.005) {
        const interest = loanBalance * monthlyMortgageRate;
        const scheduledPrincipal = monthlyPI - interest;
        if (scheduledPrincipal >= loanBalance) {
          actualPI = loanBalance + interest;
          loanBalance = 0;
        } else {
          actualPI = monthlyPI;
          loanBalance -= scheduledPrincipal;
        }
      }

      // 4. Ongoing ownership costs
      const pmiThisMonth =
        monthlyPmiAmount > 0 && loanBalance > input.homePrice * 0.8
          ? monthlyPmiAmount
          : 0;
      const monthlyPropTax = (homeValue * (input.propertyTaxPercent / 100)) / 12;
      const monthlyMaint = (homeValue * (input.maintenancePercent / 100)) / 12;

      const monthlyBuyOutflow =
        actualPI + pmiThisMonth + monthlyPropTax + monthlyMaint;

      cumulativeBuyCashOut += monthlyBuyOutflow;
      cumulativeRentCashOut += currentMonthlyRent;

      // 5. Cash-flow difference invested symmetrically
      const monthlySavingsForRenter = monthlyBuyOutflow - currentMonthlyRent;
      if (monthlySavingsForRenter >= 0) {
        renterPortfolio += monthlySavingsForRenter;
      } else {
        buyerSidePortfolio += -monthlySavingsForRenter;
      }
    }

    const sellingCosts = homeValue * (input.sellClosingCostPercent / 100);
    const homeEquityAfterSale = homeValue - loanBalance - sellingCosts;
    const buyerTotalNetWorth = homeEquityAfterSale + buyerSidePortfolio;
    const netWorthAdvantageBuy = buyerTotalNetWorth - renterPortfolio;
    const netBuyCost = cumulativeBuyCashOut - homeEquityAfterSale;

    if (extendedBreakEvenYear === null && netWorthAdvantageBuy >= 0) {
      extendedBreakEvenYear = year;
    }

    allYearlyRows.push({
      year,
      homeValue: round2(homeValue),
      loanBalance: round2(loanBalance),
      homeEquityAfterSale: round2(homeEquityAfterSale),
      buyerSidePortfolio: round2(buyerSidePortfolio),
      buyerTotalNetWorth: round2(buyerTotalNetWorth),
      renterPortfolio: round2(renterPortfolio),
      cumulativeBuyCashOut: round2(cumulativeBuyCashOut),
      cumulativeRentCashOut: round2(cumulativeRentCashOut),
      netBuyCost: round2(netBuyCost),
      netRentCost: round2(cumulativeRentCashOut),
      netWorthAdvantageBuy: round2(netWorthAdvantageBuy),
      monthlyRentAtYear: round2(currentMonthlyRent),
    });
  }

  const yearlyRows = allYearlyRows.slice(0, input.holdingYears);
  const finalRow = yearlyRows[yearlyRows.length - 1];
  const breakEvenYear =
    extendedBreakEvenYear !== null && extendedBreakEvenYear <= input.holdingYears
      ? extendedBreakEvenYear
      : null;

  const netWorthDifference = finalRow.netWorthAdvantageBuy;
  const winner: "buy" | "rent" | "tie" =
    Math.abs(netWorthDifference) < 1
      ? "tie"
      : netWorthDifference > 0
        ? "buy"
        : "rent";

  const finalSellingCosts = round2(
    finalRow.homeValue * (input.sellClosingCostPercent / 100),
  );

  return {
    valid: true,
    input,
    downPaymentAmount: round2(downPaymentAmount),
    loanAmount: round2(loanAmount),
    buyClosingCosts: round2(buyClosingCosts),
    upfrontBuyCash: round2(upfrontBuyCash),
    monthlyMortgagePI: round2(monthlyPI),
    initialMonthlyPmi: round2(monthlyPmiAmount),
    initialMonthlyBuyTotal: round2(initialMonthlyBuyTotal),
    initialMonthlyRent: round2(input.monthlyRent),
    initialMonthlyDiff: round2(initialMonthlyBuyTotal - input.monthlyRent),
    holdingYears: input.holdingYears,
    breakEvenYear,
    extendedBreakEvenYear,
    winner,
    winnerAmount: round2(Math.abs(netWorthDifference)),
    finalHomeValue: finalRow.homeValue,
    finalLoanBalance: finalRow.loanBalance,
    finalSellingCosts,
    buyerNetEquity: finalRow.homeEquityAfterSale,
    buyerSidePortfolio: finalRow.buyerSidePortfolio,
    buyerTotalNetWorth: finalRow.buyerTotalNetWorth,
    renterTotalNetWorth: finalRow.renterPortfolio,
    netWorthDifference,
    totalBuyCashOut: finalRow.cumulativeBuyCashOut,
    netBuyCost: finalRow.netBuyCost,
    totalRentCashOut: finalRow.cumulativeRentCashOut,
    yearlyRows,
  };
}

export function formatRentVsBuySummary(result: RentVsBuyResult): string {
  if (!result.valid) {
    return "Rent vs. Buy Calculator — enter valid inputs to generate a summary.";
  }
  const { input } = result;
  const breakEvenLabel =
    result.breakEvenYear !== null
      ? `Year ${result.breakEvenYear}`
      : result.extendedBreakEvenYear !== null
        ? `Not within ${result.holdingYears} yrs (Year ${result.extendedBreakEvenYear} on 30-yr horizon)`
        : "Not reached within 30 years";
  const winnerLine =
    result.winner === "buy"
      ? `Buying leads by ${formatUsd(result.winnerAmount)} in net worth after ${result.holdingYears} years`
      : result.winner === "rent"
        ? `Renting + investing leads by ${formatUsd(result.winnerAmount)} in net worth after ${result.holdingYears} years`
        : `Buying and renting tie after ${result.holdingYears} years`;

  return [
    "US Rent vs. Buy Summary",
    `Home Price: ${formatUsd(input.homePrice)} (${input.downPaymentPercent}% down / ${formatUsd(result.downPaymentAmount)}, ${input.mortgageRatePercent}% APR)`,
    `Monthly Rent: ${formatUsd(input.monthlyRent)}/mo (${input.rentGrowthPercent}%/yr rent growth)`,
    `Ownership Costs: ${input.propertyTaxPercent}% property tax + ${input.maintenancePercent}% maintenance/ins. | Investment Return: ${input.investmentReturnPercent}%/yr`,
    `Holding Period: ${result.holdingYears} years`,
    `Break-Even Year: ${breakEvenLabel}`,
    `Outcome: ${winnerLine}`,
    `Buyer Total Net Worth: ${formatUsd(result.buyerTotalNetWorth)} vs. Renter Portfolio: ${formatUsd(result.renterTotalNetWorth)} (${formatSignedUsd(result.netWorthDifference)})`,
    `Total Outflow (Buy vs. Rent): ${formatUsd(result.totalBuyCashOut)} gross (${formatUsd(result.netBuyCost)} net cost) vs. ${formatUsd(result.totalRentCashOut)} rent paid`,
    RENT_VS_BUY_DISCLAIMER,
    "https://randomtopics.app/rent-vs-buy-calculator",
  ].join("\n");
}

export function buildRentVsBuyCsv(result: RentVsBuyResult): string {
  if (!result.valid || result.yearlyRows.length === 0) return "";
  const header =
    "Year,Home Value ($),Loan Balance ($),Buyer Net Worth ($),Renter Portfolio ($),Net Worth Advantage Buy ($),Cumulative Buy Cash Out ($),Cumulative Rent Paid ($)";
  const lines = result.yearlyRows.map((row) =>
    [
      row.year,
      row.homeValue.toFixed(2),
      row.loanBalance.toFixed(2),
      row.buyerTotalNetWorth.toFixed(2),
      row.renterPortfolio.toFixed(2),
      row.netWorthAdvantageBuy.toFixed(2),
      row.cumulativeBuyCashOut.toFixed(2),
      row.cumulativeRentCashOut.toFixed(2),
    ].join(","),
  );
  return `${header}\n${lines.join("\n")}\n`;
}

export interface RentVsBuyReferenceRow {
  scenario: string;
  homePrice: string;
  monthlyRent: string;
  priceToRent: string;
  breakEven: string;
  tenYearWinner: string;
}

export const RENT_VS_BUY_REFERENCE_TABLE: RentVsBuyReferenceRow[] = [
  {
    scenario: "Midwest / Sunbelt Starter",
    homePrice: "$350,000",
    monthlyRent: "$2,100/mo",
    priceToRent: "13.9×",
    breakEven: (() => {
      const r = calculateRentVsBuy({
        ...DEFAULT_RENT_VS_BUY_INPUT,
        homePrice: 350000,
        monthlyRent: 2100,
      });
      return r.extendedBreakEvenYear ? `Year ${r.extendedBreakEvenYear}` : ">30 yrs";
    })(),
    tenYearWinner: (() => {
      const r = calculateRentVsBuy({
        ...DEFAULT_RENT_VS_BUY_INPUT,
        homePrice: 350000,
        monthlyRent: 2100,
      });
      return `${r.winner === "buy" ? "Buy" : "Rent"} +${formatUsd(r.winnerAmount)}`;
    })(),
  },
  {
    scenario: "National Median Home",
    homePrice: "$420,000",
    monthlyRent: "$2,400/mo",
    priceToRent: "14.6×",
    breakEven: (() => {
      const r = calculateRentVsBuy(DEFAULT_RENT_VS_BUY_INPUT);
      return r.extendedBreakEvenYear ? `Year ${r.extendedBreakEvenYear}` : ">30 yrs";
    })(),
    tenYearWinner: (() => {
      const r = calculateRentVsBuy(DEFAULT_RENT_VS_BUY_INPUT);
      return `${r.winner === "buy" ? "Buy" : "Rent"} +${formatUsd(r.winnerAmount)}`;
    })(),
  },
  {
    scenario: "Suburban Family Home",
    homePrice: "$550,000",
    monthlyRent: "$2,800/mo",
    priceToRent: "16.4×",
    breakEven: (() => {
      const r = calculateRentVsBuy({
        ...DEFAULT_RENT_VS_BUY_INPUT,
        homePrice: 550000,
        monthlyRent: 2800,
      });
      return r.extendedBreakEvenYear ? `Year ${r.extendedBreakEvenYear}` : ">30 yrs";
    })(),
    tenYearWinner: (() => {
      const r = calculateRentVsBuy({
        ...DEFAULT_RENT_VS_BUY_INPUT,
        homePrice: 550000,
        monthlyRent: 2800,
      });
      return `${r.winner === "buy" ? "Buy" : "Rent"} +${formatUsd(r.winnerAmount)}`;
    })(),
  },
  {
    scenario: "High-Cost Coastal Metro",
    homePrice: "$850,000",
    monthlyRent: "$3,400/mo",
    priceToRent: "20.8×",
    breakEven: (() => {
      const r = calculateRentVsBuy(RENT_VS_BUY_PRESETS[1].input);
      return r.extendedBreakEvenYear ? `Year ${r.extendedBreakEvenYear}` : ">30 yrs";
    })(),
    tenYearWinner: (() => {
      const r = calculateRentVsBuy(RENT_VS_BUY_PRESETS[1].input);
      return `${r.winner === "buy" ? "Buy" : "Rent"} +${formatUsd(r.winnerAmount)}`;
    })(),
  },
];
