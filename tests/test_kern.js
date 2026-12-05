// node tests/test_kern.js — v5 çekirdeği (js/kern.js): DOM'suz, sentetik bağlam ve sentetik durumla
const FSRS = require('../js/fsrs.js');
const K = require('../js/kern.js');
let fail = 0, n = 0;
const ok = (c, m, x) => { n++; if (!c) { fail++; console.log('✗', m, x !== undefined ? '\n   ' + JSON.stringify(x) : ''); } };
const eq = (a, b, m) => ok(a === b, m, { bekl: b, gelen: a });
const yakin = (a, b, tol, m) => ok(Math.abs(a - b) <= tol, m, { bekl: b, gelen: +a.toFixed(3) });
const DAY = 86400000, SAAT = 3600000;
const T = new Date(2026, 9, 15, 19, 0, 0).getTime();   // 15.10.2026 19:00 (yerel)
const W = FSRS.W, DECAY = -W[20], FACTOR = Math.pow(0.9, 1 / DECAY) - 1;
const gecen = (S, R) => S / FACTOR * (Math.pow(R, 1 / DECAY) - 1);   // R'ye inmek için geçen gün

// ---------- sentetik bağlam ----------
// 14.11: A1–A2 (tier 1–2) öğe ipucusuz doğru bilinince emekli olur (D3); merdiven / kapı / zor soru testlerinin genel öğesi n1 bu yüzden
// B1 (tier 3) ve ünite kelimesi (tier-3 tavanı yok): eski davranış aynen sınanır. Emeklilik A1–A2 öğelerle (n4, n5, n11, v1) sınanır.
const byId = {
  n1: { id: 'n1', art: 'der', lemma: 'Tisch', tier: 3 }, n2: { id: 'n2', art: 'die', lemma: 'Praxis', tier: 3 },
  n3: { id: 'n3', art: 'das', lemma: 'Fenster', tier: 3 }, n4: { id: 'n4', art: 'die', lemma: 'Rechnung', tier: 1 },
  n5: { id: 'n5', art: 'der', lemma: 'Kollege', tier: 2 }, n6: { id: 'n6', art: 'die', lemma: 'Leute', tier: 2, plOnly: true },
  n11: { id: 'n11', art: 'das', lemma: 'Haus', tier: 2 },
};
const vById = { v1: { id: 'v1', base: 'fahren', tier: 2 }, v2: { id: 'v2', base: 'warten', tier: 2 }, v3: { id: 'v3', base: 'abfahren', tier: 3 } };
const wById = { w1: { id: 'w1', tier: 3, lemma: 'ziemlich' }, w2: { id: 'w2', tier: 1, lemma: 'oft' } };
const kind = id => id[0] === 'v' ? 'v' : id[0] === 'w' ? 'w' : id[0] === 'p' ? 'p' : 'n';
const tierOf = id => (byId[id] || vById[id] || wById[id] || { tier: 2 }).tier;
const UNITE = new Set(['n3', 'n1']);
const ctx = {
  kind, tierOf, byId, vById, wById, base: id => (vById[id] || {}).base || id, plOnly: id => !!(byId[id] || {}).plOnly,
  trKey: id => ({ n1: 'masa', n2: 'muayenehane' })[id] || id, lemma: id => (byId[id] || wById[id] || {}).lemma || (vById[id] || {}).base || id,
  uluslararasi: id => id === 'n2', uniteKonu: id => UNITE.has(id), stark: id => id === 'v1',
  BLITZ_ORDER: ['n7', 'n8', 'n9', 'n10'], VERB_ORDER: ['v7', 'v8'], tierOf_: tierOf,
  LEX: new Set(['legen', 'liegen', 'staat', 'stadt']),
};
K.init(ctx);
const yeniS = (items, extra) => Object.assign({ items, einst: { ret: 0.85 }, tage: {}, karten: {} }, extra || {});
const h = (S, R, x) => Object.assign({ S, D: 5, last: T - gecen(S, R) * DAY, due: T - 1000, reps: 3, lapses: 0, lastG: 3, pk: 2 }, x || {});
const R99 = () => 0.99;

// ---------- fsrs geriye uyum: opts'suz çağrı eski (HEAD) formülle bit bit aynı ----------
function reviewEski(card, g, now, retention) {
  retention = retention || 0.9;
  const clampD = d => Math.min(10, Math.max(1, d)), initS = g => Math.max(W[g - 1], 0.01), initD = g => clampD(W[4] - Math.exp(W[5] * (g - 1)) + 1);
  const nextD = (D, g) => clampD(W[7] * initD(4) + (1 - W[7]) * (D + (-W[6] * (g - 3)) * (10 - D) / 9));
  const sRecall = (D, S, R, g) => S * (1 + Math.exp(W[8]) * (11 - D) * Math.pow(S, -W[9]) * (Math.exp(W[10] * (1 - R)) - 1) * (g === 2 ? W[15] : 1) * (g === 4 ? W[16] : 1));
  const sForget = (D, S, R) => Math.min(W[11] * Math.pow(D, -W[12]) * (Math.pow(S + 1, W[13]) - 1) * Math.exp(W[14] * (1 - R)), S / Math.exp(W[17] * W[18]));
  const sShort = (S, g) => { let s = S * Math.exp(W[17] * (g - 3 + W[18])) * Math.pow(S, -W[19]); if (g >= 3) s = Math.max(s, S); return s; };
  const c = Object.assign({ reps: 0, lapses: 0 }, card);
  if (!c.S) { c.S = initS(g); c.D = initD(g); } else {
    const el = (now - c.last) / DAY;
    if (el < 1) c.S = sShort(c.S, g); else { const R = Math.pow(1 + FACTOR * el / c.S, DECAY); c.S = g === 1 ? sForget(c.D, c.S, R) : sRecall(c.D, c.S, R, g); }
    c.D = nextD(c.D, g);
  }
  c.reps += 1; if (g === 1) c.lapses += 1; c.last = now;
  c.due = g === 1 ? now + 10 * 60000 : now + Math.min(3650, Math.max(1, Math.round(c.S / FACTOR * (Math.pow(retention, 1 / DECAY) - 1)))) * DAY;
  c.lastG = g; return c;
}
{
  const rnd = K.tohum(42); let fark = 0;
  for (let i = 0; i < 2000; i++) {
    const kart = rnd() < 0.1 ? {} : { S: 0.1 + rnd() * 60, D: 1 + rnd() * 9, last: T - rnd() * 40 * DAY, reps: 3, lapses: 1 };
    const g = 1 + Math.floor(rnd() * 4), ret = [undefined, 0.8, 0.85, 0.9][i % 4];
    const a = FSRS.review(kart, g, T, ret), b = reviewEski(kart, g, T, ret);
    if (JSON.stringify(a) !== JSON.stringify(b)) fark++;
    const c0 = FSRS.review(kart, g, T, ret, { c: 0 });   // c = 0 da aynı
    if (JSON.stringify(c0) !== JSON.stringify(b)) fark++;
  }
  eq(fark, 0, 'fsrs: opts\'suz ve c=0 çağrılar HEAD formülüyle bit bit aynı');
}
// opts.uzun: elapsed < 1 olsa da sShortTerm kullanılmaz
{
  const kart = { S: 5, D: 5, last: T - 0.3 * DAY, reps: 2, lapses: 0 };
  const u = FSRS.review(kart, 1, T, 0.85, { uzun: true }), k = FSRS.review(kart, 1, T, 0.85);
  ok(u.S !== k.S, 'fsrs uzun: kısa ara dalı (sShortTerm) atlandı', { u: u.S, k: k.S });
}

// ---------- §4.1 biçim ofseti: D=5, S=4, R=0,85, ret 0,85 ----------
const ornek = (bicim, ek) => K.guncelle({ S: 4, D: 5, last: T - gecen(4, 0.85) * DAY, reps: 3, lapses: 0, pk: 2 }, 3, T, 0.85, K.OFS[bicim] + (ek || 0));
yakin(K.R({ S: 4, last: T - gecen(4, 0.85) * DAY }, T), 0.85, 1e-9, 'R = 0,85 kurulumu');
yakin(ornek('sec').S, 7.8, 0.1, '§4.1 sec → S 7,8');
['anla', 'metinde'].forEach(b => yakin(ornek(b).S, 13.9, 0.1, `§4.1 ${b} → S 13,9`));
// 4.12: ipuçlu biçim (yalnız ipucu düğmesi açıldıysa) seçmeli kadar az büyür
['yaz0', 'bos0'].forEach(b => yakin(ornek(b).S, 7.8, 0.1, `4.12: ${b} (ipucu açıldı) → S 7,8 (seçmeli gibi)`));
['yaz', 'bos', 'cumle', 'metin'].forEach(b => yakin(ornek(b).S, 19.7, 0.1, `§4.1 ${b} → S 19,7`));
eq(Math.round((ornek('sec').due - T) / DAY), 15, '§4.1 sec aralığı 15 g');
eq(Math.round((ornek('yaz').due - T) / DAY), 38, '§4.1 yaz aralığı 38 g (pk ≥ 2)');
// yanlış: S 8 → 1,24, D 5 → 8,3 (spec örneği R ≈ 0,9), vade yarın 04:00
{
  const y = K.guncelle({ S: 8, D: 5, last: T - gecen(8, 0.9) * DAY, reps: 4, lapses: 0, pk: 1 }, 1, T, 0.85, 1.5);
  yakin(y.S, 1.24, 0.1, '§4.1 yanlış: S 8 → 1,24');
  yakin(y.D, 8.3, 0.1, '§4.1 yanlış: D 5 → 8,3');
  eq(y.due, new Date(2026, 9, 16, 4, 0, 0).getTime(), '§4.1 yanlış: vade ertesi gün 04:00');
  const y0 = K.guncelle({ S: 8, D: 5, last: T - gecen(8, 0.9) * DAY, reps: 4, lapses: 0 }, 1, T, 0.85, 0);
  eq(y.S, y0.S, 'yanlışta c kullanılmaz');
}
// kısmi kredi: +0,7 ofset, D değişmez (tam doğruyla aynı, öncekine çok yakın)
{
  const tam = ornek('yaz'), kismi = ornek('yaz', K.KISMI);
  ok(kismi.S < tam.S && kismi.S > ornek('sec').S, 'kısmi kredi büyümeyi azaltır', { tam: tam.S, kismi: kismi.S });
  eq(kismi.D, tam.D, 'kısmi kredi: D tam doğruyla aynı');
  yakin(kismi.D, 5, 0.01, 'kısmi kredi: D değişmez');
  const iki = K.guncelle({ S: 4, D: 5, last: T - gecen(4, 0.85) * DAY, reps: 3, lapses: 0 }, 2, T, 0.85, 0);
  ok(iki.D > 6.5, 'not 2 D\'yi artırır (kısmi krediden farklı)', iki.D);
}
// pk tavanları ve günde en çok +1
{
  // 14.11 (D4): pk kapısı yalnız S < 21 (cevaptan sonraki S); S 9 → ~16,5 (aralık ~31 g)
  const buyuk = pk => K.guncelle({ S: 9, D: 8, last: T - 6 * DAY, reps: 5, lapses: 0, pk }, 3, T, 0.85, 0);
  ok(buyuk(0).S < 21, 'pk testi: S < 21', buyuk(0).S);
  ok(buyuk(0).due - T <= 7 * DAY, 'pk0 → aralık ≤ 7 g', (buyuk(0).due - T) / DAY);
  ok(buyuk(1).due - T <= 14 * DAY && buyuk(1).due - T > 7 * DAY, 'pk1 → aralık ≤ 14 g', (buyuk(1).due - T) / DAY);
  ok(buyuk(2).due - T > 14 * DAY, 'pk2 → tavan yok', (buyuk(2).due - T) / DAY);
  const guc = pk => K.guncelle({ S: 30, D: 3, last: T - 40 * DAY, reps: 5, lapses: 0, pk }, 3, T, 0.85, 0);
  ok(guc(0).S >= 21 && guc(0).due - T > 14 * DAY && guc(1).due - T > 14 * DAY, '14.11: S ≥ 21 → pk kapısı yok', (guc(0).due - T) / DAY);
  // kapı bu cevaptan sonraki pk ile: ilk üretim başarısı (pk 0 → 1) aralığı ≤ 14 g'e açar; kanıtsız doğru ≤ 7 g'de kalır
  const ilk = K.guncelle({ S: 9, D: 8, last: T - 6 * DAY, reps: 5, lapses: 0, pk: 0 }, 3, T, 0.85, 0, { pkSay: true });
  ok(ilk.pk === 1 && ilk.due - T > 7 * DAY && ilk.due - T <= 14 * DAY, 'pk0 + üretim başarısı → pk 1, aralık ≤ 14 g', (ilk.due - T) / DAY);
  let x = { S: 5, D: 5, last: T - 6 * DAY, reps: 2, lapses: 0, pk: 0 };
  x = K.guncelle(x, 3, T, 0.85, 0, { pkSay: true }); eq(x.pk, 1, 'pk +1 (sayılan biçim)');
  x = K.guncelle(x, 3, T + SAAT, 0.85, 0, { pkSay: true }); eq(x.pk, 1, 'pk aynı gün ikinci kez artmaz');
  x = K.guncelle(x, 3, T + DAY, 0.85, 0, { pkSay: true }); eq(x.pk, 2, 'pk farklı gün +1');
  x = K.guncelle(x, 1, T + 3 * DAY, 0.85, 0, { pkSay: true }); eq(x.pk, 2, 'pk yanlışta artmaz');
  const yg = K.guncelle({ S: 30, D: 3, last: T - 40 * DAY, reps: 5, lapses: 0, pk: 2 }, 3, T, 0.85, 0, { yeniGun: true });
  eq(yg.due, K.ertesiGun4(T), 'yeni öğe günü → vade en geç ertesi gün 04:00');
}

// ---------- §4.2 sonuç → not tablosu ----------
const NT = [
  ['tam doğru (isim, artikel sınandı)', { bicim: 'yaz', tip: 'dogru', artikel: { sinandi: true, dogru: true } }, { m: 3, a: 3, k: null, c: 0, ergebnis: 'richtig', et: '' }],
  ['tam doğru (fiil)', { bicim: 'sec', tip: 'dogru', sure: 3000 }, { m: 3, a: null, k: null, c: 1.5, ergebnis: 'richtig', et: '' }],
  ['seçmelide doğru > 15 sn', { bicim: 'sec', tip: 'dogru', sure: 16000, artikel: { sinandi: true, dogru: true } }, { m: 3, a: 3, c: 2.2, ergebnis: 'richtig', et: 'yavaş' }],
  ['yazım hatası', { bicim: 'yaz', tip: 'yazim', artikel: { sinandi: true, dogru: true } }, { m: 3, a: 3, c: 0.7, ergebnis: 'fast', et: 'yazım' }],
  ['yazım + artikel yanlış', { bicim: 'yaz', tip: 'yazim', artikel: { sinandi: true, dogru: false, verilen: 'der', dogrusu: 'die' } }, { m: 3, a: 1, c: 0.7, ergebnis: 'fast', et: 'yazım,artikel der → die' }],
  ['mastar eki eksik', { bicim: 'yaz0', tip: 'mastar' }, { m: 3, a: null, c: 2.2, ergebnis: 'fast', et: 'mastar eki' }],
  ['isim doğru, artikel yanlış', { bicim: 'yaz', tip: 'dogru', artikel: { sinandi: true, dogru: false, verilen: 'der', dogrusu: 'die' } }, { m: 3, a: 1, c: 0, ergebnis: 'fast', et: 'artikel der → die' }],
  ['isim doğru, artikel eksik', { bicim: 'yaz', tip: 'dogru', artikel: { sinandi: true, dogru: false, eksik: true } }, { m: 3, a: 1, ergebnis: 'fast', et: 'artikel eksik' }],
  ['seçmelide yanlış artikelli şık', { bicim: 'sec', tip: 'dogru', sure: 2000, artikel: { sinandi: true, dogru: false, verilen: 'der', dogrusu: 'das' } }, { m: 3, a: 1, c: 1.5, ergebnis: 'fast', et: 'artikel der → das' }],
  // 4.12: umlaut düşmesi (Türkçe klavyede ä yok) yazım gibi not 3, büyüme az
  ['umlaut', { bicim: 'yaz', tip: 'umlaut' }, { m: 3, a: null, c: 0.7, ergebnis: 'fast', et: 'umlaut' }],
  // 8.11: kelime ≈ (umlaut / çekim) + artikel ✗ → artikel ayrı notlanır (a1 + etiket); artikel doğruysa a3
  ['umlaut + artikel yanlış', { bicim: 'yaz', tip: 'umlaut', artikel: { sinandi: true, dogru: false, verilen: 'der', dogrusu: 'die' } }, { m: 3, a: 1, ergebnis: 'fast', et: 'umlaut,artikel der → die' }],
  ['umlaut + artikel doğru', { bicim: 'yaz', tip: 'umlaut', artikel: { sinandi: true, dogru: true } }, { m: 3, a: 3, ergebnis: 'fast', et: 'umlaut' }],
  ['çekim + artikel yanlış', { bicim: 'yaz', tip: 'cekim', artikel: { sinandi: true, dogru: false, verilen: 'das', dogrusu: 'der' } }, { m: 2, a: 1, ergebnis: 'fast', et: 'çekim,artikel das → der' }],
  ['çekim + artikel eksik', { bicim: 'yaz', tip: 'cekim', artikel: { sinandi: true, dogru: false, eksik: true } }, { m: 2, a: 1, ergebnis: 'fast', et: 'çekim,artikel eksik' }],
  ['hâl yanlış', { bicim: 'yaz', tip: 'hal' }, { m: 2, ergebnis: 'fast', et: 'hâl' }],
  ['edat yanlış', { bicim: 'yaz', tip: 'edat' }, { m: 1, ergebnis: 'falsch', et: 'edat' }],
  ['dönüşlü: sich yok', { bicim: 'yaz', tip: 'donuslu' }, { m: 1, ergebnis: 'falsch', et: 'dönüşlü' }],
  ['çekim yanlış', { bicim: 'bos', tip: 'cekim' }, { m: 2, k: null, ergebnis: 'fast', et: 'çekim' }],
  ['Partizip kökü yanlış', { bicim: 'bos', tip: 'cekim', kokYanlis: true, etiketler: ['yardımcı fiil'] }, { m: 2, k: 1, ergebnis: 'fast', et: 'yardımcı fiil' }],
  ['tam cümle: hata başka yerde', { bicim: 'cumle', tip: 'cumleFast', etiketler: ['kelime sırası'] }, { m: 3, ergebnis: 'fast', et: 'kelime sırası' }],
  ['tam cümle: hedef yok', { bicim: 'cumle', tip: 'cumleYanlis' }, { m: 1, ergebnis: 'falsch', et: '' }],
  ['yanlış (isim) → artikel güncellenmez', { bicim: 'yaz', tip: 'yanlis', artikel: { sinandi: true, dogru: true } }, { m: 1, a: null, ergebnis: 'falsch', et: '' }],
  ['boş', { bicim: 'yaz', tip: 'bos' }, { m: 1, ergebnis: 'falsch', et: 'bilmiyorum' }],
  ['Göster', { bicim: 'yaz0', tip: 'goster' }, { m: 1, ergebnis: 'falsch', et: 'bilmiyorum' }],
  ['Bilmiyorum', { bicim: 'sec', tip: 'bilmiyorum', sure: 5000 }, { m: 1, ergebnis: 'falsch', et: 'bilmiyorum' }],
  ['seçmelide < 0,4 sn', { bicim: 'sec', tip: 'dogru', sure: 300 }, { m: null, a: null, ergebnis: null, et: 'sayılmadı' }],
  ['Stammform hepsi doğru', { bicim: 'kok', tip: 'stamm', yanlis: 0 }, { m: null, k: 3, ergebnis: 'richtig' }],
  ['Stammform biri yanlış', { bicim: 'kok', tip: 'stamm', yanlis: 1 }, { m: null, k: 2, ergebnis: 'fast' }],
  ['Stammform ikisi yanlış', { bicim: 'kok', tip: 'stamm', yanlis: 2 }, { m: null, k: 1, ergebnis: 'falsch' }],
  ['yoklama doğru (artikel doğru)', { bicim: 'yoklama', tip: 'yoklama', artikel: { sinandi: true, dogru: true } }, { m: 4, a: 4, ergebnis: 'richtig', et: 'yoklama' }],
  ['yoklama doğru (artikel yanlış)', { bicim: 'yoklama', tip: 'yoklama', artikel: { sinandi: true, dogru: false } }, { m: 4, a: 1, ergebnis: 'fast', et: 'yoklama,artikel eksik' }],
  ['kök Bilmiyorum', { bicim: 'kokSatz', tip: 'bilmiyorum' }, { m: null, k: 1, ergebnis: 'falsch', et: 'bilmiyorum' }],
  ['artikel flaşı ≤ 8 sn doğru', { bicim: 'artikel', tip: 'flas', dogru: true, sure: 2000 }, { m: null, a: 3, ca: 0.5, ergebnis: 'richtig', et: '' }],
  ['artikel flaşı yavaş doğru', { bicim: 'artikel', tip: 'flas', dogru: true, sure: 9000 }, { m: null, a: 3, ca: 1.2, ergebnis: 'richtig', et: 'yavaş' }],
  ['artikel flaşı yanlış', { bicim: 'artikel', tip: 'flas', dogru: false, sure: 2000 }, { m: null, a: 1, ergebnis: 'falsch' }],
];
NT.forEach(([ad, girdi, bekl]) => {
  const r = K.notVer(girdi);
  ['m', 'a', 'k', 'ergebnis'].forEach(k => { if (k in bekl) eq(r[k], bekl[k], `§4.2 ${ad}: ${k}`); });
  if ('c' in bekl) yakin(r.c, bekl.c, 1e-9, `§4.2 ${ad}: c`);
  if ('ca' in bekl) yakin(r.ca, bekl.ca, 1e-9, `§4.2 ${ad}: ca`);
  if ('et' in bekl) eq(r.etiketler.join(','), bekl.et, `§4.2 ${ad}: etiket`);
});

// ---------- günde tek kalıcı yazım; gun4 sınırı 03:59 / 04:01 ----------
{
  // 14.11: B1 öğe (n2; A2 öğe ipucusuz doğruda emekli olur, aşağıda ayrıca)
  const S = yeniS({ n2: { seit: T - 20 * DAY, m: h(5, 0.85, { pk: 0 }), art: h(5, 0.9) } });
  const not = K.notVer({ bicim: 'yaz', tip: 'dogru', artikel: { sinandi: true, dogru: true } });
  const r1 = K.uygula(S, 'n2', not, T);
  ok(r1.yazildi && r1.m.yazildi && r1.a.yazildi, 'ilk cevap yazılır');
  eq(S.items.n2.m.pk, 1, 'uygula: yaz başarısı pk +1');
  const S1 = S.items.n2.m.S;
  const r2 = K.uygula(S, 'n2', K.notVer({ bicim: 'yaz', tip: 'yanlis' }), T + 2 * SAAT);
  ok(!r2.yazildi && S.items.n2.m.S === S1, 'aynı gün ikinci cevap yazılmaz', r2);
  S.items.n1 = S.items.n2;
  const gece359 = new Date(2026, 9, 16, 3, 59).getTime(), gece401 = new Date(2026, 9, 16, 4, 1).getTime();
  eq(K.gun4(gece359), K.gun4(T), 'gun4: 03:59 hâlâ önceki öğrenme günü');
  ok(K.gun4(gece401) !== K.gun4(T), 'gun4: 04:01 yeni öğrenme günü');
  ok(!K.uygula(S, 'n1', not, gece359).yazildi, '03:59: yazılmaz (aynı öğrenme günü)');
  ok(K.uygula(S, 'n1', not, gece401).yazildi, '04:01: yazılır (yeni gün)');
  eq(K.ertesiGun4(gece359), new Date(2026, 9, 16, 4, 0).getTime(), 'ertesiGun4(03:59) = aynı sabah 04:00');
  eq(K.ertesiGun4(gece401), new Date(2026, 9, 17, 4, 0).getTime(), 'ertesiGun4(04:01) = ertesi sabah 04:00');
  // yoklama: S 8,3, pk 1 (B1 öğe); 14.11: A1 öğe yoklamada bilinirse emekli (pk 2, en üst basamak, 60 g)
  const S2 = yeniS({});
  K.uygula(S2, 'n2', K.notVer({ bicim: 'yoklama', tip: 'yoklama' }), T);
  yakin(S2.items.n2.m.S, 8.3, 0.01, 'yoklama doğru → S 8,3');
  eq(S2.items.n2.m.pk, 1, 'yoklama doğru → pk 1');
  K.uygula(S2, 'n4', K.notVer({ bicim: 'yoklama', tip: 'yoklama' }), T);
  ok(S2.items.n4.m.emk && S2.items.n4.m.bm === 4 && Math.round((S2.items.n4.m.due - T) / DAY) === 60, '14.11: A1 öğe yoklamada bildi → emekli (bm 4, 60 g)', S2.items.n4.m);
  // kök
  const S3 = yeniS({ v1: { m: h(10, 0.9) } });
  K.uygula(S3, 'v1', K.notVer({ bicim: 'kokSatz', tip: 'stamm', yanlis: 0 }), T);
  ok(S3.kok && S3.kok.fahren && S3.kok.fahren.S > 0 && S3.kok.fahren.ornek === 'v1', 'kök hafızası base ile yazılır');
  // seçmelide < 0,4 sn: hiçbir şey yazılmaz
  const S4 = yeniS({ n1: { m: h(5, 0.85) } });
  ok(!K.uygula(S4, 'n1', K.notVer({ bicim: 'sec', tip: 'dogru', sure: 200 }), T).yazildi, 'sayılmadı → yazılmaz');
  // plOnly isimde artikel hafızası yok
  const S5 = yeniS({ n6: { m: h(5, 0.85) } });
  K.uygula(S5, 'n6', K.notVer({ bicim: 'yaz', tip: 'dogru', artikel: { sinandi: true, dogru: true } }), T);
  ok(!S5.items.n6.art, 'plOnly: art yok');
}

// ---------- §3 basamak tablosu ----------
{
  const bs = (S, x, bag, rnd) => K.basamak(Object.assign({ m: h(S, 0.97, x && x.m) }, x && x.it), Object.assign({ id: (x && x.id) || 'n1', t: T }, bag), rnd || R99).b;
  // S4 (6.11): seçmeli (B1) yalnız tanıtım günü / ilk kalıcı tekrar (reps ≤ 1) / klavyesiz; h() reps 3 → en alt B2
  eq(bs(1.99), 2, 'S 1,99, reps 3 → B2 (S4: seçmeli değil)');
  eq(bs(1.99, { m: { reps: 1 } }), 1, 'S 1,99, reps 1 (tanıtımdan sonraki ilk kalıcı tekrar) → B1');
  eq(bs(1.99, { it: { tanit: T - SAAT } }), 1, 'S 1,99, bugün tanıtılan → B1');
  eq(bs(1.99, { it: { tanit: T - 2 * DAY } }), 2, 'S 1,99, iki gün önce tanıtılan, reps 3 → B2');
  eq(bs(2), 2, 'S 2 → B2'); eq(bs(6.99), 2, 'S 6,99 → B2'); eq(bs(7), 3, 'S 7 → B3');
  eq(bs(20.99), 3, 'S 20,99 → B3'); eq(bs(21), 4, 'S 21 → B4');
  eq(bs(30, { m: { pk: 0 } }), 2, 'pk0 → ≤ B2'); eq(bs(30, { m: { pk: 1 } }), 3, 'pk1 → ≤ B3');
  eq(bs(30, { id: 'n2' }), 3, 'tier-3 isim → tavan B3'); eq(bs(30, { id: 'w1' }), 3, 'tier-3 diğer → tavan B3');
  eq(bs(30, { id: 'n3' }), 4, 'tier-3 ünite kelimesi → B4'); eq(bs(30, { id: 'v3' }), 4, 'tier-3 fiil → B4');
  eq(bs(1, { it: { a1: 1 } }), 2, 'A1 tabanı B2');
  eq(bs(1, { it: { a1: 1 } }, { kurtarma: true }), 2, 'A1 kurtarmada B2 (S4: kurtarma yaz0)');
  eq(bs(30, null, { kurtarma: true }), 2, 'kurtarma → B2 (S4)');
  ok(K.basamak({ m: h(30, 0.97, { pk: 0, bm: 1 }) }, { id: 'n1', t: T, kurtarma: true }, R99).ipuclu === true, 'kurtarma → ipuçlu (yaz0)');
  ok(!K.basamak({ m: h(30, 0.97) }, { id: 'n1', t: T, kurtarma: true }, R99).ipuclu, '15.11 (E5): kanıtlı (pk ≥ 1) öğe kurtarmada ipucusuz');
  eq(bs(30, { m: { reps: 1 } }, { kurtarma: true }), 1, 'kurtarma, ilk kalıcı tekrar → B1 (seçmeli serbest)');
  const eski = { m: Object.assign(h(30, 0.97, { pk: 0, bm: 1 }), { last: T - gecen(30, 0.45) * DAY }) };
  eq(K.basamak(eski, { id: 'n1', t: T }, R99).b, 2, 'R < 0,5 → B2 (S4)');
  ok(K.basamak(eski, { id: 'n1', t: T }, R99).ipuclu, 'R < 0,5 → ipuçlu');
  ok(!K.basamak(eski, { id: 'n1', t: T }, R99).yenidenTanit, 'R 0,45: yeniden tanıtım yok');
  const cokEski = { m: Object.assign(h(30, 0.97), { last: T - gecen(30, 0.3) * DAY }) };
  ok(K.basamak(cokEski, { id: 'n1', t: T }, R99).yenidenTanit, 'R < 0,35 → yeniden tanıtım');
  // 14.11 (D4): güçlü öğe S ≥ 7 ve R ≥ 0,85 (bm şartı yok) ısınma / momentumda düşürülmez; zayıf (R 0,8) öğe bir basamak aşağı, ipuçlu
  const bz = (S_, bag) => K.basamak({ m: h(S_, 0.8, { pk: 0, bm: 1 }) }, Object.assign({ id: 'n1', t: T }, bag), R99);
  eq(bz(10, { isinma: true }).b, 2, 'ısınma −1 (R 0,8)'); eq(bz(10, { momentum: true }).b, 2, 'momentum −1 (R 0,8)');
  eq(bs(10, null, { isinma: true }), 3, '14.11: güçlü (S 10, R 0,97) ısınmada düşmez');
  // S4: ısınma / momentum zayıflık → B2 ipuçlu (B4'teki öğe de yaz0)
  eq(bz(30, { isinma: true }).b, 2, 'ısınma (S4): R 0,8 B4 öğe → B2'); ok(bz(30, { momentum: true }).ipuclu, 'momentum → ipuçlu (R 0,8)');
  ok(!K.basamak({ m: h(10, 0.97, { dogrula: 1 }) }, { id: 'n1', t: T }, R99).ipuclu, 'dogrula zayıflık değil (ipuçlu değil)');
  eq(bs(10, { m: { dogrula: 1 } }), 2, 'dogrula −1');
  eq(bs(10, null, null, () => 0.1), 2, 'b ≥ 3: %20 olasılıkla −1');
  K.init(Object.assign({}, ctx, { tazeCumle: () => false })); eq(bs(10), 2, 'taze cümle yok → −1'); K.init(ctx);
  K.init(Object.assign({}, ctx, { lueckeVar: () => false })); eq(bs(30), 3, 'G.luecke bulamıyorsa B4 → B3'); K.init(ctx);
  eq(bs(30, null, { klavyesiz: true }), 1, 'klavyesiz tur → B1');
  // seviye
  eq(K.seviye({}), 0, 'seviye 0'); eq(K.seviye({ m: { S: 1 } }), 1, 'seviye 1'); eq(K.seviye({ m: { S: 3 } }), 2, 'seviye 2');
  eq(K.seviye({ m: { S: 10, pk: 1 } }), 3, 'seviye 3'); eq(K.seviye({ m: { S: 30, pk: 2 } }), 4, 'seviye 4'); eq(K.seviye({ m: { S: 100, pk: 2 } }), 5, 'seviye 5');
  // kapılar basamakla aynı (§3): pk 0 → ≤ 2, pk 1 → ≤ 3
  eq(K.seviye({ m: { S: 10 } }), 2, 'seviye: pk 0 → en çok 2 (seçmeliyle Cümlede olmaz)'); eq(K.seviye({ m: { S: 100, pk: 1 } }), 3, 'seviye: pk 1 → en çok 3');
  eq(K.seviye({ m: { S: 100, pk: 3 } }, 'n2'), 3, 'seviye: tier-3 isim (ünite dışı) → en çok 3'); eq(K.seviye({ m: { S: 100, pk: 3 } }, 'n3'), 5, 'seviye: tier-3 ünite kelimesi tavansız');
  eq(K.seviye({ m: { S: 100, pk: 3 } }, 'v3'), 5, 'seviye: tier-3 fiil tavansız');
}
// biçim tablosu
{
  const it = (S, x) => ({ m: Object.assign(h(S, 0.9), x || {}) });
  const say = (id, it_, b, N) => { const r = K.tohum(7), c = {}; for (let i = 0; i < N; i++) { const x = K.bicimSec(it_, b, { id }, r, []); c[x.bicim + (x.uretec ? '/' + x.uretec : '')] = (c[x.bicim + (x.uretec ? '/' + x.uretec : '')] || 0) + 1; } return c; };
  const isim = say('n1', it(1), 1, 4000);
  yakin(isim.sec / 4000, 0.6, 0.03, 'isim B1: sec %60'); yakin(isim.metinde / 4000, 0.4, 0.03, 'isim B1: metinde %40');
  const fiil = say('v1', it(1), 1, 4000);
  yakin(fiil.sec / 4000, 0.5, 0.03, 'fiil B1: sec %50'); yakin(fiil.anla / 4000, 0.2, 0.03, 'fiil B1: anla %20'); yakin(fiil.metinde / 4000, 0.3, 0.03, 'fiil B1: metinde %30');
  eq(K.bicimSec(it(3, { pk: 0 }), 2, { id: 'n1' }, R99, []).bicim, 'yaz0', 'B2: S < 4 → yaz0');
  eq(K.bicimSec(it(5, { lastG: 1, pk: 0 }), 2, { id: 'n1' }, R99, []).bicim, 'yaz0', 'B2: son not 1 → yaz0');
  eq(K.bicimSec(it(3), 2, { id: 'n1' }, R99, []).bicim, 'yaz', '15.11 (E5): kanıtlı (pk ≥ 1) S < 4 → yaz');
  eq(K.bicimSec(it(5, { lastG: 1, pk: 0, bm: 2 }), 2, { id: 'n1' }, R99, []).bicim, 'yaz', '15.11 (E5): bm 2, son not 1 → yaz');
  eq(K.bicimSec(it(5, { pk: 1 }), 2, { id: 'n1', ipuclu: true }, R99, []).bicim, 'yaz', '15.11 (E5): kanıtlı öğede ipuçlu istense de yaz');
  eq(K.bicimSec(it(5), 2, { id: 'n1' }, R99, []).bicim, 'yaz', 'B2: S ≥ 4 → yaz');
  eq(K.bicimSec(it(9, { pk: 0 }), 3, { id: 'n1' }, R99, []).bicim, 'bos0', 'B3: S < 10 → bos0 (kanıtsız)');
  eq(K.bicimSec(it(9), 3, { id: 'n1' }, R99, []).bicim, 'bos', '15.11 (E5): B3 kanıtlı → bos');
  eq(K.bicimSec(it(10), 3, { id: 'n1' }, R99, []).bicim, 'bos', 'B3: S ≥ 10 → bos');
  eq(K.bicimSec(it(30), 4, { id: 'n1' }, R99, []).bicim, 'cumle', 'B4 → cumle');
  K.init(Object.assign({}, ctx, { istNdek: () => true, istRefl: () => true, goetheLuecke: () => true }));
  const nd = say('n5', it(12), 3, 3000); yakin((nd['bos/ndek'] || 0) / 3000, 1 / 3, 0.03, 'n-Dekl. üçte bir');
  const rf = say('v1', it(12), 3, 3000); yakin((rf['bos/refl'] || 0) / 3000, 1 / 3, 0.03, 'dönüşlü üçte bir');
  yakin((rf['bos/luecke'] || 0) / 3000, 2 / 3 / 4, 0.03, 'Goethe boşluğu (kalanın) dörtte biri');
  K.init(ctx);
  eq(K.bicimSec(it(5), 2, { id: 'n1' }, R99, ['yaz', 'yaz']), null, 'aynı biçim 3. kez üst üste olmaz');
  eq(K.bicimSec(it(1), 1, { id: 'n1' }, () => 0.1, ['sec', 'sec']).bicim, 'metinde', 'B1: sec iki kez olduysa metinde');
  eq(K.bicimSec({ a1: 1, m: h(1, 0.9) }, 1, { id: 'n4' }, () => 0.9, []).bicim, 'sec', 'A1 B1 yalnız sec');
}

