/* eslint-disable @next/next/no-html-link-for-pages -- Mediavine requires full-document loads for cross-tool links */
import type { Metadata } from "next";
import GeneratorPageShell, { SectionTitle, linkClass } from "@/components/generators/GeneratorPageShell";
import WheelOfNames from "@/components/generators/WheelOfNames";
import WheelFamilyLinks from "@/components/wheel/WheelFamilyLinks";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/wheel-of-names";
// Old title (rollback, 2026-12-13, 52 chars): "Wheel of Names — Free Spinning Wheel to Pick a Name"
// Old desc  (rollback, 2026-12-13, 206 chars): "Type or paste your names, spin the wheel and get a random winner. Edit the wheel any time, remove winners after each spin, shuffle, sort and share a link. Free, no signup, and your list stays in your browser."
// Old title (rollback, 2026-12-14, 54 chars): "Wheel of Names — Free Instant Random Name Picker Wheel"
// Old desc  (rollback, 2026-12-14, 145 chars): "Free instant Wheel of Names spinner: paste up to 200 names, click Spin for a fair random winner, remove winners & share a link. Free, no signup."
// Old title (rollback, 2026-12-14 #1458, 54 chars): "Wheel of Names — Free Random Name Picker Spinner Wheel"
// Old desc  (rollback, 2026-12-14 #1458, 141 chars): "Spin our free Wheel of Names spinner with custom lists (up to 200 names) in 1 click! Remove winners, save & share links—no popups, no signup."
// Old title (rollback, 2026-12-14 #1486, 58 chars): "Free Wheel of Names Spinner — Instant Random Picker (2026)"
// Old desc  (rollback, 2026-12-14 #1486, 143 chars): "Free instant Wheel of Names spinner (2026): paste up to 200 names, spin 1-click for a fair winner, remove winners & share. No popups, no signup."
// Old title (rollback, 2026-12-15 #1538, 58 chars): "Wheel of Names — Free Spinner & Instant Picker (No Signup)"
// Old desc  (rollback, 2026-12-15 #1538, 145 chars): "Free Wheel of Names spinner & instant random picker: paste up to 200 names, spin in 1 click for a fair winner, remove winners & share. No signup."
// Old title (rollback, 2026-12-16 #1603, 54 chars): "Wheel of Names: Spin to Pick a Winner (Free, No Login)"
// Old desc  (rollback, 2026-12-16 #1603, 141 chars): "Spin this free Wheel of Names spinner to pick a fair winner in 1 click! Paste up to 200 names, remove winners, set weights & share. No login."
// Old title (rollback, 2026-12-17 #1673, 58 chars): "Wheel of Names: Free 1-Click Spinner (200 Names, No Login)"
// Old desc  (rollback, 2026-12-17 #1673, 145 chars): "Free Wheel of Names spinner: paste up to 200 names & spin in 1 click for a fair winner. Remove winners, set weights, import CSV & share—no login."
// Old title (rollback, 2026-12-18 #1735 Wave-17, 57 chars): "Wheel of Names: Free Instant Spinner (Spin Now, No Login)"
// Old desc  (rollback, 2026-12-18 #1735 Wave-17, 146 chars): "Spin this free Wheel of Names online right now—paste names or import CSV, pick a fair random winner in 1 click, remove winners & share. No signup."
// Old title (rollback, 2026-12-19 #1839 pre-Wave-35, 56 chars): "Wheel of Names: Free Random Name Picker (Spin 200 Names)"
// Old desc  (rollback, 2026-12-19 #1839 pre-Wave-35, 144 chars): "Spin this free Wheel of Names now! Paste up to 200 names or import CSV, pick a fair random winner in 1 click, remove winners & share. No signup."
// Old title (rollback, 2026-12-20 #1876 pre-Wave-41, 57 chars): "Wheel of Names: Free 1-Click Name Picker (No Login, 2026)"
// Old desc  (rollback, 2026-12-20 #1876 pre-Wave-41, 145 chars): "Spin this free 2026 Wheel of Names now! Paste up to 200 names or import CSV for a fair random winner in 1 click—remove winners & share, no login."
// Old title (rollback, 2026-12-20 #1876 Wave-41, 53 chars): "Wheel of Names: Free Online Custom Spinner (No Login)"
// Old desc  (rollback, 2026-12-20 #1876 Wave-41, 145 chars): "Free online Wheel of Names spinner: paste a custom list (up to 200 names) or CSV, spin 1-click for a fair winner, remove winners & share—no login."
// Old title (rollback, 2026-12-20 Wave-44, 57 chars): "Wheel of Names: Free Instant Name Picker Wheel (No Login)"
// Old desc  (rollback, 2026-12-20 Wave-44, 147 chars): "Spin this free Wheel of Names right now: paste up to 200 names or CSV, pick a fair winner in 1 click, remove winners, set weights & share—no login."
// Old title (rollback, 2026-12-21 Wave-45 #1930, 55 chars): "Wheel of Names: Free Spinner — Pick a Winner in 1 Click"
// Old desc  (rollback, 2026-12-21 Wave-45 #1930, 147 chars): "Free Wheel of Names spinner: paste 200 names or import CSV, spin for a fair winner in 1 click, remove winners, set weights & share—free, no login."
const TITLE = "Wheel of Names: Free Random Name Picker (Spin in 1 Click), No Sign-Up";
const DESCRIPTION =
  "Spin this free Wheel of Names random name picker in 1 click: paste 200 names or CSV, remove winners, set weights & share—100% free, no login.";

