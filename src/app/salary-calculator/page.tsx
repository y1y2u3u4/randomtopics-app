import type { Metadata } from "next";
import Link from "next/link";
import GeneratorPageShell, {
  SectionTitle,
  linkClass,
} from "@/components/generators/GeneratorPageShell";
import SalaryCalculatorApp from "@/components/generators/SalaryCalculatorApp";
import { HOURLY_TO_ANNUAL_REFERENCE_TABLE } from "@/lib/generators/salaryCalculator";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/salary-calculator";
const UPDATED = "2026-12-13";
const TITLE = "Salary Calculator — Hourly to Annual & Paycheck Converter";
const DESCRIPTION =
  "Free US salary calculator: convert hourly, daily, weekly, bi-weekly, semi-monthly, monthly & annual pay (2,080 hrs), PTO adjusted & 1.5x overtime.";

const SOCIAL = generatorSocial({
  card: "random-number-generator",
  title: TITLE,
  description: DESCRIPTION,
  alt: "US Salary & Hourly Paycheck Converter — Convert hourly, daily, weekly, bi-weekly, semi-monthly, monthly, and annual pay with 2,080-hour accuracy, holiday & vacation adjustments, 1.5x overtime preview, and 1-click copy breakdown",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "salary calculator",
    "hourly to salary calculator",
    "annual to hourly calculator",
    "biweekly to annual salary",
    "2080 hours salary chart",
    "hourly wage to annual income",
    "overtime 1.5x pay calculator",
    "pto adjusted salary calculator",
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
    question: "How do you convert an hourly wage to an annual US salary?",
    answer:
      "For a standard full-time US schedule of 40 hours per week across 52 weeks (2,080 working hours per year), multiply your hourly rate by 2,080. For example, $25/hr × 2,080 = $52,000/year, and $50/hr × 2,080 = $104,000/year. To convert annual salary to hourly, divide by 2,080.",
  },
  {
    question: "What is the difference between Bi-Weekly and Semi-Monthly pay?",
    answer:
      "Bi-weekly pay means you receive a paycheck every two weeks—26 paychecks per year (including two months each year with three paychecks). Semi-monthly pay means you are paid twice a month (for example, on the 1st and 15th)—24 paychecks per year, making each semi-monthly paycheck slightly larger than a bi-weekly paycheck for the same annual salary.",
  },
  {
    question: "How does Holiday and Vacation Time-Off Adjustment work?",
    answer:
      "In Unpaid Time Off mode (ideal for hourly workers and contractors), taking holidays and vacation days reduces actual worked days from 260 (52 × 5) to (260 − days off), lowering adjusted annual and periodic earnings proportionally. Switch to Paid PTO (Effective) mode if you are salaried with paid time off to see your higher effective hourly rate per actual hour worked.",
  },
  {
    question: "How is US 1.5× Overtime pay calculated?",
    answer:
      "Under the US Fair Labor Standards Act (FLSA), eligible non-exempt employees earn at least 1.5 times their regular hourly rate for hours worked beyond 40 in a workweek. For instance, at $25/hr regular pay, your 1.5× overtime rate is $37.50/hr and 2.0× double-time is $50.00/hr.",
  },
  {
    question: "Do these figures include federal, state, or FICA taxes?",
    answer:
      "No. For informational estimates only — not financial or tax advice. All figures represent gross pre-tax wages before federal income tax, state/local tax, Social Security, Medicare, 401(k), or health insurance deductions.",
  },
  {
    question: "Is my compensation data private?",
    answer:
      "Yes. All 7-period salary conversions, PTO adjustments, and overtime calculations run 100% locally in your browser with no sign-up and no server uploads.",
  },
];

