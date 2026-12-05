# f1 — "göster → sor" olayları, log ölçümü (log 30.09–5.12, ağırlık 19.11–5.12; yeni sürüm = 4.12 23:21 →)

## Özet (10 satır)
1. Kural kartı → artikel sorusu: 48/48 olayda arada 0 cevap, medyan 3 sn, 46/48 doğru, 48/48 hafızaya yazıldı (a3). Kartlı isimlerin kart sonrası 27 artikel cevabının 26'sı yine kartın hemen ardında (kart lapses ≥ 5'te kalıcı): artikel kartsız hiç sınanmıyor. Kartsız (yazmada) artikel hatası 4/14, kart öncesi flaş doğruluğu 249/516 = %48.
2. Tanıtım → ikinci hatırlama (19.11–5.12, n 92/105 aynı turda): arada 4–5 cevap %59, 6+ %35, 0–3 %7; medyan ~1 dk; %67 richtig; hepsi hafızaya yazılıyor (doğruysa S 2.3, not 3 ya da 4 fark etmez; yanlışsa 0.2); isimde artikel de (a3 / a1, 24 kez) yazılıyor.
3. İkinci hatırlama ertesi günü kısmen öngörüyor: doğru → sonraki günün ilk cevabı %86 (n 57), yanlış → %59 (n 17), hiç sorulmadı → %46 (n 13). Ama sonraki ilk cevap %100 ipuçlu biçim (yaz0 / bos0); sonraki ilk İPUCUSUZ cevap: doğru → %50 (n 16), yanlış → %17 (n 6). Bütün dönemler: aralık 0–1 / 2–5 / 6+ fark etmeksizin ikinci-doğru → sonraki ipucusuz %48 / %50 / %46; sorulmayan %55 (n 11).
4. Ön testte bilemedi → tanıtım 6 sn sonra → ikinci (ön test cevabından ort. 5 dk 19 sn sonra): 66/76 aynı turda; %68 richtig; sonraki gün %73 (ön testsiz tanıtımda %84).
5. Yanlış → aynı turda yeniden sorma (tekrar:1): anlam yanlışlarının 167/190'ı (%88) yeniden soruluyor; 194/237 yanlışta panelde "doğrusunu bir kez yaz" (düzeltti) zaten var; aralık medyan 4 cevap / 37 sn, %78 richtig; 123/167 hafızaya yazılmıyor ama 44'ünde artikel (a3) yazılıyor.
6. Yeniden sormanın faydası ölçülemiyor: yeniden sorulan → sonraki gün %63 (n 114), ipucusuz %62 (n 66); sorulmayan anlam yanlışı → %50 (n 18), ipucusuz %64 (n 11). Teşhis değeri var (yeniden sormada doğru → ertesi %74, yanlış → %30) ama sistem bunu kullanmıyor (vade zaten yarın).
7. Turların %81'inde en az bir yeniden sorma; bütün cevapların %12'si (152/1237), yeni sürümde %14 (15/107). Tur başına 1,7 yeniden sorma + ~0,9 ikinci hatırlama + ~0,4 kural kartı sorusu.
8. "≤ 5 cevap önce gösterilmiş şeyi soran" cevap payı: 19.11 öncesi %18 (mini seçmeli dönemi, tanıtım → 0 cevap: 134 kez, %93 doğru), 19.11–4.12 %18 (tur başına 2,5), yeni sürüm %21 (tur başına 2,9). 4.12 sürümü bunu değiştirmedi.
9. Tuna günde tek oturumda çalışıyor (16 günün 11'inde tek oturum, 5–25 dk, 12'lik turlar art arda): "sonraki tur" 1–2 dk sonrası demek, gerçek aralık değil. Tur içi süre ayırt etmiyor (tanıtım → ikinci ≤ 30 sn %70, 1–3 dk %68). Eski akşam tekrarı (≥ 8 saat) ayırt ediyordu: önceki doğru → %83, önceki yanlış → %39.
10. Ölçülemeyenler: yeniden tanıtım kartı (sel.yenidenTanit) ve "Biliyorum, sonra sor" log'a yazılmıyor; yeni sürüm verisi küçük (107 cevap, 9 tanıtım, 3 kart).

