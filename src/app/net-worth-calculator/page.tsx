/* eslint-disable @next/next/no-html-link-for-pages -- cross-tool links use native <a href> for full-document Mediavine navigation (PR #410) */
import type { Metadata } from "next";
import GeneratorPageShell, {
  SectionTitle,
  linkClass,
} from "@/components/generators/GeneratorPageShell";
import NetWorthCalculatorApp from "@/components/generators/NetWorthCalculatorApp";
import { NET_WORTH_BENCHMARK_TABLE } from "@/lib/generators/netWorthCalculator";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/net-worth-calculator";
const UPDATED = "2026-12-15";
const TITLE = "Net Worth Calculator — Assets, Liabilities & Debt Ratio";
const DESCRIPTION =
  "Free personal net worth calculator: enter US assets & liabilities to see net worth, debt-to-asset ratio, visual breakdown bars, CSV export & presets.";

const SOCIAL = generatorSocial({
  card: "random-number-generator",
  title: TITLE,
  description: DESCRIPTION,
  alt: "Personal Net Worth Calculator — Categorize US assets (cash, investments, 401k/IRA retirement, real estate, vehicles) and liabilities (mortgage, auto loans, student loans, credit cards) to compute net worth, debt-to-asset ratio, visual allocation bars, CSV export, and 3 US household presets",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "net worth calculator",
    "personal net worth calculator",
    "household net worth calculator",
    "assets minus liabilities calculator",
    "debt to asset ratio calculator",
    "us net worth by age",
    "liquid net worth calculator",
    "net worth spreadsheet csv",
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
    question: "How do I calculate my personal net worth?",
    answer:
      "Net Worth equals Total Assets (everything you own—cash, savings, brokerage investments, 401(k)/IRA retirement accounts, real estate market value, and vehicles) minus Total Liabilities (everything you owe—mortgage balance, auto loans, student loans, and credit card or personal debt).",
  },
  {
    question: "What is a healthy Debt-to-Asset Ratio for a US household?",
    answer:
      "Debt-to-Asset Ratio equals (Total Liabilities ÷ Total Assets) × 100%. Younger homeowners with a newer mortgage commonly carry a 50%–70% ratio that steadily declines over time. Many financial planners consider a ratio under 35%–40% strong and under 20% approaching retirement ideal.",
  },
  {
    question: "Should I include my primary home and mortgage in net worth?",
    answer:
      "Yes. Enter your home's realistic current market value under Real Estate and your remaining loan payoff under Mortgage Balance—the calculator automatically captures your net home equity (Home Value − Mortgage). We also display Liquid Net Worth separately so you can see spendable financial assets without selling your home.",
  },
  {
    question: "What is the difference between Total Net Worth and Liquid Net Worth?",
    answer:
      "Total Net Worth includes illiquid assets like real estate, vehicles, and restricted retirement accounts. Liquid Net Worth focuses on accessible Cash & Brokerage Investments minus non-mortgage consumer/student debt, measuring how much immediate financial cushion you have.",
  },
  {
    question: "Why is average US net worth so much higher than median net worth?",
    answer:
      "In the Federal Reserve's Survey of Consumer Finances (SCF), ultra-high-net-worth households pull the arithmetic mean (average) far upward. The median (50th percentile) is the most realistic benchmark for comparing a typical American household in your age bracket.",
  },
  {
    question: "Are my asset and debt numbers uploaded to a server?",
    answer:
      "Never. Every balance sheet total, debt-to-asset ratio, visual allocation bar, CSV download, and Copy Summary runs 100% locally in your browser with zero sign-up, zero bank logins, and zero data sent to any server. For informational estimates only — not financial, legal, or tax advice.",
  },
];

