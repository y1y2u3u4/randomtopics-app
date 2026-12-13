import type { Metadata } from "next";
import Link from "next/link";
import GeneratorPageShell, {
  SectionTitle,
  linkClass,
} from "@/components/generators/GeneratorPageShell";
import PaceCalculatorApp from "@/components/generators/PaceCalculatorApp";
import { PACE_REFERENCE_CHART } from "@/lib/generators/paceCalculator";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/pace-calculator";
const UPDATED = "2026-12-14";
const TITLE = "Running Pace & Race Split Calculator (5K–Marathon)";
const DESCRIPTION =
  "Free running pace & race split calculator: solve pace (min/mi & min/km), finish time, or distance with 5K, 10K, Half & Marathon split tables.";

const SOCIAL = generatorSocial({
  card: "random-number-generator",
  title: TITLE,
  description: DESCRIPTION,
  alt: "Running Pace & Race Split Calculator — 3-way solver for Pace, Finish Time, and Distance with 5K, 10K, Half Marathon, Marathon, and 1 Mile presets, simultaneous min/mi and min/km readouts, mph/km/h speed, and automatic mile-by-mile or kilometer race split tables",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "running pace calculator",
    "pace calculator",
    "race split calculator",
    "marathon pace calculator",
    "half marathon pace calculator",
    "5k pace calculator",
    "10k pace calculator",
    "min per mile to min per km",
    "marathon split chart",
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
    question: "How do I calculate running pace from distance and finish time?",
    answer:
      "Divide your total finish time in seconds by your race distance. For example, a 3:30:00 Marathon (12,600 seconds) divided by 26.2188 miles equals 480.6 seconds per mile—an 8:01/mi pace (4:59/km, or 7.49 mph). Select Calculate Pace, tap Marathon, and enter 3:30:00 to generate every mile and kilometer split automatically.",
  },
  {
    question: "How do I convert min/mi pace to min/km pace?",
    answer:
      "Divide your per-mile pace in seconds by 1.609344 to get your per-kilometer pace. For example, an 8:00/mi pace (480 seconds) ÷ 1.609344 = 298.3 seconds = 4:58/km. This calculator always displays both min/mi and min/km side-by-side along with mph and km/h.",
  },
  {
    question: "What are the exact official distances for 5K, 10K, Half Marathon, and Marathon?",
    answer:
      "A 5K is 5.00 km (3.11 mi), a 10K is 10.00 km (6.21 mi), a Half Marathon is 21.0975 km (13.11 mi), and a full Marathon is 42.195 km (26.22 mi). Selecting any race chip uses the exact official IAAF/USATF distance so your finish-line split is accurate to the second.",
  },
  {
    question: "Can I solve for Finish Time or Distance instead of Pace?",
    answer:
      "Yes. Switch between the three top tabs at any time: Calculate Pace (known Distance + Time), Calculate Finish Time (known Distance + Pace), and Calculate Distance (known Time + Pace). Your current values carry over cleanly between tabs.",
  },
  {
    question: "How do I use the Race Splits Table on race day?",
    answer:
      "Toggle between Per Mile and Per KM splits to view your exact cumulative passing time at every marker—including Halfway and Finish—then click Copy Race Plan to save your splits to your notes app or print a race pace band.",
  },
  {
    question: "Is this running pace calculator free and private?",
    answer:
      "Yes. Every pace, finish-time, distance, and split table calculation runs 100% locally in your browser with zero sign-up, zero AI calls, and zero training data sent to any server.",
  },
];

