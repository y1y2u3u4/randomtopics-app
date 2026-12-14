/* eslint-disable @next/next/no-html-link-for-pages -- cross-tool links use native <a href> for full-document Mediavine navigation (PR #410) */
import type { Metadata } from "next";
import GeneratorPageShell, {
  SectionTitle,
  linkClass,
} from "@/components/generators/GeneratorPageShell";
import BreakEvenCalculatorApp from "@/components/generators/BreakEvenCalculatorApp";
import { BREAK_EVEN_BENCHMARK_TABLE } from "@/lib/generators/breakEvenCalculator";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/break-even-calculator";
const UPDATED = "2026-12-15";
const TITLE = "Break-Even Calculator — Units, Revenue & Target Profit";
const DESCRIPTION =
  "Free break-even calculator: compute contribution margin, break-even units & revenue, and target profit volume from fixed and variable costs with chart.";

const SOCIAL = generatorSocial({
  card: "random-number-generator",
  title: TITLE,
  description: DESCRIPTION,
  alt: "Break-Even Point Calculator — Enter Monthly Fixed Costs, Selling Price per Unit, Variable Cost per Unit, and Target Monthly Profit to compute Contribution Margin, Break-Even Units, Break-Even Revenue, Target Profit Volume, pure SVG cost vs. revenue chart, and 3 business presets (Coffee Shop, E-Commerce, SaaS)",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "break even calculator",
    "break-even point calculator",
    "break even analysis calculator",
    "break even units formula",
    "contribution margin calculator",
    "break even revenue calculator",
    "target profit volume calculator",
    "small business break even calculator",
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
    question: "How do you calculate the break-even point in units and revenue?",
    answer:
      "First calculate Contribution Margin per Unit = Selling Price − Variable Cost per Unit. Then divide Monthly Fixed Costs by Contribution Margin to get Break-Even Units: Break-Even Units = Fixed Costs ÷ (Price − Variable Cost). Multiply Break-Even Units by Selling Price (or divide Fixed Costs by Contribution Margin Ratio) to get Break-Even Revenue.",
  },
  {
    question: "What is contribution margin and why does it matter?",
    answer:
      "Contribution Margin is the exact dollar amount each unit sold contributes toward paying off your fixed overhead (rent, payroll, software) after covering its own variable cost (ingredients, COGS, shipping, payment fees). Once fixed costs are covered, every additional unit's contribution margin drops straight to operating profit.",
  },
  {
    question: "How do I calculate the units needed for a specific monthly profit goal?",
    answer:
      "Add your Target Monthly Profit to your Monthly Fixed Costs, then divide by Contribution Margin per Unit: Target Profit Units = (Fixed Costs + Target Profit) ÷ (Price − Variable Cost). For example, if fixed costs are $12,000, contribution margin is $4.70/cup, and you want $6,000 profit, you need ($12,000 + $6,000) ÷ $4.70 = 3,830 cups.",
  },
  {
    question: "What counts as fixed costs vs. variable costs?",
    answer:
      "Fixed costs stay largely constant each month regardless of sales volume—such as commercial rent, salaried staff, insurance, loan payments, and core SaaS subscriptions. Variable costs scale directly with each unit sold—such as raw materials, wholesale inventory, packaging, outbound shipping, sales commissions, and credit-card processing fees.",
  },
  {
    question: "Why does the calculator warn when Selling Price is at or below Variable Cost?",
    answer:
      "If Variable Cost per Unit equals or exceeds Selling Price, your Contribution Margin is $0 or negative—meaning every extra sale loses money and can never pay off fixed costs. To reach a viable break-even point, you must raise unit pricing, lower variable cost per unit, or both.",
  },
  {
    question: "Are my business costs and revenue targets uploaded anywhere?",
    answer:
      "Never. Every contribution margin check, break-even unit calculation, SVG chart, sensitivity table, and Copy Summary runs 100% locally in your browser with zero sign-up and zero data sent to any server.",
  },
];

