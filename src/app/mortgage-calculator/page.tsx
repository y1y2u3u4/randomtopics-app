import type { Metadata } from "next";
import Link from "next/link";
import GeneratorPageShell, {
  SectionTitle,
  linkClass,
} from "@/components/generators/GeneratorPageShell";
import MortgageCalculatorApp from "@/components/generators/MortgageCalculatorApp";
import { MORTGAGE_TERM_COMPARISON_TABLE } from "@/lib/generators/mortgageCalculator";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/mortgage-calculator";
const UPDATED = "2026-12-13";
const TITLE = "Mortgage Calculator — Monthly PITI, PMI & Amortization";
const DESCRIPTION =
  "Free US mortgage calculator with full PITI breakdown (principal, interest, taxes, insurance, HOA & auto PMI), SVG bar, amortization & CSV export.";

const SOCIAL = generatorSocial({
  card: "random-number-generator",
  title: TITLE,
  description: DESCRIPTION,
  alt: "US Mortgage Calculator (PITI) — Free monthly home payment estimator with Principal & Interest, Property Tax, Homeowners Insurance, HOA, automatic PMI under 20% down, SVG breakdown bar, yearly amortization table, and CSV export",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "mortgage calculator",
    "piti mortgage calculator",
    "home mortgage payment calculator",
    "mortgage calculator with taxes and insurance",
    "mortgage calculator with pmi",
    "30 year vs 15 year mortgage calculator",
    "mortgage amortization schedule csv",
    "us house payment calculator",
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
    question: "What does PITI stand for in a US mortgage payment?",
    answer:
      "PITI stands for Principal, Interest, Taxes (annual property tax divided by 12), and Insurance (annual homeowners insurance divided by 12). When applicable, lenders and homeowners also budget for Monthly HOA dues and Private Mortgage Insurance (PMI) if the down payment is below 20%.",
  },
  {
    question: "When is PMI required on a conventional US mortgage?",
    answer:
      "Conventional lenders typically require Private Mortgage Insurance (PMI) whenever your down payment is under 20% of the home purchase price (a loan-to-value ratio above 80%). This calculator automatically estimates PMI (~0.80%/yr of the loan amount) when your down payment is below 20% and shows roughly when your balance reaches 80% LTV.",
  },
  {
    question: "How much can a 15-year mortgage save compared to a 30-year mortgage?",
    answer:
      "On a $450,000 home with 20% down ($360,000 loan) at 6.5% APR, a 30-year fixed loan costs $2,275.44/mo in P&I and $459,160 in total interest, while a 15-year fixed loan at 6.5% costs $3,135.99/mo in P&I and $204,478 in total interest—saving over $254,000 in lifetime interest.",
  },
  {
    question: "Should I enter Property Tax as a dollar amount or percentage?",
    answer:
      "Either works—toggle between %/yr (US national average is roughly 1.1% of home value, ranging from ~0.3% in Hawaii to >2.0% in New Jersey and Illinois) or enter the exact annual $/yr figure from your listing or county assessor.",
  },
  {
    question: "Are these mortgage calculations binding lender quotes?",
    answer:
      "No. For informational estimates only — not financial or tax advice. Actual interest rates, PMI pricing, property tax assessments, escrow reserves, and closing costs depend on your credit profile, lender, and county.",
  },
  {
    question: "Is my home price and down payment data private?",
    answer:
      "Yes. Every PITI breakdown, SVG composition bar, amortization schedule, and CSV download runs 100% locally in your browser with no sign-up and no server uploads.",
  },
];

