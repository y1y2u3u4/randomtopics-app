/* eslint-disable @next/next/no-html-link-for-pages -- Mediavine requires full-document loads for cross-tool links */
import type { Metadata } from "next";
import GeneratorPageShell, { SectionTitle, linkClass } from "@/components/generators/GeneratorPageShell";
import WordSearchMaker from "@/components/generators/WordSearchMaker";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";
import { seasonalThemeId } from "@/lib/seasonalTheme";

// The default word list follows the calendar (seasonalThemeId), so the page is rebuilt every hour.
export const revalidate = 3600;

const PATH = "/word-search-maker";
const TITLE = "Free Word Search Maker — No Sign-Up, Printable PDF";
const DESCRIPTION =
  "Type your words, get a printable word search with a free answer key. Easy, diagonal or backwards, heart or circle shape, large print. No sign-up, no watermark.";
const SOCIAL = generatorSocial({ card: "word-search-maker", title: TITLE, description: DESCRIPTION, alt: "A printable word search puzzle with a word list underneath" });

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: ["word search maker", "free word search maker", "word search maker free", "make your own word search", "word search generator", "printable word search maker", "word search maker with answer key", "large print word search maker"],
  alternates: { canonical: PATH, languages: hreflangAlternates(PATH) },
  openGraph: { title: TITLE, description: DESCRIPTION, url: `${SITE_URL}${PATH}`, siteName: "Random Topics", type: "website", images: SOCIAL.images },
  twitter: SOCIAL.twitter,
};

const STEPS = [
  { name: "Add your words", text: "Pick a ready word list (New Year, winter, science, Bible and more) or type 10 to 30 words, one per line." },
  { name: "Choose how hard", text: "Easy hides words left to right and top to bottom. Medium adds diagonals. Hard also hides words backwards." },
  { name: "Pick a shape and size", text: "Keep the square or choose a heart or circle. Leave the size on Auto, or pick 10×10 up to 20×20." },
  { name: "Print or save as PDF", text: "Tap Print / save PDF and choose Save as PDF. Page 1 is the puzzle with its word list, page 2 is the answer key." },
  { name: "Or send it to solve on a phone", text: "Tap Send to solve on a phone. Whoever opens the link gets the same puzzle, taps the first and last letter of each word and sees their time." },
];

const FAQ = [
  { question: "Is this word search maker really free?", answer: "Yes. Making, printing and saving the PDF are free, with no sign-up and no watermark. The answer key page is free too." },
  { question: "How do I make my own word search?", answer: "Type one word per line, choose Easy, Medium or Hard, and tap Make my word search. Tap Shuffle letters until you like it, then print it or save it as a PDF." },
  { question: "How many words can I put in?", answer: "From 2 to 30 words, up to 20 letters each. 12 to 20 words fills a 15×15 grid nicely. Spaces and dashes are removed, so “candy cane” is hidden as CANDYCANE." },
  { question: "Can words go diagonal or backwards?", answer: "Yes. Medium hides some words on a diagonal. Hard hides words in all 8 directions, so some read backwards or upward. Easy keeps every word left to right or top to bottom for young kids." },
  { question: "Does it make an answer key?", answer: "Yes. Page 2 of the PDF shows the grid with every hidden word shaded and the other letters greyed out. Untick Answer key page if you only want the puzzle." },
  { question: "Can I make a large print word search?", answer: "Yes. Tick Large print and the letters and word list print bigger, which suits older adults and early readers. Choose a smaller grid, like 12×12, for the biggest letters." },
  { question: "Can I list clues instead of the words?", answer: "Yes. Write “word: hint”, for example “magnet: It sticks to the fridge”, and tick List hints, not words. Solvers have to work out each word before they can find it." },
  { question: "Is every word in the puzzle only once?", answer: "Yes. The filler letters are checked so a word never shows up twice by accident, which would confuse the answer key. A short word that sits inside a longer one, like STAR in STARFISH, is the one exception." },
  { question: "Can kids solve it online?", answer: "Yes. Tap Send to solve on a phone and share the link. It opens the same puzzle with a timer. The words travel inside the link, so nothing is saved on our server." },
];

