export interface FourOhOneKInput {
  currentAge: number;
  retirementAge: number;
  annualSalary: number;
  personalContributionPercent: number;
  employerMatchPercent: number;
  employerMatchCapPercent: number;
  annualReturnPercent: number;
  currentBalance: number;
  annualSalaryGrowthPercent: number;
  enforceIrsLimit: boolean;
}

export interface FourOhOneKYearRow {
  year: number;
  age: number;
  salary: number;
  personalContribution: number;
  employerMatch: number;
  investmentGrowth: number;
  endingBalance: number;
  cumulativePersonal: number;
  cumulativeEmployerMatch: number;
  cumulativeGrowth: number;
  irsLimit: number;
  cappedByIrs: boolean;
}

export interface FourOhOneKResult {
  valid: boolean;
  error?: string;
  currentAge: number;
  retirementAge: number;
  yearsToRetirement: number;
  annualSalary: number;
  personalContributionPercent: number;
  employerMatchPercent: number;
  employerMatchCapPercent: number;
  annualReturnPercent: number;
  startingBalance: number;
  annualSalaryGrowthPercent: number;
  enforceIrsLimit: boolean;
  finalBalance: number;
  totalPersonalContributions: number;
  totalPersonalWithStart: number;
  totalEmployerMatch: number;
  totalInvestmentGrowth: number;
  personalSharePercent: number;
  employerMatchSharePercent: number;
  growthSharePercent: number;
  year1EmployeeContribution: number;
  year1EmployerMatch: number;
  year1TotalContribution: number;
  year1IrsLimit: number;
  year1IrsUtilizationPercent: number;
  isCappedInYear1: boolean;
  matchLeftOnTableYear1: number;
  monthlyIncomeAt4Pct: number;
  schedule: FourOhOneKYearRow[];
}

export interface FourOhOneKPreset {
  id: "early-starter" | "mid-career-match" | "catch-up-50";
  label: string;
  badge: string;
  subtitle: string;
  input: FourOhOneKInput;
}

export interface FourOhOneKReferenceRow {
  scenario: string;
  salary: string;
  employeePct: string;
  employerMatch: string;
  totalPersonalAndMatch: string;
  balanceAt65: string;
  employerMatchShare: string;
}

export const IRS_401K_LIMITS = {
  year2025: {
    year: 2025,
    under50: 23500,
    age50Plus: 31000,
    age60To63: 34750,
    totalUnder50: 70000,
    totalAge50Plus: 77500,
  },
  year2026: {
    year: 2026,
    under50: 24500,
    age50Plus: 32500,
    age60To63: 35750,
    totalUnder50: 72000,
    totalAge50Plus: 80000,
  },
} as const;

export const FOUR_OH_ONE_K_DISCLAIMER =
  "For informational estimates only — not financial, tax, or retirement advice. IRS 401(k) elective deferral caps adjust annually for inflation, and market returns vary year to year.";

export const DEFAULT_401K_INPUT: FourOhOneKInput = {
  currentAge: 32,
  retirementAge: 65,
  annualSalary: 90000,
  personalContributionPercent: 10,
  employerMatchPercent: 50,
  employerMatchCapPercent: 6,
  annualReturnPercent: 7.5,
  currentBalance: 35000,
  annualSalaryGrowthPercent: 2,
  enforceIrsLimit: true,
};

export const FOUR_OH_ONE_K_PRESETS: FourOhOneKPreset[] = [
  {
    id: "early-starter",
    label: "Early Career Starter",
    badge: "Age 26 → 65",
    subtitle: "$75k salary · 8% personal · 100% match up to 4% · 7.5% return",
    input: {
      currentAge: 26,
      retirementAge: 65,
      annualSalary: 75000,
      personalContributionPercent: 8,
      employerMatchPercent: 100,
      employerMatchCapPercent: 4,
      annualReturnPercent: 7.5,
      currentBalance: 10000,
      annualSalaryGrowthPercent: 2,
      enforceIrsLimit: true,
    },
  },
  {
    id: "mid-career-match",
    label: "Mid-Career Match Builder",
    badge: "Age 35 → 65",
    subtitle: "$105k salary · 12% personal · 50% match up to 6% · $65k start",
    input: {
      currentAge: 35,
      retirementAge: 65,
      annualSalary: 105000,
      personalContributionPercent: 12,
      employerMatchPercent: 50,
      employerMatchCapPercent: 6,
      annualReturnPercent: 7,
      currentBalance: 65000,
      annualSalaryGrowthPercent: 2,
      enforceIrsLimit: true,
    },
  },
  {
    id: "catch-up-50",
    label: "Age 50+ Catch-Up Maxer",
    badge: "Age 50 → 67",
    subtitle: "$155k salary · 22% (IRS 50+ cap) · 100% match up to 5% · $320k",
    input: {
      currentAge: 50,
      retirementAge: 67,
      annualSalary: 155000,
      personalContributionPercent: 22,
      employerMatchPercent: 100,
      employerMatchCapPercent: 5,
      annualReturnPercent: 6.5,
      currentBalance: 320000,
      annualSalaryGrowthPercent: 2,
      enforceIrsLimit: true,
    },
  },
];

