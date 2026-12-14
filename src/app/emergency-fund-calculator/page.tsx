/* eslint-disable @next/next/no-html-link-for-pages -- cross-tool links use native <a href> for full-document Mediavine navigation (PR #410) */
import type { Metadata } from "next";
import GeneratorPageShell, {
  SectionTitle,
  linkClass,
} from "@/components/generators/GeneratorPageShell";
import EmergencyFundCalculatorApp from "@/components/generators/EmergencyFundCalculatorApp";
import { EMERGENCY_FUND_BENCHMARK_TABLE } from "@/lib/generators/emergencyFundCalculator";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/emergency-fund-calculator";
const UPDATED = "2026-12-15";
const TITLE = "Emergency Fund Calculator — 3 to 12 Month Savings Goal";
const DESCRIPTION =
  "Free emergency fund calculator: sum monthly living expenses to calculate 3, 6, 9 & 12-month targets, months to goal, target date & 3 US household presets.";

const SOCIAL = generatorSocial({
  card: "random-number-generator",
  title: TITLE,
  description: DESCRIPTION,
  alt: "Emergency Fund Calculator — Enter essential monthly housing, groceries, utilities, health insurance, transportation, and minimum debt payments to calculate 3, 6, 9, and 12-month emergency savings targets, months to reach your goal, projected target date, and 3 US household presets",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "emergency fund calculator",
    "6 month emergency fund calculator",
    "how much emergency fund do i need",
    "rainy day fund calculator",
    "3 to 6 months expenses calculator",
    "emergency savings goal calculator",
    "monthly essential expenses calculator",
    "hysa emergency fund calculator",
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
    question: "How many months of expenses should I keep in an emergency fund?",
    answer:
      "Most US personal finance guidelines recommend 3 to 6 months of essential living expenses for stable W-2 households, 6 months for single earners, and 9 to 12 months for freelancers, commission-based workers, or single-income families with dependents.",
  },
  {
    question: "Which monthly expenses belong in an emergency fund calculation?",
    answer:
      "Include only non-negotiable survival expenses: housing (rent or mortgage), groceries, utilities and internet, health insurance premiums, essential transportation, and minimum debt payments. Exclude discretionary spending such as dining out, vacations, or streaming subscriptions you could pause during a job loss.",
  },
  {
    question: "How is the months-to-goal and target date calculated?",
    answer:
      "At 0% APY, Months Needed equals your Remaining Gap (Target Amount minus Current Savings) divided by your Monthly Deposit, rounded up to the next whole month. When you enter a High-Yield Savings Account (HYSA) APY %, the calculator compounds monthly interest alongside each monthly deposit to show your exact earlier completion month and year.",
  },
  {
    question: "Where should I keep my US emergency fund?",
    answer:
      "Keep emergency cash in an FDIC-insured High-Yield Savings Account (HYSA), money market account, or short-term US Treasury bills that allow fast penalty-free withdrawals. Avoid locking emergency cash in volatile stocks or retirement accounts with early withdrawal penalties.",
  },
  {
    question: "Should I build an emergency fund before investing or paying off debt?",
    answer:
      "Many households start with a starter 1-to-3-month cash buffer while capturing any employer 401(k) match, then tackle high-APR credit card debt before scaling up to a full 6-to-12-month emergency fund.",
  },
  {
    question: "Are my household expenses and savings uploaded anywhere?",
    answer:
      "No. Every expense total, 3/6/9/12-month milestone, HYSA compounding timeline, and Copy Summary runs 100% locally in your browser with zero sign-up and zero data sent to any server.",
  },
];

