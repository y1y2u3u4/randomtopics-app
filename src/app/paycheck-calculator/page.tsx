import type { Metadata } from "next";
import Link from "next/link";
import GeneratorPageShell, {
  SectionTitle,
  linkClass,
} from "@/components/generators/GeneratorPageShell";
import PaycheckCalculatorApp from "@/components/generators/PaycheckCalculatorApp";
import { PAYCHECK_SALARY_REFERENCE_TABLE } from "@/lib/generators/paycheckCalculator";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/paycheck-calculator";
const UPDATED = "2026-12-14";
const TITLE = "US Paycheck Calculator — Net Take-Home Pay & Tax Estimator";
const DESCRIPTION =
  "Free US paycheck & take-home pay calculator: estimate net pay per check after 2025/2026 federal tax brackets, FICA, state tax & pre-tax 401(k)/FSA.";

const SOCIAL = generatorSocial({
  card: "random-number-generator",
  title: TITLE,
  description: DESCRIPTION,
  alt: "US Paycheck and Take-Home Pay Estimator — Free browser-side calculator for salary or hourly net pay per paycheck with 2025/2026 federal tax brackets, Social Security cap, Medicare, state tax chips, pre-tax 401(k) & Health/FSA, and SVG allocation bar",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "paycheck calculator",
    "us paycheck calculator",
    "take home pay calculator",
    "net pay calculator",
    "biweekly paycheck calculator",
    "hourly paycheck calculator",
    "after tax paycheck estimator",
    "401k paycheck calculator",
    "2026 paycheck tax calculator",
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
    question: "How does this US paycheck calculator estimate Federal Income Tax?",
    answer:
      "It annualizes your gross pay, subtracts pre-tax Traditional 401(k) deferrals and Section 125 Health/FSA premiums, applies the standard 2025/2026 Federal Standard Deduction ($15,000 Single / $30,000 Married Filing Jointly), runs the remaining taxable income through the progressive federal brackets (10% to 37%), and divides by your pay periods per year (52, 26, 24, or 12). All figures are estimates for planning purposes.",
  },
  {
    question: "How do pre-tax 401(k) and Health/FSA deductions change my taxes?",
    answer:
      "Traditional pre-tax 401(k) contributions reduce your Federal and State taxable wages right away, lowering income tax withholding—while remaining subject to FICA (Social Security & Medicare). Section 125 pre-tax Health Insurance and FSA/HSA payroll deductions generally reduce Federal, State, AND FICA taxable wages.",
  },
  {
    question: "What are the Social Security (6.2%) and Medicare (1.45%) FICA taxes?",
    answer:
      "US employees pay 6.2% Social Security tax on FICA-taxable wages up to the annual wage base cap ($176,100 in this 2025/2026 model; max $10,918.20/yr) and 1.45% Medicare tax on all FICA-taxable wages. High earners above $200,000 Single ($250,000 Married Filing Jointly) may also owe an extra 0.9% Additional Medicare Tax.",
  },
  {
    question: "What is the difference between Biweekly (26) and Semimonthly (24) paychecks?",
    answer:
      "Biweekly pay means you are paid every two weeks—26 paychecks per year (with two months each year containing three paychecks). Semimonthly pay means you are paid twice per month (e.g., the 1st and 15th)—24 paychecks per year. Each semimonthly check is slightly larger than a biweekly check for the same annual salary.",
  },
  {
    question: "Which US states have 0% state income tax?",
    answer:
      "Alaska, Florida, Nevada, New Hampshire (earned wages), South Dakota, Tennessee, Texas, Washington, and Wyoming levy 0% state tax on regular wage income. Tap the 'No-Tax States 0% (TX/FL/WA)' chip or enter your own effective state rate (such as 5% Average, CA ~7%, or NY ~6.5%).",
  },
  {
    question: "Is my salary and paycheck information kept private?",
    answer:
      "Yes. Every federal bracket calculation, FICA cap check, pre-tax deduction, SVG paycheck allocation bar, and Copy Summary runs 100% locally in your browser with zero sign-up and zero server uploads. For informational estimates only — not tax, legal, or financial advice.",
  },
];

