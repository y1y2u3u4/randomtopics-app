/* eslint-disable @next/next/no-html-link-for-pages -- cross-tool links use native <a href> for full-document Mediavine navigation (PR #410) */
import type { Metadata } from "next";
import GeneratorPageShell, {
  SectionTitle,
  linkClass,
} from "@/components/generators/GeneratorPageShell";
import RefinanceCalculatorApp from "@/components/generators/RefinanceCalculatorApp";
import { REFINANCE_REFERENCE_TABLE } from "@/lib/generators/refinanceCalculator";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/refinance-calculator";
const UPDATED = "2026-12-15";
const TITLE = "Mortgage Refinance Calculator — Break-Even & Net Savings";
const DESCRIPTION =
  "Free US mortgage refinance calculator: compare current vs new APR, term & closing costs to find monthly savings, break-even months & lifetime net interest.";

const SOCIAL = generatorSocial({
  card: "random-number-generator",
  title: TITLE,
  description: DESCRIPTION,
  alt: "US Mortgage Refinance Calculator — Compare existing loan balance, rate, and remaining years against a new interest rate, term, and closing costs to compute monthly payment savings, break-even months, and net lifetime interest saved",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "refinance calculator",
    "mortgage refinance calculator",
    "refinance break even calculator",
    "should i refinance my mortgage calculator",
    "refinance closing cost break even months",
    "30 year to 15 year refinance calculator",
    "mortgage refi savings calculator",
    "us home refinance calculator",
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
    question: "How is the mortgage refinance break-even point calculated?",
    answer:
      "Your monthly break-even point equals Total Refinance Closing Costs divided by your Monthly Payment Savings: Break-Even Months = Closing Costs ÷ (Current Monthly P&I − New Monthly P&I). If closing costs are $4,500 and refinancing cuts your payment by $240/month, you break even in 19 months.",
  },
  {
    question: "How much does my interest rate need to drop to make refinancing worth it?",
    answer:
      "The classic US rule of thumb is a 0.50% to 1.00% rate reduction, but loan balance and how long you plan to stay matter even more. On a $600,000 balance, even a 0.50% drop can break even in under 2 years, whereas on a $180,000 balance you may need a 1.00%+ drop to recoup $4,000+ in closing fees.",
  },
  {
    question: "Why can resetting to a new 30-year mortgage increase total lifetime interest?",
    answer:
      "If you already paid 5–10 years of your existing 30-year mortgage and refinance into a brand-new 30-year loan at only a slightly lower rate, your monthly payment drops—but stretching payments over extra years can cost more total interest. Comparing both Monthly Savings and Lifetime Net Savings prevents that trap.",
  },
  {
    question: "Should I pay refinance closing costs upfront or roll them into the new loan?",
    answer:
      "Paying closing costs upfront avoids paying interest on those fees for the next 15–30 years. Rolling closing costs into the loan preserves cash today at a modest increase in monthly payment and total interest—use the toggle inside the calculator to compare both options side by side.",
  },
  {
    question: "What happens when refinancing from a 30-year loan to a 15-year fixed mortgage?",
    answer:
      "Your monthly P&I payment typically rises because you pay principal twice as fast, so there is no monthly cash-flow break-even—yet you often save $100,000+ in lifetime net interest and own your home free and clear years earlier. Check the 5-Year Net Benefit and Lifetime Net Savings cards to see the true equity advantage.",
  },
  {
    question: "Is my mortgage balance and rate data kept private?",
    answer:
      "Yes. Every monthly payment, break-even month, 5-year equity comparison, rate-drop table, and Copy Summary runs 100% locally in your browser with zero sign-up and zero data uploaded. For informational estimates only — not financial, mortgage, or tax advice.",
  },
];

