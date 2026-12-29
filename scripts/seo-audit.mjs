import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { load } from "./lib/load-typescript.mjs";
import { isLockedLongTitle } from "./lib/long-title-exceptions.mjs";

const baseUrl = (process.env.SEO_BASE_URL || "http://127.0.0.1:3000").replace(/\/$/, "");
const buildDir = process.env.SEO_BUILD_DIR ? resolve(process.env.SEO_BUILD_DIR) : null;
const canonicalOrigin = "https://randomtopics.app";
// Charades counts come from the word bank so adding words never breaks the audit; the page must render the same number.
const CHARADES_N = load("src/data/charades.ts").CHARADES_WORDS.length;
const routesManifest = buildDir
  ? JSON.parse(await readFile(resolve(buildDir, "../../routes-manifest.json"), "utf8"))
  : null;

const checks = [
  { path: "/fancy-text-generator", index: true, canonical: "/fancy-text-generator", titleMax: 70, titleHas: "Fancy Text Generator", enOnlyHreflang: true, webApplicationCanonical: true, bodyHas: ["In short", "Where it works", "Typical text generator sites", 'href="/username-generator"'] },
  { path: "/cursed-text-generator", index: true, canonical: "/cursed-text-generator", titleMax: 58, titleHas: "Zalgo Text Generator / Cursed Text: 1-Tap Copy (No Login)", enOnlyHreflang: true, webApplicationCanonical: true, bodyHas: ["In short", "Where it works", "Typical text generator sites", 'href="/username-generator"', '"@type":"FAQPage"'] },
  { path: "/glitch-text-generator", index: true, canonical: "/glitch-text-generator", titleMax: 70, titleHas: "Glitch Text Generator", enOnlyHreflang: true, webApplicationCanonical: true, bodyHas: ["In short", "Where it works", "Typical text generator sites", 'href="/username-generator"'] },
  { path: "/weird-text-generator", index: true, canonical: "/weird-text-generator", titleMax: 70, titleHas: "Weird Text Generator", enOnlyHreflang: true, webApplicationCanonical: true, bodyHas: ["In short", "Where it works", "Typical text generator sites", 'href="/username-generator"'] },
  { path: "/creepy-text-generator", index: true, canonical: "/creepy-text-generator", titleMax: 70, titleHas: "Creepy Text Generator", enOnlyHreflang: true, webApplicationCanonical: true, bodyHas: ["In short", "Where it works", "Typical text generator sites", 'href="/username-generator"'] },
  { path: "/scary-text-generator", index: true, canonical: "/scary-text-generator", titleMax: 70, titleHas: "Scary Text Generator", enOnlyHreflang: true, webApplicationCanonical: true, bodyHas: ["In short", "Where it works", "Typical text generator sites", 'href="/username-generator"'] },
  { path: "/strikethrough-text-generator", index: true, canonical: "/strikethrough-text-generator", titleMax: 70, titleHas: "Strikethrough Text Generator", enOnlyHreflang: true, webApplicationCanonical: true, bodyHas: ["In short", "Where it works", "Typical text generator sites", 'href="/username-generator"'] },
  { path: "/paladin-name-generator", index: true, canonical: "/paladin-name-generator", titleMax: 70, titleHas: "Paladin Name Generator", enOnlyHreflang: true, webApplicationCanonical: true, bodyHas: ["In short", "Frequently asked questions"] },
  { path: "/dnd-character-generator", index: true, canonical: "/dnd-character-generator", titleMax: 70, titleHas: "D&D Character Generator", enOnlyHreflang: true, webApplicationCanonical: true, bodyHas: ["In short", "Frequently asked questions"] },
  { path: "/random-string-generator", index: true, canonical: "/random-string-generator", titleMax: 70, titleHas: "Random String Generator", enOnlyHreflang: true, webApplicationCanonical: true, bodyHas: ["In short", "Frequently asked questions"] },
  { path: "/pixel-font-generator", index: true, canonical: "/pixel-font-generator", titleMax: 70, titleHas: "Pixel Font Generator", enOnlyHreflang: true, webApplicationCanonical: true, bodyHas: ["In short", "Frequently asked questions"] },
  { path: "/small-caps-generator", index: true, canonical: "/small-caps-generator", titleMax: 70, titleHas: "Small Caps Generator", enOnlyHreflang: true, webApplicationCanonical: true, bodyHas: ["In short", "Frequently asked questions"] },
  { path: "/subscript-generator", index: true, canonical: "/subscript-generator", titleMax: 70, titleHas: "Subscript Generator", enOnlyHreflang: true, webApplicationCanonical: true, bodyHas: ["In short", "Where it works", "Typical text generator sites", 'href="/username-generator"'] },
  { path: "/username-generator", index: true, canonical: "/username-generator", titleMax: 70, titleHas: "Username Generator", enOnlyHreflang: true, webApplicationCanonical: true, bodyHas: ["In short", "Platform username rules", "Fits the rules on", 'href="/fancy-text-generator"'] },
  { path: "/city-name-generator", index: true, canonical: "/city-name-generator", titleMax: 70, titleHas: "City Name Generator", enOnlyHreflang: true, webApplicationCanonical: true, bodyHas: ["In short", "pop.", "Typical city name generators", 'href="/dnd-name-generator"'] },
  { path: "/band-name-generator", index: true, canonical: "/band-name-generator", titleMax: 70, titleHas: "Band Name Generator", enOnlyHreflang: true, webApplicationCanonical: true, bodyHas: ["Seed word (optional)", "Avoid words or phrases (optional)", "Your shortlist", "Indie &amp; alternative", "How this collection was made", 'href="/dragon-name-generator"'], bodyOccurrences: [{ needle: 'data-name-example=', exact: 108 }] },
  { path: "/dragon-name-generator", index: true, canonical: "/dragon-name-generator", titleMax: 70, titleHas: "Dragon Name Generator", enOnlyHreflang: true, webApplicationCanonical: true, bodyHas: ["Include a dragon title", "Suggested pronunciation", "creative story settings", "not translations", 'href="/country-name-generator"', 'href="/band-name-generator"'], bodyOccurrences: [{ needle: 'data-name-example=', exact: 144 }] },
  { path: "/yo-mama-randomizer", index: true, canonical: "/yo-mama-randomizer", titleMax: 58, titleHas: "Yo Mama Randomizer: 648 Funny Jokes — Free, No Sign-Up", enOnlyHreflang: true, webApplicationCanonical: true, bodyHas: ["Instant 1-click yo mama randomizer", "clean yo mama jokes", "possible text pairings", "not a video player or clip mixer", "New setup", "New ending", "yo momma", 'href="/funny"', 'href="/funny-question-of-the-day"', '"@type":"FAQPage"'], bodyOccurrences: [{ needle: 'data-yo-mama-joke=', exact: 72 }, { needle: 'data-remix-setup=', exact: 24 }, { needle: 'data-remix-ending=', exact: 24 }] },
  { path: "/charades", index: true, canonical: "/charades", titleMax: 58, titleHas: `Charades Generator: ${CHARADES_N} Free Words, Timer & Printable`, bodyHas: [`All ${CHARADES_N} Charades Words by Category`, "Start round", "Browse all", 'id="charades-word-bank"', 'href="#charades-generator"'], bodyOccurrences: [{ needle: 'data-charades-word="true"', exact: CHARADES_N }], bodyNotHas: ["timer starts automatically", "490+ words"] },
  { path: "/es/conversation", index: true, canonical: "/es/conversation", titleMax: 60, titleHas: "Temas de Conversación: 320 Preguntas Gratis, Sin Registro", es: true, bodyHas: ["320 temas disponibles", "Las profundidades sin temas están desactivadas", "12 temas para hablar", "Para seguir la conversación", 'href="#preguntas-para-conversar"', 'id="colecciones-conversacion"', '"@type":"FAQPage"'], bodyOccurrences: [{ needle: 'data-conversation-example="true"', exact: 12 }], bodyNotHas: ["activar la generación con IA", "prácticamente ilimitados"] },
  { path: "/topics/two-truths-and-a-lie-ideas", index: true, canonical: "/topics/two-truths-and-a-lie-ideas", titleHas: "120 Two Truths and a Lie Ideas for Work & Friends (Free)", hreflang: true, webApplicationCanonical: true, bodyHas: ["Build your round", "Draw 3 ideas", "Example round", "All 120 statement ideas", "How to make a believable round", "Return to your round", 'id="generator-two_truths_ideas_article"', 'href="#generator-two_truths_ideas_article"', 'href="/two-truths-and-a-lie"'], bodyOccurrences: [{ needle: 'data-statement-idea="true"', exact: 120 }] },
  { path: "/two-truths-and-a-lie", index: true, canonical: "/two-truths-and-a-lie", titleHas: "Two Truths and a Lie", bodyHas: ["All 30 Prompt Ideas for Two Truths and a Lie", 'href="/topics/two-truths-and-a-lie-ideas"', "This page draws themes for writing your own."] },
  { path: "/", index: true, canonical: "/", titleMax: 70, titleHas: "Random Topic Generator", bodyHas: ["Writing Topic Generator", 'href="/writing-topic-generator"', 'href="/friends-wrapped"'] },
  { path: "/es", index: true, canonical: "/es", titleMax: 70, titleHas: "Generador de Temas Aleatorios", es: true, hreflang: true },
  { path: "/debate", index: true, canonical: "/debate", titleMax: 70, titleHas: "Debate Topic Generator", ptHreflang: true, hreflang: true },
  { path: "/question-of-the-day", index: true, canonical: "/question-of-the-day", titleMax: 70, titleHas: "Question of the Day", hreflang: true, ptHreflang: true, bodyHas: ["Today’s question for", "One question per local day", "Funny Question of the Day", "100 audience-safe funny prompts", "Copy for group chat", "Plan 5 classroom questions", "Plan 5 team questions", 'id="question-ideas"', 'href="#question-ideas"', ...["classroom", "work", "kids", "deep", "funny"].flatMap((id) => [`id="ideas-${id}"`, `href="#ideas-${id}"`])], bodyOccurrences: [{ needle: 'data-qotd-question="true"', exact: 120 }] },
  { path: "/question-of-the-day-for-students", index: true, canonical: "/question-of-the-day-for-students", titleMax: 60, titleHas: "Question of the Day for Students", enOnlyHreflang: true, bodyHas: ["180", "Today's Classroom Question", "Build a five-day plan", "Build weekly plan", "Start with current question", "Save ☆", '"@type":"WebApplication"'], bodyNotHas: ['"@type":"FAQPage"'], bodyOccurrences: [{ needle: 'class="rounded-xl border border-white/10 p-4 sm:p-5"', exact: 180 }] },
  { path: "/question-of-the-day-for-work", index: true, canonical: "/question-of-the-day-for-work", titleMax: 60, titleHas: "Question of the Day for Work", enOnlyHreflang: true, bodyHas: ["120", "Today's Team Question", "Copy for Slack / Teams", "Build a five-day plan", "Start with current question", "Save ☆", '"@type":"WebApplication"'], bodyNotHas: ['"@type":"FAQPage"'], bodyOccurrences: [{ needle: 'class="rounded-xl border border-white/10 p-4 sm:p-5"', exact: 120 }] },
  { path: "/question-of-the-day-widget", index: true, canonical: "/question-of-the-day-widget", titleMax: 60, titleHas: "Question of the Day Widget", enOnlyHreflang: true, bodyHas: ["Copy embed code", "Google Sites", "Notion", "Canvas", 'src="/embed/qotd"'] },
  { path: "/embed/qotd", index: false, canonical: "/question-of-the-day-widget" },
  { path: "/embed/wheel", index: false, canonical: "/question-of-the-day-widget" },
  { path: "/funny-question-of-the-day", index: true, canonical: "/funny-question-of-the-day", titleMax: 60, titleHas: "Funny Question of the Day", enOnlyHreflang: true, bodyHas: ["Today's Funny Question", "Build a five-day plan", "Keep the laughs going", "How to make a funny QOTD land well", '"@type":"WebApplication"', '"@type":"FAQPage"'], bodyOccurrences: [{ needle: 'class="rounded-xl border border-white/10 p-4 sm:p-5"', exact: 100 }] },
  { path: "/icebreaker", index: true, canonical: "/icebreaker", titleMax: 70, titleHas: "Ice Breaker Questions Generator", hreflang: true },
  { path: "/writing", index: true, canonical: "/writing", titleMax: 58, titleHas: "Writing Prompts Generator: 500+ Story & Essay Topics, Free", hreflang: true, bodyHas: ["Choose the right writing tool", "Writing Topic Generator", 'href="/writing-topic-generator"', "Essay Topic Generator", "Journal Prompt Generator"] },
  { path: "/conversation", index: true, canonical: "/conversation", titleMax: 65, titleHas: "Random Conversation Generator", ptHreflang: true, hreflang: true, bodyHas: ["Popular Conversation Starter Collections", "Deep Conversation Question Generator", 'href="/hot-seat-questions"', 'href="/question-generator"', 'href="/topics/two-truths-and-a-lie-ideas"'], bodyOccurrences: [{ needle: 'href="/topics/', min: 6 }] },
  { path: "/random-subject-generator", index: true, canonical: "/random-subject-generator", titleMax: 65, titleHas: "Random Subject Generator", hreflang: true, ptHreflang: true, bodyHas: ["Get a Random Subject in One Click", "Pick a Random Subject", "Turn a subject into a usable topic", '"@type":"WebApplication"'] },
  { path: "/random-learning-topic-generator", index: true, canonical: "/random-learning-topic-generator", titleMax: 65, titleHas: "Random Learning Topic Generator", bodyHas: ["Give Me a Topic to Learn", "Example topics by category", "Daily curiosity", '"@type":"WebApplication"'] },
  { path: "/writing-topic-generator", index: true, canonical: "/writing-topic-generator", titleMax: 65, titleHas: "Writing Topic Generator", enOnlyHreflang: true, webApplicationCanonical: true, bodyHas: ["Writing Prompts", "Generate Writing Topics", "Essay, Journal, Fiction, or Blog", "Example topics by category", '"@type":"WebApplication"'] },
  { path: "/research-topic-generator", index: true, canonical: "/research-topic-generator", titleMax: 65, titleHas: "Research Topic Generator", bodyHas: ["Generate Research Ideas", "Research papers", "All 96 research topics by field", '"@type":"WebApplication"'] },
  { path: "/presentation-topic-generator", index: true, canonical: "/presentation-topic-generator", titleMax: 65, titleHas: "Presentation Topic Generator", bodyHas: ["Generate Presentation Ideas", "School presentations", "Example topics by category", '"@type":"WebApplication"'] },
  { path: "/es/generador-de-temas-para-exponer", index: true, canonical: "/es/generador-de-temas-para-exponer", titleMax: 65, titleHas: "Generador de Temas para Exponer", es: true, hreflang: true, bodyHas: ["Generar un tema para exponer", "Ejemplos de temas por categoría", "Exposición escolar", '"@type":"WebApplication"'] },
  { path: "/es/generador-de-temas-para-investigar", index: true, canonical: "/es/generador-de-temas-para-investigar", titleMax: 65, titleHas: "Generador de Temas para Investigar", es: true, hreflang: true, bodyHas: ["Generar un tema de investigación", "Ejemplos de temas por categoría", "Proyecto escolar", '"@type":"WebApplication"'] },
  { path: "/es/generador-de-temas-para-estudiar", index: true, canonical: "/es/generador-de-temas-para-estudiar", titleMax: 65, titleHas: "Generador de Temas para Estudiar", es: true, hreflang: true, bodyHas: ["Dame un tema para estudiar", "Ejemplos de temas por categoría", "Aprendizaje diario", '"@type":"WebApplication"'] },
  { path: "/speech", index: true, canonical: "/speech", titleMax: 58, titleHas: "Speech Topic Generator: Free Topics & Timer (No Sign-Up)", ptHreflang: true, hreflang: true, webApplicationCanonical: true, bodyHas: ['aria-label="Speech timer"', "Turn your topic into a short speech", "Pick the Right Speech Practice Path", "Toastmasters Table Topics practice", "Three Fast Speech Frameworks", "Past–Present–Future", "Problem–Cause–Solution", 'href="/writing-topic-generator"', "80 Five-Minute Speech Topics + Timer", "75 Presentation Topics for School", "Frequently Asked Questions", "What are good persuasive speech topics?", "How long should an impromptu speech be?", '"@type":"WebApplication"'] },
  { path: "/table-topics-generator", index: true, canonical: "/table-topics-generator", titleMax: 80, titleHas: "Table Topics Generator", bodyHas: ["Speech Topics", "Toastmasters timing cues", "Green 1:00", "Yellow 1:30", "Red 2:00", "A Simple Structure That Always Works"] },
  { path: "/impromptu-speech-topics", index: true, canonical: "/impromptu-speech-topics", titleMax: 70, titleHas: "Impromptu Speech Topics: 120 Ideas", bodyHas: ["Speech Topics", "The 30-Second Prep Routine", "Weekly Practice Plan"] },
  { path: "/5-minute-speech-topics", index: true, canonical: "/5-minute-speech-topics", titleMax: 60, titleHas: "5 Minute Speech Topics: 80 Ideas", enOnlyHreflang: true, bodyHas: ["Generate a Five-Minute Speech Topic", "Built-in 5-Minute Speech Timer", "Five-minute outline", "A repeatable five-minute speech routine", '"@type":"WebApplication"'], bodyNotHas: ['"@type":"FAQPage"'], bodyOccurrences: [{ needle: 'class="rounded-xl border border-white/10 p-4 sm:p-5"', exact: 80 }] },
  { path: "/group-discussion-topics", index: true, canonical: "/group-discussion-topics", titleMax: 58, titleHas: "Group Discussion Topics: 110+ GD Topics & Prep Tips (2026)", bodyHas: ["Situation-Based Questions", "Updated December 22, 2026"], bodyOccurrences: [{ needle: 'class="text-[var(--neon-cyan)] font-bold shrink-0"', exact: 103 }] },
  { path: "/topics/presentation-ideas-for-school", index: true, canonical: "/topics/presentation-ideas-for-school", titleMax: 60, titleHas: "75 Unique Presentation Topics for School", hreflang: true, bodyHas: ["Easy 5-Minute Presentation Topics", "Open the Presentation Topic Generator"], bodyOccurrences: [{ needle: 'class="flex items-start gap-3"', exact: 75 }] },
  { path: "/es/topics/controversial-topics-to-discuss", index: true, canonical: "/es/topics/controversial-topics-to-discuss", titleMax: 58, titleHas: "Temas Polémicos para Debatir: 55 Ideas Controversiales", es: true, hreflang: true, webApplicationCanonical: true, bodyHas: ["temas controversiales", "Abrir el Generador de Debate", "Prepara un debate con dos perspectivas", "Elegir un tema de debate", "Perspectiva A:", "Perspectiva B:", "Para profundizar:"], bodyOccurrences: [{ needle: 'data-discussion-card="true"', exact: 55 }] },
  { path: "/es/topics/public-speaking-topics-for-beginners", index: true, canonical: "/es/topics/public-speaking-topics-for-beginners", titleMax: 70, titleHas: "Temas de Oratoria Fáciles", es: true, hreflang: true, bodyHas: ["Temas fáciles para una oratoria corta", "Practicar Oratoria con Temporizador"], bodyOccurrences: [{ needle: 'class="flex items-start gap-3"', exact: 45 }] },
  { path: "/es/topics/conversation-topics-for-teens", index: true, canonical: "/es/topics/conversation-topics-for-teens", titleMax: 65, titleHas: "Hablar con Adolescentes", es: true, hreflang: true, bodyHas: ["Temas de debate para adolescentes", "Abrir el Generador de Conversación"], bodyOccurrences: [{ needle: 'class="flex items-start gap-3"', exact: 50 }] },
  { path: "/truth-or-dare", index: true, canonical: "/truth-or-dare", titleMax: 70, titleHas: "Truth or Dare Generator", bodyHas: ["Truths Only", "Dares Only", "More Party Game Generators"] },
  { path: "/would-you-rather", index: true, canonical: "/would-you-rather", titleMax: 58, titleHas: "Would You Rather Generator: 60+ Free Questions (1-Click)", hreflang: true, ptHreflang: true, bodyHas: ["More Party Game Generators", '"@type":"FAQPage"'] },
  { path: "/paranoia-questions", index: true, canonical: "/paranoia-questions", titleMax: 70, titleHas: "Paranoia Questions Generator", bodyHas: ["More Party Game Generators"] },
  { path: "/this-or-that", index: true, canonical: "/this-or-that", titleMax: 65, titleHas: "This or That Questions: 182 Picks", bodyHas: ["More Party Game Generators", "All 38 This or That Questions"] },
  { path: "/saved-topics", index: false, canonical: "/saved-topics", titleHas: "Saved Topics", headerNoindex: true },
  { path: "/es/saved-topics", index: false, canonical: "/es/saved-topics", titleHas: "Temas guardados", es: true, headerNoindex: true },
  { path: "/topics/ethical-dilemma-questions", index: true, canonical: "/topics/ethical-dilemma-questions", titleMax: 65, titleHas: "Ethical Dilemma Questions: 66 Moral Dilemmas", hreflang: true, webApplicationCanonical: true, bodyHas: ["Updated:", "November 3, 2026", "data-daily-pick", "Quick Moral Dilemmas to Discuss", "Technology and AI Ethics", "Environmental and Global Ethics", "How to Debate Ethical Dilemmas Fairly", "Four-step debate lens", "Ethical dilemmas by audience", "Ethical Dilemmas for Adults", "Try a Random Ethical Dilemma", "Give Me a Dilemma", 'id="generator-ethical_dilemma_article"', 'href="#generator-ethical_dilemma_article"', '"@type":"WebApplication"', '"Save"', '"Share"'], bodyOccurrences: [{ needle: 'class="flex items-start gap-3"', exact: 66 }] },
  { path: "/topics/ethical-dilemmas-for-students", index: true, canonical: "/topics/ethical-dilemmas-for-students", titleMax: 60, titleHas: "50 Ethical Dilemmas for Students", enOnlyHreflang: true, bodyHas: ["Choose a Classroom Ethical Dilemma", "A four-step classroom analysis routine", "How this collection was curated", '"featureList":["Audience filters","No-repeat random prompts","Copy","Save","Share","Print"]', '"@type":"WebApplication"'], bodyNotHas: ['"@type":"FAQPage"'], bodyOccurrences: [{ needle: 'class="rounded-xl border border-white/10 p-4 sm:p-5"', exact: 50 }] },
  { path: "/topics/workplace-ethical-dilemmas", index: true, canonical: "/topics/workplace-ethical-dilemmas", titleMax: 60, titleHas: "45 Workplace Ethical Dilemmas", enOnlyHreflang: true, bodyHas: ["Choose a Workplace Ethics Case", "A practical decision canvas for workplace cases", "For training and discussion only", '"featureList":["Audience filters","No-repeat random prompts","Copy","Save","Share","Print"]', '"@type":"WebApplication"'], bodyNotHas: ['"@type":"FAQPage"'], bodyOccurrences: [{ needle: 'class="rounded-xl border border-white/10 p-4 sm:p-5"', exact: 45 }] },
  { path: "/topics/ethical-dilemmas-for-adults", index: true, canonical: "/topics/ethical-dilemmas-for-adults", titleMax: 60, titleHas: "50 Ethical Dilemmas for Adults", enOnlyHreflang: true, bodyHas: ["Choose an Ethical Dilemma for Adults", "A four-step way to discuss a moral dilemma", "How this collection was curated", '"featureList":["Audience filters","No-repeat random prompts","Copy","Save","Share","Print"]', '"@type":"WebApplication"'], bodyNotHas: ['"@type":"FAQPage"'], bodyOccurrences: [{ needle: 'class="rounded-xl border border-white/10 p-4 sm:p-5"', exact: 50 }] },
  { path: "/deep-conversation-question-generator", index: true, canonical: "/deep-conversation-question-generator", titleMax: 60, titleHas: "50 Deep Conversation Questions", hreflang: true, ptHreflang: true, bodyHas: ["Generate a Deep Conversation Question", "How to make a deep question feel natural", "How this collection was curated", '"featureList":["Audience filters","No-repeat random prompts","Copy","Save","Share","Print"]', '"@type":"WebApplication"'], bodyNotHas: ['"@type":"FAQPage"'], bodyOccurrences: [{ needle: 'class="rounded-xl border border-white/10 p-4 sm:p-5"', exact: 50 }] },
  { path: "/topics/toastmasters-table-topics", index: true, canonical: "/topics/toastmasters-table-topics", titleMax: 60, titleHas: "Table Topics Questions for Toastmasters", bodyHas: ["Updated:", "September 4, 2026", "Practice a Random Table Topic", "PREP response structure", "Speech Timer", "Draw a Table Topic", 'id="generator-toastmasters_article"', 'href="#generator-toastmasters_article"', "Run a Complete Table Topics Drill", "Open the Table Topics Generator + Timer", "Run live rounds with the focused generator", "Green 1:00", "Yellow 1:30", "Red 2:00"] },
  // 2026-10-21: Spanish counterparts and standalone Brazilian Portuguese pages.
  { path: "/hot-seat-questions", index: true, canonical: "/hot-seat-questions", titleMax: 70, titleHas: "Hot Seat Questions", hreflang: true },
  { path: "/es/hot-seat-questions", index: true, canonical: "/es/hot-seat-questions", titleMax: 70, titleHas: "Preguntas para el Hot Seat", es: true, hreflang: true, bodyHas: ['"@type":"FAQPage"'] },
  { path: "/es/question-of-the-day", index: true, canonical: "/es/question-of-the-day", titleMax: 70, titleHas: "Pregunta del Día", es: true, hreflang: true, ptHreflang: true, bodyHas: ["data-qotd-today"] },
  { path: "/es/random-subject-generator", index: true, canonical: "/es/random-subject-generator", titleMax: 70, titleHas: "Generador de Asignaturas Aleatorias", es: true, hreflang: true, ptHreflang: true, webApplicationCanonical: true },
  { path: "/es/conversation", index: true, canonical: "/es/conversation", hreflang: true, ptHreflang: true },
  { path: "/pt/temas-para-conversar", index: true, canonical: "/pt/temas-para-conversar", titleMax: 70, titleHas: "Assuntos para Conversar", pt: true, hreflang: true, ptHreflang: true, webApplicationCanonical: true, bodyHas: ['href="/pt/temas-para-debate"', '"@type":"FAQPage"'] },
  { path: "/pt/temas-para-debate", index: true, canonical: "/pt/temas-para-debate", titleMax: 70, titleHas: "Temas para Debate", pt: true, hreflang: true, ptHreflang: true, webApplicationCanonical: true },
  { path: "/pt/temas-para-apresentacao", index: true, canonical: "/pt/temas-para-apresentacao", titleMax: 70, titleHas: "Temas para Apresentação", pt: true, hreflang: true, ptHreflang: true, webApplicationCanonical: true },
  { path: "/pt/pergunta-do-dia", index: true, canonical: "/pt/pergunta-do-dia", titleMax: 70, titleHas: "Pergunta do Dia", pt: true, hreflang: true, ptHreflang: true, webApplicationCanonical: true },
  { path: "/pt/gerador-de-materias-aleatorias", index: true, canonical: "/pt/gerador-de-materias-aleatorias", titleMax: 70, titleHas: "Gerador de Matérias Aleatórias", pt: true, hreflang: true, ptHreflang: true, webApplicationCanonical: true },
  { path: "/es/most-likely-to", index: true, canonical: "/es/most-likely-to", titleMax: 76, titleHas: "Quién Es Más Probable", es: true, hreflang: true, bodyHas: ["Elegir categoría y preparar una ronda", "Son dos mazos distintos"] },
  { path: "/es/topics/most-likely-to-questions", index: true, canonical: "/es/topics/most-likely-to-questions", titleMax: 65, titleHas: "100 Preguntas de Quién Es Más Probable", es: true, hreflang: true, bodyHas: ["Preparar una ronda de esta categoría", "Preguntas fuertes de Quién es más probable para amigos", "Colecciones de Quién es más probable", "Juega a Quién Es Más Probable", "Preparar ronda", 'id="generator-es_most_likely_article"', 'href="#generator-es_most_likely_article"', "Preguntas por ronda", "Elige una categoría"], bodyOccurrences: [{ needle: 'class="flex items-start gap-3"', exact: 100 }] },
  { path: "/es/spin-the-wheel", index: true, canonical: "/es/spin-the-wheel", titleMax: 65, titleHas: "Ruleta de Temas Aleatorios", es: true, hreflang: true, bodyHas: ["Ruleta de Temas Aleatorios", "más de 500 temas"] },
  { path: "/es/topics/quien-es-mas-probable-parejas", index: true, canonical: "/es/topics/quien-es-mas-probable-parejas", titleMax: 65, titleHas: "45 Preguntas de Quién Es Más Probable para Parejas", es: true, bodyHas: ["Preguntas románticas y de complicidad", "Abrir el generador de Quién es más probable"], bodyOccurrences: [{ needle: 'class="flex items-start gap-3"', exact: 45 }] },
  { path: "/es/topics/quien-es-mas-probable-preguntas-fuertes", index: true, canonical: "/es/topics/quien-es-mas-probable-preguntas-fuertes", titleMax: 65, titleHas: "45 Preguntas Fuertes de Quién Es Más Probable", es: true, bodyHas: ["Preguntas intensas sobre amistad y relaciones", "Abrir el generador de Quién es más probable"], bodyOccurrences: [{ needle: 'class="flex items-start gap-3"', exact: 45 }] },
  { path: "/es/topics/quien-es-mas-probable-amigos", index: true, canonical: "/es/topics/quien-es-mas-probable-amigos", titleMax: 65, titleHas: "45 Preguntas de Quién Es Más Probable para Amigos", es: true, bodyHas: ["Preguntas de aventuras y planes", "Abrir el generador de Quién es más probable"], bodyOccurrences: [{ needle: 'class="flex items-start gap-3"', exact: 45 }] },
  { path: "/es/topics/quien-es-mas-probable-preguntas-incomodas", index: true, canonical: "/es/topics/quien-es-mas-probable-preguntas-incomodas", titleMax: 65, titleHas: "45 Preguntas Incómodas de Quién Es Más Probable", es: true, bodyHas: ["Preguntas vergonzosas para empezar", "Abrir el generador de Quién es más probable"], bodyOccurrences: [{ needle: 'class="flex items-start gap-3"', exact: 45 }] },
  { path: "/es/topics/quien-es-mas-probable-amigas", index: true, canonical: "/es/topics/quien-es-mas-probable-amigas", titleMax: 65, titleHas: "45 Preguntas de Quién Es Más Probable para Amigas", es: true, bodyHas: ["Citas, crushes y chismes", "Abrir el generador de Quién es más probable"], bodyOccurrences: [{ needle: 'class="flex items-start gap-3"', exact: 45 }] },
  { path: "/es/topics/quien-es-mas-probable-preguntas-chistosas", index: true, canonical: "/es/topics/quien-es-mas-probable-preguntas-chistosas", titleMax: 65, titleHas: "45 Preguntas Chistosas de Quién Es Más Probable", es: true, bodyHas: ["Escenarios absurdos", "Abrir el generador de Quién es más probable"], bodyOccurrences: [{ needle: 'class="flex items-start gap-3"', exact: 45 }] },
  { path: "/writing/philosophy", index: true, canonical: "/writing/philosophy", titleHas: "Philosophy" },
  { path: "/writing/psychology", index: true, canonical: "/writing/psychology", titleHas: "Psychology" },
  { path: "/speech/politics", index: true, canonical: "/speech/politics", titleHas: "Politics" },
  { path: "/debate/technology", index: true, canonical: "/debate/technology", titleHas: "Technology" },
  { path: "/conversation/philosophy", index: true, canonical: "/conversation/philosophy", titleHas: "Philosophy" },
  { path: "/writing/sports", index: false, canonical: "/writing/sports" },
  { path: "/es/speech/politics", index: false, canonical: "/es/speech/politics", es: true },
  { path: "/this-or-that/couples", index: true, canonical: "/this-or-that/couples", titleMax: 60, titleHas: "This or That Questions for Couples", enOnlyHreflang: true, bodyHas: ["data-qotd-vote-card", "More versions:", "Frequently Asked Questions"] },
  { path: "/this-or-that/hard", index: true, canonical: "/this-or-that/hard", titleMax: 60, titleHas: "Hard This or That Questions", enOnlyHreflang: true, bodyHas: ["data-qotd-vote-card", "More versions:", "Frequently Asked Questions"] },
  { path: "/this-or-that/work", index: true, canonical: "/this-or-that/work", titleMax: 60, titleHas: "This or That Questions for Work", enOnlyHreflang: true, bodyHas: ["data-qotd-vote-card", "More versions:", "Frequently Asked Questions"] },
  { path: "/impromptu-speech-topics/students", index: true, canonical: "/impromptu-speech-topics/students", titleMax: 60, titleHas: "Impromptu Speech Topics for Students", enOnlyHreflang: true, bodyHas: ["data-qotd-vote-card", "More versions:", "Frequently Asked Questions"] },
  { path: "/impromptu-speech-topics/funny", index: true, canonical: "/impromptu-speech-topics/funny", titleMax: 60, titleHas: "Funny Impromptu Speech Topics", enOnlyHreflang: true, bodyHas: ["data-qotd-vote-card", "More versions:", "Frequently Asked Questions"] },
  { path: "/impromptu-speech-topics/1-minute", index: true, canonical: "/impromptu-speech-topics/1-minute", titleMax: 60, titleHas: "1 Minute Speech Topics", enOnlyHreflang: true, bodyHas: ["data-qotd-vote-card", "More versions:", "Frequently Asked Questions"] },
  { path: "/fake-address-generator", index: true, canonical: "/fake-address-generator", titleMax: 60, titleHas: "Fake Address Generator", enOnlyHreflang: true, bodyHas: ["Address formats by country", "Frequently asked questions"] },
  { path: "/random-marvel-character-generator", index: true, canonical: "/random-marvel-character-generator", titleMax: 60, titleHas: "Random Marvel Character Generator", enOnlyHreflang: true, bodyHas: ["not affiliated with", "Frequently asked questions"] },
  { path: "/random-nba-player-generator", index: true, canonical: "/random-nba-player-generator", titleMax: 65, titleHas: "Random NBA Player Generator", enOnlyHreflang: true, bodyHas: ["not affiliated with", "Frequently asked questions", "What is the daily random starting five?", "data-nba-daily-slot"] },
  { path: "/tarkov-random-weapon-generator", index: true, canonical: "/tarkov-random-weapon-generator", titleMax: 65, titleHas: "Tarkov Random Weapon Generator", enOnlyHreflang: true, bodyHas: ["not affiliated with", "Frequently asked questions", "Main page:", "What is the daily raid challenge?", "data-tarkov-daily-slot"] },
  { path: "/roast-me-in-one-sentence", index: true, canonical: "/roast-me-in-one-sentence", titleMax: 65, titleHas: "Roast Me in One Sentence", enOnlyHreflang: true, bodyHas: ["Frequently asked questions", "One sentence roast examples", 'href="/most-likely-to"'] },
  { path: "/scenario-generator", index: true, canonical: "/scenario-generator", titleMax: 65, titleHas: "Random Scenario Generator", enOnlyHreflang: true, bodyHas: ["Frequently asked questions", "OC scenario generator", "Roleplay scenario generator", "Writing scenario generator", 'href="/story-prompt-generator"'] },
  { path: "/magic-8-ball", index: true, canonical: "/magic-8-ball", titleMax: 65, titleHas: "Magic 8 Ball", enOnlyHreflang: true, bodyHas: ["Frequently asked questions", "Question of the day"] },
  { path: "/random-pokemon-generator", index: true, canonical: "/random-pokemon-generator", titleMax: 70, titleHas: "Random Pokémon Generator", enOnlyHreflang: true, bodyHas: ["Unofficial fan tool", "Frequently asked questions"] },
  { path: "/toss-a-coin", index: true, canonical: "/toss-a-coin", titleMax: 70, titleHas: "Toss a Coin", enOnlyHreflang: true, bodyHas: ["In short", "Frequently asked questions"] },
  { path: "/heads-or-tails", index: true, canonical: "/heads-or-tails", titleMax: 70, titleHas: "Heads or Tails", enOnlyHreflang: true, bodyHas: ["In short", "Frequently asked questions"] },
  { path: "/picker-wheel", index: true, canonical: "/picker-wheel", titleMax: 70, titleHas: "Picker Wheel", enOnlyHreflang: true, bodyHas: ["In short", "Frequently asked questions"] },
  { path: "/food-wheel", index: true, canonical: "/food-wheel", titleMax: 70, titleHas: "Food Wheel", enOnlyHreflang: true, bodyHas: ["In short", "Frequently asked questions"] },
  { path: "/name-wheel", index: true, canonical: "/name-wheel", titleMax: 70, titleHas: "Name Wheel", enOnlyHreflang: true, bodyHas: ["In short", "Frequently asked questions"] },
  { path: "/spin-the-wheel-custom", index: true, canonical: "/spin-the-wheel-custom", titleMax: 70, titleHas: "Spin the Wheel Custom", enOnlyHreflang: true, bodyHas: ["In short", "Frequently asked questions"] },
  { path: "/random-wheel", index: true, canonical: "/random-wheel", titleMax: 70, titleHas: "Random Wheel", enOnlyHreflang: true, bodyHas: ["In short", "Frequently asked questions"] },
  { path: "/classroom-name-picker-wheel", index: true, canonical: "/classroom-name-picker-wheel", titleMax: 70, titleHas: "Classroom Name Picker Wheel", enOnlyHreflang: true, bodyHas: ["In short", "Frequently asked questions"] },
  { path: "/raffle-wheel", index: true, canonical: "/raffle-wheel", titleMax: 70, titleHas: "Raffle Wheel", enOnlyHreflang: true, bodyHas: ["In short", "Frequently asked questions"] },
  { path: "/random-theme-generator", index: true, canonical: "/random-theme-generator", titleMax: 70, titleHas: "Random Theme Generator", enOnlyHreflang: true, bodyHas: ["In short", "Frequently asked questions"] },
  { path: "/charades/kids", index: true, canonical: "/charades/kids", titleMax: 58, titleHas: "Kids Charades Generator", enOnlyHreflang: true, bodyHas: ["Frequently asked questions"] },
  { path: "/1-minute-speech-topics", index: true, canonical: "/1-minute-speech-topics", titleMax: 65, titleHas: "1 Minute Speech Topics", enOnlyHreflang: true, bodyHas: ["Generate a One-Minute Speech Topic", "Built-in 1-Minute Speech Timer", "One-minute outline", '"@type":"WebApplication"', '"@type":"FAQPage"'] },
  { path: "/book-idea-generator", index: true, canonical: "/book-idea-generator", titleMax: 60, titleHas: "Book Idea Generator", enOnlyHreflang: true, bodyHas: ["In short", "Frequently asked questions", 'href="/story-prompt-generator"', 'href="/my-9-books"'] },
  { path: "/ai-prompt-generator", index: true, canonical: "/ai-prompt-generator", titleMax: 60, titleHas: "AI Prompt Generator", enOnlyHreflang: true, bodyHas: ["Copy prompt", "Midjourney", "Frequently asked questions"] },
  { path: "/4-characters-i-like", index: true, canonical: "/4-characters-i-like", titleMax: 60, titleHas: "4 Characters I Like", enOnlyHreflang: true, bodyHas: ["Copy share link", "4 characters I like template", "My 9 Characters", "Frequently asked questions"] },
  { path: "/ship-dynamic-template", index: true, canonical: "/ship-dynamic-template", titleMax: 60, titleHas: "Ship Dynamic", enOnlyHreflang: true, bodyHas: ["Download PNG", "ship dynamic template", "Ship Tier List", "Frequently asked questions"] },
  { path: "/ship-tier-list", index: true, canonical: "/ship-tier-list", titleMax: 60, titleHas: "Ship Tier List", enOnlyHreflang: true, bodyHas: ["Download PNG", "ship tier list maker", "Ship Dynamic", "Frequently asked questions"] },
  { path: "/mixtape-for-you", index: true, canonical: "/mixtape-for-you", titleMax: 60, titleHas: "Mixtape for You", enOnlyHreflang: true, bodyHas: ["Copy share link", "make a mixtape for someone", "unofficial", "Frequently asked questions"] },
  { path: "/minimax-h3-prompt-generator", index: true, canonical: "/minimax-h3-prompt-generator", titleMax: 60, titleHas: "MiniMax H3 Prompt Generator", enOnlyHreflang: true, bodyHas: ["not affiliated with MiniMax", "Frequently asked questions"] },
  { path: "/random-zip-code-generator", index: true, canonical: "/random-zip-code-generator", titleMax: 60, titleHas: "Random ZIP Code Generator", enOnlyHreflang: true, bodyHas: ["ZIP codes by state", "Frequently asked questions"] },
  { path: "/pictionary-word-generator", index: true, canonical: "/pictionary-word-generator", titleMax: 60, titleHas: "Pictionary Word Generator", hreflang: true, bodyHas: ["data-pictionary-generate", "Frequently asked questions", 'href="/charades"'] },
  { path: "/pictionary-phrase-generator", index: true, canonical: "/pictionary-phrase-generator", titleMax: 60, titleHas: "Pictionary Phrase Generator", enOnlyHreflang: true, bodyHas: ["Example phrases", "Frequently asked questions"] },
  { path: "/pictionary-words", index: true, canonical: "/pictionary-words", titleMax: 60, titleHas: "Pictionary Words", enOnlyHreflang: true, bodyHas: ["Animals Pictionary words", "data-pictionary-list", "Frequently asked questions"] },
  { path: "/random-date-generator", index: true, canonical: "/random-date-generator", titleMax: 60, titleHas: "Random Date Generator", enOnlyHreflang: true, bodyHas: ["data-date-generate", "Date formats explained", "Frequently asked questions"] },
  { path: "/21-questions", index: true, canonical: "/21-questions", titleMax: 60, titleHas: "21 Questions", hreflang: true, bodyHas: ["data-q21-counter", "21 questions for couples", "Frequently asked questions"] },
  { path: "/fake-identity-generator", index: true, canonical: "/fake-identity-generator", titleMax: 60, titleHas: "Fake Identity Generator", enOnlyHreflang: true, bodyHas: ["What we leave out, and why", "Frequently asked questions"] },
  { path: "/fake-person-generator", index: true, canonical: "/fake-person-generator", titleMax: 60, titleHas: "Fake Person Generator", enOnlyHreflang: true, bodyHas: ["What makes a fake person believable", "Frequently asked questions"] },
  { path: "/fake-name-generator", index: true, canonical: "/fake-name-generator", titleMax: 60, titleHas: "Fake Name Generator", enOnlyHreflang: true, bodyHas: ["Safe fake data, on purpose", "Frequently asked questions"] },
  { path: "/random-letter-generator", index: true, canonical: "/random-letter-generator", hreflang: true, bodyHas: ["Scattergories", "Frequently asked questions"] },
  { path: "/random-group-generator", index: true, canonical: "/random-group-generator", enOnlyHreflang: true, bodyHas: ["Random pairs, groups of 3, 4 or 5", "Frequently Asked Questions"] },
  { path: "/random-team-generator", index: true, canonical: "/random-team-generator", hreflang: true, bodyHas: ["Random teams of 2, 3 or 4", "Frequently asked questions"] },
  { path: "/decision-maker", index: true, canonical: "/decision-maker", enOnlyHreflang: true, bodyHas: ["Yes or no decision maker", "Frequently asked questions"] },
  { path: "/number-randomizer", index: true, canonical: "/number-randomizer", titleMax: 58, titleHas: "Pick a Number: 1–100, 1–10 & 1 or 2 RNG (Free, No Login)", enOnlyHreflang: true, bodyHas: ["Pick a number 1 or 2", "Frequently asked questions"] },
  { path: "/random-number-generator", index: true, canonical: "/random-number-generator", titleHas: "Random Number Generator", hreflang: true, bodyHas: ["Random number 1–100", "Frequently asked questions"] },
  { path: "/topics/would-you-rather-questions", index: true, canonical: "/topics/would-you-rather-questions", titleMax: 75, titleHas: "Would You Rather Questions", hreflang: true, bodyHas: ["Funny Would You Rather Questions", "Would You Rather Questions for Kids", "Hard Would You Rather Questions", "Would You Rather Questions for Couples", "Would You Rather Questions for Work", "Random question"] },
  { path: "/topics/truth-or-dare-questions", index: true, canonical: "/topics/truth-or-dare-questions", titleMax: 75, titleHas: "Truth or Dare Questions", hreflang: true, bodyHas: ["Truth or Dare Questions for Kids", "Truth or Dare Questions for Teens", "Truth or Dare Questions for Couples", "Funny Truth or Dare Questions", "Truth or Dare Questions Over Text", "Party Truth or Dare Questions"] },
  { path: "/secret-santa-generator", index: true, canonical: "/secret-santa-generator", titleMax: 59, titleHas: "Secret Santa Generator", enOnlyHreflang: true, webApplicationCanonical: true, bodyHas: ["In short", "Run a Secret Santa in 4 steps", "Typical Secret Santa sites", 'href="/question-of-the-day/christmas"', 'href="/question-of-the-day/december"', 'href="/charades/christmas"', 'href="/trivia-questions/christmas"', '"@type":"FAQPage"'] },
  { path: "/my-9-albums", index: true, canonical: "/my-9-albums", titleMax: 58, titleHas: "My 9 Albums: Free 1-Click 3×3 Album Grid Maker (No Signup)", enOnlyHreflang: true, webApplicationCanonical: true, bodyHas: ["In short", "3×3", "How to make your 3×3 album grid in 3 steps", "Frequently asked questions", '"@type":"FAQPage"', 'href="/friends-wrapped"'] },
  { path: "/german-name-generator", index: true, canonical: "/german-name-generator", titleMax: 59, titleHas: "German Name Generator: 107 First + 40 Surnames (Free)", enOnlyHreflang: true, webApplicationCanonical: true, bodyHas: ["In short", "Three eras", "Typical German name generators", "Frequently asked questions", '"@type":"FAQPage"'] },
  { path: "/trivia-questions/new-year", index: true, canonical: "/trivia-questions/new-year", titleMax: 60, titleHas: "New Year's Eve Trivia Questions & Answers (2026–2027)", enOnlyHreflang: true, webApplicationCanonical: true, bodyHas: ["In short", "Print Quiz Sheet + Answer Key", "Host mode", 'href="/would-you-rather/new-year"', 'href="/new-years-resolution-generator"', 'href="/question-of-the-day/new-year"', 'href="/trivia-questions/christmas"', '"@type":"FAQPage"'] },
  { path: "/would-you-rather/new-year", index: true, canonical: "/would-you-rather/new-year", titleMax: 60, titleHas: "New Year's Eve Would You Rather: 64 Party Questions", enOnlyHreflang: true, bodyHas: ["New Year&#x27;s Eve Would You Rather Questions", "Print deck", 'href="/trivia-questions/new-year"', 'href="/new-years-resolution-generator"', 'href="/question-of-the-day/new-year"', 'href="/would-you-rather/christmas"', '"@type":"FAQPage"'] },
];

