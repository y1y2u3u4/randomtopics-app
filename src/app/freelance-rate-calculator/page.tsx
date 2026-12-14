/* eslint-disable @next/next/no-html-link-for-pages -- cross-tool links use native <a href> for full-document Mediavine navigation (PR #410) */
import type { Metadata } from "next";
import GeneratorPageShell, {
  SectionTitle,
  linkClass,
} from "@/components/generators/GeneratorPageShell";
import FreelanceRateCalculatorApp from "@/components/generators/FreelanceRateCalculatorApp";
import { FREELANCE_RATE_BENCHMARK_TABLE } from "@/lib/generators/freelanceRateCalculator";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/freelance-rate-calculator";
const UPDATED = "2026-12-15";
const TITLE = "Freelance Rate Calculator — Hourly, Day & Project Pricing";
const DESCRIPTION =
  "Free US freelance rate calculator: reverse-calculate hourly, day, weekly & project rates from target take-home pay, expenses, taxes, PTO & billable hours.";

const SOCIAL = generatorSocial({
  card: "random-number-generator",
  title: TITLE,
  description: DESCRIPTION,
  alt: "US Freelance Rate Calculator — Reverse-calculate minimum suggested hourly rate, 8-hour day rate, weekly revenue target, and fixed-price project quotes from target after-tax annual income, business expenses, combined tax rate, PTO weeks, and weekly billable hours",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "freelance rate calculator",
    "freelance hourly rate calculator",
    "1099 consulting rate calculator",
    "freelance day rate calculator",
    "billable hours rate calculator",
    "freelance project pricing calculator",
    "contractor hourly rate calculator",
    "how much to charge as a freelancer",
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
    question: "How do you calculate a freelance hourly rate from a target take-home income?",
    answer:
      "First gross up your target after-tax annual income for taxes: Required Pre-Tax Profit = Target Net Income ÷ (1 − Tax Rate). Next add your annual deductible business expenses to find Required Gross Revenue. Finally, divide Required Gross Revenue by your real annual billable hours ((52 − PTO Weeks) × Weekly Billable Hours).",
  },
  {
    question: "Why shouldn't freelancers divide their annual salary goal by 2,080 hours?",
    answer:
      "A W-2 employee works roughly 2,080 hours/year with paid holidays, employer payroll taxes, health insurance, and zero unpaid sales or invoicing time. Solo freelancers typically spend 25%–45% of their week on lead generation, proposals, accounting, and client admin—leaving 22–30 billable hours/week across 46–48 working weeks (about 1,000–1,400 billable hours/year).",
  },
  {
    question: "What combined tax rate should US 1099 freelancers use?",
    answer:
      "Most full-time US freelancers set aside 25%–35% of net profit for combined federal income tax, state income tax, and the 15.3% IRS self-employment tax (Social Security + Medicare). Use our Self-Employment Tax Calculator linked below to compute your exact 2026 Schedule SE tax and quarterly 1040-ES payments.",
  },
  {
    question: "Why are business expenses added after grossing up for taxes?",
    answer:
      "On IRS Schedule C, legitimate business expenses (software, hardware, coworking, insurance, accounting, marketing) are deducted from gross revenue before income and self-employment taxes are calculated. That means you need to earn your expenses dollar-for-dollar, while your take-home profit must be grossed up by 1 ÷ (1 − Tax Rate).",
  },
  {
    question: "How should I turn my minimum hourly rate into a fixed project quote?",
    answer:
      "Estimate the total hours required for discovery, execution, revisions, and handoff, multiply by your minimum hourly rate, and add a 15%–25% scope buffer for unexpected client revisions or communication overhead. Fixed-price project quotes also reward you as you get faster.",
  },
  {
    question: "Are my freelance income goals and expenses stored anywhere?",
    answer:
      "No. Every rate calculation, project quote benchmark, billable-hour sensitivity scenario, and Copy Summary runs 100% locally in your browser with zero sign-up and zero data sent to any server.",
  },
];

