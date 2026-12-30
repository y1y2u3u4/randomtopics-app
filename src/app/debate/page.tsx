import NextGenerator from "@/components/NextGenerator";
import ClassroomPackCard from "@/components/ClassroomPackCard";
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
import DirectAnswer from "@/components/DirectAnswer";
import FactTable from "@/components/FactTable";
import { topics } from "@/data/topics";
import HostPassEntry from "@/components/host/HostPassEntry";

const DEBATE_TOPICS = topics.filter((topic) => topic.modes.includes("debate"));
const DEBATE_DEPTH_COUNTS = {
  light: DEBATE_TOPICS.filter((topic) => topic.depth === "light").length,
  medium: DEBATE_TOPICS.filter((topic) => topic.depth === "medium").length,
  deep: DEBATE_TOPICS.filter((topic) => topic.depth === "deep").length,
};

export const metadata: Metadata = {
  // Old title (rollback, 2026-12-30, 55 chars): "Debate Topic Generator: 308 Random Debate Topics (2026)"
  // Old desc  (rollback, 2026-12-30, 171 chars): "Free debate topic generator: 308 random debate topics for 2026 with pro and con talking points for classrooms, clubs and practice rounds. One click, no repeats, no signup."
  title: { absolute: "Debate Topic Generator: 308 Free Topics & Pro/Con (1-Tap)" },
  description:
    "Roll 308 random debate topics & motions in 1 tap with pro/con talking points, depth filters & 1080×1350 PNG cue card for class or clubs. Free, no sign-up.",
  keywords: [
    "debate topic generator",
    "random debate topic generator",
    "debate generator",
    "random debate generator",
    "debate topics generator",
    "debate question generator",
    "debate motion generator",
    "debate motions",
    "random argument generator",
    "debate topics",
    "random debate topics",
  ],
  alternates: {
    canonical: "/debate",
    languages: hreflangAlternates("/debate"),
  },
  openGraph: {
    title: "Debate Topic Generator: 308 Free Topics & Pro/Con (1-Tap)",
    description:
      "Roll 308 random debate topics & motions in 1 tap with pro/con talking points, depth filters & 1080×1350 PNG cue card for class or clubs. Free, no sign-up.",
    url: `${SITE_URL}/debate`,
    siteName: "Random Topics",
    type: "website",
  },
};

const FAQ_ITEMS = [
  {
    question: "What are the best debate topics for beginners?",
    answer:
      "Start with topics where both sides are intuitive and don't require specialized knowledge. Examples include 'Should homework be abolished?' or 'Is social media doing more harm than good?' These let beginners focus on argument structure rather than struggling with unfamiliar subject matter.",
  },
  {
    question: "How do I choose a debate topic for my class?",
    answer:
      "Consider your students' age, interests, and the learning objectives. A good classroom debate topic is age-appropriate, connects to curriculum, and has enough nuance that students can't dismiss one side outright.",
  },
  {
    question: "What's the difference between a debate topic and a discussion topic?",
    answer:
      "A debate topic takes a position (e.g., 'Social media should be banned for children under 16') that can be argued for or against. A discussion topic is more open-ended (e.g., 'How does social media affect children?'). Our generator provides debate-ready propositions with clear sides.",
  },
  {
    question: "Can I use these topics for essay writing?",
    answer:
      "Absolutely. Every debate topic here doubles as an excellent argumentative essay topic. The pro/con structure maps directly to a five-paragraph persuasive essay format.",
  },
  {
    question: "How often are new debate topics added?",
    answer:
      "Debate topics come from our curated collection, rather than live news. The generator shows the number matching your filters and cycles through that pool before repeating. Check current facts when preparing evidence.",
  },
  {
    question: "Can I use this as a debate motion generator?",
    answer:
      "Yes. A debate motion is simply a debate topic stated as a formal proposition — in parliamentary style it is phrased as 'This House would...' or 'This House believes that...'. Every topic our generator produces is a clear, two-sided proposition, so you can read it as a motion directly or reword it into This-House form in seconds. Generate 10 at once to build a motions bank for a tournament or club practice.",
  },
];

