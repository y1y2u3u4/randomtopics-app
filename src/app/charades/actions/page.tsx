import type { Metadata } from "next";
import GeneratorPageShell, { SectionTitle } from "@/components/generators/GeneratorPageShell";
import CharadesScenes from "@/components/generators/CharadesScenes";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";

const PATH = "/charades/actions";
const TITLE = "Charades Actions Generator for Two-Step Challenges";
const DESCRIPTION = "Act out two actions in order with 100 silent charades challenges. Hide the card between turns and score each movement separately, with no props needed.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: PATH, languages: hreflangAlternates(PATH) },
  openGraph: { title: TITLE, description: DESCRIPTION, url: SITE_URL + PATH, siteName: "Random Topics", type: "website", locale: "en_US" },
  twitter: { card: "summary", title: TITLE, description: DESCRIPTION },
};

const FAQ = [
  { question: "What counts as a correct action?", answer: "Accept the movement in plain words. Pulling on imaginary oars counts as rowing even if nobody says boat." },
  { question: "Can we play sitting down?", answer: "Yes. Use your hands to set the size of each object and change your posture at the freeze. Every pair works from a chair." },
];

export default function Page() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="Charades Actions Generator"
      heading={["Charades Actions", "Generator"]}
      intro="Mime the first action, freeze, then switch."
      description={DESCRIPTION}
      updated="2026-12-27"
      compactHeroOnMobile
      faq={FAQ}
      related={[{ href: "/charades", label: "Charades generator" }]}
      content={
        <>
          <SectionTitle>The freeze rule</SectionTitle>
          <p>Give the actor 30 seconds. For “Row a boat” start with both hands on the oars. Freeze for a beat, let go, then pinch an imaginary needle to start the second action.</p>
          <p>Award one point for each verb and a bonus point for naming both in order. If a team gets stuck, let them request a replay of just the transition.</p>
        </>
      }
    >
      <CharadesScenes
        starts={["Row a boat", "Peel a banana", "Play the drums", "Cast a fishing line", "Brush your teeth", "Knead dough", "Take a photo", "Wrap a present", "Milk a cow", "Open an umbrella"]}
        connector="then"
        twists={["Thread a needle", "Blow up a balloon", "Type a message", "Twist off a lid", "Fly a kite", "Shuffle cards", "Conduct an orchestra", "Tie a knot", "Paint a portrait", "Wind a watch"]}
      />
    </GeneratorPageShell>
  );
}