export default function EmergencyFundCalculatorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="Emergency Fund Calculator"
      heading={["Emergency Fund & Savings Runway", "Calculator"]}
      intro="Add your 6 essential monthly bills—housing, groceries, utilities, health insurance, transportation, and minimum debt payments—to instantly calculate 3, 6, 9, and 12-month emergency fund targets, months to reach your goal, and projected target date."
      description={DESCRIPTION}
      updated={UPDATED}
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          Enter essential monthly living costs (<strong>Housing</strong>,{" "}
          <strong>Groceries</strong>, <strong>Utilities</strong>,{" "}
          <strong>Health Insurance</strong>, <strong>Transportation</strong>,
          and <strong>Minimum Debt Payments</strong>), plus{" "}
          <strong>Current Savings</strong>,{" "}
          <strong>Monthly Deposit</strong>, and optional{" "}
          <strong>HYSA APY %</strong>—or tap one of 3 US household presets (
          <strong>Single Renter</strong>, <strong>Suburban Family of 4</strong>,{" "}
          <strong>Freelancer / Variable Pay</strong>)—to compute exact{" "}
          <strong>3 / 6 / 9 / 12-month targets</strong>,{" "}
          <strong>months to goal</strong>, <strong>target month &amp; year</strong>,
          and <strong>Copy Summary</strong>.{" "}
          <strong>
            For informational estimates only — not financial, tax, or investment
            advice.
          </strong>
        </>
      }
      related={[
        { href: "/savings-calculator", label: "High-Yield Savings APY Calculator" },
        { href: "/budget-calculator", label: "50/30/20 Monthly Budget Calculator" },
        { href: "/roi-calculator", label: "ROI & Annualized Return Calculator" },
        { href: "/cagr-calculator", label: "CAGR Compound Growth Calculator" },
        { href: "/investment-calculator", label: "Investment & Index Fund Calculator" },
        { href: "/profit-margin-calculator", label: "Profit Margin & Target Price Calculator" },
        { href: "/break-even-calculator", label: "Break-Even Point Calculator" },
        { href: "/", label: "Random Topic Generator" },
      ]}
      content={
        <>
          <SectionTitle>
            US emergency fund guidelines by household profile (3–12 months)
          </SectionTitle>
          <p>
            The right cash cushion depends on how quickly you could replace your
            paycheck and how many dependents rely on your income. Compare common
            US household tiers below:
          </p>
          <div className="overflow-x-auto">
            <table
              className="w-full text-sm border-collapse"
              data-ef-benchmark-table
            >
              <thead>
                <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                  <th className="py-2 pr-3">Household Profile</th>
                  <th className="py-2 pr-3">Target Runway</th>
                  <th className="py-2 pr-3">Sample Monthly Bills</th>
                  <th className="py-2 pr-3">Target Cash Range</th>
                  <th className="py-2">Why It Fits</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06] tabular-nums">
                {EMERGENCY_FUND_BENCHMARK_TABLE.map((row) => (
                  <tr key={row.profile}>
                    <td className="py-2 pr-3 font-semibold text-[var(--text-primary)] whitespace-nowrap">
                      {row.profile}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs font-bold text-[var(--neon-cyan)] whitespace-nowrap">
                      {row.recommendedMonths}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-[var(--text-secondary)] whitespace-nowrap">
                      {row.sampleMonthlyBills}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-emerald-300 whitespace-nowrap">
                      {row.targetRange}
                    </td>
                    <td className="py-2 text-xs text-[var(--text-secondary)]">
                      {row.rationale}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>
            Exact emergency fund formulas &amp; milestone tips
          </SectionTitle>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <strong>Monthly Essential Burn:</strong>{" "}
              <code>
                Monthly Bills = Housing + Groceries + Utilities + Health
                Insurance + Transportation + Minimum Debt
              </code>
              .
            </li>
            <li>
              <strong>Emergency Fund Target:</strong>{" "}
              <code>Target Goal = Monthly Bills × Target Months (3, 6, 9, or 12)</code>.
            </li>
            <li>
              <strong>Months to Goal (0% APY):</strong>{" "}
              <code>Months = ceil((Target Goal − Current Savings) ÷ Monthly Deposit)</code>.
              With a positive HYSA APY %, each month adds{" "}
              <code>Balance × (APY ÷ 12) + Monthly Deposit</code> until your
              balance reaches the target.
            </li>
            <li>
              <strong>Build in milestones:</strong> Hit your 3-month starter
              floor first, automate payday transfers to a separate HYSA so you
              are not tempted to spend it, then step up to 6, 9, or 12 months.
            </li>
            <li>
              <strong>Important notice:</strong> For informational estimates
              only — not financial, tax, or investment advice. Revisit your
              target whenever rent, mortgage, childcare, or insurance premiums
              change.
            </li>
          </ul>

          <SectionTitle>More free US savings, investing &amp; finance calculators</SectionTitle>
          <p>
            Once your emergency runway is mapped out, model long-term APY
            compounding on our{" "}
            <a href="/savings-calculator" className={linkClass}>
              High-Yield Savings Calculator
            </a>
            , split monthly take-home pay into Needs, Wants, and Savings on the{" "}
            <a href="/budget-calculator" className={linkClass}>
              50/30/20 Budget Calculator
            </a>
            , measure total and annualized investment gains with our{" "}
            <a href="/roi-calculator" className={linkClass}>
              ROI Calculator
            </a>
            , solve multi-year compound annual growth rates on the{" "}
            <a href="/cagr-calculator" className={linkClass}>
              CAGR Calculator
            </a>
            , project index fund returns across 3 market scenarios on our{" "}
            <a href="/investment-calculator" className={linkClass}>
              Investment Calculator
            </a>
            , check business unit gross margins on the{" "}
            <a href="/profit-margin-calculator" className={linkClass}>
              Profit Margin Calculator
            </a>
            , calculate small-business monthly break-even sales on our{" "}
            <a href="/break-even-calculator" className={linkClass}>
              Break-Even Calculator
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
      <EmergencyFundCalculatorApp />
    </GeneratorPageShell>
  );
}
