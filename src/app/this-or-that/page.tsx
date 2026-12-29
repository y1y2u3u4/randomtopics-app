import NextGenerator from "@/components/NextGenerator";
import TryOneMoreBar from "@/components/TryOneMoreBar";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Breadcrumb from "@/components/Breadcrumb";
import PartyGenerator from "@/components/PartyGenerator";
import QuestionBank from "@/components/QuestionBank";
import PartyGameLinks from "@/components/PartyGameLinks";
import { PartyIllustration } from "@/components/CategoryIllustration";
import FaqSchema from "@/components/FaqSchema";
import Link from "next/link";
import KidsVersionSwitch from "@/components/KidsVersionSwitch";
import type { Metadata } from "next";
import { withSocial } from "@/lib/metadata/social";
import { hreflangAlternates } from "@/i18n/config";
import { THIS_OR_THAT } from "@/data/partyGames";
import KeepPlaying from "@/components/KeepPlaying";
import NextListLink from "@/components/NextListLink";
import HostPassEntry from "@/components/host/HostPassEntry";
import TryNext from "@/components/TryNext";
import ToolSidebar, { TOOL_DESKTOP_SHELL_CLASS } from "@/components/ToolSidebar";
import { THIS_OR_THAT_CATEGORIES } from "@/data/thisOrThatCategories";

export const metadata: Metadata = withSocial({
  title: { absolute: "This or That Questions: 182 Picks + a Random Generator, Free" },
  description:
    "Free This or That question generator: fun either/or prompts for parties, classrooms, road trips, and icebreakers. One click per question, no repeats — clean and party-safe. No signup.",
  keywords: [
    "this or that questions",
    "this or that generator",
    "this or that game",
    "this or that questions for couples",
    "fun this or that questions",
    "hard this or that questions",
  ],
  alternates: { canonical: "/this-or-that", languages: hreflangAlternates("/this-or-that") },
});

const FAQ_ITEMS = [
  {
    question: "What is the This or That game?",
    answer:
      "This or That is a fast-paced game where players pick between two options — coffee or tea, beach or mountains — and often explain why. It's a quick, low-pressure way to spark conversation and learn about a group.",
  },
  {
    question: "How do you play This or That?",
    answer:
      "Generate a prompt, have everyone answer at the same time (point, shout, or raise a hand), then let a few people defend their pick. In classrooms, use it as a 'stand on this side of the room' warm-up.",
  },
  {
    question: "Are these questions kid-friendly?",
    answer:
      "Yes — every prompt is clean and party-safe, suitable for classrooms, family game nights, and mixed company.",
  },
  {
    question: "How is This or That different from Would You Rather?",
    answer:
      "This or That uses quick, everyday either/or choices for fast rounds, while Would You Rather leans into bigger, funnier hypotheticals. Both are great icebreakers — pick This or That when you want speed.",
  },
  {
    question: "Can teachers use this in class?",
    answer:
      "Definitely. This or That works as a bell-ringer, an ESL speaking warm-up, and a 'four corners' movement activity where students physically choose a side and explain their reasoning.",
  },
];

