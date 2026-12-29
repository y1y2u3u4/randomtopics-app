/* eslint-disable @next/next/no-html-link-for-pages -- Mediavine requires full-document loads for cross-tool links */
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Breadcrumb from "@/components/Breadcrumb";
import CharadesGenerator from "@/components/CharadesGenerator";
import AnswerFirst from "@/components/AnswerFirst";
import { spreadPick } from "@/data/popularGenerators";
import FaqSchema from "@/components/FaqSchema";
import type { Metadata } from "next";
import { withSocial } from "@/lib/metadata/social";
import { hreflangAlternates, SITE_URL } from "@/i18n/config";
import { CHARADES_WORDS, CHARADES_CATEGORIES } from "@/data/charades";
import KeepPlaying from "@/components/KeepPlaying";
import TryNext from "@/components/TryNext";
import TryOneMoreBar from "@/components/TryOneMoreBar";
import ToolSidebar, { TOOL_DESKTOP_SHELL_CLASS } from "@/components/ToolSidebar";
import FactSheet from "@/components/FactSheet";
import HostPassEntry from "@/components/host/HostPassEntry";
import FullListActions from "@/components/FullListActions";
import RankBoost, { faqForSchema } from "@/components/RankBoost";
import type { BoostFaq, BoostSection } from "@/components/RankBoost";

export const metadata: Metadata = withSocial({
  // Old title/meta (rollback, 2026-11-03): "Charades Generator: Random Charades Word Generator (528 Words)" /
  // "Need a random charades word? Tap once: 528 actable charades words for kids, parties and class, easy to hard, with a hide-the-word timer and printable cards. Free, no signup."
  // Old title/meta (rollback, 2026-11-06): "Charades Generator: Random Charades Words to Act Out + Timer (528, Free)" /
  // "Free charades generator: tap for a random charades word to act out. 528 words for kids, adults and parties, sorted by category and easy to hard, with a hide-the-word round timer and printable cards. No signup."
  // Old title (2026-11-23, 71 chars, hard-coded 528 while the bank had 621): "Charades Generator: 528 Random Charades Words to Act Out + Timer (Free)"
  // Old title (rollback, 2026-12-03 G-17, 55 chars): `Charades Generator: ${CHARADES_WORDS.length} Words to Act Out + Timer (Free)`
  // Old desc  (rollback, 2026-12-03 G-17, 145 chars): `Get ${CHARADES_WORDS.length} actable charades words in one tap. Filter by difficulty and category with a built-in hide-the-word round timer. Free, no signup.`
  // Old title (rollback, 2026-12-10 Wave-5, 53 chars): `Charades Generator — Free 1-Click Words (${CHARADES_WORDS.length} + Timer)`
  // Old desc  (rollback, 2026-12-10 Wave-5, 146 chars): `Play instantly with our free Charades Generator: ${CHARADES_WORDS.length} actable words across ${CHARADES_CATEGORIES.length} categories with a built-in round timer. One click, no signup—try now!`
  // Old title (rollback, 2026-12-14 Wave-8, 51 chars): `Charades Generator — Free Instant ${CHARADES_WORDS.length} Words & Timer`
  // Old desc  (rollback, 2026-12-14 Wave-8, 146 chars): `Free instant Charades Generator: ${CHARADES_WORDS.length} actable words across ${CHARADES_CATEGORIES.length} categories (easy–hard), hide-word timer & team scores. Tap to play free, no signup.`
  // Old title (rollback, 2026-12-15 #1486, 56 chars): `Free Charades Word Generator — ${CHARADES_WORDS.length} Instant Words & Timer`
  // Old desc  (rollback, 2026-12-15 #1486, 153 chars): `Free instant charades word generator (2026): ${CHARADES_WORDS.length} fresh actable words in ${CHARADES_CATEGORIES.length} categories, hide-word timer & team scores. Tap to play, no signup.`
  // Old title (rollback, 2026-12-16 #1607, 54 chars): `Charades Generator — ${CHARADES_WORDS.length} Free Words & Timer (No Login)`
  // Old desc  (rollback, 2026-12-16 #1607, 150 chars): `Free charades generator: tap to deal ${CHARADES_WORDS.length} actable words in ${CHARADES_CATEGORIES.length} categories (easy–hard) with hide-word timer, team scores & print cards. No login.`
  // Old title (rollback, 2026-12-17 #1673, 55 chars): `Charades Generator: Free ${CHARADES_WORDS.length} Words + Timer (No Signup)`
  // Old desc  (rollback, 2026-12-17 #1673, 148 chars): `Free charades generator: 1-tap deal ${CHARADES_WORDS.length} actable words across ${CHARADES_CATEGORIES.length} categories (kids–adults) with hide-word timer, team scores & cards. No signup.`
  // Old title (rollback, 2026-12-22 Wave-46 #1987, 53 chars): `Charades Generator: ${CHARADES_WORDS.length} Free Random Words (No Popups)`
  // Old desc  (rollback, 2026-12-22 Wave-46 #1987, 143 chars): `Free charades generator: deal ${CHARADES_WORDS.length} random actable words with ${CHARADES_CATEGORIES.length} category & easy–hard filters, hide-word timer & clean popup-free play. No login.`
  title: { absolute: `Charades Generator: ${CHARADES_WORDS.length} Free Words, Timer & Printable, No Sign-Up` },
  description:
    `Instant free charades generator: ${CHARADES_WORDS.length} actable words in ${CHARADES_CATEGORIES.length} categories (kids & adults) with hide-word timer, team scores & printable cards. No login.`,
  keywords: [
    "free charades word generator",
    "charades generator",
    "charades word generator",
    "charade generator",
    "charades words",
    "words for charades",
    "charades ideas",
    "charades for kids",
    "charades words list",
    "random word for charades",
    "charades timer",
  ],
  alternates: { canonical: "/charades", languages: hreflangAlternates("/charades") },
});

