import type { Metadata } from "next";
import Link from "next/link";
import GeneratorPageShell, {
  SectionTitle,
  linkClass,
} from "@/components/generators/GeneratorPageShell";
import StopwatchApp from "@/components/generators/StopwatchApp";
import {
  STOPWATCH_SCENARIO_TABLE,
  STOPWATCH_VS_TIMER_TABLE,
} from "@/lib/generators/stopwatch";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/stopwatch";
const UPDATED = "2026-12-13";
const TITLE = "Online Stopwatch — Free Millisecond Timer with Laps & CSV";
const DESCRIPTION =
  "Free online stopwatch with millisecond precision (.00/.000), split laps, fastest/slowest stats, fullscreen display, live tab clock & CSV export.";

const SOCIAL = generatorSocial({
  card: "classroom-timer",
  title: TITLE,
  description: DESCRIPTION,
  alt: "Online Stopwatch — Free millisecond browser stopwatch with .00/.000 precision, split lap table, fastest and slowest lap highlighting, custom lap notes, fullscreen mode, live browser tab title clock, and RFC 4180 CSV export",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "online stopwatch",
    "stopwatch with laps",
    "millisecond stopwatch",
    "free online stopwatch",
    "split timer online",
    "fullscreen stopwatch",
    "stopwatch csv export",
    "online lap timer",
    "browser stopwatch",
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
    question: "How accurate is this online millisecond stopwatch?",
    answer:
      "Every reading is anchored to the browser's monotonic performance.now() high-resolution clock rendered with requestAnimationFrame, with automatic Date.now() calibration if your laptop sleeps or suspends tabs. Unlike naive setInterval counters that drift over long sessions, it stays accurate to the millisecond across hours of timing.",
  },
  {
    question: "How do I switch between centiseconds (.00) and milliseconds (.000)?",
    answer:
      "Click the .00 or .000 toggle in the top-right toolbar of the stopwatch card at any time—even while the clock is running. Both the giant live display and every recorded Lap Time, Split Time, summary stat, and CSV export immediately update to your chosen precision.",
  },
  {
    question: "When do Fastest Lap, Slowest Lap, and Average Lap highlights appear?",
    answer:
      "As soon as you log 2 or more laps, the summary bar automatically displays your Fastest Lap, Slowest Lap, and Average Lap, while highlighting your fastest split in emerald green and your slowest split in rose red inside the lap table.",
  },
  {
    question: "Can I add notes to laps and export them to Excel or Google Sheets?",
    answer:
      "Yes. Type a short label (such as Warmup, 400m #1, Trial A, or Slide 2) right inside any lap row, then click Copy Laps for a formatted text summary or Export CSV to download a standards-compliant RFC 4180 CSV file with Lap, Note, Lap Time, Split Time, raw millisecond columns, and Fastest/Slowest status.",
  },
  {
    question: "What keyboard shortcuts work on the stopwatch?",
    answer:
      "Press Spacebar to Start or Pause, L to log a Lap/Split while running, R to Reset, F to toggle Fullscreen projection mode, and Escape to exit Fullscreen. Shortcuts automatically pause while you type inside a lap note input so your typing never triggers accidental resets.",
  },
  {
    question: "Does the stopwatch show live elapsed time in the browser tab?",
    answer:
      "Yes. While running, your browser tab title updates live (for example, 01:23.4 — Stopwatch) so you can monitor elapsed time from any other tab. The original page title automatically restores as soon as you pause or reset.",
  },
  {
    question: "When should I use a stopwatch versus a countdown timer?",
    answer:
      "Use a stopwatch when measuring how long an activity takes or recording lap splits (track runs, lab experiments, speech rehearsals, speedcubing). Switch to our Online Countdown Timer when you have a fixed time limit (Pomodoro study sprints, cooking, classroom quizzes, or event date countdowns) and need an alarm when time runs out.",
  },
];

