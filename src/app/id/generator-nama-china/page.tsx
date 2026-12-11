import type { Metadata } from "next";
import Link from "next/link";
import GeneratorPageShell, { SectionTitle, linkClass } from "@/components/generators/GeneratorPageShell";
import ChineseNameGenerator from "@/components/generators/ChineseNameGenerator";
import { CN_CHARACTERS, CN_SURNAMES, INDONESIAN_CHINESE_SURNAMES } from "@/lib/generators/chinese";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/id/generator-nama-china";
const EN_PATH = "/chinese-name-generator";
const TITLE = "Generator Nama China: Nama Mandarin + Pinyin, Arti & Cara Baca";
const DESCRIPTION =
  "Buat nama China (Mandarin) dari namamu sendiri lengkap dengan aksara Hanzi, Pinyin bernada, arti setiap huruf, suara cara baca & kartu gambar gratis.";

const SOCIAL = generatorSocial({
  card: "chinese-name-generator",
  title: TITLE,
  description: DESCRIPTION,
  alt: "Generator Nama China — Hanzi, Pinyin bernada dan arti nama Mandarin",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "generator nama china",
    "nama china",
    "nama cina",
    "nama mandarin dan artinya",
    "generator nama mandarin",
    "marga tionghoa indonesia",
  ],
  alternates: { canonical: PATH, languages: hreflangAlternates(EN_PATH) },
  openGraph: { title: TITLE, description: DESCRIPTION, url: `${SITE_URL}${PATH}`, siteName: "Random Topics", type: "website", images: SOCIAL.images },
  twitter: SOCIAL.twitter,
};

const FAQ = [
  {
    question: "Bagaimana cara kerja generator nama China ini?",
    answer: `Alat ini memadukan salah satu dari ${CN_SURNAMES.length} marga Tionghoa umum (atau marga Hokkien/Indonesia yang kamu tulis) dengan 1–2 aksara pilihan dari ${CN_CHARACTERS.length}+ huruf Hanzi bermakna positif. Huruf depan nama dipilih agar bunyinya dekat dengan huruf awal namamu.`,
  },
  {
    question: "Apakah nama China dan nama Cina itu sama?",
    answer: "Ya, keduanya merujuk pada nama berbahasa Mandarin yang ditulis dengan aksara Hanzi dan dibaca memakai Pinyin. Di Indonesia banyak orang mencari dengan kata nama China, nama Cina, atau nama Mandarin — semuanya bisa dibuat langsung di halaman ini.",
  },
  {
    question: "Apakah marga Hokkien atau nama Indonesia seperti Tan, Lim, atau Wijaya bisa dipakai?",
    answer: "Bisa. Tulis saja marga Hokkien (Tan, Lim, Ong, Oei, Kwee, Tjoa, Tio) atau nama belakang Indonesia seperti Salim, Widjaja, Gunawan, atau Kurniawan di kolom marga, lalu generator akan otomatis memakai aksara Hanzi yang sesuai.",
  },
  {
    question: "Mengapa nama yang sama selalu menghasilkan nama Mandarin yang sama?",
    answer: "Generator memakai sistem acak deterministik dari kombinasi nama depan, marga, jenis kelamin, dan hitungan acak. Jadi kalau kamu mengetik data yang sama lagi, hasilnya tetap konsisten — klik Acak lagi bila ingin mencoba variasi lain.",
  },
  {
    question: "Bagaimana cara mendengar pelafalan nama Mandarin saya?",
    answer: "Setelah nama muncul, tekan tombol Dengar bacaan untuk memutar suara Mandarin (zh-CN) langsung dari browser. Jika perangkatmu belum memiliki suara Mandarin, tanda nada pada Pinyin tetap membantu cara bacanya.",
  },
];

