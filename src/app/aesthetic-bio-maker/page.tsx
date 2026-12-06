import type { Metadata } from "next";
import GeneratorPageShell, { SectionTitle } from "@/components/generators/GeneratorPageShell";
import AestheticBioMaker from "@/components/generators/AestheticBioMaker";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";
import { BIOS, BIO_PLATFORMS, BIO_VIBES, formatBio } from "@/lib/generators/aestheticBio";
import { DECORATIONS } from "@/lib/generators/adoptMeFont";

const PATH = "/aesthetic-bio-maker";
const TITLE = "Aesthetic Bio Maker: Cute Bios for Instagram & TikTok";
const DESCRIPTION = "Generate cute aesthetic bios for Instagram, TikTok, X, Discord and Pinterest, or decorate your own bio with Unicode fonts and frames.";
const SOCIAL = generatorSocial({ card: "aesthetic-bio-maker", title: TITLE, description: DESCRIPTION, alt: "Aesthetic Bio Maker" });

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: PATH, languages: hreflangAlternates(PATH) },
  openGraph: { title: TITLE, description: DESCRIPTION, url: `${SITE_URL}${PATH}`, siteName: "Random Topics", type: "website", images: SOCIAL.images },
  twitter: SOCIAL.twitter,
};

const FAQ = [
  { question: "How do I make a cute aesthetic bio?", answer: "Pick a vibe, choose a platform and copy one of six bios. Add a name if you want a personal line, or shuffle for a new batch." },
  { question: "What is the shortest limit in the maker?", answer: "TikTok has the shortest limit in the tool at 80 characters. Choose TikTok for a short version that also fits the other listed limits." },
  { question: "How do I add line breaks in a bio?", answer: "Write your bio on separate lines here or in a notes app, then paste it into your profile editor. Save and open your public profile to see which breaks were kept." },
  { question: "Can I add a font to my existing bio?", answer: "Open Decorate my text, paste your bio, choose an optional frame and copy a preview. The counter includes the frame and line breaks." },
  { question: "Why do some symbols show up as squares?", answer: "The viewer's device may lack a glyph. Try a simpler output and keep important words, links and contact information in ordinary text." },
];

export default function AestheticBioMakerPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="Aesthetic Bio Maker"
      heading={["Aesthetic Bio", "Maker"]}
      intro="Pick a vibe and platform for six copy-ready bios, or style your own text."
      description={DESCRIPTION}
      updated="2026-12-04"
      faq={FAQ}
      compactHeroOnMobile
      related={[
        { href: "/aesthetic-username-generator", label: "Aesthetic username generator" },
        { href: "/adopt-me-font-generator", label: "Adopt me font generator" },
        { href: "/username-generator", label: "Username generator" },
      ]}
      inShort="Generate cute aesthetic bios for Instagram, TikTok, X, Discord and Pinterest, or decorate your own bio with Unicode fonts and frames."
      content={
        <>
          <SectionTitle>Aesthetic bios ready to copy</SectionTitle>
          <p>Browse {BIOS.length} original bios below. Select and copy a full entry or take the first line for a shorter profile.</p>
          <div className="grid gap-4 sm:grid-cols-2">
            {BIO_VIBES.map(({ id, label }) => (
              <details key={id} className="min-w-0 rounded-xl border border-white/10 p-3" open>
                <summary className="cursor-pointer font-semibold">{label} bios</summary>
                <ul className="mt-2 space-y-2 text-sm">
                  {BIOS.filter((bio) => bio.vibe === id).map((bio) => (
                    <li key={bio.id} className="whitespace-pre-wrap rounded-lg bg-white/5 p-2 [overflow-wrap:anywhere]">{formatBio(bio, 500)}</li>
                  ))}
                </ul>
              </details>
            ))}
          </div>
          <SectionTitle>Bio character limits by platform</SectionTitle>
          <table className="w-full text-left text-sm">
            <thead><tr><th className="p-2">Platform</th><th className="p-2">Character limit</th></tr></thead>
            <tbody>{BIO_PLATFORMS.map(({ id, label, limit }) => <tr key={id} className="border-t border-white/10"><td className="p-2">{label}</td><td className="p-2">{limit}</td></tr>)}</tbody>
          </table>
          <p>The generator keeps the opening line and drops the optional second line when the pair is too long. In Decorate my text, a red counter shows when the styled text exceeds the selected limit. The counter measures Unicode code points, so a combined emoji may count as several characters. Check the count in the destination editor before saving.</p>
          <SectionTitle>How to add line breaks on Instagram and TikTok</SectionTitle>
          <ol className="list-decimal space-y-2 pl-5">
            <li>In Instagram or TikTok, open your profile and choose Edit profile, then Bio.</li>
            <li>Paste a multiline result from the maker. Keep the first line for your name or theme and a second line for what visitors can expect.</li>
            <li>Save and check the public profile. If the editor removes a break, replace it with a short divider like ♡ or · and paste again.</li>
          </ol>
          <SectionTitle>Aesthetic symbols cheat sheet</SectionTitle>
          <ul className="flex flex-wrap gap-3 text-sm">
            {DECORATIONS.filter(({ id }) => id !== "none").map(({ id, label, left, right }) => <li key={id} className="rounded-lg border border-white/10 px-3 py-2">{left}{right} · {label}</li>)}
          </ul>
          <SectionTitle>Short bio examples</SectionTitle>
          <p>For a film account, use “₊˚⊹♡ here for the quiet parts” and put “little moments on film” beneath it. For a simple profile, “· daylight and black coffee” works as one line. For a shared profile, try a single line with both names and put the shared interest below.</p>
          <p>Keep searchable words in plain letters, especially your name, business category and link label. Use one frame or divider to set the mood. A short first line can travel between platforms without much editing.</p>
        </>
      }
    >
      <AestheticBioMaker />
    </GeneratorPageShell>
  );
}
