/* eslint-disable @next/next/no-html-link-for-pages -- Mediavine requires full-document loads for cross-tool links */
import DirectAnswer from "@/components/DirectAnswer";
import ClassroomPackCard from "@/components/ClassroomPackCard";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Breadcrumb from "@/components/Breadcrumb";
import QuestionOfTheDay from "@/components/QuestionOfTheDay";
import FaqSchema from "@/components/FaqSchema";
import type { Metadata } from "next";
import { withSocial } from "@/lib/metadata/social";
import { hreflangAlternates } from "@/i18n/config";
import { QOTD_QUESTIONS, QOTD_CATEGORIES, qotdIndexForDate } from "@/data/questionOfTheDay";
import QotdListActions from "@/components/QotdListActions";
import KeepPlaying from "@/components/KeepPlaying";
import TryNext from "@/components/TryNext";
import QotdReturnPanel from "@/components/QotdReturnPanel";
import { QOTD_OCCASIONS } from "@/data/qotdOccasions";
import FactSheet from "@/components/FactSheet";
import HostPassEntry from "@/components/host/HostPassEntry";
import NextGenerator from "@/components/NextGenerator";
import TryOneMoreBar from "@/components/TryOneMoreBar";
import ToolSidebar, { TOOL_DESKTOP_SHELL_CLASS } from "@/components/ToolSidebar";

// ISR: regenerate hourly so the server-rendered "today's question" (UTC) stays
// current and crawlers always see a real question in the HTML, not a placeholder.
export const revalidate = 3600;

// Title and description carry today's date (UTC, refreshed by the hourly ISR
// above) so the result shows it is current. Old titles for rollback:
// (2026-10-21): "Question of the Day: Today's QOTD + 120 Question Ideas" (see docs/ctr-titles-2026-10-21.md).
// (2026-12-05, 48-49 chars): `Question of the Day – Today's QOTD (${day})`
// Old desc (rollback, 2026-12-05, 142 chars): `Copy today's free QOTD for your class, team or group chat. Explore 120 question ideas in 5 categories and browse the daily archive. No signup.`
// (2026-12-08, 57-58 chars): `Question of the Day (${day}) — Free QOTD & 120 Ideas`
// Old desc (rollback, 2026-12-08, 151 chars): `Get today's free Question of the Day in 1 click—or spin 120 curated ideas for class, work, kids & group chats. Instant copy & daily archive. No signup.`
// (2026-12-12, 57-58 chars): `Question of the Day (${day}): Daily Pick + 120 Ideas`
// Old desc (rollback, 2026-12-12, 146 chars): `Copy today's free Question of the Day in 1 click—or spin 120 curated ideas for class, work, kids & chats. Instant copy & daily archive. No signup.`
// (2026-12-17 pre-holiday-countdown, 57 chars): `Question of the Day: Free QOTD + 120 Ideas (${day})`
// Old desc (rollback, 2026-12-17 pre-holiday-countdown, 146 chars): `Get today's free Question of the Day (QOTD) in 1 click—or spin 120 curated ideas for class, work, kids & chats. Updated daily, free, no signup.`
// (2026-12-17 holiday-ctr, 48-49 chars): `Question of the Day (${day}): 120 Free QOTD Ideas`
// Old desc (rollback, 2026-12-17 holiday-ctr, 144 chars): `See today's free Question of the Day (QOTD) right now—or spin 120 instant ideas for classroom, work, kids & group chats. 1-click copy, no login.`
// (2026-12-18 Wave-18 #1737, 56-57 chars): `Question of the Day (${day}): Free Pick + 120 Ideas`
// Old desc (rollback, 2026-12-18 Wave-18 #1737, 148 chars): `Get today's Question of the Day (QOTD) + live vote right now—or spin 120 free ideas for classroom, work, kids & group chats. 1-click copy, no login.`
// (2026-12-19 Wave-34 #1835, 56-57 chars): `Question of the Day (${day}): 1-Tap QOTD + 120 Ideas`
// Old desc (rollback, 2026-12-19 Wave-34 #1835, 148 chars): `See today's Question of the Day (QOTD) + live vote now—1-click copy for class, Slack, kids & group chats, or spin 120 instant ideas. Free, no login.`
// (2026-12-20 Wave-43 #1901, 50-51 chars): `Question of the Day (${day}): QOTD for Class & Work`
// Old desc (rollback, 2026-12-20 Wave-43 #1901, 141 chars): `Today's free Question of the Day (QOTD) + live vote for classrooms, teams, Slack & friends—1-click copy or spin 120 daily prompts. No login.`
// (2026-12-22 Wave-46 #1987, 50-51 chars): `Question of the Day (${day}): Today's QOTD + Vote`
// Old desc (rollback, 2026-12-22 Wave-46 #1987, 145 chars): `See today's Question of the Day (QOTD) & vote live—1-click copy for class, Slack, Teams, kids & friends, or spin 120 daily ideas. Free, no login.`
export function generateMetadata(): Metadata {
  const day = new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
  return withSocial({
    title: { absolute: `Question of the Day (${day}): Free QOTD + 120 Ideas` },
    description: `Today's free Question of the Day (QOTD) for class, work, Slack & kids—updated daily with live vote, 1-click copy & 120 curated prompts. No login.`,
    keywords: [
      "question of the day",
      "question of the day ideas",
      "random question of the day",
      "qotd",
      "question of the day for kids",
      "daily question",
      "icebreaker question of the day",
    ],
    alternates: { canonical: "/question-of-the-day", languages: hreflangAlternates("/question-of-the-day") },
  });
}

