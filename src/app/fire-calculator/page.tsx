/* eslint-disable @next/next/no-html-link-for-pages -- cross-tool links use native <a href> for full-document Mediavine navigation (PR #410) */
import type { Metadata } from "next";
import GeneratorPageShell, {
  SectionTitle,
  linkClass,
} from "@/components/generators/GeneratorPageShell";
import FireCalculatorApp from "@/components/generators/FireCalculatorApp";
import { FIRE_REFERENCE_TABLE } from "@/lib/generators/fireCalculator";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/fire-calculator";
const UPDATED = "2026-12-15";
const TITLE = "FIRE Calculator — Lean, Regular & Fat FIRE Age (4% Rule)";
const DESCRIPTION =
  "Free US FIRE early retirement calculator: enter age, spending, savings, assets & return to compute Lean, Regular & Fat FIRE targets, FIRE age & years left.";

const SOCIAL = generatorSocial({
  card: "random-number-generator",
  title: TITLE,
  description: DESCRIPTION,
  alt: "US FIRE (Financial Independence, Retire Early) Calculator — Calculate Lean FIRE, Regular FIRE, and Fat FIRE target numbers, projected FIRE age, years remaining, implied savings rate, SVG trajectory chart, and 3 presets under the 4% Rule",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "fire calculator",
    "financial independence retire early calculator",
    "fire number calculator",
    "lean fire regular fire fat fire calculator",
    "4 percent rule fire calculator",
    "early retirement age calculator",
    "how much do i need to retire early",
    "us fire retirement planner",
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
    question: "How is my Regular FIRE number calculated using the 4% Rule?",
    answer:
      "Your FIRE Number equals Annual Spending divided by your Safe Withdrawal Rate (SWR). At the classic 4% Rule (0.04), that equals 25× your annual expenses—so $60,000/year in spending requires a $1,500,000 invested portfolio. Lowering SWR to 3.5% for a 40+ year early retirement raises the multiplier to 28.6×.",
  },
  {
    question: "What is the difference between Lean FIRE, Regular FIRE, and Fat FIRE?",
    answer:
      "Regular FIRE covers 100% of your entered annual spending (1.0×). Lean FIRE models a minimalist, frugal baseline at 75% of your spending (0.75×), allowing you to reach basic financial independence sooner. Fat FIRE models an abundant lifestyle with extra travel, healthcare, and buffer room at 150% of your spending (1.5×).",
  },
  {
    question: "Why does Savings Rate accelerate my FIRE age faster than investment returns?",
    answer:
      "Cutting $10,000 from annual spending and investing it does double duty: it lowers your 25× FIRE target by $250,000 AND adds $10,000/year to your compounding contributions. That dual lever is why households saving 40%–60% of after-tax income can often reach FIRE in 12–18 years.",
  },
  {
    question: "Should I enter real (inflation-adjusted) or nominal Expected Return %?",
    answer:
      "Entering a real (after-inflation) return such as 6%–7% keeps your Annual Spending and FIRE Target expressed in today's purchasing power—the cleanest way to read a FIRE timeline without mentally discounting future dollars.",
  },
  {
    question: "Which accounts count toward Current Invested Assets for FIRE?",
    answer:
      "Include income-producing investment accounts such as 401(k)s, Roth and Traditional IRAs, taxable brokerage index funds, and HSAs invested for the long term. Exclude primary residence equity (unless you plan to downsize and invest the proceeds) and depreciating vehicles.",
  },
  {
    question: "Are my spending, savings, and portfolio numbers kept private?",
    answer:
      "Yes. Every Lean/Regular/Fat FIRE projection, SVG growth trajectory, CSV schedule export, and Copy Summary runs 100% locally in your browser with zero sign-up and zero data sent to any server. For informational estimates only — not financial, tax, or retirement advice.",
  },
];

