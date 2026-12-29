import type { Metadata } from "next";
import Link from "next/link";
import GeneratorPageShell, { SectionTitle } from "@/components/generators/GeneratorPageShell";
import NineGridMaker from "@/components/generators/NineGridMaker";
import NineGridTabs from "@/components/generators/NineGridTabs";
import NineGridExamples from "@/components/generators/NineGridExamples";
import EXAMPLES from "@/data/generators/my9Examples.json";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/my-9-characters";
// Old title (rollback, 2026-12-22 Item #2006, 73 chars): "My 9 Characters Template — Make a 3×3 Grid of Your 9 Favorite Characters"
// Old desc  (rollback, 2026-12-22 Item #2006, 196 chars): "Free My 9 Characters template: search any anime or manga character, pick your 9 favorite characters and download a 1080×1080 3×3 grid or story image. Art from AniList, no signup, no watermark."
const TITLE = "My 9 Characters Template: Free 3x3 Character Grid Maker, No Sign-Up";
const DESCRIPTION =
  "Free My 9 Characters 3×3 template (Put 9 Characters You Like): search 100k+ anime, game or TV uploads, no sign-up, instant HD PNG with no watermark.";

const SOCIAL = generatorSocial({ card: "my-9-characters", title: TITLE, description: DESCRIPTION, alt: "My 9 Characters template — a 3×3 grid" });

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: ["my 9 characters", "my9characters", "put 9 characters you like", "put 9 characters you like template", "my 9 favorite characters", "my 9 characters template", "favorite characters grid", "9 characters that made me", "3x3 characters template"],
  alternates: { canonical: PATH, languages: hreflangAlternates(PATH) },
  openGraph: { title: TITLE, description: DESCRIPTION, url: `${SITE_URL}${PATH}`, siteName: "Random Topics", type: "website", images: SOCIAL.images },
  twitter: SOCIAL.twitter,
};

const FAQ = [
  { question: "How do I make my 9 favorite characters grid?", answer: "Search a character by name, tap their picture to drop it into the next empty square and fill all nine. Then press Download PNG, or Share image on a phone." },
  { question: "How do I use the 'Put 9 Characters You Like' 3×3 template?", answer: "Search any of 100,000+ anime and manga characters directly above—or tap Upload your own picture for TV, movie, cartoon, or video game characters. Drag or tap to swap squares, then export a 1080×1080 PNG or story-size image free with no watermark." },
  { question: "Which characters can I search?", answer: "Characters from anime, manga and manhwa listed on AniList — over 100,000 of them, from Luffy and Gojo to side characters. Each result shows the series they are from." },
  { question: "Can I add characters from games, cartoons or movies?", answer: "Use Upload your own picture for characters outside anime and manga, such as game, Disney or Marvel characters. Uploaded pictures stay on your device." },
  { question: "What size is the image?", answer: "1080×1080 pixels by default. Tick Story size for a 1080×1920 image for Instagram or TikTok stories. There is no watermark." },
  { question: "Can I share the grid as a link?", answer: "Copy link keeps your nine searched picks in the page address, so friends see the same grid. Uploaded pictures are not part of the link." },
];

export default function MyNineCharactersPage() {
  return (
    <GeneratorPageShell
      locale="en"
      compactHeroOnMobile
      path={PATH}
      name="My 9 Characters"
      heading={["My 9", "Characters"]}
      intro="Put 9 characters you like into one 3×3 grid — search 100,000+ anime & manga characters or upload any picture, then download HD PNG. No signup, no watermark."
      description={DESCRIPTION}
      updated="2026-12-22"
      faq={FAQ}
      related={[{ href: "/my-9-anime", label: "My 9 Anime" }, { href: "/my-9-manga", label: "My 9 Manga" }, { href: "/games-that-shaped-me", label: "Games That Shaped Me" }, { href: "/my-9-shows", label: "My 9 Shows" }, { href: "/my-9-grid", label: "My 9 grid from your own pictures" }, { href: "/4-characters-i-like", label: "4 Characters I Like (2×2 with reasons)" }, { href: "/ship-tier-list", label: "Ship Tier List Maker" }]}
      inShort="Search any anime or manga character, tap nine pictures into the 3×3 grid, reorder them, and download a 1080×1080 PNG or a story-size image. Character art and series names come from AniList; upload a picture for characters from games, cartoons or films."
      afterTool={<NineGridExamples kind="characters" path={PATH} examples={EXAMPLES.characters} />}
      content={
        <>
          <SectionTitle>What is My 9 Characters?</SectionTitle>
          <p dangerouslySetInnerHTML={{ __html: "<strong>My 9 Characters</strong> (or “my 9 favorite characters”) is a 3×3 grid of the fictional characters you love most, shared on X, TikTok and Tumblr to show your taste at a glance." }} />
          <SectionTitle>Ideas for your grid</SectionTitle>
          <p>my 9 favorite characters · 9 best villains · my comfort characters · characters I relate to · 9 best-written characters · my favorite duos, split across the grid.</p>
        </>
      }
    >
      <div className="max-w-3xl mx-auto px-4 sm:px-6 mb-3 space-y-2.5 text-center">
        <p className="text-xs sm:text-sm leading-relaxed text-[var(--text-secondary)]">
          Use this free <strong>My 9 Characters</strong> 3×3 template to search 100,000+ anime and manga portraits or upload game, movie, and TV images directly from your device. Swap any two squares, then export a watermark-free 1080×1080 PNG or story image with zero sign-up.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-2" aria-label="Quick 3x3 preset jumps">
          <Link prefetch={false} href="/my-9-anime" className="rounded-full border border-white/15 bg-white/[0.04] px-3 py-1 text-xs font-medium text-[var(--text-secondary)] hover:border-[var(--neon-cyan)]/50 hover:text-[var(--neon-cyan)] whitespace-nowrap">Anime</Link>
          <Link prefetch={false} href="/games-that-shaped-me" className="rounded-full border border-white/15 bg-white/[0.04] px-3 py-1 text-xs font-medium text-[var(--text-secondary)] hover:border-[var(--neon-cyan)]/50 hover:text-[var(--neon-cyan)] whitespace-nowrap">Gaming</Link>
          <Link prefetch={false} href="/my-9-shows" className="rounded-full border border-white/15 bg-white/[0.04] px-3 py-1 text-xs font-medium text-[var(--text-secondary)] hover:border-[var(--neon-cyan)]/50 hover:text-[var(--neon-cyan)] whitespace-nowrap">TV &amp; Movies</Link>
          <Link prefetch={false} href="/my-9-grid" className="rounded-full border border-white/15 bg-white/[0.04] px-3 py-1 text-xs font-medium text-[var(--text-secondary)] hover:border-[var(--neon-cyan)]/50 hover:text-[var(--neon-cyan)] whitespace-nowrap">Custom Upload</Link>
        </div>
      </div>
      <NineGridTabs current="characters" />
      <NineGridMaker kind="characters" />
    </GeneratorPageShell>
  );
}
