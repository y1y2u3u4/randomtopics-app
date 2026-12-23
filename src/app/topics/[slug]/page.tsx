import { utcDay } from "@/lib/utcDay";
import { seoTitle } from "@/lib/seoTitle";
import NextListLink from "@/components/NextListLink";
import EthicsDiscussionCards from "@/components/EthicsDiscussionCards";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Breadcrumb from "@/components/Breadcrumb";
import Link from "next/link";
import { SEO_ARTICLES } from "@/data/seoContent";
import { articleToPages } from "@/data/internalLinks";
import { MODES, CATEGORIES } from "@/data/types";
import { hreflangAlternates } from "@/i18n/config";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ClassroomArt from "@/components/ClassroomArt";
import PrintButton from "@/components/PrintButton";
import InlineQuestionGenerator from "@/components/InlineQuestionGenerator";
import SubEntry from "@/components/subs/SubEntry";
import SubEntryFor from "@/components/subs/SubEntryFor";
import TryNext, { topicTryNext } from "@/components/TryNext";
import SpeechTimer from "@/components/SpeechTimer";
import ArticleGeneratorEntry from "@/components/ArticleGeneratorEntry";
import TwoTruthsRoundBuilder from "@/components/TwoTruthsRoundBuilder";
import EnglishPartyRound from "@/components/EnglishPartyRound";
import QuestionBankPlayer from "@/components/QuestionBankPlayerLazy";
import QuestionBankSections from "@/components/QuestionBankSections";
import { getQuestionBank } from "@/data/questionBanks/apply";
import RankBoost, { faqForSchema, renderInline } from "@/components/RankBoost";
import { ETHICAL_DILEMMA_BOOST, TOASTMASTERS_BOOST, TWO_TRUTHS_BOOST, type Boost } from "@/data/rankBoost";

const ARTICLE_BOOST: Record<string, Boost> = {
  "ethical-dilemma-questions": ETHICAL_DILEMMA_BOOST,
  "toastmasters-table-topics": TOASTMASTERS_BOOST,
  "two-truths-and-a-lie-ideas": TWO_TRUTHS_BOOST,
};

import { sectionId } from "@/lib/sectionId";

interface ArticlePageProps {
  params: Promise<{ slug: string }>;
}

const ARTICLE_CTA: Record<string, { href: string; text: string; label: string; emoji: string }> = {
  "would-you-rather-questions": {
    href: "/spin-the-wheel",
    text: "Not sure who answers first? Put the players on a wheel and spin.",
    label: "Spin the Wheel",
    emoji: "🎡",
  },
  "truth-or-dare-questions": {
    href: "/spin-the-wheel",
    text: "Not sure whose turn it is? Put the players on a wheel and spin.",
    label: "Spin the Wheel",
    emoji: "🎡",
  },
  "two-truths-and-a-lie-ideas": {
    href: "/two-truths-and-a-lie",
    text: "Prefer to write from scratch? Draw a themed prompt, then create your own two truths and one lie.",
    label: "Explore 30 Themed Prompts",
    emoji: "🎲",
  },
  "ethical-dilemma-questions": {
    href: "/argument-generator",
    text: "Ready to turn a dilemma into a structured discussion? Generate a claim and practice both sides.",
    label: "Try the Argument Generator",
    emoji: "⚖️",
  },
  "presentation-ideas-for-school": {
    href: "/presentation-topic-generator",
    text: "Need another presentation idea? Generate a topic by subject and difficulty, then use it to plan your next deck.",
    label: "Open the Presentation Topic Generator",
    emoji: "📊",
  },
  "public-speaking-topics-for-beginners": {
    href: "/speech",
    text: "Ready to practice instead of just reading? Generate a speech prompt and rehearse it against the built-in timer.",
    label: "Practice with the Speech Timer",
    emoji: "⏱️",
  },
  "conversation-topics-for-teens": {
    href: "/conversation",
    text: "Need a fresh prompt for the group? Generate a conversation topic and use its talking points to keep everyone involved.",
    label: "Open the Conversation Generator",
    emoji: "💬",
  },
  "toastmasters-table-topics": {
    href: "/table-topics-generator",
    text: "Ready to run a live round? Draw questions without repeats and keep every response inside the 1–2 minute meeting window.",
    label: "Open the Table Topics Generator + Timer",
    emoji: "🎙️",
  },
  "random-questions-to-ask-friends": {
    href: "/would-you-rather",
    text: "Want to turn your hangout into a fast-paced group game? Draw clean Would You Rather dilemmas or vote on Most Likely To.",
    label: "Play Would You Rather Next",
    emoji: "🤔",
  },
};

const ETHICAL_COLLECTIONS = [
  { title: "Ethical Dilemmas for Adults", detail: "50 original scenarios for relationships, money, family, privacy, and community", href: "/topics/ethical-dilemmas-for-adults" },
  { title: "Ethical Dilemmas for Students", detail: "50 classroom-ready cases with grade, activity, and time filters", href: "/topics/ethical-dilemmas-for-students" },
  { title: "Workplace Ethical Dilemmas", detail: "45 fictional cases for employees, managers, and team training", href: "/topics/workplace-ethical-dilemmas" },
] as const;

