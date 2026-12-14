import type { Metadata } from "next";
import GeneratorPageShell, { SectionTitle } from "@/components/generators/GeneratorPageShell";
import FreeFireNameGenerator, { FreeFireSymbols } from "@/components/generators/FreeFireNameGenerator";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";

const PATH = "/es/nombres-de-free-fire";
const TITLE = "Nombres para Free Fire — Generador de Nombres con Símbolos (Copiar y Pegar)";
const DESCRIPTION = "Crea nombres para Free Fire con letras bonitas y símbolos. Prueba siete estilos, revisa el límite de 12 caracteres y copia tu favorito con un toque.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: PATH, languages: hreflangAlternates("/free-fire-name-generator") },
  openGraph: { title: TITLE, description: DESCRIPTION, url: SITE_URL + PATH, siteName: "Random Topics", locale: "es_ES", type: "website" },
  twitter: { card: "summary", title: TITLE, description: DESCRIPTION },
};

const FAQ = [
  { question: "¿Cómo cambio mi nombre en Free Fire?", answer: "Abre tu perfil y toca tu apodo en la galería. Pega el nuevo nombre, revisa cómo se ve y comprueba el costo antes de confirmar." },
  { question: "¿Por qué algunos símbolos aparecen como cuadros?", answer: "Puede que el juego o tu dispositivo no tenga una fuente que muestre esos caracteres. Prueba un estilo más sencillo o quita el símbolo que se ve como un cuadro." },
  { question: "¿El límite es de 12 caracteres?", answer: "Los nombres de Free Fire suelen tener un límite de 12 caracteres. El contador estima los caracteres visibles, incluidos los adornos. Compruébalo en el juego antes de pagar por el cambio." },
  { question: "¿Son gratis estos nombres?", answer: "Sí. Aquí puedes crear y copiar nombres gratis. Cambiar tu apodo en el juego puede costarte diamantes." },
  { question: "¿Este generador está afiliado a Garena?", answer: "No. Es una herramienta creada por fans y no está afiliada a Garena." },
];

export default function NombresDeFreeFirePage() {
  return (
    <GeneratorPageShell
      locale="es" path={PATH} name="Generador de nombres para Free Fire" heading={["Generador de nombres para", "Free Fire"]}
      intro="Prueba siete estilos, mira cómo queda tu apodo y copia el que más te guste."
      compactHeroOnMobile description={DESCRIPTION} updated="2026-12-14" faq={FAQ}
      related={[
        { href: "/es/generador-de-apellidos", label: "Generador de apellidos" },
        { href: "/es/generador-de-equipos-aleatorios", label: "Generador de equipos" },
      ]}
      content={
        <>
          <SectionTitle>Cómo crear tu nombre para Free Fire</SectionTitle>
          <ol className="list-decimal space-y-1 pl-5">
            <li>Escribe tu nombre o pulsa «Dame ideas» para empezar con uno al azar.</li>
            <li>Elige un estilo y toca un nombre para verlo en la sala. Pulsa «Mezclar» para cambiar los adornos.</li>
            <li>Revisa el contador, pulsa «Copiar» y pega el nombre en tu perfil de Free Fire.</li>
          </ol>
          <SectionTitle>Símbolos para copiar y pegar en Free Fire</SectionTitle>
          <FreeFireSymbols locale="es" />
        </>
      }
    >
      <FreeFireNameGenerator locale="es" />
    </GeneratorPageShell>
  );
}
