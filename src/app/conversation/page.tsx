import { utcDay } from "@/lib/utcDay";
import NextGenerator from "@/components/NextGenerator";
import DirectAnswer from "@/components/DirectAnswer";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import KeepPlaying from "@/components/KeepPlaying";
import TryNext from "@/components/TryNext";
import Breadcrumb from "@/components/Breadcrumb";
import TopicGenerator from "@/components/TopicGenerator";
import EditorsPicks from "@/components/EditorsPicks";
import { ModeIllustration } from "@/components/CategoryIllustration";
import { pickModeTopics } from "@/lib/editorial";
import FaqSchema from "@/components/FaqSchema";
import Link from "next/link";
import { hreflangAlternates, SITE_URL } from "@/i18n/config";
import type { Metadata } from "next";
import { topics } from "@/data/topics";
import SubEntry from "@/components/subs/SubEntry";
import RankBoost, { faqForSchema } from "@/components/RankBoost";
import { CONVERSATION_BOOST } from "@/data/rankBoost";

// ISR: hourly, so the server-rendered "today's starter" changes each UTC day.
export const revalidate = 3600;

// Old title (rollback, 2026-12-22 Item #2000, 62 chars): "Random Conversation Generator: 320 Topics to Talk About (2026)"
// Old desc  (rollback, 2026-12-22 Item #2000, 161 chars): "Today's conversation starter is ready at the top. Tap for 320 random conversation topics for dates, friends, work, parties and ESL, each with follow-up points. Free."
const TITLE = "Random Conversation Generator: 320 Topics to Talk About, Free, No Sign-Up";
const DESCRIPTION =
  "Need topics to talk about? Free random conversation generator with 320 instant starters & follow-up points for dates, friends, work & ESL. No login.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "conversation starters",
    "conversation topics",
    "conversation topic generator",
    "random conversation starters",
    "things to talk about",
    "questions to ask",
    "deep conversation topics",
    "conversation starters for adults",
  ],
  alternates: {
    canonical: "/conversation",
    languages: hreflangAlternates("/conversation"),
  },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: `${SITE_URL}/conversation`,
    siteName: "Random Topics",
    type: "website",
  },
};

const CONVERSATION_COLLECTIONS = [
  { title: "Deep Conversation Question Generator", detail: "50 original questions with relationship and setting filters", href: "/deep-conversation-question-generator" },
  { title: "Conversation Starters for Couples", detail: "Questions for dates and relationships", href: "/topics/conversation-starters-for-couples" },
  { title: "Conversation Topics for Teens", detail: "School-friendly prompts that feel natural", href: "/topics/conversation-topics-for-teens" },
  { title: "ESL Conversation Topics", detail: "Speaking practice by level and situation", href: "/topics/esl-conversation-topics" },
  { title: "Funny Conversation Topics", detail: "Light prompts for friends and parties", href: "/topics/funny-conversation-topics" },
  { title: "Questions to Ask Friends", detail: "Fresh questions for closer conversations", href: "/topics/random-questions-to-ask-friends" },
  { title: "Random Question Generator", detail: "Draw one question when the conversation needs a fresh direction", href: "/question-generator" },
  { title: "Hot Seat Questions", detail: "Take turns answering while the group gets to know one person", href: "/hot-seat-questions" },
  { title: "Philosophical Conversation Topics", detail: "Deep talk on meaning, truth and what makes a good life", href: "/conversation/philosophy" },
  { title: "Two Truths and a Lie Ideas", detail: "Turn introductions into a guessing game with examples", href: "/topics/two-truths-and-a-lie-ideas" },
  { title: "First-Date Conversation Topics", detail: "Low-pressure ways to keep a date flowing", href: "/topics/first-date-conversation-topics" },
  { title: "Date Ideas Generator", detail: "Random date ideas filtered by budget, place and vibe", href: "/date-ideas-generator" },
] as const;

