export const BUDGET_DISCLAIMER =
  "For informational estimates only — not financial, tax, or investment advice.";

export type BudgetPayFrequency = "monthly" | "biweekly" | "annual";
export type BudgetRuleId = "50-30-20" | "70-20-10" | "60-20-20" | "custom";

export interface BudgetSplit {
  needsPercent: number;
  wantsPercent: number;
  savingsPercent: number;
}

export interface BudgetActualExpenses {
  rentMortgage: number;
  groceries: number;
  utilities: number;
  transport: number;
  diningFun: number;
  emergency401k: number;
}

export interface BudgetInput {
  incomeAmount: number;
  frequency: BudgetPayFrequency;
  ruleId: BudgetRuleId;
  customSplit: BudgetSplit;
  actualExpenses: BudgetActualExpenses;
}

export interface BudgetRuleTemplate {
  id: Exclude<BudgetRuleId, "custom">;
  label: string;
  shortLabel: string;
  subtitle: string;
  split: BudgetSplit;
}

export const BUDGET_RULE_TEMPLATES: readonly BudgetRuleTemplate[] = [
  {
    id: "50-30-20",
    label: "50/30/20 Classic",
    shortLabel: "50/30/20",
    subtitle: "50% Needs · 30% Wants · 20% Savings",
    split: { needsPercent: 50, wantsPercent: 30, savingsPercent: 20 },
  },
  {
    id: "70-20-10",
    label: "70/20/10 High-Cost",
    shortLabel: "70/20/10",
    subtitle: "70% Needs · 20% Wants · 10% Savings",
    split: { needsPercent: 70, wantsPercent: 20, savingsPercent: 10 },
  },
  {
    id: "60-20-20",
    label: "60/20/20 Balanced",
    shortLabel: "60/20/20",
    subtitle: "60% Needs · 20% Wants · 20% Savings",
    split: { needsPercent: 60, wantsPercent: 20, savingsPercent: 20 },
  },
] as const;

export const BUDGET_FREQUENCY_OPTIONS: readonly {
  id: BudgetPayFrequency;
  label: string;
  helper: string;
}[] = [
  { id: "monthly", label: "Monthly", helper: "12× / year" },
  { id: "biweekly", label: "Biweekly", helper: "26 paychecks / yr" },
  { id: "annual", label: "Annual", helper: "÷ 12 months" },
] as const;

export interface BudgetPreset {
  id: string;
  label: string;
  subtitle: string;
  incomeAmount: number;
  frequency: BudgetPayFrequency;
  ruleId: BudgetRuleId;
  sampleActuals: BudgetActualExpenses;
}

export const BUDGET_PRESETS: readonly BudgetPreset[] = [
  {
    id: "single-4500",
    label: "$4,500/mo · Single",
    subtitle: "$54,000/yr take-home · 50/30/20 Classic",
    incomeAmount: 4500,
    frequency: "monthly",
    ruleId: "50-30-20",
    sampleActuals: {
      rentMortgage: 1450,
      groceries: 380,
      utilities: 160,
      transport: 240,
      diningFun: 950,
      emergency401k: 920,
    },
  },
  {
    id: "household-8000",
    label: "$8,000/mo · Household",
    subtitle: "$96,000/yr take-home · 50/30/20 Classic",
    incomeAmount: 8000,
    frequency: "monthly",
    ruleId: "50-30-20",
    sampleActuals: {
      rentMortgage: 2450,
      groceries: 750,
      utilities: 310,
      transport: 520,
      diningFun: 1900,
      emergency401k: 1650,
    },
  },
  {
    id: "new-grad-3200",
    label: "$3,200/mo · New Grad",
    subtitle: "$38,400/yr take-home · 50/30/20 Classic",
    incomeAmount: 3200,
    frequency: "monthly",
    ruleId: "50-30-20",
    sampleActuals: {
      rentMortgage: 1050,
      groceries: 280,
      utilities: 110,
      transport: 190,
      diningFun: 780,
      emergency401k: 640,
    },
  },
] as const;

export const EMPTY_ACTUAL_EXPENSES: BudgetActualExpenses = {
  rentMortgage: 0,
  groceries: 0,
  utilities: 0,
  transport: 0,
  diningFun: 0,
  emergency401k: 0,
};

export const DEFAULT_BUDGET_INPUT: BudgetInput = {
  incomeAmount: 4500,
  frequency: "monthly",
  ruleId: "50-30-20",
  customSplit: { needsPercent: 50, wantsPercent: 30, savingsPercent: 20 },
  actualExpenses: {
    rentMortgage: 1450,
    groceries: 380,
    utilities: 160,
    transport: 240,
    diningFun: 950,
    emergency401k: 920,
  },
};

