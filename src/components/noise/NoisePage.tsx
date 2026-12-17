import type { Metadata } from "next";
import GeneratorPageShell, { SectionTitle } from "@/components/generators/GeneratorPageShell";
import { hreflangAlternates, SITE_URL } from "@/i18n/config";
import { pages, pathFor, type PageId } from "@/data/noisePages";
import NoiseMonitor from "./NoiseMonitor";

export function noiseMetadata(id: PageId): Metadata {
  const page = pages[id];
  const title = "title" in page ? page.title : page.h1;
  const description = page.intro;
  return {
    title: { absolute: title }, description,
    alternates: { canonical: pathFor(id), languages: hreflangAlternates(pathFor(id === "es" ? "main" : id)) },
    openGraph: { title, description, url: SITE_URL + pathFor(id), siteName: "Random Topics", type: "website" },
  };
}

export default function NoisePage({ id }: { id: PageId }) {
  const es = id === "es";
  const page = pages[id];
  const split = page.h1.lastIndexOf(" ");
  const related = (Object.keys(pages) as PageId[]).filter(key => key !== id)
    .map(key => ({ href: pathFor(key), label: pages[key].h1 }));
  return (
    <GeneratorPageShell
      locale={es ? "es" : "en"} path={pathFor(id)} name={page.h1}
      heading={[page.h1.slice(0, split), page.h1.slice(split + 1)]}
      intro={page.intro} description={page.intro} updated="2026-12-17"
      faq={page.faq.map(([question, answer]) => ({ question, answer }))}
      related={[
        ...related,
        { href: "/classroom-timer", label: es ? "Temporizador (inglés)" : "Classroom Timer" },
        { href: "/classroom-name-picker-wheel", label: es ? "Ruleta de nombres (inglés)" : "Classroom Name Picker Wheel" },
        { href: "/teacher-warm-ups", label: es ? "Actividades iniciales (inglés)" : "Teacher Warm-Ups" },
        { href: "/classroom-packs", label: es ? "Material para el aula (inglés)" : "Classroom Packs" },
      ]}
      content={<>
        <SectionTitle>{es ? "Cómo funciona" : "How it works"}</SectionTitle>
        <p>{page.how}</p>
        <SectionTitle>{es ? "Consejos para docentes" : "Tips for teachers"}</SectionTitle>
        <p>{page.tip}</p>
      </>}
    >
      <NoiseMonitor es={es} alarm={id === "alarm"} initialTheme={id === "main" || es ? "stars" : id} />
    </GeneratorPageShell>
  );
}
