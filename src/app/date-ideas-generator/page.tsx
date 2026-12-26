import type { Metadata } from "next";
import Link from "next/link";
import GeneratorPageShell, { SectionTitle, linkClass } from "@/components/generators/GeneratorPageShell";
import DateIdeasGenerator from "@/components/generators/DateIdeasGenerator";
import { ClusterLinks, DatingTrends, IDEA_COUNT, IdeaTable } from "@/components/generators/DateCluster";
import { DATE_IDEAS } from "@/data/generators/dateIdeas";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/date-ideas-generator";
const TITLE = `Date Ideas Generator: ${IDEA_COUNT} Random Date Ideas by Budget`;
const DESCRIPTION = `Free date ideas generator: filter ${IDEA_COUNT} date ideas by budget, indoor or outdoor, couple, double or group, then get a step-by-step plan you can send to your date. New date idea every day.`;
const SOCIAL = generatorSocial({ card: "date-ideas-generator", title: TITLE, description: DESCRIPTION, alt: "Date ideas generator — a date idea ticket with cost, place and a 3-step plan" });

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: ["date ideas generator", "date idea generator", "random date ideas", "date idea generator ai", "date night ideas", "what should we do on a date"],
  alternates: { canonical: PATH, languages: hreflangAlternates(PATH) },
  openGraph: { title: TITLE, description: DESCRIPTION, url: `${SITE_URL}${PATH}`, siteName: "Random Topics", type: "website", images: SOCIAL.images },
  twitter: SOCIAL.twitter,
};

const FAQ = [
  {
    question: "How does the date ideas generator work?",
    answer: `Pick a budget, where you want to go (at home, indoors or outdoors), who's coming (just the two of you, a double date or a group) and a vibe — or leave everything open — then press "Give me a date idea". It draws from ${IDEA_COUNT} hand-written date ideas without repeating until you've seen every match, and each idea comes with a rough cost and a 3-step plan.`,
  },
  {
    question: "Is this an AI date idea generator?",
    answer: "No chatbot is involved. Every idea was written and priced by a person, so you won't get dates that don't exist or cost ten times what they say. The randomness is in which idea you get; the filters make sure it fits your budget and plans.",
  },
  {
    question: "How much do the dates cost?",
    answer: "Each idea shows a rough total for two people in a mid-cost US city: Free, Under $10, Under $20, about $40, or $100+ for splurges. Double and group dates are priced per couple. Prices vary by city, so treat them as a guide — the filters are there to keep you inside your budget.",
  },
  {
    question: "Can I send the date idea to my partner?",
    answer: "Yes. \"Send the plan\" opens your phone's share sheet (or copies the text on a computer) with the idea, the cost and the steps. \"Save card\" makes a 1080×1350 image for Instagram stories or a group chat, and \"Copy link\" shares the exact idea.",
  },
  {
    question: "What is the date idea of the day?",
    answer: "One idea is picked for everyone each day (it changes at midnight UTC). It's handy if you're stuck in a loop of saying \"I don't know, what do you want to do?\" — just agree to do today's.",
  },
  {
    question: "What are good first date ideas?",
    answer: "Short, cheap and easy to leave: a golden-hour walk, mini golf, a library book swap, a farmers market or a museum's free evening. Filter by \"Under $20\" and the Competitive or Foodie vibe, and pair it with our first date conversation topics so you never run out of things to say.",
  },
];

export default function DateIdeasGeneratorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="Date Ideas Generator"
      heading={["Date Ideas", "Generator"]}
      intro="Can't decide what to do? Set a budget and a vibe, get a random date idea with a 3-step plan, and send it to your date."
      description={DESCRIPTION}
      updated="2026-12-01"
      faq={FAQ}
      compactHeroOnMobile
      related={[
        { href: "/will-you-be-my-valentine", label: "Will you be my Valentine? Link maker" },
        { href: "/date-night-generator", label: "Date night generator" },
        { href: "/random-dessert-generator", label: "Random dessert generator" },
        { href: "/random-cocktail-generator", label: "Random cocktail generator" },
        { href: "/topics/first-date-conversation-topics", label: "First date conversation topics" },
        { href: "/couples-daily-question", label: "Couples daily question" },
      ]}
      inShort={
        <>
          This free date ideas generator picks a random date from {IDEA_COUNT} hand-written ideas, filtered by budget (free to splurge), at home /
          indoors / outdoors, couple, double or group date, and vibe. Every idea has a rough cost and a 3-step plan you can send to your date or save
          as a card. A new date idea of the day is picked every day.
        </>
      }
      content={
        <>
          <SectionTitle>How to use it</SectionTitle>
          <ol className="list-decimal pl-5 space-y-1">
            <li><strong>Set the limits</strong> — budget, where and who. Leave a row on &quot;Any&quot; if you don&apos;t care.</li>
            <li><strong>Draw</strong> — press the button (or Space) until something makes you both say yes. No repeats until you&apos;ve seen every match.</li>
            <li><strong>Keep the good ones</strong> — tap ♡ Keep to build a shortlist, then let your date pick one.</li>
            <li><strong>Send the plan</strong> — the steps go straight to your chat, so the date actually happens.</li>
          </ol>

          <DatingTrends focus="all" />
          <p>
            That&apos;s why every idea here comes with a cost and a plan, and why you can filter for{" "}
            <Link prefetch={false} href="/cheap-date-ideas" className={linkClass}>cheap date ideas</Link>,{" "}
            <Link prefetch={false} href="/double-date-ideas" className={linkClass}>double date ideas</Link> and{" "}
            <Link prefetch={false} href="/group-date-ideas" className={linkClass}>group date ideas</Link>. Planning a night in? The{" "}
            <Link prefetch={false} href="/date-night-generator" className={linkClass}>date night generator</Link> rolls an activity, a food and a twist.
          </p>

          <IdeaTable ideas={DATE_IDEAS} title={`All ${IDEA_COUNT} date ideas`} />
          <ClusterLinks path={PATH} />
        </>
      }
    >
      <DateIdeasGenerator pageId="date_ideas_generator" show={["budget", "where", "who", "vibe"]} initialId="sunset-walk" daily />
    </GeneratorPageShell>
  );
}