// ---------- en uzun aralık ----------
{
  const u = K.guncelle({ S: 400, D: 5, last: T - 30 * DAY, reps: 9, lapses: 0, pk: 2 }, 3, T, 0.85, 0);
  eq(Math.round((u.due - T) / DAY) <= K.MAX_ARALIK, true, 'aralık en çok MAX_ARALIK (60) gün');
  const Sx = yeniS({ n1: { m: { S: 50, D: 5, last: T - 2 * DAY, due: T + 94 * DAY, reps: 2, lapses: 0, pk: 2, bm: 4 } }, n2: { m: { S: 10, D: 5, last: T - DAY, due: T + 15 * DAY, reps: 2, lapses: 0, pk: 2, bm: 4 } } });
  eq(K.aralikKisalt(Sx, T), 1, 'aralikKisalt: yalnız uzun olan çekilir');
  eq(Math.round((Sx.items.n1.m.due - T) / DAY), 58, 'aralikKisalt: due = last + 60 gün');
  eq(K.aralikKisalt(Sx, T), 0, 'aralikKisalt idempotent');
}

// ---------- 26.10 denetim: seviye yalnız tam doğru, ipucusuz, itirazsız cevapla ----------
{
  // 14.11: S < 30 kalsın (S ≥ 30 ve lapses ≤ 1 ipucusuz doğruda en üst basamağa çıkar, D4)
  const yeni = () => yeniS({ n3: { m: { S: 9, D: 8, last: T - 6 * DAY, due: T, reps: 3, lapses: 0, lastG: 3, pk: 2, bm: 1, gun: '2026-09-25' } } });
  const S1 = yeni(); K.uygula(S1, 'n3', K.notVer({ bicim: 'yaz', tip: 'yazim' }), T, { b: 2 });
  eq(S1.items.n3.m.bm, 1, 'yazım hatalı (fast) cevap seviye atlatmaz');
  const S2 = yeni(); K.uygula(S2, 'n3', K.notVer({ bicim: 'yaz', tip: 'dogru' }), T, { b: 2, itiraz: true });
  eq(S2.items.n3.m.bm, 1, 'itirazla kazanılan cevap seviye atlatmaz');
  const S3 = yeni(); K.uygula(S3, 'n3', K.notVer({ bicim: 'yaz', tip: 'dogru' }), T, { b: 2 });
  eq(S3.items.n3.m.bm, 2, 'tam doğru cevap seviye atlatır');
  const ny = K.notVer({ bicim: 'cumle', tip: 'cumleYapi', etiketler: ['fiil yeri'] });
  eq(ny.m, 2, 'fiil yeri / kelime sırası: anlam notu 2'); eq(ny.ergebnis, 'fast', 'fiil yeri: fast');
}

// ---------- basamak kapısı (19.10: "seviye atlamak yerine 60 gün tekrara düşüyor") ----------
{
  // göçten gelen, yalnız seçmelide görülmüş (pk 0) S 50 → 60 gün vade: pk kapısı 7 gün
  // 14.11: S < 21 (pk kapısı yalnız S < 21; S ≥ 30 basamak kapısı yok)
  const Sg = yeniS({ n1: { m: { S: 15, D: 1, last: T - 4 * DAY, due: T + 56 * DAY, reps: 2, lapses: 0, lastG: 3, pk: 0 } },
    n2: { m: { S: 17, D: 1, last: T - DAY, due: T + 56 * DAY, reps: 2, lapses: 0, lastG: 3, pk: 2, b: 2 } } });
  K.aralikKisalt(Sg, T);
  eq(Math.round((Sg.items.n1.m.due - T) / DAY), 3, 'göç: pk 0 → last + 7 gün');
  eq(Sg.items.n1.m.bm, 1, 'göç: pk 0 → bm 1');
  eq(Sg.items.n2.m.bm, 2, 'eski: son doğru cevap B2 → bm 2');
  eq(Math.round((Sg.items.n2.m.due - T) / DAY), 13, 'eski: bm 2 → last + 14 gün (57 değil)');
  eq(K.seviye(Sg.items.n2, 'n2'), 2, 'seviye bm\'yi aşmaz: S 17 ama yalnız yazdı → Yazıyor');
  { const Sq = yeniS({ n2: { m: { S: 57, D: 1, last: T - DAY, due: T + 56 * DAY, reps: 2, lapses: 0, lastG: 3, pk: 1, bm: 1 } } }); K.aralikKisalt(Sq, T);
    eq(Math.round((Sq.items.n2.m.due - T) / DAY), 56, '14.11: S 57, lapses 0, ipucusuz kanıtlı → kapı yok (60 g kalır)'); }
  { const Sq = yeniS({ n2: { m: { S: 57, D: 1, last: T - DAY, due: T + 56 * DAY, reps: 2, lapses: 0, lastG: 3, pk: 0, bm: 1 } } }); K.aralikKisalt(Sq, T);
    ok(Math.round((Sq.items.n2.m.due - T) / DAY) <= 7, '4.12: S 57 ama ipucusuz kanıt yok (yalnız ipuçlu büyüdü) → 7 g kapısı', (Sq.items.n2.m.due - T) / DAY); }
  ok(K.basamak(Sg.items.n2, { id: 'n2', t: Sg.items.n2.m.due }, () => 0.9).b <= 3, 'sonraki soru en çok bir basamak yukarı (B3)');
  // yeni yazım: B2'de doğru → aralık ≤ 14; B3'te doğru → bm 3, aralık ≤ 30
  const Su = yeniS({ n3: { m: { S: 9, D: 8, last: T - 6 * DAY, due: T, reps: 3, lapses: 0, lastG: 3, pk: 2, bm: 2, gun: '2026-09-25' } } });
  K.uygula(Su, 'n3', K.notVer({ bicim: 'yaz', tip: 'dogru' }), T, { b: 2 });
  ok(Su.items.n3.m.due - T <= 14 * DAY + 1000, 'B2 doğru: aralık ≤ 14 gün');
  eq(Su.items.n3.m.bm, 2, 'B2 doğru: bm 2 kalır');
  const Sv = yeniS({ n3: { m: { S: 9, D: 8, last: T - 6 * DAY, due: T, reps: 3, lapses: 0, lastG: 3, pk: 2, bm: 2, gun: '2026-09-25' } } });
  K.uygula(Sv, 'n3', K.notVer({ bicim: 'bos', tip: 'dogru' }), T, { b: 3 });
  eq(Sv.items.n3.m.bm, 3, 'B3 doğru: bm 3 (seviye atladı)');
  ok(Sv.items.n3.m.due - T > 14 * DAY && Sv.items.n3.m.due - T <= 30 * DAY + 1000, 'B3 doğru: 14 < aralık ≤ 30 gün');
  const Sw = yeniS({ n3: { m: { S: 9, D: 8, last: T - 6 * DAY, due: T, reps: 3, lapses: 0, lastG: 3, pk: 2, bm: 2, gun: '2026-09-25' } } });
  K.uygula(Sw, 'n3', K.notVer({ bicim: 'bos', tip: 'dogru' }), T, { b: 3, ipucu: true });
  eq(Sw.items.n3.m.bm, 2, 'ipuçlu doğru bm\'yi çıkarmaz');
}

// ---------- §5.2 kota ----------
{
  const doldur = (n, f) => { const o = {}; for (let i = 0; i < n; i++) o['n' + (100 + i)] = f(i); return o; };
  const b4 = K.gunBas4(T);
  const eskiVade = () => ({ m: { S: 10, D: 5, last: b4 - 20 * DAY, due: b4 - 2 * DAY } });
  const genc = () => ({ m: { S: 3, D: 5, last: T - DAY, due: T + 2 * DAY } });
  const oturmus = () => ({ m: { S: 40, D: 5, last: T - DAY, due: T + 30 * DAY } });
  const q = (items, x) => K.kota(Object.assign({ S: yeniS(items), kap: 36 }, x || {}), T).q;
  eq(q(doldur(73, eskiVade)), 3, 'kota: birikme > 2·kap → 2, 15.11 (E3): önemli taban 3');
  eq(q(doldur(58, genc)), 4, 'kota: genç > 1,6·kap, birikme yok → 4');
  const birikmeli = (n, k) => { const o = {}; for (let i = 0; i < k; i++) o['e' + i] = eskiVade(); return Object.assign(doldur(n, genc), o); };
  eq(q(birikmeli(59, 3)), 4, 'kota: genç > 1,6·kap, birikme küçük (≤ kap/4) → 4');
  eq(q(birikmeli(59, 10)), 3, 'kota: genç > 1,6·kap ve birikme > kap/4 → 2 (E3: taban 3)');
  eq(K.kota({ S: yeniS(doldur(58, genc)), kap: 36, bonus: 1 }, T).q, 6, 'kota: genç çok ama birikme yok → bonus tur +2');
  eq(q(doldur(40, genc)), 4, 'kota: genç > 1,1·kap → 4');
  eq(q(doldur(39, genc)), 6, 'kota: diğer → 6');
  eq(q(doldur(100, oturmus)), 6, 'kota: oturmuş öğe çok ama genç az → 6');
  yakin(K.wRet(0.8), 1.15, 1e-9, 'w(.80) = 1,15'); yakin(K.wRet(0.85), 1, 1e-9, 'w(.85) = 1'); yakin(K.wRet(0.9), 0.8, 1e-9, 'w(.90) = 0,8');
  const S90 = yeniS(doldur(33, genc)); S90.einst.ret = 0.9;
  eq(K.kota({ S: S90, kap: 36 }, T).q, 4, 'ret .90: eşikler ×0,8 (33 genç → 4)');
  eq(q(doldur(33, genc)), 6, 'ret .85: 33 genç → 6');
  eq(q({}, { bonus: 1 }), 8, 'bonus tur +2');
  eq(q({}, { bonus: 3 }), 10, 'bonus en çok +4');
  eq(q(birikmeli(73, 10), { bonus: 2 }), 7, '15.11 (E3): bonus tur genç freninden bağımsız: taban 3 + 4');
  { const kb = K.kota({ S: yeniS(doldur(73, eskiVade)), kap: 36, bonus: 1 }, T); ok(kb.q === 3 && kb.bonusEk === 0 && kb.bonusYok === 'birikme', 'E3: birikme > 2·kap iken bonus yok (bonusYok)', kb); }
  {
    // 15.11 (E3): takılan öğe genç / birikme sayımına girmez; frende sonuç onemli (veride önem varsa)
    const tkl = () => ({ m: { S: 1, D: 9.8, last: b4 - 3 * DAY, due: b4 - 2 * DAY, lapses: 5 } });
    eq(q(doldur(73, tkl)), 6, 'E3: 73 takılan → birikme / genç sayılmaz (kota 6)');
    const kt = K.kota({ S: yeniS(birikmeli(73, 10)), kap: 36, bonus: 1 }, T);
    ok(kt.bonusEk === 2 && kt.q === 5 && kt.sebep === 'genç' && !kt.bonusYok, 'E3: kota sonucu bonusEk', kt);
  }
  eq(q(doldur(73, genc), { bonus: 2 }), 8, 'bonus: birikme yoksa genç çok olsa da +4');
  const Sg = yeniS({}, { goc4: { zaman: T - DAY } });
  eq(K.kota({ S: Sg, kap: 36 }, T).q, 2, 'göçten sonraki ilk 3 gün ≤ 2');
  eq(K.kota({ S: yeniS({}, { goc4: { zaman: T - 3 * DAY } }), kap: 36 }, T).q, 6, 'göçten 3 gün sonra normal');
  eq(q({}, { donus: true }), 0, '3+ gün aradan sonra ilk tur: 0');
  const St = yeniS({}); St.tage = { [K.gun4(T - 4 * DAY)]: { n: 30 } };
  ok(K.donusMu(St, T), 'donusMu: 4 gün ara → dönüş turu');
  St.tage[K.gun4(T)] = { n: 5 }; ok(!K.donusMu(St, T), 'donusMu: bugün cevap varsa dönüş değil');
  const S1 = yeniS({}); S1.tage = { [K.gun4(T - DAY)]: { n: 30 } }; ok(!K.donusMu(S1, T), 'donusMu: dün çalıştıysa değil');
  // dönüş turu dışında hiçbir zaman < 2
  const rnd = K.tohum(3); let alt = 0;
  for (let i = 0; i < 300; i++) {
    const it = doldur(Math.floor(rnd() * 150), () => rnd() < 0.5 ? eskiVade() : genc());
    const S = yeniS(it, rnd() < 0.3 ? { goc4: { zaman: T - rnd() * 5 * DAY } } : {}); S.einst.ret = [0.8, 0.85, 0.9][i % 3];
    S.ayar4 = { yeniGunluk: [1, 4, 6, 8][i % 4] };
    if (K.kota({ S, kap: 12 + Math.floor(rnd() * 48), bonus: i % 3 }, T).q < 2) alt++;
  }
  eq(alt, 0, 'kota dönüş turu dışında hiçbir zaman < 2');
  const ku = K.kota({ S: yeniS({}), kap: 36, uniteKalan: { kalan: 80, gun: 10 } }, T);
  eq(ku.qUnite, 8, 'ünite hızlandır: max(q, min(10, ⌈kalan/gün⌉))');
  eq(K.kota({ S: yeniS({}), kap: 36, uniteKalan: { kalan: 200, gun: 5 } }, T).qUnite, 10, 'ünite hızlandır en çok 10');
  // bugün tanıtılanlar kalandan düşer
  const Sy = yeniS({ n7: { yeni4: K.gun4(T), m: { S: 2.3, last: T, due: T + DAY } } });
  eq(K.kota({ S: Sy, kap: 36 }, T).kalan, 5, 'kota: bugün tanıtılan düşer');
  // §5.2: yarım öğeler kotaya sayılmaz (ayrı sınır günde 3)
  const Syr = yeniS({ n7: { yarim: 1, tanit: T, yarimGun: K.gun4(T), m: { S: 2.3, last: T, due: T + DAY } }, n8: { yarim: 1, tanit: T, yarimGun: K.gun4(T), m: { S: 2.3, last: T, due: T + DAY } } });
  eq(K.kota({ S: Syr, kap: 36 }, T).kalan, 6, 'kota: bugün açılan yarım öğeler kotadan düşmez');
}

// ---------- §5.3 yeni sıra ve karışma kapısı ----------
{
  K.init(Object.assign({}, ctx, { BLITZ_ORDER: ['n1', 'n2', 'n4', 'n5', 'n3'], VERB_ORDER: ['v1', 'v3'], uniteSira: () => ['n3'], lesenWort: () => ['w1'] }));
  const S = yeniS({ n9: { yarim: 1, m: null } });
  const ys = K.yeniSira(S);
  eq(ys.slice(0, 3).join(','), 'n9,w1,n3', 'yeni sıra: yarım → okurken bakılan → ünite');
  // (14.11: n1 artık tier 3 → dosya sırasıyla n1, n2; önem alanı olmayan veride eski sıra)
  eq(ys.slice(3).join(','), 'n1,n2,v3,n4,n5,v1', 'Goethe sırası: tier-3 önce, her 3 yeniden biri fiil');
  // §5.2: yarım kotadan bağımsız; parti n yeni + yarimHak yarım; günde en çok 3 yarım
  { const p = K.yeniParti(S, T, 2, { yarimHak: 1, yoklamaHak: 0 }); eq(p.ids.join(','), 'n9,w1,n3', 'parti: yarım kota yerini yemez (1 yarım + 2 yeni)'); }
  { const p = K.yeniParti(S, T, 0, { yarimHak: 1 }); eq(p.ids.join(','), 'n9', 'parti: kota 0 iken yarım yine gelir'); }
  { const p = K.yeniParti(S, T, 2, { yarimHak: 1, yarimGunluk: 1, yarimKotadan: true, yoklamaHak: 0 }); eq(p.ids.join(','), 'n9,w1', 'parti (kota kısık): yarım kotadan bir yer alır'); }
  { const S3 = yeniS({ n9: { yarim: 1, m: null }, x1: { yarimGun: K.gun4(T) }, x2: { yarimGun: K.gun4(T) }, x3: { yarimGun: K.gun4(T) } }); eq(K.yeniParti(S3, T, 0, { yarimHak: 1 }).ids.length, 0, 'parti: günde en çok 3 yarım'); }
  K.init(Object.assign({}, ctx, { trKey: id => ({ a: 'gitmek', b: 'gitmek' })[id] || id, lemma: id => ({ c: 'liegen', d: 'legen', e: 'Haus', f: 'Maus', x1: 'Apfelbaum', y1: 'Zeitung', y2: 'Bahnhof' })[id] || id, konu: id => 'k1', ablaut: id => ({ g: 'ie-o-o', h: 'ie-o-o' })[id] || '' }));
  ok(!K.karismaOk('b', ['a']), 'karışma: aynı trKey');
  ok(!K.karismaOk('d', ['c']), 'karışma: lev ≤ 2');
  ok(!K.karismaOk('h', ['g']), 'karışma: aynı Ablaut');
  ok(!K.karismaOk('x1', ['y1', 'y2']), 'karışma: aynı konudan 2\'den fazla değil');
  ok(K.karismaOk('x1', ['y1']), 'karışma: aynı konudan 2 olur');
  K.init(Object.assign({}, ctx, { base: id => ({ v1: 'fahren', v9: 'fahren' })[id] || id, lemma: id => id + 'xxxxx' + id, konu: () => '' }));
  ok(!K.karismaOk('v9', ['v1']), 'karışma: aynı kök');
  K.init(ctx);
}

