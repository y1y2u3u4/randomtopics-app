/* eslint-disable @next/next/no-html-link-for-pages -- cross-tool links use native <a href> for full-document Mediavine navigation */
import type { Metadata } from "next";
import GeneratorPageShell, {
  SectionTitle,
  linkClass,
} from "@/components/generators/GeneratorPageShell";
import RandomSongGeneratorTool from "@/components/generators/RandomSongGeneratorTool";
import {
  SONGS,
  SONG_DECADES,
  SONG_GENRES,
  SONG_MOODS,
  SONG_WORD_BANKS,
  TAYLOR_SWIFT,
  TAYLOR_SWIFT_ALBUMS,
  decadeLabel,
  decadeOf,
  leadArtist,
} from "@/lib/generators/randomSongs";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";

const PATH = "/random-song-generator";
const UPDATED = "2026-12-30";
const TITLE = "Random Song Generator — Free, No Sign-Up (By Genre & Decade)";
const DESCRIPTION =
  "Free random song generator, no sign-up: pick 1–10 songs by decade, genre, mood or artist, try Taylor Swift mode, and get random words to write a song.";

const TAYLOR_COUNT = SONGS.filter((s) => leadArtist(s) === TAYLOR_SWIFT).length;
const ARTIST_COUNT = new Set(SONGS.map(leadArtist)).size;

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "random song generator",
    "random word generator for songs",
    "random song word generator",
    "random taylor swift song generator",
    "random song picker",
    "song generator random",
    "random song generator by genre",
    "random song generator by decade",
  ],
  robots: { index: true, follow: true },
  alternates: { canonical: PATH, languages: hreflangAlternates(PATH) },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: `${SITE_URL}${PATH}`,
    siteName: "Random Topics",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
  },
};

const FAQ = [
  {
    question: "How does this random song generator pick songs?",
    answer: `It draws from ${SONGS.length} hand-checked, well-known songs by ${ARTIST_COUNT} artists, from the ${decadeLabel(SONG_DECADES[0])} to the ${decadeLabel(SONG_DECADES[SONG_DECADES.length - 1])}. Pick 1, 3, 5 or 10 at once and filter by decade, genre, mood or artist. A song won't repeat until you've seen every song that matches your filters. Everything runs in your browser, with no sign-up.`,
  },
  {
    question: "Can I listen to the songs it picks?",
    answer:
      "Every card has a YouTube button and a Spotify button that open a search for that song and artist in a new tab. We don't host or embed any music, lyrics or album art. We only list the song's title, artist, year, genre and mood.",
  },
  {
    question: "Is there a random Taylor Swift song generator?",
    answer: `Yes. Turn on Taylor Swift mode to pick from ${TAYLOR_COUNT} Taylor Swift songs across ${TAYLOR_SWIFT_ALBUMS.length} albums, from her 2006 debut to The Life of a Showgirl. You can narrow it to one or more eras, such as 1989, folklore or Midnights, and add a mood.`,
  },
  {
    question: "What is the random word generator for songs?",
    answer:
      "Open the Song Words tab to get 4–20 random words for songwriting from four lists we wrote ourselves: imagery, feelings, actions, and places & time. Each roll also gives you three title ideas and a short writing prompt. Copy them in one tap and use them to start a verse or a chorus.",
  },
  {
    question: "Can I share or save my random songs?",
    answer:
      "Yes. Tap Copy list to paste the numbered list into notes, a group chat or a playlist app. Tap Share these songs to send a link that opens the exact same songs for a friend.",
  },
  {
    question: "Is this the same as an AI song generator?",
    answer:
      "No. This tool picks an existing song for you to listen to. It doesn't write or make new music, and it doesn't use AI. If you want to write your own song, the Song Words tab gives you random words and prompts to start from.",
  },
];

const COMPARISON_ROWS: readonly [string, string, string][] = [
  ["Songs per click", "1, 3, 5 or 10, with no repeats", "Usually 1 at a time"],
  ["Filters", "Decade + genre + mood + artist", "One genre or decade dropdown"],
  ["Taylor Swift mode", `${TAYLOR_COUNT} songs, filter by album/era`, "Separate single-artist sites"],
  ["Songwriting words", "Words + title ideas + a prompt", "Separate word generator"],
  ["Listen", "YouTube + Spotify search on every card", "One embedded player or none"],
  ["Share", "Copy list + a link to the same songs", "Screenshot it yourself"],
];

const SAMPLE_ROWS = SONG_DECADES.map((d) => SONGS.find((s) => decadeOf(s.year) === d && !s.album)!).filter(Boolean);

