# d9: artOb + kök (kok / kokSatz), 70 satır

## Sayılar
- Hüküm: adil 65 · fast 4 (d9-008, d9-020, d9-022, d9-070) · falsch 1 (d9-016) · richtig 0 · tekrar 0
- Kural: artikel 37 · cekim 17 · gramer-kurali 7 · tek-harf 4 · baska-kelime 2 · bilmiyor 2 · dizilis 1

Bu dilimde Tuna'nın "1 harf yüzünden yanlış" şikâyetine pek dayanak yok: artOb'daki yanlışların hepsi gerçek cinsiyet hatası (Geduld → das, Service / Supermarkt / Roman → das, mit dem + dişil isim).
Kökteki tek harflik "yanlışlar" çoğunlukla sınanan kuralın ta kendisi (gebliebt, gewenden, beweisen ← bewiesen) ya da başka gerçek kelime (gewunden = winden).

## artOb ilkesi (cinsiyet doğru, hâl yanlış)
Bugünkü `artObPruef` kuralı doğru, olduğu gibi kalsın:
- Yazılan biçim doğru cinsiyetin başka bir hâliyse ve sorulan hâlde başka cinsiyetin biçimi DEĞİLSE → `fast` + `hâl` (d9-032/041 in dem Supermarkt, d9-038/049 der Rat/Fall, d9-047 ohne der Kritik, d9-057 auf die Flucht, d9-064 Der Wettbewerb, d9-067 an der frische Luft).
- Biçim sorulan hâlde başka bir cinsiyete de uyuyorsa (dişil isme Nom/Akk'de der; eril isme Dat'ta der) → cinsiyet hatası `falsch`. Tuna'nın geçmişi bunu doğruluyor: d9-016 / d9-050'de dişil isme der (aynı isme başka günlerde das), d9-069 mit der Zustand (önceki gün das Zustand).
  Bu yüzden d9-016'daki o günkü `fast` fazla cömertti (bugünkü kod zaten `falsch`).

## Kural önerileri (kök, `js/app.js` `stammTek1`)
1. **Partizip + sıfat eki → fast** (d9-008 gebrachten ← gebracht): kokSatz boşluğunda yazılan = hedef + e/en/er/es/em ise derece 1, etiket `fazla ek`. Dilimde tek örnek; genel `G.yakin` `cekim` sınıfı zaten bunu yakalamalı: `derece()` yalnız `yazim`/`umlaut`'u 1 sayıyor, `cekim`'i 2 sayıyor. Öneri: hedefin kökü tam doğru, yalnız sonuna ek eklenmişse 1.
2. **ge- eksik → fast** (d9-070 wandt ← gewandt): yazılan = hedef.slice(2) ve hedef "ge" ile başlıyorsa derece 1, etiket `ge- eksik` (düzensiz kökü bildiğini gösterir). Riskli değil: "wandt" sözlükte yok.
3. **Tek harf yazım hoşgörüsü kökte de** (d9-020 durfter ← durfte; d9-042 gewundet, d9-052 gewendent zaten fast): lemma ≥ 5 + lev 1 ve yazılan sözlükte gerçek biçim değilse fast. durfter neden `falsch` oldu, `G.pruefen(..., {lemma:true})` sonucunu kontrol et (muhtemelen "durfte" için lemma hoşgörüsü uygulanmıyor ya da `lexSet` "durfter"i tanıyor).
4. **Kökte istisna, hoşgörü UYGULANMASIN**: -en/-t eki değişimi (gebliebt d9-006/015, gewenden d9-039), ünlü değişimi ie/ei (beweisen ← bewiesen d9-051), ünlü değişimsiz er-Präsens (fahr / treffe). Bunlar tek harf olsa da sınanan kural; `falsch` ya da çok biçimli soruda `fast` kalmalı. 1. öneri ve 3. öneri bu durumları kapsamamalı: lev 1 ama farkın son ek (-en ↔ -t) ya da kök ünlüsü olduğu durumda derece 2.
5. **Kök sorusu yalnız düzensiz fiilde** (d9-022 beruhigen düzenli; ayrıca d9-001/010 rasieren, d9-012 zustimmen düzenli): `Kern.kokUygun` / kök adayı `v.duzensiz` şartını eski satırlarda karşılamıyordu; bugünkü kodda geçerli mi kontrol et. d9-022'de etiket "Partizip: beruhigt" ama cümle ("Das Baby _____ sich nicht.") Präsens ister.

## İçerik / soru düzeltmeleri
- `quellen/wort_saetze.txt` n1373: "Den Wettbewerb hat eine Schule aus Hamburg gewonnen." artOb'da tuzak (Der da dilbilgisel, anlam bağlamdan) → artOb bu satırda alternatifi kullansın: "Eine Schule aus Hamburg hat den Wettbewerb gewonnen." (d9-064)
- n-Deklination isim (der Gedanke) Akk'te "Gedanken" çoğul gibi görünüyor: "Ich kann ___ Gedanken nicht ertragen, dass …" (d9-062) → `artObCumleler`'de n-Dekl. isimde Akk/Dat/Gen = çoğul biçimi olan cümlelere "(tekil)" notu ya da hariç tut.
- n1000 "Das Risiko ist mir zu hoch." log'da [Akk] etiketli; Risiko özne (Nom), etiket Nom/Akk olmalı (d9-056/059). Bugünkü `artObCumleler` nötr das için 'NA' verir; eski sürüm kalıntısı olabilir, kontrol et.
- v119 sich beruhigen (saetze.txt 900 "Das Baby beruhigt sich nicht.") kök havuzunda olmamalı (düzenli fiil).

## Riskli örnekler
- 1. öneri (ek fazlası): "gebrachte" gibi biçimler doğru sıfat bağlamında başka sorularda gerçek kelime; yalnız kokSatz boşluğunda uygula.
- 3. öneri: gewunden (d9-035/043) lev 2 ve gerçek kelime (winden) → yanlış kalmalı; gewenden (d9-039) lev 1 ama ek değişimi → 4. istisnaya girer, hoşgörü almamalı.
