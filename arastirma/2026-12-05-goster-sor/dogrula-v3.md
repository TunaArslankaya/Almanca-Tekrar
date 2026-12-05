# Kör notlama denetimi (v3) — 5.12

## Okunan
- Kararı değişen satır: 159 (taban → son: falsch→fast 69, falsch→anlamdaş 40, fast→richtig 21, falsch→richtig 14, fast→anlamdaş 9, fast→falsch 6). Hepsi tek tek okundu.
- Değişmeyen falsch, lev ≤ 2: 74 (hepsi). Değişmeyen falsch, lev 3–4: 129 içinden rastgele 60 (tohum 7).
- Değişmeyen richtig/fast, lev ≥ 3: 68 içinden rastgele 60.
- Toplam 353 satır; 327'sine katıldım, 26 itiraz (`itiraz.tsv`). Değişen 159'dan 16'sına itiraz (143 adil, %90).
- Gramer satırları (değişen 14 + örneklem ~40): Konjunktiv II hatte/hätte, adj eki, n-Dekl., ordnen sırası gibi kuralın kendisi yanlışsa hep falsch: doğru. Konu dışı tek hata (heiratet, den Sport, als München, Ome) fast: doğru.

## İtirazlar, türlere göre
1. **Zayıf / karışan anlamdaşa "tekrar dene" (çok yumuşak), 7**: Erziehung↔Bildung (×2), Antrag→Anfrage, Welt→Erde (bos'ta anlamdaş, metinde falsch: tutarsız), das Situation→Zustand (yoklama), sein→sich befinden, entscheidung→beschließen.
2. **Türetme (kelime türü değişimi) tutarsız, 9**: fast verilenler: donnern→Donner (×2), entwickeln→Entwicklung, uydurma Wählung→Wahl, Verhaltung→Verhalten. falsch verilenler: gültig→gelten, Menschen→menschlich, Die Politik→politisch; Politk→Politiker fast. Öneri: aynı kök + başka kelime türü → "tekrar dene" (anlamdaş gibi), ikinci denemede küçük hata; uydurma -ung çekim sayılmasın.
3. **Yazım hoşgörüsü eşiği aşılmış / önek eksik, 4**: Bundeswa→Bundestag (+artikel), stätzen→schätzen (7 harfte 2 fark; stützen falsch iken), folgreich→erfolgreich (yoklamada "biliyordun, zayıf"; CLAUDE.md 4.12 bunu açıkça "bilinmedi" diye yazıyor), übrings→übriger (emin değilim).
4. **Gramerde konu / tutarlılık, 3**: TeKaMoLo'da sıra doğru, "in der Türkei" konu dışı tek hata → falsch (çok sert; çeviri satırlarında aynı durum fast); "Während ich koche" nominal-verbal konusunda richtig (hedef yapı yok → fast); "vor dem Hund" (köpeklerden) richtig → fast.
5. **Metin boşluğunda başka kelime küçük hata, 2**: Hilfsbereitschaft→Solidarität ("eş anlamlı" fast), scheint→Schienen ("çekim" fast; boşluk eski bir hatayla scheinen'e bağlanmış, kod yine kök benzerliği görüyor).
(+ eiginen→eigene falsch: çekim + 1 harf, fürctet gibi fast olmalı; emin değilim.)

## En riskli 10 (bilgisizlik doğru / küçük hata sayılıyor)
1. scheint → Schienen (metin, fast)
2. folgreich → erfolgreich (yoklama: tanıtılmıyor)
3. das Situation → Zustand (yoklama, tekrar dene)
4. sein → sich befinden (yoklama, tekrar dene)
5. die Wählung → die Wahl (fast)
6. die Bundeswa → der Bundestag (fast)
7. Hilfsbereitschaft → Solidarität (metin, fast)
8. der Antrag → die Anfrage (tekrar dene)
9. stätzen → schätzen (fast)
10. Erziehung ↔ Bildung (tekrar dene, ×2)
Sistemsel risk: aynı "karışma" her gün tekrar ediyor ve hep fast: eignen→eigen ×5, Zeichnen→Zeichen ×5, gerecht→Gericht ×3, drüber→drüben ×2, außer→außen ×2, mitte/mittel/mitteln→mitten ×4. Tek tek adil, ama öneri: aynı öğede aynı karışma ≥ 2 ayrı günde → falsch (ya da ayır sorusu).

## En haksız (bildiği hâlde yanlış): 5 itiraz + 5 sınırda
İtiraz: im Sommer ; in der Türkei (TeKaMoLo), eiginen, gültig, Die Politik, Menschen.
Sınırda (itiraz etmedim, kural gereği falsch): freien→frieren, geltig→gelten, das Jimnastic→Gymnastik (Türkçe yazım), sich schweren bei (be- eksik), die Miite→Mittel (Mitte fast iken). 74 lev≤2 falsch satırının ~65'i gerçekten başka kelime (eher↔eben ×8, Antrag↔Auftrag, enthalten↔erhalten, Schaden↔Schatten, rechnen→reichen, werden→wirken) ya da sınanan gramer kuralı: öğrencinin "1 harf" şikâyeti artık büyük ölçüde karşılanmış.

## Yan bulgular (içerik)
- sich(D) leisten öğesinde "Erste Hilfe _____" cümlesi (orada leisten dönüşsüz).
- sich(D) vorstellen (hayal etmek) öğesinde "Ich möchte mich _____: Mein Name ist …" (tanıtmak, Akk) cümlesi.
- Politiker boşluğu die Politik öğesine bağlı.