export interface BudgetCategoryResult {
  key: "needs" | "wants" | "savings";
  label: string;
  percent: number;
  recommendedMonthly: number;
  recommendedAnnual: number;
  actualMonthly: number;
  actualSharePercent: number;
  /** Positive = favorable (under budget for Needs/Wants, or at/above goal for Savings) */
  deltaFromTarget: number;
  status: "surplus" | "on_target" | "over";
  statusLabel: string;
}

export interface BudgetResult {
  valid: boolean;
  frequency: BudgetPayFrequency;
  inputIncome: number;
  monthlyIncome: number;
  annualIncome: number;
  biweeklyIncome: number;
  ruleId: BudgetRuleId;
  ruleLabel: string;
  split: BudgetSplit;
  splitSum: number;
  isSplitValid: boolean;
  categories: [BudgetCategoryResult, BudgetCategoryResult, BudgetCategoryResult];
  hasActualExpenses: boolean;
  totalActualMonthly: number;
  unallocatedMonthly: number;
  overallStatus: "surplus" | "balanced" | "deficit";
  overallStatusLabel: string;
}

function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

export function formatBudgetUsd(amount: number, decimals = 0): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(safe);
}

/**
 * Converts monthly, biweekly (26 paychecks/yr), or annual after-tax pay to monthly take-home income.
 */
export function convertIncomeToMonthly(
  amount: number,
  frequency: BudgetPayFrequency,
): number {
  const safe = clamp(amount, 0, 100_000_000);
  if (frequency === "biweekly") {
    return round2((safe * 26) / 12);
  }
  if (frequency === "annual") {
    return round2(safe / 12);
  }
  return round2(safe);
}

/**
 * Adjusts one slider in a 3-bucket budget split while automatically keeping the sum strictly equal to 100%.
 */
export function adjustBudgetSplit(
  current: BudgetSplit,
  changed: keyof BudgetSplit,
  rawNext: number,
): BudgetSplit {
  const nextVal = Math.round(clamp(rawNext, 0, 100));
  const remaining = 100 - nextVal;
  const keys: (keyof BudgetSplit)[] = [
    "needsPercent",
    "wantsPercent",
    "savingsPercent",
  ];
  const others = keys.filter((k) => k !== changed);
  const [firstOther, secondOther] = others;
  const otherSum = current[firstOther] + current[secondOther];

  let firstVal: number;
  let secondVal: number;

  if (otherSum <= 0) {
    firstVal = Math.round(remaining / 2);
    secondVal = remaining - firstVal;
  } else {
    firstVal = Math.round((current[firstOther] / otherSum) * remaining);
    firstVal = clamp(firstVal, 0, remaining);
    secondVal = remaining - firstVal;
  }

  return {
    ...current,
    [changed]: nextVal,
    [firstOther]: firstVal,
    [secondOther]: secondVal,
  };
}

/**
 * Normalizes any arbitrary split so needs + wants + savings = 100.
 */
export function normalizeBudgetSplit(split: BudgetSplit): BudgetSplit {
  const n = Math.max(0, Number.isFinite(split.needsPercent) ? split.needsPercent : 0);
  const w = Math.max(0, Number.isFinite(split.wantsPercent) ? split.wantsPercent : 0);
  const s = Math.max(0, Number.isFinite(split.savingsPercent) ? split.savingsPercent : 0);
  const sum = n + w + s;
  if (sum <= 0) {
    return { needsPercent: 50, wantsPercent: 30, savingsPercent: 20 };
  }
  const needsPercent = Math.round((n / sum) * 100);
  const wantsPercent = Math.round((w / sum) * 100);
  const savingsPercent = Math.max(0, 100 - needsPercent - wantsPercent);
  return {
    needsPercent: needsPercent + (100 - (needsPercent + wantsPercent + savingsPercent)),
    wantsPercent,
    savingsPercent,
  };
}

