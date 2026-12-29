/* eslint-disable @next/next/no-html-link-for-pages -- Mediavine requires full-document loads for cross-tool links */
import NextGenerator from "@/components/NextGenerator";
import TryOneMoreBar from "@/components/TryOneMoreBar";
import { IMPROMPTU_COLLECTIONS } from "@/data/impromptuCollections";
import { SelectedTopicPractice } from "@/components/TopicHandoff";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Breadcrumb from "@/components/Breadcrumb";
import TopicGenerator from "@/components/TopicGenerator";
import EditorsPicks from "@/components/EditorsPicks";
import { ModeIllustration } from "@/components/CategoryIllustration";
import type { Topic } from "@/data/types";
import { SPEECH_WARMUP_TOPIC } from "@/lib/speech/warmup";
import type { Metadata } from "next";
import { withSocial } from "@/lib/metadata/social";
import FaqSchema from "@/components/FaqSchema";
import { hreflangAlternates, SITE_URL } from "@/i18n/config";
import KeepPlaying from "@/components/KeepPlaying";
import TryNext from "@/components/TryNext";
import DirectAnswer from "@/components/DirectAnswer";
import FactTable from "@/components/FactTable";

export const metadata: Metadata = withSocial({
  // Old title (rollback, 2026-12-05, 58 chars): "Speech Topic Generator: Persuasive, Informative, Impromptu"
  // Old desc  (rollback, 2026-12-05, 134 chars): "Free speech topic generator with 296 persuasive, informative & impromptu speech topics, talking points, and a practice timer. No signup."
  // Old title (rollback, 2026-12-17 Wave-3, 58 chars): "Speech Topic Generator — Free Instant Topics & 1-Min Timer"
  // Old desc  (rollback, 2026-12-17 Wave-3, 147 chars): "Free instant speech topic generator: 296 persuasive, informative, impromptu & 1-minute speech topics with talking points & practice timer. No signup."
  // Old title (rollback, 2026-12-17 #1684, 54 chars): "Random Speech Topic Generator: 296 Free Topics & Timer"
  // Old desc  (rollback, 2026-12-17 #1684, 143 chars): "Free random speech topic generator: 296 persuasive, informative, impromptu & 1-minute speech topics, 3 talking points & practice timer. No login."
  // Old title (rollback, 2026-12-18 Wave-17 #1735, 55 chars): "Speech Topic Generator: 296 Free Instant Topics & Timer"
  // Old desc  (rollback, 2026-12-18 Wave-17 #1735, 148 chars): "Free instant speech topic generator: roll 296 persuasive, informative, impromptu & 1-minute topics with 3 talking points & practice timer. No login."
  // Old title (rollback, 2026-12-19 Wave-29 #1784, 56 chars): "Speech Topic Generator: 296 Free Topics, Outline & Timer"
  // Old desc  (rollback, 2026-12-19 Wave-29 #1784, 146 chars): "Roll 1–10 free speech topics in 1 click from 296 persuasive, informative & impromptu prompts—each with a 3-point outline & 1–5 min timer. No login."
  // Old title (rollback, 2026-12-19 Wave-36 #1846, 57 chars): "Free Speech Topic Generator: Instant Topics & Timer (296)"
  // Old desc  (rollback, 2026-12-19 Wave-36 #1846, 146 chars): "Free speech topic generator: get instant topics in 1 click from 296 persuasive, informative & impromptu prompts, 3-point outline & timer. No login."
  // Old title (rollback, 2026-12-20 pre-Wave-45, 57 chars): "Speech Topic Generator: Free Instant Topics + 1-Min Timer"
  // Old desc  (rollback, 2026-12-20 pre-Wave-45, 148 chars): "Free speech topic generator: draw 1–10 of 296 impromptu, persuasive & informative topics in 1 click—with 3-point outlines & 1–5 min timer. No login."
  // Old title (rollback, 2026-12-21 Wave-45 #1930, 57 chars): "Speech Topic Generator: 296 Free Topics + Outline & Timer"
  // Old desc  (rollback, 2026-12-21 Wave-45 #1930, 146 chars): "Free speech topic generator: draw 1–10 of 296 persuasive, informative & impromptu topics in 1 click with 3-point outlines & 1–5 min timer. No login."
  // Old title (rollback, 2026-12-21 Wave-46 #1965, 55 chars): "Speech Topic Generator: 296 Free Instant Topics + Timer"
  // Old desc  (rollback, 2026-12-21 Wave-46 #1965, 147 chars): "Instant free speech topic generator: get 1–10 of 296 impromptu, persuasive & informative topics in 1 click—with 3-point outlines & timer. No login."
  title: { absolute: "Speech Topic Generator: Free Topics & Timer (No Sign-Up)" },
  description:
    "Roll 1–10 of 296 persuasive, informative & impromptu speech topics in 1 tap—3-point outlines, 1–5m timer & 1080×1350 PNG card. Free, no sign-up.",
  keywords: [
    "free speech topic generator",
    "speech topic gen",
    "random speech topic generator",
    "speech topic generator",
    "persuasive speech topics",
    "informative speech topics",
    "impromptu speech topics",
    "speak topic generator",
    "speaking topic generator",
    "random speech topics",
    "random topic generator for public speaking",
    "public speaking topics",
    "toastmasters table topics",
    "table topics generator",
    "speech ideas",
    "extemporaneous speech topics",
  ],
  alternates: {
    canonical: "/speech",
    languages: hreflangAlternates("/speech"),
  },
});

