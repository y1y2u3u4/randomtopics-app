import DirectAnswer from "@/components/DirectAnswer";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Breadcrumb from "@/components/Breadcrumb";
import TopicGenerator from "@/components/TopicGenerator";
import EditorsPicks from "@/components/EditorsPicks";
import { ModeIllustration } from "@/components/CategoryIllustration";
import { pickModeTopics } from "@/lib/editorial";
import FaqSchema from "@/components/FaqSchema";
import Link from "next/link";
import type { Metadata } from "next";
import { hreflangAlternates, SITE_URL } from "@/i18n/config";
import KeepPlaying from "@/components/KeepPlaying";
import TryNext from "@/components/TryNext";
import SubEntry from "@/components/subs/SubEntry";
import RankBoost, { faqForSchema } from "@/components/RankBoost";
import { WRITING_BOOST } from "@/data/rankBoost";

export const metadata: Metadata = {
  // Old title/meta (rollback, 2026-11-03): "Writing Prompts Generator: Give Me a Topic to Write About (500+)" /
  // "Need a topic to write about? Tap once for a random writing prompt — 500+ ideas for stories, essays, journaling and blogs, from light to deep. Free, unlimited, no signup."
  // Old title/meta (rollback, 2026-11-06): "Writing Prompts Generator: 500+ Random Writing Prompts, Free & Unlimited" /
  // "Free writing prompt generator: tap once for a random writing prompt or topic to write about. 500+ ideas for stories, essays, journaling and blogs, light to deep, with filters. Unlimited, no signup."
  // Rolled back 2026-11-16 (GSC 10/20–11/02 vs 11/07–11/15: CTR 1.80% → 0.45% at the same position 4.6 → 3.8).
  // Replaced title (2026-11-06): "Writing Prompts Generator: 500+ Random Writing Prompts (Free, 2026)"
  title: { absolute: "Writing Prompts Generator: 500+ Story & Essay Topics, Free" },
  description:
    "Need a topic to write about? Tap once for 500+ random writing prompts for stories, essays, journaling and blogs. Free, unlimited, no signup.",
  keywords: [
    "random topics to write about",
    "random topic generator to write about",
    "give me a random topic to write about",
    "topics to write about",
    "writing prompt generator",
    "writing prompts",
    "random writing prompts",
    "story prompts",
    "essay topics",
    "creative writing prompts",
    "journal prompts",
    "random essay topic generator",
    "writing prompt generator for adults",
  ],
  alternates: {
    canonical: "/writing",
    languages: hreflangAlternates("/writing"),
  },
  openGraph: {
    title: "Writing Prompts Generator: 500+ Story & Essay Topics, Free",
    description:
      "Need a topic to write about? Tap once for 500+ random writing prompts for stories, essays, journaling and blogs. Free, unlimited, no signup.",
    url: `${SITE_URL}/writing`,
    siteName: "Random Topics",
    type: "website",
  },
};

const FAQ_ITEMS = [
  {
    question: "How do writing prompts help with writer's block?",
    answer:
      "Writer's block often comes from the pressure of choosing what to write. Prompts remove that decision entirely — you simply respond to what's given. This lowers the barrier to starting, and once you're writing, momentum takes over.",
  },
  {
    question: "Can I use these prompts for school assignments?",
    answer:
      "Yes. Our prompts cover narrative, persuasive, descriptive, and expository writing — the four main types taught in schools. Teachers are welcome to use the generator in classrooms, and students can use it for practice or to brainstorm essay ideas.",
  },
  {
    question: "What if I don't like the prompt I get?",
    answer:
      "Simply generate another one. However, we encourage trying prompts that feel uncomfortable — writing outside your comfort zone is where the most growth happens.",
  },
  {
    question: "Are these prompts good for journaling?",
    answer:
      "Many of our prompts work beautifully for journal entries, especially those in the personal reflection and self-discovery categories. Journaling with prompts adds structure to the practice.",
  },
  {
    question: "How many writing prompts are available?",
    answer:
      "Writing prompts are drawn from our curated topic collection. The generator shows how many match your filters and cycles through them before repeating. Broaden the category or depth for more options.",
  },
  {
    question: "How do I get a random topic to write about?",
    answer:
      "Click generate and the tool hands you a random topic to write about instantly — no signup, no limits. Leave every filter on random for a complete surprise, or pick a category (science, history, relationships, and more) to keep the topic inside a subject you care about. Each result comes with talking points you can turn into an essay angle, a journal entry, a blog post, or a story seed.",
  },
];

