import type { Metadata } from "next";
import Link from "next/link";
import GeneratorPageShell, {
  SectionTitle,
  linkClass,
} from "@/components/generators/GeneratorPageShell";
import SavingsCalculatorApp from "@/components/generators/SavingsCalculatorApp";
import { SAVINGS_APY_REFERENCE_TABLE } from "@/lib/generators/savingsCalculator";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/savings-calculator";
const UPDATED = "2026-12-14";
const TITLE = "Savings Calculator — High-Yield APY & Goal Growth";
const DESCRIPTION =
  "Free high-yield savings calculator: project balance with monthly deposits, daily/monthly/quarterly/annual APY compounding, SVG chart & CSV.";

const SOCIAL = generatorSocial({
  card: "random-number-generator",
  title: TITLE,
  description: DESCRIPTION,
  alt: "High-Yield Savings and Goal Growth Calculator — Free APY savings calculator with initial deposit, monthly contributions, daily/monthly/quarterly/annual compounding, SVG stacked bar chart, yearly breakdown table, and CSV export",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "savings calculator",
    "high yield savings calculator",
    "apy savings calculator",
    "savings goal calculator",
    "emergency fund calculator",
    "house down payment savings calculator",
    "monthly savings growth calculator",
    "daily compounding savings calculator",
    "savings schedule csv",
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
    question: "How is high-yield savings growth calculated with monthly deposits?",
    answer:
      "An initial deposit P compounds at A = P × (1 + r/n)^(n×t), where r is the annual interest rate, n is compounding periods per year (365 daily, 12 monthly, 4 quarterly, or 1 annually), and t is years. Each monthly contribution PMT compounds at the equivalent monthly rate r_m = (1 + r/n)^(n/12) − 1 across the remaining months. At 0% interest, your final balance equals P + 12 × t × PMT with $0 interest.",
  },
  {
    question: "How much difference does a High-Yield Savings Account (HYSA) make vs. a traditional bank?",
    answer:
      "Traditional brick-and-mortar savings accounts often pay around 0.45% APY, while online High-Yield Savings Accounts (HYSAs) frequently pay 4.0%–5.0% APY. On a $10,000 initial deposit plus $300/month over 10 years, 0.45% yields roughly $1,235 in interest versus $14,768 at 4.5%—over $13,500 more without taking stock-market risk.",
  },
  {
    question: "Does daily compounding beat monthly compounding in a savings account?",
    answer:
      "Yes, slightly. For a 4.50% nominal annual rate, daily compounding (365/yr) produces an Effective APY of 4.60%, compared to 4.59% for monthly (12/yr), 4.58% for quarterly (4/yr), and 4.50% for annual compounding (1/yr). You can toggle all four frequencies in one click to inspect exact differences.",
  },
  {
    question: "How much should I save for a 6-month emergency fund or house down payment?",
    answer:
      "Most US personal finance guidelines recommend keeping 3 to 6 months of essential living expenses in an FDIC-insured High-Yield Savings Account and targeting 10%–20% of a home's price for a down payment. Use our 1-click presets—6-Month Emergency Fund (4.5% APY), House Down Payment (5-Yr), and College / Long-Term (15-Yr)—to model your target timeline.",
  },
  {
    question: "Are taxes on savings interest (Form 1099-INT) or inflation included?",
    answer:
      "No. For informational estimates only — not financial advice. Interest earned in standard US savings accounts is generally taxed as ordinary income (reported on Form 1099-INT when $10 or more). To preview after-tax growth, multiply your APY by (1 − marginal tax rate).",
  },
  {
    question: "Is my savings plan private?",
    answer:
      "Yes. Every balance projection, interactive SVG stacked bar chart, yearly breakdown table, and CSV download runs 100% locally in your browser with no sign-up and no server uploads.",
  },
];

