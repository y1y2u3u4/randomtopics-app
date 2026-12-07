import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Breadcrumb from "@/components/Breadcrumb";
import PartyGenerator from "@/components/PartyGenerator";
import PublicAdPlacement from "@/components/PublicAdPlacement";
import FaqSchema from "@/components/FaqSchema";
import Link from "@/components/PartyFlowLink";
import type { Metadata } from "next";
import { MOST_LIKELY_TO_ES } from "@/data/partyGames.es";
import { hreflangAlternates, SITE_URL } from "@/i18n/config";

export const metadata: Metadata = {
  title: { absolute: "Preguntas de Quién Es Más Probable: Generador Gratis (2026)" },
  description:
    "Preguntas de quién es más probable que para fiestas, amigos, clases y equipos. Generador gratis, divertido, sin repeticiones y sin registro.",
  alternates: { canonical: "/es/most-likely-to", languages: hreflangAlternates("/most-likely-to") },
  openGraph: {
    title: "Generador de Quién Es Más Probable",
    description: "Prompts limpios y divertidos de '¿quién es más probable que…?' para fiestas y clases. Un clic por pregunta.",
    url: `${SITE_URL}/es/most-likely-to`,
    siteName: "Random Topics",
    locale: "es_ES",
    images: ["/es/opengraph-image"],
    type: "website",
  },
};

const FAQ_ITEMS = [
  {
    question: "¿Cómo se juega a Quién Es Más Probable?",
    answer:
      "Se lee un prompt en voz alta y todos señalan a la persona que creen que es 'más probable que' lo haga. Quien reciba más votos gana (o pierde) la ronda. Es rápido, divertido y revela cómo se ve un grupo entre sí.",
  },
  {
    question: "¿Los prompts son limpios y aptos para todos?",
    answer:
      "Sí — cada prompt de este mazo es ligero y adecuado para aulas, noches de juegos en familia, team building y compañía mixta.",
  },
  {
    question: "¿Cuántos jugadores hacen falta?",
    answer:
      "Quién Es Más Probable funciona mejor con tres o más personas para que haya a quién señalar. Es ideal para fiestas, clases, viajes y dinámicas de equipo en el trabajo.",
  },
  {
    question: "¿Puedo usarlo para team building en el trabajo?",
    answer:
      "Por supuesto. Mantén los prompts positivos y amistosos y se convierte en una forma rápida y sin presión de que los compañeros rían juntos y se conozcan mejor.",
  },
  {
    question: "¿El mazo se repite?",
    answer:
      "No — el generador recorre todos los prompts antes de repetir ninguno, así que puedes jugar una partida larga sin ver la misma pregunta dos veces seguidas.",
  },
];

