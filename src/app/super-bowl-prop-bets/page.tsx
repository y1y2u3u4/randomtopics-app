import type { Metadata } from "next";
import GeneratorPageShell, { SectionTitle } from "@/components/generators/GeneratorPageShell";
import SuperBowlProps from "@/components/generators/SuperBowlProps";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/super-bowl-prop-bets";
const TITLE = "Super Bowl Prop Bets Sheet 2027 — Free Printable Party Prediction Game";
const DESCRIPTION = "This free printable party prediction card lets each guest pick answers and score them during the game, with the highest score winning and no betting involved.";
const SOCIAL = generatorSocial({ card: "random-team-generator", title: TITLE, description: DESCRIPTION, alt: "Random team generator" });

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: PATH, languages: hreflangAlternates(PATH) },
  openGraph: { title: TITLE, description: DESCRIPTION, url: SITE_URL + PATH, siteName: "Random Topics", type: "website", images: SOCIAL.images },
  twitter: SOCIAL.twitter,
};

const FAQ = [
  { question: "What is a Super Bowl prop bets sheet?", answer: "It’s a list of predictions about individual moments, from the coin toss to the halftime show. You can play even if you don’t follow football." },
  { question: "How do we play?", answer: "Set the team names and anthem line, choose questions and print identical copies. Have everyone circle one answer per row before the anthem. Keep a spare copy for the host." },
  { question: "How do we score the predictions?", answer: "The host writes the result beside each question. Give one point per correct pick and zero for a miss. Drop any question nobody can verify. Highest total wins, and tied players share the win." },
  { question: "Does this involve gambling?", answer: "No. There are no stakes, odds, entry fees or payouts. Play for bragging rights." },
  { question: "Can we print and play offline?", answer: "Yes. Choose Print sheet and save a PDF, or download the PNG before going offline. Print a copy per guest plus one for the host. All scoring is by hand." },
];

export default function SuperBowlPropsPage() {
  return (
    <GeneratorPageShell locale="en" path={PATH} name="Super Bowl Prop Bets Sheet"
      heading={["Super Bowl Prop Bets Sheet", "(Printable, No Money)"]}
      intro={DESCRIPTION} description={DESCRIPTION} updated="2026-12-27" faq={FAQ} compactHeroOnMobile
      related={[
        { href: "/super-bowl-bingo", label: "Super Bowl Bingo" },
        { href: "/super-bowl-squares", label: "Super Bowl Squares" },
      ]}
      content={<>
        <SectionTitle>Before the anthem</SectionTitle>
        <p>Super Bowl LXI takes place on February 14, 2027 at SoFi Stadium in Inglewood, California. Get your sheets out early so guests can make their picks before the first note.</p>
        <p>Pick one timekeeper. Start at the first sung note, stop at the end of the last note and round to the nearest second. If the time matches the host’s line, only “Exact” scores.</p>
        <p>Use the same screen for ad calls. If the first ad features both a car and a snack, count the product being sold. For the splash, count the first color you see on screen.</p>
      </>}
    >
      <SuperBowlProps />
    </GeneratorPageShell>
  );
}
