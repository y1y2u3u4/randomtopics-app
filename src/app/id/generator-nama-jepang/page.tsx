import type { Metadata } from "next";
import Link from "next/link";
import GeneratorPageShell, { SectionTitle, linkClass } from "@/components/generators/GeneratorPageShell";
import JapaneseNameGenerator from "@/components/generators/JapaneseNameGenerator";
import { JP_FAMILY, JP_GIVEN } from "@/lib/generators/japanese";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/id/generator-nama-jepang";
const EN_PATH = "/japanese-name-generator";
const TITLE = "Generator Nama Jepang: Kanji, Hiragana, Romaji & Artinya";
const DESCRIPTION =
  "Buat nama Jepang laki-laki, perempuan & netral lengkap dengan huruf Kanji, bacaan Hiragana, Romaji, arti kanji, suara cara baca & kartu gambar gratis.";

const SOCIAL = generatorSocial({
  card: "japanese-name-generator",
  title: TITLE,
  description: DESCRIPTION,
  alt: "Generator Nama Jepang — bunga sakura, gerbang torii dan Gunung Fuji",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "generator nama jepang",
    "nama jepang",
    "nama jepang dan artinya",
    "nama jepang laki laki",
    "nama jepang perempuan",
    "marga jepang",
  ],
  alternates: { canonical: PATH, languages: hreflangAlternates(EN_PATH) },
  openGraph: { title: TITLE, description: DESCRIPTION, url: `${SITE_URL}${PATH}`, siteName: "Random Topics", type: "website", images: SOCIAL.images },
  twitter: SOCIAL.twitter,
};

const POPULAR_BOYS = JP_GIVEN.filter((g) => g.gender === "male").slice(0, 5);
const POPULAR_GIRLS = JP_GIVEN.filter((g) => g.gender === "female").slice(0, 5);
const POPULAR_2025 = [
  ...POPULAR_BOYS.map((g) => ({ ...g, genderLabel: "Laki-laki" })),
  ...POPULAR_GIRLS.map((g) => ({ ...g, genderLabel: "Perempuan" })),
];

const FAQ = [
  {
    question: "Apakah nama Jepang di generator ini asli dipakai di Jepang?",
    answer: `Ya. Semua ${JP_GIVEN.length}+ nama depan dan ${JP_FAMILY.length}+ marga di bank data kami adalah nama Jepang asli, mulai dari nama modern yang populer seperti Haruto, Sota, dan Yui hingga marga klasik seperti Sato, Suzuki, dan Tanaka, lengkap dengan satu ejaan Kanji umum dan Hiragana.`,
  },
  {
    question: "Apakah bisa memilih nama Jepang laki-laki, perempuan, atau netral saja?",
    answer: "Bisa. Pilih filter Laki-laki, Perempuan, atau Netral sebelum menekan tombol Buat nama. Nama netral seperti Hikaru, Makoto, atau Ren cocok dipakai untuk karakter fiksi maupun nama pena.",
  },
  {
    question: "Bagaimana urutan penulisan nama Jepang yang benar?",
    answer: "Di Jepang, marga (nama keluarga) selalu ditulis di depan lalu diikuti nama depan — misalnya Tanaka Haruto. Di luar Jepang sering dibalik menjadi Haruto Tanaka. Gunakan filter Urutan nama untuk memilih gaya yang kamu mau.",
  },
  {
    question: "Bisakah saya mendengar cara baca nama Jepangnya?",
    answer: "Ya. Tekan tombol Dengar bacaan di bawah setiap hasil untuk memutar pelafalan Hiragana dengan suara Jepang (ja-JP) langsung dari browser, lalu tekan Unduh gambar jika ingin menyimpan kartu PNG untuk dibagikan.",
  },
  {
    question: "Mengapa satu nama Jepang bisa punya beberapa Kanji berbeda?",
    answer: "Orang tua di Jepang memilih bunyi dan huruf Kanji secara terpisah, sehingga bunyi seperti Haruto dapat ditulis dengan beberapa kombinasi Kanji yang masing-masing membawa arti berbeda. Generator ini menampilkan satu penulisan Kanji yang lazim beserta artinya.",
  },
];

