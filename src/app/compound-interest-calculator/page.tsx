import type { Metadata } from "next";
import Link from "next/link";
import GeneratorPageShell, {
  SectionTitle,
  linkClass,
} from "@/components/generators/GeneratorPageShell";
import CompoundInterestCalculatorApp from "@/components/generators/CompoundInterestCalculatorApp";
import { RULE_OF_72_TABLE } from "@/lib/generators/compoundInterestCalculator";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/compound-interest-calculator";
const UPDATED = "2026-12-13";
const TITLE = "Compound Interest Calculator — Growth, Investing & CSV";
const DESCRIPTION =
  "Free compound interest calculator with monthly contributions, daily/monthly/quarterly/annual compounding, Rule of 72, SVG chart, and CSV export.";

const SOCIAL = generatorSocial({
  card: "random-number-generator",
  title: TITLE,
  description: DESCRIPTION,
  alt: "Compound Interest Calculator — Free investment growth and monthly contribution calculator with daily, monthly, quarterly, and annual compounding, Rule of 72 doubling time, SVG stacked bar chart, and CSV export",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "compound interest calculator",
    "compound interest calculator with monthly contributions",
    "investment growth calculator",
    "401k growth calculator",
    "high yield savings calculator",
    "rule of 72 calculator",
    "daily compound interest calculator",
    "monthly compounding calculator",
    "compound interest schedule csv",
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
    question: "What is the compound interest formula with monthly contributions?",
    answer:
      "For an initial lump sum P, annual rate r, compounding periods per year n, and t years, principal grows as A = P × (1 + r/n)^(n×t). When you also invest a recurring monthly contribution PMT, each deposit compounds at the equivalent monthly rate r_m = (1 + r/n)^(n/12) − 1 across the remaining months, giving Future Value = P(1 + r_m)^(12t) + PMT × [((1 + r_m)^(12t) − 1) / r_m]. At a 0% interest rate, ending balance equals P + 12 × t × PMT with $0 interest.",
  },
  {
    question: "How does the Rule of 72 estimate doubling time?",
    answer:
      "The Rule of 72 divides 72 by your annual percentage rate to estimate how many years an investment takes to double. For example, at a 7% annual return, money roughly doubles every 72 ÷ 7 ≈ 10.3 years; at 8%, every 9.0 years. This calculator displays both the Rule of 72 shortcut and the exact logarithmic doubling time.",
  },
  {
    question: "Does compounding daily vs. monthly vs. annually make a big difference?",
    answer:
      "More frequent compounding raises your Effective Annual Yield (APY) slightly. For example, a 7.00% nominal rate yields 7.00% APY compounded annually, 7.19% quarterly, 7.23% monthly, and 7.25% daily. Over 20 to 30 years with large balances, daily or monthly compounding adds extra growth compared to annual compounding, though your savings rate and time horizon remain the largest drivers.",
  },
  {
    question: "How can I use this for a 401(k), HYSA, or 529 college fund?",
    answer:
      "Click one of the three 1-click presets—401(k) 30-Year Growth, High-Yield Savings 5-Year, or College Fund 18-Year—and customize your starting balance, monthly contribution, expected return, and compounding frequency. You can inspect every year on the interactive SVG chart and export the full year-by-year schedule to CSV.",
  },
  {
    question: "Are taxes, inflation, or fees included in these projections?",
    answer:
      "No. For informational estimates only — not financial advice. These figures model nominal pre-tax compounding at a constant rate and exclude capital gains taxes, income taxes, inflation, brokerage fees, or market volatility. To approximate inflation-adjusted purchasing power, subtract expected annual inflation (for example 2.5%–3%) from your nominal return rate.",
  },
  {
    question: "Is my financial data stored or sent to any server?",
    answer:
      "No. Every calculation, SVG chart update, and CSV export runs 100% locally inside your browser with zero sign-up and zero server transmission.",
  },
];

