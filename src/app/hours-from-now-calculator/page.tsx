import type { Metadata } from "next";
import Link from "next/link";
import GeneratorPageShell, {
  SectionTitle,
  linkClass,
} from "@/components/generators/GeneratorPageShell";
import HoursFromNowApp from "@/components/generators/HoursFromNowApp";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/hours-from-now-calculator";
const UPDATED = "2026-12-29";
const TITLE = "Hours From Now Calculator — What Time Will It Be? (Free)";
const DESCRIPTION =
  "What time will it be in 8, 12, 24, 48 or 72 hours? Free hours from now & hours ago calculator in your local time zone, with a live table and DST check.";

const SOCIAL = generatorSocial({
  card: "random-number-generator",
  title: TITLE,
  description: DESCRIPTION,
  alt: "Hours From Now Calculator — live 24-hour dial showing the current time and the time N hours from now or ago in your local time zone",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "hours from now calculator",
    "hours from now",
    "what time will it be in hours",
    "hours ago calculator",
    "24 hours from now",
    "48 hours from now",
    "72 hours from now",
    "12 hours from now",
    "time from now calculator",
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
    question: "How do I find what time it will be in a number of hours?",
    answer:
      "Type the number of hours (and optional minutes) and the calculator adds it to the current time on your device clock. The answer shows the exact clock time, the full date, and whether that is today, tomorrow, or a number of days away, all in your own time zone.",
  },
  {
    question: "Can it calculate hours ago instead of hours from now?",
    answer:
      "Yes. Switch to ← Ago, or type a negative number like -6. Both give the same answer: the time that many hours before right now, including yesterday or earlier dates.",
  },
  {
    question: "What time will it be 24, 48 or 72 hours from now?",
    answer:
      "24 hours from now is the same clock time tomorrow, 48 hours is the same time in two days, and 72 hours is the same time in three days. The exception is a daylight saving change in between: then the clock reads one hour later (spring) or earlier (fall). The live table on this page shows all of them at once.",
  },
  {
    question: "Does it handle daylight saving time?",
    answer:
      "Yes. The calculator adds real elapsed time (N × 60 minutes) and then shows the result on your local clock. If a daylight saving switch happens in between, you get a note saying the clocks spring forward or fall back, so a 24-hour medication or shipping window is never off by an hour.",
  },
  {
    question: "Can I use decimal hours or hours and minutes?",
    answer:
      "Yes. 1.5 means 1 hour 30 minutes, 2:30 also means 2 hours 30 minutes, and you can put extra minutes in the Minutes box. The result breaks long spans into days, hours and minutes.",
  },
  {
    question: "Can I check the time in another time zone?",
    answer:
      "Pick a zone from the Time zone menu (New York, Chicago, Denver, Los Angeles, London, India, Tokyo, Sydney and more). The calculator starts in your own zone, marked “(yours)”.",
  },
  {
    question: "Is it free and private?",
    answer:
      "Yes. It's free, needs no sign-up, and runs entirely in your browser using your device clock. Nothing you type is sent anywhere. Copy result + link gives you a short link that reopens the same question.",
  },
];

export default function HoursFromNowPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="Hours From Now Calculator"
      heading={["Hours From Now", "Calculator"]}
      intro="What time will it be in 8, 12, 24 or 72 hours, or what time was it 6 hours ago? Get the exact time and date in your time zone, with a live table that ticks with the clock."
      description={DESCRIPTION}
      updated={UPDATED}
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          Enter <strong>hours</strong> (decimals and <strong>h:mm</strong> work) and optional{" "}
          <strong>minutes</strong>, choose <strong>From now</strong> or <strong>Ago</strong>, or tap{" "}
          <strong>8h · 12h · 24h · 48h · 72h</strong>. You get the <strong>exact time</strong>,{" "}
          <strong>date</strong>, <strong>today / tomorrow</strong> label, a{" "}
          <strong>daylight saving</strong> warning when clocks change, and a live table of 18 common
          hour counts.
        </>
      }
      related={[
        { href: "/time-zone-converter", label: "Time Zone Converter & Meeting Planner" },
        { href: "/date-calculator", label: "Date Calculator (days & business days)" },
        { href: "/time-duration-calculator", label: "Time Duration Calculator" },
        { href: "/countdown-timer", label: "Countdown Timer" },
        { href: "/age-calculator", label: "Exact Age Calculator" },
        { href: "/inches-calculator", label: "Inches Calculator" },
        { href: "/", label: "Random Topic Generator" },
      ]}
      content={
        <>
          <SectionTitle>How the hours from now calculation works</SectionTitle>
          <ol className="list-decimal pl-5 space-y-1.5">
            <li>
              Read the current time from your device and your time zone from the browser (for example{" "}
              <code>America/Chicago</code>).
            </li>
            <li>
              Add the offset as elapsed time: <code>result = now + hours × 60 min + minutes</code>. For
              hours ago the offset is negative.
            </li>
            <li>
              Show that instant on your local clock and compare calendar dates to label it today,
              tomorrow, yesterday or “in N days”.
            </li>
            <li>
              Compare the UTC offset before and after. If it changed, a daylight saving switch happened
              in between and the page tells you.
            </li>
          </ol>

          <SectionTitle>Quick answers for common hour counts</SectionTitle>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <strong>12 hours from now</strong>: the same clock number with AM and PM swapped (9:00 AM →
              9:00 PM).
            </li>
            <li>
              <strong>24 hours from now</strong>: the same time tomorrow, unless clocks change overnight.
            </li>
            <li>
              <strong>48 hours from now</strong>: the same time the day after tomorrow, a common shipping
              and return window.
            </li>
            <li>
              <strong>72 hours from now</strong>: the same time in three days, often used for cancellation
              and test-result windows.
            </li>
            <li>
              <strong>168 hours</strong> is exactly one week.
            </li>
          </ul>

          <SectionTitle>Need days instead of hours?</SectionTitle>
          <p>
            Counting whole days, weeks or Mon–Fri business days between two dates is easier on the{" "}
            <Link prefetch={false} href="/date-calculator" className={linkClass}>
              Date Calculator
            </Link>
            . To add up work shifts or subtract one clock time from another, use the{" "}
            <Link prefetch={false} href="/time-duration-calculator" className={linkClass}>
              Time Duration Calculator
            </Link>
            , and to watch a deadline arrive, start a{" "}
            <Link prefetch={false} href="/countdown-timer" className={linkClass}>
              Countdown Timer
            </Link>
            .
          </p>
        </>
      }
    >
      <HoursFromNowApp />
    </GeneratorPageShell>
  );
}
