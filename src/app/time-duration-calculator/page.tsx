import type { Metadata } from "next";
import Link from "next/link";
import GeneratorPageShell, {
  SectionTitle,
  linkClass,
} from "@/components/generators/GeneratorPageShell";
import TimeDurationCalculatorApp from "@/components/generators/TimeDurationCalculatorApp";
import { DECIMAL_HOURS_REFERENCE_TABLE } from "@/lib/generators/timeDurationCalculator";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/time-duration-calculator";
const UPDATED = "2026-12-14";
const TITLE = "Time Duration Calculator — Work Hours & Add Time";
const DESCRIPTION =
  "Free time duration & work hours calculator: get exact HH:MM:SS, decimal hours, break deductions & overnight shifts, or add/subtract time.";

const SOCIAL = generatorSocial({
  card: "random-number-generator",
  title: TITLE,
  description: DESCRIPTION,
  alt: "Time Duration & Work Hours Calculator — Calculate elapsed time between two times with 12h/24h toggle, automatic overnight midnight crossover, unpaid break deduction, payroll decimal hours, or add and subtract hours, minutes, and seconds",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "time duration calculator",
    "work hours calculator",
    "hours calculator",
    "time between two times",
    "decimal hours calculator",
    "timesheet calculator",
    "overnight shift hours calculator",
    "add and subtract time calculator",
    "break deduction work hours",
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
    question: "How do you convert hours and minutes to decimal hours for payroll?",
    answer:
      "Divide the extra minutes by 60 and add them to the whole hours. For example, 8 hours and 30 minutes is 8 + (30 ÷ 60) = 8.50 decimal hours, and 7 hours and 45 minutes is 7 + (45 ÷ 60) = 7.75 decimal hours. Payroll software and timesheets multiply decimal hours directly by your hourly wage.",
  },
  {
    question: "How does the calculator handle overnight shifts that cross midnight?",
    answer:
      "Whenever the End Time is earlier on the clock than the Start Time—such as an 11:00 PM to 7:30 AM nurse shift—the calculator automatically recognizes the midnight crossover (+1 day) and computes the exact overnight span (8 hours 30 minutes, or 8.50 decimal hours). You can also manually check Ends Next Day for 24-hour+ shifts.",
  },
  {
    question: "How do unpaid lunch and rest break deductions work?",
    answer:
      "Enter your unpaid break length in minutes (or tap a quick chip like -30m or -60m). The calculator subtracts the break from your raw shift length and displays both your raw shift and your net paid work hours in HH:MM:SS, decimal hours, total minutes, and total seconds.",
  },
  {
    question: "Can I switch between 12-hour AM/PM and 24-hour military time?",
    answer:
      "Yes. Toggle between 12-Hour (AM/PM) and 24-Hour Military at the top of the calculator at any time—your current Start, End, and Base times convert losslessly without resetting your calculation.",
  },
  {
    question: "How does Add or Subtract Time show when a time crosses into another day?",
    answer:
      "In Add / Subtract Time mode, enter a Base Time and any number of Hours, Minutes, and Seconds. The calculator wraps cleanly around midnight and labels whether the resulting clock time lands on the Same day, +1 day (or +N days), or -1 day (or -N days), in both 12-hour and 24-hour formats.",
  },
  {
    question: "Is this time duration calculator free and private?",
    answer:
      "Yes. Every duration, break deduction, decimal hour conversion, and time shift runs 100% locally in your browser with zero sign-up, zero AI calls, and zero schedule data sent to any server.",
  },
];

