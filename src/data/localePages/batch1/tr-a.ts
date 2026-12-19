import type { LocalePageConfig } from "../types";

export const TR_A: LocalePageConfig[] = [
  {
    path: "/tr/gunun-sorusu",
    enPath: "/question-of-the-day",
    englishLabel: "Question of the Day",
    metaTitle: "Günün Sorusu: {n} Soruyla Sınıfta, Ekipte, Sohbette (2026)",
    description:
      "Günün sorusu için {n} hazır soru: günlük hayat, eğlenceli, düşündüren, okul/iş ve hayaller. Her gün birini seç; sınıfta, ekipte veya arkadaşlarla kullan, ücretsiz.",
    title: "Günün sorusu",
    lead: "Günün sorusu, ders başında, toplantı öncesinde ya da arkadaş grubunda sohbeti başlatmak için her gün tek bir soru seçmenin pratik yoludur. {n} soru arasından rastgele bir tane çek, kopyala ve grubuna gönder.",
    buttonLabel: "Günün sorusunu getir",
    mode: "card",
    sibling: { label: "Günün sorusu", detail: "Her gün yeni bir soru", emoji: "📅" },
    groups: [
      {
        id: "gunluk-hayat",
        label: "Günlük hayat",
        topics: [
          "Bu sabah kalkınca aklına gelen ilk şey neydi?",
          "Bugün seni gülümseten küçük bir şey oldu mu?",
          "Çayı şekerli mi içersin, şekersiz mi, yoksa kahveyi mi seversin?",
          "Hafta sonu planın ne, evde mi kalacaksın dışarı mı çıkacaksın?",
          "Telefonunda en çok vakit geçirdiğin uygulama hangisi?",
          "Bugün öğle yemeğinde ne yedin ya da ne yemeyi düşünüyorsun?",
          "Evden çıkarken mutlaka yanına aldığın üç şey nedir?",
          "Hangi saatte kendini en verimli hissediyorsun?",
          "En son ne zaman bir mektup ya da el yazısı not aldın?",
          "Bugün birine teşekkür etseydin kim olurdu?",
          "Kahvaltıda olmazsa olmazın ne?",
          "Bugün dinlediğin ilk şarkı hangisiydi?",
          "Sokakta yürürken kulaklık takar mısın, çevreyi mi dinlersin?",
          "Bu hafta kendine verdiğin küçük bir söz var mı?",
        ],
      },
      {
        id: "eglenceli",
        label: "Eğlenceli sorular",
        topics: [
          "Bir gün tek bir hayvanla konuşabilsen hangisini seçerdin?",
          "Hayatın dizi olsaydı adı ne olurdu?",
          "Ömür boyu sadece tek bir pizza çeşidi yiyebilsen hangisi olurdu?",
          "Sihirli bir düğmen olsa neyi anında yok ederdin?",
          "Mahallende kurulan bir festival olsa adı ne olurdu?",
          "Çay mı daha güçlü bir kültür, kahve mi?",
          "En saçma korkun ne?",
          "Bir günlüğüne ünlü biri olsan kim olurdu ve ne yapardın?",
          "Telefonuna sadece beş uygulama sığabilseydi hangilerini bırakırdın?",
          "Uykudayken konuşan biri misin, yürüyen biri mi?",
          "Çocukluğunda izlediğin en iyi çizgi film hangisiydi?",
          "Pijamayla gidebileceğin tek bir yer olsa neresi olurdu?",
          "Hangi yemek sana süper güç verirdi, gücü ne olurdu?",
          "Yemek yarışmasına çıksan tabağında ne olurdu?",
        ],
      },
      {
        id: "dusunduren",
        label: "Düşündüren sorular",
        topics: [
          "Pişman olmadığın bir karar hangisi?",
          "Bir şeyi öğrenmek için hiçbir engel olmasa neyi öğrenirdin?",
          "Mutluluk senin için tam olarak ne demek?",
          "Başkalarının fikri seni ne kadar etkiliyor?",
          "Bir yıl sonraki kendine ne söylemek isterdin?",
          "Hayatında en çok neye güveniyorsun?",
          "Bir hatadan öğrendiğin en değerli ders neydi?",
          "Cesaret senin için ne demek?",
          "Sessizlik seni rahatlatır mı, huzursuz eder mi?",
          "İyi bir arkadaşın en önemli özelliği ne olmalı?",
          "Bir şeyi bırakmak mı daha zor, başlamak mı?",
          "Bugün yaptığın hangi şeyin on yıl sonra önemi olacak?",
          "Paranın satın alamadığı en değerli şey ne?",
          "İnsanlar sence gerçekten değişebilir mi?",
        ],
      },
      {
        id: "okul-is",
        label: "Okul ve iş",
        topics: [
          "Bugün derste ya da işte öğrendiğin yeni bir şey var mı?",
          "Çalışırken müzik dinler misin, sessizlik mi tercih edersin?",
          "En sevdiğin ders ya da görev hangisi ve neden?",
          "Bir toplantı ya da dersin ideal süresi kaç dakika olmalı?",
          "Sınavdan önce en çok ne seni gerginleştiriyor?",
          "Grup ödevinde hangi rolü üstlenirsin: lider, araştırmacı, sunumcu?",
          "Mesleğini bugün seçsen ne olurdu?",
          "Bir öğretmenin ya da yöneticinin seni en çok etkileyen sözü neydi?",
          "Molada en çok ne yaparsın: telefon, sohbet, yürüyüş?",
          "İş ya da okul haftasının en iyi günü hangisi?",
          "Önceliklerini listeye mi yazarsın, aklında mı tutarsın?",
          "Bu hafta takımına ya da sınıfına nasıl bir iyilik yapabilirsin?",
          "Ödevi son güne mi bırakırsın, hemen mi bitirirsin?",
          "Uzaktan çalışma ya da online ders sana uyuyor mu?",
        ],
      },
      {
        id: "hayaller",
        label: "Hayaller ve hedefler",
        topics: [
          "Beş yıl sonra nerede yaşıyor olmak istersin?",
          "Hayalindeki işi tarif eder misin?",
          "Gitmek istediğin ama henüz gidemediğin yer neresi?",
          "Yarın sabah uyanıp bir yeteneğe sahip olsan hangisi olurdu?",
          "Bu yıl bitmeden yapmak istediğin bir şey nedir?",
          "Bir kitap yazsan konusu ne olurdu?",
          "Eğer parayı düşünmesen ne işle uğraşırdın?",
          "Hayalindeki ev nasıl olurdu: şehir, deniz kenarı, köy?",
          "Küçükken büyüyünce ne olmak istiyordun?",
          "Bedava bir konser bileti kazansan hangi sanatçıyı seçerdin?",
          "Bir yıl boyunca dünyayı gezebilsen ilk durağın neresi olurdu?",
          "Öğrenmek istediğin yabancı dil hangisi?",
          "Gelecekte seni en çok heyecanlandıran şey ne?",
          "Kendine verdiğin ama hâlâ yapamadığın bir söz var mı?",
        ],
      },
    ],
    howTo: [
      "Butona bas ve gelen soruyu oku. Beğenmezsen yeni soru çek; ama günün sorusunu bir kez seçip o günkü grup için sabitlemek daha iyi çalışır.",
      "Sınıfta ya da ekipte soruyu tahtaya, WhatsApp grubuna veya Slack kanalına yaz. Herkes bir cümleyle cevap versin.",
      "Kategori çiplerinden gruba uygun olanı seç: işyeri için okul ve iş, arkadaş grubu için eğlenceli sorular.",
      "Kopyala düğmesiyle soruyu paylaş. Aynı soruyu bir hafta sonra tekrar sorup cevapların değişip değişmediğine bak.",
    ],
    faq: [
      {
        question: "Günün sorusu nedir ve ne işe yarar?",
        answer:
          "Günün sorusu, her gün bir gruba sorulan tek bir sorudur. Sınıfta derse ısınmak, ekipte toplantıya girmeden önce herkesi konuşturmak ya da arkadaş grubunda sohbeti canlı tutmak için kullanılır. Kısa olduğu için düzenli yapmak kolaydır.",
      },
      {
        question: "Sınıfta günün sorusu nasıl uygulanır?",
        answer:
          "Ders başında soruyu tahtaya yaz ve öğrencilerden yarım dakika düşünüp bir cümleyle cevap vermelerini iste. İsteyen sesli söylesin, çekingen olanlar kağıda yazıp bıraksın. Okul ve düşündüren kategorilerindeki sorular bu iş için uygundur.",
      },
      {
        question: "İş yerinde günün sorusu soruları nasıl seçilir?",
        answer:
          "Kişisel mahremiyete girmeyen, kimseyi zor durumda bırakmayan sorular seç. Okul ve iş ile günlük hayat kategorileri uygundur; ekibe göre toplantı başında ya da kanal sohbetinde sorabilirsin. Cevap vermek isteğe bağlı olsun.",
      },
      {
        question: "Her gün aynı saatte mi sormalıyım?",
        answer:
          "Alışkanlık oluşması için sabit bir saat işe yarar: sabah grubuna, ders başında ya da öğle arasında. Ama zorlama; bir gün atlasan da yeni gün yeni soru demek yeterli.",
      },
      {
        question: "Sorular tekrar eder mi, kendi sorumu ekleyebilir miyim?",
        answer:
          "Havuzda onlarca soru var ve rastgele seçildiği için aynı soru arada yine gelebilir. Beğendiğin soruları not alıp kendi listene ekleyebilir, sırayla ilerleyerek tekrar etmeyi önleyebilirsin.",
      },
    ],
  },
  {
    path: "/tr/konusma-konulari",
    enPath: "/speech",
    englishLabel: "Speech Topic Generator",
    metaTitle: "Konuşma Konuları: {n} Sunum ve Konuşma Fikri + Zamanlayıcı",
    description:
      "Konuşma konuları ve sunum konuları: sınıf sunumu, yarışma, tören ve kişisel konuşma için {n} fikir. Rastgele konu seç, 1 dakikalık zamanlayıcıyı başlat, ücretsiz.",
    title: "Konuşma konuları",
    lead: "Sınıf sunumu, hitabet yarışması ya da tören konuşması için konu bulamıyorsan buradan rastgele bir konu çek. {n} konuşma konusu arasından seç, 1 dakikalık zamanlayıcıyla pratik yap.",
    buttonLabel: "Konuşma konusu seç",
    mode: "timer",
    sibling: { label: "Konuşma konuları", detail: "Sunum ve konuşma fikirleri", emoji: "🎤" },
    groups: [
      {
        id: "sinif-sunumu",
        label: "Sınıf sunumu",
        topics: [
          "Okulumuzun en güzel köşesi ve neden öyle",
          "Bir kitabı sınıfa tanıtıyorsun: hangisini seçerdin?",
          "Teknolojinin eğitime en büyük katkısı",
          "Sınıf içi kurallar nasıl belirlenmeli?",
          "Okul kantininde sağlıklı beslenme önerilerin",
          "Dünyayı değiştiren bir icat ve hikâyesi",
          "En sevdiğin ders ve onu başkasına sevdirme yolu",
          "Verimli ders çalışmanın beş yolu",
          "Zamanı iyi yönetmek: öğrenci için pratik ipuçları",
          "Bir hobiyi sınıfa tanıt: nasıl başladı, ne kattı?",
          "Evimizin yakınındaki tarihî bir yer",
          "Bir bilim insanının hayatından bir kesit",
        ],
      },
      {
        id: "yarisma",
        label: "Yarışma ve hitabet",
        topics: [
          "Gençler neden okumalı?",
          "Başarı, yetenek mi çalışma mı?",
          "Hayal kurmak neden gereklidir?",
          "Umut olmadan hayat olur mu?",
          "Güven duymak, güven vermek",
          "Gelecek bizim: gençlerin sorumluluğu",
          "Bir fikir uğruna vazgeçmemek",
          "Teknolojiyle büyüyen bir nesil olmak",
          "Cesaret, korkunun yokluğu değil, korkuya rağmen yapmaktır",
          "Dürüstlüğün bugünkü anlamı",
          "Okumanın insanı nasıl değiştirdiği",
          "Küçük adımların büyük farkı",
        ],
      },
      {
        id: "toren",
        label: "Tören ve özel gün",
        topics: [
          "23 Nisan'ın çocuklar için anlamı",
          "Cumhuriyet'in bugüne kazandırdıkları",
          "19 Mayıs'ta gençlik ve spor",
          "Öğretmenler Günü: bir öğretmenime teşekkür",
          "Mezuniyet töreni: arkadaşlarıma veda konuşması",
          "Yeni öğretim yılına başlarken sınıfa hoş geldin",
          "Anneler Günü için sürpriz bir konuşma",
          "Bayramlarda paylaşmanın önemi",
          "Dostluk ve birlik üzerine kısa bir kutlama konuşması",
          "Bir spor müsabakası öncesi takıma moral konuşması",
          "Kitap haftasında okumanın değeri",
          "Doğum günü kutlamasında arkadaşını anlatan bir konuşma",
        ],
      },
      {
        id: "kisisel",
        label: "Kişisel ve ilham",
        topics: [
          "Hayatımda en çok öğrendiğim hata",
          "Beni ben yapan üç şey",
          "Korkularıma nasıl meydan okudum?",
          "İyi bir arkadaş olmak için neler yapıyorum?",
          "Başaramadığım bir şeyden öğrendiklerim",
          "Bir yıl önceki ben ile bugünkü ben",
          "Büyüdüğümde olmak istediğim kişi",
          "Bana ilham veren biri",
          "Hayatımı değiştiren bir tavsiye",
          "Bir günlük görevim olsaydı dünyayı nasıl iyileştirirdim?",
          "Küçük bir kararın büyük sonucu",
          "En sevdiğim anı ve neden hâlâ aklımda",
        ],
      },
      {
        id: "toplum",
        label: "Toplum ve güncel konular",
        topics: [
          "Sosyal medyayı bilinçli kullanmak",
          "Gönüllülük: bir saatini başkasına ayırmak",
          "Enerji tasarrufu için okulda yapabileceğimiz şeyler",
          "Geri dönüşümü evde nasıl başlatırız?",
          "Sokak hayvanlarına karşı sorumluluğumuz",
          "Siber zorbalıkla nasıl başa çıkılır?",
          "Yapay zekâ ödevlerimizi nasıl etkiliyor?",
          "Mahallemizi daha yaşanır kılmak için üç fikir",
          "Deprem hazırlığı: bir ailede neler olmalı?",
          "Kitap okumayı gençlere sevdirmenin yolları",
          "Çevre dostu bir okul nasıl olur?",
          "Spor yapmanın zihne ve bedene katkısı",
        ],
      },
      {
        id: "eglenceli",
        label: "Eğlenceli konuşmalar",
        topics: [
          "Çay mı, kahve mi: kısa bir savunma",
          "Dünyanın en gereksiz icadını tanıtıyorum",
          "Pazartesi sendromuna karşı bir konuşma",
          "Kedilerin dünyayı nasıl yönettiği",
          "Telefonum olmadan geçirdiğim bir gün",
          "Bir ev eşyasının gözünden evimiz",
          "Uyku neden okul programının bir parçası olmalı?",
          "Bir saat boyunca süper güç sahibi olsaydım",
          "Tatil planını yarın açıklıyorum: hayalimdeki gezi",
          "Çocukken neye inanıyordum, şimdi gülüyorum",
          "Mutfaktaki en iyi icat: tost makinesi",
          "Okulun ilk günü için komik bir kılavuz",
        ],
      },
    ],
    howTo: [
      "Butona bas, gelen konuyu oku. Konuyu beğenmezsen kategori çiplerinden birini seçip yeni konu çek.",
      "Zamanlayıcıyı başlat; 1 dakika boyunca ayakta ve sesli konuş. Kâğıda bakmamaya çalış.",
      "Konuşmayı üç parçaya böl: bir cümlelik giriş, iki ya da üç ana fikir, bir cümlelik kapanış.",
      "Bitince kendine sor: Ana mesajım netti mi, çok mu hızlı konuştum? Aynı konuyla bir kez daha dene.",
    ],
    faq: [
      {
        question: "Sunum için nasıl konu seçilir?",
        answer:
          "Kendi ilgini çeken ve dinleyicinin de merak edebileceği bir konu seç. Önce süreni düşün: 1 dakikalık bir konuşmada tek bir fikir yeter, 5 dakikada üç ana fikir sığar. Seçtiğin konu dar ve net olursa hazırlanması kolaylaşır.",
      },
      {
        question: "Konuşma yaparken heyecanı nasıl yenerim?",
        answer:
          "Konuşmaya başlamadan önce yavaşça nefes al ve ilk cümleni ezberle. Rastgele konularla kısa pratikler yapmak, sahneye çıkma korkusunu zamanla azaltır. Aynaya, arkadaşına ya da telefon kamerasına konuşmak da iyi bir antrenman.",
      },
      {
        question: "Hitabet yarışması için hangi konular uygun?",
        answer:
          "Yarışmalarda genelde değerler, gençlik, umut ve gelecek gibi geniş temalar çıkar. Yarışma kategorisindeki konularla kısa bir giriş, iki örnek ve güçlü bir kapanış yazmaya çalış. Kendi yaşantından bir örnek eklemek konuşmayı sahici yapar.",
      },
      {
        question: "Tören konuşması nasıl hazırlanır?",
        answer:
          "Tören konuşması kısa ve duygusal olmalı: günün anlamını bir cümleyle belirt, bir anı ya da örnek ver ve teşekkürle bitir. 1 ile 2 dakika yeterlidir. Tören ve özel gün kategorisindeki konular bu şekilde hazırlanabilir.",
      },
      {
        question: "Konuşmamda kaç dakika konuşmalıyım?",
        answer:
          "Sınıf sunumları genelde 3 ile 5 dakika sürer, yarışmalarda süre kurallarda yazılıdır. Bu sayfadaki zamanlayıcı 1 dakikalıktır; hızlı pratik için idealdir. Daha uzun sunumlar için aynı konuyu birkaç tur çalışarak süreyi uzatabilirsin.",
      },
    ],
  },
  {
    path: "/tr/bu-mu-su-mu",
    enPath: "/this-or-that",
    englishLabel: "This or That",
    // Rollback 2026-12-16 (Item #1625 Wave-5):
    // old metaTitle (53): "Bu mu Şu mu? {n} Soru ile Eğlenceli Seçim Oyunu (2026)"
    // old description (158): "Bu mu şu mu soruları: yemek, günlük hayat, tatil, pop kültür ve komik kategorilerde {n} kısa seçim. Arkadaşlarınla oyna, rastgele soru çek, tamamen ücretsiz."
    // Rollback 2026-12-17 (Item #1678 Wave-11):
    // old metaTitle (55): "O mu Bu mu / Bu mu Şu mu: {n} Eğlenceli Soru (Ücretsiz)"
    // old description (151): "O mu bu mu ve bu mu şu mu oyunu için {n} eğlenceli soru! Yemek, tatil, pop kültür, günlük hayat ve komik seçenekleri tek tıkla rastgele çek. Ücretsiz."
    // Rollback 2026-12-18 (Item #1753 Wave-21):
    // old metaTitle (57): "O mu Bu mu? (Bu mu Şu mu) {n} Soru — Ücretsiz Tek Tık Oyna"
    // old description (147): "O mu bu mu ve bu mu şu mu oyunu: yemek, tatil, pop kültür, günlük hayat ve komik 5 kategoride {n} eğlenceli soru. Tek tıkla oyna — ücretsiz, kayıtsız."
    // Rollback 2026-12-19 (Item #1796 Wave-31):
    // old metaTitle (58): "O mu Bu mu? {n} Komik Soru — Bu mu Şu mu Oyunu (Ücretsiz)"
    // old description (146): "O mu bu mu (bu mu şu mu) oyununu hemen oyna! 5 kategoride {n} komik ve eğlenceli soru — arkadaşlar ve çiftler için tek tıkla, ücretsiz, kayıtsız."
    // Rollback 2026-12-19 (Item #1839 pre-Wave-35):
    // old metaTitle (56): "O mu Bu mu? {n} Komik Soru — Bu mu Şu mu Oyna (Ücretsiz)"
    // old description (148): "O mu bu mu soruları (bu mu şu mu oyunu): 5 kategoride {n} komik ve eğlenceli soru! Arkadaşlar ve çiftler için tek tıkla oyna — ücretsiz, kayıtsız."
    // Rollback 2026-12-19 (Item #1875 pre-Wave-40):
    // old metaTitle (56): "O mu Bu mu? {n} Komik Soru — Bu mu Şu mu (2026 Üyeliksiz)"
    // old description (146): "O mu bu mu ve bu mu şu mu oyununu hemen oyna! 5 kategoride {n} en komik soru—arkadaşlar, sevgililer ve sınıf için tek tıkla, ücretsiz & üyeliksiz."
    metaTitle: "O mu Bu mu? {n} Komik Soru Oyna — Bu mu Şu mu (Ücretsiz)",
    description:
      "O mu bu mu ve bu mu şu mu oyununu tek tıkla hemen oyna! 5 kategoride {n} en komik soru—arkadaşlar, sevgililer & sınıf için ücretsiz, üyeliksiz.",
    title: "O mu Bu mu? 70 En Komik Soru Oyna — Bu mu Şu mu (Ücretsiz)",
    lead: "Tek tıkla hemen oyna! «Soru getir» butonuna bas, yemek, günlük hayat, tatil, pop kültür ve komik 5 kategoride {n} en komik o mu bu mu (bu mu şu mu) sorusunu tekrarsız çek—arkadaşlar, sevgililer ve sınıf için ücretsiz ve üyeliksiz.",
    buttonLabel: "Soru getir",
    mode: "card",
    sibling: { label: "O mu Bu mu? (Bu mu Şu mu)", detail: "70 komik & eğlenceli o mu bu mu sorusu", emoji: "⚖️" },
    groups: [
      {
        id: "yemek",
        label: "Yemek",
        topics: [
          "Lahmacun mu, pide mi?",
          "Döner mi, kebap mı?",
          "Baklava mı, künefe mi?",
          "Çay mı, kahve mi?",
          "Sütlaç mı, kazandibi mi?",
          "Börek mi, poğaça mı?",
          "Menemen mi, sahanda yumurta mı?",
          "Simit mi, açma mı?",
          "Ayran mı, kola mı?",
          "Mantı mı, makarna mı?",
          "Tatlı mı, tuzlu mu?",
          "Dondurma mı, çikolata mı?",
          "Köfte mi, tavuk mu?",
          "Kuru fasulye mi, nohut mu?",
        ],
      },
      {
        id: "gunluk-hayat",
        label: "Günlük hayat",
        topics: [
          "Sabahçı mı, gececi mi?",
          "Otobüs mü, metro mu?",
          "Yağmur mu, kar mı?",
          "Yaz mı, kış mı?",
          "Sessizlik mi, müzik mi?",
          "Mesaj mı, sesli arama mı?",
          "Kitap mı, film mi?",
          "Ev mi, dışarısı mı?",
          "Erken kalkmak mı, geç yatmak mı?",
          "Kalabalık mı, sakin ortam mı?",
          "Sıcak duş mu, soğuk duş mu?",
          "Yürümek mi, koşmak mı?",
          "Not almak mı, dinlemek mi?",
          "Sabah dersi mi, öğleden sonra dersi mi?",
        ],
      },
      {
        id: "tatil",
        label: "Tatil",
        topics: [
          "Deniz mi, dağ mı?",
          "Otel mi, çadır mı?",
          "Yurt içi mi, yurt dışı mı?",
          "Kamp mı, butik otel mi?",
          "Uçak mı, karayolu mu?",
          "Kapadokya mı, Karadeniz mi?",
          "Ege mi, Akdeniz mi?",
          "Şehir turu mu, plaj mı?",
          "Önceden plan mı, anlık karar mı?",
          "Yaz tatili mi, kış tatili mi?",
          "Köyde bayram mı, şehirde bayram mı?",
          "Güneş mi, gölge mi?",
          "Tek başına mı, arkadaşlarla mı?",
          "Termal mi, kayak mı?",
        ],
      },
      {
        id: "pop-kultur",
        label: "Pop kültür",
        topics: [
          "Dizi mi, film mi?",
          "Netflix mi, YouTube mu?",
          "Rap mi, pop mu?",
          "Sinema mı, evde film mi?",
          "Yerli dizi mi, yabancı dizi mi?",
          "Konsol mu, bilgisayar mı?",
          "Futbol mu, basketbol mu?",
          "Maç stadyumda mı, evde mi?",
          "Anime mi, çizgi film mi?",
          "Spotify mı, YouTube Müzik mi?",
          "Kitap kahramanı mı, film kahramanı mı?",
          "Konser mi, festival mi?",
          "Instagram mı, TikTok mu?",
          "Komedi mi, korku mu?",
        ],
      },
      {
        id: "komik",
        label: "Komik",
        topics: [
          "Ömür boyu çorba mı, ömür boyu pilav mı?",
          "Hapşırık mı, hıçkırık mı?",
          "Uçabilmek mi, görünmez olmak mı?",
          "Ayakkabısız mı, çoraplı sandalet mi?",
          "Kedi gibi uyumak mı, köpek gibi koşmak mı?",
          "Her gün makarna mı, her gün pilav mı?",
          "Şarkı söyleyerek konuşmak mı, dans ederek yürümek mi?",
          "Akşam bile pijamayla gezmek mi, hep takım elbise mi?",
          "Çay yerine süt mü, kahve yerine ayran mı?",
          "Yürüyen merdiven mi, asansör mü?",
          "Pazartesiyi yok etmek mi, cumartesiyi iki katına çıkarmak mı?",
          "Hep gülmek mi, hep esnemek mi?",
          "Bir kuşla konuşmak mı, bir balıkla konuşmak mı?",
          "Tavşan gibi zıplamak mı, penguen gibi yürümek mi?",
        ],
      },
    ],
    howTo: [
      "Butona bas ve gelen soruyu oku. Önce kendi cevabını söyle ya da aklından geçir.",
      "Arkadaşlarınla oynuyorsan herkes aynı anda cevabını göstersin: tek parmak bu, iki parmak şu.",
      "İstersen cevabına bir cümlelik sebep ekle. 'Neden?' sorusu oyunu sohbete çevirir.",
      "Beğendiğin kategoriyi çiplerden seç ve oyunu o kategoride sürdür.",
    ],
    faq: [
      {
        question: "O mu bu mu (bu mu şu mu) oyunu nasıl oynanır?",
        answer:
          "Ekranda iki seçenekli bir o mu bu mu sorusu çıkar ve tereddüt etmeden birini seçersin. Arkadaş grubunda üçe kadar sayıp herkes aynı anda cevabını söyler; neden o seçeneği seçtiğini 1 cümleyle anlatmak oyunu anında sohbete çevirir.",
      },
      {
        question: "O mu bu mu soruları kimlere uygun?",
        answer:
          "Tüm 70 soru her yaştan oyuncuya uygundur ve temiz tutulmuştur. Arkadaş buluşmalarında, çift sohbetlerinde, aile sofrasında, sınıfta ve tanışma etkinliklerinde güvenle oynanabilir. Yemek ve tatil kategorileri hızlı ısınma için idealdir.",
      },
      {
        question: "O mu bu mu ile bu mu şu mu aynı oyun mu?",
        answer:
          "Evet, o mu bu mu ve bu mu şu mu aynı iki seçenekli seçim oyununun farklı söylenişleridir. Bu sayfada yemekten tatil, pop kültür, günlük hayat ve komik ikilemlere kadar 70 soru tek tıkla rastgele gelir ve deste bitene kadar tekrar etmez.",
      },
      {
        question: "Sınıfta bu mu şu mu nasıl kullanılır?",
        answer:
          "Sınıfı iki tarafa ayır; soruyu oku ve herkes seçtiği tarafa geçsin. Birkaç kişiden sebebini açıklamasını iste. Bu, tanışma ve ısınma etkinliği olarak da iyi çalışır.",
      },
      {
        question: "O mu bu mu oyunu arkadaşlarla veya çiftlerle nasıl oynanır?",
        answer:
          "Üçe kadar sayıp aynı anda cevabınızı söyleyin; farklı seçenekleri seçtiğinizde kısa bir savunma yapın. Yemek, tatil ve pop kültür kategorileri arkadaş buluşmaları, çift sohbetleri ve yol oyunları için idealdir.",
      },
      {
        question: "En komik o mu bu mu soruları hangileri? Arkadaş ve çiftler nereden başlamalı?",
        answer:
          "Hızlı ısınma için Yemek (lahmacun mu pide mi, çay mı kahve mi) ve Tatil kategorileri en kolay başlangıçtır. Bol kahkaha isteyen arkadaş grupları ve çiftler ise Komik ile Pop kültür kategorilerini seçip her cevapta 1 cümlelik neden sorarak oyunu uzatabilir.",
      },
      {
        question: "O mu bu mu oyununda hangi kategoriler var?",
        answer:
          "O mu bu mu (bu mu şu mu) soru havuzunda Yemek, Günlük hayat, Tatil, Pop kültür ve Komik olmak üzere 5 farklı kategoride toplam 70 soru yer alır. Üstteki kategori çiplerinden tek tıkla filtreleyebilir veya Tümü seçeneğiyle karışık oynayabilirsin.",
      },
      {
        question: "O mu bu mu oyunu ücretsiz mi, kayıt veya uygulama gerekir mi?",
        answer:
          "Evet, 2026 güncel soru havuzuyla tamamen ücretsiz ve üyeliksizdir; kayıt, giriş veya uygulama indirme gerektirmez. Telefon ve bilgisayarda doğrudan tarayıcıdan açıp tek tıkla rastgele soru çekebilirsin, deste bitene kadar aynı soru tekrar çıkmaz.",
      },
    ],
  },
  {
    path: "/tr/etik-ikilemler",
    enPath: "/topics/ethical-dilemma-questions",
    englishLabel: "Ethical Dilemma Questions",
    metaTitle: "Etik İkilemler: {n} Ahlaki İkilem Örneği ve Tartışma Sorusu",
    description:
      "Etik ikilemler ve ahlaki ikilem örnekleri: yaşam, iş, teknoloji, arkadaşlık ve toplum kategorilerinde {n} durum. Rastgele seç, sınıfta ya da sohbette tartış.",
    title: "Etik ikilemler",
    lead: "Etik ikilemler, doğru ya da yanlış cevabı olmayan zor durumlardır. {n} ahlaki ikilem örneğinden birini seç; sınıfta, felsefe dersinde ya da arkadaşlarınla tartışarak değerlerini sına.",
    buttonLabel: "İkilem getir",
    mode: "card",
    sibling: { label: "Etik ikilemler", detail: "Zor ahlaki durumlar", emoji: "🧭" },
    groups: [
      {
        id: "yasam-saglik",
        label: "Yaşam ve sağlık",
        topics: [
          "Sınırlı sayıda bir ilaç var ve bütün hastalara yetmeyecek. Kimin tedavi edileceğine kim karar vermeli, sen nasıl karar verirdin?",
          "Yakın bir arkadaşının ciddi bir hastalığı olduğunu öğrendin ama kimseye söylememeni istiyor. Ailesine haber verir miydin?",
          "Hasta bir yakının gerçeği öğrenmek istemiyor ama sen biliyorsun. Ona doğruyu söyler miydin?",
          "Bir kazada yaralanan birini taşırsan durumu kötüleştirebilirsin, beklersen ambulans geç gelebilir. Ne yaparsın?",
          "Hastanede iki hasta var: biri çok yaşlı ve ağır durumda, diğeri genç ve kurtulma şansı yüksek. Tek bir yoğun bakım yatağı kaldı. Kimi seçersin?",
          "Sağlık çalışanı olarak çok yorgunsun ama nöbeti başka tutacak kimse yok. Hata riskine rağmen devam eder miydin?",
          "Bir hastanın isteği ile ailesinin isteği çatışıyor. Doktor olsan kime uyardın?",
          "Yaşlı komşunun ilaçlarını düzenli almadığını fark ettin. Ailesine söyler miydin, yoksa özel hayatına saygı mı gösterirdin?",
          "Organ bağışı için kişi hayattayken evet demişti ama ailesi karşı çıkıyor. Hangisinin sözü geçmeli?",
          "Sağlıksız ama çok sevdiği yemekleri yemekten vazgeçmeyen babana karışır mısın, yoksa bırakır mısın?",
        ],
      },
      {
        id: "is",
        label: "İş ve kariyer",
        topics: [
          "İş arkadaşın hatasını gizliyor ve bu hata müşteriye zarar verebilir. Yöneticiye bildirir misin, önce kendisiyle mi konuşursun?",
          "Terfi için yarıştığın arkadaşının küçük bir hatasını biliyorsun. Bunu söyler miydin?",
          "Çok istediğin bir işe girmek için özgeçmişine küçük bir abartı eklemek ister miydin?",
          "Satış hedefin var ama ürün müşterinin ihtiyacına uymuyor. Yine de satar mısın?",
          "Patronun sana yanlış bir bilgiyi doğruymuş gibi sunmanı söylüyor. Reddedersen işini kaybedebilirsin. Ne yaparsın?",
          "Yaptığın bir hata yüzünden yeni işe başlayan bir arkadaşın suçlanıyor. Susar mısın, söyler misin?",
          "Ailenin işini devam ettirmek mi, hayalini kovalamak mı? İkisi birden mümkün değilse hangisini seçerdin?",
          "Çalıştığın şirket çevreyi kirletiyor ama çalışanlarına iyi bakıyor. İstifa eder miydin?",
          "Maaşına hak etmediğin bir ek ödeme yattı ve kimse fark etmedi. Bildirir miydin?",
          "Bir arkadaşın mülakat sorularını önceden öğrenmiş ve sana söylemeyi teklif ediyor. Aynı işi sen de istiyorsun. Kabul eder misin?",
        ],
      },
      {
        id: "teknoloji",
        label: "Teknoloji ve yapay zekâ",
        topics: [
          "Sürücüsüz bir araç kaçınılmaz bir kazada yayayı mı yoksa yolcuyu mu korumalı?",
          "Bir yapay zekâ ödevini senin yerine yazıyor ama sınıfta herkes kullanmıyor. Kullanır mıydın?",
          "Telefonundaki bir uygulama çocuğunun konumunu sana gösteriyor ama o bunun farkında değil. Kullanır mıydın?",
          "Arkadaşının özel bir mesajı yanlışlıkla sana geldi ve içinde başka birinin sırrı var. Ne yaparsın?",
          "Ücretsiz bir uygulama verilerini satarak para kazanıyor. Yine de kullanır mıydın?",
          "Yüz tanıma kameraları suçları azaltıyor ama herkesi izliyor. Okullarda olmalı mı?",
          "Arkadaşın yanlış bir haberi paylaştı. Herkesin önünde mi düzeltirsin, özelden mi?",
          "Bir oyunda hile yaparak arkadaşını yenebilirsin ve kimse anlamayacak. Yapar mıydın?",
          "Yapay zekâ ile vefat etmiş bir yakınının sesini yeniden oluşturabilirsin. Yapar mıydın?",
          "Bir uygulamada güvenlik açığı buldun. Şirkete bildirir miydin, yoksa kimseye söylemez miydin?",
        ],
      },
      {
        id: "arkadaslik-aile",
        label: "Arkadaşlık ve aile",
        topics: [
          "En yakın arkadaşının sevgilisinin onu aldattığını öğrendin. Söyler miydin?",
          "Kardeşin sınavda kopya çekti ve sen gördün. Öğretmene söylemek zorunda hisseder misin?",
          "Arkadaşın sana verdiği sırrı tutmak bir başkasına zarar verecek. Ne yaparsın?",
          "Ailen hafta sonu akraba ziyareti istiyor ama arkadaşlarınla önemli bir planın var. Hangisini seçersin?",
          "Doğum günü sürprizini bozmamak için arkadaşına yalan söylüyorsun. Bu doğru mu?",
          "Arkadaşın sana çok beğenmediğin bir hediye verdi ve sevip sevmediğini soruyor. Dürüst müsün?",
          "Büyükannen yemeği çok tuzlu yapıyor ama herkes yiyormuş gibi yapıyor. Doğruyu söyler miydin?",
          "İki yakın arkadaşın küstü ve ikisi de seni yanına çekmeye çalışıyor. Taraf tutar mısın?",
          "Arkadaşına ödünç para verdin ve geri istemek sana zor geliyor. Hatırlatır mısın?",
          "Takım oyununda arkadaşın hata yaptı ve herkes ona kızıyor. Onu savunur musun?",
        ],
      },
      {
        id: "toplum",
        label: "Toplum ve gündelik hayat",
        topics: [
          "Sokakta bir cüzdan buldun, içinde para ve kimlik var. Hepsini teslim eder misin?",
          "Kasiyer sana yanlışlıkla fazla para üstü verdi. Geri verir misin?",
          "Kuyrukta çok aceleci biri sana sırayı vermen için yalvarıyor. Verir misin?",
          "Komşun gece geç saatte gürültü yapıyor ama bebeği olduğunu biliyorsun. Şikâyet eder misin?",
          "Yaralı bir sokak hayvanı buldun ama evde bakamazsın. Ne yaparsın?",
          "Toplu taşımada engelli koltuğunda görünüşte sağlıklı biri oturuyor. Uyarır mısın?",
          "Elinde son bozuk paran var ve bir sokak müzisyeni çalıyor. Verir misin?",
          "Herkes çöpünü sokağa atıyorsa sen de atar mısın, yoksa tek başına farklı mı davranırsın?",
          "Çevreyi korumak için daha pahalı bir ürün almak mı, bütçene uyanı seçmek mi doğru?",
          "Gönüllü bir proje için hafta sonunu ayırman gerekiyor ama sınavın var. Gider misin?",
        ],
      },
    ],
    howTo: [
      "Butona bas ve ikilemi dikkatlice oku. Önce cevabını içinden ver.",
      "Sınıfta ya da grupta oynuyorsan herkes cevabını sesli söylesin ve nedenini bir cümleyle açıklasın.",
      "Ters yönden düşünmeye çalış: karşı fikri savunsan hangi argümanları kullanırdın?",
      "Durumu biraz değiştir: cevabın da değişiyor mu? Bu, değerlerinin sınırını gösterir.",
    ],
    faq: [
      {
        question: "Etik ikilem nedir?",
        answer:
          "Etik ikilem, iki ya da daha fazla ahlaki değerin çatıştığı ve hiçbir seçeneğin tamamen doğru olmadığı durumdur. Örneğin dürüstlük ile bir arkadaşı korumak çelişebilir. Amaç doğru cevabı bulmak değil, kendi gerekçeni düşünmektir.",
      },
      {
        question: "Ahlaki ikilem örnekleri sınıfta nasıl kullanılır?",
        answer:
          "İkilemi sınıfa oku, öğrencilerden bir taraf seçmelerini ve gerekçelerini yazmalarını iste. Sonra kısa bir tartışma yap. Felsefe, din kültürü ve hayat bilgisi gibi derslerde işe yarar.",
      },
      {
        question: "Etik ikilemlerde doğru cevap var mı?",
        answer:
          "Genellikle yoktur; ikilem kişileri kendi değerlerini sorgulamaya iter. Farklı cevaplar verilebilir, ama her cevabın bir gerekçesi olmalıdır. Başkasının farklı düşünmesi onu yanlış yapmaz.",
      },
      {
        question: "Etik ikilemler nasıl tartışılır?",
        answer:
          "Önce olguları netleştir: kim etkileniyor, sonuçlar ne? Sonra seçeneklerin artılarını ve eksilerini yaz. Karşındakini dinleyip nedenlerini anlamaya çalışmak tartışmayı verimli yapar.",
      },
      {
        question: "Kendi etik ikilemimi nasıl yazarım?",
        answer:
          "Gerçek hayattan bir durum al ve iki değerin çatışmasını kur: dürüstlük ve sadakat gibi. Kısa bir durum cümlesi ve net bir soru yaz. Hiçbir seçeneğin açıkça üstün olmaması iyi bir ikilemin işaretidir.",
      },
    ],
  },
  {
    path: "/tr/mimik-oyunu-kelimeleri",
    enPath: "/charades",
    englishLabel: "Charades Generator",
    metaTitle: "Mimik Oyunu Kelimeleri: {n} Kelime, Dizi, Film ve Atasözü",
    description:
      "Mimik oyunu kelimeleri: diziler, filmler, hayvanlar, meslekler, eylemler, ünlüler ve atasözleri dahil {n} kelime. Rastgele seç, arkadaşlarınla oyna, ücretsiz.",
    title: "Mimik oyunu kelimeleri",
    lead: "Mimik oyunu için yeni kelime bulmak zor mu? {n} kelime arasından rastgele bir tane çek: diziler, filmler, hayvanlar, meslekler ve atasözleri hazır.",
    buttonLabel: "Kelime getir",
    mode: "card",
    sibling: { label: "Mimik oyunu", detail: "Anlat, bil, güldür", emoji: "🎭" },
    groups: [
      {
        id: "diziler",
        label: "Diziler",
        topics: [
          "Kurtlar Vadisi", "Aşk-ı Memnu", "Leyla ile Mecnun", "Kuruluş Osman", "Diriliş Ertuğrul", "Yalan Dünya", "Çocuklar Duymasın", "Avrupa Yakası", "Gönül Dağı", "Mucize Doktor", "Çukur", "Muhteşem Yüzyıl", "Bir Zamanlar Çukurova", "Sen Çal Kapımı",
        ],
      },
      {
        id: "filmler",
        label: "Filmler",
        topics: [
          "Recep İvedik", "Hababam Sınıfı", "Arog", "Babam ve Oğlum", "G.O.R.A.", "Eşkıya", "Organize İşler", "Vizontele", "Tosun Paşa", "Aile Arasında", "Dünyayı Kurtaran Adam", "Çılgın Dersane", "Selvi Boylum Al Yazmalım", "Kolpaçino",
        ],
      },
      {
        id: "hayvanlar",
        label: "Hayvanlar",
        topics: [
          "Kedi", "Köpek", "Deve", "Fil", "Maymun", "Penguen", "Kurbağa", "Tavuk", "Horoz", "Yılan", "Kaplumbağa", "Kanguru",
        ],
      },
      {
        id: "meslekler",
        label: "Meslekler",
        topics: [
          "Berber", "Şoför", "Aşçı", "Öğretmen", "Doktor", "Pilot", "İtfaiyeci", "Fotoğrafçı", "Garson", "Pazarcı", "Çaycı", "Terzi",
        ],
      },
      {
        id: "eylemler",
        label: "Eylemler",
        topics: [
          "Diş fırçalamak", "Saç kurutmak", "Çay demlemek", "Halı silkelemek", "Otobüse yetişmek", "Selfie çekmek", "Uyurgezer gibi yürümek", "Cam silmek", "Bisiklete binmek", "Hapşırmak", "Çamaşır asmak", "Pideyi fırına atmak",
        ],
      },
      {
        id: "sarkici-sporcu",
        label: "Şarkıcılar ve sporcular",
        topics: [
          "Tarkan", "Sezen Aksu", "Barış Manço", "Ajda Pekkan", "Kenan Doğulu", "Hadise", "Arda Turan", "Hakan Şükür", "Naim Süleymanoğlu", "Cüneyt Arkın", "Zeki Müren", "Cem Yılmaz",
        ],
      },
      {
        id: "atasozleri",
        label: "Atasözleri ve deyimler",
        topics: [
          "Damlaya damlaya göl olur", "Ateş olmayan yerden duman çıkmaz", "Taşıma su ile değirmen dönmez", "Bir elin nesi var iki elin sesi var", "Armut piş ağzıma düş", "Kös kös oturmak", "Gözünün yağını yemek", "Ağzına bal çalmak", "Eli kulağında", "Dil dökmek", "Kafayı yemek", "Kuş uçmaz kervan geçmez",
        ],
      },
    ],
    howTo: [
      "Butona bas ve kelimeyi sadece kendin gör, başkası görmesin.",
      "Konuşmadan, sadece hareket ve mimikle anlat. Ses çıkarmak ve nesneyi göstermek yasak.",
      "Takımın belirlenen sürede (örneğin 60 saniye) kelimeyi bilsin. Bilirse puan kazanırsınız.",
      "Yeni tura geç, rolleri değiştir ve yeni kelimeyle devam et. En çok puanı toplayan takım kazanır.",
    ],
    faq: [
      {
        question: "Mimik oyunu nasıl oynanır?",
        answer:
          "Bir kişi ekrandaki kelimeyi konuşmadan, sadece hareketlerle anlatır. Takım arkadaşları süre dolmadan kelimeyi tahmin etmeye çalışır. Doğru bilince puan alırlar ve sıra diğer takıma geçer.",
      },
      {
        question: "Mimik oyunu için kaç kişi gerekir?",
        answer:
          "En az dört kişiyle iki takım kurulabilir, ama kalabalık gruplarda daha eğlenceli olur. Takımların eşit sayıda olması iyi olur. Büyük gruplarda süreyi kısaltıp tur sayısını artırabilirsin.",
      },
      {
        question: "Film mimik nasıl oynanır?",
        answer:
          "Film mimiği, bir filmin ya da dizinin adını sadece mimikle anlatma oyunudur. Önce kaç kelimeden oluştuğunu parmakla göster, sonra kelimeleri tek tek anlat. Herkesin bildiği yapımlar küçük gruplar için daha uygundur.",
      },
      {
        question: "Çocuklar için hangi kategoriler uygun?",
        answer:
          "Hayvanlar, meslekler ve eylemler çocuklar için en rahat kategorilerdir. Çocuklarla oynarken süreyi biraz uzat ve kelimeleri basit tut. Dizi ve film kategorilerini yaşa göre seç.",
      },
      {
        question: "Atasözü ve deyim mimiği çok zor değil mi?",
        answer:
          "Evet, daha zordur ama çok eğlencelidir. Önce atasözünün tek bir kelimesini, örneğin 'damla' ya da 'göl'ü anlatabilirsin. Deneyimli gruplar için son tura eklemek iyi bir tercih.",
      },
    ],
  },
  {
    path: "/tr/kompozisyon-konulari",
    enPath: "/writing",
    englishLabel: "Writing Prompt Generator",
    metaTitle: "Kompozisyon Konuları: {n} Yazı ve Hikâye Yazma Fikri (2026)",
    description:
      "Kompozisyon konuları ve hikâye yazma fikirleri: serbest, öyküleyici, tartışmacı ve yaratıcı yazı için {n} konu. Rastgele seç, yazmaya hemen başla, ücretsiz.",
    title: "Kompozisyon konuları",
    lead: "Türkçe dersi yazılısı, ödev ya da kendi keyfin için yazı yazma konusu mu arıyorsun? {n} kompozisyon konusu arasından rastgele birini seç; serbest, öyküleyici, tartışmacı ve yaratıcı yazı fikirleri hazır.",
    buttonLabel: "Konu seç",
    mode: "card",
    sibling: { label: "Kompozisyon konuları", detail: "Yazı ve hikâye fikirleri", emoji: "✍️" },
    groups: [
      {
        id: "serbest",
        label: "Serbest kompozisyon",
        topics: [
          "Okul yolunda gördüğüm bir sahne",
          "Bayram sabahı evimizde",
          "En sevdiğim mevsim ve nedenleri",
          "Yağmurlu bir günün anlattıkları",
          "Mahallemizin sesi",
          "Çocukluğumdan kalan bir koku",
          "Bir pazar yerinde bir sabah",
          "Büyükannemin mutfağı",
          "Deniz kıyısında bir akşam",
          "Okulun bahçesindeki ağaç",
          "Hayalimdeki oda",
          "Kar yağdığında şehir",
        ],
      },
      {
        id: "oykuleyici",
        label: "Öyküleyici anlatım",
        topics: [
          "Bir sabah uyandım ve herkes bana tuhaf tuhaf bakıyordu",
          "Yolda bulduğum cüzdan",
          "Okulda yaşadığım en komik olay",
          "Bayram ziyaretinde başıma gelen şey",
          "Kaybolan bir kedinin eve dönüşü",
          "Sınıfımıza gelen yeni arkadaş",
          "Otobüste tanıştığım yabancı",
          "Bir kitabın içinden çıkan sürpriz",
          "Köy evinde geçen bir gece",
          "Gece yarısı kapıma gelen mektup",
          "Çay bahçesinde dinlediğim hikâye",
          "Atatürk'ü bir gün görseydim neler söylerdim",
        ],
      },
      {
        id: "tartismaci",
        label: "Düşünce ve tartışmacı yazı",
        topics: [
          "Okulda cep telefonu serbest olmalı mı?",
          "Teknoloji hayatımızı kolaylaştırıyor mu, zorlaştırıyor mu?",
          "Kitap okumak neden hâlâ önemli?",
          "Başarıda şans mı çalışma mı daha önemli?",
          "Sosyal medya arkadaşlığı değiştiriyor mu?",
          "Gençler sorumluluk almalı mı?",
          "Çevreyi korumak herkesin görevi mi?",
          "Dürüstlük her zaman kazandırır mı?",
          "Sporun hayatımızdaki yeri",
          "Zamanı iyi kullanmak",
          "Sınav sistemi öğrenmeyi nasıl etkiliyor?",
          "Para mutluluk getirir mi?",
        ],
      },
      {
        id: "hikaye",
        label: "Hikâye yazma fikirleri",
        topics: [
          "Bir çay bardağının içinden bir dünya çıkıyor",
          "Zamanda yolculuk eden bir simitçi",
          "Okul kapısında bulunan eski bir anahtar",
          "Her gece farklı bir şehirde uyanan bir çocuk",
          "Konuşabilen bir otobüs durağı",
          "Evdeki eşyalar gece hayat buluyor",
          "Bir köydeki son çeşme",
          "Yıldızlara mektup yazan bir kız",
          "Yağmurla kaybolan bir şehir",
          "Dedemin sandığındaki gizemli harita",
          "Kaybolan bir telefonun yolculuğu",
          "Rüyalarını satan bir adam",
        ],
      },
      {
        id: "hayal",
        label: "Hayal ve fantastik",
        topics: [
          "Bir gün görünmez olsaydım",
          "Ay'da bir okul açılsaydı",
          "Hayvanlar konuşabilseydi",
          "Gelecekte bir okul günü",
          "Robotlarla yaşayan bir mahalle",
          "Gökyüzünde uçan bir ev",
          "Elimde sihirli bir kalem olsaydı",
          "Bir sabah dünyada elektrik kesilseydi",
          "Zaman makinesiyle Osmanlı çarşısına gitseydim",
          "Bir gün başka bir gezegende uyansaydım",
          "Hayalimdeki tatil adası",
          "Yapay zekâ ile arkadaş olsaydım",
        ],
      },
      {
        id: "okul-hayat",
        label: "Okul ve değerler",
        topics: [
          "Öğretmenim",
          "Arkadaşlığın değeri",
          "En sevdiğim ders ve öğretmeni",
          "Bir yardımseverlik örneği",
          "Atatürk'ün gençliğe verdiği önem",
          "Nezaket kuralları",
          "Okuma alışkanlığı",
          "Bir bayramın anlamı",
          "Doğa sevgisi",
          "Spor ve sağlık",
          "Çalışkanlık ve azim",
          "Mezuniyet gününde yazılacak bir mektup",
        ],
      },
    ],
    howTo: [
      "Butona bas ve gelen konuyu oku. Konuyu beğenmezsen kategori çiplerinden birini seçip yeniden çek.",
      "Yazmadan önce iki dakika düşün ve ana fikri tek cümleyle yaz. Sonra giriş, gelişme ve sonuç için birer satırlık plan çıkar.",
      "Öyküleyici yazıda yer, zaman ve kişileri giriş paragrafında belirt; tartışmacı yazıda iki ya da üç gerekçe ve birer örnek ver.",
      "Yazdıktan sonra yüksek sesle oku. Noktalama, yazım ve tekrar eden kelimeleri düzelt.",
    ],
    faq: [
      {
        question: "Kompozisyon nasıl yazılır?",
        answer:
          "Kompozisyon üç bölümden oluşur: giriş, gelişme ve sonuç. Girişte konuyu tanıtırsın, gelişmede fikirlerini örneklerle açarsın, sonuçta ana fikri toparlarsın. Yazmadan önce kısa bir plan yapmak yazıyı toplu tutar.",
      },
      {
        question: "Öyküleyici ve tartışmacı kompozisyon arasındaki fark nedir?",
        answer:
          "Öyküleyici yazıda bir olayı yer, zaman ve kişilerle sırayla anlatırsın. Tartışmacı yazıda ise bir görüşü savunur, gerekçeler ve örneklerle destekler, karşı görüşe de değinirsin. İki türü de konu kategorisinden seçebilirsin.",
      },
      {
        question: "Yazı yazma konusu bulamıyorsam ne yapmalıyım?",
        answer:
          "Rastgele bir konu seçip sınırsız yazmaya başla; ilk beş dakika kendini durdurmadan yaz. Mükemmel olmasına gerek yok, düzeltmeyi sonra yaparsın. Her gün kısa bir konu çekmek alışkanlık kazandırır.",
      },
      {
        question: "Hikâye yazma fikirleri nasıl geliştirilir?",
        answer:
          "Fikri bir karaktere, bir probleme ve bir yere bağla: kim, ne istiyor, neden engelleniyor? Hikâye yazma fikirleri kategorisindeki ilk cümleleri başlangıç noktası olarak kullanabilirsin. Sonunu önceden belirlersen yazması kolaylaşır.",
      },
      {
        question: "Kompozisyon kaç kelime olmalı?",
        answer:
          "Okul yazılılarında genellikle bir ile iki sayfa beklenir, yani 200 ile 400 kelime civarı. Öğretmeninin verdiği sınırı esas al. Sayıdan çok fikir akışı, yazım ve noktalama doğruluğu önemlidir.",
      },
    ],
  },
  {
    path: "/tr/rastgele-ders-secici",
    enPath: "/random-subject-generator",
    englishLabel: "Random Subject Generator",
    metaTitle: "Rastgele Ders Seçici: Hangi Derse Çalışsam? {n} Çalışma Önerisi",
    description:
      "Hangi derse çalışsam diye kararsız mısın? Rastgele ders seçici ortaokul, lise ve YKS dersleri için {n} kısa çalışma görevi verir. Ders seç, çalışmaya başla.",
    title: "Rastgele ders seçici",
    lead: "Hangi derse çalışsam diye kararsız kaldığında rastgele ders seçici senin yerine seçer ve kısa bir çalışma görevi verir. Ortaokul, lise ve YKS dersleri için {n} öneri hazır.",
    buttonLabel: "Ders seç",
    mode: "card",
    sibling: { label: "Rastgele ders seçici", detail: "Hangi derse çalışsam?", emoji: "📚" },
    groups: [
      {
        id: "sayisal",
        label: "Matematik ve fen",
        topics: [
          "Matematik: bugün 25 dakika konu tekrarı yap, sonra 10 soru çöz.",
          "Geometri: bir önceki konunun şekillerini defterine çiz ve 5 soru çöz.",
          "Fizik: formüllerini çıkar ve her formül için birer örnek yaz.",
          "Kimya: periyodik tablodan 10 elementin özelliklerini tekrar et.",
          "Biyoloji: bir konuyu şemaya dök ve 3 dakikada arkadaşına anlat.",
          "Fen bilimleri: son işlediğin üniteden 10 soru çöz ve yanlışlarını not al.",
          "Matematik: yanlış yaptığın üç sorunun çözümünü yeniden yaz.",
          "Fizik: bir deney ya da günlük hayat örneğini düşün ve hangi yasaya uyduğunu açıkla.",
        ],
      },
      {
        id: "sozel",
        label: "Türkçe ve edebiyat",
        topics: [
          "Türkçe: 20 dakika paragraf sorusu çöz ve ana fikri not al.",
          "Edebiyat: bir şairin hayatını ve eserlerini tek kağıtta özetle.",
          "Türkçe: dil bilgisinden bir konunun kurallarını tekrar et ve 10 soru çöz.",
          "Edebiyat: bir akım ya da dönemin özelliklerini tablo yap.",
          "Türkçe: 15 dakika kitap oku ve okuduğunu iki cümleyle özetle.",
          "Edebiyat: öğrendiğin on yeni kelimenin anlamını yaz ve cümle kur.",
          "Türkçe: yazım ve noktalama kurallarından 15 soru çöz.",
          "Edebiyat: son okuduğun metnin ana fikrini bir paragrafta anlat.",
        ],
      },
      {
        id: "sosyal",
        label: "Tarih, coğrafya ve sosyal",
        topics: [
          "Tarih: bir olayın nedenlerini ve sonuçlarını iki sütunlu tabloya yaz.",
          "Coğrafya: Türkiye haritasından 10 şehri, bölgesini ve iklimini tekrar et.",
          "Tarih: olayları zaman çizelgesine diz.",
          "Coğrafya: bir iklim tipini örnek şehirleriyle anlat.",
          "Din kültürü: son işlediğin üniteden 5 kavramı kendi cümlelerinle açıkla.",
          "Felsefe: bir filozofun fikrini örnekle anlatan bir paragraf yaz.",
          "Sosyal bilgiler: gündelik hayattan bir örnekle ünitedeki bir kavramı açıkla.",
          "İnkılap tarihi: bir inkılabın nedenini ve sonucunu üç cümleyle yaz.",
        ],
      },
      {
        id: "dil",
        label: "Yabancı dil",
        topics: [
          "İngilizce: 15 yeni kelime öğren ve her biriyle cümle kur.",
          "İngilizce: kısa bir paragraf oku ve bilmediğin kelimeleri not et.",
          "İngilizce: bir dizi sahnesini altyazıyla izle ve üç yeni ifade yaz.",
          "İngilizce: bir konu hakkında 5 cümle yaz ve gramer hatalarını kontrol et.",
          "Almanca ya da Fransızca: 10 temel kelimeyi tekrar et.",
          "İngilizce: bir şarkının sözlerini çevir ve anlamını çıkar.",
          "İngilizce: zamanlar konusundan 10 test sorusu çöz.",
          "Yabancı dil: bugün bir dakika boyunca öğrendiğin dilde kendi kendine konuş.",
        ],
      },
      {
        id: "yks",
        label: "YKS ve sınav hazırlığı",
        topics: [
          "TYT: bir deneme sınavının sadece Türkçe bölümünü çöz ve süreyi tut.",
          "TYT matematik: 15 problem sorusu çöz ve süreni not al.",
          "AYT: en çok zorlandığın dersten bir konu seç ve konu anlatım videosunu izle.",
          "Deneme sınavında yanlış yaptığın soruların konularını listele.",
          "LGS: bir paragraf ve bir problem sorusu çöz.",
          "Sınavdan önce formül kartlarını gözden geçir.",
          "YKS: zayıf olduğun üç konuyu listele ve birini bugün çalış.",
          "Çıkmış sorulardan 10 soru çöz ve çözümlerini kontrol et.",
        ],
      },
      {
        id: "sanat-beceri",
        label: "Sanat, müzik ve becerilik",
        topics: [
          "Görsel sanatlar: 20 dakika bir nesneyi dikkatle gözlemleyerek çiz.",
          "Müzik: bir çalgıda ya da ritim egzersizinde 15 dakika pratik yap.",
          "Bilişim: basit bir kod parçacığı yaz ve çalıştır.",
          "Beden eğitimi: 10 dakika esneme ve kısa bir egzersiz yap.",
          "Teknoloji tasarım: bir proje fikrini taslak olarak çiz.",
          "Resim: bir fotoğrafa bakarak renk paleti oluştur.",
          "Müzik: sevdiğin bir şarkıdaki enstrümanları dinleyerek ayırt etmeye çalış.",
          "Satranç ya da zekâ oyunu: 15 dakika bulmaca çöz.",
        ],
      },
    ],
    howTo: [
      "Butona bas, gelen ders ve çalışma görevini oku.",
      "Görevi kendi seviyene göre ayarla; ortaokul, lise ya da YKS öğrencisi olarak süreyi kısalt ya da uzat.",
      "Bir zamanlayıcı kur (Pomodoro gibi 25 dakika) ve telefonunu uzağa koy.",
      "Görev bitince kısa bir mola ver, sonra yeni bir ders çek ya da planına dön.",
    ],
    faq: [
      {
        question: "Hangi derse çalışsam diye nasıl karar veririm?",
        answer:
          "Kararsızsan rastgele seçmek zaman kazandırır, ama genel olarak sınavı yakın ders ve zayıf olduğun konu önce gelmeli. Rastgele seçici, hangi konudan başlayacağını bilemediğinde ilk adımı atmanı sağlar.",
      },
      {
        question: "Ders çalışma planı rastgele yapılır mı?",
        answer:
          "Rastgele seçim esnek bir ek olarak iyi çalışır, ama asıl plan sabit olmalı: haftalık program, sınav tarihleri ve konu eksikleri. Rastgele ders seçiciyi planın boş kalan saatlerinde ya da hangi dersle başlayacağını bilemediğinde kullan.",
      },
      {
        question: "Rastgele ders seçici YKS öğrencileri için de uygun mu?",
        answer:
          "Evet, YKS ve sınav hazırlığı kategorisinde TYT, AYT ve LGS için kısa görevler var. Bunlar deneme sonrası analiz ve zayıf konu çalışması gibi pratik işlere odaklanır. Yoğun dönemde sana yardım etmesi için ek bir araç olarak düşün.",
      },
      {
        question: "Çalışmaya başlamakta zorlanıyorum, ne yapmalıyım?",
        answer:
          "Başlamak zor olduğunda görevi küçült: sadece 10 dakika çalışacağına söz ver. Telefonu başka odaya bırak, masayı topla ve zamanlayıcıyı başlat. Çoğu zaman başladıktan sonra devam etmek çok daha kolaydır.",
      },
      {
        question: "Bir günde kaç ders çalışmalıyım?",
        answer:
          "Bu sana, sınav tarihine ve yaşına bağlıdır; genelde 2 ile 3 farklı ders, her biri 25 ile 50 dakika iyi bir başlangıçtır. Dersler arasında 5 ile 10 dakikalık molalar ver. Sayıdan çok düzenli olmak önemlidir.",
      },
    ],
  },
  {
    path: "/tr/dogaclama-konusma-konulari",
    enPath: "/impromptu-speech-topics",
    englishLabel: "Impromptu Speech Topics",
    metaTitle: "Doğaçlama Konuşma Konuları: {n} Hazırlıksız Konuşma Fikri",
    description:
      "Doğaçlama konuşma konuları ve hazırlıksız konuşma pratiği: {n} konu, 1 dakikalık zamanlayıcıyla. Sınıfta, kulüpte ya da tek başına konuşma becerini geliştir.",
    title: "Doğaçlama konuşma konuları",
    lead: "Doğaçlama konuşma, hazırlık yapmadan bir konu hakkında anında konuşma becerisidir. {n} hazırlıksız konuşma konusundan birini seç, zamanlayıcıyı başlat ve konuşmaya başla.",
    buttonLabel: "Konu ver",
    mode: "timer",
    sibling: { label: "Doğaçlama konuşma", detail: "Hazırlıksız konuşma pratiği", emoji: "⏱️" },
    groups: [
      {
        id: "nesneler",
        label: "Nesne ve kavramlar",
        topics: [
          "Bir çay bardağı olsan neler görürdün?",
          "Bir şemsiyenin hayatı",
          "Bir kapı anahtarı bize ne anlatırdı?",
          "Saat neden hep acele eder?",
          "Eski bir fotoğraf albümünün hikâyesi",
          "Bir buzdolabı sahibine ne derdi?",
          "Bir bavulun yolculukları",
          "Bir pencere ne görür?",
          "Telefonumun şarjı biterse",
          "Bir kitap rafı neleri saklar?",
        ],
      },
      {
        id: "fikir",
        label: "Fikir ve görüş",
        topics: [
          "Yarın tatil ilan edilse ne yapardın?",
          "Hayatta başarı nedir?",
          "Zamanı durdurabilsen ne yapardın?",
          "Gerçek dostluk nasıl anlaşılır?",
          "Küçük bir iyilik neden büyük etki yapar?",
          "İyi bir lider nasıl olmalı?",
          "Sabah insanı olmak bir avantaj mı?",
          "Alışkanlıklar kaderimizi belirler mi?",
          "İnsanlar neden yalan söyler?",
          "Bir kuralı değiştirme hakkın olsa hangisini seçerdin?",
        ],
      },
      {
        id: "anilar",
        label: "Anı ve deneyim",
        topics: [
          "Hayatımın en komik günü",
          "Hiç unutamadığım bir yemek",
          "Okulun ilk günü hissettiklerim",
          "Beni en çok gülümseten kişi",
          "Çocukken yaptığım ama artık yapmadığım şey",
          "Bir yolculukta başıma gelen şey",
          "İlk kez bir şeyi başardığım an",
          "Yaşadığım en şanslı gün",
          "Beni en çok etkileyen kitap ya da film",
          "En çok özlediğim yer",
        ],
      },
      {
        id: "eglence",
        label: "Eğlenceli ve absürt",
        topics: [
          "Okul müdürü bir gün sen olsan neler değiştirirdin?",
          "Dünyada sadece tek bir yemek kalsa hangisi olurdu?",
          "Çocuklar işe, yetişkinler okula gitse",
          "Bir hayvanın gözünden pazartesi",
          "Uzaylılar Türkiye'ye gelse ilk neyi öğretirdin?",
          "Pijamayla okula gitmek serbest olsa",
          "Ay'da bir çay bahçesi açsan adı ne olurdu?",
          "Tembellik neden bir sanat sayılmalı?",
          "Mahallede bir festival düzenlesen teması ne olurdu?",
          "Bir robota bayram nasıl anlatılır?",
        ],
      },
      {
        id: "toplum",
        label: "Toplum ve gündem",
        topics: [
          "Okullarda telefon yasağı olmalı mı?",
          "Şehirlerde araç yerine bisiklet",
          "Teknoloji bağımlılığı bir hastalık mı?",
          "Yapay zekâ mesleklerimizi nasıl değiştirecek?",
          "Gençlere kitap okumayı nasıl sevdirirsin?",
          "Doğa ve insan: şehir hayatının yeşil tarafı",
          "Sosyal medya fenomenleri rol model mi?",
          "Mahallede komşuluğu geri getirmek için bir fikir",
          "Okulda daha az sınav, daha çok proje",
          "Geleceğin okulu nasıl olacak?",
        ],
      },
    ],
    howTo: [
      "Butona bas ve konuyu oku; hazırlık için 10 saniye ayır, kâğıt kalem kullanma.",
      "1 dakikalık zamanlayıcıyı başlat ve hemen konuşmaya başla; ilk cümlen 'Bence...' ya da 'Bir gün...' olabilir.",
      "Basit bir kalıp kullan: bir giriş cümlesi, iki fikir ya da örnek, bir kapanış cümlesi.",
      "Takılırsan durma; 'Şunu da eklemek isterim ki...' gibi köprü cümleleriyle devam et.",
    ],
    faq: [
      {
        question: "Doğaçlama konuşma nedir?",
        answer:
          "Doğaçlama konuşma, önceden hazırlanmadan bir konu hakkında anında yapılan konuşmadır. Okullarda, hitabet yarışmalarında ve iş mülakatlarında karşına çıkabilir. Düzenli pratik, hazırlıksız anlarda bile akıcı konuşmanı sağlar.",
      },
      {
        question: "Hazırlıksız konuşma nasıl yapılır?",
        answer:
          "Önce konuyu kısaca kendi cümlenle tanımla, sonra iki ya da üç fikir ver ve en sonda ana mesajı tekrarla. Hızlı konuşmamaya çalış; kısa duraklamalar normaldir. Mükemmel olmaya çalışmak yerine akışı sürdürmeye odaklan.",
      },
      {
        question: "Doğaçlama konuşmada heyecanı nasıl yenerim?",
        answer:
          "Derin bir nefes al ve ilk cümleni yavaş söyle. Küçük gruplarla ve kısa sürelerle başla; 1 dakikalık konuşmalar zamanla kolaylaşır. Hatalar da pratiğin parçasıdır.",
      },
      {
        question: "Bu sayfa 1 dakika konuşma konularından nasıl farklı?",
        answer:
          "Bu sayfadaki konular hazırlıksız konuşmaya yönelik: nesne hikâyeleri, anılar, fikir ve absürt senaryolar gibi daha serbest konular. Kısa bir hazırlık yapmadan doğrudan konuşmak için tasarlandılar.",
      },
      {
        question: "Sınıfta doğaçlama konuşma oyunu nasıl oynanır?",
        answer:
          "Sırayla bir öğrenci konuyu çeker ve 1 dakika konuşur. Dinleyenler kısa bir geri bildirim verir: ne iyi gitti, ne geliştirilebilir? Kimseyi eleştirmeden destekleyici olmak herkesi daha rahat konuşturur.",
      },
    ],
  },
];