export default function RefinanceCalculatorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="Refinance Calculator"
      heading={["US Mortgage Refinance", "Calculator"]}
      intro="Find out whether refinancing your mortgage actually saves money. Compare your current loan balance, rate, and remaining years against a new APR, term, and closing costs to calculate exact monthly savings, Break-Even months, 5-year net benefit, and total lifetime net interest saved."
      description={DESCRIPTION}
      updated={UPDATED}
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          Enter your <strong>Current Loan Balance</strong>,{" "}
          <strong>Current Rate &amp; Remaining Years</strong>,{" "}
          <strong>New Rate &amp; Term (15 / 20 / 30 yrs)</strong>, and{" "}
          <strong>Closing Costs</strong> (upfront or rolled into the loan)—or
          load one of 3 US presets—to see <strong>Monthly Savings</strong>,{" "}
          <strong>Break-Even Months</strong>,{" "}
          <strong>Lifetime Net Savings</strong>, a rate-drop sensitivity table,
          and <strong>Copy Summary</strong>.{" "}
          <strong>
            For informational estimates only — not financial, mortgage, or tax
            advice.
          </strong>
        </>
      }
      related={[
        { href: "/mortgage-calculator", label: "US Mortgage (PITI) Calculator" },
        { href: "/home-affordability-calculator", label: "US Home Affordability (28/36 DTI) Calculator" },
        { href: "/heloc-calculator", label: "US HELOC (Home Equity) Calculator" },
        { href: "/down-payment-calculator", label: "US Home Down Payment Calculator" },
        { href: "/rent-vs-buy-calculator", label: "US Rent vs. Buy Calculator" },
        { href: "/rental-property-calculator", label: "US Rental Property Cash Flow Calculator" },
        { href: "/roi-calculator", label: "Return on Investment (ROI) Calculator" },
        { href: "/", label: "Random Topic Generator" },
      ]}
      content={
        <>
          <SectionTitle>
            US Refinance Break-Even &amp; Savings Benchmark ($360k Balance @ 7.25%, 27 Yrs Left, $4.5k Closing)
          </SectionTitle>
          <p>
            See how different rate drops and a 15-year term shortening affect
            monthly cash flow, break-even months, and net lifetime interest
            savings after <code>$4,500</code> in closing costs:
          </p>
          <div className="overflow-x-auto">
            <table
              className="w-full text-sm border-collapse"
              data-refinance-reference-table
            >
              <thead>
                <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                  <th className="py-2 pr-3">Refinance Scenario</th>
                  <th className="py-2 pr-3">Rate Change</th>
                  <th className="py-2 pr-3">Monthly Impact</th>
                  <th className="py-2 pr-3">Break-Even</th>
                  <th className="py-2">Lifetime Net Savings</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06] tabular-nums">
                {REFINANCE_REFERENCE_TABLE.map((row) => (
                  <tr key={row.scenario}>
                    <td className="py-2 pr-3 font-semibold text-[var(--text-primary)] whitespace-nowrap">
                      {row.scenario}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-[var(--text-secondary)] whitespace-nowrap">
                      {row.rateChange}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-[var(--neon-cyan)] whitespace-nowrap">
                      {row.monthlyDiff}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-amber-300 whitespace-nowrap">
                      {row.breakEven}
                    </td>
                    <td className="py-2 font-mono text-xs font-semibold text-emerald-300 whitespace-nowrap">
                      {row.netSavings}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>
            Smart US mortgage refinance checklist before locking a rate
          </SectionTitle>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <strong>Compare break-even vs. how long you&apos;ll stay:</strong>{" "}
              Refinancing makes clear financial sense when your planned stay in
              the home comfortably exceeds the{" "}
              <code>Closing Costs ÷ Monthly Savings</code> break-even window.
            </li>
            <li>
              <strong>Watch the amortization reset:</strong> Ask your lender
              about a custom term (like 20-year or 25-year fixed) or keep paying
              your old monthly payment after refinancing so you capture lower
              interest without stretching out payoff.
            </li>
            <li>
              <strong>Eliminate PMI while refinancing:</strong> If rising home
              values pushed your loan-to-value below <code>80%</code>, a
              refinance can drop Private Mortgage Insurance at the same time—adding
              hundreds in extra monthly savings.
            </li>
            <li>
              <strong>Important disclaimer:</strong> For informational estimates
              only — not financial, mortgage, or tax advice. Compare official
              Loan Estimates (Section A + B lender fees) from at least three
              lenders before locking your rate.
            </li>
          </ul>

          <SectionTitle>
            More free US mortgage, home equity &amp; real estate calculators
          </SectionTitle>
          <p>
            Reviewing your full housing and financing picture? Check full monthly
            PITI payments and amortization on our{" "}
            <a href="/mortgage-calculator" className={linkClass}>
              US Mortgage Calculator
            </a>
            , calculate your 28/36 DTI buying power on the{" "}
            <a href="/home-affordability-calculator" className={linkClass}>
              Home Affordability Calculator
            </a>
            , compare keeping your first mortgage and tapping equity with a{" "}
            <a href="/heloc-calculator" className={linkClass}>
              US HELOC Calculator
            </a>
            , plan cash needed to buy your next home on our{" "}
            <a href="/down-payment-calculator" className={linkClass}>
              Down Payment Calculator
            </a>
            , test staying vs. renting on the{" "}
            <a href="/rent-vs-buy-calculator" className={linkClass}>
              US Rent vs. Buy Calculator
            </a>
            , evaluate converting your home into a rental on our{" "}
            <a href="/rental-property-calculator" className={linkClass}>
              Rental Property Calculator
            </a>
            , measure return on invested capital on the{" "}
            <a href="/roi-calculator" className={linkClass}>
              ROI Calculator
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
      <RefinanceCalculatorApp />
    </GeneratorPageShell>
  );
}
