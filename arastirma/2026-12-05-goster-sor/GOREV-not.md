# Görev (5.12): not denetimi — "cevabım + doğru yanıt + soru" karşılaştırması

## Öğrenci ve şikâyeti
Tuna: Türk, Bremen'de Almanca B1.2 kursunda, bilgisayarda Türkçe klavyeyle çalışıyor. Kendi Almanca tekrar uygulamasında (PWA) kelime / cümle / gramer
sorularına yazarak cevap veriyor; notu sistem veriyor: `richtig` (doğru) / `fast` (küçük hata: seviye atlatmaz, hafıza az büyür) / `falsch` (yanlış: hafıza çöker,
kelime yeniden sorulur). 5.12'de dediği (aynen): "bazı kelimelerde 1 harf yanlış diye sik sik hatalar veriyor. Benim cevaplarım + doğru yanıtlar + soruları
karşılaştır, onlara göre düzeltmeni yap."

Sana bir dilim veriliyor: Tuna'nın 25.10'dan beri verdiği ve BUGÜNKÜ kontrol kodunun `richtig` saymadığı cevaplar (her biri kodla yeniden notlandı).
Görevin: her satırı tek tek oku (soru + onun cevabı + beklenen cevap + bugünkü karar) ve kararın adil olup olmadığını, ne olması gerektiğini yaz.
Bu etiketler düzeltmelerin ölçüsü olacak (kural değişince aynı cevaplar yeniden notlanıp senin etiketinle karşılaştırılacak): özenli ve tutarlı ol.