const ETHICAL_DEBATE_STEPS = [
  "Name every person or group affected by the decision.",
  "Identify the values in tension instead of reducing the case to right versus wrong.",
  "State the strongest argument for the choice you initially oppose.",
  "Choose a decision, then explain how you would reduce its remaining harm.",
] as const;

const TOASTMASTERS_PREP_STEPS = [
  "Point: answer the question in one clear sentence.",
  "Reason: give the strongest reason behind that answer.",
  "Example: add one brief story or concrete detail.",
  "Point: return to the opening idea for a deliberate close.",
] as const;

export function generateStaticParams() {
  return SEO_ARTICLES.map((article) => ({
    slug: article.slug,
  }));
}

// ISR: hourly, so the daily featured dilemma in the HTML changes each UTC day.
export const revalidate = 3600;

// Articles that show one item from the list on the first screen, rotating daily.
const DAILY_PICK: Record<string, string> = {
  "ethical-dilemma-questions": "Today\u2019s ethical dilemma",
};

export async function generateMetadata({ params }: ArticlePageProps): Promise<Metadata> {
  const { slug } = await params;
  const article = SEO_ARTICLES.find((a) => a.slug === slug);
  if (!article) return {};

  return {
    // metaTitle already carries the "| RandomTopics" brand suffix, so opt out
    // of the layout's "%s | Random Topic Generator" template — otherwise every
    // article title double-brands ("… | RandomTopics | Random Topic Generator")
    // and Google truncates or rewrites the redundant tail.
    title: { absolute: seoTitle(article.metaTitle) },
    description: article.metaDescription,
    alternates: {
      canonical: `/topics/${article.slug}`,
      languages: hreflangAlternates(`/topics/${article.slug}`),
    },
    openGraph: {
      title: seoTitle(article.metaTitle),
      description: article.metaDescription,
      url: `https://randomtopics.app/topics/${article.slug}`,
      siteName: "Random Topics",
      type: "article",
      publishedTime: article.publishDate,
      modifiedTime: article.lastModified,
    },
    twitter: {
      card: "summary_large_image",
      title: seoTitle(article.metaTitle),
      description: article.metaDescription,
    },
  };
}