const FAQ_ITEMS = [
  {
    question: "What is a question of the day?",
    answer:
      "A question of the day (QOTD) is a single, thoughtful question posed once a day to spark conversation — in classroom morning meetings, team Slack channels, family dinners, or journals. The ritual matters as much as the question: same time, one question, everyone answers. Choose a daily category for your group. Visitors using the same category and local date see the same question, and the browser can remember that category for tomorrow.",
  },
  {
    question: "What are good question of the day ideas?",
    answer:
      "Good QOTD questions are open-ended (no yes/no dead ends), answerable by everyone in the room in under a minute, and safe to answer honestly in public. Rotate flavors across the week: light and funny to start the week, curious mid-week, deeper on Fridays. Our bank tags every question by audience — classroom, work, kids, deep, and funny — so you can match the question to the room.",
  },
  {
    question: "How do teachers use a question of the day?",
    answer:
      "The classic pattern is the morning meeting: project the question, give students a minute to think, then share in pairs before a few answer aloud. It builds speaking confidence and community in under five minutes. Teachers also use QOTDs as journal warm-ups, exit tickets, or early-finisher prompts. Every classroom question in our bank is written for classroom discussion; teachers should check suitability for their group.",
  },
  {
    question: "How do teams use a question of the day at work?",
    answer:
      "Post it in a Slack or Teams channel each morning and let answers accumulate — it's the lowest-effort team ritual that actually builds connection, especially for remote teams. Keep answers optional, keep questions light on Mondays, and let anyone take over posting duty. The Work & Teams category is written to be safe and fun for professional settings.",
  },
  {
    question: "Does the question of the day change automatically?",
    answer:
      "Yes — the featured question is chosen deterministically from the bank based on the date, so it's identical for the same daily category and local date, and switches at midnight in your local timezone. Your daily-category preference is stored only in this browser; if browser storage is blocked, it lasts for this open page. If today's doesn't fit your group, hit Random Question and filter by category; the generator never repeats a question until you've seen the whole set.",
  },
  {
    question: "Can I copy today's question of the day for class, Slack, or group chat with no login?",
    answer:
      "Yes. Today's free Question of the Day (QOTD) is ready at the top of the page with 1-click copy for classroom whiteboards, Slack, Microsoft Teams, Discord, or family group chats—plus 120 instant ideas across 5 categories with no login or sign-up.",
  },
  {
    question: "Where can I find Christmas or seasonal question of the day ideas?",
    answer:
      "Use the December & Christmas QOTD card right below the generator to open our 40-prompt Christmas Question of the Day (2026 Christmas edition) for holiday parties, classrooms, and office teams, along with dedicated December, New Year, and January sets.",
  },
  {
    question: "Can I vote on today's question of the day or spin a random one for class, work, or kids?",
    answer:
      "Yes. Today's Question of the Day opens right at the top with a 1-tap quick vote (4 answers plus 'Something else'), 1-click copy for Slack, Teams, or class boards, and a Random Question spinner across 120 curated prompts in 5 categories—completely free with no login.",
  },
  {
    question: "How do I pick a fresh Question of the Day for morning meetings, Slack, or dinner?",
    answer:
      "Open this page for today's auto-updated Question of the Day, choose All, Classroom, Work, Kids, Deep, or Funny, then click Copy for group chat or tap Random Question to draw from 120 no-repeat prompts—free with no login.",
  },
];

