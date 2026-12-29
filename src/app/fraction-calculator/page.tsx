import type { Metadata } from "next";
import Link from "next/link";
import GeneratorPageShell, {
  SectionTitle,
  linkClass,
} from "@/components/generators/GeneratorPageShell";
import FractionCalculatorApp from "@/components/generators/FractionCalculatorApp";
import { FRACTION_REFERENCE_TABLE } from "@/lib/generators/fractionCalculator";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/fraction-calculator";
const UPDATED = "2026-12-14";
const TITLE = "Fraction Calculator — Add, Subtract, Multiply & Simplify";
const DESCRIPTION =
  "Free fraction & mixed number calculator: add, subtract, multiply & divide fractions with GCD simplification, decimals, percentages & steps.";

const SOCIAL = generatorSocial({
  card: "random-number-generator",
  title: TITLE,
  description: DESCRIPTION,
  alt: "Fraction and Mixed Number Calculator — Free browser-side calculator for adding, subtracting, multiplying, and dividing fractions with GCD simplification, mixed numbers, decimals, percentages, and step-by-step solutions",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "fraction calculator",
    "mixed number calculator",
    "simplify fractions calculator",
    "add fractions calculator",
    "divide fractions calculator",
    "fraction to decimal calculator",
    "fraction to percent calculator",
    "step by step fraction solver",
    "gcd fraction simplifier",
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
    question: "How do I enter both simple fractions and mixed numbers?",
    answer:
      "Leave the Whole box blank (or 0) to calculate simple or improper fractions such as 5/6 or 9/4. Type an integer into the Whole box—for example 2 in Whole, 1 in Num, and 3 in Den—to calculate mixed numbers like 2 1/3. Negative values work on either the whole number or numerator.",
  },
  {
    question: "How does the calculator simplify fractions automatically?",
    answer:
      "After computing the exact raw fraction with arbitrary-precision integer math, the calculator finds the Greatest Common Divisor (GCD) of the numerator and denominator via Euclid's algorithm and divides both top and bottom by that GCD to show lowest terms—plus the exact GCD step in the solution breakdown.",
  },
  {
    question: "How do you divide fractions and mixed numbers?",
    answer:
      "First convert any mixed numbers into improper fractions (Whole × Denominator + Numerator). Then apply Keep-Change-Flip: keep the first fraction, change ÷ to ×, and flip the second fraction to its reciprocal. Finally multiply across and simplify using the GCD.",
  },
  {
    question: "What happens if a denominator is 0 or I divide by zero?",
    answer:
      "Division by zero is mathematically undefined. Entering 0 as either denominator—or dividing by a second fraction that equals 0 (such as 0/5)—immediately displays a clear inline validation alert instead of showing NaN or Infinity.",
  },
  {
    question: "How do I convert an improper fraction to a mixed number and decimal?",
    answer:
      "Divide the numerator by the denominator: the quotient becomes the whole number and the remainder becomes the new numerator over the same denominator (for example, 49/12 = 4 1/12). To get the decimal, divide numerator by denominator (49 ÷ 12 ≈ 4.083333) and multiply by 100 for the percentage (408.33%).",
  },
  {
    question: "Is this fraction calculator free and private for students and teachers?",
    answer:
      "Yes. Every fraction calculation, LCD/GCD step-by-step derivation, visual bar comparison, and 1-click Copy Result runs 100% locally in your browser with no sign-up and no ads interrupting your math inputs.",
  },
];

