import type { Metadata } from "next";
import Link from "next/link";
import GeneratorPageShell, {
  SectionTitle,
  linkClass,
} from "@/components/generators/GeneratorPageShell";
import CountdownTimerApp from "@/components/generators/CountdownTimerApp";
import { TIMER_SCENARIO_TABLE } from "@/lib/generators/countdownTimer";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/countdown-timer";
const UPDATED = "2026-12-13";
const TITLE = "Online Countdown Timer — Free Fullscreen & Multi-Timer";
const DESCRIPTION =
  "Free online countdown timer with fullscreen mode, 4 alarm sounds, multi-timer queue (up to 4), and event date countdown. Accurate, zero drift.";

const SOCIAL = generatorSocial({
  card: "classroom-timer",
  title: TITLE,
  description: DESCRIPTION,
  alt: "Online Countdown Timer — Free fullscreen countdown clock with 8 quick presets, up to 4 simultaneous named multi-timers, 4 Web Audio alarm tones, live tab title countdown, and event date mode",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "online countdown timer",
    "countdown timer",
    "free online timer",
    "fullscreen countdown timer",
    "multi timer online",
    "pomodoro countdown timer",
    "event date countdown",
    "countdown clock with alarm",
    "classroom tv timer",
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
    question: "Does this online countdown timer stay accurate in a background browser tab?",
    answer:
      "Yes. Instead of subtracting one second per JavaScript tick—which drifts when Chrome or Safari throttles inactive tabs—every timer anchors to an exact target timestamp using Date.now() and performance.now(). Even if you switch tabs or lock your screen, the remaining time recalculates with zero drift.",
  },
  {
    question: "How does the live browser tab countdown work?",
    answer:
      "As soon as a timer starts, the remaining time appears directly inside your browser tab title (for example, 04:59 — Countdown Timer or 24:30 — Study Sprint | Countdown Timer). When you pause, reset, or finish the countdown, the original page title restores automatically.",
  },
  {
    question: "Can I run multiple countdown timers at the same time?",
    answer:
      "Yes. Open the Multi-Timer Queue right below the main ring and click '+ Add Timer' to create up to 4 independent named countdown cards (such as Pasta, Sauce, Study Sprint, and Break). Each card runs on its own clock, sounds an alarm when it reaches zero, and can be focused onto the main circular progress ring anytime.",
  },
  {
    question: "How do I count down to a specific future date or holiday?",
    answer:
      "Switch from 'Duration Timer' to the 'Event Date Countdown' tab. Pick a 1-click preset—New Year, Christmas, or Next Monday—or select any custom date and time with the picker. The live clock displays Days, Hours, Minutes, and Seconds and lets you copy a shareable countdown summary in one click.",
  },
  {
    question: "What alarm sounds are included, and do they require downloading audio files?",
    answer:
      "Four built-in alarms—Soft Bell, Digital Beep, Warm Chime, and Gentle Gong—are synthesized locally in your browser using the Web Audio API with zero external audio downloads. Click the Test button to preview any sound before starting, or click Sound On / Muted to silence alerts.",
  },
  {
    question: "How do I use Fullscreen TV / Classroom Mode and keyboard shortcuts?",
    answer:
      "Click 'Fullscreen TV' in the top-right corner of the timer card for a distraction-free giant display built for classrooms, gyms, kitchens, and presentations. Press Spacebar to pause or resume, R to reset the focused timer, and Escape to exit fullscreen.",
  },
  {
    question: "Is this countdown timer free and does it work without an account?",
    answer:
      "Yes—it is 100% free with zero sign-up, zero downloads, and zero server dependencies. Everything runs directly inside your browser on desktop, tablet, and mobile.",
  },
];

