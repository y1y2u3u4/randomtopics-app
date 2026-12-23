/* eslint-disable @next/next/no-html-link-for-pages -- cross-tool links use native <a href> for full-document Mediavine navigation (PR #410) */
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Breadcrumb from "@/components/Breadcrumb";
import TopicGenerator from "@/components/TopicGenerator";
import EditorsPicks from "@/components/EditorsPicks";
import CategoryIllustration from "@/components/CategoryIllustration";
import Link from "next/link";
import { CATEGORIES, MODES } from "@/data/types";
import type { Category } from "@/data/types";
import { categorySeoContent } from "@/data/categorySeoContent";
import { categoryToArticles } from "@/data/internalLinks";
import { pickCategoryTopics } from "@/lib/editorial";
import { topics } from "@/data/topics";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

interface CategoryPageProps {
  params: Promise<{ category: string }>;
}

export function generateStaticParams() {
  return CATEGORIES.map((cat) => ({
    category: cat.id,
  }));
}

export async function generateMetadata({ params }: CategoryPageProps): Promise<Metadata> {
  const { category } = await params;
  const cat = CATEGORIES.find((c) => c.id === category);
  const label = cat?.label ?? "Topics";
  const count = topics.filter((t) => t.category === (category as Category)).length;

  if (category === "philosophy") {
    return {
      title: { absolute: `Philosophy Topics: ${count} Deep Questions & Prompts (Free)` },
      description: `Explore ${count} curated philosophy topics on ethics, free will, consciousness & meaning of life. Spin a random prompt with talking points for free.`,
      alternates: {
        canonical: `/categories/${category}`,
      },
    };
  }

  return {
    title: { absolute: `Random ${label} Topics: ${count} Discussion Ideas & Prompts (2026)` },
    description: `Generate random ${label.toLowerCase()} topics for conversations, writing, debates, and more. ${cat?.description ?? "Explore interesting topics."}`,
    alternates: {
      canonical: `/categories/${category}`,
    },
  };
}

