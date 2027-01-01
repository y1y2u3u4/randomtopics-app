import type { Metadata } from "next";
import GeneratorPageShell, { SectionTitle } from "@/components/generators/GeneratorPageShell";
import ShipNames from "@/components/generators/ShipNames";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";

const PATH = "/ship-name-generator";
const TITLE = "Ship Name Generator: Free, No Sign-Up";
const DESCRIPTION = "Combine two to four names into ship names for couples, OTPs and OT3s. Ranked by how well they read. Copy or save a card. Free, no sign-up, no watermark.";

const image = { url: `/images${PATH}/og.webp`, width: 1200, height: 630, alt: "Maron, a ship name blended from Mara and Aron", type: "image/webp" };

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: PATH, languages: hreflangAlternates(PATH) },
  openGraph: { title: TITLE, description: DESCRIPTION, url: SITE_URL + PATH, siteName: "Random Topics", type: "website", images: [image] },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION, images: [image] },
};

const FAQ = [
  { question: "What is a ship name?", answer: "It’s a nickname made by combining the names of a couple or a pairing of characters." },
  { question: "Is it free?", answer: "Free, no sign-up, no watermark on the card." },
  { question: "Are my names sent anywhere?", answer: "Your browser makes the names locally. We don’t send them to a server. A copied link keeps the names after the #, so anyone with the link can read them. Share it only with people you trust." },
  { question: "Can I combine three or four names?", answer: "Yes. Choose Add a name once for three people or twice for four." },
  { question: "Why are some combinations missing?", answer: "We skip offensive words on our filter list and results that match an original name, even with different accents or capitalization." },
  { question: "Does it work with accents or non-Latin names?", answer: "Blend keeps accents and uses the first word of each name. For names in other scripts, use Tags to keep the original spelling." },
  { question: "I need a name for a boat", answer: "Here, ship means a pairing. For a vessel, try our pirate naming tool.", link: { href: "/pirate-name-generator", label: "Pirate Name Generator" } },
];

export default function ShipNamePage() {
  return (
    <GeneratorPageShell locale="en" path={PATH} name="Ship Name Generator"
      heading={["Ship Name", "Generator"]} compactHeroOnMobile
      intro="Type two to four names to see the best blends first."
      description={DESCRIPTION} updated="2027-01-02" faq={FAQ}
      content={<>
        <SectionTitle>How the names are ranked</SectionTitle>
        <p>We split names around syllables, try both directions and merge shared letters. In Mara + Aron → Maron, Mar and Aron share the “ar”. Blends rank higher when they’re easy to say, keep both names recognizable and stay close to the average name length.</p>
        <SectionTitle>Which style to use</SectionTitle>
        <p><strong>Blend</strong> makes one nickname. Lock a piece you like to keep it in the next set.</p>
        <p><strong>Imagery</strong> pairs a word you choose for each person. Moon and fox can become Moonfox.</p>
        <p><strong>Tags</strong> keeps names or initials together for a post, a fanfic tag or a group chat.</p>
        <SectionTitle>Three or four names</SectionTitle>
        <p>For an OT3 or OT4, add a field for each person. Try short names first. We rearrange the pieces so everyone has a part, even when the order changes.</p>
      </>}>
      <ShipNames />
    </GeneratorPageShell>
  );
}