export default function SalaryCalculatorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="Salary Calculator"
      heading={["US Salary & Hourly", "Calculator"]}
      intro="Convert any pay rate—Hourly, Daily, Weekly, Bi-Weekly, Semi-Monthly, Monthly, or Annual—into all 7 pay periods side by side, with Unadjusted (52-week / 2,080-hour) vs. Holiday & Vacation Adjusted totals and a 1.5× FLSA overtime preview."
      description={DESCRIPTION}
      updated={UPDATED}
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          Enter any pay amount across <strong>Hourly</strong>,{" "}
          <strong>Daily</strong>, <strong>Weekly</strong>,{" "}
          <strong>Bi-Weekly (26/yr)</strong>,{" "}
          <strong>Semi-Monthly (24/yr)</strong>, <strong>Monthly (12/yr)</strong>
          , or <strong>Annual</strong>—or tap a 1-click preset (
          <strong>$25/hr</strong>, <strong>$50/hr</strong>,{" "}
          <strong>$75,000/yr</strong>, or <strong>$120,000/yr</strong>)—to see
          every period&apos;s <strong>Unadjusted (2,080 hrs)</strong> and{" "}
          <strong>Holiday/Vacation Adjusted</strong> income, plus your{" "}
          <strong>1.5× Overtime</strong> rate and 1-click Copy Breakdown.{" "}
          <strong>
            For informational estimates only — not financial or tax advice.
          </strong>
        </>
      }
      related={[
        { href: "/paycheck-calculator", label: "US Paycheck & Take-Home Pay Estimator" },
        { href: "/investment-calculator", label: "Investment & Index Fund Return Calculator" },
        { href: "/budget-calculator", label: "50/30/20 Monthly Budget Calculator" },
        { href: "/credit-card-payoff-calculator", label: "Credit Card Payoff Calculator" },
        { href: "/auto-loan-calculator", label: "US Auto Loan & Car Payment Calculator" },
        { href: "/savings-calculator", label: "High-Yield Savings Calculator" },
        { href: "/time-duration-calculator", label: "Time Duration & Work Hours Calculator" },
        { href: "/gpa-calculator", label: "College & High School GPA Calculator" },
        { href: "/discount-calculator", label: "Discount & Stackable Coupon Calculator" },
        { href: "/sales-tax-calculator", label: "US Sales Tax & Reverse Calculator" },
        { href: "/mortgage-calculator", label: "US Mortgage (PITI) Calculator" },
        { href: "/loan-calculator", label: "Loan & Amortization Calculator" },
        {
          href: "/compound-interest-calculator",
          label: "Compound Interest Calculator",
        },
        {
          href: "/percentage-calculator",
          label: "Percentage Calculator (5-in-1)",
        },
        { href: "/tip-calculator", label: "Tip & Bill Split Calculator" },
        { href: "/age-calculator", label: "Exact Age Calculator" },
        { href: "/", label: "Random Topic Generator" },
      ]}
      content={
        <>
          <SectionTitle>
            Hourly wage ($15–$100/hr) to annual salary quick reference chart
            (2,080 hrs)
          </SectionTitle>
          <p>
            Based on the standard full-time US work year of{" "}
            <strong>40 hours/week × 52 weeks = 2,080 hours</strong> (gross
            pre-tax, unadjusted for unpaid time off), here is how common hourly
            wages convert across weekly, bi-weekly, monthly, annual, and{" "}
            <strong>1.5× overtime</strong> rates:
          </p>
          <div className="overflow-x-auto">
            <table
              className="w-full text-sm border-collapse"
              data-salary-reference-table
            >
              <thead>
                <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                  <th className="py-2 pr-3">Hourly</th>
                  <th className="py-2 pr-3">1.5× Overtime</th>
                  <th className="py-2 pr-3">Weekly (40h)</th>
                  <th className="py-2 pr-3">Bi-Weekly</th>
                  <th className="py-2 pr-3">Monthly</th>
                  <th className="py-2">Annual (2,080h)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06] tabular-nums">
                {HOURLY_TO_ANNUAL_REFERENCE_TABLE.map((row) => (
                  <tr key={row.hourly}>
                    <td className="py-2 pr-3 font-semibold text-[var(--text-primary)] whitespace-nowrap">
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
                    <td className="py-2 pr-3 font-mono text-xs text-[var(--neon-cyan)] whitespace-nowrap">
                      {row.monthly}
                    </td>
                    <td className="py-2 font-mono text-xs font-semibold text-amber-300 whitespace-nowrap">
                      {row.annual}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>
            US paycheck conversion formulas &amp; PTO adjustment guide
          </SectionTitle>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <strong>Standard 2,080-hour rule:</strong>{" "}
              <code>Annual Salary = Hourly Rate × Hours/Week × 52</code>. With
              40 hours/week, <code>40 × 52 = 2,080</code> hours per year and{" "}
              <code>5 × 52 = 260</code> workdays per year.
            </li>
            <li>
              <strong>Bi-weekly vs. semi-monthly paychecks:</strong> Divide
              annual gross salary by <code>26</code> for bi-weekly paychecks or
              by <code>24</code> for semi-monthly paychecks—never confuse the
              two when budgeting rent or a mortgage.
            </li>
            <li>
              <strong>Holiday &amp; vacation adjustments:</strong> Subtracting
              10 US federal holidays plus 15 vacation days (25 days off) leaves{" "}
              <code>235 worked days</code> (<code>1,880 hours</code>). Unpaid
              hourly contractors see a <code>9.6%</code> reduction in annual
              earnings, whereas salaried employees with paid PTO earn a higher
              effective rate per worked hour.
            </li>
            <li>
              <strong>Important disclaimer:</strong> For informational estimates
              only — not financial or tax advice. Figures are gross pre-tax
              estimates and do not account for federal/state tax brackets, FICA
              withholding, or employer benefit deductions.
            </li>
          </ul>

          <SectionTitle>More free finance &amp; everyday calculators</SectionTitle>
          <p>
            Budgeting a home purchase from your new salary? Estimate full
            monthly PITI payments and PMI on our{" "}
            <Link
              prefetch={false}
              href="/mortgage-calculator"
              className={linkClass}
            >
              US Mortgage Calculator
            </Link>
            , model 401(k) and brokerage growth with the{" "}
            <Link
              prefetch={false}
              href="/compound-interest-calculator"
              className={linkClass}
            >
              Compound Interest Calculator
            </Link>
            , compare auto and personal loans on our{" "}
            <Link prefetch={false} href="/loan-calculator" className={linkClass}>
              Loan &amp; Amortization Calculator
            </Link>
            , calculate raise percentages and tax rates on the{" "}
            <Link
              prefetch={false}
              href="/percentage-calculator"
              className={linkClass}
            >
              Percentage Calculator
            </Link>
            , split group dinners on the{" "}
            <Link prefetch={false} href="/tip-calculator" className={linkClass}>
              Tip Calculator
            </Link>
            , calculate holiday sale prices and stackable coupons on our{" "}
            <Link prefetch={false} href="/discount-calculator" className={linkClass}>
              Discount Calculator
            </Link>
            , estimate US checkout tax or reverse pre-tax receipts on the{" "}
            <Link prefetch={false} href="/sales-tax-calculator" className={linkClass}>
              Sales Tax Calculator
            </Link>
            , track exact shift duration, break deductions, and decimal hours on our{" "}
            <Link prefetch={false} href="/time-duration-calculator" className={linkClass}>
              Time Duration Calculator
            </Link>
            , calculate college 4.0 and cumulative GPA on the{" "}
            <Link prefetch={false} href="/gpa-calculator" className={linkClass}>
              GPA Calculator
            </Link>
            , budget monthly car payments and trade-in tax savings on our{" "}
            <Link prefetch={false} href="/auto-loan-calculator" className={linkClass}>
              US Auto Loan Calculator
            </Link>
            , project high-yield emergency fund growth on the{" "}
            <Link prefetch={false} href="/savings-calculator" className={linkClass}>
              High-Yield Savings Calculator
            </Link>
            , turn your monthly or biweekly paycheck into a 50/30/20 plan on our{" "}
            <Link prefetch={false} href="/budget-calculator" className={linkClass}>
              Monthly Budget Calculator
            </Link>
            , see how fast extra payments clear card balances on the{" "}
            <Link prefetch={false} href="/credit-card-payoff-calculator" className={linkClass}>
              Credit Card Payoff Calculator
            </Link>
            , estimate net take-home pay after federal brackets, FICA, and 401(k) deductions on our{" "}
            <Link prefetch={false} href="/paycheck-calculator" className={linkClass}>
              US Paycheck Calculator
            </Link>
            , model index fund DCA compounding across 3 return scenarios on the{" "}
            <Link prefetch={false} href="/investment-calculator" className={linkClass}>
              Investment Calculator
            </Link>
            , or browse all free browser utilities on{" "}
            <Link prefetch={false} href="/" className={linkClass}>
              Random Topics
            </Link>
            .
          </p>
        </>
      }
    >
      <SalaryCalculatorApp />
    </GeneratorPageShell>
  );
}
