// US Home Affordability Calculator pure logic — 28%/36% DTI rules with Conservative, Comfortable & Stretch tiers.
// Zero AI, 100% browser-side.

export type AffordabilityTierId = "conservative" | "comfortable" | "stretch";

export interface HomeAffordabilityInput {
  annualIncome: number;
  monthlyDebts: number;
  downPaymentCash: number;
  interestRateApr: number;
  loanTermYears: number;
  propertyTaxRatePercent: number;
  annualInsurance: number;
  monthlyHoa?: number;
  annualPmiRatePercent?: number;
}

export interface AffordabilityTierResult {
  id: AffordabilityTierId;
  label: string;
  tagline: string;
  frontEndLimitPercent: number;
  backEndLimitPercent: number;
  maxMonthlyHousingBudget: number;
  limitingFactor: "front-end" | "back-end";
  maxHomePrice: number;
  loanAmount: number;
  downPaymentCash: number;
  downPaymentPercent: number;
  ltvPercent: number;
  requiresPmi: boolean;
  monthlyPI: number;
  monthlyTax: number;
  monthlyInsurance: number;
  monthlyPmi: number;
  monthlyHoa: number;
  totalMonthlyPiti: number;
  actualFrontEndDtiPercent: number;
  actualBackEndDtiPercent: number;
}

export interface HomeAffordabilityResult {
  valid: boolean;
  error?: string;
  annualIncome: number;
  monthlyGrossIncome: number;
  monthlyDebts: number;
  currentDebtToIncomePercent: number;
  downPaymentCash: number;
  interestRateApr: number;
  loanTermYears: number;
  propertyTaxRatePercent: number;
  annualInsurance: number;
  monthlyHoa: number;
  annualPmiRatePercent: number;
  tiers: Record<AffordabilityTierId, AffordabilityTierResult>;
  orderedTiers: AffordabilityTierResult[];
}

export interface HomeAffordabilityPreset {
  id: string;
  label: string;
  badge: string;
  subtitle: string;
  input: HomeAffordabilityInput;
}

export const AFFORDABILITY_TERM_CHIPS = [15, 20, 30] as const;
export const DEFAULT_PMI_RATE_PERCENT = 0.8;

const TIER_CONFIGS: {
  id: AffordabilityTierId;
  label: string;
  tagline: string;
  frontPct: number;
  backPct: number;
}[] = [
  {
    id: "conservative",
    label: "Conservative",
    tagline: "25% housing / 33% total DTI",
    frontPct: 25,
    backPct: 33,
  },
  {
    id: "comfortable",
    label: "Comfortable",
    tagline: "Classic US 28% / 36% DTI rule",
    frontPct: 28,
    backPct: 36,
  },
  {
    id: "stretch",
    label: "Stretch",
    tagline: "31% housing / 43% FHA & QM cap",
    frontPct: 31,
    backPct: 43,
  },
];

export const DEFAULT_HOME_AFFORDABILITY_INPUT: HomeAffordabilityInput = {
  annualIncome: 120000,
  monthlyDebts: 600,
  downPaymentCash: 60000,
  interestRateApr: 6.5,
  loanTermYears: 30,
  propertyTaxRatePercent: 1.15,
  annualInsurance: 1800,
  monthlyHoa: 0,
  annualPmiRatePercent: DEFAULT_PMI_RATE_PERCENT,
};

