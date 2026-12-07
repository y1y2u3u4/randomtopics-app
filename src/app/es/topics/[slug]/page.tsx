import PublicAdPlacement from "@/components/PublicAdPlacement";
import { seoTitle } from "@/lib/seoTitle";
import NextListLink from "@/components/NextListLink";
import { listAdAfter } from "@/lib/listAdPlacement";
import { PracticeSelectedTopic } from "@/components/TopicHandoff";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Breadcrumb from "@/components/Breadcrumb";
import Link from "@/components/PartyFlowLink";
import { SEO_ARTICLES_ES } from "@/data/seoContent.es";
import { articleToPages } from "@/data/internalLinks";
import { MODES, CATEGORIES } from "@/data/types";
import { MODE_LABELS, CATEGORY_LABELS } from "@/i18n/dictionaries";
import { hreflangAlternates, SITE_URL } from "@/i18n/config";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PrintButton from "@/components/PrintButton";
import InlineQuestionGenerator from "@/components/InlineQuestionGenerator";
import ArticleGeneratorEntry from "@/components/ArticleGeneratorEntry";
import { ES_CONTROVERSIAL_SUPPORT } from "@/data/controversialDiscussion.es";
import PartyCategoryEntry from "@/components/PartyCategoryEntry";
import SpanishPartyRound from "@/components/SpanishPartyRound";
import NextGenerator from "@/components/NextGenerator";
import SubEntry from "@/components/subs/SubEntry";
import TryNext from "@/components/TryNext";
import EsExtraBlocks from "@/components/EsExtraBlocks";
import { ES_ARTICLE_EXTRAS } from "@/data/seoExtras.es";
import SubEntryFor from "@/components/subs/SubEntryFor";
import ClassroomQuestionGenerator from "@/components/ClassroomQuestionGenerator";
import ClassroomToolLinksEs from "@/components/ClassroomToolLinksEs";
import { KIDS_GRADES_ES, KIDS_JOURNAL_PROMPTS_ES, KIDS_JOURNAL_THEMES_ES } from "@/data/kidsQuestions.es";