function buildCategoryResult(
  key: "needs" | "wants" | "savings",
  label: string,
  percent: number,
  monthlyIncome: number,
  actualMonthly: number,
): BudgetCategoryResult {
  const recommendedMonthly = round2((monthlyIncome * percent) / 100);
  const recommendedAnnual = round2(recommendedMonthly * 12);
  const safeActual = round2(Math.max(0, actualMonthly));
  const actualSharePercent =
    monthlyIncome > 0 ? round2((safeActual / monthlyIncome) * 100) : 0;

  if (key === "savings") {
    // For Savings & Debt: hitting or exceeding target is positive (surplus/ahead)
    const delta = round2(safeActual - recommendedMonthly);
    if (Math.abs(delta) < 0.01) {
      return {
        key,
        label,
        percent,
        recommendedMonthly,
        recommendedAnnual,
        actualMonthly: safeActual,
        actualSharePercent,
        deltaFromTarget: 0,
        status: "on_target",
        statusLabel: "On Target",
      };
    }
    if (delta > 0) {
      return {
        key,
        label,
        percent,
        recommendedMonthly,
        recommendedAnnual,
        actualMonthly: safeActual,
        actualSharePercent,
        deltaFromTarget: delta,
        status: "surplus",
        statusLabel: `+${formatBudgetUsd(delta, 0)} ahead of goal`,
      };
    }
    return {
      key,
      label,
      percent,
      recommendedMonthly,
      recommendedAnnual,
      actualMonthly: safeActual,
      actualSharePercent,
      deltaFromTarget: delta,
      status: "over",
      statusLabel: `${formatBudgetUsd(Math.abs(delta), 0)} below target`,
    };
  }

  // For Needs & Wants: spending under or at target is positive (surplus)
  const delta = round2(recommendedMonthly - safeActual);
  if (Math.abs(delta) < 0.01) {
    return {
      key,
      label,
      percent,
      recommendedMonthly,
      recommendedAnnual,
      actualMonthly: safeActual,
      actualSharePercent,
      deltaFromTarget: 0,
      status: "on_target",
      statusLabel: "On Target",
    };
  }
  if (delta > 0) {
    return {
      key,
      label,
      percent,
      recommendedMonthly,
      recommendedAnnual,
      actualMonthly: safeActual,
      actualSharePercent,
      deltaFromTarget: delta,
      status: "surplus",
      statusLabel: `+${formatBudgetUsd(delta, 0)} under target`,
    };
  }
  return {
    key,
    label,
    percent,
    recommendedMonthly,
    recommendedAnnual,
    actualMonthly: safeActual,
    actualSharePercent,
    deltaFromTarget: delta,
    status: "over",
    statusLabel: `${formatBudgetUsd(Math.abs(delta), 0)} over budget`,
  };
}

/**
 * Calculates 50/30/20 (or 70/20/10, 60/20/20, Custom) monthly budget targets
 * with automatic Monthly/Biweekly/Annual pay conversion and live Recommended
 * vs. Your Actual variance tracking.
 */