export default function FireCalculatorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="FIRE Calculator"
      heading={["US FIRE Early Retirement", "Calculator"]}
      intro="Find your exact Financial Independence, Retire Early (FIRE) numbers and target ages across Lean FIRE (0.75×), Regular FIRE (1×), and Fat FIRE (1.5×). Model the 4% Rule or a conservative 3.5% withdrawal rate with a live SVG trajectory chart, CSV export, and 3 US presets."
      description={DESCRIPTION}
      updated={UPDATED}
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          Enter your <strong>Current Age</strong>,{" "}
          <strong>Annual Spending</strong>, <strong>Annual Savings</strong>,{" "}
          <strong>Current Invested Assets</strong>,{" "}
          <strong>Expected Return %</strong>, and{" "}
          <strong>Safe Withdrawal Rate % (default 4% Rule)</strong>—or pick one
          of 3 US presets—to see your{" "}
          <strong>Lean / Regular / Fat FIRE Target Numbers</strong>,{" "}
          <strong>Projected FIRE Age</strong>, <strong>Years Remaining</strong>,
          SVG trajectory chart, CSV export, and <strong>Copy Summary</strong>.{" "}
          <strong>
            For informational estimates only — not financial, tax, or retirement
            advice.
          </strong>
        </>
      }
      related={[
        { href: "/retirement-calculator", label: "US Retirement & 4% Rule Calculator" },
        { href: "/401k-calculator", label: "US 401(k) & Employer Match Calculator" },
        { href: "/roth-ira-calculator", label: "US Roth IRA Tax-Free Calculator" },
        { href: "/net-worth-calculator", label: "Personal Net Worth Calculator" },
        { href: "/capital-gains-tax-calculator", label: "2026 US Capital Gains Tax Calculator" },
        { href: "/debt-snowball-calculator", label: "Debt Snowball vs. Avalanche Calculator" },
        { href: "/credit-card-payoff-calculator", label: "Credit Card Payoff Calculator" },
        { href: "/", label: "Random Topic Generator" },
      ]}
      content={
        <>
          <SectionTitle>
            US FIRE Target Number Reference Table (4% Rule = 25× Annual Spending)
          </SectionTitle>
          <p>
            Compare how your target annual retirement lifestyle maps to{" "}
            <strong>Lean FIRE (0.75×)</strong>,{" "}
            <strong>Regular FIRE (1×)</strong>, and{" "}
            <strong>Fat FIRE (1.5×)</strong> portfolio goals under the 4% Rule:
          </p>
          <div className="overflow-x-auto">
            <table
              className="w-full text-sm border-collapse"
              data-fire-reference-table
            >
              <thead>
                <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                  <th className="py-2 pr-3">Annual Spending</th>
                  <th className="py-2 pr-3">Monthly Budget</th>
                  <th className="py-2 pr-3">Lean FIRE (0.75×)</th>
                  <th className="py-2 pr-3">Regular FIRE (1×)</th>
                  <th className="py-2">Fat FIRE (1.5×)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06] tabular-nums">
                {FIRE_REFERENCE_TABLE.map((row) => (
                  <tr key={row.annualSpending}>
                    <td className="py-2 pr-3 font-semibold text-[var(--text-primary)] whitespace-nowrap">
                      {row.annualSpending}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-[var(--text-secondary)] whitespace-nowrap">
                      {row.monthlySpending}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-emerald-300 whitespace-nowrap">
                      {row.leanFireTarget}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs font-bold text-[var(--neon-cyan)] whitespace-nowrap">
                      {row.regularFireTarget}
                    </td>
                    <td className="py-2 font-mono text-xs text-amber-300 whitespace-nowrap">
                      {row.fatFireTarget}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>
            Core FIRE formulas &amp; early retirement stress-testing tips
          </SectionTitle>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <strong>FIRE Number formula:</strong>{" "}
              <code>FIRE Number = Annual Spending ÷ (SWR % ÷ 100)</code>. At{" "}
              <code>4%</code> SWR you need <code>25×</code> spending; at{" "}
              <code>3.5%</code> SWR you need <code>28.6×</code> spending.
            </li>
            <li>
              <strong>Bridge accounts before age 59½:</strong> Early retirees
              typically pair a taxable brokerage account with Roth IRA
              contribution ladders or IRS Rule 72(t) / Rule of 55 distributions
              to fund living expenses penalty-free before standard retirement
              age.
            </li>
            <li>
              <strong>Plan for healthcare &amp; taxes:</strong> Factor in ACA
              health insurance premiums and whether withdrawals come from
              tax-free Roth accounts, 0%/15% long-term capital gains, or
              pre-tax 401(k)s.
            </li>
            <li>
              <strong>Important disclaimer:</strong> For informational estimates
              only — not financial, tax, or retirement advice. Real-world
              markets vary year to year and sequence-of-returns risk matters
              most during the first 5 years of retirement.
            </li>
          </ul>

          <SectionTitle>More free US retirement, tax &amp; debt calculators</SectionTitle>
          <p>
            Coordinating every piece of your Financial Independence plan?
            Compare inflation-adjusted retirement income on our{" "}
            <a href="/retirement-calculator" className={linkClass}>
              US Retirement Calculator
            </a>
            , maximize workplace employer match and IRS limits on the{" "}
            <a href="/401k-calculator" className={linkClass}>
              US 401(k) Calculator
            </a>
            , build tax-free withdrawals on our{" "}
            <a href="/roth-ira-calculator" className={linkClass}>
              US Roth IRA Calculator
            </a>
            , track total household assets and debts on the{" "}
            <a href="/net-worth-calculator" className={linkClass}>
              Personal Net Worth Calculator
            </a>
            , estimate 2026 federal brokerage taxes on our{" "}
            <a href="/capital-gains-tax-calculator" className={linkClass}>
              US Capital Gains Tax Calculator
            </a>
            , wipe out high-APR debt before scaling investments with the{" "}
            <a href="/debt-snowball-calculator" className={linkClass}>
              Debt Snowball Calculator
            </a>
            , or solve single-card payoff speed on our{" "}
            <a href="/credit-card-payoff-calculator" className={linkClass}>
              Credit Card Payoff Calculator
            </a>{" "}
            and browse all free tools on{" "}
            <a href="/" className={linkClass}>
              Random Topics
            </a>
            .
          </p>
        </>
      }
    >
      <FireCalculatorApp />
    </GeneratorPageShell>
  );
}
