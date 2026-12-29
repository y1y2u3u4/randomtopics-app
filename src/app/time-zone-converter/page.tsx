import type { Metadata } from "next";
import Link from "next/link";
import GeneratorPageShell, {
  SectionTitle,
  linkClass,
} from "@/components/generators/GeneratorPageShell";
import TimeZonePlannerApp from "@/components/generators/TimeZonePlannerApp";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/time-zone-converter";
const UPDATED = "2026-12-29";
const TITLE = "Time Zone Converter & Meeting Planner — Free, No Sign-Up";
const DESCRIPTION =
  "Free time zone converter: compare up to 8 cities, drag a timeline to plan meetings, see shared working hours, with daylight saving applied automatically.";

const SOCIAL = generatorSocial({
  card: "random-number-generator",
  title: TITLE,
  description: DESCRIPTION,
  alt: "Time Zone Converter — color-coded 24-hour strips for several cities with a draggable meeting-time line",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "time zone converter",
    "time converter",
    "time zone calculator",
    "meeting planner time zones",
    "world clock meeting planner",
    "convert time zones",
    "time difference calculator",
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
    question: "How do I convert a time from one time zone to another?",
    answer:
      "The first city (marked ★) is your base. Set its date and time, or drag any colored strip, and every other city shows the matching local time and date. Tap a different city name to make it the base and type its time instead.",
  },
  {
    question: "Does the converter handle daylight saving time?",
    answer:
      "Yes. Offsets come from your browser's built-in time zone database, not a hand-typed table, so the converter knows when each country switches. Pick a date in July and New York shows EDT (UTC−4); pick January and it shows EST (UTC−5). On switch days the strips skip or repeat an hour, the same way real clocks do.",
  },
  {
    question: "How do I find a meeting time that works for everyone?",
    answer:
      "Add every city (up to 8). Hours where all of them are inside working hours get a green line and are listed above the strips. Click a range to jump there. If no hour works for everyone, the planner shows the hours where the most cities are working. You can switch working hours to 8–6, 10–6 or 7–3.",
  },
  {
    question: "Can I share the converted time with my team?",
    answer:
      "Copy times + link copies a line like “Tue, Dec 29 · 9:00 AM New York = 2:00 PM London = 7:30 PM India” plus a link that reopens the same cities, date and time for whoever clicks it.",
  },
  {
    question: "Why does India show :30 times?",
    answer:
      "India Standard Time is UTC+5:30, half an hour off most other zones. Nepal (UTC+5:45) and parts of Australia also use partial-hour offsets. The strips show those minutes as a small superscript.",
  },
  {
    question: "Is this time zone converter free?",
    answer:
      "Yes. It's free, there's no sign-up and no watermark on anything you copy, and it runs in your browser. Your city list and times are never sent to a server.",
  },
];

export default function TimeZoneConverterPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="Time Zone Converter"
      heading={["Time Zone", "Converter"]}
      intro="Line up cities side by side, drag to any hour, and see who is awake, at work or asleep. Daylight saving is applied automatically for the date you pick."
      description={DESCRIPTION}
      updated={UPDATED}
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          Your own city appears first, then <strong>New York</strong>, <strong>London</strong> and{" "}
          <strong>India</strong>. Add up to <strong>8 cities</strong>, set a <strong>date</strong> and{" "}
          <strong>time</strong> or <strong>drag a strip</strong>, and every clock updates. A green line marks
          hours when <strong>everyone is at work</strong>. Popular pairs:{" "}
          <Link prefetch={false} href="/utc-to-pst" className={linkClass}>UTC to PST</Link>,{" "}
          <Link prefetch={false} href="/est-to-pst" className={linkClass}>EST to PST</Link>,{" "}
          <Link prefetch={false} href="/ist-to-est" className={linkClass}>IST to EST</Link>.
        </>
      }
      related={[
        { href: "/utc-to-pst", label: "UTC to PST Converter" },
        { href: "/est-to-pst", label: "EST to PST Converter" },
        { href: "/ist-to-est", label: "IST to EST Converter" },
        { href: "/hours-from-now-calculator", label: "Hours From Now Calculator" },
        { href: "/time-duration-calculator", label: "Time Duration Calculator" },
        { href: "/date-calculator", label: "Date Calculator" },
      ]}
      content={
        <>
          <SectionTitle>How the converter works</SectionTitle>
          <ol className="list-decimal pl-5 space-y-1.5">
            <li>
              Your browser reports your time zone (for example <code>America/Chicago</code>) and the
              converter puts it first.
            </li>
            <li>
              The time you pick is turned into one exact moment using that zone&apos;s rules for that date,
              including whether daylight saving is in effect.
            </li>
            <li>
              Each other city shows the same moment on its own clock, with its abbreviation (EST, GMT, IST…),
              UTC offset, hour difference and a “next day” or “previous day” tag.
            </li>
            <li>
              The 24 cells in each strip are the real hours of your base day, colored night, morning, work and
              evening, so overlaps are easy to spot.
            </li>
          </ol>

          <SectionTitle>Common time differences (winter / summer)</SectionTitle>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <strong>New York → Los Angeles</strong>: 3 hours behind all year (except for a couple of hours
              on each switch night, because each coast changes its clocks at its own 2 AM).
            </li>
            <li>
              <strong>London → New York</strong>: usually 5 hours behind. For 2–3 weeks in March and 1
              week in late October/November it is 4 hours, because the US and UK switch on different dates.
            </li>
            <li>
              <strong>India → New York</strong>: 10 h 30 m behind in winter, 9 h 30 m in summer. India does
              not use daylight saving.
            </li>
            <li>
              <strong>UTC → Pacific</strong>: UTC−8 (PST) in winter, UTC−7 (PDT) from March to November.
            </li>
          </ul>

          <SectionTitle>Tips for scheduling across time zones</SectionTitle>
          <p>
            Write meeting times with both cities (“9:00 AM ET / 6:00 AM PT”), check dates near March and
            November when clocks change, and send the copied link so nobody has to do the math. Need to know
            what time it will be after a delay? Try the{" "}
            <Link prefetch={false} href="/hours-from-now-calculator" className={linkClass}>
              Hours From Now Calculator
            </Link>
            , or add up shift lengths with the{" "}
            <Link prefetch={false} href="/time-duration-calculator" className={linkClass}>
              Time Duration Calculator
            </Link>
            .
          </p>
        </>
      }
    >
      <TimeZonePlannerApp />
    </GeneratorPageShell>
  );
}
