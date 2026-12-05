// Ön test (yoklama) ve "Biliyorum · yarın sor" (19.11; 5.12: ertesi gün). Kullanım: node tests/e2e_yoklama.js
// 1) tekrar sırası boşken (bütün vadeler ileride) ön test hakkı bitmiş: tanıtımda "Biliyorum · yarın sor" → kelime o gün bir daha
//    gösterilmez / sorulmaz (Tuna 19.11: "atıyor, sonra tekrar aynısı"; 5.12: "kelimeyi veriyor, hemen sonra soruyor"), ertesi gün
//    tanıtımsız ön testle sorulur
// 2) ön testi bilemeyince gelen tanıtımda "Biliyorum, sonra sor" yok; tanıtım satırında `yoklama` etiketi
// 3) bilinen ön test: kotadan düşmez, tur sonunda "zaten biliyordun", tur satırında bildi:N
// 4) normal tur (vadeliler var): "Biliyorum" denen kelime ertesi gün sorulur; bilemezse tanıtım kartı
// 5) "çeviri kötü" düğmesi (20.11): cümleli soruda log akt;ceviri:<öğe>
const D = require('./surucu');
let hata = 0;
const ok = (k, m) => { if (!k) { hata++; console.log('HATA:', m); } };
// test günü: kayıttaki son çalışma gününün ertesi (bugünün yeni kelime hakkı dolu olmasın; 3+ gün ara "dönüş turu" yapar: yeni yok)
const GUN = (() => { const z = JSON.parse(D.zustandOku()), son = Object.keys(z.tage || {}).sort().pop() || '2026-11-19', d = new Date(son + 'T12:00:00'); d.setDate(d.getDate() + 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; })(), SAAT = new Date(GUN + 'T10:00:00').getTime();
// gerçek kopya; ileri: true → bütün vadeler 30 gün sonraya (tekrar sırası boş), gs4: o günün sayaçları
function kopya(o) {
  const z = JSON.parse(D.zustandOku());
  if (o.ileri) {
    const ileri = h => { if (h && h.due) h.due = SAAT + 30 * D.DAY; };
    Object.values(z.items || {}).forEach(it => { ileri(it.m); ileri(it.art); });
    Object.values(z.kok || {}).forEach(ileri);
    Object.values(z.pakete || {}).forEach(p => ileri(p.m));
  }
  z.gs4 = Object.assign({ g: GUN, metin: 0, kok: 4, kokYeni: 2, yoklama: 0, ekYeni: 0, ekYeniTeklif: 0, bonus: 0 }, o.gs4 || {});
  return JSON.stringify(z);
}
const durum = p => p.evaluate(() => {
  const T = window.__tekrar, q = T.aktuell, ot = T.ot;
  return { typ: q && q.typ, id: q && q.id, yoklama: !!(q && q.yoklama), kisa: !!(q && q.kisa), sorBtn: !!document.querySelector('[data-act="tanit-sor"]'),
    n: T.tur ? T.tur.n : 0, bos: !!document.querySelector('#kart .bos') };
});
const loglar = p => p.evaluate(() => window.__tekrar.S.log.filter(e => e.modus === 'yeni' || e.modus === 'tur' || /bicim:yoklama/.test(e.notiz || '')).map(e => ({ modus: e.modus, id: e.id, ergebnis: e.ergebnis, frage: e.frage, notiz: e.notiz })));
// ön test ve diğer sorular ortak sürücüyle (surucu.adim: yoklamada fiil yalnız mastar + sich)
const cevapla = (p, s, dogru) => D.adim(p, { dogru: dogru ? 1 : 0 });

(async () => {
  const b = await D.tarayici();
  if (!b) { console.log('e2e_yoklama: Playwright yok, atlandı'); return; }

  // 1) tekrar sırası boş + ön test hakkı bitmiş (günde 20): tanıtım → "Biliyorum · yarın sor" (5.12): kelime bu turda bir daha
  //    gösterilmez / sorulmaz, kotaya sayılmaz (iddia); ertesi gün tanıtımsız ön testle sorulur, bilinirse 'yeni;bekannt'
  {
    const p = await D.sayfa(b, { zustand: kopya({ ileri: true, gs4: { yoklama: 20 } }), saatOfs: SAAT - Date.now() });
    await p.waitForTimeout(400);
    await p.evaluate(() => window.__tekrar.starte('akis', 12));
    await p.waitForTimeout(300);
    let s = await durum(p), ertId = null, yineGoruldu = null, gorulen = [];
    for (let i = 0; i < 40; i++) {
      s = await durum(p);
      if (s.typ === 'tanit') gorulen.push(s.id);
      if (ertId && s.id === ertId) yineGoruldu = s.typ + (s.yoklama ? ':yoklama' : '');
      if (s.typ === 'tanit' && !s.kisa && !ertId) {
        ok(s.sorBtn, '[1] ön testsiz tanıtımda "Biliyorum · yarın sor" yok');
        ertId = s.id;
        await p.click('[data-act="tanit-sor"]'); await p.waitForTimeout(250);
        continue;
      }
      if (s.typ === 'leer' || s.typ === 'turSonu' || s.bos) break;
      await D.adim(p, { dogru: 1 });
    }
    ok(ertId, '[1] tanıtım kartı gelmedi (tekrar sırası boşken parti bekleniyordu): ' + JSON.stringify(s));
    ok(!yineGoruldu, `[1] "Biliyorum" denen kelime (${ertId}) aynı turda yeniden geldi (${yineGoruldu}); görülen tanıtımlar: ${gorulen.join(',')}`);
    let L = await loglar(p);
    ok(L.some(e => e.modus === 'yeni' && e.id === ertId && e.ergebnis === 'iddia'), `[1] 'yeni;iddia' satırı yok: ${JSON.stringify(L.filter(e => e.id === ertId))}`);
    const it0 = await p.evaluate(id => { const it = window.__tekrar.S.items[id] || {}; return { iddia: it.iddia, tanit: !!it.tanit, yeni4: it.yeni4 || null, m: !!(it.m && it.m.S) }; }, ertId);
    ok(it0.iddia === 1 && it0.tanit && !it0.yeni4 && !it0.m, '[1] iddia durumu (tanit + iddia, kotaya sayılmaz, hafıza yok): ' + JSON.stringify(it0));
    // aynı gün yeni turda da sorulmaz
    await p.evaluate(() => window.__tekrar.starte('akis', 12)); await p.waitForTimeout(300);
    let ayniGun = null;
    for (let i = 0; i < 30; i++) {
      s = await durum(p);
      if (s.id === ertId) { ayniGun = s.typ; break; }
      if (s.typ === 'leer' || s.typ === 'turSonu' || s.bos) break;
      await D.adim(p, { dogru: 1 });
    }
    ok(!ayniGun, `[1] "Biliyorum" denen kelime aynı gün başka turda geldi (${ayniGun})`);
    // ertesi gün: tanıtımsız ön test → bilinince 'yeni;bekannt', hafıza kolay başlangıç, iddia kalkar
    await p.evaluate(() => { window.__tekrar.saat(86400000); window.__tekrar.starte('akis', 12); }); await p.waitForTimeout(400);
    let soruldu = false, onceTanit = false;
    for (let i = 0; i < 40 && !soruldu; i++) {
      s = await durum(p);
      if (s.id === ertId && s.typ === 'tanit') { onceTanit = true; break; }
      if (s.id === ertId && s.yoklama) { soruldu = true; await cevapla(p, s, true); break; }
      if (s.typ === 'leer' || s.typ === 'turSonu' || s.bos) break;
      await D.adim(p, { dogru: 1 });
    }
    ok(!onceTanit, `[1] ertesi gün "Biliyorum" denen kelime ön testten önce tanıtıldı (${ertId})`);
    ok(soruldu, `[1] ertesi gün "Biliyorum" denen kelime (${ertId}) ön testle sorulmadı; son: ${JSON.stringify(s)}`);
    L = await loglar(p);
    ok(L.some(e => e.modus === 'yeni' && e.id === ertId && e.ergebnis === 'bekannt'), `[1] ertesi gün bilinince 'yeni;bekannt' satırı yok: ${JSON.stringify(L.filter(e => e.id === ertId))}`);
    const it1 = await p.evaluate(id => { const it = window.__tekrar.S.items[id] || {}; return { iddia: it.iddia || null, S: it.m && it.m.S, yeni4: it.yeni4 || null }; }, ertId);
    ok(!it1.iddia && it1.S > 7 && !it1.yeni4, '[1] bilinen iddia: hafıza kolay başlangıç, iddia yok, kota yok: ' + JSON.stringify(it1));
    ok(!p.hatalar.length, '[1] sayfa hatası: ' + p.hatalar.join(' | '));
    await p.ctx.close();
  }

  // 2) + 3) ön test: ilk kelimeyi bilemez (tanıtımda "Biliyorum, sonra sor" yok, satırda 'yoklama'), kalanları bilir (bildi)
  {
    const p = await D.sayfa(b, { zustand: kopya({ ileri: true }), saatOfs: SAAT - Date.now() });
    await p.waitForTimeout(400);
    await p.evaluate(() => window.__tekrar.starte('akis', 12));
    await p.waitForTimeout(300);
    let ilkYok = null, tanitBtn = null, bildi = [], s;
    for (let i = 0; i < 40; i++) {
      s = await durum(p);
      if (s.typ === 'turSonu' || s.typ === 'leer' || s.bos) break;
      if (s.yoklama) {
        const dogru = !!ilkYok;
        if (!ilkYok) ilkYok = s.id; else bildi.push(s.id);
        await cevapla(p, s, dogru); continue;
      }
      if (s.typ === 'tanit' && s.id === ilkYok && tanitBtn == null) tanitBtn = s.sorBtn;
      await D.adim(p, { dogru: 1 });
    }
    ok(ilkYok, '[2] ön test gelmedi');
    ok(tanitBtn === false, `[2] ön testi bilemediği kelimenin tanıtımında "Biliyorum, sonra sor" var (ya da tanıtım gelmedi): ${tanitBtn}`);
    const L = await loglar(p);
    ok(L.some(e => e.modus === 'yeni' && e.id === ilkYok && e.ergebnis === 'neu' && / \| yoklama \| /.test(e.notiz)), `[2] tanıtım satırında 'yoklama' etiketi yok: ${JSON.stringify(L.filter(e => e.id === ilkYok))}`);
    if (bildi.length) {
      const yeni4 = await p.evaluate(ids => ids.filter(id => window.__tekrar.S.items[id] && window.__tekrar.S.items[id].yeni4), bildi);
      ok(!yeni4.length, '[3] ön testte bilinen kotaya sayıldı: ' + yeni4.join(','));
      const tur = L.filter(e => e.modus === 'tur').pop();
      ok(tur && new RegExp(`bildi:${bildi.length}\\b`).test(tur.notiz), `[3] tur satırında bildi:${bildi.length} yok: ${tur && tur.notiz}`);
    } else console.log('  (3 atlandı: partide ikinci ön test yoktu)');
    ok(!p.hatalar.length, '[2] sayfa hatası: ' + p.hatalar.join(' | '));
    await p.ctx.close();
  }

  // 4) normal tur (gerçek vadeler) + ön test hakkı bitmiş: "Biliyorum · yarın sor" → bu turda sorulmaz; ertesi gün ön testte
  //    bilemezse hemen tanıtım kartı ("Biliyorum" düğmesi yok), iddia kalkar (normal yeni kelime olur)
  {
    const p = await D.sayfa(b, { zustand: kopya({ gs4: { yoklama: 20 } }), saatOfs: SAAT - Date.now() });
    await p.waitForTimeout(400);
    await p.evaluate(() => window.__tekrar.starte('akis', 12));
    await p.waitForTimeout(300);
    let ertId = null, yine = null, s;
    for (let i = 0; i < 40; i++) {
      s = await durum(p);
      if (s.typ === 'turSonu' || s.typ === 'leer' || s.bos) break;
      if (ertId && s.id === ertId) yine = s.typ;
      if (s.typ === 'tanit' && !s.kisa && !ertId && s.sorBtn) { ertId = s.id; await p.click('[data-act="tanit-sor"]'); await p.waitForTimeout(250); continue; }
      await D.adim(p, { dogru: 1 });
    }
    if (ertId) {
      ok(!yine, `[4] "Biliyorum" denen kelime (${ertId}) aynı turda yeniden geldi (${yine})`);
      await p.evaluate(() => { window.__tekrar.saat(86400000); window.__tekrar.starte('akis', 12); }); await p.waitForTimeout(400);
      let soruldu = false, sonra = null;
      for (let i = 0; i < 40; i++) {
        s = await durum(p);
        if (s.typ === 'turSonu' || s.typ === 'leer' || s.bos) break;
        if (s.id === ertId && s.yoklama) { soruldu = true; await cevapla(p, s, false); sonra = await durum(p); break; }
        await D.adim(p, { dogru: 1 });
      }
      ok(soruldu, `[4] ertesi gün "Biliyorum" denen kelime (${ertId}) ön testle sorulmadı; son: ${JSON.stringify(s)}`);
      if (soruldu) {
        ok(sonra.typ === 'tanit' && sonra.id === ertId && !sonra.sorBtn, `[4] ön testi bilemeyince tanıtım kartı ("Biliyorum" düğmesiz) gelmedi: ${JSON.stringify(sonra)}`);
        await D.adim(p, { dogru: 1 });
        const it = await p.evaluate(id => { const it = window.__tekrar.S.items[id] || {}; return { iddia: it.iddia || null, tanit: !!it.tanit, m: !!(it.m && it.m.S) }; }, ertId);
        ok(!it.iddia && it.tanit && !it.m, '[4] bilinemeyen iddia normal yeni kelime olur (tanıtıldı, hafıza yok): ' + JSON.stringify(it));
        // tanıtımdan sonra bu turda sorulmaz (göster → sor)
        let ayniTur = null;
        for (let i = 0; i < 30; i++) {
          s = await durum(p);
          if (s.typ === 'turSonu' || s.typ === 'leer' || s.bos) break;
          if (s.id === ertId) { ayniTur = s.typ; break; }
          await D.adim(p, { dogru: 1 });
        }
        ok(!ayniTur, `[4] tanıtılan kelime aynı turda soruldu (${ayniTur})`);
      }
    } else console.log('  (4 atlandı: turda tanıtım yoktu)');
    ok(!p.hatalar.length, '[4] sayfa hatası: ' + p.hatalar.join(' | '));
    await p.ctx.close();
  }

  // 5) "çeviri kötü" (20.11): cümleli soruda sonuç panelinde düğme → log akt;ceviri:<öğe> (Almanca cümle antwort'ta), düğme "not alındı" olur
  {
    const p = await D.sayfa(b, { zustand: kopya({}), saatOfs: SAAT - Date.now() });
    await p.waitForTimeout(400);
    await p.evaluate(() => window.__tekrar.starte('akis', 12));
    await p.waitForTimeout(300);
    let tiklandi = null;
    for (let i = 0; i < 30 && !tiklandi; i++) {
      const s = await durum(p);
      if (s.typ === 'turSonu' || s.typ === 'leer' || s.bos) break;
      const kontext = await p.evaluate(() => { const q = window.__tekrar.aktuell; return q && q.input && q.kontext ? q.kontext : null; });
      if (kontext) {
        await D.adim(p, { dogru: 1, sonucCek: async () => {
          if (await p.$('.sonuc [data-act="ceviri-kotu"]')) { await p.click('.sonuc [data-act="ceviri-kotu"]'); await p.waitForTimeout(80); tiklandi = { kontext, ok: !!(await p.$('.sonuc .cev-ok')) }; }
        } });
        continue;
      }
      await D.adim(p, { dogru: 1 });
    }
    ok(tiklandi && tiklandi.ok, '[5] "çeviri kötü" düğmesi yok ya da "not alındı" olmadı: ' + JSON.stringify(tiklandi));
    if (tiklandi) {
      const L = await p.evaluate(() => window.__tekrar.S.log.filter(e => e.modus === 'akt' && /^ceviri:/.test(e.id)));
      ok(L.length === 1 && L[0].antwort === tiklandi.kontext && L[0].ergebnis === 'kotu', '[5] çeviri log satırı: ' + JSON.stringify(L));
    }
    ok(!p.hatalar.length, '[5] sayfa hatası: ' + p.hatalar.join(' | '));
    await p.ctx.close();
  }

  await b.close();
  console.log(hata ? `e2e_yoklama: ${hata} hata` : 'e2e_yoklama: geçti ("Biliyorum · yarın sor": aynı gün yok, ertesi gün ön test; ön testten gelen tanıtım, bildi, çeviri kötü)');
  process.exit(hata ? 1 : 0);
})();
