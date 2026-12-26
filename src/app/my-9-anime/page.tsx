import type { Metadata } from "next";
import Link from "next/link";
import GeneratorPageShell, { SectionTitle, linkClass } from "@/components/generators/GeneratorPageShell";
import NineGridMaker from "@/components/generators/NineGridMaker";
import NineGridTabs from "@/components/generators/NineGridTabs";
import NineGridExamples from "@/components/generators/NineGridExamples";
import EXAMPLES from "@/data/generators/my9Examples.json";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/my-9-anime";
// Old title (rollback, 2026-12-05, 55 chars): "My 9 Anime — Free 3x3 Anime Grid Maker (Instant HD PNG)"
// Old desc  (rollback, 2026-12-05, 147 chars): "Make your My 9 Anime 3x3 grid free with zero signup. Search anime posters, drag to arrange, and export a 1080x1080 HD PNG in seconds. No watermark."
// Old title (rollback, 2026-12-22 Item #2006, 58 chars): "My 9 Anime: Free 3x3 Top 9 Anime Grid Maker, Instant Share"
// Old desc  (rollback, 2026-12-22 Item #2006, 141 chars): "Create your My 9 Anime (my 9 animes) 3x3 top 9 anime grid free. Search posters, drag to rank & export HD PNG or instant share link. No signup."
// Old title (rollback, 2026-12-26 Item #2234, 55 chars): "My 9 Anime Template: Free 3x3 Anime Grid Maker (HD PNG)"
// Old desc  (rollback, 2026-12-26 Item #2234, 146 chars): "Free My 9 Anime 3x3 template: search posters, rank your 9 favorite anime & export HD 1080×1080 PNG or share link. Also try 9 characters—no login."
const TITLE = "Put 9 Anime Characters You Like — 3x3 Anime Grid Maker";
const DESCRIPTION =
  "Make your Put 9 Anime Characters You Like or My 9 Anime 3x3 grid free. Search posters, drag to rank & export HD 1080×1080 PNG—no login, no watermark.";

const SOCIAL = generatorSocial({ card: "my-9-anime", title: TITLE, description: DESCRIPTION, alt: "My 9 Anime template — a 3×3 grid of anime posters" });

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: ["my 9 anime", "my9anime", "my 9 animes", "my 9 anime template", "9 anime that made me", "put 9 characters you like", "favorite anime grid", "3x3 anime grid"],
  alternates: { canonical: PATH, languages: hreflangAlternates(PATH) },
  openGraph: { title: TITLE, description: DESCRIPTION, url: `${SITE_URL}${PATH}`, siteName: "Random Topics", type: "website", images: SOCIAL.images },
  twitter: SOCIAL.twitter,
};

const FAQ = [
  { question: "How do I make my 9 anime grid?", answer: "Search an anime in English or romaji, tap a poster to drop it into the next empty square, and fill all nine. Then press Download PNG or Share image." },
  { question: "Can I also make a 'Put 9 Characters You Like' 3×3 grid?", answer: "Yes — tap the Characters tab above to open the My 9 Characters template and search 100,000+ anime and manga characters, or upload any 9 pictures from your device with zero watermark." },
  { question: "Where do the posters come from?", answer: "Posters come from AniList's public database and load directly in your browser. Nothing is uploaded or stored by us." },
  { question: "Can I rearrange or replace a pick?", answer: "Tap a square and then another to swap them, or drag on a computer. To replace one, tap its square first and choose the new anime, or press × to empty it." },
  { question: "What size is the image?", answer: "1080×1080 pixels by default — the square size Instagram, X and Threads show best. Tick Story size for a 1080×1920 image for Instagram or TikTok stories. There is no watermark." },
  { question: "Can I share the grid as a link?", answer: "Copy link keeps your nine picks in the page address, so anyone who opens it sees the same grid and can download it too. Pictures you upload stay on your device and are not part of the link." },
];

export default function MyNineAnimePage() {
  return (
    <GeneratorPageShell
      locale="en"
      compactHeroOnMobile
      path={PATH}
      name="My 9 Anime"
      heading={["My 9", "Anime"]}
      intro="Pick the 9 anime that made you in this free 3×3 template — search posters, drag to rank & download HD square or story PNG. No signup, no watermark."
      description={DESCRIPTION}
      updated="2026-12-26"
      faq={FAQ}
      related={[{ href: "/my-9-manga", label: "My 9 Manga" }, { href: "/my-9-characters", label: "My 9 Characters" }, { href: "/my-9-shows", label: "My 9 Shows" }, { href: "/my-9-movies", label: "My 9 Movies" }, { href: "/my-9-grid", label: "My 9 grid from your own pictures" }]}
      inShort="Search any anime in English or romaji, tap nine posters into the 3×3 grid, reorder them, and download a 1080×1080 PNG or a story-size image. Posters come from AniList and load straight into your browser; nothing is stored."
      afterTool={<NineGridExamples kind="anime" path={PATH} examples={EXAMPLES.anime} />}
      content={
        <>
          <SectionTitle>What is My 9 Anime?</SectionTitle>
          <p dangerouslySetInnerHTML={{ __html: "<strong>My 9 Anime</strong> is a 3×3 grid of the nine anime that define your taste — a favorite way to introduce yourself on anime Twitter, Threads and Reddit. Pick your nine and the template lines up the posters for you." }} />
          <SectionTitle>Ideas for your grid</SectionTitle>
          <p dangerouslySetInnerHTML={{ __html: "Nine anime that made me · my comfort anime · 9 anime that got me into anime · nine perfect openings · my top 9 anime films · 9 underrated anime." }} />
          <p>
            Want to upload your own images for the <em>put 9 characters you like</em> trend? Use the{" "}
            <Link prefetch={false} href="/my-9-grid" className={linkClass}>My 9 Grid Maker</Link>{" "}
            to arrange any 9 pictures in seconds, or try{" "}
            <Link prefetch={false} href="/my-9-manga" className={linkClass}>My 9 Manga</Link>.
          </p>
        </>
      }
    >
      <NineGridTabs current="anime" />
      <NineGridMaker kind="anime" />
    </GeneratorPageShell>
  );
}
