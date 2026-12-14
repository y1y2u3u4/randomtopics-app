/* eslint-disable @next/next/no-html-link-for-pages -- cross-tool links use native <a href> for full-document Mediavine navigation (PR #410) */
import type { Metadata } from "next";
import GeneratorPageShell, {
  SectionTitle,
  linkClass,
} from "@/components/generators/GeneratorPageShell";
import RothIraCalculatorApp from "@/components/generators/RothIraCalculatorApp";
import {
  IRS_ROTH_IRA_LIMITS,
  ROTH_IRA_REFERENCE_TABLE,
} from "@/lib/generators/rothIraCalculator";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/roth-ira-calculator";
const UPDATED = "2026-12-15";
const TITLE = "Roth IRA Calculator — Tax-Free Growth vs Taxable Account";
const DESCRIPTION =
  "Free US Roth IRA calculator: compare tax-free Roth IRA retirement balance vs a regular taxable account, marginal tax savings, SVG chart & presets.";

const SOCIAL = generatorSocial({
  card: "random-number-generator",
  title: TITLE,
  description: DESCRIPTION,
  alt: "US Roth IRA Tax-Free Growth Calculator — Compare your tax-free Roth IRA balance at retirement against an identical regular taxable brokerage account, inspect your marginal tax savings advantage, SVG dual-curve chart, and 3 US saver presets",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "roth ira calculator",
    "roth ira growth calculator",
    "roth ira vs taxable account calculator",
    "tax free retirement calculator",
    "roth ira contribution limit 2026",
    "roth ira compound interest calculator",
    "how much will my roth ira be worth",
    "us roth ira estimator",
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
    question: "Why does a Roth IRA beat a regular taxable brokerage account over decades?",
    answer:
      "Both accounts are funded with after-tax dollars, but a Roth IRA shields dividends, rebalancing gains, and long-term compounding from annual tax drag—and qualified withdrawals after age 59½ (with the 5-year rule met) are 100% federal tax-free. In a taxable account, paying tax on annual investment earnings lowers your effective compounding rate every single year.",
  },
  {
    question: "What are the IRS annual Roth IRA contribution limits and income phase-outs?",
    answer:
      "For 2026, the IRS IRA contribution limit is $7,500 for savers under age 50 and $8,600 for age 50+ (up from $7,000 / $8,000 in 2025). Direct Roth IRA eligibility phases out based on Modified Adjusted Gross Income (MAGI)—around $153,000–$168,000 for single filers and $242,000–$252,000 for married filing jointly in 2026.",
  },
  {
    question: "How does this calculator model the regular taxable account comparison?",
    answer:
      "To give a clear apples-to-apples comparison, both accounts start with the same Current Balance and receive the same Annual Contribution. The Roth IRA compounds tax-free at your full Expected Return (r), while the taxable account compounds at the after-tax effective rate r × (1 − Marginal Tax Rate). Setting the tax rate to 0% makes both balances identical.",
  },
  {
    question: "What is the Roth IRA 5-year rule and age 59½ requirement?",
    answer:
      "You can always withdraw your original Roth IRA contributions tax- and penalty-free at any time. However, to withdraw investment earnings completely tax-free and penalty-free, you generally must be at least age 59½ and have held an open Roth IRA for at least 5 tax years.",
  },
  {
    question: "Does a Roth IRA have Required Minimum Distributions (RMDs)?",
    answer:
      "No. Unlike Traditional IRAs and Traditional 401(k)s, original Roth IRA owners never face Required Minimum Distributions during their lifetime, allowing tax-free compounding to continue well into retirement.",
  },
  {
    question: "Are my Roth IRA balance and tax bracket kept private?",
    answer:
      "Yes. Every tax-free compounding calculation, taxable account comparison, SVG dual-curve chart, CSV export, and Copy Summary runs 100% locally in your browser with zero sign-up and zero data uploaded. For informational estimates only — not financial, tax, or retirement advice.",
  },
];

