# d1: not denetimi (yaz / yaz0, bugün falsch: 133 satır)

## Sayılar
Hüküm: adil 118 · fast 8 · tekrar 6 · richtig 1 · falsch 0.
Kural: baska-kelime 70 · bilmiyor 41 · turetme 5 (aynı kökten başka sözcük türü) · es-anlamli 4 · iki-harf 3 · tek-harf 2 · soru-belirsiz 2 · edat 2 · sich 1 · cogul 1 · harf-yer 1 · gecerli-almanca 1.

Genel: bu dilimde "1 harf yüzünden falsch" az. Çoğu cevap gerçekten başka kelime ya da yarım / rastgele. Haksızlıklar dört grupta toplanıyor: eş anlamlı cevaplar (Amt, sich ärgern über, Medizin, Einwohneramt), uzun / orta boy kelimede 2–3 harf kayması, bağlam cümlesinin zaten verdiği sich / edat, çoğul biçim.

## Kural önerileri
1. **Eş anlamlı → tekrar** (`js/app.js` `synTreffer`; anlamdaş tablosu): Behörde ~ Amt (d1-015), sich aufregen über ~ sich ärgern über (d1-051), Mittel (ilaç) ~ Medizin / Medikament (d1-119), Einwohnermeldeamt ~ Einwohneramt / Bürgeramt (d1-060), genauso ~ gleich (d1-127, 3 kez), sich Mühe geben ~ sich bemühen um (d1-023). Not vermeden "bu da olur, aranan başka: tekrar dene".
2. **Uzunluğa göre yazım hoşgörüsü** (`js/grammatik.js` `G.pruefen` lemma / `G.kelimeSinifi`): ≥ 18 harfte lev ≤ 3 (d1-045 Gleichbereitgung); 8–9 harfte lev 2 yalnız yazılan sözlükte yoksa (d1-058 Botenschaft, d1-124 gerechehen); bitişik olmayan iki harfin yer değişmesi yazım (d1-032 Gerihn; `G.yakin` dlev genişletmesi). 4 harfli isimde artikel doğru + lev 1 + sözlükte yok → yazım (d1-017 Pane).
3. **Bağlam cümlesi sich / edat veriyorsa** (`js/app.js` `pruefAbr`): yaz0 / yaz bağlamlı soruda cümlede dönüşlü zamir varsa sich istenmesin (d1-106 "dich mehr _____", d1-126 "Wir _____ uns", d1-064); cümlede edat yeri yoksa (zu-Infinitiv) yalnız fiil → fast + "edat eksik" notu (d1-126). Cümlede edat yeri "…" ile varsa edat kuralı kalır (d1-064 adil).
4. **Soruda verilen çoğul** (`pruefWort` / `G.yakin` → cekim): Türkçe ipucunda "(çoğul ayrıca: die Feuerwehrleute)" yazıyorsa çoğulu yazmak fast (d1-022).
5. **sich treffen** (`pruefAbr` alternatif; içerik `quellen/verben.txt` treffen): "buluşmak" için "sich treffen (mit)" doğru (d1-018).
6. (Not, kural değil) Aynı kökten başka sözcük türü (Politik→politisch d1-040, Gemeinsam d1-046, Gerecht d1-083, Unterschriften d1-084, gültig d1-099): falsch adil; istenirse sonuç panelinde "kelime ailesi doğru, türü yanlış: X" notu.

## İçerik düzeltmeleri
- `quellen/` sich Mühe geben Türkçesi ("çaba göstermek") ile sich bemühen um ("çabalamak") ayırt edilmiyor: Mühe geben'e "(… Mühe …)" ya da "zahmet etmek, çaba göstermek" gibi ayrıştırıcı.
- genauso Türkçesi ("tıpkı, aynı şekilde") gleich'i de karşılıyor: "tıpkı (… gibi), aynen öyle" ya da örnek cümleli ipucu.
- treffen: kabul edilen alternatif "sich treffen (mit + D)".
- d1-118 vor allem: `yeniEt` "edat" yanlış etiket (çok kelimeli zarf); "kelime yanlış" olmalı.

## Riskli örnekler (öneriler yanlış kabul edebilir)
- 8–9 harfte lev 2: gerechehen (d1-124) kabul edilirken gerecherher (d1-130, lev 4) reddedilmeli; Verhaltnis (d1-053) ise sözlükte Verhältnis olduğundan reddedilmeli (umlaut düşmüş başka kelime: sözlük kontrolü umlaut normalleştirilerek yapılmalı).
- 4 harfte lev 1: Pane hoşgörüsü drüber/drüben (d1-063), Wart/Wahl (d1-076) gibi durumlara sızmamalı: yalnız isim + doğru artikel + sözlükte olmayan biçim.
- Sonuna -d eklenmiş biçim (anstrengend, d1-106) genel kural olursa gerçek sıfat karıştırmalarını (fließend ↔ fleißig değil ama) da affedebilir: yalnız bağlam cümlesi fiil istiyorsa.
- Eş anlamlı tabloda Verein ~ Organisation (d1-107) gibi gevşek eşleşmeler eklenmemeli.
