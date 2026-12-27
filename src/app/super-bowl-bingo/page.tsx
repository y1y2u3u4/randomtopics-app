import type { Metadata } from "next";
import GeneratorPageShell, { SectionTitle } from "@/components/generators/GeneratorPageShell";
import PartyBingo from "@/components/generators/PartyBingo";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/super-bowl-bingo";
const TITLE = "Super Bowl Bingo Cards — Free Printable & Playable on Phones";
const DESCRIPTION = "Super Bowl Bingo is a free watch-party game you can play on phones or print for the whole room.";
const SOCIAL = generatorSocial({ card: "bingo-card-generator", title: TITLE, description: DESCRIPTION, alt: "Bingo card and markers" });

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: PATH, languages: hreflangAlternates(PATH) },
  openGraph: { title: TITLE, description: DESCRIPTION, url: SITE_URL + PATH, siteName: "Random Topics", type: "website", images: SOCIAL.images },
  twitter: SOCIAL.twitter,
};

const FAQ = [
  { question: "How do you play Super Bowl Bingo?", answer: "Mark a square when its event happens. The center is FREE. Get five across, down or diagonally and call Bingo! On phones, the group sees your name on the roll call within about ten seconds." },
  { question: "How many cards can I make?", answer: "Up to 200 people can join a game. Each gets a distinct 5×5 card. Print batches come in sets of 10, 20 or 30 different cards." },
  { question: "Can I print cards without creating a game?", answer: "Yes. Pick a category and tap a batch size under Print. Print one card per page or choose Save as PDF." },
  { question: "Can we play just during commercials or halftime?", answer: "Yes. Choose Commercials for ad breaks or Halftime Show for the performance. Game covers the field, Party covers the room and Mixed draws from all four." },
  { question: "Is Super Bowl Bingo free?", answer: "Yes. Creating, joining and printing cards are all free." },
  { question: "Do players need to sign up?", answer: "No. Open the link, add an optional nickname and tap Get my card. Use the same browser to return to your saved card. Games expire after 30 days." },
];

export default function SuperBowlBingoPage() {
  return (
    <GeneratorPageShell locale="en" path={PATH} name="Super Bowl Bingo" heading={["Super Bowl", "Bingo"]}
      intro={DESCRIPTION} description={DESCRIPTION} updated="2026-12-26" faq={FAQ} compactHeroOnMobile
      related={[
        { href: "/super-bowl-prop-bets", label: "Super Bowl Prop Bets Sheet" },
        { href: "/super-bowl-squares", label: "Super Bowl Squares" },
        { href: "/bingo-card-generator", label: "Bingo card generator" },
      ]}
      content={<>
        <SectionTitle>How to host a watch-party round</SectionTitle>
        <p>Choose Mixed before kickoff so everyone can play, even the guests who came for the snacks. Share the game link in your group chat or hand out printed cards and pens.</p>
        <p>Agree on when the round starts. If someone spots a talking pet in an ad, everyone with that square can mark it. For a close call like a one-handed catch, wait for the replay. Five in a line wins, including the free center.</p>
        <p>This is an independent fan game with no official affiliation.</p>
      </>}
    >
      <div className="px-4"><PartyBingo /></div>
    </GeneratorPageShell>
  );
}
