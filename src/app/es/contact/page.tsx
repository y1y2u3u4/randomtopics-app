import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { hreflangAlternates } from "@/i18n/config";
import type { Metadata } from "next";
import { withSocial } from "@/lib/metadata/social";

export const metadata: Metadata = withSocial({
  title: { absolute: "Contacto | Random Topics" },
  description:
    "Contacta con randomtopics.app: reporta un tema inadecuado, sugiere un generador, pregunta por el widget o haz una solicitud de privacidad.",
  alternates: {
    canonical: "/es/contact",
    languages: hreflangAlternates("/contact"),
  },
});

const motivos = [
  {
    emoji: "🚩",
    title: "Reportar un tema",
    body: "Si un generador ha mostrado algo inadecuado, confuso o simplemente incorrecto, dinos qué generador era y qué apareció. Revisamos todos los avisos y eliminamos o reescribimos la entrada.",
  },
  {
    emoji: "💡",
    title: "Sugerir un generador o tema",
    body: "Profesores, clubes de oratoria y anfitriones de fiestas nos envían nuestras mejores ideas. Si echas de menos una lista que no existe, descríbela y estudiaremos crearla.",
  },
  {
    emoji: "🔗",
    title: "Insertar el widget y licencias",
    body: "¿Quieres el widget en la web de tu centro, club o equipo? El código para insertarlo es gratuito: encontrarás el fragmento y las condiciones en la página de prensa.",
  },
  {
    emoji: "🔒",
    title: "Preguntas de privacidad",
    body: "Dudas sobre cookies, estadísticas, una cuenta de práctica oral o prácticas guardadas, incluidas solicitudes de acceso, corrección y eliminación. Indica la cuenta o el registro; no envíes contraseñas, grabaciones privadas ni datos completos de pago.",
  },
];

export default function ContactPageEs() {
  return (
    <>
      <Navbar />
      <main className="flex-1 px-4 sm:px-6 py-12 mv-content mv-content-contact" lang="es">
        <div className="max-w-3xl mx-auto space-y-10">
          {/* Header */}
          <section className="text-center space-y-4">
            <h1
              className="text-4xl sm:text-5xl font-bold"
              style={{ fontFamily: "var(--font-display)" }}
            >
              <span className="gradient-text">Contacto</span>
            </h1>
            <p className="text-[var(--text-secondary)] leading-relaxed">
              randomtopics.app lo lleva un equipo pequeño e independiente. Una persona
              lee todos los mensajes y solemos responder en dos días laborables.
            </p>
          </section>

          {/* Primary contact */}
          <section className="glass-card p-8 space-y-4 text-center">
            <h2
              className="text-2xl font-semibold text-[var(--text-primary)]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Correo electrónico
            </h2>
            <p>
              <a
                href="mailto:zhanggongqing1314007@gmail.com"
                className="break-all text-xl font-semibold text-[var(--accent-blue)] hover:underline"
              >
                zhanggongqing1314007@gmail.com
              </a>
            </p>
            <p className="text-[var(--text-secondary)] leading-relaxed">
              Esta es también la dirección para prensa y medios: los logotipos, capturas
              y datos que quieras citar ya están en nuestra{" "}
              <Link prefetch={false} href="/es/press" className="text-[var(--accent-blue)] hover:underline">
                página de prensa
              </Link>
              .
            </p>
          </section>

          {/* Motivos */}
          {motivos.map((motivo) => (
            <section key={motivo.title} className="glass-card p-8 space-y-4">
              <h2
                className="text-2xl font-semibold text-[var(--text-primary)]"
                style={{ fontFamily: "var(--font-display)" }}
              >
                {motivo.emoji} {motivo.title}
              </h2>
              <p className="text-[var(--text-secondary)] leading-relaxed">{motivo.body}</p>
            </section>
          ))}

          {/* Pointers */}
          <section className="glass-card p-8 space-y-4">
            <h2
              className="text-2xl font-semibold text-[var(--text-primary)]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Antes de escribir
            </h2>
            <p className="text-[var(--text-secondary)] leading-relaxed">
              Cómo tratamos los datos y la publicidad está explicado en nuestra{" "}
              <Link prefetch={false} href="/es/privacy" className="text-[var(--accent-blue)] hover:underline">
                Política de Privacidad
              </Link>
              , y las normas de uso de los generadores están en los{" "}
              <Link prefetch={false} href="/es/terms" className="text-[var(--accent-blue)] hover:underline">
                Términos del Servicio
              </Link>
              . Puedes saber más sobre quién está detrás en la página{" "}
              <Link prefetch={false} href="/es/about" className="text-[var(--accent-blue)] hover:underline">
                sobre nosotros
              </Link>
              .
            </p>
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}
