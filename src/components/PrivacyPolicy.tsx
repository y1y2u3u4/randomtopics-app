import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { privacyPolicy, type PrivacyParagraph } from "@/data/privacyPolicy";

const providers = [
  ["Mediavine", "https://www.mediavine.com/privacy-policy/"],
  ["Mediavine Ad Partners", "https://www.mediavine.com/ad-partners/"],
  ["Google", "https://policies.google.com/privacy"],
  ["Microsoft Clarity", "https://privacy.microsoft.com/privacystatement"],
  ["Supabase", "https://supabase.com/privacy"],
  ["Vercel", "https://vercel.com/legal/privacy-policy"],
  ["OpenRouter", "https://openrouter.ai/privacy"],
  ["Stripe", "https://stripe.com/privacy"],
  ["Google My Ad Center", "https://myadcenter.google.com/"],
  ["Network Advertising Initiative (NAI)", "https://optout.networkadvertising.org/"],
  ["Digital Advertising Alliance (DAA)", "https://optout.aboutads.info/"],
  ["European Interactive Digital Advertising Alliance (EDAA)", "https://www.youronlinechoices.eu/"],
  ["aboutads.info", "https://www.aboutads.info/choices/"],
] as const;

function renderParagraph(paragraph: PrivacyParagraph) {
  if (typeof paragraph === "string") return paragraph;
  return paragraph.map((part, index) =>
    typeof part === "string" ? (
      part
    ) : (
      <a
        key={`${part.href}-${index}`}
        href={part.href}
        target="_blank"
        rel="noopener noreferrer"
        className="underline text-[var(--neon-cyan)]"
      >
        {part.label}
      </a>
    ),
  );
}

export default function PrivacyPolicy({locale = "en"}: {locale?: "en" | "es"}) {
  const copy = privacyPolicy[locale];
  return <><Navbar /><main className="flex-1 px-4 sm:px-6 py-10 mv-content mv-content-privacy" lang={locale}><div className="max-w-3xl mx-auto space-y-6">
    <header className="space-y-4"><h1 className="text-3xl sm:text-5xl font-bold">{copy.title}</h1><p className="text-sm text-[var(--text-muted)]">{copy.updated}</p><p className="text-[var(--text-secondary)] leading-relaxed">{copy.intro}</p><Link prefetch={false} href={locale === "en" ? "/es/privacy" : "/privacy"} hrefLang={locale === "en" ? "es" : "en"} className="inline-block underline min-h-11 text-[var(--neon-cyan)]">{locale === "en" ? "Leer en español" : "Read in English"}</Link></header>
    {copy.sections.map(section => section.verbatimHtml ? (
      <section
        key={section.id}
        id={section.id}
        data-privacy-section={section.id}
        className="glass-card p-5 sm:p-8 space-y-3 [&_h3]:text-xl [&_h3]:sm:text-2xl [&_h3]:font-semibold [&_p]:text-[var(--text-secondary)] [&_p]:leading-relaxed [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:space-y-1 [&_ul]:text-[var(--text-secondary)] [&_a]:underline [&_a]:text-[var(--neon-cyan)]"
        dangerouslySetInnerHTML={{ __html: section.verbatimHtml }}
      />
    ) : (
      <section key={section.id} id={section.id} data-privacy-section={section.id} className="glass-card p-5 sm:p-8 space-y-3"><h2 className="text-xl sm:text-2xl font-semibold">{section.title}</h2>{section.paragraphs.map((p, index)=><p key={`${section.id}-${index}`} className="text-[var(--text-secondary)] leading-relaxed">{renderParagraph(p)}</p>)}</section>
    ))}
    <section className="glass-card p-5 sm:p-8"><h2 className="text-xl font-semibold">{copy.resources}</h2><ul className="mt-3 space-y-3">{providers.map(([name,url])=><li key={name}><a href={url} target="_blank" rel="noopener noreferrer" className="underline text-[var(--neon-cyan)]">{name}</a></li>)}</ul></section>
    <section className="glass-card p-5 sm:p-8 space-y-3"><h2 className="text-xl font-semibold">{copy.contact}</h2><p className="text-[var(--text-secondary)]">{copy.contactText}</p><a href="mailto:zhanggongqing1314007@gmail.com" className="block break-all underline text-[var(--neon-cyan)]">zhanggongqing1314007@gmail.com</a><Link prefetch={false} href={locale === "es" ? "/es/contact" : "/contact"} className="inline-block underline min-h-11">{copy.contactLink}</Link></section>
  </div></main><Footer locale={locale} /></>;
}
