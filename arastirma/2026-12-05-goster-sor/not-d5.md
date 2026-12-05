# d5 — `bos` / `bos0` (cümlede boşluk), 80 satır

## Hüküm dağılımı
- adil 61 · fast 10 (bugün falsch) · richtig 8 (bugün fast) · tekrar 1 (bugün falsch) · falsch 0
- Kural: adil → baska-kelime 14, cekim 12, bilmiyor 9, tek-harf 5, es-anlamli 5, cogul 4, turetme 4, harf-yer 2, karisma 2, iki-harf 1, umlaut 1, buyuk-harf 1, edat 1.
  fast → es-anlamli 5, cekim 3, dizilis 1, soru-belirsiz 1. richtig → fazla-artikel 7, icerik-hatasi 1. tekrar → es-anlamli 1.

Genel tablo: bu dilimde "1 harf yüzünden falsch" şikâyeti neredeyse hiç yok — yazım kaymaları (Semestar, Traning, Wetbewerb, Schrim, Quittiung, üburhaupt) zaten fast.
Haksızlıklar üç yerde: (1) cümleye birebir uyan eş anlamlılar falsch, (2) basılı artikelin yanına doğru sözlük biçimini yazması fast, (3) doğru fiilin bozuk Partizip'i / doğru sıfatın bozuk eki falsch.

## Kural önerileri
1. **Eş anlamlı boşlukta fast** (`js/app.js` `bosSon` + `esAnlamli` anlamdaş listesi): cümleye dilbilgisel ve anlamca uyan yakın kelime → fast + "eş anlamlı: aranan X".
   Örnekler: d5-055 etwa → rund, d5-059 gar → überhaupt, d5-070 gut → wohl, d5-032 anwesend → dabei, d5-010 kalt → kühl. Eklenecek çiftler: rund~etwa, überhaupt~gar (nicht önünde), wohl~gut (sich fühlen), dabei~anwesend, kühl~kalt, Wettervorhersage~Wetterbericht.
   Cinsiyeti cümleye uymayan eş anlamlı (d5-005 Wetterbericht, "die ___") → not yok, "tekrar dene".
2. **Fazla ama doğru sözlük artikeli → richtig** (`bosSon` / `G.bosPruef` "fazla artikel" dalı): eklenen artikel hedef ismin doğru sözlük artikeliyse ve isim beklenen biçimdeyse richtig; artikel yanlışsa ya da isim biçimi farklıysa (d5-002, 071, 075) fast kalsın.
   Örnekler: d5-017, 024, 028, 050, 051, 073, 074 (Tuna yaz alışkanlığıyla "die Mahnung" yazıyor; kelimeyi ve artikeli biliyor).
3. **Bozuk Partizip / ek → cekim fast** (`js/grammatik.js` `G.yakin` / `G.kelimeSinifi`): ge- ekle/at, ayrılmaz önekten sonra ge- at, -t/-en/-e/-er/-es eklerini at; kök hedef köküne Damerau ≤ 1 ise `cekim`.
   Örnekler: d5-025 vergelauft → verlaufen, d5-038 fürctet → gefürchtet, d5-042 eiginen → eigene.
4. **Çok kelimeli öğede bütün ifade** (`G.bosPruef`): cevap = boşluk + hemen ardından basılı kelime(ler) ve bu öğe ifadesinin tamamıysa richtig. Örnek: d5-015 "vor allem" (boşluk "vor", allem basılı).
   Ayrılabilir fiilde çok boşlukta bütün fiil ilk boşluğa yazıldıysa (d5-056 "aufrege ; darüber" → rege … auf) fast + "ayrılabilir fiil"; "edat" etiketi yanlış.
5. Etiket düzeltmesi: übrings (d5-023, 078) "çekim" değil, übrigens karışması ("yazım/karışma"); not fast kalabilir.

## İçerik düzeltmeleri
- d5-040 "Ich lerne _____ abends, weil ich tagsüber arbeite." (vor allem): eher da aynı anlamda uyuyor → `quellen/wort_saetze.txt`'te eher'i eş anlamlı fast say ya da daha ayırt edici cümle seç.
- d5-056 "Ich _____ mich _____, wenn jemand zu spät kommt." (sich aufregen über): alternatif "rege ; darüber auf" (Ich rege mich darüber auf, wenn …) kabul edilsin.
- d5-015 "Grüßen Sie alle von mir, _____ allem Frau Meier.": çok kelimeli öğede bütün ifade boşluk olmalı (ifadeBosPruef bu satırda devreye girmemiş).

## Riskli örnekler (önerilerin yanlış kabul edebileceği)
- Kural 3 (kök karşılaştırma) türetmeleri yakalamamalı: d5-013 gemeinsam → Gemeinschaft, d5-020 ehrenamt → ehrenamtlichen, d5-026 Patenschaft → Pate, d5-039 politisch → Politik (başka sözcük türü; adil kalmalı). Ek atma yalnız çekim ekleriyle sınırlı olsun (-lich, -schaft, -isch gibi türetme ekleri değil).
- Kural 1 anlamı farklı ama cümleye dilbilgisel uyan kelimeleri kapsamamalı: d5-046 eben → bereits, d5-068 häufig → eher, d5-019 drüben → drinnen, d5-030 bereit → anwesend (adil). Yalnız açık anlamdaş listesiyle çalışsın.
- Bildung ~ Erziehung (d5-033, 052) iki yönlü karışıyor; şu an fast. Anlam farkı var: karışma çifti olarak işaretlemek de savunulabilir.
- Kural 2: d5-028 "eine die Mahnung" gibi basılı belirsiz artikelle çakışma; yine de hedef bilgisi tam olduğu için richtig önerildi.
