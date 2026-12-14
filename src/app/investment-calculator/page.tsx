import type { Metadata } from "next";
import Link from "next/link";
import GeneratorPageShell, {
  SectionTitle,
  linkClass,
} from "@/components/generators/GeneratorPageShell";
import InvestmentCalculatorApp from "@/components/generators/InvestmentCalculatorApp";
import { INVESTMENT_SCENARIO_REFERENCE_TABLE } from "@/lib/generators/investmentCalculator";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/investment-calculator";
const UPDATED = "2026-12-14";
const TITLE = "Investment Calculator — Index Fund Return & 3 Scenarios";
const DESCRIPTION =
  "Free US investment & index fund return calculator: compare Conservative, Base & Optimistic scenarios, SVG stacked growth chart, ROI % & CSV export.";

const SOCIAL = generatorSocial({
  card: "random-number-generator",
  title: TITLE,
  description: DESCRIPTION,
  alt: "Investment and Index Fund Return Calculator — Free browser-side compound return calculator with 3-scenario Conservative/Base/Optimistic comparison cards, SVG stacked bar chart, ROI %, and CSV export",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "investment calculator",
    "index fund calculator",
    "sp500 return calculator",
    "investment return calculator",
    "compound return calculator",
    "dollar cost averaging calculator",
    "roi investment calculator",
    "stock market return calculator",
    "3 scenario investment calculator",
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
    question: "What expected annual return should I use for an S&P 500 index fund?",
    answer:
      "Historically, the S&P 500 has averaged roughly 9%–10% nominal annual returns over multi-decade periods (including reinvested dividends), or about 7%–8% after adjusting for long-term inflation. Our calculator defaults to 8% and automatically displays Conservative (-2%, 6%) and Optimistic (+2%, 10%) scenarios side by side so you can stress-test market uncertainty.",
  },
  {
    question: "How does the 3-Scenario Comparison (-2% / Base / +2%) work?",
    answer:
      "Holding your Starting Amount, Additional Contribution, contribution schedule, compounding frequency, and time horizon constant, the calculator simultaneously projects your portfolio at Base - 2% (Conservative, floored at 0%), your chosen Base return, and Base + 2% (Optimistic). Comparing all three shows how even a 2-percentage-point difference compounds dramatically over 20–30 years.",
  },
  {
    question: "Does investing monthly vs. biweekly or quarterly change my total return?",
    answer:
      "Yes. Contributing the same annual dollar amount more frequently (such as biweekly on payday or monthly) puts cash to work earlier in the year compared with a single year-end lump sum. You can toggle Monthly (12/yr), Biweekly (26/yr), Quarterly (4/yr), or Annually (1/yr) and independently choose Monthly, Quarterly, or Annual compounding.",
  },
  {
    question: "How is Total ROI % calculated on regular contributions?",
    answer:
      "Total ROI % equals (Total Return Earned ÷ Total Contributions) × 100, where Total Contributions is your Starting Amount plus every Additional Contribution made across the entire investment horizon. For example, contributing $130,000 total and ending with $343,727 yields $213,727 in investment gains and a 164.4% total ROI.",
  },
  {
    question: "Does this investment calculator account for taxes, inflation, or fund fees?",
    answer:
      "No. For informational estimates only — not financial, investment, or tax advice. Results show nominal pre-tax growth assuming a constant annual return. To model inflation-adjusted purchasing power and 4% Rule retirement withdrawals, try our Retirement Calculator.",
  },
  {
    question: "Are my investment numbers kept private?",
    answer:
      "Yes. Every compounding projection, 3-scenario comparison, SVG stacked bar chart, yearly schedule, Copy Summary, and CSV export runs 100% locally in your browser with zero sign-up and zero server uploads.",
  },
];

