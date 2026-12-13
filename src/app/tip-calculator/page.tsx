import type { Metadata } from "next";
import Link from "next/link";
import GeneratorPageShell, {
  SectionTitle,
  linkClass,
} from "@/components/generators/GeneratorPageShell";
import TipCalculatorApp from "@/components/generators/TipCalculatorApp";
import {
  QUICK_TIP_CHART,
  US_TIPPING_ETIQUETTE_TABLE,
} from "@/lib/generators/tipCalculator";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/tip-calculator";
const UPDATED = "2026-12-13";
const TITLE = "Tip Calculator — Split Bill, Pre-Tax Tip & Round Up";
const DESCRIPTION =
  "Free US tip calculator and bill splitter: calculate pre-tax tips (10%–25%), split evenly for 1–20 people, round up per person, and copy for Venmo.";

const SOCIAL = generatorSocial({
  card: "random-number-generator",
  title: TITLE,
  description: DESCRIPTION,
  alt: "Tip Calculator and Bill Splitter — Free US restaurant tip calculator with pre-tax subtotal option, 10% to 25% presets, 1–20 person even split, round up per person, and 1-click Venmo copy",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "tip calculator",
    "bill splitter",
    "restaurant tip calculator",
    "split bill calculator",
    "pre tax tip calculator",
    "us tipping calculator",
    "20 percent tip calculator",
    "round up tip calculator",
    "dinner bill split venmo",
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
    question: "Should you calculate restaurant tips before or after sales tax in the US?",
    answer:
      "Standard US dining etiquette is to calculate your tip on the pre-tax subtotal, not the after-tax total. Enter your pre-tax subtotal in Bill Amount and your receipt's tax in Optional Tax Amount—our calculator computes the tip strictly on the subtotal, then adds tax to the final total and shows how much pre-tax tipping saves.",
  },
  {
    question: "What is the standard tip percentage at a US sit-down restaurant?",
    answer:
      "In the United States, 18% to 20% of the pre-tax subtotal is standard for good sit-down table service, 15% for basic service, and 25% for exceptional service or large, attentive tables. That is why this calculator defaults to 20% with instant 10%, 15%, 18%, 20%, and 25% preset buttons plus a custom slider.",
  },
  {
    question: "How does Round Up Per Person work when splitting a bill?",
    answer:
      "Toggling Round Up Per Person rounds each diner's share up to the nearest whole dollar so nobody has to Venmo or pass awkward cents like $33.43. The calculator automatically updates Total Bill, Tip Amount, Tip Per Person, and displays the exact Effective Tip % so you always know the real rate you are tipping.",
  },
  {
    question: "How many people can I split a bill between?",
    answer:
      "You can split any restaurant check, bar tab, or group dinner evenly across 1 to 20 people using the minus/plus buttons or direct number input, then click Copy Split Summary to paste a clean breakdown straight into iMessage, WhatsApp, Zelle, or Venmo.",
  },
  {
    question: "How do I avoid double-tipping on a large group check?",
    answer:
      "Many US restaurants add an automatic 18% to 20% gratuity (service charge) for parties of 6 or more. Always inspect the receipt before adding a tip; if gratuity is already included, set the tip slider to 0% or add only the extra percentage you wish to leave.",
  },
  {
    question: "Is this tip calculator free and private on mobile?",
    answer:
      "Yes. All calculations run instantaneously in your browser with zero sign-up, zero network requests, and zero bill data stored anywhere.",
  },
];

