import NextGenerator from "@/components/NextGenerator";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Breadcrumb from "@/components/Breadcrumb";
import WheelGenerator from "@/components/WheelGenerator";
import FaqSchema from "@/components/FaqSchema";
import FactTable from "@/components/FactTable";
import Link from "next/link";
import type { Metadata } from "next";
import { withSocial } from "@/lib/metadata/social";
import { hreflangAlternates } from "@/i18n/config";
import { PartyIllustration } from "@/components/CategoryIllustration";
import { CATEGORIES } from "@/data/types";
import { topics } from "@/data/topics";
import KeepPlaying from "@/components/KeepPlaying";
import TryNext from "@/components/TryNext";
import ToolSidebar, { TOOL_DESKTOP_SHELL_CLASS } from "@/components/ToolSidebar";
import RosterWheel from "@/components/subs/RosterWheel";
import LazyCustomWheel from "@/components/wheel/LazyCustomWheel";
import WheelFamilyLinks from "@/components/wheel/WheelFamilyLinks";

export const metadata: Metadata = withSocial({
  title: "Spin the Wheel — Random Topic Wheel Generator, Free & No Signup",
  description:
    "Spin the wheel to get a random topic. A free random topic wheel across 16 categories — perfect for conversations, classroom warm-ups, debates and icebreakers. One click, instant result, no signup.",
  keywords: [
    "spin the wheel",
    "random topic wheel",
    "wheel of topics",
    "spinner wheel generator",
    "random wheel picker",
    "topic wheel generator",
  ],
  alternates: { canonical: "/spin-the-wheel", languages: hreflangAlternates("/spin-the-wheel") },
});

const FAQ_ITEMS = [
  {
    question: "What is the topic wheel?",
    answer:
      "The topic wheel is a free random picker that spins across 16 topic categories — from science and technology to food, relationships, and weird-and-fun. When the wheel stops, it hands you a real topic from that category, complete with talking points you can dive into right away.",
  },
  {
    question: "Is the wheel really random?",
    answer:
      "Yes. Every spin selects a category with equal probability, then picks a fresh topic from that category's curated database at random. There is no weighting and no signup — just spin and go.",
  },
  {
    question: "What can I use the topic wheel for?",
    answer:
      "It works as a conversation starter at parties and dinners, a bell-ringer or discussion prompt in classrooms, a warm-up for Toastmasters and public-speaking practice, and a tie-breaker whenever a group can't decide what to talk about.",
  },
  {
    question: "How is the wheel different from the topic generator?",
    answer:
      "Same database, different feel. The wheel adds a spin-and-reveal moment that groups love, while the classic generator lets you filter by mode, category, and depth and pull several topics at once. Use the wheel for fun and surprise, the generator for control.",
  },
  {
    question: "Do I need to download anything or create an account?",
    answer:
      "No. The topic wheel runs entirely in your browser, it is completely free, and it never asks you to sign up or install anything.",
  },
];

