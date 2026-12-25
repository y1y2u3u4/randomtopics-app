import type { Metadata } from "next";
import GeneratorPageShell, { SectionTitle } from "@/components/generators/GeneratorPageShell";
import GoalBingo from "@/components/generators/GoalBingo";
import { goals } from "@/data/goals2027";
import { SITE_URL } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const path = "/2027-bingo-card";
const title = "2027 Bingo Card Maker – Free New Year Goals Bingo Template & Ideas";
const description =
  "Make a free 2027 bingo card of your New Year goals in one minute. Write your own or pick from 150+ ideas, then print it or share it with a friend.";
const social = generatorSocial({
  card: "bingo-card-generator",
  title,
  description,
  alt: "Printable bingo cards",
});
export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: path },
  openGraph: { title, description, url: SITE_URL + path, images: social.images },
  twitter: social.twitter,
};
const faq = [
  {
    question: "What is a 2027 bingo card?",
    answer:
      "It’s a grid of things you’d like to do in 2027. Mark a square each time you finish a goal. A full row, column or diagonal wins bingo.",
  },
  {
    question: "What should I put on my 2027 bingo card?",
    answer:
      "Mix quick wins like mailing a postcard with longer projects like reading 12 books. Give each goal a finish line you can recognize.",
  },
  {
    question: "How do I make a bingo card for New Year goals?",
    answer:
      "Choose a 3×3, 4×4 or 5×5 grid. Tap squares to add goals, or choose a category and press Fill card. Edit any square to swap in another idea.",
  },
  {
    question: "Is there a free printable 2027 bingo card template?",
    answer:
      "Yes. Choose Blank template and Print / PDF for a sheet you can fill by hand. You can also save it as a PNG.",
  },
  {
    question: "Can I share my bingo card with friends?",
    answer:
      "Yes. Create a share link and send the public link. Your friend can start a separate card and compare progress. Keep the private edit link to yourself and save changes to update the shared copy.",
  },
];
export default function Page() {
  return (
    <GeneratorPageShell
      locale="en"
      path={path}
      name="2027 Bingo Card"
      heading={["2027", "Bingo Card"]}
      compactHeroOnMobile
      intro={description}
      description={description}
      updated="2026-12-26"
      faq={faq}
      related={[
        { href: "/bingo-card-generator", label: "Bingo card generator" },
        { href: "/new-years-resolution-generator", label: "New Year’s resolution generator" },
        { href: "/question-of-the-day/new-year", label: "New Year question of the day" },
      ]}
      content={
        <>
          <SectionTitle>How to play New Year goals bingo</SectionTitle>
          <ol className="list-decimal pl-5 space-y-2">
            <li>
              Fill the grid with goals. On odd grids the middle FREE square starts marked. Replace it with a
              personal challenge if you like.
            </li>
            <li>
              Choose Check off and tap a finished goal. Tap again to undo. Return in the same browser to keep
              playing.
            </li>
            <li>
              Finish a row, column or diagonal for bingo. Try for a second line or fill the entire card by
              December 31.
            </li>
          </ol>
          <SectionTitle>Download a blank 2027 bingo card template</SectionTitle>
          <p>
            Choose your grid size and theme. Under Blank template, select PNG or use Print / PDF and choose
            Save as PDF. Your filled card stays intact. Print one sheet per friend and trade ideas before
            writing your goals.
          </p>
          <SectionTitle>2027 bingo card ideas by category</SectionTitle>
          {Object.entries(goals).map(([category, items]) => (
            <details key={category} className="border-b border-white/15 py-3">
              <summary className="cursor-pointer font-bold">
                {category} · {items.length} ideas
              </summary>
              <ul className="list-disc pl-6 py-3">
                {items.map((text) => (
                  <li key={text}>{text}</li>
                ))}
              </ul>
            </details>
          ))}
        </>
      }
    >
      <GoalBingo />
    </GeneratorPageShell>
  );
}
