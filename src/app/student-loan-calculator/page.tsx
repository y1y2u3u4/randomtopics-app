/* eslint-disable @next/next/no-html-link-for-pages -- cross-tool links use native <a href> for full-document Mediavine navigation (PR #410) */
import type { Metadata } from "next";
import GeneratorPageShell, {
  SectionTitle,
  linkClass,
} from "@/components/generators/GeneratorPageShell";
import StudentLoanCalculatorApp from "@/components/generators/StudentLoanCalculatorApp";
import { STUDENT_LOAN_REFERENCE_TABLE } from "@/lib/generators/studentLoanCalculator";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/student-loan-calculator";
const UPDATED = "2026-12-14";
const TITLE = "Student Loan Calculator — Monthly Payment & Extra Payoff";
const DESCRIPTION =
  "Free US student loan calculator: estimate monthly payment, total interest, extra payment savings, balance SVG chart & amortization CSV export.";

const SOCIAL = generatorSocial({
  card: "random-number-generator",
  title: TITLE,
  description: DESCRIPTION,
  alt: "US Student Loan Payoff Calculator — Free browser-side calculator for monthly payments, APR, 5-30 year terms, extra monthly payment interest savings, balance vs principal SVG trajectory chart, and amortization CSV export",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "student loan calculator",
    "us student loan payment calculator",
    "student loan payoff calculator",
    "student loan extra payment calculator",
    "federal student loan calculator",
    "grad school student loan calculator",
    "student loan refinance calculator",
    "student loan amortization schedule csv",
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
    question: "How is a US student loan monthly payment calculated?",
    answer:
      "Fixed-rate federal and private US student loans use the standard amortization formula M = P × [r(1 + r)^n] ÷ [(1 + r)^n − 1], where P is your loan principal, r is your monthly interest rate (APR ÷ 12), and n is total monthly payments (term in years × 12). At 0% APR, your payment is simply P ÷ n with $0 total interest.",
  },
  {
    question: "How much does paying extra each month save on student loans?",
    answer:
      "Every extra dollar applied directly to principal reduces the balance that accrues interest in all future months. For example, on a $37,000 undergraduate balance at 6.53% APR over 10 years, adding +$100/month cuts payoff time by 26 months (more than 2 years) and saves over $3,200 in total interest.",
  },
  {
    question: "What are typical US federal student loan terms and interest rates?",
    answer:
      "The Standard Repayment Plan for US Federal Direct Loans is 10 years (120 payments), while Extended and Consolidation plans stretch up to 20–30 years. Federal Direct Undergraduate rates have recently been around 6.53% APR and Graduate Unsubsidized / Direct PLUS loans around 8.08%–9.08% APR, while private refinancing rates vary by credit profile.",
  },
  {
    question: "When does refinancing a student loan at a lower APR make sense?",
    answer:
      "Refinancing into a lower fixed rate (such as 4.8% APR for 7 years) can save thousands in interest if you have strong credit, steady income, and do not rely on federal protections like Public Service Loan Forgiveness (PSLF), Income-Driven Repayment (IDR), or federal forbearance. Use the Refinance 4.8% preset to compare.",
  },
  {
    question: "Should I pick a 10-year, 20-year, or 30-year student loan term?",
    answer:
      "Shorter terms (5–10 years) carry higher monthly payments but dramatically lower total interest. Stretching a $37,000 loan at 6.53% APR from 10 years to 20 years lowers the monthly payment from $420.69 to $276.54, but more than doubles total interest from $13,483 to $29,370.",
  },
  {
    question: "Is my student loan balance and payoff data private?",
    answer:
      "Yes. Every monthly payment, extra-payment savings calculation, SVG balance chart, amortization table, and CSV export runs 100% locally in your browser with zero sign-up and zero server uploads. For informational estimates only — not financial, legal, or loan counseling advice.",
  },
];

