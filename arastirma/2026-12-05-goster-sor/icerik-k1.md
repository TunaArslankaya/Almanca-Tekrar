# İçerik düzeltmeleri (k1) — 5.12

## daten/anlamdas.js (yeni, 161 grup)
- 38 denetçi grubu (d1–d6 + birlesik.tsv): Behörde~Amt; aufregen~ärgern; Mittel~Medizin~Medikament; Kampf~Krieg; rechnen~erwarten; Sorge~Angst; Tod~Sterben;
  zumindest~mindestens~wenigstens; vornehmen~vorhaben; steigen~ersteigen; nun~eben; genauso~gleich~ebenso; Änderung~Veränderung; Anfrage~Antrag;
  entscheiden~beschließen~entschließen; Einwohnermeldeamt~Einwohneramt~Bürgeramt~Meldeamt~Bürgerbüro; komplett~total~vollständig~völlig; Technik~Technologie;
  Werk~Firma~Fabrik; befinden~sein; bemühen~Mühe geben; rund~etwa~ungefähr~circa~zirka; überhaupt~gar; wohl~gut; anwesend~dabei~da; kühl~kalt;
  daher~deshalb~deswegen~darum; eben~gerade~soeben; unterzeichnen~unterschreiben; Präsentation~Referat~Vortrag; Diskussion~Gespräch; bewältigen~schaffen;
  Solidarität~Hilfsbereitschaft; drinnen~da; Wettervorhersage~Wetterbericht; Versichertenkarte~Versicherungskarte~Gesundheitskarte; bereits~schon;
  nutzen~benutzen~verwenden~gebrauchen.
- 123 genel grup (ilk Türkçe anlamı farklı olduğu için synOf'un bulamadıkları; synOf'un zaten bulduğu 43 grup — beginnen/anfangen, bekommen/erhalten/kriegen,
  benötigen/brauchen, sofort/gleich, Arzt/Doktor, Auto/Wagen … — çıkarıldı). Bilerek eklenmeyenler: Zustand~Situation (d6-115), Erde~Welt (d6-117),
  Bildung~Erziehung, Verein~Organisation, vor allem~eher, Stoff~Material, obwohl~trotzdem.

## Türkçe karşılıklar (yalnız Türkçe alanı, satır yerinde)
- quellen/nomen.txt (6): der Kampf "mücadele, savaş" → "mücadele, kavga"; die Sorge "endişe, kaygı" → "endişe, kaygı (korku değil)";
  die Technik "teknik; teknoloji" → "teknik; mühendislik"; das Werk "eser; fabrika" → "eser; (büyük) fabrika, tesis";
  der Zustand "durum" → "hâl, durum (bir şeyin)" (Situation "durum" ile aynı anahtardı: d4-037, d6-115);
  die Erde "dünya; toprak" → "yeryüzü, dünya (gezegen); toprak" (Welt "dünya" ile aynı anahtardı: d6-117).
- quellen/nomen_extra.txt (1): die Anfrage "(resmî) soru, talep" → "(resmî) bilgi talebi, soru".
- quellen/woerter.txt (4): nun "şimdi, işte" → "şimdi, artık"; zumindest "en azından" → "hiç değilse, en azından";
  genauso "tıpkı, aynı şekilde" → "tıpkı (… gibi), aynen öyle"; sich Mühe geben "çaba göstermek" → "özen göstermek, emek vermek".