const PICK_WORDS = [1, 2, 3].flatMap((d) => spreadPick(CHARADES_WORDS.filter((w) => w.d === d), 2, d * 5)).map((w) => w.w);
const DIFFICULTY_ROWS = ([[1, "Easy", "Kids, first rounds"], [2, "Medium", "Mixed groups, family night"], [3, "Hard", "Adults, party finals"]] as const).map(([d, label, forWho]) => {
  const words = CHARADES_WORDS.filter((w) => w.d === d);
  return [label, String(words.length), spreadPick(words, 3, 1).map((w) => w.w).join(", "), forWho];
});

const FAQ_ITEMS = [
  {
    question: "Can you give me a word for charades?",
    answer: `Sure: try ${PICK_WORDS.slice(0, 3).join(", ")}. Tap this free charades word generator above for an instant random charades word each turn, with a timer and a button that hides the word from the guessers — no signup.`,
  },
  {
    question: "How do you play charades?",
    answer:
      "Split into two teams. One player draws a word and acts it out silently — no talking, no mouthing words, no pointing at objects in the room — while their team guesses within the time limit (60 seconds is standard). Score a point for each correct guess, then the other team takes a turn. This generator replaces the paper hat: hand the phone to the actor, deal a word, then press Start round when they are ready. Starting hides the answer from the group.",
  },
  {
    question: "What are good words for charades?",
    answer:
      "Good charades words are concrete enough to act and familiar enough to guess: actions (brushing teeth), animals (penguin), movie titles (Titanic), and jobs (firefighter) are classics. For harder rounds, idioms like 'break a leg' or 'raining cats and dogs' force multi-part acting. Every word in this generator was picked to be actable — no abstract terms nobody can mime — and each is tagged easy, medium, or hard so you can match the deck to the room.",
  },
  {
    question: "Does this charades generator work for kids?",
    answer:
      "Yes — select the Kids & Family category for extra-easy, act-along words (snowman, tooth fairy, blowing bubbles), or set difficulty to Easy in any category. Every word in the entire deck is family-safe, so mixed-age game nights can play on any setting.",
  },
  {
    question: "How does the charades timer work?",
    answer:
      "Choose 30, 60, 90, or 120 seconds. Deal a word and let the actor read it, then press Start round to hide the word and begin the countdown. Pause and resume without losing your remaining time, or reveal the word for a reminder. Next Word resets the timer without starting it. Switch the timer off for untimed play.",
  },
  {
    question: "What are the rules for gestures in charades?",
    answer:
      "The universal signals: hold up fingers for the number of words, then for which word you're acting; tap your forearm with fingers for syllables; cup your ear for 'sounds like'; pinch fingers together for a short word; stretch hands apart for a long word; wave toward yourself for 'closer / keep guessing'; and make a movie-camera crank for films, open palms like a book for books, and draw a TV square for shows. No speaking, no mouthing, no spelling in the air.",
  },
  {
    question: "Can I print charades words to play offline?",
    answer:
      "Yes — set your category and difficulty filters, then hit 'Print this deck' to get a print-ready sheet of every word in the current deck. Cut them into cards, fold them into a bowl, and play the classic way at parties, classrooms, or anywhere without a phone.",
  },
  {
    question: "Can the charades generator keep score for teams?",
    answer:
      "Yes. Under Teams & scoring choose 2, 3 or 4 teams. The generator shows whose turn it is; after each word tap Got it to give that team a point or Missed to pass, and the turn moves to the next team automatically. Reset scores starts a new game. Choose Off for casual play without points.",
  },
  {
    question: "Is there a fullscreen mode for TVs, projectors and classrooms?",
    answer:
      "Tap Fullscreen big text. The word, timer and scoreboard fill the screen in large type, so you can cast the page to a TV, put it on a classroom projector or hold a phone up to your forehead for a Heads Up–style round. Press Esc or Exit fullscreen to return.",
  },
  {
    question: "What are hard charades words for adults?",
    answer:
      "Tap the Hard quick deck to draw only hard words from every category: multi-step actions, longer movie titles and idioms such as 'once in a blue moon'. For a mixed group, play Medium and let each actor swap one hard word per game.",
  },
  {
    question: "What are the best charades categories for a party?",
    answer:
      "Movies, animals, actions and kids are the four most requested decks, and each has a one-tap button at the top of the generator. Movies and phrases suit adults, animals and kids suit families, and actions work for every age.",
  },
  {
    question: "Is this charades word generator free with no signup or app download?",
    answer: `Yes. Deal from all ${CHARADES_WORDS.length} actable charades words across ${CHARADES_CATEGORIES.length} categories (kids to adults), run the built-in hide-word timer and team scoreboard, or print cards — 100% free in your browser with no signup and no app download.`,
  },
];