export default function RothIraCalculatorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="Roth IRA Calculator"
      heading={["US Roth IRA Tax-Free", "Calculator"]}
      intro="Project how much your Roth IRA can grow completely tax-free by retirement and compare your Roth IRA take-home balance side by side against an identical regular taxable account, complete with a dual-curve SVG chart, yearly schedule, and 3 US presets."
      description={DESCRIPTION}
      updated={UPDATED}
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          Enter your <strong>Current Age</strong>,{" "}
          <strong>Retirement Age</strong>, <strong>Current Balance</strong>,{" "}
          <strong>Annual Contribution</strong>,{" "}
          <strong>Expected Return %</strong>, and{" "}
          <strong>Retirement Marginal Tax Rate %</strong>—or select one of 3 US
          presets—to compare{" "}
          <strong>Roth IRA Tax-Free Take-Home</strong> against a{" "}
          <strong>Regular Taxable Account</strong>, see your exact{" "}
          <strong>Tax Savings Advantage</strong>, inspect the SVG growth gap,
          and use <strong>Copy Summary</strong>.{" "}
          <strong>
            For informational estimates only — not financial, tax, or retirement
            advice.
          </strong>
        </>
      }
      related={[
        { href: "/capital-gains-tax-calculator", label: "2026 US Capital Gains Tax Calculator" },
        { href: "/fire-calculator", label: "US FIRE Early Retirement Calculator" },
        { href: "/debt-snowball-calculator", label: "Debt Snowball vs. Avalanche Calculator" },
        { href: "/401k-calculator", label: "US 401(k) & Employer Match Calculator" },
        { href: "/net-worth-calculator", label: "Personal Net Worth Calculator" },
        { href: "/retirement-calculator", label: "US Retirement & 4% Rule Calculator" },
        { href: "/investment-calculator", label: "Investment & Index Fund Calculator" },
        { href: "/savings-calculator", label: "High-Yield Savings Calculator" },
        { href: "/budget-calculator", label: "50/30/20 Monthly Budget Calculator" },
        { href: "/inflation-calculator", label: "US Inflation & CPI Calculator" },
        { href: "/", label: "Random Topic Generator" },
      ]}
      content={
        <>
          <SectionTitle>
            Roth IRA vs. Regular Taxable Account Benchmark (7.5% Return, $0 Start to Age 65)
          </SectionTitle>
          <p>
            Even modest annual tax drag compounds into tens or hundreds of
            thousands of dollars over a 20- to 40-year career. Compare tax-free
            Roth IRA compounding against a regular taxable account funded with
            the exact same annual contributions:
          </p>
          <div className="overflow-x-auto">
            <table
              className="w-full text-sm border-collapse"
              data-roth-reference-table
            >
              <thead>
                <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                  <th className="py-2 pr-3">Saver Profile</th>
                  <th className="py-2 pr-3">Horizon</th>
                  <th className="py-2 pr-3">Annual Contrib.</th>
                  <th className="py-2 pr-3">Tax Rate</th>
                  <th className="py-2 pr-3">Roth Tax-Free</th>
                  <th className="py-2 pr-3">Taxable After-Tax</th>
                  <th className="py-2">Tax Advantage</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06] tabular-nums">
                {ROTH_IRA_REFERENCE_TABLE.map((row) => (
                  <tr key={row.profile}>
                    <td className="py-2 pr-3 font-semibold text-[var(--text-primary)] whitespace-nowrap">
                      {row.profile}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-[var(--text-secondary)] whitespace-nowrap">
                      {row.horizon}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-[var(--text-secondary)] whitespace-nowrap">
                      {row.annualContribution}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-amber-200 whitespace-nowrap">
                      {row.taxRate}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs font-bold text-[var(--neon-cyan)] whitespace-nowrap">
                      {row.rothTaxFree}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-amber-200 whitespace-nowrap">
                      {row.taxableAfterTax}
                    </td>
                    <td className="py-2 font-mono text-xs font-semibold text-emerald-300 whitespace-nowrap">
                      {row.rothAdvantage}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>
            Key Roth IRA rules, limits &amp; tax-free compounding math
          </SectionTitle>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <strong>2025 vs. 2026 IRS IRA limits:</strong>{" "}
              <code>${IRS_ROTH_IRA_LIMITS.year2026.under50.toLocaleString()}</code>{" "}
              under age 50 and{" "}
              <code>${IRS_ROTH_IRA_LIMITS.year2026.age50Plus.toLocaleString()}</code>{" "}
              for age 50+ in 2026 (single MAGI phase-out{" "}
              <code>{IRS_ROTH_IRA_LIMITS.year2026.singlePhaseOut}</code>; married
              filing jointly{" "}
              <code>{IRS_ROTH_IRA_LIMITS.year2026.marriedPhaseOut}</code>).
            </li>
            <li>
              <strong>After-tax compounding gap:</strong> At a <code>7.5%</code>{" "}
              pre-tax return and <code>22%</code> tax rate, your taxable account
              compounds at an effective <code>5.85%</code> while your Roth IRA
              keeps compounding at the full <code>7.5%</code>.
            </li>
            <li>
              <strong>Pair with a workplace 401(k):</strong> Holding both pre-tax
              Traditional 401(k) dollars and tax-free Roth IRA dollars lets you
              manage your federal tax bracket dynamically in retirement.
            </li>
            <li>
              <strong>Important disclaimer:</strong> For informational estimates
              only — not financial, tax, or retirement advice. Actual taxable
              account taxes depend on qualified dividend rates, portfolio
              turnover, long-term capital gains brackets, and state taxes.
            </li>
          </ul>

          <SectionTitle>More free US retirement, investing &amp; wealth calculators</SectionTitle>
          <p>
            Building a complete US tax-advantaged retirement strategy? Model
            workplace employer matching and IRS caps on our{" "}
            <a href="/401k-calculator" className={linkClass}>
              US 401(k) Calculator
            </a>
            , total your household assets and liabilities on the{" "}
            <a href="/net-worth-calculator" className={linkClass}>
              Personal Net Worth Calculator
            </a>
            , estimate inflation-adjusted 4% Rule monthly income on our{" "}
            <a href="/retirement-calculator" className={linkClass}>
              US Retirement Calculator
            </a>
            , compare Conservative, Base, and Optimistic index fund returns on
            the{" "}
            <a href="/investment-calculator" className={linkClass}>
              Investment Calculator
            </a>
            , plan an FDIC-insured cash reserve on our{" "}
            <a href="/savings-calculator" className={linkClass}>
              High-Yield Savings Calculator
            </a>
            , allocate monthly take-home pay with the{" "}
            <a href="/budget-calculator" className={linkClass}>
              50/30/20 Budget Calculator
            </a>
            , check real dollar purchasing power on our{" "}
            <a href="/inflation-calculator" className={linkClass}>
              US Inflation Calculator
            </a>
            , estimate 2026 short-term vs. long-term brokerage taxes on our{" "}
            <a href="/capital-gains-tax-calculator" className={linkClass}>
              US Capital Gains Tax Calculator
            </a>
            , find your Lean, Regular, and Fat early retirement target on the{" "}
            <a href="/fire-calculator" className={linkClass}>
              US FIRE Calculator
            </a>
            , wipe out high-APR balances with our{" "}
            <a href="/debt-snowball-calculator" className={linkClass}>
              Debt Snowball Calculator
            </a>
            , or browse all free browser tools on{" "}
            <a href="/" className={linkClass}>
              Random Topics
            </a>
            .
          </p>
        </>
      }
    >
      <RothIraCalculatorApp />
    </GeneratorPageShell>
  );
}
