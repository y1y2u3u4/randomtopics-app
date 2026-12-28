import type { Metadata } from "next";
import Link from "next/link";
import GeneratorPageShell, { SectionTitle, linkClass } from "@/components/generators/GeneratorPageShell";
import EndOfYearQuestions from "@/components/generators/EndOfYearQuestions";
import FullListActions from "@/components/FullListActions";
import { AUDIENCES, END_OF_YEAR, END_OF_YEAR_PATH as PATH, QUESTION_COUNT, SET_SIZE, THEMES, questionsFor, type AudienceId } from "@/data/endOfYearQuestions";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";

const UPDATED = "2026-12-29";
const TITLE = `End of Year Questions ${END_OF_YEAR}: ${QUESTION_COUNT} Year-End Reflection Questions`;
const DESCRIPTION = `Free end of year questions for ${END_OF_YEAR}: ${QUESTION_COUNT} year end reflection questions for yourself, friends, couples, family, students and work. Answer 7 and get a recap card.`;

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "end of year questions", "year end reflection questions", "end of year reflection questions", "end of year questions for couples",
    "end of year questions for friends", "year end reflection questions for students", "end of year questions to ask yourself",
    "year end discussion questions", "end of year questions for employees",
  ],
  robots: { index: true, follow: true },
  alternates: { canonical: PATH, languages: hreflangAlternates(PATH) },
  openGraph: { title: TITLE, description: DESCRIPTION, url: `${SITE_URL}${PATH}`, siteName: "Random Topics", type: "website" },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION },
};

const SECTION_TITLES: Record<AudienceId, string> = {
  myself: "End of year questions to ask yourself",
  friends: "End of year questions for friends",
  couples: "End of year questions for couples",
  family: "Year end reflection questions for family and kids",
  students: "Year end reflection questions for students",
  work: "Year end reflection questions for work and teams",
};

const FAQ = [
  {
    question: "What are good end of year questions?",
    answer: "Good ones are specific and easy to answer in a sentence: \"What is one moment from this year you would live through again?\" beats \"How was your year?\". Cover the best moment, the hardest part, the people who mattered, a surprise, what you learned, what to let go of and what you want next year.",
  },
  {
    question: "How do I do a year end reflection in ten minutes?",
    answer: `Use the ${END_OF_YEAR} in ${SET_SIZE} questions mode above: you get one question per theme, write one sentence for each, and finish with a recap image. Skip any question you do not feel like answering.`,
  },
  {
    question: "Are my answers saved or shared?",
    answer: "No. Your answers stay in your browser on this device and are never uploaded. The link to send a friend contains only the numbers of the 7 questions, so your friend gets the same questions but never your answers.",
  },
  {
    question: "Can I use these questions with a team or a class?",
    answer: "Yes. The work and student lists are written to stay on projects, habits and school life, with no pay, grades or personal questions. Use the copy button to paste a whole list into a doc or slide, or print it.",
  },
  {
    question: "Can I print the questions?",
    answer: "Yes. Every list on this page has a Copy all button and a Print button, so you can put the questions on the table at a dinner, in a team retro or on a classroom wall.",
  },
];

