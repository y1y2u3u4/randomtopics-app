/* eslint-disable @next/next/no-html-link-for-pages -- cross-tool links use native <a href> for full-document Mediavine navigation (PR #410) */
import type { Metadata } from "next";
import GeneratorPageShell, {
  SectionTitle,
  linkClass,
} from "@/components/generators/GeneratorPageShell";
import OtpPromptGenerator from "@/components/generators/OtpPromptGenerator";
import { OTP_MOODS, OTP_PROMPTS, filterOtpPrompts } from "@/data/otpPrompts";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/otp-prompt-generator";
const UPDATED = "2026-12-17";
const TITLE = "OTP Prompt Generator — Fluff, Angst, AU & Enemies-to-Lovers";
const DESCRIPTION =
  "Free OTP prompt generator with custom Character A & B names across Fluff, Angst, Enemies-to-Lovers, AU, Humor & Slow Burn. Instant copy, share & save.";

const SOCIAL = generatorSocial({
  card: "character-name-generator",
  title: TITLE,
  description: DESCRIPTION,
  alt: "OTP Prompt Generator with live Character A and Character B name replacement across Fluff, Angst, Enemies-to-Lovers, AU, Humor, and Slow Burn writing prompts",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "otp prompt generator",
    "ship prompt generator",
    "fanfic prompt generator",
    "enemies to lovers prompt generator",
    "fluff prompt generator",
    "angst prompt generator",
    "au prompt generator",
    "slow burn writing prompts",
  ],
  alternates: { canonical: PATH, languages: hreflangAlternates(PATH) },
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

const MOOD_OVERVIEW = [
  {
    mood: "Fluff",
    vibe: "Cozy rainstorms, borrowed jackets, midnight baking & soft domestic moments",
    count: filterOtpPrompts("Fluff").length,
  },
  {
    mood: "Angst",
    vibe: "Unspoken goodbyes, hidden injuries, memory loss & high-stakes hurt/comfort",
    count: filterOtpPrompts("Angst").length,
  },
  {
    mood: "Enemies-to-Lovers",
    vibe: "Forced alliances, only one bed, rival banter & reluctant rescues",
    count: filterOtpPrompts("Enemies-to-Lovers").length,
  },
  {
    mood: "AU",
    vibe: "Coffee shop, soulmate timer, time loop, royalty/bodyguard & starship crews",
    count: filterOtpPrompts("AU").length,
  },
  {
    mood: "Humor",
    vibe: "Chaotic fake dating, group-chat slip-ups, prank wars & kitchen disasters",
    count: filterOtpPrompts("Humor").length,
  },
  {
    mood: "Slow Burn",
    vibe: "Mutual obliviousness, years of quiet pining, marginalia notes & almost-confessions",
    count: filterOtpPrompts("Slow Burn").length,
  },
];

const FAQ = [
  {
    question: "What is an OTP prompt generator?",
    answer: `OTP stands for "One True Pairing"—a favorite romantic or ship dynamic in fanfiction, original fiction, roleplay, or fan art. This generator draws from ${OTP_PROMPTS.length} handcrafted, original two-character writing scenarios across ${OTP_MOODS.length} moods and inserts your exact Character A and Character B names in real time.`,
  },
  {
    question: "How does live Character A & Character B name replacement work?",
    answer:
      "Type any two names into the Character A and Character B boxes—original characters (OCs), fandom ships, or nicknames—and every displayed prompt and opening dialogue spark updates immediately without losing your current batch. Tap Swap to flip their roles instantly.",
  },
  {
    question: "Can I share a prompt with my custom character names included?",
    answer:
      "Yes. Tap Share on any single card or Share Link in the top bar to copy a clean URL that remembers your Character A, Character B, mood filter, and exact prompt IDs—perfect for sending to a co-writer, roleplay partner, or fandom Discord.",
  },
  {
    question: "Which moods and ship tropes are included?",
    answer:
      "All six classic ship moods are built in: Fluff, Angst, Enemies-to-Lovers, AU (Alternate Universe), Humor, and Slow Burn—with 36 distinct prompts in each mood covering beloved tropes like Forced Proximity, Only One Bed, Mutual Pining, Fake Dating, Soulmate Timer, and Hurt/Comfort.",
  },
  {
    question: "Are these prompts safe for general writing groups and classrooms?",
    answer:
      "Yes. Every prompt in our 216-prompt library is PG-13, story-focused, and character-driven—centering on emotional chemistry, sharp dialogue, and plot tension rather than explicit content.",
  },
  {
    question: "Does No Repeats track prompts I have already seen?",
    answer:
      "Yes. With No repeats checked (on by default), you will not see the same scenario twice until you cycle through the entire selected mood bank, and you can star your favorites to keep a saved shortlist locally in your browser.",
  },
];

export default function OtpPromptGeneratorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      schemaType="SoftwareApplication"
      name="OTP Prompt Generator"
      heading={["OTP Prompt", "Generator"]}
      intro={`Spark your next fic, OC scene, or fan-art sketch with ${OTP_PROMPTS.length} original two-character prompts across ${OTP_MOODS.length} moods (Fluff, Angst, Enemies-to-Lovers, AU, Humor & Slow Burn). Enter Character A and Character B to customize every prompt live, then copy or share in one click.`}
      description={DESCRIPTION}
      updated={UPDATED}
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          This free <strong>OTP prompt generator</strong> delivers{" "}
          <strong>{OTP_PROMPTS.length} original ship writing prompts</strong> across{" "}
          <strong>6 moods</strong> (Fluff, Angst, Enemies-to-Lovers, AU, Humor, and Slow Burn) with{" "}
          <strong>instant Character A &amp; B name replacement</strong>, opening dialogue sparks,
          one-click copy, shareable prompt links, and browser-saved favorites—zero sign-up and 100%
          browser-side.
        </>
      }
      related={[
        { href: "/art-prompt-generator", label: "Art prompt generator" },
        { href: "/random-job-generator", label: "Random job generator" },
        { href: "/story-prompt-generator", label: "Story prompt generator" },
        { href: "/ship-dynamic-template", label: "Ship dynamic template" },
        { href: "/ship-tier-list", label: "Ship tier list maker" },
        { href: "/random-character-generator", label: "Random character generator" },
        { href: "/character-name-generator", label: "Character name generator" },
        { href: "/random-name-generator", label: "Random name generator" },
        { href: "/fantasy-city-name-generator", label: "Fantasy city name generator" },
        { href: "/writing", label: "Writing prompt generator" },
        { href: "/", label: "Random Topic Generator" },
      ]}
      content={
        <>
          <SectionTitle>6 OTP moods &amp; trope library ({OTP_PROMPTS.length} prompts)</SectionTitle>
          <p>
            Great ship prompts do more than name a trope—they drop two characters into a concrete
            sensory moment with an immediate choice to make. Pick one mood to match your chapter&apos;s
            tone, or keep <strong>All Moods</strong> active for a balanced six-card mix:
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse" data-otp-moods-table>
              <thead>
                <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                  <th className="py-2 pr-3">Mood</th>
                  <th className="py-2 pr-3">Core Dynamics &amp; Tropes</th>
                  <th className="py-2">Prompts</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {MOOD_OVERVIEW.map((row) => (
                  <tr key={row.mood}>
                    <td className="py-2 pr-3 whitespace-nowrap font-semibold text-[var(--neon-cyan)]">
                      {row.mood}
                    </td>
                    <td className="py-2 pr-3">{row.vibe}</td>
                    <td className="py-2 whitespace-nowrap">{row.count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>Quick ways to turn an OTP prompt into a complete scene</SectionTitle>
          <ul className="list-disc pl-5 space-y-1">
            <li>
              <strong>Flip the POV with Swap:</strong> Tap <em>⇄ Swap</em> to reverse who initiates
              the rescue, confession, or prank—often the unexpected character in the vulnerable seat
              creates sharper tension.
            </li>
            <li>
              <strong>Start directly on the dialogue spark:</strong> Paste the card&apos;s opening
              line at the top of a blank document and write the next 300 words before editing a
              single sentence.
            </li>
            <li>
              <strong>Layer two prompts together:</strong> Combine an <em>AU</em> setting (like a
              time loop or starship crew) with a <em>Slow Burn</em> or <em>Humor</em> beat for an
              instant multi-chapter arc.
            </li>
          </ul>

          <SectionTitle>More fandom, ship &amp; creative writing tools</SectionTitle>
          <p>
            Building an original couple or full story world? Draw broader plot setups in our{" "}
            <a href="/story-prompt-generator" className={linkClass}>
              story prompt generator
            </a>
            , turn your favorite dynamic into a shareable meme with the{" "}
            <a href="/ship-dynamic-template" className={linkClass}>
              ship dynamic template
            </a>{" "}
            and{" "}
            <a href="/ship-tier-list" className={linkClass}>
              ship tier list maker
            </a>
            , roll fresh OCs in the{" "}
            <a href="/random-character-generator" className={linkClass}>
              random character generator
            </a>{" "}
            and{" "}
            <a href="/character-name-generator" className={linkClass}>
              character name generator
            </a>
            , or set their romance inside a custom realm using our{" "}
            <a href="/fantasy-city-name-generator" className={linkClass}>
              fantasy city name generator
            </a>{" "}
            and give both leads memorable careers with the{" "}
            <a href="/random-job-generator" className={linkClass}>
              random job generator
            </a>
            .
          </p>
        </>
      }
    >
      <OtpPromptGenerator />
    </GeneratorPageShell>
  );
}
