# V-O1 — fiil önerileri doğrulaması

- Denetlenen: 416 öğe (hepsi). Değişiklik gereken: 47; kusursuz: 369.
- Türkçe anlam: 41 öneri, 36 kabul, 5 düzeltildi (v162, v248, v287, v367, v398), red yok.
- Güçlüden zayıfa inen öğe: 19; kelime çıkarılan öğe: 18; zayıftan güçlüye çıkan öğe: 6; eklenen kelime: v055 befinden, v309 aufhängen (yeni Türkçe anlamın karşılığı).

## Tekrar eden kusurlar
1. Türkçe etkisiyle yapılan hata eş anlamlı sayılmış: Licht schließen / zumachen (v072), Heizung öffnen / aufmachen (v190), klappen = cihaz çalışmak (v277), kommen = aklına gelmek (v180).
2. Yalnız aynı konudan, anlamı başka: besuchen / treffen, aufwachen / aufstehen, fragen / bitten, fragen nach / suchen, gewinnen / verdienen, erleichtern / helfen, schütteln / schlagen.
3. Güçlü sayılan ama kaynak cümlelerin çoğuna uymayan: fühlen / spüren (cümlelerin hepsi sich fühlen), leben / wohnen, genehmigen / erlauben (Antrag), folgen / verfolgen, anrufen / telefonieren, gründen / eröffnen.
4. Geçişsiz fiil geçişlinin karşılığı sayılmış: reduzieren / sinken.
5. Çok anlamlı fiillerde (anstellen, ausmachen, aufheben, abmachen, einstellen, sichern) güçlüler listedeki Türkçe anlamlardan birine uyuyor; bırakıldı. Her eş anlamlı yalnız o öğe için geçerli olmalı, gruba / iki yöne çevrilmemeli.

## Kod için not
- js/app.js `anlamdasOf` grupları iki yönlü okuyor; bu listeler öğe başına yönlü işlenmeli (ör. v478 sinken → fallen var, fallen → sinken yok).
- Mevcut daten/anlamdas.js'te aynı çiftin güçlü hâli varsa buradaki zayıfa indirme etkisiz kalır (önce güçlü liste bakılıyor).
- Satır numaralarıyla: wohnen/leben, telefonieren/anrufen, kümmern/sorgen daten/anlamdas.js'te zaten var (telefonieren/anrufen, wohnen/leben, sorgen: bu denetimde zayıf).
