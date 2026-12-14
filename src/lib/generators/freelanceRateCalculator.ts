// Pure browser-side Freelance Rate Calculator math engine (Item #1521).
// Reverse-calculates Minimum Suggested Hourly Rate, Full-Day Rate, Weekly Revenue,
// Monthly Gross Target, and Project Quote Benchmarks from Target After-Tax Annual Income,
// Annual Business Expenses, Combined Tax Rate %, Paid Vacation Weeks, and Weekly Billable Hours.

export interface FreelanceRateInput {
  targetNetAnnual: number;
  annualExpenses: number;
  combinedTaxRatePercent: number;
  ptoWeeks: number;
  billableHoursPerWeek: number;
}

export interface ProjectQuoteTier {
  label: string;
  hours: number;
  baseQuote: number;
  bufferedQuote: number; // +15% scope buffer
  useCase: string;
}

export interface BillableSensitivityRow {
  billableHoursPerWeek: number;
  annualBillableHours: number;
  requiredHourlyRate: number;
  dayRate8h: number;
  isCurrent: boolean;
}

export interface FreelanceRateResult {
  valid: boolean;
  error?: string;
  targetNetAnnual: number;
  annualExpenses: number;
  combinedTaxRatePercent: number;
  ptoWeeks: number;
  workingWeeks: number;
  billableHoursPerWeek: number;
  annualBillableHours: number;
  utilizationPercent: number;
  requiredPreTaxProfit: number;
  estimatedAnnualTaxes: number;
  requiredGrossRevenue: number;
  minimumHourlyRate: number;
  dayRateFullDay: number;
  effectiveWorkdayRevenue: number;
  weeklyRevenue: number;
  monthlyGrossRevenue: number;
  monthlyNetTakeHome: number;
  effectiveHourlyTakeHome40h: number;
  netSharePercent: number;
  taxSharePercent: number;
  expenseSharePercent: number;
  projectQuotes: ProjectQuoteTier[];
  billableSensitivity: BillableSensitivityRow[];
}

export interface FreelanceRatePreset {
  id: "designer" | "developer" | "consultant";
  label: string;
  badge: string;
  tagline: string;
  input: FreelanceRateInput;
}

export interface FreelanceBenchmarkRow {
  role: string;
  targetNet: string;
  expenses: string;
  billableHrs: string;
  suggestedHourly: string;
  dayRate8h: string;
}

export const FREELANCE_RATE_DISCLAIMER =
  "For informational pricing & tax estimates only — not CPA, legal, or financial advice.";

export const FREELANCE_TAX_CHIPS = [22, 28, 32, 36] as const;
export const FREELANCE_PTO_CHIPS = [2, 4, 6, 8] as const;
export const FREELANCE_BILLABLE_CHIPS = [20, 25, 30, 35] as const;

export const FREELANCE_RATE_PRESETS: readonly FreelanceRatePreset[] = [
  {
    id: "designer",
    label: "Designer",
    badge: "$80k net · 25h/wk",
    tagline: "UX/Brand Designer · $10k tools & health · 28% tax · 4 wks PTO",
    input: {
      targetNetAnnual: 80000,
      annualExpenses: 10000,
      combinedTaxRatePercent: 28,
      ptoWeeks: 4,
      billableHoursPerWeek: 25,
    },
  },
  {
    id: "developer",
    label: "Developer",
    badge: "$125k net · 28h/wk",
    tagline: "Full-Stack Engineer · $14k overhead · 32% tax · 4 wks PTO",
    input: {
      targetNetAnnual: 125000,
      annualExpenses: 14000,
      combinedTaxRatePercent: 32,
      ptoWeeks: 4,
      billableHoursPerWeek: 28,
    },
  },
  {
    id: "consultant",
    label: "Consultant",
    badge: "$150k net · 22h/wk",
    tagline: "Strategy / Fractional Advisor · $18k expenses · 34% tax · 6 wks PTO",
    input: {
      targetNetAnnual: 150000,
      annualExpenses: 18000,
      combinedTaxRatePercent: 34,
      ptoWeeks: 6,
      billableHoursPerWeek: 22,
    },
  },
] as const;

export const DEFAULT_FREELANCE_RATE_INPUT: FreelanceRateInput = {
  ...FREELANCE_RATE_PRESETS[0].input,
};

function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

export function formatFreelanceUsd(amount: number, decimals = 0): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(safe);
}

