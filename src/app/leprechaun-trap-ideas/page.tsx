import type { Metadata } from "next";
import GeneratorPageShell, { SectionTitle } from "@/components/generators/GeneratorPageShell";
import LeprechaunTraps from "@/components/generators/LeprechaunTraps";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";

const PATH = "/leprechaun-trap-ideas";
const TITLE = "Leprechaun Trap Ideas + Printable Leprechaun Letter (Free)";
const DESCRIPTION = "Pick a leprechaun trap using supplies you have at home, then make and print a free leprechaun letter with your child’s name.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: PATH, languages: hreflangAlternates(PATH) },
  openGraph: { title: TITLE, description: DESCRIPTION, url: SITE_URL + PATH, siteName: "Random Topics", type: "website" },
  twitter: { card: "summary", title: TITLE, description: DESCRIPTION },
};

const FAQ = [
  { question: "What is a leprechaun trap?", answer: "A leprechaun trap is a pretend St. Patrick’s Day craft that kids build to catch a visiting leprechaun." },
  { question: "How do you make an easy leprechaun trap?", answer: "Turn a shoebox on its side and put loops of tape across the entrance. Slide the lid inside as a bed for a sleepy visitor." },
  { question: "What do leprechauns like as bait?", answer: "Shiny pretend gold makes good bait. Fold a yellow paper coin or make a tiny rainbow to lead the way." },
  { question: "What should the leprechaun leave behind?", answer: "Leave a small clue and a note. Try paper footprints that start inside the trap and stop at the letter." },
  { question: "Is the printable letter free?", answer: "Yes. Print personalized or blank letters without signing in." },
];

export default function LeprechaunTrapsPage() {
  return (
    <GeneratorPageShell locale="en" path={PATH} name="Leprechaun Trap Ideas"
      heading={["Leprechaun Trap", "Ideas"]}
      intro={DESCRIPTION} description={DESCRIPTION} updated="2026-12-27" faq={FAQ} compactHeroOnMobile
      related={[
        { href: "/all-about-my-mom-printable", label: "All About My Mom Printable" },
        { href: "/valentines-day-bingo", label: "Valentine’s Day Bingo" },
      ]}
      content={<>
        <SectionTitle>Set up a morning mystery</SectionTitle>
        <p>Before bedtime, ask your child to predict how the visitor might escape. In the morning, move one piece of the trap and leave the clue from the letter nearby. See if your child can tell the story from the evidence.</p>
      </>}
    >
      <LeprechaunTraps />
    </GeneratorPageShell>
  );
}