export const EMPLOYER_MATCH_CHIPS = [
  { label: "50% up to 6%", matchPercent: 50, capPercent: 6 },
  { label: "100% up to 4%", matchPercent: 100, capPercent: 4 },
  { label: "100% up to 3%", matchPercent: 100, capPercent: 3 },
  { label: "No Match", matchPercent: 0, capPercent: 0 },
] as const;

export const RETURN_RATE_CHIPS = [5, 6, 7, 7.5, 8, 9] as const;

export function getIrs401kEmployeeLimit(age: number): number {
  if (age >= 60 && age <= 63) return IRS_401K_LIMITS.year2026.age60To63;
  if (age >= 50) return IRS_401K_LIMITS.year2026.age50Plus;
  return IRS_401K_LIMITS.year2026.under50;
}

export function getIrs401kTotalLimit(age: number): number {
  if (age >= 60 && age <= 63) {
    return (
      IRS_401K_LIMITS.year2026.totalUnder50 +
      (IRS_401K_LIMITS.year2026.age60To63 - IRS_401K_LIMITS.year2026.under50)
    );
  }
  if (age >= 50) return IRS_401K_LIMITS.year2026.totalAge50Plus;
  return IRS_401K_LIMITS.year2026.totalUnder50;
}

function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n));
}

