import { CHARADES_WORDS } from "@/data/charades";
import { countryGenerator } from "@/lib/generators/geo";
import { lastNameGenerator } from "@/lib/generators/lastNames";
import { createRng, drawUnique } from "@/lib/randomGenerators";

const card = "glass-card p-5 space-y-3 text-sm leading-relaxed text-[var(--text-secondary)]";
const title = "text-lg font-bold text-[var(--text-primary)]";
const list = "grid gap-x-6 gap-y-2 sm:grid-cols-2 list-decimal pl-5";

export function CharadesAnswer() {
  const rng = createRng(434);
  return (
    <section data-direct-answer="charades" className={card}>
      <h2 className={title}>10 random charades words</h2>
      <p>Pick a word, hide the screen and act it out silently while your team tries to guess it in a minute.</p>
      <div className="grid grid-cols-2 gap-4">
        {[1, 3].map(level => {
          const pool = CHARADES_WORDS.filter(word => word.d === level);
          const { picks } = drawUnique(pool, 5, word => word.w, [], rng);
          return (
            <div key={level}>
              <h3 className="font-bold">{level === 1 ? "Easy" : "Hard"}</h3>
              <ul>{picks.map(word => <li key={word.w}>{word.w}</li>)}</ul>
            </div>
          );
        })}
      </div>
      <h3 className="font-bold">Dumb charades with movie titles</h3>
      <p>In India, a popular way to play dumb charades is to have the other team choose a movie title. Hold up fingers for the number of words, then show which word you’ll act out. Use gestures only, without speaking or mouthing the words. Try the Movies category for your first round.</p>
    </section>
  );
}

export function ConversationAnswer() {
  const groups = [
    ["Con amigos", "¿Qué anécdota nuestra siempre acabas contando?", "¿Qué haríamos si mañana tuviéramos el día libre?", "¿Qué comida de tu infancia me prepararías?", "¿En qué concurso haríamos buen equipo?"],
    ["En pareja", "¿Qué detalle de nuestra primera cita recuerdas mejor?", "¿Qué tradición te gustaría empezar conmigo?", "¿Qué plan de diez euros te haría ilusión este fin de semana?"],
    ["Por WhatsApp", "¿Qué foto de esta semana me mandarías para resumir tu día?", "¿Qué canción me recomendarías para el camino a casa?", "¿Qué tres emojis describen tu lunes y por qué?"],
  ];
  return (
    <section data-direct-answer="conversation" className={card}>
      <h2 className={title}>10 temas de conversación para hoy</h2>
      {groups.map(([label, ...questions]) => (
        <div key={label}>
          <h3 className="font-bold">{label}</h3>
          <ul className="list-disc pl-5">{questions.map(q => <li key={q}>{q}</li>)}</ul>
        </div>
      ))}
    </section>
  );
}

function LastNameAnswer() {
  const { results } = lastNameGenerator("en").generate({}, 10, [], 434);
  return (
    <section data-direct-answer="surnames" className={card}>
      <h2 className={title}>10 real last names with meanings and origins</h2>
      <ol className={list}>
        {results.map(r => <li key={r.key}><strong>{r.title}</strong> ({r.subtitle}) — {r.detail}</li>)}
      </ol>
    </section>
  );
}

function CountryAnswer() {
  const [first, ...others] = countryGenerator.generate({}, 11, [], 1).results;
  return (
    <section data-direct-answer="countries" className={card}>
      <h2 className={title}>Your random country</h2>
      <p><strong>{first.emoji} {first.title}</strong> · {first.subtitle}</p>
      <h3 className="font-bold">10 more random countries</h3>
      <ol className={list}>
        {others.map(r => <li key={r.key}>{r.emoji} {r.title}</li>)}
      </ol>
    </section>
  );
}

function LetterAnswer() {
  return (
    <section data-direct-answer="letters" className={card}>
      <h2 className={title}>Cómo jugar a Basta, Stop o Tutti Frutti en 3 pasos</h2>
      <p>Para empezar, prueben con A, B, C, M, P o S. La Ñ también vale si aceptan el reto. Por ejemplo, ñandú cuenta como animal y ñame como alimento.</p>
      <p>Pueden quitar K, W, X, Y o Ñ de la lista a mano. La opción «Sin letras difíciles» quita K, Q, W, X, Y y Z, pero conserva la Ñ.</p>
      <ol className="list-decimal pl-5">
        <li>Elijan las categorías y las letras que van a usar.</li>
        <li>Giren la ruleta y escriban una respuesta por categoría con esa inicial.</li>
        <li>Quien complete la fila dice «¡Basta!». Dejen de escribir y comparen las respuestas.</li>
      </ol>
    </section>
  );
}

const answers: Record<string, () => React.ReactNode> = {
  "/last-name-generator": LastNameAnswer,
  "/random-country-generator": CountryAnswer,
  "/es/ruleta-de-letras": LetterAnswer,
};

export function GeneratorAnswer({ path }: { path: string }) {
  const Answer = answers[path];
  return Answer ? <div className="max-w-4xl mx-auto px-4 sm:px-6 py-5"><Answer /></div> : null;
}