export default function StopwatchPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="Online Stopwatch"
      heading={["Online", "Stopwatch"]}
      intro="Zero-drift millisecond browser stopwatch with .00/.000 precision, split laps, automatic Fastest/Slowest/Average highlights, custom lap notes, fullscreen projection, live tab clock, and RFC 4180 CSV export."
      description={DESCRIPTION}
      updated={UPDATED}
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          Press <strong>Start</strong> (or tap <strong>Space</strong>) to run a
          zero-drift online stopwatch powered by <code>performance.now()</code>{" "}
          and <code>requestAnimationFrame</code> in{" "}
          <strong>HH:MM:SS.ms</strong> format—switchable between{" "}
          <strong>.00 centiseconds</strong> and{" "}
          <strong>.000 milliseconds</strong>. Press <strong>L</strong> to log
          splits with editable lap notes, automatically highlight your{" "}
          <strong>Fastest (green)</strong>, <strong>Slowest (red)</strong>, and{" "}
          <strong>Average</strong> laps from 2+ splits, track elapsed time right
          in your <strong>browser tab title</strong>, project in{" "}
          <strong>Fullscreen (F)</strong> with optional Web Audio click cues,
          and export every split in one click via <strong>Copy Laps</strong> or{" "}
          <strong>RFC 4180 CSV</strong>—100% free, no sign-up.
        </>
      }
      related={[
        { href: "/countdown-timer", label: "Online Countdown Timer" },
        { href: "/pace-calculator", label: "Running Pace & Race Split Calculator" },
        { href: "/unit-converter", label: "All-in-One Unit Converter" },
        { href: "/percentage-calculator", label: "Percentage Calculator (5-in-1)" },
        { href: "/classroom-timer", label: "Classroom Timer (Routines)" },
        { href: "/coin-flip", label: "3D Coin Flip" },
        { href: "/dice-roller", label: "Dice Roller" },
        { href: "/wheel-of-names", label: "Wheel of Names" },
        { href: "/speech", label: "Speech Practice & Timer" },
        { href: "/1-minute-speech-topics", label: "1-Minute Speech Topics" },
        { href: "/", label: "Random Topic Generator" },
      ]}
      content={
        <>
          <SectionTitle>
            Stopwatch vs. Countdown Timer — which timing tool fits your task?
          </SectionTitle>
          <p>
            Both tools stay calibrated to the millisecond with zero tab drift,
            but they solve opposite workflows. Use this side-by-side breakdown
            to choose between counting up on this stopwatch or counting down on
            our{" "}
            <Link prefetch={false} href="/countdown-timer" className={linkClass}>
              Online Countdown Timer
            </Link>
            :
          </p>
          <div className="overflow-x-auto">
            <table
              className="w-full text-sm border-collapse"
              data-stopwatch-vs-timer-table
            >
              <thead>
                <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                  <th className="py-2 pr-3">Feature</th>
                  <th className="py-2 pr-3">Online Stopwatch (/stopwatch)</th>
                  <th className="py-2">Countdown Timer (/countdown-timer)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {STOPWATCH_VS_TIMER_TABLE.map((row) => (
                  <tr key={row.dimension}>
                    <td className="py-2.5 pr-3 font-semibold text-[var(--text-primary)] whitespace-nowrap">
                      {row.dimension}
                    </td>
                    <td className="py-2.5 pr-3 text-[var(--neon-cyan)]">
                      {row.stopwatch}
                    </td>
                    <td className="py-2.5 text-[var(--text-secondary)]">
                      {row.countdownTimer}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>
            Lap timing guide for sports, science labs, classrooms &amp; speech rehearsal
          </SectionTitle>
          <p>
            Pair keyboard shortcuts (<code>Space</code>, <code>L</code>,{" "}
            <code>R</code>, <code>F</code>) with lap notes and CSV exports to
            turn any browser window into a pro split recorder:
          </p>
          <div className="overflow-x-auto">
            <table
              className="w-full text-sm border-collapse"
              data-stopwatch-scenarios-table
            >
              <thead>
                <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                  <th className="py-2 pr-3">Use Case</th>
                  <th className="py-2 pr-3">Precision</th>
                  <th className="py-2 pr-3">Lap &amp; Split Workflow</th>
                  <th className="py-2">Export &amp; Review</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {STOPWATCH_SCENARIO_TABLE.map((row) => (
                  <tr key={row.scenario}>
                    <td className="py-2.5 pr-3 font-semibold text-[var(--text-primary)] whitespace-nowrap">
                      {row.scenario}
                    </td>
                    <td className="py-2.5 pr-3 font-mono text-xs text-[var(--neon-cyan)] whitespace-nowrap">
                      {row.precision}
                    </td>
                    <td className="py-2.5 pr-3 text-[var(--text-primary)]">
                      {row.lapStrategy}
                    </td>
                    <td className="py-2.5 text-[var(--text-secondary)]">
                      {row.exportUse}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>
            Zero-drift millisecond timing &amp; RFC 4180 CSV export
          </SectionTitle>
          <p>
            Basic web stopwatches increment a counter inside{" "}
            <code>setInterval(..., 10)</code>, which falls behind every time a
            browser drops a frame or throttles a background tab. Our engine
            measures elapsed time directly from monotonic{" "}
            <code>performance.now()</code> timestamps synchronized with{" "}
            <code>requestAnimationFrame</code>, backed by <code>Date.now()</code>{" "}
            calibration across sleep events. When your session wraps up, click{" "}
            <strong>Export CSV</strong> to download an RFC 4180 spreadsheet
            containing <code>Lap</code>, <code>Note</code>,{" "}
            <code>Lap Time</code>, <code>Split Time</code>,{" "}
            <code>Lap (ms)</code>, <code>Split (ms)</code>, and{" "}
            <code>Status</code>—ready for Excel, Google Sheets, or lab reports
            with zero sign-up.
          </p>

          <SectionTitle>Pair with more free timing &amp; decision tools</SectionTitle>
          <p>
            Need to count down instead of up? Open our{" "}
            <Link prefetch={false} href="/countdown-timer" className={linkClass}>
              Online Countdown Timer
            </Link>{" "}
            with 4 simultaneous multi-timers and alarms, or run structured
            teaching blocks with the{" "}
            <Link prefetch={false} href="/classroom-timer" className={linkClass}>
              Classroom Timer
            </Link>
            . Running games, workouts, or rehearsals? Flip a fair{" "}
            <Link prefetch={false} href="/coin-flip" className={linkClass}>
              3D Coin Flip
            </Link>
            , roll polyhedral dice with the{" "}
            <Link prefetch={false} href="/dice-roller" className={linkClass}>
              Dice Roller
            </Link>
            , pick turns on the{" "}
            <Link prefetch={false} href="/wheel-of-names" className={linkClass}>
              Wheel of Names
            </Link>
            , practice timed talks on{" "}
            <Link prefetch={false} href="/speech" className={linkClass}>
              Speech Practice
            </Link>
            , compute lap improvement % on our{" "}
            <Link prefetch={false} href="/percentage-calculator" className={linkClass}>
              Percentage Calculator
            </Link>
            , convert finish times into mile and km splits on the{" "}
            <Link prefetch={false} href="/pace-calculator" className={linkClass}>
              Running Pace Calculator
            </Link>
            , switch miles, km, mph, and °F/°C with our{" "}
            <Link prefetch={false} href="/unit-converter" className={linkClass}>
              All-in-One Unit Converter
            </Link>
            , or explore every free utility on{" "}
            <Link prefetch={false} href="/" className={linkClass}>
              Random Topics
            </Link>
            .
          </p>
        </>
      }
    >
      <StopwatchApp />
    </GeneratorPageShell>
  );
}
