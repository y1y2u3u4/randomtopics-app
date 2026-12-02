import type { Metadata } from "next";
import Link from "next/link";
import GeneratorPageShell, { SectionTitle, linkClass } from "@/components/generators/GeneratorPageShell";
import FakeWordGenerator from "@/components/generators/FakeWordGenerator";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";
import { generateFakeWords } from "@/lib/generators/fakeWords";

const PATH = "/fake-word-generator";
const TITLE = "Fake Word Generator: Made-Up Words You Can Pronounce (Free)";
const DESCRIPTION =
  "Free fake word generator: invent pronounceable made-up words in bulk. Pick 1–4 syllables or a word length, generate 10 to 50 at a time and copy the list. Original words, built in your browser, no sign-up.";

const SOCIAL = generatorSocial({ card: "random-word-generator", title: TITLE, description: DESCRIPTION, alt: "Fake Word Generator — made-up pronounceable words" });

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: ["fake word generator", "made up word generator", "invented words", "random fake words", "nonsense word generator", "pronounceable fake words", "conlang word generator"],
  alternates: { canonical: PATH, languages: hreflangAlternates(PATH) },
  openGraph: { title: TITLE, description: DESCRIPTION, url: `${SITE_URL}${PATH}`, siteName: "Random Topics", type: "website", images: SOCIAL.images },
  twitter: SOCIAL.twitter,
};

const sample = (syllables: 1 | 2 | 3, seed: number) => generateFakeWords({ syllables, length: "any" }, 4, seed).map((w) => w.word).join(", ");

const FAQ = [
  {
    question: "How does the fake word generator make words?",
    answer:
      "It builds each word from syllables: a consonant start, a vowel and sometimes an ending, so every result follows English-like sound patterns and is easy to say. Everything runs in your browser from original rules. No dictionary or third-party word list is copied.",
  },
  {
    question: "Are the fake words really not real words?",
    answer:
      "Each result is checked against the real-word list on our random word generator and dropped if it matches. A made-up word can still sound like a word in some other language or be a name or brand, so search it before you use it for a product or a trademark.",
  },
  {
    question: "Can I choose how long the words are?",
    answer:
      "Yes. Pick 1, 2, 3 or 4 syllables, or filter by length: short (3–5 letters), medium (6–8) or long (9 or more). If you pick both, only words that match both are shown.",
  },
  {
    question: "How do I copy the whole list?",
    answer: "Press Copy list. You get one word per line, ready to paste into a spreadsheet, a game, a story document or a worldbuilding note.",
  },
  {
    question: "What can I use made-up words for?",
    answer:
      "Fantasy and sci-fi names for places and creatures, bluffing party games like Fictionary, testing spelling and reading, test data with no real meaning, brand name brainstorming and language-learning exercises.",
  },
  {
    question: "Do I get the same words every time?",
    answer: "No. Every press of Generate uses a new random seed, and words in one list never repeat.",
  },
];

export default function FakeWordGeneratorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="Fake Word Generator"
      heading={["Fake Word", "Generator"]}
      intro="Invent pronounceable made-up words in bulk. Choose 1–4 syllables or a word length, generate 10 to 50 at a time and copy the whole list — free, no sign-up."
      description={DESCRIPTION}
      updated="2026-12-02"
      faq={FAQ}
      inShort={
        <>
          A fake word generator creates made-up words that look and sound like they could be real. This one builds original words from
          syllable rules in your browser, lets you pick 1 to 4 syllables or a word length, makes up to 50 at a time and copies the list
          in one click. It never reuses a word from a real-word list.
        </>
      }
      related={[
        { href: "/random-word-generator", label: "Random word generator (real words)" },
        { href: "/fantasy-name-generator", label: "Fantasy name generator" },
        { href: "/fantasy-world-generator", label: "Fantasy world generator" },
        { href: "/random-letter-generator", label: "Random letter generator" },
        { href: "/band-name-generator", label: "Band name generator" },
      ]}
      content={
        <>
          <SectionTitle>Made-up words that are easy to say</SectionTitle>
          <p>
            Typing random letters gives you unreadable strings. This <strong>fake word generator</strong> follows simple sound rules instead:
            each syllable has a start, a vowel and an optional ending, and awkward clusters are thrown out. You get words like these:
          </p>
          <ul className="list-disc pl-5 space-y-1">
            <li><strong>1 syllable</strong> — {sample(1, 11)}</li>
            <li><strong>2 syllables</strong> — {sample(2, 12)}</li>
            <li><strong>3 syllables</strong> — {sample(3, 13)}</li>
          </ul>
          <SectionTitle>How to generate fake words</SectionTitle>
          <ol className="list-decimal pl-5 space-y-1">
            <li>Pick the number of syllables, or leave it on Any for a mix of 1 to 3.</li>
            <li>Optionally limit the word length: short, medium or long.</li>
            <li>Choose how many words you want, then press <strong>Generate fake words</strong>.</li>
            <li>Turn on &quot;Show how to say it&quot; to see the syllable breaks, then press <strong>Copy list</strong>.</li>
          </ol>
          <SectionTitle>Real words or fake words?</SectionTitle>
          <p>
            If you need a word that exists, use the{" "}
            <Link prefetch={false} href="/random-word-generator" className={linkClass}>random word generator</Link>, which draws real nouns, verbs
            and adjectives. Use fake words when you want something new: a planet, a potion, a pet, a bluff for a party game or a placeholder with
            no meaning.
          </p>
          <SectionTitle>Ideas for using made-up words</SectionTitle>
          <ul className="list-disc pl-5 space-y-1">
            <li><strong>Worldbuilding</strong> — names for towns, spells and creatures; pair with the <Link prefetch={false} href="/fantasy-name-generator" className={linkClass}>fantasy name generator</Link>.</li>
            <li><strong>Party games</strong> — invent a fake definition for each word and let friends guess the real one.</li>
            <li><strong>Reading practice</strong> — nonsense words test phonics without memorized spelling.</li>
            <li><strong>Brand brainstorming</strong> — short 2-syllable words are easy to remember; try the <Link prefetch={false} href="/band-name-generator" className={linkClass}>band name generator</Link> for more.</li>
          </ul>
        </>
      }
    >
      <FakeWordGenerator />
    </GeneratorPageShell>
  );
}