// Page-local starter examples; the full generator pool and saved topics stay intact.
const speechStarterTopics: Topic[] = [
  SPEECH_WARMUP_TOPIC,
  {
    id: "speech-starter-learned-skill",
    text: "What is something small you learned to do recently?",
    category: "education", modes: ["speech"], depth: "light",
    talkingPoints: ["Name the skill", "Describe one part you found tricky", "Explain what helped you learn"],
  },
  {
    id: "speech-starter-kindness",
    text: "When did a small act of kindness make your day easier?",
    category: "relationships", modes: ["speech"], depth: "light",
    talkingPoints: ["Set the scene without naming anyone", "Describe what someone did", "Say what difference it made"],
  },
  {
    id: "speech-starter-useful-object",
    text: "What everyday object would you miss if you could not use it for a day?",
    category: "technology", modes: ["speech"], depth: "light",
    talkingPoints: ["Name the object", "Give one example of how you use it", "Explain what you would do instead"],
  },
  {
    id: "speech-starter-familiar-place",
    text: "Where do you like to take a short break?",
    category: "nature", modes: ["speech"], depth: "light",
    talkingPoints: ["Describe the place without an address", "Recall one thing you noticed there", "Say why you like returning"],
  },
  {
    id: "speech-starter-favorite-meal",
    text: "What simple meal do you look forward to?",
    category: "food-travel", modes: ["speech"], depth: "light",
    talkingPoints: ["Name the meal", "Describe a time you enjoyed it", "Explain what makes it special to you"],
  },
  {
    id: "speech-starter-changed-plan",
    text: "Tell us about a day when a small plan changed.",
    category: "weird-fun", modes: ["speech"], depth: "light",
    talkingPoints: ["Say what you planned to do", "Describe what happened instead", "Share one thing you learned"],
  },
  {
    id: "speech-starter-hobby",
    text: "What hobby would you like to make more time for?",
    category: "entertainment", modes: ["speech"], depth: "light",
    talkingPoints: ["Name the activity", "Give one reason you enjoy it", "Suggest one small way to fit it into your week"],
  },
];

