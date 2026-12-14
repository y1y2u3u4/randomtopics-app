import type { Metadata } from "next";
import Link from "next/link";
import GeneratorPageShell, {
  SectionTitle,
  linkClass,
} from "@/components/generators/GeneratorPageShell";
import AutoLoanCalculatorApp from "@/components/generators/AutoLoanCalculatorApp";
import { AUTO_LOAN_REFERENCE_TABLE } from "@/lib/generators/autoLoanCalculator";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/auto-loan-calculator";
const UPDATED = "2026-12-14";
const TITLE = "Auto Loan Calculator — Car Payment, Trade-In & Tax";
const DESCRIPTION =
  "Free US auto loan calculator: estimate car payments with down payment, trade-in tax credit, sales tax, 48/60/72-mo comparison & CSV export.";

const SOCIAL = generatorSocial({
  card: "random-number-generator",
  title: TITLE,
  description: DESCRIPTION,
  alt: "US Auto Loan and Car Payment Calculator — Calculate monthly car payments with down payment, trade-in sales tax credit, roll-in vs upfront tax toggle, 48/60/72-month comparison, SVG principal vs interest split, and yearly amortization CSV",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "auto loan calculator",
    "car payment calculator",
    "us auto loan calculator",
    "car loan calculator with trade in and tax",
    "auto loan amortization schedule",
    "60 month car loan calculator",
    "72 month car loan calculator",
    "0 apr car loan calculator",
    "vehicle financing calculator",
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
    question: "How is a US monthly auto loan payment calculated?",
    answer:
      "Fixed-rate US car loans use the standard amortization formula M = L × [i(1 + i)^n] ÷ [(1 + i)^n − 1], where L is the Total Loan Amount financed, i is the monthly interest rate (APR ÷ 12), and n is the loan term in months (typically 36, 48, 60, 72, or 84 months). At 0% promotional APR, the monthly payment is simply L ÷ n with $0 total interest.",
  },
  {
    question: "How does a trade-in reduce sales tax on a car purchase?",
    answer:
      "In most US states, your trade-in allowance is deducted from the vehicle price before sales tax is calculated: Sales Tax = (Vehicle Price − Trade-in Value) × Tax Rate. For example, trading in an $8,000 car toward a $45,000 EV at 6.5% tax lowers the taxable base to $37,000 and saves $520 in sales tax. A few states (such as California) tax the full vehicle price, so confirm your local DMV rules.",
  },
  {
    question: "Should I roll sales tax into my auto loan or pay it upfront?",
    answer:
      "Paying sales tax upfront at signing lowers your financed principal and reduces total interest paid over the life of the loan. Rolling sales tax into the loan lowers upfront cash due at the dealership, which helps preserve emergency savings, though you will pay interest on the financed tax amount. Use the Roll Tax into Loan / Pay Tax Upfront toggle to compare both options immediately.",
  },
  {
    question: "How much more interest does a 72-month car loan cost than 48 or 60 months?",
    answer:
      "Stretching a $35,000 auto loan at 6.5% APR from 48 months to 72 months drops the monthly payment from $830.02 to $588.36, but increases total interest paid from $4,841 to $7,362—an extra $2,521 in interest—and raises the risk of being upside-down (owing more than the car is worth) during the first few years.",
  },
  {
    question: "Does this calculator include dealer doc fees, title, or car insurance?",
    answer:
      "No. For informational estimates only — not financial or tax advice. Results cover vehicle price, down payment, trade-in credit, sales tax, and principal & interest (P&I) financing only. Dealer documentation fees, registration, extended warranties, GAP coverage, and auto insurance are excluded.",
  },
  {
    question: "Is my auto loan information private?",
    answer:
      "Yes. Every monthly payment, 48/60/72-month comparison, yearly amortization schedule, and CSV export runs 100% locally in your browser with zero sign-up and zero server uploads.",
  },
];

