/* eslint-disable @next/next/no-html-link-for-pages -- cross-tool links use native <a href> for full-document Mediavine navigation (PR #410) */
import type { Metadata } from "next";
import GeneratorPageShell, {
  SectionTitle,
  linkClass,
} from "@/components/generators/GeneratorPageShell";
import CapitalGainsTaxCalculatorApp from "@/components/generators/CapitalGainsTaxCalculatorApp";
import { FEDERAL_2026_LTCG_REFERENCE_TABLE } from "@/lib/generators/capitalGainsTaxCalculator";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/capital-gains-tax-calculator";
const UPDATED = "2026-12-15";
const TITLE = "Capital Gains Tax Calculator — 2026 US Short & Long Term";
const DESCRIPTION =
  "Free 2026 US federal capital gains tax calculator: compare short-term vs long-term tax brackets, effective rate, NIIT & net take-home profit by filing status.";

const SOCIAL = generatorSocial({
  card: "random-number-generator",
  title: TITLE,
  description: DESCRIPTION,
  alt: "2026 US Federal Capital Gains Tax Calculator — Estimate short-term (<1 yr) vs. long-term (>=1 yr) federal tax across Single, Married Filing Jointly, and Head of Household brackets, effective tax rate, optional 3.8% NIIT, net take-home profit, and 3 presets",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "capital gains tax calculator",
    "2026 capital gains tax calculator",
    "long term capital gains tax calculator",
    "short term capital gains tax calculator",
    "us federal capital gains brackets 2026",
    "stock sale tax calculator",
    "crypto capital gains calculator",
    "net investment income tax 3.8 calculator",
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
    question: "How are 2026 US federal long-term vs. short-term capital gains taxed?",
    answer:
      "Assets held for one year or less generate short-term capital gains, which are stacked on top of your ordinary taxable income and taxed at 2026 ordinary federal rates (10%, 12%, 22%, 24%, 32%, 35%, or 37%). Assets held for more than one year qualify for preferential 2026 long-term capital gains rates of 0%, 15%, or 20%.",
  },
  {
    question: "Why does my other taxable annual income affect my capital gains tax rate?",
    answer:
      "Capital gains sit on top of your ordinary taxable income when determining which federal bracket applies. For example, a Single filer with $40,000 of ordinary taxable income in 2026 pays 0% long-term capital gains tax on the first $9,450 of long-term gain (up to $49,450) and 15% only on the portion above $49,450.",
  },
  {
    question: "What is the 3.8% Net Investment Income Tax (NIIT)?",
    answer:
      "Under IRC Section 1411, high-income taxpayers may owe an additional 3.8% Net Investment Income Tax on the lesser of their net investment income or the amount by which Modified Adjusted Gross Income (MAGI) exceeds $200,000 (Single / Head of Household) or $250,000 (Married Filing Jointly). Unlike regular brackets, NIIT thresholds are not indexed for inflation.",
  },
  {
    question: "What if I sold an investment at a capital loss?",
    answer:
      "When your sell price is lower than your buy price (cost basis), your federal capital gains tax on that sale is $0. Under IRS rules, realized capital losses first offset realized capital gains dollar-for-dollar, and up to $3,000 per year ($1,500 Married Filing Separately) of excess net loss can deduct against ordinary income, with unused losses carried forward.",
  },
  {
    question: "Does this calculator include state capital gains taxes or collectibles rates?",
    answer:
      "No. This tool estimates 2026 US federal capital gains tax on standard stocks, ETFs, mutual funds, crypto, and investment property gains. State taxes (which range from 0% in states like TX/FL/WA-exempt thresholds to 13.3% in CA), 28% collectibles rates, Section 1250 real estate depreciation recapture, and primary-home $250k/$500k exclusions are not included.",
  },
  {
    question: "Are my trade amounts and income uploaded anywhere?",
    answer:
      "Never. Every 2026 federal tax bracket calculation, short-term vs. long-term comparison, NIIT check, and Copy Summary runs 100% locally in your browser with zero sign-up and zero data uploaded. For informational estimates only — not tax, legal, or financial advice.",
  },
];

export default function CapitalGainsTaxCalculatorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="Capital Gains Tax Calculator"
      heading={["2026 US Capital Gains Tax", "Calculator"]}
      intro="Estimate your 2026 US federal short-term (< 1 year) vs. long-term (≥ 1 year) capital gains tax across Single, Married Filing Jointly, and Head of Household brackets. Instantly see stacked progressive bracket slices, effective tax rate, optional 3.8% NIIT surtax, net take-home profit, and 3 presets."
      description={DESCRIPTION}
      updated={UPDATED}
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          Enter your <strong>Buy Price (Cost Basis)</strong>,{" "}
          <strong>Sell Price</strong>,{" "}
          <strong>Holding Period (Short-Term &lt; 1 yr vs. Long-Term ≥ 1 yr)</strong>
          , <strong>Filing Status (Single / MFJ / HOH)</strong>, and{" "}
          <strong>Other Taxable Annual Income</strong>—or pick one of 3 US
          presets—to calculate <strong>2026 Federal Tax</strong>,{" "}
          <strong>Effective Tax Rate %</strong>,{" "}
          <strong>Net Take-Home Profit</strong>, side-by-side{" "}
          <strong>Short-Term vs. Long-Term savings</strong>, and{" "}
          <strong>Copy Summary</strong>.{" "}
          <strong>
            For informational estimates only — not tax, legal, or financial
            advice.
          </strong>
        </>
      }
      related={[
        { href: "/self-employment-tax-calculator", label: "2026 US 1099 Self-Employment Tax Calculator" },
        { href: "/freelance-rate-calculator", label: "Freelance Hourly & Project Rate Calculator" },
        { href: "/hourly-to-salary-calculator", label: "Hourly to Salary Calculator" },
        { href: "/fire-calculator", label: "US FIRE Early Retirement Calculator" },
        { href: "/debt-snowball-calculator", label: "Debt Snowball vs. Avalanche Calculator" },
        { href: "/roth-ira-calculator", label: "US Roth IRA Tax-Free Calculator" },
        { href: "/401k-calculator", label: "US 401(k) & Employer Match Calculator" },
        { href: "/net-worth-calculator", label: "Personal Net Worth Calculator" },
        { href: "/retirement-calculator", label: "US Retirement & 4% Rule Calculator" },
        { href: "/credit-card-payoff-calculator", label: "Credit Card Payoff Calculator" },
        { href: "/", label: "Random Topic Generator" },
      ]}
      content={
        <>
          <SectionTitle>
            2026 US Federal Long-Term Capital Gains Tax Brackets (IRS Reference)
          </SectionTitle>
          <p>
            Long-term capital gains (assets held for <strong>more than 1 year</strong>)
            qualify for significantly lower 2026 federal tax rates than
            short-term ordinary income rates. Brackets apply to{" "}
            <strong>total taxable income</strong> (after standard or itemized
            deductions):
          </p>
          <div className="overflow-x-auto">
            <table
              className="w-full text-sm border-collapse"
              data-capgains-reference-table
            >
              <thead>
                <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                  <th className="py-2 pr-3">2026 Federal Rate</th>
                  <th className="py-2 pr-3">Single</th>
                  <th className="py-2 pr-3">Married Filing Jointly</th>
                  <th className="py-2">Head of Household</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06] tabular-nums">
                {FEDERAL_2026_LTCG_REFERENCE_TABLE.map((row) => (
                  <tr key={row.rateLabel}>
                    <td className="py-2 pr-3 font-semibold text-[var(--neon-cyan)] whitespace-nowrap">
                      {row.rateLabel}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-[var(--text-primary)] whitespace-nowrap">
                      {row.singleRange}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-emerald-300 whitespace-nowrap">
                      {row.mfjRange}
                    </td>
                    <td className="py-2 font-mono text-xs text-[var(--text-secondary)] whitespace-nowrap">
                      {row.hohRange}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>
            Key US capital gains tax planning rules to keep in mind
          </SectionTitle>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <strong>The 366-day rule:</strong> Holding a winning stock, ETF,
              or crypto position for at least one year plus one day can cut your
              marginal federal rate from <code>22%–37%</code> down to{" "}
              <code>0%–20%</code>.
            </li>
            <li>
              <strong>Tax-gain harvesting in the 0% bracket:</strong> In lower
              taxable-income years (such as early retirement / FIRE or a
              sabbatical), Single filers up to <code>$49,450</code> and Married
              Joint filers up to <code>$98,900</code> can realize long-term
              gains at <code>0%</code> federal tax.
            </li>
            <li>
              <strong>Tax-loss harvesting &amp; wash-sale watchout:</strong>{" "}
              Realized losses offset realized gains first and up to{" "}
              <code>$3,000/yr</code> of ordinary income, provided you avoid
              repurchasing a substantially identical security within 30 days
              before or after the sale.
            </li>
            <li>
              <strong>Estimation disclaimer:</strong> For informational
              estimates only — not tax, legal, or financial advice. Consult a
              CPA or qualified tax advisor for state taxes, AMT, wash sales,
              primary-residence exclusions, or business sales.
            </li>
          </ul>

          <SectionTitle>More free US investing, retirement &amp; debt calculators</SectionTitle>
          <p>
            Optimizing your after-tax investment plan? See how tax-free
            compounding beats a taxable brokerage on our{" "}
            <a href="/roth-ira-calculator" className={linkClass}>
              US Roth IRA Calculator
            </a>
            , model pre-tax workplace contributions and employer matching on the{" "}
            <a href="/401k-calculator" className={linkClass}>
              US 401(k) Calculator
            </a>
            , plan Lean, Regular, and Fat early retirement milestones on our{" "}
            <a href="/fire-calculator" className={linkClass}>
              US FIRE Calculator
            </a>
            , project inflation-adjusted 4% Rule retirement income on the{" "}
            <a href="/retirement-calculator" className={linkClass}>
              US Retirement Calculator
            </a>
            , map all household assets and liabilities on our{" "}
            <a href="/net-worth-calculator" className={linkClass}>
              Personal Net Worth Calculator
            </a>
            , compare Snowball vs. Avalanche multi-debt payoff on the{" "}
            <a href="/debt-snowball-calculator" className={linkClass}>
              Debt Snowball Calculator
            </a>
            , calculate single-card payoff months on our{" "}
            <a href="/credit-card-payoff-calculator" className={linkClass}>
              Credit Card Payoff Calculator
            </a>
            , estimate 2026 US 1099 Schedule SE and quarterly taxes on the{" "}
            <a href="/self-employment-tax-calculator" className={linkClass}>
              Self-Employment Tax Calculator
            </a>
            , reverse-calculate minimum freelance hourly and project rates on our{" "}
            <a href="/freelance-rate-calculator" className={linkClass}>
              Freelance Rate Calculator
            </a>
            , convert hourly wages plus 1.5× overtime into annual pay on the{" "}
            <a href="/hourly-to-salary-calculator" className={linkClass}>
              Hourly to Salary Calculator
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
      <CapitalGainsTaxCalculatorApp />
    </GeneratorPageShell>
  );
}