const COMPARE = [
  ["Words", `${CHARADES_WORDS.length} hand-picked, tagged easy / medium / hard`, "50–200, often untagged"],
  ["Categories", `${CHARADES_CATEGORIES.length} plus one-tap Movies, Animals, Kids, Actions and Hard decks`, "One list or a few themes"],
  ["Timer", "30–120 s with pause, and the word hides when the round starts", "None, or a separate page"],
  ["Teams & scoring", "2–4 teams, automatic turns, running score", "Pen and paper"],
  ["Fullscreen big text", "Yes, for TV, projector or forehead play", "Rarely"],
  ["Repeats", "No repeats until the deck is used up", "Random, words repeat"],
  ["Printable cards", "Print any filtered deck", "Sometimes"],
  ["Cost", "Free, no signup, no app", "Often an app or paywall"],
] as const;

const CATEGORY_GUIDES: Record<string, string> = {
  actions: "Start with a familiar movement, then add the awkward detail. For fitted sheets, mime the corners slipping out rather than spelling the word.",
  animals: "Use posture, pace and a distinctive feature. Try a penguin's short steps or an elephant's trunk; save sound effects for a different game.",
  movies: "Agree which titles your group knows before playing. Signal a film first, then act the title or a recognizable scene without quoting dialogue.",
  "tv-books": "Signal a book with open palms or a TV with a rectangle. Pick a character or action your group recognizes; unfamiliar titles can be passed.",
  objects: "Mime the object's shape and how someone uses it. An umbrella opens above your head; a stapler presses papers together.",
  "people-jobs": "Act the work rather than imitating someone's appearance. A firefighter handles a hose; a conductor directs an orchestra.",
  "sports-games": "Show the equipment before the movement. Try an imaginary racket, then a serve. This category has easy and medium words, with no hard-only deck.",
  "kids-family": "Begin with easy words and let children pass unfamiliar ones. Offer 90 or 120 seconds, or turn the timer off. This category has no hard-only deck.",
  phrases: "Signal the number of words, then act the expression literally. Agree on a longer timer for idioms and allow a pass if the phrase is unfamiliar.",
};

// One sample word per category for each difficulty, taken from the real deck.
const sampleWords = (d: number) =>
  CHARADES_CATEGORIES.map((cat) => CHARADES_WORDS.find((w) => w.c === cat.id && w.d === d)?.w).filter((w): w is string => Boolean(w));
const catLabels = CHARADES_CATEGORIES.map((c) => c.label).join(", ");