export default function GeneratorNamaJepangPage() {
  return (
    <GeneratorPageShell
      locale="id"
      path={PATH}
      name="Generator Nama Jepang"
      heading={["Generator Nama", "Jepang"]}
      intro={`Buat nama Jepang asli dalam sekali klik: ${JP_GIVEN.length}+ nama depan laki-laki, perempuan, dan netral serta ${JP_FAMILY.length}+ marga lengkap dengan Kanji, Hiragana, Romaji, arti, dan suara cara baca.`}
      description={DESCRIPTION}
      hero={{ src: "/generators/hero/japanese.webp", alt: "Ilustrasi bunga sakura, gerbang torii merah, dan Gunung Fuji" }}
      updated="2026-12-12"
      faq={FAQ}
      related={[
        { href: "/id/generator-nama-china", label: "Generator Nama China" },
        { href: "/id/generator-nama-korea", label: "Generator Nama Korea" },
        { href: "/japanese-name-generator", label: "Japanese Name Generator (English)" },
      ]}
      content={
        <>
          <SectionTitle>Cara kerja nama Jepang</SectionTitle>
          <p>
            Setiap <strong>nama Jepang</strong> terdiri dari marga keluarga (<em>myōji</em>) dan nama pemberian (<em>shita no namae</em>). Di Jepang,
            marga selalu diletakkan di depan, sedangkan dalam anime atau terjemahan internasional kadang dibalik mengikuti urutan Barat.
          </p>
          <ul className="list-disc pl-5 space-y-1">
            <li><strong>Kanji membawa arti</strong> — setiap aksara punya makna tersendiri, misalnya 陽 (matahari), 翔 (terbang tinggi), atau 花 (bunga).</li>
            <li><strong>Hiragana menunjukkan cara baca</strong> — karena satu Kanji bisa dibaca beberapa cara, Hiragana memastikan pelafalan yang tepat.</li>
            <li><strong>Marga sering merujuk alam atau tempat</strong> — seperti Tanaka (tengah sawah), Yamamoto (kaki gunung), dan Sato.</li>
          </ul>
          <p>
            Sedang mencari inspirasi nama Asia Timur lainnya? Coba juga{" "}
            <Link prefetch={false} href="/id/generator-nama-china" className={linkClass}>Generator Nama China</Link> atau{" "}
            <Link prefetch={false} href="/id/generator-nama-korea" className={linkClass}>Generator Nama Korea</Link>.
          </p>

          <SectionTitle>10 nama Jepang populer 2025 dan artinya</SectionTitle>
          <p>
            Berikut contoh 10 nama Jepang populer (terinspirasi daftar tren nama bayi gaya survei Meiji Yasuda) dari bank data generator kami, lengkap
            dengan Kanji, bacaan Hiragana, dan maknanya:
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-white/10 text-[var(--text-primary)]">
                  <th className="py-2 pr-3 font-semibold">Romaji</th>
                  <th className="py-2 pr-3 font-semibold">Kanji</th>
                  <th className="py-2 pr-3 font-semibold">Hiragana</th>
                  <th className="py-2 pr-3 font-semibold">Kategori</th>
                  <th className="py-2 font-semibold">Arti Kanji</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {POPULAR_2025.map((item) => (
                  <tr key={`${item.romaji}-${item.gender}`}>
                    <td className="py-2 pr-3 font-medium text-[var(--text-primary)]">{item.romaji}</td>
                    <td className="py-2 pr-3 text-[var(--neon-cyan)]" lang="ja">{item.kanji}</td>
                    <td className="py-2 pr-3" lang="ja">{item.kana}</td>
                    <td className="py-2 pr-3">{item.genderLabel}</td>
                    <td className="py-2">{item.meaning}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      }
    >
      <JapaneseNameGenerator locale="id" />
    </GeneratorPageShell>
  );
}
