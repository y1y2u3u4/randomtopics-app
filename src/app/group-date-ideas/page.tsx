import type { Metadata } from "next";
import Link from "next/link";
import GeneratorPageShell, { SectionTitle, linkClass } from "@/components/generators/GeneratorPageShell";
import DateIdeasGenerator from "@/components/generators/DateIdeasGenerator";
import { ClusterLinks, DatingTrends, IdeaTable } from "@/components/generators/DateCluster";
import { DEFAULT_FILTERS, filterIdeas } from "@/lib/generators/dateIdeas";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/group-date-ideas";
const IDEAS = filterIdeas({ ...DEFAULT_FILTERS, who: "group" });
const TEENS = filterIdeas({ ...DEFAULT_FILTERS, who: "group", crowd: "teens" });
const TITLE = "Group Date Ideas for Adults & Teens (Random Picker)";
const DESCRIPTION = `${IDEAS.length} group date ideas for adults and teens — cheap, at home or out. Pick a random group date and split the plan between everyone so it actually happens.`;
const SOCIAL = generatorSocial({ card: "group-date-ideas", title: TITLE, description: DESCRIPTION, alt: "Group date ideas — a date ticket with the plan split between friends" });

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: ["group date ideas", "group date ideas for adults", "group date ideas for teens", "cheap group date ideas", "group date ideas at home", "friend group date ideas"],
  alternates: { canonical: PATH, languages: hreflangAlternates(PATH) },
  openGraph: { title: TITLE, description: DESCRIPTION, url: `${SITE_URL}${PATH}`, siteName: "Random Topics", type: "website", images: SOCIAL.images },
  twitter: SOCIAL.twitter,
};

const FAQ = [
  {
    question: "What are good group date ideas for adults?",
    answer: "Pub trivia, an escape room, a murder mystery dinner, axe throwing, a brewery tour, a cabin weekend, private karaoke or a pontoon boat afternoon. Leave the crowd on \"Adults\" to include ideas with bars and drinks.",
  },
  {
    question: "What are good group date ideas for teens?",
    answer: `Switch the crowd to "Teens" and the generator drops anything with bars or alcohol, leaving ${TEENS.length} ideas: bowling, laser tag, mini golf, a trampoline park, a themed potluck, a movie marathon, a city scavenger hunt, a mocktail bar or a beach day.`,
  },
  {
    question: "What are cheap group date ideas?",
    answer: "A themed potluck, game show night, backyard couples Olympics, a city scavenger hunt, a sing-along movie night or a free concert in the park all cost under $20 per couple. Set the budget to \"Under $20\".",
  },
  {
    question: "How do you plan a group date without one person doing everything?",
    answer: "Pick the group size and each step of the plan is assigned to a different person. Hit \"Send the plan\" and the whole group sees who's booking, who's bringing what and when.",
  },
  {
    question: "Are group dates a real trend?",
    answer: "Yes. In Tinder's Year in Swipe 2026 survey of 4,000 singles, 63% had introduced a match to their friend group and 48% had brought a friend on a first date. Tinder even added Group Hangouts so friend groups can match with other friend groups.",
  },
];

export default function GroupDateIdeasPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="Group Date Ideas"
      heading={["Group Date", "Ideas"]}
      intro="Friends included. Pick adults or teens, set a budget, and get a random group date with the plan split between everyone."
      description={DESCRIPTION}
      updated="2026-12-01"
      faq={FAQ}
      compactHeroOnMobile
      related={[
        { href: "/double-date-ideas", label: "Double date ideas" },
        { href: "/most-likely-to", label: "Most Likely To questions" },
        { href: "/trivia-questions", label: "Trivia questions" },
        { href: "/friends-wrapped", label: "Friends Wrapped ideas" },
      ]}
      inShort={
        <>
          {IDEAS.length} group date ideas for adults and teens ({TEENS.length} teen-friendly, no bars), filterable by budget, at home / indoors /
          outdoors and vibe. Choose how many people are coming and every step of the plan is assigned to someone, so the group date doesn&apos;t die in the chat.
        </>
      }
      content={
        <>
          <DatingTrends focus="group" />

          <SectionTitle>Group date ideas for teens</SectionTitle>
          <p>
            Everything below works for under-21s — no bars, no tastings. Switch the crowd to &quot;Teens&quot; above to only draw from these:
          </p>
          <ul className="list-disc pl-5 space-y-1">
            {TEENS.filter((i) => i.usd <= 40).slice(0, 12).map((i) => (
              <li key={i.id}><strong className="text-[var(--text-primary)]">{i.title}</strong> — {i.pitch}</li>
            ))}
          </ul>

          <SectionTitle>Make it a game</SectionTitle>
          <p>
            Groups bond fastest over a bit of competition. Bring{" "}
            <Link prefetch={false} href="/trivia-questions" className={linkClass}>trivia questions</Link> to a potluck,{" "}
            <Link prefetch={false} href="/most-likely-to" className={linkClass}>Most Likely To</Link> to a campfire,{" "}
            <Link prefetch={false} href="/charades" className={linkClass}>charades</Link> to a cabin weekend, or recap your favorite hangouts with{" "}
            <Link prefetch={false} href="/friends-wrapped" className={linkClass}>Friends Wrapped ideas</Link>.
          </p>

          <IdeaTable ideas={IDEAS} title={`All ${IDEAS.length} group date ideas`} />
          <ClusterLinks path={PATH} />
        </>
      }
    >
      <DateIdeasGenerator pageId="group_date_ideas" preset={{ who: "group" }} show={["crowd", "budget", "where", "vibe"]} groupSizes={[3, 4, 6, 8]} initialId="scavenger-hunt-city" ticketLabel="Admit the crew" />
    </GeneratorPageShell>
  );
}
