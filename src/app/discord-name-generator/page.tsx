/* eslint-disable @next/next/no-html-link-for-pages -- cross-tool links use native <a href> for full-document Mediavine navigation (PR #410) */
import type { Metadata } from "next";
import GeneratorPageShell, {
  SectionTitle,
  linkClass,
} from "@/components/generators/GeneratorPageShell";
import DiscordNameGenerator from "@/components/generators/DiscordNameGenerator";
import { DISCORD_STYLES } from "@/data/discordNames";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/discord-name-generator";
const UPDATED = "2026-12-18";
const TITLE = "Discord Name Generator — Aesthetic, Gaming & Funny Names";
const DESCRIPTION =
  "Free Discord name generator for unique usernames & server nicknames. Pick Aesthetic, Gaming, Funny or Minimal styles, symbols & length. One-click copy.";

const SOCIAL = generatorSocial({
  card: "random-name-generator",
  title: TITLE,
  description: DESCRIPTION,
  alt: "Discord Name Generator with Aesthetic, Gaming, Funny, and Minimal styles, optional symbols, length presets, valid @handle output, and one-click copy",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "discord name generator",
    "discord username generator",
    "aesthetic discord names",
    "funny discord names",
    "gaming discord usernames",
    "minimal discord names",
    "discord display name ideas",
    "discord nickname generator",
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

const FAQ = [
  {
    question: "What is the difference between a Discord Display Name and a @username?",
    answer:
      "Your Discord Display Name (and per-server nickname) can be up to 32 characters and supports capital letters, spaces, and aesthetic symbols like ✧, ⚡, or ツ. Your unique @username must be 2–32 lowercase characters using only letters (a–z), numbers (0–9), underscores (_), and single periods (.). Every card here gives you both ready to copy.",
  },
  {
    question: "Which Discord name styles can I generate?",
    answer:
      "Choose from four curated styles—Aesthetic (soft pastel & celestial), Gaming (crisp esports & FPS tags), Funny (playful meme-ready nicknames), and Minimal (clean lowercase handles)—or leave All Styles selected to browse a mix.",
  },
  {
    question: "Can I turn symbols on or off and control the length?",
    answer:
      "Yes. Toggle Include Symbols to switch between decorated display names (✧ velvet bloom ✧, 「ApexPulse」) and clean plain text, and filter by Short (≤10 chars), Medium (11–18 chars), or Long (19–32 chars) within Discord's 32-character limit.",
  },
  {
    question: "Can I include my own word or nickname in the generated Discord names?",
    answer:
      "Yes. Type any word into the Custom Word / Vibe box (such as luna, kai, pixel, or mochi) and the generator blends it seamlessly into Aesthetic, Gaming, Funny, or Minimal display names and valid @handles.",
  },
  {
    question: "How do I save my favorite Discord usernames?",
    answer:
      "Click Save on any card to add both the Display Name and @handle to your Saved Discord Names shortlist. It persists locally in your browser so you can compare options before changing your profile.",
  },
  {
    question: "Is this Discord name generator free and safe to use?",
    answer:
      "Yes. It runs 100% locally in your browser with no Discord login, no account permissions, and no sign-up required.",
  },
];

const STYLE_GUIDE = [
  {
    style: "Aesthetic",
    bestFor: "Art, study, lo-fi, anime & cozy community servers",
    samples: "✧ velvet bloom ✧, ☾ starlit echo ☽ (@velvet_bloom)",
  },
  {
    style: "Gaming",
    bestFor: "Valorant, League, Minecraft, Apex & clan voice channels",
    samples: "⚡ShadowViper⚡, 「ApexPulse」 (@shadowviper_42)",
  },
  {
    style: "Funny",
    bestFor: "Friend-group servers, meme channels & party nights",
    samples: "LaggingWaffle ツ, CaffeinatedDuck ツ (@laggingwaffle)",
  },
  {
    style: "Minimal",
    bestFor: "Developer, design, creator & clean personal profiles",
    samples: "· nord.line ·, · ash.form · (@nord.line)",
  },
];

export default function DiscordNameGeneratorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      schemaType="SoftwareApplication"
      name="Discord Name Generator"
      heading={["Discord Name", "Generator"]}
      intro={`Generate fresh Discord display names, server nicknames, and valid lowercase @usernames across ${DISCORD_STYLES.join(", ")} styles. Toggle aesthetic symbols, pick Short/Medium/Long lengths (always ≤32 chars), blend in your own word, and copy in one click.`}
      description={DESCRIPTION}
      updated={UPDATED}
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          This free <strong>Discord name generator</strong> creates ready-to-paste{" "}
          <strong>Display Names</strong> and strictly valid lowercase <strong>@handles</strong>{" "}
          (2–32 chars, <code>a–z</code>, <code>0–9</code>, <code>_</code>, <code>.</code>) across
          Aesthetic, Gaming, Funny, and Minimal styles—with optional symbols, length control, custom
          word blending, and one-click copy.
        </>
      }
      related={[
        { href: "/username-generator", label: "Username generator" },
        { href: "/aesthetic-username-generator", label: "Aesthetic username generator" },
        { href: "/nickname-generator", label: "Nickname generator" },
        { href: "/xbox-username-generator", label: "Xbox username generator" },
        { href: "/free-fire-name-generator", label: "Free Fire name generator" },
        { href: "/fancy-text-generator", label: "Fancy text generator" },
        { href: "/druid-name-generator", label: "Druid name generator" },
        { href: "/middle-name-generator", label: "Middle name generator" },
        { href: "/", label: "Random Topic Generator" },
      ]}
      content={
        <>
          <SectionTitle>4 Discord name styles to match your server vibe</SectionTitle>
          <p>
            Discord lets you set one global <strong>@username</strong>, a global{" "}
            <strong>Display Name</strong>, and custom <strong>Server Nicknames</strong> for each
            community you join. Pick a style that fits how you want to show up in voice and text
            channels:
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse" data-discord-styles-table>
              <thead>
                <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                  <th className="py-2 pr-3">Style</th>
                  <th className="py-2 pr-3">Best For</th>
                  <th className="py-2">Sample Display Name &amp; @handle</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {STYLE_GUIDE.map((row) => (
                  <tr key={row.style}>
                    <td className="py-2 pr-3 whitespace-nowrap font-semibold text-[var(--neon-cyan)]">
                      {row.style}
                    </td>
                    <td className="py-2 pr-3">{row.bestFor}</td>
                    <td className="py-2">{row.samples}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>Discord username &amp; display name rules checklist</SectionTitle>
          <ul className="list-disc pl-5 space-y-1">
            <li>
              <strong>32-character cap:</strong> Both Display Names and @usernames max out at 32
              characters. Every generated card displays a live <code>chars/32</code> counter so
              nothing gets cut off.
            </li>
            <li>
              <strong>Valid @handle characters only:</strong> Discord handles accept lowercase{" "}
              <code>a–z</code>, digits <code>0–9</code>, underscores, and single periods (never two
              periods in a row). Use the <strong>Copy @handle</strong> button for a guaranteed valid
              handle.
            </li>
            <li>
              <strong>Keep voice-chat callouts easy:</strong> If you play ranked games, pair a
              stylized Display Name with a short, readable stem so teammates can call your name in a
              split second.
            </li>
          </ul>

          <SectionTitle>More username, font &amp; gamer name tools</SectionTitle>
          <p>
            Want handles for other platforms too? Explore our{" "}
            <a href="/username-generator" className={linkClass}>
              username generator
            </a>
            ,{" "}
            <a href="/aesthetic-username-generator" className={linkClass}>
              aesthetic username generator
            </a>
            ,{" "}
            <a href="/nickname-generator" className={linkClass}>
              nickname generator
            </a>
            ,{" "}
            <a href="/xbox-username-generator" className={linkClass}>
              Xbox username generator
            </a>
            , and{" "}
            <a href="/free-fire-name-generator" className={linkClass}>
              Free Fire name generator
            </a>
            , or stylize your bio with our{" "}
            <a href="/fancy-text-generator" className={linkClass}>
              fancy text generator
            </a>
            .
          </p>
        </>
      }
    >
      <DiscordNameGenerator />
    </GeneratorPageShell>
  );
}