function fail(message) {
  throw new Error(message);
}

function decodeHtml(value = "") {
  return value
    .replaceAll("&amp;", "&")
    .replaceAll("&quot;", '"')
    .replaceAll("&#x27;", "'")
    .replaceAll("&#39;", "'")
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">");
}

function structuredDataEntries(html) {
  const entries = [];
  const visit = (value) => {
    if (Array.isArray(value)) {
      value.forEach(visit);
      return;
    }
    if (!value || typeof value !== "object") return;
    entries.push(value);
    if (Array.isArray(value["@graph"])) value["@graph"].forEach(visit);
  };

  for (const match of html.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
    try {
      visit(JSON.parse(match[1]));
    } catch {
      fail("structured data: invalid JSON-LD payload");
    }
  }
  return entries;
}

function tagWith(html, tagName, attribute, value) {
  const tags = html.match(new RegExp(`<${tagName}\\b[^>]*>`, "gi")) || [];
  return tags.find((tag) => new RegExp(`${attribute}=["']${value}["']`, "i").test(tag));
}

// Only <link rel="alternate" hreflang> counts as a declared alternate. Footer locale links
// (<a hrefLang="es" href="/es">) are navigation, not alternates (false failure after #256).
function alternateLinks(html) {
  return (html.match(/<link\b[^>]*>/gi) || [])
    .filter((tag) => /rel=["']alternate["']/i.test(tag) && /hreflang=/i.test(tag))
    .map((tag) => ({ lang: attr(tag, "hreflang").toLowerCase(), href: attr(tag, "href") }));
}
const declaredAlternates = new Map();

function attr(tag, name) {
  return tag?.match(new RegExp(`${name}=["']([^"']+)["']`, "i"))?.[1];
}

function buildArtifactPath(path) {
  if (path === "/") return resolve(buildDir, "index.html");
  return resolve(buildDir, `${path.slice(1)}.html`);
}

function hasSpanishHeaderRule() {
  return routesManifest?.headers?.some(
    (rule) =>
      rule.source === "/es/:path*" &&
      rule.headers?.some(
        (header) => header.key.toLowerCase() === "content-language" && header.value === "es",
      ),
  );
}

function getConfiguredHeader(path, name) {
  const matchingRules = routesManifest?.headers?.filter(
    (candidate) => candidate.regex ? new RegExp(candidate.regex).test(path) : candidate.source === path,
  ) || [];
  for (const rule of matchingRules.toReversed()) {
    const header = rule.headers?.find((candidate) => candidate.key.toLowerCase() === name.toLowerCase());
    if (header) return header.value;
  }
  return null;
}

async function getPage(path) {
  if (!buildDir) return fetch(`${baseUrl}${path}`, { redirect: "manual" });

  const html = await readFile(buildArtifactPath(path), "utf8");
  return {
    status: 200,
    ok: true,
    headers: {
      get(name) {
        if (name.toLowerCase() === "content-language" && path.startsWith("/es") && hasSpanishHeaderRule()) return "es";
        return getConfiguredHeader(path, name);
      },
    },
    async text() {
      return html;
    },
  };
}

async function getTextArtifact(path, artifactName) {
  if (!buildDir) return fetch(`${baseUrl}${path}`);

  const body = await readFile(resolve(buildDir, artifactName), "utf8");
  return {
    status: 200,
    ok: true,
    async text() {
      return body;
    },
  };
}

async function checkPage(check) {
  const response = await getPage(check.path);
  if (response.status !== 200) fail(`${check.path}: expected 200, received ${response.status}`);

  const html = await response.text();
  const alternates = alternateLinks(html);
  const langs = new Set(alternates.map((a) => a.lang));
  for (const a of alternates) if (a.href && !declaredAlternates.has(a.href)) declaredAlternates.set(a.href, check.path);
  const title = decodeHtml(html.match(/<title>([\s\S]*?)<\/title>/i)?.[1]?.trim());
  const canonicalTag = tagWith(html, "link", "rel", "canonical");
  const canonical = attr(canonicalTag, "href");
  const robotsTag = tagWith(html, "meta", "name", "robots");
  const robots = (attr(robotsTag, "content") || "").toLowerCase();

  const expectedCanonical = check.canonical === "/"
    ? canonicalOrigin
    : `${canonicalOrigin}${check.canonical}`;
  if (canonical !== expectedCanonical) {
    fail(`${check.path}: canonical ${canonical || "missing"}, expected ${expectedCanonical}`);
  }
  if (check.index && robots.includes("noindex")) fail(`${check.path}: unexpectedly noindexed`);
  const headerRobots = (response.headers.get("x-robots-tag") || "").toLowerCase();
  if (check.index && /\b(noindex|none)\b/.test(headerRobots)) {
    fail(`${check.path}: X-Robots-Tag prevents indexing despite page metadata`);
  }
  if (!check.index && !robots.includes("noindex")) fail(`${check.path}: expected noindex`);
  if (check.headerNoindex && !(response.headers.get("x-robots-tag") || "").toLowerCase().includes("noindex")) {
    fail(`${check.path}: expected X-Robots-Tag noindex header`);
  }
  if (check.titleHas && !title.includes(check.titleHas)) fail(`${check.path}: title misses “${check.titleHas}”`);
  // Owner-locked titles (exact page/title pairs, hard cap 85) are exempt from the per-page cap; any other text is not.
  if (check.titleMax && !isLockedLongTitle(check.path, title) && title.length > check.titleMax) fail(`${check.path}: title is ${title.length} chars (max ${check.titleMax})`);
  if (check.es) {
    if (response.headers.get("content-language") !== "es") fail(`${check.path}: missing Content-Language: es`);
    if (!/\blang=["']es["']/i.test(html)) fail(`${check.path}: missing server-rendered lang=es boundary`);
  }
  if (check.hreflang) {
    if (!langs.has("en") || !langs.has("es")) {
      fail(`${check.path}: missing reciprocal en/es hreflang links`);
    }
  }
  if (check.pt) {
    if (response.headers.get("content-language") !== "pt") fail(`${check.path}: missing Content-Language: pt`);
    if (!/\blang=["']pt["']/i.test(html)) fail(`${check.path}: missing server-rendered lang=pt boundary`);
  }
  if (check.ptHreflang && !langs.has("pt")) {
    fail(`${check.path}: missing reciprocal pt hreflang link`);
  }
  if (check.enOnlyHreflang) {
    if (!langs.has("en") || !langs.has("x-default")) {
      fail(`${check.path}: missing en/x-default hreflang links`);
    }
    if (langs.has("es")) {
      fail(`${check.path}: advertises a nonexistent Spanish alternate`);
    }
  }
  for (const needle of check.bodyHas || []) {
    if (!html.includes(needle)) fail(`${check.path}: missing expected content “${needle}”`);
  }
  if (check.webApplicationCanonical) {
    const matchingApp = structuredDataEntries(html).find((entry) => {
      const types = Array.isArray(entry["@type"]) ? entry["@type"] : [entry["@type"]];
      return types.includes("WebApplication") && entry.url === expectedCanonical;
    });
    if (!matchingApp) {
      fail(`${check.path}: missing WebApplication JSON-LD whose URL matches the canonical`);
    }
  }
  for (const needle of check.bodyNotHas || []) {
    if (html.includes(needle)) fail(`${check.path}: unexpectedly contains “${needle}”`);
  }
  for (const occurrence of check.bodyOccurrences || []) {
    const actual = html.split(occurrence.needle).length - 1;
    if (occurrence.exact !== undefined && actual !== occurrence.exact) {
      fail(`${check.path}: expected ${occurrence.exact} occurrences of “${occurrence.needle}”, received ${actual}`);
    }
    if (occurrence.min !== undefined && actual < occurrence.min) {
      fail(`${check.path}: expected at least ${occurrence.min} occurrences of “${occurrence.needle}”, received ${actual}`);
    }
  }
  return { path: check.path, title, robots: robots || "index (implicit)" };
}

async function checkRedirect() {
  if (routesManifest) {
    const redirect = routesManifest.redirects?.find((rule) => rule.source === "/article/:slug");
    if (!redirect) fail("legacy article redirect: missing from build manifest");
    if (![301, 308].includes(redirect.statusCode)) {
      fail(`legacy article redirect: received ${redirect.statusCode}`);
    }
    if (redirect.destination !== "/topics/:slug") {
      fail(`legacy article redirect: unexpected destination ${redirect.destination}`);
    }
    return;
  }

  const response = await fetch(`${baseUrl}/article/deep-philosophical-questions`, { redirect: "manual" });
  if (![301, 308].includes(response.status)) fail(`legacy article redirect: received ${response.status}`);
  const location = response.headers.get("location") || "";
  if (!location.endsWith("/topics/deep-philosophical-questions")) {
    fail(`legacy article redirect: unexpected destination ${location}`);
  }
}

async function checkSitemap() {
  const response = await getTextArtifact("/sitemap.xml", "sitemap.xml.body");
  if (!response.ok) fail(`sitemap: received ${response.status}`);
  const xml = await response.text();
  const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
  if (new Set(urls).size !== urls.length) fail("sitemap: duplicate URLs detected");

  for (const path of [
    "/fancy-text-generator",
    "/cursed-text-generator",
    "/glitch-text-generator",
    "/weird-text-generator",
    "/creepy-text-generator",
    "/scary-text-generator",
    "/strikethrough-text-generator",
    "/subscript-generator",
    "/username-generator",
    "/city-name-generator",
    "/band-name-generator",
    "/dragon-name-generator",
    "/yo-mama-randomizer",
    "/writing/philosophy",
    "/writing/psychology",
    "/speech/politics",
    "/debate/technology",
    "/conversation/philosophy",
    "/random-learning-topic-generator",
    "/writing-topic-generator",
    "/research-topic-generator",
    "/presentation-topic-generator",
    "/table-topics-generator",
    "/impromptu-speech-topics",
    "/es/generador-de-temas-para-exponer",
    "/es/generador-de-temas-para-investigar",
    "/es/generador-de-temas-para-estudiar",
    "/es/topics/quien-es-mas-probable-parejas",
    "/es/topics/quien-es-mas-probable-preguntas-fuertes",
    "/es/topics/quien-es-mas-probable-amigos",
    "/es/topics/quien-es-mas-probable-preguntas-incomodas",
    "/es/topics/quien-es-mas-probable-amigas",
    "/es/topics/quien-es-mas-probable-preguntas-chistosas",
    "/question-of-the-day-for-students",
    "/question-of-the-day-for-work",
    "/topics/ethical-dilemmas-for-students",
    "/topics/workplace-ethical-dilemmas",
    "/topics/ethical-dilemmas-for-adults",
    "/deep-conversation-question-generator",
  ]) {
    if (!urls.includes(`${canonicalOrigin}${path}`)) fail(`sitemap: missing ${path}`);
  }
  for (const path of ["/es/yo-mama-randomizer", "/writing/sports", "/es/speech/politics", "/saved-topics", "/embed", "/internal/analytics", "/es/random-learning-topic-generator", "/es/writing-topic-generator", "/es/research-topic-generator", "/es/presentation-topic-generator", "/es/question-of-the-day-for-students", "/es/question-of-the-day-for-work", "/es/topics/ethical-dilemmas-for-students", "/es/topics/workplace-ethical-dilemmas", "/es/topics/ethical-dilemmas-for-adults", "/es/deep-conversation-question-generator"]) {
    if (urls.includes(`${canonicalOrigin}${path}`)) fail(`sitemap: noindex URL included: ${path}`);
  }
  if (!xml.includes('hreflang="es"') || !xml.includes('hreflang="x-default"')) {
    fail("sitemap: missing language alternates");
  }
  for (const path of [
    "/topics/presentation-ideas-for-school",
    "/es/topics/public-speaking-topics-for-beginners",
    "/es/topics/conversation-topics-for-teens",
  ]) {
    const marker = `<loc>${canonicalOrigin}${path}</loc>`;
    const entryTail = xml.split(marker)[1]?.split("</url>")[0] || "";
    if (!entryTail.includes("<lastmod>2026-08-15")) fail(`sitemap: stale lastmod for ${path}`);
  }
  for (const path of [
    "/es/generador-de-temas-para-exponer",
    "/es/generador-de-temas-para-investigar",
    "/es/generador-de-temas-para-estudiar",
    "/es/topics/quien-es-mas-probable-parejas",
    "/es/topics/quien-es-mas-probable-preguntas-fuertes",
    "/es/topics/quien-es-mas-probable-amigos",
    "/question-of-the-day-for-students",
    "/question-of-the-day-for-work",
    "/topics/ethical-dilemmas-for-students",
    "/topics/workplace-ethical-dilemmas",
  ]) {
    const marker = `<loc>${canonicalOrigin}${path}</loc>`;
    const entryTail = xml.split(marker)[1]?.split("</url>")[0] || "";
    if (!entryTail.includes("<lastmod>2026-08-31")) fail(`sitemap: stale lastmod for ${path}`);
  }
  {
    // Freshness refresh 2026-11-03 (page dateModified and sitemap lastmod must agree).
    const marker = `<loc>${canonicalOrigin}/topics/ethical-dilemma-questions</loc>`;
    const entryTail = xml.split(marker)[1]?.split("</url>")[0] || "";
    if (!entryTail.includes("<lastmod>2026-11-03")) fail("sitemap: stale lastmod for /topics/ethical-dilemma-questions");
  }
  for (const path of [
    "/topics/toastmasters-table-topics",
  ]) {
    const marker = `<loc>${canonicalOrigin}${path}</loc>`;
    const entryTail = xml.split(marker)[1]?.split("</url>")[0] || "";
    if (!entryTail.includes("<lastmod>2026-09-04")) fail(`sitemap: stale lastmod for ${path}`);
  }
  for (const path of [
    "/topics/ethical-dilemmas-for-adults",
    "/deep-conversation-question-generator",
  ]) {
    const marker = `<loc>${canonicalOrigin}${path}</loc>`;
    const entryTail = xml.split(marker)[1]?.split("</url>")[0] || "";
    if (!entryTail.includes("<lastmod>2026-09-01")) fail(`sitemap: stale lastmod for ${path}`);
  }
  const updatedParty = xml.split(`<loc>${canonicalOrigin}/es/topics/most-likely-to-questions</loc>`)[1]?.split("</url>")[0] || "";
  if (!updatedParty.includes("<lastmod>2026-09-15")) fail("sitemap: stale Spanish party lastmod");
  const updatedDiscussion = xml.split(`<loc>${canonicalOrigin}/es/topics/controversial-topics-to-discuss</loc>`)[1]?.split("</url>")[0] || "";
  if (!updatedDiscussion.includes("<lastmod>2026-10-21")) fail("sitemap: stale Spanish discussion lastmod");
  return urls.length;
}

async function checkRobots() {
  const response = await getTextArtifact("/robots.txt", "robots.txt.body");
  if (!response.ok) fail(`robots.txt: received ${response.status}`);
  const text = await response.text();
  if (!text.includes("Sitemap: https://randomtopics.app/sitemap.xml")) {
    fail("robots.txt: sitemap declaration missing");
  }
  for (const path of ["/internal/", "/api/internal/"]) {
    if (!text.includes(`Disallow: ${path}`)) {
      fail(`robots.txt: private reporting path is not disallowed: ${path}`);
    }
  }
}

async function checkIndexNowCount(sitemapUrls) {
  if (buildDir) return;
  const response = await fetch(`${baseUrl}/api/indexnow`);
  if (!response.ok) fail(`IndexNow inventory: received ${response.status}`);
  const payload = await response.json();
  if (payload.urls !== sitemapUrls) {
    fail(`IndexNow inventory: ${payload.urls} URLs, expected sitemap parity at ${sitemapUrls}`);
  }
}

// Every hreflang alternate declared by an audited page must resolve with 200 (no 404, no redirect).
async function checkAlternateTargets() {
  for (const [href, from] of declaredAlternates) {
    const url = new URL(href, `${baseUrl}/`);
    const path = url.pathname.replace(/\/$/, "") || "/";
    if (buildDir) {
      try { await readFile(buildArtifactPath(path), "utf8"); } catch { fail(`${from}: hreflang alternate ${href} has no built page`); }
      continue;
    }
    const response = await fetch(`${baseUrl}${path}${url.search}`, { redirect: "manual" });
    if (response.status !== 200) fail(`${from}: hreflang alternate ${href} returned ${response.status}`);
  }
}

try {
  const results = [];
  for (const check of checks) results.push(await checkPage(check));
  await checkAlternateTargets();
  await checkRedirect();
  const sitemapUrls = await checkSitemap();
  await checkRobots();
  await checkIndexNowCount(sitemapUrls);

  console.table(results);
  const source = buildDir ? `build artifacts in ${buildDir}` : baseUrl;
  console.log(`SEO audit passed against ${source}: ${results.length} pages, ${sitemapUrls} sitemap URLs, redirect and robots.txt.`);
} catch (error) {
  console.error(`SEO audit failed: ${error.message}`);
  process.exitCode = 1;
}