Betikler: `akis/f1/` (ortak.py, e12.py, e1b.py, e3.py, e4.py, e4b.py, e4c.py, e56.py, oturum.py; çıktılar *.out). Kaynak: `scratchpad/inceleme5/log/log.csv` (salt okunur kopya). Öğrenme günü 04:00. "Arada cevap" = iki satır arasındaki soru-cevap satırı sayısı (yoklama, gramer, artikel dahil; tanıtım / kart / tur / akt hariç). "Sonraki gün" = aynı öğenin aynı alandaki (anlam / artikel) bir sonraki öğrenme günündeki ilk cevabı. "İpucusuz" = bicim yaz / bos / cumle / metin / kalip ve ipucu düğmesi açılmamış.

---

## 1. Tanıtım kartı (`yeni;…;neu`) → aynı öğenin ilk sorusu

### 19.11–5.12, bütün tanıtımlar (n 105; aynı gün sorulan 92 = %88, hepsi aynı turda; hepsi `ikinci`)
| Arada başka cevap | n | % | ort. sn | richtig | fast | falsch | not:m4 | hafızaya yazıldı | sonraki gün ilk cevap richtig / +fast (n) |
|---|---|---|---|---|---|---|---|---|---|
| 0 | 4 | 4% | 6 | 3 | 1 | 0 | 0 | 4 | 50% / 75% (4) |
| 1 | 1 | 1% | 21 | 1 | 0 | 0 | 0 | 1 | 100% (1) |
| 2–3 | 1 | 1% | 20 | 1 | 0 | 0 | 0 | 1 | 100% (1) |
| 4–5 | 54 | 59% | 215 | 35 | 8 | 11 | 3 | 54 | 73% / 79% (48) |
| 6+ | 32 | 35% | 330 | 22 | 3 | 7 | 1 | 32 | 84% / 84% (31) |
| hepsi | 92 | | 241 (medyan ~59) | 62 (67%) | 12 | 18 | 4 | 92 | 76% / 81% (85) |

Süre: ≤ 30 sn %70 (10), 31–60 sn %71 (41), 1–3 dk %68 (34), 3–10 dk %60 (5), > 10 dk 0/2. Biçim: yaz0 81 (%69), yaz 9 (%56; yeni sürümde ipucu kapalı yaz0), bos0 2.
Yazılan S: doğru / fast → 2.3 (74), yanlış → 0.2 (18). `not:m4` 4 kez (hepsi yeni sürümde, S yine 2.3). Artikel: `not:m3,a3` 14, `m3,a1` 7, `m4,a3` 3.

Ön testsiz (n 29, aynı gün 26): 4–5 cevap %50, 6+ %27, 0 %15; %65 richtig; sonraki gün %84 (25).
Yeni sürüm (n 9): hepsi 4–6 cevap, ort. 55 sn; 5 richtig / 2 fast / 2 falsch; sonraki gün verisi 2 (veri yetersiz).
19.11 öncesi (n 210, karşılaştırma): %41'i 0 cevap sonra (mini seçmeli, ort. 7 sn, %93 doğru), %29'u 1 cevap; sonraki gün %68.

### Öngörü: aynı gündeki ilk hatırlama → sonraki günler (19.11–5.12)
| aynı gün | n | sonraki ilk cevap richtig | +fast | ort. gün arası | sonraki ilk cevap ipuçlu/seçmeli | sonraki ilk İPUCUSUZ cevap richtig (n) |
|---|---|---|---|---|---|---|
| richtig | 57 | 86% | 89% | 1.6 | 100% | 50% (16) |
| fast | 11 | 55% | 73% | 1.5 | 91% | 20% (5) |
| falsch | 17 | 59% | 59% | 1.2 | 100% | 17% (6) |
| aynı gün sorulmadı | 13 | 46% | 46% | | | 33% (3) |