export function calculateFreelanceRate(
  input: FreelanceRateInput,
): FreelanceRateResult {
  const targetNetAnnual = Number.isFinite(input.targetNetAnnual)
    ? input.targetNetAnnual
    : NaN;
  const annualExpenses = Number.isFinite(input.annualExpenses)
    ? input.annualExpenses
    : NaN;
  const combinedTaxRatePercent = Number.isFinite(input.combinedTaxRatePercent)
    ? input.combinedTaxRatePercent
    : NaN;
  const ptoWeeks = Number.isFinite(input.ptoWeeks) ? input.ptoWeeks : NaN;
  const billableHoursPerWeek = Number.isFinite(input.billableHoursPerWeek)
    ? input.billableHoursPerWeek
    : NaN;

  const empty = (error: string): FreelanceRateResult => ({
    valid: false,
    error,
    targetNetAnnual: Math.max(0, Number.isFinite(targetNetAnnual) ? targetNetAnnual : 0),
    annualExpenses: Math.max(0, Number.isFinite(annualExpenses) ? annualExpenses : 0),
    combinedTaxRatePercent: Math.max(
      0,
      Number.isFinite(combinedTaxRatePercent) ? combinedTaxRatePercent : 0,
    ),
    ptoWeeks: Math.max(0, Number.isFinite(ptoWeeks) ? ptoWeeks : 0),
    workingWeeks: 0,
    billableHoursPerWeek: Math.max(
      0,
      Number.isFinite(billableHoursPerWeek) ? billableHoursPerWeek : 0,
    ),
    annualBillableHours: 0,
    utilizationPercent: 0,
    requiredPreTaxProfit: 0,
    estimatedAnnualTaxes: 0,
    requiredGrossRevenue: 0,
    minimumHourlyRate: 0,
    dayRateFullDay: 0,
    effectiveWorkdayRevenue: 0,
    weeklyRevenue: 0,
    monthlyGrossRevenue: 0,
    monthlyNetTakeHome: 0,
    effectiveHourlyTakeHome40h: 0,
    netSharePercent: 0,
    taxSharePercent: 0,
    expenseSharePercent: 0,
    projectQuotes: [],
    billableSensitivity: [],
  });

  if (!Number.isFinite(targetNetAnnual) || targetNetAnnual <= 0) {
    return empty("Enter a target after-tax annual income greater than $0.");
  }
  if (!Number.isFinite(annualExpenses) || annualExpenses < 0) {
    return empty("Annual business expenses must be $0 or greater.");
  }
  if (
    !Number.isFinite(combinedTaxRatePercent) ||
    combinedTaxRatePercent < 0 ||
    combinedTaxRatePercent >= 90
  ) {
    return empty("Combined tax rate must be between 0% and 89.9%.");
  }
  if (!Number.isFinite(ptoWeeks) || ptoWeeks < 0 || ptoWeeks >= 52) {
    return empty("Paid vacation & holiday weeks must be between 0 and 51.");
  }
  if (
    !Number.isFinite(billableHoursPerWeek) ||
    billableHoursPerWeek <= 0 ||
    billableHoursPerWeek > 80
  ) {
    return empty("Weekly billable hours must be between 1 and 80.");
  }

  const workingWeeks = round2(52 - ptoWeeks);
  const annualBillableHours = round2(workingWeeks * billableHoursPerWeek);
  const utilizationPercent = round2((billableHoursPerWeek / 40) * 100);

  // Schedule C accounting: business expenses are deducted before taxes apply to net profit.
  // Net Take-Home = Pre-Tax Profit * (1 - taxRate)  =>  Pre-Tax Profit = targetNet / (1 - taxRate)
  const taxFraction = combinedTaxRatePercent / 100;
  const requiredPreTaxProfit = round2(targetNetAnnual / (1 - taxFraction));
  const estimatedAnnualTaxes = round2(requiredPreTaxProfit - targetNetAnnual);
  const requiredGrossRevenue = round2(requiredPreTaxProfit + annualExpenses);

  const minimumHourlyRate = round2(requiredGrossRevenue / annualBillableHours);
  const dayRateFullDay = round2(minimumHourlyRate * 8);
  const weeklyRevenue = round2(requiredGrossRevenue / workingWeeks);
  const effectiveWorkdayRevenue = round2(weeklyRevenue / 5);
  const monthlyGrossRevenue = round2(requiredGrossRevenue / 12);
  const monthlyNetTakeHome = round2(targetNetAnnual / 12);
  const effectiveHourlyTakeHome40h = round2(targetNetAnnual / (workingWeeks * 40));

  const netSharePercent = round2((targetNetAnnual / requiredGrossRevenue) * 100);
  const taxSharePercent = round2((estimatedAnnualTaxes / requiredGrossRevenue) * 100);
  const expenseSharePercent = round2(
    Math.max(0, 100 - netSharePercent - taxSharePercent),
  );

  const projectDefs: { label: string; hours: number; useCase: string }[] = [
    { label: "10-Hr Mini Audit / Fix", hours: 10, useCase: "UX audit, bug sprint, or strategy review" },
    { label: "20-Hr Discovery / Landing Page", hours: 20, useCase: "Brand sprint, wireframe, or API integration" },
    { label: "40-Hr Core Sprint (1 Week)", hours: 40, useCase: "Full deliverable or monthly retainer anchor" },
    { label: "80-Hr Full Project Build", hours: 80, useCase: "End-to-end product design, app, or launch" },
    { label: "120-Hr Flagship Engagement", hours: 120, useCase: "Multi-month architecture or fractional rollout" },
  ];

  const projectQuotes: ProjectQuoteTier[] = projectDefs.map((tier) => {
    const baseQuote = round2(minimumHourlyRate * tier.hours);
    const bufferedQuote = round2(baseQuote * 1.15);
    return {
      label: tier.label,
      hours: tier.hours,
      baseQuote,
      bufferedQuote,
      useCase: tier.useCase,
    };
  });

  const sensitivityHours = [20, 25, 30, 35, 40];
  const billableSensitivity: BillableSensitivityRow[] = sensitivityHours.map((hrs) => {
    const annualHrs = round2(workingWeeks * hrs);
    const reqHourly = round2(requiredGrossRevenue / annualHrs);
    return {
      billableHoursPerWeek: hrs,
      annualBillableHours: annualHrs,
      requiredHourlyRate: reqHourly,
      dayRate8h: round2(reqHourly * 8),
      isCurrent: Math.abs(hrs - billableHoursPerWeek) < 0.01,
    };
  });

  return {
    valid: true,
    targetNetAnnual: round2(targetNetAnnual),
    annualExpenses: round2(annualExpenses),
    combinedTaxRatePercent: round2(combinedTaxRatePercent),
    ptoWeeks: round2(ptoWeeks),
    workingWeeks,
    billableHoursPerWeek: round2(billableHoursPerWeek),
    annualBillableHours,
    utilizationPercent,
    requiredPreTaxProfit,
    estimatedAnnualTaxes,
    requiredGrossRevenue,
    minimumHourlyRate,
    dayRateFullDay,
    effectiveWorkdayRevenue,
    weeklyRevenue,
    monthlyGrossRevenue,
    monthlyNetTakeHome,
    effectiveHourlyTakeHome40h,
    netSharePercent,
    taxSharePercent,
    expenseSharePercent,
    projectQuotes,
    billableSensitivity,
  };
}

