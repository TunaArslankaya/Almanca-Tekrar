// İpucu sızıntısı (4.12, Tuna: "yardımlardan kelimeleri bilmesem de çıkarabiliyorum, başlarından"; 6 inceleme raporu).
// 1) yaz0: harf ipucu varsayılan gizli, "İpucu" düğmesi yalnız ana kelimenin baş harfini açar (uzunluk / sich / edat yok);
//    açmadan doğru cevap ipucusuz yazma (bicim:yaz, ipucu-düğme:açmadı), açınca ipuçlu (bicim:yaz0, ipucu-düğme:açtı)
// 2) "Anlamdaşı var · başı:" satırı yok
// 3) bos0: isim çipi (artikel + baş harfler) gizli
// 4) "(von + D)" diyen kelimede "abhängig von" doğru
// Kullanım: node tests/e2e_ipucu.js
const D = require('./surucu');
let hata = 0;
const ok = (k, m) => { if (!k) { hata++; console.log('HATA:', m); } };
(async () => {
  const b = await D.tarayici();
  if (!b) { console.log('e2e_ipucu: Playwright yok, atlandı'); return; }
  const p = await D.sayfa(b, { mobil: false });
  await p.waitForTimeout(400);
  await p.evaluate(() => window.__tekrar.starte('akis', 12)); await p.waitForTimeout(300);
  const metin = () => p.evaluate(() => document.querySelector('#kart').textContent.replace(/\s+/g, ' '));
  const sonLog = () => p.evaluate(() => { const L = window.__tekrar.S.log; return L[L.length - 1] || {}; });
  // cevap sonuç panelinden çıkınca işlenir (log + hafıza): Enter (kontrol) → Enter (Devam)
  const cevapla = async (cevap) => { await p.fill('#cevap', cevap); await p.keyboard.press('Enter'); await p.waitForTimeout(400); await p.keyboard.press('Enter'); await p.waitForTimeout(400); };

  // 1a) fiil yaz0 (sich gewöhnen an): ipucu gizli, açmadan doğru → ipucusuz
  let g = await p.evaluate(() => window.__tekrar.soruGoster({ id: 'v294', bicim: 'yaz0', b: 2 }));
  ok(g && g.bicim === 'yaz0', 'yaz0 sorusu kurulamadı: ' + JSON.stringify(g));
  let m = await metin();
  ok(!/İpucu: \S·/.test(m) && !/harf\)/.test(m), 'yaz0: harf ipucu (baş harf + uzunluk) baştan görünüyor: ' + m.slice(0, 200));
  ok(await p.$('#kart [data-act="ipucu-ac"]'), 'yaz0: "İpucu" düğmesi yok');
  ok(!/Anlamdaşı var · başı/.test(m), '"Anlamdaşı var · başı:" satırı hâlâ var');
  await cevapla('sich gewöhnen an');
  let L = await sonLog();
  ok(/bicim:yaz \|/.test(L.notiz || '') && /ipucu-düğme:açmadı/.test(L.notiz || ''), 'açmadan doğru → bicim:yaz + ipucu-düğme:açmadı: ' + L.notiz);

  // 1b) aynı soru, ipucu açılır: yalnız baş harf (g…), uzunluk ve sich / edat şekli yok → ipuçlu
  g = await p.evaluate(() => window.__tekrar.soruGoster({ id: 'v294', bicim: 'yaz0', b: 2 }));
  await p.click('#kart [data-act="ipucu-ac"]'); await p.waitForTimeout(100);
  m = await metin();
  ok(/İpucu: g…/.test(m) && !/s···|a·|harf\)/.test(m), 'ipucu yalnız ana kelimenin baş harfi olmalı (g…): ' + (m.match(/İpucu:[^A-ZÄÖÜ]{0,40}/) || [m.slice(0, 120)])[0]);
  await cevapla('sich gewöhnen an');
  L = await sonLog();
  ok(/bicim:yaz0/.test(L.notiz || '') && /ipucu-düğme:açtı/.test(L.notiz || ''), 'açınca → bicim:yaz0 + ipucu-düğme:açtı: ' + L.notiz);

  // 3) isim bos0: çip (artikel + baş harfler) gizli
  g = await p.evaluate(() => { for (const id of ['n0499', 'n0300', 'n0306', 'x1523']) { const r = window.__tekrar.soruGoster({ id, bicim: 'bos0', b: 3 }); if (r && r.bicim === 'bos0') return Object.assign(r, { id }); } return null; });
  if (g) {
    m = await metin();
    ok(!/\b\p{L}{2}·+/u.test(m) && await p.$('#kart [data-act="ipucu-ac"]'), 'bos0: isim çipi baştan görünüyor ya da düğme yok: ' + m.slice(0, 200));
  } else console.log('  (bos0 atlandı: cümle bulunamadı)');

  // 4) abhängig (Türkçesi "(von + D: -e)"): "abhängig von" doğru
  g = await p.evaluate(() => window.__tekrar.soruGoster({ id: 'w0003', bicim: 'yaz', b: 2 }));
  await cevapla('abhängig von');
  L = await sonLog();
  ok(L.ergebnis === 'richtig', '"abhängig von" doğru sayılmadı: ' + L.ergebnis + ' ' + L.notiz);

  ok(!p.hatalar.length, 'sayfa hatası: ' + p.hatalar.join(' | '));
  await b.close();
  console.log(hata ? `e2e_ipucu: ${hata} hata` : 'e2e_ipucu: geçti (gizli harf ipucu, açmadan ipucusuz, yalnız baş harf, başı: yok, bos0 çipi gizli, kelime + edat)');
  process.exit(hata ? 1 : 0);
})();