// ---------- §5.1 seçim önceliği ----------
const oturum = x => Object.assign({ adim: 0, boy: 12, kuyruk: [], gecmis: [] }, x || {});
{
  // vadeli üç öğe: n1 (R .80), n5 (R .70), v1 (R .55, 4 gün gecikmiş); yeni aday var (BLITZ_ORDER)
  const items = () => ({
    n1: { m: h(10, 0.8, { due: T - DAY }) }, n5: { m: h(10, 0.7, { due: T - DAY }) },
    v1: { m: h(10, 0.55, { due: T - 4 * DAY, pk: 0, bm: 1 }) },
  });
  const d = (x, o) => K.sec(Object.assign({ S: yeniS(items()), kap: 36 }, x || {}), oturum(o), T, R99);
  eq(d({}, { kuyruk: [{ id: 'n5', neden: 'yanlis', at: 2, b: 1, bicim: 'sec', deneme: 2 }], adim: 2 }).kaynak, 'kuyruk', '1) oturum kuyruğu önce');
  eq(d({}, { kuyruk: [{ id: 'n5', neden: 'yanlis', at: 5, b: 1, deneme: 2 }], adim: 2 }).kaynak, 'isinma', 'kuyruk: sırası gelmemişse beklenir');
  eq(d({}, { adim: 3 }).tur, 'parti', '2) yeni parti (adım 3)');
  eq(d({}, { adim: 2 }).kaynak, 'isinma', 'parti adım 3\'ten önce gelmez');
  eq(d({}, { adim: 6, boy: 12 }).tur === 'parti', false, 'parti adım > boy − 7 ise gelmez');
  eq(d({}, { adim: 8, parti: true }).tur, 'metin', '3) metin etkinliği (adım 8)');
  eq(d({}, { adim: 8, parti: true, klavyesiz: true }).tur === 'metin', false, 'klavyesiz turda metin yok');
  eq(d({ gunSay: { metin: 3 } }, { adim: 8, parti: true }).tur === 'metin', false, 'metin günde en çok 3');
  const ku = d({}, { adim: 6, parti: true });
  eq(ku.kaynak, 'kurtarma', '4) kurtarma (adım ≥ 6)'); eq(ku.id, 'v1', 'kurtarma: R\'si en düşük'); eq(ku.b, 2, 'kurtarma B2 (S4)'); eq(ku.bicim, 'yaz0', 'kurtarma yaz0 (S4)');
  const is = d({}, { adim: 0 });
  eq(is.kaynak, 'isinma', '5) ısınma'); eq(is.id, 'n1', 'ısınma: R\'si en yüksek');
  // 26.10: ısınma yalnız günün ilk turunda (bugün ≥ 3 cevap verildiyse yeni turda ısınma yok)
  const Sg = yeniS(items()); Sg.tage = { [K.gun4(T)]: { n: 12 } };
  ok(K.sec({ S: Sg, kap: 36 }, oturum({ adim: 0 }), T, R99).kaynak !== 'isinma', 'ısınma: günün ikinci turunda yok');
  eq(d({}, { adim: 5, parti: true, kurtarma: true, yanlisSeri: 2 }).kaynak, 'momentum', '5) momentum (art arda 2 yanlış)');
  const v = d({}, { adim: 5, parti: true, kurtarma: true });
  // 6.11: R < 0,8 olan vadeliler en düşük R'den önce (v1 .55 < n5 .70), sonra R azalan
  eq(v.kaynak, 'vadeli', '6) vadeli'); eq(v.id, 'v1', 'vadeli: R < 0,8 olanlardan en düşük R önce');
  eq(d({}, { adim: 5, parti: true, kurtarma: true, gecmis: [{ id: 'v1', bicim: 'yaz' }] }).id, 'n5', 'vadeli: yakın zamanda sorulan atlanır');
  // vadeli yok: kota varsa parti, yoksa bitti + teklif
  const bos = (x, o) => K.sec(Object.assign({ S: yeniS({ n1: { m: h(10, 0.97, { due: T + 5 * DAY }) } }), kap: 36 }, x || {}), oturum(o), T, R99);
  eq(bos({}, { adim: 10 }).tur, 'parti', '7) vadeli yok → parti');
  const bt = bos({ donus: true }, { adim: 10 });
  eq(bt.tur, 'bitti', '7) kota yok → bitti'); eq(bt.teklif, '+3', '+3 yeni teklifi');
  eq(bos({ donus: true, gunSay: { ekYeniTeklif: 1 } }, { adim: 10 }).teklif, '+3', '+3 teklifi: birikme yoksa ikinci kez de sunulur');
  eq(bos({ donus: true, gunSay: { ekYeniTeklif: 3 } }, { adim: 10 }).teklif, null, '+3 teklifi: birikme yoksa günde en çok üç');
  // artikel flaşı: der olmayan önce, turda en çok 3
  const art = () => ({ n1: { m: h(10, 0.97, { due: T + 9 * DAY }), art: h(5, 0.8, { due: T - DAY }) }, n2: { m: h(10, 0.97, { due: T + 9 * DAY }), art: h(5, 0.7, { due: T - DAY }) } });
  const a = K.sec({ S: yeniS(art()), kap: 36, donus: true }, oturum({ adim: 5, parti: true, kurtarma: true }), T, R99);
  eq(a.tur, 'art', 'yalnız artikeli vadeli → artikel flaşı'); eq(a.id, 'n2', 'der olmayan isim önce');
  const a3 = K.sec({ S: yeniS(art()), kap: 36, donus: true }, oturum({ adim: 5, parti: true, kurtarma: true, gecmis: [{ id: 'x', tur: 'art' }, { id: 'y', tur: 'art' }, { id: 'z', tur: 'art' }] }), T, R99);
  eq(a3.tur, 'bitti', 'artikel flaşı turda en çok 3');
  // kök: turda 1, günde 4
  // 15.11 (E7): kök yalnız B1 (tier 3) düzensiz fiilde: v3 (abfahren); A2 fiil (v1 fahren) kök sorusu almaz
  const kokS = () => yeniS({ v3: { m: h(10, 0.97, { due: T + 9 * DAY }) } }, { kok: { abfahren: Object.assign(h(5, 0.8, { due: T - DAY }), { ornek: 'v3' }) } });
  eq(K.sec({ S: yeniS({ v1: { m: h(10, 0.97, { due: T + 9 * DAY }) } }, { kok: { fahren: Object.assign(h(5, 0.8, { due: T - DAY }), { ornek: 'v1' }) } }), kap: 36, donus: true }, oturum({ adim: 5, parti: true, kurtarma: true }), T, R99).tur, 'bitti', 'E7: A2 fiilde vadeli kök sorulmaz');
  const k = K.sec({ S: kokS(), kap: 36, donus: true }, oturum({ adim: 5, parti: true, kurtarma: true }), T, R99);
  eq(k.tur, 'kok', 'vadeli kök'); eq(k.bicim, 'kokSatz', 'kök S < 7 → cümlede Perfekt');
  eq(K.sec({ S: kokS(), kap: 36, donus: true, gunSay: { kok: 4 } }, oturum({ adim: 5, parti: true, kurtarma: true }), T, R99).tur, 'bitti', 'kök günde en çok 4');
  eq(K.sec({ S: kokS(), kap: 36, donus: true }, oturum({ adim: 5, parti: true, kurtarma: true, gecmis: [{ id: 'v2', tur: 'kok' }] }), T, R99).tur, 'bitti', 'kök turda en çok 1');
  const yk = yeniS({ v3: { m: h(3, 0.97, { due: T + 9 * DAY }) } }, { kok: { abfahren: { ornek: 'v3', yeni: 1 } } });
  eq(K.sec({ S: yk, kap: 36, donus: true }, oturum({ adim: 5, parti: true }), T, R99).kaynak, 'yeniKok', 'yeni kök açılır');
  eq(K.sec({ S: yeniS({ v1: { m: h(3, 0.97, { due: T + 9 * DAY }) } }, { kok: { fahren: { ornek: 'v1', yeni: 1 } } }), kap: 36, donus: true }, oturum({ adim: 5, parti: true }), T, R99).kaynak === 'yeniKok', false, 'E7: A2 fiilde yeni kök açılmaz');
  eq(K.sec({ S: yk, kap: 36, donus: true, gunSay: { kokYeni: 2 } }, oturum({ adim: 5, parti: true }), T, R99).tur, 'bitti', 'yeni kök günde en çok 2');
}
// 5.12 "göster → sor" kuralı (Tuna: "kelimeyi veriyor, hemen sonra soruyor; bunun ezberle ne alakası var"): ekranda gösterilen öğe aynı
// turda sorulmaz. Parti: tanıtımdan sonra kuyruk yok; ilk soru (ilk hatırlama) başka turda ve ≥ ILK.MS sonra, yoksa ertesi gün.
// Yanlıştan sonra aynı turda yeniden sorma yok.
{
  const o = oturum({ adim: 3 });
  K.partiBasladi(o, ['n7', 'n8'], K.tohum(1));
  eq(o.kuyruk.length, 0, '5.12: parti: tanıtılan kelime için kuyruk sorusu yok (ikinci hatırlama kalktı)');
  ok(o.gosterilen && o.gosterilen.n7 && o.gosterilen.n8, 'parti: bu turda gösterilenler işaretli (o.gosterilen)', o.gosterilen);
  const tanS = (dk, ek) => yeniS({ n7: Object.assign({ tanit: T - dk * 60000, yarim: 1, yeni4: K.gun4(T) }, ek || {}) });
  const bos = o2 => K.sec({ S: tanS(1), kap: 36, donus: true }, o2, T, R99);
  // aynı turda: gösterilen işaretli ya da tanıtım tur başından sonra → sorulmaz (tur biter: başka malzeme yok)
  eq(bos(oturum({ adim: 8, parti: true, gosterilen: { n7: 1 } })).tur, 'bitti', 'ilk hatırlama: tanıtıldığı turda sorulmaz (o.gosterilen)');
  eq(K.sec({ S: tanS(30), kap: 36, donus: true }, oturum({ adim: 8, parti: true, bas: T - 40 * 60000 }), T, R99).tur, 'bitti', 'ilk hatırlama: tur başından sonra tanıtılan bu turda sorulmaz (o.bas), 30 dk geçse de');
  // başka turda ama ILK.MS dolmadan: sorulmaz
  eq(K.sec({ S: tanS(K.ILK.MS / 60000 - 1), kap: 36, donus: true }, oturum({ adim: 5, parti: true, bas: T }), T, R99).tur, 'bitti', 'ilk hatırlama: başka turda da ILK.MS dolmadan sorulmaz');
  // başka turda ve ILK.MS sonra: ilk hatırlama, yaz0 (harf ipucu düğmede), B2
  const s1 = K.sec({ S: tanS(K.ILK.MS / 60000 + 1), kap: 36, donus: true }, oturum({ adim: 5, parti: true, bas: T }), T, R99);
  ok(s1.kaynak === 'ilk' && s1.neden === 'ilk' && s1.id === 'n7' && s1.bicim === 'yaz0' && s1.b === 2 && s1.ayniGun === true, 'ilk hatırlama: başka turda, ≥ ILK.MS sonra → yaz0', s1);
  eq(K.sec({ S: tanS(K.ILK.MS / 60000 + 1), kap: 36, donus: true }, oturum({ adim: 5, parti: true, bas: T, klavyesiz: true }), T, R99).bicim, 'sec', 'ilk hatırlama: klavyesiz turda seçmeli');
  eq(K.sec({ S: tanS(K.ILK.MS / 60000 + 1), kap: 36, donus: true }, oturum({ adim: 0, parti: true, bas: T }), T, R99).kaynak, 'ilk', 'ilk hatırlama: başka malzeme yoksa turun ilk sorusu da olur (7. adım)');
  // Ayarlar "Yarın": aynı gün hiç
  { const S = tanS(60); S.einst.ilkSoru = 'yarin';
    eq(K.sec({ S, kap: 36, donus: true }, oturum({ adim: 5, parti: true, bas: T }), T, R99).tur, 'bitti', 'ilk hatırlama: ilkSoru = yarin → aynı gün sorulmaz');
    eq(K.sec({ S, kap: 36, donus: true }, oturum({ adim: 5, parti: true, bas: T + DAY }), T + DAY, R99).kaynak, 'ilk', 'ilkSoru = yarin → ertesi gün sorulur'); }
  // ertesi gün: süre şartı yok
  const s2 = K.sec({ S: tanS(1), kap: 36, donus: true }, oturum({ adim: 5, parti: true, bas: T + DAY }), T + DAY, R99);
  ok(s2.kaynak === 'ilk' && s2.ayniGun === false, 'ilk hatırlama: ertesi gün sorulur', s2);
  // turda en çok ILK.TUR ve art arda değil (vadeli varken); kalanlar yalnız başka malzeme bitince
  { const it = {}; for (let i = 0; i < 6; i++) it['n' + (300 + i)] = { tanit: T - DAY + i, yarim: 1 };
    for (let i = 0; i < 12; i++) it['w' + (300 + i)] = { m: h(30, 0.8, { due: T - DAY + i, bm: 3 }) };
    const S = yeniS(it), o5 = oturum({ adim: 0, parti: true, bas: T, kurtarma: true, metin: true, takilan: true });
    let ilkN = 0, ardArda = false, son = false, ilkAdim = [];
    for (let a = 0; a < 12; a++) {
      const s = K.sec({ S, kap: 36, donus: true }, o5, T + a * 20000, R99);
      if (s.tur === 'bitti') break;
      const ilk = s.kaynak === 'ilk'; if (ilk) { ilkN++; ilkAdim.push(a); if (son) ardArda = true; } son = ilk;
      K.uygula(S, s.id, K.notVer({ bicim: s.bicim === 'yaz0' ? 'yaz' : s.bicim, tip: 'dogru', sure: 9000 }), T + a * 20000, { b: s.b });
      K.oturumIsle(o5, s, { ergebnis: 'richtig' }, R99);
    }
    ok(ilkN === K.ILK.TUR && !ardArda && ilkAdim[0] >= 1, `ilk hatırlama: vadeli varken turda en çok ${K.ILK.TUR}, art arda değil, turun ilk sorusu değil`, { ilkN, ilkAdim }); }
  // ILK.GUN günden eski tanıtım: ilk hatırlama değil, yeniden tanıtılır (yeni sırada yarım)
  { const S = yeniS({ n7: { tanit: T - (K.ILK.GUN + 2) * DAY, yarim: 1 } });
    eq(K.ilkBekleyen(S, T, {}).length, 0, 'ilk hatırlama: ILK.GUN günden eski tanıtım sorulmaz');
    ok(K.yeniSira(S, T).includes('n7'), 'eski tanıtım yeni sıraya (yarım) döner: kart yeniden', K.yeniSira(S, T).slice(0, 4));
    ok(!K.yeniSira(tanS(1), T).includes('n7'), 'ilk sorusunu bekleyen öğe yeni sıraya girmez (yeniden tanıtılmaz)'); }
  // "Biliyorum · yarın sor" (iddia): aynı gün yok; ertesi gün ön test (tur 'iddia'); süresi dolmaz
  { const Si = () => yeniS({ n7: { tanit: T - 60 * 60000, iddia: 1 } });
    eq(K.sec({ S: Si(), kap: 36, donus: true }, oturum({ adim: 5, parti: true, bas: T }), T, R99).tur, 'bitti', 'iddia: kartı gördüğü gün sorulmaz');
    const si = K.sec({ S: Si(), kap: 36, donus: true }, oturum({ adim: 5, parti: true, bas: T + DAY }), T + DAY, R99);
    ok(si.tur === 'iddia' && si.id === 'n7', 'iddia: ertesi gün ön test seçimi (tur iddia)', si);
    eq(K.sec({ S: Si(), kap: 36, donus: true }, oturum({ adim: 5, parti: true, bas: T + 9 * DAY }), T + 9 * DAY, R99).tur, 'iddia', 'iddia: süresi dolmaz (9 gün sonra da ön test)');
    eq(K.sec({ S: Si(), kap: 36, donus: true }, oturum({ adim: 5, parti: true, bas: T + DAY, klavyesiz: true }), T + DAY, R99).tur, 'bitti', 'iddia: klavyesiz turda ön test yok');
    const Sy = Si(); K.uygula(Sy, 'n7', K.notVer({ bicim: 'yoklama', tip: 'yoklama' }), T + DAY, { b: 2 });
    ok(Sy.items.n7.m.S > 5 && !Sy.items.n7.iddia, 'iddia: ön testte bilince "zaten biliyor" (S > 5), iddia işareti silinir', Sy.items.n7); }
  // hafıza: tanıtımdan sonraki ilk saatlerde (aynı gün) doğru cevap üretim kanıtı değil: pk 0, bm ≤ 1, vade ≤ yarın 04:00
  { const S = tanS(20); const r = K.uygula(S, 'n7', K.notVer({ bicim: 'yaz', tip: 'dogru', sure: 9000 }), T, { b: 2 });
    const m = S.items.n7.m;
    ok(r.yazildi && m.pk === 0 && m.bm === 1 && m.due <= K.ertesiGun4(T) && !S.items.n7.yarim, 'aynı gün ilk hatırlama doğru: pk 0, bm 1, vade ≤ yarın', m);
    ok(K.gosterimYakin({ tanit: T - 20 * 60000 }, T) && !K.gosterimYakin({ tanit: T - 5 * SAAT }, T) && !K.gosterimYakin({ tanit: T - DAY }, T + 1000), 'gosterimYakin: aynı gün ve < 4 saat'); }
  // ertesi gün ipucusuz doğru: gerçek kanıt (pk 1, bm 2)
  { const S = tanS(20); K.uygula(S, 'n7', K.notVer({ bicim: 'yaz', tip: 'dogru', sure: 9000 }), T + DAY, { b: 2 });
    const m = S.items.n7.m; ok(m.pk === 1 && m.bm === 2 && m.due > T + DAY + DAY && !m.emk, 'ertesi gün ilk hatırlama ipucusuz doğru: pk 1, bm 2, vade > 1 gün; A2 kelime tek cevapla emekli olmaz', m);
    K.uygula(S, 'n7', K.notVer({ bicim: 'yaz', tip: 'dogru', sure: 9000 }), T + 4 * DAY, { b: 2 });
    ok(S.items.n7.m.emk, 'A2 kelime ikinci kalıcı doğru cevapta emekli olur', S.items.n7.m); }
  // ertesi gün yanlış: vade yarın, aynı turda yeniden sorma yok
  { const S = tanS(20), o6 = oturum({ adim: 4 }); K.uygula(S, 'n7', K.notVer({ bicim: 'yaz', tip: 'yanlis' }), T + DAY, { b: 2 });
    K.oturumIsle(o6, { tur: 'm', id: 'n7', b: 2, bicim: 'yaz0', kaynak: 'ilk', neden: 'ilk' }, { ergebnis: 'falsch' }, R99);
    ok(o6.kuyruk.length === 0 && o6.gecmis[0].ilk === true && S.items.n7.m.due <= K.ertesiGun4(T + DAY), 'ilk hatırlama yanlış: kuyruk yok, vade yarın', { k: o6.kuyruk, m: S.items.n7.m }); }
  // yanlış → aynı turda yeniden sorma yok (her biçim, kanıtlı / kanıtsız)
  const o2 = oturum({ adim: 4 });
  K.oturumIsle(o2, { tur: 'm', id: 'n9', b: 2, bicim: 'yaz', deneme: 1 }, { ergebnis: 'falsch' }, R99);
  eq(o2.kuyruk.length, 0, '5.12: yanlış → aynı turda yeniden sorma yok');
  eq(o2.yanlisSeri, 1, 'art arda yanlış sayılır');
  K.oturumIsle(o2, { tur: 'm', id: 'n9', b: 2, bicim: 'yaz', deneme: 1, kanit: true }, { ergebnis: 'falsch' }, R99);
  ok(o2.kuyruk.length === 0 && o2.yanlisSeri === 2, 'kanıtlı öğe yanlış: yine kuyruk yok, seri 2', o2);
  // cevaplanan kuyruk girdisi (artset / ayır) silinir
  { const kq = { id: 'n5', neden: 'artset', at: 4, b: 0, bicim: 'artikel', deneme: 3 }, o7 = oturum({ adim: 4, kuyruk: [kq] });
    const s = K.sec({ S: yeniS({ n5: { m: h(10, 0.9, { due: T + DAY }), art: h(5, 0.9) } }), kap: 36, donus: true }, o7, T, R99);
    K.oturumIsle(o7, s, { ergebnis: 'richtig' }, R99);
    ok(s.kaynak === 'kuyruk' && s.neden === 'artset' && o7.kuyruk.length === 0, 'cevaplanan kuyruk girdisi silinir', { s, k: o7.kuyruk }); }
}
// aynı öğe ≥ 8 soru arayla; tohumla belirlenimcilik
function simTur(seed, gun) {
  const rnd = K.tohum(seed);
  const items = {};
  for (let i = 0; i < 25; i++) items['n' + (200 + i)] = { m: h(2 + i, 0.6 + i * 0.012, { due: T - DAY, pk: i % 3 }) };
  const S = yeniS(items), dizi = [];
  const gs = {};
  for (let tur = 0; tur < (gun || 3); tur++) {
    const o = oturum({ boy: 12 });
    for (let a = 0; a < 12; a++) {
      const t = T + tur * 900000 + a * 20000;
      const s = K.sec({ S, kap: 36, donus: false, gunSay: gs }, o, t, rnd);
      if (s.tur === 'bitti') break;
      if (s.tur === 'parti') { K.partiBasladi(o, s.ids, rnd); s.ids.forEach(id => { S.items[id] = { tanit: t, yeni4: K.gun4(t), m: null }; }); dizi.push('parti:' + s.ids.join('+')); a--; continue; }
      if (s.tur === 'hatirlat' || s.tur === 'iddia') { if (s.tur === 'iddia') delete S.items[s.id].iddia; a--; continue; }
      if (s.tur === 'metin') { o.metin = true; gs.metin = (gs.metin || 0) + 1; dizi.push('metin'); a--; continue; }
      const dogru = rnd() < 0.75;
      const not = s.tur === 'art' ? K.notVer({ bicim: 'artikel', tip: 'flas', dogru, sure: 2000 }) : K.notVer({ bicim: s.bicim, tip: dogru ? 'dogru' : 'yanlis', sure: 3000 });
      K.uygula(S, s.id, not, t, { b: s.b });
      K.oturumIsle(o, s, not, rnd);
      dizi.push(`${s.kaynak}:${s.id}:${s.bicim}`);
    }
  }
  return dizi;
}
{
  const a = simTur(11), b = simTur(11), c = simTur(12);
  eq(JSON.stringify(a), JSON.stringify(b), 'aynı tohum aynı soru dizisini verir');
  ok(JSON.stringify(a) !== JSON.stringify(c), 'farklı tohum farklı dizi');
  // ≥ 8 soru aralığı (kuyruk dışı seçimler)
  let ihlal = 0;
  for (const seed of [1, 2, 3, 4, 5]) {
    const d = simTur(seed, 4).filter(x => !x.startsWith('parti') && x !== 'metin');
    const son = {};
    d.forEach((x, i) => { const [kaynak, id] = x.split(':'); if (kaynak !== 'kuyruk' && son[id] != null && i - son[id] < 8) ihlal++; son[id] = i; });
  }
  eq(ihlal, 0, 'aynı öğe ≥ 8 soru arayla (kuyruk hariç)');
}

// ---------- yazım hoşgörüsü (§4.3) ----------
eq(K.yazimMi('Rechnug', 'Rechnung'), true, 'yazım: lev 1, ≥ 5 harf');
eq(K.yazimMi('Hus', 'Haus'), false, 'yazım: < 5 harf değil');
eq(K.yazimMi('Mutter', 'Mütter'), false, 'yazım: umlaut farkı yazım değil');
eq(K.yazimMi('legen', 'liegen'), false, 'yazım: sözlükteki başka kelime değil');
eq(K.yazimMi('Muetter', 'Mütter'), false, 'yazım: ue = ü tam doğru (yazım değil)');
eq(K.yazimMi('Wohnungstuer', 'Wohnungstür'), false, 'yazım: ue yazımı tam doğru');
eq(K.yazimMi('Krankenversicherug', 'Krankenversicherung'), true, 'yazım: uzun kelime lev 1');
eq(K.yazimMi('Krankenversichrug', 'Krankenversicherung'), true, 'yazım: ≥ 10 harf lev 2');

// ---------- senkron koruması ----------
{
  const kart = n => { const o = {}; for (let i = 0; i < n; i++) o['n' + i + ':erk'] = { S: 1, last: 1 }; return o; };
  const y1 = K.yazabilir({ karten: kart(100) }, { surum: 4, karten: kart(100) }, 3);
  ok(!y1.birlestir && !y1.yaz && y1.sebep === 'yeni-sema', 'yazabilir: yeni şema → birleştirmez, yazmaz', y1);
  const y2 = K.yazabilir({ karten: kart(10) }, { karten: kart(547) }, 3);
  ok(y2.birlestir && !y2.yaz && y2.sebep === 'bos-yerel', 'yazabilir: boş yerel → yalnız birleştirir, yazmaz', y2);
  const y3 = K.yazabilir({ karten: kart(540) }, { karten: kart(547) }, 3);
  ok(y3.birlestir && y3.yaz && y3.sebep === 'ok', 'yazabilir: normal → yazar', y3);
  ok(K.yazabilir({ karten: kart(1) }, null, 3).yaz, 'yazabilir: uzak yok → yazar');
  ok(K.yazabilir({ karten: kart(100) }, { surum: 3, karten: kart(100) }, 3).yaz, 'yazabilir: aynı şema → yazar');
  // T2: m'si olan öğe sayısı
  const m = n => { const o = {}; for (let i = 0; i < n; i++) o['n' + i] = { m: { S: 2 } }; return o; };
  eq(K.yazabilir({ surum: 4, items: m(5) }, { surum: 4, items: m(174), karten: kart(10) }, 4).sebep, 'bos-yerel', 'yazabilir v4: m sayısıyla');
}

// ---------- göç (§8), v3Yetis, gölge, birleştirme: sentetik ----------
{
  const tk = T - 2 * DAY;
  const kart = (S, last, x) => Object.assign({ S, D: 4, last, due: last + 3 * DAY, reps: 3, lapses: 0, lastG: 3 }, x || {});
  const S = yeniS({
    n1: { seit: T - 20 * DAY }, n2: { seit: T - 20 * DAY }, n4: { seit: T - 20 * DAY }, n5: { seit: T - 20 * DAY },
    v1: { seit: T - 20 * DAY }, w1: { seit: T - 9 * DAY }, xx: { seit: 1 },
  }, { kontrol: { n4: tk }, pakete: { p01: { fertig: 1 } } });
  S.karten = {
    'n1:wort': kart(10, T - 5 * DAY, { reps: 4, lapses: 1, lastG: 3 }), 'n1:erk': kart(30, T - 3 * DAY), 'n1:art': kart(6, T - 5 * DAY),
    'n2:erk': kart(12, T - 4 * DAY),                    // tier 3: tanıma aynen
    'n5:erk': kart(12, T - 4 * DAY, { D: 3 }),           // tier 2: S × 0,5, D ≥ 5
    'n4:erk': kart(20, tk, { selbst: 1 }), 'n4:art': kart(9, tk, { selbst: 1 }),   // yalnız "biliyorum"
    'v1:bed': kart(8, T - 6 * DAY), 'v1:stamm': kart(4, T - 6 * DAY), 'p01:pak': kart(5, T - 3 * DAY),
    'w1:erk': { neu: 1, due: T },
  };
  const once = JSON.stringify(S.karten);
  const r = K.goc(S, T, 0.85);
  eq(JSON.stringify(S.karten), once, 'göç: karten değişmez');
  eq(JSON.stringify(S.kartenV3), once, 'göç: kartenV3 dondurulmuş kopya');
  yakin(S.items.n1.m.S, 10, 1e-9, 'göç (a): en yeni üretim kartı aynen'); eq(S.items.n1.m.pk, 2, 'göç (a): pk 2');
  yakin(S.items.n2.m.S, 12, 1e-9, 'göç (b): tier-3 tanıma çapası indirimsiz');
  yakin(S.items.n5.m.S, 6, 1e-9, 'göç (b): üretim hedefli öğede S × 0,5'); eq(S.items.n5.m.D, 5, 'göç (b): D = max(D, 5)');
  ok(S.items.n4.m.S <= 2 && S.items.n4.m.dogrula === 1, 'göç (c): selbst-son → S ≤ 2, dogrula', S.items.n4.m);
  ok(S.items.n4.art.S <= 2, 'göç: güvenilmez art → S ≤ 2');
  ok(S.items.w1.m === null && S.items.w1.yarim === 1, 'göç (d): S yok → yarım');
  // göç bittikten sonra bilerek m'siz kurulan öğeler (A1 düğmesi, kartsız) yeniden açılışta yarım olmaz
  S.items.n3 = { seit: T, bekannt: true, a1: true, quelle: 'a1' }; S.items.w2 = { seit: T, quelle: 'lesen' };
  K.goc(S, T + DAY, 0.85);
  ok(!S.items.n3.yarim && !S.items.n3.m, 'göç: A1 öğesi yarım olmaz');
  ok(!S.items.w2.yarim, 'göç: göçten sonra kurulan kartsız öğeye dokunulmaz');
  ok(!K.yeniSira(S).includes('n3'), 'yeni sıra: A1 öğesi yok');
  { const S2 = JSON.parse(JSON.stringify(S)); delete S2.goc4; S2.items.v2 = { seit: T, a1: true, quelle: 'a1', yarim: 1 }; K.goc(S2, T, 0.85); ok(!S2.items.v2.yarim, 'göç: ilk göçte de A1 öğesi yarım olmaz (eski işaret silinir)'); }
  ok(S.items.v1.m && S.items.v1.m.pk === 0, 'göç: fiil tanımadan pk 0');
  ok(S.kok.fahren && S.kok.fahren.S === 4 && S.formGesehen.v1, 'göç: stamm → kök, formGesehen');
  ok(S.pakete.p01.m && S.pakete.p01.fertig === 1, 'göç: pak → pakete.m (öteki alanlar korunur)');
  ok(!S.items.xx.m, 'göç: geçersiz öğe dokunulmaz'); eq(r.olu, 1, 'göç raporu: ölü öğe');
  eq(S.surum, 4, 'göç: surum 4'); ok(S.goc4 && S.goc4.zaman === T, 'göç: goc4 bayrağı');
  let nan = 0, sira = 0;
  Object.values(S.items).forEach(it => ['m', 'art'].forEach(k => { const x = it[k]; if (!x) return; if (['S', 'D', 'last', 'due'].some(f => !Number.isFinite(x[f]))) nan++; if (x.due < x.last) sira++; }));
  eq(nan, 0, 'göç: NaN yok'); eq(sira, 0, 'göç: due ≥ last');
  // idempotent
  const ilk = JSON.stringify(S.items);
  K.goc(S, T + SAAT, 0.85);
  eq(JSON.stringify(S.items), ilk, 'göç idempotent');
  // kendini onarma: eski istemci m'yi sildiyse yeniden kurulur
  delete S.items.n2.m; K.goc(S, T + SAAT, 0.85); yakin(S.items.n2.m.S, 12, 1e-9, 'göç: m\'si eksik öğe yeniden kurulur');
  // v3Yetis: göçten sonra eski istemci n1:wort'a cevap yazdı
  S.karten['n1:wort'] = Object.assign({}, S.karten['n1:wort'], { last: T + 2 * SAAT, lastG: 1 });
  const nY = K.v3Yetis(S, T + 3 * SAAT);
  eq(nY, 1, 'v3Yetis: bir cevap uygulandı'); eq(S.items.n1.m.lastG, 1, 'v3Yetis: notu öğeye geçti'); eq(S.items.n1.m.last, T + 2 * SAAT, 'v3Yetis: zamanı');
  eq(K.v3Yetis(S, T + 3 * SAAT), 0, 'v3Yetis: iki kez sayılmaz');
  // gölge yazım
  ok(K.golge(S, 'n1', K.eskiTur('n1', 'yaz', null), S.items.n1.m, T + 3 * SAAT), 'gölge yazıldı');
  eq(S.karten['n1:wort'].g4, S.items.n1.m.last, 'gölge: g4 = last');
  eq(K.eskiTur('v1', 'bos0', 'refl'), 'refl', 'eşleme: dönüşlü'); eq(K.eskiTur('n1', 'artikel'), 'art', 'eşleme: artikel');
  eq(K.eskiTur('w1', 'sec'), 'erk', 'eşleme: diğer sec → erk'); eq(K.eskiTur('v1', 'yaz'), 'abr', 'eşleme: fiil yaz → abr');
  ok(!K.golge(S, 'n1', 'wort', S.items.n1.m, T + 31 * DAY), 'gölge 30 günden sonra kapanır');
  eq(K.v3Yetis(S, T + 4 * SAAT), 0, 'v3Yetis: gölge kart sayılmaz');
  // birleştirme
  const lok = { items: { n1: { m: { S: 5, last: 10 }, fehlTage: ['a'], seit: 5 } }, karten: { 'n1:erk': { last: 3 } }, tageC: { d1: { A: { n: 5, richtig: 4 } } }, tage: {}, surum: 4, log: [1] };
  const uz = { items: { n1: { m: { S: 9, last: 20 }, art: { S: 2, last: 1 }, fehlTage: ['b'], leech: true, seit: 2 }, n2: { m: { S: 1, last: 1 } } }, karten: { 'n1:erk': { last: 7 } }, tageC: { d1: { B: { n: 7, richtig: 5 }, A: { n: 3 } } }, tage: { d1: { n: 7 } }, log: [2] };
  const bm = K.birlestir(lok, uz);
  eq(bm.items.n1.m.S, 9, 'birleştir: m last\'ı büyük kazanır'); eq(bm.items.n1.art.S, 2, 'birleştir: art korunur');
  eq(bm.items.n1.fehlTage.join(','), 'a,b', 'birleştir: fehlTage birleşim'); ok(bm.items.n1.leech, 'birleştir: leech VEYA'); eq(bm.items.n1.seit, 2, 'birleştir: seit en küçük');
  ok(bm.items.n2, 'birleştir: yalnız uzaktaki öğe'); eq(bm.karten['n1:erk'].last, 7, 'birleştir: karten last');
  eq(bm.tage.d1.n, 12, 'birleştir: tage = cihaz toplamı'); eq(bm.tageC.d1.A.n, 5, 'birleştir: cihaz sayacı en büyüğü'); eq(bm.surum, 4, 'birleştir: surum');
  eq(bm.log[0], 1, 'birleştir: log yerelden');
  // zustandBirlestir'in (v3) alanları kaybolmaz
  const l2 = { karten: { 'n1:erk': { last: 1 } }, tage: { '2026-10-14': { n: 30 } }, xpToplam: 100, seri: { rekor: 3, frz: 1 },
    oyun: { rekor: 4 }, unite: { u2: { idx: { a: 1 }, done: { x: 1 } } }, kontext: { s1: 5 }, iz: { n1: 2 }, formGesehen: { v1: true },
    gelesen: { k1: 1 }, fiilMetin: { a: 1 }, einst: { ret: 0.9 } };
  const u2 = { karten: { 'n1:erk': { last: 2 } }, tage: { '2026-10-13': { n: 40 }, '2026-10-14': { n: 50 } }, xpToplam: 900, seri: { rekor: 9 },
    oyun: { rekor: 7 }, unite: { u2: { idx: { b: 2 }, done: { y: 1 } }, u3: { idx: { c: 1 } } }, kontext: { s2: 6 }, iz: { n9: 1 },
    formGesehen: { v2: true }, gelesen: { k2: 1 }, fiilMetin: { b: 1 }, einst: { ret: 0.8 } };
  const b2 = K.birlestir(l2, u2);
  eq(b2.tage['2026-10-13'].n, 40, 'birleştir: yerelde olmayan uzak gün korunur'); eq(b2.tage['2026-10-14'].n, 50, 'birleştir: gün başına en büyük');
  eq(b2.xpToplam, 900, 'birleştir: xpToplam en büyük'); eq(b2.seri.rekor, 9, 'birleştir: seri.rekor en büyük'); eq(b2.seri.frz, 1, 'birleştir: seri yerel alanı');
  eq(b2.oyun.rekor, 7, 'birleştir: oyun.rekor');
  eq(JSON.stringify(b2.unite.u2.idx), '{"b":2,"a":1}', 'birleştir: ünite idx birleşim'); ok(b2.unite.u2.done.x && b2.unite.u2.done.y, 'birleştir: ünite done birleşim');
  ok(b2.unite.u3, 'birleştir: yalnız uzaktaki ünite');
  ok(b2.kontext.s1 && b2.kontext.s2 && b2.iz.n1 && b2.iz.n9 && b2.formGesehen.v1 && b2.formGesehen.v2 && b2.gelesen.k1 && b2.gelesen.k2 && b2.fiilMetin.a && b2.fiilMetin.b, 'birleştir: kontext/iz/formGesehen/gelesen/fiilMetin birleşim');
  eq(b2.einst.ret, 0.9, 'birleştir: dolu yerelin ayarı');
  eq(K.birlestir({ einst: { ret: 0.85 } }, u2).einst.ret, 0.8, 'birleştir: boş yerel uzaktaki ayarı alır');
  // göç günü: eski istemci 20 + v5 12 cevap; tageC yalnız v5'i biliyor → sayaç düşmez
  const g = '2026-10-16';
  const b3 = K.birlestir({ tage: { [g]: { n: 32, richtig: 25 } }, tageC: { [g]: { mobil: { n: 12, richtig: 9 } } } }, { tage: {} });
  eq(b3.tage[g].n, 32, 'birleştir: göç günü sayacı silinmez'); eq(b3.tage[g].richtig, 25, 'birleştir: göç günü doğru sayısı');
  const b4 = K.birlestir({ tage: { [g]: { n: 10, richtig: 8, modi: { akis: 10 } } }, tageC: { [g]: { mobil: { n: 10, richtig: 8 } } } },
    { tage: { [g]: { n: 9 } }, tageC: { [g]: { masa: { n: 9, richtig: 2 } } } });
  eq(b4.tage[g].n, 19, 'birleştir: iki cihaz toplamı büyükse alınır'); eq(b4.tage[g].richtig, 10, 'birleştir: alan alan'); ok(b4.tage[g].modi, 'birleştir: gün ek alanları kalır');
}

// ---------- toparlanma tahmini ----------
{
  const items = {};
  for (let i = 0; i < 90; i++) items['n' + (300 + i)] = { m: { S: 3 + (i % 20), D: 5, last: T - (5 + i % 10) * DAY, due: T - DAY, reps: 3, lapses: 0, lastG: 3, pk: i % 3 } };
  for (let i = 0; i < 100; i++) items['n' + (500 + i)] = { m: { S: 30, D: 4, last: T - 2 * DAY, due: T + 20 * DAY, reps: 5, lapses: 0, lastG: 3, pk: 2 } };
  const S = yeniS(items);
  const t36 = K.tahmin({ S, kap: 36 }, 36, T), t48 = K.tahmin({ S, kap: 48 }, 48, T), t12 = K.tahmin({ S, kap: 12 }, 12, T);
  ok(t36 === null || (t36 >= 1 && t36 <= 21), 'tahmin: gün ya da null', t36);
  console.log(`  tahmin (sentetik 90 vadeli): 12 cevap → ${t12}, 36 → ${t36}, 48 → ${t48} gün`);
  ok(t48 !== null && (t36 === null || t48 <= t36), 'tahmin: daha çok cevap daha erken toparlar', { t36, t48 });
  eq(t12, null, 'tahmin: günde 12 cevapla 3 haftadan uzun');
  eq(K.tahmin({ S: yeniS({ n1: { m: h(10, 0.99, { due: T + 5 * DAY }) } }), kap: 36 }, 36, T), 0, 'tahmin: birikme yoksa 0');
  eq(K.tahmin({ S, kap: 36 }, 36, T), t36, 'tahmin belirlenimci');
  // aynı bitiş çizgisiyle (esik) karşılaştırma: 4 tur 3 turdan geç bitemez
  const e36 = K.tahmin({ S, kap: 36 }, 36, T, 27), e48 = K.tahmin({ S, kap: 48 }, 48, T, 27);
  ok(e48 !== null && (e36 === null || e48 <= e36), 'tahmin: aynı eşikte 48 cevap ≤ 36 cevap', { e36, e48 });
}