export default function TimeDurationCalculatorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="Time Duration Calculator"
      heading={["Time Duration & Work Hours", "Calculator"]}
      intro="Calculate exact elapsed time between any two clock times with automatic overnight shift detection, unpaid break deductions, and payroll-ready decimal hours—or add and subtract hours, minutes, and seconds from any base time."
      description={DESCRIPTION}
      updated={UPDATED}
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          Switch between <strong>Duration Between Two Times</strong> (12h AM/PM
          or 24h military time, automatic{" "}
          <strong>Overnight +1 day midnight crossover</strong>, optional{" "}
          <strong>Break Deduction</strong> in minutes, and 4 quick presets
          including <strong>9-to-5 Work Shift</strong> and{" "}
          <strong>Overnight Nurse Shift 11 PM–7:30 AM</strong>) and{" "}
          <strong>Add / Subtract Time</strong> (shift any base time by hours,
          minutes, and seconds with exact <strong>+1 day / -1 day</strong>{" "}
          rollover). Get instant <strong>HH:MM:SS</strong>, payroll{" "}
          <strong>Decimal Hours</strong> (e.g., <code>8.50 hrs</code>),{" "}
          <strong>Total Minutes</strong>, <strong>Total Seconds</strong>, and
          1-click <strong>Copy Summary</strong>.
        </>
      }
      related={[
        { href: "/date-calculator", label: "Date & Business Days Calculator" },
        { href: "/salary-calculator", label: "US Salary & Hourly Paycheck Calculator" },
        { href: "/countdown-timer", label: "Online Countdown Timer" },
        { href: "/age-calculator", label: "Exact Age Calculator" },
        { href: "/percentage-calculator", label: "Percentage Calculator (5-in-1)" },
        { href: "/gpa-calculator", label: "College & High School GPA Calculator" },
        { href: "/stopwatch", label: "Online Stopwatch" },
        { href: "/pace-calculator", label: "Running Pace & Race Split Calculator" },
        { href: "/unit-converter", label: "All-in-One Unit Converter" },
        { href: "/", label: "Random Topic Generator" },
      ]}
      content={
        <>
          <SectionTitle>
            Minutes to decimal hours conversion table (payroll &amp; timesheets)
          </SectionTitle>
          <p>
            Need to enter a timesheet or multiply hours worked by an hourly wage
            rate? Use this standard minutes-to-decimal-hours conversion chart
            (formula: <code>Decimal Hours = Hours + Minutes ÷ 60</code>):
          </p>
          <div className="overflow-x-auto">
            <table
              className="w-full text-sm border-collapse"
              data-decimal-hours-table
            >
              <thead>
                <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                  <th className="py-2 pr-3">Minutes</th>
                  <th className="py-2 pr-3">Fraction of Hour</th>
                  <th className="py-2 pr-3">Decimal Hours</th>
                  <th className="py-2">Common Timesheet Example</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06] tabular-nums">
                {DECIMAL_HOURS_REFERENCE_TABLE.map((row) => (
                  <tr key={row.minutes}>
                    <td className="py-2 pr-3 font-semibold text-[var(--text-primary)] whitespace-nowrap">
                      {row.minutes} min
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-[var(--text-secondary)] whitespace-nowrap">
                      {row.fraction}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs font-bold text-emerald-300 whitespace-nowrap">
                      {row.decimalHours}
                    </td>
                    <td className="py-2 text-[var(--text-secondary)]">
                      {row.payrollExample}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>
            Work hours, overnight shift &amp; break deduction formulas
          </SectionTitle>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <strong>Standard same-day shift:</strong>{" "}
              <code>Net Duration = (End Time − Start Time) − Break Minutes</code>.
              For a 9:00 AM–5:00 PM shift with a 30-minute unpaid lunch,{" "}
              <code>8h 00m − 30m = 7h 30m = 7.50 decimal hours</code>.
            </li>
            <li>
              <strong>Overnight midnight-crossing shift:</strong> When{" "}
              <code>End Time &lt; Start Time</code>, add 24 hours:{" "}
              <code>Raw Duration = (24:00 − Start Time) + End Time</code>. For
              11:00 PM to 7:30 AM, <code>1h + 7h 30m = 8h 30m = 8.50 hrs</code>.
            </li>
            <li>
              <strong>Converting to paycheck earnings:</strong> Multiply your{" "}
              <strong>Decimal Hours</strong> (not clock minutes) by your hourly
              rate—for example, <code>8.50 hrs × $28/hr = $238.00</code>, not{" "}
              <code>8.30 × $28</code>.
            </li>
          </ul>

          <SectionTitle>More free time, calendar &amp; paycheck calculators</SectionTitle>
          <p>
            Count calendar days and Mon–Fri business days across multiple dates
            on our{" "}
            <Link prefetch={false} href="/date-calculator" className={linkClass}>
              Date Calculator
            </Link>
            , convert decimal work hours into weekly, bi-weekly, and annual pay
            on the{" "}
            <Link prefetch={false} href="/salary-calculator" className={linkClass}>
              Salary Calculator
            </Link>
            , run a live ticking timer with audio alerts on our{" "}
            <Link prefetch={false} href="/countdown-timer" className={linkClass}>
              Online Countdown Timer
            </Link>
            , calculate chronological years, months, and days on the{" "}
            <Link prefetch={false} href="/age-calculator" className={linkClass}>
              Exact Age Calculator
            </Link>
            , solve percent changes and ratios in the{" "}
            <Link prefetch={false} href="/percentage-calculator" className={linkClass}>
              Percentage Calculator
            </Link>
            , plan semester grades on our{" "}
            <Link prefetch={false} href="/gpa-calculator" className={linkClass}>
              GPA Calculator
            </Link>
            , compute 5K–Marathon race splits on the{" "}
            <Link prefetch={false} href="/pace-calculator" className={linkClass}>
              Running Pace Calculator
            </Link>
            , convert length, weight, temperature, and speed with our{" "}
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
      <TimeDurationCalculatorApp />
    </GeneratorPageShell>
  );
}
