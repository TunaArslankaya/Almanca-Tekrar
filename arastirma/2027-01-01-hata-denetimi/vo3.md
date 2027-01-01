# V-O3 — o3.jsonl doğrulaması
- Denetlenen: 365 öğe (hepsi), 83 Türkçe anlam değişikliği. Düzeltme satırı: 33. Kalan öğeler kusursuz.
- Türkçe anlam: 78 kabul, 5 düzeltildi (n0279, n0357, n0380, n0480, n0553), 0 red.
- Güçlüden zayıfa: 12 öğe. Tekrar eden kusur: çok anlamlı kelimede eş anlamlı yalnız bir anlamı karşılıyor (Empfang / Rezeption, Gang / Flur, Gericht / Speise, Lage / Situation, Kündigung / Entlassung) ya da öğenin kendi cümlesinde olmuyor (Ende / Schluss, Grund / Ursache, Laune / Stimmung).
- Zayıftan güçlüye: 2 öğe (Friseur / Frisör, Limonade / Limo: aynı kelimenin başka biçimi).
- Zayıftan çıkarılan: 13 öğe (başka anlam: Garantie / Versicherung, Mal / Zeit, Kleid / Rock, Gedicht / Lied …); ayrıca n0425: Kekse → Keks (sözlük biçimi).

## Uygulayana notlar
- `daten/anlamdas.js` grupları iki yönlü çalışıyor: burada zayıfa indirilen çift (Kündigung ↔ Entlassung, Gang ↔ Flur, Geschichte ↔ Erzählung) öbür öğede güçlü kaldı (n0296, n0377, n0321). İki yön ayrı tutulamıyorsa çifti zayıf yaz.
- Üçlü grup yazma, çift yaz: Feier–Fest–Party ya da Gang–Flur–Korridor grubu, zayıfa indirilen Fest–Party ve Gang–Flur çiftlerini yeniden güçlü yapar.
- n0696 `die Kursleiter`: madde gerçekten hatalı, doğrusu `die Kursleiterin`; anlam değişikliği tek başına yetmez.
- n0401 `der Friede` / `der Frieden` aynı kelime: öbürü tam doğru sayılmalı (güçlü liste "küçük hata" verir).
- n0748 `die Lust`: anlamdaki "(Lust haben = canı istemek)" kelimeyi ele veriyor; o3 değiştirmemiş. Öneri: "istek, heves".
