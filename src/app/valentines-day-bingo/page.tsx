import { valentineThemes } from "@/data/valentineBingo";
import type { Metadata } from "next";
import GeneratorPageShell, { SectionTitle } from "@/components/generators/GeneratorPageShell";
import BingoCardGenerator from "@/components/generators/BingoCardGenerator";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/valentines-day-bingo";
const TITLE = "Valentine's Day Bingo — Free Printable Cards Generator";
const DESCRIPTION = "Make free printable Valentine's Day bingo cards for a classroom or an adults’ party. Shuffle a different board for each player and print a caller’s checklist.";
const SOCIAL = generatorSocial({ card: "bingo-card-generator", title: TITLE, description: DESCRIPTION, alt: "Bingo card and markers" });

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: PATH, languages: hreflangAlternates(PATH) },
  openGraph: { title: TITLE, description: DESCRIPTION, url: SITE_URL + PATH, siteName: "Random Topics", type: "website", images: SOCIAL.images },
  twitter: SOCIAL.twitter,
};

const FAQ = [
  { question: "How do you play Valentine’s Day bingo?", answer: "Give each player a card. Call one word at a time and cover matching squares. The center is free. The first player to cover five across, down or diagonally calls Bingo!" },
  { question: "Which words work for school?", answer: "Choose Classroom for words like Friend, Sticker and Heart. Adults / party includes first dates, karaoke and cocktails." },
  { question: "Can I print different cards for a group?", answer: "Yes. Set the card count, shuffle once and print the batch. Choose one, two or four cards per page and include the caller’s checklist." },
  { question: "How do I save a card?", answer: "Use Download PNG under the preview for a single card. To save the entire set, choose Print / save PDF and select Save as PDF in the print dialog." },
];

export default function ValentineBingoPage() {
  return (
    <GeneratorPageShell locale="en" path={PATH} name="Valentine's Day Bingo"
      heading={["Valentine's Day Bingo", "Card Generator"]}
      intro={DESCRIPTION} description={DESCRIPTION} updated="2026-12-27" faq={FAQ} compactHeroOnMobile
      related={[
        { href: "/leprechaun-trap-ideas", label: "Leprechaun Trap Ideas" },
        { href: "/all-about-my-mom-printable", label: "All About My Mom Printable" },
        { href: "/will-you-be-my-valentine", label: "Will you be my Valentine?" },
        { href: "/bingo-card-generator", label: "Bingo card generator" },
        { href: "/bingo-caller", label: "Online Bingo Caller (75 & 90 Ball)" },
      ]}
      content={<>
        <SectionTitle>Run a round with paper hearts</SectionTitle>
        <p>Cut out paper hearts to use as markers so everyone can reuse their card. Read words from the checklist in random order, crossing them off as you go. When someone calls Bingo, ask them to read back their line.</p>
        <p>For a second round, clear the markers and play for all four corners. At a party, let the winner choose a song for the next round.</p>
      </>}
    >
      <BingoCardGenerator themes={valentineThemes} path={PATH} />
    </GeneratorPageShell>
  );
}
