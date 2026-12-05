# Görev (5.12): "kelimeyi veriyor, hemen sonra soruyor" — göster → sor aralığı

## Şikâyet
Tuna (B1.2, kendi Almanca tekrar PWA'sı) 5.12'de (aynen): "kelimeyi veriyor hemen sonra soruyor, sence bu ezberle ne alakası var?"
Yani: uygulama bir kelimeyi / artikeli / cevabı ekranda GÖSTERDİKTEN hemen sonra (aynı turda, saniyeler ya da 1–5 soru sonra) aynı şeyi soruyor; o da az önce gördüğünü
yazıyor, sistem bunu "biliyor" sayıyor. Log'dan görülen örnekler (5.12): 20:02:53 `art;n0800;…;kural kartı` (das Mittel'in artikel kartı) → 1 sn sonra `mit ___ Mittel` sorusu;
`yeni;n1305;…;tanıtım` 20:05:36 → 20:07:00 `ikinci` (not:m3,a3, S 2.3); `v121` yanlış 20:03:29 (panel doğrusunu gösterdi) → 20:04:20 `tekrar:1`.

## Kaynaklar (salt okunur; asıl repoya `/home/user/Almanca-Tekrar` DOKUNMA, git çalıştırma)
- Kod + log kopyası: `<çalışma klasörü>/inceleme5` — ÖNCE `CLAUDE.md`'yi oku (log biçimi, tur akışı `Kern.sec`, oturum kuyruğu, parti / ikinci
  hatırlama, yeniden tanıtım kartı, kural kartı, günde tek kalıcı yazım, 19.11 ön test, 4.12 ipucu). Log `log/log.csv` (`;`, tırnaklı alan → Python csv), hafıza `log/zustand.json`.
- Playwright + Chromium kurulu (`require('playwright')`; `playwright install` ÇALIŞTIRMA); `tests/surucu.js` ortak sürücü, `tools/film.js` tur kaydı; `window.__tekrar` (`aktuell`, `ot`, `S`, `starte`, `saat`).
- Rapor klasörü: `<çalışma klasörü>/akis/` (kendi adınla `.md` + betik klasörü).
