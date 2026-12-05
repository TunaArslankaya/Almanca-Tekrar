# Yazım hoşgörüsü denetimi v4 (5.12, çalışma ağacı anlık görüntüsü)

Test edilen kod: `snap/` (çalışma ağacının 18:50 UTC kopyası; `js/grammatik.js` md5 94e1a13f…, `js/app.js` 8cdd5ac6…).
Dikkat: ana ajan çalışırken `js/grammatik.js` değişti (`yazimUzak`'a "yazılan ≥ 8 harf / son 3 harf" koşulu geldi). Bütün sayılar bu kopyadan.
Karşılaştırma: `head/` = `git archive HEAD` (sözlük `onarimSinif` ile kuruldu). Gerçek karar yolu: `__tekrar._not.yenidenNot` (bicim `yaz`), ayrıca `G.kelimeSinifi`.
Betikler: `t1.js` (başka kelime), `t2.js` (yazım kayması), `t3.js` (özel durumlar + çökme), `t4.js` (kök), `t5.js` (boşluk + artikel), `t6.js` (sözlük dışı gerçek kelimeler).
Ham veriler: `t1.json … t6.json`, `karisma_kat.txt`, `cekim_supheli.txt`, `yeni_kabul.tsv`, `t4_bad.txt`, `t3.txt`.

## 1. Yanlış kabul (hedefe yakın BAŞKA sözlük kelimesi)
Deneme: 128 773 çift (isim / fiil / diğer, Damerau ≤ 3, hedef ≤ 4 harfse ≤ 2; aday = lemma, çoğul, p3 / Prät / Partizip).
Sonuç: falsch 125 752 · fast 2 785 (karışma 1 466, çekim / mastar 1 336, umlaut 30, yazım 7) · anlamdaş "tekrar dene" 123.
HEAD'e göre YENİ kabul: 1 931 (karışma 1 469, çekim / mastar 460, yazım 2). Önceden de kabul: ~920 (çekim / mastar / umlaut).

### (a) Başka kelime 'yazım' / 'doğru' — KANITLI
- Sözlük içinden 7 çift (hepsi ayrılabilen fiilin yalın gövdesi: LEX'te yok, `formIdx` yalnız `abgelehnt`, `aufgewacht` gibi biçimleri tutuyor):
  Raum ← räumt, Rente ← regte, Rest ← regt, Geist ← weist, laut ← lädt, weit ← weist, wieso ← wies → fast/yazım.
- Asıl delik SÖZLÜK DIŞI gerçek kelimeler (`t6.js`, elle 54 çift): **50/54 fast/yazım**. Kirche ← Kirsche, Reise ← Riese, Kopf ← Zopf, Hund ← Bund,
  Haus ← Laus, Frau ← Grau, Geld ← Gelb, Mutter ← Futter, Zahn ← Hahn, Kuss ← Nuss, Leiter ← Reiter, anziehen ← abziehen, einladen ← entladen,
  kaufen ← raufen, sagen ← jagen. Çoğu ilk harf değişimi (klavyede komşu değil).
- Zincir: einschalten ← **ausschalten** (karşıtı!) → ausschalten sözlükte yok → anschalten'e "yazım" → anlamdaş "tekrar dene", iki denemeden sonra
  `auswerten` bunu fast 'eş anlamlı' yapar.
- Tutarsızlık: sözlük içindeki 4 harfli çift falsch (Wand ← Sand, Hand ← Sand, Mond ← Mund), 5+ harfli karışma fast (Stern ← Stirn, spielen ← spülen).

### (b) 'karisma' — 1 485 çift (kelimeSinifi), 1 466 fast (yenidenNot)
Kategoriler (`karisma_kat.txt`): farklı tür (isim ↔ fiil ↔ diğer) 695 · ham mesafe 2–3 (umlaut / ß katlanarak 1 sayılan) 138 · ilk harf farklı 205 ·
yalnız önek farkı 34 · aynı tür, iç harf 390. Hedef uzunluğu: 5 harf 568, 6 harf 551.
Savunulamayacak örnekler:
| hedef | cevap | neden |
|---|---|---|
| anmelden | abmelden | karşıt anlam (önek) |
| abnehmen | annehmen | iki ayrı fiil |
| anwesend | abwesend | karşıt |
| Vertrag | Vortrag | önek, başka isim |
| Aufnahme | Ausnahme | önek |
| bieten / mieten | bitten / bieten | ayrı fiiller |
| brauchen | rauchen | ilk harf silinmiş |
| Rente | Ente | ilk harf |
| Butter | Mütter / Bitter | ham 2 harf + Bitter sıfat |
| Honig | König | ham 2 harf (ö katlanıyor) |
| Größe | Rose | ham 3 harf |
| Drucker | drücken | isim ← fiil |
| Bogen | mögen | isim ← fiil, ham 2 |
| weder … noch | wieder noch | bağlaç ← zarf |
| Reise | Reis / Preise / Reihe | ayrı isimler |
Önerilen sınır (`karisma()`): (1) `harfUzak` yerine ham `dlev` (umlaut / ß katlanmadan) = 1; (2) iki kelime aynı türde (`sinifOf`);
(3) fark önekte değil (ON / ver/be/ent/er/ge… soyulunca kökler eşitse → falsch); (4) ilk harf aynı; (5) isteğe bağlı: yalnız tipik karışma
farkları (ie/ei, e/ä, çift ünsüz, ss/ß, d/t, b/p, g/k, h) ya da `karismaTablosu()`'nda geçmiş çift. Bu süzgeç 1 466'nın ~1 100'ünü falsch yapar;
Staat/Stadt, liegen/legen, Mitte/Miete, Schloss/Schluss, setzen/sitzen, fühlen/führen kalır.

### (c) 2–3 harf uzaktaki başka kelime küçük hata
- karışma'da ham mesafe 2: 295, 3: 9 (umlaut katlanması: Butter ← Mütter, Alter ← Ämter, Bauer ← Bäder, Fähre ← Jahre).
- YENİ çekim kabulü (460, `yeni_kabul.tsv`): `yakin()` → `lemHas && lemHas` dalında `!sinifOrtak && turetme(…,'lemma')`. Çoğu gerçek türetme
  (Empfehlung ← empfehlen) ama eşsesli tuzaklar da: **Reis ← reisen / Reise**, **Seite ↔ seit**, **Wetter ↔ wetten**, **Wolle ← wollen**,
  **Wunde ↔ wundern**, **Messer ← messen / Messe**, **Nähe ← nähen**, **Ei ↔ Eis**, **bitter ↔ bitten**, **leider ↔ leiden**, **heiß ↔ heißen**,
  **reich ↔ reichen**, **Weg ↔ wegen**, **Wein ← weinen**, **Reifen ↔ reif**, **einige ↔ einigen**, **Sucht ↔ suchen**, **gelingen ↔ gelangen**,
  wandern ← Wand, fühlen ← füllte, lachen / machen ← wachte, lernen / lohnen ← lehnt(e), träumen ← räumte, beraten ← bereitet.
- Önceden de olan (5.11 kuralları, `cekim_supheli.txt`): ek / gövde kuralları gerçek kelimeyi süzmüyor: warm ← war, Kanne ← kann, Tür ← Türme,
  Hand ← Handys, Markt ← Marken, Star ↔ Start, Bart ← Bars, Autor ← Autos, Zeug ← Zeugen, Not ← Noten, Finger ← fing, Magen ← mag,
  Dach ← dachte, Ware ← war, wann ← gewann, warnen ← Waren (`govde` 'nen' soyuyor), Wiese ← wies, Lied / Land / Lärm ← lädt.
Öneri: (i) `turetme('lemma')` yalnız build'de üretilen açık aile listesinden (öğe → türetmeler) ya da en az: kök ≥ 5 harf VEYA tür eki -ung/-er/-ung/-e
  ile fiil -en eşleşmesi + elle "sahte akraba" yasak listesi (yukarıdakiler). Türkçe anlam örtüşmesi denendi, ayırmıyor (185/431 türetmede ortak sözcük yok).
  (ii) `yakin()` ek / gövde / startsWith kurallarında yazılan sözlükte (lexHas) gerçek bir biçimse ve `aileAyni` değilse `cekim` verme.
  (iii) LEX'e ayrılabilen fiillerin yalın gövdeleri (wacht, lehnt, lädt, biegt, regt …) eklensin.

## 2. Haksız ret (yapay kaymalar) — 89 493 deneme
- 4+ harf, tek kayma (atla / çift / komşu tuş / yer değiştirme): 81 279 → falsch **100 (%0,1)**; 91'i gerçek kelime yapıyor (Bart ← Bar, Haus ← aus,
  Wort ← Wirt, kalt ← alt, warm ← arm), 9'u da sözlükte açık biçimle gerçek (Tier ← Tuer = Tür, aber ← baer = Bär, groß ← goß). Haksız değil.
- Umlaut düşmesi 378 / ß→s 45: hepsi fast. Hiç 'richtig' yok.
- 2–3 harfli hedef: tek kayma ~%95 falsch (tasarım gereği). Tutarsız: son harf çiftlenince fast/**çekim** (gut ← gutt, wie ← wiee, was ← wass, süß ← ssüß),
  diğer çiftlemeler falsch (Weg ← Weeg, ab ← aab). Etiket de yanlış ("çekim").
- **Uzun kelimede iki kayma (8–12 harf): 6 279 → falsch 891 (%14)**. Nedenler: yazılan < 8 harf 688 (Abteilung ← Abeilng, Alphabet ← Alphbt,
  Änderung ← Ändrug), fark son 3 harfte 100 (Erlaubnis ← Erlaubniiis, Dokument ← Dokumennnt, Ergebnis ← Ergebbns), ≥ 3 harf 95, başka kelimeye
  yakın 13 (schreiben ← schieben: haklı). Öneri: `yazimUzak`'ta yalnız harf çiftleme / harf sırası farkı (dedup ya da `harfSira` eşit) ise uzunluk ve
  son-3 koşulunu atla; "yazılan ≥ 8" yerine "yazılan ≥ 7 ve hedef ≥ 9".

## 3. Özel durumlar (`t3.txt`; 310 garip girdi × 9 işlev = 2 790 çağrı, **çökme 0**)
- **Yalnız çoğul isimde artikel hiç sınanmıyor**: "der Eltern", "das Eltern", "der Kosten", "der Ferien", "das Leute" → **richtig** (`pruefWort` plOnly → artikel null).
- Tire yerine boşluk: "die U Bahn", "die E Mail" → falsch (UBahn / Ubahn fast). "die Pommes" → falsch (çok yaygın kısa biçim). "die S-Bahn" ← U-Bahn fast/yazım.
- Eğik çizgili lemmalar (pasif öğeler, yenidenNot null): "der Bankomat", "das Portemonnaie", "die Nordsee", "die Fantasie" → falsch; yalnız "Portemonnaie/Port-" doğru. Öğe açılırsa cevaplanamaz.
- Anlamca eş cevaplar falsch: noch mal ← "noch einmal", als ob ← "als wenn". Kısa çoğul: "zu Verfügung stehen" falsch (kaynaştırma).
- das Ei ← "das Eis" fast/çekim (başka isim). die Größe ← "die Grosse" etiket karışma (aslında umlaut + ss). der Virus ← "das Virus" artikel hatası (Duden "auch das"; tartışmalı).
- ß / ss / ae: Fuss, Strasse, Maedchen, Baer, Oel, Tuer doğru; Fluß, Schloß, bißchen doğru (eski yazım). "Fuβ" (Yunan beta) falsch.
- Fiil kalıbı: "sich(D) ansehen" (panelde gösterilen biçim aynen) → fast/çekim; "sich (D) ansehen" → richtig.

## 4. Kök sorusu (`stammTekPruef`) — 248 düzensiz fiil, 4 211 deneme, beklenene uymayan 158 (`t4_bad.txt`)
Doğru çalışan: mastar (226/226 falsch), Prät ← Präs / mastar / Prät+n (wir: durften) 744/744 falsch, -en ↔ -t 444/446 falsch, +e/en/er 738/744 fast.
Sorunlar (KANITLI):
- **Umlaut farkı ünlü kuralını atlıyor** (`derece()` yalnız `r.tip === 'yazim'` için `unluYok` bakıyor; `umlaut` tipinde bakmıyor):
  - ünlüsüz er-Präsens a/au/o → ä/äu/ö: **33/33 fast** (fährt ← fahrt, läuft ← lauft, lässt ← lasst, trägt ← tragt, schläft ← schlaft, wäscht ← wascht,
    stößt ← stoßt, fällt ← fallt). e → i olanlar (gibt ← gebt, nimmt ← nehmt, liest ← lest) falsch: kural tutarsız.
  - umlaut EKLEMEK (klavye bahanesi olamaz): gedurft ← gedürft, gekonnt ← gekönnt, gemusst ← gemüsst, gehangen ← gehängen → fast;
    **möchte ← mochte** (gerçek Präteritum) → fast.
  Öneri: `stammTek1.derece` içinde `r.tip === 'umlaut'` iken: cevapta hedefte olmayan umlaut varsa 2; hedefin umlautu sınanan ünlü değişimiyse
  (tur 'fin' ve p3 ≠ mastar kökü; ya da cevap `lexSet()`/`aileBicimleri`'nde gerçek biçimse: fahrt, mochte) 2 + 'ünlü değişimi'.
- ge-siz Partizip: ayrılabilende fast (abbogen, anboten, annommen) ama ayrılmayanda 36 falsch, çünkü Prät çoğulu gerçek biçim (blieben, schrieben,
  flogen …): kurala uygun ama öğrenci için tutarsız (anboten de "dass sie anboten" biçimi). "bracht" falsch (LEX'te var).
- Çok kelimeli Partizip (+e): "bekannt gegebene", "spazieren gegangene" falsch (tek kelime koşulu `tekKelime`).
- gehangen ← gehängt **richtig** (veri: hängen öğesi p2Alt gehängt; geçişli / geçişsiz ayrımı sınanmıyor — veri kararı).

## 5. Boşluk + artikel (`t5.js`, 2 324 isim boşluğu cümlesi, 18 592 deneme)
- Sözlük artikeli + isim: 2 273/2 324 richtig (çoğul biçimde fast, doğru).
- **YANLIŞ cinsiyetli artikel richtig: 1 520 / 4 648** (`bosPruef` 5.12 dalı + `artUyar` + `ART_CINS`): dişi isimde "der" her zaman uyuyor
  (die Abbildung ← **der Abbildung**, die Adresse ← der Adresse: 896), çoğulu tekiliyle aynı isimde "der / die" (das Abenteuer ← **der Abenteuer** / die Abenteuer,
  der Absender ← **die Absender**). Yalnız das ↔ der/die bazı durumlarda yakalanıyor. Aynı soru "das Abbildung" → fast, "der Abbildung" → richtig.
- "den" + isim richtig 1 071 / 2 324, "dem" 1 166 / 2 324; belirsiz ein / eine / einen richtig 2 748 / 6 972.
- Kısmen yeni: HEAD'de `artUyar` yalnız boşluktan önce belirleyici YOKKEN richtig veriyordu (`!bosDetVar`); 5.12 bu koşulu kaldırdı ("Auf der _____" → "der Abbildung" artık richtig).
Öneri (`G.bosPruef`, 5.12 dalı): richtig yalnız `ut[0]` sözlük artikeline (opts.art'ın ilki; çoğul biçimde 'die') eşitse; çekimli artikel (der←dişi,
den, dem, des, ein…) → fast 'fazla artikel' (cinsiyet kanıtlanmadı). `artUyar`'ı yalnız `bosDetVar` yokken VE cümlenin asıl belirleyicisi
biliniyorsa (wortLuecke'nin gizlediği) kullan.

## Özet öncelik
1. bosPruef: yanlış cinsiyet richtig (1 520) · 2. plOnly isimde artikel sınanmıyor · 3. sözlük dışı gerçek kelime = yazım (50/54) ·
4. karışma çok geniş (1 466; önek / tür / ilk harf / ham mesafe süzgeci) · 5. turetme('lemma') eşsesli tuzaklar (~40) ve 5.11 ek kuralları ·
6. kök: umlaut farkı ünlü kuralını atlıyor (39) · 7. iki kaymada %14 ret (yazılan < 8 koşulu).