export default function MortgageCalculatorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="Mortgage Calculator"
      heading={["US Mortgage (PITI)", "Calculator"]}
      intro="Estimate your full monthly US home payment—Principal & Interest, Property Tax, Homeowners Insurance, HOA dues, and automatic PMI under 20% down—with an interactive PITI composition bar, yearly amortization table, and 1-click CSV export."
      description={DESCRIPTION}
      updated={UPDATED}
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          Enter your <strong>Home Price</strong>, synced{" "}
          <strong>Down Payment ($ or %)</strong>,{" "}
          <strong>Loan Term (30-, 20-, or 15-Year Fixed)</strong>,{" "}
          <strong>Interest Rate (%)</strong>,{" "}
          <strong>Property Tax ($ or %)</strong>,{" "}
          <strong>Homeowners Insurance</strong>, and <strong>Monthly HOA</strong>
          —or tap a 1-click scenario (<strong>Starter Home $350k</strong>,{" "}
          <strong>Median US Home $450k (20% Down)</strong>, or{" "}
          <strong>15-Year Refinance $400k</strong>)—to calculate your exact{" "}
          <strong>Total Monthly Payment (PITI)</strong>, automatic{" "}
          <strong>PMI under 20% down</strong>, SVG breakdown bar, yearly
          amortization table, and CSV export.{" "}
          <strong>
            For informational estimates only — not financial or tax advice.
          </strong>
        </>
      }
      related={[
        { href: "/home-affordability-calculator", label: "US Home Affordability (28/36 DTI) Calculator" },
        { href: "/refinance-calculator", label: "US Mortgage Refinance Calculator" },
        { href: "/rental-property-calculator", label: "US Rental Property Cash Flow Calculator" },
        { href: "/heloc-calculator", label: "US HELOC (Home Equity) Calculator" },
        { href: "/down-payment-calculator", label: "US Home Down Payment Calculator" },
        { href: "/apr-calculator", label: "True APR & Loan Fee Calculator" },
        { href: "/rent-vs-buy-calculator", label: "US Rent vs. Buy Calculator" },
        { href: "/cd-calculator", label: "US CD (Certificate of Deposit) Calculator" },
        { href: "/inflation-calculator", label: "US Inflation & Purchasing Power Calculator" },
        { href: "/student-loan-calculator", label: "US Student Loan Calculator" },
        { href: "/salary-to-hourly-calculator", label: "Salary to Hourly Calculator" },
        { href: "/auto-loan-calculator", label: "US Auto Loan & Car Payment Calculator" },
        { href: "/savings-calculator", label: "High-Yield Savings Calculator" },
        { href: "/discount-calculator", label: "Discount & Stackable Coupon Calculator" },
        { href: "/sales-tax-calculator", label: "US Sales Tax & Reverse Calculator" },
        { href: "/loan-calculator", label: "Loan & Amortization Calculator" },
        {
          href: "/salary-calculator",
          label: "Salary & Hourly Paycheck Calculator",
        },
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
            15-Year vs. 30-Year Fixed mortgage comparison table ($450k home, 20%
            down)
          </SectionTitle>
          <p>
            Comparing a <strong>15-year</strong> and <strong>30-year</strong>{" "}
            fixed mortgage on a <strong>$450,000</strong> US home with{" "}
            <strong>20% down ($90,000 down, $360,000 loan, $0 PMI)</strong>{" "}
            illustrates the classic trade-off between lower monthly cash flow
            and massive lifetime interest savings (Principal &amp; Interest
            shown below; taxes and insurance excluded):
          </p>
          <div className="overflow-x-auto">
            <table
              className="w-full text-sm border-collapse"
              data-mortgage-comparison-table
            >
              <thead>
                <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                  <th className="py-2 pr-3">APR</th>
                  <th className="py-2 pr-3">15-Yr Monthly P&amp;I</th>
                  <th className="py-2 pr-3">30-Yr Monthly P&amp;I</th>
                  <th className="py-2 pr-3">15-Yr Total Interest</th>
                  <th className="py-2 pr-3">30-Yr Total Interest</th>
                  <th className="py-2">15-Yr Interest Saved</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06] tabular-nums">
                {MORTGAGE_TERM_COMPARISON_TABLE.map((row) => (
                  <tr key={row.rateLabel}>
                    <td className="py-2 pr-3 font-semibold text-[var(--text-primary)] whitespace-nowrap">
                      {row.rateLabel}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-[var(--neon-cyan)] whitespace-nowrap">
                      {row.monthly15Yr}/mo
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-[var(--text-secondary)] whitespace-nowrap">
                      {row.monthly30Yr}/mo
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-[var(--text-secondary)] whitespace-nowrap">
                      {row.totalInterest15Yr}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-amber-300 whitespace-nowrap">
                      {row.totalInterest30Yr}
                    </td>
                    <td className="py-2 font-mono text-xs font-semibold text-emerald-300 whitespace-nowrap">
                      {row.interestSaved15Yr}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>
            How US PITI monthly payments &amp; PMI are estimated
          </SectionTitle>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <strong>Principal &amp; Interest (P&amp;I):</strong> Calculated
              with the fixed-rate amortization formula{" "}
              <code>M = L × [i(1 + i)^n] ÷ [(1 + i)^n − 1]</code>, where{" "}
              <code>L = Home Price − Down Payment</code>,{" "}
              <code>i = Annual Rate ÷ 12</code>, and{" "}
              <code>n = Term Years × 12</code>.
            </li>
            <li>
              <strong>Escrowed Taxes &amp; Insurance:</strong> Annual property
              tax and annual homeowners insurance are divided by <code>12</code>{" "}
              and added to monthly P&amp;I alongside any monthly HOA dues.
            </li>
            <li>
              <strong>Automatic PMI below 20% down:</strong> When your down
              payment is below <code>20%</code> (LTV &gt; 80%), conventional
              loans typically add Private Mortgage Insurance (~0.5%–1.0%/yr of
              the loan; modeled here at <code>0.80%/yr</code>). Under the US
              Homeowners Protection Act, you can generally request PMI removal
              once your loan reaches 80% LTV.
            </li>
            <li>
              <strong>Important disclaimer:</strong> For informational estimates
              only — not financial or tax advice. Always review an official Loan
              Estimate from a licensed mortgage lender and consult a qualified
              tax advisor before committing to a home purchase or refinance.
            </li>
          </ul>

          <SectionTitle>More free finance &amp; planning calculators</SectionTitle>
          <p>
            Checking what mortgage fits your take-home pay? Convert hourly wages
            or annual job offers across all 7 pay periods on our{" "}
            <Link prefetch={false} href="/salary-calculator" className={linkClass}>
              Salary Calculator
            </Link>
            , compare auto loans, personal loans, and extra monthly payoff
            savings on the{" "}
            <Link prefetch={false} href="/loan-calculator" className={linkClass}>
              Loan &amp; Amortization Calculator
            </Link>
            , project long-term down-payment or retirement investing on our{" "}
            <Link
              prefetch={false}
              href="/compound-interest-calculator"
              className={linkClass}
            >
              Compound Interest Calculator
            </Link>
            , solve percentage changes and closing-cost shares with the{" "}
            <Link
              prefetch={false}
              href="/percentage-calculator"
              className={linkClass}
            >
              Percentage Calculator
            </Link>
            , calculate shopping markdowns and stackable coupons on our{" "}
            <Link prefetch={false} href="/discount-calculator" className={linkClass}>
              Discount Calculator
            </Link>
            , compute US forward and reverse sales tax on the{" "}
            <Link prefetch={false} href="/sales-tax-calculator" className={linkClass}>
              Sales Tax Calculator
            </Link>
            , estimate monthly car payments with trade-in tax credits on our{" "}
            <Link prefetch={false} href="/auto-loan-calculator" className={linkClass}>
              US Auto Loan Calculator
            </Link>
            , grow your down-payment fund with APY compounding on the{" "}
            <Link prefetch={false} href="/savings-calculator" className={linkClass}>
              High-Yield Savings Calculator
            </Link>
            , factor education debt payoff into your monthly DTI on our{" "}
            <Link prefetch={false} href="/student-loan-calculator" className={linkClass}>
              US Student Loan Calculator
            </Link>
            , convert annual salary and hourly wages across 7 pay periods on the{" "}
            <Link prefetch={false} href="/salary-to-hourly-calculator" className={linkClass}>
              Salary to Hourly Calculator
            </Link>
            , compare buying vs. renting and investing the down payment on our{" "}
            <Link prefetch={false} href="/rent-vs-buy-calculator" className={linkClass}>
              US Rent vs. Buy Calculator
            </Link>
            , lock in fixed APY yields on your down-payment cash with the{" "}
            <Link prefetch={false} href="/cd-calculator" className={linkClass}>
              CD Calculator
            </Link>
            , measure long-term dollar purchasing power on our{" "}
            <Link prefetch={false} href="/inflation-calculator" className={linkClass}>
              US Inflation Calculator
            </Link>
            , estimate home equity borrowing power with our{" "}
            <Link prefetch={false} href="/heloc-calculator" className={linkClass}>
              US HELOC Calculator
            </Link>
            , calculate cash to close and PMI across 3%–20% down on the{" "}
            <Link prefetch={false} href="/down-payment-calculator" className={linkClass}>
              Down Payment Calculator
            </Link>
            , compare true lender APR after points and origination fees on our{" "}
            <Link prefetch={false} href="/apr-calculator" className={linkClass}>
              True APR Calculator
            </Link>
            , solve 28/36 DTI Conservative, Comfortable, and Stretch buying budgets on the{" "}
            <Link prefetch={false} href="/home-affordability-calculator" className={linkClass}>
              Home Affordability Calculator
            </Link>
            , calculate break-even months and lifetime refi interest savings on our{" "}
            <Link prefetch={false} href="/refinance-calculator" className={linkClass}>
              Mortgage Refinance Calculator
            </Link>
            , underwrite rental cash flow, annual NOI, and Cap Rate on the{" "}
            <Link prefetch={false} href="/rental-property-calculator" className={linkClass}>
              Rental Property Calculator
            </Link>
            , or explore all free browser tools on{" "}
            <Link prefetch={false} href="/" className={linkClass}>
              Random Topics
            </Link>
            .
          </p>
        </>
      }
    >
      <MortgageCalculatorApp />
    </GeneratorPageShell>
  );
}
