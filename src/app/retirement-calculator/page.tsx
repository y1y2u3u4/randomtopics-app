import type { Metadata } from "next";
import Link from "next/link";
import GeneratorPageShell, {
  SectionTitle,
  linkClass,
} from "@/components/generators/GeneratorPageShell";
import RetirementCalculatorApp from "@/components/generators/RetirementCalculatorApp";
import { RETIREMENT_AGE_REFERENCE_TABLE } from "@/lib/generators/retirementCalculator";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/retirement-calculator";
const UPDATED = "2026-12-14";
const TITLE = "Retirement Calculator — 401(k) Savings & 4% Rule Income";
const DESCRIPTION =
  "Free US 401(k) & retirement savings calculator: project nominal & inflation-adjusted nest egg, 4% rule monthly income, SVG growth chart & CSV.";

const SOCIAL = generatorSocial({
  card: "random-number-generator",
  title: TITLE,
  description: DESCRIPTION,
  alt: "US 401(k) and Retirement Savings Calculator — Free browser-side calculator with 4% rule monthly income, inflation-adjusted today's dollars, interactive SVG stacked bar chart, yearly schedule, and CSV export",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "retirement calculator",
    "401k calculator",
    "4 percent rule calculator",
    "retirement savings calculator",
    "inflation adjusted retirement calculator",
    "fire retirement calculator",
    "monthly retirement income calculator",
    "ira growth calculator",
    "retirement nest egg calculator",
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
    question: "How does the 4% Rule calculate monthly retirement income?",
    answer:
      "The classic 4% Rule (originating from the Trinity Study) estimates that withdrawing 4% of your retirement portfolio in Year 1—and adjusting that dollar amount for inflation each year—historically sustained a balanced stock/bond portfolio for 30+ years. Our calculator divides (Projected Nest Egg × Safe Withdrawal Rate %) by 12 to display both nominal future monthly income and today's inflation-adjusted purchasing power.",
  },
  {
    question: "Why does inflation-adjusted 'Today's Dollars' matter so much for 401(k) planning?",
    answer:
      "At 2.5% annual inflation over 35 years, $1 in the future buys roughly $0.42 of today's goods. A $1.5 million nominal nest egg at age 65 feels like about $632,000 in today's purchasing power. Viewing both numbers side by side keeps your monthly retirement budget realistic.",
  },
  {
    question: "Should I include my employer 401(k) match in Monthly Contribution?",
    answer:
      "Yes. Add your monthly employee deferral plus your employer's vested matching contribution into the Monthly Contribution field. Because employer match compounds alongside your contributions every month, it directly accelerates both your projected nest egg and your 4% Rule monthly income.",
  },
  {
    question: "What expected annual return and inflation assumptions should I use?",
    answer:
      "Many US long-term retirement models use 7% nominal annual return for a diversified stock-heavy portfolio (roughly 4.4% real return after 2.5% inflation) and 5%–6% for more conservative allocations. Early retirees (FIRE age 50) often test a lower 3.5% Safe Withdrawal Rate to cover a 40+ year horizon.",
  },
  {
    question: "Does this calculator include Social Security or 401(k) taxes?",
    answer:
      "No. For informational estimates only — not financial, tax, or retirement planning advice. Traditional 401(k) and IRA withdrawals are typically taxed as ordinary income in retirement, whereas qualified Roth withdrawals are tax-free. Add your estimated Social Security benefit separately to see total household retirement cash flow.",
  },
  {
    question: "Is my retirement plan kept private?",
    answer:
      "Yes. Every projection, inflation discount, interactive SVG stacked chart, yearly schedule, and CSV export runs 100% locally in your browser with zero sign-up and zero server uploads.",
  },
];

