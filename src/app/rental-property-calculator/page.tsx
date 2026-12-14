/* eslint-disable @next/next/no-html-link-for-pages -- cross-tool links use native <a href> for full-document Mediavine navigation (PR #410) */
import type { Metadata } from "next";
import GeneratorPageShell, {
  SectionTitle,
  linkClass,
} from "@/components/generators/GeneratorPageShell";
import RentalPropertyCalculatorApp from "@/components/generators/RentalPropertyCalculatorApp";
import { RENTAL_PROPERTY_REFERENCE_TABLE } from "@/lib/generators/rentalPropertyCalculator";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/rental-property-calculator";
const UPDATED = "2026-12-15";
const TITLE = "Rental Property Calculator — Cash Flow, NOI & Cap Rate";
const DESCRIPTION =
  "Free US rental property calculator: compute monthly cash flow, annual NOI, Cap Rate % & Cash-on-Cash Return % with Single-Family, Duplex & Condo presets.";

const SOCIAL = generatorSocial({
  card: "random-number-generator",
  title: TITLE,
  description: DESCRIPTION,
  alt: "US Rental Property Calculator — Analyze purchase price, down payment, mortgage rate, monthly rent, vacancy rate, property tax, insurance, HOA, maintenance, and management fees to compute Monthly Cash Flow, Annual NOI, Cap Rate %, and Cash-on-Cash Return %",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "rental property calculator",
    "rental cash flow calculator",
    "cap rate calculator",
    "cash on cash return calculator",
    "real estate investment calculator",
    "rental property noi calculator",
    "duplex rental calculator",
    "buy and hold real estate calculator",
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
    question: "How do you calculate Annual NOI (Net Operating Income) on a rental property?",
    answer:
      "Annual NOI equals Effective Gross Rental Income (Gross Rent minus Vacancy) minus Operating Expenses (Property Taxes, Landlord Insurance, HOA fees, Maintenance/CapEx, and Property Management). Importantly, NOI always excludes mortgage Principal & Interest (debt service) so you can compare properties regardless of financing.",
  },
  {
    question: "What is the difference between Cap Rate % and Cash-on-Cash Return %?",
    answer:
      "Cap Rate (Annual NOI ÷ Purchase Price) measures a property's unleveraged annual yield as if you paid 100% cash. Cash-on-Cash Return (Annual Pre-Tax Cash Flow ÷ Total Cash Invested, where Cash Invested = Down Payment + Closing & Rehab Costs) measures the actual cash yield on your out-of-pocket investment after mortgage payments.",
  },
  {
    question: "What is a good Cap Rate and Cash-on-Cash Return in US real estate?",
    answer:
      "Depending on the metro and asset class, US residential investors often target 5%–8% Cap Rates (lower in high-appreciation coastal cities, higher in Midwest/Sunbelt cash-flow markets) and 6%–12% Cash-on-Cash returns alongside positive monthly cash flow and DSCR of at least 1.20×.",
  },
  {
    question: "Why should I include Vacancy, Maintenance, and Property Management even if I self-manage?",
    answer:
      "Underwriting 5%–8% vacancy, monthly maintenance/CapEx reserves, and an 8%–10% management fee stress-tests whether a deal still cash-flows when a tenant moves out, an HVAC fails, or you hand management to a local company later.",
  },
  {
    question: "How do Single-Family, Duplex, and Condo rental returns compare?",
    answer:
      "Duplexes (2-unit small multifamily) typically generate higher gross rent per dollar of purchase price and stronger Cap Rates because two leases share one roof and lot. Condos often carry $250–$600+/month HOA fees that compress monthly cash flow, though exterior maintenance is lower.",
  },
  {
    question: "Is my rental property underwriting data kept private?",
    answer:
      "Yes. Every NOI, Cap Rate, Cash-on-Cash, DSCR, rent sensitivity table, and Copy Summary calculation runs 100% locally in your browser with zero sign-up and zero server uploads. For informational estimates only — not financial, real estate, or tax advice.",
  },
];