// The complete question bank is rendered below for reading and printing.
export default function QuestionOfTheDayPage() {
  // Server-side (UTC) pick so the question is part of the crawlable HTML; the
  // client component re-checks against the visitor's local date after mount.
  const now = new Date();
  const initialIdx = qotdIndexForDate(new Date(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  const initialDateLabel = now.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
  return (
    <>
      <FaqSchema items={FAQ_ITEMS} />
      <Navbar />
      <main className="flex-1 mv-content mv-content-question-of-the-day">
        <Breadcrumb
          items={[
            { label: "Home", href: "/" },
            { label: "Question of the Day" },
          ]}
        />

        <div className={TOOL_DESKTOP_SHELL_CLASS}>
          <div className="min-w-0 flex-1 xl:max-w-[calc(100%-332px)]">
            {/* Hero */}
            <section className="max-w-3xl mx-auto px-4 sm:px-6 pt-6 pb-4 text-center">
              <p className="text-xs font-bold uppercase tracking-wider text-[var(--neon-cyan)] mb-2">
                Updated daily at midnight · Live vote · 120 curated QOTD ideas · Free, no login
              </p>
              <h1
                className="section-heading text-3xl sm:text-5xl font-extrabold mb-3"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Question <span className="gradient-text">of the Day</span> (QOTD)
              </h1>
              <p className="text-[var(--text-muted)] max-w-xl mx-auto">
                Today’s free Question of the Day (QOTD) is ready below—cast a 1-tap vote, copy in 1 click for class, Slack, Teams or group chats, or spin 120 fresh daily prompts.
              </p>
            </section>

            <QuestionOfTheDay initialIdx={initialIdx} initialDateLabel={initialDateLabel} />
            <TryOneMoreBar path="/question-of-the-day" />
            <NextGenerator path="/question-of-the-day" />
            <HostPassEntry generator="question-of-the-day" />
        <p className="mt-6 px-4 text-sm text-[var(--text-secondary)] max-w-xl mx-auto leading-relaxed text-center">
          {`A question of the day is one short prompt everyone answers on the same day: a classroom bell-ringer, a stand-up icebreaker, or a family dinner starter. Pick one of ${QOTD_CATEGORIES.length} categories (classroom, work, kids, deep, or funny); everyone on the same category and local date gets the same question, and a new one appears at midnight in your time zone.`}
        </p>
        <div className="pt-6">
          <DirectAnswer question="What is today's question of the day?">
            {`Today's free question of the day (QOTD) is ready at the top of this page and refreshes automatically at midnight in your time zone. Filter ${QOTD_QUESTIONS.length} curated ideas across ${QOTD_CATEGORIES.length} categories (classroom, work, kids, deep, funny) and copy in one click with no signup.`}
          </DirectAnswer>
        </div>
        <TryNext path="/question-of-the-day" />
        <p className="max-w-3xl mx-auto px-4 py-4"><a href="/question-of-the-day/archive" className="text-[var(--neon-cyan)] hover:underline">Browse the daily QOTD archive</a></p>
        <QotdReturnPanel />
        <ClassroomPackCard pack="question-of-the-day" page="/question-of-the-day" />
        <p className="max-w-3xl mx-auto px-4 sm:px-6 pt-4 text-sm text-[var(--text-secondary)]">
          Want today&apos;s question on your class site?{" "}
          <a href="/question-of-the-day-widget" className="text-[var(--neon-cyan)] hover:underline">Embed the free question of the day widget</a>{" "}
          in Google Sites, Canvas or Notion — it updates itself every day. Running a server?{" "}
          <a href="/discord-qotd-bot" className="text-[var(--neon-cyan)] hover:underline">Get QOTD ideas for Discord that work as polls</a>.
        </p>

        <section className="max-w-3xl mx-auto px-4 sm:px-6 pt-8">
          <div className="glass-card p-5 sm:p-6 mb-4 border-[var(--neon-pink)]/25 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[var(--neon-pink)]">🎄 December seasonal set</p>
              <h2 className="mt-1 text-lg font-bold text-[var(--text-primary)]">Christmas Question of the Day</h2>
              <p className="mt-1 text-xs leading-relaxed text-[var(--text-muted)]">
                40 holiday QOTD ideas for kids, classrooms, families and work — ready for a 25-day countdown or a holiday party warm-up.
              </p>
            </div>
            <div className="flex flex-wrap gap-2 shrink-0">
              <a href="/question-of-the-day/christmas" className="inline-flex min-h-11 items-center rounded-xl border border-[var(--neon-cyan)]/35 bg-[rgba(0,229,255,0.06)] px-4 py-2 text-xs font-semibold text-[var(--neon-cyan)] hover:border-[var(--neon-cyan)] transition-colors">
                🎄 Open Christmas QOTD →
              </a>
              <a href="/charades/christmas" className="inline-flex min-h-11 items-center rounded-xl border border-white/15 px-4 py-2 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--neon-cyan)]/40 transition-colors">
                🎅 Christmas Charades
              </a>
              <a href="/secret-santa-generator" className="inline-flex min-h-11 items-center rounded-xl border border-white/15 px-4 py-2 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--neon-cyan)]/40 transition-colors">
                🎁 Secret Santa Generator
              </a>
              <a href="/icebreaker-questions" className="inline-flex min-h-11 items-center rounded-xl border border-white/15 px-4 py-2 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--neon-cyan)]/40 transition-colors">
                🧊 Icebreaker Questions
              </a>
              <a href="/random-bible-verse-generator" className="inline-flex min-h-11 items-center rounded-xl border border-white/15 px-4 py-2 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--neon-cyan)]/40 transition-colors">
                📖 Random Bible Verse
              </a>
              <a href="/random-quote-generator" className="inline-flex min-h-11 items-center rounded-xl border border-white/15 px-4 py-2 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--neon-cyan)]/40 transition-colors">
                💬 Random Quote Generator
              </a>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <a href="/question-of-the-day-for-students" className="glass-card p-6 border-[var(--neon-cyan)]/20 hover:border-[var(--neon-cyan)]/40 transition-colors">
              <p className="text-xs font-bold uppercase tracking-wider text-[var(--neon-cyan)]">For classrooms</p>
              <h2 className="mt-2 text-lg font-bold text-[var(--text-primary)]">Question of the Day for Students</h2>
              <p className="mt-2 text-xs leading-relaxed text-[var(--text-muted)]">180 grade-aware prompts, classroom filters, facilitation notes, and printable five-day plans.</p>
            </a>
            <a href="/question-of-the-day-for-work" className="glass-card p-6 border-[var(--neon-pink)]/20 hover:border-[var(--neon-pink)]/40 transition-colors">
              <p className="text-xs font-bold uppercase tracking-wider text-[var(--neon-pink)]">For teams</p>
              <h2 className="mt-2 text-lg font-bold text-[var(--text-primary)]">Question of the Day for Work</h2>
              <p className="mt-2 text-xs leading-relaxed text-[var(--text-muted)]">120 professional prompts for remote, hybrid, onboarding, meetings, and retrospectives.</p>
            </a>
            <a href="/funny-question-of-the-day" className="glass-card p-6 border-[var(--neon-yellow)]/20 hover:border-[var(--neon-yellow)]/40 transition-colors">
              <p className="text-xs font-bold uppercase tracking-wider text-[var(--neon-yellow)]">For an easy laugh</p>
              <h2 className="mt-2 text-lg font-bold text-[var(--text-primary)]">Funny Question of the Day</h2>
              <p className="mt-2 text-xs leading-relaxed text-[var(--text-muted)]">100 audience-safe funny prompts, daily rotation, filters, and printable five-day plans.</p>
            </a>
          </div>
          <p className="mt-4 text-center text-sm text-[var(--text-muted)]">
            Seasonal sets:{" "}
            <a href="/question-of-the-day/november" className="text-[var(--neon-cyan)] hover:underline">November question of the day</a>,{" "}
            <a href="/question-of-the-day/thanksgiving" className="text-[var(--neon-cyan)] hover:underline">Thanksgiving</a>,{" "}
            <a href="/question-of-the-day/december" className="text-[var(--neon-cyan)] hover:underline">December</a>,{" "}
            <a href="/question-of-the-day/christmas" className="text-[var(--neon-cyan)] hover:underline">Christmas</a>,{" "}
            <a href="/question-of-the-day/new-year" className="text-[var(--neon-cyan)] hover:underline">New Year</a> and{" "}
            <a href="/question-of-the-day/january" className="text-[var(--neon-cyan)] hover:underline">January</a>.
          </p>
        </section>


        <article aria-label="Question of the Day ideas, guide and FAQ" className="mv-article-body entry-content">
        <nav id="question-ideas" aria-label="Browse question ideas by category" className="max-w-3xl mx-auto px-4 sm:px-6 pt-8 scroll-mt-24">
          <h2 className="text-xl font-bold">Browse all {QOTD_QUESTIONS.length} question-of-the-day ideas</h2>
          <p className="mt-2 text-sm text-[var(--text-muted)]">Jump to a category to read its questions. The filters above choose your next random draw.</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {QOTD_CATEGORIES.map((cat) => <a key={cat.id} href={`#ideas-${cat.id}`} className="inline-flex min-h-11 items-center rounded-xl border border-white/10 px-3 py-2 text-sm text-[var(--neon-cyan)]">{cat.emoji} {cat.label} · {QOTD_QUESTIONS.filter((item) => item.c === cat.id).length}</a>)}
          </div>
        </nav>

        {/* Complete crawlable question bank by audience */}
        {QOTD_CATEGORIES.map((cat) => (
          <section key={cat.id} id={`ideas-${cat.id}`} className="max-w-3xl mx-auto px-4 sm:px-6 pt-8 scroll-mt-24">
            <div className="glass-card p-8 sm:p-10">
              <h2
                className="text-xl sm:text-2xl font-bold mb-2 text-[var(--text-primary)]"
                style={{ fontFamily: "var(--font-display)" }}
              >
                {cat.emoji} Question of the Day Ideas: {cat.label}
              </h2>
              <ul className="space-y-2 mt-4">
                {QOTD_QUESTIONS.filter((item) => item.c === cat.id).map(({ q }) => (
                  <li key={q} data-qotd-question="true" className="flex gap-3 items-start text-sm text-[var(--text-secondary)] leading-relaxed">
                    <span className="text-[var(--neon-cyan)] shrink-0">•</span>
                    <div className="min-w-0 flex-1"><span>{q}</span><QotdListActions question={q} category={cat.id} index={QOTD_QUESTIONS.findIndex((item) => item.q === q)} /></div>
                  </li>
                ))}
              </ul>
              <p className="text-xs text-[var(--text-muted)] mt-4">
                {QOTD_QUESTIONS.filter((x) => x.c === cat.id).length} {cat.label.toLowerCase()} questions in the daily rotation. <a href="#qotd-generator" className="text-[var(--neon-cyan)] underline underline-offset-4">Back to today’s question and generator ↑</a>
              </p>
            </div>
          </section>
        ))}

        <FactSheet
          heading="Question of the Day at a glance"
          updated="2026-12-21"
          rows={[
            ["What it is", `A free daily question for classrooms, teams and families: ${QOTD_QUESTIONS.length} editor-written questions, one shown per day, plus a quick vote.`],
            ["Categories", QOTD_CATEGORIES.map((c) => `${c.label} (${QOTD_QUESTIONS.filter((q) => q.c === c.id).length})`).join(", ")],
            ["When it changes", "At midnight in your own time zone. The page HTML uses midnight UTC until your browser loads."],
            ["Who sees the same question", "Everyone who picks the same category on the same date, so a whole class or team can answer together."],
            ["Daily vote", "4 suggested answers plus \u201cSomething else\u201d."],
            ["Cost and signup", "Free, no account. Copy, share or print the full list of questions."],
          ]}
          stepsName="How to use the question of the day"
          steps={[
            "Pick a category (or All) and read today\u2019s question.",
            "Post it in your class, Slack or Teams channel, or read it aloud.",
            "Give everyone 1\u20132 minutes to answer, then vote or share answers.",
            "Come back tomorrow for a new question, or tap for a random one now.",
          ]}
        />

        {/* SEO content + FAQ */}
        <section className="max-w-3xl mx-auto px-4 sm:px-6 py-16">
          <div className="glass-card p-8 sm:p-10">
            <h2 className="section-heading text-2xl sm:text-3xl mb-6 text-[var(--text-primary)]">
              How to Run a Question-of-the-Day Ritual
            </h2>
            <div className="space-y-4 text-[var(--text-secondary)] text-sm leading-relaxed">
              <p>
                The power of a <strong>question of the day</strong> isn&apos;t the question — it&apos;s
                the ritual. One question, same time every day, everyone welcome to answer. In
                classrooms that&apos;s the morning meeting; on teams it&apos;s the 9 a.m. Slack post;
                at home it&apos;s the dinner-table opener. Keep answers short, never force
                participation, and let the streak build: by week three, people start showing up
                curious about what today&apos;s question will be.
              </p>
              <p>
                Need more than one a day? Our{" "}
                <a href="/question-generator" className="text-[var(--neon-cyan)] hover:underline">random question generator</a>{" "}
                deals unlimited questions,{" "}
                <a href="/would-you-rather" className="text-[var(--neon-cyan)] hover:underline">Would You Rather</a>{" "}
                sparks instant either/or votes, the{" "}
                <a href="/icebreaker" className="text-[var(--neon-cyan)] hover:underline">icebreaker generator</a>{" "}
                is tuned for meetings and events, and{" "}
                <a href="/topics/get-to-know-you-questions-for-adults" className="text-[var(--neon-cyan)] hover:underline">get-to-know-you questions</a>{" "}
                go deeper for new groups. Want a debate or timed speech instead? Try{" "}
                <a href="/topics/ethical-dilemma-questions" className="text-[var(--neon-cyan)] hover:underline">ethical dilemma questions</a>, the{" "}
                <a href="/debate" className="text-[var(--neon-cyan)] hover:underline">debate topic generator</a>, or our{" "}
                <a href="/speech" className="text-[var(--neon-cyan)] hover:underline">speech topic generator</a>. For journaling instead of discussion, use the{" "}
                <a href="/journal-prompts" className="text-[var(--neon-cyan)] hover:underline">journal prompt generator</a>. Hosting a holiday party or game night? Try our{" "}
                <a href="/christmas-name-generator" className="text-[var(--neon-cyan)] hover:underline">Christmas name generator</a>,{" "}
                <a href="/games-that-shaped-me" className="text-[var(--neon-cyan)] hover:underline">Games That Shaped Me 3×3 grid</a>, or{" "}
                <a href="/scattergories-list-generator" className="text-[var(--neon-cyan)] hover:underline">Scattergories list generator</a>.
              </p>

              <h3
                className="text-lg font-semibold text-[var(--text-primary)] pt-3"
                style={{ fontFamily: "var(--font-display)" }}
              >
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
        <section id="qotd-occasions" className="max-w-3xl mx-auto px-4 sm:px-6 pb-12">
          <div className="glass-card p-8 sm:p-10">
            <h2 className="text-xl sm:text-2xl font-bold text-[var(--text-primary)] mb-3" style={{ fontFamily: "var(--font-display)" }}>
              More Question of the Day Ideas by Occasion
            </h2>
            <p className="text-sm text-[var(--text-secondary)] mb-6">
              Extra questions for specific moments, outside the daily rotation. Copy one into Slack, Teams or the whiteboard when the day calls for it.
            </p>
            <div className="grid sm:grid-cols-2 gap-6">
              {QOTD_OCCASIONS.map((o) => (
                <div key={o.id} id={`qotd-${o.id}`}>
                  <h3 className="text-base font-semibold text-[var(--text-primary)] mb-2">{o.emoji} {o.title}</h3>
                  <ul className="list-disc pl-5 space-y-1 text-sm text-[var(--text-secondary)]">
                    {o.questions.map((q) => <li key={q}>{q}</li>)}
                  </ul>
                </div>
              ))}
            </div>

            <h2 className="text-xl sm:text-2xl font-bold text-[var(--text-primary)] mt-10 mb-3" style={{ fontFamily: "var(--font-display)" }}>
              Sample Answers to Get People Started
            </h2>
            <div className="space-y-3 text-sm leading-relaxed text-[var(--text-secondary)]">
              <p><strong className="text-[var(--text-primary)]">&ldquo;What&apos;s one small thing that made you smile this week?&rdquo;</strong> &mdash; &ldquo;My neighbor&apos;s dog figured out how to open the gate and came to say hi at 7 a.m.&rdquo; Short, specific and a little funny is the tone to model.</p>
              <p><strong className="text-[var(--text-primary)]">&ldquo;If you could instantly master one school subject, which would you pick?&rdquo;</strong> &mdash; &ldquo;Chemistry, so I&apos;d finally know why my cookies go flat.&rdquo; A reason in one line invites follow-up questions.</p>
              <p><strong className="text-[var(--text-primary)]">&ldquo;Which app could you not work without?&rdquo;</strong> &mdash; &ldquo;My calendar. If it&apos;s not in there, it doesn&apos;t exist.&rdquo; When the host answers first, quieter people join in.</p>
            </div>

            <h2 className="text-xl sm:text-2xl font-bold text-[var(--text-primary)] mt-10 mb-3" style={{ fontFamily: "var(--font-display)" }}>
              Question of the Day Mistakes to Avoid
            </h2>
            <ul className="list-disc pl-5 space-y-2 text-sm leading-relaxed text-[var(--text-secondary)]">
              <li><strong className="text-[var(--text-primary)]">Making it mandatory.</strong> Answering should stay optional; a forced answer turns a warm-up into a chore.</li>
              <li><strong className="text-[var(--text-primary)]">Asking about sensitive topics.</strong> Skip politics, religion, money, health and family situations in mixed groups &mdash; keep it to preferences, memories and small wins.</li>
              <li><strong className="text-[var(--text-primary)]">Going too deep too early.</strong> Start with light and funny questions; save reflective ones for groups that already trust each other.</li>
              <li><strong className="text-[var(--text-primary)]">Letting it run long.</strong> One or two minutes per person is enough. The daily habit matters more than any single answer.</li>
              <li><strong className="text-[var(--text-primary)]">Never reading the answers.</strong> Reply, react or bring an answer up later &mdash; that&apos;s what makes people keep answering.</li>
            </ul>

            <h2 className="text-xl sm:text-2xl font-bold text-[var(--text-primary)] mt-10 mb-3" style={{ fontFamily: "var(--font-display)" }}>
              Question of the Day vs. Icebreaker Questions
            </h2>
            <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
              An icebreaker is a one-off opener for a group that is meeting for the first time or starting an event. A question of the day is a repeating ritual: the same slot every day, one question, short answers, building familiarity over weeks. Use the <a href="/icebreaker" className="text-[var(--neon-cyan)] hover:underline">icebreaker generator</a> for kickoffs and workshops, and this page for the daily habit &mdash; or pick a set made for your group: <a href="/question-of-the-day-for-work" className="text-[var(--neon-cyan)] hover:underline">work</a>, <a href="/question-of-the-day-for-students" className="text-[var(--neon-cyan)] hover:underline">students</a>, <a href="/funny-question-of-the-day" className="text-[var(--neon-cyan)] hover:underline">funny</a> or <a href="/couples-daily-question" className="text-[var(--neon-cyan)] hover:underline">couples</a>.
            </p>
          </div>
        </section>
        </article>
        <KeepPlaying path="/question-of-the-day" />
          </div>
          <ToolSidebar path="/question-of-the-day" />
        </div>
      </main>
      <Footer />
    </>
  );
}
