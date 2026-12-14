import type { Metadata } from "next";
import Link from "next/link";
import GeneratorPageShell, {
  SectionTitle,
  linkClass,
} from "@/components/generators/GeneratorPageShell";
import SalesTaxCalculatorApp from "@/components/generators/SalesTaxCalculatorApp";
import { US_STATE_TAX_REFERENCE_TABLE } from "@/lib/generators/salesTaxCalculator";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/sales-tax-calculator";
const UPDATED = "2026-12-13";
const TITLE = "Sales Tax Calculator — US Add Tax & Reverse Pre-Tax";
const DESCRIPTION =
  "Free US sales tax calculator: add sales tax to any price or reverse-calculate pre-tax price from a receipt total, with popular US state rates.";

const SOCIAL = generatorSocial({
  card: "random-number-generator",
  title: TITLE,
  description: DESCRIPTION,
  alt: "US Sales Tax and Reverse Pre-Tax Calculator — Add sales tax to any price or reverse-calculate original pre-tax subtotal from an after-tax total with popular US state base rates (CA, TX, NY, FL, WA, IL, and 0% tax-free states)",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "sales tax calculator",
    "us sales tax calculator",
    "reverse sales tax calculator",
    "pre tax price calculator",
    "how to calculate sales tax",
    "california sales tax calculator",
    "texas sales tax calculator",
    "new york sales tax calculator",
    "remove sales tax from total",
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
    question: "How do I reverse-calculate the pre-tax price from a receipt total?",
    answer:
      "Divide the after-tax total by (1 + tax rate as a decimal): Pre-Tax Price = Total ÷ (1 + rate). For example, if a receipt totals $107.25 including 7.25% sales tax, divide $107.25 ÷ 1.0725 = $100.00 pre-tax price and $7.25 included tax. Never subtract 7.25% directly from $107.25, because that gives the wrong answer ($99.47).",
  },
  {
    question: "How do I add US sales tax to a pre-tax subtotal?",
    answer:
      "Multiply the pre-tax price by the tax rate percentage divided by 100 to get the Sales Tax amount, then add it to the pre-tax price: Total = Pre-Tax Price × (1 + rate ÷ 100). For example, $200 with 8.25% tax adds $16.50 in tax for a $216.50 checkout total.",
  },
  {
    question: "Why do the US state chips say State Base Rate — local taxes may apply?",
    answer:
      "In most US states, counties, cities, and transit districts levy additional local sales taxes on top of the statewide base rate. For example, New York's state base rate is 4.00%, while New York City's combined rate is 8.875%, and Texas's 6.25% base rate frequently reaches 8.25% in major cities. Tap a state chip as a starting point or type your exact local decimal rate.",
  },
  {
    question: "Which US states have 0% statewide sales tax?",
    answer:
      "Five US states—Oregon (OR), Delaware (DE), Montana (MT), New Hampshire (NH), and Alaska (AK)—charge 0% statewide sales tax. Note that while Alaska has no state sales tax, individual Alaskan boroughs and municipalities may levy local sales taxes.",
  },
  {
    question: "What does the Swap & Carry Value button do?",
    answer:
      "Clicking Swap & Carry Value flips between Add Sales Tax (Forward) and Reverse Sales Tax (Pre-Tax) while automatically carrying your computed Total or Pre-Tax Price into the input box so you can verify exact round-trip math in one tap.",
  },
  {
    question: "Is this US sales tax calculator free and accurate for decimal rates like 8.875%?",
    answer:
      "Yes. You can enter any custom decimal rate (such as 8.875% for NYC or 10.25% for Chicago/Seattle), switch forward or reverse instantly with zero sign-up, and copy a clean tax summary in one click.",
  },
];

