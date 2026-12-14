import type { Metadata } from "next";
import Link from "next/link";
import GeneratorPageShell, {
  SectionTitle,
  linkClass,
} from "@/components/generators/GeneratorPageShell";
import PercentageCalculatorApp from "@/components/generators/PercentageCalculatorApp";
import {
  DAILY_PERCENTAGE_TABLE,
  PERCENTAGE_FORMULA_TABLE,
} from "@/lib/generators/percentageCalculator";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/percentage-calculator";
const UPDATED = "2026-12-13";
const TITLE = "Percentage Calculator — Free % Change, Discount & Reverse";
const DESCRIPTION =
  "Free 5-in-1 percentage calculator: X% of Y, % of total, % change, add/subtract discount or tax, and reverse percentage with live formula steps.";

const SOCIAL = generatorSocial({
  card: "random-number-generator",
  title: TITLE,
  description: DESCRIPTION,
  alt: "Percentage Calculator — Free 5-in-1 online percentage calculator for X% of Y, X is what % of Y, percentage increase and decrease, discount/tax/tip, and reverse percentage with live step-by-step formulas",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "percentage calculator",
    "percent calculator",
    "percentage change calculator",
    "percentage increase calculator",
    "percentage decrease calculator",
    "reverse percentage calculator",
    "discount percentage calculator",
    "percent of a number",
    "what percent of",
    "add percentage calculator",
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
    question: "How do I calculate X% of a number Y?",
    answer:
      "Divide the percentage X by 100 to convert it into a decimal, then multiply by Y: (X ÷ 100) × Y. For example, 15% of 240 is (15 ÷ 100) × 240 = 0.15 × 240 = 36.",
  },
  {
    question: "How do I find what percentage X is of Y?",
    answer:
      "Divide the part (X) by the whole total (Y), then multiply by 100: (X ÷ Y) × 100. For example, 45 out of 180 is (45 ÷ 180) × 100 = 25%. The denominator Y cannot be zero.",
  },
  {
    question: "How do you calculate percentage increase or decrease between two numbers?",
    answer:
      "Subtract the starting value (X) from the new value (Y), divide the difference by the absolute starting value |X|, and multiply by 100: ((Y − X) ÷ |X|) × 100. Moving from 120 to 150 gives (+30 ÷ 120) × 100 = +25% increase.",
  },
  {
    question: "How do I calculate a sale discount, sales tax, or restaurant tip?",
    answer:
      "Use Add / Subtract Percentage: multiply your base amount by (1 − X/100) for a discount or (1 + X/100) for tax or tip. For example, a $80 item with 20% off is $80 × 0.80 = $64 (saving $16), while adding 18% tip to $65 is $65 × 1.18 = $76.70.",
  },
  {
    question: "How does reverse percentage work to find an original pre-tax or pre-discount price?",
    answer:
      "Never subtract the tax percentage directly from the final total—that gives the wrong answer because the percentage applied to the original base. Instead, divide the final value by (1 + X/100) after an addition or by (1 − X/100) after a discount. For example, $110 including 10% tax equals $110 ÷ 1.10 = $100 original price.",
  },
  {
    question: "Why does a 25% increase followed by a 25% decrease not return to the original number?",
    answer:
      "Because each percentage applies to a different base. Increasing 100 by 25% produces 125; decreasing 125 by 25% subtracts 31.25, leaving 93.75—not 100. To reverse a +25% gain, you need a −20% decrease (25 ÷ 125 = 20%).",
  },
  {
    question: "Does this percentage calculator show formulas, decimal precision, and history?",
    answer:
      "Yes. All 5 calculators update in real time on every keystroke with zero submit clicks, display a live Step-by-Step Formula Breakdown using your actual numbers, let you toggle between 2 (.00) and 4 (.0000) decimal places, copy any result in one click, and keep up to 15 Recent Calculations in history.",
  },
];