export function formatFreelanceRateSummary(result: FreelanceRateResult): string {
  if (!result.valid) {
    return `Freelance Rate Calculator: ${result.error ?? "Invalid inputs"}`;
  }
  const sprint40 = result.projectQuotes.find((q) => q.hours === 40);
  return [
    "Freelance Rate Calculator Summary (US 1099 Pricing)",
    `Target After-Tax Income: ${formatFreelanceUsd(result.targetNetAnnual)}/yr (${formatFreelanceUsd(result.monthlyNetTakeHome)}/mo)`,
    `Annual Business Expenses: ${formatFreelanceUsd(result.annualExpenses)} | Combined Tax Rate: ${result.combinedTaxRatePercent}%`,
    `Required Gross Revenue: ${formatFreelanceUsd(result.requiredGrossRevenue)}/yr (${formatFreelanceUsd(result.monthlyGrossRevenue)}/mo)`,
    `Schedule: ${result.workingWeeks} working wks (${result.ptoWeeks} wks PTO) × ${result.billableHoursPerWeek} billable hrs/wk = ${result.annualBillableHours.toLocaleString("en-US")} billable hrs/yr`,
    `Minimum Suggested Hourly Rate: ${formatFreelanceUsd(result.minimumHourlyRate, 2)}/hr`,
    `8-Hr Full-Day Rate: ${formatFreelanceUsd(result.dayRateFullDay)}/day | Weekly Revenue: ${formatFreelanceUsd(result.weeklyRevenue)}/wk`,
    sprint40
      ? `40-Hr Project Quote: ${formatFreelanceUsd(sprint40.baseQuote)} (w/ +15% buffer: ${formatFreelanceUsd(sprint40.bufferedQuote)})`
      : "",
    FREELANCE_RATE_DISCLAIMER,
    "https://randomtopics.app/freelance-rate-calculator",
  ]
    .filter(Boolean)
    .join("\n");
}

export const FREELANCE_RATE_BENCHMARK_TABLE: readonly FreelanceBenchmarkRow[] = [
  {
    role: "Copywriter / Content Specialist",
    targetNet: "$65,000",
    expenses: "$7,000",
    billableHrs: "25 hrs/wk (48 wks)",
    suggestedHourly: "$81.00/hr",
    dayRate8h: "$648/day",
  },
  {
    role: "Product / Brand Designer",
    targetNet: "$80,000",
    expenses: "$10,000",
    billableHrs: "25 hrs/wk (48 wks)",
    suggestedHourly: "$100.93/hr",
    dayRate8h: "$807/day",
  },
  {
    role: "Paid Media / SEO Consultant",
    targetNet: "$100,000",
    expenses: "$12,000",
    billableHrs: "25 hrs/wk (48 wks)",
    suggestedHourly: "$129.05/hr",
    dayRate8h: "$1,032/day",
  },
  {
    role: "Full-Stack / AI Developer",
    targetNet: "$125,000",
    expenses: "$14,000",
    billableHrs: "28 hrs/wk (48 wks)",
    suggestedHourly: "$147.19/hr",
    dayRate8h: "$1,178/day",
  },
  {
    role: "Fractional Executive / Advisor",
    targetNet: "$150,000",
    expenses: "$18,000",
    billableHrs: "22 hrs/wk (46 wks)",
    suggestedHourly: "$242.37/hr",
    dayRate8h: "$1,939/day",
  },
] as const;
