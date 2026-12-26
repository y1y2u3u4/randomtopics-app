import type { Metadata } from "next";
import GeneratorPageShell, { SectionTitle } from "@/components/generators/GeneratorPageShell";
import WordOfTheYear from "@/components/generators/WordOfTheYear";
import { WORD_PATH as PATH } from "@/data/wordOfTheYear";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";

const TITLE = "Word of the Year Generator 2027 – Find Your One Word (Free)";
const DESCRIPTION = "Free word of the year generator: draw your one word for 2027 or answer 5 quick questions for 3 matched words, each with a meaning and one small action. Download and share.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  robots: { index: true, follow: true },
  alternates: { canonical: PATH, languages: hreflangAlternates(PATH) },
  openGraph: { title: TITLE, description: DESCRIPTION, url: SITE_URL + PATH, siteName: "Random Topics", type: "website" },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION },
};

const FAQ = [
  { question: "What is a word of the year?",
    answer: "A single word you choose as your theme for the year — like \"Steady\" or \"Brave\" — to guide small daily choices instead of a long list of resolutions." },
  { question: "How does this word of the year generator pick my word?",
    answer: "Either fully at random from 150+ words, or from your 5 answers: each answer points to themes, and the 3 words that match best are shown with a reason. No AI and no sign-up." },
  { question: "Is this the same as Oxford or Merriam-Webster's Word of the Year?",
    answer: "No. Those are words dictionaries choose to describe the year's language. This is a personal word you pick for your own year." },
  { question: "What do I do with my word once I have it?",
    answer: "Do the small action on your card this week, put the card as your lock screen or on the fridge, and check in at the start of each month: did I live my word?" },
  { question: "Can I compare words with a friend?",
    answer: "Yes. Send your link — your friend sees your word, draws their own, and both cards show side by side." },
  { question: "Is it free?",
    answer: "Yes, free with no account." },
];

export default function WordOfTheYearPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      schemaType="SoftwareApplication"
      name="Word of the Year Generator 2027"
      heading={["Word of the Year", "Generator 2027"]}
      intro="Pick your one word for 2027 — draw one at random, or answer 5 quick questions and get 3 words that fit, each with what it means and one small thing to do this week."
      description={DESCRIPTION}
      updated="2026-12-26"
      faq={FAQ}
      compactHeroOnMobile
      related={[
        { href: "/2027-bingo-card", label: "2027 bingo card template" },
        { href: "/new-years-resolution-generator", label: "New Year's resolution generator" },
        { href: "/question-of-the-day/new-year", label: "New Year question of the day" },
        { href: "/random-word-generator", label: "Random word generator" },
      ]}
      content={
        <>
          <SectionTitle>How it works</SectionTitle>
          <ol className="list-decimal pl-5 space-y-1.5">
            <li>Draw a word or answer five questions and choose one of your three matches.</li>
            <li>Try the small action on your card this week.</li>
            <li>Download your card or send a link to compare words with a friend.</li>
          </ol>
          <p>This is a personal one-word intention, not the dictionary &quot;Word of the Year&quot; picked by Oxford, Merriam-Webster or Collins.</p>
        </>
      }
    >
      <WordOfTheYear />
    </GeneratorPageShell>
  );
}