const BOOST_SECTIONS: BoostSection[] = [
  {
    h2: "What the Charades Generator Does",
    id: "what-the-generator-does",
    blocks: [
      { t: "p", x: `A charades generator replaces the paper slips and the hat. Each tap deals one random charades word from ${CHARADES_WORDS.length} words, only the actor sees it, and the page keeps the clock and the score. You can shape the deck before you play:` },
      {
        t: "ul",
        items: [
          `Category: ${catLabels}.`,
          `Difficulty: Easy (${CHARADES_WORDS.filter((w) => w.d === 1).length} words), Medium (${CHARADES_WORDS.filter((w) => w.d === 2).length}) or Hard (${CHARADES_WORDS.filter((w) => w.d === 3).length}), or all three mixed.`,
          "Quick decks: one tap for Movies, Animals, Kids, Actions or Hard.",
          "Timer: 30, 60, 90 or 120 seconds, or off. The word hides when the round starts.",
          "Teams: 2 to 4 teams with automatic turn order and a running score.",
          "No repeats until the deck is used up, so a long game does not recycle words.",
        ],
      },
    ],
  },
  {
    h2: "Best Charades Settings for Your Group",
    id: "charades-settings",
    blocks: [
      {
        t: "table",
        head: ["Group", "Category", "Difficulty", "Timer"],
        rows: [
          ["Kids' party", "Kids & Family, Animals", "Easy", "90-120 s, or off. See [charades for kids](/charades/kids)"],
          ["Family game night", "Animals, Actions, Objects", "Easy to Medium", "60-90 s"],
          ["Adult party", "Movies, Idioms & Phrases, TV & Books", "Medium to Hard", "60 s"],
          ["Classroom", "Actions, Animals, People & Jobs", "Easy", "60-90 s. Pair with the [random team generator](/random-team-generator)"],
          ["Office or team building", "People & Jobs, Sports & Games, Actions", "Medium", "60 s. More ideas in the [icebreaker generator](/icebreaker)"],
          ["Christmas or holidays", "Dedicated list", "Mixed", "60-90 s. Use the [Christmas charades list](/charades/christmas)"],
        ],
      },
    ],
  },
  {
    h2: "Charades Word Ideas by Difficulty",
    id: "charades-word-ideas",
    blocks: [
      { t: "p", x: "A sample from the deck, one word per category at each level. Tap the generator for the rest." },
      { t: "h3", x: "Easy charades words" },
      { t: "p", x: sampleWords(1).join(", ") + "." },
      { t: "h3", x: "Medium charades words" },
      { t: "p", x: sampleWords(2).join(", ") + "." },
      { t: "h3", x: "Hard charades words" },
      { t: "p", x: sampleWords(3).join(", ") + "." },
    ],
  },
  {
    h2: "How Many Charades Words Do You Need?",
    id: "how-many-words",
    blocks: [
      { t: "p", x: "A 60-second turn usually gets through one to three words. Plan on about three words per player for a 20 to 30 minute game, and keep a few spare for passes." },
      {
        t: "table",
        head: ["Players", "Teams", "Turns per player", "Words to deal"],
        rows: [
          ["4", "2", "3", "About 12"],
          ["8", "2", "3", "About 24"],
          ["12", "3", "3", "About 36"],
          ["20", "4", "2", "About 40"],
        ],
      },
      { t: "p", x: "The generator never repeats a word until the deck is exhausted, so you do not have to count. If you play offline, set your filters and print the cards." },
    ],
  },
  {
    h2: "Playing Charades in Teams",
    id: "charades-team-play",
    blocks: [
      {
        t: "ol",
        items: [
          "Choose 2 to 4 teams in Teams & scoring and name them if you like.",
          "The first actor reads the word, taps Start round, and acts. The word hides so the room cannot see it.",
          "The team guesses out loud. Tap Got it for a point or Missed to pass.",
          "Turns move to the next team automatically; rotate the actor inside each team.",
          "Agree a target score, usually 10, or play a fixed number of rounds.",
          "Break ties with one sudden-death word from the Hard deck.",
        ],
      },
      { t: "p", x: "For a bigger event, add [trivia questions](/trivia-questions) or a round of the [Pictionary word generator](/pictionary-word-generator). To pick who goes first, use the [spin the wheel](/spin-the-wheel)." },
    ],
  },
  {
    h2: "Heads Up Generator: Play the Forehead Version",
    id: "heads-up-generator",
    blocks: [
      { t: "p", x: "Want a Heads Up generator? The same deck works for the forehead guessing game. In Heads Up, one player holds the phone to their forehead without looking, and the others shout clues, act or hum until the player names the word. You can play that way here:" },
      {
        t: "ol",
        items: [
          "Pick a category (Movies, Animals and Kids & Family work well) and a difficulty.",
          "Tap Fullscreen big text so the word fills the screen and can be read from across the room.",
          "Tap Start round (it hides the word, as classic charades needs), then tap Reveal word and hold the phone to your forehead, screen facing the group.",
          "The group gives clues: talking is allowed in Heads Up, unlike classic charades. Just don't say the word.",
          "Say the answer, then hand the phone over so a teammate can tap Got it, or Missed to pass, and deal the next word before the timer runs out.",
        ],
      },
      { t: "p", x: "Keep scores for 2 to 4 teams in Teams & scoring. For clue-giving with forbidden words, try the [Pictionary word generator](/pictionary-word-generator) with spoken clues, or switch to a round of [would you rather](/would-you-rather) between games." },
    ],
  },
  {
    h2: "Charades Words Printable List",
    id: "printable-charades-words",
    blocks: [
      {
        t: "ol",
        items: [
          "Choose your category and difficulty in the generator.",
          "Press Print this deck to open a print-ready sheet of every word in that deck.",
          "Cut along the lines, fold the cards and put them in a bowl.",
          "Or open the full word bank above and copy the list to paste into a document.",
        ],
      },
      { t: "p", x: "For drawing games, the [Pictionary words list](/pictionary-words) has printable words for drawing games. For a single word at a time, the [random word generator](/random-word-generator) is also useful." },
    ],
  },
];

