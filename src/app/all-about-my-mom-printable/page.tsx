import type { Metadata } from "next";
import GeneratorPageShell, { SectionTitle } from "@/components/generators/GeneratorPageShell";
import ParentQuestionnaire from "@/components/generators/ParentQuestionnaire";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";

const PATH = "/all-about-my-mom-printable";
const TITLE = "All About My Mom Printable — Free Fill-In Questionnaire (Dad Version Too)";
const DESCRIPTION = "Print a free one-page questionnaire for Mom or Dad. Type answers together or leave room for handwriting and a portrait, from Pre-K through Grade 5.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: PATH, languages: hreflangAlternates(PATH) },
  openGraph: { title: TITLE, description: DESCRIPTION, url: SITE_URL + PATH, siteName: "Random Topics", type: "website" },
  twitter: { card: "summary", title: TITLE, description: DESCRIPTION },
};

const FAQ = [
  { question: "What is an All About My Mom printable?", answer: "It’s a fill-in keepsake where children describe their mom in their own words and draw her portrait." },
  { question: "What age is it for?", answer: "It’s designed for Pre-K through Grade 5. Choose the shorter, large-print sheet for early learners or all 12 questions for older children." },
  { question: "Is there a dad version?", answer: "Yes. Choose Dad above to change the title, questions and drawing prompt for Father’s Day." },
  { question: "Is it free?", answer: "Yes. Print a blank or completed copy for each child without an account." },
];

export default function ParentQuestionnairePage() {
  return (
    <GeneratorPageShell locale="en" path={PATH} name="All About My Mom Printable"
      heading={["All About My Mom", "Printable"]}
      intro={DESCRIPTION} description={DESCRIPTION} updated="2026-12-27" faq={FAQ} compactHeroOnMobile
      related={[
        { href: "/leprechaun-trap-ideas", label: "Leprechaun Trap Ideas" },
        { href: "/valentines-day-bingo", label: "Valentine’s Day Bingo" },
      ]}
      content={<>
        <SectionTitle>Keep the surprising answers</SectionTitle>
        <p>For Mother’s Day or Father’s Day, read the prompts aloud and write down the exact words your child uses. Let them draw the portrait after printing. Date the back so you can compare answers next year.</p>
      </>}
    >
      <ParentQuestionnaire />
    </GeneratorPageShell>
  );
}