const FAQ_ITEMS = [
  {
    question: "What are good conversation starters for shy people?",
    answer:
      "Start with low-pressure, universal topics like favorite movies, recent travel, or food preferences. Compliment something specific to create a natural entry point. Our generator lets you pick lighter categories if you prefer a gentler approach.",
  },
  {
    question: "How do I keep a conversation going when it stalls?",
    answer:
      "Use the thread-pulling technique: pick up on something the other person mentioned earlier and ask a deeper question about it. You can also switch senses — asking what something sounded, felt, or tasted like — to re-engage their imagination.",
  },
  {
    question: "Are random topics better than planned ones?",
    answer:
      "Both have their place. Random topics add spontaneity and surprise, which can lead to more authentic exchanges. Planned topics work well for structured settings like networking events. Our tool bridges both — generate a random prompt, then steer it wherever feels natural.",
  },
  {
    question: "How many conversation starters does this generator have?",
    answer:
      "Choose conversation starters from our curated topic collection. The generator shows the number matching your filters and avoids repeats until that pool is used. Broaden your filters for more options.",
  },
  {
    question: "Can I use these for ESL or language practice?",
    answer:
      "Absolutely. Many English teachers and language exchange partners use random conversation topics to practice fluency. The variety of subjects helps learners build vocabulary across multiple domains while keeping practice sessions engaging.",
  },
];

