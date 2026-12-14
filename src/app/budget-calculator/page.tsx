import type { Metadata } from "next";
import Link from "next/link";
import GeneratorPageShell, {
  SectionTitle,
  linkClass,
} from "@/components/generators/GeneratorPageShell";
import BudgetCalculatorApp from "@/components/generators/BudgetCalculatorApp";
import { BUDGET_INCOME_REFERENCE_TABLE } from "@/lib/generators/budgetCalculator";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/budget-calculator";
const UPDATED = "2026-12-14";
const TITLE = "50/30/20 Budget Calculator — Monthly Income & Expense Plan";
const DESCRIPTION =
  "Free 50/30/20 monthly budget calculator: convert monthly, biweekly or annual take-home pay, switch 70/20/10 or 60/20/20 splits, compare actuals & copy.";

const SOCIAL = generatorSocial({
  card: "random-number-generator",
  title: TITLE,
  description: DESCRIPTION,
  alt: "50/30/20 Monthly Budget Calculator — Free browser-side US budget planner with Monthly/Biweekly/Annual income converter, 50/30/20, 70/20/10, 60/20/20 and custom sliders, actual expense comparison, SVG allocation bar, and 1-click Copy Budget Plan",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "budget calculator",
    "50 30 20 budget calculator",
    "monthly budget calculator",
    "50 30 20 rule calculator",
    "biweekly budget calculator",
    "70 20 10 budget calculator",
    "60 20 20 budget calculator",
    "household budget planner",
    "personal monthly budget calculator",
  ],
  alternates: { canonical: PATH, languages: hreflangAlternates(PATH) },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: `${SITE_URL}${PATH}`,
    siteName: "Random Topics",
    type: "website",
    images: SOCIAL.images,
  },
  twitter: SOCIAL.twitter,
};

const FAQ = [
  {
    question: "How does the 50/30/20 budget rule split my monthly take-home pay?",
    answer:
      "The classic 50/30/20 rule divides your after-tax (net) monthly income into 50% Needs (housing, groceries, utilities, transportation, minimum debt payments), 30% Wants (dining out, travel, streaming, hobbies), and 20% Savings & Extra Debt Payoff (emergency fund, 401(k)/IRA investing, and paying down high-APR credit cards faster).",
  },
  {
    question: "How does this calculator convert biweekly paychecks into a monthly budget?",
    answer:
      "If you are paid every two weeks in the US, you receive 26 paychecks per year—not 24. Our Biweekly toggle multiplies your after-tax paycheck by 26 and divides by 12 (Biweekly × 26 ÷ 12) so your monthly budget reflects your true average monthly take-home income.",
  },
  {
    question: "When should I use 70/20/10 or 60/20/20 instead of 50/30/20?",
    answer:
      "In high-cost-of-living (HCOL) cities where rent and childcare naturally consume more than 50% of take-home pay, switching to 60/20/20 keeps your 20% savings rate intact by trimming wants to 20%, while 70/20/10 provides breathing room for essential bills when starting out. You can also drag the Custom Sliders to any split that totals 100%.",
  },
  {
    question: "Should I enter gross pre-tax salary or net after-tax take-home pay?",
    answer:
      "Enter your net after-tax take-home pay—the dollar amount actually deposited into your checking account—for the cleanest 50/30/20 split. If you contribute to a pre-tax 401(k) or HSA through payroll, you can add that contribution back to both your income and your Savings & Debt bucket.",
  },
  {
    question: "What do the green surplus and red overspending alerts mean?",
    answer:
      "When you enter your actual monthly expenses (Rent/Mortgage, Groceries, Utilities, Transport, Dining/Fun, and Emergency/401k), the calculator compares each category against your chosen rule. Green highlights staying under budget on Needs/Wants or meeting your Savings target; red flags categories running over target or total spending exceeding monthly income.",
  },
  {
    question: "Is my income and expense budget kept private?",
    answer:
      "Yes. Every budget split, biweekly conversion, actual-vs-recommended comparison, SVG chart, and Copy Budget Plan action runs 100% locally in your browser with zero sign-up and zero server uploads.",
  },
];

