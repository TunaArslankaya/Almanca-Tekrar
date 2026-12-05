# d4 — yoklama / kalip / cumle denetimi (103 satır)

## Sayılar
Hüküm: adil 84 · fast 9 · tekrar 6 · richtig 4 · falsch 0.
Kural: bilmiyor 36 · baska-kelime 36 · iki-harf 4 (1'i adil: d4-009) · es-anlamli 4 · artikel 4 (adil) · soru-belirsiz 3 · gecerli-almanca 3 · edat 3 · cekim 3 · sich 2 · harf-yer 1 · yan-kelime 1 · cogul 1 · gramer-kurali 1 · dizilis 1.

Genel tablo: yoklama yanlışlarının çoğu (≈ 60/75) gerçekten bilmediği ya da başka kelime: adil. Haksızlık üç yerde toplanıyor:
yoklamanın yazım toleransı (lev ≤ 1, Damerau yok), yoklamada anlamdaş denetiminin kapalı olması, ve tam cümlede geçerli başka okuma / hedef dışı tek hata.

## Kural önerileri
1. **Yoklamada yazım toleransı ana kontrolle aynı olsun** — `js/app.js` yoklama kararı (~satır 4070: `tip === 'yazim' && Kern.lev(...) <= 1`). Kern.lev yerine Damerau (`G.yakin` / `dlev`) ve ≥ 10 harfte lev ≤ 2 (G.pruefen lemma kuralı).
   Örnekler: d4-019 Geselchaft → Gesellschaft, d4-085 Unifrom → Uniform (yer değiştirme), d4-078 folgreich → erfolgreich, d4-099 Teknologie → Technologie.
2. **Yoklamada anlamdaş → "tekrar dene"** — `js/app.js` ~4082 `b !== 'yoklama'` şartı synTreffer'ı yoklamada kapatıyor; aç (yoklamada tekrar sayılmasın, kotaya dokunmasın).
   Örnekler: d4-059 Medikament (ilaç) → Medizin, d4-092 Technologie → Technik, d4-048 total → komplett, d4-011 (kalip) sich Mühe geben → sich bemühen um (`pruefAbr` + synTreffer).
3. **Dişil isimde "der" cümledeki hâl olabilir** — `pruefWort` (4.12'de den/dem/des ayrıldı, dişil Dat/Gen "der" yok): boşluk öncesi edat/Dat bağlamı varsa ya da genel olarak dişil isimde "der" → artikel doğru (en az "cümledeki hâli" notuyla). Örnek: d4-099 "in … der Technologie". Bağlı: d4-076 cümlede artikel yeri yokken ("Viele _____") çoğul yalın cevap tam doğru.
4. **Tam cümlede hedef doğru + tek küçük hata → fast** — `G.cumleKontrol`: hedef kelime/yapı doğru, tek artikel/çekim hatası, tek hedef dışı yanlış kelime ya da yalnız büyük/küçük harf → fast (bugün `yanlış kelime` / `fazla kelime` hepsini falsch yapıyor).
   Örnekler: d4-001 (die Pizza Service → den Pizza-Service; bileşikte boşluk ~ tire fazla kelime sayılmamalı), d4-068 (unserem → unseren), d4-077 (sehr → gründlich), d4-051 (sport küçük), d4-095 (eingt → geeinigt).
5. **Sie / du / ihr ve "onun / senin" belirsizliği** — Türkçe "siz" kibar Sie'yi, "-diğini" 2. ve 3. kişiyi karşılar. Kodda genel kural zor; içerikte alternatif ekle (aşağıda). Örnekler: d4-068, d4-095, d4-069.
6. (küçük) Bitişik/ayrı yazım: boşluk silinince hedefle aynıysa doğru — `G.kelimeSinifi`. Örnek: d4-010 genau so → genauso.

## İçerik düzeltmeleri
- `quellen/wort_saetze.txt` n0432 "Kannst du das Gedicht auswendig?" → `|| Weißt du das Gedicht auswendig?` (d4-045)
- `quellen/saetze.txt` v142 "Kannst du beweisen, dass du das Geld bezahlt hast?" → `|| Kannst du beweisen, dass er das Geld bezahlt hat?` ya da Türkçe "Parayı senin ödediğini …" (d4-069)
- `quellen/saetze_refl.txt` v589 "Ihr könnt euch auf unseren Hausmeister verlassen." → `|| Sie können sich auf unseren Hausmeister verlassen.` (d4-068)
- `quellen/saetze.txt` v184 "Habt ihr euch auf einen Preis geeinigt?" → `|| Haben Sie sich auf einen Preis geeinigt?` (d4-095)
- `quellen/saetze_refl.txt` v592 "Ich habe mich beim Sport verletzt." → `|| Während ich Sport gemacht habe, habe ich mich verletzt. || Ich habe mich verletzt, als ich Sport gemacht habe.` (d4-051)
- `quellen/wort_saetze.txt` n0691 "Gut zu kochen ist eine Kunst." → `|| Gutes Essen zu kochen ist eine Kunst.` (Türkçe "iyi yemek yapmak" iki okunuşlu; d4-035 yine de bozuk)
- n1442 der Zustand Türkçesi "durum" → "durum, hâl (bir şeyin)" (d4-037); v096 sich befinden yoklamasına cümle (d4-063); n1369 das Werk cümlesi Firma'yı dışlasın (d4-079).
- Anlamdaş listeleri: n0772 ↔ das Medikament, n1197 ↔ n1198, w0281 ↔ total / vollständig, v111 ↔ sich Mühe geben.

## Riskler
- Öneri 1, ≥ 10 harf lev 2: önek düşmesi bazen gerçek başka kelime üretir (erfolgreich → "folgreich" yok, ama verändern → "ändern", herausfinden → "finden"); yalnız sözlükte olmayan biçimde uygula (G.kelimeSinifi zaten başka kelimeyi null yapıyor).
- Öneri 2: yoklamada anlamdaş "tekrar" sonsuz döngü olmasın; ikinci denemede bilemezse tanıtım.
- Öneri 3: dişil "der" her yerde kabul edilirse der/die karışması (d4-099 gibi olmayan, gerçek artikel hatası) gizlenir; yalnız boşluktan önce Dat/Gen edatı (in, mit, von, wegen …) varsa kabul et.
- Öneri 4: "tek hedef dışı yanlış kelime → fast" anlamı bozan kelimede (nicht eksik, yanlış özne) fazla cömert olabilir; özne/olumsuzluk farkını hariç tut.
- Sınırda bıraktıklarım: d4-043 (sich fazla, fiil + edat doğru: adil dedim), d4-054 (eignen/einigen: başka kelime), d4-093 (Stoff/Material: emin değilim).