export default function PercentageCalculatorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="Percentage Calculator"
      heading={["Percentage", "Calculator"]}
      intro="Instant 5-in-1 percentage calculator with live step-by-step formulas: find X% of Y, X is what % of Y, percentage increase/decrease, discount/tax/tip, and reverse percentage."
      description={DESCRIPTION}
      updated={UPDATED}
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          Calculate any percentage instantly across <strong>5 live modes</strong>{" "}
          with zero submit buttons: <strong>What is X% of Y</strong> (
          <code>(X ÷ 100) × Y</code>), <strong>X is what % of Y</strong> (
          <code>(X ÷ Y) × 100</code>),{" "}
          <strong>Percentage Change</strong> (increase/decrease % and absolute
          difference with green/red badges),{" "}
          <strong>Add / Subtract %</strong> (sale discounts, sales tax, tips),
          and <strong>Reverse Percentage</strong> (original pre-tax or
          pre-discount value via <code>Final ÷ (1 ± X/100)</code>). Every card
          renders a live <strong>Step-by-Step Formula Breakdown</strong>,
          divide-by-zero protection, <strong>2 or 4 decimal precision</strong>,
          1-click <strong>Copy Result</strong>, and a{" "}
          <strong>15-item Recent Calculations History</strong>—100% free,
          browser-side, no sign-up.
        </>
      }
      related={[
        { href: "/profit-margin-calculator", label: "Profit Margin & Target Price Calculator" },
        { href: "/markup-calculator", label: "Markup Calculator & Margin Chart" },
        { href: "/break-even-calculator", label: "Break-Even Point Calculator" },
        { href: "/fraction-calculator", label: "Fraction & Mixed Number Calculator" },
        { href: "/retirement-calculator", label: "US 401(k) & Retirement Calculator" },
        { href: "/time-duration-calculator", label: "Time Duration & Work Hours Calculator" },
        { href: "/gpa-calculator", label: "College & High School GPA Calculator" },
        { href: "/unit-converter", label: "All-in-One Unit Converter" },
        { href: "/pace-calculator", label: "Running Pace & Race Split Calculator" },
        { href: "/discount-calculator", label: "Discount & Stackable Coupon Calculator" },
        { href: "/sales-tax-calculator", label: "US Sales Tax & Reverse Calculator" },
        { href: "/date-calculator", label: "Date & Business Days Calculator" },
        { href: "/calorie-calculator", label: "Calorie & TDEE Calculator" },
        { href: "/tip-calculator", label: "Tip & Bill Split Calculator" },
        { href: "/age-calculator", label: "Exact Age Calculator" },
        { href: "/case-converter", label: "Case Converter" },
        { href: "/seating-chart-generator", label: "Seating Chart Generator" },
        { href: "/countdown-timer", label: "Online Countdown Timer" },
        { href: "/stopwatch", label: "Online Stopwatch" },
        { href: "/random-number-generator", label: "Random Number Generator" },
        { href: "/number-randomizer", label: "Number Randomizer" },
        { href: "/coin-flip", label: "3D Coin Flip" },
        { href: "/dice-roller", label: "Dice Roller" },
        { href: "/classroom-timer", label: "Classroom Timer" },
        { href: "/", label: "Random Topic Generator" },
      ]}
      content={
        <>
          <SectionTitle>
            5 essential percentage formulas (with worked examples)
          </SectionTitle>
          <p>
            Every everyday percentage problem—from shopping discounts and tax
            receipts to stock gains, grades, and revenue growth—reduces to one
            of these five formulas:
          </p>
          <div className="overflow-x-auto">
            <table
              className="w-full text-sm border-collapse"
              data-percentage-formulas-table
            >
              <thead>
                <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                  <th className="py-2 pr-3">Calculator Mode</th>
                  <th className="py-2 pr-3">Question Answered</th>
                  <th className="py-2 pr-3">Formula</th>
                  <th className="py-2">Worked Example</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {PERCENTAGE_FORMULA_TABLE.map((row) => (
                  <tr key={row.mode}>
                    <td className="py-2.5 pr-3 font-semibold text-[var(--text-primary)] whitespace-nowrap">
                      {row.mode}
                    </td>
                    <td className="py-2.5 pr-3 text-[var(--text-secondary)]">
                      {row.question}
                    </td>
                    <td className="py-2.5 pr-3 font-mono text-xs text-[var(--neon-cyan)] whitespace-nowrap">
                      {row.formula}
                    </td>
                    <td className="py-2.5 font-mono text-xs text-[var(--text-primary)]">
                      {row.example}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>
            Everyday discount, sales tax, tip &amp; percentage change cheat sheet
          </SectionTitle>
          <p>
            Use this quick reference chart to sanity-check retail markdowns,
            restaurant tips, US sales tax, VAT removal, and price changes at a
            glance:
          </p>
          <div className="overflow-x-auto">
            <table
              className="w-full text-sm border-collapse"
              data-percentage-quick-table
            >
              <thead>
                <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                  <th className="py-2 pr-3">Scenario</th>
                  <th className="py-2 pr-3">Rate</th>
                  <th className="py-2 pr-3">Starting Example</th>
                  <th className="py-2 pr-3">Result</th>
                  <th className="py-2">Mental Math Shortcut</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {DAILY_PERCENTAGE_TABLE.map((row) => (
                  <tr key={row.scenario}>
                    <td className="py-2.5 pr-3 font-semibold text-[var(--text-primary)] whitespace-nowrap">
                      {row.scenario}
                    </td>
                    <td className="py-2.5 pr-3 font-mono text-xs text-[var(--neon-cyan)] whitespace-nowrap">
                      {row.rate}
                    </td>
                    <td className="py-2.5 pr-3 text-[var(--text-secondary)] whitespace-nowrap">
                      {row.baseExample}
                    </td>
                    <td className="py-2.5 pr-3 font-semibold text-[var(--text-primary)] whitespace-nowrap">
                      {row.result}
                    </td>
                    <td className="py-2.5 text-[var(--text-secondary)]">
                      {row.shortcut}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>
            Common percentage mistakes (and how this calculator prevents them)
          </SectionTitle>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <strong>Reversing tax or VAT by subtracting X%:</strong> If a
              receipt totals $110 including 10% tax, subtracting 10% of $110
              gives $99—wrong by $1. Our{" "}
              <strong>Reverse Percentage</strong> card divides by{" "}
              <code>1.10</code> to recover the exact <code>$100</code> pre-tax
              base.
            </li>
            <li>
              <strong>Confusing percentage points with percent change:</strong>{" "}
              An interest rate rising from 4% to 6% increases by{" "}
              <strong>2 percentage points</strong>, which is a{" "}
              <strong>+50% relative increase</strong> (<code>(6 − 4) ÷ 4</code>
              ).
            </li>
            <li>
              <strong>Dividing by zero:</strong> Setting a total or starting
              value to <code>0</code>—or reversing a <code>100%</code>{" "}
              discount—triggers an explicit inline divide-by-zero guard instead
              of returning <code>NaN</code> or <code>Infinity</code>.
            </li>
          </ul>

          <SectionTitle>Pair with more free everyday browser utilities</SectionTitle>
          <p>
            Working on study sprints, classroom drills, or timed finance &amp;
            math exercises? Pair this calculator with our{" "}
            <Link prefetch={false} href="/countdown-timer" className={linkClass}>
              Online Countdown Timer
            </Link>
            , time speed drills to the millisecond on the{" "}
            <Link prefetch={false} href="/stopwatch" className={linkClass}>
              Online Stopwatch
            </Link>
            , generate practice operands with the{" "}
            <Link
              prefetch={false}
              href="/random-number-generator"
              className={linkClass}
            >
              Random Number Generator
            </Link>
            , compute exact dates and milestones on the{" "}
            <Link prefetch={false} href="/age-calculator" className={linkClass}>
              Exact Age Calculator
            </Link>
            , split a restaurant check with pre-tax tipping on the{" "}
            <Link prefetch={false} href="/tip-calculator" className={linkClass}>
              Tip Calculator
            </Link>
            , compute stackable sale coupons and holiday discounts on our{" "}
            <Link prefetch={false} href="/discount-calculator" className={linkClass}>
              Discount Calculator
            </Link>
            , add or reverse-calculate US state sales tax with the{" "}
            <Link prefetch={false} href="/sales-tax-calculator" className={linkClass}>
              Sales Tax Calculator
            </Link>
            , convert headlines or code variables in the{" "}
            <Link prefetch={false} href="/case-converter" className={linkClass}>
              Case Converter
            </Link>
            , calculate Imperial or Metric Body Mass Index on the{" "}
            <Link prefetch={false} href="/bmi-calculator" className={linkClass}>
              BMI Calculator
            </Link>
            , estimate daily BMR, TDEE, and macronutrients on our{" "}
            <Link prefetch={false} href="/calorie-calculator" className={linkClass}>
              Calorie Calculator
            </Link>
            , count calendar and business days between dates with the{" "}
            <Link prefetch={false} href="/date-calculator" className={linkClass}>
              Date Calculator
            </Link>
            , compute overnight shift hours and decimal work hours with the{" "}
            <Link prefetch={false} href="/time-duration-calculator" className={linkClass}>
              Time Duration Calculator
            </Link>
            , calculate semester and cumulative 4.0 grades on our{" "}
            <Link prefetch={false} href="/gpa-calculator" className={linkClass}>
              GPA Calculator
            </Link>
            , convert length, weight, temperature, volume, area, and speed with our{" "}
            <Link prefetch={false} href="/unit-converter" className={linkClass}>
              All-in-One Unit Converter
            </Link>
            , calculate 5K–Marathon running paces and splits on the{" "}
            <Link prefetch={false} href="/pace-calculator" className={linkClass}>
              Running Pace Calculator
            </Link>
            , track live word counts and social/SEO limits with the{" "}
            <Link prefetch={false} href="/character-counter" className={linkClass}>
              Character Counter
            </Link>
            , project long-term investment growth on our{" "}
            <Link prefetch={false} href="/compound-interest-calculator" className={linkClass}>
              Compound Interest Calculator
            </Link>
            , plan your 401(k) nest egg and 4% rule monthly retirement income on the{" "}
            <Link prefetch={false} href="/retirement-calculator" className={linkClass}>
              US Retirement Calculator
            </Link>
            , add, subtract, multiply, divide, and simplify fractions step by step on our{" "}
            <Link prefetch={false} href="/fraction-calculator" className={linkClass}>
              Fraction Calculator
            </Link>
            , estimate monthly loan payments and extra-payoff savings on the{" "}
            <Link prefetch={false} href="/loan-calculator" className={linkClass}>
              Loan Calculator
            </Link>
            , calculate full US monthly PITI home payments and PMI on our{" "}
            <Link prefetch={false} href="/mortgage-calculator" className={linkClass}>
              Mortgage Calculator
            </Link>
            , convert hourly wages and annual salaries across 7 pay periods on
            the{" "}
            <Link prefetch={false} href="/salary-calculator" className={linkClass}>
              Salary Calculator
            </Link>
            , arrange classroom or event tables with the{" "}
            <Link
              prefetch={false}
              href="/seating-chart-generator"
              className={linkClass}
            >
              Seating Chart Generator
            </Link>
            , settle ties with a{" "}
            <Link prefetch={false} href="/coin-flip" className={linkClass}>
              3D Coin Flip
            </Link>{" "}
            or{" "}
            <Link prefetch={false} href="/dice-roller" className={linkClass}>
              Dice Roller
            </Link>
            , compute business gross margin and suggested selling prices on our{" "}
            <Link prefetch={false} href="/profit-margin-calculator" className={linkClass}>
              Profit Margin Calculator
            </Link>
            , convert markup % into selling prices and gross margin on the{" "}
            <Link prefetch={false} href="/markup-calculator" className={linkClass}>
              Markup Calculator
            </Link>
            , calculate monthly break-even units and revenue on our{" "}
            <Link prefetch={false} href="/break-even-calculator" className={linkClass}>
              Break-Even Calculator
            </Link>
            , or browse all free browser tools on{" "}
            <Link prefetch={false} href="/" className={linkClass}>
              Random Topics
            </Link>
            .
          </p>
        </>
      }
    >
      <PercentageCalculatorApp />
    </GeneratorPageShell>
  );
}