const SOCIAL = generatorSocial({ card: "wheel-of-names", title: TITLE, description: DESCRIPTION, alt: "Free Wheel of Names Spinner — a colorful spinning wheel with names" });

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: ["wheel of names", "free wheel of names spinner", "wheel of names spinner", "name wheel", "random name wheel", "spin the wheel names", "name picker wheel", "random name picker wheel", "wheel of names free"],
  alternates: { canonical: PATH, languages: hreflangAlternates(PATH) },
  openGraph: { title: TITLE, description: DESCRIPTION, url: `${SITE_URL}${PATH}`, siteName: "Random Topics", type: "website", images: SOCIAL.images },
  twitter: SOCIAL.twitter,
};

const FAQ = [
  {
    question: "How do I use this free wheel of names spinner?",
    answer:
      "Type or paste your names into the box (one per line, or separated by commas), check that they appear on the wheel, then press Spin. The winner is shown under the wheel and added to the list of past winners. You can edit the list at any time and the wheel redraws instantly — free, no popups, no signup.",
  },
  {
    question: "Is the wheel of names really random?",
    answer:
      "Yes. The winner is chosen first with your device's secure random number generator (the same source browsers use for cryptography), and the wheel then turns to land on that name. Every name has exactly the same chance, no matter how long its label is or where it sits on the wheel.",
  },
  {
    question: "Can I stop the same name winning twice?",
    answer:
      "Tick 'Remove the winner after each spin'. The winning name is deleted from the list after every spin, so a classroom, raffle or giveaway never repeats a person. Press Reset or paste the list again to start over.",
  },
  {
    question: "Are my names saved or uploaded anywhere?",
    answer:
      "No. Names stay in your browser and are not sent to a server. The list you used last is kept in this browser so it is there next time, and you can save named lists. To reuse a wheel somewhere else, press 'Copy link to this wheel': the names are packed into the link itself, so whoever opens it sees the same wheel.",
  },
  {
    question: "Can I import names from a spreadsheet or file?",
    answer: "Yes. Press Import CSV or TXT and choose a file. The first column becomes the names and an optional second column sets weights. It is read in your browser and never uploaded. You can also paste a column straight from a spreadsheet.",
  },
  {
    question: "Can I give some names a better chance?",
    answer: "Yes. Switch on weights and set a number from 1 to 100 next to each name. A name with weight 3 gets a slice three times as wide and three times the chance.",
  },
  {
    question: "Can I run it without keeping the mouse? Is there a keyboard shortcut?",
    answer: "Yes. Press Ctrl+Enter (Cmd+Enter on Mac) to spin. Tab moves between the controls, and if your device is set to reduce motion the wheel skips the long spin.",
  },
  {
    question: "How many names can I put on the wheel?",
    answer:
      "Up to 200. Wheels with more than about 30 names stop printing labels on the slices to stay readable, but every name is still in the draw and the winner is always announced in large type underneath.",
  },
  {
    question: "Is this Wheel of Names spinner free with no login or signup?",
    answer:
      "Yes. Paste up to 200 names (or import a CSV), spin in 1 click for a fair 2026 random winner, remove winners after each draw, set slice weights, and share a link — 100% free with no login, no signup, and no app download.",
  },
  {
    question: "How do I pick multiple random winners on Wheel of Names?",
    answer:
      "Tick 'Remove the winner after each spin' before you start, then press Spin (or Ctrl+Enter / Cmd+Enter) once for each prize, giveaway, or classroom turn. Every winner is automatically logged in Past winners and removed from the wheel so nobody wins twice—100% free, no login.",
  },
];

