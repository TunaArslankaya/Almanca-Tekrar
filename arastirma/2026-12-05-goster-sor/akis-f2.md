# f2 — göster → sor yolları (kod + canlı iz), 5.12

## Özet (10 satır)
1. Ekranda gösterip kısa süre sonra soran 9 yol var. Dördü **0 ara soruyla** soruyor: kural kartı → artOb, yeniden tanıtım ("hatırlatma") kartı → soru, tanıtım → ikinci hatırlama (sırada vadeli yoksa) ve "Biliyorum, sonra sor" → ön test (`ertYoklama('hemen')`).
2. Canlı izde (19 tur, 274 kart, gerçek kayıt + log): kural kartı 10/10 ve hatırlatma kartı 5/5 olayda soru **hemen arkasından** geldi. Tekrar sırası boşken tanıtım → ikinci 4/4 olayda 0–1 ara soruyla geldi. Yanlış → yeniden sorma 0–3 arada 6 kez görüldü; tur sonundaki uzatma bunu 1–2 araya çekiyor.
3. Gerçek log (28.11–5.12): 22/22 kural kartında ara 0 ve her biri artikel hafızasına a3 yazdı. Tanıtım → ikinci 36/41 olayda 4–6 ara soruyla geldi (Tuna'nın gördüğü "1 dk sonra soruyor" durumu bu).
4. **En ağır hata (4.12'den beri)**: ikinci hatırlama yaz0 olarak soruluyor ama ipucu düğmesine basılmayınca `ipucuKapat` onu `yaz`'a çeviriyor. Sonuç: 1 dk önce gösterilen kelime ipucusuz sayılıyor → pk 1, bm 2, ds 1, "bu turda ipucusuz" +1, "bu hafta oturan" +1. 28.11'den beri tanıtılan 38 kelimenin 30'u yalnız böyle "oturan" listesine girmiş.
5. Hatırlatma kartında da aynısı oluyor ("kısa bir bakış, birazdan sorulacak"): hemen sonraki bos0 / yaz0 ipucusuz sayılıyor. İzde takılan v202'nin pk'si 0 → 1, bm'si 0 → 2 oldu; n0168'in bm'si 1 → 2, x1550'nin pk'si 0 → 1.
6. Yanlıştan sonraki yeniden sormada anlam hafızası yazılmıyor (doğru) ama **artikel yazılıyor**: kelime yanlış olunca ilk cevap artikeli notlamıyor, 1–3 soru sonraki tekrar (panel az önce "die X" gösterdi) artikeli a3 diye yazıyor. 28.11'den beri ~25 satır.
7. `oturumIsle` yanlış için at = adım + 3..5 koyuyor, ama `Kern.sec` 7. adım (malzeme yoksa sırasını beklemeden, yalnız son soru hariç) ve `turBitti` uzatması (`yer + 2`) bunu **1 ara soruya** indiriyor. Tur bitince kuyruk atılıyor (`turBaslat` ot'u sıfırlıyor).
8. Güvenli yollar: gramer hayaleti (≥ 8 soru ve ≥ 5 dk; turda tek gramer sorusu), metin boşluğu (bugün sorulmuş öğe girmiyor), Zayıflar yedeği (son 7 soru hariç), paket "önce okudu" (not ≤ 2). Okurken bakılan kelime → aynı gün ön testte "biliyordun" olabiliyor (log'da yalnız 2 örnek, düşük öncelik).
9. Öneri: tek kural "gösterilen öğe aynı turda en erken N = 6 başka sorudan sonra (ön test ve gramer de sayılır); sığmazsa sonraki tura taşınır, bugün olmazsa ertesi gün". Bunun için 7 noktada küçük değişiklik gerekiyor (C bölümü).
10. Hafıza önerisi: gösterimden sonra aynı gün gelen cevap ("gösterim sonrası": ikinci, rt, kural, kuyruk) yalnız ipuçlu yazılsın: pk / bm / ds / ipucusuz / oturan sayılmasın, S ≤ 1 gün (vade yarın 04:00), artikel yazılmasın. Kelimenin gerçek ilk sınavı ertesi günün ilk sorusu olsun.

Betikler: `akis/f2/iz.js` (canlı iz), `akis/f2/analiz.py` (olay → aralık), `akis/f2/gercek_log.py` (gerçek log). Çıktılar: `akis/f2/analiz_cikti.txt`, `akis/f2/gercek_log_cikti.txt`, `akis/f2/olaylar.json`. Senaryo klasörleri `akis/f2/s1…s6/` (her kart + yanlış panelinin ekran görüntüsü, `kayit.json`). Örnekler: `akis/f2/ornekler/`.

---

## A) Kod yolları

"Ara" = gösterim ile aynı öğenin sorusu arasında giren başka soru sayısı. `ot.adim` yalnız m / art / kok / gram cevaplarıyla artar (`Kern.oturumIsle`). Ön test (yoklama) cevabı `oturumIsle`'ye girmez, `ot.adim`'i artırmaz (app.js `cevapIsle` 4483–4495). Tanıtım ve kartlar sayılmaz.

| # | Yol | Kod | Garanti edilen en az ara | Hafızaya / sayaçlara etkisi |
|---|---|---|---|---|
| 1 | **Tanıtım → ikinci hatırlama** | app.js `tanitDevam` 3541 → `partiIlerle` 3561 → kern.js `partiBasladi` 1259–1265: `at = a + 4 + i`, b 2, biçim `yaz0` (cümle içi kelimede `bos0`, klavyesizde `sec`) | **Normalde 4** (parti başına +i). **Tekrar sırası boşsa 0**: kern.js `sec` 7. adım 1214–1218. Bekleyen `ikinci` varken yeni parti açılmıyor, bekleyen kuyruk "sırasını beklemeden" geliyor; dışarıda kalan yalnız `son1` (son cevaplanan öğe), tanıtım kartı ise `gecmis`'te yok | Günün ilk kalıcı anlam yazımı (kern.js `uygula` 254–257, `yeniGun`). Soruda `ipGizli`; ipucu açılmazsa app.js `ipucuKapat` 4059–4066 yaz0'ı `yaz`'a çeviriyor → `PK_BICIM` → pk 1, bm 2 (`BICIM_B.yaz`), ds 1, S 2,31 (not 3; hızlı not 4 `HIZLI_KAPI` S ≥ 7 olmadığı için 3'e iniyor), vade yarın 04:00. app.js 4408: `tur.ipucsuz`'a giriyor (kuyruk hariç tutulmuyor; CLAUDE.md 4.12'deki "saymaz" sözü yalnız 4478'deki seviye çipi için doğru). 4409: pk 0 → 1 olduğu için `oturanEkle`. Yanlışsa aynı turda yeniden sorulmuyor (kern.js 1249 `secim.neden !== 'ikinci'`) |
| 1b | Ön test yanlış → panel (doğrusu) → tanıtım (`yoklamaDan`) → ikinci | app.js `cevapIsle` 4491–4494 tanıtımı `tanitSira`'nın başına koyuyor; sonra 1 ile aynı | Panel → tanıtım 0; tanıtım → ikinci: 1 ile aynı (4, sıra boşsa 0) | 1 ile aynı. Kelime 1 dakikada üç kez görünüyor: ön test, panel, kart |
| 2 | **"Biliyorum, sonra sor"** (yalnız doğrudan tanıtımda; ön testten gelende düğme yok) | app.js `tanitSor` 3576–3582 (`at = adım + YOKLAMA_ARA (5)`), `ertHazir` / `ertYoklama` 3496–3505; `zeige` 3471 (sırası gelince), 3481 `ertYoklama('hemen')` (`sec` → `bitti`), 3458 (`'son'`: tur dolunca, ERT_MIN 2 cevap önce ertelenmişse) | 5 (adım). **'hemen' 0**, 'son' 2 | Ön test doğruysa "zaten biliyorsun": S 8,3, pk 1, bm 2, vade ≤ 14 g (kern.js 245–250). Kelimeyi az önce kartta görmüş olduğu hâlde |
| 3 | **Yeniden tanıtım ("hatırlatma") kartı** | kern.js `m1` 1062–1069 (`yenidenTanit`: R < 0,35 ya da zayıf çekirdek; turda ≤ 1, günde ≤ 2), takılan yuvası 1129–1136; app.js `zeige` 3483 (kart + `ot.bekleyen`), `tanitDevam` 3550 (kısa → `zeige`), 3475 (bekleyen seçim hemen) | **0** (tasarım gereği; kart üstünde "kısa bir bakış, birazdan sorulacak") | `uygula` 251: rtC = RT_OFS (+1 büyüme ofseti) var. Ama biçim yaz0 / bos0 iken `ipucuKapat` onu yaz / bos yapıyor → **pk +1, bm ↑, ds +1, ipucusuz sayaç**. Takılan çıkış sayacı `tkD`'ye de doğru sayılıyor (çıkış ipuçlu doğruyla da açık). Kartın kendisi loglanmıyor (yalnız `S.items[id].rtGun`) |
| 4 | **Artikel kural kartı** | kern.js `artSecim` 1166–1172 (`art.lapses ≥ 5` → `kuralKart`); app.js `zeige` 3485 → `kuralKartGoster` 1070–1075 (isim başına günde 1, `gs.kk`), `frageKuralKart` 1051 (artikel bandı, ismin artikelli hâli, kural, 3 örnek), `tanitDevam` 3545–3548 (log `art;…;kural kartı`) → `zeige` 3475 bekleyen flaş | **0** | Flaş / artOb artikel hafızasının günün ilk yazımı: a3, S büyüyor (izde x1460 art S 8,2 → 11,6; n0207 7,8 → 11,2). Gerçek log 28.11–5.12: 22/22 olayda a3 yazıldı |
| 5 | **Sonuç paneli (doğrusu + "doğrusunu bir kez yaz") → yeniden sorma** | kern.js `oturumIsle` 1246–1253: `at = adım + 3 + rnd·3` (3–5), turda öğe başına 1, ikinci / kartlı öğe hariç; biçim kanıtlıda yaz / bos, değilse yaz0 / bos0 | Normalde 3. **`sec` 7. adım** (1217) malzeme yoksa sırasını beklemeden getiriyor (yalnız `son1` hariç) → **1**. **`turBitti` uzatması** (app.js 5422–5438): tur dolunca `at = max(…, yer + 2)` → **1**; sığmazsa tur bitiyor ve kuyruk atılıyor (`turBaslat` 5411 ot'u sıfırlıyor) | Anlam yazılmıyor (aynı gün; `hafıza:yazılmadı`). **Artikel yazılıyor**: ilk cevapta kelime yanlışsa artikel notlanmıyor (kern.js `notVer` default) → yeniden sormada art günün ilk yazımı (a3). `tur.ipucsuz` sayacına giriyor (app.js 4408). Seviye çipine girmiyor (4478) |
| 6 | **Artikel mini seti** (artikel yanlışı → aynı kuraldan 2–3 isim) | app.js `artSetKur` 1077–1090: `at = adım + i` (0, 1, 2); `cevapIsle` 4499 | Başka isim ama panel kuralı az önce gösterdi; **0** | Yan kural (vadeli ya da R < 0,9 ise, günün ilk cevabıysa yazıyor) |
| 7 | **Yarım öğe** (listeden / okumadan "öğrenmeye ekle") | app.js `tanitGoster` 3535–3539: `kisa` = yarım ve `seit` var, `tanit` yok; `tanitDevam` 3550: tanitSira'daysa normal parti yolu | 1 ile aynı (ikinci 4 sonra, sıra boşsa 0) | 1 ile aynı |
| 8 | **Akşam turu** | kern.js `aksamSec` 982–997: bugün tanıtılan %75 yaz0 (saatler sonra, sorun değil); bekleyen kuyruk 993–995 hemen (`son1` hariç) | Yanlış → yeniden: **1** (aday kalmadıysa) | Akşam istisnası (`uygula` 222–224) yalnız ≥ 4 saat önce yazılmışsa: aynı turdaki yeniden sorma yazılmıyor. Artikel sızıntısı (5) burada da var |
| 9 | **Zayıflar** | app.js `sec` 566–576 (yedek: son 7 soru hariç); Kern.sec kuyruk ve 7. adım aynı | Yedekte 7, kuyrukta 5 ile aynı | Günde tek yazım |
| 10 | Gramer: "Kuralı göster" | gramer.js 940 (`kural-ac`), ipuçlu sayılıyor; turV kolay ≤ 1 gün (CLAUDE.md 4.12) | Aynı soru (0), ama ipuçlu notlanıyor | Doğru işleniyor |
| 11 | Gramer hayaleti | gramer.js `hayaletHazir` 373–377 (adım 1: ≥ 5 dk ve aynı oturumda ≥ 8 soru), 1133–1145; turda tek gramer sorusu | ≥ 8 | Konu kartı değişmiyor. Güvenli |
| 12 | Okuma / ünite / paket | Paket: "Önce metni oku" → not ≤ 2 (app.js 2294); metin boşluğu bugün sorulmuş öğeyi almıyor (kern.js 1118 `h.gun !== g`); **okurken bakılan kelime** (`lesen-wort`) yeni sıranın başına geçiyor (kern.js `yeniSira` 856/873) ve ön test adayı (`yoklamaAday` 915) | Zaman aralığı (dakikalar) | Ön testte "biliyordun" → S 8,3, bm 2. Gerçek log'da yalnız 2 olay (10.10 ve 10.18) |

Not: Kern.sec 1. adım kuyruğu yalnız `at ≤ adım` iken alıyor. Kısa yolların hepsi 7. adımdan ("sırası gelmeden", 1210–1218), `ot.bekleyen`den (3475) ve `turBitti`'den geliyor.

## B) Canlı iz

Kurulum: `akis/f2/iz.js` dosyası `inceleme5`'in index.html'ini Playwright'la açıyor (timezone Europe/Berlin, mobil 390×844, `tests/surucu.js` `durum` / `adim`). Gerçek `log/zustand.json` yükleniyor, gerçek log'un son 2000 satırı `almanca-tekrar-log`'a konuyor. Saat: bugün 21:00 ya da yarın 09:30 (`__off`). Tur `__tekrar.starte('akis')` ile başlıyor; her kart (aktuell'e damga) kaydediliyor: typ, id, bicim, sel.neden / kaynak, kisa, kuralKart, yoklamaDan, adım, tur.n, kuyruk, cevaptan sonraki log satırları ve hafıza (m.S / pk / bm, art). Yanlışta panelin ekran görüntüsü de alınıyor.

| Senaryo | Gün | Doğruluk | Tur | Kart |
|---|---|---|---|---|
| s1_bugun_60 | 5.12 21:00 | 0,6 | 4 | 55 |
| s2_bugun_85 | 5.12 21:00 | 0,85 | 3 | 43 |
| s3_yarin_60 | 6.12 09:30 | 0,6 | 4 | 67 |
| s4_yarin_85 | 6.12 09:30 | 0,85 | 3 | 43 |
| s5_bos_60 (bütün vadeler +40 g) | 6.12 | 0,6 | 4 | 51 |
| s6_bos_85 (vadeler +40 g) | 5.12 | 0,85 | 2 (3.'sü boş) | 15 |

Toplam 19 tur (+1 boş), sayfa hatası 0.

Olay → aynı öğenin sonraki sorusu (`analiz.py`):

| Gösterim türü | Olay | Aynı turda soruldu | ara 0 | 1 | 2 | 3 | 4–6 | 7+ | Turda yok |
|---|---|---|---|---|---|---|---|---|---|
| kural kartı | 10 | 10 | **10** | 0 | 0 | 0 | 0 | 0 | 0 |
| hatırlatma kartı (rt / takılan) | 5 | 5 | **5** | 0 | 0 | 0 | 0 | 0 | 0 |
| tanıtım (ön testten) → ikinci | 14 | 13 | **3** | **1** | 0 | 0 | 8 | 1 | 1 |
| ön test paneli → ikinci | 14 | 13 | 3 | 1 | 0 | 0 | 8 | 1 | 1 |
| yanlış / küçük paneli → yeniden sorma | 44 | 11 | 0 | **2** | **2** | **1** | 3 | 3 | 32 (+1 sonraki tur) |
| artikel paneli → artset (aynı kural, başka isim) | 2 | 2 | **2** | – | – | – | – | – | – |

0–3 aralı örnekler ve hafıza etkisi (ayrıntı `analiz_cikti.txt`):
- Kural kartı x1460 / n0207 her senaryoda turun ilk kartı. Kartın hemen arkasından artOb geldi, doğruysa a3 yazıldı. Örnek: `ornekler/s1_000-t1-tanit-x1460.png` → `s1_001-t1-artOb-x1460.png`.
- Hatırlatma kartı → hemen bos0 (takılan yuvası). Kart "kısa bir bakış, birazdan sorulacak" diyor, soru bir sonraki ekran. v202: önce pk 0 / bm 0 / S 0,05; ipucu açılmadan doğru → **pk 1, bm 2**. Örnek: `ornekler/s3_043-t3-tanit-v202.png` → `s3_044-t3-bos0-v202.png`. n0168 (s4 #15 → #16, yaz0 → yaz): pk 0 → 1, bm 1 → 2.
- Tekrar sırası boşken tanıtım → ikinci: s5 n1175 (#33 → #34) ve v559 (#48 → #49) ara 0; s6 n0511 ara 0, n0126 ara 1 (araya yalnız bir ön test girdi). Hepsi `bicim:yaz` (ipucu açılmadı), `not:m4,a3` (uygula 3'e indiriyor), sonra **S 2,31, pk 1, bm 2**. Örnek: `ornekler/s5_032-t3-yoklama-n1175.png` (ön test) → `s5_032-t3-sonuc-n1175.png` (panel) → `s5_033-t3-tanit-n1175.png` (kart) → `s5_034-t3-yaz0-n1175.png` ("bugün öğrendin: hatırla", hemen sonraki ekran).
- Yanlış → yeniden sorma: s3 tur 2'de w0580 (#29 → #31) ve n0168 (#30 → #32) ara 1; ikisi de tur sonu uzatmasından (at 12 → 11). s3 tur 3'te w0047 / n0758 ara 2: art arda 3 yanlış, uzatma ikisini 13–14. cevaba sıktırdı, üçüncüsü (n1375) atıldı. n0168 ve n0758'in tekrarı **`not:a3`** yazdı (artikel sızıntısı). Örnek: `ornekler/s3_029-t2-sonuc-w0580.png` → `s3_031-t2-yaz-w0580.png`; `s3_030-t2-sonuc-n0168.png` → `s3_032-t2-yaz0-n0168.png`.
- Artset: `ornekler/s3_040-t3-sonuc-n1407.png` (panel kuralı gösteriyor) → `s3_041-t3-artikel-n0500.png` (ara 0).
- "Biliyorum, sonra sor" izde hiç görülmedi: bütün partiler önce ön test yapıyor, düğme yalnız doğrudan tanıtımda var. Bu yüzden `ertYoklama('hemen')` yolu yalnız kodda tespit edildi.
- Yan bulgu: s5 tur 3'te ön test kotası 12 ön testi art arda açtı. Tur 12 cevapla bitti ama `ot.adim` 2'de kaldı (ön test adımı ilerletmiyor).

Gerçek log, 28.11–5.12 (`gercek_log.py`):
- kural kartı: 22 olay, **22'si ara 0**, 22'si a3 yazdı (5.12'de 20:02:05 das Risiko, 20:02:53 das Mittel).
- tanıtım (ön testten): 41 olay. 28'i ara 4–6, 8'i 7+, hepsi yazıldı (ikinci = günün ilk anlam yazımı). Doğrudan tanıtım: 8 olay, 3'ü 4–6.
- yanlış / küçük: 241 olay. 147'si turda yeniden sorulmadı, 36'sı ara 1–3 (32'si yazılmadı), 58'i ara 4+. Artikel: ~25 yeniden sorma satırı `not:a3` (örn. 2026-12-04 23:23:30 die Diskussion, 23:24:24 die Kindheit, 23:27:09 das Referat).
- İkinci 28.11'den beri 42 kez: 4.12 öncesi `yaz0` (ipuçlu), 4.12'den sonra 7'si `yaz` (5'i doğru) → ipucusuz yazılmış. Bugünkü kayıtta tanıtılan 38 kelimenin 30'u `S.oturan`'da.

## C) Tek kural önerisi

**Kural.** Ekranda gösterilen öğe (tanıtım kartı, hatırlatma kartı, kural kartı, sonuç panelindeki doğrusu, "Biliyorum, sonra sor" kartı) aynı turda en erken **N = 6 başka sorudan** sonra sorulur. Sayıma ön test ve gramer de girer, kartlar girmez. Sığmazsa sonraki tura taşınır (`session` düzeyi, aynı gün). Bugün olmazsa ertesi güne kalır: normal vade, ilk soru gerçek sınav. Aynı turdaki bu hatırlama "gösterim sonrası" sayılır: ipuçlu yazılır ya da yalnız log'a.

Ortak altyapı:
- **Sayaç**: `ot.soruN` (her cevapta +1: m / art / kok / gram ve ön test). Bugün ön test `ot.adim`'i artırmıyor. `ot.adim` aynı kalsın (parti / gram / metin pencereleri ona bağlı), ayrı sayaç eklensin: app.js `cevapIsle` (ön test dalı 4483 ve 4497) + gram 3634.
- **Gösterim kaydı**: `ot.goster[id] = ot.soruN` (tanitDevam, kısa kart, kural kartı, panel açılışı `sonucPanel` falsch / fast). Kuyruk girdisine `min = goster + N` alanı.
- **Kern.sec** (kern.js 1085 ve 1217): kuyruk seçiminde `k.at ≤ adim && (k.min == null || k.min ≤ o.soruN)`. 7. adımdaki "sırasını beklemeden" dalı da `min`'e uysun (`son1` istisnası yetmez). Malzeme yoksa tur "şimdilik bu kadar" ile biter, bekleyen kuyruk taşınır.
- **Taşıma**: app.js `turBaslat` (5403/5411): `session.tasinan = eski ot.kuyruk.filter(neden ∈ {ikinci, yanlis, rt, kural})`. Yeni `ot.kuyruk`'a konur; `min` kalan farkla korunur (tur sonu ekranı da zaman), en az 2 soru. Günü geçerse (`gun4` değişti) atılır.

Yol yol:
1. **Tanıtım → ikinci** (kern.js `partiBasladi` 1264): `at = a + 4 + i` → `min = soruN + N + i` (ikincinin `at`'i adımla kalabilir). 7. adım kuralı yukarıda.
   Yan etki: 12'lik turda parti adım 3–5'te açılıyor; 3'lü partinin üçüncüsü soruN ≈ 3 + 6 + 2 = 11'de. Çoğu sığar, sığmayan sonraki tura geçer. `ot.parti` "bekleyen ikinci varken yeni parti yok" kuralı (1216) sonraki turda taşınan ikinciler için de geçerli olmalı; yoksa ikinci partiden önce sorulmaz.
   Tur hiç açılmazsa ikinci yapılmaz; öğe `tanit` + `yarim` kalır. `yeniSira` (854) yarımı başa alıyor ama "kısa hatırlatma kartı" tekrar gösterir. Bunun yerine: ikincisi yapılmayan bugünkü tanıtım ertesi gün kartsız, ipucusuz ilk soru olarak gelsin (`yarim && tanit` → kartsız yaz).
2. **Hatırlatma kartı** (app.js `zeige` 3483, kern.js `m1` 1062–1069, takılan 1129–1136): kart gösterilsin, soru `ot.kuyruk`'a `{ neden: 'rt', min: soruN + N, bicim: yaz0 / bos0 }` olarak girsin, `ot.bekleyen` kaldırılsın. Kart metni "birazdan sorulacak" → "bu turun sonunda sorulacak".
   Daha basit seçenek: kartı kaldırıp öğeyi ipuçlu biçimle doğrudan sormak (kart + soru = tanıma). Kartın amacı "ipucu" olduğu için soru sonraki tura kayarsa kartın etkisi de azalır.
   Takılan yuvası (`o.takilan`) adım ≥ 6'da açılıyor. 6 sonrası 12'lik turda sığmaz, taşınır. Takılan çıkışı (`tkD`) ancak ipucusuz soruyla sayılsın (4. maddeye bakın).
3. **Kural kartı** (app.js `kuralKartGoster` 1070, `tanitDevam` 3545; kern.js 1171): **sırayı ters çevir**. Önce flaş / artOb gerçek sınav olarak sorulsun ve hafızaya yazılsın. Kural kartı yanlış ya da `kuralKart` bayrağında cevaptan **sonra** geri bildirim olarak gösterilsin (panelin yerine). Aynı turda yeniden sorma yok; kart günde bir kalır.
   Yan etki: artikel S'i artık "kart + hemen flaş" ile büyümez (22/22 a3 sızıntısı kapanır). `ART_TUR_TOP` sayımı değişmez.
4. **Panel → yeniden sorma** (kern.js `oturumIsle` 1251; app.js `turBitti` 5431–5436): `at = adım + 3..5` yanında `min = soruN + N`. `turBitti` uzatmasında `enErken = yer + 2` → `goster + N + 1`, sığmazsa **sonraki tura taşı** (şimdi atılıyor).
   Yan etki: tur uzatması (TUR_UZAT 3) çoğu zaman gereksiz kalır, tur boyu sabitlenir. Kuyruk tur sonunda kalır, sonraki turun başında N'i tamamlayınca gelir.
   **Artikel sızıntısı**: app.js `hafizaYaz` 4371: `sel.kaynak === 'kuyruk'` (yanlis / artset / ikinci değil) ve `neden === 'yanlis'` ise `not.a = null`. Artikel panelde gösterildi; artikel hafızası ertesi gün sınansın.
5. **Artikel mini seti** (app.js `artSetKur` 1087): `at = adım + i` → `min = soruN + 2 + i` (başka isim; kuralı uygulama alıştırması). Hafızaya hiç yazmasın, yalnız log (`hafıza:yazılmadı`). Şu an yan kuralla yazabiliyor.
6. **"Biliyorum, sonra sor"** (app.js `ertHazir` / `ertYoklama` 3496–3505, `zeige` 3481): 'hemen' modu `n − n0 ≥ N` istesin. Yoksa tur bitsin; kelime yeni kalır ve sonraki turun partisinde ön testle gelir (`ot.filtre` sonraki turda sıfırlanıyor, zaten öyle). 'son' modu `ERT_MIN` 2 → N.
7. **Akşam** (kern.js `aksamSec` 993–995) ve **Zayıflar** (kuyruk yolu): aynı `min` filtresi. Akşam turu tek tur olduğundan taşınamayan yeniden sorma atılır (zaten ertesi gün vadeli).
8. Okurken bakılan kelime (kern.js `yoklamaAday` 915): bugün `lesen-wort` satırı olan kelime ön test adayı olmasın (doğrudan tanıtım). Düşük öncelik.

Aynı turdaki hatırlamanın hafızaya yazımı (öneri):
- `Kern.uygula`'ya `opts.gosterim` (sel.neden ∈ {ikinci, rt} ya da `sel.yenidenTanit` ya da bugün `ot.goster[id]` var):
  - `pkSay = false`, bm yükselmez (ipuçlu sayılır: `ipuclu = true`), ds değişmez, `BUYUME_TAVAN_IPUCLU`, hızlı not 4 yok.
  - S tavanı ≈ 1 gün (yeni kelimede `FSRS.review({}, 3)` S'i 2,31 → `min(S, 1)`); vade yarın 04:00 (yeniGun zaten öyle).
  - Takılan çıkışına (`tkD`) ve emekliliğe sayılmaz.
- app.js: `ipucuKapat` (4059) `q.sel.neden ∈ {ikinci, yanlis, rt}` ya da bugün gösterilmiş öğede biçimi çevirmesin. Daha iyisi o soruda ipucu düğmesi hiç olmasın, biçim yaz0 / bos0 kalsın. 4408 `tur.ipucsuz` ve 4409 `oturanEkle` `sel.kaynak === 'kuyruk'` ve `gosterim`'de çalışmasın (4478'deki seviye çipi bunu zaten yapıyor).
- Alternatif (daha sade): ikinci hatırlama yalnız log'a yazılsın (`not:-`). Kelimenin ilk kalıcı yazımı ertesi günün ilk cevabı olsun; tanıtım günü `m` yerine `yarim` + `tanit` kalır, `yeniSira` yarımı ertesi gün kartsız soruya alır. Bunun için `kota` (yeni sayımı `yeni4`), `bugunYarim` ve `aksamAdaylar` ("bugün tanıtılan") gözden geçirilmeli. Günde tek kalıcı yazım kuralı bozulmaz: tanıtım günü yazım yok.

Yan etkiler toplu:
- **Tur boyu**: N = 6 ile 12'lik turda parti + ikinci çoğu zaman sığar, yanlış tekrarlarının bir kısmı sonraki tura geçer. TUR_UZAT neredeyse hiç devreye girmez.
- **Günde tek yazım**: değişmez. Yeni olan, gösterim sonrası yazımın ipuçlu ve sınırlı olması.
- **Kuyruğun tur sonunda kalması**: yeni `session.tasinan` gerekir. `bekleyen` / `arka planda kapandı` yolları (`localStorage almanca-tekrar-bekleyen`) etkilenmez. Senkron (`zustand`) etkilenmez: session alanı kaydedilmiyor.
- **Kota**: değişmez. Ama ikinci sonraki tura kayınca "bekleyen ikinci varken parti yok" kuralı yeni partiyi bir tur geciktirebilir. Taşınan ikinciler yeni turun ilk N sorusunda çıkmalı.
- **Sim / testler**: `tests/sim_akis.js` (`ikinci: 0.8` başarı modeli), `test_kern.js` partiBasladi / oturumIsle beklentileri, `e2e_yoklama.js` ('hemen' davranışı), `e2e_aksam.js` güncellenmeli.

## Öncelik sırasıyla 6 öneri
1. **Gösterim sonrası cevap ipucusuz sayılmasın**: ikinci, hatırlatma kartı sonrası ve kuyruk tekrarında `ipucuKapat` biçimi çevirmesin. `uygula`'da pk / bm / ds / tkD yazılmasın, S ≤ 1 gün olsun. `tur.ipucsuz` (app.js 4408) ve `oturanEkle` (4409) kuyruğu saymasın. Tek satırlık düzeltmelerle "biliyor" sayımını hemen düzeltir.
2. **Kural kartı sırasını ters çevir**: önce flaş / artOb (gerçek sınav, yazılır), kart sonra geri bildirim olarak gelsin, aynı turda yeniden sorma olmasın. 22/22 "ara 0, a3" sızıntısını kapatır.
3. **Yeniden sormada artikel yazımı kapansın** (`hafizaYaz`: kuyruk / yanlis → `not.a = null`). Artset hafızaya hiç yazmasın.
4. **Ortak `min` kuralı (N = 6, `ot.soruN`)**: Kern.sec 1. ve 7. adım, `turBitti` uzatması, `ertYoklama('hemen' / 'son')`, `aksamSec` aynı filtreye uysun. 7. adımdaki "sırasını beklemeden" dalı kalksın.
5. **Kuyruğu sonraki tura taşı** (`turBaslat` → `session.tasinan`, aynı gün). Sığmayan ikinci / yeniden sorma atılmasın, bir sonraki turda N'i tamamlayınca gelsin; bugün tur yoksa ertesi gün normal vade.
6. **Hatırlatma kartını sorudan ayır**: kart sonrası soru en erken N soru sonra ya da sonraki turda. Kart metni "birazdan sorulacak" yerine "turun sonunda". Takılan çıkışı yalnız gösterimsiz cevapla. Okurken bakılan kelime aynı gün ön teste girmesin (düşük öncelik).