export default function InvestmentCalculatorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="Investment Calculator"
      heading={["Investment & Index Fund Return", "Calculator"]}
      intro="Project your long-term index fund and dollar-cost-averaging (DCA) portfolio with flexible contribution and compounding schedules. Compare Conservative (-2%), Base, and Optimistic (+2%) return scenarios side by side, inspect a pure SVG growth chart, and export your full yearly schedule to CSV."
      description={DESCRIPTION}
      updated={UPDATED}
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          Enter your <strong>Starting Amount</strong>,{" "}
          <strong>Additional Contribution</strong> (Monthly, Biweekly,
          Quarterly, or Annually), <strong>Expected Return Rate %</strong>{" "}
          (default 8%), <strong>Investment Length (1–40 years)</strong>, and{" "}
          <strong>Compound Frequency</strong> (Monthly, Quarterly, or
          Annually)—or tap one of 3 presets (<strong>S&amp;P 500 20-Yr DCA</strong>,{" "}
          <strong>$10k Lump Sum 10-Yr</strong>, or{" "}
          <strong>High-Growth 30-Yr</strong>)—to view your{" "}
          <strong>Ending Balance</strong>, <strong>Total Contributions</strong>,{" "}
          <strong>Total Return Earned</strong>, <strong>ROI %</strong>,{" "}
          <strong>3-Scenario (-2% / Base / +2%) comparison cards</strong>,{" "}
          <strong>SVG stacked bar chart</strong>, and{" "}
          <strong>CSV export</strong>.{" "}
          <strong>
            For informational estimates only — not financial, investment, or tax
            advice.
          </strong>
        </>
      }
      related={[
        { href: "/dividend-calculator", label: "DRIP Dividend Reinvestment Calculator" },
        { href: "/personal-loan-calculator", label: "US Personal Loan Calculator" },
        { href: "/car-lease-calculator", label: "US Car Lease Payment Calculator" },
        { href: "/emergency-fund-calculator", label: "Emergency Fund Goal Calculator" },
        { href: "/roi-calculator", label: "ROI & Annualized Return Calculator" },
        { href: "/cagr-calculator", label: "CAGR Compound Growth Calculator" },
        { href: "/profit-margin-calculator", label: "Profit Margin & Target Price Calculator" },
        { href: "/markup-calculator", label: "Markup Calculator & Margin Chart" },
        { href: "/break-even-calculator", label: "Break-Even Point Calculator" },
        { href: "/401k-calculator", label: "US 401(k) & Employer Match Calculator" },
        { href: "/roth-ira-calculator", label: "US Roth IRA Tax-Free Calculator" },
        { href: "/net-worth-calculator", label: "Personal Net Worth Calculator" },
        { href: "/rent-vs-buy-calculator", label: "US Rent vs. Buy Calculator" },
        { href: "/cd-calculator", label: "US CD (Certificate of Deposit) Calculator" },
        { href: "/inflation-calculator", label: "US Inflation & Purchasing Power Calculator" },
        { href: "/paycheck-calculator", label: "US Paycheck & Take-Home Pay Estimator" },
        { href: "/compound-interest-calculator", label: "Compound Interest Calculator" },
        { href: "/retirement-calculator", label: "US 401(k) & Retirement Calculator" },
        { href: "/savings-calculator", label: "High-Yield Savings Calculator" },
        { href: "/budget-calculator", label: "50/30/20 Monthly Budget Calculator" },
        { href: "/salary-calculator", label: "Salary & Hourly Paycheck Calculator" },
        { href: "/credit-card-payoff-calculator", label: "Credit Card Payoff Calculator" },
        { href: "/mortgage-calculator", label: "US Mortgage (PITI) Calculator" },
        { href: "/", label: "Random Topic Generator" },
      ]}
      content={
        <>
          <SectionTitle>
            3-Scenario Index Fund Growth: $10,000 start + $500/month (6% vs. 8% vs. 10%)
          </SectionTitle>
          <p>
            See how starting with <strong>$10,000</strong> and contributing{" "}
            <strong>$500/month</strong> (monthly compounding) grows over 5 to 30
            years across <strong>Conservative (6%)</strong>,{" "}
            <strong>Base (8%)</strong>, and <strong>Optimistic (10%)</strong>{" "}
            annual return assumptions:
          </p>
          <div className="overflow-x-auto">
            <table
              className="w-full text-sm border-collapse"
              data-investment-reference-table
            >
              <thead>
                <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                  <th className="py-2 pr-3">Horizon</th>
                  <th className="py-2 pr-3">Total Contributed</th>
                  <th className="py-2 pr-3">Conservative (6%)</th>
                  <th className="py-2 pr-3">Base (8%)</th>
                  <th className="py-2 pr-3">Optimistic (10%)</th>
                  <th className="py-2">Base ROI</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06] tabular-nums">
                {INVESTMENT_SCENARIO_REFERENCE_TABLE.map((row) => (
                  <tr key={row.horizonLabel}>
                    <td className="py-2 pr-3 font-semibold text-[var(--text-primary)] whitespace-nowrap">
                      {row.horizonLabel}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-[var(--text-secondary)] whitespace-nowrap">
                      {row.totalContributed}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-amber-200 whitespace-nowrap">
                      {row.conservative6}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs font-bold text-[var(--neon-cyan)] whitespace-nowrap">
                      {row.base8}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs font-semibold text-emerald-300 whitespace-nowrap">
                      {row.optimistic10}
                    </td>
                    <td className="py-2 font-mono text-xs text-emerald-200 whitespace-nowrap">
                      {row.baseRoi}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>
            Compound investment formulas &amp; scenario stress-testing
          </SectionTitle>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <strong>Starting principal growth:</strong>{" "}
              <code>FV_principal = P × (1 + r ÷ m)^(m × t)</code>, where{" "}
              <code>r</code> is expected annual return, <code>m</code> is
              compounding periods per year (12, 4, or 1), and <code>t</code> is
              years invested.
            </li>
            <li>
              <strong>Periodic DCA contributions:</strong> Each recurring
              contribution compounds at the exact equivalent per-period rate{" "}
              <code>i_c = (1 + r ÷ m)^(m ÷ c) − 1</code> across{" "}
              <code>c × t</code> deposits, seamlessly matching Monthly,
              Biweekly, Quarterly, and Annual schedules.
            </li>
            <li>
              <strong>Total Return &amp; ROI %:</strong>{" "}
              <code>Total Return = Ending Balance − Total Contributions</code>{" "}
              and <code>ROI % = (Total Return ÷ Total Contributions) × 100</code>.
              At <code>0%</code> return, Ending Balance equals exact cumulative
              contributions with <code>0%</code> ROI.
            </li>
            <li>
              <strong>Important disclaimer:</strong> For informational estimates
              only — not financial, investment, or tax advice. Real market
              returns fluctuate significantly and past S&amp;P 500 performance
              does not guarantee future results.
            </li>
          </ul>

          <SectionTitle>More free US investing, tax &amp; personal finance calculators</SectionTitle>
          <p>
            Coordinating your investing plan with paychecks, taxes, and budget
            goals? Estimate your after-tax take-home pay per paycheck on our{" "}
            <Link prefetch={false} href="/paycheck-calculator" className={linkClass}>
              US Paycheck &amp; Take-Home Pay Estimator
            </Link>
            , convert hourly and annual gross wages across 7 pay periods on the{" "}
            <Link prefetch={false} href="/salary-calculator" className={linkClass}>
              Salary Calculator
            </Link>
            , project inflation-adjusted 401(k) nest eggs and 4% Rule monthly
            income on our{" "}
            <Link prefetch={false} href="/retirement-calculator" className={linkClass}>
              US Retirement Calculator
            </Link>
            , compare high-yield savings APY goals on the{" "}
            <Link prefetch={false} href="/savings-calculator" className={linkClass}>
              High-Yield Savings Calculator
            </Link>
            , test daily compounding and the Rule of 72 on our{" "}
            <Link
              prefetch={false}
              href="/compound-interest-calculator"
              className={linkClass}
            >
              Compound Interest Calculator
            </Link>
            , split your take-home income with the{" "}
            <Link prefetch={false} href="/budget-calculator" className={linkClass}>
              50/30/20 Budget Calculator
            </Link>
            , compare stock-market investing against homeownership on our{" "}
            <Link prefetch={false} href="/rent-vs-buy-calculator" className={linkClass}>
              Rent vs. Buy Calculator
            </Link>
            , compare guaranteed fixed-rate deposits on the{" "}
            <Link prefetch={false} href="/cd-calculator" className={linkClass}>
              CD Calculator
            </Link>
            , adjust historical or future returns for CPI purchasing power on our{" "}
            <Link prefetch={false} href="/inflation-calculator" className={linkClass}>
              US Inflation Calculator
            </Link>
            , model workplace employer matching and IRS caps on our{" "}
            <Link prefetch={false} href="/401k-calculator" className={linkClass}>
              US 401(k) Calculator
            </Link>
            , compare tax-free Roth IRA growth against a taxable account on the{" "}
            <Link prefetch={false} href="/roth-ira-calculator" className={linkClass}>
              US Roth IRA Calculator
            </Link>
            , total your full household assets and debts with our{" "}
            <Link prefetch={false} href="/net-worth-calculator" className={linkClass}>
              Personal Net Worth Calculator
            </Link>
            , calculate product gross margins and suggested prices on our{" "}
            <Link prefetch={false} href="/profit-margin-calculator" className={linkClass}>
              Profit Margin Calculator
            </Link>
            , convert wholesale cost + markup % into retail prices on the{" "}
            <Link prefetch={false} href="/markup-calculator" className={linkClass}>
              Markup Calculator
            </Link>
            , find break-even units and target profit sales volume on our{" "}
            <Link prefetch={false} href="/break-even-calculator" className={linkClass}>
              Break-Even Calculator
            </Link>
            , build your 3-to-12-month cash safety net on our{" "}
            <Link prefetch={false} href="/emergency-fund-calculator" className={linkClass}>
              Emergency Fund Calculator
            </Link>
            , measure total and annualized deal returns on the{" "}
            <Link prefetch={false} href="/roi-calculator" className={linkClass}>
              ROI Calculator
            </Link>
            , calculate compound annual growth rates and year-by-year forecasts on our{" "}
            <Link prefetch={false} href="/cagr-calculator" className={linkClass}>
              CAGR Calculator
            </Link>
            , project DRIP dividend reinvestment income and Yield on Cost on our{" "}
            <Link prefetch={false} href="/dividend-calculator" className={linkClass}>
              DRIP Dividend Calculator
            </Link>
            , estimate personal loan payments, origination fees, and CSV schedules on the{" "}
            <Link prefetch={false} href="/personal-loan-calculator" className={linkClass}>
              US Personal Loan Calculator
            </Link>
            , compare monthly car lease depreciation and money factors on our{" "}
            <Link prefetch={false} href="/car-lease-calculator" className={linkClass}>
              US Car Lease Calculator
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
      <InvestmentCalculatorApp />
    </GeneratorPageShell>
  );
}
