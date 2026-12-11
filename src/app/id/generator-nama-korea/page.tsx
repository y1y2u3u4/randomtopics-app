import type { Metadata } from "next";
import Link from "next/link";
import GeneratorPageShell, { SectionTitle, linkClass } from "@/components/generators/GeneratorPageShell";
import KoreanNameGenerator from "@/components/generators/KoreanNameGenerator";
import { KO_GIVEN, KO_MEANING_TAGS, KO_SURNAMES } from "@/lib/generators/korean";
import { SITE_URL, hreflangAlternates } from "@/i18n/config";
import { generatorSocial } from "@/lib/generatorSocial";

const PATH = "/id/generator-nama-korea";
const EN_PATH = "/korean-name-generator";
const TITLE = "Generator Nama Korea: Hangul, Romanisasi & Arti Nama";
const DESCRIPTION =
  "Buat nama Korea asli (acak atau dari namamu sendiri) lengkap dengan Hangul, romanisasi, arti nama, suara cara baca Korea & kartu gambar PNG gratis.";

const SOCIAL = generatorSocial({
  card: "korean-name-generator",
  title: TITLE,
  description: DESCRIPTION,
  alt: "Generator Nama Korea — Hangul, romanisasi dan arti nama Korea",
});

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "generator nama korea",
    "nama korea",
    "nama korea dan artinya",
    "nama korea perempuan",
    "nama korea laki laki",
    "marga korea",
  ],
  alternates: { canonical: PATH, languages: hreflangAlternates(EN_PATH) },
  openGraph: { title: TITLE, description: DESCRIPTION, url: `${SITE_URL}${PATH}`, siteName: "Random Topics", type: "website", images: SOCIAL.images },
  twitter: SOCIAL.twitter,
};

const SURNAME_SHARE_ROWS = KO_SURNAMES.filter((s) => typeof s.share_pct === "number");

const FAQ = [
  {
    question: "Apakah nama Korea di generator ini benar-benar dipakai di Korea?",
    answer: `Ya. Semua hasil memakai ${KO_SURNAMES.length} marga Korea asli dan ${KO_GIVEN.length}+ nama depan Korea modern yang umum dipakai seperti Min-jun (민준), Seo-yeon (서연), dan Ji-woo (지우), lengkap dengan Hangul, romanisasi, dan artinya.`,
  },
  {
    question: "Bisakah saya mengubah nama sendiri menjadi nama Korea?",
    answer: "Bisa. Pilih tab 'Dari namamu', ketik namamu, lalu pilih jenis kelamin atau arti yang diinginkan. Nama dan filter yang sama akan selalu menghasilkan nama Korea yang sama secara konsisten.",
  },
  {
    question: "Kenapa marga Kim, Lee, dan Park paling sering ditemui?",
    answer: "Menurut data sensus Badan Statistik Korea (Statistics Korea 2015), tiga marga teratas — Kim (21,5%), Lee (14,7%), dan Park (8,4%) — mencakup hampir 45% penduduk Korea Selatan.",
  },
  {
    question: "Bagaimana cara mendengar pelafalan Hangul nama Korea saya?",
    answer: "Klik tombol Dengar bacaan di bawah nama yang muncul untuk memutar pelafalan bahasa Korea (ko-KR) langsung dari browser, lalu klik Unduh gambar jika ingin menyimpan kartu PNG 1080×1350.",
  },
  {
    question: "Apakah semua nama Korea punya huruf Hanja?",
    answer: "Tidak selalu. Banyak nama tradisional Korea berasal dari aksara Hanja, tetapi nama asli bahasa Korea seperti Ha-neul (하늘, langit), Ba-da (바다, laut), dan Da-on (다온, segala kebaikan) tidak memakai Hanja dan hanya ditulis dalam Hangul.",
  },
];

export default function GeneratorNamaKoreaPage() {
  return (
    <GeneratorPageShell
      locale="id"
      path={PATH}
      name="Generator Nama Korea"
      heading={["Generator Nama", "Korea"]}
      intro={`Buat nama Korea acak atau ubah namamu sendiri jadi nama Korea — ${KO_GIVEN.length}+ nama depan asli dan ${KO_SURNAMES.length} marga lengkap dengan Hangul, romanisasi, arti, suara cara baca, dan kartu gambar.`}
      description={DESCRIPTION}
      hero={{ src: "/generators/hero/korean.webp", alt: "Ilustrasi atap hanok tradisional dan kaligrafi Hangul Korea" }}
      updated="2026-12-12"
      faq={FAQ}
      related={[
        { href: "/id/generator-nama-china", label: "Generator Nama China" },
        { href: "/id/generator-nama-jepang", label: "Generator Nama Jepang" },
        { href: "/korean-name-generator", label: "Korean Name Generator (English)" },
      ]}
      content={
        <>
          <SectionTitle>Persentase marga Korea paling umum</SectionTitle>
          <p>
            Dalam <strong>nama Korea</strong>, marga selalu ditulis di depan diikuti nama depan dua suku kata (contoh: <strong>김민준 Kim Min-jun</strong>).
            Berikut porsi marga paling umum berdasarkan data sensus Statistics Korea (2015):
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-white/10 text-[var(--text-primary)]">
                  <th className="py-2 pr-3 font-semibold">Hangul</th>
                  <th className="py-2 pr-3 font-semibold">Romanisasi</th>
                  <th className="py-2 pr-3 font-semibold">Hanja</th>
                  <th className="py-2 pr-3 font-semibold">Persentase</th>
                  <th className="py-2 font-semibold">Arti</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {SURNAME_SHARE_ROWS.map((s) => (
                  <tr key={s.hangul}>
                    <td className="py-2 pr-3 font-semibold text-[var(--neon-cyan)]" lang="ko">{s.hangul}</td>
                    <td className="py-2 pr-3 text-[var(--text-primary)]">{s.rr}</td>
                    <td className="py-2 pr-3">{s.hanja}</td>
                    <td className="py-2 pr-3">{s.share_pct}%</td>
                    <td className="py-2">{s.meaning_id}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SectionTitle>Nama Korea berdasarkan arti</SectionTitle>
          <p>
            Gunakan tombol filter arti di generator di atas untuk menyaring nama sesuai makna yang kamu cari — misalnya kuat, cantik, bijak, atau cahaya:
          </p>
          <ul className="list-disc pl-5 space-y-1">
            {KO_MEANING_TAGS.map((tag) => {
              const examples = KO_GIVEN.filter((g) => g.tags.includes(tag.id))
                .slice(0, 4)
                .map((g) => `${g.rr} (${g.hangul})`)
                .join(", ");
              return (
                <li key={tag.id}>
                  <strong className="text-[var(--text-primary)]">{tag.idLabel}:</strong> {examples}
                </li>
              );
            })}
          </ul>
          <p>
            Ingin mencoba nama Asia Timur lain? Coba juga{" "}
            <Link prefetch={false} href="/id/generator-nama-china" className={linkClass}>Generator Nama China</Link> dan{" "}
            <Link prefetch={false} href="/id/generator-nama-jepang" className={linkClass}>Generator Nama Jepang</Link>.
          </p>
        </>
      }
    >
      <KoreanNameGenerator locale="id" />
    </GeneratorPageShell>
  );
}
