/* eslint-disable @next/next/no-html-link-for-pages -- Mediavine requires full-document loads for cross-tool links */
import type { Metadata } from "next";
import GeneratorPageShell, { SectionTitle, linkClass } from "@/components/generators/GeneratorPageShell";
import WordGenerator from "@/components/generators/WordGenerator";
import { WORDS } from "@/lib/generators/words";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/es/generador-de-palabras-aleatorias";
// Rollback 2026-12-16 (Item #1626 Wave-6):
// old TITLE (50): "Generador de Palabras Aleatorias Gratis en Español"
// old DESCRIPTION (145): `Generador de palabras aleatorias gratis con ${WORDS.es.length}+ palabras en español. Filtra por sustantivo, verbo, adjetivo o mímica. Sin registro.`
// Rollback 2026-12-17 (Item #1673 Wave-9):
// old TITLE (55): `Palabras Aleatorias: Generador Gratis (${WORDS.es.length} en Español)`
// old DESCRIPTION (151): `Palabras aleatorias en 1 clic: generador gratis con ${WORDS.es.length} palabras en español. Filtra por sustantivo, verbo, adjetivo, letra o mímica. Sin registro.`
const TITLE = `Palabras Aleatorias: Generador Gratis, Sin Registro (${WORDS.es.length})`;
const DESCRIPTION = `Genera 1–50 palabras aleatorias gratis en 1 clic entre ${WORDS.es.length} en español. Filtra por sustantivo, verbo, adjetivo, letra, Basta o mímica. Sin registro.`;

const SOCIAL = generatorSocial({ card: "es-generador-de-palabras-aleatorias", title: TITLE, description: DESCRIPTION, alt: "Generador de palabras aleatorias — diccionario con tarjetas de palabras" });

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: ["generador de palabras aleatorias", "palabras aleatorias", "palabra al azar", "generador de palabras", "palabras para pictionary", "palabras para mímica", "sustantivos aleatorios"],
  alternates: { canonical: PATH, languages: hreflangAlternates("/random-word-generator") },
  openGraph: { title: TITLE, description: DESCRIPTION, url: `${SITE_URL}${PATH}`, siteName: "Random Topics", locale: "es_ES", type: "website", images: SOCIAL.images },
  twitter: SOCIAL.twitter,
};

const FAQ = [
  {
    question: "¿Cómo funciona el generador de palabras aleatorias?",
    answer: `Elige los filtros que quieras — categoría gramatical, dificultad, longitud, letra inicial o solo palabras para dibujar — y pulsa Generar. Las palabras salen al azar de una lista revisada de más de ${WORDS.es.length} palabras en español y no se repiten hasta que hayas visto todas las que coinciden.`,
  },
  {
    question: "¿Puedo sacar solo sustantivos, verbos o adjetivos?",
    answer:
      "Sí. Marca Sustantivos, Verbos, Adjetivos o Adverbios (o varios a la vez). Los verbos salen en infinitivo y los adjetivos en masculino singular, listos para clase de lengua o juegos de completar frases.",
  },
  {
    question: "¿Qué palabras sirven para Pictionary o mímica?",
    answer:
      "Activa 'Solo para dibujar / mímica'. Solo saldrán cosas concretas y acciones que se pueden dibujar o representar, como jirafa, paraguas o nadar. Combínalo con Fácil para niños o Difícil para una ronda más dura.",
  },
  {
    question: "¿Sirve para jugar a Basta o Stop?",
    answer:
      "Sí: usa el filtro Empieza por para elegir una letra, o deja que el generador de letras aleatorias la elija por ti, y saca palabras de ejemplo para comprobar respuestas.",
  },
  {
    question: "¿Cómo uso palabras aleatorias para escribir?",
    answer:
      "Genera tres palabras y escribe un cuento, un poema o un párrafo que las incluya todas. Los adjetivos difíciles son un buen calentamiento de vocabulario y un verbo al azar ayuda a desbloquear la escritura.",
  },
  {
    question: "¿Puedo generar varias palabras aleatorias a la vez sin que se repitan?",
    answer: `Sí. Elige 1, 3, 5, 10, 20 o 50 palabras aleatorias por tirada y pulsa Generar: el generador extrae términos de las ${WORDS.es.length} palabras en español sin repetir ninguna hasta recorrer toda la lista filtrada, gratis y sin registro.`,
  },
  {
    question: "¿Este generador de palabras aleatorias en español es gratis y sin registro?",
    answer: `Sí. Puedes sacar de 1 a 50 palabras aleatorias en 1 clic entre ${WORDS.es.length} palabras en español, filtrar por sustantivo, verbo, adjetivo, dificultad, letra inicial (A–Z y Ñ) o modo Pictionary/mímica, y copiar los resultados al instante — 100 % gratis y sin registro.`,
  },
];

