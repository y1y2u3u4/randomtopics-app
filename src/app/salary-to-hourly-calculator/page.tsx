/* eslint-disable @next/next/no-html-link-for-pages -- cross-tool links use native <a href> for full-document Mediavine navigation (PR #410) */
import type { Metadata } from "next";
import GeneratorPageShell, {
  SectionTitle,
  linkClass,
} from "@/components/generators/GeneratorPageShell";
import SalaryToHourlyCalculatorApp from "@/components/generators/SalaryToHourlyCalculatorApp";
import { SALARY_TO_HOURLY_REFERENCE_TABLE } from "@/lib/generators/salaryToHourlyCalculator";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/salary-to-hourly-calculator";
const UPDATED = "2026-12-14";
const TITLE = "Salary to Hourly Calculator — Annual ↔ Hourly Wage Table";
const DESCRIPTION =
  "Free bidirectional salary to hourly calculator: convert annual or hourly pay into Daily, Weekly, Biweekly, Semi-Monthly & Monthly + 1.5x overtime.";

const SOCIAL = generatorSocial({
  card: "random-number-generator",
  title: TITLE,
  description: DESCRIPTION,
  alt: "Bidirectional US Salary to Hourly Calculator — Convert annual salary or hourly wage into Hourly, Daily, Weekly, Biweekly, Semi-Monthly, Monthly, and Annual pay with custom hours/week, working weeks/year, and 1.5x overtime estimator",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "salary to hourly calculator",
    "annual salary to hourly wage",
    "hourly to salary calculator",
    "convert salary to hourly",
    "85000 a year is how much an hour",
    "120000 a year is how much an hour",
    "biweekly semi monthly pay breakdown",
    "1.5x overtime hourly rate calculator",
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
    question: "How do you convert an annual US salary to an hourly wage?",
    answer:
      "Divide your annual gross salary by your total working hours per year: Hourly Rate = Annual Salary ÷ (Hours/Week × Working Weeks/Year). On a standard full-time US schedule (40 hours/week × 52 weeks = 2,080 hours), $50,000/yr equals $24.04/hr, $85,000/yr equals $40.87/hr, and $120,000/yr equals $57.69/hr.",
  },
  {
    question: "How do I reverse-convert an hourly wage to an annual salary?",
    answer:
      "Type any hourly rate directly into the Hourly Wage box—the calculator switches direction automatically and multiplies Hourly Rate × Hours/Week × Working Weeks/Year. For example, $40/hr × 40 hrs/week × 52 weeks = $83,200/year, or $80,000/year if you work 50 weeks with 2 unpaid weeks off.",
  },
  {
    question: "How does deducting unpaid vacation weeks change my pay table?",
    answer:
      "Lowering Working Weeks per Year from 52 to 50 (2 unpaid weeks off) or 48 (4 unpaid weeks off) recalculates your exact total annual hours (2,000 or 1,920 hrs). For hourly workers and 1099 contractors, unpaid time off reduces annual income; for salaried employees, it reveals your higher effective hourly rate per actual worked hour.",
  },
  {
    question: "What is the difference between Biweekly and Semi-Monthly paychecks?",
    answer:
      "Biweekly pay divides annual pay across 26 paychecks per year (paid every two weeks, with two 3-paycheck months each year). Semi-monthly pay divides annual pay across 24 paychecks per year (paid twice a month, such as the 1st and 15th), making each semi-monthly paycheck about 8.33% larger than a biweekly check.",
  },
  {
    question: "How does the optional 1.5× overtime estimator work?",
    answer:
      "Under US FLSA rules, eligible non-exempt workers earn at least 1.5 times their regular hourly rate for overtime hours beyond 40/week. Toggle 'Include 1.5× Overtime Estimate' and enter your weekly overtime hours (such as +5h or +10h/wk) to see your extra weekly overtime pay, annual overtime total, and combined annual earnings.",
  },
  {
    question: "Are these salary-to-hourly results before or after US taxes?",
    answer:
      "All figures on this page represent gross pre-tax wages before federal income tax, state tax, Social Security, Medicare, or 401(k) deductions. To estimate net take-home pay per paycheck after 2025/2026 taxes, use our US Paycheck Calculator linked below.",
  },
];

export default function SalaryToHourlyCalculatorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="Salary to Hourly Calculator"
      heading={["Salary to Hourly", "Calculator"]}
      intro="Instantly convert between Annual Salary and Hourly Wage in either direction to view a complete 7-period US pay table (Hourly, Daily, Weekly, Biweekly, Semi-Monthly, Monthly, and Annual)—with custom weekly hours, unpaid vacation week deductions, and optional 1.5× overtime estimation."
      description={DESCRIPTION}
      updated={UPDATED}
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          Enter an <strong>Annual Salary</strong> or an{" "}
          <strong>Hourly Wage</strong> (bidirectional real-time sync)—or click a
          1-tap US preset (<strong>$50k</strong>, <strong>$85k</strong>, or{" "}
          <strong>$120k</strong>)—to calculate your complete{" "}
          <strong>
            Hourly, Daily, Weekly, Biweekly (26/yr), Semi-Monthly (24/yr),
            Monthly (12/yr), and Annual
          </strong>{" "}
          pay table. Customize <strong>Hours/Week</strong> (default 40h),{" "}
          <strong>Working Weeks/Year</strong> (52 weeks or deduct unpaid time
          off), toggle <strong>1.5× Overtime</strong>, and use 1-click{" "}
          <strong>Copy Summary</strong>.{" "}
          <strong>
            For informational estimates only — gross pre-tax wages only, not
            tax, legal, or financial advice.
          </strong>
        </>
      }
      related={[
        { href: "/hourly-to-salary-calculator", label: "Hourly to Salary Calculator (with 1.5× OT)" },
        { href: "/freelance-rate-calculator", label: "Freelance Hourly & Project Rate Calculator" },
        { href: "/self-employment-tax-calculator", label: "2026 US 1099 Self-Employment Tax Calculator" },
        { href: "/paycheck-calculator", label: "US Paycheck & Take-Home Pay Estimator" },
        { href: "/student-loan-calculator", label: "US Student Loan Calculator" },
        { href: "/budget-calculator", label: "50/30/20 Monthly Budget Calculator" },
        { href: "/salary-calculator", label: "Salary & PTO Paycheck Calculator" },
        { href: "/mortgage-calculator", label: "US Mortgage (PITI) Calculator" },
        { href: "/auto-loan-calculator", label: "US Auto Loan & Car Payment Calculator" },
        { href: "/credit-card-payoff-calculator", label: "Credit Card Payoff Calculator" },
        { href: "/", label: "Random Topic Generator" },
      ]}
      content={
        <>
          <SectionTitle>
            US Annual Salary to Hourly Quick Reference Chart ($35k–$200k · 2,080 hrs)
          </SectionTitle>
          <p>
            Based on a full-time US work year of{" "}
            <strong>40 hours/week × 52 weeks = 2,080 working hours</strong>{" "}
            (gross pre-tax), here is how common US salaries translate across
            hourly, 1.5× overtime, weekly, biweekly, semi-monthly, and monthly
            pay:
          </p>
          <div className="overflow-x-auto">
            <table
              className="w-full text-sm border-collapse"
              data-salary-to-hourly-reference-table
            >
              <thead>
                <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                  <th className="py-2 pr-3">Annual</th>
                  <th className="py-2 pr-3">Hourly</th>
                  <th className="py-2 pr-3">1.5× OT</th>
                  <th className="py-2 pr-3">Weekly</th>
                  <th className="py-2 pr-3">Biweekly</th>
                  <th className="py-2 pr-3">Semi-Mo</th>
                  <th className="py-2">Monthly</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06] tabular-nums">
                {SALARY_TO_HOURLY_REFERENCE_TABLE.map((row) => (
                  <tr key={row.annualLabel}>
                    <td className="py-2 pr-3 font-semibold text-[var(--text-primary)] whitespace-nowrap">
                      {row.annualLabel}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs font-bold text-[var(--neon-cyan)] whitespace-nowrap">
                      {row.hourly}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-emerald-300 whitespace-nowrap">
                      {row.overtime15x}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-[var(--text-secondary)] whitespace-nowrap">
                      {row.weekly}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-[var(--text-secondary)] whitespace-nowrap">
                      {row.biweekly}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-[var(--text-secondary)] whitespace-nowrap">
                      {row.semiMonthly}
                    </td>
                    <td className="py-2 font-mono text-xs text-amber-300 whitespace-nowrap">
                      {row.monthly}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>
            Exact salary-to-hourly formulas &amp; job offer comparison tips
          </SectionTitle>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <strong>Annual to Hourly:</strong>{" "}
              <code>Hourly = Annual Salary ÷ (Hours/Week × Working Weeks)</code>.
              At 40h × 52w (<code>2,080</code> hours), dividing by 2,000 is a
              fast mental shortcut (~4% high), while this calculator gives the
              exact cent.
            </li>
            <li>
              <strong>Hourly to Annual:</strong>{" "}
              <code>Annual = Hourly Wage × Hours/Week × Working Weeks</code>. If
              you are a W-2 hourly worker or 1099 contractor taking 2–4 weeks of
              unpaid leave, set Working Weeks to <code>50</code> or{" "}
              <code>48</code> for a realistic annual projection.
            </li>
            <li>
              <strong>Comparing salaried vs. hourly offers:</strong> Remember to
              factor in paid vacation, employer 401(k) match, health insurance
              subsidies, and whether a role is FLSA overtime-eligible (1.5× past
              40 hours/week).
            </li>
            <li>
              <strong>Important disclaimer:</strong> For informational estimates
              only — gross pre-tax wages only, not tax, legal, or financial
              advice.
            </li>
          </ul>

          <SectionTitle>More free US paycheck, loan &amp; budget calculators</SectionTitle>
          <p>
            Ready to convert your gross salary into real after-tax take-home pay?
            Model 2025/2026 federal tax brackets, FICA, state tax, and 401(k)
            deductions on our{" "}
            <a href="/paycheck-calculator" className={linkClass}>
              US Paycheck Calculator
            </a>
            , plan your monthly spending split on the{" "}
            <a href="/budget-calculator" className={linkClass}>
              50/30/20 Monthly Budget Calculator
            </a>
            , calculate student loan monthly payments and extra-payoff savings on
            our{" "}
            <a href="/student-loan-calculator" className={linkClass}>
              US Student Loan Calculator
            </a>
            , check car financing with trade-in tax credit on the{" "}
            <a href="/auto-loan-calculator" className={linkClass}>
              US Auto Loan Calculator
            </a>
            , test home affordability with PITI &amp; PMI on our{" "}
            <a href="/mortgage-calculator" className={linkClass}>
              US Mortgage Calculator
            </a>
            , plan high-APR card payoff on the{" "}
            <a href="/credit-card-payoff-calculator" className={linkClass}>
              Credit Card Payoff Calculator
            </a>
            , convert an hourly wage plus 1.5× overtime into annual pay on our{" "}
            <a href="/hourly-to-salary-calculator" className={linkClass}>
              Hourly to Salary Calculator
            </a>
            , reverse-calculate your 1099 consulting billable rate on the{" "}
            <a href="/freelance-rate-calculator" className={linkClass}>
              Freelance Rate Calculator
            </a>
            , estimate 2026 Schedule SE and quarterly 1040-ES taxes on our{" "}
            <a href="/self-employment-tax-calculator" className={linkClass}>
              Self-Employment Tax Calculator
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
      <SalaryToHourlyCalculatorApp />
    </GeneratorPageShell>
  );
}
