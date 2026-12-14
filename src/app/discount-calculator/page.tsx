import type { Metadata } from "next";
import Link from "next/link";
import GeneratorPageShell, {
  SectionTitle,
  linkClass,
} from "@/components/generators/GeneratorPageShell";
import DiscountCalculatorApp from "@/components/generators/DiscountCalculatorApp";
import { STACKABLE_DISCOUNT_REFERENCE_TABLE } from "@/lib/generators/discountCalculator";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/discount-calculator";
const UPDATED = "2026-12-13";
const TITLE = "Discount Calculator — Sale Price, Stackable % Off & Tax";
const DESCRIPTION =
  "Free discount calculator: compute % off or $ off, stackable extra % coupons (30% + 20% = 44% off), optional sales tax & live savings chart.";

const SOCIAL = generatorSocial({
  card: "random-number-generator",
  title: TITLE,
  description: DESCRIPTION,
  alt: "Discount and Stackable Coupon Calculator — Calculate % off, fixed $ off, sequential stackable extra % clearance coupons, optional sales tax, effective discount rate, and instant 10%–50% savings cheat sheet",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "discount calculator",
    "sale price calculator",
    "percent off calculator",
    "stackable discount calculator",
    "double discount calculator",
    "extra 20 percent off calculator",
    "coupon savings calculator",
    "holiday shopping discount calculator",
    "discount with sales tax calculator",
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
    question: "How do stackable discounts work? Why is 30% off + Extra 20% off equal to 44% off, not 50%?",
    answer:
      "Retailers apply stackable coupons sequentially, not by adding the percentages together. First, 30% off a $100 item drops the price to $70. Then, an extra 20% off applies to the reduced $70 price ($70 × 20% = $14 off), leaving a final price of $56—a true effective discount of 44% (1 − 0.70 × 0.80 = 0.44), not 50%.",
  },
  {
    question: "Does the order of two stacked percentage discounts change the final price?",
    answer:
      "No. Because multiplication is commutative, taking 40% off and then an extra 20% off yields the exact same price as taking 20% off and then 40% off: Price × 0.60 × 0.80 = Price × 0.48 (52% effective discount). However, when mixing a fixed dollar coupon ($15 off) with a percentage coupon, store policy determines which applies first.",
  },
  {
    question: "Is sales tax calculated before or after a store discount?",
    answer:
      "For store sales, clearance markdowns, and retailer promo codes, US sales tax is normally calculated on the lower discounted subtotal—meaning a bigger discount also trims the sales tax you pay. Manufacturer rebates (where the manufacturer reimburses the store) may be taxed on the original price in some states.",
  },
  {
    question: "How do I calculate a fixed dollar coupon like $15 off $75?",
    answer:
      "Switch Discount Type to $ Fixed Amount Off, enter 75 as the Original Price, and enter 15 as the coupon amount—or tap the $15 Off $75 Coupon preset. You immediately see a $60.00 final price, $15.00 saved, and the exact 20% effective discount rate so you can compare it against percentage coupons.",
  },
  {
    question: "How can I quickly check 10%, 15%, 20%, 25%, 30%, 40%, and 50% off an item?",
    answer:
      "Type your item's Original Price once and look at the live Quick Discount Table right below the breakdown. It displays exact dollar savings, sale price, and optional tax-inclusive total for every major markdown tier—and you can click any row to apply it instantly.",
  },
  {
    question: "Is this discount calculator free and private on my phone?",
    answer:
      "Yes. All discount, stackable coupon, and sales tax math runs 100% locally in your browser with zero sign-up, zero AI calls, and zero shopping data sent to any server.",
  },
];

