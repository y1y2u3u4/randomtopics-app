/* eslint-disable @next/next/no-html-link-for-pages -- cross-tool links use native <a href> for full-document Mediavine navigation (PR #410) */
import type { Metadata } from "next";
import GeneratorPageShell, {
  SectionTitle,
  linkClass,
} from "@/components/generators/GeneratorPageShell";
import CagrCalculatorApp from "@/components/generators/CagrCalculatorApp";
import { CAGR_MULTIPLIER_TABLE } from "@/lib/generators/cagrCalculator";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/cagr-calculator";
const UPDATED = "2026-12-15";
const TITLE = "CAGR Calculator — Compound Annual Growth Rate & Forecast";
const DESCRIPTION =
  "Free CAGR calculator: solve compound annual growth rate from start & end value, or project future value with a year-by-year compounding table & 3 presets.";

const SOCIAL = generatorSocial({
  card: "random-number-generator",
  title: TITLE,
  description: DESCRIPTION,
  alt: "CAGR Calculator — Switch between Beginning + Ending + Years to solve Compound Annual Growth Rate (%) or Beginning + CAGR % + Years to project Ending Value, with an interactive SVG growth curve, year-by-year compounding table, and 3 presets",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "cagr calculator",
    "compound annual growth rate calculator",
    "cagr formula calculator",
    "reverse cagr calculator",
    "future value cagr calculator",
    "annualized growth rate calculator",
    "revenue cagr calculator",
    "investment cagr schedule",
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
    question: "How do you calculate Compound Annual Growth Rate (CAGR)?",
    answer:
      "Divide the Ending Value by the Beginning Value, raise the result to the power of (1 ÷ Number of Years), subtract 1, and multiply by 100: CAGR % = ((Ending ÷ Beginning)^(1 ÷ Years) − 1) × 100. For example, growing $10,000 to $25,937.42 over 10 years yields an exact 10.00% CAGR.",
  },
  {
    question: "How do I project a future ending value from a target CAGR %?",
    answer:
      "Switch to Start + CAGR → Future mode and enter your Beginning Value, expected annual CAGR %, and number of years. The calculator computes Ending Value = Beginning × (1 + CAGR ÷ 100)^Years and populates every annual milestone in the compounding table.",
  },
  {
    question: "Why is CAGR better than a simple average annual return?",
    answer:
      "Simple arithmetic averages ignore compounding drag from volatility. If an investment gains +50% in Year 1 and loses -50% in Year 2, the arithmetic average is 0%, yet $100 actually falls to $75 (-13.4% CAGR). CAGR measures the true geometric rate that links your exact starting and ending balances.",
  },
  {
    question: "How is Doubling Time calculated from CAGR?",
    answer:
      "Our calculator uses the exact logarithmic formula Doubling Years = ln(2) ÷ ln(1 + CAGR). At an 8% CAGR, your money doubles every 9.0 years; at 10% CAGR, every 7.3 years—closely matching the classic Rule of 72 mental shortcut.",
  },
  {
    question: "Can CAGR be negative or handle fractional years?",
    answer:
      "Yes. If Ending Value is below Beginning Value (while still above $0), CAGR is negative—representing the compound annual rate of decline. You can also enter fractional durations such as 2.5 or 5.5 years, and the year-by-year table adds a precise final fractional period row.",
  },
  {
    question: "Are my portfolio or revenue numbers stored on any server?",
    answer:
      "No. Every CAGR solve, future-value forecast, SVG trajectory chart, year-by-year compounding schedule, and Copy Summary executes 100% locally in your browser with zero sign-up and zero uploads.",
  },
];

