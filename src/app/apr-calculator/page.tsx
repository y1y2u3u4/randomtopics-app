/* eslint-disable @next/next/no-html-link-for-pages -- cross-tool links use native <a href> for full-document Mediavine navigation (PR #410) */
import type { Metadata } from "next";
import GeneratorPageShell, {
  SectionTitle,
  linkClass,
} from "@/components/generators/GeneratorPageShell";
import AprCalculatorApp from "@/components/generators/AprCalculatorApp";
import { APR_REFERENCE_TABLE } from "@/lib/generators/aprCalculator";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/apr-calculator";
const UPDATED = "2026-12-15";
const TITLE = "APR Calculator — True Annual Percentage Rate & Loan Fees";
const DESCRIPTION =
  "Free US APR calculator: solve true annual percentage rate via Newton-Raphson with origination fees & points, monthly payment & finance charge.";

const SOCIAL = generatorSocial({
  card: "random-number-generator",
  title: TITLE,
  description: DESCRIPTION,
  alt: "US True APR Calculator — Exact Newton-Raphson Annual Percentage Rate solver comparing nominal interest rate against true APR after origination fees, discount points, and lender closing charges, plus monthly payment and total finance charge",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "apr calculator",
    "true apr calculator",
    "mortgage apr calculator",
    "annual percentage rate calculator",
    "interest rate vs apr calculator",
    "loan apr with origination fee calculator",
    "discount points apr calculator",
    "tila reg z apr calculator",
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
    question: "What is the difference between Nominal Interest Rate and True APR?",
    answer:
      "The nominal interest rate (note rate) only determines your monthly principal-and-interest payment on the loan amount. True APR (Annual Percentage Rate) folds upfront lender charges—such as origination fees, discount points, and underwriting fees—into the effective yearly borrowing rate so you can compare two loan offers apples to apples.",
  },
  {
    question: "How does this calculator solve the exact True APR?",
    answer:
      "Under US Truth in Lending Act (Regulation Z) rules, True APR equals 12 × the monthly internal rate of return r that equates the present value of all scheduled monthly payments to the Net Amount Financed (Loan Principal minus upfront finance charges). Because that polynomial has no closed-form solution, this tool runs a safeguarded Newton-Raphson solver to machine precision.",
  },
  {
    question: "Why do upfront fees raise APR much more on a 5-year loan than a 30-year mortgage?",
    answer:
      "Upfront lender fees are amortized over the full loan term when computing APR. Spreading a 5% origination fee across 60 months (5 years) adds over +2.10% to your APR, whereas spreading a 2% fee across 360 months (30 years) only adds roughly +0.17%—though if you refinance or sell early, your realized effective APR will be higher.",
  },
  {
    question: "What is the difference between Paid Upfront vs. Rolled into Loan fees?",
    answer:
      "When lender fees are Paid Upfront (standard US mortgage Reg Z convention), your monthly payment is calculated on the stated loan principal, while your Net Amount Financed is Principal minus Fees. When fees are Rolled into Loan, your monthly payment rises because you borrow Principal + Fees, and you also pay interest on those financed fees.",
  },
  {
    question: "How much is 1 mortgage discount point worth?",
    answer:
      "One discount point equals 1% of your loan principal ($3,500 on a $350,000 mortgage) paid upfront at closing to permanently buy down your nominal interest rate—often by ~0.25%. Comparing True APR across a 0-point offer and a 1-point offer helps reveal which loan is genuinely cheaper.",
  },
  {
    question: "Is my loan offer and fee information kept private?",
    answer:
      "Yes. Every Newton-Raphson APR calculation, total finance charge breakdown, SVG cost bar, and Copy Summary runs 100% locally in your browser with zero sign-up and zero data sent to any server. For informational estimates only — not financial, legal, or mortgage advice.",
  },
];

