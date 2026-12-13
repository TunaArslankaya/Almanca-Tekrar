// v5 akış simülasyonu (Playwright gerekir): node tests/sim_akis.js [zustand.json] [gün=14] [K] [δ=-0.4] [tohum=3]
// K (günlük cevap) verilmezse kayıttaki gerçek tempo (5.12): uygulamanın kapasite() hesabı gibi günlük hedef ya da son 7 çalışılan günün
// cevap ortalaması (büyük olan, ≤ 150), 12'nin katına yuvarlanır. Eski sabit 36, Tuna'nın temposu ~100 olduğundan beri gerçeği göstermiyordu
// (yük 124 / gün, 36 cevapla her akışta birikme büyür); eski senaryo için K'yi elle ver (… 14 36).
// GRAM=0: turdaki gramer yuvası kapalı (varsayılan açık: o.gramVar, cevap tur adımına sayılır, hafızaya yazmaz; birikmede turda 1).
// 12.11: tohum başına 14 günde bm artışı (seviye atlama: yalnız ipucusuz, tam doğru cevap), anlam sorularında ipucusuz / ipuçlu pay,
// GUN + 1. günün vadeli anlam sayısı ve yeniden tanıtım kartı sayısı yazdırılır.
// 14.11: gerçek log (log.csv, son 3000 satır) verilip açılış düzenlemesi (Kern.duzen1411: askı, onarım, emeklilik) yeniden çalıştırılır;
// ek ölçüler: metin boşluğundan gelen bm artışı, gerçek vadeli tekrar payı, askıda, takılan yuvası, aynı öğe günde / turda ≥ 3 kez,
// yeni kelimenin ilk gün görülme sayısı. Simde ısınma yalnız günün ilk 3 cevabında (S.tage[g].n güncellenir).
// Günlük biçim payı (cevap içinde): seçmeli (sec/anla/metinde) · yazma (yaz0/yaz/kalip) · cümle (bos0/bos/cumle) · metin · artikel (flaş/artOb) (14.11: ses yuvası kaldırıldı).
// Gerçek durumun kopyası uygulamada açılır (göç), sonra çekirdek (Kern.sec → notVer → uygula → oturumIsle) günde K cevapla
// (12'lik turlar) simüle edilir. "Gerçek" başarı modeli: σ(logit R + d); seçmeli +0,5, ipuçlu (yaz0 / bos0) δ + 0,2, üretim δ.
// Kabul (tohum ortalaması): vadeli öğe 7. günde ≤ 0,8 × başlangıç; vadeli sayısı 3 gün üst üste artmıyor; kota hiç 0 değil (dönüş turu hariç);
// hafıza başına günde ≤ 1 kalıcı yazım. Günlük sayılar yazdırılır.
const D = require('./surucu');
const path = require('path');
const fs = require('fs');

const arg = process.argv.slice(2);
const dosya = path.resolve(__dirname, '..', arg[0] || 'log/zustand.json');
const GUN = +(arg[1] || 14), TOHUM = +(arg[4] || 3), GRAM = process.env.GRAM !== '0';
let K = +(arg[2] || 0);
// kayıttaki tempo: son günden önceki 7 takvim gününde çalışılan günlerin cevap ortalaması (js/app.js kapasite())
function tempoK(z) {
  const tg = z.tage || {}, son = Object.keys(tg).sort().pop();
  if (!son) return 36;
  const ns = [];
  for (let i = 1; i <= 7; i++) { const g = new Date(Date.parse(son + 'T12:00:00') - i * 864e5).toISOString().slice(0, 10), n = (tg[g] && tg[g].n) || 0; if (n > 0) ns.push(n); }
  const tempo = ns.length ? ns.reduce((a, b) => a + b, 0) / ns.length : 0, hedef = (((z.ayar4 || {}).turHedef) || 2) * (((z.einst || {}).tur) || 12);
  return Math.max(36, Math.round(Math.max(hedef, Math.min(150, tempo)) / 12) * 12);
}
// 15.11 (E1): Tuna'nın log'undan kalibre başarı modeli (25.10–14.11, v5 satırları, sistem notu m ≥ 3; σ(logit R + δ) en çok olabilirlik):
// seçmeli +0,9 · ipuçlu (yaz0 / bos0) −1,2 · ipucusuz (yaz / bos / cumle / kalip) −1,6 · metin boşluğu −2,6 · artikel flaşı −0,7 · artOb −0,1 ·
// kök −1,3 · yeni kelimenin ikinci hatırlaması %70 · gramer %66. KAL=0: eski iyimser model (δ arg[3], varsayılan −0,4; ipuçlu δ + 0,2).
const KAL = process.env.KAL !== '0', DELTA = +(arg[3] || (KAL ? -1.6 : -0.4));
// 5.12: tanıtılan kelime aynı turda sorulmaz; ilk hatırlama (kaynak 'ilk') aynı gün (sonraki turda, ≥ ILK.MS sonra) ilkGun, ertesi gün(ler)
// ilkYarin olasılığıyla doğru (ipucu düğmesi açılırsa +0,1). 13.12 ölçümü (6–12.12 log, 40 ilk hatırlama, ipucu hiç açılmadı): aynı gün
// (10 dk – 10 saat sonra) %50 doğru + %20 küçük → 0,60; aynı gün hiç sorulmayanın ertesi gün ilk cevabı %15 doğru + %23 küçük → 0,25
// (5.12 varsayımı 0,40 iyimserdi); aynı gün bir kez hatırlanan (geçici hafıza m.gos) kelimenin ertesi gün ilk yazma cevabı %67 doğru +
// %25 küçük → gosYarin 0,70 (5.12 simi bunu da ilkYarin + 0,1 sayıyordu: aynı gün hatırlamanın etkisi görünmüyordu).
// OT=n (13.12): günün turları n turluk oturumlara bölünür, oturumlar arası 5 saat (Tuna: günde çoğu 1, bazen 2 oturum, oturumda 2–5 tur;
// varsayılan 0 = bütün gün tek oturum). Kısa oturumda ILK.MS'in etkisi ancak böyle görünür.
const KD = KAL ? { sec: 0.9, ipl: -1.2, ipsz: DELTA, metin: -2.6, art: -0.7, artOb: -0.1, kok: -1.3, ilkGun: 0.60, ilkYarin: 0.25, gosYarin: 0.70, yeni: 0.70, gram: 0.66 }
  : { sec: 0.5, ipl: DELTA + 0.2, ipsz: DELTA, metin: DELTA, art: -0.2, artOb: -0.2, kok: DELTA, ilkGun: 0.75, ilkYarin: 0.6, gosYarin: 0.8, yeni: 0.85, gram: 0.7 };

