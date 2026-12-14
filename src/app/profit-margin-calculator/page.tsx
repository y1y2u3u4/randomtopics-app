/* eslint-disable @next/next/no-html-link-for-pages -- cross-tool links use native <a href> for full-document Mediavine navigation (PR #410) */
import type { Metadata } from "next";
import GeneratorPageShell, {
  SectionTitle,
  linkClass,
} from "@/components/generators/GeneratorPageShell";
import ProfitMarginCalculatorApp from "@/components/generators/ProfitMarginCalculatorApp";
import { PROFIT_MARGIN_INDUSTRY_TABLE } from "@/lib/generators/profitMarginCalculator";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/profit-margin-calculator";
const UPDATED = "2026-12-15";
const TITLE = "Profit Margin Calculator — Gross Margin, Profit & Price";
const DESCRIPTION =
  "Free profit margin calculator: compute gross margin %, profit & markup from cost and price, or reverse-calculate suggested selling price with 3 presets.";

const SOCIAL = generatorSocial({
  card: "random-number-generator",
  title: TITLE,
  description: DESCRIPTION,
  alt: "Profit Margin Calculator — Switch between Cost + Selling Price to compute Gross Margin %, Gross Profit, and Equivalent Markup %, or Cost + Target Margin % to reverse-calculate Suggested Selling Price with an interactive Margin Ladder and 3 presets",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "profit margin calculator",
    "gross margin calculator",
    "margin calculator",
    "gross profit margin formula",
    "selling price from margin calculator",
    "target margin price calculator",
    "ecommerce profit margin calculator",
    "saas gross margin calculator",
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
    question: "How do you calculate gross profit margin percentage?",
    answer:
      "Subtract your unit Cost of Goods Sold (COGS) from your Selling Price to find Gross Profit, divide by the Selling Price, and multiply by 100: Gross Margin % = ((Selling Price − Cost) ÷ Selling Price) × 100. For example, an item costing $22 and selling for $65 earns $43 gross profit and a 66.15% gross profit margin.",
  },
  {
    question: "How do I find the selling price needed for a target gross margin?",
    answer:
      "Switch to Cost + Target % → Price mode and divide your unit cost by (1 − Target Margin ÷ 100). For example, if a product costs $40 and you want a 50% gross margin, compute $40 ÷ (1 − 0.50) = $80.00—not $40 × 1.50 ($60, which only yields a 33.33% margin).",
  },
  {
    question: "What is the difference between gross profit margin and markup?",
    answer:
      "Gross margin expresses profit as a percentage of selling price (Profit ÷ Price), whereas markup expresses profit as a percentage of cost (Profit ÷ Cost). Margin is always lower than markup for any profitable sale—for instance, a 100% markup (doubling your cost) equals a 50% gross margin.",
  },
  {
    question: "Why can gross profit margin never reach 100% when cost is above $0?",
    answer:
      "Because Gross Margin = (Price − Cost) ÷ Price = 1 − (Cost ÷ Price). As long as your unit cost is greater than $0, Cost ÷ Price stays strictly positive, so margin approaches 100% asymptotically without ever reaching it.",
  },
  {
    question: "What is a healthy gross profit margin for e-commerce, retail, and SaaS?",
    answer:
      "Healthy gross margins vary sharply by business model: brick-and-mortar retail commonly targets 45%–55% (keystone pricing), DTC e-commerce brands generally aim for 55%–70% to absorb ad spend and shipping, and B2B SaaS products typically run at 75%–90% gross margin.",
  },
  {
    question: "Is my pricing and cost data kept private?",
    answer:
      "Yes. Every gross margin calculation, reverse selling-price calculation, margin ladder update, and Copy Summary runs 100% locally in your browser with zero sign-up and zero data uploaded.",
  },
];