export default function SalesTaxCalculatorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="Sales Tax Calculator"
      heading={["US Sales Tax & Reverse", "Calculator"]}
      intro="Add US sales tax to any pre-tax price or reverse-calculate the original pre-tax subtotal from an after-tax receipt total—with popular US state base rate chips, custom decimal rates, and 1-tap swap."
      description={DESCRIPTION}
      updated={UPDATED}
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          Switch between <strong>Add Sales Tax (Forward)</strong> (
          <code>Total = Price × (1 + rate)</code>) and{" "}
          <strong>Reverse Sales Tax (Pre-Tax)</strong> (
          <code>Pre-Tax = Total ÷ (1 + rate)</code>), tap a{" "}
          <strong>US State Base Rate</strong> chip (<strong>CA 7.25%</strong>,{" "}
          <strong>TX 6.25%</strong>, <strong>NY 4.00%</strong>,{" "}
          <strong>FL 6.00%</strong>, <strong>WA 6.50%</strong>,{" "}
          <strong>IL 6.25%</strong>, or{" "}
          <strong>OR/DE/MT/NH/AK 0% Tax-Free</strong>) or type any custom local
          decimal rate, use <strong>Swap &amp; Carry Value</strong> for instant
          round-trips, and click <strong>Copy Summary</strong>.{" "}
          <strong>
            State Base Rate — local taxes may apply. For informational estimates
            only — not financial or tax advice.
          </strong>
        </>
      }
      related={[
        { href: "/profit-margin-calculator", label: "Profit Margin & Target Price Calculator" },
        { href: "/markup-calculator", label: "Markup Calculator & Margin Chart" },
        { href: "/break-even-calculator", label: "Break-Even Point Calculator" },
        { href: "/auto-loan-calculator", label: "US Auto Loan & Car Payment Calculator" },
        { href: "/savings-calculator", label: "High-Yield Savings Calculator" },
        { href: "/discount-calculator", label: "Discount & Stackable Coupon Calculator" },
        { href: "/percentage-calculator", label: "Percentage Calculator (5-in-1)" },
        { href: "/tip-calculator", label: "Tip & Bill Split Calculator" },
        { href: "/salary-calculator", label: "Salary & Hourly Paycheck Calculator" },
        { href: "/loan-calculator", label: "Loan & Amortization Calculator" },
        { href: "/mortgage-calculator", label: "US Mortgage (PITI) Calculator" },
        { href: "/", label: "Random Topic Generator" },
      ]}
      content={
        <>
          <SectionTitle>
            Popular US state base sales tax rates &amp; $100 forward/reverse chart
          </SectionTitle>
          <p>
            <strong>State Base Rate — local taxes may apply.</strong> Use this
            quick table to compare statewide base rates and see both{" "}
            <strong>Add Tax on $100</strong> and{" "}
            <strong>Reverse Pre-Tax from a $100 receipt</strong>:
          </p>
          <div className="overflow-x-auto">
            <table
              className="w-full text-sm border-collapse"
              data-us-state-tax-table
            >
              <thead>
                <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                  <th className="py-2 pr-3">US State</th>
                  <th className="py-2 pr-3">State Base Rate</th>
                  <th className="py-2 pr-3">$100 + Tax</th>
                  <th className="py-2 pr-3">Reverse from $100</th>
                  <th className="py-2">Local Tax Note</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06] tabular-nums">
                {US_STATE_TAX_REFERENCE_TABLE.map((row) => (
                  <tr key={row.state}>
                    <td className="py-2 pr-3 font-semibold text-[var(--text-primary)] whitespace-nowrap">
                      {row.state}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs font-bold text-amber-300 whitespace-nowrap">
                      {row.baseRate}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-emerald-300 whitespace-nowrap">
                      {row.addOn100}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-[var(--neon-cyan)] whitespace-nowrap">
                      {row.reverseFrom100}
                    </td>
                    <td className="py-2 text-xs text-[var(--text-secondary)]">
                      {row.localNote}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>
            Forward vs. reverse sales tax formulas (avoid the subtraction trap)
          </SectionTitle>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <strong>Forward (Add Sales Tax):</strong>{" "}
              <code>Sales Tax = Pre-Tax Price × (Rate ÷ 100)</code> and{" "}
              <code>Total After Tax = Pre-Tax Price + Sales Tax</code>.
            </li>
            <li>
              <strong>Reverse (Find Pre-Tax Price from Total):</strong>{" "}
              <code>Pre-Tax Price = Total After Tax ÷ (1 + Rate ÷ 100)</code>{" "}
              and <code>Included Tax = Total After Tax − Pre-Tax Price</code>.
            </li>
            <li>
              <strong>Why subtracting tax % from the total fails:</strong> On a{" "}
              <code>$108.25</code> receipt at <code>8.25%</code> tax,
              multiplying <code>$108.25 × 0.0825</code> subtracts{" "}
              <code>$8.93</code> and gives <code>$99.32</code>—wrong by{" "}
              <code>$0.68</code>. Dividing by <code>1.0825</code> recovers the
              exact <code>$100.00</code> pre-tax price.
            </li>
            <li>
              <strong>Important notice:</strong> State Base Rate — local taxes
              may apply. For informational estimates only — not financial or tax
              advice. Tax exemptions on groceries, clothing, or shipping vary by
              state and municipality.
            </li>
          </ul>

          <SectionTitle>More free shopping &amp; finance calculators</SectionTitle>
          <p>
            Stacking holiday markdowns and promo codes before checkout tax?
            Calculate sale prices and double coupons on our{" "}
            <Link
              prefetch={false}
              href="/discount-calculator"
              className={linkClass}
            >
              Discount &amp; Stackable Coupon Calculator
            </Link>
            , compute percent change and ratios in the{" "}
            <Link
              prefetch={false}
              href="/percentage-calculator"
              className={linkClass}
            >
              Percentage Calculator
            </Link>
            , tip strictly on the pre-tax restaurant subtotal using our{" "}
            <Link prefetch={false} href="/tip-calculator" className={linkClass}>
              Tip Calculator
            </Link>
            , convert hourly and annual pay across 7 periods on the{" "}
            <Link prefetch={false} href="/salary-calculator" className={linkClass}>
              Salary Calculator
            </Link>
            , compare monthly financing costs with the{" "}
            <Link prefetch={false} href="/loan-calculator" className={linkClass}>
              Loan Calculator
            </Link>{" "}
            and{" "}
            <Link prefetch={false} href="/mortgage-calculator" className={linkClass}>
              US Mortgage Calculator
            </Link>
            , estimate car loan payments with trade-in sales tax credit on our{" "}
            <Link prefetch={false} href="/auto-loan-calculator" className={linkClass}>
              US Auto Loan Calculator
            </Link>
            , project high-yield savings growth on the{" "}
            <Link prefetch={false} href="/savings-calculator" className={linkClass}>
              High-Yield Savings Calculator
            </Link>
            , check gross profit margin and reverse target pricing on our{" "}
            <Link prefetch={false} href="/profit-margin-calculator" className={linkClass}>
              Profit Margin Calculator
            </Link>
            , convert wholesale cost and markup % into retail prices on the{" "}
            <Link prefetch={false} href="/markup-calculator" className={linkClass}>
              Markup Calculator
            </Link>
            , calculate monthly break-even units and target profit volume on our{" "}
            <Link prefetch={false} href="/break-even-calculator" className={linkClass}>
              Break-Even Calculator
            </Link>
            , or browse all free browser utilities on{" "}
            <Link prefetch={false} href="/" className={linkClass}>
              Random Topics
            </Link>
            .
          </p>
        </>
      }
    >
      <SalesTaxCalculatorApp />
    </GeneratorPageShell>
  );
}