const BOOST_FAQ: BoostFaq[] = [
  {
    question: "Is there a random word generator for charades?",
    answer: `Yes. This page is one: tap once for a random charades word from ${CHARADES_WORDS.length} actable words, with a hide-the-word screen and a timer. Choose a category or difficulty first if you want to narrow it.`,
  },
  {
    question: "How many words does the charades generator have?",
    answer: `${CHARADES_WORDS.length} words in ${CHARADES_CATEGORIES.length} categories: ${catLabels}. Each word is labelled Easy, Medium or Hard.`,
  },
  {
    question: "What are easy charades words for beginners?",
    answer: `Set the difficulty to Easy for simple, familiar words such as ${sampleWords(1).slice(0, 6).join(", ")}. The Kids & Family category is another good place to start.`,
  },
  {
    question: "How long should each charades turn be?",
    answer: "Sixty seconds is the standard. Use 90 or 120 seconds for kids, hard words or online play, and 30 seconds for a fast party round.",
  },
  {
    question: "Can I use this as a Heads Up generator?",
    answer: "Yes. Tap Fullscreen big text, start the round, tap Reveal word and hold the phone to your forehead with the screen facing your friends. They give clues without saying the word, and you guess before the timer ends. It is free, works in any phone browser and needs no app download. Heads Up! is a trademark of its owner; this is an unofficial word deck you can play the same way.",
  },
  {
    question: "What is dumb charades?",
    answer: "Dumb charades is another name for charades: one person acts out a word or title without speaking while the others guess. Use the Movies category for the classic film version.",
  },
];