// ';' ayırıcılı, tırnaklı alanlı CSV (log.csv)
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
async function simule(p, o) {
  return p.evaluate(o => {
    const KD = o.KD;
    const T = window.__tekrar, Kr = T.Kern, DAY = 86400000;
    const sig = z => 1 / (1 + Math.exp(-z)), logit = x => Math.log(x / (1 - x)), kirp = x => Math.min(0.99, Math.max(0.01, x));
    const S0 = JSON.parse(JSON.stringify(T.S));
    delete S0.log; delete S0.pending; delete S0.ghPending;
    const filtre = id => T.gueltig(id + ':x');
    const sonuc = [];
    for (let tohum = 1; tohum <= o.TOHUM; tohum++) {
      const S = JSON.parse(JSON.stringify(S0)), rnd = Kr.tohum(tohum * 7919);
      const gunler = [], yazim = {}, ihlal = [], top = { ilkGun: 0, ilkGunOk: 0, ilkYarin: 0, ilkYarinOk: 0, gosYarin: 0, gosYarinOk: 0, ilkAra: 0, gosterSor: 0, bmArt: 0, ipsz: 0, ipl: 0, mSay: 0, rt: 0, gram: 0, cevap: 0, vadGercek: 0, takilan: 0, gun3: 0, gunOge: 0, gunMax: 0, tur3: 0, turMax: 0, yeniGor: 0, yeniSay: 0, yeniOnemli: 0, yoyoU: 0, yoyoD: 0, hizli4: 0, art: 0, bildi: 0 };
      // 15.11: takılan havuzu (gün başı), yo-yo (tek kalıcı yazımda anlam S ×10 artış (S ≥ 5'ten) / ×0,2 düşüş (S ≥ 7'den))
      top.takBas = Kr.ilerleme(S, Kr.gunBas4(Date.now()) + 15 * 3600000).takilan;
      const yoyo = (S0, S1) => { if (!(S0 > 0) || !(S1 > 0)) return; if (S0 >= 5 && S1 >= 10 * S0) top.yoyoU++; if (S0 >= 7 && S1 <= 0.2 * S0) top.yoyoD++; };
      // 14.11: askıda öğe sayısı (açılışta otomatik askı), aynı öğenin günde / turda görülme sayısı (tanıtım ve yeniden tanıtım kartı dahil)
      top.aski = Object.values(S.items).filter(it => it.askida).length;
      const GERCEK = new Set(['vadeli', 'kurtarma', 'isinma', 'momentum', 'takilan']);
      const IPSZ = /^(yaz|bos|cumle|kalip|metin)$/, IPL = /^(yaz0|bos0)$/;
      const bas = Kr.gunBas4(Date.now()) + 15 * 3600000;   // 19:00
      for (let d = 0; d < o.GUN; d++) {
        let t = bas + d * DAY;
        const g = Kr.gun4(t), gs = { g, metin: 0, kok: 0, kokYeni: 0, yoklama: 0, ekYeni: 0, ekYeniTeklif: true, bonus: 0 };
        // uygulama her gün açılır (kernAc → duzen1411: emeklilik, uzatma; 15.11 düzenleri: takılan havuzu sınırı)
        if (d > 0) Kr.duzen1411(S, t, {});
        const takG = Kr.ilerleme(S, t).takilan;
        const vadeli = new Set(Kr.vadeliler(S, t, filtre).map(v => v.id)).size;
        const durum = { S, kap: o.K, gunSay: gs, donus: false };
        const kt = Kr.kota(durum, t);
        let cevap = 0, yeni = 0, dogru = 0, tekrar = 0, zor = 0, zorDogru = 0; const kats = {}, gExp = {}, yeniIds = [];
        const gor = (id, tExp) => { gExp[id] = (gExp[id] || 0) + 1; tExp[id] = (tExp[id] || 0) + 1; };
        const pay = { sec: 0, yaz: 0, cum: 0, met: 0, art: 0, kok: 0 };
        const payOf = b => /^(sec|anla|metinde)$/.test(b) ? 'sec' : /^(yaz0|yaz|kalip|yoklama)$/.test(b) ? 'yaz' : /^(bos0|bos|cumle)$/.test(b) ? 'cum' : /^(artikel|artOb)$/.test(b) ? 'art' : /^kok/.test(b) ? 'kok' : null;
        for (let tur = 0; tur < Math.ceil(o.K / 12); tur++) {
          if (o.OT && tur > 0 && tur % o.OT === 0) t += 5 * 3600000;   // 13.12: yeni oturum (5 saat sonra; öğrenme günü 04:00'e kadar sürer)
          const ot = { adim: 0, boy: 12, kuyruk: [], gecmis: [], filtre, gramVar: o.GRAM, bas: t }, tExp = {}, tGoster = {};   // tGoster: bu turda kartı / paneli gösterilenler
          let n = 0, guard = 0;
          while (n < 12 && cevap < o.K && guard++ < 80) {
            // 14.11: günün cevap sayısı (ısınma yalnız günün ilk 3 cevabında; önceden simde her turun başı ısınmaydı)
            S.tage = S.tage || {}; S.tage[g] = Object.assign({}, S.tage[g], { n: cevap });
            const sel = Kr.sec(durum, ot, t, rnd);
            if (sel.tur === 'bitti') break;
            // 5.12: hatırlatma kartı yalnız karttır (cevap değil); öğe bugün sorulmaz
            if (sel.tur === 'hatirlat') { top.rt++; gor(sel.id, tExp); tGoster[sel.id] = 1; t += 6000; continue; }
            if (sel.tur === 'iddia') { delete S.items[sel.id].iddia; continue; }
            if (sel.tur === 'gram') { Kr.oturumIsle(ot, sel, { ergebnis: rnd() < KD.gram ? 'richtig' : 'falsch' }, rnd); n++; cevap++; top.gram++; t += 30000; continue; }
            if (sel.tur === 'parti') {
              const ids = [];
              sel.ids.forEach(id => {
                // yoklama (19.11: her yeni kelimede ön test): adayın YOK_P'si biliniyor (varsayılan 0,6; Tuna 9–19.11 A1 / uluslararası
                // kelimede 10/11). Bilinmeyen ön test de bir cevap, ardından tanıtım
                if ((sel.yoklama || []).includes(id)) {
                  n++; cevap++; ot.adim++;
                  if (rnd() < o.YOK_P) { Kr.uygula(S, id, Kr.notVer({ bicim: 'yoklama', tip: 'yoklama' }), t, {}); top.bildi = (top.bildi || 0) + 1; (top.bildiIds = top.bildiIds || {})[id] = 1; return; }
                }
                const it = S.items[id], yarim = !!(it && it.yarim);
                S.items[id] = Object.assign(it || { seit: t }, { tanit: t, yarim: 1 }, yarim ? { yarimGun: g } : { yeni4: g });
                ids.push(id); yeni++; yeniIds.push(id); gor(id, tExp); tGoster[id] = 1; t += 8000; if (Kr.onemOf(id) === 1) top.yeniOnemli++;
              });
              Kr.partiBasladi(ot, ids, rnd);
              ot.yoklama = (ot.yoklama || 0) + (sel.yoklama || []).length; gs.yoklama += (sel.yoklama || []).length;
              continue;
            }
            if (sel.tur === 'metin') {
              ot.metin = true; gs.metin++;
              const k = Math.min(4, 12 - n, sel.adaylar.length);
              for (let i = 0; i < k; i++) {
                const id = sel.adaylar[i], h = S.items[id].m, ok = rnd() < sig(logit(kirp(Kr.R(h, t))) + KD.metin);
                if (h.due <= t || Kr.R(h, t) < 0.9) {
                  const bm0 = h.bm || 0, S0 = h.S, out = Kr.uygula(S, id, Kr.notVer({ bicim: 'metin', tip: ok ? 'dogru' : 'yanlis', sure: rnd() < 0.7 ? 4000 : 9000 }), t, { b: 3 });
                  if (out.m && out.m.yazildi) yoyo(S0, S.items[id].m.S);
                  if ((S.items[id].m.bm || 0) > bm0) { top.bmArt++; top.bmMetin = (top.bmMetin || 0) + 1; }
                  if (out.m && out.m.yazildi) { const kk = d + '|' + id + '|m'; yazim[kk] = (yazim[kk] || 0) + 1; }
                }
                n++; cevap++; tekrar++; pay.met++; top.mSay++; top.ipsz++; if (ok) dogru++; ot.adim++; ot.gecmis.push({ id, bicim: 'metin', tur: 'metin' });
                gor(id, tExp); if (h.due <= t) top.vadGercek++;
                t += 15000;
              }
              continue;
            }
            const it = S.items[sel.id] || {};
            let p, sonuc, ilkTur = null;
            // 4.12: harf ipucu gizli düğmede; Tuna IP_AC olasılığıyla açar (varsayılan 0,5), açmazsa ipucusuz biçim (yaz0 → yaz, bos0 → bos)
            let bic = sel.bicim;
            if (sel.tur === 'm' && /^(yaz0|bos0)$/.test(bic) && !(rnd() < o.IP_AC)) bic = bic === 'yaz0' ? 'yaz' : 'bos';
            if (sel.tur === 'art') { top.art++; p = it.art && it.art.S ? sig(logit(kirp(Kr.R(it.art, t))) + (sel.bicim === 'artOb' ? KD.artOb : KD.art)) : 0.6; const ok = rnd() < p; sonuc = { bicim: sel.bicim, tip: 'flas', dogru: ok, sure: 2000 }; }
            else if (sel.tur === 'kok') { const kk = S.kok[sel.base] || {}; p = kk.S ? sig(logit(kirp(Kr.R(kk, t))) + KD.kok) : 0.6; sonuc = { bicim: sel.bicim, tip: 'stamm', yanlis: rnd() < p ? 0 : 2 }; }
            else {
              const yeniOge = !(it.m && it.m.S);
              const off = /^(sec|anla|metinde)$/.test(bic) ? KD.sec : /0$/.test(bic) ? KD.ipl : KD.ipsz;
              const ilkBugun = sel.neden === 'ilk' && it.tanit && Kr.gun4(it.tanit) === g;
              // geçici hafızalı (m.gos: aynı gün hatırlandı) öğenin ertesi günkü ilk gerçek cevabı: R modeli değil, ilk hatırlama olasılığı (+0,1: aynı gün bir kez üretti)
              const gos = !!(it.m && it.m.gos) && !ilkBugun && sel.neden !== 'ilk';
              ilkTur = sel.neden === 'ilk' ? (ilkBugun ? 'ilkGun' : 'ilkYarin') : gos ? 'gosYarin' : null;
              p = ilkTur ? Math.min(0.95, KD[ilkTur] + (/0$/.test(bic) ? 0.1 : 0) + (/^(sec|anla|metinde)$/.test(bic) ? 0.25 : 0)) : yeniOge ? KD.yeni : sig(logit(kirp(Kr.R(it.m, t))) + off);
              if (ilkTur) { top[ilkTur]++; if (ilkBugun) top.ilkAra += (t - it.tanit) / 60000; }
              const ok = rnd() < p, n_ = T.byId[sel.id] && !T.byId[sel.id].plOnly;
              const artSinandi = n_ && (sel.bicim === 'sec' || /^yaz/.test(sel.bicim));
              // cevap süresi: Tuna'nın ipucusuz doğrularının ~%70'i ≤ 6 sn (D6 hızlı not 4)
              sonuc = { bicim: bic, tip: ok ? 'dogru' : 'yanlis', sure: rnd() < 0.7 ? 4000 : 9000, zor: !!sel.zor, artikel: artSinandi && ok ? { sinandi: true, dogru: rnd() < (it.art && it.art.S ? sig(logit(kirp(Kr.R(it.art, t))) + KD.art) : 0.6), verilen: 'der', dogrusu: T.byId[sel.id].art } : null };
            }
            let not = Kr.notVer(sonuc);
            if (ilkTur && not.m >= 3) top[ilkTur + 'Ok']++;
            // "göster → sor" ihlali: bu turda kartı / sonuç panelinde doğrusu gösterilen öğe aynı turda yeniden soruldu
            if (tGoster[sel.id]) top.gosterSor++;
            const bm0 = (it.m && it.m.bm) || 0, S0 = it.m && it.m.S;
            if (not.hizli && not.m === 4) top.hizli4++;
            const out = Kr.uygula(S, sel.id, not, t, { b: sel.b, ipucu: /^(yaz0|bos0)$/.test(bic) });
            if (out.m && out.m.yazildi) yoyo(S0, S.items[sel.id].m.S);
            gor(sel.id, tExp);
            if (GERCEK.has(sel.kaynak)) top.vadGercek++;
            if (sel.kaynak === 'takilan') top.takilan++;
            if (sel.tur === 'm') {
              top.mSay++; if (IPSZ.test(bic)) top.ipsz++; else if (IPL.test(bic)) top.ipl++;
              if (((S.items[sel.id].m && S.items[sel.id].m.bm) || 0) > bm0) top.bmArt++;
            }
            ['m', 'a', 'k'].forEach(x => { if (out[x] && out[x].yazildi) { const kk = d + '|' + (x === 'k' ? sel.base : sel.id) + '|' + x; yazim[kk] = (yazim[kk] || 0) + 1; if (yazim[kk] > 1) ihlal.push(kk); } });
            const erg = not.ergebnis || (sonuc.tip === 'dogru' ? 'richtig' : 'falsch');
            if (sel.zor) { zor++; if (erg === 'richtig') zorDogru++; }
            const kat = sel.tur + ':' + (sel.neden || sel.kaynak) + ':' + sel.bicim; kats[kat] = (kats[kat] || 0) + 1;
            { const pk = payOf(sel.bicim); if (pk) pay[pk]++; }
            Kr.oturumIsle(ot, sel, { ergebnis: erg }, rnd);
            if (erg !== 'richtig' && sel.tur !== 'kok') tGoster[sel.id] = 1;   // sonuç paneli doğrusunu (isimde artikeliyle) gösterdi
            if (sel.tur === 'kok') gs.kok++;
            n++; cevap++;
            if (sel.neden !== 'ilk') { tekrar++; if (erg !== 'falsch') dogru++; }
            t += 15000;
          }
          t += o.TUR_ARA;   // turlar arası (5.12: varsayılan 1 dk — Tuna turları art arda çözüyor; eskiden 10 dk)
          Object.values(tExp).forEach(c => { if (c >= 3) top.tur3++; top.turMax = Math.max(top.turMax, c); });
        }
        top.cevap += cevap;
        Object.values(gExp).forEach(c => { top.gunOge++; if (c >= 3) top.gun3++; top.gunMax = Math.max(top.gunMax, c); });
        yeniIds.forEach(id => { top.yeniSay++; top.yeniGor += gExp[id] || 0; });
        const mVad = Kr.vadeliler(S, t, filtre).filter(v => v.tur === 'm').length, aVad = Kr.vadeliler(S, t, filtre).filter(v => v.tur === 'art').length;
        gunler.push({ genc: kt.genc, birikme: kt.birikme, d, vadeli, takG, zor, zorDogru, q: kt.q, sebep: kt.sebep, yeni, cevap, pay, dogru: tekrar ? Math.round(dogru / tekrar * 100) : null, kats: o.DBG ? kats : null, son: o.DBG ? [mVad, aVad] : null });
      }
      top.vadSon = Kr.vadeliler(S, bas + o.GUN * DAY, filtre).filter(v => v.tur === 'm').length;
      top.vadSonArt = Kr.vadeliler(S, bas + o.GUN * DAY, filtre).filter(v => v.tur === 'art').length;
      // 15. gün vadelinin bileşimi (5.12): başlangıçta hafızada olan · bu sürede tanıtılan · ön testte bilinen (ilk tekrarı ≤ 14 g: 2. hafta dalgası)
      { const vs = Kr.vadeliler(S, bas + o.GUN * DAY, filtre).filter(v => v.tur === 'm').map(v => v.id), bi = top.bildiIds || {};
        top.vadBildi = vs.filter(id => bi[id]).length; top.vadEski = vs.filter(id => !bi[id] && S0.items[id] && S0.items[id].m && S0.items[id].m.S).length; top.vadYeni = vs.length - top.vadBildi - top.vadEski; delete top.bildiIds; }
      top.askiSon = Object.values(S.items).filter(it => it.askida).length;
      if (o.DBG) { const hy = h => h && h.S ? 1 / Math.min(60, Math.max(1, 1.9 * h.S)) : 0, dg = { eski: [0, 0, 0, 0, 0, 0], yeni: [0, 0, 0, 0, 0, 0] };
        Object.entries(S.items).forEach(([id, it]) => { if (!(it.m && it.m.S) || it.askida) return; const g = S0.items[id] && S0.items[id].m && S0.items[id].m.S ? 'eski' : 'yeni', x = dg[g];
          x[0]++; x[1] += hy(it.m) + hy(it.art); x[it.m.S < 2 ? 2 : it.m.S < 7 ? 3 : it.m.S < 21 ? 4 : 5]++; });
        top.sonDag = dg; }
      top.takSon = Kr.ilerleme(S, bas + o.GUN * DAY).takilan;
      // havuz sınırının askıya aldıkları (E4: sebep takildi) ve bunların önemli (onem 1) olanları
      const tkA = Object.entries(S.items).filter(([, it]) => it.askida && it.askida.sebep === 'takildi');
      top.askiTak = tkA.length; top.askiTak1 = tkA.filter(([id]) => Kr.onemOf(id) === 1).length;
      sonuc.push({ tohum, gunler, top, ihlal: Object.entries(yazim).filter(([, v]) => v > 1).map(([k]) => k) });
    }
    return sonuc;
  }, o);
}

