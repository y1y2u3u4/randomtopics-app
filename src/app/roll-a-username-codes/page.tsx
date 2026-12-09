import type { Metadata } from "next";
import Link from "next/link";
import GeneratorPageShell, { SectionTitle, linkClass } from "@/components/generators/GeneratorPageShell";
import RollAUsernameCodes from "@/components/generators/RollAUsernameCodes";
import { ACTIVE_CODES, EXPIRED_CODES, GAME_URL, LAST_CHECKED } from "@/lib/data/rollAUsernameCodes";
import { SITE_URL } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/roll-a-username-codes";
const TITLE = "Roll a Username Codes (December 2026): All Working Codes";
const DESCRIPTION =
  "All working Roll a Username codes for December 2026: Christmas, Mutations and bugfix1 for Luck Tickets, Daily Spins and cash. Copy, redeem steps & fixes.";

const SOCIAL = generatorSocial({
  card: "adopt-me-font-generator",
  title: TITLE,
  description: DESCRIPTION,
  alt: "Roll a Username codes list",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "roll a username codes",
    "roll a username code",
    "roll a username roblox codes",
    "roll a username christmas code",
    "codes for roll a username",
  ],
  alternates: { canonical: PATH },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: `${SITE_URL}${PATH}`,
    siteName: "Random Topics",
    type: "website",
    images: SOCIAL.images,
  },
  twitter: SOCIAL.twitter,
};

const FAQ = [
  {
    question: "What are the Roll a Username codes right now?",
    answer: `As of ${LAST_CHECKED}, there are ${ACTIVE_CODES.length} working Roll a Username codes: Christmas (1,000 Luck Tickets, 1 Bonus Daily Spin and $1,720 cash), Mutations (3× 100x Luck Tickets and $819 cash) and bugfix1 (3× 100x Luck Tickets, 500 Luck Tickets and 3 Bonus Daily Spins).`,
  },
  {
    question: "How do I redeem codes in Roll a Username?",
    answer:
      "Open Roll a Username on Roblox, tap the Settings gear button at the top right of the screen, scroll down to the ENTER CODE box, paste a working code exactly as shown and tap Redeem.",
  },
  {
    question: "What does the Christmas code give?",
    answer:
      "The Christmas code gives 1,000 Luck Tickets, 1 Bonus Daily Spin and $1,720 cash. It was added on December 8, 2026 and must be entered with a capital C.",
  },
  {
    question: "Why is my Roll a Username code not working?",
    answer:
      "Codes are case-sensitive, so typing christmas instead of Christmas will fail. Check for extra spaces before or after the code, make sure you have not already redeemed it on your account, and rejoin a fresh server if a newly released code is not recognized yet.",
  },
  {
    question: "Are there any expired Roll a Username codes?",
    answer: `No Roll a Username codes have expired as of ${LAST_CHECKED}. All ${ACTIVE_CODES.length} released codes (Christmas, Mutations and bugfix1) are still active.`,
  },
  {
    question: "Where can I find username ideas for Roll a Username?",
    answer:
      "You can brainstorm gaming, cool, cute and aesthetic handles with our free username generator on Random Topics, which checks every name against Roblox's 3-to-20-character rules.",
  },
];

export default function RollAUsernameCodesPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="Roll a Username Codes"
      heading={["Roll a Username", "Codes"]}
      intro="Every working Roll a Username code for December 2026, checked today: 3 active codes, 0 expired. Tap Copy, then redeem in the game's Settings menu."
      description={DESCRIPTION}
      updated={LAST_CHECKED}
      faq={FAQ}
      compactHeroOnMobile
      related={[
        { href: "/username-generator", label: "Username generator" },
        { href: "/aesthetic-username-generator", label: "Aesthetic username generator" },
        { href: "/roblox-font-generator", label: "Roblox font generator" },
        { href: "/xbox-username-generator", label: "Xbox username generator" },
      ]}
      inShort={
        <>
          The active Roll a Username codes are <strong>Christmas</strong>, <strong>Mutations</strong> and <strong>bugfix1</strong>. Codes are
          case-sensitive and are redeemed from Settings → Enter Code → Redeem. Rolling for a better name? Get ideas first with our free{" "}
          <Link prefetch={false} href="/username-generator" className={linkClass}>
            username generator
          </Link>
          .
        </>
      }
      content={
        <>
          <SectionTitle>How to redeem Roll a Username codes</SectionTitle>
          <ol className="list-decimal pl-5 space-y-1">
            <li>
              Open{" "}
              <a href={GAME_URL} target="_blank" rel="nofollow noopener" className={linkClass}>
                Roll a Username on Roblox
              </a>
              .
            </li>
            <li>Tap the Settings (gear) button at the top right.</li>
            <li>Scroll to the bottom to the ENTER CODE box.</li>
            <li>Paste the code exactly as shown and tap Redeem.</li>
          </ol>

          <SectionTitle>Expired Roll a Username codes</SectionTitle>
          {EXPIRED_CODES.length === 0 ? (
            <p>No codes have expired yet as of {LAST_CHECKED}. When a code stops working it moves here.</p>
          ) : (
            <ul className="list-disc pl-5 space-y-1">
              {EXPIRED_CODES.map((item) => (
                <li key={item.code}>
                  <code className="font-mono">{item.code}</code> — {item.reward}
                </li>
              ))}
            </ul>
          )}

          <SectionTitle>Code not working?</SectionTitle>
          <ul className="list-disc pl-5 space-y-1">
            <li>
              <strong>Check capital letters</strong> — codes are case-sensitive (<strong>Christmas</strong>, not christmas).
            </li>
            <li>
              <strong>No extra spaces</strong> — make sure there are no spaces before or after the code.
            </li>
            <li>
              <strong>Rejoin a new server</strong> — old servers can run an older version of the game that does not accept a new code yet.
            </li>
            <li>
              <strong>One use per account</strong> — each code works once per Roblox account.
            </li>
          </ul>

          <SectionTitle>How to get new codes</SectionTitle>
          <p>
            New Roll a Username codes drop alongside game updates, bug fixes and holiday events. The official channels to watch are the{" "}
            <a href={GAME_URL} target="_blank" rel="nofollow noopener" className={linkClass}>
              Roll a Username Roblox page
            </a>{" "}
            and the developer&apos;s Discord server. Whenever we verify new or expired codes, we update the last-checked date on this page.
          </p>

          <SectionTitle>Pick a username worth rolling for</SectionTitle>
          <p>
            Looking for a real handle to use on Roblox? Generate gaming and cool names with our{" "}
            <Link prefetch={false} href="/username-generator" className={linkClass}>
              username generator
            </Link>
            , browse softer ideas with the{" "}
            <Link prefetch={false} href="/aesthetic-username-generator" className={linkClass}>
              aesthetic username generator
            </Link>
            , or style your Roblox bio with the{" "}
            <Link prefetch={false} href="/roblox-font-generator" className={linkClass}>
              roblox font generator
            </Link>
            .
          </p>

          <p className="text-xs text-[var(--text-muted)] pt-2">
            This page is not affiliated with Roblox or the developers of Roll a Username.
          </p>
        </>
      }
    >
      <RollAUsernameCodes />
    </GeneratorPageShell>
  );
}
