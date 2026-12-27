import type { Metadata } from "next";
import GeneratorPageShell, { SectionTitle } from "@/components/generators/GeneratorPageShell";
import McuTeam from "@/components/generators/McuTeam";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";

const PATH = "/mcu-team-generator";
const TITLE = "Random MCU Team Generator with Three Roles & Locks";
const DESCRIPTION = "Draft three random MCU characters by role. Keep your favorite leader, tech expert or field agent and redraw the rest from 18 handpicked names.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: PATH, languages: hreflangAlternates(PATH) },
  openGraph: { title: TITLE, description: DESCRIPTION, url: SITE_URL + PATH, siteName: "Random Topics", type: "website", locale: "en_US" },
  twitter: { card: "summary", title: TITLE, description: DESCRIPTION },
};

const FAQ = [
  { question: "Can I draw the same character twice in one team?", answer: "No. The three lists have six different names each. Each unlocked slot changes on every draw." },
  { question: "Are these official MCU teams?", answer: "No. The roles are suggestions for mixing characters across stories. For instance, Shuri can handle tech while Black Panther leads." },
  { question: "How do I replace just the leader?", answer: "Select Keep beside Tech and Field, then draw again. Clear either box to put that role back in the draw." },
];

export default function Page() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="MCU Team Generator"
      heading={["MCU Team", "Generator"]}
      intro="Keep your favorites. Redraw the other roles."
      description={DESCRIPTION}
      updated="2026-12-27"
      compactHeroOnMobile
      faq={FAQ}
      related={[{ href: "/random-marvel-character-generator", label: "Random Marvel character generator" }]}
      content={
        <>
          <SectionTitle>Build a rescue squad</SectionTitle>
          <p>Start with a mission. A train is stuck above a flooded street and the power is out. Who coordinates the evacuation, who gets the doors open and who reaches the last carriage?</p>
          <p>For a second draft, keep the one specialist you cannot replace. Change the mission to a missing satellite and see which two teammates you would swap. This unofficial fan tool has no connection to Marvel.</p>
        </>
      }
    >
      <McuTeam />
    </GeneratorPageShell>
  );
}