export function calculate401k(input: FourOhOneKInput): FourOhOneKResult {
  const currentAge = Math.round(Number(input.currentAge));
  const retirementAge = Math.round(Number(input.retirementAge));
  const annualSalary = Number(input.annualSalary);
  const personalContributionPercent = Number(input.personalContributionPercent);
  const employerMatchPercent = Number(input.employerMatchPercent);
  const employerMatchCapPercent = Number(input.employerMatchCapPercent);
  const annualReturnPercent = Number(input.annualReturnPercent);
  const startingBalance = Number(input.currentBalance);
  const annualSalaryGrowthPercent = Number(input.annualSalaryGrowthPercent);
  const enforceIrsLimit = Boolean(input.enforceIrsLimit);

  const invalid = (error: string): FourOhOneKResult => ({
    valid: false,
    error,
    currentAge: Number.isFinite(currentAge) ? currentAge : 32,
    retirementAge: Number.isFinite(retirementAge) ? retirementAge : 65,
    yearsToRetirement: 0,
    annualSalary: Number.isFinite(annualSalary) ? annualSalary : 0,
    personalContributionPercent: Number.isFinite(personalContributionPercent)
      ? personalContributionPercent
      : 0,
    employerMatchPercent: Number.isFinite(employerMatchPercent)
      ? employerMatchPercent
      : 0,
    employerMatchCapPercent: Number.isFinite(employerMatchCapPercent)
      ? employerMatchCapPercent
      : 0,
    annualReturnPercent: Number.isFinite(annualReturnPercent)
      ? annualReturnPercent
      : 0,
    startingBalance: Number.isFinite(startingBalance) ? startingBalance : 0,
    annualSalaryGrowthPercent: Number.isFinite(annualSalaryGrowthPercent)
      ? annualSalaryGrowthPercent
      : 0,
    enforceIrsLimit,
    finalBalance: 0,
    totalPersonalContributions: 0,
    totalPersonalWithStart: 0,
    totalEmployerMatch: 0,
    totalInvestmentGrowth: 0,
    personalSharePercent: 0,
    employerMatchSharePercent: 0,
    growthSharePercent: 0,
    year1EmployeeContribution: 0,
    year1EmployerMatch: 0,
    year1TotalContribution: 0,
    year1IrsLimit: IRS_401K_LIMITS.year2026.under50,
    year1IrsUtilizationPercent: 0,
    isCappedInYear1: false,
    matchLeftOnTableYear1: 0,
    monthlyIncomeAt4Pct: 0,
    schedule: [],
  });

  if (!Number.isFinite(currentAge) || currentAge < 18 || currentAge > 79) {
    return invalid("Enter a current age between 18 and 79.");
  }
  if (!Number.isFinite(retirementAge) || retirementAge <= currentAge || retirementAge > 85) {
    return invalid("Target retirement age must be higher than current age (up to 85).");
  }
  if (!Number.isFinite(annualSalary) || annualSalary < 0 || annualSalary > 5_000_000) {
    return invalid("Enter an annual salary between $0 and $5,000,000.");
  }
  if (
    !Number.isFinite(personalContributionPercent) ||
    personalContributionPercent < 0 ||
    personalContributionPercent > 100
  ) {
    return invalid("Personal contribution rate must be between 0% and 100%.");
  }
  if (
    !Number.isFinite(employerMatchPercent) ||
    employerMatchPercent < 0 ||
    employerMatchPercent > 200
  ) {
    return invalid("Employer match rate must be between 0% and 200%.");
  }
  if (
    !Number.isFinite(employerMatchCapPercent) ||
    employerMatchCapPercent < 0 ||
    employerMatchCapPercent > 100
  ) {
    return invalid("Employer match salary cap must be between 0% and 100%.");
  }
  if (
    !Number.isFinite(annualReturnPercent) ||
    annualReturnPercent < 0 ||
    annualReturnPercent > 25
  ) {
    return invalid("Expected annual return must be between 0% and 25%.");
  }
  if (!Number.isFinite(startingBalance) || startingBalance < 0 || startingBalance > 50_000_000) {
    return invalid("Current 401(k) balance must be $0 or greater.");
  }
  if (
    !Number.isFinite(annualSalaryGrowthPercent) ||
    annualSalaryGrowthPercent < 0 ||
    annualSalaryGrowthPercent > 15
  ) {
    return invalid("Annual salary growth must be between 0% and 15%.");
  }

  const yearsToRetirement = retirementAge - currentAge;
  const monthlyRate = annualReturnPercent / 100 / 12;

  let balance = startingBalance;
  let cumulativePersonal = 0;
  let cumulativeEmployerMatch = 0;

  let year1EmployeeContribution = 0;
  let year1EmployerMatch = 0;
  let year1IrsLimit = getIrs401kEmployeeLimit(currentAge);
  let isCappedInYear1 = false;
  let matchLeftOnTableYear1 = 0;

  const schedule: FourOhOneKYearRow[] = [];

  for (let y = 1; y <= yearsToRetirement; y++) {
    const workingAge = currentAge + y - 1;
    const endAge = currentAge + y;
    const salary = annualSalary * Math.pow(1 + annualSalaryGrowthPercent / 100, y - 1);
    const irsLimit = getIrs401kEmployeeLimit(workingAge);
    const irsTotalLimit = getIrs401kTotalLimit(workingAge);

    const desiredPersonal = salary * (personalContributionPercent / 100);
    const cappedByIrs = enforceIrsLimit && desiredPersonal > irsLimit + 0.01;
    const personalAnnual = enforceIrsLimit
      ? Math.min(desiredPersonal, irsLimit)
      : desiredPersonal;

    const matchableSalaryCeiling = salary * (employerMatchCapPercent / 100);
    const matchedEmployeeDollars = Math.min(personalAnnual, matchableSalaryCeiling);
    const rawEmployerMatch = matchedEmployeeDollars * (employerMatchPercent / 100);
    const employerAnnual = enforceIrsLimit
      ? Math.max(0, Math.min(rawEmployerMatch, irsTotalLimit - personalAnnual))
      : rawEmployerMatch;

    if (y === 1) {
      year1EmployeeContribution = personalAnnual;
      year1EmployerMatch = employerAnnual;
      year1IrsLimit = irsLimit;
      isCappedInYear1 = cappedByIrs;
      const maxPossibleMatch =
        matchableSalaryCeiling * (employerMatchPercent / 100);
      matchLeftOnTableYear1 = Math.max(0, maxPossibleMatch - employerAnnual);
    }

    const monthlyPersonal = personalAnnual / 12;
    const monthlyEmployer = employerAnnual / 12;
    let yearGrowth = 0;

    for (let m = 0; m < 12; m++) {
      const interest = balance * monthlyRate;
      yearGrowth += interest;
      balance += interest + monthlyPersonal + monthlyEmployer;
    }

    cumulativePersonal += personalAnnual;
    cumulativeEmployerMatch += employerAnnual;
    const cumulativeGrowth = Math.max(
      0,
      balance - startingBalance - cumulativePersonal - cumulativeEmployerMatch,
    );

    schedule.push({
      year: y,
      age: endAge,
      salary: round2(salary),
      personalContribution: round2(personalAnnual),
      employerMatch: round2(employerAnnual),
      investmentGrowth: round2(yearGrowth),
      endingBalance: round2(balance),
      cumulativePersonal: round2(cumulativePersonal),
      cumulativeEmployerMatch: round2(cumulativeEmployerMatch),
      cumulativeGrowth: round2(cumulativeGrowth),
      irsLimit,
      cappedByIrs,
    });
  }

  const finalBalance = round2(balance);
  const totalPersonalContributions = round2(cumulativePersonal);
  const totalPersonalWithStart = round2(startingBalance + cumulativePersonal);
  const totalEmployerMatch = round2(cumulativeEmployerMatch);
  const totalInvestmentGrowth = round2(
    Math.max(0, finalBalance - totalPersonalWithStart - totalEmployerMatch),
  );

  const personalSharePercent =
    finalBalance > 0 ? round2((totalPersonalWithStart / finalBalance) * 100) : 0;
  const employerMatchSharePercent =
    finalBalance > 0 ? round2((totalEmployerMatch / finalBalance) * 100) : 0;
  const growthSharePercent =
    finalBalance > 0
      ? round2(clamp(100 - personalSharePercent - employerMatchSharePercent, 0, 100))
      : 0;

  const year1TotalContribution = round2(year1EmployeeContribution + year1EmployerMatch);
  const year1IrsUtilizationPercent =
    year1IrsLimit > 0
      ? round2(clamp((year1EmployeeContribution / year1IrsLimit) * 100, 0, 100))
      : 0;
  const monthlyIncomeAt4Pct = round2((finalBalance * 0.04) / 12);

  return {
    valid: true,
    currentAge,
    retirementAge,
    yearsToRetirement,
    annualSalary: round2(annualSalary),
    personalContributionPercent: round2(personalContributionPercent),
    employerMatchPercent: round2(employerMatchPercent),
    employerMatchCapPercent: round2(employerMatchCapPercent),
    annualReturnPercent: round2(annualReturnPercent),
    startingBalance: round2(startingBalance),
    annualSalaryGrowthPercent: round2(annualSalaryGrowthPercent),
    enforceIrsLimit,
    finalBalance,
    totalPersonalContributions,
    totalPersonalWithStart,
    totalEmployerMatch,
    totalInvestmentGrowth,
    personalSharePercent,
    employerMatchSharePercent,
    growthSharePercent,
    year1EmployeeContribution: round2(year1EmployeeContribution),
    year1EmployerMatch: round2(year1EmployerMatch),
    year1TotalContribution,
    year1IrsLimit,
    year1IrsUtilizationPercent,
    isCappedInYear1,
    matchLeftOnTableYear1: round2(matchLeftOnTableYear1),
    monthlyIncomeAt4Pct,
    schedule,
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

export function formatCompactUsd(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  const abs = Math.abs(safe);
  const sign = safe < 0 ? "-" : "";
  if (abs >= 1_000_000) return `${sign}$${(abs / 1_000_000).toFixed(2)}M`;
  if (abs >= 1_000) return `${sign}$${Math.round(abs / 1_000)}k`;
  return `${sign}$${Math.round(abs)}`;
}

export function formatPercent(value: number, decimals = 1): string {
  const safe = Number.isFinite(value) ? value : 0;
  return `${safe.toFixed(decimals)}%`;
}

export function build401kCsv(result: FourOhOneKResult): string {
  if (!result.valid || result.schedule.length === 0) return "";
  const header = [
    "Year",
    "Age",
    "Annual Salary ($)",
    "Personal Contribution ($)",
    "Employer Match ($)",
    "Annual Growth ($)",
    "Ending 401k Balance ($)",
    "Cumulative Personal ($)",
    "Cumulative Employer Match ($)",
    "Cumulative Growth ($)",
  ].join(",");
  const rows = result.schedule.map((r) =>
    [
      r.year,
      r.age,
      r.salary.toFixed(2),
      r.personalContribution.toFixed(2),
      r.employerMatch.toFixed(2),
      r.investmentGrowth.toFixed(2),
      r.endingBalance.toFixed(2),
      r.cumulativePersonal.toFixed(2),
      r.cumulativeEmployerMatch.toFixed(2),
      r.cumulativeGrowth.toFixed(2),
    ].join(","),
  );
  return `${header}\n${rows.join("\n")}\n`;
}

export function format401kSummary(result: FourOhOneKResult): string {
  if (!result.valid) {
    return "US 401(k) Calculator — Enter valid age, salary, contribution, and return assumptions.";
  }
  return [
    "US 401(k) Retirement Calculator Summary",
    `Horizon: Age ${result.currentAge} → ${result.retirementAge} (${result.yearsToRetirement} yrs)`,
    `Salary: ${formatUsd(result.annualSalary)} (${formatPercent(result.annualSalaryGrowthPercent, 1)}/yr growth) · Expected Return: ${formatPercent(result.annualReturnPercent, 1)}`,
    `Contributions: ${formatPercent(result.personalContributionPercent, 1)} personal + ${formatPercent(result.employerMatchPercent, 0)} match up to ${formatPercent(result.employerMatchCapPercent, 1)}`,
    `Year 1 Deferral: ${formatUsd(result.year1EmployeeContribution)} personal + ${formatUsd(result.year1EmployerMatch)} employer match (IRS cap ${formatUsd(result.year1IrsLimit)})`,
    `Projected Balance at Age ${result.retirementAge}: ${formatUsd(result.finalBalance)}`,
    `Breakdown — Starting + Personal: ${formatUsd(result.totalPersonalWithStart)} (${formatPercent(result.personalSharePercent, 1)}) | Employer Match: ${formatUsd(result.totalEmployerMatch)} (${formatPercent(result.employerMatchSharePercent, 1)}) | Compound Growth: ${formatUsd(result.totalInvestmentGrowth)} (${formatPercent(result.growthSharePercent, 1)})`,
    `Estimated 4% Rule Income: ${formatUsd(result.monthlyIncomeAt4Pct)}/mo`,
    "Calculate yours: https://randomtopics.app/401k-calculator",
  ].join("\n");
}

function buildReferenceRow(
  scenario: string,
  salary: number,
  personalPct: number,
  matchPct: number,
  capPct: number,
  matchLabel: string,
): FourOhOneKReferenceRow {
  const r = calculate401k({
    currentAge: 30,
    retirementAge: 65,
    annualSalary: salary,
    personalContributionPercent: personalPct,
    employerMatchPercent: matchPct,
    employerMatchCapPercent: capPct,
    annualReturnPercent: 7,
    currentBalance: 0,
    annualSalaryGrowthPercent: 0,
    enforceIrsLimit: true,
  });
  return {
    scenario,
    salary: formatUsd(salary),
    employeePct: `${personalPct}%`,
    employerMatch: matchLabel,
    totalPersonalAndMatch: formatUsd(r.totalPersonalWithStart + r.totalEmployerMatch),
    balanceAt65: formatUsd(r.finalBalance),
    employerMatchShare: formatUsd(r.totalEmployerMatch),
  };
}

export const FOUR_OH_ONE_K_REFERENCE_TABLE: FourOhOneKReferenceRow[] = [
  buildReferenceRow("Match Minimum Only", 85000, 6, 50, 6, "50% up to 6%"),
  buildReferenceRow("Standard 10% + Match", 85000, 10, 50, 6, "50% up to 6%"),
  buildReferenceRow("Strong 12% + Dollar-for-Dollar", 95000, 12, 100, 4, "100% up to 4%"),
  buildReferenceRow("Aggressive 15% + Match", 110000, 15, 50, 6, "50% up to 6%"),
  buildReferenceRow("IRS Max-Out Track", 160000, 16, 100, 5, "100% up to 5%"),
];