export default function FreelanceRateCalculatorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="Freelance Rate Calculator"
      heading={["Freelance Hourly & Project Rate", "Calculator"]}
      intro="Work backward from your target after-tax annual income, annual business expenses, combined 1099 tax rate, paid vacation weeks, and realistic weekly billable hours to calculate your minimum hourly rate, 8-hour day rate, weekly target, and fixed-price project quotes."
      description={DESCRIPTION}
      updated={UPDATED}
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          Enter your <strong>Target After-Tax Annual Income</strong>,{" "}
          <strong>Annual Business Expenses</strong>,{" "}
          <strong>Combined Tax Rate %</strong>,{" "}
          <strong>Paid Vacation Weeks</strong>, and{" "}
          <strong>Weekly Billable Hours</strong>—or tap one of 3 role presets (
          <strong>Designer</strong>, <strong>Developer</strong>,{" "}
          <strong>Consultant</strong>)—to reverse-calculate your{" "}
          <strong>Minimum Suggested Hourly Rate</strong>,{" "}
          <strong>8-Hr Day Rate</strong>, <strong>Weekly &amp; Monthly Gross</strong>,{" "}
          <strong>Project Quote Benchmarks (+15% buffer)</strong>, and{" "}
          <strong>Copy Summary</strong>.{" "}
          <strong>
            For informational pricing &amp; tax estimates only — not CPA, legal,
            or financial advice.
          </strong>
        </>
      }
      related={[
        { href: "/self-employment-tax-calculator", label: "2026 US 1099 Self-Employment Tax Calculator" },
        { href: "/hourly-to-salary-calculator", label: "Hourly to Salary Calculator (with 1.5× OT)" },
        { href: "/salary-to-hourly-calculator", label: "Salary to Hourly Calculator" },
        { href: "/paycheck-calculator", label: "US Paycheck & Take-Home Pay Estimator" },
        { href: "/profit-margin-calculator", label: "Profit Margin & Target Price Calculator" },
        { href: "/capital-gains-tax-calculator", label: "2026 US Capital Gains Tax Calculator" },
        { href: "/budget-calculator", label: "50/30/20 Monthly Budget Calculator" },
        { href: "/", label: "Random Topic Generator" },
      ]}
      content={
        <>
          <SectionTitle>
            US Freelance Hourly &amp; Day Rate Benchmarks by Role
          </SectionTitle>
          <p>
            See how target after-tax income, deductible overhead, and realistic
            billable utilization translate into minimum US consulting rates (at
            28%–34% effective combined tax):
          </p>
          <div className="overflow-x-auto">
            <table
              className="w-full text-sm border-collapse"
              data-fr-benchmark-table
            >
              <thead>
                <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                  <th className="py-2 pr-3">Freelance Role</th>
                  <th className="py-2 pr-3">Target Net</th>
                  <th className="py-2 pr-3">Overhead</th>
                  <th className="py-2 pr-3">Billable Schedule</th>
                  <th className="py-2 pr-3">Min. Hourly</th>
                  <th className="py-2">8-Hr Day Rate</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06] tabular-nums">
                {FREELANCE_RATE_BENCHMARK_TABLE.map((row) => (
                  <tr key={row.role}>
                    <td className="py-2 pr-3 font-semibold text-[var(--text-primary)] whitespace-nowrap">
                      {row.role}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-emerald-300 whitespace-nowrap">
                      {row.targetNet}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-[var(--text-secondary)] whitespace-nowrap">
                      {row.expenses}
                    </td>
                    <td className="py-2 pr-3 text-xs text-[var(--text-secondary)] whitespace-nowrap">
                      {row.billableHrs}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs font-bold text-[var(--neon-cyan)] whitespace-nowrap">
                      {row.suggestedHourly}
                    </td>
                    <td className="py-2 font-mono text-xs text-amber-300 whitespace-nowrap">
                      {row.dayRate8h}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>
            Exact Freelance Pricing Formulas &amp; Rate-Setting Rules
          </SectionTitle>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <strong>Required Pre-Tax Net Profit:</strong>{" "}
              <code>Pre-Tax Profit = Target After-Tax Income ÷ (1 − Combined Tax Rate)</code>.
            </li>
            <li>
              <strong>Required Gross Annual Revenue:</strong>{" "}
              <code>Gross Revenue = Pre-Tax Profit + Annual Business Expenses</code>{" "}
              (because Schedule C expenses are deducted before taxes).
            </li>
            <li>
              <strong>Annual Billable Hours:</strong>{" "}
              <code>Billable Hours = (52 − Paid Vacation Weeks) × Weekly Billable Hours</code>.
            </li>
            <li>
              <strong>Minimum Hourly &amp; Day Rate:</strong>{" "}
              <code>Hourly = Gross Revenue ÷ Billable Hours</code>, and a standard
              client full-day quote equals <code>Hourly × 8</code>.
            </li>
            <li>
              <strong>Important disclaimer:</strong> For informational pricing
              &amp; tax estimates only — not CPA, legal, or financial advice.
            </li>
          </ul>

          <SectionTitle>More free US 1099 tax, salary &amp; business calculators</SectionTitle>
          <p>
            Dial in your exact 1099 tax set-aside with our{" "}
            <a href="/self-employment-tax-calculator" className={linkClass}>
              2026 US Self-Employment Tax Calculator
            </a>
            , convert an hourly contractor offer into equivalent annual pay on the{" "}
            <a href="/hourly-to-salary-calculator" className={linkClass}>
              Hourly to Salary Calculator
            </a>
            , compare against a full-time W-2 offer with our{" "}
            <a href="/salary-to-hourly-calculator" className={linkClass}>
              Salary to Hourly Calculator
            </a>{" "}
            and{" "}
            <a href="/paycheck-calculator" className={linkClass}>
              US Paycheck Calculator
            </a>
            , estimate investment sale taxes on the{" "}
            <a href="/capital-gains-tax-calculator" className={linkClass}>
              2026 Capital Gains Tax Calculator
            </a>
            , price agency or productized deliverables with our{" "}
            <a href="/profit-margin-calculator" className={linkClass}>
              Profit Margin Calculator
            </a>
            , organize monthly personal cash flow on the{" "}
            <a href="/budget-calculator" className={linkClass}>
              50/30/20 Budget Calculator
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
      <FreelanceRateCalculatorApp />
    </GeneratorPageShell>
  );
}