const FAQ_ITEMS = [
  {
    question: "How does this random speech topic generator work with no login?",
    answer:
      "Click Generate to draw 1 to 10 random speech topics from 296 curated prompts across 16 categories, filtered by depth. Every topic opens with 3 ready-to-use talking points and a built-in 1, 2, 3, or 5-minute practice timer—completely free with no login or signup.",
  },
  {
    question: "Is this a speak topic generator?",
    answer:
      "Yes. Tap the button to get a random speaking topic with talking points, then start the timer and talk. It works as a speak topic generator for public speaking practice, Toastmasters Table Topics, class speeches and English speaking practice, free and without signing up.",
  },
  {
    question: "Is this Speech Topic Gen (speechtopicgen.com)?",
    answer:
      "No. Speech Topic Gen at speechtopicgen.com is a separate site by Baby Steps to the Mic, with a lever, a timer and recording. This is the Random Topics speech topic generator: every one of the 296 topics comes with three talking points, you practise against the same kind of timer, and after a 60-second answer you can get one specific tip to make it clearer. Both are free; use whichever fits how you practise.",
  },
  {
    question: "What are good persuasive speech topics?",
    answer:
      "Strong persuasive speech topics take a clear, debatable stance your audience cares about — such as AI rules in schools, four-day workweeks, social media age limits, or public transit funding. Browse our curated persuasive speech topics list (/speech/persuasive) for 100+ ready-to-argue prompts with thesis angles and talking points.",
  },
  {
    question: "What are good impromptu speech topics?",
    answer:
      "Good impromptu topics are ones almost anyone can speak on without research — personal experiences, opinions, and 'this vs that' choices. Our generator pulls substantive prompts across 16 categories so you always have something meaningful to say.",
  },
  {
    question: "How long should an impromptu speech be?",
    answer:
      "Most impromptu speeches run 1-2 minutes, which is why the built-in timer offers 1, 2, 3, and 5-minute presets. Start with 1 minute and work up as you get more comfortable.",
  },
  {
    question: "How do I practice impromptu speaking alone?",
    answer:
      "Generate a random topic, give yourself 15-30 seconds to think, then start the timer and speak out loud using a simple structure like Point-Reason-Example-Point. Ten minutes a day makes a noticeable difference within a few weeks.",
  },
  {
    question: "What is the best way to structure a short speech?",
    answer:
      "Use a quick framework: open with your main point, give one or two supporting reasons or examples, then restate your point to close. It keeps you on track even when you are thinking on your feet.",
  },
  {
    question: "Can I use this speech topic generator for Toastmasters, class presentations, or interviews?",
    answer:
      "Yes. Teachers, students, job seekers, and Toastmasters clubs use this random speech topic generator for 1-minute warm-ups, 2-minute Table Topics drills, 5-minute class speeches, and persuasive or informative presentations. Copy, save, or share any topic in one click.",
  },
  {
    question: "Does every generated speech topic include an outline and practice timer?",
    answer:
      "Yes. Every one of our 296 persuasive, informative, impromptu, and Toastmasters speech topics opens with 3 ready-to-use talking points (a fast 3-point outline) plus a built-in 1, 2, 3, or 5-minute speech timer and optional 60-second clarity feedback—free, no login.",
  },
];

