/* eslint-disable @next/next/no-html-link-for-pages -- Mediavine requires full-document loads for cross-tool links */
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Breadcrumb from "@/components/Breadcrumb";
import TopicGenerator from "@/components/TopicGenerator";
import FaqSchema from "@/components/FaqSchema";
import ConversationExamplesEs from "@/components/ConversationExamplesEs";
import TryNext from "@/components/TryNext";
import EsExtraBlocks, { EsRich, stripMarkup } from "@/components/EsExtraBlocks";
import ToolSidebar, { TOOL_DESKTOP_SHELL_CLASS } from "@/components/ToolSidebar";
import { ES_CONVERSATION_GUIDE } from "@/data/seoExtras.es";
import { hreflangAlternates, SITE_URL } from "@/i18n/config";
import type { Metadata } from "next";

export const metadata: Metadata = {
  // Old title (rollback, 2026-12-01, 53 chars): "Temas de Conversación: 320 Temas para Hablar (Gratis)"
  // Old desc  (rollback, 2026-12-01, 146 chars): "320 temas de conversación gratis para amigos, citas, pareja o WhatsApp. Generador al azar en español + 12 preguntas con repreguntas. Sin registro."
  // Old title (rollback, 2026-12-05, 57 chars): "Temas de Conversación: 320 Preguntas Gratis, Sin Registro"
  // Old desc  (rollback, 2026-12-05, 143 chars): "Generador de temas de conversación gratis con 320 preguntas en español para amigos, citas, pareja o WhatsApp + 12 con repreguntas. Sin registro."
  // Old title (rollback, 2026-12-05 Wave-4, 59 chars): "Temas de Conversación: 320 Preguntas Gratis (16 Categorías)"
  // Old desc  (rollback, 2026-12-05 Wave-4, 152 chars): "Generador gratis de temas de conversación al azar: 320 preguntas en 16 categorías para romper el hielo con amigos, pareja, citas o WhatsApp. Sin registro."
  // Old title (rollback, 2026-12-08, 58 chars): "Temas de Conversación — 320 Ideas Gratis (Pareja y Amigos)"
  // Old desc  (rollback, 2026-12-08, 145 chars): "Genera temas de conversación gratis al instante: 320 ideas para pareja, amigos, rompehielos y preguntas profundas en 16 categorías. Sin registro."
  // Old title (rollback, 2026-12-12, 55 chars): "Temas de Conversación Gratis: 320 Preguntas para Hablar"
  // Old desc  (rollback, 2026-12-12, 147 chars): "Generador gratis con 320 temas de conversación y preguntas para pareja, amigos, citas o WhatsApp en 16 categorías. Copia al instante, sin registro."
  // Old title (rollback, 2026-12-14, 58 chars): "Temas de Conversación: 320 Preguntas Interesantes (Gratis)"
  // Old desc  (rollback, 2026-12-14, 147 chars): "¿De qué hablar? Genera 320 temas de conversación al instante en 16 categorías para pareja, amigos, citas o WhatsApp. Copia en 1 clic, sin registro."
  // Old title (rollback, 2026-12-14 #1458, 59 chars): "Temas de Conversación — Generador Gratis (Parejas y Amigos)"
  // Old desc  (rollback, 2026-12-14 #1458, 144 chars): "¿De qué hablar hoy? Genera 320 temas de conversación y preguntas en 16 categorías para pareja, amigos o WhatsApp. 1 clic, gratis y sin registro."
  // Old title (rollback, 2026-12-15 #1538, 53 chars): "Temas de Conversación al Azar: 320 Preguntas (Gratis)"
  // Old desc  (rollback, 2026-12-15 #1538, 147 chars): "¿De qué hablar hoy? Generador al azar con 320 temas de conversación y preguntas en español (16 categorías) para pareja, amigos o chat. Sin registro."
  // Old title (rollback, 2026-12-16 #1607, 55 chars): "Temas de Conversación: 320 Preguntas en 1 Clic (Gratis)"
  // Old desc  (rollback, 2026-12-16 #1607, 144 chars): "¿Sin tema? Saca 320 temas de conversación al instante en 1 clic: 16 categorías para pareja, amigos, citas o WhatsApp. Copia gratis, sin registro."
  // Old title (rollback, 2026-12-17 #1673 Wave-9, 58 chars): "Temas de Conversación: 320 Preguntas Gratis (Sin Registro)"
  // Old desc  (rollback, 2026-12-17 #1673 Wave-9, 142 chars): "¿No sabes de qué hablar? Genera 320 temas de conversación gratis en 1 clic: 16 categorías para pareja, amigos, citas o WhatsApp. Sin registro."
  // Old title (rollback, 2026-12-18 #1714 Wave-16, 55 chars): "Temas de Conversación: Generador Gratis (320 Preguntas)"
  // Old desc  (rollback, 2026-12-18 #1714 Wave-16, 146 chars): "Generador de temas de conversación gratis: saca 320 preguntas en 1 clic (16 categorías) para pareja, amigos, citas o WhatsApp. Copia sin registro."
  // Old title (rollback, 2026-12-18 #1766 Wave-25, 55 chars): "Temas de Conversación: 320 Preguntas | Generador Gratis"
  // Old desc  (rollback, 2026-12-18 #1766 Wave-25, 145 chars): "Generador gratis con 320 temas de conversación en 1 clic: 16 categorías para pareja, amigos, citas o WhatsApp + 12 con repreguntas. Sin registro."
  // Old title (rollback, 2026-12-19 #1835 pre-Wave-34, 57 chars): "Temas de Conversación: 320 Preguntas para Hablar (Gratis)"
  // Old desc  (rollback, 2026-12-19 #1835 pre-Wave-34, 145 chars): "Genera 320 temas de conversación para hablar en 1 clic: pareja, amigos, citas o WhatsApp (16 categorías) + 12 con repreguntas. Gratis sin registro."
  // Old title (rollback, 2026-12-19 #1835 Wave-34, 57 chars): "Temas de Conversación: 320 Ideas Gratis (1 Clic y Copiar)"
  // Old desc  (rollback, 2026-12-19 #1835 Wave-34, 144 chars): "Saca y copia 320 temas de conversación en 1 clic: 16 categorías para pareja, amigos, citas o WhatsApp + 12 con repreguntas. Gratis, sin registro."
  // Old title (rollback, 2026-12-19 #1859 Wave-38, 56 chars): "Temas de Conversación al Azar: 320 Ideas Gratis (1 Clic)"
  // Old desc  (rollback, 2026-12-19 #1859 Wave-38, 143 chars): "Genera 320 temas de conversación al azar en 1 clic: 16 categorías para romper el hielo, fiestas, pareja o WhatsApp. Copia gratis, sin registro."
  // Old title (rollback, 2026-12-20 #1883 Wave-42, 55 chars): "Temas de Conversación: ¿De Qué Hablar? 320 Ideas Gratis"
  // Old desc  (rollback, 2026-12-20 #1883 Wave-42, 146 chars): "¿Sin tema para hablar? Genera 320 temas de conversación al instante (16 categorías) para pareja, amigos, citas o WhatsApp. Gratis y sin registro."
  // Old title (rollback, 2026-12-22 Wave-46 #1987, 57 chars): "Temas de Conversación Gratis: 320 Ideas (Pareja y Amigos)"
  // Old desc  (rollback, 2026-12-22 Wave-46 #1987, 143 chars): "Generador de temas de conversación gratis: 320 preguntas en 16 categorías para pareja, amigos, citas o WhatsApp. Copia en 1 clic, sin registro."
  // Old title (rollback, 2026-12-22 Wave-47 #1970, 57 chars): "Temas de Conversación: 320 Ideas para Hablar Hoy (Gratis)"
  // Old desc  (rollback, 2026-12-22 Wave-47 #1970, 149 chars): "Generador de temas de conversación gratis con 320 preguntas en 16 categorías para amigos, pareja, citas o WhatsApp. Copia al instante, sin registro."
  title: { absolute: "Temas de Conversación: 320 Preguntas Gratis, Sin Registro" },
  description:
    "Genera 320 temas de conversación gratis en 1 clic: 16 categorías para pareja, amigos, citas o WhatsApp con tarjeta PNG 1080×1350. Sin registro.",
  keywords: [
    "iniciadores de conversación",
    "temas de conversación",
    "temas de conversación para hablar con una chica",
    "temas de conversación para conocer a alguien",
    "temas de conversación para whatsapp",
    "temas de conversación para romper el hielo",
    "generador de temas de conversación",
    "iniciadores de conversación al azar",
    "de qué hablar",
    "preguntas para hacer",
    "temas de conversación profundos",
    "iniciadores de conversación para adultos",
  ],
  alternates: {
    canonical: "/es/conversation",
    languages: hreflangAlternates("/conversation"),
  },
  openGraph: {
    title: "Temas de Conversación: 320 Preguntas Gratis, Sin Registro",
    description:
      "Genera 320 temas de conversación gratis en 1 clic: 16 categorías para pareja, amigos, citas o WhatsApp con tarjeta PNG 1080×1350. Sin registro.",
    url: `${SITE_URL}/es/conversation`,
    siteName: "Random Topics",
    locale: "es_ES",
    images: ["/es/opengraph-image"],
    type: "website",
  },
};

