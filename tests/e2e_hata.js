// 1.1.2027 hata denetimi (Tuna: "çok hata var"; 22 denetçi + 17 doğrulayıcı ajan). Denetlenen davranışlar:
// 1) eş anlamlı (daten/anlamdas_oge.js, öğe başına yönlü): güçlü → "≈ … da olur … Tekrar dene", zayıf → "yakın anlamlı … Tekrar dene"
// 2) cümlede boşluk: cümlenin kabul edilen alternatifindeki BAŞKA kelime (beginnt ← startet) yanlış değil, "tekrar dene"
// 3) tam cümle: cümle kurulmuş ama sorulan kelime yok → bir kez "yeniden yaz" (ipucu sayılır); hedef dışı tam eş anlamlı (oft / häufig) doğru
// 4) fiil + edat: yalnız fiil yazıldı → "Edatını da yaz"
// 5) Türkçe klavye: İ / ı
// 6) er / sie: Türkçede zamir yokken de iki cinsiyet doğru + soruda not
// 7) metin eşleştirme: cümle başı "Würde" ≠ die Würde, geraten ≠ raten, selber ≠ selbe
// Kullanım: node tests/e2e_hata.js
const D = require('./surucu');
let hata = 0;
const ok = (k, m) => { if (!k) { hata++; console.log('HATA:', m); } };
(async () => {
  const b = await D.tarayici();
  if (!b) { console.log('e2e_hata: Playwright yok, atlandı'); return; }
  const p = await D.sayfa(b, { mobil: false });
  await p.waitForTimeout(400);
  await p.evaluate(() => window.__tekrar.starte('akis', 12)); await p.waitForTimeout(300);
  const sonuc = () => p.evaluate(() => (document.querySelector('#sonuc') || {}).textContent || '');
  const sonLog = () => p.evaluate(() => { const L = window.__tekrar.S.log; return L[L.length - 1] || {}; });
  const yaz = async (cevap) => { await p.fill('#cevap', cevap); await p.keyboard.press('Enter'); await p.waitForTimeout(350); };
  const devam = async () => { await p.keyboard.press('Enter'); await p.waitForTimeout(400); };
  // yanlış cevapta Devam kilitli (2,5 sn) ve düzeltme kutusu var: karar sonuç panelinden okunur
  const panel = () => p.evaluate(() => { const e = document.querySelector('#sonuc .sonuc, .sonuc'); return e ? e.className + ' | ' + e.textContent.slice(0, 80) : ''; });

  // 0) veri yüklü mü
  const veri = await p.evaluate(() => ({ n: Object.keys(window.ANLAMDAS_OGE || {}).length, starten: (window.ANLAMDAS_OGE || {}).v493 }));
  ok(veri.n > 1500 && veri.starten && (veri.starten.g || []).includes('beginnen'), 'ANLAMDAS_OGE yüklenmedi / starten → beginnen yok: ' + JSON.stringify(veri));

  // 1a) güçlü eş anlamlı: starten ← beginnen → tekrar dene, sonra doğrusu → doğru
  let g = await p.evaluate(() => window.__tekrar.soruGoster({ id: 'v493', bicim: 'yaz', b: 2 }));
  ok(g && /^yaz/.test(g.bicim), 'starten yazma sorusu kurulamadı: ' + JSON.stringify(g));
  await yaz('beginnen');
  let s = await sonuc();
  ok(/da olur, ama aranan başka bir kelime/.test(s), 'güçlü eş anlamlı "tekrar dene" demedi: ' + s.slice(0, 160));
  await yaz('starten'); await devam();
  let L = await sonLog();
  ok(L.ergebnis === 'richtig', 'eş anlamlıdan sonra doğrusu yazıldı, doğru sayılmadı: ' + L.ergebnis + ' ' + L.notiz);

  // 1b) zayıf eş anlamlı: bulunamazsa yanlış kalır, mesaj "yakın anlamlı"
  const zy = await p.evaluate(() => { const O = window.ANLAMDAS_OGE; for (const id of Object.keys(O)) { if (id[0] !== 'w' || !(O[id].z || []).length || /\s/.test(O[id].z[0])) continue; const r = window.__tekrar.soruGoster({ id, bicim: 'yaz', b: 2 }); if (r && /^yaz/.test(r.bicim)) return { id, z: O[id].z[0] }; } return null; });
  ok(zy, 'zayıf eş anlamlılı yazma sorusu bulunamadı');
  if (zy) {
    await yaz(zy.z); s = await sonuc();
    ok(/yakın anlamlı, ama aranan başka bir kelime/.test(s), 'zayıf eş anlamlı mesajı yok (' + zy.id + ' ← ' + zy.z + '): ' + s.slice(0, 160));
    await yaz(zy.z); await yaz(zy.z);
    s = await panel();
    ok(/falsch/.test(s) && /Yanlış/.test(s), 'zayıf eş anlamlı üçüncü kez yazıldı, yanlış olmalı: ' + s);
  }

  // 2) cümlede boşluk: alternatifteki başka kelime "tekrar dene"; aynı kelimenin biçimi doğru kalır
  const bo = await p.evaluate(() => {
    const T = window.__tekrar;
    const x = { de: 'Der Kurs startet nächste Woche.', tr: 'Kurs gelecek hafta başlıyor.', alts: ['Der Kurs beginnt nächste Woche.', 'Der Kurs fängt nächste Woche an.'] };
    const alt = T.bosAlts('Der Kurs _____ nächste Woche.', 'startet', x.alts);
    return { alt, pr: T.ifadeBosPruef('v493', 'beginnt', 'startet', 'Der Kurs _____ nächste Woche.', x.alts).urteil, dogru: T.ifadeBosPruef('v493', 'startet', 'startet', 'Der Kurs _____ nächste Woche.', x.alts).urteil };
  });
  ok(bo.alt.includes('beginnt') && bo.pr !== 'richtig' && bo.dogru === 'richtig', 'boşlukta başka kelimeli alternatif doğrudan doğru sayılmamalı (tekrar dene): ' + JSON.stringify(bo));
  const yn = await p.evaluate(() => window.__tekrar._not.yenidenNot({ modus: 'satz', id: 'v493:satz', bicim: 'bos', frage: 'Der Kurs _____ nächste Woche.', antwort: 'beginnt', loesung: 'startet' }));
  ok(yn && yn.ergebnis === 'anlamdaş', 'yeniden notlama: boşlukta "beginnt" ← startet anlamdaş (tekrar dene) olmalı: ' + JSON.stringify(yn));

  // 3a) tam cümle: sorulan kelime yok → bir kez yeniden yaz; sonra kelimeyle → doğru (ipucu sayılır)
  g = await p.evaluate(() => { const q = window.__tekrar.soruGoster({ id: 'n1208', bicim: 'cumle', b: 4 }); return q; });
  if (g && g.bicim === 'cumle') {
    await yaz('Das ist ein ganz anderer Satz ohne das Wort.'); s = await sonuc();
    ok(/sorulan kelime yok/.test(s) && /yeniden yaz/.test(s), 'tam cümlede sorulan kelime yokken "yeniden yaz" demedi: ' + s.slice(0, 200));
    await yaz(g.ziel); await devam();
    L = await sonLog();
    ok(L.ergebnis === 'richtig' && /yardım:hedef/.test(L.notiz || ''), 'yeniden yazınca doğru + yardım:hedef olmalı: ' + L.ergebnis + ' | ' + L.notiz);
  } else console.log('  (tam cümle sorusu kurulamadı: ' + JSON.stringify(g) + ')');
  // 3b) hedef dışı tam eş anlamlı
  const es = await p.evaluate(() => { const G = window.G || window.__tekrar.G; const r = G.cumleKontrol('Stress verursacht häufig Kopfschmerzen.', ['Stress verursacht oft Kopfschmerzen.'], { hedefKelime: 'verursacht' }); return r.urteil; });
  ok(es === 'richtig', 'tam cümlede oft / häufig doğru sayılmadı: ' + es);

  // 4) fiil + edat: yalnız fiil → "Edatını da yaz"; edatla → doğru; yanlış edat → yanlış
  g = await p.evaluate(() => window.__tekrar.soruGoster({ id: 'v620', bicim: 'yaz', b: 2 }));
  ok(g && /^yaz/.test(g.bicim), 'verzichten auf sorusu kurulamadı: ' + JSON.stringify(g));
  await yaz('verzichten'); s = await sonuc();
  ok(/Edatını da yaz/.test(s), 'yalnız fiil yazılınca "Edatını da yaz" demedi: ' + s.slice(0, 160));
  await yaz('verzichten auf'); await devam();
  L = await sonLog();
  ok(L.ergebnis === 'richtig', 'edat eklenince doğru sayılmadı: ' + L.ergebnis + ' ' + L.notiz);
  g = await p.evaluate(() => window.__tekrar.soruGoster({ id: 'v620', bicim: 'yaz', b: 2 }));
  await yaz('verzichten von');
  s = await panel();
  ok(/falsch/.test(s) && /Yanlış/.test(s), 'yanlış edat yanlış kalmalı: ' + s);

  // 5) Türkçe klavye İ / ı
  g = await p.evaluate(() => window.__tekrar.soruGoster({ id: 'n1422', bicim: 'yaz', b: 2 }));
  if (g && /^yaz/.test(g.bicim)) {
    await yaz('das Zİel'); await devam(); L = await sonLog();
    ok(L.ergebnis === 'richtig', '"das Zİel" (Türkçe klavye) doğru sayılmadı: ' + L.ergebnis + ' ' + L.notiz);
  }

  // 6) er / sie: gizli özne
  const cn = await p.evaluate(() => { const N = window.__tekrar._not, x = { de: 'Mit Zivilcourage hat sie dem Opfer geholfen.', tr: 'Medeni cesaret gösterip mağdura yardım etti.', alts: [] };
    return [N.cumleKabul(x, 'Mit Zivilcourage hat er dem Opfer geholfen.'), N.cumleKabul(x, 'Mit Zivilcourage hat sie dem Opfer geholfen.'), /ikisi de doğru/.test(N.cinsNotHTML(x)), N.cinsNotHTML({ de: 'Die Nachbarin kam, sie war sehr müde.', tr: 'Komşu geldi, çok yorgundu.', alts: [] })]; });
  ok(cn.join(',') === 'richtig,richtig,true,', 'er / sie gizli özne: ' + JSON.stringify(cn));

  // 7) metin eşleştirme
  const me = await p.evaluate(() => { const T = window.__tekrar, L = window.__tekrar.S; const ad = id => id; const w = (t, bas, satz) => T.wortSuchen(t, bas, satz);
    const wurde = w('Würde', true, 'Würde man versuchen, alles zu zählen, bräuchte man Jahre.'), wurde2 = w('Würde', false, 'Die Würde des Menschen ist unantastbar.');
    return { wurde, wurde2, geraten: w('geraten', false, 'Er ist ins Visier der Polizei geraten.'), selber: w('selber', false, 'Das kann der Kunde selber machen.'),
      nach: w('zählt', false, 'Er zählt das Geld sofort nach.'), zaehlt: w('zählt', false, 'Er zählt das Geld.') }; });
  ok(me.wurde == null && me.wurde2 != null, 'cümle başı "Würde" isim sayılmamalı, cümle içinde sayılmalı: ' + JSON.stringify(me));
  ok(me.geraten == null && me.selber == null, 'geraten / selber başka kelimeye bağlanmamalı: ' + JSON.stringify(me));
  ok(me.nach == null && me.zaehlt != null, '"zählt … nach" zählen sayılmamalı, "zählt" sayılmalı: ' + JSON.stringify(me));

  ok(!p.hatalar.length, 'sayfa hatası: ' + p.hatalar.join(' | '));
  await b.close();
  console.log(hata ? `e2e_hata: ${hata} hata` : 'e2e_hata: geçti (eş anlamlı güçlü / zayıf, boşlukta alternatif, sorulan kelime yok, edat, İ / ı, er / sie gizli özne, metin eşleştirme)');
  process.exit(hata ? 1 : 0);
})();
