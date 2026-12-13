import type { Metadata } from "next";
import Link from "next/link";
import GeneratorPageShell, {
  SectionTitle,
  linkClass,
} from "@/components/generators/GeneratorPageShell";
import GpaCalculatorApp from "@/components/generators/GpaCalculatorApp";
import { GPA_GRADE_SCALE } from "@/lib/generators/gpaCalculator";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/gpa-calculator";
const UPDATED = "2026-12-14";
const TITLE = "GPA Calculator — College & High School 4.0 Scale";
const DESCRIPTION =
  "Free college & high school GPA calculator: compute 4.0 semester GPA, weighted Honors/AP grades, cumulative GPA delta & academic honors.";

const SOCIAL = generatorSocial({
  card: "random-number-generator",
  title: TITLE,
  description: DESCRIPTION,
  alt: "College & High School GPA Calculator — Calculate US 4.0 unweighted semester GPA, weighted High School Honors (+0.5) and AP/IB (+1.0) GPA, cumulative GPA change (+0.08), total credits, quality points, and Dean's List or Latin honors benchmarks",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "gpa calculator",
    "college gpa calculator",
    "high school gpa calculator",
    "weighted gpa calculator",
    "cumulative gpa calculator",
    "4.0 gpa calculator",
    "semester gpa calculator",
    "ap honors gpa calculator",
    "dean's list gpa calculator",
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
    question: "How is college GPA calculated on a 4.0 scale?",
    answer:
      "Multiply each course's credit hours by its letter-grade point value (A = 4.0, A- = 3.7, B+ = 3.3, B = 3.0, and so on) to find its Quality Points. Then divide the sum of all Quality Points by your Total Credits. For example, 54.90 Quality Points divided by 15 credits equals a 3.66 GPA.",
  },
  {
    question: "How does Weighted High School GPA work for Honors and AP/IB classes?",
    answer:
      "Switch on Weighted High School mode to assign course rigor levels: Regular classes use the standard 4.0 scale (+0.0), Honors classes add +0.5 points (A = 4.5), and AP/IB/Dual Enrollment classes add +1.0 point (A = 5.0). Under standard US high school policy, a failing F (0.0) does not earn any weight bonus.",
  },
  {
    question: "How do I calculate my new Cumulative GPA after this semester?",
    answer:
      "Enter your Previous Cumulative GPA and Previous Credits Completed in the Cumulative GPA box. The calculator computes Previous Quality Points (Previous GPA × Previous Credits), adds this semester's Quality Points, and divides by your combined total credits—showing both your new Cumulative GPA and exact change (such as +0.05 or +0.08).",
  },
  {
    question: "Does an A+ count as 4.0 or 4.3?",
    answer:
      "Most US colleges and high schools cap unweighted GPA at 4.0, counting both A+ and A as 4.0 grade points. This calculator follows the standard US 4.0 scale (A+ = 4.0, A = 4.0, A- = 3.7).",
  },
  {
    question: "What GPA is typically required for Dean's List or Latin honors?",
    answer:
      "Thresholds vary by university, but common US 4.0 benchmarks are 3.50+ for Dean's List or Cum Laude, 3.70+ for Magna Cum Laude, and 3.90+ for Summa Cum Laude. Always verify your school's official registrar handbook for exact cutoffs and minimum credit requirements.",
  },
  {
    question: "Is this GPA calculator free and private?",
    answer:
      "Yes. All course grades, weighted AP/Honors adjustments, and cumulative GPA projections calculate 100% locally in your browser with zero sign-up, zero AI calls, and zero transcript data sent to a server.",
  },
];