const CONVERSATION_COLLECTIONS_ES = [
  { title: "Temas de conversación para adolescentes", detail: "Preguntas naturales y aptas para clase", href: "/es/topics/conversation-topics-for-teens" },
  { title: "Conversaciones para parejas", detail: "Ideas para citas y relaciones", href: "/es/topics/conversation-starters-for-couples" },
  { title: "Temas para practicar idiomas", detail: "Conversación por nivel y situación", href: "/es/topics/esl-conversation-topics" },
  { title: "Temas de conversación divertidos", detail: "Preguntas ligeras para amigos y fiestas", href: "/es/topics/funny-conversation-topics" },
  { title: "Preguntas para una fiesta", detail: "Rompe el hielo y anima al grupo", href: "/es/topics/questions-to-ask-at-a-party" },
  { title: "Temas controversiales para debatir", detail: "Debates respetuosos para grupos", href: "/es/topics/controversial-topics-to-discuss" },
] as const;

const FAQ_ITEMS = [
  {
    question: "¿Cuáles son buenos iniciadores de conversación para personas tímidas?",
    answer:
      "Empieza con temas universales y de baja presión, como películas favoritas, viajes recientes o preferencias de comida. Halaga algo concreto para crear un punto de entrada natural. Nuestro generador te permite elegir categorías más ligeras si prefieres un enfoque más suave.",
  },
  {
    question: "¿Cómo mantengo viva una conversación cuando se estanca?",
    answer:
      "Usa la técnica de tirar del hilo: retoma algo que la otra persona mencionó antes y hazle una pregunta más profunda al respecto. También puedes cambiar de sentido —preguntar a qué sonaba, cómo se sentía o a qué sabía algo— para volver a activar su imaginación.",
  },
  {
    question: "¿Son mejores los temas al azar que los planificados?",
    answer:
      "Ambos tienen su lugar. Los temas al azar aportan espontaneidad y sorpresa, lo que puede dar lugar a intercambios más auténticos. Los temas planificados funcionan bien en contextos estructurados, como eventos de networking. Nuestra herramienta une lo mejor de ambos: genera un tema al azar y luego llévalo hacia donde te resulte más natural.",
  },
  {
    question: "¿Cuántos iniciadores de conversación tiene este generador?",
    answer:
      "La colección incluye 320 temas de conversación en español en 16 categorías. El generador muestra cuántos temas quedan disponibles con tus filtros, desactiva las profundidades vacías y evita repetir hasta agotar la selección. Si pides más resultados de los disponibles, muestra únicamente los que existen.",
  },
  {
    question: "¿Cuáles son los mejores temas de conversación para hablar de todo un poco?",
    answer:
      "Los mejores temas de conversación combinan algo fácil de responder con espacio para contar una historia: viajes pendientes, anécdotas de la infancia, comida favorita, series o dilemas divertidos. Arriba tienes un generador gratuito con 320 temas de conversación filtrables por categoría y profundidad.",
  },
  {
    question: "¿Puedo usarlos para practicar idiomas o clases de español como lengua extranjera?",
    answer:
      "Por supuesto. Muchos profesores de idiomas y parejas de intercambio usan temas de conversación al azar para practicar la fluidez. La variedad de asuntos ayuda a quienes aprenden a ampliar vocabulario en múltiples ámbitos mientras mantienen las sesiones de práctica interesantes.",
  },
  {
    question: "¿Este generador de temas de conversación es gratis y sin registro?",
    answer:
      "Sí. Puedes generar los 320 temas de conversación en español en 1 clic, filtrar por 16 categorías y nivel de profundidad para pareja, amigos, citas o WhatsApp, y copiar cada pregunta al instante — 100 % gratis y sin registro.",
  },
  {
    question: "¿Cómo usar el generador de temas de conversación para WhatsApp, amigos o una cita?",
    answer:
      "Elige la categoría y el nivel de profundidad arriba, pulsa el botón para sacar un tema de conversación al azar entre las 320 preguntas y cópialo en 1 clic para enviarlo por WhatsApp o romper el hielo en una cita o con amigos — gratis y sin registro.",
  },
  {
    question: "¿Qué temas de conversación funcionan mejor para romper el hielo por WhatsApp o en persona?",
    answer:
      "Empieza con preguntas abiertas de categoría ligera (viajes, comida, anécdotas o dilemas divertidos) y sigue con las 12 preguntas con repreguntas que aparecen justo debajo del generador para mantener la charla viva sin silencios incómodos — 100 % gratis y sin registro.",
  },
  {
    question: "¿Qué temas de conversación elegir para hablar con alguien que apenas conoces?",
    answer:
      "Filtra arriba por profundidad ligera y prueba categorías como viajes, películas, comida o anécdotas cotidianas: son preguntas abiertas, naturales y fáciles de responder. Con 1 clic puedes sacar otro tema o copiarlo directo a WhatsApp sin crear cuenta.",
  },
];