export default function BudgetCalculatorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="50/30/20 Monthly Budget Calculator"
      heading={["50/30/20 Monthly Budget", "Calculator"]}
      intro="Turn your monthly, biweekly, or annual take-home pay into a clear Needs, Wants, and Savings plan. Switch between 50/30/20 Classic, 70/20/10, 60/20/20, or auto-balanced custom sliders, log real expenses to spot surpluses or overspending, and copy your plan in one click."
      description={DESCRIPTION}
      updated={UPDATED}
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          Enter your after-tax income (<strong>Monthly</strong>,{" "}
          <strong>Biweekly × 26 ÷ 12</strong>, or <strong>Annual ÷ 12</strong>),
          pick a rule template (<strong>50/30/20 Classic</strong>,{" "}
          <strong>70/20/10</strong>, <strong>60/20/20</strong>, or{" "}
          <strong>Custom Sliders</strong> locked to 100%)—or tap a 1-click US
          income preset (<strong>$4,500/mo Single</strong>,{" "}
          <strong>$8,000/mo Household</strong>, or{" "}
          <strong>$3,200/mo New Grad</strong>). Expand line items (Rent/Mortgage,
          Groceries, Utilities, Transport, Dining/Fun, Emergency/401k) to compare{" "}
          <strong>Recommended vs. Your Actual</strong> with instant green surplus
          and red overspending alerts.{" "}
          <strong>
            For informational estimates only — not financial, tax, or investment
            advice.
          </strong>
        </>
      }
      related={[
        { href: "/freelance-rate-calculator", label: "Freelance Hourly & Project Rate Calculator" },
        { href: "/self-employment-tax-calculator", label: "2026 US 1099 Self-Employment Tax Calculator" },
        { href: "/hourly-to-salary-calculator", label: "Hourly to Salary Calculator" },
        { href: "/emergency-fund-calculator", label: "Emergency Fund Goal Calculator" },
        { href: "/roi-calculator", label: "ROI & Annualized Return Calculator" },
        { href: "/cagr-calculator", label: "CAGR Compound Growth Calculator" },
        { href: "/profit-margin-calculator", label: "Profit Margin & Target Price Calculator" },
        { href: "/markup-calculator", label: "Markup Calculator & Margin Chart" },
        { href: "/break-even-calculator", label: "Break-Even Point Calculator" },
        { href: "/401k-calculator", label: "US 401(k) & Employer Match Calculator" },
        { href: "/roth-ira-calculator", label: "US Roth IRA Tax-Free Calculator" },
        { href: "/net-worth-calculator", label: "Personal Net Worth Calculator" },
        { href: "/student-loan-calculator", label: "US Student Loan Calculator" },
        { href: "/salary-to-hourly-calculator", label: "Salary to Hourly Calculator" },
        { href: "/paycheck-calculator", label: "US Paycheck & Take-Home Pay Estimator" },
        { href: "/investment-calculator", label: "Investment & Index Fund Return Calculator" },
        { href: "/credit-card-payoff-calculator", label: "Credit Card Payoff Calculator" },
        { href: "/salary-calculator", label: "Salary & Hourly Paycheck Calculator" },
        { href: "/savings-calculator", label: "High-Yield Savings Calculator" },
        { href: "/retirement-calculator", label: "US 401(k) & Retirement Calculator" },
        { href: "/loan-calculator", label: "Loan & Amortization Calculator" },
        { href: "/auto-loan-calculator", label: "US Auto Loan & Car Payment Calculator" },
        { href: "/mortgage-calculator", label: "US Mortgage (PITI) Calculator" },
        { href: "/compound-interest-calculator", label: "Compound Interest Calculator" },
        { href: "/", label: "Random Topic Generator" },
      ]}
      content={
        <>
          <SectionTitle>
            50/30/20 monthly budget cheat sheet ($3,000–$10,000 take-home pay)
          </SectionTitle>
          <p>
            See how the standard <strong>50/30/20 rule</strong> (50% Needs, 30%
            Wants, 20% Savings &amp; Extra Debt Payoff) translates into exact
            dollar caps across common US after-tax monthly incomes:
          </p>
          <div className="overflow-x-auto">
            <table
              className="w-full text-sm border-collapse"
              data-budget-reference-table
            >
              <thead>
                <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                  <th className="py-2 pr-3">Monthly Take-Home</th>
                  <th className="py-2 pr-3">Annual Net</th>
                  <th className="py-2 pr-3">Needs (50%)</th>
                  <th className="py-2 pr-3">Wants (30%)</th>
                  <th className="py-2">Savings &amp; Debt (20%)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06] tabular-nums">
                {BUDGET_INCOME_REFERENCE_TABLE.map((row) => (
                  <tr key={row.monthlyLabel}>
                    <td className="py-2 pr-3 font-semibold text-[var(--text-primary)] whitespace-nowrap">
                      {row.monthlyLabel}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-[var(--text-secondary)] whitespace-nowrap">
                      {row.annualLabel}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-[var(--neon-cyan)] whitespace-nowrap">
                      {row.needs50}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-purple-300 whitespace-nowrap">
                      {row.wants30}
                    </td>
                    <td className="py-2 font-mono text-xs font-semibold text-emerald-300 whitespace-nowrap">
                      {row.savings20}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>
            50/30/20 vs. 60/20/20 vs. 70/20/10 — choosing your budget rule
          </SectionTitle>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <strong>50/30/20 Classic:</strong> Best baseline for moderate
              housing costs—balances lifestyle freedom (30% Wants) with steady
              wealth building (20% Savings &amp; Debt).
            </li>
            <li>
              <strong>60/20/20 Balanced:</strong> Designed for higher-rent metro
              areas where essentials take 60% of take-home pay, preserving a
              strong 20% savings rate by trimming discretionary wants to 20%.
            </li>
            <li>
              <strong>70/20/10 Starter:</strong> Helpful for new grads, tight
              inflation periods, or single-income households working up toward a
              higher savings percentage over time.
            </li>
            <li>
              <strong>Biweekly paycheck tip:</strong> Paid every 2 weeks? Use{" "}
              <code>Biweekly × 26 ÷ 12</code> for your true monthly average—or
              budget off 2 paychecks per month and put the two &ldquo;extra&rdquo;
              paychecks each year straight into savings or debt payoff.
            </li>
            <li>
              <strong>Important disclaimer:</strong> For informational estimates
              only — not financial, tax, or investment advice. Adjust your target
              percentages to fit local housing costs, healthcare needs, and debt
              obligations.
            </li>
          </ul>

          <SectionTitle>More free US personal finance &amp; paycheck calculators</SectionTitle>
          <p>
            Putting your 20% Savings &amp; Debt bucket to work? Calculate how
            fast extra payments eliminate card balances on our{" "}
            <Link
              prefetch={false}
              href="/credit-card-payoff-calculator"
              className={linkClass}
            >
              Credit Card Payoff Calculator
            </Link>
            , convert hourly wages and annual salaries across 7 pay periods with
            the{" "}
            <Link prefetch={false} href="/salary-calculator" className={linkClass}>
              Salary Calculator
            </Link>
            , grow a 6-month emergency fund on our{" "}
            <Link prefetch={false} href="/savings-calculator" className={linkClass}>
              High-Yield Savings Calculator
            </Link>
            , project your 401(k) nest egg and 4% Rule retirement income on the{" "}
            <Link prefetch={false} href="/retirement-calculator" className={linkClass}>
              US Retirement Calculator
            </Link>
            , compare auto loans and trade-in sales tax credits on our{" "}
            <Link prefetch={false} href="/auto-loan-calculator" className={linkClass}>
              US Auto Loan Calculator
            </Link>
            , model fixed personal or home loan amortization on the{" "}
            <Link prefetch={false} href="/loan-calculator" className={linkClass}>
              Loan &amp; Amortization Calculator
            </Link>
            , estimate your real per-paycheck take-home pay after federal brackets and FICA on our{" "}
            <Link prefetch={false} href="/paycheck-calculator" className={linkClass}>
              US Paycheck Calculator
            </Link>
            , project long-term index fund growth across 3 return scenarios on the{" "}
            <Link prefetch={false} href="/investment-calculator" className={linkClass}>
              Investment Calculator
            </Link>
            , plan extra monthly education debt payoff on our{" "}
            <Link prefetch={false} href="/student-loan-calculator" className={linkClass}>
              US Student Loan Calculator
            </Link>
            , convert annual salary to hourly pay across 7 periods on the{" "}
            <Link prefetch={false} href="/salary-to-hourly-calculator" className={linkClass}>
              Salary to Hourly Calculator
            </Link>
            , model workplace 401(k) employer matching and IRS caps on our{" "}
            <Link prefetch={false} href="/401k-calculator" className={linkClass}>
              US 401(k) Calculator
            </Link>
            , compare tax-free Roth IRA growth vs. a taxable account on the{" "}
            <Link prefetch={false} href="/roth-ira-calculator" className={linkClass}>
              US Roth IRA Calculator
            </Link>
            , track assets, liabilities, and debt-to-asset ratio on our{" "}
            <Link prefetch={false} href="/net-worth-calculator" className={linkClass}>
              Personal Net Worth Calculator
            </Link>
            , price products with exact gross margin and target price ladders on our{" "}
            <Link prefetch={false} href="/profit-margin-calculator" className={linkClass}>
              Profit Margin Calculator
            </Link>
            , convert wholesale markup % to gross margin on the{" "}
            <Link prefetch={false} href="/markup-calculator" className={linkClass}>
              Markup Calculator
            </Link>
            , model monthly fixed vs. variable costs to find break-even sales on our{" "}
            <Link prefetch={false} href="/break-even-calculator" className={linkClass}>
              Break-Even Calculator
            </Link>
            , size your 3-to-12-month essential cash reserve on our{" "}
            <Link prefetch={false} href="/emergency-fund-calculator" className={linkClass}>
              Emergency Fund Calculator
            </Link>
            , measure total and annualized investment returns on the{" "}
            <Link prefetch={false} href="/roi-calculator" className={linkClass}>
              ROI Calculator
            </Link>
            , calculate multi-year compound annual growth rates and forecasts on our{" "}
            <Link prefetch={false} href="/cagr-calculator" className={linkClass}>
              CAGR Calculator
            </Link>
            , reverse-calculate freelance hourly, day, and project rates on the{" "}
            <Link prefetch={false} href="/freelance-rate-calculator" className={linkClass}>
              Freelance Rate Calculator
            </Link>
            , estimate 2026 US 1099 self-employment and quarterly taxes on our{" "}
            <Link prefetch={false} href="/self-employment-tax-calculator" className={linkClass}>
              Self-Employment Tax Calculator
            </Link>
            , convert an hourly wage plus 1.5× overtime into annual pay on the{" "}
            <Link prefetch={false} href="/hourly-to-salary-calculator" className={linkClass}>
              Hourly to Salary Calculator
            </Link>
            , or browse all free browser utilities on{" "}
            <Link prefetch={false} href="/" className={linkClass}>
              Random Topics
            </Link>
            .
          </p>
        </>
      }
    >
      <BudgetCalculatorApp />
    </GeneratorPageShell>
  );
}