export default function ProfitMarginCalculatorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="Profit Margin Calculator"
      heading={["Profit Margin & Pricing", "Calculator"]}
      intro="Calculate exact gross profit margin %, unit gross profit, and equivalent markup % from Cost + Selling Price—or switch modes to reverse-calculate your Suggested Selling Price from a target gross margin %. Includes E-Commerce, SaaS, and Retail presets plus an interactive Margin Ladder."
      description={DESCRIPTION}
      updated={UPDATED}
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          Use <strong>Cost + Selling Price → Margin</strong> to compute{" "}
          <strong>Gross Margin %</strong>, <strong>Gross Profit ($)</strong>,{" "}
          and <strong>Equivalent Markup %</strong>, or flip to{" "}
          <strong>Cost + Target Margin % → Suggested Selling Price</strong> (
          <code>Cost ÷ (1 − Margin)</code>). Tap one of 3 business presets (
          <strong>E-Commerce DTC</strong>, <strong>B2B SaaS Plan</strong>,{" "}
          <strong>Brick &amp; Mortar Retail</strong>), explore the live{" "}
          <strong>10%–80% Margin Ladder</strong>, and click{" "}
          <strong>Copy Summary</strong>.{" "}
          <strong>
            For informational estimates only — not accounting, tax, or financial
            advice.
          </strong>
        </>
      }
      related={[
        { href: "/freelance-rate-calculator", label: "Freelance Hourly & Project Rate Calculator" },
        { href: "/self-employment-tax-calculator", label: "2026 US 1099 Self-Employment Tax Calculator" },
        { href: "/hourly-to-salary-calculator", label: "Hourly to Salary Calculator" },
        { href: "/roi-calculator", label: "ROI & Annualized Return Calculator" },
        { href: "/cagr-calculator", label: "CAGR Compound Growth Calculator" },
        { href: "/emergency-fund-calculator", label: "Emergency Fund Goal Calculator" },
        { href: "/markup-calculator", label: "Markup Calculator & Margin Chart" },
        { href: "/break-even-calculator", label: "Break-Even Point Calculator" },
        { href: "/discount-calculator", label: "Discount & Stackable Coupon Calculator" },
        { href: "/sales-tax-calculator", label: "US Sales Tax & Reverse Calculator" },
        { href: "/percentage-calculator", label: "Percentage Calculator (5-in-1)" },
        { href: "/budget-calculator", label: "50/30/20 Monthly Budget Calculator" },
        { href: "/investment-calculator", label: "Investment & Return Calculator" },
        { href: "/", label: "Random Topic Generator" },
      ]}
      content={
        <>
          <SectionTitle>
            Typical US gross profit margin benchmarks by industry
          </SectionTitle>
          <p>
            Comparing your unit economics against industry benchmarks helps you
            spot underpriced products early—especially before scaling paid ads
            or offering promotional discounts:
          </p>
          <div className="overflow-x-auto">
            <table
              className="w-full text-sm border-collapse"
              data-margin-industry-table
            >
              <thead>
                <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                  <th className="py-2 pr-3">Industry / Model</th>
                  <th className="py-2 pr-3">Typical Gross Margin</th>
                  <th className="py-2 pr-3">Equivalent Markup</th>
                  <th className="py-2 pr-3">Price on $100 Cost</th>
                  <th className="py-2">Pricing Takeaway</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06] tabular-nums">
                {PROFIT_MARGIN_INDUSTRY_TABLE.map((row) => (
                  <tr key={row.industry}>
                    <td className="py-2 pr-3 font-semibold text-[var(--text-primary)] whitespace-nowrap">
                      {row.industry}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs font-bold text-[var(--neon-cyan)] whitespace-nowrap">
                      {row.typicalMargin}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-amber-300 whitespace-nowrap">
                      {row.typicalMarkup}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-emerald-300 whitespace-nowrap">
                      {row.priceOn100Cost}
                    </td>
                    <td className="py-2 text-xs text-[var(--text-secondary)]">
                      {row.pricingNote}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>
            Exact profit margin &amp; reverse selling-price formulas
          </SectionTitle>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <strong>Gross Profit ($):</strong>{" "}
              <code>Gross Profit = Selling Price − Unit Cost</code>.
            </li>
            <li>
              <strong>Gross Profit Margin (%):</strong>{" "}
              <code>Margin % = ((Selling Price − Cost) ÷ Selling Price) × 100</code>.
            </li>
            <li>
              <strong>Reverse Target Selling Price:</strong>{" "}
              <code>Suggested Price = Cost ÷ (1 − Target Margin % ÷ 100)</code>.
              Avoid multiplying Cost by <code>(1 + Target Margin)</code>—that
              applies a markup instead of a margin and quietly shrinks profit.
            </li>
            <li>
              <strong>Converting Margin % to Markup %:</strong>{" "}
              <code>Markup % = (Margin % ÷ (100 − Margin %)) × 100</code>.
            </li>
            <li>
              <strong>Important notice:</strong> For informational estimates
              only — not accounting, tax, or financial advice. Include landed
              shipping, payment processing fees, and packaging in unit COGS for
              the sharpest pricing accuracy.
            </li>
          </ul>

          <SectionTitle>More free business pricing &amp; financial calculators</SectionTitle>
          <p>
            Pricing products across wholesale, retail, or SaaS? Convert any cost
            and markup percentage with our{" "}
            <a href="/markup-calculator" className={linkClass}>
              Markup Calculator &amp; Margin Cheat Sheet
            </a>
            , find the exact monthly unit volume needed to cover overhead on the{" "}
            <a href="/break-even-calculator" className={linkClass}>
              Break-Even Point Calculator
            </a>
            , model holiday promotions and stackable coupon impacts on our{" "}
            <a href="/discount-calculator" className={linkClass}>
              Discount Calculator
            </a>
            , add or reverse-calculate checkout tax with the{" "}
            <a href="/sales-tax-calculator" className={linkClass}>
              US Sales Tax Calculator
            </a>
            , run 5-in-1 percent changes on the{" "}
            <a href="/percentage-calculator" className={linkClass}>
              Percentage Calculator
            </a>
            , plan personal or founder cash-flow splits with our{" "}
            <a href="/budget-calculator" className={linkClass}>
              50/30/20 Budget Calculator
            </a>
            , project reinvested business profits on the{" "}
            <a href="/investment-calculator" className={linkClass}>
              Investment Return Calculator
            </a>
            , measure total and annualized campaign or deal returns on our{" "}
            <a href="/roi-calculator" className={linkClass}>
              ROI Calculator
            </a>
            , compute multi-year revenue compound annual growth rates on the{" "}
            <a href="/cagr-calculator" className={linkClass}>
              CAGR Calculator
            </a>
            , size your household or founder cash runway on our{" "}
            <a href="/emergency-fund-calculator" className={linkClass}>
              Emergency Fund Calculator
            </a>
            , reverse-calculate independent consulting hourly and project rates on the{" "}
            <a href="/freelance-rate-calculator" className={linkClass}>
              Freelance Rate Calculator
            </a>
            , estimate 2026 US 1099 Schedule SE and quarterly taxes on our{" "}
            <a href="/self-employment-tax-calculator" className={linkClass}>
              Self-Employment Tax Calculator
            </a>
            , convert hourly contractor wages into annual pay on the{" "}
            <a href="/hourly-to-salary-calculator" className={linkClass}>
              Hourly to Salary Calculator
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
      <ProfitMarginCalculatorApp />
    </GeneratorPageShell>
  );
}