// ---------- akşam tekrarı: aday kuralı, kart koşulu, hafıza istisnası, seçim ----------
{
  const sabah = new Date(2026, 9, 15, 8, 0).getTime(), aksam = new Date(2026, 9, 15, 18, 30).getTime(), g = K.gun4(sabah);
  const yazNot = (tip, art) => K.notVer({ bicim: 'yaz', tip, artikel: art ? { sinandi: true, dogru: art === 'ok' } : undefined });
  // durum: n1 bugün tanıtıldı + mini doğru; n3 bugün yanlış (eski öğe); n4 bugün doğru, oturmuş; n5 R < 0,9 (vadesi gelmemiş);
  // v1 bugün doğru ama log'da sonradan fast; w1 eski oturmuş (bugün görülmedi, R yüksek)
  const kur = () => {
    const S = yeniS({
      n1: { seit: sabah, tanit: sabah, yeni4: g }, n3: { m: h(10, 0.86, { pk: 2 }), art: h(10, 0.9) }, n4: { m: h(30, 0.86, { pk: 2 }), art: h(30, 0.9) },
      n5: { m: Object.assign(h(3, 0.85, { pk: 1 }), { due: aksam + DAY }) }, v1: { m: h(20, 0.86, { pk: 2 }) }, w1: { m: Object.assign(h(40, 0.99), { due: aksam + 30 * DAY }) },
    });
    K.uygula(S, 'n1', K.notVer({ bicim: 'sec', tip: 'dogru', sure: 2000, artikel: { sinandi: true, dogru: true } }), sabah + 60000);
    K.uygula(S, 'n3', yazNot('yanlis'), sabah + 120000);
    K.uygula(S, 'n4', yazNot('dogru', 'ok'), sabah + 180000);
    K.uygula(S, 'v1', K.notVer({ bicim: 'yaz', tip: 'dogru' }), sabah + 240000);
    return S;
  };
  const S = kur();
  eq(K.ilkCevap(S, aksam), sabah, 'akşam: ilk cevap = sabahki ilk tanıtım / yazım');
  const ad = K.aksamAdaylar(S, aksam, { yanlis: ['v1'] });
  const ids = ad.map(x => x.id);
  eq(ids.slice(0, 1).join(), 'n1', 'akşam adayı 1: bugün tanıtılan önce');
  ok(ids.includes('n3') && ad.find(x => x.id === 'n3').neden === 'yanlis', 'akşam adayı: bugün yanlış (hafıza lastG 1)', ad);
  ok(ids.includes('v1') && ad.find(x => x.id === 'v1').neden === 'yanlis', 'akşam adayı: log\'da fast/yanlış (opts.yanlis)', ad);
  ok(ids.includes('n5') && ad.find(x => x.id === 'n5').neden === 'dusukR', 'akşam adayı: R < 0,9 vadesiz', ad);
  ok(!ids.includes('n4'), 'akşam: bugün doğru bilinen oturmuş öğe girmez', ad);
  ok(!ids.includes('w1'), 'akşam: R ≥ 0,9 eski öğe girmez', ad);
  ok(ids.indexOf('n3') < ids.indexOf('n5'), 'akşam: yanlış, düşük R\'den önce', ids);
  ok(!K.aksamAdaylar(S, aksam, { yanlis: ['v1'], haric: ['n1'] }).some(x => x.id === 'n1'), 'akşam: bu akşam sorulan hariç');
  const cok = {}; for (let i = 0; i < 30; i++) cok['n' + (700 + i)] = { tanit: sabah, yeni4: g };
  eq(K.aksamAdaylar(yeniS(cok), aksam).length, 15, 'akşam: en çok 15 aday');
  eq(K.aksamAdaylar(yeniS(cok), aksam, { max: 3 }).length, 3, 'akşam: max (15 − bu akşam sorulan)');
  eq(K.aksamAdaylar(yeniS(cok), aksam, { max: 0 }).length, 0, 'akşam: max 0 → aday yok');
  // kart koşulu
  ok(K.aksamUygun(sabah, aksam, 4), 'koşul: 08:00 ilk cevap, 18:30, 4 aday → kart');
  ok(!K.aksamUygun(sabah, new Date(2026, 9, 15, 15, 59).getTime(), 4), 'koşul: 8 saat dolmadı → yok');
  ok(!K.aksamUygun(sabah, new Date(2026, 9, 15, 10, 0).getTime(), 4), 'koşul: sabah 10:00 → yok');
  ok(!K.aksamUygun(sabah, aksam, 2), 'koşul: aday < 3 → yok');
  ok(!K.aksamUygun(new Date(2026, 9, 15, 13, 5).getTime(), new Date(2026, 9, 15, 23, 0).getTime(), 5), 'koşul: ilk cevap 13:00\'ten sonra → yok');
  ok(!K.aksamUygun(new Date(2026, 9, 14, 8, 0).getTime(), aksam, 5), 'koşul: ilk cevap dünün → yok');
  ok(K.aksamUygun(new Date(2026, 9, 15, 12, 59).getTime(), new Date(2026, 9, 16, 1, 0).getTime(), 3), 'koşul: gece 01:00 hâlâ aynı öğrenme günü');
  eq(K.ilkCevap(yeniS({ n1: { m: h(5, 0.9) } }), aksam), null, 'ilkCevap: bugün cevap yok → null');
  // hafıza istisnası
  {
    const S = kur(), m0 = Object.assign({}, S.items.n1.m), a0 = Object.assign({}, S.items.n1.art);
    const r0 = K.uygula(S, 'n1', yazNot('dogru', 'ok'), aksam);
    ok(!r0.yazildi, 'akşam seçeneği olmadan: günde tek yazım (yeni öğe de yazılmaz)');
    const r = K.uygula(S, 'n1', yazNot('dogru', 'ok'), aksam, { aksam: true });
    ok(r.yazildi && r.aksam && r.m.yazildi && r.m.aksam, 'akşam: bugün tanıtılan öğe yazılır', r);
    // 5.12: sabahki cevap karttan 1 dk sonraydı → geçici hafıza (gos); akşamki (≥ 4 saat sonra) ilk GERÇEK cevap: hafıza baştan kurulur
    // (FSRS'in ilk notu: reps 1), ipucusuz doğru → pk 1 (üretim kanıtı), gos kalkar
    ok(m0.gos === 1, 'kurulum: karttan 1 dk sonraki cevap geçici hafıza (gos)', m0);
    ok(S.items.n1.m.last === aksam && S.items.n1.m.reps === 1 && !S.items.n1.m.gos && S.items.n1.m.pk === 1 && Math.abs(S.items.n1.m.S - FSRS.review({}, 3, aksam, 0.85).S) < 0.01, 'akşam: geçici hafıza ilk gerçek cevapla baştan kuruldu', S.items.n1.m);
    ok(S.items.n1.art.last === aksam, 'akşam: art da güncellendi');
    ok(S.items.n1.m.due <= K.ertesiGun4(aksam) && S.items.n1.art.due <= K.ertesiGun4(aksam), 'akşam: vade en geç yarın 04:00');
    eq(S.items.n1.m.aksam, g, 'akşam: işaret (aksam = gün)');
    const r2 = K.uygula(S, 'n1', yazNot('yanlis'), aksam + 10 * 60000, { aksam: true });
    ok(!r2.yazildi, 'akşam: aynı akşam ikinci cevap yazılmaz', r2);
    eq(K.ilkCevap(S, aksam), sabah, 'ilkCevap: akşam yazımı ilk cevabı değiştirmez');
    // bugün yanlış (hafıza lastG 1): yazılır, vade yarın 04:00
    const rn3 = K.uygula(S, 'n3', yazNot('dogru', 'ok'), aksam, { aksam: true });
    ok(rn3.m.yazildi && rn3.aksam, 'akşam: bugün yanlış öğe yazılır', rn3);
    ok(S.items.n3.m.due <= K.ertesiGun4(aksam), 'akşam: yanlış öğenin vadesi en geç yarın 04:00');
    ok(rn3.a.yazildi, 'akşam: art da (bugün yazılmıştı) bir kez daha yazılır');
    // log'dan bildirilen fast (hafıza doğru): yalnız aksamYanlis ile
    ok(!K.uygula(S, 'v1', yazNot('dogru'), aksam, { aksam: true }).yazildi, 'akşam: bugün doğru (hafızada) öğe yazılmaz');
    ok(K.uygula(S, 'v1', yazNot('dogru'), aksam + 60000, { aksam: true, aksamYanlis: true }).yazildi, 'akşam: log\'da yanlış/fast bildirilen öğe yazılır');
    // oturmuş öğe: hafıza:yazılmadı
    const S4 = S.items.n4.m.S;
    ok(!K.uygula(S, 'n4', yazNot('yanlis'), aksam, { aksam: true }).yazildi && S.items.n4.m.S === S4, 'akşam: oturmuş, bugün doğru öğe yazılmaz');
    // bugün görülmemiş düşük R öğe: normal kural (günün ilk cevabı) yazılır, istisna işareti yok
    const rn5 = K.uygula(S, 'n5', yazNot('dogru'), aksam, { aksam: true });
    ok(rn5.yazildi && !rn5.aksam && !S.items.n5.m.aksam, 'akşam: bugün görülmemiş öğe normal kuralla yazılır', rn5);
    // ertesi gün: normal yazım
    ok(K.uygula(S, 'n1', yazNot('dogru', 'ok'), K.ertesiGun4(aksam) + 3 * SAAT).yazildi, 'akşam: ertesi gün normal yazım');
  }
  // seçim: o.aksam → yalnız adaylar, her biri bir kez, yeni öğe çoğunlukla yaz0; bitti teklifsiz; yanlış → kuyruk
  {
    const S = kur(), ad = K.aksamAdaylar(S, aksam, { yanlis: ['v1'] }).map(x => x.id);
    const o = { adim: 0, boy: 12, kuyruk: [], gecmis: [], aksam: ad, filtre: id => ad.includes(id) };
    const rnd = K.tohum(7), sorulan = [];
    for (let i = 0; i < 12; i++) {
      const s = K.sec({ S, kap: 24, gunSay: {} }, o, aksam, rnd);
      if (s.tur === 'bitti') { ok(s.teklif === null, 'akşam seçimi: bitti, teklif yok'); break; }
      ok(s.tur === 'm' && ad.includes(s.id), 'akşam seçimi: yalnız aday, anlam sorusu', s);
      sorulan.push(s.id + (s.kaynak === 'kuyruk' ? '*' : ''));
      if (s.id === 'n1' && s.kaynak === 'aksam') ok(s.bicim === 'yaz0' || s.b <= 1, 'akşam: yeni öğe yaz0 (ya da merdiven)', s);
      K.oturumIsle(o, s, { ergebnis: s.id === 'n3' && s.kaynak === 'aksam' ? 'falsch' : 'richtig' }, rnd);
    }
    ok(ad.every(id => sorulan.includes(id)), 'akşam seçimi: bütün adaylar soruldu', sorulan);
    ok(!sorulan.includes('n3*'), '5.12: akşam seçimi: yanlış → aynı turda yeniden sorma yok', sorulan);
    ok(sorulan.length === ad.length, 'akşam seçimi: her aday bir kez', sorulan);
    let y0 = 0; for (let i = 0; i < 200; i++) { const s = K.sec({ S, kap: 24, gunSay: {} }, { adim: 0, gecmis: [], kuyruk: [], aksam: ['n1'] }, aksam, K.tohum(i)); if (s.bicim === 'yaz0') y0++; }
    ok(y0 > 120, 'akşam: yeni öğrenilende yaz0 ağırlıklı', y0);
  }
}

// ---------- 26.10: artikel aralığı pk kapısına bağlı değil ----------
{
  const art = { S: 30, D: 3, last: T - 30 * DAY, due: T - 1000, reps: 6, lapses: 0, lastG: 3, pk: 0 };
  const g = K.guncelle(art, 3, T, 0.85, K.OFS.artikel, { kapisiz: true });
  ok((g.due - T) / DAY > 7, 'artikel: kapısız guncelle 7 günü aşar', (g.due - T) / DAY);
  ok((g.due - T) / DAY <= K.MAX_ARALIK + 1e-9, 'artikel: yine en çok 60 gün');
  ok((K.guncelle(Object.assign({}, art, { S: 9, D: 8, last: T - 6 * DAY }), 3, T, 0.85, 0).due - T) / DAY <= 7, 'anlam (kapılı): pk 0 → ≤ 7 g (değişmedi; S < 21)');
  const S = yeniS({ n1: { m: h(10, 0.9, { pk: 0, bm: 1 }), art: Object.assign({}, art) } });
  const out = K.uygula(S, 'n1', K.notVer({ bicim: 'sec', tip: 'dogru', sure: 3000, artikel: { sinandi: true, dogru: true } }), T, { b: 1 });
  ok(out.a.yazildi && (S.items.n1.art.due - T) / DAY > 7, 'uygula: artikel hafızası 7 günden uzun aralığa çıkar', (S.items.n1.art.due - T) / DAY);
  ok((S.items.n1.m.due - T) / DAY <= 7, 'uygula: aynı cevapta anlam hafızası pk 0 kapısında kalır');
  // aralikKisalt: artikelde yalnız 60 gün sınırı
  const Sk = yeniS({ n1: { art: { S: 40, D: 3, last: T - DAY, due: T + 30 * DAY, reps: 5, lapses: 0, lastG: 3, pk: 0 } }, n5: { art: { S: 80, D: 3, last: T - DAY, due: T + 90 * DAY, reps: 5, lapses: 0, lastG: 3, pk: 0 } } });
  K.aralikKisalt(Sk, T);
  eq(Sk.items.n1.art.due, T + 30 * DAY, 'aralikKisalt: artikelde 30 g aralık kalır (pk kapısı yok)');
  eq(Sk.items.n5.art.due, T - DAY + 60 * DAY, 'aralikKisalt: artikelde 60 gün sınırı');
}

// ---------- 26.10: zor soru (meydan okuma) ----------
{
  const oz = x => oturum(Object.assign({ adim: 5, parti: true, kurtarma: true }, x || {}));
  // die Quittung benzeri: bildiği ama S'i düşük kaldığı için hep B1 seçmeliden sorulan
  const quit = x => ({ m: h(1.8, 0.9, Object.assign({ pk: 0, bm: 1, ds: 2, b: 1, due: T - 1000 }, x || {})) });
  const sc = (items, o, rnd, x) => K.sec(Object.assign({ S: yeniS(items), kap: 36 }, x || {}), oz(o), T, rnd || R99);
  const z = sc({ n1: quit() });
  ok(z.zor === true, 'zor: ds 2, S 1,8, bm 1 → sel.zor', z);
  // S4: merdiven artık B2 yaz0 verir (seçmeli yok); zor soru aynı basamakta ipucusuz yaz (bNormal 2)
  eq(z.bicim, 'yaz', 'zor: B2 ipucusuz yaz (yaz0 değil)'); eq(z.b, 2, 'zor: b = bm + 1 = 2'); eq(z.bNormal, 2, 'zor: merdivenin basamağı bNormal 2 (S4 tabanı)');
  let y0 = 0, zs = 0;
  for (let i = 0; i < 300; i++) { const s = sc({ n1: quit() }, {}, K.tohum(i)); if (s.zor) zs++; if (s.bicim === 'yaz0' || s.bicim === 'bos0') y0++; }
  eq(zs, 300, 'zor: rastgelelikten bağımsız (20% düşüş zor soruya uygulanmaz)'); eq(y0, 0, 'zor: yaz0 / bos0 asla');
  ok(!sc({ n1: quit({ ds: 1 }) }).zor, 'zor: ds 1 → zor değil');
  ok(!sc({ n1: quit({ ds: undefined, lastG: 3 }) }).zor, 'zor: ds yok + son not 3 → ds 1 sayılır, zor değil');
  eq(K.dsOf(quit({ ds: undefined, lastG: 3 }).m), 1, 'dsOf: eski hafıza, son not ≥ 3 → 1');
  eq(K.dsOf(quit({ ds: undefined, lastG: 1 }).m), 0, 'dsOf: eski hafıza, son not 1 → 0');
  // ısınma / kurtarma / momentum / klavyesiz / akşam / R < 0,5 / dogrula → zor yok
  const is = K.sec({ S: yeniS({ n1: quit() }), kap: 36 }, oturum({ adim: 0 }), T, R99);
  ok(is.kaynak === 'isinma' && !is.zor, 'zor: ısınmada yok', is);
  const ku = K.sec({ S: yeniS({ n1: quit({ due: T - 4 * DAY }) }), kap: 36 }, oturum({ adim: 6, parti: true }), T, R99);
  ok(ku.kaynak === 'kurtarma' && !ku.zor && ku.b === 2 && ku.bicim === 'yaz0', 'zor: kurtarmada yok (S4: yaz0)', ku);
  const mo = sc({ n1: quit() }, { yanlisSeri: 2 });
  ok(mo.kaynak === 'momentum' && !mo.zor, 'zor: momentumda yok', mo);
  const kl = sc({ n1: quit() }, { klavyesiz: true });
  ok(kl.kaynak === 'vadeli' && !kl.zor && kl.b === 1, 'zor: klavyesiz turda yok', kl);
  const ak = K.sec({ S: yeniS({ n1: quit() }), kap: 36 }, oturum({ aksam: ['n1'] }), T, R99);
  ok(ak.kaynak === 'aksam' && !ak.zor, 'zor: akşam turunda yok', ak);
  ok(!sc({ n1: { m: h(1.8, 0.45, { pk: 0, bm: 1, ds: 2, due: T - 1000 }) } }, { kurtarma: true }).zor, 'zor: R < 0,5 → yok');
  ok(!sc({ n1: quit({ dogrula: 1 }) }).zor, 'zor: doğrulanacak (eski "biliyorum") hafızada yok');
  // kuyruk (yanlış sonrası tekrar) zor değil
  const kq = sc({ n1: quit() }, { kuyruk: [{ id: 'n1', neden: 'yanlis', at: 5, b: 1, deneme: 2 }] });
  ok(kq.kaynak === 'kuyruk' && !kq.zor, 'zor: yanlış sonrası tekrarda yok', kq);
  // turda en çok ZOR_TUR
  const gz = Array.from({ length: K.ZOR_TUR }, (_, i) => ({ id: 'x' + i, bicim: i % 2 ? 'bos' : 'cumle', tur: 'm', zor: true }));
  ok(!sc({ n1: quit() }, { gecmis: gz }).zor, `zor: turda en çok ${K.ZOR_TUR}`);
  ok(sc({ n1: quit() }, { gecmis: gz.slice(1) }).zor, 'zor: sınırın altında yine zor');
  // aynı biçim 3. kez üst üste olmaz: zor biçimi tekrara takılırsa normal merdiven
  const yy = sc({ n1: quit() }, { gecmis: [{ id: 'x', bicim: 'yaz', tur: 'm' }, { id: 'y', bicim: 'yaz', tur: 'm' }] });
  ok(!yy.zor && yy.bicim !== 'yaz', 'zor: yaz üst üste 3. kez → normal merdiven', yy);
  // oturumIsle: geçmişe zor işareti
  { const o = oz(); K.oturumIsle(o, z, { ergebnis: 'richtig' }); ok(o.gecmis[o.gecmis.length - 1].zor === true, 'oturumIsle: geçmişte zor işareti'); }
  // pk kapısı: pk 0 → en çok B2 (bm 2 olsa da), pk 1 → en çok B3
  eq(K.zorHedef(quit({ bm: 2 }), 'n1', T), 2, 'zorHedef: pk 0 → ≤ 2');
  eq(K.zorHedef(quit({ bm: 3, pk: 1 }), 'n1', T), 3, 'zorHedef: pk 1 → ≤ 3');
  ok(!sc({ n1: quit({ bm: 2, S: 5, last: T - gecen(5, 0.9) * DAY }) }).zor, 'zor: normal basamak zaten bm + 1 (kapıda) → zor değil');
  // tier-3 (ünite dışı) isim: en çok B3
  eq(K.zorHedef({ m: h(12, 0.9, { pk: 2, bm: 3, ds: 2 }) }, 'n2', T), 3, 'zorHedef: tier-3 ünite dışı → ≤ 3');
  // B4 tam cümle: bm 3, pk 2, ds 2, S 12 (S eşiği 21 tek başına engel değil)
  const b4 = { n1: { m: h(12, 0.9, { pk: 2, bm: 3, ds: 2, due: T - 1000 }) } };
  const s4 = sc(b4);
  ok(s4.zor && s4.b === 4 && s4.bicim === 'cumle', 'zor: bm 3 pk 2 ds 2 S 12 → B4 cumle', s4);
  ok(!sc({ n1: { m: h(12, 0.9, { pk: 2, bm: 3, ds: 1, due: T - 1000 }) } }).zor, 'normal seçim: S 12 → B4 değil (S eşikleri aynen)');
  K.init(Object.assign({}, ctx, { lueckeVar: () => false }));
  const s4l = sc(b4);
  ok(!(s4l.b === 4 || s4l.bicim === 'cumle'), 'zor: lueckeVar yoksa B4 yok', s4l);
  K.init(Object.assign({}, ctx, { tazeCumle: () => false }));
  ok(sc(b4).bicim !== 'cumle', 'zor: taze cümle yoksa B4 yok');
  K.init(ctx);
  // not: zor doğru → m 4; yavaş → 3; yanlış → normal
  const nz = K.notVer({ bicim: 'yaz', tip: 'dogru', zor: true, sure: 6000 });
  eq(nz.m, 4, 'notVer: zor doğru → m 4'); eq(nz.ergebnis, 'richtig', 'notVer: zor doğru richtig');
  eq(K.notVer({ bicim: 'yaz', tip: 'dogru', sure: 7000 }).m, 3, 'notVer: zor değilse 3 (> 6 sn)');
  const ny = K.notVer({ bicim: 'yaz', tip: 'dogru', zor: true, sure: 60000 });
  ok(ny.m === 3 && ny.etiketler.includes('yavaş'), 'notVer: zor ama yavaş → 3 + yavaş', ny);
  eq(K.notVer({ bicim: 'cumle', tip: 'dogru', zor: true, sure: 60000 }).m, 4, 'notVer: tam cümlede 60 sn yavaş sayılmaz');
  eq(K.notVer({ bicim: 'yaz', tip: 'yazim', zor: true }).m, 3, 'notVer: zor + yazım → normal 3 (fast)');
  eq(K.notVer({ bicim: 'yaz', tip: 'yanlis', zor: true }).m, 1, 'notVer: zor yanlış → 1');
  eq(K.notVer({ bicim: 'sec', tip: 'dogru', zor: true, sure: 3000 }).m, 3, 'notVer: seçmelide zor işareti etkisiz');
  // uygula: zor doğru → bm 2, ds 3, vade bm aralığında (14 g); yanlış → ds 0
  {
    const S = yeniS({ n1: quit() });
    K.uygula(S, 'n1', nz, T, { b: z.b });
    const m = S.items.n1.m;
    eq(m.bm, 2, 'zor doğru: bm 1 → 2'); eq(m.ds, 3, 'zor doğru: ds +1'); eq(m.lastG, 4, 'zor doğru: FSRS notu 4');
    ok(m.S > 1.8 * 2, 'zor doğru: S büyük büyür', m.S);
    ok(m.due - T <= 14 * DAY + 1, 'zor doğru: vade bm aralığıyla kırpılır (≤ 14 g)', (m.due - T) / DAY);
    eq(K.seviye(S.items.n1, 'n1'), 2, 'zor doğru: seviye 2 (Yazıyor)');
    const S2 = yeniS({ n1: quit() });
    K.uygula(S2, 'n1', K.notVer({ bicim: 'yaz', tip: 'yanlis', zor: true }), T, { b: 2 });
    eq(S2.items.n1.m.ds, 0, 'zor yanlış: ds 0'); eq(S2.items.n1.m.bm, 1, 'zor yanlış: bm değişmez');
    ok(!sc({ n1: Object.assign({}, S2.items.n1, { m: Object.assign({}, S2.items.n1.m, { due: T - 1000, last: T - 2 * DAY }) }) }).zor, 'zor yanlış: sonra zor soru yok');
    // bedava seviye yok: zor soru seçilmesi bm'yi değiştirmez
    eq(quit().m.bm, 1, 'seçim bm\'yi değiştirmez');
  }
  // ds sayacı: seçmeli doğru +1, ipuçlu doğru değişmez, sayılmadı yazmaz, eski hafıza (ds yok, son not 3) → 2
  {
    const S = yeniS({ n1: quit({ ds: undefined }) });
    K.uygula(S, 'n1', K.notVer({ bicim: 'sec', tip: 'dogru', sure: 3000 }), T, { b: 1 });
    eq(S.items.n1.m.ds, 2, 'ds: eski hafıza (son not 3) + doğru → 2');
    const S2 = yeniS({ n1: quit({ ds: 1 }) });
    K.uygula(S2, 'n1', K.notVer({ bicim: 'yaz', tip: 'dogru' }), T, { b: 2, ipucu: true });
    eq(S2.items.n1.m.ds, 1, 'ds: ipuçlu doğru değiştirmez');
    const S3 = yeniS({ n1: quit({ ds: 2 }) });
    K.uygula(S3, 'n1', K.notVer({ bicim: 'yaz', tip: 'hal' }), T, { b: 2 });
    eq(S3.items.n1.m.ds, 0, 'ds: not 2 (hâl) → 0');
    const S4 = yeniS({ n1: quit({ ds: 2, gun: K.gun4(T) }) });
    K.uygula(S4, 'n1', K.notVer({ bicim: 'yaz', tip: 'yanlis' }), T, { b: 2 });
    eq(S4.items.n1.m.ds, 2, 'ds: günde tek yazım (aynı gün ikinci cevap sayılmaz)');
  }
}

// ---------- B1 sprinti (P5): sık B1 sırası (sik / frek) ve anlam alanı kapısı (alan) ----------
{
  const nB = {
    s1: { id: 's1', art: 'die', lemma: 'Regierung', tier: 3, frek: 16, sik: true }, s2: { id: 's2', art: 'das', lemma: 'Wort', tier: 3, frek: 36, sik: true },
    s3: { id: 's3', art: 'der', lemma: 'Fall', tier: 3, frek: 9, sik: true }, r1: { id: 'r1', art: 'der', lemma: 'Abfall', tier: 3, frek: 7 },
    r2: { id: 'r2', art: 'die', lemma: 'Abbildung', tier: 2, frek: 40 },
    a1: { id: 'a1', art: 'die', lemma: 'Toleranz', tier: 3, alan: 'u4:Werte' }, a2: { id: 'a2', art: 'die', lemma: 'Fairness', tier: 3, alan: 'u4:Werte' },
    a3: { id: 'a3', art: 'die', lemma: 'Ehrlichkeit', tier: 3, alan: 'u4:Werte' }, a4: { id: 'a4', art: 'das', lemma: 'Ehrenamt', tier: 3, alan: 'u4:Hilfe' },
  };
  const vB = { vs: { id: 'vs', base: 'nennen', tier: 3, frek: 61, sik: true }, vr: { id: 'vr', base: 'verteilen', tier: 3, frek: 0 } };
  const wB = { ws: { id: 'ws', lemma: 'damit', tier: 3, frek: 41, sik: true } };
  const tOf = id => (nB[id] || vB[id] || wB[id] || { tier: 2 }).tier;
  const lem = id => (nB[id] || wB[id] || {}).lemma || (vB[id] || {}).base || id;
  const c5 = Object.assign({}, ctx, { byId: nB, vById: vB, wById: wB, tierOf: tOf, lemma: lem, trKey: id => id, konu: () => '',
    BLITZ_ORDER: ['r2', 'r1', 's1', 'ws', 's3', 's2', 'a1', 'a2', 'a3', 'a4'], VERB_ORDER: ['vr', 'vs'], uniteSira: () => ['a1'], lesenWort: () => [] });
  K.init(c5);
  const S = yeniS({ y1: { yarim: 1, m: null } });
  const ys = K.yeniSira(S);
  eq(ys.slice(0, 2).join(','), 'y1,a1', 'P5 sıra: yarım → ünite önce (sık kelimeden önce)');
  eq(ys.slice(2, 7).join(','), 'vs,ws,s2,s1,s3', 'P5 sıra: sik B1 frek azalan, isim / fiil / diğer karışık');
  ok(ys.indexOf('r1') > ys.indexOf('s3') && ys.indexOf('r2') > ys.indexOf('s3'), 'P5 sıra: sik olmayan (tier-3 ya da frek yüksek tier-2) sonra', ys);
  eq(new Set(ys).size, ys.length, 'P5 sıra: tekrar yok');
  { const S2 = yeniS({ vs: { m: { S: 3, due: T + DAY, last: T } } }); ok(!K.yeniSira(S2).includes('vs'), 'P5 sıra: öğrenilen sik kelime yok'); }
  // sik / frek alanı olmayan kayıtlar: eski sıra (Goethe sırası, tier-3 önce)
  K.init(Object.assign({}, c5, { byId: { r1: nB.r1, r2: nB.r2 }, vById: {}, wById: {}, BLITZ_ORDER: ['r2', 'r1'], VERB_ORDER: [], uniteSira: () => [] }));
  eq(K.yeniSira(yeniS({})).join(','), 'r1,r2', 'P5 sıra: sik yoksa Goethe sırası aynen');
  // anlam alanı: aynı ünite grubundan en çok 2 (bugün tanıtılanlar dahil), konusuz olsa da
  K.init(Object.assign({}, c5, { uniteSira: () => ['a1', 'a2', 'a3', 'a4'], BLITZ_ORDER: [], VERB_ORDER: [] }));
  ok(K.karismaOk('a2', ['a1']), 'P5 alan: aynı gruptan 2 olur');
  ok(!K.karismaOk('a3', ['a1', 'a2']), 'P5 alan: aynı gruptan 3. girmez');
  ok(K.karismaOk('a4', ['a1', 'a2']), 'P5 alan: başka grup girer');
  ok(K.karismaOk('s1', ['a1', 'a2']), 'P5 alan: alansız öğe kapıya takılmaz');
  { const p = K.yeniParti(yeniS({}), T, 4, { yoklamaHak: 0 }); eq(p.ids.join(','), 'a1,a2,a4', 'P5 parti: Werte kümesinden 2, sonra başka grup'); }
  { const Sb = yeniS({ a1: { tanit: T - SAAT, yeni4: K.gun4(T), m: { S: 1, due: T + DAY, last: T - SAAT } } }); eq(K.yeniParti(Sb, T, 3, { yoklamaHak: 0 }).ids.join(','), 'a2,a4', 'P5 parti: bugün tanıtılan aynı gruptan sayılır'); }
  { const Sd = yeniS({ a1: { tanit: T - 2 * DAY, m: { S: 1, due: T + DAY, last: T - 2 * DAY } } }); eq(K.yeniParti(Sd, T, 3, { yoklamaHak: 0 }).ids.join(','), 'a2,a3,a4', 'P5 parti: dünkü tanıtım bugünü kısıtlamaz'); }
  // yoklama kartı partinin başında (tanıtımlar art arda kalsın)
  K.init(Object.assign({}, c5, { uniteSira: () => [], BLITZ_ORDER: ['r1', 'n2'], VERB_ORDER: [] }));
  // 19.11: ön test her yeni kelimede (önceden yalnız A1 / uluslararası: n2); hak sınırlıysa ön test kartları önce, tanıtımlar art arda
  { const p = K.yeniParti(yeniS({}), T, 2, {}); eq(p.ids.join(',') + '|' + p.yoklama.join(','), 'r1,n2|r1,n2', '19.11 parti: her yeni kelimeye ön test'); }
  { const p = K.yeniParti(yeniS({}), T, 2, { yoklamaHak: 1 }); eq(p.ids.join(',') + '|' + p.yoklama.join(','), 'r1,n2|r1', '19.11 parti: yoklama hakkı sınırlı, yoklama kartı önce'); }
  { const p = K.yeniParti(yeniS({}), T, 2, { yoklamaHak: 0 }); eq(p.yoklama.length, 0, 'parti: klavyesiz / hak yok → ön test yok'); }
  ok(!K.yoklamaAday(yeniS({ r1: { yarim: 1, seit: T } }), 'r1'), '19.11: yarım (elle eklenen) öğe ön teste girmez');
  ok(K.YOKLAMA_TUR >= 3 && K.YOKLAMA_GUN >= 12, '19.11: ön test turda ≥ 3, günde ≥ 12');
  // kiplik edatı / bağlaç (cumleIciMi) ön teste girmez: Türkçesinden tek başına sorulmaz, tanıtımla gelir
  K.init(Object.assign({}, c5, { wById: Object.assign({}, wB, { wk: { id: 'wk', de: 'doch', kl: 'adv', tier: 3 } }), kind: id => id === 'wk' ? 'w' : c5.kind(id), uniteSira: () => [], BLITZ_ORDER: ['r1'], VERB_ORDER: [] }));
  ok(!K.yoklamaAday(yeniS({}), 'wk') && K.yoklamaAday(yeniS({}), 'r1'), '19.11: kiplik edatı ön testsiz, isim ön testli');
  // konu kapısı eskisi gibi (aynı konudan 2)
  K.init(Object.assign({}, c5, { konu: id => /^a/.test(id) ? 'gesellschaft' : '' }));
  ok(!K.karismaOk('a4', ['a1', 'a2']), 'P5: konu kapısı da geçerli');
  K.init(ctx);
}

// ---------- B1 sprinti (S3): gramer sorusu ana turda adım 5 ve 10 ----------
{
  const items = () => ({ n1: { m: h(10, 0.8, { due: T - DAY }) }, n5: { m: h(10, 0.7, { due: T - DAY }) }, v1: { m: h(10, 0.75, { due: T - DAY }) } });
  const d = (o, x) => K.sec(Object.assign({ S: yeniS(items()), kap: 36 }, x || {}), oturum(Object.assign({ parti: true, kurtarma: true }, o)), T, R99);
  const G = { tur: 'gram' }, gr = s => s.tur === 'gram';
  // varsayılan: gramVar yoksa hiçbir şey değişmez
  eq(d({ adim: 5 }).kaynak, 'vadeli', 'gram: gramVar yoksa adım 5 normal soru');
  eq(gr(d({ adim: 5, gramVar: 1 })), false, 'gram: yalnız gramVar === true');
  const g5 = d({ adim: 5, gramVar: true });
  eq(g5.tur, 'gram', 'gram: adım 5'); eq(g5.kaynak, 'gram', 'gram: kaynak gram');
  eq(gr(d({ adim: 4, gramVar: true })), false, 'gram: adım 4 yok');
  eq(gr(d({ adim: 7, gramVar: true })), true, 'gram: 5 kaçtıysa en geç 7');
  // 14.11 (D8): turda tek gramer yuvası (adım 5 … boy − 2)
  eq(gr(d({ adim: 8, gramVar: true })), true, 'gram: 5 kaçtıysa boy − 2\'ye kadar');
  eq(gr(d({ adim: 11, gramVar: true })), false, 'gram: boy − 1 yok');
  const gec = (n, gramAt) => Array.from({ length: n }, (_, i) => gramAt.includes(i) ? G : { id: 'x' + i, tur: 'm' });
  eq(gr(d({ adim: 6, gramVar: true, gecmis: gec(6, [5]) })), false, 'gram: pencerede tek soru');
  eq(gr(d({ adim: 10, gramVar: true, gecmis: gec(10, [5]) })), false, '14.11: gram turda en çok 1');
  eq(gr(d({ adim: 10, gramVar: true, gecmis: gec(10, []) })), true, 'gram: ilki kaçtıysa adım 10 yine gelir');
  eq(gr(d({ adim: 12, boy: 25, gramVar: true, gecmis: gec(12, [6, 10]) })), false, 'gram: 25\'lik turda da en çok 2');
  // istisnalar: klavyesiz, akşam, odak, momentum, sırası gelmiş kuyruk, parti önce
  eq(gr(d({ adim: 5, gramVar: true, klavyesiz: true })), false, 'gram: klavyesiz turda yok');
  eq(gr(d({ adim: 5, gramVar: true, odak: true })), false, 'gram: odak bölümünde yok');
  eq(gr(d({ adim: 5, gramVar: true, aksam: ['n1', 'n5'] })), false, 'gram: akşam turunda yok');
  eq(d({ adim: 5, gramVar: true, yanlisSeri: 2 }).kaynak, 'momentum', 'gram: art arda 2 yanlışta momentum önce');
  eq(d({ adim: 5, gramVar: true, kuyruk: [{ id: 'n5', neden: 'yanlis', at: 5, b: 1, bicim: 'sec', deneme: 2 }] }).kaynak, 'kuyruk', 'gram: sırası gelmiş tekrar önce');
  eq(gr(d({ adim: 5, gramVar: true, kuyruk: [{ id: 'n5', neden: 'yanlis', at: 7, b: 1, bicim: 'sec', deneme: 2 }] })), true, 'gram: sırası gelmemiş kuyruk beklemez');
  eq(d({ adim: 5, gramVar: true, parti: false }).tur, 'parti', 'gram: parti (adım ≤ boy − 7) önce');
  eq(gr(d({ adim: 0, gramVar: true })), false, 'gram: ısınmada yok');
  // oturumIsle: gram cevabı adıma ve geçmişe sayılır, kuyruk kurmaz, hafızaya dokunmaz
  {
    const o = oturum({ adim: 5, parti: true, kurtarma: true, gramVar: true });
    const S = yeniS(items()), once = JSON.stringify(S);
    const s = K.sec({ S, kap: 36 }, o, T, R99);
    K.oturumIsle(o, Object.assign({ id: 'g:verbstellung:3', bicim: 'gram' }, s), { ergebnis: 'falsch' }, R99);
    eq(o.adim, 6, 'gram cevabı tur adımına sayılır'); eq(o.gecmis[o.gecmis.length - 1].tur, 'gram', 'gram geçmişte');
    eq(o.kuyruk.length, 0, 'gram yanlışı kuyruk kurmaz'); eq(JSON.stringify(S), once, 'gram öğe hafızasına yazmaz');
    eq(gr(K.sec({ S, kap: 36 }, o, T, R99)), false, 'gram: cevaptan sonra aynı pencerede yok');
  }
  // tam tur (12): gramVar hep true → tam 2 gram, adım 5 ve 10'da; gramVar yokken dizi eskisiyle aynı
  const turDizi = gv => {
    const rnd = K.tohum(5), it = {};
    for (let i = 0; i < 20; i++) it['n' + (300 + i)] = { m: h(3 + i, 0.6 + i * 0.015, { due: T - DAY, pk: 1 }) };
    const S = yeniS(it), o = oturum({ boy: 12, gramVar: gv }), dz = [];
    for (let a = 0; a < 12; a++) {
      const t = T + a * 20000, s = K.sec({ S, kap: 36, donus: true }, o, t, rnd);
      if (s.tur === 'bitti') break;
      if (s.tur === 'metin') { o.metin = true; a--; continue; }
      if (s.tur === 'gram') { dz.push('gram@' + o.adim); K.oturumIsle(o, Object.assign({ id: 'g:x:1', bicim: 'gram' }, s), { ergebnis: 'richtig' }, rnd); continue; }
      K.uygula(S, s.id, K.notVer({ bicim: s.bicim, tip: 'dogru', sure: 3000 }), t, { b: s.b });
      K.oturumIsle(o, s, { ergebnis: 'richtig' }, rnd); dz.push(s.id);
    }
    return dz;
  };
  const dG = turDizi(true), d0 = turDizi(undefined);
  eq(dG.filter(x => /^gram/.test(x)).join(' '), 'gram@5', '14.11: tam tur: gram yalnız adım 5');
  eq(dG.length, 12, 'tam tur: gram tur boyuna sayılır (12 cevap)');
  eq(d0.filter(x => /^gram/.test(x)).length, 0, 'tam tur: gramVar yoksa gram yok');
}

