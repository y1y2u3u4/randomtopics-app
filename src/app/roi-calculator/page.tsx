/* eslint-disable @next/next/no-html-link-for-pages -- cross-tool links use native <a href> for full-document Mediavine navigation (PR #410) */
import type { Metadata } from "next";
import GeneratorPageShell, {
  SectionTitle,
  linkClass,
} from "@/components/generators/GeneratorPageShell";
import RoiCalculatorApp from "@/components/generators/RoiCalculatorApp";
import { ROI_BENCHMARK_TABLE } from "@/lib/generators/roiCalculator";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/roi-calculator";
const UPDATED = "2026-12-15";
const TITLE = "ROI Calculator — Total Return, Net Gain & Annualized ROI";
const DESCRIPTION =
  "Free ROI calculator: enter initial investment, final value or net gain, and holding period (years or months) for total ROI %, annualized ROI & 3 presets.";

const SOCIAL = generatorSocial({
  card: "random-number-generator",
  title: TITLE,
  description: DESCRIPTION,
  alt: "ROI Calculator — Enter Initial Investment, Final Value or Net Gain, and Holding Period in years or months to calculate Total ROI %, Net Profit, Annualized ROI %, Return Multiple, and Stocks/Real Estate/Paid Ads presets",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "roi calculator",
    "return on investment calculator",
    "annualized roi calculator",
    "investment roi formula",
    "real estate roi calculator",
    "marketing roi calculator",
    "stock return on investment calculator",
    "net gain roi calculator",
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
    question: "How do you calculate Return on Investment (ROI %)?",
    answer:
      "Subtract your Initial Investment from your Final Value to find Net Gain, divide by Initial Investment, and multiply by 100: Total ROI % = ((Final Value − Initial Investment) ÷ Initial Investment) × 100. For example, investing $25,000 and finishing at $42,500 produces a $17,500 net gain and a +70.00% total ROI.",
  },
  {
    question: "What is the difference between Total ROI and Annualized ROI?",
    answer:
      "Total ROI measures your cumulative percentage gain over the entire period without considering how long it took. Annualized ROI normalizes that gain into an equivalent yearly compound rate—Annualized ROI = ((Final ÷ Initial)^(1 ÷ Years) − 1) × 100—so you can fairly compare a 9-month flip against a 5-year stock holding.",
  },
  {
    question: "Can I enter Net Profit directly instead of Final Value?",
    answer:
      "Yes. Toggle the Return Input Mode to Net Gain ($) and enter your profit (or a negative number for a loss). The calculator automatically reconstructs Final Value = Initial Investment + Net Gain and updates both Total ROI % and Annualized ROI %.",
  },
  {
    question: "How does ROI compare to ROAS for paid advertising campaigns?",
    answer:
      "ROAS (Return on Ad Spend) is Gross Revenue ÷ Ad Spend (our Return Multiple, such as 2.90×), while Marketing ROI subtracts the ad cost first: ((Revenue − Ad Spend) ÷ Ad Spend) × 100. A 2.90× ROAS equals a +190% campaign ROI before product COGS.",
  },
  {
    question: "Why can Annualized ROI look extreme on very short holding periods?",
    answer:
      "Annualized ROI assumes you could continuously reinvest capital at the exact same pace for a full 12 months. For short 1-to-3-month marketing campaigns or quick flips, focus primarily on Total ROI %, Net Profit, and Return Multiple alongside the annualized pace.",
  },
  {
    question: "Is my investment or ad-spend data sent to a server?",
    answer:
      "Never. Every ROI, Annualized ROI, holding-period sensitivity table, and Copy Summary runs 100% locally in your browser with zero sign-up and zero data uploaded.",
  },
];

