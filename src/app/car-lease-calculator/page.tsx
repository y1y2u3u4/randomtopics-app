/* eslint-disable @next/next/no-html-link-for-pages -- cross-tool links use native <a href> for full-document Mediavine navigation (PR #410) */
import type { Metadata } from "next";
import GeneratorPageShell, {
  SectionTitle,
  linkClass,
} from "@/components/generators/GeneratorPageShell";
import CarLeaseCalculatorApp from "@/components/generators/CarLeaseCalculatorApp";
import { CAR_LEASE_REFERENCE_TABLE } from "@/lib/generators/carLeaseCalculator";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/car-lease-calculator";
const UPDATED = "2026-12-15";
const TITLE = "Car Lease Calculator — Monthly Payment, MF & Residual";
const DESCRIPTION =
  "Free US car lease calculator: compute monthly lease payment (depreciation + money factor finance fee + tax), equivalent APR, buyout & total lease cost.";

const SOCIAL = generatorSocial({
  card: "random-number-generator",
  title: TITLE,
  description: DESCRIPTION,
  alt: "US Car Lease Payment Calculator — Calculate monthly lease payment split into Depreciation, Money Factor Finance Fee (with automatic APR conversion), and Sales Tax, plus Due at Signing, Buyout Price, Total Lease Cost, and 3 presets",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "car lease calculator",
    "auto lease calculator",
    "lease payment calculator",
    "money factor to apr calculator",
    "car lease residual value calculator",
    "36 month car lease calculator",
    "ev lease calculator",
    "leasehackr calculator",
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
    question: "How is a US monthly car lease payment calculated?",
    answer:
      "Every US car lease payment has three exact parts: (1) Monthly Depreciation = (Adjusted Cap Cost − Residual Value) ÷ Term Months, (2) Monthly Finance Fee (Rent Charge) = (Adjusted Cap Cost + Residual Value) × Money Factor, and (3) Monthly Sales Tax = (Depreciation + Finance Fee) × Sales Tax Rate %.",
  },
  {
    question: "How do I convert a car lease Money Factor into an equivalent APR%?",
    answer:
      "Multiply the dealer's Money Factor by 2,400 to get the approximate equivalent APR%. For example, a Money Factor of 0.00250 equals 0.00250 × 2,400 = 6.00% APR. Conversely, divide an APR% by 2,400 to find the Money Factor. Our calculator converts both directions automatically as you type.",
  },
  {
    question: "Is Residual Value calculated from MSRP or the negotiated price?",
    answer:
      "Residual Value is ALWAYS calculated as a percentage of the vehicle's full MSRP (sticker price), never the discounted negotiated price. That is why negotiating a lower Capitalized Cost directly shrinks your monthly depreciation dollar for dollar.",
  },
  {
    question: "Should I put a large down payment (cap cost reduction) on a car lease?",
    answer:
      "Most US leasing experts advise keeping your cash down payment as low as possible ($0–$2,000). Although a down payment lowers your monthly lease bill, if the leased car is totaled or stolen early in the term, your upfront cap cost reduction is typically not refunded by insurance.",
  },
  {
    question: "What is the 1% rule for evaluating a car lease deal?",
    answer:
      "The informal 1% lease benchmark compares your effective monthly lease cost (including any down payment spread across the term) against the car's MSRP. An effective monthly cost near or below 1.0%–1.25% of MSRP is generally considered a strong lease value in today's market.",
  },
  {
    question: "Is my car lease quote kept private?",
    answer:
      "Yes. Every lease depreciation, Money Factor to APR conversion, 24/36/48-month comparison, and Copy Summary runs 100% locally in your browser with zero sign-up and zero data sent to any server. For informational estimates only — not financial, dealership, or tax advice.",
  },
];

