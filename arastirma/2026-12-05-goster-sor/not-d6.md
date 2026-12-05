# d6 — bos / bos0 / metin (120 satır)

## Hüküm dağılımı
- adil 99 · fast 9 · tekrar 7 · falsch 3 · richtig 2
- adil: cekim 36, baska-kelime 22, bilmiyor 15, cogul 8, tek-harf 6, fazla-artikel 5, es-anlamli 3, icerik-hatasi 2, umlaut 1, buyuk-harf 1
- fast (bugün falsch, olması gereken fast): es-anlamli 3 (012, 025, 039), tek-harf 2 (032, 036), iki-harf 2 (049, 072), cekim 1 (014), fazla-edat 1 (016)
- tekrar: es-anlamli 5 (019, 048, 071, 087, 115), soru-belirsiz 2 (030, 088)
- richtig: gecerli-almanca 1 (081), buyuk-harf 1 (097)
- falsch (bugün fazla cömert fast): icerik-hatasi 2 (031, 089), baska-kelime 1 (117)

Genel: bu dilimde boşluk kontrolü büyük ölçüde adil (çekim / çoğul / fazla artikel fast'ları yerinde). Haksızlıkların çoğu eş anlamlı listesinin eksik / tutarsız olması ve yazım+çekimin birlikte olduğu durumlar.

## Kural önerileri
1. **Eş anlamlı listesi tutarlı olsun** (`js/app.js` `bosSon` / `esAnlamli`): daher ↔ deshalb ↔ deswegen ↔ darum (015 fast, 025 falsch: aynı cümle!), eben ↔ gerade (012), anwesend ↔ dabei (039). Örnekler: 012, 025, 039 (+015 tutarlılık).
2. **Uymayan / yakın anlamlı başka kelime → "tekrar dene", not yok** (`bosSon`, `uPruef`): eş anlamlı ama biçimi cümleye uymuyorsa ya da yalnız yakın anlamlıysa fast vermek de falsch vermek de yanlış ölçer. Örnekler: 019 unterschreibt/unterzeichnet, 048 Referat/Präsentationen, 071 Gesparach/Diskussion, 087 schaffen/bewältigt, 115 Zustand/Situationen, 088 Hilfsbereitschaft/Solidarität.
3. **Yazım + çekim birlikte → fast** (`G.yakin` / `G.kelimeSinifi`, `G.bosPruef`): önce tek harflik yazım düzeltmesi dene, sonra çekim karşılaştırması. Örnekler: 036 etwickeln→entwickelten (bugün falsch), ayrıca bugün fast olan 009 Sosial→sozialen, 098 Aptheke→Apotheken (aynı mantık zaten bazı yollarda çalışıyor, bos0'da çalışmıyor).
4. **Kısa / türetme yazım kaymaları** (`G.yakin`): 4 harfli lemmada tek harf silinmesi sözlükte kelime değilse yazım (032 Wet→Wert, Tuna itiraz etti); uzun lemmada (≥ 8) iki harf ekleme sözlükte yoksa yazım (072 Kinderheit→Kindheit); bileşikte ilk parça aynı kökün başka eki (049 Versicherungkarte→Versichertenkarte); aynı kökte uydurma isim eki (014 Verhaltung→Verhalten). Risk aşağıda.
5. **Boşlukta geçerli fazlalık** (`bosSon`): (a) cevap = beklenen + cümleye uyan çekimli artikel (081 "Wegen des" → richtig); (b) cevap = beklenen + lemmanın edatı ve edat cümlede zaten var → fast "fazla edat" (016 "abhängig von"); (c) boşluk cümle başındaysa büyük/küçük harf farkı yok sayılsın (097 manche/Manche → richtig).
6. **uKand bağlama hataları** (`js/app.js` `uKand`, `G.yakin` cekim kolu): ie/ei değişimiyle ya da başka sözcük türüyle eşleşme yapılmasın: Schienen→scheinen (089), reiche (sıfat)→reichen (031), einigen (zamir)→sich einigen (028), Politiker→Politik (050). Bunlar yanlış öğeye hafıza yazıyor.
7. Eş anlamlı eşleme bağlamsız olmasın: Erde ↔ Welt "unter der Erde"de geçersiz (117 fast → falsch).

## İçerik düzeltmeleri
- `quellen/wort_saetze.txt` drinnen: "Ist jemand _____?" → bağlamlı cümle (ör. "Es regnet, wir bleiben heute _____.") ya da alts `da` (030).
- reichen cümlesi "Im Mittelalter konnten sich nur reiche Leute …" reichen öğesinden çıkarılsın / reich öğesine (031; bos0, kaynak cümle dosyası).
- sich einigen auf: "an einigen Orten bilden sich Quellen" cümlesi bu öğeye bağlanmasın (028).
- Metin boşluğu: "Der Name Eisenbahn kommt von den Schienen" boşluğu scheinen'e bağlanmasın (089); "die Politiker und Mitarbeiter" die Politik'e bağlanmasın (050).
- unterzeichnen cümlesi "Das Formular ist erst gültig, wenn es _____ ist." → alts `unterschrieben` (019).

## Riskli örnekler (önerilerin yanlış kabul edebileceği)
- Öneri 4 (4 harfte tek harf silinmesi): Wet→Wert iyi, ama "Rat"/"Rad", "Bad"/"Band" gibi sözlükte olan kısa kelimeler zaten başka-kelime kontrolüyle ayrılmalı; sözlük kapsamı eksikse karışmalar fast olur.
- Öneri 4 (uydurma ek): Verhaltung→Verhalten kabul edilirse, Verhältnis/Verhalten gibi gerçek karışmalar (sözlükte olduğu için) etkilenmemeli; yalnız sözlükte olmayan biçimlere uygula.
- Öneri 3 (yazım+çekim): 089 scheint/Schienen gibi yanlış bağlamalar daha da cömert olabilir; önce öneri 6 uygulanmalı.
- Öneri 1: gerade ↔ eben yalnız zaman anlamında ("eben" kiplik edatı olarak "Das ist eben so" gerade ile değiştirilemez).