export default function ConversationPage() {
  // Server-side daily pick (UTC) so the first screen always shows a real
  // starter in the HTML, before anyone touches the generator.
  const pool = topics.filter((t) => t.modes.includes("conversation") && t.depth !== "deep");
  const today = pool[utcDay() % pool.length];
  const todayLabel = new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", timeZone: "UTC" });
  return (
    <>
      <FaqSchema items={[...FAQ_ITEMS, ...faqForSchema(CONVERSATION_BOOST.faq)]} />
      <Navbar />
      <main className="flex-1 mv-content mv-content-conversation">
        <Breadcrumb
          items={[
            { label: "Home", href: "/" },
            { label: "Conversation Topics" },
          ]}
        />
        <section className="max-w-3xl mx-auto px-4 sm:px-6 pt-6" data-today-starter>
          <div className="glass-card p-5 sm:p-6 text-center">
            <p className="text-xs uppercase tracking-widest text-[var(--neon-cyan)]">Today&apos;s conversation starter · {todayLabel}</p>
            <p className="mt-2 text-xl sm:text-2xl font-bold text-[var(--text-primary)]" style={{ fontFamily: "var(--font-display)" }}>{today.text}</p>
            {today.talkingPoints[0] && <p className="mt-2 text-sm text-[var(--text-muted)]">Follow-up: {today.talkingPoints[0]}</p>}
          </div>
        </section>
        <ModeIllustration mode="conversation" />
        <TopicGenerator
          initialMode="conversation"
          title="Conversation Topic Generator"
          subtitle="Need topics to talk about? Tap for 1 of 320 free instant conversation starters for dates, friends, work, parties, or ESL—each with follow-up points and zero signup."
        />
        <NextGenerator path="/conversation" />
        <div className="max-w-3xl mx-auto px-4 sm:px-6"><SubEntry product="bot" href="/slack-icebreaker-bot" text="Want a question like this posted to your team’s Slack, Discord or Teams channel every morning? Set it up in 2 minutes, free for 7 days." cta="Set up the icebreaker bot" /></div>
        <DirectAnswer question="What are good random topics to talk about right now?">
          A random conversation generator gives you topics to talk about in 1 click, so a chat never stalls. Draw from 320 free conversation starters for dates, friends, work, parties, and ESL practice—each with follow-up talking points, category/depth filters, no repeats, and zero signup.
        </DirectAnswer>
        <TryNext path="/conversation" />

        <section className="max-w-4xl mx-auto px-4 sm:px-6 pb-4">
          <div className="glass-card p-6 sm:p-8">
            <h2 className="text-lg sm:text-xl font-bold text-[var(--text-primary)]" style={{ fontFamily: "var(--font-display)" }}>
              Popular Conversation Starter Collections
            </h2>
            <p className="text-sm text-[var(--text-muted)] mt-2 mb-5">
              Generate a random conversation topic above, or choose a focused list for your group and situation.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {CONVERSATION_COLLECTIONS.map((collection) => (
                <Link prefetch={false}
                  key={collection.href}
                  href={collection.href}
                  className="rounded-xl border border-[rgba(255,255,255,0.06)] p-4 transition-all hover:border-[var(--neon-cyan)]/30 hover:bg-[rgba(0,229,255,0.04)]"
                >
                  <span className="block text-sm font-semibold text-[var(--text-primary)]">{collection.title}</span>
                  <span className="block text-xs text-[var(--text-muted)] mt-1">{collection.detail}</span>
                </Link>
              ))}
            </div>
          </div>
        </section>


        {/* SEO Content */}
        <section className="max-w-3xl mx-auto px-4 sm:px-6 py-16">
          <div className="glass-card p-8 sm:p-10">
            <h2 className="section-heading text-2xl sm:text-3xl mb-6 text-[var(--text-primary)]">
              Free Random Conversation Topic Generator
            </h2>
            <div className="space-y-4 text-[var(--text-secondary)] text-sm leading-relaxed">
              <p>
                Use this <strong>random conversation generator</strong> whenever you need something to talk
                about. Choose a category and depth, generate one or several prompts, then save or share the
                topics that fit. There is no account required, so it works for a quick date-night question,
                a classroom speaking activity, a team meeting, or a party.
              </p>
              <p>
                If you want the same starter for a whole group each day, use the <Link prefetch={false} href="/question-of-the-day" className="text-[var(--neon-cyan)] hover:underline">question of the day</Link>; when the talk winds down, switch to a game with <Link prefetch={false} href="/charades" className="text-[var(--neon-cyan)] hover:underline">random charades words</Link>.
              </p>
              <p>
                Conversation starters are questions or topics designed to spark meaningful dialogue between
                people. Whether you&apos;re meeting someone new, reconnecting with an old friend, or trying to
                liven up a dinner party, having a few good <strong>conversation topics</strong> ready can make
                all the difference. Our generator provides hundreds of curated prompts across categories like
                personal growth, travel, culture, technology, and more.
              </p>
              <p>
                Great conversations don&apos;t happen by accident. They start with the right question at the
                right time. A well-chosen <strong>discussion topic</strong> can transform an awkward silence
                into a memorable exchange. That&apos;s why we built this free tool — to give you an endless
                supply of interesting things to talk about, no matter the occasion.
              </p>

              <h3
                className="text-lg font-semibold text-[var(--text-primary)] pt-3"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Best Conversation Topics by Situation
              </h3>

              <h4 className="text-base font-semibold text-[var(--neon-pink)] pt-2">On a Date</h4>
              <p>
                First dates can be nerve-wracking, but having a few thoughtful questions ready helps both
                people relax. Ask about travel dreams, favorite childhood memories, or what they&apos;d do
                with a surprise day off. Avoid overly personal or controversial subjects early on — focus
                on topics that reveal personality and values without feeling like an interrogation. Looking
                for more date-specific ideas? Check out our guide
                to <Link prefetch={false} href="/topics/conversation-starters-for-couples" className="text-[var(--neon-cyan)] hover:underline">conversation starters for couples</Link>, or plan the outing itself with our{" "}
                <Link prefetch={false} href="/date-ideas-generator" className="text-[var(--neon-cyan)] hover:underline">date ideas generator</Link>.
              </p>

              <h4 className="text-base font-semibold text-[var(--neon-pink)] pt-2">At Work</h4>
              <p>
                Professional settings call for topics that are engaging but appropriate. Ask colleagues about
                recent projects they&apos;re excited about, industry trends, or weekend plans. Water-cooler
                conversations build rapport and trust, which research shows directly improves team
                collaboration and job satisfaction.
              </p>

              <h4 className="text-base font-semibold text-[var(--neon-pink)] pt-2">With Friends</h4>
              <p>
                Even close friends can fall into conversational ruts. Break the pattern with hypothetical
                questions (&quot;If you could live in any era, when?&quot;), nostalgia prompts, or deep
                questions about life goals. For fresh ideas,
                explore <Link prefetch={false} href="/topics/random-questions-to-ask-friends" className="text-[var(--neon-cyan)] hover:underline">random questions to ask friends</Link>. Closing out the year together? Try the
                <Link prefetch={false} href="/end-of-year-questions" className="text-[var(--neon-cyan)] hover:underline"> end of year questions</Link>.
                Keep everyone at dinner off their screens with the <Link prefetch={false} href="/phone-down-challenge" className="text-[var(--neon-cyan)] hover:underline">Phone Down Challenge</Link>.
              </p>

              <h4 className="text-base font-semibold text-[var(--neon-pink)] pt-2">With Family</h4>
              <p>
                Family gatherings benefit from topics everyone can participate in. Try asking about family
                history, sharing &quot;remember when&quot; stories, or discussing upcoming plans. Steer toward
                inclusive subjects that bridge generational gaps and help everyone feel heard.
              </p>

              <h3
                className="text-lg font-semibold text-[var(--text-primary)] pt-3"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Tips for Better Conversations
              </h3>
              <ul className="space-y-2 list-disc pl-5">
                <li><strong>Listen actively.</strong> The best conversationalists are great listeners. Show genuine interest by asking follow-up questions based on what the other person says.</li>
                <li><strong>Share, don&apos;t monologue.</strong> Aim for a balanced exchange. After answering a question yourself, turn it back to the other person.</li>
                <li><strong>Read the room.</strong> Pay attention to body language and energy. If someone seems uncomfortable with a topic, gracefully pivot to something lighter.</li>
                <li><strong>Be curious, not judgmental.</strong> Approach differing opinions with genuine curiosity. &quot;That&apos;s interesting — what made you think that?&quot; goes further than disagreeing.</li>
                <li><strong>Use open-ended questions.</strong> Questions that start with &quot;what,&quot; &quot;how,&quot; or &quot;why&quot; invite longer, more thoughtful responses than yes/no questions.</li>
              </ul>

              <h3
                className="text-lg font-semibold text-[var(--text-primary)] pt-3"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Frequently Asked Questions
              </h3>

              <h4 className="text-base font-semibold text-[var(--text-primary)] pt-2">What are good conversation starters for shy people?</h4>
              <p>
                Start with low-pressure, universal topics like favorite movies, recent travel, or food
                preferences. Compliment something specific (&quot;That&apos;s a great jacket — where&apos;d you
                get it?&quot;) to create a natural entry point. Our generator lets you pick lighter categories
                if you prefer a gentler approach.
              </p>

              <h4 className="text-base font-semibold text-[var(--text-primary)] pt-2">How do I keep a conversation going when it stalls?</h4>
              <p>
                Use the &quot;thread-pulling&quot; technique: pick up on something the other person mentioned
                earlier and ask a deeper question about it. You can also switch senses — &quot;What did that
                sound/feel/taste like?&quot; — to re-engage their imagination.
              </p>

              <h4 className="text-base font-semibold text-[var(--text-primary)] pt-2">Are random topics better than planned ones?</h4>
              <p>
                Both have their place. Random topics add spontaneity and surprise, which can lead to more
                authentic exchanges. Planned topics work well for structured settings like networking events.
                Our tool bridges both — generate a random prompt, then steer it wherever feels natural.
              </p>

              <h4 className="text-base font-semibold text-[var(--text-primary)] pt-2">How many conversation starters does this generator have?</h4>
              <p>
                Choose conversation starters from our curated topic collection. The generator shows
                the number matching your filters and avoids repeats until that pool is used.
                Broaden your filters for more options.
              </p>

              <h4 className="text-base font-semibold text-[var(--text-primary)] pt-2">Can I use these for ESL or language practice?</h4>
              <p>
                Absolutely. Many English teachers and language exchange partners use random conversation
                topics to practice fluency. The variety of subjects helps learners build vocabulary across
                multiple domains while keeping practice sessions engaging.
              </p>
            </div>
          </div>
        </section>

        <RankBoost sections={CONVERSATION_BOOST.sections} faq={CONVERSATION_BOOST.faq} />

        <EditorsPicks
          heading="Conversation Starters with Talking Points"
          intro="Eight picks from the conversation pool, spread across Light, Medium, and Deep. Each shows the talking points our editors attached — copy one for your next dinner, date, or meeting, or save it for later."
          topics={pickModeTopics("conversation")}
        />
        <KeepPlaying path="/conversation" />
      </main>
      <Footer />
    </>
  );
}