export default function ConversationPageEs() {
  return (
    <>
      <FaqSchema items={[...FAQ_ITEMS, ...ES_CONVERSATION_GUIDE.faq.map((f) => ({ question: f.question, answer: stripMarkup(f.answer) }))]} />
      <Navbar />
      <main className="flex-1 mv-content mv-content-conversation" lang="es">
        <Breadcrumb
          items={[
            { label: "Inicio", href: "/es" },
            { label: "Temas de Conversación" },
          ]}
        />
        <div className={TOOL_DESKTOP_SHELL_CLASS}>
          <div className="min-w-0 flex-1 xl:max-w-[calc(100%-332px)]">
        <TopicGenerator
          initialMode="conversation"
          locale="es"
          compactMobileHero
          title="Temas de Conversación Gratis: 320 Ideas para Hablar"
          subtitle="Pulsa Generar para sacar al instante uno de 320 temas de conversación en español filtrados por 16 categorías y profundidad para pareja, amigos o WhatsApp. Copia cada pregunta en 1 clic o guarda una tarjeta PNG 1080×1350 gratis y sin registro."
          toyMode={{
            route: "/es/conversation",
            toolType: "es_conversation",
            playNextHeading: "Play Next · Sigue Jugando",
          }}
          heroLinks={
            <nav aria-label="Empieza a conversar" className="mt-3 flex flex-wrap justify-center gap-3 text-sm">
              <a href="#preguntas-para-conversar" className="inline-flex min-h-11 items-center rounded-xl border border-white/10 px-4 text-[var(--neon-cyan)] hover:underline">Ver 12 preguntas y repreguntas</a>
              <a href="#colecciones-conversacion" className="inline-flex min-h-11 items-center rounded-xl border border-white/10 px-4 text-[var(--text-secondary)] hover:underline">Elegir según mi grupo</a>
            </nav>
          }
        />

        <ConversationExamplesEs />

        <section id="colecciones-conversacion" className="max-w-4xl mx-auto px-4 sm:px-6 pb-4 scroll-mt-24">
          <div className="glass-card p-6 sm:p-8">
            <h2 className="text-lg sm:text-xl font-bold text-[var(--text-primary)]" style={{ fontFamily: "var(--font-display)" }}>
              Colecciones populares de conversación
            </h2>
            <p className="text-sm text-[var(--text-muted)] mt-2 mb-5">
              Genera un tema al azar arriba o elige una lista específica para tu grupo y situación.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {CONVERSATION_COLLECTIONS_ES.map((collection) => (
                <a
                  key={collection.href}
                  href={collection.href}
                  className="rounded-xl border border-[rgba(255,255,255,0.06)] p-4 transition-all hover:border-[var(--neon-cyan)]/30 hover:bg-[rgba(0,229,255,0.04)]"
                >
                  <span className="block text-sm font-semibold text-[var(--text-primary)]">{collection.title}</span>
                  <span className="block text-xs text-[var(--text-muted)] mt-1">{collection.detail}</span>
                </a>
              ))}
            </div>
          </div>
        </section>

        <div className="h-8" />
        <EsExtraBlocks blocks={ES_CONVERSATION_GUIDE.blocks} />
        <TryNext
          path="/es/conversation"
          locale="es"
          tools={[
            { href: "/es/topics/conversation-starters-for-couples", label: "Temas para parejas", emoji: "💞" },
            { href: "/es/topics/conversation-topics-for-teens", label: "Temas para adolescentes", emoji: "🧑" },
            { href: "/es/icebreaker", label: "Rompehielos", emoji: "🧊" },
            { href: "/es/preguntas-profundas", label: "Preguntas profundas", emoji: "🌊" },
          ]}
        />


        {/* SEO Content */}
        <article aria-label="Guía y preguntas frecuentes de temas de conversación" className="max-w-3xl mx-auto px-4 sm:px-6 py-16 mv-article-body entry-content">
          <div className="glass-card p-8 sm:p-10">
            <h2 className="section-heading text-2xl sm:text-3xl mb-6 text-[var(--text-primary)]">
              Temas de Conversación Interesantes: Cómo Empezar sin Silencios
            </h2>
            <div className="space-y-4 text-[var(--text-secondary)] text-sm leading-relaxed">
              <p>
                Los iniciadores de conversación son preguntas o temas pensados para provocar un diálogo con
                sentido entre las personas. Ya conozcas a alguien nuevo, retomes el contacto con un viejo amigo o
                intentes animar una cena, tener a mano unos cuantos buenos <strong>temas de conversación</strong>{" "}
                puede marcar la diferencia. Nuestro generador te ofrece cientos de propuestas seleccionadas en
                categorías como crecimiento personal, viajes, cultura, tecnología y muchas más.
              </p>
              <p>
                Las buenas conversaciones no surgen por casualidad. Empiezan con la pregunta adecuada en el
                momento adecuado. Un <strong>tema de discusión</strong> bien elegido puede transformar un silencio
                incómodo en un intercambio memorable. Por eso creamos esta herramienta gratuita: para darte un
                conjunto variado de ideas en español para distintas ocasiones.
              </p>
              <p>
                ¿Necesitas otro tipo de propuesta? Prueba nuestro <a href="/es/writing" className="text-[var(--neon-cyan)] hover:underline">generador de ideas para escribir</a>,
                el <a href="/es/debate" className="text-[var(--neon-cyan)] hover:underline">generador de temas de debate</a>,
                nuevas <a href="/es/icebreaker" className="text-[var(--neon-cyan)] hover:underline">preguntas rompehielos</a> para reuniones,
                <a href="/es/would-you-rather" className="text-[var(--neon-cyan)] hover:underline">¿qué prefieres?</a>,{" "}
                <a href="/es/this-or-that" className="text-[var(--neon-cyan)] hover:underline">esto o aquello</a>,{" "}
                la <a href="/es/question-of-the-day" className="text-[var(--neon-cyan)] hover:underline">pregunta del día</a>,{" "}
                las <a href="/es/21-preguntas-para-conocer-a-alguien" className="text-[var(--neon-cyan)] hover:underline">21 preguntas para conocer a alguien</a>,{" "}
                el <a href="/es/generador-de-palabras-aleatorias" className="text-[var(--neon-cyan)] hover:underline">generador de palabras aleatorias</a>{" "}
                o <a href="/es/speech" className="text-[var(--neon-cyan)] hover:underline">temas para discursos</a> con un cronómetro de práctica integrado.
              </p>

              <h3
                className="text-lg font-semibold text-[var(--text-primary)] pt-3"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Los Mejores Temas de Conversación Según la Situación
              </h3>

              <h4 className="text-base font-semibold text-[var(--neon-pink)] pt-2">En una Cita</h4>
              <p>
                Las primeras citas pueden poner nervioso, pero tener a mano unas cuantas preguntas bien pensadas
                ayuda a que ambas personas se relajen. Pregunta por sueños de viaje, recuerdos favoritos de la
                infancia o qué haría con un día libre inesperado. Evita al principio los temas demasiado
                personales o polémicos: céntrate en asuntos que revelen personalidad y valores sin que parezca un
                interrogatorio. ¿Buscas más ideas específicas para citas? Echa un vistazo a nuestra guía de{" "}
                <a href="/es/topics/conversation-starters-for-couples" className="text-[var(--neon-cyan)] hover:underline">iniciadores de conversación para parejas</a>,{" "}
                las <a href="/es/topics/preguntas-para-mi-novio" className="text-[var(--neon-cyan)] hover:underline">preguntas para mi novio</a> o los{" "}
                <a href="/es/topics/temas-de-conversacion-con-mi-novia" className="text-[var(--neon-cyan)] hover:underline">temas de conversación con mi novia</a>.
              </p>

              <h4 className="text-base font-semibold text-[var(--neon-pink)] pt-2">En el Trabajo</h4>
              <p>
                Los entornos profesionales piden temas que sean interesantes pero apropiados. Pregunta a tus
                colegas por proyectos recientes que les entusiasmen, tendencias del sector o planes para el fin de
                semana. Las conversaciones de pasillo generan confianza y buena sintonía, algo que, según los
                estudios, mejora directamente la colaboración en equipo y la satisfacción laboral.
              </p>

              <h4 className="text-base font-semibold text-[var(--neon-pink)] pt-2">Con Amigos</h4>
              <p>
                Incluso los amigos más cercanos pueden caer en rutinas de conversación. Rompe el patrón con
                preguntas hipotéticas («Si pudieras vivir en cualquier época, ¿cuál elegirías?»), propuestas
                nostálgicas o preguntas profundas sobre metas de vida. Para ideas frescas,
                explora <a href="/es/topics/random-questions-to-ask-friends" className="text-[var(--neon-cyan)] hover:underline">preguntas al azar para hacer a los amigos</a>,{" "}
                las <a href="/es/topics/preguntas-incomodas" className="text-[var(--neon-cyan)] hover:underline">preguntas incómodas</a> o{" "}
                <a href="/es/topics/yo-nunca-nunca-amigos" className="text-[var(--neon-cyan)] hover:underline">yo nunca para amigos</a>.
              </p>

              <h4 className="text-base font-semibold text-[var(--neon-pink)] pt-2">Con la Familia</h4>
              <p>
                Las reuniones familiares se benefician de temas en los que todos puedan participar. Prueba a
                preguntar por la historia familiar, compartir anécdotas del tipo «¿te acuerdas de cuando…?» o
                hablar de planes próximos. Orienta la charla hacia asuntos que incluyan a todos, que tiendan
                puentes entre generaciones y que hagan que cada persona se sienta escuchada.
              </p>

              <h3
                className="text-lg font-semibold text-[var(--text-primary)] pt-3"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Consejos para Mejores Conversaciones
              </h3>
              <ul className="space-y-2 list-disc pl-5">
                <li><strong>Escucha de forma activa.</strong> Los mejores conversadores son grandes oyentes. Muestra interés genuino haciendo preguntas de seguimiento basadas en lo que dice la otra persona.</li>
                <li><strong>Comparte, no monologues.</strong> Busca un intercambio equilibrado. Después de responder tú mismo a una pregunta, devuélvesela a la otra persona.</li>
                <li><strong>Lee el ambiente.</strong> Presta atención al lenguaje corporal y a la energía. Si alguien parece incómodo con un tema, cambia con elegancia a algo más ligero.</li>
                <li><strong>Sé curioso, no juzgues.</strong> Aborda las opiniones distintas con curiosidad genuina. «Qué interesante, ¿qué te hizo pensar eso?» llega mucho más lejos que llevar la contraria.</li>
                <li><strong>Usa preguntas abiertas.</strong> Las preguntas que empiezan por «qué», «cómo» o «por qué» invitan a respuestas más largas y reflexivas que las de sí o no.</li>
              </ul>

              <h3
                className="text-lg font-semibold text-[var(--text-primary)] pt-3"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Preguntas Frecuentes
              </h3>

              <h4 className="text-base font-semibold text-[var(--text-primary)] pt-2">¿Cuáles son buenos iniciadores de conversación para personas tímidas?</h4>
              <p>
                Empieza con temas universales y de baja presión, como películas favoritas, viajes recientes o
                preferencias de comida. Halaga algo concreto («¡Qué buena chaqueta! ¿Dónde la conseguiste?») para
                crear un punto de entrada natural. Nuestro generador te permite elegir categorías más ligeras si
                prefieres un enfoque más suave.
              </p>

              <h4 className="text-base font-semibold text-[var(--text-primary)] pt-2">¿Cómo mantengo viva una conversación cuando se estanca?</h4>
              <p>
                Usa la técnica de «tirar del hilo»: retoma algo que la otra persona mencionó antes y hazle una
                pregunta más profunda al respecto. También puedes cambiar de sentido —«¿A qué sonaba, cómo se
                sentía o a qué sabía?»— para volver a activar su imaginación.
              </p>

              <h4 className="text-base font-semibold text-[var(--text-primary)] pt-2">¿Son mejores los temas al azar que los planificados?</h4>
              <p>
                Ambos tienen su lugar. Los temas al azar aportan espontaneidad y sorpresa, lo que puede dar lugar
                a intercambios más auténticos. Los temas planificados funcionan bien en contextos estructurados,
                como eventos de networking. Nuestra herramienta une lo mejor de ambos: genera un tema al azar y
                luego llévalo hacia donde te resulte más natural.
              </p>

              <h4 className="text-base font-semibold text-[var(--text-primary)] pt-2">¿Cuántos iniciadores de conversación tiene este generador?</h4>
              <p>
                La colección incluye 320 temas de conversación en español en 16 categorías. El contador muestra
                cuántos temas quedan disponibles con tus filtros. Las profundidades sin temas están desactivadas y los
                resultados no se repiten hasta agotar la selección disponible.
              </p>

              <h4 className="text-base font-semibold text-[var(--text-primary)] pt-2">¿Cuáles son los mejores temas de conversación para hablar de todo un poco?</h4>
              <p>
                Los mejores temas de conversación combinan algo fácil de responder con espacio para contar una historia: viajes pendientes, anécdotas de la infancia, comida favorita, series o dilemas divertidos. Arriba tienes un generador gratuito con 320 temas de conversación filtrables por categoría y profundidad.
              </p>

              <h4 className="text-base font-semibold text-[var(--text-primary)] pt-2">¿Puedo usarlos para practicar idiomas o clases de español como lengua extranjera?</h4>
              <p>
                Por supuesto. Muchos profesores de idiomas y parejas de intercambio usan temas de conversación al
                azar para practicar la fluidez. La variedad de asuntos ayuda a quienes aprenden a ampliar
                vocabulario en múltiples ámbitos mientras mantienen las sesiones de práctica interesantes.
              </p>

              <h4 className="text-base font-semibold text-[var(--text-primary)] pt-2">¿Este generador de temas de conversación es gratis y sin registro?</h4>
              <p>
                Sí. Puedes generar los 320 temas de conversación en español en 1 clic, filtrar por 16 categorías y nivel
                de profundidad para pareja, amigos, citas o WhatsApp, y copiar cada pregunta al instante — 100 % gratis
                y sin registro.
              </p>

              <h4 className="text-base font-semibold text-[var(--text-primary)] pt-2">¿Cómo usar el generador de temas de conversación para WhatsApp, amigos o una cita?</h4>
              <p>
                Elige la categoría y el nivel de profundidad arriba, pulsa el botón para sacar un tema de conversación
                al azar entre las 320 preguntas y cópialo en 1 clic para enviarlo por WhatsApp o romper el hielo en una
                cita o con amigos — gratis y sin registro.
              </p>

              <h4 className="text-base font-semibold text-[var(--text-primary)] pt-2">¿Qué temas de conversación funcionan mejor para romper el hielo por WhatsApp o en persona?</h4>
              <p>
                Empieza con preguntas abiertas de categoría ligera (viajes, comida, anécdotas o dilemas divertidos) y
                sigue con las 12 preguntas con repreguntas que aparecen justo debajo del generador para mantener la
                charla viva sin silencios incómodos — 100 % gratis y sin registro.
              </p>

              <h4 className="text-base font-semibold text-[var(--text-primary)] pt-2">¿Qué temas de conversación elegir para hablar con alguien que apenas conoces?</h4>
              <p>
                Filtra arriba por profundidad ligera y prueba categorías como viajes, películas, comida o anécdotas
                cotidianas: son preguntas abiertas, naturales y fáciles de responder. Con 1 clic puedes sacar otro tema
                o copiarlo directo a WhatsApp sin crear cuenta.
              </p>

              {ES_CONVERSATION_GUIDE.faq.map((f) => (
                <div key={f.question}>
                  <h4 className="text-base font-semibold text-[var(--text-primary)] pt-2">{f.question}</h4>
                  <p><EsRich text={f.answer} /></p>
                </div>
              ))}
            </div>
          </div>
        </article>
          </div>
          <ToolSidebar path="/es/conversation" locale="es" />
        </div>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebApplication",
            name: "Temas de Conversación",
            url: `${SITE_URL}/es/conversation`,
            description:
              "Genera 320 temas de conversación gratis en 1 clic: 16 categorías para pareja, amigos, citas o WhatsApp con tarjeta PNG 1080×1350. Sin registro.",
            applicationCategory: "UtilitiesApplication",
            operatingSystem: "Any",
            inLanguage: "es",
            isAccessibleForFree: true,
            dateModified: "2026-12-21",
            offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
          }),
        }}
      />
      </main>
      <Footer locale="es" />
    </>
  );
}
