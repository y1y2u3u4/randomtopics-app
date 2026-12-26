import type { Metadata } from "next";
import Link from "next/link";
import GeneratorPageShell, { SectionTitle, linkClass } from "@/components/generators/GeneratorPageShell";
import AestheticBioMaker from "@/components/generators/AestheticBioMaker";
import { BIO_PLATFORMS, BIO_PRESETS, BIO_VIBES } from "@/lib/generators/aestheticBio";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/aesthetic-bio-maker";
// Old title (rollback, 2026-12-26 Item #2234, 54 chars): "Aesthetic Bio Maker: Copy & Paste IG, TikTok & Discord"
// Old desc  (rollback, 2026-12-26 Item #2234, 153 chars): "Free aesthetic bio maker: build soft, dark, Y2K & kawaii bios with Unicode fonts, symbols & templates for Instagram, TikTok, Discord & X. 1-click copy."
const TITLE = "Aesthetic Bio Maker: Instagram, TikTok Fonts & Symbols";
const DESCRIPTION =
  "Free aesthetic bio maker with cute symbols, Unicode fonts & copy-paste layouts for Instagram, TikTok, Discord & X. One-click copy, no signup.";

const SOCIAL = generatorSocial({
  card: "character-name-generator",
  title: TITLE,
  description: DESCRIPTION,
  alt: "Aesthetic Bio Maker — copy and paste aesthetic bios with fonts and symbols for Instagram, TikTok, Discord and Twitter",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "aesthetic bio maker",
    "aesthetic bio generator",
    "aesthetic bio copy and paste",
    "instagram aesthetic bio",
    "tiktok aesthetic bio",
    "discord aesthetic bio",
    "cute bio symbols",
  ],
  alternates: { canonical: PATH, languages: hreflangAlternates(PATH) },
  openGraph: { title: TITLE, description: DESCRIPTION, url: `${SITE_URL}${PATH}`, siteName: "Random Topics", type: "website", images: SOCIAL.images },
  twitter: SOCIAL.twitter,
};

const FAQ = [
  {
    question: "How do I make an aesthetic bio?",
    answer: "Pick your platform (Instagram, TikTok, Discord or X) to track the exact character limit, choose an aesthetic vibe (Soft, Dark, Y2K, Minimal, Kawaii or Celestial), pick a Unicode font, and fill in your name, interests and status. Tap Copy bio to paste it straight into your profile.",
  },
  {
    question: "What are the bio character limits for Instagram, TikTok, Discord and X?",
    answer: "Instagram allows 150 characters, TikTok allows 80 characters, Discord About Me allows 190 characters, and X (Twitter) allows 160 characters. The live counter in this bio maker turns green when your bio fits and warns you if you go over.",
  },
  {
    question: "Will these aesthetic fonts and symbols work on iPhone and Android?",
    answer: "Yes. Every font and symbol here uses standard Unicode characters rather than custom image fonts, so they render cleanly across iOS, Android, macOS and Windows in Instagram, TikTok, Discord and X.",
  },
  {
    question: "Can I edit the ready-to-copy bio templates?",
    answer: "Yes — tap Edit on any template card to load it into the bio box, swap in your own pronouns, city or hobbies, add extra symbols with one tap, and copy the finished bio.",
  },
  {
    question: "Is the aesthetic bio maker free?",
    answer: "Completely free, no sign-up and no watermarks. Everything runs directly in your browser.",
  },
];

export default function AestheticBioMakerPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="Aesthetic Bio Maker"
      heading={["Aesthetic Bio", "Maker"]}
      intro="Build cute, soft, dark, Y2K or minimal bios with Unicode fonts, aesthetic symbols and live character limits for Instagram, TikTok, Discord and X."
      description={DESCRIPTION}
      updated="2026-12-26"
      faq={FAQ}
      compactHeroOnMobile
      related={[
        { href: "/aesthetic-username-generator", label: "Aesthetic username generator" },
        { href: "/roblox-font-generator", label: "Roblox font generator" },
        { href: "/adopt-me-font-generator", label: "Adopt Me font generator" },
        { href: "/fancy-text-generator", label: "Fancy text generator" },
        { href: "/username-generator", label: "Username generator" },
      ]}
      inShort={
        <>
          An aesthetic bio maker combines clean line breaks, Unicode fonts (Small Caps, Script, Preppy) and minimal symbols like{" "}
          <strong>₊˚⊹♡</strong> or <strong>✦</strong> into a copy-and-paste profile bio. Pick your platform above to stay within Instagram
          (150), TikTok (80), Discord (190) or X (160) character limits.
        </>
      }
      content={
        <>
          <SectionTitle>Bio character limits by platform</SectionTitle>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="text-left text-[var(--text-muted)]">
                  <th className="py-2 pr-3">Platform</th>
                  <th className="py-2 pr-3">Max characters</th>
                  <th className="py-2">Best layout</th>
                </tr>
              </thead>
              <tbody className="[&_td]:py-2 [&_td]:pr-3 [&_tr]:border-t [&_tr]:border-white/10">
                {BIO_PLATFORMS.map((p) => (
                  <tr key={p.id}>
                    <td className="font-semibold text-[var(--text-primary)]">{p.label}</td>
                    <td>{p.limit} chars</td>
                    <td className="text-[var(--text-secondary)]">
                      {p.id === "tiktok"
                        ? "1–2 short lines + 1 symbol"
                        : p.id === "discord"
                          ? "3 lines + custom dividers & status"
                          : "3 short lines (name, vibe, link)"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>Six aesthetic bio vibes</SectionTitle>
          <ul className="list-disc pl-5 space-y-1">
            {BIO_VIBES.map((v) => (
              <li key={v.id}>
                <strong>{v.emoji} {v.label}</strong> — {v.summary}.
              </li>
            ))}
          </ul>

          <SectionTitle>Ready-to-copy aesthetic bio examples</SectionTitle>
          <div className="grid sm:grid-cols-2 gap-3 not-prose text-sm">
            {BIO_PRESETS.slice(0, 6).map((preset) => (
              <div key={preset.id} className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
                <p className="text-[11px] uppercase tracking-wider text-[var(--text-muted)] mb-1">{preset.label}</p>
                <p className="text-[var(--text-primary)] whitespace-pre-line">{preset.text}</p>
              </div>
            ))}
          </div>

          <SectionTitle>Complete your profile aesthetic</SectionTitle>
          <p>
            Need a matching handle first? Try the{" "}
            <Link prefetch={false} href="/aesthetic-username-generator" className={linkClass}>aesthetic username generator</Link>. Want more
            styled Unicode text for display names? Use the{" "}
            <Link prefetch={false} href="/fancy-text-generator" className={linkClass}>fancy text generator</Link>,{" "}
            <Link prefetch={false} href="/roblox-font-generator" className={linkClass}>Roblox font generator</Link>, or{" "}
            <Link prefetch={false} href="/adopt-me-font-generator" className={linkClass}>Adopt Me font generator</Link> for preppy frames and bubble PNGs.
          </p>
        </>
      }
    >
      <AestheticBioMaker />
    </GeneratorPageShell>
  );
}
