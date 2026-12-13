import type { Metadata } from "next";
import Link from "next/link";
import GeneratorPageShell, {
  SectionTitle,
  linkClass,
} from "@/components/generators/GeneratorPageShell";
import UnitConverterApp from "@/components/generators/UnitConverterApp";
import { UNIT_REFERENCE_TABLE } from "@/lib/generators/unitConverter";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/unit-converter";
const UPDATED = "2026-12-14";
const TITLE = "All-in-One Unit Converter — Length, Weight & Temp";
const DESCRIPTION =
  "Free unit converter for Length, Weight, Temperature, Volume, Area & Speed. Bidirectional input, Swap, exact formulas & US/metric quick chips.";

const SOCIAL = generatorSocial({
  card: "random-number-generator",
  title: TITLE,
  description: DESCRIPTION,
  alt: "All-in-One Unit Converter — Bidirectional real-time conversion across Length, Weight, Temperature (°F/°C/K), Volume, Area, and Speed with Swap Units, exact conversion formulas, all-unit overview cards, and 6 US Imperial to Metric shortcuts",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "unit converter",
    "all in one unit converter",
    "metric to imperial converter",
    "cm to inches",
    "kg to lbs",
    "fahrenheit to celsius",
    "miles to km",
    "cups to ml",
    "mph to kmh",
    "length weight temperature volume area speed converter",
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
    question: "How do you convert Fahrenheit (°F) to Celsius (°C) and Kelvin (K)?",
    answer:
      "Temperature uses an exact nonlinear formula rather than a simple multiplier: subtract 32 from Fahrenheit and multiply by 5/9 to get Celsius (°C = (°F − 32) × 5/9). To convert Celsius to Kelvin, add 273.15 (K = °C + 273.15). Notable landmarks are -40°F = -40°C, 32°F = 0°C (freezing), and 212°F = 100°C (boiling).",
  },
  {
    question: "How accurate are the US Imperial to Metric conversion factors?",
    answer:
      "All factors follow exact international and US customary standards: 1 inch = 2.54 cm exactly, 1 international mile = 1,609.344 meters, 1 avoirdupois pound = 0.45359237 kg, 1 stone = 14 pounds, 1 US liquid gallon = 3.785411784 liters (231 cubic inches), 1 acre = 43,560 sq ft, and 1 knot = 1,852 meters per hour.",
  },
  {
    question: "Can I type into either the From or To box?",
    answer:
      "Yes. Both input fields are live and bidirectional—typing in the left box converts immediately into the right box, and typing in the right box converts straight back into the left box. You can also click Swap to flip the units in one tap.",
  },
  {
    question: "What is the difference between a US cup and a metric cup in Volume?",
    answer:
      "This converter uses standard US customary cooking measurements: 1 US cup = 8 US fluid ounces = 236.588 mL, 1 US tablespoon = 14.787 mL, and 1 US teaspoon = 4.929 mL. (A metric cup used in Australia and New Zealand is 250 mL.)",
  },
  {
    question: "How do I compare one measurement against all units in the same category?",
    answer:
      "Below the main converter box, the All Equivalents grid automatically shows your current value converted into every single unit in the selected category—such as mm, cm, m, km, in, ft, yd, and mi all at once. Tap any card to make it your primary target unit.",
  },
  {
    question: "Is this all-in-one unit converter free and private?",
    answer:
      "Yes. Every conversion across Length, Weight, Temperature, Volume, Area, and Speed runs 100% locally in your browser with zero sign-up, zero AI calls, and zero data sent to any server.",
  },
];

