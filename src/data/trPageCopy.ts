import type { LocalePageCopy } from "@/data/localePages/types";

// Shared Turkish chrome for the batch-1 /tr pages rendered by LocaleToolPage (2026-10-28).
export function trCopy(englishLabel: string, buttonLabel: string, listHeading = "Tam liste"): LocalePageCopy {
  return {
    lang: "tr",
    currency: "TRY",
    homeHref: "/tr",
    homeLabel: "Ana sayfa",
    meta: "Ücretsiz · kayıt yok · {n} seçenek · Aralık 2026'da güncellendi",
    siblingsHeading: "Diğer Türkçe araçlar",
    howToHeading: "Nasıl kullanılır?",
    listHeading,
    faqHeading: "Sıkça sorulan sorular",
    englishNote: "İngilizce sürüm:",
    englishLabel,
    ui: {
      chooseCategory: "Kategori seç",
      all: "Tümü",
      spinning: "Çark dönüyor…",
      prompt: "Seçmek için butona bas.",
      timeUp: "Süre doldu!",
      spin: "Çarkı çevir",
      startTimer: "1 dakikayı başlat",
      restartTimer: "Süreyi sıfırla",
      copied: "Kopyalandı ✓",
      copy: "Kopyala",
      topicsWord: "seçenek",
      shownWord: "gösterildi",
      noRepeat: "bitene kadar tekrar yok",
      defaultButton: buttonLabel,
    },
  };
}

export const TR_PAGES = [
  { href: "/tr", label: "Rastgele Konu Seçici", detail: "Her konuda rastgele konu" },
  { href: "/tr/rastgele-konu-carki", label: "Rastgele Konu Çarkı", detail: "Çarkı çevir, konu çıksın" },
  { href: "/tr/rastgele-arastirma-konulari", label: "Rastgele Araştırma Konuları", detail: "Ödev ve proje fikirleri" },
  { href: "/tr/1-dakika-konusma-konulari", label: "1 Dakika Konuşma Konuları", detail: "60 saniyelik sayaçla" },
  { href: "/tr/munazara-konulari", label: "Münazara Konuları", detail: "Sınıf ve kulüp için tartışma" },
  { href: "/tr/sohbet-konulari", label: "Sohbet Konuları", detail: "Konuşmayı başlatan sorular" },
  { href: "/tr/gunun-sorusu", label: "Günün Sorusu", detail: "Her gün yeni bir soru" },
  { href: "/tr/bu-mu-su-mu", label: "O mu Bu mu? (Bu mu Şu mu)", detail: "70 komik & eğlenceli o mu bu mu sorusu" },
  { href: "/tr/hangisini-tercih-edersin", label: "Hangisini Tercih Edersin?", detail: "İki zor seçenek arasında karar ver" },
  { href: "/tr/dogruluk-mu-cesaret-mi", label: "Doğruluk mu Cesaret mi?", detail: "Arkadaş grubu için güvenli soru ve görevler" },
  { href: "/tr/en-cok-kim", label: "En Çok Kim?", detail: "Üç deyince parmakla göster" },
  { href: "/tr/sevgiliye-sorulacak-sorular", label: "Sevgiliye Sorulacak Sorular", detail: "Çiftler için samimi ve eğlenceli sohbet" },
  { href: "/tr/komik-sorular", label: "Komik Sorular", detail: "Arkadaş ortamı için" },
  { href: "/tr/bugun-ne-yesem", label: "Bugün Ne Yesem?", detail: "Karar veremeyenlere yemek önerisi" },
];