// ---------- 27.10 denetim: gramer ve sprint cihazlar arası birleşir ----------
{
  const r = K.birlestir({ gram: { konu: {}, ghost: {} }, sprint: { hedef: '2026-11-09', acik: true } },
    { gram: { konu: { adjektiv: { karte: { S: 2, last: 5 } } }, ghost: { 'a:b': { due: 1 } }, tani: { konu: { verbstellung: { s: 'zayif', t: 9 } }, oturum: 1 } }, sprint: { hedef: '2026-11-09', acik: false, z: 7 } });
  ok(!!r.gram.konu.adjektiv, 'birleştirme: yeni cihazın boş gram\'ı uzaktaki konu kartını ezmez');
  ok(!!r.gram.ghost['a:b'] && r.gram.tani.konu.verbstellung.s === 'zayif', 'birleştirme: hayalet ve tanı ilerlemesi korunur');
  eq(r.sprint.acik, false, 'birleştirme: Ayarlar\'da kapatılmış sprint (z) yeni cihazın varsayılanıyla açılmaz');
  const r2 = K.birlestir({ gram: { konu: { adjektiv: { karte: { S: 4, last: 20 } } } } }, { gram: { konu: { adjektiv: { karte: { S: 2, last: 5 } } } } });
  eq(r2.gram.konu.adjektiv.karte.last, 20, 'birleştirme: konu başına son etkinlik kazanır');
}

// ---------- 28.10: Bilmediklerim cihazlar arası birleşir ----------
{
  const r = K.birlestir({ bilmedik: { n1: { ad: 'a', ilk: 5, son: 50, n: 2, d: 0 }, 'g:x:t': { ad: 'g', ilk: 9, son: 9, n: 1, d: 1, dt: 20 } } },
    { bilmedik: { n1: { ad: 'a', ilk: 3, son: 30, n: 1, d: 2, dt: 40 }, n2: { ad: 'b', ilk: 1, son: 1, n: 1, d: 0 } } });
  eq(Object.keys(r.bilmedik).sort().join(','), 'g:x:t,n1,n2', 'bilmedik: iki taraftaki anahtarlar birleşir');
  eq(r.bilmedik.n1.son + '/' + r.bilmedik.n1.d + '/' + r.bilmedik.n1.ilk, '50/0/3', 'bilmedik: son "bilmiyorum" kazanır, ilk en eski');
}

// ---------- 6.11 S4: seçmeli yalnız tanıtım günü / ilk kalıcı tekrar / klavyesiz; zayıflıkta yaz0; seçmeli doğrusu pk 0'da ≤ 3 gün ----------
{
  ok(K.secmeliSerbest({ m: h(1, 0.9, { reps: 1 }) }, T), 'secmeliSerbest: reps 1 (ilk kalıcı tekrar)');
  ok(!K.secmeliSerbest({ m: h(1, 0.9, { reps: 2 }) }, T), 'secmeliSerbest: reps 2 → değil');
  ok(K.secmeliSerbest({ tanit: T - SAAT, m: h(1, 0.9, { reps: 4 }) }, T), 'secmeliSerbest: bugün tanıtılan');
  ok(K.secmeliSerbest({}, T), 'secmeliSerbest: hafızasız (yeni) öğe');
  // ipuçlu biçim: yaz0; üst üste 3. yaz0 olacaksa taze cümlede bos0, yoksa null
  const ip = { m: h(12, 0.9, { pk: 0, bm: 1 }) };
  eq(K.bicimSec(ip, 2, { id: 'n1', ipuclu: true }, R99, []).bicim, 'yaz0', 'ipuçlu (S ≥ 4 olsa da) → yaz0');
  eq(K.bicimSec(ip, 2, { id: 'n1', ipuclu: true }, R99, ['yaz0', 'yaz0']).bicim, 'bos0', 'ipuçlu: yaz0 üst üste → bos0');
  K.init(Object.assign({}, ctx, { tazeCumle: () => false }));
  eq(K.bicimSec(ip, 2, { id: 'n1', ipuclu: true }, R99, ['yaz0', 'yaz0']), null, 'ipuçlu: taze cümle yoksa bos0 yok');
  K.init(ctx);
  // momentum / ısınma: yaz0
  // 14.11: güçlü öğe (S ≥ 7, R ≥ 0,85) düşürülmez; zayıf (R < 0,85) öğede yaz0
  const vS = () => yeniS({ n1: { m: h(30, 0.84, { due: T - DAY, pk: 0, bm: 1 }) }, n5: { m: h(12, 0.82, { due: T - DAY, pk: 0, bm: 1 }) } });
  const mo = K.sec({ S: vS(), kap: 36 }, oturum({ adim: 5, parti: true, kurtarma: true, yanlisSeri: 2 }), T, R99);
  ok(mo.kaynak === 'momentum' && mo.bicim === 'yaz0' && mo.b === 2, 'momentum → yaz0 (S4)', mo);
  const is = K.sec({ S: vS(), kap: 36 }, oturum({ adim: 0 }), T, R99);
  ok(is.kaynak === 'isinma' && is.bicim === 'yaz0', 'ısınma → yaz0 (S4)', is);
  // klavyesiz turda yeniden sorma seçmeli
  { const o = oturum({ adim: 4, klavyesiz: true }); K.oturumIsle(o, { tur: 'm', id: 'n1', b: 1, bicim: 'sec' }, { ergebnis: 'falsch' }, R99); eq(o.kuyruk.length, 0, '5.12: klavyesiz: yanlış sonrası yeniden sorma yok'); }
  // 14.11: deneme 2 yanlış → 3. deneme yok (aynı öğe günde ≤ 2)
  { const o = oturum({ adim: 6 }); K.oturumIsle(o, { tur: 'm', id: 'n1', b: 2, bicim: 'yaz0', deneme: 2 }, { ergebnis: 'falsch' }, R99); eq(o.kuyruk.length, 0, '14.11: deneme 2 yanlış → 3. deneme yok'); }
  { const o = oturum({ adim: 6 }); K.oturumIsle(o, { tur: 'm', id: 'n1', b: 2, bicim: 'yaz0', deneme: 3 }, { ergebnis: 'falsch' }, R99); eq(o.kuyruk.length, 0, 'deneme 3 yanlış: kuyruk biter'); }
  // kuyruktan yaz0 gelir
  { const s = K.sec({ S: vS(), kap: 36 }, oturum({ adim: 7, parti: true, kuyruk: [{ id: 'n5', neden: 'yanlis', at: 7, deneme: 2, b: 2, bicim: 'yaz0' }] }), T, R99); ok(s.kaynak === 'kuyruk' && s.bicim === 'yaz0', 'kuyruk: yaz0', s); }
  // 14.11 (D8): mini seçmeli yok, yalnız ikinci hatırlama (yaz0)
  { const o = oturum({ adim: 3 }); K.partiBasladi(o, ['n7'], R99); ok(o.kuyruk.length === 0 && o.gosterilen.n7 === 1, '5.12: parti: kuyruk sorusu yok (ilk soru başka turda)', o.kuyruk); }
  // seçmeli doğrusu: pk 0 → vade ≤ t + 3 g; pk ≥ 1 kısıtsız (bm aralığı); yazma doğrusu kısıtsız
  {
    const Sx = yeniS({ n1: { m: h(10, 0.9, { pk: 0, bm: 1, reps: 1 }) }, n5: { m: h(10, 0.9, { pk: 1, bm: 2, reps: 1 }) }, n2: { m: h(10, 0.9, { pk: 0, bm: 1, reps: 1 }) } });
    K.uygula(Sx, 'n1', K.notVer({ bicim: 'sec', tip: 'dogru', sure: 3000 }), T, { b: 1 });
    ok(Sx.items.n1.m.due - T <= K.SECMELI_VADE * DAY, 'seçmeli doğru, pk 0 → vade ≤ 3 g', (Sx.items.n1.m.due - T) / DAY);
    K.uygula(Sx, 'n5', K.notVer({ bicim: 'sec', tip: 'dogru', sure: 3000 }), T, { b: 1 });
    ok(Sx.items.n5.m.due - T > 3 * DAY, 'seçmeli doğru, pk 1 → 3 gün kısıtı yok', (Sx.items.n5.m.due - T) / DAY);
    K.uygula(Sx, 'n2', K.notVer({ bicim: 'anla', tip: 'dogru', sure: 3000 }), T, { b: 1 });
    ok(Sx.items.n2.m.due - T <= 3 * DAY, 'anla da seçmeli (≤ 3 g; B1 öğe — A1 öğe S ≥ 7 ile emekli olurdu)');
    const Sy = yeniS({ n1: { m: h(10, 0.9, { pk: 0, bm: 1 }) } });
    K.uygula(Sy, 'n1', K.notVer({ bicim: 'yaz0', tip: 'dogru' }), T, { b: 2, ipucu: true });
    ok(Sy.items.n1.m.due - T > 3 * DAY, 'yaz0 doğru: 3 gün kısıtı yok', (Sy.items.n1.m.due - T) / DAY);
  }
  // tur boyunca: seçmeli yalnız bugün tanıtılan / reps ≤ 1 öğede (klavyesiz değil)
  {
    let ihlal = 0, secSay = 0, top = 0;
    for (const seed of [1, 2, 3, 4, 5, 6]) {
      const rnd = K.tohum(seed), items = {};
      for (let i = 0; i < 25; i++) items['n' + (200 + i)] = { m: h(0.5 + i * 0.6, 0.45 + i * 0.02, { due: T - DAY, pk: i % 3, reps: 1 + (i % 4) }) };
      const S = yeniS(items), gs = {};
      for (let tur = 0; tur < 3; tur++) {
        const o = oturum({ boy: 12 });
        for (let a = 0; a < 12; a++) {
          const t = T + tur * 900000 + a * 20000, s = K.sec({ S, kap: 36, gunSay: gs }, o, t, rnd);
          if (s.tur === 'bitti') break;
          if (s.tur === 'parti') { K.partiBasladi(o, s.ids, rnd); s.ids.forEach(id => { S.items[id] = { tanit: t, yeni4: K.gun4(t), m: null }; }); a--; continue; }
          if (s.tur === 'hatirlat' || s.tur === 'iddia') { if (s.tur === 'iddia') delete S.items[s.id].iddia; a--; continue; }
          if (s.tur === 'metin') { o.metin = true; gs.metin = (gs.metin || 0) + 1; a--; continue; }
          top++;
          if (['sec', 'anla', 'metinde'].includes(s.bicim)) { secSay++; if (!K.secmeliSerbest(S.items[s.id], t)) ihlal++; }
          const dogru = rnd() < 0.7;
          const not = s.tur === 'art' ? K.notVer({ bicim: s.bicim, tip: 'flas', dogru, sure: 2000 }) : K.notVer({ bicim: s.bicim, tip: dogru ? 'dogru' : 'yanlis', sure: 3000 });
          K.uygula(S, s.id, not, t, { b: s.b });
          K.oturumIsle(o, s, not, rnd);
        }
      }
    }
    eq(ihlal, 0, `S4 tur: seçmeli yalnız tanıtım günü / ilk tekrar öğede (${secSay}/${top} seçmeli)`);
    ok(secSay > 0 && secSay < top / 2, "S4 tur: seçmeli var ama azınlık (tanıtım + ilk tekrar)", { secSay, top });
  }
}

// ---------- 6.11: metin etkinliği yalnız bm ≥ 2 ----------
{
  const its = bm => ({ n1: { m: h(10, 0.8, { due: T - DAY, bm }) }, n5: { m: h(10, 0.7, { due: T - DAY, bm }) }, v1: { m: h(10, 0.75, { due: T - DAY, bm }) } });
  const d = bm => K.sec({ S: yeniS(its(bm)), kap: 36 }, oturum({ adim: 8, parti: true, kurtarma: true }), T, R99);
  eq(d(2).tur, 'metin', 'metin: bm 2 → aday');
  ok(d(1).tur !== 'metin', 'metin: bm 1 → aday değil (yalnız seçmeli / ipuçlu kanıtı)');
  eq(d(undefined).tur, 'metin', 'metin: bm yok, pk 2 → bmBaslat 2 → aday');
  const m = K.sec({ S: yeniS(Object.assign(its(2), { n4: { m: h(10, 0.6, { due: T - DAY, bm: 1 }) } })), kap: 36 }, oturum({ adim: 8, parti: true, kurtarma: true }), T, R99);
  ok(m.tur === 'metin' && !m.adaylar.includes('n4'), 'metin: bm 1 öğe adaylardan çıkar', m);
}

// ---------- 6.11: vadeli sırası (R < 0,8 en düşük önce, sonra R azalan) ----------
{
  const items = { n1: { m: h(10, 0.95, { due: T - DAY }) }, n5: { m: h(10, 0.85, { due: T - DAY }) }, v1: { m: h(10, 0.7, { due: T - DAY }) }, v2: { m: h(10, 0.6, { due: T - DAY }) }, w2: { m: h(10, 0.78, { due: T - DAY }) } };
  const S = yeniS(items), o = oturum({ adim: 5, parti: true, kurtarma: true, boy: 30, metin: true }), sira = [];
  for (let i = 0; i < 5; i++) { const s = K.sec({ S, kap: 36, donus: true }, o, T, R99); sira.push(s.id); o.gecmis.push({ id: s.id, bicim: 'x', tur: 'm' }); }
  eq(sira.join(','), 'v2,v1,w2,n1,n5', 'vadeli sırası: R < 0,8 artan (v2 .6, v1 .7, w2 .78), sonra R azalan (n1 .95, n5 .85)');
}

// ---------- 14.11: ses yuvası kaldırıldı (6.11 S1; Tuna: "dinleme aşırı zor") ----------
{
  const items = () => ({ n1: { m: h(10, 0.8, { due: T - DAY }) }, n5: { m: h(10, 0.7, { due: T - DAY }) }, v1: { m: h(10, 0.75, { due: T - DAY }) } });
  const d = (o, t) => K.sec({ S: yeniS(items()), kap: 36 }, oturum(Object.assign({ parti: true, kurtarma: true }, o)), t || T, R99);
  eq(K.SES_ADIM, undefined, 'SES_ADIM yok');
  for (let a = 3; a <= 11; a++) { const s = d({ adim: a, sesVar: true }); ok(s.tur !== 'ses', `ses yok (adım ${a}, eski sesVar: true)`, s); }
  ok(d({ adim: 4, sesVar: true }).tur === 'm', 'ses: adım 4 normal soru');
  // tam tur: gramVar (+ eski sesVar) → yalnız gram 5 / 10; 12 cevap
  {
    const rnd = K.tohum(5), it = {};
    for (let i = 0; i < 20; i++) it['n' + (300 + i)] = { m: h(3 + i, 0.6 + i * 0.015, { due: T - DAY, pk: 1 }) };
    const S = yeniS(it), o = oturum({ boy: 12, gramVar: true, sesVar: true }), dz = [];
    for (let a = 0; a < 12; a++) {
      const t = T + a * 20000, s = K.sec({ S, kap: 36, donus: true }, o, t, rnd);
      if (s.tur === 'bitti') break;
      if (s.tur === 'metin') { ok(!s.diktat, 'metin etkinliğinde dikte yok', s); o.metin = true; a--; continue; }
      if (s.tur === 'gram' || s.tur === 'ses') { dz.push(s.tur + '@' + o.adim); K.oturumIsle(o, s, { ergebnis: 'richtig' }, rnd); continue; }
      K.uygula(S, s.id, s.tur === 'art' ? K.notVer({ bicim: s.bicim, tip: 'flas', dogru: true, sure: 2000 }) : K.notVer({ bicim: s.bicim, tip: 'dogru', sure: 3000 }), t, { b: s.b });
      K.oturumIsle(o, s, { ergebnis: 'richtig' }, rnd); dz.push(s.id);
    }
    eq(dz.filter(x => /@/.test(x)).join(' '), 'gram@5', 'tam tur: gram 5 (14.11: turda 1), ses yok');
    eq(dz.length, 12, 'tam tur: 12 cevap');
  }
}

// ---------- 14.11: oturum kuyruğu (artset dahil) ısınma / zayıf çekirdek / birikme / vadeliden önce ----------
{
  const cok = {}; for (let i = 0; i < 40; i++) cok['w' + (100 + i)] = { m: h(2, 0.72, { due: T - 2 * DAY, lapses: 3, D: 8, bm: 1, pk: 0 }) };   // birikme + zayıf çekirdek
  cok.n1 = { m: h(10, 0.97, { due: T - DAY }), art: h(5, 0.7, { due: T - DAY }) };
  const ky = () => [{ id: 'n1', neden: 'artset', at: 2, b: 0, bicim: 'artikel', kural: 'ion' }, { id: 'w101', neden: 'ayir', at: 3, b: 0, bicim: 'ayir', diger: 'w102' }];
  for (const a of [0, 1]) {
    const o = oturum({ adim: 2, kuyruk: ky(), gecmis: a ? [{ id: 'x', tur: 'art' }, { id: 'y', tur: 'art' }] : [] });
    const s = K.sec({ S: yeniS(Object.assign({}, cok)), kap: 30 }, o, T, R99);
    ok(s.kaynak === 'kuyruk' && s.neden === 'artset' && s.tur === 'art' && !s.yenidenTanit, `artset kuyruğu önce (ısınma / zayıf çekirdek / birikme${a ? ', ART_TUR dolu' : ''})`, s);
  }
  // 15.11 (E11): artset turdaki artikel sınırına sayılır: turda 3 artikel olduysa bekleyen artset atılır
  { const o3 = oturum({ adim: 3, kuyruk: ky(), gecmis: [{ id: 'x', tur: 'art' }, { id: 'y', tur: 'art' }, { id: 'z', tur: 'art' }] });
    const s3 = K.sec({ S: yeniS(Object.assign({}, cok)), kap: 30 }, o3, T, R99);
    ok(s3.neden === 'ayir' && !o3.kuyruk.some(k => k.neden === 'artset'), 'E11: turda 3 artikel → artset atılır', s3); }
  const o = oturum({ adim: 3, kuyruk: ky().slice(1), gecmis: [{ id: 'n1', tur: 'art' }, { id: 'x', tur: 'm' }, { id: 'y', tur: 'm' }] });
  const s = K.sec({ S: yeniS(Object.assign({}, cok)), kap: 30 }, o, T, R99);
  ok(s.kaynak === 'kuyruk' && s.neden === 'ayir' && s.bicim === 'ayir', 'ayır kuyruğu sırası gelince önce', s);
}

// ---------- 6.11 S3: artOb (artikel öbek içinde) ----------
{
  const art = (lapses, extra) => Object.assign({ n2: { m: h(10, 0.97, { due: T + 9 * DAY }), art: h(5, 0.7, { due: T - DAY, lapses }) } }, extra || {});
  const d = (lapses, rnd, o) => K.sec({ S: yeniS(art(lapses)), kap: 36, donus: true }, oturum(Object.assign({ adim: 5, parti: true, kurtarma: true }, o)), T, rnd || R99);
  let ob3 = 0, ob0 = 0, obK = 0;
  const ra = K.tohum(17);   // tek akış (K.tohum(i)'nin ilk değeri küçük i'de hep ≈ 0,24)
  for (let i = 0; i < 400; i++) {
    if (d(3, ra).bicim === 'artOb') ob3++;
    if (d(0, ra).bicim === 'artOb') ob0++;
    if (d(5, ra, { klavyesiz: true }).bicim === 'artOb') obK++;
  }
  eq(ob3, 400, 'artOb: art.lapses ≥ 3 → her zaman');
  yakin(ob0 / 400, 0.5, 0.08, 'artOb: lapses < 3 → %50');
  eq(obK, 0, 'artOb: klavyesiz turda yok (flaş)');
  const s = d(3);
  ok(s.tur === 'art' && s.b === 0 && s.id === 'n2' && s.bicim === 'artOb', 'artOb: tur art, b 0', s);
  eq(d(0, () => 0.9).bicim, 'artikel', 'artOb: rnd ≥ 0,5 → flaş');
  K.init(Object.assign({}, ctx, { artObVar: () => false })); eq(d(4).bicim, 'artikel', 'artOb: artObVar false → flaş'); K.init(ctx);
  eq(K.sec({ S: yeniS(art(4)), kap: 36, donus: true }, oturum({ adim: 5, parti: true, kurtarma: true, gecmis: [{ id: 'x', tur: 'art' }, { id: 'y', tur: 'art' }, { id: 'z', tur: 'art' }] }), T, R99).tur, 'bitti', 'artOb da artikel sınırına (turda 3) sayılır');
  // not: yalnız art hafızası, ofset 0; yavaşlık 15 sn
  const nd = K.notVer({ bicim: 'artOb', tip: 'flas', dogru: true, sure: 9000 });
  ok(nd.m === null && nd.a === 3 && nd.ca === 0 && nd.ergebnis === 'richtig' && !nd.etiketler.length, 'notVer artOb doğru: a 3, ca 0 (9 sn yavaş değil)', nd);
  const ny = K.notVer({ bicim: 'artOb', tip: 'flas', dogru: true, sure: 16000 });
  ok(ny.a === 3 && Math.abs(ny.ca - K.KISMI) < 1e-9 && ny.etiketler.includes('yavaş'), 'notVer artOb > 15 sn: yavaş', ny);
  const nf = K.notVer({ bicim: 'artOb', tip: 'flas', dogru: false, sure: 3000 });
  ok(nf.a === 1 && nf.ergebnis === 'falsch' && nf.m === null, 'notVer artOb yanlış: a 1', nf);
  eq(K.OFS.artOb, 0, 'OFS.artOb 0'); eq(K.eskiTur('n2', 'artOb'), 'art', 'eskiTur artOb → art');
  const Sx = yeniS(art(3)), m0 = JSON.stringify(Sx.items.n2.m);
  const out = K.uygula(Sx, 'n2', K.notVer({ bicim: 'artOb', tip: 'flas', dogru: true, sure: 3000 }), T);
  ok(out.a && out.a.yazildi && JSON.stringify(Sx.items.n2.m) === m0, 'uygula artOb: yalnız art hafızası', out);
}

// ---------- 6.11 S3: kalip (edatlı / hâl isteyen fiil, b 2'de %50) ----------
{
  ok(K.edatliObj([{ p: 'von', k: 'D' }]), 'edatliObj: edatlı');
  ok(K.edatliObj([{ k: 'D' }]), 'edatliObj: yalnız Dativ (helfen)');
  ok(!K.edatliObj([{ k: 'D' }, { k: 'A' }]), 'edatliObj: Dativ + Akkusativ (bringen) değil');
  ok(!K.edatliObj([{ k: 'A' }]) && !K.edatliObj([]) && !K.edatliObj(undefined), 'edatliObj: Akkusativ / boş değil');
  ok(K.edatliObj([{ k: 'A' }, { p: 'auf', k: 'A' }]), 'edatliObj: A + edatlı');
  const vB = Object.assign({}, vById, { v2: { id: 'v2', base: 'warten', tier: 2, obj: [{ p: 'auf', k: 'A' }] } });
  K.init(Object.assign({}, ctx, { vById: vB }));
  ok(K.ctx.edatliFiil('v2') && !K.ctx.edatliFiil('v1'), 'edatliFiil varsayılanı vById obj\'dan');
  const it = S => ({ m: h(S, 0.9) });
  const say = (id, it_, bag, N) => { const r = K.tohum(9), c = {}; for (let i = 0; i < N; i++) { const x = K.bicimSec(it_, 2, Object.assign({ id }, bag), r, []); c[x.bicim] = (c[x.bicim] || 0) + 1; } return c; };
  const k2 = say('v2', it(5), {}, 2000);
  yakin((k2.kalip || 0) / 2000, 0.5, 0.04, 'kalip: edatlı fiil b 2 → %50'); ok(k2.yaz > 0, 'kalip: kalanı yaz');
  eq(say('v1', it(5), {}, 500).kalip, undefined, 'kalip: edatsız fiilde yok');
  eq(say('v2', it(5), { ipuclu: true }, 500).kalip, undefined, 'kalip: ipuçlu (zayıflık) yaz0\'da yok');
  eq(K.bicimSec(it(5), 3, { id: 'v2' }, () => 0.1, []).bicim, 'bos', 'kalip: yalnız b 2');
  eq(K.bicimSec(it(5), 2, { id: 'v2' }, () => 0.1, ['kalip', 'kalip']).bicim, 'yaz', 'kalip: üst üste 3. kez olmaz');
  K.init(Object.assign({}, ctx, { vById: vB, edatliFiil: () => false }));
  eq(say('v2', it(5), {}, 300).kalip, undefined, 'kalip: uygulamanın edatliFiil yüklemi önce gelir');
  K.init(ctx);
  // not yazma gibi: kalip pk sayar, eskiTur abr
  const nk = K.notVer({ bicim: 'kalip', tip: 'edat' });
  ok(nk.m === 1 && nk.ergebnis === 'falsch' && nk.etiketler[0] === 'edat', 'notVer kalip: edat yanlış → 1', nk);
  eq(K.notVer({ bicim: 'kalip', tip: 'hal' }).m, 2, 'notVer kalip: hâl → 2');
  eq(K.notVer({ bicim: 'kalip', tip: 'dogru' }).c, 0, 'notVer kalip: ofset 0');
  ok(K.PK_BICIM.has('kalip'), 'kalip pk sayan biçim');
  const Sk = yeniS({ v3: { m: h(5, 0.85, { pk: 0, bm: 1 }) } });
  K.uygula(Sk, 'v3', K.notVer({ bicim: 'kalip', tip: 'dogru' }), T, { b: 2 });
  ok(Sk.items.v3.m.pk === 1 && Sk.items.v3.m.bm === 2, 'kalip doğru: pk +1, bm 2 (B1 fiil; A2 fiil emekli olurdu)', Sk.items.v3.m);
  eq(K.eskiTur('v2', 'kalip'), 'abr', 'eskiTur kalip → abr');
}

// ---------- 6.11 denetim: kontext / hoer / konus birleşir; artikel kuyruğu 'art' ----------
{
  const r = K.birlestir({ kontext: { n1: [{ s: 'A', t: 5 }, 'B'] }, hoer: { ch: { d: 3, y: 1, t: 9 } }, konus: { son: { x: 1 } } },
    { kontext: { n1: [{ s: 'C', t: 7 }], n2: [{ s: 'D', t: 1 }] }, hoer: { ch: { d: 1, y: 4, t: 2 }, er: { d: 2, y: 0 } }, konus: { son: { y: 2 } } });
  eq(r.kontext.n1.map(e => e.s).join(','), 'A,C,B', 'birleştirme: cümle geçmişi öğe başına birleşir (zaman sırası; eski düz metin KX_ESKI)');
  eq(!!r.kontext.n2, true, 'birleştirme: uzaktaki cümle geçmişi kalır');
  eq([r.hoer.ch.d, r.hoer.ch.y, !!r.hoer.er].join(), '3,4,true', 'birleştirme: duy-seç sayaçları kontrast başına büyük olan');
  eq(Object.keys(r.konus.son).sort().join(), 'x,y', 'birleştirme: eski konuşma kaydı (S.konus, 7.11 kaldırıldı) hatasız taşınır');
}