export default function RetirementCalculatorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="Retirement Calculator"
      heading={["US 401(k) & Retirement Savings", "Calculator"]}
      intro="Project your future 401(k) and IRA nest egg in both nominal dollars and inflation-adjusted today's dollars, estimate monthly retirement income under the 4% Rule, inspect a pure SVG growth chart, and export your full yearly schedule to CSV."
      description={DESCRIPTION}
      updated={UPDATED}
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          Enter your <strong>Current Age</strong>,{" "}
          <strong>Target Retirement Age</strong>,{" "}
          <strong>Current 401(k)/IRA Savings</strong>,{" "}
          <strong>Monthly Contribution (including employer match)</strong>,{" "}
          <strong>Expected Annual Return % (default 7%)</strong>,{" "}
          <strong>Annual Inflation Rate % (default 2.5%)</strong>, and{" "}
          <strong>Safe Withdrawal Rate % (default 4% Rule)</strong>—or tap one
          of 3 presets (<strong>30-Yr-Old 401(k) Starter</strong>,{" "}
          <strong>45-Yr-Old Catch-Up Plan</strong>, or{" "}
          <strong>Early Retirement FIRE Age 50</strong>)—to calculate your{" "}
          <strong>Projected Nest Egg</strong>,{" "}
          <strong>Inflation-Adjusted Today&apos;s Dollars</strong>,{" "}
          <strong>4% Rule Monthly Income (Nominal &amp; Real)</strong>,{" "}
          <strong>SVG stacked bar chart</strong>, and{" "}
          <strong>CSV schedule</strong>.{" "}
          <strong>
            For informational estimates only — not financial, tax, or retirement
            planning advice.
          </strong>
        </>
      }
      related={[
        { href: "/fire-calculator", label: "US FIRE Early Retirement Calculator" },
        { href: "/capital-gains-tax-calculator", label: "2026 US Capital Gains Tax Calculator" },
        { href: "/debt-snowball-calculator", label: "Debt Snowball vs. Avalanche Calculator" },
        { href: "/401k-calculator", label: "US 401(k) & Employer Match Calculator" },
        { href: "/roth-ira-calculator", label: "US Roth IRA Tax-Free Calculator" },
        { href: "/net-worth-calculator", label: "Personal Net Worth Calculator" },
        { href: "/inflation-calculator", label: "US Inflation & Purchasing Power Calculator" },
        { href: "/cd-calculator", label: "US CD (Certificate of Deposit) Calculator" },
        { href: "/rent-vs-buy-calculator", label: "US Rent vs. Buy Calculator" },
        { href: "/investment-calculator", label: "Investment & Index Fund Return Calculator" },
        { href: "/paycheck-calculator", label: "US Paycheck & Take-Home Pay Estimator" },
        { href: "/credit-card-payoff-calculator", label: "Credit Card Payoff Calculator" },
        { href: "/budget-calculator", label: "50/30/20 Monthly Budget Calculator" },
        { href: "/savings-calculator", label: "High-Yield Savings Calculator" },
        { href: "/compound-interest-calculator", label: "Compound Interest Calculator" },
        { href: "/auto-loan-calculator", label: "US Auto Loan & Car Payment Calculator" },
        { href: "/percentage-calculator", label: "Percentage Calculator (5-in-1)" },
        { href: "/gpa-calculator", label: "College & High School GPA Calculator" },
        { href: "/fraction-calculator", label: "Fraction & Mixed Number Calculator" },
        { href: "/mortgage-calculator", label: "US Mortgage (PITI) Calculator" },
        { href: "/salary-calculator", label: "Salary & Hourly Paycheck Calculator" },
        { href: "/", label: "Random Topic Generator" },
      ]}
      content={
        <>
          <SectionTitle>
            Cost of waiting: $1,000/month invested to Age 65 (7% return, 2.5% inflation)
          </SectionTitle>
          <p>
            Starting earlier lets compound growth do the heavy lifting. Compare
            starting from <code>$0</code> with a steady{" "}
            <strong>$1,000/month</strong> contribution at <code>7%</code>{" "}
            expected annual return, discounted for <code>2.5%</code> annual
            inflation, and paired with the <strong>4% Rule</strong> at age 65:
          </p>
          <div className="overflow-x-auto">
            <table
              className="w-full text-sm border-collapse"
              data-retirement-reference-table
            >
              <thead>
                <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                  <th className="py-2 pr-3">Start Age</th>
                  <th className="py-2 pr-3">Years</th>
                  <th className="py-2 pr-3">Principal</th>
                  <th className="py-2 pr-3">Nominal at 65</th>
                  <th className="py-2 pr-3">Today&apos;s $</th>
                  <th className="py-2">4% Rule / mo (Real)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06] tabular-nums">
                {RETIREMENT_AGE_REFERENCE_TABLE.map((row) => (
                  <tr key={row.startAge}>
                    <td className="py-2 pr-3 font-semibold text-[var(--text-primary)] whitespace-nowrap">
                      Age {row.startAge}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-[var(--neon-cyan)] whitespace-nowrap">
                      {row.yearsGrowing} yrs
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-[var(--text-secondary)] whitespace-nowrap">
                      {row.totalContributed}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs font-bold text-[var(--text-primary)] whitespace-nowrap">
                      {row.nominalNestEgg}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-amber-200 whitespace-nowrap">
                      {row.todaysDollars}
                    </td>
                    <td className="py-2 font-mono text-xs font-semibold text-emerald-300 whitespace-nowrap">
                      {row.monthlyIncomeReal}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>
            401(k) compounding, inflation adjustment &amp; 4% Rule formulas
          </SectionTitle>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <strong>Monthly compounding balance:</strong> Each month, your
              portfolio compounds at <code>r_m = Expected Return ÷ 12</code> and
              adds your monthly contribution (including employer match).
            </li>
            <li>
              <strong>Inflation-adjusted Today&apos;s Dollars:</strong>{" "}
              <code>Real Nest Egg = Nominal Nest Egg ÷ (1 + Inflation)^t</code>,
              and the exact Fisher real return is{" "}
              <code>((1 + r) ÷ (1 + i)) − 1</code>.
            </li>
            <li>
              <strong>Safe Withdrawal Rate (4% Rule):</strong>{" "}
              <code>Monthly Income = (Nest Egg × SWR %) ÷ 12</code>. Standard
              30-year retirements often model <code>4%</code>, while early FIRE
              plans (40+ years) commonly stress-test <code>3.5%</code>.
            </li>
            <li>
              <strong>Important disclaimer:</strong> For informational estimates
              only — not financial, tax, or retirement planning advice. Market
              returns fluctuate year to year and retirement account rules depend
              on your tax bracket and IRS limits.
            </li>
          </ul>

          <SectionTitle>More free US finance, math &amp; planning calculators</SectionTitle>
          <p>
            Building a complete personal finance and math toolkit? Plan
            short-term emergency funds and high-yield APY goals on our{" "}
            <Link prefetch={false} href="/savings-calculator" className={linkClass}>
              High-Yield Savings Calculator
            </Link>
            , test daily/quarterly/annual compounding and the Rule of 72 on the{" "}
            <Link
              prefetch={false}
              href="/compound-interest-calculator"
              className={linkClass}
            >
              Compound Interest Calculator
            </Link>
            , compare car loan payments and trade-in tax credits on our{" "}
            <Link prefetch={false} href="/auto-loan-calculator" className={linkClass}>
              US Auto Loan Calculator
            </Link>
            , run quick tax, raise, and return-rate math on the{" "}
            <Link prefetch={false} href="/percentage-calculator" className={linkClass}>
              Percentage Calculator
            </Link>
            , simplify ratios and mixed numbers step by step on our{" "}
            <Link prefetch={false} href="/fraction-calculator" className={linkClass}>
              Fraction Calculator
            </Link>
            , track academic transcripts on the{" "}
            <Link prefetch={false} href="/gpa-calculator" className={linkClass}>
              GPA Calculator
            </Link>
            , eliminate high-APR debt faster with our{" "}
            <Link prefetch={false} href="/credit-card-payoff-calculator" className={linkClass}>
              Credit Card Payoff Calculator
            </Link>
            , allocate your monthly take-home pay on the{" "}
            <Link prefetch={false} href="/budget-calculator" className={linkClass}>
              50/30/20 Budget Calculator
            </Link>
            , compare 3-scenario index fund returns on our{" "}
            <Link prefetch={false} href="/investment-calculator" className={linkClass}>
              Investment Calculator
            </Link>
            , estimate net take-home pay after federal tax and 401(k) deductions on the{" "}
            <Link prefetch={false} href="/paycheck-calculator" className={linkClass}>
              US Paycheck Calculator
            </Link>
            , measure historical US CPI purchasing power and future inflation erosion on our{" "}
            <Link prefetch={false} href="/inflation-calculator" className={linkClass}>
              US Inflation Calculator
            </Link>
            , model fixed-income CD ladders for near-retirement cash on the{" "}
            <Link prefetch={false} href="/cd-calculator" className={linkClass}>
              CD Calculator
            </Link>
            , compare homeownership vs. renting and investing on our{" "}
            <Link prefetch={false} href="/rent-vs-buy-calculator" className={linkClass}>
              Rent vs. Buy Calculator
            </Link>
            , calculate workplace employer match and IRS contribution caps on our{" "}
            <Link prefetch={false} href="/401k-calculator" className={linkClass}>
              US 401(k) Calculator
            </Link>
            , compare tax-free Roth compounding against a taxable brokerage on the{" "}
            <Link prefetch={false} href="/roth-ira-calculator" className={linkClass}>
              US Roth IRA Calculator
            </Link>
            , track total household assets and liabilities on our{" "}
            <Link prefetch={false} href="/net-worth-calculator" className={linkClass}>
              Personal Net Worth Calculator
            </Link>
            , map out Lean, Regular, and Fat early retirement ages on our{" "}
            <Link prefetch={false} href="/fire-calculator" className={linkClass}>
              US FIRE Calculator
            </Link>
            , estimate 2026 federal stock sale taxes on the{" "}
            <Link prefetch={false} href="/capital-gains-tax-calculator" className={linkClass}>
              US Capital Gains Tax Calculator
            </Link>
            , compare Snowball vs. Avalanche multi-debt payoff on our{" "}
            <Link prefetch={false} href="/debt-snowball-calculator" className={linkClass}>
              Debt Snowball Calculator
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
      <RetirementCalculatorApp />
    </GeneratorPageShell>
  );
}
