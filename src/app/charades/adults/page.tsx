import type { Metadata } from "next";
import GeneratorPageShell, { SectionTitle } from "@/components/generators/GeneratorPageShell";
import CharadesScenes from "@/components/generators/CharadesScenes";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";

const PATH = "/charades/adults";
const TITLE = "Funny Charades Generator for Adults – Awkward Scenes";
const DESCRIPTION = "Get 100 funny charades scenes for adults. Mime a familiar task and a ridiculous complication at the same time, with a hide button for passing the phone.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: PATH, languages: hreflangAlternates(PATH) },
  openGraph: { title: TITLE, description: DESCRIPTION, url: SITE_URL + PATH, siteName: "Random Topics", type: "website", locale: "en_US" },
  twitter: { card: "summary", title: TITLE, description: DESCRIPTION },
};

const FAQ = [
  { question: "Are the prompts explicit?", answer: "No. The comedy comes from adult routines like job interviews and dinner dates going wrong." },
  { question: "What if nobody spots the mishap?", answer: "Let a second actor mime just the problem. Give half a point for a solve with help." },
];

export default function Page() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="Funny Charades for Adults"
      heading={["Funny Charades", "for Adults"]}
      intro="Act out the task and the mishap at the same time."
      description={DESCRIPTION}
      updated="2026-12-27"
      compactHeroOnMobile
      faq={FAQ}
      related={[{ href: "/charades", label: "Charades generator" }]}
      content={
        <>
          <SectionTitle>Play the straight face round</SectionTitle>
          <p>Give the actor 45 seconds to keep a normal routine going through a disaster. Start with the task. Once the team guesses it, exaggerate the mishap without dropping the original motion.</p>
          <p>For example, keep one hand moving a pretend slide deck while the other hand fights a collapsing chair. The team needs both the presentation and the chair for a point.</p>
        </>
      }
    >
      <CharadesScenes
        starts={["Give a sales pitch", "Interview for a job", "Pose for a passport photo", "Order a fancy dinner", "Film a cooking tutorial", "Lead a video meeting", "Make a wedding toast", "Negotiate a raise", "Record a dating profile", "Teach a yoga class"]}
        connector="while"
        twists={["your chair slowly sinks", "a bee circles your head", "your glasses keep slipping", "you fight a sneeze", "your sleeve catches on a hook", "your shoe fills with water", "your phone vibrates nonstop", "a dog pulls your trouser leg", "your eyelids keep closing", "your wig slides sideways"]}
      />
    </GeneratorPageShell>
  );
}
