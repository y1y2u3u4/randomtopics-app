import type { Metadata } from "next";
import Link from "next/link";
import GeneratorPageShell, {
  SectionTitle,
  linkClass,
} from "@/components/generators/GeneratorPageShell";
import AgeCalculatorApp from "@/components/generators/AgeCalculatorApp";
import { AGE_MILESTONES_TABLE } from "@/lib/generators/ageCalculator";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/age-calculator";
const UPDATED = "2026-12-13";
const TITLE = "Age Calculator — Exact Years, Months, Days & Birthday";
const DESCRIPTION =
  "Free exact age calculator: find chronological years, months, days, total weeks, next birthday countdown, zodiac sign, and 10,000-day milestones.";

const SOCIAL = generatorSocial({
  card: "random-number-generator",
  title: TITLE,
  description: DESCRIPTION,
  alt: "Exact Age Calculator — Free chronological age calculator showing exact years, months, days, total months, weeks, days, hours, minutes, next birthday countdown, zodiac signs, and 10,000-day milestones",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "age calculator",
    "exact age calculator",
    "how old am i",
    "chronological age calculator",
    "date of birth calculator",
    "birthday countdown calculator",
    "10000 days old calculator",
    "age in days calculator",
    "age on a specific date",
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
    question: "How is exact chronological age in years, months, and days calculated?",
    answer:
      "The calculator counts complete calendar months from your Date of Birth to the Target Date, anchoring to each month's anniversary day (clamped to 28, 29, or 30 for shorter months like February or April), then adds the exact remaining calendar days. That eliminates off-by-one bugs caused by 30-day vs. 31-day months and daylight saving shifts.",
  },
  {
    question: "How does this age calculator handle leap years and February 29 birthdays?",
    answer:
      "All leap years (every 4th year, excluding century years not divisible by 400—so 2000 was a leap year, 1900 was not) are included in Total Days, Total Weeks, Total Hours, and Milestones. If you were born on February 29, your chronological age advances cleanly on February 28 in non-leap years and February 29 in leap years.",
  },
  {
    question: "Can I calculate how old I was on a past date or will be on a future date?",
    answer:
      "Yes. Change the 'Age at Date' picker from Today to any past or future calendar date—or click '+10 yrs' to jump a decade ahead. Every metric, including exact years/months/days, next birthday countdown, and milestone status, updates instantaneously.",
  },
  {
    question: "When am I 10,000 days old or 20,000 days old?",
    answer:
      "You turn 10,000 days old at roughly 27 years and 4.5 months, 1 Billion Seconds old at 11,574 days (around 31 years and 8 months), and 20,000 days old at roughly 54 years and 9 months. Enter your Date of Birth above to see the exact calendar date and weekday for all 8 life milestones.",
  },
  {
    question: "How does the Next Birthday Countdown work?",
    answer:
      "It calculates the exact months and days (plus total days) remaining from your chosen Target Date to your next birthday, tells you which age you are turning, and shows the exact day of the week your next birthday falls on.",
  },
  {
    question: "Does this age calculator store my date of birth?",
    answer:
      "Never. All date math executes purely inside your web browser with zero server calls, zero sign-up, and zero data saved online.",
  },
];

