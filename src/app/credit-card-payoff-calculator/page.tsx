import type { Metadata } from "next";
import Link from "next/link";
import GeneratorPageShell, {
  SectionTitle,
  linkClass,
} from "@/components/generators/GeneratorPageShell";
import CreditCardPayoffCalculatorApp from "@/components/generators/CreditCardPayoffCalculatorApp";
import { CREDIT_CARD_BENCHMARK_TABLE } from "@/lib/generators/creditCardPayoffCalculator";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/credit-card-payoff-calculator";
const UPDATED = "2026-12-14";
const TITLE = "Credit Card Payoff Calculator — Months & Interest Saved";
const DESCRIPTION =
  "Free credit card payoff calculator: find payoff months or target monthly payment, compare +$50/+$100 extra savings, SVG bar & CSV schedule.";

const SOCIAL = generatorSocial({
  card: "random-number-generator",
  title: TITLE,
  description: DESCRIPTION,
  alt: "Credit Card Payoff and Interest Savings Calculator — Free browser-side payoff time and target-month solver with +$50 and +$100 extra monthly interest savings cards, SVG principal vs interest bar, and CSV amortization schedule",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "credit card payoff calculator",
    "credit card interest calculator",
    "how long to pay off credit card",
    "credit card debt payoff calculator",
    "extra credit card payment savings calculator",
    "target payoff months credit card calculator",
    "credit card amortization schedule csv",
    "22.99 apr payoff calculator",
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
    question: "How is credit card payoff time calculated from my monthly payment?",
    answer:
      "Each billing cycle adds monthly interest equal to Remaining Balance × (APR ÷ 12). The rest of your payment reduces your principal balance. As long as your monthly payment exceeds the first month's interest charge, the balance shrinks every month until reaching $0. At 0% promotional APR, payoff months simply equal ceil(Balance ÷ Monthly Payment) with $0 interest.",
  },
  {
    question: "Why does the calculator warn me if my payment is too low?",
    answer:
      "On a $5,000 balance at 22.99% APR, the first month's interest alone is $95.79. If you pay $95.79 or less, your payment never reduces the principal—meaning your balance would stay flat or grow indefinitely. Increasing your payment above the monthly interest charge ensures steady debt reduction.",
  },
  {
    question: "How much can adding +$50 or +$100 per month actually save?",
    answer:
      "Because extra dollars go 100% toward principal, they stop future interest from compounding on that slice of debt. For example, on a $5,000 balance at 22.99% APR, raising your payment from $200/mo to $250/mo (+$50) cuts payoff time from 35 months to 26 months and saves roughly $530 in interest; adding +$100/mo ($300/mo) saves over $835 and finishes 14 months sooner.",
  },
  {
    question: "How does 'By Target Months' mode calculate my required monthly payment?",
    answer:
      "It uses the standard fixed-payment amortization formula M = P × [r(1 + r)^n] ÷ [(1 + r)^n − 1], where P is your card balance, r = APR ÷ 12, and n is your chosen target payoff months (such as 12, 24, or 36 months). For 0% APR balance-transfer cards, it divides Balance ÷ Target Months evenly.",
  },
  {
    question: "Does this calculator account for new purchases, late fees, or variable APR changes?",
    answer:
      "No. For informational estimates only — not financial, credit, or debt-counseling advice. Results assume you stop adding new charges to the card and make the same fixed monthly payment on time at a constant APR.",
  },
  {
    question: "Is my credit card balance kept private?",
    answer:
      "Yes. Every payoff calculation, +$50/+$100 savings comparison, SVG breakdown bar, amortization table, and CSV download runs 100% locally in your browser with zero sign-up and zero server uploads.",
  },
];

export default function CreditCardPayoffCalculatorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="Credit Card Payoff Calculator"
      heading={["Credit Card Payoff & Interest Savings", "Calculator"]}
      intro="Find out exactly how many months it takes to become debt-free—or reverse-solve the monthly payment needed to hit a 12, 24, or 36-month target. Compare instant +$50 and +$100 extra-payment interest savings and export your month-by-month amortization table to CSV."
      description={DESCRIPTION}
      updated={UPDATED}
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          Switch between <strong>By Monthly Payment</strong> (enter Card Balance,
          APR %, and Monthly Payment to get exact payoff months, payoff date, and
          total interest) and <strong>By Target Months</strong> (pick 12, 24, or
          36 months to compute the exact monthly payment required)—or tap one of
          3 presets (<strong>$5,000 Card at 22.99% APR</strong>,{" "}
          <strong>$12,000 Holiday Consolidation</strong>, or{" "}
          <strong>$2,500 Student Card</strong>). Instantly preview{" "}
          <strong>+$50/mo and +$100/mo extra-payment savings</strong>, inspect
          the <strong>Principal vs. Interest SVG bar</strong>, and export a{" "}
          <strong>monthly CSV amortization schedule</strong>.{" "}
          <strong>
            For informational estimates only — not financial, credit, or
            debt-counseling advice.
          </strong>
        </>
      }
      related={[
        { href: "/debt-snowball-calculator", label: "Debt Snowball vs. Avalanche Calculator" },
        { href: "/capital-gains-tax-calculator", label: "2026 US Capital Gains Tax Calculator" },
        { href: "/fire-calculator", label: "US FIRE Early Retirement Calculator" },
        { href: "/student-loan-calculator", label: "US Student Loan Calculator" },
        { href: "/salary-to-hourly-calculator", label: "Salary to Hourly Calculator" },
        { href: "/budget-calculator", label: "50/30/20 Monthly Budget Calculator" },
        { href: "/loan-calculator", label: "Loan & Amortization Calculator" },
        { href: "/savings-calculator", label: "High-Yield Savings Calculator" },
        { href: "/retirement-calculator", label: "US 401(k) & Retirement Calculator" },
        { href: "/salary-calculator", label: "Salary & Hourly Paycheck Calculator" },
        { href: "/auto-loan-calculator", label: "US Auto Loan & Car Payment Calculator" },
        { href: "/mortgage-calculator", label: "US Mortgage (PITI) Calculator" },
        { href: "/compound-interest-calculator", label: "Compound Interest Calculator" },
        { href: "/", label: "Random Topic Generator" },
      ]}
      content={
        <>
          <SectionTitle>
            How monthly payment size impacts a $5,000 card balance at 22.99% APR
          </SectionTitle>
          <p>
            High US credit card APRs make minimum payments expensive. Compare how
            raising your monthly payment on a <strong>$5,000</strong> balance at{" "}
            <code>22.99%</code> APR (first-month interest: <code>$95.79</code>)
            slashes both payoff time and lifetime interest:
          </p>
          <div className="overflow-x-auto">
            <table
              className="w-full text-sm border-collapse"
              data-cc-reference-table
            >
              <thead>
                <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                  <th className="py-2 pr-3">Monthly Payment</th>
                  <th className="py-2 pr-3">Payoff Time</th>
                  <th className="py-2 pr-3">Total Interest</th>
                  <th className="py-2 pr-3">Total Paid</th>
                  <th className="py-2">Interest Saved vs. $125/mo</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06] tabular-nums">
                {CREDIT_CARD_BENCHMARK_TABLE.map((row) => (
                  <tr key={row.monthlyPaymentLabel}>
                    <td className="py-2 pr-3 font-semibold text-[var(--text-primary)] whitespace-nowrap">
                      {row.monthlyPaymentLabel}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-[var(--neon-cyan)] whitespace-nowrap">
                      {row.durationLabel}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-amber-300 whitespace-nowrap">
                      {row.totalInterest}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-[var(--text-secondary)] whitespace-nowrap">
                      {row.totalPaid}
                    </td>
                    <td className="py-2 font-mono text-xs font-semibold text-emerald-300 whitespace-nowrap">
                      {row.interestSavedVsBase}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>
            Credit card payoff formulas &amp; practical debt-free strategies
          </SectionTitle>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <strong>Monthly interest charge:</strong>{" "}
              <code>Monthly Interest = Remaining Balance × (APR ÷ 12)</code>.
              Your payment must exceed this threshold to reduce principal.
            </li>
            <li>
              <strong>Target payoff payment formula:</strong>{" "}
              <code>M = P × [r(1 + r)^n] ÷ [(1 + r)^n − 1]</code>, or{" "}
              <code>M = P ÷ n</code> on a <code>0% APR</code> promotional
              balance transfer.
            </li>
            <li>
              <strong>Avalanche vs. Snowball payoff:</strong> Directing your
              extra <code>+$50</code> or <code>+$100/month</code> to your
              highest-APR card (avalanche) minimizes total interest paid, while
              clearing your smallest balance first (snowball) builds fast
              momentum.
            </li>
            <li>
              <strong>Important disclaimer:</strong> For informational estimates
              only — not financial, credit, or debt-counseling advice. Always
              verify exact minimum payments, daily periodic rates, and balance
              transfer fees on your issuer statement.
            </li>
          </ul>

          <SectionTitle>More free US personal finance &amp; budget calculators</SectionTitle>
          <p>
            Freeing up extra cash every month to crush card debt faster? Map your
            after-tax income and spot overspending with our{" "}
            <Link prefetch={false} href="/budget-calculator" className={linkClass}>
              50/30/20 Monthly Budget Calculator
            </Link>
            , compare fixed personal or consolidation loans on the{" "}
            <Link prefetch={false} href="/loan-calculator" className={linkClass}>
              Loan &amp; Amortization Calculator
            </Link>
            , plan an emergency fund in a High-Yield Savings Account on our{" "}
            <Link prefetch={false} href="/savings-calculator" className={linkClass}>
              High-Yield Savings Calculator
            </Link>
            , project your long-term 401(k) nest egg and 4% Rule income on the{" "}
            <Link prefetch={false} href="/retirement-calculator" className={linkClass}>
              US Retirement Calculator
            </Link>
            , convert hourly or annual paychecks across 7 pay periods with our{" "}
            <Link prefetch={false} href="/salary-calculator" className={linkClass}>
              Salary Calculator
            </Link>
            , compare car loan payments and trade-in tax credits on our{" "}
            <Link prefetch={false} href="/auto-loan-calculator" className={linkClass}>
              US Auto Loan Calculator
            </Link>
            , plan extra monthly payoff savings for education debt on the{" "}
            <Link prefetch={false} href="/student-loan-calculator" className={linkClass}>
              US Student Loan Calculator
            </Link>
            , convert annual salary to hourly pay across 7 pay periods on our{" "}
            <Link prefetch={false} href="/salary-to-hourly-calculator" className={linkClass}>
              Salary to Hourly Calculator
            </Link>
            , compare multi-debt Snowball vs. Avalanche payoff across cards and loans on our{" "}
            <Link prefetch={false} href="/debt-snowball-calculator" className={linkClass}>
              Debt Snowball Calculator
            </Link>
            , estimate 2026 federal stock or crypto taxes on the{" "}
            <Link prefetch={false} href="/capital-gains-tax-calculator" className={linkClass}>
              US Capital Gains Tax Calculator
            </Link>
            , map out Lean, Regular, and Fat early retirement goals on our{" "}
            <Link prefetch={false} href="/fire-calculator" className={linkClass}>
              US FIRE Calculator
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
      <CreditCardPayoffCalculatorApp />
    </GeneratorPageShell>
  );
}
