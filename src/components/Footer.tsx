import Link from "next/link";
import { MODES, CATEGORIES } from "@/data/types";
import { generatorsFor } from "@/data/generators/registry";
import { allLocaleSiblings } from "@/lib/localePageRegistry";
import { Locale, localeBase, localizePath, defaultLocale } from "@/i18n/config";
import { getDict, MODE_LABELS, CATEGORY_LABELS } from "@/i18n/dictionaries";

/** Language home pages linked from the English footer so every locale hub has sitewide inlinks (checked by scripts/inlinks-regression.mjs). */
const LOCALE_HOMES: { href: string; lang: string; label: string }[] = [
  { href: "/es", lang: "es", label: "Español" },
  { href: "/pt", lang: "pt", label: "Português" },
  { href: "/de", lang: "de", label: "Deutsch" },
  { href: "/fr", lang: "fr", label: "Français" },
  { href: "/tr", lang: "tr", label: "Türkçe" },
  { href: "/ja", lang: "ja", label: "日本語" },
];

const ES_FEATURED_LINKS: { href: string; label: string }[] = [
  { href: "/es/nombres-de-free-fire", label: "Nombres para Free Fire" },
];

const ID_NAME_LINKS: { href: string; label: string }[] = [
  { href: "/id/generator-nama-china", label: "Nama China" },
  { href: "/id/generator-nama-jepang", label: "Nama Jepang" },
  { href: "/id/generator-nama-korea", label: "Nama Korea" },
];