export default function CharadesPage() {
  return (
    <>
      <FaqSchema items={[...FAQ_ITEMS, ...faqForSchema(BOOST_FAQ)]} />
      <Navbar />
      <main className="flex-1 mv-content mv-content-charades">
        <Breadcrumb
          items={[
            { label: "Home", href: "/" },
            { label: "Charades Generator" },
          ]}
        />

        <div className={TOOL_DESKTOP_SHELL_CLASS}>
          <div className="min-w-0 flex-1 xl:max-w-[calc(100%-332px)]">
            {/* Hero */}
            <header className="max-w-3xl mx-auto px-4 sm:px-6 pt-3 pb-3 sm:pt-5 sm:pb-3 text-center">
              <h1
                className="section-heading text-3xl sm:text-5xl font-extrabold mb-2"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Charades <span className="gradient-text">Generator</span>: {CHARADES_WORDS.length} Free Random Words
              </h1>
              <p className="text-sm sm:text-base text-[var(--text-muted)] max-w-xl mx-auto">
                Deal free random charades words in 1 tap from {CHARADES_WORDS.length} actable prompts—filter by {CHARADES_CATEGORIES.length} categories &amp; easy–hard difficulty with a hide-word timer and clean, popup-free screen. No login.
              </p>
            </header>

            <CharadesGenerator />
            <TryOneMoreBar path="/charades" />
            <HostPassEntry generator="charades" />

            <div className="pt-6">
              <AnswerFirst
                path="/charades"
                question="Give me a random word for charades"
                answer={`Here are six random charades words: ${PICK_WORDS.join(", ")}. Tap the generator above for a new one each turn. It draws from ${CHARADES_WORDS.length} words in ${CHARADES_CATEGORIES.length} categories, each labeled easy, medium or hard, with a timer and a button that hides the word.`}
                table={{ caption: "Charades words by difficulty", head: ["Level", "Words", "Examples", "Good for"], rows: DIFFICULTY_ROWS }}
              />
            </div>
            <TryNext path="/charades" />

            {/* December seasonal spotlight: route holiday traffic straight into the Christmas charades & QOTD pages */}
            <section className="max-w-3xl mx-auto px-4 sm:px-6 pt-4">
              <div className="glass-card p-5 border-[var(--neon-pink)]/25 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[var(--neon-pink)]">🎄 December holiday deck</p>
                  <p className="text-sm font-semibold text-[var(--text-primary)] mt-1">
                    Hosting a holiday party or class countdown?
                  </p>
                  <p className="text-xs text-[var(--text-muted)] mt-1">
                    Play 272 dedicated holiday words, movies and carols, or kick off the night with today&apos;s Christmas QOTD.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2 shrink-0">
                  <a href="/charades/christmas" className="inline-flex min-h-11 items-center rounded-xl border border-[var(--neon-cyan)]/35 bg-[rgba(0,229,255,0.06)] px-4 py-2 text-xs font-semibold text-[var(--neon-cyan)] hover:border-[var(--neon-cyan)] transition-colors">
                    🎅 Christmas Charades →
                  </a>
                  <a href="/question-of-the-day/christmas" className="inline-flex min-h-11 items-center rounded-xl border border-white/15 px-4 py-2 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--neon-cyan)]/40 transition-colors">
                    🎄 Christmas QOTD
                  </a>
                  <a href="/secret-santa-generator" className="inline-flex min-h-11 items-center rounded-xl border border-white/15 px-4 py-2 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--neon-cyan)]/40 transition-colors">
                    🎁 Secret Santa Generator
                  </a>
                </div>
              </div>
            </section>

            <article aria-label="Charades Generator guide, word bank and FAQ" className="mv-article-body entry-content">


        {/* Why this one */}
        <section className="max-w-3xl mx-auto px-4 sm:px-6 pt-10 pb-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
            {[
              { emoji: "🗂️", label: `${CHARADES_CATEGORIES.length} categories` },
              { emoji: "⏱️", label: "Built-in timer" },
              { emoji: "🔁", label: "No repeats" },
              { emoji: "🖨️", label: "Printable cards" },
            ].map((f) => (
              <div key={f.label} className="glass-card p-4">
                <div className="text-2xl mb-1">{f.emoji}</div>
                <div className="text-xs text-[var(--text-secondary)]">{f.label}</div>
              </div>
            ))}
          </div>
        </section>

        <section id="charades-word-bank" className="max-w-3xl mx-auto px-4 sm:px-6 py-8 scroll-mt-24">
          <h2 className="text-2xl font-bold">{`All ${CHARADES_WORDS.length} Charades Words by Category`}</h2>
          <p className="mt-3 text-sm leading-relaxed text-[var(--text-muted)]">Browse the complete generator deck below. Each word is labeled Easy, Medium or Hard. Pick a category your group knows; titles and idioms depend on shared familiarity. Difficulty is an editorial guide, not an age guarantee.</p>
          <p className="mt-2 text-xs text-[var(--text-muted)]">Collection and game guide reviewed September 21, 2026.</p>
          <div className="mt-4"><FullListActions items={CHARADES_WORDS.map((word) => word.w)} label="charades words" page="/charades" /></div>
          <nav aria-label="Charades word categories" className="my-5 flex flex-wrap gap-2">
            {CHARADES_CATEGORIES.map((cat) => <a key={cat.id} href={`#charades-${cat.id}`} className="inline-flex min-h-11 items-center rounded-xl border border-white/10 px-3 py-2 text-sm text-[var(--neon-cyan)]">{cat.emoji} {cat.label} · {CHARADES_WORDS.filter((word) => word.c === cat.id).length}</a>)}
          </nav>
          <div className="space-y-4">
            {CHARADES_CATEGORIES.map((cat) => <details key={cat.id} id={`charades-${cat.id}`} className="glass-card p-5 sm:p-6 scroll-mt-24">
              <summary className="cursor-pointer text-lg font-semibold">{cat.emoji} {cat.label} — {CHARADES_WORDS.filter((word) => word.c === cat.id).length} words</summary>
              <p className="mt-3 text-sm leading-relaxed text-[var(--text-muted)]">{CATEGORY_GUIDES[cat.id]}</p>
              <ul className="mt-4 grid gap-2 sm:grid-cols-2">
                {CHARADES_WORDS.filter((word) => word.c === cat.id).map((word) => <li key={word.w} data-charades-word="true" className="rounded-lg border border-white/10 p-3 text-sm">
                  <span className="text-[var(--text-secondary)]">{word.w}</span><span className="ml-2 text-xs text-[var(--text-muted)]">· {word.d === 1 ? "Easy" : word.d === 2 ? "Medium" : "Hard"}</span>
                </li>)}
              </ul>
              <a href="#charades-generator" className="mt-4 inline-flex min-h-11 items-center text-sm text-[var(--neon-cyan)] underline underline-offset-4">Back to your word and timer ↑</a>
            </details>)}
          </div>
        </section>


        <FactSheet
          heading="Charades generator at a glance"
          updated="2026-12-21"
          rows={[
            ["Word list", `${CHARADES_WORDS.length} actable words in ${CHARADES_CATEGORIES.length} categories, written and checked by our editors.`],
            ["Difficulty", `Easy ${CHARADES_WORDS.filter((w) => w.d === 1).length} \u00b7 Medium ${CHARADES_WORDS.filter((w) => w.d === 2).length} \u00b7 Hard ${CHARADES_WORDS.filter((w) => w.d === 3).length}`],
            ["Timer", "30, 60, 90 or 120 seconds per turn (or no timer), with a hide-the-word screen so only the actor sees it."],
            ["Teams & scoring", "2, 3 or 4 teams with automatic turns and a running scoreboard, plus a fullscreen big-text mode for TVs and projectors."],
            ["Players", "3 or more; split into two teams for 6+. Works on one shared phone."],
            ["Family-safe", "Every word suits kids, classrooms and mixed groups."],
            ["Cost", "Free, no signup, no app. Print the whole list as cards."],
          ]}
          stepsName="How to play charades with this generator"
          steps={[
            "Pick categories and a difficulty, then choose a timer length.",
            "Pass the phone to the actor and tap to reveal a word.",
            "Act it out with no words or sounds while the team guesses.",
            "Tap Got it to score for the team (or Missed to pass); the turn moves to the next team.",
          ]}
        />

        {/* SEO content: rules + gestures + FAQ */}
        <section className="max-w-3xl mx-auto px-4 sm:px-6 py-10 pb-16">
          <div className="glass-card p-8 sm:p-10">
            <h2 className="section-heading text-2xl sm:text-3xl mb-6 text-[var(--text-primary)]">
              How to Play Charades (Quick Rules)
            </h2>
            <div className="space-y-4 text-[var(--text-secondary)] text-sm leading-relaxed">
              <ol className="space-y-2 list-decimal pl-5">
                <li><strong>Split into two teams</strong> and decide a time limit per round — 60 seconds is the classic.</li>
                <li><strong>Hand the screen to the actor</strong>, deal a word and let them read it. Press Start round to hide the word and begin timing.</li>
                <li><strong>Act it out silently</strong> — no talking, no mouthing, no pointing at real objects, no spelling in the air.</li>
                <li><strong>Team guesses</strong> until the timer runs out. Tap Got it for a point or Missed to pass; the scoreboard moves the turn to the next team.</li>
                <li><strong>Alternate teams</strong>; first to an agreed score (usually 10) wins.</li>
              </ol>

              <h3
                className="text-lg font-semibold text-[var(--text-primary)] pt-3"
                style={{ fontFamily: "var(--font-display)" }}
              >
                The Standard Charades Gestures
              </h3>
              <ul className="space-y-2 list-disc pl-5">
                <li><strong>Number of words:</strong> hold up that many fingers, then show which word you&apos;re acting first.</li>
                <li><strong>Syllables:</strong> lay fingers on your forearm for the count.</li>
                <li><strong>Sounds like:</strong> cup a hand behind your ear.</li>
                <li><strong>Short / long word:</strong> pinch fingers together, or stretch hands apart.</li>
                <li><strong>Movie:</strong> crank an old-fashioned camera. <strong>Book:</strong> open your palms. <strong>TV show:</strong> draw a rectangle.</li>
                <li><strong>Keep guessing / closer:</strong> wave both hands toward yourself.</li>
                <li><strong>Whole idea:</strong> sweep your arms in a big circle to act the entire concept at once.</li>
              </ul>

              <h3
                className="text-lg font-semibold text-[var(--text-primary)] pt-3"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Make It a Full Game Night
              </h3>
              <p>
                Playing with young children? Try the{" "}
                <a href="/charades/kids" className="text-[var(--neon-cyan)] hover:underline">charades generator for kids</a>{" "}
                with easy words by age. Charades also pairs perfectly with our other party tools — run{" "}
                <a href="/truth-or-dare" className="text-[var(--neon-cyan)] hover:underline">Truth or Dare</a>{" "}
                between rounds, warm up with{" "}
                <a href="/would-you-rather" className="text-[var(--neon-cyan)] hover:underline">Would You Rather</a>{" "}
                or{" "}
                <a href="/never-have-i-ever" className="text-[var(--neon-cyan)] hover:underline">Never Have I Ever</a>,
                spin the{" "}
                <a href="/spin-the-wheel" className="text-[var(--neon-cyan)] hover:underline">wheel</a>{" "}
                to pick who acts first, and cool down with{" "}
                <a href="/this-or-that" className="text-[var(--neon-cyan)] hover:underline">This or That</a>.
                Same teams, different game: the{" "}
                <a href="/trivia-questions" className="text-[var(--neon-cyan)] hover:underline">trivia questions</a>{" "}
                host mode keeps score for up to eight teams.
                Hosting a bigger crowd? Grab openers from{" "}
                <a href="/topics/questions-to-ask-at-a-party" className="text-[var(--neon-cyan)] hover:underline">questions to ask at a party</a>.
                Between rounds, put someone in the{" "}
                <a href="/hot-seat-questions" className="text-[var(--neon-cyan)] hover:underline">hot seat</a>{" "}
                or swap stories with{" "}
                <a href="/topics/two-truths-and-a-lie-ideas" className="text-[var(--neon-cyan)] hover:underline">two truths and a lie ideas</a>.
                Playing Pictionary instead? The{" "}
                <a href="/random-word-generator" className="text-[var(--neon-cyan)] hover:underline">random word generator</a>{" "}
                has a drawable-words-only filter.
              </p>

              <h3
                className="text-lg font-semibold text-[var(--text-primary)] pt-3"
                style={{ fontFamily: "var(--font-display)" }}
              >
                How This Charades Generator Compares
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-sm" data-charades-compare>
                  <thead>
                    <tr className="border-b border-white/15 text-left"><th className="py-2 pr-3">Feature</th><th className="py-2 pr-3">RandomTopics</th><th className="py-2">Typical charades sites</th></tr>
                  </thead>
                  <tbody>
                    {COMPARE.map(([feature, us, them]) => (
                      <tr key={feature} className="border-b border-white/10 align-top">
                        <td className="py-2 pr-3">{feature}</td><td className="py-2 pr-3 text-[var(--text-primary)]">{us}</td><td className="py-2">{them}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <h3
                className="text-lg font-semibold text-[var(--text-primary)] pt-3"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Frequently Asked Questions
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
        <section id="virtual-charades" className="max-w-3xl mx-auto px-4 sm:px-6 pb-12">
          <div className="glass-card p-8 sm:p-10">
            <h2 className="text-xl sm:text-2xl font-bold text-[var(--text-primary)] mb-5" style={{ fontFamily: "var(--font-display)" }}>
              How to Play Charades Online (Zoom, Teams or Google Meet)
            </h2>
            <ol className="list-decimal pl-6 space-y-3 text-sm leading-relaxed text-[var(--text-secondary)]">
              <li><strong className="text-[var(--text-primary)]">Send the actor a word privately.</strong> The actor opens this page on their own phone and taps for a word, so the screen they share never shows it. Hide the answer before turning the camera back on.</li>
              <li><strong className="text-[var(--text-primary)]">Pin the actor.</strong> Ask everyone to pin or spotlight the actor&apos;s video, and have the actor step back so their whole upper body is in frame.</li>
              <li><strong className="text-[var(--text-primary)]">Guess in chat or unmuted.</strong> Small groups can shout guesses; groups over eight work better typing guesses in chat, where the first correct message wins.</li>
              <li><strong className="text-[var(--text-primary)]">Use a shorter timer.</strong> Video lag eats time, so 60 to 90 seconds per word keeps rounds moving. Set it in the round timer above.</li>
              <li><strong className="text-[var(--text-primary)]">Pick big, visual words.</strong> Actions, Animals, Sports and Emotions read well on a small video tile; Idioms and long titles are harder over a webcam.</li>
            </ol>
            <h3 className="text-lg font-semibold text-[var(--text-primary)] pt-6 mb-2">Charades categories at a glance</h3>
            <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
              {CHARADES_CATEGORIES.map((cat) => `${cat.label} (${CHARADES_WORDS.filter((word) => word.c === cat.id).length})`).join(" \u00b7 ")}. For drawing instead of acting, use the <a href="/pictionary-word-generator" className="text-[var(--neon-cyan)] hover:underline">Pictionary word generator</a>; for the holidays, the <a href="/charades/christmas" className="text-[var(--neon-cyan)] hover:underline">Christmas charades list</a>.
            </p>
          </div>
        </section>
        <RankBoost sections={BOOST_SECTIONS} faq={BOOST_FAQ} />
            </article>
        <KeepPlaying path="/charades" />
          </div>
          <ToolSidebar path="/charades" />
        </div>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebApplication",
              name: "Charades Generator",
              url: `${SITE_URL}/charades`,
              description: `Instant free charades generator: ${CHARADES_WORDS.length} actable words in ${CHARADES_CATEGORIES.length} categories (kids & adults) with hide-word timer, team scores & printable cards. No login.`,
              applicationCategory: "GameApplication",
              operatingSystem: "Any",
              inLanguage: "en",
              isAccessibleForFree: true,
              dateModified: "2026-12-21",
              offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
            }),
          }}
        />
      </main>
      <Footer />
    </>
  );
}
