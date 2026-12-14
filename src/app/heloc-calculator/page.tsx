/* eslint-disable @next/next/no-html-link-for-pages -- cross-tool links use native <a href> for full-document Mediavine navigation (PR #410) */
import type { Metadata } from "next";
import GeneratorPageShell, {
  SectionTitle,
  linkClass,
} from "@/components/generators/GeneratorPageShell";
import HelocCalculatorApp from "@/components/generators/HelocCalculatorApp";
import { HELOC_REFERENCE_TABLE } from "@/lib/generators/helocCalculator";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/heloc-calculator";
const UPDATED = "2026-12-15";
const TITLE = "HELOC Calculator — Home Equity Line, Draw & Repayment";
const DESCRIPTION =
  "Free US HELOC calculator: estimate max home equity credit line (80%/85%/90% LTV), 10-yr interest-only draw & 20-yr repayment monthly payments.";

const SOCIAL = generatorSocial({
  card: "random-number-generator",
  title: TITLE,
  description: DESCRIPTION,
  alt: "US HELOC Calculator — Estimate maximum Home Equity Line of Credit at 80%, 85%, or 90% CLTV, compare 10-year interest-only draw monthly payments against 20-year amortizing repayment payments, total interest, and yearly schedule CSV",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "heloc calculator",
    "home equity line of credit calculator",
    "heloc payment calculator",
    "heloc draw period vs repayment period",
    "how much heloc can i get calculator",
    "85 ltv heloc calculator",
    "90 ltv heloc calculator",
    "us home equity calculator",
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
    question: "How is my maximum HELOC credit line calculated?",
    answer:
      "US lenders cap your Combined Loan-to-Value (CLTV) ratio—typically at 80%, 85%, or 90% of your home's appraised value. Your maximum HELOC line equals (Home Value × Max CLTV %) minus your Existing Mortgage Balance. For example, a $480,000 home at 85% CLTV ($408,000 cap) with a $280,000 mortgage yields up to a $128,000 HELOC credit line.",
  },
  {
    question: "What happens when a HELOC moves from the Draw Period to the Repayment Period?",
    answer:
      "During the Draw Period (commonly 10 years), most US HELOCs require interest-only minimum payments, so your balance does not shrink unless you pay extra principal. Once the Repayment Period begins (commonly 20 years), you can no longer draw funds and your payment jumps to cover both principal and interest amortized over the remaining term.",
  },
  {
    question: "Why do most US lenders offer 80% or 85% CLTV limits instead of 90%?",
    answer:
      "A HELOC sits in second-lien position behind your primary mortgage. Keeping combined debt at 80%–85% preserves an equity cushion if home values dip. Borrowers with 740+ credit scores and low debt-to-income ratios can sometimes qualify for 90% CLTV lines, though usually at a slightly higher APR.",
  },
  {
    question: "Are HELOC interest rates fixed or variable?",
    answer:
      "Most US HELOCs carry a variable APR tied to the Wall Street Journal Prime Rate plus a lender margin, meaning your monthly payment changes whenever the Federal Reserve adjusts rates. Some lenders allow you to lock portions of your balance at a fixed rate during the draw period.",
  },
  {
    question: "How does a HELOC differ from a Home Equity Loan or cash-out refinance?",
    answer:
      "A HELOC works like a revolving credit line secured by your home—you only pay interest on the balance you draw and you keep your existing first mortgage rate. A Home Equity Loan provides a lump sum at a fixed rate, while a cash-out refinance replaces your entire first mortgage with a new loan.",
  },
  {
    question: "Is my home value and mortgage data kept private?",
    answer:
      "Yes. Every CLTV credit-line calculation, draw vs. repayment schedule, SVG trajectory chart, CSV export, and Copy Summary runs 100% locally in your browser with zero sign-up and zero data sent to any server. For informational estimates only — not financial, mortgage, or tax advice.",
  },
];

