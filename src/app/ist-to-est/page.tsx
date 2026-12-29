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

const PATH = "/ist-to-est";
const UPDATED = "2026-12-29";
const TITLE = "IST to EST Converter \u2014 India to US Eastern Time (Free)";
const DESCRIPTION =
  "Convert IST to EST: Eastern Time is 10 h 30 m behind India in winter and 9 h 30 m behind in summer (EDT). Live clocks, full hourly table, free, no sign-up.";

const SOCIAL = generatorSocial({
  card: "random-number-generator",
  title: TITLE,
  description: DESCRIPTION,
  alt: "IST to EST Converter \u2014 live clocks for both time zones, converter and hour-by-hour table",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: ["ist to est", "ist to est converter", "india time to est", "ist to edt", "indian time to eastern time", "ist to et", "convert ist to est"],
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
    question: "What is IST to EST?",
    answer:
      "Subtract 10 hours 30 minutes. 7:00 PM IST is 8:30 AM EST. From the second Sunday in March to the first Sunday in November, New York is on EDT, so subtract 9 hours 30 minutes instead: 7:00 PM IST = 9:30 AM EDT.",
  },
  {
    question: "Why is the difference a half hour?",
    answer:
      "India uses a single time zone, UTC+5:30, chosen so noon falls close to solar noon across the country. US Eastern is a whole number of hours from UTC, so the gap always ends in :30.",
  },
  {
    question: "Does India have daylight saving time?",
    answer:
      "No. IST stays UTC+5:30 all year. The difference changes only because the US moves its clocks in March and November.",
  },
  {
    question: "Best time for a call between India and the US East Coast?",
    answer:
      "7:30\u20139:30 PM IST is 9:00\u201311:00 AM EST (or 10:00 AM\u201312:00 PM EDT), the start of the US workday. Early-morning IST (7:00\u20138:30 AM) catches the US evening before.",
  },
  {
    question: "Is IST the same everywhere in India?",
    answer:
      "Yes. All of India, from Mumbai to Kolkata, uses IST. For other US zones subtract 1 more hour for Central, 2 for Mountain and 3 for Pacific.",
  },
  {
    question: "Is this converter free?",
    answer:
      "Yes. It's free, needs no sign-up and runs in your browser.",
  },
];

export default function IstToEstPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="IST to EST Converter"
      heading={["IST to EST", "Converter"]}
      intro="US Eastern Time is 10 hours 30 minutes behind India Standard Time in winter, and 9 hours 30 minutes behind from March to November (EDT). India never changes its clocks, so only the US side moves."
      description={DESCRIPTION}
      updated={UPDATED}
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          <strong>IST to EST</strong>: subtract <strong>10 h 30 m</strong> (Nov–Mar). <strong>IST to EDT</strong>: subtract <strong>9 h 30 m</strong> (Mar–Nov). Example: <strong>8:00 PM IST = 9:30 AM EST</strong> / 10:30 AM EDT. IST times before 10:30 AM (9:30 AM in summer) are the <strong>previous day</strong> in New York.
        </>
      }
      related={[
        { href: "/time-zone-converter", label: "Time Zone Converter & Meeting Planner" },
        { href: "/est-to-pst", label: "EST to PST Converter" },
        { href: "/utc-to-pst", label: "UTC to PST Converter" },
        { href: "/hours-from-now-calculator", label: "Hours From Now Calculator" },
        { href: "/time-duration-calculator", label: "Time Duration Calculator" },
      ]}
      content={
        <>
          <SectionTitle>How to convert IST to EST by hand</SectionTitle>
          <ol className="list-decimal pl-5 space-y-1.5">
            <li>
              <strong>Take the India time</strong> for example 9:00 PM IST.
            </li>
            <li>
              <strong>Subtract 10 h 30 m in winter</strong> (EST): 10:30 AM. In summer subtract 9 h 30 m (EDT): 11:30 AM.
            </li>
            <li>
              <strong>If the IST time is before 10:30 AM, the answer is the previous day</strong> in New York: 9:00 AM IST Wednesday = 10:30 PM EST Tuesday.
            </li>
          </ol>

          <SectionTitle>IST to EST quick answers</SectionTitle>
          <ul className="list-disc pl-5 space-y-1.5">
            <li><strong>9 AM IST</strong> = 10:30 PM EST (previous day) / 11:30 PM EDT</li>
            <li><strong>12 PM IST</strong> = 1:30 AM EST / 2:30 AM EDT</li>
            <li><strong>6 PM IST</strong> = 7:30 AM EST / 8:30 AM EDT</li>
            <li><strong>8 PM IST</strong> = 9:30 AM EST / 10:30 AM EDT</li>
            <li><strong>10 PM IST</strong> = 11:30 AM EST / 12:30 PM EDT</li>
          </ul>

          <SectionTitle>IST to EST conversion table</SectionTitle>
          <SeasonalTable fromTz="Asia/Kolkata" toTz="America/New_York" caption="India Standard Time (UTC+5:30) to US Eastern. Winter = EST (UTC\u22125), summer = EDT (UTC\u22124)." />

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
        from={{ tz: "Asia/Kolkata", name: "IST", city: "India" }}
        to={{ tz: "America/New_York", name: "EST", city: "New York" }}
        defaultMinutes={1200}
      />
    </GeneratorPageShell>
  );
}