- quellen/verben.txt (5): beschließen "karar vermek" → "(birlikte / resmî olarak) karar almak"; sich entschließen zu "(bir şeye) karar vermek" →
  "(bir şeyi yapmaya) kararını vermek"; sich(D) vornehmen "(bir şeyi yapmaya) karar vermek, niyet etmek" → "(bir şeyi yapmayı) kafasına koymak, niyet etmek"
  (entscheiden'le aynı anahtardı); rechnen mit "(bir şeyi) hesaba katmak, beklemek" → "(bir şeyi) hesaba katmak, (olacağını) öngörmek";
  sich befinden "bulunmak" → "(bir yerde) bulunmak". entscheiden değişmedi ("(bir şeye) karar vermek").

## Çeviri cümleleri
- quellen/wort_saetze.txt (6):
  - n0432 Kannst du das Gedicht auswendig? + `|| Weißt du das Gedicht auswendig?` (d4-045)
  - n0691 Gut zu kochen ist eine Kunst. + `|| Gutes Essen zu kochen ist eine Kunst.` (d4-035)
  - n1373 asıl ↔ alternatif yer değişti: asıl "Eine Schule aus Hamburg hat den Wettbewerb gewonnen." (artOb'da "Der/Den Wettbewerb" tuzağı, d9-064)
  - n1369 "Wir haben gestern das Werk besichtigt." → "Wir haben gestern das Werk besichtigt, in dem die Autos gebaut werden." / "Dün arabaların üretildiği fabrikayı gezdik."
    (in dem → nötr: die Firma uymaz; d4-079)
  - w0108 "Ist jemand drinnen?" → "Im Winter spielen die Kinder lieber drinnen." / "Kışın çocuklar içeride oynamayı tercih ediyor." (d6-030)
  - w0522 "Ich lerne vor allem abends, weil …" → "Ich esse gern Obst, vor allem Äpfel und Bananen." / "Meyve yemeyi severim, özellikle elma ve muz." (eher de uyuyordu; d5-040)
- quellen/saetze.txt (3):
  - v142 + `|| Kannst du beweisen, dass er das Geld bezahlt hat? || Kannst du beweisen, dass sie das Geld bezahlt hat?` (d4-069)
  - v184 Habt ihr euch auf einen Preis geeinigt? + `|| Haben Sie sich auf einen Preis geeinigt?` (d4-095)
  - v695 Das Formular ist erst gültig, wenn es unterzeichnet ist. + `|| … wenn es unterschrieben ist.` (d6-019)
- quellen/saetze_refl.txt (4):
  - v589 Ihr könnt euch auf unseren Hausmeister verlassen. + `|| Sie können sich auf unseren Hausmeister verlassen.` (d4-068)
  - v592 Ich habe mich beim Sport verletzt. + `|| Während ich Sport gemacht habe, habe ich mich verletzt. || Ich habe mich verletzt, als ich Sport gemacht habe. || Beim Sport habe ich mich verletzt.` (d4-051)
  - v654 asıl artık über'li: "Wir wundern uns darüber, dass er nicht gekommen ist." (eski cümle alternatif; d2-046)
  - v063 Ich rege mich auf, wenn jemand zu spät kommt. + `|| Ich rege mich darüber auf, wenn jemand zu spät kommt.` (d5-056)
- quellen/glossen.txt: değişen 5 asıl cümlenin anahtarı güncellendi (drinnen, vor allem, Werk, Wettbewerb, wundern);
  Goethe örneği "Wir haben gestern das Werk besichtigt." daten/nomen.js bsp'de kaldığı için eski glossen satırı dosya SONUNA eklendi.
- Zaten vardı: n1082 "|| Rufst du den Pizza-Service an?".

## daten/kancalar.js (+23, mevcutlara dokunulmadı)
n1407 Zeichen, v659 zeichnen, w0329 mitten, n0799 Mitte, n0800 Mittel, n0453 Gericht, w0199 gerecht, w0600 vor Gericht gehen, x1571 Anfrage,
v256 feststellen, v255 feststehen, w0039 außen, w0041 außer, v430 reichen, v425 rechnen mit, v530 sich trennen von, n0589 Kampf, n0678 Krieg,
n0028 Änderung, n0464 Gesetz, n0426 Gebiet, w0037 ausreichend, w0640 ausgewogen.
Zaten kancası olan (üzerine yazılmadı): n0047 Antrag, n0077 Auftrag, n1026 Schaden, n1028 Schatten, v531 treten. Schatz listede öğe değil.

## Uygulanamayan / sana kalan
1. Versichertenkarte ~ Versicherungskarte tam doğru: isim alternatifi `LEMMA_ALT` (tools/build.py:128) — quellen biçiminde alt alanı yok. Şimdilik yalnız anlamdas'ta.
2. treffen "sich treffen (mit)" alternatifi: verben.txt'te fiil alternatifi alanı yok (5. alan çekim). treffen Türkçesi artık "(birine) rastlamak, (birini) görmek",
   ayrı öğe v533 sich treffen mit "(biriyle) buluşmak" var: d1-018 eski Türkçe ("buluşmak") döneminden; pruefAbr'de v533'ü kabul etmek kod işi.
3. Cümlede boşluk (bos / bos0, app.js ~1789 `G.bosPruef(temiz, cevap, null, …)`) cümle alts'ını kullanmıyor: v695 "unterschrieben", v063 "rege … darüber auf" alternatifleri yalnız tam cümle sorusunda geçerli.
4. Okuma metninden (quellen/lesetexte.json, uKand bağlaması) gelenler — elle çıkarılamaz: "nur reiche Leute" → reichen (d6-031), "an einigen Orten" → sich einigen (d6-028),
   "von den Schienen" → scheinen (d6-089), "die Politiker und Mitarbeiter" → Politik (d6-050).
5. d2-026 "Januar haben wir _____." erhalten öğesinin Goethe örneği kesik ("Januar haben wir erhalten.", daten/goethe_b1.json → verben.js bsp): Goethe çıkarım verisi.
6. d4-079 Werk yoklaması Goethe bsp'sinden geliyorsa ("Wir haben gestern das Werk besichtigt.", nomen.js bsp) wort_saetze değişikliği yoklamayı değiştirmeyebilir; Werk~Firma~Fabrik anlamdaşta.
7. d4-063 sich befinden yoklamasına cümle bağlamı (Wo befindet sich der Bahnhof? saetze_refl.txt'te var): yoklamanın cümle seçmesi kod işi.
8. d9: der Gedanke n-Dekl. Akk "Gedanken" çoğul gibi (artObCumleler'de hariç tut / "(tekil)"), n1000 Risiko [Akk] etiketi (artObCumleler hâl hesabı),
   v119 sich beruhigen ve rasieren / zustimmen kök sorusu (düzenli fiil; Kern.kokUygun / v.duzensiz) — hepsi kod.
9. d1-118 / d5-040 vor allem "edat" etiketi, d5-015 "vor allem" bütün ifade boşluğu (ifadeBosPruef), d2-133 zwar … aber noktalama: kod.
10. ES_CIFT (app.js) Änderung/bewältigen çiftleri anlamdas.js'e taşınabilir.

## Build / test
- `python3 tools/build.py`: hatasız (uyarılar öncekiyle aynı).
- `node tests/test_grammatik.js`: 9 hata — hepsi senin çalışmakta olduğun js/grammatik.js'ten (yeni `karisma` sınıfı: liegen/legen, Staat/Stadt, Haus lev 1, Fahrkarte lev 2,
  yakin ek farkı, kelimeSinifi, boşluk başka kelime, EK_LEX drüber, dinle das/dass). HEAD'deki grammatik.js + yeni daten ile bu 9'u yok (içerikten değil).
- `node tools/stichprobe.js 1`: çalıştı, örnekler normal.
- anlamdas.js: `node -e …` → 161.