export default function DiscountCalculatorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="Discount Calculator"
      heading={["Discount & Coupon", "Calculator"]}
      intro="Calculate exact sale prices, total savings, sequential stackable extra % off clearance coupons (like 30% + Extra 20% = 44% off), and optional US sales tax in real time."
      description={DESCRIPTION}
      updated={UPDATED}
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          Enter an <strong>Original Price</strong>, choose{" "}
          <strong>% Off</strong> or <strong>$ Fixed Amount Off</strong>, and
          optionally toggle <strong>Stackable Extra % Off</strong> plus{" "}
          <strong>Sales Tax %</strong>—or tap a 1-click holiday preset (
          <strong>Holiday 25% Off</strong>,{" "}
          <strong>Clearance 40% + Extra 20%</strong>,{" "}
          <strong>$15 Off $75 Coupon</strong>, or{" "}
          <strong>Laptop $999 + 15% + 8.25% Tax</strong>). See your exact{" "}
          <strong>Final Price</strong>, <strong>Total You Save</strong>,{" "}
          <strong>Effective Discount %</strong>, live{" "}
          <strong>10%–50% quick cheat sheet</strong>, and 1-click{" "}
          <strong>Copy Summary</strong>.{" "}
          <strong>
            For informational estimates only — not financial or tax advice.
          </strong>
        </>
      }
      related={[
        { href: "/profit-margin-calculator", label: "Profit Margin & Target Price Calculator" },
        { href: "/markup-calculator", label: "Markup Calculator & Margin Chart" },
        { href: "/break-even-calculator", label: "Break-Even Point Calculator" },
        { href: "/sales-tax-calculator", label: "US Sales Tax & Reverse Calculator" },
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
            Stackable discount cheat sheet (why 30% + 20% = 44% off, not 50%)
          </SectionTitle>
          <p>
            During Black Friday, Cyber Monday, and holiday clearance sales,
            stores frequently advertise an{" "}
            <strong>&ldquo;Extra 20% Off Already-Reduced Prices.&rdquo;</strong>{" "}
            Because the second coupon applies to the discounted subtotal—not the
            original tag—the true effective discount is always smaller than
            adding both numbers:
          </p>
          <div className="overflow-x-auto">
            <table
              className="w-full text-sm border-collapse"
              data-stackable-reference-table
            >
              <thead>
                <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                  <th className="py-2 pr-3">1st Discount</th>
                  <th className="py-2 pr-3">Stacked Coupon</th>
                  <th className="py-2 pr-3">Naive Sum</th>
                  <th className="py-2 pr-3">True Effective Off</th>
                  <th className="py-2 pr-3">Final on $100</th>
                  <th className="py-2">Saved on $100</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06] tabular-nums">
                {STACKABLE_DISCOUNT_REFERENCE_TABLE.map((row) => (
                  <tr key={`${row.firstOff}-${row.extraOff}`}>
                    <td className="py-2 pr-3 font-semibold text-[var(--text-primary)] whitespace-nowrap">
                      {row.firstOff}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-emerald-300 whitespace-nowrap">
                      {row.extraOff}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-[var(--text-muted)] line-through whitespace-nowrap">
                      {row.naiveSum}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs font-bold text-amber-300 whitespace-nowrap">
                      {row.effectiveOff}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs font-semibold text-[var(--neon-cyan)] whitespace-nowrap">
                      {row.priceOn100}
                    </td>
                    <td className="py-2 font-mono text-xs text-emerald-300 whitespace-nowrap">
                      {row.savedOn100}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>
            Exact discount, stackable coupon &amp; sales tax formulas
          </SectionTitle>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <strong>Single percentage discount:</strong>{" "}
              <code>Sale Price = Original Price × (1 − d₁ ÷ 100)</code> and{" "}
              <code>You Save = Original Price × (d₁ ÷ 100)</code>.
            </li>
            <li>
              <strong>Stackable extra % off formula:</strong>{" "}
              <code>
                Effective Discount % = [1 − (1 − d₁ ÷ 100) × (1 − d₂ ÷ 100)] × 100
              </code>
              . For <code>30% + Extra 20%</code>,{" "}
              <code>1 − 0.70 × 0.80 = 0.44 = 44%</code> effective savings.
            </li>
            <li>
              <strong>Fixed dollar coupon ($ off):</strong>{" "}
              <code>Effective % Off = (Coupon $ ÷ Original Price) × 100</code>.
              Comparing effective % makes it effortless to decide whether{" "}
              <code>$15 off $75</code> (20%) beats a <code>15% off</code> promo
              code.
            </li>
            <li>
              <strong>Adding optional sales tax:</strong>{" "}
              <code>Final Total = Discounted Subtotal × (1 + Tax % ÷ 100)</code>.
              For informational estimates only — not financial or tax advice.
            </li>
          </ul>

          <SectionTitle>More free shopping &amp; money calculators</SectionTitle>
          <p>
            Need to add state sales tax or reverse-calculate pre-tax prices from
            a receipt total? Open our{" "}
            <Link
              prefetch={false}
              href="/sales-tax-calculator"
              className={linkClass}
            >
              US Sales Tax &amp; Reverse Calculator
            </Link>
            , run 5-in-1 percent change and reverse percentages in the{" "}
            <Link
              prefetch={false}
              href="/percentage-calculator"
              className={linkClass}
            >
              Percentage Calculator
            </Link>
            , calculate pre-tax dining tips and group splits on our{" "}
            <Link prefetch={false} href="/tip-calculator" className={linkClass}>
              Tip Calculator
            </Link>
            , check how a big purchase fits your paycheck on the{" "}
            <Link prefetch={false} href="/salary-calculator" className={linkClass}>
              Salary Calculator
            </Link>
            , compare financing monthly payments on our{" "}
            <Link prefetch={false} href="/loan-calculator" className={linkClass}>
              Loan Calculator
            </Link>{" "}
            and{" "}
            <Link prefetch={false} href="/mortgage-calculator" className={linkClass}>
              US Mortgage Calculator
            </Link>
            , calculate business gross margin and target selling prices on our{" "}
            <Link prefetch={false} href="/profit-margin-calculator" className={linkClass}>
              Profit Margin Calculator
            </Link>
            , convert wholesale cost and markup % into retail prices on the{" "}
            <Link prefetch={false} href="/markup-calculator" className={linkClass}>
              Markup Calculator
            </Link>
            , find the exact monthly sales volume needed to cover overhead on our{" "}
            <Link prefetch={false} href="/break-even-calculator" className={linkClass}>
              Break-Even Calculator
            </Link>
            , or explore all free browser utilities on{" "}
            <Link prefetch={false} href="/" className={linkClass}>
              Random Topics
            </Link>
            .
          </p>
        </>
      }
    >
      <DiscountCalculatorApp />
    </GeneratorPageShell>
  );
}
