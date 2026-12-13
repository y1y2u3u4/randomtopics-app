import type { Metadata } from "next";
import Link from "next/link";
import GeneratorPageShell, {
  SectionTitle,
  linkClass,
} from "@/components/generators/GeneratorPageShell";
import CalorieCalculatorApp from "@/components/generators/CalorieCalculatorApp";
import { ACTIVITY_LEVELS, MACRO_PRESETS } from "@/lib/generators/calorieCalculator";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/calorie-calculator";
const UPDATED = "2026-12-13";
const TITLE = "Calorie Calculator — Daily TDEE, BMR & Macro Breakdown";
const DESCRIPTION =
  "Free Mifflin-St Jeor calorie & TDEE calculator: switch US Imperial/Metric, get BMR, maintenance, weight loss (-250/-500), gain (+300) & macros.";

const SOCIAL = generatorSocial({
  card: "random-number-generator",
  title: TITLE,
  description: DESCRIPTION,
  alt: "Calorie & TDEE Calculator — Free Mifflin-St Jeor daily calorie calculator with US Imperial and Metric unit conversion, BMR, TDEE, 4 goal targets (Maintain, Mild Loss -250, Weight Loss -500, Lean Gain +300), and 3 daily macronutrient gram splits",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "calorie calculator",
    "tdee calculator",
    "bmr calculator",
    "mifflin st jeor calculator",
    "daily calorie needs calculator",
    "maintenance calories calculator",
    "calorie deficit calculator",
    "macro calculator",
    "weight loss calorie calculator",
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
    question: "How does the Mifflin-St Jeor equation calculate BMR and TDEE?",
    answer:
      "The Mifflin-St Jeor equation estimates Basal Metabolic Rate (BMR) from weight (kg), height (cm), and age (years): Men = 10 × weight(kg) + 6.25 × height(cm) − 5 × age + 5; Women = 10 × weight(kg) + 6.25 × height(cm) − 5 × age − 161. Total Daily Energy Expenditure (TDEE) multiplies BMR by your activity factor (1.2 for Sedentary up to 1.9 for Very Active).",
  },
  {
    question: "What is the difference between BMR and TDEE?",
    answer:
      "BMR (Basal Metabolic Rate) is the calories your body burns at complete rest just to sustain vital organ functions. TDEE (Total Daily Energy Expenditure) includes your BMR plus daily movement, exercise, and digestion—representing the estimated daily calories needed to maintain your current weight.",
  },
  {
    question: "How are the 4 daily calorie goals (-250, -500, +300 kcal) set?",
    answer:
      "Maintain Weight equals your TDEE. Mild Weight Loss subtracts 250 kcal/day (roughly 0.5 lb per week), Weight Loss subtracts 500 kcal/day (roughly 1 lb per week, since 3,500 kcal approximates 1 lb of body tissue), and Lean Weight Gain adds 300 kcal/day for gradual muscle-focused weight gain.",
  },
  {
    question: "How are daily protein, carbs, and fat grams calculated from calories?",
    answer:
      "Using standard Atwater energy values, Protein and Carbohydrates each provide 4 kcal per gram, and Fat provides 9 kcal per gram. Tap any of the 4 calorie goal cards and choose Balanced (30P/40C/30F), High-Protein (40P/35C/25F), or Low-Carb (35P/20C/45F) to see exact daily gram targets.",
  },
  {
    question: "Is this calorie calculator medical or nutritional advice?",
    answer:
      "No. This tool provides informational estimates only and is not a medical or clinical nutrition diagnosis. Individual energy needs vary with body composition, hormones, medications, pregnancy, and health conditions. Consult a licensed physician or registered dietitian before making major dietary changes.",
  },
  {
    question: "Does this calculator store my weight, height, or age?",
    answer:
      "No. Every calculation runs 100% locally in your web browser with zero sign-up, zero personal health tracking, and zero data sent to any server.",
  },
];