// ---------- 8.11 düzeltmeleri (7.11 denetimi) ----------
// cümle geçmişi: eski t 0 / düz metin kayıtlar KX_ESKI sayılır; iki eski görülme bire inmez; kontextOnar idempotent
{
  const X = K.KX_ESKI, cumle = 'Die Abendzeitung hat einen Bericht über den Unfall gebracht.';
  const r = K.birlestir({ kontext: { v157: [{ s: cumle, t: 0 }, { s: cumle, t: X + 20 * DAY }] } }, { kontext: { v157: [{ s: cumle, t: 0 }], n9: ['Eski.', 'Eski.'] } });
  eq(r.kontext.v157.map(e => e.t === X ? 'E' : 'Y').join(''), 'EY', 'kontext: t 0 → KX_ESKI, iki taraftaki aynı eski kayıt bir kez', r.kontext.v157);
  eq(r.kontext.n9.length, 2, 'kontext: tek taraftaki iki eski düz metin iki görülme kalır');
  ok(r.kontext.n9.every(e => e.t === X), 'kontext: uzaktaki eski düz metin de KX_ESKI');
  const S = { kontext: { a: [{ s: 'x', t: 0 }, 'y', { s: 'z', t: X + 5 }], b: [{ s: 'q', t: X + 1 }] } };
  eq(K.kontextOnar(S), 1, 'kontextOnar: yalnız eski kayıtlı öğe değişir');
  eq(S.kontext.a.map(e => e.t === X ? 'E' : e.t).join(), 'E,E,' + (X + 5), 'kontextOnar: t 0 ve düz metin KX_ESKI, yenisi aynen');
  eq(K.kontextOnar(S), 0, 'kontextOnar: idempotent');
}
// gramer hayaleti: çözülmüş (silinmiş) hayalet öbür cihazın eski kopyasından geri gelmez; yeni hata korunur
{
  const t0 = T, hay = (due, adim) => ({ adim, due, q: 0, son: 3, dogru: 1, deneme: 0 });
  // A: hayalet (adım 2, t0'da güncellendi) iki doğruyla t0 + 2 gün çözüldü (teil son = t0 + 2 g, anahtar silindi); B'de eski kopya
  const A = { gram: { konu: { vergleich: { teil: { satz: { d: 3, y: 1, son: t0 + 2 * DAY } } } }, ghost: {} } };
  const B = { gram: { konu: { vergleich: { teil: { satz: { d: 2, y: 1, son: t0 - 60000 } } } }, ghost: { 'vergleich:satz': hay(t0 + DAY, 2) } } };
  ok(!K.birlestir(A, B).gram.ghost['vergleich:satz'], 'hayalet: A\'da çözülmüş, B\'den gelen eski kopya dirilmez');
  ok(!K.birlestir(B, A).gram.ghost['vergleich:satz'], 'hayalet: B yerelken de (A uzak) çözülmüş hayalet düşer');
  // B'de hayalet A'nın son cevabından SONRA (yeni hata) açıldıysa korunur
  const B2 = { gram: { konu: {}, ghost: { 'vergleich:satz': hay(t0 + 3 * DAY + 5 * 60000, 1) } } };
  ok(!!K.birlestir(A, B2).gram.ghost['vergleich:satz'], 'hayalet: öbür cihazda sonradan açılan hayalet korunur');
  // iki tarafta: son güncellenen kazanır
  const x = K.birlestir({ gram: { ghost: { 'k:t': hay(t0 + DAY, 2) } } }, { gram: { ghost: { 'k:t': hay(t0 + 3 * DAY + DAY, 3) } } }).gram.ghost['k:t'];
  eq(x.adim, 3, 'hayalet: iki tarafta varsa son güncellenen');
}
// Bilmediklerim: sonradan gelen yanlış (y) d'yi sıfırlar ve birleştirmede kazanır
{
  const r = K.birlestir({ bilmedik: { n1: { ad: 'a', ilk: 5, son: 30, n: 1, d: 0, dt: 0, y: 60 } } }, { bilmedik: { n1: { ad: 'a', ilk: 5, son: 30, n: 1, d: 2, dt: 50 } } });
  eq(r.bilmedik.n1.d, 0, 'bilmedik: sonraki yanlış (y) eski "artık biliyorsun"u ezer');
  const r2 = K.birlestir({ bilmedik: { n1: { ad: 'a', ilk: 5, son: 30, n: 1, d: 2, dt: 50 } } }, { bilmedik: { n1: { ad: 'a', ilk: 5, son: 30, n: 1, d: 0, y: 60 } } });
  eq(r2.bilmedik.n1.d, 0, 'bilmedik: uzaktaki yanlış da kazanır');
}
// yoklama: bm 2 (B2 ipucusuz yazma); bos0 (ipuçlu) bm'yi yükseltmez; bm sorulan biçimin basamağını aşmaz
{
  const S = yeniS({ n7: { seit: T, tanit: T } });
  K.uygula(S, 'n7', K.notVer({ bicim: 'yoklama', tip: 'yoklama', artikel: { sinandi: true, dogru: true } }), T, {});
  eq(S.items.n7.m.bm, 2, 'yoklama doğru → bm 2');
  eq(K.basamak(S.items.n7, { id: 'n7', t: T + 8 * DAY }, R99).b >= 2, true, 'yoklamadan sonra seçmeliye düşmez');
  const S2 = yeniS({ n1: { m: h(8, 0.85, { pk: 1, bm: 2, D: 8 }) } });
  K.uygula(S2, 'n1', K.notVer({ bicim: 'bos0', tip: 'dogru' }), T, { b: 3 });
  eq(S2.items.n1.m.bm, 2, 'bos0 doğru (ipuçlu) → bm yükselmez');
  const S3 = yeniS({ n1: { m: h(8, 0.85, { pk: 1, bm: 2, D: 8 }) } });
  K.uygula(S3, 'n1', K.notVer({ bicim: 'bos', tip: 'dogru' }), T, { b: 3 });
  eq(S3.items.n1.m.bm, 3, 'bos doğru (ipucusuz) → bm 3');
  const S4 = yeniS({ n1: { m: h(8, 0.85, { pk: 1, bm: 2, D: 8 }) } });
  K.uygula(S4, 'n1', K.notVer({ bicim: 'yaz', tip: 'dogru' }), T, { b: 4 });
  eq(S4.items.n1.m.bm, 2, 'seçim B4 ama soru yazmaya düştü → bm en çok 2');
}
// akşam: yalnız artikeli bugün yanlış öğede anlam hafızası yeniden yazılmaz (artikel yazılır); log'dan bildirilen
// anlam hatasında doğru akşam cevabı uzun aralığı yarın 04:00'e çekmez; akşam cevabı yanlışsa çeker
{
  const sabah = new Date(2026, 9, 15, 8, 0).getTime(), aksam = new Date(2026, 9, 15, 18, 30).getTime();
  const S = yeniS({ n1: { m: h(50, 0.9, { pk: 2, bm: 4 }), art: h(10, 0.9) }, n2: { m: h(50, 0.9, { pk: 2, bm: 4 }), art: h(10, 0.9) } });
  const yazA = (ok_, art) => K.notVer({ bicim: 'cumle', tip: ok_ ? 'dogru' : 'cumleYanlis', artikel: art });
  K.uygula(S, 'n1', K.notVer({ bicim: 'yaz', tip: 'dogru', artikel: { sinandi: true, dogru: false, verilen: 'der', dogrusu: 'die' } }), sabah);
  const m1 = Object.assign({}, S.items.n1.m);
  ok(K.aksamHakki(S, 'n1', aksam, {}, 'art') && !K.aksamHakki(S, 'n1', aksam, {}, 'm'), 'aksamHakki: artikel yanlışı yalnız artikel istisnası');
  const r = K.uygula(S, 'n1', K.notVer({ bicim: 'yaz', tip: 'dogru', artikel: { sinandi: true, dogru: true } }), aksam, { aksam: true });
  ok(!r.m.yazildi && S.items.n1.m.S === m1.S, 'akşam: yalnız artikel hatası → anlam hafızası yeniden yazılmaz', r);
  ok(r.a.yazildi && r.a.aksam, 'akşam: artikel hafızası istisnayla yazılır', r);
  // n2: sabah tam cümle doğru (uzun vade), sonra yalnız log'da anlam hatası; akşam doğru → yazılır ama vade uzun kalır
  K.uygula(S, 'n2', yazA(true), sabah);
  const r2 = K.uygula(S, 'n2', yazA(true), aksam, { aksam: true, aksamYanlis: true });
  ok(r2.m.yazildi && S.items.n2.m.due > K.ertesiGun4(aksam) + 5 * DAY, 'akşam: log\'daki hata + doğru akşam cevabı → vade yarına çekilmez', (S.items.n2.m.due - aksam) / DAY);
  const S5 = yeniS({ n2: { m: h(50, 0.9, { pk: 2, bm: 4 }) } });
  K.uygula(S5, 'n2', yazA(true), sabah);
  K.uygula(S5, 'n2', yazA(false), aksam, { aksam: true, aksamYanlis: true });
  ok(S5.items.n2.m.due <= K.ertesiGun4(aksam), 'akşam: akşam cevabı yanlış → vade en geç yarın 04:00');
}
// Zayıflar turunda zor soru yok; düzenli fiilin kökü sorulmaz
{
  const quit = x => ({ m: h(1.8, 0.9, Object.assign({ pk: 0, bm: 1, ds: 2, b: 1, due: T - 1000 }, x || {})) });
  const o = x => oturum(Object.assign({ adim: 5, parti: true, kurtarma: true }, x || {}));
  ok(K.sec({ S: yeniS({ n1: quit() }), kap: 36 }, o(), T, R99).zor, 'zor: normal turda var');
  ok(!K.sec({ S: yeniS({ n1: quit() }), kap: 36 }, o({ zayif: true, odak: true }), T, R99).zor, 'zor: Zayıflar turunda yok');
  K.init(Object.assign({}, ctx, { duzenli: id => id === 'v1' }));
  const kokS = () => yeniS({ v1: { m: h(10, 0.97, { due: T + 9 * DAY }) } }, { kok: { fahren: Object.assign(h(5, 0.8, { due: T - DAY }), { ornek: 'v1' }) } });
  ok(K.sec({ S: kokS(), kap: 36, donus: true }, oturum({ adim: 5, parti: true, kurtarma: true }), T, R99).tur !== 'kok', 'kök: düzenli fiilde vadeli kök sorulmaz');
  const yk = yeniS({ v1: { m: h(3, 0.97, { due: T + 9 * DAY }) } }, { kok: { fahren: { ornek: 'v1', yeni: 1 } } });
  ok(K.sec({ S: yk, kap: 36, donus: true }, oturum({ adim: 5, parti: true }), T, R99).kaynak !== 'yeniKok', 'kök: düzenli fiilde yeni kök açılmaz');
  K.init(ctx);
}

// ---------- 12.11: seviye atlama (vadeli sıra dönüşümü, güçlü öğede ısınma, birikmede sabit yük, zayıf çekirdek, B3 yolu) ----------
{
  // 1) vadeli sırası: zayıf (R < 0,8) vadeli anlam yuvalarının en çok 1/3'ü; 1., 4., 7. yuva zayıf önce, kalanlar R azalan
  const items = { n1: { m: h(10, 0.95, { due: T - 1000 }) }, n5: { m: h(10, 0.85, { due: T - 1000 }) }, v1: { m: h(10, 0.7, { due: T - 1000 }) }, v2: { m: h(10, 0.6, { due: T - 1000 }) }, w2: { m: h(10, 0.78, { due: T - 1000 }) } };
  const S = yeniS(items), o = oturum({ adim: 5, parti: true, kurtarma: true, boy: 30, metin: true }), sira = [];
  for (let i = 0; i < 5; i++) { const s = K.sec({ S, kap: 36, donus: true }, o, T, R99); sira.push(s.id); K.oturumIsle(o, s, { ergebnis: 'richtig' }, R99); }
  eq(sira.join(','), 'v2,n1,n5,v1,w2', 'vadeli dönüşüm: zayıf (v2 .6) → güçlü R azalan (n1 .95, n5 .85) → zayıf (v1 .7) → güçlü yoksa zayıf (w2)');
  ok(o.gecmis.filter(x => x.vk === 'z').length === 3 && o.gecmis.filter(x => x.vk === 'g').length === 2, 'oturumIsle: vadeli yuvalar vk z / g', o.gecmis);
  // güçlü havuz boşsa zayıf
  const yalnizZ = yeniS({ v1: { m: h(10, 0.7, { due: T - 1000 }) }, v2: { m: h(10, 0.6, { due: T - 1000 }) } });
  const oz = oturum({ adim: 5, parti: true, kurtarma: true, metin: true, gecmis: [{ id: 'x', tur: 'm', vk: 'z' }] });
  eq(K.sec({ S: yalnizZ, kap: 36, donus: true }, oz, T, R99).id, 'v2', 'dönüşüm: güçlü yoksa zayıf yine gelir');
  eq(K.ZAYIF_PAY, 3, 'ZAYIF_PAY = 3');
  // kurtarma yuvası vk sayılmaz
  { const o2 = oturum({ adim: 6 }); K.oturumIsle(o2, { tur: 'm', id: 'v1', kaynak: 'kurtarma', bicim: 'yaz0', R: 0.5 }, { ergebnis: 'richtig' }, R99); ok(!o2.gecmis[0].vk, 'kurtarma vk sayılmaz'); }
}
{
  // 2) ısınma / momentum: güçlü öğe (14.11: S ≥ 7, R ≥ 0,85; bm şartı yok) düşürülmez, ipuçlu olmaz; zor soru kapısı geçerli
  const guc = x => ({ m: h(30, 0.95, Object.assign({ bm: 2, pk: 2, ds: 1 }, x || {})) });
  const bsI = (it, bag) => K.basamak(it, Object.assign({ id: 'n1', t: T }, bag), R99);
  const bi = bsI(guc(), { isinma: true });
  ok(bi.b === 3 && !bi.ipuclu, 'ısınma: güçlü öğe (S 30, bm 2, R .95) → B3 ipucusuz (bm + 1)', bi);
  const bm_ = bsI(guc(), { momentum: true });
  ok(bm_.b === 3 && !bm_.ipuclu, 'momentum: güçlü öğe → B3 ipucusuz', bm_);
  ok(K.gucluMu(guc().m, 0.95) && K.gucluMu(guc({ bm: 1 }).m, 0.95) && !K.gucluMu(guc({ S: 6 }).m, 0.95) && K.gucluMu(guc().m, 0.86) && !K.gucluMu(guc().m, 0.84), 'gucluMu (14.11): S ≥ 7, R ≥ 0,85, bm şartı yok');
  ok(!bsI(guc({ bm: 1 }), { isinma: true }).ipuclu, '14.11: ısınma: bm 1 güçlü öğe de ipucusuz');
  ok(bsI({ m: h(30, 0.84, { bm: 1, pk: 0 }) }, { isinma: true }).ipuclu, 'ısınma: R < 0,85 → ipuçlu (kanıtsız)');
  ok(!bsI({ m: h(30, 0.84, { bm: 2, pk: 2 }) }, { isinma: true }).ipuclu, '15.11 (E5): ısınma: R < 0,85 kanıtlı öğe ipucusuz');
  // zor soru: ds ≥ 2 güçlü öğe ısınmada zor (zorOk verilirse), zorOk yoksa yok
  const z = bsI(guc({ ds: 2, bm: 3, S: 8, last: T - gecen(8, 0.95) * DAY }), { isinma: true, zorOk: true });
  ok(z.zor && z.b === 4, 'ısınma: güçlü öğede zor soru kapısı (ds 2, bm 3, S 8 → B4 zor)', z);
  ok(!bsI(guc({ ds: 2, bm: 3, S: 8, last: T - gecen(8, 0.95) * DAY }), { isinma: true }).zor, 'ısınma: zorOk yoksa zor yok');
  ok(!bsI(guc({ ds: 2, bm: 1 }), { isinma: true, zorOk: true }).zor, 'ısınma: zayıf öğede zor yok');
  // sec: güçlü öğe ısınmada ipucusuz biçim
  const is = K.sec({ S: yeniS({ n1: { m: h(20, 0.95, { bm: 2, pk: 2, ds: 1, due: T - 1000 }) } }), kap: 36 }, oturum({ adim: 0 }), T, R99);
  ok(is.kaynak === 'isinma' && ['bos', 'cumle', 'yaz'].includes(is.bicim), 'sec ısınma: güçlü öğe ipucusuz', is);
  // 14.11 (D4): S ≥ 30 öğe ısınmaya girmez (normal vadeli olarak gelir)
  const is30 = K.sec({ S: yeniS({ n1: guc({ due: T - 1000 }) }), kap: 36 }, oturum({ adim: 0 }), T, R99);
  ok(is30.kaynak === 'vadeli', '14.11: S 30 öğe ısınmada değil', is30);
  // bm yine yalnız ipucusuz, tam doğru, itirazsız cevapla
  const S2 = yeniS({ n1: guc() });
  K.uygula(S2, 'n1', K.notVer({ bicim: 'bos', tip: 'yazim' }), T, { b: 3 });
  eq(S2.items.n1.m.bm, 2, 'güçlü öğe: bos yazım hatası (fast) → bm yükselmez');
  const S3 = yeniS({ n1: guc({ lapses: 2 }) });
  K.uygula(S3, 'n1', K.notVer({ bicim: 'bos', tip: 'dogru' }), T, { b: 3 });
  eq(S3.items.n1.m.bm, 3, 'güçlü öğe (lapses 2): bos doğru → bm 3');
  // 14.11 (D4): S ≥ 30 ve lapses ≤ 1 → ipucusuz tam doğruda en üst basamak (60 g); ipuçlu doğruda değil
  const S5 = yeniS({ n1: guc() });
  K.uygula(S5, 'n1', K.notVer({ bicim: 'bos', tip: 'dogru' }), T, { b: 3 });
  ok(S5.items.n1.m.bm === 4 && S5.items.n1.m.due - T > 30 * DAY, '14.11: S ≥ 30, lapses 0: bos doğru → en üst basamak, aralık > 30 g', S5.items.n1.m);
  const S6 = yeniS({ n1: guc() });
  K.uygula(S6, 'n1', K.notVer({ bicim: 'bos0', tip: 'dogru' }), T, { b: 3, ipucu: true });
  eq(S6.items.n1.m.bm, 2, '14.11: S ≥ 30 ama ipuçlu → bm değişmez (bedava seviye yok)');
}
{
  // 3) birikme (kota: dünden kalan vadeli > kapasite): gramer turda 1, o.yukKis (uygulama: ayır yok); 14.11: ses yuvası kaldırıldı
  const cok = {}; for (let i = 0; i < 40; i++) cok['w' + (100 + i)] = { m: h(10, 0.85, { due: T - 2 * DAY }) };
  const Sb = () => yeniS(Object.assign({}, cok));
  const db = (o, t) => K.sec({ S: Sb(), kap: 30 }, oturum(Object.assign({ parti: true, kurtarma: true, metin: true }, o)), t || T, R99);
  const o0 = oturum({ adim: 1, parti: true }); K.sec({ S: Sb(), kap: 30 }, o0, T, R99);
  ok(o0.yukKis === true, 'birikme 40 > kap 24 → o.yukKis', o0.yukKis);
  const o1 = oturum({ adim: 1, parti: true }); K.sec({ S: yeniS({ n1: { m: h(10, 0.85, { due: T - 2 * DAY }) } }), kap: 30 }, o1, T, R99);
  ok(o1.yukKis === false, 'birikme yok → o.yukKis false');
  ok(K.yukKisMi({ birikme: 25, kap: 24 }) && !K.yukKisMi({ birikme: 24, kap: 24 }), 'yukKisMi: birikme > kap');
  const G = { tur: 'gram', a: 5 }, gec = (n, at, x) => Array.from({ length: n }, (_, i) => at.includes(i) ? Object.assign({}, x || G, { a: i }) : { id: 'x' + i, tur: 'm' });
  eq(db({ adim: 5, gramVar: true }).tur, 'gram', 'birikme: gramer adım 5');
  eq(db({ adim: 10, gramVar: true, gecmis: gec(10, [5]) }).tur === 'gram', false, 'birikme: ikinci gramer yok');
  eq(db({ adim: 8, gramVar: true, gecmis: gec(8, []) }).tur, 'gram', 'birikme: tek yuva kaçmaz (parti / kuyruk 5–7\'yi geçtiyse 8)');
  eq(db({ adim: 11, gramVar: true, gecmis: gec(11, []) }).tur === 'gram', false, 'birikme: boy − 2\'den sonra yok');
  // 14.11: birikmede de ses yuvası yok (dinleme kaldırıldı)
  ok([4, 7, 9].every(a => db({ adim: a, sesVar: true, gecmis: gec(a, []) }).tur !== 'ses'), 'birikme: ses yuvası yok');
  ok(K.gramPencere({ adim: 8, yukKis: true }) && K.gramPencere({ adim: 8 }) && K.gramPencere({ adim: 10 }) && !K.gramPencere({ adim: 11, boy: 12, yukKis: true }) && !K.gramPencere({ adim: 4 }), 'gramPencere: 5 … boy − 2 (14.11: birikmesiz de tek yuva)');
}
{
  // 4) zayıf çekirdek: lapses ≥ 3 ya da D ≥ 9 (S < 7, R < 0,8) vadeli → önce yeniden tanıtım; günde en çok RT_GUN; ardından gelen cevap az büyür
  const zc = x => ({ m: h(2, 0.72, Object.assign({ lapses: 3, D: 8, bm: 1, pk: 0, due: T - DAY }, x || {})) });
  ok(K.cekirdekMi(zc().m, 0.72) && K.cekirdekMi(zc({ lapses: 0, D: 9.2 }).m, 0.72) && !K.cekirdekMi(zc({ lapses: 2 }).m, 0.72) && !K.cekirdekMi(zc({ S: 8 }).m, 0.72) && !K.cekirdekMi(zc().m, 0.85), 'cekirdekMi');
  const oV = () => oturum({ adim: 5, parti: true, kurtarma: true, metin: true });
  const S = yeniS({ n1: zc() });
  // 5.12: kart yalnız karttır (tur 'hatirlat'); öğe o gün sorulmaz, sorusu ertesi gün kartsız; karttan sonra cevap gelmeden yeni kart yok
  const o1 = oV(), s = K.sec({ S, kap: 36, donus: true }, o1, T, R99);
  ok(s.tur === 'hatirlat' && s.id === 'n1' && s.kaynak === 'vadeli', 'zayıf çekirdek vadeli → hatırlatma kartı (soru değil)', s);
  ok(S.items.n1.rtGun === K.gun4(T) && S.items.n1.rtT === T && o1.rtN === 1, 'kart günü / zamanı öğede (rtGun, rtT), turda sayaç (o.rtN)', S.items.n1);
  eq(K.sec({ S, kap: 36, donus: true }, o1, T + 60000, R99).tur, 'bitti', '5.12: kartı gösterilen öğe aynı gün sorulmaz (aynı tur)');
  eq(K.sec({ S, kap: 36, donus: true }, oV(), T + 30 * 60000, R99).tur, 'bitti', '5.12: kartı gösterilen öğe aynı gün sorulmaz (başka tur)');
  ok(!K.vadeliler(S, T + 60000).some(v => v.id === 'n1') && K.vadeliler(S, T + DAY).some(v => v.id === 'n1'), 'vadeliler: kart günü yok, ertesi gün var');
  const s2 = K.sec({ S, kap: 36, donus: true }, oV(), T + DAY, R99);
  ok(s2.tur === 'm' && s2.id === 'n1' && ['yaz0', 'bos0', 'sec', 'metinde', 'anla'].includes(s2.bicim), 'ertesi gün: kartsız soru (karttan beri cevap yok → yeni kart yok)', s2);
  // cevap verildikten sonra (m.last > rtT) başka bir gün kart yeniden gelebilir
  { const z3 = zc(), S3 = yeniS({ n1: Object.assign(z3, { rtGun: K.gun4(z3.m.last - DAY), rtT: z3.m.last - DAY }) });
    eq(K.sec({ S: S3, kap: 36, donus: true }, oV(), T, R99).tur, 'hatirlat', 'karttan sonra cevap verilmişse başka gün kart yeniden'); }
  ok(K.sec({ S: yeniS({ n1: zc({ lapses: 1, D: 5 }) }), kap: 36, donus: true }, oV(), T, R99).tur === 'm', 'çekirdek değil → kart yok, soru');
  ok(K.sec({ S: yeniS({ n1: zc() }), kap: 36, donus: true }, oturum({ adim: 5, parti: true, kurtarma: true, metin: true, klavyesiz: true }), T, R99).tur === 'm', 'klavyesiz turda kart yok');
  // günlük sınır
  const dolu = {}; for (let i = 0; i < K.RT_GUN; i++) dolu['w' + (200 + i)] = { rtGun: K.gun4(T), m: h(10, 0.95, { due: T + 5 * DAY }) };
  ok(K.sec({ S: yeniS(Object.assign({ n1: zc() }, dolu)), kap: 36, donus: true }, oV(), T, R99).tur === 'm', `günde en çok ${K.RT_GUN} hatırlatma kartı`);
  // turda en çok RT_TUR kart
  { const S4 = yeniS({ n1: zc(), n2: zc() }), o4 = oV();
    const k1 = K.sec({ S: S4, kap: 36, donus: true }, o4, T, R99), k2 = K.sec({ S: S4, kap: 36, donus: true }, o4, T, R99);
    ok(k1.tur === 'hatirlat' && k2.tur === 'm' && k2.id !== k1.id, 'turda ikinci kart yok: öbür zayıf öğe sorulur', [k1, k2]); }
  // akşam turu: az önce (< 4 saat) kartı gösterilen öğe aday değil
  { const S5 = yeniS({ n1: Object.assign(zc(), { rtGun: K.gun4(T), rtT: T - SAAT }) });
    ok(!K.aksamAdaylar(S5, T).some(x => x.id === 'n1'), 'akşam: az önce kartı gösterilen öğe aday değil');
    S5.items.n1.rtT = T - 6 * SAAT;
    ok(K.aksamAdaylar(S5, T).some(x => x.id === 'n1'), 'akşam: kart ≥ 4 saat önceyse aday'); }
  // artikel: anlamı bugün cevaplanan (panel artikeli gösterdi) ya da bugün tanıtılan ismin artikeli bugün sorulmaz
  { const Sa = yeniS({ n1: { m: h(10, 0.95, { due: T + 5 * DAY, gun: K.gun4(T) }), art: h(3, 0.7, { due: T - DAY }) }, n2: { m: h(10, 0.95, { due: T + 5 * DAY }), art: h(3, 0.7, { due: T - DAY }) } });
    const v = K.vadeliler(Sa, T).map(x => x.id + ':' + x.tur);
    ok(!v.includes('n1:art') && v.includes('n2:art'), '5.12: anlamı bugün cevaplanan ismin artikeli bugün sorulmaz', v); }
}
{
  // 5) B3 yolu: 15.11 (E5): ipucusuz kanıtı (pk ≥ 1 ya da bm ≥ 2) olan öğe hep ipucusuz bos; kanıtsız S < 10 bos0
  const it = x => ({ m: h(8, 0.9, x) });
  eq(K.bicimSec(it({ bm: 2, pk: 1 }), 3, { id: 'n1' }, R99, []).bicim, 'bos', 'B3: bm 2, pk 1, S 8 → bos');
  eq(K.bicimSec(it({ bm: 1, pk: 1 }), 3, { id: 'n1' }, R99, []).bicim, 'bos', 'E5: B3: bm 1, pk 1 → bos');
  eq(K.bicimSec(it({ bm: 2, pk: 0 }), 3, { id: 'n1' }, R99, []).bicim, 'bos', 'E5: B3: bm 2, pk 0 → bos');
  eq(K.bicimSec(it({ bm: 1, pk: 0 }), 3, { id: 'n1' }, R99, []).bicim, 'bos0', 'B3: kanıtsız S 8 → bos0');
}

