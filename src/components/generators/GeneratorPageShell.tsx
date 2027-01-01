import { GeneratorAnswer } from "@/components/GeneratorAnswers";
import { existsSync } from "node:fs";
import { join } from "node:path";
import SubEntryFor from "@/components/subs/SubEntryFor";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Breadcrumb from "@/components/Breadcrumb";
import FaqSchema from "@/components/FaqSchema";
import { SITE_URL } from "@/i18n/config";
import { relatedLinks } from "@/data/generators/reciprocalLinks";
import { generatorsFor } from "@/data/generators/registry";
import heroSizes from "@/data/generators/heroImages.json";
import KeepPlaying from "@/components/KeepPlaying";
import NextGenerator from "@/components/NextGenerator";
import TryNext from "@/components/TryNext";
import TryOneMoreBar from "@/components/TryOneMoreBar";
import ToolSidebar, { TOOL_DESKTOP_SHELL_CLASS } from "@/components/ToolSidebar";
import { NEXT_GENERATORS } from "@/data/nextGenerator";
import { getMainSemanticClassName } from "@/lib/semanticClasses";

export interface FaqItem { question: string; answer: string; link?: { href: string; label: string } }

interface Props {
  locale: "en" | "es" | "id";
  path: string;
  name: string;
  /** H1 in two parts so the second can carry the gradient. */
  heading: [string, string];
  intro: string;
  renderHero?: (content: Pick<Props, "heading" | "intro"> & { breadcrumb: React.ReactNode }) => React.ReactNode;
  description: string;
  updated: string;
  faq: FaqItem[];
  faqHeading?: string;
  disclaimer?: string;
  children: React.ReactNode;
  /** The long-form explainer under the tool. */
  content: React.ReactNode;
  related?: { href: string; label: string }[];
  /** Themed illustration above the H1 (public/generators/hero, WebP; size in heroImages.json). */
  hero?: { src: string; alt: string; width?: number; height?: number; className?: string };
  /** Hide the hero on short viewports so the tool itself stays above the fold. */
  heroHideOnShort?: boolean;
  /** Tighter hero on phones so the tool starts on the first screen (text unchanged). */
  compactHeroOnMobile?: boolean;
  /** Two-to-three sentence answer shown first in the explainer ("In short"). */
  inShort?: React.ReactNode;
  /** Extra sections between the tool and the explainer. */
  afterTool?: React.ReactNode;
  /** JSON-LD application type (defaults to WebApplication; pass SoftwareApplication where required). */
  schemaType?: "WebApplication" | "SoftwareApplication";
}

const UI = {
  en: { home: "Home", generators: "Random generators", more: "More random generators", faq: "Frequently asked questions", updated: "Updated", related: "Related tools", short: "In short" },
  es: { home: "Inicio", generators: "Generadores aleatorios", more: "Más generadores aleatorios", faq: "Preguntas frecuentes", updated: "Actualizado", related: "Herramientas relacionadas", short: "En resumen" },
  id: { home: "Beranda", generators: "Generator acak", more: "Generator lainnya", faq: "Pertanyaan yang sering diajukan", updated: "Diperbarui", related: "Alat terkait", short: "Singkatnya" },
};

function heroFileExists(src: string): boolean {
  if (!src.startsWith("/")) return true;
  return existsSync(join(process.cwd(), "public", src));
}