export default function CagrCalculatorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="CAGR Calculator"
      heading={["Compound Annual Growth Rate (CAGR)", "Calculator"]}
      intro="Solve exact Compound Annual Growth Rate (%) from Beginning Value, Ending Value, and Years—or flip to Forecast Mode to project your future Ending Value from a target CAGR %. Includes a pure SVG growth curve, full year-by-year compounding table, and 3 presets."
      description={DESCRIPTION}
      updated={UPDATED}
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          Use <strong>Start + End → CAGR %</strong> to calculate{" "}
          <strong>Compound Annual Growth Rate</strong>,{" "}
          <strong>Total Dollar Growth</strong>,{" "}
          <strong>Growth Multiple</strong>, and{" "}
          <strong>Exact Doubling Time</strong>—or switch to{" "}
          <strong>Start + CAGR → Future</strong> to project your{" "}
          <strong>Ending Value</strong> with an interactive{" "}
          <strong>SVG growth trajectory</strong>,{" "}
          <strong>Year-by-Year Compounding Table</strong>, 3 presets (
          <strong>S&amp;P 500 10-Yr Index</strong>,{" "}
          <strong>SaaS Startup ARR</strong>,{" "}
          <strong>20-Yr 8% Forecast</strong>), and{" "}
          <strong>Copy Summary</strong>.{" "}
          <strong>
            For informational estimates only — not financial, investment, or tax
            advice.
          </strong>
        </>
      }
      related={[
        { href: "/roi-calculator", label: "ROI & Annualized Return Calculator" },
        { href: "/investment-calculator", label: "Investment & Index Fund Calculator" },
        { href: "/savings-calculator", label: "High-Yield Savings APY Calculator" },
        { href: "/emergency-fund-calculator", label: "Emergency Fund Goal Calculator" },
        { href: "/profit-margin-calculator", label: "Profit Margin & Target Price Calculator" },
        { href: "/break-even-calculator", label: "Break-Even Point Calculator" },
        { href: "/budget-calculator", label: "50/30/20 Monthly Budget Calculator" },
        { href: "/", label: "Random Topic Generator" },
      ]}
      content={
        <>
          <SectionTitle>
            CAGR growth multipliers &amp; doubling-time reference table (4%–20%)
          </SectionTitle>
          <p>
            Small differences in annual compounding rates create dramatic gaps
            over 10 to 30 years. Use this reference table to see how $1 grows
            across standard CAGR tiers:
          </p>
          <div className="overflow-x-auto">
            <table
              className="w-full text-sm border-collapse"
              data-cagr-reference-table
            >
              <thead>
                <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                  <th className="py-2 pr-3">Annual CAGR</th>
                  <th className="py-2 pr-3">Doubling Time</th>
                  <th className="py-2 pr-3">5-Yr Multiple</th>
                  <th className="py-2 pr-3">10-Yr Multiple</th>
                  <th className="py-2 pr-3">20-Yr Multiple</th>
                  <th className="py-2">30-Yr Multiple</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06] tabular-nums">
                {CAGR_MULTIPLIER_TABLE.map((row) => (
                  <tr key={row.cagrLabel}>
                    <td className="py-2 pr-3 font-semibold text-[var(--neon-cyan)] whitespace-nowrap">
                      {row.cagrLabel}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-amber-300 whitespace-nowrap">
                      {row.doublingTime}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-[var(--text-secondary)] whitespace-nowrap">
                      {row.mult5Yr}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-[var(--text-primary)] whitespace-nowrap">
                      {row.mult10Yr}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs font-semibold text-emerald-300 whitespace-nowrap">
                      {row.mult20Yr}
                    </td>
                    <td className="py-2 font-mono text-xs font-bold text-emerald-200 whitespace-nowrap">
                      {row.mult30Yr}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>
            Exact CAGR &amp; future-value projection formulas
          </SectionTitle>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <strong>Solve CAGR %:</strong>{" "}
              <code>
                CAGR = ((Ending Value ÷ Beginning Value)^(1 ÷ Years) − 1) × 100
              </code>
              .
            </li>
            <li>
              <strong>Forecast Ending Value:</strong>{" "}
              <code>Ending Value = Beginning Value × (1 + CAGR ÷ 100)^Years</code>.
            </li>
            <li>
              <strong>Exact Doubling Time:</strong>{" "}
              <code>Doubling Years = ln(2) ÷ ln(1 + CAGR ÷ 100)</code>.
            </li>
            <li>
              <strong>Limitations to watch:</strong> CAGR smooths out year-to-year
              drawdowns and assumes no interim cash inflows or withdrawals. To
              model recurring monthly deposits, use our Investment Calculator.
            </li>
            <li>
              <strong>Important notice:</strong> For informational estimates
              only — not financial, investment, or tax advice.
            </li>
          </ul>

          <SectionTitle>More free US investing, savings &amp; business calculators</SectionTitle>
          <p>
            Evaluating portfolio returns, startup metrics, or household savings?
            Compare total vs. annualized returns across years or months on our{" "}
            <a href="/roi-calculator" className={linkClass}>
              ROI Calculator
            </a>
            , model monthly index-fund contributions across Conservative, Base,
            and Optimistic scenarios on the{" "}
            <a href="/investment-calculator" className={linkClass}>
              Investment Calculator
            </a>
            , calculate your 3-to-12-month cash runway on our{" "}
            <a href="/emergency-fund-calculator" className={linkClass}>
              Emergency Fund Calculator
            </a>
            , project High-Yield Savings APY growth on the{" "}
            <a href="/savings-calculator" className={linkClass}>
              Savings Calculator
            </a>
            , check product gross margins and reverse target prices on our{" "}
            <a href="/profit-margin-calculator" className={linkClass}>
              Profit Margin Calculator
            </a>
            , compute monthly break-even units and revenue on the{" "}
            <a href="/break-even-calculator" className={linkClass}>
              Break-Even Calculator
            </a>
            , split after-tax income with our{" "}
            <a href="/budget-calculator" className={linkClass}>
              50/30/20 Budget Calculator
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
      <CagrCalculatorApp />
    </GeneratorPageShell>
  );
}
