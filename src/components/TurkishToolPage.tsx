/* eslint-disable @next/next/no-html-link-for-pages -- cross-tool links use native <a href> for full-document Mediavine navigation (PR #410) */
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Breadcrumb from "@/components/Breadcrumb";
import FaqSchema from "@/components/FaqSchema";
import TurkishTopicPicker from "@/components/TurkishTopicPicker";
import TryNext from "@/components/TryNext";
import type { TurkishTopicGroup } from "@/data/turkishTopics";
import { TR_PAGES } from "@/data/trPageCopy";
import { SITE_URL } from "@/i18n/config";
import { getMainSemanticClassName } from "@/lib/semanticClasses";

// Shared shell for the standalone Turkish pages. Turkish is not a site locale
// (no tr dictionaries), so these pages hide the en/es switcher and link only
// to each other plus the English home.

export { TR_PAGES };

type Faq = { question: string; answer: string };

type Props = {
  path: string;
  title: string;
  lead: string;
  groups: TurkishTopicGroup[];
  mode?: "card" | "wheel" | "timer";
  buttonLabel?: string;
  howTo: string[];
  faq: Faq[];
  /** Override the sibling cards (the /tr home lists every page). */
  siblings?: { href: string; label: string; detail: string }[];
  /** Optional above-the-fold quick links to high-frequency Turkish sibling tools. */
  quickLinks?: { href: string; label: string; emoji?: string }[];
  /** Optional static SSR "Play next / Try next" retention bar directly under the tool. */
  tryNext?: { href: string; label: string; emoji: string }[];
  /** Optional WebApplication description + updated date metadata. */
  description?: string;
  updatedLabel?: string;
  dateModified?: string;
};

export default function TurkishToolPage({
  path,
  title,
  lead,
  groups,
  mode,
  buttonLabel,
  howTo,
  faq,
  siblings = TR_PAGES,
  quickLinks,
  tryNext,
  description,
  updatedLabel = "19 Ekim 2026'da yayımlandı",
  dateModified,
}: Props) {
  const total = groups.reduce((n, g) => n + g.topics.length, 0);
  return (
    <>
      <FaqSchema items={faq} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebApplication",
            name: title,
            url: `${SITE_URL}${path}`,
            inLanguage: "tr",
            applicationCategory: "EducationalApplication",
            operatingSystem: "Any",
            ...(description ? { description } : {}),
            ...(dateModified ? { dateModified } : {}),
            offers: { "@type": "Offer", price: "0", priceCurrency: "TRY" },
          }),
        }}
      />
      <Navbar showLocaleSwitcher={false} />
      <main className={`flex-1 ${getMainSemanticClassName(path)}`}>
        {path === "/tr" ? null : <Breadcrumb items={[{ label: "Rastgele Konu Seçici", href: "/tr" }, { label: title }]} />}
        <section className="max-w-3xl mx-auto px-4 sm:px-6 pt-8 pb-5 text-center">
          <h1 className="section-heading text-3xl sm:text-4xl text-[var(--text-primary)]">{title}</h1>
          <p className="mt-3 text-[var(--text-secondary)] leading-relaxed">{lead}</p>
          <p className="mt-2 text-xs text-[var(--text-muted)]">Ücretsiz · kayıt yok · {total} Türkçe konu · {updatedLabel}</p>
          {quickLinks && quickLinks.length > 0 && (
            <nav aria-label="Hızlı Türkçe araçlar" className="mt-4 flex flex-wrap justify-center gap-2 text-xs sm:text-sm">
              {quickLinks.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-3.5 py-1.5 text-[var(--text-secondary)] hover:border-[var(--neon-cyan)]/40 hover:text-[var(--neon-cyan)] transition-colors"
                >
                  {item.emoji ? <span aria-hidden="true">{item.emoji}</span> : null}
                  <span>{item.label}</span>
                </a>
              ))}
            </nav>
          )}
        </section>

        <section className="max-w-3xl mx-auto px-4 sm:px-6 pb-8">
          <TurkishTopicPicker groups={groups} mode={mode} buttonLabel={buttonLabel} />
        </section>

        {tryNext && tryNext.length > 0 && (
          <TryNext path={path} tools={tryNext} locale="tr" />
        )}

        <section className="max-w-3xl mx-auto px-4 sm:px-6 pb-8">
          <h2 className="text-lg font-bold text-[var(--text-primary)] mb-4">Diğer Türkçe araçlar</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {siblings.filter((p) => p.href !== path).map((p) => (
              <a key={p.href} href={p.href} className="glass-card p-4 hover:border-[var(--neon-cyan)]/30 transition-colors">
                <p className="text-sm font-bold text-[var(--text-primary)]">{p.label}</p>
                <p className="text-xs text-[var(--text-muted)] mt-1">{p.detail}</p>
              </a>
            ))}
          </div>
        </section>

        <article aria-label={`${title} rehber ve SSS`} className="max-w-3xl mx-auto px-4 sm:px-6 pb-16 mv-article-body entry-content">
          <div className="glass-card p-6 sm:p-10 space-y-5 text-[15px] leading-7 text-[var(--text-secondary)]">
            <h2 className="section-heading text-2xl text-[var(--text-primary)]">Nasıl kullanılır?</h2>
            <ol className="list-decimal pl-5 space-y-2">
              {howTo.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
            <h2 className="section-heading text-2xl text-[var(--text-primary)] pt-4">Konu listesi</h2>
            {groups.map((g) => (
              <div key={g.id}>
                <h3 className="text-base font-semibold text-[var(--text-primary)] pt-2">{g.label}</h3>
                <ul className="list-disc pl-5 mt-1 space-y-1">
                  {g.topics.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              </div>
            ))}
            <h2 className="section-heading text-2xl text-[var(--text-primary)] pt-4">Sıkça sorulan sorular</h2>
            {faq.map((item) => (
              <div key={item.question} className="space-y-1.5 pt-2">
                <h3 className="text-base font-semibold text-[var(--text-primary)]">{item.question}</h3>
                <p>{item.answer}</p>
              </div>
            ))}
            <p className="pt-4 text-xs text-[var(--text-muted)]">
              İngilizce konu üretici için <a href="/" className="text-[var(--neon-cyan)] hover:underline">Random Topics</a> ana sayfasına göz atın.
            </p>
          </div>
        </article>
      </main>
      <Footer />
    </>
  );
}
