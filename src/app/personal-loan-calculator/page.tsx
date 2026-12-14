/* eslint-disable @next/next/no-html-link-for-pages -- cross-tool links use native <a href> for full-document Mediavine navigation (PR #410) */
import type { Metadata } from "next";
import GeneratorPageShell, {
  SectionTitle,
  linkClass,
} from "@/components/generators/GeneratorPageShell";
import PersonalLoanCalculatorApp from "@/components/generators/PersonalLoanCalculatorApp";
import { PERSONAL_LOAN_REFERENCE_TABLE } from "@/lib/generators/personalLoanCalculator";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/personal-loan-calculator";
const UPDATED = "2026-12-15";
const TITLE = "Personal Loan Calculator — Monthly Payment, Fee & CSV";
const DESCRIPTION =
  "Free US personal loan calculator: compute monthly payment, net proceeds after origination fee, true APR, total interest & CSV amortization schedule.";

const SOCIAL = generatorSocial({
  card: "random-number-generator",
  title: TITLE,
  description: DESCRIPTION,
  alt: "US Personal Loan Calculator — Calculate monthly payment, net proceeds after origination fee, effective APR, total interest, true borrowing cost, 12–84 month comparison, and CSV amortization schedule with 3 presets",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "personal loan calculator",
    "us personal loan calculator",
    "personal loan calculator with origination fee",
    "debt consolidation loan calculator",
    "personal loan monthly payment calculator",
    "personal loan amortization schedule csv",
    "personal loan net proceeds calculator",
    "personal loan true apr calculator",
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
    question: "How does a personal loan origination fee affect my net proceeds?",
    answer:
      "Most US personal loan lenders charge a 1% to 10% origination fee and subtract it directly from your funded loan proceeds before depositing cash into your bank account. On a $15,000 loan with a 3% origination fee ($450), you receive $14,550 in net cash proceeds while making monthly payments on the full $15,000 balance.",
  },
  {
    question: "Why is my Effective APR higher than the stated interest rate?",
    answer:
      "Because an origination fee reduces the net cash you actually receive while keeping your monthly payment fixed, your true annualized borrowing cost is higher than the note rate. On a 36-month $15,000 loan at 10.99% with a 3% origination fee, the effective APR rises to 13.15% (+216 bps).",
  },
  {
    question: "What loan terms are typical for US personal loans?",
    answer:
      "Most unsecured US personal loans offer fixed terms between 12 and 84 months, with 36 months (3 years) and 60 months (5 years) being the most common. Shorter terms carry higher monthly payments but dramatically reduce lifetime interest and lower your total borrowing cost.",
  },
  {
    question: "When does a debt consolidation personal loan make financial sense?",
    answer:
      "Debt consolidation saves money when your personal loan's Effective APR (including any origination fee) is significantly lower than the weighted APR on your existing credit cards (often 20%–29% APR), and you avoid running card balances back up after paying them off.",
  },
  {
    question: "Can I export my full monthly personal loan amortization schedule?",
    answer:
      "Yes. Toggle between the Yearly summary and full Monthly amortization table directly inside the calculator, or click Download CSV to save every month's payment, principal, interest, cumulative interest, and remaining balance to Excel or Google Sheets.",
  },
  {
    question: "Is my personal loan quote data stored or shared?",
    answer:
      "No. Every monthly payment, net proceeds calculation, effective APR Newton-Raphson solve, CSV amortization schedule, and Copy Summary runs 100% locally in your browser with zero sign-up and zero server uploads. For informational estimates only — not financial, credit, or lending advice.",
  },
];

