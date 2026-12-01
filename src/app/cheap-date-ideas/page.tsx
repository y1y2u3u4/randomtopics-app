import type { Metadata } from "next";
import Link from "next/link";
import GeneratorPageShell, { SectionTitle, linkClass } from "@/components/generators/GeneratorPageShell";
import DateIdeasGenerator from "@/components/generators/DateIdeasGenerator";
import { ClusterLinks, DatingTrends, IdeaTable } from "@/components/generators/DateCluster";
import { DEFAULT_FILTERS, filterIdeas } from "@/lib/generators/dateIdeas";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/cheap-date-ideas";
const UNDER_20 = filterIdeas({ ...DEFAULT_FILTERS, budget: "20" });
const FREE = filterIdeas({ ...DEFAULT_FILTERS, budget: "free" });
const AT_HOME = UNDER_20.filter((i) => i.where === "home");
const TITLE = `${UNDER_20.length} Cheap Date Ideas: Free & Under $20 (Random Picker)`;
const DESCRIPTION = `${UNDER_20.length} cheap date ideas — ${FREE.length} completely free, the rest under $20 for two. Draw a random cheap date with a plan, at home or out.`;
const SOCIAL = generatorSocial({ card: "cheap-date-ideas", title: TITLE, description: DESCRIPTION, alt: "Cheap date ideas — a free date idea ticket with a 3-step plan" });

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: ["cheap date ideas", "free date ideas", "cheap date ideas near me", "cheap date night ideas", "budget date ideas", "date ideas under $20"],
  alternates: { canonical: PATH, languages: hreflangAlternates(PATH) },
  openGraph: { title: TITLE, description: DESCRIPTION, url: `${SITE_URL}${PATH}`, siteName: "Random Topics", type: "website", images: SOCIAL.images },
  twitter: SOCIAL.twitter,
};

const FAQ = [
  {
    question: "What are free date ideas?",
    answer: `${FREE.length} ideas here cost nothing: a golden-hour walk, stargazing, a blanket fort movie night, a free museum day, a library book swap, a short hike, living-room karaoke, a board game night, volunteering together and writing a bucket list. Pick "Free" above.`,
  },
  {
    question: "What are cheap date ideas at home?",
    answer: `${AT_HOME.length} at-home ideas are under $20: a blind taste test, breakfast for dinner, a homemade pizza battle, a home spa night, a mocktail bar, a themed movie marathon or a memory jar. Pick "At home" to only see those.`,
  },
  {
    question: "How much should a cheap date cost?",
    answer: "Under $20 for two is a good line for a cheap date, and plenty of good ones are free. Every idea here shows a rough total for two in a mid-cost US city, so you know before you go.",
  },
  {
    question: "Is it OK to suggest a cheap date?",
    answer: "Yes — most people prefer it. In Tinder's Year in Swipe 2026 survey, 63% of singles said they prefer inexpensive or casual dates; Tinder calls 2027 the year of \"downsized dating\". A cheap date with a real plan says more than an expensive one without.",
  },
  {
    question: "What are cheap date ideas near me?",
    answer: "Search your city for free museum days, farmers markets, open mic nights, free summer concerts and minor-league games — those are cheap almost everywhere. The generator gives you the idea and the plan; your local listings give you the date and time.",
  },
];

export default function CheapDateIdeasPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="Cheap Date Ideas"
      heading={["Cheap Date", "Ideas"]}
      intro="Good dates don't need a big bill. Pick free or under $10 / $20 and get a random cheap date with a plan you can send."
      description={DESCRIPTION}
      updated="2026-12-01"
      faq={FAQ}
      compactHeroOnMobile
      related={[
        { href: "/date-night-generator", label: "Date night generator" },
        { href: "/random-food-generator", label: "Random food generator" },
        { href: "/topics/conversation-starters-for-couples", label: "Conversation starters for couples" },
      ]}
      inShort={
        <>
          {UNDER_20.length} cheap date ideas, all under $20 for two — {FREE.length} of them completely free. Filter by free, under $10 or under $20,
          at home / indoors / outdoors and couple, double or group, then draw a random one with a 3-step plan.
        </>
      }
      content={
        <>
          <DatingTrends focus="cheap" />

          <SectionTitle>{FREE.length} free date ideas</SectionTitle>
          <ul className="list-disc pl-5 space-y-1">
            {FREE.map((i) => (
              <li key={i.id}><strong className="text-[var(--text-primary)]">{i.title}</strong> — {i.pitch}</li>
            ))}
          </ul>

          <SectionTitle>Make a cheap date feel special</SectionTitle>
          <ul className="list-disc pl-5 space-y-1">
            <li><strong>Plan it.</strong> A time, a place and one small surprise beats a vague &quot;wanna hang?&quot;.</li>
            <li><strong>Add a rule.</strong> No phones, dress up, or a $5 bet — the <Link prefetch={false} href="/date-night-generator" className={linkClass}>date night generator</Link> rolls a twist for you.</li>
            <li><strong>Bring questions.</strong> Our <Link prefetch={false} href="/topics/conversation-starters-for-couples" className={linkClass}>conversation starters for couples</Link> turn a walk into a real talk.</li>
          </ul>

          <IdeaTable ideas={UNDER_20} title={`All ${UNDER_20.length} cheap date ideas (under $20)`} />
          <ClusterLinks path={PATH} />
        </>
      }
    >
      <DateIdeasGenerator pageId="cheap_date_ideas" preset={{ budget: "20" }} show={["budget", "where", "who"]} budgets={["free", "10", "20"]} initialId="stargaze" daily />
    </GeneratorPageShell>
  );
}
