/* eslint-disable @next/next/no-html-link-for-pages -- cross-tool links use native <a href> for full-document Mediavine navigation */
import type { Metadata } from "next";
import GeneratorPageShell, {
  SectionTitle,
  linkClass,
} from "@/components/generators/GeneratorPageShell";
import OscarBallotTool from "@/components/generators/OscarBallotTool";
import {
  BALLOT_CATEGORIES,
  CATEGORY_GROUP_META,
  NON_AFFILIATION_DISCLAIMER,
  NOMINATIONS_STATUS_NOTICE,
  getMaxPossiblePoints,
} from "@/data/oscarBallot";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";

const PATH = "/oscar-ballot";
const TITLE = "2027 Oscar Ballot: Free Printable PDF & Party Scoreboard";
const DESCRIPTION =
  "Free 2027 Oscar ballot (99th Academy Awards): printable blank PDF template, fictional demo, live friends scoreboard & PNG card. No signup needed.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "oscar ballot",
    "2027 oscar ballot",
    "printable oscar ballot",
    "oscar ballot pdf",
    "99th academy awards ballot",
    "oscar party scoreboard",
    "oscar prediction pool",
    "blank oscar ballot template",
  ],
  robots: { index: true, follow: true },
  alternates: { canonical: PATH, languages: hreflangAlternates(PATH) },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: `${SITE_URL}${PATH}`,
    siteName: "Random Topics",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
  },
};

const WEIGHTED_MAX = getMaxPossiblePoints("weighted");
const EQUAL_MAX = getMaxPossiblePoints("equal");

const PARTY_GUIDE = [
  {
    step: "Before January 21, 2027",
    action: "Plan your watch-party pool & test the Sample Demo",
    detail:
      "Add friends to your roster, agree on Weighted (3/2/1 pts) vs Equal (1 pt) scoring, print blank write-in sheets for early contenders, or click Try Sample Ballot Demo to preview the live leaderboard with fictional films.",
  },
  {
    step: "January 21, 2027 (Nominations Day)",
    action: "Fill in official 99th Academy Awards nominees",
    detail:
      "Once official 2027 nominations are announced on January 21, 2027, paste or type the nominees into the 24 category slots, print crisp PDF sheets for guests, or share your pool link in the group chat.",
  },
  {
    step: "Before the Red Carpet",
    action: "Lock every friend's picks & tiebreaker",
    detail:
      "Switch between player pills to record each guest's picks and broadcast runtime guess (in minutes). Export a 1080×1350 PNG prediction card so everyone has proof of their picks before the first envelope opens.",
  },
  {
    step: "Awards Night (Live Broadcast)",
    action: "Tap Official Winners for instant auto-scoring",
    detail:
      "Turn on Mark Official Winners and tap each winner as it is announced. The Friends Scoreboard automatically recalculates points, accuracy %, tiebreaker deltas, and live rankings.",
  },
];

const FAQ = [
  {
    question: "Are the official 2027 Oscar nominations listed on this ballot yet?",
    answer:
      "No. 2027 nominations pending — official nominees announced January 21, 2027. We never invent or guess unannounced nominees. Right now you can use the editable 24-category blank 2027 template to write in your own contenders or try the one-click Fictional Sample Ballot Demo to preview live scoring, printing, and PNG cards.",
  },
  {
    question: "What is inside the Sample Ballot Demo?",
    answer:
      "The Sample Ballot Demo loads 100% fictional film titles, fictional cast/crew names, three demo friends (Maya, Devon, and Priya), and four sample revealed winners so you can immediately test clicking picks, auto-scoring, printing, and PNG card exports. It is clearly labeled as a fictional demo and can be switched back to the clean blank 2027 template in one click.",
  },
  {
    question: "How do I print the 2027 Oscar ballot or save it as a PDF?",
    answer:
      "Click Print / Save PDF at the top of the tool (or open the Print & PNG tab). Choose either the Blank / Custom Watch-Party Ballot (ink-friendly 2-column checkboxes or write-in lines with player name and tiebreaker fields) or Filled Picks + Scoreboard. Navigation, ads, and buttons hide automatically—just select Save as PDF in your browser print dialog.",
  },
  {
    question: "How does the Friends Scoreboard and shareable watch-party pool link work?",
    answer:
      "Add up to 24 friends in the Friends Pool tab, switch player pills to record each person's picks, and toggle Mark Official Winners on awards night. Everything saves automatically to your browser's localStorage with zero login. Click Share Pool Link to encode your entire ballot, friend roster, picks, and revealed winners into a URL hash (#pool=...) that opens on any device.",
  },
  {
    question: "How does scoring and tiebreaking work for a 24-category Oscar pool?",
    answer: `You can switch between Weighted Classic scoring (${WEIGHTED_MAX} max points: 3 pts for the Big Six, 2 pts for Writing, Casting & Feature categories, and 1 pt for Craft & Short Films) or Equal scoring (${EQUAL_MAX} max points: 1 pt per category). If two friends finish tied on points and correct picks, whoever guessed closest to the actual broadcast runtime in minutes wins the tiebreaker.`,
  },
  {
    question: "Is this Oscar ballot affiliated with the Academy (AMPAS)?",
    answer:
      "No. This is an independent, fan-made printable ballot and watch-party scoreboard created for entertainment and friendly group pools. It is not affiliated with, endorsed by, or sponsored by the Academy of Motion Picture Arts and Sciences (AMPAS), and uses only original geometric starburst and filmstrip artwork.",
  },
];

