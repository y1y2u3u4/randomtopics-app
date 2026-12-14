/* eslint-disable @next/next/no-html-link-for-pages -- cross-tool links use native <a href> for full-document Mediavine navigation (PR #410) */
import type { Metadata } from "next";
import GeneratorPageShell, {
  SectionTitle,
  linkClass,
} from "@/components/generators/GeneratorPageShell";
import RentVsBuyCalculatorApp from "@/components/generators/RentVsBuyCalculatorApp";
import { RENT_VS_BUY_REFERENCE_TABLE } from "@/lib/generators/rentVsBuyCalculator";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/rent-vs-buy-calculator";
const UPDATED = "2026-12-14";
const TITLE = "Rent vs Buy Calculator — US Break-Even & Net Worth";
const DESCRIPTION =
  "Free US rent vs buy calculator: compare home price, mortgage rate, property tax, maintenance, rent & investment return to find break-even year & net worth.";

const SOCIAL = generatorSocial({
  card: "random-number-generator",
  title: TITLE,
  description: DESCRIPTION,
  alt: "US Rent vs Buy Calculator — Compare home purchase price, down payment, mortgage APR, holding period, rent, property taxes, maintenance, and investment return to calculate break-even year and net worth difference",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "rent vs buy calculator",
    "should i rent or buy a house calculator",
    "buy vs rent break even calculator",
    "us rent vs buy net worth calculator",
    "home buying vs renting opportunity cost",
    "rent vs mortgage calculator",
    "5 year rule buying a house calculator",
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
    question: "How is the Rent vs. Buy break-even year calculated?",
    answer:
      "The break-even year is the first year in which a homeowner's net worth after selling costs (home value minus remaining mortgage balance and 6% selling fees, plus any invested monthly savings) equals or exceeds a renter's invested portfolio (down payment, 3% buyer closing costs, and monthly cash-flow savings compounded at your expected investment return).",
  },
  {
    question: "Why does renting often beat buying on a 5-year stay?",
    answer:
      "Homeownership carries steep upfront and exit transaction costs—typically ~3% in buyer closing costs and ~6% in agent commissions and seller closing costs. Over 5 years, early mortgage payments go mostly toward interest rather than equity, so renting and investing the down payment often produces higher net worth unless home appreciation or rent is unusually high.",
  },
  {
    question: "What ongoing homeownership costs are included besides mortgage P&I?",
    answer:
      "Beyond fixed-rate 30-year principal and interest, this calculator includes annual property taxes (scaled as home value appreciates), annual maintenance and homeowners insurance, 3% buying closing costs, 6% selling costs, and automatic 0.80%/year PMI whenever your down payment is below 20% until your loan reaches 80% LTV.",
  },
  {
    question: "How does investment return rate affect the rent vs. buy decision?",
    answer:
      "Investment return measures the opportunity cost of locking your down payment and closing costs into home equity. A higher stock-market return (such as 7%–8% in diversified index funds) boosts the renter's portfolio and pushes the buying break-even year further out, while lower expected investment returns favor buying sooner.",
  },
  {
    question: "What is the price-to-rent ratio rule of thumb in US housing?",
    answer:
      "Divide the home purchase price by annual rent (monthly rent × 12). Ratios of 15× or below generally favor buying within 5–7 years, ratios between 16× and 20× depend heavily on mortgage rates and how long you stay, and ratios above 20× (common in high-cost coastal metros) typically favor renting and investing.",
  },
  {
    question: "Is my housing and financial data kept private?",
    answer:
      "Yes. Every monthly amortization step, investment return projection, SVG trajectory chart, CSV export, and Copy Summary runs 100% locally in your browser with zero sign-up and zero data sent to any server. For informational estimates only — not financial, real estate, or tax advice.",
  },
];

