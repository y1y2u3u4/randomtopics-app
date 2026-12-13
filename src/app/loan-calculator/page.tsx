import type { Metadata } from "next";
import Link from "next/link";
import GeneratorPageShell, {
  SectionTitle,
  linkClass,
} from "@/components/generators/GeneratorPageShell";
import LoanCalculatorApp from "@/components/generators/LoanCalculatorApp";
import { LOAN_RATE_REFERENCE_TABLE } from "@/lib/generators/loanCalculator";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/loan-calculator";
const UPDATED = "2026-12-13";
const TITLE = "Loan Calculator — Payment, Extra Payoff & Amortization";
const DESCRIPTION =
  "Free loan & mortgage payment calculator: compute monthly payment, total interest, extra-payment savings, yearly/monthly amortization & CSV export.";

const SOCIAL = generatorSocial({
  card: "random-number-generator",
  title: TITLE,
  description: DESCRIPTION,
  alt: "Loan Payment and Amortization Calculator — Free mortgage, auto, and personal loan calculator with extra monthly payment interest savings, months shaved off, SVG principal vs interest bar, yearly and monthly amortization schedule, and CSV export",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "loan calculator",
    "loan payment calculator",
    "amortization calculator",
    "mortgage payment calculator",
    "auto loan calculator",
    "personal loan calculator",
    "extra monthly payment calculator",
    "loan payoff calculator",
    "amortization schedule csv",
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
    question: "How is a fixed-rate monthly loan payment calculated?",
    answer:
      "A fixed-rate amortizing loan uses the standard formula M = P × [i(1 + i)^n] / [(1 + i)^n − 1], where P is the loan principal, i is the monthly interest rate (Annual APR ÷ 12), and n is the total number of monthly payments. When the interest rate is 0%, the monthly payment is simply P ÷ n with $0 total interest.",
  },
  {
    question: "How does an Extra Monthly Payment save interest and shorten my loan?",
    answer:
      "Every extra dollar paid above your scheduled monthly payment goes 100% toward reducing principal (assuming your lender applies overpayments to principal with no prepayment penalty). Lowering principal early reduces the interest charged in every remaining month, creating a compounding payoff effect that can save tens of thousands of dollars and shave years off a 30-year mortgage.",
  },
  {
    question: "What is the difference between Yearly and Monthly amortization tables?",
    answer:
      "The Yearly view rolls each 12-month period into one concise row so you can scan a 15- or 30-year loan at a glance, while the Monthly view lists every individual payment showing exactly how principal gradually replaces interest over time. Both views can be exported directly as a CSV spreadsheet.",
  },
  {
    question: "Can I use this for auto loans, personal loans, and mortgages?",
    answer:
      "Yes. Use the 1-click presets for 3-Yr Auto, 5-Yr Personal, 15-Yr Mortgage, and 30-Yr Mortgage—or enter any custom Loan Amount, APR, and Term in either Years or Months (up to 50 years / 600 months).",
  },
  {
    question: "Does the monthly payment include property taxes, insurance, or PMI?",
    answer:
      "No. For informational estimates only — not financial advice. This calculator computes principal and interest (P&I) only and excludes property taxes, homeowners insurance, PMI, HOA dues, or lender closing fees.",
  },
  {
    question: "Is my loan data private?",
    answer:
      "Yes. Every amortization schedule, extra-payment comparison, SVG proportion bar, and CSV download runs 100% locally in your browser with no sign-up and no server uploads.",
  },
];

