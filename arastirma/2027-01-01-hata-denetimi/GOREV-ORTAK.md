# Ortak bilgi — bütün denetçi ajanlar ÖNCE bunu okur

**Proje:** depo kökü — Tuna'nın Almanca kelime / cümle tekrar uygulaması (arayüz Türkçe). Tuna: anadili Türkçe, Almancası B1 sonu (B1.2), Türkçe klavye kullanıyor. Uygulama Türkçe anlam ya da Türkçe cümle gösterir, Almancasını YAZDIRIR ve cevabı kendisi notlar: `richtig` (doğru) / `fast` (küçük hata) / `falsch` (yanlış) / `anlamdaş` ("yakın anlamlı yazdın, tekrar dene").
Gerekirse ayrıntı: `CLAUDE.md` (çok uzun; tamamını okuma, ihtiyacın olan şeyi grep'le).

## Tuna'nın şikâyeti (1.1.2027): "çok hata var, düzelt"
Log'undan çıkan hata sınıfları (gerçek örnekler):
1. **Geçerli eş anlamlı yanlış sayılıyor.** "Der Kurs _____ nächste Woche." → `beginnt` yazdı (aranan `startet`): yanlış. "Heben Sie die Quittung auf, _____ Sie das Gerät später umtauschen möchten." → `wenn` (aranan `falls`): yanlış. "Was Sie da sagen, ist _____ falsch." → `komplett` (aranan `absolut`). `ständig` yerine `immer`. "Das Formular ist erst gültig, wenn es _____ ist." → `ausgefüllt` (aranan `unterzeichnet`).
2. **Türkçe cümle aranan kelimeye götürmüyor.** "Lütfen daha yavaş sür!" → beklenen "Fahr bitte mit weniger Tempo!" (hedef kelime: das Tempo). Tuna doğal olarak "Bitte fahr langsamer." yazdı, yanlış sayıldı.
3. **Bozuk / çeviri kokan Türkçe.** "Bu fikre hiç gelmemiştim." (auf die Idee kommen; doğal Türkçesi "Bu hiç aklıma gelmemişti."). `zusätzlich` (zarf) için anlam "ek, ilave" (isim gibi; doğrusu "ek olarak, ayrıca").
4. **Türkçede kişi / cinsiyet belirsiz.** "Sivil cesaretle mağdura yardım etti." → beklenen "… hat sie …", Tuna "… hat er …" yazdı. (er ↔ sie, sein ↔ ihr, ihm ↔ ihr, ihn ↔ sie belirsizliğini KOD çözüyor / çözecek: bunlar için öneri yazma.)
5. **Tam cümlede gereksiz katılık.** häufig ↔ oft, 2 ↔ zwei, "Danke für …" ↔ "Vielen Dank für …".

## Uygulamanın soru biçimleri
- **yaz:** Türkçe anlam (bazen yanında Türkçe cümle ve boşluklu Almanca cümle) → kelime sözlük biçiminde yazılır (isim artikelli: `der Hafen`; fiil mastar + varsa edat: `warten auf`).
- **bos (cümlede boşluk):** Türkçe cümle + Almanca cümle, hedef kelimenin yeri `_____`. Türkçesi olmayan (Goethe örnek) cümlede yalnız "aranan: <Türkçe anlam>" gösterilir.
- **cumle (tam cümle):** yalnız Türkçe cümle → bütün Almanca cümle yazılır. Kaynak satırındaki asıl cümle ve ` || ` ile ayrılmış alternatifler doğru sayılır. Geçerli kelime sırası değişiklikleri (Vorfeld değişimi, yan cümlenin öne alınması) kod tarafından zaten kabul edilir.
- **kalip:** Türkçe kalıp / kısa cümle → fiil + edat (+ hâl).
- **Eş anlamlı listesi** (`daten/anlamdas.js`): aranan kelime yerine listedeki yakın anlamlı kelime yazılırsa "yanlış" denmez, "tekrar dene" denir (güçlü çift: bulamazsa küçük hata; zayıf çift: bulamazsa yanlış).

## Kurallar (hepsi için)
- Depodaki hiçbir dosyayı DEĞİŞTİRME; git komutu çalıştırma. Okumak / grep serbest. Yalnız sana söylenen çıktı dosyalarına yaz.
- **Emin olmadığın Almancayı önerme.** Önerdiğin her Almanca kelime / cümle kesin doğru, doğal ve B1 düzeyinde olmalı. Kararsızsan ya yazma ya da `"emin": 0` koy.
- Türkçe önerilerin doğal, günlük Türkçe olsun (çeviri kokmasın), kısa olsun.
- Çıktı biçimine harfiyen uy: betikle işlenecek. JSONL = her satır tek başına geçerli bir JSON nesnesi (satır içinde satır sonu yok, çift tırnaklar kaçışlı). Yazdıktan sonra dosyanı `python3 -c "import json,sys; [json.loads(l) for l in open(sys.argv[1], encoding='utf-8') if l.strip()]; print('ok')" <dosya>` ile doğrula.
- Sana verilen bütün satırları / öğeleri gerçekten incele (örnekleme yapma). Büyük dosyayı parça parça oku.
- Son mesajın kısa olsun: kaç satır / öğe inceledin, kaç öneri yazdın, en önemli 5 bulgu (birer satır). Ayrıntı çıktı dosyasında kalsın.