export default function RentalPropertyCalculatorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="Rental Property Calculator"
      heading={["US Rental Property", "Calculator"]}
      intro="Underwrite any US buy-and-hold rental deal in seconds. Enter purchase price, down payment, mortgage APR, monthly rent, vacancy %, property taxes, insurance, HOA, maintenance, and management fees to compute Monthly Cash Flow, Annual NOI, Cap Rate %, Cash-on-Cash Return %, and DSCR."
      description={DESCRIPTION}
      updated={UPDATED}
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          Enter <strong>Purchase Price</strong>, <strong>Down Payment %</strong>,{" "}
          <strong>Closing/Rehab</strong>, <strong>Mortgage APR</strong>,{" "}
          <strong>Monthly Rent</strong>, <strong>Vacancy %</strong>, and all{" "}
          <strong>Operating Expenses</strong> (Tax, Insurance, HOA, Maintenance,
          Management)—or switch between <strong>Single-Family</strong>,{" "}
          <strong>Duplex</strong>, and <strong>Condo</strong> presets—to
          calculate <strong>Monthly Cash Flow</strong>,{" "}
          <strong>Annual NOI</strong>, <strong>Cap Rate %</strong>,{" "}
          <strong>Cash-on-Cash Return %</strong>, rent stress-test rows, and{" "}
          <strong>Copy Summary</strong>.{" "}
          <strong>
            For informational estimates only — not financial, real estate, or
            tax advice.
          </strong>
        </>
      }
      related={[
        { href: "/mortgage-calculator", label: "US Mortgage (PITI) Calculator" },
        { href: "/roi-calculator", label: "Return on Investment (ROI) Calculator" },
        { href: "/home-affordability-calculator", label: "US Home Affordability (28/36 DTI) Calculator" },
        { href: "/refinance-calculator", label: "US Mortgage Refinance Calculator" },
        { href: "/rent-vs-buy-calculator", label: "US Rent vs. Buy Calculator" },
        { href: "/down-payment-calculator", label: "US Home Down Payment Calculator" },
        { href: "/heloc-calculator", label: "US HELOC (Home Equity) Calculator" },
        { href: "/", label: "Random Topic Generator" },
      ]}
      content={
        <>
          <SectionTitle>
            Single-Family vs. Duplex vs. Condo Rental Benchmark Comparison
          </SectionTitle>
          <p>
            Compare how purchase price, HOA dues, and multi-unit rent density
            shape <strong>Annual NOI</strong>, <strong>Cap Rate %</strong>,{" "}
            <strong>Monthly Cash Flow</strong>, and{" "}
            <strong>Cash-on-Cash Return %</strong> across our three US rental
            property presets:
          </p>
          <div className="overflow-x-auto">
            <table
              className="w-full text-sm border-collapse"
              data-rental-property-reference-table
            >
              <thead>
                <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                  <th className="py-2 pr-3">Property Type</th>
                  <th className="py-2 pr-3">Price</th>
                  <th className="py-2 pr-3">Gross Rent</th>
                  <th className="py-2 pr-3">Annual NOI</th>
                  <th className="py-2 pr-3">Cap Rate</th>
                  <th className="py-2 pr-3">Cash Flow</th>
                  <th className="py-2">Cash-on-Cash</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06] tabular-nums">
                {RENTAL_PROPERTY_REFERENCE_TABLE.map((row) => (
                  <tr key={row.propertyType}>
                    <td className="py-2 pr-3 font-semibold text-[var(--text-primary)] whitespace-nowrap">
                      {row.propertyType}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-[var(--text-secondary)] whitespace-nowrap">
                      {row.purchasePrice}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-[var(--text-secondary)] whitespace-nowrap">
                      {row.monthlyRent}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-[var(--text-primary)] whitespace-nowrap">
                      {row.annualNoi}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs font-semibold text-[var(--neon-cyan)] whitespace-nowrap">
                      {row.capRate}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-emerald-300 whitespace-nowrap">
                      {row.monthlyCashFlow}
                    </td>
                    <td className="py-2 font-mono text-xs font-semibold text-emerald-300 whitespace-nowrap">
                      {row.cashOnCash}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>
            Core real estate investing formulas used in this calculator
          </SectionTitle>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <strong>Annual NOI:</strong>{" "}
              <code>
                NOI = (Monthly Rent × (1 − Vacancy %) − Monthly OpEx) × 12
              </code>
              , where OpEx includes property tax, landlord insurance, HOA,
              maintenance/CapEx, and management fees on collected rent.
            </li>
            <li>
              <strong>Cap Rate (%):</strong>{" "}
              <code>Cap Rate = (Annual NOI ÷ Purchase Price) × 100</code>.
            </li>
            <li>
              <strong>Monthly Cash Flow &amp; Cash-on-Cash Return (%):</strong>{" "}
              <code>Monthly Cash Flow = Monthly NOI − Mortgage P&amp;I</code>;{" "}
              <code>
                Cash-on-Cash % = (Annual Cash Flow ÷ (Down Payment + Closing &amp; Rehab)) × 100
              </code>
              .
            </li>
            <li>
              <strong>DSCR (Debt Service Coverage Ratio):</strong>{" "}
              <code>DSCR = Annual NOI ÷ Annual Mortgage P&amp;I</code>. Most US
              DSCR investment loan lenders look for <code>1.20×</code> or higher.
            </li>
            <li>
              <strong>Important disclaimer:</strong> For informational estimates
              only — not financial, real estate, or tax advice. Always verify
              local county taxes, landlord insurance quotes, HOA rental caps,
              and 27.5-year IRS residential depreciation rules with licensed
              professionals.
            </li>
          </ul>

          <SectionTitle>
            More free US real estate, mortgage &amp; ROI calculators
          </SectionTitle>
          <p>
            Underwriting an entire real estate portfolio? Model full monthly
            PITI and amortization schedules on our{" "}
            <a href="/mortgage-calculator" className={linkClass}>
              US Mortgage Calculator
            </a>
            , compare total and annualized return across stocks vs. real estate
            on the{" "}
            <a href="/roi-calculator" className={linkClass}>
              ROI Calculator
            </a>
            , check personal 28/36 DTI buying power on our{" "}
            <a href="/home-affordability-calculator" className={linkClass}>
              Home Affordability Calculator
            </a>
            , evaluate BRRRR or rate-drop refinancing on the{" "}
            <a href="/refinance-calculator" className={linkClass}>
              Mortgage Refinance Calculator
            </a>
            , compare upfront 15%–25% down payment and closing cash on our{" "}
            <a href="/down-payment-calculator" className={linkClass}>
              Down Payment Calculator
            </a>
            , test leveraging existing equity for your next down payment on the{" "}
            <a href="/heloc-calculator" className={linkClass}>
              US HELOC Calculator
            </a>
            , compare owning vs. renting a primary residence on our{" "}
            <a href="/rent-vs-buy-calculator" className={linkClass}>
              US Rent vs. Buy Calculator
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
      <RentalPropertyCalculatorApp />
    </GeneratorPageShell>
  );
}
