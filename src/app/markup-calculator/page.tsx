/* eslint-disable @next/next/no-html-link-for-pages -- cross-tool links use native <a href> for full-document Mediavine navigation (PR #410) */
import type { Metadata } from "next";
import GeneratorPageShell, {
  SectionTitle,
  linkClass,
} from "@/components/generators/GeneratorPageShell";
import MarkupCalculatorApp from "@/components/generators/MarkupCalculatorApp";
import { MARKUP_VS_MARGIN_REFERENCE_TABLE } from "@/lib/generators/markupCalculator";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/markup-calculator";
const UPDATED = "2026-12-15";
const TITLE = "Markup Calculator — Selling Price, Profit & Margin Chart";
const DESCRIPTION =
  "Free markup calculator: enter cost and markup % to get selling price, unit profit & gross margin %, plus a Margin vs. Markup cheat sheet & 3 presets.";

const SOCIAL = generatorSocial({
  card: "random-number-generator",
  title: TITLE,
  description: DESCRIPTION,
  alt: "Markup Calculator — Enter Unit Cost and Markup % to instantly calculate Selling Price, Profit per Unit, Price Multiplier, and Equivalent Gross Margin %, with a built-in Margin vs. Markup quick reference chart and 3 retail/wholesale presets",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "markup calculator",
    "price markup calculator",
    "markup vs margin calculator",
    "retail markup calculator",
    "keystone markup calculator",
    "markup percentage formula",
    "convert markup to margin",
    "wholesale markup calculator",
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
    question: "How do you calculate selling price from cost and markup percentage?",
    answer:
      "Multiply your unit cost by (1 + Markup % ÷ 100): Selling Price = Cost × (1 + Markup ÷ 100). For example, a $35 wholesale item with a 100% keystone markup sells for $35 × (1 + 1.00) = $70.00, earning $35.00 profit per unit.",
  },
  {
    question: "Why does a 50% markup only produce a 33.33% gross margin?",
    answer:
      "Markup is measured on top of cost, while gross margin is measured out of the final selling price. Adding 50% markup to a $100 item sets the price to $150 ($50 profit). Dividing that $50 profit by the $150 selling price yields 33.33% gross margin—not 50%.",
  },
  {
    question: "How do I convert markup % to gross margin %?",
    answer:
      "Use the exact conversion formula: Gross Margin % = (Markup % ÷ (100 + Markup %)) × 100. For instance, a 25% markup converts to 25 ÷ 125 = 20% gross margin, a 100% markup converts to 50% gross margin, and a 300% markup converts to 75% gross margin.",
  },
  {
    question: "What is keystone pricing in retail?",
    answer:
      "Keystone pricing is a traditional retail rule of thumb where a store applies a 100% markup (a 2.00× price multiplier) to wholesale cost, resulting in a 50% gross profit margin. Specialty boutiques and DTC brands often use 2.5× to 4× multipliers (150%–300% markup) when ad spend or shipping is high.",
  },
  {
    question: "Can I calculate total revenue and profit for a wholesale batch?",
    answer:
      "Yes. Enter your Units / Batch Quantity (for example, 10, 100, or 500 units) alongside unit cost and markup %. The calculator displays unit selling price, unit profit, equivalent gross margin %, and total batch revenue and profit simultaneously.",
  },
  {
    question: "Does this markup calculator save or send my product costs anywhere?",
    answer:
      "Never. All markup calculations, Margin vs. Markup conversion tables, batch totals, and Copy Summary actions run 100% locally in your browser with zero sign-up and zero server uploads.",
  },
];