export default function CompoundInterestCalculatorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="Compound Interest Calculator"
      heading={["Compound Interest", "Calculator"]}
      intro="Project investment growth with an initial deposit, recurring monthly contributions, daily/monthly/quarterly/annual compounding, Rule of 72 doubling time, an interactive SVG stacked bar chart, and 1-click CSV export."
      description={DESCRIPTION}
      updated={UPDATED}
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          Enter your <strong>Initial Investment</strong>,{" "}
          <strong>Monthly Contribution</strong>,{" "}
          <strong>Annual Interest Rate (%)</strong>,{" "}
          <strong>Time Horizon (1–50 years)</strong>, and{" "}
          <strong>Compounding Frequency</strong> (Daily, Monthly default,
          Quarterly, or Annually)—or tap a 1-click preset for{" "}
          <strong>401(k) 30-Year Growth</strong>,{" "}
          <strong>High-Yield Savings 5-Year</strong>, or{" "}
          <strong>College Fund 18-Year</strong>—to calculate{" "}
          <strong>Ending Balance</strong>, <strong>Total Contributions</strong>,{" "}
          <strong>Total Interest Earned</strong>, and{" "}
          <strong>Rule of 72 Doubling Time</strong> with an interactive SVG
          chart and CSV export.{" "}
          <strong>For informational estimates only — not financial advice.</strong>
        </>
      }
      related={[
        { href: "/dividend-calculator", label: "DRIP Dividend Reinvestment Calculator" },
        { href: "/personal-loan-calculator", label: "US Personal Loan Calculator" },
        { href: "/car-lease-calculator", label: "US Car Lease Payment Calculator" },
        { href: "/investment-calculator", label: "Investment & Index Fund Return Calculator" },
        { href: "/paycheck-calculator", label: "US Paycheck & Take-Home Pay Estimator" },
        { href: "/retirement-calculator", label: "US 401(k) & Retirement Calculator" },
        { href: "/fraction-calculator", label: "Fraction & Mixed Number Calculator" },
        { href: "/savings-calculator", label: "High-Yield Savings Calculator" },
        { href: "/auto-loan-calculator", label: "US Auto Loan & Car Payment Calculator" },
        { href: "/mortgage-calculator", label: "US Mortgage (PITI) Calculator" },
        { href: "/salary-calculator", label: "Salary & Hourly Paycheck Calculator" },
        { href: "/loan-calculator", label: "Loan & Amortization Calculator" },
        { href: "/percentage-calculator", label: "Percentage Calculator (5-in-1)" },
        { href: "/tip-calculator", label: "Tip & Bill Split Calculator" },
        { href: "/age-calculator", label: "Exact Age Calculator" },
        { href: "/bmi-calculator", label: "Adult BMI Calculator" },
        { href: "/character-counter", label: "Character Counter" },
        { href: "/", label: "Random Topic Generator" },
      ]}
      content={
        <>
          <SectionTitle>
            Compound interest formula &amp; Rule of 72 reference table
          </SectionTitle>
          <p>
            The table below compares the <strong>Rule of 72</strong> doubling
            shortcut against exact annual doubling time and shows how a single{" "}
            <strong>$10,000</strong> lump sum grows over 10, 20, and 30 years
            with monthly compounding (assuming no additional contributions):
          </p>
          <div className="overflow-x-auto">
            <table
              className="w-full text-sm border-collapse"
              data-rule-of-72-table
            >
              <thead>
                <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                  <th className="py-2 pr-3">Annual Rate</th>
                  <th className="py-2 pr-3">Rule of 72</th>
                  <th className="py-2 pr-3">Exact Doubling</th>
                  <th className="py-2 pr-3">$10k in 10 Yrs</th>
                  <th className="py-2 pr-3">$10k in 20 Yrs</th>
                  <th className="py-2">$10k in 30 Yrs</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06] tabular-nums">
                {RULE_OF_72_TABLE.map((row) => (
                  <tr key={row.rateLabel}>
                    <td className="py-2 pr-3 font-semibold text-[var(--text-primary)] whitespace-nowrap">
                      {row.rateLabel}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-[var(--neon-cyan)] whitespace-nowrap">
                      {row.ruleOf72Years}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-[var(--text-secondary)] whitespace-nowrap">
                      {row.exactAnnualYears}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-[var(--text-secondary)] whitespace-nowrap">
                      {row.growth10kIn10Yrs}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-emerald-300 whitespace-nowrap">
                      {row.growth10kIn20Yrs}
                    </td>
                    <td className="py-2 font-mono text-xs font-semibold text-emerald-300 whitespace-nowrap">
                      {row.growth10kIn30Yrs}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>
            How compounding frequency &amp; monthly investing accelerate wealth
          </SectionTitle>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <strong>Core lump-sum equation:</strong>{" "}
              <code>A = P × (1 + r / n)^(n × t)</code>, where <code>P</code> is
              starting principal, <code>r</code> is nominal annual rate,{" "}
              <code>n</code> is compounding periods per year (<code>365</code>{" "}
              daily, <code>12</code> monthly, <code>4</code> quarterly,{" "}
              <code>1</code> annually), and <code>t</code> is years.
            </li>
            <li>
              <strong>Recurring monthly contributions (DCA):</strong> Consistent
              monthly investing smooths market entry points and builds a larger
              base early—over 20–30 years, compound interest typically surpasses
              your total out-of-pocket contributions.
            </li>
            <li>
              <strong>Zero-rate &amp; real-return testing:</strong> Set the
              annual rate to <code>0%</code> to verify pure contribution totals,
              or enter a real return (nominal rate minus ~2.5%–3% inflation) to
              estimate future purchasing power in today&apos;s dollars.
            </li>
            <li>
              <strong>Important financial disclaimer:</strong> For informational
              estimates only — not financial advice. Real investment returns
              fluctuate and are subject to taxes, account rules, and fees.
            </li>
          </ul>

          <SectionTitle>More free finance &amp; everyday calculators</SectionTitle>
          <p>
            Comparing investing vs. paying down debt? Estimate monthly payments,
            extra-payment interest savings, and full schedules on our{" "}
            <Link prefetch={false} href="/loan-calculator" className={linkClass}>
              Loan &amp; Amortization Calculator
            </Link>
            , budget full monthly US home payments with property tax, insurance,
            HOA, and auto PMI on the{" "}
            <Link
              prefetch={false}
              href="/mortgage-calculator"
              className={linkClass}
            >
              US Mortgage (PITI) Calculator
            </Link>
            , convert hourly pay or annual salaries across all 7 pay cycles on
            our{" "}
            <Link prefetch={false} href="/salary-calculator" className={linkClass}>
              Salary Calculator
            </Link>
            , solve discounts, markups, and percent changes on the{" "}
            <Link
              prefetch={false}
              href="/percentage-calculator"
              className={linkClass}
            >
              Percentage Calculator
            </Link>
            , split restaurant checks pre-tax with our{" "}
            <Link prefetch={false} href="/tip-calculator" className={linkClass}>
              Tip Calculator
            </Link>
            , calculate exact years, months, days, and retirement timelines on
            the{" "}
            <Link prefetch={false} href="/age-calculator" className={linkClass}>
              Exact Age Calculator
            </Link>
            , check adult Body Mass Index on our{" "}
            <Link prefetch={false} href="/bmi-calculator" className={linkClass}>
              BMI Calculator
            </Link>
            , model emergency funds and house down-payment goals on our{" "}
            <Link prefetch={false} href="/savings-calculator" className={linkClass}>
              High-Yield Savings Calculator
            </Link>
            , estimate US car payments with trade-in tax credits on the{" "}
            <Link prefetch={false} href="/auto-loan-calculator" className={linkClass}>
              US Auto Loan Calculator
            </Link>
            , forecast inflation-adjusted 401(k) retirement savings and 4% rule monthly income on our{" "}
            <Link prefetch={false} href="/retirement-calculator" className={linkClass}>
              US Retirement Calculator
            </Link>
            , solve and simplify fractions step by step on the{" "}
            <Link prefetch={false} href="/fraction-calculator" className={linkClass}>
              Fraction Calculator
            </Link>
            , compare 3-scenario index fund DCA returns on our{" "}
            <Link prefetch={false} href="/investment-calculator" className={linkClass}>
              Investment Calculator
            </Link>
            , estimate net take-home pay per paycheck after federal tax, FICA, and 401(k) deductions on the{" "}
            <Link prefetch={false} href="/paycheck-calculator" className={linkClass}>
              US Paycheck Calculator
            </Link>
            , project DRIP dividend reinvestment and annual passive income on our{" "}
            <Link prefetch={false} href="/dividend-calculator" className={linkClass}>
              DRIP Dividend Calculator
            </Link>
            , estimate personal loan monthly payments, net proceeds, and origination fees on the{" "}
            <Link prefetch={false} href="/personal-loan-calculator" className={linkClass}>
              US Personal Loan Calculator
            </Link>
            , compute monthly car lease payments and money factor APR on our{" "}
            <Link prefetch={false} href="/car-lease-calculator" className={linkClass}>
              US Car Lease Calculator
            </Link>
            , or explore all free browser utilities on{" "}
            <Link prefetch={false} href="/" className={linkClass}>
              Random Topics
            </Link>
            .
          </p>
        </>
      }
    >
      <CompoundInterestCalculatorApp />
    </GeneratorPageShell>
  );
}
