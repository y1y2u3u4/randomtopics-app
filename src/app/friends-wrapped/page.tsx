import type { Metadata } from "next";
import Link from "next/link";
import GeneratorPageShell, { SectionTitle, linkClass } from "@/components/generators/GeneratorPageShell";
import WrappedMakerCta from "@/components/generators/WrappedMakerCta";
import { AWARDS, CATEGORIES, PERSONALITIES, QUESTIONS, SUGGESTIONS } from "@/data/generators/friendsWrapped";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/friends-wrapped";
const IDEA_COUNT = CATEGORIES.length + AWARDS.length + PERSONALITIES.length + QUESTIONS.length;
const TITLE = "Friends Wrapped Ideas: Awards, Categories & Questions to Ask";
const DESCRIPTION = `${IDEA_COUNT} Friends Wrapped ideas: what to put on each slide, ${AWARDS.length} funny awards for your friends, friend group personalities and ${QUESTIONS.length} questions to ask the group chat — plus example cards.`;
const SOCIAL = generatorSocial({ card: "friends-wrapped", title: TITLE, description: DESCRIPTION, alt: "Friends Wrapped ideas — example year-in-review cards for a friend group" });

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: ["friends wrapped ideas", "friends wrapped", "friends wrapped categories", "friend group awards", "friendship wrapped questions", "wrapped for friends ideas", "best friend wrapped ideas"],
  alternates: { canonical: PATH, languages: hreflangAlternates(PATH) },
  openGraph: { title: TITLE, description: DESCRIPTION, url: `${SITE_URL}${PATH}`, siteName: "Random Topics", type: "website", images: SOCIAL.images },
  twitter: SOCIAL.twitter,
};

const IMG = "/generators/friends-wrapped";
const DECK = [
  ["college-cover", "Cover card"], ["college-numbers", "By the numbers card"], ["college-awards", "Awards card"], ["college-joke", "Song and inside joke card"],
  ["college-year", "Moment of the year card"], ["college-personality", "Friend group personality card"], ["college-summary", "Summary card"],
] as const;
const EXAMPLES = [
  { src: "college-summary", label: "College roommates", note: "4 friends · cozy nights in" },
  { src: "bestie-summary", label: "Best friends", note: "2 names = a best-friend Wrapped" },
  { src: "squad-summary", label: "Big friend group", note: "6 friends · chaotic plans" },
];

const FAQ = [
  {
    question: "What should I put in a Friends Wrapped?",
    answer: "The classic set is: a cover with everyone's names, your numbers (hangouts and group chat messages), your top spot, an award for each friend, the song and inside joke of the year, the moment of the year, your friend group personality, a goal for next year and one summary card. You don't need exact numbers — a confident guess is part of the joke.",
  },
  {
    question: "What are good Friends Wrapped awards?",
    answer: `Pick awards everyone will recognise instantly: Always Fashionably Late, Group Therapist, Group Chat Ghost, Aux Cord Royalty, Designated Photographer, Agent of Chaos, Group Mom and Main Character. The list above has ${AWARDS.length} with a one-line roast for each — give every friend exactly one so nobody is left out.`,
  },
  {
    question: "How do I get my friends to help fill it in?",
    answer: `Paste a few of the ${QUESTIONS.length} questions above into the group chat — "What song will always remind you of us this year?" and "What's the inside joke you could never explain?" get the most replies. Collect the answers, then drop them into the maker.`,
  },
  {
    question: "Can I make one for just my best friend?",
    answer: "Yes. Use the same categories with two names and change the wording: \"Our year as best friends\", \"Messages between us\" and \"The duo\" on the summary card. Best-friend awards work best when they're about the two of you (e.g. who's the planner and who's always late).",
  },
  {
    question: "Where do I make the actual cards?",
    answer: "Use the Friends Wrapped maker linked on this page: type your friends, numbers and highlights and it turns them into story cards you can save and post. This page is the idea list for planning what goes on them.",
  },
];

export default function FriendsWrappedIdeasPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="Friends Wrapped Ideas"
      heading={["Friends Wrapped", "Ideas"]}
      intro="What to put on every slide, funny awards for each friend and questions to ask the group chat — then make your cards in one click."
      description={DESCRIPTION}
      updated="2026-12-02"
      faq={FAQ}
      compactHeroOnMobile
      related={[
        { href: "/2027-bingo-card", label: "2027 bingo card template (goals)" },
        { href: "/2027-prediction-generator", label: "2027 prediction generator" },
        { href: "/new-year-trivia-generator", label: "New Year trivia generator" },
        { href: "/oscar-ballot", label: "2027 Oscar ballot & party scoreboard" },
        { href: "/most-likely-to", label: "Most likely to questions" },
        { href: "/topics/random-questions-to-ask-friends", label: "Questions to ask friends" },
        { href: "/group-date-ideas", label: "Group hangout ideas" },
      ]}
      inShort={
        <>
          A Friends Wrapped is a year-in-review for your friend group in the style of December&apos;s music Wrapped recaps. The usual slides are a cover,
          your numbers (hangouts and messages), top spot, an award for each friend, song and inside joke of the year, moment of the year, friend group
          personality, next year&apos;s goal and a summary card. Below: {CATEGORIES.length} slide ideas, {AWARDS.length} awards, {PERSONALITIES.length} friend
          group personalities and {QUESTIONS.length} questions to ask — plus a maker that turns them into story cards.
        </>
      }
      content={
        <>
          <SectionTitle>{CATEGORIES.length} Friends Wrapped categories (slide by slide)</SectionTitle>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="text-left text-[var(--text-muted)]"><th className="py-2 pr-3">Slide</th><th className="py-2 pr-3">What goes on it</th><th className="py-2">Example</th></tr>
              </thead>
              <tbody className="[&_td]:py-2 [&_td]:pr-3 [&_tr]:border-t [&_tr]:border-white/10">
                {CATEGORIES.map((c) => (
                  <tr key={c.name}><td className="whitespace-nowrap">{c.emoji} {c.name}</td><td>{c.what}</td><td className="text-[var(--text-secondary)]">{c.example}</td></tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>{AWARDS.length} funny awards for your friends</SectionTitle>
          <ul className="grid sm:grid-cols-2 gap-2 not-prose">
            {AWARDS.map((a) => (
              <li key={a.id} className="rounded-xl border border-white/10 bg-black/20 px-3 py-2">
                <span className="font-semibold text-[var(--text-primary)]">{a.emoji} {a.title}</span>
                <span className="block text-xs text-[var(--text-muted)]">{a.line}</span>
              </li>
            ))}
          </ul>

          <SectionTitle>{QUESTIONS.length} questions to ask the group chat</SectionTitle>
          <ol className="list-decimal pl-5 space-y-1">
            {QUESTIONS.map((q) => <li key={q}>{q}</li>)}
          </ol>

          <SectionTitle>{PERSONALITIES.length} friend group personalities</SectionTitle>
          <ul className="space-y-1.5">
            {PERSONALITIES.map((p) => <li key={p.id}><strong>{p.emoji} {p.name}</strong> — {p.blurb}</li>)}
          </ul>

          <SectionTitle>Inside joke, moment and goal ideas</SectionTitle>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <tbody className="[&_td]:py-2 [&_td]:pr-3 [&_tr]:border-t [&_tr]:border-white/10">
                <tr><td className="whitespace-nowrap font-semibold">😂 Inside jokes</td><td>{SUGGESTIONS.joke.join(" · ")}</td></tr>
                <tr><td className="whitespace-nowrap font-semibold">✨ Moments</td><td>{SUGGESTIONS.moment.join(" · ")}</td></tr>
                <tr><td className="whitespace-nowrap font-semibold">📍 Top spots</td><td>{SUGGESTIONS.spot.join(" · ")}</td></tr>
                <tr><td className="whitespace-nowrap font-semibold">🎯 Next year</td><td>{SUGGESTIONS.goal.join(" · ")}</td></tr>
              </tbody>
            </table>
          </div>

          <SectionTitle>Examples</SectionTitle>
          <div className="grid grid-cols-3 gap-3 sm:gap-5 not-prose">
            {EXAMPLES.map((e) => (
              <figure key={e.src}>
                {/* eslint-disable-next-line @next/next/no-img-element -- static story-card examples, fixed size */}
                <img src={`${IMG}/${e.src}.webp`} alt={`${e.label} Friends Wrapped summary card example`} width={540} height={960} loading="lazy" className="w-full h-auto rounded-2xl" />
                <figcaption className="mt-1.5 text-sm"><span className="font-semibold text-[var(--text-primary)]">{e.label}</span><span className="block text-xs text-[var(--text-muted)]">{e.note}</span></figcaption>
              </figure>
            ))}
          </div>
          <div className="mt-6 text-center"><WrappedMakerCta placement="examples" label="Make yours →" /></div>

          <p>
            More for your next hangout:{" "}
            <Link prefetch={false} href="/most-likely-to" className={linkClass}>most likely to questions</Link>,{" "}
            <Link prefetch={false} href="/topics/random-questions-to-ask-friends" className={linkClass}>random questions to ask friends</Link> and{" "}
            <Link prefetch={false} href="/group-date-ideas" className={linkClass}>group hangout ideas</Link>. Planning the new year with your group too? Build a{" "}
            <Link prefetch={false} href="/2027-bingo-card" className={linkClass}>2027 bingo card</Link>, seal a{" "}
            <Link prefetch={false} href="/2027-prediction-generator" className={linkClass}>2027 prediction time capsule</Link>, or host{" "}
            <Link prefetch={false} href="/new-year-trivia-generator" className={linkClass}>New Year trivia</Link>. Doing a music recap too? Make a{" "}
            <Link prefetch={false} href="/my-9-albums" className={linkClass}>My 9 albums grid</Link>.
          </p>
          <p className="text-xs text-[var(--text-muted)]">Friends Wrapped is an independent idea, not affiliated with or endorsed by Spotify.</p>
        </>
      }
    >
      <section id="tool" className="max-w-4xl mx-auto px-4 sm:px-6 scroll-mt-20">
        <div className="glass-card p-4 sm:p-6">
          <div className="flex gap-3 overflow-x-auto pb-2 snap-x" aria-label="Example Friends Wrapped story cards">
            {DECK.map(([src, alt], i) => (
              // eslint-disable-next-line @next/next/no-img-element -- static story-card examples, fixed size
              <img key={src} src={`${IMG}/${src}.webp`} alt={`Friends Wrapped example — ${alt}`} width={540} height={960}
                loading={i < 3 ? "eager" : "lazy"} fetchPriority={i === 0 ? "high" : undefined}
                className="snap-start shrink-0 w-[42%] sm:w-[23%] h-auto rounded-2xl shadow-lg shadow-black/30" />
            ))}
          </div>
          <div className="mt-4 flex flex-col sm:flex-row items-center gap-3 sm:justify-between">
            <p className="text-sm text-[var(--text-secondary)] text-center sm:text-left">Example deck: 7 story cards with an award for every friend</p>
            <WrappedMakerCta placement="hero" />
          </div>
        </div>
      </section>
    </GeneratorPageShell>
  );
}