export default function GpaCalculatorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="GPA Calculator"
      heading={["College & High School", "GPA Calculator"]}
      intro="Calculate your exact US 4.0 semester GPA, optional weighted High School Honors (+0.5) & AP/IB (+1.0) GPA, and new Cumulative GPA with exact point change in real time."
      description={DESCRIPTION}
      updated={UPDATED}
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          Add or remove unlimited courses with custom{" "}
          <strong>Course Names</strong>, <strong>Credits</strong> (default 3),
          and standard US <strong>Letter Grades (A+ 4.0 through F 0.0)</strong>,
          or switch on <strong>Weighted High School</strong> mode for{" "}
          <strong>Regular (+0.0)</strong>, <strong>Honors (+0.5)</strong>, and{" "}
          <strong>AP/IB (+1.0)</strong> classes. Enter optional{" "}
          <strong>Previous Cumulative GPA &amp; Completed Credits</strong> to
          project your updated total GPA and exact delta (e.g.,{" "}
          <code>+0.05</code>), load 3 finals-week presets (
          <strong>College 15-Credit Semester</strong>,{" "}
          <strong>Pre-Med STEM Load</strong>,{" "}
          <strong>High School AP Weighted</strong>), and use 1-click{" "}
          <strong>Copy Summary</strong>.
        </>
      }
      related={[
        { href: "/fraction-calculator", label: "Fraction & Mixed Number Calculator" },
        { href: "/retirement-calculator", label: "US 401(k) & Retirement Calculator" },
        { href: "/percentage-calculator", label: "Percentage Calculator (5-in-1)" },
        { href: "/time-duration-calculator", label: "Time Duration & Work Hours Calculator" },
        { href: "/date-calculator", label: "Date & Business Days Calculator" },
        { href: "/age-calculator", label: "Exact Age Calculator" },
        { href: "/salary-calculator", label: "US Salary & Hourly Paycheck Calculator" },
        { href: "/countdown-timer", label: "Online Countdown Timer" },
        { href: "/character-counter", label: "Word & Character Counter" },
        { href: "/", label: "Random Topic Generator" },
      ]}
      content={
        <>
          <SectionTitle>
            US 4.0 GPA scale &amp; weighted Honors / AP conversion table
          </SectionTitle>
          <p>
            Most US colleges report GPA on an unweighted 4.0 scale, while many
            high schools report both unweighted 4.0 and weighted 5.0 GPAs to
            reflect Honors (+0.5) and AP/IB (+1.0) rigor:
          </p>
          <div className="overflow-x-auto">
            <table
              className="w-full text-sm border-collapse"
              data-gpa-scale-table
            >
              <thead>
                <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                  <th className="py-2 pr-3">Letter Grade</th>
                  <th className="py-2 pr-3">Typical %</th>
                  <th className="py-2 pr-3">Unweighted (4.0)</th>
                  <th className="py-2 pr-3">Honors (+0.5)</th>
                  <th className="py-2 pr-3">AP / IB (+1.0)</th>
                  <th className="py-2">Standing</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06] tabular-nums">
                {GPA_GRADE_SCALE.map((row) => (
                  <tr key={row.grade}>
                    <td className="py-2 pr-3 font-bold text-[var(--text-primary)] whitespace-nowrap">
                      {row.grade}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-[var(--text-secondary)] whitespace-nowrap">
                      {row.percentRange}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs font-bold text-[var(--neon-cyan)] whitespace-nowrap">
                      {row.unweightedPoints.toFixed(1)}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-sky-300 whitespace-nowrap">
                      {row.honorsPoints.toFixed(1)}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs font-bold text-emerald-300 whitespace-nowrap">
                      {row.apIbPoints.toFixed(1)}
                    </td>
                    <td className="py-2 text-[var(--text-secondary)]">
                      {row.standingNote}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>
            Exact semester GPA &amp; cumulative GPA formulas
          </SectionTitle>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <strong>Semester GPA:</strong>{" "}
              <code>Semester GPA = Σ (Course Credits × Grade Points) ÷ Σ Course Credits</code>.
              Because credits act as weights, a 4-credit lab science moves your
              GPA more than a 1-credit seminar.
            </li>
            <li>
              <strong>Cumulative GPA:</strong>{" "}
              <code>
                New Cumulative GPA = (Previous GPA × Previous Credits + Semester
                Quality Points) ÷ (Previous Credits + Semester Credits)
              </code>
              .
            </li>
            <li>
              <strong>Why GPA moves slower in senior year:</strong> With 90
              completed credits, a 15-credit 4.0 semester only makes up{" "}
              <code>15 ÷ 105 = 14.3%</code> of your transcript—whereas in your
              second semester (15 prior credits), it makes up a full{" "}
              <code>50%</code>.
            </li>
          </ul>

          <SectionTitle>More free student, math &amp; study tools</SectionTitle>
          <p>
            Convert exam scores and grade weights in our{" "}
            <Link prefetch={false} href="/percentage-calculator" className={linkClass}>
              Percentage Calculator
            </Link>
            , track Pomodoro study blocks and part-time campus shifts on the{" "}
            <Link prefetch={false} href="/time-duration-calculator" className={linkClass}>
              Time Duration &amp; Work Hours Calculator
            </Link>
            , count exact days until finals or graduation on our{" "}
            <Link prefetch={false} href="/date-calculator" className={linkClass}>
              Date Calculator
            </Link>
            , set timed exam practice drills with the{" "}
            <Link prefetch={false} href="/countdown-timer" className={linkClass}>
              Online Countdown Timer
            </Link>
            , check exact chronological age milestones on the{" "}
            <Link prefetch={false} href="/age-calculator" className={linkClass}>
              Exact Age Calculator
            </Link>
            , plan internship hourly-to-annual earnings on our{" "}
            <Link prefetch={false} href="/salary-calculator" className={linkClass}>
              Salary Calculator
            </Link>
            , solve homework fractions and mixed numbers with GCD step-by-step work on the{" "}
            <Link prefetch={false} href="/fraction-calculator" className={linkClass}>
              Fraction Calculator
            </Link>
            , forecast post-graduation 401(k) savings and 4% rule income on our{" "}
            <Link prefetch={false} href="/retirement-calculator" className={linkClass}>
              US Retirement Calculator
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
      <GpaCalculatorApp />
    </GeneratorPageShell>
  );
}
