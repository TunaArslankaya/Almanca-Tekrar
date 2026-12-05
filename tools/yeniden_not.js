// Yeniden notlama (5.12): log/log.csv'deki yazarak cevapları BUGÜNKÜ kontrol kodundan geçirir (Playwright gerekir).
// Kullanım: node tools/yeniden_not.js [çıktı.tsv] [başlangıç=2026-10-25] [log.csv]
// Amaç: (1) "cevabım + doğrusu + soru" denetimi için güncel kararların listesi (eski satırların çoğu sonradan düzeltilmiş kurallarla
// notlanmış olabilir), (2) not kuralları değişince önce / sonra karşılaştırması (regresyon ölçüsü).
// Biçimler: yaz0 / yaz / yoklama / kalip / bos0 / bos / metin / cumle (uygulama: __tekrar._not.yenidenNot) ve gramerin yazarak türleri
// (luecke seçeneksiz / text / umform / ceviri / ordnen / fehler 2. adım: Gramer._ic.pruef / cumlePruef). Seçmeli, artikel flaşı, kök, dinleme yok.
// Çıktı sütunları: zeit, modus, id, item, bicim, frage, antwort, loesung, eski (log'daki karar), oneri (itirazdan önceki karar), yeni
// (bugünkü karar), yeniEt (bugünkü etiketler), eskiEt, lev (cevap ↔ doğru, artikel / sich / edat kalıbı hariç harf farkı)
const D = require('../tests/surucu');
const fs = require('fs'), path = require('path');
const cikti = process.argv[2] || path.join(__dirname, '..', 'log', 'yeniden_not.tsv');
const bas = process.argv[3] || '2026-10-25';
const logDosya = process.argv[4] || path.join(__dirname, '..', 'log', 'log.csv');

function csvOku(t) {
  const out = []; let r = [], f = '', q = false;
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (q) { if (c === '"') { if (t[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; }
    else if (c === '"') q = true;
    else if (c === ';') { r.push(f); f = ''; }
    else if (c === '\n') { r.push(f.replace(/\r$/, '')); out.push(r); r = []; f = ''; }
    else f += c;
  }
  if (f || r.length) { r.push(f); out.push(r); }
  return out;
}
const lev = (a, b) => { a = a.toLowerCase(); b = b.toLowerCase(); let p = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { const q = [i]; for (let j = 1; j <= b.length; j++) q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = q; } return p[b.length]; };
const cekirdek = s => String(s || '').replace(/\s*\(.*\)\s*$/, '').replace(/^(der|die|das)\s+/i, '').trim();

(async () => {
  const b = await D.tarayici();
  if (!b) { console.log('Playwright yok'); process.exit(0); }
  const satir = csvOku(fs.readFileSync(logDosya, 'utf8').replace(/^﻿/, ''));
  const kopf = satir.shift();
  const rows = satir.filter(r => r.length >= 9 && r[0] >= bas).map(r => Object.fromEntries(kopf.map((k, i) => [k, r[i] || ''])));
  const aday = rows.map(e => {
    const bicim = (/bicim:([a-zA-Z0-9]+)/.exec(e.notiz) || [])[1] || null, gt = (/tür:([a-z]+)/.exec(e.notiz) || [])[1] || null;
    return Object.assign({}, e, { bicim: e.modus === 'gram' ? 'gram:' + (gt || '?') : bicim, oneri: (/öneri:(\w+)/.exec(e.notiz) || [])[1] || '' });
  }).filter(e => e.antwort && e.antwort.trim() && (['yaz0', 'yaz', 'yoklama', 'kalip', 'bos0', 'bos', 'metin', 'cumle'].includes(e.bicim) || /^gram:(luecke|text|umform|ceviri|ordnen|fehler)$/.test(e.bicim))
    && e.modus !== 'yeni' && e.modus !== 'akt' && !/bilmiyorum/.test(e.notiz));
  const p = await D.sayfa(b, { mobil: false });
  await p.waitForTimeout(500);
  const yeni = await p.evaluate(liste => liste.map(e => {
    try {
      if (e.modus === 'gram') {
        const m = /^g:([^:]+):(?:tani:)?(\d+)$/.exec(e.id), Gr = window.Gramer, GR = window.GRAMMATIK;
        const u = m && GR[m[1]] && (GR[m[1]].uebungen || []).find(x => x.n === +m[2]);
        if (!u) return null;
        if (u.tur === 'fehler') { const i = e.antwort.indexOf(' → '); if (i < 0) return null; const r = Gr._ic.cumlePruef(e.antwort.slice(i + 3), u.cevap, Gr._ic.siraSinar(u)); return { ergebnis: r.urteil, etiketler: r.tags || [] }; }
        if ((u.tur === 'luecke' && u.opt) || !['luecke', 'text', 'umform', 'ceviri', 'ordnen'].includes(u.tur)) return null;
        const giris = u.tur === 'luecke' || u.tur === 'text' ? e.antwort.split(' ; ') : e.antwort;
        const r = Gr._ic.pruef(u, giris); return { ergebnis: r.urteil, etiketler: r.tags || [] };
      }
      return window.__tekrar._not.yenidenNot(e);
    } catch (x) { return { ergebnis: 'HATA', etiketler: [String(x && x.message || x).slice(0, 120)] }; }
  }), aday);
  await b.close();
  const TEMIZ = s => String(s == null ? '' : s).replace(/[\t\n\r]+/g, ' ');
  const ETIKET = n => n.split(' | ').filter(x => !/^(basamak|bicim|not|R|S|sek|ipucu|ipucu-tür|ipucu-düğme|öneri|tür|z|tur|ghost|kapı|kaynak|şık|çeldirici):/.test(x) && !/^(tekrar:1|ikinci|parti|hafıza:yazılmadı|yoklama|kurtarma|ısınma|akşam|zor|kısmi|düzeltti|düzeltme:geç|yavaş|sayılmadı)$/.test(x)).join(', ');
  const out = ['zeit\tmodus\tid\titem\tbicim\tfrage\tantwort\tloesung\teski\toneri\tyeni\tyeniEt\teskiEt\tlev'];
  const say = { toplam: 0, oynatilamadi: 0, hata: 0, es: {}, degisen: {} };
  aday.forEach((e, i) => {
    const y = yeni[i];
    if (!y) { say.oynatilamadi++; return; }
    if (y.ergebnis === 'HATA') say.hata++;
    say.toplam++;
    const anahtar = `${e.ergebnis}→${y.ergebnis}`; say.es[anahtar] = (say.es[anahtar] || 0) + 1;
    out.push([e.zeit, e.modus, e.id, e.item, e.bicim, e.frage, e.antwort, e.loesung, e.ergebnis, e.oneri, y.ergebnis, (y.etiketler || []).join(', '), ETIKET(e.notiz), lev(cekirdek(e.antwort), cekirdek(e.loesung))].map(TEMIZ).join('\t'));
  });
  fs.writeFileSync(cikti, out.join('\n') + '\n');
  console.log(`yeniden notlandı: ${say.toplam} cevap (${bas} →), oynatılamayan ${say.oynatilamadi}, hata ${say.hata} → ${cikti}`);
  console.log('eski → yeni: ' + Object.entries(say.es).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${v}`).join(' · '));
  process.exit(0);
})();
