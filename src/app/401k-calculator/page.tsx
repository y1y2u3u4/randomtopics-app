/* eslint-disable @next/next/no-html-link-for-pages -- cross-tool links use native <a href> for full-document Mediavine navigation (PR #410) */
import type { Metadata } from "next";
import GeneratorPageShell, {
  SectionTitle,
  linkClass,
} from "@/components/generators/GeneratorPageShell";
import FourOhOneKCalculatorApp from "@/components/generators/FourOhOneKCalculatorApp";
import {
  FOUR_OH_ONE_K_REFERENCE_TABLE,
  IRS_401K_LIMITS,
} from "@/lib/generators/fourOhOneKCalculator";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/401k-calculator";
const UPDATED = "2026-12-15";
const TITLE = "401(k) Calculator — Employer Match, IRS Limits & Growth";
const DESCRIPTION =
  "Free US 401(k) calculator: project retirement balance with employer match, IRS contribution limits, personal vs match vs growth SVG chart & presets.";

const SOCIAL = generatorSocial({
  card: "random-number-generator",
  title: TITLE,
  description: DESCRIPTION,
  alt: "US 401(k) Retirement Calculator — Estimate your projected 401(k) nest egg with employer match formulas, IRS annual contribution limits and age 50+ catch-up caps, personal vs. employer match vs. compound growth breakdown, SVG trajectory curve, and 3 US presets",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "401k calculator",
    "401k employer match calculator",
    "401k retirement calculator",
    "irs 401k contribution limit",
    "401k growth calculator",
    "401k catch up contribution calculator",
    "how much will my 401k be worth",
    "us retirement 401k estimator",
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
    question: "How does a 401(k) employer match formula like '50% up to 6%' work?",
    answer:
      "When an employer matches 50% up to 6% of your salary, they contribute 50 cents for every dollar you defer on the first 6% of your pay—effectively adding a 3% employer match when you contribute at least 6%. If you contribute only 4%, you only receive a 2% match and leave 1% of salary in free employer money on the table.",
  },
  {
    question: "What are the IRS annual 401(k) employee contribution limits?",
    answer:
      "Under IRS elective deferral rules, the 2026 employee 401(k) contribution limit is $24,500 for workers under age 50 (up from $23,500 in 2025). Workers age 50 and older can contribute up to $32,500 ($31,000 in 2025), and ages 60–63 qualify for the SECURE 2.0 super catch-up limit of $35,750 ($34,750 in 2025). Employer matching contributions do not count against your employee elective deferral cap.",
  },
  {
    question: "Do employer 401(k) matching contributions count toward my $24,500 limit?",
    answer:
      "No. The $24,500 (under 50) limit applies strictly to your own employee elective deferrals. Employer match dollars count only toward the much larger combined IRS Section 415(c) total additions limit ($72,000 under 50 or $80,000 age 50+ for 2026).",
  },
  {
    question: "What expected annual return should I enter for a US 401(k)?",
    answer:
      "Many long-term US retirement projections use 7% to 8% nominal annual return for a stock-heavy target-date or S&P 500 index fund portfolio, or 5.5% to 6.5% for a more balanced 60/40 stock/bond mix as retirement approaches. You can tap any quick return chip (5%–9%) to stress-test your final balance.",
  },
  {
    question: "Should I prioritize getting the full 401(k) employer match before opening a Roth IRA?",
    answer:
      "Most US personal finance frameworks recommend contributing at least enough to your 401(k) to capture 100% of your employer match first—because a 50% or 100% match is an immediate guaranteed return—and then evaluating whether additional retirement dollars belong in a Roth IRA or back in your 401(k).",
  },
  {
    question: "Is my salary and 401(k) balance kept private?",
    answer:
      "Yes. Every 401(k) projection, employer match calculation, IRS cap check, SVG growth chart, CSV export, and Copy Summary runs 100% locally in your browser with zero sign-up and zero data sent to any server. For informational estimates only — not financial, tax, or retirement advice.",
  },
];

