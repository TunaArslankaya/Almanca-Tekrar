// Almanca Tekrar v5 çekirdeği: tek hafıza (m) + artikel (art) + kök (kok), soru merdiveni, sistem notu, seçim, kota, göç.
// DOM'suz ve saf: tarayıcıda global `Kern`, Node'da module.exports. Rastgelelik dışarıdan (rnd) verilir.
// Tasarım: TASARIM.md / v5 spesifikasyonu (§3 merdiven, §4 puanlama, §5 seçim, §8 göç).
(function (root, factory) {
  const FSRS = root.FSRS || (typeof require === 'function' ? require('./fsrs.js') : null);
  const api = factory(FSRS);
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Kern = api;
})(this, function (FSRS) {
  'use strict';

  const DAY = 86400000, SAAT = 3600000;
  // 12.11: ısınma / momentumda düşürülmeyen güçlü öğe (basamak). 14.11 (D4): bm şartı kalktı, R 0,85 (bm 1'de kalan S 44–76 öğeler
  // ısınmada hep ipuçlu yaz0 alıyordu; vadeli güçlülerin %31'i birikme gecikmesiyle R 0,85–0,9 arasında)
  const GUCLU = { S: 7, R: 0.85 };
  const MAX_ARALIK = 60;   // gün: hiçbir tekrar aralığı bundan uzun olmaz (17.10, Tuna: 94 gün çok uzun)
  const sig = z => 1 / (1 + Math.exp(-z));
  const logit = p => Math.log(p / (1 - p));
  const kirp = (x, a, b) => Math.min(b, Math.max(a, x));

  // ================= Bağlam (uygulamadan) =================
  // kind(id) 'n'|'v'|'w'|'p' · tierOf · byId/vById/wById · istNdek · istRefl · base(id) (fiil kökü) · plOnly ·
  // trKey (Türkçe anlam anahtarı) · lemma · uluslararasi · uniteKonu (ünite ya da konu kelimesi) · konu(id) ·
  // ablaut(id) · stark(id) (düzensiz) · uniteSira() · BLITZ_ORDER · VERB_ORDER · tazeCumle · goetheLuecke ·
  // lueckeVar (hedef G.luecke ile cümlede bulunur) · kontextVar · lesenWort() · LEX (has) ·
  // duzenli(id) (8.11: düzenli fiil, Präteritum -te; kök sorusu sorulmaz) ·
  // edatliFiil(id) (6.11, S3 kalip: edatlı ya da yalnız Dativ isteyen fiil; verilmezse vById[id].obj'dan) · artObVar(id) (artOb sorusu kurulabilir; varsayılan true) ·
  // karisan(id) (14.11: Tuna'nın bu öğeyle karıştırdığı öğeler, karismaTablosu; varsayılan []) · uniteAktif() (14.11: aktif ünitelerin öğeleri; varsayılan uniteSira)
  // Kayıt alanları (build, 14.11): rang, onem (1 önemli · 2 orta · 3 nadir), onemP (sürekli puan, küçük = önemli), nadir, koru, kl, tr, de
  const VARSAY = {
    kind: id => id[0] === 'v' ? 'v' : id[0] === 'w' ? 'w' : id[0] === 'p' ? 'p' : 'n',
    tierOf: () => 2, byId: {}, vById: {}, wById: {},
    istNdek: () => false, istRefl: () => false, base: id => id, plOnly: () => false,
    trKey: () => '', lemma: () => '', uluslararasi: () => false, uniteKonu: () => false, konu: () => '',
    ablaut: () => '', stark: () => false, uniteSira: () => [], BLITZ_ORDER: [], VERB_ORDER: [],
    tazeCumle: () => true, goetheLuecke: () => false, lueckeVar: () => true, kontextVar: () => true,
    lesenWort: () => [], LEX: { has: () => false }, duzenli: () => false,
    edatliFiil: id => edatliObj(((C.vById || {})[id] || {}).obj), artObVar: () => true,
    karisan: () => [], uniteAktif: null,
  };
  // fiil verisinin obj alanı: [{p:'von', k:'D'}, {k:'A'}, …] → edatlı tümleç ya da Akkusativ'siz Dativ (helfen, danken, begegnen)
  function edatliObj(obj) {
    obj = Array.isArray(obj) ? obj : [];
    return obj.some(o => o && o.p) || (obj.some(o => o && o.k === 'D' && !o.p) && !obj.some(o => o && o.k === 'A' && !o.p));
  }
  let C = Object.assign({}, VARSAY);
  function init(ctx) { C = Object.assign({}, VARSAY, ctx || {}); return api; }

  // ================= Zaman: öğrenme günü 04:00'te başlar =================
  const tagStr = t => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const gun4 = t => tagStr(t - 4 * SAAT);
  // öğrenme gününün başı (04:00) ve ertesi öğrenme günü 04:00
  const gunBas4 = t => { const d = new Date(t - 4 * SAAT); d.setHours(4, 0, 0, 0); return d.getTime(); };
  const ertesiGun4 = t => { const d = new Date(t - 4 * SAAT); d.setDate(d.getDate() + 1); d.setHours(4, 0, 0, 0); return d.getTime(); };
  const gunFark = (a, b) => Math.round((new Date(a + 'T12:00:00') - new Date(b + 'T12:00:00')) / DAY);

  const R = (h, t) => h && h.S ? FSRS.retrievability(Math.max(0, (t - h.last) / DAY), h.S) : 0;

  // ================= Puanlama (§4) =================
  // biçim ofseti c: doğru cevapta büyüme R_ef = σ(logit R + c) ile; zor biçime negatif c yok
  // 6.11 (S3): artOb (artikel öbek içinde üretim) 0 · kalip (Türkçe kalıp → fiil + edat yazma) 0
  // 4.12 (6 inceleme: ipuçlu doğru S'i ipucusuz kadar büyütüyordu, ×2,1 / ×2,4; ipuçlu doğrudan sonraki ipucusuz cevap %42–49 doğru):
  // yaz0 / bos0 0,5 → 1,5 (seçmeli gibi; artık yalnız ipucu düğmesi açıldıysa bu biçimde kalır) ve büyüme tavanı ipuçluda ×1,6
  const OFS = { sec: 1.5, anla: 0.5, metinde: 0.5, yaz0: 1.5, bos0: 1.5, yaz: 0, bos: 0, cumle: 0, metin: 0, yoklama: 0, artikel: 0.5, artOb: 0, kalip: 0, kokSec: 1.0, kok: 0, kokSatz: 0 };
  const KISMI = 0.7;                      // yazım / yavaşlık: not 3, büyüme biraz az, D değişmez
  const PK_BICIM = new Set(['yaz', 'bos', 'cumle', 'metin', 'yoklama', 'kalip']);
  const SECMELI = new Set(['sec', 'anla', 'metinde']);
  const SECMELI_VADE = 3;   // gün (S4): pk 0 öğede seçmeli doğrusundan sonra vade en çok t + 3 gün (seçmeli hafızayı az büyütür)
  const KOK_BICIM = new Set(['kok', 'kokSatz', 'kokSec']);
  const YAVAS = 15000, COK_HIZLI = 400, FLAS_SURE = 8000;
  // zor soru (26.10): ipucusuz biçim ve bu sürede doğruysa anlam notu 4; daha yavaşsa normal 3 + 'yavaş'
  const ZOR_YAVAS = { yaz: 25000, bos: 40000, cumle: 120000 };
  const W_RET = { 0.8: 1.15, 0.85: 1, 0.9: 0.8 };
  const PK_KAPI_S = 21;   // 14.11 (D4): pk kapısı (pk 0 → 7 g, pk 1 → 14 g) yalnız S bunun altındayken
  // 14.11 (D6): ipucusuz biçimde (yaz, bos, cumle, metin, kalip) bu sürede tam doğru → not 4 (FSRS kolay: D düşer; not 3 D'yi hiç
  // değiştirmiyordu, 59 öğe D ≥ 9'da kalıyordu). Seviye (bm) kuralı aynı: yalnız ipucusuz tam doğru.
  const HIZLI_MS = 6000, HIZLI_BICIM = new Set(['yaz', 'bos', 'cumle', 'metin', 'kalip']);
  // 15.11 (E2, yo-yo: tek hızlı doğru S 8 → 145, tek yanlış S 22 → 1,9): hızlı not 4 yalnız S ≥ 7 ve bm ≥ 2 öğede; anlam S'i tek doğru cevapla
  // en çok ×2,5 büyür (ya da +1); güçlü öğede (S ≥ 21, pk ≥ 1) tek yanlış S'i en çok ×0,4'e indirir (FSRS lapse yerine yumuşak düşüş;
  // vade yarın, sonraki soru ipucusuz: E5)
  const HIZLI_KAPI = { S: 7, bm: 2 }, BUYUME_TAVAN = 2.5, BUYUME_TAVAN_IPUCLU = 1.6, YUMUSAK = { S: 21, pk: 1, kat: 0.4 }, YUMUSAK7 = { S: 7, kat: 0.25 };
  // 15.11 (E1) kişisel kalibrasyon (Tuna'nın log'u 25.10–14.11, v5 anlam satırları; sistem notu m ≥ 3 ~ σ(logit R + δ), en çok olabilirlik):
  // seçmeli +0,9 · ipuçlu (yaz0 / bos0) −1,2 · ipucusuz (yaz / bos / cumle / kalip) −1,6 · metin boşluğu −2,6. Model üretimi abartıyor
  // (R 0,85–0,95 → gerçek ipucusuz %62). Anlam hafızasının aralığı hedef R'yi bu kaymanın lambda kadarıyla yükselterek hesaplanır:
  // R_hedef = σ(logit(ret) − lambda · ipsz) (ret 0,85, lambda 0,1 → 0,87: aralık ≈ ×0,85); tam düzeltme (lambda 1, ×0,2) yükü üç katına
  // çıkarır. Kalibre simde (14 gün, K 36): lambda 0 / 0,1 / 0,25 / 0,5 → bm artışı 42 / 53 / 58 / 74, ipuçlu %47 / %43 / %40 / %36,
  // 15. gün vadeli anlam 87 / 98 / 107 / 117 (eski sürüm 98): 0,1 yükü artırmadan seviye ilerlemesini ve ipucusuz payı iyileştiriyor.
  // tests/sim_akis.js aynı δ'larla gerçek başarıyı modelleyip lambda'yı seçer (Kern.KAL değiştirilebilir: simde deneme için).
  const KAL = { sec: 0.9, ipl: -1.2, ipsz: -1.6, metin: -2.6, lambda: 0.1 };
  const retAnlam = ret => { const l = KAL.lambda || 0; return l ? sig(logit(ret || 0.85) - l * KAL.ipsz) : ret; };
  // gerçek başarı tahmini (biçim sınıfına göre): ilerleme / tahmin için
  const Rgercek = (r, bicim) => { const d = SECMELI.has(bicim) ? KAL.sec : bicim === 'metin' ? KAL.metin : /0$/.test(bicim || '') ? KAL.ipl : KAL.ipsz; return sig(logit(kirp(r, 0.001, 0.999)) + d); };
  // 14.11 (D10): bağlam biçimleri (metin boşluğu, cümlede boşluk, tam cümle); S ≥ BAGLAM_S öğede buradaki ek / çekim / eş anlamlı hatası
  // anlam hafızasını sıfırlamaz (en çok not 2): Veränderung S 22 → 2, Projekt (Projekten) S 22 → 2,8, können (kann) …
  const BAGLAM = new Set(['metin', 'bos', 'bos0', 'cumle']), BAGLAM_S = 20;
  const EK_ET = /^(çekim|artikel\/çekim|artikel \/ ek|ek|hâl|umlaut|yardımcı fiil|fazla artikel|kaynaştırma|eş anlamlı|başka biçim|yazım|mastar eki)$/;

  // §4.5: FSRS + c, yanlışta yarın 04:00, yeni öğe gününde en geç yarın, pk kapısı (pk0 → 7 g, pk1 → 14 g)
  // opts: { yeniGun, pkSay, kapisiz, tavan, yumusak } — pk/pkGun yalnız pkSay (sayılan biçim, ipucusuz, başarılı) ise ve günde en çok +1.
  // 15.11 (E2): tavan (doğruda S ≤ max(tavan × S, S + 1)), yumusak (yanlışta S ≥ yumusak × S: güçlü öğenin yumuşak düşüşü);
  // (E1) retAralik: aralığın hedef R'si (anlam hafızası: retAnlam)
  // kapisiz: pk kapısı yok (artikel hafızası: pk'si hiç artmaz, 26.10'a kadar hiçbir artikel 7 günü aşamıyordu); yine ≤ MAX_ARALIK
  function guncelle(h, g, t, ret, c, opts) {
    opts = opts || {};
    ret = ret || 0.85;
    // 5.12: geçici hafıza (h.gos: tanıtım kartından sonraki ilk saatlerde, aynı gün yazıldı) ilk GERÇEK cevapta (opts.ilkGercek: ertesi gün
    // ya da ≥ 4 saat sonra) baştan kurulur: o cevap FSRS'in ilk notudur (S 2,3 → 3 gün). Yoksa aynı günkü hatırlama tam tekrar sayılıp
    // ertesi günün tek doğrusu aralığı 9 güne çıkarıyordu (0 → 1 → 10 gün; şimdi 0 → 1 → 4 → 13).
    const eski = h && h.S && !opts.ilkGercek ? h : null;
    const f = FSRS.review(eski || {}, g, t, ret, { c: g >= 2 ? (c || 0) : 0, uzun: true });
    if (eski && g >= 2 && opts.tavan) f.S = Math.min(f.S, Math.max(opts.tavan * eski.S, eski.S + 1));
    if (eski && g === 1 && opts.yumusak) f.S = Math.max(f.S, opts.yumusak * eski.S);
    const n = Object.assign({}, h || {}, { S: f.S, D: f.D, last: t, reps: f.reps, lapses: f.lapses, lastG: g });
    if (opts.ilkGercek) delete n.gos;
    const pk0 = (h && h.pk) || 0;
    n.pk = pk0;
    if (opts.pkSay && g >= 3 && n.pkGun !== gun4(t)) { n.pk = pk0 + 1; n.pkGun = gun4(t); }
    let due;
    if (g === 1) due = ertesiGun4(t);
    else {
      let gun = Math.min(FSRS.intervalDays(n.S, opts.retAralik || ret), MAX_ARALIK);   // en uzun aralık 60 gün (B1 ufku; %85 hedefte aralık ≈ 1,9 × S olur, 94 gün çok uzun)
      // kapı bu cevaptan sonraki pk ile: bu cevap üretim kanıtıysa (pk 0 → 1) aralık ≤ 14 g; kanıtsız ≤ 7 g
      // 14.11 (D4): pk kapısı yalnız S < 21 (S 92–129 öğeler 7–14 günde bir geliyordu: haftada ~53 tekrar, kapısız ~16)
      if (!opts.kapisiz && n.S < PK_KAPI_S) { if (n.pk === 0) gun = Math.min(gun, 7); else if (n.pk === 1) gun = Math.min(gun, 14); }
      due = t + gun * DAY;
    }
    if (opts.yeniGun) due = Math.min(due, ertesiGun4(t));
    n.due = Math.max(due, t);
    return n;
  }

  // §4.2 sonuç → not. sonuc: { bicim, tip, sure (ms), artikel: {sinandi, dogru, verilen, dogrusu, eksik}, etiketler[], yanlis (Stammform), kokYanlis }
  // tip: dogru | yazim | mastar | umlaut | hal | edat | donuslu | cekim | karisma | cumleFast | cumleYanlis | yanlis | bos | goster | bilmiyorum | yoklama | flas | stamm
  function notVer(sonuc) {
    const s = sonuc || {}, b = s.bicim, c = OFS[b] || 0, et = (s.etiketler || []).slice();
    const art = s.artikel || null;
    const aNot = () => art && art.sinandi ? (art.dogru ? 3 : 1) : null;
    const artEt = () => { if (art && art.sinandi && !art.dogru) et.push(art.eksik || !art.verilen ? 'artikel eksik' : `artikel ${art.verilen} → ${art.dogrusu}`); };
    const r = (m, a, ergebnis, x) => Object.assign({ bicim: b, m, a, k: null, c, ca: b === 'sec' ? OFS.artikel : 0, ck: 0, ergebnis, etiketler: et }, x || {});
    const secmeli = SECMELI.has(b);
    switch (s.tip) {
      case 'flas': {
        // artOb (S3): artikel öbek içinde yazılır (yalnız art hafızası, ofset 0; yazdığı için yavaşlık eşiği 15 sn)
        const ob = b === 'artOb', ca = ob ? OFS.artOb : OFS.artikel;
        if (!s.dogru) return r(null, 1, 'falsch', { ca });
        const yavas = (s.sure || 0) > (ob ? YAVAS : FLAS_SURE);
        if (yavas) et.push('yavaş');
        return r(null, 3, 'richtig', { ca: ca + (yavas ? KISMI : 0) });
      }
      case 'stamm': {
        const y = s.yanlis || 0;
        return r(null, null, y === 0 ? 'richtig' : y === 1 ? 'fast' : 'falsch', { k: y === 0 ? 3 : y === 1 ? 2 : 1, ck: OFS[b] || 0 });
      }
      case 'yoklama': {
        et.push('yoklama');
        // kelime biliniyor; artikel yanlışsa log sözleşmesi: fast + 'artikel der → die' (yine de "zaten biliyorsun")
        if (art && art.sinandi && !art.dogru) { artEt(); return r(4, 1, 'fast', { c: 0 }); }
        return r(4, art && art.sinandi ? 4 : null, 'richtig', { c: 0 });
      }
      // 5.12: ön testte hoşgörü içinde yazım / biçim hatası: kelime biliniyor ama sağlam değil → not 3 (ilk hafıza kısa vadeli; tanıtım ve kota yok)
      case 'yoklamaYazim': {
        et.push('yoklama');
        if (art && art.sinandi && !art.dogru) artEt();
        return r(3, aNot(), 'fast', { c: 0 });
      }
    }
    // kök (çekim) sorusunda bilmiyorum / boş / göster: kök hafızası cezalanır, anlam hafızası değil
    if (KOK_BICIM.has(b) && ['bos', 'goster', 'bilmiyorum'].includes(s.tip)) { et.push('bilmiyorum'); return r(null, null, 'falsch', { k: 1, ck: OFS[b] || 0 }); }
    if (secmeli && s.sure != null && s.sure < COK_HIZLI) { et.push('sayılmadı'); return r(null, null, null); }
    switch (s.tip) {
      case 'dogru':
        // 14.11 (D7): yalnız artikel hatası (kelime doğru) anlam bm'sini kilitlemez: yalnizArt (uygula bm koşulu); log sözleşmesi aynı (fast)
        if (art && art.sinandi && !art.dogru) { artEt(); return r(3, 1, 'fast', { yalnizArt: true }); }
        if (secmeli && (s.sure || 0) > YAVAS) { et.push('yavaş'); return r(3, aNot(), 'richtig', { c: c + KISMI }); }
        // zor soru (sözleşme §2): ipucusuz biçim, doğru, yavaş değil → 4 (FSRS kolay); yavaşsa normal 3
        if (s.zor === true && ZOR_YAVAS[b]) {
          if ((s.sure || 0) > ZOR_YAVAS[b]) { et.push('yavaş'); return r(3, aNot(), 'richtig'); }
          return r(4, aNot(), 'richtig', { zor: true });
        }
        // D6: ipucusuz ve hızlı tam doğru → 4 (ipucu / yardım / itiraz uygula'da 3'e iner)
        if (HIZLI_BICIM.has(b) && s.sure != null && s.sure > 0 && s.sure <= HIZLI_MS && !s.ipucu && !s.yardim) return r(4, aNot(), 'richtig', { hizli: true });
        return r(3, aNot(), 'richtig');
      case 'yazim': et.unshift('yazım'); artEt(); return r(3, aNot(), 'fast', { c: c + KISMI });
      case 'mastar': et.unshift('mastar eki'); return r(3, null, 'fast', { c: c + KISMI });
      // 8.11: kelimede umlaut / hâl / çekim hatası varken artikel de ayrı notlanır (kelime ≈, artikel ✗ → a1 + 'artikel der → die';
      // önceden a null: artikel hafızası ne cezalanıyor ne ödüllendiriliyordu, log'da da artikel hatası yoktu)
      // 4.12: umlaut düşmesi çoğunlukla klavye (Türkçe klavyede ä yok; 6 inceleme: düşmelerin 14/15'i ä): yazım gibi not 3, büyüme az
      case 'umlaut': et.unshift('umlaut'); artEt(); return r(3, aNot(), 'fast', { c: c + KISMI });
      case 'hal': et.unshift('hâl'); artEt(); return r(2, aNot(), 'fast');
      case 'edat': et.unshift('edat'); return r(1, null, 'falsch');
      case 'donuslu': et.unshift('dönüşlü'); return r(1, null, 'falsch');
      case 'cekim': if (!et.length) et.push('çekim'); artEt(); return r(2, aNot(), 'fast', s.kokYanlis ? { k: 1 } : null);
      // 5.12: tek harf uzaktaki BAŞKA kelime (Stadt ← Staat, reichen ← reihen): düz yanlış değil, küçük hata (m2: büyüme yok, lapse değil)
      case 'karisma': if (!et.length) et.push('karışma'); artEt(); return r(2, aNot(), 'fast');
      // 5.12: aranan yerine eş anlamlısını yazdı, "tekrar dene"den sonra da bulamadı: anlam biliniyor, kelime üretilemedi → not 2
      case 'esAnlam': if (!et.length) et.push('eş anlamlı'); return r(2, null, 'fast');
      case 'cumleFast': return r(3, null, 'fast');
      case 'cumleYapi': return r(2, null, 'fast');   // fiil yeri / kelime sırası: kelimeler doğru ama yapı yanlış (26.10 denetim: m3 doğruyla aynıydı)
      case 'cumleYanlis': return r(1, null, 'falsch');
      case 'bos': case 'goster': case 'bilmiyorum': et.push('bilmiyorum'); return r(1, null, 'falsch');
      default: return r(1, null, 'falsch');   // yanlış: isim yanlışsa artikel güncellenmez
    }
  }

  // günde tek kalıcı yazım: her hafıza (m, art, kok) öğrenme gününün ilk değerlendirilen cevabıyla güncellenir
  // opts: { ipucu, b, yeniGun, aksam, aksamYanlis, aksamArtYanlis } → { yazildi, aksam, m:{R, S}, a, k, seviyeOnce, seviyeSonra }
  // Akşam istisnası (opts.aksam): bugün tanıtılan öğede, ya da o hafıza bugün yanlış / fast iken (hafıza lastG ≤ 2 ve bugün yazılmış,
  // ya da uygulamanın log'dan bildirdiği: anlam için opts.aksamYanlis, artikel için opts.aksamArtYanlis) o hafıza bugün yazılmış olsa da
  // akşam BİR kez daha yazılır (öğrenme adımı). 8.11: istisna hafıza başına (yalnız artikel ya da kök / dinleme / cümle atölyesi hatası
  // anlam hafızasını yeniden yazdırmaz); vade yarın 04:00'e yalnız bugün yeni öğede, akşam cevabı da yanlış / fast ise ya da o hafızanın
  // bugünkü kaydı yanlış / fast ise çekilir (log'dan bildirilen sonraki hatada doğru akşam cevabı uzun aralığı çökertmez).
  // Kök hafızası ve diğer öğeler kurala bağlı kalır.
  function aksamHakki(S, id, t, opts, tur) {
    const it = S.items[id], g = gun4(t);
    if (!it) return false;
    if (it.tanit && gun4(it.tanit) === g) return true;
    const bugunYanlis = h => !!(h && h.S && h.gun === g && (h.lastG || 3) <= 2);
    if (tur === 'm') return !!(opts && opts.aksamYanlis) || bugunYanlis(it.m);
    if (tur === 'art') return !!(opts && opts.aksamArtYanlis) || bugunYanlis(it.art);
    if (opts && (opts.aksamYanlis || opts.aksamArtYanlis)) return true;
    return [it.m, it.art].some(bugunYanlis);
  }
  // biçimin basamağı (8.11): bm sorulan biçimin basamağını aşmaz (seçim B3 iken cümle bulunamayıp yazmaya düşen soru bm'yi 3 yapmasın);
  // bos0 ipuçlu boşluk (kelime / fiil çipi ekranda): seviye atlatmaz (yaz0 gibi; 'bedava seviye yok')
  const BICIM_B = { sec: 1, anla: 1, metinde: 1, yaz0: 2, yaz: 2, kalip: 2, yoklama: 2, bos0: 3, bos: 3, metin: 3, cumle: 4 };
  const IPUCLU_BICIM = new Set(['yaz0', 'bos0']);
  // 5.12 "göster → sor" kuralı: ekranda gösterilen öğe (tanıtım kartı, hatırlatma kartı, sonuç panelindeki doğrusu, artikel kural kartı)
  // aynı turda sorulmaz. Tanıtılan kelimenin ilk sorusu ("ilk hatırlama", sec kaynak 'ilk'): en erken başka bir turda ve tanıtımdan
  // ILK.MS sonra (S.einst.ilkSoru === 'yarin' ise aynı gün hiç), yoksa ertesi gün; ipucusuz (yaz0 / bos0'da harf ipucu düğmede).
  // Tanıtımdan ILK.GUN günden fazla geçtiyse kelime yeniden tanıtılır (yeniSira: yarım). "Biliyorum" denen kelime (it.iddia) en erken
  // ertesi gün ön testle sorulur (kartı gördüğü gün sormak ölçmez); süresi dolmaz.
  // 13.12 (Tuna: "gösterdiğin kelimeyi yalnız ertesi gün ya da akşam sormak ters tepmiş olabilir"): ILK.MS 10 → 3 dk. 6–12.12 log:
  // Tuna'nın oturumları kısa (tur ~2 dk, oturum çoğu 2–5 tur), 10 dk kuralıyla tanıtılan 36 kelimenin 13'ü aynı gün hiç sorulmadı ve ertesi
  // günkü ilk (ipucusuz) cevapları %15 doğru (+%23 küçük) çıktı; aynı gün bir kez hatırlananlar ertesi gün yazmada %67 doğru (+%25 küçük).
  // Sonraki turda ≥ 3 dk kuralı kelimelerin ~%90'ına aynı gün hatırlama verir (≥ 10 dk: %58); yine aynı turda değil (arada ~15 cevap).
  const ILK = { MS: 3 * 60e3, TUR: 4, GUN: 3, GOSTERIM_SAAT: 4 };
  const gosterimYakin = (it, t) => !!(it && it.tanit && gun4(it.tanit) === gun4(t) && t - it.tanit < ILK.GOSTERIM_SAAT * SAAT);
  // tanıtılmış, anlam hafızası henüz yok: ilk sorusunu bekliyor (yeni sıraya / yarıma girmez)
  const ilkAcik = (it, t) => !!(it && it.tanit && !(it.m && it.m.S) && !askidaMi(it) && !a1Mi(it)
    && (it.iddia || t == null || gunFark(gun4(t), gun4(it.tanit)) <= ILK.GUN));
  // şimdi sorulabilecek ilk hatırlamalar (en eski tanıtım önce). o: oturum (o.gosterilen: bu turda tanıtılanlar; o.bas: tur başı)
  function ilkBekleyen(S, t, o) {
    o = o || {};
    const g = gun4(t), yarin = ((S.einst || {}).ilkSoru) === 'yarin', out = [];
    Object.entries(S.items || {}).forEach(([id, it]) => {
      if (!ilkAcik(it, t) || C.kind(id) === 'p' || (o.filtre && !o.filtre(id))) return;
      const bugun = gun4(it.tanit) === g;
      if (bugun && (it.iddia || yarin || t - it.tanit < ILK.MS || (o.gosterilen && o.gosterilen[id]) || (o.bas != null && it.tanit >= o.bas))) return;
      out.push({ id, tanit: it.tanit, bugun, iddia: !!it.iddia });
    });
    return out.sort((a, b) => a.tanit - b.tanit);
  }
  // bugün tanıtılıp ilk sorusu sonraya kalanlar (arayüz: tur sonu / boş ekran bilgisi): { n, enErken (ms; aynı gün sorulabilecekse) }
  function ilkDurum(S, t) {
    const g = gun4(t), yarin = ((S.einst || {}).ilkSoru) === 'yarin';
    const L = Object.values(S.items || {}).filter(it => ilkAcik(it, t));
    const bugun = L.filter(it => gun4(it.tanit) === g && !it.iddia);
    return { n: L.length, bugun: bugun.length, iddia: L.filter(it => it.iddia).length,
      enErken: !yarin && bugun.length ? Math.min.apply(null, bugun.map(it => it.tanit + ILK.MS)) : null };
  }
  function uygula(S, id, not, t, opts) {
    opts = opts || {};
    const it = S.items[id] = S.items[id] || { seit: t };
    const ret = (S.einst && S.einst.ret) || 0.85, g = gun4(t), out = { yazildi: false, aksam: false, seviyeOnce: seviye(it, id) };
    const yeniGun = opts.yeniGun != null ? opts.yeniGun : !!(it.tanit && gun4(it.tanit) === g);
    // 5.12 (Tuna: "kelimeyi veriyor, hemen sonra soruyor; bunun ezberle ne alakası var"): tanıtım kartından sonraki ilk GÖSTERİM_SAAT saat
    // içindeki cevap (aynı gün, sonraki turdaki ilk hatırlama) üretim kanıtı değil: pk artmaz, bm en çok 1, vade en geç yarın (yeniGun).
    // Gerçek kanıt ertesi günün (ya da akşam turunun, ≥ 4 saat) ipucusuz cevabı.
    const gosterim = gosterimYakin(it, t);
    const aksamM = !!opts.aksam && aksamHakki(S, id, t, opts, 'm'), aksamA = !!opts.aksam && aksamHakki(S, id, t, opts, 'art');
    const yaz = (h, not_, c, pkSay, aksamOk, kapisiz, ek) => {
      const once = R(h, t);
      // istisna yalnız günün daha erken bir oturumunda (≥ 4 saat önce) yazılmış hafızaya: akşam ilk kez sorulup yanlış yapılan öğenin
      // aynı turdaki yeniden sorusu ikinci kez yazmasın (26.10, e2e_aksam)
      const ist = aksamOk && h && h.S && h.gun === g && h.aksam !== g && t - h.last >= 4 * SAAT;
      if (h && h.gun === g && !ist) return { h, r: { R: once, S: h.S, yazildi: false } };
      // akşam istisnasında vade yalnız gerekiyorsa yarın 04:00 (bugün yeni: yeniGun; akşam cevabı ya da bugünkü kayıt yanlış / fast)
      const kisa = ist && (not_ <= 2 || (h.lastG || 3) <= 2);
      const n = guncelle(h, not_, t, ret, c, Object.assign({ yeniGun: yeniGun || kisa, pkSay, kapisiz }, ek));
      n.gun = g;
      if (ist) { n.aksam = g; out.aksam = true; }
      out.yazildi = true;
      return { h: n, r: { R: once, S: n.S, yazildi: true, aksam: !!ist } };
    };
    // 14.11 (D6): hızlı not 4 yalnız ipucusuz, itirazsız (yardım / ipuçlu biçim / itiraz → 3)
    // 15.11 (E2): ve yalnız oturmaya başlamış, ipucusuz yazmayı kanıtlamış öğede (S ≥ 7, bm ≥ 2)
    const hm = it.m && it.m.S ? it.m : null;
    if (not.hizli && not.m === 4 && (opts.ipucu || opts.itiraz || IPUCLU_BICIM.has(not.bicim) || !hm || hm.S < HIZLI_KAPI.S || (hm.bm != null ? hm.bm : bmBaslat(hm)) < HIZLI_KAPI.bm))
      not = Object.assign({}, not, { m: 3, hizli: false });
    // 14.11 (D10): S ≥ 20 öğede bağlamdaki ek / çekim / eş anlamlı hatası anlamı sıfırlamaz: en çok küçük hata notu (2)
    if (not.m === 1 && BAGLAM.has(not.bicim) && it.m && (it.m.S || 0) >= BAGLAM_S && (not.etiketler || []).some(e => EK_ET.test(e)))
      not = Object.assign({}, not, { m: 2 });
    if (not.m != null) {
      let x;
      const tkOnce = takildiMi(it.m);
      if (not.m === 4 && (not.etiketler || []).includes('yoklama') && !(it.m && it.m.S)) {
        // yoklama doğru: kolay başlangıç, pk=1 (kotaya sayılmaz)
        // 8.11: yoklama ipucusuz yazmadır (B2) → bm 2, b 2 (önceden bm 0 kalıyordu: "zaten biliyorsun" denen kelime 7 gün sonra seçmeliye düşüyordu)
        const f = FSRS.review({}, 4, t, ret);
        x = { h: Object.assign({}, it.m || {}, { S: f.S, D: f.D, last: t, due: Math.min(t + FSRS.intervalDays(f.S, ret) * DAY, t + 14 * DAY), reps: 1, lapses: 0, lastG: 4, pk: 1, pkGun: g, gun: g, bm: 2, b: 2 }), r: { R: 0, S: f.S, yazildi: true } };
        out.yazildi = true; delete it.iddia;
      } else {
        // 5.12: hatırlatma kartından sonra aynı gün soru yok (sec: it.rtGun; akşam turu ≥ 8 saat sonra hariç): eski kart ofseti (rtC) kalktı
        // 15.11 (E2): büyüme tavanı; güçlü öğede yumuşak düşüş
        // (S ≥ 21, pk ≥ 1 → ×0,4; ipucusuz kanıtlı S ≥ 7 → ×0,25: S 10 → 1,5 düşüşü haftalarca döngü yapıyordu)
        const yum = hm && hm.S >= YUMUSAK.S && (hm.pk || 0) >= YUMUSAK.pk ? YUMUSAK.kat : hm && hm.S >= YUMUSAK7.S && kanitli(hm) ? YUMUSAK7.kat : 0;
        const ipCevap = !!opts.ipucu || IPUCLU_BICIM.has(not.bicim);
        x = yaz(it.m, not.m, (not.c || 0), PK_BICIM.has(not.bicim) && !opts.ipucu && !gosterim, aksamM, false, { tavan: ipCevap ? BUYUME_TAVAN_IPUCLU : BUYUME_TAVAN, yumusak: yum, retAralik: retAnlam(ret), ilkGercek: !!(hm && hm.gos) && !gosterim });
      }
      const hOnce = it.m;
      it.m = x.h; out.m = x.r;
      // etkin basamak (8.11): seçimin basamağı sorulan biçiminkini aşmaz; ipuçlu biçim (yaz0, bos0) seviye atlatmaz
      const bB = BICIM_B[not.bicim], bEtkin = opts.b && bB ? Math.min(opts.b, bB) : opts.b, ipuclu = !!opts.ipucu || IPUCLU_BICIM.has(not.bicim);
      if (x.r.yazildi) {
        delete it.m.dogrula; delete it.yarim; delete it.iddia;
        // 5.12: karttan sonraki ilk saatlerde yazılan İLK hafıza geçicidir (gos): sonraki gerçek cevap onu baştan kurar (guncelle: ilkGercek)
        if (gosterim && !(hOnce && hOnce.S)) it.m.gos = 1; else if (!gosterim) delete it.m.gos;
        // basamak kapısı: doğru ve ipucusuz cevap bm'yi o basamağa çıkarır; vade bm aralığını aşmaz
        const h = it.m;
        if (h.bm == null) h.bm = hOnce && hOnce.S ? bmBaslat(hOnce) : 0;
        // seviye yalnız tam doğru, ipucusuz ve itirazsız cevapla (26.10: yazım hatalı / küçük hatalı ya da itirazla kazanılan cevap seviye atlatmaz)
        // 14.11 (D7): yalnız artikel hatası (kelime doğru) da anlamda tam doğru sayılır (artikel hafızası ayrıca a1 alır)
        const tamDogru = not.m >= 3 && (not.ergebnis === 'richtig' || !!not.yalnizArt) && !ipuclu && !opts.itiraz;
        const bm0 = h.bm;
        if (tamDogru && bEtkin) h.bm = Math.max(h.bm, gosterim ? Math.min(bEtkin, 1) : bEtkin);
        // 14.11 (D4): çok güçlü öğe (S ≥ 30, lapses ≤ 1) ipucusuz tam doğruda en üst basamağa (60 g); merdiveni basamak basamak çıkmaz
        if (tamDogru && bEtkin && (h.S || 0) >= GUCLU_UST.S && (h.lapses || 0) <= GUCLU_UST.lapses) h.bm = Math.max(h.bm, ustBasamak(id));
        if (h.bm > bm0) h.bmT = t;
        if ((h.S || 0) >= 21 && !((hOnce && hOnce.S) >= 21) && !h.otT && kanitli(h)) h.otT = t;   // 4.12: ipucusuz kanıtla   // "oturdu" (S ilk kez ≥ 21): ilerleme göstergesi
        // 15.11 (E10 için): oturmuş (S ≥ 21) öğe yanlışla düştü: "bu hafta çöken" (ilerleme: oturan − çöken)
        if (not.m === 1 && hOnce && (hOnce.S || 0) >= 21) h.cokT = t;
        // 15.11 (E4): lapse zamanları (son 30 gün; giriş ölçütü). lz'siz eski hafızada ilk lapse'le başlar (öncesi bilinmiyor: eski sayılır)
        // E1: metin boşluğu yanlışı takılan girişine sayılmaz (Tuna'nın metin boşluğu başarısı R 0,9'da %42: zayıf unutma kanıtı)
        if (not.m === 1 && not.bicim !== 'metin' && !gosterim) h.lz = (Array.isArray(h.lz) ? h.lz : []).filter(x => x > t - TAKILAN.GUN * DAY).concat(t);
        else if (Array.isArray(h.lz)) h.lz = h.lz.filter(x => x > t - TAKILAN.GUN * DAY);
        // takılan öğeden çıkış: iki ayrı günde doğru (günde tek kalıcı yazım: her yazım ayrı gün; 15.11: ipuçlu doğru da sayılır, seçmeli
        // sayılmaz); yanlış / küçük hata sıfırlar
        if (tkOnce) {
          if (not.m >= 3 && !SECMELI.has(not.bicim)) { h.tkD = (h.tkD || 0) + 1; if (h.tkD >= TAKILAN.CIKIS) { h.tkL = h.lapses || 0; h.tkT = t; delete h.tkD; } }
          else if (not.m <= 2) h.tkD = 0;
        }
        // art arda doğru kalıcı yazım (zor soru kapısı): doğru ve ipucusuz +1, yanlış / fast (not < 3) 0, ipuçlu doğru değiştirmez
        h.ds = not.m < 3 ? 0 : opts.ipucu || gosterim ? dsOf(hOnce) : dsOf(hOnce) + 1;
        if (not.m >= 2 && h.S) h.due = Math.max(t, Math.min(h.due, h.last + bmAralik(h, id) * DAY));
        // S4 (6.11): seçmeli doğrusu üretim kanıtı değil: pk 0 öğede vade en çok t + 3 gün (yazmada R 0,90 beklenip gerçek %53 idi)
        if (SECMELI.has(not.bicim) && (h.pk || 0) === 0 && h.S) h.due = Math.max(t, Math.min(h.due, t + SECMELI_VADE * DAY));
        // 14.11 (D3): A1–A2 öğe ipucusuz doğru bilindiyse (ya da S ≥ 7) emekli: en üst basamak, 60 g; yanlışta emeklilik kalkar
        // akşam istisnasıyla (bugün yanlış / yeni öğenin ikinci yazımı) emekli olmaz: vade yarın kalır (15.11: A1'de tek doğru yeter)
        if (not.m >= 3 && !x.r.aksam && emekliAday(it, id)) emekliYap(it, id);
        else if (not.m <= 2) delete h.emk;
      }
      if (bEtkin) it.m.b = bEtkin;
    }
    if (not.a != null && C.kind(id) === 'n' && !C.plOnly(id)) {
      // 5.12 (doğrulama): geçici hafıza artikelde de (kart artikeli gösterdi): gösterim penceresindeki ilk yazım gos, sonraki gerçek cevap ilk not
      const aOnce = it.art;
      const x = yaz(it.art, not.a, not.ca, false, aksamA, true, { ilkGercek: !!(aOnce && aOnce.gos) && !gosterim });
      if (x.r.yazildi) { if (gosterim && !(aOnce && aOnce.S)) x.h.gos = 1; else if (!gosterim) delete x.h.gos; }
      // 14.11 (D7): art arda doğru artikel yazımı (dsA): art S ≥ 21 ve son 3 doğru → artikel anlama bağlanır (ayrı flaş yok)
      if (x.r.yazildi) { const a0 = it.art; x.h.dsA = not.a >= 3 ? ((a0 && a0.S ? (a0.dsA != null ? a0.dsA : (a0.lastG || 0) >= 3 ? 1 : 0) : 0) + 1) : 0; }
      it.art = x.h; out.a = x.r;
      if (x.r.yazildi && it.m && it.m.emk) emekliArt(it, id);
    }
    if (not.k != null) {
      const bs = C.base(id), kk = S.kok = S.kok || {};
      const x = yaz(kk[bs] && kk[bs].S ? kk[bs] : null, not.k, not.ck);
      kk[bs] = Object.assign({}, kk[bs] || {}, x.h, { ornek: (kk[bs] && kk[bs].ornek) || id });
      delete kk[bs].yeni;
      out.k = x.r;
    }
    out.seviyeSonra = seviye(it, id);
    return out;
  }

  // ================= Merdiven (§3) =================
  // kapılar basamakla aynı (§3): pk 0 → en çok 2 (Yazıyor), pk 1 → en çok 3 (Cümlede); id verilirse tier-3 isim/diğer
  // (ünite/konu dışı) → en çok 3. Seçmeli / metinde doğrusu S'i büyütse de kelimeyi "Cümlede" yapmaz.
  const seviye = (it, id) => {
    const h = it && it.m;
    if (!h || !h.S) return 0;
    let sv = h.S < 2 ? 1 : h.S < 7 ? 2 : h.S < 21 ? 3 : h.S < 90 ? 4 : (h.pk || 0) >= 2 ? 5 : 4;
    const pk = h.pk || 0;
    if (pk === 0) sv = Math.min(sv, 2); else if (pk === 1) sv = Math.min(sv, 3);
    // "Yazıyor" en az iki değerlendirilmiş cevaptan sonra (tanıtım + tek seçmeli kelimeyi yazıyor yapmasın)
    if (sv === 2 && h.reps != null && h.reps < 2 && !(h.lastG >= 3 && pk >= 1)) sv = 1;
    if (id && C) { try { const k = C.kind(id); if ((k === 'n' || k === 'w') && C.tierOf(id) === 3 && !C.uniteKonu(id)) sv = Math.min(sv, 3); } catch (e) { /* bilinmeyen öğe */ } }
    // seviye kanıtlanan basamağı aşmaz (bm 2 = yazdı → en çok Yazıyor); en üst basamağına çıkmış öğe S'e göre Oturdu / Usta olur
    if (h.bm != null && h.bm < ustBasamak(id)) sv = Math.min(sv, Math.max(1, h.bm));
    return sv;
  };
  // Zor soru (26.10, Tuna: "neredeyse hep biliyorum ama seviye atlamıyor; zor sor, ipucusuz sor, bilirsem seviye atlat"):
  // anlam hafızasında art arda ≥ 2 doğru kalıcı yazım (ds) varken S eşikleri soruyu bm + 1'in altına itiyorsa soru bm + 1'den,
  // ipucusuz biçimle gelir (yaz / bos / cumle). Kapılar (pk, tier-3, ustBasamak, taze cümle, Goethe boşluğu) aynen; S eşikleri
  // normal seçimde değişmez. Seviye yalnız zor soru doğru (not 4, bm yükselir) olunca çıkar.
  const ZOR_DS = 2;
  // eski hafızada ds yoksa son not ≥ 3 → 1
  const dsOf = h => h && h.S ? (h.ds != null ? h.ds : (h.lastG || 0) >= 3 ? 1 : 0) : 0;
  // zor soru basamağı (0 = aday değil)
  function zorHedef(it, id, t) {
    const h = (it && it.m) || {};
    if (!h.S || h.bm == null || h.dogrula || dsOf(h) < ZOR_DS || R(h, t) < 0.5) return 0;
    const pk = h.pk || 0, k = C.kind(id);
    let b = h.bm + 1;
    if (pk === 0) b = Math.min(b, 2); else if (pk === 1) b = Math.min(b, 3);
    if ((k === 'n' || k === 'w') && C.tierOf(id) === 3 && !C.uniteKonu(id)) b = Math.min(b, 3);
    b = Math.min(b, ustBasamak(id));
    if (b >= 3 && !C.tazeCumle(id)) b -= 1;
    if (b === 4 && !C.lueckeVar(id)) b = 3;
    return b >= 2 ? b : 0;
  }
  const ZOR_BICIM = { 2: 'yaz', 3: 'bos', 4: 'cumle' };
  // S4 (6.11, log-hafiza: seçmeli TR→DE'de anlam yanlışı %1,5, yazmada R 0,90 → gerçek %53; m1'den sonra kelime seçmeliye düşüp
  // üretime dönmüyordu): B1 seçmeli yalnız tanıtım gününde, tanıtımdan sonraki ilk kalıcı tekrarda (m.reps ≤ 1) ve klavyesiz turda.
  const secmeliSerbest = (it, t) => {
    const h = (it && it.m) || {};
    return !h.S || (h.reps || 0) <= 1 || !!(it.tanit && t != null && gun4(it.tanit) === gun4(t));
  };
  // bag: { id, t, isinma, momentum, kurtarma, klavyesiz, zorOk } → { b, yenidenTanit, ipuclu?, zor?, bNormal? }
  // zorOk yalnız normal vadeli seçimde (sec adım 6) ve güçlü öğenin ısınma / momentum sorusunda; kurtarma / klavyesiz turda zor soru yok.
  // S4: seçmeli serbest değilse en alt basamak 2; zayıflıkta (kurtarma, R < 0,5, ısınma, momentum) basamak 2 + ipuclu (biçim yaz0)
  // 12.11 (Tuna: "seviye atlamıyor"; 9–12.11 ısınma sorularının 10/12'si S 59–98 öğeye ipuçlu yaz0): güçlü öğe (S ≥ 7, bm ≥ 2, R ≥ 0,9)
  // ısınma / momentumda düşürülmez, ipuçlu olmaz: normal merdiven + zor soru kapısı (günün tek kalıcı yazımı ipuçlu soruya gitmesin)
  // 14.11 (D4): bm şartı yok (S ≥ 7, R ≥ 0,85)
  const gucluMu = (h, r) => (h.S || 0) >= GUCLU.S && r >= GUCLU.R;
  // 15.11 (E5, ipucu döngüsü: vorschlagen pk 3, tek yanlıştan sonra 6 günde 4 kez yaz0, hepsi doğru, hiç ipucusuz sorulmadı): ipucusuz
  // üretim kanıtı (pk ≥ 1 ya da bm ≥ 2) olan öğe zayıflıkta / yanlıştan sonra da ipucusuz sorulur (yaz / bos); yaz0 / bos0 yalnız kanıtsız öğede
  const kanitli = h => !!(h && h.S) && ((h.pk || 0) >= 1 || (h.bm != null ? h.bm : 0) >= 2);
  function basamak(it, bag, rnd) {
    bag = bag || {}; rnd = rnd || Math.random;
    const id = bag.id, h = it.m || {}, S = h.S || 0, r = R(h, bag.t), pk = h.pk || 0, k = C.kind(id);
    let b = S < 2 ? 1 : S < 7 ? 2 : S < 21 ? 3 : 4;
    if (pk === 0) b = Math.min(b, 2); else if (pk === 1) b = Math.min(b, 3);
    if ((k === 'n' || k === 'w') && C.tierOf(id) === 3 && !C.uniteKonu(id)) b = Math.min(b, 3);
    if (h.S && h.bm != null) b = Math.min(b, h.bm + 1);   // basamak kapısı: en çok bir basamak yukarı
    const yenidenTanit = !!(h.S && r < 0.35);
    const kolay = (bag.isinma || bag.momentum) && !gucluMu(h, r);   // ısınma / momentum zayıflığı (güçlü öğede yok)
    let zayif = false;
    if (bag.kurtarma || r < 0.5) { b = 1; zayif = true; }
    if (kolay || h.dogrula) { b -= 1; if (kolay) zayif = true; }
    if (b >= 3 && rnd() < 0.2) b -= 1;
    if (b >= 3 && !C.tazeCumle(id)) b -= 1;
    if (b === 4 && !C.lueckeVar(id)) b = 3;
    if (bag.klavyesiz) b = 1;
    b = Math.max(1, b);
    if (it.a1 && !bag.klavyesiz) b = Math.max(2, b);   // A1: anlam sorulmaz (klavyesiz turda 'sec' serbest, artikeli sınar)
    const bHam = b;   // S4 tabanından önceki merdiven (zor soru kıyası bununla: eski davranış)
    let ipuclu = false;
    // 15.11 (E5): ısınma / momentumda dünün yeni kelimesi (ilk kalıcı tekrar) seçmeli değil: seçmeli yalnız tanıtım gününde
    const serbest = secmeliSerbest(it, bag.t) && !((bag.isinma || bag.momentum) && h.S && !(it.tanit && bag.t != null && gun4(it.tanit) === gun4(bag.t)));
    if (!bag.klavyesiz && !serbest) {
      if (zayif) { b = 2; ipuclu = !kanitli(h); }
      else b = Math.max(2, b);
    }
    if (bag.zorOk && !bag.kurtarma && !kolay && !bag.klavyesiz) {
      const zh = zorHedef(it, id, bag.t);
      if (zh > bHam && zh >= b) return { b: zh, yenidenTanit, zor: true, bNormal: b };
    }
    return ipuclu ? { b, yenidenTanit, ipuclu } : { b, yenidenTanit };
  }
  // §3 biçim tablosu; son: son sorulan biçimler (aynı biçim en çok 2 kez üst üste) → { bicim, uretec } ya da null
  // bag.ipuclu (S4 zayıflık): b 2'de yalnız yaz0 (üst üste sınırına takılırsa taze cümlede bos0)
  // S3 kalip: b 2'de edatlı / hâl isteyen fiilde %50 'kalip' (Türkçe kalıp cümlesi → fiil + edat (+ hâl) yazma)
  function bicimSec(it, b, bag, rnd, son) {
    bag = bag || {}; rnd = rnd || Math.random; son = son || [];
    const id = bag.id, h = it.m || {}, k = C.kind(id), kx = C.kontextVar(id);
    const tekrarli = x => son.length >= 2 && son[son.length - 1] === x && son[son.length - 2] === x;
    // zor soru: yalnız ipucusuz biçim, üreteç yok (düz boşluk / tam cümle); aynı biçim 3. kez üst üste gelecekse null
    const ci = cumleIciMi(id);
    if (bag.zor) { const z = ci && b === 2 ? 'bos' : ZOR_BICIM[b]; return z && !tekrarli(z) ? { bicim: z, uretec: null } : null; }
    let aday;
    // 14.11 (D5): kiplik edatı / bağlaç yalnız cümle içinde: seçmelide metinde, yazmada boşluk (ipuçluda bos0: kelime cümlede verilir),
    // baş harf + uzunluk ipuçlu yaz0 yok (eben / eher)
    if (ci && b >= 2) aday = b >= 4 ? ['cumle', 'bos'] : bag.ipuclu && !kanitli(h) ? ['bos0', 'bos'] : ['bos', 'bos0'];
    else if (ci && !it.a1) aday = kx ? ['metinde', 'sec'] : ['sec'];
    else if (b <= 1) {
      const u = rnd();
      if (it.a1) aday = ['sec'];
      else if (k === 'v') aday = u < 0.5 ? ['sec', 'metinde', 'anla'] : u < 0.7 ? ['anla', 'sec', 'metinde'] : ['metinde', 'sec', 'anla'];
      else aday = u < 0.6 ? ['sec', 'metinde'] : ['metinde', 'sec'];
      if (!kx) aday = aday.filter(x => x !== 'metinde');
    } else if (b === 2) {
      if (bag.ipuclu && !kanitli(h)) aday = C.tazeCumle(id) ? ['yaz0', 'bos0'] : ['yaz0'];
      else if (kanitli(h)) aday = ['yaz'];   // 15.11 (E5): kanıtlı öğe ipucusuz (S < 4 ya da son cevap yanlış olsa da)
      // erken üretim kapısında (pk 0) tutulan, oturmaya başlamış öğe (S ≥ 3): ara sıra fiili / kelimeyi verilen cümle boşluğu (bos0; pk saymaz),
      // böylece göçten sonra da turda cümle gelir (kural 7, 11)
      else if ((h.pk || 0) === 0 && (h.S || 0) >= 3 && h.lastG !== 1 && C.tazeCumle(id) && rnd() < 0.35) aday = ['bos0', (h.S || 0) < 4 ? 'yaz0' : 'yaz'];
      else aday = [(h.S || 0) < 4 || h.lastG === 1 ? 'yaz0' : 'yaz'];
      if (!bag.ipuclu && k === 'v' && C.edatliFiil(id) && rnd() < 0.5) aday = ['kalip'].concat(aday);
    }
    // 12.11: ipucusuz yazmayı kanıtlamış (bm ≥ 2) ve üretimi sayılmış (pk ≥ 1) öğede ipucusuz boşluk S ≥ 7'den (önceden S ≥ 10:
    // bm 2'de S 7–21 olan 38 öğe hep bos0 alıyor, bos0 seviye atlatmıyordu)
    else if (b === 3) aday = [kanitli(h) ? 'bos' : (h.S || 0) < 10 ? 'bos0' : 'bos'];   // 15.11 (E5): kanıtlı öğe ipucusuz boşluk
    else aday = ['cumle'];
    const bicim = aday.find(x => !tekrarli(x));
    if (!bicim) return null;
    let uretec = null;
    if (b === 3 && !ci) {
      if (k === 'n' && C.istNdek(id) && rnd() < 1 / 3) uretec = 'ndek';
      else if (k === 'v' && C.istRefl(id) && rnd() < 1 / 3) uretec = 'refl';
      else if (k === 'v' && C.goetheLuecke(id) && rnd() < 1 / 4) uretec = 'luecke';
    }
    return { bicim, uretec };
  }

  // ================= Seçim (§5) =================
  const wRet = ret => W_RET[ret] != null ? W_RET[ret] : ret <= 0.8 ? 1.15 : ret >= 0.9 ? 0.8 : ret < 0.85 ? 1.15 - (ret - 0.8) * 3 : 1 - (ret - 0.85) * 4;
  // vadeli hafızalar: m (anlam), yalnız art (artikel flaşı), kok (kök)
  function vadeliler(S, t, filtre) {
    const out = [];
    Object.entries(S.items || {}).forEach(([id, it]) => {
      if (filtre && !filtre(id)) return;
      if (C.kind(id) === 'p' || askidaMi(it)) return;   // 14.11 (D2): askıdaki öğe hiçbir vadeli listesine girmez
      // 5.12 "göster → sor": bugün hatırlatma kartı gösterilen öğe (it.rtGun) bugün sorulmaz; anlamı bugün cevaplanan ismin (sonuç paneli
      // artikeli gösterdi) ya da bugün tanıtılan ismin artikeli bugün sorulmaz
      const g = gun4(t);
      if (it.rtGun === g) return;
      if (it.m && it.m.S && it.m.due <= t) out.push({ id, tur: 'm', R: R(it.m, t), due: it.m.due });
      else if (it.art && it.art.S && it.art.due <= t && artUygun(it, id, t) && !(it.m && it.m.gun === g) && !(it.tanit && gun4(it.tanit) === g)) out.push({ id, tur: 'art', R: R(it.art, t), due: it.art.due });
    });
    let _kk = null;
    const kartKok = () => {
      if (_kk) return _kk;
      const gk = gun4(t); _kk = new Set();
      Object.entries(S.items || {}).forEach(([id, it]) => { if (it && (it.rtGun === gk || (it.tanit && gun4(it.tanit) === gk)) && C.kind(id) === 'v') _kk.add(C.base(id)); });
      return _kk;
    };
    Object.entries(S.kok || {}).forEach(([bs, k]) => {
      // düzenli fiilin kökü sorulmaz (8.11: göçten / Partizip hatasından S.kok'a düşen beruhigen, rasieren, stellen … kök sorusu alıyordu)
      if (!k.S || k.due > t || !k.ornek || (filtre && !filtre(k.ornek)) || !kokUygun(k.ornek) || askidaMi((S.items || {})[k.ornek])) return;
      // 5.12 (doğrulama): kartı (hatırlatma / tanıtım: üç biçim + Perfekt) bugün gösterilen fiilin kökü bugün sorulmaz (aynı kökün
      // başka fiili de: abfahren kartı fahren'in biçimlerini gösterir)
      if (kartKok().has(bs)) return;
      out.push({ id: k.ornek, tur: 'kok', base: bs, R: R(k, t), due: k.due });
    });
    return out;
  }
  // bugün kotadan açılan yeni öğe (§5.2): yalnız tanıtılan yeni öğeler (yoklamada kalanlar dahil). Yarım öğeler ve yoklamayı
  // geçenler kotaya sayılmaz; yarımların ayrı sınırı günde en çok 3 (YARIM_GUN, yeniParti)
  const bugunYeni = (S, t) => Object.values(S.items || {}).filter(it => it.yeni4 === gun4(t)).length;
  const YARIM_GUN = 3;
  const bugunYarim = (S, t) => Object.values(S.items || {}).filter(it => it.yarimGun === gun4(t)).length;
  // A1 düğmesinin kurduğu öğe (bilerek m'siz: yalnız artikel hafızası). Düğmenin a1 işaretlediği eski öğe (quelle başka) yarımsa yarım kalır
  const a1Mi = it => !!(it && it.quelle === 'a1');
  // 3+ gün aradan sonra bugün henüz cevap yoksa: dönüş turu (o turda yeni yok)
  function donusMu(S, t) {
    const g = gun4(t), tage = S.tage || {};
    if (tage[g] && tage[g].n) return false;
    const once = Object.keys(tage).filter(d => d < g && tage[d] && tage[d].n).sort().pop();
    return !!once && gunFark(g, once) >= 3;
  }
  // §5.2 kota. durum: { S, kap (günlük hedef, cevap), bonus (bugünkü bonus tur), donus, uniteKalan {kalan, gun} }
  // Basamak kapısı (19.10, Tuna: "kelimeler seviye atlamak yerine 60 gün tekrara düşüyor"): anlam hafızasında bm = doğru (ipucusuz)
  // cevaplanan en yüksek basamak. Aralık bm'ye göre sınırlı (B1 7 g, B2 14 g, B3 30 g, öğenin en üst basamağına ulaştıysa 60 g) ve sonraki
  // soru en çok bir basamak yukarıdan gelir: tek doğru yazma / eski "biliyorum" işareti kelimeyi 2 ay ortadan kaldırmaz, önce cümleye çıkar.
  const BM_ARALIK = [7, 7, 14, 30, MAX_ARALIK];
  // öğenin çıkabileceği en üst basamak: tier-3 isim / diğer (ünite dışı) ve Goethe boşluğu / cümlesi olmayan öğe 3, cümlesi hiç olmayan 2
  function ustBasamak(id) {
    if (!id || !C) return 4;
    try {
      const k = C.kind(id);
      if (C.cumleVar && !C.cumleVar(id)) return 2;
      if ((k === 'n' || k === 'w') && C.tierOf(id) === 3 && !C.uniteKonu(id)) return 3;
      if (C.lueckeVar && !C.lueckeVar(id)) return 3;
    } catch (e) { /* bilinmeyen öğe */ }
    return 4;
  }
  // bm'si olmayan (göçten ya da bu kuraldan önce yazılmış) hafıza: pk 0 → 1, pk ≥ 1 → 2; son cevap doğruysa o basamak
  const bmBaslat = h => Math.max((h.pk || 0) === 0 ? 1 : 2, h.b && h.lastG >= 3 ? h.b : 0);
  // 14.11 (D4): çok güçlü öğe (S ≥ 30, lapses ≤ 1) basamak kapısına takılmaz: aralık sınırı 60 g (Nebel S 98 → 7 g, Wolke S 129 → 14 g idi)
  const GUCLU_UST = { S: 30, lapses: 1 };
  // 4.12: S ≥ 30 kolu ipucusuz kanıt ister (yalnız ipuçlu doğrularla S 55'e çıkan gleichzeitig 45 gün ortadan kalkıyordu)
  const bmAralik = (h, id) => ((h.S || 0) >= GUCLU_UST.S && (h.lapses || 0) <= GUCLU_UST.lapses && kanitli(h)) || (h.bm || 1) >= ustBasamak(id) ? MAX_ARALIK : BM_ARALIK[Math.max(1, h.bm || 1)];
  // Mevcut hafızalarda MAX_ARALIK'tan uzun aralık varsa (eski %85 hesabı) vadeyi last + 60 güne çeker; anlam hafızasında pk kapısını
  // (pk 0 → 7 g, pk 1 → 14 g: göçte uygulanmamıştı) ve basamak kapısını (bm) da uygular; idempotent, her açılışta ucuz
  function aralikKisalt(S, t) {
    let n = 0; const kes = (h, gun) => { if (!(h && h.S && h.due && h.last)) return; const yeni = Math.max(h.last + gun * DAY, t); if (h.due - h.last > gun * DAY && h.due > yeni) { h.due = yeni; n++; } };   // zaten vadeliyse dokunmaz (her açılışta yeniden yazmasın)
    Object.entries(S.items || {}).forEach(([id, it]) => {
      const h = it.m;
      if (h && h.S) {
        if (h.bm == null) h.bm = bmBaslat(h);
        const pk = h.pk || 0;
        kes(h, Math.min(MAX_ARALIK, h.S >= PK_KAPI_S ? MAX_ARALIK : pk === 0 ? 7 : pk === 1 ? 14 : MAX_ARALIK, bmAralik(h, id)));
      }
      kes(it.art, MAX_ARALIK);
    });
    Object.values(S.kok || {}).forEach(h => kes(h, MAX_ARALIK));
    Object.values(S.pakete || {}).forEach(p => kes(p.m, MAX_ARALIK));
    return n;
  }

  // ================= 14.11: önem, askı, emeklilik, takılan çekirdek =================
  // (Tuna 14.11: "sikko kelimeleri ezberliyorum, bildiğim hâlde sürekli tekrar, aynı yerde dönüp duruyorum"; 6 inceleme raporu)
  // Kayıt alanları build'den (yoksa güvenli varsayılan): onem 1 önemli / 2 orta / 3 nadir, onemP küçük = önemli, nadir, koru (Tuna'ya özgü)
  const kayit = id => (C.byId || {})[id] || (C.vById || {})[id] || (C.wById || {})[id] || null;
  const onemOf = id => { const k = kayit(id); return k && k.onem ? k.onem : 2; };
  const onemPOf = id => { const k = kayit(id) || {}; return k.onemP != null ? k.onemP : k.rang != null ? k.rang : 1e9; };
  const nadirMi = id => { const k = kayit(id); return !!(k && k.nadir && !k.koru); };
  // veride önem alanı var mı (build çalışmamışsa otomatik askı ve önem sırası devreye girmez)
  const onemVar = () => [C.byId, C.vById, C.wById].some(o => Object.values(o || {}).some(k => k && k.onem != null));
  // D2 askı: S.items[id].askida = { t, neden: 'oto' | 'el' (, log) }; geri alınca askida = null ve askiGeri = t (arayüz sözleşmesi: null,
  // öbür cihazın eski askısı birleştirmede geri gelmesin). { t, geri: true } biçimi de "geri alındı" sayılır. Birleştirmede son zaman kazanır.
  // Askıdaki öğe vadeli / kurtarma / ısınma / akşam / artikel / kök / metin seçimine ve birikme sayımına girmez.
  const askidaMi = it => !!(it && it.askida && !it.askida.geri);
  function askiyaAl(S, id, neden, t) {
    const it = S.items && S.items[id];
    if (!it || askidaMi(it)) return false;
    it.askida = { t: t || Date.now(), neden: neden === 'oto' ? 'oto' : 'el' };
    return true;
  }
  function askidanAl(S, id, t) {
    const it = S.items && S.items[id];
    if (!it || !askidaMi(it)) return false;
    it.askida = null; it.askiGeri = t || Date.now();
    return true;
  }
  // birleştirme: iki tarafın askı / geri alma olaylarından en yenisi (geri alma zamanı: askiGeri ya da { t, geri }; zamansız null = geri,
  // her askıdan yeni sayılır). Sonuç x'e yazılır.
  function askiBirlestir(x, a, b) {
    const askT = y => y && y.askida && !y.askida.geri ? (y.askida.t || 0) : -1;
    const geriT = y => !y ? -1 : Math.max(y.askiGeri || 0, y.askida && y.askida.geri ? (y.askida.t || 0) : 0, y.askida === null && !y.askiGeri ? Infinity : y.askida === null ? 0 : -1);
    const ask = askT(a) >= askT(b) ? a.askida : b.askida, at = Math.max(askT(a), askT(b)), gt = Math.max(geriT(a), geriT(b));
    const gs = Math.max(a.askiGeri || 0, b.askiGeri || 0);
    if (at >= 0 && at > gt) x.askida = ask;
    else if (gt >= 0) x.askida = null;
    else delete x.askida;
    if (gs) x.askiGeri = gs; else delete x.askiGeri;
  }
  // otomatik askı kuralı: nadir (korunmuyor) ve henüz oturmamış ya da takılmış; aktif ünite kelimesi ve Tuna'nın geri aldığı öğe hariç
  const askiAday = (it, id, uniteSet) => !!(it && it.m && it.m.S) && !it.askida && it.askida !== null && !it.askiGeri && C.kind(id) !== 'p' && nadirMi(id)
    && !(uniteSet && uniteSet.has(id)) && (it.m.S < 21 || (it.m.lapses || 0) >= 2);
  // D3 emekli: A1–A2 (tier 1–2) öğe, son cevabı doğru ve S ≥ 7 ya da ipucusuz üretmiş (pk ≥ 1 / bm ≥ 2, lapses ≤ 1) → anlam en üst basamakta, 60 günde bir.
  // İsimde artikel yalnız zayıfsa (art.lapses ≥ 2) ayrıca sorulur. Yanlış cevap emekliliği kaldırır (doğru olunca yeniden).
  const EMEKLI_ART_L = 2;
  function emekliAday(it, id) {
    const h = it && it.m;
    if (!h || !h.S || (h.lastG || 3) < 3 || C.kind(id) === 'p') return false;
    if (it.tanit && h.last && gun4(it.tanit) === gun4(h.last)) return false;   // tanıtım günü emekli olmaz
    // 5.12: kartla öğretilen (ön testte bilemediği) kelime tek doğru cevapla emekli olmaz: ilk kalıcı cevap artık ertesi günün ipucusuz
    // ilk hatırlaması olabiliyor (pk 1, bm 2) ve A2 kelime bir kez yazılınca 60 gün kayboluyordu; en az iki kalıcı cevap
    if (it.tanit && (h.reps || 0) < 2) return false;
    let tier = 3; try { tier = C.tierOf(id); } catch (e) { return false; }
    // ipucusuz doğru kanıtı (pk ≥ 1 / bm ≥ 2) yalnız takılmamış öğede (lapses ≤ 1): S 2'de iki kez düşmüş Apotheke emekli olmaz
    // 15.11 (E7): A1 (tier 1) öğede son cevabın doğru olması yeter (kommen, können: ipuçlu doğrularla kanıt hiç birikmiyordu)
    if (tier === 1) return true;
    // 4.12 (6 inceleme: 72 emeklinin ~25'i hiç ipucusuz doğru yapmadan, yalnız ipuçlu S ≥ 7 ile emekli olmuştu): A2'de S ≥ 7 yolu kalktı
    return tier <= 2 && ((h.pk || 0) >= 1 || (h.bm || 0) >= 2) && (h.lapses || 0) <= 1;
  }
  // 15.11 (E7): kök (çekim) sorusu yalnız düzensiz, B1 (tier 3) ve sık / önemli fiilde (A1–A2 fiillerde kommen, essen, können … sorulmaz)
  function kokUygun(id) {
    if (!id || C.duzenli(id)) return false;
    let tier = 3; try { tier = C.tierOf(id); } catch (e) { return false; }
    if (tier <= 2) return false;
    if (!onemVar()) return true;
    const k = kayit(id) || {};
    return !!k.sik || onemOf(id) === 1;
  }
  function emekliArt(it, id) {
    const a = it.art;
    if (a && a.S && a.last && (a.lapses || 0) < EMEKLI_ART_L && C.kind(id) === 'n') a.due = Math.max(a.due || 0, a.last + MAX_ARALIK * DAY);
  }
  function emekliYap(it, id) {
    const h = it.m;
    h.emk = 1;
    h.bm = Math.max(h.bm || 0, ustBasamak(id));
    h.pk = Math.max(h.pk || 0, 2);
    h.due = Math.max(h.due || 0, h.last + MAX_ARALIK * DAY);
    emekliArt(it, id);
  }
  // D5 takılan çekirdek: lapses ≥ 4, ya da lapses ≥ 3, D ≥ 9,5 ve S < 2. Normal vadeli / kurtarma / ısınma / metin / akşam havuzundan çıkar;
  // turda en çok 1 "takılan" yuvası. Çıkış: iki ayrı günde ipucusuz tam doğru (tkD); çıkınca tkL = o günkü lapses (yeni lapse yeniden sokar).
  // 15.11 (E4, havuz 7 günde 19 → 27–40, çıkan 0): giriş son 30 günün anlam lapse'leriyle (h.lz: lapse zamanları; ömür boyu sayı ve eski
  // artikel hataları sokmaz; lz'siz eski hafıza ömür boyu sayıyla), 30 gün öğenin son cevabına göre. Çıkış: iki ayrı günde (art arda iki
  // kalıcı yazım) doğru — ipuçlu doğru da sayılır (takılan sorusu yanlıştan sonra ipuçlu, doğrudan sonra ipucusuz gelir); çıkınca tkT = t
  // (önceki lapse'ler sayılmaz). Havuz en çok HAVUZ (15): dolarsa en az önemli takılan otomatik askıya (askida.sebep 'takildi'). Turda 1, günde 3.
  const TAKILAN = { L: 4, L3: 3, D: 9.5, S: 2, CIKIS: 2, ADIM: 6, GUN: 30, HAVUZ: 15, GUNDE: 3 };
  const lzSay = h => {
    if (!Array.isArray(h.lz)) return h.tkL != null && (h.lapses || 0) <= h.tkL ? 0 : (h.lapses || 0);
    const alt = Math.max((h.last || 0) - TAKILAN.GUN * DAY, h.tkT || 0);
    return h.lz.filter(x => x > alt).length;
  };
  const takildiMi = h => { if (!(h && h.S)) return false; const n = lzSay(h); return n >= TAKILAN.L || (n >= TAKILAN.L3 && (h.D || 0) >= TAKILAN.D && h.S < TAKILAN.S); };
  // D5 kiplik edatı / bağlaç (eben, eher, doch, mal, halt, bloß …; Türkçesi iki anlamlı zarflar; konj): yalnız cümle içinde sorulur
  // (bos / bos0 ya da metinde), baş harf + uzunluk ipucu yok (eben / eher ikisi de "e··· (4 harf)": ipucu ayırmıyordu)
  const PARTIKEL = new Set(['eben', 'eher', 'halt', 'bloß', 'ja', 'doch', 'mal', 'wohl', 'etwa', 'ruhig', 'schon', 'eigentlich', 'denn', 'nur', 'überhaupt', 'gerade', 'eh', 'sowieso', 'ohnehin', 'erst', 'noch', 'bereits']);
  function cumleIciMi(id) {
    if (!id || C.kind(id) !== 'w') return false;
    const k = (C.wById || {})[id] || {};
    return k.kl === 'konj' || PARTIKEL.has(String(k.de || '').toLowerCase()) || (k.kl === 'adv' && /;/.test(String(k.tr || '')));
  }
  // D7 artikel: art S ≥ 21 ve son 3 artikel cevabı doğru → artikel anlama bağlı (ayrı flaş yok; anlam sorusu artikeli de sınar)
  const ART_BAGLI = { S: 21, ds: 3 };
  const artBagli = a => !!(a && a.S) && a.S >= ART_BAGLI.S && (a.dsA || 0) >= ART_BAGLI.ds;
  // art.lapses ≥ 5: en çok 2 günde bir, kural / kanca kartıyla (sel.kuralKart)
  const ART_TAKILAN = { L: 5, GUN: 2 };
  // 15.11 (E11): anlamı oturmuş (anlam S ≥ 21) isimde artikel haftada en çok 1 (bilinen isimlerin artikeli 2–4 günde bir geliyordu)
  const ART_OTURMUS = { S: 21, GUN: 7 };
  // vadeli artikel girer mi: askıda değil, anlama bağlı değil; takılan artikel 2 günde bir; anlamı oturmuş isimde haftada bir
  // 15.11 (E7): A1–A2 (tier ≤ 2) isimde artikel yalnız zayıfsa (art.lapses ≥ 2; das Wetter, der Regen); önceden yalnız emekli öğede
  function artUygun(it, id, t) {
    const a = it.art;
    if (!a || !a.S || askidaMi(it) || artBagli(a)) return false;
    let tier = 3; try { tier = C.tierOf(id); } catch (e) { /* bilinmeyen */ }
    if (tier <= 2 && (a.lapses || 0) < EMEKLI_ART_L) return false;
    if (t != null && it.m && (it.m.S || 0) >= ART_OTURMUS.S && a.last && t - a.last < ART_OTURMUS.GUN * DAY) return false;
    if ((a.lapses || 0) >= ART_TAKILAN.L && a.last && gunFark(gun4(t), gun4(a.last)) < ART_TAKILAN.GUN) return false;
    return true;
  }
  // 14.11 düzenlemesi (kernAc'ta, aralikKisalt'tan sonra; idempotent):
  //  · S.aski1411: otomatik askı (veri varsa; BİR kez). opts.uniteAktif: aktif ünite öğeleri (askıya alınmaz)
  //  · emeklilik (her açılışta, yalnız uzatır) · güçlü öğe aralık uzatma (S ≥ 21: pk kapısı yok; S ≥ 30 ve lapses ≤ 1: bm kapısı yok)
  //  · S.onarim1411: metin boşluğu kaynaklı haksız anlam düşüşlerinin onarımı (onarim1411; opts.log ve opts.sinif gerekir; bir kez)
  //  · 18.11: kurs listesi öğelerinin askısı bir kez kalkar (kursDuzen, her açılışta; öğe başına bir kez)
  // → { aski: [id], emekli: n, uzat: n, onarim: [{ id, S0, S1, k }], kurs: [id] }
  function duzen1411(S, t, opts) {
    opts = opts || {};
    const out = { aski: [], emekli: 0, uzat: 0, onarim: [] }, ret = (S.einst && S.einst.ret) || 0.85;
    // 18.11: kurs listesindeki askıdaki öğeler bir kez geri (kursDuzen; log satırını arayüz yazar: neden:kurs)
    out.kurs = kursDuzen(S, t);
    if (!S.aski1411 && onemVar()) {
      const us = new Set(opts.uniteAktif || (C.uniteAktif ? C.uniteAktif() : C.uniteSira()) || []);
      Object.entries(S.items || {}).forEach(([id, it]) => { if (askiAday(it, id, us) && askiyaAl(S, id, 'oto', t)) out.aski.push(id); });
      S.aski1411 = { t, n: out.aski.length };
    }
    if (!S.onarim1411 && opts.log && opts.log.length) out.onarim = onarim1411(S, opts.log, t, opts.sinif);
    // 15.11 düzeni (E4 lz, E8 geri alma, E12 küme askısı: bir kez) ve takılan havuzu sınırı (E4: her açılışta)
    out.d1511 = duzen1511(S, t, opts);
    Object.entries(S.items || {}).forEach(([id, it]) => {
      const h = it.m;
      if (!h || !h.S || !h.last || askidaMi(it)) return;
      if (!h.emk && emekliAday(it, id)) { emekliYap(it, id); out.emekli++; return; }
      // güçlü öğe: kapının kestiği aralığı kuralın verdiğine uzat (yalnız uzatır; son cevap yanlış değilse)
      if (h.S >= PK_KAPI_S && (h.lastG || 3) >= 2) {
        const gun = Math.min(FSRS.intervalDays(h.S, retAnlam(ret)), MAX_ARALIK, bmAralik(h, id)), yeni = h.last + gun * DAY;
        if (yeni > (h.due || 0) + DAY / 2) { h.due = yeni; out.uzat++; }
      }
    });
    return out;
  }
  // 15.11 düzeni (kernAc → duzen1411 içinde; idempotent):
  //  · E4: takılan girişi 30 günlük lapse'le: lz'si olmayan anlam hafızası bir kez log'dan kurulur (not:m1 satırları, son cevaptan önceki
  //    30 gün; artikel / kök satırları sayılmaz). Log yoksa beklenir (bayrak S.duzen1511.lz konmaz; o zamana dek ömür boyu sayı).
  //  · E8: otomatik askıdaki öğe artık nadir değilse (aski_koru.txt: B2'de gerekli soyut kelimeler) ya da Goethe B1 ve onem ≤ 2 ise
  //    askıdan geri alınır (bir kez; elle askıya alınana dokunulmaz).
  //  · E12: onem ≥ 2, korunmayan, takılan ya da lapses ≥ 3 ve hava / Ünite 4 (Ehrenamt, Behörde, Politik) kümesindeki öğe otomatik askıya
  //    (bir kez; Tuna'nın geri aldığı ve aktif ünite öğesi hariç).
  //  · E4: takılan havuzu en çok TAKILAN.HAVUZ: fazlası en az önemliden (onemP büyük) otomatik askıya, askida.sebep 'takildi' (her açılışta).
  // → { lz: n, geri: [id], kume: [id], takildi: [id] }
  const ASKI_KUME = (id) => C.konu(id) === 'wetter' || /^u4:(Ehrenamt|Behörde|Politik)/.test(alanOf(id));
  const goetheMi = id => !/^x/.test(id);   // nomen_extra (x…) Goethe listesinde değil
  function duzen1511(S, t, opts) {
    opts = opts || {};
    const out = { lz: 0, geri: [], kume: [], takildi: [] }, d = S.duzen1511 = S.duzen1511 || {};
    if (!d.lz && opts.log && opts.log.length) {
      const lap = {};
      opts.log.forEach(e => {
        const nz = String((e && e.notiz) || '');
        if (!nz.includes('basamak:') || e.modus === 'art' || e.modus === 'stamm') return;
        const nt = /(?:^| )not:([^ |]+)/.exec(nz);
        if (!nt || !/(?:^|,)m1(?:,|$)/.test(nt[1])) return;
        const z = new Date(String(e.zeit || '').replace(' ', 'T')).getTime();
        if (!isFinite(z)) return;
        const id = String(e.id || '').split(':')[0];
        (lap[id] = lap[id] || []).push(z);
      });
      Object.entries(S.items || {}).forEach(([id, it]) => {
        const h = it.m;
        if (!h || !h.S || Array.isArray(h.lz)) return;
        h.lz = (lap[id] || []).filter(z => z > (h.last || t) - TAKILAN.GUN * DAY && z <= (h.last || t) + 60000).sort((a, b) => a - b);
        out.lz++;
      });
      d.lz = t;
    }
    if (!d.aski && onemVar()) {
      const us = new Set(opts.uniteAktif || (C.uniteAktif ? C.uniteAktif() : C.uniteSira()) || []);
      Object.entries(S.items || {}).forEach(([id, it]) => {
        if (askidaMi(it) && it.askida.neden === 'oto' && !it.askida.sebep && (!nadirMi(id) || (goetheMi(id) && onemOf(id) <= 2))) {
          if (askidanAl(S, id, t)) out.geri.push(id);
          return;
        }
        const h = it.m;
        if (!h || !h.S || it.askida || it.askida === null || it.askiGeri || C.kind(id) === 'p' || us.has(id)) return;
        const k = kayit(id);
        if (onemOf(id) >= 2 && !(k && k.koru) && (takildiMi(h) || (h.lapses || 0) >= 3) && ASKI_KUME(id) && askiyaAl(S, id, 'oto', t)) out.kume.push(id);
      });
      d.aski = { t, geri: out.geri.length, kume: out.kume.length };
    }
    // havuz sınırı yalnız 30 günlük lapse kurulduktan sonra (log'suz yeni cihazda ömür boyu sayıyla gereksiz askı olmasın)
    if (d.lz) out.takildi = takilanSinir(S, t, opts);
    return out;
  }
  function takilanSinir(S, t, opts) {
    const us = new Set((opts && opts.uniteAktif) || (C.uniteAktif ? C.uniteAktif() : C.uniteSira()) || []), out = [];
    const L = Object.entries(S.items || {}).filter(([id, it]) => C.kind(id) !== 'p' && !askidaMi(it) && takildiMi(it.m));
    if (L.length <= TAKILAN.HAVUZ) return out;
    // aday: Tuna'nın geri almadığı, korunmayan, aktif ünite dışı; en az önemli önce
    // 15.11: önemli kelime (onem 1) havuz sınırıyla askıya alınmaz (Tuna "önce önemli kelimeleri öğreneyim"); havuz bu yüzden 15'i aşabilir
    const ad = L.filter(([id, it]) => !it.askiGeri && it.askida !== null && !(kayit(id) || {}).koru && !us.has(id) && ((kayit(id) || {}).onem || 2) > 1)
      .sort((a, b) => onemPOf(b[0]) - onemPOf(a[0]));
    for (const [id, it] of ad) {
      if (L.length - out.length <= TAKILAN.HAVUZ) break;
      if (askiyaAl(S, id, 'oto', t)) { it.askida.sebep = 'takildi'; out.push(id); }
    }
    return out;
  }
  // D10 onarım: v5 log'unda anlam hafızasının bütün düşüşleri (not:m1) yalnız metin boşluğundan (modus luecke + kaynak: / bicim:metin)
  // gelen ve her biri aynı kelimenin başka biçimi ya da eş anlamlısı olan öğe (sinif(antwort, loesung, id) → 'cekim' | 'yazim' | 'umlaut' |
  // 'buyukKucuk' | 'dogru' | 'esanlam' | null; uygulama G.kelimeSinifi + anlamdaş listesiyle verir). 'esanlam' düşüşü her üretim biçiminde
  // haksız sayılır (die Änderung → "Veränderung"). Önceki hafıza: ilk düşüşten önceki son anlam satırının S'i; S = max(şimdiki, önceki),
  // lapses −k, D ≤ 7, vade kurala göre yeniden (yalnız uzar). bm'ye dokunulmaz. Bayrak S.onarim1411 (bir kez).
  function onarim1411(S, log, t, sinif) {
    const out = [], ret = (S.einst && S.einst.ret) || 0.85;
    sinif = sinif || (() => null);
    const satirlar = {};
    (log || []).forEach(e => {
      const nz = String((e && e.notiz) || '');
      if (!nz.includes('basamak:') || e.modus === 'art' || e.modus === 'stamm') return;
      const nt = /(?:^| )not:([^ |]+)/.exec(nz);
      const mm = nt && /(?:^|,)m(\d)/.exec(nt[1]);
      if (!mm) return;
      const id = String(e.id || '').split(':')[0], sm = /\| S:([\d.]+)/.exec(nz);
      const metin = e.modus === 'luecke' && (nz.includes('kaynak:') || nz.includes('bicim:metin'));
      (satirlar[id] = satirlar[id] || []).push({ g: +mm[1], S: sm ? +sm[1] : null, metin, e });
    });
    Object.entries(satirlar).forEach(([id, L]) => {
      const it = S.items && S.items[id], h = it && it.m;
      if (!h || !h.S || !h.last) return;
      const dus = L.filter(x => x.g === 1);
      if (!dus.length) return;
      const hakli = x => { let c = null; try { c = sinif(x.e.antwort, x.e.loesung, id); } catch (e) { c = null; } return c === 'esanlam' || (x.metin && !!c); };
      if (!dus.every(hakli)) return;
      const i = L.indexOf(dus[0]), once = i > 0 ? L[i - 1].S : null, k = dus.length, S0 = h.S;
      if (once != null && once > h.S) h.S = once;
      h.lapses = Math.max(0, (h.lapses || 0) - k);
      if ((h.D || 0) > 7) h.D = 7;
      if (L[L.length - 1].g === 1) h.lastG = 3;
      const cap = Math.min(MAX_ARALIK, h.S >= PK_KAPI_S ? MAX_ARALIK : (h.pk || 0) === 0 ? 7 : (h.pk || 0) === 1 ? 14 : MAX_ARALIK, bmAralik(h, id));
      h.due = Math.max(h.due || 0, h.last + Math.min(FSRS.intervalDays(h.S, retAnlam(ret)), cap) * DAY);
      h.onr = 1411;
      out.push({ id, S0, S1: h.S, k });
    });
    S.onarim1411 = { t, n: out.length };
    return out;
  }

  // 15.11 (E3, kota 21 günün 21'inde 2: genç / birikme sayımı takılan çekirdeği de içeriyordu): takılan öğe (kendi yuvasında, turda 1)
  // genç ve birikme sayımına girmez; birikme / genç freninde de günde en az ONEMLI_TABAN önemli (onem 1) yeni kelime (Tuna: "önce önemli
  // kelimeleri öğreneyim"; kota kısıkken parti yalnız onem 1: sonuçta onemli = true); bonus tur +2 (günde en çok +4) genç freninden bağımsız,
  // birikme > 2 × kapasite iken yok (bonusYok)
  const ONEMLI_TABAN = 3;
  function kota(durum, t) {
    const S = durum.S, ret = (S.einst && S.einst.ret) || 0.85;
    const kap = (durum.kap || 36) * wRet(ret), b4 = gunBas4(t);
    // 14.11 (D2): askıdaki öğe birikmeye / genç sayısına girmez; 15.11 (E3): takılan da
    const L2 = Object.entries(S.items || {}).filter(([, it]) => !askidaMi(it));
    const genc = L2.filter(([, it]) => it.m && it.m.S && it.m.S < 7 && !takildiMi(it.m)).length;
    // 14.11: birikmede yalnız sorulacak artikel (anlama bağlı / emekli / dinlenen artikel değil: artUygun)
    const birikme = L2.filter(([id, it]) => (it.m && it.m.S && it.m.due < b4 && !takildiMi(it.m)) || (it.art && it.art.S && it.art.due < b4 && artUygun(it, id, t))).length;
    const taban = ((S.ayar4 || {}).yeniGunluk) || 6;
    // Genç kelime freni yalnız birikme oluşuyorsa tam kısar (2); birikme sıfırsa (tekrarlar günü gününe yapılıyor) en çok 4'e iner:
    // 17.10: Tuna birikmesiz 50+ cevapla günü bitiriyordu ve kota haftalarca 2'de kalacaktı (genç 95 > 1,6 × kap)
    let q, sebep;
    if (birikme > 2 * kap) { q = 2; sebep = 'birikme'; }
    else if (genc > 1.6 * kap) { q = birikme > kap / 4 ? 2 : Math.min(taban, 4); sebep = 'genç'; }   // birkaç gecikmiş öğe (sabah) kotayı yarıya indirmez
    else if (genc > 1.1 * kap) { q = Math.min(taban, 4); sebep = 'genç'; }
    else { q = taban; sebep = 'normal'; }
    const onemli = sebep !== 'normal' && onemVar();
    if (sebep !== 'normal') q = Math.max(q, ONEMLI_TABAN);   // E3: frende de günde en az 3 (önemli)
    // 18.11: bekleyen kurs öğesi varken frende günde en az 4 (gerekçe KURS_TABAN'da); kurs öğesi frende önemli sayılır (sec: partiAc)
    // (yalnız henüz tanıtılmamış kurs öğesi sayılır: tanıtılmış / yarım öğe yeni kota istemez)
    if (sebep !== 'normal' && kursListe().some(id => !(S.items || {})[id])) q = Math.max(q, KURS_TABAN);
    // E3: bonus tur +2 (günde ≤ +4) genç sayısına bakmadan; ama birikme 2 × kapasiteyi aşarken yok (Playwright oynatıcısında, Tuna'nın
    // temposunda bonusla günde 5 yeni vadeli yükü 10 günde 147 → 164 büyütüyordu): o zaman bonusYok 'birikme' (arayüz mesajı buna göre)
    const bonusEk = durum.bonus && sebep !== 'birikme' ? Math.min(4, 2 * durum.bonus) : 0;
    const bonusYok = durum.bonus && !bonusEk ? 'birikme' : null;
    q += bonusEk;
    if (S.goc4 && S.goc4.zaman && !S.goc4.bos && gunFark(gun4(t), gun4(S.goc4.zaman)) < 3) { q = Math.min(q, 2); sebep = 'göç'; }
    q = Math.max(2, q);
    let qUnite = q;
    const uh = durum.uniteKalan;
    if (uh && uh.gun > 0) qUnite = Math.max(q, Math.min(10, Math.ceil(uh.kalan / uh.gun)));
    if (durum.donus) { q = 0; qUnite = 0; sebep = 'dönüş'; }
    // kota kısılmışken (sebep ≠ normal) o günün yarımı kotadan sayılır (sec → partiAc ile aynı kural)
    const yapilan = bugunYeni(S, t) + (sebep !== 'normal' && sebep !== 'dönüş' ? Math.min(1, bugunYarim(S, t)) : 0);
    return { q, qUnite, kalan: Math.max(0, q + (durum.ekYeni || 0) - yapilan), kap, genc, birikme, sebep, yapilan, bonusEk, bonusYok, onemli: onemli && sebep !== 'göç' };
  }
  // ================= 18.11: Tuna'nın kurs listesi =================
  // quellen/kurs_kelimeler.txt → build her kayda kurs ('YYYY-MM-DD'), kursSira (dosya sırası) ve koru: true yazar. Kurs öğesi:
  //  · yeni sıranın EN BAŞINDA (yarım öğelerden de önce; kendi içinde dosya sırası), henüz hafızada değilse (yeni ya da yarım);
  //  · kota frendeyken (onem 1 kuralı) önemli sayılır ve henüz tanıtılmamış kurs öğesi varken frende günde en az KURS_TABAN (4) yeni.
  //    Gerekçe: Tuna bu kelimeleri derste gördü ve açıkça istedi; ders bağlamı tazeyken öğrenmek kolay. 3/gün ile 21 kelime 7 gün,
  //    4/gün ile 5–6 gün sürer; fazladan 1 yeni kelime ilk hafta günde ~3–4 tekrar demek (frendeki yük için ihmal edilebilir).
  //    Kota aşılmaz: normal günde kota zaten 6 (Ayarlar 4–10), göç / dönüş kısıtları geçerli; karışma kapısı (aynı konu ≤ 2) da geçerli.
  //  · hafızadaki (öğrenilmiş) öğeye dokunulmaz; askıdaysa bir kez askıdan çıkar (kursDuzen; Tuna'nın elle askıya aldığı da, liste onun
  //    isteği olduğu için). Bir kerelik: öğeye kursG = kurs tarihi yazılır (birleştirmede öğe alanı olarak taşınır); kurs gününden
  //    (ertesi gün 04:00) sonra yapılan askıya dokunulmaz (Tuna listeden sonra kendisi askıya aldıysa onun kararı).
  const KURS_TABAN = 4;
  const kursOf = id => (kayit(id) || {}).kurs || null;
  const kursMi = id => !!kursOf(id);
  let _kurs = null;
  function kursListe() {
    if (_kurs && _kurs.C === C) return _kurs.l;
    const l = [];
    [C.byId, C.vById, C.wById].forEach(o => Object.entries(o || {}).forEach(([id, k]) => { if (k && k.kurs) l.push([id, k.kursSira || 0]); }));
    _kurs = { C, l: l.sort((a, b) => a[1] - b[1]).map(x => x[0]) };
    return _kurs.l;
  }
  // henüz öğrenilmemiş (anlam hafızası yok: yeni, yarım ya da yalnız artikel hafızası), askıda olmayan kurs öğeleri, dosya sırasıyla
  const kursBekleyen = S => kursListe().filter(id => { const it = (S.items || {})[id]; return !it || (!(it.m && it.m.S) && !a1Mi(it) && !askidaMi(it)); });
  function kursDuzen(S, t) {
    const out = [];
    kursListe().forEach(id => {
      const it = (S.items || {})[id], k = kursOf(id);
      if (!it || it.kursG === k) return;
      const bitis = ertesiGun4(new Date(k + 'T12:00:00').getTime());
      if (askidaMi(it) && (it.askida.t || 0) < bitis && askidanAl(S, id, t)) out.push(id);
      it.kursG = k;
    });
    return out;
  }
  // §5.3 yeni sıra: yarım → okurken bakılan → aktif ünite → sık B1 (build: sik, frek azalan) → Goethe sırası (B1 önce, her 3 yeniden biri fiil)
  // (B1 sprinti 28.10: okuma metinlerinde en sık 300 B1 kelimesi listenin geri kalanından önce; kota değişmez)
  // 14.11 (D1): veride önem alanı varsa sık B1 kelimeleri onemP artan (genel sıklık + okuma derlemi + Goethe), kalan liste önem
  // sınıfına göre (onem 1 → 2; aynı sınıfta B1 önce, sonra onemP); nadir (onem 3, korunmayan) yeni sıraya girmez — aktif ünite,
  // okurken bakılan ve Tuna'nın elle eklediği (yarım) kelimeler hariç. Önem alanı yoksa eski sıra (frek, Goethe sırası, her 3. fiil).
  // 18.11: kurs listesi (quellen/kurs_kelimeler.txt) hepsinin önünde.
  function yeniSira(S, t) {
    // 5.12: tanıtılmış, ilk sorusunu bekleyen öğe (ilkAcik) yeniden tanıtılmaz; ILK.GUN günden eski tanıtım yarım sayılır (kart yeniden)
    const yarim = Object.keys(S.items || {}).filter(id => (S.items[id].yarim || S.items[id].tanit) && !a1Mi(S.items[id]) && !askidaMi(S.items[id]) && !(S.items[id].m && S.items[id].m.S) && !ilkAcik(S.items[id], t));
    const onde = new Set();
    const ilk = [].concat(C.lesenWort() || [], C.uniteSira() || []).filter(id => !S.items[id]);
    ilk.forEach(id => onde.add(id));
    const ov = onemVar();
    const yeniMi = id => !S.items[id] && !onde.has(id) && !(ov && nadirMi(id));
    const tum = [].concat(C.BLITZ_ORDER || [], C.VERB_ORDER || []);
    const sik = tum.filter(id => yeniMi(id) && (kayit(id) || {}).sik)
      .map((id, i) => [id, i]).sort(ov ? (a, b) => onemPOf(a[0]) - onemPOf(b[0]) || a[1] - b[1] : (a, b) => ((kayit(b[0]).frek || 0) - (kayit(a[0]).frek || 0)) || a[1] - b[1]).map(x => x[0]);
    const t3 = l => l.filter(yeniMi).map((id, i) => [id, i]).sort((a, b) => (C.tierOf(a[0]) === 3 ? 0 : 1) - (C.tierOf(b[0]) === 3 ? 0 : 1) || a[1] - b[1]).map(x => x[0]);
    let karisik = [];
    if (ov) {
      const sikSet = new Set(sik);
      karisik = tum.filter(id => yeniMi(id) && !sikSet.has(id)).map((id, i) => [id, i])
        .sort((a, b) => onemOf(a[0]) - onemOf(b[0]) || (C.tierOf(a[0]) === 3 ? 0 : 1) - (C.tierOf(b[0]) === 3 ? 0 : 1) || onemPOf(a[0]) - onemPOf(b[0]) || a[1] - b[1]).map(x => x[0]);
    } else {
      const nv = t3(C.BLITZ_ORDER || []), vv = t3(C.VERB_ORDER || []);
      while (nv.length || vv.length) karisik.push(karisik.length % 3 === 2 && vv.length ? vv.shift() : nv.length ? nv.shift() : vv.shift());
    }
    // aktif ünite ile sık B1 kelimeleri karışık: her 2 ünite kelimesine 1 sık kelime (27.10: ünite 120+ kelimeyle sırayı doldurunca sık kelime sprintte hiç gelmiyordu)
    const lw = (C.lesenWort() || []).filter(id => !S.items[id]), un = (C.uniteSira() || []).filter(id => !S.items[id]), sk = sik.slice(), unSik = [];
    while (un.length || sk.length) unSik.push(unSik.length % 3 === 2 && sk.length ? sk.shift() : un.length ? un.shift() : sk.shift());
    const g = new Set(), out = [];
    // 18.11: Tuna'nın kurs listesi en başta (yarımdan da önce; kursBekleyen: yeni ya da yarım, askıda değil)
    kursBekleyen(S).filter(id => !ilkAcik((S.items || {})[id], t)).concat(yarim, lw, unSik, karisik).forEach(id => { if (!g.has(id)) { g.add(id); out.push(id); } });
    return out;
  }
  function lev(a, b) {
    a = String(a || '').toLowerCase(); b = String(b || '').toLowerCase();
    if (a === b) return 0;
    let p = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) {
      const q = [i];
      for (let j = 1; j <= b.length; j++) q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      p = q;
    }
    return p[b.length];
  }
  // §5.4 karışma kapısı: aynı anlam, aynı kök / Ablaut, benzer lemma (lev ≤ 2), aynı konudan (themen.txt) ya da aynı anlam alanından
  // (ünite @gruppe'u, build: alan) 2'den fazla öğe birlikte (aynı gün) girmez — 18.10: "Werte" kümesinden 9 kelime aynı gün, konusuzdu
  const alanOf = id => (kayit(id) || {}).alan || '';
  function karismaOk(id, digerleri) {
    const tk = C.trKey(id), bs = C.kind(id) === 'v' ? C.base(id) : '', ab = C.ablaut(id), lm = C.lemma(id), kn = C.konu(id), al = alanOf(id);
    let ayniKonu = 0, ayniAlan = 0;
    for (const o of digerleri) {
      if (tk && C.trKey(o) === tk) return false;
      if (bs && C.kind(o) === 'v' && C.base(o) === bs) return false;
      if (ab && C.ablaut(o) === ab) return false;
      if (lm && C.lemma(o) && lev(lm, C.lemma(o)) <= 2) return false;
      if (kn && C.konu(o) === kn) ayniKonu++;
      if (al && alanOf(o) === al) ayniAlan++;
    }
    return ayniKonu < 2 && ayniAlan < 2;
  }
  // 19.11 (Tuna: "yeni kelimelerin çoğunu biliyorum, sınırı artırsak mı?"; 9–19.11 yoklamada 10/11 bildi, ama yoklama yalnız A1 / uluslararası
  // kelimedeydi: geri kalan her kelime bilinse de tanıtım + ipuçlu sorularla genç havuza (S < 7) giriyor, genç freni kotayı 4'te tutuyordu):
  // ön test her yeni kelimede. Bildiği kelime tanıtılmaz, kotaya ve genç sayısına girmez (S 8,3, ilk tekrar ≤ 14 g); kota yalnız bilmediği
  // kelimeye harcanır. Kiplik edatı / bağlaç (cumleIciMi: eben, doch …) tanıtımla gelir (tek başına Türkçesinden sorulmaz).
  // Turda en çok YOKLAMA_TUR, günde en çok YOKLAMA_GUN (her biri bir cevap; kota bitince parti, dolayısıyla ön test de durur).
  // 19.11 akşam: turda 5 → 12 (tekrar sırası boşken bir turda birkaç parti açılıyor; 5'ten sonrakiler ön testsiz tanıtılıyordu: gewöhnen, Entwicklung)
  const YOKLAMA_TUR = 12, YOKLAMA_GUN = 20;
  const yoklamaAday = (S, id) => !S.items[id] && !cumleIciMi(id);
  // yeni parti: kotadan n yeni öğe + kotadan bağımsız en çok opts.yarimHak yarım öğe (günde en çok YARIM_GUN);
  // bugün tanıtılanlarla birlikte karışma kapısından geçer
  function yeniParti(S, t, n, opts) {
    opts = opts || {};
    const bugun = Object.keys(S.items || {}).filter(id => S.items[id].tanit && gun4(S.items[id].tanit) === gun4(t));
    const sec = [], yoklama = [];
    const yHak = Math.max(0, Math.min(opts.yarimHak == null ? YARIM_GUN : opts.yarimHak, (opts.yarimGunluk == null ? YARIM_GUN : opts.yarimGunluk) - bugunYarim(S, t)));
    let yeniSay = 0, yarimSay = 0;
    const kotadan = !!opts.yarimKotadan, dolu = () => yeniSay + (kotadan ? yarimSay : 0) >= n;
    for (const id of yeniSira(S, t)) {
      if (dolu() && (kotadan || yarimSay >= yHak)) break;
      if (opts.filtre && !opts.filtre(id)) continue;
      const yarim = !!(S.items[id] && (S.items[id].yarim || S.items[id].tanit));
      if (yarim ? (yarimSay >= yHak || (kotadan && dolu())) : dolu()) continue;
      if (!karismaOk(id, bugun.concat(sec))) continue;
      sec.push(id);
      if (yarim) yarimSay++;
      else { yeniSay++; if (yoklama.length < (opts.yoklamaHak == null ? YOKLAMA_TUR : opts.yoklamaHak) && yoklamaAday(S, id)) yoklama.push(id); }
    }
    // yoklama kartları önce: tanıtım kartları art arda kalsın, ardından mini sorular (anlam alanı kapısı sırayı karıştırınca
    // yoklama adayı iki tanıtımın arasına düşebiliyordu)
    return { ids: yoklama.concat(sec.filter(id => !yoklama.includes(id))), yoklama };
  }

  // ================= Akşam tekrarı =================
  // Sabah çalışıp akşam unuttuğunu hisseden öğrenci için: yeni ve yanlış yapılan öğelerde aynı gün ikinci hatırlama + uykudan önce tekrar.
  // Oturmuş (bugün doğru bilinen, R ≥ 0,9) öğeleri 12 saat sonra yeniden sormak boşa: girmez.
  const AKSAM = { MAX: 15, MIN: 3, SAAT_SINIR: 13, ARA_SAAT: 8, YAZ0: 0.75 };
  // bugünün (öğrenme günü) ilk cevabı, hafızadan: bugün yazılmış m / art'ın last'ı (günde tek yazımda last = o günün ilk cevabı;
  // akşam yazımı last'ı değiştirir, o yüzden akşam yazılmış hafıza sayılmaz) ve bugünkü tanıtımlar. Uygulama log'la birlikte min alır.
  function ilkCevap(S, t) {
    const g = gun4(t); let ilk = Infinity;
    Object.values(S.items || {}).forEach(it => {
      [it.m, it.art].forEach(h => { if (h && h.S && h.gun === g && h.aksam !== g && h.last < ilk) ilk = h.last; });
      if (it.tanit && gun4(it.tanit) === g && it.tanit < ilk) ilk = it.tanit;
    });
    return ilk === Infinity ? null : ilk;
  }
  // adaylar (öncelik): 1) bugün tanıtılan (yeni / yarım) 2) bugün yanlış ya da fast (opts.yanlis: log'dan; hafızada lastG ≤ 2 ve bugün yazılmış)
  // 3) R(şimdi) < 0,9 (vadesi gelmemiş olsa da). Grup içinde R artan. opts: { yanlis: Set|Array, haric: Set|Array (bu akşam sorulanlar), filtre,
  // max (varsayılan 15; uygulama 15 − bu akşam sorulan verir: akşam bir kez 15 öğe, birikme akşamı sonsuz tura çevirmesin) }
  function aksamAdaylar(S, t, opts) {
    opts = opts || {};
    const g = gun4(t), yanlis = new Set(opts.yanlis || []), haric = new Set(opts.haric || []), out = [];
    const yarin = ((S.einst || {}).ilkSoru) === 'yarin';
    Object.entries(S.items || {}).forEach(([id, it]) => {
      if (C.kind(id) === 'p' || haric.has(id) || askidaMi(it) || (opts.filtre && !opts.filtre(id))) return;
      // 5.12 (doğrulama): "ilk sorusu yarın" ayarında bugün tanıtılıp hiç sorulmamış kelime akşam turuna da girmez
      if (yarin && it.tanit && gun4(it.tanit) === g && !(it.m && it.m.S)) return;
      // 5.12 "göster → sor": az önce (< 4 saat) hatırlatma kartı gösterilen ya da tanıtılan öğe akşam turuna girmez
      if ((it.rtT && t - it.rtT < ILK.GOSTERIM_SAAT * SAAT) || gosterimYakin(it, t) || it.iddia) return;
      const h = it.m && it.m.S ? it.m : null, r = h ? R(h, t) : 0;
      let neden = null;
      if (it.tanit && gun4(it.tanit) === g) neden = 'yeni';
      else if (!h || takildiMi(h)) return;   // anlam hafızası yok (A1 düğmesi: yalnız artikel) / takılan (kendi yuvasında)
      else if (yanlis.has(id) || [it.m, it.art].some(x => x && x.S && x.gun === g && (x.lastG || 3) <= 2)) neden = 'yanlis';
      else if (h && r < 0.9 && !h.emk) neden = 'dusukR';   // emekli (A1–A2) öğe yalnız bugün yanlışsa
      if (!neden) return;
      out.push({ id, neden, R: r });
    });
    const sira = { yeni: 0, yanlis: 1, dusukR: 2 };
    return out.sort((a, b) => sira[a.neden] - sira[b.neden] || a.R - b.R).slice(0, Math.max(0, opts.max != null ? opts.max : AKSAM.MAX));
  }
  // kart koşulu: ilk cevap öğrenme gününde 13:00'ten önce, üzerinden ≥ 8 saat geçmiş, aday ≥ 3
  function aksamUygun(ilk, t, adaySay) {
    if (ilk == null || gun4(ilk) !== gun4(t)) return false;
    if (new Date(ilk).getHours() >= AKSAM.SAAT_SINIR || ilk < gunBas4(t)) return false;
    return t - ilk >= AKSAM.ARA_SAAT * SAAT && adaySay >= AKSAM.MIN;
  }
  // akşam turunda seçim (sec, o.aksam = aday kimlikleri sırayla): kuyruk (yanlış → yeniden) → sıradaki sorulmamış aday
  // (yeni öğrenilende çoğunlukla yaz0, yoksa normal merdiven) → bekleyen kuyruk → bitti (teklif yok: akşam yeni kelime yok)
  function aksamSec(S, o, t, rnd, kuyrukSec) {
    const gecmis = o.gecmis || [], sorulan = new Set(gecmis.map(x => x.id)), sonBicim = gecmis.map(x => x.bicim), g = gun4(t);
    for (const id of o.aksam) {
      if (sorulan.has(id) || (o.filtre && !o.filtre(id))) continue;
      const it = S.items[id]; if (!it) continue;
      const yeni = !!(it.tanit && gun4(it.tanit) === g), r = R(it.m, t);
      // 5.12: bugün tanıtılıp henüz sorulmamış öğe (anlam hafızası yok): akşam turu onun ilk hatırlaması (yaz0: harf ipucu düğmede)
      const ilk = yeni && !(it.m && it.m.S);
      if (ilk && !o.klavyesiz) return { tur: 'm', kaynak: 'aksam', neden: 'ilk', id, b: 2, bicim: cumleIciMi(id) && C.tazeCumle(id) ? 'bos0' : 'yaz0', uretec: null, R: 0 };
      if (yeni && !o.klavyesiz && rnd() < AKSAM.YAZ0) return { tur: 'm', kaynak: 'aksam', id, b: 2, bicim: 'yaz0', uretec: null, R: r };
      const bs = basamak(it, { id, t, klavyesiz: o.klavyesiz }, rnd);
      const bc = bicimSec(it, bs.b, { id, t, ipuclu: bs.ipuclu }, rnd, sonBicim) || bicimSec(it, bs.b, { id, t, ipuclu: bs.ipuclu }, rnd, []);
      if (bc) return { tur: 'm', kaynak: 'aksam', id, b: bs.b, bicim: bc.bicim, uretec: bc.uretec, R: r };
    }
    const son1 = gecmis.length ? gecmis[gecmis.length - 1].id : null;
    const bek = (o.kuyruk || []).filter(k => (!o.filtre || o.filtre(k.id)) && k.id !== son1).sort((a, b) => a.at - b.at)[0];
    if (bek) return kuyrukSec(bek);
    return { tur: 'bitti', kaynak: 'bitti', teklif: null };
  }

  // oturum: { adim, boy, kuyruk[{id, neden, at, deneme, tur, b, bicim}], parti, metin, kurtarma, yanlisSeri, gecmis[{id, bicim, tur}], klavyesiz, filtre }
  // durum:  { S, kap, bonus, donus, ekYeni, gunSay: {kok, kokYeni, metin, yoklama, ekYeniTeklif} }
  // 14.11 (D7, D8): artikel turda ≤ 2 (3'tü); gramer turda 1 (adım 5'ten boy − 2'ye kadar tek yuva; önce 5 ve 10)
  const ARA = 8, ART_TUR = 2, ART_TUR_TOP = 3, ZOR_TUR = 3, GRAM_ADIM = [5];
  // ses yuvası (6.11: duy / hoer dinleme soruları) 14.11'de kaldırıldı (Tuna: "dinleme aşırı zor"); o adımlar normal sorulara gider
  // vadeli sırası (6.11, log-hafiza §8: en çok gecikenler R ≈ 0,66 ile haftalarca bekliyordu): R < 0,8 olan vadeliler en düşük R'den,
  // sonra kalanlar R azalan (eski sıra)
  const VAD_DUSUK = 0.8;
  // 15.11 (E6, soruların ~%25'i az önemli kelime; Bugün "önce önemliler geliyor" diyordu): aynı R bandında (0,1'lik) önemli (onem küçük) önce
  const rBant = r => Math.floor(Math.min(0.999, Math.max(0, r)) * 10);
  const onemV = v => v.tur === 'm' ? onemOf(v.id) : 2;
  const vadSira = (a, b) => { const x = a.R < VAD_DUSUK ? 0 : 1, y = b.R < VAD_DUSUK ? 0 : 1; if (x !== y) return x - y;
    return x === 0 ? rBant(a.R) - rBant(b.R) || onemV(a) - onemV(b) || a.R - b.R : rBant(b.R) - rBant(a.R) || onemV(a) - onemV(b) || b.R - a.R; };
  // 12.11 (Tuna: "seviye atlamıyor"; 9–12.11 vadeli yuvaların 32/36'sı R < 0,8 öğeye gitti, %34 doğru, hep yaz0; R ≥ 0,8 olan 141 öğe
  // normal seçime hiç ulaşmadı, ipucusuz soru %2,4): zayıf vadeliler (R < 0,8) turdaki vadeli anlam yuvalarının en çok 1/3'ünü alır
  // (dönüşümlü: 1., 4., 7. … vadeli yuvada zayıf önce), kalan yuvalarda güçlüler R azalan (bm + 1'e hazır öğeler ipucusuz basamağa gelir).
  // Havuzlardan biri boşsa öbürü.
  const ZAYIF_PAY = 3;
  const gucluSira = (a, b) => { const x = a.R < VAD_DUSUK ? 1 : 0, y = b.R < VAD_DUSUK ? 1 : 0; if (x !== y) return x - y;
    return x === 0 ? rBant(b.R) - rBant(a.R) || onemV(a) - onemV(b) || b.R - a.R : rBant(a.R) - rBant(b.R) || onemV(a) - onemV(b) || a.R - b.R; };
  // 15.11 (E6): az önemli vadeli (onem 3 — korunan — ya da onem 2 ve zayıf R < 0,8) turdaki vadeli anlam yuvalarının en çok 1/3'ü (3., 6., 9. …)
  const AZ_PAY = 3;
  const azOnemMi = (id, r) => onemVar() && (onemOf(id) >= 3 || (onemOf(id) === 2 && r < VAD_DUSUK));
  // vadeli birikme kapasiteyi aşınca (kota: dünden kalan vadeli > günlük kapasite) turun sabit yükü kısılır: gramer 1 (adım 5),
  // ayır yok (uygulama: o.yukKis). 9–12.11: günde 57 cevabın 18'i gramer + ses + ayırdı, vadeli anlam ~14.
  const yukKisMi = kt => !!kt && kt.birikme > kt.kap;
  // gramer yuvası açık mı (adımlar: GRAM_ADIM): normalde her pencere [a, a + 2] bir soru (sırası gelmiş kuyruk / parti önce
  // gelirse pencere kayar, kaçan pencere atlanır); birikmede (o.yukKis) turda tek yuva, ilk pencerenin başından boy − 2'ye kadar
  // (parti + mini sorular adım 3'ten 6'ya itince tek yuva kaybolmasın)
  function yuvaAcik(ADIM, tur, o, adim) {
    const gecmis = o.gecmis || [];
    adim = adim != null ? adim : o.adim || 0;
    const ai = gecmis.reduce((a, x, i) => (x.tur === tur ? a.concat(x.a != null ? x.a : i) : a), []);
    if (o.yukKis || ADIM.length === 1) return ai.length === 0 && adim >= ADIM[0] && adim <= (o.boy || 12) - 2;
    const pa = ADIM.find(a => adim >= a && adim <= a + 2);
    return pa != null && ai.length < ADIM.length && !ai.some(i => i >= pa);
  }
  // uygulamanın gramer sorusu hazırlığı (gramVarMi) için: bu adımda bir gramer penceresi var mı (sorulmuş olsa da)
  const gramPencere = o => { const a = o.adim || 0; return o.yukKis || GRAM_ADIM.length === 1 ? a >= GRAM_ADIM[0] && a <= (o.boy || 12) - 2 : GRAM_ADIM.some(x => a >= x && a <= x + 2); };
  // zayıf çekirdek (12.11: 11.11'de 7 dakikada 7 leech; das Einwohnermeldeamt üç kez üst üste yaz0 yanlış): lapses ≥ 3 ya da D ≥ 9,
  // S < 7 ve R < 0,8 olan vadeli / kurtarma öğesi sorulmak yerine kısa hatırlatma kartıyla gelir (sel.tur 'hatirlat'); günde en çok RT_GUN kart.
  // 5.12: kart yalnız karttır — öğe o gün sorulmaz, sorusu ertesi gün kartsız gelir (eskiden kartın hemen ardından soruluyordu: 5/5 olayda
  // 0 ara soru, ipucusuz sayılıp pk / bm yükseltiyordu)
  // 14.11 (D5): yeniden tanıtım kartı (R < 0,35 dahil) turda en çok RT_TUR, günde en çok RT_GUN (3 turda 5 kart tekrar hissini artırıyordu)
  const RT_GUN = 2, RT_TUR = 1;
  const cekirdekMi = (h, r) => !!(h && h.S) && h.S < 7 && r < VAD_DUSUK && ((h.lapses || 0) >= 3 || (h.D || 0) >= 9);
  function sec(durum, oturum, t, rnd) {
    rnd = rnd || Math.random;
    const S = durum.S, o = oturum, adim = o.adim || 0, boy = o.boy || 12, gs = durum.gunSay || {};
    const gecmis = o.gecmis || [], sonIds = gecmis.slice(-(ARA - 1)).map(x => x.id), sonBicim = gecmis.map(x => x.bicim);
    const yakin = id => sonIds.includes(id);
    const g = gun4(t);
    // 14.11 (D5): yeniden tanıtım kartı turda ≤ RT_TUR, günde ≤ RT_GUN
    // 5.12: kart yalnız karttır (sel.tur 'hatirlat'): öğe o gün sorulmaz (vadeliler: it.rtGun), sorusu ertesi gün kartsız gelir
    // (kart, karttan sonra en az bir cevap verilmişse yeniden gösterilebilir: it.rtT > m.last iken kart yok)
    const rtIzin = () => !o.klavyesiz && (o.rtN || 0) < RT_TUR && Object.values(S.items).filter(x => x.rtGun === g).length < RT_GUN;
    const kartOk = it => it.rtGun !== g && !(it.rtT && it.m && (it.m.last || 0) < it.rtT);
    const kartSec = (id, kaynak, r) => { const it = S.items[id]; it.rtGun = g; it.rtT = t; o.rtN = (o.rtN || 0) + 1; return { tur: 'hatirlat', id, kaynak, R: r }; };
    // 14.11 (D5): karışan çift aynı gün sorulmaz (eben / eher art arda): öbürü bugün yazıldı, bugün tanıtıldı ya da bu turda soruldu
    const karisikBugun = id => (C.karisan(id) || []).some(x => { const o2 = S.items[x]; return (o2 && ((o2.m && o2.m.gun === g) || (o2.tanit && gun4(o2.tanit) === g))) || gecmis.some(y => y.id === x); });
    const m1 = (id, kaynak, bag) => {
      const it = S.items[id];
      let bs = basamak(it, Object.assign({ id, t, klavyesiz: o.klavyesiz }, bag), rnd);
      let bc = bicimSec(it, bs.b, { id, t, zor: bs.zor, ipuclu: bs.ipuclu }, rnd, sonBicim);
      // zor biçimi üst üste kuralına takıldıysa normal merdiven
      if (!bc && bs.zor) { bs = basamak(it, Object.assign({ id, t, klavyesiz: o.klavyesiz }, bag, { zorOk: false }), rnd); bc = bicimSec(it, bs.b, { id, t, ipuclu: bs.ipuclu }, rnd, sonBicim); }
      if (!bc) return null;
      const r = R(it.m, t);
      const izin = rtIzin() && kartOk(it);
      let rt = bs.yenidenTanit && izin;
      // zayıf çekirdek: vadeli / kurtarma sorusu yerine kısa hatırlatma kartı (turda RT_TUR, günde RT_GUN öğe); soru ertesi gün
      if (!rt && izin && (kaynak === 'vadeli' || kaynak === 'kurtarma') && cekirdekMi(it.m, r)) rt = true;
      if (rt) return kartSec(id, kaynak, r);
      const x = { tur: 'm', id, kaynak, b: bs.b, bicim: bc.bicim, uretec: bc.uretec, R: r };
      if (kanitli(it.m)) x.kanit = true;   // 15.11 (E5): yanlışta yeniden sorma ipucusuz
      // zor soru: sel.zor (sözleşme §1), bNormal = merdivenin vereceği basamak (log: zor)
      if (bs.zor) Object.assign(x, { zor: true, bNormal: bs.bNormal });
      return x;
    };
    // 1) oturum kuyruğu (5.12'den beri yalnız artikel mini seti ve ayır); ilk gelen ilk çıkar
    const kuyrukSec = kq => {
      const it = S.items[kq.id] || {}, bc = kq.bicim ? { bicim: kq.bicim, uretec: null } : bicimSec(it, kq.b || 1, { id: kq.id, t, ipuclu: (kq.b || 1) === 2 }, rnd, []);
      // artikel kuyruğu (artikel mini seti, artOb) 'art' sayılır: turda artikel sınırı (ART_TUR) ve art arda flaş kuralı onları da görür (6.11 denetim)
      return { tur: bc.bicim === 'artikel' || bc.bicim === 'artOb' ? 'art' : 'm', kaynak: 'kuyruk', neden: kq.neden, id: kq.id, b: kq.b || 1, bicim: bc.bicim, uretec: bc.uretec, deneme: kq.deneme || 1, R: R(it.m, t), _k: kq };
    };
    // 5.12 ilk hatırlama: tanıtılmış, henüz sorulmamış öğe (ilkBekleyen: başka turda ve ≥ ILK.MS sonra, yoksa ertesi gün). İpucusuz
    // (yaz0 / bos0: harf ipucu düğmede, açılmazsa ipucusuz sayılır); klavyesiz turda seçmeli. "Biliyorum" denen (iddia): ön test (tur 'iddia').
    const ilkSecim = x => x.iddia ? { tur: 'iddia', kaynak: 'ilk', id: x.id }
      : { tur: 'm', kaynak: 'ilk', neden: 'ilk', id: x.id, b: o.klavyesiz ? 1 : 2, bicim: o.klavyesiz ? 'sec' : cumleIciMi(x.id) && C.tazeCumle(x.id) ? 'bos0' : 'yaz0', uretec: null, R: 0, ayniGun: x.bugun };
    const ilkL = () => ilkBekleyen(S, t, o).filter(x => !yakin(x.id) && !(x.iddia && o.klavyesiz));
    // 15.11 (E11): artikel mini seti (artset) turdaki artikel sınırına sayılır: turda artikel (flaş + artOb + artset) en çok ART_TUR + 1;
    // sınır dolunca bekleyen artset soruları atılır (turda 4–5 artikel oluyordu)
    if ((o.kuyruk || []).some(k => k.neden === 'artset') && gecmis.filter(x => x.tur === 'art').length >= ART_TUR_TOP) o.kuyruk = o.kuyruk.filter(k => k.neden !== 'artset');
    const kq = (o.kuyruk || []).filter(k => k.at <= adim && (!o.filtre || o.filtre(k.id))).sort((a, b) => a.at - b.at)[0];   // en erken sırası gelen
    if (kq) return kuyrukSec(kq);
    if (o.aksam) return aksamSec(S, o, t, rnd, kuyrukSec);
    const kt = kota(durum, t); o.yukKis = yukKisMi(kt);
    const partiAc = () => {
      // §5.2: yarımlar kotaya sayılmaz; partide kotanın yanında en çok 1 (25'likte 2) yarım, günde en çok 3.
      // Bilinçli sapma: kota kısılmışken (göç / genç / birikme) günde 1 yarım ve o yarım kotadan bir yer alır
      // (yük kapısı §11: 7. gün vadeli ≤ 0,8 × başlangıç; ünite kelimesi yine her gün en az 1 gelir)
      const kis = kt.sebep !== 'normal', n = Math.min(kt.kalan, boy >= 25 ? 5 : 3), yh = durum.donus ? 0 : (boy >= 25 ? 2 : 1);
      if (n <= 0 && (yh <= 0 || kis)) return null;
      // 15.11 (E3): kota frendeyken yeni kelime yalnız önemli (onem 1); yarım (Tuna'nın elle eklediği) ve kurs öğesi (18.11) her zaman
      const fo = kt.onemli ? id => (!o.filtre || o.filtre(id)) && ((S.items[id] && S.items[id].yarim) || kursMi(id) || onemOf(id) === 1) : o.filtre;
      const p = yeniParti(S, t, n, { yarimHak: yh, yarimGunluk: kis ? 1 : YARIM_GUN, yarimKotadan: kis, filtre: fo, yoklamaHak: o.klavyesiz ? 0 : Math.max(0, Math.min(YOKLAMA_TUR - (o.yoklama || 0), YOKLAMA_GUN - (gs.yoklama || 0))) });
      return p.ids.length ? { tur: 'parti', kaynak: 'parti', ids: p.ids, yoklama: p.yoklama } : null;
    };
    // 2) yeni parti: turda bir kez, 3 ≤ adım ≤ boy − 7
    if (!o.parti && adim >= 3 && adim <= boy - 7) { const p = partiAc(); if (p) return p; }
    // 2a) ilk hatırlama: turda en çok ILK.TUR, art arda değil, turun ilk sorusu değil (kalanı 7. adımda: başka malzeme yoksa)
    if (adim >= 1 && gecmis.filter(x => x.ilk).length < ILK.TUR && !(gecmis.length && gecmis[gecmis.length - 1].ilk)) {
      const il = ilkL()[0]; if (il) return ilkSecim(il);
    }
    // 2b) gramer sorusu (B1 sprinti, sözleşme S3): ana turda adım 5 ve 10 (sırası gelmiş kuyruk / parti önce gelirse en çok
    //     2 adım kayar: pencere 5–7, 10–12), pencere başına 1, turda en çok 2; o.gramVar === true ise (uygulama: Gramer.turSorusu bir soru verdi).
    //     Klavyesiz / akşam (yukarıda döndü) / momentum (art arda 2 yanlış) turunda yok; ısınma (adım < 3) zaten dışarıda.
    //     Odak bölümünde (o.odak; uygulama orada gramVar da vermez) yok. Gram cevabı tur adımına sayılır (oturumIsle), öğe hafızasına yazmaz.
    if (o.gramVar === true && !o.klavyesiz && !o.aksam && !o.odak && (o.yanlisSeri || 0) < 2) {
      // gi: sorulan gramlerin adımı (oturumIsle'nin kaydı; yoksa geçmişteki sırası)
      // her pencerede bir soru (o pencerenin başından beri gram yoksa); ilki kaçtıysa ikincisi yine gelir; birikmede tek yuva (yuvaAcik)
      if (yuvaAcik(GRAM_ADIM, 'gram', o, adim)) return { tur: 'gram', kaynak: 'gram' };
    }
    // 14.11 (D5): takılan öğe normal vadeli / kurtarma / ısınma havuzunda değil (kendi yuvası); karışan çiftin öbürü bugün sorulduysa bugün yok
    const vad = vadeliler(S, t, o.filtre).filter(v => !yakin(v.id) && !(v.tur === 'm' && (takildiMi(S.items[v.id].m) || karisikBugun(v.id))));
    const mVad = vad.filter(v => v.tur === 'm');
    // 3) metin etkinliği: turda bir, günde en çok 3; 8 ≤ adım ≤ boy − 3; boşluklar m.S ≥ 1,5 ve (vadeli ya da R < 0,9)
    //    6.11: yalnız ipucusuz yazmayı kanıtlamış öğeler (bm ≥ 2; metin boşluğu %35 doğruydu, seçmelide doğru → metinde %10)
    if (!o.metin && !o.klavyesiz && adim >= 8 && adim <= boy - 3 && (gs.metin || 0) < 3) {
      // 14.11: askıdaki, takılan, emekli, bugün zaten sorulmuş (aynı öğe günde ≤ 2) ve karışan çifti bugün sorulmuş öğe boşluk olmaz
      const ad = Object.keys(S.items).filter(id => { const it = S.items[id], h = it.m; return h && h.S >= 1.5 && (h.bm != null ? h.bm : bmBaslat(h)) >= 2 && (h.due <= t || R(h, t) < 0.9) && !yakin(id) && C.kind(id) !== 'p' && (!o.filtre || o.filtre(id))
        && !askidaMi(it) && !takildiMi(h) && !h.emk && h.gun !== g && it.rtGun !== g && !karisikBugun(id); })
        .sort((a, b) => (S.items[b].m.due <= t) - (S.items[a].m.due <= t) || R(S.items[b].m, t) - R(S.items[a].m, t));   // vadeliler önce
      if (ad.length >= 2) return { tur: 'metin', kaynak: 'metin', adaylar: ad.slice(0, 8) };
    }
    // 3b) 14.11 (D5) takılan yuvası: turda bir, adım ≥ 6; vadesi en eski takılan öğe. Son cevabı yanlış / küçük hataysa (ve kart hakkı varsa)
    //     önce yeniden tanıtım kartı (kanca / kural), ardından kelime cümlede verilmiş boşluk (bos0); değilse ipucusuz (cümlede bos, yoksa yaz):
    //     çıkış iki ayrı günde ipucusuz tam doğru (uygula). Klavyesiz turda yok.
    //     15.11 (E4): günde en çok TAKILAN.GUNDE (it.tkGun); son cevap yanlışsa kart olmasa da ipuçlu (bos0 / yaz0: ipuçlu doğru da çıkışa sayılır)
    const tkBugun = () => Object.values(S.items).filter(x => x.tkGun === g).length;
    if (!o.takilan && !o.klavyesiz && adim >= TAKILAN.ADIM && tkBugun() < TAKILAN.GUNDE) {
      const tk = vadeliler(S, t, o.filtre).filter(v => v.tur === 'm' && !yakin(v.id) && takildiMi(S.items[v.id].m) && !karisikBugun(v.id)).sort((a, b) => a.due - b.due)[0];
      if (tk) {
        const it = S.items[tk.id], h = it.m, taze = C.tazeCumle(tk.id);
        const sonYanlis = (h.lastG || 3) <= 2, rt = sonYanlis && kartOk(it) && rtIzin();
        it.tkGun = g;
        // 5.12: kart ise yalnız kart (takılan yuvası bu turda doldu); sorusu ertesi gün kartsız, ipuçlu
        if (rt) { o.takilan = true; return kartSec(tk.id, 'takilan', tk.R); }
        const bicim = sonYanlis ? (taze ? 'bos0' : 'yaz0') : (taze || cumleIciMi(tk.id) ? 'bos' : 'yaz');
        return { tur: 'm', id: tk.id, kaynak: 'takilan', b: 2, bicim: cumleIciMi(tk.id) && bicim === 'yaz0' ? 'bos0' : bicim, uretec: null, R: tk.R };
      }
    }
    // 4) kurtarma: turda bir, adım ≥ 6; R < 0,6 ya da 3 gündür bekleyen vadeli öğelerden R'si en düşük; B2 yaz0 (S4; tanıtım günü / ilk tekrarda B1)
    if (!o.kurtarma && adim >= 6) {
      const k = mVad.filter(v => v.R < 0.6 || t - v.due >= 3 * DAY).sort((a, b) => a.R - b.R)[0];
      if (k) { const x = m1(k.id, 'kurtarma', { kurtarma: true }); if (x) return x; }
    }
    // 5) ısınma (ilk 3) ve momentum (art arda 2 yanlış): R'si en yüksek vadeli öğe, bir basamak aşağıdan (S4: seçmeli serbest değilse yaz0)
    // 26.10: ısınma yalnız günün ilk turunda (günün ilk 3 cevabı); her turda olunca çok turlu günde onlarca soru seçmeliye düşüyordu (25.10: 12 turda 26)
    const gunN = (S.tage && S.tage[gun4(t)] && S.tage[gun4(t)].n) || 0, isinma = adim < 3 && gunN < 3;
    // zor soru turda en çok ZOR_TUR (tur ezici olmasın); klavyesiz turda yok
    // Zayıflar'da (o.zayif) zor soru yok (CLAUDE.md; 7.11 denetim: Zayıflar turunun ilk kartı "zor soru · ipucusuz" geliyordu)
    const zorOk = !o.klavyesiz && !o.zayif && gecmis.filter(x => x.zor).length < ZOR_TUR;
    if (isinma || (o.yanlisSeri || 0) >= 2) {
      const kaynak = isinma ? 'isinma' : 'momentum';
      // 12.11: güçlü öğede (gucluMu) normal merdiven + zor soru kapısı; zayıfta eskisi gibi bir basamak aşağı, ipuçlu
      // 14.11 (D4): çok güçlü öğe (S ≥ 30) ısınmaya girmez (S 98 kelimeyi günün ilk sorusu yapmak "sikko" geliyordu)
      for (const v of mVad.filter(v => !isinma || (S.items[v.id].m.S || 0) < GUCLU_UST.S).sort((a, b) => b.R - a.R)) { const x = m1(v.id, kaynak, { isinma, momentum: kaynak === 'momentum', zorOk }); if (x) return x; }
    }
    // 6) vadeli öğeler: R < 0,8 olanlar en düşük R'den, sonra R azalan; artikel flaşı turda ≤ 3 (der olmayan önce); kök turda 1, günde 4
    //    S3 artOb: artikel hafızası vadeli isimde flaş yerine öbek içinde artikel (art.lapses ≥ 3 → hep, değilse %50; klavyesiz turda yok)
    const artSay = gecmis.filter(x => x.tur === 'art').length, kokSay = gecmis.filter(x => x.tur === 'kok').length;
    const derMi = id => ((C.byId[id] || {}).art || '') === 'der';
    // zayıf / güçlü dönüşümü (ZAYIF_PAY): bu turdaki vadeli anlam yuvaları (oturumIsle: vk 'z' | 'g')
    const vGec = gecmis.filter(x => x.vk), zSay = vGec.filter(x => x.vk === 'z').length, azSay = vGec.filter(x => x.az).length;
    let azYedek = null;
    const sirali = vad.slice().sort(zSay * ZAYIF_PAY <= vGec.length ? vadSira : gucluSira);
    let artlar = sirali.filter(v => v.tur === 'art').sort((a, b) => (derMi(a.id) ? 1 : 0) - (derMi(b.id) ? 1 : 0) || vadSira(a, b));
    // 14.11 (D7): A1 (tier 1) isimde flaş yok: öbek içinde (artOb), kurulamazsa sorulmaz; art.lapses ≥ 5 → önce kural / kanca kartı (sel.kuralKart)
    const tier1 = id => { try { return C.tierOf(id) === 1; } catch (e) { return false; } };
    const artSecim = a => {
      const ah = (S.items[a.id] || {}).art || {}, a1 = tier1(a.id);
      if (a1 && (o.klavyesiz || !C.artObVar(a.id))) return null;
      const ob = !o.klavyesiz && C.artObVar(a.id) && (a1 || (ah.lapses || 0) >= 3 || rnd() < 0.5);
      return Object.assign({ tur: 'art', kaynak: 'vadeli', id: a.id, b: 0, bicim: ob ? 'artOb' : 'artikel', R: a.R }, (ah.lapses || 0) >= ART_TAKILAN.L ? { kuralKart: true } : null);
    };
    // flaşlar art arda blok olmasın: son 2 soruda flaş varsa önce başka soru (başka aday yoksa yine flaş)
    const sonArt = gecmis.slice(-2).some(x => x.tur === 'art');
    let ilkAday = null, artYedek = null;
    for (const v of sirali) {
      if (v.tur === 'art') {
        if (artSay >= ART_TUR) continue;
        while (artlar.length && !artSecim(artlar[0])) artlar = artlar.slice(1);
        const a = artlar[0];
        if (!a) continue;
        if (sonArt) { artYedek = artYedek || a; continue; }
        return artSecim(a);
      }
      if (v.tur === 'kok') {
        if (o.klavyesiz || kokSay >= 1 || (gs.kok || 0) >= 4) continue;
        const k = S.kok[v.base];
        return { tur: 'kok', kaynak: 'vadeli', id: v.id, base: v.base, b: 0, bicim: k.S < 7 ? 'kokSatz' : 'kok', R: v.R };
      }
      if (azOnemMi(v.id, v.R) && (azSay + 1) * AZ_PAY > vGec.length + 1) { azYedek = azYedek || v; continue; }
      const x = m1(v.id, 'vadeli', { zorOk });
      if (x) { if (azOnemMi(v.id, v.R)) x.az = true; return x; }
      ilkAday = ilkAday || v;
    }
    // yalnız az önemli vadeli kaldıysa sınır kalkar
    if (azYedek && !ilkAday) { const x = m1(azYedek.id, 'vadeli', { zorOk }); if (x) { x.az = true; return x; } ilkAday = azYedek; }
    // biçim kuralı hiçbir adaya uymadıysa ilk aday kuralsız
    if (ilkAday) {
      const it = S.items[ilkAday.id], bs = basamak(it, { id: ilkAday.id, t, klavyesiz: o.klavyesiz }, rnd);
      const bc = bicimSec(it, bs.b, { id: ilkAday.id, t, ipuclu: bs.ipuclu }, rnd, []);
      return { tur: 'm', kaynak: 'vadeli', id: ilkAday.id, b: bs.b, bicim: bc.bicim, uretec: bc.uretec, R: ilkAday.R };
    }
    if (artYedek) return artSecim(artYedek);
    // 6b) yeni kök: günde en çok 2 (düzensiz fiil, formları görülmüş, m.S ≥ 2)
    if (!o.klavyesiz && kokSay < 1 && (gs.kok || 0) < 4 && (gs.kokYeni || 0) < 2) {
      const tanir = it => !!it && !(it.tanit && gun4(it.tanit) === gun4(t)) && (!!it.a1 || !!(it.m && it.m.S >= 2));
      const yk = Object.entries(S.kok || {}).find(([, k]) => !k.S && k.ornek && kokUygun(k.ornek) && tanir(S.items[k.ornek]) && !yakin(k.ornek) && (!o.filtre || o.filtre(k.ornek)));
      if (yk) return { tur: 'kok', kaynak: 'yeniKok', id: yk[1].ornek, base: yk[0], b: 0, bicim: 'kokSatz', R: 0 };
    }
    // 7) vadeli yoksa: kota varsa parti (kota kalmışsa turun ikinci partisi de olabilir); kuyrukta bekleyen soru varsa
    //    sırasını beklemeden (son 2 sorudaki öğe hariç); yoksa tur biter (+3 yeni teklifi günde bir, birikme yoksa üç)
    //    (önceki partinin mini / ikinci soruları bitmeden yeni parti açılmaz: ikinci hatırlama tanıtımdan ≤ 6 soru sonra kalsın)
    //    Malzeme yokken (yalnız bekleyen kuyruk) son sorulan öğe dışındaki en erken kuyruk sorusu sırasını beklemeden gelir.
    // 5.12: önce bekleyen ilk hatırlamalar (tur sınırı ve "art arda değil" kuralı burada yok; "bu turda gösterilmedi / ≥ ILK.MS" kuralı var)
    { const il = ilkL()[0]; if (il) return ilkSecim(il); }
    const son1 = gecmis.length ? gecmis[gecmis.length - 1].id : null;
    const bekleyen = (o.kuyruk || []).filter(k => !o.filtre || o.filtre(k.id));
    { const p = partiAc(); if (p) return p; }
    const bek = bekleyen.filter(k => k.id !== son1).sort((a, b) => a.at - b.at)[0];
    if (bek) return kuyrukSec(bek);
    // "+3 yeni" teklifi: günde bir; birikme sıfırsa (tekrarlar günü gününe) günde üç kez
    const teklifSay = +gs.ekYeniTeklif || 0, teklifHak = kt.birikme <= kt.kap / 4 ? 3 : 1;   // sayaç kabulde artar (ekYeniAl)
    return { tur: 'bitti', kaynak: 'bitti', teklif: teklifSay < teklifHak ? '+3' : null };
  }
  // cevaptan sonra oturumu ilerlet: adım, geçmiş, art arda yanlış, yeniden sorma kuyruğu (§4.4)
  function oturumIsle(o, secim, sonuc, rnd) {
    rnd = rnd || Math.random;
    o.kuyruk = o.kuyruk || []; o.gecmis = o.gecmis || [];
    const i = o.kuyruk.indexOf(secim._k); if (i >= 0) o.kuyruk.splice(i, 1);
    o.adim = (o.adim || 0) + 1;
    o.gecmis.push(Object.assign({ id: secim.id, bicim: secim.bicim, tur: secim.tur }, secim.zor ? { zor: true } : null, secim.tur === 'gram' ? { a: o.adim - 1 } : null,
      secim.kaynak === 'vadeli' && secim.tur === 'm' ? Object.assign({ vk: secim.R < VAD_DUSUK ? 'z' : 'g' }, secim.az ? { az: true } : null) : null, secim.neden === 'ilk' ? { ilk: true } : null));
    if (secim.kaynak === 'kurtarma') o.kurtarma = true;
    if (secim.kaynak === 'takilan') o.takilan = true;
    const yanlis = sonuc && sonuc.ergebnis === 'falsch';
    o.yanlisSeri = yanlis ? (o.yanlisSeri || 0) + 1 : 0;
    // 5.12 (Tuna: "kelimeyi veriyor, hemen sonra soruyor"): yanlıştan sonra aynı turda yeniden sorma YOK (sonuç paneli doğrusunu az önce
    // gösterdi; 19.11–5.12: yeniden sormaların %78'i doğru, ertesi güne faydası ölçülemedi). Vade zaten yarın: gerçek sınav ertesi gün.
    return o;
  }
  // parti başladı: tanıtım kartları art arda (sayılmaz). 5.12: tanıtılan kelime bu turda SORULMAZ (eski "ikinci hatırlama" 4–5 soru /
  // ~1 dk sonra geliyordu: kısa süreli bellekten kopya; ertesi günün ipucusuz cevabını öngörmüyordu). İlk sorusu ilk hatırlama yuvasında
  // (sec 2a: başka turda ve ≥ ILK.MS sonra, yoksa ertesi gün). o.gosterilen: bu turda tanıtılanlar.
  function partiBasladi(o, ids) {
    o.kuyruk = o.kuyruk || [];
    o.gosterilen = o.gosterilen || {};
    (ids || []).forEach(id => { o.gosterilen[id] = 1; });
    return o;
  }

  // §4.3 yazım hoşgörüsü: lemma ≥ 5 ve lev 1 ya da ≥ 10 ve lev ≤ 2; umlaut farkı değil; yazılan sözlükte başka kelime değil
  const UML = s => s.replace(/ä/g, 'a').replace(/ö/g, 'o').replace(/ü/g, 'u');
  const ACIK = s => s.toLowerCase().replace(/ae/g, 'ä').replace(/oe/g, 'ö').replace(/ue/g, 'ü').replace(/ss/g, 'ß');
  function yazimMi(yazilan, hedef) {
    const y = String(yazilan || '').trim().toLowerCase(), h = String(hedef || '').trim().toLowerCase();
    if (!y || y === h || ACIK(y) === ACIK(h)) return false;
    if (UML(y) === UML(h)) return false;
    if (C.LEX && C.LEX.has(y)) return false;
    const d = lev(y, h);
    return (h.length >= 5 && d === 1) || (h.length >= 10 && d <= 2);
  }

  // ================= Göç (§8) =================
  const PROD = new Set(['wort', 'prod', 'abr', 'nsatz', 'satz', 'refl', 'ndek']);
  const REK = new Set(['erk', 'bed']);
  const TUR_OFS = { erk: 0.5, bed: 0.5, art: 0.5, wort: 0, prod: 0, abr: 0, nsatz: 0, satz: 0, refl: 0, ndek: 0, stamm: 0, pak: 0, luecke: 0 };
  const gecerli = id => { const k = C.kind(id); return k === 'v' ? !!C.vById[id] : k === 'w' ? !!C.wById[id] : k === 'n' ? !!C.byId[id] : false; };
  const hafiza = (c, S_) => ({ S: S_ == null ? c.S : S_, D: c.D, last: c.last, reps: c.reps || 0, lapses: c.lapses || 0, lastG: c.lastG || 3 });
  // öğe başına idempotent: m'si olmayan her öğe kendi kartlarından kurulur (eski istemcinin birleştirmesine karşı kendini onarır)
  function goc(S, t, ret) {
    ret = ret || (S.einst && S.einst.ret) || 0.85;
    const K = S.karten || {}, kz = S.kontrol || {}, items = S.items = S.items || {};
    const kartlar = {};
    Object.keys(K).forEach(u => { const i = u.lastIndexOf(':'), id = u.slice(0, i); (kartlar[id] = kartlar[id] || []).push({ t: u.slice(i + 1), c: K[u] }); });
    const selbstSon = (id, c) => !!(c.selbst && kz[id] && c.last === kz[id]);
    const uretimHedef = (id, it) => C.kind(id) === 'v' || C.tierOf(id) <= 2 || it.quelle === 'unite' || !!it.a1;
    const vade = h => { h.due = h.last + Math.min(FSRS.intervalDays(h.S, ret), MAX_ARALIK) * DAY; return h; };
    const r = { oge: 0, m: 0, mProd: 0, mRek: 0, mRekIndirim: 0, mSelbst: 0, yarim: 0, art: 0, artSelbst: 0, kok: 0, kokS: 0, pak: 0, olu: 0 };
    if (!S.kartenV3 && Object.keys(K).length) S.kartenV3 = JSON.parse(JSON.stringify(K));   // dondurulmuş kopya (geri dönüş)
    Object.keys(items).forEach(id => {
      const it = items[id];
      if (!gecerli(id)) { r.olu++; return; }
      r.oge++;
      const ks = (kartlar[id] || []).filter(k => k.c && k.c.S);
      const a1 = a1Mi(it);
      // A1 düğmesiyle (bilerek m'siz) kurulan öğe yarım olmaz; buggy sürümün yazdığı yarım işareti de silinir
      if (a1 && it.yarim && !it.tanit && !(it.m && it.m.S)) delete it.yarim;
      // m'siz öğe kendi kartlarından kurulur; kartı olmayan öğe yalnız ilk göçte yarım olur (sonra bilerek m'siz kurulanlar
      // — A1, okurken eklenen, bugün tanıtılan — dokunulmaz)
      if (!(it.m && it.m.S) && !a1 && (ks.length || !S.goc4)) {
        const guv = k => !selbstSon(id, k.c);
        const son = l => l.sort((a, b) => b.c.last - a.c.last)[0];
        const p = son(ks.filter(k => PROD.has(k.t) && guv(k)));
        const q = son(ks.filter(k => REK.has(k.t) && guv(k)));
        const sb = son(ks.filter(k => (PROD.has(k.t) || REK.has(k.t)) && !guv(k)));
        let m = null;
        if (p) { const c = p.c; m = Object.assign(hafiza(c), { pk: c.lastG >= 2 ? ((c.reps || 0) - (c.lapses || 0) >= 2 ? 2 : 1) : 0 }); r.mProd++; }
        else if (q) { const c = q.c, ind = uretimHedef(id, it); m = Object.assign(hafiza(c, ind ? c.S * 0.5 : c.S), { pk: 0 }); if (ind) { m.D = Math.max(c.D, 5); r.mRekIndirim++; } r.mRek++; }
        else if (sb) { const c = sb.c; m = Object.assign(hafiza(c, Math.min(c.S, 2)), { pk: 0, dogrula: 1 }); r.mSelbst++; }
        if (m) { it.m = vade(m); delete it.yarim; } else { it.m = null; it.yarim = 1; }
        // kartenV3 = göçün tükettiği kartlar: sonradan (birleştirmeyle gelen öğede) kurulan m'nin kartları da eklenir,
        // v3Yetis onları ikinci kez uygulamasın (göç kuralları: üretim önce, "biliyorum" güvenilmez)
        if (S.kartenV3) ks.forEach(k => { const u = id + ':' + k.t, v = S.kartenV3[u]; if (!v || (v.last || 0) < k.c.last) S.kartenV3[u] = JSON.parse(JSON.stringify(k.c)); });
      }
      if (it.m && it.m.S) r.m++; else if (it.yarim) r.yarim++;
      const ak = K[id + ':art'];
      if (!it.art && C.kind(id) === 'n' && !C.plOnly(id) && ak && ak.S) {
        const s = selbstSon(id, ak);
        it.art = vade(hafiza(ak, s ? Math.min(ak.S, 2) : ak.S));
        if (s) r.artSelbst++;
      }
      if (it.art) r.art++;
      const st = K[id + ':stamm'];
      if (st && C.kind(id) === 'v') {
        const bs = C.base(id), kk = S.kok = S.kok || {};
        if (!kk[bs] || (!kk[bs].S && st.S)) kk[bs] = st.S ? Object.assign(vade(hafiza(st)), { ornek: id }) : { ornek: id, yeni: 1 };
        (S.formGesehen = S.formGesehen || {})[id] = true;
      }
    });
    Object.keys(K).filter(u => u.endsWith(':pak')).forEach(u => {
      const pid = u.slice(0, -4), c = K[u], pk = S.pakete = S.pakete || {};
      if (!c.S) return;
      pk[pid] = pk[pid] || {};
      if (!pk[pid].m) { pk[pid].m = vade(hafiza(c)); r.pak++; }
    });
    r.kok = Object.keys(S.kok || {}).length; r.kokS = Object.values(S.kok || {}).filter(k => k.S).length;
    r.vadeli = Object.values(items).filter(it => (it.m && it.m.S && it.m.due <= t) || (it.art && it.art.S && it.art.due <= t)).length;
    r.ret = ret;
    tageGoc(S);
    if (!S.goc4) S.goc4 = { zaman: t, rapor: r, v3Yedek: false };
    S.surum = Math.max(S.surum || 0, 4);
    return r;
  }
  // gün sayaçları (M6): tageC'si olmayan gün (v3'ün ya da eski istemcinin saydığı) tageC[gün].v3 olur; toplamlar korunur.
  // xpToplam türetilir (Σ tage.xp + xpTaban); günlere dağılmamış eski puan bir kez xpTaban'a yazılır
  function tageGoc(S) {
    const tg = S.tage = S.tage || {}, tc = S.tageC = S.tageC || {};
    Object.keys(tg).forEach(g => { if (!tc[g] && tg[g]) tc[g] = { v3: JSON.parse(JSON.stringify(tg[g])) }; });
    if (S.xpTaban == null) S.xpTaban = Math.max(0, (S.xpToplam || 0) - Object.values(tg).reduce((a, x) => a + ((x && x.xp) || 0), 0));
    tageTuret(S);
  }
  // G-Counter: her cihaz yalnız kendi sayacını artırır; gün toplamı = cihazların toplamı (alan alan, modi dahil).
  // tage[g] hiçbir alanda düşmez (göç günü eski istemcinin tage'e doğrudan yazdıkları silinmez)
  function gunEkle(top, v) {
    Object.entries(v || {}).forEach(([k, x]) => {
      if (typeof x === 'number' && Number.isFinite(x)) top[k] = (top[k] || 0) + x;
      else if (k === 'modi' && x && typeof x === 'object') { top.modi = top.modi || {}; Object.entries(x).forEach(([m, o]) => { top.modi[m] = top.modi[m] || {}; gunEkle(top.modi[m], o); }); }
    });
    return top;
  }
  function gunMax(a, b) {
    const x = Object.assign({}, a || {});
    Object.entries(b || {}).forEach(([k, v]) => {
      if (typeof v === 'number') x[k] = Math.max(typeof x[k] === 'number' ? x[k] : 0, v);
      else if (k === 'modi' && v && typeof v === 'object') { x.modi = Object.assign({}, x.modi); Object.entries(v).forEach(([m, o]) => { x.modi[m] = gunMax(x.modi[m], o); }); }
      else if (x[k] === undefined) x[k] = v;
    });
    return x;
  }
  function tageTuret(S, g) {
    const tg = S.tage = S.tage || {}, tc = S.tageC || {};
    (g ? [g] : Object.keys(tc)).forEach(d => {
      if (!tc[d]) return;
      const top = {};
      Object.values(tc[d]).forEach(v => gunEkle(top, v));
      tg[d] = gunMax(tg[d], top);
    });
    S.xpToplam = Object.values(tg).reduce((a, x) => a + ((x && x.xp) || 0), 0) + (S.xpTaban || 0);
    return g ? tg[g] : tg;
  }
  // eski istemcinin (v3) yazdığı ve göçün görmediği kart cevaplarını hafızaya uygular (zaman sırasıyla, kartın notu + tür ofseti).
  // Süzgeç kart başına: kartenV3'te (göçün tükettiği kartlar) olmayan ya da ondan yeni cevap. goc4.zaman'a bakılmaz: göçten ÖNCE
  // başka cihazda verilip bu cihazın göç anında henüz çekmediği cevaplar da uygulanır (hedefin last'ından yeniyse).
  // Gölge kart (g4 === last) iki kez sayılmaz; ama hedefi kartınkinden eskiyse (eski istemcinin yerel-kazanır birleştirmesi
  // bayat m / kok / pakete yazdı) hedef kartın değerlerinden onarılır. Döner: uygulanan + onarılan sayısı
  const HAF = ['S', 'D', 'last', 'due', 'reps', 'lapses', 'lastG'];
  function v3Yetis(S, t) {
    if (!S.goc4 || !S.karten) return 0;
    const ret = (S.einst && S.einst.ret) || 0.85, V3 = S.kartenV3;
    const gorulmedi = (u, c) => !V3 || !V3[u] || c.last > (V3[u].last || 0);
    const l = Object.entries(S.karten).filter(([u, c]) => c && c.S && !c.selbst && gorulmedi(u, c)).sort((a, b) => a[1].last - b[1].last);
    let n = 0;
    l.forEach(([u, c]) => {
      const i = u.lastIndexOf(':'), id = u.slice(0, i), tur = u.slice(i + 1), g = c.lastG || 3, ofs = TUR_OFS[tur] || 0;
      // hedef: { al: () => hafıza, koy: h => yaz, pk }
      let al, koy, pkSay = false;
      if (tur === 'pak') {
        const p = (S.pakete || {})[id]; if (!p) return;
        al = () => p.m; koy = h => { p.m = h; };
      } else if (tur === 'stamm') {
        if (C.kind(id) !== 'v') return;
        const bs = C.base(id), kk = S.kok = S.kok || {};
        al = () => (kk[bs] && kk[bs].S ? kk[bs] : null);
        koy = h => { kk[bs] = Object.assign({}, kk[bs] || {}, h, { ornek: (kk[bs] && kk[bs].ornek) || id }); delete kk[bs].yeni; };
      } else {
        const it = S.items[id]; if (!it) return;
        const anah = tur === 'art' ? 'art' : 'm';
        if (anah === 'm' && !PROD.has(tur) && !REK.has(tur)) return;
        al = () => (it[anah] && it[anah].S ? it[anah] : null);
        koy = h => { it[anah] = h; if (anah === 'm') { delete it.yarim; delete it.m.dogrula; } };
        pkSay = anah === 'm' && PROD.has(tur) && g >= 3;
      }
      const h = al();
      if (h && c.last <= h.last) return;
      if (c.g4 != null && c.g4 === c.last) {
        // gölge kart: aynı cevap zaten bir hafızaya yazılmıştı; hedef bayatsa kartın değerleriyle onar
        const x = Object.assign({}, h || {});
        HAF.forEach(k => { if (c[k] !== undefined) x[k] = c[k]; });
        koy(x); n++;
        return;
      }
      if (c.g4 != null && c.last < c.g4) return;
      koy(guncelle(h, g, c.last, ret, ofs, { pkSay, kapisiz: tur === 'art' }));
      n++;
    });
    return n;
  }
  // gölge yazım (göçten sonra 30 gün): hafıza güncellemesi sorulan biçimin eski kartına da yazılır (v3'e dönüş veri kaybetmesin)
  const ESKI = { n: { sec: 'erk', anla: 'erk', metinde: 'erk', yaz0: 'wort', yaz: 'wort', yoklama: 'wort', bos0: 'nsatz', bos: 'nsatz', cumle: 'nsatz', metin: 'nsatz' },
    v: { sec: 'bed', anla: 'bed', metinde: 'bed', yaz0: 'abr', yaz: 'abr', kalip: 'abr', yoklama: 'abr', bos0: 'satz', bos: 'satz', cumle: 'satz', metin: 'satz' },
    w: { sec: 'erk', anla: 'erk', metinde: 'erk', yaz0: 'prod', yaz: 'prod', yoklama: 'prod', bos0: 'nsatz', bos: 'nsatz', cumle: 'nsatz', metin: 'nsatz' } };
  function eskiTur(id, bicim, uretec) {
    if (bicim === 'artikel' || bicim === 'artOb') return 'art';
    if (bicim === 'kok' || bicim === 'kokSatz' || bicim === 'kokSec') return 'stamm';
    if (uretec === 'ndek' || uretec === 'refl') return uretec;
    return (ESKI[C.kind(id)] || ESKI.w)[bicim] || null;
  }
  function golge(S, id, tur, h, t) {
    if (!S.karten || !h || !h.S || !tur) return false;
    if (S.goc4 && t - S.goc4.zaman > 30 * DAY) return false;
    const u = (tur === 'stamm' && h.ornek ? h.ornek : id) + ':' + tur;
    S.karten[u] = Object.assign({}, S.karten[u] || {}, { S: h.S, D: h.D, last: h.last, due: h.due, lastG: h.lastG, reps: h.reps, lapses: h.lapses, g4: h.last });
    ['neu', 'lern', 'urspr', 'selbst', 'kredi', 'dogrula'].forEach(k => delete S.karten[u][k]);
    return true;
  }

  // ================= Senkron =================
  // uzaktaki kayıt bu koddan yeni şemadaysa dokunma; yerel neredeyse boşsa (yeni cihaz) yalnız birleştir, yazma
  function yazabilir(lok, uz, kodSurum) {
    if (!uz) return { birlestir: false, yaz: true, sebep: 'ok' };
    if ((uz.surum || 0) > kodSurum) return { birlestir: false, yaz: false, sebep: 'yeni-sema' };
    // benzer benzerle: uzak v4 ise m'li öğe sayısı, uzak v3 ise kart sayısı (yerel v4 de karten'i korur)
    const v4 = kodSurum >= 4 && (uz.surum || 0) >= 4;
    const say = s => v4 ? Object.values((s && s.items) || {}).filter(it => it && it.m && it.m.S).length : Object.keys((s && s.karten) || {}).length;
    if (say(lok) < say(uz) / 2) return { birlestir: true, yaz: false, sebep: 'bos-yerel' };
    return { birlestir: true, yaz: true, sebep: 'ok' };
  }
  const sonra = (a, b) => (!a ? b : !b ? a : ((a.last || 0) >= (b.last || 0) ? a : b));
  // alan alan birleştirme; app.js zustandBirlestir'in (v3) bütün alanlarını kapsar, üstüne v5 alanları (m/art/kok/pakete.m/tageC):
  // hafızalarda last'ı büyük olan; tage gün başına en büyük (yerelde olmayan uzak gün korunur); unite idx/done birleşim;
  // xpToplam / seri.rekor / oyun.rekor en büyük; fehlTage birleşim, leech VEYA, seit en küçük; tageC cihaz başına (G-Counter),
  // tage[g] yalnız cihaz toplamı daha büyükse değişir (göç günü eski istemcinin saydığı cevaplar silinmez). normalize çağıran yapar.
  const SADE = ['iz', 'formGesehen', 'gelesen', 'kalipFav', 'aktSaetze', 'aktTexte', 'fiilMetin', 'kontrol'];
  // cümle geçmişi (S.kontext[id]): eski düz metin / t'siz / t 0 kayıt → { s, t: KX_ESKI } (6.11: cümle geçmişi o gün başladı; 30 gün sayılır)
  const KX_ESKI = Date.UTC(2026, 10, 6);
  const kontextListe = a => (Array.isArray(a) ? a : a ? [a] : [])
    .map(e => (typeof e === 'string' ? { s: e, t: KX_ESKI } : e && typeof e.s === 'string' && !(e.t > 0) ? Object.assign({}, e, { t: KX_ESKI }) : e))
    .filter(e => e && typeof e.s === 'string');
  // açılışta bir kez (idempotent): yerel cümle geçmişindeki eski kayıtlar KX_ESKI'ye; değişen öğe sayısı
  function kontextOnar(S) {
    let n = 0;
    Object.entries((S && S.kontext) || {}).forEach(([id, a]) => {
      if ((Array.isArray(a) ? a : [a]).some(e => typeof e === 'string' || (e && !(e.t > 0)))) { S.kontext[id] = kontextListe(a); n++; }
    });
    return n;
  }
  // gramer hayaletleri (8.11): çözülen hayalet (iki doğru) ya da takılan (leech) cihazında silinir; öbür cihazın eski kopyası birleştirmede
  // geri gelmesin. Hayaletin son güncellemesi ≈ due − adım aralığı (1: 5 dk, 2: 1 gün, 3: 3 gün); anahtarı olmayan tarafın o teil'deki son
  // cevabı (gram.konu[k].teil[t].son) bundan yeniyse hayalet o tarafta çözülmüş / silinmiştir → alınmaz. İki tarafta varsa yeni güncellenen.
  const GH_ARA = { 1: 5 * 60000, 2: DAY, 3: 3 * DAY };
  function ghostBirlestir(a, b) {
    const ga = a.ghost || {}, gb = b.ghost || {}, out = {};
    const guncel = h => (h && h.due ? h.due - (GH_ARA[h.adim] || 0) : 0);
    const teilSon = (g, key) => { const i = key.indexOf(':'), k = key.slice(0, i), tl = key.slice(i + 1); return ((((g.konu || {})[k] || {}).teil || {})[tl] || {}).son || 0; };
    new Set([...Object.keys(gb), ...Object.keys(ga)]).forEach(key => {
      const x = ga[key], y = gb[key];
      if (x && y) out[key] = guncel(x) >= guncel(y) ? x : y;
      else if (x) { if (teilSon(b, key) <= guncel(x)) out[key] = x; }
      else if (teilSon(a, key) <= guncel(y)) out[key] = y;
    });
    return out;
  }
  const TOP_ALAN = ['n', 'richtig', 'fast', 'falsch', 'xp'];
  function birlestir(lok, uz) {
    if (!uz || typeof uz !== 'object') return lok;
    lok = lok || {};
    const m = Object.assign({}, uz, lok);
    const her = (k, f) => {
      if (lok[k] === undefined && uz[k] === undefined) return;
      const o = Object.assign({}, uz[k] || {});
      Object.entries(lok[k] || {}).forEach(([x, v]) => { o[x] = o[x] === undefined ? v : f(v, o[x]); });
      m[k] = o;
    };
    her('karten', sonra);
    her('items', (a, b) => {
      const x = Object.assign({}, b, a);
      // 5.12 (doğrulama): gösterim alanları son olaydan (yerel eski değer uzaktaki bugünkü kartı / tanıtımı ezmesin): hatırlatma kartı
      // (rtGun / rtT) ve tanıtım (tanit; yarim / iddia / yeni4 / yarimGun o kopyadan)
      const al = (kaynak, ks) => ks.forEach(k => { if (kaynak[k] === undefined) delete x[k]; else x[k] = kaynak[k]; });
      if (String(a.rtGun || '') !== String(b.rtGun || '') || (a.rtT || 0) !== (b.rtT || 0)) al(String(b.rtGun || '') > String(a.rtGun || '') || (b.rtT || 0) > (a.rtT || 0) ? b : a, ['rtGun', 'rtT']);
      if ((a.tanit || 0) !== (b.tanit || 0)) al((b.tanit || 0) > (a.tanit || 0) ? b : a, ['tanit', 'yarim', 'iddia', 'yeni4', 'yarimGun']);
      x.m = sonra(a.m, b.m); x.art = sonra(a.art, b.art);
      if (!x.m) x.m = a.m === undefined ? b.m : a.m;
      if (x.m && x.m.S) { delete x.yarim; delete x.iddia; }
      x.fehlTage = [...new Set([...(b.fehlTage || []), ...(a.fehlTage || [])])].sort();
      if (a.leech || b.leech) x.leech = true;
      if (a.seit || b.seit) x.seit = Math.min(a.seit || Infinity, b.seit || Infinity);
      // 14.11 onarım (m.onr): aynı son cevaplı iki kopyada onarılmış olan kazanır
      if (a.m && b.m && a.m.last === b.m.last && !!a.m.onr !== !!b.m.onr) x.m = a.m.onr ? a.m : b.m;
      // 14.11 askı: en yeni askı ile en yeni geri alma karşılaştırılır (askiBirlestir)
      askiBirlestir(x, a, b);
      ['m', 'art'].forEach(k => { if (x[k] === undefined) delete x[k]; });
      return x;
    });
    her('kok', (a, b) => Object.assign({}, b, a, sonra(a.S ? a : null, b.S ? b : null) || {}));
    her('pakete', (a, b) => { const x = Object.assign({}, b, a); const h = sonra(a.m, b.m); if (h) x.m = h; return x; });
    her('tage', (a, b) => ((a.n || 0) >= (b.n || 0) ? a : b));
    her('unite', (a, b) => Object.assign({}, b, a, { idx: Object.assign({}, b.idx, a.idx), done: Object.assign({}, b.done, a.done) }));
    SADE.forEach(k => her(k, a => a));
    if (lok.xpToplam !== undefined || uz.xpToplam !== undefined) m.xpToplam = Math.max(lok.xpToplam || 0, uz.xpToplam || 0);
    if (uz.seri || lok.seri) {
      const a = lok.seri || {}, b = uz.seri || {};
      m.seri = Object.assign({}, b, a, { rekor: Math.max(a.rekor || 0, b.rekor || 0), donmus: Object.assign({}, b.donmus, a.donmus) });
    }
    if (uz.oyun || lok.oyun) m.oyun = Object.assign({}, uz.oyun, lok.oyun, { rekor: Math.max((lok.oyun || {}).rekor || 0, (uz.oyun || {}).rekor || 0) });
    // ayarlar: yerelde ilerleme varsa yerelinki (yeni cihazın varsayılanları uzaktakini ezmesin)
    const dolu = s => Object.keys((s && s.karten) || {}).length || Object.values((s && s.items) || {}).some(it => it && it.m && it.m.S);
    if (lok.einst || uz.einst) m.einst = lok.einst && dolu(lok) ? lok.einst : (uz.einst || lok.einst);
    if (lok.ayar4 || uz.ayar4) {
      const a = lok.ayar4 || {}, b = uz.ayar4 || {};
      m.ayar4 = Object.assign({}, lok.ayar4 && dolu(lok) ? Object.assign({}, b, a) : Object.assign({}, a, b), { gosterildi: Object.assign({}, b.gosterildi, a.gosterildi) });
    }
    // gramer (27.10 denetim: yeni cihazın boş S.gram'ı uzaktaki konu kartlarını / tanı ilerlemesini eziyordu): konu başına son etkinlik kazanır,
    // hayaletler ve tanı konuları birleşir (aynı konuda son cevaplanan), gün sayacı aynı günse büyük olan
    if (lok.gram || uz.gram) {
      const a = lok.gram || {}, b = uz.gram || {}, son = k => Math.max((k && k.karte && k.karte.last) || 0, (k && k.acildi) || 0, (k && k.turV && k.turV.t) || 0, ...Object.values((k && k.gesehen) || {}).map(Number).filter(x => x > 0), 0);
      const konu = Object.assign({}, b.konu); Object.entries(a.konu || {}).forEach(([id, k]) => { konu[id] = !konu[id] || son(k) >= son(konu[id]) ? k : konu[id]; });
      const ta = a.tani || {}, tb = b.tani || {}, tk = Object.assign({}, tb.konu);
      Object.entries(ta.konu || {}).forEach(([id, k]) => { const o = tk[id]; tk[id] = !o || (k.t || 0) >= (o.t || 0) ? k : o; });
      const gun = a.gun && b.gun && a.gun.g === b.gun.g ? Object.assign({}, b.gun, a.gun, { set: Math.max(a.gun.set || 0, b.gun.set || 0), tani: Math.max(a.gun.tani || 0, b.gun.tani || 0) }) : (a.gun && b.gun ? (a.gun.g > b.gun.g ? a.gun : b.gun) : a.gun || b.gun);
      m.gram = Object.assign({}, b, a, { konu, ghost: ghostBirlestir(a, b) });
      if (a.tani || b.tani) m.gram.tani = Object.assign({}, tb, ta, { konu: tk, oturum: Math.max(ta.oturum || 0, tb.oturum || 0) });
      if (gun) m.gram.gun = gun;
    }
    // sprint: en son değiştirilen (zaman damgası z; yoksa uzaktaki: yeni cihazın varsayılanı Ayarlar'da kapatılmış sprinti açmasın)
    if (lok.sprint || uz.sprint) m.sprint = lok.sprint && uz.sprint ? ((lok.sprint.z || 0) > (uz.sprint.z || 0) ? lok.sprint : uz.sprint) : (uz.sprint || lok.sprint);
    // Bilmediklerim: anahtar başına son "bilmiyorum" (son) ya da sonraki yanlış (y: d'yi sıfırlar, 8.11) daha yeni olan;
    // aynıysa ilerlemesi (d) büyük olan; ilk görülme en eski
    if (lok.bilmedik || uz.bilmedik) {
      const b = Object.assign({}, uz.bilmedik), ev = x => Math.max(x.son || 0, x.y || 0);
      Object.entries(lok.bilmedik || {}).forEach(([k, a]) => { const o = b[k]; b[k] = !o ? a : Object.assign({}, ev(a) > ev(o) || (ev(a) === ev(o) && (a.d || 0) >= (o.d || 0)) ? a : o, { ilk: Math.min(a.ilk || Infinity, o.ilk || Infinity), n: Math.max(a.n || 0, o.n || 0) }); });
      m.bilmedik = b;
    }
    // 6.11: cümle geçmişi öğe başına birleşir ({ s, t }), son 24; duy-seç sayaçları kontrast başına büyük olan;
    // dinleme durumu (ve 7.11'de kaldırılan konuşmanın eski S.konus kaydı: dokunulmaz, yalnız taşınır) ve yazma ipucu türü anahtar başına (yerel önce)
    // 8.11: eski düz metin ve t 0 kayıtlar KX_ESKI'de görülmüş sayılır (önceden t 0 olup "30 günde ≤ 2" sayımından düşüyordu: bringen cümlesi 9. kez);
    // aynı (cümle, zaman) iki tarafta varsa bir kez, bir tarafta n kez varsa n kez (iki eski görülme bire inmesin)
    if (lok.kontext || uz.kontext) {
      const kx = Object.assign({}, uz.kontext);
      Object.keys(kx).forEach(id => { kx[id] = kontextListe(kx[id]); });
      Object.entries(lok.kontext || {}).forEach(([id, a]) => {
        const say = l => l.reduce((o, e) => { const k = e.s + '|' + e.t; o.set(k, (o.get(k) || []).concat(e)); return o; }, new Map());
        const u = say(kontextListe(kx[id])), l = say(kontextListe(a)), out = [];
        new Set([...u.keys(), ...l.keys()]).forEach(k => { const x = u.get(k) || [], y = l.get(k) || []; out.push(...(y.length >= x.length ? y : x)); });
        kx[id] = out.sort((x, y) => x.t - y.t).slice(-24);
      });
      m.kontext = kx;
    }
    if (lok.hoer || uz.hoer) {
      const h = Object.assign({}, uz.hoer);
      Object.entries(lok.hoer || {}).forEach(([k, a]) => { const b = h[k] || {}; h[k] = Object.assign({}, b, a, { d: Math.max(a.d || 0, b.d || 0), y: Math.max(a.y || 0, b.y || 0), t: Math.max(a.t || 0, b.t || 0) }); });
      m.hoer = h;
    }
    ['konus', 'dinle'].forEach(k => {
      if (!lok[k] && !uz[k]) return;
      const a = lok[k] || {}, b = uz[k] || {}, o = Object.assign({}, b, a);
      Object.keys(o).forEach(x => { if (a[x] && b[x] && typeof a[x] === 'object' && typeof b[x] === 'object' && !Array.isArray(a[x])) o[x] = Object.assign({}, b[x], a[x]); });
      m[k] = o;
    });
    if (lok.ipTur || uz.ipTur) m.ipTur = Object.assign({}, uz.ipTur, lok.ipTur);
    // 15.11: bu hafta oturan kelimeler (S.oturan = { id: zaman }): iki tarafın birleşimi, öğe başına son zaman; en yeni kayıttan 30 günden eski düşer
    if (lok.oturan || uz.oturan) {
      const o = Object.assign({}, uz.oturan);
      Object.entries(lok.oturan || {}).forEach(([id, z]) => { o[id] = Math.max(o[id] || 0, z || 0); });
      const son = Math.max(0, ...Object.values(o)), sinir = son - 30 * DAY;
      Object.keys(o).forEach(id => { if (!(o[id] >= sinir)) delete o[id]; });
      m.oturan = o;
    }
    if (lok.xpTaban != null || uz.xpTaban != null) m.xpTaban = Math.max(lok.xpTaban || 0, uz.xpTaban || 0);
    if (lok.tageC || uz.tageC) {
      // cihaz başına, alan başına en büyük (her cihaz yalnız kendi sayacını artırır)
      const tc = {};
      [uz.tageC || {}, lok.tageC || {}].forEach(src => Object.entries(src).forEach(([g, cs]) => Object.entries(cs || {}).forEach(([cih, v]) => {
        tc[g] = tc[g] || {};
        tc[g][cih] = gunMax(tc[g][cih], v);
      })));
      m.tageC = tc;
      m.tage = Object.assign({}, m.tage || {});
      tageTuret(m);
    }
    m.surum = Math.max(lok.surum || 0, uz.surum || 0) || undefined;
    if (m.surum === undefined) delete m.surum;
    if (lok.goc4 || uz.goc4) {
      const a = lok.goc4, b = uz.goc4;
      m.goc4 = !a ? b : !b ? a : Object.assign({}, a.zaman <= b.zaman ? a : b, { v3Yedek: !!(a.v3Yedek || b.v3Yedek) });
    }
    m.log = lok.log; m.pending = lok.pending; m.ghPending = lok.ghPending;
    ['log', 'pending', 'ghPending'].forEach(k => { if (m[k] === undefined) delete m[k]; });
    return m;
  }

  // ================= Toparlanma tahmini (§5.6) =================
  // sim5 mantığı: günde kap cevap, üretimde gerçek başarı modelden δ = −0,4 logit düşük; 3 tohum, medyan.
  // Döner: günün başındaki vadeli öğe sayısının ≤ esik'e indiği ilk gün (0 = bugün), ya da null (3 haftadan uzun).
  // esik: bitiş çizgisi (cevap); farklı tur sayılarını karşılaştırırken hepsinde AYNI olmalı (varsayılan 0,75·kap)
  function tohum(seed) { let s = seed >>> 0; return () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296; }
  function tahmin(durum, kap, t, esik) {
    if (!(esik > 0)) esik = 0.75 * kap;
    const S = durum.S, ret = (S.einst && S.einst.ret) || 0.85, delta = -0.4, GUN = 21;
    const tek = seed => {
      const rnd = tohum(seed);
      const A = Object.entries(S.items || {}).filter(([id, it]) => C.kind(id) !== 'p' && !askidaMi(it)).map(([id, it]) => {
        let t3 = false; try { t3 = C.kind(id) !== 'v' && C.tierOf(id) === 3 && !C.uniteKonu(id); } catch (e) { /* bilinmeyen öğe */ }
        return { id, t3, m: it.m && it.m.S ? Object.assign({}, it.m) : null, a: it.art && it.art.S ? Object.assign({}, it.art) : null };
      });
      // S4: seçmeli yalnız ilk kalıcı tekrarda (reps ≤ 1); sonra en alt B2 (zayıflıkta yaz0)
      const bas = (h, r) => { const ilk = (h.reps || 0) <= 1; let b = h.S < 2 ? 1 : h.S < 7 ? 2 : h.S < 21 ? 3 : 4; const pk = h.pk || 0; if (pk === 0) b = Math.min(b, 2); else if (pk === 1) b = Math.min(b, 3); if (r < 0.5) b = ilk ? 1 : 2; if (b >= 3 && rnd() < 0.2) b--; return ilk ? b : Math.max(2, b); };
      let q0 = kota(Object.assign({}, durum, { donus: false }), t).q;
      for (let d = 0; d < GUN; d++) {
        const t0 = t + d * DAY;
        const vad = A.filter(x => (x.m && x.m.due <= t0) || (x.a && x.a.due <= t0));
        if (vad.length <= esik) return d;
        let butce = kap;
        // yeni kelime: tanıtım + mini + ikinci ≈ 2 cevap (ilk 3 gün göç kotası)
        const q = d < 3 ? Math.min(q0, 2) : q0;
        for (let i = 0; i < q && butce > 2; i++) { const ok = rnd() < 0.9; A.push({ id: 'y' + d + i, t3: false, m: Object.assign(FSRS.review({}, ok ? 3 : 1, t0, ret), { pk: 0, due: ertesiGun4(t0) }), a: null }); butce -= ok ? 2 : 3; }
        const sira = vad.map(x => ({ x, r: x.m && x.m.due <= t0 ? R(x.m, t0) : R(x.a, t0) })).sort((a, b) => b.r - a.r);
        for (const { x } of sira) {
          if (butce <= 0) break;
          const tt = t0 + 60000;
          if (x.m && x.m.due <= t0) {
            let b = bas(x.m, R(x.m, tt)); if (x.t3) b = Math.min(b, 3);
            const bic = b === 1 ? 'sec' : b === 2 ? (x.m.S < 4 ? 'yaz0' : 'yaz') : b === 3 ? (x.m.S < 10 ? 'bos0' : 'bos') : 'cumle';
            const dd = b === 1 ? 0.5 : bic.endsWith('0') ? delta + 0.2 : delta;
            const ok = rnd() < sig(logit(kirp(R(x.m, tt), 0.01, 0.99)) + dd);
            x.m = guncelle(x.m, ok ? 3 : 1, tt, ret, OFS[bic], { pkSay: ok && PK_BICIM.has(bic) });
            butce -= ok ? 1 : 2;
            if (x.a && x.a.due <= t0 && ok && b <= 2) { const okA = rnd() < sig(logit(kirp(R(x.a, tt), 0.01, 0.99)) - 0.2); x.a = guncelle(x.a, okA ? 3 : 1, tt, ret, OFS.artikel, { kapisiz: true }); }
          } else {
            const okA = rnd() < sig(logit(kirp(R(x.a, tt), 0.01, 0.99)) - 0.2);
            x.a = guncelle(x.a, okA ? 3 : 1, tt, ret, OFS.artikel, { kapisiz: true });
            butce -= okA ? 1 : 2;
          }
        }
      }
      return null;
    };
    const r = [1, 2, 3].map(tek).map(x => x == null ? Infinity : x).sort((a, b) => a - b)[1];
    return r === Infinity ? null : r;
  }

  // ================= 14.11 ilerleme göstergesi (Bugün / tur sonu / Kelimeler) =================
  // → { ipucusuz (ipucusuz yazdığı / emekli öğe: bm ≥ 2), buHaftaAtlayan (son 7 günde bm'si yükselen), buHaftaOturan (son 7 günde S ilk kez ≥ 21),
  //     askida, askiOto, emekli, takilan, vadeli (anlam, askı hariç), vadeliArt, onemli: { n (önemli liste boyu), bilinen (ipucusuz / oturmuş) } }
  // Önemli liste: bütün kayıtlarda onemP en küçük ONEMLI_N (varsayılan 1000) öğe (veride onemP yoksa boş).
  const ONEMLI_N = 1000;
  let _onemli = null;
  function onemliListe(n) {
    n = n || ONEMLI_N;
    if (_onemli && _onemli.C === C && _onemli.n === n) return _onemli.l;
    const l = [].concat(...[C.byId, C.vById, C.wById].map(o => Object.values(o || {})))
      .filter(k => k && k.id && k.onemP != null && !k.skip).sort((a, b) => a.onemP - b.onemP).slice(0, n).map(k => k.id);
    _onemli = { C, n, l };
    return l;
  }
  function ilerleme(S, t, n) {
    const g7 = t - 7 * DAY, o = { ipucusuz: 0, buHaftaAtlayan: 0, buHaftaOturan: 0, buHaftaCoken: 0, askida: 0, askiOto: 0, askiTakildi: 0, emekli: 0, takilan: 0, takilanSinir: TAKILAN.HAVUZ, vadeli: 0, vadeliArt: 0 };
    const bilinen = it => !!(it && it.m && it.m.S) && !askidaMi(it) && ((it.m.bm || 0) >= 2 || !!it.m.emk || (it.m.S >= 21 && kanitli(it.m)));   // 4.12: S ≥ 21 tek başına yetmez
    Object.entries(S.items || {}).forEach(([id, it]) => {
      if (C.kind(id) === 'p') return;
      if (askidaMi(it)) { o.askida++; if (it.askida.neden === 'oto') o.askiOto++; if (it.askida.sebep === 'takildi') o.askiTakildi++; return; }
      const h = it.m;
      if (it.art && it.art.S && it.art.due <= t && !(h && h.S && h.due <= t) && artUygun(it, id, t)) o.vadeliArt++;
      if (!h || !h.S) return;
      if ((h.bm || 0) >= 2 || h.emk) o.ipucusuz++;
      if ((h.bmT || 0) >= g7) o.buHaftaAtlayan++;
      if ((h.otT || 0) >= g7) o.buHaftaOturan++;
      if ((h.cokT || 0) >= g7) o.buHaftaCoken++;
      if (h.emk) o.emekli++;
      if (takildiMi(h)) o.takilan++;
      if (h.due <= t) o.vadeli++;
    });
    const l = onemliListe(n);
    o.onemli = { n: l.length, bilinen: l.filter(id => bilinen((S.items || {})[id])).length };
    o.buHaftaNet = o.buHaftaOturan - o.buHaftaCoken;
    return o;
  }

  const api = { YOKLAMA_TUR, YOKLAMA_GUN, yoklamaAday, aralikKisalt, MAX_ARALIK, BM_ARALIK, ustBasamak, zorHedef, dsOf, ZOR_DS, ZOR_TUR, ZOR_YAVAS,
    // 14.11
    askiyaAl, askidanAl, askidaMi, askiAday, duzen1411, onarim1411, duzen1511, takilanSinir, ASKI_KUME, emekliAday, emekliYap, takildiMi, TAKILAN, cumleIciMi, artBagli, artUygun, kokUygun, ART_OTURMUS,
    // 18.11
    KURS_TABAN, kursOf, kursMi, kursListe, kursBekleyen, kursDuzen,
    ONEMLI_TABAN, ART_BAGLI, ART_TAKILAN, GUCLU_UST, PK_KAPI_S, HIZLI_MS, BAGLAM_S, ART_TUR_TOP, HIZLI_KAPI, BUYUME_TAVAN, BUYUME_TAVAN_IPUCLU, OFS, YUMUSAK, ART_TUR, RT_TUR, onemOf, onemPOf, nadirMi, onemVar, ilerleme, onemliListe,
    init, get ctx() { return C; },
    DAY, OFS, KISMI, PK_BICIM, SECMELI, SECMELI_VADE, ARA, GRAM_ADIM, VAD_DUSUK, secmeliSerbest, edatliObj,
    KAL, retAnlam, Rgercek, YUMUSAK7, GUCLU, gucluMu, kanitli, ZAYIF_PAY, AZ_PAY, azOnemMi, yukKisMi, yuvaAcik, gramPencere, RT_GUN, RT_TUR, cekirdekMi, ILK, ilkAcik, ilkBekleyen, ilkDurum, gosterimYakin,
    gun4, gunBas4, ertesiGun4, R, wRet, lev, tohum,
    guncelle, notVer, uygula, seviye, basamak, bicimSec,
    vadeliler, kota, donusMu, yeniSira, karismaOk, yeniParti, sec, oturumIsle, partiBasladi, yazimMi,
    AKSAM, ilkCevap, aksamAdaylar, aksamUygun, aksamHakki,
    goc, tageGoc, tageTuret, v3Yetis, eskiTur, golge, yazabilir, birlestir, tahmin, KX_ESKI, kontextOnar, BICIM_B,
  };
  return api;
});
