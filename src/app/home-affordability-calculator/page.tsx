/* eslint-disable @next/next/no-html-link-for-pages -- cross-tool links use native <a href> for full-document Mediavine navigation (PR #410) */
import type { Metadata } from "next";
import GeneratorPageShell, {
  SectionTitle,
  linkClass,
} from "@/components/generators/GeneratorPageShell";
import HomeAffordabilityCalculatorApp from "@/components/generators/HomeAffordabilityCalculatorApp";
import { HOME_AFFORDABILITY_REFERENCE_TABLE } from "@/lib/generators/homeAffordabilityCalculator";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/home-affordability-calculator";
const UPDATED = "2026-12-15";
const TITLE = "Home Affordability Calculator — 28/36 DTI & Monthly PITI";
const DESCRIPTION =
  "Free US home affordability calculator: estimate Conservative, Comfortable (28/36 DTI) & Stretch house prices with full monthly PITI breakdown and 3 presets.";

const SOCIAL = generatorSocial({
  card: "random-number-generator",
  title: TITLE,
  description: DESCRIPTION,
  alt: "US Home Affordability Calculator — Calculate Conservative, Comfortable (28/36 DTI), and Stretch home price tiers from household income, existing monthly debts, down payment cash, APR, property tax, and insurance with PITI breakdown",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "home affordability calculator",
    "how much house can i afford calculator",
    "28 36 rule mortgage calculator",
    "dti home affordability calculator",
    "house affordability calculator by income",
    "mortgage affordability piti calculator",
    "conservative comfortable stretch home budget",
    "us house budget calculator",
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
    question: "What is the US 28/36 DTI rule for buying a home?",
    answer:
      "The classic 28/36 Debt-to-Income (DTI) rule states that your total monthly housing payment (PITI: Principal, Interest, Property Taxes, Homeowners Insurance, plus PMI/HOA) should not exceed 28% of gross monthly income (front-end DTI), and all monthly debt payments combined—including housing, auto loans, student loans, and credit card minimums—should not exceed 36% of gross monthly income (back-end DTI).",
  },
  {
    question: "What is the difference between Conservative, Comfortable, and Stretch tiers?",
    answer:
      "Conservative (25% front-end / 33% back-end DTI) leaves extra room for retirement investing and emergency savings. Comfortable (28% / 36% DTI) follows the classic US conventional mortgage standard. Stretch (31% / 43% DTI) reflects the upper Qualified Mortgage (QM) and FHA debt-to-income ceiling where lenders may still approve borrowers with strong credit.",
  },
  {
    question: "How do existing monthly debts reduce how much house I can afford?",
    answer:
      "Every $100 in monthly car, student loan, or credit card payments directly subtracts $100 from your back-end DTI housing allowance. At 6.5% APR over 30 years, $500/month in existing debt can reduce your maximum home purchase price by roughly $65,000–$79,000 once back-end DTI becomes the binding cap.",
  },
  {
    question: "Does this calculator include PMI, property taxes, and homeowners insurance?",
    answer:
      "Yes. Unlike basic principal-and-interest calculators, this tool solves for your true monthly PITI ceiling—including county property tax rate (%/yr), annual homeowners insurance, optional HOA dues, and automatic 0.80%/yr Private Mortgage Insurance (PMI) whenever your down payment cash is below 20% of the home price.",
  },
  {
    question: "Should I spend up to the Stretch DTI home price?",
    answer:
      "Usually no. Being approved by a lender at 43% back-end DTI does not account for federal/state income taxes, 401(k) contributions, childcare, utilities, or home maintenance (1%–2% of home value per year). Most financial planners recommend targeting the Conservative or Comfortable tier.",
  },
  {
    question: "Is my household income and debt information kept private?",
    answer:
      "Yes. Every 28/36 DTI calculation, tier comparison, PITI bar, and Copy Summary runs 100% locally in your browser with zero sign-up and zero server uploads. For informational estimates only — not financial, mortgage, or real estate advice.",
  },
];

export default function HomeAffordabilityCalculatorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="Home Affordability Calculator"
      heading={["US Home Affordability", "Calculator"]}
      intro="Find out how much house you can realistically afford using US 28%/36% DTI rules. Enter your household income, existing monthly debts, down payment cash, APR, property tax rate, and insurance to compare Conservative, Comfortable, and Stretch home prices with full monthly PITI breakdowns."
      description={DESCRIPTION}
      updated={UPDATED}
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          Enter your <strong>Annual Household Income</strong>,{" "}
          <strong>Existing Monthly Debts</strong>,{" "}
          <strong>Down Payment Cash</strong>, <strong>Mortgage APR</strong>,{" "}
          <strong>Property Tax Rate (%)</strong>, and{" "}
          <strong>Annual Insurance</strong>—or load one of 3 US homebuyer
          presets—to solve <strong>Conservative (25/33)</strong>,{" "}
          <strong>Comfortable (28/36)</strong>, and{" "}
          <strong>Stretch (31/43)</strong> home price tiers with full monthly{" "}
          <strong>PITI + PMI breakdowns</strong> and{" "}
          <strong>Copy Summary</strong>.{" "}
          <strong>
            For informational estimates only — not financial, mortgage, or real
            estate advice.
          </strong>
        </>
      }
      related={[
        { href: "/mortgage-calculator", label: "US Mortgage (PITI) Calculator" },
        { href: "/down-payment-calculator", label: "US Home Down Payment Calculator" },
        { href: "/rent-vs-buy-calculator", label: "US Rent vs. Buy Calculator" },
        { href: "/refinance-calculator", label: "US Mortgage Refinance Calculator" },
        { href: "/rental-property-calculator", label: "US Rental Property Cash Flow Calculator" },
        { href: "/heloc-calculator", label: "US HELOC (Home Equity) Calculator" },
        { href: "/roi-calculator", label: "Return on Investment (ROI) Calculator" },
        { href: "/", label: "Random Topic Generator" },
      ]}
      content={
        <>
          <SectionTitle>
            US Home Affordability by Household Income (28/36 DTI, 6.5% APR, 30-Yr Fixed)
          </SectionTitle>
          <p>
            See how gross annual income translates into <strong>Conservative</strong>,{" "}
            <strong>Comfortable (28/36 Rule)</strong>, and{" "}
            <strong>Stretch</strong> home budgets assuming <code>1.15%</code>{" "}
            property taxes, typical household debts, and a 30-year fixed mortgage
            at <code>6.50%</code> APR:
          </p>
          <div className="overflow-x-auto">
            <table
              className="w-full text-sm border-collapse"
              data-home-affordability-reference-table
            >
              <thead>
                <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                  <th className="py-2 pr-3">Annual Income</th>
                  <th className="py-2 pr-3">Down Cash</th>
                  <th className="py-2 pr-3">Conservative (25/33)</th>
                  <th className="py-2 pr-3">Comfortable (28/36)</th>
                  <th className="py-2 pr-3">Stretch (31/43)</th>
                  <th className="py-2">28/36 PITI</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06] tabular-nums">
                {HOME_AFFORDABILITY_REFERENCE_TABLE.map((row) => (
                  <tr key={row.incomeLabel}>
                    <td className="py-2 pr-3 font-semibold text-[var(--text-primary)] whitespace-nowrap">
                      {row.incomeLabel}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-[var(--text-secondary)] whitespace-nowrap">
                      {row.downCash}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-emerald-300 whitespace-nowrap">
                      {row.conservativePrice}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs font-bold text-[var(--neon-cyan)] whitespace-nowrap">
                      {row.comfortablePrice}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-amber-300 whitespace-nowrap">
                      {row.stretchPrice}
                    </td>
                    <td className="py-2 font-mono text-xs text-[var(--text-secondary)] whitespace-nowrap">
                      {row.comfortablePiti}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>
            How US lenders calculate your maximum home price
          </SectionTitle>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <strong>Two DTI ceilings apply simultaneously:</strong> Your
              allowed monthly PITI equals{" "}
              <code>
                min(Gross Monthly Income × Front %, Gross Monthly Income × Back % − Existing Debts)
              </code>
              . Paying off high-payment auto loans before applying often unlocks
              more home equity than saving the same dollars for a down payment.
            </li>
            <li>
              <strong>Full PITI + PMI matters:</strong> Because property taxes
              scale directly with purchase price and conventional PMI (~0.80%/yr)
              triggers whenever down payment cash is under 20%, a higher-tax
              county shrinks your maximum purchase price even at the exact same
              income.
            </li>
            <li>
              <strong>Keep cash reserves for closing:</strong> Remember to set
              aside an additional <code>2%–5%</code> of the purchase price for
              buyer closing costs plus a 3–6 month emergency fund outside your
              down payment cash.
            </li>
            <li>
              <strong>Important disclaimer:</strong> For informational estimates
              only — not financial, mortgage, or real estate advice. Request an
              official pre-approval and Loan Estimate from a licensed lender.
            </li>
          </ul>

          <SectionTitle>
            More free US mortgage, real estate &amp; home equity calculators
          </SectionTitle>
          <p>
            Ready to test a specific property or compare financing strategies?
            Build a complete amortization schedule on our{" "}
            <a href="/mortgage-calculator" className={linkClass}>
              US Mortgage Calculator
            </a>
            , compare 3%–20% upfront cash-to-close tiers on the{" "}
            <a href="/down-payment-calculator" className={linkClass}>
              Down Payment Calculator
            </a>
            , weigh buying against renting and investing on our{" "}
            <a href="/rent-vs-buy-calculator" className={linkClass}>
              US Rent vs. Buy Calculator
            </a>
            , evaluate lowering your existing rate on the{" "}
            <a href="/refinance-calculator" className={linkClass}>
              Mortgage Refinance Calculator
            </a>
            , analyze investment cash flow and Cap Rate on our{" "}
            <a href="/rental-property-calculator" className={linkClass}>
              Rental Property Calculator
            </a>
            , estimate tappable home equity on the{" "}
            <a href="/heloc-calculator" className={linkClass}>
              US HELOC Calculator
            </a>
            , measure annualized deal performance with our{" "}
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
      <HomeAffordabilityCalculatorApp />
    </GeneratorPageShell>
  );
}
