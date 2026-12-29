import type { Metadata } from "next";
import Link from "next/link";
import GeneratorPageShell, {
  SectionTitle,
  linkClass,
} from "@/components/generators/GeneratorPageShell";
import DateCalculatorApp from "@/components/generators/DateCalculatorApp";
import { WORKDAY_REFERENCE_TABLE } from "@/lib/generators/dateCalculator";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/date-calculator";
const UPDATED = "2026-12-13";
const TITLE = "Date Calculator — Days Between Dates & Business Days";
const DESCRIPTION =
  "Free date calculator: count exact days, business days (Mon–Fri), weeks & months between two dates, or add/subtract days, workdays, weeks & years.";

const SOCIAL = generatorSocial({
  card: "random-number-generator",
  title: TITLE,
  description: DESCRIPTION,
  alt: "Date Calculator — Free dual-mode date calculator for Days Between Two Dates (total days, Mon–Fri business days, weekend days, weeks, years/months/days with Include End Date toggle) and Add/Subtract Days, Business Days, Weeks, Months, or Years",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "date calculator",
    "days between dates",
    "days between two dates",
    "business days calculator",
    "working days calculator",
    "add days to date",
    "subtract days from date",
    "date duration calculator",
    "workdays between dates",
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
    question: "How does the Days Between Two Dates calculator count business days?",
    answer:
      "It converts both dates into exact UTC calendar days (eliminating daylight saving time shifts) and counts every Monday through Friday inside the range as a business day and every Saturday and Sunday as a weekend day. Total Days always equals Business Days plus Weekend Days.",
  },
  {
    question: "When should I turn on the Include End Date (+1 day) switch?",
    answer:
      "By default, date calculators measure elapsed days between dates (for example, Monday to Friday is 4 elapsed days). Turn on Include End Date when both the first and final calendar day count—such as hotel stays, PTO requests, sprint durations, or full-year ranges like January 1 through December 31 (365 days, or 366 in a leap year).",
  },
  {
    question: "How does adding or subtracting Business Days work over weekends and leap years?",
    answer:
      "In Add / Subtract mode, selecting Business Days skips every Saturday and Sunday while counting only Monday–Friday workdays. Leap days (February 29 in leap years such as 2024 and 2028) are automatically included in calendar and workday math.",
  },
  {
    question: "What happens when you add 1 month to January 31 or 1 year to February 29?",
    answer:
      "When the target month has fewer days than the starting day, the calculator cleanly clamps to the last valid calendar day of the target month—so January 31 + 1 month lands on February 28 (or February 29 in a leap year), and February 29, 2024 + 1 year lands on February 28, 2025.",
  },
  {
    question: "Does the business day count exclude public federal holidays?",
    answer:
      "No. Business Days count standard Monday–Friday workdays without subtracting regional or bank holidays, since holidays vary by country, state, and employer. Subtract any observed holidays that fall on a weekday inside your date span if needed.",
  },
  {
    question: "Is this date calculator free and private?",
    answer:
      "Yes. All calculations run 100% locally in your web browser with zero sign-up, zero AI calls, and zero personal dates sent to a server.",
  },
];