export default function RoiCalculatorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="ROI Calculator"
      heading={["Return on Investment (ROI)", "Calculator"]}
      intro="Enter your Initial Investment, Final Value (or Net Profit/Loss), and Holding Period in years or months to calculate exact Total ROI %, Net Gain, Annualized ROI %, and Return Multiple. Includes Stocks, Real Estate, and Paid Ads presets."
      description={DESCRIPTION}
      updated={UPDATED}
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          Enter your <strong>Initial Investment ($)</strong>, switch between{" "}
          <strong>Final Value ($)</strong> or <strong>Net Gain ($)</strong>,
          and pick a <strong>Holding Period in Years or Months</strong>—or tap
          one of 3 presets (<strong>Stocks / S&amp;P 500</strong>,{" "}
          <strong>Real Estate Deal</strong>, <strong>Paid Ads Campaign</strong>
          )—to compute <strong>Total ROI %</strong>,{" "}
          <strong>Net Profit ($)</strong>, <strong>Annualized ROI %</strong>,{" "}
          <strong>Return Multiple</strong>, a holding-period comparison table,
          and <strong>Copy Summary</strong>.{" "}
          <strong>
            For informational estimates only — not financial, investment, or tax
            advice.
          </strong>
        </>
      }
      related={[
        { href: "/rental-property-calculator", label: "US Rental Property Cash Flow Calculator" },
        { href: "/home-affordability-calculator", label: "US Home Affordability (28/36 DTI) Calculator" },
        { href: "/refinance-calculator", label: "US Mortgage Refinance Calculator" },
        { href: "/cagr-calculator", label: "CAGR Compound Growth Calculator" },
        { href: "/investment-calculator", label: "Investment & Index Fund Calculator" },
        { href: "/profit-margin-calculator", label: "Profit Margin & Target Price Calculator" },
        { href: "/break-even-calculator", label: "Break-Even Point Calculator" },
        { href: "/emergency-fund-calculator", label: "Emergency Fund Goal Calculator" },
        { href: "/savings-calculator", label: "High-Yield Savings APY Calculator" },
        { href: "/budget-calculator", label: "50/30/20 Monthly Budget Calculator" },
        { href: "/", label: "Random Topic Generator" },
      ]}
      content={
        <>
          <SectionTitle>
            Typical US ROI &amp; annualized return benchmarks by asset class
          </SectionTitle>
          <p>
            Always compare an investment&apos;s <strong>Annualized ROI</strong>{" "}
            against risk-free cash yields and long-term index benchmarks over a
            similar holding horizon:
          </p>
          <div className="overflow-x-auto">
            <table
              className="w-full text-sm border-collapse"
              data-roi-benchmark-table
            >
              <thead>
                <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                  <th className="py-2 pr-3">Asset / Channel</th>
                  <th className="py-2 pr-3">Typical Return</th>
                  <th className="py-2 pr-3">Holding Horizon</th>
                  <th className="py-2 pr-3">Risk Level</th>
                  <th className="py-2">Key Context</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06] tabular-nums">
                {ROI_BENCHMARK_TABLE.map((row) => (
                  <tr key={row.assetClass}>
                    <td className="py-2 pr-3 font-semibold text-[var(--text-primary)] whitespace-nowrap">
                      {row.assetClass}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs font-bold text-emerald-300 whitespace-nowrap">
                      {row.typicalAnnualized}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-[var(--neon-cyan)] whitespace-nowrap">
                      {row.typicalHorizon}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-amber-300 whitespace-nowrap">
                      {row.riskProfile}
                    </td>
                    <td className="py-2 text-xs text-[var(--text-secondary)]">
                      {row.contextNote}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>
            Exact ROI &amp; Annualized ROI formulas
          </SectionTitle>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <strong>Net Gain ($):</strong>{" "}
              <code>Net Gain = Final Value − Initial Investment</code> (or
              enter Net Gain directly in Net Gain mode).
            </li>
            <li>
              <strong>Total ROI (%):</strong>{" "}
              <code>Total ROI % = (Net Gain ÷ Initial Investment) × 100</code>.
            </li>
            <li>
              <strong>Annualized ROI (%):</strong>{" "}
              <code>
                Annualized ROI % = ((Final Value ÷ Initial Investment)^(1 ÷
                Years) − 1) × 100
              </code>
              , where <code>Years = Months ÷ 12</code> when entering a monthly
              holding period.
            </li>
            <li>
              <strong>Include all real costs:</strong> For the sharpest accuracy
              on real estate or ad campaigns, add closing costs, repairs,
              brokerage fees, or fulfillment COGS into your Initial Investment.
            </li>
            <li>
              <strong>Important notice:</strong> For informational estimates
              only — not financial, investment, or tax advice. Past returns do
              not guarantee future investment performance.
            </li>
          </ul>

          <SectionTitle>More free US investing, growth &amp; business calculators</SectionTitle>
          <p>
            Comparing deals across multi-year timelines or building a complete
            investing plan? Generate a full year-by-year compounding schedule on
            our{" "}
            <a href="/cagr-calculator" className={linkClass}>
              CAGR Calculator
            </a>
            , model recurring dollar-cost-averaging index returns across 3
            scenarios on the{" "}
            <a href="/investment-calculator" className={linkClass}>
              Investment Calculator
            </a>
            , size your 3-to-12-month cash safety net before taking market risk
            on our{" "}
            <a href="/emergency-fund-calculator" className={linkClass}>
              Emergency Fund Calculator
            </a>
            , project risk-free HYSA growth on the{" "}
            <a href="/savings-calculator" className={linkClass}>
              High-Yield Savings Calculator
            </a>
            , compute unit gross margins and reverse target prices on our{" "}
            <a href="/profit-margin-calculator" className={linkClass}>
              Profit Margin Calculator
            </a>
            , find monthly break-even sales volume on the{" "}
            <a href="/break-even-calculator" className={linkClass}>
              Break-Even Calculator
            </a>
            , organize monthly cash flow on our{" "}
            <a href="/budget-calculator" className={linkClass}>
              50/30/20 Budget Calculator
            </a>
            , underwrite real estate cash flow, NOI, Cap Rate, and Cash-on-Cash Return on the{" "}
            <a href="/rental-property-calculator" className={linkClass}>
              Rental Property Calculator
            </a>
            , calculate 28/36 DTI home budgets on our{" "}
            <a href="/home-affordability-calculator" className={linkClass}>
              Home Affordability Calculator
            </a>
            , evaluate mortgage refinance break-even savings on the{" "}
            <a href="/refinance-calculator" className={linkClass}>
              Mortgage Refinance Calculator
            </a>
            , or explore all free browser utilities on{" "}
            <a href="/" className={linkClass}>
              Random Topics
            </a>
            .
          </p>
        </>
      }
    >
      <RoiCalculatorApp />
    </GeneratorPageShell>
  );
}
