# Verlauf

Claude'un tuttuğu çalışma günlüğü. Her "sonuçlarıma bak" sonrası tarihli bir not eklenir.
Son incelenen log satırı en alttaki notta yazar.

## 2026-09-27 — sistem kuruldu

- Yeni sistem (bu repo) kuruldu: FSRS-6 zamanlayıcı, üretilen cümleler, Goethe B1 listesi.
- Veri: 671 fiil anlamı (197'si cümle kalıplı), 1481 artikelli isim.
- Önceki sistemden bilinen tekrarlayan hatalar (27.09.2026 durumu), yeni sistem bunları hedefliyor:
  dönüşlü zamiri unutmak · kelime sırası (nicht, nur, überhaupt) · sıfat sonları · Türkçe geçmiş zamanı
  Perfekt yapmamak · "senin" için sein- (doğrusu dein-) · fragen / bitten + Akk · wo? → Dativ ·
  ä yazmamak · wo(r)- soruları · glauben an ↔ denken an, reagieren auf karışıyor.
- Son incelenen log satırı: yok (log henüz boş).

## 2026-09-30 — n-Deklination, dönüşlü fiiller, mantık denetimi

- Yeni odak modları: n-Deklination (50 isim + 20 tuzak), Dönüşlü fiiller (77 fiil; Präsens / Perfekt / emir kipi).
- Düzeltilen hatalar: dönüşlü fiillerde Perfekt sein (sich umziehen → hat), ausziehen (evden) → ist, liegen/sitzen/stehen ist de kabul,
  Genitiv (des Arztes, des Sees), sich einigen tekil özne, eksik n-Deklination işaretleri (Geldautomat, Vorname, Familienname).
- Yapı: anlamdaşlar yanlış sayılmıyor, tanıtımda yazdırma, tekrar eden / bölgesel kelimeler çıkarıldı, ek isimlerde tanıtım çökmesi.
- Son incelenen log satırı: yok (log henüz boş).

## 2026-10-01 — verimlilik turu: Hızlı tur, paketler, kancalar, baştan savmaya karşı

- Yeni bölümler: **Hızlı tur** (seçmeli anlam + der/die/das, yeni kelimede ön test: bilinen kelime yük olmadan geçer),
  **Paketler** (12 sahne × 10 kelime + B1 metni + boşluk). Günlük plan şeridi: Hızlı tur → Paket → Karışık.
- Yeni veri: `quellen/woerter.txt` (592 sıfat / zarf / bağlaç …), `quellen/pakete.txt` (p01–p12), `daten/kancalar.js` (boş),
  isimlerde artikel ek kuralı (533 isim; -ung → die %100, -e → die %87 …).
- Karışık / Fiiller artık yalnız yazarak; seçmeli ve artikel soruları Hızlı tur'da. Hızlı tur'da öğrenilen ismin yazma kartı,
  tanıma / artikel kartı oturunca (S ≥ 3 gün) açılır; fiillerde hemen.
- Baştan savmaya karşı: düşünme süresi (1,2 sn), çok hızlı / boş cevap hedefe sayılmaz, dikkat dedektörü, okuma süreleri,
  birikme sınırı (yazma tekrarları birikince Hızlı tur da yeni kelime vermez), ara sonrası mesaj, gün eşiği (10 cevap).
- Takılan kelime: üç ayrı günde yanlış → log'a `leech`, Claude kanca yazar.
- Düzeltilen eski hata: kartın üstündeki durum satırı TR→DE sorularında cevabı (öğenin Almancasını) gösteriyordu.
- Son incelenen log satırı: yok (log henüz boş).

## 2026-10-02 — cümle sorusu: tam Türkçe cümle → Almanca; B1 önce

- Cümle sorusu artık özne / nesne / fiil parçaları yerine tam Türkçe cümle gösteriyor (`quellen/saetze.txt`: 849 Goethe örneği,
  612 fiil, elle çevrildi). İpucu: seviye 0'da Almanca fiil + hâller, 1'de sadece hâl kalıbı, sonra yok. Kalıp üretici yalnız yedek.
- Yeni kelime sırası B1 → A2 → A1 (Hızlı tur, Karışık, Kelimeler).
- Düzeltmeler: `essen` yazınca "das Essen anlamdaşı" uyarısı (doğru cevap önce kontrol edilir); isim örneğinde boşluk artikel + isim.
- Son incelenen log satırı: yok.

## 2026-10-02 — ilk log incelemesi (2026-09-30 17:12 – 2026-10-02 11:13)

- Hatalar: artikelsiz isim (Geld, Stadt, Urlaub), schenken ↔ schicken, wohnen Perfekt (hat), fahren Partizip (gefahren),
  du fährst, soru cümlesinde fiil başa, verschreiben, Apotheke yazımı. Düzeltmeler `daten/feedback.js`'te.
- Kendine not: 10 kez öneri "yanlış" iken 2–3 verdi (çoğu artikelsiz isim ve yanlış fiil). Nachname gerçekten doğruydu.
- Sistem hataları düzeltildi: essen anlamdaş döngüsü (aynı soru 11 kez geldi; ayrıca az önce cevaplanan kart 2 dk geri gelmez),
  büyük/küçük harf farkı "umlaut" sayılıyordu, tek harf yazım hatası "çekim" sayılıyordu, pakette doğru kelime yanlış biçim → küçük hata,
  artikel 3,5 sn'ye kadar doğru, Familienname için Nachname kabul, Vorname Türkçesi "ön ad".
- Son incelenen log satırı: 2026-10-02 11:13:05.

## 2026-10-02 — log incelemesi (11:13 – 12:34) + ilk yazma metni

- İlk metin (a01, hava, 114 kelime) düzeltildi: wurde/wollte, wenn/als, sıfat çekimi (des schlechten Wetters, das traditionelle Essen),
  sich vorstellen, Hoffe-cümlesinde fiil yeri; 3. madde (öneri) somut değil.
- Hatalar: widersprechen (Dat: Ihnen, Partizip widersprochen), vorschlagen (ayrılan; Prät. schlug), verzichten auf, sich bemühen um,
  artikel: der Nebel (3 kez das), der Schnee/Regen/Himmel, die Wolke/Luft, das Eis/Frühjahr/Training, die Kritik.
- Eklendi: 13 çeviri + 4 dönüşlü cümle (yeni öğrenilen kelimelerle), der Nebel için kanca.
- Son incelenen log satırı: 2026-10-02 12:34:09.

## 2026-10-03 — log incelemesi (2026-10-02 12:34 – 2026-10-03 12:13) + yapı değişiklikleri

- Hatalar: zweifeln an (daran, dass), verzichten auf, sich bemühen um ↔ bewerben, die Kritiken, Partizip'ler (geworden, getroffen + hat,
  brachte/gebracht, blieb), p02 (Anzeige, unterschreiben). Artikel: die Praxis (6× der), der Rat (4× das), der Regen, die Regel, die Geduld.
- Kendine not: 4 satırın hepsinde cömert (fast yerine falsch olmalıydı).
- Yapı: Hızlı tur'da fiil yok; Fiiller günlük plana girdi; çekim sorusu bütün fiillere (er-Präsens, Präteritum, Perfekt; modalda Perfekt yok);
  cümle aşamaları (ipuçlu boşluk → boşluk → tam cümle); Türkçe → Almanca seçmeli %75; yazma her gün; yazma birimi tanımadan bir gün sonra açılır.
- Eklendi: 6 fiil + 6 kelime cümlesi, die Praxis ve der Rat için kanca.
- Son incelenen log satırı: 2026-10-03 12:13:28.

## 2026-10-06 — log incelemesi (2026-10-03 12:13 – 2026-10-06 08:23) + tekrar döngüsü düzeltmesi

- Sorun (Tuna): yanlış yapılan öğe aynı cümleyle art arda geliyordu (sich verlaufen 3 dk'da 3×, reagieren auf, das Gedicht), diğer tekrarlar alta kalıyordu.
  Düzeltme: yanlıştan sonra oturumda yalnız 1 tekrar (6 soru sonra, başka cümleyle; Goethe boşluğu az önce sorulduysa çeviri cümlesi);
  orada da yanlışsa ertesi güne. Bugün yanlış yapılanlar kuyrukta öne geçmez (yalnız önceki günlerin yanlışları öne).
- Cümlesi olmayan 62 fiile 184 çeviri cümlesi (kalıp üreticili "fiil | özne | nesne" sorusu artık çıkmıyor).
- Hatalar: Partizip (verlaufen, gerechnet, geblitzt, vorgeschlagen, ist gekommen, getroffen), sich beschweren bei (3 gün yanlış → kanca),
  das Gedicht ↔ gedacht (kanca), widersprechen, zustimmen, sich wenden an, könnte/konnte, -eln: ich zweifle.
  Artikel: das Amt (2× der), die Operation, die Unterschrift, das Rezept (der/die), das Seminar, die Situation, der Roman, der Regen.
- Kendine not: 30 öneri satırının 27'sinde cömert (24'ünde sistem "yanlış" derken küçük hata / doğru verdi; özellikle çekim: fahrt, trefft, bliebt).
- Eklendi: 46 düzeltme (feedback.js), 2 kanca, 8 Partizip cümlesi.
- Son incelenen log satırı: 2026-10-06 08:23:05.

## 2026-10-06 (akşam) — tekrar düzeni

- Döngü: aynı öğe 12 soru arayla, günde en çok 4 (yeni) / 2 (eski); ekstra / Zayıflar da bu sınıra uyar; şıklar son 10 soruda tekrar etmez.
- Fiil anlamı (`bed`) kartları 3+ gündür alta kalıyordu (yalnız Fiiller bölümünde, tür dengesinde en küçük pay): gecikmiş kartlar artık öne.
- Çekim sınırı (6 soru ara, günde 5). "Metinde" kartı (her 5 soruda bir, gerçek metin cümlesi). Genç kartlara kısa aralık.
- Gerçek ilerleme dosyasıyla test: 175 soruda 1+ gün gecikmiş 199 → 100, öğe günde en çok 2×, en kısa ara 13 soru.

## 2026-10-08 — tek akış (Çalış), ünite 1 kapandı, kalıplar

- Tuna: çok fazla bölüm vardı → tek **Çalış** akışı (hedef 80): tanıma, yazma, cümle, yeni kelime / fiil ve her 7 soruda bir ara etkinlik
  (metinde boşluk — gerçek metinden, yalnız görülmüş kelimeler boşluk; eşleştirme; dinle–yaz; cümle dizme; günde bir paket tekrarı),
  25 cevaptan sonra fiil metni, 45'ten sonra yazma önerisi. Eski bölümler "Bölüm" listesinde odak olarak duruyor.
- Ünite 1 (Freundschaft und Beziehungen) kapandı: ünitede çalışılan 15 kelime tekrar listesine alındı (die Clique, die Mahnung, die Forderung,
  die Erwartung, die Behauptung, eingespannt sein, vor Gericht gehen, feststellen, sich einigen, erleichtern, beweisen, sich aufregen, schweigen,
  übertreiben, verhindern); çalışılmayanlar alınmadı. Ünite metinleri boşluklu metin havuzunda. Ünite metninde görülmemiş kelime artık boşluk olmaz.
- Fiil tanıtımında kalıp kutusu, fiil sorularının açıklamasında kalıp satırı.
- Test: 4 günlük simülasyon (tekrar aralığı ≥ 12 soru, öğe günde ≤ 4), gerçek ilerleme dosyasıyla 93 adım (dengeli tür dağılımı), e2e duman testi.

## 2026-10-08 (akşam) — veri incelemesi: bildiğin kelime neden hâlâ geliyor, cümle neden değişmiyor

- Gerçek ilerleme (2026-10-08 21:25): 249 vadeli kartın 141'i hiç sorulmamış ek birim (ausfüllen'in anlam kartı, der Pass'ın anlam / artikel kartı …),
  ~75'i hiç ya da son 3+ denemede yanlış yapılmamış öğelerden. Sebep: her kelimenin 3–5 ayrı kartı (anlam, artikel, yazma, cümle) ayrı takvimle,
  yeni açılan her kart bilinen kelimede de 2 günde 3 kez soruluyordu; A1 kelimelerin (werden, der Supermarkt) anlamı soruluyordu.
- Düzeltme: kardeş kredisi (yazarak doğru → aynı kelimenin anlam / artikel kartı ileri), öğrenme adımları yalnız bugün tanıtılan kelimede,
  iyi bilinen kelimenin yeni kartı ilk seferde doğruysa ~8 gün sonra, A1 anlam kartları yok, art arda 4+ doğru → 12–21 gün (seri).
  6 günlük simülasyon (günde 80 cevap): eski sistemde birikme 252 → 347, 6. gün 80 sorunun 48'i bilinen kelime; yenisinde 201 → 176, 21.
- Cümle hep aynıydı: 125 öğrenilen öğenin 102'sinde 3'ten az cümle. Cümle havuzu (kendi + Goethe örneği + okuma metinleri, son görülen tekrar seçilmez)
  ve 152 yeni çeviri cümlesi (67 öğe + cümlesi hiç olmayan 11 öğe). Şimdi 125 öğrenilen öğenin 124'ünde 3+ cümle (yalnız vor Gericht gehen'de yok).
- Fiil metni testi: 6 cevabın 6'sı Präteritum'du. Artık metindekinden başka zamana geçiş (Präsens / Präteritum / Perfekt dengeli) ve mastar sorusu,
  şıklar tipik hatalar (fliehte, ist geflieht, hat geflohen, fahrt).
- Küçük hatalar: ayrılabilen fiil dizini (fährt → abfahren sanılıyordu), "metinde" kartında cümle ortasındaki isim fiil sanılıyordu (Schienen → scheinen),
  eingespannt ipucu cevabı gösteriyordu, pakette artikelli cevap yanlış sayılıyordu, Goethe örnekleri yanlış kelimeye bağlanıyordu
  ("ein-" → einfach / eingespannt, "un-" → und) ve yarım örnekler ("Herr Huber ist bis zum") gösteriliyordu.
- Kanca: die Burg, sich beruhigen, sich wenden an, verzichten auf, die Geduld, sich verlaufen.
- Düzeltme listesi (feedback.js) bu notta yazılmadı; son incelenen log satırı hâlâ 2026-10-06 08:23:05.

## 2026-10-09 — "gerçekten biliyor musun?" listesi

- Tuna: 20–30 tekrarda bir rastgele kelime / fiillerle toplu kontrol istedi. Çalış'ta 20–30 cevapta bir 8 kelimelik liste: biliyorum / bilmiyorum, sonra anlamı görünür ("yanılmışım" ile geri alınır).
- Bilmiyorum: 3 örnek cümle (kendi + Goethe + gerçek metin), tanıma kartı unutuldu sayılır, oturumda ~8–12 soru sonra cümle içinde yeniden, bir hafta anlam sorusu cümle içinde, cümle kartı açılır, öteki kartlar en geç yarın.
- "Sonuçlarıma bak"ta `kontrol` / `bilmiyor` kelimelerine yeni cümle yazılacak.
- Aynı gün (Tuna): liste 10–15 kelime olsun, "emin değilim" de olsun, her tekrar böyle değerlendirilsin → **ön kontrol**: vadesi gelen kelime tekrarları önce listede
  (yazma sorusu varsa Türkçesi → Almancası, yoksa Almancası → anlamı), biliyorum = bugünkü tekrar yapılmış, emin değilim = hemen sorulur, bilmiyorum = sıklaşır + cümle.
  Gerçek veriyle: 136 vadeli → 3 liste + 60 soruda 73'e indi. Telefon genişliğinde yatay taşma (Bölüm listesi) da düzeltildi.

## 2026-10-11 — Ünite 2: fit und gesund bleiben

- Tuna'nın kitap listesi (112 kelime / kalıp): `quellen/unite2.txt` (örnek cümle + boşluk + Türkçe), 8 boşluklu metin (Claude yazdı), 2 yazma görevi.
  `@bis 2026-10-13`: o gün bitince ünite kendiliğinden kapanır, çalışılan kelimeler tekrar sistemine geçer (yeni: tarihle kapanma).
- Ana listede karşılığı olmayan 57 kelime eklendi (kimlikler değişmeden, hep sona): 23 isim `nomen_extra.txt`, 10 fiil `verben.txt` (kühlen, eincremen, leiden an,
  krankschreiben, aufbewahren, kämmen, empfinden, betragen, gelangen, kommen auf), 24 kelime / kalıp `woerter.txt`. der Knödel artık bölgesel diye atlanmıyor.
- Ünite metninde çekimli boşluk (Knödeln, creme, gewundert) kelimeye bağlanıyor; "…" yazmadan "entweder oder" kabul.


## 2026-10-09 — sonuçlar 10-06 → 10-08 (yan dalda kalmıştı, 13 Ekim'de bu dala taşındı)

- 320 satır. Çoğu doğru; zayıf noktalar: Partizip (gerechnet, geblitzt, geregnet, verzichtet, widersprochen, bemüht, gestritten),
  benzer kelime karışıklığı (sich verlaufen/verändern/verlieren, eingespannt/entspannt, beweisen/beschweren, aufregen/anstrengen, Gedicht/Geduld, Burg/Kunst),
  artikel (die Kunst, die Unterschrift, die Geduld, die Heimat, das Klima, das Projekt), çekim (werden: wurde, ist geworden; dürfen: durfte).
- Eklendi: 42 düzeltme (feedback.js), kanca (sich bemühen um; ötekiler zaten vardı), 10 çeviri cümlesi + glossen.
- Not: sistem notu bazı yerde cömert (öneri:falsch iken fast: hat verzicht, die Kält, der Kunst). 10-06 21:16 `dikkat cok-yanlis` — hava durumu kelimeleri toplu yanlış.
- Son incelenen log satırı: 2026-10-08 21:32:31.

## 2026-10-13 — birikme yayma, Ünite 2 uzatıldı, sonuçlar 10-09 → 10-11