export default function MostLikelyToPageEs() {
  return (
    <>
      <FaqSchema items={FAQ_ITEMS} />
      <Navbar />
      <main className="flex-1 mv-content mv-content-most-likely-to" lang="es">
        <Breadcrumb items={[{ label: "Inicio", href: "/es" }, { label: "Quién Es Más Probable" }]} />
        <PartyGenerator
          questions={MOST_LIKELY_TO_ES}
          title="Preguntas de Quién Es Más Probable"
          subtitle="Prompts limpios y divertidos de '¿quién es más probable que…?' — un clic por pregunta, sin repeticiones hasta ver todo el mazo."
          emoji="👉"
          locale="es"
        />

        <section className="max-w-3xl mx-auto px-4 sm:px-6 py-6">
          <div className="rounded-xl border border-[var(--neon-cyan)]/25 p-5">
            <h2 className="font-semibold">¿Prefieres preparar 5 o 10 preguntas?</h2>
            <p className="mt-2 text-sm text-[var(--text-muted)]">Aquí juegas una pregunta a la vez. En la colección de 100 puedes elegir una categoría, preparar una ronda y copiarla completa. Son dos mazos distintos; la pregunta actual no se traslada.</p>
            <Link prefetch={false} href="/es/topics/most-likely-to-questions#generator-es_most_likely_article" className="mt-2 inline-flex min-h-11 items-center text-sm text-[var(--neon-cyan)] underline underline-offset-4">Elegir categoría y preparar una ronda →</Link>
          </div>
        </section>
        {/* Below the first content block, not beside the short party card. */}
        <PublicAdPlacement path="/es/most-likely-to" placement="result" />
        <section className="max-w-3xl mx-auto px-4 sm:px-6 pb-4">
          <h2 className="text-lg font-bold text-[var(--text-primary)] mb-4">Elige preguntas para tu grupo</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[
              { label: "Para parejas", detail: "Románticas y divertidas", href: "/es/topics/quien-es-mas-probable-parejas" },
              { label: "Preguntas fuertes", detail: "Intensas y reveladoras", href: "/es/topics/quien-es-mas-probable-preguntas-fuertes" },
              { label: "Para amigos", detail: "Fiestas, viajes y risas", href: "/es/topics/quien-es-mas-probable-amigos" },
              { label: "Para amigas", detail: "Pijamadas y noches de chicas", href: "/es/topics/quien-es-mas-probable-amigas" },
              { label: "Preguntas incómodas", detail: "Vergonzosas y comprometedoras", href: "/es/topics/quien-es-mas-probable-preguntas-incomodas" },
              { label: "Preguntas chistosas", detail: "Graciosas y aptas para todos", href: "/es/topics/quien-es-mas-probable-preguntas-chistosas" },
            ].map((collection) => (
              <Link prefetch={false} key={collection.href} href={collection.href} className="glass-card p-4 hover:border-[var(--neon-cyan)]/30 transition-colors">
                <p className="text-sm font-bold text-[var(--text-primary)]">{collection.label}</p>
                <p className="text-xs text-[var(--text-muted)] mt-1">{collection.detail}</p>
              </Link>
            ))}
          </div>
        </section>

        {/* Refreshed 2026-11-03 (GSC October review): rules and ready-made rounds by occasion. */}
        <section className="max-w-3xl mx-auto px-4 sm:px-6 pt-8">
          <h2 className="text-lg font-bold text-[var(--text-primary)] mb-3">Cómo jugar en 3 pasos</h2>
          <ol className="list-decimal pl-5 space-y-1 text-sm text-[var(--text-secondary)]">
            <li>Toca el botón y lee la pregunta en voz alta: «¿Quién es más probable que…?».</li>
            <li>Cuenta hasta tres y todos señalan a la vez a la persona que eligen.</li>
            <li>Quien recibe más votos explica por qué (o cuenta la anécdota) y pasa el turno.</li>
          </ol>
          <p className="mt-3 text-sm text-[var(--text-muted)]">Variantes: por puntos (cada voto suma uno y gana quien tenga menos al final), por eliminación (quien llega a 5 votos sale) o por equipos para grupos de más de 10. Para clases y familias, quédate con las preguntas chistosas.</p>
          <h2 className="text-lg font-bold text-[var(--text-primary)] mt-8 mb-3">Rondas listas por ocasión</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
            {[
              { label: "Cena navideña o en familia", items: ["…se quede dormido en el sofá después de comer?", "…regale algo que compró a última hora?", "…cuente la misma anécdota de cada año?"] },
              { label: "Fiesta de fin de año con amigos", items: ["…haga una promesa de Año Nuevo y la rompa en enero?", "…sea el último en irse de la fiesta?", "…baile aunque no suene música?"] },
              { label: "Oficina o clase", items: ["…responda un correo a medianoche?", "…traiga snacks para todos?", "…llegue justo a tiempo a una reunión importante?"] },
            ].map((round) => (
              <div key={round.label} className="glass-card p-4">
                <p className="font-bold text-[var(--text-primary)]">{round.label}</p>
                <ul className="mt-2 space-y-1 text-[var(--text-secondary)]">{round.items.map((q) => <li key={q}>¿Quién es más probable que {q.slice(1)}</li>)}</ul>
              </div>
            ))}
          </div>
        </section>

        <section className="max-w-3xl mx-auto px-4 sm:px-6 py-16">
          <div className="glass-card p-8 sm:p-10">
            <h2 className="section-heading text-2xl sm:text-3xl mb-6 text-[var(--text-primary)]">
              El juego que revela cómo te ve de verdad tu grupo
            </h2>
            <div className="space-y-4 text-[var(--text-secondary)] text-sm leading-relaxed">
              <p>
                <strong>Quién Es Más Probable</strong> convierte un prompt sencillo en risas inmediatas:
                todos señalan a la vez y de repente descubres a quién cree el grupo que sobreviviría a un
                apocalipsis zombi o llegaría tarde a su propia boda. Este generador reparte de un mazo cuidado
                de prompts limpios y divertidos, uno por clic, sin repeticiones hasta agotar el mazo.
              </p>
              <p>
                Sigue la fiesta con{" "}
                <Link prefetch={false} href="/es/would-you-rather" className="text-[var(--neon-cyan)] hover:underline">Qué Prefieres</Link>,{" "}
                <Link prefetch={false} href="/es/truth-or-dare" className="text-[var(--neon-cyan)] hover:underline">Verdad o Reto</Link>,{" "}
                <Link prefetch={false} href="/es/this-or-that" className="text-[var(--neon-cyan)] hover:underline">Esto o Aquello</Link> y{" "}
                <Link prefetch={false} href="/es/two-truths-and-a-lie" className="text-[var(--neon-cyan)] hover:underline">Dos Verdades y una Mentira</Link>.
              </p>
              <p>
                ¿Prefieres elegir por categoría o imprimir las preguntas? Consulta nuestra{" "}
                <Link prefetch={false} href="/es/topics/most-likely-to-questions" className="text-[var(--neon-cyan)] hover:underline">
                  lista de 100 preguntas de Quién Es Más Probable para amigos, fiestas y familia
                </Link>.
              </p>

              <h3 className="text-lg font-semibold text-[var(--text-primary)] pt-3" style={{ fontFamily: "var(--font-display)" }}>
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