export default function WheelOfNamesPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="Wheel of Names"
      heading={["Wheel of Names:", "Free Random Name Picker (Spin in 1 Click)"]}
      compactHeroOnMobile
      intro="Paste up to 200 names (or import a CSV) and hit Spin in 1 click for a fair random winner—remove winners after each draw, set custom slice weights, and share your wheel free with no login."
      description={DESCRIPTION}
      updated="2026-12-21"
      faq={FAQ}
      afterTool={<WheelFamilyLinks path={PATH} />}
      inShort="Spin this free Wheel of Names random name picker in 1 click—paste up to 200 names (or import a CSV) and press Spin for a fair random winner. Remove winners after each draw, set custom slice weights, shuffle or sort, and copy a link that reopens the same wheel—100% free, no login, and your names stay in your browser."
      related={[
        { href: "/random-flower-generator", label: "Random flower generator" },
        { href: "/bakery-name-generator", label: "Bakery name generator" },
        { href: "/classroom-name-picker-wheel", label: "Classroom name picker wheel" },
        { href: "/instagram-giveaway-picker", label: "Instagram giveaway picker" },
        { href: "/secret-santa-generator", label: "Secret Santa generator" },
        { href: "/christmas-name-generator", label: "Christmas name generator" },
        { href: "/random-name-picker", label: "Random name picker" },
        { href: "/spin-the-wheel", label: "Spin the wheel (topics)" },
        { href: "/raffle-wheel", label: "Raffle wheel" },
        { href: "/random-team-generator", label: "Random team generator" },
        { href: "/random-group-generator", label: "Random group generator" },
        { href: "/random-number-generator", label: "Random number generator" },
        { href: "/decision-maker", label: "Decision maker" },
        { href: "/heads-or-tails", label: "Heads or tails coin flip" },
        { href: "/random-date-generator", label: "Random date generator" },
        { href: "/random-country-generator", label: "Random country generator" },
        { href: "/yes-or-no-wheel", label: "Yes or no wheel" },
      ]}
      content={
        <>
          <SectionTitle>What a name wheel is good for</SectionTitle>
          <p>
            A <strong>wheel of names</strong> turns a choice into something everyone can watch, which is why it feels fair. Teachers use it to call on students without
            being accused of favourites, streamers pick giveaway winners on camera, and friends settle who pays for pizza. The wheel is only the show: the
            result is decided by a secure random draw before the spin starts.
          </p>
          <SectionTitle>How to run a fair draw</SectionTitle>
          <ul className="list-disc pl-5 space-y-1">
            <li><strong>Classroom cold-calling</strong> — paste the class list, tick &lsquo;Remove the winner&rsquo; and everyone answers once before anyone answers twice.</li>
            <li><strong>Giveaways and raffles</strong> — add each entrant once, spin on screen, and copy the link so entrants can check the list afterwards.</li>
            <li><strong>Chores and turns</strong> — put the family&apos;s names in, spin for who washes up, and use Past winners to see who went last time.</li>
            <li><strong>Picking an order</strong> — keep removing winners until the wheel is empty; the order they came out is your running order.</li>
            <li><strong>Weighted odds</strong> — to give someone two chances, type their name twice. Each line is one slice.</li>
          </ul>
          <SectionTitle>Editing the wheel</SectionTitle>
          <p>
            Shuffle mixes the order of the slices, Sort A–Z tidies a long list, and Clear starts from empty. Duplicate lines count as separate slices on purpose,
            so remove repeats yourself if you don&apos;t want them. Lists copied from a spreadsheet column or a numbered list work too: numbering and bullet characters are stripped.
          </p>
          <p>
            Need a topic or a question instead of a person? Use the <a href="/spin-the-wheel" className={linkClass}>spin the wheel</a> topic wheel,
            draw several names at once with the <a href="/random-name-picker" className={linkClass}>random name picker</a>,
            pick comment winners with deduplication and a certificate using the <a href="/instagram-giveaway-picker" className={linkClass}>Instagram giveaway picker</a>,
            or run a private holiday gift draw with exclusions using the <a href="/secret-santa-generator" className={linkClass}>Secret Santa generator</a>.
          </p>
        </>
      }
    >
      <WheelOfNames extended={{ pageId: "wheel_of_names", pro: true }} />
    </GeneratorPageShell>
  );
}
