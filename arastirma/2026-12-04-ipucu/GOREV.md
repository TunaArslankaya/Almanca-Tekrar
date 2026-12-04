# Görev (4.12) — 6 ajana birebir aynı görev; birbirinizi görmüyorsunuz, bağımsız inceleyin

## Öğrenci ve şikâyeti
Tuna: Türk, Bremen'de, Almanca B1.2 kursunda (B2 değil), bilgisayarda (Türkçe klavye) çalışıyor. Uygulama: kendi Almanca tekrar PWA'sı.
4.12'de dediği (aynen): "cevaplarıma bak analiz et, mesela yardımlardan kelimeleri bilmesem de çıkarabiliyorum, mesela başlarından felan".
Yani: ipuçları (baş harf + uzunluk, "anlamdaşı var · başı: …", örnek cümle bağlamı, seçenekler, kural özeti vb.) cevabı ele veriyor; kelimeyi bilmeden doğru yapıyor,
sistem de onu "biliyor" sayıyor olabilir. Ayrıca: "umlaut ä yazamıyorum" (Konjunktiv II'de "hätte" yerine "hatte" yazdı, yanlış sayıldı) — bu ayrı düzeltiliyor,
ama log'da klavye kaynaklı (ä / ö / ü / ß) hataların ne kadar olduğunu ve notun adil olup olmadığını da say.

## Kaynaklar (SALT OKUNUR: hiçbir dosyayı değiştirme, git çalıştırma)
- Repo kopyası: `/tmp/claude-0/-home-user-Almanca-Tekrar/4dea1611-5df9-572d-a6bf-80f842a1b634/scratchpad/inceleme4`
- ÖNCE `CLAUDE.md`'yi baştan sona oku (log biçimi, biçimler yaz0 / yaz / bos0 / bos / cumle / metin / sec, ipucu türleri tr / trcumle / decumle, merdiven, bm / pk, Kern hafızası,
  19.11 ön test, 20.11 gramer seviyesi). Kod: `js/app.js` (soru üretimi: frageWort / frageAbr / frageProd / frageYaz, ipucuHTML, synHint, yazIpucu, bos / bos0, metin), `js/kern.js` (notVer, uygula, bicimSec, basamak), `js/gramer.js` (turRender, kurzOzet, z1 seçenekleri), `js/grammatik.js` (kontrol).
- Log: `log/log.csv` (`;` ayırıcı, tırnaklı alanlar → Python csv), hafıza `log/zustand.json`. Ağırlık son 2–3 hafta (19.11 → 4.12), gerektiğinde bütün geçmiş.
- Uygulamayı kullanarak da bakabilirsin: Playwright + Chromium kurulu (`require('playwright')`, `chromium.launch()`; `playwright install` ÇALIŞTIRMA); `file://<kopya>/index.html`; ortak sürücü `tests/surucu.js` (`window.__tekrar.starte`, `__tekrar.aktuell`, `__tekrar.saat`).
  Ekranda gerçekte ne gösterildiğini (ipucu metni, seçenekler, kural özeti) görmek için birkaç soru türünün ekran görüntüsünü al.

## Soruların (hepsini veriyle cevapla)
1. **İpucu sızıntısı:** Hangi soru biçimleri / ipuçları cevabı bilmeden bulunabilir kılıyor? (yaz0 baş harf + uzunluk, synHint "başı:", decumle / trcumle bağlamı, bos0, seçmeli, metin boşluğu, kalıp, gramer z1 seçenekleri / `wahl`, gramerde sorunun üstündeki kural özeti `.g-tur-kural`, Cümle atölyesi kelime bankası, glossen …). Ekranda gerçekte ne göründüğünü göster.
2. **Ölçüm:** İpuçlu doğru, sonraki ipucusuz başarıyı ne kadar öngörüyor? (öğe başına: ipuçlu doğrudan sonraki ilk ipucusuz cevap; ipuçlu doğru oranı vs ipucusuz doğru oranı; biçim / ipucu türü / kelime türüne göre). Hangi kelimeler yalnız ipucuyla "biliniyor"? Kaç cevap ipuçlu, payı nasıl değişti?
3. **Hafızaya etkisi:** İpuçlu doğru cevap hafızada (S, bm, pk, emekli, oturdu sayısı, "ipucusuz bildiğin") ne kadar büyüme yaratıyor? Sistem ipucuyla bilinen kelimeyi "biliniyor" sayıp seyreltiyor mu (kod yolu: dosya + fonksiyon)?
4. **Klavye / umlaut:** ä ö ü ß yüzünden kaç cevap fast / falsch oldu (umlaut etiketi, kip konusu hätte / hatte, ae / oe / ue yazımı kabul ediliyor mu)? Not adil mi?
5. **Genel:** 19.11'den beri cevaplarında başka belirgin sorun (döngü, haksız not, hata, yanlış seviye) var mı? Kısaca.
6. **Öneriler:** İpuçlarını nasıl değiştirmeli ki kelimeyi bilmeden çıkaramasın ama tamamen çaresiz de kalmasın (ör. ipucu varsayılan gizli, istenince açılır ve not düşer; baş harf yerine Türkçe cümle; uzunluk göstermemek; kademeli ipucu; ipuçlu doğruyu hafızada az saymak …). Somut: dosya + fonksiyon + ne değişmeli, önerilen değer. Öncelik sırasıyla.

## Çıktı
- Raporunu `/tmp/claude-0/-home-user-Almanca-Tekrar/4dea1611-5df9-572d-a6bf-80f842a1b634/scratchpad/ipucu/<adın>.md` dosyasına Türkçe yaz; betik / ekran görüntüsü `/tmp/claude-0/-home-user-Almanca-Tekrar/4dea1611-5df9-572d-a6bf-80f842a1b634/scratchpad/ipucu/<adın>/`.
- Başta 10 satırlık özet. Her bulgu: kanıt (sayı, log satırı, kod yolu), etkisi, somut öneri. Yalnız doğruladığını yaz; tahminse "doğrulanmadı" de.
- Son mesajında yalnız: 10 satırlık özet + öncelik sırasıyla en önemli 8 öneri (tek satır).
