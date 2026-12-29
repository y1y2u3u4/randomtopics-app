/* eslint-disable @next/next/no-html-link-for-pages -- Mediavine requires full-document loads for cross-tool links */
import type { Metadata } from "next";
import GeneratorPageShell, { SectionTitle, linkClass } from "@/components/generators/GeneratorPageShell";
import CrosswordPuzzleMaker from "@/components/generators/CrosswordPuzzleMaker";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";
import { seasonalThemeId } from "@/lib/seasonalTheme";

// The default word list follows the calendar (seasonalThemeId), so the page is rebuilt every hour.
export const revalidate = 3600;

const PATH = "/crossword-puzzle-maker";
const TITLE = "Free Crossword Puzzle Maker — No Sign-Up, Printable PDF";
const DESCRIPTION =
  "Type your words and clues, get a printable crossword with an answer key in seconds. Free, no sign-up, no watermark on the PDF. Send a link to solve on a phone.";
const SOCIAL = generatorSocial({ card: "crossword-puzzle-maker", title: TITLE, description: DESCRIPTION, alt: "A printable crossword puzzle with numbered squares and Across and Down clues" });

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: ["crossword puzzle maker", "free crossword puzzle maker", "crossword maker", "make a crossword puzzle", "how to make a crossword puzzle", "printable crossword maker", "crossword generator with answer key"],
  alternates: { canonical: PATH, languages: hreflangAlternates(PATH) },
  openGraph: { title: TITLE, description: DESCRIPTION, url: `${SITE_URL}${PATH}`, siteName: "Random Topics", type: "website", images: SOCIAL.images },
  twitter: SOCIAL.twitter,
};

const STEPS = [
  { name: "Add your words", text: "Pick a ready word list (Christmas, science, Bible and more) or type 10 to 30 words, one per line." },
  { name: "Write the clues", text: "Put a colon after each word and write its clue, like “volcano: Mountain that can erupt”. Words without a clue go in a word bank." },
  { name: "Make the puzzle", text: "Tap Make my crossword. The words are joined into one grid and numbered Across and Down. Tap Shuffle for a different layout." },
  { name: "Print or save as PDF", text: "Tap Print / save PDF and choose Save as PDF. Page 1 is the puzzle with a name line, page 2 is the answer key." },
  { name: "Or send it to solve on a phone", text: "Tap Send to solve on a phone. Whoever opens the link gets the same puzzle, types the answers in and sees their time." },
];

const FAQ = [
  { question: "Is this crossword puzzle maker really free?", answer: "Yes. Making, printing and saving the PDF are free, with no sign-up and no watermark. The answer key page is free too." },
  { question: "How do I make a crossword puzzle?", answer: "Write one word per line with its clue after a colon, for example “orbit: Path a planet takes around the sun”. Tap Make my crossword, check the grid, then print it or save it as a PDF." },
  { question: "How many words can I use?", answer: "Between 2 and 30 words, up to 19 letters each. 12 to 20 words makes a puzzle that fits nicely on one page with readable clues. Spaces and dashes are removed, so “candy cane” becomes CANDYCANE." },
  { question: "Why didn't one of my words fit?", answer: "Every word has to cross another one. A word that shares no letters with the rest can't join the grid. Tap Shuffle to try another layout, or add a word that shares letters with it." },
  { question: "Does it make an answer key?", answer: "Yes. The PDF has a second page with the filled-in grid and the list of answers by number. Untick Answer key page if you only want the puzzle." },
  { question: "Can my students or friends solve it online?", answer: "Yes. Tap Send to solve on a phone and share the link. It opens the same puzzle, lets them type the letters, check their work and see how long it took. The words travel inside the link, so nothing is saved on our server." },
  { question: "Can I make a crossword without clues?", answer: "Yes. Type only the words and a word bank is added below the grid, so it works as a fill-in puzzle for younger kids." },
  { question: "Is it good for teachers?", answer: "It's made for it: paste this week's vocabulary or spelling list, add the definitions as clues and print a class set. There's a name and date line on every puzzle." },
];

const howTo = {
  "@context": "https://schema.org",
  "@type": "HowTo",
  name: "How to make a crossword puzzle",
  description: "Make a printable crossword puzzle with an answer key from your own words and clues.",
  totalTime: "PT3M",
  tool: [{ "@type": "HowToTool", name: "Random Topics crossword puzzle maker" }],
  step: STEPS.map((s, i) => ({ "@type": "HowToStep", position: i + 1, name: s.name, text: s.text, url: `${SITE_URL}${PATH}#how-to` })),
};

export default function CrosswordPuzzleMakerPage() {
  return (
    <GeneratorPageShell
      locale="en"
      compactHeroOnMobile
      path={PATH}
      name="Crossword Puzzle Maker"
      heading={["Crossword Puzzle Maker:", "free, printable, no sign-up"]}
      intro="Type your words and clues. Get a numbered crossword and an answer key you can print or save as a PDF."
      description={DESCRIPTION}
      updated="2026-12-30"
      faq={FAQ}
      related={[
        { href: "/word-search-maker", label: "Word search maker" },
        { href: "/bingo-card-generator", label: "Bingo card generator" },
        { href: "/pictionary-words", label: "Pictionary words" },
        { href: "/random-word-generator", label: "Random word generator" },
        { href: "/trivia-questions", label: "Trivia questions" },
        { href: "/charades", label: "Charades ideas" },
      ]}
      inShort="Type 10–30 words with a clue after each one, and this maker joins them into a numbered crossword. Print it or save it as a PDF with a free answer key page, no sign-up and no watermark. You can also send a link that opens the same puzzle to solve on a phone."
      content={
        <>
          <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(howTo) }} />
          <SectionTitle>How to make a crossword puzzle</SectionTitle>
          <ol id="how-to" className="list-decimal space-y-2 pl-5">
            {STEPS.map((s) => <li key={s.name}><strong>{s.name}.</strong> {s.text}</li>)}
          </ol>
          <SectionTitle>Writing clues that work</SectionTitle>
          <ul className="list-disc space-y-2 pl-5">
            <li><strong>Match the answer&apos;s form.</strong> A plural answer gets a plural clue: “Animals with antlers” for REINDEER, not “Animal with antlers”.</li>
            <li><strong>Fill-in-the-blank is easiest.</strong> “The Lord is my ___” is quicker to solve than a definition, which makes it good for younger kids.</li>
            <li><strong>Mix easy and hard.</strong> A few gimmes give solvers crossing letters for the hard ones.</li>
            <li><strong>The letter count is printed for you</strong> after every clue, so don&apos;t add it yourself.</li>
          </ul>
          <SectionTitle>Using it in class</SectionTitle>
          <p>Paste a vocabulary list with definitions and you have a review sheet for the end of a unit. Print one per student with the answer key for you, or send the link so students solve on a Chromebook or phone and tell you their time. The same list makes a <a className={linkClass} href="/word-search-maker">word search</a> for early finishers, and the <a className={linkClass} href="/bingo-card-generator">bingo card generator</a> turns it into a whole-class game. Short on words? Pull some from the <a className={linkClass} href="/random-word-generator">random word generator</a>.</p>
          <SectionTitle>How this compares with other crossword makers</SectionTitle>
          <p>Many makers ask you to sign up before you can download, or keep the PDF and answer key behind a paid plan. Here both are free, nothing is added to the printout, and your words stay in your browser. The share link carries the puzzle itself, after the # sign, which browsers don&apos;t send to our server.</p>
        </>
      }
    >
      <CrosswordPuzzleMaker defaultThemeId={seasonalThemeId(new Date())} />
    </GeneratorPageShell>
  );
}
