# Görev T — cümle denetimi (Türkçe → Almanca çeviri cümleleri)

Girdin: bir kaynak dosyanın belirli satır aralığı (sana söylenecek). Biçimler:
- `quellen/saetze.txt`, `quellen/saetze_refl.txt`: `fiil-id | Almanca [ || alternatif …] | Türkçe`
- `quellen/wort_saetze.txt`: `öğe-id | kelime | Almanca [ || alternatif …] | Türkçe`
- `quellen/kaliplar.txt`: `fiil-id | Almanca kalıp ya da cümle | Türkçe` (kalıp = cümle olmayan kısa ifade: `pünktlich abfahren | zamanında kalkmak`)
`#` ile başlayan ve boş satırlar içerik değildir. Satırın öğesi (hedef kelime) = ilk alandaki id; kelimesi ve Tuna'ya gösterilen Türkçe anlamı için `girdi/ogeler.tsv` içinde id'yi ara.

Bu cümleler iki biçimde sorulur: (1) **tam cümle:** Tuna yalnız TÜRKÇEYİ görür, bütün Almanca cümleyi yazar; (2) **boşluk:** Türkçe + Almanca cümle, hedef kelimenin yeri boş.

Her satır için denetle:
a. **Almanca** doğru ve doğal mı? Yanlış / doğal değilse düzelt (`tur`: "de").
b. **Türkçe** doğal Türkçe mi (çeviri kokmasın), Almancayı doğru ve eksiksiz karşılıyor mu (zaman, kişi, olumsuzluk, çoğul)? (`tur`: "tr")
c. **Hedefe götürme:** Yalnız Türkçeyi gören B1 öğrencisi doğal olarak HEDEF KELİMEYİ kullanır mı? Kullanmazsa (doğal çeviri başka kelimeyle olur: "Lütfen daha yavaş sür!" → herkes "langsamer" der, "Tempo" demez) Türkçeyi hedef kelimeyi çağrıştıracak ama yine doğal kalacak biçimde düzelt ("Lütfen hızını düşür!" gibi). Doğal bir Türkçe bulunamıyorsa satırı değiştirme, yalnız işaretle (`tur`: "hedef", `yeni` = `eski`, nedenini yaz).
d. **Alternatif:** Bu Türkçeden yola çıkan B1 öğrencisinin yazabileceği, HEDEF KELİMEYİ İÇEREN, kesin doğru başka Almanca cümle var mı? Varsa en çok 2 tane ` || ` ile ekle (`tur`: "alt"). Tipik durumlar: hedef dışı bir kelimenin yaygın eş anlamlısı (oft / häufig, Handy / Smartphone, bekommen / kriegen), Perfekt ↔ Präteritum (anlatımda ikisi de olur), Türkçeden du / Sie ya da ihr anlaşılmıyorsa öbür hitap, aynı anlamda başka yaygın yapı (müssen / brauchen nicht zu …), isteğe bağlı küçük kelimeler (bitte, mal, denn).
   YAZMA: yalnız kelime sırası farkı (kod kabul ediyor); er ↔ sie / sein ↔ ihr farkı (kod kabul ediyor); hedef kelimenin eş anlamlısıyla kurulan cümle (o iş eş anlamlı listesinin); asıl cümleden daha zor / daha nadir cümleler; emin olmadıkların.
   Satırda zaten alternatif varsa onları da denetle (yanlış alternatifi çıkar).
Kalıp satırlarında (cümle değil): yalnız (a) ve (b); Türkçe kalıbı çağrıştırıyor mu; alternatif yazma.

Kurallar: satır eklenmez / silinmez / yer değiştirmez; ilk alan (id) ve wort_saetze'deki kelime alanı değişmez. Asıl Almanca cümleyi (ilk cümle) yalnız gerçekten yanlış / doğal değilse değiştir. Kusursuz satır için hiçbir şey yazma. Üslup zevki için değiştirme: yalnız gerçek kusurlar ve gerçekten işe yarayan alternatifler.

Çıktı: `cikti/tN.jsonl` — değiştirilmesini önerdiğin (ya da işaretlediğin) her satır için:
{"dosya": "quellen/wort_saetze.txt", "satir": 1234, "eski": "<satırın tamamı, aynen>", "yeni": "<satırın yeni tamamı>", "tur": ["tr", "alt"], "neden": "kısa", "emin": 1}
`satir` dosyadaki gerçek satır numarası (yorum satırları dahil, 1'den başlar). `eski` dosyadaki satırla karakter karakter aynı olmalı (betik buna göre bulur).
Ayrıca `cikti/tN.md`: 10–20 satır özet (kaç satır incelendi, türlere göre öneri sayısı, en kötü 5 örnek).
