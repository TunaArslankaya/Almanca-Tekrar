# "Göster → sor" kara kutu denetimi (5.12)

Klasör: <çalışma klasörü>/v2
Kod: çalışma kopyasının 18:55 anlık kopyası (`snap/`, md5 `snap_md5.txt`: app.js b97e3b1b…, kern.js 296d7198…). Kopya oyun sırasında iki kez değişti
(18:53–18:54 kern/app: ayır ve Zayıflar süzgeçleri; 19:03 app: yalnız cevap kontrolü (çoğul artikel, kök umlautu): göster→sor'a dokunmuyor).
Bütün sayılar anlık kopyadan. Yeniden üretme: `TEKRAR_URL=file://<çalışma klasörü>/v2/snap/index.html ZFILE=<çalışma klasörü>/v2/snap/log/zustand.json node oyna.js <A|B|C> <mobil|masaustu> <tohum> [gun|yarin] [gün] [turMin] [turMax]`, sonra `node analiz.js out_*` (çıktı `analiz.txt`). Hedefli: `hedef.js`, `ek_shot.js`.
Not: süreler gerçek saate bağlı olduğundan aynı tohum her seferinde aynı kartları vermez.

## Kapsam
24 gün, 158 tur, 1738 kart (1428 soru), 0 sayfa / konsol hatası.
- A gerçek kayıt: mobil t11 (5 gün, 36 tur), masaüstü t12 (5 gün, 39 tur), mobil t13 "Yarın" ayarı (3 gün, 25 tur); günde 4–8 tur, 1–3 dk ara, bir kez 15 dk; 3. gün Hızlı tur + Zayıflar + 18:30 akşam turu.
- B boş durum: mobil t21, t23 (gün), masaüstü t22 (Yarın); 3 gün × 5–6 tur.
- C gerçek kayıt 1 gün: 2 tur + Hızlı tur + Zayıflar + akşam (mobil t31, masaüstü t32).
- Hedefli `hedef.js` (mobil t5, masaüstü t6): T1 "Biliyorum · yarın sor" + akşam + ertesi gün; T2 hatırlatma kartı → Zayıflar → akşam.
- Görülen: 170 tanıtım, 30 hatırlatma, 15 kural kartı, 4 "yarın sor", 143 ilk hatırlama, 172 artikel sorusu, 20 metin, 14 artset, 506 yanlış/küçük hatalı cevap. Ayır (karışan çift) bu oyunlarda hiç çıkmadı.

## İhlaller (kanıtlanmış)
| tür | sayı |
|---|---|
| a. kart gösterilen öğe aynı turda soruldu | 0 |
| b. yanlış/küçük hatalı öğe aynı turda yeniden soruldu (metin, artikel, artset, kök dahil) | 0 |
| c. ilk hatırlama < 10 dk / aynı turda | 0 (aynı gün 94 ilk hatırlama, en kısa 15,1 dk, hepsi başka turda) |
| c. "Yarın" ayarında aynı gün | **8** (hepsi akşam turunda) |
| d. hatırlatma kartından sonra aynı gün | **1** (akşam turunda) · Zayıflar'da 0 |
| d. "yarın sor" aynı gün / ertesi gün gelmedi | 0 / 0 (4 örnek; 3'ü ertesi gün ön testle geldi, 1'i son gün) |
| e. tanıtılan kelime 3 günde kayboldu | 0 (26 kelime kapsamda) |
| f. takılma / boş ekran / aynı kart üst üste / "şimdilik" derken bekleyen | 0 |
| h. anlamı bugün cevaplanan isme ayrı artikel sorusu | 0 |

1. **"Yarın" ayarında akşam turu bugün tanıtılan kelimeleri soruyor** (8/8). A/mobil t13 yarin, gün 2, akşam turu 18:30 adım 0–7: v004, n1383, v681, n0405, v416, w0502, x1584, n0440 `yaz0`, neden=ilk (tanıtım aynı gün 08:37–08:49). Eski karışık sürümde de aynı (w0187, n0805 …). Kaynak: `aksamDurum` adayı "bugün tanıtılan" ayarı dikkate almıyor. Ayar metni "Yarın" diyor; akşam kartı da bunları "sabah öğrendiklerin" diye çağırıyor.
2. **Hatırlatma kartı gösterilen öğe aynı gün akşam turunda soruluyor.** C/mobil t31, gün 0: n0168 hatırlatma 08:15 (tur 1 adım 2) → akşam 18:30 adım 9 `yaz0`. Kod bunu bilerek yapıyor (kart metni: "bu turda sormuyorum (en erken akşam tekrarında ya da yarın)"), ama verilen kural "o gün sorulmaz". Karar gerekiyor: kural mı değişecek, akşam mı?

## Ekran bulguları (kanıtlanmış)
3. **"zaten biliyorsun ✓ · yeni kelime hakkından düşmedi" çipi bir sonraki karta taşınıyor** (225 kart). Önceki ön testin notu, başka kelimenin kartında duruyor:
   yeni kelimenin TANITIM kartında (çelişkili: "zaten biliyorsun" + "yeni kelime · tanış"): <çalışma klasörü>/v2/ek_mobil/tanit-yarinsor-buton.png, <çalışma klasörü>/v2/ek_masaustu/tanit-yarinsor-buton.png;
   YANLIŞ cevaplanan ön testin sonuç panelinin üstünde: <çalışma klasörü>/v2/out_A_mobil_11_gun/sonuc-yanlis-1.png; "ilk hatırlama · dün tanıştın" çipiyle yan yana (A/mobil t13 g2 t0 adım 8 n0385).
   Aynı sorun "tamam · yarın tanıtımsız soracağım" çipinde: bir sonraki kartın (Himmel artikel sorusu) üstünde çıkıyor: <çalışma klasörü>/v2/ek_mobil/tanit-yarinsor-sonrasi.png.
4. **Türkçe ek hatası:** "ilk sorusu 08:10'ten sonraki turda" (doğrusu 08:10'dan). Ek sabit `'ten` (js/app.js ilkBilgi, ~3651); saate göre değişmeli (:00 'den, :10 'dan, :20 'den, :30 'dan, :40 'tan, :50 'den, :05/:15 'ten). <çalışma klasörü>/v2/out_B_mobil_21_gun/tursonu-simdilik-1.png, <çalışma klasörü>/v2/out_B_mobil_21_gun/leer-1.png.
5. "Yarın" ayarında tanıtım kartı yine "tanış · bu turda sormayacağım" diyor ("bugün sormayacağım, yarın" olmalı); tur sonunda aynı kelimeler hem "tanıştıkların · ilk sorusu yarın" hem "yarın tekrar" grubunda iki kez: <çalışma klasörü>/v2/out_B_masaustu_22_yarin/tursonu-simdilik-1.png, <çalışma klasörü>/v2/out_B_masaustu_22_yarin/tanitim-1.png.
6. "Zorlanıyorsun gibi: sıradakiler biraz daha kolay" uyarısı ön testte bilinmeyen yeni kelimelerden de tetikleniyor (18 `dikkat;cok-yanlis` satırının 5'inde yanlışların yarısı+ ön test); kural kartının üstünde görünüyor: <çalışma klasörü>/v2/out_A_mobil_11_gun/kuralkart-1.png, <çalışma klasörü>/v2/probe_ilk_mobil.png (yeni turun 0/12'sinde).

## Küçük / şüphe
7. 12'lik turun 13 cevapla bitmesi (10 tur): adım 11'de 2 boşluklu metin. tur.n = log `cevap:13` tutarlı, yalnız sınır aşılıyor.
8. Tur sonunda yapışkan Devam/Bitir düğmeleri son grupların ("zaten biliyordun", "yarın tekrar") üstüne biniyor; kaydırınca açıldığı denetlenmedi: <çalışma klasörü>/v2/out_A_masaustu_12_gun/tursonu-tanistiklarin-1.png, <çalışma klasörü>/v2/out_A_mobil_11_gun/tursonu-tanistiklarin-1.png.
9. Masaüstünde düğmelerdeki "Enter" rozeti eş aralıklı (monospace) küçük yazı: genel yazı tipine uymuyor (yeni değil; Tuna'nın şikâyetine benziyor): <çalışma klasörü>/v2/out_A_masaustu_12_gun/hatirlatma-1.png.
10. Kural kartı örnekleri ("aynı kuraldan 3 örnek") aynı turda sorulursa ihlal sayılır mı belirsiz; bu oyunlarda 0 kez oldu.
11. Eski sürümde (kod 18:53'te değişmeden önce, kayıtlar <çalışma klasörü>/v2/eski/) iki ihlal görüldü: ayır, yanlıştan hemen sonra aynı kelimeyle geldi (B/mobil t21: n0300 erk falsch → n0300~n0232 ayir; kaydı silindi); Zayıflar hatırlatma kartından 30 dk sonra öğeyi sordu (A/mobil t13 yarin g2: v560). Güncel kopyada ikisine de süzgeç eklenmiş; Zayıflar hedefli testte 0 ihlal, ayır hiç çıkmadığı için doğrulanamadı.

## Doğru görünenler
Hatırlatma (20 örnek) ertesi gün kartsız soruldu. Kural kartı 15/15 yanlış artikel cevabından sonra geldi, ardından aynı isim gelmedi. İlk hatırlama çipi (durum satırında, kartın üstünde) doğru: "15 dk önce", "dün". Ayar satırı mobil/masaüstünde taşmıyor: <çalışma klasörü>/v2/out_A_mobil_11_gun/ayar-ilksoru-1.png. Mevcut `tests/e2e_goster_sor.js` geçiyor (baseline_goster_sor.txt).