export default function CountdownTimerPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="Countdown Timer"
      heading={["Online Countdown", "Timer"]}
      intro="Zero-drift online countdown clock with 8 quick presets, up to 4 simultaneous named multi-timers, 4 synthesized Web Audio alarms, live tab title countdown, and Event Date mode."
      description={DESCRIPTION}
      updated={UPDATED}
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          Pick a 1-click preset (<strong>1m, 3m, 5m, 10m, 15m, 25m Pomodoro, 30m, 60m</strong>)
          or set a custom <code>HH:MM:SS</code> duration to start an accurate,
          zero-drift countdown calibrated with <code>Date.now()</code> and{" "}
          <code>performance.now()</code>. Track progress on the live{" "}
          <strong>browser tab title</strong>, choose from{" "}
          <strong>4 Web Audio alarm sounds</strong> (Soft Bell, Digital Beep,
          Warm Chime, Gentle Gong), run up to{" "}
          <strong>4 simultaneous named multi-timers</strong>, switch to{" "}
          <strong>Event Date Countdown</strong> (Days : Hours : Minutes :
          Seconds), or launch <strong>Classroom / TV Fullscreen Mode</strong>{" "}
          with <strong>Spacebar</strong> pause/resume and <strong>R</strong>{" "}
          reset—free, instant, and no sign-up.
        </>
      }
      related={[
        { href: "/time-duration-calculator", label: "Time Duration & Work Hours Calculator" },
        { href: "/gpa-calculator", label: "College & High School GPA Calculator" },
        { href: "/date-calculator", label: "Date & Business Days Calculator" },
        { href: "/calorie-calculator", label: "Calorie & TDEE Calculator" },
        { href: "/stopwatch", label: "Online Stopwatch (Laps & CSV)" },
        { href: "/percentage-calculator", label: "Percentage Calculator (5-in-1)" },
        { href: "/age-calculator", label: "Exact Age Calculator" },
        { href: "/seating-chart-generator", label: "Seating Chart Generator" },
        { href: "/classroom-timer", label: "Classroom Timer (Routines)" },
        { href: "/coin-flip", label: "3D Coin Flip" },
        { href: "/dice-roller", label: "Dice Roller" },
        { href: "/decision-maker", label: "Decision Maker" },
        { href: "/wheel-of-names", label: "Wheel of Names" },
        { href: "/yes-or-no-wheel", label: "Yes or No Wheel" },
        { href: "/speech", label: "Speech Topic & Practice" },
        { href: "/", label: "Random Topic Generator" },
      ]}
      content={
        <>
          <SectionTitle>
            Popular countdown timer presets by scenario (Pomodoro, HIIT, Cooking, Classroom &amp; Speaking)
          </SectionTitle>
          <p>
            Different workflows call for different work-to-break ratios and
            alert tones. Use this quick reference chart to pick the ideal timer
            duration and alarm style for your session:
          </p>
          <div className="overflow-x-auto">
            <table
              className="w-full text-sm border-collapse"
              data-timer-scenarios-table
            >
              <thead>
                <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                  <th className="py-2 pr-3">Scenario</th>
                  <th className="py-2 pr-3">Recommended Duration</th>
                  <th className="py-2 pr-3">Interval Pattern</th>
                  <th className="py-2 pr-3">Best Alarm</th>
                  <th className="py-2">Pro Tip</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {TIMER_SCENARIO_TABLE.map((row) => (
                  <tr key={row.scenario}>
                    <td className="py-2.5 pr-3 font-semibold text-[var(--text-primary)] whitespace-nowrap">
                      {row.scenario}
                    </td>
                    <td className="py-2.5 pr-3 font-mono text-xs text-[var(--neon-cyan)] whitespace-nowrap">
                      {row.recommendedDuration}
                    </td>
                    <td className="py-2.5 pr-3 text-[var(--text-primary)]">
                      {row.intervalPattern}
                    </td>
                    <td className="py-2.5 pr-3 whitespace-nowrap text-[var(--text-secondary)]">
                      {row.bestSound}
                    </td>
                    <td className="py-2.5 text-[var(--text-secondary)]">
                      {row.tip}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>
            Why timestamp calibration eliminates background timer drift
          </SectionTitle>
          <p>
            Many basic web timers decrement a counter once per{" "}
            <code>setInterval(fn, 1000)</code> callback. Because modern browsers
            throttle background tabs to save battery, a 25-minute Pomodoro timer
            built that way can silently stretch to 27 or 30 minutes. Our engine
            computes remaining time directly from a fixed target epoch via{" "}
            <code>Date.now()</code> paired with high-resolution{" "}
            <code>performance.now()</code> calibration, keeping both the
            circular SVG progress ring and the browser tab title accurate to the
            second even across tab switches.
          </p>

          <SectionTitle>
            Multi-Timer multitasking &amp; Event Date Countdowns
          </SectionTitle>
          <p>
            Cooking a multi-course dinner or running parallel lab stations?
            Click <strong>+ Add Timer</strong> to run up to{" "}
            <strong>4 named countdowns simultaneously</strong>—each with its own
            Start/Pause, Reset, progress bar, and completion alert. Planning
            ahead for a launch, exam, vacation, or holiday? Switch to{" "}
            <strong>Event Date Countdown</strong> to track{" "}
            <strong>Days : Hours : Minutes : Seconds</strong> with 1-click
            presets for <strong>New Year</strong>, <strong>Christmas</strong>,
            and <strong>Next Monday</strong>.
          </p>

          <SectionTitle>More classroom, game &amp; decision tools</SectionTitle>
          <p>
            Teaching a class with structured think–pair–share phases and brain
            breaks? Try our dedicated{" "}
            <Link prefetch={false} href="/classroom-timer" className={linkClass}>
              Classroom Timer
            </Link>
            , or measure elapsed splits to the millisecond with our{" "}
            <Link prefetch={false} href="/stopwatch" className={linkClass}>
              Online Stopwatch
            </Link>
            , or run quick discount, tax, and percent-change math with our{" "}
            <Link prefetch={false} href="/percentage-calculator" className={linkClass}>
              Percentage Calculator
            </Link>
            , calculate exact birthdays and 10,000-day anniversaries with our{" "}
            <Link prefetch={false} href="/age-calculator" className={linkClass}>
              Exact Age Calculator
            </Link>
            , count exact calendar and Mon–Fri business days between dates on the{" "}
            <Link prefetch={false} href="/date-calculator" className={linkClass}>
              Date Calculator
            </Link>
            , measure work shift hours, overnight shifts, and decimal hours on our{" "}
            <Link prefetch={false} href="/time-duration-calculator" className={linkClass}>
              Time Duration Calculator
            </Link>
            , calculate semester and cumulative 4.0 GPA for finals week on the{" "}
            <Link prefetch={false} href="/gpa-calculator" className={linkClass}>
              GPA Calculator
            </Link>
            , estimate daily TDEE calories and macros on our{" "}
            <Link prefetch={false} href="/calorie-calculator" className={linkClass}>
              Calorie Calculator
            </Link>
            , or arrange classroom and wedding tables using our{" "}
            <Link prefetch={false} href="/seating-chart-generator" className={linkClass}>
              Seating Chart Generator
            </Link>
            . Need a quick tie-breaker or turn picker while your timer runs?
            Toss a{" "}
            <Link prefetch={false} href="/coin-flip" className={linkClass}>
              3D Coin Flip
            </Link>
            , roll polyhedral dice with the{" "}
            <Link prefetch={false} href="/dice-roller" className={linkClass}>
              Dice Roller
            </Link>
            , spin the{" "}
            <Link prefetch={false} href="/wheel-of-names" className={linkClass}>
              Wheel of Names
            </Link>{" "}
            or{" "}
            <Link prefetch={false} href="/decision-maker" className={linkClass}>
              Decision Maker
            </Link>
            , practice timed talks in{" "}
            <Link prefetch={false} href="/speech" className={linkClass}>
              Speech Practice
            </Link>
            , or explore every free tool on{" "}
            <Link prefetch={false} href="/" className={linkClass}>
              Random Topics
            </Link>
            .
          </p>
        </>
      }
    >
      <CountdownTimerApp />
    </GeneratorPageShell>
  );
}