export default function GeneradorDePalabrasPage() {
  return (
    <GeneratorPageShell
      locale="es"
      path={PATH}
      name="Palabras Aleatorias — Generador Gratis"
      heading={["Palabras Aleatorias:", `${WORDS.es.length} Gratis en Español`]}
      intro={`Genera de 1 a 50 palabras aleatorias gratis en 1 clic entre ${WORDS.es.length} palabras en español. Filtra por sustantivo, verbo, adjetivo, letra inicial, Basta o mímica — sin registro.`}
      compactHeroOnMobile
      inShort={`Saca de 1 a 50 palabras aleatorias en español al instante de una lista curada de ${WORDS.es.length} términos cotidianos y avanzados, con filtros de sustantivo, verbo, adjetivo, dificultad, letra inicial (A–Z y Ñ), Basta y modo Pictionary o mímica — 100 % gratis y sin registro.`}
      description={DESCRIPTION}
      updated="2026-12-17"
      faq={FAQ}
      related={[
        { href: "/es/writing", label: "Temas para escribir" },
        { href: "/es/generador-de-apellidos", label: "Generador de apellidos" },
        { href: "/es/generador-de-animales-aleatorios", label: "Generador de animales" },
      ]}
      content={
        <>
          <SectionTitle>Palabras al azar que de verdad se usan</SectionTitle>
          <p>
            Muchos generadores sacan palabras de un diccionario enorme y te salen términos que nadie conoce. Este{" "}
            <strong>generador de palabras aleatorias</strong> usa una lista elegida a mano de palabras cotidianas y avanzadas del español,
            cada una marcada con su categoría gramatical, su dificultad y si se puede dibujar o representar — así la palabra encaja con tu
            juego, tu clase o tu historia.
          </p>
          <SectionTitle>Filtros</SectionTitle>
          <ul className="list-disc pl-5 space-y-1">
            <li><strong>Categoría</strong> — sustantivos, verbos (en infinitivo), adjetivos, adverbios o una mezcla.</li>
            <li><strong>Dificultad</strong> — palabras fáciles para niños, cotidianas o vocabulario avanzado como &quot;efímero&quot;.</li>
            <li><strong>Longitud</strong> — cortas (3–4 letras), medias (5–7) o largas (8+), útil para ortografía y crucigramas.</li>
            <li><strong>Empieza por</strong> — cualquier letra de la A a la Z, incluida la Ñ.</li>
            <li><strong>Para dibujar / mímica</strong> — solo sustantivos concretos y acciones.</li>
          </ul>
          <SectionTitle>Ideas para usar palabras aleatorias</SectionTitle>
          <ul className="list-disc pl-5 space-y-1">
            <li><strong>Pictionary y mímica</strong> — palabras dibujables y fáciles, una por turno.</li>
            <li><strong>Cuentos de tres palabras</strong> — genera tres y escribe una historia con todas; más ideas en <a href="/es/writing" className={linkClass}>temas para escribir</a>.</li>
            <li><strong>Vocabulario</strong> — adjetivos difíciles: defínelos, úsalos en una frase y busca un sinónimo.</li>
            <li><strong>Basta / Stop</strong> — elige letra y saca ejemplos para comprobar respuestas.</li>
          </ul>
        </>
      }
    >
      <WordGenerator locale="es" />
    </GeneratorPageShell>
  );
}
