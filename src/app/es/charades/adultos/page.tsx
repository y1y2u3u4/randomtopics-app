import type { Metadata } from "next";
import GeneratorPageShell, { SectionTitle } from "@/components/generators/GeneratorPageShell";
import CharadesScenes from "@/components/generators/CharadesScenes";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";

const PATH = "/es/charades/adultos";
const TITLE = "Palabras para jugar a la mímica con adultos en pareja";
const DESCRIPTION = "Sortea 100 escenas de mímica para adultos. Una persona interpreta la situación y la otra reacciona en secreto. Jugad por parejas sin hablar ni usar objetos.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: PATH, languages: hreflangAlternates("/charades/adults") },
  openGraph: { title: TITLE, description: DESCRIPTION, url: SITE_URL + PATH, siteName: "Random Topics", type: "website", locale: "es_ES" },
  twitter: { card: "summary", title: TITLE, description: DESCRIPTION },
};

const FAQ = [
  { question: "¿Qué palabras hay que adivinar?", answer: "Vale cualquier frase que explique la acción y la reacción. Si solo aciertan una parte, el equipo suma medio punto." },
  { question: "¿Podemos jugar si somos tres?", answer: "Sí. Dos representan la escena y la tercera persona adivina. En la siguiente ronda, quien empezó la escena pasa a adivinar." },
];

export default function Page() {
  return (
    <GeneratorPageShell
      locale="es"
      path={PATH}
      name="Mímica para adultos"
      heading={["Mímica para", "adultos"]}
      intro="Una persona empieza la escena y la otra reacciona."
      description={DESCRIPTION}
      updated="2026-12-27"
      compactHeroOnMobile
      faq={FAQ}
      related={[{ href: "/es/charades", label: "Mímica por categorías" }]}
      content={
        <>
          <SectionTitle>Cómo jugar por parejas</SectionTitle>
          <p>Leed la tarjeta a solas y pulsad Ocultar. La primera persona representa la acción durante diez segundos. Al entrar la segunda, el grupo tiene medio minuto para adivinar qué ha pasado.</p>
          <p>Por ejemplo, si alguien enseña un piso y su pareja ve un fantasma, basta con que el grupo diga «una visita a una casa encantada». Cambiad de papel en cada turno.</p>
        </>
      }
    >
      <CharadesScenes spanish
        starts={["Enseñas un piso", "Sirves una paella", "Organizas una boda", "Repartes la cuenta", "Catas un vino", "Das una clase de baile", "Vendes un coche", "Preparas una mudanza", "Haces una entrevista", "Sacas una foto de grupo"]}
        connector="y tu pareja…"
        twists={["ve un fantasma", "reconoce a su ex", "busca un anillo perdido", "intenta disimular el sueño", "se queda sin voz", "encuentra un billete falso", "quiere salir sin que la vean", "descubre una cámara oculta", "confunde a dos gemelos", "intenta atrapar un ratón"]}
      />
    </GeneratorPageShell>
  );
}