export default function SpeechPage() {
  return (
    <>
      <FaqSchema items={FAQ_ITEMS} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebApplication",
            name: "Speech Topic Generator & Practice Timer",
            url: `${SITE_URL}/speech`,
            description: metadata.description,
            applicationCategory: "EducationalApplication",
            operatingSystem: "Any",
            dateModified: "2026-12-21",
            offers: {
              "@type": "Offer",
              price: "0",
              priceCurrency: "USD",
            },
            featureList: [
              "Speech topics filtered by category and depth",
              "One to ten generated prompts",
              "Three-point speaking outlines",
              "One to five minute practice timer",
              "Copy, save, and share actions",
            ],
          }),
        }}
      />
      <Navbar />
      <main className="flex-1 mv-content mv-content-speech">
        <Breadcrumb
          items={[
            { label: "Home", href: "/" },
            { label: "Speech Topics" },
          ]}
        />
        <div className="hidden sm:block"><ModeIllustration mode="speech" /></div>
        <SelectedTopicPractice locale="en" />
        <TopicGenerator
          initialMode="speech"
          title="Speech Topic Generator: 296 Free Instant Topics & Timer"
          subtitle="Tap Generate for an instant speech topic from 296 persuasive, informative, and impromptu prompts with a 3-point outline. Practice with the built-in 1–5 minute timer and save a clean 1080×1350 PNG cue card—100% free with no sign-up."
          contentSource="speech_hub"
          compactMobileHero
          speechPractice
          nextActions="speech"
          toyMode={{
            route: "/speech",
            toolType: "speech_topic_generator",
            playNextHeading: "Play Next · More Speaking Tools",
          }}
          directAnswer="Tap Generate to draw 1–10 random speech topics instantly from 296 prompts across 16 categories—built for 1-minute drills, impromptu practice, class speeches, and Toastmasters. Includes 3 talking points, a 1–5 min timer, and optional 60-second clarity feedback—free, no sign-up."
        />
        <TryOneMoreBar path="/speech" />
        <NextGenerator path="/speech" />

        <DirectAnswer question="What is a speech topic generator?">
          A random speech topic generator gives you a speech topic with 3 talking points in one tap, then lets you practice it against a built-in 1–5 minute timer. This one has 296 topics across 16 categories, updated December 2026, for public speaking, class presentations, Toastmasters table topics, and informative or persuasive speeches. Try a 60-second answer and get one tip to make it clearer. Free, no login.
        </DirectAnswer>
        <TryNext path="/speech" />

        <FactTable
          heading="Which kind of speech topic do you need?"
          intro="Pick the speech type first; it decides what a good topic looks like and which page to start from."
          columns={["Speech type", "Goal", "Typical length", "Start here"]}
          rows={[
            ["Informative", "Teach the audience something they did not know, with examples or numbers", "Set by your class or event", <a key="i" href="/speech/informative" className="text-[var(--neon-cyan)] hover:underline">Informative speech topics</a>],
            ["Persuasive", "Change a belief or get the audience to act, with reasons and evidence", "Set by your class or event", <a key="p" href="/speech/persuasive" className="text-[var(--neon-cyan)] hover:underline">Persuasive speech topics</a>],
            ["Impromptu / Table Topics", "Answer a surprise question with a clear point and one example", "1–2 minutes (Toastmasters: green 1:00, red 2:00)", <a key="t" href="/table-topics-generator" className="text-[var(--neon-cyan)] hover:underline">Table topics generator</a>],
            ["Quick practice", "Warm up: say one point, one reason, one example out loud", "60 seconds", "Generator above, with timer and one tip"],
          ]}
        />

        <section className="max-w-3xl mx-auto px-4 sm:px-6 pb-4" aria-labelledby="speech-practice-paths">
          <div className="glass-card p-6 sm:p-8 border-[var(--neon-cyan)]/20">
            <p className="text-xs font-bold uppercase tracking-widest text-[var(--neon-cyan)]">Choose by speaking task</p>
            <h2 id="speech-practice-paths" className="mt-2 text-xl sm:text-2xl font-bold text-[var(--text-primary)]">
              Pick the Right Speech Practice Path
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[var(--text-muted)]">
              Start with the format you need, then use its focused prompts, timing, and practice guidance.
            </p>
            <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                {
                  title: "Toastmasters Table Topics",
                  detail: "Draw from 120 meeting-ready questions and run a complete one-to-two-minute drill.",
                  href: "/topics/toastmasters-table-topics",
                },
                {
                  title: "One-Minute Speech",
                  detail: "Short topics with a 60-second timer for quick drills, class warm-ups and interviews.",
                  href: "/1-minute-speech-topics",
                },
                {
                  title: "Five-Minute Speech",
                  detail: "Choose a developed topic with a five-part outline and a five-minute timer.",
                  href: "/5-minute-speech-topics",
                },
                {
                  title: "Impromptu Practice",
                  detail: "Train fast thinking with short prompts, a simple structure, and timed delivery.",
                  href: "/impromptu-speech-topics",
                },
                {
                  title: "Persuasive Speech Topics",
                  detail: "Browse 100+ debatable persuasive speech topics with thesis angles, reasons, and counterpoints.",
                  href: "/speech/persuasive",
                },
                {
                  title: "Presentation Planning",
                  detail: "Generate a presentation idea by audience and difficulty with a slide-ready angle.",
                  href: "/presentation-topic-generator",
                },
              ].map((path) => (
                <a
                  key={path.href}
                  href={path.href}
                  className="rounded-xl border border-white/10 p-4 hover:border-[var(--neon-cyan)]/30 hover:bg-[rgba(0,229,255,0.04)] transition-colors"
                >
                  <span className="block text-sm font-semibold text-[var(--text-primary)]">{path.title} →</span>
                  <span className="block mt-1 text-xs leading-5 text-[var(--text-muted)]">{path.detail}</span>
                </a>
              ))}
            </div>
            <p className="mt-4 text-xs text-[var(--text-muted)]">
              Running a club round? Use the focused{" "}
              <a href="/table-topics-generator" className="text-[var(--neon-cyan)] hover:underline">
                Table Topics generator
              </a>{" "}
              to draw prompts without browsing the full list.
            </p>
          </div>
        </section>

        {/* SEO Content */}
        <section className="max-w-3xl mx-auto px-4 sm:px-6 py-16">
          <div className="glass-card p-8 sm:p-10">
            <h2 className="section-heading text-2xl sm:text-3xl mb-6 text-[var(--text-primary)]">
              Practice Impromptu Speaking with Our Timer
            </h2>
            <div className="space-y-4 text-[var(--text-secondary)] text-sm leading-relaxed">
              <p>
                Our built-in <strong>speech practice timer</strong> helps you develop impromptu speaking skills.
                Generate a speech topic, start the timer, and practice delivering a 1, 2, 3, or 5-minute
                speech on the spot. This is the same technique used in{" "}
                <a href="/topics/toastmasters-table-topics" className="text-[var(--neon-cyan)] hover:underline">
                  Toastmasters Table Topics practice
                </a>{" "}
                and speech competitions worldwide.
              </p>
              <p>
                Regular impromptu speaking practice builds confidence, improves your ability to organize thoughts
                quickly, and makes you a more effective communicator in meetings, presentations, and everyday
                conversations. Whether you&apos;re preparing for a speech competition, a job interview, or just
                want to become a better speaker, combining random topics with timed practice is one of the most
                effective methods available.
              </p>
              <h3
                className="text-lg font-semibold text-[var(--text-primary)] pt-3"
                style={{ fontFamily: "var(--font-display)" }}
              >
                How to Practice Impromptu Speaking
              </h3>
              <ol className="space-y-2 list-decimal pl-5">
                <li>Generate a speech topic using the generator above</li>
                <li>Set the timer to your desired duration (start with 1 minute)</li>
                <li>Take 10-15 seconds to organize your thoughts</li>
                <li>Deliver your speech until the timer runs out</li>
                <li>Gradually increase the duration as you improve</li>
              </ol>
              <h3
                className="text-lg font-semibold text-[var(--text-primary)] pt-3"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Three Fast Speech Frameworks
              </h3>
              <p>
                Choose one framework before the timer starts. A simple structure makes an improvised answer easier
                to follow and keeps you from filling time without a clear point.
              </p>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="rounded-xl border border-white/10 p-4">
                  <h4 className="font-semibold text-[var(--text-primary)]">PREP</h4>
                  <p className="mt-1 text-xs leading-5 text-[var(--text-muted)]">
                    State your Point, give a Reason, add an Example, then repeat the Point as your close.
                  </p>
                </div>
                <div className="rounded-xl border border-white/10 p-4">
                  <h4 className="font-semibold text-[var(--text-primary)]">Past–Present–Future</h4>
                  <p className="mt-1 text-xs leading-5 text-[var(--text-muted)]">
                    Explain how the topic began, what it means now, and what you expect or recommend next.
                  </p>
                </div>
                <div className="rounded-xl border border-white/10 p-4">
                  <h4 className="font-semibold text-[var(--text-primary)]">Problem–Cause–Solution</h4>
                  <p className="mt-1 text-xs leading-5 text-[var(--text-muted)]">
                    Define one problem, name its main cause, and finish with one practical response.
                  </p>
                </div>
              </div>
              <p>
                Looking for a broader starting point before choosing a speaking angle? Use the dedicated{" "}
                <a href="/random-subject-generator" className="text-[var(--neon-cyan)] hover:underline">
                  random subject generator
                </a>{" "}
                to pick a field first. For writing prompts or debates, try the{" "}
                <a href="/writing-topic-generator" className="text-[var(--neon-cyan)] hover:underline">writing topic generator</a>{" "}
                or{" "}
                <a href="/debate" className="text-[var(--neon-cyan)] hover:underline">debate topic generator</a>. Warming up a class or club? Start with today&apos;s{" "}
                <a href="/question-of-the-day" className="text-[var(--neon-cyan)] hover:underline">question of the day</a>{" "}
                or quick{" "}
                <a href="/would-you-rather" className="text-[var(--neon-cyan)] hover:underline">Would You Rather</a>{" "}
                dilemmas.
              </p>
            </div>
          </div>
        </section>

        {/* Speech topics by type */}
        <section className="max-w-3xl mx-auto px-4 sm:px-6 pb-16">
          <h2 className="section-heading text-2xl sm:text-3xl text-center mb-4">
            Speech Topics <span className="gradient-text">by Type</span>
          </h2>
          <p className="text-center text-[var(--text-muted)] text-sm mb-8 max-w-lg mx-auto">
            Know what kind of speech you&apos;ve been assigned? Jump straight to a curated list.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              { title: "1-Minute Speech Topics + 60-Second Timer", href: "/1-minute-speech-topics" },
              { title: "80 Five-Minute Speech Topics + Timer", href: "/5-minute-speech-topics" },
              { title: "100+ Persuasive Speech Topics", href: "/speech/persuasive" },
              { title: "100+ Informative Speech Topics", href: "/speech/informative" },
              { title: "120 Impromptu Speech Topics (No Research Needed)", href: "/impromptu-speech-topics" },
              { title: "Toastmasters Table Topics Generator", href: "/table-topics-generator" },
              { title: "120 Toastmasters Table Topics + Practice Drill", href: "/topics/toastmasters-table-topics" },
              { title: "75 Speech Topics for College Students", href: "/topics/speech-topics-for-college-students" },
              { title: "60 Public Speaking Topics for Beginners", href: "/topics/public-speaking-topics-for-beginners" },
              { title: "75 Presentation Topics for School", href: "/topics/presentation-ideas-for-school" },
              { title: "Presentation Topic Generator", href: "/presentation-topic-generator" },
              ...IMPROMPTU_COLLECTIONS.map((c) => ({ title: c.h1, href: c.path })),
            ].map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="glass-card p-5 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--neon-cyan)] transition-all hover:translate-y-[-2px] hover:border-[var(--neon-cyan)]/30"
                style={{ fontFamily: "var(--font-display)" }}
              >
                {item.title} →
              </a>
            ))}
          </div>
        </section>
        <EditorsPicks
          heading="Eight Everyday Speech Prompts to Start With"
          intro="These eight prompts draw on your own experience, so no research is needed. Pick one, use the three talking points as your outline, and try a 60-second answer. Copy it into your notes or save it for your next practice."
          topics={speechStarterTopics}
        />
        <section className="max-w-3xl mx-auto px-4 sm:px-6 pb-16">
          <div className="glass-card p-8 sm:p-10">
            <h2 className="section-heading text-2xl sm:text-3xl text-[var(--text-primary)]">
              Frequently Asked Questions
            </h2>
            <div className="mt-6 space-y-6">
              {FAQ_ITEMS.map((item) => (
                <div key={item.question}>
                  <h3 className="text-base font-semibold text-[var(--text-primary)]">{item.question}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">{item.answer}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
        <KeepPlaying path="/speech" />
      </main>
      <Footer />
    </>
  );
}