function sectionId(heading: string) {
  return heading
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

interface ArticlePageProps {
  params: Promise<{ slug: string }>;
}

const ARTICLE_CTA_ES: Record<string, { href: string; text: string; label: string; emoji: string }> = {
  "most-likely-to-questions": {
    href: "/es/most-likely-to",
    text: "¿Quieres seguir jugando sin leer la lista en orden? Saca una pregunta nueva con cada clic.",
    label: "Abrir el Generador de Quién Es Más Probable",
    emoji: "👉",
  },
  "controversial-topics-to-discuss": {
    href: "/es/debate",
    text: "¿Quieres practicar una postura al azar? Genera un tema y usa los puntos de apoyo para defender ambos lados.",
    label: "Abrir el Generador de Debate",
    emoji: "⚔️",
  },
  "public-speaking-topics-for-beginners": {
    href: "/es/speech",
    text: "Elige un tema, genera una propuesta y ensaya tu discurso con el temporizador integrado.",
    label: "Practicar Oratoria con Temporizador",
    emoji: "⏱️",
  },
  "presentation-ideas-for-school": {
    href: "/es/generador-de-temas-para-exponer",
    text: "¿Necesitas otra idea para tu presentación? Genera un tema según el área y el nivel, con un enfoque listo para convertir en diapositivas.",
    label: "Abrir el Generador de Temas para Exponer",
    emoji: "📊",
  },
  "conversation-topics-for-teens": {
    href: "/es/conversation",
    text: "Saca una pregunta nueva para la clase, la familia o el grupo juvenil y usa sus puntos para continuar la conversación.",
    label: "Abrir el Generador de Conversación",
    emoji: "💬",
  },
};

const MOST_LIKELY_COLLECTIONS_ES = [
  { title: "Para amigos", detail: "45 preguntas de aventuras, hábitos y amistad", href: "/es/topics/quien-es-mas-probable-amigos" },
  { title: "Para parejas", detail: "45 preguntas románticas y de complicidad", href: "/es/topics/quien-es-mas-probable-parejas" },
  { title: "Preguntas fuertes", detail: "45 preguntas intensas para grupos con confianza", href: "/es/topics/quien-es-mas-probable-preguntas-fuertes" },
  { title: "Para amigas", detail: "45 preguntas para noches de chicas y pijamadas", href: "/es/topics/quien-es-mas-probable-amigas" },
  { title: "Preguntas incómodas", detail: "45 preguntas vergonzosas y comprometedoras", href: "/es/topics/quien-es-mas-probable-preguntas-incomodas" },
  { title: "Preguntas chistosas", detail: "45 preguntas graciosas aptas para todos", href: "/es/topics/quien-es-mas-probable-preguntas-chistosas" },
] as const;

export function generateStaticParams() {
  return SEO_ARTICLES_ES.map((article) => ({ slug: article.slug }));
}

export async function generateMetadata({ params }: ArticlePageProps): Promise<Metadata> {
  const { slug } = await params;
  const article = SEO_ARTICLES_ES.find((a) => a.slug === slug);
  if (!article) return {};

  return {
    title: { absolute: seoTitle(article.metaTitle) },
    description: article.metaDescription,
    alternates: {
      canonical: `/es/topics/${article.slug}`,
      languages: hreflangAlternates(`/topics/${article.slug}`),
    },
    openGraph: {
      title: seoTitle(article.metaTitle),
      description: article.metaDescription,
      url: `${SITE_URL}/es/topics/${article.slug}`,
      siteName: "Random Topics",
      locale: "es_ES",
      type: "article",
      publishedTime: article.publishDate,
      modifiedTime: article.lastModified,
    },
  };
}

export default async function ArticlePageEs({ params }: ArticlePageProps) {
  const { slug } = await params;
  const article = SEO_ARTICLES_ES.find((a) => a.slug === slug);
  if (!article) notFound();
  const articleCta = ARTICLE_CTA_ES[article.slug] ?? {
    href: "/es",
    text: "¿Quieres más temas como estos? Genera temas al azar ilimitados al instante.",
    label: "Prueba el Generador — Es Gratis",
    emoji: "🎲",
  };
  const extras = ES_ARTICLE_EXTRAS[article.slug];
  const faqItems = extras ? [...article.faq, ...extras.faq] : article.faq;
  const articleItems = article.sections.flatMap((section) => section.items);
  const isControversial = article.slug === "controversial-topics-to-discuss";
  // Mid-list ad: not on pages whose list items carry their own buttons (practice / category entries) or expandable cards.
  const listAdIndex = isControversial || article.slug === "public-speaking-topics-for-beginners" || article.slug === "most-likely-to-questions"
    ? -1 : listAdAfter(article.sections.map((section) => section.items.length));
  const discussionByPrompt = new Map(ES_CONTROVERSIAL_SUPPORT.map((item) => [item.prompt, item]));
  const printableItems = isControversial ? articleItems.map((prompt) => `${prompt}\n${discussionByPrompt.get(prompt)?.items.join("\n") ?? ""}`) : articleItems;

  return (
    <>
      <Navbar />
      <main className="flex-1 mv-content mv-content-topic" lang="es">
        <Breadcrumb
          items={[
            { label: "Inicio", href: "/es" },
            { label: "Temas", href: "/es/topics" },
            { label: article.title },
          ]}
        />

        <div className={`text-center ${isControversial || article.slug === "most-likely-to-questions" ? "pt-8 sm:pt-12 pb-6" : "pt-12 sm:pt-20 pb-8 sm:pb-12"} max-w-4xl mx-auto px-4 sm:px-6`}>
          <h1 className="section-heading text-3xl sm:text-4xl lg:text-5xl font-extrabold mb-4 leading-[1.15] tracking-tight">
            {article.heroTitle}
          </h1>
          <p className="text-base sm:text-lg text-[var(--text-muted)] max-w-2xl mx-auto leading-relaxed opacity-80">
            {article.heroSubtitle}
          </p>
          {article.slug === "most-likely-to-questions" && (
            <p className="mt-3 text-sm sm:text-base text-[var(--text-secondary)] max-w-2xl mx-auto leading-relaxed">
              En «quién es más probable» alguien lee una pregunta y, a la de tres, todos señalan a la persona del grupo que más encaja; quien recibe más votos gana la ronda. Aquí tienes 100 preguntas para amigos, parejas, el trabajo, adolescentes, familia y fiestas, con versiones divertidas y fuertes. Juega rondas de 5 o 10 preguntas. Gratis y sin registro.
            </p>
          )}
          <p className="text-xs text-[var(--text-muted)] mt-3">
            Publicado: {new Date(article.publishDate).toLocaleDateString("es-ES", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" })}
            {article.lastModified !== article.publishDate && (
              <> · Actualizado: {new Date(article.lastModified).toLocaleDateString("es-ES", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" })}</>
            )}
          </p>
          <div className="mt-5 flex justify-center">
            <PrintButton
              heading={article.heroTitle}
              items={printableItems}
              intro={article.heroSubtitle}
              label="Imprimir o guardar como PDF"
              locale="es"
            />
          </div>
        </div>

        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Article",
              inLanguage: "es",
              headline: article.title,
              description: article.metaDescription,
              datePublished: article.publishDate,
              dateModified: article.lastModified,
              author: { "@type": "Organization", name: "Random Topics", url: SITE_URL },
              publisher: { "@type": "Organization", name: "Random Topics", url: SITE_URL },
              mainEntityOfPage: { "@type": "WebPage", "@id": `${SITE_URL}/es/topics/${article.slug}` },
            }),
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "Inicio", item: `${SITE_URL}/es` },
                { "@type": "ListItem", position: 2, name: "Temas", item: `${SITE_URL}/es/topics` },
                { "@type": "ListItem", position: 3, name: article.title },
              ],
            }),
          }}
        />

        {isControversial && (
          <section className="max-w-3xl mx-auto px-4 sm:px-6 pb-8">
            <InlineQuestionGenerator items={articleItems}
              groups={article.sections.map((section) => ({ label: section.heading, items: section.items }))}
              itemSupport={ES_CONTROVERSIAL_SUPPORT}
              title="Prepara un debate con dos perspectivas"
              description="Elige un tema, explora dos perspectivas y una pregunta de seguimiento. Copia la ficha completa o guárdala para tu grupo."
              source="es_controversial_article" locale="es" actionLabel="Elegir un tema de debate"
              library={{ category: "philosophy", modes: ["debate", "conversation"], depth: "deep" }} />
            <p className="mt-4 text-sm leading-relaxed text-[var(--text-muted)]">Las perspectivas son puntos de partida para razonar, no hechos demostrados ni recomendaciones. Comprueba las afirmaciones con fuentes, adapta el tema a la edad del grupo y permite pasar. Las 55 fichas están disponibles en la lista y en la versión para imprimir.</p>
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@type": "WebApplication", name: "Generador de temas controversiales", url: `${SITE_URL}/es/topics/${article.slug}`, inLanguage: "es", applicationCategory: "EducationalApplication", operatingSystem: "Any", isAccessibleForFree: true, featureList: ["55 fichas de debate", "Filtros por tema", "Dos perspectivas y seguimiento", "Sin repeticiones", "Copiar", "Guardar", "Compartir", "Imprimir"] }) }} />
          </section>
        )}

        {article.slug === "most-likely-to-questions" && (
          <section className="max-w-3xl mx-auto px-4 sm:px-6 pb-10">
            <SpanishPartyRound
              groups={article.sections.map((section) => ({ label: section.heading, items: section.items }))}
            />
            <NextGenerator path="/es/topics/most-likely-to-questions" />
            <SubEntry product="couples" locale="es" href="/es/pregunta-diaria-pareja" text="¿Jugando en pareja? Recibid una pregunta al día para los dos: cada uno responde y las respuestas se revelan a la vez." cta="Probar la pregunta diaria" />
          </section>
        )}

        <section className="max-w-3xl mx-auto px-4 sm:px-6 pb-10">
          <div className="glass-card p-8 sm:p-10">
            <p className="text-[var(--text-secondary)] text-sm leading-relaxed">{article.intro}</p>
            {article.sections.length >= 3 && (
              <nav aria-label="Contenido de la página" className="mt-6 border-t border-white/10 pt-5">
                <p className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-3">En esta página</p>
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

        {article.slug === "most-likely-to-questions" && (
          <section className="max-w-3xl mx-auto px-4 sm:px-6 pb-10">
            <div className="glass-card p-6 sm:p-8 border-[var(--neon-cyan)]/20">
              <p className="text-xs font-bold uppercase tracking-widest text-[var(--neon-cyan)]">Elige según el grupo</p>
              <h2 className="mt-2 text-xl sm:text-2xl font-bold text-[var(--text-primary)]">Colecciones de Quién es más probable</h2>
              <p className="mt-2 text-sm leading-relaxed text-[var(--text-muted)]">Usa la lista completa para mezclar estilos, o abre una colección de 45 preguntas escrita específicamente para tu grupo.</p>
              <div className="mt-5 grid grid-cols-1 gap-3">
                {MOST_LIKELY_COLLECTIONS_ES.map((collection) => (
                  <Link prefetch={false} key={collection.href} href={collection.href} className="rounded-xl border border-white/10 p-4 hover:border-[var(--neon-cyan)]/30 hover:bg-[rgba(0,229,255,0.04)] transition-colors">
                    <span className="block text-sm font-semibold text-[var(--text-primary)]">{collection.title} →</span>
                    <span className="block mt-1 text-xs text-[var(--text-muted)]">{collection.detail}</span>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}



        {/* Kids journal generator (2026-10-16): added above the article; the article copy is unchanged. */}
        {article.slug === "writing-prompts-for-kids" && (
          <div id="diario-ninos" data-kids-journal-es>
            <ClassroomQuestionGenerator
              questions={KIDS_JOURNAL_PROMPTS_ES}
              grades={KIDS_GRADES_ES}
              themes={KIDS_JOURNAL_THEMES_ES}
              title="Generador de temas de diario para niños"
              subtitle={`${KIDS_JOURNAL_PROMPTS_ES.length} ideas para escribir en el diario, por edad y tema. Una por clic, proyéctala en la pizarra o imprime la lista.`}
              emoji="📓"
              source="kids_journal_es"
              printHeading="Temas de diario para niños"
              headingLevel="h2"
              firstPrompt="Pulsa el botón para ver un tema de diario"
              locale="es"
            />
            <div className="h-8 sm:h-12" />
          </div>
        )}

        {article.slug === "presentation-ideas-for-school" && (
          <section className="max-w-3xl mx-auto px-4 sm:px-6 pb-10">
            <div className="glass-card p-6 sm:p-8 border-[var(--neon-cyan)]/20 text-center">
              <h2 className="text-xl font-bold text-[var(--text-primary)]">¿Necesitas un tema según la asignatura y el nivel?</h2>
              <p className="mt-2 text-sm text-[var(--text-secondary)]">El generador especializado entrega una idea y un enfoque que puedes convertir directamente en diapositivas.</p>
              <Link prefetch={false} href="/es/generador-de-temas-para-exponer" className="btn-generate inline-flex mt-5 items-center gap-2 text-sm px-6 py-3">
                <span aria-hidden="true">📊</span> Generar un Tema para Exponer
              </Link>
            </div>
          </section>
        )}

        {article.sections.reduce<{ elements: React.ReactNode[]; runningCount: number }>(
          (acc, section, sIdx) => {
            const startNum = acc.runningCount;
            acc.elements.push(
              <section id={sectionId(section.heading)} key={sIdx} className="max-w-3xl mx-auto px-4 sm:px-6 pb-10 scroll-mt-24">
                <div className="glass-card p-8 sm:p-10">
                  <h2 className="text-xl sm:text-2xl font-bold mb-2 text-[var(--text-primary)]" style={{ fontFamily: "var(--font-display)" }}>
                    {section.heading}
                  </h2>
                  {section.description && <p className="text-[var(--text-muted)] text-sm mb-5">{section.description}</p>}
                  <ol start={startNum + 1} className="space-y-3">
                    {section.items.map((item, iIdx) => (
                      <li key={iIdx} id={article.slug === "public-speaking-topics-for-beginners" ? `es-public-speaking-${startNum + iIdx}` : undefined} data-discussion-card={isControversial ? "true" : undefined} className="flex items-start gap-3">
                        <span className="flex-shrink-0 w-6 h-6 rounded-full bg-[var(--neon-pink)]/10 text-[var(--neon-pink)] text-xs font-bold flex items-center justify-center mt-0.5">
                          {startNum + iIdx + 1}
                        </span>
                        <div className="min-w-0 flex-1 text-sm text-[var(--text-secondary)] leading-relaxed">
                          <p>{item}</p>
                          {article.slug === "public-speaking-topics-for-beginners" && <PracticeSelectedTopic source="es_article" topic={{ id: `es-public-speaking-${startNum + iIdx}`, text: item, category: "education", modes: ["speech"], depth: "light", talkingPoints: [] }} />}
                          {isControversial ? <details className="mt-2 rounded-xl border border-white/10 px-4 py-2">
                            <summary className="min-h-11 cursor-pointer py-3 font-semibold text-[var(--neon-cyan)]">Ver perspectivas y seguimiento</summary>
                            <ul className="space-y-3 pb-3">{discussionByPrompt.get(item)?.items.map((point) => <li key={point}>{point}</li>)}</ul>
                          </details> : null}
                        </div>
                      </li>
                    ))}
                  </ol>
                  {article.slug === "most-likely-to-questions" && <PartyCategoryEntry groupIndex={sIdx} />}
                </div>
              </section>
            );
            acc.runningCount = startNum + section.items.length;

            if ((article.slug === "most-likely-to-questions" || isControversial) &&
                (sIdx === Math.floor(article.sections.length / 2) - 1 || sIdx === article.sections.length - 1)) {
              acc.elements.push(
                <section key={`generator-entry-${sIdx}`} className="max-w-3xl mx-auto px-4 sm:px-6">
                  <ArticleGeneratorEntry source={isControversial ? "es_controversial_article" : "es_most_likely_article"} locale="es"
                    generateOnClick={false} actionLabel="Volver al generador"
                    description={isControversial ? "Vuelve a tu pregunta actual para copiarla o guardarla; después puedes sacar otra." : "Vuelve a tu ronda para seguir jugando, copiar las preguntas o guardarlas."}
                    surface={sIdx === article.sections.length - 1 ? "article_end" : "article_middle"} />
                </section>
              );
            }

            if (sIdx === Math.floor(article.sections.length / 2) - 1) {
              acc.elements.push(
                <section key="mid-cta" className="max-w-3xl mx-auto px-4 sm:px-6 pb-10 text-center">
                  <div className="glass-card p-6 sm:p-8 border-[var(--neon-cyan)]/20 bg-gradient-to-r from-[rgba(0,229,255,0.04)] to-[rgba(255,45,120,0.04)]">
                    <p className="text-sm text-[var(--text-secondary)] mb-4">
                      {articleCta.text}
                    </p>
                    <Link prefetch={false} href={articleCta.href} className="btn-generate inline-flex items-center gap-2 text-sm px-6 py-3">
                      <span>{articleCta.emoji}</span> {articleCta.label}
                    </Link>
                  </div>
                </section>
              );
            }
            if (sIdx === listAdIndex) acc.elements.push(<PublicAdPlacement key="list-ad" path={`/es/topics/${slug}`} placement="list" />);
            // Mid-article copy of the recommendation row (end-of-page row was rarely reached).
            if (sIdx === Math.floor(article.sections.length / 2) - 1) {
              acc.elements.push(<TryNext key="mid-next" path={`/es/topics/${slug}`} placement="mid" locale="es" />);
            }
            return acc;
          },
          { elements: [], runningCount: 0 }
        ).elements}

        {extras && <EsExtraBlocks blocks={extras.blocks} />}
        <NextListLink path={`/es/topics/${slug}`} />
        <TryNext path={`/es/topics/${slug}`} tools={extras?.tryNext} locale="es" />

        <section className="max-w-3xl mx-auto px-4 sm:px-6 empty:hidden"><SubEntryFor path={`/es/topics/${slug}`} after="view" /></section>

        {article.slug === "conversation-starters-for-couples" && (
          <section className="max-w-3xl mx-auto px-4 sm:px-6 pb-10">
            <SubEntry product="couples" after="view" locale="es" href="/es/pregunta-diaria-pareja" text="¿Queréis una pregunta al día para los dos? Cada uno responde y las respuestas se revelan a la vez." cta="Probar la pregunta diaria" />
          </section>
        )}

        {faqItems.length > 0 && (
          <section className="max-w-3xl mx-auto px-4 sm:px-6 pb-10">
            <div className="glass-card p-8 sm:p-10">
              <h2 className="text-xl sm:text-2xl font-bold mb-6 text-[var(--text-primary)]" style={{ fontFamily: "var(--font-display)" }}>
                Preguntas Frecuentes
              </h2>
              <div className="space-y-5">
                {faqItems.map((f, i) => (
                  <div key={i}>
                    <h3 className="text-sm font-semibold text-[var(--text-primary)] mb-1.5">{f.question}</h3>
                    <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{f.answer}</p>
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
                  inLanguage: "es",
                  mainEntity: faqItems.map((f) => ({
                    "@type": "Question",
                    name: f.question,
                    acceptedAnswer: { "@type": "Answer", text: f.answer },
                  })),
                }),
              }}
            />
          </section>
        )}

        {/* End-of-page unit sits below the FAQ text, away from the Play next cards. */}
        <PublicAdPlacement path={`/es/topics/${slug}`} />

        {articleToPages[article.slug] && (
          <section className="max-w-3xl mx-auto px-4 sm:px-6 pb-10">
            <div className="glass-card p-8 sm:p-10">
              <h2 className="text-lg font-bold mb-4 text-[var(--text-primary)]" style={{ fontFamily: "var(--font-display)" }}>
                Explora los Generadores
              </h2>
              <div className="flex flex-wrap gap-3">
                {articleToPages[article.slug].modes.map((modeSlug) => {
                  const mode = MODES.find((m) => m.slug === modeSlug);
                  return mode ? (
                    <Link prefetch={false}
                      key={mode.slug}
                      href={`/es/${mode.slug}`}
                      className="text-sm px-4 py-2 rounded-lg border border-[rgba(255,255,255,0.06)] text-[var(--text-secondary)] hover:text-[var(--neon-pink)] hover:border-[var(--neon-pink)]/30 hover:bg-[rgba(255,45,120,0.05)] transition-all"
                    >
                      {mode.emoji} {MODE_LABELS.es[mode.id].label}
                    </Link>
                  ) : null;
                })}
                {articleToPages[article.slug].categories.map((catId) => {
                  const cat = CATEGORIES.find((c) => c.id === catId);
                  return cat ? (
                    <Link prefetch={false}
                      key={cat.id}
                      href={`/es/categories/${cat.id}`}
                      className="text-sm px-4 py-2 rounded-lg border border-[rgba(255,255,255,0.06)] text-[var(--text-secondary)] hover:text-[var(--neon-cyan)] hover:border-[var(--neon-cyan)]/30 hover:bg-[rgba(0,229,255,0.05)] transition-all"
                    >
                      {cat.emoji} Temas de {CATEGORY_LABELS.es[cat.id].label}
                    </Link>
                  ) : null;
                })}
              </div>
            </div>
          </section>
        )}

        {article.relatedLinks.length > 0 && (
          <section className="max-w-3xl mx-auto px-4 sm:px-6 pb-16">
            <div className="glass-card p-8 sm:p-10">
              <h2 className="text-lg font-bold mb-4 text-[var(--text-primary)]" style={{ fontFamily: "var(--font-display)" }}>
                Temas Relacionados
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

        <section className="max-w-3xl mx-auto px-4 sm:px-6 pb-10">
          <div className="glass-card p-8 sm:p-10">
            <h2 className="text-lg font-bold mb-4 text-[var(--text-primary)]" style={{ fontFamily: "var(--font-display)" }}>
              Más Colecciones de Temas
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {SEO_ARTICLES_ES.filter((a) => a.slug !== article.slug)
                .slice(0, 6)
                .map((a) => (
                  <Link prefetch={false}
                    key={a.slug}
                    href={`/es/topics/${a.slug}`}
                    className="text-sm p-3 rounded-lg border border-[rgba(255,255,255,0.06)] text-[var(--text-secondary)] hover:text-[var(--neon-cyan)] hover:border-[var(--neon-cyan)]/30 hover:bg-[rgba(0,229,255,0.05)] transition-all"
                  >
                    {a.title} →
                  </Link>
                ))}
            </div>
          </div>
        </section>

        <section className="max-w-3xl mx-auto px-4 sm:px-6 pb-16 text-center">
          <Link prefetch={false} href={articleCta.href} className="btn-generate animate-pulse-glow inline-flex items-center gap-2 text-lg px-10 py-4">
            <span>{articleCta.emoji}</span> {articleCta.label}
          </Link>
        </section>
        {article.slug === "writing-prompts-for-kids" && <ClassroomToolLinksEs currentPath="/es/topics/writing-prompts-for-kids" />}
      </main>
      <Footer locale="es" />
    </>
  );
}