// ================= 14.11: Tuna "sikko kelimeler, bildiğim hâlde tekrar, aynı yerde dönüyorum" (D1–D8, D10) =================
{
  // önem alanlı bağlam: r1 önemli (onem 1), r2 orta, r3 nadir, r4 nadir ama korunan (Mensa gibi), r5 sık (sik) önemli; s1 sık ama nadir
  const bO = Object.assign({}, byId, {
    r1: { id: 'r1', art: 'das', lemma: 'Wissen', tier: 3, onem: 1, onemP: 50, nadir: false },
    r2: { id: 'r2', art: 'die', lemma: 'Menge', tier: 3, onem: 2, onemP: 3000, nadir: false },
    r3: { id: 'r3', art: 'der', lemma: 'Pate', tier: 3, onem: 3, onemP: 20000, nadir: true },
    r4: { id: 'r4', art: 'die', lemma: 'Mensa', tier: 3, onem: 3, onemP: 15000, nadir: true, koru: true },
    r5: { id: 'r5', art: 'die', lemma: 'Sorge', tier: 3, onem: 1, onemP: 10, sik: true, nadir: false },
    r6: { id: 'r6', art: 'der', lemma: 'Tisch', tier: 2, onem: 1, onemP: 5, nadir: false },
    s1: { id: 's1', art: 'der', lemma: 'Bundestag', tier: 3, onem: 3, onemP: 30000, sik: true, nadir: true },
  });
  const cO = Object.assign({}, ctx, { byId: bO, tierOf: id => (bO[id] || vById[id] || wById[id] || { tier: 2 }).tier, BLITZ_ORDER: ['r3', 'r2', 'r4', 'r1', 's1', 'r5', 'r6'], VERB_ORDER: [] });
  K.init(cO);
  // D1 yeni sıra: sık (onemP artan) → onem 1 (B1 önce) → onem 2; nadir (korunmayan) girmez
  eq(K.yeniSira(yeniS({})).join(','), 'r5,r1,r6,r2,r4', 'D1: yeni sıra önem sırasıyla, nadir yok (korunan nadir sonda)');
  K.init(Object.assign({}, cO, { uniteSira: () => ['r3'] }));
  ok(K.yeniSira(yeniS({}))[0] === 'r3', 'D1: aktif ünite kelimesi nadir olsa da girer');
  K.init(cO);
  ok(K.nadirMi('r3') && !K.nadirMi('r4') && !K.nadirMi('r1') && K.onemOf('r2') === 2 && K.onemOf('n1') === 2, 'nadirMi / onemOf');
  // D2 otomatik askı: nadir && !koru && (S < 21 || lapses ≥ 2), bir kez; aktif ünite hariç
  const Sa = yeniS({ r3: { m: h(10, 0.8) }, r4: { m: h(10, 0.8) }, r1: { m: h(10, 0.8) }, s1: { m: h(40, 0.9, { lapses: 2 }) }, r2: { m: h(10, 0.8) } });
  Sa.items.r3b = undefined; delete Sa.items.r3b;
  const bO2 = Object.assign({}, bO, { r7: { id: 'r7', art: 'die', lemma: 'Wolke', tier: 3, onem: 3, onemP: 9000, nadir: true } });
  K.init(Object.assign({}, cO, { byId: bO2, uniteSira: () => ['r2'] }));
  Sa.items.r7 = { m: h(40, 0.9, { lapses: 1 }) };
  const d = K.duzen1411(Sa, T, {});
  eq(d.aski.sort().join(','), 'r3,s1', 'D2: oto askı: nadir + (S < 21 ya da lapses ≥ 2); korunan, önemli, oturmuş (S 40, L1) değil');
  ok(Sa.items.r3.askida && Sa.items.r3.askida.neden === 'oto' && Sa.aski1411 && Sa.aski1411.n === 2, 'D2: askida { t, neden: oto }, bayrak S.aski1411');
  Sa.items.r7.m.S = 5;
  eq(K.duzen1411(Sa, T + DAY, {}).aski.length, 0, 'D2: otomatik askı bir kez (bayrak)');
  K.init(cO);
  { const Sx = yeniS({ r3: { m: h(10, 0.8) } }); K.init(Object.assign({}, ctx)); K.duzen1411(Sx, T, {}); ok(!Sx.aski1411 && !Sx.items.r3.askida, 'D2: veride önem alanı yoksa askı yok, bayrak konmaz'); K.init(cO); }
  // askıdaki öğe: vadeli / kota / akşam / seçim dışı
  const Sv = yeniS({ r1: { m: h(10, 0.8, { due: T - DAY }), askida: { t: T, neden: 'el' } }, r2: { m: h(10, 0.8, { due: T - DAY }) } });
  eq(K.vadeliler(Sv, T).map(v => v.id).join(','), 'r2', 'D2: askıdaki öğe vadeli değil');
  eq(K.kota({ S: Sv, kap: 36 }, T).birikme, 1, 'D2: askıdaki öğe birikmeye girmez');
  ok(!K.aksamAdaylar(Sv, T + 3 * SAAT, { yanlis: ['r1'] }).some(x => x.id === 'r1'), 'D2: askıdaki öğe akşam adayı değil');
  ok(K.askidanAl(Sv, 'r1', T + 10) && Sv.items.r1.askida === null && Sv.items.r1.askiGeri === T + 10, 'askidanAl: askida null (arayüz sözleşmesi), askiGeri');
  ok(!K.askidanAl(Sv, 'r1', T + 20) && K.askiyaAl(Sv, 'r1', 'el', T + 30) && Sv.items.r1.askida.neden === 'el', 'askiyaAl el');
  // birleştirme: yeni olan kazanır (askı ↔ geri alma)
  {
    const a = yeniS({ r1: { m: h(10, 0.8), askida: { t: 100, neden: 'oto' } } }), b = yeniS({ r1: { m: h(10, 0.8), askiGeri: 200 } });
    ok(!K.birlestir(a, b).items.r1.askida, 'birlestir: sonraki geri alma askıyı kaldırır');
    const c = yeniS({ r1: { m: h(10, 0.8), askida: { t: 300, neden: 'el' }, askiGeri: 200 } });
    ok(K.birlestir(b, c).items.r1.askida && K.birlestir(c, b).items.r1.askida.t === 300, 'birlestir: sonraki askı kalır (iki yön)');
    // arayüz sözleşmesi: geri alma askida = null (+ askiGeri); zamansız null her askıdan yeni; { t, geri: true } de geri alma
    const nl = yeniS({ r1: { m: h(10, 0.8), askida: null } });
    ok(K.birlestir(a, nl).items.r1.askida === null && K.birlestir(nl, a).items.r1.askida === null, 'birlestir: zamansız null (geri) askıyı geri getirmez');
    const gt = yeniS({ r1: { m: h(10, 0.8), askida: { t: 250, geri: true } } });
    ok(!K.askidaMi(gt.items.r1) && K.birlestir(a, gt).items.r1.askida === null && K.birlestir(gt, c).items.r1.askida.t === 300, 'birlestir: { t, geri } biçimi zaman damgalı geri alma');
    const g2 = yeniS({ r1: { m: h(10, 0.8), askida: null, askiGeri: 400 } });
    ok(K.birlestir(c, g2).items.r1.askida === null && K.birlestir(c, g2).items.r1.askiGeri === 400, 'birlestir: null + askiGeri yeni → geri');
    // S.oturan: iki tarafın birleşimi, öğe başına son zaman, 30 günden eski düşer
    const o1 = Object.assign(yeniS({}), { oturan: { r1: T, r2: T - 40 * DAY } }), o2 = Object.assign(yeniS({}), { oturan: { r1: T - DAY, r5: T - 2 * DAY } });
    eq(JSON.stringify(K.birlestir(o1, o2).oturan), JSON.stringify({ r1: T, r5: T - 2 * DAY }), 'birlestir: oturan birleşimi (30 gün)');
  }
  // D3 emekli: A1–A2 (tier ≤ 2) öğe S ≥ 7 ya da ipucusuz üretmiş (lapses ≤ 1), son cevap doğru → en üst basamak, 60 g; B1 değil
  // 4.12: A2'de S ≥ 7 tek başına yetmez (ipuçlu doğrularla emekli oluyordu): ipucusuz kanıt (pk ≥ 1 / bm ≥ 2) şart; r7 yalnız S 10
  const Se = yeniS({ r6: { m: h(10, 0.9, { pk: 1, bm: 1 }), art: h(10, 0.9) }, r7: { m: h(10, 0.9, { pk: 0, bm: 1 }) }, n11: { m: h(3, 0.9, { pk: 1, bm: 1, lapses: 2 }) }, r1: { m: h(10, 0.9) }, n5: { m: h(3, 0.9, { pk: 0, bm: 1, lastG: 3 }) } });
  K.duzen1411(Se, T, {});
  ok(Se.items.r6.m.emk && Se.items.r6.m.bm === 4 && Se.items.r6.m.pk === 2 && Math.round((Se.items.r6.m.due - Se.items.r6.m.last) / DAY) === 60, 'D3: A2 öğe S 10 → emekli (bm üst, 60 g)', Se.items.r6.m);
  ok(Math.round((Se.items.r6.art.due - Se.items.r6.art.last) / DAY) === 60, 'D3: emekli isimde zayıf olmayan artikel de 60 g');
  ok(!Se.items.n11.m.emk && !Se.items.r1.m.emk && !Se.items.n5.m.emk, 'D3: lapses 2 / B1 / pk 0 ve S < 7 → emekli değil');
  ok(!Se.items.r7.m.emk, '4.12: A2 öğe S 10 ama ipucusuz kanıt yok → emekli değil', Se.items.r7.m);
  K.uygula(Se, 'r6', K.notVer({ bicim: 'yaz', tip: 'yanlis' }), T + 2 * DAY, { b: 2 });
  ok(!Se.items.r6.m.emk && Se.items.r6.m.due <= K.ertesiGun4(T + 2 * DAY), 'D3: yanlış cevap emekliliği kaldırır (yarın yeniden)');
  K.uygula(Se, 'r6', K.notVer({ bicim: 'yaz', tip: 'dogru', sure: 9000 }), T + 3 * DAY, { b: 2 });
  ok(Se.items.r6.m.emk && Se.items.r6.m.due - (T + 3 * DAY) >= 59 * DAY, 'D3: doğruyla yeniden emekli');
  { const St = yeniS({ r6: { seit: T, tanit: T - SAAT } }); K.uygula(St, 'r6', K.notVer({ bicim: 'yaz0', tip: 'dogru' }), T, { b: 2, ipucu: true }); ok(!St.items.r6.m.emk, 'D3: tanıtım günü emekli olmaz'); }
  // emekli isimde artikel yalnız zayıfsa (art.lapses ≥ 2)
  { const Sz = yeniS({ r6: { m: h(30, 0.9, { emk: 1, due: T + 50 * DAY }), art: h(5, 0.7, { lapses: 1, due: T - DAY }) }, n11: { m: h(30, 0.9, { emk: 1, due: T + 50 * DAY }), art: h(5, 0.7, { lapses: 2, due: T - DAY }) } });
    eq(K.vadeliler(Sz, T).map(v => v.id).join(','), 'n11', 'D3: emekli isimde artikel yalnız lapses ≥ 2'); }
  // D4: S ≥ 30, lapses ≤ 1 → aralık 60 g; S ≥ 21 → pk kapısı yok (açılışta uzatma)
  { const Su = yeniS({ n1: { m: { S: 98, D: 4, last: T - DAY, due: T + 6 * DAY, reps: 6, lapses: 0, lastG: 3, pk: 1, bm: 1 } }, n3: { m: { S: 98, D: 4, last: T - DAY, due: T + 6 * DAY, reps: 6, lapses: 0, lastG: 3, pk: 0, bm: 1 } }, n2: { m: { S: 25, D: 4, last: T - DAY, due: T + 6 * DAY, reps: 6, lapses: 2, lastG: 3, pk: 0, bm: 2 } } });
    K.duzen1411(Su, T, {});
    ok(Su.items.n1.m.due - T > 50 * DAY, 'D4: Nebel benzeri (S 98, pk 1, bm 1) 7 g kapısından 60 g sınırına', (Su.items.n1.m.due - T) / DAY);
    ok(Su.items.n3.m.due - T <= 7 * DAY, '4.12: S 98 ama ipucusuz kanıt yok (pk 0, bm 1) → 7 g kapısında kalır', (Su.items.n3.m.due - T) / DAY);
    ok(Math.round((Su.items.n2.m.due - Su.items.n2.m.last) / DAY) === 14, 'D4: S 25, lapses 2: pk kapısı yok ama bm 2 sınırı (14 g)', (Su.items.n2.m.due - Su.items.n2.m.last) / DAY); }
  // D5 takılan: kural, havuzdan çıkış, yuva, kart, çıkış
  ok(K.takildiMi({ S: 3, lapses: 4, D: 7 }) && K.takildiMi({ S: 1, lapses: 3, D: 9.6 }) && !K.takildiMi({ S: 3, lapses: 3, D: 9.6 }) && !K.takildiMi({ S: 1, lapses: 3, D: 9 }), 'takildiMi');
  ok(!K.takildiMi({ S: 3, lapses: 4, D: 9, tkL: 4 }) && K.takildiMi({ S: 3, lapses: 5, D: 9, tkL: 4 }), 'takildiMi: çıkıştan sonra yeni lapse yeniden sokar');
  const tk = x => ({ m: h(1, 0.6, Object.assign({ lapses: 5, D: 9.8, bm: 1, pk: 0, due: T - DAY, lastG: 1 }, x || {})) });
  const ot = x => oturum(Object.assign({ adim: 6, parti: true, kurtarma: true, metin: true }, x || {}));
  {
    const S = yeniS({ r1: tk(), r2: { m: h(8, 0.7, { due: T - DAY }) } });
    const s1 = K.sec({ S, kap: 36, donus: true }, ot({ adim: 5 }), T, R99);
    ok(s1.id === 'r2', 'D5: takılan normal vadeli değil (adım 5)', s1);
    const o6 = ot(), s6 = K.sec({ S, kap: 36, donus: true }, o6, T, R99);
    ok(s6.tur === 'hatirlat' && s6.kaynak === 'takilan' && s6.id === 'r1', '5.12: takılan yuvası: son cevap yanlış → yalnız hatırlatma kartı', s6);
    ok(o6.takilan && !o6.kuyruk.length && S.items.r1.tkGun === K.gun4(T), 'D5: takılan yuvası turda bir (kartla doldu); günlük sayaca girer');
    ok(K.sec({ S, kap: 36, donus: true }, o6, T + 60000, R99).id !== 'r1', '5.12: kartı gösterilen takılan öğe aynı turda sorulmaz');
    { const sy = K.sec({ S, kap: 36, donus: true }, ot(), T + DAY, R99);
      ok(sy.kaynak === 'takilan' && sy.id === 'r1' && sy.tur === 'm' && ['bos0', 'yaz0'].includes(sy.bicim), '5.12: ertesi gün takılan öğe kartsız, ipuçlu sorulur', sy); }
    const S2 = yeniS({ r1: tk({ lastG: 3, due: T - DAY }) });
    const s2 = K.sec({ S: S2, kap: 36, donus: true }, ot(), T, R99);
    ok(s2.kaynak === 'takilan' && s2.tur === 'm' && ['bos', 'yaz'].includes(s2.bicim), 'D5: son cevap doğru → kartsız, ipucusuz', s2);
    ok(!K.sec({ S: S2, kap: 36, donus: true }, ot({ klavyesiz: true }), T, R99).kaynak !== 'takilan', 'D5: klavyesiz turda takılan yuvası yok');
    // çıkış: iki ayrı günde ipucusuz tam doğru
    const S3 = yeniS({ r1: tk({ lastG: 3 }) });
    K.uygula(S3, 'r1', K.notVer({ bicim: 'bos', tip: 'dogru', sure: 9000 }), T, { b: 2 });
    ok(S3.items.r1.m.tkD === 1 && K.takildiMi(S3.items.r1.m), 'D5: 1. gün ipucusuz doğru → tkD 1');
    K.uygula(S3, 'r1', K.notVer({ bicim: 'bos', tip: 'dogru', sure: 9000 }), T + 2 * DAY, { b: 2 });
    ok(!K.takildiMi(S3.items.r1.m) && S3.items.r1.m.tkL === 5, 'D5: 2. gün → çıkış (tkL = lapses)', S3.items.r1.m);
    // 15.11 (E4): ipuçlu doğru da sayılır (iki ayrı günde doğru); seçmeli sayılmaz; yanlış sıfırlar
    const S4 = yeniS({ r1: tk({ lastG: 3, tkD: 1 }) });
    K.uygula(S4, 'r1', K.notVer({ bicim: 'bos0', tip: 'dogru' }), T, { b: 2, ipucu: true });
    ok(!K.takildiMi(S4.items.r1.m) && S4.items.r1.m.tkT === T, 'E4: ipuçlu doğru da çıkışa sayılır (tkT)', S4.items.r1.m);
    const S5 = yeniS({ r1: tk({ lastG: 3, tkD: 1 }) });
    K.uygula(S5, 'r1', K.notVer({ bicim: 'sec', tip: 'dogru', sure: 3000 }), T, { b: 1 });
    eq(S5.items.r1.m.tkD, 1, 'E4: seçmeli doğru çıkışa sayılmaz');
    K.uygula(S5, 'r1', K.notVer({ bicim: 'bos', tip: 'yanlis' }), T + DAY, { b: 2 });
    eq(S5.items.r1.m.tkD, 0, 'D5: yanlış çıkış sayacını sıfırlar');
    // 15.11 (E4): giriş son 30 günün lapse'leriyle (lz); eski (30 günden önceki) lapse'ler saymaz; çıkıştan (tkT) önceki lapse'ler saymaz
    const lzh = (lz, x) => Object.assign({ S: 1, D: 9.8, lapses: 9, last: T }, { lz }, x || {});
    ok(K.takildiMi(lzh([T - 2 * DAY, T - 5 * DAY, T - 9 * DAY, T - 20 * DAY])), 'E4: 30 günde 4 lapse → takılan');
    ok(!K.takildiMi(lzh([T - 2 * DAY, T - 40 * DAY, T - 50 * DAY, T - 60 * DAY])), 'E4: ömür boyu 9 lapse ama 30 günde 1 → takılan değil');
    ok(!K.takildiMi(lzh([T - 2 * DAY, T - 5 * DAY, T - 9 * DAY, T - 20 * DAY], { tkT: T - 3 * DAY })), 'E4: çıkıştan önceki lapse sayılmaz');
    { const Sl = yeniS({ r1: { m: h(3, 0.8, { lz: [T - 40 * DAY, T - 3 * DAY] }) } });
      K.uygula(Sl, 'r1', K.notVer({ bicim: 'yaz', tip: 'yanlis' }), T, { b: 2 });
      ok(Sl.items.r1.m.lz.length === 2 && Sl.items.r1.m.lz[1] === T, 'E4: yanlış lz\'ye eklenir, 30 günden eskisi düşer', Sl.items.r1.m.lz); }
    ok(!K.aksamAdaylar(yeniS({ r1: tk({ due: T + DAY, gun: K.gun4(T) }) }), T + 3 * SAAT).some(x => x.id === 'r1'), 'D5: takılan akşam adayı değil');
  }
  // D5 yeniden tanıtım kartı: turda ≤ 1, günde ≤ 2
  eq(K.RT_GUN + '/' + K.RT_TUR, '2/1', 'D5: kart sınırları günde 2, turda 1');
  {
    const zc = x => ({ m: h(2, 0.72, Object.assign({ lapses: 3, D: 8, bm: 1, pk: 0, due: T - DAY }, x || {})) });
    const S = yeniS({ r1: zc(), r2: zc() });
    const o = oturum({ adim: 5, parti: true, kurtarma: true, metin: true, rtN: 1 });
    ok(K.sec({ S, kap: 36, donus: true }, o, T, R99).tur === 'm', 'D5: turda ikinci kart yok');
  }
  // D5 karışan çift aynı gün sorulmaz
  {
    K.init(Object.assign({}, cO, { karisan: id => ({ r1: ['r2'], r2: ['r1'] })[id] || [] }));
    const S = yeniS({ r1: { m: h(8, 0.7, { due: T - DAY }) }, r2: { m: h(8, 0.9, { due: T + DAY, gun: K.gun4(T), last: T - SAAT }) }, r5: { m: h(8, 0.75, { due: T - DAY }) } });
    eq(K.sec({ S, kap: 36, donus: true }, oturum({ adim: 5, parti: true, kurtarma: true, metin: true }), T, R99).id, 'r5', 'D5: karışan çiftin öbürü bugün sorulduysa öğe bugün yok');
    K.init(cO);
  }
  // D5 kiplik edatı / bağlaç: yalnız cümle içinde (bos / bos0 / metinde), yaz0 / yaz yok
  {
    const wE = Object.assign({}, wById, { w9: { id: 'w9', de: 'eben', kl: 'adv', tier: 3, tr: 'az önce; işte' }, w8: { id: 'w8', de: 'obwohl', kl: 'konj', tier: 3, tr: 'rağmen' } });
    K.init(Object.assign({}, cO, { wById: wE }));
    ok(K.cumleIciMi('w9') && K.cumleIciMi('w8') && !K.cumleIciMi('w1') && !K.cumleIciMi('n1'), 'cumleIciMi');
    const it = { m: h(3, 0.9, { pk: 0, bm: 1 }) }, bc = (b, bag) => K.bicimSec(it, b, Object.assign({ id: 'w9' }, bag), R99, []).bicim;
    eq(bc(2, { ipuclu: true }), 'bos0', 'D5: eben ipuçlu → bos0 (baş harf ipucu yok)'); eq(bc(2), 'bos', 'D5: eben → ipucusuz boşluk');
    eq(bc(1), 'metinde', 'D5: eben seçmelide metinde'); eq(K.bicimSec(it, 2, { id: 'w9', zor: true }, R99, []).bicim, 'bos', 'D5: zor soru da boşluk');
    const o = oturum({ adim: 4 }); K.oturumIsle(o, { tur: 'm', id: 'w9', b: 2, bicim: 'bos', deneme: 1 }, { ergebnis: 'falsch' }, R99);
    eq(o.kuyruk.length, 0, '5.12: eben yanlış → aynı turda yeniden sorma yok');
    K.init(cO);
  }
  // D6: ipucusuz, ≤ 6 sn tam doğru → not 4 (D düşer); ipucu / yardım / ipuçlu biçim → 3
  {
    const n4 = K.notVer({ bicim: 'yaz', tip: 'dogru', sure: 4000 });
    ok(n4.m === 4 && n4.hizli, 'D6: hızlı ipucusuz → 4');
    eq(K.notVer({ bicim: 'yaz0', tip: 'dogru', sure: 2000 }).m, 3, 'D6: yaz0 → 3'); eq(K.notVer({ bicim: 'sec', tip: 'dogru', sure: 2000 }).m, 3, 'D6: seçmeli → 3');
    eq(K.notVer({ bicim: 'bos', tip: 'dogru', sure: 2000, yardim: 1 }).m, 3, 'D6: yardım → 3');
    // 15.11 (E2): hızlı not 4 yalnız S ≥ 7 ve bm ≥ 2 öğede
    const S = yeniS({ r1: { m: h(8, 0.8, { D: 9, bm: 2 }) } }), S2 = yeniS({ r1: { m: h(8, 0.8, { D: 9, bm: 2 }) } });
    K.uygula(S, 'r1', n4, T, { b: 2 }); K.uygula(S2, 'r1', n4, T, { b: 2, ipucu: true });
    ok(S.items.r1.m.D < 9 && S.items.r1.m.lastG === 4, 'D6: not 4 → D düşer', S.items.r1.m);
    ok(S2.items.r1.m.lastG === 3 && S2.items.r1.m.D > 8.98, 'D6: ipucuyla 3 (D neredeyse değişmez)', S2.items.r1.m);
    const S3 = yeniS({ r1: { m: h(5, 0.8, { D: 9, bm: 2 }) } }), S4 = yeniS({ r1: { m: h(9, 0.8, { D: 9, bm: 1 }) } });
    K.uygula(S3, 'r1', n4, T, { b: 2 }); K.uygula(S4, 'r1', n4, T, { b: 2 });
    ok(S3.items.r1.m.lastG === 3 && S4.items.r1.m.lastG === 3, 'E2: S < 7 ya da bm < 2 öğede hızlı doğru not 3', [S3.items.r1.m, S4.items.r1.m]);
  }
  // 15.11 (E1): kişisel kalibrasyon: anlam aralığı hedef R'si σ(logit(ret) − lambda · δ_ipsz); Rgercek biçim sınıfına göre
  {
    const sg = z => 1 / (1 + Math.exp(-z)), lg = p => Math.log(p / (1 - p));
    yakin(K.retAnlam(0.85), sg(lg(0.85) + K.KAL.lambda * 1.6), 1e-9, 'E1: retAnlam');
    ok(K.retAnlam(0.85) > 0.85 && K.KAL.ipsz === -1.6 && K.KAL.metin === -2.6, 'E1: hedef R yükselir (aralık kısalır)');
    yakin(K.Rgercek(0.9, 'yaz'), sg(lg(0.9) - 1.6), 1e-9, 'E1: Rgercek ipucusuz'); yakin(K.Rgercek(0.9, 'metin'), sg(lg(0.9) - 2.6), 1e-9, 'E1: Rgercek metin');
    yakin(K.Rgercek(0.9, 'bos0'), sg(lg(0.9) - 1.2), 1e-9, 'E1: Rgercek ipuçlu'); yakin(K.Rgercek(0.9, 'sec'), sg(lg(0.9) + 0.9), 1e-9, 'E1: Rgercek seçmeli');
    const lam = K.KAL.lambda; K.KAL.lambda = 0;
    const A = yeniS({ r1: { m: h(10, 0.85, { bm: 3, pk: 2 }) } }); K.uygula(A, 'r1', K.notVer({ bicim: 'bos', tip: 'dogru', sure: 9000 }), T, { b: 3 });
    K.KAL.lambda = lam;
    const B = yeniS({ r1: { m: h(10, 0.85, { bm: 3, pk: 2 }) } }); K.uygula(B, 'r1', K.notVer({ bicim: 'bos', tip: 'dogru', sure: 9000 }), T, { b: 3 });
    ok(B.items.r1.m.S === A.items.r1.m.S && B.items.r1.m.due < A.items.r1.m.due, 'E1: aynı S, daha kısa aralık', [A.items.r1.m, B.items.r1.m]);
    // metin boşluğu yanlışı takılan girişine (lz) sayılmaz; oturmuş öğe düşünce cokT
    const M = yeniS({ r1: { m: h(25, 0.85, { pk: 2, bm: 3, lz: [] }) } }); K.uygula(M, 'r1', K.notVer({ bicim: 'metin', tip: 'yanlis' }), T, { b: 3 });
    ok(M.items.r1.m.lz.length === 0 && M.items.r1.m.lapses === 1 && M.items.r1.m.cokT === T, 'E1: metin yanlışı lz\'ye girmez; çöken (cokT)', M.items.r1.m);
    // yumuşak düşüş (kanıtlı S ≥ 7 → ×0,25)
    const Y = yeniS({ r1: { m: h(10, 0.85, { pk: 1, bm: 2 }) } }); K.uygula(Y, 'r1', K.notVer({ bicim: 'yaz', tip: 'yanlis' }), T, { b: 2 });
    yakin(Y.items.r1.m.S, 2.5, 1e-6, 'E2: kanıtlı S 10 yanlış → 2,5 (×0,25)');
  }
  // 15.11 (E2): tek cevapla anlam S'i en çok ×2,5 (ya da +1) büyür; güçlü öğede (S ≥ 21, pk ≥ 1) yanlış S'i en çok ×0,4'e indirir
  {
    const n4 = K.notVer({ bicim: 'yaz', tip: 'dogru', sure: 4000 });
    const S = yeniS({ r1: { m: h(8.3, 0.6, { D: 5, bm: 2 }) } });
    K.uygula(S, 'r1', n4, T, { b: 2 });
    ok(S.items.r1.m.lastG === 4 && S.items.r1.m.S <= 8.3 * 2.5 + 1e-9 && (S.items.r1.m.due - T) / DAY < 60, 'E2: hızlı doğru S ≤ ×2,5 (8,3 → 145 değil)', S.items.r1.m);
    const Sk = yeniS({ r1: { m: h(0.4, 0.5, { D: 5 }) } });
    K.uygula(Sk, 'r1', K.notVer({ bicim: 'yaz0', tip: 'dogru' }), T, { b: 2 });
    ok(Sk.items.r1.m.S <= 1.4 + 1e-9 && Sk.items.r1.m.S > 0.4, 'E2: küçük S en çok +1', Sk.items.r1.m);
    const Sy = yeniS({ r1: { m: h(22, 0.85, { pk: 2, bm: 3 }) } }), Sz = yeniS({ r1: { m: h(22, 0.85, { pk: 0, bm: 1 }) } });
    K.uygula(Sy, 'r1', K.notVer({ bicim: 'bos', tip: 'yanlis' }), T, { b: 3 }); K.uygula(Sz, 'r1', K.notVer({ bicim: 'bos', tip: 'yanlis' }), T, { b: 3 });
    ok(Math.abs(Sy.items.r1.m.S - 22 * 0.4) < 1e-6 && Sy.items.r1.m.due === K.ertesiGun4(T) && Sy.items.r1.m.lapses === 1, 'E2: güçlü öğe yanlış → S × 0,4, vade yarın', Sy.items.r1.m);
    ok(Sz.items.r1.m.S < 5, 'E2: kanıtsız öğede FSRS düşüşü aynen', Sz.items.r1.m);
  }
  // D7 artikel
  eq(K.ART_TUR, 2, 'D7: ART_TUR 2');
  {
    const n0 = K.notVer({ bicim: 'yaz', tip: 'dogru', artikel: { sinandi: true, dogru: false, verilen: 'der', dogrusu: 'die' } });
    ok(n0.ergebnis === 'fast' && n0.yalnizArt, 'D7: yalnız artikel hatası fast (log sözleşmesi) + yalnizArt');
    const S = yeniS({ r2: { m: h(8, 0.8, { bm: 1, pk: 1, D: 8 }), art: h(5, 0.8) } });
    K.uygula(S, 'r2', n0, T, { b: 2 });
    ok(S.items.r2.m.bm === 2 && S.items.r2.art.lastG === 1, 'D7: yalnız artikel hatası anlam bm\'sini kilitlemez (artikel a1)', S.items.r2);
    // A1 isimde flaş yok (öbek içinde), artObVar yoksa hiç; anlama bağlı artikel ayrı sorulmaz; lapses ≥ 5 → 2 günde bir
    const bA = Object.assign({}, bO, { r8: { id: 'r8', art: 'das', lemma: 'Brot', tier: 1, onem: 1 } });
    const tA = id => (bA[id] || vById[id] || wById[id] || { tier: 2 }).tier;
    K.init(Object.assign({}, cO, { byId: bA, tierOf: tA }));
    const art = x => ({ m: h(30, 0.95, { due: T + 30 * DAY }), art: h(5, 0.7, Object.assign({ due: T - DAY, lapses: 2 }, x || {})) });
    const so = (S_, o) => K.sec({ S: S_, kap: 36, donus: true }, oturum(Object.assign({ adim: 5, parti: true, kurtarma: true, metin: true }, o)), T, R99);
    const a1 = so(yeniS({ r8: art() }));
    ok(a1.tur === 'art' && a1.bicim === 'artOb', 'D7: A1 isimde artikel öbek içinde (flaş yok)', a1);
    K.init(Object.assign({}, cO, { byId: bA, tierOf: tA, artObVar: id => id !== 'r8' }));
    ok(so(yeniS({ r8: art() })).tur !== 'art', 'D7: A1 isimde öbek kurulamazsa artikel sorulmaz');
    K.init(Object.assign({}, cO, { byId: bA, tierOf: tA }));
    ok(K.artBagli({ S: 25, dsA: 3 }) && !K.artBagli({ S: 25, dsA: 2 }) && !K.artBagli({ S: 15, dsA: 5 }), 'D7: artBagli (S ≥ 21, son 3 doğru)');
    eq(K.vadeliler(yeniS({ r2: { m: h(30, 0.95, { due: T + 9 * DAY }), art: h(25, 0.8, { dsA: 3, due: T - DAY }) } }), T).length, 0, 'D7: anlama bağlı artikel ayrı vadeli değil');
    eq(K.vadeliler(yeniS({ r2: { m: h(30, 0.95, { due: T + 9 * DAY }), art: h(2, 0.8, { lapses: 5, due: T - DAY, last: T - 20 * SAAT }) } }), T).length, 0, 'D7: art.lapses ≥ 5 → 2 günde bir');
    const sk = so(yeniS({ r2: { m: h(10, 0.95, { due: T + 9 * DAY }), art: h(2, 0.8, { lapses: 5, due: T - DAY, last: T - 3 * DAY }) } }));
    ok(sk.tur === 'art' && sk.kuralKart === true, 'D7: art.lapses ≥ 5 → kural kartı işareti', sk);
    // 15.11 (E11): anlamı oturmuş (S ≥ 21) isimde artikel haftada en çok 1
    eq(K.vadeliler(yeniS({ r2: { m: h(30, 0.95, { due: T + 9 * DAY }), art: h(2, 0.8, { due: T - DAY, last: T - 3 * DAY }) } }), T).length, 0, 'E11: anlamı oturmuş isimde artikel 7 gün dolmadan yok');
    eq(K.vadeliler(yeniS({ r2: { m: h(30, 0.95, { due: T + 9 * DAY }), art: h(2, 0.8, { due: T - DAY, last: T - 8 * DAY }) } }), T).length, 1, 'E11: 7 gün sonra artikel gelir');
    eq(K.vadeliler(yeniS({ r2: { m: h(10, 0.95, { due: T + 9 * DAY }), art: h(2, 0.8, { due: T - DAY, last: T - 3 * DAY }) } }), T).length, 1, 'E11: anlamı oturmamış isimde sınır yok');
    // 15.11 (E7): A1–A2 isimde artikel yalnız art.lapses ≥ 2
    eq(K.vadeliler(yeniS({ r8: { m: h(10, 0.95, { due: T + 9 * DAY }), art: h(2, 0.8, { due: T - DAY, lapses: 1 }) } }), T).length, 0, 'E7: A1 isimde art.lapses < 2 → artikel sorulmaz');
    // dsA: art arda doğru artikel yazımı
    const Sd = yeniS({ r2: { m: h(8, 0.8), art: h(25, 0.8, { dsA: 2 }) } });
    K.uygula(Sd, 'r2', K.notVer({ bicim: 'artikel', tip: 'flas', dogru: true, sure: 2000 }), T);
    eq(Sd.items.r2.art.dsA, 3, 'D7: doğru artikel dsA +1');
    K.init(cO);
  }
  // D8: turda gramer 1, mini yok (yukarıda); tam tur: yeni kelime turda en çok 2 kez
  {
    const rnd = K.tohum(3), S = yeniS({}), o = oturum({ boy: 12 }), say = {};
    K.init(Object.assign({}, cO, { BLITZ_ORDER: ['r1', 'r2', 'r5'] }));
    for (let a = 0; a < 12; a++) {
      const t = T + a * 20000, s = K.sec({ S, kap: 36 }, o, t, rnd);
      if (s.tur === 'bitti') break;
      if (s.tur === 'parti') { K.partiBasladi(o, s.ids, rnd); s.ids.forEach(id => { S.items[id] = { tanit: t, yeni4: K.gun4(t) }; say[id] = 1; }); a--; continue; }
      if (s.tur === 'hatirlat' || s.tur === 'iddia') { if (s.tur === 'iddia') delete S.items[s.id].iddia; a--; continue; }
      if (s.tur !== 'm') { K.oturumIsle(o, s, { ergebnis: 'richtig' }, rnd); continue; }
      say[s.id] = (say[s.id] || 0) + 1;
      K.uygula(S, s.id, K.notVer({ bicim: s.bicim, tip: 'yanlis' }), t, { b: s.b });
      K.oturumIsle(o, s, { ergebnis: 'falsch' }, rnd);
    }
    ok(Object.keys(say).length && Object.values(say).every(n => n === 1), '5.12: yeni kelime tanıtıldığı turda hiç sorulmaz (yalnız tanıtım)', say);
    K.init(cO);
  }
  // D10: S ≥ 20 öğede bağlamdaki ek / çekim hatası anlamı sıfırlamaz (en çok 2); S < 20'de ve başka biçimde eskisi gibi
  {
    const yn = (bicim, et) => K.notVer({ bicim, tip: 'cumleYanlis', etiketler: et });
    const S = yeniS({ r1: { m: h(25, 0.9) }, r2: { m: h(10, 0.9) }, r5: { m: h(25, 0.9) }, r6: { m: h(25, 0.9) } });
    K.uygula(S, 'r1', yn('cumle', ['yardımcı fiil']), T, { b: 4 });
    K.uygula(S, 'r2', yn('cumle', ['yardımcı fiil']), T, { b: 4 });
    K.uygula(S, 'r5', yn('cumle', ['yanlış kelime']), T, { b: 4 });
    K.uygula(S, 'r6', K.notVer({ bicim: 'metin', tip: 'yanlis', etiketler: ['çekim'] }), T, { b: 3 });
    ok(S.items.r1.m.lastG === 2 && S.items.r1.m.lapses === 0, 'D10: S 25, tam cümlede yardımcı fiil hatası → not 2 (lapse yok)', S.items.r1.m);
    ok(S.items.r6.m.lastG === 2, 'D10: S 25, metin boşluğunda çekim → not 2');
    ok(S.items.r2.m.lastG === 1 && S.items.r5.m.lastG === 1, 'D10: S < 20 ya da başka kelime → 1');
  }
  // D10 onarım: yalnız metin boşluğu (çekim / eş anlamlı) kaynaklı düşüşler geri alınır, bir kez
  {
    const S = yeniS({ r1: { m: { S: 2.8, D: 9.3, last: T - 5 * DAY, due: T - DAY, reps: 6, lapses: 1, lastG: 3, pk: 2, bm: 1 } }, r2: { m: { S: 2, D: 9, last: T - 5 * DAY, due: T - DAY, reps: 6, lapses: 2, lastG: 3, pk: 2, bm: 1 } } });
    const L = [
      { zeit: '2026-10-20 10:00:00', modus: 'nsatz', id: 'r1:nsatz', antwort: 'Projekt', loesung: 'Projekt', ergebnis: 'richtig', notiz: 'basamak:B3 | bicim:bos | not:m3 | R:0.90 | S:22.1' },
      { zeit: '2026-11-03 10:00:00', modus: 'luecke', id: 'r1:nsatz', antwort: 'Projekt', loesung: 'Projekten', ergebnis: 'falsch', notiz: 'basamak:B3 | bicim:metin | not:m1 | R:0.95 | S:2.1 | kaynak:dw1' },
      { zeit: '2026-10-20 10:00:00', modus: 'wort', id: 'r2:wort', antwort: 'die Menge', loesung: 'die Menge', ergebnis: 'richtig', notiz: 'basamak:B2 | bicim:yaz | not:m3 | R:0.90 | S:12' },
      { zeit: '2026-11-01 10:00:00', modus: 'luecke', id: 'r2:nsatz', antwort: 'Mengen', loesung: 'Menge', ergebnis: 'falsch', notiz: 'basamak:B3 | bicim:metin | not:m1 | R:0.95 | S:3 | kaynak:dw1' },
      { zeit: '2026-11-02 10:00:00', modus: 'wort', id: 'r2:wort', antwort: 'die Masse', loesung: 'die Menge', ergebnis: 'falsch', notiz: 'basamak:B2 | bicim:yaz | not:m1 | R:0.90 | S:2' },
    ];
    const sinif = (a, l) => (a === 'Projekt' && l === 'Projekten') || (a === 'Mengen' && l === 'Menge') ? 'cekim' : null;
    const d = K.duzen1411(S, T, { log: L, sinif });
    ok(d.onarim.length === 1 && d.onarim[0].id === 'r1' && S.items.r1.m.S === 22.1 && S.items.r1.m.lapses === 0 && S.items.r1.m.D === 7 && S.items.r1.m.onr, 'D10: Projekt (Projekten) S 2,8 → 22,1, lapse geri', S.items.r1.m);
    ok(S.items.r1.m.due > T && S.items.r1.m.due <= S.items.r1.m.last + 7 * DAY && S.items.r1.m.bm === 1, 'D10: vade yeniden (uzar; bm 1 sınırı 7 g), bm aynı', S.items.r1.m);
    ok(S.items.r2.m.S === 2 && S.items.r2.m.lapses === 2, 'D10: metin dışı gerçek yanlışı da olan öğe onarılmaz');
    ok(S.onarim1411 && K.duzen1411(S, T + DAY, { log: L, sinif }).onarim.length === 0, 'D10: onarım bir kez (S.onarim1411)');
    const S2 = yeniS({ r1: { m: { S: 2.8, D: 9.3, last: T - 5 * DAY, due: T - DAY, reps: 6, lapses: 1, lastG: 1, pk: 2, bm: 1 } } });
    K.duzen1411(S2, T, { log: [] });
    ok(!S2.onarim1411, 'D10: log yoksa onarım bekler (bayrak konmaz)');
    const S3 = yeniS({ r2: { m: { S: 2, D: 9, last: T - 5 * DAY, due: T - DAY, reps: 6, lapses: 1, lastG: 1, pk: 2, bm: 1 } } });
    K.duzen1411(S3, T, { log: [L[2], { zeit: '2026-11-03 10:00:00', modus: 'wort', id: 'r2:wort', antwort: 'die Mengen', loesung: 'die Menge', ergebnis: 'falsch', notiz: 'basamak:B2 | bicim:yaz | not:m1 | R:0.9 | S:2' }], sinif: () => 'esanlam' });
    ok(S3.items.r2.m.S === 12 && S3.items.r2.m.lastG === 3, 'D10: eş anlamlı düşüş (Änderung → Veränderung) her biçimde onarılır', S3.items.r2.m);
  }
  // birleştirme: aynı son cevapta onarılmış hafıza kazanır
  {
    const m0 = { S: 2.8, D: 9, last: T, due: T, reps: 6, lapses: 1, lastG: 1 }, m1 = Object.assign({}, m0, { S: 22, onr: 1411 });
    eq(K.birlestir(yeniS({ r1: { m: m0 } }), yeniS({ r1: { m: m1 } })).items.r1.m.S, 22, 'birlestir: onarılmış hafıza (aynı last) kazanır');
  }
  // ilerleme göstergesi
  {
    const S = yeniS({ r1: { m: h(10, 0.9, { bm: 2, bmT: T - DAY, due: T + DAY }) }, r5: { m: h(25, 0.9, { bm: 1, otT: T - 2 * DAY, due: T - 1 }) }, r6: { m: h(9, 0.9, { emk: 1, due: T + 30 * DAY }) }, r3: { m: h(3, 0.9), askida: { t: T, neden: 'oto' } }, r2: { m: h(1, 0.5, { lapses: 5, D: 9.8, due: T - DAY }) } });
    const g = K.ilerleme(S, T, 3);
    ok(g.ipucusuz === 2 && g.buHaftaAtlayan === 1 && g.buHaftaOturan === 1 && g.askida === 1 && g.askiOto === 1 && g.emekli === 1 && g.takilan === 1 && g.vadeli === 2, 'ilerleme: sayılar', g);
    ok(g.buHaftaCoken === 0 && g.buHaftaNet === 1 && g.takilanSinir === 15 && g.askiTakildi === 0, 'ilerleme (15.11): çöken, net, havuz sınırı', g);
    ok(g.onemli.n === 3 && g.onemli.bilinen === 3, 'ilerleme: önemli liste (onemP en küçük 3: r6, r5, r1) bilinen 3', g.onemli);
  }
  // 15.11 (E5): ısınmada dünün yeni kelimesi (ilk kalıcı tekrar) seçmeli değil; ipucusuz kanıtlı öğe yanlıştan sonra yeniden sormada ipucusuz
  {
    const dun = { tanit: T - DAY, m: h(2.3, 0.8, { reps: 1, pk: 0, bm: 0, due: T - 1000 }) };
    const bi = K.basamak(dun, { id: 'n1', t: T, isinma: true }, R99);
    ok(bi.b === 2 && bi.ipuclu, 'E5: ısınmada dünün yeni kelimesi → B2 ipuçlu (yaz0), seçmeli değil', bi);
    ok(K.basamak(dun, { id: 'n1', t: T }, R99).b === 1, 'E5: normal seçimde ilk kalıcı tekrar seçmeli olabilir');
    const o = oturum({ adim: 4 }); K.oturumIsle(o, { tur: 'm', id: 'n1', b: 2, bicim: 'yaz', deneme: 1, kanit: true }, { ergebnis: 'falsch' }, R99);
    eq(o.kuyruk.length, 0, '5.12: kanıtlı öğe yanlış → aynı turda yeniden sorma yok');
    const o2 = oturum({ adim: 4 }); K.oturumIsle(o2, { tur: 'm', id: 'n1', b: 2, bicim: 'yaz0', deneme: 1 }, { ergebnis: 'falsch' }, R99);
    eq(o2.kuyruk.length, 0, '5.12: kanıtsız öğe yanlış → aynı turda yeniden sorma yok');
    const sv = K.sec({ S: yeniS({ n1: { m: h(3, 0.75, { due: T - DAY, pk: 1, bm: 2, lastG: 1 }) } }), kap: 36, donus: true }, oturum({ adim: 5, parti: true, metin: true, takilan: true }), T, R99);
    ok(sv.bicim === 'yaz' && sv.kanit, 'E5: kanıtlı öğe (S < 4, son yanlış, R .75) ipucusuz yaz', sv);
  }
  // 15.11 (E7): A1 (tier 1) öğede son cevabın doğru olması emeklilik için yeter; A2'de eski ölçüt
  ok(K.emekliAday({ m: h(3, 0.9, { pk: 0, bm: 1, lapses: 2 }) }, 'n4') && !K.emekliAday({ m: h(3, 0.9, { pk: 0, bm: 1, lapses: 2 }) }, 'n5'), 'E7: A1 emeklilik: bir doğru yeter (A2 değil)');
  ok(!K.emekliAday({ m: h(3, 0.9, { pk: 0, bm: 1, lastG: 1 }) }, 'n4'), 'E7: A1 son cevap yanlışsa emekli değil');
  // 15.11 (E6): vadeli sırası: aynı R bandında önemli önce; az önemli (onem 3 / onem 2 zayıf) vadeli yuvaların en çok 1/3'ü
  {
    const S = yeniS({ r2: { m: h(10, 0.92, { due: T - DAY }) }, r1: { m: h(10, 0.91, { due: T - DAY }) }, r4: { m: h(10, 0.95, { due: T - DAY }) } });
    const o = oturum({ adim: 5, parti: true, kurtarma: true, metin: true, takilan: true });
    const s1 = K.sec({ S, kap: 36, donus: true }, o, T, R99);
    eq(s1.id, 'r1', 'E6: aynı R bandında (0,9–1) onem 1 önce (R .91 > .92 onem 2), az önemli r4 (onem 3) ilk yuvada değil');
    const o2 = oturum({ adim: 5, parti: true, kurtarma: true, metin: true, takilan: true, gecmis: [{ id: 'a', tur: 'm', vk: 'g' }, { id: 'b', tur: 'm', vk: 'g' }] });
    const Sb = () => yeniS({ r1: { m: h(10, 0.85, { due: T - DAY }) }, r4: { m: h(10, 0.95, { due: T - DAY }) } });
    eq(K.sec({ S: Sb(), kap: 36, donus: true }, oturum({ adim: 5, parti: true, kurtarma: true, metin: true, takilan: true }), T, R99).id, 'r1', 'E6: 1. yuvada az önemli (R yüksek olsa da) yok');
    eq(K.sec({ S: Sb(), kap: 36, donus: true }, o2, T, R99).id, 'r4', 'E6: 3. vadeli yuvada az önemli gelebilir');
    const o3 = oturum({ adim: 5, parti: true, kurtarma: true, metin: true, takilan: true, gecmis: [{ id: 'a', tur: 'm', vk: 'g' }] });
    eq(K.sec({ S: yeniS({ r4: { m: h(10, 0.95, { due: T - DAY }) } }), kap: 36, donus: true }, o3, T, R99).id, 'r4', 'E6: yalnız az önemli kaldıysa sınır yok');
  }
  // ================= 15.11 düzeni (duzen1511): lz kurulumu, E8 geri alma, E12 küme askısı, E4 havuz sınırı =================
  {
    const bD = Object.assign({}, bO, {
      x9: { id: 'x9', art: 'das', lemma: 'Vorurteil', tier: 3, onem: 3, onemP: 20000, nadir: true, koru: true },
      q1: { id: 'q1', art: 'der', lemma: 'Donner', tier: 3, onem: 2, onemP: 5800, nadir: false },
      q2: { id: 'q2', art: 'die', lemma: 'Erziehung', tier: 3, onem: 2, onemP: 7400, nadir: false, alan: 'u4:Werte und Zusammenleben' },
      q3: { id: 'q3', art: 'der', lemma: 'Pate', tier: 3, onem: 2, onemP: 7000, nadir: false, alan: 'u4:Ehrenamt und Hilfe' },
    });
    K.init(Object.assign({}, cO, { byId: bD, konu: id => id === 'q1' ? 'wetter' : '' }));
    const tkm = x => ({ m: h(1, 0.6, Object.assign({ lapses: 5, D: 9.8, pk: 1, bm: 1, due: T - DAY, lastG: 1 }, x || {})) });
    const S = yeniS({
      x9: { m: h(3, 0.8), askida: { t: T - DAY, neden: 'oto' } },          // korunan (B2'de gerekli) → geri
      r3: { m: h(3, 0.8), askida: { t: T - DAY, neden: 'oto' } },          // nadir → askıda kalır
      r1: { m: h(3, 0.8), askida: { t: T - DAY, neden: 'el' } },           // elle askı: dokunulmaz
      q1: tkm(), q2: tkm({ last: T - SAAT }), q3: tkm({ lapses: 3, D: 8, S: 4 }),            // hava / Ünite 4 Ehrenamt → askı; Werte (Erziehung) kalır
      r2: Object.assign(tkm(), { askiGeri: T - DAY, askida: null }),        // Tuna geri aldı: askıya alınmaz
    });
    const L = [{ zeit: '2026-10-14 10:00:00', modus: 'wort', id: 'q2:wort', notiz: 'basamak:B2 | bicim:yaz | not:m1 | R:0.8 | S:1' },
      { zeit: '2026-10-14 10:01:00', modus: 'art', id: 'q2:art', notiz: 'basamak:A | bicim:artikel | not:a1 | R:0.8 | S:1' },
      { zeit: '2026-08-01 10:00:00', modus: 'wort', id: 'q2:wort', notiz: 'basamak:B2 | bicim:yaz | not:m1 | R:0.8 | S:1' }];
    const d = K.duzen1411(S, T, { log: L }).d1511;
    ok(d.geri.join() === 'x9' && S.items.x9.askida === null && K.askidaMi(S.items.r3) && S.items.r1.askida.neden === 'el', 'E8: korunan otomatik askıdan geri; nadir ve elle askı kalır', d);
    ok(d.kume.sort().join() === 'q1,q3' && K.askidaMi(S.items.q1) && !K.askidaMi(S.items.q2) && !K.askidaMi(S.items.r2), 'E12: hava / Ünite 4 Ehrenamt kümesi askıya; Erziehung ve geri alınan kalır', d);
    ok(Array.isArray(S.items.q2.m.lz) && S.items.q2.m.lz.length === 1 && !K.takildiMi(S.items.q2.m), 'E4: lz log\'dan (30 gün, artikel satırı ve eski lapse sayılmaz) → takılan değil', S.items.q2.m);
    const d2 = K.duzen1411(S, T + DAY, { log: L }).d1511;
    ok(!d2.geri.length && !d2.kume.length && !d2.lz, 'duzen1511: bir kez (bayrak S.duzen1511)', d2);
    // havuz sınırı: 17 takılan → 15; en az önemli (onemP büyük) askıya, sebep 'takildi'; korunan ve geri alınan değil
    const bH = Object.assign({}, bD), it = {};
    // 15.11: önem 1 havuz sınırıyla askıya alınmaz → test öğeleri önem 2 (ayrıca aşağıda önem 1 denetimi)
    for (let i = 0; i < 17; i++) { bH['h' + i] = { id: 'h' + i, art: 'der', lemma: 'H' + i, tier: 3, onem: 2, onemP: 100 + i, nadir: false }; it['h' + i] = tkm({ lz: [T - 2 * DAY, T - 3 * DAY, T - 4 * DAY, T - 5 * DAY], last: T - DAY }); }
    bH.h16.koru = true;
    K.init(Object.assign({}, cO, { byId: bH }));
    const SH = yeniS(it, { duzen1511: { lz: T, aski: {} } });
    const th = K.duzen1511(SH, T, {}).takildi;
    ok(th.join() === 'h15,h14' && SH.items.h15.askida.sebep === 'takildi' && SH.items.h15.askida.neden === 'oto', 'E4: havuz 15: fazlası en az önemliden askıya (korunan değil)', th);
    eq(K.ilerleme(SH, T).takilan, 15, 'E4: havuz 15');
    { const bO = Object.assign({}, bD), it1 = {};
      for (let i = 0; i < 17; i++) { bO['o' + i] = { id: 'o' + i, art: 'der', lemma: 'O' + i, tier: 3, onem: 1, onemP: 100 + i, nadir: false }; it1['o' + i] = tkm({ lz: [T - 2 * DAY, T - 3 * DAY, T - 4 * DAY, T - 5 * DAY], last: T - DAY }); }
      K.init(Object.assign({}, cO, { byId: bO }));
      const SO = yeniS(it1, { duzen1511: { lz: T, aski: {} } });
      eq(K.duzen1511(SO, T, {}).takildi.length, 0, 'E4: önemli (onem 1) takılan havuz sınırıyla askıya alınmaz');
      K.init(Object.assign({}, cO, { byId: bH })); }
    ok(!K.duzen1511(yeniS(JSON.parse(JSON.stringify(it))), T, {}).takildi.length, 'E4: lz kurulmadan (log yok) havuz sınırı yok');
    K.init(cO);
  }
  K.init(ctx);
}