(async () => {
  const b = await D.tarayici();
  if (!b) { console.log('Playwright yok, atlandı.'); process.exit(0); }
  if (!fs.existsSync(dosya)) { console.log('durum dosyası yok:', dosya); process.exit(0); }
  const Z = fs.readFileSync(dosya, 'utf8');
  if (!K) { K = tempoK(JSON.parse(Z)); console.log(`K verilmedi: kayıttaki tempo → günde ${K} cevap`); }
  const p = await D.sayfa(b, { zustand: Z });
  await p.waitForTimeout(400);
  // 14.11: gerçek log (yanındaki log.csv, son 3000 satır) uygulamaya verilir ve açılış düzenlemesi (Kern.duzen1411: metin boşluğu onarımı)
  // log'la yeniden çalışır (uygulamada S.log açılışta hazırdır; testte localStorage'a yazmak yerine sonradan verilir). LOG=0: log yok.
  // E1 deneme: KAL_L=x → Kern.KAL.lambda (anlam aralığının kişisel kalibrasyon payı); açılış düzenlemesinden önce
  const KAL_L = process.env.KAL_L != null ? +process.env.KAL_L : null;
  if (KAL_L != null) { await p.evaluate(l => { window.__tekrar.Kern.KAL.lambda = l; }, KAL_L); console.log(`Kern.KAL.lambda = ${KAL_L}`); }
  const logDosya = path.join(path.dirname(dosya), 'log.csv');
  if (process.env.LOG !== '0' && fs.existsSync(logDosya)) {
    const satir = csvOku(fs.readFileSync(logDosya, 'utf8').replace(/^\uFEFF/, ''));
    const bas = satir.shift() || [], log = satir.slice(-3000).map(r => Object.fromEntries(bas.map((k, i) => [k, r[i] || ''])));
    const d = await p.evaluate(log => { const T = window.__tekrar; T.S.log = log; delete T.S.onarim1411; return T.duzen1411 ? T.duzen1411() : null; }, log);
    if (d) console.log(`açılış düzenlemesi: askı ${(d.aski || []).length} (bu açılışta) · onarım ${(d.onarim || []).length}: ${(d.onarim || []).map(x => x.id + ' ' + x.S0.toFixed(1) + '→' + x.S1.toFixed(1)).join(', ')} · emekli ${d.emekli} · uzatma ${d.uzat}`);
  }
  {
    const ilk = await p.evaluate(() => { const T = window.__tekrar; return T.ilerleme ? T.ilerleme() : null; });
    if (ilk) console.log(`açılışta: askıda ${ilk.askida} (oto ${ilk.askiOto}) · emekli ${ilk.emekli} · takılan ${ilk.takilan} · vadeli anlam ${ilk.vadeli} / artikel ${ilk.vadeliArt} · ipucusuz bilinen ${ilk.ipucusuz} · önemli ${ilk.onemli.n}'den bilinen ${ilk.onemli.bilinen}`);
  }
  console.log(`başarı modeli: ${KAL ? 'kalibre (Tuna log)' : 'eski'} ${JSON.stringify(KD)}`);
  const r = await simule(p, { GUN, K, DELTA, TOHUM, GRAM, KD, DBG: !!process.env.DBG, YOK_P: process.env.YOK_P != null ? +process.env.YOK_P : 0.6, IP_AC: process.env.IP_AC != null ? +process.env.IP_AC : 0.5, TUR_ARA: (process.env.TUR_ARA != null ? +process.env.TUR_ARA : 1) * 60000, OT: +(process.env.OT || 0) });
  const fehler = [];
  // Yük ölçütleri tohumların ORTALAMASI üzerinden: tek tohumun 7. gün değeri gürültülü (aynı kodda 10 tohumda 57–81;
  // HEAD'de bile 10 tohumun 5'i tek başına ölçütü aşıyordu). Tohum başına değerler yazdırılır; kota ve yazım kuralı tohum başına.
  const ort = a => a.reduce((x, y) => x + y, 0) / a.length;
  r.forEach(x => {
    console.log(`tohum ${x.tohum}: gün · vadeli · takılan · kota (sebep) · yeni · cevap · doğruluk · zor soru (doğru) · pay %: seçmeli / yazma / cümle / metin / artikel`);
    const yz = (a, c) => c ? Math.round(a / c * 100) : 0;
    x.gunler.forEach(g => console.log(`  ${String(g.d + 1).padStart(2)}  ${String(g.vadeli).padStart(3)}  ${String(g.takG).padStart(2)}  ${g.q} (${g.sebep} g${g.genc} b${g.birikme})  ${g.yeni}  ${g.cevap}  ${g.dogru == null ? '–' : '%' + g.dogru}  ${g.zor} (${g.zorDogru})  ${['sec', 'yaz', 'cum', 'met', 'art'].map(k => yz(g.pay[k], g.cevap)).join('/')}${g.kats ? '  ' + JSON.stringify(g.kats) + ' gün sonu m/art vadeli ' + g.son : ''}`));
    x.gunler.forEach(g => { if (!g.q) fehler.push(`tohum ${x.tohum}: ${g.d + 1}. gün kota 0`); });
    if (x.ihlal.length) fehler.push(`tohum ${x.tohum}: günde ikinci kalıcı yazım: ${x.ihlal.slice(0, 5).join(', ')}`);
  });
  const gunSay = Math.min(...r.map(x => x.gunler.length));
  const v = Array.from({ length: gunSay }, (_, d) => ort(r.map(x => x.gunler[d].vadeli)));
  console.log(`ortalama vadeli: ${v.map(x => x.toFixed(1)).join(' ')}`);
  if (process.env.DBG) ['eski', 'yeni'].forEach(g => { const m = i => (r.reduce((a, x) => a + x.top.sonDag[g][i], 0) / r.length); console.log(`son durum (${g === 'eski' ? 'baştan beri hafızada' : 'bu sürede giren'}): öğe ${m(0).toFixed(0)} · günlük yük ${m(1).toFixed(1)} · S<2 ${m(2).toFixed(0)} · 2–7 ${m(3).toFixed(0)} · 7–21 ${m(4).toFixed(0)} · ≥21 ${m(5).toFixed(0)}`); });
  if (process.env.DBG) { const kt = {}; r.forEach(x => x.gunler.forEach(g => Object.entries(g.kats || {}).forEach(([k, n]) => { const kk = k.split(':').slice(0, 2).join(':'); kt[kk] = (kt[kk] || 0) + n / r.length; }))); console.log('kaynak dağılımı (tohum ortalaması, cevap): ' + Object.entries(kt).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${k} ${n.toFixed(0)}`).join(' · ')); }
  // gerçek birikme: dünden kalan vadeli (Kern.kota birikme: vade < bugünün 04:00'ü; takılan ve askı hariç). 5.12'den beri yanlış cevap ve
  // geçici ilk hatırlama "yarın 04:00"e yazıldığından oturum başındaki vadeli sayısı bugünün işini de içerir: büyüme ölçütü birikmeden
  const vb = Array.from({ length: gunSay }, (_, d) => ort(r.map(x => x.gunler[d].birikme)));
  console.log(`ortalama birikme (dünden kalan): ${vb.map(x => x.toFixed(0)).join(' ')}`);
  {
    const tp = k => ort(r.map(x => x.top[k]));
    console.log(`seviye (tohum ortalaması, ${GUN} gün): bm artışı ${tp('bmArt').toFixed(1)} (metin boşluğundan ${(r.reduce((a, x) => a + (x.top.bmMetin || 0), 0) / r.length).toFixed(1)}) · anlam sorusu ${tp('mSay').toFixed(0)}: ipucusuz %${(100 * tp('ipsz') / (tp('mSay') || 1)).toFixed(0)} · ipuçlu %${(100 * tp('ipl') / (tp('mSay') || 1)).toFixed(0)} · yeniden tanıtım ${tp('rt').toFixed(1)} · gramer ${tp('gram').toFixed(0)} · ${GUN + 1}. gün vadeli anlam ${tp('vadSon').toFixed(0)} (artikel ${tp('vadSonArt').toFixed(0)}) = baştan beri hafızada ${tp('vadEski').toFixed(0)} + bu sürede tanıtılan ${tp('vadYeni').toFixed(0)} + ön testte bilinen ${tp('vadBildi').toFixed(0)}`);
    // 14.11 ölçüleri: gerçek vadeli tekrar payı (vadeli / kurtarma / ısınma / momentum / takılan yuvası / vadeli metin boşluğu), askı, takılan yuvası,
    // aynı öğe günde ≥ 3 kez görülen (öğe-gün) payı ve en çok, turda ≥ 3 kez (öğe-tur) sayısı, yeni kelimenin ilk gününde görülme ortalaması
    console.log(`15.11 (tohum ortalaması, ${GUN} gün): yeni ${tp('yeniSay').toFixed(1)} · ön testte bildi ${tp('bildi').toFixed(1)} (önemli ${tp('yeniOnemli').toFixed(1)}; günde ${(tp('yeniOnemli') / GUN).toFixed(1)}) · takılan ${tp('takBas').toFixed(0)} → ${tp('takSon').toFixed(1)} · yo-yo ↑${tp('yoyoU').toFixed(1)} ↓${tp('yoyoD').toFixed(1)} · hızlı not 4: ${tp('hizli4').toFixed(1)} · artikel payı %${(100 * tp('art') / (tp('cevap') || 1)).toFixed(1)}`);
    console.log(`5.12 göster → sor (tohum ortalaması): aynı turda gösterilip sorulan ${tp('gosterSor').toFixed(1)} · ilk hatırlama aynı gün ${tp('ilkGun').toFixed(1)} (doğru %${(100 * tp('ilkGunOk') / (tp('ilkGun') || 1)).toFixed(0)}, karttan ortalama ${(tp('ilkAra') / (tp('ilkGun') || 1)).toFixed(0)} dk sonra) · aynı gün hiç sorulmadan ertesi gün(ler) ${tp('ilkYarin').toFixed(1)} (doğru %${(100 * tp('ilkYarinOk') / (tp('ilkYarin') || 1)).toFixed(0)}) · aynı gün hatırlanıp ertesi gün ${tp('gosYarin').toFixed(1)} (doğru %${(100 * tp('gosYarinOk') / (tp('gosYarin') || 1)).toFixed(0)}) · hatırlatma kartı ${tp('rt').toFixed(1)}`);
    console.log(`takılan askısı (havuz sınırı): ${tp('askiTak').toFixed(1)} (önemli ${tp('askiTak1').toFixed(1)})`);
    console.log(`tekrar (tohum ortalaması): gerçek vadeli tekrar %${(100 * tp('vadGercek') / (tp('cevap') || 1)).toFixed(0)} · askıda ${tp('aski').toFixed(0)} → ${tp('askiSon').toFixed(0)} · takılan yuvası ${tp('takilan').toFixed(1)} · aynı öğe günde ≥ 3: %${(100 * tp('gun3') / (tp('gunOge') || 1)).toFixed(1)} (en çok ${Math.max(...r.map(x => x.top.gunMax))}) · turda ≥ 3: ${tp('tur3').toFixed(1)} (en çok ${Math.max(...r.map(x => x.top.turMax))}) · yeni kelime ilk gün ${(tp('yeniGor') / (tp('yeniSay') || 1)).toFixed(1)} kez (${tp('yeniSay').toFixed(0)} yeni)`);
  }
  // turda biçim payı (bütün tohum ve günler): seçmeli ve yazma oranı (6.11, S4: seçmeli yalnız tanıtım günü / ilk tekrar)
  {
    const top = k => r.reduce((a, x) => a + x.gunler.reduce((b, g) => b + (k ? g.pay[k] : g.cevap), 0), 0), N = top(null) || 1, yz = k => (top(k) / N * 100).toFixed(1);
    console.log(`turda biçim payı (cevap ${N}): seçmeli %${yz('sec')} · yazma %${yz('yaz')} · cümle %${yz('cum')} · metin %${yz('met')} · artikel %${yz('art')} · kök %${yz('kok')}`);
  }
  // Ölçütler birikme yüksekken (başlangıç > denge) anlamlı; denge ≈ 2,5 × günlük cevap (K=36 → 90): düşük başlangıçta vadeli dengeye kadar çıkabilir
  const denge = 2.5 * K, tavan = Math.max(v[0], denge);
  // başlangıç durumunun günlük yükü (anlam + artikel hafızası; aralık ≈ 1,9 × S, en çok 60 gün): yük > K ise günde K cevapla vadeli dengeye inemez,
  // o zaman ölçüt "büyümüyor": 2. haftada son gün ≤ 1,1 × 8. gün (gerçek kayıt 18.10: 202 öğe, yük ≈ 40 > 36)
  // anlam + artikel hafızası (artikel flaşı da günlük cevaptan yer; 26.10'da yalnız anlamla yük 33 görünüp vadeli 117'de sabitti)
  const hy = h => h && h.S ? 1 / Math.min(60, Math.max(1, 1.9 * h.S)) : 0;
  const yuk = Object.values(JSON.parse(Z).items || {}).reduce((a, x) => a + hy(x.m) + hy(x.art), 0);
  const asiri = yuk > K;
  console.log(`başlangıç günlük yükü ≈ ${yuk.toFixed(1)} (K=${K})${asiri ? ': kapasite aşılıyor, büyüme ölçütü' : ''}`);
  // birikme inmeli (7. gün ≤ 0,8 × başlangıç): yalnız günlük yük kapasitenin altındayken anlamlı
  if (!asiri && v.length >= 7 && v[0] > denge && v[6] > 0.8 * v[0]) fehler.push(`ortalama: 7. gün vadeli ${v[6].toFixed(1)} > 0,8 × ${v[0].toFixed(1)}`);
  // 5.12: yük > K iken ölçüt gerçek birikmeden (dünden kalan): 2. haftanın son 3 gününde ortalama ≤ bir günlük kapasite (K). Eski ölçüt
  // (oturum başı vadeli, 14. gün ≤ 1,1 × 8. gün) bilgi olarak yazılır: o sayı artık bugünün 04:00'e yazılmış işini de içeriyor (yanlış cevap ve
  // geçici ilk hatırlama "yarın 04:00"), ve eski akışın simi tanıtılan kelimelerin çoğuna hafıza yazmadığı için (m:ikinci 29 / 109 tanıtım)
  // yeni kelime yükünü eksik sayıyordu (14 gün sonunda bu sürede giren öğelerin günlük yükü 8,8; dürüst akışta 42,5).
  if (asiri && vb.length >= 14) {
    const son3 = (vb[11] + vb[12] + vb[13]) / 3;
    console.log(`birikme (dünden kalan) son 3 gün ortalaması ${son3.toFixed(1)} · bir günlük kapasite ${K} · oturum başı vadeli 8. gün ${v[7].toFixed(1)} → 14. gün ${v[13].toFixed(1)} (× ${(v[13] / v[7]).toFixed(2)})`);
    if (son3 > K) fehler.push(`ortalama: yük > K iken birikme bir günlük kapasiteyi aşıyor: son 3 gün ${son3.toFixed(1)} > ${K}`);
  }
  // yankı dalgası: ilk günlerde cevaplanan kartlar 8–12 gün sonra birlikte döner (+15–25, sonra iner); büyüme sayılmaz.
  // Büyüme ölçütü: ikinci haftanın (8–14. gün) ortalaması başlangıcı aşmasın, son gün başlangıcı aşmasın
  if (!asiri && v.length >= 14 && ort(v.slice(7, 14)) > tavan) fehler.push(`ortalama: 2. hafta ortalama vadeli ${ort(v.slice(7, 14)).toFixed(0)} > tavan ${tavan.toFixed(0)}`);
  if (!asiri && v.length >= 14 && v[13] > tavan) fehler.push(`ortalama: 14. gün vadeli ${v[13].toFixed(1)} > tavan ${tavan.toFixed(0)}`);
  if (p.hatalar.length) fehler.push('sayfa hataları: ' + p.hatalar.join(' | '));
  await b.close();
  if (fehler.length) { console.log('HATA:\n  ' + fehler.join('\n  ')); process.exit(1); }
  console.log(`sim_akis geçti (${GUN} gün, K=${K}, δ ${DELTA}, ${TOHUM} tohum)`);
})();
