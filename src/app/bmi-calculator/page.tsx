import type { Metadata } from "next";
import Link from "next/link";
import GeneratorPageShell, {
  SectionTitle,
  linkClass,
} from "@/components/generators/GeneratorPageShell";
import BmiCalculatorApp from "@/components/generators/BmiCalculatorApp";
import { WHO_BMI_TABLE } from "@/lib/generators/bmiCalculator";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/bmi-calculator";
const UPDATED = "2026-12-13";
const TITLE = "BMI Calculator — Imperial & Metric Body Mass Index";
const DESCRIPTION =
  "Free adult BMI calculator: switch US Imperial (ft/in, lbs) and Metric (cm, kg), see WHO category, visual scale, healthy weight range & BMI Prime.";

const SOCIAL = generatorSocial({
  card: "random-number-generator",
  title: TITLE,
  description: DESCRIPTION,
  alt: "BMI Calculator — Free US Imperial (ft/in, lbs) and Metric (cm, kg) adult Body Mass Index calculator with WHO classification badge, color gauge, healthy weight range, BMI Prime, and Ponderal Index",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "bmi calculator",
    "body mass index calculator",
    "bmi calculator imperial",
    "bmi calculator metric",
    "healthy weight range calculator",
    "who bmi chart",
    "bmi prime calculator",
    "ponderal index calculator",
    "adult bmi calculator",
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
    question: "How is BMI calculated in US Imperial and Metric units?",
    answer:
      "In Metric units, BMI equals weight in kilograms divided by height in meters squared (kg ÷ m²). In US Imperial units, BMI equals weight in pounds divided by height in inches squared, multiplied by 703 ((lbs ÷ in²) × 703). Switching between US Imperial and Metric on this calculator converts your current height and weight automatically so your BMI stays consistent.",
  },
  {
    question: "What are the WHO adult BMI categories?",
    answer:
      "According to the World Health Organization (WHO) adult standard (ages 20+), a BMI below 18.5 is Underweight, 18.5 to 24.9 is Normal weight, 25.0 to 29.9 is Overweight, and 30.0 or higher is Obese (split into Class I: 30.0–34.9, Class II: 35.0–39.9, and Class III: 40.0+).",
  },
  {
    question: "How is the healthy weight range for my height calculated?",
    answer:
      "The healthy weight range multiplies your height squared by the WHO Normal BMI bounds (18.5 and 24.9). For example, at 5 ft 9 in (69 inches / 175.3 cm), the healthy weight range is roughly 125–169 lbs (56.8–76.5 kg).",
  },
  {
    question: "What are BMI Prime and Ponderal Index?",
    answer:
      "BMI Prime is your BMI divided by 25 (the upper limit of Normal weight). A BMI Prime between 0.74 and 1.00 sits in the normal range, and every 0.01 above 1.00 means 1% above the upper normal threshold. Ponderal Index divides weight by height cubed (kg ÷ m³) instead of height squared, which adjusts more evenly for very tall or very short adults.",
  },
  {
    question: "Is BMI a medical diagnosis?",
    answer:
      "No. This BMI calculator is informational only and not medical advice. BMI does not distinguish between muscle mass and body fat, nor does it account for bone density, age, sex, ethnicity, or fat distribution. Always consult a qualified healthcare professional for clinical health decisions.",
  },
  {
    question: "Is my height or weight data saved or sent to a server?",
    answer:
      "No. Every calculation runs 100% locally inside your browser with zero sign-up, zero tracking of personal health metrics, and zero server uploads.",
  },
];

