// Umlaut girişi (4.12, Tuna: "umlaut ä yazamıyorum"; Türkçe klavye): gramer boşluk kutusunda (.g-inp) "a:" → ä kısayolu ve ä ö ü ß düğmeleri.
// Kullanım: node tests/e2e_umlaut.js
const D = require('./surucu');
let hata = 0;
const ok = (k, m) => { if (!k) { hata++; console.log('HATA:', m); } };
(async () => {
  const b = await D.tarayici();
  if (!b) { console.log('e2e_umlaut: Playwright yok, atlandı'); return; }
  const p = await D.sayfa(b, { mobil: false });
  await p.waitForTimeout(400);
  await p.evaluate(() => window.__tekrar.starte('akis', 12)); await p.waitForTimeout(300);
  // Konjunktiv II Vergangenheit: "Ich ___ dir gern geholfen …" (luecke) turdaki gramer sorusu olarak
  await p.evaluate(() => { window.Gramer.turRender(document.querySelector('#kart'), { konu: 'konjunktiv2-verg', n: 2, tur: 'luecke' }, () => {}); });
  await p.waitForTimeout(200);
  ok((await p.$$eval('#kart .klavye.ic button', l => l.map(x => x.dataset.c).join(''))) === 'äöüß', 'gramer boşluğunda ä ö ü ß düğmeleri yok');
  await p.click('#kart .g-inp'); await p.keyboard.type('ha:tte');
  ok((await p.$eval('#kart .g-inp', x => x.value)) === 'hätte', 'a: kısayolu gramer boşluğunda çalışmıyor');
  await p.fill('#kart .g-inp', 'h'); await p.click('#kart .g-inp'); await p.keyboard.press('End');
  await p.click('#kart .klavye.ic button[data-c="ä"]'); await p.keyboard.type('tte');
  ok((await p.$eval('#kart .g-inp', x => x.value)) === 'hätte', 'ä düğmesi gramer boşluğuna yazmıyor');
  // kelime sorusu kutusu (#cevap) da: o: → ö
  await p.evaluate(() => { const k = document.querySelector('#kart'); k.innerHTML = '<input id="cevap" type="text">'; });
  await p.click('#kart #cevap'); await p.keyboard.type('gewo:hnen');
  ok((await p.$eval('#kart #cevap', x => x.value)) === 'gewöhnen', 'o: kısayolu cevap kutusunda çalışmıyor');
  ok(!p.hatalar.length, 'sayfa hatası: ' + p.hatalar.join(' | '));
  await b.close();
  console.log(hata ? `e2e_umlaut: ${hata} hata` : 'e2e_umlaut: geçti (gramer boşluğunda a: kısayolu ve ä ö ü ß düğmeleri, cevap kutusu)');
  process.exit(hata ? 1 : 0);
})();