export default function WritingPage() {
  return (
    <>
      <FaqSchema items={[...FAQ_ITEMS, ...faqForSchema(WRITING_BOOST.faq)]} />
      <Navbar />
      <main className="flex-1 mv-content mv-content-writing">
        <Breadcrumb
          items={[
            { label: "Home", href: "/" },
            { label: "Writing Prompts" },
          ]}
        />
        <ModeIllustration mode="writing" />
        <TopicGenerator
          initialMode="writing"
          contentSource="writing_hub"
          title="Writing Prompt Generator"
          subtitle="Need a topic to write about? Tap once for a random writing prompt: stories, essays, journaling and blogs, from light to deep. One click, no signup."
        />
        <div className="max-w-3xl mx-auto px-4 sm:px-6"><SubEntry product="journal" href="/writing-journal" text="Write one every day? Get a fresh prompt daily, save what you write and keep a streak. Your first 3 entries are free." cta="Start a writing journal" /></div>
        <DirectAnswer question="What is a writing prompts generator?">
          A writing prompts generator gives you a topic to write about in one tap, so you can skip the blank page. Prompts cover stories, essays, journaling and blogs, from light to deep, and each comes with talking points to get you started. Filter by category and depth, save the ones you like, and start writing. Free, no signup.
        </DirectAnswer>
        <TryNext path="/writing" />

        <section className="max-w-3xl mx-auto px-4 sm:px-6 pb-4">
          <div className="glass-card p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-[var(--neon-cyan)]/20">
            <div>
              <p className="text-sm font-bold text-[var(--text-primary)]">Need a topic matched to the thing you are writing?</p>
              <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-1">Filter specifically for essays, journals, fiction, or blog posts and get a usable angle with every result.</p>
            </div>
            <Link prefetch={false} href="/writing-topic-generator" className="text-sm font-semibold text-[var(--neon-cyan)] whitespace-nowrap hover:underline">
              Writing Topic Generator →
            </Link>
          </div>
        </section>

        <section className="max-w-3xl mx-auto px-4 sm:px-6 pb-4">
          <div className="glass-card p-6 sm:p-8">
            <h2 className="text-lg sm:text-xl font-bold text-[var(--text-primary)]">Choose the right writing tool</h2>
            <p className="mt-2 text-sm text-[var(--text-muted)]">This page is the broad writing hub. Use a focused tool when your output already has a format.</p>
            <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                { title: "Story Prompt Generator", detail: "Random story ideas by genre, age group and length", href: "/story-prompt-generator" },
                { title: "Writing Topic Generator", detail: "Filter for essay, journal, fiction, or blog", href: "/writing-topic-generator" },
                { title: "Essay Topic Generator", detail: "Academic, persuasive, and personal essay angles", href: "/essay-topic-generator" },
                { title: "Journal Prompt Generator", detail: "Reflection prompts with a guided writing flow", href: "/journal-prompts" },
                { title: "Writing Prompts for Kids", detail: "Age-appropriate story starters for younger writers", href: "/topics/writing-prompts-for-kids" },
                { title: "Philosophy Writing Prompts", detail: "Big questions on meaning, ethics and free will", href: "/writing/philosophy" },
                { title: "Psychology Writing Prompts", detail: "Habits, memory, emotions and why people act", href: "/writing/psychology" },
                { title: "Fantasy World Generator", detail: "75 fantasy worlds with magic systems, factions & story hooks", href: "/fantasy-world-generator" },
                { title: "Fantasy Map Maker", detail: "1-click random continents, islands & named realms (PNG)", href: "/fantasy-map-maker" },
                { title: "Old English Translator", detail: "Anglo-Saxon lexicon, phrases & pronunciation for historical fiction", href: "/old-english-translator" },
                { title: "Old Norse Translator", detail: "Viking Age Old Norse lexicon & Younger Futhark runes for saga lore", href: "/old-norse-translator" },
              ].map((item) => (
                <Link prefetch={false} key={item.href} href={item.href} className="rounded-xl border border-white/10 p-4 hover:border-[var(--neon-cyan)]/30 hover:bg-[rgba(0,229,255,0.04)] transition-colors">
                  <span className="block text-sm font-semibold text-[var(--text-primary)]">{item.title}</span>
                  <span className="block mt-1 text-xs text-[var(--text-muted)]">{item.detail}</span>
                </Link>
              ))}
            </div>
          </div>
        </section>


        {/* SEO Content */}
        <section className="max-w-3xl mx-auto px-4 sm:px-6 py-16">
          <div className="glass-card p-8 sm:p-10">
            <h2 className="section-heading text-2xl sm:text-3xl mb-6 text-[var(--text-primary)]">
              What Are Writing Prompts?
            </h2>
            <div className="space-y-4 text-[var(--text-secondary)] text-sm leading-relaxed">
              <p>
                A <strong>writing prompt</strong> is a starting point — a question, scenario, or idea
                designed to spark your imagination and get words flowing onto the page. Writers of all
                levels use prompts to overcome blank-page anxiety, practice new genres, and develop their
                craft. Professional authors use them for warm-up exercises, teachers assign them to build
                students&apos; writing skills, and hobbyists use them to explore <strong>creative writing
                ideas</strong> they might never have considered on their own.
              </p>
              <p>
                For a short daily warm-up, answer the <Link prefetch={false} href="/question-of-the-day" className="text-[var(--neon-cyan)] hover:underline">question of the day</Link> in five sentences before starting a longer prompt.
              </p>
              <p>
                Our generator provides over 500 curated <strong>writing prompts</strong> spanning fiction,
                non-fiction, poetry, and academic writing. Each prompt is designed to be open-ended enough
                for personal interpretation while specific enough to give your writing direction and focus.
                Whether you need an <strong>essay topic</strong> for class or a story seed for your next
                novel, you&apos;ll find it here.
              </p>

              <h3
                className="text-lg font-semibold text-[var(--text-primary)] pt-3"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Random Topics to Write About
              </h3>
              <p>
                Sometimes you do not need a crafted prompt — you just need <strong>a random topic to
                write about</strong>, right now. That is exactly what the generator above does: one
                click and you have a topic, with talking points you can develop in whatever direction
                the writing takes you. People use it four main ways:
              </p>
              <ul className="space-y-2 list-disc pl-5">
                <li><strong>Essays &amp; assignments:</strong> generate until a topic clicks, then turn its talking points into a thesis. For full essay prompts by type, use our <Link prefetch={false} href="/essay-topic-generator" className="text-[var(--neon-cyan)] hover:underline">essay topic generator</Link>.</li>
                <li><strong>Daily journaling:</strong> a random topic beats staring at a blank page — respond to whatever you get for ten minutes, no editing allowed. For reflection questions rather than story starters, use the <Link prefetch={false} href="/journal-prompts" className="text-[var(--neon-cyan)] hover:underline">journal prompt generator</Link>.</li>
                <li><strong>Blogs &amp; newsletters:</strong> out of content ideas? Random topics push you outside the subjects you always circle back to.</li>
                <li><strong>Fiction warm-ups:</strong> free-write on a random topic before your main project to loosen up. Prefer the broad subject first? Try the <Link prefetch={false} href="/random-subject-generator" className="text-[var(--neon-cyan)] hover:underline">random subject generator</Link>.</li>
              </ul>

              <h3
                className="text-lg font-semibold text-[var(--text-primary)] pt-3"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Types of Writing Prompts
              </h3>

              <h4 className="text-base font-semibold text-[var(--neon-pink)] pt-2">Narrative Prompts</h4>
              <p>
                Narrative prompts ask you to tell a story. They might give you a character, a setting, or
                a conflict to build from. Examples include &quot;Write about a person who discovers a door
                in their house they&apos;ve never noticed before&quot; or &quot;Tell the story of the worst
                day of someone&apos;s life that turned out to be the best.&quot; These prompts develop
                plot construction, character development, and storytelling instincts.
              </p>

              <h4 className="text-base font-semibold text-[var(--neon-pink)] pt-2">Persuasive Prompts</h4>
              <p>
                Persuasive prompts challenge you to take a position and defend it with logic and evidence.
                They&apos;re ideal for practicing argumentative essays, opinion pieces, and critical
                thinking. Strong persuasive writing requires understanding both sides of an issue — a
                skill that translates directly to academic and professional success.
              </p>

              <h4 className="text-base font-semibold text-[var(--neon-pink)] pt-2">Descriptive Prompts</h4>
              <p>
                These prompts focus on painting vivid pictures with words. You might be asked to describe
                a place using only sounds and smells, or capture the feeling of a specific moment in time.
                Descriptive writing builds your sensory vocabulary and teaches you to show rather than tell —
                a fundamental skill in all creative writing.
              </p>

              <h4 className="text-base font-semibold text-[var(--neon-pink)] pt-2">Expository Prompts</h4>
              <p>
                Expository prompts ask you to explain, inform, or analyze. They&apos;re the backbone of
                academic writing and include tasks like &quot;Explain how a specific technology has changed
                daily life&quot; or &quot;Compare two approaches to solving a social problem.&quot; These
                develop clarity, organization, and the ability to communicate complex ideas simply.
              </p>

              <h3
                className="text-lg font-semibold text-[var(--text-primary)] pt-3"
                style={{ fontFamily: "var(--font-display)" }}
              >
                How to Use Writing Prompts Effectively
              </h3>
              <ul className="space-y-2 list-disc pl-5">
                <li><strong>Set a timer.</strong> Give yourself 10-20 minutes and write without stopping. The goal is to silence your inner editor and let ideas flow freely.</li>
                <li><strong>Don&apos;t aim for perfection.</strong> Prompts are practice, not publication. Let yourself write badly — you can always revise later. The act of writing matters more than the result.</li>
                <li><strong>Twist the prompt.</strong> If a prompt says &quot;Write about a hero,&quot; try writing from the villain&apos;s perspective instead. Making prompts your own builds creative confidence.</li>
                <li><strong>Write regularly.</strong> The biggest benefit of prompts comes from consistency. Even 15 minutes of daily writing dramatically improves fluency and voice over time.</li>
                <li><strong>Use prompts as warm-ups.</strong> Many professional writers spend 10 minutes on a prompt before switching to their main project. It loosens up the creative muscles.</li>
              </ul>
              <p>
                For younger writers, our collection
                of <Link prefetch={false} href="/topics/writing-prompts-for-kids" className="text-[var(--neon-cyan)] hover:underline">writing prompts for kids</Link> offers
                age-appropriate scenarios that make writing fun rather than intimidating. For fiction by genre and length, use the{" "}
                <Link prefetch={false} href="/story-prompt-generator" className="text-[var(--neon-cyan)] hover:underline">story prompt generator</Link>.
              </p>

              <h3
                className="text-lg font-semibold text-[var(--text-primary)] pt-3"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Frequently Asked Questions
              </h3>

              <h4 className="text-base font-semibold text-[var(--text-primary)] pt-2">How do writing prompts help with writer&apos;s block?</h4>
              <p>
                Writer&apos;s block often comes from the pressure of choosing what to write. Prompts
                remove that decision entirely — you simply respond to what&apos;s given. This lowers
                the barrier to starting, and once you&apos;re writing, momentum takes over. Many
                writers find that prompt-based sessions lead them to ideas they use in their main work.
              </p>

              <h4 className="text-base font-semibold text-[var(--text-primary)] pt-2">Can I use these prompts for school assignments?</h4>
              <p>
                Yes. Our prompts cover narrative, persuasive, descriptive, and expository writing —
                the four main types taught in schools. Teachers are welcome to use the generator in
                classrooms, and students can use it for practice or to brainstorm essay ideas.
              </p>

              <h4 className="text-base font-semibold text-[var(--text-primary)] pt-2">What if I don&apos;t like the prompt I get?</h4>
              <p>
                Simply generate another one. However, we encourage trying prompts that feel
                uncomfortable — writing outside your comfort zone is where the most growth happens.
                Some of the best stories come from prompts writers initially wanted to skip.
              </p>

              <h4 className="text-base font-semibold text-[var(--text-primary)] pt-2">Are these prompts good for journaling?</h4>
              <p>
                Many of our prompts work beautifully for journal entries, especially those in the
                personal reflection and self-discovery categories. Journaling with prompts adds
                structure to the practice and helps you explore topics you might not think of on
                your own.
              </p>

              <h4 className="text-base font-semibold text-[var(--text-primary)] pt-2">How many writing prompts are available?</h4>
              <p>
                Writing prompts are drawn from our curated topic collection. The generator shows how
                many match your filters and cycles through them before repeating. Broaden the
                category or depth for more options.
              </p>

              <h4 className="text-base font-semibold text-[var(--text-primary)] pt-2">How do I get a random topic to write about?</h4>
              <p>
                Click generate and the tool hands you a random topic to write about instantly — no
                signup, no limits. Leave every filter on random for a complete surprise, or pick a
                category to keep the topic inside a subject you care about. Each result comes with
                talking points you can turn into an essay angle, a journal entry, a blog post, or a
                story seed.
              </p>
            </div>
          </div>
        </section>

        <RankBoost sections={WRITING_BOOST.sections} faq={WRITING_BOOST.faq} />

        <EditorsPicks
          heading="Writing Prompts with Angle Notes"
          intro="Eight picks from the writing pool across every depth. The talking points work as a ready-made outline — copy a prompt with its angles straight into your draft."
          topics={pickModeTopics("writing")}
        />
        <nav aria-label="Creative naming tools" className="mx-auto max-w-4xl px-4 pb-6 text-sm text-[var(--neon-cyan)] flex flex-wrap gap-4">
          <Link prefetch={false} className="min-h-11 py-2 underline" href="/dragon-name-generator">Name a dragon for your story</Link>
          <Link prefetch={false} className="min-h-11 py-2 underline" href="/band-name-generator">Name a band for your music project</Link>
        </nav>
        <KeepPlaying path="/writing" />
      </main>
      <Footer />
    </>
  );
}