export default function AprCalculatorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="APR Calculator"
      heading={["US True APR (Real Rate)", "Calculator"]}
      intro="Reveal the true Annual Percentage Rate (APR) behind any mortgage, refinance, auto, or personal loan quote. Factor in origination fees, discount points, and prepaid closing charges using exact Newton-Raphson IRR math to compare True APR against the advertised nominal rate."
      description={DESCRIPTION}
      updated={UPDATED}
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          Enter your <strong>Loan Principal</strong>,{" "}
          <strong>Nominal Interest Rate (%)</strong>,{" "}
          <strong>Loan Term (1–40 yrs)</strong>,{" "}
          <strong>Origination Fee</strong>, <strong>Discount Points (%)</strong>,
          and <strong>Other Lender Fees</strong>—or load one of 3 US presets—to
          solve exact <strong>True APR (%)</strong> via Newton-Raphson iteration,
          compare <strong>APR Spread (+bps)</strong>, see{" "}
          <strong>Monthly Payment</strong> &amp;{" "}
          <strong>Total Finance Charge</strong>, and{" "}
          <strong>Copy Summary</strong>.{" "}
          <strong>
            For informational estimates only — not financial, legal, or mortgage
            advice.
          </strong>
        </>
      }
      related={[
        { href: "/personal-loan-calculator", label: "US Personal Loan Calculator" },
        { href: "/car-lease-calculator", label: "US Car Lease Payment Calculator" },
        { href: "/dividend-calculator", label: "DRIP Dividend Reinvestment Calculator" },
        { href: "/mortgage-calculator", label: "US Mortgage (PITI) Calculator" },
        { href: "/down-payment-calculator", label: "US Home Down Payment Calculator" },
        { href: "/heloc-calculator", label: "US HELOC (Home Equity) Calculator" },
        { href: "/rent-vs-buy-calculator", label: "US Rent vs. Buy Calculator" },
        { href: "/auto-loan-calculator", label: "US Auto Loan & Car Payment Calculator" },
        { href: "/student-loan-calculator", label: "US Student Loan Calculator" },
        { href: "/", label: "Random Topic Generator" },
      ]}
      content={
        <>
          <SectionTitle>
            How Upfront Lender Fees Lift True APR Above a 6.50% Nominal Rate ($350k Loan)
          </SectionTitle>
          <p>
            The same percentage of upfront origination fees or discount points
            creates a much larger <strong>APR spread</strong> on shorter loan terms
            because the upfront cost is amortized over fewer monthly payments:
          </p>
          <div className="overflow-x-auto">
            <table
              className="w-full text-sm border-collapse"
              data-apr-reference-table
            >
              <thead>
                <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                  <th className="py-2 pr-3">Upfront Fee Tier</th>
                  <th className="py-2 pr-3">Total Fees</th>
                  <th className="py-2 pr-3">30-Yr True APR</th>
                  <th className="py-2 pr-3">30-Yr Spread</th>
                  <th className="py-2 pr-3">15-Yr True APR</th>
                  <th className="py-2">5-Yr True APR</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06] tabular-nums">
                {APR_REFERENCE_TABLE.map((row) => (
                  <tr key={row.feeTier}>
                    <td className="py-2 pr-3 font-semibold text-[var(--text-primary)] whitespace-nowrap">
                      {row.feeTier}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-[var(--text-secondary)] whitespace-nowrap">
                      {row.feeDollars}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs font-semibold text-[var(--neon-cyan)] whitespace-nowrap">
                      {row.apr30Yr}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-amber-300 whitespace-nowrap">
                      {row.spread30Yr}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-[var(--text-secondary)] whitespace-nowrap">
                      {row.apr15Yr}
                    </td>
                    <td className="py-2 font-mono text-xs font-semibold text-rose-300 whitespace-nowrap">
                      {row.apr5Yr}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>
            How to use True APR when shopping mortgage &amp; personal loans
          </SectionTitle>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <strong>Compare lenders on identical terms:</strong> A quote with a{" "}
              <code>6.25%</code> note rate and 2 discount points can carry a higher
              True APR (and much higher upfront cash requirement) than a{" "}
              <code>6.50%</code> zero-point quote.
            </li>
            <li>
              <strong>Watch your holding period:</strong> Official 30-year APR
              assumes you keep the mortgage for all 360 months. If you plan to sell
              or refinance in 5–7 years, discount points may not break even.
            </li>
            <li>
              <strong>Check the Net Amount Financed:</strong> Under Regulation Z,{" "}
              <code>Net Financed = Loan Principal − Upfront Finance Charges</code>,
              and <code>Total Finance Charge = Total Interest + Upfront Fees</code>.
            </li>
            <li>
              <strong>Important disclaimer:</strong> For informational estimates
              only — not financial, legal, or mortgage advice. Always compare Box A
              and Box B lender fees on official Loan Estimates side by side.
            </li>
          </ul>

          <SectionTitle>More free US mortgage, home equity &amp; loan calculators</SectionTitle>
          <p>
            Evaluating multiple home or consumer financing quotes? Check full PITI
            monthly payments and PMI on our{" "}
            <a href="/mortgage-calculator" className={linkClass}>
              US Mortgage Calculator
            </a>
            , calculate cash to close across 3%–20% down tiers with the{" "}
            <a href="/down-payment-calculator" className={linkClass}>
              Down Payment Calculator
            </a>
            , estimate available home equity credit lines on our{" "}
            <a href="/heloc-calculator" className={linkClass}>
              US HELOC Calculator
            </a>
            , test buying vs. renting break-even timelines on the{" "}
            <a href="/rent-vs-buy-calculator" className={linkClass}>
              US Rent vs. Buy Calculator
            </a>
            , compare 48/60/72-month car financing and trade-in tax savings with the{" "}
            <a href="/auto-loan-calculator" className={linkClass}>
              US Auto Loan Calculator
            </a>
            , model extra-payment payoff savings on our{" "}
            <a href="/student-loan-calculator" className={linkClass}>
              US Student Loan Calculator
            </a>
            , calculate personal loan net proceeds, origination fees, and CSV amortization on the{" "}
            <a href="/personal-loan-calculator" className={linkClass}>
              US Personal Loan Calculator
            </a>
            , convert car lease Money Factors into equivalent APR% and monthly lease payments on our{" "}
            <a href="/car-lease-calculator" className={linkClass}>
              US Car Lease Calculator
            </a>
            , project DRIP dividend reinvestment income on the{" "}
            <a href="/dividend-calculator" className={linkClass}>
              DRIP Dividend Calculator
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
      <AprCalculatorApp />
    </GeneratorPageShell>
  );
}
