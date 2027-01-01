# Görev A — cevap denetimi (haksız not avı)

Girdin: bir TSV parçası (`girdi/aN.tsv`): Tuna'nın 6.12.2026'dan beri YAZDIĞI cevaplar, bugünkü kontrol koduyla yeniden notlanmış.
Sütunlar: `zeit` (zaman), `modus`, `id` (öğe:tür ya da `g:<konu>:<n>` gramer), `item` (aranan kelime / konu), `bicim` (yaz0 / yaz / yoklama / kalip / bos0 / bos / metin / cumle / gram:tür),
`frage` (Tuna'ya gösterilen soru: Türkçe anlam ve / veya cümle), `antwort` (Tuna'nın cevabı), `loesung` (beklenen), `eski` (log'daki son karar; itirazdan sonra olabilir), `oneri` (Tuna itiraz ettiyse sistemin ilk kararı), **`yeni` (bugünkü kodun kararı — denetlediğin şey bu)**, `yeniEt` (bugünkü etiketler), `eskiEt`, `lev`.
`yeni` = `anlamdaş` → "yakın anlamlı yazdın, tekrar dene" (yanlış değil).
Gramer satırlarında alıştırmanın tamamını görmek için: `quellen/grammatik/<konu>.txt` (alıştırma sırası = id'deki sayı; yalnız alıştırma satırları sayılır) ya da `grep -n` ile cümleyi ara.
Kelime sorularında cümleyi / alternatifleri görmek için `grep -rn "<cümle parçası>" quellen/`.

HER satır için karar ver (hepsini oku; `yeni` = richtig olanları da: yanlış kabul var mı):
- `adil` — bugünkü karar doğru. (Bunlar için satır YAZMA.)
- `kabul` — cevap, sorulan şey için doğru ve doğal Almanca: `richtig` olmalıydı.
- `yumusat` — cevap aranan değil ama geçerli / yakın (eş anlamlı, bağlama uyan başka kelime, soruda ayırt edici bilgi yok): `falsch` yerine "tekrar dene" ya da küçük hata olmalıydı.
- `icerik` — soru ya da çözüm kusurlu: Türkçe bozuk / yanıltıcı / hedef kelimeye götürmüyor; Almanca çözüm yanlış ya da doğal değil; boşluğa birden çok kelime uyuyor ve soru ayırt etmiyor.
- `sert` — karar fazla cömert: yanlış cevap doğru ya da küçük hata sayılmış.

Ölçü: Tuna'nın gerçekten bilmediği / yanlış yazdığı şey `adil`dir (çoğu satır böyle olacak). Yalnız sistemin ya da içeriğin kusuru olan satırları işaretle. Tuna'nın cevabındaki dilbilgisi hatalarını (yanlış artikel, çekim, kelime sırası) hoş görme: onlar gerçek hata.

Çıktı: `cikti/aN.jsonl`, işaretlediğin her satır için bir JSON:
{"zeit": "...", "id": "...", "etiket": "kabul|yumusat|icerik|sert", "neden": "bir cümle", "oneri": { ... }}
`oneri` içinde uygun olanlar (hepsi isteğe bağlı):
- "anlamdas": ["<aranan kelime sözlük biçimi>", "<Tuna'nın yazdığı kelime sözlük biçimi>"], "guc": "guclu" | "zayif"   (guclu = çoğu bağlamda aynı anlam; zayif = yakın ama aynı değil)
- "alt": "<doğru sayılması gereken tam Almanca cümle>"   (yalnız kesin doğru Almanca ise; Tuna'nın cümlesinde hata varsa düzeltilmiş hâli)
- "tr": "<sorudaki Türkçenin düzeltilmiş hâli>"
- "de": "<çözümdeki Almancanın düzeltilmiş hâli>"
- "kural": "<kontrol kodu için genel kural önerisi, kısa>"
Ayrıca `cikti/aN.md`: 15–30 satırlık özet (kaç satır, etiket sayıları, tekrar eden sorun kalıpları ve birer örnek, önerdiğin genel kurallar).