export default function EndOfYearQuestionsPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name={`End of Year Questions ${END_OF_YEAR}`}
      heading={["End of Year Questions", String(END_OF_YEAR)]}
      intro={`Pick who is answering, tap Next question, or answer ${SET_SIZE} for a recap card of your ${END_OF_YEAR}. Answers stay on your device.`}
      description={DESCRIPTION}
      updated={UPDATED}
      faq={FAQ}
      compactHeroOnMobile
      related={[
        { href: "/new-years-resolution-generator", label: "New Year's resolution generator" },
        { href: "/word-of-the-year-generator", label: "Word of the year generator" },
        { href: "/2027-prediction-generator", label: "2027 prediction generator" },
        { href: "/2027-bingo-card", label: "2027 bingo card" },
        { href: "/friends-wrapped", label: "Friends Wrapped ideas" },
        { href: "/new-year-trivia-generator", label: "New Year trivia generator" },
        { href: "/question-of-the-day/new-year", label: "New Year question of the day" },
        { href: "/conversation-starters", label: "Conversation starters" },
        { href: "/icebreaker-questions", label: "Icebreaker questions" },
        { href: "/couples-daily-question", label: "Couples daily question" },
        { href: "/journal-prompts", label: "Journal prompts" },
      ]}
      inShort={
        <>
          End of year questions are short prompts for looking back on {END_OF_YEAR} before the new year starts: your best moment, the hardest
          part, who mattered, what surprised you, what you learned, what to let go of and what you want next. Below are {QUESTION_COUNT} original
          year end reflection questions, {QUESTION_COUNT / AUDIENCES.length} each for yourself, friends, couples, family and kids, students and
          work, plus a {SET_SIZE}-question mode that turns your answers into a picture you can save.
        </>
      }
      content={
        <>
          <SectionTitle>How to use these year end reflection questions</SectionTitle>
          <ul className="list-disc pl-5 space-y-1.5">
            <li><strong>Alone, ten minutes:</strong> answer the {SET_SIZE} questions in one sentence each, then save the card.</li>
            <li><strong>At the table:</strong> pass the Family &amp; kids or Friends set around and let everyone take one question per round.</li>
            <li><strong>With a partner:</strong> each of you answers the same {SET_SIZE}, then swap the cards. Send the link and you both get the same questions.</li>
            <li><strong>With a team or class:</strong> copy the Work or Students list into your retro or homeroom slide and pick 3 to discuss.</li>
          </ul>
          <p>
            Each list covers the same {THEMES.length} themes ({THEMES.map((t) => t.label.toLowerCase()).join(", ")}), so a short set always
            has a beginning, a middle and a look ahead.
          </p>

          {AUDIENCES.map((a) => {
            const items = questionsFor(a.id);
            let number = 1;
            return (
              <section key={a.id} id={a.id} className="scroll-mt-20 space-y-3">
                <SectionTitle>{SECTION_TITLES[a.id]} ({items.length})</SectionTitle>
                <p>{a.blurb}</p>
                <FullListActions items={items.map((q) => q.text)} label="questions" page={`${PATH}#${a.id}`} />
                {THEMES.map((t) => {
                  const list = items.filter((q) => q.theme === t.id);
                  const first = number;
                  number += list.length;
                  return (
                    <div key={t.id}>
                      <h3 className="text-base font-semibold text-[var(--text-primary)] pt-2">{t.label}</h3>
                      <ol start={first} className="list-decimal pl-6 space-y-1">
                        {list.map((q) => <li key={q.id}>{q.text}</li>)}
                      </ol>
                    </div>
                  );
                })}
              </section>
            );
          })}

          <p>
            Looking ahead too? Draw a <Link prefetch={false} href="/word-of-the-year-generator" className={linkClass}>word of the year</Link>, set{" "}
            <Link prefetch={false} href="/new-years-resolution-generator" className={linkClass}>realistic resolutions</Link>, fill a{" "}
            <Link prefetch={false} href="/2027-bingo-card" className={linkClass}>2027 bingo card</Link> or seal a{" "}
            <Link prefetch={false} href="/2027-prediction-generator" className={linkClass}>2027 prediction</Link>. Planning the night itself?
            Try <Link prefetch={false} href="/new-year-trivia-generator" className={linkClass}>New Year trivia</Link>, the{" "}
            <Link prefetch={false} href="/question-of-the-day/new-year" className={linkClass}>New Year question of the day</Link> or{" "}
            <Link prefetch={false} href="/friends-wrapped" className={linkClass}>Friends Wrapped ideas</Link>. More to ask in a group:{" "}
            <Link prefetch={false} href="/conversation-starters" className={linkClass}>conversation starters</Link> and{" "}
            <Link prefetch={false} href="/icebreaker-questions" className={linkClass}>icebreaker questions</Link>.
          </p>
        </>
      }
    >
      <EndOfYearQuestions />
    </GeneratorPageShell>
  );
}
