# Görev V — doğrulama (ikinci göz, şüpheci)

Başka bir ajan, ORTAK.md'de anlatılan şikâyet için öneriler yazdı. Sen bağımsız ve ŞÜPHECİ bir ikinci gözsün. Asıl amacın **yanlış kabulü engellemek**: uygulamaya yanlış / doğal olmayan bir Almanca cümle "doğru cevap" diye girerse Tuna yanlış öğrenir; bu, eksik bir alternatiften çok daha kötüdür. İkinci amacın bozuk Türkçeyi ve yanlış anlamı yakalamak.
Önerileri yazan ajanın gerekçesine güvenme; her öneriyi kendi bilginle sına. Emin olamadığın Almanca için kararın "red" olsun.
Yalnız KUSURLU önerileri yaz; kusursuz öneri için satır yazma. Depoyu değiştirme, git komutu çalıştırma.

## V-T: cümle önerileri (girdi: `cikti/tN.jsonl`)
Her satır: {"dosya", "satir", "eski": kaynak satırın şimdiki hâli, "yeni": önerilen hâli, "tur": ["tr" | "alt" | "de" | "hedef"], "neden", "emin"}.
Kaynak satır biçimi: `id | [kelime |] Almanca [ || alternatif …] | Türkçe`. Satırın öğesi (hedef kelime) ilk alandaki id; kelimesi için `girdi/ogeler.tsv`.
Denetle:
1. `yeni`deki HER Almanca alternatif (` || ` ile ayrılanlar; eskiden gelenler dahil): dilbilgisi kusursuz mu, doğal mı, (yeni) Türkçenin doğru çevirisi mi (zaman, kişi, olumsuzluk, çoğul, kiplik), hedef kelimeyi (herhangi bir çekimiyle) içeriyor mu? Anlamı asıl cümleden belirgin biçimde farklı alternatif kusurludur. Günlük ama yanlış / bölgesel / çok resmî biçimler kusurludur.
2. Türkçe değiştiyse: doğal Türkçe mi, Almancayı doğru ve eksiksiz karşılıyor mu, Almanca kelimeyi ele veriyor mu (vermemeli)?
3. Asıl Almanca cümle değiştiyse (`de`): gerçekten gerekli ve doğru mu?
4. Biçim: alan sayısı, id ve kelime alanı aynı kalmış mı; satır içinde ` | ` ayırıcıları doğru mu.
Kusurlu öneri için `cikti/vtN.jsonl` satırı:
{"dosya": "...", "satir": 123, "karar": "duzelt" | "red", "yeni": "<düzeltilmiş satırın TAMAMI — yalnız karar duzelt ise>", "neden": "hangi alternatif / kelime neden kusurlu"}
- `duzelt`: önerinin iyi kısmı kalsın, kusurlu alternatifi çıkar ya da düzelt (tam satırı yaz).
- `red`: önerinin tamamı uygulanmasın (satır eski hâliyle kalsın).

## V-G: gramer önerileri (girdi: `cikti/gN.jsonl`)
Kaynak: `quellen/grammatik/<konu>.txt`; satır biçimi `tür | zorluk | soru | cevap [ / alternatif …] | … | Türkçe`; biçim ayrıntısı `quellen/grammatik/FORMAT.md`. Her alıştırma bir `@teil` altında belirli bir yapıyı sınar (dosyayı aç, teil başlığını ve `@kurz` kuralını oku).
Denetle: eklenen her alternatif (a) kusursuz Almanca mı, (b) sorunun (Türkçe cümle ya da dönüştürme yönergesi) doğru cevabı mı, (c) o teil'in sınadığı yapıyı gerçekten kullanıyor mu (konu Plusquamperfekt iken Perfekt'li cevap, konu `solange` iken `während` kusurludur), (d) Türkçe / soru değişikliği doğru ve doğal mı.
Çıktı `cikti/vgN.jsonl`: V-T ile aynı biçim.

## V-O: öğe önerileri (girdi: `cikti/oN.jsonl`)
Her satır: {"id", "kelime", "tr_eski", "tr_yeni"?, "guclu": [...], "zayif": [...], "not"}. Öğenin örnek cümleleri için `girdi/ogeler.tsv` ve `grep -n "^<id> " quellen/*.txt`.
Anlam: Tuna aranan kelime yerine `guclu` / `zayif` listesindeki bir kelimeyi yazarsa "yanlış" yerine "tekrar dene" alır; `guclu`da arananı sonra da bulamazsa sonuç "küçük hata", `zayif`ta "yanlış".
Denetle:
- `guclu`: gerçek, yaygın bir Almanca kelime mi (sözlük biçimi: isim artikelsiz büyük harfle, fiil mastar, sich / edat yok); aynı kelime türü mü; verilen Türkçe anlam ve öğenin tipik cümleleri için çoğu bağlamda aranan kelimeyle AYNI anlamda mı? Yalnız bazı bağlamlarda yer değiştiriyorsa `zayif`a indir. İlgisiz / zıt / çok nadir / yanlışsa çıkar.
- `zayif`: B1 öğrencisinin bu Türkçe anlam için makul olarak yazabileceği yakın anlamlı kelime mi? Yalnız aynı konudan, ama başka anlamda kelimeleri (Recht ↔ Gericht) çıkar.
- `tr_yeni`: doğru, doğal, kısa mı; kelime türüne uyuyor mu; Almanca kelimeyi ele veriyor mu (vermemeli); parantez içi dilbilgisi notları korunmuş mu; eskisinden gerçekten iyi mi (değilse red).
Değişiklik gereken öğe için `cikti/voN.jsonl` satırı (listelerin SON hâlini tam yaz):
{"id": "...", "guclu": [...], "zayif": [...], "tr": "kabul" | "red" | "<düzeltilmiş Türkçe anlam>", "neden": "..."}
(`tr` alanını yalnız öneride `tr_yeni` varsa yaz.)

## V-C: er / sie alternatifleri (girdi: `girdi/cins_liste.tsv`)
Kod, Türkçesi cinsiyet belirtmeyen cümlelerde asıl Almanca cümlenin öbür cinsiyetli biçimini (er ↔ sie, ihn ↔ sie, ihm ↔ ihr, sein- ↔ ihr-) otomatik üretip doğru sayacak. Sütunlar: yer, Türkçe, asıl Almanca, üretilen alternatif(ler) (` ‖ ` ile ayrılı).
Her üretilen alternatif için: dilbilgisi doğru mu ve TÜRKÇE cümlenin geçerli bir çevirisi mi? Kusurlu örnekler: zamir cümledeki bir isme gönderme yapıyorsa ("Der Film war gut. Er …" → "Sie …" olmaz); "ihr" aslında "siz" ise; cinsiyet cümlede zaten belliyse ("als Friseurin", "ihr Mann", "schwanger"); Türkçe kişinin cinsiyetini söylüyorsa; alternatif anlamsızsa.
Çıktı `cikti/vc.jsonl`: {"yer": "...", "alternatif": "<kusurlu alternatif cümle>", "neden": "..."}

## Hepsi için
Ayrıca `cikti/v<ad>.md`: 10–15 satır özet (kaç öneri denetlendi, kaç duzelt / red, tekrar eden kusur türleri). Son mesajın kısa olsun (sayılar + en önemli 5 bulgu).
JSONL'i yazdıktan sonra geçerliliğini python ile doğrula.
