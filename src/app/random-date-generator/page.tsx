/* eslint-disable @next/next/no-html-link-for-pages -- cross-tool links use native <a href> for full-document Mediavine navigation (PR #410) */
import type { Metadata } from "next";
import GeneratorPageShell, { SectionTitle, linkClass } from "@/components/generators/GeneratorPageShell";
import RandomDateGenerator from "@/components/generators/RandomDateGenerator";
import { withSocial } from "@/lib/metadata/social";
import { hreflangAlternates } from "@/i18n/config";

const PATH = "/random-date-generator";
// Old title (rollback, 2026-12-13 Wave-11, 56 chars): "Random Date Generator: Free Instant Picker (1–100 Dates)"
// Old desc  (rollback, 2026-12-13 Wave-11, 142 chars): "Free instant random date generator: pick 1–100 dates in any range, exclude weekends, choose ISO/US/EU format & export CSV. No signup required."
// Old title (rollback, 2026-12-17 Wave-14, 58 chars): "Random Date Generator: Any Range, History & Writing (Free)"
// Old desc  (rollback, 2026-12-17 Wave-14, 141 chars): "Free instant random date generator: pick 1–100 dates in any custom range for writing, history, or QA. Skip weekends, ISO/US/EU & CSV. No signup."
// Old title (rollback, 2026-12-18 Wave-23, 57 chars): "Random Date Generator: Pick 1–100 Dates, Any Range (Free)"
// Old desc  (rollback, 2026-12-18 Wave-23, 147 chars): "Free random date generator: pick 1–100 dates between any two dates (birthdays, QA, history). Skip weekends, no repeats, ISO/US/EU & CSV. No signup."
const TITLE = "Random Date Generator: 1–100 Dates, Any Range (No Login)";
const DESCRIPTION =
  "1-click random date generator: pick 1–100 dates in any range for QA, birthdays or history. Exclude weekends, no repeats, ISO/US/EU & CSV. No login.";

export const metadata: Metadata = withSocial({
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "random date generator",
    "random date picker",
    "generate random dates",
    "random date between two dates",
    "random historical date generator",
    "random date generator for writing",
    "random birthday generator",
    "random weekday generator",
    "random date in range",
    "random dates csv",
  ],
  alternates: { canonical: PATH, languages: hreflangAlternates(PATH) },
});

const FAQ = [
  {
    question: "Are the start and end dates included?",
    answer: "Yes. Both the From and To dates can be picked. A range from 2026-01-01 to 2026-01-01 always returns January 1, and a full year range has 365 (or 366) possible days.",
  },
  {
    question: "How does Exclude weekends work?",
    answer: "Saturdays and Sundays are removed before the pick, so every remaining weekday has the same chance. Public holidays are not removed because they differ by country; delete them from the list if you need to.",
  },
  {
    question: "Can I generate many random dates at once?",
    answer: "Up to 100 per click. Keep No repeats ticked for unique dates (the count is capped at the days available), or untick it to allow the same date twice. Tick Sort by date for a calendar-ordered list.",
  },
  {
    question: "Which date formats are supported?",
    answer: "ISO (2026-10-19), US (10/19/2026), EU (19/10/2026) and a long form with the weekday. The CSV download always contains all three numeric formats plus the weekday, so spreadsheets in any region can read it.",
  },
  {
    question: "Is the pick truly random and fair?",
    answer: "Each eligible day has an equal chance. Dates are counted as whole calendar days, so time zones and daylight-saving changes cannot shift the result or drop the last day of the range.",
  },
  {
    question: "What can I use random dates for?",
    answer: "Test data, sampling days for an audit or survey, picking a surprise date night, scheduling a random spot check, choosing a historical date for a quiz, or seeding a spreadsheet.",
  },
  {
    question: "Can I generate random historical dates for trivia, classrooms, or fiction writing?",
    answer: "Yes. Set From and To to any past century or era (such as 1800–1999 or 1940–2005) and choose Long format to get full weekdays for history quizzes, timeline prompts, worldbuilding, or fictional character birthdays—up to 100 unique dates in one click with no signup.",
  },
  {
    question: "How do I pick a random date in a custom year range without repeating days?",
    answer: "Enter your custom start and end dates, choose how many dates you need (1–100), keep No repeats checked, and click Generate. You can optionally exclude weekends, sort results chronologically, copy the list, or export a CSV in ISO, US, and EU formats.",
  },
  {
    question: "Can I generate a random birthday or random date between two dates in 1 click?",
    answer: "Yes. Set From and To to any birth-year window (such as 1990–2005) or tap a quick range preset like This year (2026), Next 30 days, Q1 2027, or 1990–2026 to draw 1–100 fair calendar dates immediately with no signup. Looking for romantic date-night activities instead of calendar dates? Try our Date Ideas Generator linked below.",
  },
  {
    question: "How does this free random date generator pick dates between two years without bias?",
    answer: "Every eligible calendar day between your From and To dates—including leap days—is indexed as a whole day and sampled uniformly in your browser. Turn on Exclude weekends for business days only, No repeats for unique draws, and export ISO, US, or EU CSV in 1 click with no login.",
  },
];

const COMPARE = [
  { feature: "Start and end dates included", us: "Yes, stated", them: "Often unclear" },
  { feature: "Exclude weekends", us: "Yes, fair weighting", them: "Rare" },
  { feature: "Formats", us: "ISO, US, EU, long", them: "One format" },
  { feature: "Batch size", us: "Up to 100, unique or not", them: "1–10" },
  { feature: "CSV download", us: "Yes, 3 formats + weekday", them: "Copy only" },
  { feature: "Time-zone safe", us: "Whole-day maths", them: "Can skip a day" },
];