### Bütün dönemler, aralık × sonuç (e1b)
| aralık | aynı gün | n | sonraki ilk richtig (n) | sonraki ilk ipucusuz richtig (n) |
|---|---|---|---|---|
| 0–1 | richtig | 131 | 69% (125) | 48% (92) |
| 0–1 | falsch | 8 | 62% (8) | 57% (7) |
| 2–5 | richtig | 63 | 81% (58) | 50% (28) |
| 2–5 | fast | 14 | 46% (13) | 25% (8) |
| 2–5 | falsch | 19 | 50% (18) | 56% (9) |
| 6+ | richtig | 38 | 93% (29) | 46% (13) |
| 6+ | falsch | 11 | 60% (10) | 0% (4) |
| — | sorulmadı | 21 | 52% (21) | 55% (11) |

Yorum: tur içi ilk hatırlama ertesi günün ipuçlu cevabını öngörüyor (+27 puan), ipucusuz üretimi öngörmüyor (doğru da olsa ~%48–50, sorulmayan %55). Aralık 0–1 → 6+ uzadıkça ertesi gün ipuçlu doğru %69 → %81 → %93 (biraz aralık iyi), ama ipucusuz değişmiyor. Ön testli/ön testsiz ve yeni sürüm ayrımında n küçük.

## 2. Ön testte bilemedi (`bicim:yoklama` + yanlış) → tanıtım → ikinci
n 76 tanıtım (19.11–5.12). Ön test cevabı → tanıtım: ort. 6 sn, arada 0 cevap. Ön test → ilk soru: ort. 319 sn.
| Arada cevap (tanıtım → ikinci) | n | % | ort. sn | richtig | fast | falsch | not:m4 | yazıldı | sonraki gün richtig / +fast (n) |
|---|---|---|---|---|---|---|---|---|---|
| 4–5 | 41 | 62% | 257 | 27 | 6 | 8 | 3 | 41 | 66% / 71% (35) |
| 6+ | 25 | 38% | 405 | 18 | 3 | 4 | 0 | 25 | 84% / 84% (25) |
| hepsi | 66 | | 313 | 45 (68%) | 9 | 12 | 3 | 66 | 73% / 77% (60) |

Öngörü: ikinci richtig → sonraki %88 (41), ipucusuz %45 (11); fast → %38 (8); falsch → %45 (11), ipucusuz %25 (4); sorulmayan → %60 (10). Biçim: yaz0 58 (%71), yaz 8 (%50). 10 tanıtım aynı gün sorulmadı (tur bitti).

## 3. Artikel kural kartı (`art;…;kural kartı`) → aynı ismin artikel sorusu
n 48 (19.11 öncesi 7, 19.11–4.12 38, yeni sürüm 3). Hepsi: arada 0 cevap, medyan 3 sn (1–9), biçim artOb, 46 richtig / 1 fast / 1 falsch, 48/48 hafızaya yazıldı (a3; S 0.1 → 12.7 arası büyüdü).
- Kartı tetikleyen son artikel cevabı: richtig 39, falsch 7, fast 1 (lapses ≥ 5 kalıcı → kart doğru giden isimde de geliyor).
- İsim başına kart: 2 kez 12 isim, 3 kez 5, 5 kez 1 (die Regel), 1 kez 4.
- Kart sonrası sonraki günlerdeki 27 artikel cevabı: 26'sı yine kart → 0 cevap sonra (26/26 doğru), kartsız 1 (1/1). Yani bu isimlerin artikeli kartsız neredeyse hiç sorulmadı.
- Aynı isimlerin yazma (`wort`) cevaplarında artikel (aynı gün kart yok): 14 cevapta 4 artikel hatası (%29). Kart öncesi bütün artikel cevapları: 249/516 = %48 doğru.
Sonuç: kart sonrası "%100 doğru" ölçüm değil, kopya; hafızaya yazılan a3 ve S büyümesi sahte.

