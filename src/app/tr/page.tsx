import type { Metadata } from "next";
import { withSocial } from "@/lib/metadata/social";
import TurkishToolPage from "@/components/TurkishToolPage";
import { TR_GENERAL_TOPICS } from "@/data/turkishTopics";
import { hreflangAlternates } from "@/i18n/config";
import { allLocaleSiblings } from "@/lib/localePages";

const path = "/tr";
// Old title (rollback, 2026-12-18 Wave-26, 67 chars): "Rastgele Konu Seçici — Ücretsiz Türkçe Konu Üretici | Random Topics"
// Old desc  (rollback, 2026-12-18 Wave-26, 139 chars): "Rastgele konu seçici: tek tıkla Türkçe sohbet, tartışma, kompozisyon ve sunum konusu. 72 konu, 6 kategori, tekrar yok, kayıt yok, ücretsiz."
// Old title (rollback, 2026-12-28 Item #2333, 57 chars): "Rastgele Konu Seçici: 72 Ücretsiz Türkçe Konu (Tek Tıkla)"
// Old desc  (rollback, 2026-12-28 Item #2333, 144 chars): "Ücretsiz rastgele konu seçici: tek tıkla 72 Türkçe sohbet, münazara, sunum ve ödev konusu çek. 6 kategori, tekrarsız deste, anında ve kayıt yok."
const TITLE = "Rastgele Konu Seçici: 72 Türkçe Konu & Çark (Tek Tıkla)";
const DESCRIPTION =
  "Ücretsiz rastgele konu seçici ve çark: tek tıkla 72 Türkçe sohbet, münazara, sunum ve araştırma konusu çek. 6 kategori, tekrarsız deste, kayıt yok.";

export const metadata: Metadata = withSocial({
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "rastgele konu seçici",
    "rastgele konu üretici",
    "rastgele konu çarkı",
    "türkçe konu seçici",
    "konuşma konuları",
    "münazara konuları",
  ],
  alternates: { canonical: path, languages: hreflangAlternates("/") },
});

const TR_QUICK_LINKS = [
  { emoji: "🎡", label: "Rastgele Konu Çarkı", href: "/tr/rastgele-konu-carki" },
  { emoji: "⏱️", label: "1 Dakika Konuşma", href: "/tr/1-dakika-konusma-konulari" },
  { emoji: "🔎", label: "Araştırma Konuları", href: "/tr/rastgele-arastirma-konulari" },
  { emoji: "⚔️", label: "Münazara Konuları", href: "/tr/munazara-konulari" },
  { emoji: "💬", label: "Sohbet Konuları", href: "/tr/sohbet-konulari" },
  { emoji: "☀️", label: "Günün Sorusu", href: "/tr/gunun-sorusu" },
];

const TR_TRY_NEXT = [
  { href: "/tr/rastgele-konu-carki", label: "Rastgele Konu Çarkı", emoji: "🎡" },
  { href: "/tr/bu-mu-su-mu", label: "O mu Bu mu?", emoji: "⚖️" },
  { href: "/tr/gunun-sorusu", label: "Günün Sorusu", emoji: "📅" },
  { href: "/tr/hangisini-tercih-edersin", label: "Hangisini Tercih Edersin?", emoji: "🤔" },
  { href: "/tr/1-dakika-konusma-konulari", label: "1 Dakika Konuşma", emoji: "⏱️" },
  { href: "/tr/rastgele-arastirma-konulari", label: "Araştırma Konuları", emoji: "🔎" },
];

export default function TurkishTopicPickerPage() {
  return (
    <TurkishToolPage
      path={path}
      groups={TR_GENERAL_TOPICS}
      siblings={allLocaleSiblings("tr")}
      quickLinks={TR_QUICK_LINKS}
      tryNext={TR_TRY_NEXT}
      title="Rastgele Konu Seçici: 72 Ücretsiz Türkçe Konu"
      lead="Tek tıkla rastgele konu çek: sohbet, sınıf münazarası, 1 dakikalık konuşma, kompozisyon veya sunum için 6 kategoride 72 ücretsiz Türkçe konu — deste bitene kadar tekrar yok, kayıt yok."
      description={DESCRIPTION}
      updatedLabel="28 Aralık 2026'da güncellendi"
      dateModified="2026-12-28"
      howTo={[
        "İstersen bir kategori seç (Günlük hayat, Teknoloji, Eğitim, Çevre, Eğlenceli, Toplum) ya da Tümü seçeneğinde kal.",
        "“Rastgele konu seç” butonuna bas; konu kartta görünür.",
        "Beğenmezsen tekrar bas. Konuyu “Kopyala” ile panoya alabilirsin.",
        "Çark istersen Rastgele Konu Çarkı, süreli konuşma için 1 Dakika Konuşma Konuları sayfasını kullan.",
      ]}
      faq={[
        {
          question: "Rastgele konu seçici nedir?",
          answer:
            "Önceden hazırlanmış 72 Türkçe konu listesinden tek tıkla rastgele bir konu çeken ücretsiz bir araçtır. Sohbet, münazara, kompozisyon, sunum ve sınıf etkinlikleri için kullanılır.",
        },
        {
          question: "Aynı konu tekrar çıkar mı?",
          answer:
            "Hayır. Seçtiğin kategorideki tüm konular gösterilmeden aynı konu tekrar gelmez; deste bitince yeniden karıştırılır.",
        },
        {
          question: "Rastgele konu seçici ile çark çevirme veya 1 dakikalık konuşma nasıl yapılır?",
          answer:
            "Bu sayfada kart modunda tek tıkla 72 Türkçe konudan birini çekebilirsin. Dönen çark için Rastgele Konu Çarkı (/tr/rastgele-konu-carki), 60 saniyelik sayaçlı pratik için 1 Dakika Konuşma Konuları (/tr/1-dakika-konusma-konulari) ve ödev fikirleri için Rastgele Araştırma Konuları (/tr/rastgele-arastirma-konulari) aracını ücretsiz kullanabilirsin.",
        },
        {
          question: "Öğretmenler sınıfta kullanabilir mi?",
          answer:
            "Evet. Konular okul ortamına uygundur; projeksiyona yansıtıp öğrencilere konu seçtirebilir, Eğitim ve Toplum kategorilerini tartışma dersi için kullanabilirsiniz.",
        },
        {
          question: "Ücretli mi, kayıt gerekiyor mu?",
          answer: "Tamamen ücretsizdir ve kayıt gerektirmez. Telefonda ve bilgisayarda tarayıcıdan çalışır.",
        },
      ]}
    />
  );
}