export default function FourOhOneKCalculatorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="401(k) Calculator"
      heading={["US 401(k) Retirement", "Calculator"]}
      intro="Project your future 401(k) nest egg with exact Employer Match formulas (% up to % of salary), built-in IRS annual contribution and age 50+ catch-up limits, a 3-way Personal vs. Employer Match vs. Compound Growth breakdown, pure SVG curve, and 3 US saver presets."
      description={DESCRIPTION}
      updated={UPDATED}
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          Enter your <strong>Current Age</strong>,{" "}
          <strong>Retirement Age</strong>, <strong>Annual Salary</strong>,{" "}
          <strong>Personal Contribution %</strong>,{" "}
          <strong>Employer Match (% up to % of salary)</strong>,{" "}
          <strong>Expected Annual Return %</strong>, and{" "}
          <strong>Current 401(k) Balance</strong>—or pick one of 3 US presets—to
          see your <strong>Projected 401(k) Balance</strong> split across{" "}
          <strong>Personal Principal</strong>,{" "}
          <strong>Employer Match</strong>, and{" "}
          <strong>Compound Growth</strong>, with live IRS cap tracking, SVG
          curve, CSV export, and <strong>Copy Summary</strong>.{" "}
          <strong>
            For informational estimates only — not financial, tax, or retirement
            advice.
          </strong>
        </>
      }
      related={[
        { href: "/fire-calculator", label: "US FIRE Early Retirement Calculator" },
        { href: "/capital-gains-tax-calculator", label: "2026 US Capital Gains Tax Calculator" },
        { href: "/debt-snowball-calculator", label: "Debt Snowball vs. Avalanche Calculator" },
        { href: "/roth-ira-calculator", label: "US Roth IRA Tax-Free Calculator" },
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
            US 401(k) Growth Benchmark Table (Age 30 → 65, 7% Annual Return, $0 Start)
          </SectionTitle>
          <p>
            See how boosting your employee deferral percentage and capturing a
            full <strong>Employer Match</strong> compounds over 35 years (flat
            salary, monthly compounding, with IRS limits enforced):
          </p>
          <div className="overflow-x-auto">
            <table
              className="w-full text-sm border-collapse"
              data-401k-reference-table
            >
              <thead>
                <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                  <th className="py-2 pr-3">Saver Profile</th>
                  <th className="py-2 pr-3">Salary</th>
                  <th className="py-2 pr-3">Personal</th>
                  <th className="py-2 pr-3">Employer Match</th>
                  <th className="py-2 pr-3">Total Contributed</th>
                  <th className="py-2 pr-3">Employer Dollars</th>
                  <th className="py-2">Balance at 65</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06] tabular-nums">
                {FOUR_OH_ONE_K_REFERENCE_TABLE.map((row) => (
                  <tr key={row.scenario}>
                    <td className="py-2 pr-3 font-semibold text-[var(--text-primary)] whitespace-nowrap">
                      {row.scenario}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-[var(--text-secondary)] whitespace-nowrap">
                      {row.salary}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-sky-300 whitespace-nowrap">
                      {row.employeePct}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-[var(--text-secondary)] whitespace-nowrap">
                      {row.employerMatch}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-[var(--text-secondary)] whitespace-nowrap">
                      {row.totalPersonalAndMatch}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-emerald-300 whitespace-nowrap">
                      +{row.employerMatchShare}
                    </td>
                    <td className="py-2 font-mono text-xs font-bold text-[var(--neon-cyan)] whitespace-nowrap">
                      {row.balanceAt65}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>
            IRS 401(k) contribution limits &amp; employer match rules to know
          </SectionTitle>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <strong>IRS employee deferral limits:</strong> Under age 50 cap is{" "}
              <code>${IRS_401K_LIMITS.year2026.under50.toLocaleString()}</code>{" "}
              in 2026 (<code>${IRS_401K_LIMITS.year2025.under50.toLocaleString()}</code>{" "}
              in 2025). Age 50+ catch-up raises the cap to{" "}
              <code>${IRS_401K_LIMITS.year2026.age50Plus.toLocaleString()}</code>,
              and SECURE 2.0 raises ages 60–63 to{" "}
              <code>${IRS_401K_LIMITS.year2026.age60To63.toLocaleString()}</code>.
            </li>
            <li>
              <strong>Never leave employer match behind:</strong>{" "}
              <code>Employer Match = min(Personal $, Salary × Match Cap %) × Match Rate %</code>.
              Contributing below the match salary cap forfeits immediate 50%–100%
              guaranteed return.
            </li>
            <li>
              <strong>Check vesting schedules &amp; true-up rules:</strong> Your
              own contributions are always 100% vested, while employer matches
              may vest over 3–6 years. Maxing out early in the year can also
              reduce per-paycheck matching unless your plan offers an employer
              true-up.
            </li>
            <li>
              <strong>Important disclaimer:</strong> For informational estimates
              only — not financial, tax, or retirement advice. Traditional 401(k)
              distributions are taxed as ordinary income in retirement, whereas
              Roth 401(k) contributions are made after-tax.
            </li>
          </ul>

          <SectionTitle>More free US retirement, investing &amp; personal finance calculators</SectionTitle>
          <p>
            Coordinating your workplace 401(k) with your full wealth plan?
            Compare tax-free compounding against a taxable brokerage on our{" "}
            <a href="/roth-ira-calculator" className={linkClass}>
              US Roth IRA Calculator
            </a>
            , track all assets and debts in one snapshot with the{" "}
            <a href="/net-worth-calculator" className={linkClass}>
              Personal Net Worth Calculator
            </a>
            , model inflation-adjusted 4% Rule retirement income on our{" "}
            <a href="/retirement-calculator" className={linkClass}>
              US Retirement Calculator
            </a>
            , stress-test 3 index fund return scenarios on the{" "}
            <a href="/investment-calculator" className={linkClass}>
              Investment Calculator
            </a>
            , grow a high-yield emergency fund on our{" "}
            <a href="/savings-calculator" className={linkClass}>
              High-Yield Savings Calculator
            </a>
            , split your monthly take-home pay with the{" "}
            <a href="/budget-calculator" className={linkClass}>
              50/30/20 Budget Calculator
            </a>
            , check real dollar purchasing power against US CPI history on our{" "}
            <a href="/inflation-calculator" className={linkClass}>
              US Inflation Calculator
            </a>
            , calculate Lean, Regular, and Fat early retirement ages on our{" "}
            <a href="/fire-calculator" className={linkClass}>
              US FIRE Calculator
            </a>
            , estimate 2026 federal investment taxes on the{" "}
            <a href="/capital-gains-tax-calculator" className={linkClass}>
              US Capital Gains Tax Calculator
            </a>
            , compare Snowball vs. Avalanche multi-debt payoff on our{" "}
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
      <FourOhOneKCalculatorApp />
    </GeneratorPageShell>
  );
}
