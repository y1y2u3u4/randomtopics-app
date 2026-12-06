import type { Metadata } from "next";
import GeneratorPageShell, { SectionTitle } from "@/components/generators/GeneratorPageShell";
import RobloxFontGenerator from "@/components/generators/RobloxFontGenerator";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";
import { ROBLOX_STYLES } from "@/lib/generators/robloxFont";
import { convert } from "@/lib/generators/adoptMeFont";

const PATH = "/roblox-font-generator";
const TITLE = "Roblox Font Generator: Copy & Paste for Bios & Display Names";
const DESCRIPTION = "Copy 20 Roblox-inspired Unicode styles for your bio or display name, with character guidance and a username rules checker.";
const SOCIAL = generatorSocial({ card: "roblox-font-generator", title: TITLE, description: DESCRIPTION, alt: "Roblox Font Generator" });

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: PATH, languages: hreflangAlternates(PATH) },
  openGraph: { title: TITLE, description: DESCRIPTION, url: `${SITE_URL}${PATH}`, siteName: "Random Topics", type: "website", images: SOCIAL.images },
  twitter: SOCIAL.twitter,
};

const FAQ = [
  { question: "How do I copy a Roblox font?", answer: "Type your text, optionally choose a frame and use Copy on the style you want. Paste it into a Roblox field and check the saved text." },
  { question: "Can I use fancy fonts in my Roblox username?", answer: "Roblox usernames use ordinary letters, digits and at most one internal underscore. Use the username-safe suggestion and check availability in Roblox." },
  { question: "Can I use these fonts in my display name?", answer: "A style may be accepted or filtered. Check the styled character count and try saving in the display name editor. Roblox also moderates the text itself." },
  { question: "Why does Roblox show hashtags in chat?", answer: "Roblox filters chat. If a styled message is filtered, try plain text that follows the experience and platform rules." },
  { question: "Why do I see empty boxes instead of letters?", answer: "A device or experience may lack the required glyphs. Try another style or send the words in ordinary letters." },
  { question: "Does the username checker check availability?", answer: "It checks length, characters and underscore placement. Roblox checks availability and moderation when you submit your username." },
];

export default function RobloxFontGeneratorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="Roblox Font Generator"
      heading={["Roblox Font", "Generator"]}
      intro="Try 20 Unicode styles and check whether your text fits Roblox username rules."
      description={DESCRIPTION}
      updated="2026-12-04"
      faq={FAQ}
      compactHeroOnMobile
      related={[
        { href: "/adopt-me-font-generator", label: "Adopt me font generator" },
        { href: "/username-generator", label: "Username generator" },
        { href: "/aesthetic-username-generator", label: "Aesthetic username generator" },
      ]}
      inShort="Copy 20 Roblox-inspired Unicode styles for your bio or display name, with character guidance and a username rules checker."
      content={
        <>
          <SectionTitle>Where can you use fancy fonts in Roblox?</SectionTitle>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead><tr><th className="p-2">Surface</th><th className="p-2">Fancy text</th><th className="p-2">Tip</th></tr></thead>
              <tbody className="[&_td]:p-2 [&_tr]:border-t [&_tr]:border-white/10">
                <tr><td>Username</td><td>ASCII rules</td><td>Use the plain username suggestion.</td></tr>
                <tr><td>Display name</td><td>May be filtered</td><td>Check the 3–20 character range and preview in account settings.</td></tr>
                <tr><td>Profile bio</td><td>May be filtered</td><td>Try a short sample first and re-open your profile to check it.</td></tr>
                <tr><td>Chat</td><td>May be filtered</td><td>Use plain text if the message comes through as hashtags.</td></tr>
                <tr><td>Experience title</td><td>May be filtered</td><td>Keep the title legible and respect Roblox metadata rules.</td></tr>
              </tbody>
            </table>
          </div>
          <p>Style labels describe the characters each converter uses. Small caps and wide text use letter variants, while bold and cursive use mathematical letters. Bubbles and squares use enclosed letters, which can be harder to render across devices.</p>
          <SectionTitle>Roblox username rules</SectionTitle>
          <p>Use 3–20 characters from A–Z, a–z and 0–9, with at most one underscore between characters. For example, <code>Obby_King99</code> passes the format checker. Account availability and moderation are handled by Roblox.</p>
          <SectionTitle>Roblox font letters and numbers chart</SectionTitle>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead><tr><th className="p-2">Style</th><th className="p-2">A–Z and 0–9</th></tr></thead>
              <tbody>{ROBLOX_STYLES.map(({ id, label }) => <tr key={id} className="border-t border-white/10"><td className="p-2">{label}</td><td className="p-2 [overflow-wrap:anywhere]">{convert("ABCDEFGHIJKLMNOPQRSTUVWXYZ 0123456789", id)}</td></tr>)}</tbody>
            </table>
          </div>
          <p className="text-xs text-[var(--text-muted)]">Unofficial fan tool, not affiliated with Roblox Corporation.</p>
        </>
      }
    >
      <RobloxFontGenerator />
    </GeneratorPageShell>
  );
}