export default function CarLeaseCalculatorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="Car Lease Calculator"
      heading={["US Car Lease Payment", "Calculator"]}
      intro="Verify any dealership lease sheet in seconds. Enter MSRP, negotiated Capitalized Cost, down payment and trade-in/EV rebates, Residual Value %, Money Factor (with automatic bidirectional APR% conversion), term (24/36/48 months), and sales tax to see exact Monthly Depreciation, Finance Fee, Sales Tax, and Total Lease Cost."
      description={DESCRIPTION}
      updated={UPDATED}
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          Enter <strong>MSRP</strong>,{" "}
          <strong>Negotiated Price (Cap Cost)</strong>,{" "}
          <strong>Down Payment &amp; Trade-In/Rebates</strong>,{" "}
          <strong>Residual Value (%)</strong>,{" "}
          <strong>Money Factor (auto-synced with Equivalent APR%)</strong>,{" "}
          <strong>Lease Term (24 / 36 / 48 mos)</strong>, and{" "}
          <strong>Sales Tax (%)</strong>—or tap one of 3 US presets (
          <strong>Compact SUV 36m</strong>,{" "}
          <strong>EV Lease $7.5k Credit</strong>,{" "}
          <strong>Luxury Sedan 36m</strong>)—to compute{" "}
          <strong>Monthly Lease Payment (Depreciation + Finance Fee + Tax)</strong>
          , <strong>Due at Signing</strong>, <strong>Lease-End Buyout</strong>,{" "}
          <strong>Total Lease Cost</strong>, and <strong>Copy Summary</strong>.{" "}
          <strong>
            For informational estimates only — not financial, dealership, or tax
            advice.
          </strong>
        </>
      }
      related={[
        { href: "/auto-loan-calculator", label: "US Auto Loan & Car Payment Calculator" },
        { href: "/personal-loan-calculator", label: "US Personal Loan Calculator" },
        { href: "/apr-calculator", label: "True APR & Loan Fee Calculator" },
        { href: "/debt-snowball-calculator", label: "Debt Snowball vs. Avalanche Calculator" },
        { href: "/dividend-calculator", label: "DRIP Dividend Reinvestment Calculator" },
        { href: "/investment-calculator", label: "Investment & Index Fund Return Calculator" },
        { href: "/compound-interest-calculator", label: "Compound Interest Calculator" },
        { href: "/", label: "Random Topic Generator" },
      ]}
      content={
        <>
          <SectionTitle>
            Money Factor to APR Cheat Sheet ($42k MSRP, $39.5k Cap Cost, $2.5k Down, 58% Residual, 36m, 7% Tax)
          </SectionTitle>
          <p>
            Dealerships often quote financing as a tiny decimal{" "}
            <strong>Money Factor (MF)</strong> instead of APR. Multiply by{" "}
            <code>2,400</code> to spot markups immediately:
          </p>
          <div className="overflow-x-auto">
            <table
              className="w-full text-sm border-collapse"
              data-car-lease-reference-table
            >
              <thead>
                <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                  <th className="py-2 pr-3">Money Factor</th>
                  <th className="py-2 pr-3">Equiv. APR</th>
                  <th className="py-2 pr-3">Finance Fee / mo</th>
                  <th className="py-2 pr-3">Monthly w/ Tax</th>
                  <th className="py-2">Total Lease Cost</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06] tabular-nums">
                {CAR_LEASE_REFERENCE_TABLE.map((row) => (
                  <tr key={row.mfLabel}>
                    <td className="py-2 pr-3 font-mono text-xs font-bold text-[var(--text-primary)] whitespace-nowrap">
                      {row.mfLabel}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-amber-200 whitespace-nowrap">
                      {row.aprLabel}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-[var(--text-secondary)] whitespace-nowrap">
                      {row.monthlyFinanceFee}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs font-bold text-[var(--neon-cyan)] whitespace-nowrap">
                      {row.monthlyLeaseWithTax}
                    </td>
                    <td className="py-2 font-mono text-xs text-emerald-300 whitespace-nowrap">
                      {row.totalLeaseCost}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>
            US car lease formula &amp; dealership negotiation checklist
          </SectionTitle>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <strong>Adjusted Capitalized Cost:</strong>{" "}
              <code>
                Adjusted Cap Cost = Negotiated Price + Acquisition Fee − Down
                Payment − Trade-In / Rebates
              </code>
              . Always negotiate the selling price down from MSRP before
              discussing monthly payments.
            </li>
            <li>
              <strong>Residual Value &amp; Depreciation:</strong>{" "}
              <code>Residual Value = MSRP × Residual %</code> and{" "}
              <code>
                Monthly Depreciation = (Adjusted Cap Cost − Residual Value) ÷
                Term Months
              </code>
              . Higher residual percentages (such as 60%–65%) produce much lower
              monthly lease payments.
            </li>
            <li>
              <strong>Rent Charge (Finance Fee):</strong>{" "}
              <code>
                Monthly Finance Fee = (Adjusted Cap Cost + Residual Value) ×
                Money Factor
              </code>
              . Ask the dealer for the bank&apos;s base (&quot;buy rate&quot;)
              Money Factor so you do not overpay on dealer markup.
            </li>
            <li>
              <strong>Important disclaimer:</strong> For informational estimates
              only — not financial, auto dealership, or tax advice. Some states
              (such as Texas, New York, or Illinois) tax upfront lease totals or
              full vehicle value differently than monthly payment tax states.
            </li>
          </ul>

          <SectionTitle>
            More free US auto, loan &amp; investing calculators
          </SectionTitle>
          <p>
            Deciding between leasing and buying? Compare 48/60/72-month car
            financing and trade-in tax credits on our{" "}
            <a href="/auto-loan-calculator" className={linkClass}>
              US Auto Loan Calculator
            </a>
            , evaluate unsecured fixed-rate financing and origination fees on
            the{" "}
            <a href="/personal-loan-calculator" className={linkClass}>
              US Personal Loan Calculator
            </a>
            , check exact Reg Z True APR with lender fees on our{" "}
            <a href="/apr-calculator" className={linkClass}>
              True APR Calculator
            </a>
            , build a multi-debt payoff plan on the{" "}
            <a href="/debt-snowball-calculator" className={linkClass}>
              Debt Snowball Calculator
            </a>
            , project passive dividend income from investing your lease savings
            on our{" "}
            <a href="/dividend-calculator" className={linkClass}>
              DRIP Dividend Calculator
            </a>
            , compare 3-scenario index fund returns on the{" "}
            <a href="/investment-calculator" className={linkClass}>
              Investment Calculator
            </a>
            , model Rule of 72 compounding on our{" "}
            <a href="/compound-interest-calculator" className={linkClass}>
              Compound Interest Calculator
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
      <CarLeaseCalculatorApp />
    </GeneratorPageShell>
  );
}
