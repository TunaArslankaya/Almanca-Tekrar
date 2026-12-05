# "Göster → sor" denetimi (5.12, commit edilmemiş diff) — rapor

Betikler: <çalışma klasörü>/dogrula/v1/
(k1–k6.js: Kern, DOM'suz; e_*.js: Playwright, gerçek uygulama). Depoya dokunulmadı. `node tests/test_kern.js`: 940 geçiyor.

## Kanıtlanmış hatalar

1. **Zayıflar: hatırlatma kartından hemen sonra aynı öğe soruluyor; aynı öğe turda iki kez** (e_zayif.js, e_zayif2.js)
   app.js:569–577 Zayıflar yedeği (`r.tur === 'bitti'`) yalnız son 7 cevaba (`son`) bakıyor; `it.rtGun`, turda cevaplanmış öğe, kart yok.
   Kart `gecmis`'e girmediği için kart öğesi `son`'da da yok. Çıktı: `KART:n1320 → bos0:n1320(zayif)`. 9 zayıf öğeyle: `n1028, n0179` aynı turda 2. kez (sonuç paneli az önce gösterdi).
   Düzeltme: aday süzgecine `it.rtGun !== bugün`, `!(it.m.gun === bugün)` (ya da turda soruldu: `ot.gecmis` tamamı), `!Kern.gosterimYakin(it, t)` ekle.

2. **Hatırlatma kartından sonra aynı turda kök sorusu** (k1.js B)
   kern.js:513–517 `vadeliler` kök döngüsü `S.items[k.ornek].rtGun`'a (ve bugün tanıtılmaya / m.gun'a) bakmıyor. Düzensiz fiilin kartı
   (frageTanit: `formlar` er-Präsens / Präteritum / Perfekt + "Perfekt:" çipi) → hemen ardından `kok:v1 kokSatz` = kartta gösterilen biçim soruluyor.
   Düzeltme: kök döngüsünde `const io = S.items[k.ornek]; if (io && (io.rtGun === g || (io.tanit && gun4(io.tanit) === g))) return;`.

3. **Hatırlatma kartından sonra aynı turda metin boşluğu adayı** (k1.js C)
   kern.js:1191 metin adayları `it.rtGun`'u süzmüyor (bm ≥ 2 çekirdek öğe). Çıktı: kart `n1` → `metin adaylar [n3,n2,n1]`; metinKur adayları olduğu gibi aktLuecke'ye verir.
   Düzeltme: süzgece `it.rtGun !== g`.

4. **Artikel mini seti, anlamı az önce cevaplanan ismin artikelini aynı turda soruyor** (e_artset.js)
   app.js:1046 `kuralOrnekleri` + artSetKur: "bildiği isimler önce" (bilir = art || m); bugün cevaplanan (`m.gun === bugün`), turda sorulan,
   bugün tanıtılan, kural kartı gösterilen isim süzülmüyor. Çıktı: `m:n0012` (doğru, panel "die …") → `art:n0014` yanlış → kuyruk `artset:n0012, …`.
   Kural ve vadeliler'deki "anlamı bugün cevaplanan / bugün tanıtılan ismin artikeli bugün sorulmaz" kuralı artset'te yok. Kural kartı metni
   "bugün yeniden sormayacağım" da aynı yoldan bozulur (kartlı isim başka ismin artset'inde "bilir" grubunda).
   Düzeltme: artSetKur'da `ornek`'ten `m.gun === bugün`, `tanit` bugün, `rtGun` bugün, `gs4().kk` içindekiler ve `ot.gecmis` id'lerini çıkar.

5. **"Biliyorum · yarın sor" ön testlerinde tur sınırı ve "art arda değil" kuralı işlemiyor** (k4.js)
   app.js:4643 `cevapIsle` yoklama dalı `Kern.oturumIsle`'yi çağırmadan döner → `gecmis`'e `ilk` kaydı yok, `adim` ilerlemiyor; kern.js 2a
   (`gecmis.filter(x => x.ilk).length < ILK.TUR`, son soru ilk mi) iddia'yı hiç görmüyor. 8 iddia öğesiyle: `m:n19 iddia×8 art arda`, ILK.TUR 4.
   Düzeltme: iddia seçimini gecmis'e işle (ör. sec'te `ilkSecim` iddia dönünce `o.iddiaN++`; 2a ve 7. adımda say), ya da cevapIsle yoklama dalında
   `q.sel.tur === 'iddia'` için `Kern.oturumIsle(ot, Object.assign({}, q.sel, { neden: 'ilk', tur: 'm' }), …)`.

6. **Artikel hafızası "geçici hafıza" kuralının dışında** (k3.js)
   kern.js:350 `not.a` yazımı `gosterim`'e bakmıyor: tanıtım kartından 15 dk sonraki yaz0 cevabı artikel için gerçek ilk not olur (gos yok, reps 1).
   Ertesi günün doğrusu: art S 7,27, vade 14 g, reps 2; kartsız kıyas S 2,31, vade 4 g. Anlam için kapatılan "0 → 1 → 10 gün" sıçraması artikelde sürüyor
   (kart artikeli bant hâlinde gösteriyor).
   Düzeltme: art için de `gos` (ilk yazım gösterim penceresindeyse `it.art.gos = 1`, sonraki gerçek cevapta `ilkGercek`); kök için de aynı.