export const HOME_AFFORDABILITY_PRESETS: HomeAffordabilityPreset[] = [
  {
    id: "first-time-95k",
    label: "First-Time Buyer ($95k)",
    badge: "$35k down",
    subtitle: "$95k income · $450/mo debt · $35k down · 6.5% APR",
    input: {
      annualIncome: 95000,
      monthlyDebts: 450,
      downPaymentCash: 35000,
      interestRateApr: 6.5,
      loanTermYears: 30,
      propertyTaxRatePercent: 1.15,
      annualInsurance: 1650,
      monthlyHoa: 0,
      annualPmiRatePercent: DEFAULT_PMI_RATE_PERCENT,
    },
  },
  {
    id: "dual-income-150k",
    label: "Dual-Income Family ($150k)",
    badge: "$90k down",
    subtitle: "$150k income · $750/mo debt · $90k down · 6.5% APR",
    input: {
      annualIncome: 150000,
      monthlyDebts: 750,
      downPaymentCash: 90000,
      interestRateApr: 6.5,
      loanTermYears: 30,
      propertyTaxRatePercent: 1.2,
      annualInsurance: 2100,
      monthlyHoa: 100,
      annualPmiRatePercent: DEFAULT_PMI_RATE_PERCENT,
    },
  },
  {
    id: "high-earner-240k",
    label: "High-Cost Metro ($240k)",
    badge: "$180k down",
    subtitle: "$240k income · $1,200/mo debt · $180k down · 6.375% APR",
    input: {
      annualIncome: 240000,
      monthlyDebts: 1200,
      downPaymentCash: 180000,
      interestRateApr: 6.375,
      loanTermYears: 30,
      propertyTaxRatePercent: 1.25,
      annualInsurance: 2600,
      monthlyHoa: 250,
      annualPmiRatePercent: DEFAULT_PMI_RATE_PERCENT,
    },
  },
];

export const HOME_AFFORDABILITY_DISCLAIMER =
  "For informational estimates only — not financial, mortgage, or real estate advice. Actual lender pre-approval depends on credit score, reserve requirements, loan program (Conventional, FHA, VA), county property taxes, and closing costs.";