const howTo = {
  "@context": "https://schema.org",
  "@type": "HowTo",
  name: "How to make a word search",
  description: "Make a printable word search puzzle with an answer key from your own words.",
  totalTime: "PT2M",
  tool: [{ "@type": "HowToTool", name: "Random Topics word search maker" }],
  step: STEPS.map((s, i) => ({ "@type": "HowToStep", position: i + 1, name: s.name, text: s.text, url: `${SITE_URL}${PATH}#how-to` })),
};

export default function WordSearchMakerPage() {
  return (
    <GeneratorPageShell
      locale="en"
      compactHeroOnMobile
      path={PATH}
      name="Word Search Maker"
      heading={["Word Search Maker:", "free, printable, no sign-up"]}
      intro="Type your words. Get a word search with an answer key you can print or save as a PDF."
      description={DESCRIPTION}
      updated="2026-12-30"
      faq={FAQ}
      related={[
        { href: "/crossword-puzzle-maker", label: "Crossword puzzle maker" },
        { href: "/bingo-card-generator", label: "Bingo card generator" },
        { href: "/random-word-generator", label: "Random word generator" },
        { href: "/pictionary-words", label: "Pictionary words" },
        { href: "/trivia-questions", label: "Trivia questions" },
      ]}
      inShort="Type 10–30 words and this maker hides them in a grid of letters: easy (across and down), medium (plus diagonals) or hard (plus backwards), as a square, heart or circle. Print it or save it as a PDF with a free answer key page, in large print if you like, with no sign-up and no watermark. You can also send a link that opens the same puzzle to solve on a phone."
      content={
        <>
          <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(howTo) }} />
          <SectionTitle>How to make a word search</SectionTitle>
          <ol id="how-to" className="list-decimal space-y-2 pl-5">
            {STEPS.map((s) => <li key={s.name}><strong>{s.name}.</strong> {s.text}</li>)}
          </ol>
          <SectionTitle>Which difficulty to pick</SectionTitle>
          <ul className="list-disc space-y-2 pl-5">
            <li><strong>Easy (ages 5–7):</strong> words only go left to right or top to bottom. Use a 10×10 grid and 8 to 12 short words.</li>
            <li><strong>Medium (ages 8–11):</strong> some words run on a diagonal. A 15×15 grid with 15 to 20 words takes about 10 minutes.</li>
            <li><strong>Hard (teens and adults):</strong> words hide in all 8 directions, so you have to read backwards too. Filler letters are drawn from your own words, which makes them harder to spot.</li>
            <li><strong>Large print:</strong> tick it for older adults or anyone who finds small letters tiring. A 12×12 grid gives the biggest letters on the page.</li>
          </ul>
          <SectionTitle>Using it in class</SectionTitle>
          <p>Paste this week&apos;s spelling or vocabulary list and print a class set, with the answer key for you. For review, add the definitions as hints so students have to work out each word first. The same list also makes a <a className={linkClass} href="/crossword-puzzle-maker">crossword puzzle</a> or <a className={linkClass} href="/bingo-card-generator">bingo cards</a>. Short on words? Pull some from the <a className={linkClass} href="/random-word-generator">random word generator</a>.</p>
          <SectionTitle>How this compares with other word search makers</SectionTitle>
          <p>Many makers ask you to sign up before you can download, keep the answer key or PDF behind a paid plan, or print their name across the page. Here the PDF and answer key are free, nothing is added to the printout, and your words stay in your browser. The share link carries the puzzle itself, after the # sign, which browsers don&apos;t send to our server.</p>
        </>
      }
    >
      <WordSearchMaker defaultThemeId={seasonalThemeId(new Date())} />
    </GeneratorPageShell>
  );
}
