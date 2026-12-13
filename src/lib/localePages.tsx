import type { Metadata } from "next";
import { notFound } from "next/navigation";
import LocaleToolPage from "@/components/LocaleToolPage";
import type { LocalePageConfig, LocalePageCopy } from "@/data/localePages/types";
import { ptCopy } from "@/data/ptPageCopy";
import { frCopy } from "@/data/frPageCopy";
import { trCopy } from "@/data/trPageCopy";
import { deCopy } from "@/data/dePageCopy";
import { jaCopy } from "@/data/jaPageCopy";
import { hreflangAlternates, SITE_URL } from "@/i18n/config";
import {
  allLocaleSiblings,
  batch1Slugs,
  ES_SIBLINGS,
  findLocalePage,
  localeOfPath,
  localePageList,
  siblingsFor,
  tryNextFor,
  type PageLocale,
} from "@/lib/localePageRegistry";

export { allLocaleSiblings, batch1Slugs, localeOfPath, localePageList, tryNextFor, type PageLocale };

// Data-driven standalone es/pt/fr/tr landing pages (2026-10-21 batch, extended
// 2026-10-28 with pt/fr/tr batch 1). Each page file is a two-liner (or the
// [slug] route of /pt, /fr, /tr) that looks its config up by path.

function esCopy(englishLabel: string, buttonLabel: string): LocalePageCopy {
  return {
    lang: "es",
    currency: "USD",
    homeHref: "/es",
    homeLabel: "Inicio",
    meta: "Gratis · sin registro · {n} opciones · actualizado en octubre de 2026",
    siblingsHeading: "Más generadores en español",
    howToHeading: "Cómo usarlo",
    listHeading: "Lista completa",
    faqHeading: "Preguntas frecuentes",
    englishNote: "Versión en inglés:",
    englishLabel,
    ui: {
      chooseCategory: "Elegir categoría",
      all: "Todas",
      spinning: "Girando…",
      prompt: "Pulsa el botón para sacar una.",
      timeUp: "¡Se acabó el tiempo!",
      spin: "Girar la ruleta",
      startTimer: "Empezar 1 minuto",
      restartTimer: "Reiniciar tiempo",
      copied: "Copiado ✓",
      copy: "Copiar",
      topicsWord: "opciones",
      shownWord: "vistas",
      noRepeat: "sin repetir hasta terminar",
      defaultButton: buttonLabel,
    },
  };
}

export function getLocalePage(path: string): LocalePageConfig {
  const page = findLocalePage(path);
  if (!page) notFound();
  return page;
}

function fill(text: string, page: LocalePageConfig): string {
  const total = page.groups.reduce((n, g) => n + g.topics.length, 0);
  return text.replaceAll("{n}", String(total));
}

export function localePageMetadata(path: string): Metadata {
  const page = getLocalePage(path);
  const title = fill(page.metaTitle, page);
  const description = fill(page.description, page);
  const locale = localeOfPath(path);
  const isEs = locale === "es";
  return {
    title: { absolute: title },
    description,
    // Only pages that are the registered counterpart of enPath carry the hreflang set;
    // extra near-synonym pages (e.g. /tr/unprompted) keep a self canonical only.
    alternates: {
      canonical: path,
      ...(Object.values(hreflangAlternates(page.enPath)).some((u) => u.endsWith(path)) ? { languages: hreflangAlternates(page.enPath) } : {}),
    },
    openGraph: {
      title,
      description,
      url: `${SITE_URL}${path}`,
      siteName: "Random Topics",
      locale: { es: "es_ES", pt: "pt_BR", fr: "fr_FR", tr: "tr_TR", de: "de_DE", ja: "ja_JP" }[locale],
      ...(isEs ? { images: ["/es/opengraph-image"] } : {}),
      type: "website",
    },
  };
}

export function LocaleConfigPage({ path }: { path: string }) {
  const page = getLocalePage(path);
  const locale = localeOfPath(path);
  const copy =
    locale === "es" ? esCopy(page.englishLabel, page.buttonLabel)
    : locale === "pt" ? ptCopy(page.englishLabel, page.buttonLabel)
    : locale === "fr" ? frCopy(page.englishLabel, page.buttonLabel)
    : locale === "de" ? deCopy(page.englishLabel, page.buttonLabel)
    : locale === "ja" ? jaCopy(page.englishLabel, page.buttonLabel)
    : trCopy(page.englishLabel, page.buttonLabel);
  return (
    <LocaleToolPage
      path={path}
      groups={page.groups}
      mode={page.mode}
      englishHref={page.enPath}
      title={page.title}
      lead={fill(page.lead, page)}
      mainPage={page.mainPage}
      buttonLabel={page.buttonLabel}
      copy={copy}
      siblings={locale === "es" ? ES_SIBLINGS : siblingsFor(locale, path)}
      howTo={page.howTo}
      faq={page.faq}
      showLocaleSwitcher={locale === "es"}
      tryNext={tryNextFor(locale, path)}
    />
  );
}