export default function PaceCalculatorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="Running Pace Calculator"
      heading={["Running Pace & Race Split", "Calculator"]}
      intro="Solve running pace (min/mi & min/km), projected finish time, or total distance in real time—complete with 5K, 10K, Half Marathon & Marathon presets and automatic per-mile or per-km split tables."
      description={DESCRIPTION}
      updated={UPDATED}
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          Choose any of 3 solve modes—<strong>Calculate Pace</strong> (distance
          + time), <strong>Calculate Finish Time</strong> (distance + pace), or{" "}
          <strong>Calculate Distance</strong> (time + pace)—and pick from 6
          quick distance chips (<strong>5K 3.11 mi</strong>,{" "}
          <strong>10K 6.21 mi</strong>,{" "}
          <strong>Half Marathon 13.11 mi</strong>,{" "}
          <strong>Marathon 26.22 mi</strong>, <strong>1 Mile</strong>, or{" "}
          <strong>Custom</strong>). Instantly see <strong>min/mi</strong>,{" "}
          <strong>min/km</strong>, speed in <strong>mph &amp; km/h</strong>, an
          automatic <strong>Per-Mile / Per-KM Race Splits Table</strong>,
          projected finish times across common races, and 1-click{" "}
          <strong>Copy Race Plan</strong>.
        </>
      }
      related={[
        { href: "/unit-converter", label: "All-in-One Unit Converter" },
        { href: "/stopwatch", label: "Online Stopwatch (Splits & CSV)" },
        { href: "/calorie-calculator", label: "Calorie & TDEE Calculator" },
        { href: "/bmi-calculator", label: "Adult BMI Calculator" },
        { href: "/time-duration-calculator", label: "Time Duration & Work Hours Calculator" },
        { href: "/percentage-calculator", label: "Percentage Calculator (5-in-1)" },
        { href: "/countdown-timer", label: "Online Countdown Timer" },
        { href: "/", label: "Random Topic Generator" },
      ]}
      content={
        <>
          <SectionTitle>
            Running pace chart — min/mi, min/km &amp; 5K to Marathon finish times
          </SectionTitle>
          <p>
            Compare even-pace finish times across the four most popular road
            race distances from 6:00/mi through 12:00/mi:
          </p>
          <div className="overflow-x-auto">
            <table
              className="w-full text-sm border-collapse tabular-nums"
              data-pace-chart-table
            >
              <thead>
                <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                  <th className="py-2 pr-3">Pace (/mi)</th>
                  <th className="py-2 pr-3">Pace (/km)</th>
                  <th className="py-2 pr-3">Speed</th>
                  <th className="py-2 pr-3">5K</th>
                  <th className="py-2 pr-3">10K</th>
                  <th className="py-2 pr-3">Half</th>
                  <th className="py-2">Marathon</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {PACE_REFERENCE_CHART.map((row) => (
                  <tr key={row.pacePerMi}>
                    <td className="py-2 pr-3 font-mono text-xs font-bold text-[var(--neon-cyan)] whitespace-nowrap">
                      {row.pacePerMi}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-emerald-300 whitespace-nowrap">
                      {row.pacePerKm}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-[var(--text-secondary)] whitespace-nowrap">
                      {row.speedMph}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-[var(--text-primary)] whitespace-nowrap">
                      {row.time5k}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-[var(--text-primary)] whitespace-nowrap">
                      {row.time10k}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-[var(--text-primary)] whitespace-nowrap">
                      {row.timeHalf}
                    </td>
                    <td className="py-2 font-mono text-xs font-semibold text-[var(--text-primary)] whitespace-nowrap">
                      {row.timeMarathon}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>
            Exact pace, finish-time &amp; split formulas
          </SectionTitle>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <strong>Running Pace:</strong>{" "}
              <code>Pace = Total Time ÷ Distance</code>. Since{" "}
              <code>1 mile = 1.609344 km</code>,{" "}
              <code>Pace (min/km) = Pace (min/mi) ÷ 1.609344</code>.
            </li>
            <li>
              <strong>Finish Time:</strong>{" "}
              <code>Finish Time = Distance × Pace</code>. For a Half Marathon (
              <code>13.1094 mi</code>) at <code>8:00/mi</code>,{" "}
              <code>13.1094 × 480s = 6,292.5s = 1:44:53</code>.
            </li>
            <li>
              <strong>Running Speed:</strong>{" "}
              <code>Speed (mph) = 3,600 ÷ Pace (sec/mi)</code> and{" "}
              <code>Speed (km/h) = 3,600 ÷ Pace (sec/km)</code>. For example,{" "}
              <code>8:00/mi = 7.50 mph = 12.07 km/h</code>.
            </li>
          </ul>

          <SectionTitle>More free running, fitness &amp; timing calculators</SectionTitle>
          <p>
            Convert race miles, kilometers, speeds, and hydration volumes on our{" "}
            <Link prefetch={false} href="/unit-converter" className={linkClass}>
              All-in-One Unit Converter
            </Link>
            , record live track intervals and export CSV splits with the{" "}
            <Link prefetch={false} href="/stopwatch" className={linkClass}>
              Online Stopwatch
            </Link>
            , fuel your marathon training block with daily macros on the{" "}
            <Link prefetch={false} href="/calorie-calculator" className={linkClass}>
              Calorie &amp; TDEE Calculator
            </Link>
            , check healthy height-to-weight ranges on our{" "}
            <Link prefetch={false} href="/bmi-calculator" className={linkClass}>
              Adult BMI Calculator
            </Link>
            , calculate total training session duration on the{" "}
            <Link prefetch={false} href="/time-duration-calculator" className={linkClass}>
              Time Duration Calculator
            </Link>
            , measure PR improvement percentages in our{" "}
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
      <PaceCalculatorApp />
    </GeneratorPageShell>
  );
}