export default function HelocCalculatorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="HELOC Calculator"
      heading={["US HELOC (Home Equity)", "Calculator"]}
      intro="Estimate how much home equity you can tap at 80%, 85%, or 90% CLTV and compare your 10-year interest-only Draw Period payment against your 20-year principal-and-interest Repayment Period payment, total lifetime interest, and yearly schedule."
      description={DESCRIPTION}
      updated={UPDATED}
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          Enter your <strong>Home Value</strong>,{" "}
          <strong>Existing Mortgage Balance</strong>,{" "}
          <strong>Max CLTV Limit (80% / 85% / 90%)</strong>,{" "}
          <strong>HELOC APR %</strong>, <strong>Draw Period (default 10 yrs)</strong>,
          and <strong>Repayment Period (default 20 yrs)</strong>—or pick one of 3 US
          presets—to calculate your <strong>Max Available Credit Line</strong>,{" "}
          <strong>Interest-Only Draw Payment</strong>,{" "}
          <strong>Amortizing Repayment Payment</strong>,{" "}
          <strong>Total Interest</strong>, SVG lifecycle chart, and{" "}
          <strong>Copy Summary</strong>.{" "}
          <strong>
            For informational estimates only — not financial, mortgage, or tax
            advice.
          </strong>
        </>
      }
      related={[
        { href: "/home-affordability-calculator", label: "US Home Affordability (28/36 DTI) Calculator" },
        { href: "/refinance-calculator", label: "US Mortgage Refinance Calculator" },
        { href: "/rental-property-calculator", label: "US Rental Property Cash Flow Calculator" },
        { href: "/down-payment-calculator", label: "US Home Down Payment Calculator" },
        { href: "/apr-calculator", label: "True APR & Loan Fee Calculator" },
        { href: "/mortgage-calculator", label: "US Mortgage (PITI) Calculator" },
        { href: "/rent-vs-buy-calculator", label: "US Rent vs. Buy Calculator" },
        { href: "/auto-loan-calculator", label: "US Auto Loan & Car Payment Calculator" },
        { href: "/student-loan-calculator", label: "US Student Loan Calculator" },
        { href: "/", label: "Random Topic Generator" },
      ]}
      content={
        <>
          <SectionTitle>
            US HELOC Credit Line &amp; Payment Benchmark Table (8.25% APR, 10-Yr Draw / 20-Yr Repay)
          </SectionTitle>
          <p>
            Compare maximum available HELOC borrowing power at <code>80%</code>,{" "}
            <code>85%</code>, and <code>90%</code> Combined Loan-to-Value (CLTV),
            plus estimated monthly draw and repayment payments on the <code>85%</code>{" "}
            line:
          </p>
          <div className="overflow-x-auto">
            <table
              className="w-full text-sm border-collapse"
              data-heloc-reference-table
            >
              <thead>
                <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                  <th className="py-2 pr-3">Home Profile</th>
                  <th className="py-2 pr-3">Home Value</th>
                  <th className="py-2 pr-3">Mortgage</th>
                  <th className="py-2 pr-3">80% Line</th>
                  <th className="py-2 pr-3">85% Line</th>
                  <th className="py-2 pr-3">90% Line</th>
                  <th className="py-2 pr-3">85% Draw/mo</th>
                  <th className="py-2">85% Repay/mo</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06] tabular-nums">
                {HELOC_REFERENCE_TABLE.map((row) => (
                  <tr key={row.profile}>
                    <td className="py-2 pr-3 font-semibold text-[var(--text-primary)] whitespace-nowrap">
                      {row.profile}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-[var(--text-secondary)] whitespace-nowrap">
                      {row.homeValue}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-[var(--text-secondary)] whitespace-nowrap">
                      {row.mortgageBalance}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-[var(--text-secondary)] whitespace-nowrap">
                      {row.line80}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs font-semibold text-[var(--neon-cyan)] whitespace-nowrap">
                      {row.line85}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-emerald-300 whitespace-nowrap">
                      {row.line90}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-emerald-200 whitespace-nowrap">
                      {row.drawMo85}
                    </td>
                    <td className="py-2 font-mono text-xs text-amber-300 whitespace-nowrap">
                      {row.repayMo85}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>
            How US HELOC math works &amp; avoiding repayment payment shock
          </SectionTitle>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <strong>CLTV formula:</strong>{" "}
              <code>Max HELOC = max(0, Home Value × Max CLTV % − First Mortgage)</code>.
              Paying down your first mortgage or appreciating home equity directly
              expands your borrowable line.
            </li>
            <li>
              <strong>Draw vs. Repayment jump:</strong> At <code>8.25%</code> APR on
              a <code>$128,000</code> draw, interest-only payments are{" "}
              <code>$880/mo</code> for 10 years, then jump to{" "}
              <code>$1,091/mo</code> (+24%) for the next 20 years—and paying only
              interest during the draw period adds over <code>$105,000</code> in
              draw-phase interest alone.
            </li>
            <li>
              <strong>Pay principal early when possible:</strong> Most US HELOCs
              allow penalty-free principal payments during the draw period, cutting
              both lifetime interest and the repayment-period jump.
            </li>
            <li>
              <strong>Important disclaimer:</strong> For informational estimates
              only — not financial, mortgage, or tax advice. Check IRS rules for
              home-improvement interest deductibility and review your lender&apos;s
              margin, rate caps, and annual fees.
            </li>
          </ul>

          <SectionTitle>More free US mortgage, home equity &amp; loan calculators</SectionTitle>
          <p>
            Comparing home financing options? Estimate full monthly PITI payments on
            our{" "}
            <a href="/mortgage-calculator" className={linkClass}>
              US Mortgage Calculator
            </a>
            , budget cash needed at closing and check PMI thresholds with the{" "}
            <a href="/down-payment-calculator" className={linkClass}>
              Down Payment Calculator
            </a>
            , reveal the true APR after lender origination fees and discount points
            on our{" "}
            <a href="/apr-calculator" className={linkClass}>
              True APR Calculator
            </a>
            , test buying vs. renting break-even timelines on the{" "}
            <a href="/rent-vs-buy-calculator" className={linkClass}>
              US Rent vs. Buy Calculator
            </a>
            , compare vehicle payments and trade-in tax credits with the{" "}
            <a href="/auto-loan-calculator" className={linkClass}>
              US Auto Loan Calculator
            </a>
            , model extra-payment payoff savings for education loans on our{" "}
            <a href="/student-loan-calculator" className={linkClass}>
              US Student Loan Calculator
            </a>
            , compare a HELOC against refinancing your first mortgage on the{" "}
            <a href="/refinance-calculator" className={linkClass}>
              Mortgage Refinance Calculator
            </a>
            , size your 28/36 DTI home purchase budget on our{" "}
            <a href="/home-affordability-calculator" className={linkClass}>
              Home Affordability Calculator
            </a>
            , evaluate rental property cash flow, NOI, and Cap Rate on the{" "}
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
      <HelocCalculatorApp />
    </GeneratorPageShell>
  );
}