## Dilim dosyası (TSV, başlıklı)
`<çalışma klasörü>/not/dilim/<adın>.tsv`
Sütunlar: `no` (satır kimliği) · `zeit` · `id` (öğe:tür) · `item` (hedef öğe) · `bicim` · `frage` (ekranda gösterilen: Türkçe anlam, ya da boşluklu cümle `_____`,
ya da "Türkçe | boşluklu Almanca cümle") · `antwort` (Tuna'nın yazdığı) · `loesung` (beklenen) · `yeni` (bugünkü karar) · `yeniEt` (bugünkü etiketler) ·
`oneri` (Tuna o gün itiraz ettiyse sistemin ilk kararı) · `lev` (harf farkı) · `tekrar` (aynı cevap kaç kez verildi).

Biçimler:
- `yaz` / `yaz0` / `yoklama`: Türkçe anlam (bazen cümle bağlamıyla) → kelimenin SÖZLÜK biçimi. İsim: artikel + tekil isim (der Hafen). Fiil: mastar + varsa edat (+ hâl harfi
  isteğe bağlı: "warten auf A"), dönüşlüyse sich. Diğer: yalın kelime. `yoklama` = ön test (kelime hiç öğretilmeden soruluyor: bilirse "zaten biliyorsun" sayılıyor).
- `kalip`: Türkçe kalıp cümlesi → fiil + edat (+ sich).
- `bos` / `bos0`: Almanca cümlede boşluk → cümleye uyan ÇEKİMLİ biçim. `metin`: paragrafta boşluk (aynı).
- `cumle`: Türkçe cümle → tam Almanca cümle.
- `gram:luecke|text` (gramer boşluğu; çok boşlukta cevaplar " ; " ile ayrık) · `gram:ceviri` (Türkçe → Almanca cümle) · `gram:umform` (cümleyi dönüştür) ·
  `gram:ordnen` (parçaları diz) · `gram:fehler` (hatalı cümlenin doğrusu; antwort "seçtiği kelime → yazdığı cümle").
- `artOb` (isim öbeğinde artikel: "mit ___ Rezept [Dat]" → dem) · `kok` / `kokSatz` (düzensiz fiilin biçimi: Partizip / Präteritum / er-Präsens). Bu ikisinde `yeni` log'daki karardır.

## İlkeler (hepiniz aynı ölçüyü kullanın)
Sistemin amacı kelime / yapı öğretmek: not, Tuna'nın HEDEF kelimeyi / yapıyı hatırlayıp hatırlamadığını söylemeli.
1. **Yazım kayması** (doğru kelime belli, 1 harf eksik / fazla / yanlış / yer değiştirmiş; uzun kelimede 2 harf; çift harf; umlaut ya da ß düşmesi; ie / ei karışması;
   baş harf büyük / küçük) → olması gereken `fast`. Kelime 4 harften kısaysa ve hata kelimeyi tanınmaz yapıyorsa `falsch` adil olabilir.
2. **Başka gerçek kelime** (yazılan şey var olan başka bir Almanca kelime VE anlamı farklı: außer ↔ außen, legen ↔ liegen, Verhältnis ↔ Verhalten, mitte ↔ mitten):
   bu genelde karıştırmadır → `falsch` adil (kural `baska-kelime`). Ama fark tek harfse ve bağlamdan yazım kayması olduğu açıksa (ör. hedef "mitten", yazılan "mitte";
   hedef "Zeichen", yazılan "Zeichnen") kendi yargını yaz ve `neden`de gerekçeni söyle.
3. **Eş anlamlı / soru belirsiz** (Türkçe ipucu yazdığı kelimeyi de karşılıyor: "kullanmak" → benutzen / gebrauchen / verwenden): hedef kelimeyi bilmediği kanıtlanmadı,
   bildiği de kanıtlanmadı → olması gereken `tekrar` ("bu da olur ama aranan başka kelime: tekrar dene", not verilmez). Cümlede boşlukta eş anlamlı cümleye de uyuyorsa `fast`
   (kural `es-anlamli`).
4. **Geçerli Almanca** (cevabı cümleyle birlikte doğru ve aynı anlamda: fazladan ama dilbilgisel artikel "Wegen des Nebels", geçerli başka diziliş, eş değer yazım
   "zwar, aber" / "zwar … aber", noktalama ya da virgül farkı, cümle başı büyük harfi) → `richtig`.
5. **Çekim / biçim**: sözlük biçimi istenirken çekimli biçim (Schmerzen → Schmerz) ya da boşlukta doğru kelimenin yanlış eki → `fast` (kural gereği). Gramer sorusunda sınanan
   kuralın kendisi yanlışsa (ör. Konjunktiv II sorusunda "hatte") `falsch` adil; sınanan kuralla ilgisiz yazım kayması `fast`.
6. **Artikel**: doğru isim + yanlış / eksik artikel `fast` (kural gereği, adil). Çekimli artikel (den Hafen) doğru sayılır.
7. **Edat / sich**: edatlı fiilde edat yanlış ya da eksikse `falsch` (kural gereği: edat öğrenme hedefi) — ama fiil doğru, edat doğru, yalnız yazım kayması varsa `fast`.
   İpucu edatı zaten söylüyorsa ve yalnız fiili yazdıysa bunu belirt.
8. Gerçekten bilmediği / alakasız cevap (`Record`, `sa`, rastgele) → `adil`.
9. Almancadan emin değilsen uydurma: `adil` yaz ve `neden`e "emin değilim: …" ekle.

## Çıktı (iki dosya, klasör: `<çalışma klasörü>/not/etiket/`)
1. `<adın>.tsv` — dilimdeki HER satır için bir satır (atlama), SEKME ile ayrılmış 5 alan, başlıksız:
   `no<TAB>hukum<TAB>kural<TAB>neden<TAB>oneri`
   - `hukum`: `adil` (bugünkü karar doğru) | `fast` (küçük hata olmalı) | `richtig` (tam doğru olmalı) | `tekrar` (not verilmemeli, "tekrar dene" denmeli) | `falsch` (bugünkü karar fazla cömert, yanlış olmalı: yalnız açık durumda).
   - `kural`: kısa anahtar; şunlardan biri ya da yenisi: `tek-harf`, `iki-harf`, `harf-yer`, `umlaut`, `buyuk-harf`, `baska-kelime`, `es-anlamli`, `soru-belirsiz`, `gecerli-almanca`,
     `fazla-artikel`, `noktalama`, `cekim`, `cogul`, `artikel`, `edat`, `sich`, `bilmiyor`, `gramer-kurali`, `dizilis`, `icerik-hatasi` (beklenen cevabın / sorunun kendisi yanlış ya da kötü).
   - `neden`: bir cümle Türkçe. `oneri`: somut düzeltme (kod kuralı ya da "içerik: <dosya> <satırdaki cümle> → alternatif ekle: …"); yoksa boş.
2. `<adın>.md` — özet: hüküm ve kural başına sayılar; genellenebilir en önemli kural önerileri (her biri ≥ 3 satır `no` örneğiyle, hangi fonksiyonda uygulanacağı:
   `js/grammatik.js` `G.pruefen` / `G.kelimeSinifi` / `G.yakin` / `G.bosPruef` / `G.cumleKontrol`, `js/app.js` `pruefWort` / `pruefAbr` / `bosSon` / `uPruef` / `synTreffer`,
   `js/gramer.js` `pruef0` / `cumlePruef0`); içerik düzeltmeleri listesi (dosya + cümle + eklenecek alternatif); önerdiğin kuralın YANLIŞ kabul edeceği riskli örnekler (varsa).

## Kaynaklar (salt okunur; asıl repoya `/home/user/Almanca-Tekrar` DOKUNMA, git çalıştırma)
- Kod kopyası: `<çalışma klasörü>/inceleme5` (CLAUDE.md'de log biçimi ve not kuralları; içerik `quellen/*.txt`, `quellen/grammatik/*.txt`).
- Bir cevabın bugünkü kodla nasıl notlandığını kendin denemek istersen: kopyayı kendi klasörüne al (`cp -r … <çalışma klasörü>/not/etiket/<adın>_calisma/`), orada
  `tools/yeniden_not.js` (Playwright + Chromium kurulu; `playwright install` ÇALIŞTIRMA) ya da sayfada `window.__tekrar._not.yenidenNot({ modus, id, bicim, frage, antwort, loesung })`.
  Kural önerini kendi kopyanda deneyip dilimine etkisini ölçebilirsin (isteğe bağlı; asıl iş etiketler).
- Son mesajında yalnız: satır sayısı, hüküm dağılımı, en önemli 5 kural önerisi (tek satır), en çarpıcı 5 haksız örnek (`no`: cevap → beklenen).
