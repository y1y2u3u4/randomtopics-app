/* eslint-disable @next/next/no-html-link-for-pages -- cross-tool links use native <a href> for full-document Mediavine navigation (PR #410) */
import type { Metadata } from "next";
import GeneratorPageShell, {
  SectionTitle,
  linkClass,
} from "@/components/generators/GeneratorPageShell";
import DividendCalculatorApp from "@/components/generators/DividendCalculatorApp";
import { DIVIDEND_REFERENCE_TABLE } from "@/lib/generators/dividendCalculator";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/dividend-calculator";
const UPDATED = "2026-12-15";
const TITLE = "Dividend Calculator — DRIP Reinvestment & Passive Income";
const DESCRIPTION =
  "Free DRIP dividend calculator: project portfolio value, annual passive dividend income, yield on cost & year-by-year compounding table with 3 presets.";

const SOCIAL = generatorSocial({
  card: "random-number-generator",
  title: TITLE,
  description: DESCRIPTION,
  alt: "DRIP Dividend Reinvestment Calculator — Project ending portfolio value, annual passive dividend income, Yield on Cost, DRIP ON vs OFF advantage, SVG growth chart, and year-by-year compounding table with 3 presets",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "dividend calculator",
    "drip calculator",
    "dividend reinvestment calculator",
    "passive dividend income calculator",
    "dividend growth calculator",
    "yield on cost calculator",
    "monthly dividend calculator",
    "schd dividend calculator",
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
    question: "How does a DRIP (Dividend Reinvestment Plan) accelerate passive income?",
    answer:
      "When DRIP is turned ON, every quarterly or monthly cash dividend automatically buys additional fractional shares of the stock or ETF. Those new shares generate their own dividends on the very next payout date, creating a self-reinforcing flywheel where both your share count and dividend per share compound simultaneously.",
  },
  {
    question: "What is Yield on Cost (YoC) and why do dividend investors track it?",
    answer:
      "Yield on Cost equals your current annual dividend income divided by your total out-of-pocket contributions. For example, if you invest $145,000 over 20 years into a 3.5% dividend growth ETF that raises payouts by 7% annually with DRIP enabled, your Year 20 annual dividend income can surpass 15%–20% of your original cost basis.",
  },
  {
    question: "Is High-Yield (6%) better than Dividend Growth (2%–3.5%)?",
    answer:
      "High-yield REITs and income ETFs deliver larger cash flow right away (ideal if you need income within 1–5 years), while lower-yield dividend growth stocks with 7%–10% annual dividend increases and faster share-price appreciation typically overtake high-yield portfolios in both total value and annual passive income over 15–25 years.",
  },
  {
    question: "Should I enter my starting position as a Dollar Amount or Share Count?",
    answer:
      "Use By Dollar Amount ($) when planning a new lump-sum investment or ETF allocation (such as $25,000 at $50/share), or toggle to By Share Count if you already hold a specific number of shares (such as 500 shares) in your brokerage account.",
  },
  {
    question: "Are reinvested DRIP dividends taxed in the United States?",
    answer:
      "In a taxable brokerage account, US investors generally owe federal (and applicable state) taxes on dividends in the year they are paid—even when automatically reinvested via DRIP—though qualified dividends receive preferential 0%, 15%, or 20% federal rates. Inside a Roth IRA, reinvested dividends compound tax-free.",
  },
  {
    question: "Is my dividend portfolio information kept private?",
    answer:
      "Yes. Every DRIP compounding simulation, DRIP ON vs. OFF comparison, SVG chart, CSV export, and Copy Summary runs 100% locally in your browser with zero sign-up and zero data sent to any server. For informational estimates only — not financial, investment, or tax advice.",
  },
];