7. **ILK.GUN'u dolan (hiç sorulmamış) tanıtım: günlük yarım sınırını aşıyor ve kotayı yiyor** (k5.js)
   Kern (kern.js:911, 985) öğeyi yarım sayar (kotadan değil); app.js:3689 `tanitDevam` `yarim = it.yarim && !it.tanit` → tanit olduğu için false →
   `yeni4 = bugün` (kotaya sayılır), `yarimGun` yazılmaz (YARIM_GUN 3 onu görmez). 10 eski tanıtım, 6 tur: 6 yeniden tanıtım (sınır 3),
   kota.yapilan 10 > q 6, gerçek yeni 5.
   Düzeltme: tanitDevam'da `yarim = it.yarim && !(it.m && it.m.S)` (tanıtılmış ama sorulmamış = yarım) → `yarimGun` yazılır, yeni4 yazılmaz;
   ya da Kern'de bu öğeyi yeni sayıp kotadan düş — iki taraf aynı kuralı kullanmalı.

8. **Birleştirmede öğe alanları (rtGun, rtT, tanit, iddia) yerel kopyadan geliyor** (k6.js, kern.js:1570 `Object.assign({}, b, a)`)
   Telefonda bugün kartı gösterilen öğe, dizüstündeki 3 gün önceki rtGun ile birleşince dizüstünde bugün vadeli (kart → aynı gün soru).
   Telefonda bugün tanıtılan öğe, dizüstündeki 6 gün önceki tanit ile birleşince `yeniSira`'da (yeniden tanıtılır; ilkBekleyen boş).
   Uzaktaki iddia, yerel düz tanıtımla birleşince kalır (k1.js F: tanit + yeni4 + iddia birlikte).
   Düzeltme: `rtGun/rtT` için büyük olan (rtT'ye göre), `tanit` için en yeni (yeni4 / yarimGun / iddia o kopyadan) — `sonra` gibi alan alan.

9. **Arayüz metni**: hatırlatma kartı "bugün sormayacağım, yarın sorarım" (app.js:1263) — akşam turu kart ≥ 4 saat önceyse aynı gün soruyor
   (`aksamAdaylar`, test_kern "akşam: kart ≥ 4 saat önceyse aday") ve 1. maddedeki Zayıflar yolu. Metni "bu turda sormayacağım" yap ya da akşamda rtGun'u süz.

10. **Ölü kod**: app.js:4576 `if (sel.neden === 'mini') n.push('parti');` — `neden 'mini'` artık üretilmiyor. kern.js:1140 yorumu ("yanlış, mini, ikinci") eski.
    ot.bekleyen / yoklamaErt / ERT_MIN / YOKLAMA_ARA / TUR_UZAT / RT_OFS / tekrar:1 / 'ikinci' için başka kalıntı bulunmadı.

## Şüphe (yeniden üretemedim)
- **Ayır**: app.js:1161 `bilir` bugün (bu turda) tanıtılan öğeyi (`tanit`) kabul ediyor; ayirKoy / kuyrukSec ne `ot.gecmis`'e ne `rtGun` / `m.gun`'a bakıyor →
  kart / cevap paneli gösterilen öğe adım 4'te ayır sorusunda gelebilir. Gerçek kayıtta n ≥ 2 çift yok; sentetik çiftte yukKis / parti ayır'ı engelledi.
- İlk hatırlama / akşam ilk: `cumleIciMi` öğede taze cümle yoksa `yaz0` (D5 "yalnız cümle içinde" kuralı; eski partiBasladi'de de böyleydi).
- Gösterim penceresindeki yanlış cevap `m.lz`'ye lapse olarak yazılıyor (kern.js:330) → takılan girişine sayılıyor; gos "kanıt değil" mantığıyla çelişebilir.
- Metin etkinliğinde artset'te gösterilen ismin aynı turda boşluk olması (m'si yazılmadığı için `h.gun !== g` süzmüyor) — 4. maddenin türevi.

## Bulgu çıkmayanlar (denenenler)
Turda anlam vadelileri (cevaptan sonra vade ≥ yarın 04:00; yanlış = ertesiGun4), kurtarma / ısınma / momentum / takılan (kartSec → rtGun),
yeni parti → aynı tur (o.gosterilen + o.bas), 10 dk kuralı, "Yarın" ayarı, akşam `aksamSec` ilk (gosterimYakin / iddia süzgeci), Hızlı tur (iddia süzülüyor),
"+3 yeni" (yeni tur, bas), hatirlat sonsuz döngüsü (o.rtN, RT_GUN), kök → aynı turda anlam (k2.js: 27 R kombinasyonu, yakin penceresiyle olmadı),
emekliAday (reps < 2 korkuluğu), gos + akşam istisnası (ilkGercek doğru kuruluyor), kural kartı cevaptan sonra / tur sonunda gösterim.
