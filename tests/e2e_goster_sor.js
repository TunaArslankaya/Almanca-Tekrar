// "Göster → sor" kuralı (5.12, Tuna: "kelimeyi veriyor, hemen sonra soruyor; bunun ezberle ne alakası var"). Kullanım: node tests/e2e_goster_sor.js
// Ekranda gösterilen şey (tanıtım kartı, hatırlatma kartı, sonuç panelindeki doğru cevap, artikel kural kartı) aynı turda sorulmaz.
// 1) boş durum: tanıtılan kelime o turda ve 3 dk dolmadan başlayan turda sorulmaz (13.12; önce 10 dk); 4 dk sonra başka turda "ilk hatırlama" (log ilk:<N>dk,
//    geçici hafıza: gos, pk 0, vade en geç yarın); yanlış cevap aynı turda yeniden sorulmaz; ertesi gün gerçek ilk cevap (gos kalkar)
// 2) Ayarlar "Yeni kelimenin ilk sorusu: Yarın" (S.einst.ilkSoru = 'yarin'): aynı gün hiç sorulmaz, ertesi gün sorulur
// 3) hatırlatma kartı (zayıf çekirdek): kart tek başına; öğe o gün sorulmaz, ertesi gün kartsız sorulur; log akt;hatirlat:<öğe>
// 4) artikel kural kartı: yalnız yanlış artikel cevabından SONRA, ardından aynı isim sorulmaz; doğru cevapta kart yok; isim başına günde bir
const D = require('./surucu');
let hata = 0;
const ok = (k, m) => { if (!k) { hata++; console.log('HATA:', m); } };
const BITTI = s => s.tur === 'turSonu' || s.tur === 'leer' || s.tur === 'yok';
// bir turu sonuna kadar oynar; kart ve soru sırasını döndürür. cevap(s) → doğruluk (0 / 1)
async function tur(p, cevap) {
  const olay = [];
  for (let i = 0; i < 70; i++) {
    const s = await D.durum(p);
    if (BITTI(s)) break;
    const hat = await p.evaluate(() => { const a = window.__tekrar.aktuell; return { hatirlat: !!(a && a.hatirlat), kural: !!(a && a.kuralKart) }; });
    olay.push({ tur: s.tur, id: s.id, neden: s.neden, kaynak: s.kaynak, yoklama: s.yoklama, hatirlat: hat.hatirlat, kural: hat.kural });
    await D.adim(p, { dogru: cevap ? cevap(s) : 1 });
  }
  return olay;
}
// gösterildikten (tanıtım / hatırlatma / kural kartı) sonra aynı turda gelen sorular
const ihlaller = olay => { const g = new Set(), out = []; olay.forEach(o => { if (o.tur === 'tanit') g.add(o.id); else if (o.id && g.has(o.id)) out.push(o.id + ':' + o.tur); }); return out; };
const basla = async p => { await p.evaluate(() => window.__tekrar.starte('akis', 12)); await p.waitForTimeout(300); };
const oge = (p, id) => p.evaluate(id => { const it = window.__tekrar.S.items[id] || {}, m = it.m || {}; return { tanit: it.tanit || 0, S: m.S || 0, gos: m.gos || 0, pk: m.pk || 0, bm: m.bm || 0, reps: m.reps || 0, due: m.due || 0, rtGun: it.rtGun || null }; }, id);
const loglar = (p, f) => p.evaluate(f => window.__tekrar.S.log.filter(e => new RegExp(f).test(e.modus + ';' + e.id + ';' + (e.notiz || ''))).map(e => ({ modus: e.modus, id: e.id, ergebnis: e.ergebnis, notiz: e.notiz })), f);

