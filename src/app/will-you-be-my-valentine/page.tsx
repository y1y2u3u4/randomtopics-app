import type { Metadata } from "next";
import GeneratorPageShell, {
  SectionTitle,
} from "@/components/generators/GeneratorPageShell";
import Maker from "@/components/valentine/Maker";
import { path } from "@/lib/valentine/model";
import { priceLabel } from "@/lib/valentine/server";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
const title = "Will You Be My Valentine? Website & Link Maker (Yes or No)";
const description =
  'Make a free "Will you be my Valentine?" link in 30 seconds: type two names, send it, and watch them pick yes or no. Playful No button, cute result card, friend and Galentine versions.';
const intro =
  'Type two names, get a "will you be my Valentine" link in 30 seconds, and send it — they open an envelope, answer yes or no, and you see their answer.';
export const metadata: Metadata = {
  title: { absolute: title },
  description,
  robots: { index: true, follow: true },
  alternates: { canonical: path, languages: hreflangAlternates(path) },
  openGraph: {
    title,
    description,
    url: SITE_URL + path,
    images: [SITE_URL + path + "/card"],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: [SITE_URL + path + "/card"],
  },
};
const faq = [
  {
    question: 'How do I make a "will you be my Valentine" website?',
    answer:
      "Type your name and theirs, pick a style, and tap Create my link. You get a shareable link in about 30 seconds — no sign-up.",
  },
  {
    question: "Does the No button really run away?",
    answer:
      'It dodges a few times for fun, then stays put so they can always say no. They can also pick "Let me think" or "Let\'s be friends".',
  },
  {
    question: "Will I see their answer?",
    answer:
      "Yes. Your private link shows when they opened it, what they chose and any reply. The page tells them you'll see this.",
  },
  {
    question: "Is it free?",
    answer:
      "Yes. Two themes and a custom message are free. A $2.99 one-time unlock adds all themes, a longer letter and extra questions for that one link.",
  },
  {
    question: "Can I send one to a friend?",
    answer: "Yes — choose Galentine or Just friends for a no-pressure version.",
  },
  {
    question: "How long does the link last?",
    answer: "60 days, then it's deleted.",
  },
];
const lines = {
  Funny: [
    "I saved you the last fry. Is this love?",
    "Will you be my Valentine and my emergency pizza contact?",
    "Can I put you down as my plus-one for couch karaoke?",
    "My cat approved your application. Are we on for Friday?",
    "Want to split a dessert and argue over the bigger half?",
  ],
  Cute: [
    "Can I hold your hand on the long way home?",
    "I pressed a flower for you. Can I give it to you on the 14th?",
    "Will you be the first person I call with good news?",
    "I made a playlist for two. Want to listen together?",
    "Can we turn our usual coffee into a Valentine’s date?",
  ],
  Subtle: [
    "There’s a new bakery on our street. Free on the 14th?",
    "I have two tickets to the matinee. Interested?",
    "Want to catch the sunset after class?",
    "Could we make time for a walk this week, just us?",
    "I’d love to see you again. How about Friday?",
  ],
  "For a friend": [
    "Galentine’s brunch at mine? Bring your loudest pajamas.",
    "Will you be my Valentine-buddy for board game night?",
    "Can we celebrate another year of terrible inside jokes?",
    "Friend date at the thrift store this weekend?",
    "Want to trade homemade cards over hot chocolate?",
  ],
};
export default function Page() {
  return (
    <GeneratorPageShell
      locale="en"
      path={path}
      name="Will You Be My Valentine?"
      compactHeroOnMobile
      heading={["Will You Be My Valentine?", "Make a Link"]}
      intro={intro}
      description={description}
      updated="2026-12-26"
      faq={faq}
      related={[
        { href: "/valentines-day-bingo", label: "Valentine's Day Bingo" },
        { href: "/date-ideas-generator", label: "Date ideas" },
        { href: "/date-night-generator", label: "Date night generator" },
        {
          href: "/topics/deep-questions-to-ask-your-partner",
          label: "Deep questions to ask your partner",
        },
        {
          href: "/word-of-the-year-generator",
          label: "Word of the year generator",
        },
      ]}
      content={
        <>
          <SectionTitle>How to ask</SectionTitle>
          {Object.entries(lines).map(([group, examples]) => (
            <section key={group}>
              <h3 className="font-bold">{group}</h3>
              <ul className="list-disc pl-5">
                {examples.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            </section>
          ))}
          <SectionTitle>How it works</SectionTitle>
          <ol className="list-decimal pl-5">
            <li>Pick a version, type both names and preview your question.</li>
            <li>
              Create your link. Save the private one and send the invitation to
              one person.
            </li>
            <li>Open your private link to check their answer and reply.</li>
          </ol>
        </>
      }
    >
      <Maker price={priceLabel} />
    </GeneratorPageShell>
  );
}
