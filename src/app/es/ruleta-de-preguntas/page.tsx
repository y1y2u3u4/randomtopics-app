import type { Metadata } from "next";
import Link from "next/link";
import GeneratorPageShell, { SectionTitle, linkClass } from "@/components/generators/GeneratorPageShell";
import WheelOfNames from "@/components/generators/WheelOfNames";
import { RULETA_PREGUNTAS } from "@/data/spanishWheels";
import { SITE_URL } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/es/ruleta-de-preguntas";
const TITLE = "Ruleta de Preguntas Gratis — Para Parejas, Amigos y Fiestas";
const DESCRIPTION =
  `Ruleta de preguntas gratis con ${RULETA_PREGUNTAS.length} preguntas listas para girar: para amigos, parejas o una fiesta. Quita la que ya salió, pon tus propias preguntas y comparte el enlace. Sin registro.`;

const SOCIAL = generatorSocial({ card: "wheel-of-names", title: TITLE, description: DESCRIPTION, alt: "Ruleta de preguntas en español" });

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: ["ruleta de preguntas", "ruleta de preguntas para parejas", "ruleta de preguntas para amigos", "ruleta de preguntas para adultos", "ruleta de preguntas para conocer a alguien"],
  alternates: { canonical: PATH, languages: { es: `${SITE_URL}${PATH}`, "x-default": `${SITE_URL}${PATH}` } },
  openGraph: { title: TITLE, description: DESCRIPTION, url: `${SITE_URL}${PATH}`, siteName: "Random Topics", locale: "es_ES", type: "website", images: SOCIAL.images },
  twitter: SOCIAL.twitter,
};

const FAQ = [
  { question: "¿Cómo funciona la ruleta de preguntas?", answer: `La ruleta abre con ${RULETA_PREGUNTAS.length} preguntas cortas. Pulsas Girar y cae una. A quien le toque responde en una frase, o pasa. Puedes borrar, añadir o pegar tus propias preguntas.` },
  { question: "¿Sirve como ruleta de preguntas para parejas?", answer: "Sí. Las preguntas de gustos y anécdotas funcionan bien entre dos. Si quieren una lista pensada solo para pareja, abran las preguntas para noche de juegos en pareja y péguenlas en la ruleta." },
  { question: "¿Y para amigos o adultos?", answer: "La lista viene sin preguntas íntimas, así que vale para un grupo de amigos, una cena o una reunión de adultos. Para algo más atrevido, cambien a Verdad o reto o a ¿Quién es más probable?." },
  { question: "¿Se repiten las preguntas?", answer: "Con la opción de quitar al ganador marcada, la pregunta sale de la ruleta hasta que pulses Restablecer. Así nadie cae dos veces en la misma." },
  { question: "¿Puedo poner mis preguntas?", answer: "Sí. Borra la lista y escribe una por línea, o impórtalas desde un archivo de texto. El enlace copiado abre la misma ruleta en otro teléfono." },
  { question: "¿Las preguntas se suben a un servidor?", answer: "No. La lista se queda en tu navegador. El enlace solo guarda las preguntas dentro de la propia URL." },
];

export default function RuletaDePreguntasPage() {
  return (
    <GeneratorPageShell
      locale="es"
      path={PATH}
      name="Ruleta de preguntas"
      heading={["Ruleta de", "preguntas"]}
      intro={`${RULETA_PREGUNTAS.length} preguntas para amigos, parejas o una fiesta. Gira, lee la que caiga y pasa el teléfono.`}
      description={DESCRIPTION}
      updated="2026-12-29"
      faq={FAQ}
      inShort={`Pulsa Girar y la ruleta cae en una de las ${RULETA_PREGUNTAS.length} preguntas. Quitar al ganador evita repetir. Puedes cambiar la lista, importar un archivo y copiar un enlace con las mismas preguntas. Es gratis y no pide registro.`}
      related={[
        { href: "/es/topics/couples-game-night-questions", label: "Preguntas para parejas" },
        { href: "/es/topics/get-to-know-you-questions-for-adults", label: "Preguntas para conocer a alguien" },
        { href: "/es/truth-or-dare", label: "Verdad o reto" },
        { href: "/es/spin-the-wheel", label: "Ruleta de temas" },
        { href: "/es/ruleta-de-nombres", label: "Ruleta de nombres" },
      ]}
      content={
        <>
          <SectionTitle>Cómo usar la ruleta</SectionTitle>
          <ul className="list-disc pl-5 space-y-1">
            <li><strong>Fiesta o cena</strong> — un giro por persona. Quien responde elige quién gira después.</li>
            <li><strong>En pareja</strong> — giren por turnos y respondan los dos la misma pregunta.</li>
            <li><strong>Grupo nuevo</strong> — dejen marcado quitar al ganador para que cada pregunta salga una sola vez.</li>
            <li><strong>Por chat</strong> — copien el enlace y que cada quien gire en su teléfono.</li>
          </ul>
          <p>
            ¿Buscan una ruleta de preguntas para parejas? Copien la lista de{" "}
            <Link prefetch={false} href="/es/topics/couples-game-night-questions" className={linkClass}>preguntas para noche de juegos en pareja</Link>{" "}
            y péguenla aquí. Para un grupo que quiere subir el tono, está{" "}
            <Link prefetch={false} href="/es/truth-or-dare" className={linkClass}>Verdad o reto</Link>. Si prefieren girar categorías en vez de preguntas, usen la{" "}
            <Link prefetch={false} href="/es/spin-the-wheel" className={linkClass}>ruleta de temas</Link>.
          </p>
        </>
      }
    >
      <WheelOfNames extended={{ pageId: "ruleta_de_preguntas", pro: true, locale: "es", preset: RULETA_PREGUNTAS.join("\n"), removeDefault: true, hint: "Pulsa Girar para sacar una pregunta al azar" }} />
    </GeneratorPageShell>
  );
}