export default function BmiCalculatorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="BMI Calculator"
      heading={["Adult BMI", "Calculator"]}
      intro="Calculate your exact Body Mass Index (BMI) in US Imperial (ft/in, lbs) or Metric (cm, kg) with automatic unit conversion, WHO adult category badge, visual scale gauge, healthy weight range, BMI Prime, and Ponderal Index."
      description={DESCRIPTION}
      updated={UPDATED}
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          Enter your height and weight in{" "}
          <strong>US Imperial (ft + in &amp; lbs, default)</strong> or toggle{" "}
          <strong>Metric (cm &amp; kg)</strong> to convert your numbers
          automatically and see your exact <strong>BMI (1 decimal)</strong>,{" "}
          <strong>WHO adult classification badge</strong> (Underweight &lt;18.5,
          Normal 18.5–24.9, Overweight 25–29.9, Obese ≥30),{" "}
          <strong>visual color scale pointer</strong>,{" "}
          <strong>healthy weight range for your height</strong>,{" "}
          <strong>BMI Prime</strong>, and <strong>Ponderal Index</strong>{" "}
          instantly—100% free, private, and informational only (not medical
          advice).
        </>
      }
      related={[
        { href: "/calorie-calculator", label: "Calorie & TDEE Calculator" },
        { href: "/pace-calculator", label: "Running Pace & Race Split Calculator" },
        { href: "/unit-converter", label: "All-in-One Unit Converter" },
        { href: "/date-calculator", label: "Date & Business Days Calculator" },
        { href: "/age-calculator", label: "Exact Age Calculator" },
        { href: "/percentage-calculator", label: "Percentage Calculator (5-in-1)" },
        { href: "/tip-calculator", label: "Tip & Bill Split Calculator" },
        { href: "/character-counter", label: "Character Counter" },
        { href: "/case-converter", label: "Case Converter" },
        { href: "/countdown-timer", label: "Online Countdown Timer" },
        { href: "/stopwatch", label: "Online Stopwatch" },
        { href: "/", label: "Random Topic Generator" },
      ]}
      content={
        <>
          <SectionTitle>WHO adult BMI classification standard table</SectionTitle>
          <p>
            The World Health Organization (WHO) and US CDC use the following
            standard Body Mass Index cutoffs for adults aged 20 and older:
          </p>
          <div className="overflow-x-auto">
            <table
              className="w-full text-sm border-collapse"
              data-who-bmi-table
            >
              <thead>
                <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                  <th className="py-2 pr-3">WHO Category</th>
                  <th className="py-2 pr-3">BMI (kg/m²)</th>
                  <th className="py-2 pr-3">BMI Prime</th>
                  <th className="py-2">Context &amp; Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {WHO_BMI_TABLE.map((row) => (
                  <tr key={row.category}>
                    <td className="py-2.5 pr-3 font-semibold text-[var(--text-primary)] whitespace-nowrap">
                      {row.category}
                    </td>
                    <td className="py-2.5 pr-3 font-mono text-xs text-[var(--neon-cyan)] whitespace-nowrap">
                      {row.bmiRange}
                    </td>
                    <td className="py-2.5 pr-3 font-mono text-xs text-[var(--text-primary)] whitespace-nowrap">
                      {row.bmiPrime}
                    </td>
                    <td className="py-2.5 text-[var(--text-secondary)]">
                      {row.notes}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>
            BMI formula, BMI Prime &amp; Ponderal Index explained
          </SectionTitle>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <strong>Standard BMI formula:</strong>{" "}
              <code>BMI = weight (kg) ÷ height (m)²</code>, or in US Imperial
              units <code>BMI = 703 × weight (lbs) ÷ height (in)²</code>.
            </li>
            <li>
              <strong>BMI Prime (BMI ÷ 25):</strong> A simple ratio against the
              upper normal cutoff of <code>25.0</code>. For example, a BMI Prime
              of <code>0.98</code> means 2% below the upper normal threshold,
              while <code>1.12</code> means 12% above it.
            </li>
            <li>
              <strong>Ponderal Index (weight ÷ height³):</strong> Cubing height
              reduces the tall-person distortion found in standard BMI, where
              typical healthy adult values generally fall between{" "}
              <code>11</code> and <code>14 kg/m³</code>.
            </li>
            <li>
              <strong>Important medical disclaimer:</strong> Informational only
              — not medical advice. BMI does not measure body composition
              directly (muscle vs. fat), waist-to-height ratio, or individual
              clinical risk, and children/teens under 20 use age- and
              sex-specific percentile growth charts instead of adult cutoffs.
            </li>
          </ul>

          <SectionTitle>More free everyday calculators &amp; utility tools</SectionTitle>
          <p>
            Track exact years, months, days, and 10,000-day milestones on our{" "}
            <Link prefetch={false} href="/age-calculator" className={linkClass}>
              Exact Age Calculator
            </Link>
            , estimate daily BMR, TDEE, weight-goal calories, and macros with our{" "}
            <Link prefetch={false} href="/calorie-calculator" className={linkClass}>
              Calorie Calculator
            </Link>
            , count days and Mon–Fri business days between dates on the{" "}
            <Link prefetch={false} href="/date-calculator" className={linkClass}>
              Date Calculator
            </Link>
            , run quick percentage change or discount math with the{" "}
            <Link
              prefetch={false}
              href="/percentage-calculator"
              className={linkClass}
            >
              Percentage Calculator
            </Link>
            , split restaurant checks pre-tax with the{" "}
            <Link prefetch={false} href="/tip-calculator" className={linkClass}>
              Tip Calculator
            </Link>
            , check live social and SEO limits on our{" "}
            <Link
              prefetch={false}
              href="/character-counter"
              className={linkClass}
            >
              Character Counter
            </Link>
            , clean up text capitalization with the{" "}
            <Link prefetch={false} href="/case-converter" className={linkClass}>
              Case Converter
            </Link>
            , model investment growth with the{" "}
            <Link prefetch={false} href="/compound-interest-calculator" className={linkClass}>
              Compound Interest Calculator
            </Link>
            , estimate monthly loan payments and amortization schedules on our{" "}
            <Link prefetch={false} href="/loan-calculator" className={linkClass}>
              Loan Calculator
            </Link>
            , time workouts with our{" "}
            <Link prefetch={false} href="/stopwatch" className={linkClass}>
              Online Stopwatch
            </Link>
            , dial in 5K–Marathon splits on the{" "}
            <Link prefetch={false} href="/pace-calculator" className={linkClass}>
              Running Pace Calculator
            </Link>
            , switch feet/cm and lbs/kg with our{" "}
            <Link prefetch={false} href="/unit-converter" className={linkClass}>
              All-in-One Unit Converter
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
      <BmiCalculatorApp />
    </GeneratorPageShell>
  );
}
