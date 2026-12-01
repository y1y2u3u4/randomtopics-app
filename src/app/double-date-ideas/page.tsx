import type { Metadata } from "next";
import Link from "next/link";
import GeneratorPageShell, { SectionTitle, linkClass } from "@/components/generators/GeneratorPageShell";
import DateIdeasGenerator from "@/components/generators/DateIdeasGenerator";
import { ClusterLinks, DatingTrends, IdeaTable } from "@/components/generators/DateCluster";
import { DEFAULT_FILTERS, filterIdeas } from "@/lib/generators/dateIdeas";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/double-date-ideas";
const IDEAS = filterIdeas({ ...DEFAULT_FILTERS, who: "double" });
const COMPETITIVE = IDEAS.filter((i) => i.vibes.includes("competitive"));
const TITLE = `${IDEAS.length} Double Date Ideas (Fun, Cheap + Random Picker)`;
const DESCRIPTION = `${IDEAS.length} double date ideas for two couples — couples-vs-couples games, cheap nights in and big days out. Get a random pick with a plan that splits the jobs between both couples.`;
const SOCIAL = generatorSocial({ card: "double-date-ideas", title: TITLE, description: DESCRIPTION, alt: "Double date ideas — a date ticket with the plan split between Couple A and Couple B" });

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: ["double date ideas", "fun double date ideas", "cheap double date ideas", "double date ideas at home", "double date games", "couples vs couples games"],
  alternates: { canonical: PATH, languages: hreflangAlternates(PATH) },
  openGraph: { title: TITLE, description: DESCRIPTION, url: `${SITE_URL}${PATH}`, siteName: "Random Topics", type: "website", images: SOCIAL.images },
  twitter: SOCIAL.twitter,
};

const FAQ = [
  {
    question: "What are fun double date ideas?",
    answer: "The best double dates give both couples something to do together, so nobody's stuck making small talk: escape rooms, bowling with dares, a couples cook-off, game show night, mini golf, go-karts or a progressive dinner where each couple hosts one course.",
  },
  {
    question: "What are cheap double date ideas?",
    answer: "Game show night at home, a themed potluck, beach volleyball, a city scavenger hunt or a free concert in the park all cost under $20 per couple. Set the budget to \"Under $20\" or \"Free\" above to only see those.",
  },
  {
    question: "What double date ideas work at home?",
    answer: "Murder mystery dinner, couples cook-off, game show night, a themed potluck, a progressive dinner across both homes, living-room karaoke or a co-op video game tournament. Pick \"At home\" in the filters.",
  },
  {
    question: "How do you split the planning on a double date?",
    answer: "The plan on each idea is split between Couple A and Couple B, so both couples own a step — one books, one brings snacks, and so on. Press \"Send the plan\" to drop it straight into your group chat.",
  },
  {
    question: "Are double dates good for a first date?",
    answer: "They can take the pressure off. In Tinder's 2026 Year in Swipe survey, 59% of singles said they'd been on a double date in the past year and 48% had brought a friend along on a first date. Pick something with built-in activity, like mini golf or trivia, so conversation flows.",
  },
];

export default function DoubleDateIdeasPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="Double Date Ideas"
      heading={["Double Date", "Ideas"]}
      intro="Two couples, one plan. Get a random double date idea with the jobs split between both couples — then send it to the group chat."
      description={DESCRIPTION}
      updated="2026-12-01"
      faq={FAQ}
      compactHeroOnMobile
      related={[
        { href: "/group-date-ideas", label: "Group date ideas" },
        { href: "/topics/couples-game-night-questions", label: "Couples game night questions" },
        { href: "/this-or-that/couples", label: "This or That for couples" },
      ]}
      inShort={
        <>
          {IDEAS.length} double date ideas — {COMPETITIVE.length} of them couples-vs-couples games like escape rooms, bowling with dares and a couples
          cook-off — filterable by budget, at home / indoors / outdoors and vibe. Each random pick comes with a 3-step plan split between Couple A and Couple B.
        </>
      }
      content={
        <>
          <DatingTrends focus="group" />
          <p>
            Double dates are having a moment: friends are part of dating again. A double date gives a new couple a safety net and an old couple something new to do.
          </p>

          <SectionTitle>Couples-vs-couples double date ideas</SectionTitle>
          <ul className="list-disc pl-5 space-y-1">
            {COMPETITIVE.slice(0, 12).map((i) => (
              <li key={i.id}><strong className="text-[var(--text-primary)]">{i.title}</strong> — {i.pitch}</li>
            ))}
          </ul>
          <p>
            Want a bigger crew? Try the <Link prefetch={false} href="/group-date-ideas" className={linkClass}>group date ideas</Link>. Keeping it cheap? See the{" "}
            <Link prefetch={false} href="/cheap-date-ideas" className={linkClass}>cheap date ideas</Link>. Need table talk between rounds? Grab some{" "}
            <Link prefetch={false} href="/topics/couples-game-night-questions" className={linkClass}>couples game night questions</Link>.
          </p>

          <IdeaTable ideas={IDEAS} title={`All ${IDEAS.length} double date ideas`} />
          <ClusterLinks path={PATH} />
        </>
      }
    >
      <DateIdeasGenerator pageId="double_date_ideas" preset={{ who: "double" }} show={["budget", "where", "vibe"]} initialId="cooking-competition" ticketLabel="Admit four" />
    </GeneratorPageShell>
  );
}