export default function StudentLoanCalculatorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="Student Loan Calculator"
      heading={["US Student Loan", "Calculator"]}
      intro="Calculate your US student loan monthly payment, total interest, and early payoff savings across 5–30 year terms—complete with extra monthly payment modeling, an interactive balance vs. principal SVG chart, and yearly or monthly CSV amortization export."
      description={DESCRIPTION}
      updated={UPDATED}
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          Enter your <strong>Loan Principal ($)</strong>,{" "}
          <strong>Annual Interest Rate (APR %)</strong>,{" "}
          <strong>Repayment Term (5–30 years)</strong>, and optional{" "}
          <strong>Extra Monthly Payment</strong>—or tap one of 3 US presets (
          <strong>Undergrad $37k</strong>, <strong>Grad School $75k</strong>, or{" "}
          <strong>Refinance 4.8%</strong>)—to see your exact{" "}
          <strong>Monthly Payment</strong>, <strong>Total Interest</strong>,{" "}
          <strong>Interest Saved &amp; Months Shaved Off</strong>, a pure{" "}
          <strong>SVG Balance &amp; Principal Trajectory Chart</strong>, and{" "}
          <strong>Amortization CSV Export</strong>.{" "}
          <strong>
            For informational estimates only — not financial, legal, or student
            loan counseling advice.
          </strong>
        </>
      }
      related={[
        { href: "/heloc-calculator", label: "US HELOC (Home Equity) Calculator" },
        { href: "/down-payment-calculator", label: "US Home Down Payment Calculator" },
        { href: "/apr-calculator", label: "True APR & Loan Fee Calculator" },
        { href: "/rent-vs-buy-calculator", label: "US Rent vs. Buy Calculator" },
        { href: "/cd-calculator", label: "US CD (Certificate of Deposit) Calculator" },
        { href: "/inflation-calculator", label: "US Inflation & Purchasing Power Calculator" },
        { href: "/salary-to-hourly-calculator", label: "Salary to Hourly Calculator" },
        { href: "/paycheck-calculator", label: "US Paycheck & Take-Home Pay Estimator" },
        { href: "/budget-calculator", label: "50/30/20 Monthly Budget Calculator" },
        { href: "/credit-card-payoff-calculator", label: "Credit Card Payoff Calculator" },
        { href: "/auto-loan-calculator", label: "US Auto Loan & Car Payment Calculator" },
        { href: "/mortgage-calculator", label: "US Mortgage (PITI) Calculator" },
        { href: "/loan-calculator", label: "Loan & Amortization Calculator" },
        { href: "/", label: "Random Topic Generator" },
      ]}
      content={
        <>
          <SectionTitle>
            US Student Loan Payment &amp; Extra-Payoff Reference Table (6.53% APR)
          </SectionTitle>
          <p>
            See how common US student loan balances compare between the standard{" "}
            <strong>10-year plan</strong> and an extended{" "}
            <strong>20-year plan</strong> at <code>6.53%</code> APR—plus how much
            an extra <code>+$100/month</code> saves on the 10-year schedule:
          </p>
          <div className="overflow-x-auto">
            <table
              className="w-full text-sm border-collapse"
              data-student-loan-reference-table
            >
              <thead>
                <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                  <th className="py-2 pr-3">Loan Balance</th>
                  <th className="py-2 pr-3">10-Yr / mo</th>
                  <th className="py-2 pr-3">10-Yr Int.</th>
                  <th className="py-2 pr-3">20-Yr / mo</th>
                  <th className="py-2 pr-3">20-Yr Int.</th>
                  <th className="py-2 pr-3">+$100/mo Saved</th>
                  <th className="py-2">Faster By</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06] tabular-nums">
                {STUDENT_LOAN_REFERENCE_TABLE.map((row) => (
                  <tr key={row.balanceLabel}>
                    <td className="py-2 pr-3 font-semibold text-[var(--text-primary)] whitespace-nowrap">
                      {row.balanceLabel}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-[var(--neon-cyan)] whitespace-nowrap">
                      {row.monthly10Yr}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-[var(--text-secondary)] whitespace-nowrap">
                      {row.interest10Yr}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-[var(--neon-cyan)] whitespace-nowrap">
                      {row.monthly20Yr}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-amber-300 whitespace-nowrap">
                      {row.interest20Yr}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs font-semibold text-emerald-300 whitespace-nowrap">
                      {row.extra100Saved10Yr}
                    </td>
                    <td className="py-2 font-mono text-xs text-emerald-200 whitespace-nowrap">
                      {row.extra100MonthsSaved10Yr}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>
            Smart US student loan payoff tips &amp; extra-payment rules
          </SectionTitle>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <strong>Instruct your servicer to apply extra toward principal:</strong>{" "}
              Tell your loan servicer not to merely advance your next due date so
              your extra monthly payment immediately shrinks principal and future
              daily interest accrual.
            </li>
            <li>
              <strong>Target your highest-APR loan group first (Avalanche):</strong>{" "}
              Directing extra cash toward an <code>8.08%</code> Grad Unsubsidized
              or PLUS loan saves more per dollar than splitting evenly across
              lower-rate undergraduate loans.
            </li>
            <li>
              <strong>Check the 0.25% autopay discount:</strong> Most federal and
              private US student loan servicers cut your APR by{" "}
              <code>0.25%</code> when you enroll in automatic ACH payments—model
              that lower rate directly above.
            </li>
            <li>
              <strong>Important disclaimer:</strong> For informational estimates
              only — not financial, legal, or student loan counseling advice.
              Verify official amortization, capitalized grace-period interest,
              and federal IDR/PSLF eligibility on StudentAid.gov or your loan
              servicer portal.
            </li>
          </ul>

          <SectionTitle>More free US personal finance &amp; salary calculators</SectionTitle>
          <p>
            Planning how your student loan fits into your post-grad cash flow?
            Convert your job offer between annual salary and hourly pay on our{" "}
            <a href="/salary-to-hourly-calculator" className={linkClass}>
              Salary to Hourly Calculator
            </a>
            , estimate net take-home pay after 2025/2026 federal tax brackets and
            FICA with the{" "}
            <a href="/paycheck-calculator" className={linkClass}>
              US Paycheck Calculator
            </a>
            , allocate your monthly take-home pay into Needs, Wants, and Debt
            Payoff on the{" "}
            <a href="/budget-calculator" className={linkClass}>
              50/30/20 Monthly Budget Calculator
            </a>
            , compare high-APR payoff strategies on our{" "}
            <a href="/credit-card-payoff-calculator" className={linkClass}>
              Credit Card Payoff Calculator
            </a>
            , estimate car financing and trade-in tax credits with the{" "}
            <a href="/auto-loan-calculator" className={linkClass}>
              US Auto Loan Calculator
            </a>
            , model full homeownership PITI payments on the{" "}
            <a href="/mortgage-calculator" className={linkClass}>
              US Mortgage Calculator
            </a>
            , decide whether to rent or buy a home while managing loan payments on our{" "}
            <a href="/rent-vs-buy-calculator" className={linkClass}>
              Rent vs. Buy Calculator
            </a>
            , compare fixed APY savings yields on the{" "}
            <a href="/cd-calculator" className={linkClass}>
              CD Calculator
            </a>
            , track US dollar purchasing power with real BLS CPI-U history on our{" "}
            <a href="/inflation-calculator" className={linkClass}>
              US Inflation Calculator
            </a>
            , compare true APR after origination fees and points with the{" "}
            <a href="/apr-calculator" className={linkClass}>
              True APR Calculator
            </a>
            , calculate home down payment and closing costs on our{" "}
            <a href="/down-payment-calculator" className={linkClass}>
              Down Payment Calculator
            </a>
            , estimate home equity credit lines on the{" "}
            <a href="/heloc-calculator" className={linkClass}>
              US HELOC Calculator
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
      <StudentLoanCalculatorApp />
    </GeneratorPageShell>
  );
}