export default function SpinTheWheelPage() {
  return (
    <>
      <FaqSchema items={FAQ_ITEMS} />
      <Navbar />
      <main className="flex-1 mv-content mv-content-spin-the-wheel">
        <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Spin the Wheel" }]} />
        <div className={TOOL_DESKTOP_SHELL_CLASS}>
          <div className="min-w-0 flex-1 xl:max-w-[calc(100%-332px)]">
            {/* Decorative banner; dropped on short screens so the Spin button stays in the first screen. */}
            <div className="[@media(max-height:900px)]:hidden">
              <PartyIllustration game="spin-the-wheel" />
            </div>
            <WheelGenerator
              title="Spin the Wheel"
              subtitle="Spin the random topic wheel across 16 categories — one click, one topic, endless combinations."
              directAnswer={`Spin the wheel to land on a random topic from ${CATEGORIES.length} categories, from science and technology to food, travel, history, and the weird. Each result is a full prompt with talking points, not just a word, drawn from ${topics.length} curated topics, so you can start a conversation, a debate, a class warm-up, or a writing exercise right away. Free, with no signup.`}
            />
            <NextGenerator path="/spin-the-wheel" />
            <TryNext path="/spin-the-wheel" />
            <RosterWheel />

            <article aria-label="Spin the Wheel guide and FAQ" className="mv-article-body entry-content">
              <FactTable
                heading="Spin the wheel or use the topic generator?"
                columns={["", "Spin the wheel", "Random topic generator"]}
                rows={[
                  ["How you pick", "One spin, one topic, chosen by chance", "Filter by mode, category, and depth"],
                  ["Topics per click", "One", "Several at once"],
                  ["Best for", "Groups, parties, classrooms on a screen", "Planning a lesson, debate, or speech practice"],
                  ["Start here", "The wheel above", <Link prefetch={false} key="g" href="/" className="text-[var(--neon-cyan)] hover:underline">Random topic generator</Link>],
                ]}
              />

              {/* SEO Content */}
              <section className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
                <div className="glass-card p-8 sm:p-10">
                  <h2 className="section-heading text-2xl sm:text-3xl mb-6 text-[var(--text-primary)]">
                    A Random Topic Wheel That Actually Gives You Something to Say
                  </h2>
                  <div className="space-y-5 text-[var(--text-secondary)] text-[15px] leading-7">
              <p>
                Most <strong>spin-the-wheel</strong> tools stop at a word or a name. This one lands on a
                full <strong>random topic</strong> — a real prompt with built-in talking points — so the moment
                the wheel stops, you already know what to discuss, write about, or debate. Sixteen categories
                sit on the wheel, from science and technology to food and travel, relationships, history, and the
                gloriously weird. Give it a spin and let chance break the deadlock.
              </p>
              <p>
                Want one shared prompt instead of a spin? The <Link prefetch={false} href="/question-of-the-day" className="text-[var(--neon-cyan)] hover:underline">question of the day</Link> gives everyone the same question each day, and the <Link prefetch={false} href="/charades" className="text-[var(--neon-cyan)] hover:underline">charades word generator</Link> deals a word to act out. Want to spin your own names or choices instead? Try the <Link prefetch={false} href="/picker-wheel" className="text-[var(--neon-cyan)] hover:underline">picker wheel</Link>.
              </p>
              <p>
                The wheel is the playful cousin of our{" "}
                <Link prefetch={false} href="/" className="text-[var(--neon-cyan)] hover:underline">
                  random topic generator
                </Link>
                . Both draw from the same curated database of 500+ topics, but the wheel adds the spin-and-reveal
                suspense that groups love. Want more control instead of chance? The generator lets you filter by
                mode, category, and depth, and pull several topics at once.
              </p>

              <h3
                className="text-lg font-semibold text-[var(--text-primary)] pt-3"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Ways to Use the Topic Wheel
              </h3>
              <ul className="space-y-2 list-disc pl-5">
                <li>
                  <strong>Parties &amp; dinners:</strong> spin whenever the conversation stalls — the surprise
                  factor does the heavy lifting.
                </li>
                <li>
                  <strong>Classrooms:</strong> use it as a bell-ringer or discussion warm-up. Pair it with the{" "}
                  <Link prefetch={false} href="/debate/middle-school" className="text-[var(--neon-cyan)] hover:underline">
                    middle school debate generator
                  </Link>{" "}
                  for a quick persuasive-writing seed.
                </li>
                <li>
                  <strong>Public speaking:</strong> spin, take 30 seconds, and give a two-minute impromptu talk —
                  great for{" "}
                  <Link prefetch={false} href="/table-topics-generator" className="text-[var(--neon-cyan)] hover:underline">
                    Toastmasters Table Topics
                  </Link>{" "}
                  practice.
                </li>
                <li>
                  <strong>Icebreakers:</strong> let each person spin once and answer whatever the wheel gives them.
                </li>
              </ul>

              <h3
                className="text-lg font-semibold text-[var(--text-primary)] pt-3"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Need a Wheel for One Job?
              </h3>
              <ul className="space-y-2 list-disc pl-5">
                <li><strong>Speeches:</strong> the <Link prefetch={false} href="/speech" className="text-[var(--neon-cyan)] hover:underline">speech topic generator</Link> adds 1-, 3- and 5-minute topics with a practice timer, and the <Link prefetch={false} href="/1-minute-speech-topics" className="text-[var(--neon-cyan)] hover:underline">1-minute speech topics</Link> page has a 60-second timer for quick drills.</li>
                <li><strong>Debates:</strong> the <Link prefetch={false} href="/debate" className="text-[var(--neon-cyan)] hover:underline">debate topic generator</Link> deals a motion with points for both sides.</li>
                <li><strong>Small talk:</strong> the <Link prefetch={false} href="/conversation" className="text-[var(--neon-cyan)] hover:underline">random conversation generator</Link> gives topics to talk about with follow-up questions.</li>
                <li><strong>Writing:</strong> the <Link prefetch={false} href="/writing" className="text-[var(--neon-cyan)] hover:underline">writing prompts generator</Link> draws story, journal and essay prompts.</li>
                <li><strong>Names &amp; animals:</strong> spin a <Link prefetch={false} href="/japanese-name-generator" className="text-[var(--neon-cyan)] hover:underline">Japanese name with kanji and meaning</Link> or a <Link prefetch={false} href="/random-animal-generator" className="text-[var(--neon-cyan)] hover:underline">random animal with a picture</Link>.</li>
                <li><strong>Just for laughs:</strong> the <Link prefetch={false} href="/yo-mama-randomizer" className="text-[var(--neon-cyan)] hover:underline">yo mama randomizer</Link> and the <Link prefetch={false} href="/my-9-albums" className="text-[var(--neon-cyan)] hover:underline">My 9 Albums grid maker</Link>.</li>
                <li><strong>On your own site:</strong> put a <Link prefetch={false} href="/question-of-the-day-widget" className="text-[var(--neon-cyan)] hover:underline">free question of the day widget and spin wheel</Link> on Google Sites, Notion or Canvas.</li>
              </ul>

              <p>
                Prefer a fixed deck? Try{" "}
                <Link prefetch={false} href="/would-you-rather" className="text-[var(--neon-cyan)] hover:underline">
                  Would You Rather
                </Link>
                ,{" "}
                <Link prefetch={false} href="/never-have-i-ever" className="text-[var(--neon-cyan)] hover:underline">
                  Never Have I Ever
                </Link>
                , or the{" "}
                <Link prefetch={false} href="/question-generator" className="text-[var(--neon-cyan)] hover:underline">
                  random question generator
                </Link>
                . Spinning for a person instead of a topic? Paste names into the{" "}
                <Link prefetch={false} href="/random-name-picker" className="text-[var(--neon-cyan)] hover:underline">random name picker</Link> or pick a number with the{" "}
                <Link prefetch={false} href="/number-randomizer" className="text-[var(--neon-cyan)] hover:underline">number randomizer</Link>.
                Choosing between your own options — dinner, a movie, yes or no? Type them into the{" "}
                <Link prefetch={false} href="/decision-maker" className="text-[var(--neon-cyan)] hover:underline">decision maker wheel</Link>.
              </p>

              <h3
                className="text-lg font-semibold text-[var(--text-primary)] pt-3"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Frequently Asked Questions
              </h3>

              {FAQ_ITEMS.map((item) => (
                <div key={item.question} className="space-y-2 pt-2">
                  <h4 className="text-base font-semibold text-[var(--text-primary)]">{item.question}</h4>
                  <p>{item.answer}</p>
                </div>
              ))}
            </div>
          </div>
        </section>


        {/* What can land on the wheel: one real topic per category, from the curated DB */}
        <section className="max-w-3xl mx-auto px-4 sm:px-6 pb-12">
          <div className="glass-card p-8 sm:p-10">
            <h2 className="text-xl sm:text-2xl font-bold text-[var(--text-primary)] mb-3" style={{ fontFamily: "var(--font-display)" }}>
              What Can Land on the Wheel
            </h2>
            <p className="text-[var(--text-secondary)] text-sm leading-relaxed mb-6">
              All sixteen wedges, each with a real example from the curated database it draws on &mdash;
              so you know what kind of topic each slice can deal before you spin.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {CATEGORIES.map((cat) => {
                const sample = topics.find((t) => t.category === cat.id && t.depth !== "light") ?? topics.find((t) => t.category === cat.id);
                return (
                  <a key={cat.id} href={`/categories/${cat.id}`} className="rounded-xl border border-[rgba(255,255,255,0.06)] p-4 hover:border-[var(--neon-cyan)]/30 transition-all">
                    <p className="text-xs font-bold text-[var(--text-primary)] mb-1">{cat.emoji} {cat.label}</p>
                    {sample && <p className="text-[var(--text-secondary)] text-xs leading-relaxed">{sample.text}</p>}
                  </a>
                );
              })}
            </div>
          </div>
        </section>
            </article>
        {/* Make your own wheel: loaded only when scrolled near, so first load is unchanged. */}
        <section id="custom-wheel" className="max-w-4xl mx-auto px-4 sm:px-6 pb-8">
          <div className="text-center max-w-2xl mx-auto mb-6">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--text-primary)] mb-3" style={{ fontFamily: "var(--font-display)" }}>
              Spin Your Own Custom Wheel
            </h2>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
              Need a wheel of names, dinner ideas or raffle tickets instead of topics? Type or import your own entries, give some of them better odds,
              remove winners after each spin and share the wheel with a link. It runs in your browser, so nothing is uploaded.
            </p>
          </div>
          <LazyCustomWheel pageId="spin_the_wheel_custom" />
          <WheelFamilyLinks heading="Wheel templates: pick one and spin" />
        </section>
        <KeepPlaying path="/spin-the-wheel" />
          </div>
          <ToolSidebar path="/spin-the-wheel" />
        </div>
      </main>
      <Footer />
    </>
  );
}