export default function PersonalLoanCalculatorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="Personal Loan Calculator"
      heading={["US Personal Loan", "Calculator"]}
      intro="Calculate exact monthly payments, net cash proceeds after origination fees, total interest paid, true total borrowing cost, and effective APR across 12 to 84-month terms—complete with 3 US presets (Debt Consolidation, Home Improvement, Emergency), interactive term comparisons, and 1-click CSV amortization export."
      description={DESCRIPTION}
      updated={UPDATED}
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          Enter your <strong>Loan Amount</strong>, <strong>APR (%)</strong>,{" "}
          <strong>Loan Term (12–84 months)</strong>, and{" "}
          <strong>Origination Fee (%)</strong> (deducted from proceeds or added
          to balance)—or click one of 3 US presets (
          <strong>Debt Consolidation</strong>,{" "}
          <strong>Home Improvement</strong>, <strong>Emergency</strong>)—to see
          your <strong>Monthly Payment</strong>,{" "}
          <strong>Net Proceeds Received</strong>,{" "}
          <strong>Total Interest</strong>,{" "}
          <strong>True Total Borrowing Cost (Interest + Fee)</strong>,{" "}
          <strong>Effective APR</strong>, <strong>CSV Amortization</strong>, and{" "}
          <strong>Copy Summary</strong>.{" "}
          <strong>
            For informational estimates only — not financial, credit, or lending
            advice.
          </strong>
        </>
      }
      related={[
        { href: "/debt-snowball-calculator", label: "Debt Snowball vs. Avalanche Calculator" },
        { href: "/apr-calculator", label: "True APR & Loan Fee Calculator" },
        { href: "/auto-loan-calculator", label: "US Auto Loan & Car Payment Calculator" },
        { href: "/car-lease-calculator", label: "US Car Lease Payment Calculator" },
        { href: "/dividend-calculator", label: "DRIP Dividend Reinvestment Calculator" },
        { href: "/investment-calculator", label: "Investment & Index Fund Return Calculator" },
        { href: "/compound-interest-calculator", label: "Compound Interest Calculator" },
        { href: "/", label: "Random Topic Generator" },
      ]}
      content={
        <>
          <SectionTitle>
            US Personal Loan Payments by Credit Score Tier ($15,000 Loan, 3% Origination Fee)
          </SectionTitle>
          <p>
            Credit score has the biggest impact on personal loan interest costs.
            Compare monthly payments and lifetime interest on a{" "}
            <strong>$15,000 unsecured personal loan</strong> ($14,550 net
            proceeds after a 3% origination fee) across 36-month and 60-month
            terms:
          </p>
          <div className="overflow-x-auto">
            <table
              className="w-full text-sm border-collapse"
              data-personal-loan-reference-table
            >
              <thead>
                <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                  <th className="py-2 pr-3">Credit Score Tier</th>
                  <th className="py-2 pr-3">Sample APR</th>
                  <th className="py-2 pr-3">36m Payment</th>
                  <th className="py-2 pr-3">36m Interest</th>
                  <th className="py-2 pr-3">60m Payment</th>
                  <th className="py-2">60m Interest</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06] tabular-nums">
                {PERSONAL_LOAN_REFERENCE_TABLE.map((row) => (
                  <tr key={row.creditTier}>
                    <td className="py-2 pr-3 font-semibold text-[var(--text-primary)] whitespace-nowrap">
                      {row.creditTier}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-[var(--text-secondary)] whitespace-nowrap">
                      {row.aprLabel}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs font-bold text-[var(--neon-cyan)] whitespace-nowrap">
                      {row.monthly36}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-amber-200 whitespace-nowrap">
                      {row.interest36}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-[var(--neon-cyan)] whitespace-nowrap">
                      {row.monthly60}
                    </td>
                    <td className="py-2 font-mono text-xs font-semibold text-rose-300 whitespace-nowrap">
                      {row.interest60}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>
            US personal loan formula, origination fees &amp; true cost math
          </SectionTitle>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <strong>Fixed monthly payment formula:</strong>{" "}
              <code>M = P × [r(1 + r)^n] ÷ [(1 + r)^n − 1]</code>, where{" "}
              <code>P</code> is principal financed, <code>r = APR ÷ 12</code>,
              and <code>n</code> is term in months (12–84).
            </li>
            <li>
              <strong>Net cash proceeds vs. loan face value:</strong> Under
              standard US lender fee deduction,{" "}
              <code>Origination Fee = Loan Amount × Fee %</code> and{" "}
              <code>Net Proceeds = Loan Amount − Origination Fee</code>. If you
              need an exact cash target (say $15,000 in hand) with a 3% fee,
              you must borrow roughly <code>$15,000 ÷ 0.97 ≈ $15,464</code>.
            </li>
            <li>
              <strong>True Total Borrowing Cost:</strong>{" "}
              <code>Total Borrowing Cost = Total Interest + Origination Fee</code>,
              which always equals <code>Total Repaid − Net Proceeds</code>{" "}
              regardless of whether the fee is deducted upfront or financed on
              top of the loan.
            </li>
            <li>
              <strong>Important disclaimer:</strong> For informational estimates
              only — not financial, credit, or lending advice. Check your
              Truth in Lending disclosure for exact APR, late fees, and
              prepayment penalty terms before signing.
            </li>
          </ul>

          <SectionTitle>
            More free US loan, debt payoff &amp; investing calculators
          </SectionTitle>
          <p>
            Comparing consolidation against paying off existing balances? Model
            Snowball vs. Avalanche payoff orders across multiple cards and loans
            on our{" "}
            <a href="/debt-snowball-calculator" className={linkClass}>
              Debt Snowball Calculator
            </a>
            , compare lender fee quotes with exact Reg Z math on the{" "}
            <a href="/apr-calculator" className={linkClass}>
              True APR Calculator
            </a>
            , estimate monthly car financing with trade-in tax credits on our{" "}
            <a href="/auto-loan-calculator" className={linkClass}>
              US Auto Loan Calculator
            </a>
            , compare leasing a vehicle instead of borrowing on the{" "}
            <a href="/car-lease-calculator" className={linkClass}>
              US Car Lease Calculator
            </a>
            , project DRIP passive income once debt-free on our{" "}
            <a href="/dividend-calculator" className={linkClass}>
              DRIP Dividend Calculator
            </a>
            , model 3-scenario index fund returns on the{" "}
            <a href="/investment-calculator" className={linkClass}>
              Investment Calculator
            </a>
            , check Rule of 72 compounding on our{" "}
            <a href="/compound-interest-calculator" className={linkClass}>
              Compound Interest Calculator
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
      <PersonalLoanCalculatorApp />
    </GeneratorPageShell>
  );
}