export default function SavingsCalculatorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="Savings Calculator"
      heading={["High-Yield Savings & Goal Growth", "Calculator"]}
      intro="Project how fast your emergency fund, house down payment, or long-term savings grow with an initial deposit, recurring monthly contributions, daily/monthly/quarterly/annual APY compounding, an interactive SVG stacked chart, and 1-click CSV export."
      description={DESCRIPTION}
      updated={UPDATED}
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          Enter your <strong>Initial Deposit ($)</strong>,{" "}
          <strong>Monthly Contribution ($/mo)</strong>,{" "}
          <strong>Annual Interest Rate (APY %)</strong>,{" "}
          <strong>Time Period (1–40 years)</strong>, and{" "}
          <strong>Compounding Frequency</strong> (Monthly, Daily, Quarterly, or
          Annually)—or tap a 1-click preset (
          <strong>6-Month Emergency Fund 4.5% APY</strong>,{" "}
          <strong>House Down Payment 5-Yr Plan</strong>, or{" "}
          <strong>College / Long-Term 15-Yr Savings</strong>)—to see your{" "}
          <strong>Final Savings Balance</strong>,{" "}
          <strong>Total Principal Contributed</strong>,{" "}
          <strong>Total Interest Earned</strong>, an{" "}
          <strong>SVG year-by-year stacked bar chart</strong>, and{" "}
          <strong>CSV export</strong>.{" "}
          <strong>For informational estimates only — not financial advice.</strong>
        </>
      }
      related={[
        { href: "/emergency-fund-calculator", label: "Emergency Fund Goal Calculator" },
        { href: "/roi-calculator", label: "ROI & Annualized Return Calculator" },
        { href: "/cagr-calculator", label: "CAGR Compound Growth Calculator" },
        { href: "/401k-calculator", label: "US 401(k) & Employer Match Calculator" },
        { href: "/roth-ira-calculator", label: "US Roth IRA Tax-Free Calculator" },
        { href: "/net-worth-calculator", label: "Personal Net Worth Calculator" },
        { href: "/cd-calculator", label: "US CD (Certificate of Deposit) Calculator" },
        { href: "/inflation-calculator", label: "US Inflation & Purchasing Power Calculator" },
        { href: "/rent-vs-buy-calculator", label: "US Rent vs. Buy Calculator" },
        { href: "/investment-calculator", label: "Investment & Index Fund Return Calculator" },
        { href: "/paycheck-calculator", label: "US Paycheck & Take-Home Pay Estimator" },
        { href: "/credit-card-payoff-calculator", label: "Credit Card Payoff Calculator" },
        { href: "/budget-calculator", label: "50/30/20 Monthly Budget Calculator" },
        { href: "/retirement-calculator", label: "US 401(k) & Retirement Calculator" },
        { href: "/fraction-calculator", label: "Fraction & Mixed Number Calculator" },
        { href: "/auto-loan-calculator", label: "US Auto Loan & Car Payment Calculator" },
        { href: "/compound-interest-calculator", label: "Compound Interest Calculator" },
        { href: "/mortgage-calculator", label: "US Mortgage (PITI) Calculator" },
        { href: "/loan-calculator", label: "Loan & Amortization Calculator" },
        { href: "/salary-calculator", label: "Salary & Hourly Paycheck Calculator" },
        { href: "/sales-tax-calculator", label: "US Sales Tax & Reverse Calculator" },
        { href: "/percentage-calculator", label: "Percentage Calculator (5-in-1)" },
        { href: "/", label: "Random Topic Generator" },
      ]}
      content={
        <>
          <SectionTitle>
            Traditional bank vs. High-Yield Savings APY growth table ($10k + $300/mo)
          </SectionTitle>
          <p>
            See how upgrading from the national average savings rate (
            <code>0.45%</code>) to a competitive US{" "}
            <strong>High-Yield Savings Account (HYSA)</strong> or CD boosts a{" "}
            <strong>$10,000</strong> starting deposit plus{" "}
            <strong>$300/month</strong> (<code>$46,000</code> total principal
            over 10 years, compounded monthly):
          </p>
          <div className="overflow-x-auto">
            <table
              className="w-full text-sm border-collapse"
              data-savings-apy-table
            >
              <thead>
                <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                  <th className="py-2 pr-3">Account Tier</th>
                  <th className="py-2 pr-3">Rate</th>
                  <th className="py-2 pr-3">3-Yr Balance</th>
                  <th className="py-2 pr-3">5-Yr Balance</th>
                  <th className="py-2 pr-3">10-Yr Balance</th>
                  <th className="py-2">10-Yr Interest</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06] tabular-nums">
                {SAVINGS_APY_REFERENCE_TABLE.map((row) => (
                  <tr key={row.accountType}>
                    <td className="py-2 pr-3 font-semibold text-[var(--text-primary)] whitespace-nowrap">
                      {row.accountType}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-[var(--neon-cyan)] whitespace-nowrap">
                      {row.rateLabel}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-[var(--text-secondary)] whitespace-nowrap">
                      {row.balance3Yr}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-[var(--text-secondary)] whitespace-nowrap">
                      {row.balance5Yr}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs font-bold text-[var(--text-primary)] whitespace-nowrap">
                      {row.balance10Yr}
                    </td>
                    <td className="py-2 font-mono text-xs font-semibold text-emerald-300 whitespace-nowrap">
                      +{row.interest10Yr}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>
            Compounding formulas &amp; practical US savings goal strategies
          </SectionTitle>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <strong>Exact Effective APY formula:</strong>{" "}
              <code>APY = (1 + r / n)^n − 1</code>, where <code>n = 365</code>{" "}
              for daily, <code>12</code> for monthly, <code>4</code> for
              quarterly, and <code>1</code> for annual compounding.
            </li>
            <li>
              <strong>Automate recurring monthly transfers:</strong> Setting an
              automatic payday transfer from checking to a dedicated HYSA turns
              consistency into compounding momentum—often contributing more to
              a 5-year goal than rate shopping alone.
            </li>
            <li>
              <strong>Match account type to your timeline:</strong> Emergency
              funds (1–3 years) and house down payments (3–5 years) prioritize
              FDIC-insured liquidity, whereas 15+ year goals often compare HYSA
              safety against diversified long-term investing.
            </li>
            <li>
              <strong>Important financial disclaimer:</strong> For informational
              estimates only — not financial advice. APY rates on variable
              savings accounts can change at any time, and interest income is
              typically taxable.
            </li>
          </ul>

          <SectionTitle>More free US finance &amp; goal planning calculators</SectionTitle>
          <p>
            Putting your savings toward a major purchase or comparing long-term
            investing? Estimate car payments and trade-in tax credits on our{" "}
            <Link
              prefetch={false}
              href="/auto-loan-calculator"
              className={linkClass}
            >
              US Auto Loan Calculator
            </Link>
            , compare 15-year vs. 30-year home PITI payments and PMI thresholds
            on the{" "}
            <Link
              prefetch={false}
              href="/mortgage-calculator"
              className={linkClass}
            >
              US Mortgage Calculator
            </Link>
            , project 30-year 401(k) and Rule of 72 investment returns on our{" "}
            <Link
              prefetch={false}
              href="/compound-interest-calculator"
              className={linkClass}
            >
              Compound Interest Calculator
            </Link>
            , compare extra monthly loan payoffs on the{" "}
            <Link prefetch={false} href="/loan-calculator" className={linkClass}>
              Loan &amp; Amortization Calculator
            </Link>
            , map monthly paycheck budgets across 7 pay periods with our{" "}
            <Link prefetch={false} href="/salary-calculator" className={linkClass}>
              Salary Calculator
            </Link>
            , calculate checkout and reverse US sales tax on the{" "}
            <Link prefetch={false} href="/sales-tax-calculator" className={linkClass}>
              Sales Tax Calculator
            </Link>
            , project your 401(k) nest egg and 4% rule monthly income on our{" "}
            <Link prefetch={false} href="/retirement-calculator" className={linkClass}>
              US Retirement Calculator
            </Link>
            , simplify everyday ratios and mixed numbers with our{" "}
            <Link prefetch={false} href="/fraction-calculator" className={linkClass}>
              Fraction Calculator
            </Link>
            , calculate how fast extra payments clear revolving debt on our{" "}
            <Link prefetch={false} href="/credit-card-payoff-calculator" className={linkClass}>
              Credit Card Payoff Calculator
            </Link>
            , organize your monthly income into Needs, Wants, and Savings on the{" "}
            <Link prefetch={false} href="/budget-calculator" className={linkClass}>
              50/30/20 Budget Calculator
            </Link>
            , project index fund growth across 3 return scenarios on our{" "}
            <Link prefetch={false} href="/investment-calculator" className={linkClass}>
              Investment Calculator
            </Link>
            , estimate net take-home pay after taxes and 401(k) deductions on the{" "}
            <Link prefetch={false} href="/paycheck-calculator" className={linkClass}>
              US Paycheck Calculator
            </Link>
            , lock in fixed certificate of deposit rates and 5-year ladders on our{" "}
            <Link prefetch={false} href="/cd-calculator" className={linkClass}>
              CD Calculator
            </Link>
            , check real dollar purchasing power against US CPI history on the{" "}
            <Link prefetch={false} href="/inflation-calculator" className={linkClass}>
              US Inflation Calculator
            </Link>
            , compare renting vs. buying a home with your down-payment savings on our{" "}
            <Link prefetch={false} href="/rent-vs-buy-calculator" className={linkClass}>
              Rent vs. Buy Calculator
            </Link>
            , project workplace retirement balances with employer match on our{" "}
            <Link prefetch={false} href="/401k-calculator" className={linkClass}>
              US 401(k) Calculator
            </Link>
            , compare tax-free Roth IRA compounding vs. a taxable account on the{" "}
            <Link prefetch={false} href="/roth-ira-calculator" className={linkClass}>
              US Roth IRA Calculator
            </Link>
            , track cash, investments, and debts together on our{" "}
            <Link prefetch={false} href="/net-worth-calculator" className={linkClass}>
              Personal Net Worth Calculator
            </Link>
            , size your 3-to-12-month essential cash cushion on our{" "}
            <Link prefetch={false} href="/emergency-fund-calculator" className={linkClass}>
              Emergency Fund Calculator
            </Link>
            , compare total and annualized investment returns on the{" "}
            <Link prefetch={false} href="/roi-calculator" className={linkClass}>
              ROI Calculator
            </Link>
            , solve multi-year compound annual growth rates and forecasts on our{" "}
            <Link prefetch={false} href="/cagr-calculator" className={linkClass}>
              CAGR Calculator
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
      <SavingsCalculatorApp />
    </GeneratorPageShell>
  );
}
