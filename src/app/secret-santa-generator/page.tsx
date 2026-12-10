import type { Metadata } from "next";
import Link from "next/link";
import GeneratorPageShell, { SectionTitle, linkClass } from "@/components/generators/GeneratorPageShell";
import SecretSantaGenerator from "@/components/generators/SecretSantaGenerator";
import CompareTable, { no, yes } from "@/components/generators/CompareTable";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/secret-santa-generator";
const TITLE = "Secret Santa Generator: Free Draw, Exclusions & No Email";
const DESCRIPTION = "Free Secret Santa generator with couple exclusions: add names, set budget & date, and share private reveal links in your browser. No email, no sign-up.";

const SOCIAL = generatorSocial({ card: "random-name-picker", title: TITLE, description: DESCRIPTION, alt: "Secret Santa Generator — private name draw" });

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: ["secret santa generator", "secret santa name generator", "secret santa picker", "secret santa draw", "secret santa generator with exclusions", "secret santa generator no email", "online secret santa", "gift exchange generator", "white elephant"],
  alternates: { canonical: PATH, languages: hreflangAlternates(PATH) },
  robots: { index: true, follow: true },
  openGraph: { title: TITLE, description: DESCRIPTION, url: `${SITE_URL}${PATH}`, siteName: "Random Topics", type: "website", images: SOCIAL.images },
  twitter: SOCIAL.twitter,
};

const COMPARE: [string, React.ReactNode, React.ReactNode][] = [
  ["No email addresses or accounts required", yes, "Most require everyone's email"],
  ["Couple & household exclusions (both directions)", yes, "Often behind a login"],
  ["Private reveal links for WhatsApp, Slack & text", yes, "Email-only invites"],
  ["Pass-the-phone reveal mode for live parties", yes, no],
  ["Event name, budget & exchange date on reveal card", yes, "Some"],
  ["Runs privately in your browser (nothing uploaded)", yes, no],
];

const FAQ = [
  {
    question: "How does the Secret Santa generator work?",
    answer: "Type everyone's name, add any pairs who shouldn't draw each other, and press Draw names. Everyone gets exactly one person, nobody draws themselves, and blocked pairs never match. Then send each person their own link, or pass one phone around and let everyone tap Reveal next to their name.",
  },
  {
    question: "Can I stop couples from drawing each other?",
    answer: "Yes. In the exclusions box, write each couple or household on one line, like \"Ava, Ben\" or \"Chloe & Diego\". You can put three or more names on a line for a family. If the rules make a draw impossible, the tool tells you instead of breaking a rule.",
  },
  {
    question: "Do I need everyone's email address?",
    answer: "No. Nothing is emailed or uploaded. Each private link carries only that person's match, so you can send it by text, WhatsApp, Slack or any chat. The organiser can still copy the full list in case someone loses their link.",
  },
  {
    question: "Can the organiser take part too?",
    answer: "Yes. Send everyone their links and don't open the others. The links are not encrypted, so a curious person could decode one — for a strictly secret draw, use the pass-the-phone method and let each person reveal only their own name.",
  },
  {
    question: "How much should a Secret Santa gift cost?",
    answer: "Common budgets are $10–$25 for offices and classrooms and $25–$50 for friends and family. Add the budget and exchange date before you draw and they appear on everyone's reveal page.",
  },
  {
    question: "What if someone drops out?",
    answer: "Remove their name and draw again, then send the new links. Old links show the old match, so tell everyone to use only the newest link.",
  },
  {
    question: "Can I use this Secret Santa name generator for an office or remote team?",
    answer: "Yes. Paste up to 200 names, block pairs on the same household or reporting line if needed, add your office party date and gift budget, then drop each person's private reveal link into Slack, Microsoft Teams or WhatsApp without collecting anyone's email.",
  },
];

