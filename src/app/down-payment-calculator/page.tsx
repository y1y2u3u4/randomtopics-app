/* eslint-disable @next/next/no-html-link-for-pages -- cross-tool links use native <a href> for full-document Mediavine navigation (PR #410) */
import type { Metadata } from "next";
import GeneratorPageShell, {
  SectionTitle,
  linkClass,
} from "@/components/generators/GeneratorPageShell";
import DownPaymentCalculatorApp from "@/components/generators/DownPaymentCalculatorApp";
import { DOWN_PAYMENT_REFERENCE_TABLE } from "@/lib/generators/downPaymentCalculator";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/down-payment-calculator";
const UPDATED = "2026-12-15";
const TITLE = "Down Payment Calculator — Home Cash, Closing Costs & PMI";
const DESCRIPTION =
  "Free US down payment calculator: compare 3%/5%/10%/20% down or reverse-calculate home price from cash, with 2%–5% closing costs & PMI check.";

const SOCIAL = generatorSocial({
  card: "random-number-generator",
  title: TITLE,
  description: DESCRIPTION,
  alt: "US Down Payment Calculator — Dual-mode calculator to estimate 3%, 5%, 10%, or 20% down payment and 2%-5% closing costs from a home price, or reverse-calculate max affordable home price from available cash, with PMI detection and monthly payment preview",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "down payment calculator",
    "house down payment calculator",
    "how much house can i buy with my cash",
    "closing costs and down payment calculator",
    "20 percent down payment calculator",
    "3 percent down payment calculator",
    "pmi down payment calculator",
    "cash to close calculator",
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
    question: "How much cash do I actually need to close on a US home?",
    answer:
      "Your total cash to close equals your Down Payment plus Buyer Closing Costs (typically 2%–5% of the purchase price for loan origination, appraisal, title insurance, escrow reserves, and recording fees). On a $420,000 home with 10% down ($42,000) and 3% closing costs ($12,600), you need $54,600 in liquid cash.",
  },
  {
    question: "How does the Reverse (By Available Cash) mode work?",
    answer:
      "When you already know your savings budget—say $65,000—the calculator divides your cash by (Down Payment % + Closing Costs %) to find the highest home price your cash can cover. At 10% down plus 3% closing costs (13% total), $65,000 covers up to a $500,000 home ($50,000 down + $15,000 closing).",
  },
  {
    question: "Do I really need 20% down to buy a house in the US?",
    answer:
      "No. Qualified first-time conventional buyers can put as little as 3% down (Conventional 97 / HomeReady / Home Possible), FHA loans start at 3.5% down, and VA or USDA loans offer 0% down for eligible borrowers. Putting 20% down simply eliminates Private Mortgage Insurance (PMI) and lowers your monthly payment.",
  },
  {
    question: "When is PMI triggered and when does it go away?",
    answer:
      "Conventional lenders charge Private Mortgage Insurance (PMI)—commonly 0.5%–1.0% of the loan per year, modeled here at 0.80%/yr—whenever your down payment is under 20% (LTV above 80%). Under the federal Homeowners Protection Act, you can request PMI cancellation once your mortgage balance hits 80% LTV, and servicers must auto-terminate it at 78%.",
  },
  {
    question: "What is included in buyer closing costs (2%–5%)?",
    answer:
      "Typical US buyer closing costs include lender origination and underwriting fees, appraisal ($500–$800), home inspection, title search and lender's title insurance, prepaid homeowners insurance, property tax escrow funding, and state or county transfer taxes.",
  },
  {
    question: "Is my home budget and savings information private?",
    answer:
      "Yes. Every forward and reverse down-payment calculation, PMI estimate, tier comparison table, and Copy Summary runs 100% locally in your browser with zero sign-up and zero server uploads. For informational estimates only — not financial, mortgage, or real estate advice.",
  },
];