export default function CalorieCalculatorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="Calorie Calculator"
      heading={["Calorie & TDEE", "Calculator"]}
      intro="Estimate your daily Basal Metabolic Rate (BMR), maintenance TDEE, weight loss (-250 / -500 kcal) or lean gain (+300 kcal) targets, and daily protein, carbs & fat grams using the Mifflin-St Jeor equation."
      description={DESCRIPTION}
      updated={UPDATED}
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          Enter your age, sex, height, weight (in{" "}
          <strong>US Imperial ft/in &amp; lbs</strong> by default, or switch to{" "}
          <strong>Metric cm &amp; kg</strong> with automatic conversion), and{" "}
          <strong>5-level Activity Factor</strong> (Sedentary ×1.2 through Very
          Active ×1.9) to calculate your exact{" "}
          <strong>Mifflin-St Jeor BMR</strong> and{" "}
          <strong>daily maintenance TDEE</strong>. Compare 4 goal cards (
          <strong>Maintain Weight</strong>,{" "}
          <strong>Mild Weight Loss −250 kcal</strong>,{" "}
          <strong>Weight Loss −500 kcal</strong>, and{" "}
          <strong>Lean Weight Gain +300 kcal</strong>), split daily grams across{" "}
          <strong>Balanced (30P/40C/30F)</strong>,{" "}
          <strong>High-Protein (40P/35C/25F)</strong>, or{" "}
          <strong>Low-Carb (35P/20C/45F)</strong>, and copy your plan in one
          click—informational only, not medical or nutritional diagnosis.
        </>
      }
      related={[
        { href: "/bmi-calculator", label: "Adult BMI Calculator" },
        { href: "/pace-calculator", label: "Running Pace & Race Split Calculator" },
        { href: "/unit-converter", label: "All-in-One Unit Converter" },
        { href: "/date-calculator", label: "Date & Business Days Calculator" },
        { href: "/age-calculator", label: "Exact Age Calculator" },
        { href: "/percentage-calculator", label: "Percentage Calculator (5-in-1)" },
        { href: "/countdown-timer", label: "Online Countdown Timer" },
        { href: "/stopwatch", label: "Online Stopwatch" },
        { href: "/tip-calculator", label: "Tip & Bill Split Calculator" },
        { href: "/", label: "Random Topic Generator" },
      ]}
      content={
        <>
          <SectionTitle>
            Mifflin-St Jeor TDEE activity multipliers quick reference table
          </SectionTitle>
          <p>
            The Mifflin-St Jeor equation is the most widely used clinical BMR
            estimation formula for healthy adults. Multiply your resting BMR by
            the activity factor below to estimate daily maintenance calories
            (TDEE):
          </p>
          <div className="overflow-x-auto">
            <table
              className="w-full text-sm border-collapse"
              data-tdee-activity-table
            >
              <thead>
                <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                  <th className="py-2 pr-3">Activity Level</th>
                  <th className="py-2 pr-3">Multiplier</th>
                  <th className="py-2 pr-3">Training Frequency</th>
                  <th className="py-2">Typical Routine</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {ACTIVITY_LEVELS.map((lvl) => (
                  <tr key={lvl.id}>
                    <td className="py-2.5 pr-3 font-semibold text-[var(--text-primary)] whitespace-nowrap">
                      {lvl.shortLabel}
                    </td>
                    <td className="py-2.5 pr-3 font-mono text-xs text-[var(--neon-cyan)] whitespace-nowrap">
                      ×{lvl.multiplier}
                    </td>
                    <td className="py-2.5 pr-3 text-[var(--text-primary)]">
                      {lvl.description}
                    </td>
                    <td className="py-2.5 text-[var(--text-secondary)]">
                      {lvl.weeklyExample}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>
            Macronutrient ratio presets &amp; calorie-per-gram conversion
          </SectionTitle>
          <p>
            Every gram of <strong>Protein</strong> and{" "}
            <strong>Carbohydrate</strong> provides <code>4 kcal</code>, while
            every gram of <strong>Fat</strong> provides <code>9 kcal</code>:
          </p>
          <div className="overflow-x-auto">
            <table
              className="w-full text-sm border-collapse"
              data-macro-ratios-table
            >
              <thead>
                <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                  <th className="py-2 pr-3">Macro Preset</th>
                  <th className="py-2 pr-3">Protein / Carbs / Fat</th>
                  <th className="py-2">Best Suited For</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {MACRO_PRESETS.map((preset) => (
                  <tr key={preset.id}>
                    <td className="py-2.5 pr-3 font-semibold text-[var(--text-primary)] whitespace-nowrap">
                      {preset.label}
                    </td>
                    <td className="py-2.5 pr-3 font-mono text-xs text-[var(--neon-cyan)] whitespace-nowrap">
                      {preset.ratioLabel}
                    </td>
                    <td className="py-2.5 text-[var(--text-secondary)]">
                      {preset.bestFor}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>Mifflin-St Jeor formula &amp; important disclaimer</SectionTitle>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <strong>Male BMR:</strong>{" "}
              <code>(10 × weight in kg) + (6.25 × height in cm) − (5 × age) + 5</code>
            </li>
            <li>
              <strong>Female BMR:</strong>{" "}
              <code>(10 × weight in kg) + (6.25 × height in cm) − (5 × age) − 161</code>
            </li>
            <li>
              <strong>TDEE (Maintenance):</strong>{" "}
              <code>BMR × Activity Multiplier</code> (from <code>1.2</code> to{" "}
              <code>1.9</code>).
            </li>
            <li>
              <strong>Non-medical / nutritional disclaimer:</strong> All BMR,
              TDEE, calorie deficit/surplus, and macro numbers are general
              educational estimates—not a medical or clinical nutrition
              diagnosis. Speak with a qualified doctor or registered dietitian
              for individualized dietary guidance.
            </li>
          </ul>

          <SectionTitle>More free health, time &amp; everyday calculators</SectionTitle>
          <p>
            Pair your daily calorie plan with our{" "}
            <Link prefetch={false} href="/bmi-calculator" className={linkClass}>
              Adult BMI Calculator
            </Link>{" "}
            for height-matched healthy weight ranges, map out 30-day or 90-day
            fitness milestones on our{" "}
            <Link prefetch={false} href="/date-calculator" className={linkClass}>
              Date &amp; Business Days Calculator
            </Link>
            , check exact chronological age and 10,000-day landmarks on the{" "}
            <Link prefetch={false} href="/age-calculator" className={linkClass}>
              Exact Age Calculator
            </Link>
            , calculate body-fat or weight-change percentages with the{" "}
            <Link
              prefetch={false}
              href="/percentage-calculator"
              className={linkClass}
            >
              Percentage Calculator
            </Link>
            , time HIIT intervals or rest periods with our{" "}
            <Link prefetch={false} href="/countdown-timer" className={linkClass}>
              Online Countdown Timer
            </Link>{" "}
            and{" "}
            <Link prefetch={false} href="/stopwatch" className={linkClass}>
              Online Stopwatch
            </Link>
            , plan marathon or 5K splits with our{" "}
            <Link prefetch={false} href="/pace-calculator" className={linkClass}>
              Running Pace Calculator
            </Link>
            , convert lbs/kg, cm/in, and cups/mL on the{" "}
            <Link prefetch={false} href="/unit-converter" className={linkClass}>
              All-in-One Unit Converter
            </Link>
            , or explore all free utilities on{" "}
            <Link prefetch={false} href="/" className={linkClass}>
              Random Topics
            </Link>
            .
          </p>
        </>
      }
    >
      <CalorieCalculatorApp />
    </GeneratorPageShell>
  );
}