export default function PaycheckCalculatorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="US Paycheck Calculator"
      heading={["US Paycheck & Take-Home Pay", "Estimator"]}
      intro="Estimate your real per-paycheck net take-home pay for either an annual salary or hourly wage across Weekly (52), Biweekly (26), Semimonthly (24), and Monthly (12) schedules—factoring in 2025/2026 federal tax brackets, Social Security cap, Medicare, state tax estimates, and pre-tax 401(k) & Health/FSA deductions."
      description={DESCRIPTION}
      updated={UPDATED}
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          Choose <strong>Annual Salary</strong> or{" "}
          <strong>Hourly Wage × Hours/Week</strong>, pick your{" "}
          <strong>Pay Frequency</strong> (Weekly 52, Biweekly 26, Semimonthly
          24, or Monthly 12), set <strong>Filing Status</strong> (Single or
          Married Filing Jointly), enter <strong>Pre-Tax 401(k) %</strong>,{" "}
          <strong>Health/FSA $</strong>, and <strong>State Tax Rate %</strong>{" "}
          (with 1-click chips for <strong>No-Tax States 0% TX/FL/WA</strong>,{" "}
          <strong>5% Average</strong>, <strong>CA ~7%</strong>, and{" "}
          <strong>NY ~6.5%</strong>)—or tap one of 3 presets (
          <strong>$75,000 Biweekly Single</strong>,{" "}
          <strong>$120,000 Married 401k 8%</strong>, or{" "}
          <strong>$28/hr 40h Weekly</strong>)—to see your{" "}
          <strong>Estimated Net Take-Home Pay</strong>,{" "}
          <strong>Effective Tax Rate %</strong>,{" "}
          <strong>SVG paycheck breakdown bar</strong>, and full pay stub.{" "}
          <strong>
            For informational estimates only — not tax, legal, or financial
            advice.
          </strong>
        </>
      }
      related={[
        { href: "/hourly-to-salary-calculator", label: "Hourly to Salary Calculator (with 1.5× OT)" },
        { href: "/self-employment-tax-calculator", label: "2026 US 1099 Self-Employment Tax Calculator" },
        { href: "/freelance-rate-calculator", label: "Freelance Hourly & Project Rate Calculator" },
        { href: "/salary-to-hourly-calculator", label: "Salary to Hourly Calculator" },
        { href: "/student-loan-calculator", label: "US Student Loan Calculator" },
        { href: "/salary-calculator", label: "Salary & Hourly Paycheck Calculator" },
        { href: "/budget-calculator", label: "50/30/20 Monthly Budget Calculator" },
        { href: "/investment-calculator", label: "Investment & Index Fund Return Calculator" },
        { href: "/retirement-calculator", label: "US 401(k) & Retirement Calculator" },
        { href: "/savings-calculator", label: "High-Yield Savings Calculator" },
        { href: "/compound-interest-calculator", label: "Compound Interest Calculator" },
        { href: "/credit-card-payoff-calculator", label: "Credit Card Payoff Calculator" },
        { href: "/mortgage-calculator", label: "US Mortgage (PITI) Calculator" },
        { href: "/", label: "Random Topic Generator" },
      ]}
      content={
        <>
          <SectionTitle>
            US Biweekly Take-Home Pay Estimates ($50k–$200k · 5% 401k · 5% State Tax)
          </SectionTitle>
          <p>
            Compare estimated biweekly (26 paychecks/year) net take-home pay and
            effective total tax rates across common US salaries assuming{" "}
            <code>5%</code> pre-tax 401(k), <code>$0</code> Health/FSA, and{" "}
            <code>5%</code> state income tax (2025/2026 federal brackets):
          </p>
          <div className="overflow-x-auto">
            <table
              className="w-full text-sm border-collapse"
              data-paycheck-reference-table
            >
              <thead>
                <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                  <th className="py-2 pr-3">Annual Salary</th>
                  <th className="py-2 pr-3">Gross / Biweekly</th>
                  <th className="py-2 pr-3">Single Net / Check</th>
                  <th className="py-2 pr-3">Single Eff. Tax</th>
                  <th className="py-2 pr-3">Married Net / Check</th>
                  <th className="py-2">Married Eff. Tax</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06] tabular-nums">
                {PAYCHECK_SALARY_REFERENCE_TABLE.map((row) => (
                  <tr key={row.salaryLabel}>
                    <td className="py-2 pr-3 font-semibold text-[var(--text-primary)] whitespace-nowrap">
                      {row.salaryLabel}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-[var(--text-secondary)] whitespace-nowrap">
                      {row.grossBiweekly}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs font-bold text-emerald-300 whitespace-nowrap">
                      {row.singleBiweeklyNet}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-[var(--neon-cyan)] whitespace-nowrap">
                      {row.singleEffTax}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs font-bold text-emerald-200 whitespace-nowrap">
                      {row.marriedBiweeklyNet}
                    </td>
                    <td className="py-2 font-mono text-xs text-amber-200 whitespace-nowrap">
                      {row.marriedEffTax}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>
            How US paycheck taxes &amp; pre-tax deductions are estimated
          </SectionTitle>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <strong>Federal Income Tax (Est. 2025/2026):</strong> Taxable
              income equals{" "}
              <code>Gross − 401(k) − Health/FSA − Standard Deduction</code>{" "}
              (<code>$15,000</code> Single / <code>$30,000</code> Married Filing
              Jointly), taxed progressively across the 10%, 12%, 22%, 24%, 32%,
              35%, and 37% brackets.
            </li>
            <li>
              <strong>Social Security &amp; Medicare (FICA):</strong>{" "}
              <code>6.2%</code> Social Security up to the <code>$176,100</code>{" "}
              annual wage cap plus <code>1.45%</code> Medicare on FICA-taxable
              wages (Gross minus Section 125 Health/FSA).
            </li>
            <li>
              <strong>State Income Tax:</strong> Estimated using your selected
              effective state rate applied to pre-tax-adjusted taxable wages,
              including <code>0%</code> for TX, FL, WA, NV, TN, SD, WY, AK, and
              NH wage income.
            </li>
            <li>
              <strong>Important disclaimer:</strong> For informational estimates
              only — not tax, legal, or financial advice. Consult a qualified
              tax professional or your payroll provider for exact W-4
              withholding, local/city taxes, and benefit elections.
            </li>
          </ul>

          <SectionTitle>More free US paycheck, budgeting &amp; investing calculators</SectionTitle>
          <p>
            Turn your estimated net take-home pay into a full financial plan:
            allocate every paycheck into Needs, Wants, and Savings on our{" "}
            <Link prefetch={false} href="/budget-calculator" className={linkClass}>
              50/30/20 Monthly Budget Calculator
            </Link>
            , convert hourly wages and annual salaries across 7 pay periods with
            the{" "}
            <Link prefetch={false} href="/salary-calculator" className={linkClass}>
              Salary Calculator
            </Link>
            , model index fund growth and 3 return scenarios on our{" "}
            <Link prefetch={false} href="/investment-calculator" className={linkClass}>
              Investment &amp; Index Fund Return Calculator
            </Link>
            , project your 401(k) nest egg and 4% Rule monthly income on the{" "}
            <Link prefetch={false} href="/retirement-calculator" className={linkClass}>
              US Retirement Calculator
            </Link>
            , build an emergency fund on our{" "}
            <Link prefetch={false} href="/savings-calculator" className={linkClass}>
              High-Yield Savings Calculator
            </Link>
            , explore daily/monthly compounding on the{" "}
            <Link
              prefetch={false}
              href="/compound-interest-calculator"
              className={linkClass}
            >
              Compound Interest Calculator
            </Link>
            , reverse-convert annual salary and hourly wages with our{" "}
            <Link prefetch={false} href="/salary-to-hourly-calculator" className={linkClass}>
              Salary to Hourly Calculator
            </Link>
            , model extra monthly student debt payoff savings on the{" "}
            <Link prefetch={false} href="/student-loan-calculator" className={linkClass}>
              US Student Loan Calculator
            </Link>
            , convert an hourly wage plus 1.5× overtime into annual pay on our{" "}
            <Link prefetch={false} href="/hourly-to-salary-calculator" className={linkClass}>
              Hourly to Salary Calculator
            </Link>
            , estimate 2026 US 1099 Schedule SE and quarterly taxes on the{" "}
            <Link prefetch={false} href="/self-employment-tax-calculator" className={linkClass}>
              Self-Employment Tax Calculator
            </Link>
            , reverse-calculate consulting hourly and project rates on our{" "}
            <Link prefetch={false} href="/freelance-rate-calculator" className={linkClass}>
              Freelance Rate Calculator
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
      <PaycheckCalculatorApp />
    </GeneratorPageShell>
  );
}