export default async function ArticlePage({ params }: ArticlePageProps) {
  const { slug } = await params;
  const article = SEO_ARTICLES.find((a) => a.slug === slug);
  if (!article) notFound();
  const articleCta = ARTICLE_CTA[article.slug] ?? {
    href: "/",
    text: "Want more topics like these? Generate unlimited random topics instantly.",
    label: "Try the Generator — It's Free",
    emoji: "🎲",
  };

  const articleItems = article.sections.flatMap((section) => section.items);
  const boost = ARTICLE_BOOST[article.slug];
  const faqAll = [...article.faq, ...(boost ? boost.faq : [])];
  const dailyLabel = DAILY_PICK[article.slug];
  const dailyItem = dailyLabel ? articleItems[utcDay() % articleItems.length] : null;
  const isTwoTruths = article.slug === "two-truths-and-a-lie-ideas";
  const bank = getQuestionBank(article.slug);
  const bankInitial = bank && bank.kind === "wyr" ? bank.cats[0].entries[0] : undefined;
  const articleGeneratorSource = isTwoTruths ? "two_truths_ideas_article"
    : article.slug === "ethical-dilemma-questions" ? "ethical_dilemma_article"
      : article.slug === "toastmasters-table-topics" ? "toastmasters_article" : null;
  const currentRouting = articleToPages[article.slug];
  const explicitRelated = new Set(article.relatedLinks.map((link) => link.href));
  const contextualCollections = SEO_ARTICLES
    .filter((candidate) => candidate.slug !== article.slug)
    .filter((candidate) => !explicitRelated.has(`/topics/${candidate.slug}`))
    .map((candidate) => {
      const routing = articleToPages[candidate.slug];
      const sharedModes = currentRouting && routing
        ? routing.modes.filter((mode) => currentRouting.modes.includes(mode)).length
        : 0;
      const sharedCategories = currentRouting && routing
        ? routing.categories.filter((category) => currentRouting.categories.includes(category)).length
        : 0;
      return { candidate, score: sharedModes * 3 + sharedCategories * 2 };
    })
    .sort((left, right) => right.score - left.score || left.candidate.title.localeCompare(right.candidate.title))
    .slice(0, 6)
    .map(({ candidate }) => candidate);

  return (
    <>
      <Navbar />
      <main className="flex-1 mv-content mv-content-topic">
        <Breadcrumb
          items={[
            { label: "Home", href: "/" },
            { label: "Topics", href: "/topics" },
            { label: article.title },
          ]}
        />

        {/* Hero */}
        <div className={`text-center ${isTwoTruths || bank || article.slug === "ethical-dilemma-questions" || article.slug === "most-likely-to-questions" || article.slug === "random-questions-to-ask-friends" ? "pt-6 sm:pt-10 pb-6" : "pt-12 sm:pt-20 pb-8 sm:pb-12"} max-w-4xl mx-auto px-4 sm:px-6`}>
          <h1
            className="section-heading text-3xl sm:text-4xl lg:text-5xl font-extrabold mb-4 leading-[1.15] tracking-tight"
          >
            {article.heroTitle}
          </h1>
          <p className="text-base sm:text-lg text-[var(--text-muted)] max-w-2xl mx-auto leading-relaxed opacity-80">
            {article.heroSubtitle}
          </p>
          <p className="text-xs text-[var(--text-muted)] mt-3">
            Published: {new Date(article.publishDate).toLocaleDateString("en-US", {
              year: "numeric", month: "long", day: "numeric", timeZone: "UTC",
            })}
            {article.lastModified !== article.publishDate && (
              <> · Updated: {new Date(article.lastModified).toLocaleDateString("en-US", {
                year: "numeric", month: "long", day: "numeric", timeZone: "UTC",
              })}</>
            )}
          </p>
          <div className="mt-5 flex justify-center">
            <PrintButton
              heading={article.heroTitle}
              items={articleItems}
              intro={article.heroSubtitle}
              label="Print or save as PDF"
            />
          </div>
          {article.slug === "random-questions-to-ask-friends" && (
            <nav aria-label="Jump to question vibe" className="mt-4 flex flex-wrap justify-center gap-2">
              {article.sections.map((section) => (
                <a
                  key={section.heading}
                  href={`#${sectionId(section.heading)}`}
                  className="inline-flex min-h-9 items-center rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs font-medium text-[var(--text-secondary)] hover:border-[var(--neon-cyan)]/40 hover:text-[var(--neon-cyan)] transition-colors"
                >
                  {section.heading.replace(/ Questions$/, "").replace(/ Speed Round$/, "").replace(/ Better$/, "")} ({section.items.length})
                </a>
              ))}
            </nav>
          )}
          {dailyItem && (
            <div className="glass-card mt-6 p-5 sm:p-6 text-left" data-daily-pick>
              <p className="text-xs uppercase tracking-widest text-[var(--neon-cyan)]">
                {dailyLabel} · {new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", timeZone: "UTC" })}
              </p>
              <p className="mt-2 text-lg sm:text-xl font-semibold text-[var(--text-primary)] leading-relaxed">{dailyItem}</p>
              <p className="mt-2 text-xs text-[var(--text-muted)]">A new dilemma every day. Scroll for all {articleItems.length}, or draw one at random below.</p>
            </div>
          )}
        </div>
        {article.art && <ClassroomArt src={article.art.src} alt={article.art.alt} />}

        {/* Article Schema */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Article",
              headline: article.title,
              description: article.metaDescription,
              datePublished: article.publishDate,
              dateModified: article.lastModified,
              author: {
                "@type": "Organization",
                name: "Random Topics",
                url: "https://randomtopics.app",
              },
              publisher: {
                "@type": "Organization",
                name: "Random Topics",
                url: "https://randomtopics.app",
              },
              mainEntityOfPage: {
                "@type": "WebPage",
                "@id": `https://randomtopics.app/topics/${article.slug}`,
              },
            }),
          }}
        />
        {/* BreadcrumbList Schema */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "Home", item: "https://randomtopics.app" },
                { "@type": "ListItem", position: 2, name: "Topics", item: "https://randomtopics.app/topics" },
                { "@type": "ListItem", position: 3, name: article.title },
              ],
            }),
          }}
        />

        {isTwoTruths ? (
          <section className="max-w-3xl mx-auto px-4 sm:px-6 pb-10" aria-label="Build a two truths and a lie round">
            <TwoTruthsRoundBuilder />
            <script type="application/ld+json" dangerouslySetInnerHTML={{
              __html: JSON.stringify({
                "@context": "https://schema.org",
                "@type": "WebApplication",
                name: "Two Truths and a Lie Round Builder",
                url: "https://randomtopics.app/topics/two-truths-and-a-lie-ideas",
                applicationCategory: "EntertainmentApplication",
                operatingSystem: "Any",
                isAccessibleForFree: true,
                featureList: ["Audience filters", "No-repeat statement ideas", "Edit three statements", "Choose and reveal your lie", "Copy without the answer", "Local saving", "Share", "Print 120 ideas"],
              }),
            }} />
          </section>
        ) : null}

        {bank ? (
          <section className="max-w-3xl mx-auto px-4 sm:px-6 pb-8" aria-label={bank.kind === "wyr" ? "Random would you rather questions" : "Truth or dare party mode"}>
            <QuestionBankPlayer
              kind={bank.kind}
              cats={bank.cats.map((c) => ({ id: c.id, label: c.label }))}
              initial={bankInitial ? { a: bankInitial.a, b: bankInitial.b } : undefined}
            />
            <script type="application/ld+json" dangerouslySetInnerHTML={{
              __html: JSON.stringify({
                "@context": "https://schema.org",
                "@type": "WebApplication",
                name: bank.kind === "wyr" ? "Would You Rather Question Picker" : "Truth or Dare Party Mode",
                url: `https://randomtopics.app/topics/${article.slug}`,
                applicationCategory: "GameApplication",
                operatingSystem: "Any",
                isAccessibleForFree: true,
                featureList: bank.kind === "wyr"
                  ? ["Category filter", "Random question", "Two-option vote", "One question per screen", "Share image", "Copy link", "Printable list"]
                  : ["Category filter", "Players and turns", "Truth or dare choice", "Skip", "Full screen", "Share image", "Copy link", "Printable list"],
              }),
            }} />
          </section>
        ) : null}

        {article.slug === "ethical-dilemma-questions" ? (
            <section className="max-w-3xl mx-auto px-4 sm:px-6 pb-10">
              <InlineQuestionGenerator
                items={articleItems}
                groups={article.sections.map((section) => ({ label: section.heading, items: section.items }))}
                title="Try a Random Ethical Dilemma"
                description="Filter all 66 scenarios by type, draw without repeats, then copy, save, or share a complete discussion prompt."
                source="ethical_dilemma_article"
                actionLabel="Give Me a Dilemma"
                library={{ category: "philosophy", modes: ["debate", "conversation"], depth: "deep" }}
                support={{ title: "Four-step debate lens", items: [...ETHICAL_DEBATE_STEPS] }}
              />
              <SubEntry product="teacher" href="/teacher-warm-ups" text="Using these as bell ringers? Get a new warm-up every school day, by grade, ready for the projector." cta="See daily warm-ups" />
              <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{
                  __html: JSON.stringify({
                    "@context": "https://schema.org",
                    "@type": "WebApplication",
                    name: "Random Ethical Dilemma Generator",
                    url: "https://randomtopics.app/topics/ethical-dilemma-questions",
                    applicationCategory: "EducationalApplication",
                    operatingSystem: "Any",
                    isAccessibleForFree: true,
                    featureList: ["Category filters", "No-repeat prompts", "Debate framework", "Copy", "Save", "Share", "Print"],
                  }),
                }}
              />
            </section>
        ) : null}

        {article.slug === "book-club-questions" && (
          <section className="max-w-3xl mx-auto px-4 sm:px-6 pb-10">
            <InlineQuestionGenerator
              items={articleItems}
              groups={article.sections.map((section) => ({ label: section.heading.replace(/ Book Club Questions$/, ""), items: section.items }))}
              title="Pick a Random Book Club Question"
              description={`Draw from all ${articleItems.length} questions without repeats, or filter to openers, characters, themes, the ending, nonfiction or a genre. Copy it for the group chat or read it out at the table.`}
              source="book_club_article"
              actionLabel="Give Me a Question"
            />
          </section>
        )}

        {(article.slug === "random-topics-to-talk-about-with-friends" || article.slug === "psychology-topics-to-talk-about" || article.slug === "random-questions-to-ask-friends") && (
          <section className="max-w-3xl mx-auto px-4 sm:px-6 pb-10">
            <InlineQuestionGenerator
              items={articleItems}
              groups={article.sections.map((section) => ({ label: section.heading, items: section.items }))}
              title={
                article.slug === "psychology-topics-to-talk-about"
                  ? "Pick a Random Psychology Topic"
                  : article.slug === "random-questions-to-ask-friends"
                    ? "Instant Friend Question Generator (Funny, Deep & Weird)"
                    : "Pick a Random Topic to Talk About"
              }
              description={
                article.slug === "random-questions-to-ask-friends"
                  ? `Tap once to shuffle ${articleItems.length} funny, deep, weird & this-or-that questions to ask your friends across 6 vibes — no repeats, 1-click copy for texting or hangouts. Free, no signup.`
                  : `Draw from all ${articleItems.length} topics without repeats, or filter to one section. Copy it for the group chat or read it out loud.`
              }
              source={
                article.slug === "psychology-topics-to-talk-about"
                  ? "psychology_topics_article"
                  : article.slug === "random-questions-to-ask-friends"
                    ? "friends_questions_article"
                    : "friends_topics_article"
              }
              actionLabel={article.slug === "random-questions-to-ask-friends" ? "Give Me a Question" : "Give Me a Topic"}
            />
          </section>
        )}

        {article.slug === "most-likely-to-questions" && (
          <section className="max-w-3xl mx-auto px-4 sm:px-6 pb-10" aria-label="Play a round of Most Likely To">
            <EnglishPartyRound
              groups={article.sections.map((section) => ({ label: section.heading, items: section.items }))}
            />
          </section>
        )}

        {article.slug === "ethical-dilemma-questions" && <EthicsDiscussionCards />}

        {/* Intro */}
        <section className="max-w-3xl mx-auto px-4 sm:px-6 pb-10">
          <div className="glass-card p-8 sm:p-10">
            {isTwoTruths ? (
              <h2 id="two-truths-collection" className="mb-3 scroll-mt-24 text-2xl font-bold">{`All ${articleItems.length} statement ideas`}</h2>
            ) : null}
            {article.directAnswer ? (
              <p className="mb-4 text-[var(--text-primary)] text-base leading-relaxed">{article.directAnswer}</p>
            ) : null}
            <p className="text-[var(--text-secondary)] text-sm leading-relaxed">
              {article.intro}
            </p>
            {article.sections.length >= 3 && (
              <nav aria-label="On this page" className="mt-6 border-t border-white/10 pt-5">
                <p className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-3">On this page</p>
                <div className="flex flex-wrap gap-2">
                  {article.sections.map((section) => (
                    <a
                      key={section.heading}
                      href={`#${sectionId(section.heading)}`}
                      className="inline-flex min-h-11 items-center text-xs px-3 py-2 rounded-lg border border-white/10 text-[var(--text-secondary)] hover:text-[var(--neon-cyan)] hover:border-[var(--neon-cyan)]/30 transition-colors"
                    >
                      {section.heading}
                    </a>
                  ))}
                </div>
              </nav>
            )}
          </div>
        </section>

        {article.slug === "ethical-dilemma-questions" && (
          <>


            <section className="max-w-3xl mx-auto px-4 sm:px-6 pb-10">
              <div className="glass-card p-6 sm:p-8 border-[var(--neon-pink)]/20">
                <p className="text-xs font-bold uppercase tracking-widest text-[var(--neon-pink)]">Discussion method</p>
                <h2 className="mt-2 text-xl sm:text-2xl font-bold text-[var(--text-primary)]">How to Debate Ethical Dilemmas Fairly</h2>
                <p className="mt-2 text-sm leading-relaxed text-[var(--text-muted)]">
                  A useful ethics discussion tests competing duties instead of racing to the most popular answer. Apply this same four-step lens to any dilemma above.
                </p>
                <ol className="mt-5 grid gap-3 sm:grid-cols-2">
                  {ETHICAL_DEBATE_STEPS.map((step, index) => (
                    <li key={step} className="rounded-xl border border-white/10 bg-black/10 p-4 text-sm leading-relaxed text-[var(--text-secondary)]">
                      <span className="mr-2 font-bold text-[var(--neon-pink)]">{index + 1}.</span>{step}
                    </li>
                  ))}
                </ol>
              </div>
            </section>

            <section className="max-w-3xl mx-auto px-4 sm:px-6 pb-10">
              <div className="glass-card p-6 sm:p-8 border-[var(--neon-cyan)]/20">
                <p className="text-xs font-bold uppercase tracking-widest text-[var(--neon-cyan)]">Choose the right ethical collection</p>
                <h2 className="mt-2 text-xl sm:text-2xl font-bold text-[var(--text-primary)]">Ethical dilemmas by audience</h2>
                <p className="mt-2 text-sm leading-relaxed text-[var(--text-muted)]">Use this broad hub for quick moral dilemmas, or open a focused collection for original scenarios and audience-specific follow-ups.</p>
                <div className="mt-5 grid grid-cols-1 gap-3">
                  {ETHICAL_COLLECTIONS.map((collection) => (
                    <Link prefetch={false} key={collection.href} href={collection.href} className="rounded-xl border border-white/10 p-4 hover:border-[var(--neon-cyan)]/30 hover:bg-[rgba(0,229,255,0.04)] transition-colors">
                      <span className="block text-sm font-semibold text-[var(--text-primary)]">{collection.title} →</span>
                      <span className="block mt-1 text-xs text-[var(--text-muted)]">{collection.detail}</span>
                    </Link>
                  ))}
                </div>
              </div>
            </section>
          </>
        )}

        {article.slug === "toastmasters-table-topics" && (
          <>
            <section className="max-w-3xl mx-auto px-4 sm:px-6 pb-6">
              <InlineQuestionGenerator
                items={articleItems}
                groups={article.sections.map((section) => ({ label: section.heading, items: section.items }))}
                title="Practice a Random Table Topic"
                description="Draw a question, take a short breath, and answer for one to two minutes. The timer below keeps the drill meeting-ready."
                source="toastmasters_article"
                actionLabel="Draw a Table Topic"
                library={{ category: "business", modes: ["speech"], depth: "medium" }}
                support={{ title: "PREP response structure", items: [...TOASTMASTERS_PREP_STEPS] }}
              />
            </section>
            <section className="max-w-3xl mx-auto px-4 sm:px-6 pb-6">
              <div className="glass-card p-6 sm:p-8">
                <p className="text-xs font-bold uppercase tracking-widest text-[var(--neon-pink)]">Meeting-ready practice</p>
                <h2 className="mt-2 text-xl sm:text-2xl font-bold text-[var(--text-primary)]">Run a Complete Table Topics Drill</h2>
                <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                  Use one repeatable round so every prompt becomes useful speaking practice, not just another question list.
                </p>
                <ol className="mt-5 grid gap-3 sm:grid-cols-2">
                  {[
                    ["1", "Draw", "Pick one prompt above without previewing the list."],
                    ["2", "Think", "Take 15 seconds to choose one clear message and example."],
                    ["3", "Speak", "Start the timer and answer for one to two minutes."],
                    ["4", "Review", "Check your opening, structure, example, and final sentence."],
                  ].map(([number, heading, text]) => (
                    <li key={number} className="rounded-xl border border-white/10 bg-black/10 p-4">
                      <div className="flex items-start gap-3">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--neon-cyan)]/10 text-xs font-bold text-[var(--neon-cyan)]">{number}</span>
                        <div>
                          <h3 className="font-semibold text-[var(--text-primary)]">{heading}</h3>
                          <p className="mt-1 text-xs leading-5 text-[var(--text-muted)]">{text}</p>
                        </div>
                      </div>
                    </li>
                  ))}
                </ol>
                <div className="mt-5 flex flex-wrap gap-2 text-xs">
                  <Link prefetch={false} href="/table-topics-generator" className="mode-chip">Run live rounds with the focused generator</Link>
                  <Link prefetch={false} href="/5-minute-speech-topics" className="mode-chip">Practice a longer prepared talk</Link>
                </div>
              </div>
            </section>
            <section className="max-w-3xl mx-auto px-4 sm:px-6 pb-10">
              <SpeechTimer defaultSeconds={120} contentSource="toastmasters_article" toastmastersCues />
              <div className="mt-4 flex flex-wrap justify-center gap-2 text-xs">
                <Link prefetch={false} href="/table-topics-generator" className="mode-chip">Open the focused generator</Link>
                <Link prefetch={false} href="/impromptu-speech-topics" className="mode-chip">More impromptu practice</Link>
                <Link prefetch={false} href="/speech" className="mode-chip">Speech practice hub</Link>
              </div>
            </section>
          </>
        )}

        {article.slug === "presentation-ideas-for-school" && (
          <section className="max-w-3xl mx-auto px-4 sm:px-6 pb-10">
            <div className="glass-card p-6 sm:p-8 border-[var(--neon-cyan)]/20 text-center">
              <h2 className="text-xl font-bold text-[var(--text-primary)]">Need a topic matched to your subject and difficulty?</h2>
              <p className="mt-2 text-sm text-[var(--text-secondary)]">Use the focused generator for a presentation idea plus a slide-ready starting angle.</p>
              <Link prefetch={false} href="/presentation-topic-generator" className="btn-generate inline-flex mt-5 items-center gap-2 text-sm px-6 py-3">
                <span aria-hidden="true">📊</span> Generate a Presentation Topic
              </Link>
            </div>
          </section>
        )}

        {/* Content sections */}
        {bank ? (
          <QuestionBankSections bank={bank} midSlot={<TryNext path={`/topics/${slug}`} placement="mid" tools={topicTryNext(slug)} />} />
        ) : article.sections.reduce<{ elements: React.ReactNode[]; runningCount: number }>(
          (acc, section, sIdx) => {
            const startNum = acc.runningCount;
            acc.elements.push(
              <section id={sectionId(section.heading)} key={sIdx} className="max-w-3xl mx-auto px-4 sm:px-6 pb-10 scroll-mt-24">
                <div className="glass-card p-8 sm:p-10">
                  <h2
                    className="text-xl sm:text-2xl font-bold mb-2 text-[var(--text-primary)]"
                    style={{ fontFamily: "var(--font-display)" }}
                  >
                    {section.heading}
                  </h2>
                  {section.description && (
                    <p className="text-[var(--text-muted)] text-sm mb-5">{section.description}</p>
                  )}
                  <ol className="space-y-3" start={startNum + 1}>
                    {section.items.map((item, iIdx) => (
                      <li key={iIdx} data-statement-idea={isTwoTruths ? "true" : undefined} className="flex items-start gap-3">
                        <span aria-hidden="true" className="flex-shrink-0 min-w-6 h-6 px-1 rounded-full bg-[var(--neon-pink)]/10 text-[var(--neon-pink)] text-xs font-bold flex items-center justify-center mt-0.5">
                          {startNum + iIdx + 1}
                        </span>
                        <span className={`${isTwoTruths ? "text-base" : "text-sm"} text-[var(--text-secondary)] leading-relaxed`}>
                          {item}
                        </span>
                      </li>
                    ))}
                  </ol>
                </div>
              </section>
            );
            acc.runningCount = startNum + section.items.length;

            if (articleGeneratorSource &&
                (sIdx === Math.floor(article.sections.length / 2) - 1 || sIdx === article.sections.length - 1)) {
              acc.elements.push(
                <section key={`generator-entry-${sIdx}`} className="max-w-3xl mx-auto px-4 sm:px-6">
                  <ArticleGeneratorEntry
                    source={articleGeneratorSource}
                    surface={sIdx === article.sections.length - 1 ? "article_end" : "article_middle"}
                    description={isTwoTruths ? "Found an idea you like? Return to the builder to edit and copy your three statements. Your current round stays intact." : undefined}
                    actionLabel={isTwoTruths ? "Return to your round" : undefined}
                    generateOnClick={!isTwoTruths}
                  />
                </section>
              );
            }

            {/* Mid-content CTA after the middle section */}
            if (!isTwoTruths && sIdx === Math.floor(article.sections.length / 2) - 1) {
              acc.elements.push(
                <section key="mid-cta" className="max-w-3xl mx-auto px-4 sm:px-6 pb-10 text-center">
                  <div className="glass-card p-6 sm:p-8 border-[var(--neon-cyan)]/20 bg-gradient-to-r from-[rgba(0,229,255,0.04)] to-[rgba(255,45,120,0.04)]">
                    <p className="text-sm text-[var(--text-secondary)] mb-4">
                      {articleCta.text}
                    </p>
                    <Link prefetch={false}
                      href={articleCta.href}
                      className="btn-generate inline-flex items-center gap-2 text-sm px-6 py-3"
                    >
                      <span>{articleCta.emoji}</span> {articleCta.label}
                    </Link>
                  </div>
                </section>
              );
            }


            // Mid-article copy of the recommendation row: the end-of-page row sat below a
            // long list and was never reached (topic pages: 0 clicks / 106 views, Oct 28).
            if (sIdx === Math.floor(article.sections.length / 2) - 1) {
              acc.elements.push(<TryNext key="mid-next" path={`/topics/${slug}`} placement="mid" tools={topicTryNext(slug)} />);
            }

            return acc;
          },
          { elements: [], runningCount: 0 }
        ).elements}

        {isTwoTruths ? (
          <section className="max-w-3xl mx-auto px-4 sm:px-6 pb-10">
            <div className="glass-card p-6 sm:p-8">
              <h2 className="text-xl sm:text-2xl font-bold">How to make a believable round</h2>
              <ol className="mt-4 space-y-3 text-base leading-relaxed text-[var(--text-secondary)] list-decimal pl-5">
                <li>Choose two ideas you can honestly adapt to your life. Add one small, specific detail to each.</li>
                <li>Make the third statement false for you, but keep its length and tone similar to the truths.</li>
                <li>Read all three in any order, let the group discuss, and ask everyone to vote before you reveal the answer.</li>
                <li>Keep it comfortable: anyone can pass. Avoid passwords, confidential work details, or sensitive personal stories.</li>
              </ol>
              <p className="mt-4 text-base leading-relaxed text-[var(--text-secondary)]">For example, a real habit of making tea can become a believable false claim about making coffee. The builder cannot know your biography: you choose the lie. Keep the editor private, share the copied statements, and reveal your answer after voting.</p>
              <p className="mt-4 text-sm text-[var(--text-muted)]">These original starting points are grouped for work, school, light humor, and everyday conversation. They are suggestions to personalize, not facts to repeat unchanged.</p>
              <Link prefetch={false} href="/two-truths-and-a-lie" className="mt-3 inline-flex min-h-11 items-center text-base text-[var(--neon-cyan)] underline underline-offset-4">Need a theme instead of a statement? Explore the 30-prompt generator.</Link>
            </div>
          </section>
        ) : null}

        {/* One paid subscription entry (2026-10-24) on pages without a generator; below the article, never in the first screen. */}
        {article.slug === "conversation-topics-for-teens" && (
          <section className="max-w-3xl mx-auto px-4 sm:px-6 pb-10">
            <SubEntry product="teacher" after="view" href="/teacher-warm-ups" text="Teaching teens? Get a new class warm-up every school day for grades 6–8 or 9–12, ready for the projector." cta="See daily warm-ups" />
          </section>
        )}
        {(article.slug === "conversation-starters-for-couples" || article.slug === "couples-game-night-questions") && (
          <section className="max-w-3xl mx-auto px-4 sm:px-6 pb-10">
            <SubEntry product="couples" after="view" href="/couples-daily-question" text="Want one question a day for the two of you? You both answer, then the answers reveal together." cta="Try the couples daily question" />
          </section>
        )}

        <section className="max-w-3xl mx-auto px-4 sm:px-6 empty:hidden"><SubEntryFor path={`/topics/${slug}`} after="view" /></section>
        <NextListLink path={`/topics/${slug}`} />
        <TryNext path={`/topics/${slug}`} tools={topicTryNext(slug)} />

        {boost && <RankBoost sections={boost.sections} />}

        {/* FAQ Section with Schema */}
        {faqAll.length > 0 && (
          <section className="max-w-3xl mx-auto px-4 sm:px-6 pb-10">
            <div className="glass-card p-8 sm:p-10">
              <h2
                className="text-xl sm:text-2xl font-bold mb-6 text-[var(--text-primary)]"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Frequently Asked Questions
              </h2>
              <div className="space-y-5">
                {faqAll.map((f, i) => (
                  <div key={i}>
                    <h3 className="text-sm font-semibold text-[var(--text-primary)] mb-1.5">
                      {f.question}
                    </h3>
                    <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                      {renderInline(f.answer)}
                    </p>
                  </div>
                ))}
              </div>
            </div>
            <script
              type="application/ld+json"
              dangerouslySetInnerHTML={{
                __html: JSON.stringify({
                  "@context": "https://schema.org",
                  "@type": "FAQPage",
                  mainEntity: faqForSchema(faqAll).map((f) => ({
                    "@type": "Question",
                    name: f.question,
                    acceptedAnswer: {
                      "@type": "Answer",
                      text: f.answer,
                    },
                  })),
                }),
              }}
            />
          </section>
        )}


        {/* Explore Generators */}
        {articleToPages[article.slug] && (
          <section className="max-w-3xl mx-auto px-4 sm:px-6 pb-10">
            <div className="glass-card p-8 sm:p-10">
              <h2
                className="text-lg font-bold mb-4 text-[var(--text-primary)]"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Explore Generators
              </h2>
              <div className="flex flex-wrap gap-3">
                {articleToPages[article.slug].modes.map((modeSlug) => {
                  const mode = MODES.find((m) => m.slug === modeSlug);
                  return mode ? (
                    <Link prefetch={false}
                      key={mode.slug}
                      href={`/${mode.slug}`}
                      className="text-sm px-4 py-2 rounded-lg border border-[rgba(255,255,255,0.06)] text-[var(--text-secondary)] hover:text-[var(--neon-pink)] hover:border-[var(--neon-pink)]/30 hover:bg-[rgba(255,45,120,0.05)] transition-all"
                    >
                      {mode.emoji} {mode.label}
                    </Link>
                  ) : null;
                })}
                {articleToPages[article.slug].categories.map((catId) => {
                  const cat = CATEGORIES.find((c) => c.id === catId);
                  return cat ? (
                    <Link prefetch={false}
                      key={cat.id}
                      href={`/categories/${cat.id}`}
                      className="text-sm px-4 py-2 rounded-lg border border-[rgba(255,255,255,0.06)] text-[var(--text-secondary)] hover:text-[var(--neon-cyan)] hover:border-[var(--neon-cyan)]/30 hover:bg-[rgba(0,229,255,0.05)] transition-all"
                    >
                      {cat.emoji} {cat.label} Topics
                    </Link>
                  ) : null;
                })}
                {articleToPages[article.slug].tools?.map((tool) => (
                  <Link prefetch={false}
                    key={tool.href}
                    href={tool.href}
                    className="text-sm px-4 py-2 rounded-lg border border-[rgba(255,255,255,0.06)] text-[var(--text-secondary)] hover:text-[var(--neon-pink)] hover:border-[var(--neon-pink)]/30 hover:bg-[rgba(255,45,120,0.05)] transition-all"
                  >
                    {tool.emoji} {tool.label}
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Related Links */}
        {article.relatedLinks.length > 0 && (
          <section className="max-w-3xl mx-auto px-4 sm:px-6 pb-16">
            <div className="glass-card p-8 sm:p-10">
              <h2
                className="text-lg font-bold mb-4 text-[var(--text-primary)]"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Related Topics
              </h2>
              <div className="flex flex-wrap gap-3">
                {article.relatedLinks.map((link, i) => (
                  <Link prefetch={false}
                    key={i}
                    href={link.href}
                    className="text-sm px-4 py-2 rounded-lg border border-[rgba(255,255,255,0.06)] text-[var(--text-secondary)] hover:text-[var(--neon-cyan)] hover:border-[var(--neon-cyan)]/30 hover:bg-[rgba(0,229,255,0.05)] transition-all"
                  >
                    {link.label}
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* More Topic Collections */}
        <section className="max-w-3xl mx-auto px-4 sm:px-6 pb-10">
          <div className="glass-card p-8 sm:p-10">
            <h2 className="text-lg font-bold mb-4 text-[var(--text-primary)]" style={{ fontFamily: "var(--font-display)" }}>
              More Topic Collections
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {contextualCollections.map((a) => (
                  <Link prefetch={false}
                    key={a.slug}
                    href={`/topics/${a.slug}`}
                    className="text-sm p-3 rounded-lg border border-[rgba(255,255,255,0.06)] text-[var(--text-secondary)] hover:text-[var(--neon-cyan)] hover:border-[var(--neon-cyan)]/30 hover:bg-[rgba(0,229,255,0.05)] transition-all"
                  >
                    {a.title} →
                  </Link>
                ))}
            </div>
          </div>
        </section>

        {/* CTA to generator */}
        <section className="max-w-3xl mx-auto px-4 sm:px-6 pb-16 text-center">
          <Link prefetch={false}
            href={articleCta.href}
            className="btn-generate animate-pulse-glow inline-flex items-center gap-2 text-lg px-10 py-4"
          >
            <span>{articleCta.emoji}</span> {articleCta.label}
          </Link>
        </section>
      </main>
      <Footer />
    </>
  );
}