export default function AgeCalculatorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="Age Calculator"
      heading={["Exact Age", "Calculator"]}
      intro="Find your exact chronological age in years, months, and days—plus total weeks, days, hours, minutes, next birthday countdown, zodiac signs, and your 10,000-day milestone."
      description={DESCRIPTION}
      updated={UPDATED}
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          Enter any <strong>Date of Birth</strong> and optional{" "}
          <strong>Target Date</strong> (defaults to today, or any past/future
          date) to calculate exact chronological age in{" "}
          <strong>Years, Months, and Days</strong> with true leap-year and
          variable-month-length calendar accuracy. Instantly see{" "}
          <strong>Total Months, Total Weeks + Days, Total Days, Hours, and Minutes</strong>
          , a live <strong>Next Birthday Countdown</strong> (months, days, and
          weekday), your <strong>birth day of the week</strong>,{" "}
          <strong>Western &amp; Chinese Zodiac signs</strong>, and exact dates
          for your <strong>10,000-day, 1-billion-second, and 20,000-day milestones</strong>
          —with 1-click <strong>Copy Summary</strong>, 100% free and private.
        </>
      }
      related={[
        { href: "/time-duration-calculator", label: "Time Duration & Work Hours Calculator" },
        { href: "/gpa-calculator", label: "College & High School GPA Calculator" },
        { href: "/date-calculator", label: "Date & Business Days Calculator" },
        { href: "/calorie-calculator", label: "Calorie & TDEE Calculator" },
        { href: "/percentage-calculator", label: "Percentage Calculator (5-in-1)" },
        { href: "/tip-calculator", label: "Tip & Bill Split Calculator" },
        { href: "/case-converter", label: "Case Converter" },
        { href: "/countdown-timer", label: "Online Countdown Timer" },
        { href: "/stopwatch", label: "Online Stopwatch" },
        { href: "/seating-chart-generator", label: "Seating Chart Generator" },
        { href: "/random-date-generator", label: "Random Date Generator" },
        { href: "/random-number-generator", label: "Random Number Generator" },
        { href: "/", label: "Random Topic Generator" },
      ]}
      content={
        <>
          <SectionTitle>
            Life age milestones cheat sheet (1,000 to 30,000 days)
          </SectionTitle>
          <p>
            Beyond standard annual birthdays, round day-count anniversaries like{" "}
            <strong>10,000 days old</strong> and{" "}
            <strong>1 billion seconds old</strong> make unforgettable personal
            milestones. Here is roughly when each landmark arrives:
          </p>
          <div className="overflow-x-auto">
            <table
              className="w-full text-sm border-collapse"
              data-age-milestones-table
            >
              <thead>
                <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                  <th className="py-2 pr-3">Milestone</th>
                  <th className="py-2 pr-3">Exact Days</th>
                  <th className="py-2 pr-3">Approx. Age</th>
                  <th className="py-2">Why People Celebrate</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {AGE_MILESTONES_TABLE.map((row) => (
                  <tr key={row.milestone}>
                    <td className="py-2.5 pr-3 font-semibold text-[var(--text-primary)] whitespace-nowrap">
                      {row.milestone}
                    </td>
                    <td className="py-2.5 pr-3 font-mono text-xs text-[var(--neon-cyan)] whitespace-nowrap">
                      {row.daysCount}
                    </td>
                    <td className="py-2.5 pr-3 text-[var(--text-primary)] whitespace-nowrap">
                      {row.approxAge}
                    </td>
                    <td className="py-2.5 text-[var(--text-secondary)]">
                      {row.whyPeopleCelebrate}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>
            Why calendar-accurate age math beats dividing by 365.25
          </SectionTitle>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <strong>Exact leap-year accounting:</strong> A naive{" "}
              <code>days ÷ 365.25</code> shortcut drifts by 1 to 2 days across
              decades and fails around February 29. Our engine computes pure UTC
              calendar day counts and month anniversaries so every leap day
              (including century rule year 2000) is counted exactly once.
            </li>
            <li>
              <strong>Variable month lengths (28, 29, 30, 31 days):</strong>{" "}
              Moving from January 31 to March 1 yields cleanly{" "}
              <strong>1 month, 1 day</strong>—never negative days or broken
              borrows.
            </li>
            <li>
              <strong>Past &amp; future date comparisons:</strong> Use the{" "}
              <strong>Age at Date</strong> field to check exact eligibility
              ages for school enrollment, sports cutoffs, retirement milestones,
              or historical anniversaries.
            </li>
          </ul>

          <SectionTitle>Explore more free everyday calculators &amp; timers</SectionTitle>
          <p>
            Counting down to your next birthday, graduation, or holiday in real
            time? Launch our{" "}
            <Link
              prefetch={false}
              href="/countdown-timer"
              className={linkClass}
            >
              Online Countdown Timer
            </Link>{" "}
            in Event Date mode, run quick tax, discount, and percent-change math
            with the{" "}
            <Link
              prefetch={false}
              href="/percentage-calculator"
              className={linkClass}
            >
              Percentage Calculator
            </Link>
            , measure race or workout splits on the{" "}
            <Link prefetch={false} href="/stopwatch" className={linkClass}>
              Online Stopwatch
            </Link>
            , split a birthday dinner check pre-tax with our{" "}
            <Link prefetch={false} href="/tip-calculator" className={linkClass}>
              Tip Calculator
            </Link>
            , format titles or code names with the{" "}
            <Link prefetch={false} href="/case-converter" className={linkClass}>
              Case Converter
            </Link>
            , check adult Body Mass Index and healthy weight ranges on our{" "}
            <Link prefetch={false} href="/bmi-calculator" className={linkClass}>
              BMI Calculator
            </Link>
            , count exact days and Mon–Fri business days between dates on our{" "}
            <Link prefetch={false} href="/date-calculator" className={linkClass}>
              Date Calculator
            </Link>
            , calculate work shift hours and decimal timesheets on our{" "}
            <Link prefetch={false} href="/time-duration-calculator" className={linkClass}>
              Time Duration Calculator
            </Link>
            , compute college 4.0 and weighted high school grades on the{" "}
            <Link prefetch={false} href="/gpa-calculator" className={linkClass}>
              GPA Calculator
            </Link>
            , estimate daily TDEE calories and macros on the{" "}
            <Link prefetch={false} href="/calorie-calculator" className={linkClass}>
              Calorie Calculator
            </Link>
            , count characters and social/SEO limits with the{" "}
            <Link prefetch={false} href="/character-counter" className={linkClass}>
              Character Counter
            </Link>
            , plan retirement or college savings with our{" "}
            <Link prefetch={false} href="/compound-interest-calculator" className={linkClass}>
              Compound Interest Calculator
            </Link>
            , calculate monthly loan payments and early payoff savings on the{" "}
            <Link prefetch={false} href="/loan-calculator" className={linkClass}>
              Loan Calculator
            </Link>
            , organize birthday party or wedding tables with the{" "}
            <Link
              prefetch={false}
              href="/seating-chart-generator"
              className={linkClass}
            >
              Seating Chart Generator
            </Link>
            , pick a surprise historical or random calendar date with the{" "}
            <Link
              prefetch={false}
              href="/random-date-generator"
              className={linkClass}
            >
              Random Date Generator
            </Link>
            , or explore all free tools on{" "}
            <Link prefetch={false} href="/" className={linkClass}>
              Random Topics
            </Link>
            .
          </p>
        </>
      }
    >
      <AgeCalculatorApp />
    </GeneratorPageShell>
  );
}
