/* eslint-disable @next/next/no-html-link-for-pages -- cross-tool links use native <a href> for full-document Mediavine navigation (PR #410) */
import type { Metadata } from "next";
import GeneratorPageShell, { SectionTitle, linkClass } from "@/components/generators/GeneratorPageShell";
import FreeFireNameGenerator, { FreeFireSymbols } from "@/components/generators/FreeFireNameGenerator";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";

const PATH = "/es/nombres-de-free-fire";
// Old title (rollback, 2026-12-28 Item #2333, 75 chars): "Nombres para Free Fire — Generador de Nombres con Símbolos (Copiar y Pegar)"
// Old desc  (rollback, 2026-12-28 Item #2333, 148 chars): "Crea nombres para Free Fire con letras bonitas y símbolos. Prueba siete estilos, revisa el límite de 12 caracteres y copia tu favorito con un toque."
const TITLE = "Nombres para Free Fire: Letras y Símbolos (Copiar y Pegar)";
const DESCRIPTION =
  "Generador gratis de nombres para Free Fire con letras bonitas y símbolos (꧁༒, ★, ツ, 亗): 7 estilos Pro, Clan y Tryhard, límite 12 letras, sin registro.";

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

const STYLE_GUIDE_ES = [
  { style: "Pro", sample: "꧁༒𝗦𝗼𝗺𝗯𝗿𝗮༒꧂", note: "Marcos clásicos con alas, letras gruesas y corona 亗 para subir a Heroico." },
  { style: "Clan", sample: "ᵀᴹＦｕｒｉａ亗", note: "Prefijos de escuadra, separadores 么 y etiquetas uniformes para tu clan." },
  { style: "Chica", sample: "♡𝓛𝓾𝓷𝓪✿", note: "Letras cursivas bonitas con corazones, flores, estrellas y adornos suaves." },
  { style: "Chico", sample: "★𝔏𝔬𝔟𝔬ツ", note: "Fuentes góticas y negritas con ★, ツ, ⚡ y símbolos intensos para el kill feed." },
  { style: "Tryhard", sample: "×͜×𝙄𝙣𝙨𝙖𝙣𝙤亗", note: "Estilos competitivos de Duelo de Escuadras con ×͜×, ᴹⱽᴾ y 〆 compactos." },
];

export default function NombresDeFreeFirePage() {
  return (
    <GeneratorPageShell
      locale="es"
      path={PATH}
      name="Generador de nombres para Free Fire"
      heading={["Generador de nombres para", "Free Fire"]}
      intro="Escribe tu apodo o genera ideas al azar en estilos Pro, Clan, Chica, Chico y Tryhard con símbolos (꧁༒...༒꧂, ★, ツ, 么), copia en un toque y guarda tus favoritos."
      compactHeroOnMobile
      description={DESCRIPTION}
      updated="2026-12-28"
      faq={FAQ}
      inShort="Escribe tu apodo o pulsa «Generar nombre al azar» para obtener 24 nombres insanos para Free Fire con letras bonitas y bordes como ꧁༒...༒꧂, ★, ツ y 么 en estilos Pro, Clan, Chica, Chico y Tryhard. Comprueba el límite de 12 caracteres, guarda tus favoritos en el navegador y copia con un clic."
      related={[
        { href: "/es/generador-de-apellidos", label: "Generador de apellidos" },
        { href: "/es/generador-de-equipos-aleatorios", label: "Generador de equipos" },
        { href: "/es/ruleta-de-nombres", label: "Ruleta de nombres" },
        { href: "/es/ruleta-de-numeros", label: "Ruleta de números" },
        { href: "/es/spin-the-wheel", label: "Ruleta de temas" },
        { href: "/es/generador-de-palabras-aleatorias", label: "Generador de palabras" },
      ]}
      content={
        <>
          <SectionTitle>Cómo crear tu nombre para Free Fire</SectionTitle>
          <ol className="list-decimal space-y-1 pl-5">
            <li>Escribe tu apodo o pulsa <strong>Generar nombre al azar</strong> para recibir una idea lista para tu estilo.</li>
            <li>Elige un filtro (<strong>Pro</strong>, <strong>Clan</strong>, <strong>Chica</strong>, <strong>Chico</strong>, <strong>Tryhard</strong> y más) y toca un resultado para verlo en la vista previa de sala.</li>
            <li>Toca <strong>☆</strong> para guardar tus nombres favoritos, revisa el aviso de <strong>12 caracteres</strong> y pulsa <strong>Copiar</strong> para pegarlo en tu perfil de Free Fire.</li>
          </ol>

          <SectionTitle>Símbolos para copiar y pegar en Free Fire</SectionTitle>
          <FreeFireSymbols locale="es" />

          <SectionTitle>Estilos populares para Free Fire (Pro, Clan, Chica, Chico y Tryhard)</SectionTitle>
          <p>
            Combinar una fuente Unicode limpia con el borde adecuado hace que tu nick destaque en sala y en las
            eliminaciones sin pasarte de los 12 caracteres permitidos. Aquí tienes los cinco estilos más buscados:
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            {STYLE_GUIDE_ES.map((item) => (
              <div key={item.style} className="rounded-xl border border-white/10 bg-white/[0.03] p-3.5">
                <p className="text-xs font-bold uppercase tracking-wider text-[var(--neon-cyan)]">{item.style}</p>
                <p className="mt-1 text-base font-bold text-white">{item.sample}</p>
                <p className="mt-1 text-xs text-[var(--text-muted)]">{item.note}</p>
              </div>
            ))}
          </div>

          <SectionTitle>Más generadores gratis para jugar en grupo</SectionTitle>
          <p>
            Si estás organizando salas privadas o torneos con tu escuadra, prueba el{" "}
            <a href="/es/generador-de-equipos-aleatorios" className={linkClass}>generador de equipos aleatorios</a>,
            sortea turnos con la{" "}
            <a href="/es/ruleta-de-nombres" className={linkClass}>ruleta de nombres</a> o la{" "}
            <a href="/es/ruleta-de-numeros" className={linkClass}>ruleta de números</a>, saca ideas rápidas en el{" "}
            <a href="/es" className={linkClass}>generador de temas aleatorios</a>, busca inspiración en el{" "}
            <a href="/es/generador-de-apellidos" className={linkClass}>generador de apellidos</a> o consulta la versión
            en inglés en{" "}
            <a href="/free-fire-name-generator" className={linkClass}>Free Fire Name Generator</a>.
          </p>
        </>
      }
    >
      <FreeFireNameGenerator locale="es" />
    </GeneratorPageShell>
  );
}