export default function LoanCalculatorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="Loan Calculator"
      heading={["Loan & Amortization", "Calculator"]}
      intro="Calculate exact monthly payments, total interest, total loan cost, and extra-payment payoff savings for auto loans, personal loans, and 15- or 30-year mortgages—with Yearly/Monthly amortization tables and CSV export."
      description={DESCRIPTION}
      updated={UPDATED}
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          Enter your <strong>Loan Amount ($)</strong>,{" "}
          <strong>Annual Interest Rate (APR %)</strong>, and{" "}
          <strong>Loan Term (Years or Months)</strong>—or tap a quick preset (
          <strong>3-Yr Auto</strong>, <strong>5-Yr Personal</strong>,{" "}
          <strong>15-Yr Mortgage</strong>, or <strong>30-Yr Mortgage</strong>
          )—to see your exact <strong>Monthly Payment</strong>,{" "}
          <strong>Total Interest Paid</strong>, <strong>Total Cost</strong>, and
          a <strong>Principal vs. Interest SVG bar</strong>. Add an{" "}
          <strong>Optional Extra Monthly Payment</strong> to highlight exact{" "}
          <strong>Interest Saved &amp; Months Shaved Off</strong>, switch
          between <strong>Yearly</strong> and <strong>Monthly</strong>{" "}
          amortization tables, and export CSV in one click.{" "}
          <strong>For informational estimates only — not financial advice.</strong>
        </>
      }
      related={[
        { href: "/credit-card-payoff-calculator", label: "Credit Card Payoff Calculator" },
        { href: "/budget-calculator", label: "50/30/20 Monthly Budget Calculator" },
        { href: "/auto-loan-calculator", label: "US Auto Loan & Car Payment Calculator" },
        { href: "/savings-calculator", label: "High-Yield Savings Calculator" },
        { href: "/discount-calculator", label: "Discount & Stackable Coupon Calculator" },
        { href: "/sales-tax-calculator", label: "US Sales Tax & Reverse Calculator" },
        { href: "/mortgage-calculator", label: "US Mortgage (PITI) Calculator" },
        { href: "/salary-calculator", label: "Salary & Hourly Paycheck Calculator" },
        {
          href: "/compound-interest-calculator",
          label: "Compound Interest Calculator",
        },
        { href: "/percentage-calculator", label: "Percentage Calculator (5-in-1)" },
        { href: "/tip-calculator", label: "Tip & Bill Split Calculator" },
        { href: "/age-calculator", label: "Exact Age Calculator" },
        { href: "/bmi-calculator", label: "Adult BMI Calculator" },
        { href: "/character-counter", label: "Character Counter" },
        { href: "/", label: "Random Topic Generator" },
      ]}
      content={
        <>
          <SectionTitle>
            Loan interest rate &amp; monthly payment quick reference table
          </SectionTitle>
          <p>
            Use this benchmark table to compare fixed-rate principal &amp;
            interest payments across common US interest rates—shown per{" "}
            <strong>$10,000 borrowed</strong> for 3-year and 5-year auto or
            personal loans, and per <strong>$100,000 borrowed</strong> for
            15-year and 30-year mortgages:
          </p>
          <div className="overflow-x-auto">
            <table
              className="w-full text-sm border-collapse"
              data-loan-rate-table
            >
              <thead>
                <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                  <th className="py-2 pr-3">APR</th>
                  <th className="py-2 pr-3">3-Yr (per $10k)</th>
                  <th className="py-2 pr-3">5-Yr (per $10k)</th>
                  <th className="py-2 pr-3">15-Yr (per $100k)</th>
                  <th className="py-2">30-Yr (per $100k)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06] tabular-nums">
                {LOAN_RATE_REFERENCE_TABLE.map((row) => (
                  <tr key={row.aprLabel}>
                    <td className="py-2 pr-3 font-semibold text-[var(--text-primary)] whitespace-nowrap">
                      {row.aprLabel}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-[var(--text-secondary)] whitespace-nowrap">
                      {row.monthly3YrPer10k}/mo
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-[var(--text-secondary)] whitespace-nowrap">
                      {row.monthly5YrPer10k}/mo
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-[var(--neon-cyan)] whitespace-nowrap">
                      {row.monthly15YrPer100k}/mo
                    </td>
                    <td className="py-2 font-mono text-xs font-semibold text-amber-300 whitespace-nowrap">
                      {row.monthly30YrPer100k}/mo
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>
            Amortization formula &amp; extra-payment payoff strategy
          </SectionTitle>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <strong>Standard monthly payment formula:</strong>{" "}
              <code>M = P × [i(1 + i)^n] ÷ [(1 + i)^n − 1]</code> where{" "}
              <code>i = APR ÷ 12</code> and <code>n</code> is total months. For
              a <code>0% APR</code> promotional loan,{" "}
              <code>M = P ÷ n</code> with zero interest.
            </li>
            <li>
              <strong>Why early years are interest-heavy:</strong> Because
              monthly interest equals <code>Remaining Balance × (APR ÷ 12)</code>
              , the first years of a 30-year mortgage go predominantly toward
              interest while later payments go predominantly toward principal.
            </li>
            <li>
              <strong>Power of extra principal payments:</strong> Adding even{" "}
              <code>+$200</code> to <code>+$500</code> per month toward
              principal directly shrinks the balance that generates future
              interest, cutting years off your payoff date. Always confirm with
              your lender that extra payments are applied to principal and that
              your loan carries no prepayment penalty.
            </li>
            <li>
              <strong>Important financial disclaimer:</strong> For informational
              estimates only — not financial advice. Always review your official
              Loan Estimate and Closing Disclosure from a licensed lender before
              making borrowing decisions.
            </li>
          </ul>

          <SectionTitle>More free finance &amp; everyday calculators</SectionTitle>
          <p>
            Deciding whether to invest spare cash or pay off your loan early?
            Project investment growth on our{" "}
            <Link
              prefetch={false}
              href="/compound-interest-calculator"
              className={linkClass}
            >
              Compound Interest Calculator
            </Link>
            , estimate full US homeownership costs including property taxes,
            homeowners insurance, HOA, and PMI on our{" "}
            <Link
              prefetch={false}
              href="/mortgage-calculator"
              className={linkClass}
            >
              US Mortgage (PITI) Calculator
            </Link>
            , convert hourly wages or annual salaries across all 7 pay periods
            on the{" "}
            <Link prefetch={false} href="/salary-calculator" className={linkClass}>
              Salary Calculator
            </Link>
            , calculate percentage changes, discounts, and sales tax with the{" "}
            <Link
              prefetch={false}
              href="/percentage-calculator"
              className={linkClass}
            >
              Percentage Calculator
            </Link>
            , split restaurant tabs pre-tax with our{" "}
            <Link prefetch={false} href="/tip-calculator" className={linkClass}>
              Tip Calculator
            </Link>
            , stack % off and extra clearance coupons on our{" "}
            <Link prefetch={false} href="/discount-calculator" className={linkClass}>
              Discount Calculator
            </Link>
            , add or reverse US state sales tax with the{" "}
            <Link prefetch={false} href="/sales-tax-calculator" className={linkClass}>
              Sales Tax Calculator
            </Link>
            , model car payments with trade-in sales tax credit on our{" "}
            <Link prefetch={false} href="/auto-loan-calculator" className={linkClass}>
              US Auto Loan Calculator
            </Link>
            , project high-yield APY goals on the{" "}
            <Link prefetch={false} href="/savings-calculator" className={linkClass}>
              Savings Calculator
            </Link>
            , calculate exact age and payoff year milestones on the{" "}
            <Link prefetch={false} href="/age-calculator" className={linkClass}>
              Exact Age Calculator
            </Link>
            , check adult Body Mass Index on our{" "}
            <Link prefetch={false} href="/bmi-calculator" className={linkClass}>
              BMI Calculator
            </Link>
            , compare high-APR payoff timelines and +$50/+$100 savings on our{" "}
            <Link prefetch={false} href="/credit-card-payoff-calculator" className={linkClass}>
              Credit Card Payoff Calculator
            </Link>
            , map monthly take-home cash flow on the{" "}
            <Link prefetch={false} href="/budget-calculator" className={linkClass}>
              50/30/20 Budget Calculator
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
      <LoanCalculatorApp />
    </GeneratorPageShell>
  );
}
