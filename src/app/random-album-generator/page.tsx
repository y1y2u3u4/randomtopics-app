import type { Metadata } from "next";
import Link from "next/link";
import GeneratorPageShell, {
  SectionTitle,
  linkClass,
} from "@/components/generators/GeneratorPageShell";
import RandomAlbumGenerator from "@/components/generators/RandomAlbumGenerator";
import { ALBUM_DECADES, ALBUM_GENRES, ALL_ALBUMS } from "@/data/randomAlbums";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/random-album-generator";
const UPDATED = "2026-12-14";
const TITLE = "Random Album Generator — 128 Classic Albums by Decade";
const DESCRIPTION =
  "Discover 128 classic albums (1960s–2020s) across 8 genres. Filter by decade & genre, draw 1 or 3 picks, and track listened albums locally—free.";

const SOCIAL = generatorSocial({
  card: "my-9-albums",
  title: TITLE,
  description: DESCRIPTION,
  alt: "Random Album Generator — discover 128 classic albums from the 1960s to 2020s across 8 genres with a local listening checklist",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "random album generator",
    "random album picker",
    "album of the day generator",
    "classic album discovery tool",
    "100 albums listening challenge",
    "what album should i listen to",
    "random music album generator",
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
    question: "How many classic albums are included in this random album generator?",
    answer: `The curated catalog contains ${ALL_ALBUMS.length} essential records spanning seven decades (${ALBUM_DECADES[0]} through ${ALBUM_DECADES[ALBUM_DECADES.length - 1]}) and ${ALBUM_GENRES.length} major genres: ${ALBUM_GENRES.join(", ")}.`,
  },
  {
    question: "How does the local 'Listened ✓' challenge tracker work?",
    answer: `Tap Mark Listened ✓ on any album card to check it off. Your X / ${ALL_ALBUMS.length} Listened progress bar is saved automatically in your browser's localStorage — no account, no cloud sync required. You can also toggle 'Unlistened only' so future rolls skip albums you already finished.`,
  },
  {
    question: "Can I filter albums by both decade and music genre?",
    answer:
      "Yes. Choose any decade from the 1960s to the 2020s and any of the 8 genres (Rock, Pop, Hip-Hop, Jazz, Electronic, R&B, Indie, Alternative), or leave both on All for a complete cross-era surprise.",
  },
  {
    question: "Can I generate more than one album at a time?",
    answer:
      "Yes. Switch between 1 Album (great for an Album of the Day ritual) and 3 Albums (ideal for a weekend listening queue or road trip), then press Copy List to save or share your picks.",
  },
  {
    question: "How can I share my favorite albums visually after listening?",
    answer:
      "Once you find nine albums you love, open our My 9 Albums 3×3 grid maker to arrange their real cover art into a shareable 1080×1080 PNG, or craft a custom cassette playlist with Mixtape for You.",
  },
  {
    question: "Is this random album picker free without an account?",
    answer:
      "Yes — 100% free, instant, browser-local, and zero signup. Every pick includes release year, genre, artist, and a concise highlight explaining why the record is worth spinning front to back.",
  },
];

export default function RandomAlbumGeneratorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      name="Random Album Generator"
      heading={["Random Album", "Generator"]}
      intro={`Break out of streaming-algorithm loops with ${ALL_ALBUMS.length} hand-picked classic albums from the 1960s to the 2020s. Filter by decade and genre, draw 1 or 3 picks, check off albums you listen to, and copy your listening queue in one click.`}
      description={DESCRIPTION}
      updated={UPDATED}
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          This free random album generator draws from {ALL_ALBUMS.length} essential records spanning the 1960s through
          the 2020s across {ALBUM_GENRES.length} genres ({ALBUM_GENRES.join(", ")}). Filter by decade and genre, pick 1
          or 3 albums at once, mark completed records as <strong>Listened ✓</strong> to track your local{" "}
          <code>X / {ALL_ALBUMS.length}</code> challenge progress, and copy your list in one tap.
        </>
      }
      related={[
        { href: "/my-9-albums", label: "My 9 Albums 3×3 grid maker" },
        { href: "/my-9-songs", label: "My 9 Songs grid" },
        { href: "/random-song-generator", label: "Random song generator" },
        { href: "/my-9-artists", label: "My 9 Artists grid" },
        { href: "/mixtape-for-you", label: "Mixtape for You cassette maker" },
        { href: "/random-movie-generator", label: "Random movie generator" },
        { href: "/random-website-generator", label: "Random website generator" },
        { href: "/band-name-generator", label: "Band name generator" },
        { href: "/", label: "Random Topic Generator" },
      ]}
      content={
        <>
          <SectionTitle>Why spin a random full album instead of a playlist?</SectionTitle>
          <p>
            Streaming recommendations tend to loop the same twenty tracks. Pulling a random full album forces your ears
            into a fresh era or genre — from 1960s Blue Note jazz and 1970s soul masterpieces to 1990s hip-hop staples
            and 2020s indie breakthroughs. Check off each record with <strong>Listened ✓</strong> to turn daily
            commutes or study sessions into a personal {ALL_ALBUMS.length}-album discovery challenge.
          </p>

          <SectionTitle>Catalog breakdown across all 8 genres</SectionTitle>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse" data-album-genres-table>
              <thead>
                <tr className="text-left text-[var(--text-muted)] border-b border-white/10">
                  <th className="py-2 pr-3">Genre</th>
                  <th className="py-2 pr-3">Albums</th>
                  <th className="py-2">Standout Classics Included</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {ALBUM_GENRES.map((g) => {
                  const genreAlbums = ALL_ALBUMS.filter((a) => a.genre === g);
                  const sample = genreAlbums
                    .slice(0, 3)
                    .map((a) => `${a.title} (${a.year})`)
                    .join(", ");
                  return (
                    <tr key={g}>
                      <td className="py-2 pr-3 whitespace-nowrap font-semibold text-[var(--neon-cyan)]">
                        {g}
                      </td>
                      <td className="py-2 pr-3 whitespace-nowrap tabular-nums font-medium text-[var(--text-primary)]">
                        {genreAlbums.length}
                      </td>
                      <td className="py-2">{sample}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <SectionTitle>More music &amp; entertainment discovery tools</SectionTitle>
          <p>
            Ready to show off the records that shaped your taste? Build a crisp 3×3 cover collage with{" "}
            <Link prefetch={false} href="/my-9-albums" className={linkClass}>
              My 9 Albums
            </Link>
            , create a shareable cassette playlist for a friend on{" "}
            <Link prefetch={false} href="/mixtape-for-you" className={linkClass}>
              Mixtape for You
            </Link>
            , name your next garage project with the{" "}
            <Link prefetch={false} href="/band-name-generator" className={linkClass}>
              band name generator
            </Link>
            , or pick tonight&apos;s film on the{" "}
            <Link prefetch={false} href="/random-movie-generator" className={linkClass}>
              random movie generator
            </Link>
            .
          </p>
        </>
      }
    >
      <RandomAlbumGenerator />
    </GeneratorPageShell>
  );
}