export function calculateBudget(raw: BudgetInput): BudgetResult {
  const frequency: BudgetPayFrequency =
    raw.frequency === "biweekly" || raw.frequency === "annual"
      ? raw.frequency
      : "monthly";
  const inputIncome = round2(clamp(raw.incomeAmount, 0, 100_000_000));
  const monthlyIncome = convertIncomeToMonthly(inputIncome, frequency);
  const annualIncome =
    frequency === "annual"
      ? inputIncome
      : frequency === "biweekly"
        ? round2(inputIncome * 26)
        : round2(monthlyIncome * 12);
  const biweeklyIncome =
    frequency === "biweekly"
      ? inputIncome
      : round2(annualIncome / 26);

  const template = BUDGET_RULE_TEMPLATES.find((t) => t.id === raw.ruleId);
  const split: BudgetSplit = template
    ? template.split
    : {
        needsPercent: Math.round(clamp(raw.customSplit.needsPercent, 0, 100)),
        wantsPercent: Math.round(clamp(raw.customSplit.wantsPercent, 0, 100)),
        savingsPercent: Math.round(clamp(raw.customSplit.savingsPercent, 0, 100)),
      };
  const splitSum = split.needsPercent + split.wantsPercent + split.savingsPercent;
  const isSplitValid = splitSum === 100;

  const actualNeeds = round2(
    clamp(raw.actualExpenses.rentMortgage, 0, 100_000_000) +
      clamp(raw.actualExpenses.groceries, 0, 100_000_000) +
      clamp(raw.actualExpenses.utilities, 0, 100_000_000) +
      clamp(raw.actualExpenses.transport, 0, 100_000_000),
  );
  const actualWants = round2(clamp(raw.actualExpenses.diningFun, 0, 100_000_000));
  const actualSavings = round2(
    clamp(raw.actualExpenses.emergency401k, 0, 100_000_000),
  );

  const needsCat = buildCategoryResult(
    "needs",
    "Needs (Essentials)",
    split.needsPercent,
    monthlyIncome,
    actualNeeds,
  );
  const wantsCat = buildCategoryResult(
    "wants",
    "Wants (Lifestyle)",
    split.wantsPercent,
    monthlyIncome,
    actualWants,
  );
  const savingsCat = buildCategoryResult(
    "savings",
    "Savings & Debt",
    split.savingsPercent,
    monthlyIncome,
    actualSavings,
  );

  const totalActualMonthly = round2(actualNeeds + actualWants + actualSavings);
  const hasActualExpenses = totalActualMonthly > 0;
  const unallocatedMonthly = round2(monthlyIncome - totalActualMonthly);

  let overallStatus: "surplus" | "balanced" | "deficit" = "balanced";
  let overallStatusLabel = "Fully Allocated ($0 left)";
  if (unallocatedMonthly > 0.01) {
    overallStatus = "surplus";
    overallStatusLabel = `+${formatBudgetUsd(unallocatedMonthly, 0)}/mo Surplus`;
  } else if (unallocatedMonthly < -0.01) {
    overallStatus = "deficit";
    overallStatusLabel = `${formatBudgetUsd(Math.abs(unallocatedMonthly), 0)}/mo Over Income`;
  }

  return {
    valid: monthlyIncome > 0 && isSplitValid,
    frequency,
    inputIncome,
    monthlyIncome,
    annualIncome,
    biweeklyIncome,
    ruleId: template ? template.id : "custom",
    ruleLabel: template
      ? template.label
      : `Custom (${split.needsPercent}/${split.wantsPercent}/${split.savingsPercent})`,
    split,
    splitSum,
    isSplitValid,
    categories: [needsCat, wantsCat, savingsCat],
    hasActualExpenses,
    totalActualMonthly,
    unallocatedMonthly,
    overallStatus,
    overallStatusLabel,
  };
}

export function formatBudgetSummary(result: BudgetResult): string {
  const [needs, wants, savings] = result.categories;
  const lines = [
    `Monthly Budget Plan (${result.ruleLabel})`,
    `After-Tax Monthly Income: ${formatBudgetUsd(result.monthlyIncome, 2)}/mo (${formatBudgetUsd(result.annualIncome, 0)}/yr · ${formatBudgetUsd(result.biweeklyIncome, 2)} biweekly)`,
    "---",
    `Needs (${needs.percent}%): ${formatBudgetUsd(needs.recommendedMonthly, 2)}/mo target${result.hasActualExpenses ? ` | Actual: ${formatBudgetUsd(needs.actualMonthly, 2)} (${needs.statusLabel})` : ""}`,
    `Wants (${wants.percent}%): ${formatBudgetUsd(wants.recommendedMonthly, 2)}/mo target${result.hasActualExpenses ? ` | Actual: ${formatBudgetUsd(wants.actualMonthly, 2)} (${wants.statusLabel})` : ""}`,
    `Savings & Debt (${savings.percent}%): ${formatBudgetUsd(savings.recommendedMonthly, 2)}/mo target${result.hasActualExpenses ? ` | Actual: ${formatBudgetUsd(savings.actualMonthly, 2)} (${savings.statusLabel})` : ""}`,
  ];

  if (result.hasActualExpenses) {
    lines.push(
      `Total Logged Actuals: ${formatBudgetUsd(result.totalActualMonthly, 2)}/mo (${result.overallStatusLabel})`,
    );
  }

  lines.push("", BUDGET_DISCLAIMER, "https://randomtopics.app/budget-calculator");
  return lines.join("\n");
}

export interface BudgetReferenceRow {
  monthlyLabel: string;
  annualLabel: string;
  needs50: string;
  wants30: string;
  savings20: string;
}

const REFERENCE_INCOMES = [3000, 4000, 5000, 6000, 8000, 10000] as const;

export const BUDGET_INCOME_REFERENCE_TABLE: readonly BudgetReferenceRow[] =
  REFERENCE_INCOMES.map((inc) => ({
    monthlyLabel: `${formatBudgetUsd(inc, 0)}/mo`,
    annualLabel: `${formatBudgetUsd(inc * 12, 0)}/yr`,
    needs50: `${formatBudgetUsd(inc * 0.5, 0)}/mo`,
    wants30: `${formatBudgetUsd(inc * 0.3, 0)}/mo`,
    savings20: `${formatBudgetUsd(inc * 0.2, 0)}/mo`,
  }));