export default function ThisOrThatPage() {
  return (
    <>
      <FaqSchema items={FAQ_ITEMS} />
      <Navbar />
      <main className="flex-1 mv-content mv-content-this-or-that">
        <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "This or That" }]} />
        <div className={TOOL_DESKTOP_SHELL_CLASS}>
          <div className="min-w-0 flex-1 xl:max-w-[calc(100%-332px)]">
            <KidsVersionSwitch general="/this-or-that" kids="/this-or-that/kids" active="general" />
            <PartyIllustration game="this-or-that" />
            <PartyGenerator
              questions={THIS_OR_THAT}
              title="This or That Questions"
              subtitle="38 classic either/or prompts — one click per question, no repeats until you've seen the whole deck."
              emoji="⚖️"
            />
            <TryOneMoreBar path="/this-or-that" />
            <NextGenerator path="/this-or-that" />
            <HostPassEntry generator="this-or-that" />
            <TryNext path="/this-or-that" />
            <PartyGameLinks currentPath="/this-or-that" />

            <article aria-label="This or That guide and FAQ" className="mv-article-body entry-content">
            <section className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
              <div className="glass-card p-8 sm:p-10">
                <h2 className="section-heading text-2xl sm:text-3xl mb-6 text-[var(--text-primary)]">
                  The Fastest Icebreaker There Is
                </h2>
                <div className="space-y-5 text-[var(--text-secondary)] text-[15px] leading-7">
              <p>
                <strong>This or That</strong> works because it demands an instant choice. There&apos;s no wrong
                answer and no long setup — just two options and a snap decision, which is exactly why it
                wakes up sleepy classrooms and warms up quiet parties. This generator deals from a curated
                deck of clean either/or prompts, one per click, with no repeats until the deck runs out.
              </p>
              <p>
                Played every choice? Keep the ritual going with a <Link prefetch={false} href="/question-of-the-day" className="text-[var(--neon-cyan)] hover:underline">QOTD</Link> that changes at midnight, or move to <Link prefetch={false} href="/charades" className="text-[var(--neon-cyan)] hover:underline">charades ideas</Link> sorted from easy to hard.
              </p>
              <p>
                More party games:{" "}
                <Link prefetch={false} href="/would-you-rather" className="text-[var(--neon-cyan)] hover:underline">Would You Rather</Link>,{" "}
                <Link prefetch={false} href="/truth-or-dare" className="text-[var(--neon-cyan)] hover:underline">Truth or Dare</Link>,{" "}
                <Link prefetch={false} href="/most-likely-to" className="text-[var(--neon-cyan)] hover:underline">Most Likely To</Link>, and{" "}
                <Link prefetch={false} href="/never-have-i-ever" className="text-[var(--neon-cyan)] hover:underline">Never Have I Ever</Link>.
              </p>
              <p>
                More versions:{" "}
                <Link prefetch={false} href="/this-or-that/couples" className="text-[var(--neon-cyan)] hover:underline">this or that questions for couples</Link>,{" "}
                <Link prefetch={false} href="/this-or-that/hard" className="text-[var(--neon-cyan)] hover:underline">hard this or that questions</Link>,{" "}
                <Link prefetch={false} href="/this-or-that/work" className="text-[var(--neon-cyan)] hover:underline">this or that questions for work</Link>,{" "}
                <Link prefetch={false} href="/this-or-that/kids" className="text-[var(--neon-cyan)] hover:underline">this or that for kids</Link>,{" "}
                <Link prefetch={false} href="/this-or-that/thanksgiving" className="text-[var(--neon-cyan)] hover:underline">Thanksgiving this or that</Link> and{" "}
                <Link prefetch={false} href="/this-or-that/christmas" className="text-[var(--neon-cyan)] hover:underline">Christmas this or that</Link>.
              </p>

              <h3 className="text-lg font-semibold text-[var(--text-primary)] pt-3" style={{ fontFamily: "var(--font-display)" }}>
                Frequently Asked Questions
              </h3>
              {FAQ_ITEMS.map((item) => (
                <div key={item.question}>
                  <h4 className="text-base font-semibold text-[var(--text-primary)] pt-2">{item.question}</h4>
                  <p>{item.answer}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="max-w-3xl mx-auto px-4 sm:px-6 pb-12">
          <div className="glass-card p-8 sm:p-10">
            <h2 className="text-xl sm:text-2xl font-bold text-[var(--text-primary)] mb-5" style={{ fontFamily: "var(--font-display)" }}>
              Five Ways to Play This or That
            </h2>
            <div className="space-y-4 text-[var(--text-secondary)] text-sm leading-relaxed">
              <p><strong className="text-[var(--text-primary)]">Rapid fire.</strong> Three-second shot clock, answer by pointing left or right, no explanations allowed. Run 15 questions in two minutes &mdash; the speed is what makes answers honest.</p>
              <p><strong className="text-[var(--text-primary)]">Four corners.</strong> The classroom classic: each wall is an option, students walk to their choice, then two volunteers per side defend it in one sentence. A bell-ringer that gets bodies moving.</p>
              <p><strong className="text-[var(--text-primary)]">Sort the room.</strong> After answering, players line up by how strongly they feel, lukewarm in the middle. Suddenly a two-option question has a whole spectrum of takes to argue about.</p>
              <p><strong className="text-[var(--text-primary)]">Couples predict.</strong> Write your answer down, then guess your partner&apos;s. A point per correct guess &mdash; low stakes, weirdly revealing.</p>
              <p><strong className="text-[var(--text-primary)]">Road trip mode.</strong> Passenger reads, everyone answers in seat order, driver breaks ties. The no-wrong-answers format is exactly what hour three of a drive needs.</p>
              <p className="text-xs text-[var(--text-muted)]">Facilitator tip: alternate easy comfort picks (coffee or tea) with genuinely hard ones &mdash; the rhythm keeps both kids and adults locked in.</p>
              <p>After the picks, share your favourites as a 3×3 grid: <Link prefetch={false} href="/my-9-albums" className="text-[var(--neon-cyan)] hover:underline">My 9 Albums</Link>, <Link prefetch={false} href="/games-that-shaped-me" className="text-[var(--neon-cyan)] hover:underline">Games That Shaped Me</Link>, <Link prefetch={false} href="/my-9-movies" className="text-[var(--neon-cyan)] hover:underline">My 9 Movies</Link>, <Link prefetch={false} href="/my-9-anime" className="text-[var(--neon-cyan)] hover:underline">My 9 Anime</Link>, <Link prefetch={false} href="/my-9-books" className="text-[var(--neon-cyan)] hover:underline">My 9 Books</Link> or the <Link prefetch={false} href="/my-9-grid" className="text-[var(--neon-cyan)] hover:underline">3x3 grid maker</Link>.</p>
            </div>
          </div>
        </section>
        <section id="by-category" className="max-w-3xl mx-auto px-4 sm:px-6 pb-12">
          <div className="glass-card p-8 sm:p-10">
            <h2 className="text-xl sm:text-2xl font-bold text-[var(--text-primary)] mb-3" style={{ fontFamily: "var(--font-display)" }}>
              This or That Game Questions by Category
            </h2>
            <p className="text-sm text-[var(--text-secondary)] mb-5">
              144 more picks sorted by theme, on top of the 38-card deck above. Pick a category that fits the room &mdash; kids and school sets for class, work for team meetings, food and travel for any group.
            </p>
            <nav aria-label="Categories" className="flex flex-wrap gap-2 mb-6">
              {THIS_OR_THAT_CATEGORIES.map((c) => (
                <a key={c.id} href={`#tot-${c.id}`} className="mode-chip"><span aria-hidden="true">{c.emoji}</span> {c.title}</a>
              ))}
            </nav>
            <div className="space-y-6">
              {THIS_OR_THAT_CATEGORIES.map((c) => (
                <div key={c.id} id={`tot-${c.id}`}>
                  <h3 className="text-lg font-semibold text-[var(--text-primary)] mb-2">{c.emoji} This or That Questions: {c.title}</h3>
                  <ol className="list-decimal pl-6 grid sm:grid-cols-2 gap-x-6 gap-y-1 text-sm text-[var(--text-secondary)]">
                    {c.questions.map((q) => <li key={q}>{q}</li>)}
                  </ol>
                </div>
              ))}
            </div>
            <p className="text-sm text-[var(--text-secondary)] mt-6">
              Want a themed deck instead? Try <Link prefetch={false} href="/this-or-that/couples" className="text-[var(--neon-cyan)] hover:underline">couples</Link>, <Link prefetch={false} href="/this-or-that/hard" className="text-[var(--neon-cyan)] hover:underline">hard</Link>, <Link prefetch={false} href="/this-or-that/work" className="text-[var(--neon-cyan)] hover:underline">work</Link>, <Link prefetch={false} href="/this-or-that/kids" className="text-[var(--neon-cyan)] hover:underline">kids</Link>, <Link prefetch={false} href="/this-or-that/thanksgiving" className="text-[var(--neon-cyan)] hover:underline">Thanksgiving</Link> or <Link prefetch={false} href="/this-or-that/christmas" className="text-[var(--neon-cyan)] hover:underline">Christmas</Link> This or That, or the bigger hypotheticals in <Link prefetch={false} href="/would-you-rather" className="text-[var(--neon-cyan)] hover:underline">Would You Rather</Link>.
            </p>
          </div>
        </section>
        <QuestionBank
          heading="All 38 This or That Questions"
          intro="The complete deck of quick either/or prompts &mdash; scan it, steal from it, or copy the whole list for your next session."
          questions={THIS_OR_THAT}
        />
            </article>

        <NextListLink path="/this-or-that" />
        <KeepPlaying path="/this-or-that" />
          </div>
          <ToolSidebar path="/this-or-that" />
        </div>
      </main>
      <Footer />
    </>
  );
}