export default function DownPaymentCalculatorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="Down Payment Calculator"
      heading={["US Home Down Payment", "Calculator"]}
      intro="Calculate exact cash needed at closing for 3%, 5%, 10%, or 20% down—or flip to Reverse Mode to see the maximum home price your current cash savings can buy after 2%–5% closing costs, PMI checks, and estimated monthly mortgage payments."
      description={DESCRIPTION}
      updated={UPDATED}
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          Switch between <strong>By Home Price</strong> (3% / 5% / 10% / 20%
          down) and <strong>By Available Cash</strong> (reverse home price),
          adjust <strong>Closing Costs (2%–5%)</strong>,{" "}
          <strong>Mortgage APR</strong>, and <strong>Loan Term</strong>—or load
          one of 3 US presets—to see <strong>Total Cash Needed</strong>,{" "}
          <strong>PMI Trigger &amp; Monthly Cost</strong>,{" "}
          <strong>Estimated Monthly Payment</strong>, a 4-tier comparison table,
          and <strong>Copy Summary</strong>.{" "}
          <strong>
            For informational estimates only — not financial, mortgage, or real
            estate advice.
          </strong>
        </>
      }
      related={[
        { href: "/home-affordability-calculator", label: "US Home Affordability (28/36 DTI) Calculator" },
        { href: "/refinance-calculator", label: "US Mortgage Refinance Calculator" },
        { href: "/rental-property-calculator", label: "US Rental Property Cash Flow Calculator" },
        { href: "/mortgage-calculator", label: "US Mortgage (PITI) Calculator" },
        { href: "/rent-vs-buy-calculator", label: "US Rent vs. Buy Calculator" },
        { href: "/heloc-calculator", label: "US HELOC (Home Equity) Calculator" },
        { href: "/apr-calculator", label: "True APR & Loan Fee Calculator" },
        { href: "/auto-loan-calculator", label: "US Auto Loan & Car Payment Calculator" },
        { href: "/student-loan-calculator", label: "US Student Loan Calculator" },
        { href: "/", label: "Random Topic Generator" },
      ]}
      content={
        <>
          <SectionTitle>
            3% vs. 5% vs. 10% vs. 20% Down Payment Benchmark ($450k Home, 3% Closing, 6.5% APR)
          </SectionTitle>
          <p>
            See how your down payment tier affects upfront cash to close, monthly
            PMI (~<code>0.80%/yr</code> under 20% down), and monthly mortgage cash
            flow on a <strong>$450,000</strong> US home with a 30-year fixed loan:
          </p>
          <div className="overflow-x-auto">
            <table
              className="w-full text-sm border-collapse"
              data-down-payment-reference-table
            >
              <thead>
                <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                  <th className="py-2 pr-3">Down Payment Tier</th>
                  <th className="py-2 pr-3">Down ($)</th>
                  <th className="py-2 pr-3">Closing (3%)</th>
                  <th className="py-2 pr-3">Total Cash</th>
                  <th className="py-2 pr-3">Monthly P&amp;I</th>
                  <th className="py-2 pr-3">Est. PMI</th>
                  <th className="py-2">P&amp;I + PMI</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06] tabular-nums">
                {DOWN_PAYMENT_REFERENCE_TABLE.map((row) => (
                  <tr key={row.tierLabel}>
                    <td className="py-2 pr-3 font-semibold text-[var(--text-primary)] whitespace-nowrap">
                      {row.tierLabel}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-[var(--neon-cyan)] whitespace-nowrap">
                      {row.downPayment}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-[var(--text-secondary)] whitespace-nowrap">
                      {row.closingCosts}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs font-semibold text-[var(--text-primary)] whitespace-nowrap">
                      {row.totalCash}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-[var(--text-secondary)] whitespace-nowrap">
                      {row.monthlyPI}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-amber-300 whitespace-nowrap">
                      {row.monthlyPmi}
                    </td>
                    <td className="py-2 font-mono text-xs font-semibold text-emerald-300 whitespace-nowrap">
                      {row.monthlyTotal}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>
            Smart US down payment &amp; cash-to-close rules of thumb
          </SectionTitle>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <strong>Don&apos;t drain your emergency fund:</strong> Keep 3–6 months of
              living expenses plus move-in/repair reserves separate from your{" "}
              <code>Down Payment + Closing Costs</code> cash budget.
            </li>
            <li>
              <strong>Reverse cash formula:</strong>{" "}
              <code>Max Home Price = Available Cash ÷ (Down % + Closing Costs %)</code>.
              Lower closing costs (or seller credits) stretch the same cash savings
              into a significantly higher purchase price.
            </li>
            <li>
              <strong>PMI isn&apos;t permanent on conventional loans:</strong> Putting
              10% down instead of waiting years to save 20% lets you buy sooner, and
              you can drop PMI once amortization or appreciation brings you to 80%
              LTV.
            </li>
            <li>
              <strong>Important disclaimer:</strong> For informational estimates
              only — not financial, mortgage, or real estate advice. Request an
              official Loan Estimate from a licensed lender for exact closing-cost
              itemization and PMI quotes.
            </li>
          </ul>

          <SectionTitle>More free US home buying, mortgage &amp; loan calculators</SectionTitle>
          <p>
            Planning your complete home purchase budget? Break down Principal,
            Interest, Property Tax, Insurance, HOA, and PMI on our{" "}
            <a href="/mortgage-calculator" className={linkClass}>
              US Mortgage Calculator
            </a>
            , compare buying vs. renting and investing your down payment on the{" "}
            <a href="/rent-vs-buy-calculator" className={linkClass}>
              US Rent vs. Buy Calculator
            </a>
            , compare true lender APR after points and closing fees with our{" "}
            <a href="/apr-calculator" className={linkClass}>
              True APR Calculator
            </a>
            , see how much equity homeowners can tap later on the{" "}
            <a href="/heloc-calculator" className={linkClass}>
              US HELOC Calculator
            </a>
            , factor monthly car payments into your DTI on our{" "}
            <a href="/auto-loan-calculator" className={linkClass}>
              US Auto Loan Calculator
            </a>
            , model student loan payoff alongside saving for a house on the{" "}
            <a href="/student-loan-calculator" className={linkClass}>
              US Student Loan Calculator
            </a>
            , test 28/36 DTI home price tiers with your down payment cash on our{" "}
            <a href="/home-affordability-calculator" className={linkClass}>
              Home Affordability Calculator
            </a>
            , compare refinance break-even timelines on the{" "}
            <a href="/refinance-calculator" className={linkClass}>
              Mortgage Refinance Calculator
            </a>
            , underwrite investment cash flow, NOI, and Cap Rate on our{" "}
            <a href="/rental-property-calculator" className={linkClass}>
              Rental Property Calculator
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
      <DownPaymentCalculatorApp />
    </GeneratorPageShell>
  );
}