export default function GeneratorNamaChinaPage() {
  return (
    <GeneratorPageShell
      locale="id"
      path={PATH}
      name="Generator Nama China"
      heading={["Generator Nama", "China"]}
      intro="Ubah namamu menjadi nama China (Mandarin) lengkap dengan aksara Hanzi, Pinyin bernada, arti tiap huruf, suara cara baca, dan kartu gambar siap unduh. Gratis tanpa daftar."
      description={DESCRIPTION}
      hero={{ src: "/generators/hero/chinese.webp", alt: "Ilustrasi kaligrafi Hanzi dan lampion merah untuk generator nama China" }}
      updated="2026-12-12"
      faq={FAQ}
      related={[
        { href: "/id/generator-nama-jepang", label: "Generator Nama Jepang" },
        { href: "/id/generator-nama-korea", label: "Generator Nama Korea" },
        { href: "/chinese-name-generator", label: "Chinese Name Generator (English)" },
      ]}
      content={
        <>
          <SectionTitle>Struktur nama China (Mandarin) dan artinya</SectionTitle>
          <p>
            Dalam tradisi Tionghoa, <strong>nama China</strong> (sering juga disebut <strong>nama Cina</strong> atau nama Mandarin) selalu meletakkan
            marga (<strong>姓 xìng</strong>) di depan, lalu diikuti satu atau dua aksara nama depan (<strong>名 míng</strong>). Misalnya,{" "}
            <strong>Chén Měilíng (陈美玲)</strong> berarti Měilíng dari marga Chén.
          </p>
          <ul className="list-disc pl-5 space-y-1">
            <li><strong>Hanzi bermakna baik</strong> — semua {CN_CHARACTERS.length}+ aksara di bank kata kami adalah huruf umum dengan arti positif, tanpa aksara langka atau bermakna buruk.</li>
            <li><strong>Pinyin bernada</strong> — tanda nada (seperti ā, á, ǎ, à) membantu melafalkan nama Mandarin dengan tepat.</li>
            <li><strong>Siap dibagikan</strong> — tekan Unduh gambar untuk menyimpan kartu PNG 1080×1350 berisi Hanzi, Pinyin, dan artinya.</li>
          </ul>
          <p>
            Ingin mencoba nama dari budaya Asia Timur lain? Coba juga{" "}
            <Link prefetch={false} href="/id/generator-nama-jepang" className={linkClass}>Generator Nama Jepang</Link> dan{" "}
            <Link prefetch={false} href="/id/generator-nama-korea" className={linkClass}>Generator Nama Korea</Link>.
          </p>

          <SectionTitle>Tabel marga Tionghoa Indonesia (Hokkien → Mandarin)</SectionTitle>
          <p>
            Banyak keluarga Tionghoa di Indonesia memakai ejaan Hokkien atau nama keluarga Indonesia. Kamu bisa mengetik ejaan di bawah ini pada kolom
            marga untuk otomatis mendapatkan aksara Hanzi yang tepat:
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-white/10 text-[var(--text-primary)]">
                  <th className="py-2 pr-3 font-semibold">Marga (Hokkien)</th>
                  <th className="py-2 pr-3 font-semibold">汉字</th>
                  <th className="py-2 pr-3 font-semibold">Pinyin</th>
                  <th className="py-2 font-semibold">Nama Indonesia yang umum (contoh)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {INDONESIAN_CHINESE_SURNAMES.map((row) => (
                  <tr key={row.hanzi}>
                    <td className="py-2 pr-3 text-[var(--text-primary)]">{row.marga}</td>
                    <td className="py-2 pr-3 font-semibold text-[var(--neon-cyan)]" lang="zh-Hans">{row.hanzi}</td>
                    <td className="py-2 pr-3">{row.pinyin}</td>
                    <td className="py-2">{row.indonesianExamples}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-[var(--text-muted)]">
            Nama Indonesia di kolom terakhir hanya contoh yang sering dijumpai, bukan aturan pasti.
          </p>
        </>
      }
    >
      <ChineseNameGenerator locale="id" />
    </GeneratorPageShell>
  );
}