export default async function CategoryPage({ params }: CategoryPageProps) {
  const { category } = await params;
  const cat = CATEGORIES.find((c) => c.id === category);
  if (!cat) notFound();
  const label = cat.label;
  const seoContent = categorySeoContent[category as keyof typeof categorySeoContent];

  return (
    <>
      <Navbar />
      <main className="flex-1 mv-content mv-content-topic">
        <Breadcrumb
          items={[
            { label: "Home", href: "/" },
            { label: "Categories", href: "/categories" },
            { label: label },
          ]}
        />
        <CategoryIllustration category={category as Category} />
        {category === "education" && <section className="max-w-3xl mx-auto px-4 sm:px-6 py-4"><p className="glass-card p-5">Teaching a class? Free tools for the board: <Link prefetch={false} href="/this-or-that/kids" className="text-[var(--neon-cyan)] underline">this or that for kids</Link>, <Link prefetch={false} href="/would-you-rather/kids" className="text-[var(--neon-cyan)] underline">would you rather for kids</Link>, <Link prefetch={false} href="/topics/get-to-know-you-questions-for-students" className="text-[var(--neon-cyan)] underline">get to know you questions for students</Link>, <Link prefetch={false} href="/morning-meeting-questions" className="text-[var(--neon-cyan)] underline">morning meeting questions</Link>, <Link prefetch={false} href="/riddles-for-kids" className="text-[var(--neon-cyan)] underline">riddles for kids</Link>, a <Link prefetch={false} href="/classroom-timer" className="text-[var(--neon-cyan)] underline">classroom timer</Link>, a <Link prefetch={false} href="/classroom-noise-monitor" className="text-[var(--neon-cyan)] underline">classroom noise monitor</Link>, a <Link prefetch={false} href="/random-group-generator" className="text-[var(--neon-cyan)] underline">random group generator</Link> and our <a href="/research-topic-generator" className="text-[var(--neon-cyan)] underline">Random Research Topic Generator</a>.</p></section>}
        {(category === "science" || category === "psychology" || category === "history" || category === "business") && (
          <section className="max-w-3xl mx-auto px-4 sm:px-6 py-4">
            <p className="glass-card p-5 text-sm text-[var(--text-secondary)]">
              Need a paper or project question in {label.toLowerCase()}? Open our{" "}
              <a href="/research-topic-generator" className="font-semibold text-[var(--neon-cyan)] underline">
                Random Research Topic Generator
              </a>{" "}
              for 96 scoped research questions by field and difficulty — free, no login.
            </p>
          </section>
        )}
        {category === "sports" && <section className="max-w-3xl mx-auto px-4 sm:px-6 py-4"><p className="glass-card p-5">Want a sports game rather than a debate? Try the <Link prefetch={false} href="/random-nba-player-generator" className="text-[var(--neon-cyan)] underline">random NBA player generator</Link>: filter by team, era and position, lock your picks and get a daily random starting five.</p></section>}
        {category === "art-culture" && <section className="max-w-3xl mx-auto px-4 sm:px-6 py-4"><p className="glass-card p-5">Want to make art rather than discuss it? <Link prefetch={false} href="/random-drawing-generator" className="text-[var(--neon-cyan)] underline">Get a random drawing idea and sketch tip</Link>.</p></section>}
        <TopicGenerator
          initialCategory={category as Category}
          title={`${label} Topic Generator`}
          subtitle={cat.description}
        />

        {seoContent && (
          <>
            {/* Intro Section */}
            <section className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
              <div className="glass-card p-8 sm:p-10">
                <h2
                  className="text-xl sm:text-2xl font-bold text-[var(--text-primary)] mb-5"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  About {label} Topics
                </h2>
                <p className="text-[var(--text-secondary)] text-sm leading-relaxed">
                  {seoContent.intro}
                </p>
              </div>
            </section>

            {/* Popular Topics Section */}
            <section className="max-w-3xl mx-auto px-4 sm:px-6 pb-12">
              <div className="glass-card p-8 sm:p-10">
                <h2
                  className="text-xl sm:text-2xl font-bold text-[var(--text-primary)] mb-6"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  Popular {label} Topics
                </h2>
                <ul className="space-y-4">
                  {seoContent.sampleTopics.map((topic, i) => (
                    <li key={i} className="flex items-start gap-3">
                      <span className="flex-shrink-0 w-6 h-6 rounded-full bg-[var(--neon-cyan)]/15 text-[var(--neon-cyan)] text-xs font-bold flex items-center justify-center mt-0.5">
                        {i + 1}
                      </span>
                      <span className="text-[var(--text-secondary)] text-sm leading-relaxed">
                        {topic}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </section>

            {/* Editorial reference list: real topics + talking points from the curated DB */}
            <EditorsPicks
              heading={`${label} Topics with Talking Points`}
              intro={`Eight picks from our curated ${label.toLowerCase()} database, spread across Light, Medium, and Deep. Each comes with the talking points our editors attached — copy one straight into your notes, or save it for later.`}
              topics={pickCategoryTopics(category as Category)}
            />

            {/* Full library: every curated topic in this category, browsable */}
            {(() => {
              const all = topics.filter((t) => t.category === (category as Category));
              if (all.length === 0) return null;
              return (
                <section className="max-w-3xl mx-auto px-4 sm:px-6 pb-12">
                  <div className="glass-card p-8 sm:p-10">
                    <h2
                      className="text-xl sm:text-2xl font-bold text-[var(--text-primary)] mb-3"
                      style={{ fontFamily: "var(--font-display)" }}
                    >
                      Browse All {all.length} {label} Topics
                    </h2>
                    <p className="text-[var(--text-secondary)] text-sm leading-relaxed mb-6">
                      The complete curated {label.toLowerCase()} deck — the same database the generator
                      deals from, in one scannable list. Every entry passed the five-point bar in our{" "}
                      <Link prefetch={false} href="/how-we-curate" className="text-[var(--neon-cyan)] hover:underline">
                        editorial policy
                      </Link>{" "}
                      and ships with talking points in the generator above.
                    </p>
                    <ol className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-2">
                      {all.map((t, i) => (
                        <li
                          key={t.id}
                          className="flex items-start gap-2.5 text-[var(--text-secondary)] text-xs sm:text-sm leading-relaxed"
                        >
                          <span className="flex-shrink-0 w-6 text-right text-xs font-bold text-[var(--text-muted)] mt-0.5 tabular-nums">
                            {i + 1}.
                          </span>
                          {t.text}
                        </li>
                      ))}
                    </ol>
                  </div>
                </section>
              );
            })()}

            {/* FAQ Section */}
            <section className="max-w-3xl mx-auto px-4 sm:px-6 pb-16">
              <div className="glass-card p-8 sm:p-10">
                <h2
                  className="text-xl sm:text-2xl font-bold text-[var(--text-primary)] mb-6"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  Frequently Asked Questions
                </h2>
                <div className="space-y-6">
                  {seoContent.faqs.map((faq, i) => (
                    <div key={i}>
                      <h3
                        className="text-base font-semibold text-[var(--text-primary)] mb-2"
                        style={{ fontFamily: "var(--font-display)" }}
                      >
                        {faq.question}
                      </h3>
                      <p className="text-[var(--text-secondary)] text-sm leading-relaxed">
                        {faq.answer}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* Related Articles */}
            {categoryToArticles[category] && (
              <section className="max-w-3xl mx-auto px-4 sm:px-6 pb-12">
                <div className="glass-card p-8 sm:p-10">
                  <h2
                    className="text-xl sm:text-2xl font-bold text-[var(--text-primary)] mb-4"
                    style={{ fontFamily: "var(--font-display)" }}
                  >
                    Related {label} Articles
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {categoryToArticles[category].map((article, i) => (
                      <Link prefetch={false}
                        key={i}
                        href={article.href}
                        className="text-sm p-3 rounded-lg border border-[rgba(255,255,255,0.06)] text-[var(--text-secondary)] hover:text-[var(--neon-cyan)] hover:border-[var(--neon-cyan)]/30 hover:bg-[rgba(0,229,255,0.05)] transition-all"
                      >
                        {article.title} →
                      </Link>
                    ))}
                  </div>
                </div>
              </section>
            )}

            {/* Generator modes for this category */}
            <section className="max-w-3xl mx-auto px-4 sm:px-6 pb-12">
              <div className="glass-card p-8 sm:p-10">
                <h2
                  className="text-xl sm:text-2xl font-bold text-[var(--text-primary)] mb-4"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  {label} Generators
                </h2>
                <div className="flex flex-wrap gap-3">
                  {MODES.map((mode) => (
                    <Link prefetch={false}
                      key={mode.slug}
                      href={`/${mode.slug}/${category}`}
                      className="text-sm px-4 py-2 rounded-lg border border-[rgba(255,255,255,0.06)] text-[var(--text-secondary)] hover:text-[var(--neon-pink)] hover:border-[var(--neon-pink)]/30 hover:bg-[rgba(255,45,120,0.05)] transition-all"
                    >
                      {mode.emoji} {label} {mode.label}
                    </Link>
                  ))}
                </div>
              </div>
            </section>

            {/* FAQ JSON-LD Structured Data */}
            <script
              type="application/ld+json"
              dangerouslySetInnerHTML={{
                __html: JSON.stringify({
                  "@context": "https://schema.org",
                  "@type": "FAQPage",
                  mainEntity: seoContent.faqs.map((faq) => ({
                    "@type": "Question",
                    name: faq.question,
                    acceptedAnswer: {
                      "@type": "Answer",
                      text: faq.answer,
                    },
                  })),
                }),
              }}
            />
          </>
        )}

        {/* BreadcrumbList Schema */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "Home", item: "https://randomtopics.app" },
                { "@type": "ListItem", position: 2, name: "Categories", item: "https://randomtopics.app/categories" },
                { "@type": "ListItem", position: 3, name: label },
              ],
            }),
          }}
        />
      </main>
      <Footer />
    </>
  );
}
