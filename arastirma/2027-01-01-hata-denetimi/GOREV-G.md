# Görev G — gramer alıştırmaları: çeviri ve dönüştürme cevapları

Girdin: `quellen/grammatik/` altında sana verilen dosyalar. Biçim: `quellen/grammatik/FORMAT.md` (önce 1–5. bölümleri oku). Alıştırma satırı: `tür | zorluk | soru | cevap [ / alternatif …] | … | Türkçe / açıklama`. Cevap alanında kabul edilen alternatifler ` / ` ile ayrılır. `@teil` başlıkları alıştırmanın neyi sınadığını söyler; her dosyanın `@kurz` / `@erklaerung` bölümü konuyu anlatır.

Yalnız `ceviri` (Türkçe → Almanca cümle) ve `umform` (cümleyi verilen yapıyla yeniden yaz) satırlarını denetle (dosyanın tamamını bağlam için oku):
a. Soru (Türkçe cümle ya da Almanca kaynak cümle + yönerge) açık ve doğal mı? Türkçe doğal Türkçe mi ve tek bir cevaba götürüyor mu?
b. Cevap(lar) doğru Almanca mı?
c. **Eksik alternatif:** Tuna'nın yazabileceği, o teil'in sınadığı yapıyı DOĞRU kullanan, kesin doğru başka cevaplar eksik mi? Ekle (satır başına en çok 3 yeni alternatif). Tipik eksikler: ana cümle / yan cümle sırasının öbür hâli (dosyadaki öbür satırlar bunu yazıyorsa sen de yaz), Perfekt ↔ Präteritum, hedef dışı kelimenin eş anlamlısı, isteğe bağlı öğenin (zaman / yer / `von …`) atılması ya da eklenmesi, "Danke" ↔ "Vielen Dank", du ↔ Sie (Türkçeden anlaşılmıyorsa), kısaltılmış biçimler (`hab` değil; standart dil).
   Gerçek örnekler (Tuna itiraz etti): `ceviri` "Davetin için çok teşekkürler!" → cevap yalnız "Vielen Dank für deine Einladung!"; "Danke für deine Einladung!" da kabul edilmeli. `umform` "Jemand sucht eine Wohnung in Bremen. Diese Person braucht viel Geduld. → Wer …" → "Wer eine Wohnung sucht, braucht viel Geduld." (in Bremen atılmış) kabul edilebilir.
   EKLEME: sınanan yapıyı atlayan cevaplar (konu `solange` iken `während`li cümle; konu Konjunktiv II iken würde + Infinitiv Perfekt gibi yanlış biçimler); yanlış ya da şüpheli Almanca; er ↔ sie farkı (kod çözüyor).
Satır eklenmez / silinmez / yer değiştirmez (alıştırma kimliği satır sırasıdır). Alan sayısı ve sırası korunur; yalnız soru, cevap ya da Türkçe alanının metni değişir.

Çıktı: `cikti/gN.jsonl` — değiştirilmesini önerdiğin her satır için:
{"dosya": "quellen/grammatik/temporal.txt", "satir": 103, "eski": "<satırın tamamı, aynen>", "yeni": "<satırın yeni tamamı>", "tur": ["alt" | "tr" | "de"], "neden": "kısa", "emin": 1}
`satir` dosyadaki gerçek satır numarası; `eski` karakter karakter aynı olmalı.
Ayrıca `cikti/gN.md`: 10–20 satır özet.
