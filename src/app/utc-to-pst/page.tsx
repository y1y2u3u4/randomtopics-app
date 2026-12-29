import type { Metadata } from "next";
import Link from "next/link";
import GeneratorPageShell, {
  SectionTitle,
  linkClass,
} from "@/components/generators/GeneratorPageShell";
import TimeZonePairApp from "@/components/generators/TimeZonePairApp";
import SeasonalTable from "@/components/generators/TimeZoneSeasonalTable";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/utc-to-pst";
const UPDATED = "2026-12-29";
const TITLE = "UTC to PST Converter \u2014 Live Time & Table (Free, No Sign-Up)";
const DESCRIPTION =
  "Convert UTC to PST instantly: PST is UTC\u22128 in winter and PDT is UTC\u22127 in summer. Live clocks, hour-by-hour table and next daylight saving date. Free.";

const SOCIAL = generatorSocial({
  card: "random-number-generator",
  title: TITLE,
  description: DESCRIPTION,
  alt: "UTC to PST Converter \u2014 live clocks for both time zones, converter and hour-by-hour table",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: ["utc to pst", "utc to pst converter", "convert utc to pst", "utc to pacific time", "utc to pdt", "utc time to pst", "what is utc in pst"],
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
    question: "What is UTC to PST?",
    answer:
      "PST (Pacific Standard Time) is UTC\u22128, so subtract 8 hours from UTC. 16:00 UTC is 8:00 AM PST. From the second Sunday in March to the first Sunday in November, California uses PDT (UTC\u22127) instead, so subtract 7 hours.",
  },
  {
    question: "Is it PST or PDT right now?",
    answer:
      "The live card at the top shows the current abbreviation for Los Angeles and the date of the next switch. In 2027 PDT starts on Sunday, March 14 and PST returns on Sunday, November 7.",
  },
  {
    question: "What is 00:00 UTC in PST?",
    answer:
      "Midnight UTC is 4:00 PM PST on the previous day (5:00 PM PDT in summer). That is why a UTC date stamp often looks one day ahead of Pacific Time.",
  },
  {
    question: "Is UTC the same as GMT?",
    answer:
      "For everyday time conversion, yes. UTC and GMT show the same clock time. The UK switches to BST (UTC+1) in summer, but UTC itself never changes.",
  },
  {
    question: "Why do servers and logs use UTC?",
    answer:
      "UTC never has daylight saving, so timestamps stay in order all year. Paste a UTC time into the converter to see it in Pacific Time, or tap swap to go from PST back to UTC.",
  },
  {
    question: "Is this converter free?",
    answer:
      "Yes. It's free, needs no sign-up and runs in your browser using its built-in time zone rules.",
  },
];

export default function UtcToPstPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="UTC to PST Converter"
      heading={["UTC to PST", "Converter"]}
      intro="Pacific Time is 8 hours behind UTC in winter (PST) and 7 hours behind in summer (PDT). The live clocks below show both right now, and the table covers every hour."
      description={DESCRIPTION}
      updated={UPDATED}
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          <strong>UTC to PST</strong>: subtract <strong>8 hours</strong> (Nov–Mar). <strong>UTC to PDT</strong>: subtract <strong>7 hours</strong> (Mar–Nov). Example: <strong>12:00 UTC = 4:00 AM PST</strong> or 5:00 AM PDT. Times before 08:00 UTC (07:00 in summer) land on the <strong>previous day</strong> in California.
        </>
      }
      related={[
        { href: "/time-zone-converter", label: "Time Zone Converter & Meeting Planner" },
        { href: "/est-to-pst", label: "EST to PST Converter" },
        { href: "/ist-to-est", label: "IST to EST Converter" },
        { href: "/hours-from-now-calculator", label: "Hours From Now Calculator" },
        { href: "/time-duration-calculator", label: "Time Duration Calculator" },
      ]}
      content={
        <>
          <SectionTitle>How to convert UTC to PST by hand</SectionTitle>
          <ol className="list-decimal pl-5 space-y-1.5">
            <li>
              <strong>Take the UTC time</strong> for example 18:30.
            </li>
            <li>
              <strong>Subtract 8 hours for PST</strong> (November–March) or 7 hours for PDT (March–November): 10:30 AM PST or 11:30 AM PDT.
            </li>
            <li>
              <strong>If the result is below zero, add 24 hours</strong> and move to the previous day: 03:00 UTC → 7:00 PM PST the day before.
            </li>
          </ol>

          <SectionTitle>UTC to PST quick answers</SectionTitle>
          <ul className="list-disc pl-5 space-y-1.5">
            <li><strong>12 PM UTC</strong> = 4:00 AM PST / 5:00 AM PDT</li>
            <li><strong>3 PM UTC</strong> = 7:00 AM PST / 8:00 AM PDT</li>
            <li><strong>5 PM UTC</strong> = 9:00 AM PST / 10:00 AM PDT</li>
            <li><strong>8 PM UTC</strong> = 12:00 PM PST / 1:00 PM PDT</li>
            <li><strong>11 PM UTC</strong> = 3:00 PM PST / 4:00 PM PDT</li>
          </ul>

          <SectionTitle>UTC to PST conversion table</SectionTitle>
          <SeasonalTable fromTz="UTC" toTz="America/Los_Angeles" caption="UTC to Pacific Time. Winter column = PST (UTC\u22128, early Nov to mid-March). Summer column = PDT (UTC\u22127)." />

          <SectionTitle>More than two time zones?</SectionTitle>
          <p>
            Open the{" "}
            <Link prefetch={false} href="/time-zone-converter" className={linkClass}>
              Time Zone Converter
            </Link>{" "}
            to line up as many as 8 cities, drag to any hour and see when everyone is at work.
          </p>
        </>
      }
    >
      <TimeZonePairApp
        from={{ tz: "UTC", name: "UTC", city: "UTC" }}
        to={{ tz: "America/Los_Angeles", name: "PST", city: "Los Angeles" }}
        defaultMinutes={1020}
      />
    </GeneratorPageShell>
  );
}
