/* eslint-disable @next/next/no-html-link-for-pages -- cross-tool links use native <a href> for full-document Mediavine navigation (PR #410) */
import type { Metadata } from "next";
import GeneratorPageShell, {
  SectionTitle,
  linkClass,
} from "@/components/generators/GeneratorPageShell";
import DebtSnowballCalculatorApp from "@/components/generators/DebtSnowballCalculatorApp";
import { DEBT_SNOWBALL_BENCHMARK_TABLE } from "@/lib/generators/debtSnowballCalculator";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/debt-snowball-calculator";
const UPDATED = "2026-12-15";
const TITLE = "Debt Snowball Calculator — Snowball vs Avalanche Payoff";
const DESCRIPTION =
  "Free debt snowball vs avalanche calculator: add credit cards, auto & student loans plus extra budget to compare payoff months, total interest & savings.";

const SOCIAL = generatorSocial({
  card: "random-number-generator",
  title: TITLE,
  description: DESCRIPTION,
  alt: "US Debt Snowball vs. Debt Avalanche Calculator — Compare multi-debt credit card, auto loan, and student loan payoff months, total interest, interest saved, rollover payoff order, SVG curve, and 3 presets",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "debt snowball calculator",
    "debt snowball vs avalanche calculator",
    "debt avalanche calculator",
    "debt payoff calculator",
    "multi debt payoff calculator",
    "credit card debt snowball calculator",
    "fastest way to pay off debt",
    "debt free date calculator",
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
    question: "What is the difference between Debt Snowball and Debt Avalanche?",
    answer:
      "Both strategies pay the minimum due on every account and direct every extra dollar (plus freed-up minimums from paid-off accounts) toward one target debt at a time. Debt Snowball targets your smallest remaining balance first to score fast psychological wins. Debt Avalanche targets your highest APR % first to minimize total lifetime interest paid.",
  },
  {
    question: "Does Debt Avalanche always save more interest than Debt Snowball?",
    answer:
      "Mathematically, yes—Debt Avalanche will always result in equal or lower total interest than Debt Snowball because every extra dollar eliminates the most expensive borrowing rate first. If your smallest balance also happens to carry your highest APR, both strategies produce the exact same payoff order and interest cost.",
  },
  {
    question: "How does payment rollover work once my first debt hits $0?",
    answer:
      "Once a debt is paid off, you keep your total monthly debt budget the same. Its old minimum payment automatically rolls into your next target debt on top of your extra monthly budget—accelerating each subsequent payoff like a snowball rolling downhill.",
  },
  {
    question: "Can I mix credit cards, auto loans, and student loans in this calculator?",
    answer:
      "Yes. You can add up to 10 debts of any type—revolving credit cards, car notes, federal or private student loans, and personal loans—each with its own balance, APR %, and minimum monthly payment.",
  },
  {
    question: "What happens if my minimum payments do not cover monthly interest?",
    answer:
      "If your total monthly budget is less than or equal to the first month's combined interest charges, your debt would never shrink (negative amortization). The calculator detects this immediately and prompts you to raise your minimum payments or extra monthly budget.",
  },
  {
    question: "Are my debt balances and APRs kept private?",
    answer:
      "Yes. Every Debt Snowball vs. Avalanche simulation, payoff order schedule, SVG balance chart, CSV export, and Copy Summary runs 100% locally in your browser with zero sign-up and zero data sent to any server. For informational estimates only — not financial, credit, or debt-counseling advice.",
  },
];