export default function DebatePage() {
  return (
    <>
      <FaqSchema items={FAQ_ITEMS} />
      <Navbar />
      <main className="flex-1 mv-content mv-content-debate">
        <Breadcrumb
          items={[
            { label: "Home", href: "/" },
            { label: "Debate Topics" },
          ]}
        />
        <ModeIllustration mode="debate" />
        <TopicGenerator
          initialMode="debate"
          contentSource="debate_hub"
          nextActions="debate"
          title="Debate Topic Generator"
          subtitle="Roll an arguable debate motion with pro & con talking points, save a clean 1080×1350 PNG cue card, and spin again with no repeats."
          toyMode={{
            route: "/debate",
            toolType: "debate_topic_generator",
            playNextHeading: "Play Next · More Debate & Argument Tools",
            cardTheme: "debate",
          }}
          directAnswer="Looking for a good debate topic? Tap Generate for a random, arguable motion with pro and con talking points, drawn from 308 debate topics for classrooms, debate clubs, and practice rounds. Filter by category and by depth, from light warm-ups to deep motions, and no topic repeats until you have seen them all. Free, with no signup."
        />
        <NextGenerator path="/debate" />
        <HostPassEntry generator="debate" />
        <DirectAnswer question="What is a debate topic generator?">
          A debate topic generator picks a random, arguable motion for you, with pro and con talking points, so you can start preparing right away. This one draws from 308 debate topics (updated October 2026) for classrooms, debate clubs and practice rounds. Filter by category and depth; no topic repeats until you have seen them all. Free, with no signup. For moral questions, see these <Link prefetch={false} href="/topics/ethical-dilemma-questions" className="text-[var(--neon-cyan)] hover:underline">ethical dilemma questions</Link>.
        </DirectAnswer>
        <TryNext path="/debate" />
        <ClassroomPackCard pack="debate" page="/debate" />

        <FactTable
          heading="Debate topics by depth"
          intro="Use the depth filter in the generator to match the motion to your group."
          columns={["Depth", "Topics", "Best for"]}
          rows={[
            ["Light", DEBATE_DEPTH_COUNTS.light, "Warm-ups, younger students, first debates, quick classroom rounds"],
            ["Medium", DEBATE_DEPTH_COUNTS.medium, "Regular class debates and club practice with a clear pro and con"],
            ["Deep", DEBATE_DEPTH_COUNTS.deep, "Advanced students, ethics and policy motions, longer prepared rounds"],
            ["All", DEBATE_TOPICS.length, "Random mix across categories; no repeats until you have seen them all"],
          ]}
        />

        <section className="max-w-3xl mx-auto px-4 sm:px-6 pb-10">
          <div className="glass-card p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-[var(--neon-cyan)]/20">
            <div>
              <p className="text-sm font-bold text-[var(--text-primary)]">Preparing both sides of an argument?</p>
              <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-1">
                Browse 100 balanced topics grouped by subject, with research angles for each motion.
              </p>
            </div>
            <Link prefetch={false}
              href="/pro-and-con-debate-topics"
              className="text-sm font-semibold text-[var(--neon-cyan)] whitespace-nowrap hover:underline"
            >
              Pro &amp; Con Topics →
            </Link>
          </div>
        </section>


        {/* SEO Content */}
        <section className="max-w-3xl mx-auto px-4 sm:px-6 py-16">
          <div className="glass-card p-8 sm:p-10">
            <h2 className="section-heading text-2xl sm:text-3xl mb-6 text-[var(--text-primary)]">
              What Makes a Good Debate Topic?
            </h2>
            <div className="space-y-4 text-[var(--text-secondary)] text-sm leading-relaxed">
              <p>
                A strong <strong>debate topic</strong> has two essential qualities: it&apos;s genuinely
                arguable from both sides, and it matters to the audience. The best topics sit in a gray
                area where reasonable people disagree — not because they lack information, but because they
                hold different values or priorities. Topics like &quot;Should social media be regulated?&quot;
                or &quot;Is remote work better than office work?&quot; generate passionate arguments precisely
                because there&apos;s no objectively correct answer.
              </p>
              <p>
                For a lighter warm-up before a debate round, open with today&apos;s <Link prefetch={false} href="/question-of-the-day" className="text-[var(--neon-cyan)] hover:underline">daily discussion question</Link> so everyone speaks once before taking sides.
              </p>
              <p>
                Our generator curates <strong>argumentative topics</strong> across politics, technology,
                ethics, education, and more — each chosen because it supports compelling <strong>pro and
                con arguments</strong>. Whether you&apos;re preparing for a competitive debate tournament
                or leading a classroom discussion, these topics will challenge participants to think
                critically and articulate their positions clearly. For student-specific topics, see
                our <Link prefetch={false} href="/topics/debate-topics-for-students" className="text-[var(--neon-cyan)] hover:underline">debate topics for students</Link> guide.
              </p>

              <h3
                className="text-lg font-semibold text-[var(--text-primary)] pt-3"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Debate Formats Explained
              </h3>

              <h4 className="text-base font-semibold text-[var(--neon-pink)] pt-2">Lincoln-Douglas (LD)</h4>
              <p>
                A one-on-one format focused on values and philosophical principles. One debater argues
                the affirmative case while the other defends the negative. LD debates typically center
                on moral or ethical questions, making our ethics and philosophy topics particularly useful
                for this format. Each side gets structured speaking time with cross-examination periods.
              </p>

              <h4 className="text-base font-semibold text-[var(--neon-pink)] pt-2">Parliamentary Debate</h4>
              <p>
                Teams of two argue for or against a motion, with limited preparation time. This format
                rewards quick thinking and persuasive speaking. The government team proposes a case, and
                the opposition must counter it on the spot. Parliamentary debate is popular in universities
                worldwide and mirrors real legislative processes.
              </p>

              <h4 className="text-base font-semibold text-[var(--neon-pink)] pt-2">Policy Debate</h4>
              <p>
                A research-intensive format where teams argue whether a specific policy change should be
                adopted. Debaters must present evidence, address counterarguments, and demonstrate that
                their plan produces more benefits than harms. Our technology and government topics work
                especially well for policy debate practice.
              </p>

              <h4 className="text-base font-semibold text-[var(--neon-pink)] pt-2">Public Forum</h4>
              <p>
                Designed to be accessible to general audiences, Public Forum features two-person teams
                debating current events. The emphasis is on persuasion and clarity rather than technical
                jargon. This is one of the fastest-growing debate formats in high schools across the
                United States.
              </p>

              <h3
                className="text-lg font-semibold text-[var(--text-primary)] pt-3"
                style={{ fontFamily: "var(--font-display)" }}
              >
                How to Prepare for a Debate
              </h3>
              <ol className="space-y-2 list-decimal pl-5">
                <li><strong>Research both sides.</strong> Even if you know which side you&apos;ll argue, understanding the opposition&apos;s strongest points helps you prepare rebuttals and avoid being caught off guard.</li>
                <li><strong>Build a clear structure.</strong> Organize your argument into 2-3 main points, each supported by evidence. A logical flow — claim, warrant, impact — makes your case persuasive.</li>
                <li><strong>Anticipate counterarguments.</strong> For every point you make, ask &quot;How would the other side respond?&quot; and prepare your answer in advance.</li>
                <li><strong>Practice delivery.</strong> Strong arguments lose impact when delivered poorly. Practice speaking clearly, maintaining eye contact, and managing your time.</li>
                <li><strong>Stay calm under pressure.</strong> Competitive debates get heated. The debater who remains composed and responds to arguments — not emotions — usually wins.</li>
              </ol>
              <p>
                Want to explore topics that push boundaries? Browse
                our <Link prefetch={false} href="/topics/controversial-topics-to-discuss" className="text-[var(--neon-cyan)] hover:underline">controversial topics to discuss</Link> for
                debates that really challenge conventional thinking.
              </p>

              <h3
                className="text-lg font-semibold text-[var(--text-primary)] pt-3"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Use It as a Random Argument Generator
              </h3>
              <p>
                Every topic here doubles as a <strong>random argument generator</strong>: each
                proposition comes with talking points you can develop into arguments for either side.
                Teachers use it to assign surprise positions in class, essay writers use it to find
                an <strong>argumentative essay topic</strong> with built-in pro/con structure, and
                debate clubs use it to run impromptu rounds where speakers must defend whichever side
                they draw. Hit generate, take the side you&apos;re given, and build your case — arguing
                a position you don&apos;t personally hold is the fastest way to sharpen your reasoning.
              </p>

              <h3
                className="text-lg font-semibold text-[var(--text-primary)] pt-3"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Debate Motion Generator
              </h3>
              <p>
                In competitive and parliamentary debate, topics are called <strong>motions</strong> —
                formal propositions like &quot;This House would ban targeted advertising&quot; or
                &quot;This House believes that space exploration is worth the cost.&quot; This tool
                works as a <strong>debate motion generator</strong> too: every result is a clear,
                two-sided proposition you can read as a motion directly, or flip into This-House
                wording in seconds. Coaches use the 10-at-once mode to build a motions bank for
                tournament prep, and clubs use random draws so neither side can prepare in advance —
                the closest thing to a real impromptu round. Want questions instead of propositions?
                Use the <Link prefetch={false} href="/debate/questions" className="text-[var(--neon-cyan)] hover:underline">debate question generator</Link> — or
                browse our curated bank of <Link prefetch={false} href="/debate/motions" className="text-[var(--neon-cyan)] hover:underline">100+ debate motions</Link> in
                This-House format.
              </p>

              <h3
                className="text-lg font-semibold text-[var(--text-primary)] pt-3"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Frequently Asked Questions
              </h3>

              <h4 className="text-base font-semibold text-[var(--text-primary)] pt-2">What are the best debate topics for beginners?</h4>
              <p>
                Start with topics where both sides are intuitive and don&apos;t require specialized
                knowledge. Examples include &quot;Should homework be abolished?&quot; or &quot;Is social
                media doing more harm than good?&quot; These let beginners focus on argument structure
                rather than struggling with unfamiliar subject matter. We&apos;ve collected 40 of them
                in our <Link prefetch={false} href="/topics/debate-topics-for-beginners" className="text-[var(--neon-cyan)] hover:underline">easy debate topics for beginners</Link> guide.
              </p>

              <h4 className="text-base font-semibold text-[var(--text-primary)] pt-2">How do I choose a debate topic for my class?</h4>
              <p>
                Consider your students&apos; age, interests, and the learning objectives. A good
                classroom debate topic is age-appropriate, connects to curriculum, and has enough
                nuance that students can&apos;t dismiss one side outright. Use our generator to
                browse categories and find one that fits.
              </p>

              <h4 className="text-base font-semibold text-[var(--text-primary)] pt-2">What&apos;s the difference between a debate topic and a discussion topic?</h4>
              <p>
                A debate topic takes a position (e.g., &quot;Social media should be banned for
                children under 16&quot;) that can be argued for or against. A discussion topic is
                more open-ended (e.g., &quot;How does social media affect children?&quot;). Our
                generator provides debate-ready propositions with clear sides.
              </p>

              <h4 className="text-base font-semibold text-[var(--text-primary)] pt-2">Can I use these topics for essay writing?</h4>
              <p>
                Absolutely. Every debate topic here doubles as an excellent <strong>argumentative
                essay topic</strong>. The pro/con structure maps directly to a five-paragraph
                persuasive essay format. Pick a side, use the talking points as paragraph themes,
                and build your argument.
              </p>

              <h4 className="text-base font-semibold text-[var(--text-primary)] pt-2">How often are new debate topics added?</h4>
              <p>
                Debate topics come from our curated collection, rather than live news. The generator
                shows the number matching your filters and cycles through that pool before
                repeating. Check current facts when preparing evidence.
              </p>

              <h4 className="text-base font-semibold text-[var(--text-primary)] pt-2">Can I use this as a debate motion generator?</h4>
              <p>
                Yes. A debate motion is simply a debate topic stated as a formal proposition — in
                parliamentary style, &quot;This House would...&quot; or &quot;This House believes
                that...&quot;. Every topic our generator produces is a clear, two-sided proposition,
                so you can read it as a motion directly or reword it into This-House form in seconds.
                Generate 10 at once to build a motions bank for a tournament or club practice.
              </p>
            </div>
          </div>
        </section>

        {/* Debate topic collections */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-16">
          <h2 className="section-heading text-2xl sm:text-3xl text-center mb-4">
            Curated <span className="gradient-text">Debate Topic Lists</span>
          </h2>
          <p className="text-center text-[var(--text-muted)] text-sm mb-8 max-w-lg mx-auto">
            Prefer a ready-made list of random debate topics? Browse our hand-picked collections by
            level and theme.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {[
              { title: "Debate Topic Generator for Students", href: "/debate/students" },
              { title: "Middle School Debate Generator", href: "/debate/middle-school" },
              { title: "High School Debate Generator", href: "/debate/high-school" },
              { title: "College Debate Generator", href: "/debate/college" },
              { title: "Funny Debate Topics Generator", href: "/debate/funny" },
              { title: "Debate Question Generator", href: "/debate/questions" },
              { title: "100+ Debate Motions (This House Would…)", href: "/debate/motions" },
              { title: "100+ Group Discussion (GD) Topics", href: "/group-discussion-topics" },
              { title: "Random Argument Generator", href: "/argument-generator" },
              { title: "75 Best Debate Topics for Students", href: "/topics/debate-topics-for-students" },
              { title: "50 Debate Topics for Middle School", href: "/topics/debate-topics-for-middle-school" },
              { title: "40 Easy Debate Topics for Beginners", href: "/topics/debate-topics-for-beginners" },
              { title: "55 Controversial Topics to Discuss", href: "/topics/controversial-topics-to-discuss" },
              { title: "50 Ethical Dilemma Questions", href: "/topics/ethical-dilemma-questions" },
              { title: "50 Deep Philosophical Questions", href: "/topics/deep-philosophical-questions" },
            ].map((item) => (
              <Link prefetch={false}
                key={item.href}
                href={item.href}
                className="glass-card p-5 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--neon-cyan)] transition-all hover:translate-y-[-2px] hover:border-[var(--neon-cyan)]/30"
                style={{ fontFamily: "var(--font-display)" }}
              >
                {item.title} →
              </Link>
            ))}
          </div>
          <div className="text-center mt-6">
            <Link prefetch={false}
              href="/topics"
              className="text-sm text-[var(--text-muted)] hover:text-[var(--neon-cyan)] transition-colors"
            >
              View all topic collections →
            </Link>
          </div>
        </section>

        <EditorsPicks
          heading="Debate Topics with Prep Points"
          intro="Eight motions from the debate pool, Light through Deep. The talking points give both sides their opening arguments — copy a motion with its prep straight into your round sheet."
          topics={pickModeTopics("debate")}
        />
        <KeepPlaying path="/debate" />
      </main>
      <Footer />
    </>
  );
}