export default function MarkupCalculatorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="Markup Calculator"
      heading={["Markup & Selling Price", "Calculator"]}
      intro="Enter your unit purchase cost and desired Markup % to instantly calculate Selling Price, Profit per Unit, Price Multiplier, and Equivalent Gross Margin %. Includes a built-in Margin vs. Markup conversion cheat sheet, 3 retail/wholesale presets, and Copy Summary."
      description={DESCRIPTION}
      updated={UPDATED}
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          Enter <strong>Unit Cost ($)</strong> and{" "}
          <strong>Markup Percentage (%)</strong> (plus optional{" "}
          <strong>Batch Quantity</strong>)—or tap one of 3 presets (
          <strong>Keystone Retail 100%</strong>,{" "}
          <strong>Wholesale Distribution 35%</strong>,{" "}
          <strong>DTC Apparel 250%</strong>)—to get exact{" "}
          <strong>Selling Price</strong>, <strong>Unit Profit</strong>,{" "}
          <strong>Equivalent Gross Margin %</strong>, an interactive{" "}
          <strong>Margin vs. Markup Cheat Sheet</strong>, and 1-click{" "}
          <strong>Copy Summary</strong>.{" "}
          <strong>
            For informational estimates only — not accounting, tax, or financial
            advice.
          </strong>
        </>
      }
      related={[
        { href: "/profit-margin-calculator", label: "Profit Margin & Target Price Calculator" },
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
            Margin vs. Markup conversion cheat sheet ($100 unit cost)
          </SectionTitle>
          <p>
            One of the costliest pricing mistakes in retail and e-commerce is
            applying a <strong>50% markup</strong> when you actually need a{" "}
            <strong>50% gross margin</strong>. Use this side-by-side table to
            convert any markup into its exact gross margin and multiplier:
          </p>
          <div className="overflow-x-auto">
            <table
              className="w-full text-sm border-collapse"
              data-markup-reference-table
            >
              <thead>
                <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                  <th className="py-2 pr-3">Markup %</th>
                  <th className="py-2 pr-3">Gross Margin %</th>
                  <th className="py-2 pr-3">Multiplier</th>
                  <th className="py-2 pr-3">Price on $100</th>
                  <th className="py-2 pr-3">Profit on $100</th>
                  <th className="py-2">Common Use</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06] tabular-nums">
                {MARKUP_VS_MARGIN_REFERENCE_TABLE.map((row) => (
                  <tr key={row.markupLabel}>
                    <td className="py-2 pr-3 font-mono text-xs font-bold text-amber-300 whitespace-nowrap">
                      {row.markupLabel}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs font-bold text-[var(--neon-cyan)] whitespace-nowrap">
                      {row.marginLabel}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-[var(--text-secondary)] whitespace-nowrap">
                      {row.multiplierLabel}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-[var(--text-primary)] whitespace-nowrap">
                      {row.priceOn100}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-emerald-300 whitespace-nowrap">
                      {row.profitOn100}
                    </td>
                    <td className="py-2 text-xs text-[var(--text-secondary)]">
                      {row.commonUse}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>
            Exact markup, multiplier &amp; margin conversion formulas
          </SectionTitle>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <strong>Selling Price from Markup %:</strong>{" "}
              <code>Selling Price = Cost × (1 + Markup % ÷ 100)</code>.
            </li>
            <li>
              <strong>Profit per Unit ($):</strong>{" "}
              <code>Profit = Cost × (Markup % ÷ 100) = Selling Price − Cost</code>.
            </li>
            <li>
              <strong>Markup % to Gross Margin %:</strong>{" "}
              <code>Gross Margin % = (Markup % ÷ (100 + Markup %)) × 100</code>.
            </li>
            <li>
              <strong>Gross Margin % to Markup %:</strong>{" "}
              <code>Markup % = (Gross Margin % ÷ (100 − Gross Margin %)) × 100</code>.
            </li>
            <li>
              <strong>Important notice:</strong> For informational estimates
              only — not accounting, tax, or financial advice. Remember to add
              inbound freight, duties, packaging, and marketplace fees into your
              unit cost before setting catalog prices.
            </li>
          </ul>

          <SectionTitle>More free pricing, margin &amp; business finance calculators</SectionTitle>
          <p>
            Need to start from a target gross profit margin instead of markup?
            Use our dual-mode{" "}
            <a href="/profit-margin-calculator" className={linkClass}>
              Profit Margin Calculator
            </a>
            , calculate how many monthly sales you need to cover rent and
            payroll on the{" "}
            <a href="/break-even-calculator" className={linkClass}>
              Break-Even Point Calculator
            </a>
            , test markdowns and stackable promo codes without eroding margin on
            our{" "}
            <a href="/discount-calculator" className={linkClass}>
              Discount Calculator
            </a>
            , add or reverse-calculate US sales tax on the{" "}
            <a href="/sales-tax-calculator" className={linkClass}>
              Sales Tax Calculator
            </a>
            , check percent changes in our{" "}
            <a href="/percentage-calculator" className={linkClass}>
              Percentage Calculator
            </a>
            , organize monthly cash flow with the{" "}
            <a href="/budget-calculator" className={linkClass}>
              50/30/20 Budget Calculator
            </a>
            , model compound returns on reinvested profits with our{" "}
            <a href="/investment-calculator" className={linkClass}>
              Investment Calculator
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
      <MarkupCalculatorApp />
    </GeneratorPageShell>
  );
}