export default function OscarBallotPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      schemaType="SoftwareApplication"
      name="2027 Oscar Ballot & Friends Scoreboard"
      heading={["2027 Oscar Ballot", "& Party Scoreboard"]}
      intro={`Free printable 2027 awards ballot (99th Academy Awards) across all ${BALLOT_CATEGORIES.length} categories with editable custom slots, fictional Sample Demo, live friends scoreboard, Print/PDF & 1080×1350 PNG prediction card.`}
      description={DESCRIPTION}
      updated="2026-12-27"
      faq={FAQ}
      compactHeroOnMobile
      disclaimer={NON_AFFILIATION_DISCLAIMER}
      inShort={
        <>
          <strong>{NOMINATIONS_STATUS_NOTICE}.</strong> This free, zero-login{" "}
          <strong>2027 Oscar ballot maker &amp; friends scoreboard</strong> covers all{" "}
          <strong>{BALLOT_CATEGORIES.length} categories</strong> (including Best Casting) for the
          99th awards season. Prepare early with an editable blank/custom ballot template, test
          every feature with a clearly labeled <strong>fictional Sample Ballot Demo</strong>, track
          up to 24 friends with shareable URL-hash pool links and live winner auto-scoring, print
          clean PDF sheets, or export a 1080×1350 PNG prediction card.
        </>
      }
      related={[
        { href: "/bracket-maker", label: "Printable tournament bracket maker" },
        { href: "/random-celebrity-generator", label: "Random celebrity generator" },
        { href: "/friends-wrapped", label: "Friends Wrapped party awards" },
        { href: "/my-9-shows", label: "My 9 Shows 3×3 poster grid" },
        { href: "/most-likely-to", label: "Most Likely To party voting" },
        { href: "/random-team-generator", label: "Random team generator" },
        { href: "/secret-santa-generator", label: "Secret Santa generator" },
      ]}
      content={
        <>
          <SectionTitle>
            How to host a 2027 Oscar watch-party pool (from pre-nomination prep to awards night)
          </SectionTitle>
          <p>
            Official nominations for the 99th Academy Awards are scheduled to be announced on{" "}
            <strong>January 21, 2027</strong>. Instead of waiting until the last weekend—or
            relying on guessed lists—you can set up your group&apos;s scoring rules, friend roster,
            and printable sheets ahead of time:
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                  <th className="py-2 pr-3">Stage</th>
                  <th className="py-2 pr-3">What to do</th>
                  <th className="py-2">How this tool helps</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {PARTY_GUIDE.map((row) => (
                  <tr key={row.step}>
                    <td className="py-2.5 pr-3 font-semibold text-[#f8d477] whitespace-nowrap">
                      {row.step}
                    </td>
                    <td className="py-2.5 pr-3 font-semibold text-[var(--text-primary)]">
                      {row.action}
                    </td>
                    <td className="py-2.5">{row.detail}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>
            All {BALLOT_CATEGORIES.length} categories &amp; point weights for the 2027 ballot
          </SectionTitle>
          <p>
            Weighted scoring ({WEIGHTED_MAX} maximum points) keeps the watch party competitive all
            the way to the final envelope by giving <strong>3 points</strong> to each of the Big
            Six, <strong>2 points</strong> to Screenplay, Feature, and Casting categories, and{" "}
            <strong>1 point</strong> to Craft and Short Film awards. Prefer simple 1-point-per-win
            scoring ({EQUAL_MAX} max)? Toggle scoring modes anytime above without losing picks.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                  <th className="py-2 pr-3">#</th>
                  <th className="py-2 pr-3">Category</th>
                  <th className="py-2 pr-3">Tier</th>
                  <th className="py-2 pr-3">Slots</th>
                  <th className="py-2">Weighted</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {BALLOT_CATEGORIES.map((cat, idx) => (
                  <tr key={cat.id}>
                    <td className="py-2 pr-3 text-[var(--text-muted)]">{idx + 1}</td>
                    <td className="py-2 pr-3 font-semibold text-[var(--text-primary)]">
                      {cat.name}
                    </td>
                    <td className="py-2 pr-3 whitespace-nowrap text-[var(--text-secondary)]">
                      {CATEGORY_GROUP_META[cat.group].label}
                    </td>
                    <td className="py-2 pr-3 whitespace-nowrap">{cat.defaultSlots}</td>
                    <td className="py-2 whitespace-nowrap font-semibold text-[#f8d477]">
                      {cat.weightedPoints} pt{cat.weightedPoints > 1 ? "s" : ""}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>Privacy-first local storage &amp; shareable pool links</SectionTitle>
          <p>
            Every pick, custom nominee list, and friend score lives strictly inside your browser&apos;s{" "}
            <code>localStorage</code>—there are no accounts, no email sign-ups, and no server
            databases. When you press <strong>Share Pool Link</strong>, your entire watch-party pool
            is encoded directly into the URL fragment (<code>#pool=...</code>) so you can drop one
            link into iMessage, WhatsApp, or Discord and let everyone check the live standings or
            download their own 1080×1350 PNG prediction card.
          </p>

          <SectionTitle>More watch-party &amp; entertainment night tools</SectionTitle>
          <p>
            Filling the commercial breaks during awards night? Run a head-to-head Best Movie
            showdown in our{" "}
            <a href="/bracket-maker" className={linkClass}>
              printable tournament bracket maker
            </a>
            , play red-carpet acting rounds with the{" "}
            <a href="/random-celebrity-generator" className={linkClass}>
              random celebrity generator
            </a>
            , hand out funny group trophies from{" "}
            <a href="/friends-wrapped" className={linkClass}>
              Friends Wrapped party awards
            </a>
            , vote on group superlatives in{" "}
            <a href="/most-likely-to" className={linkClass}>
              Most Likely To
            </a>
            , or build a 3×3 TV favorites poster with{" "}
            <a href="/my-9-shows" className={linkClass}>
              My 9 Shows
            </a>
            .
          </p>
        </>
      }
    >
      <OscarBallotTool />
    </GeneratorPageShell>
  );
}