// ---------- 18.11: Tuna'nın kurs listesi (quellen/kurs_kelimeler.txt → kayıtta kurs, kursSira, koru) ----------
{
  const gT = K.gun4(T);   // kurs tarihi = bugün (T 15.10 19:00 → kurs günü 16.10 04:00'te biter)
  const bK = Object.assign({}, byId, {
    k1: { id: 'k1', art: 'die', lemma: 'Stirn', tier: 3, onem: 3, onemP: 60000, nadir: true, koru: true, kurs: gT, kursSira: 2 },
    k2: { id: 'k2', art: 'der', lemma: 'Gedanke', tier: 3, onem: 1, onemP: 500, nadir: false, koru: true, kurs: gT, kursSira: 1 },
    k3: { id: 'k3', art: 'der', lemma: 'Erfolg', tier: 3, onem: 1, onemP: 400, nadir: false, koru: true, kurs: gT, kursSira: 3 },
    k4: { id: 'k4', art: 'die', lemma: 'Gewalt', tier: 3, onem: 1, onemP: 450, nadir: false, koru: true, kurs: gT, kursSira: 4 },
    r1: { id: 'r1', art: 'das', lemma: 'Rad', tier: 3, onem: 1, onemP: 10, nadir: false, sik: true },
    r2: { id: 'r2', art: 'die', lemma: 'Rede', tier: 3, onem: 2, onemP: 5000, nadir: false },
  });
  const cK = Object.assign({}, ctx, { byId: bK, BLITZ_ORDER: ['r1', 'r2', 'k1', 'k3', 'k2', 'k4'], VERB_ORDER: [], uniteSira: () => ['n3'], lesenWort: () => [], lemma: id => (bK[id] || {}).lemma || id });
  K.init(cK);
  eq(K.kursListe().join(), 'k2,k1,k3,k4', 'kurs: liste dosya sırasıyla (kursSira)');
  ok(K.kursMi('k1') && !K.kursMi('r1'), 'kurs: kursMi');
  // yeni sıra: kurs öğeleri en başta (yarımdan ve aktif üniteden de önce); öğrenilmiş / askıdaki kurs öğesi yok; nadir ama korunan k1 var
  const S = yeniS({ n9: { yarim: 1, m: null }, k3: { m: { S: 4, last: T - DAY, due: T + DAY } }, k4: { askida: { t: T, neden: 'el' } } });
  const ys = K.yeniSira(S);
  eq(ys.slice(0, 3).join(), 'k2,k1,n9', 'kurs: yeni sıranın başı kurs (dosya sırası), sonra yarım', ys);
  ok(!ys.includes('k3') && !ys.includes('k4'), 'kurs: öğrenilmiş ve askıdaki kurs öğesi yeni sırada yok', ys);
  { const Sy = yeniS({ k2: { yarim: 1, m: null } }); eq(K.yeniSira(Sy, T)[0], 'k2', 'kurs: yarım kurs öğesi de en başta'); }
  // 5.12: tanıtılmış, ilk sorusunu bekleyen kurs öğesi yeniden tanıtılmaz (ilk hatırlama yuvasında); ILK.GUN günden eskiyse yeniden başta
  { const Sy = yeniS({ k2: { yarim: 1, tanit: T - 2 * DAY, m: null } }); ok(!K.yeniSira(Sy, T).includes('k2') && K.ilkBekleyen(Sy, T, {}).some(x => x.id === 'k2'), 'kurs: tanıtılmış öğe yeni sırada değil, ilk hatırlamada');
    Sy.items.k2.tanit = T - (K.ILK.GUN + 2) * DAY; eq(K.yeniSira(Sy, T)[0], 'k2', 'kurs: tanıtımı eskiyen öğe yeniden en başta'); }
  ok(K.yeniParti(yeniS({}), T, 2).ids.join() === 'k2,k1', 'kurs: yeni parti kurs öğeleriyle başlar', K.yeniParti(yeniS({}), T, 2));
  // kota: frende bekleyen kurs öğesi varken günde en az 4; yoksa 3 (E3)
  const fren = () => { const it = {}; for (let i = 0; i < 60; i++) it['g' + i] = { m: { S: 3, D: 5, last: T - 3 * DAY, due: T - 2 * DAY, lapses: 0 } }; return it; };
  const kq = K.kota({ S: yeniS(fren()), kap: 36 }, T);
  ok(kq.sebep !== 'normal' && kq.q === K.KURS_TABAN && kq.onemli, 'kurs: frende kurs öğesi varken kota 4', kq);
  { const it = fren(); ['k1', 'k2', 'k3', 'k4'].forEach(id => { it[id] = { m: { S: 30, D: 5, last: T - DAY, due: T + 9 * DAY } }; });
    eq(K.kota({ S: yeniS(it), kap: 36 }, T).q, K.ONEMLI_TABAN, 'kurs: bekleyen kurs öğesi yoksa frende 3'); }
  eq(K.kota({ S: yeniS({}), kap: 36 }, T).q, 6, 'kurs: normal günde kota değişmez (6)');
  { const it = fren(); ['k1', 'k2', 'k3', 'k4'].forEach(id => { it[id] = { yarim: 1, tanit: T - DAY, m: null }; });
    eq(K.kota({ S: yeniS(it), kap: 36 }, T).q, K.ONEMLI_TABAN, 'kurs: tanıtılmış (yarım) kurs öğesi kota tabanını yükseltmez'); }
  // askı: kurs gününden önce askıya alınmış kurs öğesi bir kez geri (elle de); kursG yazılır; ikinci çağrıda bir şey olmaz
  const SA = yeniS({
    k1: { m: { S: 2, last: T - 9 * DAY, due: T - DAY }, askida: { t: T - 5 * DAY, neden: 'el' } },
    k2: { m: { S: 2, last: T - 9 * DAY, due: T - DAY }, askida: { t: T - 5 * DAY, neden: 'oto', sebep: 'takildi' } },
    k3: { m: { S: 2, last: T - 9 * DAY, due: T - DAY }, askida: { t: T + 2 * DAY, neden: 'el' } },   // kurs gününden sonra: Tuna'nın kararı
    n1: { m: { S: 2, last: T - 9 * DAY, due: T - DAY }, askida: { t: T - 5 * DAY, neden: 'el' } },   // kurs öğesi değil
  });
  const g1 = K.duzen1411(SA, T, {}).kurs;
  eq(g1.join(), 'k2,k1', 'kurs: askıdaki kurs öğeleri geri (dosya sırası)');
  ok(SA.items.k1.askida === null && SA.items.k1.askiGeri === T && SA.items.k1.kursG === gT, 'kurs: geri alma askiGeri + kursG', SA.items.k1);
  ok(K.askidaMi(SA.items.k3) && K.askidaMi(SA.items.n1), 'kurs: kurs gününden sonraki askı ve kurs dışı öğe dokunulmaz');
  SA.items.k1.askida = { t: T + 1000, neden: 'el' };   // Tuna aynı gün yeniden askıya aldı
  eq(K.kursDuzen(SA, T + 2000).length, 0, 'kurs: bir kerelik (kursG): yeniden askıya alınan geri gelmez');
  ok(K.askidaMi(SA.items.k1), 'kurs: yeniden askı korunur');
  // birleştirme: kursG öğe alanı olarak taşınır
  { const m = K.birlestir({ items: { k1: { m: { S: 2, last: T, due: T + DAY } } } }, { items: { k1: { m: { S: 2, last: T - DAY, due: T }, kursG: gT } } });
    eq(m.items.k1.kursG, gT, 'kurs: birleştirmede kursG korunur'); }
  // kurs öğesi askıya alınma adayı değil (koru)
  ok(!K.askiAday({ m: { S: 3, lapses: 3 } }, 'k1', new Set()), 'kurs: nadir kurs öğesi otomatik askı adayı değil');
  K.init(ctx);
  eq(K.kursListe().length, 0, 'kurs: veride kurs yoksa liste boş');
}

// ---------- 5.12: geçici hafıza (gos) — aynı gün hatırlama tam tekrar sayılmaz ----------
{
  const t0 = new Date(2026, 11, 5, 19, 0).getTime(), yazN = tip => K.notVer({ bicim: 'yaz', tip, sure: 9000 });
  const S = yeniS({ n1: { seit: t0, tanit: t0, yeni4: K.gun4(t0) } });
  K.uygula(S, 'n1', yazN('dogru'), t0 + 15 * 60000, { b: 2 });
  let m = S.items.n1.m;
  ok(m.gos === 1 && m.pk === 0 && m.bm === 1 && m.due <= K.ertesiGun4(t0), 'gos: karttan 15 dk sonra doğru → geçici hafıza, pk 0, bm 1, vade yarın', m);
  const S1 = m.S;
  K.uygula(S, 'n1', yazN('dogru'), t0 + DAY, { b: 2 });
  m = S.items.n1.m;
  ok(!m.gos && m.reps === 1 && Math.abs(m.S - S1) < 0.01 && m.pk === 1 && m.bm === 2, 'gos: ertesi gün doğru → ilk gerçek not (S başlangıç, reps 1), pk 1, bm 2', m);
  const gunA = (m.due - (t0 + DAY)) / DAY;
  ok(gunA >= 2 && gunA <= 4, 'gos: ertesi günün doğrusundan sonra aralık 2–4 gün (9 gün değil)', gunA);
  K.uygula(S, 'n1', yazN('dogru'), m.due + 60000, { b: 2 });
  ok(S.items.n1.m.reps === 2 && S.items.n1.m.S > S1 * 1.5, 'gos: üçüncü cevap normal FSRS büyümesi', S.items.n1.m);
  // aynı gün yanlış, ertesi gün doğru: ilk gerçek not doğru (S başlangıç), lapse sayılmaz
  const S2 = yeniS({ n1: { seit: t0, tanit: t0 } });
  K.uygula(S2, 'n1', yazN('yanlis'), t0 + 15 * 60000, { b: 2 });
  ok(S2.items.n1.m.gos === 1 && S2.items.n1.m.S < 1, 'gos: aynı gün yanlış → geçici, S küçük', S2.items.n1.m);
  K.uygula(S2, 'n1', yazN('dogru'), t0 + DAY, { b: 2 });
  ok(Math.abs(S2.items.n1.m.S - S1) < 0.01 && !S2.items.n1.m.lapses && !S2.items.n1.m.gos, 'gos: ertesi gün doğru → başlangıç S, lapse yok', S2.items.n1.m);
  // aynı gün doğru, ertesi gün yanlış: ilk gerçek not yanlış → S küçük, vade yarın
  const S3 = yeniS({ n1: { seit: t0, tanit: t0 } });
  K.uygula(S3, 'n1', yazN('dogru'), t0 + 15 * 60000, { b: 2 });
  K.uygula(S3, 'n1', yazN('yanlis'), t0 + DAY, { b: 2 });
  ok(S3.items.n1.m.S < 1 && !S3.items.n1.m.gos && S3.items.n1.m.due <= K.ertesiGun4(t0 + DAY), 'gos: ertesi gün yanlış → S küçük, vade yarın', S3.items.n1.m);
  // karttan ≥ 4 saat sonra (ya da başka gün) gelen İLK cevap geçici değil
  const S4 = yeniS({ n1: { seit: t0, tanit: t0 } });
  K.uygula(S4, 'n1', yazN('dogru'), t0 + DAY, { b: 2 });
  ok(!S4.items.n1.m.gos && S4.items.n1.m.pk === 1, 'gos: ertesi günkü ilk cevap doğrudan gerçek', S4.items.n1.m);
  // eski (gos'suz) hafıza etkilenmez
  const S5 = yeniS({ n1: { m: h(5, 0.86, { pk: 1 }) } }), r0 = S5.items.n1.m.reps;
  K.uygula(S5, 'n1', yazN('dogru'), T, { b: 2 });
  ok(S5.items.n1.m.reps === r0 + 1 && S5.items.n1.m.S > 5, 'gos: eski hafıza normal güncellenir', S5.items.n1.m);
}

// ---------- 5.12 doğrulama (akış denetimi): gösterilen öğe başka yoldan da sorulmaz ----------
{
  const g = K.gun4(T), kokH = { S: 5, D: 5, last: T - 5 * DAY, due: T - 1000, reps: 2, lapses: 0, lastG: 3, ornek: 'v1' };
  // kök: hatırlatma kartı (rtGun) ya da tanıtım bugün gösterilen fiilin (ve aynı kökün başka fiilinin) kökü bugün sorulmaz
  // (kök yalnız B1 düzensiz fiilde: test bağlamında v3 / v9, ikisi de 'fahren' köküyle)
  const kokH3 = Object.assign({}, kokH, { ornek: 'v3' }); vById.v3.base = 'fahren'; vById.v9 = { id: 'v9', base: 'fahren', tier: 3 };
  ok(K.vadeliler(yeniS({ v3: { m: h(10, 0.95, { due: T + 5 * DAY }) } }, { kok: { fahren: Object.assign({}, kokH3) } }), T).some(v => v.tur === 'kok'), 'kök: kart yokken vadeli (karşılaştırma)');
  const Sk = yeniS({ v3: { m: h(3, 0.6), rtGun: g, rtT: T - 60000 } }, { kok: { fahren: Object.assign({}, kokH3) } });
  ok(!K.vadeliler(Sk, T).some(v => v.tur === 'kok'), 'kök: kartı bugün gösterilen fiilin kökü vadeli değil', K.vadeliler(Sk, T));
  ok(K.vadeliler(Sk, T + DAY).some(v => v.tur === 'kok'), 'kök: ertesi gün vadeli');
  const Sk2 = yeniS({ v3: { m: h(10, 0.95, { due: T + 5 * DAY }) }, v9: { tanit: T - 60000, yarim: 1, yeni4: g } }, { kok: { fahren: Object.assign({}, kokH3) } });
  ok(!K.vadeliler(Sk2, T).some(v => v.tur === 'kok'), 'kök: aynı kökün başka fiili bugün tanıtıldıysa kök vadeli değil', K.vadeliler(Sk2, T));
  vById.v3.base = 'abfahren'; delete vById.v9;
  // metin boşluğu: bugün hatırlatma kartı gösterilen öğe aday değil
  const mi = () => ({ n1: { m: h(10, 0.85, { bm: 2 }) }, n2: { m: h(10, 0.85, { bm: 2 }) }, n3: { m: h(10, 0.86, { bm: 2 }) } });
  const metinSec = S => K.sec({ S, kap: 36, donus: true, gunSay: {} }, { adim: 8, boy: 12, kuyruk: [], gecmis: [{ id: 'n9', tur: 'm', bicim: 'yaz' }], parti: true, kurtarma: true, takilan: true, bolum: 'akis' }, T, () => 0.99);
  const s0 = metinSec(yeniS(mi()));
  if (s0.tur === 'metin') {
    const im = mi(); im.n1.rtGun = g; im.n1.rtT = T - 60000;
    const s1 = metinSec(yeniS(im));
    ok(!(s1.tur === 'metin' && s1.adaylar.includes('n1')), 'metin: kartı bugün gösterilen öğe boşluk adayı değil', s1);
  } else ok(false, 'metin senaryosu kurulamadı (test bağlamı)', s0);
  // artikel: geçici hafıza artikelde de (kart artikeli gösterdi)
  const t0 = new Date(2026, 11, 5, 19, 0).getTime(), yazN = tip => K.notVer({ bicim: 'yaz', tip, sure: 9000, artikel: { sinandi: true, dogru: true } });
  const Sa = yeniS({ n1: { seit: t0, tanit: t0, yeni4: K.gun4(t0) } });
  K.uygula(Sa, 'n1', yazN('dogru'), t0 + 15 * 60000, { b: 2 });
  ok(Sa.items.n1.art && Sa.items.n1.art.gos === 1 && Sa.items.n1.art.due <= K.ertesiGun4(t0), 'gos: karttan 15 dk sonra artikel de geçici (vade yarın)', Sa.items.n1.art);
  K.uygula(Sa, 'n1', yazN('dogru'), t0 + DAY, { b: 2 });
  const ar = Sa.items.n1.art, Sb = yeniS({ n1: { seit: t0, tanit: t0 } });
  K.uygula(Sb, 'n1', yazN('dogru'), t0 + DAY, { b: 2 });
  ok(!ar.gos && ar.reps === 1 && Math.abs(ar.S - Sb.items.n1.art.S) < 0.01 && Math.abs(ar.due - Sb.items.n1.art.due) < DAY / 2, 'gos: ertesi gün artikel ilk gerçek not (kartsız ilk cevapla aynı S / vade)', { ar, kiyas: Sb.items.n1.art });
  // gösterim penceresindeki yanlış takılan girişine (lz) sayılmaz
  const Sl = yeniS({ n1: { seit: t0, tanit: t0 } });
  K.uygula(Sl, 'n1', yazN('yanlis'), t0 + 15 * 60000, { b: 2 });
  ok(!(Sl.items.n1.m.lz || []).length, 'gos: geçici yanlış lz\'ye yazılmaz', Sl.items.n1.m);
  // birleştirme: gösterim alanları son olaydan (yerel eski değer uzaktaki bugünkü kartı / tanıtımı ezmesin)
  const eskiG = K.gun4(T - 3 * DAY);
  const b1 = K.birlestir({ surum: 4, items: { n1: { m: h(3, 0.6), rtGun: eskiG, rtT: T - 3 * DAY }, n2: { tanit: T - 6 * DAY, yarim: 1, yeni4: K.gun4(T - 6 * DAY) }, n3: { tanit: T - 1000, yarim: 1, yeni4: g } } },
    { surum: 4, items: { n1: { m: h(3, 0.6), rtGun: g, rtT: T - 60000 }, n2: { tanit: T - 60000, yarim: 1, yarimGun: g, yeni4: K.gun4(T - 6 * DAY) }, n3: { tanit: T - DAY, yarim: 1, iddia: 1, yeni4: K.gun4(T - DAY) } } });
  ok(b1.items.n1.rtGun === g && b1.items.n1.rtT === T - 60000, 'birleştir: hatırlatma kartı son olaydan (uzaktaki bugünkü kart)', b1.items.n1);
  ok(b1.items.n2.tanit === T - 60000 && b1.items.n2.yarimGun === g, 'birleştir: tanıtım en yeniden (uzaktaki bugünkü yeniden tanıtım)', b1.items.n2);
  ok(b1.items.n3.tanit === T - 1000 && !b1.items.n3.iddia && b1.items.n3.yeni4 === g, 'birleştir: yerel yeni tanıtım uzaktaki eski iddiayı siler', b1.items.n3);
  ok(!K.vadeliler(b1, T).some(v => v.id === 'n1'), 'birleştir: uzakta bugün kartı gösterilen öğe yerelde bugün vadeli değil');
  // "ilk sorusu yarın" ayarı akşam turunda da geçerli (kara kutu denetimi: akşam bugün tanıtılanı soruyordu)
  const ak = new Date(2026, 11, 5, 19, 0).getTime(), sabah = new Date(2026, 11, 5, 9, 0).getTime();
  const Sy = yeniS({ n1: { seit: sabah, tanit: sabah, yeni4: K.gun4(sabah) }, n2: { seit: sabah, tanit: sabah, yeni4: K.gun4(sabah), m: h(1, 0.2) } });
  ok(K.aksamAdaylar(Sy, ak).some(x => x.id === 'n1'), 'akşam (aynı gün ayarı): sabah tanıtılan, hiç sorulmamış kelime aday');
  Sy.einst.ilkSoru = 'yarin';
  const ady = K.aksamAdaylar(Sy, ak).map(x => x.id);
  ok(!ady.includes('n1'), 'akşam ("yarın" ayarı): bugün tanıtılıp hiç sorulmamış kelime aday değil', ady);
  ok(ady.includes('n2'), 'akşam ("yarın" ayarı): bugün tanıtılıp cevaplanmış kelime aday kalır', ady);
}

console.log(fail ? `${fail}/${n} test BAŞARISIZ` : `test_kern: ${n} test geçti`);
process.exit(fail ? 1 : 0);