export default function DateCalculatorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="Date Calculator"
      heading={["Date & Business Days", "Calculator"]}
      intro="Count exact days, Mon–Fri business days, weekend days, weeks, and years/months/days between any two dates—or add and subtract days, business days, weeks, months, or years to find the exact target date and weekday."
      description={DESCRIPTION}
      updated={UPDATED}
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          Switch between <strong>Days Between Two Dates</strong> (with an{" "}
          <strong>Include End Date +1 day</strong> toggle and quick presets like{" "}
          <strong>Until New Year</strong> and <strong>90-Day Sprint</strong>)
          and <strong>Add / Subtract from Date</strong> (shift any base date by{" "}
          <strong>Days, Business Days, Weeks, Months, or Years</strong>). Get
          instant <strong>Total Days</strong>,{" "}
          <strong>Business Days (Mon–Fri)</strong>,{" "}
          <strong>Weekend Days</strong>, <strong>Weeks + Days</strong>,{" "}
          <strong>Years / Months / Days</strong>, exact target weekdays, and
          1-click <strong>Copy Summary</strong>—computed in pure UTC with true
          leap-year accuracy.
        </>
      }
      related={[
        { href: "/hours-from-now-calculator", label: "Hours From Now Calculator" },
        { href: "/time-duration-calculator", label: "Time Duration & Work Hours Calculator" },
        { href: "/gpa-calculator", label: "College & High School GPA Calculator" },
        { href: "/age-calculator", label: "Exact Age Calculator" },
        { href: "/countdown-timer", label: "Online Countdown Timer" },
        { href: "/calorie-calculator", label: "Calorie & TDEE Calculator" },
        { href: "/bmi-calculator", label: "BMI Calculator" },
        { href: "/percentage-calculator", label: "Percentage Calculator (5-in-1)" },
        { href: "/stopwatch", label: "Online Stopwatch" },
        { href: "/random-date-generator", label: "Random Date Generator" },
        { href: "/", label: "Random Topic Generator" },
      ]}
      content={
        <>
          <SectionTitle>
            Calendar days vs. business days (Mon–Fri) quick reference table
          </SectionTitle>
          <p>
            Use this workday conversion table to estimate deadlines, Net-30/60/90
            invoices, notice periods, and quarterly sprints before adjusting for
            local public holidays:
          </p>
          <div className="overflow-x-auto">
            <table
              className="w-full text-sm border-collapse"
              data-workday-reference-table
            >
              <thead>
                <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                  <th className="py-2 pr-3">Time Span</th>
                  <th className="py-2 pr-3">Calendar Days</th>
                  <th className="py-2 pr-3">Business Days (Mon–Fri)</th>
                  <th className="py-2 pr-3">Weekend Days</th>
                  <th className="py-2">Common Use Case</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {WORKDAY_REFERENCE_TABLE.map((row) => (
                  <tr key={row.spanLabel}>
                    <td className="py-2.5 pr-3 font-semibold text-[var(--text-primary)] whitespace-nowrap">
                      {row.spanLabel}
                    </td>
                    <td className="py-2.5 pr-3 font-mono text-xs text-[var(--neon-cyan)] whitespace-nowrap">
                      {row.calendarDays}
                    </td>
                    <td className="py-2.5 pr-3 font-mono text-xs text-emerald-300 whitespace-nowrap">
                      {row.businessDays}
                    </td>
                    <td className="py-2.5 pr-3 font-mono text-xs text-[var(--text-primary)] whitespace-nowrap">
                      {row.weekendDays}
                    </td>
                    <td className="py-2.5 text-[var(--text-secondary)]">
                      {row.commonUseCase}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>
            How calendar-accurate date &amp; leap-year math works
          </SectionTitle>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <strong>Zero daylight saving drift:</strong> Local{" "}
              <code>Date</code> subtraction breaks across spring-forward (23-hour)
              and fall-back (25-hour) DST days. Our engine uses exact UTC epoch
              days so every calendar day equals exactly 1 day.
            </li>
            <li>
              <strong>Full Gregorian leap-year rules:</strong> Years divisible by
              4 are leap years (February has 29 days), except century years unless
              divisible by 400 (so 2000, 2024, and 2028 include Feb 29, while
              1900 and 2100 do not).
            </li>
            <li>
              <strong>Inclusive vs. exclusive spans:</strong> Leaving{" "}
              <strong>Include End Date</strong> off measures elapsed intervals
              (e.g., <code>2024-02-28</code> to <code>2024-03-01</code> = 2 days).
              Turning it on counts both endpoints inclusively (3 days: Feb 28,
              Feb 29, and Mar 1).
            </li>
          </ul>

          <SectionTitle>More free everyday calculators &amp; time tools</SectionTitle>
          <p>
            Calculate exact chronological years, months, days, and 10,000-day
            milestones on our{" "}
            <Link prefetch={false} href="/age-calculator" className={linkClass}>
              Exact Age Calculator
            </Link>
            , watch a live ticking event countdown in seconds on the{" "}
            <Link prefetch={false} href="/countdown-timer" className={linkClass}>
              Online Countdown Timer
            </Link>
            , estimate daily TDEE calories and macros on our{" "}
            <Link prefetch={false} href="/calorie-calculator" className={linkClass}>
              Calorie Calculator
            </Link>
            , check adult Body Mass Index and healthy weight ranges with the{" "}
            <Link prefetch={false} href="/bmi-calculator" className={linkClass}>
              BMI Calculator
            </Link>
            , solve discounts, tax, and percent-change math in the{" "}
            <Link
              prefetch={false}
              href="/percentage-calculator"
              className={linkClass}
            >
              Percentage Calculator
            </Link>
            , time intervals to the millisecond on the{" "}
            <Link prefetch={false} href="/stopwatch" className={linkClass}>
              Online Stopwatch
            </Link>
            , compute overnight shift hours and payroll decimal hours on our{" "}
            <Link prefetch={false} href="/time-duration-calculator" className={linkClass}>
              Time Duration Calculator
            </Link>
            , track 4.0 college and weighted high school grades with the{" "}
            <Link prefetch={false} href="/gpa-calculator" className={linkClass}>
              GPA Calculator
            </Link>
            , or explore all free browser tools on{" "}
            <Link prefetch={false} href="/" className={linkClass}>
              Random Topics
            </Link>
            .
          </p>
        </>
      }
    >
      <DateCalculatorApp />
    </GeneratorPageShell>
  );
}
