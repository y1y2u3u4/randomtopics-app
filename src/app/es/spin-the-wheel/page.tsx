import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Breadcrumb from "@/components/Breadcrumb";
import WheelGenerator from "@/components/WheelGenerator";
import FaqSchema from "@/components/FaqSchema";
import Link from "next/link";
import { hreflangAlternates, SITE_URL } from "@/i18n/config";
import type { Metadata } from "next";
import RosterWheel from "@/components/subs/RosterWheel";
import { topics } from "@/data/topics";
import { CATEGORIES } from "@/data/types";

const TOPIC_COUNT = topics.length;
const CATEGORY_COUNT = CATEGORIES.length;

// Rollback 2026-12-18 (Item #1763 Wave-24):
// old title (52): "Ruleta de Temas Aleatorios — Generador Visual Gratis"
// old description (151): "Generador de temas aleatorios y ruleta gratis con más de 500 ideas en 16 categorías. Gira para conversar, escribir, debatir o practicar en clase. Sin registro."
const TITLE = `Ruleta de Temas Aleatorios: ${TOPIC_COUNT} Ideas en 1 Clic (Gratis)`;
const DESCRIPTION = `Gira la ruleta de temas aleatorios en 1 clic: ${TOPIC_COUNT} temas en ${CATEGORY_COUNT} categorías para conversar, debatir, clase o fiestas. Sin repetir ni registro, gratis.`;

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: {
    canonical: "/es/spin-the-wheel",
    languages: hreflangAlternates("/spin-the-wheel"),
  },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: `${SITE_URL}/es/spin-the-wheel`,
    siteName: "Random Topics",
    locale: "es_ES",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
  },
};

const FAQ_ITEMS = [
  {
    question: "¿Qué es la ruleta de temas aleatorios y cuántos temas tiene?",
    answer: `La ruleta de temas aleatorios gira en 1 clic entre ${CATEGORY_COUNT} categorías — desde ciencia y tecnología hasta comida, relaciones, historia y lo raro y divertido — y elige uno de ${TOPIC_COUNT} temas completos (más de 500 temas) con puntos de conversación listos para usar.`,
  },
  {
    question: "¿La ruleta gira al azar y evita repetir temas en la misma sesión?",
    answer:
      "Sí. Cada giro selecciona una categoría con la misma probabilidad y luego saca al azar un tema aún no visto de esa categoría, evitando repeticiones mientras sigues jugando en tu sesión.",
  },
  {
    question: "¿Para qué sirve la ruleta de temas en clase, fiestas o debates?",
    answer:
      "Funciona como rompehielos en fiestas y cenas, como pregunta de arranque o actividad de conversación en el aula, como práctica de oratoria improvisada tipo Toastmasters y como desempate cuando un grupo no sabe de qué hablar.",
  },
  {
    question: "¿En qué se diferencia la ruleta del generador de temas aleatorios?",
    answer:
      "Usan la misma base de datos de más de 500 temas, pero con distinta dinámica: la ruleta aporta el giro y la sorpresa ideal para grupos, mientras que el generador clásico te deja filtrar por modo, categoría y profundidad y sacar varios temas a la vez.",
  },
  {
    question: "¿Puedo girar una ruleta de nombres propios o de sí o no?",
    answer:
      "Sí. Si necesitas sortear participantes, letras, números o decidir entre sí y no, puedes usar nuestra ruleta de nombres, ruleta sí o no, ruleta de letras o ruleta de números, todas gratis en el navegador.",
  },
  {
    question: "¿Necesito descargar una app o registrarme para girar la ruleta gratis?",
    answer:
      "No. La ruleta de temas aleatorios funciona al instante en móvil y ordenador, es 100 % gratis y nunca te pide crear cuenta ni instalar nada.",
  },
];