## 4. Yanlış → aynı turda yeniden sorma (`tekrar:1`), 19.11–5.12
İlk yanlış (falsch, yoklama hariç, tekrar satırı hariç) n 237: 167 yeniden soruldu (%70; anlam alanında 167/190 = %88), 194'ünde `düzeltti` (panelde doğrusunu yazdı). `fast` (129) hiç yeniden sorulmuyor.
| Aralık (arada cevap) | n | richtig | fast | falsch | ort. sn |
|---|---|---|---|---|---|
| 2–3 | 23 | 18 | 1 | 4 | 18 |
| 4–5 | 79 | 64 | 1 | 14 | 35 |
| 6+ | 65 | 48 | 4 | 13 | 194 |
Biçim: yaz0 100 (%76), yaz 58 (%79), bos0 6, bos 3. Hafıza: 123 `hafıza:yazılmadı`, 44 satırda not dolu (artikel a3: panel az önce artikeli gösterdi). Yeni sürümde 13 yeniden sorma, ipucu düğmesi 0 kez açıldı, 8 richtig.
Süre: ≤ 30 sn %84, 31–90 sn %76, > 90 sn %58 → yeniden sorma ne kadar yakınsa o kadar "kopya".

| Grup | n | sonraki gün ilk richtig (n) | sonraki ilk ipucusuz richtig (n) | gün arası |
|---|---|---|---|---|
| yeniden soruldu | 167 | 63% (114) | 62% (66) | 2.5 |
|  → yeniden sormada richtig | 130 | 74% (87) | 68% (53) | |
|  → yeniden sormada yanlış/fast | 37 | 30% (27) | 38% (13) | |
| sorulmadı (hepsi: artikel 26, ikinci 18, anlam 23, kök 3) | 70 | 56% (54) | 47% (17) | 2.0 |
| anlam, ikinci değil, sorulmadı | 23 | 50% (18) | 64% (11) | |
| S < 1: yeniden / sorulmadı | 111 / 53 | 56% / 52% | 57% (28) / 11% (9) | |
| S 1–5: yeniden / sorulmadı | 48 / 15 | 70% / 67% | 60% (30) / 88% (8) | |
Yorum: karşılaştırılabilir gruplarda fark ya küçük ya da yön değiştiriyor (ipucusuz: S<1'de yeniden sorulan lehine, S 1–5'te aleyhine; n 8–30). Fayda kanıtı yok (veri yetersiz, ama büyük bir fayda olsaydı görünürdü). Teşhis değeri var: yeniden sormada yanlış → ertesi gün %30.
Pay: cevapların %12'si (B) / %14'ü (C) yeniden sorma; Çalış turlarının %81'inde ≥ 1; tur başına 1,72 (13,9 cevaplık turda).

## 5. Aynı gün aynı öğe 2+ kez — diğer durumlar
19.11–4.12 (1237 cevap, 311 = %25 aynı gün 2.+ soru): tekrar:1 152, ikinci 83, kural kartı → artOb 38, aynı gramer konusu 30 (arada medyan 25–38 cevap, ≤ 5 cevap: 0), hayalet gramer 7 (arada ~53 cevap). Akşam tekrarı 19.11'den beri 0 satır (tek oturumlu günler: akşam kartı koşulu tutmuyor); kurtarma / artset aynı gün aynı öğeye düşmemiş.
19.11 öncesi akşam tekrarı (≥ 8 saat sonra): önceki doğru → %83 (63), önceki yanlış → %39 (23): uzun aralıklı aynı gün sorma ayırt ediyor, tur içi sorma (yukarıda %78–93) etmiyor.
Gramer: aynı konu aynı gün tekrar ≤ 5 cevap içinde yok (sorun değil).