export default function SecretSantaGeneratorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="Secret Santa Generator"
      heading={["Secret Santa", "Generator"]}
      intro="Draw Secret Santa names in seconds: block couples, set a budget and date, then send each person a private reveal link. Free, no sign-up, no email addresses."
      description={DESCRIPTION}
      updated="2026-12-02"
      faq={FAQ}
      inShort={
        <>
          A Secret Santa generator randomly assigns each person someone to buy a gift for. This free online Secret Santa picker makes sure nobody draws themselves,
          supports exclusions (couples, households), adds your budget and date, and gives every person a private link to reveal their match.
          The draw runs in your browser; no emails are collected.
        </>
      }
      related={[
        { href: "/charades/christmas", label: "Christmas charades" },
        { href: "/question-of-the-day/christmas", label: "Christmas question of the day" },
        { href: "/question-of-the-day/december", label: "December question of the day" },
        { href: "/trivia-questions/christmas", label: "Christmas trivia" },
        { href: "/this-or-that/christmas", label: "Christmas this or that" },
        { href: "/would-you-rather/christmas", label: "Christmas would you rather" },
        { href: "/random-name-picker", label: "Random name picker" },
        { href: "/wheel-of-names", label: "Wheel of names" },
        { href: "/random-team-generator", label: "Random team generator" },
        { href: "/friends-wrapped", label: "Friends Wrapped ideas" },
      ]}
      content={
        <>
          <SectionTitle>Run a Secret Santa in 4 steps</SectionTitle>
          <ol className="list-decimal pl-5 space-y-1">
            <li><strong>Add names</strong> — one per line; duplicates are removed.</li>
            <li><strong>Add exclusions</strong> — couples or housemates who shouldn&apos;t draw each other.</li>
            <li><strong>Set the details</strong> — event name, budget and exchange date (optional).</li>
            <li><strong>Draw and share</strong> — copy each person&apos;s private link, or reveal one by one on a single phone.</li>
          </ol>
          <SectionTitle>Two ways to reveal</SectionTitle>
          <ul className="list-disc pl-5 space-y-1">
            <li><strong>Private links:</strong> best for remote teams and family chats. Each link opens a reveal page for one person only.</li>
            <li><strong>Pass the phone:</strong> best at a party. Each person taps Reveal next to their own name, reads it, and taps Hide.</li>
          </ul>
          <SectionTitle>Example Secret Santa draw with exclusions</SectionTitle>
          <p>
            For a six-person family or office group (Ava, Ben, Chloe, Diego, Emma, Finn) where two couples should not draw each other, enter{" "}
            <code>Ava, Ben</code> and <code>Chloe &amp; Diego</code> in the exclusions box. The Secret Santa name generator checks every pairing so
            nobody draws themselves or their partner, and puts the gift budget (for example, $25) and exchange date on every reveal link.
          </p>
          <SectionTitle>How this Secret Santa generator compares</SectionTitle>
          <CompareTable rows={COMPARE} them="Typical Secret Santa sites" note="Compared with common email-based gift exchange generators in December 2026." />
          <SectionTitle>Gift exchange ideas &amp; Christmas party games</SectionTitle>
          <ul className="list-disc pl-5 space-y-1">
            <li><strong>Theme it:</strong> &quot;something handmade&quot;, &quot;a book you love&quot; or &quot;under $10 and funny&quot; (or swap to a White Elephant steal round on party night).</li>
            <li><strong>Wish lists:</strong> ask everyone to post three ideas in the group chat before the draw.</li>
            <li>
              <strong>Christmas party games:</strong> break the ice at the exchange with a{" "}
              <Link prefetch={false} href="/question-of-the-day/christmas" className={linkClass}>Christmas question of the day</Link> or{" "}
              <Link prefetch={false} href="/question-of-the-day/december" className={linkClass}>December question of the day</Link>, play a round of{" "}
              <Link prefetch={false} href="/charades/christmas" className={linkClass}>Christmas charades</Link>, host a team quiz with{" "}
              <Link prefetch={false} href="/trivia-questions/christmas" className={linkClass}>Christmas trivia</Link>, run quick{" "}
              <Link prefetch={false} href="/this-or-that/christmas" className={linkClass}>Christmas this or that</Link> or{" "}
              <Link prefetch={false} href="/would-you-rather/christmas" className={linkClass}>Christmas would you rather</Link> rounds, turn your year together into a recap with{" "}
              <Link prefetch={false} href="/friends-wrapped" className={linkClass}>Friends Wrapped ideas</Link>, or pick who opens first with the{" "}
              <Link prefetch={false} href="/wheel-of-names" className={linkClass}>wheel of names</Link>.
            </li>
          </ul>
        </>
      }
    >
      <SecretSantaGenerator />
    </GeneratorPageShell>
  );
}