export default function SpinTheWheelPageEs() {
  return (
    <>
      <FaqSchema items={FAQ_ITEMS} />
      <Navbar />
      <main className="flex-1 mv-content mv-content-spin-the-wheel" lang="es">
        <Breadcrumb items={[{ label: "Inicio", href: "/es" }, { label: "Ruleta de Temas Aleatorios" }]} />
        <WheelGenerator
          locale="es"
          title={`Ruleta de Temas Aleatorios: ${TOPIC_COUNT} Ideas en 1 Clic`}
          subtitle={`Gira la ruleta en 1 clic entre ${CATEGORY_COUNT} categorías y recibe al instante un tema completo (de más de 500 temas) para conversar, debatir, clase o fiestas. Gratis y sin registro.`}
        />
        <RosterWheel locale="es" />

        {/* SEO Content */}
        <section className="max-w-3xl mx-auto px-4 sm:px-6 py-16">
          <div className="glass-card p-8 sm:p-10">
            <h2 className="section-heading text-2xl sm:text-3xl mb-6 text-[var(--text-primary)]">
              Una Ruleta que Genera Temas Aleatorios Completos
            </h2>
            <div className="space-y-4 text-[var(--text-secondary)] text-sm leading-relaxed">
              <p>
                Este <strong>generador de temas aleatorios</strong> no se queda en una palabra o un
                nombre. La ruleta aterriza en un <strong>tema completo al azar</strong> — un disparador real con puntos
                de conversación incluidos — así que en cuanto la ruleta se detiene, ya sabes de qué hablar, escribir
                o debatir. Dieciséis categorías ocupan la ruleta, desde ciencia y tecnología hasta comida y viajes,
                relaciones, historia y lo maravillosamente raro. Dale un giro y deja que el azar rompa el punto muerto.
              </p>
              <p>
                La ruleta es la forma visual y divertida de usar nuestro{" "}
                <Link prefetch={false} href="/es" className="text-[var(--neon-cyan)] hover:underline">
                  generador de temas al azar
                </Link>
                . Ambos usan la misma base de datos seleccionada de más de 500 temas; la ruleta añade el
                suspense de girar y revelar que encanta a los grupos. ¿Prefieres control en lugar de azar? El
                generador te deja filtrar por modo, categoría y profundidad, y sacar varios temas a la vez.
              </p>

              <h3
                className="text-lg font-semibold text-[var(--text-primary)] pt-3"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Formas de Usar la Ruleta de Temas
              </h3>
              <ul className="space-y-2 list-disc pl-5">
                <li>
                  <strong>Fiestas y cenas:</strong> gira cuando la conversación se estanque — el factor sorpresa
                  hace el trabajo pesado.
                </li>
                <li>
                  <strong>Aulas:</strong> úsala como pregunta de arranque o calentamiento de discusión. Combínala con el{" "}
                  <Link prefetch={false} href="/es/debate/middle-school" className="text-[var(--neon-cyan)] hover:underline">
                    generador de debate para secundaria
                  </Link>{" "}
                  como semilla rápida de escritura persuasiva.
                </li>
                <li>
                  <strong>Oratoria:</strong> gira, tómate 30 segundos y da una charla improvisada de dos minutos —
                  ideal para practicar los{" "}
                  <Link prefetch={false} href="/es/table-topics-generator" className="text-[var(--neon-cyan)] hover:underline">
                    Table Topics de Toastmasters
                  </Link>
                  .
                </li>
                <li>
                  <strong>Rompehielos:</strong> deja que cada persona gire una vez y responda lo que le toque en la ruleta.
                </li>
              </ul>

              <p>
                ¿Quieres otra ruleta? Prueba la{" "}
                <Link prefetch={false} href="/es/ruleta-de-nombres" className="text-[var(--neon-cyan)] hover:underline">ruleta de nombres</Link>,{" "}
                la <Link prefetch={false} href="/es/ruleta-si-o-no" className="text-[var(--neon-cyan)] hover:underline">ruleta sí o no</Link>,{" "}
                la <Link prefetch={false} href="/es/ruleta-de-letras" className="text-[var(--neon-cyan)] hover:underline">ruleta de letras</Link>,{" "}
                la <Link prefetch={false} href="/es/ruleta-de-numeros" className="text-[var(--neon-cyan)] hover:underline">ruleta de números</Link> o{" "}
                la <Link prefetch={false} href="/es/ruleta-de-preguntas" className="text-[var(--neon-cyan)] hover:underline">ruleta de preguntas</Link>.
                ¿Prefieres un mazo fijo? Prueba{" "}
                <Link prefetch={false} href="/es/would-you-rather" className="text-[var(--neon-cyan)] hover:underline">
                  Qué Prefieres
                </Link>
                ,{" "}
                <Link prefetch={false} href="/es/never-have-i-ever" className="text-[var(--neon-cyan)] hover:underline">
                  Yo Nunca
                </Link>
                , o el{" "}
                <Link prefetch={false} href="/es/question-generator" className="text-[var(--neon-cyan)] hover:underline">
                  generador de preguntas al azar
                </Link>
                .
              </p>

              <h3
                className="text-lg font-semibold text-[var(--text-primary)] pt-3"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Preguntas Frecuentes
              </h3>

              {FAQ_ITEMS.map((item) => (
                <div key={item.question}>
                  <h4 className="text-base font-semibold text-[var(--text-primary)] pt-2">{item.question}</h4>
                  <p>{item.answer}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

      </main>
      <Footer locale="es" />
    </>
  );
}