## 6. Genel: "az önce gösterileni sormak" (≤ 5 cevap)
| dönem | cevap | ≤ 5 cevap önce gösterilmiş | tur başı (Çalış) | türler |
|---|---|---|---|---|
| < 19.11 | 3956 | 725 (18%) | 3,44 / 18,7 | yanlış-panel 388, tanıtım 181, önceki doğru 149, kart 7 |
| 19.11–4.12 | 1237 | 224 (18%) | 2,52 / 13,8 | yanlış-panel 134, tanıtım 52, kart 38 |
| yeni sürüm | 107 | 23 (21%) | 2,88 / 14,6 | yanlış-panel 12, tanıtım 8, kart 3 |
Tur başına dağılım (19.11–4.12): 0 → 7 tur, 1 → 16, 2 → 23, 3 → 18, 4 → 18, 5 → 6, 6 → 1. Yani hemen her turda 2–4 soru "az önce gördüğünü yaz".
Oturumlar (oturum.out): 16 öğrenme gününün 11'inde tek oturum (5–25 dk), turlar art arda → tur sınırı zaman aralığı değil.

---

## Öneriler (öncelik sırasıyla)
1. **Kural kartından sonra aynı turda o ismin artikeli sorulmasın; kart kalıcı olmasın.** 48/48 kart 0 cevap / 3 sn sonra soruldu, 46/48 doğru ve hepsi a3 yazıldı; kartlı isimlerin sonraki 27 artikel cevabının 26'sı yine kart arkasında → artikel kartsız hiç sınanmamış (yazmada kartsız %29 hata, kart öncesi %48 doğru). Kart göster → hafızaya hiçbir şey yazma → artikel ertesi gün kartsız sorulsun; kart en çok "son kartsız artikel cevabı yanlışsa" ve isim başına haftada 1.
2. **Aynı turdaki yeniden sormayı (tekrar:1) kaldır; yanlış öğe ertesi günün ilk turuna.** Turların %81'i, cevapların %12–14'ü; panelde zaten düzeltti (194/237); 37 sn sonra %78 doğru (≤ 30 sn %84) = kısa süreli kopya; sonraki güne fayda ölçülemedi (63% vs 50%, ipucusuz 62% vs 64%, n 11–66). Oturumlar tek parça olduğu için "sonraki tur" da 1–2 dk demek: aynı oturuma değil ertesi güne bırak. (Teşhis değeri ertesi günün sorusuyla zaten alınıyor: vade yarın.)
3. **Tanıtılan kelimenin aynı turdaki "ikinci hatırlama"sı hafızaya yazılmasın (S 2.3 / 0.2 yerine "tanıtıldı, sınanmadı"); ilk kalıcı yazım ertesi günün ilk sorusu.** İkinci-doğru, sonraki ipucusuz cevabı öngörmüyor (%50 vs sorulmayan %55; bütün dönemler aralıktan bağımsız %46–50); not 3/4 ayrımı yok (hepsi 2.3); isimde artikel de a3 yazılıyor (24), oysa tanıtım artikeli 1 dk önce gösterdi.
4. **İkinci hatırlama kalacaksa en az ~8 cevap / 3 dk sonra, ipucusuz ve yalnız "bugün yeniden göster" kararı için.** 4–5 cevapta ertesi gün %73, 6+ cevapta %84 (n 48 / 31; ön testli 66% vs 84%); aynı turda yanlışsa ertesi gün ilk sırada tanıtım kartıyla. Tur içinde süreyle doğruluk değişmiyor (≤ 30 sn %70, 1–3 dk %68) → kesin bir "doğru dakika" verisi yok, ölçüt ertesi gün.
5. **Panelde ya da kartta görülen artikel aynı gün hiç yazılmasın** (yeniden sormadaki 44 a3, ikincideki 24 a3/a1, karttaki 48 a3): artikel hafızası yalnız o gün o ismin artikeli gösterilmeden önce verilen cevapla.
6. **Ölçümü tamamla (veri yetersiz alanlar):** yeniden tanıtım kartı ve "Biliyorum, sonra sor" log'a yazılmıyor; her cevap satırına `gördü:<n cevap>/<sn>` (öğe bu gün en son ne zaman gösterildi) etiketi ekle. Yeni sürümde 107 cevap / 9 tanıtım / 3 kart var: 1–3 önerisinden sonra 1–2 hafta "tanıtım/yanlış → ertesi gün ilk ipucusuz cevap" oranı yeniden ölçülsün (bugünkü taban: ikinci-doğru %50, yanlış-yeniden-sorulan %62).