export default function NetWorthCalculatorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="Net Worth Calculator"
      heading={["Personal Net Worth", "Calculator"]}
      intro="Map your complete US household balance sheet by entering Assets (cash, investments, 401(k)/IRA retirement, real estate, vehicles) and Liabilities (mortgage, auto loans, student loans, credit cards). Instantly see Net Worth, Debt-to-Asset Ratio, visual allocation bars, CSV export, and 3 US household presets."
      description={DESCRIPTION}
      updated={UPDATED}
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          Enter your <strong>Assets</strong> (Cash &amp; Savings, Investments,
          Retirement 401(k)/IRA, Real Estate, Vehicles) and{" "}
          <strong>Liabilities</strong> (Mortgage, Auto Loans, Student Loans,
          Credit Cards)—or load one of 3 typical US household presets—to compute
          your exact <strong>Net Worth</strong>,{" "}
          <strong>Total Assets &amp; Liabilities</strong>,{" "}
          <strong>Debt-to-Asset Ratio %</strong>,{" "}
          <strong>Liquid Net Worth</strong>, visual proportion bars,{" "}
          <strong>1-click CSV export</strong>, and <strong>Copy Summary</strong>
          .{" "}
          <strong>
            For informational estimates only — not financial, legal, or tax
            advice.
          </strong>
        </>
      }
      related={[
        { href: "/fire-calculator", label: "US FIRE Early Retirement Calculator" },
        { href: "/debt-snowball-calculator", label: "Debt Snowball vs. Avalanche Calculator" },
        { href: "/capital-gains-tax-calculator", label: "2026 US Capital Gains Tax Calculator" },
        { href: "/401k-calculator", label: "US 401(k) & Employer Match Calculator" },
        { href: "/roth-ira-calculator", label: "US Roth IRA Tax-Free Calculator" },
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
            US Household Net Worth Benchmarks by Age (Federal Reserve SCF Reference)
          </SectionTitle>
          <p>
            Compare your personal snapshot against U.S. Federal Reserve Survey
            of Consumer Finances (SCF) reference medians and averages by age
            group. Focus on the <strong>Median</strong> (50th percentile) for a
            typical household benchmark:
          </p>
          <div className="overflow-x-auto">
            <table
              className="w-full text-sm border-collapse"
              data-networth-reference-table
            >
              <thead>
                <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                  <th className="py-2 pr-3">Age Group</th>
                  <th className="py-2 pr-3">US Median Net Worth</th>
                  <th className="py-2 pr-3">US Average Net Worth</th>
                  <th className="py-2">Common Balance-Sheet Focus</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06] tabular-nums">
                {NET_WORTH_BENCHMARK_TABLE.map((row) => (
                  <tr key={row.ageGroup}>
                    <td className="py-2 pr-3 font-semibold text-[var(--text-primary)] whitespace-nowrap">
                      {row.ageGroup}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs font-bold text-emerald-300 whitespace-nowrap">
                      {row.medianNetWorth}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-[var(--neon-cyan)] whitespace-nowrap">
                      {row.averageNetWorth}
                    </td>
                    <td className="py-2 text-xs text-[var(--text-secondary)]">
                      {row.typicalFocus}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>
            Practical ways to grow net worth every quarter
          </SectionTitle>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <strong>Core balance-sheet identity:</strong>{" "}
              <code>Net Worth = Total Assets − Total Liabilities</code> and{" "}
              <code>Debt-to-Asset Ratio = Total Liabilities ÷ Total Assets</code>.
              Every dollar of debt paid down improves net worth identically to
              saving a dollar.
            </li>
            <li>
              <strong>Export quarterly CSV snapshots:</strong> Use the{" "}
              <strong>Export CSV</strong> button once a quarter to track your
              asset growth and mortgage/loan paydown in Excel or Google Sheets
              without linking live bank credentials.
            </li>
            <li>
              <strong>Attack high-APR liabilities first:</strong> Eliminating
              revolving credit card balances (often 20%+ APR) delivers an
              immediate guaranteed boost to both net worth and monthly cash
              flow.
            </li>
            <li>
              <strong>Important disclaimer:</strong> For informational estimates
              only — not financial, legal, or tax advice. Home and vehicle
              values are estimates and do not subtract future selling costs or
              embedded retirement tax liabilities.
            </li>
          </ul>

          <SectionTitle>More free US retirement, budgeting &amp; wealth calculators</SectionTitle>
          <p>
            Ready to grow the largest lines on your balance sheet? Project
            workplace retirement balances with employer matching on our{" "}
            <a href="/401k-calculator" className={linkClass}>
              US 401(k) Calculator
            </a>
            , compare tax-free Roth growth against a taxable brokerage on the{" "}
            <a href="/roth-ira-calculator" className={linkClass}>
              US Roth IRA Calculator
            </a>
            , estimate inflation-adjusted 4% Rule retirement income on our{" "}
            <a href="/retirement-calculator" className={linkClass}>
              US Retirement Calculator
            </a>
            , stress-test long-term index fund compounding on the{" "}
            <a href="/investment-calculator" className={linkClass}>
              Investment Calculator
            </a>
            , build your liquid cash emergency fund on our{" "}
            <a href="/savings-calculator" className={linkClass}>
              High-Yield Savings Calculator
            </a>
            , organize monthly cash flow with the{" "}
            <a href="/budget-calculator" className={linkClass}>
              50/30/20 Budget Calculator
            </a>
            , measure long-run US CPI purchasing power on our{" "}
            <a href="/inflation-calculator" className={linkClass}>
              US Inflation Calculator
            </a>
            , compare Snowball vs. Avalanche payoff across multiple loans on our{" "}
            <a href="/debt-snowball-calculator" className={linkClass}>
              Debt Snowball Calculator
            </a>
            , estimate 2026 federal capital gains taxes on the{" "}
            <a href="/capital-gains-tax-calculator" className={linkClass}>
              US Capital Gains Tax Calculator
            </a>
            , project Lean, Regular, and Fat FIRE milestones on our{" "}
            <a href="/fire-calculator" className={linkClass}>
              US FIRE Calculator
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
      <NetWorthCalculatorApp />
    </GeneratorPageShell>
  );
}
