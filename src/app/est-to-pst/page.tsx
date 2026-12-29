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

const PATH = "/est-to-pst";
const UPDATED = "2026-12-29";
const TITLE = "EST to PST Converter \u2014 Eastern to Pacific Time (Free)";
const DESCRIPTION =
  "Convert EST to PST: Pacific Time is 3 hours behind Eastern Time all year (EDT to PDT too). Live clocks, hour-by-hour table and meeting tips. Free, no sign-up.";

const SOCIAL = generatorSocial({
  card: "random-number-generator",
  title: TITLE,
  description: DESCRIPTION,
  alt: "EST to PST Converter \u2014 live clocks for both time zones, converter and hour-by-hour table",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: ["est to pst", "est to pst converter", "eastern to pacific time", "edt to pdt", "et to pt", "convert est to pst", "new york to los angeles time"],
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
    question: "What is EST to PST?",
    answer:
      "Subtract 3 hours. 3:00 PM EST is 12:00 PM PST. In summer the names change to EDT and PDT, but the difference is still 3 hours.",
  },
  {
    question: "Does the difference change with daylight saving?",
    answer:
      "Almost never. The US switches on the same Sunday in March and November nationwide. Each coast switches at its own 2 AM, so for about 3 hours on those two nights the gap is briefly 4 hours (March) or 2 hours (November).",
  },
  {
    question: "Which states are on Pacific Time?",
    answer:
      "California, Washington, Oregon (most of it) and Nevada (most of it). Eastern Time covers New York, Florida, Georgia, the Carolinas, Ohio, Michigan and most of the East Coast.",
  },
  {
    question: "What's a good meeting time for both coasts?",
    answer:
      "Between 12:00 PM and 5:00 PM Eastern (9:00 AM\u20132:00 PM Pacific) both teams are in a 9-to-5 workday. Before noon Eastern, the West Coast is still early morning.",
  },
  {
    question: "Is ET the same as EST?",
    answer:
      "ET (Eastern Time) is the general name. EST is the winter version (UTC\u22125) and EDT the summer version (UTC\u22124). People often write EST all year; this converter uses the correct one for the date you pick.",
  },
  {
    question: "Is this converter free?",
    answer:
      "Yes. It's free, needs no sign-up and runs in your browser.",
  },
];

export default function EstToPstPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="EST to PST Converter"
      heading={["EST to PST", "Converter"]}
      intro="Pacific Time is 3 hours behind Eastern Time all year, because both switch to daylight saving on the same dates. 9:00 AM in New York is 6:00 AM in Los Angeles."
      description={DESCRIPTION}
      updated={UPDATED}
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          <strong>EST to PST</strong>: subtract <strong>3 hours</strong>. The same applies in summer (<strong>EDT to PDT</strong>). Example: <strong>12:00 PM ET = 9:00 AM PT</strong>. Times from midnight to 2:59 AM Eastern are still the <strong>previous evening</strong> in Pacific Time.
        </>
      }
      related={[
        { href: "/time-zone-converter", label: "Time Zone Converter & Meeting Planner" },
        { href: "/utc-to-pst", label: "UTC to PST Converter" },
        { href: "/ist-to-est", label: "IST to EST Converter" },
        { href: "/hours-from-now-calculator", label: "Hours From Now Calculator" },
        { href: "/time-duration-calculator", label: "Time Duration Calculator" },
      ]}
      content={
        <>
          <SectionTitle>How to convert EST to PST by hand</SectionTitle>
          <ol className="list-decimal pl-5 space-y-1.5">
            <li>
              <strong>Take the Eastern time</strong> for example 10:00 AM.
            </li>
            <li>
              <strong>Subtract 3 hours</strong> to get 7:00 AM Pacific.
            </li>
            <li>
              <strong>Before 3:00 AM Eastern, it&apos;s the previous day</strong> in Pacific Time: 1:00 AM ET Tuesday = 10:00 PM PT Monday.
            </li>
          </ol>

          <SectionTitle>EST to PST quick answers</SectionTitle>
          <ul className="list-disc pl-5 space-y-1.5">
            <li><strong>9 AM EST</strong> = 6:00 AM PST</li>
            <li><strong>12 PM EST</strong> = 9:00 AM PST</li>
            <li><strong>3 PM EST</strong> = 12:00 PM PST</li>
            <li><strong>5 PM EST</strong> = 2:00 PM PST</li>
            <li><strong>8 PM EST</strong> = 5:00 PM PST</li>
          </ul>

          <SectionTitle>EST to PST conversion table</SectionTitle>
          <SeasonalTable fromTz="America/New_York" toTz="America/Los_Angeles" caption="Eastern to Pacific Time. Both coasts change clocks on the same day, so the 3-hour gap holds all year." />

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
        from={{ tz: "America/New_York", name: "EST", city: "New York" }}
        to={{ tz: "America/Los_Angeles", name: "PST", city: "Los Angeles" }}
        defaultMinutes={720}
      />
    </GeneratorPageShell>
  );
}