- Tuna: "çok tekrar birikti, karıştır; yoğun tekrarlar yüzünden hiç dokunamadıklarım var." Durum: 535 kartın 359'unun vadesi geçmiş
  (günlük cevap 10-09'dan beri 174 → 64 → 18 → 0 → 0); birikme 150'yi aşınca hiç yeni öğe gelmediğinden Ünite 2'nin 112 kelimesine hiç sıra gelmemiş,
  ünite 13 Ekim'de kendiliğinden kapanıp 0 kelime aktaracaktı.
- Birikme yayma (`stauVerteilen`, TASARIM.md): vadesi dünden önce geçmiş kartlar günde 45 ile ileri günlere yayılır (o günün vadeli kartları sayılarak;
  önce gerçek tekrarlar en eski vadeden, en sona hiç sorulmamış ek birimler; öğrenme adımındakiler yerinde), asıl vade `urspr`; kuyruk bitince ertelenenler
  öne çekilir; birikmede de ünite kelimeleri gelir (yarı hızda); plan satırında `yayıldı: N tekrar`, açılışta mesaj.
  Gerçek dosyayla simülasyon (`tests/sim_stau.js`): 260 eski tekrar 8 güne yayıldı, bugün 66 tekrar; 90 adımda 22 ünite kelimesi + 5 ön kontrol listesi;
  kuyruk bitince 150 adımda ertelenen 238 → 103; ertesi gün dünden kalan 6. e2e duman testi geçti.
- Ünite 2 `@bis 2026-10-26` (hiç başlanmamıştı).
- "Metinde" cümlesi: dönüşlü fiilin cümlesinde dönüşlü zamir yoksa eşleşmez ("in einigen Gegenden" ≠ sich einigen, "die Krankheit verläuft" ≠ sich verlaufen).
- Sonuçlar (332 satır): düzensiz fiilde -t'li Partizip / -te'li Präteritum (gestreitet, verlauft, gefangt, leihte, nennte, geschah yerine geschehen),
  özne–fiil uyumu (Ihre Augen blitzt, Es folgt die Nachrichten, man fürchten), boşlukta sözlük biçimi (kühl→kühler, Regel→Regeln, nass→nasse),
  -heit/-e türetme (Kinderheit, Kält, Kälter), yakın kelime (frech/feucht, Antrag/Vertrag, einziehen/umziehen, verlassen auf/verzichten auf),
  artikel (das Projekt, die Unterschrift, der Nebel, der Wohnsitz, das Missverständnis; TR→DE şıkta die Politik/Mensa/Quittung).
  Kendine not cömert: folgt (richtig), gezweifelt (hat'sız richtig), Kinderheit, Kälter, Situtation, verlauft; makul: Veränderung, kühl, hâl yazılmadı.
- Eklendi: 56 düzeltme (feedback.js), 10 kanca (blitzen, zweifeln an, zustimmen, vorschlagen, sich eignen für, donnern, nass, die Regel, sich fürchten vor,
  sich verletzen), 56 çeviri cümlesi + glossen (bilmiyorum: eher, die Regel, der Hausmeister, durcheinander, das Sonderangebot, sich verlassen auf,
  sich fürchten vor, sich verlaufen · okuma: allerdings, anwesend, gleichzeitig, der Fall, weltweit · yeni: digital, das Missverständnis, fett, das Ziel,
  die Diskussion, eben, die Politik, folgen · takılan: zustimmen, vorschlagen, sich eignen für, donnern, blitzen, nass).
- Bilinen eksik: fiil metninde "fingen … an" (anfangen) fangen diye soruldu (ayrılabilir ön ek cümle sonunda; dizin tek kelimeye bakıyor).
- Son incelenen log satırı: 2026-10-11 17:45:24.

## 2026-10-14 — uygulama yeniden tasarımı (v4): Bugün ekranı, turlar, seri, PWA, verim

- Tuna: "uygulamaya hiç girmek gelmiyor, 300 tekrar birikti; daha çekici ve verimli olsun, benzer uygulamalara bak, kullanıcı simülasyonu yap."
- Yöntem: gerçek ilerleme dosyasıyla ekran kayıtları (`tools/film.js`: telefon / masaüstü / yeni kullanıcı / ertesi gün), 3 Tuna personası + UX uzmanı +
  öğrenme bilimi uzmanı kayıtları ve log'u inceledi; 5 konuda web araştırması (birikme ve verim, motivasyon, kart arayüzü, Almancaya özgü, PWA). Ayrıntı: TASARIM.md.
- Bulunanlar: telefonda soru kartı ekranın ortasından başlıyordu (üstte çipler, bölüm seçici, "248 tekrar birikmiş"); sonuç ve not düğmeleri ekranın altında;
  sayacın %80'ini öz-değerlendirme listeleri dolduruyordu; seçmelide 3,5 sn'den yavaş doğru "zor" sayılıp 101 cevap 2–4 güne çekilmişti (birikmeyi uygulama büyütüyordu);
  ön testte "biliyorum" 8 gün sonraya atıyordu ama ilk gerçek testte %37 yanlış; 2–3 Ekim'de 128 öğe (547 kart) açılması birikmenin kök nedeni.
- Yapılanlar:
  - Bugün ekranı (seri 🔥 + dondurucu ❄️, tur halkası, tek Başla, ⚡ klavyesiz 8 soru / 🧘 uzun 25 soru, günün işleri: Ünite / fiil metni / yazma / Zayıflar,
    odak kartları, bu hafta, B1 yolu), alt gezinti çubuğu (telefon), çalışırken yalnız kart + tur çubuğu (✕ / Esc).
  - Tur: 12 cevap, tur sonu özeti (doğruluk, puan, dakika, güçlenen / yakında tekrar, yarınki süre, seri), "bir tur daha". Günü kurtar = 10 cevap; günlük hedef uyarlanır (3–4 tur).
  - Seri dondurucu (7 günde 1, en çok 2), dün kaçtıysa bugün 2 turla onarım, ara verip dönünce ilk tur çift puan; puan emeğe göre; ses / titreşim / konfeti / kombo; cevaptan sonra Almanca seslendirme.
  - Telefonda sonuç alttan açılan panelde; yanlışta büyük "Devam" (sistem notu), "küçük hata say" / "aslında doğru" (artikel hatasında "doğru" yok); doğru yazmada panele dokununca geç.
  - Hızlı tekrar listesi tek tek kart (10 kelime), az önceki kelimenin cevabı altta + "yanılmışım"; iki kalem bir cevap; artikel kartı "biliyorum"la kapanmaz;
    "biliyorum"ların dörtte biri (tutma %80'in altındaysa yarısı) gerçek soruyla doğrulanır, tutma oranı gösterilir.
  - Notlama: seçmelide doğru = İyi (zor yalnız 15 sn üstü), artikelde 8 sn; ön test "biliyorum" = İyi (~2 gün) ve artikel gizli; fiil yazmada hâl notasyonu zorunlu değil;
    en çok 4 şık; şıklar 1,2 sn sonra ya da dokununca; tam cümle çevirisi seyrek (en pahalı tür).
  - Verim: yeni sınırı 8 kelime + 2 fiil, hedef hatırlama %85 (Ayarlar: Rahat / Dengeli / Sıkı), birikme eşiği iki günlük kapasite, birikmede kısa kartlar ve R'si yüksek önce,
    kelime başına günde tek kart (önce yazma; yanlışta kardeşler yarına), ilk gün öğrenme adımı kısaldı, ısınma ve art arda iki yanlıştan sonra kolay kart, ara etkinlik her 7 gerçek soruda.
  - Yeni kelime tanıtımı sade (ses düğmesi, ünite kitap cümlesi Türkçesiyle, ayrıntılar "daha fazla" altında, "bir kez yaz" isteğe bağlı), yeni öğrenilen kelime turda sayılır,
    bir fiile en az 3 isim / kelime. Bileşik isim artikel kuralı (son parça belirler, 204 isim).
  - Artikel 60 sn oyunu (kombo, rekor; vadesi gelen artikel kartı tekrar sayılır). İlerleme sayfası (seri, puan, 5 haftalık takvim, 7 günlük yük). Ayarlar sade (tur uzunluğu,
    ses, titreşim, tekrar yükü, takvim hatırlatıcısı .ics, ana ekrana ekleme; bölüm tabloları "Gelişmiş" altında).
  - PWA: manifest (kısayollar), service worker (çevrimdışı açılış, arka plandan dönünce güncelleme), ikonlar; iPhone ana ekran uygulaması ayrı başladığı için "ilerlemeni getir"
    (GitHub anahtarı) ve Safari'de "anahtarı kopyala".
- Testler: `tests/e2e_smoke.js` turlarla güncellendi (paket önce; akış için yeni sınırı testte 25), `tests/sim_stau.js` birikme yayma; ikisi de geçti.
- Son incelenen log satırı değişmedi: 2026-10-11 17:45:24 (bu not uygulama değişikliği).

## 2026-10-15 — v5: tek hafıza + soru merdiveni, Gramer, Prüfung, Konuşma, gece Claude işi

**İstek (14.10 akşam):** uygulama çekici ve verimli olsun, "biliyorum/bilmiyorum" soruları kalksın, Almanca çalışmanın tamamını kapsasın (gramer, sınav, Netzwerk neu K9–12), Claude gömülsün (düzeltme uygulamadan, içerik her gün yenilensin), her iş 1–2 denetçiden geçsin.

**Araştırma (ajanlar, raporlar scratchpad'de):** öğrenme bilimi (successive relearning, hatırlama > tanıma, ön testin bağlantısız çiftlerde işe yaramaması, FSRS yük eğrisi), Almanca didaktiği (artikel üretimin parçası, edatlı fiil tek birim, Stammform kök başına), uygulama incelemeleri (Anki/WaniKani/Duolingo/Clozemaster/Lingvist), alışkanlık, log analizi (liste sonrası bırakma %55 vs %27; "biliyorum" 84/84 test edilmemiş; 2–4 Ekim'de 147 öğe = birikmenin %78'i), kod haritası, Android, gramer müfredatı, Goethe B1 sınavı, çalışma yöntemleri. 3 tasarım + 2 hakem + sentez: `scratchpad/girdi/SPEC.md`.

**Yapılanlar**
- Çekirdek v5 taş 1–4 bitti (kern.js + göç/senkron + akış + ekranlar; her taş Opus denetçi + düzeltme; commit'ler a38610b…5b889c6). Taş 5 (yan bölümler tek hafızaya: ünite/paket/fiil metni/okuma/oyun) ve son kullanıcı simülasyonu bekliyor. `js/kern.js` (DOM'suz, `tests/test_kern.js` 379, `tests/test_goc.js` 76): öğe başına tek hafıza `m` (+ isimde `art`, düzensiz fiilde kök `S.kok`), basamak (B0 tanı → B1 seç → B2 yaz → B3 cümlede boşluk → B4 tam cümle), notu sistem verir (biçim ofseti, kısmi kredi, günde tek kalıcı yazım), seçim (`Kern.sec`: yeniden sorma → yeni parti → metin → kurtarma → R azalan), kota (genç öğe yüküne bağlı, en az 2), göç (547 kart → öğe; `kartenV3` yedeği, 30 gün gölge yazım, `v3Yetis`, `surum` işareti, boş cihaz yazmaz), cihaz başına gün sayaçları (`tageC`), log ayrı anahtarda. Kontrol listesi / ön test / rastgele kontrol kapalı.
- Gramer bölümü (`quellen/grammatik/*.txt`, `FORMAT.md`, `js/gramer.js`): 29 konu / ~870 alıştırma (5 tür), konu başına FSRS, hayalet tekrar, karışık tekrar; 4 grup Opus denetçiden geçti (satır satır düzeltme).
- Prüfung (`js/pruefung.js`): Lesen tam/mini prova (Übungssatz, süre, puan ×3,33, Teil tablosu, yanlışlar), Schreiben Teil 1–3 süreli, Sprechen sınav akışı (hazırlık 15 dk, partner sesi, 5 slayt, Teil 3 soru), sınav tarihi geri sayımı. Goethe metinleri okuma havuzundan çıktı.
- Konuşma: shadowing (dinle–tekrarla–kaydet), Sprechen Teil 1–3 kartları, Redemittel (`sprechen1/2/3`).
- Okuma: DW ses (`audio`), sesli oku. Üniteler: `@kapitel`, `@inaktiv`, Ayarlar'dan aç/kapa; Netzwerk neu K9–K12 (`unite3..6`, kapalı; kaynak: Klett Glossar OCR dökümleri + web özetleri, Tuna kitapla karşılaştıracak).
- Claude gömme: `.github/workflows/gece.yml` (Claude Code aboneliğiyle; `tools/istem_gece.md`, `istem_geribildirim.md`), `tools/feedback_json.js` → `log/feedback.json`, uygulamada "Claude'a şimdi baktır".
- Senkron/PWA: kart kart birleştirme, `cache: no-store`, kabuk önbellekten anında, manifest `id`, gün değişimi, seri rekoru geçmişten, Google Takvim hatırlatıcı, Artikel oyunu hedefe sayılmaz, toast/kombo/hover/paket Devam düzeltmeleri.

- `tests/sim_akis.js` "3 gün üst üste artış" ölçütü gürültüye karşı gevşetildi (toplam +6'dan az sayılmaz; +2/+3 dalgaları eski kodda da vardı).

**Aksilik:** 14.10 22:30 UTC'de oturum limitine takıldı, 05:00 UTC'ye kadar durdu; sabah 7 hedefi kaçtı, 12:00'ye ertelendi.

**Sorular:** Ünite 2 26.10'a kadar bitmeli mi (hızlandırma)? Günlük hedef 3 mü 4 tur mu? K9–K12 listeleri kitapla uyuyor mu? Sınav tarihi?
Son incelenen log satırı: 2026-10-14 19:35:21 (abr v063).

**15.10 öğle, canlıya alma:** Tuna sabah 09:18'de eski sürümde 25 cevap (14 doğru / 11 yanlış) verdi; canlı daldaki log commit'leri birleştirildi. Son testler: test_kern 379, test_goc 76, gramer, stichprobe, e2e duman (4 senaryo, göç 195 öğe / 70 vadeli), e2e arayüz, 14 günlük simülasyon geçti.
Test ölçütleri gerçek veriye göre düzeltildi: simülasyonda "3 gün üst üste artış" yerine "2. hafta ortalaması ve 14. gün başlangıcı aşmasın" (ilk günlerde cevaplanan kartlar 8–12 gün sonra birlikte dönüyor: yankı dalgası, büyüme değil); ikinci hatırlama sınırı parti boyuna bağlı (4 öğelik partide 7. soru); test sürücüsü kabuk hazır olana dek bekliyor (açılış yarışı).
(Düzeltme: yan bölümler zaten tek hafızaya yazıyordu — `hafizaYaz(…, { yan: true })`; ünite ekranı v5. T5 diye ayrı iş kalmadı.)

**15.10 öğleden sonra — Tuna'nın kararları, son simülasyon ve düzeltmeler**
- Kararlar: Ünite 2 şimdilik dursun (bitiş tarihi kaldırıldı, hızlandırma yok); günlük hedef önce az: 2 tur (`ayar4.rutin` bir kez uygular, Ayarlar'dan seçilince `ayar4.secildi` korur); yeni kelime tavanı 6 kaldı (boş cihazda 4 ile gün tek tura düşüyordu); K9–K12 listelerini Tuna kitapla karşılaştıracak; repo açık kalır, anahtar yok (repo + geçmiş tarandı); sınav tarihi yok, Prüfung çalışma şeması.
- Son simülasyon (3 Opus sınayıcı: telefonda Tuna kişiliği, masaüstünde yan bölümler, kod denetçisi): 46 bulgu, 15 kritik/yüksek. Düzeltildi (f5cfb53, bağımsız doğrulandı): sonuç paneli açıkken arka planda kapanınca cevap kayboluyordu (kritik), Android geri tuşu uygulamayı kapatıyordu, kök sorusunda Bilmiyorum anlam hafızasını sıfırlıyordu, Ünite 3 açılınca gelmiyordu / Ünite 2 kapanmıyordu, Prüfung Escape onaysız, Schreiben taslağı yok, Zayıflar boş, Konuşma sayacı Redemittel'i kapatıyordu, seri yan bölümleri saymıyordu, fiil metni → Okuma çöküyordu, yoklamada yanlış artikel gösterilmiyordu; tur uzatması (yanlış kaldıysa en çok +3), artikel flaşı aralığı, paket kartı, Ayarlar 2–5 tur, tur yan bölüme gidince saklanır, gramer karışık sonu, vb.
- İkinci doğrulamanın bulguları (5130cdb + bu commit): gizlenince cevap İŞLENMEZ, `localStorage` `almanca-tekrar-bekleyen` kaydı; gerçek kapanışta (pagehide) işlenir; arka planda öldürülürse sonraki açılışta bir kez işlenir (`arka planda kapandı`, 3 günden eski atılır, gün sayacı yalnız aynı öğrenme gününde). B2'de pk 0 ve S ≥ 3 öğeye ~%35 fiili/kelimesi verili cümle boşluğu (`bos0`). Tur uzatmasında bekleyen yanlışlar kalan yerlere sondan sığdırılır (kuyruk kaleminde `yer`: kendi sorusundan en az 1 soru sonra; 11+12, 12+13, 8+13 yanlışlarında ikisi de 14. ve 15. cevapta geliyor, tur 15'i aşmaz; sığan yoksa tur biter) — üçüncü doğrulayıcı ilk sürümde ikinci bekleyenin hiç gelmediğini buldu, düzeltildi ve 10 koşuda sınandı. Gelecek tarihli bekleyen kaydı atılır. Kök hatası `fehlTage`/leech'e girmez. Bugün: "Birikme büyüyor · …" (Toparlanıyor ile çelişmez). Yoklama bildi → `yoklamaBildi` (öldürülme yolunda da `yeni;bekannt`).
- Üç bağımsız doğrulama turu (Opus, salt okunur) geçti; kalan küçük notlar: bekleyen cevapta gün sayacı takvim gününe yazılıyor (karşılaştırma öğrenme günü), yoklama yanlışken öldürülme yolunda öğe yeniden yoklama olarak gelir (tanıtım yerine).
- Bilinen / sonraya: 2 turla birikme büyüyor (K=24 simülasyonu 83 → ~105; 3 turla 83 → ~64), Tuna'nın bilinçli kararı, Bugün ekranı söylüyor; yeni kelime kotası genç öğe yükü yüzünden haftalarca 2'de kalır; ünite metni boşlukları hafızaya yazılmıyor (yalnız sayaç); isim boşluğunda yalnız ek hatası (Nebel/Nebels) `falsch`; bileşik isimde `wortLuecke` tutmayınca bos0 yerine tam cümle; `#/liste` ile açılışta adres kalıyor; kök günlük sayacı/`turKelime` bekleyen işlemede güncellenmiyor; `kokYanlis` üreticisi yok.
- Testler: `tests/sim_akis.js` yük ölçütü tohum ortalamasına (yankı dalgası), `e2e_smoke` ikinci hatırlama parti boyu + ara tekrar payı, tur 12–15 cevap, aynı öğe ≥ 7; `e2e_ui` Bonus tur kabul; `tests/surucu.js` kabuk hazır olana dek bekler.

- (geri bildirim, otomatik) 2026-10-15 16:00: 21 düzeltme, son satır 2026-10-15 15:25:26
- (geri bildirim, otomatik) 2026-10-15 16:30: 0 düzeltme, son satır 2026-10-15 15:28:27

**2026-10-16 (gece işi, otomatik)**
- 15.10 16:02–16:20 oturumu: 6 tur (~70 cevap). Seçmeli yanlışlar: schneien/üşümek, sich fürchten vor (edat auf), Artikel karışıkları: Geduld (das→die), Preis (die→der), Praxis (der→die, leech), Rezept (die→das), Erlaubnis (der→die, leech), Wind (das→der). Yazma: Eis, bewölkt (yazım). Kök: bringen → gebracht, zustimmen → zugestimmt.
- Paket p05 (%58) ve p04 (%48) zayıf; 12 düzeltme `feedback.js`'e eklendi (Sonderangebot, Bargeld, Quittung, anmelden, Dozent, Referat, Kommilitone, Mensa …). `lesen-wort` (Schule metni) satırları basit kelimeler (neu), yeni cümle gerekmedi.
- `die Erlaubnis` için kanca eklendi (Praxis'in vardı).
- DW "Autorin: KI" sözlüğünden Goethe listesinde olanlar: Werk, gelingen, ankommen auf (+ metindeki Vorwurf, Zweifel, Qualität, Herkunft, Roman): 8 çeviri cümlesi + gloss.
Son incelenen log satırı: 2026-10-15 16:20:20 (tur akis).

**2026-10-17 (gece işi, otomatik)**
- 16.10 22:46–22:51 oturumu: 5 tur (~60 cevap). Seçmeli/artikel yanlışları: schneien (frieren/scheinen ile karıştı, 3. denemede doğru), Artikel: Preis (die→der), Kunst (der→die), Rezept (die→das, leech: 3 ayrı gün), Geduld (das→die), Diskussion (der→die), Luft (der→die). Kök: bleiben (geliebt), bringen (gebrachen), ausfüllen (ausgefühlt). Dikte: Kälter→Kälte. Yoklamada bilinip sonra yazmada yanlış olan yok; itiraz (`öneri:`) yok.
- 4 düzeltme `feedback.js`'e, Rezept için kanca. DW "Schuluniform" metninden (Forderung, Unterschrift, Schuld, Umfrage, Folge, verbieten, verlängern): 7 çeviri cümlesi + gloss.
Son incelenen log satırı: 2026-10-16 22:51:20 (tur akis).

**2026-10-17 (Tuna: "niye bu kadar az tekrar" + bugünkü cevapların kontrolü)**
- Durum: 186 hafızalı öğe, birikme 0, şu an vadeli yalnız 4 kök; yarın 32, ertesi gün 27 öğe vadeli. Genç (S<7) 95. Kota 2'de takılıydı: ilk 3 gün "göç", sonra "genç > 1,6 × kap" (kap 24 → 38; kap 48 ile bile 77 < 95). Tuna bugün 52 cevabı 5 dakikada bitirip iki kez "şimdilik bu kadar" gördü (tur `leer` ×2).
- Değişiklik (`Kern.kota`): genç freni yalnız birikme varsa 2'ye kısar; birikme 0 ise en çok 4; bonus turda birikme yoksa genç sayısına bakılmaz (+2, en çok +4). "+3 yeni" teklifi birikme yoksa günde 3 kez (`gs4().ekYeniTeklif` sayaç). test_kern 387.
- 17.10 12:55–13:01 (64 satır, 52 cevap, 3 tam tur + 2 boş): yazarak yanlışlar: gebrachen → gebracht (ikinci kez), anwiesig → anwesend, anwiesend → allerdings (önceki kelimeyle karıştı); dikte: "wir sollen" → "wir sollten" + virgül. Artikel 7 yanlış, 5'i "der" varsayımı: Kunst, Rezept, Diskussion (leech), Geduld, Ziel, Sonderangebot (seçmelide), Regen (die → der, leech). 11 düzeltme `feedback.js`, kancalar n0244 / n0973, 14 cümle (treffen, gleichzeitig, anwesend, allerdings, beide, Geduld, Ziel, Diskussion, Regen) + gloss.
- Not: 12 cevap/dk tempo (sek 1–5); seçmelide hızlı. Son incelenen log satırı: 2026-10-17 13:01:26 (prod w0011).

**2026-10-18 (gece işi, otomatik)**
- 17.10 13:01'den sonra yeni cevap yok (yalnız aynı oturumun kapanış satırları 13:01:31–46); düzeltme/kanca gerekmedi.
- En yeni DW metni (Schuluniform) zaten işlenmişti; metinden kalan B1 isimleri için 5 çeviri cümlesi + gloss: Alltag, Gemeinschaft, Opfer, Unterschied, Gesellschaft.
- Build/test: `tools/build.py`, `test_grammatik`, `stichprobe 1` geçti.
Son incelenen log satırı: 2026-10-17 13:01:46 (tur akis).

**2026-10-18 (Tuna: bugünkü alıştırma + "günde 6–7 dk az değil mi?")**
- 11:23–11:31: 60 cevap, 6 tur (2 tam, 4'ü "şimdilik bu kadar": vadeli bitti). 17 tanıtım (Ünite 4 / K10 Werte açılmış: Toleranz, Fairness, Ehrlichkeit, Gerechtigkeit, Gleichberechtigung, Hilfsbereitschaft, Zivilcourage, Solidarität, Würde, Vorurteil; + fahren, entstehen, bewegen, Wert, Erziehung), yoklamada bildi: bereit, der Respekt. Ayarlar: turHedef 4, ret 0,90.
- Yazarak: Tolerans → Toleranz, Gedichkeit → Gerechtigkeit, Gleichbereitschaft → Gleichberechtigung, Soliderität → Solidarität, die Würde → der Wert (aynı partide karıştı), worden → geworden (werden tam fiil), metin boşluğu festgestellt (boş), dikte yalnız noktalama.
- Artikel: dünkü aynı 6 kelime yine yanlış (Sonderangebot, Ziel, Kunst, Rezept, Diskussion, Geduld); Ziel leech → kanca. Seçmelide die Wert, Erziehung bilmiyorum.
- Süre sorusu: vadeli az (bugün 2; yarın 55, 5. gün 33): tur kısa çünkü tekrar bitti, kota 4 + bonus/teklifle 15 yeni açıldı. 8 düzeltme, 13 cümle + gloss.
Son incelenen log satırı: 2026-10-18 11:31:35 (erk n0322).
(geri bildirim, otomatik) 2026-10-18 12:00: 1 düzeltme, son satır 2026-10-18 11:58:42

**2026-10-18 (Tuna: gramer "yavan" + akşam tekrarı)**
- Gramer: 29 → 44 konu, 839 → ~2900 alıştırma. Yeni konular: Perfekt, Modalverben, trennbare Verben, Wechselpräpositionen, Präp. + Dat/Akk, lokale / temporale Präp., Verben mit Präpositionen, Verben mit Dativ, Nomen-Verb-Verbindungen, Partizip als Adjektiv, Konjunktiv II Vergangenheit, Artikelwörter, statt/ohne … zu, Verbstellung. Eski konuların hepsi ~57–90 alıştırmaya çıktı.
- Yeni alıştırma türleri: `ceviri` (Türkçe → Almanca), `text` (çok boşluklu metin), `eslestir`, `kategori`, `dinle` (dikte); eskiler: luecke, wahl, ordnen, fehler, umform. Her içerik grubu ayrı denetçiden geçti; son grubu (Komparation, n-Dekl., Türkçe hatalar, weil/dass) ben denetledim.
- Motor düzeltmeleri: cümle dizmede virgül yok sayılır (virgüllü cevaplar hep yanlış çıkıyordu); kaynaşmamış edat (in dem / im) `fast` + `kaynaştırma`; çok boşluklu soruda seçenekler takım olarak eşleşir (rufe…an / werde…anrufen karışmaz); telefonda kelime çipleri taşmıyor, "-e mi -en mi" tiresi kopmuyor. Öz denetim: 2492 alıştırmanın (fehler hariç) kendi cevabı doğru sayılıyor.
- Akşam tekrarı: ilk cevap 13:00'ten önce ve üzerinden ≥ 8 saat geçtiyse Bugün'de isteğe bağlı kart; bugün yeni / yanlış / R < 0,9 öğeler, akşam en çok 15. Bugün yeni ya da yanlış olanın hafızası akşam bir kez daha yazılır (öğrenme adımı). Test: `tests/e2e_aksam.js`.
- Simülasyon (gerçek kayıt, 202 öğe, günlük yük ≈ 40): günde 48+ cevapta birikme iner; 36'da ~100'de sabit; yalnız hedef (24 cevap) yapılırsa 2. haftada %14 büyür, yeni kelime günde 2'ye kısılır. `sim_akis` ölçütü: yük > K ise "büyümüyor" ölçütü.
- Açık: FORMAT'taki "wegen + Dativ = fast" motorda uygulanmıyor (tam yanlış sayılıyor).

**2026-10-19 (gece işi, otomatik)**
- 18.10 11:58'den sonra: akşam tekrarı (22:20, 15 cevap) + 19.10 sabah 3 tur (07:16–07:22, 39 cevap). Yazarak yanlışlar: Toleranz, Ehrlichkeit, Fairness, Gerechtigkeit (akşam, harf karışması / önceki kelimeyle karışma), Hilfsbereitschaft, Gleichberechtigung (bilmiyorum), Vorurteil (bilmiyorum), Erziehung (bilmiyorum), flexibel (bilmiyorum), ebenfalls (beide ile karıştı), Karriere, Entscheidung (yalnız "die"). Artikel: Vorurteil, Toleranz (der → die/das), Rezept (die → das, üç gündür). Dikte atlandı ("Ich kann nicht hören"). `yeni;bekannt` yok.
- 16 düzeltme `feedback.js`'e (seçmeli artikel yanlışları toplu: Vorurteil, Toleranz). DW "Schuluniform" metni zaten işlenmişti, kalan B1 kelime yok; bunun yerine takılan 10 kelimeye çeviri cümlesi + gloss (Ehrlichkeit, Fairness, Hilfsbereitschaft, Zivilcourage, Toleranz, Karriere, Entscheidung, flexibel, ebenfalls, Rezept). -ung/-keit/-schaft hep die kuralı düzeltmelerde vurgulandı.
- Build/test: tools/build.py, test_grammatik, stichprobe 1 geçti.
Son incelenen log satırı: 2026-10-19 07:22:29 (tur akis).

**2026-10-19 (Tuna: "niye kelimeler level atlamak yerine 60 gün tekrara düşüyor")**
- Sebep 1: göçte eski kartların S'i (v3'te "biliyorum" / kolay işaretli, yalnız seçmelide görülmüş: Nebel, Service … S 17–57) hafızaya aynen geçti ve pk kapısı (pk 0 → 7 g) göçte uygulanmadı: 47 kelime 16–60 gün vadedeydi, seviyesi Tanıyor/Yazıyor'da kaldı.
- Sebep 2: S zaten yüksek bir kelimeye tek doğru yazma (Service, 19.10 22:03) S'i 57'ye çıkarıp 57 gün sonraya attı; cümle basamağı hiç sorulmadan seviye "Oturdu" görünüyordu.
- Düzeltme (`Kern` basamak kapısı): `m.bm` = kanıtlanan en yüksek basamak; sonraki soru en çok bir basamak yukarı; aralık bm 1 → 7 g, 2 → 14 g, 3 → 30 g, üst basamakta 60 g; seviye ≤ bm. Açılışta eski hafızalara uygulanır: 62 kelimenin vadesi kısalır, 17'si hemen vadeli. Görünen seviye kanıtlanan basamağa iner (137 kelime bir basamak: eskiden S'ten hesaplanıyordu). İtiraz düğmesi telefonda 48 px. Duman testinde iki rastgele hata (aynı gün artikel + anlam ayrı hafıza; boş durumda ilk tur leer) giderildi. test_kern 450.

**2026-10-20 (gece işi, otomatik)**
- 19.10 22:00 akşam tekrarı + 20.10 08:30 tur. Yazarak yanlışlar: Minderheit (Mindheit, sonra Meistenschaft), Missverständnis (harf düşmesi), fließend (fleißig ile karıştı), essen (das Essen yazdı), bleiben Partizip (gebliebt), Gemeischaft; dikte "bilmiyom". Artikel flaşı: Kunst, Rezept, Diskussion, Missverständnis yanlış; seçmelide yine der Toleranz / der Vorurteil / der Gedicht / der Sonderangebot / das Umgang (-ung/-keit/-schaft → die; Vorurteil/Gedicht/Sonderangebot → das).
- Yoklamada bilip sonra yanlış: yok. 8 düzeltme `feedback.js`'e. DW metni yeni değil (Schuluniform işlenmişti): bunun yerine takılan kelimelere 9 çeviri cümlesi + gloss (Zusammenleben, Umgang, Minderheit, Gemeinschaft, Kunst).
Son incelenen log satırı: 2026-10-20 08:31:55 (tur akis).

**2026-10-21 (gece işi, otomatik)**
- 20.10 08:31'den sonra yeni log satırı yok; yalnız günün içeriği. DW "Fast-Tech und das Problem mit dem Müll" sözlüğünden Goethe B1 kelimeleri: Gerät, Schaden, Reparatur, Umwelt, Qualität, Energie, verursachen, ersetzen → 9 çeviri cümlesi + gloss.
Son incelenen log satırı: 2026-10-20 08:31:55 (tur akis).

**2026-10-22 (gece işi, otomatik)**
- 21.10 21:13–21:19 arası 5 tur (~63 cevap) + 1 gramer. Yazarak yanlışlar: Wettbewerb (die), vorschlagen → empfehlen, anwesend → allerdings, blitzen boşluğuna donnert, sich wundern über → sich reagieren auf, Antrag → Vertrag, adjektiv: gebrahute. Dikte Erziehung: Erzihung / ihre kinder / verantworlich. Bilmiyorum: Bedürfnis, drüben, fett. Seçmelide: Toleranz ve Vorurteil yine yanlış artikel, Gymnastik, Regel, Wetterbericht artikel karışıklığı, feucht ↔ glatt. Artikel flaşı: Rezept (der), Diskussion (das), Missverständnis (die; `leech`), Bargeld, Service yanlış. Yoklamada bilip sonra yanlış: yok.
- 11 düzeltme `feedback.js`'e. DW metni yeni değil (Fast-Tech işlenmişti): bunun yerine takılanlara 6 cümle + gloss (Bedürfnis ×3, Missverständnis, Gymnastik, Wettbewerb). Build / test_grammatik / stichprobe 1 geçti.
Son incelenen log satırı: 2026-10-21 21:19:49 (gram g:adjektiv:60).

**2026-10-23 (gece işi, otomatik)**
- 22.10 19:10–19:14 arası 4 tur (~48 cevap). Yazarak yanlışlar: mild → nass, drinnen (drünnen), zustimmen kökü (zustimmt), können kökü (yalnız konnte), vorstellt (vorgestellt), dikte "ihm" (eben). Artikel flaşı yanlışları: Regel, Erlaubnis, Wetter, Praxis, Heimat (hepsi das/der → die; Heimat `leech`, 3. gün), Behörde (seçmelide der). Seçmeli artikelde yine -ung/-e/-ik/-is gibi die kalıpları karışıyor. `yeni;bekannt` yok.
- 12 düzeltme `feedback.js`'e, Heimat'a kanca. DW metni yeni değil (Fast-Tech işlenmişti): takılanlara 11 çeviri cümlesi + gloss (Heimat ×2, Erlaubnis, Praxis, Behörde, Wetter, mild, drinnen, zustimmen ×2, vorstellen).
Son incelenen log satırı: 2026-10-22 19:14:37 (leech n0524).

**2026-10-25 (gece işi, otomatik)**
- 22.10 19:14 sonrası: 24.10 sabah turu + 25.10 09:24–09:37 (~3 tur). Yazarak yanlışlar: bringne, einspanned, Semestar / Semester↔Seminar karışıklığı, Traning, Wetervorhersage, Qlique; boş/bilmiyorum: Referat, Tüte, Fall, ebenfalls, beweisen. Benzer/zıt karışıklıklar: trocken↔feucht, entlang↔während, Donner↔donnern, Wettervorhersage↔Wetterbericht. Artikel: Roman (das), Vertrag (die). Metinde boşluk 0/2 (Umgang, entsteht). Tablette cümlede çoğul unutuldu. Leech: Situation, eingespannt sein, Wetter, Tablette, Donner, beweisen (6 kanca). Yoklamada bilip sonra yanlış: yok.
- 30 düzeltme `feedback.js`'e, 16 çeviri cümlesi + gloss (Referat, Tüte, Fall ×2, Gefahr, Donner, Situation, Tablette, eingespannt ×2, beweisen ×2, herausfinden ×2, umgehen mit ×2). DW "Kühlschrank / Bedrohung" metni yeni: Gefahr, herausfinden, umgehen mit işlendi.
Son incelenen log satırı: 2026-10-25 09:37:12 (tur akis).

**2026-10-24 (Tuna: "bir yerde hata aldım" + metin ipucu okunmuyor + ses kayıyor)**
- Hata: 24.10 gece işi başarısız. GitHub kullanıcı adı mahmutarsla → TunaArslankaya oldu; zamanlanmış iş eski adla tetiklendi, claude-code-action adı GitHub'da bulamayıp "bot" saydı ve durdu ("actor not found"). `gece.yml`: `allowed_bots: "mahmutarsla"` (yalnız eski ad). Uygulamanın GitHub deposu artık site adresinden (`sahip.github.io`) türetiliyor; README adresi `tunaarslankaya.github.io`.
- Metinde boşluk: anlam ipucu 18 harfte kesiliyor, kutu kelime boyunda kalıyordu ("(biriyle) il…"). İpucu ilk anlam, en çok 24 harf; kutu ipucu kadar geniş.
- Ses: internetten gelen ses (Google Deutsch / Online Natural) seçiliyordu ve geç başlıyordu; soru değişince yalnız `speaking/pending` doğruysa kesiliyordu, başlamamış ses sonraki soruda çalıyordu (gecikmeli sahte ses motoruyla ölçüldü: eski kodda 16 okumanın 8'i başka soruda). Yerel ses önce, kesme koşulsuz, kendiliğinden geçiş başlamamış sesi de bekler (en çok 2,5 sn): yeni kodda başka soruda çalan 0.
- `Kern.aralikKisalt`: zaten vadeli hafızanın vadesini her açılışta yeniden yazmıyor.
- Simülasyon (gerçek kayıt): 118 vadeli, günlük yük ≈ 37; günde 36 cevapla ~120'de sabit, 60 cevapla 2 haftada ~64. `sim_akis`: yük > K iken 7. gün düşüş ölçütü de uygulanmaz (yalnız büyümeme).
- Log: 22.10 19:14'ten sonra cevap yok (23.10 çalışılmadı, seri dondurucusu kullanıldı; 24.10 açıldı, cevap yok).
Son incelenen log satırı: 2026-10-22 19:14:37 (leech n0524).

**2026-10-26 (Tuna: "ne zaman Oturdu'ya geçecek, ne kadar birikme var, dün 180 tekrarda 2 yeni")**
- 25.10: 166 cevap (12 tur + akşam), 2 yeni (birikme varken kota 2). 84/165 soru seçmeli: 26 ısınma (her turun ilk 3'ü), 15 yanlış sonrası tekrar, 11 kurtarma, 10 akşam. Seviye: bm 1 118, bm 2 83, bm 3 17, B4'e ulaşan yok; ilk Oturdu adayları n0361, v069, n0889 (29 gün sonra tam cümle).
- Basamak eşiklerini düşürme denendi, Tuna istemedi ("aşırı kolay yapma"): geri alındı. Yalnız ısınma günün ilk turuna indi (Tuna onayıyla).
- Akşam istisnası: akşam ilk kez sorulup yanlış yapılan öğenin aynı turdaki yeniden sorusu ikinci kez yazıyordu (e2e_aksam yakaladı); istisna artık yalnız ≥ 4 saat önce yazılmış hafızaya.
- `sim_akis` yük tahmini artikel hafızasını da sayar (anlam+artikel ≈ 58/gün; yalnız anlamla 33 görünüp ölçüt yanlış kalıyordu).
- Kota freni (Tuna: "günde 120 cevap veririm, 2 yeni az"): kapasite artık günlük hedef (24) değil, son 7 günde çalışılan günlerin cevap ortalaması (≥ hedef, ≤ 150). Bugün: 2 → 4 (+ bonus turlarda 2–4). Simülasyon günde 120 cevapla: günde 4–9 yeni, vadeli 89 → ~35.

**2026-10-26 (gece işi, otomatik)**
- 25.10 akşam 22:49–22:52: akşam tekrarı (12 cevap, hepsi doğru) + kısa tur (15 cevap, 3 yanlış). Yazarak yanlışlar: Situaiton (yazım), der Not → die Not, glatt → nass, dürfen Präteritum "dark" (durfte). Metinde eben ↔ drüben karışıklığı. Yoklamada bilip sonra yanlış: yok. Leech yok.
- 5 düzeltme `feedback.js`'e. DW metni yeni değil (Kühlschrank işlenmişti; sözlüğündeki kelimeler Goethe listesinde yok): takılanlara 7 çeviri cümlesi + gloss (Situation ×2, Not, glatt ×2, dürfen ×2).
Son incelenen log satırı: 2026-10-25 22:52:45 (tur akis).

**2026-10-26 (Tuna: "bildiğim kelimeler takılıyor, zor sor; cümle yazma yüzeysel") — 5 ajan + denetçi**
- Teşhis: die Quittung (S 1,8) hep B1 seçmelide döngüde; die Praxis artikel flaşı; artikel ve paket hafızasına yanlışlıkla pk kapısı (≤ 7 g) uygulanıyordu; tam cümle (B4) hiç sorulmamış, tam cümle kontrolü tek referans + G.pruefen.
- A (kern): zor soru (`m.ds` ≥ 2 → bm + 1 ipucusuz, turda ≤ 3, doğruysa not 4); artikel / paket kapısız. B (grammatik.js): `G.cumleKontrol` (kelime hizalama, etiketler, geçerli dizilişler, birden çok hedef). C (app.js): tam cümle sonucu kelime kelime renkli, alternatif çeviriler, kademeli yardım (ilk kelime, kelime bankası; ipucu sayılır), zor soru rozeti. D (içerik): ~430 satır: 14 düzeltme, ~316 alternatif (` || `), 215 yeni B1 cümlesi + glossen. E: Cümle atölyesi (js/cumle.js; diz / çevir / kur; hafızaya yazmaz, kur cümlelerini gece Claude düzeltir).
- Denetçi bulguları ve düzeltmeler: zor soruda yazım hatalı ya da itirazlı cevap seviye atlatıyordu → bm yalnız tam doğru + itirazsız; fiil yeri / kelime sırası fast ama m3 → m2 (`cumleYapi`); soru / emir / bitte cümlelerinde varyant dizilişi doğru sayılıyordu → kapatıldı; özne / nur / sonst eksikliği affediliyordu → falsch; mir ↔ mich → falsch + dönüşlü zamir; Bürgeramt çevirisi (vatandaşlık dairesi → nüfus müdürlüğü / belediye vatandaş bürosu), v466 TR, n1316 Vermieterin cümlesi. Alternatif çeviride hedef kelime her hedefin kendi biçimiyle (geregnet / regnete). Zor soruda glossen görünür (hedef dışı kelimeler).
- Açık (düşük): denetçi bulgusu 6 (listede olmayan doğru çeviriler falsch; itirazla kurtarılır, gece Claude haklı itirazları ` || ` ile ekler); eş anlamlı ayrımı için baş harf ipucu zor yazmada da görünüyor.
- Testler: test_kern 515, test_grammatik, test_goc 76, e2e_smoke / ui / aksam, sim_akis geçti.

**2026-10-27 (Tuna: dikte "noktasız = küçük hata" + GitHub hatası)**
- Dikte / ünite yazma kontrolü (`uPruef`): normalleştirilmiş eşleşmede noktalama ve ae/oe/ue/ss farkı da `fast` sayılıyordu ("Ich bin eben erst angekommen" noktasız → küçük hata). Artık yalnız büyük/küçük harf farkı `fast`.
- Gece işi 27.10 düştü: Claude `daten/feedback.js`'e tek tırnaklı metin yazdı (SyntaxError), `feedback_json.js` adımı hata verdi, iş commit'lenmeden bitti (26.10 incelemesi kayboldu). Kullanıcı adı sorunu çözülmüş (Claude çalıştı). İstemlere (gece + geribildirim) `node --check daten/feedback.js / kancalar.js` ve tırnak kuralı eklendi.

**2026-10-27 (Tuna: "9 Kasım'da B2 kursu, o vakte kadar B1'i bitirmem lazım") — 3 araştırma + 5 uygulama + 2 denetim (Opus)**
- Araştırma sentezi: günde 4–15 dk, cevapların %66'sı tanıma; 44 gramer konusundan 42'si hiç açılmamış (arayüz grameri "isteğe bağlı ikinci iş" sunuyordu; `tuerkisch-fallen` kartsız açık kaldığı için ikinci iş hep "gramer tekrarı" çıkıyordu); artikel hatalarının ~%60'ı "der" varsayımı; B2 kitaplarının (Aspekte neu B2 / Sicher! B2) ilk üniteleri Mittelfeld, Negation, zweiteilige Konnektoren, Vergleich, "es", nominal↔verbal, Relativ, edatlı isim/sıfat tekrar eder.
- P1 gramer tanı testi + sprint sırası + tur API (js/gramer.js); P2 Bugün sprint ekranı (geri sayım + kelime · gramer · beceri blokları, 9.11 geçiş kartı, İlerleme haritası, Ayarlar kurs tarihi); P3 ana turda adım 5/10 gramer sorusu; P4 4 yeni konu (nominal-verbal, praep-nomen-adj, es-korrelat, vergleich) + 5 teil + B2 Redemittel (48 konu, 3208 alıştırma); P5 frek / sik (sık 300), yeni sırada ünite:sık 2:1, aynı ünite grubundan günde ≤ 2, artikel kural notu.
- Denetim düzeltmeleri: es-korrelat `Das` çeldiricisi / das alternatifi, passiv:154 / :164, nominal-verbal `Da …` alternatifleri, negation:83 `nicht`; "hep" yalnız -ung/-heit/-keit/-schaft/-tät; sık listesinde eş sesli kayıtlar (das Wort söz, das Rad, das Teil, Ausdruck çıktı) ve çift kayıtlar ayıklandı; turda yarım kalan gramer sorusu gramer bölümünü kilitliyordu; Kern.birlestir gram (konu başına son etkinlik, hayalet + tanı birleşir) ve sprint (z damgası); hayalet adım-1 oturum sıfırlanınca hazır.
- Açık (orta): turdaki gramer sorusunda yanlışta iki Devam basışı, Bilmiyorum'dan sonra itiraz düğmesi; tanı oturumu 25'ten önce bırakılırsa blok ✓ olmaz; geçiş kartı takvim gününe göre (04:00 değil). Kitap: Tuna Aspekte neu B2 dedi, emin değil (Netzwerk neu olabilir) → kitap belli olunca ünite eklenecek.
- Testler: test_kern 562, test_grammatik, test_goc 76, pruef 48/0, e2e_smoke / ui / aksam, sim_akis geçti.
- 28.10 (Tuna: "sırf bundan grameri bilmiyor demesin"): gramer cümle kontrolünde yalnız anlam zarfı / parçacığı (noch, schon, auch, leider …) eksik ya da fazlaysa `fast` + `eksik kelime, zarf`; tanı testinde konuyla ilgisiz küçük hatalar (zarf, yazım, büyük/küçük harf, kaynaştırma) konuyu `zayif` yapmaz. dann / danach / zuerst / trotzdem / so / doch / ja konu hedefi olabildiği için listede değil. Tuna'nın web adresi: eski mahmutarsla.github.io güncellenmiyordu → tunaarslankaya.github.io + GitHub anahtarını yeniden girme.
- 28.10 (Tuna: "von meinen Eltern teknik olarak doğru değil mi"): FORMAT 4.7'deki konuşma dili kuralı motorda yoktu. Gramer boşluğunda Genitiv yerine `von + Dativ` ve `wegen / trotz / während / statt + Dativ` → `fast` + `konuşma dili (yazıda Genitiv)`. Bilinen gevşeklik: -er Genitiv'de (dişil / çoğul ayrımı) Dativ -er ve -en ikisi de kabul.
- 28.10 (Tuna: "Diese Aufgabe sind nicht lösbar"): gramer tam cümle kontrolünde tek fark aynı fiilin başka kişi çekimiyse (sind → ist, hat → haben, kann → können …) `fast` + `fiil çekimi (özne uyumu)`; haben ↔ sein (yardımcı fiil seçimi) yine falsch. Eskiden falsch + yanlış etiket "yardımcı fiil".
- 28.10 (Tuna: "sorularda gerçekten bilmiyorum butonu olsun, bilmediklerimi işaretleyeyim"): Gramer'in her alıştırma türünde (seçmeli, eşleştir, kategori, normal setler dahil) „Bilmiyorum“ (yazı kutusu yoksa `0` tuşu); sonrasında itiraz düğmesi yok, başlık "✗ Bilmiyorum". Yeni `S.bilmedik` + Zayıflar → **Bilmediklerim** listesi: ana tur, gramer ve Cümle atölyesinde „Bilmiyorum“ denen kelime / gramer teil'i; başka günlerde iki doğru → "artık biliyorsun". Kelimeler "Zayıfları çalış"a girer, gramer satırı kural sayfasını açar; cihazlar arası birleşir. Gece işi gramer `bilmiyorum` teil'lerine 3–5 yeni alıştırma yazar.

**2026-10-28 (gece işi, otomatik)**
- 25.10 22:52 sonrası 322 satır (26.10 sabah, 27.10 öğleden sonra + akşam, 28.10 sabah + gramer tanı oturumu 2). Yazma yanlışları: artikel karışıkları (der Humor ×2, Wetterbericht, Supermarkt, Gewitter), yazım (Behauptung, Feuerwehrmann, alarmieren), kelime karışıkları (anwesend ↔ allerdings, bereit ↔ beide, drüben ↔ drennen). Çekim: fahren, kommen (ist gekommen), bleiben (geblieben). Seçmeli artikel yanlışları toplu: Vorurteil (das ×2 die dedi), Missverständnis (die dedi ×2), Wetter, Politik, Regel, Not, Behörde, Nebel, Geduld. Leech: allerdings, Politik, anwesend, Vorurteil, Nebel (Nebel kancası vardı). Yoklamada bilip sonra yanlış: yok.
- 25 düzeltme `feedback.js`'e, 4 kanca (allerdings, anwesend, Vorurteil, Politik). DW metni (Proteinprodukte) sözlüğündeki kelimeler Goethe listesinde yok; takılanlara 10 çeviri cümlesi + gloss (Vorurteil ×2, Nebel ×2, Politik, anwesend ×2, allerdings ×2, Ehrenamt).
Son incelenen log satırı: 2026-10-28 11:19:09 (gram g:verbstellung).

**2026-10-29 (gece işi, otomatik)**
- 28.10 11:19:09 sonrası yeni log satırı yok; düzeltme / kanca yazılmadı. DW metni (Proteinprodukte) aynı, sözlüğündeki kelimeler (Allergie, Wachstum, Umsatz, Übergewicht, Pubertät, Niere, Pulver …) Goethe B1 listesinde yok; yeni cümle eklenmedi.
Son incelenen log satırı: 2026-10-28 11:19:09 (gram g:verbstellung).

**2026-10-30 (gece işi, otomatik)**
- 28.10 11:19:09 sonrası 82 satır (29.10 akşam 1 tur, 30.10 sabah 5 tur + metin). 19 düzeltme `feedback.js`'e. Yazma yanlışları: n0076 Aufnahme (iki kez rastgele harf, "bilmiyorum" yerine), x1565 Vereinsmitglied (artikel + yazım), x1478 Frühjahr (leech), n0137 Behörde (leech, Amt ile karıştı), kelime karışıkları (Geduld↔gerecht, Würde↔Wert), yazım (Schirm, Kälte, Gymnastik). Metinde boşluk u4:t1 0/3 (löschen, bewältigen, Solidarität; Passiv Partizip). Gramer: adjektiv:63 keine guten. Dikte: du hast. Seçmeli artikel yanlışları toplu: Vereinsmitglied (der dedi ×3), Frühjahr, Gymnastik, Wert (der/das).
- 2 kanca (Frühjahr, Behörde); 12 yeni çeviri cümlesi + gloss (löschen, bewältigen, Vereinsmitglied, Patenschaft, Aufnahme, Organisation, Solidarität). DW metni aynı (Proteinprodukte), Goethe listesinde yeni kelime yok. `bilmiyorum`: yalnız n0875 yoklamada (sonra doğru).
- Dikkat: 30.10 11:32 son8 yanlış 5; çok hızlı turlar (dk:1–2), rastgele harf cevapları.
Son incelenen log satırı: 2026-10-30 11:33:39 (erk n1372).

**2026-10-31 (gece işi, otomatik)**
- 30.10 11:33:39 sonrası yeni log satırı yok; düzeltme / kanca yazılmadı. Yeni DW metni (Deutschland und seine Kolonialverbrechen): Goethe B1 listesinden yalnız Soldat (x1486, nomen_extra) ve Pflicht (n0903, cümlesi zaten var); Soldat için 2 çeviri cümlesi + gloss eklendi.
Son incelenen log satırı: 2026-10-30 11:33:39 (erk n1372).
- 31.10 (Tuna: "gramer sorularında alıştırma sayısı az değil mi?"): havuz az değil (48 konu, 3208 alıştırma, konu başına 55–90), set kısaydı. Giriş seti 5 → 10 (3 × z1, 4 × z2, 3 × z3, her teil, ≥ 4 yazarak), tekrar seti 3 → 5 (+ zayıf teil'den ve başka teil'den yazarak), set sonunda isteğe bağlı "5 alıştırma daha" (en zayıf teil'ler, konu kartına yazmaz). Test: bütün konularda giriş 10 / tekrar 5.
- 31.10 (Tuna: "10 alıştırma bile az, konuyu burada boylu boyuna alıştırmak istiyorum"): giriş seti yerine **boylu boyuna çalışma** (`derin`): teil teil kolaydan zora, ustalaşınca bölüm tamam, yanlışta bölüme geri dönüş, Bitir'e ya da havuz bitene kadar (simülasyonda %75 doğrulukta konu başına ~55 alıştırma). Konu listesinde "Boylu boyuna" düğmesi, set sonunda "boylu boyuna çalış". Havuz büyütme: 8 ajan, her teil ≥ 22 alıştırma hedefi. `tools/gramer_ozkontrol.js` (her alıştırmanın kendi cevabı motorda doğru mu).
- 31.10 havuz: 8 Opus ajanı 48 konuya 3151 alıştırma ekledi (3208 → 6359; her teil ≥ 22, z1 ≥ 4 / z2 ≥ 9 / z3 ≥ 7, yeni olanların çoğu yazarak), 8 denetçi yeni satırları okudu: 163 düzeltme (eksik alternatif çoğunlukta; iki doğru cevaplı boşluk / şık, cevabı veren ipucu, zaman zarfsız Präteritum boşlukları, aynı özneli statt dass, çeviri, açıklama). Eski satırlar: konjunktiv2-verg:59 ipucu (hätte / wäre), partizip-adj:55 z1 → z2. Öz denetim 5416 / 0 sorun. Dönüştürme yönergeleri: Imperativ (du/ihr/Sie), Genitiv, Plural, Komparativ, Superlativ, Partizip, Adjektiv Türkçe. Boylu boyuna simülasyonu (yeni havuz): %90 doğrulukta konu başına ~53, %75'te ~90 alıştırma.

**2026-11-01 (gece işi, otomatik)**
- 30.10 11:33:39 sonrası 288 satır (31.10 akşam 6 tur + gramer tanı oturumu 3 (7/20, 13 zayıf konu) + 4 yeni konu girişi, 1.11 sabah 6 tur + satzklammer-tekamolo). 66 düzeltme `feedback.js`e. Yazma / abr: fiil + edat karışıkları (sich treffen fazla, sich wenden an, sich bemühen um), yarım cevaplar (be, sich, a), artikel karışıkları (Preis, Feuerwehr, Verein, Missverständnis, Wetterbericht, Gymnastik, Klima, Regel, Vorurteil, Toleranz). Gramerde trotz / obwohl karışıyor (nominal-verbal), TeKaMoLo ve zamir sırası (satzklammer-tekamolo/objekte), dikte atlamaları. Takılanlar (leech): treffen, Klima, sich verlassen auf, eher, Gymnastik.
- 5 kanca (Klima, Gymnastik, treffen, eher, Pate); 12 çeviri cümlesi + gloss (Pate, Patenschaft, Hochwasser, Feuerwehrmann, Klima, Feuerwehr, begleiten, betreuen, treffen). `bilmiyorum`: Patenschaft (yazma), es-korrelat/wegfall, statt-ohne-zu/statt-zu → her birine 5 yeni gramer alıştırması. DW metni aynı (Kolonialverbrechen), Goethe B1 listesinde yeni kelime yok.
- Dikkat: yazmada çok kısa yarım cevaplar (be, a, sich) ve çok hızlı turlar (dk:1); bilmiyorsan Bilmiyorum de.
Son incelenen log satırı: 2026-11-01 08:45:04 (gram g:satzklammer-tekamolo:66).

**2026-11-02 (gece işi, otomatik)**
- 1.11 08:45:04 sonrası 20 satır (1.11 akşam tekrarı 2 tur). Bilmiyorum: betreuen (abr), Nachhilfe (wort); eher metinde karıştı; artikel: Gymnastik (das), Vorurteil (der). 5 düzeltme `feedback.js`'e; 6 çeviri cümlesi + gloss (betreuen ×2, Nachhilfe ×2, Gymnastik, Vorurteil). Kanca yok (leech yok).
Son incelenen log satırı: 2026-11-01 17:50:11 (tur aksam).

**2026-11-03 (gece işi, otomatik)**
- 1.11 17:50:11 sonrası yeni log satırı yok; düzeltme / kanca yazılmadı. DW metni aynı (Kolonialverbrechen), Goethe B1 listesinde yeni kelime yok (Soldat, Pflicht zaten işlendi); yeni cümle eklenmedi.
Son incelenen log satırı: 2026-11-01 17:50:11 (tur aksam).

**2026-11-04 (gece işi, otomatik)**
- 1.11 17:50:11 sonrası ~210 satır (3.11 akşam 4 tur, 4.11 sabah 9 tur). 54 düzeltme `feedback.js`'e. Yazma: kelime karışıkları (Änderung, Bedürfnis, Behauptung, eigen/eignen, überweisen/übertreiben, donnern/hageln), yazım (Gehirn, Behördengang, Apotheke), artikel karışıkları (Feuerwehr ×3, Geduld, Rezept, Art, Wert). Gramerde reflexiv (Perfekt haben, Dativ-sich, euch/sich), es-korrelat (es düşer / es gibt), n-Deklination Dativ, hâl (in die / ans), fahren/gefallen/treffen ä-i değişimi. Bilmiyorum: finanzieren (yoklama). Leech: übertreiben, Schmerz (2 kanca). `öneri:` satırı: satzklammer-tekamolo:96 itirazı haklı (fast adil).
- 13 çeviri cümlesi + gloss (finanzieren ×3, übertreiben, verhindern ×2, hageln, Zoll, Druck, Rezept ×2, Geduld, Feuerwehr). DW metni (Audi / USA) sözlüğünden Goethe B1'de olan Zoll, Druck'a cümle eklendi; diğerleri listede yok. `bilmiyorum` gram satırı yok.
- Dikkat: turlar çok hızlı (dk:1–2), bazı yazma cevapları rastgele (Mahnung, donnern); bilmiyorsan Bilmiyorum de. Seçmeli artikel yanlışları toplu: Feuerwehr (das dedi ×2), Geduld, Rezept, Behördengang.
Son incelenen log satırı: 2026-11-04 06:55:51 (tur akis).

**2026-11-05 ("Sonuçlarıma bak")**
- 4.11 06:55:51 sonrası 167 satır: 4.11 akşam tekrarı 2 tur + 13 gramer sorusu (20:54–20:58), 5.11 sabah 8 Çalış turu (05:30–05:45, her biri dk:1–2). 39 düzeltme `feedback.js`'e.
- Sistem haksız saydı (kontrol kodu ayrıca düzeltiliyor): doğru kelime + eksik ek / çekim (fett → fette, ehrenamt → ehrenamtlichen, heiß → heißer, können → kann) m1 / falsch sayıldı; das Gerihn (harf yer değiştirmesi) 'kelime yanlış' sayıldı. Feedback'te fast olarak yazıldı.
- Yazma: kelime karışıkları (eigen/eignen ikinci kez, fließend/fleißig, drinnen/drüben, übrig/übrigens, verschreiben/unterschreiben, zuverlässig/zufällig, Behördengang/Beamte, Einwohnermeldeamt), boşluğa Türkçe "gölge" (Schatten). Artikel: Feuerwehr (der ×2 → leech), Geduld (der), Rezept (die), Gymnastik (das), Supermarkt (das), Dozent (die), Schatten (die), Einwohnermeldeamt (die).
- Gramer: dönüşlü fiil edatları ×3 (sich bewerben um, sich vorbereiten auf, sich kümmern um), sich vorstellen mich/mir, kelime sırası ×5 (deshalb + fiil, Ich wohne seit Mai, dass-cümlesi başta / es düşer, als ich erwartet habe), nicht so / halb so + yalın sıfat, die neue Nachbarin. `öneri:` satzklammer-tekamolo:9 (Montan): itiraz haklı.
- Bilmiyorum: Ehrenamt (yazma), bedürftig (yazma), g:vergleich:71 (nicht-so) → vergleich nicht-so'ya 5 yeni alıştırma; Ehrenamt ×3, bedürftig ×3 cümle. Diktat (w0011) boş gönderildi.
- 19 yeni çeviri cümlesi + gloss (sich abmelden ×3 refl, Ehrenamt ×3, bedürftig ×3, Einwohnermeldeamt ×2, zuverlässig ×2, übrig ×2, Schatten, verantwortlich, sogar, ehrenamtlich). 5 kanca (Feuerwehr [leech], Apotheke, Kunst, Toleranz, Missverständnis).
- Dikkat: turlar çok hızlı (12 cevap 1–2 dk), seçmelide sek:1–2; yarım cevaplar ("1", "a") Bilmiyorum ile birlikte, sorun değil.
Son incelenen log satırı: 2026-11-05 05:45:35 (tur akis).
- 5.11 kontrol düzeltmeleri (Tuna: "çekiminde hata yapıyorum kelimeyi bilmiyorsun diyor", "morgem yazdım hata veriyor", "Apotheke / Rezept sürekli geliyor"):
  boşluk sorularında doğru kelimenin yanlış eki 'yanlış' sayılıyordu (app.js `auswerten`: 'artikel/çekim' etiketi `tipAus`tan önce 'ek'e çevriliyordu; fett/fette, die Tablette/Tabletten …) → çekim (m2, küçük hata);
  `G.yakin` (Damerau yazım + ek farkı çekim), `G.bosPruef` (boşluğa artikelle yazılan doğru isim → fazla artikel, m3), metin boşluğu `uPruef` (Aptheke → çekim; Apotheke'nin anlam hafızası 4.11'de bu yüzden S 10 → 1,4 düşmüştü),
  isim yazma (der Schmerzen → çekim), gramer tam cümlesi ve dikte (tek kelimede yazım hatası artık küçük hata: önce 1712 alıştırmanın ~1700'ünde tam yanlıştı; ek farkı gramer hatası olarak kalır).
  Noktalama: bütün gramer cümlelerinde nokta olmadan doğru (2519/2519). Ayarlar → yeni kelime / gün'e 10 seçeneği.
  Tekrar yükü (5.11 05:48 kaydı): 270 öğe; vadeli 62 anlam + 37 artikel, yarına kadar 101 + 50. "Aynı kelimeler" çoğunlukla artikel flaşları: 21 isimde artikel ≥ 4 kez yanlış (Geduld 12, Rezept 11, Vorurteil 9, Praxis 8 …): artikel hafızası S ≈ 0 kalıp her gün geliyor (Rezept'in anlamı S 49, 30.11'e kadar sorulmaz).

**2026-11-05 (gece işi, otomatik)**
- 5.11 05:45:35 sonrası yeni log satırı yok; düzeltme / kanca yazılmadı. DW metni aynı (Audi / USA); sözlüğündeki kelimelerden (Wahlkampf, Subvention, investieren, Vorsprung, betroffen, beitragen …) Goethe B1 listesinde yeni olan yok (Zoll, Druck zaten işlendi); yeni cümle eklenmedi.
Son incelenen log satırı: 2026-11-05 05:45:35 (tur akis).

**2026-11-06 (gece işi, otomatik)**
- 5.11 05:45:35 sonrası ~90 satır (6.11 sabah turları). 19 düzeltme `feedback.js`'e: Sturm / Wohnsitz artikel, Wärme/Weiß, Verhalten/Bedürfnis karışıkları, besichtigen / Einwohnermeldeamt yazımı, sogar, politisch, zuverlässig, verantwortlich, vor allem dikte, gramer (yan cümlede fiil sonda, fahren + sein, als in München, reflexiv cümlesi aslında doğruydu).
- Bilmiyorum: verantwortlich, Bedürfnis (metin boşluğu), deutlich (yoklama sonrası yazma). `bilmiyorum` gram satırı yok. Leech / `öneri:` yok.
- 5 yeni çeviri cümlesi + gloss (Einwohnermeldeamt, Wohnsitz, sogar, politisch, zuverlässig). DW metni yeni değil, yeni B1 kelimesi eklenmedi.
- Dikkat: turlar ~2 dk; yanlış yazmaların çoğu yarım cevap (d, das E).
Son incelenen log satırı: 2026-11-06 09:54:12 (tur akis).

**2026-11-06 (Tuna B1 kur sınavında B1.2'de kaldı: Sprechen kötü, Hören / Lesen iyi, yazılı çok iyi; "uygulama yardım etmiyor, şıklar kolay, cevabı ezberliyorum") — 10 araştırma ajanı + 7 kod ajanı + 4 içerik ajanı**
- Araştırma (3 kelime, 4 konuşma / telaffuz / dinleme / ses-teknik, 3 log analizi) teşhisi: son 14 günde cevapların %40'ı seçmeli (%93 doğru; şıkların ikisi aynı kelime: yanlış artikelli / edatlı ikiz, kalanı görülmemiş rastgele kelime), seçmeli doğrusu hafızayı büyütüyor (yazmada R 0,90 beklenip gerçek %53), yanlıştan sonraki tekrar / ısınma / kurtarma hep seçmeli (276 öğenin ~110'u hiç üretilmedi), aynı cümle 8 kez (kök sorusu geçmişe bakmıyordu), düzeltme panelinde medyan 2 sn, günlük aktif süre 28 → 8 dk, konuşma bölümü hiç açılmamış, dinleme günde 1 dikte. Artikel tekrarla düzelmiyor (%68 → %67; yanlışların yarısı "der").
- Uygulandı: seçmeli yalnız tanıtım günü / ilk tekrar; zayıflıkta ipuçlu yazma; çeldiriciler karışma tablosundan + biçimce benzer; şıklar gizli ("önce aklından söyle"); Devam kilidi + "doğrusunu bir kez yaz"; cümle 30 günde ≤ 2, kalıp cümleleri ve çapraz dizin havuzda, ipucu dönüşümü; artOb, kalip, kök tek biçim, artikel mini seti, ayır; turda ses yuvası (duy / söyle / duy-seç), Konuşma bölümü (Kalıplar, Teil 2 4/3/2, shadowing), Dinleme modu, dikte kontrolü; Bugün dk çizgisi, pazartesi 1 tur, üretim doğruluğu kartı. 206 öğeye 660 yeni çeviri cümlesi + gloss (her çalışılan öğe ≥ 5 cümle); der Pate n-Deklination.
- Simülasyon (14 gün): turda seçmeli %37 → ~%10, yazma %18 → ~%36, ses %11; 14. gün vadeli 131 → ~173 (üretim zorlaştığı için birikme artar; kota kendiliğinden kısar).

**2026-11-07 (gece işi, otomatik)** — 53 yeni satır (4 tur, 06.11 13:06–13:13).
- Düzeltildi (14, `daten/feedback.js`): schweigen yazımı, sich anmelden (mich, Partizip, edat), sich verlaufen Partizip (verlaufen), umsteigen + sein, Pate, Verein / Service / Wetterbericht artikelleri, sich fürchten vor (sich eksik), es-Korrelat (es wird dunkel), wenden Perfekt, n-Deklination (Fotografen), TeKaMoLo umlaut.
- Tekrarlayan: artikel (Verein das, Service die, Wetterbericht das → leech, kanca yazıldı), yardımcı fiil (sein: umsteigen), dönüşlü / sich eksik (anmelden, fürchten). `ayir` (6) hep doğru; `duy` / `hoer` yanlış yok; dikte türü yok; `sprechen` satırı yok. Seçmeli yanlış yok. `öneri:` yok.
- Bilmiyorum: modalverben/praeteritum (gram) → 5 yeni alıştırma. Yoklamada bilinen yok (yeni: Regierung, mehrere ikinci hatırlamada doğru).
- Yeni cümle: Regierung ×3, Währung ×3, einführen ×2 (DW KI metninden: Währung, einführen; diğer glossar kelimeleri B1 listesinde değil / kimlik emin değil, eklenmedi) + gloss.
- Son incelenen log satırı: 2026-11-06 13:13:10 (gram modalverben).

**2026-11-07 — konuşma kaldırıldı (Tuna: "konuşma kısmı berbat, hepsini kaldır, ayrı uygulamadan çalışıyorum")**
- Silindi: `js/konus.js` (Konuşma bölümü: Kalıplar / Söyle / Shadowing / Teil 2 4/3/2 / Teil 1 / 3 / İlerleme, IndexedDB kayıt arşivi, mikrofon / MediaRecorder, turdaki `soyle`, Bugün "2 dk konuş" kartı), Prüfung Sprechen modülü ve taktik satırı, Diğer / Serbest pratik satırları, ilgili CSS, `tests/e2e_konus.js`.
- Duy-seç (`hoer`) `js/dinle.js`'e taşındı; Kern ses yuvası: ilk `duy`, ikinci her gün `hoer` (yoksa `duy`). Sprint Beceri: konuşma günü → DW Dinleme modu.
- Eski `sprechen` satırları ve `S.konus` kaydı dokunulmadan duruyor; `Kern.birlestir` eski alanı taşır. Log incelemesi yapılmadı.
- Son incelenen log satırı: 2026-11-06 13:13:10 (gram modalverben) (değişmedi).

**2026-11-08 (Tuna: "10 ajan uygulamayı baştan aşağı incelesin, cevaplarıma baksın, sonra düzelttir"; "otomatik geçme bazen çok hızlı") — 10 inceleme + 7 düzeltme ajanı**
- İnceleme (aynı işi üçer-dörder ajan: 4 kullanarak, 3 log, 3 kod/içerik), ~180 bulgu, raporlar `arastirma/2026-11-08-denetim/`. Başlıcalar: gramerde 1/2/3 tuşu notu yükseltiyordu; gramer cümlesi eski kontrolle (geçerli diziliş yanlış, virgül "kaynaştırma"); boşluklarda yazım hoşgörüsü yoktu, ae/oe/ue bölüme göre ters notlanıyordu; artOb'da dişil isme der "hâl" sayılıp artikel hafızasını büyütüyordu (Geduld); ünlü değişen çekim (kann, geregnet) tam yanlış; metin boşluğunda isim fiile bağlanıyordu (Schienen → scheinen, Unternehmen); çok kelimeli öğede yalnız ilk kelime boşluk (vor allem); kökte yanlış yardımcı fiil doğru; aynı cümle sınırı eski geçmişi görmüyordu (bringen 9 kez); telefonda log localStorage'da birikiyordu; zustand.json her gizlenmede commit (37 dk'da 21); glossen.txt 841–941 bir satır kaymıştı; gece feedback'inde 25 yanlış / Tuna'yı haksız suçlayan kayıt; doğru cevapta geçiş 1 sn (ses gecikince beklemiyordu).
- Düzeltildi (CLAUDE.md "8.11 denetimi"): hepsi; geçiş Ayarlar'da 1 / 2 / 3,5 sn / elle (varsayılan 2 sn). Bilerek bırakılanlar: fiil + edat yazmada hâl zorunlu değil (14.10 kararı), Aphoteke gibi iki harf kayması yanlış (≥ 10 harf kuralı), nesne önde diziliş küçük hata, B4 tam cümle seyrek (pk / bm / tier-3 kapıları: tasarım).
- Testler: test_kern 707, test_gramer 71 (yeni), test_dinle 32, e2e_soru / e2e_not / e2e_senkron yeni.
Son incelenen log satırı değişmedi (bu not uygulama değişikliği).

**2026-11-08 (gece işi, otomatik) — 7–8.11 oturumları (277 satır)**
- Yazma / cümle / boşluk / gramer / dikte yanlışları tek tek `daten/feedback.js`'e (~55 düzeltme). Seçmeli yanlışları toplu: artikel flaşı ve artOb: das ↔ der karışıyor (Humor, Roman, Supermarkt, Flohmarkt → der; Gewitter → das; Burg / Feuerwehr dişil Genitiv/Dativ → der), Monitor die → der; erk dagegen ↔ allerdings; bed führen ↔ erfahren von. `hoer`: z–s kontrastı 2 yanlış (Zeh/See, heizen/heißen), kurz/Kurs doğru. `dikte:` türleri: yazım ×2 (stelte, interesiere), kelime ×2 (schmerz Tabletten bitişik değil, bewäl… yarım).
- Sık hata türleri: artikel yanlışı wort satırlarında (der/die/das ×11: Vorurteil, Toleranz, Gerechtigkeit, Bedürfnis, Behördengang…), yazım (tek harf: Schirm, alarmieren, Feuerwehrmann, Gemeischaft), karışan kelimeler (eben ↔ eher, drinnen ↔ drüben ↔ deutlich ×3, Verhalten ↔ Verhältnis, Donner ↔ donnern), dönüşlü Dativ (mir / mich), kelime sırası (gramer es-korrelat).
- Karar: sistem haksızlığı bulunmadı. Gleichberechtigung ilk deneme (lev 3) falsch, ikinci deneme fast: tutarlı. İki gramer `ordnen` satırı (Rock / Schuhe) `richtig` verilmiş ama dizilişler asıl cümleden farklı: ilkinde anlam değişiyor (roten ↔ blauen yer değiştirmiş), sistem bunu doğru saymış; kod tarafı için not (bu iş koda dokunmaz).
- Baştan savma: bir dikte (v688) anlamsız harf yığını; suçlama yok, yavaş dinlemeyi öneriyoruz. `itiraz` (öneri:) yok.
- Bilmiyorum: Erziehung, verwandt, berichten über → verwandt ×2, berichten über ×2 yeni cümle (Erziehung zaten 6). Gram'da `bilmiyorum` yok. Yoklamada bilinen (`yeni;bekannt`) yok. Cümle atölyesi satırı yok.
- Leech kancaları: drüben, Gewitter, Gleichberechtigung, der Service, eben, berichten über, der Supermarkt.
- Günün içeriği: DW metinleri (Audi / KI) glossarındaki B1 kelimelerinden Goethe listesinde olanlar çoğunlukla yok (yalnız der Zoll, der Druck): +1 cümle her biri; yeni liste dışı kimlik eklenmedi.
- Son incelenen log satırı: 2026-11-08 06:07:47 (art n1389).

**2026-11-09 (gece işi, otomatik)** — Yeni log satırı yok (son satır 2026-11-08 06:07:47, zaten incelenmişti).
- Günün içeriği: en yeni DW metni (KI / umdenken) glossarındaki kelimelerden (Einsatz, Anwendung, Mehrwert, definieren, eingeben, hinterfragen, effizient, anregen, umdenken, angewiesen) Goethe listesinde olan yok (Währung / einführen zaten eklenmişti); liste dışı kimlik eklenmedi.
- Son incelenen log satırı: 2026-11-08 06:07:47 (art n1389).

**2026-11-10 (gece işi, otomatik)** — 59 yeni log satırı (2026-11-09 18:20–18:27, 4 kısa tur).
- Tek tek düzeltilen (feedback.js, 16): yazma/prod yanlışları (Unterschrift, Folge büyük harf; bereits „be“; sich verlassen ↔ verlaufen; deswegen ↔ wegen; sonst ↔ sogar; die Politik ↔ politisch; Botenschaft ↔ Botschaft; Einwohnermeldeamt ×2), gram (TeKaMoLo, reflexiv dir, adjektiv langen), artOb Geduld das → die, duy-dikte (Sterne / am).
- Seçmeli (erk/bed/art/hoer/ayir/duy-kelime): yanlış yok. Yoklamada bilinen (wegen, rund): wegen ilk denemede deswegen yazıldı, sonra doğru. Leech: das Einwohnermeldeamt → kanca eklendi (≥3 cümlesi var). `bilmiyorum` etiketli satır yok, Cümle atölyesi satırı yok, itiraz (`öneri:`) yok.
- `dikte:` türü: kelime ×1. `hoer`: Seite/Seiten doğru.
- Günün içeriği: en yeni DW metni dünkü KI metni; glossarında Goethe B1 listesinde yeni kelime yok, içerik eklenmedi. Çalışılan kelimelerin cümleleri yeterli (≥5).
- Son incelenen log satırı: 2026-11-09 18:27:38 (abr v213).

**2026-11-11 (gece işi, otomatik)** — 59 yeni log satırı (2026-11-10 18:19–18:37, 3 tur).
- Tek tek düzeltilen (feedback.js, 16): Mahnung (fazla artikel), verantwortlich ×2 (ver / verantworlich), zuferlässig, Gleichberichtigung, die Vertrag → der, drüben (Bilmiyorum) + drüber, fürcten, gram (reflexiv:40, adjektiv:78, tuerkisch-fallen:61 „hata yok“, verbstellung:54, satzklammer-tekamolo:43 Bilmiyorum), duy-dikte (das / dass).
- İtirazlar (`öneri:falsch`, 3): reflexiv:40 („die die“ yazım, haklı), adjektiv:78 (yan cümle gramer olarak doğru, ama istenen sıfat; kabul), verbstellung:54 (sistem cömert davrandı: „krank“ küçük, „zum Sport“ olmalı; itiraz bu cevap için haklı değil).
- Seçmeli: hoer spuken/spucken yanlış (uzun-kısa), diğer hoer (leiten/läuten, Pfund/Fund, Schiff) doğru; art: der Art → die Art, artOb Geduld das → die (ikinci kez, tekrar izlenmeli). ayir hepsi doğru. `dikte:` türü: ek ×1 (dass).
- Yoklamada bilinen (während, Erde): sonraki yazma yanlışı yok. Cümle atölyesi satırı yok, yeni leech yok.
- Eklenenler: satzklammer-tekamolo / tekamolo teil'ine 4 çeviri alıştırması (Bilmiyorum için); sich fürchten vor +2 cümle (+gloss); DW Holocaust metninden Goethe listesindeki Generation, Vergangenheit, Erinnerung için 5 cümle (+gloss). drüben ve verantwortlich zaten ≥ 5 cümleli.
- Son incelenen log satırı: 2026-11-10 18:37:41 (gram g:es-korrelat:60).

**2026-11-12 (gece işi, otomatik)** — 98 yeni log satırı (10.11 18:38, 11.11 20:25–20:40, 12.11 10:45–10:48).
- Tek tek düzeltilen (feedback.js, 37): wort/prod (Recht, Umgang, Donner, Kultur artikel; Pate/paar, Verhalten/Verhältnis, Erziehung/Einbildung, bedürftig/Bedürfnis, eben/eher, Wärme/weiß, Einwohnermeldeamt), yazım, gram (reflexiv:19, vergleich:15 Bilmiyorum, n-deklination:125, verbstellung:77), dikte, abr (sich wenden an, sich fürchten vor, bewältigen).
- İtiraz (öneri:falsch): verbstellung:77 haklı değil (besucht). Sistem hatası şüphesi: durchschnittlich (cevap loesung ile aynı görünüyor, fast yazım; muhtemelen gizli karakter, kod için not).
- Seçmeli: artOb Geduld mein→die (izlenmeli), Kritik dem→der, Gymnastik das→die; hoer zieht/sieht; ayir nass~glatt yanlış. dikte: yazım ×4, kelime ×4. Yoklamada bilinen Kultur sonra artikel yanlış.
- Kancalar: Verhalten, Erziehung, Kritik, Aufnahme, Wärme (hepsinin ≥ 5 cümlesi var). Cümle atölyesi satırı yok. Günün içeriği: en yeni DW metni (Holocaust) zaten işlenmişti, eklenmedi.
- Son incelenen log satırı: 2026-11-12 10:48:38 (abr v688).

**2026-11-14/15 gece (Tuna: "uygulama hiç hoşuma gitmiyor, sikko kelimeleri ezberliyorum, bildiğim hâlde sürekli tekrar, dinleme alıştırması kalksın, Türkçeden gelen hatalar / TeKaMoLo ne, aynı yerde dönüp duruyorum") — 6 inceleme ajanı (aynı görev) + 9 düzeltme ajanı**
- Teşhis (6 rapor ortak, `arastirma/2026-11-14-gece/`): hafızanın ~%35'i nadir (2.10 hava kümesi, rastgele Goethe, Ünite 4 Ehrenamt / Behörde), yanlışların yarısı bunlarda; 206 sık-300 kelime öğretilmemiş; güçlü öğeler pk / bm kapısıyla 7–14 günde bir ve ısınmada ipuçlu; turun yalnız ~%14–30'u gerçek tekrar; kelime sorularının ~%70'i ipuçlu yaz0, 26 turda 3 seviye+; artikel tekrarı işe yaramıyor (%64 → %67); ~20 takılan öğe her gün (eben / eher); gramer 5.11'den beri aynı 10 temel konu (yeni konu kelime birikmesine bağlıydı); dikte %27–44; vadeli 62 → 198, günlük cevap 140 → 26.
- Yapıldı: dinleme alıştırmaları kalktı; kayıp 12.11 gramer notlama düzeltmeleri yeniden; artset kuyruğu hatası (ot.bekleyen); önem verisi (rang / onem / koru); Kern 14.11 (askı 40, A1–A2 emekli 57, takılan karantina 19, güçlü öğe kapıları, artikel yükü, mini seçmeli kalktı, hızlı not 4, metin onarımı 8 öğe); gramer B2 sırası + 4 yeni B2 konusu + kip kuralı; arayüz (askı düğmesi / sekmesi, ilerleme sayıları, gramer kartı, eş anlamlı). Simülasyon (14 gün): vadeli 186 → 64, aynı öğe günde ≥ 3 kez %8,6 → %0,3.
Son incelenen log satırı değişmedi (bu not uygulama değişikliği).

**2026-11-15 (sabah incelemesi: 6 yeni ajan, gece düzeltmeleri söylenmeden; raporlar `arastirma/2026-11-15-sabah/`) → 3 düzeltme ajanı**
- Hüküm (6/6): "kısmen çözülmüş" — dinleme, nadir kelime, güçlü kelime tekrarı çözüldü; "aynı yerde dönme" sürüyordu. Kök: hafıza modeli Tuna'nın yazarak üretimini abartıyor (R 0,92 → gerçek ipucusuz %42); D6 "hızlı doğru not 4" yo-yo; kota 2'ye kilitli (takılan / genç sayımı); takılan havuzu 19 → 30+; ipuçlu pay %60; gramer hayaleti %55 (tuerkisch-fallen), "B2 sırası" B1'le başlıyordu; "önemli 1000" göstergesi şişkin (500 ↔ 57); otomatik askı B2'de gerekli kelimeleri de almıştı.
- Yapıldı (CLAUDE.md "15.11 Kern" / "15.11 gramer"): kişisel kalibrasyon (log'dan, λ 0,1), yo-yo sınırı (×2,5 / yumuşak düşüş), kota frende günde ≥ 3 önemli kelime, takılan havuzu (30 günlük lapse, ≤ 15; önemli kelime askıya alınmaz), kanıtlı öğeye ipucusuz soru, vadeli sırasında önem, A1 kök / artikel kalıntıları, 11 kelime askıdan geri (Vorurteil, Behauptung, sich anstrengen, fließend …), hava / Ünite 4 takılanları askıya; gramer hayalet ≤ 1/3, tuerkisch-fallen / TeKaMoLo haftada ≤ 2, gerçek B2 sırası (nominal-verbal → konnektoren-b2 → …), kural özeti + giriş kartı hedeften önce; göstergeler Kern ölçüsü (önemli 1000), net oturan, bonus mesajı kotaya bağlı, artikel kural kartı.
- Kalibre sim (14 gün, K 36): kota 2 → 3, takılan 19→62 yerine 10→16, ipucusuz %34 → %56, yo-yo düşüş 26 → 4,7, vadeli 98 → 98.
Son incelenen log satırı değişmedi (bu not uygulama değişikliği).

**2026-11-18 (Tuna: kurs kelimeleri listesi)**
- 21 öğe kurs listesine (`quellen/kurs_kelimeler.txt`, CLAUDE.md "18.11 kurs listesi"): neugierig, ausgewogen (yeni), ausreichend, treiben (getrieben), die Gewalt, sich (D) etwas vornehmen (yeni), sich (D) etwas gönnen (yeni), der Gedanke (n-Dekl.), die Stirn (yeni), stärken (yeni), vereinbaren, erfüllen, unterzeichnen, veröffentlichen, enttäuscht (yeni), stolz auf, begeistert von, abhängig von, die Entwicklung, sich gewöhnen an, der Erfolg. Kurs öğeleri yeni sıranın en başında, askıya alınmaz, frende günde ≥ 4 yeni. 94 yeni çeviri cümlesi + gloss (her öğe ≥ 5), 6 kalıp satırı.
- Tuna'nın yazımı: neugerig → neugierig, das Gewalt → die Gewalt, die Gedanke → der Gedanke, sta:rken → stärken, abha:nging → abhängig.
Son incelenen log satırı değişmedi.

**2026-11-19 (Tuna: "yeni kelimelerin çoğunu biliyorum, yeni kelime sınırını artıralım mı?")**
- Veri (10–19.11): 54 tanıtım + 10 yoklamada "biliyordu"; yoklama 10/11 doğru; tanıtılanların ilk cevapları çoğunlukla doğru. Ayar zaten 8 (yeniGunluk); genç freni (118 öğe S < 7) kotayı 4'e indiriyor, günde 7–8 bonus turlarla geliyordu.
- Karar: ham sınırı artırmak yerine ön test her yeni kelimede (önceden yalnız A1 / uluslararası). Bildiği kelime tanıtılmaz, kotaya ve genç havuzuna girmez; kota yalnız bilmediği kelimeye harcanır (CLAUDE.md "19.11 ön test"). Belirsiz Türkçede Türkçe cümleyle sorulur.
- Testler: e2e_aski ve e2e_ek gerçek kayıttaki yeni veriden (32 askı, 14–16.11 gerçek cevapları) bağımsız yapıldı.
Son incelenen log satırı değişmedi (bu not uygulama değişikliği).

**2026-11-19 akşam (Tuna: "Biliyorum, sonra sor deyince atıyor, sonra başka bir şeye tıklayınca tekrar aynısı oluyor")**
- Log (20:02–20:07): erfüllen ön testte "ausfüllen" → tanıtım → ertelendi → aynı turun sonraki partisinde yine geldi; tekrar sırası boşken tur ertelenen kelimeyi sormadan "şimdilik bu kadar" diye bitiyordu (8 soruluk erteleme 12'lik turda neredeyse hiç sırasına gelmiyordu). gewöhnen / Entwicklung ön testsiz tanıtıldı (turda 5 ön test sınırı; aynı turda 4 parti açılmıştı).
- Düzeltme (CLAUDE.md "19.11 ön test"): ertelenen kelime bu turda partiye girmez, soracak şey kalmayınca hemen / tur sonunda sorulur; ön testten gelen tanıtımda "Biliyorum, sonra sor" yok; turda ön test 12. Yeni test `tests/e2e_yoklama.js` (eski kodda hatayı birebir veriyor: 5 hata).
Son incelenen log satırı değişmedi (bu not uygulama değişikliği).

**2026-11-20 (Tuna: "daha B1.2'yi bitirmedim, niye B2 gramer var" + "bazı çeviriler berbat")**
- Gramer: 15.11'de kendiliğinden açılış sırası B2'ye çevrilmişti (14.11'deki "B2 olduğum hâlde" yanlış anlaşıldı); turlara nominal-verbal (15.11) ve konnektoren-b2 (18.11) girmişti (14.11'den beri turdaki gramerin 17/39'u). Şimdi gramer seviyesi B1 (varsayılan; Ayarlar'dan B2): B2 konuları turda / önerilerde yok, sıradaki açılışlar Netzwerk neu B1.2 (K7–12) konularından (ilk: Plusquamperfekt). Açılmış B2 konularının durumu duruyor.
- Çeviri: 5 ajan bütün cümle ve anlam dosyalarını denetledi, 230 satır düzeltildi (11'i Almanca hata). Sonuç panelinde "çeviri kötü" düğmesi (log `akt;ceviri:<öğe>`), gece işi düzeltir.
Son incelenen log satırı değişmedi (bu not uygulama / içerik değişikliği).

**2026-11-28 (Tuna: "uzun süredir hata veriyor")**
- Gece işi (`.github/workflows/gece.yml`) 13.11'den beri her gece "failure": Claude adımı ve build / testler başarılı, ama son adımdaki push `could not read Password for 'https://x-access-token@github.com'` ile düşüyordu (claude-code-action çıkışta git kimlik bilgisini siliyor). 13–28.11 arası gece incelemeleri, düzeltmeler ve günün içeriği kaydedilmedi.
- Düzeltme: push adımı kimliği `GITHUB_TOKEN` ile yeniden kuruyor (eski extraheader silinir, remote URL token'lı). Gece işi bundan sonra 12.11'den beri birikmiş log'u inceleyecek (son incelenen satır 2026-11-12 10:48:38).

**2026-11-28 (gece işi, otomatik; 12.11 10:48 → 27.11 20:09, 1561 satır)**
- Düzeltme: `daten/feedback.js`'e ~95 düzeltme (cümlede boşluk / metin boşluğu hepsi, gramer çeviri yanlışları ve itirazlar, yazma yanlışlarından karışan çiftler). `cumle` / `ceviri` satırı yok. Seçmeli (`erk` / `bed` / `art`) yanlışları tek tek yazılmadı.
- Tekrarlayan hata: (1) Partizip II / çekim (geeinigt, begleitet, erkannt, verteilt, gewöhnt; ~12 satır `fast`), (2) benzer kelimeler: fließend / fleißig, Verhalten / Verhältnis, Regierung / Region, Antrag / Anfrage / Austrag, Kampf / Krieg, erhalten / enthalten, reichen / rechnen / regeln, genauso / gleich / schon, bereits / schon / eben / eher (ayır: eher ↔ eben, drüben ↔ drinnen), (3) dönüşlü fiil (sich verlassen / beschweren / wundern / verlaufen dönüşlüsüz yazılıyor), (4) isim yazımı (Gerechtigkeit, Ehrlichkeit, Vertrauen: harf düşüyor; Verhalt… ile deniyor), (5) artikel: çoğu kez die/das karışıyor, kural yok → kanca.
- Gramer: bilmiyorum: vergleich/anders ve adjektiv/kontrast (+ konnektoren-b2/bedingung, B2, dokunulmadı). Her ikisine 3'er alıştırma. İtirazlar: g:adjektiv:49 ve g:adjektiv:119 haklı değil (meiner / Mein alte), g:vergleich:58 haklı.
- Yoklamada bilip sonra yazmada yanlış: yeni;bekannt kelimelerinden (unterzeichnen, veröffentlichen, erfüllen) 27.11'de bos'ta yanlış / bilmiyorum, yoklamada fazla kolay sayılmış olabilir.
- Kancalar: 13 takılan kelime (fließend, hageln, Bedürfnis, unterschreiben, drinnen, ebenfalls, sogar, verwandt, verhindern, genauso, Blitz, Antrag). Cümleler: unterscheiden, entfernen, verhindern ×2 (saetze.txt + glossen). DW metni (Endlager) sözlüğünde Goethe B1 listesinde olan kelime bulunamadı, ekleme yapılmadı.
- Dikkat: 14 `dikkat;cok-yanlis`, 32 `leech` satırı; Ünite 4 / sosyal konu kelimeleri (Gerechtigkeit, Ehrlichkeit, Solidarität) 15–27.11'de tekrar tekrar takılıyor.
Son incelenen log satırı: 2026-11-27 20:09:10

**2026-11-29 (gece işi, otomatik; 27.11 20:09 → 28.11 21:46, 97 satır)**
- Düzeltme: `daten/feedback.js`'e 33 düzeltme (yazma, boşluk, gramer, art). Sistem hatası olarak işaretlenenler: deswegen = daher (w0082 nsatz), zwei Mannschaften (çoğul), „an einigen Orten“ (v184 boşluğu fiile bağlanmış). Seçmeli yanlışlar tek tek yazılmadı.
- Tekrarlayan hata: (1) artikel (das Gymnastik, das Maschine, das Wetterbericht; mit + Dat dişil: dem → der), (2) benzer / başka kelime (eignen / eigen / einigen, die Flucht / weglassen, Schaden / Sorge), (3) yazım (gilten, tetten, Dialet, Semestar).
- Gramer: `bilmiyorum` etiketli gram satırı yok. Yoklamada bilip sonra yanlış yapılan kelime yok. `cumle` / `ceviri` satırı yok.
- Kancalar: Haut, treten, daher, eigen. Cümle: sich gewöhnen an (bilmiyorum) x2 (saetze_refl + glossen). DW metni sözlüğünde (Dackel, Endlager) listede olan kelime bulunamadı.
- Dikkat: 1 `dikkat;cok-yanlis`, 4 `leech` (Haut, treten, daher, eigen).
Son incelenen log satırı: 2026-11-28 21:46:42

**2026-11-30 (gece işi, otomatik; 28.11 21:46 → 29.11 11:58, 115 satır)**
- Düzeltme: `daten/feedback.js`'e 34 düzeltme (yazma, boşluk, abr, yoklama). İtiraz: Wet → Wert (n1372) haklı (fast, yazım). Sistem hatası: abhängig von (w0003, edat eklemek hata değil). verzichten (v620): edat eksik sayıldı, cümledeki „…“ yanıltıcı olabilir.
- Tekrarlayan hata: (1) benzer / başka kelime (Vertrauen ↔ Verhalten, Antrag ↔ Auftrag, Zeichen ↔ Zeichnen, Medizin ↔ Medikament, Schaden ↔ Schatz), (2) edatlı fiil karışması (sich einigen auf, sich wundern über, verzichten auf, sich vornehmen), (3) artikel (das Mittel, der Erfolg, das Recht), (4) yazım.
- Gramer: `bilmiyorum` etiketli gram satırı yok. `cumle` / `ceviri` satırı yok. Yoklamada bilip sonra yanlış yapılan kelime yok.
- Kancalar: sich einigen auf, Recht, Vertrauen, Pflicht, Schaden, abhängig. Cümleler: wort_saetze'ye 11 (Recht ×3, Pflicht ×3, Vertrauen ×3, Schaden ×2) + glossen. DW metni (Endlager) sözlüğünde Goethe B1 listesinde olan kelime bulunamadı, ekleme yapılmadı.
- Dikkat: `leech` satırları: sich einigen auf, Recht, Vertrauen, Pflicht, Schaden, abhängig.
Son incelenen log satırı: 2026-11-29 11:58:28

**2026-12-01 (gece işi, otomatik; 29.11 11:58 → 01.12 18:51, 234 satır)**
- Düzeltme: `daten/feedback.js`'e 68 düzeltme (yazma, boşluk, abr, art, gram, yoklama). İtiraz: Bevor … Prüfung gehen ve v589 (haksız), v142 er/du (haklı: Türkçe belirsiz), n0371 auf der Flucht (sistem hatasıydı), v445 seçmeli çözümü (sistem hatası olabilir: scheinen anlamı karışmış).
- Tekrarlayan hata: (1) artikel hâli artOb (die/den/dem, eril Akk: den), (2) benzer kelime (Schaden/Schatten, Umgang/erreichen, ausgewogen/ausreichend), (3) çekim (Konj. II hätte/hatte, Partizip), (4) yazım (begeistert, Gesetz).
- Yoklamada bilmeyip tanıtılan: umgehen mit, zwingen zu, sich befinden, starten, warnen vor, Gebiet, Bürgermeister, menschlich. `bilmiyorum` gram satırı, `cumle` / `ceviri` satırı yok.
- Kancalar: Freude, schätzen, begleiten, Risiko, Humor, Schatten, Versichertenkarte. Cümleler: wort_saetze 10, saetze 6, saetze_refl 2 + glossen. DW metni (Starmind) sözlüğünde Goethe B1 listesinde olan kelime bulunamadı.
- Dikkat: `leech`: Freude, schätzen, begleiten, Risiko, sich vorstellen, Humor, Versichertenkarte, Schatten.
Son incelenen log satırı: 2026-12-01 18:51:51

**2026-12-03 (gece işi, otomatik; 01.12 18:51 → 02.12 22:09, 34 satır)**
- Düzeltme: `daten/feedback.js`'e 8 düzeltme (yoklamada bilemeyen: der Stoff, per, das Mitglied; dabei, sich vorstellen, Konj. II hätte, yazım). İtiraz: Konj. II :2 haksız (hatte ≠ hätte); :31 yapı doğru ama „Ome“ yazım hatası, kısmen haklı.
- Tekrarlayan hata: hätte/hatte, dönüşlü sich eksik, benzer kelime (Verein/Mitglied).
- Yoklamada bilmeyip tanıtılan: der Stoff, per, das Mitglied. `bekannt` yok; `bilmiyorum`, `cumle`, `ceviri`, `lesen-wort` satırı yok.
- Cümleler: wort_saetze 10 (Stoff ×3, per ×4, Mitglied ×3) + glossen. DW metni (Starmind) sözlüğünde Goethe B1 listesinde olan yeni kelime bulunamadı.
- Dikkat: `leech` satırı yok.
Son incelenen log satırı: 2026-12-02 22:09:54

**2026-12-04 (gece işi, otomatik; 02.12 22:10 → 03.12 22:53, ~160 satır)**
- Düzeltme: `daten/feedback.js`'e 60 düzeltme (yazma / boşluk / fiil / gramer). İtiraz: Konj. II :26 (Hatte ≠ Hätte) haksız.
- Tekrarlayan hata: benzer kelime karışması (Auftrag/Antrag, Gebiet/Gesetz, begleiten/begeistert, Not), boşlukta çekim eksik (kompletten, politische, einzige, internationalen), yazım (überhaupt, tatsächlich, beschließen), edat/kalıp (zwingen zu, leiden unter, enttäuscht von), Konj. II geçmiş (hätte + Partizip).
- Seçmeli: art / erk karışıkları az (Zustand das/den, Risiko der/dem).
- Yoklamada bilemeyip tanıtılan: dienen, das Feld, verursachen, das Werk, beschließen, der Verlust, achten auf. `bekannt` sonra yanlış: der Bürger (artikel eksik).
- Kancalar: die Not, der Auftrag, frieren, entstehen, statt, sorgen für, enttäuscht. Cümleler: wort_saetze 11 (Feld, Gebiet, Werk, Verlust, Auftrag) + saetze 8 (verursachen, entstehen, dienen, beschließen) + glossen. DW metinlerinde (Dackel, Endlager, Starmind) emin olunan yeni Goethe B1 kelimesi eklenmedi.
- Dikkat: `leech`: Not, leiden unter, entstehen, enttäuscht, Auftrag, statt, frieren, sorgen für; `dikkat cok-yanlis` 2 kez.
Son incelenen log satırı: 2026-12-03 22:53:00

**2026-12-04 (Tuna: "umlaut ä yazamıyorum" + "cevaplarıma bak, yardımlardan kelimeleri bilmesem de çıkarabiliyorum, başlarından" + "denr Hafen kelime yanlış dedi")**
- Umlaut: gramer kutularında ä ö ü ß düğmeleri ve "a:" kısayolu yoktu (Konjunktiv II'de 5 kez "hatte", her seferinde itiraz) → eklendi (e2e_umlaut).
- İsim cevabında çekimli artikel (den Hafen) ve artikel yazımı (denr) kelimeyi yanlış yapmıyor (e2e_not).
- 6 inceleme ajanı (aynı görev, `arastirma/2026-12-04-ipucu/`): 19.11'den beri anlam cevaplarının ~%65'i harf görerek; ipuçlu yanlışların %94–98'i gösterilen harfle başlıyor; ipuçlu doğru sonrayı öngörmüyor (sonraki ipucusuz %42–49) ama hafıza onu ipucusuz kadar büyütüyordu; "başı:" öneki ipucusuz sayılıyordu; ~25 emekli yalnız ipuçlu; gramerde başlık / kural özeti cevabı veriyordu, aynı z1 alıştırması 4–5 kez.
- Düzeltildi (CLAUDE.md "4.12 ipucu sızıntısı"): harf ipucu gizli düğmede, açmadan cevap ipucusuz sayılır; "başı:" kalktı; ipuçlu doğru az büyür; emeklilik / 60 g / oturdu ipucusuz kanıt ister; ön test sıkı; umlaut not 3; abhängig von; boşlukta eş anlamlı küçük hata; gramer başlık / kural / Türkçe gizli, z1 tekrarı yok.
Son incelenen log satırı değişmedi (bu not uygulama değişikliği).

**2026-12-05 (gece işi, otomatik)**
- Log 3.12 22:53 sonrası ~40 yanlış / fast satırı düzeltildi (`daten/feedback.js`): yoklamada bilinmeyenler (liefern, ablehnen, Bereich, Reaktion, Technik, Material), yazım (Semester, entscheiden), çekim (zugestimmt, fürchtet), Konj. II (hätte / wäre), Plusquamperfekt hata bulma, mit + Dativ artikel.
- Sistem hatası: n0499 „den Hafen“ (yoklama) falsch sayılmıştı (4.12 düzeltmesinden önce); feedback'te belirtildi.
- Tekrarlayan: benzer kelime karışması (leihen/liefern, abgeben/ablehnen, löschen/zerstören, Stoff/Material), yarım yazılan isimler, artikel (das Studio, das Material, der Bereich), Konj. II geçmiş.
- Eklenen: wort_saetze 5 (Bereich, Unterstützung, Studio, Gebiet, Möglichkeit) + saetze 5 (liefern, zerstören, ablehnen, sich wenden an, sich verlaufen) + glossen 10. DW metninden yeni, emin olunan Goethe B1 kelimesi eklenmedi.
- bilmiyorum / lesen-wort / leech / cumle / ceviri satırı yok.
Son incelenen log satırı: 2026-12-04 23:24:30

**2026-12-05 (Tuna: "kelimeyi veriyor hemen sonra soruyor, bunun ezberle ne alakası var" + "1 harf yanlış diye hatalar veriyor; cevaplarım + doğru yanıtlar + soruları karşılaştır")**
- Akış ("göster → sor"): gösterilen şey aynı turda sorulmaz. Yeni kelimenin ilk sorusu başka turda ve ≥ 10 dk sonra (olmazsa yarın; Ayarlar'dan "Yarın"); o cevap kanıt sayılmaz (geçici hafıza), asıl ilk not ertesi gün. Yanlıştan sonra aynı turda yeniden sorma yok. Hatırlatma kartı yalnız kart (soru ertesi gün). Artikel kural kartı yalnız yanlıştan sonra. "Biliyorum · yarın sor" ertesi gün ön testle sınanır.
- Not: 25.10'dan beri 2252 yazarak cevap bugünkü kurallarla yeniden notlandı (`tools/yeniden_not.js`); 9 denetçi 873'ünü tek tek okudu (cevap + doğrusu + soru). 143 karar yumuşadı (yanlış → küçük hata 68, yanlış → "tekrar dene" 40, küçük → doğru 21, yanlış → doğru 14), 6 karar bilerek sertleşti.
  Kurallar: yazım hoşgörüsü kelime uzadıkça genişler; tek harfle başka kelime olan cevap (liegen / legen) "karışma" küçük hatası; yakın anlamlı → "tekrar dene"; boşlukta artikel + isim doğru; kök sorusunda sıfat eki / eksik ge- küçük hata, gövde ünlüsü ve -en ↔ -t katı; gramerde konu dışı tek hata küçük hata.
- İçerik: 2 ajan anlam / cümle / alternatif düzeltti; Goethe örneklerinden 48 kırpık cümle parçası çıkarıldı.
- Doğrulama (4 ajan): akış denetimi 8 kaçak buldu (Zayıflar'da kart → hemen soru, karttan sonra kök / metin boşluğu, artikel mini seti, artikelde geçici hafıza, yeniden tanıtım kotası, cihaz birleştirme …), kör not kontrolü 353 karardan 26'sına itiraz etti (Bundeswa, stätzen, zayıf anlamdaş, TeKaMoLo), yanlış kabul avı 7 kural açığı buldu (boşlukta yanlış cinsiyetli artikel doğru sayılıyordu, önek değişimi, karışma çok geniş, kökte umlaut); doğrulananlar düzeltildi, testleri eklendi.
  Kara kutu oynatma (24 gün, 158 tur, 1738 kart): aynı turda göster → sor 0; akşam turunun "Yarın" ayarını dinlememesi, sonraki karta taşan "zaten biliyorsun" çipi, "08:10'ten" eki, ön test yanlışlarının "zorlanıyorsun" uyarısı üretmesi düzeltildi.
- Sim (kayıttaki tempo, günde 96 cevap, 14 gün): aynı turda göster → sor 0; yeni kelime 54 + ön testte bilinen 87; seviye atlama (bm) 225 → 302; dünden kalan birikme ≈ 40–60 (yarım günlük iş). Sim ölçütü gerçek birikmeye bağlandı, varsayılan K kayıttaki tempo (eski sabit 36).
- Ayrıntı CLAUDE.md "5.12 göster → sor" ve "5.12 not denetimi"; raporlar `arastirma/2026-12-05-goster-sor/`.
Son incelenen log satırı değişmedi (bu not uygulama değişikliği).

**2026-12-06 (gece işi, otomatik)**
- Log 4.12 23:24 sonrası ~45 yanlış / fast satırı `daten/feedback.js`'e eklendi: yoklamada bilinmeyenler (der Ausdruck, der Bau, der Handel, das Tempo, der Vergleich, die Generation, die Technologie), benzer kelime karışması (nun / eben / solange, außen / außer, mitten / mitteln, mehrere / manche, Stoff / Gebiet), edat (warnen vor, hinweisen auf), artikel (das Material, die Tafel, von der Burg), kök (gewandt), Perfekt (übernommen, gestiegen), Plusquamperfekt (hatte geschlossen).
- Sistem hatası: w0115 „durchschnittlich“ (yazdığı zaten doğru, fast sayılmış), w0587 „zwar, aber“ (içerik doğru, yalnız biçim).
- Leech: mehrere, steigen, gramer plusquamperfekt/kontrast. `bilmiyorum`: die Generation (yoklama).
- Eklenen: wort_saetze 8 + saetze 2 + saetze_refl 1 + glossen 11. Kanca yazılmadı. DW metninden ek kelime seçilmedi.
Son incelenen log satırı: 2026-12-06 11:29:39

**2026-12-07 (gece işi, otomatik)**
- Log 6.12 11:29 sonrası 82 satır; 35 yanlış / fast satırı `daten/feedback.js`'e eklendi (kurtarma, yoklama, kök / boşluk / artikel / karışan kelimeler: entfernen, beweisen–überweisen, vorschlagen, verletzen–verzichten, gönnen, Zuschauer–Schauer, Gemeinschaft).
- Leech: begeistert, der Zustand (ohne + Akk: den), die Gemeinschaft. Sistem hatası yok; itiraz yok. Artikel: das Tempo, der Wetterbericht, der Bereich.
- DW sözlüğünden Goethe listesinde yalnız das Bedürfnis var (zaten 7 cümlesi var): yeni cümle eklenmedi. Kanca yazılmadı.
Son incelenen log satırı: 2026-12-06 22:36:26

**2026-12-08 (gece işi, otomatik)**
- Log 6.12 22:36 sonrası 74 yanlış / fast satırı `daten/feedback.js`'e eklendi (7.12 akşam + 8.12 öğleden sonra): yoklamada bilinmeyenler (benötigen, ausschließen, enthalten, der Experte, der Lohn [bilmiyorum], die Forschung, das Gesetz), edat (warnen vor, umgehen mit, sich gewöhnen an, sich einigen auf), önek karışması (beweisen–überweisen, vertreten–treten), artikel (der Vorteil, der Wert, der Wetterbericht, das Tempo, das Mittel dem), gramer (temporal sıra, adjektiv çoğul, entweder … oder).
- Sistem hataları: n0083 „die Mahnung“ (eş anlamlı etiketi yanlış), v586 „vorlagen“ (yazım değil başka fiil, fazla cömert). Eş anlamlı küçük hatalar: oft / häufig, besonders / vor allem. Itiraz yok.
- Leech (8): die Beziehung, der Sitz, erhöhen, retten, die Minderheit, der Wert, zwingen zu, der Vorteil → `daten/kancalar.js`. `dikkat` cok-yanlis 2 kez (7.12 20:48, 8.12 14:34): yanlış oranı yüksek, kısaca not.
- DW metni (Markenrecht) sözlüğünden yeni kelime seçilmedi; onun yerine yanlış yapılan kelimelere eklendi: wort_saetze 7 (Experte, Gesetz, Mut, Forschung, Ausdruck, wertvoll, Lohn) + saetze 9 (erhöhen, retten, beweisen, verlangen, benötigen, zwingen zu, beeinflussen, ausschließen, enthalten) + glossen 16.
- lesen-wort: kommerziell, verkaufen, mit (neu). cumle satırı yok. Yoklamada bildi → sonra yanlış: yok.
Son incelenen log satırı: 2026-12-08 14:34:37

**2026-12-09 (gece işi, otomatik)**
- Log 8.12 14:34 sonrası (23:29–23:36, 64 satır, 5 tur): 26 yanlış / fast satırı `daten/feedback.js`'e eklendi (warnen vor, einnehmen, beeinflussen, sich gönnen, yoklamada bilinmeyenler: Experte, Münze, Produkt, mittlerweile; Wert–Würde, Gebiet–Bereich, außen–außer, Mittel artikeli, Solidarität umlaut vb.). Gramer: vergleich als/wenn (hata görmedi).
- Sistem hatası: n0380 „die Folge“ (Sorge yazdı: başka kelime, etiket „ergebnis yazdın“ yanlış, fast değil falsch olmalıydı). Itiraz yok. Artikel (artOb) yanlışları toplu: die Gewalt (ohne + Akk), der Humor (mit dem), der Service (der).
- Leech: die Gewalt, warnen vor, sich(D) gönnen → `daten/kancalar.js`. `dikkat` cok-yanlis (8.12 23:36): son 8'de 5 yanlış, kısaca not. Yoklamada bilip sonra yanlış: n0570 Intelligenz (yoklamada çekim hatasıyla bildi sayıldı).
- DW metni (Kampf um die Wahrheit) sözlüğünden Goethe'de: der Beleg, der Kampf, die Kraft, die Wahrheit, widersprechen → cümle + gloss; yanlış yapılan kelimelere de: Experte, Münze, Produkt, mittlerweile, außen, per, Bereich, sich gönnen (2, refl). Toplam 11 wort_saetze + 1 saetze + 2 saetze_refl + 14 glossen.
- lesen-wort, cumle, ceviri satırı yok.
Son incelenen log satırı: 2026-12-08 23:36:45

**2026-12-10 (gece işi, otomatik)**
- Log 8.12 23:36 sonrası 162 satır (9.12 akşam + 10.12 16:15–16:34); ~67 yanlış / fast satırı `daten/feedback.js`'e eklendi: yoklamada bilinmeyenler (die Qualität [bilmiyorum], die Herkunft [bilmiyorum], geeignet, Studie, Lehre, Wirtschaft, Mode), kelime karışmaları (eher / eben / mittlerweile, geeignet / eigen, Forschung / Forderung, Gericht / gerecht, werden / wenden), edat (abhängen von, hinweisen auf, sich gewöhnen an), artikel (das Tempo, ohne den Vorteil / Wetterbericht, mit dem Mittel), dönüşlü (du hast dich gestritten), gramer (adjektiv çoğul, vergleich so … wie, zweiteilig, wortbildung).
- `öneri:` itirazları: w0064 bevor haklı (Türkçe özne belirtmiyor): wort_saetze'ye ` || Bevor ich gehe, …` alternatifi eklendi; g:zweiteilig:114 ve g:wortbildung:34 itirazları haksız (am Montag eksik, ihre ≠ deine).
- Leech: vertreten, sich streiten mit, der Handel, der Ausdruck, sich gewöhnen an → `daten/kancalar.js`. `dikkat` cok-yanlis 2 kez (10.12 16:18, 16:22): son 8'de 5 yanlış, yoklamalar ağırlıkta, suçlamasız not.
- Yoklamada bilip sonra yanlış: yok. cumle satırı yok. DW sözlüğü dünle aynı: yeni cümle eklenmedi.
Son incelenen log satırı: 2026-12-10 16:34:56

**2026-12-11 (gece işi, otomatik)**
- Log 10.12 16:35 sonrası (10.12 akşam + 11.12 öğle / akşam) ~85 yanlış / fast satırı `daten/feedback.js`'e eklendi: yoklamada bilinmeyenler (Frucht, Gegenstand, Haushalt, Weltkrieg, zusätzlich, unterschiedlich, produzieren), kelime karışmaları (verlangen/verlagen, Zeichen/Zeichnen, ausschließen/außen, bieten/vorschlagen), edat / önek (verschreiben, beschließen, dienen), artikel (die Lehre, mit dem Tempo, für den Fall), gramer (weder … noch, temennide fiil başta, beiden yeri).
- Sistem notları: w0262 „je umso“ da doğru çift (desto aranmıştı, fazla katı); v288 kök sorusuna sıfat yazılmış. İtiraz: g:adjektiv:19 haksız (heißen, -en eki). `dikkat` cok-yanlis 3 kez (son 8'de 5 yanlış), suçlamasız not.
- Leech: Bereich, Projekt, mittlerweile, innerhalb, hinweisen auf, Lehre, ausschließen → kancalar.js (Gesetz, außen zaten vardı). Yeni: wort_saetze 7 + glossen 7. DW sözlüğünden yeni kelime seçilmedi (yanlış yapılanlara öncelik).
- cumle / ceviri / lesen-wort satırı yok.
Son incelenen log satırı: 2026-12-11 21:02:07

**2026-12-12 (gece işi, otomatik)**
- Log 11.12 21:02 sonrası (12.12 19:07–19:10, 29 satır, 1 tur) 12 yanlış / fast satırı `daten/feedback.js`'e eklendi: yoklamada bilinmeyenler (pflegen, finanziell, der Abfall), yazma (Gegenstand, Haushalt, zusätzlich), irgendwann/irgendwo, ohne das Mittel (artOb), wortbildung -bar, berichtete (çekim), temporal sobald.
- Sistem hatası: v205 „eignen“ eş anlamlı sayılmış; eignen başka fiil, düzeltmede belirtildi. İtiraz yok, leech yok, lesen-wort / cumle / ceviri satırı yok. Yoklamada bilip sonra yanlış: yok.
- Yeni: wort_saetze 8 + saetze 2 + glossen 10 (yanlış yapılan kelimeler; DW sözlüğünden yeni kelime seçilmedi).
Son incelenen log satırı: 2026-12-12 19:10:37

**2026-12-13 (Tuna: "gösterdiğin kelimeyi yalnız ertesi gün ya da akşam sormak ters tepmiş olabilir")**
- 6–12.12 log (yeni akış, 40 tanıtım): ilk hatırlama karttan 10–14 dk sonra %50 doğru + %21 küçük, aynı akşam %50 doğru; aynı gün hiç sorulmayıp ertesi gün sorulan 13 kelimede %15 doğru + %23 küçük (çoğu "asda", "fas" gibi boş cevap). Aynı gün bir kez hatırlanan kelimeler ertesi gün yazmada %67 doğru + %25 küçük (eski akışın "4–8 soru sonra" sorusundan sonra %53). Sebep: tur ~2 dk, oturum çoğu 2–5 tur; 10 dk kuralı kelimelerin ancak %58'ine aynı gün yetişiyordu.
- Değişiklik: ilk hatırlama "sonraki turda, karttan ≥ 3 dk sonra" (`Kern.ILK.MS` 10 → 3 dk; yine aynı turda değil, arada ~15 cevap; kelimelerin ~%90'ına aynı gün yetişir). O cevap yine geçici (kanıt sayılmaz), asıl not ertesi gün. Ayarlar: "Sonraki turda" / "Yarın".
- Sim: ölçülen ertesi gün olasılıkları (ilkYarin 0,25, gosYarin 0,70) ve oturum yapısı (`OT=n`) eklendi.
- Not: harf ipucu düğmesi 4.12'den beri 223 soruda hiç açılmadı; 3. soru (karttan ~3 gün sonra) hâlâ ~%35 doğru — sıradaki bakılacak yer.
- "Onun iddiası doğru değil" (Tuna: "o Almancada 3 farklı şey oluyor"): Türkçe "o / onun / ona / onu" cinsiyetsiz; tam cümlede öbür cinsiyetli biçim de doğru sayılıyor (sein ↔ ihr, er ↔ sie, ihm ↔ ihr, ihn ↔ sie), soruda „onun“: erkek de olur kadın da notu. Türkçe ya da Almanca cümle cinsiyeti belli ediyorsa (kocam, (erkek), özel ad, öncül isim, Lehrer / Gegnerin) üretilmez. Kaynaklarda 59 cümle etkilendi.
Son incelenen log satırı: 2026-12-12 19:10:37 (değişmedi; bu not uygulama değişikliği).

**2026-12-13 (gece işi, otomatik)**
- Log 12.12 19:10 sonrası (13.12 12:42–12:56, ~65 satır, 1 tur) 42 yanlış / fast satırı `daten/feedback.js`'e eklendi. Ön testte bilinmeyip tanıtılanlar: besorgen, sichern, vorkommen, verbrauchen, allgemein, aktuell, die Industrie. Karışmalar: besorgen ↔ mitbringen, angeben ↔ melden, dienen ↔ begleiten, herausfinden ↔ erkennen / verursachen, Schatten ↔ Schaden. Gramerde passiv (werden / werde karışıyor, 2 kez) ve passiv/modal. Çekim hataları: unterzeichnest, folgte, beschwert, Sorgen, Generationen, Opfern, Waren.
- Leech: die Tafel, dienen, die Münze, herausfinden → `daten/kancalar.js`.
- Sistem hatası yok; itiraz / lesen-wort / cumle / ceviri satırı yok. Yoklamada bilip sonra yanlış: yok.
- Yeni: saetze 4 + wort_saetze 5 + glossen 9 (ön testte bilinmeyen kelimeler; DW sözlüğünden kelime seçilmedi).
Son incelenen log satırı: 2026-12-13 12:56:21

**2026-12-14 (gece işi, otomatik)**
- Log 13.12 12:56 sonrası (14.12 20:24–20:26, ~17 satır, 1 tur) 7 yanlış satırı `daten/feedback.js`'e eklendi: generall ← allgemein, denken ← kommen auf, einschließen ← gehören zu (ikisi yoklamada bilinmedi, tanıtıldı), Werksand ← die Industrie, mit dem Mittel (artOb), enthalten ← verbrauchen, aktuell. `dikkat` cok-yanlis (son 8'de 5 yanlış): suçlamasız not.
- Sistem hatası, itiraz, cumle / ceviri / lesen-wort satırı yok. Yoklamada bilip sonra yanlış: yok.
- Yeni: wort_saetze 3 + saetze 2 + glossen 5 (yanlış yapılan kelimeler; DW sözlüğünden kelime seçilmedi).
Son incelenen log satırı: 2026-12-14 20:26:39

**2026-12-15 (gece işi, otomatik)**
- Log 14.12 20:26 sonrası (14.12 20:26–20:46 ve 15.12 14:43–14:56, 22:31–22:36; ~130 satır, 8 tur) 43 yanlış / fast satırı `daten/feedback.js`'e eklendi. Yoklamada bilinmeyip tanıtılanlar: glauben an, die Rede, arbeiten an, wahr, die Ordnung, das Teil, der Halt. Karışmalar: bieten ↔ anbieten, umgehen mit ↔ reichen mit, Gesellschaft ↔ Gemeinschaft, Zeichen ↔ Zeichnen, Werk ↔ Wert, weil ↔ daher. Tam cümle: hergestellt (wurde + Partizip II), sich verlassen auf, interessieren / verstehen von. Çekim: menschliche, getreten, gestartet, Vorurteile. Gramerde temporal/sobald (bilmiyorum) ve zweiteilig (nicht nur … sondern).
- Sistem hatası: w0475 tot ← verstorben (verstorben de doğru, düzeltmede belirtildi; anlamdaş listesine eklenmedi, `daten/anlamdas.js` gece işi kapsamı dışı); v702 stärken öğesinde boşluk isim Stärke (isim ↔ fiil). İtiraz (`öneri:`) ve ceviri / lesen-wort / cumle(kur) satırı yok. Yoklamada bilip sonra yanlış: yok.
- `dikkat` cok-yanlis (14.12 ve 15.12 14:50, son 8'de 5 yanlış): suçlamasız not, yeni kelimeler yoğun.
- Leech: das Tempo, bieten, umgehen mit, regeln, das Werk → `daten/kancalar.js`.
- Yeni: wort_saetze 6 + saetze 4 + glossen 10 (yanlış / bilmiyorum kelimeleri); gramer temporal/sobald-solange'ye 3 ceviri alıştırması. DW sözlüğünden kelime seçilmedi.
Son incelenen log satırı: 2026-12-15 22:36:14

**2026-12-16 (gece işi, otomatik)**
- Log 15.12 22:36 sonrası yeni satır yok; inceleme / feedback yok.
- Günün içeriği (DW "Kann Musik unser Gehirn schützen?"): Goethe listesindeki kelimelerden wort_saetze 3 (die Erinnerung, die Forschung, die Studie) + saetze 2 (schützen, speichern) + glossen 5. Gehirn / Experiment'in zaten cümlesi var.
Son incelenen log satırı: 2026-12-15 22:36:14

**2026-12-17 (gece işi, otomatik)**
- Log 15.12 22:36 sonrası (16.12 22:55–23:07, ~115 satır, 8 tur) 45 yanlış / fast satırı `daten/feedback.js`'e eklendi. Yoklamada bilinmeyip tanıtılanlar: halten von, die Schuld, erinnern an, ernst, brauchen … zu, die Chance, durch den Kopf gehen. Karışmalar: angeben ↔ melden, Schuld ↔ Schutz, Herkunft ↔ Material, Stoff ↔ Material, ebenfalls ↔ auch, ursprünglich ↔ vor allem. Çekim: stärkt, wuchsen, eingesetzt, geliefert, zählt, einzigen. Gramerde passiv/modal (1).
- Sistem hatası, itiraz, cumle / ceviri / lesen-wort satırı yok. Yoklamada bilip sonra yanlış: das Wort (artikel die → das).
- Leech: angeben, die Herkunft, beeinflussen, der Stoff, bewältigen, inzwischen → `daten/kancalar.js`.
- Yeni: wort_saetze 7 + saetze 5 + glossen 12 (yanlış / bilmiyorum kelimeleri). DW sözlüğünden (Mikroorganismus, Hygiene vb. Goethe dışı) kelime seçilmedi.
Son incelenen log satırı: 2026-12-16 23:07:21

**2026-12-18 (gece işi, otomatik)**
- Log 16.12 23:07 sonrası yeni satır yok; inceleme / feedback yok.
- Günün içeriği: en yeni DW metni (Kann Musik unser Gehirn schützen?) 16.12'de zaten işlendi, yeni DW metni yok; yeni cümle eklenmedi.
Son incelenen log satırı: 2026-12-16 23:07:21

**2026-12-18 (Tuna: "Almanya'ya gideceğim … serim bitsin istemiyorum; dün, bugün ve yarın giremeyeceğim")**
- Seri 61 gün, son çalışılan gün 16.12, 2 dondurucu: 17–19.12 üç boş gün olacağından dönüşte seri sıfırlanacaktı. `daten/seri_izin.js` (elle) eklendi: 17, 18, 19.12 izinli ("Almanya yolculuğu"); izinli gün seriye sayılmaz ama seriyi bozmaz ve dondurucu harcamaz. Gerçek kayıtla 20.12'de seri 61, dondurucu 2 (izinsiz 0). Takvimde izinli gün dondurulmuş gibi görünür (açıklamasıyla).
Son incelenen log satırı: 2026-12-16 23:07:21 (değişmedi; bu not uygulama değişikliği).

**2026-12-19 (gece işi, otomatik)**
- Log 16.12 23:07 sonrası yeni satır yok; inceleme / feedback yok.
- Günün içeriği: yeni DW metni "Das Pfandsystem kann mehr"; sözlüğünde Goethe B1 listesinde yalnız der Markt var ve zaten 2 cümlesi var (Pfand, Rohstoff, Verpackung, Behälter, Branche vb. Goethe dışı); yeni cümle eklenmedi.
Son incelenen log satırı: 2026-12-16 23:07:21

**2026-12-20 (gece işi, otomatik)**
- Log 16.12 23:07 sonrası yeni satır yok; inceleme / feedback yok.
- Günün içeriği: en yeni DW metni (Das Pfandsystem kann mehr) 19.12 işinde zaten işlendi, yeni DW metni yok; yeni cümle eklenmedi.
Son incelenen log satırı: 2026-12-16 23:07:21

**2026-12-21 (gece işi, otomatik)**
- Log 16.12 23:07 sonrası 92 yeni satır (21.12 sabah 6 tur). 32 yanlış / fast düzeltme `daten/feedback.js`: karışmalar nehmen ↔ vereinbaren, verlassen ↔ verbrauchen, übernehmen ↔ bewältigen, wahr ↔ Wahrheit; çekim Gedanken, Systeme, Mitglieder, wundere; yazım Form, Studie, Jugend, ausschließen, verändern. Gramer: worauf (relativ wer/was), passiv wird + viel, weder … noch. Sistem hatası: "Dİe" (Türkçe büyük İ), artikel doğruydu.
- Leech kancaları: widersprechen, sich vornehmen, vereinbaren, verbrauchen, das Feld. Bilmiyorum: zusätzlich, die Rede, der Betrieb, die Erinnerung → 8 wort_saetze + 4 saetze + 12 glossen.
- Yeni DW metni yok (en yeni Pfandsystem, 19.12 işlendi). Seçmeli yanlışlar: halten von / arbeiten an hâlâ karışıyor.
Son incelenen log satırı: 2026-12-21 07:10:28

**2026-12-22 (gece işi, otomatik)**
- Log 21.12 07:10:28 sonrası yeni satır yok; inceleme / feedback yok.
- Günün içeriği: en yeni DW metni (Das Pfandsystem kann mehr) 19.12'de işlendi, yeni DW metni yok; yeni cümle eklenmedi.
Son incelenen log satırı: 2026-12-21 07:10:28

**2026-12-23 (gece işi, otomatik)**
- Log 21.12 07:10:28 sonrası 3 yeni satır (22.12 20:50: Wahrheit bos ✓, nicht nur … sondern auch yoklamada bildi ✓ + `yeni;bekannt`); hepsi richtig, düzeltme / feedback yok. Yoklamada bilinen kelime sonra yazmada yanlış yapılmadı (henüz yazma yok).
- Yeni DW metni: „So gefährlich ist das Internet für Kinder“ (80269275). Sözlüğündeki kelimelerden (Erkenntnis, Zwang, Falle, Privatsphäre, Profil, Strafverfolgung, Debatte, betroffen, jemanden belästigen, sich anvertrauen …) Goethe B1 listesinde (verben / nomen / nomen_extra / woerter) bulunan yok; emin olmadığım kimlik eklemediğim için yeni cümle eklenmedi.
Son incelenen log satırı: 2026-12-22 20:50:54

**2026-12-24 (gece işi, otomatik)**
- Log 22.12 20:50:54 sonrası ~85 yeni satır (23.12 akşam 6 tur). 21 düzeltme `daten/feedback.js`: yazım Änderung, ehrlich; Genitiv-s / çekim (Hafens, Materials, einzigen), Partizip gegolten; karışma Vertrauen ↔ verlass-, Schäden ↔ Schatz, Folgen ↔ Ergebnis, benötigen ↔ brauchen; ön testte bilinmeyen: klingen, verrückt, führen zu. Gramer: passiv ilaç cümlesi, temporal itirazı haklı (während de olur). Artikel (artOb) yanlışları toplu: das Klima → mit dem (der yazdı), die Technik → ohne die (der yazdı, Akk). Yoklamada bilinen die Ahnung henüz yazmada sınanmadı.
- Leech kancaları: die Rede, übrig. Bilmiyorum: die Intelligenz, übrig → 3 wort_saetze + 3 glossen.
- Yeni DW metni yok (en yenisi „So gefährlich ist das Internet für Kinder“ 23.12'de işlendi).
Son incelenen log satırı: 2026-12-23 21:43:04

**2026-12-25 (gece işi, otomatik)**
- Log 23.12 21:43:04 sonrası ~96 satır (24.12 akşam 6 tur). 38 düzeltme `daten/feedback.js`: yazım (Kampf, Gefühl, tatsächlich, beschweren), umlaut abhängig, çekim (ausgeschlossen, durchgeführt, eingesetzt, glatten, Dialekte, Experten); karışma (übrig/zunächst/zumindest, empfinden/erfinden, Gesellschaft/Gemeinschaft). Artikel (artOb) yanlışları toplu: die Erlaubnis → wegen der (des yazdı), die Geduld → für die (das yazdı). Seçmeli yanlış: empfinden.
- Sistem hatası / itiraz: v069 ausfüllen (Kannst du … ausfüllen? doğru, ` || ` alternatif eklendi), w0557 wieso (Warum de doğru, alternatif eklendi), n0432 Gedicht itirazı haklı (yalnız yazım).
- Çeviri kötü: w0584 zusätzlich: „Ayrıca bir de yan işim var.“ → „Ek olarak bir de yan işim var.“; v069 ve w0557 için alternatif.
- Bilmiyorum / leech: zusätzlich, zunächst (kanca), der Täter, geeignet, das Recht → 6 yeni cümle (Täter 2, geeignet 2, zunächst 2) + glossen. Ön testte bilinmeyen: die Untersuchung, der Inhalt, der Täter. Yoklamada bilinen der Autor henüz yazmada sınanmadı.
- Gramer: relativ/wer-was hata bul yanlışı; `bilmiyorum` gram satırı yok, yeni alıştırma eklenmedi.
- Yeni DW metni yok (en yenisi 80269275, işlendi).
Son incelenen log satırı: 2026-12-24 22:09:54

**2026-12-26 (gece işi, otomatik)**
- Log 24.12 22:09:54 sonrası 4 satır (25.12 20:39: v069 ✓, Pass ✓, das Fieber „Bilmiyorum“ → falsch + leech). 1 düzeltme `daten/feedback.js`, kanca n0361, 2 yeni cümle + 2 glossen. Yeni DW metni yok.
Son incelenen log satırı: 2026-12-25 20:39:36

**2026-12-27 (gece işi, otomatik)**
- Log 25.12 20:39:36 sonrası 15 satır (26.12 22:48–22:50, tek tur: 5 doğru, 4 küçük, 3 yanlış). 7 düzeltme `daten/feedback.js`: sich sorgen um (für yazdı → edat), vorschlagen / ziehen yazım (harf yer değişimi), reichen → reicht (çekim), interessiert (interresieren yazdı, sıfat gerekiyordu), völlig (komplett eş anlamlı), verschwinden (ön testte bilinmedi, tanıtıldı). Ön testte bilinmeyen: verschwinden, interessiert.
- Yeni cümle: verschwinden 2, ziehen 1, interessiert 2 + glossen. Bilmiyorum / leech / ceviri satırı yok; gramerde `bilmiyorum` yok. Yeni DW metni yok.
Son incelenen log satırı: 2026-12-26 22:50:20

**2026-12-27 (Tuna: ara istedi, gelecek hafta dönecek)**
- `daten/seri_izin.js`: 27.12.2026–03.01.2027 izinli ("mola"); seri (26.12'ye kadar çalışıldı) ve 2 dondurucu korunur.
Son incelenen log satırı: 2026-12-26 22:50:20 (değişmedi; bu not uygulama değişikliği).

**2026-12-28 (gece işi, otomatik)**
- Log 26.12 22:50:20 sonrası yeni satır yok (27.12–03.01 izinli mola). İncelenecek cevap, düzeltme, kanca yok. Yeni DW metni yok (en yenisi 80269275, işlendi); yeni cümle eklenmedi.
Son incelenen log satırı: 2026-12-26 22:50:20

**2026-12-29 (gece işi, otomatik)**
- Log 26.12 22:50:20 sonrası 63 satır (28.12 21:34–22:16, mola izni olmasına rağmen 4 tur: 5/1/6, 6/4/2, 5/2/5 doğru/küçük/yanlış + 1 kısa). 23 düzeltme `daten/feedback.js` (verschwinden, Ehe ×2, schuld, Sinn çoğul, interessiert, Burg artikel, Vertrauen, Intelligenz, Typ, beschäftigt, verzichten auf, Haushalt, übrig, unterzeichnen, Minderheit yazım, gebackenen (Partizip II), Umgang, geraten, Musiker, Roman tam cümle, besorgen, gestritten). Seçmeli: yanlış yok. Kanca: n0519 (der Haushalt, leech).
- `akt;ceviri:x1559` (der Umgang): „Çocukların cep telefonunu doğru kullanmayı önce öğrenmesi gerekir.“ → „Çocukların cep telefonuyla nasıl doğru başa çıkılacağını önce öğrenmesi gerekir.“ (benutzen'e götürüyordu).
- Yeni cümle (6) + glossen: Haushalt 2, Ehe 2, Musiker 1, Vertrauen 1. Yoklamada bilinen (bekannt): Sinn, nachdem, Typ — yazmada hatalı: Sinn (çoğul yazdı), Typ (artikel/büyük harf yok). Yeni DW metni yok. Bilmiyorum etiketli satır yok.
Son incelenen log satırı: 2026-12-28 22:16:26

**2026-12-30 (gece işi, otomatik)**
- Log 28.12 22:16:26 sonrası ~85 satır (29.12 22:09–22:46, 5 tur; mola izni olmasına rağmen çalıştı). ~38 düzeltme `daten/feedback.js` (yazma / boşluk / gramer / tam cümle). Kanca: w0636, w0502, n0587, v681 (leech). Seçmeli yanlış yok; artikel kartı: der Roman (das → den), der Humor (Der → Den).
- İtiraz: n1208 (das Tempo) „Bitte fahr langsamer.“ haklı → `wort_saetze.txt`'e ` || ` alternatif.
- Yeni cümle: ursprünglich 2, Kälte 2, schuld 1, empfinden 2 (+ glossen). Bilmiyorum: schuld, Aussage. Yoklamada bekannt olup sonra yanlış: yok. Yeni DW metni (80315317, Katzen) işlendi; Goethe B1'de uygun kelime bulunamadı, kelime eklenmedi.
Son incelenen log satırı: 2026-12-29 22:46:13

**2026-12-31 (gece işi, otomatik)**
- Log 29.12 22:46:13 sonrası ~70 satır (30.12 11:44–11:50, 5 tur). 19 düzeltme `daten/feedback.js` (sich sorgen um, Kälte, unterwegs, hierher, schwarzen, Freude, extrem, sich Mühe geben, ständig ×2, Verspätung, schätzen, Forderungen, sich verlassen auf, passiv von, erledigt, kommen auf, nun, vorschlagen). Seçmeli yanlış yok. Kanca: w0154, v231, v684, w0368 (leech). Yoklamada bekannt (sich bewegen) sonra yanlış yok. İtiraz yok.
- Yeni cümle (10) + glossen: nun 2 (Bilmiyorum), extrem 2, ständig 2, erledigen 2, kommen auf 2. Yeni DW metni yok (en yenisi 80315317).
Son incelenen log satırı: 2026-12-30 11:50:09

**2027-01-01 (gece işi, otomatik)**
- Log 30.12 11:50:09 sonrası 13 satır (31.12 22:43–22:45, ön test + yazma). 4 düzeltme `daten/feedback.js` (Verbindung yazım, besitzen ↔ gehören, absolut, das Recht). Seçmeli yanlış, kanca, itiraz, `akt;ceviri`, bilmiyorum yok.
- Sistem hatası: w0004 „komplett falsch“ geçerli → ` || ` alternatif eklendi. Yoklamada bekannt olup sonra yanlış: Verbindung (die Verbund).
- Yeni cümle: besitzen 2, Verbindung 1 (+ glossen). Yeni DW metni yok (en yenisi 80315317).
Son incelenen log satırı: 2026-12-31 22:45:08

**2027-01-01 (Tuna: "çok hata var … hataları çöz"; 22 denetçi + 17 doğrulayıcı ajan)**
- Tanı (28.12–1.1 log'u, 10 itiraz, 7 "çeviri kötü"): geçerli eş anlamlı yanlış sayılıyor (beginnt ← startet, wenn ← falls, immer ← ständig), Türkçe cümle aranan kelimeye götürmüyor (Lütfen daha yavaş sür → Tempo), çeviri kokan Türkçe, er / sie belirsizliği gizli özneyle (hat er ← hat sie), tam cümlede häufig / oft.
- Kod: öğe başına yönlü eş anlamlılar (`daten/anlamdas_oge.js`, "tekrar dene"), boşlukta başka kelimeli alternatif "tekrar dene", tam cümlede sorulan kelime yoksa bir kez "yeniden yaz", hedef dışı tam eş anlamlı / bitte / mal / Uhr / dann / schon kuralları, fiil + edatta "edatını da yaz", Türkçe klavye İ / ı, `G.cinsAlts` gizli özne (382 cümle), metin kelimesinin yanlış öğeye bağlanması (Würde, geraten, selber …), build'de kalıplara ` || `.
- İçerik (ikinci ajan doğruladı): 4221 cümle satırı (4773 alternatif, 910 Türkçe, 41 Almanca düzeltme), 780 gramer alıştırması (1514 alternatif), 331 kelime anlamı, 2097 öğeye eş / yakın anlamlı. Tuna'nın işaretledikleri: zusätzlich, wieso, gehören zu, Umgang, vor allem, Zivilcourage ("medeni cesaret"), kommen auf ("Bu fikir hiç aklıma gelmemişti"), Tempo.
- Yeniden notlama (6.12'den beri 1046 cevap): 72 yanlış → "tekrar dene", 10 yanlış → "yeniden yaz / edatını da yaz", 2 yanlış → doğru, 1 yanlış → küçük hata; 959 aynı. Testler: birim + 16 uçtan uca geçti; `sim_akis` birikme ölçütü değişiklikten önce de kırmızı (mola yüzünden kayıttaki tempo günde 48 cevap, yük 169).
- Ayrıntı: CLAUDE.md "1.1.2027 hata denetimi", raporlar `arastirma/2027-01-01-hata-denetimi/`.
Son incelenen log satırı: 2026-12-31 22:45:08 (değişmedi; bu not uygulama ve içerik değişikliği, 1.1 cevapları gece işine kalır).

**2027-01-02 (gece işi, otomatik)**
- Log 31.12 22:45:08 sonrası 74 satır (1.1 14:12–14:24, 5 tur). 29 düzeltme `daten/feedback.js`'te. Seçmeli yanlış: ständig ↔ immer (1); artikel: der Tempo → dem (mit + Dat), an der → die Tafel (Akk, yön), die Tat → der Tat / der Preis → die Preis, die Umgang.
- Bilmiyorum: besitzen, vor allem, der Experte, eingespannt sein (her birine 2–3 yeni cümle + glossen). Yoklamada bekannt olup sonra yanlış: yok (wach doğru).
- İtirazlar (öneri:falsch): Stress verursacht häufig (haklı, ` || ` eklendi), wer-Satz „Wer eine Wohnung sucht …“ (haklı, alternatif eklendi), Wg/2 Zimmer (haklı), Mit der Zivilcourage … er (doğru ama artikelsiz daha doğal), Danke für ihre Einladung (fazla cömert: deine olmalıydı, kaynağa eklenmedi).
- `akt;ceviri`: x1553 Zivilcourage Türkçe: „Medeni cesaret gösterip mağdura yardım etti.“ → „Medeni cesaretiyle mağdura yardım etti.“; w0522 vor allem cümlesi doğru bulundu (değişiklik yok).
- Yeni DW metni yok (en yenisi 80315317, Katzenliebe; günün içeriği yerine bilmiyorum kelimeleri işlendi).
Son incelenen log satırı: 2027-01-01 14:24:37
