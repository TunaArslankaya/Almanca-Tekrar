# d3: not denetimi (111 satır, hepsi bugün `fast`, yaz / yaz0)

## Hüküm dağılımı
| hüküm | sayı |
|---|---|
| adil (fast doğru) | 100 |
| falsch (fast fazla cömert) | 7: 024, 051, 054, 073, 085, 105, 108 |
| tekrar (eş anlamlı / belirsiz) | 3: 018, 072, 107 |
| richtig | 1: 053 |

Kural sayıları: tek-harf 55 · buyuk-harf 13 · cekim 8 · harf-yer 8 · iki-harf 7 · baska-kelime 7 · umlaut 5 · cogul 3 · es-anlamli 2 · soru-belirsiz 1 · gecerli-almanca 1 · hal 1.

Bu dilimde Tuna'nın "1 harf yüzünden hata" şikâyeti bugünkü kodda zaten büyük ölçüde giderilmiş: 1–2 harf kayması, umlaut, büyük harf, ie/ei hepsi `fast`. Sorun bu dilimde ters yönde: `G.yakin`'in "çekim" ve "yazım" dalları başka gerçek kelimeleri de küçük hata sayıyor.

## Kural önerileri
1. **"çekim" yalnız aynı kökte** (`js/grammatik.js` `G.yakin` → `cekim`, `G.kelimeSinifi`): cevap hedefin kökünü (önek hariç, en çok 1 harf eksik) içermiyorsa ya da sözlükte başka bir lemmaysa `cekim` değil null → `falsch`.
   Örnekler: 051 der Schatz → der Schatten, 073 rechnen → reichen, 085 trennen → treten, 072 der Antrag → die Anfrage (bu sonuncusu eş anlamlıya gider, öneri 3).
2. **Başka öğe kontrolü yazım dalında da** (`G.kelimeSinifi` / `G.pruefen` `lemma:true`, `pruefWort` / `pruefAbr`): lev 1–2 olsa da cevap uygulamanın kendi sözlüğünde (verben / nomen / woerter) başka bir öğenin lemması ise ve hedefle aynı kökten türeme değilse `falsch` + "karışma: X ≠ Y" etiketi (karismaTablosu'na da girer).
   Örnekler: 105 feststehen → feststellen, 108 außer → außen, 054 Mitte → das Mittel, 024 vor gerecht gehen → vor Gericht gehen (çok kelimeli ifadede parça parça).
3. **Anlamdaş tablosu** (`js/app.js` `synTreffer`, umlaut / 1 harf hoşgörüsüyle): Änderung ↔ Veränderung (018), Anfrage ↔ Antrag (072), entscheiden ↔ beschließen / sich entschließen (107) → not yok, "bu da olur, aranan başka: tekrar dene". Şu an 018 "umlaut", 072 "çekim", 107 "yazım" diye fast alıyor.
4. **Cümleli yaz sorusunda boşluğa uyan çekimli biçim** (`pruefAbr`, isimdeki "den Hafen" kuralının fiil karşılığı): 053 Könnten (gösterilen cümle "_____ Sie das wiederholen?") → richtig. Tek örnek; aynı mantık yanlış biçimleri (075 erledigt, 090 verboten, 103 gebrauchten: cümleye uymuyor) fast bırakır, yani yalnız cümlenin gerçekten kabul ettiği biçim (cümlenin çözümü / alts) doğru sayılmalı.
5. **Etiket düzeltmesi** (`G.yakin` sıra): saf yazım kaymaları "çekim" etiketiyle gösteriliyor: 006 Geehr, 037 Blitzt, 083 Gesitzt, 087 Anfrag, 011 kält. Not değişmez ama Tuna'ya "çekim" demek yanıltıcı; ek / çekim eki listesinde olmayan fark `yazım` etiketlenmeli.

## İçerik düzeltmeleri
- `quellen/verben.txt` 127 `beschließen | A | 3 | karar vermek` → "(resmî olarak) karar almak"; 212 `sich entschließen zu` → "(bir şeyi yapmaya) kararını vermek"; 210 entscheiden olduğu gibi. Üçü aynı Türkçeyi taşıyor (107).
- `quellen/nomen_extra.txt` 128 `die Anfrage, -n | 3 | (resmî) soru, talep` → "(resmî) bilgi talebi, soru (e-postayla)"; "talep" der Antrag'ı (başvuru, dilekçe) da karşılıyor (072).
- `quellen/nomen.txt` 31 `die Änderung | 3 | değişiklik`: "değişiklik (Veränderung değil)" ya da anlamdaş tablosu (018).
- `daten/kancalar.js`: n1407 das Zeichen (≠ das Zeichnen, 5 kez aynı yazım: 082), w0329 mitten (mittel / mitte: 084, 111), n0800 das Mittel ≠ die Mitte (054, 062), w0600 vor Gericht ≠ gerecht (024).

## Önerinin yanlış yakalayabileceği (riskli) örnekler
Öneri 2 "sözlükte başka lemma → falsch" dikkatsiz uygulanırsa bu dilimde adil kalması gereken şu satırları da `falsch` yapar:
- 068 sich anstrengend (anstrengend woerter.txt'te sıfat; `sich` ile fiili kastettiği belli) → aynı kökten türeme istisnası gerekir.
- 023 eignen (sich eignen verben.txt'te; "kendi" sorusunda eigen/eigenen kayması) → kısa kökte (eigen) +1 harf istisnası ya da yalnız "hedefle kök ortak değilse" koşulu.
- 084 mittel / 111 mitte (die Mitte nomen.txt'te; hedef mitten aynı kökten) → aynı kök istisnası. Ama 054 Mitte → Mittel'i de bu istisna kurtarır: ayrım için hedefin sözcük türü (isim ↔ zarf) ya da anlam tablosu gerekir.
- 015 mache, 065 reihen, 082 Zeichnen, 098 Freue: sözlükte lemma değil (çekimli biçim / nadir), kontrol yalnız uygulamanın öğe lemmalarıyla yapılırsa etkilenmez.
- 004 donnern, 099 Unterstützen (isim yerine fiil, aynı kök): `cekim` olarak fast kalmalı.