export default function FractionCalculatorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="Fraction Calculator"
      heading={["Fraction & Mixed Number", "Calculator"]}
      intro="Add, subtract, multiply, and divide proper fractions, improper fractions, and mixed numbers with instant GCD simplification, mixed-number conversion, exact decimals, percentages, and a clear step-by-step solution."
      description={DESCRIPTION}
      updated={UPDATED}
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          Enter two <strong>fractions or mixed numbers</strong> (optional{" "}
          <strong>Whole</strong> + <strong>Numerator / Denominator</strong>),
          choose <strong>+</strong>, <strong>−</strong>, <strong>×</strong>, or{" "}
          <strong>÷</strong>, or load one of{" "}
          <strong>4 worked examples</strong> to see the{" "}
          <strong>Simplified Fraction (GCD lowest terms)</strong>,{" "}
          <strong>Mixed Number</strong>, <strong>Exact Decimal</strong>,{" "}
          <strong>Percentage</strong>, and a numbered{" "}
          <strong>Step-by-Step Solution</strong> with built-in divide-by-zero
          protection and 1-click <strong>Copy Result</strong>.
        </>
      }
      related={[
        { href: "/percentage-calculator", label: "Percentage Calculator (5-in-1)" },
        { href: "/gpa-calculator", label: "College & High School GPA Calculator" },
        { href: "/retirement-calculator", label: "US 401(k) & Retirement Calculator" },
        { href: "/savings-calculator", label: "High-Yield Savings Calculator" },
        { href: "/compound-interest-calculator", label: "Compound Interest Calculator" },
        { href: "/auto-loan-calculator", label: "US Auto Loan & Car Payment Calculator" },
        { href: "/inches-calculator", label: "Inches Calculator (tape-measure fractions)" },
        { href: "/unit-converter", label: "All-in-One Unit Converter" },
        { href: "/", label: "Random Topic Generator" },
      ]}
      content={
        <>
          <SectionTitle>
            Common fractions to decimals &amp; percentages reference chart
          </SectionTitle>
          <p>
            Use this quick cheat sheet for math homework, baking measurements,
            US tape-measure inch fractions, and ratio conversions:
          </p>
          <div className="overflow-x-auto">
            <table
              className="w-full text-sm border-collapse"
              data-fraction-reference-table
            >
              <thead>
                <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                  <th className="py-2 pr-3">Fraction</th>
                  <th className="py-2 pr-3">Decimal</th>
                  <th className="py-2 pr-3">Percentage</th>
                  <th className="py-2">Common Use</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06] tabular-nums">
                {FRACTION_REFERENCE_TABLE.map((row) => (
                  <tr key={row.fraction}>
                    <td className="py-2 pr-3 font-mono font-bold text-[var(--neon-cyan)] whitespace-nowrap">
                      {row.fraction}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-[var(--text-primary)] whitespace-nowrap">
                      {row.decimal}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs font-semibold text-emerald-300 whitespace-nowrap">
                      {row.percent}
                    </td>
                    <td className="py-2 text-[var(--text-secondary)]">
                      {row.everydayUse}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>
            Core fraction arithmetic rules (LCD, Keep-Change-Flip &amp; GCD)
          </SectionTitle>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <strong>Adding &amp; subtracting fractions:</strong> Find the{" "}
              <strong>Least Common Denominator (LCD)</strong> via{" "}
              <code>LCM(d₁, d₂)</code>, convert both fractions to share that
              denominator, then add or subtract numerators.
            </li>
            <li>
              <strong>Multiplying fractions:</strong> Multiply straight across:{" "}
              <code>(a / b) × (c / d) = (a × c) / (b × d)</code>, then reduce by
              the GCD.
            </li>
            <li>
              <strong>Dividing fractions (Keep-Change-Flip):</strong> Multiply
              the first fraction by the reciprocal of the second:{" "}
              <code>(a / b) ÷ (c / d) = (a × d) / (b × c)</code> (requiring{" "}
              <code>c ≠ 0</code>).
            </li>
            <li>
              <strong>Mixed numbers to improper fractions:</strong> For positive{" "}
              <code>W n/d</code>, compute <code>(W × d + n) / d</code>; for
              negative <code>−W n/d</code>, negate the whole magnitude{" "}
              <code>−(|W| × d + |n|) / d</code>.
            </li>
          </ul>

          <SectionTitle>More free math, study &amp; US finance calculators</SectionTitle>
          <p>
            Need to convert fractions into percent changes, grades, or long-term
            financial projections? Solve 5 everyday percentage problems on our{" "}
            <Link prefetch={false} href="/percentage-calculator" className={linkClass}>
              Percentage Calculator
            </Link>
            , compute weighted 4.0 and AP semester grades on the{" "}
            <Link prefetch={false} href="/gpa-calculator" className={linkClass}>
              GPA Calculator
            </Link>
            , model 401(k) compounding and the 4% Rule on our{" "}
            <Link prefetch={false} href="/retirement-calculator" className={linkClass}>
              US Retirement Calculator
            </Link>
            , compare high-yield savings APY growth on the{" "}
            <Link prefetch={false} href="/savings-calculator" className={linkClass}>
              Savings Calculator
            </Link>
            , inspect the Rule of 72 and multi-decade investing on our{" "}
            <Link
              prefetch={false}
              href="/compound-interest-calculator"
              className={linkClass}
            >
              Compound Interest Calculator
            </Link>
            , estimate monthly US car payments and trade-in tax credits on the{" "}
            <Link prefetch={false} href="/auto-loan-calculator" className={linkClass}>
              Auto Loan Calculator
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
      <FractionCalculatorApp />
    </GeneratorPageShell>
  );
}