export default function DebtSnowballCalculatorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="Debt Snowball Calculator"
      heading={["Debt Snowball vs. Avalanche", "Calculator"]}
      intro="Enter multiple credit cards, auto loans, and student loans plus your extra monthly payoff budget to compare Debt Snowball (smallest balance first) against Debt Avalanche (highest APR first) side by side—complete with exact payoff months, total interest, interest saved, rollover order, SVG curve, and 3 US presets."
      description={DESCRIPTION}
      updated={UPDATED}
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          List your <strong>Credit Cards, Auto Loans &amp; Student Loans</strong>{" "}
          (custom Balance, APR %, and Minimum Payment) plus your{" "}
          <strong>Extra Monthly Budget</strong>—or tap one of 3 US presets—to
          compare <strong>Debt Snowball</strong> (smallest balance first) vs.{" "}
          <strong>Debt Avalanche</strong> (highest APR first) on the same screen,
          showing <strong>Payoff Months</strong>, <strong>Total Interest</strong>
          , <strong>Interest Saved</strong>, payoff order, CSV export, and{" "}
          <strong>Copy Summary</strong>.{" "}
          <strong>
            For informational estimates only — not financial, credit, or
            debt-counseling advice.
          </strong>
        </>
      }
      related={[
        { href: "/personal-loan-calculator", label: "US Personal Loan Calculator" },
        { href: "/car-lease-calculator", label: "US Car Lease Payment Calculator" },
        { href: "/dividend-calculator", label: "DRIP Dividend Reinvestment Calculator" },
        { href: "/credit-card-payoff-calculator", label: "Single Credit Card Payoff Calculator" },
        { href: "/capital-gains-tax-calculator", label: "2026 US Capital Gains Tax Calculator" },
        { href: "/fire-calculator", label: "US FIRE Early Retirement Calculator" },
        { href: "/net-worth-calculator", label: "Personal Net Worth Calculator" },
        { href: "/401k-calculator", label: "US 401(k) & Employer Match Calculator" },
        { href: "/roth-ira-calculator", label: "US Roth IRA Tax-Free Calculator" },
        { href: "/retirement-calculator", label: "US Retirement & 4% Rule Calculator" },
        { href: "/", label: "Random Topic Generator" },
      ]}
      content={
        <>
          <SectionTitle>
            Snowball vs. Avalanche Benchmark Table (US Household Mix: $41,100 Across 4 Debts)
          </SectionTitle>
          <p>
            Adding even <code>+$100</code> to <code>+$500/month</code> in extra
            payoff cash dramatically cuts both payoff time and lifetime interest
            on a typical US mix of credit cards, an auto loan, and a student
            loan:
          </p>
          <div className="overflow-x-auto">
            <table
              className="w-full text-sm border-collapse"
              data-debt-snowball-reference-table
            >
              <thead>
                <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                  <th className="py-2 pr-3">Extra Monthly Budget</th>
                  <th className="py-2 pr-3">Snowball Time</th>
                  <th className="py-2 pr-3">Snowball Interest</th>
                  <th className="py-2 pr-3">Avalanche Time</th>
                  <th className="py-2 pr-3">Avalanche Interest</th>
                  <th className="py-2">Avalanche Edge</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06] tabular-nums">
                {DEBT_SNOWBALL_BENCHMARK_TABLE.map((row) => (
                  <tr key={row.extraBudgetLabel}>
                    <td className="py-2 pr-3 font-semibold text-[var(--text-primary)] whitespace-nowrap">
                      {row.extraBudgetLabel}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-[var(--neon-cyan)] whitespace-nowrap">
                      {row.snowballTime}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-amber-200 whitespace-nowrap">
                      {row.snowballInterest}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-emerald-300 whitespace-nowrap">
                      {row.avalancheTime}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-[var(--text-secondary)] whitespace-nowrap">
                      {row.avalancheInterest}
                    </td>
                    <td className="py-2 font-mono text-xs font-bold text-emerald-300 whitespace-nowrap">
                      {row.avalancheSavings}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>
            How to choose between Debt Snowball and Debt Avalanche
          </SectionTitle>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <strong>Pick Debt Avalanche when APR spreads are wide:</strong> If
              you hold a 25%–29% APR store or credit card alongside a 5%–7%
              student or auto loan, Avalanche saves hundreds or thousands in
              avoidable interest.
            </li>
            <li>
              <strong>Pick Debt Snowball when motivation matters most:</strong>{" "}
              Wiping out a $1,000–$2,500 balance in the first few months frees a
              minimum payment quickly and helps many borrowers stick to the plan
              through payoff.
            </li>
            <li>
              <strong>Keep total monthly cash flow locked:</strong> Both methods
              depend on rolling every eliminated minimum payment into the next
              balance instead of spending the freed cash.
            </li>
            <li>
              <strong>Important disclaimer:</strong> For informational estimates
              only — not financial, credit, or debt-counseling advice. Always
              verify exact statement APRs, promotional end dates, and prepayment
              terms with your lenders.
            </li>
          </ul>

          <SectionTitle>More free US debt, tax &amp; wealth calculators</SectionTitle>
          <p>
            Building a complete US debt-free and wealth-building plan? Focus on a
            single card&apos;s exact target months with our{" "}
            <a href="/credit-card-payoff-calculator" className={linkClass}>
              Credit Card Payoff Calculator
            </a>
            , track total household assets and liabilities on the{" "}
            <a href="/net-worth-calculator" className={linkClass}>
              Personal Net Worth Calculator
            </a>
            , estimate 2026 federal investment taxes on our{" "}
            <a href="/capital-gains-tax-calculator" className={linkClass}>
              US Capital Gains Tax Calculator
            </a>
            , map out Lean, Regular, and Fat early retirement targets with the{" "}
            <a href="/fire-calculator" className={linkClass}>
              US FIRE Calculator
            </a>
            , capture full workplace employer matching on our{" "}
            <a href="/401k-calculator" className={linkClass}>
              US 401(k) Calculator
            </a>
            , compare tax-free retirement compounding on the{" "}
            <a href="/roth-ira-calculator" className={linkClass}>
              US Roth IRA Calculator
            </a>
            , model inflation-adjusted 4% Rule retirement income on our{" "}
            <a href="/retirement-calculator" className={linkClass}>
              US Retirement Calculator
            </a>
            , compare consolidating high-APR cards into a fixed monthly payment on our{" "}
            <a href="/personal-loan-calculator" className={linkClass}>
              US Personal Loan Calculator
            </a>
            , estimate monthly car lease depreciation and money factors on the{" "}
            <a href="/car-lease-calculator" className={linkClass}>
              US Car Lease Calculator
            </a>
            , turn freed-up cash flow into passive DRIP income on our{" "}
            <a href="/dividend-calculator" className={linkClass}>
              DRIP Dividend Calculator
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
      <DebtSnowballCalculatorApp />
    </GeneratorPageShell>
  );
}