export default function Footer({ locale = defaultLocale }: { locale?: Locale }) {
  const base = localeBase(locale);
  const t = getDict(locale);
  const linkClass =
    "text-sm text-[var(--text-muted)] hover:text-[var(--text-secondary)] transition-colors";

  const tools: { href: string; label: string }[] = [
    { href: localizePath("/", locale), label: "🎲 Random Topic Generator" },
    { href: `${base}/saved-topics`, label: `★ ${t.nav.saved}` },
    { href: `${base}/funny`, label: `😂 ${t.footer.funnyTopics}` },
    { href: `${base}/argument-generator`, label: `⚖️ ${t.footer.argumentGenerator}` },
    { href: `${base}/table-topics-generator`, label: `🎙️ ${t.footer.tableTopics}` },
    { href: `${base}/impromptu-speech-topics`, label: `⏱️ ${t.footer.impromptuSpeech}` },
    { href: `${base}/question-generator`, label: `❓ ${t.footer.questionGenerator}` },
    { href: `${base}/would-you-rather`, label: `🤔 ${t.footer.wouldYouRather}` },
    { href: `${base}/never-have-i-ever`, label: `🙈 ${t.footer.neverHaveIEver}` },
    { href: `${base}/spin-the-wheel`, label: `🎡 ${t.footer.spinTheWheel}` },
    { href: `${base}/truth-or-dare`, label: `🎭 ${t.footer.truthOrDare}` },
    { href: `${base}/this-or-that`, label: `⚖️ ${t.footer.thisOrThat}` },
    { href: `${base}/most-likely-to`, label: `👉 ${t.footer.mostLikelyTo}` },
    { href: `${base}/two-truths-and-a-lie`, label: `🕵️ ${t.footer.twoTruthsAndALie}` },
    { href: localizePath("/press", locale) + "#embed", label: `🔗 ${t.footer.embedWidget}` },
    ...generatorsFor(locale).map((g) => ({ href: g.href, label: `${g.emoji} ${g.label}` })),
    // English-only tool pages (no /es counterpart) — rendered only on the
    // English locale so the footer never links to a nonexistent /es route.
    ...(locale === "en"
      ? [
          { href: "/question-of-the-day", label: "✨ Question of the Day" },
          { href: "/charades", label: "🎭 Charades Generator" },
          { href: "/journal-prompts", label: "📓 Journal Prompts" },
          { href: "/hot-seat-questions", label: "🔥 Hot Seat Questions" },
          { href: "/paranoia-questions", label: "🤫 Paranoia Questions" },
          { href: "/trivia-questions", label: "❓ Trivia Questions" },
          { href: "/essay-topic-generator", label: "📝 Essay Topic Generator" },
          { href: "/random-subject-generator", label: "🧪 Random Subject Generator" },
          { href: "/random-learning-topic-generator", label: "🧠 Learning Topic Generator" },
          { href: "/writing-topic-generator", label: "✍️ Writing Topic Generator" },
          { href: "/research-topic-generator", label: "🔎 Research Topic Generator" },
          { href: "/presentation-topic-generator", label: "📊 Presentation Topic Generator" },
          { href: "/group-discussion-topics", label: "🗣️ GD Topics" },
          { href: "/speech/persuasive", label: "📣 Persuasive Speech Topics" },
          { href: "/speech/informative", label: "📖 Informative Speech Topics" },
          { href: "/debate/questions", label: "💬 Debate Question Generator" },
          { href: "/debate/motions", label: "🏛️ Debate Motions" },
          { href: "/pro-and-con-debate-topics", label: "↔️ Pro & Con Debate Topics" },
          { href: "/writing-journal", label: "📔 Writing Journal" },
          { href: "/discord-qotd-bot", label: "🤖 Discord QOTD Bot" },
          { href: "/2027-prediction-generator", label: "🔮 2027 Prediction Generator" },
          { href: "/new-year-trivia-generator", label: "🎆 New Year Trivia Generator" },
        ]
      : []),
    ...(locale === "es"
      ? [
          { href: "/es/generador-de-temas-para-exponer", label: "📊 Temas para Exponer" },
          { href: "/es/generador-de-temas-para-investigar", label: "🔎 Temas para Investigar" },
          { href: "/es/generador-de-temas-para-estudiar", label: "🧠 Temas para Estudiar" },
          { href: "/es/charades", label: "🎭 Charadas" },
          { href: "/es/hot-seat-questions", label: "🔥 Preguntas Silla Caliente" },
          { href: "/es/random-subject-generator", label: "🧪 Generador de Temas Aleatorios" },
        ]
      : []),
  ];

  const headingStyle = { fontFamily: "var(--font-display)", color: "var(--text-secondary)" };

  return (
    <footer className="mt-auto pt-16 pb-28 px-4 sm:px-6 relative">
      <div
        className="absolute top-0 left-0 right-0 h-px"
        style={{
          background:
            "linear-gradient(90deg, transparent, var(--neon-pink), var(--neon-cyan), transparent)",
          opacity: 0.3,
        }}
      />

      <div className="max-w-6xl mx-auto">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-12">
          <div>
            <h3 className="text-sm font-semibold mb-4" style={headingStyle}>
              {t.footer.generators}
            </h3>
            <ul className="space-y-2">
              {MODES.map((mode) => (
                <li key={mode.slug}>
                  <Link prefetch={false} href={`${base}/${mode.slug}`} className={linkClass}>
                    {mode.emoji} {MODE_LABELS[locale][mode.id].label}
                  </Link>
                </li>
              ))}
              {tools.map((tool) => (
                <li key={tool.href}>
                  <Link prefetch={false} href={tool.href} className={linkClass}>
                    {tool.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-semibold mb-4" style={headingStyle}>
              {t.footer.categories}
            </h3>
            <ul className="space-y-2">
              {CATEGORIES.slice(0, 8).map((cat) => (
                <li key={cat.id}>
                  <Link prefetch={false} href={localizePath(`/categories/${cat.id}`, locale)} className={linkClass}>
                    {cat.emoji} {CATEGORY_LABELS[locale][cat.id].label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-semibold mb-4" style={headingStyle}>
              {t.footer.moreCategories}
            </h3>
            <ul className="space-y-2">
              {CATEGORIES.slice(8).map((cat) => (
                <li key={cat.id}>
                  <Link prefetch={false} href={localizePath(`/categories/${cat.id}`, locale)} className={linkClass}>
                    {cat.emoji} {CATEGORY_LABELS[locale][cat.id].label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-semibold mb-4" style={headingStyle}>
              {t.footer.about}
            </h3>
            <ul className="space-y-2">
              <li><Link prefetch={false} href={localizePath("/about", locale)} className={linkClass}>{t.footer.aboutUs}</Link></li>
              <li><Link prefetch={false} href="/how-we-curate" className={linkClass}>How We Curate</Link></li>
              <li><Link prefetch={false} href={localizePath("/privacy", locale)} className={linkClass}>{t.footer.privacy}</Link></li>
              <li><Link prefetch={false} href={localizePath("/terms", locale)} className={linkClass}>{t.footer.terms}</Link></li>
              <li><Link prefetch={false} href={localizePath("/press", locale)} className={linkClass}>{t.footer.press}</Link></li>
              <li><Link prefetch={false} href={localizePath("/contact", locale)} className={linkClass}>{t.footer.contact}</Link></li>
              <li><Link prefetch={false} href={localizePath("/stats", locale)} className={linkClass}>{locale === "es" ? "Estadísticas" : "Site stats"}</Link></li>
              <li><Link prefetch={false} href={localizePath("/categories", locale)} className={linkClass}>{t.footer.allCategories}</Link></li>
              <li><Link prefetch={false} href={localizePath("/topics", locale)} className={linkClass}>{t.footer.topicCollections}</Link></li>
            </ul>
          </div>
        </div>
        {locale === "en" && (
          <p className="mb-6 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-[var(--text-muted)]">
            <span aria-hidden>🌐</span>
            {LOCALE_HOMES.map((l) => (
              <Link key={l.href} prefetch={false} href={l.href} hrefLang={l.lang} className={linkClass}>{l.label}</Link>
            ))}
            {ES_FEATURED_LINKS.map((l) => (
              <Link key={l.href} prefetch={false} href={l.href} hrefLang="es" className={linkClass}>{l.label}</Link>
            ))}
            {allLocaleSiblings("ja").filter((l) => l.href !== "/ja").map((l) => (
              <Link key={l.href} prefetch={false} href={l.href} hrefLang="ja" className={linkClass}>{l.label}</Link>
            ))}
            {ID_NAME_LINKS.map((l) => (
              <Link key={l.href} prefetch={false} href={l.href} hrefLang="id" className={linkClass}>{l.label}</Link>
            ))}
          </p>
        )}
        <div className="border-t border-white/5 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="text-xl">🎲</span>
            <span className="font-semibold" style={{ fontFamily: "var(--font-display)" }}>
              <span className="gradient-text">Random</span>
              <span className="text-[var(--text-primary)]">Topics</span>
            </span>
          </div>
          <p className="text-sm text-[var(--text-muted)]">
            &copy; {new Date().getFullYear()} randomtopics.app. {t.footer.tagline}
          </p>
        </div>
      </div>
    </footer>
  );
}