export default function RandomSongGeneratorPage() {
  return (
    <GeneratorPageShell
      locale="en"
      path={PATH}
      schemaType="SoftwareApplication"
      name="Random Song Generator"
      heading={["Random Song Generator", "— Free, No Sign-Up"]}
      intro={`Pick 1–10 random songs from ${SONGS.length} well-known hits, filtered by decade, genre, mood or artist. Try Taylor Swift mode, or switch to Song Words for random words to write your own song.`}
      description={DESCRIPTION}
      updated={UPDATED}
      faq={FAQ}
      compactHeroOnMobile
      inShort={
        <>
          This <strong>free random song generator</strong> picks <strong>1–10 songs at a time</strong> from{" "}
          <strong>{SONGS.length} well-known songs</strong> by {ARTIST_COUNT} artists, from the 1960s to today.
          Filter by <strong>decade, {SONG_GENRES.length} genres, {SONG_MOODS.length} moods or artist</strong>. Every
          card has YouTube and Spotify search links. There&apos;s a <strong>Taylor Swift mode</strong> with every
          album era, and a <strong>Song Words</strong> tab for songwriters. No sign-up, and no AI.
        </>
      }
      related={[
        { href: "/random-album-generator", label: "Random album generator" },
        { href: "/my-9-songs", label: "My 9 Songs grid" },
        { href: "/mixtape-for-you", label: "Mixtape for you" },
        { href: "/band-name-generator", label: "Band name generator" },
        { href: "/random-movie-generator", label: "Random movie generator" },
        { href: "/random-word-generator", label: "Random word generator" },
        { href: "/wheel-of-names", label: "Wheel of names" },
      ]}
      content={
        <div className="space-y-6 text-slate-200">
          <SectionTitle>One song from every decade</SectionTitle>
          <p>A taste of what&apos;s in the pool. Each card shows the facts only: title, artist, year, genre and mood.</p>
          <div className="overflow-x-auto">
            <table className="w-full text-xs sm:text-sm border-collapse text-left">
              <thead>
                <tr className="border-b border-white/20 text-[#eef2ff]">
                  <th scope="col" className="py-2 pr-3">Decade</th>
                  <th scope="col" className="py-2 pr-3">Song</th>
                  <th scope="col" className="py-2 pr-3">Artist</th>
                  <th scope="col" className="py-2">Genre</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {SAMPLE_ROWS.map((s) => (
                  <tr key={s.id}>
                    <td className="py-2.5 pr-3 font-mono tabular-nums text-cyan-200 whitespace-nowrap">{decadeLabel(decadeOf(s.year))}</td>
                    <td className="py-2.5 pr-3 font-semibold text-[#eef2ff]">{s.title}</td>
                    <td className="py-2.5 pr-3 text-slate-300">{s.artist}</td>
                    <td className="py-2.5 text-slate-300 whitespace-nowrap">{SONG_GENRES.find((g) => g.id === s.genre)?.label}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>How many songs in each genre</SectionTitle>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {SONG_GENRES.map((g) => (
              <div key={g.id} className="rounded-xl border border-white/12 bg-slate-950/80 p-3.5">
                <p className="text-sm font-extrabold text-[#eef2ff]">
                  {g.emoji} {g.label}{" "}
                  <span className="ml-1 font-mono text-xs font-bold tabular-nums text-cyan-200">
                    · {SONGS.filter((s) => s.genre === g.id).length}
                  </span>
                </p>
              </div>
            ))}
          </div>

          <SectionTitle>Ways to use a random song</SectionTitle>
          <ul className="list-disc pl-5 space-y-1.5">
            <li><strong>Get out of a music rut:</strong> pick 5 songs from a decade you never listen to and play them on the way to work.</li>
            <li><strong>Party and car games:</strong> pick one song, play the first 5 seconds, and see who can name it first.</li>
            <li><strong>Taylor Swift nights:</strong> turn on Taylor Swift mode, choose two eras, and let the generator set the next song.</li>
            <li><strong>Songwriting warm-up:</strong> in Song Words, get 8 words and use at least three in a 4-line verse in 10 minutes.</li>
            <li><strong>Music class:</strong> pick one song per decade and talk about how pop changed from the {decadeLabel(SONG_DECADES[0])} to now.</li>
          </ul>

          <SectionTitle>The Song Words lists</SectionTitle>
          <p>
            We wrote these word lists ourselves. They aren&apos;t taken from any song or lyrics. There are{" "}
            {SONG_WORD_BANKS.map((b, i) => (
              <span key={b.id}>
                {i > 0 ? (i === SONG_WORD_BANKS.length - 1 ? " and " : ", ") : ""}
                {b.words.length} {b.label.toLowerCase()} words
              </span>
            ))}
            .
          </p>

          <SectionTitle>How this compares with other random song pickers</SectionTitle>
          <div className="overflow-x-auto">
            <table className="w-full text-xs sm:text-sm border-collapse text-left">
              <thead>
                <tr className="border-b border-white/20 text-[#eef2ff]">
                  <th scope="col" className="py-2 pr-3">Feature</th>
                  <th scope="col" className="py-2 pr-3">This generator</th>
                  <th scope="col" className="py-2">Typical random song sites</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {COMPARISON_ROWS.map(([cap, ours, basic]) => (
                  <tr key={cap}>
                    <td className="py-2.5 pr-3 font-semibold text-[#eef2ff] whitespace-nowrap">{cap}</td>
                    <td className="py-2.5 pr-3 font-medium text-cyan-200">{ours}</td>
                    <td className="py-2.5 text-slate-300">{basic}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>More music tools</SectionTitle>
          <p>
            Want a whole record? Try the{" "}
            <a href="/random-album-generator" className={linkClass}>random album generator</a>. Show off your
            favorites with a{" "}
            <a href="/my-9-songs" className={linkClass}>My 9 Songs grid</a>, make a{" "}
            <a href="/mixtape-for-you" className={linkClass}>mixtape for a friend</a>, or name your band with the{" "}
            <a href="/band-name-generator" className={linkClass}>band name generator</a>.
          </p>
        </div>
      }
    >
      <RandomSongGeneratorTool />
    </GeneratorPageShell>
  );
}