export default function AutoLoanCalculatorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="Auto Loan Calculator"
      heading={["US Auto Loan & Car Payment", "Calculator"]}
      intro="Estimate monthly car payments, trade-in sales tax credit, total interest paid, and total cost of ownership across 36–84 month terms—with a live 48/60/72-month comparison table, SVG principal vs. interest bar, and yearly amortization CSV export."
      description={DESCRIPTION}
      updated={UPDATED}
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          Enter <strong>Vehicle Price</strong>, <strong>Down Payment</strong>,{" "}
          <strong>Trade-in Value</strong> (automatically credited against
          taxable price under standard US rules),{" "}
          <strong>Sales Tax Rate (%)</strong> with a{" "}
          <strong>Roll Tax into Loan vs. Pay Tax Upfront</strong> toggle,{" "}
          <strong>Loan Term (36/48/60/72/84 months)</strong>, and{" "}
          <strong>APR (%)</strong>—or click a quick preset (
          <strong>New SUV $38,000 60m</strong>,{" "}
          <strong>Used Sedan $18,500 48m</strong>, or{" "}
          <strong>EV $45,000 w/ $8,000 Trade-in</strong>)—to calculate{" "}
          <strong>Monthly Payment</strong>, <strong>Total Loan Amount</strong>,{" "}
          <strong>Total Interest Paid</strong>,{" "}
          <strong>Total Cost of Car</strong>, a{" "}
          <strong>48/60/72-month comparison table</strong>, and{" "}
          <strong>Yearly Amortization CSV</strong>.{" "}
          <strong>
            For informational estimates only — not financial or tax advice.
          </strong>
        </>
      }
      related={[
        { href: "/car-lease-calculator", label: "US Car Lease Payment Calculator" },
        { href: "/personal-loan-calculator", label: "US Personal Loan Calculator" },
        { href: "/dividend-calculator", label: "DRIP Dividend Reinvestment Calculator" },
        { href: "/apr-calculator", label: "True APR & Loan Fee Calculator" },
        { href: "/heloc-calculator", label: "US HELOC (Home Equity) Calculator" },
        { href: "/down-payment-calculator", label: "US Home Down Payment Calculator" },
        { href: "/student-loan-calculator", label: "US Student Loan Calculator" },
        { href: "/salary-to-hourly-calculator", label: "Salary to Hourly Calculator" },
        { href: "/credit-card-payoff-calculator", label: "Credit Card Payoff Calculator" },
        { href: "/budget-calculator", label: "50/30/20 Monthly Budget Calculator" },
        { href: "/retirement-calculator", label: "US 401(k) & Retirement Calculator" },
        { href: "/fraction-calculator", label: "Fraction & Mixed Number Calculator" },
        { href: "/savings-calculator", label: "High-Yield Savings Calculator" },
        { href: "/loan-calculator", label: "Loan & Amortization Calculator" },
        { href: "/mortgage-calculator", label: "US Mortgage (PITI) Calculator" },
        { href: "/compound-interest-calculator", label: "Compound Interest Calculator" },
        { href: "/salary-calculator", label: "Salary & Hourly Paycheck Calculator" },
        { href: "/sales-tax-calculator", label: "US Sales Tax & Reverse Calculator" },
        { href: "/discount-calculator", label: "Discount & Stackable Coupon Calculator" },
        { href: "/", label: "Random Topic Generator" },
      ]}
      content={
        <>
          <SectionTitle>
            48 vs. 60 vs. 72-month US auto loan comparison ($35,000 financed)
          </SectionTitle>
          <p>
            Compare monthly car payments and lifetime interest on a{" "}
            <strong>$35,000 financed auto loan</strong> across common US new and
            used car APR tiers—from <code>0.0%</code> manufacturer promos to{" "}
            <code>11.0%</code> used-car rates:
          </p>
          <div className="overflow-x-auto">
            <table
              className="w-full text-sm border-collapse"
              data-auto-loan-reference-table
            >
              <thead>
                <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                  <th className="py-2 pr-3">APR</th>
                  <th className="py-2 pr-3">48m / mo</th>
                  <th className="py-2 pr-3">48m Int.</th>
                  <th className="py-2 pr-3">60m / mo</th>
                  <th className="py-2 pr-3">60m Int.</th>
                  <th className="py-2 pr-3">72m / mo</th>
                  <th className="py-2">72m Int.</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06] tabular-nums">
                {AUTO_LOAN_REFERENCE_TABLE.map((row) => (
                  <tr key={row.aprLabel}>
                    <td className="py-2 pr-3 font-semibold text-[var(--text-primary)] whitespace-nowrap">
                      {row.aprLabel}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-[var(--neon-cyan)] whitespace-nowrap">
                      {row.monthly48}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-[var(--text-secondary)] whitespace-nowrap">
                      {row.interest48}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-[var(--neon-cyan)] whitespace-nowrap">
                      {row.monthly60}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-amber-300 whitespace-nowrap">
                      {row.interest60}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-[var(--neon-cyan)] whitespace-nowrap">
                      {row.monthly72}
                    </td>
                    <td className="py-2 font-mono text-xs font-semibold text-amber-300 whitespace-nowrap">
                      {row.interest72}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>
            US car payment formula, trade-in tax credit &amp; 20/4/10 budgeting rule
          </SectionTitle>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <strong>Taxable price with trade-in credit:</strong>{" "}
              <code>Taxable Price = max(0, Vehicle Price − Trade-in Value)</code>{" "}
              and <code>Sales Tax = Taxable Price × (Tax Rate ÷ 100)</code>.
            </li>
            <li>
              <strong>Total loan amount financed:</strong>{" "}
              <code>Loan = Vehicle Price − Down Payment − Trade-in (+ Sales Tax if financed)</code>.
              Paying sales tax upfront reduces your borrowed principal and saves
              interest every month.
            </li>
            <li>
              <strong>The 20/4/10 car-buying guideline:</strong> Personal finance
              planners often suggest putting <code>20%</code> down, financing for
              no longer than <code>4 years (48 months)</code>, and keeping total
              monthly transportation costs under <code>10%</code> of gross
              monthly income.
            </li>
            <li>
              <strong>Important disclaimer:</strong> For informational estimates
              only — not financial or tax advice. Always verify out-the-door
              pricing, state trade-in tax treatment, and Truth in Lending Act
              (TILA) disclosures with your lender or dealership.
            </li>
          </ul>

          <SectionTitle>More free US finance &amp; budget calculators</SectionTitle>
          <p>
            Saving up for a larger down payment before visiting the dealership?
            Project your down-payment fund with APY compounding on our{" "}
            <Link prefetch={false} href="/savings-calculator" className={linkClass}>
              High-Yield Savings Calculator
            </Link>
            , compare extra monthly payoff strategies on the{" "}
            <Link prefetch={false} href="/loan-calculator" className={linkClass}>
              Loan &amp; Amortization Calculator
            </Link>
            , estimate monthly homeownership PITI costs on our{" "}
            <Link prefetch={false} href="/mortgage-calculator" className={linkClass}>
              US Mortgage Calculator
            </Link>
            , model long-term investing on the{" "}
            <Link
              prefetch={false}
              href="/compound-interest-calculator"
              className={linkClass}
            >
              Compound Interest Calculator
            </Link>
            , check your monthly gross pay against the 10% car-budget rule on
            our{" "}
            <Link prefetch={false} href="/salary-calculator" className={linkClass}>
              Salary Calculator
            </Link>
            , verify US state base tax rates on the{" "}
            <Link prefetch={false} href="/sales-tax-calculator" className={linkClass}>
              Sales Tax Calculator
            </Link>
            , project long-term 401(k) savings and 4% rule retirement income on our{" "}
            <Link prefetch={false} href="/retirement-calculator" className={linkClass}>
              US Retirement Calculator
            </Link>
            , calculate and simplify fractions step by step on the{" "}
            <Link prefetch={false} href="/fraction-calculator" className={linkClass}>
              Fraction Calculator
            </Link>
            , compare high-APR payoff timelines and +$50/+$100 savings on our{" "}
            <Link prefetch={false} href="/credit-card-payoff-calculator" className={linkClass}>
              Credit Card Payoff Calculator
            </Link>
            , map monthly income into Needs, Wants, and Savings on the{" "}
            <Link prefetch={false} href="/budget-calculator" className={linkClass}>
              50/30/20 Budget Calculator
            </Link>
            , model student loan payoff and extra-payment interest savings on our{" "}
            <Link prefetch={false} href="/student-loan-calculator" className={linkClass}>
              US Student Loan Calculator
            </Link>
            , convert annual salary and hourly pay across 7 pay periods with the{" "}
            <Link prefetch={false} href="/salary-to-hourly-calculator" className={linkClass}>
              Salary to Hourly Calculator
            </Link>
            , uncover the real APR behind dealer origination fees on our{" "}
            <Link prefetch={false} href="/apr-calculator" className={linkClass}>
              True APR Calculator
            </Link>
            , estimate home equity lines with the{" "}
            <Link prefetch={false} href="/heloc-calculator" className={linkClass}>
              US HELOC Calculator
            </Link>
            , plan home purchase cash to close on our{" "}
            <Link prefetch={false} href="/down-payment-calculator" className={linkClass}>
              Down Payment Calculator
            </Link>
            , compare leasing with Depreciation, Money Factor ↔ APR, and Residual Value on the{" "}
            <Link prefetch={false} href="/car-lease-calculator" className={linkClass}>
              US Car Lease Calculator
            </Link>
            , estimate unsecured personal loan payments and origination fees on our{" "}
            <Link prefetch={false} href="/personal-loan-calculator" className={linkClass}>
              US Personal Loan Calculator
            </Link>
            , project DRIP passive dividend income on the{" "}
            <Link prefetch={false} href="/dividend-calculator" className={linkClass}>
              DRIP Dividend Calculator
            </Link>
            , or explore all free browser utilities on{" "}
            <Link prefetch={false} href="/" className={linkClass}>
              Random Topics
            </Link>
            .
          </p>
        </>
      }
    >
      <AutoLoanCalculatorApp />
    </GeneratorPageShell>
  );
}
