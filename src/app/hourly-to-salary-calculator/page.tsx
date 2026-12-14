/* eslint-disable @next/next/no-html-link-for-pages -- cross-tool links use native <a href> for full-document Mediavine navigation (PR #410) */
import type { Metadata } from "next";
import GeneratorPageShell, {
  SectionTitle,
  linkClass,
} from "@/components/generators/GeneratorPageShell";
import HourlyToSalaryCalculatorApp from "@/components/generators/HourlyToSalaryCalculatorApp";
import { HOURLY_TO_SALARY_REFERENCE_TABLE } from "@/lib/generators/hourlyToSalaryCalculator";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/hourly-to-salary-calculator";
const UPDATED = "2026-12-15";
const TITLE = "Hourly to Salary Calculator — Annual, Monthly & 1.5x OT";
const DESCRIPTION =
  "Free hourly to salary calculator: convert hourly wage into Annual, Monthly, Biweekly, Weekly & Daily gross + after-tax pay with 1.5x overtime & 3 presets.";

const SOCIAL = generatorSocial({
  card: "random-number-generator",
  title: TITLE,
  description: DESCRIPTION,
  alt: "Hourly to Salary Calculator — Convert any US hourly wage, weekly hours, working weeks per year, and optional 1.5x weekly overtime hours into Annual, Monthly, Biweekly, Weekly, and Daily gross and estimated after-tax pay with $20/hr, $35/hr, and $65/hr presets",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "hourly to salary calculator",
    "hourly wage to annual salary",
    "20 an hour is how much a year",
    "35 an hour is how much a year",
    "65 an hour is how much a year",
    "hourly to monthly pay calculator",
    "overtime 1.5x annual salary calculator",
    "hourly to biweekly paycheck calculator",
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
    question: "How do you convert an hourly wage to an annual salary?",
    answer:
      "Multiply your hourly rate by your regular hours per week and your working weeks per year: Annual Salary = Hourly Wage × Hours/Week × Weeks/Year. At a standard full-time US schedule (40 hours/week × 52 weeks = 2,080 hours), $20/hr equals $41,600/year, $35/hr equals $72,800/year, and $65/hr equals $135,200/year.",
  },
  {
    question: "How does weekly 1.5× overtime boost my annual salary?",
    answer:
      "Each overtime hour earns 1.5 times your base hourly rate under US FLSA rules. For example, at $35/hr (overtime rate $52.50/hr), adding just 5 hours of weekly overtime across 52 weeks adds $13,650/year—raising gross annual earnings from $72,800 to $86,450.",
  },
  {
    question: "How is this different from the Salary to Hourly Calculator?",
    answer:
      "This page is purpose-built for hourly employees, shift workers, and contractors starting from an hourly wage—featuring quick $20/hr, $35/hr, and $65/hr presets, 1.5× weekly overtime modeling, and a live Gross vs. Estimated After-Tax table. If you already have an annual salary offer and want to find its hourly equivalent, use our Salary to Hourly Calculator linked below.",
  },
  {
    question: "What if I take unpaid vacation or seasonal weeks off?",
    answer:
      "Lower Working Weeks per Year from 52 to 50 (2 unpaid weeks off) or 48 (4 unpaid weeks off). The calculator immediately adjusts your total annual working hours (2,000 or 1,920 hrs) and recalculates Annual, Monthly, and Biweekly averages accordingly.",
  },
  {
    question: "How accurate is the after-tax reference column?",
    answer:
      "The after-tax column applies your chosen flat effective combined tax rate (federal + FICA + state, default 22%) for instant take-home comparison while tweaking hours or overtime. For exact 2025/2026 progressive federal brackets, 401(k), and Health/FSA deductions, use our US Paycheck Calculator.",
  },
  {
    question: "Is my hourly pay or schedule saved on any server?",
    answer:
      "No. Every hourly-to-salary conversion, overtime projection, after-tax estimate, and Copy Summary runs 100% locally in your browser with zero sign-up.",
  },
];

export default function HourlyToSalaryCalculatorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="Hourly to Salary Calculator"
      heading={["Hourly to Annual Salary", "Calculator"]}
      intro="Turn any hourly wage, weekly schedule, working weeks per year, and optional 1.5× weekly overtime hours into exact Annual, Monthly, Biweekly, Weekly, and Daily pay—side-by-side with an instant after-tax take-home reference."
      description={DESCRIPTION}
      updated={UPDATED}
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          Enter your <strong>Hourly Wage ($/hr)</strong>,{" "}
          <strong>Regular Hours/Week</strong>,{" "}
          <strong>Working Weeks/Year</strong>, optional{" "}
          <strong>1.5× Weekly Overtime Hours</strong>, and{" "}
          <strong>Estimated Tax Rate %</strong>—or click a 1-tap US preset (
          <strong>$20/hr</strong>, <strong>$35/hr</strong>, or{" "}
          <strong>$65/hr</strong>)—to compute{" "}
          <strong>Annual, Monthly, Biweekly, Weekly, and Daily</strong> gross
          and estimated after-tax income, plus 1-click{" "}
          <strong>Copy Summary</strong>. Starting from an annual salary instead?
          Jump to our{" "}
          <a href="/salary-to-hourly-calculator" className={linkClass}>
            Salary to Hourly Calculator
          </a>
          .{" "}
          <strong>
            For informational estimates only — not payroll, tax, or financial
            advice.
          </strong>
        </>
      }
      related={[
        { href: "/salary-to-hourly-calculator", label: "Salary to Hourly Calculator (Reverse Mode)" },
        { href: "/paycheck-calculator", label: "US Paycheck & Take-Home Pay Estimator" },
        { href: "/freelance-rate-calculator", label: "Freelance Hourly & Project Rate Calculator" },
        { href: "/self-employment-tax-calculator", label: "2026 US 1099 Self-Employment Tax Calculator" },
        { href: "/budget-calculator", label: "50/30/20 Monthly Budget Calculator" },
        { href: "/profit-margin-calculator", label: "Profit Margin & Pricing Calculator" },
        { href: "/capital-gains-tax-calculator", label: "2026 US Capital Gains Tax Calculator" },
        { href: "/", label: "Random Topic Generator" },
      ]}
      content={
        <>
          <SectionTitle>
            US Hourly Wage to Annual Salary Chart ($15/hr–$100/hr · 40h × 52 wks)
          </SectionTitle>
          <p>
            Based on <strong>2,080 regular working hours/year</strong> (40
            hrs/week × 52 weeks, 0 overtime), here is how common US hourly wages
            translate into weekly, biweekly, monthly, annual gross, and
            estimated net pay (at 22% effective tax):
          </p>
          <div className="overflow-x-auto">
            <table
              className="w-full text-sm border-collapse"
              data-hts-reference-table
            >
              <thead>
                <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                  <th className="py-2 pr-3">Hourly</th>
                  <th className="py-2 pr-3">1.5× OT</th>
                  <th className="py-2 pr-3">Weekly</th>
                  <th className="py-2 pr-3">Biweekly</th>
                  <th className="py-2 pr-3">Monthly</th>
                  <th className="py-2 pr-3">Annual Gross</th>
                  <th className="py-2">Est. Net (22%)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06] tabular-nums">
                {HOURLY_TO_SALARY_REFERENCE_TABLE.map((row) => (
                  <tr key={row.hourlyLabel}>
                    <td className="py-2 pr-3 font-semibold text-[var(--text-primary)] whitespace-nowrap">
                      {row.hourlyLabel}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-amber-300 whitespace-nowrap">
                      {row.overtime15x}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-[var(--text-secondary)] whitespace-nowrap">
                      {row.weekly}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-[var(--text-secondary)] whitespace-nowrap">
                      {row.biweekly}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-[var(--text-secondary)] whitespace-nowrap">
                      {row.monthly}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs font-bold text-[var(--neon-cyan)] whitespace-nowrap">
                      {row.annualGross}
                    </td>
                    <td className="py-2 font-mono text-xs text-emerald-300 whitespace-nowrap">
                      {row.annualNet22}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>
            Exact Hourly-to-Salary Formulas &amp; Fast Mental Math
          </SectionTitle>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <strong>Base Annual Gross:</strong>{" "}
              <code>Annual = Hourly Wage × Hours/Week × Working Weeks/Year</code>.
              Quick mental rule for full-time (2,080 hrs): double the hourly
              wage and add three zeros (e.g. <code>$35/hr ≈ $70,000+</code>;
              exact is <code>$72,800</code>).
            </li>
            <li>
              <strong>1.5× Overtime Addition:</strong>{" "}
              <code>Annual OT = (Hourly Wage × 1.5) × Weekly OT Hours × Working Weeks</code>.
            </li>
            <li>
              <strong>Biweekly vs. Monthly Checks:</strong>{" "}
              <code>Biweekly = Annual ÷ 26</code> and{" "}
              <code>Monthly = Annual ÷ 12</code>.
            </li>
            <li>
              <strong>Important disclaimer:</strong> For informational estimates
              only — after-tax figures use your chosen flat effective rate and
              are not official payroll, tax, or legal advice.
            </li>
          </ul>

          <SectionTitle>More free US salary, 1099 freelance &amp; tax calculators</SectionTitle>
          <p>
            Need to convert the opposite direction—from an annual job offer back
            to hourly pay? Open our{" "}
            <a href="/salary-to-hourly-calculator" className={linkClass}>
              Salary to Hourly Calculator
            </a>
            , model exact 2025/2026 federal tax brackets, FICA, state tax, and
            401(k) deductions on the{" "}
            <a href="/paycheck-calculator" className={linkClass}>
              US Paycheck Calculator
            </a>
            , calculate what to bill as an independent contractor on our{" "}
            <a href="/freelance-rate-calculator" className={linkClass}>
              Freelance Rate Calculator
            </a>
            , estimate 2026 Schedule SE &amp; quarterly 1040-ES taxes on the{" "}
            <a href="/self-employment-tax-calculator" className={linkClass}>
              2026 Self-Employment Tax Calculator
            </a>
            , check investment capital gains taxes on our{" "}
            <a href="/capital-gains-tax-calculator" className={linkClass}>
              Capital Gains Tax Calculator
            </a>
            , price products or services on the{" "}
            <a href="/profit-margin-calculator" className={linkClass}>
              Profit Margin Calculator
            </a>
            , split take-home pay into Needs, Wants, and Savings on our{" "}
            <a href="/budget-calculator" className={linkClass}>
              50/30/20 Budget Calculator
            </a>
            , or browse all free browser utilities on{" "}
            <a href="/" className={linkClass}>
              Random Topics
            </a>
            .
          </p>
        </>
      }
    >
      <HourlyToSalaryCalculatorApp />
    </GeneratorPageShell>
  );
}
