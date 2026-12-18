// Bugün aktif süre çizgisi, pazartesi kuralı (hedef 1 tur, not), İlerleme "üretim doğruluğu" kartı (6.11).
// Gerçek log/zustand.json kopyası + sentetik log satırları; saat sabit tarihlere kaydırılır. Kullanım: node tests/e2e_ek.js
const D = require('./surucu');
let hata = 0;
const ok = (k, m) => { if (!k) { hata++; console.log('HATA:', m); } };
const satir = (zeit, modus, ergebnis, notiz) => ({ zeit, modus, id: 'x', item: 'x', frage: '', antwort: '', ergebnis, loesung: '', notiz });
(async () => {
  const b = await D.tarayici();
  if (!b) { console.log('e2e_ek: Playwright yok, atlandı'); return; }
  // 19.11: gerçek kayıtta test günlerinin (14–16.11) gerçek cevapları var (hedef bitmiş görünüyordu): o günlerden sonrası kopyadan silinir
  const z = JSON.parse(D.zustandOku());
  ['tage', 'tageC'].forEach(k => Object.keys(z[k] || {}).forEach(d => { if (d >= '2026-11-13') delete z[k][d]; }));
  delete z.log;
  const zs = JSON.stringify(z);
  const ac = async (zaman, log) => {
    const p = await D.sayfa(b, { mobil: true, zustand: zs, saatOfs: new Date(zaman).getTime() - Date.now() });
    // başsız Chromium + file://: büyük localStorage yazımlarından hemen sonra yenilenince yazım kaybolabiliyor (e2e_ui notu) → diske işlensin diye bekle
    // log, yenilenen belgenin başında (uygulama betiğinden önce) yazılır: kapanan sayfanın pagehide kaydı ve başsız Chromium'un yenilemede yazım kaybı etkilemesin (14.11)
    if (log) { await p.addInitScript(l => { localStorage.setItem('almanca-tekrar-log', l); }, JSON.stringify(log)); await p.reload(); await p.waitForFunction(() => !!window.__tekrar, null, { timeout: 8000 }).catch(() => {}); }
    await p.waitForTimeout(500);
    return p;
  };
  const metin = (p, s) => p.evaluate(s => { const e = document.querySelector(s); return e ? e.textContent.replace(/\s+/g, ' ').trim() : null; }, s);
  // pazartesi: aktif süre (30 + 120 + 120) + (30 + 20 + 10 + 10) = 340 sn ≈ 6 dk (36 dk.lık ara sayılmaz); hedef 1 tur; not görünür; Ayarlar asıl seçimi gösterir
  const g = '2026-11-16';
  const log = [
    satir(g + ' 10:00:00', 'wort', 'richtig', 'basamak:B2 | bicim:yaz | not:m3 | sek:30'),
    satir(g + ' 10:02:00', 'wort', 'richtig', 'basamak:B2 | bicim:yaz0 | not:m3 | sek:5'),
    satir(g + ' 10:04:00', 'satz', 'fast', 'basamak:B3 | bicim:bos | not:m3 | yazım | sek:5'),
    satir(g + ' 10:40:00', 'wort', 'falsch', 'basamak:B2 | bicim:yaz | not:m1 | sek:30'),
    satir(g + ' 10:40:20', 'wort', 'falsch', 'basamak:B1 | bicim:yaz0 | not:- | tekrar:1 | sek:8'),
    satir(g + ' 10:40:30', 'erk', 'richtig', 'basamak:B1 | bicim:sec | not:m3 | sek:2'),
    satir(g + ' 10:40:40', 'art', 'falsch', 'basamak:- | bicim:artikel | not:a1 | sek:1'),
  ];
  let p = await ac(g + 'T10:41:00', log);
  const dk = await metin(p, '.dk-satir');
  ok(/bugün 6 dk/.test(dk || ''), `aktif süre: ${dk}`);
  ok(/20 dk/.test(dk || ''), `dk hedefi: ${dk}`);
  const halka = await metin(p, '.halka-ic');
  ok(/\/1/.test(halka || '') || /✓/.test(halka || ''), `pazartesi hedef 1 tur: ${halka}`);
  const pzt = await metin(p, '.ana-bilgi.pazartesi');
  ok(/1 tur/.test(pzt || ''), `pazartesi notu: ${pzt}`);
  const gh = await p.evaluate(() => window.__tekrar.S.ayar4.turHedef);
  // İlerleme: bu hafta üretim (yaz r, yaz0 r, bos fast, yaz f) = 2,5/4 → %63; tekrar:1 ve artikel hariç; seçmeli 1/1 → %100
  await p.click('.alt-nav button[data-v="gecmis"]'); await p.waitForTimeout(400);
  const bu = await metin(p, '.ud-satir.bu');
  ok(/bu hafta/.test(bu || '') && /%63/.test(bu || '') && /%100/.test(bu || ''), `üretim doğruluğu: ${bu}`);
  ok(/Asıl ölçü üretim/.test(await metin(p, '#ilerleme-ust') || ''), 'açıklama yok');
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= 390), 'İlerleme yatay taşma');
  // Ayarlar: pazartesi de asıl seçim (S.ayar4.turHedef) işaretli
  await p.click('.alt-nav button[data-v="diger"]'); await p.waitForTimeout(200);
  await p.click('[data-git="ayar"][data-v="ayar"]'); await p.waitForTimeout(300);
  const sec = await p.evaluate(() => { const b = document.querySelector('[data-ayar="hedef"] [aria-pressed="true"]'); return b ? +b.dataset.val : null; });
  ok(gh == null || sec === Math.max(1, Math.min(8, +gh || 2)), `Ayarlar günlük hedef: ${sec} (ayar ${gh})`);
  ok(!p.hatalar.length, 'sayfa hatası: ' + p.hatalar.join(' | '));
  await p.ctx.close();
  // pazar akşamı: "yarın pazartesi" notu; cumartesi: not yok, hedef asıl seçim
  p = await ac('2026-11-15T19:00:00');
  // 6.11 denetim: hedef bitmeden "yarın 1 tur yeter" yanıltıcı → not yalnız pazarın hedefi bitince
  ok(!/Yarın pazartesi/.test(await metin(p, '.ana-bilgi.pazartesi') || ''), 'pazar akşamı hedef bitmeden not var');
  await p.ctx.close();
  p = await ac('2026-11-14T10:00:00');
  ok(!(await metin(p, '.ana-bilgi.pazartesi')), 'cumartesi pazartesi notu çıktı');
  const h2 = await metin(p, '.halka-ic');
  ok(!/\/1tur/.test((h2 || '').replace(/\s/g, '')) || gh === 1, `cumartesi hedef: ${h2}`);
  await p.ctx.close();
  // 18.12 izinli günler (daten/seri_izin.js: 17–19.12 Almanya yolculuğu): 8–16.12 çalışıldı, 17–19.12 boş, 2 dondurucu → 20.12'de seri 9,
  // dondurucu harcanmaz; izin olmasaydı 3 boş gün > 2 dondurucu: seri sıfır
  {
    const z = JSON.parse(zs); z.tage = {}; z.tageC = {};
    for (let d = 8; d <= 16; d++) { const k = '2026-12-' + String(d).padStart(2, '0'); z.tage[k] = { n: 30 }; z.tageC[k] = { e2e: { n: 30 } }; }
    z.seri = { frz: 2, donmus: {}, rekor: 9, rekorGoc: true };
    const p2 = await D.sayfa(b, { mobil: true, zustand: JSON.stringify(z), saatOfs: new Date('2026-12-20T10:00:00').getTime() - Date.now() });
    await p2.waitForTimeout(400);
    const r = await p2.evaluate(() => { const T = window.__tekrar, izin = Object.keys(window.SERI_IZIN || {}); T.seri.bakim(); const ile = { n: T.seri.say(), frz: T.seri.durum().frz };
      const yedek = window.SERI_IZIN; window.SERI_IZIN = {}; const sizin = T.seri.say(); window.SERI_IZIN = yedek; return { izin, ile, sizin }; });
    ok(['2026-12-17', '2026-12-18', '2026-12-19'].every(k => r.izin.includes(k)), 'izinli günler dosyası yüklenmedi: ' + JSON.stringify(r.izin));
    ok(r.ile.n === 9 && r.ile.frz === 2, 'izinli günlerle seri 9, dondurucu 2 olmalı: ' + JSON.stringify(r.ile));
    ok(r.sizin === 0, 'izin olmasaydı seri sıfır olmalıydı (kontrol): ' + r.sizin);
    await p2.ctx.close();
  }
  await b.close();
  console.log(hata ? `e2e_ek: ${hata} hata` : 'e2e_ek: geçti (aktif süre, pazartesi, üretim doğruluğu, izinli günler)');
  process.exit(hata ? 1 : 0);
})();
