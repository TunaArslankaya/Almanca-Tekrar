# d2 — yaz / yaz0 `falsch` dilimi (134 satır)

## Sayılar
Hüküm: adil 117 · fast 8 · tekrar 8 · richtig 1 · falsch 0.
Kural: baska-kelime 73 · bilmiyor 38 · soru-belirsiz 7 · edat 5 · sich 3 · es-anlamli 2 · turetme 1 · kelime-turu 1 · hece-eksik 1 · iki-harf 1 · harf-yer 1 · noktalama 1.

Genel: bu dilimde "1 harf yüzünden falsch" çok az. Yanlışların çoğu gerçek karıştırma (önek: Antrag/Auftrag/Austrag, enthalten/erhalten; benzer ses: Schaden/Schatz/Schatten,
Gesetz/Gebiet/Sitz, ausreichend/ausgewogen, Vertrauen/Verhalten) ya da hatırlamama (Haut → Hase/Haze/Hate, rastgele harfler). Haksızlık daha çok iki yerde:
eş anlamlı / belirsiz Türkçe ipucu ve cümlede zaten verilen sich.

## Kural önerileri
1. **Eş anlamlı → tekrar dene** (`js/app.js` `synTreffer`, `pruefWort` / `pruefAbr`): yazılan sözlükte var olan ve Türkçe anlamın bir parçasını karşılayan kelimeyse not verme.
   Örnekler: d2-008 (Krieg ← "savaş"), d2-019 (erwarten ← "beklemek"), d2-037 (ersteigen ← "tırmanmak"), d2-047 (Angst ← "kaygı"), d2-052 (Sterben ← "ölüm"),
   d2-057 (mindestens ← "en azından"), d2-107 (vorhaben ← "niyet etmek"), d2-130 (eben ← "işte").
   Uygulama: `quellen/*`'te öğe başına küçük `anlamdas` listesi (Krieg, erwarten, Angst, mindestens, vorhaben, eben, Sterben); otomatik tahmin riskli.
2. **Cümlede dönüşlü zamir görünüyorsa sich eksikliği fast** (`pruefAbr`): d2-070 ("Können wir uns darauf ___" → einigen auf), d2-098 ("Kannst du dir ___" → vorstellen);
   bağlamsız d2-114 (Verletzen) ve edatı da eksik d2-046 adil kalır.
3. **Uzun kelimede tanınır kayma** (`G.kelimeSinifi` / `G.yakin`): hedef ≥ 8 harf, lev 2 (≥ 12 harfte lev 3), yazılan sözlükte yok, ilk 2–5 ve son harfler tutuyorsa → yazim (fast):
   d2-011 (ubedings), d2-017 (Gerechkeit), d2-113 (freien: ie/ei + r).
4. **Türetme / sözcük türü** (`G.yakin` → cekim): aynı kök, yanlış ek ya da tür → fast: d2-033 (entwickeln → die Entwicklung), d2-060 (Wählung → die Wahl),
   d2-017 (Gerechkeit). Sınırlı tut: yazılan sözlükte BAŞKA anlamlı kelimeyse (Zeichnung d2-030, Bedürfnis d2-061, gebracht d2-109) falsch kalsın.
5. **Çift bağlaçta noktalama** (`G.pruefen` normalizasyonu): "…", ",", boşluk eşit: d2-133 (zwar, aber) richtig.

## İçerik düzeltmeleri
- `quellen/wort_saetze.txt` / anlam: der Kampf (n0589) "mücadele, savaş" → "mücadele, kavga" (d2-008).
- die Sorge anlamı "endişe, kaygı" → Angst'ı ayıracak not (d2-047); zumindest "en azından" → mindestens notu (d2-057); nun "şimdi, işte" → "şimdi, artık" (d2-130).
- die Versichertenkarte: "die Versicherungskarte" alternatif kabul (d2-097).
- `quellen/saetze_refl.txt` v654 "Wir wundern uns, dass er nicht gekommen ist." yaz ipucu olarak über'i göstermiyor; über'li cümle tercih et (d2-046).
- d2-026 "Januar haben wir _____." kesik cümle: kaynağı kontrol et (emin değilim).
- Kancalar (`daten/kancalar.js`): Schaden / Schatz / Schatten (d2-036, 082, 128), Antrag / Auftrag (d2-056, 081, 101), Gesetz / Gebiet (d2-105, 106), ausreichend / ausgewogen (d2-013, 094).

## Riskli kabuller
- Kural 3 Bundeswa(hl) / Gerecht gibi kısa ön ekli tahminleri yakalamamalı: lev sınırı + "sözlükte başka kelime değil" şartı şart; d2-088 stätzen (stützen karışması) ve d2-036 Schatzen (Schatz) kuralla fast olabilir — sözlükte kökü (stütz-, Schatz) olan yazımlar hariç tutulmalı.
- Kural 4 Zeichnung, Bedürfnis, Behauptung gibi gerçek kelimeleri fast yapmamalı.
- Kural 1 yalnız elle listelenen anlamdaşlarla; "steigen ← artırmak" (d2-111) gibi geçişli/geçişsiz farkı eş anlamlı sayılmamalı.