export default function DividendCalculatorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="Dividend Calculator"
      heading={["DRIP Dividend Reinvestment", "Calculator"]}
      intro="Project your long-term passive dividend income and ending portfolio value with full DRIP compounding. Enter starting dollars or shares, dividend yield %, annual dividend growth %, share price appreciation %, monthly contributions, and toggle DRIP ON/OFF to inspect the exact year-by-year compounding table."
      description={DESCRIPTION}
      updated={UPDATED}
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          Enter your <strong>Initial Investment ($) or Share Count</strong>,{" "}
          <strong>Share Price</strong>, <strong>Dividend Yield (%)</strong>,{" "}
          <strong>Annual Dividend Growth (%)</strong>,{" "}
          <strong>Share Price Growth (%)</strong>,{" "}
          <strong>Monthly Contribution</strong>,{" "}
          <strong>Investment Horizon (1–50 yrs)</strong>, and{" "}
          <strong>DRIP Toggle</strong>—or load one of 3 presets (
          <strong>Blue-Chip 3.5%</strong>, <strong>High-Yield 6%</strong>,{" "}
          <strong>Dividend Growth</strong>)—to calculate{" "}
          <strong>Ending Portfolio Value</strong>,{" "}
          <strong>Annual &amp; Monthly Passive Dividend Income</strong>,{" "}
          <strong>Yield on Cost %</strong>, a{" "}
          <strong>Year-by-Year Compounding Table</strong>, CSV export, and{" "}
          <strong>Copy Summary</strong>.{" "}
          <strong>
            For informational estimates only — not financial, investment, or tax
            advice.
          </strong>
        </>
      }
      related={[
        { href: "/investment-calculator", label: "Investment & Index Fund Return Calculator" },
        { href: "/compound-interest-calculator", label: "Compound Interest Calculator" },
        { href: "/personal-loan-calculator", label: "US Personal Loan Calculator" },
        { href: "/car-lease-calculator", label: "US Car Lease Payment Calculator" },
        { href: "/auto-loan-calculator", label: "US Auto Loan & Car Payment Calculator" },
        { href: "/apr-calculator", label: "True APR & Loan Fee Calculator" },
        { href: "/debt-snowball-calculator", label: "Debt Snowball vs. Avalanche Calculator" },
        { href: "/", label: "Random Topic Generator" },
      ]}
      content={
        <>
          <SectionTitle>
            DRIP ON vs. DRIP OFF Compounding ($25,000 Start + $500/mo, 3.5% Yield, 7% Div Growth, 5% Price Growth)
          </SectionTitle>
          <p>
            Reinvesting quarterly dividends turns a steady <code>3.5%</code>{" "}
            starting yield into a rapidly growing share count and passive income
            stream over 10 to 30 years:
          </p>
          <div className="overflow-x-auto">
            <table
              className="w-full text-sm border-collapse"
              data-dividend-reference-table
            >
              <thead>
                <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                  <th className="py-2 pr-3">Horizon</th>
                  <th className="py-2 pr-3">Total Contributed</th>
                  <th className="py-2 pr-3">Stock Value (DRIP OFF)</th>
                  <th className="py-2 pr-3">Portfolio (DRIP ON)</th>
                  <th className="py-2 pr-3">DRIP Annual Div</th>
                  <th className="py-2">Yield on Cost</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06] tabular-nums">
                {DIVIDEND_REFERENCE_TABLE.map((row) => (
                  <tr key={row.horizonLabel}>
                    <td className="py-2 pr-3 font-semibold text-[var(--text-primary)] whitespace-nowrap">
                      {row.horizonLabel}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-[var(--text-secondary)] whitespace-nowrap">
                      {row.totalContributed}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-amber-200 whitespace-nowrap">
                      {row.dripOffPortfolio}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs font-bold text-[var(--neon-cyan)] whitespace-nowrap">
                      {row.dripOnPortfolio}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs font-semibold text-emerald-300 whitespace-nowrap">
                      {row.dripOnAnnualIncome}
                    </td>
                    <td className="py-2 font-mono text-xs text-emerald-200 whitespace-nowrap">
                      {row.yieldOnCost}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>
            How the DRIP dividend compounding model works
          </SectionTitle>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <strong>Three compounding engines at once:</strong> Each month,
              your share price grows at{" "}
              <code>(1 + Price Growth)^(1/12) − 1</code>, your monthly
              contribution purchases new shares at that month&apos;s price, and
              each year&apos;s Dividend Per Share rises by{" "}
              <code>(1 + Dividend Growth)^(Year − 1)</code>.
            </li>
            <li>
              <strong>DRIP share accumulation:</strong> On every scheduled
              payout date (Quarterly, Monthly, Semi-Annual, or Annual),{" "}
              <code>Period Dividend = Shares × (Annual DPS ÷ Payouts/Yr)</code>.
              When DRIP is ON, those dollars immediately buy{" "}
              <code>Period Dividend ÷ Current Share Price</code> additional
              shares.
            </li>
            <li>
              <strong>Watch for yield traps:</strong> Unusually high yields
              above 8%–10% often signal elevated payout ratios or shrinking
              share prices. Test flat or negative price growth alongside high
              yields to stress-test your total return.
            </li>
            <li>
              <strong>Important disclaimer:</strong> For informational estimates
              only — not financial, investment, or tax advice. Past dividend
              histories do not guarantee future payouts.
            </li>
          </ul>

          <SectionTitle>
            More free US investing, compounding &amp; borrowing calculators
          </SectionTitle>
          <p>
            Building a complete US personal finance plan? Compare 3-scenario
            index fund DCA portfolios on our{" "}
            <a href="/investment-calculator" className={linkClass}>
              Investment Calculator
            </a>
            , test daily and monthly compounding with the Rule of 72 on the{" "}
            <a href="/compound-interest-calculator" className={linkClass}>
              Compound Interest Calculator
            </a>
            , compare fixed personal loan payments and origination fees on our{" "}
            <a href="/personal-loan-calculator" className={linkClass}>
              US Personal Loan Calculator
            </a>
            , calculate depreciation and money-factor car lease payments on the{" "}
            <a href="/car-lease-calculator" className={linkClass}>
              US Car Lease Calculator
            </a>
            , weigh financing a vehicle on our{" "}
            <a href="/auto-loan-calculator" className={linkClass}>
              US Auto Loan Calculator
            </a>
            , verify true Reg Z borrowing rates with upfront fees on the{" "}
            <a href="/apr-calculator" className={linkClass}>
              True APR Calculator
            </a>
            , accelerate multi-account debt payoff on our{" "}
            <a href="/debt-snowball-calculator" className={linkClass}>
              Debt Snowball Calculator
            </a>
            , or explore all free browser tools on{" "}
            <a href="/" className={linkClass}>
              Random Topics
            </a>
            .
          </p>
        </>
      }
    >
      <DividendCalculatorApp />
    </GeneratorPageShell>
  );
}