export default function TipCalculatorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="Tip Calculator"
      heading={["Tip & Bill Split", "Calculator"]}
      intro="Calculate US restaurant tips in seconds, split any check evenly across 1–20 people, tip strictly on the pre-tax subtotal, round up to clean whole dollars, and copy the breakdown for Venmo."
      description={DESCRIPTION}
      updated={UPDATED}
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          Enter your <strong>Bill Amount</strong> (or tap <strong>$45</strong>,{" "}
          <strong>$85</strong>, or <strong>$150</strong>), pick{" "}
          <strong>10% / 15% / 18% / 20% / 25%</strong> (or any custom rate), and
          set <strong>Split Between People (1–20)</strong> to see{" "}
          <strong>Total Per Person</strong>, <strong>Tip Per Person</strong>,{" "}
          <strong>Tip Amount</strong>, and <strong>Total Bill</strong> live.
          Add an optional <strong>Tax Amount</strong> to keep your tip strictly{" "}
          <strong>pre-tax</strong>, toggle <strong>Round Up Per Person</strong>{" "}
          for clean whole dollars with the exact <strong>Effective Tip %</strong>,
          and click <strong>Copy Split Summary</strong> to send the exact
          receipt to friends—100% free, instant, no sign-up.
        </>
      }
      related={[
        { href: "/discount-calculator", label: "Discount & Stackable Coupon Calculator" },
        { href: "/sales-tax-calculator", label: "US Sales Tax & Reverse Calculator" },
        { href: "/percentage-calculator", label: "Percentage Calculator (5-in-1)" },
        { href: "/age-calculator", label: "Exact Age Calculator" },
        { href: "/case-converter", label: "Case Converter" },
        { href: "/countdown-timer", label: "Online Countdown Timer" },
        { href: "/coin-flip", label: "3D Coin Flip" },
        { href: "/decision-maker", label: "Decision Maker" },
        { href: "/random-paragraph-generator", label: "Random Paragraph Generator" },
        { href: "/", label: "Random Topic Generator" },
      ]}
      content={
        <>
          <SectionTitle>US tipping etiquette quick reference chart</SectionTitle>
          <p>
            Tipping expectations in the United States vary by service type. Use
            this quick guide whenever you are dining out, ordering delivery, or
            traveling:
          </p>
          <div className="overflow-x-auto">
            <table
              className="w-full text-sm border-collapse"
              data-us-tipping-etiquette-table
            >
              <thead>
                <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                  <th className="py-2 pr-3">Service</th>
                  <th className="py-2 pr-3">Standard US Tip</th>
                  <th className="py-2 pr-3">Calculated On</th>
                  <th className="py-2">Practical Etiquette</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {US_TIPPING_ETIQUETTE_TABLE.map((row) => (
                  <tr key={row.service}>
                    <td className="py-2.5 pr-3 font-semibold text-[var(--text-primary)] whitespace-nowrap">
                      {row.service}
                    </td>
                    <td className="py-2.5 pr-3 font-mono text-xs text-[var(--neon-cyan)] whitespace-nowrap">
                      {row.standardRate}
                    </td>
                    <td className="py-2.5 pr-3 text-[var(--text-secondary)] whitespace-nowrap">
                      {row.basis}
                    </td>
                    <td className="py-2.5 text-[var(--text-secondary)]">
                      {row.notes}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>Quick tip chart for common restaurant bills</SectionTitle>
          <p>
            Each cell shows the exact <strong>Tip Amount</strong> followed by
            the <strong>Total Bill</strong> (pre-tax) for the four most common
            US tip percentages:
          </p>
          <div className="overflow-x-auto">
            <table
              className="w-full text-sm border-collapse"
              data-quick-tip-chart-table
            >
              <thead>
                <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                  <th className="py-2 pr-3">Bill</th>
                  <th className="py-2 pr-3">15% Tip (Total)</th>
                  <th className="py-2 pr-3">18% Tip (Total)</th>
                  <th className="py-2 pr-3 text-[var(--neon-cyan)]">
                    20% Tip (Total)
                  </th>
                  <th className="py-2">25% Tip (Total)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {QUICK_TIP_CHART.map((row) => (
                  <tr key={row.bill}>
                    <td className="py-2 pr-3 font-semibold tabular-nums text-[var(--text-primary)] whitespace-nowrap">
                      {row.bill}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs tabular-nums text-[var(--text-secondary)] whitespace-nowrap">
                      {row.tip15}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs tabular-nums text-[var(--text-secondary)] whitespace-nowrap">
                      {row.tip18}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs tabular-nums font-semibold text-[var(--neon-cyan)] whitespace-nowrap">
                      {row.tip20}
                    </td>
                    <td className="py-2 font-mono text-xs tabular-nums text-[var(--text-secondary)] whitespace-nowrap">
                      {row.tip25}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>
            Why pre-tax tipping and whole-dollar rounding matter
          </SectionTitle>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <strong>Don&apos;t tip on sales tax:</strong> Suggested tip lines
              printed at the bottom of restaurant receipts frequently calculate
              18%–25% on the <em>after-tax</em> total. In states with 8%–10%
              sales tax, entering tax separately prevents quietly overpaying by
              1.5%–2.5% on every check.
            </li>
            <li>
              <strong>Zero-friction Venmo &amp; cash splits:</strong> Turning on{" "}
              <strong>Round Up Per Person</strong> converts awkward shares like{" "}
              <code>$33.43</code> into a clean <code>$34.00</code> per diner and
              immediately reveals the new effective tip rate.
            </li>
            <li>
              <strong>1-tap receipt sharing:</strong> Click{" "}
              <strong>Copy Split Summary</strong> to paste subtotal, tax, tip,
              total, and each person&apos;s exact share directly into a group
              text or payment request.
            </li>
          </ul>

          <SectionTitle>More free everyday calculators &amp; utility tools</SectionTitle>
          <p>
            Need to run discount, sales-tax, or reverse percentage math? Open
            our{" "}
            <Link
              prefetch={false}
              href="/percentage-calculator"
              className={linkClass}
            >
              Percentage Calculator
            </Link>
            , stack holiday coupons and % off markdowns on the{" "}
            <Link prefetch={false} href="/discount-calculator" className={linkClass}>
              Discount Calculator
            </Link>
            , add or reverse-calculate US sales tax from receipts with our{" "}
            <Link prefetch={false} href="/sales-tax-calculator" className={linkClass}>
              Sales Tax Calculator
            </Link>
            , compute exact years, months, days, and birthday milestones on the{" "}
            <Link prefetch={false} href="/age-calculator" className={linkClass}>
              Exact Age Calculator
            </Link>
            , clean up headlines or developer variable names in our{" "}
            <Link prefetch={false} href="/case-converter" className={linkClass}>
              Case Converter
            </Link>
            , calculate adult Body Mass Index and healthy weight ranges on the{" "}
            <Link prefetch={false} href="/bmi-calculator" className={linkClass}>
              BMI Calculator
            </Link>
            , check live character counts and social/SEO limits on our{" "}
            <Link prefetch={false} href="/character-counter" className={linkClass}>
              Character Counter
            </Link>
            , forecast savings and investment compounding on the{" "}
            <Link prefetch={false} href="/compound-interest-calculator" className={linkClass}>
              Compound Interest Calculator
            </Link>
            , calculate monthly loan payments and amortization schedules on our{" "}
            <Link prefetch={false} href="/loan-calculator" className={linkClass}>
              Loan Calculator
            </Link>
            , estimate monthly US home PITI payments and PMI on the{" "}
            <Link prefetch={false} href="/mortgage-calculator" className={linkClass}>
              Mortgage Calculator
            </Link>
            , convert hourly pay to annual salary across 7 periods on our{" "}
            <Link prefetch={false} href="/salary-calculator" className={linkClass}>
              Salary Calculator
            </Link>
            , settle who pays for dessert with a{" "}
            <Link prefetch={false} href="/coin-flip" className={linkClass}>
              3D Coin Flip
            </Link>
            , generate realistic copy with the{" "}
            <Link
              prefetch={false}
              href="/random-paragraph-generator"
              className={linkClass}
            >
              Random Paragraph Generator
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
      <TipCalculatorApp />
    </GeneratorPageShell>
  );
}