export default function UnitConverterPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="All-in-One Unit Converter"
      heading={["All-in-One", "Unit Converter"]}
      intro="Convert Length, Weight, Temperature (°F/°C/K), Volume, Area, and Speed in real time with bidirectional inputs, 1-click Swap, exact conversion formulas, and instant all-unit comparison cards."
      description={DESCRIPTION}
      updated={UPDATED}
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          Pick any of 6 everyday categories—<strong>Length</strong> (mm, cm, m,
          km, in, ft, yd, mi), <strong>Weight</strong> (mg, g, kg, oz, lb,
          stone), <strong>Temperature</strong> (°F, °C, K with exact nonlinear
          formulas), <strong>Volume</strong> (mL, L, tsp, tbsp, fl oz, cup,
          pint, quart, gal), <strong>Area</strong> (sq ft, sq m, acre, hectare,
          sq mi, sq km), and <strong>Speed</strong> (mph, km/h, m/s, knots)—or
          tap one of <strong>6 US Imperial ↔ Metric quick chips</strong> (
          <code>cm→in</code>, <code>kg→lb</code>, <code>°F→°C</code>,{" "}
          <code>miles→km</code>, <code>cups→mL</code>, <code>mph→km/h</code>).
          Type into either box for live bidirectional results, click{" "}
          <strong>Swap</strong>, inspect the exact formula, see every unit
          equivalent at once, and use 1-click <strong>Copy Result</strong>.
        </>
      }
      related={[
        { href: "/pace-calculator", label: "Running Pace & Race Split Calculator" },
        { href: "/calorie-calculator", label: "Calorie & TDEE Calculator" },
        { href: "/bmi-calculator", label: "Adult BMI Calculator" },
        { href: "/time-duration-calculator", label: "Time Duration & Work Hours Calculator" },
        { href: "/stopwatch", label: "Online Stopwatch" },
        { href: "/percentage-calculator", label: "Percentage Calculator (5-in-1)" },
        { href: "/date-calculator", label: "Date & Business Days Calculator" },
        { href: "/", label: "Random Topic Generator" },
      ]}
      content={
        <>
          <SectionTitle>
            US Imperial ↔ Metric quick conversion reference table
          </SectionTitle>
          <p>
            Bookmark these exact international and US customary conversion
            factors across all 6 measurement categories:
          </p>
          <div className="overflow-x-auto">
            <table
              className="w-full text-sm border-collapse"
              data-unit-reference-table
            >
              <thead>
                <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                  <th className="py-2 pr-3">Category</th>
                  <th className="py-2 pr-3">Common Unit</th>
                  <th className="py-2 pr-3">Exact Equivalent</th>
                  <th className="py-2 pr-3">Related Factors</th>
                  <th className="py-2">Everyday Benchmark</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06] tabular-nums">
                {UNIT_REFERENCE_TABLE.map((row) => (
                  <tr key={`${row.category}-${row.fromLabel}`}>
                    <td className="py-2.5 pr-3 font-semibold text-[var(--text-primary)] whitespace-nowrap">
                      {row.category}
                    </td>
                    <td className="py-2.5 pr-3 font-mono text-xs text-[var(--text-primary)] whitespace-nowrap">
                      {row.fromLabel}
                    </td>
                    <td className="py-2.5 pr-3 font-mono text-xs font-bold text-[var(--neon-cyan)] whitespace-nowrap">
                      {row.toLabel}
                    </td>
                    <td className="py-2.5 pr-3 font-mono text-xs text-[var(--text-secondary)]">
                      {row.exactRelation}
                    </td>
                    <td className="py-2.5 text-[var(--text-secondary)]">
                      {row.everydayExample}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>
            Exact temperature &amp; unit conversion formulas
          </SectionTitle>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <strong>Fahrenheit to Celsius:</strong>{" "}
              <code>°C = (°F − 32) × 5/9</code>. Example: water freezes at{" "}
              <code>32°F = 0°C</code>, boils at <code>212°F = 100°C</code>, and
              both scales meet at <code>-40°F = -40°C</code>.
            </li>
            <li>
              <strong>Celsius to Kelvin:</strong> <code>K = °C + 273.15</code>.
              Absolute zero is <code>0 K = -273.15°C = -459.67°F</code>.
            </li>
            <li>
              <strong>Pounds to Kilograms:</strong>{" "}
              <code>kg = lb × 0.45359237</code> (and{" "}
              <code>lb = kg × 2.204623</code>).
            </li>
            <li>
              <strong>Miles to Kilometers &amp; Speed:</strong>{" "}
              <code>km = mi × 1.609344</code>, so{" "}
              <code>65 mph = 104.61 km/h</code> and{" "}
              <code>100 km/h = 62.14 mph</code>.
            </li>
          </ul>

          <SectionTitle>More free running, health &amp; math calculators</SectionTitle>
          <p>
            Convert running miles and kilometers into exact race splits on our{" "}
            <Link prefetch={false} href="/pace-calculator" className={linkClass}>
              Running Pace &amp; Race Split Calculator
            </Link>
            , switch seamlessly between US Imperial and Metric body stats on the{" "}
            <Link prefetch={false} href="/calorie-calculator" className={linkClass}>
              Calorie &amp; TDEE Calculator
            </Link>{" "}
            and{" "}
            <Link prefetch={false} href="/bmi-calculator" className={linkClass}>
              Adult BMI Calculator
            </Link>
            , calculate elapsed shift hours and decimal time on the{" "}
            <Link prefetch={false} href="/time-duration-calculator" className={linkClass}>
              Time Duration Calculator
            </Link>
            , time live workouts and splits with our{" "}
            <Link prefetch={false} href="/stopwatch" className={linkClass}>
              Online Stopwatch
            </Link>
            , run fast ratio and percent-change math in the{" "}
            <Link prefetch={false} href="/percentage-calculator" className={linkClass}>
              Percentage Calculator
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
      <UnitConverterApp />
    </GeneratorPageShell>
  );
}
