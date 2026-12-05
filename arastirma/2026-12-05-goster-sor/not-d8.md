# d8 — gramer tam cümle (ceviri / umform / ordnen), 69 satır

## Sayılar
Hüküm: adil 51 · fast 9 · richtig 4 · falsch 3 · tekrar 2.
Kural: gramer-kurali 31 · dizilis 7 · eksik-kelime 6 · cekim 4 · gecerli-almanca 4 · bilmiyor 3 · harf-yer 3 · edat 3 · tek-harf 3 · buyuk-harf 1 · soru-belirsiz 1 · sich 1 · ozne 1 · es-anlamli 1.

Genel tablo: bu dilimde "1 harf" şikâyeti zayıf. Yazım kaymaları (026 Aphoteke, 028 hlifst, 035 schalfen, 038 Montan, 045 die die, 048 besuche, 063 duscht) zaten `fast`. Haksızlıklar başka yerde: (a) sınanan kural doğru, ilgisiz küçük eksikte `falsch`, (b) geçerli başka diziliş listede yok, (c) ordnen'de bozuk dizilim `fast` (fazla cömert).

## Kural önerileri
1. **Sınanan parça doğruysa ilgisiz tek eksik / ek hatası fast** (`js/gramer.js` `cumlePruef0` + `G.cumleKontrol`): teil'in hedef parçası (ör. vor einem Jahr, deshalb + inversion, bevor … Verb-final, Komparativ + als) cevapta doğruysa tek eksik edat / zarf / fiil ya da Partizip ge- düşmesi `fast`. Örnekler: 018 (heiratet), 047 (den Sport), 054 (ist eksik), 056 (als München), 060 (die Prüfung gehe), 067 (sehr eksik), 013 (heute Abend eksik).
2. **ordnen'de kelime sırası / fiil yeri hatası falsch** (`cumlePruef0`, tur === 'ordnen'): dizme görevinde dizilim görevin kendisi; geçerli dizilişler zaten alternatif ya da devrik kontrolüyle doğru sayılıyor. Örnekler: 029, 043, 058 (şu an fast). Ters yönde: 052 ve 059 gibi gerçekten geçerli dizilişler alternatife eklenmeli.
3. **Mittelfeld sırası / zaman zarfı yeri fark sayılmasın** (`G.cumleKontrol`): heute, in Bremen gibi öğelerin Mittelfeld içinde yer değiştirmesi 'fiil yeri' / 'kelime sırası' değil. Örnekler: 047 (heute yeri, yanlışlıkla 'fiil yeri' etiketi), 062 (guten Kaffee in Bremen), 015 (ohne meinen Freund ortada).
4. **Hedef bağlacın / yapının eş anlamlısı → tekrar** (`cumlePruef0`): solange ↔ während (069), es-korrelat/vorfeld'de 'gibt es' kaçışı (032): doğru Almanca ama sınanan yapı görünmüyor; not verme, "bu da olur, aranan …" de.
5. **umform'da yalnız özne zamiri değişmiş, yapı doğru → fast 'özne'** (061; `cumlePruef0`). Tek örnek: düşük öncelik.

## İçerik düzeltmeleri (alternatif ekle, `;;`)
- `quellen/grammatik/praep-dat-akk.txt` "Ohne meinen Freund gehe ich heute ins Kino." → Ich gehe heute ohne meinen Freund ins Kino. ;; Ich gehe ohne meinen Freund heute ins Kino. (015)
- `quellen/grammatik/lokal-praep.txt` "Heute Abend kochen wir zu Hause." → Heute Abend machen wir zu Hause Essen. ;; Wir machen heute Abend zu Hause Essen. (013)
- `quellen/grammatik/verbstellung.txt` "Ich bin heute krank, deshalb gehe ich nicht zum Sport." → Ich bin krank, deshalb gehe ich heute nicht zum Sport. (047)
- `quellen/grammatik/adjektiv.txt` "Das alte Sofa ist kaputt, wir brauchen ein neues." → Wir brauchen ein neues Sofa, das alte ist kaputt. (052)
- `quellen/grammatik/adjektiv.txt` "Wo kann ich in Bremen guten Kaffee finden?" → Wo finde ich guten Kaffee in Bremen? (062)
- `quellen/grammatik/adjektiv.txt` "Die neue Wohnung ist sehr schön, aber sehr teuer." → Die neue Wohnung ist zwar sehr schön, aber sehr teuer. ;; Die neue Wohnung ist zwar sehr schön, aber zu teuer. (067; Tuna'nınki sehr eksik olduğu için yine fast)
- `quellen/grammatik/temporal.txt` "Bevor du losfährst, ruf mich bitte an." → Bevor du losfährst, bitte ruf mich an. (059)
- `quellen/grammatik/temporal.txt` "Bevor ich die Prüfung mache, muss ich viel lernen." → Bevor ich zur Prüfung gehe, muss ich viel lernen. ;; Ich muss viel lernen, bevor ich zur Prüfung gehe. (060)
- `quellen/grammatik/konjunktiv2-verg.txt` "Hätte ich doch meine Oma öfter besucht!" → Hätte ich doch meine Oma oft besucht! ;; Hätte ich doch nur meine Oma oft besucht! (064; "nicht oft"un doğal dönüşümü)
- `quellen/grammatik/vergleich.txt` "Der Zug ist schneller als der Bus, aber teurer." → Der Zug ist schneller als der Bus, aber teurer als der Bus. (054 için yalnız kısmi; asıl çözüm kural 1)

## Riskler
- Kural 1 yanlış kabul edebilir: eksik kelime anlamı değiştiriyorsa (002 'noch' eksik: fast doğru ama 'nicht' eksikse olumsuzluk kaybolur) — eksik kelime listesine nicht / kein / sich girmemeli. 040 (mich eksik) sich hatası falsch kalmalı.
- Kural 1'de Partizip ge- düşmesini fast saymak, konu perfekt / partizip ya da tuerkisch-fallen/hilfsverb ise (041 umgesteigt) uygulanmamalı. Tuna'da ge- düşmesi tekrarlıyor (018, 040): ayrıca gramer hayaleti olarak izlenmeli.
- Kural 3: Mittelfeld serbestliği sınanan dizilim konusunda (satzklammer-tekamolo, verbstellung/inversion) uygulanmamalı; 001 (Leider heute habe ich) V2 ihlali falsch kalmalı.
- Kural 2: ordnen'de yalnız virgül / büyük harf farkı yine richtig kalmalı (052'de virgül yok).
