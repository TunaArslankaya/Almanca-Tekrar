# d7 — gram:luecke / gram:text (53 satır)

## Sayılar
Hüküm: adil 49 · fast 2 (d7-010, d7-023) · falsch 1 (d7-011) · tekrar 1 (d7-045) · richtig 0.
Kural: gramer-kurali 40 · umlaut 2 · buyuk-harf 2 · edat 2 · bilmiyor 2 · cekim 1 · dizilis 1 · tek-harf 1 · gecerli-almanca 1 · soru-belirsiz 1.

Sonuç: gramer dilimi büyük ölçüde adil. "1 harf yüzünden yanlış" şikâyetinin bu dilimdeki karşılığı çoğunlukla Konjunktiv II'de hatte / hätte (d7-007, 014, 048, 050, 051): orada umlaut sınanan kuralın kendisi, falsch doğru (4.12'den beri ä düğmesi / "a:" kısayolu var).

## Kural önerileri (js/gramer.js `pruef0`)
1. **Umlaut / gövde ünlüsü teil'e bağlı olsun.** "umlaut (başka biçim)" şu an her yerde falsch. Sınanan teil fiil biçiminin kendisiyse (konjunktiv2*, imperativ, fiil çekimi) falsch kalsın; başka teil'de (verbstellung, tekamolo, temporal, je-desto) fast + umlaut olsun.
   - fast olmalı: d7-023 (fahrt; verbstellung/v2). Zaten fast olan benzerleri: d7-030 (nachste), d7-018 (gefalt).
   - falsch kalmalı: d7-007, d7-014, d7-048, d7-050, d7-051 (konjunktiv2 hatte/hätte).
2. **Tersi: kuralın ta kendisi olan ünlü değişimi yazım sayılmasın.** imperativ/du'da Sprech → Sprich (e → i) şu an "yazım" fast. Beklenen ile cevap arasındaki fark yalnız gövde ünlüsündeyse (e/i, a/ä, o/ö, u/ü) ve teil imperativ / konjunktiv / güçlü fiil Präsens ise G.yakin toleransı uygulanmasın → falsch (d7-011). Tek örnek; aynı teil'in başka satırları da taranmalı.
3. **İyelik kontrastında kök doğru, ek yanlış → fast.** artikelwoerter/kontrast sein / ihr seçimini sınıyor: "seiner" (beklenen seine) seçimi doğru, yalnız ek yanlış → fast + "ek" (d7-010). Tek örnek; sıfat eki teil'lerinde (adjektiv/*) ek sınanan kural olduğu için orada uygulanMAmalı (d7-005, 012, 038, 044 falsch kalsın).
4. **zweiteilig'de başka geçerli çift bağlaç → tekrar.** "nicht nur ; sondern auch" sowohl … als auch yerine cümleye uyuyor (d7-045): not vermeden "bu da olur, aranan başka: tekrar dene". entweder / weder gibi cümle yapısını değiştirenler için değil (d7-002'de Wenn … dann dizilişe uymuyor, falsch adil).

Not: metin (text) kuralı "boşlukların ≥ 2/3'ü doğru → fast" d7-026'yı (bewerben an, edat yanlış) fast yapıyor; politika tutarlı, değiştirmeyi önermiyorum.

## İçerik düzeltmeleri
- `quellen/grammatik/zweiteilig.txt` satır 79 "Das Restaurant ist immer voll. Es ist ___ bei Studenten ___ bei Familien beliebt." → soruya "(hem … hem de)" ipucu ekle (ya da kural 4'teki tekrar). Alternatif olarak kabul etmek önerilmez: teil sowohl'ü öğretiyor.
- Başka eksik alternatif bulunmadı: d7-029 (erwartet habe / hatte / erwartete) ve d7-032 (gesagt haben / hatten / sagten) zaten alternatifli; d7-026 um / auf, auf / über kabul ediyor.

## Riskler
- Kural 1 (umlaut → fast) teil listesine bağlı değilse Konjunktiv II'de hatte'yi yeniden fast yapar (d7-007, 014, 048, 050, 051): yalnız açık liste dışındaki teil'lerde uygula.
- Kural 3 sıfat eki teil'lerine sızarsa d7-005, 012, 038, 041, 044 gibi gerçek hatalar fast olur.
- Kural 2 genişletilirse "fahrt" gibi umlaut düşmesini verbstellung'da da falsch yapabilir; teil listesiyle sınırla.