export default function RentVsBuyCalculatorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="Rent vs Buy Calculator"
      heading={["US Rent vs. Buy", "Calculator"]}
      intro="Compare buying a home against renting and investing the difference across any 1–30 year horizon—factoring mortgage APR, down payment, PMI, property taxes, maintenance, closing costs, and investment returns to pinpoint your exact Break-Even Year and net worth difference."
      description={DESCRIPTION}
      updated={UPDATED}
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          Enter <strong>Home Price</strong>, <strong>Down Payment %</strong>,{" "}
          <strong>Mortgage Rate</strong>, <strong>Holding Period</strong>,{" "}
          <strong>Monthly Rent</strong>,{" "}
          <strong>Property Tax &amp; Maintenance %</strong>, and{" "}
          <strong>Investment Return %</strong>—or load one of 3 US presets (
          <strong>Starter Home</strong>, <strong>High-Cost Metro</strong>, or{" "}
          <strong>5-Year Stay</strong>)—to calculate your{" "}
          <strong>Break-Even Year</strong>,{" "}
          <strong>Total Cost Comparison</strong>,{" "}
          <strong>Net Worth Difference</strong>, SVG chart, and{" "}
          <strong>Copy Summary</strong>.{" "}
          <strong>
            For informational estimates only — not financial, real estate, or
            tax advice.
          </strong>
        </>
      }
      related={[
        { href: "/home-affordability-calculator", label: "US Home Affordability (28/36 DTI) Calculator" },
        { href: "/refinance-calculator", label: "US Mortgage Refinance Calculator" },
        { href: "/rental-property-calculator", label: "US Rental Property Cash Flow Calculator" },
        { href: "/mortgage-calculator", label: "US Mortgage (PITI) Calculator" },
        { href: "/down-payment-calculator", label: "US Home Down Payment Calculator" },
        { href: "/heloc-calculator", label: "US HELOC (Home Equity) Calculator" },
        { href: "/apr-calculator", label: "True APR & Loan Fee Calculator" },
        { href: "/cd-calculator", label: "US CD (Certificate of Deposit) Calculator" },
        { href: "/inflation-calculator", label: "US Inflation & Purchasing Power Calculator" },
        { href: "/savings-calculator", label: "High-Yield Savings Calculator" },
        { href: "/investment-calculator", label: "Investment & Index Fund Calculator" },
        { href: "/retirement-calculator", label: "US 401(k) & Retirement Calculator" },
        { href: "/student-loan-calculator", label: "US Student Loan Calculator" },
        { href: "/", label: "Random Topic Generator" },
      ]}
      content={
        <>
          <SectionTitle>
            US Rent vs. Buy Break-Even Benchmark Table (20% Down, 6.5% APR, 7% Return)
          </SectionTitle>
          <p>
            See how the local <strong>price-to-rent ratio</strong> drives the
            break-even timeline and 10-year net worth outcome across four
            typical US housing markets (assuming <code>3.5%</code> home
            appreciation, <code>3.0%</code> annual rent growth,{" "}
            <code>1.15%</code> property tax, and <code>1.25%</code> maintenance
            &amp; insurance):
          </p>
          <div className="overflow-x-auto">
            <table
              className="w-full text-sm border-collapse"
              data-rent-vs-buy-reference-table
            >
              <thead>
                <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                  <th className="py-2 pr-3">Market Profile</th>
                  <th className="py-2 pr-3">Home Price</th>
                  <th className="py-2 pr-3">Monthly Rent</th>
                  <th className="py-2 pr-3">Price / Rent</th>
                  <th className="py-2 pr-3">Break-Even</th>
                  <th className="py-2">10-Yr Net Worth Lead</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06] tabular-nums">
                {RENT_VS_BUY_REFERENCE_TABLE.map((row) => (
                  <tr key={row.scenario}>
                    <td className="py-2 pr-3 font-semibold text-[var(--text-primary)] whitespace-nowrap">
                      {row.scenario}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-[var(--text-secondary)] whitespace-nowrap">
                      {row.homePrice}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-[var(--text-secondary)] whitespace-nowrap">
                      {row.monthlyRent}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-[var(--neon-cyan)] whitespace-nowrap">
                      {row.priceToRent}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-amber-300 whitespace-nowrap">
                      {row.breakEven}
                    </td>
                    <td className="py-2 font-mono text-xs font-semibold text-emerald-300 whitespace-nowrap">
                      {row.tenYearWinner}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>
            Key factors that flip the Rent vs. Buy math
          </SectionTitle>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <strong>Length of stay is #1:</strong> Spreading ~9% in combined
              buying and selling transaction costs over 10–15 years dramatically
              lowers annualized friction compared to moving after 3–5 years.
            </li>
            <li>
              <strong>Unrecoverable costs vs. equity building:</strong> Rent is
              100% unrecoverable, while buying also has unrecoverable costs—mortgage
              interest, property tax, maintenance, insurance, HOA, PMI, and
              transaction fees. Only principal paydown and appreciation build
              equity.
            </li>
            <li>
              <strong>Discipline to invest the difference:</strong> Renting only
              builds wealth on paper if you actually invest your down payment
              and monthly cash-flow savings into index funds, Treasury bills, or
              high-yield CDs rather than spending them.
            </li>
            <li>
              <strong>Important disclaimer:</strong> For informational estimates
              only — not financial, real estate, or tax advice. Consult a
              licensed mortgage advisor and CPA for itemization, SALT cap, and
              local closing-cost guidance.
            </li>
          </ul>

          <SectionTitle>More free US housing, savings &amp; personal finance calculators</SectionTitle>
          <p>
            Comparing full monthly housing cash flow alongside your long-term
            savings plan? Break down P&amp;I, property tax, insurance, HOA, and
            PMI on our{" "}
            <a href="/mortgage-calculator" className={linkClass}>
              US Mortgage Calculator
            </a>
            , lock in fixed APY yields for your down-payment fund with the{" "}
            <a href="/cd-calculator" className={linkClass}>
              CD Calculator
            </a>{" "}
            or{" "}
            <a href="/savings-calculator" className={linkClass}>
              High-Yield Savings Calculator
            </a>
            , see how long-term US inflation erodes cash vs. fixed mortgage debt
            on our{" "}
            <a href="/inflation-calculator" className={linkClass}>
              US Inflation Calculator
            </a>
            , project index fund returns for your renter portfolio on the{" "}
            <a href="/investment-calculator" className={linkClass}>
              Investment Calculator
            </a>
            , plan your 401(k) nest egg with the{" "}
            <a href="/retirement-calculator" className={linkClass}>
              US Retirement Calculator
            </a>
            , factor education debt into your monthly DTI on our{" "}
            <a href="/student-loan-calculator" className={linkClass}>
              US Student Loan Calculator
            </a>
            , budget cash needed at closing across 3%–20% down on the{" "}
            <a href="/down-payment-calculator" className={linkClass}>
              Down Payment Calculator
            </a>
            , estimate home equity lines on our{" "}
            <a href="/heloc-calculator" className={linkClass}>
              US HELOC Calculator
            </a>
            , compare true lender APR after points and fees on the{" "}
            <a href="/apr-calculator" className={linkClass}>
              True APR Calculator
            </a>
            , check 28/36 DTI Conservative, Comfortable, and Stretch home budgets on our{" "}
            <a href="/home-affordability-calculator" className={linkClass}>
              Home Affordability Calculator
            </a>
            , estimate refinance monthly savings and break-even months on the{" "}
            <a href="/refinance-calculator" className={linkClass}>
              Mortgage Refinance Calculator
            </a>
            , model buy-and-hold rental cash flow, NOI, and Cap Rate on our{" "}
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
      <RentVsBuyCalculatorApp />
    </GeneratorPageShell>
  );
}
