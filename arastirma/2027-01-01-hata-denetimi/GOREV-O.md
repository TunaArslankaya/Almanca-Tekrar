# Görev O — öğe denetimi: Türkçe anlam + eş anlamlılar

Girdin: `girdi/oN.tsv` (sütunlar: id, tür, kelime, TR = Tuna'ya gösterilen Türkçe anlam, seviye 1 = A1 … 3 = B1, hafızada 1 = Tuna şu an çalışıyor, örnek cümle).
Yardımcı: `girdi/ogeler.tsv` (bütün 2921 öğe) ve `girdi/cakisan.tsv` (aynı Türkçe karşılığı paylaşan öğeler: "almak" → nehmen, bekommen, kriegen …).
Bir öğenin cümlelerini görmek için: `grep -n "^<id> " quellen/{saetze,wort_saetze,saetze_refl,kaliplar}.txt`.

Her öğe için İKİ iş:

## 1) Türkçe anlam denetimi
Tuna bu Türkçeyi görüp BU Almanca kelimeyi yazmak zorunda. Anlam:
- doğru ve kelimenin asıl (B1'de en sık) anlamı mı;
- kelime türüne uyuyor mu (zarfa isim gibi anlam verilmemiş mi: `zusätzlich` = "ek, ilave" ✗ → "ek olarak, ayrıca");
- doğal Türkçe mi;
- listede AYNI Türkçeyle verilmiş başka öğeden ayırt ediliyor mu (`cakisan.tsv`)? Ayırt edilmiyorsa kısa bir ayırıcı ipucu ekle: "(günlük dil)", "(resmî)", "(bir şeyi)", "(kişi)", "(zaman)" gibi. İpucu Almanca kelimeyi ele vermesin (baş harf, Almanca kök yok).
Değişiklik gerekiyorsa `tr_yeni` yaz: kısa (en çok ~45 karakter), aynı üslup (virgülle 1–3 karşılık; parantez içi not). Mevcut parantez içi dilbilgisi notlarını (`(+ D)`, `(von + D: -e)`, `(schuld sein)`) KORU. Yalnız üslup için değiştirme; gerçekten yanlış / yanıltıcı / ayırt edilemeyen anlamı değiştir (Tuna eski anlamla ezberledi: gereksiz değişiklik zarar).

## 2) Eş anlamlılar (en önemli iş)
Tuna aranan kelime yerine aşağıdakilerden birini yazarsa sistem "yanlış" demek yerine "tekrar dene" diyecek. Her öğe için:
- `guclu`: Türkçe anlam verildiğinde ya da tipik bir cümledeki boşlukta aranan kelimenin YERİNE yazılabilecek, çoğu bağlamda aynı anlama gelen Almanca kelimeler (starten → beginnen, anfangen · bereits → schon · häufig → oft · falls → wenn · ständig → immer, dauernd · absolut → völlig, total, komplett · kriegen → bekommen · Ehe → Heirat? HAYIR (aynı değil → zayif)).
- `zayif`: yakın ama aynı olmayan, yalnız bazı bağlamlarda yer değiştiren ya da Türkçesi aynı olduğu için Tuna'nın makul olarak yazabileceği kelimeler (Welt ↔ Erde · Recht ↔ Gesetz · Ehe ↔ Hochzeit · besitzen ↔ haben).
- YAZMA: zıt anlamlılar; yalnız aynı konudan kelimeler (Recht ≠ Gericht); çok daha genel / özel kavramlar; B1 öğrencisinin yazmayacağı nadir kelimeler; emin olmadıkların.
Biçim: sözlük biçimi — isim artikelsiz ve büyük harfle (`Heirat`), fiil mastar, `sich` ve edat yazılmaz (`beschäftigen`), sıfat / zarf yalın. Çok kelimeli ifade ancak gerçekten gerekiyorsa (`vor allem` ↔ `besonders`).
A1 (seviye 1) çok temel kelimelerde de eş anlamlı varsa yaz (schnell → rasch zayif değil: nadir, yazma; beginnen ↔ anfangen yaz).

Çıktı: `cikti/oN.jsonl` — yalnız önerisi olan öğeler için birer satır:
{"id": "v123", "kelime": "starten", "tr_eski": "<TR sütunu aynen>", "tr_yeni": "<yalnız değişiyorsa>", "guclu": ["beginnen", "anfangen"], "zayif": ["losgehen"], "not": "kısa gerekçe (özellikle tr_yeni için)", "emin": 1}
Ayrıca `cikti/oN.md`: 10–20 satır özet (kaç öğe, kaç anlam değişikliği, kaç öğeye eş anlamlı; en önemli anlam düzeltmeleri).
