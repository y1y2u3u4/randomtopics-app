import type { Metadata } from "next";
import GeneratorPageShell, { SectionTitle } from "@/components/generators/GeneratorPageShell";
import NineGridMaker from "@/components/generators/NineGridMaker";
import NineGridTabs from "@/components/generators/NineGridTabs";
import NineGridExamples from "@/components/generators/NineGridExamples";
import EXAMPLES from "@/data/generators/my9Examples.json";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/my-9-manga";
// Old title (rollback, 2026-12-14, 56 chars): "My 9 Manga Template (#my9manga): Free 3x3 Maker (HD PNG)"
// Old desc  (rollback, 2026-12-14, 144 chars): "Free My 9 Manga (#my9manga) 3x3 template: search manga, manhwa & manhua covers, rank your 9 & export HD PNG with no watermark. Instant, no login."
const TITLE = "My 9 Manga Grid Maker — Free 3x3 Manga Chart Generator";
const DESCRIPTION =
  "Free My 9 Manga (#my9manga) 3x3 grid & chart maker: 1-click cover search for manga & manhwa, export HD PNG share images. No watermark, no login.";

const SOCIAL = generatorSocial({ card: "my-9-manga", title: TITLE, description: DESCRIPTION, alt: "My 9 Manga template — a 3×3 grid" });

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: ["my 9 manga", "my9manga", "my 9 manga template", "my 9 favorite manga", "9 manga that made me", "manhwa grid", "3x3 manga grid"],
  alternates: { canonical: PATH, languages: hreflangAlternates(PATH) },
  openGraph: { title: TITLE, description: DESCRIPTION, url: `${SITE_URL}${PATH}`, siteName: "Random Topics", type: "website", images: SOCIAL.images },
  twitter: SOCIAL.twitter,
};

const FAQ = [
  { question: "How do I make my 9 manga grid?", answer: "Search a title in English or romaji, tap a cover to drop it into the next empty square and fill all nine. Then press Download PNG, or Share image on a phone." },
  { question: "Does it include manhwa and webtoons?", answer: "Yes. The search covers manga, Korean manhwa, Chinese manhua, webtoons and light novels listed on AniList, so Solo Leveling and Tower of God show up next to One Piece." },
  { question: "Why does my manga show its English title?", answer: "The grid uses the official English title when there is one and the romaji title otherwise. Edit the grid title or turn captions off if you prefer." },
  { question: "What size is the image?", answer: "1080×1080 pixels by default. Tick Story size for a 1080×1920 image for Instagram or TikTok stories. There is no watermark." },
  { question: "Is this a my9manga template?", answer: "Yes. “my9manga”, “my 9 manga” and “my nine manga” are the same 3×3 trend. Search your nine manga, tap the covers into the grid and download the PNG — free, no signup, no watermark." },
  { question: "Is there a My 9 Anime version?", answer: "Yes — My 9 Anime uses the same maker with anime posters, and My 9 Characters lets you pick favorite characters instead of series." },
];

export default function MyNineMangaPage() {
  return (
    <GeneratorPageShell
      locale="en"
      compactHeroOnMobile
      path={PATH}
      name="My 9 Manga"
      heading={["My 9 Manga Grid Maker:", "Free 3x3 Manga Chart"]}
      intro="Build your 3x3 manga chart in seconds: 1-click search for manga, manhwa & manhua covers, rank your 9, and export an HD PNG share image. Free, no login, no watermark."
      description={DESCRIPTION}
      updated="2026-12-14"
      faq={FAQ}
      related={[
        { href: "/my-9-anime", label: "My 9 Anime" },
        { href: "/my-9-characters", label: "My 9 Characters" },
        { href: "/my-9-books", label: "My 9 Books" },
        { href: "/games-that-shaped-me", label: "Games That Shaped Me" },
        { href: "/my-9-grid", label: "My 9 grid from your own pictures" },
        { href: "/wheel-of-names", label: "Wheel of names" },
        { href: "/question-of-the-day", label: "Question of the Day" },
        { href: "/scattergories-list-generator", label: "Scattergories list generator" },
      ]}
      inShort="Search any manga, manhwa or manhua, tap nine covers into the 3×3 grid, reorder them, and download a 1080×1080 PNG or a story-size image. Covers come from AniList's database; adult titles are filtered out."
      afterTool={<NineGridExamples kind="manga" path={PATH} examples={EXAMPLES.manga} />}
      content={
        <>
          <SectionTitle>What is My 9 Manga?</SectionTitle>
          <p dangerouslySetInnerHTML={{ __html: "<strong>My 9 Manga</strong> is a 3×3 grid of the nine manga that shaped your taste, popular on X, TikTok and Reddit. Pick your nine and the template turns the covers into one shareable image." }} />
          <SectionTitle>My9Manga template: 3×3 manga grid</SectionTitle>
          <p>People write it as one word — <strong>#my9manga</strong> — when they post the grid on X, TikTok and Threads. This page is a free my9manga template: search nine manga, manhwa or manhua, drop the covers into the 3×3 grid in any order, and download a square or story-size image ready to post with the hashtag.</p>
          <SectionTitle>Ideas for your grid</SectionTitle>
          <p>9 manga that made me · my favorite manhwa · 9 manga I&apos;d recommend to a beginner · best manga endings · my comfort shoujo · 9 manga that deserve an anime.</p>
        </>
      }
    >
      <NineGridTabs current="manga" />
      <NineGridMaker kind="manga" />
    </GeneratorPageShell>
  );
}