export default function RandomDateGeneratorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="Random Date Generator"
      heading={["Random Date Generator:", "1-Click Picker for Any Range (1–100 Dates)"]}
      intro="Pick 1–100 fair random calendar dates between any two dates in 1 click—built for QA test data, random birthdays, history trivia & writing. Skip weekends, block repeats, pick ISO/US/EU format & download CSV free with no login."
      description={DESCRIPTION}
      updated="2026-12-19"
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          This free <strong>random date generator</strong> picks 1–100 random calendar dates between any two dates—from
          QA test windows and random birthdays to historical eras (1700–1999) and fiction timelines. Both start and end
          dates are included, you can skip weekends or prevent repeats, format results in ISO, US, EU, or long weekday
          form, and export CSV with no signup.
        </>
      }
      related={[
        { href: "/random-country-generator", label: "Random country generator" },
        { href: "/decision-maker", label: "Decision maker" },
        { href: "/wheel-of-names", label: "Wheel of names" },
        { href: "/question-of-the-day", label: "Question of the Day" },
        { href: "/scattergories-list-generator", label: "Scattergories list generator" },
        { href: "/date-calculator", label: "Date calculator" },
        { href: "/date-ideas-generator", label: "Date ideas generator" },
        { href: "/random-number-generator", label: "Random number generator" },
        { href: "/number-randomizer", label: "Number randomizer" },
        { href: "/random-zip-code-generator", label: "Random ZIP code generator" },
        { href: "/random-team-generator", label: "Random team generator" },
        { href: "/fake-name-generator", label: "Fake name generator" },
      ]}
      content={
        <>
          <SectionTitle>How to use it</SectionTitle>
          <ol className="list-decimal pl-5 space-y-1">
            <li><strong>Set From and To.</strong> Both days are included in the draw.</li>
            <li><strong>Choose how many</strong> dates (1–100) and a format: ISO, US, EU or long.</li>
            <li><strong>Tick options:</strong> Exclude weekends for business days, No repeats for unique dates, Sort by date for a tidy list.</li>
            <li><strong>Press Generate,</strong> then Copy dates or Download CSV.</li>
          </ol>

          <SectionTitle>Examples</SectionTitle>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="text-left border-b border-white/15"><th className="py-2 pr-3">Goal</th><th className="py-2 pr-3">Settings</th><th className="py-2">Sample result</th></tr>
              </thead>
              <tbody>
                <tr className="border-b border-white/10 align-top"><td className="py-2 pr-3">Random audit days this quarter</td><td className="py-2 pr-3">Oct 1 – Dec 31, 5 dates, weekdays only, sorted</td><td className="py-2">2026-10-07, 2026-10-22, 2026-11-12, 2026-11-30, 2026-12-15</td></tr>
                <tr className="border-b border-white/10 align-top"><td className="py-2 pr-3">Surprise date night</td><td className="py-2 pr-3">Next 30 days, 1 date</td><td className="py-2">Saturday, November 7, 2026</td></tr>
                <tr className="border-b border-white/10 align-top"><td className="py-2 pr-3">Test data for a form</td><td className="py-2 pr-3">1990 – 2005, 100 dates, US format, CSV</td><td className="py-2">04/18/1997, 11/02/2001, …</td></tr>
                <tr className="border-b border-white/10 align-top"><td className="py-2 pr-3">History quiz</td><td className="py-2 pr-3">1900 – 1999, 10 dates, long format</td><td className="py-2">Tuesday, July 20, 1954, …</td></tr>
                <tr className="border-b border-white/10 align-top"><td className="py-2 pr-3">Fiction / character birthday</td><td className="py-2 pr-3">1985 – 2005, 5 dates, no repeats, long format</td><td className="py-2">Thursday, March 14, 1996, …</td></tr>
              </tbody>
            </table>
          </div>

          <SectionTitle>Date formats explained</SectionTitle>
          <ul className="list-disc pl-5 space-y-1">
            <li><strong>ISO 8601 (YYYY-MM-DD):</strong> sorts correctly as text; best for code, databases and file names.</li>
            <li><strong>US (MM/DD/YYYY):</strong> month first, used in the United States.</li>
            <li><strong>EU (DD/MM/YYYY):</strong> day first, used in the UK, Europe, India and most of the world.</li>
          </ul>
          <p className="mt-3">
            Need other random test values? Pair dates with a{" "}
            <a href="/random-zip-code-generator" className={linkClass}>random ZIP code</a>,{" "}
            <a href="/random-number-generator" className={linkClass}>random number generator</a>, or{" "}
            <a href="/date-calculator" className={linkClass}>date calculator</a>. Planning a romantic evening instead of picking calendar dates? Try our{" "}
            <a href="/date-ideas-generator" className={linkClass}>date ideas generator</a>.
          </p>

          <SectionTitle>How it compares</SectionTitle>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="text-left border-b border-white/15"><th className="py-2 pr-3">Feature</th><th className="py-2 pr-3">This generator</th><th className="py-2">Typical date pickers</th></tr>
              </thead>
              <tbody>
                {COMPARE.map((r) => (
                  <tr key={r.feature} className="border-b border-white/10 align-top">
                    <td className="py-2 pr-3">{r.feature}</td><td className="py-2 pr-3 text-[var(--text-primary)]">{r.us}</td><td className="py-2">{r.them}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      }
    >
      <RandomDateGenerator />
    </GeneratorPageShell>
  );
}