export function formatUsd(value: number, decimals = 0): string {
  if (!Number.isFinite(value)) return "$0";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

function monthlyAmortizedPayment(
  principal: number,
  monthlyRate: number,
  months: number,
): number {
  if (principal <= 0 || months <= 0) return 0;
  if (monthlyRate <= 0) return principal / months;
  const factor = Math.pow(1 + monthlyRate, months);
  return principal * ((monthlyRate * factor) / (factor - 1));
}

function computePitiForPrice(
  price: number,
  downPaymentCash: number,
  monthlyRate: number,
  months: number,
  propertyTaxRatePercent: number,
  monthlyInsurance: number,
  monthlyHoa: number,
  pmiRatePercent: number,
) {
  const safePrice = Math.max(0, price);
  const effectiveDown = Math.min(downPaymentCash, safePrice);
  const loanAmount = Math.max(0, safePrice - effectiveDown);
  const monthlyPI = monthlyAmortizedPayment(loanAmount, monthlyRate, months);
  const monthlyTax = (safePrice * (propertyTaxRatePercent / 100)) / 12;
  const requiresPmi = loanAmount > 0 && effectiveDown < safePrice * 0.2 - 0.01;
  const monthlyPmi = requiresPmi
    ? (loanAmount * (pmiRatePercent / 100)) / 12
    : 0;
  const totalMonthlyPiti =
    monthlyPI + monthlyTax + monthlyInsurance + monthlyHoa + monthlyPmi;

  return {
    loanAmount,
    effectiveDown,
    requiresPmi,
    monthlyPI,
    monthlyTax,
    monthlyInsurance,
    monthlyPmi,
    monthlyHoa,
    totalMonthlyPiti,
  };
}

function solveTier(
  tierCfg: (typeof TIER_CONFIGS)[number],
  monthlyGrossIncome: number,
  monthlyDebts: number,
  downPaymentCash: number,
  monthlyRate: number,
  months: number,
  propertyTaxRatePercent: number,
  monthlyInsurance: number,
  monthlyHoa: number,
  pmiRatePercent: number,
): AffordabilityTierResult {
  const maxByFrontEnd = monthlyGrossIncome * (tierCfg.frontPct / 100);
  const maxByBackEnd = Math.max(
    0,
    monthlyGrossIncome * (tierCfg.backPct / 100) - monthlyDebts,
  );
  const limitingFactor: "front-end" | "back-end" =
    maxByFrontEnd <= maxByBackEnd ? "front-end" : "back-end";
  const maxMonthlyHousingBudget = Math.max(
    0,
    Math.min(maxByFrontEnd, maxByBackEnd),
  );

  const fixedMonthly = monthlyInsurance + monthlyHoa;
  let maxHomePrice = 0;

  if (maxMonthlyHousingBudget > fixedMonthly) {
    const taxMonthlyFactor = propertyTaxRatePercent / 100 / 12;
    const atDownCash = computePitiForPrice(
      downPaymentCash,
      downPaymentCash,
      monthlyRate,
      months,
      propertyTaxRatePercent,
      monthlyInsurance,
      monthlyHoa,
      pmiRatePercent,
    );

    if (atDownCash.totalMonthlyPiti > maxMonthlyHousingBudget) {
      // Even an all-cash purchase at downPaymentCash exceeds monthly tax + insurance + HOA budget
      maxHomePrice =
        taxMonthlyFactor > 0
          ? Math.min(
              downPaymentCash,
              (maxMonthlyHousingBudget - fixedMonthly) / taxMonthlyFactor,
            )
          : downPaymentCash;
    } else {
      let lo = downPaymentCash;
      let hi = Math.max(downPaymentCash * 2, 100_000);
      while (
        hi < 50_000_000 &&
        computePitiForPrice(
          hi,
          downPaymentCash,
          monthlyRate,
          months,
          propertyTaxRatePercent,
          monthlyInsurance,
          monthlyHoa,
          pmiRatePercent,
        ).totalMonthlyPiti <= maxMonthlyHousingBudget
      ) {
        hi *= 2;
      }

      for (let i = 0; i < 64; i++) {
        const mid = (lo + hi) / 2;
        const piti = computePitiForPrice(
          mid,
          downPaymentCash,
          monthlyRate,
          months,
          propertyTaxRatePercent,
          monthlyInsurance,
          monthlyHoa,
          pmiRatePercent,
        );
        if (piti.totalMonthlyPiti <= maxMonthlyHousingBudget) {
          lo = mid;
        } else {
          hi = mid;
        }
      }
      maxHomePrice = Math.floor(lo);
    }
  }

  const piti =
    maxHomePrice > 0
      ? computePitiForPrice(
          maxHomePrice,
          downPaymentCash,
          monthlyRate,
          months,
          propertyTaxRatePercent,
          monthlyInsurance,
          monthlyHoa,
          pmiRatePercent,
        )
      : {
          loanAmount: 0,
          effectiveDown: 0,
          requiresPmi: false,
          monthlyPI: 0,
          monthlyTax: 0,
          monthlyInsurance: 0,
          monthlyPmi: 0,
          monthlyHoa: 0,
          totalMonthlyPiti: 0,
        };

  const downPaymentPercent =
    maxHomePrice > 0 ? (piti.effectiveDown / maxHomePrice) * 100 : 0;
  const ltvPercent =
    maxHomePrice > 0 ? (piti.loanAmount / maxHomePrice) * 100 : 0;
  const actualFrontEndDtiPercent =
    monthlyGrossIncome > 0
      ? (piti.totalMonthlyPiti / monthlyGrossIncome) * 100
      : 0;
  const actualBackEndDtiPercent =
    monthlyGrossIncome > 0
      ? ((piti.totalMonthlyPiti + monthlyDebts) / monthlyGrossIncome) * 100
      : 0;

  return {
    id: tierCfg.id,
    label: tierCfg.label,
    tagline: tierCfg.tagline,
    frontEndLimitPercent: tierCfg.frontPct,
    backEndLimitPercent: tierCfg.backPct,
    maxMonthlyHousingBudget,
    limitingFactor,
    maxHomePrice,
    loanAmount: piti.loanAmount,
    downPaymentCash: piti.effectiveDown,
    downPaymentPercent,
    ltvPercent,
    requiresPmi: piti.requiresPmi,
    monthlyPI: piti.monthlyPI,
    monthlyTax: piti.monthlyTax,
    monthlyInsurance: piti.monthlyInsurance,
    monthlyPmi: piti.monthlyPmi,
    monthlyHoa: piti.monthlyHoa,
    totalMonthlyPiti: piti.totalMonthlyPiti,
    actualFrontEndDtiPercent,
    actualBackEndDtiPercent,
  };
}

export function calculateHomeAffordability(
  input: HomeAffordabilityInput,
): HomeAffordabilityResult {
  const {
    annualIncome,
    monthlyDebts,
    downPaymentCash,
    interestRateApr,
    loanTermYears,
    propertyTaxRatePercent,
    annualInsurance,
  } = input;
  const monthlyHoa = input.monthlyHoa ?? 0;
  const annualPmiRatePercent =
    input.annualPmiRatePercent ?? DEFAULT_PMI_RATE_PERCENT;

  const emptyTier = (cfg: (typeof TIER_CONFIGS)[number]): AffordabilityTierResult => ({
    id: cfg.id,
    label: cfg.label,
    tagline: cfg.tagline,
    frontEndLimitPercent: cfg.frontPct,
    backEndLimitPercent: cfg.backPct,
    maxMonthlyHousingBudget: 0,
    limitingFactor: "front-end",
    maxHomePrice: 0,
    loanAmount: 0,
    downPaymentCash: 0,
    downPaymentPercent: 0,
    ltvPercent: 0,
    requiresPmi: false,
    monthlyPI: 0,
    monthlyTax: 0,
    monthlyInsurance: 0,
    monthlyPmi: 0,
    monthlyHoa: 0,
    totalMonthlyPiti: 0,
    actualFrontEndDtiPercent: 0,
    actualBackEndDtiPercent: 0,
  });

  const emptyTiers = {
    conservative: emptyTier(TIER_CONFIGS[0]),
    comfortable: emptyTier(TIER_CONFIGS[1]),
    stretch: emptyTier(TIER_CONFIGS[2]),
  };

  const empty: HomeAffordabilityResult = {
    valid: false,
    annualIncome,
    monthlyGrossIncome: 0,
    monthlyDebts,
    currentDebtToIncomePercent: 0,
    downPaymentCash,
    interestRateApr,
    loanTermYears,
    propertyTaxRatePercent,
    annualInsurance,
    monthlyHoa,
    annualPmiRatePercent,
    tiers: emptyTiers,
    orderedTiers: [emptyTiers.conservative, emptyTiers.comfortable, emptyTiers.stretch],
  };

  if (!Number.isFinite(annualIncome) || annualIncome <= 0 || annualIncome > 50_000_000) {
    return { ...empty, error: "Enter an annual household income between $1 and $50,000,000." };
  }
  if (!Number.isFinite(monthlyDebts) || monthlyDebts < 0 || monthlyDebts > 1_000_000) {
    return { ...empty, error: "Monthly debt payments must be $0 or greater." };
  }
  if (!Number.isFinite(downPaymentCash) || downPaymentCash < 0 || downPaymentCash > 50_000_000) {
    return { ...empty, error: "Down payment cash must be $0 or greater." };
  }
  if (!Number.isFinite(interestRateApr) || interestRateApr < 0 || interestRateApr > 25) {
    return { ...empty, error: "Mortgage interest rate (APR) must be between 0% and 25%." };
  }
  if (!Number.isFinite(loanTermYears) || loanTermYears < 1 || loanTermYears > 40) {
    return { ...empty, error: "Loan term must be between 1 and 40 years." };
  }
  if (!Number.isFinite(propertyTaxRatePercent) || propertyTaxRatePercent < 0 || propertyTaxRatePercent > 10) {
    return { ...empty, error: "Property tax rate must be between 0% and 10%." };
  }
  if (!Number.isFinite(annualInsurance) || annualInsurance < 0 || annualInsurance > 100_000) {
    return { ...empty, error: "Annual homeowners insurance must be between $0 and $100,000." };
  }
  if (!Number.isFinite(monthlyHoa) || monthlyHoa < 0 || monthlyHoa > 20_000) {
    return { ...empty, error: "Monthly HOA must be between $0 and $20,000." };
  }

  const termYrs = Math.round(loanTermYears);
  const months = termYrs * 12;
  const monthlyRate = interestRateApr / 100 / 12;
  const monthlyGrossIncome = annualIncome / 12;
  const monthlyInsurance = annualInsurance / 12;

  const solved = TIER_CONFIGS.map((cfg) =>
    solveTier(
      cfg,
      monthlyGrossIncome,
      monthlyDebts,
      downPaymentCash,
      monthlyRate,
      months,
      propertyTaxRatePercent,
      monthlyInsurance,
      monthlyHoa,
      annualPmiRatePercent,
    ),
  );

  const tiers: Record<AffordabilityTierId, AffordabilityTierResult> = {
    conservative: solved[0],
    comfortable: solved[1],
    stretch: solved[2],
  };

  return {
    valid: true,
    annualIncome,
    monthlyGrossIncome,
    monthlyDebts,
    currentDebtToIncomePercent: (monthlyDebts / monthlyGrossIncome) * 100,
    downPaymentCash,
    interestRateApr,
    loanTermYears: termYrs,
    propertyTaxRatePercent,
    annualInsurance,
    monthlyHoa,
    annualPmiRatePercent,
    tiers,
    orderedTiers: solved,
  };
}

export function formatHomeAffordabilitySummary(
  result: HomeAffordabilityResult,
  selectedTier: AffordabilityTierId = "comfortable",
): string {
  if (!result.valid) return "Invalid home affordability inputs.";
  const tier = result.tiers[selectedTier];
  return [
    "US Home Affordability Calculator Summary (28/36 DTI)",
    `Household Income: ${formatUsd(result.annualIncome)}/yr (${formatUsd(result.monthlyGrossIncome, 0)}/mo) | Monthly Debts: ${formatUsd(result.monthlyDebts)}/mo | Down Payment Cash: ${formatUsd(result.downPaymentCash)}`,
    `Loan Assumptions: ${result.loanTermYears}-yr fixed @ ${result.interestRateApr.toFixed(3)}% APR | Tax ${result.propertyTaxRatePercent.toFixed(2)}%/yr | Insurance ${formatUsd(result.annualInsurance)}/yr${result.monthlyHoa > 0 ? ` | HOA ${formatUsd(result.monthlyHoa)}/mo` : ""}`,
    `Conservative (25/33 DTI): ${formatUsd(result.tiers.conservative.maxHomePrice)} (${formatUsd(result.tiers.conservative.totalMonthlyPiti, 0)}/mo PITI)`,
    `Comfortable (28/36 DTI): ${formatUsd(result.tiers.comfortable.maxHomePrice)} (${formatUsd(result.tiers.comfortable.totalMonthlyPiti, 0)}/mo PITI)`,
    `Stretch (31/43 DTI): ${formatUsd(result.tiers.stretch.maxHomePrice)} (${formatUsd(result.tiers.stretch.totalMonthlyPiti, 0)}/mo PITI)`,
    `Selected (${tier.label}): ${formatUsd(tier.maxHomePrice)} | P&I ${formatUsd(tier.monthlyPI, 0)} + Tax ${formatUsd(tier.monthlyTax, 0)} + Ins ${formatUsd(tier.monthlyInsurance, 0)}${tier.monthlyPmi > 0 ? ` + PMI ${formatUsd(tier.monthlyPmi, 0)}` : ""}${tier.monthlyHoa > 0 ? ` + HOA ${formatUsd(tier.monthlyHoa, 0)}` : ""} = ${formatUsd(tier.totalMonthlyPiti, 0)}/mo`,
    "For informational estimates only — not financial, mortgage, or real estate advice.",
    "Calculate yours: https://randomtopics.app/home-affordability-calculator",
  ].join("\n");
}

export interface HomeAffordabilityReferenceRow {
  incomeLabel: string;
  downCash: string;
  conservativePrice: string;
  comfortablePrice: string;
  stretchPrice: string;
  comfortablePiti: string;
}

export const HOME_AFFORDABILITY_REFERENCE_TABLE: HomeAffordabilityReferenceRow[] = [
  { income: 75000, debts: 400, down: 30000, ins: 1500 },
  { income: 100000, debts: 500, down: 50000, ins: 1700 },
  { income: 125000, debts: 650, down: 70000, ins: 1900 },
  { income: 150000, debts: 750, down: 90000, ins: 2100 },
  { income: 200000, debts: 1000, down: 130000, ins: 2400 },
  { income: 250000, debts: 1200, down: 180000, ins: 2800 },
].map((row) => {
  const res = calculateHomeAffordability({
    annualIncome: row.income,
    monthlyDebts: row.debts,
    downPaymentCash: row.down,
    interestRateApr: 6.5,
    loanTermYears: 30,
    propertyTaxRatePercent: 1.15,
    annualInsurance: row.ins,
    monthlyHoa: 0,
  });
  return {
    incomeLabel: formatUsd(row.income),
    downCash: formatUsd(row.down),
    conservativePrice: formatUsd(res.tiers.conservative.maxHomePrice),
    comfortablePrice: formatUsd(res.tiers.comfortable.maxHomePrice),
    stretchPrice: formatUsd(res.tiers.stretch.maxHomePrice),
    comfortablePiti: `${formatUsd(res.tiers.comfortable.totalMonthlyPiti, 0)}/mo`,
  };
});