export default function BreakEvenCalculatorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="Break-Even Calculator"
      heading={["Break-Even Point & Profit", "Calculator"]}
      intro="Enter Monthly Fixed Costs, Selling Price per Unit, Variable Cost per Unit, and an optional Target Profit goal to instantly compute Contribution Margin, Break-Even Units, Break-Even Revenue, an interactive SVG Revenue vs. Cost chart, and 3 business presets."
      description={DESCRIPTION}
      updated={UPDATED}
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          Enter <strong>Monthly Fixed Costs ($)</strong>,{" "}
          <strong>Price per Unit ($)</strong>,{" "}
          <strong>Variable Cost per Unit ($)</strong>, and optional{" "}
          <strong>Target Monthly Profit ($)</strong>—or tap one of 3 business
          presets (<strong>Coffee Shop</strong>,{" "}
          <strong>E-Commerce Store</strong>, <strong>SaaS Startup</strong>)—to
          view <strong>Contribution Margin ($) &amp; Ratio (%)</strong>,{" "}
          <strong>Break-Even Units</strong>, <strong>Break-Even Revenue</strong>,{" "}
          <strong>Target Profit Volume</strong>, a live{" "}
          <strong>SVG Revenue vs. Total Cost Chart</strong>, volume sensitivity
          table, and <strong>Copy Summary</strong>.{" "}
          <strong>
            For informational estimates only — not accounting, tax, or financial
            advice.
          </strong>
        </>
      }
      related={[
        { href: "/roi-calculator", label: "ROI & Annualized Return Calculator" },
        { href: "/cagr-calculator", label: "CAGR Compound Growth Calculator" },
        { href: "/emergency-fund-calculator", label: "Emergency Fund Goal Calculator" },
        { href: "/profit-margin-calculator", label: "Profit Margin & Target Price Calculator" },
        { href: "/markup-calculator", label: "Markup Calculator & Margin Chart" },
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
            Sample break-even points across 6 US small-business models
          </SectionTitle>
          <p>
            Notice how businesses with higher{" "}
            <strong>Contribution Margin Ratios</strong> (like B2B SaaS or
            fitness studios) cover fixed monthly overhead with far less revenue
            than higher-variable-cost retail or e-commerce models:
          </p>
          <div className="overflow-x-auto">
            <table
              className="w-full text-sm border-collapse"
              data-breakeven-benchmark-table
            >
              <thead>
                <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                  <th className="py-2 pr-3">Business Model</th>
                  <th className="py-2 pr-3">Fixed Costs</th>
                  <th className="py-2 pr-3">Price / Unit</th>
                  <th className="py-2 pr-3">Variable Cost</th>
                  <th className="py-2 pr-3">CM Ratio</th>
                  <th className="py-2">Break-Even Point</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06] tabular-nums">
                {BREAK_EVEN_BENCHMARK_TABLE.map((row) => (
                  <tr key={row.businessModel}>
                    <td className="py-2 pr-3 font-semibold text-[var(--text-primary)] whitespace-nowrap">
                      {row.businessModel}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-[var(--text-secondary)] whitespace-nowrap">
                      {row.fixedCosts}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-[var(--text-primary)] whitespace-nowrap">
                      {row.pricePerUnit}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-amber-300 whitespace-nowrap">
                      {row.variableCost}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs font-bold text-emerald-300 whitespace-nowrap">
                      {row.cmRatio}
                    </td>
                    <td className="py-2 font-mono text-xs font-semibold text-[var(--neon-cyan)] whitespace-nowrap">
                      {row.breakEvenOutput}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>
            Exact break-even analysis &amp; target profit formulas
          </SectionTitle>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <strong>Contribution Margin per Unit:</strong>{" "}
              <code>CM = Selling Price − Variable Cost per Unit</code>.
            </li>
            <li>
              <strong>Contribution Margin Ratio (%):</strong>{" "}
              <code>CM Ratio = (CM ÷ Selling Price) × 100</code>.
            </li>
            <li>
              <strong>Break-Even Volume (Units):</strong>{" "}
              <code>Break-Even Units = Fixed Costs ÷ CM</code> (rounded up to
              the next whole unit so fixed costs are fully covered).
            </li>
            <li>
              <strong>Break-Even Revenue ($):</strong>{" "}
              <code>Break-Even Revenue = Fixed Costs ÷ (CM Ratio ÷ 100)</code>.
            </li>
            <li>
              <strong>Target Profit Volume (Units):</strong>{" "}
              <code>Target Units = (Fixed Costs + Target Profit) ÷ CM</code>.
            </li>
            <li>
              <strong>Important notice:</strong> For informational estimates
              only — not accounting, tax, or financial advice. Real-world
              break-even points can shift with seasonal demand, multi-SKU
              product mix, discounts, and step-function fixed costs.
            </li>
          </ul>

          <SectionTitle>More free business pricing &amp; financial calculators</SectionTitle>
          <p>
            Fine-tuning unit economics before launching a new product or store?
            Check gross margin and reverse-calculate target prices with our{" "}
            <a href="/profit-margin-calculator" className={linkClass}>
              Profit Margin Calculator
            </a>
            , convert wholesale cost + markup % into retail prices on the{" "}
            <a href="/markup-calculator" className={linkClass}>
              Markup Calculator
            </a>
            , test promotional markdowns and stacked coupons on our{" "}
            <a href="/discount-calculator" className={linkClass}>
              Discount Calculator
            </a>
            , calculate checkout tax or reverse pre-tax receipts with the{" "}
            <a href="/sales-tax-calculator" className={linkClass}>
              US Sales Tax Calculator
            </a>
            , run quick percentage changes on the{" "}
            <a href="/percentage-calculator" className={linkClass}>
              Percentage Calculator
            </a>
            , structure monthly cash allocations on our{" "}
            <a href="/budget-calculator" className={linkClass}>
              50/30/20 Budget Calculator
            </a>
            , project long-term investment growth of retained earnings on the{" "}
            <a href="/investment-calculator" className={linkClass}>
              Investment Calculator
            </a>
            , evaluate total and annualized campaign or equipment returns on our{" "}
            <a href="/roi-calculator" className={linkClass}>
              ROI Calculator
            </a>
            , forecast multi-year compound revenue growth on the{" "}
            <a href="/cagr-calculator" className={linkClass}>
              CAGR Calculator
            </a>
            , plan a 3-to-12-month cash reserve cushion on our{" "}
            <a href="/emergency-fund-calculator" className={linkClass}>
              Emergency Fund Calculator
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
      <BreakEvenCalculatorApp />
    </GeneratorPageShell>
  );
}