export default function GeneratorPageShell(props: Props) {
  const { locale, path, name, heading, intro, description, updated, faq, children, content, hero, heroHideOnShort, compactHeroOnMobile, inShort, afterTool, schemaType = "WebApplication" } = props;
  const related = relatedLinks(path, props.related ?? []);
  const ui = UI[locale];
  const shellLocale = locale === "es" ? "es" : "en";
  const others = locale === "id" ? [] : generatorsFor(shellLocale, { crossLinks: true }).filter((g) => g.href !== path);
  const breadcrumb = <Breadcrumb items={[{ label: ui.home, href: locale === "es" ? "/es" : "/" }, { label: name }]} />;
  const showHero = Boolean(hero && heroFileExists(hero.src));
  const appSchema = {
    "@context": "https://schema.org",
    "@type": schemaType,
    name,
    url: `${SITE_URL}${path}`,
    description,
    applicationCategory: "UtilitiesApplication",
    operatingSystem: "Any",
    inLanguage: locale,
    isAccessibleForFree: true,
    dateModified: updated,
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  };
  const dateLocale = locale === "es" ? "es-ES" : locale === "id" ? "id-ID" : "en-US";
  const date = new Date(`${updated}T00:00:00Z`).toLocaleDateString(dateLocale, { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });

  return (
    <>
      <FaqSchema items={faq} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(appSchema) }} />
      <Navbar locale={shellLocale} showLocaleSwitcher={locale !== "id"} />
      <main className={`flex-1 ${getMainSemanticClassName(path)}`} {...(locale !== "en" ? { lang: locale } : {})}>
        {!props.renderHero && breadcrumb}
        <div className={TOOL_DESKTOP_SHELL_CLASS}>
          <div className="min-w-0 flex-1 xl:max-w-[calc(100%-332px)]">
            {/* Semantic <header> (not <section>) keeps Hero + Tool coupled above the fold so Mediavine's section-based in-content model places ads below the tool instead of between H1 and Generate. */}
            {props.renderHero ? props.renderHero({ breadcrumb, heading, intro }) : (
              <header className={`max-w-3xl mx-auto px-4 sm:px-6 ${compactHeroOnMobile ? "pt-3 pb-3 sm:pt-8 sm:pb-5" : heroHideOnShort ? "pt-4 sm:pt-6 pb-3" : "pt-5 pb-4 sm:pt-8 sm:pb-5"} text-center`}>
                {showHero && hero && (
                  // eslint-disable-next-line @next/next/no-img-element -- small pre-sized WebP, no optimizer needed
                  <img src={hero.src} alt={hero.alt} decoding="async"
                    {...(hero.width && hero.height ? { width: hero.width, height: hero.height } : (heroSizes as Record<string, { width: number; height: number }>)[hero.src])}
                    className={`${hero.className ?? "mx-auto mb-4 h-24 sm:h-36 w-auto rounded-2xl"}${heroHideOnShort ? " [@media(max-height:900px)]:hidden" : ""}`} />
                )}
                <h1 className={`section-heading ${compactHeroOnMobile ? "text-3xl mb-2 sm:mb-3" : "text-3xl sm:text-5xl mb-3"} font-extrabold`} style={{ fontFamily: "var(--font-display)" }}>
                  {heading[0]} <span className="gradient-text">{heading[1]}</span>
                </h1>
                <p className={`text-[var(--text-muted)] max-w-xl mx-auto${compactHeroOnMobile ? " text-sm sm:text-base" : " text-sm sm:text-base"}`}>{intro}</p>
              </header>
            )}

            {children}
            <GeneratorAnswer path={path} />
            <TryOneMoreBar path={path} />
            {NEXT_GENERATORS[path] && <NextGenerator path={path} />}
            <SubEntryFor path={path} />

            <TryNext path={path} />


            {afterTool}

            <article aria-label={`${name} guide and FAQ`} className="max-w-3xl mx-auto px-4 sm:px-6 py-12 mv-article-body entry-content">
              <div className="glass-card p-7 sm:p-10">
                <div className="space-y-5 text-[var(--text-secondary)] text-[15px] leading-7 generator-copy">
                  {inShort && (
                    <div className="rounded-xl border border-[var(--neon-cyan)]/30 bg-[rgba(0,229,255,0.05)] p-4">
                      <p className="text-xs uppercase tracking-widest text-[var(--neon-cyan)] mb-1">{ui.short}</p>
                      <p className="text-[var(--text-primary)]">{inShort}</p>
                    </div>
                  )}
                  {content}
                  <h2 className="text-xl font-semibold text-[var(--text-primary)] pt-5" style={{ fontFamily: "var(--font-display)" }}>{props.faqHeading ?? ui.faq}</h2>
                  {faq.map((item) => (
                    <div key={item.question} className="space-y-2 pt-2">
                      <h3 className="text-base font-semibold text-[var(--text-primary)]">{item.question}</h3>
                      <p>{item.answer}{item.link && <> <a className={linkClass} href={item.link.href}>{item.link.label}</a></>}</p>
                    </div>
                  ))}
                  {related.length > 0 && (
                    <p className="pt-4">
                      <strong className="text-[var(--text-primary)]">{ui.related}:</strong>{" "}
                      {related.map((r, i) => (
                        <span key={r.href}>
                          {i > 0 && " · "}
                          <a href={r.href} className="text-[var(--neon-cyan)] hover:underline">{r.label}</a>
                        </span>
                      ))}
                    </p>
                  )}
                  <p className="text-xs text-[var(--text-muted)] pt-2">
                    {ui.updated}: <time dateTime={updated}>{date}</time>
                  </p>
                </div>
              </div>
            </article>

            <KeepPlaying path={path} />

            {others.length > 0 && (
              <section className="max-w-4xl mx-auto px-4 sm:px-6 pb-16">
                <h2 className="text-sm font-bold text-[var(--text-primary)] mb-3">{ui.more}</h2>
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                  {others.map((g) => (
                    <a key={g.href} href={g.href} className="glass-card p-4 hover:border-[var(--neon-cyan)]/30 transition-all group">
                      <span className="text-2xl" aria-hidden="true">{g.emoji}</span>
                      <p className="text-sm font-bold text-[var(--text-primary)] mt-2 group-hover:text-[var(--neon-cyan)]">{g.label}</p>
                      <p className="text-xs text-[var(--text-muted)] mt-1">{g.detail}</p>
                    </a>
                  ))}
                </div>
              </section>
            )}
          </div>
          <ToolSidebar path={path} locale={locale} />
        </div>
      </main>
      {props.disclaimer && <p className="mx-auto max-w-3xl px-4 pb-6 text-center text-xs text-[var(--text-muted)]">{props.disclaimer}</p>}
      <Footer locale={shellLocale} />
    </>
  );
}

export function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="text-xl font-semibold text-[var(--text-primary)] pt-5" style={{ fontFamily: "var(--font-display)" }}>
      {children}
    </h2>
  );
}

export const linkClass = "text-[var(--neon-cyan)] hover:underline";
