/* eslint-disable @next/next/no-html-link-for-pages -- Mediavine requires full-document loads for cross-tool links */
import type { Metadata } from "next";
import GeneratorPageShell, { SectionTitle, linkClass } from "@/components/generators/GeneratorPageShell";
import BookBracketTool from "@/components/generators/BookBracketTool";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/book-bracket";
const TITLE = "Book Bracket 2026 & 2027: Free, No Sign-Up, No Watermark";
const DESCRIPTION =
  "Pick your favorite book of every month, then let them fight until one is your book of the year. Free reading bracket with covers. Send it to a friend.";
const SOCIAL = generatorSocial({ card: "book-bracket", title: TITLE, description: DESCRIPTION, alt: "A book bracket: twelve covers at the bottom, one winner at the top" });

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: ["book bracket", "reading bracket", "book bracket 2026", "2027 reading bracket", "book of the year bracket", "book bracket template"],
  alternates: { canonical: PATH, languages: hreflangAlternates(PATH) },
  openGraph: { title: TITLE, description: DESCRIPTION, url: `${SITE_URL}${PATH}`, siteName: "Random Topics", type: "website", images: SOCIAL.images },
  twitter: SOCIAL.twitter,
};

const FAQ = [
  { question: "What is a book bracket?", answer: "A knockout for your reading year. You choose one favorite book per month. January meets February, March meets April and so on, which leaves six. Six become three, and the final picks your book of the year." },
  { question: "How do I make one for 2026?", answer: "Choose 2026, search the best book you read in each month and tap its cover. Then tap the winner of each pair. The image on the page fills in as you go, and you can save it at any point." },
  { question: "What if I didn't finish a book that month?", answer: "Leave it empty. The other month in that pair can go straight through, so a bracket with eight books still ends with a winner." },
  { question: "Can I fill in 2027 as the year goes?", answer: "Yes. Your picks stay in this browser, so come back at the end of each month and add one. Use the same phone or computer, because there's no account to sync them." },
  { question: "What if my book has no cover?", answer: "Type the title and choose “Use as typed”. It gets a plain colored cover. Covers come from Wikipedia, so very new or self-published books are often missing there." },
  { question: "What does my friend see?", answer: "Your picks, and one question: what was your best book that same month? Their answer starts their own bracket, and then the two of you are listed side by side." },
  { question: "Is it free, and is there a watermark?", answer: "It's free, there's no sign-up, and the 1080×1920 image has no watermark." },
  { question: "Where are my picks stored?", answer: "In your browser. A share link holds the picks itself, after the # sign, which browsers don't send to our server. Anyone who has the link can see them." },
];

export default function BookBracketPage() {
  return (
    <GeneratorPageShell
      locale="en"
      compactHeroOnMobile
      path={PATH}
      name="Book Bracket"
      heading={["Book Bracket:", "one winner a year"]}
      intro="Your best read of every month goes in. One comes out as your book of the year."
      description={DESCRIPTION}
      updated="2026-12-30"
      faq={FAQ}
      related={[
        { href: "/my-9-books", label: "My 9 books grid" },
        { href: "/bracket-maker", label: "Bracket maker for anything else" },
        { href: "/tier-list-maker", label: "Tier list maker" },
        { href: "/2027-bingo-card", label: "2027 bingo card" },
        { href: "/book-idea-generator", label: "Book idea generator" },
      ]}
      inShort="Pick your favorite book of each month in 2026 or 2027, then choose a winner in every pair until one is left. It's free with no sign-up, covers fill in from a search, and the finished bracket saves as a 1080×1920 image without a watermark. Send the link and a friend answers with their own book for the same month."
      content={
        <>
          <SectionTitle>How the rounds work</SectionTitle>
          <ol className="list-decimal space-y-2 pl-5">
            <li><strong>Twelve months.</strong> One favorite per month, by the month you finished it.</li>
            <li><strong>Six pairs.</strong> January against February, March against April, and so on to December.</li>
            <li><strong>Three semifinals.</strong> The six winners meet in order, so spring and autumn don&apos;t mix until late.</li>
            <li><strong>One final.</strong> Three books, one tap. Change your mind on an early pair and the later rounds that depended on it reset.</li>
          </ol>
          <SectionTitle>When two books are too close</SectionTitle>
          <p>Ratings don&apos;t help much, because everything that got this far was a five. Try these instead:</p>
          <ul className="list-disc space-y-2 pl-5">
            <li>Which one did you talk about at dinner without being asked?</li>
            <li>Which one could you start again tonight?</li>
            <li>Which one do you remember a whole scene from, not just the plot?</li>
          </ul>
          <SectionTitle>Do it with your book club</SectionTitle>
          <p>Send your link to the group and compare month by month. The same book usually shows up in different months, and that&apos;s where the arguments start. If you&apos;d rather rank books by hand, use the <a className={linkClass} href="/tier-list-maker">tier list maker</a>. For all-time favorites, make a <a className={linkClass} href="/my-9-books">my 9 books grid</a>.</p>
        </>
      }
    >
      <BookBracketTool />
    </GeneratorPageShell>
  );
}