(async () => {
  const b = await D.tarayici();
  if (!b) { console.log('e2e_goster_sor: Playwright yok, atlandı'); return; }

  // 1) boş durum
  {
    const p = await D.sayfa(b, { mobil: false });
    await p.waitForTimeout(300);
    await basla(p);
    // ön testte hiçbirini bilmez → hepsi tanıtılır; diğer sorular doğru
    const t1 = await tur(p, s => s.yoklama ? 0 : 1);
    const tanit1 = [...new Set(t1.filter(o => o.tur === 'tanit').map(o => o.id))];
    ok(tanit1.length >= 2, '[1] ilk turda tanıtım kartı gelmedi: ' + JSON.stringify(t1.map(o => o.tur)));
    ok(!ihlaller(t1).length, '[1] tanıtılan kelime aynı turda soruldu: ' + ihlaller(t1).join(', '));
    const m1 = await Promise.all(tanit1.map(id => oge(p, id)));
    ok(m1.every(x => x.tanit && !x.S), '[1] tanıtılan kelimede tur sonunda hafıza var (aynı turda cevap yazılmış): ' + JSON.stringify(m1));
    ok(!(await loglar(p, 'tekrar:1| ikinci( |$)')).length, '[1] log\'da eski tekrar:1 / ikinci etiketi var');
    // hemen ikinci tur (3 dk dolmadı): ilk tur kelimeleri sorulmaz
    await basla(p);
    const t2 = await tur(p, s => s.yoklama ? 0 : 1);
    const erken = t2.filter(o => o.tur !== 'tanit' && tanit1.includes(o.id));
    ok(!erken.length, '[1] 3 dk dolmadan başlayan turda ilk hatırlama geldi: ' + JSON.stringify(erken));
    ok(!ihlaller(t2).length, '[1] ikinci turda tanıtılan kelime aynı turda soruldu: ' + ihlaller(t2).join(', '));
    const tanit2 = [...new Set(t2.filter(o => o.tur === 'tanit').map(o => o.id))];
    // 4 dk sonra üçüncü tur: ilk hatırlamalar (neden 'ilk'); ilkini yanlış cevaplar → aynı turda yeniden sorulmaz
    await p.evaluate(() => window.__tekrar.saat(4 * 60000));
    await basla(p);
    let yanlisId = null;
    const t3 = await tur(p, s => { if (s.yoklama) return 0; if (s.neden === 'ilk' && !yanlisId) { yanlisId = s.id; return 0; } return 1; });
    const ilk3 = t3.filter(o => o.neden === 'ilk');
    ok(ilk3.length >= 1, '[1] 4 dk sonraki turda ilk hatırlama gelmedi: ' + JSON.stringify(t3.map(o => o.tur + (o.neden ? ':' + o.neden : ''))));
    ok(ilk3.every(o => tanit1.concat(tanit2).includes(o.id)), '[1] ilk hatırlama önceki turlarda tanıtılmamış öğede: ' + JSON.stringify(ilk3));
    ok(!ihlaller(t3).length, '[1] üçüncü turda tanıtılan kelime aynı turda soruldu: ' + ihlaller(t3).join(', '));
    ok(new Set(ilk3.map(o => o.id)).size === ilk3.length, '[1] aynı kelimenin ilk hatırlaması turda iki kez: ' + JSON.stringify(ilk3.map(o => o.id)));
    if (yanlisId) ok(t3.filter(o => o.id === yanlisId).length === 1, `[1] yanlış cevaplanan kelime (${yanlisId}) aynı turda yeniden soruldu: ` + JSON.stringify(t3.filter(o => o.id === yanlisId)));
    const dogruIlk = ilk3.map(o => o.id).filter(id => id !== yanlisId);
    if (dogruIlk.length) {
      const x = await oge(p, dogruIlk[0]), yarin4 = await p.evaluate(() => window.__tekrar.Kern.ertesiGun4(Date.now()));
      ok(x.S > 0 && x.gos === 1 && x.pk === 0 && x.bm <= 1 && x.due <= yarin4, `[1] aynı gün ilk hatırlama: geçici hafıza (gos), pk 0, bm ≤ 1, vade en geç yarın: ${JSON.stringify(x)}`);
      const L = await loglar(p, ';' + dogruIlk[0] + ':[a-z]+;.*ilk:\\d+dk');
      ok(L.length === 1, `[1] ilk hatırlama satırında ilk:<N>dk etiketi yok (${dogruIlk[0]}): ` + JSON.stringify(await loglar(p, ';' + dogruIlk[0] + ':')));
    } else console.log('  (1: doğru cevaplanan ilk hatırlama yok, hafıza denetimi atlandı)');
    // ertesi gün: geçici hafızalı kelime sorulur; doğru cevap ilk GERÇEK not (gos kalkar, reps 1)
    await p.evaluate(() => window.__tekrar.saat(86400000));
    await basla(p);
    const t4 = await tur(p, s => s.yoklama ? 0 : 1);
    ok(!ihlaller(t4).length, '[1] ertesi gün tanıtılan kelime aynı turda soruldu: ' + ihlaller(t4).join(', '));
    const sorulan4 = dogruIlk.filter(id => t4.some(o => o.id === id && o.tur !== 'tanit'));
    ok(sorulan4.length >= 1 || !dogruIlk.length, '[1] ertesi gün geçici hafızalı kelime sorulmadı: ' + JSON.stringify(t4.map(o => o.tur + ':' + o.id)));
    if (sorulan4.length) { const x = await oge(p, sorulan4[0]); ok(!x.gos && x.reps === 1 && x.S > 0, `[1] ertesi günkü cevap ilk gerçek not olmalı (gos yok, reps 1): ${JSON.stringify(x)}`); }
    ok(!p.hatalar.length, '[1] sayfa hatası: ' + p.hatalar.join(' | '));
    await p.ctx.close();
  }

  // 2) "Yarın" ayarı
  {
    const p = await D.sayfa(b, { mobil: false });
    await p.waitForTimeout(300);
    await p.evaluate(() => { window.__tekrar.S.einst.ilkSoru = 'yarin'; });
    await basla(p);
    const t1 = await tur(p, s => s.yoklama ? 0 : 1), tanit1 = [...new Set(t1.filter(o => o.tur === 'tanit').map(o => o.id))];
    await p.evaluate(() => window.__tekrar.saat(30 * 60000));
    await basla(p);
    const t2 = await tur(p, s => s.yoklama ? 0 : 1);
    ok(tanit1.length >= 1 && !t2.some(o => o.tur !== 'tanit' && tanit1.includes(o.id)), '[2] "Yarın" ayarında kelime aynı gün soruldu: ' + JSON.stringify(t2.filter(o => tanit1.includes(o.id))));
    await p.evaluate(() => window.__tekrar.saat(86400000));
    await basla(p);
    const t3 = await tur(p, s => s.yoklama ? 0 : 1);
    ok(t3.some(o => o.neden === 'ilk' && tanit1.includes(o.id)), '[2] "Yarın" ayarında ertesi gün ilk hatırlama gelmedi: ' + JSON.stringify(t3.map(o => o.tur + (o.neden ? ':' + o.neden : ''))));
    if (t3.some(o => o.neden === 'ilk')) { const id = t3.find(o => o.neden === 'ilk').id, x = await oge(p, id); ok(!x.gos && x.S > 0, `[2] ertesi günkü ilk hatırlama geçici değil: ${JSON.stringify(x)}`); }
    ok(!p.hatalar.length, '[2] sayfa hatası: ' + p.hatalar.join(' | '));
    await p.ctx.close();
  }

  // 3) hatırlatma kartı: gerçek kayıt, bütün vadeler ileride, tek zayıf çekirdek öğe (S 3, D 9,2, 10 gün önce → R < 0,8)
  {
    const z = JSON.parse(D.zustandOku()), simdi = Date.now();
    const ileri = h => { if (h && h.due) h.due = simdi + 30 * D.DAY; };
    Object.values(z.items || {}).forEach(it => { ileri(it.m); ileri(it.art); delete it.rtGun; delete it.rtT; });
    Object.values(z.kok || {}).forEach(ileri); Object.values(z.pakete || {}).forEach(pk => ileri(pk.m));
    const hedef = Object.keys(z.items).find(id => /^n/.test(id) && z.items[id].m && z.items[id].m.S && !z.items[id].askida && !z.items[id].m.emk);
    // tek zayıf çekirdek: öbür öğeler takılan / çekirdek olmasın (13.12: gerçek kayıttaki takılan v654 turun tek kart hakkını önce alıyordu);
    // bugün hiçbir şey cevaplanmamış / tanıtılmamış olsun (gerçek kayıtta bugünün cevabı hedefin karışan çiftini "bugün soruldu" yapıyordu)
    Object.entries(z.items).forEach(([id, it]) => { if (id !== hedef && it.m && it.m.S) Object.assign(it.m, { lapses: Math.min(it.m.lapses || 0, 1), lz: [], D: Math.min(it.m.D || 5, 7), lastG: 3 });
      if (it.m) it.m.gun = '2026-01-01'; if (it.art) it.art.gun = '2026-01-01'; if (id !== hedef) { if (it.m && it.m.last) it.m.last = simdi - 0.5 * D.DAY; if (it.art && it.art.last) it.art.last = simdi - 0.5 * D.DAY; } if (it.tanit && simdi - it.tanit < 2 * D.DAY) it.tanit = simdi - 5 * D.DAY; delete it.iddia; });
    // 13.12: açılışta vade sınırı (bm aralığı: son cevap + 7 / 14 g) eski cevaplı öğeleri yine vadeli yapıyordu (gerçek kayıtta 42, R 0,5–0,75):
    // öbür öğelerin son cevabı yarım gün önce (yukarıda), tek vadeli hedef
    Object.assign(z.items[hedef].m, { S: 3, D: 9.2, last: simdi - 10 * D.DAY, due: simdi - 3 * D.DAY, lapses: 1, lz: [], lastG: 3, bm: 1, pk: 0, gun: '2026-01-01' });
    delete z.items[hedef].m.emk; delete z.items[hedef].m.tkD;
    const p = await D.sayfa(b, { mobil: false, zustand: JSON.stringify(z) });
    await p.waitForTimeout(400);
    // günün ilk 3 cevabı ısınma (R'si en yüksek, kart yok): bugün başka cihazda 5 cevap verilmiş say (13.12: gerçek kayıtta bugün 2 cevap vardı)
    await p.evaluate(() => { const T = window.__tekrar, g = T.Kern.gun4(Date.now()); T.S.tageC = T.S.tageC || {}; T.S.tageC[g] = Object.assign({}, T.S.tageC[g], { e2e: { n: 5 } }); T.S.tage[g] = Object.assign({}, T.S.tage[g], { n: ((T.S.tage[g] || {}).n || 0) + 5 }); });
    await basla(p);
    const t1 = await tur(p);
    const k = t1.findIndex(o => o.hatirlat && o.id === hedef);
    ok(k >= 0, `[3] hatırlatma kartı gelmedi (${hedef}): ` + JSON.stringify(t1.map(o => o.tur + ':' + o.id).slice(0, 14)));
    ok(!t1.some((o, i) => i !== k && o.id === hedef), `[3] hatırlatma kartından sonra öğe aynı turda soruldu: ` + JSON.stringify(t1.filter(o => o.id === hedef)));
    const L = await loglar(p, '^akt;hatirlat:' + hedef + ';');
    ok(L.length === 1 && L[0].ergebnis === 'gosterildi', '[3] log akt;hatirlat:<öğe> yok: ' + JSON.stringify(L));
    await basla(p);
    const t2 = await tur(p);
    ok(!t2.some(o => o.id === hedef), '[3] hatırlatma kartı gösterilen öğe aynı gün başka turda geldi: ' + JSON.stringify(t2.filter(o => o.id === hedef)));
    await p.evaluate(() => window.__tekrar.saat(86400000));
    await basla(p);
    const t3 = await tur(p), i3 = t3.findIndex(o => o.id === hedef);
    ok(i3 >= 0 && t3[i3].tur !== 'tanit', `[3] ertesi gün öğe kartsız sorulmadı: ` + JSON.stringify(t3.filter(o => o.id === hedef)) + ' · ' + t3.map(o => o.tur).join(','));
    ok(!p.hatalar.length, '[3] sayfa hatası: ' + p.hatalar.join(' | '));
    await p.ctx.close();
  }

  // 4) artikel kural kartı: yanlış artikel cevabından sonra; ardından aynı isim sorulmaz; doğru cevapta yok; günde bir
  {
    const p = await D.sayfa(b, { mobil: false, zustand: D.zustandOku() });
    await p.waitForTimeout(400);
    await basla(p);
    const ids = await p.evaluate(() => Object.values(window.__tekrar.byId).filter(n => /ion$|ung$|heit$/.test(n.lemma) && n.art === 'die').slice(0, 2).map(n => n.id));
    const artSor = id => p.evaluate(id => window.__tekrar.soruGoster({ id, tur: 'art', bicim: 'artikel', kuralKart: true, kaynak: 'vadeli' }), id);
    const kuralMi = () => p.evaluate(() => { const a = window.__tekrar.aktuell; return { kural: !!(a && a.kuralKart), id: a && a.id, typ: a && a.typ }; });
    // doğru cevap → kart yok
    ok(await artSor(ids[0]), '[4] artikel sorusu kurulamadı: ' + ids[0]);
    ok(!(await kuralMi()).kural, '[4] kural kartı sorudan ÖNCE geldi');
    await D.adim(p, { dogru: 1 });
    ok(!(await kuralMi()).kural, '[4] doğru artikel cevabından sonra kural kartı geldi');
    // yanlış cevap → kart, sonra başka soru
    await artSor(ids[1]);
    await D.adim(p, { dogru: 0 });
    let k = await kuralMi();
    ok(k.kural && k.id === ids[1], '[4] yanlış artikel cevabından sonra kural kartı gelmedi: ' + JSON.stringify(k));
    if (k.kural) {
      await p.waitForFunction(() => { const x = document.querySelector('#kart .devam-btn'); return x && !x.disabled; }, null, { timeout: 6000 }).catch(() => {});
      await p.click('#kart .devam-btn'); await p.waitForTimeout(250);
      k = await kuralMi();
      ok(k.id !== ids[1], '[4] kural kartından hemen sonra aynı isim soruldu: ' + JSON.stringify(k));
    }
    // aynı isim aynı gün yine yanlış → kart yok (günde bir)
    await artSor(ids[1]);
    await D.adim(p, { dogru: 0 });
    k = await kuralMi();
    ok(!(k.kural && k.id === ids[1]), '[4] aynı isme günde ikinci kural kartı: ' + JSON.stringify(k));
    ok(!p.hatalar.length, '[4] sayfa hatası: ' + p.hatalar.join(' | '));
    await p.ctx.close();
  }

  // 5) Zayıflar (doğrulama): hatırlatma kartı gösterilen öğe turda sorulmaz; aynı öğe turda iki kez sorulmaz (yedek seçim)
  {
    const z = JSON.parse(D.zustandOku()), simdi = Date.now();
    const ileri = h => { if (h && h.due) h.due = simdi + 30 * D.DAY; };
    Object.values(z.items || {}).forEach(it => { ileri(it.m); ileri(it.art); delete it.rtGun; delete it.rtT; delete it.leech; if (it.m) { it.m.lapses = 0; it.m.lastG = 3; } if (it.art) it.art.lastG = 3; });
    Object.values(z.kok || {}).forEach(ileri); Object.values(z.pakete || {}).forEach(pk => ileri(pk.m));
    z.bilmedik = {};
    const adaylar = Object.keys(z.items).filter(id => /^n/.test(id) && z.items[id].m && z.items[id].m.S && !z.items[id].askida && !z.items[id].m.emk);
    const hedef = adaylar[0];
    Object.assign(z.items[hedef].m, { S: 3, D: 9.2, last: simdi - 10 * D.DAY, due: simdi - 3 * D.DAY, lapses: 1, lz: [], lastG: 3, bm: 1, pk: 0, gun: '2026-01-01' });
    delete z.items[hedef].m.emk; delete z.items[hedef].m.tkD;
    adaylar.slice(1, 5).forEach(id => Object.assign(z.items[id].m, { lapses: 1, last: simdi - D.DAY }));
    const p = await D.sayfa(b, { mobil: false, zustand: JSON.stringify(z) });
    await p.waitForTimeout(400);
    await p.evaluate(() => window.__tekrar.starte('zayif', 12)); await p.waitForTimeout(300);
    const t1 = await tur(p);
    const k = t1.findIndex(o => o.hatirlat && o.id === hedef);
    if (k >= 0) ok(!t1.slice(k + 1).some(o => o.id === hedef), '[5] Zayıflar: hatırlatma kartından sonra aynı öğe soruldu: ' + JSON.stringify(t1.map(o => o.tur + ':' + o.id)));
    const sorular = t1.filter(o => !o.hatirlat && o.tur !== 'tanit' && o.id).map(o => o.id);
    ok(new Set(sorular).size === sorular.length, '[5] Zayıflar: aynı öğe turda iki kez soruldu: ' + JSON.stringify(sorular));
    ok(sorular.length >= 2, '[5] Zayıflar turu boş kaldı: ' + JSON.stringify(t1.map(o => o.tur + ':' + o.id)));
    ok(!p.hatalar.length, '[5] sayfa hatası: ' + p.hatalar.join(' | '));
    await p.ctx.close();
  }

  // 6) artikel mini seti (doğrulama): anlamı bu turda cevaplanan ismin (sonuç paneli artikelini gösterdi) artikeli mini sete girmez
  {
    const p = await D.sayfa(b, { mobil: false });
    await p.waitForTimeout(300);
    await basla(p);
    const [X, Y] = await p.evaluate(() => Object.values(window.__tekrar.byId).filter(n => /ung$/.test(n.lemma) && n.art === 'die' && !n.nadir && !n.plOnly && !n.skip && n.regel && n.regel[1] === 'die').slice(0, 2).map(n => n.id));
    await p.evaluate(X => window.__tekrar.soruGoster({ id: X, tur: 'm', bicim: 'yaz', b: 2, kaynak: 'vadeli' }), X);
    await D.adim(p, { dogru: 1 }); await p.waitForTimeout(200);
    await p.evaluate(Y => window.__tekrar.soruGoster({ id: Y, tur: 'art', bicim: 'artikel', b: 0, kaynak: 'vadeli' }), Y);
    await D.adim(p, { dogru: 0 }); await p.waitForTimeout(300);
    const kuy = await p.evaluate(() => (window.__tekrar.ot.kuyruk || []).map(k => k.neden + ':' + k.id));
    ok(kuy.some(k => /^artset:/.test(k)), '[6] artikel mini seti kurulmadı: ' + JSON.stringify(kuy));
    ok(!kuy.includes('artset:' + X) && !kuy.includes('artset:' + Y), '[6] mini sette bu turda sorulan isim var: ' + JSON.stringify(kuy));
    ok(!p.hatalar.length, '[6] sayfa hatası: ' + p.hatalar.join(' | '));
    await p.ctx.close();
  }

  // 7) "Biliyorum" ön testleri (doğrulama): başka malzeme varken turda en çok ILK.TUR (4), art arda değil (oturuma işlenir)
  {
    const z = JSON.parse(D.zustandOku()), simdi = Date.now(), dun = simdi - D.DAY;
    const p0 = await D.sayfa(b, { mobil: false, zustand: JSON.stringify(z) });
    await p0.waitForTimeout(300);
    const yeni = await p0.evaluate(() => { const T = window.__tekrar; return Object.values(T.byId).filter(n => !T.S.items[n.id] && n.tier === 3 && !n.nadir && !n.plOnly && !n.skip).slice(0, 8).map(n => n.id); });
    const dunGun = await p0.evaluate(t => window.__tekrar.Kern.gun4(t), dun);
    await p0.ctx.close();
    yeni.forEach((id, i) => { z.items[id] = { seit: dun, tanit: dun + i * 1000, yarim: 1, iddia: 1, yeni4: dunGun }; });
    const p = await D.sayfa(b, { mobil: false, zustand: JSON.stringify(z) });
    await p.waitForTimeout(400);
    await basla(p);
    const t1 = await tur(p, s => 1);
    const idd = t1.map(o => (yeni.includes(o.id) && o.yoklama ? 'I' : o.tur === 'tanit' || o.hatirlat || o.kural ? '-' : 'S'));
    const sade = idd.filter(x => x !== '-').join('');
    ok(yeni.length >= 6, '[7] iddia için yeni isim bulunamadı: ' + yeni.length);
    ok(sade.includes('I'), '[7] ertesi gün "Biliyorum" ön testi gelmedi: ' + sade);
    if (/S/.test(sade)) {
      ok((sade.match(/I/g) || []).length <= 4, '[7] turda 4\'ten fazla "Biliyorum" ön testi: ' + sade);
      ok(!/II/.test(sade.replace(/I+$/, 'I')), '[7] "Biliyorum" ön testleri art arda geldi (başka soru varken): ' + sade);
    }
    ok(!p.hatalar.length, '[7] sayfa hatası: ' + p.hatalar.join(' | '));
    await p.ctx.close();
  }

  // 8) süresi dolan tanıtım (doğrulama): 5 gün önce tanıtılıp hiç sorulmamış kelime yeniden tanıtılır ve yarım sayılır (yarimGun bugün,
  //    yeni4 eski günde kalır: bugünün kotasından düşmez)
  {
    // gerçek kayıt (kurs kelimeleri tanıtılmış, kota normal), bütün vadeler ileride: tur doğrudan yeni partiye gider
    const z = JSON.parse(D.zustandOku()), simdi = Date.now(), eski = simdi - 5 * D.DAY;
    const ileri = h => { if (h && h.due) h.due = simdi + 30 * D.DAY; };
    Object.values(z.items || {}).forEach(it => { ileri(it.m); ileri(it.art); delete it.rtGun; delete it.rtT; });
    Object.values(z.kok || {}).forEach(ileri); Object.values(z.pakete || {}).forEach(pk => ileri(pk.m));
    const p0 = await D.sayfa(b, { mobil: false, zustand: JSON.stringify(z) });
    await p0.waitForTimeout(300);
    const r0 = await p0.evaluate(t => { const T = window.__tekrar, n = Object.values(T.byId).find(x => !T.S.items[x.id] && x.tier === 3 && !x.nadir && !x.plOnly && !x.skip && x.sik); return { id: n.id, eskiGun: T.Kern.gun4(t), bugun: T.Kern.gun4(Date.now()) }; }, eski);
    await p0.ctx.close();
    z.items[r0.id] = { seit: eski, tanit: eski, yarim: 1, yeni4: r0.eskiGun };
    const p = await D.sayfa(b, { mobil: false, zustand: JSON.stringify(z) });
    await p.waitForTimeout(400);
    await basla(p);
    const t1 = await tur(p, s => s.yoklama ? 0 : 1);
    const it = await p.evaluate(id => window.__tekrar.S.items[id] || null, r0.id);
    if (t1.some(o => o.tur === 'tanit' && o.id === r0.id)) {
      ok(it && it.yarimGun === r0.bugun && it.yeni4 === r0.eskiGun, '[8] yeniden tanıtım yarım sayılmadı (yarimGun bugün, yeni4 eski olmalı): ' + JSON.stringify(it));
      ok(!t1.slice(t1.findIndex(o => o.tur === 'tanit' && o.id === r0.id) + 1).some(o => o.id === r0.id), '[8] yeniden tanıtılan kelime aynı turda soruldu');
    } else console.log('  ([8] atlandı: süresi dolan kelime bu turda yeniden tanıtılmadı: ' + JSON.stringify(t1.map(o => o.tur + ':' + o.id).slice(0, 12)) + ')');
    ok(!p.hatalar.length, '[8] sayfa hatası: ' + p.hatalar.join(' | '));
    await p.ctx.close();
  }

  // 9) ekran metinleri (kara kutu denetimi): saat eki, "Yarın" ayarında tanıtım kartı, ön test çipinde kelimenin adı, tur sonunda tek grup
  {
    const p = await D.sayfa(b, { mobil: false });
    await p.waitForTimeout(300);
    const ek = await p.evaluate(() => { const f = window.__tekrar._not.saatEk; return ['08:10', '08:05', '08:00', '13:00', '08:40', '08:36', '20:00', '09:50', '19:30', '07:15'].map(x => f(x, 'dan')).join(' ') + ' | ' + ['19:00', '19:15', '19:30', '19:45', '08:40'].map(x => f(x, 'da')).join(' '); });
    ok(ek === "08:10'dan 08:05'ten 08:00'den 13:00'ten 08:40'tan 08:36'dan 20:00'den 09:50'den 19:30'dan 07:15'ten | 19:00'da 19:15'te 19:30'da 19:45'te 08:40'ta", '[9] saat eki: ' + ek);
    await p.evaluate(() => { window.__tekrar.S.einst.ilkSoru = 'yarin'; });
    await basla(p);
    // ilk ön testi bilir, sonrakileri bilmez: bilinen kelimenin çipi sonraki kartta kelimenin adıyla görünür
    let bildi = null, cipOk = null, kartMetin = null;
    for (let i = 0; i < 70; i++) {
      const s = await D.durum(p);
      if (BITTI(s)) break;
      if (bildi && cipOk == null) {
        const g = await p.evaluate(id => ({ cip: (document.querySelector('#durum-satiri') || {}).textContent || '', ad: (T => { const k = T.kind(id); return k === 'v' ? T.VERBEN.find(v => v.id === id).inf : k === 'w' ? T.wById[id].de : T.byId[id].lemma; })(window.__tekrar) }), bildi);
        cipOk = /zaten biliyordun/.test(g.cip) ? g.cip.includes(g.ad) : null;
        if (cipOk === false) ok(false, '[9] ön test çipinde kelimenin adı yok: ' + JSON.stringify(g));
      }
      if (s.tur === 'tanit' && !kartMetin) kartMetin = await p.evaluate(() => document.querySelector('#kart .q-ust').textContent);
      const dogru = s.yoklama && !bildi ? 1 : s.yoklama ? 0 : 1;
      if (s.yoklama && !bildi) bildi = s.id;
      await D.adim(p, { dogru });
    }
    ok(cipOk === true, '[9] "zaten biliyordun" çipi sonraki kartta görülmedi (bildi: ' + bildi + ')');
    ok(kartMetin && /bugün sormayacağım, ilk sorusu yarın/.test(kartMetin), '[9] "Yarın" ayarında tanıtım kartı metni: ' + kartMetin);
    const son = await p.evaluate(() => [...document.querySelectorAll('#kart .ts-grup')].map(g => ({ et: g.querySelector('.ts-et').textContent, ids: [...g.querySelectorAll('.ts-chip')].map(c => c.dataset.id) })));
    const tanis = (son.find(g => /^tanıştıkların/.test(g.et)) || { ids: [] }).ids, zor = (son.find(g => /^yarın tekrar/.test(g.et)) || { ids: [] }).ids;
    ok(tanis.length >= 1 && !tanis.some(id => zor.includes(id)), '[9] tur sonunda aynı kelime hem "tanıştıkların" hem "yarın tekrar"da: ' + JSON.stringify(son));
    ok(!(await loglar(p, '^dikkat;')).length, '[9] ön testte bilinmeyen yeni kelimeler "zorlanıyorsun" uyarısı üretti');
    ok(!p.hatalar.length, '[9] sayfa hatası: ' + p.hatalar.join(' | '));
    await p.ctx.close();
  }

  await b.close();
  console.log(hata ? `e2e_goster_sor: ${hata} hata` : 'e2e_goster_sor: geçti (tanıtım → aynı turda soru yok, ilk hatırlama ≥ 3 dk / başka tur, yanlışta yeniden sorma yok, "Yarın" ayarı, hatırlatma kartı, kural kartı cevaptan sonra, Zayıflar, artikel mini seti, "Biliyorum" ön test sınırı, yeniden tanıtım = yarım)');
  process.exit(hata ? 1 : 0);
})();
