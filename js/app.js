// Almanca Tekrar — uygulama: veri, durum, kuyruk, soru türleri, not verme, log, görünümler.
(function () {
  'use strict';

  // ================= Yardımcılar =================
  const $ = s => document.querySelector(s);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  // saat: testte kaydırılabilir (window.__tekrar.saat(ms))
  let saatOfs = 0;
  const now = () => Date.now() + saatOfs;
  const DAY = 86400000;
  // takvim günü (yalnız log zaman damgası) ve öğrenme günü (04:00'te başlar; gün sayaçları, seri, hedef, Kern.gun4 ile aynı).
  // 8.11: önceden sayaçlar 00:00'da, hafıza / kota / ısınma 04:00'te gün değiştiriyordu (gece yarısını geçen tur iki güne bölünüyordu)
  const takvim = t => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const tag = (t = now()) => takvim(t - 4 * 3600000);
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const shuffle = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

  // Hızlı tur zamanları (baştan savmaya karşı)
  const MC_AC_MIN = 450;     // seçmeli şıklar kendiliğinden açılmaz (önce aklından söyle); Enter / Boşluk / dokunuş soru açıldıktan en erken 0,45 sn sonra açar (çift Enter / çift dokunuş açmasın)
  // (seçenekler açıldıktan sonra 0,4 sn'den hızlı basış okunmamış sayılır: Kern.notVer 'sayılmadı')
  // (seçmelide yavaş-doğru artık "zor" değil: yalnız 15 sn üstü; okuma hızı cezalandırılmasın)
  // senkron koruması: bu kodun anladığı en yeni şema (uzaktaki S.surum bundan büyükse birleştirme ve yazma yok)
  const CODE_SURUM = 4;

  // ================= Veri =================
  const byId = Object.fromEntries(window.NOMEN.liste.map(n => [n.id, n]));
  // tekrar eden / bölgesel maddeler (skip) öğretilmez
  const NL = window.NOMEN.liste.filter(n => !n.skip);
  const OPTS = {
    personen: window.NOMEN.personen.map(r => Object.assign({}, byId[r.id], r, { person: true })),
    adjSache: window.NOMEN.adjSache.map(a => a.de),
    adjPerson: window.NOMEN.adjPerson.map(a => a.de),
  };
  const ADJ_TR = Object.fromEntries(window.NOMEN.adjSache.concat(window.NOMEN.adjPerson).map(a => [a.de, a.tr]));
  const VERBEN = window.VERBEN.map(v => G.rahmenAufloesen(v, byId));
  const vById = Object.fromEntries(VERBEN.map(v => [v.id, v]));
  const WOERTER = window.WOERTER || [];
  const wById = Object.fromEntries(WOERTER.map(w => [w.id, w]));
  const PAKETE = window.PAKETE || [];
  const pById = Object.fromEntries(PAKETE.map(p => [p.id, p]));
  const KANCA = window.KANCA || {};
  const SAETZE = window.SAETZE || {};
  const THEMEN = window.THEMEN || [];   // Goethe B1 konuları: [{id, de, tr, items}]
  const thById = Object.fromEntries(THEMEN.map(t => [t.id, t]));
  const THEMA_VON = {};   // öğe → konular (çeldiriciler aynı konudan)
  THEMEN.forEach(t => t.items.forEach(id => (THEMA_VON[id] = THEMA_VON[id] || []).push(t.id)));
  const SAETZE_REFL = window.SAETZE_REFL || {};
  const NSAETZE = window.NSAETZE || {};
  const GLOSSEN = window.GLOSSEN || {};            // Almanca cümle → "die Regierung = hükümet; …"            // isim / diğer kelime → çeviri cümleleri   // dönüşlü fiil → çeviri cümleleri
  const AUFGABEN = window.AUFGABEN || [];         // serbest yazma görevleri   // fiil → [{de, tr}] Goethe örnekleri, elle çevrildi

  // Öğe türü: v fiil · n isim (n…/x…) · w diğer kelime · p paket
  const kind = id => id[0] === 'v' ? 'v' : id[0] === 'w' ? 'w' : id[0] === 'p' ? 'p' : 'n';
  const trOf = id => ({ v: () => vById[id].tr, w: () => wById[id].tr, p: () => pById[id].titelTr, n: () => byId[id].tr })[kind(id)]();
  const label = id => ({
    v: () => vById[id].anz, w: () => wById[id].de, p: () => pById[id].titel,
    n: () => (byId[id].plOnly ? 'die ' : byId[id].art + ' ') + byId[id].lemma,
  })[kind(id)]();
  // ilk anlam: ';' ayırır, parantez içindeki ';' ayırmaz (1.1.2027: "saat (alet; …)" yarım kalıyordu)
  const kurzTr = t => String(t).replace(/\([^)]*\)/g, m => m.replace(/;/g, '\u0001')).split(';')[0].replace(/\u0001/g, ';').trim();
  // Türkçe klavye (1.1.2027, "Zİel"): İ → I, ı → i; Almancada bu harfler yok
  const trKlavye = s => String(s == null ? '' : s).replace(/İ/g, 'I').replace(/ı/g, 'i').replace(/\u0307/g, '');
  // Türkçe → Almanca soruda: Türkçe anlamın parantezi cevabı içeriyorsa gizle ("-den itibaren (ab Montag)" → "-den itibaren (…)")
  function maskTr(tr, de) {
    const stems = String(de).replace(/^(der|die|das|sich)\s+/i, '').split(/[\s…/]+/).filter(w => w.length >= 2 && !/^(sich|der|die|das|sein|A|D)$/i.test(w))
      .map(w => w.toLowerCase().slice(0, Math.max(2, w.length - 2)).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    if (!stems.length) return String(tr);
    const re = new RegExp('(^|[^a-zäöüß])(' + stems.join('|') + ')', 'i');
    return String(tr).replace(/\(([^)]*)\)/g, (m, inner) => re.test(inner) ? '(…)' : m);
  }                                    // "çanta; cep" → "çanta"
  const optTr = t => kurzTr(t).replace(/\(.*?\)/g, '').replace(/\s+/g, ' ').trim();      // seçenek için parantezsiz

  // Dönüşlü alıştırma: aynı fiilin birden çok anlamı varsa (freuen auf / über) yalnız ilki
  const reflGesehen = new Set();
  VERBEN.forEach(v => {
    const k = v.base + v.pre + v.refl;
    if (v.refl && !G.REFL_AUS.includes(v.base) && !reflGesehen.has(k)) { reflGesehen.add(k); v.reflDrill = true; }
  });
  // çekim sorusu da fiil başına bir kez (freuen auf / freuen über aynı çekim)
  // Düzensiz fiiller (Präteritum ünlü değiştiren ya da karışık: ging, brachte); fiil başına bir kez
  const starkGesehen = new Set();
  // düzensiz mi (fiil başına bir kez sayılan v.stark'tan bağımsız: aynı fiilin ikinci anlamı da düzensizdir; kök sorusu denetimi)
  const duzensizFiil = v => { const pt = (v.pt3 || '').split('/')[0].trim(), st = G.stemOf ? G.stemOf(v.base) : ''; return !!pt && (!/te$/.test(pt) || !!(st && pt !== st + 'te' && pt !== st + 'ete')); };
  VERBEN.forEach(v => {
    const pt = (v.pt3 || '').split('/')[0].trim();
    v.ptForm = pt;
    v.duzensiz = duzensizFiil(v);
    if (v.duzensiz && !starkGesehen.has(v.inf)) { v.stark = true; starkGesehen.add(v.inf); }
  });
  const frmGesehen = new Set();
  VERBEN.forEach(v => { const k = v.inf + v.refl; v.frmDrill = !frmGesehen.has(k); frmGesehen.add(k); });

  // Anlamdaşlar: aynı Türkçe karşılık (ilk anlam) → TR→DE sorularında hangisinin istendiği belli olmaz
  const trKey = t => String(t).split(/[;,]/)[0].replace(/\(.*?\)/g, '').trim().toLowerCase();
  const SYN = new Map();
  const addSyn = (id, t) => { const k = trKey(t); (SYN.get(k) || SYN.set(k, []).get(k)).push(id); };
  VERBEN.forEach(v => addSyn(v.id, v.tr));
  NL.forEach(n => addSyn(n.id, n.tr));
  WOERTER.forEach(w => addSyn(w.id, w.tr));
  const synOf = id => (SYN.get(trKey(trOf(id))) || []).filter(x => x !== id && kind(x) === kind(id));
  // anlamdaşlardan ayıran en kısa baş (benötigen / brauchen → "be…")
  const kern = id => ({ v: () => vById[id].anz.replace(/^sich(\(D\))? /, ''), w: () => wById[id].de, n: () => byId[id].lemma, p: () => '' })[kind(id)]();
  function synPraefix(id, syn) {
    const w = kern(id);
    for (let n = 1; n < Math.min(5, w.length); n++) if (!syn.some(x => kern(x).slice(0, n).toLowerCase() === w.slice(0, n).toLowerCase())) return w.slice(0, n);
    return w.slice(0, Math.min(4, w.length));
  }

  // Goethe örneklerinden boşluklar (fiil başına bir kez hesaplanır)
  VERBEN.forEach(v => { v.lueckenListe = (v.bsp || []).map(b => G.luecke(v, b)).filter(Boolean); });

  // Almanca metinde isimleri artikel rengiyle işaretlemek için biçim → artikel
  const FORM = new Map();
  // Aynı biçim hem tekil hem çoğulsa (den Nachbarn) sözlükteki artikel gösterilir
  const addForm = (f, a) => {
    if (!f) return;
    const old = FORM.get(f);
    if (!old || old === a) FORM.set(f, a);
    else if (old === 'pl') FORM.set(f, a);
    else if (a !== 'pl') FORM.set(f, '?');
  };
  NL.forEach(n => {
    if (n.plOnly) { addForm(n.lemma, 'pl'); addForm(n.lemma + 'n', 'pl'); return; }
    addForm(n.lemma, n.art);
    if (n.weak) { addForm(n.lemma + (/(e|Herr|Nachbar|Bauer)$/.test(n.lemma) ? 'n' : 'en'), n.art); }
    if (n.plf && n.plf !== n.lemma) { addForm(n.plf, 'pl'); if (!/[ns]$/.test(n.plf)) addForm(n.plf + 'n', 'pl'); }
  });
  let _deIslev = null;
  const DE_ISLEV = () => _deIslev || (_deIslev = new Set(WOERTER.filter(x => x.kl !== 'adj' && !/[\s…]/.test(x.de)).map(x => x.de.toLowerCase())));
  function deHTML(text) {
    return esc(text).replace(/[A-ZÄÖÜ][a-zäöüß]+(?:-[A-ZÄÖÜ][a-zäöüß]+)?/g, (w, off, full) => {
      const a = FORM.get(w);
      if (!a || a === '?') return w;
      const isStart = off === 0 || /[.!?„]\s*$/.test(full.slice(0, off));
      if (isStart && /^(Die|Der|Das|Sie|Ihr|Ihre|Essen|Leben|Bitte|Danke|Morgen|Abend|Recht)$/.test(w)) return w;
      // cümle başı (8.11): edat / bağlaç / zarf / zamir ("Wegen der Kosten" isim değil) ve emir kipi / soru fiili
      // ("Schreiben Sie bitte", "Pass bitte auf", "Treffen wir uns"): ardından zamir ya da bitte / doch / mal geliyorsa isim değil
      if (isStart && (DE_ISLEV().has(w.toLowerCase()) || /^\s+(Sie|du|wir|ihr|dich|euch|uns|mich|mir|dir|es|bitte|doch|mal)\b/.test(full.slice(off + w.length)))) return w;
      if (/^(Frau|Herr|Herrn)$/.test(w) && /^\s+[A-ZÄÖÜ]/.test(full.slice(off + w.length))) return w;
      return `<span class="n ${a}">${w}<sup>${a === 'pl' ? 'Pl.' : a}</sup></span>`;
    });
  }
  // fiilin hâl kalıbı (gösterim): edat fiilin adında zaten varsa tekrar yazılmaz ("sich aufregen über · + Akk", "über über + Akk" değil; 8.11)
  const objGoster = v => {
    const pr = v.obj.filter(o => o.p);
    if (pr.length !== 1 || !String(v.anz).split(/\s+/).includes(pr[0].p)) return G.objMuster(v);
    return v.obj.map(o => (o.p ? '+ ' : '') + (o.k === 'A' ? 'Akk' : o.k === 'D' ? 'Dat' : o.k)).join(', ');
  };
  const artHTML = n => n.plOnly ? `<span class="art art-pl">die</span> ${esc(n.lemma)} <span class="soluk">(çoğul)</span>`
    : `<span class="art art-${n.art}">${n.art}</span> ${esc(n.lemma)}`;
  const deItemHTML = id => kind(id) === 'n' ? artHTML(byId[id]) : `<b>${esc(label(id))}</b>`;
  const KL_TR = { adj: 'sıfat', adv: 'zarf', konj: 'bağlaç', präp: 'edat', pron: 'zamir / belirleyici', andere: 'kelime' };

  // Artikel kuralı (veriden): "-ung → die (%100)" ya da "istisna!"
  function regelHTML(n) {
    // bileşik isimde son parça belirler: en güvenilir kural (listede %95)
    if (n.kopf && n.kopf[1] === n.art) return `<div class="kural">Bileşik isim: <b>son parça belirler</b> · <span class="art art-${n.art}">${n.art}</span> ${esc(n.kopf[0])} → <span class="art art-${n.art}">${n.art}</span> ${esc(n.lemma)}</div>`;
    if (!n.regel) return '';
    const [suf, art, pct, cnt] = n.regel;
    if (n.art === art) return `<div class="kural">Kural: <b>-${esc(suf)}</b> ile bitenler <span class="art art-${art}">${art}</span> <span class="soluk">(listede ${cnt} isim, %${pct})</span></div>`;
    return `<div class="kural istisna"><b>İstisna!</b> <b>-${esc(suf)}</b> ile bitenlerin %${pct}'i <span class="art art-${art}">${art}</span>, ama bu <span class="art art-${n.art}">${n.art}</span></div>`;
  }
  // Artikel yanlışında not (B1 sprinti 28.10: artikel hatalarının ~%60'ı "der" varsayımı, der → die 37, der → das 20).
  // "hep" yalnız gerçekten istisnasız eklerde (27.10 denetim: -ment / -or / -ei istatistikte %100 ama der Moment, das Tor, das Ei var)
  const HEP_EK = new Set(['ung', 'heit', 'keit', 'schaft', 'tät']);
  // Karşıt not ("der değil → die Uhr") + kural varsa kısa ve kesin ("-ung → hep die"), istisnaysa istisna kutusu; kural yoksa
  // "der" verildiyse varsayma uyarısı (renk ipucu: der mavi, die kırmızı, das yeşil) + kelimeyle ezberle. verilen '' = artikel yazılmadı.
  const ART_RENK = { der: 'mavi', die: 'kırmızı', das: 'yeşil' };
  function artikelNotHTML(n, verilen) {
    if (n.plOnly) return regelHTML(n);
    const A = x => `<span class="art art-${x}">${x}</span>`;
    const kopfK = n.kopf && n.kopf[1] === n.art, r = !kopfK && n.regel && n.regel[1] === n.art ? n.regel : null;
    const hep = r && r[2] >= 100 && HEP_EK.has(r[0]), kisa = r ? `<b>-${esc(r[0])} → ${hep ? 'hep' : 'çoğunlukla'} ${A(n.art)}</b>${!hep ? ` <span class="soluk">(%${r[2]})</span>` : ''}`
      : kopfK ? `<b>son parça belirler:</b> ${A(n.art)} ${esc(n.kopf[0])}` : '';
    const karsi = `<b>${verilen ? esc(verilen) + ' değil' : 'artikel yazmadın'}</b> → ${A(n.art)} ${esc(n.lemma)}`;
    if (kisa) return `<div class="kural">${karsi} · ${kisa}</div>`;
    const ist = regelHTML(n);   // istisna kutusu (kural yoksa boş)
    if (ist) return `<div class="kural">${karsi}</div>${ist}`;
    const derNot = verilen === 'der' && n.art !== 'der' ? '"der" varsayma, ' : '';
    return `<div class="kural${n.art !== 'der' ? ' istisna' : ''}">${karsi} <span class="soluk">(${ART_RENK[n.art]})</span> · kural yok: ${derNot}artikeliyle ezberle${KANCA[n.id] ? ' · kanca aşağıda' : ''}.</div>`;
  }
  // tanıtım kartında kuralsız ve der olmayan isim: "der değil" uyarısı (der tahmini burada yanlış olur)
  const artTanitNot = n => !n.plOnly && n.art !== 'der' && !regelHTML(n)
    ? `<div class="kural istisna">Kural yok · <b>der değil:</b> <span class="art art-${n.art}">${n.art}</span> ${esc(n.lemma)} <span class="soluk">(${ART_RENK[n.art]})</span>; artikeliyle birlikte ezberle.</div>` : '';
  const kancaHTML = id => KANCA[id] ? `<div class="kanca">🪝 <b>Kanca:</b> ${esc(KANCA[id])}</div>` : '';

  // Tanıtım sırası: seviye → (fiil: kalıplı önce) → (isim: kalıplarda geçen önce)
  const inFrames = new Set();
  VERBEN.forEach(v => (v.rahmen || []).forEach(fr => { (fr.s || []).forEach(n => inFrames.add(n.id)); fr.o.forEach(sl => sl.n.forEach(n => n !== 'P' && inFrames.add(n.id))); }));
  OPTS.personen.forEach(p => inFrames.add(p.id));
  // Seviye içinde sabit karıştırma: benzer kelimeler (abfahren, abholen …) art arda gelmesin
  const mix = id => { let h = 2166136261; for (const ch of id) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const VERB_ORDER = VERBEN.slice().sort((a, b) => b.tier - a.tier || (b.rahmen ? 1 : 0) - (a.rahmen ? 1 : 0) || mix(a.id) - mix(b.id));
  const NOUN_ORDER = NL.slice().sort((a, b) => b.tier - a.tier || (inFrames.has(b.id) ? 1 : 0) - (inFrames.has(a.id) ? 1 : 0) || mix(a.id) - mix(b.id));
  const WORT_ORDER = WOERTER.slice().sort((a, b) => b.tier - a.tier || mix(a.id) - mix(b.id));
  // Hızlı tur sırası: önce B1 (seviye 3), sonra A2, A1; 2 isim : 1 diğer kelime : 1 fiil
  const BLITZ_ORDER = [];
  [3, 2, 1].forEach(t => {
    // fiiller Hızlı tur'da yok: Fiiller bölümünde çekimleriyle öğrenilir
    const n = NOUN_ORDER.filter(x => x.tier === t), w = WORT_ORDER.filter(x => x.tier === t);
    while (n.length || w.length) { BLITZ_ORDER.push(...n.splice(0, 2), ...w.splice(0, 1)); }
  });

  // ================= Durum =================
  const KEY = 'almanca-tekrar-v1';
  // v5: log ayrı anahtarda (her kayıtta bütün log yeniden yazılmasın); cihaz kimliği S'e yazılmaz (cihaz başına gün sayacı, G-Counter)
  const LOG_KEY = 'almanca-tekrar-log', CIHAZ_KEY = 'almanca-tekrar-cihaz';
  const CIHAZ = (() => {
    const yeni = () => 'c' + Math.random().toString(36).slice(2, 10);
    try { let c = localStorage.getItem(CIHAZ_KEY); if (!c) { c = yeni(); localStorage.setItem(CIHAZ_KEY, c); } return c; } catch (e) { return yeni(); }
  })();
  const AYAR4 = { yeniGunluk: 6, uniteHizli: {}, gosterildi: {}, turHedef: 2 };   // Tuna (15.10): günde 2 tur, rutin oturunca artırılır
  const DEF = { karten: {}, items: {}, pakete: {}, tage: {}, log: [], pending: [], ghPending: [], kontext: {},
    einst: { ret: 0.85, modi: {} }, version: 3, kok: {}, tageC: {}, ayar4: AYAR4 };
  // Bölümler: her birinin kendi günlük hedefi (soru) ve yeni öğe sınırı.
  const MODI = {
    akis: { ad: 'Çalış', grup: 'Hepsi karışık', ziel: 80, neu: 10, neuTr: 'yeni kelime / fiil' },
    blitz: { ad: 'Hızlı tur', grup: 'Ezber', ziel: 40, neu: 10, neuTr: 'bilmediğin yeni kelime (bildiklerin sayılmaz)' },
    paket: { ad: 'Paketler', grup: 'Ezber', ziel: 10, neu: 1, neuTr: 'yeni paket (~10 kelime + metin)' },
    normal: { ad: 'Karışık', grup: 'Yazarak', ziel: 20, neu: 4, neuTr: 'yeni öğe (fiil + isim, derin tanıtım)' },
    verben: { ad: 'Fiiller', grup: 'Yazarak', ziel: 15, neu: 3, neuTr: 'yeni fiil (anlam + çekimler + cümle)' },
    woerter: { ad: 'Kelimeler (yazarak)', grup: 'Yazarak', ziel: 20, neu: 0, neuTr: 'yeni isim (0: Hızlı tur\'da öğrendiklerin buraya kendiliğinden gelir)' },
    ndek: { ad: 'n-Deklination', grup: 'Dilbilgisi', ziel: 15, neu: 5, neuTr: 'yeni n-Deklination ismi' },
    refl: { ad: 'Dönüşlü fiiller', grup: 'Dilbilgisi', ziel: 15, neu: 3, neuTr: 'yeni dönüşlü fiil' },
    thema: { ad: 'Konu', grup: 'Ezber', ziel: 30, neu: 15, neuTr: 'seçili konudan yeni kelime' },
    stark: { ad: 'Düzensiz fiiller', grup: 'Dilbilgisi', ziel: 20, neu: 5, neuTr: 'yeni düzensiz fiil (Präteritum + Perfekt)' },
    kalip: { ad: 'Kalıplar', grup: 'Yazma', ziel: 1, neu: 1, neuTr: 'okuma (soru yok)' },
    lesen: { ad: 'Okuma', grup: 'Yazma', ziel: 1, neu: 1, neuTr: 'metin + doğru/yanlış soruları' },
    unite: { ad: 'Ünite', grup: 'Ezber', ziel: 60, neu: 0, neuTr: 'kitaptaki konunun kelimeleri' },
    fiilmetin: { ad: 'Fiil metni', grup: 'Yazma', ziel: 1, neu: 0, neuTr: 'günün metni: fiil çekimleri' },
    yazma: { ad: 'Yazma', grup: 'Yazma', ziel: 1, neu: 1, neuTr: 'metin (3–4 günde bir)' },
    zayif: { ad: 'Zayıflar', grup: '', ziel: 10, neu: 0, neuTr: '' },
    aksam: { ad: 'Akşam tekrarı', grup: '', ziel: 12, neu: 0, neuTr: '' },
    artoyun: { ad: 'Artikel 60 sn', grup: 'Oyun', ziel: 1, neu: 0, neuTr: 'oyun (soru yok)' },
    gram: { ad: 'Gramer', grup: 'Dilbilgisi', ziel: 9, neu: 0, neuTr: 'konu başına kural + alıştırma' },
    pruefung: { ad: 'Prüfung', grup: 'Sınav', ziel: 1, neu: 0, neuTr: 'Goethe B1 provası (soru yok)' },
    cumle: { ad: 'Cümle atölyesi', grup: 'Yazma', ziel: 8, neu: 0, neuTr: 'diz · çevir · kendi cümleni kur (js/cumle.js)' },
  };
  // Tek akış: tanıma, yazma, cümle, yeni kelime ve ara etkinlikler tek kuyrukta. Diğer bölümler odak için "Bölüm" listesinde.
  const PLAN = ['akis'];
  const MIN_TAG = 10;  // bu kadar sayılan cevap = gün "çalışılmış" sayılır (seri)

  function normalize(x) {
    const s = Object.assign(JSON.parse(JSON.stringify(DEF)), x || {});
    ['karten', 'items', 'pakete', 'tage', 'kontext', 'kok', 'tageC'].forEach(k => { s[k] = s[k] || {}; });
    s.ayar4 = Object.assign(JSON.parse(JSON.stringify(AYAR4)), s.ayar4);
    // 15.10: hafif rutin (günde 2 tur) bir kez uygulanır; Ayarlar'dan elle seçilmişse (secildi) dokunulmaz
    if (!s.ayar4.rutin) { s.ayar4.rutin = 1; if (!s.ayar4.secildi) s.ayar4.turHedef = 2; }
    ['log', 'pending', 'ghPending'].forEach(k => { s[k] = s[k] || []; });
    s.einst = Object.assign({ ret: 0.9 }, s.einst);
    s.einst.modi = s.einst.modi || {};
    if ((x && x.version || 0) < 3) {
      // v3: kelimeler artık Hızlı tur'dan gelir
      if (s.einst.modi.woerter) s.einst.modi.woerter.neu = 0;
      if (s.einst.modi.normal && s.einst.modi.normal.neu > 4) s.einst.modi.normal.neu = 4;
      s.version = 3;
    }
    Object.keys(MODI).forEach(m => { s.einst.modi[m] = Object.assign({ ziel: MODI[m].ziel, neu: MODI[m].neu }, s.einst.modi[m]); });
    return s;
  }
  // açılış: ana anahtar + ayrı log anahtarı; eski kayıtta (log ana anahtarda) satırlar log anahtarına taşınır
  function yukle() {
    let x = {}, log = null;
    try { x = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { x = {}; }
    try { log = JSON.parse(localStorage.getItem(LOG_KEY) || 'null'); } catch (e) { log = null; }
    if (!Array.isArray(log)) log = [];
    if (Array.isArray(x.log) && x.log.length) {
      const gorulen = new Set(log.map(e => JSON.stringify(e)));
      x.log.forEach(e => { if (!gorulen.has(JSON.stringify(e))) log.push(e); });
    }
    x.log = log;
    return normalize(x);
  }
  let S = yukle();
  // günlük hedef: tur sayısı (Ayarlar, varsayılan 3) × tur boyu; uyarlamalı hedef kalktı. Günü kurtarmak (seri) ayrı: MIN_TAG.
  // Pazartesi (6.11, log: 5 pazartesinin 3'ü boş, kopmaların çoğu pazartesi): hedef 1 tur; seri her gün olduğu gibi MIN_TAG cevapla sayılır
  function pazartesi(t) { return new Date((t == null ? now() : t) - 4 * 3600000).getDay() === 1; }   // öğrenme günü 04:00'te başlar
  function turHedefAyar() { return Math.max(1, Math.min(8, +(S.ayar4 && S.ayar4.turHedef) || 2)); }
  function turHedefGun(t) { return pazartesi(t) ? 1 : turHedefAyar(); }
  function gunHedef(t) { return turHedefGun(t) * turBoyu(); }
  const ziel = m => m === 'akis' ? gunHedef() : S.einst.modi[m].ziel;
  const neuMax = m => S.einst.modi[m].neu;
  // log yalnız değiştiyse yazılır (son satır ve uzunluk)
  let logYazilan = { n: -1, son: null };
  // klasör (File System Access, js aşağıda "Klasör"): bağlı klasör, yazım sürüyor, izin bekleyen, klasör durumu açılışta belirlendi mi
  let ordner = null, schreibt = false, ordnerWartet = null, ordnerBilindi = false;
  // 8.11 (7.11 denetim): klasör kuyruğu (pending) ve GitHub kuyruğu (ghPending) en çok KUYRUK_MAX satır (S.log ile aynı); kota dolarsa
  // önce yerel log kopyası kısaltılıp yeniden denenir (satırlar GitHub'da / klasörde; ilerleme önce gelir), olmazsa ekranda uyarı
  const KUYRUK_MAX = 3000;
  let kayitHata = false;
  function kayitUyari(acik) {
    if (acik === kayitHata) return;
    kayitHata = acik;
    let c = document.getElementById('kayit-cubuk');
    if (!c && acik) {
      c = document.createElement('div'); c.id = 'kayit-cubuk'; c.className = 'yenile-cubuk'; c.setAttribute('role', 'alert');
      c.innerHTML = '<span>⚠ İlerleme bu cihaza kaydedilemiyor (tarayıcı depolaması dolu). Uygulamayı kapatmadan GitHub\'a gönder.</span><button class="btn ana" type="button">Gönder</button>';
      c.querySelector('button').addEventListener('click', () => { if (ghToken()) ghSync(true, { zorla: true }); else toast('Ayarlar → GitHub anahtarı yok: ilerleme yalnız bu cihazda.'); });
      document.body.appendChild(c);
    }
    if (c) { c.hidden = !acik; c.style.display = acik ? 'flex' : 'none'; }   // satır içi display: tur ekranında da görünür (veri kaybı uyarısı)
  }
  function save() {
    const yaz = () => {
      localStorage.setItem(KEY, JSON.stringify(Object.assign({}, S, { log: [] })));
      const son = S.log[S.log.length - 1] || null;
      if (logYazilan.n !== S.log.length || logYazilan.son !== son) { localStorage.setItem(LOG_KEY, JSON.stringify(S.log)); logYazilan = { n: S.log.length, son }; }
    };
    try {
      tageTuret(tag());
      if (S.log.length > 3000) S.log = S.log.slice(-3000);
      if (S.pending.length > KUYRUK_MAX) S.pending = S.pending.slice(-KUYRUK_MAX);
      if ((S.ghPending || []).length > KUYRUK_MAX) S.ghPending = S.ghPending.slice(-KUYRUK_MAX);
      yaz();
      kayitUyari(false);
    } catch (e) {
      console.warn('kaydedilemedi', e);
      try {
        localStorage.removeItem(LOG_KEY); logYazilan = { n: -1, son: null };
        if (S.log.length > 1000) S.log = S.log.slice(-1000);
        if (!ordner) S.pending = [];
        localStorage.setItem(KEY, JSON.stringify(Object.assign({}, S, { log: [] })));
        try { yaz(); } catch (e3) { /* log kopyası sığmadı: ilerleme kaydedildi */ }
        kayitUyari(false);
      } catch (e2) { kayitUyari(true); }
    }
  }
  // sayfa kapanırken (Android uygulamayı öldürür, geri tuşu, yenileme): bekleyen cevap (sonuç paneli açık) önce işlenir
  window.addEventListener('pagehide', () => { try { arkaPlanNotla(); } catch (e) { console.warn(e); } save(); try { ghSync(true, { zorla: true }); } catch (e) { /* yok */ } });
  // gizlenince (ekran kilidi, başka uygulama): cevap İŞLENMEZ (dönünce itiraz / kendiliğinden geçiş sürer), yalnız kalıcı kaydedilir;
  // uygulama arka planda öldürülürse sonraki açılışta bekleyenIsle işler
  const BEKLEYEN_KEY = 'almanca-tekrar-bekleyen';
  const Q_ALAN = ['id', 'sel', 'bicim', 'antwort', 'ziel', 'frageText', 'typ', 'modus', 'mc', 'artFrage', 'bos', 'yoklama', 'ipucu', 'ipucuLv', 'sek', 'oneri', 'kontext', 'b', 'itiraz', 'yardim', 'voll', 'ipucuTur', 'sik', 'sikK', 'duzelt'];
  function bekleyenKaydet() {
    const q = aktuell;
    if (!(q && q.done && !q.islendi && q.sonuc)) return;
    // r.t = cevap anı (soru açılışı + süre; log satırı ve hafıza bu zamanla yazılır: ertesi sabah açılınca dünün cevabı bugüne düşmesin)
    try { const r = {}; Q_ALAN.forEach(k => { if (q[k] !== undefined) r[k] = q[k]; }); r.sonuc = q.sonuc; r.t = q.start && q.sek != null ? Math.min(now(), q.start + q.sek * 1000) : now(); r.modusB = session.modus; localStorage.setItem(BEKLEYEN_KEY, JSON.stringify(r)); } catch (e) { /* yok */ }
  }
  const bekleyenSil = () => { try { localStorage.removeItem(BEKLEYEN_KEY); } catch (e) { /* yok */ } };

  // gün sayaçları: her cihaz yalnız kendi sayacını artırır (S.tageC[gün][CIHAZ]); S.tage[gün] = cihazların toplamı (türetilir).
  // heute()/heuteM() yazmak içindir (yerel cihaz); okumak için bugun()/bugunM() (bütün cihazların toplamı)
  const GUN0 = () => ({ n: 0, richtig: 0, fast: 0, falsch: 0, neuV: 0, neuN: 0, satz: 0, wort: 0, anlam: 0 });
  const MOD0 = () => ({ n: 0, richtig: 0, fast: 0, falsch: 0, neu: 0, bekannt: 0, ungezaehlt: 0 });
  const heute = () => { const t = tag(), c = S.tageC[t] = S.tageC[t] || {}; return c[CIHAZ] || (c[CIHAZ] = GUN0()); };
  const heuteM = m => { const d = heute(); d.modi = d.modi || {}; return d.modi[m] || (d.modi[m] = MOD0()); };
  const tageTuret = g => Kern.tageTuret(S, g);
  const bugun = () => { const t = tag(); if (S.tageC[t]) tageTuret(t); return S.tage[t] || GUN0(); };
  const bugunM = m => { const d = bugun(); return (d.modi && d.modi[m]) || MOD0(); };

  // ================= Öğeler (v5: öğe başına tek hafıza m, isimde art, düzensiz fiilde kök; seçim js/kern.js) =================
  const istNdek = id => kind(id) === 'n' && !!byId[id] && !!(byId[id].weak || byId[id].falle);
  const istRefl = id => kind(id) === 'v' && !!vById[id] && !!vById[id].refl;
  const itemOf = uid => uid.split(':')[0];
  const typOf = uid => uid.split(':')[1];

  // ================= Oturum =================
  // ot: Kern.sec'in oturum durumu (adım, kuyruk [yanlış / mini / ikinci], parti, metin, kurtarma, geçmiş); turBaslat'ta sıfırlanır
  const session = { kombo: 0, q: 0, modus: 'normal', son: [], dikkatBis: -1, hinweis: null, ot: null };
  // düzensiz: önce öneksiz temel fiiller (gehen, nehmen …) A1 → B1, sonra önekliler (fiil metni çeldiricileri)
  const STARK_ORDER = VERBEN.filter(v => v.stark).sort((a, b) => (!!a.pre - !!b.pre) || a.tier - b.tier || mix(a.id) - mix(b.id));
  // odak bölümleri: öğe yüklemi (aynı Kern.sec, öğe filtresiyle; yeni öğe ortak kotadan)
  const FILTER = {
    akis: id => kind(id) !== 'p',
    normal: id => kind(id) !== 'p',
    blitz: id => kind(id) === 'n' || kind(id) === 'w',
    verben: id => kind(id) === 'v',
    woerter: id => kind(id) === 'n' || kind(id) === 'w',
    zayif: id => kind(id) !== 'p' && (schwach(id) || (!!S.items[id] && bilmedikAcik(id))),
    ndek: id => istNdek(id),
    refl: id => istRefl(id),
    thema: id => kind(id) !== 'p' && themaSet().has(id),
    stark: id => kind(id) === 'v' && !!(vById[id] || {}).stark,
    // akşam tekrarı: turun başında sabitlenen adaylar (aksamDurum: bugün yeni / yanlış / R < 0,9)
    aksam: id => !!(session.ot && session.ot.aksam && session.ot.aksam.includes(id)),
  };
  ['paket', 'yazma', 'lesen', 'fiilmetin', 'unite', 'kalip', 'artoyun', 'gram', 'pruefung', 'cumle'].forEach(m => { FILTER[m] = () => false; });
  // seçili konu
  const themaId = () => (thById[S.einst.thema] ? S.einst.thema : (THEMEN[0] && THEMEN[0].id));
  let _thSet = null, _thFor = null;
  const themaSet = () => { const id = themaId(); if (_thFor !== id) { _thFor = id; _thSet = new Set(thById[id] ? thById[id].items : []); } return _thSet; };
  const tierOf = id => ({ v: () => vById[id].tier, w: () => wById[id].tier, p: () => 2, n: () => byId[id].tier })[kind(id)]();
  // Präteritum yalnız bu fiillerde üretilir (sein, haben, werden, modaller, wissen, es gab, sık anlatı fiilleri); diğerlerinde er-Präsens + Perfekt
  const PRAET_URETIM = new Set(['sein', 'haben', 'werden', 'können', 'müssen', 'dürfen', 'sollen', 'wollen', 'mögen', 'wissen', 'geben', 'gehen', 'kommen',
    'sehen', 'finden', 'stehen', 'liegen', 'sitzen', 'bleiben', 'fahren', 'laufen', 'nehmen', 'denken', 'bringen', 'kennen', 'rufen', 'schreiben', 'sprechen', 'sagen', 'fallen', 'tun', 'werfen']);
  // Ablaut kalıbı (karışma kapısı): mastar / Präteritum / Partizip ünlüleri
  const unlu = w => (String(w || '').toLowerCase().match(/[aeiouäöü]+/g) || []).slice(-2).join('');
  const ablaut = id => { const v = vById[id]; return v && v.stark ? [v.base, v.ptForm, v.p2s].map(unlu).join('-') : ''; };
  // uluslararası kelime (yoklama adayı): Türkçesine çok yakın (Hotel / otel)
  const trSade = s => String(s).toLowerCase().replace(/[çğıöşü]/g, c => ({ ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u' })[c]).replace(/[^a-z]/g, '');
  const deSade = s => String(s).toLowerCase().replace(/ä/g, 'a').replace(/ö/g, 'o').replace(/ü/g, 'u').replace(/ß/g, 'ss').replace(/[^a-z]/g, '');
  function uluslararasi(id) {
    const k = kind(id); if (k === 'p') return false;
    const de = deSade(k === 'n' ? byId[id].lemma : k === 'v' ? vById[id].inf : wById[id].de.split(/[ …]/)[0]);
    const tr = trSade(kurzTr(trOf(id)).split(/[ ,(]/)[0]);
    if (de.length < 3 || tr.length < 3) return false;
    let ortak = 0; while (ortak < Math.min(de.length, tr.length) && de[ortak] === tr[ortak]) ortak++;
    return ortak >= 4 || Kern.lev(de, tr) <= 2;
  }
  // sözlük (yazım hoşgörüsü): lemmalar + çoğullar + fiil biçimleri, küçük harf
  let _lex = null;
  const lexSet = () => {
    if (_lex) return _lex;
    _lex = new Set();
    const ekle = x => { if (x) String(x).split(/[ /]+/).forEach(w => w.length > 1 && _lex.add(w.toLowerCase())); };
    NL.forEach(n => { ekle(n.lemma); ekle(n.plf); });
    WOERTER.forEach(w => ekle(w.de));
    formIdx().forEach((id, f) => ekle(f));
    // sözlük biçimleri (lemma): iki ayrı sözlük kelimesi birbirinin çekimi sayılmasın (eignen ≠ eigen; 6.11 log denetimi)
    const lem = new Set(); const lk = x => { if (x) String(x).split(/[ /]+/).forEach(w => w.length > 1 && lem.add(w.toLowerCase())); };
    NL.forEach(n => lk(n.lemma)); WOERTER.forEach(w => lk(w.de)); VERBEN.forEach(v => lk(v.inf));
    G.lexSetzen(_lex, lem);
    return _lex;
  };
  // ünite kelimesi (aktif ünitenin dosya sırası) ve bütün ünite kelimeleri (tavan dışı)
  let _uniteIds = null;
  const uniteIds = () => _uniteIds || (_uniteIds = new Set(UNITEN.flatMap(U => U.items.map(uMainId).filter(Boolean))));
  // bütün açık ünitelerin kelimeleri (Kapitel'i büyük olan, yani kitapta şu an işlenen önce)
  const uniteSira = () => [].concat(...uAktivler().map(U => U.items.map(it => it.id in _uMain ? _uMain[it.id] : (_uMain[it.id] = uMainId(it))).filter(id => id && gueltig(id + ':x'))));
  // okurken anlamına bakılan, henüz öğrenilmeyen kelimeler (en yeni önce)
  const lesenWortIds = () => { const g = new Set(), out = []; for (let i = S.log.length - 1; i >= 0 && out.length < 30; i--) { const e = S.log[i]; if (e.modus === 'lesen-wort' && e.id && !g.has(e.id)) { g.add(e.id); if (!S.items[e.id] && gueltig(e.id + ':x') && (() => { try { return tierOf(e.id) >= 2; } catch (x) { return false; } })()) out.push(e.id); } } return out; };   // A1 (tier 1: und, in, man) yeni sıranın başına geçmez
  const lemmaOf = id => ({ v: () => vById[id].inf, w: () => wById[id].de, n: () => byId[id].lemma, p: () => '' })[kind(id)]();
  // v5 çekirdeği (js/kern.js): seçim, merdiven, not, kota, göç, senkron için uygulama bağlamı
  Kern.init({ kind, byId, vById, wById, istNdek, istRefl: id => istRefl(id) && !!vById[id].reflDrill,
    tierOf: id => { try { return tierOf(id); } catch (e) { return 2; } },
    base: id => (vById[id] || {}).base || id, plOnly: id => !!(byId[id] || {}).plOnly,
    trKey: id => { try { return trKey(trOf(id)); } catch (e) { return ''; } }, lemma: id => { try { return lemmaOf(id); } catch (e) { return ''; } },
    uluslararasi: id => { try { return uluslararasi(id); } catch (e) { return false; } },
    uniteKonu: id => uniteIds().has(id), konu: id => (THEMA_VON[id] || [])[0] || '',
    ablaut, stark: id => !!(vById[id] || {}).stark, uniteSira, lesenWort: lesenWortIds,
    // düzenli fiil (Präteritum = kök + -te / -ete): kök sorusu sorulmaz (8.11: S.kok'a göçten / Partizip hatasından düşen düzenli fiiller)
    duzenli: id => { const v = vById[id]; if (!v) return false; const st = G.stemOf ? G.stemOf(v.base) : ''; return !!v.ptForm && /te$/.test(v.ptForm) && !!st && (v.ptForm === st + 'te' || v.ptForm === st + 'ete'); },
    BLITZ_ORDER: BLITZ_ORDER.map(x => x.id), VERB_ORDER: VERB_ORDER.map(x => x.id),
    tazeCumle: id => tazeCumle(id),
    goetheLuecke: id => !!(vById[id] && vById[id].lueckenListe.length),
    lueckeVar: id => satzPool(id).own.some(x => x.tr && wortLuecke(id, x.de)),
    kontextVar: id => kontextSaetze(id).length > 0,
    cumleVar: id => { const p = satzPool(id); return p.own.length + p.extra.length > 0 || !!(vById[id] && vById[id].lueckenListe.length); },
    // 14.11 (D5): Tuna'nın bu öğeyle karıştırdıkları (log): karışan çift aynı gün sorulmaz
    karisan: id => { try { return (karismaTablosu() || {})[id] || []; } catch (e) { return []; } },
    LEX: { has: w => lexSet().has(String(w).toLowerCase()) } });

  // vadeli hafızalar (Kern.vadeliler): m, yalnız art, kök; isteğe bağlı öğe filtresi
  const faellig = filterFn => Kern.vadeliler(S, now(), filterFn ? id => gueltig(id + ':x') && filterFn(id) : id => gueltig(id + ':x'));
  // veriden kaldırılmış öğeleri atla
  const gueltig = u => {
    const id = itemOf(u), k = kind(id);
    return k === 'v' ? !!vById[id] : k === 'w' ? !!wById[id] : k === 'p' ? !!pById[id] : !!(byId[id] && !byId[id].skip);
  };
  // zayıf: takılan, unutulmuş ya da son cevabı yanlış (anlam ya da artikel)
  function schwach(id) {
    const it = S.items[id];
    return !!it && (!!it.leech || !!(it.m && it.m.S && ((it.m.lapses || 0) > 0 || it.m.lastG === 1)) || !!(it.art && it.art.lastG === 1));
  }
  // Bilmediklerim (Zayıflar): "Bilmiyorum" denen kelime (öğe kimliği) ve gramer teil'i (g:<konu>:<teil>); S.bilmedik[anahtar] = { ad, ilk, son, n, d, dt }.
  // Sonra başka günlerde iki doğru cevap (d ≥ 2, günde en çok bir) → "artık biliyorsun"; yeniden "Bilmiyorum" d'yi sıfırlar.
  // 8.11: dogru === 'yanlis' (listede olan anahtara sonradan yanlış cevap): d sıfırlanır (n artmaz, y = zaman; birleştirmede kazanır).
  // Kelimede yalnız üretim (yazma / boşluk / cümle) doğrusu sayılır (hafizaYaz); seçmeli doğrusu kapatmaz.
  const BILMEDIK_TAMAM = 2;
  // dogru: true (doğru) · false ("Bilmiyorum") · 'yanlis' (yanlış cevap: kayıt varsa "artık biliyorsun" sayacı sıfırlanır, n artmaz)
  function bilmedikIsle(key, ad, dogru) {
    const b = S.bilmedik || (S.bilmedik = {}), x = b[key], t = now();
    if (dogru === 'yanlis') { if (x) { x.d = 0; x.dt = 0; x.y = t; } return; }
    if (!dogru) { b[key] = Object.assign({ ilk: t }, x, { ad: ad || (x && x.ad) || key, son: t, n: ((x && x.n) || 0) + 1, d: 0, dt: 0 }); return; }
    if (x && (x.d || 0) < BILMEDIK_TAMAM && tag(t) !== tag(x.son) && (!x.dt || tag(t) !== tag(x.dt))) { x.d = (x.d || 0) + 1; x.dt = t; }
  }
  function bilmedikAcik(key) { const x = (S.bilmedik || {})[key]; return !!x && (x.d || 0) < BILMEDIK_TAMAM; }
  const paketFertig = pid => !!(S.pakete[pid] && (S.pakete[pid].fertig || (S.pakete[pid].m && S.pakete[pid].m.S)));
  // ertesi günün başı (gece yarısı)
  function morgen(t) { const d = new Date(t); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + 1); return d.getTime(); }
  // öğrenme günü sayaçları (04:00'te değişir): metin / kök / yoklama / ek yeni teklifi / bonus tur
  const gs4 = () => { const g = Kern.gun4(now()); if (!S.gs4 || S.gs4.g !== g) S.gs4 = { g, metin: 0, kok: 0, kokYeni: 0, yoklama: 0, ekYeni: 0, ekYeniTeklif: false, bonus: 0 }; return S.gs4; };
  // kota (Kern.kota): kapasite (hedef ya da son 7 günün temposu) × ret ağırlığı; bonus turlar; dönüş turu; ünite hızlandırma (Ayarlar, varsayılan kapalı)
  function durum4() {
    const gs = gs4(), U = uAktivler()[0];
    let uniteKalan = null;
    if (U && S.ayar4.uniteHizli && S.ayar4.uniteHizli[U.id] && U.bis) uniteKalan = { kalan: uniteSira().filter(id => !S.items[id]).length, gun: Math.max(1, Math.round((new Date(U.bis + 'T23:59:59') - new Date(now())) / DAY)) };
    return { S, kap: kapasite(), bonus: gs.bonus, donus: !!(session.ot && session.ot.donus), ekYeni: gs.ekYeni, gunSay: gs, uniteKalan };
  }
  // kota kapasitesi: günlük hedef ya da son 7 günde çalışılan günlerin cevap ortalaması (büyük olan, en çok 150).
  // 26.10, Tuna: "günde 120 cevap veririm"; hedef 24'e göre fren birikmede yeni kelimeyi günlerce 2'de tutuyordu
  function kapasite() {
    const bugun = Kern.gun4(now()), gunler = [];
    for (let i = 1; i <= 7; i++) { const g = Kern.gun4(now() - i * DAY); const n = (S.tage[g] && S.tage[g].n) || 0; if (n > 0 && g !== bugun) gunler.push(n); }
    const tempo = gunler.length ? gunler.reduce((a, b) => a + b, 0) / gunler.length : 0;
    return Math.round(Math.max(turHedefAyar() * turBoyu(), Math.min(150, tempo)));   // pazartesi 1 tur hedefi kota frenini düşürmesin
  }
  const kota = () => Kern.kota(durum4(), now());
  // 15.11 (E3): sonraki bonus turun getireceği yeni kelime (bonus sayacı +1 ile Kern.kota; Kern bonus alanı veriyorsa o): "Bonus tur yeni kelime
  // getirir" yalnız gerçekten > 0 iken yazılır, değilse "bonus tur: tekrar"
  function bonusYeni() {
    const d = durum4();
    if (session.modus === 'aksam' || d.donus) return 0;
    const k = Kern.kota(Object.assign(d, { bonus: (d.bonus || 0) + 1 }), now());
    return Math.max(0, typeof k.bonusYeni === 'number' ? k.bonusYeni : k.kalan || 0);
  }
  // ---- akşam tekrarı (Kern.aksamAdaylar / aksamUygun): bugün ilk cevap 13:00'ten önce, ≥ 8 saat geçti, aday ≥ 3 ----
  // log (bu cihaz) + hafıza (cihazlar arası): ilk cevap, bugün yanlış / fast olanlar, bu akşam sorulanlar, akşam turu bitti mi
  const AKSAM_ET = 'akşam';
  // öğe anlam hafızasına yazan log biçimleri (modus): seçmeli, yazma, cümlede boşluk / tam cümle, metin boşluğu
  const AKSAM_MODI = new Set(['erk', 'bed', 'wort', 'prod', 'abr', 'nsatz', 'satz', 'luecke', 'refl', 'ndek']);
  // notiz etiketleri ' | ' ya da ', ' ile ayrılır: artikel hatası / kelimenin kendisinde küçük hata
  const AKSAM_ART = /(^|\| |, )artikel (eksik|\S+ → )/, AKSAM_KELIME = /(^|\| |, )(yazım|umlaut|çekim|hâl|mastar eki|artikel \/ ek|ek)(?=,| \||$)/;
  const notizEt = (e, et) => String(e.notiz || '').split(' | ').includes(et);
  function aksamDurum() {
    const t = now(), bas = zeitStr(Kern.gunBas4(t)), bit = zeitStr(t + 60000);
    const bugunLog = S.log.filter(e => e.zeit && e.zeit >= bas && e.zeit <= bit);
    let ilk = Kern.ilkCevap(S, t);
    const ilkLog = bugunLog.find(e => ['richtig', 'fast', 'falsch', 'neu', 'bekannt'].includes(e.ergebnis));
    if (ilkLog) { const x = new Date(ilkLog.zeit.replace(' ', 'T')).getTime(); if (isFinite(x) && (ilk == null || x < ilk)) ilk = x; }
    // 8.11: "bugün yanlış" yalnız öğe hafızasına yazan biçimlerden: anlam (yanlis) ve artikel (yanlisArt) ayrı; dinleme (duy / hoer),
    // Cümle atölyesi, kök (stamm), ayırt etme, gramer, paket satırları öğeyi aday yapmaz (önceden bir dinleme hatası 52 günlük vadeyi yarına çekiyordu)
    const yanlis = new Set(), yanlisArt = new Set(), haric = new Set();
    bugunLog.forEach(e => {
      const id = itemOf(e.id || '');
      if (notizEt(e, AKSAM_ET)) haric.add(id);
      else if (e.ergebnis === 'falsch' || e.ergebnis === 'fast') {
        const nz = String(e.notiz || ''), art = AKSAM_ART.test(nz);
        if (e.modus === 'art' || (art && AKSAM_MODI.has(e.modus))) yanlisArt.add(id);
        // yalnız artikel hatası (kelime doğru: fast + 'artikel der → die') anlamı yanlış yapmaz
        if (AKSAM_MODI.has(e.modus) && !(e.ergebnis === 'fast' && art && !AKSAM_KELIME.test(nz))) yanlis.add(id);
      }
    });
    // bir akşamda en çok 15 öğe (sorulanlar dahil): R < 0,9 birikmesi akşamı bitmeyen tura çevirmesin
    const adaylar = Kern.aksamAdaylar(S, t, { yanlis: new Set([...yanlis, ...yanlisArt]), haric, filtre: id => gueltig(id + ':x'), max: Kern.AKSAM.MAX - haric.size });
    const yapildi = bugunLog.some(e => e.modus === 'tur' && e.id === 'aksam');
    const zaman = Kern.aksamUygun(ilk, t, Kern.AKSAM.MIN);   // saat koşulu (aday sayısından bağımsız)
    return { ilk, adaylar, yanlis, yanlisArt, yapildi, zaman, goster: zaman && (yapildi || adaylar.length >= Kern.AKSAM.MIN) };
  }
  // akşam cevabı hafızaya yazılabilir mi (Kern.uygula opts.aksam): turun adaylarından bugün yeni / yanlış olanlar;
  // oturum yoksa (arka planda kapanan cevap) log'dan
  // → { ist (aday: bugün yeni ya da yanlış), m (log: anlam bugün yanlış / fast), a (log: artikel bugün yanlış) }; Kern.uygula hafıza başına karar verir
  function aksamIst(id) {
    const ot = session.ot;
    if (ot && ot.aksamIst) return { ist: ot.aksamIst.includes(id), m: (ot.aksamM || []).includes(id), a: (ot.aksamA || []).includes(id) };
    const d = aksamDurum();
    return { ist: d.yanlis.has(id) || d.yanlisArt.has(id) || !!(S.items[id] && S.items[id].tanit && Kern.gun4(S.items[id].tanit) === Kern.gun4(now())), m: d.yanlis.has(id), a: d.yanlisArt.has(id) };
  }
  // "öğrenmeye ekle": yeni sıranın başına (yarım öğe: kısa tanıtım + mini soru, günde en çok 3)
  function ogeYarim(id, quelle) { if (S.items[id] || !gueltig(id + ':x')) return false; S.items[id] = { seit: now(), quelle, yarim: 1 }; return true; }
  // zor soru seçimini normal merdivene çevir (Kern.sec m1'in zorOk: false dalı gibi); biçim bulunamazsa seçim zorsuz aynı kalır
  function zorsuz(r, ot) {
    const it = S.items[r.id], t = now(), x = Object.assign({}, r);
    delete x.zor; delete x.bNormal;
    if (!it) return x;
    const bs = Kern.basamak(it, { id: r.id, t }, Math.random);
    const bc = bs && Kern.bicimSec(it, bs.b, { id: r.id, t, ipuclu: bs.ipuclu }, Math.random, (ot.gecmis || []).map(g => g.bicim));
    if (bc) Object.assign(x, { b: bs.b, bicim: bc.bicim, uretec: bc.uretec });
    else if (r.bNormal != null) x.b = r.bNormal;
    return x;
  }
  // Kern.sec sarmalayıcısı: tur boyu, klavyesiz tur (Hızlı tur / ?tur=kisa: b ≤ 1, metin yok), bölüm filtresi (geçerli öğeler)
  function sec() {
    const ot = session.ot, m = session.modus, f = FILTER[m] || FILTER.akis;
    ot.boy = buTurBoyu(); ot.klavyesiz = m === 'blitz';
    ot.filtre = id => gueltig(id + ':x') && f(id);
    ot.odak = m !== 'akis'; ot.zayif = m === 'zayif'; ot.gramVar = gramVarMi(ot);   // gramer sorusu yalnız ana turda (Kern.sec adım 5 / 10)
    // karışan çift: turda en çok 1; vadeli birikmede yok (Kern.sec o.yukKis, 12.11: tur vadeli tekrara kalsın)
    if (m === 'akis' && !ot.ayirVar && !ot.yukKis && (ot.adim || 0) >= 4 && (ot.adim || 0) <= (ot.boy || 12) - 2) ayirKoy(ot);
    if (m === 'aksam' && !ot.aksam) {
      const d = aksamDurum(), ad = d.adaylar;
      ot.aksam = ad.map(x => x.id);
      ot.aksamIst = ad.filter(x => x.neden !== 'dusukR').map(x => x.id);   // hafıza istisnası: bugün yeni ya da yanlış
      ot.aksamM = [...d.yanlis]; ot.aksamA = [...d.yanlisArt];
    }
    let r = Kern.sec(durum4(), ot, now(), Math.random);
    // Zayıflar'da zor soru yok (CLAUDE.md): Kern zor seçtiyse aynı öğe normal merdivenden (8.11)
    if (m === 'zayif' && r && r.zor) r = zorsuz(r, ot);
    // Zayıflar: vadesi gelmemiş zayıflar da sorulur (R'si en düşük önce; aynı öğe turda aralıklı; hafıza günde tek yazım kuralıyla)
    if (m === 'zayif' && r.tur === 'bitti') {
      // 5.12 (doğrulama): "göster → sor" burada da: bu turda sorulan (sonuç paneli doğrusunu gösterdi), bugün hatırlatma kartı gösterilen
      // ve tanıtım kartı az önce gösterilen öğe yedek soruya girmez (zayıf az ise tur erken biter)
      const t = now(), g4 = Kern.gun4(t), son = (ot.gecmis || []).map(x => x.id);
      const R0 = id => { const it = S.items[id]; return it.m && it.m.S ? Kern.R(it.m, t) : it.art && it.art.S ? Kern.R(it.art, t) : 0; };
      const ad = Object.keys(S.items).filter(id => ot.filtre(id) && !son.includes(id) && S.items[id].rtGun !== g4 && !Kern.gosterimYakin(S.items[id], t) && !Kern.askidaMi(S.items[id]) && ((S.items[id].m && S.items[id].m.S) || (kind(id) === 'n' && S.items[id].art && S.items[id].art.S))).sort((a, b) => R0(a) - R0(b));
      for (const id of ad) {
        const it = S.items[id];
        if (!(it.m && it.m.S)) return { tur: 'art', kaynak: 'zayif', id, b: 0, bicim: 'artikel', R: R0(id) };
        const bs = Kern.basamak(it, { id, t }, Math.random), bc = Kern.bicimSec(it, bs.b, { id, t, ipuclu: bs.ipuclu }, Math.random, []);
        if (bc) return { tur: 'm', kaynak: 'zayif', id, b: bs.b, bicim: bc.bicim, uretec: bc.uretec, R: R0(id) };
      }
    }
    return r;
  }

  // ================= Soru üretimi =================
  let aktuell = null;

  // sel (Kern.sec) = { tur, id, b (basamak), bicim, uretec, kaynak, neden, deneme, R } → soru; biçim üreticiye bağlanır (§3)
  // ipucu seviyesi (lv): yaz0 / bos0 → 0 (baş harf + uzunluk / fiil verilir), bos → 1, yaz / cumle → 2
  const IPUCU = { yaz0: 0, yaz: 2, bos0: 0, bos: 1, cumle: 2 };
  // zor soru (Kern sel.zor): ipucusuz biçim; yardım (dönüşlü zamir notu, kelime bankası) gösterilmez; glossen (hedef dışı kelimeler) görünür
  let zorAktif = false;
  // yeni biçimlerin eski türü (Kern.eskiTur bilmiyorsa): artOb → art, kalip → abr (yazma gibi), ayir → kendi (hafızaya yazmaz)
  const F_TUR = { artOb: 'art', kalip: 'abr', ayir: 'ayir' };
  function frage(sel) {
    zorAktif = !!(sel && sel.zor);
    try { return frage0(sel); } finally { zorAktif = false; }
  }
  function frage0(sel) {
    lexSet();   // yazım hoşgörüsünün sözlüğü (G.pruefen lemma kipi) ilk soruda kurulur
    const id = sel.id, k = kind(id), b = sel.bicim;
    if (!id || !gueltig(id + ':x')) return null;
    const base = { sel, id, bicim: b, b: sel.b, start: now() };
    let q = null;
    if (b === 'artikel') {
      q = k === 'n' && !byId[id].plOnly ? frageArtikel(byId[id]) : null;
      if (q && sel.neden === 'artset') q.html = q.html.replace('artikel · der / die / das?', 'artikel · aynı kural · der / die / das?');
    }
    else if (b === 'artOb') q = k === 'n' && !byId[id].plOnly ? frageArtOb(byId[id]) : null;
    else if (b === 'kalip') { q = k === 'v' ? frageKalip(vById[id]) : null; if (!q) { q = frageYaz(id, false); base.bicim = 'yaz'; } }
    else if (b === 'ayir') q = frageAyir(id, sel.diger || (sel._k && sel._k.diger));
    // kök sorusu yalnız düzensiz fiilde (CLAUDE.md; göçten kalan düzenli kökler: beruhigen, regnen … 8.11) → soru yok, bu turda kök sırası kapanır
    else if (b === 'kok' || b === 'kokSatz') q = k === 'v' && vById[id].duzensiz ? (b === 'kokSatz' ? frageStammSatz(vById[id]) : frageStamm(vById[id])) : null;
    else if (b === 'sec') q = frageSecDE(id);
    else if (b === 'anla') q = frageErkennen(id);
    else if (b === 'metinde') { const ks = kontextSaetze(id); if (ks.length) q = frageKontext(id, pick(ks)); else { q = frageSecDE(id); base.bicim = 'sec'; } }
    else if (b === 'yaz0' || b === 'yaz') q = frageYaz(id, b === 'yaz0');
    else if (b === 'bos0' || b === 'bos' || b === 'cumle') {
      q = frageCumle(id, sel.uretec, IPUCU[b]);
      // cümle bulunamadı: yazma (bir basamak aşağı)
      if (!q) { q = frageYaz(id, false); base.bicim = 'yaz'; }
      else if (q.lvGercek != null) base.bicim = q.lvGercek >= 2 ? 'cumle' : q.lvGercek === 1 ? 'bos' : 'bos0';
    }
    if (!q) return null;
    q = Object.assign(base, q, { bicim: base.bicim });
    q.typ = Kern.eskiTur(id, q.bicim, q.uretecGercek || null) || F_TUR[q.bicim] || (k === 'v' ? 'bed' : 'erk');
    if (q.ipucuLv == null) q.ipucuLv = q.lvGercek != null ? q.lvGercek : IPUCU[q.bicim] != null ? IPUCU[q.bicim] : null;
    // seçmeli: gösterilen çeldiriciler log'a (şık:a/b/c, çeldirici:kaynak/…)
    if (q.mc && q.optionen) { const y = q.optionen.filter(o => !o.ok && o.id); q.sik = y.map(o => o.id).join('/'); q.sikK = y.map(o => o.kaynak || '?').join('/'); }
    return q;
  }
  // sade: yalnız Türkçe karşılık (yoklama); değilse ipucu türü dönüşümlü (yazIpucu)
  function frageYaz(id, ipuclu, sade) {
    const k = kind(id), lv = ipuclu ? 0 : 2, ip = yazIpucu(id, sade);
    const q = k === 'n' ? frageWort(byId[id], lv, ip) : k === 'v' ? frageAbr(vById[id], lv, ip) : frageProd(wById[id], lv, ip);
    q.ipucu = ipuclu && !q.ipGizli ? 1 : 0;   // 4.12: gizli harf ipucu açılınca 1 (ipucuAc)
    return q;
  }
  function frageCumle(id, uretec, lv) {
    const k = kind(id);
    if (uretec === 'ndek' && istNdek(id)) return Object.assign(frageNdek(byId[id], lv), { uretecGercek: 'ndek', lvGercek: Math.min(lv, 1) });
    if (uretec === 'refl' && istRefl(id)) { const q = frageRefl(vById[id], lv); return q && Object.assign(q, { uretecGercek: 'refl' }); }
    if (k === 'v') return frageSatz(vById[id], lv, uretec === 'luecke');
    return frageWortSatz(id, lv);
  }
  // 4.12 (Tuna: "yardımlardan kelimeleri bilmesem de çıkarabiliyorum, başlarından"; 6 inceleme: yaz0'daki yanlışların %94–98'i gösterilen
  // harfle başlıyordu, aynı kelime ipuçlu %80–90 / ipucusuz %30–50): harf ipucu varsayılan gizli. "İpucu" düğmesi yalnız ana kelimenin baş
  // harfini açar (uzunluk, sich / edat şekli yok); açılmazsa cevap ipucusuz biçim sayılır (yaz0 → yaz, bos0 → bos: ipucuKapat).
  const ipGizliYer = (et) => `<div class="ip-yer" id="ip-yer"><button class="btn mini ip-ac" data-act="ipucu-ac" type="button" title="açarsan ipuçlu sayılır (seviye atlatmaz)">${et || 'İpucu: baş harf'}</button></div>`;
  const basHarfHTML = s => { const w = String(s || '').replace(/^sich(\(D\))?\s+/, '').trim().split(/\s+/)[0] || ''; return w ? `<div class="ip-yer">İpucu: <b>${esc(w[0])}…</b></div>` : ''; };
  // baş harf + uzunluk ipucu
  const ipucuHTML = s => `<div class="soluk">İpucu: <code>${esc(String(s).split(' ').map(w => w[0] + '·'.repeat(Math.max(0, w.length - 1))).join(' '))}</code> <span class="soluk">(${String(s).replace(/\s/g, '').length} harf)</span></div>`;

  // ---------- Tanıma (seçmeli) ----------
  // Çeldiriciler (6.11, sözleşme S5): aynı kelimenin yanlış artikelli / yanlış edatlı ikizi YOK (iki şık aynı kelimeyi taşıyınca cevap
  // onlardan biriydi: seçmeli yanlışların 42/50'si). Aday puanı: 1) Tuna'nın karıştırdıkları (karismaTablosu) 2) biçimce benzer
  // (ortak baş ≥ 4 harf, kısa kelimede 3, ya da lev ≤ 3; bildiği önce) 3) aynı konu + bildiği 4) bildiği 5) aynı konu 6) rastgele (hiç görülmemiş en son).
  // Anlamdaş (aynı Türkçe karşılık ya da ortak uzun Türkçe kelime) ve aynı lemma (der See / die See, sorgen für / sich sorgen um) şık olmaz.
  // Şıkların id'si ve kaynağı soruda (q.sik / q.sikK) → log notiz 'şık:a/b/c | çeldirici:…'
  // şık olarak son 10 soruda çıkan kelime yine şık olmasın (karışma çiftleri hariç: onlar bilerek tekrar gelir)
  const ABLENK_PAUSE = 10;
  const ablenkFrei = x => { const a = session.ablenk || {}; return a[x] == null || session.q - a[x] >= ABLENK_PAUSE; };
  const ablenkMerke = ids => { const a = session.ablenk = session.ablenk || {}; ids.forEach(x => { a[x] = session.q; }); };
  const kucuk = s => String(s == null ? '' : s).toLowerCase();
  const umlKat = s => s.replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss');
  // biçim karşılaştırmasında kelimenin özü: artikelsiz, sich'siz, küçük harf (verschreiben / unterschreiben, das Gedicht / die Geduld)
  const _cek = new Map();
  const cekirdek = id => { let c = _cek.get(id); if (c == null) { try { c = kucuk(lemmaOf(id)).replace(/^(der|die|das|sich)\s+/, '').replace(/\s*…\s*/g, ' ').trim(); } catch (e) { c = ''; } _cek.set(id, c); } return c; };
  const ortakBas = (a, b) => { let i = 0; while (i < a.length && i < b.length && a[i] === b[i]) i++; return i; };
  function bicimYakin(a, b) {
    if (!a || !b || a === b) return false;
    const p = ortakBas(a, b);
    if (p >= 4 || (p >= 3 && Math.min(a.length, b.length) <= 7)) return true;
    if (Math.abs(a.length - b.length) > 3) return false;
    const d = Kern.lev(a, b);
    return d <= 3 && d <= Math.max(a.length, b.length) * 0.4;
  }
  const ogeVar = id => !!(id && (kind(id) === 'v' ? vById[id] : kind(id) === 'w' ? wById[id] : kind(id) === 'n' ? byId[id] : null));

  // ---------- karışma tablosu (S5; ayir sorusu da kullanır): log'daki yanlış cevap (yazma / boşluk / metin / seçmeli) başka bir öğeye
  // eşit ya da yakınsa (G.yakin: yazım / ek farkı; lev ≤ 2) iki yönlü çift. { id: [karıştırılan id …] } (sık karışan önce); S.log değişince yeniden kurulur.
  const KAR_MODUS = new Set(['wort', 'abr', 'prod', 'satz', 'nsatz', 'ndek', 'refl', 'luecke', 'erk', 'bed']);
  const kNorm = s => kucuk(s).replace(/[.,!?;:„“"()…]/g, ' ').replace(/\s+/g, ' ').trim();
  const kAyikla = s => kNorm(s).replace(/^(der|die|das|den|dem|des|ein|eine|einen|einem|einer|sich)\s+/, '').replace(/^sich\s+/, '').replace(/\s+(a|d|akk|dat)$/, '').trim();
  let _kIdx = null, _karisma = null;
  function karismaIdx() {
    if (_kIdx) return _kIdx;
    const ex = new Map(), harf = new Map(), lbl = new Map(), tr = new Map();
    const ekle = (m, k, v) => { if (!k) return; const l = m.get(k); if (l) l.push(v); else m.set(k, [v]); };
    NL.map(n => n.id).concat(VERBEN.map(v => v.id), WOERTER.map(w => w.id)).forEach(id => {
      const c = cekirdek(id); if (!c) return;
      const u = umlKat(c);
      ekle(ex, u, id);
      if (u.length >= 4) ekle(harf, u[0], { id, c: u });
      try { ekle(lbl, kNorm(label(id)), id); ekle(tr, kNorm(optTr(trOf(id))), id); } catch (e) { /* yok */ }
    });
    return (_kIdx = { ex, harf, lbl, tr });
  }
  // tek cevap → karıştırılan öğe (yoksa null): seçmelide şıkkın metni (Almanca etiket / Türkçe anlam), yazmada lemma (eşit ya da yakın)
  function karismaBul(ant, own) {
    const I = karismaIdx(), a = kNorm(ant), ownC = umlKat(cekirdek(own));
    if (!a || a.split(' ').length > 4) return null;
    const tek = l => { const u = [...new Set((l || []).filter(x => x !== own && umlKat(cekirdek(x)) !== ownC))]; return u.length === 1 ? u[0] : null; };
    if (I.lbl.has(a)) return tek(I.lbl.get(a));
    if (I.tr.has(a)) return tek(I.tr.get(a));
    const b = umlKat(kAyikla(ant)), aday = [b];
    if (b.includes(' ')) aday.push(b.split(' ')[0]);   // fiil + edat: fiilin kendisi
    for (const x of aday) {
      if (!x || x === ownC || G.yakin(x, ownC)) return null;   // kendi kelimesinin yazım / ek hatası
      if (I.ex.has(x)) return I.ex.get(x).find(y => y !== own && umlKat(cekirdek(y)) !== ownC) || null;
      if (x.length < 4) continue;
      let best = null, bd = 9;
      for (const o of I.harf.get(x[0]) || []) {
        if (o.id === own || o.c === ownC || Math.abs(o.c.length - x.length) > 3) continue;
        const y = G.yakin(x, o.c), d = y ? 1 : Kern.lev(x, o.c);
        if (d < bd && (y || (d <= 2 && o.c.length >= 5))) { bd = d; best = o.id; }
      }
      if (best) return best;
    }
    return null;
  }
  // artımlı: son işlenen satırdan (nesne kimliği) sonrası işlenir; log baştan kırpılınca sayımlar kalır (daha uzun geçmiş), satır bulunamazsa baştan
  function karismaTablosu() {
    const L = S.log || [];
    let c = _karisma, j = c && c.son ? L.lastIndexOf(c.son) : -1;
    if (!c || (c.son && j < 0)) { c = _karisma = { son: null, say: {}, t: null }; j = -1; }
    if (c.t && j === L.length - 1) return c.t;
    lexSet();
    const say = c.say, ekle = (a, b) => { const m = say[a] = say[a] || {}; m[b] = (m[b] || 0) + 1; };
    for (let i = j + 1; i < L.length; i++) {
      const e = L[i];
      // 5.12: tek harfle başka kelime (küçük hata 'karışma: …') de karışan çifttir (ayır sorusu, çeldirici, aynı gün sormama)
      if (!e || !(e.ergebnis === 'falsch' || (e.ergebnis === 'fast' && /karışma:/.test(e.notiz || ''))) || !e.antwort || !KAR_MODUS.has(e.modus)) continue;
      const own = String(e.id || '').split(':')[0];
      if (!ogeVar(own)) continue;
      let x = null; try { x = karismaBul(e.antwort, own); } catch (err) { x = null; }
      if (x && ogeVar(x)) { ekle(own, x); ekle(x, own); }
    }
    c.son = L[L.length - 1] || null;
    const t = {};
    Object.keys(say).forEach(a => { t[a] = Object.keys(say[a]).sort((x, y) => say[a][y] - say[a][x]); });
    return (c.t = t);
  }
  window.karismaTablosu = karismaTablosu;   // modüller (Cumle) ve testler için

  // n çeldirici: [{ x, t, kaynak }]; metin(x) şıkta görünen yazı, hedef = doğru şıkkın yazısı
  const trSozler = s => kucuk(s).split(/[^a-zçğıöşü]+/).filter(x => x.length >= 4);
  function celdiriciler(id, metin, hedef, n) {
    const k = kind(id), c0 = cekirdek(id), ths = new Set(THEMA_VON[id] || []);
    let pool;
    if (k === 'v') pool = VERBEN.map(v => v.id);
    else if (k === 'w') { const kl = wById[id].kl; pool = WOERTER.filter(w => w.kl === kl).map(w => w.id); if (pool.length < 12) pool = WOERTER.map(w => w.id); }
    else pool = NL.map(x => x.id);
    const aday = [];
    (karismaTablosu()[id] || []).forEach((x, i) => { if (ogeVar(x) && gueltig(x + ':x') && kind(x) === k) aday.push({ x, p: 10 - i * 0.01, kaynak: 'karışma' }); });   // aynı tür (isim sorusunda fiil şık olmasın)
    const kar = new Set(aday.map(a => a.x));
    for (const x of pool) {
      if (x === id || kar.has(x) || !ablenkFrei(x)) continue;
      const bil = !!S.items[x], konu = (THEMA_VON[x] || []).some(t => ths.has(t)), jit = Math.random() * 0.4;
      if (bicimYakin(c0, cekirdek(x))) aday.push({ x, p: 5 + (bil ? 0.5 : 0) + jit, kaynak: 'biçim' });
      else if (konu && bil) aday.push({ x, p: 4 + jit, kaynak: 'konu' });
      else if (bil) aday.push({ x, p: 3 + jit, kaynak: 'bilinen' });
      else if (konu) aday.push({ x, p: 2 + jit, kaynak: 'konu' });
      else aday.push({ x, p: jit, kaynak: 'havuz' });
    }
    // son 10 soruda çok kelime şık olduysa (küçük tür): hepsi yedek
    if (aday.length < n + 6) pool.forEach(x => { if (x !== id && !kar.has(x)) aday.push({ x, p: -1 + Math.random() * 0.4, kaynak: 'havuz' }); });
    aday.sort((a, b) => b.p - a.p);
    const out = [], texte = new Set([hedef]), verboten = new Set([trKey(trOf(id))]), cekler = new Set([c0]), hw = trSozler(optTr(trOf(id)));
    for (const a of aday) {
      if (out.length >= n) break;
      const x = a.x;
      let t, tk, c;
      try { t = metin(x); tk = trKey(trOf(x)); c = cekirdek(x); } catch (e) { continue; }
      if (!t || texte.has(t) || verboten.has(tk) || cekler.has(c)) continue;   // ikiz (aynı lemma) ve anlamdaş yok
      if (trSozler(optTr(trOf(x))).some(w => hw.includes(w))) continue;        // neredeyse anlamdaş (hava tahmini / hava raporu)
      texte.add(t); verboten.add(tk); cekler.add(c);
      out.push({ x, t, kaynak: a.kaynak });
    }
    ablenkMerke(out.map(o => o.x).concat([id]));
    return out;
  }
  // DE → TR (anlamı ne? / metinde): Türkçe şıklar. Şık: { t, ok, id, kaynak } (Cumle de kullanabilir)
  function optionen(id) {
    const richtig = optTr(trOf(id));
    const out = celdiriciler(id, x => optTr(trOf(x)), richtig, 3).map(c => ({ t: c.t, ok: false, id: c.x, kaynak: c.kaynak }));
    return shuffle(out.concat([{ t: richtig, ok: true, id }]));
  }

  function erkPrompt(id, frageText, artikelsiz) {
    const k = kind(id);
    let de = artikelsiz && k === 'n' ? `<b>${esc(byId[id].lemma)}</b>` : deItemHTML(id), alt = '';
    if (k === 'v') { const v = vById[id]; de = `<b>${esc(v.anz)}</b>`; }
    if (k === 'w') alt = `<span class="alt">${esc(KL_TR[wById[id].kl])}</span>`;
    return `<div class="soru de buyuk-kelime">${de}${alt}</div>${frageText ? `<div class="soluk">${esc(frageText)}</div>` : ''}`;
  }

  // TR → DE seçmeli (4 şık): her şık başka kelime, kendi doğru artikeliyle / edatıyla (artikel ayrıca sorulur: flaş, yazma)
  const EDATLAR = ['an', 'auf', 'aus', 'bei', 'für', 'gegen', 'in', 'mit', 'nach', 'über', 'um', 'unter', 'von', 'vor', 'zu', 'zwischen', 'durch', 'ohne'];
  function optionenDE(id) {
    const ziel = label(id);
    const out = celdiriciler(id, x => label(x), ziel, 3).map(c => ({ t: c.t, ok: false, id: c.x, kaynak: c.kaynak }));
    return shuffle(out.concat([{ t: ziel, ok: true, id }]));
  }
  function frageSecDE(id) {
    const k = kind(id);
    return {
      mc: true, optionen: optionenDE(id),
      html: `<div class="tur"><span>Almancası?</span></div><div class="soru buyuk-kelime">${esc(maskTr(kurzTr(trOf(id)), lemmaOf(id)))}</div>`,
      ziel: label(id), frageText: kurzTr(trOf(id)), modus: k === 'v' ? 'bed' : 'erk',
      loesungHTML: () => `${deItemHTML(id)} = <b>${esc(trOf(id))}</b>${k === 'v' && vById[id].obj.length ? ` <span class="chip vurgu">${esc(G.objMuster(vById[id]))}</span>` : ''}`,
      erkl: () => (k === 'n' ? [regelHTML(byId[id])] : k === 'v' ? [hallerTR(vById[id])] : []).concat(infoZeilen(id)).filter(Boolean),
    };
  }
  // edatlı fiilde Türkçe hâl karşılaştırması (warten auf + A ← "-i beklemek")
  const HAL_TR = { A: 'Akkusativ (-i hâli gibi: neyi? kimi?)', D: 'Dativ (-e / -de hâli gibi: kime? nerede?)' };
  const hallerTR = v => v.obj.filter(o => o.p).map(o => `<b>${esc(o.p)}</b> + ${o.k === 'A' ? 'A' : 'D'}: ${HAL_TR[o.k] || ''}`).join(' · ');
  // DE → TR (anlam): fiilde yalnız fiil + edat gösterilir (kural 6)
  function frageErkennen(id) {
    return {
      mc: true, optionen: optionen(id),
      html: `<div class="tur"><span>anlamı ne?</span></div>${erkPrompt(id, '')}`,
      ziel: kurzTr(trOf(id)), frageText: label(id), modus: kind(id) === 'v' ? 'bed' : 'erk',
      loesungHTML: () => `${deItemHTML(id)} = <b>${esc(trOf(id))}</b>`,
      erkl: () => infoZeilen(id),
    };
  }

  // ---------- Metinde gör: okuma metinlerinden gerçek cümle, kelime vurgulu ----------
  let _kontextIdx = null;
  function kontextSaetze(id) {
    if (!_kontextIdx) {
      _kontextIdx = {};
      // Goethe sınav metinleri (Prüfung Lesen seti) okuma havuzunda değil: taze deneme kalsın (CLAUDE.md)
      LT.filter(t => !t.aufgaben).forEach(t => (t.text || '').split('\n').forEach(par => par.split(/(?<=[.!?])\s+/).forEach(satz => {
        const ws = satz.split(/\s+/);
        if (ws.length < 5 || ws.length > 24 || /^\d+ |—|@|https?:/.test(satz)) return;
        const gesehen = new Set(), kucukWs = ws.map(w => tokTemiz(w).toLowerCase());
        ws.forEach((w, i) => {
          const c = tokTemiz(w);
          // büyük harfle küçültme yalnız cümle başında; dönüşlü fiil zamirsiz cümlede eşleşmez (metinEsle)
          const x = metinEsle(c, cumleBasi(ws, i), satz);
          if (!x || gesehen.has(x)) return;
          // çok anlamlı öğe (Türkçesinde ';' ya da ' / ': scheinen = (güneş) parlamak / … gibi görünmek): metindeki anlam bilinemez → metin cümlesi yok
          if (/;|\s\/\s/.test(trOf(x))) return;
          // cümle bir bileşiği açıklıyorsa (der Stadtrat oder Rat: belediye meclisi) kelime o bileşiğin anlamındadır: kullanma
          const lc = c.toLowerCase();
          if (kind(x) === 'n' && lc.length >= 3 && kucukWs.some((y, j) => j !== i && y.length > lc.length + 2 && y.endsWith(lc))) return;
          gesehen.add(x);
          const l = _kontextIdx[x] = _kontextIdx[x] || [];
          if (l.length < 6) l.push({ s: satz, w: c, q: t.quelle });
        });
      })));
    }
    return _kontextIdx[id] || [];
  }
  function frageKontext(id, k) {
    const satzHTML = esc(k.s).replace(new RegExp('(^|[^\\wäöüÄÖÜß])(' + k.w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')(?![\\wäöüÄÖÜß])'), '$1<mark>$2</mark>');
    return {
      mc: true, optionen: optionen(id),
      html: `<div class="tur"><span class="yeni">metinde</span><span>bu cümlede işaretli kelime ne demek?</span></div>
        <div class="soru de kontext-satz">${satzHTML}</div><div class="soluk">${esc(k.q || '')}</div>`,
      ziel: kurzTr(trOf(id)), frageText: k.s, modus: kind(id) === 'v' ? 'bed' : 'erk', kontextQ: true,
      loesungHTML: () => `${deItemHTML(id)} = <b>${esc(trOf(id))}</b>`,
      erkl: () => infoZeilen(id),
    };
  }

  // tanıtım ve yanlış cevapta gösterilen kısa bilgi
  // fiilin kalıpları (quellen/kaliplar.txt): tanıtımda ve cevap ekranında da görünsün, Kalıplar sayfasında yavan durmasın
  function kalipListe(id, n, ab) {
    const l = (window.KALIPLAR && window.KALIPLAR.fiil && window.KALIPLAR.fiil[id]) || [];
    if (!l.length) return [];
    const s0 = (ab || 0) % l.length;
    return l.slice(s0).concat(l.slice(0, s0)).slice(0, n);
  }
  const kalipZeile = (id, n = 2) => { const l = kalipListe(id, n, session.q); return l.length ? 'Kalıp: ' + l.map(k => `${deHTML(k.de)} <span class="soluk">(${esc(k.tr)})</span>`).join(' · ') : ''; };
  const kalipKutu = id => { const l = kalipListe(id, 3, 0); return l.length ? `<div class="kalip-kutu"><div class="soluk">Kalıplar · bu fiil günlük dilde böyle kullanılır</div><ul class="ornekler">${l.map(k => `<li>${deHTML(k.de)}<br><span class="soluk">${esc(k.tr)}</span></li>`).join('')}</ul></div>` : ''; };
  // örnek cümle her seferinde aynı olmasın: listedeki örnekler sırayla
  const dreh = l => (l && l.length ? l[session.q % l.length] : null);
  function infoZeilen(id) {
    const k = kind(id), out = [];
    if (k === 'n') {
      const n = byId[id];
      if (n.plf && !n.plOnly) out.push(`Çoğul: die ${esc(n.plf)}`);
      const bsp = dreh(n.bsp); if (bsp) out.push('Örnek: ' + deHTML(bsp));
    } else if (k === 'v') {
      const v = vById[id];
      if (v.obj.length) out.push(esc(G.objMuster(v)));
      out.push(`Perfekt: ${esc(v.aux)} ${v.refl ? 'sich ' : ''}${esc(v.p2)}`);
      const bsp = dreh(v.bsp); if (bsp) out.push('Örnek: ' + deHTML(bsp));
      const kz = kalipZeile(id); if (kz) out.push(kz);
    } else if (k === 'w') {
      const bsp = dreh(wById[id].bsp); if (bsp) out.push('Örnek: ' + deHTML(bsp));
    }
    return out;
  }

  // ---------- der / die / das ----------
  function frageArtikel(n) {
    return {
      artFrage: true, modus: 'art',
      html: `<div class="tur"><span>artikel · der / die / das?</span></div>
        <div class="soru de buyuk-kelime">${esc(n.lemma)}</div><div class="soluk">${esc(kurzTr(n.tr))}</div>`,
      ziel: n.art + ' ' + n.lemma, frageText: n.lemma,
      loesungHTML: () => artHTML(n) + (n.plf ? ` <span class="soluk">· Pl. die ${esc(n.plf)}</span>` : ''),
      erkl: () => [],
    };
  }

  // ---------- artikel öbek içinde (artOb, sözleşme S3): "mit ___ Rezept" → dem ----------
  // Konuşmada artikel yalın değil, hâl çekimli kullanılır (flaşta öğrenme eğrisi yok, log-hatalar §4). Belirli artikel:
  // önce kelimenin kendi cümlelerinde (çeviri / Goethe / ünite) belirli artikelli tek geçiş, yoksa edat öbeği (mit + D, ohne / für + A, wegen + G).
  // Değerlendirme: biçim aynen → richtig; cinsiyet doğru, hâl yanlış (dem yerine das) → fast + 'hâl' (artikel notu 3);
  // cinsiyet yanlış → falsch (a1). Belirsiz artikel (einem) cinsiyeti doğruysa fast + 'belirli artikel'.
  const AO_KASUS = { N: 'Nom', A: 'Akk', D: 'Dat', G: 'Gen' };
  const AO_DEF = { der: { N: 'der', A: 'den', D: 'dem', G: 'des' }, die: { N: 'die', A: 'die', D: 'der', G: 'der' }, das: { N: 'das', A: 'das', D: 'dem', G: 'des' } };
  // yazılan biçim → olası (cinsiyet + hâl) çiftleri, tekil: 'dem' → ['derD', 'dasD']
  const AO_BICIM = (() => {
    const t = {}, ek = (f, g, k) => (t[f] = t[f] || []).push(g + k);
    const IND = { der: { N: 'ein', A: 'einen', D: 'einem', G: 'eines' }, die: { N: 'eine', A: 'eine', D: 'einer', G: 'einer' }, das: { N: 'ein', A: 'ein', D: 'einem', G: 'eines' } };
    [AO_DEF, IND].forEach(T => Object.entries(T).forEach(([g, h]) => Object.entries(h).forEach(([k, f]) => ek(f, g, k))));
    return t;
  })();
  const AO_PREP_K = { mit: 'D', nach: 'D', zu: 'D', von: 'D', bei: 'D', aus: 'D', seit: 'D', gegenüber: 'D', für: 'A', um: 'A', gegen: 'A', ohne: 'A', durch: 'A', wegen: 'G', trotz: 'G', während: 'G', statt: 'G' };
  const AO_WECHSEL = new Set(['an', 'auf', 'in', 'über', 'unter', 'vor', 'hinter', 'neben', 'zwischen']);
  // edat öbeği (cümle yoksa): hâl ağırlıkları cinsiyete göre (der'de Akk değerli: den; die / das'ta Dat / Gen)
  const AO_OBEK = { D: ['mit'], A: ['ohne', 'für'], G: ['wegen'] };
  const AO_AGIRLIK = { der: { D: 0.4, A: 0.4, G: 0.2 }, die: { D: 0.6, A: 0.2, G: 0.2 }, das: { D: 0.5, A: 0.2, G: 0.3 } };
  const aoTemiz = w => w.replace(/^[„“"'(]+|[.,!?;:“"”')…]+$/g, '');
  // kelimenin cümlelerinde belirli artikelli tekil geçiş: { de, tr, i (artikelin sırası), form, kasus ('D', 'NA' …) }; cümlede tek geçiş
  function artObCumleler(n) {
    const u = uniteSatz(n.id);
    const ks = (NSAETZE[n.id] || []).map(x => ({ de: x.de, tr: x.tr })).concat((n.bsp || []).map(de => ({ de, tr: '' })), u ? [u] : []);
    const out = [], gor = new Set();
    ks.forEach(x => {
      if (!x.de || gor.has(x.de)) return;
      gor.add(x.de);
      const tk = x.de.split(/\s+/);
      if (tk.length > 18) return;
      const bul = [];
      tk.forEach((w, i) => {
        const f = aoTemiz(w).toLowerCase();
        if (!AO_BICIM[f] || /^ein/.test(f) || w !== aoTemiz(w)) return;   // yalnız belirli artikel, bitişik noktalama yok
        let j = i + 1;   // artikel + (bir sıfat) + isim
        if (tk[j] && /^[a-zäöü]+(e|en|er|es|em)$/.test(tk[j])) j++;
        const nw = tk[j] && aoTemiz(tk[j]);
        if (!nw) return;
        const ks2 = ['N', 'A', 'D', 'G'].filter(k => AO_DEF[n.art][k] === f && G.np(n, k, { det: 'def' })[1] === nw);
        if (!ks2.length) return;   // çoğul ya da başka isim
        // 5.12 (denetim d9): n-Deklination isimde ekli biçim çoğulla aynı (den Gedanken / die Gedanken): boşlukta tekil mi çoğul mu belli olmaz
        if (n.weak && nw !== n.lemma) return;
        const onceki = i > 0 ? aoTemiz(tk[i - 1]).toLowerCase() : '';
        let kas = ks2;
        if (AO_PREP_K[onceki]) kas = ks2.filter(k => k === AO_PREP_K[onceki]);
        else if (AO_WECHSEL.has(onceki)) kas = ks2.filter(k => k === 'A' || k === 'D');
        if (kas.length) bul.push({ i, form: f, kasus: kas.join('') });
      });
      if (bul.length === 1) out.push(Object.assign({ de: x.de, tr: x.tr || '' }, bul[0]));
    });
    return out;
  }
  function frageArtOb(n) {
    const ks = artObCumleler(n);   // cümle geçmişi kxSec (30 günde ≤ 2); kalmadıysa edat öbeği
    let x = null;
    if (ks.length && Math.random() < 0.6) x = kxSec(n.id, ks);
    let soru, cozum, ziel, kasus, prep = null, kontext = null, tr = '';
    if (x) {
      const tk = x.de.split(/\s+/);
      ziel = x.form; kasus = x.kasus; kontext = x.de; tr = x.tr;
      const onceki = x.i > 0 ? aoTemiz(tk[x.i - 1]).toLowerCase() : '';
      if (AO_PREP_K[onceki] || AO_WECHSEL.has(onceki)) prep = onceki;
      soru = tk.map((w, i) => i === x.i ? '\u0001' : w).join(' ');
      cozum = tk.map((w, i) => i === x.i ? '\u0002' : w).join(' ');
      if (x.i === 0) ziel = ziel[0].toUpperCase() + ziel.slice(1);
    } else {
      const ag = AO_AGIRLIK[n.art], r = Math.random();
      kasus = r < ag.D ? 'D' : r < ag.D + ag.A ? 'A' : 'G';
      const p = pick(AO_OBEK[kasus]), np = G.np(n, kasus, { det: 'def' });
      prep = p; ziel = np[0];
      soru = `${p} \u0001 ${np[1]}`; cozum = `${p} \u0002 ${np[1]}`;
    }
    const kasusAd = kasus.split('').map(k => AO_KASUS[k]).join('/');
    const halSatir = kasus.split('').map(k => `<b>${AO_KASUS[k]}</b>: der → ${AO_DEF.der[k]} · die → ${AO_DEF.die[k]} · das → ${AO_DEF.das[k]}`).join('<br>');
    return {
      // soruda isimler renklendirilmez (deHTML artikeli ele verir)
      modus: 'art', ziel, kontext, input: true, placeholder: 'z. B. dem', aoKasus: kasusAd,
      html: `<div class="tur"><span>artikel · öbek içinde</span></div>
        ${tr ? `<div class="soluk">${esc(tr)}</div>` : ''}
        <div class="soru de ao-soru">${esc(soru).replace('\u0001', '<span class="bosluk">_____</span>')}</div>
        <div class="chips"><span class="chip vurgu">${esc(n.lemma)} · ${esc(kurzTr(n.tr))}</span></div>
        <div class="soluk ao-ipucu">Boşluğa <b>belirli artikeli</b> çekimiyle yaz: der · die · das · den · dem · des</div>`,
      pruef: inp => artObPruef(n, inp, ziel, kasus),
      loesungHTML: () => deHTML(cozum).replace('\u0002', `<span class="art art-${n.art}">${esc(ziel)}</span>`),
      erkl: () => [`<span class="ao-hal">${prep ? `<b>${esc(prep)}</b> + ` : ''}${halSatir}</span>`],
      frageText: `${soru.replace('\u0001', '___')} [${kasusAd}]`,
    };
  }
  function artObPruef(n, inp, ziel, kasus) {
    const u = (G.norm(inp).toLowerCase().split(' ').filter(Boolean)[0] || '').replace(/[.,!?]/g, '');
    const z = ziel.toLowerCase(), g = n.art, ks = kasus.split('');
    const base = { ziel, diff: G.pruefen(inp, ziel).diff, tip: 'flas' };
    if (u === z) return Object.assign(base, { urteil: 'richtig', tags: [], artOb: { dogru: true, kasus, verilen: u } });
    const cift = AO_BICIM[u] || [], halOk = cift.some(c => c.startsWith(g) && ks.includes(c.slice(-1)));
    // sorulan hâlde başka bir cinsiyetin biçimi (dişil isme Nom/Akk'de der = eril Nom; die-isme Dat'ta dem) → cinsiyet (artikel) hatası,
    // hâl değil (7.11 log: die Geduld ← der, fast + a3 almıştı). Yalnız doğru cinsiyetin başka hâli (der-isme Akk'ta dem) 'hâl'.
    const baskaCins = cift.some(c => !c.startsWith(g) && ks.includes(c.slice(-1)));
    const cinsOk = !baskaCins && cift.some(c => c.startsWith(g));
    if (cinsOk) {
      const tags = [];
      if (!halOk) tags.push('hâl');
      if (/^ein/.test(u)) tags.push('belirli artikel');
      return Object.assign(base, { urteil: 'fast', tags, artOb: { dogru: true, fastEt: tags, kasus, verilen: u } });
    }
    return Object.assign(base, { urteil: 'falsch', tags: [u ? `artikel ${u} → ${z}` : 'artikel eksik'], artOb: { dogru: false, kasus, verilen: u } });
  }
  // Kern.notVer + artOb: flaş notu (cinsiyet → artikel hafızası); hâl / belirli artikel yanlışında ergebnis fast (artikel notu 3 kalır);
  // artOb'da Bilmiyorum / boş → artikel 1 (anlam hafızası değil)
  function notVerF(s) {
    if (s && s.bicim === 'artOb' && ['bos', 'goster', 'bilmiyorum'].includes(s.tip)) {
      const n = Kern.notVer({ bicim: 'artOb', tip: 'flas', dogru: false, etiketler: [] });
      return Object.assign({}, n, { m: null, ergebnis: 'falsch', etiketler: (n.etiketler || []).concat('bilmiyorum') });
    }
    const n = Kern.notVer(s);
    if (s && s.bicim === 'artOb' && s.tip === 'flas' && s.dogru && (s.fastEt || []).length && n.ergebnis === 'richtig')
      return Object.assign({}, n, { ergebnis: 'fast', etiketler: s.fastEt.concat((n.etiketler || []).filter(x => !s.fastEt.includes(x))) });
    // 8.11: isimde umlaut / çekim / hâl hatasıyla birlikte yanlış artikel panelde ve log'da kayboluyordu (Kern.notVer bu dallarda artikeli yazmıyor):
    // etiket eklenir (artikel hafızası notu Kern'in işi)
    const a = s && s.artikel;
    if (a && a.sinandi && !a.dogru && n.ergebnis && n.ergebnis !== 'richtig' && !(n.etiketler || []).some(x => /^artikel (eksik|\S+ → )/.test(x)))
      return Object.assign({}, n, { etiketler: (n.etiketler || []).concat(a.eksik || !a.verilen ? 'artikel eksik' : `artikel ${a.verilen} → ${a.dogrusu}`) });
    return n;
  }

  // ---------- artikel mini seti: yanlışta aynı kuraldan 3 isim (turda bir set) ----------
  // Kural önce, isim sonra (kelime-3 §3.4): Diskussion yanlış → Situation, Information, Region (hepsi -ion → die); bileşikte son parça
  // (Vorurteil → das Urteil, …). Kuralsız isimde (Geduld, Rezept) set yok. Bildiği isimler önce, sonra listeden sık olanlar.
  // Kuyruk girdisi { id, neden: 'artset', at, b: 0, bicim: 'artikel', deneme: 3, kural } (deneme 3: Kern.oturumIsle yanlışta yeniden sormaz);
  // hafızaya yan kuralla yazar (yalnız vadeliyse ya da R < 0,9; görmediği isim yazılmaz).
  // aynı artikel kuralından örnek isimler (artikel mini seti, kural kartı): kural sonek (-ion → die) ya da bileşikte son parça;
  // kuralsız / istisna isimde null. Bildiği isimler önce, sonra listeden sık olanlar → { kural, kopfK, r, ornek: [isim] }
  function kuralOrnekleri(n, adet, filtre) {
    const kopfK = n.kopf && n.kopf[1] === n.art, r = !kopfK && n.regel && n.regel[1] === n.art ? n.regel : null;
    if (!kopfK && !r) return null;
    const uy = kopfK ? x => x.lemma === n.kopf[0] || (x.kopf && x.kopf[0] === n.kopf[0])
      : x => x.lemma.toLowerCase().endsWith(r[0]) && !(x.kopf && x.kopf[1] !== n.art);
    // 15.11: askıdaki ve (korunmayan) nadir isimler örnek / mini set olmaz
    const ad = NL.filter(x => x.id !== n.id && !x.plOnly && !x.skip && x.art === n.art && uy(x) && gueltig(x.id + ':x') && (!filtre || filtre(x.id)) && !(S.items[x.id] && Kern.askidaMi && Kern.askidaMi(S.items[x.id])) && !(x.nadir && !x.koru));
    const bilir = x => !!(S.items[x.id] && (S.items[x.id].art || S.items[x.id].m));
    const ornek = shuffle(ad.filter(bilir)).concat(shuffle(ad.filter(x => !bilir(x)).sort((a, b) => (b.frek || 0) - (a.frek || 0) || b.tier - a.tier).slice(0, 8))).slice(0, adet);
    return { kural: kopfK ? `son parça: ${n.kopf[0]}` : `-${r[0]}`, kopfK, r, ornek };
  }
  // ---------- artikel kural kartı (15.11, E11): artikeli çok karışan isim (Kern sel.kuralKart: art.lapses ≥ 5) → kural + kanca + aynı kuraldan 3 örnek ----------
  // 5.12 (Tuna: "gösteriyor, hemen sonra soruyor"): kart artık sorudan ÖNCE değil; artikel önce kartsız sorulur (gerçek sınav) ve yalnız
  // YANLIŞSA cevaptan sonra kart gelir (cevapIsle: ot.kartSonra), ardından soru yok. (19.11–5.12: 48/48 kartın sorusu 0 ara soruyla, 46'sı
  // doğru ve hepsi hafızaya a3 yazıldı; kartlı isimlerin artikeli kartsız hiç sınanmamıştı.) ≥ 3 sn açık (KURAL_KART_MS); isim başına
  // günde bir (gs4().kk). Log: art;<id>;…;neu;notiz bicim:kuralKart.
  const KURAL_KART_MS = 3000;
  function frageKuralKart(id) {
    const n = byId[id]; if (!n) return null;
    const ko = n.plOnly ? null : kuralOrnekleri(n, 3);
    const A = x => `<span class="art art-${x}">${x}</span>`;
    let kural;
    if (ko && ko.kopfK) kural = `<div class="kural"><b>Bileşik isim: son parça belirler.</b> ${A(n.art)} ${esc(n.kopf[0])} → ${A(n.art)} ${esc(n.lemma)}</div>`;
    else if (ko) kural = `<div class="kural"><b>-${esc(ko.r[0])}</b> ile bitenler ${HEP_EK.has(ko.r[0]) && ko.r[2] >= 100 ? 'hep' : 'çoğunlukla'} ${A(n.art)} <span class="soluk">(listede ${ko.r[3]} isim, %${ko.r[2]})</span></div>`;
    else kural = regelHTML(n) || artTanitNot(n) || `<div class="kural">Kural yok: ${A(n.art)} ${esc(n.lemma)} <span class="soluk">(${ART_RENK[n.art] || ''})</span>; artikeliyle birlikte ezberle.</div>`;
    const ornek = ko && ko.ornek.length ? `<div class="kk-ornek"><div class="ts-et">aynı kural</div><div class="chips">${ko.ornek.map(x => `<span class="chip">${artHTML(x)}</span>`).join('')}</div></div>` : '';
    const a = n.plOnly ? 'pl' : n.art;
    const q = { typ: 'tanit', id, kisa: true, kuralKart: true, kural: ko ? ko.kural : '', ornekIds: ko ? ko.ornek.map(x => x.id) : [], start: now(), kilit: true, kilitT0: now(), kilitMs: KURAL_KART_MS };
    return Object.assign(q, {
      html: `<div class="q-ust kural-kart"><div class="tur"><span class="yeni">artikel kuralı</span><span>bu ismin artikeli sık karışıyor · kurala bir bak (bugün yeniden sormayacağım)</span></div>
        <div class="art-band art-${a}">${n.plOnly ? 'die · çoğul' : n.art}</div>
        <div class="tanit-bas"><span class="kelime">${artHTML(n)}</span>${sesBtn(label(id))}<span class="tr">${esc(kurzTr(n.tr))}</span></div>
        ${kural}${ornek}${kancaHTML(id)}</div>
        <div class="q-alt">${devamKilitli(q, 'act', 'tanit-devam')}</div>`,
    });
  }
  function kuralKartGoster(id) {
    const ot = session.ot, gs = gs4(), kk = gs.kk = gs.kk || [];
    if (!ot || !byId[id] || kk.includes(id)) return false;
    const kq = frageKuralKart(id); if (!kq) return false;
    kk.push(id); aktuell = kq; render(kq);
    return true;
  }
  function artSetKur(q, ergebnis) {
    const ot = session.ot, n = byId[q.id];
    if (!ot || !n || ot.artSet || ergebnis !== 'falsch' || session.modus === 'aksam' || ot.klavyesiz) return false;
    if (!(q.bicim === 'artikel' || q.bicim === 'artOb') || (q.sel && q.sel.neden === 'artset')) return false;
    const adet = Math.min(3, (ot.boy || 12) - (ot.adim || 0));
    if (adet < 2) return false;
    // 5.12 (doğrulama): "göster → sor": bu turda sorulan, anlamı / artikeli bugün cevaplanan (sonuç paneli artikeli gösterdi), bugün
    // tanıtılan, hatırlatma ya da kural kartı gösterilen isim mini sete girmez
    const g4 = Kern.gun4(now()), gor = new Set((ot.gecmis || []).map(x => x.id)), kkL = gs4().kk || [];
    const taze = id => { const it = S.items[id]; return !(gor.has(id) || kkL.includes(id) || (it && ((it.m && it.m.gun === g4) || (it.art && it.art.gun === g4) || it.rtGun === g4 || (it.tanit && Kern.gun4(it.tanit) === g4)))); };
    const ko = kuralOrnekleri(n, adet, id => (!ot.filtre || ot.filtre(id)) && taze(id));
    if (!ko) return false;
    const sec = ko.ornek, kural = ko.kural;
    if (sec.length < 2) return false;
    sec.forEach((x, i) => ot.kuyruk.push({ id: x.id, neden: 'artset', at: (ot.adim || 0) + i, b: 0, bicim: 'artikel', deneme: 3, kural }));
    ot.artSet = true;
    return true;
  }
  // ---------- ayırt etme (ayir, sözleşme S3): sık karıştırdığın iki kelime ----------
  // Türkçe anlam gösterilir, iki Almanca düğme (isim artikelli); cevaptan sonra doğrusu okunur. Sistem notlar, öğe hafızasına yazmaz;
  // turda en çok 1 (uygulama kuyruğa koyar, Kern seçmez), günde en çok AYIR_GUN; aynı çift 2 gün içinde yeniden gelmez.
  // Çiftler: ayirCiftleri() → [{ a, b, n, k: 'a~b' }] (karışma sayısına göre). S ajanının karismaTablosu() varsa onu kullanır,
  // yoksa log'daki yanlış üretim cevaplarından: cevap başka bir öğenin lemmasına eşit ya da çok yakın (hedefin yazım hatası değil).
  // 14.11 (D5, D8): günde en çok 1; aynı çift haftada en çok 1 (AYIR_ARA gün); yalnız gerçek karışma (en az 2 kez karıştırılmış çift)
  const AYIR_GUN = 1, AYIR_ARA = 7, AYIR_N = 2, AYIR_MODI = new Set(['wort', 'prod', 'abr', 'erk', 'bed', 'nsatz', 'satz', 'luecke']);
  let _ayirIdx = null, _ayirC = null;
  function ayirIdx() {
    if (_ayirIdx) return _ayirIdx;
    const m = new Map(), ek = (k, id) => { k = String(k || '').toLowerCase().trim(); if (k.length >= 3 && !m.has(k)) m.set(k, id); };
    NL.forEach(n => { if (!n.skip) ek(n.lemma, n.id); });
    VERBEN.forEach(v => { ek(v.anz.replace('sich(D)', 'sich').replace(/^sich /, ''), v.id); ek(v.inf, v.id); });
    WOERTER.forEach(w => ek(w.de.replace(/ ….*$/, ''), w.id));
    const kova = new Map();
    m.forEach((id, k) => { const b = k.slice(0, 1); if (!kova.has(b)) kova.set(b, []); kova.get(b).push(k); });
    return (_ayirIdx = { m, kova });
  }
  const ayirAnahtar = id => { const k = kind(id); return (k === 'n' ? byId[id].lemma : k === 'v' ? vById[id].anz.replace('sich(D)', 'sich').replace(/^sich /, '') : wById[id].de.replace(/ ….*$/, '')).toLowerCase(); };
  function ayirCiftleri() {
    const n0 = S.log.length + '|' + ((S.log[S.log.length - 1] || {}).zeit || '');   // log 3000'de kırpılınca uzunluk sabit kalır: son satırın zamanı da anahtar
    if (_ayirC && _ayirC.n === n0) return _ayirC.l;
    const say = new Map();
    const ekle = (a, b, c) => {
      if (!a || !b || a === b || !gueltig(a + ':x') || !gueltig(b + ':x') || kind(a) === 'p' || kind(b) === 'p') return;
      if (kurzTr(trOf(a)) === kurzTr(trOf(b)) || synOf(a).includes(b)) return;   // aynı anlam: ayırt edilemez
      const k = a < b ? a + '~' + b : b + '~' + a;
      say.set(k, (say.get(k) || 0) + (c || 1));
    };
    if (typeof karismaTablosu === 'function') {
      // tablo iki yönlü: her çift bir kez (a < b), gerçek karışma sayısıyla (6.11 denetim: iki kez sayılınca n ≥ 2 süzgeci hep geçiyordu)
      try { const t = karismaTablosu() || {}, kc = (_karisma && _karisma.say) || {}; Object.keys(t).forEach(a => (t[a] || []).forEach(b => { if (a < b) ekle(a, b, (kc[a] || {})[b] || 1); })); } catch (e) { console.warn('karismaTablosu', e); }
    } else {
      const { m, kova } = ayirIdx();
      S.log.forEach(e => {
        if (!(e.ergebnis === 'falsch' || e.ergebnis === 'fast') || !AYIR_MODI.has(e.modus) || !e.antwort) return;
        const id = itemOf(e.id || '');
        if (!gueltig(id + ':x')) return;
        const u = G.norm(String(e.antwort)).toLowerCase().replace(/^(der|die|das)\s+/, '').replace(/^sich\s+/, '').replace(/\s+(a|d|akk|dat)$/, '').replace(/\s+(a|d)\s+/g, ' ').trim();
        if (u.length < 3) return;
        const hk = ayirAnahtar(id);
        if (u === hk) return;
        let j = m.get(u);
        if (!j && u.length >= 5) {
          let en = 9;
          (kova.get(u[0]) || []).forEach(k => { if (Math.abs(k.length - u.length) > 1) return; const d = Kern.lev(u, k); if (d < en) { en = d; j = m.get(k); } });
          if (en > (u.length >= 9 ? 2 : 1) || (j && Kern.lev(u, hk) <= en)) j = null;   // hedefin yazım hatası: karışma değil
        }
        if (j && j !== id) ekle(id, j);
      });
    }
    // tek seferlik karışma yalnız biçimce yakın çiftte (Antrag ~ Vertrag); uzak tek seferlikler gürültü (über ~ übertreiben)
    const l = [...say.entries()].map(([k, n]) => { const [a, b] = k.split('~'); return { a, b, n, k }; })
      .filter(x => x.n >= 2 || (kind(x.a) === kind(x.b) && Kern.lev(ayirAnahtar(x.a), ayirAnahtar(x.b)) <= 3)).sort((x, y) => y.n - x.n);
    _ayirC = { n: n0, l };
    return l;
  }
  // tur içinde bir kez (adım 4 … boy − 2): bildiği iki kelimeden oluşan, son 2 günde sorulmamış en sık karışan çift kuyruğa
  function ayirKoy(ot) {
    ot.ayirVar = true;
    const gs = gs4();
    if ((gs.ayir || 0) >= AYIR_GUN) return false;
    const sinir = tag(now() - AYIR_ARA * DAY), son = {};
    for (let i = S.log.length - 1; i >= 0 && i >= S.log.length - 3000; i--) { const e = S.log[i]; if (e.modus === 'ayir' && e.zeit >= sinir) { const [a, b] = String(e.id).split('~'); son[a < b ? a + '~' + b : b + '~' + a] = 1; } }
    // 5.12 (doğrulama): bu turda sorulan, bugün kartı gösterilen / tanıtılan öğe ayır sorusuna girmez ("göster → sor")
    const g4 = Kern.gun4(now()), gor = new Set((ot.gecmis || []).map(x => x.id));
    const bilir = id => !!(S.items[id] && !Kern.askidaMi(S.items[id]) && (S.items[id].tanit || S.items[id].a1 || (S.items[id].m && S.items[id].m.S))
      && !gor.has(id) && S.items[id].rtGun !== g4 && !(S.items[id].tanit && Kern.gun4(S.items[id].tanit) === g4));
    const c = ayirCiftleri().find(p => p.n >= AYIR_N && !son[p.k] && bilir(p.a) && bilir(p.b) && (!ot.filtre || (ot.filtre(p.a) && ot.filtre(p.b))));
    if (!c) return false;
    const [hedef, diger] = Math.random() < 0.5 ? [c.a, c.b] : [c.b, c.a];
    ot.kuyruk.push({ id: hedef, neden: 'ayir', at: ot.adim || 0, b: 0, bicim: 'ayir', deneme: 3, diger });
    gs.ayir = (gs.ayir || 0) + 1;
    return true;
  }
  const ayirSoyle = id => kind(id) === 'v' ? vById[id].anz.replace('sich(D)', 'sich') : label(id);
  function frageAyir(id, diger) {
    if (!diger || !gueltig(diger + ':x') || diger === id) return null;
    const ids = Math.random() < 0.5 ? [id, diger] : [diger, id];
    const satir = x => `<div class="ay-satir">${deItemHTML(x)} ${sesBtn(ayirSoyle(x))} <span class="soluk">= ${esc(kurzTr(trOf(x)))}</span></div>`;
    return {
      ayir: { ids, ok: ids.indexOf(id), diger }, modus: 'ayir', ziel: label(id), frageText: kurzTr(trOf(id)),
      html: `<div class="tur"><span>ayırt et · hangisi?</span></div>
        <div class="soru">${esc(kurzTr(trOf(id)))}</div>
        <div class="soluk">Bu iki kelimeyi karıştırıyorsun: hangisi bu anlamda?</div>`,
      loesungHTML: () => `<div class="ay-cozum">${satir(id)}${satir(diger)}</div>`,
      erkl: () => [],
    };
  }
  function ayirWahl(i) {
    const q = aktuell;
    if (!q || !q.ayir || q.done || now() < (q.freiAb || 0)) return;
    q.done = true;
    clearTimers();
    const ok = i === q.ayir.ok, secilen = q.ayir.ids[i], rt = now() - q.start;
    q.antwort = label(secilen); q.sek = Math.round(rt / 1000);
    q.sonuc = { bicim: 'ayir', tip: ok ? 'dogru' : 'yanlis', sure: rt, ayir: { ids: [q.id, q.ayir.diger] }, etiketler: [] };
    q.not = { bicim: 'ayir', m: null, a: null, k: null, ergebnis: ok ? 'richtig' : 'falsch', etiketler: [] };
    kart.querySelectorAll('.ay-btn').forEach((b, j) => { b.disabled = true; if (j === q.ayir.ok) b.classList.add('dogru'); else if (j === i) b.classList.add('yanlis'); });
    if (sesAcik()) sprich(ayirSoyle(q.id));
    fxCevap(ok ? 'richtig' : 'falsch');
    panelGoster(sonucPanel(q, q.not, ok ? { kisa: true } : { secilen: label(secilen) }));
    if (ok) otoGec(q, ilerle);
  }
  // ayir log satırı (hafizaYaz'dan): modus ayir, id <hedef>~<diğer>, not:- (hafızaya yazılmaz); çok hızlı (< 0,4 sn) sayılmaz
  function ayirLog(q, sonuc, opt) {
    const ids = (sonuc.ayir && sonuc.ayir.ids) || [q.id], ergebnis = sonuc.tip === 'dogru' ? 'richtig' : 'falsch';
    const sayilmadi = sonuc.sure != null && sonuc.sure < 400;
    const n = ['basamak:B1', 'bicim:ayir', 'not:-', 'R:-', 'S:-'];
    if (opt && opt.ek) n.push(opt.ek);
    if (q.sek != null) n.push(`sek:${q.sek}`);
    if (sayilmadi) n.push('sayılmadı');
    if (!opt || opt.log !== false) logEintrag({ modus: 'ayir', id: ids.join('~'), item: ids.map(x => label(x)).join(' ~ '), frage: q.frageText || '', antwort: q.antwort || '', ergebnis, loesung: q.ziel || '', notiz: n.join(' | ') });
    const not = { bicim: 'ayir', m: null, a: null, k: null, ergebnis, etiketler: sayilmadi ? ['sayılmadı'] : [] };
    return { not, out: { yazildi: false }, ergebnis, kopf: n.slice(0, 5).join(' | '), sayilmadi };
  }
  // ---------- Tanıtım kartı (yeni parti) ----------
  // tanıtımda: ünite listesindeki kitap cümlesi (Türkçesiyle) ya da kendi çeviri cümlesi; ses düğmesi
  const _uSatz = {};
  function uniteSatz(id) {
    if (id in _uSatz) return _uSatz[id];
    let r = null;
    for (const U of UNITEN) { const it = U.items.find(x => x.bsp && uMainId(x) === id); if (it) { r = { de: it.bsp, tr: it.bspTr }; break; } }
    return (_uSatz[id] = r);
  }
  const sesBtn = de => `<button class="btn mini ses-mini" data-sprich="${esc(de)}" type="button" aria-label="Dinle">🔊</button>`;
  function tanitCumle(id) {
    const u = uniteSatz(id); if (u) return u;
    const k = kind(id), own = (k === 'v' ? SAETZE[id] : NSAETZE[id]) || [];
    if (own[0]) return { de: own[0].de, tr: own[0].tr };
    const bsp = (k === 'v' ? vById[id].bsp : k === 'n' ? byId[id].bsp : wById[id].bsp) || [];
    return bsp[0] ? { de: bsp[0], tr: '' } : null;
  }
  // girdi ve odak yok: artikel bandı, lemma + çoğul, tek cümle + Türkçesi, kural çipi; fiilde kalıp (+A) ve Perfekt,
  // düzensiz fiilde 3 form (formGesehen); varsa kanca. Devam + küçük "Biliyorum · yarın sor" (5.12: ertesi gün ön testle; ön testi
  // bilemediği kelimenin tanıtımında yok: opts.yoklamaDan, 19.11 — az önce sorulup bilinemedi).
  // kisa: uzun süredir görülmeyen öğe (R < 0,35) ya da yarım öğe: hatırlatma
  function frageTanit(id, opts) {
    opts = opts || {};
    const k = kind(id), cumle = tanitCumle(id);
    let kopf, chips = '', formlar = '';
    if (k === 'n') {
      const n = byId[id], a = n.plOnly ? 'pl' : n.art;
      kopf = `<div class="art-band art-${a}">${n.plOnly ? 'die · çoğul' : n.art}</div>
        <div class="tanit-bas"><span class="kelime">${artHTML(n)}</span>${sesBtn(label(id))}<span class="tr">${esc(n.tr)}</span></div>
        <div class="soluk">${n.plOnly ? 'yalnız çoğul' : n.plf ? 'Çoğul: die ' + esc(n.plf) : 'çoğulu yok'}</div>`;
      chips = regelHTML(n) || artTanitNot(n) || '<div class="kural">Kural yok: artikeli kelimeyle birlikte ezberle (kanca yardımcı olur).</div>';
      if (n.weak) chips += `<div class="kural"><b>n-Deklination:</b> den / dem / des ${esc(G.np(n, 'A', { det: 'def' })[1])}</div>`;
    } else if (k === 'v') {
      const v = vById[id];
      kopf = `<div class="tanit-bas"><span class="kelime">${esc(v.anz)}</span>${sesBtn(v.anz.replace('sich(D)', 'sich'))}<span class="tr">${esc(v.tr)}</span></div>`;
      chips = `<div class="chips">${v.obj.length ? `<span class="chip vurgu">${esc(G.objMuster(v))}</span>` : ''}${v.refl ? `<span class="chip">dönüşlü: sich${v.refl === 'D' ? ' (mir / dir)' : ' (mich / dich)'}</span>` : ''}<span class="chip">Perfekt: ${esc(v.aux)} ${v.refl ? 'sich ' : ''}${esc(v.p2s)}</span></div>`;
      if (v.obj.some(o => o.p)) chips += `<div class="soluk">${hallerTR(v)}</div>`;
      if (v.stark) {
        formlar = `<div class="soluk tanit-formen">${formen(v).map(f => `${esc(f.et)}: er ${esc(f.soll)}`).join(' · ')}</div>`;
        (S.formGesehen = S.formGesehen || {})[id] = tag();
        const bs = v.base; S.kok = S.kok || {}; if (v.frmDrill && !S.kok[bs]) S.kok[bs] = { ornek: id, yeni: 1 };
      }
      const kz = kalipZeile(id, 1); if (kz) chips += `<div class="soluk">${kz}</div>`;
    } else {
      const w = wById[id];
      kopf = `<div class="tanit-bas"><span class="kelime">${esc(w.de)}</span>${sesBtn(w.de)}<span class="tr">${esc(w.tr)}</span></div><div class="soluk">${esc(KL_TR[w.kl] || '')}</div>`;
    }
    const satz = cumle ? `<div class="tanit-satz">${deHTML(cumle.de)} ${sesBtn(cumle.de)}${cumle.tr ? `<div class="soluk">${esc(cumle.tr)}</div>` : ''}</div>` : '';
    // tam çekim tablosu "çekim" düğmesinin arkasında (ilk bakışta yalnız Perfekt / 3 form)
    const cekim = k === 'v' ? `<details class="daha"><summary>çekim</summary>${cekimTablo(vById[id])}</details>` : '';
    // S6: kart en az 4 sn (hatırlatma 2,5 sn) ve kelimenin sesi bitene dek açık kalır (kilit render'da kurulur: tanitKilit)
    const q = { typ: 'tanit', id, kisa: !!opts.kisa, yoklamaDan: !!opts.yoklamaDan, start: now(), kilit: true, kilitT0: now(), kilitMs: opts.kisa ? TANIT_KISA_MS : TANIT_MIN_MS };
    return Object.assign(q, {
      html: `<div class="q-ust"><div class="tur"><span class="yeni">${opts.kisa ? 'hatırlatma' : 'yeni kelime'}</span><span>${opts.hatirlat ? 'kısa bir bakış · bu turda sormuyorum (en erken akşam tekrarında ya da yarın)' : opts.kisa ? 'kısa bir bakış · bu turda sormayacağım' : S.einst.ilkSoru === 'yarin' ? 'tanış · bugün sormayacağım, ilk sorusu yarın' : 'tanış · bu turda sormayacağım'}</span></div>
        ${kopf}${chips}${formlar}${satz}${cekim}${kancaHTML(id)}</div>
        <div class="q-alt">${devamKilitli(q, 'act', 'tanit-devam')}${opts.kisa || opts.yoklamaDan ? '' : '<div class="alt-sira" style="justify-content:center"><button class="btn mini bilmiyorum" data-act="tanit-sor" type="button" title="Kartı gördüğün gün sormak ölçmez: yarın tanıtımsız sorarım; bilirsen yeni kelime hakkından düşmez">Biliyorum · yarın sor</button></div>'}</div>`,
    });
  }
  // tam çekim: Präsens (6 kişi), Präteritum, Perfekt; dönüşlüde zamirle
  function cekimTablo(v) {
    const pr = G.praesensForms(v), pt = v.ptForm ? G.praeteritumForms(v.ptForm) : null, pre = v.pre ? ' ' + v.pre : '';
    const rk = v.refl === 'D' ? 'rD' : 'rA';
    const z = (i, pk) => v.refl ? ' ' + G.PERS[pk][rk] : '';
    const sat = [['ich', 0, 'ich'], ['du', 1, 'du'], ['er / sie / es', 2, 'er'], ['wir', 3, 'wir'], ['ihr', 4, 'ihr'], ['sie / Sie', 5, 'sie_pl']];
    return `<table class="cekim-tablo"><tbody>${sat.map(([l, i, pk]) => `<tr><td>${l}</td><td>${esc(pr[i] + z(i, pk) + pre)}</td>${pt ? `<td>${esc(pt[i] + z(i, pk) + pre)}</td>` : ''}</tr>`).join('')}
      <tr><td>Perfekt</td><td colspan="2">er ${esc(v.aux)}${v.refl ? ' sich' : ''} ${esc(v.p2s || v.p2 || '')}</td></tr></tbody></table><div class="soluk">sütunlar: Präsens${pt ? ' · Präteritum' : ''}</div>`;
  }
  // yoklama: tanıtım göstermeden TR→DE yazma ("Bunu belki biliyorsun"); bilmiyorum yok, Göster var.
  // 19.11: ön test her yeni kelimede (Kern.yoklamaAday); A1 / uluslararası kelime yalnız Türkçesiyle, diğerleri Türkçe cümleyle (varsa)
  function frageYoklama(id, kaynak) {
    let sade = 'cumle'; try { if (tierOf(id) === 1 || uluslararasi(id)) sade = true; } catch (e) { /* bilinmeyen öğe */ }
    const q = frageYaz(id, false, sade);
    q.html = q.html.replace(/<div class="tur">[\s\S]*?<\/div>/, '<div class="tur"><span class="yeni">yoklama</span><span>Bunu belki biliyorsun · Almancası?</span></div>');
    return Object.assign(q, { id, yoklama: true, yoklamaKaynak: kaynak, bicim: 'yoklama', b: 2, typ: Kern.eskiTur(id, 'yoklama'), ipucuLv: 2 });
  }

  function ndekTabelle(n) {
    const f = k => G.np(n, k, { det: 'def' }).join(' ');
    const kopf = n.weak ? `<b>n-Deklination:</b> Nominativ dışında her hâlde <b>-${esc(G.np(n, 'A', { det: 'def' })[1].slice(n.lemma.length))}</b>${/ns$/.test(n.gen || '') ? ', Genitiv\'de ayrıca -s' : ''}`
      : '<b>Dikkat:</b> n-Deklination <b>değil</b>, Akk / Dat ek almaz';
    return `<div class="kural">${kopf}</div><div class="formlar">
      <div><span class="et">Nominativ</span>${esc(f('N'))}</div><div><span class="et">Akkusativ</span>${esc(f('A'))}</div>
      <div><span class="et">Dativ</span>${esc(f('D'))}</div><div><span class="et">Genitiv</span>${esc(f('G'))}</div>
      ${n.plf ? `<div><span class="et">Plural</span>die ${esc(n.plf)}</div>` : ''}</div>`;
  }

  function reflTabelle(v) {
    const pr = G.praesensForms(v);
    const k = v.refl === 'D' ? 'rD' : 'rA';
    const es = v.refl === 'D' ? ' es' : '';
    const pre = v.pre ? ' ' + v.pre : '';
    const zeilen = [['ich', 0, 'ich'], ['du', 1, 'du'], ['er / sie', 2, 'er'], ['wir', 3, 'wir'], ['ihr', 4, 'ihr'], ['sie / Sie', 5, 'sie_pl']]
      .map(([l, i, pk]) => `<div><span class="et">${l}</span>${esc(pr[i] + es + ' ' + G.PERS[pk][k] + pre)}</div>`).join('');
    return `<div class="kural"><b>Dönüşlü (${v.refl === 'D' ? 'Dativ: mir / dir' : 'Akkusativ: mich / dich'})</b>${v.refl === 'D' ? ' · Akk nesne: es / den Film …' : ''} · Perfekt: <b>hat sich ${esc(v.p2)}</b></div>
      <div class="formlar">${zeilen}</div>`;
  }

  // ---------- Üretim (yazarak) ----------
  // İpucu dönüşümü (6.11): tr = Türkçe karşılık · trcumle = Türkçe cümle + Almanca cümlede boşluk · decumle = Almanca örnek cümlede boşluk + kısa anlam.
  // Aynı öğe art arda aynı türü almaz (S.ipTur, cevapta yazılır); log notiz ipucu-tür:<tür>. Cevap her türde sözlük biçimi (isim artikelli tekil,
  // fiil mastar + edat + hâl), bu yüzden yalnız boşluktaki biçimi sözlük biçimi olan cümleler; cümle 30 günde ≤ 2 (kxSec).
  const IPUCU_TUR = ['tr', 'trcumle', 'decumle'];
  const ART_RE = /^(der|die|das|den|dem|des|ein|eine|einen|einem|einer|eines|kein\w*|mein\w*|dein\w*|sein\w*|ihr\w*|unser\w*|eur\w*|dies\w*|jede\w*|jene\w*|welch\w*)$/i;
  const KAYNAS = { im: 'in', ins: 'in', am: 'an', ans: 'an', zum: 'zu', zur: 'zu', vom: 'von', beim: 'bei', aufs: 'auf' };
  const _temizK = t => t.replace(/^[„“"(]+|[.,!?;:“"”)…]+$/g, '');
  let _sifat = null;
  const sifatMi = w => {
    _sifat = _sifat || new Set(WOERTER.filter(x => x.kl === 'adj').map(x => x.de.toLowerCase()).concat(Object.keys(ADJ_TR).map(x => x.toLowerCase())));
    const kok = w.toLowerCase().replace(/(e|en|em|er|es)$/, '');
    return _sifat.has(kok) || _sifat.has(kok + 'e') || (/h$/.test(kok) && _sifat.has(kok.slice(0, -1) + 'ch')) || (/[lr]$/.test(kok) && _sifat.has(kok.slice(0, -1) + 'e' + kok.slice(-1)));   // hohes → hoch, dunkle → dunkel, teure → teuer
  };
  // boşluklu cümle; cevabı ele veren parçalar gizli (isimde öndeki artikel / iyelik + sıfat eki, kaynaşmış edat açılır; fiilde edat)
  const yazBosluk = (id, de) => { const x = yazBosluk0(id, de); return x ? x.text : null; };
  // { text, art }: art = boşluktan önce gizlenen belirleyici (isim: der / einer / im …; pruefWort "cümledeki hâli" için), yoksa null
  function yazBosluk0(id, de) {
    const l = wortLuecke(id, de);
    if (!l || l.n !== 1) return null;
    let artGizli = null;
    const k = kind(id), a = l.answer.toLowerCase();
    if (!(k === 'n' ? l.answer === byId[id].lemma && !byId[id].plOnly : k === 'v' ? a === vById[id].inf.toLowerCase() : a === wById[id].de.toLowerCase())) return null;
    const toks = l.text.split(' '), i = toks.findIndex(t => t.includes('_____'));
    const gizle = (j, yeni) => { toks[j] = toks[j].replace(_temizK(toks[j]), yeni); };
    if (k === 'n') {
      let j = i - 1;
      // sıfat eki de artikeli ele verir (hohes Fieber): artikelden sonra her ekli küçük kelime, artikelsizse yalnız bilinen sıfat
      const ekli = j >= 0 && /^[a-zäöüß]+(e|en|em|er|es)$/.test(_temizK(toks[j]));
      const sifat = ekli && ((j >= 1 && (ART_RE.test(_temizK(toks[j - 1])) || KAYNAS[_temizK(toks[j - 1]).toLowerCase()])) || sifatMi(_temizK(toks[j])));
      if (sifat) { gizle(j, _temizK(toks[j]).replace(/(e|en|em|er|es)$/, '…')); j--; }
      const c = j >= 0 ? _temizK(toks[j]) : '';
      if (ART_RE.test(c)) { artGizli = c; gizle(j, '…'); }
      else if (KAYNAS[c.toLowerCase()]) { artGizli = c; const e = KAYNAS[c.toLowerCase()]; gizle(j, (/^[A-ZÄÖÜ]/.test(c) ? e[0].toUpperCase() + e.slice(1) : e) + ' …'); }
    } else if (k === 'v') {
      const ps = new Set(vById[id].obj.filter(o => o.p).map(o => o.p.toLowerCase()));
      toks.forEach((t, j) => { const lc = _temizK(t).toLowerCase(); if (j !== i && (ps.has(lc) || (KAYNAS[lc] && ps.has(KAYNAS[lc])))) gizle(j, '…'); });
    }
    return { text: toks.join(' '), art: artGizli };
  }
  // boşluklu cümlede cevap kelimesi başka yerde açıkça geçiyorsa (… oder sogar mehrere Wohnungen; warme Luft) ipucu cümlesi olmaz (6.11 denetim)
  const lemmaGorunur = (id, text) => { const l = String(lemmaOf(id) || '').replace(/^sich\s+/, '').split(/\s+/)[0]; if (!l || l.length < 3) return false; const k = l.toLowerCase().slice(0, Math.max(3, l.length - 2)); return String(text).toLowerCase().split(/[^\p{L}]+/u).some(w => w.length >= 3 && w.startsWith(k)); };
  // sade 'cumle' (19.11, ön test): Türkçe cümle + boşluklu Almanca cümle varsa onunla (Türkçe karşılık tek başına belirsiz olabilir:
  // "alın" die Stirn / almak), yoksa yalnız Türkçe; harf ipucu yok
  function yazIpucu(id, sade) {
    if (sade && sade !== 'cumle') return { tur: 'tr', sade: true };
    const son = (S.ipTur || {})[id], m = kxSay(id), p = satzPool(id);
    // Türkçesiz örnek: fiilde yalnız Goethe örneği (okuma metninde aynı biçim başka anlam olabilir: scheinen), en çok 16 kelime
    const deUygun = x => x.de.split(/\s+/).length <= 16 && (kind(id) !== 'v' || x.quelle === 'Goethe-Wortliste');
    // 5.12 (denetim: "Wir _____ uns, dass …" → wundern, edat cümlede yokken "edat" yanlışı): edatlı fiilde yalnız edatı içeren (gizlenen) cümle
    const edatli = kind(id) === 'v' && vById[id].obj.some(o => o.p);
    const aday = tur => (tur === 'trcumle' ? p.own.filter(x => x.tr) : p.extra.filter(deUygun)).filter(x => kxSerbest(m, x.de))
      .map(x => { const yb = yazBosluk0(id, x.de); return { de: x.de, tr: x.tr, quelle: x.quelle, capraz: x.capraz, text: yb && yb.text, artGizli: yb && yb.art }; }).filter(o => o.text && !lemmaGorunur(id, o.text) && (!edatli || /…/.test(o.text)));
    if (sade) { const x = kxSec(id, aday('trcumle'), null, m); return x ? Object.assign({ tur: 'trcumle', anlam: kurzTr(maskTr(trOf(id), lemmaOf(id))) }, x) : { tur: 'tr', sade: true }; }
    const i0 = IPUCU_TUR.indexOf(son);
    for (const tur of IPUCU_TUR.slice(i0 + 1).concat(IPUCU_TUR.slice(0, i0 + 1))) {
      if (tur === son) continue;
      if (tur === 'tr') return { tur };
      const x = kxSec(id, aday(tur), null, m);
      if (x) return Object.assign({ tur, anlam: kurzTr(maskTr(trOf(id), lemmaOf(id))) }, x);
    }
    return { tur: 'tr' };
  }
  // cümleli ipucu: Türkçe cümle ya da kısa anlam + boşluklu Almanca cümle; yönerge
  const ipCumleHTML = (ip, yonerge) => `${ip.tur === 'trcumle' ? `<div class="soluk">${esc(ip.tr)}</div>` : `<div class="soluk">aranan: <b>${esc(ip.anlam)}</b>${ip.quelle && ip.quelle !== 'kalip' ? ' · ' + esc(ip.quelle) : ''}</div>`}
        <div class="soru">${deHTML(ip.text).replace(/_____/g, '<span class="bosluk">_____</span>')}<span class="alt">${yonerge}</span></div>`;
  const ipAlan = (ip, tr) => ip.tur === 'tr' ? { ipucuTur: ip.sade ? null : 'tr', frageText: tr } : { ipucuTur: ip.tur, kontext: ip.de, frageText: `${tr} | ${ip.text}` };
  const IP_KOPF = { tr: 'Türkçe → Almanca', trcumle: 'cümledeki boşluk · sözlük biçimi', decumle: 'örnek cümlede boşluk · sözlük biçimi' };
  function frageWort(n, lv, ip) {
    ip = ip || { tur: 'tr' };
    const syn = synOf(n.id);
    // 4.12: "Anlamdaşı var · başı: X…" kalktı (harf gösteriyor, ipucusuz sayılıyordu); anlamdaşı yazarsa synTreffer yeniden sorar
    return Object.assign({
      html: `<div class="tur"><span>kelime · ${IP_KOPF[ip.tur]}</span></div>
        ${ip.tur === 'tr' ? `<div class="soru">${esc(maskTr(n.tr, n.lemma))}<span class="alt">Artikeliyle yaz${n.plOnly ? ' (çoğul isim)' : ''}: der / die / das + isim</span></div>` : ipCumleHTML(ip, 'Boşluktaki ismi artikeliyle, tekil yaz: der / die / das + isim (cümledeki hâli de olur: den …)')}${lv === 0 ? ipGizliYer() : ''}`,
      ipGizli: lv === 0 ? basHarfHTML(n.lemma) : null,
      syn: inp => synTreffer(syn, inp),
      ziel: (n.plOnly ? 'die ' : n.art + ' ') + n.lemma, input: true, placeholder: 'z. B. der Bahnhof',
      pruef: inp => pruefWort(n, inp, ip.text ? { cumle: ip.text, artGizli: ip.artGizli } : null),
      loesungHTML: () => `${artHTML(n)}${n.plf && !n.plOnly ? ` <span class="soluk">· Pl. die ${esc(n.plf)}</span>` : ''}${ip.de ? `<div class="soluk">${deHTML(ip.de)}</div>` : ''}`,
      erkl: () => [regelHTML(n)].concat((n.bsp || []).slice(0, 1).map(b => 'Örnek: ' + deHTML(b))).filter(Boolean),
    }, ipAlan(ip, n.tr));
  }
  // isim: kelime (yazım hoşgörüsüyle) ve artikel ayrı değerlendirilir → kelime ✓ artikel ✗ = m3 / a1 (fast)
  function pruefWort(n, inp, ctx) {
    const art = n.plOnly ? 'die' : n.art, ziel = art + ' ' + n.lemma;
    let t = G.norm(inp).split(' ').filter(Boolean);
    let ekTag = null;
    // 8.11: bitişik artikel (dasVorurteil, telefonda sık) → boşluk eksik: küçük hata, kelime yanlış değil
    if (t.length === 1) { const m = /^(der|die|das)([A-ZÄÖÜ].*)$/.exec(t[0]); if (m) { t = [m[1], m[2]]; ekTag = 'boşluk eksik'; } }
    // belirsiz artikel (ein Vorurteil): kelime doğru, belirli artikel yok → artikelsiz gibi (fast, 'artikel eksik')
    const belirsiz = t.length > 1 && /^(ein|eine|einen|einem|einer|eines|kein|keine)$/i.test(t[0]);
    let artIn = t.length > 1 && /^(der|die|das)$/i.test(t[0]) ? t[0].toLowerCase() : null, artVerilen = artIn, artNot = null, artYazim = false, ayir = false;
    // 4.12 (Tuna: cümle bağlamında "denr Hafen" yazdı → "kelime yanlış"; akkusativ gerekiyor sandı): artikel yerinde çekimli belirli artikel
    // (den / dem / des) ya da artikel yazım hatası (denr) kelimeyi yanlış yapmaz. den → der (tekil eril); dem / des → der ya da das (cinsiyet
    // kanıtlanmaz: artikel eksik gibi); yazım hatasında lev 1 içindeki artikellerin cinsiyeti tek ise o verilmiş sayılır (küçük hata).
    if (!artIn && !belirsiz && t.length > 1) {
      const w = t[0].toLowerCase(), ART = { den: ['der'], dem: ['der', 'das'], des: ['der', 'das'], der: ['der'], die: ['die'], das: ['das'] };
      const cekimli = !!ART[w];
      const ad = cekimli ? ART[w] : w.length >= 3 && w.length <= 4 && w[0] === 'd' ? [...new Set(Object.keys(ART).filter(a => Kern.lev(w, a) === 1).flatMap(a => ART[a]))] : [];
      if (ad.length) {
        ayir = true; artVerilen = t[0];
        if (ad.length === 1) { artIn = ad[0]; artYazim = !cekimli; artNot = cekimli ? `cümledeki hâli (${w}) · sözlük biçimi ${art} ${n.lemma}` : `artikel yazımı (${t[0]})`; }
        else artNot = `çekimli artikel (${w}): cinsiyeti göstermez · sözlük biçimi ${art} ${n.lemma}`;
      }
    }
    const kelime = artIn || belirsiz || ayir ? t.slice(1).join(' ') : t.join(' ');
    let r = G.pruefen(kelime, n.lemma, n.alt || [], { lemma: true });
    const ganz = G.pruefen(inp, ziel);
    // 5.12: -mann isminin -leute çoğulu (der Feuerwehrleute ← der Feuerwehrmann): kelime biliniyor, tekil istenmişti
    if (r.tip === 'yanlis' && /mann$/.test(n.lemma) && aeEsit(kelime, n.lemma.replace(/mann$/, 'leute'))) r = Object.assign({}, r, { tip: 'cekim', tags: [`çoğul yazdın: tekil ${art} ${n.lemma}`] });
    // doğru isim, yanlış biçim (der Schmerzen → der Schmerz): G.pruefen lemma 'cekim' → fast (m2), artikel ayrıca değerlendirilir
    if (r.tip === 'yanlis') return { urteil: 'falsch', tip: 'yanlis', tags: ['kelime yanlış'], diff: ganz.diff, ziel };
    // doğru çoğul (die Vorurteile): Almancası doğru, yalnız tekil istenmişti → çekim (fast); die çoğulun artikeli, cinsiyet sınanmadı
    const cogul = !n.plOnly && n.plf && artIn === 'die' && r.tip !== 'dogru' && aeEsit(kelime, n.plf) && !aeEsit(n.plf, n.lemma);
    if (cogul) r = Object.assign({}, r, { tip: 'cekim', tags: [`çoğul yazdın: tekil ${art} ${n.lemma}`] });
    // isim küçük harfle (die toleranz): her modülde küçük hata, seviye atlatmaz (8.11 tutarlılık)
    if (r.tip === 'dogru' && /^[a-zäöü]/.test(kelime) && /^[A-ZÄÖÜ]/.test(n.lemma)) r = Object.assign({}, r, { tip: 'yazim', tags: ['büyük harf'] });
    if (ekTag && r.tip === 'dogru') r = Object.assign({}, r, { tip: 'yazim', tags: [ekTag] });
    if (artYazim && artIn === art && r.tip === 'dogru') r = Object.assign({}, r, { tip: 'yazim', tags: [artNot] });
    else if (artNot) r = Object.assign({}, r, { tags: (r.tags || []).concat(artNot) });
    let artikel = n.plOnly || cogul ? null : { sinandi: true, dogru: artIn === art, verilen: artVerilen, dogrusu: art, eksik: !artIn };
    // 5.12 (denetim): cümleli soruda (a) boşluktan önce artikel yeri yokken ("Viele _____") artikelsiz cevap artikel hatası değil;
    // (b) cümlede gizlenen belirleyicinin aynısı yazıldıysa ("in … _____" → der Technologie) cümledeki hâlidir: cinsiyet sınanmadı
    if (artikel && !artikel.dogru && ctx && ctx.cumle) {
      const on = String(ctx.cumle).split(/_{3,}/)[0].trim().split(/\s+/).pop() || '';
      const yeriVar = /…/.test(on) || /^(…|\.\.\.)$/.test(on);
      const ilk = (t.length > 1 ? t[0] : '').toLowerCase();
      if (!artVerilen && !belirsiz && !yeriVar) artikel = null;
      else if (ctx.artGizli && ilk && ilk === String(ctx.artGizli).toLowerCase() && /^(der|den|dem|des)$/.test(ilk)) {
        artikel = null;
        r = Object.assign({}, r, { tags: (r.tags || []).filter(x => x !== artNot).concat(`bilgi: cümledeki hâli (${ilk}) · sözlük biçimi ${art} ${n.lemma}`) });
      }
    }
    // 5.12 doğrulama: yalnız çoğul isimde (die Eltern) çoğula uymayan artikel (das / dem / des; cümlesiz soruda der) küçük hata
    // (artikel hafızası tutulmaz; den / cümlede der çoğulun hâl biçimi)
    const plArt = n.plOnly && t.length > 1 ? t[0].toLowerCase() : '';
    const plYanlis = /^(das|dem|des)$/.test(plArt) || (plArt === 'der' && !(ctx && ctx.cumle));
    if (plYanlis) r = Object.assign({}, r, { tags: (r.tags || []).concat(`artikel ${plArt} → die`) });
    const artOk = (!artikel || artikel.dogru) && !plYanlis;
    return { urteil: r.tip === 'dogru' && artOk ? 'richtig' : 'fast', tip: r.tip, artikel, tags: r.tags.filter(x => x !== 'groß/klein' || r.tip !== 'dogru'), diff: ganz.diff, ziel };
  }

  function frageProd(w, lv, ip) {
    ip = ip || { tur: 'tr' };
    const syn = synOf(w.id);
    return Object.assign({
      syn: inp => synTreffer(syn, inp),
      html: `<div class="tur"><span>${esc(KL_TR[w.kl])} · ${IP_KOPF[ip.tur]}</span></div>
        ${ip.tur === 'tr' ? `<div class="soru">${esc(maskTr(w.tr, w.de))}</div>` : ipCumleHTML(ip, 'Boşluktaki kelimeyi yalın (eksiz) yaz')}
        ${lv === 0 ? ipGizliYer() : ''}`,
      ipGizli: lv === 0 ? basHarfHTML(w.de) : null,
      ziel: w.de, input: true, placeholder: 'Almanca kelime',
      // 4.12: Türkçesi edatı söylüyorsa ("(von + D: -den)") kelime + edat da doğru (abhängig von, enttäuscht von: falsch sayılıyordu)
      pruef: inp => {
        // 5.12: araya virgül / üç nokta (zwar, aber ← zwar … aber) ve ayrı yazım (genau so ← genauso) hata değil
        let x = String(inp || '').replace(/[,;]|\.{2,}|…/g, ' ').replace(/\s+/g, ' ').trim();
        if (!/\s/.test(w.de.trim()) && /\s/.test(x) && x.replace(/\s+/g, '').toLowerCase() === w.de.trim().toLowerCase()) x = w.de.trim();
        return G.pruefen(x, w.de, [w.de.replace(/ … /g, ' ').replace(/…/g, '')].concat((String(w.tr).match(/\((\p{L}+) \+ [ADG]\b/gu) || []).map(m => w.de + ' ' + m.slice(1).split(' ')[0])), { lemma: true });
      },
      loesungHTML: () => `<b>${esc(w.de)}</b>${ip.de ? `<div class="soluk">${deHTML(ip.de)}</div>` : ''}`,
      erkl: () => (w.bsp || []).slice(0, 1).map(b => 'Örnek: ' + deHTML(b)),
    }, ipAlan(ip, w.tr));
  }

  function frageAbr(v, lv, ip) {
    ip = ip || { tur: 'tr' };
    const preps = v.obj.filter(o => o.p);
    const syn = synOf(v.id);
    const yon = preps.length ? 'Edatla birlikte yaz, ardından hâli: <b>A</b> (Akk) ya da <b>D</b> (Dat). Örnek: sich freuen auf A' : v.refl ? 'Gerekiyorsa sich ile yaz.' : '';
    return Object.assign({
      syn: inp => synTreffer(syn, inp),
      html: `<div class="tur"><span>fiil · ${IP_KOPF[ip.tur]}</span></div>
        ${ip.tur === 'tr' ? `<div class="soru">${esc(maskTr(v.tr, v.inf + ' ' + (G.praesensForms(v)[2] || '') + ' ' + (v.ptForm || '') + ' ' + (v.p2 || '')))}${yon ? `<span class="alt">${yon}</span>` : ''}</div>`
          : ipCumleHTML(ip, 'Boşluktaki fiili mastarıyla yaz' + (preps.length ? ' (gizli edatla): ' + yon.replace(/^Edatla birlikte yaz, /, '') : v.refl ? '; gerekiyorsa sich ile.' : '.'))}
        ${lv === 0 ? ipGizliYer() : ''}`,
      ipGizli: lv === 0 ? basHarfHTML(v.inf || v.anz) : null,
      ziel: v.anz + (v.obj.length ? ' (' + G.objMuster(v) + ')' : ''), input: true,
      placeholder: preps.length ? 'z. B. warten auf A' : 'Almanca fiil',
      pruef: inp => pruefAbr(v, inp, false, ip.text ? { cumle: ip.text } : null),
      loesungHTML: () => `<b>${esc(v.anz)}</b>${v.obj.length ? ` <span class="chip vurgu">${esc(objGoster(v))}</span>` : ''}${ip.de ? `<div class="soluk">${deHTML(ip.de)}</div>` : ''}`,
      erkl: () => [(v.refl === 'D' ? 'Dativ dönüşlü: <b>mir / dir / sich</b>' : v.refl ? 'Dönüşlü fiil: <b>mich / dich / sich / uns / euch</b>' : ''), hallerTR(v)].concat(v.bsp && v.bsp[0] ? ['Örnek: ' + deHTML(v.bsp[0])] : [], [kalipZeile(v.id)]).filter(Boolean),
    }, ipAlan(ip, v.tr));
  }
  // ---------- kalıp (sözleşme S3, edatlı fiil b 2): Türkçe kalıp cümlesi → fiil + edat + hâl ----------
  // "Hediye için sana teşekkür ederim." → sich bedanken bei D für A. Cümle quellen/kaliplar.txt'ten (yoksa çeviri cümlesi), fiilin edatı
  // Almancasında geçen ve Türkçesi olan; yoksa yalnız Türkçe anlam. Kontrol yazma sorusunun aynısı (pruefAbr: edat / hâl / sich / mastar).
  const KL_KAYNASIK = { am: 'an', ans: 'an', im: 'in', ins: 'in', zum: 'zu', zur: 'zu', vom: 'von', beim: 'bei', aufs: 'auf', fürs: 'für', übers: 'über' };
  function kalipCumleler(v) {
    const preps = v.obj.filter(o => o.p).map(o => o.p);
    const edatVar = de => String(de).toLowerCase().split(/[^a-zäöüß]+/).some(w => preps.includes(w) || preps.includes(KL_KAYNASIK[w]));
    const seen = new Set();
    return kalipListe(v.id, 99, 0).concat(SAETZE[v.id] || []).filter(x => x && x.de && x.tr && !seen.has(x.de) && seen.add(x.de) && edatVar(x.de));
  }
  function frageKalip(v) {
    const preps = v.obj.filter(o => o.p);
    if (!preps.length) return null;
    const ks = kalipCumleler(v), x = ks.length ? kxSec(v.id, ks) : null;   // 30 günde ≤ 2 (kxSec); kalmadıysa çeviri cümlesi / anlam
    const anlam = maskTr(v.tr, v.inf + ' ' + (G.praesensForms(v)[2] || '') + ' ' + (v.ptForm || '') + ' ' + (v.p2 || ''));
    const syn = synOf(v.id);
    return {
      syn: inp => synTreffer(syn, inp),
      html: `<div class="tur"><span>kalıp · fiil + edat + hâl</span></div>
        <div class="soru">${esc(x ? x.tr : anlam)}<span class="alt">${x ? 'Cümleyi çevirme, yalnız kalıbı yaz' : 'Fiil kalıbını yaz'}: fiil + edat (+ sich). Örnek: sich freuen auf + Akk · hâl isteğe bağlı</span></div>
        ${x ? `<div class="chips"><span class="chip">fiil: ${esc(kurzTr(anlam))}</span></div>` : ''}`,
      ziel: v.anz + ' (' + G.objMuster(v) + ')', input: true, placeholder: 'z. B. sich bedanken bei D für A', kontext: x ? x.de : undefined, ipucuLv: 2,
      pruef: inp => pruefAbr(v, inp, true),
      // kalıp cümlesi (yanlışta panelin örnek cümlesiyle aynıysa bir kez)
      loesungHTML: () => `<b>${esc(v.anz)}</b> <span class="chip vurgu">${esc(objGoster(v))}</span>${x && !((tanitCumle(v.id) || {}).de === x.de) ? `<div>${deHTML(x.de)} ${sesBtn(x.de)}</div>` : ''}`,
      erkl: () => [hallerTR(v), v.refl === 'D' ? 'Dativ dönüşlü: <b>mir / dir / sich</b>' : v.refl ? 'Dönüşlü fiil: <b>mich / dich / sich / uns / euch</b>' : ''].filter(Boolean),
      frageText: x ? `${x.tr} | ${v.tr}` : v.tr,
    };
  }
  // Başka bir anlamdaşı yazdıysa: yanlış sayılmaz, tekrar denetilir
  function synTreffer(ids, inp) {
    const u = G.norm(inp.replace(/\+/g, ' ')).toLowerCase().replace(/\s+(a|akk|d|dat)$/g, '').replace(/\s+(a|d)\s+/g, ' ');
    for (const id of ids) {
      const k = kind(id);
      const w = k === 'v' ? vById[id].anz.replace('sich(D)', 'sich') : label(id);
      const bare = k === 'n' ? byId[id].lemma : w;
      if (u === w.toLowerCase() || u === bare.toLowerCase() || u === w.replace(/^sich /, '').toLowerCase()) return w;
    }
    return null;
  }

  // 5.12 (denetim: "resmî kurum" → das Amt, "sinirlenmek" → sich ärgern über, "ilaç" → die Medizin düz yanlış sayılıyordu): yakın anlamlı
  // kelimeler daten/anlamdas.js'te (elle; window.ANLAMDAS = [['Behörde', 'Amt'], …], sözlük biçimi: artikelsiz, sich / edatsız).
  // Aranan yerine gruptaki başka kelime (yazım / umlaut / çekim hoşgörüsüyle) yazılırsa yanlış sayılmaz: "tekrar dene"; yine
  // bulunamazsa küçük hata 'eş anlamlı' (not 2). anlamdasBul → eşleşen kelime (gösterim için) | null
  let _anl = null, _anlZ = null;
  const anK = x => String(x || '').toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').replace(/[^a-z\s]/g, ' ').replace(/\s+/g, ' ').trim();
  // 1.1.2027 (22 denetçi + 17 doğrulayıcı): öğe başına, YÖNLÜ liste daten/anlamdas_oge.js → window.ANLAMDAS_OGE = { id: { g: [güçlü], z: [zayıf] } }
  // (çok anlamlı kelimeler grupları birbirine bağlamasın: ausmachen hem ausschalten hem vereinbaren). Öğenin zayıf dediği kelime grup
  // güçlü dese de zayıftır; grup listeleri (ANLAMDAS / ANLAMDAS_ZAYIF) eklenir.
  function anlamdasOf(id, zayif) {
    const temel = anlamdasGrup(id, zayif), o = (window.ANLAMDAS_OGE || {})[id];
    if (!o) return temel;
    const var_ = (l, x) => (l || []).some(y => anK(y) === anK(x)), out = [];
    (zayif ? (o.z || []).concat(temel.filter(x => !var_(o.g, x))) : (o.g || []).concat(temel.filter(x => !var_(o.z, x)))).forEach(x => { if (x && !var_(out, x)) out.push(x); });
    return out;
  }
  function anlamdasGrup(id, zayif) {
    if (zayif) {
      if (!_anlZ) { _anlZ = new Map(); (window.ANLAMDAS_ZAYIF || []).forEach(g => (g || []).forEach(w => { const k = anK(w), m = _anlZ.get(k) || _anlZ.set(k, []).get(k); g.forEach(x => { if (anK(x) !== k && !m.includes(x)) m.push(x); }); })); }
      let l0 = ''; try { l0 = String(lemmaOf(id) || ''); } catch (e) { return []; }
      return _anlZ.get(anK(l0.replace(/^sich(\(D\))?\s+/, ''))) || [];
    }
    if (!_anl) {
      _anl = new Map();
      (window.ANLAMDAS || []).forEach(g => (g || []).forEach(w => { const k = anK(w), m = _anl.get(k) || _anl.set(k, []).get(k); g.forEach(x => { if (anK(x) !== k && !m.includes(x)) m.push(x); }); }));
      Object.keys(ES_CIFT).forEach(a => ES_CIFT[a].forEach(b => { [[a, b], [b, a]].forEach(([x, y]) => { const m = _anl.get(anK(x)) || _anl.set(anK(x), []).get(anK(x)); if (!m.includes(y)) m.push(y); }); }));
    }
    let lem = ''; try { lem = String(lemmaOf(id) || ''); } catch (e) { return []; }
    return _anl.get(anK(lem.replace(/^sich(\(D\))?\s+/, '').replace(/…/g, ' '))) || [];
  }
  function anlamdasBul(id, inp, zayif) {
    const liste = anlamdasOf(id, zayif); if (!liste.length) return null;
    const tok = G.norm(String(inp || '').replace(/\+/g, ' ')).replace(/[.,!?;:„“"()…]/g, ' ').split(/\s+/).filter(Boolean);
    const cek = tok.filter(w => !/^(der|die|das|den|dem|des|ein|eine|einen|einem|einer|eines|sich|a|d|akk|dat)$/i.test(w) && !EDATLAR.includes(w.toLowerCase()));
    const aday = [...new Set([cek.join(' '), tok.join(' ')].filter(Boolean))];
    const hedef = String(lemmaOf(id) || '').replace(/^sich(\(D\))?\s+/, '');
    for (const c of aday) for (const x of liste) {
      if (anK(c) === anK(x)) return x;
      if (/\s/.test(c) || /\s/.test(x)) continue;
      // hedefin kendi biçimi / yazım hatası anlamdaş sayılmaz (önce kendi kontrolü)
      const kh = G.kelimeSinifi(c, hedef); if (kh && kh !== 'karisma') continue;
      const k = G.kelimeSinifi(c, x);
      // yazım hoşgörüsü dar: tek harf, ya da baş ve son harf tutuyorsa (Gesparach → Gespräch; beschaffen ≠ schaffen)
      if (k === 'yazim' && !(G.yazimUzak(c, x) === 1 || (c[0].toLowerCase() === x[0].toLowerCase() && c.slice(-1) === x.slice(-1)))) continue;
      if (k && k !== 'karisma') return x;
    }
    return null;
  }
  // anlamdaş "tekrar dene" hangi sorularda: tek kelime / kalıp yazma, ön test, cümlede boşluk (tam cümle, kök, artikel, metin değil)
  const ANL_BICIM = new Set(['yaz0', 'yaz', 'yoklama', 'kalip', 'bos0', 'bos']);
  function synBul(q, input) {
    if (!q || q.voll || q.artFrage || q.modus === 'stamm' || !q.id) return null;
    let x = null;
    try { x = (q.syn && q.syn(input)) || null; } catch (e) { x = null; }
    if (x || !ANL_BICIM.has(q.bicimSor || q.bicim) || !gueltig(q.id + ':x')) return x;
    try { x = anlamdasBul(q.id, input); } catch (e) { x = null; }
    if (!x && /^bos/.test(q.bicimSor || q.bicim || '') && esAnlamli(input, q.id)) x = String(input).trim();
    // 1.1.2027: boşluğa cümlenin kabul edilen alternatifindeki BAŞKA kelime yazıldı (Der Kurs _____ nächste Woche: beginnt ← startet)
    if (!x && q.bosBaska) { try { x = q.bosBaska(input); } catch (e) { x = null; } }
    // zayıf çift (Erde / Welt): tekrar dene hakkı var, küçük hataya çevrilmez (q.synZayif)
    if (!x) { try { x = anlamdasBul(q.id, input, true); } catch (e) { x = null; } if (x) q.synZayif = true; }
    else q.synZayif = false;
    return x;
  }

  // kalıp sorusunda tam cümle yazıldıysa (12.11, Tuna kalıp yerine cümleyi çeviriyordu): cümleden fiil + edat (+ sich) çıkarılır.
  // Fiilin çekimli / mastar / Partizip biçimi bulunmazsa null (normal kontrol). Ayrılabilen fiilde sondaki önek (melde … an) edat sayılmaz;
  // edattan hemen sonraki zamir (auf mich) dönüşlü zamir sayılmaz; gereken edatlar cümlede varsa öbür edatlar (am Wochenende) yok sayılır.
  const KL_REFL = new Set(['mich', 'dich', 'sich', 'uns', 'euch', 'mir', 'dir']);
  function kalipCumledenCikar(v, inp) {
    const ham = String(inp || '').replace(/[.,!?;:„“"()]/g, ' ').split(/\s+/).filter(Boolean);
    if (ham.length < 3) return null;
    const k = w => w.toLowerCase();
    const formlar = new Set([v.inf, v.base, v.p2, v.ptForm].filter(Boolean).map(k));
    try { G.praesensForms(v).forEach(f => formlar.add(k(f))); } catch (e) { /* eksik fiil */ }
    try { const pt = String(v.pt3 || '').split('/')[0].trim().split(/\s+/)[0]; if (pt) G.praeteritumForms(pt).forEach(f => formlar.add(k(f))); } catch (e) { /* */ }
    if (v.pre) [...formlar].forEach(f => { if (!f.startsWith(v.pre)) formlar.add(k(v.pre + f)); });
    const fi = ham.findIndex(w => formlar.has(k(w)));
    if (fi < 0) return null;
    // cümle mi (kalıp yazımı değil): noktalama, baştaki özne zamiri, ≥ 5 kelime ya da fiil çekimli (mastar değil)
    const cumle = /[.!?]\s*$/.test(String(inp).trim()) || /^(ich|du|er|sie|es|wir|ihr|man)$/i.test(ham[0]) || ham.length >= 5 || ![v.inf, v.base].map(x => k(x || '')).includes(k(ham[fi]));
    if (!cumle) return null;
    let kel = ham.slice();
    // ayrılabilen fiilin sondaki öneki (Ich melde mich für den Kurs an): edat değil
    if (v.pre && !k(ham[fi]).startsWith(v.pre) && k(kel[kel.length - 1]) === v.pre) kel = kel.slice(0, -1);
    const preps = v.obj.filter(o => o.p).map(o => o.p);
    const bul = kel.map((w, i) => ({ w: k(w), i })).map(x => ({ p: KL_KAYNASIK[x.w] || x.w, i: x.i })).filter(x => EDATLAR.includes(x.p));
    const edat = preps.every(p => bul.some(x => x.p === p)) ? preps : [...new Set(bul.map(x => x.p))];
    const sich = kel.some((w, i) => KL_REFL.has(k(w)) && !(i > 0 && EDATLAR.includes(KL_KAYNASIK[k(kel[i - 1])] || k(kel[i - 1]))));
    return [sich ? 'sich' : '', v.inf].concat(edat).filter(Boolean).join(' ');
  }
  // fiil (§4.2): hâl (A/D) yanlış → m2 · edat ya da sich yanlış / eksik → m1 · mastar eki eksik → m3 (+0,7) · yazım → m3 (+0,7)
  // kalip: kalıp sorusu (tam cümle yazıldıysa kalıp cümleden çıkarılır, etiket 'tam cümle')
  // ctx.cumle (5.12, denetim): cümleli yazma sorusunda dönüşlü zamir cümlede basılıysa (Wir _____ uns …) sich eksikliği, edat cümlede
  // gizlenmemişse (… yok: zu + mastar yapısı) edat eksikliği hata değil; yanlış edat / fazla sich yine hata
  function pruefAbr(v, inp, kalip, ctx) {
    if (kalip) {
      const r0 = pruefAbr(v, inp);
      // kalıp tanındıysa (doğru ya da hâl / yazım / mastar küçük hatası) ya da hâl yazıldıysa (bei D, + Akk) cümle değil
      if (r0.urteil !== 'falsch' || /(^|\s|\+)(a|akk|akkusativ|d|dat|dativ)\.?(\s|$)/i.test(String(inp || '')) || /\+/.test(String(inp || ''))) return r0;
      const tam = String(inp || '').trim().split(/\s+/).length >= 3 && kalipCumledenCikar(v, inp);
      if (!tam) return r0;
      const r = pruefAbr(v, tam);
      if (r.urteil === 'falsch' && r.tip === 'yanlis') return r0;   // cümleden kalıp çıkmadı: ilk karar
      return Object.assign({}, r, { tags: (r.tags || []).concat('tam cümle') });
    }
    const preps = v.obj.filter(o => o.p), zPrep = new Set(preps.map(p => p.p));
    const toks = G.norm(inp.replace(/\+/g, ' ')).split(' ').filter(Boolean);
    const kas = {}, out = [];
    toks.forEach((t, i) => {
      if (/^(a|akk|akkusativ|d|dat|dativ)\.?$/i.test(t) && i > 0 && EDATLAR.includes(toks[i - 1].toLowerCase())) kas[toks[i - 1].toLowerCase()] = t[0].toUpperCase();
      // edatsız nesne hâli (untersuchen Akk, verschreiben D A): panelde gösterilen doğrusu bunu içeriyor, yazan yanlış almasın (8.11)
      else if (i > 0 && /^\(?(a|akk|akkusativ|d|dat|dativ)\)?[.,]?$/i.test(t)) return;
      else out.push(t);
    });
    const ziel = v.anz.replace('sich(D)', 'sich');
    const ganz = G.pruefen(out.join(' '), ziel);
    const r = G.pruefen(out.join(' '), ziel, [], { lemma: true });
    let tip = r.tip, tags = r.tip === 'yanlis' ? [] : r.tags.slice();
    if (tip === 'yanlis') {
      // tanı: fiilin kendisi doğru mu (sich ve edatlar çıkarılınca)?
      const ZT = ziel.split(' '), coreZ = ZT.filter(w => w !== 'sich' && !zPrep.has(w)), coreZl = coreZ.map(w => w.toLowerCase());
      const coreU = out.filter(w => !/^sich$/i.test(w) && !(EDATLAR.includes(w.toLowerCase()) && !coreZl.includes(w.toLowerCase())));
      const cr = G.pruefen(coreU.join(' '), coreZ.join(' '), [], { lemma: true });
      const sonU = (coreU[coreU.length - 1] || '').toLowerCase(), sonZ = (coreZ[coreZ.length - 1] || '').toLowerCase();
      const mastar = cr.tip === 'yanlis' && coreU.length === coreZ.length && sonU.length >= 3 && (sonU + 'n' === sonZ || sonU + 'en' === sonZ);
      if (cr.tip !== 'yanlis' || mastar) {
        const uPrep = out.map(w => w.toLowerCase()).filter(w => EDATLAR.includes(w) && !coreZl.includes(w));
        const sichU = out.some(w => /^sich$/i.test(w)), sichZ = ZT.includes('sich');
        const cm = ctx && ctx.cumle ? String(ctx.cumle).toLowerCase() : '', cmT = cm.split(/[^a-zäöüß…]+/).filter(Boolean);
        const sichBasili = !!cm && cmT.some(w => KL_REFL.has(w)), edatGizli = !cm || cmT.includes('…');
        const eksikEdat = preps.some(p => !uPrep.includes(p.p)), yanlisEdat = uPrep.some(p => !zPrep.has(p));
        const edatSerbest = eksikEdat && !yanlisEdat && !edatGizli, sichSerbest = sichZ && !sichU && sichBasili;
        if (cm && (edatSerbest || !eksikEdat) && !yanlisEdat && (sichSerbest || sichU === sichZ) && (edatSerbest || sichSerbest)) {
          tip = mastar ? 'mastar' : cr.tip; tags = mastar ? [] : cr.tags.slice();
          tags.push('bilgi: sözlük biçimi ' + ziel);
        }
        else if (preps.some(p => !uPrep.includes(p.p)) || uPrep.some(p => !zPrep.has(p))) { tip = 'edat'; tags = [`edat: ${preps.map(p => p.p + ' + ' + (p.k === 'A' ? 'Akk' : 'Dat')).join(', ') || 'edatsız'}`]; }
        else if (sichU !== sichZ) { tip = 'donuslu'; tags = [sichZ ? 'sich eksik' : 'sich fazla']; }
        else if (mastar) { tip = 'mastar'; tags = []; }
        else { tip = cr.tip; tags = cr.tags.slice(); }
      }
    }
    // mastar eki eksik (warte auf ← warten auf): G.pruefen lemma 5.11'den beri 'cekim' veriyor; sözleşme mastar (m3, +0,7)
    if (tip === 'cekim') {
      const ZT = ziel.split(' '), coreZ = ZT.filter(w => w !== 'sich' && !zPrep.has(w)), coreU = out.filter(w => !/^sich$/i.test(w) && !EDATLAR.includes(w.toLowerCase()));
      const sonU = (coreU[coreU.length - 1] || '').toLowerCase(), sonZ = (coreZ[coreZ.length - 1] || '').toLowerCase();
      if (coreU.length === coreZ.length && sonU.length >= 3 && (sonU + 'n' === sonZ || sonU + 'en' === sonZ)) { tip = 'mastar'; tags = []; }
      // 5.12: fiilin çekimli biçimi (Könnten ← können, wartet ← warten): kelime doğru, mastar istenmişti
      else if (coreU.length === coreZ.length && coreU.length && typeof G.aileAyni === 'function' && G.aileAyni(coreU[coreU.length - 1], v.inf)) { tip = 'mastar'; tags = ['mastar: ' + v.inf]; }
    }
    if (['dogru', 'yazim', 'umlaut', 'mastar'].includes(tip)) {
      preps.forEach(p => { if (kas[p.p] && kas[p.p] !== p.k) { tip = 'hal'; tags.push(`hâl: ${p.p} + ${p.k === 'A' ? 'Akk' : 'Dat'}`); } });
    }
    const urteil = tip === 'dogru' ? 'richtig' : ['yazim', 'umlaut', 'mastar', 'hal', 'cekim', 'karisma'].includes(tip) ? 'fast' : 'falsch';
    return { urteil, tip, tags, diff: ganz.diff, ziel };
  }

  // Cümle (fiil): çoğunlukla çeviri cümlesinde boşluk / tam cümle; goethe: Goethe örneğinde boşluk (dörtte bir, Kern); kalıptan görev yedek
  function frageSatz(v, lv, goethe) {
    const m = kxSay(v.id);
    const ue = SAETZE[v.id] || [];
    // Goethe boşluğu da 30 günde en çok 2 kez; hepsi kullanıldıysa çeviri cümlesi, o da yoksa null (→ yazma)
    const gl = v.lueckenListe.filter(l => kxSerbest(m, l.text));
    if (!goethe || !gl.length) {
      const q = frageUebersetzen(v, lv, ue);
      if (q) return q;
    }
    if (!gl.length) {
      if (v.lueckenListe.length || !v.rahmen) return null;
      let u = null;
      for (let i = 0; i < 6; i++) { u = G.uebung(v, Math.min(lv, 1), Math.random, OPTS); if (u && !m.has(u.de)) break; }
      return u ? Object.assign(satzAusUebung(v, u, lv), { lvGercek: Math.min(lv, 1) }) : null;
    }
    const l = kxSec(v.id, gl, x => x.text, m);
    const lv1 = Math.min(lv, 1);
    return {
      html: `<div class="tur"><span>cümle · boşluk doldur (Goethe örneği)</span></div>
        <div class="soru">${deHTML(l.text).replace(/_____/g, '<span class="bosluk">_____</span>')}</div>
        <div class="chips"><span class="chip vurgu">${esc(v.tr)}</span>${l.n > 1 ? `<span class="chip">${l.n} boşluk: sırayla, boşlukla ayırarak yaz</span>` : ''}</div>${lv1 === 0 && l.answer.toLowerCase() !== v.inf.toLowerCase() ? ipGizliYer('İpucu: mastar') : ''}`,
      ziel: l.answer, input: true, placeholder: 'eksik kelime(ler)', kontext: l.text, modus: 'luecke', lvGercek: lv1,
      ipGizli: lv1 === 0 && l.answer.toLowerCase() !== v.inf.toLowerCase() ? `<div class="chips"><span class="chip">${esc(v.anz)}</span></div>` : null,
      pruef: inp => G.bosPruef(inp, l.answer),
      loesungHTML: () => { const w = l.answer.split(' '); let i = 0; return deHTML(l.text.replace(/_____/g, () => w[i++] || '')); },
      erkl: () => [`${esc(v.anz)}: ${esc(v.tr)}`, kalipZeile(v.id)],
      frageText: l.text,
    };
  }

  // ---------- Kademeli cümle: 1) yardımlı boşluk 2) yardımsız boşluk 3) sıfırdan cümle ----------
  // kelimenin cümledeki biçimini bul (fiil: çekimli biçim + ayrılan önek; isim: tekil / çoğul / ekli; diğer: sıfat ekli)
  // Çok kelimeli öğe (vor allem, sich Mühe geben, entweder … oder; 8.11): ifadenin bütün parçaları boşluk olur (art arda kelimeler tek
  // boşluk, "…" ile ayrılan parçalar ayrı boşluk); fiilli kalıpta çekimli fiil, sich ve baştaki artikel cümlede kalır, boşluk ayırt edici
  // parçadır (Mühe, zur Verfügung, eingespannt). Ayırt edici parça kalmazsa (brauchen … zu) boşluk yok (null).
  const WL_ART = /^(der|die|das|den|dem|des|ein|eine|einen|einem|einer|eines)$/i;
  let _wlInf = null;
  const wlFiilMi = w => { _wlInf = _wlInf || new Set(VERBEN.map(v => v.inf.toLowerCase()).concat(['sein'])); return _wlInf.has(w.toLowerCase()); };
  function wlParcalar(w) {
    let parca = String(w.de).split(/\s*…\s*/).map(p => p.split(/\s+/).filter(Boolean)).filter(p => p.length);
    if (w.kl === 'andere' && parca.length === 1) {
      let p = parca[0].slice();
      if (p.length > 1 && /^sich$/i.test(p[0])) p = p.slice(1);
      if (p.length > 1 && wlFiilMi(p[p.length - 1])) p = p.slice(0, -1);
      if (p.length > 1 && WL_ART.test(p[0])) p = p.slice(1);
      parca = [p];
    }
    if (/[\s…]/.test(String(w.de).trim()) && parca.some(p => p.length === 1 && wlFiilMi(p[0]))) return null;
    return parca;
  }
  function wortLuecke(id, satz) {
    const k = kind(id);
    if (k === 'v') return G.luecke(vById[id], satz);
    const toks = satz.split(/\s+/);
    const clean = t => t.replace(/^[„“"(]+|[.,!?;:“"”)…]+$/g, '');
    const bosalt = gruplar => {
      // gruplar: [[i, j], …] (j dahil) → her grup tek "_____"; cevap gruplardaki kelimeler (cümledeki biçimiyle)
      const yeni = [], cev = [];
      let g = 0;
      for (let i = 0; i < toks.length; i++) {
        const gr = gruplar[g];
        if (gr && i === gr[0]) {
          const bas = toks[gr[0]], son = toks[gr[1]];
          yeni.push(bas.slice(0, bas.indexOf(clean(bas))) + '_____' + son.slice(son.indexOf(clean(son)) + clean(son).length));
          for (let j = gr[0]; j <= gr[1]; j++) cev.push(clean(toks[j]));
          i = gr[1]; g++;
        } else yeni.push(toks[i]);
      }
      return { text: yeni.join(' '), answer: cev.join(' '), n: gruplar.length };
    };
    if (k === 'n') {
      const n = byId[id], ls = [n.lemma, n.plf].filter(Boolean);
      // dişil türev (Chef → Chefin, Lehrer → Lehrerin, Cousin → Cousine) başka kelimedir: boşluk olmaz
      const disil = (c, l) => c !== n.plf && (c === l + 'in' || (/in$/.test(l) && c === l + 'e'));
      // 5.12: -er'li kişi türevi (Politik → Politiker, Musik → Musiker) başka kelimedir (çoğulu -er olan isim plf'ten eşleşir: Kinder)
      const kisi = (c, l) => c !== n.plf && !(n.plf && c.startsWith(n.plf)) && (c === l + 'er' || c === l + 'ern' || c === l + 'ers');
      const ok = c => ls.some(l => c === l || (c.startsWith(l) && c.length - l.length <= 2 && !disil(c, l) && !kisi(c, l)));
      const i = toks.findIndex(t => ok(clean(t)));
      return i < 0 ? null : bosalt([[i, i]]);
    }
    const w = wById[id];
    const parca = wlParcalar(w);
    if (!parca) return null;
    const esit = (c, x) => { const lc = c.toLowerCase(), lx = x.toLowerCase(); return lc === lx || (lx.length >= 4 && lc.startsWith(lx) && lc.length - lx.length <= 3); };
    // parça p, cümlede i'den başlayarak art arda geçiyor mu (um … zu: zu'dan sonra mastar gelmeli; "zu Hause" değil)
    const tutar = (p, i) => p.every((x, m) => i + m < toks.length && esit(clean(toks[i + m]), x)) &&
      !(p.length === 1 && p[0] === 'zu' && !/^[a-zäöüß]+n$/.test(clean(toks[i + 1] || '')));
    if (parca.length === 1 && parca[0].length === 1 && parca[0][0].length < 2) return null;
    const gruplar = [];
    let bas = 0;
    for (const p of parca) {
      let i = bas;
      while (i < toks.length && !tutar(p, i)) i++;
      if (i >= toks.length) return null;
      gruplar.push([i, i + p.length - 1]);
      bas = i + p.length;
    }
    return bosalt(gruplar);
  }
  // tam cümle sorusunda: cümlede geçen, iyi bilmediğin kelimeler (hedef kelime hariç) Almanca = Türkçe
  let _lemmaIdx = null;
  function lemmaIdx() {
    if (_lemmaIdx) return _lemmaIdx;
    _lemmaIdx = new Map();
    NL.forEach(n => { _lemmaIdx.set((n.plOnly ? 'die ' : n.art + ' ') + n.lemma, n.id); });
    VERBEN.forEach(v => { _lemmaIdx.set(v.inf, v.id); _lemmaIdx.set(v.anz.replace('sich(D)', 'sich'), v.id); });
    WOERTER.forEach(w => _lemmaIdx.set(w.de, w.id));
    return _lemmaIdx;
  }
  const gutBekannt = id => !!S.items[id] && (!!S.items[id].a1 || ((S.items[id].m || {}).S || 0) >= 10);
  // ekId: çapraz cümlenin asıl öğesi (glossen o kelimeyi içermez: hedefiydi) → bilinmiyorsa yardıma eklenir
  function hilfeHTML(de, zielId, ekId) {
    const g = GLOSSEN[de] || '';
    // zor soruda da: hedef kelime zaten süzülüyor, diğer bilinmeyen kelimeler yüzünden zor puan kaybolmasın
    const teile = g.split(/\s*;\s*/).map(x => x.split(/\s*=\s*/)).filter(x => x.length === 2).filter(([d]) => {
      const id = lemmaIdx().get(d.trim());
      return id !== zielId && !(id && gutBekannt(id));
    });
    if (ekId && ekId !== zielId && (vById[ekId] || byId[ekId] || wById[ekId]) && !gutBekannt(ekId)) {
      const d = kind(ekId) === 'v' ? vById[ekId].anz.replace('sich(D)', 'sich') : label(ekId);
      if (!teile.some(([x]) => x.trim() === d)) teile.push([d, kurzTr(trOf(ekId))]);
    }
    if (!teile.length) return '';
    return `<div class="chips"><span class="soluk">Yardım:</span>${teile.map(([d, t]) => `<span class="chip">${deHTML(d)} = ${esc(t)}</span>`).join('')}</div>`;
  }
  const STUFE_TR = ['boşluk · ipuçlu', 'boşluk', 'tam cümle'];
  // ---------- Cümle geçmişi (6.11): aynı (öğe, cümle) 30 günde en çok 2 kez ----------
  // S.kontext[id] = [{ s: cümle, t: zaman }, …] (eski kayıtlar düz metin: KX_ESKI'de görülmüş sayılır, 30 gün sonra düşer).
  // Seçim: 30 günde hiç görülmemiş önce, sonra bir kez görülmüş (en eskisi); ikiden fazla görülmüşse cümle yok → başka biçim (yazma).
  const KX_GUN = 30, KX_MAX = 2, KX_ESKI = Date.UTC(2026, 10, 6);
  const kxListe = id => (S.kontext[id] || []).map(e => typeof e === 'string' ? { s: e, t: KX_ESKI } : e).filter(e => e && e.s);
  function kxSay(id) {
    const ab = now() - KX_GUN * DAY, m = new Map();
    kxListe(id).forEach(e => { if (e.t >= ab) { const o = m.get(e.s) || { n: 0, son: 0 }; o.n++; o.son = Math.max(o.son, e.t); m.set(e.s, o); } });
    return m;
  }
  function kxEkle(id, s, t) {
    if (!id || !s) return;
    t = t || now();
    const ab = t - KX_GUN * DAY;
    S.kontext[id] = kxListe(id).filter(e => e.t >= ab).concat({ s, t }).slice(-24);
  }
  const kxSerbest = (m, s) => (m.get(s) || { n: 0 }).n < KX_MAX;
  // liste içinden cümle: önce hiç görülmemiş (asıl cümleler çapraz cümlelerden önce), sonra bir kez görülmüş (en eskisi); yoksa null
  function kxSec(id, liste, anahtar, m) {
    const key = anahtar || (x => x.de);
    m = m || kxSay(id);
    const f = liste.filter(x => kxSerbest(m, key(x)));
    if (!f.length) return null;
    const yeni = f.filter(x => !m.has(key(x)));
    if (yeni.length) { const asil = yeni.filter(x => !x.capraz); return pick(asil.length ? asil : yeni); }
    return f.slice().sort((a, b) => m.get(key(a)).son - m.get(key(b)).son)[0];
  }
  // Cümle havuzu: kendi çeviri cümleleri (Türkçesiyle; fiilde dönüşlü cümleleri ve kalıp cümleleri KALIPLAR.satz da) +
  // kendi cümlesi azsa (< 5) başka öğelerin Türkçeli cümleleri (CAPRAZ, build) + Goethe listesinin örnek cümleleri + okuma metinlerinden gerçek cümleler.
  // x.lk: kelime cümlede bulunuyor (boşluk sorulabilir); x.capraz: cümlenin asıl öğesi (tam cümlede yardım sözlüğüne eklenir).
  const KALIP_SATZ = (window.KALIPLAR && window.KALIPLAR.satz) || {}, CAPRAZ = window.CAPRAZ || {};
  const kalipSaetze = vid => (KALIP_SATZ[vid] || []).map(i => ((window.KALIPLAR.fiil || {})[vid] || [])[i]).filter(Boolean);
  const CAPRAZ_KAYNAK = { s: () => SAETZE, r: () => SAETZE_REFL, n: () => NSAETZE, k: () => (window.KALIPLAR || {}).fiil || {} };
  const _satzPool = {};
  function satzPool(id) {
    if (_satzPool[id]) return _satzPool[id];
    const k = kind(id);
    const kayit = (x, ek) => Object.assign({ de: x.de, tr: x.tr || '', alts: Array.isArray(x.alts) ? x.alts.filter(Boolean) : [], lk: !!wortLuecke(id, x.de) }, ek || {});
    const own = ((k === 'v' ? SAETZE[id] : NSAETZE[id]) || []).map(x => kayit(x));
    const seen = new Set(own.map(x => x.de)), extra = [];
    const ownEkle = (x, ek) => { if (!x || !x.de || !x.tr || seen.has(x.de) || !wortLuecke(id, x.de)) return; seen.add(x.de); own.push(kayit(x, ek)); };
    if (k === 'v') { (SAETZE_REFL[id] || []).forEach(x => ownEkle(x)); kalipSaetze(id).forEach(x => ownEkle(x, { quelle: 'kalip' })); }
    if (own.length < 5) (CAPRAZ[id] || []).forEach(([src, key, i]) => { const l = (CAPRAZ_KAYNAK[src] ? CAPRAZ_KAYNAK[src]() : {})[key]; ownEkle(l && l[i], { capraz: key }); });
    const add = (de, quelle) => {
      if (!de || seen.has(de) || !/[.!?]$/.test(de.trim())) return;
      const n = de.split(/\s+/).length;
      if (n < 4 || n > 22 || !wortLuecke(id, de)) return;
      seen.add(de); extra.push({ de, quelle, lk: true });
    };
    ((k === 'v' ? vById[id].bsp : k === 'n' ? byId[id].bsp : wById[id].bsp) || []).forEach(de => add(de, 'Goethe-Wortliste'));
    kontextSaetze(id).forEach(x => add(x.s, x.q));
    return (_satzPool[id] = { own, extra });
  }
  // cümle seçimi; kullandığı ipucu seviyesini döndürür (lv: 0 ipuçlu boşluk, 1 boşluk, 2 tam cümle); uygun cümle yoksa null (→ yazma)
  function satzWahl(id, lv) {
    const m = kxSay(id), { own, extra } = satzPool(id);
    const yeni = l => l.filter(x => !m.has(x.de)), bir = l => l.filter(x => m.has(x.de));
    const ot = own.filter(x => x.tr), ex = extra.filter(x => x.lk);
    if (lv >= 2) {
      // tam cümle: Türkçesi olan cümle; görülmemişi yoksa görülmemiş cümlede boşluk, sonra bir kez görülmüşler (aynı çeviriyi ezberlememek için)
      let x = kxSec(id, yeni(ot), null, m); if (x) return { x, voll: true, lv: 2 };
      x = kxSec(id, yeni(ex), null, m); if (x) return { x, voll: false, lv: 1 };
      x = kxSec(id, bir(ot), null, m); if (x) return { x, voll: true, lv: 2 };
      x = kxSec(id, bir(ex), null, m); return x ? { x, voll: false, lv: 1 } : null;
    }
    const x = kxSec(id, own.filter(y => y.lk).concat(ex), null, m);
    return x ? { x, voll: false, lv } : null;
  }
  const tazeCumle = id => { const m = kxSay(id), p = satzPool(id); return p.own.concat(p.extra).some(x => x.lk && kxSerbest(m, x.de)); };
  // çok kelimeli öğenin boşluğu (8.11): "…" / "..." yazılırsa yok sayılır (entweder … oder); boşluk ifadenin bir parçasıyken
  // (Er gibt sich große _____ → Mühe) ifadenin tamamı ya da boşluğu içeren parçası yazıldıysa (sich Mühe geben) kelime biliniyor:
  // fast + 'fazla kelime' (başa eklenen artikel gibi, yazım notu)
  // 12.11: cümle (boşluklu) ve isimse artikeli G.bosPruef'e gider: boşluktan önce belirleyici yokken cinsiyete uyan artikel doğru,
  // belirleyici varken (eine _____) fast 'fazla artikel' (yazım değil); cümle verilmezse de fast 'fazla artikel'
  function bosArt(id, cevap) {
    const n = kind(id) === 'n' ? byId[id] : null;
    if (!n) return null;
    if (n.plOnly) return 'Pl';
    const c = String(cevap || '').trim().split(/\s+/).pop(), lk = x => String(x || '').toLowerCase();
    const tekil = [n.lemma, n.gen].concat(n.weak ? [/e$/.test(n.lemma) ? n.lemma + 'n' : n.lemma + 'en'] : []).map(lk);
    const cogul = String(n.plf || '').split('/').map(x => x.trim()).filter(Boolean).flatMap(x => [x, /[ns]$/.test(x) ? x : x + 'n']).map(lk);
    return [].concat(tekil.includes(lk(c)) || !cogul.includes(lk(c)) ? [n.art] : [], cogul.includes(lk(c)) ? ['Pl'] : []);
  }
  // 5.12 (denetim K1): cümlenin kabul edilen alternatifleri (x.alts) boşlukta da geçerli: alternatif cümle boşluğun önü ve arkasıyla aynıysa
  // ortadaki parça (en çok 3 kelime) boşluğun ikinci doğru cevabıdır (unterschrieben / unterzeichnet); başka yerde ayrılan alternatif sayılmaz
  function bosAlts(cumle, cevap, alts) {
    const p = String(cumle || '').split('_____');
    if (p.length !== 2 || !alts || !alts.length) return [];
    // kelime kelime: boşluktan önceki ve sonraki kelimeler alternatifte aynen durmalı (harf harf değil: "Mein _____" ≠ "Meine Cousine")
    const tk = x => G.norm(String(x)).replace(/[.,!?;:]/g, ' ').split(/\s+/).filter(Boolean), esit = (a, b) => a.length === b.length && a.every((w, i) => w.toLowerCase() === b[i].toLowerCase());
    const on = tk(p[0]), ark = tk(p[1]), c = tk(cevap).map(w => w.toLowerCase()), out = [];
    alts.forEach(a => {
      const t = tk(a), k = t.length - on.length - ark.length;
      if (k < 1 || k > 3 || !esit(t.slice(0, on.length), on) || !esit(ark.length ? t.slice(-ark.length) : [], ark)) return;
      const orta = t.slice(on.length, on.length + k);
      // asıl cevabı içeren uzun biçim (der Erlaubnis, Art und Weise) alternatif değil: artikel + isim kuralı ayrıca var
      if (orta.some(w => c.includes(w.toLowerCase()))) return;
      const o = orta.join(' ');
      if (!out.includes(o)) out.push(o);
    });
    return out;
  }
  // alternatifteki parça aranan kelimenin başka biçimi mi (regnete / hat geregnet, Oma / Omas) yoksa başka kelime mi (beginnt / startet)
  function bosBaskaKelime(a, cevap) {
    const k = x => G.norm(String(x)).toLowerCase().split(/\s+/).filter(Boolean), A = k(a), C = k(cevap);
    return !A.some(x => C.some(y => { if (x === y) return true; let s = null; try { s = G.kelimeSinifi(x, y); } catch (e) { s = null; } return !!s && s !== 'karisma' || (typeof G.aileAyni === 'function' && G.aileAyni(x, y)); }));
  }
  // boşluğa cümlenin alternatifindeki başka kelime yazıldıysa o kelime (gösterim için) | null
  function bosBaskaBul(inp, cevap, cumle, alts) {
    const u = G.norm(String(inp || '')).toLowerCase().replace(/[.,!?;:]/g, ' ').replace(/\s+/g, ' ').trim(); if (!u) return null;
    return bosAlts(cumle, cevap, alts).filter(a => bosBaskaKelime(a, cevap)).find(a => { const t = a.toLowerCase(); return t === u || (!/\s/.test(t) && !/\s/.test(u) && (s => s && s !== 'karisma')(G.kelimeSinifi(u, t))); }) || null;
  }
  function ifadeBosPruef(id, inp, cevap, cumle, alts) {
    const w = kind(id) === 'w' ? wById[id] : null, cok = !!w && /[\s…]/.test(w.de.trim());
    const temiz = cok ? String(inp).replace(/\s*(…|\.\.\.)\s*/g, ' ').trim() : inp;
    const ba = bosAlts(cumle, cevap, alts).filter(a => !bosBaskaKelime(a, cevap));
    const r = G.bosPruef(temiz, cevap, ba.length ? ba : null, cumle ? { cumle, art: bosArt(id, cevap) } : null);
    if (!cok || r.urteil !== 'falsch') return r;
    const tk = s => G.norm(String(s)).toLowerCase().replace(/[.,!?;:]/g, ' ').split(/\s+/).filter(Boolean);
    const u = tk(temiz), ifade = new Set(tk(w.de.replace(/…/g, ' '))), c = tk(cevap);
    if (u.length > c.length && c.every(x => u.includes(x)) && u.every(x => ifade.has(x))) return Object.assign(r, { urteil: 'fast', tip: 'yazim', tags: ['fazla kelime'] });
    return r;
  }
  function frageLueckeStufe(id, x, lv, hinweisHTML, modus) {
    const l = wortLuecke(id, x.de);
    if (!l) return null;
    return {
      html: `<div class="tur"><span>${esc(STUFE_TR[Math.min(lv, 1)])}${x.tr ? '' : ' · gerçek metinden'}</span></div>
        <div class="soluk">${x.tr ? esc(x.tr) : `aranan: <b>${esc(kurzTr(trOf(id)))}</b>${x.quelle ? ' · ' + esc(x.quelle) : ''}`}</div>
        <div class="soru">${deHTML(l.text).replace(/_____/g, '<span class="bosluk">_____</span>')}</div>
        ${lv === 0 && hinweisHTML ? ipGizliYer('İpucu: kelime') : ''}${l.n > 1 ? '<div class="soluk">2 boşluk: sırayla, aralarına boşluk koyarak yaz.</div>' : ''}`,
      ziel: l.answer, input: true, placeholder: 'boşluktaki kelime(ler)', kontext: x.de, modus, lvGercek: Math.min(lv, 1),
      ipGizli: lv === 0 && hinweisHTML ? `<div class="chips">${hinweisHTML}</div>` : null,
      pruef: inp => ifadeBosPruef(id, inp, l.answer, l.text, x.alts),
      bosBaska: inp => bosBaskaBul(inp, l.answer, l.text, x.alts),
      loesungHTML: () => deHTML(x.de),
      erkl: () => [`${deItemHTML(id)}: ${esc(trOf(id))}`],
      frageText: l.text,
    };
  }
  // tam cümle: hedef kelimenin cümledeki biçimi (cevapta varsa hata başka yerde → m3, fast)
  const hedefForm = (id, de) => { const l = wortLuecke(id, de); return l ? l.answer : ''; };
  // tam cümle kontrolü: G.cumleKontrol (asıl çeviri + kabul edilen alternatifler x.alts; kelime kelime fark, Türkçe etiketler);
  // yoksa eski G.pruefen yolu (geçiş). Not: richtig → dogru, fast → cumleFast (m3), falsch → cumleYanlis (m1)
  // 13.12 (Tuna: "Onun iddiası doğru değil … o Almancada 3 farklı şey oluyor"): Türkçede cinsiyetsiz o / onun / ona / onu → öbür cinsiyetli
  // Almanca biçim de doğru (G.cinsAlts: er ↔ sie, ihn ↔ sie, ihm ↔ ihr, sein- ↔ ihr-; öncül denetimi için isim cinsiyeti genusOf)
  let _genusIdx = null;
  const genusOf = w => {
    if (!_genusIdx) { _genusIdx = new Map(); NL.forEach(n => { if (n.plf && n.plf !== n.lemma && !_genusIdx.has(n.plf)) _genusIdx.set(n.plf, 'pl'); }); NL.forEach(n => _genusIdx.set(n.lemma, n.plOnly ? 'pl' : n.art)); }
    return _genusIdx.get(w) || null;
  };
  const cinsEk = (hs, tr) => { if (typeof G.cinsAlts !== 'function' || !tr) return []; const ek = []; hs.forEach(h => G.cinsAlts(h, tr, { genus: genusOf }).forEach(v => { if (!hs.includes(v) && !ek.includes(v)) ek.push(v); })); return ek; };
  const hedefListe = x => { const b = [x.de].concat((x.alts || []).filter(a => a && a !== x.de)); return b.concat(cinsEk(b, x.tr)); };
  // soruda not: Türkçedeki zamir erkek de olabilir kadın da (cevapta hangisi yazılırsa doğru)
  function cinsNotHTML(x) {
    if (!x || !cinsEk([x.de].concat(x.alts || []), x.tr).length) return '';
    const m = /(^|[^a-zçğıöşü])(onunla|onun|ona|onu|ondan|onda|onsuz|o)(?=[^a-zçğıöşü]|$)/i.exec(x.tr);
    // 1.1.2027: Türkçede zamir yoksa da (gizli özne: "Mağdura yardım etti.") kişi erkek ya da kadın olabilir
    return `<div class="chips"><span class="chip">${m ? `„${esc(m[2].toLowerCase())}“: erkek de olur kadın da, ikisi de doğru` : 'kişi erkek de olur kadın da (er / sie): ikisi de doğru'}</span></div>`;
  }
  function cumlePruef(inp, hedefler, hf, fiil, hfListe, hfVar) {
    if (typeof G.cumleKontrol !== 'function') return G.pruefen(inp, hedefler[0], hedefler.slice(1));
    // hedef kelimenin biçimi alternatifte farklı olabilir (geregnet / regnete): her hedef kendi biçimiyle denenir, en iyisi alınır
    const sira = { richtig: 2, fast: 1, falsch: 0 };
    // hfVar[i]: i. hedefte sorulan kelime var mı (1.1.2027: kelimeyi içermeyen kabul edilen alternatif — "Fahr bitte langsamer!" ← Tempo —
    // doğru cümledir, ama sorulan kelime üretilmedi: hedefsiz → arayüz bir kez "sorulan kelimeyle yeniden yaz" der)
    const r = hedefler.map((h, i) => Object.assign({ hi: i }, G.cumleKontrol(inp, [h], { hedefKelime: (hfListe && hfListe[i]) || hf || '', fiil: fiil || undefined }) || {}))
      .reduce((a, b) => !a || (sira[b.urteil] || 0) > (sira[a.urteil] || 0) || ((sira[b.urteil] || 0) === (sira[a.urteil] || 0) && (b.skor || 0) > (a.skor || 0)) ? b : a, null) || {};
    const urteil = ['richtig', 'fast', 'falsch'].includes(r.urteil) ? r.urteil : 'falsch', enYakin = r.enYakin || hedefler[0];
    const yapi = (r.tags || []).some(t => t === 'fiil yeri' || t === 'kelime sırası');
    return { urteil, tip: urteil === 'richtig' ? 'dogru' : urteil === 'fast' ? (yapi ? 'cumleYapi' : 'cumleFast') : 'cumleYanlis', tags: (r.tags || []).slice(), diff: r.diff || [], cumle: true, enYakin, skor: r.skor, ziel: enYakin,
      hedefsiz: !!(hf && hfVar && urteil !== 'falsch' && hfVar[r.hi] === false) };
  }
  // tam cümle sorusunun ortak alanları (fiil / isim / diğer kelime / dönüşlü)
  function tamCumle(id, x, modus) {
    const hedefler = hedefListe(x), hf = hedefForm(id, x.de), hfOz = hedefler.map(h => hedefForm(id, h)), hfListe = hfOz.map(h => h || hf), hfVar = hfOz.map(h => !!h);
    return { ziel: x.de, hedefler, input: true, placeholder: 'Almanca cümle', kontext: x.de, modus, voll: true, lvGercek: 2, hedefForm: hf, cumleYardim: !zorAktif,
      pruef: inp => cumlePruef(inp, hedefler, hf, vById[id], hfListe, hfVar), loesungHTML: () => deHTML(x.de), frageText: x.tr };
  }

  function frageUebersetzen(v, lv, ue) {
    const w = satzWahl(v.id, lv);
    if (!w) return null;
    let x = w.x;
    if (!w.voll) {
      const q = frageLueckeStufe(v.id, x, w.lv, `<span class="chip vurgu">${esc(v.anz)}${v.obj.length ? ' · ' + esc(objGoster(v)) : ''}</span>`, 'satz');
      if (q) return q;
      x = x.tr ? x : kxSec(v.id, (ue || []).filter(y => y.tr));
      if (!x) return null;
    }
    // tam cümle: soruda ipucu yok (merdivenin en üst basamağı); isteğe bağlı kademeli yardım (ilk kelime → kelime bankası) seviye atlatmaz
    return Object.assign(tamCumle(v.id, x, 'satz'), {
      html: `<div class="tur"><span>${STUFE_TR[2]} · Almancaya çevir</span></div>
        <div class="soru">${esc(x.tr)}</div>${cinsNotHTML(x)}${hilfeHTML(x.de, v.id, x.capraz)}`,
      erkl: () => [`<b>${esc(v.anz)}</b>${v.obj.length ? ' · ' + esc(objGoster(v)) : ''}: ${esc(v.tr)}`, kalipZeile(v.id), 'Farklı ama doğru bir çeviri yazdıysan "aslında doğru" de (Claude log\'dan kontrol eder).'],
    });
  }

  // ---------- Kelime cümle içinde: Türkçe cümle → Almanca (isim / diğer kelime) ----------
  function frageWortSatz(id, lv) {
    const ue = NSAETZE[id] || [];
    const w = satzWahl(id, lv);
    if (!w) return null;
    let x = w.x;
    const k = kind(id), wort = k === 'n' ? byId[id].lemma : wById[id].de;
    const art = k === 'n' ? (byId[id].plOnly ? 'die (Pl.)' : byId[id].art) : '';
    // ipucu: 0 → artikel + baş harfler + anlam; 1 → yok (cümle bağlamı)
    const kopf = wort.split(' ').map(w => w.slice(0, 2) + '·'.repeat(Math.max(0, w.length - 2))).join(' ');
    if (!w.voll) {
      const q = frageLueckeStufe(id, x, w.lv, `<span class="chip vurgu">${art ? `<span class="art art-${art.startsWith('die (') ? 'pl' : art}">${esc(art)}</span> ` : ''}${esc(kopf)} · ${esc(kurzTr(trOf(id)))}</span>`, 'nsatz');
      if (q) return q;
      x = x.tr ? x : kxSec(id, ue.filter(y => y.tr));
      if (!x) return null;
    }
    return Object.assign(tamCumle(id, x, 'nsatz'), {
      html: `<div class="tur"><span>${esc(STUFE_TR[2])} · Almancaya çevir</span></div>
        <div class="soru">${esc(x.tr)}</div>${cinsNotHTML(x)}${hilfeHTML(x.de, id, x.capraz)}`,
      erkl: () => [`${deItemHTML(id)}: ${esc(trOf(id))}`, 'Farklı ama doğru bir çeviri yazdıysan "aslında doğru" de (Claude log\'dan kontrol eder).'],
    });
  }

  function frageNdek(n, lv) {
    const a = G.ndekAufgabe(n, Math.random, lv);
    const text = deHTML(a.text).replace('___', '<span class="bosluk">_____</span>');
    return {
      html: `<div class="tur"><span>n-Deklination · boşluğa isim öbeğini yaz</span></div>
        <div class="soru">${text}</div>
        <div class="chips"><span class="chip vurgu">${artHTML(n)} · ${esc(kurzTr(n.tr))}</span><span class="chip">${esc(a.detTr)}</span>${lv === 0 ? `<span class="chip">${G.KASUS_TR[a.kasus]}</span>` : ''}</div>`,
      ziel: a.antwort, input: true, placeholder: 'z. B. den Kollegen', modus: 'ndek', kontext: a.satz,
      pruef: inp => {
        const r = G.pruefen(inp, a.antwort, a.alts);
        if (r.urteil !== 'richtig') {
          const u = G.norm(inp).split(' ').pop();
          const soll = a.antwort.split(' ').pop();
          if (n.weak && a.kasus !== 'N' && u === n.lemma) r.tags.push('n-Deklination: -n eksik');
          if (!n.weak && u !== soll && u.startsWith(n.lemma) && a.kasus !== 'G') r.tags.push('n-Deklination değil: ek yok');
          if (n.weak && a.kasus === 'N' && u !== n.lemma) r.tags.push('Nominativ: ek yok');
        }
        return r;
      },
      loesungHTML: () => deHTML(a.satz),
      erkl: () => a.erkl,
      frageText: a.text + ' [' + a.detTr + ']',
    };
  }

  // ---------- Düzensiz fiiller: Präteritum + Perfekt ----------
  VERBEN.forEach(v => { v.p2s = String(v.p2 || '').replace(/\s*\(.*$/, '').split('/')[0].trim(); });
  const MODALV = new Set(['können', 'müssen', 'dürfen', 'sollen', 'wollen', 'mögen', 'möchten']);
  // fiilin 3 temel biçimi: er-Präsens, Präteritum, Perfekt (modal fiillerde Perfekt sorulmaz)
  function formen(v) {
    const f = G.praesensForms(v), sich = v.refl ? ' sich' : '', pre = v.pre ? ' ' + v.pre : '';
    const out = [{ et: 'Präsens (er/sie)', soll: f[2] + sich + pre, ohne: f[2] }, { et: 'Präteritum', soll: v.ptForm + sich + pre, ohne: v.ptForm }];
    if (!MODALV.has(v.inf)) out.push({ et: 'Perfekt', soll: `${v.aux}${sich} ${v.p2s}`, alt: v.auxAlt ? `${v.auxAlt}${sich} ${v.p2s}` : null, ohne: `${v.aux} ${v.p2s}` });
    return out;
  }
  // kök sorusu: Präteritum yalnız PRAET_URETIM fiillerinde (diğerlerinde er-Präsens + Perfekt); modalde Perfekt yok
  const stammFormen = v => PRAET_URETIM.has(v.inf) ? formen(v) : formen(v).filter(x => x.et !== 'Präteritum');
  // kök yeni (S_k < 7): cümlede Perfekt, mastar verili (modalde Präteritum)
  function frageStammSatz(v) {
    const modal = MODALV.has(v.inf), hedef = modal ? v.ptForm : v.p2s;
    if (!hedef) return frageStamm(v);
    const re = new RegExp('(^|[\\s„“"(])(' + hedef.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')(?=[\\s.,!?;:“"”)]|$)');
    // kalıp cümleleri de; aynı cümle 30 günde en çok 2 kez (kxSec), kalmadıysa cümlesiz biçim (aşağıdaki yedek)
    const m = kxSay(v.id), ks = (SAETZE[v.id] || []).concat(kalipSaetze(v.id), (v.bsp || []).map(de => ({ de, tr: '' })))
      .filter(x => re.test(x.de) && x.de.split(/\s+/).length <= 18 && kxSerbest(m, x.de));
    // tek biçim kontrolü (stammTekPruef): yardımcı fiili de yazdıysa (cümlede zaten var) atılır; başka biçim yazdıysa 'biçim karıştı'
    // auxK: cümledeki yardımcı fiil (yazılan yardımcı fiil bununla karşılaştırılır; fahren: "Wir sind … gefahren" → hat yanlış)
    const pr = (inp, auxK) => stammTekPruef(v, hedef, inp, modal ? 'fin' : 'p2', modal ? 'Präteritum' : 'Partizip', null, auxK);
    const p2Not = modal ? 'Modal fiil: geçmişte Präteritum' : p2Kural(v);
    const kopf = `<div class="tur"><span>fiil · ${modal ? 'Präteritum' : 'Perfekt'} · cümlede</span></div>`;
    if (ks.length) {
      const x = kxSec(v.id, ks, null, m), text = x.de.replace(re, '$1_____');
      const onTk = text.split('_____')[0].split(/\s+/).map(w => aoTemiz(w).toLowerCase()), auxK = onTk.map(auxLemma).filter(Boolean).pop() || null;
      return {
        html: `${kopf}${x.tr ? `<div class="soluk">${esc(x.tr)}</div>` : ''}<div class="soru">${deHTML(text).replace(/_____/g, '<span class="bosluk">_____</span>')}</div>
          <div class="chips"><span class="chip vurgu">${esc(v.inf)}</span><span class="chip">${modal ? 'Präteritum' : 'Partizip II (Perfekt)'}</span></div>`,
        ziel: hedef, input: true, placeholder: modal ? 'z. B. konnte' : 'z. B. gefahren', modus: 'stamm', kontext: x.de,
        pruef: inp => pr(inp, auxK), loesungHTML: () => deHTML(x.de),
        erkl: () => [`${esc(v.anz)}: ${stammFormen(v).map(f => 'er ' + esc(f.soll)).join(' · ')}`, p2Not, modal ? '' : v.aux === 'ist' ? 'Perfekt <b>sein</b> ile (hareket / durum değişikliği)' : 'Perfekt <b>haben</b> ile'].filter(Boolean),
        frageText: text,
      };
    }
    // yedek: cümle yoksa er / sie + Perfekt (Partizip)
    return {
      html: `${kopf.replace(' · cümlede', '')}<div class="soru de">er / sie ${modal ? '' : esc(v.aux) + (v.refl ? ' sich' : '') + ' '}_____ <span class="soluk">(${esc(v.inf)})</span></div><div class="soluk">${esc(v.tr)}</div>`,
      ziel: hedef, input: true, placeholder: modal ? 'z. B. konnte' : 'z. B. gefahren', modus: 'stamm',
      pruef: inp => pr(inp, modal ? null : v.aux), loesungHTML: () => `er ${modal ? '' : esc(v.aux) + ' '}<b>${esc(hedef)}</b>`,
      erkl: () => [`${esc(v.anz)}: ${stammFormen(v).map(f => 'er ' + esc(f.soll)).join(' · ')}`, p2Not],
      frageText: `${v.inf} — ${modal ? 'Präteritum' : 'Perfekt'}`,
    };
  }
  // kök (S_k ≥ 7): üç çekim birden değil, TEK biçim, kişi açık (log: kök %17 doğru, hataların çoğu biçim karışıklığı: treffe ← er/sie formu).
  // Biçim gün gün döner (er-Präsens → Präteritum (yalnız sık fiil) → Perfekt); önce fiilin cümlelerinde (çeviri / kalıp / Goethe), yoksa kısa çerçeve.
  // Perfekt: yardımcı fiil + Partizip iki boşluk (iki parça notlanır: Partizip yanlış → 1, yalnız yardımcı fiil yanlış → 2).
  const AUX_F = { hat: ['habe', 'hast', 'hat', 'haben', 'habt'], ist: ['bin', 'bist', 'ist', 'sind', 'seid'] };
  const auxLemma = w => AUX_F.hat.includes(w) ? 'hat' : AUX_F.ist.includes(w) ? 'ist' : null;
  const stammBicim = v => { const fs = stammFormen(v), g = Math.floor((now() - 4 * 3600000) / DAY); return fs[(g + mix(v.id)) % fs.length]; };
  // Partizip kuralı (veriden: kesin olanı söyler)
  function p2Kural(v) {
    const p = String(v.p2s || '');
    if (!p) return '';
    if (v.pre && p.startsWith(v.pre + 'ge')) return `Ayrılabilir fiil: <b>ge</b> önekle kökün arasına girer: ${esc(v.pre)}·<b>ge</b>·${esc(p.slice(v.pre.length + 2))}`;
    if (!/^ge/.test(p.slice(v.pre ? v.pre.length : 0))) return `Bu fiilde Partizip'te <b>ge- yok</b> (be- / ver- / er- / ent- önekli ya da -ieren): ${esc(p)}`;
    return /en$/.test(p) ? `Partizip: <b>ge-…-en</b> (düzensiz): ${esc(p)}` : `Partizip: <b>ge-…-t</b>: ${esc(p)}`;
  }
  // tek biçim kontrolü. tur: 'fin' (çekimli tek kelime) | 'p2' (yalnız Partizip; yardımcı fiil cümlede) | 'perf' (yardımcı fiil + Partizip)
  // Konjunktiv II biçimleri: umlaut farkıyla Präteritum'a benzer (könnte / konnte) ama başka biçim (8.11: yalnız 'umlaut' küçük hatası sayılıyordu)
  const K2_BICIM = new Set(['könnte', 'könntest', 'könnten', 'könntet', 'müsste', 'müsstest', 'müssten', 'müsstet', 'dürfte', 'dürftest', 'dürften', 'dürftet', 'hätte', 'hättest', 'hätten', 'hättet', 'wäre', 'wärst', 'wären', 'wärt', 'würde', 'würdest', 'würden', 'würdet', 'wüsste', 'wüssten', 'möchte', 'möchtest', 'möchten', 'möchtet']);
  // ikinci doğru biçim (build: v.p2Alt / v.pt3Alt dizileri; sich wenden an: gewandt / gewendet, wandte / wendete): hedefteki biçim yerine konur
  function stammAltHedef(v, hedef) {
    const out = [], bw = (h, a, b) => { if (!a || !b || a === b) return; const re = new RegExp('(^|\\s)' + a.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?=\\s|$)', 'i'); if (re.test(h)) out.push(h.replace(re, '$1' + b)); };
    [].concat(v.p2Alt || []).forEach(x => bw(hedef, v.p2s, String(x || '').trim()));
    [].concat(v.pt3Alt || []).forEach(x => bw(hedef, v.ptForm, String(x || '').trim()));
    return out.filter((h, i, a) => h !== hedef && a.indexOf(h) === i);
  }
  function stammTekPruef(v, hedef, inp, tur, et, auxAlt, auxK) {
    const r0 = stammTek1(v, hedef, inp, tur, et, auxAlt, auxK);
    if (!r0.yanlis) return r0;
    // alternatif biçimle de dene; en iyisi (doğrusu gösterimi asıl biçimde kalır)
    const rs = stammAltHedef(v, hedef).map(h => stammTek1(v, h, inp, tur, et, auxAlt, auxK)).filter(r => r.yanlis < r0.yanlis);
    if (!rs.length) return r0;
    const en = rs.reduce((a, b) => b.yanlis < a.yanlis ? b : a);
    return Object.assign({}, en, { ziel: hedef, diff: r0.diff });
  }
  function stammTek1(v, hedef, inp, tur, et, auxAlt, auxK) {
    // 8.11: birden çok biçim yazıldıysa (nimmt, nahm, hat genommen): en iyi tutan parça notlanır, en çok küçük hata + 'tek biçim yaz'
    const parcalar = String(inp || '').split(/[,;/]/).map(x => x.trim()).filter(Boolean);
    if (parcalar.length > 1) {
      const rs = parcalar.map(x => stammTekPruef(v, hedef, x, tur, et, auxAlt, auxK)), en = rs.reduce((a, b) => b.yanlis < a.yanlis ? b : a);
      const yanlis = Math.max(en.yanlis, 1);
      return Object.assign({}, en, { urteil: yanlis === 1 ? 'fast' : 'falsch', yanlis, tags: en.tags.concat('tek biçim yaz'), diff: G.pruefen(inp, hedef).diff });
    }
    let t = G.norm(inp).split(' ').filter(w => w && !/^sich$/i.test(w));
    if (t.length > 1 && /^(er|sie|es|ich|du|wir|ihr)$/i.test(t[0])) t = t.slice(1);
    if (v.pre && t.length > 1 && t[t.length - 1].toLowerCase() === v.pre) t = t.slice(0, -1);   // ayrılan önek (fährt … ab) yazıldıysa
    const ht = G.norm(hedef).split(' ').filter(w => w && !/^sich$/i.test(w));
    // yazım / umlaut farkı ancak yazılan sözlükte başka bir biçim değilse küçük hata (fährst ← fährt, konnte ← könnte: başka biçim → yanlış)
    // 5.12 (denetim d9; Tuna: "1 harf yanlış diye hata veriyor"): kökte sınanan şey kökün ünlüsü ve Partizip eki (-en / -t). Bunlar tutuyorsa
    // küçük hata: Partizip + sıfat eki (gebrachten ← gebracht: 'fazla ek'), eksik ge- (wandt ← gewandt), gerçek biçim olmayan tek harf
    // kayması (durfter ← durfte). Sıkı kalanlar: mastar kökünün ünlüsüyle yazmak (geschreiben ← geschrieben, fahr ← fährt: 'ünlü değişimi'),
    // -en ↔ -t eki (gewenden ← gewendet, gefundet ← gefunden), sözlükteki başka biçim (gabt, durften, gewunden).
    const kokInf = (() => { const b = String(v.base || v.inf || '').replace(/^sich\s+/, '').toLowerCase(), k = (v.pre && b.startsWith(v.pre) ? b.slice(v.pre.length) : b).replace(/e?n$/, ''); return k.length >= 3 ? k : ''; })();
    const unluYok = (w, h) => !!kokInf && w.includes(kokInf) && !h.includes(kokInf);
    const ekKok = x => x.replace(/(en|et|n|t)$/, ''), ekDegisti = (w, h) => w !== h && ekKok(w) === ekKok(h) && /(en|n)$/.test(w) !== /(en|n)$/.test(h);
    const tags = [], derece = (r, u, hStr) => {
      if (r.tip === 'dogru') return 0;
      const w = String(u || '').toLowerCase(), h = String(hStr || ht.join(' ')).toLowerCase(), tekKelime = !!w && !/\s/.test(w) && !/\s/.test(h);
      if (r.tip === 'yazim' || r.tip === 'umlaut') {
        if (w && ht.join(' ').toLowerCase() !== w && (K2_BICIM.has(w) || (r.tip === 'yazim' && !/\s/.test(w) && lexSet().has(w)))) { if (K2_BICIM.has(w)) tags.push('biçim karıştı: Konjunktiv II'); return 2; }
        if (r.tip === 'yazim' && tekKelime && (unluYok(w, h) || ekDegisti(w, h))) { tags.push(unluYok(w, h) ? 'ünlü değişimi' : 'Partizip eki'); return 2; }
        // 5.12 doğrulama: kökte umlaut da sınanan ünlüdür: mastarın ünlüsüyle yazmak (fahrt ← fährt; gebt ← gibt gibi yanlış) ya da olmayan
        // umlautu eklemek (gedürft ← gedurft) yanlış. Kökün kendi umlautunu düşürmek (gehort ← gehört: klavye) küçük hata kalır.
        if (r.tip === 'umlaut' && tekKelime && (unluYok(w, h) || [...w].some((c, i) => /[äöü]/.test(c) && h[i] && !/[äöü]/.test(h[i])))) { tags.push('ünlü değişimi'); return 2; }
        return 1;
      }
      if (!tekKelime) return 2;
      const p2Soru = tur !== 'fin';
      if (p2Soru && new RegExp('^' + h.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(e|en|er|es|em)$').test(w)) { tags.push('fazla ek'); return 1; }
      if (lexSet().has(w) || K2_BICIM.has(w) || unluYok(w, h) || ekDegisti(w, h)) return 2;
      const on = v.pre && h.startsWith(v.pre + 'ge') ? v.pre : '';
      if (p2Soru && h.startsWith(on + 'ge') && w === on + h.slice(on.length + 2) && w.length >= 4) { tags.push('ge- eksik'); return 1; }
      if (h.length >= 5 && G.yazimUzak(w, h) === 1) return 1;
      return 2;
    };
    let yanlis = 0, govde = t;
    if (tur === 'perf') {
      const hAux = ht[0].toLowerCase(), hP2 = ht.slice(1).join(' ');
      const uAux = t[0] && auxLemma(t[0].toLowerCase()) ? t[0].toLowerCase() : null;
      govde = uAux ? t.slice(1) : t;
      yanlis = derece(G.pruefen(govde.join(' '), hP2, [], { lemma: true }), govde.join(' '), hP2);
      if (yanlis) tags.push(`Partizip: ${hP2}`);
      if (!uAux) { yanlis = Math.max(yanlis, 1); tags.push(`yardımcı fiil eksik: ${hAux}`); }
      else if (uAux !== hAux && !(auxAlt && auxLemma(uAux) === auxAlt && auxLemma(hAux) !== auxAlt)) {
        yanlis = Math.max(yanlis, 1);
        tags.push(auxLemma(uAux) !== auxLemma(hAux) ? `yardımcı fiil: ${auxLemma(hAux) === 'ist' ? 'sein' : 'haben'}` : `çekim: ${hAux}`);
      }
    } else {
      // yardımcı fiil zaten cümlede: yazıldıysa atılır, ama yanlışsa (hat gefahren ← sind … gefahren) hata (8.11: denetlenmeden atılıyordu)
      let auxHata = null;
      if (tur === 'p2' && t.length > 1 && auxLemma(t[0].toLowerCase())) {
        const ua = auxLemma(t[0].toLowerCase());
        const izin = auxK ? [auxK] : [v.aux, v.auxAlt].filter(Boolean), dogruAux = auxK || v.aux;
        if (izin.length && !izin.includes(ua)) auxHata = `yardımcı fiil: ${dogruAux === 'ist' ? 'sein' : 'haben'}`;
        govde = t = t.slice(1);
      }
      yanlis = derece(G.pruefen(t.join(' '), ht.join(' '), [], { lemma: true }), t.join(' '));
      if (yanlis) tags.push(`${et}: ${hedef}`);
      if (auxHata) { yanlis = Math.max(yanlis, 1); tags.push(auxHata); }
    }
    // biçim karıştı: fiilin başka bir biçimini yazdı (Partizip yerine Präteritum …)
    if (yanlis === 2) {
      const u = govde.join(' ').toLowerCase(), pr = G.praesensForms(v);
      const diger = [['mastar', v.inf], ['Präsens er/sie', pr[2]], ['Präsens ich', pr[0]], ['Präteritum', v.ptForm], ['Partizip', v.p2s]];
      const b = diger.find(([, f]) => f && f.toLowerCase() === u && !ht.map(x => x.toLowerCase()).includes(u));
      if (b) tags.push(`biçim karıştı: ${b[0]}`);
    }
    return { urteil: yanlis === 0 ? 'richtig' : yanlis === 1 ? 'fast' : 'falsch', tip: 'stamm', yanlis, tags, diff: G.pruefen(inp, hedef).diff, ziel: hedef };
  }
  function frageStamm(v) {
    const f = stammBicim(v), perf = f.et === 'Perfekt', etAd = perf ? 'Perfekt' : f.et === 'Präteritum' ? 'Präteritum' : 'Präsens';
    const m = kxSay(v.id), ad = [];
    (SAETZE[v.id] || []).concat(kalipListe(v.id, 99, 0), (v.bsp || []).map(de => ({ de, tr: '' }))).forEach(x => {
      if (!x || !x.de || !/[.!?]$/.test(x.de.trim()) || ad.some(y => y.x.de === x.de)) return;
      const tk = x.de.split(/\s+/), low = tk.map(w => aoTemiz(w).toLowerCase());
      if (tk.length < 3 || tk.length > 18) return;
      if (perf) {
        const p = v.p2s.toLowerCase(), j = low.indexOf(p);
        if (j < 0 || low.lastIndexOf(p) !== j) return;
        let a = -1;
        for (let i = j - 1; i >= 0; i--) if (auxLemma(low[i])) { a = i; break; }
        if (a < 0 || ![v.aux, v.auxAlt].includes(auxLemma(low[a]))) return;
        ad.push({ x, tk, bos: [a, j], hedef: `${low[a]} ${v.p2s}` });
      } else {
        const ff = String(f.ohne).toLowerCase(), j = low.indexOf(ff);
        if (j < 0 || low.lastIndexOf(ff) !== j) return;
        ad.push({ x, tk, bos: [j], hedef: f.ohne });
      }
    });
    const c = ad.length ? kxSec(v.id, ad, y => y.x.de, m) : null;   // aynı cümle 30 günde ≤ 2; kalmadıysa kısa çerçeve
    const tur = perf ? 'perf' : 'fin', sich = v.refl ? ' sich' : '', pre = v.pre ? ' … ' + v.pre : '';
    let soruHTML, hedef, cozumHTML, kontext, trSatir = '', frageT = '';
    if (c) {
      hedef = c.hedef; kontext = c.x.de; trSatir = c.x.tr || '';
      const text = c.tk.map((w, i) => c.bos.includes(i) ? w.replace(aoTemiz(w), '\u0001') : w).join(' ');
      soruHTML = deHTML(text).replace(/\u0001/g, '<span class="bosluk">_____</span>');
      frageT = text.replace(/\u0001/g, '___');
      cozumHTML = deHTML(c.x.de);
    } else if (perf) {
      hedef = `${v.aux} ${v.p2s}`;
      soruHTML = `er / sie <span class="bosluk">_____</span>${sich} <span class="bosluk">_____</span>`;
      cozumHTML = `er ${esc(v.aux)}${sich} <b>${esc(v.p2s)}</b>`;
    } else if (f.et === 'Präteritum') {
      hedef = f.ohne;
      soruHTML = `Gestern <span class="bosluk">_____</span> er${sich}${esc(pre)}.`;
      cozumHTML = `Gestern <b>${esc(f.ohne)}</b> er${sich}${esc(pre)}.`;
    } else {
      hedef = f.ohne;
      soruHTML = `er / sie <span class="bosluk">_____</span>${sich}${esc(pre)}`;
      cozumHTML = `er <b>${esc(f.ohne)}</b>${sich}${esc(pre)}`;
    }
    return {
      html: `<div class="tur"><span>fiil · ${etAd} · tek biçim</span></div>
        ${trSatir ? `<div class="soluk">${esc(trSatir)}</div>` : ''}<div class="soru${c ? '' : ' de'}">${soruHTML}</div>
        <div class="chips"><span class="chip vurgu">${esc(v.inf)} · ${esc(kurzTr(v.tr))}</span><span class="chip">${perf ? 'Perfekt: yardımcı fiil + Partizip' : etAd}</span></div>`,
      ziel: hedef, input: true, placeholder: perf ? 'z. B. ist gefahren' : f.et === 'Präteritum' ? 'z. B. fuhr' : 'z. B. fährt', modus: 'stamm', kontext,
      pruef: inp => stammTekPruef(v, hedef, inp, tur, etAd, c ? null : v.auxAlt),
      loesungHTML: () => cozumHTML,
      erkl: () => [`${esc(v.anz)}: ${stammFormen(v).map(x => 'er ' + esc(x.soll)).join(' · ')}`, MODALV.has(v.inf) ? 'Modal fiil: geçmiş zaman Präteritum ile' : perf ? (v.aux === 'ist' ? 'Perfekt <b>sein</b> ile (hareket / durum değişikliği)' : 'Perfekt <b>haben</b> ile') : '', perf ? p2Kural(v) : ''].filter(Boolean),
      frageText: `${v.inf} — ${etAd}${frageT ? ' | ' + frageT : ''}`,
    };
  }
  // dönüşlü zamir alıştırması (Kern: B3'te üçte bir): kısa cümle, özne ich / du (zamir sich'ten farklı); olmazsa çeviri cümlesi
  function frageRefl(v, lv) {
    if (G.NUR_3.includes(v.base) || v.base === 'einigen') {
      const q = frageUebersetzen(v, lv, SAETZE_REFL[v.id] || SAETZE[v.id] || []);
      if (!q) return null;
      q.html = q.html.replace('Almancaya çevir', 'dönüşlü fiil · Almancaya çevir');
      if (lv <= 1 && !zorAktif) q.html += `<div class="soluk">Dönüşlü zamir: ${v.refl === 'D' ? 'mir / dir / sich / uns / euch (Dativ)' : 'mich / dich / sich / uns / euch'}</div>`;
      q.modus = 'refl';
      return q;
    }
    const a = G.reflAufgabe(v, Math.random, Object.assign({ ozne: ['ich', 'du'] }, OPTS));
    return {
      html: `<div class="tur"><span>dönüşlü fiil · kısa cümle kur</span></div>
        <div class="gorev">
          <div class="gorev-satir"><span class="et">fiil</span><span><b>${esc(v.anz)}</b><span class="de-ipucu">${esc(v.tr)}</span></span></div>
          <div class="gorev-satir"><span class="et">kim · zaman</span><span><b>${esc(a.tr)}</b></span></div>
          ${a.objZeig ? `<div class="gorev-satir"><span class="et">nesne</span><span>${esc(a.objZeig)}</span></div>` : ''}
        </div>
        ${a.esHinweis ? '<div class="soluk">Akk nesne olarak <b>es</b> kullan (örnek: Ich sehe es mir an).</div>' : ''}`,
      ziel: a.satz, alts: a.alts, input: true, placeholder: a.typ === 'imp' ? 'z. B. Beeil dich!' : 'z. B. ich freue mich', modus: 'refl', kontext: a.satz, lvGercek: Math.min(lv, 1),
      pruef: inp => G.pruefen(inp, a.satz, a.alts),
      loesungHTML: () => deHTML(a.satz),
      erkl: () => a.erkl,
      frageText: `${v.anz} | ${a.tr}${a.objZeig ? ' | ' + a.objZeig : ''}`,
    };
  }

  function satzAusUebung(v, u, lv) {
    const p = u.prompt;
    const obj = p.objs.map(o => {
      if (o.frage) return `<span class="nesne"><b>?</b> <span class="soluk">(bunu soru kelimesiyle sor)</span></span>`;
      if (o.pron) return `<span class="nesne"><b>${esc(o.tr)}</b> <span class="soluk">(zamir)</span></span>`;
      const art = o.art.startsWith('die (Pl') ? 'pl' : o.art;
      const pre = [o.poss ? esc(o.poss) : '', o.indef ? '<span class="soluk">bir</span>' : '', o.adj ? esc(ADJ_TR[o.adj] || o.adj) : ''].filter(Boolean).join(' ');
      return `<span class="nesne">${pre ? pre + ' ' : ''}<b>${esc(kurzTr(o.tr))}</b> <span class="art art-${art}">${esc(o.art)}</span>${o.de ? `<span class="de-ipucu">${esc(o.de)}</span>` : ''}${o.bare ? ' <span class="soluk">(artikelsiz)</span>' : ''}</span>`;
    }).join('');
    let subj = p.subj ? `<b>${esc(p.subj)}</b>` : '';
    if (p.subjNP) { const a = p.subjNP.art.startsWith('die (Pl') ? 'pl' : p.subjNP.art; subj = `<b>${esc(kurzTr(p.subjNP.tr))}</b> <span class="art art-${a}">${esc(p.subjNP.art)}</span>${p.subjNP.de ? `<span class="de-ipucu">${esc(p.subjNP.de)}</span>` : ''}`; }
    return {
      html: `<div class="tur"><span>cümle kur · Türkçe → Almanca</span></div>
        <div class="gorev">
          <div class="gorev-satir"><span class="et">fiil</span><span><b>${esc(p.verb.tr)}</b>${p.verb.de ? `<span class="de-ipucu">${esc(p.verb.de)}</span>` : ''}</span></div>
          <div class="gorev-satir"><span class="et">özne</span><span>${subj}</span></div>
          ${obj ? `<div class="gorev-satir"><span class="et">nesne</span><span>${obj}</span></div>` : ''}
        </div>
        <div class="chips">${p.chips.map((c, i) => `<span class="chip ${i === 0 ? 'vurgu' : c === 'olumsuz' ? 'olumsuz' : ''}">${esc(c)}</span>`).join('')}</div>`,
      ziel: u.de, alts: u.alts, input: true, placeholder: 'Almanca cümle', kontext: u.de, modus: 'satz',
      pruef: inp => G.pruefen(inp, u.de, u.alts),
      loesungHTML: () => deHTML(u.de),
      erkl: () => u.erkl,
      frageText: `${p.verb.tr} | ${p.subj || (p.subjNP && p.subjNP.tr) || ''} | ${p.objs.map(o => o.tr).join(', ')} | ${p.chips.join(', ')}`,
    };
  }

  // ---------- Paketler ----------
  function paketNeu(pid) {
    const t = now();
    const p = pById[pid];
    if (!S.pakete[pid]) {
      S.pakete[pid] = { start: t };
      heuteM('paket').neu++;
      // kelimeler metin okunup boşluklara geçilince yarım öğe olur (paketWeiter); yalnız açıp çıkmak işaretlemez
    }
    save();
    return { typ: 'paket', pid, uid: pid + ':pak', schritt: 'liste', i: 0, erg: [], neuPaket: true, start: t, schrittStart: t };
  }
  function paketWiederholung(pid) {
    return { typ: 'paket', pid, schritt: 'luecke', i: 0, erg: [], neuPaket: false, schrittStart: now() };
  }
  // paket seçimi: yarıda kalan yeni paket → vadesi gelen paket tekrarı (S.pakete[pid].m) → yeni paket (günde bir)
  // paketSec ve Bugün kartı aynı karardan: { tur: 'offen' | 'vadeli' | 'yeni', p } ya da null
  function paketPlan() {
    const t = now();
    const offen = PAKETE.find(p => S.pakete[p.id] && !paketFertig(p.id));
    if (offen) return { tur: 'offen', p: offen };
    const vad = PAKETE.filter(p => S.pakete[p.id] && S.pakete[p.id].m && S.pakete[p.id].m.S && S.pakete[p.id].m.due <= t).sort((a, b) => S.pakete[a.id].m.due - S.pakete[b.id].m.due)[0];
    if (vad) return { tur: 'vadeli', p: vad };
    const bugunAcildi = PAKETE.some(p => S.pakete[p.id] && S.pakete[p.id].start && Kern.gun4(S.pakete[p.id].start) === Kern.gun4(t));
    const yeni = !bugunAcildi && PAKETE.find(p => !S.pakete[p.id]);
    return yeni ? { tur: 'yeni', p: yeni } : null;
  }
  function paketSec() {
    const t = now(), pl = paketPlan();
    if (!pl) return null;
    if (pl.tur === 'offen') return Object.assign(paketNeu(pl.p.id), { neuPaket: !S.pakete[pl.p.id].m });
    if (pl.tur === 'vadeli') return Object.assign(paketWiederholung(pl.p.id), { uid: pl.p.id + ':pak', id: pl.p.id, start: t });
    return paketNeu(pl.p.id);
  }
  function paketTextHTML(q, modus) {
    const p = pById[q.pid];
    return p.teile.map(x => {
      if (typeof x === 'string') return deHTML(x);
      const l = p.luecken[x];
      if (modus === 'lesen') return `<b class="pk-wort">${deHTML(l.form)}</b>`;
      if (x < q.i || (x === q.i && q.warte)) { const e = q.erg[x]; return `<span class="dolu ${e && e.urteil}">${deHTML(l.form)}</span>`; }
      if (x === q.i) return '<span class="bosluk aktiv">_____</span>';
      return '<span class="bosluk">_____</span>';
    }).join('');
  }
  // aktif boşluğun cümlesi (uzun metinde, özellikle telefonda, boşluk ekran dışında kalmasın)
  function aktiverSatz(q) {
    const p = pById[q.pid];
    let txt = '';
    p.teile.forEach(x => { txt += typeof x === 'string' ? x : x === q.i ? '\u0001' : x < q.i ? p.luecken[x].form : '\u0002'; });
    const pos = txt.indexOf('\u0001');
    const re = /[.!?][“”"»]?\s+/g;
    // kısaltma noktası cümle bitirmez (Dr. Becker, Nr. 5, z. B.)
    const kisalt = i => txt[i] === '.' && /(?:^|[\s(„])(?:Dr|Nr|Hr|Fr|Prof|Str|St|bzw|ca|evtl|vgl|z\.\s?B|d\.\s?h|u\.\s?a|[A-Za-zÄÖÜäöü])$/.test(txt.slice(0, i));
    let a = 0, m;
    while ((m = re.exec(txt)) && m.index < pos) if (!kisalt(m.index)) a = m.index + m[0].length;
    re.lastIndex = pos;
    let m2 = re.exec(txt);
    while (m2 && kisalt(m2.index)) m2 = re.exec(txt);
    const satz = txt.slice(a, m2 ? m2.index + m2[0].length : txt.length).trim();
    return deHTML(satz).replace('\u0001', '<span class="bosluk aktiv">_____</span>').replace(/\u0002/g, '<span class="bosluk">___</span>');
  }
  function paketHinweis(id) {
    const k = kind(id);
    if (k === 'n') { const n = byId[id]; return `<span class="chip vurgu">${esc(kurzTr(n.tr))} · <span class="art art-${n.plOnly ? 'pl' : n.art}">${n.plOnly ? 'die (Pl.)' : n.art}</span></span>`; }
    if (k === 'v') return `<span class="chip vurgu">${esc(kurzTr(vById[id].tr))} · fiil (çekimli yaz)</span>`;
    return `<span class="chip vurgu">${esc(kurzTr(wById[id].tr))} · ${esc(KL_TR[wById[id].kl])}</span>`;
  }
  function paketRender(q) {
    const p = pById[q.pid];
    const kopf = `<div class="tur"><span class="${q.neuPaket ? 'yeni' : ''}">${q.neuPaket ? 'yeni paket' : 'paket tekrarı'}</span><span>${esc(p.titel)} · ${esc(p.titelTr)}</span></div>`;
    let h = kopf;
    if (q.schritt === 'liste') {
      h += `<div class="soru">Bu sahnenin kelimeleri</div><div class="paket-liste">${p.items.map(id => `<div><span class="de">${deItemHTML(id)}</span><span class="soluk">${esc(kurzTr(trOf(id)))}</span></div>`).join('')}</div>
        <div class="sira"><button class="btn ana" data-act="paket-weiter" type="button">Metni oku <kbd>Enter</kbd></button><span class="soluk">Bir kez sesli oku, anlamlarına bak.</span></div>`;
    } else if (q.schritt === 'lesen') {
      h += `<div class="paket-text">${paketTextHTML(q, 'lesen')}</div>
        <details class="ceviri"><summary>Türkçesini göster</summary><p>${esc(p.tr)}</p></details>
        <div class="sira"><button class="btn ana" data-act="paket-weiter" type="button">Boşluklara geç <kbd>Enter</kbd></button></div>`;
    } else if (q.schritt === 'luecke') {
      const l = p.luecken[q.i];
      h += `<div class="paket-text">${paketTextHTML(q, 'luecke')}</div>
        <div class="pk-satz">${aktiverSatz(q)}</div>
        <div class="chips"><span class="chip">${q.i + 1} / ${p.luecken.length}</span>${paketHinweis(l.id)}${!q.neuPaket && q.i === 0 && !q.gelesen ? '<button class="btn mini" data-act="paket-lesen" type="button" title="Önce okursan paket notu en fazla “küçük hata” olur">Önce metni oku</button>' : ''}</div>
        <form class="cevap" id="paket-form" autocomplete="off"><input id="cevap" type="text" enterkeyhint="go" spellcheck="false" autocapitalize="off" autocomplete="off" placeholder="boşluktaki kelime (metindeki biçimiyle)" aria-label="Boşluk"><button class="btn ana" type="submit">Kontrol <kbd>Enter</kbd></button></form>
        <div id="sonuc"></div>`;
    } else {
      const ok = q.erg.filter(e => e.urteil === 'richtig').length, fast = q.erg.filter(e => e.urteil === 'fast').length;
      h += `<div class="bos"><div class="buyuk">${ok + fast} / ${p.luecken.length}</div>
        <div class="soluk">${ok} doğru, ${fast} küçük hata, ${p.luecken.length - ok - fast} yanlış.${q.neuPaket ? ' Yeni kelimeler tekrar listene eklendi; birkaç gün içinde bu metin tekrar gelecek.' : ''}</div>
        <div class="sira">${devamBtn('act', 'paket-weiter')}</div></div>`;
    }
    kart.innerHTML = h;
    tastatur();
    const i = $('#cevap'); if (i) i.focus();
  }
  function paketWeiter() {
    const q = aktuell;
    if (!q || q.typ !== 'paket') return;
    q.oto = null;   // elle geçildiyse eski geri sayım sonraki boşluğa taşınmasın
    const t = now();
    if (q.schritt === 'liste' || q.schritt === 'lesen') {
      // okumadan geçmeye karşı: liste 3 sn, metin kelime başına 0,15 sn (6–15 sn)
      const min = q.schritt === 'liste' ? 3000 : Math.min(15000, Math.max(6000, paketWoerter(q.pid) * 150));
      if (t - q.schrittStart < min) { flash('Biraz daha oku…'); return; }
      q.schritt = q.schritt === 'liste' ? 'lesen' : 'luecke'; q.schrittStart = t;
      // pakette yeni olan kelimeler (listede ve metinde görüldü): yarım öğe, yeni sıranın başında kısa tanıtım + mini soru
      if (q.schritt === 'luecke' && q.neuPaket) { pById[q.pid].items.forEach(id => ogeYarim(id, 'paket')); save(); }
      paketRender(q); return;
    }
    if (q.schritt === 'luecke' && q.warte) {
      q.warte = false; q.i++;
      if (q.i >= pById[q.pid].luecken.length) paketAbschluss(q); else paketRender(q);
      return;
    }
    if (q.schritt === 'ende') zeige();
  }
  const paketWoerter = pid => pById[pid].teile.map(x => typeof x === 'string' ? x : 'x').join('').split(/\s+/).filter(Boolean).length;
  function paketPruefen(input) {
    const q = aktuell;
    if (!q || q.schritt !== 'luecke' || q.warte) return;
    const p = pById[q.pid], l = p.luecken[q.i];
    const leer = istMuell(input);
    // 8.11: turdaki boşluk kontrolüyle aynı kurallar (bosA → G.bosPruef): yazım / harf yer değiştirmesi → fast 'yazım', aynı kelimenin başka eki →
    // fast 'çekim', başına artikel → fast 'fazla artikel' (isimde de fiilde de en çok küçük hata), başka kelime (Zugx, Zucker) → yanlış;
    // ae / oe / ue / ss tam doğru, umlaut eksik → 'umlaut'; isim küçük harfle (artikel atılmış hâliyle bakılır) → fast 'büyük harf'
    let r = leer ? { urteil: 'falsch', tags: ['boş / rastgele'] } : bosA(input, l.form, null, l.id);
    if (!leer && r.urteil === 'falsch') { const r2 = uPruef(input, l.form, null, l.id); if (r2.cekim) r = { urteil: 'fast', tip: 'cekim', tags: ['çekim'] }; else if (r2.karisma) r = { urteil: 'fast', tip: 'karisma', tags: [r2.hinweis] }; else if (r2.esAnlam) r = { urteil: 'fast', tip: 'cumleYapi', tags: ['eş anlamlı'] }; }
    // yanlışta "artikel/çekim" (ilk üç harfi aynı başka kelime: Zugx) yanıltıcı: farklı kelime
    if (!leer && r.urteil === 'falsch') { const t2 = (r.tags || []).filter(x => !['artikel/çekim', 'yazım', 'umlaut/ß', 'groß/klein'].includes(x)); r = Object.assign({}, r, { tags: t2.length ? t2 : ['farklı'] }); }
    q.erg[q.i] = { urteil: r.urteil, input };
    q.warte = true;
    session.q++;
    zaehlen({ ungezaehlt: leer, typ: 'pak' }, r.urteil);
    dikkatNotieren(r.urteil !== 'falsch', leer);
    let kopf = '';
    if (!leer && S.items[l.id] && gueltig(l.id + ':x')) {
      const tip = r.urteil === 'richtig' ? 'dogru' : r.urteil === 'fast' ? (r.tip || 'yazim') : 'yanlis';
      kopf = hafizaYaz({ id: l.id, sel: { b: 3 }, bicim: 'metin', antwort: input, ziel: l.form }, { bicim: 'metin', tip }, now(), { yan: true, log: false, kaynak: q.pid }).kopf;
    }
    logEintrag({ modus: 'paket', id: q.pid + ':' + q.i, item: label(l.id), frage: p.titel, antwort: input, ergebnis: r.urteil, loesung: l.form, notiz: [kopf].concat(r.tags, leer ? ['sayılmadı'] : []).filter(Boolean).join(' | ') });
    paketRender(q);
    $('#cevap').disabled = true;
    $('#sonuc').innerHTML = `<div class="sonuc ${r.urteil}"><div class="baslik">${{ richtig: '✓ Doğru', fast: '≈ Küçük hata', falsch: '✗ Yanlış' }[r.urteil]}${r.urteil === 'fast' && (r.tags || []).length ? `<span class="etiketler">${r.tags.map(t => `<span class="etiket">${esc(t)}</span>`).join('')}</span>` : ''}</div>
      ${r.urteil !== 'richtig' ? `<div class="satir"><span class="et">doğrusu</span><span class="deger">${deHTML(l.form)} <span class="soluk">(${esc(label(l.id))})</span></span></div>${kancaHTML(l.id)}` : ''}
      ${devamBtn('act', 'paket-weiter', r.urteil === 'richtig' ? otoMs() : 0)}</div>`;
    kart.classList.add('cevaplandi');
    if (r.urteil === 'richtig') { const i0 = q.i; otoGec(q, () => { if (q.warte && q.i === i0) paketWeiter(); }); }
    save();
  }
  function paketAbschluss(q) {
    const t = now(), p = pById[q.pid];
    const punkte = q.erg.reduce((a, e) => a + (e.urteil === 'richtig' ? 1 : e.urteil === 'fast' ? 0.6 : 0), 0) / p.luecken.length;
    let g = punkte >= 0.9 ? 3 : punkte >= 0.6 ? 2 : 1;
    if (q.gelesen && g > 2) g = 2;  // tekrarda önce metni okuduysa: ipuçlu hatırlama
    const uid = q.pid + ':pak';
    // paket hafızası (S.pakete[pid].m): metnin puanından not; günde tek yazım; erken üretim kapısı pakette yok; gölge kart
    const pk = S.pakete[q.pid] = S.pakete[q.pid] || {};
    if (!(pk.m && pk.m.gun === Kern.gun4(t))) {
      const h = pk.m && pk.m.S ? Object.assign({}, pk.m, { pk: 2 }) : null;
      pk.m = Object.assign(Kern.guncelle(h, g, t, S.einst.ret, 0, { kapisiz: true }), { gun: Kern.gun4(t) });
      delete pk.m.pk; delete pk.m.pkGun;
      Kern.golge(S, q.pid, 'pak', pk.m, t);
    }
    pk.zuletzt = t; pk.fertig = true;
    q.schritt = 'ende';
    logEintrag({ modus: 'paket', id: uid, item: p.titel, frage: q.neuPaket ? 'yeni paket' : 'paket tekrarı', antwort: '', ergebnis: g === 3 ? 'richtig' : g === 2 ? 'fast' : 'falsch', loesung: '', notiz: `puan:${Math.round(punkte * 100)}${q.gelesen ? ' | önce okudu' : ''}` });
    save();
    paketRender(q);
  }

  // ================= Serbest yazma =================
  // 3–4 günde bir: konu + öğrendiğin kelimelerden 5 zorunlu kelime; metin log'a gider, Claude düzeltir
  const YAZMA_ARA = 1;
  const sonText = () => (S.texte || []).reduce((a, x) => Math.max(a, x.zeit), 0);
  const yazmaFaellig = () => Object.keys(S.items).length >= 30 && now() - sonText() >= YAZMA_ARA * DAY;
  function aufgabeWaehlen(anders) {
    const done = new Set((S.texte || []).map(x => x.id));
    let c = AUFGABEN.filter(a => !done.has(a.id) && a.thema === themaId());
    if (!c.length) c = AUFGABEN.filter(a => !done.has(a.id));
    if (!c.length) c = AUFGABEN.slice();
    if (anders && session.aufgabe) { const f = c.filter(a => a.id !== session.aufgabe.id); if (f.length) c = f; }
    return pick(c);
  }
  // zorunlu kelimeler yalnız görevin konusundan: önce öğrendiklerin (yeniler önde), eksikse konunun diğer kelimeleri
  function pflichtWoerter(a) {
    const th = thById[a.thema];
    if (!th) return [];
    const ids = th.items.filter(id => gueltig(id + ':x'));
    const gelernt = ids.filter(id => S.items[id]).sort((x, y) => S.items[y].seit - S.items[x].seit);
    const rest = shuffle(ids.filter(id => !S.items[id]));
    return shuffle(gelernt.slice(0, 8)).slice(0, 5).concat(rest).slice(0, 5);
  }
  function yazmaRender(anders) {
    if (!AUFGABEN.length) { kart.innerHTML = '<div class="bos">Yazma görevi yok.</div>'; return; }
    if (!session.aufgabe || anders) { session.aufgabe = aufgabeWaehlen(anders); session.pflicht = pflichtWoerter(session.aufgabe); }
    const a = session.aufgabe, teile = a.de.split(' · ');
    aktuell = { typ: 'yazma', id: a.id };
    const heute = bugunM('yazma').n;
    $('#durum-satiri').innerHTML = '';
    kart.innerHTML = `<div class="tur"><span class="yeni">yazma</span><span>${esc({ email: 'arkadaşa e-posta', forum: 'forumda görüş', formell: 'resmî e-posta' }[a.typ] || a.typ)} · en az ${a.min} kelime${thById[a.thema] ? ' · ' + esc(thById[a.thema].tr) : ''}</span></div>
      ${heute ? '<div class="sonuc richtig"><div class="baslik">✓ Bugün bir metin gönderdin.</div><div class="soluk">İstersen bir tane daha yazabilirsin. Claude\'a "sonuçlarıma bak" de, düzeltir.</div></div>' : ''}
      <div class="soru" style="font-size:1.1rem;font-weight:400">${esc(teile[0])}</div>
      ${teile.length > 1 ? `<ul class="erkl">${teile.slice(1).map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
      <div class="soluk">${esc(a.tr)}</div>
      ${session.pflicht.length ? `<div class="chips"><span class="soluk">Şu kelimeleri kullanmaya çalış:</span>${session.pflicht.map(id => `<span class="chip vurgu">${deItemHTML(id)}</span>`).join('')}</div>` : ''}
      <textarea id="metin" rows="9" spellcheck="false" placeholder="Liebe / Lieber …, Sehr geehrte Damen und Herren, …" style="width:100%;font:inherit;font-size:1.05rem;padding:.7rem .9rem;border-radius:10px;border:2px solid var(--line);background:var(--surface-2)"></textarea>
      <div class="sira" style="margin:0"><span class="soluk" id="metin-say">0 kelime</span>
        <button class="btn ana" data-act="metin-gonder" type="button">Gönder</button>
        <button class="btn" data-act="metin-baska" type="button">Başka konu</button>
        <button class="btn" data-act="kalip-panel" type="button">Kalıplar</button></div>
      <div id="kalip-panel" hidden><div class="soluk">Kalıba bas: metne eklenir. Üzerine gelince Türkçesi görünür.</div>${yazmaKalipHTML(a)}</div>`;
    tastatur();
    const ta = $('#metin');
    try { ta.value = localStorage.getItem('almanca-tekrar-taslak-' + a.id) || ''; } catch (e) { /* yok */ }
    const say = () => { const n = ta.value.trim() ? ta.value.trim().split(/\s+/).length : 0; $('#metin-say').textContent = `${n} kelime${n < a.min ? ` (en az ${a.min})` : ' ✓'}`; return n; };
    ta.addEventListener('input', () => { say(); try { localStorage.setItem('almanca-tekrar-taslak-' + a.id, ta.value); } catch (e) { /* yok */ } });
    say();
  }
  function metinGonder() {
    const a = session.aufgabe, ta = $('#metin');
    if (!a || !ta) return;
    const text = ta.value.trim(), n = text ? text.split(/\s+/).length : 0;
    if (n < Math.round(a.min * 0.6)) { flash(`Biraz daha yaz: en az ${a.min} kelime (şu an ${n}).`); return; }
    const kullan = session.pflicht.filter(id => text.toLowerCase().includes((kind(id) === 'n' ? byId[id].lemma : kind(id) === 'v' ? vById[id].inf.replace(/^sich /, '') : wById[id].de).toLowerCase().slice(0, 5)));
    S.texte = S.texte || [];
    S.texte.push({ zeit: now(), id: a.id });
    heuteM('yazma').n++; xpEkle(50);
    logEintrag({ modus: 'text', id: a.id, item: a.thema, frage: a.de, antwort: text.replace(/\s*\n+\s*/g, ' ¶ '), ergebnis: 'neu', loesung: '',
      notiz: `kelime:${n} | zorunlu:${session.pflicht.map(label).join(', ')} | kullandı:${kullan.length}/${session.pflicht.length}` });
    try { localStorage.removeItem('almanca-tekrar-taslak-' + a.id); } catch (e) { /* yok */ }
    ghSync(true, { zorla: true });
    save();
    session.aufgabe = null;
    kart.innerHTML = `<div class="bos"><div class="buyuk">Gönderildi ✓</div><div class="soluk">${n} kelime. Claude cümle cümle düzeltir; düzeltme birkaç dakika sonra Geçmiş'te görünür (gece de kendiliğinden bakar).</div>
      <div class="sira"><button class="btn ana" data-act="claude-gonder" type="button">Claude'a şimdi gönder</button><button class="btn" data-modus="akis" type="button">Çalış'a dön</button></div></div>`;
    renderPlan();
  }

  // ================= Kalıplar =================
  // Fiillerin günlük kullanımı (soru yok): öğrendiğin fiiller önce; "yazmaya ekle" dediklerin yazma ekranında da çıkar
  const KAL = window.KALIPLAR || { yazma: {}, fiil: {} };
  function kalipFiiller() {
    // şimdilik yalnız B1 fiilleri (A1/A2 yok); en son öğrendiğin önce, sonra henüz öğrenmediğin B1 fiilleri
    const ids = Object.keys(KAL.fiil).filter(id => vById[id] && vById[id].tier === 3);
    const gelernt = ids.filter(id => S.items[id]).sort((a, b) => (S.items[b].seit || 0) - (S.items[a].seit || 0));
    return gelernt.concat(ids.filter(id => !S.items[id]));
  }
  function kalipRender() {
    aktuell = { typ: 'kalip' };
    $('#durum-satiri').innerHTML = '';
    const ids = kalipFiiller(), seite = session.kalipSeite || 0, fav = S.kalipFav || {};
    const N = 12, teil = ids.slice(seite * N, seite * N + N);
    kart.innerHTML = `<div class="tur"><span class="yeni">kalıplar</span><span>${ids.length} fiil · ${seite * N + 1}–${Math.min(ids.length, seite * N + N)} · B1 fiilleri, son öğrendiğin önce</span></div>
      <div class="kalip-grid">${teil.map(id => `<div class="kalip-fiil"><div class="soru de" style="font-size:1.2rem">${esc(vById[id].anz)} <span class="soluk" style="font-weight:400">${esc(vById[id].tr)}</span></div>
        <ul class="ornekler">${KAL.fiil[id].map((k, i) => `<li>${deHTML(k.de)}<br><span class="soluk">${esc(k.tr)}</span> <button class="fav-btn${fav[id + ':' + i] ? ' an' : ''}" data-fav="${id}:${i}" type="button" title="Yazma ekranında göster">${fav[id + ':' + i] ? '✓ yazmada' : '+ yazmaya ekle'}</button></li>`).join('')}</ul></div>`).join('')}</div>
      <div class="sira">${seite ? '<button class="btn" data-act="kalip-zurueck" type="button">← Önceki</button>' : ''}${(seite + 1) * N < ids.length ? `<button class="btn ana" data-act="kalip-weiter" type="button">Sonraki ${N} fiil →</button>` : ''}</div>`;
    tastatur();
    if (!session.kalipGesehen) { session.kalipGesehen = true; heuteM('kalip').n++; save(); }
  }
  // yazma ekranı için: görev türü + konu + eklenen fiil kalıpları
  function yazmaKalipHTML(a) {
    const fav = S.kalipFav || {};
    const fl = Object.keys(fav).filter(k => fav[k]).map(k => { const [id, i] = k.split(':'); return (KAL.fiil[id] || [])[+i]; }).filter(Boolean);
    const blok = (titel, l) => l && l.length ? `<div class="soluk" style="margin-top:.4rem">${esc(titel)}</div><div class="chips">${l.map(k => `<button class="chip" data-einfuegen="${esc(k.de)}" type="button" title="${esc(k.tr)}">${esc(k.de)}</button>`).join('')}</div>` : '';
    return blok({ email: 'E-posta kalıpları', forum: 'Görüş kalıpları', formell: 'Resmî e-posta kalıpları' }[a.typ] || 'Kalıplar', KAL.yazma[a.typ]) +
      blok(`Konu: ${thById[a.thema] ? thById[a.thema].tr : a.thema}`, KAL.yazma[a.thema]) + blok('Eklediğin fiil kalıpları', fl);
  }

  // ================= Okuma =================
  // Paket metinleri + doğru/yanlış soruları; kelimeye basınca anlamı. Son günlerde öğrendiğin kelimeleri en çok içeren metin önce.
  const LESEN = window.LESEN || {};
  let _formIdx = null;
  function formIdx() {
    if (_formIdx) return _formIdx;
    const m = _formIdx = new Map();
    const add = (f, id) => { if (f && !m.has(f)) m.set(f, id); };
    // isim: tekil + Genitiv (-s / -es), n-Deklination'da -n / -en, çoğul + Dativ -n (çoğul -n / -s ile bitmiyorsa); uydurma biçim yok
    // (Regen + n = "Regenn" sözlükte olunca yazım hatası "regenn" başka kelime sayılıyordu; 8.11)
    NL.forEach(n => {
      // Genitiv yalnız der / das isimde (-s; -es ünlüyle bitmeyende), n-Deklination'da -n / -en
      const gen = n.art === 'die' || n.plOnly ? [] : (/[sßxz]$/.test(n.lemma) ? [] : ['s']).concat(/[aeiouäöüy]$/.test(n.lemma) ? [] : ['es']);
      if (n.lemma) [''].concat(gen, n.weak || n.falle ? ['n', 'en'] : []).forEach(e => add(n.lemma + e, n.id));
      if (n.plf) ['', /[ns]$/.test(n.plf) ? '' : 'n'].forEach(e => add(n.plf + e, n.id));
    });
    // ayrılabilen ya da çok kelimeli fiil (abfahren, bekannt geben): yalnız mastar ve Partizip; çekimli hâli ("fährt … ab") tek kelimeden tanınmaz,
    // yoksa metindeki "fährt" abfahren sanılır. Önce öneksiz fiiller (fahren) kendi formlarını alır.
    const sirali = VERBEN.filter(v => !v.pre).concat(VERBEN.filter(v => v.pre));
    sirali.filter(v => v.frmDrill).concat(sirali).forEach(v => {
      if (v.pre) { [v.inf, v.p2s].forEach(x => add(x, v.id)); return; }
      const f = G.praesensForms(v);
      [v.inf, v.p2s, v.base].concat(f).forEach(x => add(x, v.id));
      // Präteritum: machte → machtest / machten / machtet, kam → kamst / kamen / kamt (uydurma "kamn", "machteen" yok)
      if (v.ptForm) (/e$/.test(v.ptForm) ? ['', 'st', 'n', 't'] : ['', 'st', 'en', 't']).forEach(e => add(v.ptForm + e, v.id));
    });
    // diğer kelimeler: çok kelimeli ifadenin ilk kelimesi (ein bisschen → "eine", sich Mühe geben → "sich", den Faden verlieren → "den")
    // öğeye bağlanmaz; ek yalnız sıfat / zamirde, gerçek biçimleriyle (weil + e ≠ die Weile, seit + e ≠ die Seite; wBicimler)
    WOERTER.forEach(w => { if (!/[\s…]/.test(w.de.trim())) wBicimler(w).forEach(f => add(f, w.id)); });
    return m;
  }
  // diğer kelimenin gerçek çekim biçimleri (formIdx ve yazım sözlüğü lexSet; uydurma biçim yok: "hoche", "leisee", "etwaen" değil; 8.11)
  // sıfat: -e ile bitende -n/-r/-s/-m (leise → leisen), -el'de e düşer (dunkel → dunkle), -auer/-euer'de e düşer (teuer → teure),
  // hoch → hoh-; zamir: -er'de kök + ek (dieser → diese, jedem), -e'de -n/-r/-s/-m (andere → anderen), kein + ek; zarfta ek yok (yalnız gern → gerne)
  const AE = ['e', 'en', 'er', 'es', 'em'];
  function wBicimler(w) {
    const d = w.de.trim();
    if (w.kl === 'adj') {
      if (d === 'hoch') return [d].concat(AE.map(e => 'hoh' + e));
      if (/e$/.test(d)) return [d, d + 'n', d + 'r', d + 's', d + 'm'];
      if (/el$/.test(d) || /(au|eu)er$/.test(d)) { const k = d.slice(0, -2) + d.slice(-1); return [d].concat(AE.map(e => k + e)); }
      return [d].concat(AE.map(e => d + e));
    }
    if (w.kl === 'pron') {
      if (/^(dieser|jeder|welcher|jener)$/.test(d)) return [d].concat(AE.map(e => d.slice(0, -2) + e));
      if (/e$/.test(d)) return [d, d + 'n', d + 'r', d + 's', d + 'm'];
      if (d === 'kein') return [d].concat(AE.map(e => d + e));
      return [d];
    }
    if (w.kl === 'adv') return d === 'gern' ? [d, 'gerne'] : [d];
    return [d];
  }
  // metindeki kelime → öğe (8.11; kontextSaetze, aktSaetze, okumada kelimeye basma): büyük harften küçültme yalnız cümle
  // başında (ortadaki "Schienen" / "Unternehmen" / "Weile" isimdir: scheinen / unternehmen / weil değil); dönüşlü fiil, cümlede dönüşlü
  // zamir yoksa eşleşmez ("in einigen Gegenden" ≠ sich einigen). satz verilmezse zamir denetimi yok.
  function tokTemiz(t) { return String(t).replace(/^[„“"(‚‘»«]+|[.,!?;:“"”)…’‘»«]+$/g, ''); }
  function cumleBasi(ws, i) { return i === 0 || /[.!?:„“"]$/.test(ws[i - 1]) || /^[„“"]/.test(ws[i]); }
  // 1.1.2027 (cevap denetimi: "Würde man versuchen …" → die Würde, "ins Visier geraten" → raten, "selber" → selbe, "Stärke" → stärken,
  // "zählt … nach" → zählen, "friert … fest" → fest, e-posta çıktısı → der Ausdruck "ifade", "im tropischen Teil" → das Teil):
  //  · cümle başında büyük harf bilgi vermez: isim biçimi küçük harfle de bir kelimeyse (Würde / würde, Fragen / fragen) belirsiz → yok;
  //    düz cümlenin (soru / emir değil) başındaki kelime çekimli fiil sayılmaz (Stärke ist …, Schwimmen ist gesund);
  //  · aynı yazılan iki öğe (der Ausdruck ×2, der / das Teil) metinden ayırt edilemez → yok;
  //  · cümle ayrılabilen önekle bitiyorsa öneksiz fiil o cümlenin fiili değildir (zählen ≠ nachzählen); önekle aynı yazılan kelime (fest) de;
  //  · belli biçimler başka kelime: geraten (≠ raten), gefallen (≠ fallen), selber (≠ selbe), entfernt (uzak; ≠ entfernen), in der / aller Regel
  const METIN_YASAK = new Set(['geraten|raten', 'gefallen|fallen', 'selber|selbe', 'entfernt|entfernen']);
  const METIN_ONEK = new Set(['ab', 'an', 'auf', 'aus', 'bei', 'ein', 'fest', 'her', 'hin', 'los', 'mit', 'nach', 'vor', 'weg', 'zu', 'zurück', 'zusammen', 'weiter', 'teil', 'statt', 'durch', 'um']);
  const BAS_BELIRSIZ = new Set(['würde', 'würden', 'wäre', 'wären', 'hätte', 'hätten', 'könnte', 'könnten', 'müsste', 'sollte', 'essen', 'leben', 'laut', 'weg', 'dank', 'morgen', 'trotz', 'zeit', 'kraft', 'statt', 'teil', 'mal']);
  let _esYazilan = null;
  function esYazilan(x) {
    if (!_esYazilan) {
      const say = new Map(), ek = k => say.set(k, (say.get(k) || 0) + 1);
      NL.forEach(n => ek('n|' + n.lemma)); VERBEN.forEach(v => ek('v|' + v.inf)); WOERTER.forEach(w => ek('w|' + w.de));
      _esYazilan = new Set([...say].filter(([, n]) => n > 1).map(([k]) => k));
    }
    let l = ''; try { l = lemmaOf(x); } catch (e) { return false; }
    return _esYazilan.has(kind(x) + '|' + l);
  }
  function metinEsle(c, basta, satz) {
    const m = formIdx(), kucuk = c.charAt(0).toLowerCase() + c.slice(1);
    let x = m.get(c) || null;
    if (basta) {
      if (x && kind(x) === 'n' && kucuk !== c && (m.has(kucuk) || BAS_BELIRSIZ.has(kucuk))) return null;
      if (!x) {
        x = m.get(kucuk) || null;
        if (x && kucuk !== c && kind(x) === 'v' && satz != null && !/[?!][“”"]?\s*$/.test(String(satz))) return null;
      }
    }
    if (!x) return null;
    if (satz != null && kind(x) === 'v' && vById[x] && vById[x].refl && !/\b(sich|mich|dich|uns|euch)\b/i.test(satz)) return null;
    let lem = ''; try { lem = String(lemmaOf(x) || ''); } catch (e) { lem = ''; }
    if (METIN_YASAK.has(c.toLowerCase() + '|' + lem.replace(/^sich(\(D\))?\s+/, '')) || esYazilan(x)) return null;
    if (satz != null) {
      const st = String(satz), son = tokTemiz(st.trim().split(/\s+/).pop() || '').toLowerCase();
      if (METIN_ONEK.has(son) && son !== c.toLowerCase() && kind(x) === 'v' && vById[x] && !vById[x].pre && c !== vById[x].inf && c !== vById[x].p2s) return null;
      if (METIN_ONEK.has(son) && son === c.toLowerCase() && kind(x) === 'w') return null;
      if (lem === 'Regel' && /\bin (der|aller) Regel\b/.test(st)) return null;
    }
    return x;
  }
  const wortSuchen = (t, basta, satz) => metinEsle(tokTemiz(t), !!basta, satz);
  // Okuma metinleri Klexikon, DW ve Goethe'den; seçili konu ve son öğrendiğin kelimelerin konusu önce
  const LT = (window.LESETEXTE || []).map((t, i) => Object.assign({ id: 'k' + i, quelle: 'Klexikon' }, t))
    .concat((window.LESETEXTE_DW || []).map(t => Object.assign({}, t, { id: 'dw' + t.id })))
    .concat((window.GOETHE_LESEN || []));
  const GL_OPT = { rf: () => [['richtig', 'Richtig'], ['falsch', 'Falsch']], jn: () => [['ja', 'Ja'], ['nein', 'Nein']],
    abc: a => a.o.map((o, i) => ['abc'[i], 'abc'[i] + ') ' + o]), zu: () => 'abcdefghi0'.split('').map(x => [x, x]) };
  function lesenWaehlen(anders) {
    const t = now(), g = S.gelesen || {};
    const son = {};
    Object.entries(S.items).forEach(([id, it]) => { if (t - (it.seit || 0) < 3 * DAY) (THEMA_VON[id] || []).forEach(th => { son[th] = (son[th] || 0) + 1; }); });
    // Goethe sınav metinleri Prüfung bölümüne ayrıldı (taze deneme kalsın); okuma havuzunda DW + Klexikon
    const havuz = LT.filter(x => !x.aufgaben);
    const c = havuz.filter(x => !g[x.id] && !(anders && session.lesen && session.lesen.id === x.id));
    const pool = c.length ? c : havuz;
    // Goethe (sınav görevleri), DW (B1 haber metinleri), Klexikon dönüşümlü; konu eşleşirse öne
    const puan = x => (x.thema && x.thema === S.einst.thema ? 5 : 0) + (son[x.thema] || 0) + (x.quelle !== session.lesenQ ? 4 : 0) + (x.aufgaben ? 1 : 0) + Math.random() * 2;
    return pool.slice().sort((a, b) => puan(b) - puan(a))[0];
  }
  function lesenRender(anders) {
    // fiil metninden gelen metin (session.lesenFv) okuma metni sayılmaz: yeniden seç
    if (!session.lesen || !session.lesen.text || anders || session.lesenFv || !session.lesenCevap) { session.lesen = lesenWaehlen(anders); session.lesenQ = session.lesen && session.lesen.quelle; session.lesenCevap = {}; session.lesenFv = false; }
    aktuell = { typ: 'lesen' };
    $('#durum-satiri').innerHTML = '';
    const L = session.lesen;
    if (!L) { kart.innerHTML = '<div class="bos">Okuma metni yok.</div>'; return; }
    const text = L.text.split('\n').map(par => '<p>' + esc(par).split(/(\s+)/).map(w => /\S/.test(w) ? `<span class="lw">${w}</span>` : w).join('') + '</p>').join('');
    const gl = (L.glossar || []).length ? `<details class="ceviri"><summary>DW sözlüğü (${L.glossar.length} kelime, Almanca açıklama)</summary><ul class="erkl">${L.glossar.map(g => `<li><b>${esc(g.de)}</b>: ${esc(g.erkl)}</li>`).join('')}</ul></details>` : '';
    kart.innerHTML = `<div class="tur"><span class="yeni">okuma</span><span>${esc(L.reihe || L.quelle)}${thById[L.thema] ? ' · ' + esc(thById[L.thema].tr) : ''} · bilmediğin kelimeye bas</span></div>
      <div class="soru">${esc(L.titel)}</div>${L.anweisung ? `<div class="soluk">${esc(L.anweisung)}${L.beispiel ? '<br>Beispiel: ' + esc(L.beispiel) : ''}</div>` : ''}
      ${L.audio ? `<div class="dinle"><audio controls preload="none" src="${esc(L.audio)}"></audio><span class="soluk">DW sesi: istersen okurken dinle</span></div>` : `<div class="sira"><button class="btn mini" data-act="lesen-oku" type="button">🔊 Sesli oku</button><button class="btn mini" data-act="lesen-oku-yavas" type="button">🐢 Yavaş</button></div>`}
      <div class="paket-text" id="lesen-text">${text}</div>
      <div id="lesen-wort" class="kural" hidden></div>
      ${gl}${L.aufgaben ? goetheAufgabenHTML(L) : ''}
      <div class="soluk">Kaynak: ${L.url ? `<a href="${esc(L.url)}" target="_blank" rel="noopener">${esc(L.quelle)}: ${esc(L.titel)}</a>` : esc(L.quelle) + ', ' + esc(L.reihe)}</div>
      <div class="sira">${L.aufgaben ? '' : devamBtn('act', 'lesen-fertig', 0, 'Okudum')}<button class="btn${L.aufgaben && Object.keys(session.lesenCevap).length === L.aufgaben.length ? ' ana' : ''}" data-act="lesen-baska" type="button">Başka metin</button></div>`;
    tastatur();
  }
  // ================= Ünite (kitaptaki konunun kelime listesi: bir günlük yoğun ezber) =================
  // 1) Ayırma: biliyorum / emin değilim / bilmiyorum. 2) Her kelime bir merdivenden geçer:
  //    tanıtım → anlam seçmeli → ters seçmeli (isimde artikelli) → (isim) der/die/das → cümlede boşluk → Türkçeden yazma → (düzensiz fiil) çekim.
  //    Biliyorum: yalnız boşluk + yazma; emin değilim: tanıtımsız. Yanlışta bir basamak geri, araya en az 6 soru.
  // 3) Araya: kelime kutulu boşluklu metin (2. turda kutusuz), eşleştirme, dinle-yaz, cümle dizme. 4) Sonunda yazma görevi ve tekrar sistemine aktarma.
  const UNITEN = window.UNITE || [];
  const uById = {};
  UNITEN.forEach(U => U.items.forEach(it => { uById[it.id] = it; }));
  const U_STUFEN = it => ['intro', 'mc', 'mcrev'].concat(it.typ === 'n' ? ['art'] : [], it.lk ? ['lk'] : [], ['typ'], it.formen ? ['formen'] : []);
  function uState(U) {
    const all = S.unite = S.unite || {};
    return all[U.id] = all[U.id] || { sort: {}, idx: {}, next: {}, done: {}, step: 0, texte: {}, runde: 1, fertig: false, uebernommen: false, sortI: 0 };
  }
  // kapanmış (@geschlossen ya da @bis tarihi geçmiş) ya da aktarılmış ünite artık gösterilmez
  const uZu = U => !!U.geschlossen || (!!U.bis && tag() > U.bis);
  // @inaktiv ünite (kitapta henüz gelmemiş Kapitel): Ayarlar'dan "Aç" denene kadar görünmez
  // elle açma / kapatma kalıcı: S.unite[id].aktiv (true / false) varsa o geçerli; yoksa dosyadaki @inaktiv
  const uOffen = U => { const st = S.unite && S.unite[U.id]; return st && typeof st.aktiv === 'boolean' ? st.aktiv : !U.inaktiv; };
  const uAktiv = U => uOffen(U) && !uZu(U) && !(S.unite && S.unite[U.id] && S.unite[U.id].uebernommen);
  function uAktivler() { return UNITEN.filter(uAktiv).sort((a, b) => (b.kapitel || 0) - (a.kapitel || 0)); }
  // ünite ekranı: birden çok açık ünite varsa seçilen (session.uniteSecili), yoksa kitapta şu an işlenen
  const uAktuell = () => { const l = uAktivler(); return l.find(U => U.id === session.uniteSecili) || l[0] || UNITEN[UNITEN.length - 1]; };
  // ünite kelimesi → ana listedeki öğe (isim / fiil / diğer kelime)
  function uMainId(it) {
    const kand = it.typ === 'n' ? NL.filter(x => label(x.id) === it.de).map(x => x.id)
      : it.typ === 'v' ? VERBEN.filter(v => v.anz === it.de || (v.inf === it.de.replace(/^sich /, '') && v.refl === (/^sich /.test(it.de) ? 'A' : v.refl))).map(v => v.id)
      : WOERTER.filter(w => label(w.id) === it.de).map(w => w.id);
    return kand[0] || null;
  }
  // en iyi Almanca ses: doğal / neural / premium sesler önce
  let _ses = null;
  // Ayarlar → "Almanca ses" (S.einst.sesAdi): seçilen ses cihazda varsa o; yoksa en iyisi
  const almancaSesler = () => (window.speechSynthesis ? speechSynthesis.getVoices() : []).filter(v => /^de/i.test(v.lang));
  function almancaSes() {
    const ad = S.einst.sesAdi;
    if (_ses && (!ad || _ses.name === ad)) return _ses;
    const vs = almancaSesler();
    if (ad) { const v = vs.find(x => x.name === ad); if (v) return (_ses = v); }
    // cihazdaki (yerel) ses önce: internetten gelen sesler (Google Deutsch, "Online (Natural)") geç başlıyor, bir sonraki soruya kayıyordu (24.10)
    const puan = v => (v.localService ? 20 : 0) + (/natural|neural|premium|enhanced|siri/i.test(v.name) ? 5 : 0) + (/de-DE/i.test(v.lang) ? 2 : 0);
    _ses = vs.sort((a, b) => puan(b) - puan(a))[0] || null;
    return _ses;
  }
  try { if (window.speechSynthesis) speechSynthesis.addEventListener('voiceschanged', () => { _ses = null; if (!$('#v-ayar').hidden) sesSeciciDoldur(); }); } catch (e) { /* yok */ }
  // Ayarlar → "Ses hızı" (S.einst.sesHiz): turdaki seslendirme; yavaş düğmeleri ayrı
  const SES_HIZLAR = [0.8, 0.9, 1, 1.1];
  const sesHizi = () => (SES_HIZLAR.includes(S.einst.sesHiz) ? S.einst.sesHiz : 0.9);
  // koşulsuz kes: internetten gelen ses henüz başlamadıysa speaking/pending false olabiliyor, sonra sonraki soruda çalıyordu
  let sesAktif = null;   // çalan / sıradaki okuma (kendiliğinden geçiş bitmesini bekler)
  const sesKes = () => { sesAktif = null; try { if (window.speechSynthesis) speechSynthesis.cancel(); } catch (e) { /* yok */ } };
  // çalıyor ya da sırada: speaking/pending'e güvenmez (geç başlayan seste ikisi de false olabiliyor); okuma bitene (onend) ya da 4 sn geçene dek
  let sesBas = 0;
  const sesCaliyor = () => !!sesAktif && now() - sesBas < 4000;
  // bitince (isteğe bağlı): okuma bitti ya da hata (dinleme sorusu şıkları o zaman açar); kesilen okumada çağrılmaz
  function sprich(text, rate, bitince) {
    try {
      const u = new SpeechSynthesisUtterance(text); u.lang = 'de-DE'; u.rate = rate || sesHizi();
      const v = almancaSes(); if (v) u.voice = v;
      u.onend = u.onerror = () => { const benim = sesAktif === u; if (benim) sesAktif = null; if (benim && typeof bitince === 'function') { try { bitince(); } catch (e) { /* yok */ } } };
      sesKes(); sesAktif = u; sesBas = now();
      // Chrome: cancel()'ın hemen ardından speak() yeni sesi yutabiliyor → kısa ara; bu arada soru değiştiyse (sesKes) hiç çalmaz
      setTimeout(() => { if (sesAktif === u) speechSynthesis.speak(u); }, 40);
    } catch (e) { flash('Bu tarayıcıda ses yok.'); }
  }
  const uLabel = it => it.de;
  const uNorm = s => (s || '').toLowerCase().replace(/[.,!?;:„“"()…]/g, '').replace(/\s+/g, ' ').trim()
    .replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss');
  // yazma kontrolü: tam doğru / küçük hata (artikel eksik, tek harf, umlaut) / yanlış
  // id (isteğe bağlı: metin / dinleme boşluğu): aynı öğenin başka biçimi (können → kann, regnet → geregnet) → çekim (küçük hata)
  // 8.11: sözlükte başka kelime olan yazım (legt → liegt, Staat → Stadt, verschieben → verschrieben) yazım değil, yanlış;
  // isim boşluğuna başına artikelle yazılan doğru isim (die Luft) → fast 'fazla artikel'
  const U_ART = /^(der|die|das|den|dem|des|ein|eine|einen|einem|einer|eines) /;
  function uPruef(eingabe, ziel, alts, id) {
    const r = uPruef0(eingabe, ziel, alts);
    // 5.12 (denetim): cümle başındaki küçük harfli kelime (manche ← Manche) hata değil; isimde küçük harf küçük hata kalır
    if (r.u === 'fast' && r.hinweis === 'büyük/küçük harf' && id && kind(id) !== 'n' && !/^[A-ZÄÖÜ]/.test(lemmaOf(id) || '')) return { u: 'richtig', hinweis: '' };
    // sözlük biçimi (artikel + isim) boşlukta da doğru, artikel ismin cinsiyetine uyuyorsa
    if (r.u === 'fast' && r.fazlaArt && id && kind(id) === 'n') { const a = bosArt(id, ziel), ad = String(eingabe || '').trim().split(/\s+/)[0]; if (a && G.artUyar && G.artUyar(a, ad)) return { u: 'richtig', hinweis: '' }; }
    if (r.u !== 'falsch' || !id) return r;
    const w = String(eingabe || '').trim();
    if (w.length >= 3 && !/\s/.test(w)) {
      const fi = formIdx(), bul = fi.get(w) || fi.get(w.toLowerCase()) || fi.get(w.charAt(0).toUpperCase() + w.slice(1));
      if (bul === id) return { u: 'fast', hinweis: 'çekim: ' + ziel, cekim: true };
    }
    if (esAnlamli(w, id) || anlamdasBul(id, w)) return { u: 'fast', hinweis: 'eş anlamlı: ' + ziel, esAnlam: true };
    return r;
  }
  // 15.11 (D10): metin boşluğunda geçerli eş anlamlı (warm yerine heiß, Änderung yerine Veränderung) küçük hata, anlam hafızası çökmesin.
  // Dar tutulur: yazılan sözlükte BAŞKA bir öğenin biçimi, aynı tür (isim / fiil / sıfat-zarf; edat, bağlaç, zamir yok) ve iki öğenin
  // ilk Türkçe anlamı birebir aynı (parantez dahil: können "-ebilmek" ≠ dürfen "-ebilmek (izinli olmak)"); ya da bilinen çift (ES_CIFT).
  const ES_CIFT = { 'Änderung': ['Veränderung', 'Veränderungen'], 'bewältigen': ['schaffen'] };
  const esIcerik = x => kind(x) === 'n' || kind(x) === 'v' || (kind(x) === 'w' && /^(adj|adv)$/.test((wById[x] || {}).kl || ''));
  const esIlk = x => String((kind(x) === 'v' ? (vById[x] || {}).tr : kind(x) === 'w' ? (wById[x] || {}).tr : (byId[x] || {}).tr) || '').split(/[;,]/)[0].trim().toLowerCase();
  const esLemma = x => (kind(x) === 'v' ? (vById[x] || {}).inf : kind(x) === 'w' ? (wById[x] || {}).de : (byId[x] || {}).lemma) || '';
  // aday öğenin biçimleri (isim: tekil / -s / -es / -n / -en / çoğul (+n); fiil: mastar, Präsens, Präteritum, Partizip; sıfat / zarf: wBicimler)
  function esBicimler(x) {
    const k = kind(x);
    if (k === 'n') { const n = byId[x]; if (!n) return []; return [n.lemma, n.lemma + 's', n.lemma + 'es', n.lemma + 'n', n.lemma + 'en'].concat(n.plf ? [n.plf, n.plf + 'n'] : []); }
    if (k === 'v') { const v = vById[x]; if (!v || v.pre) return v ? [v.inf, v.p2s] : []; const pt = v.ptForm ? (/e$/.test(v.ptForm) ? ['', 'st', 'n', 't'] : ['', 'st', 'en', 't']).map(e => v.ptForm + e) : []; return [v.inf, v.p2s, v.base].concat(G.praesensForms(v), pt); }
    const w = wById[x]; return w && !/[\s…]/.test(w.de.trim()) ? wBicimler(w) : [];
  }
  // aynı tür + ilk Türkçe anlamı aynı öğeler (tür|anlam → [id]); formIdx ilk kazanır (heiße → heißen fiili), bu yüzden adaylar anlamdan
  let _esGrup = null;
  const esGrup = () => {
    if (_esGrup) return _esGrup;
    _esGrup = new Map();
    [].concat(NL.map(n => n.id), VERBEN.map(v => v.id), WOERTER.map(w => w.id)).forEach(x => { if (!esIcerik(x)) return; const a = esIlk(x); if (!a) return; const k = kind(x) + '|' + a; (_esGrup.get(k) || _esGrup.set(k, []).get(k)).push(x); });
    return _esGrup;
  };
  function esAnlamli(eingabe, id) {
    const w = String(eingabe || '').trim().replace(U_ART, '');
    if (!id || w.length < 3 || /\s/.test(w) || kind(id) === 'p' || !esIcerik(id)) return false;
    const wn = uNorm(w), fi = formIdx(), diger = fi.get(w) || fi.get(w.toLowerCase()) || fi.get(w.charAt(0).toUpperCase() + w.slice(1));
    const lem = esLemma(id), ciftler = (ES_CIFT[lem] || []).concat(Object.keys(ES_CIFT).filter(k => ES_CIFT[k].includes(lem)));
    if (ciftler.some(c => uNorm(c) === wn || (diger && uNorm(c) === uNorm(esLemma(diger))))) return true;
    const a = esIlk(id); if (!a) return false;
    return (esGrup().get(kind(id) + '|' + a) || []).some(x => x !== id && esBicimler(x).some(f => f && uNorm(f) === wn));
  }
  // yazılanın hedeften farklı kelimesi sözlükte var mı (lemma / çoğul / fiil biçimi): öyleyse yazım hoşgörüsü yok (başka kelime ya da çekim → G.yakin)
  function uBaskaKelime(eingabe, c) {
    const L = lexSet(), ut = String(eingabe || '').toLowerCase().replace(/[.,!?;:„“"()…]/g, ' ').split(/\s+/).filter(Boolean), ct = String(c).split(' ');
    const fark = ut.length === ct.length ? ut.filter((w, i) => uNorm(w) !== ct[i]) : ut;
    return fark.some(w => L.has(w));
  }
  function uPruef0(eingabe, ziel, alts) {
    const e = uNorm(eingabe), cands = [ziel].concat(alts || []).map(uNorm);
    if (cands.includes(e)) {
      // noktalama ve ae/oe/ue/ss farkı hata değil (27.10: "…angekommen" noktasız küçük hata sayılıyordu); yalnız büyük/küçük harf farkı küçük hata
      const yal = x => (x || '').replace(/[.,!?;:„“"()…]/g, '').replace(/\s+/g, ' ').trim().replace(/Ä/g, 'Ae').replace(/Ö/g, 'Oe').replace(/Ü/g, 'Ue').replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss');
      const tam = [ziel].concat(alts || []).some(c => yal(c) === yal(eingabe));
      return { u: tam ? 'richtig' : 'fast', hinweis: tam ? '' : 'büyük/küçük harf' };
    }
    // tek kelime: G.kelimeSinifi varsa (kontrol ajanı, 8.11) sözlüklü tek karar: yazım / umlaut / çekim / başka kelime (null)
    const w1 = String(eingabe || '').trim();
    if (typeof G.kelimeSinifi === 'function' && w1 && !/\s/.test(w1)) {
      for (const c0 of [ziel].concat(alts || [])) {
        if (/\s/.test(String(c0).trim())) continue;
        const k = G.kelimeSinifi(w1, String(c0).trim());
        if (k === 'dogru') return { u: 'richtig', hinweis: '' };
        if (k === 'buyukKucuk') return { u: 'fast', hinweis: 'büyük/küçük harf' };
        if (k === 'umlaut') return { u: 'fast', hinweis: 'umlaut: ' + ziel, umlaut: true };
        if (k === 'yazim') return { u: 'fast', hinweis: 'yazım: ' + ziel };
        if (k === 'cekim') return { u: 'fast', hinweis: 'çekim: ' + ziel, cekim: true };
        if (k === 'karisma') return { u: 'fast', hinweis: `karışma: „${w1}“ başka kelime`, karisma: true };
      }
      if (![ziel].concat(alts || []).some(c0 => /\s/.test(String(c0).trim()))) return { u: 'falsch', hinweis: '' };
    }
    for (const c of cands) {
      const ohneArt = c.replace(/^(der|die|das) /, '');
      if (ohneArt !== c && e === ohneArt) return { u: 'fast', hinweis: 'artikel eksik: ' + ziel };
      if (ohneArt !== c && /^(der|die|das) /.test(e) && e.replace(/^(der|die|das) /, '') === ohneArt) return { u: 'falsch', hinweis: 'artikel yanlış: ' + ziel };
      if (ohneArt === c && !/\s/.test(c) && U_ART.test(e) && e.replace(U_ART, '') === c && /^[A-ZÄÖÜ]/.test(String(ziel).trim())) return { u: 'fast', hinweis: 'fazla artikel: ' + ziel, fazlaArt: true };
      if (Math.abs(c.length - e.length) <= 1 && c.length > 4 && lev(c, e) <= 1 && !uBaskaKelime(eingabe, c)) return { u: 'fast', hinweis: 'yazım: ' + ziel };
    }
    // tek kelimelik boşlukta yer değiştirme / uzun kelimede iki harf (yazım) ya da aynı kelimenin başka eki (çekim; Aptheke → Apotheken)
    if (!/\s/.test(e)) for (const c of cands) { if (/\s/.test(c)) continue; const k = G.yakin(e, c); if (k) return { u: 'fast', hinweis: (k === 'yazim' ? 'yazım: ' : 'çekim: ') + ziel, cekim: k === 'cekim' }; }
    return { u: 'falsch', hinweis: '' };
  }
  // dikte kontrolü: yalnız eski ünite dikte dalı (v5'te ünite ekranı yalnız metin gösterir). 14.11: turdaki dikte ve js/dinle.js
  // (G.cumleKontrol'lü diktePruef) kaldırıldı; uPruef ile. Döner { u, hinweis, tags, kat, diff }.
  function diktatPruef(eingabe, ziel) {
    const r = uPruef(eingabe, ziel);
    return { u: r.u, hinweis: r.hinweis, tags: r.hinweis ? [r.hinweis] : [], kat: [], diff: [] };
  }
  function lev(a, b) {
    const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
    for (let j = 1; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return d[a.length][b.length];
  }
  const uZiel = it => it.de;
  const uAlts = it => {
    const a = [];
    if (/^sich /.test(it.de)) a.push(it.de.replace(/^sich /, ''));
    if (it.de === 'schätzen an') a.push('schätzen');
    if (it.de === 'gehören zu') a.push('gehören');
    if (it.de === 'seitdem') a.push('seit');
    if (/ sein$/.test(it.de)) a.push(it.de.replace(/ sein$/, ''));
    return a;
  };
  function uKarteHTML(it, mitSatz = true) {
    const art = it.typ === 'n' ? `<span class="art art-${it.art}">${it.art}</span> ${esc(it.lemma)}` : `<b>${esc(it.de)}</b>`;
    return `<div class="tanit-bas"><span class="kelime">${art}</span><span class="tr">${esc(it.tr)}</span></div>
      ${it.ex ? `<div class="soluk">${esc(it.ex)}</div>` : ''}
      ${mitSatz && it.bsp ? `<div class="u-satz">${deHTML(it.bsp)} <button class="btn mini" data-sprich="${esc(it.bsp)}" type="button">🔊</button><br><span class="soluk">${esc(it.bspTr)}</span></div>` : ''}`;
  }
  function uOptionen(U, it, feld) {
    const pool = shuffle(U.items.filter(x => x.id !== it.id && x[feld] !== it[feld] && (x.typ === it.typ || Math.random() < 0.3)));
    const out = [], seen = new Set([it[feld]]);
    for (const x of pool) { if (out.length >= 3) break; if (seen.has(x[feld])) continue; seen.add(x[feld]); out.push(x[feld]); }
    return shuffle(out.concat([it[feld]]));
  }
  // ünite metninde boşluk yalnız gördüğün (tanıtılmış / biliyorum dediğin) kelimelerde; görmediğin kelime metinde yazılı durur
  // metindeki çekimli biçim de kelimeye bağlanır (Knödeln → der Knödel, creme → eincremen, oberen → obere)
  function uKand(it) {
    const k = new Set(), add = x => { if (x && x.length >= 3) k.add(x.toLowerCase()); };
    [it.lk, it.lemma, it.de].forEach(add);
    it.de.replace(/^(sich|der|die|das) /, '').split(/[ …]+/).forEach(add);
    (it.ex.match(/[A-Za-zÄÖÜäöüß]+/g) || []).filter(x => !/^(hat|ist|sich|trennbar|Sg|Pl|an|auf|zu|für|von|vor|über|mit|nur|nicht|mir|Infinitiv|[GDA])$/i.test(x)).forEach(add);
    return [...k];
  }
  function uGesehen(U, st, f) {
    const g0 = f.toLowerCase(), gs = [g0].concat(g0.startsWith('ge') ? [g0.slice(2)] : []), stamm = c => c.replace(/(e?n|e?t)$/, '');
    const passt = i => uKand(i).some(c => gs.some(g => g === c || (stamm(c).length >= 4 && g.startsWith(stamm(c)) && g.length - stamm(c).length <= 4)));
    const it = U.items.find(i => i.lk === f || i.lemma === f || i.de === f || i.de.split(' ').slice(-1)[0] === f) || U.items.find(passt);
    return !it || uTanidik(st, it);
  }
  // ünite kelimesi tanıdık: ünitede çalışılmış (eski basamaklar) ya da ana listedeki öğesi tanıtılmış / hafızası var.
  // Bugün iş kartı ve ünite ekranı aynı sayacı kullanır.
  function uTanidik(st, it) {
    if (st.idx[it.id] != null || st.done[it.id]) return true;
    const mid = uMainId(it), x = mid && S.items[mid];
    return !!(x && (x.tanit || (x.m && x.m.S) || x.bekannt));
  }
  const uTanidikSay = U => { const st = uState(U); return U.items.filter(it => uTanidik(st, it)).length; };
  const uLuecken = (U, st, T) => T.teile.filter(x => typeof x !== 'string' && uGesehen(U, st, x.f)).map(x => x.f);
  function uText(U) {
    const st = uState(U);
    // 1. tur: kelime kutulu; 2. tur: kutusuz
    for (let r = st.runde; r <= 2; r++) {
      const i = U.texte.findIndex((t, i) => (st.texte[i] || 0) < r && uLuecken(U, st, t).length >= 3);
      if (i >= 0) { st.runde = r; return i; }
    }
    return null;
  }
  // ---- ekran ----
  function uniteRender() {
    const U = uAktuell();
    $('#durum-satiri').innerHTML = '';
    if (!U) { aktuell = { typ: 'unite' }; kart.innerHTML = '<div class="bos">Ünite yok.</div>'; return; }
    const st = uState(U), items = U.items;
    const tanidikN = uTanidikSay(U);
    const acik = uAktivler();
    const secici = acik.length > 1 ? `<div class="chips">${acik.map(x => `<button class="chip${x.id === U.id ? ' aktif' : ''}" data-unite-sec="${x.id}" type="button">${esc(x.titel)}</button>`).join('')}</div>` : '';
    const kopf = `${secici}<div class="tur"><span class="yeni">ünite</span><span>${esc(U.titel)} · ${tanidikN} / ${items.length} kelime tanıdık</span></div>
      <div class="u-bar"><div style="width:${Math.round(100 * tanidikN / items.length)}%"></div></div>`;
    // v5: "biliyor musun?" ayırması ve ünite basamakları yok; kelimeler turda (yeni sıranın başında) öğrenilir.
    // Burada: kelime listesi + boşluklu metinler + yazma görevleri. Yalnız metin alıştırması st.aktuell olarak sürer.
    const sel = st.aktuell && st.aktuell.art === 'text' ? st.aktuell : (st.aktuell = null);
    if (!sel) { uUebersicht(U, st, kopf); return; }
    aktuell = { typ: 'unite', sel };
    let h = '';
    if (sel.art === 'item') {
      const it = uById[sel.id], stufe = sel.stufe || (sel.stufe = U_STUFEN(it)[st.idx[it.id]]);
      if (stufe === 'intro') h = `<div class="soluk">yeni kelime · oku, dinle</div>${uKarteHTML(it)}<div class="sira"><button class="btn ana" data-act="u-weiter" type="button">Tamam <kbd>Enter</kbd></button></div>`;
      else if (stufe === 'mc' || stufe === 'mcrev' || stufe === 'art') {
        if (!sel.opts) sel.opts = stufe === 'mc' ? uOptionen(U, it, 'tr') : stufe === 'mcrev' ? uOptionen(U, it, 'de') : ['der', 'die', 'das'];
        const frage = stufe === 'mc' ? `<div class="soru buyuk-kelime">${esc(it.de)}</div><div class="soluk">anlamı ne?</div>` : stufe === 'mcrev' ? `<div class="soru buyuk-kelime">${esc(it.tr)}</div><div class="soluk">Almancası? (isimde artikele dikkat)</div>` : `<div class="soru buyuk-kelime">___ ${esc(it.lemma)}</div><div class="soluk">${esc(it.tr)} · der / die / das?</div>`;
        h = frage + `<div class="mc">${sel.opts.map((o, i) => `<button class="mc-opt${sel.cevap != null ? (o === (stufe === 'mc' ? it.tr : stufe === 'mcrev' ? it.de : it.art) ? ' ok' : i === sel.cevap ? ' yanlis' : '') : ''}" data-umc="${i}" type="button"${sel.cevap != null ? ' disabled' : ''}><kbd>${i + 1}</kbd> ${esc(o)}</button>`).join('')}</div>`;
      } else if (stufe === 'lk') {
        const satz = esc(it.bsp).replace(esc(it.lk), '<span class="bosluk">_____</span>');
        h = `<div class="soluk">cümlede boşluk · ${esc(it.tr)}${it.ex ? ' · ' + esc(it.ex) : ''}</div><div class="soru de">${satz} <button class="btn mini" data-sprich="${esc(it.bsp.replace(it.lk, '…'))}" type="button">🔊</button></div><div class="soluk">${esc(it.bspTr)}</div>
          <input id="cevap" class="cevap" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="boşluktaki kelime">`;
      } else if (stufe === 'typ') {
        h = `<div class="soluk">Türkçeden Almancaya yaz${it.typ === 'n' ? ' (artikeliyle)' : ''}</div><div class="soru buyuk-kelime">${esc(it.tr)}</div>${it.typ !== 'n' && it.ex && !it.formen ? `<div class="soluk">${esc(it.ex)}</div>` : ''}
          <input id="cevap" class="cevap" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${it.typ === 'n' ? 'der / die / das …' : 'Almanca'}">`;
      } else if (stufe === 'formen') {
        h = `<div class="soluk">düzensiz fiil · er-Präsens, Präteritum, Perfekt</div><div class="soru buyuk-kelime">${esc(it.de.replace(/^sich /, ''))}</div><div class="soluk">${esc(it.tr)}</div>
          <input id="cevap" class="cevap" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="z. B. fährt, fuhr, ist gefahren">`;
      }
    } else if (sel.art === 'text') {
      const T = U.texte[sel.t], mitBank = st.runde === 1;
      sel.werte = sel.werte || {};
      let k = 0;
      const body = T.teile.map(x => typeof x === 'string' ? esc(x) : !uGesehen(U, st, x.f) ? `<b class="u-frei" title="henüz görmediğin kelime">${esc(x.f)}</b>` : `<input class="u-luecke" data-ul="${k++}" size="${Math.max(6, x.f.length)}" autocomplete="off" autocapitalize="off" spellcheck="false" value="${esc(sel.werte[k - 1] || '')}">`).join('');
      const bank = shuffle(uLuecken(U, st, T));
      sel.bank = sel.bank || bank;
      h = `<div class="soluk">boşluklu metin · ${mitBank ? 'kelimeler kutuda' : '2. tur: kutu yok, hatırla'} · ${esc(T.tr)}</div><div class="soru">${esc(T.titel)}</div>
        ${mitBank ? `<div class="chips u-bank">${sel.bank.map(w => `<span class="chip">${esc(w)}</span>`).join('')}</div>` : ''}
        <div class="paket-text u-text-body">${body}</div>
        <div class="sira"><button class="btn ana" data-act="u-text-pruef" type="button">Kontrol et</button></div><div id="u-text-erg"></div>`;
    } else if (sel.art === 'match') {
      sel.links = sel.links || shuffle(sel.ids.slice()); sel.rechts = sel.rechts || shuffle(sel.ids.slice()); sel.paare = sel.paare || {};
      h = `<div class="soluk">eşleştir · Almanca ↔ Türkçe (önce soldan seç)</div><div class="u-match"><div>${sel.links.map(id => `<button class="btn u-m${sel.paare[id] ? ' ok' : ''}${sel.wahl === id ? ' aktif' : ''}" data-um="L${id}" type="button"${sel.paare[id] ? ' disabled' : ''}>${esc(uById[id].de)}</button>`).join('')}</div><div>${sel.rechts.map(id => `<button class="btn u-m${sel.paare[id] ? ' ok' : ''}" data-um="R${id}" type="button"${sel.paare[id] ? ' disabled' : ''}>${esc(uById[id].tr)}</button>`).join('')}</div></div>
        ${Object.keys(sel.paare).length === sel.ids.length ? `<div class="kural">Bitti · ${sel.fehler || 0} hata</div><div class="sira">${devamBtn('act', 'u-weiter')}</div>` : ''}`;
    } else if (sel.art === 'diktat') {
      const it = uById[sel.id];
      h = `<div class="soluk">dinle–yaz · 🔊'ye bas, duyduğun cümleyi yaz (istediğin kadar dinle)</div><div class="sira"><button class="btn ana" data-sprich="${esc(it.bsp)}" type="button">🔊 Dinle</button></div>
        <input id="cevap" class="cevap" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="duyduğun cümle">`;
    } else if (sel.art === 'ordnen') {
      const it = uById[sel.id];
      sel.toks = sel.toks || shuffle(it.bsp.replace(/[.!?]$/, '').split(' ').map((w, i) => ({ w, i })));
      sel.gew = sel.gew || [];
      h = `<div class="soluk">cümleyi diz · ${esc(it.bspTr)}</div><div class="soru de u-gebaut">${sel.gew.map(i => esc(sel.toks[i].w)).join(' ') || '…'}</div>
        <div class="chips">${sel.toks.map((t, i) => `<button class="chip" data-uo="${i}" type="button"${sel.gew.includes(i) ? ' disabled' : ''}>${esc(t.w)}</button>`).join('')}</div>
        <div class="sira"><button class="btn mini" data-act="u-ordnen-zurueck" type="button">← sil</button>${sel.gew.length === sel.toks.length ? '<button class="btn ana" data-act="u-ordnen-pruef" type="button">Kontrol et</button>' : ''}</div>`;
    }
    kart.innerHTML = kopf + h + `<div id="u-erg"></div>`;
    tastatur();
    const inp = $('#cevap'); if (inp) inp.focus();
  }
  function uUebersicht(U, st, kopf) {
    aktuell = { typ: 'unite', uebersicht: true };
    const metin = U.texte.map((T, i) => {
      const l = uLuecken(U, st, T).length, ok = l >= 3;
      return `<button class="diger-satir" data-utext="${i}" type="button"${ok ? '' : ' disabled'}><span class="is-ikon" aria-hidden="true">📄</span><span class="is-metin"><b>${esc(T.titel)}</b><span class="soluk">${ok ? `${l} boşluk${st.texte[i] ? ` · ${st.texte[i] >= 2 ? 'iki tur' : 'bir tur'} yapıldı ✓` : ''}` : 'kelimelerini turda öğrendikçe açılır'}</span></span><span class="is-ok">›</span></button>`;
    }).join('');
    const kelime = U.items.map(it => {
      const mid = uMainId(it), tan = uTanidik(st, it);
      const de = it.typ === 'n' ? (mid && byId[mid] ? artHTML(byId[mid]) : `<span class="art art-${it.art}">${esc(it.art)}</span> ${esc(it.lemma)}`) : `<b>${esc(it.de)}</b>`;
      return `<div class="u-kelime${tan ? ' tanidik' : ''}"><span class="de">${de}</span><span class="tr soluk">${esc(it.tr)}</span><span class="yan">${tan ? (mid && S.items[mid] ? noktaHTML(seviyeOf(mid)) : '✓') : '<span class="soluk">yeni</span>'}</span></div>`;
    }).join('');
    const yazma = U.aufgaben.map(a => `<div class="kural"><b>${esc(a.titel)}</b><br>${esc(a.de)}<br><span class="soluk">${esc(a.tr)}</span><br>Kullan: ${a.woerter.map(w => `<span class="chip">${esc(w)}</span>`).join(' ')}
          <textarea class="u-text" data-aufgabe="${a.id}" rows="6" placeholder="Almanca yaz…">${esc((st.texteSchreiben || {})[a.id] || '')}</textarea>
          <button class="btn" data-uaufgabe="${a.id}" type="button">Kaydet (Claude düzeltir)</button></div>`).join('');
    kart.classList.remove('duzen');
    kart.innerHTML = `${kopf}
      <div class="soluk">Ünite kelimeleri turda yeni kelime olarak önce gelir: tanıtım, sonra soru. Burada metinler ve yazma görevleri var.</div>
      <div class="sira" style="margin:.2rem 0"><button class="btn ana buyuk" data-modus="akis" type="button">Turda öğren</button></div>
      <h3>Boşluklu metinler</h3><div class="diger">${metin}</div>
      <h3>Yazma</h3>${yazma}
      <details class="daha"><summary>Kelimeler (${U.items.length})</summary><div class="u-kelimeler">${kelime}</div></details>`;
    tastatur();
  }
  function uTextAc(i) {
    const U = uAktuell(), st = uState(U), T = U.texte[+i];
    if (!T || uLuecken(U, st, T).length < 3) return;
    st.runde = (st.texte[+i] || 0) >= 1 ? 2 : 1;
    st.aktuell = { art: 'text', t: +i };
    save(); uniteRender(); window.scrollTo(0, 0);
  }
  function uLog(sel, it, antwort, erg, loesung) {
    logEintrag({ modus: 'unite', id: it ? it.id : uAktuell().id, item: it ? it.de : sel.art, frage: sel.stufe || sel.art, antwort: antwort || '', ergebnis: erg, loesung: loesung || '', notiz: '' });
  }
  // bir basamak sonucu: doğru → ilerle, yanlış → bir geri; aralık
  function uSchritt(it, ok) {
    const U = uAktuell(), st = uState(U), stufen = U_STUFEN(it);
    let i = st.idx[it.id];
    if (ok) i++; else i = Math.max(1, i - 1);
    if (i >= stufen.length) { st.done[it.id] = true; delete st.idx[it.id]; }
    else st.idx[it.id] = i;
    st.next[it.id] = st.step + (ok ? 4 + i : 6);
    st.letzte = it.id;
  }
  function uWeiter() {
    const U = uAktuell(), st = uState(U);
    const sel = st.aktuell;
    if (sel && sel.art === 'item' && sel.stufe === 'intro') { uSchritt(uById[sel.id], true); }
    st.step++; st.aktuell = null;
    heuteM('unite').n++;
    save(); renderPlan(); uniteRender(); window.scrollTo(0, 0);
  }
  function uZeigeErgebnis(it, ok, hinweis, loes) {
    const box = $('#u-erg');
    box.innerHTML = `<div class="sonuc ${ok === 'richtig' ? 'richtig' : ok === 'fast' ? 'fast' : 'falsch'}">${ok === 'richtig' ? '✓ doğru' : ok === 'fast' ? '≈ küçük hata' : '✗ yanlış'}${hinweis ? ' · ' + esc(hinweis) : ''}${loes ? `<br>Doğrusu: <b>${esc(loes)}</b>` : ''}</div>
      ${ok !== 'richtig' && it ? uKarteHTML(it) : ''}<div class="sira">${devamBtn('act', 'u-weiter')}</div>`;
    aktuell.wartet = true;
  }
  function uMc(i) {
    const st = uState(uAktuell()), sel = st.aktuell; if (!sel || sel.cevap != null) return;
    const it = uById[sel.id], richtig = sel.stufe === 'mc' ? it.tr : sel.stufe === 'mcrev' ? it.de : it.art;
    sel.cevap = i;
    const ok = sel.opts[i] === richtig;
    uSchritt(it, ok); uLog(sel, it, sel.opts[i], ok ? 'richtig' : 'falsch', richtig);
    uniteRender(); uZeigeErgebnis(it, ok ? 'richtig' : 'falsch', '', ok ? '' : richtig);
  }
  function uEingabe() {
    const st = uState(uAktuell()), sel = st.aktuell, inp = $('#cevap'); if (!sel || !inp || sel.geprueft) return;
    const v = inp.value;
    let it = uById[sel.id], r, loes;
    if (sel.art === 'diktat') { const d = diktatPruef(v, it.bsp); r = { u: d.u, hinweis: d.hinweis }; loes = it.bsp; }
    else if (sel.stufe === 'lk') { r = uPruef(v, it.lk); loes = it.lk; }
    else if (sel.stufe === 'typ') { r = uPruef(v, uZiel(it), uAlts(it)); loes = it.de; }
    else if (sel.stufe === 'formen') { r = uPruef(v.replace(/\ber /g, ''), it.formen); loes = it.formen; }
    if (!v.trim()) r = { u: 'falsch', hinweis: 'bilmiyorum' };
    sel.geprueft = true; inp.disabled = true;
    if (sel.art === 'item') uSchritt(it, r.u !== 'falsch');
    uLog(sel, it, v, r.u, loes);
    uZeigeErgebnis(it, r.u, r.hinweis, r.u === 'richtig' ? '' : loes);
    if (sel.art === 'diktat' || sel.stufe === 'lk') sprich(it.bsp);
  }
  function uTextPruef() {
    const U = uAktuell(), st = uState(U), sel = st.aktuell; if (!sel || sel.geprueft) return;
    const T = U.texte[sel.t], soll = uLuecken(U, st, T);
    let r = 0;
    document.querySelectorAll('.u-luecke').forEach(inp => {
      const i = +inp.dataset.ul, ok = uPruef(inp.value, soll[i]).u !== 'falsch';
      if (ok) r++;
      inp.classList.add(ok ? 'ok' : 'yanlis'); inp.disabled = true;
      if (!ok) inp.insertAdjacentHTML('afterend', ` <b class="u-dogru">${esc(soll[i])}</b>`);
    });
    sel.geprueft = true;
    st.texte[sel.t] = Math.max(st.texte[sel.t] || 0, st.runde);
    logEintrag({ modus: 'unite', id: U.id + ':t' + sel.t, item: T.titel, frage: 'metin tur ' + st.runde, antwort: [...document.querySelectorAll('.u-luecke')].map(x => x.value).join(' / '), ergebnis: r === soll.length ? 'richtig' : r >= soll.length * 0.7 ? 'fast' : 'falsch', loesung: soll.join(' / '), notiz: `puan:${r}/${soll.length}` });
    $('#u-text-erg').innerHTML = `<div class="kural"><b>${r} / ${soll.length}</b> doğru</div><div class="sira">${devamBtn('act', 'u-weiter')}</div>`;
    aktuell.wartet = true;
    save();
  }
  function uMatch(code) {
    const st = uState(uAktuell()), sel = st.aktuell; if (!sel) return;
    const seite = code[0], id = code.slice(1);
    if (seite === 'L') { sel.wahl = id; uniteRender(); return; }
    if (!sel.wahl) { flash('Önce soldan seç.'); return; }
    if (sel.wahl === id) { sel.paare[id] = true; sel.wahl = null; }
    else { sel.fehler = (sel.fehler || 0) + 1; flash('✗ ' + uById[sel.wahl].de + ' ≠ ' + uById[id].tr); sel.wahl = null; }
    if (Object.keys(sel.paare).length === sel.ids.length) logEintrag({ modus: 'unite', id: uAktuell().id + ':match', item: 'eşleştirme', frage: sel.ids.map(i => uById[i].de).join(', '), antwort: '', ergebnis: sel.fehler ? 'fast' : 'richtig', loesung: '', notiz: `hata:${sel.fehler || 0}` });
    uniteRender();
  }
  function uOrdnen(i) { const sel = uState(uAktuell()).aktuell; if (!sel || sel.geprueft) return; if (i === 'zurueck') sel.gew.pop(); else if (!sel.gew.includes(i)) sel.gew.push(i); uniteRender(); }
  function uOrdnenPruef() {
    const sel = uState(uAktuell()).aktuell; if (!sel || sel.geprueft) return;
    const it = uById[sel.id], satz = sel.gew.map(i => sel.toks[i].w).join(' '), soll = it.bsp.replace(/[.!?]$/, '');
    const ok = satz === soll;
    sel.geprueft = true;
    uLog(sel, it, satz, ok ? 'richtig' : 'falsch', soll);
    uZeigeErgebnis(it, ok ? 'richtig' : 'falsch', ok ? '' : 'fiilin yerine dikkat', ok ? '' : it.bsp);
    sprich(it.bsp);
  }
  // ünite kelimesi → ana listedeki öğe (önbellek); aktif ünitenin kelimeleri Kern.yeniSira'da önce gelir (uniteSira)
  const _uMain = {};

  // ================= Metin etkinliği (turda bir slot) =================
  // Gerçek metin (DW / Klexikon / Goethe / kitap ünitesi) paragrafında 2–4 boşluk. Boşluk yalnız Kern.sec'in verdiği adaylardan
  // (m.S ≥ 1,5 ve vadeli ya da R < 0,9): her boşluk bir cevap, hafızaya 'metin' biçimiyle yazılır (yan kural, günde tek yazım).
  // (Günlük dikte 14.11'de kaldırıldı.)
  const tokRein = w => w.replace(/^[„“"(‚‘»«]+|[.,!?;:“"”)…’‘»«]+$/g, '');
  let _aktSaetze = null;
  // bütün metinler cümle cümle; her kelimenin listedeki karşılığı (formIdx)
  function aktSaetze() {
    if (_aktSaetze) return _aktSaetze;
    // Goethe sınav metinleri (aufgaben) metin boşluğuna girmez (Prüfung için taze kalsın)
    const quellen = LT.filter(t => !t.aufgaben).map(t => ({ id: t.id, titel: t.titel, quelle: t.reihe || t.quelle, text: t.text || '', glossar: t.glossar }))
      .concat(UNITEN.flatMap(U => U.texte.map((T, i) => ({ id: U.id + ':t' + i, titel: T.titel, quelle: 'Kitap: ' + U.titel, text: T.teile.map(x => typeof x === 'string' ? x : x.f).join('') }))));
    const out = [];
    quellen.forEach(q => q.text.split('\n').forEach((par, pi) => {
      par.split(/(?<=[.!?“])\s+/).filter(x => x.trim()).forEach((satz, si) => {
        if (/https?:|@|^\(aus /.test(satz)) return;
        // kelime → öğe: büyük harften küçültme yalnız cümle başında (Schienen ≠ scheinen), dönüşlü fiil zamirsiz cümlede yok (metinEsle)
        const ws = satz.split(/\s+/);
        const toks = ws.map((raw, i) => { const c = tokRein(raw); return { raw, c, id: c.length > 2 ? metinEsle(c, cumleBasi(ws, i), satz) : null }; });
        out.push({ q, pi, si, satz, toks, n: toks.length });
      });
    }));
    return _aktSaetze = out;
  }
  // adaylar: R azalan sıralı öğeler (Kern.sec); maxN: turda kalan cevap (en çok 4)
  function aktLuecke(adaylar, maxN) {
    const A = aktSaetze(), benutzt = S.aktTexte || {}, t = now();
    const gew = new Map(adaylar.map((id, i) => [id, 2 - i / Math.max(1, adaylar.length)]));
    let best = null, bestP = 0;
    for (let a = 0; a < A.length; a++) {
      if (benutzt[A[a].q.id] && t - benutzt[A[a].q.id] < 3 * DAY) continue;
      let w = 0;
      const ids = new Set();
      for (let b = a; b < A.length && b < a + 5; b++) {
        if (A[b].q !== A[a].q || A[b].pi !== A[a].pi) break;
        w += A[b].n;
        if (w > 90) break;
        A[b].toks.forEach(x => { if (x.id && gew.has(x.id)) ids.add(x.id); });
        if (w < 20 || ids.size < 2) continue;
        const p = [...ids].map(id => gew.get(id)).sort((x, y) => y - x).slice(0, maxN).reduce((x, y) => x + y, 0) - w / 60 + Math.random() * 0.5;
        if (p > bestP) { bestP = p; best = A.slice(a, b + 1); }
      }
    }
    if (!best) return null;
    // boşluk: en değerli en çok maxN kelime, her birinin ilk geçtiği yer, metin sırasıyla
    const ids = new Map();
    best.forEach((s, si) => s.toks.forEach((x, ti) => { if (x.id && gew.has(x.id) && !ids.has(x.id)) ids.set(x.id, { si, ti, form: x.c }); }));
    const blanks = [...ids.entries()].sort((x, y) => gew.get(y[0]) - gew.get(x[0])).slice(0, maxN)
      .map(([id, x]) => ({ id, si: x.si, ti: x.ti, form: x.form })).sort((a, b) => a.si - b.si || a.ti - b.ti);
    return blanks.length >= 2 ? { akt: 'luecke', saetze: best, blanks } : null;
  }
  function aktFrage(sel) {
    const q = Object.assign({ typ: 'akt', art: sel.akt, start: now() }, sel);
    if (q.art === 'luecke') {
      const T = q.saetze[0].q;
      (S.aktTexte = S.aktTexte || {})[T.id] = now();
      session.aktMetin = { titel: T.titel, glossar: T.glossar || [] };
    }
    return q;
  }
  const AKT_AD = { luecke: 'metinde boşluk' };
  // odak düzeni (render ile aynı): metin üstte (.q-ust), girdi + ä ö ü ß + Kontrol altta (.q-alt, sticky);
  // sonuç #sonuc panelinde (q-alt gizlenir), Devam görünür alanın altında
  function aktRender(q) {
    $('#durum-satiri').innerHTML = '';
    let ust = `<div class="tur"><span class="yeni">gerçek metin</span><span>${esc(AKT_AD[q.art] || q.art)}</span></div>`, alt = '';
    if (q.art === 'luecke') {
      const T = q.saetze[0].q, bl = new Map(q.blanks.map((b, i) => [b.si + ':' + b.ti, i]));
      const body = q.saetze.map((s, si) => s.toks.map((t, ti) => {
        const i = bl.get(si + ':' + ti);
        if (i == null) return `<span class="lw">${esc(t.raw)}</span>`;
        const vor = t.raw.slice(0, t.raw.indexOf(t.c)), nach = t.raw.slice(t.raw.indexOf(t.c) + t.c.length);
        const w = q.werte ? q.werte[i] : '', b = q.blanks[i];
        // ipucu (anlam) kutuya sığsın: ilk anlam, en çok 24 harf (kelime sınırında); kutu ipucu kadar geniş (eskiden 18 harfte kesilip kutu kelime boyunda kalıyordu)
        const ip0 = kurzTr(trOf(b.id)).split(',')[0].trim(), ip = ip0.length <= 24 ? ip0 : ip0.slice(0, 24).replace(/\s+\S*$/, '') + '…';
        // S6: yanlış boşluğun doğrusu bir kez yazdırılır (kutu açık kalır, doğru yazılınca kilitlenir)
        if (q.ok && q.dz && q.dz[i] != null) return `${esc(vor)}<s class="u-eski">${esc(w || '—')}</s> <input class="u-luecke u-duzelt${q.dz[i] === true ? ' ok' : ''}" data-dz="${i}" size="${Math.max(6, b.form.length + 2)}" placeholder="doğrusunu yaz" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="next" value="${q.dz[i] === true ? esc(b.form) : esc(typeof q.dz[i] === 'string' ? q.dz[i] : '')}"${q.dz[i] === true ? ' readonly' : ''}> <b class="u-dogru">${esc(b.form)}</b>${esc(nach)}`;
        // 8.11: küçük hata (yazım / çekim / fazla artikel) sarı ve doğrusu yanında; eskiden yeşil "doğru" görünüyordu, doğrusu gösterilmiyordu
        const yakin = q.ok && q.ok[i] && q.durum && q.durum[i] === 'fast';
        return `${esc(vor)}<input class="u-luecke${q.ok ? (yakin ? ' yakin' : q.ok[i] ? ' ok' : ' yanlis') : ''}"${yakin ? ' style="border-color:var(--warn);background:var(--warn-soft)"' : ''} data-al="${i}" size="${Math.max(6, t.c.length + 1, ip.length + 2)}" placeholder="${esc(ip)}" title="${esc(kurzTr(trOf(b.id)))}" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="next" value="${esc(w || '')}"${q.ok ? ' disabled' : ''}>${q.ok && (!q.ok[i] || yakin) ? ` <b class="u-dogru">${esc(b.form)}</b>` : ''}${esc(nach)}`;
      }).join(' ')).join(' ');
      ust += `<div class="soluk">${q.blanks.length} boşluk: daha önce öğrendiğin kelimeler, metindeki biçimiyle (soluk yazı = anlamı). Bilmediğin kelimeye bas, anlamı çıkar. · ${esc(T.quelle || '')}</div>
        <div class="soru">${esc(T.titel || '')}</div>
        <div class="paket-text u-text-body" id="lesen-text">${body}</div><div id="lesen-wort" class="kural" hidden></div>`;
      alt = `${UMLAUT_IC}<div class="alt-sira"><span class="soluk">${q.blanks.length} boşluk · Enter: sıradaki</span><button class="btn ana" data-akt="pruef" type="button">Kontrol</button></div>`;
    }
    kart.classList.add('duzen');
    if (q.wartet) kart.classList.add('cevaplandi');
    kart.innerHTML = `<div class="q-ust">${ust}</div><div class="q-alt" id="q-alt"${q.wartet ? ' hidden' : ''}>${alt}</div><div id="sonuc" class="sonuc-yer">${q.wartet ? q.ergHTML || '' : ''}</div>`;
    tastatur();
    if (q.wartet) {
      if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
      const dz = kart.querySelector('.u-duzelt:not([readonly])');
      if (dz && window.matchMedia && matchMedia('(hover: hover)').matches) dz.focus({ preventScroll: true });
      const b = kart.querySelector('#sonuc .devam-btn');
      if (b) requestAnimationFrame(() => { const r = b.getBoundingClientRect(), vh = window.visualViewport ? visualViewport.height : innerHeight; if (r.bottom > vh - 4 || r.top < 0) b.scrollIntoView({ block: 'end' }); });
      return;
    }
    if (q.art === 'luecke') { const i = document.querySelector('.u-luecke'); if (i) i.focus(); }
  }
  // etkinlik bitti: özet log satırı (boşluklar ayrı ayrı sayıldı ve yazıldı)
  function aktAbschluss(q, urteil, antwort, loesung, notiz, gezaehlt) {
    if (!gezaehlt) { zaehlen({ typ: 'akt' }, urteil); session.q++; if (session.ot) { session.ot.adim = (session.ot.adim || 0) + 1; session.ot.gecmis.push({ id: q.satz && q.satz.id, bicim: q.art, tur: 'akt' }); } }
    fxCevap(urteil);
    // özet satırı: düzeltme kutusu varsa çıkışta yazılır (notiz sonuna düzeltti / düzeltme:geç), yoksa hemen
    q.aktLog = { modus: 'akt', id: q.art + (q.saetze ? ':' + q.saetze[0].q.id : q.satz ? ':' + q.satz.id : ''), item: AKT_AD[q.art], frage: q.saetze ? q.saetze.map(s => s.satz).join(' ').slice(0, 300) : q.satz ? q.satz.de : '', antwort: antwort || '', ergebnis: urteil, loesung: loesung || '', notiz: notiz || '' };
    if (!q.dz) aktLogYaz(q);
    q.wartet = true;
    const kutu = q.dz ? `<div class="duzelt-kutu akt" id="duzelt"><span class="duzelt-et">✍ Yanlış boşlukların doğrusunu metinde bir kez yaz <span class="soluk">(not değişmez)</span></span>${UMLAUT_IC}<div class="duzelt-alt"><span class="soluk duzelt-not" id="duzelt-not"></span><button class="btn mini duzelt-gec" type="button" data-akt="duzelt-gec" hidden>geç</button></div></div>` : '';
    q.ergHTML = `<div class="sonuc ${urteil}">${q.ergHTML || ''}${kutu}<div class="notlar">${urteil === 'richtig' ? devamBtn('akt', 'weiter', otoMs()) : devamKilitli(q, 'akt', 'weiter')}</div></div>`;
    if (q.dz) setTimeout(() => { if (!q.dz) return; q.dzGecAcik = true; const g = aktuell === q && kart.querySelector('[data-akt="duzelt-gec"]'); if (g) g.hidden = false; }, DUZELT_GEC_MS);
    save(); renderHedef(); renderPlan();
    aktRender(q);
    if (urteil === 'richtig') otoGec(q, () => { if (q.wartet) zeige(); });
  }
  // metin etkinliği düzeltmesi (S6): q.dz[i] = '' / yazılan (bekliyor) · true (doğru yazıldı); hepsi yazılınca (ya da "geç") Devam
  const aktDzBitti = q => !q.dz || q.dzGec || Object.values(q.dz).every(x => x === true);
  function aktDuzeltKontrol(inp) {
    const q = aktuell; if (!q || q.typ !== 'akt' || !q.dz) return;
    const i = +inp.dataset.dz, b = q.blanks[i]; if (!b || q.dz[i] === true) return;
    q.dz[i] = inp.value;
    if (uPruef(inp.value.trim(), b.form).u !== 'richtig') return;
    q.dz[i] = true; inp.readOnly = true; inp.classList.add('ok');
    if (aktDzBitti(q)) { const k = $('#duzelt'); if (k) { k.classList.add('ok'); const g = k.querySelector('.duzelt-gec'); if (g) g.remove(); } ton('tik'); kilitGuncelle(q); }
    else { const nx = kart.querySelector('.u-duzelt:not([readonly])'); if (nx) nx.focus(); }
  }
  function aktLogYaz(q) {
    if (!q || !q.aktLog || q.aktLogYazildi) return;
    q.aktLogYazildi = true;
    if (q.dz) q.aktLog.notiz = [q.aktLog.notiz, aktDzBitti(q) && !q.dzGec ? 'düzeltti' : 'düzeltme:geç'].filter(Boolean).join(' | ');
    logEintrag(q.aktLog);
  }
  // metin sonucu panelinden çıkış (Devam / Enter): kilit ve düzeltme bitmeden geçmez
  function aktWeiter() {
    const q = aktuell; if (!q || q.typ !== 'akt' || !q.wartet) return;
    if (!devamHazir(q)) { const b = kart.querySelector('.devam-btn.kilitli'); if (b) { b.classList.remove('salla'); void b.offsetWidth; b.classList.add('salla'); } if (!aktDzBitti(q)) { const n = $('#duzelt-not'); if (n) n.textContent = 'önce yanlış boşlukların doğrusunu yaz'; const i = kart.querySelector('.u-duzelt:not([readonly])'); if (i) i.focus(); } return; }
    aktLogYaz(q);
    zeige();
  }
  function aktPruef() {
    const q = aktuell; if (!q || q.typ !== 'akt' || q.wartet) return;
    if (q.art === 'luecke') {
      const t = now(), T = q.saetze[0].q;
      q.werte = q.blanks.map((b, i) => (document.querySelector(`.u-luecke[data-al="${i}"]`) || {}).value || '');
      const sonuclar = q.blanks.map((b, i) => {
        const w = q.werte[i].trim();
        let r = uPruef(w, b.form, null, b.id);
        // cümle başındaki boşlukta yalnız büyük / küçük harf farkı hata değil (manche → Manche)
        if (r.u === 'fast' && r.hinweis === 'büyük/küçük harf' && b.ti === 0) r = { u: 'richtig', hinweis: '' };
        // 15.11: fazla artikel (die Luft) yazım değil: cumleFast (m3, 'yazım' etiketi eklenmez; G.bosPruef ile aynı);
        // eş anlamlı (warm yerine heiß): küçük hata m2 (Kern tipi cumleYapi: m2 fast, etiket eklemez; etiket 'eş anlamlı: …')
        const tip = !w ? 'bilmiyorum' : r.u === 'richtig' ? 'dogru' : r.u === 'fast' ? (r.cekim ? 'cekim' : r.karisma ? 'karisma' : r.umlaut ? 'umlaut' : r.fazlaArt ? 'cumleFast' : r.esAnlam ? 'cumleYapi' : 'yazim') : 'yanlis';
        if (r.esAnlam) (q.esAnlam = q.esAnlam || {})[i] = w;
        const satz = (q.saetze[b.si] || {}).satz || '';
        const qq = { id: b.id, sel: { b: 3 }, bicim: 'metin', typ: Kern.eskiTur(b.id, 'metin'), antwort: w, ziel: b.form, frageText: satz.replace(b.form, '_____'), modus: 'luecke' };
        const r2 = hafizaYaz(qq, { bicim: 'metin', tip, etiketler: r.hinweis && tip !== 'dogru' ? [r.fazlaArt ? 'fazla artikel' : r.esAnlam ? 'eş anlamlı' : r.hinweis] : [] }, t, { yan: true, kaynak: T.id });
        zaehlen({ typ: 'luecke' }, r2.ergebnis);
        session.q++;
        turKelime(b.id, r2.ergebnis === 'richtig' ? 3 : r2.ergebnis === 'fast' ? 2 : 1);
        if (session.ot) { session.ot.adim = (session.ot.adim || 0) + 1; session.ot.gecmis.push({ id: b.id, bicim: 'metin', tur: 'metin' }); }
        if (session.tur && r2.ergebnis === 'richtig' && r2.out.seviyeSonra > r2.out.seviyeOnce && r2.out.seviyeOnce > 0) { session.tur.seviye.push(b.id); (session.seviyeCip = session.seviyeCip || []).push({ id: b.id, sv: r2.out.seviyeSonra }); }
        if (session.tur) { session.tur.tekrar = (session.tur.tekrar || 0) + 1; if (r2.ergebnis !== 'falsch') session.tur.tekrarOk = (session.tur.tekrarOk || 0) + (r2.ergebnis === 'richtig' ? 1 : 0.5); }
        return r2.ergebnis;
      });
      q.ok = sonuclar.map(x => x !== 'falsch'); q.durum = sonuclar;
      // yanlış boşluklar: doğrusu bir kez yazılacak (S6)
      q.ok.forEach((x, i) => { if (!x) (q.dz = q.dz || {})[i] = ''; });
      const r = sonuclar.filter(x => x === 'richtig').length, n = q.blanks.length;
      const dg = q.ok.filter(Boolean).length;
      const kh = sonuclar.filter(x => x === 'fast').length;
      q.ergHTML = `<div class="baslik">${r === n ? '✓' : dg ? '≈' : '✗'} ${r} / ${n} doğru${kh ? ` · ${kh} küçük hata` : ''}</div>${r < n ? '<div class="soluk">yanlışların ve küçük hataların doğrusu metinde yeşil</div>' : ''}${q.esAnlam ? Object.keys(q.esAnlam).map(i => `<div class="soluk">eş anlamlı: <b>${esc(q.esAnlam[i])}</b> da olur, metindeki kelime <b>${esc(q.blanks[i].form)}</b> (küçük hata)</div>`).join('') : ''}`;
      aktAbschluss(q, r === n ? 'richtig' : q.ok.filter(Boolean).length >= n * 0.6 ? 'fast' : 'falsch', q.werte.join(' / '), q.blanks.map(b => b.form).join(' / '), `puan:${q.ok.filter(Boolean).length}/${n} | boşluk:${n}`, true);
    }
  }
  function aktAktion(a) {
    const q = aktuell; if (!q || q.typ !== 'akt') return;
    if (a === 'pruef') aktPruef();
    else if (a === 'weiter') aktWeiter();
    else if (a === 'duzelt-gec' && q.dz && q.dzGecAcik) { q.dzGec = true; const k = $('#duzelt'); if (k) k.remove(); kart.querySelectorAll('.u-duzelt').forEach(x => { x.readOnly = true; }); kilitGuncelle(q); }
  }

  // ================= Günün fiil metni =================
  // Her gün (sabah 4'te değişir) gerçek bir metin (DW / Klexikon / Goethe): tam bilmediğin düzensiz fiillerin çekimli hâllerini en çok içeren.
  // Fiil formları işaretli; basınca mastar + zaman + üç form. Sonra kısa test (hangi zaman?). Görülen fiillerin çekim sorusu ancak bundan sonra açılır.
  const fvTag = () => tag();   // tag() zaten öğrenme günü (04:00)
  let _fvIdx = null;
  function fvIndex() {
    if (_fvIdx) return _fvIdx;
    _fvIdx = new Map();
    const add = (form, v, zeit, pre) => { if (!form || form === v.inf) return; const l = _fvIdx.get(form) || []; if (!l.some(x => x.id === v.id && x.zeit === zeit)) l.push({ id: v.id, zeit, pre }); _fvIdx.set(form, l); };
    VERBEN.forEach(v => {
      if (!v.stark || !v.frmDrill || v.tier < 2) return;  // A1 fiilleri (gehen, kommen …) zaten biliniyor
      if (/\s/.test(v.inf) || v.sp) return;  // çok kelimeli (bekannt geben, Angst haben): yanlış eşleşir
      const pre = v.pre && !v.sp ? v.pre : '';  // ayrılabilen ön ek: cümlede ayrıca aranır
      const f = G.praesensForms(v);
      [0, 1, 2, 4].forEach(i => add(f[i], v, 'Präsens', pre));
      if (v.ptForm) G.praeteritumForms(v.ptForm).forEach(x => add(x, v, 'Präteritum', pre));
      (v.p2s || v.p2 || '').split(/[ /(]/).filter(x => x && x.length > 3).slice(0, 1).forEach(x => add(x, v, 'Perfekt (Partizip)', ''));
    });
    return _fvIdx;
  }
  const FV_ONEK = /^(ab|an|auf|aus|bei|ein|fest|fort|her|hin|los|mit|nach|vor|weg|zu|zurück|zusammen|teil|statt|fern|um|weiter|dar)$/;
  // bir cümlede fiil formlarını bul; ayrılabilen fiilde ön ek cümlede yoksa ön eksiz fiil
  function fvImSatz(satz) {
    const idx = fvIndex(), roh = satz.split(/\s+/), toks = roh.map(t => t.replace(/^[„“"(‚]+|[.,!?;:“"”)…’‘]+$/g, ''));
    // ayrılabilen ön ek: yan cümlenin sonunda (noktalamadan hemen önce ya da cümle sonu) — "fällt mir auf," evet, "an der Uni" hayır
    const sonda = new Set(); roh.forEach((t, i) => { if (/[.,!?;:“"”)]$/.test(t) || i === roh.length - 1) sonda.add(i); });
    const out = [];
    toks.forEach((t, i) => {
      const l = idx.get(t); if (!l) return;
      let ende = i + 1; while (ende < toks.length && !sonda.has(ende - 1)) ende++;
      const prefix = sonda.has(i) ? null : toks[Math.min(ende, toks.length) - 1];
      const mitPre = l.filter(x => x.pre && x.pre === prefix), ohne = l.filter(x => !x.pre);
      // 8.11: cümlenin ilerisinde, bir yan cümle / öbek sonunda ayrılmış ön ek varsa ("bietet … Hilfe, aber keine Reparationen an")
      // ön eksiz fiil (bieten) sayılmaz: fiil anbieten'dir (listede olmasa da)
      const ayrikOnek = !mitPre.length && toks.some((y, j) => j > i && sonda.has(j) && FV_ONEK.test(y));
      // Passiv (wurde / wird … gezwungen) Perfekt değil: Partizip yalnız werden'siz öbekte
      let bas = i; while (bas > 0 && !sonda.has(bas - 1)) bas--;
      const passiv = toks.slice(bas, ende).some(y => /^(wurde|wurden|wurdest|wurdet|wird|werden|werde|wirst|werdet|worden)$/i.test(y));
      const x = mitPre[0] || (ayrikOnek ? null : ohne.find(y => !(passiv && /^Perfekt/.test(y.zeit))));
      if (x) out.push(Object.assign({ form: t }, x));
    });
    return out;
  }
  function fvZiele() {
    // tam bilmediğin: öğrenilmiş ama zayıf (S < 7 gün) ya da hiç öğrenilmemiş B1/A2 fiilleri; çekimini daha önce görmediklerin önce
    const fg = S.formGesehen || {};
    const w = {};
    VERBEN.forEach(v => {
      if (!v.stark || !v.frmDrill) return;
      const c = (S.items[v.id] || {}).m;
      let p = S.items[v.id] ? (c && c.S >= 7 ? 0.5 : 3) : (v.tier >= 3 ? 1.2 : 1);
      if (fg[v.id]) p *= 0.3;
      w[v.id] = p;
    });
    return w;
  }
  function fvWaehlen() {
    const d = fvTag(), h = S.fiilMetin = S.fiilMetin || {};
    // Goethe Übungssatz metinleri (aufgaben'li) Prüfung'a ayrıldı: fiil metni olmaz (daha önce seçildiyse yenisi)
    const kayitli = h[d] && LT.find(x => x.id === h[d].id);
    if (kayitli && !kayitli.aufgaben) return kayitli;
    const benutzt = new Set(Object.values(h).map(x => x.id)), w = fvZiele();
    let best = null, bestP = -1;
    LT.forEach(t => {
      if (benutzt.has(t.id) || t.aufgaben) return;
      const ids = new Set(); (t.text || '').split(/(?<=[.!?])\s+/).forEach(s => fvImSatz(s).forEach(x => ids.add(x.id)));
      const p = [...ids].reduce((a, id) => a + (w[id] || 0), 0) / Math.max(1, Math.sqrt((t.text || '').length / 800)) * (t.quelle === 'Klexikon' ? 0.8 : 1);
      if (ids.size >= 3 && p > bestP) { bestP = p; best = t; }
    });
    if (best) { h[d] = { id: best.id }; save(); }
    return best;
  }
  function fiilMetinRender() {
    const L = fvWaehlen();
    aktuell = { typ: 'lesen' };
    $('#durum-satiri').innerHTML = '';
    if (!L) { kart.innerHTML = '<div class="bos">Fiil metni bulunamadı.</div>'; return; }
    session.lesen = L; session.lesenFv = true;
    const st = session.fv && session.fv.id === L.id && session.fv.tag === fvTag() ? session.fv : (session.fv = { id: L.id, tag: fvTag(), test: null, i: 0, cevap: [] });
    const funde = [];
    const text = L.text.split('\n').map(par => '<p>' + par.split(/(?<=[.!?])\s+/).map(satz => {
      const fs = fvImSatz(satz); fs.forEach(x => funde.push(Object.assign({ satz }, x)));
      const formen = new Set(fs.map(x => x.form));
      return esc(satz).split(/(\s+)/).map(w => { if (!/\S/.test(w)) return w; const c = w.replace(/^[„“"(‚]+|[.,!?;:“"”)…’‘]+$/g, ''); const f = formen.has(c) && fs.find(x => x.form === c); return f ? `<span class="lw fv" data-fv="${f.id}|${esc(f.form)}|${esc(f.zeit)}">${w}</span>` : `<span class="lw">${w}</span>`; }).join('');
    }).join(' ') + '</p>').join('');
    const verbs = [...new Map(funde.map(x => [x.id, x])).values()];
    st.funde = funde;
    const tabelle = `<table class="fv-tab"><tr><th>fiil</th>${formen(vById[verbs[0].id]).map(f => `<th>${esc(f.et)}</th>`).join('')}</tr>${verbs.map(x => { const v = vById[x.id]; return `<tr><td><b>${esc(v.anz)}</b><br><span class="soluk">${esc(v.tr)}</span></td>${formen(v).map(f => `<td>er ${esc(f.soll)}</td>`).join('')}${MODALV.has(v.inf) ? '<td>—</td>' : ''}</tr>`; }).join('')}</table>`;
    let test = '';
    if (st.test) {
      const q = st.test[st.i];
      if (q) {
        const v = vById[q.id], c = st.cevap[st.i];
        const soru = q.ziel === 'mastar' ? `<mark>${esc(q.form)}</mark> hangi fiilin formu?` : `<mark>${esc(q.form)}</mark> <span class="soluk">(${esc(q.zeit)})</span> → aynı fiil, <b>${esc(q.ziel)}</b>: er …?`;
        test = `<div class="kural"><div class="soluk">Test ${st.i + 1} / ${st.test.length} · metinden: „${esc(q.satz)}“</div>
          <div class="soru de">${soru}</div>
          <div class="gl-opts">${q.opts.map((o, i) => `<button class="btn mini gl-opt${c == null ? '' : o === q.ok ? ' ok' : o === c ? ' yanlis' : ''}" data-fvt="${esc(o)}" type="button"${c != null ? ' disabled' : ''}><kbd>${i + 1}</kbd> ${esc(o)}</button>`).join(' ')}</div>
          ${c != null ? `<div>${c === q.ok ? '✓' : '✗'} <b>${esc(q.form)}</b> = ${esc(v.anz)} (${esc(v.tr)}), ${esc(q.zeit)} · ${formen(v).map(f => 'er ' + esc(f.soll)).join(', ')}${q.erkl ? `<div class="soluk">${esc(q.erkl)}</div>` : ''}</div><div class="sira">${devamBtn('act', 'fv-weiter')}</div>` : ''}</div>`;
      } else {
        const r = st.test.filter((q, i) => st.cevap[i] === q.ok).length;
        test = `<div class="kural"><b>${r} / ${st.test.length}</b> doğru. Bu fiillerin çekim soruları yarından itibaren gelecek.</div><div class="sira"><button class="btn ana" data-modus="akis" type="button">Çalış'a dön</button></div>`;
      }
    }
    kart.innerHTML = `<div class="tur"><span class="yeni">günün fiil metni</span><span>${esc(L.reihe || L.quelle)} · ${verbs.length} fiil işaretli · basınca mastarı ve zamanı</span></div>
      <div class="soru">${esc(L.titel)}</div>
      <div class="paket-text" id="lesen-text">${text}</div>
      <div id="lesen-wort" class="kural" hidden></div>
      <details class="ceviri" open><summary>Metindeki fiillerin formları (${verbs.length})</summary>${tabelle}</details>
      ${test}
      ${st.test ? '' : '<div class="sira"><button class="btn ana" data-act="fv-test" type="button">Okudum, teste geç</button></div>'}`;
    tastatur();
  }
  // test: metindeki formdan başka bir zamana geç (Präsens / Präteritum / Perfekt dengeli) ya da mastarı bul.
  // Çeldiriciler tipik hatalar: düzenli sanma (fliehte, geflieht), yanlış yardımcı fiil (hat ↔ ist), ünlü değişmeden Präsens (fahrt), başka zamanın formu.
  const FV_ZEITEN = ['Präsens', 'Präteritum', 'Perfekt'];
  const fvZeitIdx = z => z.startsWith('Perfekt') ? 2 : z === 'Präteritum' ? 1 : 0;
  function fvSchwach(v) {
    const pre = v.pre ? ' ' + v.pre : '', st = v.base.replace(/e?n$/, ''), e = /[td]$/.test(st) ? 'e' : '';
    const untrennbar = /^(be|ge|er|ver|zer|ent|emp|miss)/.test(v.base) || /ieren$/.test(v.base);
    return {
      pt: st + e + 'te' + pre,
      p2: (v.pre || '') + (untrennbar ? '' : 'ge') + st + e + 't',
      p3: st + e + 't' + pre,  // ünlü değişmeden (fährt → fahrt)
    };
  }
  function fvOptionen(v, ziel) {
    const f = formen(v), sw = fvSchwach(v), sich = v.refl ? ' sich' : '';
    const ok = f[ziel].soll, swap = { hat: 'ist', ist: 'hat' }[v.aux];
    const p2 = f[2] ? v.p2s : null;
    let d;
    if (ziel === 2) d = [v.auxAlt ? null : `${swap}${sich} ${p2}`, `${v.aux}${sich} ${sw.p2}`, `${swap}${sich} ${sw.p2}`, f[1].soll];
    else if (ziel === 1) d = [sw.pt, f[0].soll, p2, sw.p3];
    else d = [sw.p3, f[1].soll, sw.pt, p2];
    const alt = f[ziel].alt;
    d = [...new Set(d.filter(x => x && x !== ok && x !== alt))].slice(0, 3);
    return { ok, opts: shuffle(d.concat([ok])) };
  }
  function fvTestStart() {
    const st = session.fv; if (!st || !st.funde) return;
    const seen = new Set(), t = [], zahl = [0, 0, 0];
    shuffle(st.funde.slice()).forEach(x => { if (!seen.has(x.id) && t.length < 6) { seen.add(x.id); t.push(Object.assign({}, x)); } });
    const ids = [...new Set(st.funde.map(x => x.id))];
    t.forEach((q, i) => {
      const v = vById[q.id], von = fvZeitIdx(q.zeit), n = formen(v).length;
      q.zeit = FV_ZEITEN[von];
      // 6 sorudan 2'si mastar (okurken fiili tanımak), diğerleri başka zamana geçiş
      if (i % 3 === 2) {
        const andere = shuffle(ids.filter(x => x !== q.id)).concat(shuffle(STARK_ORDER.filter(w => w.id !== q.id && w.tier >= 2 && w.inf[0] === v.inf[0]).map(w => w.id)), shuffle(STARK_ORDER.map(w => w.id)));
        const opts = [...new Set(andere.filter(x => x !== q.id).map(x => vById[x].inf))].filter(x => x !== v.inf).slice(0, 3);
        Object.assign(q, { ziel: 'mastar', ok: v.inf, opts: shuffle(opts.concat([v.inf])) });
        return;
      }
      const ziel = [0, 1, 2].filter(z => z !== von && z < n).sort((a, b) => zahl[a] - zahl[b] || Math.random() - 0.5)[0];
      zahl[ziel]++;
      Object.assign(q, { ziel: FV_ZEITEN[ziel] }, fvOptionen(v, ziel));
      if (ziel === 2) q.erkl = v.aux === 'ist' ? 'Perfekt sein ile (hareket / durum değişikliği).' : 'Perfekt haben ile.';
    });
    st.test = t; st.i = 0; st.cevap = [];
    fiilMetinRender();
  }
  function fvTestAntwort(z) {
    const st = session.fv, q = st && st.test && st.test[st.i];
    if (!q || st.cevap[st.i] != null) return;
    st.cevap[st.i] = z;
    // seçilen form → kök hafızası (kokSec, c +1,0; yalnız öğrendiğin düzensiz fiilde, yan kural: vadeli ya da R < 0,9)
    let kopf = '';
    const v = vById[q.id], kk = S.kok && v && S.kok[v.base];
    if (S.items[q.id] && kk && kk.S) kopf = hafizaYaz({ id: q.id, sel: {}, bicim: 'kokSec', antwort: z, ziel: q.ok }, { bicim: 'kokSec', tip: 'stamm', yanlis: z === q.ok ? 0 : 2 }, now(), { yan: true, log: false }).kopf;
    logEintrag({ modus: 'fiilmetin', id: q.id, item: vById[q.id].anz, frage: `${q.form} → ${q.ziel} | ${q.satz}`, antwort: z, ergebnis: z === q.ok ? 'richtig' : 'falsch', loesung: q.ok, notiz: [session.lesen.id, kopf].filter(Boolean).join(' | ') });
    fiilMetinRender();
  }
  function fvWeiter() {
    const st = session.fv; if (!st || !st.test) return;
    st.i++;
    if (st.i >= st.test.length && !st.fertig) {
      st.fertig = true;
      const fg = S.formGesehen = S.formGesehen || {}, t = now();
      [...new Set(st.funde.map(x => x.id))].forEach(id => {
        fg[id] = fvTag();
        // kök sorusu: yalnız öğrendiğin düzensiz fiillerde (yeni kök günde en çok 2, Kern.sec)
        const v = vById[id]; S.kok = S.kok || {};
        if (S.items[id] && v && v.stark && v.frmDrill && !S.kok[v.base]) S.kok[v.base] = { ornek: id, yeni: 1 };
      });
      heuteM('fiilmetin').n++;
      logEintrag({ modus: 'fiilmetin', id: session.lesen.id, item: session.lesen.titel, frage: '', antwort: '', ergebnis: 'gelesen', loesung: '', notiz: `puan:${st.test.filter((q, i) => st.cevap[i] === q.ok).length}/${st.test.length}` });
      save(); renderPlan();
    }
    fiilMetinRender();
  }

  // basılan kelimenin cümlesi (DOM'daki .lw komşuları): cümle başında mı, cümlenin metni (dönüşlü zamir denetimi)
  function lwCumle(el) {
    const kom = (e, yon) => { let x = e[yon]; while (x && !(x.classList && x.classList.contains('lw'))) x = x[yon]; return x; };
    const SON = /[.!?]["“”»]?$/;
    const once = kom(el, 'previousElementSibling'), parca = [el.textContent];
    for (let x = once; x && !SON.test(x.textContent.trim()); x = kom(x, 'previousElementSibling')) parca.unshift(x.textContent);
    for (let x = el; x && !SON.test(x.textContent.trim()); ) { x = kom(x, 'nextElementSibling'); if (x) parca.push(x.textContent); }
    return { basta: !once || /[.!?:„“"]["“”»]?$/.test(once.textContent.trim()) || /^[„“"]/.test(el.textContent.trim()), satz: parca.join(' ') };
  }
  function lesenWort(el) {
    const lc = lwCumle(el), id = wortSuchen(el.textContent, lc.basta, lc.satz), box = $('#lesen-wort');
    document.querySelectorAll('#lesen-text .lw.aktiv').forEach(x => x.classList.remove('aktiv'));
    el.classList.add('aktiv');
    box.hidden = false;
    const LQ = (aktuell && aktuell.typ === 'akt' ? session.aktMetin : session.lesen) || {};
    if (!id) {
      const w = el.textContent.replace(/[.,!?;:“"”„()]/g, '').toLowerCase();
      const g = (LQ.glossar || []).find(x => { const h = x.de.split(/[ ,(]/)[0].replace(/\|/g, '').toLowerCase(); return h.length > 3 && (w.startsWith(h.slice(0, Math.max(4, h.length - 2))) || h.startsWith(w)); });
      box.innerHTML = g ? `<b>${esc(g.de)}</b>: ${esc(g.erkl)} <span class="soluk">(DW sözlüğü)</span>` : `<b>${esc(el.textContent.replace(/[.,!?;:“"”„]/g, ''))}</b>: listede yok`;
      return;
    }
    box.innerHTML = `${deItemHTML(id)} = <b>${esc(trOf(id))}</b>${S.items[id] ? '' : ` <button class="btn mini" data-lernen="${id}" type="button">Öğrenmeye ekle</button>`}`;
    // SPEC §6: okurken bakılan öğe en geç yarın 04:00 sorulur
    const it = S.items[id];
    if (it && it.m && it.m.S) it.m.due = Math.min(it.m.due, Kern.ertesiGun4(now()));
    logEintrag({ modus: 'lesen-wort', id, item: label(id), frage: LQ.titel || '', antwort: '', ergebnis: S.items[id] ? 'bekannt' : 'neu', loesung: trOf(id), notiz: '' });
  }
  // Goethe Übungssatz: orijinal sorular, çözüm cevap kağıdından
  function goetheAufgabenHTML(L) {
    const C = session.lesenCevap || (session.lesenCevap = {}), fertig = Object.keys(C).length === L.aufgaben.length;
    const h = L.aufgaben.map((a, i) => {
      const c = C[i], opts = GL_OPT[L.art](a);
      const btn = opts.map(([v, t]) => {
        const kl = c == null ? '' : v === a.l ? ' ok' : v === c ? ' yanlis' : '';
        return `<button class="btn mini gl-opt${kl}" data-ga="${i}:${v}" type="button"${c != null ? ' disabled' : ''}>${esc(t)}</button>`;
      }).join(L.art === 'abc' ? '<br>' : ' ');
      return `<div class="gl-auf"><div><b>${a.n}</b> ${esc(a.s)}${c == null ? '' : c === a.l ? ' <span class="ok">✓</span>' : ` <span class="yanlis">✗ doğrusu: ${esc(a.l)}</span>`}</div><div class="gl-opts">${btn}</div></div>`;
    }).join('');
    const r = L.aufgaben.filter((a, i) => C[i] === a.l).length;
    return `<div class="gl-aufgaben">${h}</div>${fertig ? `<div class="kural"><b>${r} / ${L.aufgaben.length}</b> doğru</div>` : ''}`;
  }
  function goetheAntwort(i, v) {
    const L = session.lesen, C = session.lesenCevap || (session.lesenCevap = {});
    if (!L || !L.aufgaben || C[i] != null) return;
    C[i] = v;
    const a = L.aufgaben[i];
    logEintrag({ modus: 'lesen', id: L.id + ':' + a.n, item: L.titel, frage: a.s, antwort: v, ergebnis: v === a.l ? 'richtig' : 'falsch', loesung: a.l, notiz: L.reihe });
    if (Object.keys(C).length === L.aufgaben.length) {
      const r = L.aufgaben.filter((x, j) => C[j] === x.l).length;
      (S.gelesen = S.gelesen || {})[L.id] = now(); heuteM('lesen').n++;
      logEintrag({ modus: 'lesen', id: L.id, item: L.titel, frage: L.reihe, antwort: '', ergebnis: 'gelesen', loesung: '', notiz: `puan:${r}/${L.aufgaben.length}` });
      save(); renderPlan();
    }
    const y = window.scrollY; lesenRender(); window.scrollTo(0, y);
  }

  // ================= Baştan savmaya karşı =================
  // boş / rastgele yazılmış cevap: hedefe sayılmaz, "bilmiyorum" gibi işlenir
  function istMuell(input) {
    const s = String(input || '').trim();
    if (s.length < 2) return true;
    if (!/[a-zäöüß]/i.test(s)) return true;
    if (/(.)\1{3,}/.test(s)) return true;
    const letters = s.replace(/[^a-zäöüß]/gi, '');
    if (letters.length >= 4 && !/[aeiouäöüy]/i.test(letters)) return true;
    return false;
  }
  // son 8 cevapta çok yanlış ya da çok "bas geç" → 10 soru boyunca yeni kelime yok, kolay sorular önce
  function dikkatNotieren(ok, schlampig) {
    session.son.push({ ok, schlampig: !!schlampig });
    if (session.son.length > 8) session.son.shift();
    if (session.dikkatBis > session.q || session.son.length < 6) return;
    const falsch = session.son.filter(x => !x.ok).length, schl = session.son.filter(x => x.schlampig).length;
    if (falsch >= 5 || schl >= 3) {
      session.dikkatBis = session.q + 10;
      session.son = [];
      session.hinweisBis = session.dikkatBis;
      session.hinweis = schl >= 3
        ? 'Çok hızlı basıyorsun: acele etme, önce aklından söyle.'
        : 'Zorlanıyorsun gibi: sıradakiler biraz daha kolay. Mola da iyi gelir.';
      logEintrag({ modus: 'dikkat', id: '', item: '', frage: '', antwort: '', ergebnis: schl >= 3 ? 'bas-gec' : 'cok-yanlis', loesung: '', notiz: `son8 yanlış:${falsch} hızlı/boş:${schl}` });
    }
  }
  // takılan kelime: üç ayrı günde yanlış → kanca için işaretle (aynı gün içindeki tekrar hataları bir sayılır)
  const LEECH_TAGE = 3;
  function leechPruefen(id) {
    const it = S.items[id];
    if (!it || it.leech) return;
    const d = tag();
    it.fehlTage = it.fehlTage || [];
    if (!it.fehlTage.includes(d)) it.fehlTage.push(d);
    if (it.fehlTage.length >= LEECH_TAGE) {
      it.leech = now();
      if (session.tur) (session.tur.takilan = session.tur.takilan || []).push(id);   // tur içinde toast yok: tur sonunda
      logEintrag({ modus: 'leech', id, item: label(id), frage: trOf(id), antwort: '', ergebnis: 'takiliyor', loesung: '', notiz: `günler:${it.fehlTage.join(',')}` });
    }
  }

  // ================= Çizim =================
  const kart = $('#kart');
  // ä/ö/ü tuşları yalnız yazma kutusu varken; ana sorularda satır kutuya bitişik (.klavye.ic), genel satır paket / metin / dikte için
  const tastatur = () => { $('#umlaut').hidden = !kart.querySelector('#cevap, .u-luecke') || !!kart.querySelector('.klavye.ic') || !!(aktuell && aktuell.typ === 'einf'); };
  let letzteEingabe = null;
  // 4.12: gramer boşluk kutuları (.g-inp) da (Tuna: "umlaut ä yazamıyorum"; Konjunktiv II boşluğunda düğme ve a: kısayolu yoktu)
  const cevapKutusu = el => !!el && (el.id === 'cevap' || el.id === 'duzelt-inp' || (el.classList && (el.classList.contains('u-luecke') || el.classList.contains('g-inp'))));
  document.addEventListener('focusin', e => { if (e.target.id !== 'duzelt-inp' && cevapKutusu(e.target)) letzteEingabe = e.target; });
  let timers = [];
  const later = (fn, ms) => { const t = setTimeout(fn, ms); timers.push(t); return t; };
  const clearTimers = () => { timers.forEach(clearTimeout); timers = []; };
  function flash(msg) {
    const h = $('#hinweis');
    h.textContent = msg; h.hidden = false; h.classList.add('kisa');
    later(() => { h.classList.remove('kisa'); hinweisRender(); }, 1600);
  }
  function hinweisRender() {
    const h = $('#hinweis');
    h.classList.remove('kisa');
    const msgs = [];
    if (session.hinweis && session.q < (session.hinweisBis || 0)) msgs.push(session.hinweis);
    h.hidden = !msgs.length;
    h.innerHTML = msgs.map(m => `<div>${esc(m)}</div>`).join('');
  }
  // tek Devam bileşeni (soru, tanıtım, paket, metin, ünite, okuma): oto (ms) verilirse dolum çizgisi (doğruda 0,8–1,2 sn), yoksa bekler
  const devamBtn = (attr, deger, oto, metin) => `<button class="btn ana devam-btn${oto ? ' otomatik' : ''}" data-${attr}="${deger}" type="button">${oto ? `<span class="dolum" style="animation-duration:${oto}ms"></span>` : ''}<span>${metin || 'Devam'}</span> <kbd>Enter</kbd></button>`;
  // seviye noktaları ●●○○○ (Kern.seviye: 0 yeni … 5 usta)
  const SEVIYE_AD = ['Yeni', 'Tanıyor', 'Yazıyor', 'Cümlede', 'Oturdu', 'Usta'];
  const seviyeOf = id => Kern.seviye(S.items[id], id);
  const noktaHTML = sv => `<span class="seviye-nokta" aria-label="Seviye ${sv}/5: ${SEVIYE_AD[sv]}">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= sv ? 'dolu' : ''}"></i>`).join('')}</span>`;
  const seviyeNokta = id => { if (!id || kind(id) === 'p' || !S.items[id]) return ''; const sv = seviyeOf(id); return sv ? `<div>${noktaHTML(sv)}<span class="seviye-nokta"><span>${SEVIYE_AD[sv]}</span></span></div>` : ''; };
  // harf düzeyinde fark (anstrenge → anstrengen: "anstrenge" + yeşil "n"); fazla harf kırmızı üstü çizili, eksik harf yeşil
  function harfFark(a, b) {
    const n = a.length, m = b.length, L = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
    for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i][j] = a[i] === b[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
    let i = 0, j = 0, out = '';
    const parca = [];
    const ekle = (op, c) => { const s = parca[parca.length - 1]; if (s && s.op === op) s.t += c; else parca.push({ op, t: c }); };
    while (i < n && j < m) { if (a[i] === b[j]) { ekle('eq', a[i]); i++; j++; } else if (L[i + 1][j] >= L[i][j + 1]) ekle('ins', a[i++]); else ekle('del', b[j++]); }
    while (i < n) ekle('ins', a[i++]); while (j < m) ekle('del', b[j++]);
    parca.forEach(x => { out += x.op === 'eq' ? esc(x.t) : x.op === 'ins' ? `<span class="h-fazla">${esc(x.t)}</span>` : `<span class="h-eksik">${esc(x.t)}</span>`; });
    return out;
  }
  // tostlar: tur içinde (Çalış görünürken) gösterilmez, kuyruğa alınır; tur sonunda kartın içinde, çıkışta tost olarak
  const toastKuyruk = [];
  const calisAcik = () => !$('#v-calis').hidden;
  const turIcinde = () => calisAcik() && SORU_MODI.has(session.modus);
  function toastBosalt() {
    if (!toastKuyruk.length || calisAcik()) return;
    const l = toastKuyruk.splice(0);
    toast(l.join('<br>'), 2600 + 900 * (l.length - 1));
  }
  // yalnız Çalış görünürken: açılışta gizli bir zeige() tur hakkı / soru yemez
  function zeige() {
    if (!calisAcik()) return;
    if (aktuell && aktuell.typ === 'akt') aktLogYaz(aktuell);   // ertelenmiş metin özeti (düzeltme kutusu)
    clearTimers();
    renderHedef();
    renderPlan();
    themaUI();
    document.body.classList.toggle('genis', session.modus === 'kalip');
    if (session.modus === 'yazma') { yazmaRender(); return; }
    if (session.modus === 'lesen') { lesenRender(); return; }
    if (session.modus === 'fiilmetin') { fiilMetinRender(); return; }
    if (session.modus === 'unite') { uniteRender(); return; }
    if (session.modus === 'kalip') { kalipRender(); return; }
    if (session.modus === 'artoyun') { artOyunRender(); return; }
    if (session.modus === 'gram') { aktuell = { typ: 'gram' }; Gramer.yenile(); Gramer.render(); tastatur(); return; }
    if (session.modus === 'pruefung') { aktuell = { typ: 'pruefung' }; Pruefung.yenile(); Pruefung.render(); return; }
    if (session.modus === 'cumle') { aktuell = { typ: 'cumle' }; Cumle.yenile(); Cumle.render(); tastatur(); return; }
    const m = session.modus;
    if (!session.tur || session.tur.bitti) { turBaslat(); session.tur.mod = m; }
    // 19.11: tur biterken partinin kalan kartları (ön testi bilemediği kelimenin tanıtımı) yarım kalmaz; 5.12: artikel kural kartı da
    const sonda = turBitti(), ot0 = session.ot;
    if (sonda && !(ot0 && ((ot0.tanitSira || []).length || ot0.kartSonra))) { turSonuRender(); return; }
    hinweisRender();
    $('#durum-satiri').innerHTML = '';
    if (m === 'paket') {
      const p = paketSec();
      if (p) { aktuell = p; render(p); return; }
      return leerGoster(null);
    }
    const ot = session.ot;
    // partinin sıradaki tanıtım / yoklama kartı
    if (ot.tanitSira && ot.tanitSira.length) { tanitGoster(); return; }
    // 5.12: artikeli çok karışan ismin (sel.kuralKart) artikel sorusu yanlış cevaplandı: kural kartı şimdi (cevaptan sonra; ardından soru yok)
    if (ot.kartSonra) { const kid = ot.kartSonra; ot.kartSonra = null; if (kuralKartGoster(kid)) return; }
    if (sonda) { turSonuRender(); return; }
    for (let i = 0; i < 5; i++) {
      const sel = sec();
      if (sel.tur === 'parti') { partiKur(sel); tanitGoster(); return; }
      if (sel.tur === 'metin') { ot.metin = true; const q = metinKur(sel); if (q) { aktuell = q; render(q); return; } continue; }
      if (sel.tur === 'gram') { const q = gramTurFrage(sel); if (q) { aktuell = q; gramTurRender(q); return; } ot.gramYok = true; continue; }
      if (sel.tur === 'bitti') return leerGoster(sel);
      // 5.12 "göster → sor" kuralı: hatırlatma kartı (uzun süredir görülmeyen R < 0,35 / zayıf çekirdek / takılan) yalnız karttır;
      // öğe bugün sorulmaz (Kern: it.rtGun), sorusu ertesi gün kartsız gelir
      if (sel.tur === 'hatirlat') { aktuell = Object.assign(frageTanit(sel.id, { kisa: true, hatirlat: true }), { hatirlat: sel }); render(aktuell); return; }
      // "Biliyorum · yarın sor" denen kelime (Kern: it.iddia): ertesi gün tanıtımsız ön test; bilemezse tanıtım kartı (cevapIsle)
      if (sel.tur === 'iddia') { ot.tanitSira = [{ id: sel.id, yoklama: true, iddia: true }]; ot.partiIds = []; tanitGoster(); return; }
      const q = frage(sel);
      if (q) { aktuell = q; render(q); return; }
      // bu öğeden soru üretilemedi: aralık kuralıyla bu turda yeniden seçilmesin
      (ot.gecmis = ot.gecmis || []).push({ id: sel.id, bicim: sel.bicim, tur: sel.tur });
    }
    leerGoster({ tur: 'bitti' });
  }
  // 5.12: bugün tanıtılıp ilk sorusu sonraya bırakılan kelimeler (az önce görüleni sormak ezber değil: sonraki turda ve ≥ 3 dk sonra (13.12; önce 10), yoksa yarın)
  function ilkBilgi() {
    const d = Kern.ilkDurum(S, now()); if (!d.bugun) return '';
    const sa = t => { const x = new Date(t); return String(x.getHours()).padStart(2, '0') + ':' + String(x.getMinutes()).padStart(2, '0'); };
    return ` Bugün tanıştığın ${d.bugun} kelimeyi bilerek bekletiyorum (az önce gördüğünü sormak ezber olmaz): ilk sorusu ${d.enErken != null ? (d.enErken > now() ? saatEk(sa(d.enErken), 'dan') + ' sonraki turda' : 'bir sonraki turda') + ', bugün dönmezsen yarın' : 'yarın'}.`;
  }
  // Türkçe ek saatin okunuşuna göre: "08:10" → 08:10'dan / 08:10'da, "08:05" → 'ten / 'te, "13:00" → 'ten (on üç), "08:40" → 'tan (kırk)
  function saatEk(hhmm, ek) {
    const p = String(hhmm).split(':').map(Number), n = p[1] ? p[1] : p[0];
    const BIR = ['', 'e', 'e', 'E', 'E', 'E', 'a', 'e', 'e', 'a'];   // bir iki üç dört beş altı yedi sekiz dokuz (büyük harf: sert ünsüzle biter)
    const ON = { 0: 'a', 10: 'a', 20: 'e', 30: 'a', 40: 'A', 50: 'e' };   // sıfır on yirmi otuz kırk elli
    const k = (n % 10 ? BIR[n % 10] : ON[n]) || 'e';
    return hhmm + "'" + (k === 'E' || k === 'A' ? 't' : 'd') + k.toLowerCase() + (ek === 'dan' ? 'n' : '');
  }
  // sırada soru yok: turda cevap varsa tur sonu ("şimdilik bu kadar" + günde bir "+3 yeni"), yoksa boş ekran
  function leerGoster(sel) {
    const m = session.modus, gs = gs4(), teklif = sel && sel.teklif && m === 'akis' ? sel.teklif : null;

    if (session.tur && session.tur.n > 0) { turSonuRender('leer', teklif); return; }
    aktuell = { typ: 'leer', teklif };
    let msg;
    if (m === 'zayif' && Object.keys(S.items).some(id => FILTER.zayif(id) && gueltig(id + ':x'))) msg = `<div class="buyuk">Zayıf kelimelerin şimdi dinleniyor</div><div class="soluk">Hepsini az önce sordum; aralıklı tekrar için biraz sonra yeniden gel. Sıradaki tekrar: ${naechsteFaelligkeit()}.</div><div class="sira"><button class="btn ana" data-modus="akis" type="button">Turuna dön</button></div>`;
    else if (m === 'zayif') msg = `<div class="buyuk">Zayıf kelimen yok</div><div class="soluk">Yanlış yaptığın kelimeler burada toplanır ve yeni cümlelerle tekrar edilir.</div><div class="sira"><button class="btn ana" data-modus="akis" type="button">Turuna dön</button></div>`;
    else if (m === 'aksam') msg = `<div class="buyuk">Akşam tekrarı: şimdilik bu kadar</div><div class="soluk">Sabah öğrendiklerinin hepsini bu akşam sordum. Yarın sabah görüşürüz.</div><div class="sira"><button class="btn" data-git="ana" type="button">Ana sayfa</button></div>`;
    else if (m === 'paket') msg = `<div class="buyuk">Şu an paket tekrarı yok.</div><div class="soluk">${PAKETE.some(p => !S.pakete[p.id]) ? 'Yeni paket yarın açılır.' : 'Claude\'a "yeni paket yaz" de; zayıf kelimelerinden yeni sahneler yazar.'} Sıradaki: ${naechsteFaelligkeit()}.</div><div class="sira"><button class="btn" data-git="ana" type="button">Ana sayfa</button></div>`;
    else msg = `<div class="buyuk">${esc(MODI[m].ad)}: şimdilik bu kadar</div>
        <div class="soluk">Bu bölümde şu an sırası gelen kelime yok. Sıradaki tekrar: ${naechsteFaelligkeit()}.${ilkBilgi()}</div>
        <div class="sira">${teklif ? '<button class="btn ana" data-act="ek-yeni" type="button">+3 yeni kelime <kbd>Enter</kbd></button>' : ''}<button class="btn" data-git="ana" type="button">Ana sayfa</button></div>`;
    kart.innerHTML = `<div class="bos">${msg}</div>`;
    tastatur();
  }
  // +3 yeni (günde bir kez): kotayı aşabilir
  function ekYeniAl() { const gs = gs4(); gs.ekYeni = (gs.ekYeni || 0) + 3; gs.ekYeniTeklif = (+gs.ekYeniTeklif || 0) + 1; /* kabul sayısı: günde 1, birikme yoksa 3 */ save(); const b = session.tur && session.tur.boyu; turBaslat(); session.tur.mod = session.modus; if (b) session.tur.boyu = b; zeige(); }

  // ---------- yeni parti: tanıtım kartları art arda, sonra mini sorular (Kern.partiBasladi) ----------
  function partiKur(sel) {
    const ot = session.ot, gs = gs4(), yk = new Set(sel.yoklama || []);
    ot.tanitSira = sel.ids.map(id => ({ id, yoklama: yk.has(id) }));
    ot.partiIds = [];
    ot.yoklama = (ot.yoklama || 0) + yk.size; gs.yoklama = (gs.yoklama || 0) + yk.size;
    ot.parti = true;
  }
  function tanitGoster() {
    const ot = session.ot, x = ot.tanitSira[0];
    aktuell = x.yoklama ? Object.assign(frageYoklama(x.id, x.iddia ? 'iddia' : 'parti'), { start: now() }) : frageTanit(x.id, { kisa: !!(S.items[x.id] && S.items[x.id].yarim && S.items[x.id].seit && !S.items[x.id].tanit), yoklamaDan: !!x.yoklamaDan });
    render(aktuell);
  }
  // tanıtım bitti: öğe kaydı (kotaya sayılır; yarım öğe sayılmaz), 'yeni;neu' satırı; parti bittiyse mini sorular kuyruğa
  function tanitDevam() {
    const q = aktuell; if (!q || q.typ !== 'tanit') return;
    if (q.kilit) { kilitUyar(q); return; }
    const ot = session.ot, t = now(), id = q.id, g = Kern.gun4(t);
    if (q.kuralKart) {
      logEintrag({ modus: 'art', id, item: label(id), frage: 'kural kartı', antwort: '', ergebnis: 'neu', loesung: byId[id] ? byId[id].art + ' ' + byId[id].lemma : '',
        notiz: `bicim:kuralKart${q.kural ? ' | kural:' + q.kural : ''}${q.ornekIds.length ? ' | örnek:' + q.ornekIds.join(',') : ''}${KANCA[id] ? ' | kanca' : ''} | sek:${Math.round((t - q.start) / 1000)}` });
      zeige(); return;
    }
    if (q.kisa && !(ot.tanitSira && ot.tanitSira.length && ot.tanitSira[0].id === id)) {
      // hatırlatma kartı: yalnız kart (5.12; soru ertesi gün kartsız). Log: akt;hatirlat:<öğe>
      const hs = q.hatirlat || {};
      logEintrag({ modus: 'akt', id: 'hatirlat:' + id, item: label(id), frage: 'hatırlatma kartı', antwort: '', ergebnis: 'gosterildi', loesung: trOf(id),
        notiz: `kaynak:${hs.kaynak || ''}${hs.R != null ? ' | R:' + f2(hs.R) : ''}${KANCA[id] ? ' | kanca' : ''} | sek:${Math.round((t - q.start) / 1000)}` });
      save(); zeige(); return;
    }
    // yarım: listeden / okumadan eklenmiş ya da tanıtılıp hiç sorulmadan süresi dolmuş (5.12: Kern.yeniSira onu yarım sayar; yeniden
    // tanıtım kotadan düşmez, günlük yarım sınırına sayılır: yarimGun)
    const it = S.items[id], yarim = !!(it && it.yarim && !(it.m && it.m.S));
    const yeni = S.items[id] = Object.assign(it || { seit: t, quelle: session.modus }, { tanit: t, yarim: 1 });
    delete yeni.iddia;
    if (yarim) yeni.yarimGun = g; else yeni.yeni4 = g;
    if (session.tur) session.tur.neu.push(id);
    const d = heute(); if (kind(id) === 'v') d.neuV = (d.neuV || 0) + 1; else d.neuN = (d.neuN || 0) + 1;
    heuteM(session.modus).neu++;
    logEintrag({ modus: 'yeni', id, item: label(id), frage: 'tanıtım', antwort: '', ergebnis: 'neu', loesung: trOf(id), notiz: `basamak:B0 | bicim:tanit | not:- | parti${yarim ? ' | yarım' : ''}${q.yoklamaDan ? ' | yoklama' : ''} | sek:${Math.round((t - q.start) / 1000)}` });
    ot.partiIds.push(id);
    partiIlerle();
  }
  function partiIlerle(sessiz) {
    const ot = session.ot;
    ot.tanitSira.shift();
    if (!ot.tanitSira.length) Kern.partiBasladi(ot, ot.partiIds || [], Math.random);
    save();
    if (!sessiz) zeige();
  }
  // "Biliyorum · yarın sor" (5.12; eskiden 5 soru sonra aynı turda ön test: kelime az önce kartta görülmüştü): kelime tanıtılmış sayılmaz
  // (kotadan düşmez), `iddia` işaretiyle bekler; en erken ERTESİ GÜN tanıtımsız ön testle sorulur (Kern.sec tur 'iddia'). Bilirse
  // "zaten biliyordun" (S 8,3, hakkından düşmez); bilemezse tanıtım kartı gelir ve normal yeni kelime olur. Log: yeni;<öğe>;…;iddia.
  function tanitSor() {
    const q = aktuell; if (!q || q.typ !== 'tanit' || q.kisa || q.yoklamaDan) return;
    const ot = session.ot;
    if (!ot || !ot.tanitSira || !ot.tanitSira.length || ot.tanitSira[0].id !== q.id) return;
    const t = now(), it = S.items[q.id];
    S.items[q.id] = Object.assign(it || { seit: t, quelle: session.modus }, { tanit: t, iddia: 1 });
    logEintrag({ modus: 'yeni', id: q.id, item: label(q.id), frage: 'tanıtım', antwort: '', ergebnis: 'iddia', loesung: trOf(q.id), notiz: `basamak:B0 | bicim:tanit | not:- | biliyorum | sek:${Math.round((t - q.start) / 1000)}` });
    session.notCip = `${label(q.id)}: tamam, yarın tanıtımsız soracağım`;   // çip sonraki kartın üstünde görünür: hangi kelime olduğu yazsın
    partiIlerle();
  }

  // ---------- metin etkinliği (turda bir): gerçek paragrafta 2–4 boşluk (günlük dikte 14.11'de kaldırıldı) ----------
  function metinKur(sel) {
    const gs = gs4(), kalan = buTurBoyu() - (session.tur ? session.tur.n : 0);
    const a = aktLuecke(sel.adaylar || [], Math.max(2, Math.min(4, kalan)));
    if (!a) return null;
    gs.metin = (gs.metin || 0) + 1;
    return aktFrage(a);
  }

  // ---------- gramer sorusu ana turda (B1 sprinti, sözleşme S2/S3): Kern.sec adım 5 / 10'da { tur: 'gram' } ----------
  // Soruyu Gramer seçer ve çizer (turSorusu / turRender), log satırını ve teil / hayaleti Gramer yazar; uygulama turu ilerletir
  // (sayaç, puan, fx, kombo, tur sonu özeti). Öğe hafızasına yazmaz. Gramer'de tur API'si yoksa ya da soru yoksa normal soru.
  const gramApi = () => !!(window.Gramer && typeof Gramer.turSorusu === 'function' && typeof Gramer.turRender === 'function');
  function gramVarMi(ot) {
    ot.gramSoru = null;
    const a = ot.adim || 0;
    // pencere Kern'den (birikmede tek yuva, adım 5 … boy − 2: Kern.gramPencere)
    const pencere = Kern.gramPencere ? Kern.gramPencere(ot) : (Kern.GRAM_ADIM || []).some(x => a >= x && a <= x + 2);
    if (session.modus !== 'akis' || ot.klavyesiz || ot.gramYok || !gramApi() || !pencere || (ot.gramKonular || []).length >= 2) return false;
    try { ot.gramSoru = Gramer.turSorusu(now(), (ot.gramKonular || []).slice()) || null; } catch (e) { console.warn('Gramer.turSorusu', e); ot.gramYok = true; }
    return !!ot.gramSoru;
  }
  function gramTurFrage(sel) {
    const ot = session.ot, soru = ot && ot.gramSoru;
    if (!soru || !soru.konu) return null;
    ot.gramSoru = null;
    const q = { typ: 'gramTur', soru, sel: Object.assign({}, sel, { id: `g:${soru.konu}:${soru.n}`, bicim: 'gram' }), bicim: 'gram', start: now() };
    q.bitti = sonuc => gramTurBitti(q, sonuc);
    return q;
  }
  // çizim: kart Gramer'e verilir; çizemezse (hata / boş) bu turda gram yok, sıradaki soru
  function gramTurRender(q) {
    sesKes();
    kart.classList.remove('fx-dogru', 'fx-fast', 'fx-yanlis', 'cevaplandi', 'duzen');
    otRender();
    $('#durum-satiri').innerHTML = '<span class="chip vurgu">gramer</span>';
    kart.innerHTML = '';
    let ok = true;
    try { Gramer.turRender(kart, q.soru, q.bitti); } catch (e) { console.warn('Gramer.turRender', e); ok = false; }
    if (!ok || !kart.innerHTML.trim()) { session.ot.gramYok = true; if (aktuell === q) aktuell = null; zeige(); return; }
    tastatur();
  }
  // Gramer cevabı değerlendirdi: tur sayacı (+ ayrı gram sayımı), puan, fx / kombo, oturum adımı; Devam (Gramer çizmediyse)
  function gramTurBitti(q, r) {
    if (aktuell !== q || q.wartet) return;
    const urteil = r && ['richtig', 'fast', 'falsch'].includes(r.urteil) ? r.urteil : 'falsch', ot = session.ot, tu = session.tur;
    q.wartet = true; q.urteil = urteil; q.antwort = r && r.antwort != null ? String(r.antwort) : ''; q.bittiT = performance.now();
    zaehlen(q, urteil);
    session.q++;
    if (ot) { Kern.oturumIsle(ot, q.sel, { ergebnis: urteil }, Math.random); (ot.gramKonular = ot.gramKonular || []).push(q.soru.konu); }
    if (tu) { const g = tu.gram = tu.gram || { n: 0, richtig: 0, fast: 0, falsch: 0 }; g.n++; g[urteil]++; }
    fxCevap(urteil);
    save(); renderHedef(); renderPlan();
    if (!kart.querySelector('.devam-btn')) {
      const yer = kart.querySelector('#g-sonuc .sonuc') || kart.querySelector('#g-sonuc') || kart;
      yer.insertAdjacentHTML('beforeend', `<div class="notlar">${urteil === 'richtig' ? devamBtn('gtur', 'devam', otoMs()) : devamKilitli(q, 'gtur', 'devam', urteil === 'falsch' ? GRAM_KILIT_MS : KILIT_MS)}</div>`);
    } else if (urteil === 'richtig') otoDolum(gramKalan());
    const b = kart.querySelector('.devam-btn');
    if (b) requestAnimationFrame(() => { const rr = b.getBoundingClientRect(), vh = window.visualViewport ? visualViewport.height : innerHeight; if (rr.bottom > vh - 4 || rr.top < 0) b.scrollIntoView({ block: 'end' }); });
    if (urteil === 'richtig') otoGec(q, () => zeige(), gramKalan());
  }
  // Gramer doğru cevabı kendi dolumuyla (GRAM_OTO_MS) notlayıp bitti() çağırır; uygulama ayarın kalanını bekler (toplam ≈ ayar, en az 0,5 sn)
  const GRAM_OTO_MS = 1400;
  const gramKalan = () => (otoMs() > 0 ? Math.max(500, otoMs() - GRAM_OTO_MS) : 0);
  // ekrandaki (modülün çizdiği) Devam'ın dolumunu verilen süreyle yeniden başlatır; 0 → dolum kalkar (elle)
  function otoDolum(ms) {
    kart.querySelectorAll('.devam-btn').forEach(b => {
      const d = b.querySelector('.dolum'); if (d) d.remove();
      if (!(ms > 0)) { b.classList.remove('otomatik'); return; }
      b.classList.add('otomatik');
      b.insertAdjacentHTML('afterbegin', `<span class="dolum" style="animation-duration:${ms}ms"></span>`);
    });
  }
  // tıklama / tuş: önce Gramer; cevaplanmış soruda Devam (bizim ya da Gramer'in .devam-btn'i) ya da Enter sıradaki soruya geçirir
  // (bitti bu olayın içinde çağrıldıysa geçmez: cevabı gösteren basış Devam sayılmaz)
  // 8.11 (diğer sorular gibi): Gramer'in sonuç paneli görününce yanlış / küçük hatada Devam kilitli (Gramer'in Devam'ı da kilitlenir);
  // 12.11: gramer yanlışında 4 sn (GRAM_KILIT_MS: açıklama ve kural okunsun), küçük hatada 2,5 sn (KILIT_MS; diğer soru türleri de 2,5 sn);
  // panel görünürken basılan tek Enter / Devam hem notlatır (Gramer bitti) hem geçer (eskiden ikinci Enter gerekiyordu). Cevabı veren basış Devam sayılmaz.
  function gramSonucGor(q) {
    if (q.sonucT != null) return;
    const so = kart.querySelector('#g-sonuc .sonuc'); if (!so) return;
    q.sonucT = now();
    if (so.classList.contains('richtig')) return;
    const ms = so.classList.contains('falsch') ? GRAM_KILIT_MS : KILIT_MS;
    kilitKur(q, ms);
    kart.querySelectorAll('#g-sonuc .devam-btn').forEach(b => {
      b.disabled = true; b.setAttribute('aria-disabled', 'true'); b.classList.add('kilitli');
      if (!b.querySelector('.geri-sayim')) b.insertAdjacentHTML('afterbegin', `<span class="geri-sayim" style="animation-duration:${ms}ms"></span>`);
    });
  }
  function gramTurOlay(e, tus) {
    const q = aktuell;
    if (!tus && e.target.closest('[data-gtur]')) { if (q.wartet) { if (devamHazir(q)) zeige(); else kilitUyar(q); } return true; }
    const once = q.sonucT != null;   // sonuç paneli bu olaydan önce görünüyordu
    const devam = tus ? e.key === 'Enter' && !e.repeat : !!(e.target.closest && e.target.closest('.devam-btn'));
    if (once && devam && q.kilit) { if (tus) e.preventDefault(); kilitUyar(q); return true; }
    let tuk = false;
    try { tuk = !!(tus ? typeof Gramer.turTus === 'function' && Gramer.turTus(e) : typeof Gramer.turKlick === 'function' && Gramer.turKlick(e)); } catch (err) { console.warn('Gramer tur olayı', err); }
    if (aktuell !== q) return true;
    gramSonucGor(q);
    const ayniOlay = q.bittiT != null && q.bittiT >= e.timeStamp;
    if (q.wartet && devam && (!ayniOlay || once)) { if (tus) e.preventDefault(); if (devamHazir(q)) zeige(); else kilitUyar(q); return true; }
    return tuk;
  }

  // odak ekranı: üst %45 talimat + kelime / cümle + seviye noktaları (.q-ust), alt %55 cevap alanı (.q-alt, başparmak bölgesi);
  // sonuç paneli cevap alanının yerine açılır (#sonuc). Bilmiyorum / Göster hep alt satırın solunda.
  // 4.12: yanındaki küçük not kalktı (Tuna: "genel fonta uymayan küçük yazı"); kısayol düğmelerin title'ında
  const UMLAUT_IC = `<div class="klavye ic" aria-label="Özel harfler" title="ä ö ü ß · klavyeden: a: o: u: s: (ha:tte → hätte)">${['ä', 'ö', 'ü', 'ß'].map(c => `<button type="button" data-c="${c}" tabindex="-1">${c}</button>`).join('')}</div>`;
  function render(q) {
    sesKes();   // önceki sorunun sesi yeni soruya taşmasın
    kart.classList.remove('fx-dogru', 'fx-fast', 'fx-yanlis', 'cevaplandi', 'duzen');
    otRender();
    if (q.typ === 'akt') { aktRender(q); return; }
    const info = [];
    const s = q.sel || {};
    if (session.notCip) { info.push(`<span class="chip vurgu">${esc(session.notCip)}</span>`); session.notCip = null; }
    if (s.neden === 'ilk') {
      // ilk hatırlama: tanıtım kartından sonraki ilk soru (sonraki turda ve ≥ 3 dk sonra, yoksa ertesi gün)
      const tn = S.items[q.id] && S.items[q.id].tanit, dk = tn ? Math.round((now() - tn) / 60000) : 0, gf = tn ? Math.round((Date.parse(tag() + 'T12:00:00') - Date.parse(tag(tn) + 'T12:00:00')) / DAY) : 0;
      info.push(`<span class="chip vurgu">ilk hatırlama · ${gf >= 2 ? gf + ' gün önce' : gf === 1 ? 'dün' : dk >= 90 ? Math.round(dk / 60) + ' saat önce' : dk + ' dk önce'} tanıştın</span>`);
    }
    else if (s.neden === 'artset') info.push(`<span class="chip vurgu">aynı kural: ${esc((s._k && s._k.kural) || '')} → ?</span>`);
    else if (s.neden === 'ayir') info.push('<span class="chip vurgu">karıştırdıkların</span>');
    // seviye atlama anı (önceki cevaptan): çip + ayrı ses
    if (session.seviyeCip && session.seviyeCip.length) {
      session.seviyeCip.forEach(x => info.push(`<span class="chip seviye-cip">${deItemHTML(x.id)} → ${SEVIYE_AD[x.sv]}</span>`));
      session.seviyeCip = []; ton('seviye');
    }
    // öğenin adı burada gösterilmez: TR→DE sorularında cevabı ele verir
    $('#durum-satiri').innerHTML = info.join(' ');
    if (q.typ === 'paket') { paketRender(q); return; }
    if (q.typ === 'tanit') { kart.classList.add('duzen'); kart.innerHTML = q.html; tastatur(); tanitSes(q); tanitKilit(q); return; }
    let alt = '';
    if (q.mc) {
      // şıklar gizli (S5): önce aklından söyle, sonra Enter / Boşluk / dokunuşla aç; açılmadan seçim yok, Bilmiyorum (0) her zaman
      alt = `<div class="mc-yer"><div class="mc kapali" id="mc" aria-hidden="true">${q.optionen.map((o, i) => `<button class="mc-opt" data-mc="${i}" type="button" tabindex="-1"><kbd>${i + 1}</kbd> ${esc(o.t)}</button>`).join('')}</div>
        <button class="mc-perde" id="mc-perde" type="button" data-act="mc-ac"><span class="mc-perde-bas">🗣 Önce aklından söyle</span><span class="mc-perde-alt">sonra şıkları aç: dokun<span class="klavye-ipucu"> ya da <kbd>Enter</kbd> / <kbd>Boşluk</kbd></span></span></button></div>
        <div class="alt-sira"><button class="btn mini bilmiyorum" type="button" data-act="mc-weiss-nicht">Bilmiyorum <kbd>0</kbd></button></div>`;
    } else if (q.ayir) {
      alt = `<div class="ay-sec">${q.ayir.ids.map((x, i) => `<button class="btn ay-btn" data-ayir="${i}" type="button"><span class="ay-kelime">${deItemHTML(x)}</span><kbd>${i + 1}</kbd></button>`).join('')}</div>`;
    } else if (q.artFrage) {
      alt = `<div class="art-sec">${['der', 'die', 'das'].map((a, i) => `<button class="btn art-btn art-${a}" data-art="${a}" type="button"><span><span class="sekil" aria-hidden="true"></span>${a}</span><kbd>${i + 1}</kbd></button>`).join('')}</div>`;
    } else if (q.input) {
      // tam cümle: kademeli yardım (ilk kelime → kelime bankası); zor soruda yok
      const yardim = q.cumleYardim && !s.zor ? `<div class="cy" id="cy"><div class="cy-sira"><button class="btn mini cy-btn" type="button" data-act="cumle-yardim">İpucu: ilk kelime</button><span class="soluk cy-not">ipucu seviye atlatmaz</span></div><div class="cy-banka" id="cy-banka" hidden></div></div>` : '';
      alt = `<form class="cevap-form" id="cevap-form" autocomplete="off"><div class="yaz-kutu"><input id="cevap" type="text" enterkeyhint="go" spellcheck="false" autocapitalize="off" autocomplete="off" placeholder="${esc(q.placeholder || '')}" aria-label="Cevap">${UMLAUT_IC}</div>
        ${yardim}<div class="alt-sira">${q.yoklama ? '<button class="btn mini bilmiyorum" type="button" data-act="goster">Göster</button>' : '<button class="btn mini bilmiyorum" type="button" data-act="weiss-nicht">Bilmiyorum</button>'}<button class="btn ana" type="submit">Kontrol <kbd>Enter</kbd></button></div></form>`;
    }
    kart.classList.add('duzen');
    const zor = s.zor ? '<div class="zor-rozet" title="Doğru yaparsan seviye atlar">Zor soru · ipucusuz</div>' : '';
    kart.innerHTML = `<div class="q-ust">${zor}${q.html}${seviyeNokta(q.id)}</div><div class="q-alt" id="q-alt">${alt}</div><div id="sonuc" class="sonuc-yer"></div>`;
    tastatur();
    // Almancası ekranda olan soruda (anlamı ne? / metinde) kelime soruyla birlikte okunur; cevaptan sonra tekrar okunmaz
    if ((q.bicim === 'anla' || q.bicim === 'metinde') && !q.sesCaldi && session.etkilesim && sesAcik() && S.einst.otoSes !== false && q.id && SES_TYP.has(q.typ) && kind(q.id) !== 'p') { q.sesCaldi = true; later(() => { if (aktuell === q) sprich(label(q.id).replace('sich(D)', 'sich')); }, 120); }
    if (q.artFrage || q.ayir) q.freiAb = now() + 400;
    const inp = $('#cevap');
    if (inp) inp.focus();
  }
  // sonuç paneli: cevap alanının yerine; Devam görünür alanın altında kalsın (uzun panelde sayfa sona kayar)
  function panelGoster(html) {
    const alt = $('#q-alt'); if (alt) alt.hidden = true;
    $('#sonuc').innerHTML = html;
    kart.classList.add('cevaplandi');
    if (document.activeElement && document.activeElement.blur && document.activeElement.id !== 'cevap') document.activeElement.blur();
    const b = kart.querySelector('#sonuc .devam-btn');
    if (b) requestAnimationFrame(() => {
      const r = b.getBoundingClientRect(), vh = window.visualViewport ? visualViewport.height : innerHeight;
      if (r.bottom > vh - 4 || r.top < 0) b.scrollIntoView({ block: 'end' });
    });
    // "doğrusunu bir kez yaz" kutusu: klavyeli cihazda odak (mobilde dokununca; klavye kendiliğinden açılıp paneli örtmesin)
    const d = $('#duzelt-inp');
    if (d && !d.readOnly && window.matchMedia && matchMedia('(hover: hover)').matches) d.focus({ preventScroll: true });
  }
  // tanıtım kartı kilidi (S6): en az kilitMs geçsin ve ses çalıyorsa bitsin (en çok 5 sn daha); sonra Devam açılır
  function tanitKilit(q) {
    if (!q.kilit || q.kilitBasladi) return;
    q.kilitBasladi = true;
    const bitir = () => { q.kilit = false; kilitGuncelle(q); };
    const bak = t1 => { if (aktuell !== q) return; if (q.sesCaldi && sesCaliyor() && now() - t1 < 5000) setTimeout(() => bak(t1), 150); else bitir(); };
    setTimeout(() => bak(now()), Math.max(0, q.kilitMs - (now() - q.kilitT0)));
  }
  // tanıtım: ses ilk dokunuştan sonra kendiliğinden (tarayıcı izni); her dokunuşta yeniden çalmaz
  function tanitSes(q) {
    if (!session.etkilesim || !sesAcik() || q.sesCaldi) return;
    q.sesCaldi = true;
    later(() => { if (aktuell === q) sprich(label(q.id).replace('sich(D)', 'sich')); }, 300);
  }

  // seçili bölümün en yakın vadesi
  function naechsteFaelligkeit() {
    const f = FILTER[session.modus] || FILTER.akis, ds = [];
    if (session.modus === 'paket') Object.values(S.pakete).forEach(p => { if (p.m && p.m.due) ds.push(p.m.due); });
    else Object.entries(S.items).forEach(([id, it]) => { if (!gueltig(id + ':x') || !f(id)) return; if (it.m && it.m.S) ds.push(it.m.due); if (it.art && it.art.S) ds.push(it.art.due); });
    if (!ds.length) return '—';
    const m = Math.min(...ds);
    const d = m - now();
    if (d <= 0) return 'şimdi';
    if (d < 3600000) return `${Math.max(1, Math.round(d / 60000))} dk sonra`;
    if (d < DAY) return `${Math.round(d / 3600000)} saat sonra`;
    return new Date(m).toLocaleDateString('tr-TR');
  }

  // kelime farkı (G.pruefen diff: eq / ins = senin fazlan / del = eksik); yan yana fazla + eksik kelime çifti harf düzeyinde
  function diffHTML(res) {
    const d = res.diff || [], out = [];
    for (let i = 0; i < d.length; i++) {
      const x = d[i], y = d[i + 1];
      if (x.op === 'eq') { out.push(esc(x.t)); continue; }
      if (y && y.op !== 'eq' && y.op !== x.op) {
        const [u, z] = x.op === 'ins' ? [x.t, y.t] : [y.t, x.t];
        if (Kern.lev(u.toLowerCase(), z.toLowerCase()) <= Math.max(2, Math.floor(z.length / 2))) { out.push(harfFark(u, z)); i++; continue; }
      }
      out.push(x.op === 'ins' ? `<span class="h-fazla">${esc(x.t)}</span>` : `<span class="h-eksik">${esc(x.t)}</span>`);
    }
    return out.join(' ');
  }

  // tam cümle farkı (G.cumleKontrol diff, öğrencinin sırasıyla): ok yeşil · yazım sarı (harf farkı) · yanlış kırmızı üstü çizili + doğrusu ·
  // eksik araya soluk altı çizili · fazla üstü çizili · yer (doğru kelime yanlış yerde) ↔ işaretli
  function cumleFarkHTML(diff) {
    return (diff || []).map(x => {
      const w = String(x.w || ''), d = String(x.d || '');
      switch (x.t) {
        case 'ok': return `<span class="cd ok">${esc(w || d)}</span>`;
        case 'yazim': return `<span class="cd yazim" title="${esc(d)}">${d ? harfFark(w, d) : esc(w)}</span>`;
        case 'yanlis': return `<span class="cd yanlis"><s>${esc(w)}</s>${d ? `<span class="cd-dogru">${esc(d)}</span>` : ''}</span>`;
        case 'eksik': return `<span class="cd eksik" title="eksik kelime">${esc(d || w)}</span>`;
        case 'fazla': return `<span class="cd fazla" title="fazla kelime"><s>${esc(w)}</s></span>`;
        case 'yer': return `<span class="cd yer" title="yeri yanlış">${esc(w || d)}<span class="cd-yer-im" aria-hidden="true">↔</span></span>`;
        default: return `<span class="cd">${esc(w || d)}</span>`;
      }
    }).join(' ');
  }
  // etiketlerin kısa Türkçe açıklaması (cümle sonucunda); fiil yerinde hedef cümlenin yapısına göre (yan cümle bağlacı / ana cümle)
  const YAN_BAGLAC = /(?:^|[\s,])(weil|dass|obwohl|nachdem|bevor|damit|falls|ob|wenn)\s/i;
  function etiketAcik(tag, hedef) {
    const t = String(tag || '').toLowerCase();
    if (t === 'fiil yeri') {
      const m = String(hedef || '').match(YAN_BAGLAC);
      return m ? `<b>fiil yeri</b>: „${esc(m[1].toLowerCase())}“ ile başlayan yan cümlede çekimli fiil sona gider`
        : '<b>fiil yeri</b>: ana cümlede çekimli fiil 2. sırada; Perfekt ve modal fiilde ikinci fiil (Partizip / mastar) sona gider';
    }
    const A = {
      'yazım': 'yazım: kelime doğru, birkaç harf farklı (sarı)',
      'artikel/çekim': 'artikel / ek: kelime doğru, biçimi yanlış (den / dem, -e / -en)',
      'kelime sırası': 'kelime sırası: kelimeler doğru, sıraları farklı (↔ işaretli kelimeler)',
      'eksik kelime': 'eksik kelime: altı çizili soluk kelimeler senin cümlende yok',
      'fazla kelime': 'fazla kelime: üstü çizili kelimeler doğru cümlede yok',
      'edat': 'edat: bu fiil / ifade başka bir edatla kullanılır',
      'yardımcı fiil': 'yardımcı fiil: Perfekt\'te haben mi sein mi? Yer değiştirme ve durum değişimi çoğu zaman sein',
      'büyük/küçük harf': 'büyük / küçük harf: Almancada isimler büyük harfle başlar (tek başına hata sayılmaz)',
      'groß/klein': 'büyük / küçük harf: Almancada isimler büyük harfle başlar (tek başına hata sayılmaz)',
      'noktalama': 'noktalama: yan cümle virgülle ayrılır (tek başına hata sayılmaz)',
      'dönüşlü zamir': 'dönüşlü zamir: fiil sich ile kullanılır (ich freue mich, du freust dich)',
      'dönüşlü': 'dönüşlü zamir: fiil sich ile kullanılır (ich freue mich, du freust dich)',
      'umlaut': 'umlaut: ä / ö / ü / ß (ae / oe / ue / ss da doğru sayılır)',
      'umlaut/ß': 'umlaut: ä / ö / ü / ß (ae / oe / ue / ss da doğru sayılır)',
      'nicht': 'nicht: olumsuzluk eksik ya da yanlış yerde',
      'hedef kelime': 'sorulan kelime: cümlede yok ya da yanlış',
    };
    return A[t] ? A[t].replace(/^([^:]+):/, '<b>$1</b>:') : '';
  }

  // ---------- seçmeli ----------
  // şıklar gizli (yer baştan ayrılmış: kayma yok): perdeye / karta dokunmak, Enter ya da Boşluk açar (soru açıldıktan ≥ 0,45 sn sonra)
  function mcAufdecken(q) {
    if (aktuell !== q || q.done || q.offen || now() - (q.start || 0) < MC_AC_MIN) return;
    q.offen = true; q.revealAt = now();
    const mc = $('#mc'), pd = $('#mc-perde');
    if (mc) { mc.classList.remove('kapali'); mc.removeAttribute('aria-hidden'); mc.querySelectorAll('.mc-opt').forEach(b => b.removeAttribute('tabindex')); }
    if (pd) pd.remove();
  }
  // seçmeli cevap → sonuc (notu sistem verir): doğru · yanlış (başka kelime) · bilmiyorum. Şıklar artık hep farklı kelime: artikel / edat burada sınanmaz
  function mcWahl(i, weissNicht) {
    const q = aktuell;
    if (!q || !q.mc || q.done) return;
    if (!weissNicht && (!q.offen || !q.optionen[i])) return;
    q.done = true;
    clearTimers();
    const t = now();
    const opt = weissNicht ? null : q.optionen[i];
    const ok = !!(opt && opt.ok);
    const rt = q.revealAt ? t - q.revealAt : 99999;
    q.sek = Math.round((t - q.start) / 1000);
    q.antwort = weissNicht ? '' : opt.t;
    const tip = weissNicht ? 'bilmiyorum' : ok ? 'dogru' : 'yanlis';
    const sonuc = { bicim: q.bicim, tip, sure: weissNicht ? null : rt, artikel: null, etiketler: [] };
    const not = Kern.notVer(sonuc);
    q.sonuc = sonuc; q.not = not;
    const urteil = not.ergebnis || (ok ? 'richtig' : 'falsch');
    dikkatNotieren(urteil !== 'falsch', not.m == null && not.a == null);
    fxCevap(urteil);
    if (urteil === 'richtig') { panelGoster(sonucPanel(q, not, { kisa: true })); otoGec(q, ilerle); return; }
    panelGoster(sonucPanel(q, not, { weissNicht, secilen: weissNicht ? null : opt.t, secilenId: weissNicht || !opt.id || opt.id === q.id ? null : opt.id }));
  }
  // ---------- doğru cevapta kendiliğinden geçiş (8.11, Tuna: "otomatik geçme çok hızlı oluyor bazen") ----------
  // Tek ayar S.einst.otoGecis (Ayarlar → "Doğru cevapta geçiş": 1 sn / 2 sn / 3,5 sn / 0 = elle, yalnız Enter / Devam); varsayılan 2 sn.
  // Bütün doğru-geçişler (soru, seçmeli, artikel, ayır, itiraz, metin, paket, turdaki gramer / ses) otoGec'ten: Devam'ın dolum çizgisi aynı süre.
  // Ses çalıyor ya da sırada (TTS gecikmesi, speechSynthesis.pending) ise bekler; ses bitince en az OTO_SES_SONRA daha; en çok OTO_EN_COK.
  // Panelde fare gezinince sayaç durur (çıkınca sürer); panele dokunma / tıklama ya da Boşluk sayacı kapatır (elle: Enter / Devam).
  // Süre zamanlayıcı adımlarıyla sayılır (OTO_ADIM): testte hızlandırılmış zamanlayıcıyla da tutarlı.
  const OTO_SECENEK = [1000, 2000, 3500, 0], OTO_VARSAYILAN = 2000;
  const otoMs = () => (S.einst && OTO_SECENEK.includes(S.einst.otoGecis) ? S.einst.otoGecis : OTO_VARSAYILAN);
  const OTO_SES_SONRA = 600, OTO_EN_COK = 6000, OTO_ADIM = 100;
  const sesSirada = () => { try { return !!window.speechSynthesis && !!(speechSynthesis.speaking || speechSynthesis.pending); } catch (e) { return false; } };
  // gec: süre dolunca çağrılır (q hâlâ ekrandaysa); ms verilmezse ayar (otoMs)
  function otoGec(q, gec, ms) {
    if (!q) return;
    ms = ms == null ? otoMs() : ms;
    const o = q.oto = { ms, gecen: 0, sesSon: -1, dur: ms > 0 ? '' : 'elle' };
    if (!(ms > 0)) return;
    const tik = () => {
      if (aktuell !== q || q.oto !== o || o.dur === 'elle') return;
      if (o.dur === 'fare') { later(tik, OTO_ADIM); return; }
      o.gecen += OTO_ADIM;
      const ses = sesCaliyor() || sesSirada();
      if (ses) o.sesSon = o.gecen;
      const sesBekle = ses || (o.sesSon >= 0 && o.gecen - o.sesSon < OTO_SES_SONRA);
      if ((o.gecen >= o.ms && !sesBekle) || o.gecen >= Math.max(OTO_EN_COK, o.ms)) { q.oto = null; gec(); return; }
      later(tik, OTO_ADIM);
    };
    later(tik, OTO_ADIM);
  }
  // sayaç durdu ('fare': geçici, dolum duraklar) ya da kapandı ('elle': dolum kalkar, Enter / Devam bekler)
  function otoDur(neden) {
    const o = aktuell && aktuell.oto;
    if (!o || o.dur === 'elle' || o.dur === neden) return;
    o.dur = neden;
    kart.querySelectorAll('.devam-btn .dolum').forEach(d => {
      if (neden === 'elle') { const b = d.closest('.devam-btn'); d.remove(); if (b) b.classList.remove('otomatik'); } else d.style.animationPlayState = 'paused';
    });
  }
  function otoSurdur() {
    const o = aktuell && aktuell.oto;
    if (!o || o.dur !== 'fare') return;
    o.dur = '';
    kart.querySelectorAll('.devam-btn .dolum').forEach(d => { d.style.animationPlayState = 'running'; });
  }
  const OTO_PANEL = '.sonuc, #sonuc, #g-sonuc';
  // fare: panel üstünde gerçekten hareket edince (yerinde duran imleç sayılmaz) durur, panelden çıkınca sürer
  kart.addEventListener('pointermove', e => {
    const o = aktuell && aktuell.oto;
    if (!o || o.dur === 'elle' || e.pointerType !== 'mouse' || !(e.target.closest && e.target.closest(OTO_PANEL))) return;
    if (o.fx == null) { o.fx = e.clientX; o.fy = e.clientY; return; }
    if (Math.abs(e.clientX - o.fx) + Math.abs(e.clientY - o.fy) > 4) otoDur('fare');
  });
  kart.addEventListener('pointerout', e => {
    const o = aktuell && aktuell.oto;
    if (!o || o.dur !== 'fare' || e.pointerType !== 'mouse') return;
    const r = e.relatedTarget;
    if (!(r && r.closest && r.closest(OTO_PANEL))) { o.fx = null; otoSurdur(); }
  });
  // dokunma / tıklama (Devam dışında): sayaç kapanır
  kart.addEventListener('pointerdown', e => {
    const o = aktuell && aktuell.oto;
    if (!o || o.dur === 'elle' || !(e.target.closest && e.target.closest(OTO_PANEL)) || e.target.closest('.devam-btn')) return;
    otoDur('elle');
  }, true);

  // artikel flaşı: ≤ 8 sn doğru → 3; daha yavaş → 3 (+0,7); yanlış → 1
  function artWahl(a) {
    const q = aktuell;
    if (!q || !q.artFrage || q.done || now() < (q.freiAb || 0)) return;
    q.done = true;
    clearTimers();
    const n = byId[q.id], rt = now() - q.start, ok = a === n.art;
    q.antwort = a; q.sek = Math.round(rt / 1000);
    const sonuc = { bicim: 'artikel', tip: 'flas', dogru: ok, sure: rt, etiketler: ok ? [] : [`artikel ${a} → ${n.art}`] };
    if (rt < 450) sonuc.etiketler.push('çok hızlı');
    q.sonuc = sonuc; q.not = Kern.notVer(sonuc);
    dikkatNotieren(ok, rt < 450);
    fxCevap(ok ? 'richtig' : 'falsch');
    panelGoster(sonucPanel(q, q.not, ok ? {} : { secilen: a }));
    if (ok) otoGec(q, ilerle);
  }

  // ---------- boşluk / cümle kontrolünün ortak son adımı (8.11 tutarlılık; G.bosPruef / G.cumleKontrol'ün üstünde) ----------
  // ae / oe / ue / ss her yerde tam doğru; yalnız umlaut farkı 'umlaut' (yazım değil); umlaut farkıyla sözlükte başka kelime (schon / schön) yanlış,
  // aynı öğenin başka biçimi (Bruder / Brüder) çekim; ismi küçük harfle yazmak her modülde küçük hata 'büyük harf' (tip yazim: seviye atlatmaz)
  const aeAc = s => String(s || '').replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/Ä/g, 'Ae').replace(/Ö/g, 'Oe').replace(/Ü/g, 'Ue').replace(/ß/g, 'ss');
  const cNorm = s => G.norm(String(s || '')).replace(/[.,!?;:„“"()…]/g, '').replace(/\s+/g, ' ').trim();
  const aeEsit = (a, b) => aeAc(cNorm(a)).toLowerCase() === aeAc(cNorm(b)).toLowerCase();
  const umlEsit = (a, b) => { const f = s => cNorm(s).toLowerCase().replace(/ä/g, 'a').replace(/ö/g, 'o').replace(/ü/g, 'u').replace(/ß/g, 'ss'); return f(a) === f(b); };
  const FW_ART = /^(der|die|das|den|dem|des|ein|eine|einen|einem|einer|eines)$/i;
  // hedefte büyük harfli (isim) kelime, yazılanda aynı kelime küçük harfle (artikeller atlanır)
  function kucukIsim(input, ziel) {
    const ut = cNorm(input).split(' ').filter(w => w && !FW_ART.test(w)), zt = cNorm(ziel).split(' ').filter(w => w && !FW_ART.test(w));
    return zt.some(z => /^[A-ZÄÖÜ]/.test(z) && ut.some(u => /^[a-zäöü]/.test(u) && aeAc(u).toLowerCase() === aeAc(z).toLowerCase()));
  }
  const fiBul = w => { const fi = formIdx(), x = String(w || '').trim(); return fi.get(x) || fi.get(x.toLowerCase()) || fi.get(x.charAt(0).toUpperCase() + x.slice(1)) || null; };
  // boşluk sonucu (G.bosPruef) → düzeltilmiş sonuç. id: sorulan öğe (isim mi; umlaut farkı başka kelime mi)
  function bosSon(r, input, ziel, id) {
    if (!r || !input) return r;
    const isim = id ? kind(id) === 'n' : /^[A-ZÄÖÜ]/.test(String(ziel).trim());
    if (r.urteil !== 'richtig' && aeEsit(input, ziel)) r = Object.assign({}, r, { urteil: 'richtig', tip: 'dogru', tags: [] });
    else if (r.urteil !== 'richtig' && umlEsit(input, ziel)) {
      const tek = !/\s/.test(cNorm(input)), fid = tek ? fiBul(cNorm(input)) : null;
      if (fid && id && fid !== id) r = Object.assign({}, r, { urteil: 'falsch', tip: 'yanlis', tags: ['farklı kelime'] });
      else if (fid && id && fid === id) r = Object.assign({}, r, { urteil: 'fast', tip: 'cekim', tags: ['çekim'] });
      else r = Object.assign({}, r, { urteil: 'fast', tip: 'umlaut', tags: ['umlaut'] });
    }
    if (isim && r.urteil !== 'falsch' && kucukIsim(input, ziel)) r = Object.assign({}, r, { urteil: 'fast', tip: r.tip === 'dogru' || !r.tip ? 'yazim' : r.tip, tags: (r.tags || []).filter(x => x !== 'groß/klein').concat('büyük harf') });
    // 4.12 (6 inceleme: bereits → schon, daher → deshalb, Erde → Welt cümlede yanlış m1; metin boşluğunda aynı cevap küçük hata): eş anlamlı küçük hata
    if (r.urteil === 'falsch' && id && esAnlamli(input, id)) r = Object.assign({}, r, { urteil: 'fast', tip: 'yazim', tags: ['eş anlamlı: aranan ' + String(ziel).trim()] });
    return r;
  }
  const bosA = (input, ziel, alts, id) => bosSon(G.bosPruef(input, ziel, alts, id && kind(id) === 'n' ? { art: bosArt(id, ziel) } : null), input, ziel, id);
  // auswerten'in son adımı: boşluk soruları (bos0 / bos / Goethe boşluğu) ve tam cümle (isim küçük harfle → küçük hata)
  function kontrolSon(q, r, input) {
    if (!r || q.yoklama) return r;
    if (q.voll && r.cumle && r.urteil === 'richtig' && (r.tags || []).includes('büyük/küçük harf')) return Object.assign({}, r, { urteil: 'fast', tip: 'yazim' });
    if (!q.voll && (/^bos/.test(q.bicim || '') || q.modus === 'luecke') && q.ziel) return bosSon(r, input, q.ziel, q.id);
    return r;
  }
  // yazılı cevabın türü (cümle / boşluk): G.pruefen sonucundan; tam cümlede hedef kelime varsa hata başka yerde (m3, fast)
  function tipAus(r, q) {
    if (r.tip) return r.tip;
    if (r.urteil === 'richtig') return 'dogru';
    if (q.voll) {
      const hedef = q.hedefForm ? q.hedefForm.toLowerCase().split(' ') : [];
      const u = ' ' + G.norm(q.antwort || '').toLowerCase().replace(/[.,!?;:]/g, ' ') + ' ';
      return hedef.length && hedef.every(w => u.includes(' ' + w + ' ')) ? 'cumleFast' : 'cumleYanlis';
    }
    if (r.urteil === 'fast') return r.tags.includes('umlaut/ß') ? 'umlaut' : 'yazim';
    // çekim yalnız içerik kelimeleri (artikel / zamir / edat dışı) cevapta varsa ya da aynı kelimenin başka ekiyse (die Tür ↔ das Fenster çekim değil)
    if (r.tags.some(x => x === 'artikel/çekim' || x === 'yardımcı fiil' || x === 'çekim')) {
      const FW = /^(der|die|das|den|dem|des|ein|eine|einen|einem|einer|eines|kein\w*|mein\w*|dein\w*|sein\w*|ihr\w*|unser\w*|eur\w*|am|im|zum|zur|vom|beim|ans|ins|hat|habe|hast|haben|habt|ist|bin|bist|sind|seid)$/i;
      const ut = G.norm(q.antwort || '').split(' ').filter(Boolean), zt = G.norm(r.ziel || q.ziel || '').split(' ').filter(w => w && !FW.test(w));
      if (zt.every(t => ut.some(x => x.toLowerCase() === t.toLowerCase() || G.yakin(x, t)))) return 'cekim';
    }
    return 'yanlis';
  }
  // ---------- tam cümle: kademeli yardım (1. ilk kelime girdiye, 2. kelime bankası: cümlenin kelimeleri karışık çip) ----------
  // yardım ipucu sayılır: q.ipucu = 1 (Kern.uygula: pk / bm artmaz), ipucu:1 / 0, not ofseti (yardimNot); zor soruda yok
  const cumleKelimeler = de => String(de || '').split(/\s+/).map(w => w.replace(/^[„“"'(]+|[.,!?;:“"')]+$/g, '')).filter(Boolean);
  function cumleYardim() {
    const q = aktuell; if (!q || q.done || !q.cumleYardim || (q.sel && q.sel.zor)) return;
    const y = q.yardim = q.yardim || [], inp = $('#cevap'), w = cumleKelimeler(q.ziel), btn = kart.querySelector('[data-act="cumle-yardim"]');
    if (!w.length || !inp) return;
    if (!y.includes('ilk')) {
      y.push('ilk');
      const v = inp.value.trim();
      if (v.split(/\s+/)[0].toLowerCase() !== w[0].toLowerCase()) inp.value = w[0] + ' ' + v;
      else if (!/\s$/.test(inp.value)) inp.value += ' ';
      if (btn) btn.textContent = 'İpucu: kelime bankası';
    } else if (!y.includes('banka')) {
      y.push('banka');
      let k = w.slice(1).map((t, i) => ({ t, i }));
      for (let n = 0; n < 4 && k.length > 2 && k.every((x, i) => x.i === i); n++) k = shuffle(k);
      if (k.length > 2 && k.every((x, i) => x.i === i)) k.push(k.shift());
      const b = $('#cy-banka');
      if (b) { b.innerHTML = k.map(x => `<button type="button" class="kb-chip" data-kb="${esc(x.t)}" tabindex="-1">${esc(x.t)}</button>`).join(''); b.hidden = false; }
      if (btn) btn.remove();
    }
    q.ipucu = 1; q.ipucuLv = y.includes('banka') ? 0 : 1;
    inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length);
  }
  // kelime bankası çipi: kelime girdinin sonuna; kullanılan çip soluk (yeniden de eklenebilir)
  function bankaEkle(chip) {
    const q = aktuell, inp = $('#cevap'); if (!q || q.done || !inp || inp.readOnly) return;
    inp.value = inp.value.replace(/\s+$/, '') + (inp.value.trim() ? ' ' : '') + chip.dataset.kb + ' ';
    chip.classList.add('kullanildi');
    inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length);
  }
  // yardımla doğru: not 3 kalır, büyüme az (ilk kelime +0,5 · bankayla +1,2 ofset); seviye zaten atlamaz (q.ipucu)
  const yardimNot = (not, s) => !(s && s.yardim) || not.m == null || not.m < 3 ? not : Object.assign({}, not, { c: (not.c || 0) + (s.yardim >= 2 ? 1.2 : 0.5) });

  // ---------- yazarak ----------
  // 4.12: gizli ipucu (q.ipGizli) — düğmeyle açılır (ipuçlu sayılır); açılmadan cevaplanırsa soru ipucusuz biçime döner
  function ipucuAc() {
    const q = aktuell; if (!q || q.done || !q.ipGizli || q.ipucuAcik) return;
    q.ipucuAcik = true; q.ipucu = 1;
    const yer = kart.querySelector('#ip-yer'); if (yer) yer.outerHTML = q.ipGizli;
    const i = $('#cevap'); if (i) i.focus();
  }
  function ipucuKapat(q) {
    if (!q || !q.ipGizli || q.ipucuAcik) return;
    if (q.bicimSor == null) q.bicimSor = q.bicim;   // sorulan biçim (test sürücüsü / inceleme); q.bicim değerlendirilen biçim olur
    if (q.bicim === 'yaz0') { q.bicim = 'yaz'; q.ipucuLv = 2; }
    else if (q.bicim === 'bos0') { q.bicim = 'bos'; q.ipucuLv = 1; }
    if (q.lvGercek === 0) q.lvGercek = 1;
    q.ipucu = 0;
  }
  // ön test kararı: kelime biliniyorsa 'yoklama' (bildi); yazım hatası yalnız tek harf farkıysa
  function yoklamaTip(tip, input, ziel, weissNicht) {
    const k = x => G.norm(String(x || '')).toLowerCase().replace(/\s*\(.*\)\s*$/, '').replace(/^(der|die|das|den|dem|des)\s+/, '').replace(/^sich\s+/, '').trim();
    if (['dogru', 'umlaut', 'hal', 'mastar'].includes(tip)) return 'yoklama';
    // 5.12: hoşgörü içindeki yazım hatası (uzun kelimede 2–3 harf: Geselchaft, Unifrom) ya da aynı kökün başka biçimi → "biliyordun" ama zayıf
    // başlangıç (not 3: S 8,3 değil, birkaç gün sonra yeniden); tek harf uzaktaki BAŞKA kelime (karisma) bilinmiyor sayılır (tanıtılır)
    if (tip === 'yazim') return Kern.lev(k(input), k(ziel)) <= 1 ? 'yoklama' : 'yoklamaYazim';
    if (tip === 'cekim') return 'yoklamaYazim';
    return weissNicht ? tip : 'yanlis';
  }
  // Yeniden notlama (5.12, tools/yeniden_not.js): log'daki bir yazarak cevabı BUGÜNKÜ kontrol kodundan geçirir (arayüz / hafıza yok).
  // e: { modus, id ('n0499:wort'), bicim, frage, antwort, loesung }. Dönen: { ergebnis, tip, etiketler, m, a } | null (bu biçim oynatılamaz)
  function yenidenNot(e) {
    lexSet();   // canlıdaki gibi: sözlük ilk soruda kurulur (kurulmazsa yazım hoşgörüsü başka kelimeyi de yazım sayar)
    const id = String(e.id || '').split(':')[0], b = e.bicim, inp = String(e.antwort || '');
    let k = null; try { k = kind(id); } catch (x) { return null; }
    if (!inp.trim() || !gueltig(id + ':x')) return null;
    if (e.modus === 'refl' || e.modus === 'ndek' || /:(refl|ndek)$/.test(String(e.id))) return null;
    let q = { id, bicim: b, antwort: inp, ziel: e.loesung }, r = null;
    if (b === 'yaz0' || b === 'yaz' || b === 'yoklama') {
      const fq = frageYaz(id, false, true);
      // cümleli soru (frage: "anlam | … _____ …"): canlıdaki bağlam kuralları için cümle ve gizlenen belirleyici yeniden kurulur
      const cm = (/ \| ([^|]*_____[^|]*)$/.exec(String(e.frage || '')) || [])[1] || null;
      if (cm) {
        let ag = null;
        if (k === 'n') { try { const P = satzPool(id); for (const x of P.own.concat(P.extra)) { const yb = yazBosluk0(id, x.de); if (yb && yb.text === cm) { ag = yb.art; break; } } } catch (x) { ag = null; } }
        fq.pruef = k === 'n' ? i2 => pruefWort(byId[id], i2, { cumle: cm, artGizli: ag }) : k === 'v' ? i2 => pruefAbr(vById[id], i2, false, { cumle: cm }) : fq.pruef;
      }
      q = Object.assign(fq, { id, bicim: b, antwort: inp, yoklama: b === 'yoklama' }); r = fq.pruef(inp);
      if (r.urteil !== 'richtig' && synBul(q, inp)) return { ergebnis: 'anlamdaş', tip: 'syn', etiketler: [q.synZayif ? 'yakın anlamlı: tekrar dene' : 'anlamdaş: tekrar dene'] };
      if (k === 'v' && r.tip === 'edat' && !G.norm(inp.replace(/\+/g, ' ')).split(' ').some(w => EDATLAR.includes(w.toLowerCase()))) return { ergebnis: 'tekrar', tip: 'edat', etiketler: ['edat yazılmadı: tekrar dene'] };
    } else if (b === 'kalip') {
      if (k !== 'v') return null; r = pruefAbr(vById[id], inp, true); q.ziel = r.ziel || e.loesung;
      if (r.urteil !== 'richtig' && (synTreffer(synOf(id), inp) || anlamdasBul(id, inp))) return { ergebnis: 'anlamdaş', tip: 'syn', etiketler: ['anlamdaş: tekrar dene'] };
    }
    else if (b === 'bos0' || b === 'bos') {
      q.modus = e.modus;
      // cümlenin kabul edilen alternatifleri canlıdaki gibi (kaynak cümle boşluk metninden bulunur)
      let alts = null;
      try { const P = satzPool(id); const y = P.own.concat(P.extra).find(z => { const l = wortLuecke(id, z.de); return l && l.text === e.frage; }); alts = y ? y.alts : null; } catch (x) { alts = null; }
      r = /_____/.test(String(e.frage)) && !(e.modus === 'luecke' && k === 'v') ? ifadeBosPruef(id, inp, e.loesung, e.frage, alts) : G.bosPruef(inp, e.loesung);
      if (alts) q.bosBaska = i2 => bosBaskaBul(i2, e.loesung, e.frage, alts);
      if (r.urteil !== 'richtig' && bosSon(r, inp, e.loesung, id).urteil !== 'richtig' && synBul(q, inp)) return { ergebnis: 'anlamdaş', tip: 'syn', etiketler: [q.synZayif ? 'yakın anlamlı: tekrar dene' : 'anlamdaş: tekrar dene'] };
    } else if (b === 'metin') {
      const u = uPruef(inp, e.loesung, null, id);
      return { ergebnis: u.u, tip: u.cekim ? 'cekim' : u.karisma ? 'karisma' : u.esAnlam ? 'esanlam' : u.umlaut ? 'umlaut' : u.u === 'richtig' ? 'dogru' : u.u === 'fast' ? 'yazim' : 'yanlis', etiketler: u.hinweis ? [u.hinweis] : [] };
    } else if (b === 'cumle') {
      const havuz = (k === 'v' ? (SAETZE[id] || []).concat(SAETZE_REFL[id] || []) : NSAETZE[id] || []), x = havuz.find(y => y.de === e.loesung) || { de: e.loesung, tr: e.frage };
      const tq = tamCumle(id, x, e.modus); q = Object.assign(tq, { id, bicim: b, antwort: inp }); r = tq.pruef(inp);
      if (inp.trim().split(/\s+/).length >= 3 && (r.hedefsiz || (r.urteil === 'falsch' && (r.tags || []).includes('hedef kelime')))) return { ergebnis: 'tekrar', tip: 'hedef', etiketler: ['sorulan kelime yok: yeniden yaz'] };
    } else return null;
    r = kontrolSon(q, r, inp);
    let tip = tipAus(r, q);
    if (r.tags && !r.cumle) r.tags = r.tags.map(t => t !== 'artikel/çekim' ? t : tip === 'yanlis' ? 'farklı kelime' : kind(id) === 'v' ? 'çekim' : kind(id) === 'n' ? 'artikel / ek' : 'ek').filter((t, i, a) => a.indexOf(t) === i);
    if (q.yoklama) tip = yoklamaTip(tip, inp, q.ziel, false);
    const n = notVerF({ bicim: b, tip, artikel: r.artikel || null, etiketler: (r.tags || []).filter(x => !/^bilgi/.test(x) && (r.cumle || !['yazım', 'umlaut', 'umlaut/ß'].includes(x))) });
    return { ergebnis: n.ergebnis || 'falsch', tip, etiketler: n.etiketler || [], m: n.m, a: n.a, ziel: q.ziel };
  }
  function auswerten(input, weissNicht) {
    const q = aktuell;
    if (!q || q.done) return;
    if (typeof input === 'string') input = trKlavye(input);
    ipucuKapat(q);
    // anlamdaşı yazdıysa: yanlış sayma, tekrar sor (önce kendi cevabı: doğruysa anlamdaş kontrolüne hiç girme)
    // 5.12: yakın anlamlılar da (daten/anlamdas.js; cümlede boşlukta eş anlamlı): en çok iki kez "tekrar dene"; sonra küçük hata 'eş anlamlı'
    const syn = !weissNicht && (q.synN || 0) < 2 && q.pruef(input).urteil !== 'richtig' && synBul(q, input);
    if (syn) {
      q.synN = (q.synN || 0) + 1; q.synSon = syn; q.synCevap = input;
      $('#sonuc').innerHTML = `<div class="sonuc fast"><div class="baslik">${q.synZayif ? `„${esc(syn)}“ yakın anlamlı, ama aranan başka bir kelime` : `≈ ${esc(syn)} da olur, ama aranan başka bir kelime`}. Tekrar dene${q.synN >= 2 ? ' (ya da Bilmiyorum)' : ''}.</div></div>`;
      const i = $('#cevap'); i.value = ''; i.focus();
      return;
    }
    // 1.1.2027 (Tuna: "Lütfen daha yavaş sür!" → "Bitte fahr langsamer." yanlış sayıldı, aranan Tempo): tam cümlede cümle kurulmuş ama
    // sorulan kelime yok (ya da kelimeyi içermeyen kabul edilen alternatif yazıldı) → yanlış sayma, bir kez kelimenin anlamını söyleyip
    // yeniden yazdır (ipucu sayılır: seviye atlamaz); ikinci cevap olduğu gibi değerlendirilir
    if (!weissNicht && q.voll && !q.hedefN && q.id && !istMuell(input) && String(input).trim().split(/\s+/).length >= 3) {
      let r0 = null; try { r0 = q.pruef(input); } catch (e) { r0 = null; }
      if (r0 && r0.cumle && (r0.hedefsiz || (r0.urteil === 'falsch' && (r0.tags || []).includes('hedef kelime')))) {
        q.hedefN = 1; q.hedefCevap = input; q.yardim = (q.yardim || []).concat('hedef'); q.ipucu = 1;
        $('#sonuc').innerHTML = `<div class="sonuc fast"><div class="baslik">${r0.hedefsiz ? 'Cümlen doğru' : 'Cümlen olabilir'}, ama sorulan kelime yok: „${esc(kurzTr(trOf(q.id)))}“ anlamındaki kelimeyi kullanarak yeniden yaz (ya da Bilmiyorum).</div></div>`;
        const i = $('#cevap'); if (i) { i.focus(); try { i.setSelectionRange(i.value.length, i.value.length); } catch (e) { /* yok */ } }
        return;
      }
    }
    // 1.1.2027 (denetim: "Wegen der Kälte _____ wir … den Ausflug." → yalnız "verzichten" yazınca 'edat' yanlışı): fiil doğru, edat hiç
    // yazılmamış → bir kez "edatını da yaz" (edatı yine kendisi bulur; yanlış edat yanlış kalır)
    if (!weissNicht && !q.voll && !q.edatN && q.id && kind(q.id) === 'v' && ['yaz0', 'yaz', 'yoklama', 'kalip'].includes(q.bicimSor || q.bicim)) {
      let r0 = null; try { r0 = q.pruef(input); } catch (e) { r0 = null; }
      if (r0 && r0.tip === 'edat' && !G.norm(String(input).replace(/\+/g, ' ')).split(' ').some(w => EDATLAR.includes(w.toLowerCase()))) {
        q.edatN = 1;
        $('#sonuc').innerHTML = '<div class="sonuc fast"><div class="baslik">Fiil doğru. Edatını da yaz (fiil + edat).</div></div>';
        const i = $('#cevap'); if (i) { i.value = String(input).trim() + ' '; i.focus(); try { i.setSelectionRange(i.value.length, i.value.length); } catch (e) { /* yok */ } }
        return;
      }
    }
    // boş / rastgele: bilmiyorum gibi
    if (!weissNicht && istMuell(input)) { weissNicht = true; q.bos = true; }
    q.done = true;
    q.antwort = input;
    q.sek = Math.round((now() - q.start) / 1000);
    const res = weissNicht ? { urteil: 'falsch', tags: [], diff: [], ziel: q.ziel, tip: q.bos ? 'bos' : 'bilmiyorum' } : kontrolSon(q, q.pruef(input), input);
    // tip etiketler adlandırılmadan önce (5.11: 'artikel/çekim' önce 'ek'e çevrildiği için tipAus görmüyor, doğru kelimenin yanlış eki 'yanlış' sayılıyordu)
    let tip = weissNicht ? res.tip : tipAus(res, q);
    // yanlış kararın yanında "çekim / ek" etiketi çelişir (8.11: Patenscahft → "artikel / ek", wunder → "çekim"): başka kelime
    if (res.tags && !res.cumle) res.tags = res.tags.map(t => t !== 'artikel/çekim' ? t : tip === 'yanlis' ? 'farklı kelime' : kind(q.id) === 'v' ? 'çekim' : kind(q.id) === 'n' ? 'artikel / ek' : 'ek').filter((t, i, a) => a.indexOf(t) === i);
    q.res = res;
    // yoklama: kelime biliniyorsa (yazım / umlaut / hâl dahil) "zaten biliyorsun"; değilse tanıtım
    // 4.12 (6 inceleme: "folgreich" → erfolgreich "biliyordun", S 8,3): ön testte yazım hatası yalnız tek harf farkıysa bilmek sayılır
    if (q.yoklama) tip = yoklamaTip(tip, input, q.ziel, weissNicht);
    // 5.12: eş anlamlısını yazıp arananı bulamadı (tekrar dene'den sonra yanlış / bilmiyorum): anlamı biliyor → küçük hata (not 2); ön testte bilinmiyor
    else if (q.synSon && !q.synZayif && ['yanlis', 'bilmiyorum', 'bos'].includes(tip)) { tip = 'esAnlam'; res.urteil = 'fast'; res.tags = [`eş anlamlı: „${q.synSon}“ yazdın`]; if (weissNicht || q.bos) q.antwort = q.synCevap || input; }
    // tam cümle (G.cumleKontrol): etiketler olduğu gibi log'a (yazım dahil); zor: ipucusuz zor soru (Kern.notVer: doğruysa not 4)
    const yardim = (q.yardim || []).length;
    const sonuc = { bicim: q.bicim, tip, artikel: res.artikel || null, etiketler: (res.tags || []).filter(x => !/^bilgi/.test(x) && (res.cumle || !['yazım', 'umlaut', 'umlaut/ß'].includes(x))), yanlis: res.yanlis, kokYanlis: res.kokYanlis,
      zor: !!(q.sel && q.sel.zor) && !(q.ipucu > 0) && !yardim };
    if (yardim) sonuc.yardim = yardim;
    if (!weissNicht && q.start) sonuc.sure = now() - q.start;   // 8.11: zor soruda yavaşlık (ZOR_YAVAS) için; yazma biçimlerinde başka etkisi yok
    if (res.artOb) Object.assign(sonuc, res.artOb, { sure: now() - q.start });   // artikel öbek içinde: cinsiyet (dogru), hâl (fastEt)
    q.sonuc = sonuc; q.not = yardimNot(notVerF(sonuc), sonuc);
    // tek itiraz: yanlışta hedefe uzaklık ≤ 2 → "yazım hatasıydı"; tam cümlede fast ya da yanlış → "aslında doğru" (başka doğru çeviri)
    const urteil = q.not.ergebnis || 'falsch';
    if (!weissNicht && !q.yoklama && urteil === 'falsch' && sonuc.tip !== 'stamm' && sonuc.tip !== 'flas' && Kern.lev(G.norm(input), G.norm(String(q.ziel || ''))) <= 2) q.itirazVar = 'yazim';
    // geçerli başka diziliş "kelime sırası / fiil yeri" (cumleYapi) sayılabiliyor: ona da "aslında doğru"
    else if (!weissNicht && urteil === 'fast' && (sonuc.tip === 'cumleFast' || sonuc.tip === 'cumleYapi')) q.itirazVar = 'dogru';
    else if (!weissNicht && !q.bos && urteil === 'falsch' && q.voll && res.cumle) q.itirazVar = 'dogru';
    const input$ = $('#cevap'); if (input$) { input$.readOnly = true; input$.blur(); }
    panelGoster(sonucPanel(q, q.not, { weissNicht, yazili: true }));
    fxCevap(urteil);
    if (urteil === 'richtig') otoGec(q, ilerle);
  }
  // örnek cümle + Türkçesi; bilinmeyen kelimeler glossen'den (hilfeHTML)
  function ornekHTML(id) {
    const c = tanitCumle(id); if (!c) return '';
    return `<div class="ornek-cumle"><div>${deHTML(c.de)} ${sesBtn(c.de)}</div>${c.tr ? `<div class="soluk">${esc(c.tr)}</div>` : ''}${hilfeHTML(c.de, id)}</div>`;
  }
  // sonuç paneli: başlık + iki parçalı not (kelime ✓ · artikel ✗, turuncu) + harf farkı + doğrusu + kural + Türkçe hâl karşılaştırması
  // + açıklama + örnek cümle + kanca + tek itiraz + Devam (doğruda dolum, yanlışta bekler)
  function sonucPanel(q, not, o) {
    o = o || {};
    const urteil = not.ergebnis || (q.sonuc && q.sonuc.tip === 'dogru' ? 'richtig' : 'falsch');
    const etiket = (not.etiketler || []).filter(x => x !== 'sayılmadı');
    // artikel hatası umlaut / çekim hatasıyla birlikte de (Kern notVer m2 + a1): başlık kelimenin durumunu da söyler
    const artYanlis = !!(q.sonuc && q.sonuc.artikel && q.sonuc.artikel.sinandi && !q.sonuc.artikel.dogru && not.m >= 2);
    const titel = artYanlis ? (not.m >= 3 ? 'kelime ✓ · artikel ✗' : 'kelime ≈ · artikel ✗') : { richtig: '✓ Doğru', fast: '≈ Küçük hata', falsch: o.weissNicht ? '✗ Bilmiyorum' : '✗ Yanlış' }[urteil]
      + ((not.etiketler || []).includes('sayılmadı') ? ' · çok hızlı: sayılmadı' : '');
    if (o.kisa) return `<div class="sonuc richtig"><div class="baslik">${titel}</div>${devamBtn('act', 'devam', otoMs())}</div>`;
    const k = q.id ? kind(q.id) : null;
    const yanlis = urteil !== 'richtig';
    const halStr = k === 'v' && vById[q.id] ? hallerTR(vById[q.id]) : '';
    const ornek = yanlis && q.id && k !== 'p' && !q.voll ? ornekHTML(q.id) : '';
    // "aslında doğru de" notu yalnız yanlış / küçük hatada (doğru panelde okunacak tek satır oydu)
    const erkl = (q.erkl ? q.erkl() : []).filter(Boolean).filter(e => !/class="kural/.test(e) && !(halStr && e === halStr) && !(ornek && /^Örnek:/.test(e)) && (yanlis || !/aslında doğru/.test(e))).slice(0, 3);
    const itiraz = q.itirazVar && !q.itiraz ? `<button class="btn mini itiraz" data-act="itiraz" type="button">${q.itirazVar === 'yazim' ? 'yazım hatasıydı' : 'aslında doğru'}</button>` : '';
    // isim: kural (sonek / bileşik) ya da "kural yok: kanca" — artikel sınandıysa ya da yanlışsa
    // artikel yanlışı (flaş ya da yazma / seçmeli artikel sınaması): karşıt not + kısa kural (artikelNotHTML)
    const aoYanlis = q.bicim === 'artOb' && urteil === 'falsch' && q.sonuc && q.sonuc.verilen != null;
    const sa = q.sonuc && q.sonuc.artikel, artVerilen = q.artFrage ? (yanlis ? q.antwort : null) : aoYanlis ? q.sonuc.verilen : sa && sa.sinandi && !sa.dogru && !o.weissNicht && not.m >= 2 ? (sa.eksik ? '' : sa.verilen) : null;
    const kural = k === 'n' && byId[q.id] && !q.ayir && !(q.bicim === 'artOb' && urteil !== 'falsch') && (yanlis || q.artFrage || artYanlis) ? (artVerilen != null ? artikelNotHTML(byId[q.id], artVerilen) : regelHTML(byId[q.id]) || `<div class="kural">Kural yok: artikeli kelimeyle ezberle${KANCA[q.id] ? ' · kanca aşağıda' : ''}.</div>`) : '';
    const hal = yanlis && halStr ? `<div class="hal-karsi">Türkçe hâlle: ${halStr}</div>` : '';
    let senin = '';
    // tam cümle (G.cumleKontrol): kelime kelime fark, en yakın doğru çeviri, diğer doğru çeviriler, etiket açıklamaları (alt alta, tam genişlik)
    const cumle = !!(q.voll && q.res && q.res.cumle && !o.weissNicht);
    const asil = cumle ? q.res.enYakin || q.ziel : q.ziel;
    const diger = q.voll && yanlis ? (q.hedefler || []).filter(h => h !== asil) : [];
    if (yanlis && o.yazili && cumle) senin = `<div class="satir dikey"><span class="et">senin cümlen</span><span class="deger cfark">${cumleFarkHTML(q.res.diff)}</span></div>`;
    else if (yanlis && o.yazili) senin = `<div class="satir${q.voll ? ' dikey' : ''}"><span class="et">senin</span><span class="deger fark">${o.weissNicht ? '<span class="soluk">—</span>' : diffHTML(q.res || {})}</span></div>`;
    // seçmelide seçilen başka kelimenin anlamı da (karışan çifti ayırt etsin): TR → DE'de Türkçesi, DE → TR'de Almancası
    else if (yanlis && o.secilen) senin = `<div class="satir"><span class="et">senin</span><span class="deger fark"><span class="h-fazla">${esc(o.secilen)}</span>${o.secilenId ? ` <span class="soluk sec-anlam">= ${q.bicim === 'sec' ? esc(kurzTr(trOf(o.secilenId))) : deItemHTML(o.secilenId)}</span>` : ''}</span></div>`;
    const dogru = !(yanlis || q.artFrage) ? '' : q.voll ? `<div class="satir dikey"><span class="et">doğrusu</span><span class="deger">${deHTML(asil)} ${sesBtn(asil)}</span></div>`
      : `<div class="satir"><span class="et">doğru</span><span class="deger">${q.loesungHTML()}</span></div>`;
    const digerHTML = diger.length ? `<div class="satir dikey"><span class="et">diğer doğru çeviriler</span><ul class="cd-alts">${diger.map(d => `<li>${deHTML(d)}</li>`).join('')}</ul></div>` : '';
    const acik = cumle && yanlis ? [...new Set(etiket)].map(t => etiketAcik(t, asil)).filter(Boolean) : [];
    const acikHTML = acik.length ? `<ul class="cd-acik">${acik.map(a => `<li>${a}</li>`).join('')}</ul>` : '';
    const yardimNotu = q.yardim && q.yardim.length ? `<div class="soluk cy-sonuc">İpucu kullandın (${q.yardim.map(y => y === 'ilk' ? 'ilk kelime' : y === 'hedef' ? 'sorulan kelimenin anlamı' : 'kelime bankası').join(' + ')}): seviye atlamaz.</div>` : '';
    const zorEt = q.sonuc && q.sonuc.zor && urteil === 'richtig' ? '<span class="etiket zor-et">zor soru ✓</span>' : '';
    return `<div class="sonuc ${urteil}${artYanlis ? ' art-hata' : ''}">
      <div class="baslik">${titel}${etiket.length || zorEt ? `<span class="etiketler">${zorEt}${etiket.map(t => `<span class="etiket">${esc(t)}</span>`).join('')}</span>` : ''}</div>
      ${senin}
      ${dogru}${urteil === 'falsch' ? duzeltHTML(q) : ''}${digerHTML}${acikHTML}${yardimNotu}
      ${kural}${hal}
      ${erkl.length && (yanlis || o.yazili) ? `<ul class="erkl">${erkl.map(e => `<li>${e}</li>`).join('')}</ul>` : ''}
      ${ornek}
      ${yanlis ? kancaHTML(q.id) : ''}
      <div class="notlar">${itiraz}${askiBtnHTML(q)}${cevBtnHTML(q)}${yanlis ? devamKilitli(q, 'act', 'devam') : devamBtn('act', 'devam', otoMs())}</div>
    </div>`;
  }
  // 15.11 (D2): sonuç panelinde "Bu kelime bana gereksiz" (öğe hafızadaysa; gramer / ayır / paket yok). Basınca askıya alınır, düğme "geri al" olur.
  function askiBtnHTML(q) {
    if (!q || !q.id || q.ayir || kind(q.id) === 'p' || !S.items[q.id]) return '';
    return S.items[q.id].askida ? `<span class="aski-ok soluk">askıda ✓ <button class="btn mini" data-act="aski-geri" type="button">geri al</button></span>`
      : `<button class="btn mini aski-btn" data-act="aski" type="button" title="askıya al: artık sorulmaz (Kelimeler → Askıda'dan geri alırsın)">bu kelime bana gereksiz</button>`;
  }
  // 20.11 (Tuna: "bazı çeviriler berbat"): cümleli soruda (Türkçe cümle / kalıp / örnek cümle) "çeviri kötü" → log `akt;ceviri:<öğe>`
  // (frage: gösterilen Türkçe ya da anlam | cümle, antwort: Almanca cümle, notiz bicim:…); gece işi / "sonuçlarıma bak" cümleyi quellen'de düzeltir
  function cevBtnHTML(q) {
    if (!q || !q.id || q.ayir || !(q.kontext || q.bicim === 'kalip' || q.bicim === 'cumle')) return '';
    return q.cevKotu ? '<span class="cev-ok soluk">not alındı ✓</span>' : '<button class="btn mini cev-btn" data-act="ceviri-kotu" type="button" title="Türkçesi ya da cümle kötüyse işaretle: düzeltilir">çeviri kötü</button>';
  }
  function cevPanel() {
    const q = aktuell; if (!q || !q.id || !q.done || q.cevKotu) return;
    q.cevKotu = true;
    logEintrag({ modus: 'akt', id: 'ceviri:' + q.id, item: label(q.id), frage: q.frageText || '', antwort: q.kontext || '', ergebnis: 'kotu', loesung: '', notiz: `bicim:${q.bicim || '-'}${q.ipucuTur ? ' | ipucu-tür:' + q.ipucuTur : ''}` });
    save();
    const yer = kart.querySelector('.sonuc .cev-btn'); if (yer) yer.outerHTML = cevBtnHTML(q);
  }
  function askiPanel(geri) {
    const q = aktuell; if (!q || !q.id || !q.done) return;
    if (geri) askidanGeriAl(q.id);
    else if (askiyaAl(q.id, 'el') && q.duzelt && !q.duzelt.ok) {   // gereksiz kelimenin doğrusu yazdırılmaz
      q.duzelt.gec = true; const k = $('#duzelt'); if (k) k.remove(); kilitGuncelle(q);
    }
    const yer = kart.querySelector('.sonuc .aski-btn, .sonuc .aski-ok'); if (yer) yer.outerHTML = askiBtnHTML(q);
  }

  // ---------- sonuç panelinde Devam kilidi + "doğrusunu bir kez yaz" (sözleşme S6) ----------
  // Yanlış / küçük hatada Devam 2,5 sn kilitli (geri sayım dolumu): çift Enter düzeltmeyi atlamasın (log: panel medyanı 1–2 sn).
  // Yazma biçimlerinde yanlışta doğrusunu bir kez yazdırır: doğru yazılmadan Devam açılmaz, "geç" 6 sn sonra; notu değiştirmez (log: düzeltti / düzeltme:geç).
  // Zamanlayıcılar 'later' değil: clearTimers (itiraz, yeniden çizim) kilidi kapalı bırakmasın.
  const KILIT_MS = 2500, GRAM_KILIT_MS = 4000, DUZELT_GEC_MS = 6000, TANIT_MIN_MS = 4000, TANIT_KISA_MS = 2500;
  const DUZELT_BICIM = new Set(['yaz0', 'yaz', 'bos0', 'bos', 'cumle', 'kalip']);
  const devamHazir = q => !!q && !q.kilit && !(q.duzelt && !q.duzelt.ok && !q.duzelt.gec) && (q.typ !== 'akt' || aktDzBitti(q));
  function kilitKur(q, ms) {
    if (q.kilitT0) return;
    q.kilit = true; q.kilitT0 = now(); q.kilitMs = ms;
    setTimeout(() => { q.kilit = false; kilitGuncelle(q); }, ms);
  }
  // kilitli Devam düğmesi: ilk çizimde kilit kurulur; yeniden çizimde kalan süreyle (dolum = geri sayım)
  function devamKilitli(q, attr, deger, ms, metin) {
    kilitKur(q, ms || KILIT_MS);
    if (devamHazir(q)) return devamBtn(attr, deger, 0, metin);
    const kalan = q.kilit ? Math.max(200, q.kilitMs - (now() - q.kilitT0)) : 0;
    return `<button class="btn ana devam-btn kilitli" data-${attr}="${deger}" type="button" disabled aria-disabled="true">${kalan ? `<span class="geri-sayim" style="animation-duration:${kalan}ms"></span>` : ''}<span>${metin || 'Devam'}</span> <kbd>Enter</kbd></button>`;
  }
  function kilitGuncelle(q) {
    if (aktuell !== q) return;
    const hazir = devamHazir(q);
    kart.querySelectorAll('.devam-btn.kilitli').forEach(b => {
      if (!q.kilit) { const g = b.querySelector('.geri-sayim'); if (g) g.remove(); }
      if (!hazir) return;
      b.disabled = false; b.removeAttribute('aria-disabled'); b.classList.remove('kilitli');
    });
  }
  // kilitliyken Devam / Enter: düğme sallanır, düzeltme kutusu varsa ona odak
  function kilitUyar(q) {
    const b = kart.querySelector('.devam-btn.kilitli'); if (b) { b.classList.remove('salla'); void b.offsetWidth; b.classList.add('salla'); }
    if (q.duzelt && !q.duzelt.ok && !q.duzelt.gec) { const i = $('#duzelt-inp'); if (i && !q.kilit) { i.focus(); duzeltNot('önce doğrusunu bir kez yaz'); } }
  }
  function duzeltHTML(q) {
    if (!(q.input && !q.yoklama && DUZELT_BICIM.has(q.bicim) && typeof q.pruef === 'function')) return '';
    if (!q.duzelt) {
      q.duzelt = { ok: false, gec: false, t0: now() };
      setTimeout(() => { if (!q.duzelt) return; q.duzelt.gecAcik = true; const g = aktuell === q && kart.querySelector('[data-act="duzelt-gec"]'); if (g) g.hidden = false; }, DUZELT_GEC_MS);
    }
    if (q.duzelt.ok) return '<div class="duzelt-kutu ok"><span class="duzelt-et">✓ doğrusunu yazdın</span></div>';
    if (q.duzelt.gec) return '';
    return `<div class="duzelt-kutu" id="duzelt"><label class="duzelt-et" for="duzelt-inp">✍ Doğrusunu bir kez yaz <span class="soluk">(not değişmez)</span></label>
      <div class="yaz-kutu"><input id="duzelt-inp" class="duzelt-inp" type="text" enterkeyhint="done" spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="Doğrusunu yaz" placeholder="${q.voll ? 'doğru cümleyi yaz' : /^bos/.test(q.bicim) ? 'boşluğa gelen kelime' : 'doğrusunu yaz'}">${UMLAUT_IC}</div>
      <div class="duzelt-alt"><span class="soluk duzelt-not" id="duzelt-not"></span><button class="btn mini duzelt-gec" type="button" data-act="duzelt-gec"${q.duzelt.gecAcik ? '' : ' hidden'}>geç</button></div></div>`;
  }
  const duzeltNot = t => { const n = $('#duzelt-not'); if (n) n.textContent = t; };
  // canlı denetim (her tuşta) ve Enter: tam doğru (q.pruef richtig) yazılınca kutu ✓, Devam (kilit de bittiyse) açılır
  function duzeltKontrol(enter) {
    const q = aktuell, inp = $('#duzelt-inp');
    if (!q || !q.duzelt || q.duzelt.ok || q.duzelt.gec || !inp) return false;
    const v = inp.value.trim();
    if (!v) { if (enter) duzeltNot('önce doğrusunu yaz'); return false; }
    let ok = false; try { ok = (q.pruef(v) || {}).urteil === 'richtig'; } catch (e) { ok = false; }
    if (!ok) { if (enter) { duzeltNot('tam aynısını yaz: yukarıdaki doğrusu'); const k = $('#duzelt'); if (k) { k.classList.remove('salla'); void k.offsetWidth; k.classList.add('salla'); } } return false; }
    q.duzelt.ok = true; q.duzelt.sek = Math.round((now() - q.duzelt.t0) / 1000);
    inp.readOnly = true;
    const k = $('#duzelt'); if (k) { k.classList.add('ok'); const et = k.querySelector('.duzelt-et'); if (et) et.textContent = '✓ doğrusunu yazdın'; const g = k.querySelector('.duzelt-gec'); if (g) g.remove(); }
    duzeltNot(q.kilit ? '' : 'Enter: devam');
    ton('tik');
    kilitGuncelle(q);
    return true;
  }
  function duzeltGec() {
    const q = aktuell; if (!q || !q.duzelt || q.duzelt.ok || !q.duzelt.gecAcik) return;
    q.duzelt.gec = true;
    const k = $('#duzelt'); if (k) k.remove();
    kilitGuncelle(q);
  }
  // itiraz (soru başına bir kez): sistemin ilk kararı log'da 'öneri:' alanında kalır
  function itirazEt() {
    const q = aktuell; if (!q || !q.done || q.islendi || !q.itirazVar || q.itiraz) return;
    q.itiraz = true;
    q.oneri = q.not.ergebnis;
    // itirazla tanı değişti: "kelime yanlış" / "farklı" gibi yanlış tanısı etiketleri kalmaz (panelde ve log'da çelişmesin)
    const YANLIS_ET = ['kelime yanlış', 'farklı', 'eksik kelime', 'farklı kelime', 'yanlış kelime', 'hedef kelime', 'farklı cümle'];
    // itirazla kazanılan cevap zor soru notu (4) almaz: bedava seviye yok; tam cümlede "aslında doğru" bütün hata etiketlerini düşürür
    q.sonuc = Object.assign({}, q.sonuc, { tip: q.itirazVar === 'yazim' ? 'yazim' : 'dogru', zor: false, etiketler: q.voll && q.itirazVar === 'dogru' ? [] : (q.sonuc.etiketler || []).filter(x => !YANLIS_ET.includes(x)) });
    if (q.itirazVar === 'yazim' && q.sonuc.artikel && q.sonuc.artikel.sinandi && !q.sonuc.artikel.dogru && q.res && q.res.tip === 'yanlis') q.sonuc.artikel = null;
    q.not = yardimNot(notVerF(q.sonuc), q.sonuc);
    // itirazla yanlış olmaktan çıktı: düzeltme kutusu yok; doğru sayıldıysa kilit de yok (kendiliğinden geçer)
    if (q.not.ergebnis !== 'falsch') q.duzelt = null;
    if (q.not.ergebnis === 'richtig') q.kilit = false;
    panelGoster(sonucPanel(q, q.not, { yazili: true }));
    fxCevap(q.not.ergebnis);
    // 'aslında doğru' → richtig: panelin Devam düğmesi dolum animasyonuyla çizilir, gerçekten de geçsin
    if (q.not.ergebnis === 'richtig') otoGec(q, ilerle);
  }
  // Devam / kendiliğinden geçiş: cevap işlenir (tek kez), sonraki soru
  function ilerle() {
    const q = aktuell;
    if (!q || !q.done) return;
    // arka planda (uygulama gizlenince) işlenmiş cevap: Devam yalnız sonraki karta geçer
    if (q.islendi) { if (q.arkaPlan) { q.arkaPlan = false; zeige(); } return; }
    // yanlış / küçük hatada Devam kilidi (2,5 sn) ve düzeltme kutusu (S6)
    if (!devamHazir(q)) { kilitUyar(q); return; }
    cevapIsle(q, q.sonuc);
  }

  // bugünün sayaçları (çok hızlı / boş cevaplar hedefe sayılmaz)
  function zaehlen(q, urteil) {
    const d = heute(), dm = heuteM(session.modus);
    if (q.ungezaehlt) { d.ungezaehlt = (d.ungezaehlt || 0) + 1; dm.ungezaehlt = (dm.ungezaehlt || 0) + 1; tageTuret(tag()); return; }
    d.n++; d[urteil] = (d[urteil] || 0) + 1;
    dm.n++; dm[urteil] = (dm[urteil] || 0) + 1;
    // tur, puan, seri
    if (session.tur && !session.tur.bitti) { session.tur.n++; session.tur[urteil] = (session.tur[urteil] || 0) + 1; }
    xpEkle(xpFuer(q, urteil));
    gunSayac(tageTuret(tag()));
    otRender();
  }

  // ---------- hafıza yazımı (her cevap): Kern.notVer → Kern.uygula (günde tek kalıcı yazım) → gölge kart → log ----------
  // yan: yan kural (metin / paket / oyun / fiil metni): hafıza yalnız vadeliyse ya da R < 0,9 ise
  const f2 = x => (x == null || !isFinite(x) ? '-' : (+x).toFixed(2)), f1 = x => (x == null || !isFinite(x) ? '-' : (+x).toFixed(1));
  const ILERLEME_BICIM = new Set(['yaz', 'bos', 'cumle', 'metin', 'yoklama', 'kalip']);
  // S.oturan = { id: zaman } (son 30 gün): bu hafta oturan kelimeler (Bugün, tur sonu)
  function oturanEkle(id, t) {
    const o = S.oturan = S.oturan || {}; o[id] = t;
    Object.keys(o).forEach(k => { if (o[k] < t - 30 * DAY) delete o[k]; });
  }
  // 15.11 (E10) "bu hafta oturan" net: oturan (S.oturan) − çöken (anlam S'si tek cevapta ×0,3'ün altına düşen öğe, önceki S ≥ 7;
  // zaman m.cokT: hafızayla birlikte cihazlar arası taşınır). Öğe başına bu haftadaki son olay sayılır (oturup çöken çöken sayılır).
  const COKUS = { oran: 0.3, minS: 7 };
  function haftaOturanNet() {
    const g7 = now() - 7 * DAY, o = S.oturan || {}, ids = new Set(Object.keys(o).filter(id => o[id] >= g7));
    Object.keys(S.items).forEach(id => { const m = S.items[id] && S.items[id].m; if (m && (m.cokT || 0) >= g7) ids.add(id); });
    let otur = 0, cok = 0;
    ids.forEach(id => {
      const m = S.items[id] && S.items[id].m, to = (o[id] || 0) >= g7 ? o[id] : 0, tc = m && (m.cokT || 0) >= g7 ? m.cokT : 0;
      if (to > tc) otur++; else if (tc) cok++;
    });
    return { net: otur - cok, otur, cok };
  }
  const oturanMetin = x => x.net < 0 ? '−' + (-x.net) : String(x.net);
  const oturanBaslik = x => `Bu hafta ilk kez ipucusuz bildiğin ya da seviyesi kalıcı yükselen: ${x.otur}; bu hafta hafızası çöken (bir cevapta güç ×0,3'ün altına): ${x.cok}`;
  // "önemli 1000" (E10): tek tanım Kern.ilerleme().onemli (genel sıklıkta ilk 1000; bilinen = ipucusuz yazdığı / emekli / oturmuş, askı hariç;
  // A1 yalnız gerçekten görülmüşse). Veride önem yoksa null (gizli).
  function onemliBin() {
    const o = Kern.ilerleme(S, now()).onemli;
    return o && o.n ? { x: o.bilinen, n: o.n } : null;
  }
  function hafizaYaz(q, sonuc, t, opt) {
    opt = opt || {};
    const id = q.id, sel = q.sel || {}, bicim = sonuc.bicim || q.bicim;
    if (bicim === 'ayir') return ayirLog(q, sonuc, opt);   // ayırt etme: yalnız log (öğe hafızasına yazmaz)
    let not = yardimNot(notVerF(sonuc), sonuc);
    const artB = bicim === 'artikel' || bicim === 'artOb';
    if (q.yoklama && not.ergebnis === 'falsch') not = Object.assign({}, not, { m: null, a: null, k: null });   // bilinmeyen: tanıtım + mini kurar
    const it0 = S.items[id], vk = kind(id) === 'v' ? (S.kok || {})[(vById[id] || {}).base] : null;
    const anaH = artB ? it0 && it0.art : (bicim === 'kok' || bicim === 'kokSatz' || bicim === 'kokSec') ? vk : it0 && it0.m;
    let yazilabilir = not.m != null || not.a != null || not.k != null;
    // 5.12: artikel mini seti hafızaya yazmaz (sonuç paneli kuralı az önce gösterdi: "-ung → die" görüp üç -ung ismine die demek
    // kanıt değil); yalnız log
    if (sel.neden === 'artset') yazilabilir = false;
    if (yazilabilir && opt.yan) {   // yan kural (görmediği isim yazılmaz)
      const h = anaH;
      if (!(h && h.S) || !(h.due <= t || Kern.R(h, t) < 0.9)) yazilabilir = false;
    }
    // 5.12: tanıtım kartından sonraki ilk saatlerdeki cevap (aynı gün ilk hatırlama) "ipucusuz bildiğin" / "oturan" sayılmaz
    const gosterim = Kern.gosterimYakin(it0, t);
    let out = { yazildi: false };
    const m0 = it0 && it0.m, bm0 = m0 && m0.bm != null ? m0.bm : null, pk0 = m0 ? m0.pk || 0 : 0;   // D11: "oturan" için önceki hâl
    const aksam = session.modus === 'aksam' && !opt.yan;
    const ai = aksam ? aksamIst(id) : { ist: false }, ist = !!ai.ist;
    // basamak kapısı (bm) sorulan biçimin basamağıyla (8.11): yedeğe düşen soru (cümle yok → yazma, tam cümle yerine boşluk) seçimin
    // basamağını almaz; yoklama (Türkçeden ipucusuz yazma) B2. İpuçlu biçim (yaz0, bos0, lv 0) seviye atlatmaz: ipucu.
    const bSor = BICIM_B[bicim], bYaz = bSor == null ? sel.b : sel.b == null ? bSor : Math.min(sel.b, bSor);
    const ipuclu = (q.ipucu || 0) > 0 || bicim === 'yaz0' || bicim === 'bos0' || q.lvGercek === 0;
    if (yazilabilir) out = Kern.uygula(S, id, not, t, { b: bYaz, ipucu: ipuclu, itiraz: !!q.itiraz, aksam: ist, aksamYanlis: ist && !!ai.m, aksamArtYanlis: ist && !!ai.a });
    const it = S.items[id];
    const uretec = q.typ === 'ndek' || q.typ === 'refl' ? q.typ : null;
    const golge = (tur, h, x) => { if (x && x.yazildi && h) Kern.golge(S, id, tur, h, t); };
    if (it) { golge(Kern.eskiTur(id, bicim === 'yoklama' ? 'yaz' : bicim, uretec), it.m, out.m); golge('art', it.art, out.a); }
    if (out.k) golge('stamm', S.kok[vById[id].base], out.k);
    // log satırı (§9): modus / id eşlemesi, zorunlu notiz başı
    const eski = artB ? 'art' : (bicim === 'kok' || bicim === 'kokSatz' || bicim === 'kokSec') ? 'stamm' : Kern.eskiTur(id, bicim === 'yoklama' ? 'yaz' : bicim, uretec) || q.typ;
    const modus = bicim === 'metin' || q.modus === 'luecke' ? 'luecke' : eski;
    const ergebnis = not.ergebnis || (sonuc.tip === 'dogru' ? 'richtig' : 'falsch');
    const parca = [], yaz = x => x && x.yazildi;
    // 15.11 (D11) görünür ilerleme: turda ipucusuz bildiğin (üretim biçimi, tam doğru, ipucusuz, itirazsız) ve "oturan"
    // (anlam hafızası yazıldı ve bm yükseldi ya da ilk kez ipucusuz üretim: pk 0 → ≥ 1)
    if (ergebnis === 'richtig' && !ipuclu && !q.itiraz && !gosterim && ILERLEME_BICIM.has(bicim) && session.tur && !session.tur.bitti) { const l = session.tur.ipucsuz = session.tur.ipucsuz || []; if (!l.includes(id)) l.push(id); }
    if (yaz(out.m) && it && it.m && ((bm0 != null && (it.m.bm || 0) > bm0) || (pk0 === 0 && (it.m.pk || 0) >= 1))) oturanEkle(id, t);
    if (yaz(out.m) && it && it.m && m0 && (m0.S || 0) >= COKUS.minS && (it.m.S || 0) < COKUS.oran * m0.S) it.m.cokT = t;   // E10: çöken (net oturan)
    if (yaz(out.m)) parca.push('m' + not.m); if (yaz(out.a)) parca.push('a' + not.a); if (yaz(out.k)) parca.push('k' + not.k);
    const ana = artB ? out.a : eski === 'stamm' ? out.k : out.m;
    const R0 = ana ? ana.R : anaH && anaH.S ? Kern.R(anaH, t) : null, S1 = ana ? ana.S : anaH && anaH.S ? anaH.S : null;
    const n = [`basamak:${artB ? 'A' : eski === 'stamm' ? 'K' : 'B' + (bYaz || q.b || 1)}`, `bicim:${bicim}`, `not:${parca.length ? parca.join(',') : '-'}`, `R:${f2(R0)}`, `S:${f1(S1)}`];
    // ilk hatırlama: tanıtım kartından bu yana geçen süre (aynı gün dakika, sonraki günlerde gün)
    if (sel.neden === 'ilk' && it0 && it0.tanit) { const gf = Math.round((Date.parse(tag(t) + 'T12:00:00') - Date.parse(tag(it0.tanit) + 'T12:00:00')) / DAY); n.push('ilk:' + (gf >= 1 ? gf + 'g' : Math.round((t - it0.tanit) / 60000) + 'dk')); }
    if (sel.neden === 'artset') n.push('artset' + (sel._k && sel._k.kural ? ':' + sel._k.kural : ''));
    if (bicim === 'artOb' && sonuc.kasus) n.push('hâl:' + sonuc.kasus.split('').map(k => AO_KASUS[k]).join('/'));
    if (!parca.length && (not.m != null || not.a != null || not.k != null)) n.push('hafıza:yazılmadı');
    if (bicim === 'yoklama') n.push('yoklama');
    if (sel.kaynak === 'kurtarma') n.push('kurtarma');
    if (sel.kaynak === 'isinma') n.push('ısınma');
    if (aksam) n.push(AKSAM_ET);
    if (sonuc.zor) n.push('zor');
    if (q.yardim && q.yardim.length) n.push('yardım:' + q.yardim.join(','));
    if (['yazim', 'mastar'].includes(sonuc.tip) || (not.etiketler || []).includes('yavaş')) n.push('kısmi');
    if (yaz(out.m) && it && it.m && it.m.lastG >= 2) { const pk0 = it.m.pk || 0, ham = FSRS.intervalDays(it.m.S, S.einst.ret); if (pk0 < 2 && ham > (pk0 ? 14 : 7) && (it.m.due - t) / DAY <= (pk0 ? 14 : 7) + 0.01) n.push(`kapı:${pk0 ? 14 : 7}g`); }
    if (opt.kaynak) n.push('kaynak:' + opt.kaynak);
    if (opt.ek) n.push(opt.ek);
    if (q.sik) n.push('şık:' + q.sik, 'çeldirici:' + (q.sikK || ''));
    if (q.duzelt) n.push(q.duzelt.ok ? 'düzeltti' : 'düzeltme:geç');
    if (eski === 'stamm') n.push('kök:' + (vById[id] || {}).base);
    const et = (not.etiketler || []).filter(x => !['yoklama', 'yavaş', 'sayılmadı', 'bilmiyorum'].includes(x));
    if (et.length) n.push(et.join(', '));
    if (q.sek != null) n.push(`sek:${q.sek}`);
    if (q.ipucuLv != null) n.push(`ipucu:${q.ipucuLv}`);
    if (q.ipGizli) n.push(q.ipucuAcik ? 'ipucu-düğme:açtı' : 'ipucu-düğme:açmadı');
    if (q.ipucuTur) n.push(`ipucu-tür:${q.ipucuTur}`);
    if (q.oneri) n.push(`öneri:${q.oneri}`);
    if ((not.etiketler || []).includes('sayılmadı')) n.push('sayılmadı');
    if ((not.etiketler || []).includes('yavaş')) n.push('yavaş');
    if ((not.etiketler || []).includes('bilmiyorum')) n.push('bilmiyorum');
    // Bilmediklerim: "artık biliyorsun"u yalnız üretim biçimindeki doğru sayar (seçmeli tanıma değil); yanlış sayacı sıfırlar
    if ((not.etiketler || []).includes('bilmiyorum') && !q.yoklama) bilmedikIsle(id, label(id), false);
    else if (ergebnis === 'richtig' && (URETIM_B.has(bicim) || bicim === 'yoklama')) bilmedikIsle(id, null, true);
    else if (ergebnis === 'falsch' && !artB && !KOK_BICIM.has(bicim)) bilmedikIsle(id, null, 'yanlis');
    if (opt.log !== false) logEintrag({ modus, id: id + ':' + (modus === 'luecke' ? (kind(id) === 'v' ? 'satz' : 'nsatz') : eski), item: label(id), frage: q.frageText || '', antwort: q.antwort || '', ergebnis, loesung: q.ziel || '', notiz: n.join(' | ') }, opt.zeit);
    return { not, out, ergebnis, kopf: n.slice(0, 5).join(' | ') + (n.includes('hafıza:yazılmadı') ? ' | hafıza:yazılmadı' : ''), sayilmadi: (not.etiketler || []).includes('sayılmadı') };
  }

  // cevap işlendi: hafıza + gölge + log, sayaçlar (tur, gün, puan, seri), oturum (5.12: yanlıştan sonra aynı turda yeniden sorma yok), takılan kelime
  const KOK_BICIM = new Set(['kok', 'kokSatz', 'kokSec']);
  // sorulan biçimin merdiven basamağı (B1 seçmeli, B2 yazma, B3 cümlede / metinde boşluk, B4 tam cümle)
  const BICIM_B = { sec: 1, anla: 1, metinde: 1, yaz0: 2, yaz: 2, kalip: 2, yoklama: 2, bos0: 3, bos: 3, metin: 3, cumle: 4 };
  // yoklamada bildi: 'yeni;bekannt' satırı + bekannt bayrağı (cevapIsle ve açılıştaki bekleyenIsle'den)
  function yoklamaBildi(id, q, r, zeit) {
    logEintrag({ modus: 'yeni', id, item: label(id), frage: 'yoklama', antwort: q.antwort || '', ergebnis: 'bekannt', loesung: trOf(id), notiz: `basamak:B2 | bicim:yoklama | not:${[r.out.m && r.out.m.yazildi ? 'm' + (r.not.m || 4) : '', r.out.a && r.out.a.yazildi ? 'a' + r.not.a : ''].filter(Boolean).join(',') || '-'} | yoklama${r.ergebnis === 'fast' ? ' | ' + (r.not.etiketler || []).filter(x => /^artikel/.test(x)).join(', ') : ''}` }, zeit);
    if (S.items[id]) S.items[id].bekannt = true;
  }
  function cevapIsle(q, sonuc, sessiz) {
    if (!q || q.islendi) return;
    q.islendi = true;
    bekleyenSil();
    clearTimers();
    const t = now(), id = q.id, ot = session.ot;
    const r = hafizaYaz(q, sonuc, t);
    const tu = session.tur;
    q.ungezaehlt = r.sayilmadi;
    zaehlen(q, r.ergebnis);
    session.q++;
    if (!q.mc && !q.artFrage && !(q.yoklama && r.ergebnis === 'falsch')) dikkatNotieren(r.ergebnis !== 'falsch', q.bos);   // ön testte bilinmeyen yeni kelime zorlanma değil
    if (!r.sayilmadi && q.bicim !== 'ayir') turKelime(id, r.ergebnis === 'richtig' ? 3 : r.ergebnis === 'fast' ? 2 : 1);
    if (tu) {
      const sel = q.sel || {};
      if (!q.yoklama && sel.neden !== 'ilk' && !r.sayilmadi) { tu.tekrar = (tu.tekrar || 0) + 1; if (r.ergebnis !== 'falsch') tu.tekrarOk = (tu.tekrarOk || 0) + (r.ergebnis === 'richtig' ? 1 : 0.5); }
      // "seviye atlayanlar" kutlaması yalnız tam doğru ve ipucusuz cevapta (ipuçlu küçük hatada seviye sesi yanıltıcı; 8.11)
      const ipucsuzDogru = r.ergebnis === 'richtig' && !((q.ipucu || 0) > 0) && q.bicim !== 'yaz0' && q.bicim !== 'bos0' && q.lvGercek !== 0 && !(q.sel && q.sel.kaynak === 'kuyruk');   // 4.12: kuyruk = doğrusu az önce görüldü
      if (ipucsuzDogru && r.out.seviyeSonra > r.out.seviyeOnce && r.out.seviyeOnce > 0) { tu.seviye.push(id); (session.seviyeCip = session.seviyeCip || []).push({ id, sv: r.out.seviyeSonra }); }
    }
    if (q.kontext) kxEkle(id, q.kontext, t);
    if (q.ipucuTur) (S.ipTur = S.ipTur || {})[id] = q.ipucuTur;   // yazma sorusunun ipucu türü: aynı öğe art arda aynısını almasın
    if (r.ergebnis === 'falsch' && !q.yoklama && !KOK_BICIM.has(q.bicim) && q.modus !== 'stamm' && q.bicim !== 'ayir') leechPruefen(id);   // kök hatası anlamı 'takılan' yapmaz
    if (q.yoklama) {
      // yoklama: doğruysa "zaten biliyorsun" (kotaya sayılmaz); yanlışsa tanıtım kartı gelir
      const bildi = r.ergebnis !== 'falsch' && !q.bos;
      // 5.12 (doğrulama): "Biliyorum" ön testi (Kern.sec tur 'iddia') ilk hatırlama gibi oturuma işlenir: turda ≤ ILK.TUR, art arda değil
      if (ot.tanitSira && ot.tanitSira[0] && ot.tanitSira[0].id === id && ot.tanitSira[0].iddia) Kern.oturumIsle(ot, { id, tur: 'm', bicim: 'yoklama', kaynak: 'ilk', neden: 'ilk' }, { ergebnis: r.ergebnis }, Math.random);
      if (bildi) {
        yoklamaBildi(id, q, r);
        // sonraki kartın durum satırında (flash zeige'de hemen gizlenirdi); o kart başka kelimenin olduğu için çipte kelimenin adı yazar
        session.notCip = `✓ ${label(id)}: ` + ((r.not.m || 4) >= 4 ? 'zaten biliyordun · yeni kelime hakkından düşmedi' : 'biliyorsun, yazımı oturmamış · birkaç gün sonra yine sorulacak');
        if (session.tur) (session.tur.bildi = session.tur.bildi || []).push(id);
        if (ot.tanitSira && ot.tanitSira.length && ot.tanitSira[0].id === id) { partiIlerle(sessiz); return; }
      } else if (ot.tanitSira && ot.tanitSira.length && ot.tanitSira[0].id === id) ot.tanitSira[0] = { id, yoklama: false, yoklamaDan: true };
      else ot.tanitSira = [{ id, yoklama: false, yoklamaDan: true }].concat(ot.tanitSira || []);
      save(); if (!sessiz) zeige(); return;
    }
    if (q.sel && ['m', 'art', 'kok'].includes(q.sel.tur)) {
      Kern.oturumIsle(ot, q.sel, { ergebnis: r.ergebnis }, Math.random);
      if (askidaMi(id) && ot.kuyruk) ot.kuyruk = ot.kuyruk.filter(k => k.id !== id);   // sonuç panelinde askıya alındı
      // 5.12: artikeli çok karışan isim (sel.kuralKart) yanlışsa kural kartı cevaptan sonra (zeige: ot.kartSonra; mini set yerine)
      else if (q.sel.kuralKart && q.sel.tur === 'art' && r.ergebnis === 'falsch' && !(gs4().kk || []).includes(id)) ot.kartSonra = id;
      else artSetKur(q, r.ergebnis);   // artikel yanlışı: aynı kuraldan mini set (turda bir; hafızaya yazmaz)
      if (q.sel.tur === 'kok') { const gs = gs4(); gs.kok = (gs.kok || 0) + 1; if (q.sel.kaynak === 'yeniKok') gs.kokYeni = (gs.kokYeni || 0) + 1; }
    }
    save();
    if (!sessiz) zeige();
  }

  // ================= Log =================
  const CSV_KOPF = 'zeit;modus;id;item;frage;antwort;ergebnis;loesung;notiz';
  const csvZelle = s => { s = String(s == null ? '' : s).replace(/\r?\n/g, ' '); return /[;"]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
  // log satırının günü, gün anahtarıyla (tag) aynı tanımla: zeit takvim saatiyle yazılır ("YYYY-MM-DD HH:MM:SS", yerel); tag() öğrenme
  // gününe (04:00) geçerse 00–04 arası satırlar önceki güne düşer (8.11). Ayrıştırılamazsa tarih kısmı.
  const _logGun = new Map();
  function logGun(e) {
    const z = e && e.zeit; if (!z) return '';
    let g = _logGun.get(z);
    if (g == null) { const t = Date.parse(String(z).replace(' ', 'T')); g = isNaN(t) ? String(z).slice(0, 10) : tag(t); if (_logGun.size > 20000) _logGun.clear(); _logGun.set(z, g); }
    return g;
  }
  function zeitStr(t) { const d = new Date(t); return `${takvim(t)} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}:${String(d.getSeconds()).padStart(2, '0')}`; }
  // t: isteğe bağlı cevap zamanı (arka planda kapanan cevap ertesi açılışta işlenince satır cevap anıyla yazılır)
  function logEintrag(e, t) {
    e.zeit = zeitStr(t != null ? t : now());
    S.log.push(e);
    // klasör kuyruğu yalnız klasör bağlıyken / izin beklerken / açılışta klasör durumu henüz bilinmezken (8.11: klasörsüz cihazda — telefon —
    // S.pending hiç boşalmıyor, bütün log ana kayıtta birikip localStorage kotasını dolduruyordu; satırlar zaten S.log'da ve GitHub kuyruğunda)
    if (ordner || ordnerWartet || !ordnerBilindi) S.pending.push(e);
    // GitHub'a toplu yazım: her 30 satırda bir (log + ilerleme birlikte); sık commit GitHub Pages yayınını sürekli iptal ettiriyordu
    // (her push yeni yayın başlatır, öncekini iptal eder: dakikada bir commit varken yeni sürüm hiç yayınlanamıyor). Ayrıca 3 dk'lık zamanlayıcı ve gizlenme yazıyor
    // (gizlenme / zamanlayıcı en az GH_ARA arayla; ilerleme yalnız değiştiyse: ghSync).
    if (ghToken()) { (S.ghPending = S.ghPending || []).push(e); if (S.ghPending.length >= 30) ghSync(true); }
    save();
    dateiSchreiben();
  }
  const csvZeile = e => [e.zeit, e.modus, e.id, e.item, e.frage, e.antwort, e.ergebnis, e.loesung, e.notiz].map(csvZelle).join(';');
  // 8.11 (7.11 denetim: telefonda karışma tablosu, üretim doğruluğu, dk, ikinci iş durumu boştu): GitHub'daki log.csv'nin öbür cihaz
  // satırları yerel S.log'a karışır (zaman sırasıyla, son 3000; aynı satır bir kez). Yalnız yerel kopya: GitHub / klasör kuyruğuna girmez.
  function csvAyir(l) {
    const out = []; let c = '', q = false;
    for (let i = 0; i < l.length; i++) {
      const ch = l[i];
      if (q) { if (ch === '"') { if (l[i + 1] === '"') { c += '"'; i++; } else q = false; } else c += ch; }
      else if (ch === '"') q = true; else if (ch === ';') { out.push(c); c = ''; } else c += ch;
    }
    out.push(c); return out;
  }
  function logBirlestir(text) {
    if (!text) return 0;
    const satir = text.replace(/^\uFEFF/, '').split('\n').map(l => l.replace(/\r$/, '')).filter(l => l && !l.startsWith('zeit;'));
    const sinir = S.log.length >= 3000 ? S.log[0].zeit || '' : '', var_ = new Set(S.log.map(csvZeile)), yeni = [];
    satir.forEach(l => {
      if (var_.has(l)) return;
      const f = csvAyir(l);
      if (f.length < 9 || !/^\d{4}-\d\d-\d\d /.test(f[0]) || f[0] < sinir) return;
      var_.add(l);
      yeni.push({ zeit: f[0], modus: f[1], id: f[2], item: f[3], frage: f[4], antwort: f[5], ergebnis: f[6], loesung: f[7], notiz: f.slice(8).join(';') });
    });
    if (!yeni.length) return 0;
    S.log = S.log.concat(yeni).sort((a, b) => (a.zeit < b.zeit ? -1 : a.zeit > b.zeit ? 1 : 0)).slice(-3000);
    return yeni.length;
  }

  // ---- Klasör (File System Access API, Chrome/Edge) ----
  // (ordner, schreibt, ordnerWartet, ordnerBilindi: Durum bölümünde tanımlı)
  // klasör yoksa (tarayıcı desteklemiyor ya da bağlanmamış) klasör kuyruğu boşaltılır: satırlar S.log'da ve GitHub kuyruğunda
  const klasorYok = () => { ordnerBilindi = true; if (S.pending.length) { S.pending = []; save(); } };
  const idb = (mode, fn) => new Promise((res, rej) => {
    const r = indexedDB.open('almanca-tekrar', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('kv');
    r.onerror = () => rej(r.error);
    r.onsuccess = () => { const tx = r.result.transaction('kv', mode); const st = tx.objectStore('kv'); const q = fn(st); tx.oncomplete = () => res(q && q.result); tx.onerror = () => rej(tx.error); };
  });
  async function ordnerLaden() {
    if (!window.showDirectoryPicker) { klasorYok(); $('#klasor-durum').textContent = 'Bu tarayıcı klasöre yazamıyor. Chrome ya da Edge kullan; ya da log.csv indir.'; return; }
    try {
      const h = await idb('readonly', st => st.get('ordner'));
      if (!h) { klasorYok(); $('#klasor-durum').textContent = 'Bağlı klasör yok.'; return; }
      const p = await h.queryPermission({ mode: 'readwrite' });
      ordnerBilindi = true;
      if (p === 'granted') { ordner = h; $('#klasor-durum').textContent = `Bağlı: ${h.name}`; dateiSchreiben(); renderPlan(); }
      else { ordnerWartet = h; $('#klasor-durum').textContent = `${h.name}: izin gerekiyor. "Klasörü bağla"ya bas.`; $('#klasor').textContent = 'İzni yenile'; }
    } catch (e) { ordnerBilindi = true; $('#klasor-durum').textContent = 'Klasör okunamadı.'; }
  }
  async function ordnerVerbinden() {
    try {
      let h = ordnerWartet;
      if (h) { const p = await h.requestPermission({ mode: 'readwrite' }); if (p !== 'granted') return; }
      else h = await window.showDirectoryPicker({ mode: 'readwrite', id: 'almanca-tekrar' });
      ordner = h; ordnerWartet = null;
      await idb('readwrite', st => st.put(h, 'ordner'));
      $('#klasor-durum').textContent = `Bağlı: ${h.name}`;
      $('#klasor').textContent = 'Klasörü değiştir';
      dateiSchreiben(true);
      renderPlan();
    } catch (e) { if (e.name !== 'AbortError') $('#klasor-durum').textContent = 'Bağlanamadı: ' + e.message; }
  }
  async function dateiSchreiben(zustandAuch) {
    if (!ordner || schreibt) return;
    schreibt = true;
    try {
      const dir = await ordner.getDirectoryHandle('log', { create: true });
      if (S.pending.length) {
        const fh = await dir.getFileHandle('log.csv', { create: true });
        const f = await fh.getFile();
        const w = await fh.createWritable({ keepExistingData: true });
        const batch = S.pending.slice();
        let text = batch.map(csvZeile).join('\n') + '\n';
        if (f.size === 0) text = '﻿' + CSV_KOPF + '\n' + text;
        await w.seek(f.size); await w.write(text); await w.close();
        S.pending.splice(0, batch.length);
        save();
      }
      if (zustandAuch || session.q % 10 === 0) {
        const zh = await dir.getFileHandle('zustand.json', { create: true });
        const w2 = await zh.createWritable();
        await w2.write(JSON.stringify(Object.assign({}, S, { log: [], pending: [], gespeichert: zeitStr(now()) })));
        await w2.close();
      }
      schreibt = false;
      if (S.pending.length) setTimeout(dateiSchreiben, 50);
      return;
    } catch (e) { console.warn('log yazılamadı', e); $('#klasor-durum').textContent = 'Yazılamadı: ' + e.message; }
    schreibt = false;
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) { bekleyenKaydet(); dateiSchreiben(true); ghSync(true); } else bekleyenSil(); });   // ghSync: değişiklik yoksa / az önce yazıldıysa yazmaz

  // ---- GitHub'a doğrudan kayıt (site olarak açıldığında push gerekmez) ----
  // depo sahibi site adresinden (sahip.github.io): GitHub kullanıcı adı değişince (24.10: mahmutarsla → TunaArslankaya) kendiliğinden doğru depo
  const GH = { repo: (/\.github\.io$/i.test(location.hostname) ? location.hostname.split('.')[0] : 'TunaArslankaya') + '/Almanca-Tekrar', branch: 'claude/chat-session-1vghmx' };
  const ghToken = () => { try { return localStorage.getItem('almanca-tekrar-gh') || ''; } catch (e) { return ''; } };
  const b64enc = s => btoa(unescape(encodeURIComponent(s)));
  const b64dec = s => decodeURIComponent(escape(atob(s.replace(/\n/g, ''))));
  const ghDurum = t => { const el = $('#gh-durum'); if (el) el.textContent = t; };
  async function ghApi(path, opt) {
    // okumalar HTTP önbelleğinden gelmesin (GitHub max-age=60 → eski sha → 409)
    const r = await fetch(`https://api.github.com/repos/${GH.repo}${path}`, Object.assign({ cache: 'no-store' }, opt, {
      headers: { Authorization: 'Bearer ' + ghToken(), Accept: 'application/vnd.github+json', 'Content-Type': 'application/json' } }));
    if (r.status === 404) return null;
    if (!r.ok) throw new Error(`${r.status} ${(await r.text()).slice(0, 120)}`);
    return r.json();
  }
  async function ghLesen(datei) {
    const m = await ghApi(`/contents/${datei}?ref=${encodeURIComponent(GH.branch)}`);
    if (!m) return { text: null, sha: null };
    // 1 MB üstü dosyalarda içerik gelmez: blob'dan oku
    const b64 = m.content && m.encoding === 'base64' ? m.content : (await ghApi(`/git/blobs/${m.sha}`)).content;
    return { text: b64dec(b64), sha: m.sha };
  }
  async function ghSchreiben(datei, text, sha, msg) {
    return ghApi(`/contents/${datei}`, { method: 'PUT', body: JSON.stringify({ message: msg, content: b64enc(text), branch: GH.branch, sha: sha || undefined }) });
  }
  // Cihazlar arası birleştirme (telefon + bilgisayar): GitHub'daki durumla yerel durum alan alan birleşir (js/kern.js birlestir):
  // hafızalar (m, art, kok, pakete.m) ve kartlar son cevaplanan kazanır, gün sayaçları cihaz başına (G-Counter).
  // Boş bir cihaz (yeni ana ekran uygulaması) böylece uzaktaki ilerlemeyi asla ezemez. Ardından göç + v3Yetis yeniden çalışır.
  function zustandBirlestir(lok, uz) {
    if (!uz || typeof uz !== 'object') return lok;
    return normalize(Kern.birlestir(lok, uz));
  }
  // v5 hafızası: m'si eksik öğe kartlarından kurulur (öğe başına idempotent), eski istemcinin göçten sonraki cevapları uygulanır.
  // İlk göçte bir kez 'akt;goc4' log satırı. Açılışta ve her birleştirmeden sonra.
  function kernAc() {
    // boş cihaz bayrağı, birleştirmeyle eski (v3) kartlar gelince kalkar: göç gerçek veriyle yeniden (rapor + göç kotası)
    // (gölge kartlar, g4 === last, bu cihazın kendi v5 cevaplarıdır: bayrağı kaldırmaz)
    if (S.goc4 && S.goc4.bos && Object.values(S.karten).some(c => c && !(c.g4 && c.g4 === c.last))) delete S.goc4;
    const ilk = !S.goc4;
    const bos = !Object.keys(S.items).length && !Object.keys(S.karten).length;
    if (!bos) {
      const r = Kern.goc(S, now(), S.einst.ret);
      Kern.aralikKisalt(S, now());   // 60 günden uzun aralık kalmasın
      duzen1411();
      if (ilk && S.goc4) {
        logEintrag({ modus: 'akt', id: 'goc4', item: 'v5 göçü', frage: '', antwort: '', ergebnis: 'gelesen', loesung: '',
          notiz: `öğe:${r.oge} | m:${r.m} | yarım:${r.yarim} | art:${r.art} | kök:${r.kok} | vadeli:${r.vadeli} | ret:${r.ret}` });
      }
    } else {
      // boş durum (yeni cihaz / yeni kullanıcı): taşınacak bir şey yok; bayrak hemen konur (sonradan göç satırı ve göç kotası yok)
      Kern.tageGoc(S); S.surum = Math.max(S.surum || 0, 4);
      if (!S.goc4) S.goc4 = { zaman: now(), rapor: { oge: 0 }, v3Yedek: true, bos: true };
    }
    const n = Kern.v3Yetis(S, now());
    if (Kern.kontextOnar) Kern.kontextOnar(S);   // 8.11: t 0 / düz metin cümle geçmişi "30 günde ≤ 2" sayımına girsin
    tageTuret();
    askiBildir();   // 15.11: Kern'in otomatik askısı → log satırı + Bugün'de bir kez bilgi kartı
    return n;
  }
  // 14.11 (Kern.duzen1411): bir kez otomatik askı (nadir, korunmayan, S < 21 ya da lapses ≥ 2; aktif ünite hariç), metin boşluğu kaynaklı
  // anlam düşüşlerinin onarımı (log + kelime sınıfı), her açılışta A1–A2 emekliliği ve güçlü öğe aralık uzatma. Otomatik askının log satırını
  // (akt;aski:<öğe>, neden:oto) kernAc sonundaki askiBildir yazar; onarım özeti 'akt;onarim1411'.
  function onarimSinif(ant, loe, id) {
    const a = String(ant || '').trim().replace(/^(der|die|das|den|dem|des)\s+/i, '');
    if (!a) return null;
    lexSet();   // kelimeSinifi sözlüğü (başka sözlük kelimesi = yanlış: legt / liegt)
    let k = null; try { k = G.kelimeSinifi(a, String(loe || '').trim()); } catch (e) { k = null; }
    if (k) return k;
    const fold = x => G.norm(String(x)).toLowerCase().replace(/ä/g, 'a').replace(/ö/g, 'o').replace(/ü/g, 'u').replace(/ß/g, 'ss');
    try { if (synOf(id).some(x => fold(lemmaOf(x)) === fold(a))) return 'esanlam'; } catch (e) { /* bilinmeyen */ }
    return null;
  }
  function duzen1411() {
    const ilkOnr = !S.onarim1411;
    const d = Kern.duzen1411(S, now(), { log: S.log, sinif: onarimSinif });
    if (ilkOnr && S.onarim1411 && d.onarim.length) logEintrag({ modus: 'akt', id: 'onarim1411', item: 'metin boşluğu onarımı', frage: '', antwort: '', ergebnis: 'gelesen', loesung: '', notiz: d.onarim.map(x => `${x.id} ${f1(x.S0)}→${f1(x.S1)} -${x.k}`).join(', ') });
    // 15.11 (Kern.duzen1511): B2'de gerekli kelimeler otomatik askıdan geri (E8), takılan havuzu sınırı (E4) — log satırları burada;
    // hava / Ünite 4 küme askısı (E12, neden 'oto') askiBildir'de (Bugün bilgi kartı)
    const d5 = d.d1511 || {};
    (d.kurs || []).forEach(id => askiLog(id, 'geri', 'kurs'));   // 18.11: Tuna'nın kurs listesindeki öğe askıdan bir kez geri
    (d5.geri || []).forEach(id => askiLog(id, 'geri', 'oto-geri'));
    (d5.takildi || []).forEach(id => { const a = S.items[id] && S.items[id].askida; if (a) a.log = 1; askiLog(id, 'askida', 'oto-takildi'); });
    return d;
  }
  function uzakBirlestir(uz) {
    // yerel durum son yazılandan / birleştirilenden beri değişmediyse birleşik durum uzaktakinden yeni bir şey taşımaz: "temiz" kalır
    const temiz = !!ghOzet && durumOzet() === ghOzet;
    S = zustandBirlestir(S, uz);
    kernAc();
    ghUzakZaman = uz.gespeichert || '';
    save();
    if (temiz) ghOzetKoy(durumOzet());
  }
  let ghUzakZaman = '';  // en son birleştirilen uzak kaydın zamanı
  // "Uygulamayı yenile" çubuğu: yeni SW sürümü devraldıysa ya da GitHub'daki kayıt bu koddan yeni şemadaysa
  function yenileGoster(neden) {
    const c = $('#yenile-cubuk'); if (!c) return;
    if (neden) c.querySelector('span').textContent = neden;
    c.hidden = false;
    try { if ('serviceWorker' in navigator) navigator.serviceWorker.getRegistration().then(r => r && r.update()).catch(() => {}); } catch (e) { /* yok */ }
  }
  { const c = $('#yenile-cubuk'); if (c) c.querySelector('button').addEventListener('click', () => { try { cikisNotla(); } catch (e) { /* yok */ } save(); location.reload(); }); }
  // Gece işinin (GitHub Actions'ta Claude) düzeltmeleri: log/feedback.json → Geçmiş'te, index.html yenilenmeden
  const FB_KEY = 'almanca-tekrar-fb';
  let fbUzak = [];
  try { fbUzak = JSON.parse(localStorage.getItem(FB_KEY) || '[]'); } catch (e) { fbUzak = []; }
  const feedbackListe = () => {
    const g = new Set(), out = [];
    (window.FEEDBACK || []).concat(fbUzak).forEach(f => { const k = (f.zeit || '') + '|' + (f.id || ''); if (!g.has(k)) { g.add(k); out.push(f); } });
    return out.sort((a, b) => (a.zeit || '').localeCompare(b.zeit || ''));
  };
  async function fbCek() {
    try {
      const z = await ghLesen('log/feedback.json');
      if (!z.text) return 0;
      const liste = JSON.parse(z.text);
      if (!Array.isArray(liste)) return 0;
      const once = feedbackListe().length;
      fbUzak = liste;
      try { localStorage.setItem(FB_KEY, JSON.stringify(liste)); } catch (e) { /* yer yok */ }
      const yeni = feedbackListe().length - once;
      if (yeni > 0) { session.yeniFeedback = (session.yeniFeedback || 0) + yeni; if (!$('#v-ana').hidden) renderAna(); if (!$('#v-kayit').hidden) renderKayit(); }
      return yeni;
    } catch (e) { return 0; }
  }
  // Uygulamadan Claude'a "bak" demek: gece iş akışını (geribildirim görevi) tetikler; düzeltme birkaç dakika sonra feedback.json'a düşer
  async function claudeGonder() {
    if (!ghToken()) { toast('Önce Ayarlar → GitHub anahtarı.'); return false; }
    await ghSync(true, { zorla: true });
    try {
      const r = await fetch(`https://api.github.com/repos/${GH.repo}/actions/workflows/gece.yml/dispatches`, { method: 'POST', cache: 'no-store',
        headers: { Authorization: 'Bearer ' + ghToken(), Accept: 'application/vnd.github+json', 'Content-Type': 'application/json' },
        body: JSON.stringify({ ref: GH.branch, inputs: { gorev: 'geribildirim' } }) });
      if (r.status === 204) { session.claudeBekliyor = now(); toast('Claude bakıyor: düzeltme birkaç dakika sonra Geçmiş\'e düşer.', 4000); return true; }
      const m = r.status === 404 ? 'iş akışı bulunamadı (repo\'da .github/workflows/gece.yml ve secret kurulu mu?)' : r.status === 403 || r.status === 401 ? 'anahtarın Actions yetkisi yok (fine-grained: Actions → Read and write)' : `${r.status}`;
      toast('Gönderilemedi: ' + m, 5000);
    } catch (e) { toast('Gönderilemedi: ' + e.message, 4000); }
    return false;
  }
  let ghLogCekT = 0;   // log.csv en çok yarım saatte bir çekilir (öbür cihazın satırları; ~600 KB)
  async function ghCek(sessiz) {
    if (!ghToken()) return false;
    fbCek();
    if (now() - ghLogCekT > 30 * 60000) { ghLogCekT = now(); ghLesen('log/log.csv').then(l => { if (logBirlestir(l.text)) save(); }).catch(() => {}); }
    try {
      const z = await ghLesen('log/zustand.json');
      session.senkron = { t: now() };
      if (!z.text) return false;
      const uz = JSON.parse(z.text);
      if (uz.gespeichert && uz.gespeichert === ghUzakZaman) return false;
      const karar = Kern.yazabilir(S, uz, CODE_SURUM);
      if (!karar.birlestir) { if (karar.sebep === 'yeni-sema') yenileGoster('GitHub\'daki ilerleme daha yeni bir sürümle kaydedilmiş.'); return false; }
      const once = Object.keys(S.karten).length;
      uzakBirlestir(uz);
      if (!sessiz) ghDurum(`İlerleme GitHub ile birleştirildi (${uz.gespeichert || ''}).`);
      return Object.keys(S.karten).length >= once;
    } catch (e) { console.warn('çekilemedi', e); return false; }
  }
  // geri dönüş verisi: ilk v4 yazımından önce uzaktaki v3 kaydı (surum yok) bir kez log/zustand_v3.json'a kopyalanır
  async function v3Yedekle(metin, uzSurum) {
    if (!S.goc4 || S.goc4.v3Yedek) return;
    if (metin && !uzSurum) {
      const y = await ghLesen('log/zustand_v3.json');
      if (!y.text) await ghSchreiben('log/zustand_v3.json', metin, null, 'v3 yedeği (v5 göçünden önce)');
    }
    S.goc4.v3Yedek = true;
    save();
  }
  // 8.11 (7.11: 37 dakikada 21 "ilerleme" commit'i, çoğu değişiklik yokken her gizlenmede): zustand.json yalnız içerik son yazılandan
  // (ya da son birleştirilenden) farklıysa yazılır (özet: log / kuyruklar / gespeichert hariç bütün durum); otomatik senkronlar
  // (gizlenme, zamanlayıcı, 30 satır) son yazımdan en az GH_ARA sonra, arada gelenler birleşip bir sonrakine kalır.
  // opt.zorla (düğmeler, metin gönderme, Claude'a gönder, sayfa kapanırken): aralık beklenmez (yine yalnız değiştiyse yazar).
  const GH_ARA = 120000, OZET_KEY = 'almanca-tekrar-ghozet';
  function durumOzet() {
    const j = JSON.stringify(Object.assign({}, S, { log: [], pending: [], ghPending: [], gespeichert: '' }));
    let h = 0x811c9dc5; for (let i = 0; i < j.length; i++) { h ^= j.charCodeAt(i); h = Math.imul(h, 16777619); }
    return (h >>> 0).toString(36) + ':' + j.length;
  }
  let ghOzet = ''; try { ghOzet = localStorage.getItem(OZET_KEY) || ''; } catch (e) { /* yok */ }
  const ghOzetKoy = o => { ghOzet = o; try { localStorage.setItem(OZET_KEY, o); } catch (e) { /* yok */ } };
  let ghYazT = 0, ghZamanlaT = null;
  const ghZamanla = () => { if (!ghZamanlaT) ghZamanlaT = setTimeout(() => { ghZamanlaT = null; ghSync(true); }, Math.max(1000, GH_ARA - (now() - ghYazT))); };
  let ghLaeuft = false, ghZuletzt = 0, ghSemaUyari = false, ghBosYerel = false;
  async function ghSync(zustandAuch, opt) {
    opt = opt || {};
    if (!ghToken() || ghLaeuft) return;
    const batch = (S.ghPending || []).slice();
    const kirli = zustandAuch && durumOzet() !== ghOzet;
    if (!batch.length && !kirli) return;
    if (!opt.zorla && ghYazT && now() - ghYazT < GH_ARA) { ghZamanla(); return; }
    ghLaeuft = true; ghSemaUyari = ghBosYerel = false;
    try {
      if (batch.length) {
        for (let versuch = 0; versuch < 2; versuch++) {
          try {
            const alt = await ghLesen('log/log.csv');
            if (logBirlestir(alt.text)) save();   // öbür cihazın satırları yerel log'a (yalnız okuma)
            ghLogCekT = now();
            // zaten dosyada olan satırları tekrar yazma (ilk bağlanışta eski log da gönderilir)
            const vorhanden = new Set((alt.text || '').split('\n'));
            const neu = batch.map(csvZeile).filter(l => !vorhanden.has(l));
            if (!neu.length) break;
            const basis = alt.text ? alt.text.replace(/\n?$/, '\n') : '\uFEFF' + CSV_KOPF + '\n';
            const text = basis + neu.join('\n') + '\n';
            await ghSchreiben('log/log.csv', text, alt.sha, `log: ${batch.length} cevap`);
            ghYazT = now();
            break;
          } catch (e) { if (versuch || !/^(409|422)/.test(e.message)) throw e; }
        }
        S.ghPending.splice(0, batch.length);
        save();
      }
      if (kirli) {
        for (let versuch = 0; versuch < 2; versuch++) {
          try {
            const alt = await ghLesen('log/zustand.json');
            // önce uzaktakini birleştir (başka cihazda çalışılmış olabilir), sonra yaz.
            // Koruma: uzaktaki yeni şemadaysa (yeni sürüm) dokunma; yerel neredeyse boşsa (yeni cihaz) yalnız birleştir, yazma
            let karar = { birlestir: true, yaz: true, sebep: 'ok' }, uzSurum = 0;
            if (alt.text) {
              try {
                const uz = JSON.parse(alt.text);
                uzSurum = uz.surum || 0;
                karar = Kern.yazabilir(S, uz, CODE_SURUM);
                if (karar.birlestir && uz.gespeichert !== ghUzakZaman) uzakBirlestir(uz);
              } catch (e) { console.warn('uzak durum okunamadı', e); }
            }
            if (karar.sebep === 'yeni-sema') { yenileGoster('GitHub\'daki ilerleme daha yeni bir sürümle kaydedilmiş.'); ghSemaUyari = true; break; }
            if (!karar.yaz) { ghBosYerel = true; break; }
            // birleştirmeden sonra yerelde yeni bir şey kalmadıysa (yerel temizdi) yazma
            const oz = durumOzet();
            if (oz === ghOzet) break;
            await v3Yedekle(alt.text, uzSurum);
            const zaman = zeitStr(now());
            await ghSchreiben('log/zustand.json', JSON.stringify(Object.assign({}, S, { log: [], pending: [], ghPending: [], gespeichert: zaman })), alt.sha, 'ilerleme');
            ghUzakZaman = zaman; ghYazT = now();
            ghOzetKoy(oz);
            break;
          } catch (e) { if (versuch || !/^(409|422)/.test(e.message)) throw e; }
        }
      }
      ghZuletzt = now();
      session.senkron = ghSemaUyari ? { t: now(), hata: 'uygulamayı yenile (GitHub\'daki kayıt yeni sürümden)' } : { t: now() };
      if (ghSemaUyari) ghDurum('Cevaplar gönderildi; ilerleme yazılmadı: GitHub\'daki kayıt daha yeni bir sürümden. Uygulamayı yenile.');
      else if (ghBosYerel) ghDurum('Cevaplar gönderildi; bu cihazdaki ilerleme GitHub\'dakiyle birleştirildi (ilk eşitleme, bu kez üzerine yazılmadı).');
      else ghDurum(`GitHub'a kaydedildi (${zeitStr(now()).slice(11, 16)}).`);
      ghSemaUyari = ghBosYerel = false;
    } catch (e) { ghDurum('GitHub\'a yazılamadı: ' + e.message); session.senkron = { t: now(), hata: e.message }; console.warn(e); }
    ghLaeuft = false;
    renderPlan();
  }
  // 10 cevapta bir ya da 3 dakikada bir
  setInterval(() => { if ((S.ghPending || []).length && now() - ghZuletzt > 180000) ghSync(true); }, 30000);
  async function ghLaden() {
    if (!ghToken()) { ghDurum('Önce anahtarı kaydet.'); return; }
    try {
      const z = await ghLesen('log/zustand.json');
      if (!z.text) { ghDurum('GitHub\'da kayıtlı ilerleme yok.'); return; }
      const uz = JSON.parse(z.text);
      if (Kern.yazabilir(S, uz, CODE_SURUM).sebep === 'yeni-sema') { yenileGoster('GitHub\'daki ilerleme daha yeni bir sürümle kaydedilmiş.'); ghDurum('Alınmadı: GitHub\'daki ilerleme daha yeni bir uygulama sürümünden. Önce uygulamayı yenile.'); return; }
      uzakBirlestir(uz); renderAyar(); renderHedef();
      if (!$('#v-ana').hidden) renderAna(); else if (!$('#v-calis').hidden) zeige();
      ghDurum(`İlerleme GitHub'dan alındı ve birleştirildi (${uz.gespeichert || ''}).`);
    } catch (e) { ghDurum('Alınamadı: ' + e.message); }
  }

  function herunterladen(name, text, type) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type }));
    a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }

  // ================= Görünümler =================
  // üstteki sayaç: seçili bölümün bugünkü hedefi
  function renderHedef() {
    const el = $('#hedef'); if (!el) return;   // v5: hedef yalnız Bugün'de (tur halkası); üst çubukta sayaç yok
    const m = session.modus, d = bugunM(m), z = ziel(m);
    $('#hedef-n').textContent = d.n; $('#hedef-z').textContent = z;
    $('#hedef-dolu').style.width = Math.min(100, d.n / z * 100) + '%';
  }

  // Bugünün planı: tek "Çalış" akışı + günün işleri (fiil metni, yazma); odak bölümündeysen o da görünür
  function renderPlan() {
    const us = $('#ust-seri'); if (us) { const n = seriSay(); us.innerHTML = `🔥 <b>${n}</b>`; us.classList.toggle('yandi', gunAktif(tag())); }
    if (!$('#v-ana').hidden) renderAna();
    const d = bugun(), hm = bugunM('akis'), z = ziel('akis'), m = session.modus;
    const chip = (mm, no, ad, sayi, ok, extra) => `<button class="plan-chip ${ok ? 'ok' : ''} ${m === mm ? 'aktif' : ''} ${extra || ''}" data-modus="${mm}" type="button"><span class="no">${ok ? '✓' : no}</span>${ad}${sayi ? ` <span class="sayi">${sayi}</span>` : ''}</button>`;
    let chips = chip('akis', '▶', 'Çalış', `${hm.n}/${z}`, hm.n >= z, 'ana-chip');
    chips += chip('fiilmetin', '+', 'Fiil metni', 'günün', bugunM('fiilmetin').n > 0);
    if (yazmaFaellig() || bugunM('yazma').n) chips += chip('yazma', '+', 'Yazma', 'metin', bugunM('yazma').n > 0);
    if (UNITEN.some(uAktiv)) { const U = uAktivler()[0]; chips += chip('unite', '★', 'Ünite: ' + esc(U.titel), `${U.items.filter(it => uState(U).done[it.id]).length}/${U.items.length}`, false, 'vurgu'); }
    if (!['akis', 'fiilmetin', 'yazma', 'unite'].includes(m) && MODI[m]) chips += `<span class="plan-et">odak:</span>` + chip(m, '·', esc(MODI[m].ad), MODI[m].ziel > 1 ? `${bugunM(m).n}/${ziel(m)}` : '', false);
    const opt = $('#odak option[value="unite"]'); if (opt) opt.hidden = !UNITEN.some(uAktiv);
    const sayildi = gunEs(d) >= MIN_TAG;
    const bitti = hm.n >= z;
    const min = bitti ? `✓ bugün tamam${ghToken() ? ' · Claude\'a "sonuçlarıma bak" de' : ordner ? ' · log\'u pushla, Claude\'a "sonuçlarıma bak" de' : ''}` : sayildi ? '✓ gün sayıldı' : `gün için ${MIN_TAG - gunEs(d)} cevap daha`;
    // log klasörü bağlı değilse cevaplar dosyaya yazılmaz, Claude göremez
    const logUyari = ordner || ghToken() ? '' : `<button class="plan-log" type="button" data-git="ayar" title="Cevaplar log/log.csv'ye yazılmıyor">log kaydedilmiyor: Ayarlar'dan bağla</button>`;
    const kt = kota();
    const neuInfo = `<span class="plan-et" title="Bugünkü yeni kelime kotası (birikme ve genç kelime yüküne göre)">yeni: ${kt.yapilan}/${kt.q + (gs4().ekYeni || 0)}</span>`;
    $('#plan').innerHTML = `<span class="plan-et">bugün</span>${chips}${neuInfo}<span class="plan-min ${sayildi ? 'ok' : ''}" title="En az ${MIN_TAG} sayılan cevap: gün seriye sayılır">${min}</span>${logUyari}`;
  }

  function itemStatus(id) {
    const it = S.items[id];
    if (!it) return 'neu';
    if (schwach(id)) return 'schwach';
    if (it.m && it.m.S >= 21 && (!it.art || !it.art.S || it.art.S >= 7)) return 'sitzt';
    return 'lernt';
  }
  // ---------- Askıya alma (15.11, D2; Tuna: "sikko kelimeleri ezberliyorum") ----------
  // Sözleşme: S.items[id].askida = { t, neden: 'oto' | 'el' } (Kern seçimden ve birikme sayımından çıkarır; otomatik askıyı ilk açılışta Kern yapar).
  // Geri alınca askida = null (silmek yerine: birleştirmede öbür cihazın eski askida'sı geri gelmesin). Log: akt;aski:<öğe>;…;askida|geri;;neden:el|oto
  const askidaMi = id => !!(S.items[id] && S.items[id].askida);
  const askidakiler = () => Object.keys(S.items).filter(id => kind(id) !== 'p' && S.items[id] && S.items[id].askida && gueltig(id + ':x'));
  const askiLog = (id, ergebnis, neden) => logEintrag({ modus: 'akt', id: 'aski:' + id, item: label(id), frage: '', antwort: '', ergebnis, loesung: '', notiz: 'neden:' + neden });
  function askiyaAl(id, neden) {
    const it = S.items[id]; if (!it || it.askida || kind(id) === 'p') return false;
    it.askida = { t: now(), neden: neden || 'el', log: 1 };
    askiLog(id, 'askida', it.askida.neden);
    // turdaki bekleyen soruları da (artikel mini seti, ayır) bırak
    if (session.ot && session.ot.kuyruk) session.ot.kuyruk = session.ot.kuyruk.filter(k => k.id !== id);
    save(); return true;
  }
  function askidanGeriAl(id) {
    const it = S.items[id]; if (!it || !it.askida) return false;
    const neden = it.askida.neden || 'el';
    it.askida = null; it.askiGeri = now();   // Kern.birlestir: geri alma zamanı (son olay kazanır)
    askiLog(id, 'geri', neden);
    save(); return true;
  }
  // Kern'in otomatik askısı: her yeni 'oto' öğe için bir kez log satırı (askida.log işareti öğeyle birleşir: öbür cihazda tekrar yazılmaz)
  // ve Bugün'de bir kez bilgi kartı (S.ayar4.gosterildi.askiKart = { n, gun, ok })
  function askiBildir() {
    const yeni = Object.keys(S.items).filter(id => { const a = S.items[id] && S.items[id].askida; return a && a.neden === 'oto' && !a.log; });
    if (!yeni.length) return;
    yeni.forEach(id => { S.items[id].askida.log = 1; askiLog(id, 'askida', 'oto'); });
    const gs = S.ayar4.gosterildi = S.ayar4.gosterildi || {}, k = gs.askiKart;
    gs.askiKart = { n: (k && !k.ok ? k.n || 0 : 0) + yeni.length, gun: null, ok: false };
    save();
  }
  // sıradaki tekrar: "şimdi" / "bugün" / "~5 gün"
  function vadeMetni(id) {
    const it = S.items[id]; if (!it) return '';
    if (it.askida) return it.askida.neden === 'oto' ? 'askıda · oto' : 'askıda';
    const h = it.m && it.m.S ? it.m : it.art && it.art.S ? it.art : null;
    if (!h) return it.yarim ? 'sırada' : '';
    const d = (h.due - now()) / DAY;
    return d <= 0 ? 'şimdi' : d < 1 ? 'bugün' : `~${Math.round(d)} gün`;
  }
  // satır: renkli artikel + kelime, Türkçe, seviye noktaları, sıradaki tekrar; dokununca alt sayfa
  function itemZeile(id) {
    const k = kind(id), it = S.items[id] || {};
    const de = k === 'v' ? `<b>${esc(vById[id].anz)}</b>${vById[id].obj.length ? ` <span class="soluk">${esc(objGoster(vById[id]))}</span>` : ''}`
      : k === 'w' ? `<b>${esc(wById[id].de)}</b>` : artHTML(byId[id]);
    const kanca = it.leech ? '<span title="takılıyor">🪝</span>' : '';
    return `<button class="oge tikla" data-oge="${id}" type="button"><span class="de">${de}</span><span class="tr">${esc(kurzTr(trOf(id)))}</span>
      <span class="yan">${kanca}${S.items[id] ? noktaHTML(seviyeOf(id)) : '<span class="soluk">yeni</span>'}<span class="vade">${vadeMetni(id)}</span></span></button>`;
  }
  // Kelimeler: seviye sekmeleri, arama, tek satır filtre; öğrendiklerin önce (sıradaki tekrara göre)
  const LISTE_SEKME = [['hepsi', 'Hepsi'], ['ogren', 'Öğrendiklerim'], ['1', 'Tanıyor'], ['2', 'Yazıyor'], ['3', 'Cümlede'], ['4', 'Oturdu'], ['5', 'Usta'], ['0', 'Yeni'], ['aski', 'Askıda']];
  function renderListe() {
    const sek = session.listeSekme || 'hepsi';
    $('#seviye-sekme').innerHTML = LISTE_SEKME.map(([k, ad]) => `<button type="button" role="tab" data-sekme="${k}" aria-selected="${k === sek}">${ad}</button>`).join('');
    { const sb = $('#seviye-sekme [aria-selected="true"]'), sk = $('#seviye-sekme'); if (sb && sk && sk.scrollWidth > sk.clientWidth) sk.scrollLeft = Math.max(0, sb.offsetLeft - sk.offsetLeft - 16); }   // seçili sekme (Askıda sonda) görünsün
    const q = $('#ara').value.trim().toLowerCase(), tur = $('#tur').value;
    const all = NOUN_ORDER.map(n => n.id).concat(VERB_ORDER.map(v => v.id), WORT_ORDER.map(w => w.id));
    const hits = all.filter(id => {
      const k = kind(id);
      if (tur === 'v' && k !== 'v') return false;
      if (tur === 'n' && k !== 'n') return false;
      if (tur === 'w' && k !== 'w') return false;
      if (tur === 'ndek' && !istNdek(id)) return false;
      if (tur === 'refl' && !istRefl(id)) return false;
      if (tur === 'schwach' && !schwach(id)) return false;
      // arama metni varken seviye sekmesi yok sayılır (öğrenilmemiş kelime de bulunur)
      const sv = S.items[id] ? seviyeOf(id) : -1;
      // Askıda sekmesi yalnız askıdakiler; seviye sekmelerinde askıdakiler yok (Hepsi'nde "askıda" yazar)
      if (!q && sek === 'aski') return askidaMi(id);
      if (!q && sek !== 'hepsi' && askidaMi(id)) return false;
      if (!q && sek === 'ogren' && !S.items[id]) return false;
      if (!q && sek === '0' && sv > 0) return false;
      if (!q && /^[1-5]$/.test(sek) && sv !== +sek) return false;
      if (!q) return true;
      return label(id).toLowerCase().includes(q) || trOf(id).toLowerCase().includes(q);
    });
    const vade = id => { const it = S.items[id]; if (!it) return Infinity; const h = it.m && it.m.S ? it.m : it.art && it.art.S ? it.art : null; return h ? h.due : Infinity - 1; };
    hits.sort((a, b) => (S.items[b] ? 1 : 0) - (S.items[a] ? 1 : 0) || (S.items[a] ? vade(a) - vade(b) : 0));
    if (!q && sek === 'aski') {
      hits.sort((a, b) => (S.items[b].askida.t || 0) - (S.items[a].askida.t || 0));
      $('#liste-say').textContent = hits.length ? `${hits.length} kelime askıda · sorulmaz, tekrar yüküne girmez` : '';
      $('#liste').innerHTML = hits.length ? hits.slice(0, 300).map(id => `<div class="aski-satir">${itemZeile(id)}<button class="btn mini" data-aski-geri="${id}" type="button">geri al</button></div>`).join('')
        : '<div class="oge"><span class="tr">Askıda kelime yok. Gereksiz bulduğun kelimeyi cevaptan sonra ya da kelimenin sayfasında "Bu kelime bana gereksiz" ile askıya alabilirsin.</span></div>';
      return;
    }
    $('#liste-say').textContent = `${hits.length} kelime${hits.length > 150 ? ' · ilk 150' : ''}`;
    $('#liste').innerHTML = hits.length ? hits.slice(0, 150).map(id => itemZeile(id)).join('') : `<div class="oge"><span class="tr">${q ? 'Bu aramayla kelime bulunamadı.' : 'Bu seviyede kelime yok. Çalıştıkça buraya kelimeler gelir.'}</span></div>`;
  }
  // alt sayfa: formlar, cümleler, kanca, son 5 cevap, "Öğrenmeye ekle" (yeni sıranın başına)
  function ogeSayfa(id) {
    const k = kind(id), it = S.items[id];
    let formlar = '';
    if (k === 'n') { const n = byId[id]; formlar = `<div>${n.plOnly ? 'yalnız çoğul' : n.plf ? `Çoğul: <span class="art art-pl">die</span> ${esc(n.plf)}` : 'çoğulu yok'}</div>${regelHTML(n)}`; }
    else if (k === 'v') { const v = vById[id]; formlar = `<div class="chips">${v.obj.length ? `<span class="chip vurgu">${esc(G.objMuster(v))}</span>` : ''}${formen(v).map(f => `<span class="chip">${esc(f.et)}: ${esc(f.soll)}</span>`).join('')}</div>${v.obj.some(o => o.p) ? `<div class="soluk">${hallerTR(v)}</div>` : ''}`; }
    else formlar = `<div class="soluk">${esc(KL_TR[wById[id].kl] || '')}</div>`;
    const sp = satzPool(id), cumleler = sp.own.concat(sp.extra).slice(0, 3);
    const son = S.log.filter(e => e.id === id || String(e.id).startsWith(id + ':')).slice(-5).reverse();
    const sv = it ? seviyeOf(id) : 0;
    $('#alt-sayfa-ic').innerHTML = `<div class="sira" style="margin:0;justify-content:space-between"><h3>${deItemHTML(id)}</h3><button class="ikon-btn" type="button" data-alt-kapat aria-label="Kapat"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>
      <div>${esc(trOf(id))}</div>
      <div>${noktaHTML(sv)} <span class="soluk">${SEVIYE_AD[sv]}${it && it.askida ? ' · askıda' : vadeMetni(id) ? ' · sıradaki tekrar ' + vadeMetni(id) : ''}</span></div>
      ${formlar}
      ${cumleler.length ? `<ul class="ornekler">${cumleler.map(c => `<li>${deHTML(c.de)}${c.tr ? `<br><span class="soluk">${esc(c.tr)}</span>` : ''}</li>`).join('')}</ul>` : ''}
      ${kancaHTML(id)}
      ${son.length ? `<div class="son5"><b>Son cevaplar</b>${son.map(e => `<div><span class="e-${esc(e.ergebnis)}">${e.ergebnis === 'richtig' ? '✓' : e.ergebnis === 'fast' ? '≈' : e.ergebnis === 'falsch' ? '✗' : '·'}</span> ${esc(e.zeit.slice(5, 16))} · ${esc(e.antwort || e.ergebnis)}</div>`).join('')}</div>` : ''}
      ${it ? '' : `<button class="btn ana buyuk" data-add="${id}" type="button">Öğrenmeye ekle</button>`}
      ${it && kind(id) !== 'p' ? (it.askida ? `<div class="aski-kutu"><span class="soluk">Askıda${it.askida.neden === 'oto' ? ' (nadir kelime, otomatik)' : ''}: sorulmuyor.</span><button class="btn" data-aski-geri="${id}" type="button">Askıdan geri al</button></div>`
        : `<div class="aski-kutu"><button class="btn" data-aski-al="${id}" type="button">Bu kelime bana gereksiz</button><span class="soluk">askıya alır: artık sorulmaz · Kelimeler → Askıda'dan geri alırsın</span></div>`) : ''}`;
    $('#alt-sayfa').hidden = false;
  }
  const altKapat = () => { $('#alt-sayfa').hidden = true; };

  function renderZayif() {
    const ids = Object.keys(S.items).filter(id => kind(id) !== 'p' && gueltig(id + ':x') && schwach(id));
    ids.sort((a, b) => (S.items[b].leech ? 1 : 0) - (S.items[a].leech ? 1 : 0));
    const leech = ids.filter(id => S.items[id].leech).length;
    $('#zayif-say').textContent = ids.length ? `${ids.length} kelime${leech ? ` · ${leech} tanesi takılıyor (🪝)` : ''}` : 'Zayıf kelimen yok: yanlış yaptıkların burada toplanır.';
    $('#zayif-liste').innerHTML = ids.map(id => itemZeile(id)).join('');
    // Bilmediklerim: "Bilmiyorum" dediğin kelimeler ve gramer konuları (en yenisi önce); öğrendiklerin altta soluk
    const B = S.bilmedik || {}, anahtar = Object.keys(B).filter(k => /^g:/.test(k) ? !!(window.Gramer && Gramer.GR[k.split(':')[1]]) : gueltig(k + ':x')).sort((a, b) => B[b].son - B[a].son);
    const acik = anahtar.filter(bilmedikAcik), tamam = anahtar.filter(k => !bilmedikAcik(k)).slice(0, 20);
    const gun = t => { const d = new Date(t); return `${d.getDate()}.${d.getMonth() + 1}`; };
    const yan = k => { const x = B[k]; return `<span class="soluk">${x.n > 1 ? `${x.n} kez · ` : ''}${gun(x.son)}${x.d ? ` · ${'✓'.repeat(x.d)}` : ''}</span>`; };
    const satir = k => /^g:/.test(k) ? `<button class="oge tikla" data-gram-oku="${esc(k.split(':')[1])}" type="button"><span class="de"><b>📐 ${esc(B[k].ad)}</b></span><span class="tr">gramer · kuralı oku</span><span class="yan">${yan(k)}</span></button>`
      : itemZeile(k).replace('<span class="vade">', yan(k) + ' <span class="vade">');
    $('#bilmedik-say').textContent = acik.length ? `${acik.length} tane · başka günlerde iki kez doğru yapınca "öğrendin"e geçer` : anahtar.length ? 'Hepsini öğrendin ✓' : 'Henüz yok: soruda „Bilmiyorum“a bastığın kelime ve gramer konuları burada toplanır.';
    $('#bilmedik-liste').innerHTML = acik.map(satir).join('') + (tamam.length ? `<details class="bilmedik-tamam"><summary class="soluk">Artık biliyorsun (${tamam.length})</summary>${tamam.map(satir).join('')}</details>` : '');
  }

  // Geçmiş: Claude'un düzeltmeleri, son 21 gün, son cevaplar
  function renderKayit() {
    const t = now(), tage = [];
    for (let i = 20; i >= 0; i--) { const k = tag(t - i * DAY); tage.push([k, S.tage[k] || { n: 0, richtig: 0, fast: 0, falsch: 0, neuV: 0, neuN: 0 }]); }
    const W = 640, H = 170, pad = 24, bw = (W - pad * 2) / tage.length;
    const max = Math.max(10, ...tage.map(x => x[1].n)) || 1;
    const y = v => H - pad - v / max * (H - pad * 2);
    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Son 21 günde cevap sayısı"><text x="${pad}" y="${pad - 8}">en çok ${max} cevap</text>`;
    tage.forEach(([k, x], i) => {
      const x0 = pad + i * bw + 2, w = bw - 4;
      let acc = 0;
      [['richtig', 'var(--ok)'], ['fast', 'var(--warn)'], ['falsch', 'var(--bad)']].forEach(([key, col]) => {
        const v = x[key] || 0; if (!v) return;
        svg += `<rect x="${x0}" width="${w}" y="${y(acc + v)}" height="${y(acc) - y(acc + v)}" fill="${col}" rx="1.5"><title>${k}: ${key} ${v}</title></rect>`;
        acc += v;
      });
      if (i % 5 === 0 || i === tage.length - 1) svg += `<text x="${x0 + w / 2}" y="${H - 6}" text-anchor="middle">${k.slice(8)}.${k.slice(5, 7)}</text>`;
    });
    $('#grafik').innerHTML = svg + `<line x1="${pad}" x2="${W - pad}" y1="${H - pad}" y2="${H - pad}" stroke="var(--line)"/></svg>`;
    $('#gun-tablo').innerHTML = `<thead><tr><th>gün</th><th class="num">cevap</th><th class="num">doğru</th><th class="num">küçük h.</th><th class="num">yanlış</th><th class="num">yeni</th><th class="num">sayılmadı</th></tr></thead><tbody>` +
      tage.slice().reverse().filter(([, x]) => x.n || x.neuV || x.neuN || x.ungezaehlt).map(([k, x]) => `<tr><td>${k}</td><td class="num">${x.n}</td><td class="num e-richtig">${x.richtig || 0}</td><td class="num e-fast">${x.fast || 0}</td><td class="num e-falsch">${x.falsch || 0}</td><td class="num">${(x.neuV || 0) + (x.neuN || 0)}</td><td class="num">${x.ungezaehlt || 0}</td></tr>`).join('') + '</tbody>';
    const FEEDBACK = feedbackListe();
    $('#feedback').innerHTML = FEEDBACK.length ? FEEDBACK.slice().reverse().slice(0, 60).map(f => `<div class="oge"><span class="de">${esc(f.antwort || '')} → ${deHTML(f.richtig || '')}</span><span class="tr">${esc(f.text || '')}</span><span class="yan"><span class="durum-pil ${f.urteil === 'richtig' ? 'sitzt' : f.urteil === 'falsch' ? 'schwach' : 'lernt'}">${esc(f.zeit || '')}</span></span></div>`).join('')
      : '<div class="oge"><span class="tr">Henüz düzeltme yok. Claude her gece son cevaplarına bakar.</span></div>';
    $('#son-tablo').innerHTML = `<thead><tr><th>zaman</th><th>tür</th><th>öğe</th><th>cevap</th><th>sonuç</th><th>doğrusu</th></tr></thead><tbody>` +
      S.log.slice(-40).reverse().map(e => `<tr><td class="num">${esc(e.zeit.slice(5, 16))}</td><td>${esc(e.modus)}</td><td>${esc(e.item)}</td><td>${esc(e.antwort)}</td><td class="e-${esc(e.ergebnis)}">${esc(e.ergebnis)}</td><td>${deHTML(e.loesung)}</td></tr>`).join('') + '</tbody>';
    if (FEEDBACK.length && S.ayar4.fbGorulen !== FEEDBACK.length) { S.ayar4.fbGorulen = FEEDBACK.length; save(); }
  }

  // İlerleme: seri takvimi, seviye dağılımı + haftalık atlama, artikel aynası, biçim başına başarı, B1 yolu
  const BICIM_TR = { sec: 'seçmeli', anla: 'anlam (DE→TR)', metinde: 'metinde', yaz0: 'yazma · ipuçlu', yaz: 'yazma', bos0: 'boşluk · ipuçlu', bos: 'boşluk', cumle: 'tam cümle', metin: 'metin boşluğu', artikel: 'artikel', kok: 'kök (çekim)', kokSatz: 'kök · cümlede', kokSec: 'kök · fiil metni', yoklama: 'yoklama' };
  const ARTS = ['der', 'die', 'das'];
  function artikelAynasi() {
    const m = {}; ARTS.forEach(d => { m[d] = { der: 0, die: 0, das: 0 }; });
    S.log.forEach(e => {
      if (!['art', 'wort', 'erk', 'luecke'].includes(e.modus) || kind(String(e.id).split(':')[0]) !== 'n') return;
      const a = String(e.antwort || '').trim().split(/\s+/)[0].toLowerCase(), d = String(e.loesung || '').trim().split(/\s+/)[0].toLowerCase();
      if (m[d] && ARTS.includes(a)) m[d][a]++;
    });
    let cumle = 'Henüz yeterli veri yok: artikel soruları biriktikçe burada en sık karıştırdığın artikel görünür.', en = 0;
    ARTS.forEach(d => { const top = ARTS.reduce((x, a) => x + m[d][a], 0); if (top < 5) return; ARTS.filter(a => a !== d).forEach(a => { const o = m[d][a] / top; if (o > en && m[d][a] >= 2) { en = o; cumle = `<b>${d}</b> isimlerine %${Math.round(o * 100)} <b>${a}</b> diyorsun.`; } }); });
    if (!en && ARTS.some(d => ARTS.reduce((x, a) => x + m[d][a], 0) >= 5)) cumle = 'Artikellerin dengeli: belirgin bir karışma yok.';
    const tablo = `<table class="ayna"><thead><tr><th>doğrusu ↓ · dedin →</th>${ARTS.map(a => `<th><span class="art art-${a}">${a}</span></th>`).join('')}</tr></thead><tbody>${ARTS.map(d => { const top = ARTS.reduce((x, a) => x + m[d][a], 0) || 1; return `<tr><th><span class="art art-${d}">${d}</span></th>${ARTS.map(a => `<td class="${a === d ? 'kosegen' : m[d][a] / top >= 0.2 && m[d][a] >= 2 ? 'koyu' : ''}">${m[d][a]}</td>`).join('')}</tr>`; }).join('')}</tbody></table>`;
    return `${tablo}<p>${cumle}</p>`;
  }
  function bicimBasari() {
    const sinir = zeitStr(now() - 30 * DAY), b = {};
    S.log.forEach(e => {
      if (e.zeit < sinir) return;
      const x = (/bicim:([a-zA-Z0-9]+)/.exec(e.notiz || '') || [])[1]; if (!x || !BICIM_TR[x]) return;
      if (!['richtig', 'fast', 'falsch'].includes(e.ergebnis)) return;
      const o = b[x] = b[x] || { n: 0, ok: 0 }; o.n++; o.ok += e.ergebnis === 'richtig' ? 1 : e.ergebnis === 'fast' ? 0.5 : 0;
    });
    const l = Object.entries(b).filter(([, o]) => o.n >= 3).sort((x, y) => y[1].n - x[1].n);
    return l.length ? `<div class="seviye-dagilim">${l.map(([x, o]) => `<div class="sd-satir"><span>${esc(BICIM_TR[x])}</span><span class="sd-cubuk"><span style="width:${Math.round(o.ok / o.n * 100)}%"></span></span><b>%${Math.round(o.ok / o.n * 100)}</b></div>`).join('')}</div><div class="soluk">son 30 gün · küçük hata yarım sayılır</div>`
      : '<p class="soluk">Henüz yeterli cevap yok: birkaç turdan sonra her soru biçimindeki başarın burada görünür.</p>';
  }
  // üretim doğruluğu (6.11): son 4 hafta (pazartesiden), üretim (yazma / boşluk / tam cümle / metin / kalıp) ile seçmeli yan yana.
  // Artikel flaşı (artikel, artOb), kök ve gramer hariç; aynı turdaki yanlış sonrası tekrar (tekrar:) sayılmaz; küçük hata (fast) yarım.
  const URETIM_B = new Set(['yaz0', 'yaz', 'bos0', 'bos', 'cumle', 'metin', 'kalip']), SECMELI_B = new Set(['sec', 'anla', 'metinde']);
  function uretimHaftalari(t) {
    const p = new Date(t == null ? now() : t); p.setHours(12, 0, 0, 0); p.setDate(p.getDate() - ((p.getDay() + 6) % 7));
    const hf = [3, 2, 1, 0].map(w => { const a = new Date(p); a.setDate(a.getDate() - 7 * w); const b = new Date(a); b.setDate(b.getDate() + 7); return { w, a: tag(a.getTime()), b: tag(b.getTime()), u: { n: 0, ok: 0 }, s: { n: 0, ok: 0 } }; });
    S.log.forEach(e => {
      if (!e.zeit || e.zeit < hf[0].a || !['richtig', 'fast', 'falsch'].includes(e.ergebnis)) return;
      const nz = e.notiz || '', x = (/bicim:([a-zA-Z0-9]+)/.exec(nz) || [])[1]; if (!x || /\btekrar:/.test(nz)) return;
      const g = URETIM_B.has(x) ? 'u' : SECMELI_B.has(x) ? 's' : null; if (!g) return;
      const k = logGun(e), h = hf.find(y => k >= y.a && k < y.b); if (!h) return;
      h[g].n++; h[g].ok += e.ergebnis === 'richtig' ? 1 : e.ergebnis === 'fast' ? 0.5 : 0;
    });
    return hf;
  }
  function uretimDogrulugu() {
    const hf = uretimHaftalari(), yuzde = o => o.n ? Math.round(o.ok / o.n * 100) : null;
    if (!hf.some(h => h.u.n + h.s.n)) return '<p class="soluk">Henüz yeterli cevap yok: yazarak cevapladıkça haftalık üretim doğruluğun burada görünür.</p>';
    const ad = h => h.w === 0 ? 'bu hafta' : h.w === 1 ? 'geçen hafta' : (() => { const d = new Date(h.a + 'T12:00:00'); return `${d.getDate()}.${d.getMonth() + 1} haftası`; })();
    const hucre = (o, sinif) => { const y = yuzde(o); return `<span class="ud-hucre ${sinif}" title="${o.n} cevap"><span class="sd-cubuk"><span style="width:${y || 0}%"></span></span><b>${y == null ? '–' : '%' + y}</b><small>${o.n || ''}</small></span>`; };
    const bu = hf[3], yu = yuzde(bu.u), ys = yuzde(bu.s);
    const ozet = yu != null ? `Bu hafta üretim <b>%${yu}</b>${ys != null ? ` · seçmeli %${ys}` : ''}${ys != null && ys - yu >= 25 ? ': seçmeli kolay, kelimeyi kendin yazabilmek asıl iş.' : ''}` : 'Bu hafta henüz yazarak cevap yok.';
    return `<div class="seviye-dagilim ud-kart">
        <div class="ud-ozet">${ozet}</div>
        <div class="ud-satir ud-bas"><span></span><span>üretim</span><span>seçmeli</span></div>
        ${hf.map(h => `<div class="ud-satir${h.w === 0 ? ' bu' : ''}"><span>${ad(h)}</span>${hucre(h.u, 'u')}${hucre(h.s, 's')}</div>`).join('')}
      </div>
      <div class="soluk">Asıl ölçü üretim: kelimeyi kendin yazdığın sorular (yazma, boşluk, tam cümle, metin). Seçmeli yalnız tanıma; artikel flaşı ve gramer hariç · küçük hata yarım · yanlıştan sonra aynı turdaki tekrar sayılmaz · küçük sayı: cevap adedi.</div>`;
  }
  // gramer haritası: konu durumları (Gramer.sprintDurum; yoksa açık / denenmedi), sözleşme sırasıyla
  const GH_AD = { biliyor: 'biliyor', ogreniliyor: 'öğreniliyor', zayif: 'zayıf', denenmedi: 'denenmedi' };
  function gramerHaritasi() {
    const gb = gramBlok(now()), l = gb.konular || []; if (!l.length) return '';
    const say = d => l.filter(k => k.durum === d).length;
    const tani = gb.tani && !gb.tani.bitti ? `<div class="soluk">Gramer testi: ${gb.tani.yapilan}/${gb.tani.toplam} · bitince denenmemiş konular "biliyor" ya da "zayıf" olur.</div>` : '';
    return `${tani}<div class="g-harita">${l.map(k => `<span class="gh-konu gh-${GH_AD[k.durum] ? k.durum : 'denenmedi'}" title="${esc(k.ad)} · ${GH_AD[k.durum] || k.durum}">${esc(kisaKonu(k.ad))}</span>`).join('')}</div>
      <div class="gh-lejant">${Object.keys(GH_AD).map(d => `<span><i class="gh-${d}"></i>${GH_AD[d]} <b>${say(d)}</b></span>`).join('')}</div>`;
  }
  // sık 300 (sözleşme S4: build'in `sik` alanı; yoksa kutu gizli): yazıyor ve üstü / tanıştığın
  function sik300() {
    const ids = [].concat(NL, VERBEN, WOERTER).filter(x => x && x.sik).map(x => x.id); if (!ids.length) return '';
    const it = ids.filter(id => S.items[id] && S.items[id].m && S.items[id].m.S), yaz = it.filter(id => seviyeOf(id) >= 2).length;
    return `<div class="b1-kart sik-kart"><div class="b1-ust"><b>Sık ${ids.length} kelime: ${yaz}/${ids.length}</b><span>okuma metinlerinde en sık geçen B1 kelimeleri · "Yazıyor ve üstü" · tanıştığın ${it.length}</span></div>
      <div class="b1-cubuk"><span class="b1-oturdu" style="width:${(yaz / ids.length * 100).toFixed(2)}%"></span><span class="b1-ogren" style="width:${((it.length - yaz) / ids.length * 100).toFixed(2)}%"></span></div></div>`;
  }
  function renderGecmis() { ilerlemeUst(); }
  function ilerlemeUst() {
    const el = $('#ilerleme-ust'); if (!el) return;
    const t = now(), sr = seriDurum(), seri = seriSay();
    const ogeler = Object.keys(S.items).filter(id => kind(id) !== 'p' && gueltig(id + ':x'));
    const sv = [0, 0, 0, 0, 0, 0]; ogeler.forEach(id => { sv[seviyeOf(id)]++; });
    const yaziyor = sv[2] + sv[3] + sv[4] + sv[5];
    // B1 yolu: yalnız B1 (seviye 3) kelimeler, pay da payda da
    const b1mi = id => { try { return tierOf(id) === 3; } catch (e) { return false; } };
    const toplam = [].concat(NL, VERBEN, WOERTER).filter(x => x && x.tier === 3).length || 1;
    const b1Yaz = ogeler.filter(id => b1mi(id) && seviyeOf(id) >= 2).length;
    const b1 = Math.round(b1Yaz / toplam * 1000) / 10;
    const spA = sprintAktif(), harita = gramerHaritasi(), sik = sik300();
    const spBolum = harita || sik ? `<h2>${spA ? 'B2 hazırlık' : 'Gramer ve sık kelimeler'}</h2>${sik}${harita ? `<h3 class="gh-baslik">Gramer haritası</h3>${harita}` : ''}` : '';
    // son 5 hafta ısı haritası (pazartesiden başlar; seri takvimi geçmişten)
    const bugun = new Date(t); bugun.setHours(12, 0, 0, 0);
    const pzt = new Date(bugun); pzt.setDate(pzt.getDate() - ((pzt.getDay() + 6) % 7) - 28);
    let hucre = '';
    for (let i = 0; i < 35; i++) {
      const d = new Date(pzt); d.setDate(pzt.getDate() + i); const k = tag(d.getTime()), x = S.tage[k], n = x ? x.n : 0, z = gunHedef(d.getTime());
      const sev = d > bugun ? 'gelecek' : n >= z ? 's4' : n >= z / 2 ? 's3' : gunAktif(k) ? 's2' : n > 0 || gunEs(x) > 0 ? 's1' : sr.donmus[k] || izinli(k) ? 'donmus' : 's0';
      hucre += `<i class="${sev}${k === tag() ? ' bugun' : ''}" title="${k}: ${n} cevap${sr.donmus[k] ? ' (dondurucu)' : izinli(k) ? ' (izinli: ' + esc(window.SERI_IZIN[k]) + ')' : ''}"></i>`;
    }
    // haftalık seviye atlama (son 4 hafta, tur satırlarından)
    const hafta = [3, 2, 1, 0].map(w => { const a = zeitStr(t - (w + 1) * 7 * DAY), b = zeitStr(t - w * 7 * DAY); return S.log.filter(e => e.modus === 'tur' && e.zeit >= a && e.zeit < b).reduce((s, e) => s + (+(/seviye\+:(\d+)/.exec(e.notiz || '') || [])[1] || 0), 0); });
    const hmax = Math.max(1, ...hafta), svMax = Math.max(1, ...sv.slice(1));
    el.innerHTML = `<div class="il-kutular">
        <div><b>🔥 ${seri}</b><span>gün seri · rekor ${Math.max(sr.rekor || 0, seri, enUzunSeri())}</span></div>
        <div><b>❄️ ${sr.frz || 0}</b><span>seri dondurucu</span></div>
        <div><b>${yaziyor}</b><span>kelime yazıyor ve üstü</span></div>
        <div><b>%${b1}</b><span>B1 yolu</span></div>
      </div>
      ${spA ? spBolum : ''}
      <h2>Üretim doğruluğu</h2>
      ${uretimDogrulugu()}
      <h2>Son 14 gün</h2>
      <table class="gun-tablo"><thead><tr><th>gün</th><th>cevap</th><th>doğru</th><th>yeni</th><th>dk</th><th>puan</th></tr></thead><tbody>${gunSatirlari(14)}</tbody></table>
      <h2>Seri takvimi · son 5 hafta</h2>
      <div class="isi"><div class="isi-gunler"><span>Pt</span><span>Sa</span><span>Ça</span><span>Pe</span><span>Cu</span><span>Ct</span><span>Pz</span></div><div class="isi-izgara">${hucre}</div></div>
      <div class="soluk isi-not">koyu yeşil: günlük hedef · açık yeşil: gün seriye sayıldı (${MIN_TAG}+ cevap) · mavi: dondurucu</div>
      <h2>Seviyeler</h2>
      <div class="seviye-dagilim">${[1, 2, 3, 4, 5].map(i => `<div class="sd-satir"><span>${noktaHTML(i)}</span><span class="sd-cubuk" title="${SEVIYE_AD[i]}"><span style="width:${Math.round(sv[i] / svMax * 100)}%"></span></span><b>${sv[i]}</b></div><div class="soluk" style="margin:-.3rem 0 0">${SEVIYE_AD[i]}</div>`).join('')}</div>
      <h2>Haftalık seviye atlama</h2>
      <div class="seviye-dagilim">${hafta.map((n, i) => `<div class="sd-satir"><span>${i === 3 ? 'bu hafta' : `${3 - i} hafta önce`}</span><span class="sd-cubuk"><span style="width:${Math.round(n / hmax * 100)}%"></span></span><b>+${n}</b></div>`).join('')}</div>
      <h2>Artikel aynası</h2>
      ${artikelAynasi()}
      <h2>Biçim başına başarı</h2>
      ${bicimBasari()}
      <h2>B1 yolu</h2>
      <div class="b1-kart"><div class="b1-ust"><b>%${b1} · ${b1Yaz} / ${toplam}</b><span>Goethe listesinin B1 kelimeleri (A1–A2 hariç), "Yazıyor ve üstü"</span></div>
        <div class="b1-cubuk"><span class="b1-oturdu" style="width:${(b1Yaz / toplam * 100).toFixed(2)}%"></span></div></div>
      ${spA ? '' : spBolum}`;
  }

  // Diğer: yan bölümler, serbest pratik, geçmiş, ayarlar
  function renderDiger() {
    const el = $('#diger'); if (!el) return;
    const U = uAktivler()[0], zayifN = Object.keys(S.items).filter(id => gueltig(id + ':x') && schwach(id)).length, bilmN = Object.keys(S.bilmedik || {}).filter(bilmedikAcik).length;
    const satir = (attr, ik, ad, alt) => `<button class="diger-satir" ${attr} type="button"><span class="ik" aria-hidden="true">${ik}</span><span><b>${esc(ad)}</b><span class="alt">${alt}</span></span><span class="ok" aria-hidden="true">›</span></button>`;
    const pratik = ODAK.filter(([m]) => SORU_MODI.has(m) && m !== 'paket').map(([m, ik, ad]) => `<button class="btn" data-modus="${m}" type="button">${ik} ${esc(ad)}</button>`).join('');
    el.innerHTML = [
      U ? satir('data-modus="unite"', '⭐', 'Ünite: ' + U.titel, 'kitaptaki konunun kelimeleri ve metinleri') : satir('data-git="ayar"', '⭐', 'Ünite', 'açık ünite yok · Ayarlar → Üniteler'),
      satir('data-modus="paket"', '📦', 'Paketler', 'sahne + kısa metin + boşluklar'),
      satir('data-modus="fiilmetin"', '📰', 'Fiil metni', bugunM('fiilmetin').n ? 'bugün okundu ✓' : 'günün gerçek metni + çekim testi'),
      satir('data-modus="lesen"', '📖', 'Okuma', 'Goethe, DW, Klexikon'),
      satir('data-modus="yazma"', '✏️', 'Yazma', '~80 kelime · Claude düzeltir'),
      satir('data-modus="kalip"', '💬', 'Kalıplar', 'fiillerin kullanımı'),
      satir('data-modus="artoyun"', '⏱️', 'Artikel 60 sn', 'der / die / das oyunu'),
      satir('data-modus="gram"', '📐', 'Gramer', 'B1 kuralları + alıştırma'),
      satir('data-modus="cumle"', '🧱', 'Cümle atölyesi', 'diz · çevir · kendi cümleni kur'),
      satir('data-modus="pruefung"', '🎓', 'Prüfung', 'Goethe B1 provası'),
      satir('data-git="zayif"', '🎯', 'Zayıflar · Bilmediklerim', zayifN || bilmN ? [zayifN ? `${zayifN} kelime` : '', bilmN ? `${bilmN} „bilmiyorum“` : ''].filter(Boolean).join(' · ') : 'yanlış yaptıkların ve bilmediklerin burada toplanır'),
      `<details class="diger-pratik"><summary class="diger-satir"><span class="ik" aria-hidden="true">🎲</span><span><b>Serbest pratik</b><span class="alt">aynı akış, tek bir türle</span></span><span class="ok" aria-hidden="true">⌄</span></summary><div class="diger-grup">${pratik}</div></details>`,
      satir('data-git="kayit"', '🗂️', 'Geçmiş', 'Claude\'un düzeltmeleri, son cevaplar'),
      satir('data-git="ayar" data-v="ayar"', '⚙️', 'Ayarlar', 'tempo, yeni kelime, hatırlatıcı, GitHub'),
    ].join('');
  }
  // Ayarlar: satır + anahtar; tempo (hedef hatırlama), yeni kelime / gün, günlük hedef (tur), tur uzunluğu, ses, titreşim
  function renderAyar() {
    const th = turHedefAyar(), yg = S.ayar4.yeniGunluk || 6, ret = S.einst.ret;
    const seg = (ad, l, sec) => `<div class="seg" role="radiogroup" data-ayar="${ad}">${l.map(([v, t]) => `<button type="button" data-val="${v}" aria-pressed="${String(v) === String(sec)}">${t}</button>`).join('')}</div>`;
    const anahtar = (id, on) => `<label class="anahtar"><input id="${id}" type="checkbox"${on ? ' checked' : ''}><i></i></label>`;
    const satir = (et, alt, kontrol) => `<div class="ayar-satir"><div class="et"><b>${et}</b>${alt ? `<span>${alt}</span>` : ''}</div>${kontrol}</div>`;
    $('#a-satirlar').innerHTML = [
      // 15.11 (D12): değer Tuna'nın seçimi, değiştirilmez; yalnız yükü söyleyen not
      satir('Tempo', 'hedef hatırlama: Rahat %80 · Dengeli %85 · Sıkı %90<br><span class="ret-not">0,90 aralıkları kısaltır; 0,85 tekrar yükünü ~%15 azaltır</span>', seg('ret', [[0.8, 'Rahat'], [0.85, 'Dengeli'], [0.9, 'Sıkı']], ret)),
      satir('Yeni kelime / gün', (() => { const kt = kota(); return `bugün ${kt.yapilan}${kt.sebep !== 'normal' && kt.q < yg ? ` · şu an günde ${kt.q} (${kt.sebep === 'göç' ? 'yeni düzenin ilk günleri' : kt.sebep === 'dönüş' ? 'aradan dönüş turu' : 'birikme / genç kelime çok'}); seçimin birikme eriyince geçerli` : ' · birikme varken kendiliğinden azalır'}`; })(), seg('yeni', [[4, '4'], [6, '6'], [8, '8'], [10, '10']], yg)),
      // 5.12 (Tuna: "kelimeyi veriyor, hemen sonra soruyor"): tanıtılan kelime o turda sorulmaz; ilk sorusu sonraki turda (≥ 3 dk sonra; 13.12) ya da hep ertesi gün
      satir('Yeni kelimenin ilk sorusu', 'tanıştığın turda sorulmaz · Sonraki turda: en az 3 dk sonra, aynı gün bir kez hatırlarsın (olmazsa yarın)', seg('ilksoru', [[1, 'Sonraki turda'], [2, 'Yarın']], S.einst.ilkSoru === 'yarin' ? 2 : 1)),
      satir('Günlük hedef', `1 tur = ${turBoyu()} cevap · pazartesi 1 tur`, seg('hedef', [[2, '2 tur'], [3, '3 tur'], [4, '4 tur'], [5, '5 tur']], th)),
      satir('Tur uzunluğu', '', `<select id="a-tur" aria-label="Tur uzunluğu">${TUR_SECENEK.map(n => `<option value="${n}"${n === turBoyu() ? ' selected' : ''}>${n} cevap${n === 12 ? ' (önerilen)' : ''}</option>`).join('')}</select>`),
      // 8.11: doğru cevaptan sonra kendiliğinden geçiş süresi (S.einst.otoGecis; 0 = elle, Enter / Devam); panelde fare / dokunuş / Boşluk durdurur
      satir('Doğru cevapta geçiş', 'sonraki soruya kendiliğinden · panele dokun ya da Boşluk: durur', seg('otogecis', [[1000, '1 sn'], [2000, '2 sn'], [3500, '3,5 sn'], [0, 'Elle']], otoMs())),
      // 20.11 (Tuna: "B1.2'yi bitirmedim, niye B2 gramer var"): B1'de B2 gramer konuları turda yok, kendiliğinden açılmaz (Gramer: kapali)
      satir('Gramer seviyesi', 'B1: B1.2 kursu (B2 konuları kapalı) · B1.2 bitince B2', seg('gramsev', [[1, 'B1'], [2, 'B2']], S.einst.gramSeviye === 'B2' ? 2 : 1)),
      satir('Ses efektleri', '', anahtar('a-ses', sesAcik())),
      // seslendirme: okuma hızı, Almanca ses (14.11: turdaki dinleme soruları ve "Sesli sorular" kaldırıldı)
      satir('Ses hızı', 'Almanca okuma (yavaş düğmeleri ayrı)', seg('seshiz', SES_HIZLAR.map(h => [h, String(h).replace('.', ',') + (h === 1 ? ',0' : '')]), sesHizi())),
      satir('Almanca ses', 'cihazdaki sesler · seçince örnek çalar', `<span class="dn-ses-sec"><select id="a-sesadi" aria-label="Almanca ses"></select><button class="btn mini ses-mini" data-ses-ornek="1" type="button" aria-label="Örnek dinle">🔊</button></span>`),
      satir('Titreşim', 'Android', anahtar('a-titresim', titresimAcik())),
      // B2 hazırlık sprinti (S.sprint): kurs tarihi + aç / kapat; son yeni gramer konusu tarihten 4 gün önce
      (() => { const sp = S.sprint || Object.assign({}, SPRINT0, { acik: false }), ak = sprintAktif();
        return satir('B2 kursu başlangıcı', ak ? `${gunFark(tag(), sp.hedef)} gün kaldı · son yeni gramer konusu ${esc(tarihTR(sp.son_yeni, { day: 'numeric', month: 'long' }))}` : sp.acik ? 'tarih geçti: hazırlık modu bitti' : 'hazırlık modu kapalı', `<input id="a-sprint-tarih" class="tarih-gir" type="date" value="${esc(sp.hedef)}" aria-label="B2 kursu başlangıç tarihi">`)
          + satir('Hazırlık modu', 'geri sayım + günde üç blok: kelime · gramer · beceri', anahtar('a-sprint', !!sp.acik)); })(),
    ].join('');
    sesSeciciDoldur();
    const saat = $('#a-saat'); if (saat && document.activeElement !== saat) saat.value = S.ayar4.saat || sikSaat();
    const sv = $('#a-surum');
    if (sv) sv.textContent = `Kod sürümü ${CODE_SURUM} · şema ${S.surum || 3}${S.goc4 ? ' · göç ' + zeitStr(S.goc4.zaman).slice(0, 10) : ''} · çekirdek ${typeof Kern === 'object' ? 'yüklü' : 'yok'}`;
    $('#a-kur').innerHTML = standalone() ? '✓ Uygulama olarak açık.' : iOS ? 'iPhone: Safari\'de Paylaş <b>⬆︎</b> → <b>Ana Ekrana Ekle</b>. Ana ekrandan açınca ilerlemen Safari temizliğinde silinmez.' : 'Android / Chrome: menü (⋮) → <b>Uygulamayı yükle</b> ya da <b>Ana ekrana ekle</b>.';
    // üniteler: kitapta sırası gelmeyen (@inaktiv) Kapitel buradan açılır; açık olan kapatılabilir
    const ua = $('#a-unite');
    if (ua) ua.innerHTML = UNITEN.length ? UNITEN.map(U => {
      const st = S.unite && S.unite[U.id], durum = uZu(U) || (st && st.uebernommen) ? 'bitti' : uOffen(U) ? 'açık' : 'kapalı';
      const n = U.items.length, bis = U.bis ? ` · ${esc(U.bis)}'e kadar` : '';
      return `<div class="oge"><span class="de">${esc(U.titel)}</span><span class="tr">${n} kelime${bis}${U.inaktiv && durum === 'kapalı' ? ' · kitapta sırası gelince aç' : ''}</span><span class="yan">${durum === 'bitti' ? '<span class="durum-pil sitzt">bitti</span>' : `<button class="btn mini" data-unite-ac="${U.id}" type="button">${durum === 'açık' ? 'Kapat' : 'Aç'}</button>`}</span></div>`;
    }).join('') : '<span class="soluk">Ünite yok.</span>';
  }
  // Almanca ses seçici: cihazdaki de-* sesler (yerel önce); boş = otomatik (yerel, doğal ses önce)
  function sesSeciciDoldur() {
    const el = $('#a-sesadi'); if (!el) return;
    const vs = almancaSesler().slice().sort((a, b) => (b.localService ? 1 : 0) - (a.localService ? 1 : 0) || a.name.localeCompare(b.name));
    const ad = S.einst.sesAdi || '';
    el.innerHTML = `<option value="">otomatik${vs.length ? '' : ' (ses listesi yükleniyor…)'}</option>` + vs.map(v => `<option value="${esc(v.name)}"${v.name === ad ? ' selected' : ''}>${esc(v.name)} · ${esc(v.lang)}${v.localService ? '' : ' · çevrimiçi'}</option>`).join('');
    if (ad && !vs.some(v => v.name === ad)) el.insertAdjacentHTML('beforeend', `<option value="${esc(ad)}" selected>${esc(ad)} (bu cihazda yok)</option>`);
  }
  const SES_ORNEK = 'Guten Morgen! Ich habe heute leider keine Zeit, weil ich zum Arzt gehen muss.';
  // ================= Uygulama kabuğu: Bugün ekranı, tur, seri, puan, efektler =================
  // Tur: kısa ve bitişi belli oturum (varsayılan 20 sayılan cevap ≈ 5 dk). Sonunda özet; "bir tur daha" ya da bitir.
  // Günlük hedef turlara bölünür (hedef / tur boyu). Seri: en az MIN_TAG cevaplı gün; kaçırılan gün dondurucuyla kapanır.
  // Tekrar birikmesi kullanıcıya sayı olarak gösterilmez: Bugün ekranı yalnız bugünkü işi söyler.
  const TUR_SECENEK = [5, 10, 12, 15, 20, 30];
  const turBoyu = () => TUR_SECENEK.includes(S.einst.tur) ? S.einst.tur : 12;
  const buTurBoyu = () => (session.tur && session.tur.boyu) || turBoyu();
  const sesAcik = () => S.einst.ses !== false;
  const titresimAcik = () => S.einst.titresim !== false;
  const SORU_MODI = new Set(['akis', 'blitz', 'paket', 'normal', 'verben', 'woerter', 'ndek', 'refl', 'thema', 'stark', 'zayif', 'aksam']);
  const ODAK = [
    ['artoyun', '⏱️', 'Artikel 60 sn', 'der / die / das oyunu · rekor'],
    ['blitz', '⚡', 'Hızlı tur', 'seçmeli anlam + der/die/das'],
    ['verben', '🔤', 'Fiiller', 'fiil yazma, cümle, çekim'],
    ['stark', '🌀', 'Düzensiz fiiller', 'Präteritum + Perfekt'],
    ['woerter', '✍️', 'Kelime yazma', 'Türkçeden Almancaya'],
    ['refl', '🔁', 'Dönüşlü fiiller', 'mich / mir / sich'],
    ['ndek', '🧩', 'n-Deklination', 'den Kollegen …'],
    ['thema', '🗂️', 'Konular', '17 B1 konusu'],
    ['paket', '📦', 'Paketler', 'sahne + kısa metin'],
    ['normal', '🎲', 'Karışık yazma', 'fiil + isim yazarak'],
    ['kalip', '💬', 'Kalıplar', 'fiillerin kullanımı'],
    ['lesen', '📖', 'Okuma', 'Goethe, DW, Klexikon'],
    ['gram', '📐', 'Gramer', 'B1 kuralları + alıştırma'],
    ['pruefung', '🎓', 'Prüfung', 'Goethe B1 provası: Lesen, Schreiben, Hören'],
  ];
  // ---- puan (XP) ----
  function xpEkle(n) {
    if (!n) return;
    const d = heute();
    d.xp = (d.xp || 0) + n;
    tageTuret(tag());   // S.xpToplam = Σ tage.xp (türetilir)
    if (session.tur) session.tur.xp += n;
    xpUc(n);
  }
  const XP_TYP = { art: 1, erk: 1, bed: 1, wort: 2, prod: 2, abr: 2, frm: 2, refl: 2, ndek: 2, stamm: 3, satz: 3, nsatz: 3, pak: 3, gramTur: 3, ayir: 1 };
  const xpFuer = (q, urteil) => {
    const w = q && q.typ ? (q.bicim === 'artOb' ? 2 : XP_TYP[q.typ] || 2) : 3;   // artOb yazarak: yazma puanı
    return w * (urteil === 'richtig' ? 5 : urteil === 'fast' ? 3 : 1) * (session.donusBonus ? 2 : 1);
  };
  // ---- seri ----
  // gün / seri (SPEC §6): sayılan cevaplar + yan bölümlerin bitmiş işleri cevap eşdeğeriyle
  // (okuma, fiil metni, ünite metni, Prüfung, yazma: 10 · eski günlerdeki konuşma bölümü: 3)
  const ISLER_AGIRLIK = { lesen: 10, fiilmetin: 10, unite: 10, pruefung: 10, yazma: 10, sprechen: 3 };
  function gunEs(d) {
    if (!d) return 0;
    const md = d.modi || {};
    return (d.n || 0) + Object.keys(ISLER_AGIRLIK).reduce((a, m) => a + ISLER_AGIRLIK[m] * ((md[m] && md[m].n) || 0), 0);
  }
  const gunAktif = k => { if (k === tag() && S.tageC && S.tageC[k]) tageTuret(k); return gunEs(S.tage[k]) >= MIN_TAG; };
  // geçmiş günlerdeki en uzun seri (rekor sıfırdan başlamasın)
  function enUzunSeri() {
    const gunler = Object.keys(S.tage).filter(gunAktif).sort();
    let enIyi = 0, n = 0, onceki = null;
    gunler.forEach(d => { n = onceki && Math.round((new Date(d) - new Date(onceki)) / DAY) === 1 ? n + 1 : 1; enIyi = Math.max(enIyi, n); onceki = d; });
    return enIyi;
  }
  const seriDurum = () => {
    if (!S.seri) S.seri = { frz: 1, donmus: {}, rekor: 0 };
    if (!S.seri.rekorGoc) { S.seri.rekor = Math.max(S.seri.rekor || 0, enUzunSeri()); S.seri.rekorGoc = true; }
    return S.seri;
  };
  // 18.12 (Tuna: "Almanya'ya gideceğim … serim bitsin istemiyorum"): izinli günler (daten/seri_izin.js, Claude elle yazar) dondurulmuş
  // gün gibidir: seriye sayılmaz, seriyi bozmaz, dondurucu harcamaz
  const izinli = d => !!(window.SERI_IZIN && window.SERI_IZIN[d]);
  function seriSay() {
    const sr = seriDurum(), t = now();
    let n = 0;
    for (let i = 0; i < 3650; i++) {
      const d = tag(t - i * DAY);
      if (gunAktif(d)) n++;
      else if (sr.donmus[d] || izinli(d)) continue;
      else if (i === 0) continue;   // bugün henüz çalışılmadı: seri dünden sayılır
      else break;
    }
    return n;
  }
  // açılışta: dünden geriye kaçırılan günler dondurucuyla kapanır (yetmezse seri sıfırlanır, dondurucu harcanmaz)
  function seriBakim() {
    const sr = seriDurum(), t = now();
    if (!Object.keys(S.tage).some(gunAktif)) return;
    const bos = [];
    for (let i = 1; i < 400; i++) { const d = tag(t - i * DAY); if (gunAktif(d) || sr.donmus[d] || izinli(d)) break; bos.push(d); }
    if (!bos.length) return;
    if (bos.length > (sr.frz || 0)) {
      const once = tag(t - (bos.length + 1) * DAY);
      if (bos.length === 1 && (gunAktif(once) || sr.donmus[once] || izinli(once))) sr.onarim = { gun: bos[0], bis: tag() };
      return;
    }
    bos.forEach(d => { sr.donmus[d] = true; });
    sr.frz -= bos.length;
    session.donduruldu = bos.length;
    save();
  }
  // gün içi sayaç arttı: gün kurtarıldı mı, seri onarıldı mı
  // d: bugünün toplamı (bütün cihazlar); MIN_TAG toplam üzerinden
  function gunSayac(d) {
    d = d || bugun();
    if (d.n === MIN_TAG) seriGunTamam();
    const sr = seriDurum();
    if (sr.onarim && sr.onarim.bis === tag() && d.n >= 2 * MIN_TAG) {
      sr.donmus[sr.onarim.gun] = true; delete sr.onarim;
      toast(`🔧 Seri onarıldı: ${seriSay()} gün!`, 3000); ton('seri');
    }
  }
  // gün seriye sayıldı (MIN_TAG. cevap): rekor, her 7 günde bir dondurucu (en çok 2)
  function seriGunTamam() {
    const sr = seriDurum(), n = seriSay();
    sr.rekor = Math.max(sr.rekor || 0, n);
    if (n > 0 && n % 7 === 0 && sr.kazanc !== tag()) { sr.frz = Math.min(2, (sr.frz || 0) + 1); sr.kazanc = tag(); session.dondurucuKazandi = true; }
    if (session.tur) session.tur.seriYeni = n;
    ton('seri'); titret([20, 60, 20]);
  }
  // ---- tur ----
  function turBaslat() {
    const fx = $('#fx'); if (fx) fx.replaceChildren();
    kart.classList.remove('fx-dogru', 'fx-fast', 'fx-yanlis', 'cevaplandi');
    const hedefOnce = bugun().n >= gunHedef();
    // hedeften sonraki tur bonus: kota +2 (günde en çok +4, Kern.kota)
    if (hedefOnce && SORU_MODI.has(session.modus) && session.modus !== 'aksam') gs4().bonus = (gs4().bonus || 0) + 1;   // akşam turu yeni getirmez
    session.tur = { n: 0, richtig: 0, fast: 0, falsch: 0, xp: 0, start: now(), w: {}, neu: [], seviye: [], takilan: [], tekrar: 0, tekrarOk: 0, hedefOnce, seriOnce: gunAktif(tag()) };
    // Kern.sec oturumu: 3+ gün aradan sonraki ilk turda yeni yok (dönüş turu)
    session.ot = { adim: 0, boy: turBoyu(), kuyruk: [], gecmis: [], tanitSira: [], partiIds: [], donus: Kern.donusMu(S, now()), bas: now() };   // bas: bu turda tanıtılan bu turda sorulmaz (Kern.ilkBekleyen)
    otRender();
  }
  // tur içinde görülen kelime: en kötü sonucu tutulur (özet: güçlenenler / tekrar gelecekler)
  function turKelime(id, g) {
    const tu = session.tur; if (!tu || !id) return;
    tu.w[id] = tu.w[id] == null ? g : Math.min(tu.w[id], g);
  }
  // tur boyu dolunca biter (5.12: yanlışın aynı turda yeniden sorulması kalktı; eski "en çok 3 cevap uzatma" da)
  function turBitti() {
    const tu = session.tur;
    if (!tu || !SORU_MODI.has(session.modus)) return false;
    return tu.n >= buTurBoyu();
  }
  function otRender() {
    const tu = session.tur, b = buTurBoyu(), n = tu ? Math.min(tu.n, b) : 0;
    const d = $('#ot-dolu'); if (!d) return;
    d.style.width = (n / b * 100) + '%';
    $('#ot-sayi').textContent = SORU_MODI.has(session.modus) ? `${n}/${b}` : '';
    $('#ot-cubuk').hidden = !SORU_MODI.has(session.modus);
    $('#ot-cubuk').setAttribute('aria-valuenow', n); $('#ot-cubuk').setAttribute('aria-valuemax', b);
    $('#ot-mod').textContent = session.modus === 'akis' ? '' : (MODI[session.modus] || {}).ad || '';
    $('#ses-btn').innerHTML = sesAcik() ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 010 6M18 6.5a7.5 7.5 0 010 11"/></svg>' : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M16 9.5l5 5M21 9.5l-5 5"/></svg>';
  }
  // günlük hedef (tur) ve bugün yapılan tur
  const turHedefi = () => turHedefGun();   // bugünün hedefi (pazartesi 1); Ayarlar'daki seçim turHedefAyar
  const turYapildi = () => Math.floor(bugun().n / turBoyu());
  // log'daki en sık çalışma saati (çeyreğe yuvarlı): hatırlatıcı önerisi
  function sikSaat() {
    const say = {};
    S.log.forEach(e => { const m = /\d{4}-\d\d-\d\d (\d\d):(\d\d)/.exec(e.zeit || ''); if (m) { const k = m[1] + ':' + String(Math.floor(+m[2] / 15) * 15).padStart(2, '0'); say[k] = (say[k] || 0) + 1; } });
    const en = Object.entries(say).sort((a, b) => b[1] - a[1])[0];
    return en ? en[0] : '19:00';
  }
  // tur sonu ilerleme kutuları (E10): bu turda ipucusuz bildiğin (0 ise gizli) · bu hafta oturan (net; Bugün'deki şeritle aynı) ·
  // önemli 1000'den bildiğin (Kern.ilerleme; Bugün'deki şeritle aynı)
  function ilerlemeIstat(ipN) {
    const otu = haftaOturanNet(), onB = onemliBin();
    const h = [ipN ? `<div><b id="ts-ipucsuz">${ipN}</b><span>bu turda ipucusuz</span></div>` : '',
      `<div title="${esc(oturanBaslik(otu))}"><b id="ts-oturan">${oturanMetin(otu)}</b><span>bu hafta oturan</span></div>`,
      onB ? `<div><b id="ts-onemli">${onB.x}/${onB.n}</b><span>önemli kelime</span></div>` : ''].filter(Boolean);
    return `<div class="ts-istat ts-ilerleme" style="grid-template-columns:repeat(${h.length},1fr)">${h.join('')}</div>`;
  }
  function turSonuRender(sebep, teklif) {
    clearTimers();
    kart.classList.remove('fx-dogru', 'fx-fast', 'fx-yanlis', 'cevaplandi', 'duzen');
    const tu = session.tur || { n: 0, richtig: 0, fast: 0, falsch: 0, xp: 0, start: now(), w: {}, neu: [], seviye: [], takilan: [], tekrar: 0, tekrarOk: 0 };
    tu.bitti = true;
    const dk = Math.max(1, Math.round((now() - tu.start) / 60000));
    // doğruluk yalnız tekrarlardan (yeni kelimenin ilk hatırlaması sayılmaz); tekrar yoksa "–"
    // tekrar sorusu yoksa (paket turu) bütün cevaplardan
    const oran = tu.tekrar ? Math.round(tu.tekrarOk / tu.tekrar * 100) : tu.n ? Math.round(((tu.richtig || 0) + 0.5 * (tu.fast || 0)) / tu.n * 100) : null;
    const yeniIds = [...new Set(tu.neu || [])], bildiIds = [...new Set(tu.bildi || [])], seviye = [...new Set(tu.seviye || [])], takilan = [...new Set(tu.takilan || [])], ipucsuz = [...new Set(tu.ipucsuz || [])];
    const zor = Object.keys(tu.w).filter(id => tu.w[id] <= 1 && !takilan.includes(id) && !yeniIds.includes(id));   // ön testte bilinmeyip tanıtılan kelime yalnız "tanıştıkların"da
    const d = bugun(), z = ziel('akis'), turHedef = turHedefi(), turYapilan = Math.min(turHedef, turYapildi());
    const hedefYeni = !tu.hedefOnce && d.n >= z, seriYeni = !tu.seriOnce && gunAktif(tag());
    const seri = seriSay();
    const grup = (et, ids, cls) => ids.length ? `<div class="ts-grup"><div class="ts-et">${et}</div><div class="ts-chips">${ids.slice(0, 6).map(id => `<span class="ts-chip ${cls}" data-id="${esc(id)}">${deItemHTML(id)}</span>`).join('')}${ids.length > 6 ? `<span class="soluk">+${ids.length - 6}</span>` : ''}</div></div>` : '';
    const o = oran == null ? 60 : oran;
    const aksamTur = session.modus === 'aksam';
    const gr = tu.gram;   // turdaki gramer soruları (ayrı sayım; cevap sayısına dahil)
    const baslik = aksamTur ? (sebep === 'leer' ? 'Akşam tekrarı tamam 🌙' : 'Akşam turu tamam 🌙') : sebep === 'leer' ? 'Şimdilik bu kadar' : o >= 85 ? 'Harika tur!' : o >= 60 ? 'Tur tamam' : 'Tur tamam, zor bir turdu';
    const aksamKalan = aksamTur && sebep !== 'leer' ? aksamDurum().adaylar.filter(x => !(tu.w[x.id] != null)).length : 0;
    // tur içinde biriken notlar (tost yerine)
    const notlar = toastKuyruk.splice(0);
    // ilk turdan sonra bir kez: hatırlatıcı önerisi (+ Android'de kurulum kartı yalnız bu anda)
    const gs = S.ayar4.gosterildi = S.ayar4.gosterildi || {};
    let hatirlat = '';
    if (sebep !== 'leer' && tu.n && !gs.hatirlat) {
      gs.hatirlat = tag(); session.hatirlatSaat = sikSaat();
      hatirlat = `<div class="ts-hatirlat" id="ts-hatirlat"><b>Yarın ${saatEk(session.hatirlatSaat, 'da')} hatırlatayım mı?</b><span class="soluk">En çok bu saatte çalışıyorsun. Takvimine her gün 10 dakikalık bir etkinlik eklenir.</span>
        <div class="sira" style="margin:0"><button class="btn" data-act="hatirlat-evet" type="button">Google Takvim'e ekle</button><button class="btn mini" data-act="hatirlat-hayir" type="button">Gerek yok</button></div>
        ${kurPrompt && !standalone() ? '<div class="sira" style="margin:0"><button class="btn" data-act="kur" type="button">📲 Ana ekrana ekle</button><span class="soluk">tam ekran, internetsiz de çalışır</span></div>' : ''}</div>`;
    }
    kart.innerHTML = `<div class="tur-sonu">
      <div class="ts-rozet ${o >= 85 && sebep !== 'leer' ? 'altin' : ''}" aria-hidden="true">${sebep === 'leer' ? '☕' : o >= 85 ? '🏆' : o >= 60 ? '💪' : '🌱'}</div>
      <div class="ts-baslik">${baslik}</div>
      ${hatirlat}
      ${aksamTur ? `<div class="soluk">${sebep === 'leer' ? 'Sabah öğrendiklerini bir kez daha hatırladın; uykuda yerine oturur.' : aksamKalan ? `${aksamKalan} kelime daha var: istersen bir tur daha, istersen yarın.` : 'Sabah öğrendiklerini bir kez daha hatırladın. Yarın sabah görüşürüz.'}</div>`
        : sebep === 'leer' ? `<div class="soluk">Şu an sırası gelen tekrar yok.${teklif ? ' İstersen 3 yeni kelime daha öğren.' : ' Yarın yenileri gelir.'}${ilkBilgi()}</div>` : ''}
      <div class="ts-istat" style="grid-template-columns:repeat(3,1fr)">
        <div><b>${tu.n}</b><span>cevap</span></div>
        <div><b id="ts-dogruluk">${oran == null ? '–' : '%' + oran}</b><span>doğruluk</span></div>
        <div><b>${dk}</b><span>dakika</span></div>
      </div>
      ${sebep === 'leer' && !tu.n ? '' : ilerlemeIstat(ipucsuz.length)}
      ${gr && gr.n ? `<div class="ts-grup"><div class="ts-et">gramer · ${gr.n} soru</div><div class="soluk">${gr.richtig} doğru${gr.fast ? ` · ${gr.fast} küçük hata` : ''}${gr.falsch ? ` · ${gr.falsch} yanlış (yakında tekrar)` : ''}</div></div>` : ''}
      ${grup(`seviye atlayanlar · ${seviye.length}`, seviye, 'altin')}
      ${grup(`tanıştıkların · ilk sorusu ${S.einst.ilkSoru === 'yarin' ? 'yarın' : 'sonraki turda (en az 3 dk sonra; yoksa yarın)'}`, yeniIds, 'yeni')}
      ${grup(`zaten biliyordun · ${bildiIds.length} (hakkından düşmedi)`, bildiIds, 'iyi')}
      ${grup('yarın tekrar', zor, 'kehribar')}
      ${grup('takılanlar 🪝 (Claude kanca yazacak)', takilan, 'kehribar')}
      <div class="ts-seri${seriYeni ? ' yeni' : ''}">🔥 <b>${seri} gün</b>${seriYeni ? ' · bugün seriye sayıldı' : ''} · ${hedefYeni || d.n >= z ? `${turHedef}/${turHedef} tur ✓` : `${turYapilan}/${turHedef} tur`}${session.dondurucuKazandi ? ' · ❄️ bir seri dondurucu kazandın' : ''}</div>
      ${hedefYeni ? `<div class="ts-hedef ok">✓ Günlük hedef tamam. ${bonusYeni() > 0 ? 'Bundan sonraki turlar bonus: yeni kelime getirir.' : 'Bundan sonraki turlar bonus: tekrar (bugünkü yeni kelime kotası doldu).'}</div>` : ''}
      ${notlar.length ? `<div class="ts-notlar">${notlar.map(m => `<div>${m}</div>`).join('')}</div>` : ''}
      <div class="ts-btns">
        ${teklif ? '<button class="btn ana buyuk" data-act="ek-yeni" type="button">+3 yeni kelime <kbd>Enter</kbd></button>' : sebep === 'leer' || (aksamTur && !aksamKalan) ? '' : `<button class="btn ana buyuk" data-act="tur-devam" type="button">Bir tur daha <kbd>Enter</kbd></button>`}
        <button class="btn buyuk" data-git="ana" type="button">${sebep === 'leer' ? 'Ana sayfa' : 'Bitir'}</button>
      </div></div>`;
    aktuell = { typ: 'turSonu', sebep, teklif };
    $('#durum-satiri').innerHTML = '';
    $('#hinweis').hidden = true;
    tastatur();
    otRender();
    session.dondurucuKazandi = false;
    if (session.donusBonus && tu.n) session.donusBonus = false;
    if (sebep !== 'leer') { ton('tur'); if (hedefYeni) konfeti(); }
    if (tu.n) logEintrag({ modus: 'tur', id: session.modus, item: MODI[session.modus] ? MODI[session.modus].ad : '', frage: '', antwort: '', ergebnis: sebep === 'leer' ? 'leer' : 'bitti', loesung: '',
      notiz: `cevap:${tu.n} | doğru:${tu.richtig} | küçük:${tu.fast} | yanlış:${tu.falsch} | puan:${tu.xp} | dk:${dk} | yeni:${yeniIds.length} | seviye+:${seviye.length} | tekrar:${tu.tekrar || 0} | ipucusuz:${ipucsuz.length}${gr && gr.n ? ` | gram:${gr.richtig}/${gr.n}` : ''}${bildiIds.length ? ` | bildi:${bildiIds.length}` : ''}` });
    save();
  }
  // ---- efektler: ses, titreşim, kart rengi, uçan puan, konfeti ----
  let _ac = null;
  const SESLER = {
    dogru: [[880, .11, 0, 'sine', .09], [1318.5, .16, .07, 'sine', .08]],
    fast: [[740, .14, 0, 'sine', .08]],
    yanlis: [[233, .16, 0, 'triangle', .1], [196, .2, .1, 'triangle', .08]],
    tur: [[523.25, .12, 0, 'sine', .08], [659.25, .12, .1, 'sine', .08], [783.99, .12, .2, 'sine', .08], [1046.5, .32, .3, 'sine', .09]],
    seri: [[587.33, .1, 0, 'sine', .08], [880, .22, .09, 'sine', .09]],
    tik: [[1046.5, .06, 0, 'sine', .05]],
    seviye: [[659.25, .09, 0, 'triangle', .07], [987.77, .09, .08, 'triangle', .07], [1318.5, .2, .16, 'sine', .08]],
  };
  function ton(ad) {
    if (!sesAcik() || !SESLER[ad]) return;
    try {
      _ac = _ac || new (window.AudioContext || window.webkitAudioContext)();
      if (_ac.state === 'suspended') _ac.resume();
      const t0 = _ac.currentTime + .01;
      SESLER[ad].forEach(([f, d, st, typ, vol]) => {
        const o = _ac.createOscillator(), g = _ac.createGain();
        o.type = typ; o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, t0 + st);
        g.gain.exponentialRampToValueAtTime(vol, t0 + st + .015);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + st + d);
        o.connect(g); g.connect(_ac.destination);
        o.start(t0 + st); o.stop(t0 + st + d + .05);
      });
    } catch (e) { /* ses yok */ }
  }
  const titret = p => { try { if (titresimAcik() && navigator.vibrate) navigator.vibrate(p); } catch (e) { /* yok */ } };
  const azHareket = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const SES_TYP = new Set(['erk', 'bed', 'art', 'wort', 'prod', 'abr']);
  function komboSay(urteil) {
    session.kombo = urteil === 'richtig' ? (session.kombo || 0) + 1 : 0;
    const k = session.kombo;
    if (k === 3 || k === 5 || k === 10 || (k > 10 && k % 10 === 0)) { const el = $('#ot-sayi'); if (el && !azHareket()) { const r = el.getBoundingClientRect(), d = document.createElement('div'); d.className = 'kombo'; d.textContent = `🔥 ${k} üst üste`; d.style.left = (r.left - 52) + 'px'; d.style.top = (r.top - 2) + 'px'; $('#fx').appendChild(d); setTimeout(() => d.remove(), 1500); } if (session.tur) session.tur.enIyiKombo = Math.max(session.tur.enIyiKombo || 0, k); }
  }
  function fxCevap(urteil) {
    komboSay(urteil);
    ton(urteil === 'richtig' ? 'dogru' : urteil === 'fast' ? 'fast' : 'yanlis');
    const q = aktuell;
    if (sesAcik() && S.einst.otoSes !== false && q && q.id && !q.sesCaldi && SES_TYP.has(q.typ) && kind(q.id) !== 'p') setTimeout(() => { if (aktuell === q) sprich(label(q.id).replace('sich(D)', 'sich')); }, 150);
    titret(urteil === 'falsch' ? [12, 50, 12] : 10);
    kart.classList.remove('fx-dogru', 'fx-fast', 'fx-yanlis'); void kart.offsetWidth;
    kart.classList.add(urteil === 'richtig' ? 'fx-dogru' : urteil === 'fast' ? 'fx-fast' : 'fx-yanlis', 'cevaplandi');
  }
  function xpUc(n) {
    const hedef = $('#ot-sayi'); if (!hedef || $('#v-calis').hidden || azHareket()) return;
    const r = hedef.getBoundingClientRect(), el = document.createElement('div');
    el.className = 'xp-uc'; el.textContent = '+' + n;
    el.style.left = (r.left + r.width / 2) + 'px'; el.style.top = (r.bottom + 4) + 'px';
    $('#fx').appendChild(el);
    setTimeout(() => el.remove(), 1100);
  }
  function konfeti() {
    if (azHareket()) return;
    const c = document.createElement('canvas'), W = innerWidth, H = innerHeight, dpr = Math.min(2, devicePixelRatio || 1);
    c.width = W * dpr; c.height = H * dpr; c.className = 'konfeti';
    $('#fx').appendChild(c);
    const x = c.getContext('2d'); x.scale(dpr, dpr);
    const renk = ['#5b8ff0', '#ec5f55', '#3cc287', '#f5c542', '#a77bf3'];
    const P = Array.from({ length: 120 }, () => ({ x: Math.random() * W, y: -10 - Math.random() * H * .3, vx: (Math.random() - .5) * 3, vy: Math.random() * 2 + 1, r: Math.random() * 6 + 3, c: renk[Math.floor(Math.random() * renk.length)], a: Math.random() * 6, va: (Math.random() - .5) * .35 }));
    const t0 = performance.now();
    (function kare(t) {
      const dt = t - t0; x.clearRect(0, 0, W, H);
      if (!c.isConnected) return;
      P.forEach(p => { p.vy += .12; p.vx *= .99; p.x += p.vx; p.y += p.vy; p.a += p.va; x.save(); x.translate(p.x, p.y); x.rotate(p.a); x.globalAlpha = Math.max(0, 1 - dt / 2400); x.fillStyle = p.c; x.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2); x.restore(); });
      if (dt < 2400) requestAnimationFrame(kare); else c.remove();
    })(t0);
  }
  function toast(msg, ms) {
    const el = $('#toast'); if (!el) return;
    if (calisAcik()) {
      if (turIcinde()) { toastKuyruk.push(msg); return; }
      flash(String(msg).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()); return;
    }
    el.innerHTML = msg; el.hidden = false; el.classList.add('acik');
    clearTimeout(toast._t); toast._t = setTimeout(() => { el.classList.remove('acik'); setTimeout(() => { el.hidden = true; }, 250); }, ms || 2600);
  }
  // ---- Bugün ekranı ----
  const standalone = () => (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
  const iOS = /iphone|ipad|ipod/i.test(navigator.userAgent || '');
  let kurPrompt = null;
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); kurPrompt = e; if (!$('#v-ana').hidden) renderAna(); });
  // dilimli halka: x/3 tur (sürmekte olan tur dilimi kısmen dolu)
  function halka3(yapilan, hedef, kismi, ic) {
    const r = 46, c = 54, N = Math.max(1, hedef), bosluk = N > 1 ? 16 : 0, dil = 360 / N;
    const nokta = a => { const x = (a - 90) * Math.PI / 180; return [(c + r * Math.cos(x)).toFixed(2), (c + r * Math.sin(x)).toFixed(2)]; };
    const yay = (a0, a1) => { if (a1 - a0 >= 359.9) a1 = a0 + 359.9; const [x0, y0] = nokta(a0), [x1, y1] = nokta(a1); return `M${x0} ${y0}A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1} ${y1}`; };
    let p = '';
    for (let i = 0; i < N; i++) {
      const a0 = i * dil + bosluk / 2, a1 = (i + 1) * dil - bosluk / 2;
      p += `<path class="iz" d="${yay(a0, a1)}"/>`;
      const f = i < yapilan ? 1 : i === yapilan ? Math.max(0, Math.min(1, kismi)) : 0;
      if (f > 0.02) p += `<path class="dolu" d="${yay(a0, a0 + (a1 - a0) * f)}"/>`;
    }
    return `<svg class="halka halka3${yapilan >= N ? ' tamam' : ''}" viewBox="0 0 108 108" aria-hidden="true">${p}</svg><div class="halka-ic">${ic}</div>`;
  }
  const selam = () => { const h = new Date(now()).getHours(); return h < 5 ? 'İyi geceler' : h < 11 ? 'Günaydın' : h < 17 ? 'İyi günler' : h < 22 ? 'İyi akşamlar' : 'İyi geceler'; };
  // Bugün'deki bilgi mesajları birikir, birbirini ezmez (hoş geldin, dondurucu, ünite kapandı …)
  function mesajEkle(m) { session.mesajlar = session.mesajlar || []; if (!session.mesajlar.includes(m)) session.mesajlar.push(m); }
  // toparlanma tahmini (Kern.tahmin): günde n tur ile birikmenin bir günlük işe indiği gün; saatlik önbellek
  // bitiş çizgisi her tur sayısında aynı: bugünkü günlük hedefin 0,75'i (3 tur ile 4 tur aynı ölçüyle karşılaştırılır)
  function tahminGun(n) {
    const esik = 0.75 * gunHedef();
    const k = n + '|' + esik + '|' + Math.floor(now() / 3600000) + '|' + Object.keys(S.items).length, o = session.tahmin = session.tahmin || {};
    if (!(k in o)) { try { o[k] = Kern.tahmin(durum4(), n * turBoyu(), now(), esik); } catch (e) { o[k] = null; } }
    return o[k];
  }
  const gunMetni = g => g == null ? '3 haftadan uzun' : g <= 1 ? '~1 gün' : `~${g} gün`;
  // toparlanma cümlesi (Bugün satırı ve güven kartı aynı değerden): n tur ile süre, 4. tur daha kısaysa onu da söyler; 3 haftayı aşan süre yazılmaz
  function toparlanmaMetni(n) {
    const g = tahminGun(n), g4 = n < 4 ? tahminGun(4) : null;
    const hizlanir = g4 != null && (g == null || g4 < g);
    if (g == null) {
      // bu tempoda 3 haftada toparlanmıyor: dürüst söyle, bir tur fazlası ne kadar sürede toparlar
      const g1 = tahminGun(n + 1);
      if (hizlanir) return `bu tempoda birikme büyüyor · 4. tur ${gunMetni(g4)}de toparlar`;
      return g1 != null ? `bu tempoda birikme büyüyor · ${n + 1}. tur ${gunMetni(g1)}de toparlar` : 'bu tempoda birikme büyüyor · tur eklemek eritir';
    }
    return `bu hızla ${gunMetni(g)}${hizlanir ? ` · 4. tur ${gunMetni(g4)}e indirir` : ''}`;
  }
  const dkOnce = t => { const d = Math.round((now() - t) / 60000); return d < 1 ? 'az önce' : d < 60 ? `${d} dk önce` : d < 1440 ? `${Math.round(d / 60)} saat önce` : `${Math.round(d / 1440)} gün önce`; };
  // bu hafta seviye atlayan kelime (tur satırlarındaki seviye+)
  const haftaSeviye = () => { const sinir = zeitStr(now() - 7 * DAY); return S.log.filter(e => e.modus === 'tur' && e.zeit >= sinir).reduce((a, e) => a + (+(/seviye\+:(\d+)/.exec(e.notiz || '') || [])[1] || 0), 0); };
  // ---------- günün özeti: "Bugün ne yaptın" (Bugün kartı) ve son 14 gün (İlerleme) ----------
  const MODUS_AD = m => (MODI[m] && MODI[m].ad) || m;
  const YAZ_MODUS = new Set(['wort', 'prod', 'abr', 'satz', 'nsatz', 'luecke', 'stamm', 'frm', 'paket']);
  // aktif süre (sn, 6.11): günün log satırları arasındaki boşlukların toplamı; 3 dk'dan uzun ara sayılmaz (mola),
  // aradan sonraki ilk satırda yalnız sorunun kendi süresi (sek, ≤ 60). Gramer, okuma, Cümle atölyesi de sayılır (yalnız bu cihazın log'u).
  const AKTIF_ARA = 180;
  function aktifSn(k) {
    const ts = S.log.filter(e => logGun(e) === k).map(e => ({ t: Date.parse(e.zeit.replace(' ', 'T')), s: +((/sek:(\d+)/.exec(e.notiz || '') || [])[1] || 0) })).filter(x => !isNaN(x.t)).sort((a, b) => a.t - b.t);
    return ts.reduce((top, x, i) => { const ara = i ? (x.t - ts[i - 1].t) / 1000 : Infinity; return top + (ara <= AKTIF_ARA ? ara : Math.min(60, x.s || 5)); }, 0);
  }
  const DK_HEDEF = 20;
  const dkHedef = () => Math.max(5, +(S.ayar4 && S.ayar4.dkHedef) || DK_HEDEF);
  // Bugün: "bugün X dk" + hedef çizgisi (tur halkasının yanında; cevap hedefi halkada)
  function dkSatiri() {
    const dk = Math.round(aktifSn(tag()) / 60), h = dkHedef(), ok = dk >= h;
    return `<div class="dk-satir${ok ? ' ok' : ''}" title="Aktif çalışma süresi: cevaplar arası 3 dakikadan uzun aralar sayılmaz"><span>bugün <b>${dk} dk</b></span><span class="dk-cubuk"><span style="width:${Math.min(100, Math.round(dk / h * 100))}%"></span></span><span>${ok ? '✓ ' : ''}${h} dk</span></div>`;
  }
  // pazartesi notu (Bugün): pazartesi 1 tur yeter; pazar akşamı hatırlatma. Seri onarımı varken (2 tur) gösterilmez.
  function pazartesiNotu(tamam) {
    const d = new Date(now()), sr = seriDurum();
    if (sr.onarim && sr.onarim.bis === tag()) return '';
    if (pazartesi() && !tamam) return `<div class="ana-bilgi pazartesi">Pazartesi: bugün <b>1 tur</b> yeter. Seri sayılır, vadesi gelenler işlenir; istersen devam edersin.</div>`;
    if (d.getDay() === 0 && d.getHours() >= 17 && tamam) return `<div class="ana-bilgi pazartesi">Yarın pazartesi: <b>1 tur</b> yeter. Seriyi pazartesi koparma.</div>`;
    return '';
  }
  function gunOzeti(k) {
    const d = S.tage[k] || GUN0(), rows = S.log.filter(e => logGun(e) === k);
    const sayi = (re, e) => +((re.exec(e.notiz || '') || [0, 0])[1]);
    const yeni = rows.filter(e => e.modus === 'yeni' && e.ergebnis === 'neu').map(e => e.item || e.id);
    // aynı öğe + aynı cevap (ilk cevap ve turdaki yeniden sorusu) bir kez, yanında ×N (8.11)
    const yanlis = [], yGor = new Map();
    rows.filter(e => e.ergebnis === 'falsch' && YAZ_MODUS.has(e.modus) && !/\| (ikinci|parti)/.test(e.notiz || '')).forEach(e => {
      const item = e.item || e.id, anahtar = String(item) + '|' + String(e.antwort || '').trim().toLowerCase();
      const x = yGor.get(anahtar);
      if (x) { x.kez++; return; }
      const y = { item, antwort: e.antwort, loesung: e.loesung, kez: 1 };
      yGor.set(anahtar, y); yanlis.push(y);
    });
    const secYanlis = rows.filter(e => e.ergebnis === 'falsch' && ['erk', 'bed', 'art'].includes(e.modus)).length;
    const turlar = rows.filter(e => e.modus === 'tur');
    const dk = Math.round(aktifSn(k) / 60) || turlar.reduce((s, e) => s + sayi(/dk:(\d+)/, e), 0), seviye = turlar.reduce((s, e) => s + sayi(/seviye\+:(\d+)/, e), 0);
    const bolum = Object.entries(d.modi || {}).filter(([, x]) => x && x.n > 0).map(([m, x]) => `${MODUS_AD(m)} ${x.n}`);
    const ek = [['lesen', 'okuma'], ['gram', 'gramer'], ['text', 'yazma'], ['sprechen', 'konuşma'], ['pruefung', 'prüfung'], ['fiilmetin', 'fiil metni']]
      .map(([m, ad]) => { const n = rows.filter(e => e.modus === m && !(m === 'lesen' && e.ergebnis !== 'gelesen')).length; return n && !(d.modi && d.modi[m] && d.modi[m].n) ? `${ad} ${n}` : ''; }).filter(Boolean);
    const n = d.n || 0;
    // yeni kelime sayısı: log bu cihazınsa log'dan, değilse (başka cihazda çalışıldı) gün sayacından (tage neuV + neuN; 8.11)
    const yeniSay = Math.max(yeni.length, (d.neuV || 0) + (d.neuN || 0));
    return { n, dogru: n ? Math.round(((d.richtig || 0) + 0.5 * (d.fast || 0)) / n * 100) : 0, xp: d.xp || 0, yeni, yeniSay, yanlis, secYanlis, dk, seviye, bolum: bolum.concat(ek), var: !!(n || yeni.length || ek.length) };
  }
  function bugunKarti() {
    const oz = gunOzeti(tag()); if (!oz.var) return '';
    const kutu = (v, ad, sinif) => `<div class="bk-kutu${sinif ? ' ' + sinif : ''}"><b>${v}</b><span>${ad}</span></div>`;
    const toplamYanlis = oz.yanlis.length + oz.secYanlis;
    const kutular = [kutu(oz.n, 'cevap'), kutu('%' + oz.dogru, 'doğru', oz.dogru >= 80 ? 'iyi' : oz.dogru < 60 ? 'zayif' : ''), kutu('+' + oz.xp, 'puan'),
      kutu(oz.dk || '–', 'dakika'), kutu(oz.yeniSay, 'yeni kelime'), kutu(oz.seviye, 'seviye ↑')].join('');
    const yanlisSatir = y => `<div class="bk-y"><b>${esc(y.item)}</b><span><s>${esc(y.antwort || '—')}</s> → ${esc(y.loesung || '')}${y.kez > 1 ? ` <span class="soluk">×${y.kez}</span>` : ''}</span></div>`;
    return `<div class="ana-kart bugun-kart">
      <div class="bk-baslik"><h3>Bugün ne yaptın</h3>${oz.bolum.length ? `<span class="soluk">${esc(oz.bolum.join(' · '))}</span>` : ''}</div>
      <div class="bk-kutular">${kutular}</div>
      ${oz.yeni.length ? `<div class="bk-bolum"><div class="bk-b">Yeni kelimeler</div><div class="bk-cipler">${oz.yeni.map(x => `<span class="chip">${esc(x)}</span>`).join('')}</div></div>` : ''}
      ${toplamYanlis ? `<div class="bk-bolum"><div class="bk-b">Yanlışlar <span class="soluk">${oz.yanlis.length ? `${oz.yanlis.length} yazarak` : ''}${oz.yanlis.length && oz.secYanlis ? ' · ' : ''}${oz.secYanlis ? `${oz.secYanlis} seçmeli` : ''}</span></div>
        ${oz.yanlis.length ? `<div class="bk-yanlis">${oz.yanlis.slice(0, 5).map(yanlisSatir).join('')}</div>` : ''}
        ${oz.yanlis.length > 5 || oz.secYanlis ? `<button class="btn mini" data-act-ana="gecmis" type="button">Hepsi · Geçmiş</button>` : ''}</div>` : ''}
    </div>`;
  }
  // İlerleme: son 14 günün satırları (yalnız etkinlik olan günler)
  function gunSatirlari(gun) {
    const t = now(), GUN_AD = ['Pz', 'Pt', 'Sa', 'Ça', 'Pe', 'Cu', 'Ct'], out = [];
    for (let i = 0; i < gun; i++) {
      const k = tag(t - i * DAY), x = S.tage[k]; if (!x || !(x.n || x.neuV || x.neuN)) continue;
      const oz = gunOzeti(k), dt = new Date(t - i * DAY);
      out.push(`<tr${i === 0 ? ' class="bugun"' : ''}><td>${i === 0 ? 'bugün' : i === 1 ? 'dün' : `${GUN_AD[dt.getDay()]} ${dt.getDate()}.${dt.getMonth() + 1}`}</td><td>${oz.n}</td><td>${oz.n ? '%' + oz.dogru : '–'}</td><td>${oz.yeni.length || ((x.neuV || 0) + (x.neuN || 0)) || '–'}</td><td>${oz.dk || '–'}</td><td>${oz.xp || '–'}</td></tr>`);
    }
    return out.length ? out.join('') : '<tr><td colspan="6" class="soluk">henüz yok</td></tr>';
  }
  // ---------- B2 hazırlık sprinti (S.sprint = { hedef, son_yeni, acik }; 28.10 → 9.11.2026): geri sayım + günün üç bloğu ----------
  // Sprint açıkken Bugün'de "ikinci iş" yerine üç blok: 1) Kelime (günlük hedef turları) 2) Gramer (Gramer.sprintDurum / blokBaslat)
  // 3) Beceri (gün gün: DW okuma · serbest yazma · Cümle atölyesi; 14.11: Dinleme modu günü kaldırıldı). "Bugün tamam" üçü bitince.
  // Hedef günü gelince bir kez geçiş kartı (S.ayar4.gosterildi.sprintGecis = hedef), sonra eski düzen.
  const SPRINT0 = { hedef: '2026-11-09', son_yeni: '2026-11-05', acik: true };
  const gunFark = (a, b) => Math.round((new Date(b + 'T12:00:00') - new Date(a + 'T12:00:00')) / DAY);
  const gunEkle = (k, n) => { const d = new Date(k + 'T12:00:00'); d.setDate(d.getDate() + n); return tag(d.getTime()); };
  const tarihTR = (k, o) => new Date(k + 'T12:00:00').toLocaleDateString('tr-TR', o || { day: 'numeric', month: 'long', weekday: 'long' });
  // yoksa kur (yalnız hedeften önce); Ayarlar'dan kapatılan / tarihi değişen kayıt korunur
  function sprintKur() { if (!S.sprint && tag() < SPRINT0.hedef) { S.sprint = Object.assign({}, SPRINT0); save(); } return S.sprint || null; }
  const sprintAktif = () => { const sp = sprintKur(); return !!(sp && sp.acik && sp.hedef && tag() < sp.hedef); };
  const sprintBas = sp => gunEkle(sp.hedef, -13);   // 13 günlük hazırlık (özet buradan sayılır)
  const kisaKonu = s => String(s || '').split(':')[0].trim();
  // gramer bloğu: sözleşme API'si (Gramer.sprintDurum); yoksa yedek: bugün gram satırı var mı, konu durumu açık / denenmedi
  function gramBlok(t) {
    const Gr = window.Gramer;
    if (Gr && typeof Gr.sprintDurum === 'function') { try { const d = Gr.sprintDurum(t); if (d) return Object.assign({ api: true, konular: [], vadeli: [] }, d); } catch (e) { console.warn('Gramer.sprintDurum', e); } }
    const GR = (Gr && Gr.GR) || {}, k = (S.gram && S.gram.konu) || {};
    return { api: false, tani: null, bugunYeni: null, vadeli: [],
      konular: Object.keys(GR).map((id, i) => ({ id, ad: (GR[id].kopf || {}).titel || id, durum: k[id] && k[id].acildi && k[id].karte ? 'ogreniliyor' : 'denenmedi', oncelik: i })),
      bugunYapildi: S.log.some(e => e.modus === 'gram' && logGun(e) === tag(t)) };
  }
  // beceri bloğu: gün gün dönüşüm; o gün herhangi bir beceri kaydı varsa ✓
  const BECERI = [
    { m: 'lesen', ikon: '📖', b: 'Okuma', alt: 'DW Top-Thema: oku, soruları cevapla', dk: 10, log: e => e.modus === 'lesen' && e.ergebnis === 'gelesen' },
    { m: 'yazma', ikon: '✍️', b: 'Serbest yazma', alt: '~80 kelime · Claude gece düzeltir', dk: 15, log: e => e.modus === 'text' },
    // 7.11'de konuşma günü yerine gelen DW Dinleme modu 14.11'de kaldırıldı (Tuna: "dinleme aşırı zor"): üç günlük döngü
    { m: 'cumle', ikon: '🧱', b: 'Cümle atölyesi', alt: 'diz · çevir · kendi cümleni kur', dk: 8, log: e => e.modus === 'cumle' },
  ];
  function beceriBugun() {
    const k = tag(), rows = S.log.filter(e => logGun(e) === k);
    const gun = BECERI[((gunFark('2026-10-27', k) % BECERI.length) + BECERI.length) % BECERI.length];
    const yapilan = BECERI.filter(x => rows.some(x.log));
    return { gun, yapilan, bitti: yapilan.length > 0 };
  }
  // okunmamış DW metni (sesli olan önce, yoksa en yeni)
  const dwSec = () => { const g = S.gelesen || {}, dw = LT.filter(x => /^dw/.test(x.id) && !x.aufgaben), c = dw.filter(x => !g[x.id]), h = c.length ? c : dw; return h.find(x => x.audio) || h[h.length - 1] || null; };
  // üç blok: { id, no, ikon, b, alt, dk, bitti }
  function sprintBloklar() {
    const turH = turHedefi(), yapildi = Math.min(turYapildi(), turH), dkTur = Math.max(3, Math.round(turBoyu() / 3));
    const kelimeBitti = bugun().n >= ziel('akis');
    const kelime = { id: 'kelime', no: 1, ikon: '📚', b: 'Kelime', kisa: 'Kelime turu', bitti: kelimeBitti, dk: kelimeBitti ? 0 : dkTur * Math.max(1, turH - yapildi), alt: `${yapildi}/${turH} tur` };
    const gb = gramBlok(now()), v = (gb.vadeli || []).length, ad = id => kisaKonu(((gb.konular || []).find(x => x.id === id) || {}).ad || id);
    let g;
    if (gb.tani && !gb.tani.bitti) g = { b: `Gramer testi: ${gb.tani.yapilan}/${gb.tani.toplam}`, kisa: 'Gramer testi', alt: 'hangi B1 konusunu bildiğini ölçer · kaldığın yerden', dk: 10 };
    else if (gb.bugunYeni) g = { b: 'Gramer: ' + ad(gb.bugunYeni), kisa: 'Gramer', alt: `yeni konu: kural + giriş seti${v ? ` · ${v} konu da tekrarda` : ''}`, dk: v ? 12 : 8 };
    else if (v) g = { b: 'Gramer tekrarı', kisa: 'Gramer', alt: `${ad(gb.vadeli[0])}${v > 1 ? ` + ${v - 1} konu` : ''} · karışık`, dk: 6 };
    else g = gb.api ? { b: 'Gramer', kisa: 'Gramer', alt: 'açtığın konulardan karışık alıştırma', dk: 6 } : { b: 'Gramer', kisa: 'Gramer', alt: 'bir konu: kısa kural + alıştırma', dk: 8 };
    const gram = Object.assign({ id: 'gram', no: 2, ikon: '📐', bitti: !!gb.bugunYapildi }, g);
    const bc = beceriBugun(), x = bc.bitti ? bc.yapilan[0] : bc.gun;
    const beceri = { id: x.m, no: 3, ikon: x.ikon, b: 'Beceri: ' + x.b, kisa: x.b, alt: x.alt, dk: x.dk, bitti: bc.bitti };
    [kelime, gram, beceri].forEach(k => { if (k.bitti) { k.alt = k.id === 'kelime' ? `${k.alt} · tamam` : 'bugün yapıldı · istersen bir daha'; k.dk = 0; } });
    return [kelime, gram, beceri];
  }
  function sprintSerit(sp, bloklar) {
    const n = gunFark(tag(), sp.hedef), bitti = bloklar.filter(b => b.bitti).length, kalanDk = bloklar.reduce((s, b) => s + b.dk, 0);
    return `<div class="sprint-serit"><div class="ss-sayi"><b>${n}</b><span>gün</span></div>
      <div class="ss-metin"><b>${n === 1 ? 'B2 kursu yarın başlıyor' : `B2 kursuna ${n} gün`}</b><span>${esc(tarihTR(sp.hedef))} · bugün ${bitti}/3 blok${kalanDk ? ` · ~${kalanDk} dk kaldı` : ''}</span></div></div>`;
  }
  function sprintBlokHTML(bloklar) {
    const sira = bloklar.find(b => !b.bitti);
    return `<div class="sprint-bloklar"><div class="ii-ust">Bugünün üç bloğu</div>${bloklar.map(b => `<button class="is-kart blok${b.bitti ? ' yapildi' : ''}${b === sira ? ' sirada' : ''}" data-act-ana="blok" data-blok="${b.id}" type="button">
      <span class="is-ikon">${b.bitti ? '✓' : b.ikon}</span><span class="is-metin"><b><span class="blok-no">${b.no}</span>${esc(b.b)}</b><span>${esc(b.alt)}${b.dk ? ` · ~${b.dk} dk` : ''}</span></span><span class="is-ok">›</span></button>`).join('')}</div>`;
  }
  // blok düğmesi: kelime → Çalış; gramer → bölüm + günün bloğu (sözleşme S2); beceri → bölümün ilgili yeri
  function blokBasla(id) {
    if (id === 'kelime') { calisBasla('akis'); return; }
    if (id === 'gram') {
      calisBasla('gram');
      const Gr = window.Gramer;
      if (Gr && typeof Gr.blokBaslat === 'function') { try { Gr.blokBaslat(); } catch (e) { console.warn('Gramer.blokBaslat', e); } }
      return;
    }
    const x = BECERI.find(b => b.m === id) || beceriBugun().gun;
    if (x.m === 'lesen') { const dw = dwSec(); if (dw && !(session.lesen && session.lesen.id === dw.id)) { session.lesen = dw; session.lesenQ = dw.quelle; session.lesenCevap = {}; session.lesenFv = false; } }
    calisBasla(x.modus || x.m);
  }
  // hedef günü ve sonrası: bir kez "B2 kursu başladı" (13 günün özeti), sonra eski düzen
  function sprintGecisKarti() {
    const sp = S.sprint; if (!sp || !sp.acik || !sp.hedef || tag() < sp.hedef) return '';
    const gs = S.ayar4.gosterildi = S.ayar4.gosterildi || {}; if (gs.sprintGecis === sp.hedef) return '';
    const bas = sprintBas(sp), basT = new Date(bas + 'T04:00:00').getTime(), bitT = new Date(sp.hedef + 'T04:00:00').getTime();
    const konu = Object.values((S.gram && S.gram.konu) || {}).filter(k => k && k.acildi >= basT && k.acildi < bitT).length;
    const kelime = Object.entries(S.items).filter(([id, it]) => kind(id) !== 'p' && it.m && it.m.S && (it.tanit || it.seit || 0) >= basT && (it.tanit || it.seit) < bitT).length;
    const biliyor = (gramBlok(now()).konular || []).filter(k => k.durum === 'biliyor').length;
    let cevap = 0, gun = 0;
    for (let k = bas; k < sp.hedef; k = gunEkle(k, 1)) { const x = S.tage[k]; if (x && gunEs(x) > 0) { cevap += x.n || 0; gun++; } }
    const kutu = (v, ad) => `<div class="bk-kutu"><b>${v}</b><span>${ad}</span></div>`;
    return `<div class="ana-kart bugun-kart sprint-gecis" id="sprint-gecis"><h3>🎓 B2 kursu başladı</h3>
      <div>B1 hazırlığı bitti (son 13 günün özeti aşağıda). Bugün ekranı eski düzenine dönüyor: kelime turları + istersen günün ikinci işi. Gramer konuları ve kelimeler tekrar sisteminde kalıyor.</div>
      <div class="bk-kutular">${kutu(gun, 'çalışılan gün')}${kutu(cevap, 'cevap')}${kutu(konu, 'açılan gramer konusu')}${biliyor ? kutu(biliyor, 'bildiğin gramer konusu') : ''}${kutu(kelime, 'yeni kelime')}</div>
      <div class="sira" style="margin:0"><button class="btn" data-act-ana="sprint-gecis" type="button">Tamam, B2'ye başlıyorum</button></div></div>`;
  }
  // kendiliğinden açılan B2 gramer konuları (giriş seti yapılmamış; Gramer.girisBekleyen, en yeni önce): Bugün'de günlük hedef bitmeden de,
  // turların (ve varsa akşam kartının) altında, ikinci işin üstünde isteğe bağlı kart (15.11 sabah E9: kural görülmeden turda soruluyordu; giriş kartı yalnız hedef bitince ve yalnız en yeni konuydu)
  function gramGirisListe() {
    const Gr = window.Gramer;
    if (!Gr || typeof Gr.girisBekleyen !== 'function' || sprintAktif()) return [];
    try { return Gr.girisBekleyen() || []; } catch (e) { return []; }
  }
  function gramGirisKarti(liste) {
    if (!liste.length) return '';
    const n = liste.length, goster = liste.slice(0, 3);
    return `<div class="ikinci-is gram-giris"><div class="ii-ust">Gramer: yeni konu${n > 1 ? ` (${n})` : ''} · turlarda soruluyor, önce kuralı gör</div>
      ${goster.map(x => `<button class="is-kart" data-gram-is="ac" data-gram-id="${esc(x.id)}" type="button"><span class="is-ikon">📐</span><span class="is-metin"><b>${esc(x.ad)}</b><span>kısa kural + alıştırma · ~5 dk</span></span><span class="is-ok">›</span></button>`).join('')}
      ${n > goster.length ? `<div class="soluk">+ ${n - goster.length} konu daha Gramer bölümünde</div>` : ''}</div>`;
  }
  // günün ikinci işi: yalnız günlük hedef bittikten sonra görünür (isteğe bağlı; Tuna 18.10: önceden görünürse başlangıç eşiği büyür)
  // sıra: vadeli gramer konusu → gün gün dönüşümlü gramer / okuma / yazma (yazma haftada bir); bugün yapıldıysa ✓
  // girisHaric: giriş seti bekleyen konular ayrı kartta (gramGirisKarti) gösteriliyor, burada önerilmez
  function ikinciIs(girisHaric) {
    // turdaki gramer soruları (notiz tur:akis) gramer işi sayılmaz: vadeli konu tekrar seti yapılana dek kart açık kalır (8.11);
    // kendiliğinden açılış satırı (frage oto: acildi / odak) da sayılmaz (15.11 sabah E13: açıldığı gün kart "✓ bugün yapıldı" görünüyordu)
    const Gr = window.Gramer, bugunYapti = m => (m === 'gram' && Gr && typeof Gr.bugunYapildi === 'function' && Gr.bugunYapildi()) || bugunM(m).n > 0 || S.log.some(e => logGun(e) === tag() && e.modus === (m === 'gram' ? 'gram' : m === 'yazma' ? 'text' : 'lesen') && !(m === 'gram' && (/(^|\| )tur:akis( \||$)/.test(e.notiz || '') || e.frage === 'oto')));
    const hafta = zeitStr(now() - 7 * DAY), yazdi = S.log.some(e => e.modus === 'text' && e.zeit >= hafta);
    // 15.11: günün gramer önerisi Gramer.gunOnerisi() (giriş seti bekleyen B2 konusu → boylu boyuna → vadeli tekrar, öncelik sırasıyla;
    // eskiden alfabetik ilk vadeli konu: hep "Adjektiv"). Kart o konuyla açılır (data-gram-is / data-gram-id → Gramer.klick). API yoksa eski yol.
    let oneri = null;
    if (Gr && typeof Gr.gunOnerisi === 'function') { try { oneri = Gr.gunOnerisi(undefined, { girisHaric: !!girisHaric }); } catch (e) { oneri = null; } }
    const grVadeli = oneri ? [] : Gr && Gr.GR ? (typeof Gr.vadeliSirali === 'function' ? (() => { try { return Gr.vadeliSirali(); } catch (e) { return []; } })() : Object.keys(Gr.GR).filter(id => { try { return Gr.vadeli(id); } catch (e) { return false; } })) : [];
    let is;
    if (oneri && oneri.id) {
      const b = oneri.is === 'giris' ? 'Gramer: yeni konu' : oneri.is === 'derin' ? 'Boylu boyuna' : 'Gramer tekrarı';
      const alt = oneri.is === 'giris' ? 'kısa kural + alıştırma · ~5 dk' : oneri.is === 'derin' ? 'teil teil alıştırma · ~8 dk' : `${oneri.n > 1 ? `+ ${oneri.n - 1} konu daha · ` : ''}~5 dk`;
      is = { m: 'gram', ikon: '📐', b: `${b} · ${oneri.ad || ''}`, alt, gram: { is: oneri.is === 'giris' ? 'ac' : oneri.is, id: oneri.id } };
    } else if (grVadeli.length) { const k = Gr.GR[grVadeli[0]].kopf || {}; is = { m: 'gram', ikon: '📐', b: 'Gramer tekrarı', alt: `${k.titel || ''}${grVadeli.length > 1 ? ` + ${grVadeli.length - 1} konu` : ''} · ~5 dk`, gram: { is: 'tekrar', id: grVadeli[0] } }; }
    else {
      const sec = [{ m: 'gram', ikon: '📐', b: 'Gramer: yeni konu', alt: 'kısa kural + alıştırma · ~5 dk' }, { m: 'lesen', ikon: '📖', b: 'Okuma', alt: 'DW metni · ~8 dk' }]
        .concat(yazdi ? [] : [{ m: 'yazma', ikon: '✍️', b: 'Yazma', alt: 'kısa görev, Claude gece düzeltir · ~15 dk' }]);
      is = sec[Math.floor(now() / DAY) % sec.length];
    }
    // giriş önerisi: konu hâlâ giriş seti bekliyor → yapılmadı (başka bir gramer seti bugün yapılmış olsa da)
    const yapti = is.gram && is.gram.is === 'ac' ? false : bugunYapti(is.m);
    return `<div class="ikinci-is"><div class="ii-ust">İstersen günün ikinci işi</div>
      <button class="is-kart${yapti ? ' yapildi' : ''}" ${is.gram ? `data-gram-is="${esc(is.gram.is)}" data-gram-id="${esc(is.gram.id)}"` : `data-modus="${is.m}"`} type="button"><span class="is-ikon">${yapti ? '✓' : is.ikon}</span><span class="is-metin"><b>${esc(is.b)}</b><span>${yapti ? 'bugün yapıldı · istersen bir daha' : esc(is.alt)}</span></span><span class="is-ok">›</span></button></div>`;
  }
  // akşam tekrarı kartı (isteğe bağlı): sabah çalışılan günün akşamı, ikinci iş kartının üstünde; sabah görünmez
  function aksamKarti() {
    const ad = aksamDurum();
    if (!ad.goster) return '';
    const tu = session.tur && !session.tur.bitti && session.tur.n && session.tur.mod === 'aksam' ? session.tur
      : session.parkTur && session.parkTur.mod === 'aksam' ? session.parkTur.tur : null;
    const tekrar = ad.adaylar.length >= Kern.AKSAM.MIN;
    const alt = tu ? `devam et · ${tu.n}/${tu.boyu || turBoyu()}` : ad.yapildi ? (tekrar ? 'bugün yapıldı · istersen bir daha' : 'bugün yapıldı') : `sabah öğrendiklerin · ~4 dk · ${ad.adaylar.length} kelime`;
    const ic = `<span class="is-ikon">${ad.yapildi && !tu ? '✓' : '🌙'}</span><span class="is-metin"><b>Akşam tekrarı</b><span>${esc(alt)}</span></span>`;
    return `<div class="ikinci-is aksam-is">${ad.yapildi && !tekrar && !tu
      ? `<div class="is-kart yapildi" id="aksam-kart">${ic}</div>`
      : `<button class="is-kart${ad.yapildi && !tu ? ' yapildi' : ''}" id="aksam-kart" data-modus="aksam" type="button">${ic}<span class="is-ok">›</span></button>`}</div>`;
  }
  function renderAna() {
    const el = $('#ana'); if (!el) return;
    const d = bugun(), b = turBoyu(), turHedef = turHedefi(), yapildi = turYapildi(), tamam = d.n >= ziel('akis');
    const sr = seriDurum(), seri = seriSay(), bugunSayildi = gunAktif(tag());
    const ilkGun = !Object.values(S.tage).some(x => x && x.n > 0);
    const gs = S.ayar4.gosterildi = S.ayar4.gosterildi || {};
    const kt = kota(), dk = Math.max(3, Math.round(b / 3));
    const pkT = session.parkTur && session.parkTur.mod === 'akis' ? session.parkTur.tur : null;
    const surT = session.tur && !session.tur.bitti && session.tur.n && session.tur.mod === 'akis' ? session.tur : pkT;
    const surer = !!surT;
    // sprint: üç blok; kelime bitince birincil düğme sıradaki bloğa geçer, "Bugün tamam" yalnız üçü bitince
    const spA = sprintAktif(), bloklar = spA ? sprintBloklar() : null, siradaki = bloklar && tamam && !surer ? bloklar.find(x => !x.bitti) : null;
    const hepsi = tamam && (!bloklar || bloklar.every(x => x.bitti));
    const btnMetin = siradaki ? `Sırada: ${siradaki.kisa} · ~${siradaki.dk} dk` : ilkGun ? `İlk turun · ${b} soru` : surer ? `Devam et · ${surT.n}/${surT.boyu || b}` : tamam ? `Bonus tur · ~${dk} dk` : `Başla · ~${dk} dk`;
    const btnAct = siradaki ? `data-act-ana="blok" data-blok="${siradaki.id}"` : 'data-act-ana="basla"';
    const sabit = !(tamam && !surer && !siradaki);   // Bonus tur yapışkan değil (Ünite / iş kartlarının üstüne binmesin)
    const ic = tamam ? '<span class="halka-ok">✓</span>' : `<b>${Math.min(yapildi, turHedef)}/${turHedef}</b><span>tur</span>`;
    const baslik = ilkGun ? 'Hoş geldin' : hepsi ? 'Bugün tamam' : tamam ? 'Kelime bloğu tamam ✓' : bugunSayildi ? 'Gün seriye sayıldı ✓' : yapildi ? 'İyi gidiyor' : 'Bugünün ilk turu';
    // merak satırı: dün tanıştığın kelimeler ya da turdaki yeni kelimeler (sayı borç değil, merak)
    const dun = Kern.gun4(now() - DAY);
    const dunden = Object.values(S.items).filter(it => it.tanit && Kern.gun4(it.tanit) === dun && it.m && it.m.S && it.m.due <= now() + 6 * 3600000).length;
    const merak = siradaki ? `${bloklar.filter(x => x.bitti).length}/3 blok bitti · sırada ${siradaki.no}. blok` : session.ot && session.ot.donus ? 'Önce bildiklerin: kısa bir ısınma turu' : dunden ? `Dünden ${dunden} kelime seni bekliyor` : kt.kalan > 0 ? `İçinde ${Math.min(kt.kalan, 2)} yeni kelime` : tamam ? (bonusYeni() > 0 ? 'Bonus tur yeni kelime getirir' : 'Bonus tur: tekrar, eskileri sağlamlaştırır') : 'Bugün eskileri sağlamlaştırıyoruz';
    // toparlanma: yalnız birikme 1,2 günlük işten büyükken; sayı yok, süre var
    askiBildir();
    const vad = faellig().filter(x => !askidaMi(x.id)).length, gunIs = 0.75 * gunHedef();
    let toparlanma = '';
    // 15.11 (D11): suçlamasız ("Birikme büyüyor · tur eklemek eritir" yerine): bu tempoda toparlanmıyorsa bugünün hedefi yeter, önce zayıflar ve önemliler gelir (Kern vadeli sırası: R + önem, E6)
    if (vad > 1.2 * gunIs && !ilkGun) {
      { const tm = toparlanmaMetni(turHedef); toparlanma = `<div class="toparlanma">${/^bu tempoda birikme büyüyor/.test(tm) ? `Bugün ${turHedef} tur yeter · önce zayıflar ve önemliler geliyor` : 'Toparlanıyor · ' + tm}</div>`; }
    }
    // ilerleme sayıları (D11): gerçek vadeli yük · önemli 1000'den bildiğin (kayıtlarda onem yoksa gizli) · bu hafta oturan · askıda
    const onB = onemliBin(), askSay = askidakiler().length, otu = haftaOturanNet();
    const sayilar = ilkGun ? '' : `<div class="ana-sayilar">
        <span class="as-pil" title="Şu an sırası gelmiş tekrar (askıdakiler hariç)"><b>${vad}</b> tekrar sırada</span>
        ${onB ? `<span class="as-pil" id="as-onemli" title="Genel sıklığa göre en önemli ${onB.n} kelimeden ipucusuz yazdığın ya da oturmuş olanlar"><b>${onB.x}/${onB.n}</b> önemli kelime</span>` : ''}
        ${otu.otur || otu.cok ? `<span class="as-pil" id="as-oturan" title="${esc(oturanBaslik(otu))}"><b>${oturanMetin(otu)}</b> bu hafta oturdu</span>` : ''}
        ${askSay ? `<button class="as-pil tikla" data-act-ana="aski-git" type="button" title="Askıdaki kelimeler sorulmaz; Kelimeler → Askıda'dan geri alırsın"><b>${askSay}</b> askıda</button>` : ''}
      </div>`;
    // Kern'in otomatik askısından sonra bir kez (o gün, Tamam'a kadar)
    const ak = (S.ayar4.gosterildi || {}).askiKart;
    if (ak && !ak.ok && !ak.gun) { ak.gun = tag(); save(); }
    const askiKart = ak && !ak.ok && ak.gun === tag() && ak.n ? `<div class="ana-bilgi aski-bilgi"><span>💤 <b>${ak.n} nadir kelime</b> askıya alındı: artık sorulmayacak (Kelimeler → Askıda'dan geri alabilirsin).</span>
        <span class="sira" style="margin:0"><button class="btn mini" data-act-ana="aski-git" type="button">Askıda</button><button class="btn mini" data-act-ana="aski-tamam" type="button">Tamam</button></span></div>` : '';
    // en çok 2 iş kartı: ünite · paket tekrarı · fiil metni
    const isler = [];
    const U = uAktivler()[0];
    if (U) {
      const tanidik = uTanidikSay(U);
      const kalan = U.bis ? Math.max(0, Math.round((new Date(U.bis + 'T23:59:59') - new Date(now())) / DAY)) : null;
      isler.push(`<button class="is-kart" data-modus="unite" type="button"><span class="is-ikon">⭐</span><span class="is-metin"><b>Ünite: ${esc(U.titel)}</b><span>${tanidik}/${U.items.length} kelime tanıdık${kalan != null ? ` · ${kalan} gün kaldı` : ''}</span><span class="is-cubuk"><span style="width:${(tanidik / U.items.length * 100).toFixed(1)}%"></span></span></span><span class="is-ok">›</span></button>`);
    }
    const pPlan = paketPlan();
    if (pPlan && pPlan.tur !== 'yeni') isler.push(`<button class="is-kart" data-modus="paket" type="button"><span class="is-ikon">📦</span><span class="is-metin"><b>${pPlan.tur === 'offen' ? 'Paketi bitir: ' + esc(pPlan.p.titel) : 'Paket tekrarı: ' + esc(pPlan.p.titel)}</b><span>kısa metin + boşluklar · ~3 dk</span></span><span class="is-ok">›</span></button>`);
    const fmOk = bugunM('fiilmetin').n > 0;
    if (LT.length && !fmOk) isler.push(`<button class="is-kart" data-modus="fiilmetin" type="button"><span class="is-ikon">📰</span><span class="is-metin"><b>Günün fiil metni</b><span>gerçek metin + 6 soruluk çekim testi · ~5 dk</span></span><span class="is-ok">›</span></button>`);
    // Claude'un notları: yeni düzeltme varsa (ilk açılışta eskiler görülmüş sayılır)
    const fb = feedbackListe();
    if (S.ayar4.fbGorulen == null) { S.ayar4.fbGorulen = fb.length; save(); }
    const fbYeni = fb.slice(S.ayar4.fbGorulen);
    // 15.11 (D11): tek satıra katlı (açılınca son 3 + düğmeler); 35 düzeltmelik liste ilk görülen şey olmasın
    const notlar = fbYeni.length ? `<details class="ana-kart notlar-kart katli"><summary><span>✍️ Claude'un notları · <b>${fbYeni.length}</b> yeni</span><span class="soluk">gör</span></summary>${fbYeni.slice(-3).reverse().map(f => `<div class="not-satir"><span>${esc(f.antwort || '—')} → ${deHTML(f.richtig || '')}</span>${f.text ? `<span class="soluk">${esc(f.text)}</span>` : ''}</div>`).join('')}
        <div class="sira" style="margin:0"><button class="btn" data-act-ana="notlar-hepsi" type="button">Hepsini gör</button><button class="btn mini" data-act-ana="notlar-tamam" type="button">Tamam</button></div></details>` : '';
    // ilk açılış (bir kez): güven kartı + "Ne değişti?"
    const eskiK = S.kartenV3 || {}, gz = S.goc4 && S.goc4.zaman;
    // eskiden vadesi gelmiş kart (yayılmış olanlar asıl vadesiyle: urspr)
    const eskiVadeli = gz ? Object.values(eskiK).filter(c => c && c.S && Math.min(c.due, c.urspr || Infinity) <= gz).length : 0;
    if (S.goc4 && Object.keys(eskiK).length && !gs.guven) { gs.guven = tag(); session.guvenAcik = true; save(); }
    const guven = session.guvenAcik ? `<div class="ana-kart guven-kart" id="guven-kart"><h3>Yeni düzen: her kelimenin tek hafızası</h3>
        <div>Eskiden ${eskiVadeli || Object.keys(eskiK).length} kart sırada bekliyordu; artık her kelimenin tek hafızası var: <b>${vad} kelime</b> sırada. Günde ${turHedef} turla: ${toparlanmaMetni(turHedef)}. Yeni kelime şimdilik günde ${kt.q}; birikme eridikçe artar.</div>
        <b>Ne değişti?</b><ul><li>"Biliyor musun?" yok; notu sistem verir.</li><li>Soru, kelimeyi ne kadar bildiğine göre zorlaşır: seç → yaz → cümlede.</li><li>Artikel ayrı izlenir: kelime ✓ · artikel ✗.</li></ul>
        <div class="sira" style="margin:0"><button class="btn" data-act-ana="guven-tamam" type="button">Anladım</button></div></div>` : '';
    const onarim = sr.onarim && sr.onarim.bis === tag() ? `<div class="ana-bilgi onarim">🔧 Dün seriyi kaçırdın. Bugün <b>2 tur</b> yaparsan serin geri gelir.</div>` : '';
    const bilgi = (session.mesajlar || []).map(m => `<div class="ana-bilgi">${esc(m)}</div>`).join('') + onarim + (ilkGun ? '' : pazartesiNotu(tamam));
    const hs = haftaSeviye();
    const grGiris = ilkGun || spA ? [] : gramGirisListe();   // giriş seti bekleyen B2 gramer konuları (hedef bitmeden de)
    const sk = session.senkron || {};
    const senkron = ghToken() ? (sk.hata ? `<div class="senkron hata">Eşitlenemedi: ${esc(sk.hata)}</div>` : `<div class="senkron">${sk.t ? 'eşitlendi ' + dkOnce(sk.t) : 'eşitleniyor…'}</div>`) : '<div class="senkron">yalnız bu cihazda kayıtlı · <button class="btn mini" data-git="ayar" type="button">eşitle</button></div>';
    el.innerHTML = `
      <div class="ana-ust">
        <div><div class="selam">${selam()}</div><div class="tarih">${new Date(now()).toLocaleDateString('tr-TR', { weekday: 'long', day: 'numeric', month: 'long' })}</div></div>
        <div class="seri-pil${bugunSayildi ? ' yandi' : ''}" title="Seri: en az ${MIN_TAG} cevaplı gün. Dondurucu: kaçırdığın bir günü seriden düşürmez (her 7 günde bir kazanılır).">🔥 <b>${seri}</b>${sr.frz ? `<span class="frz">❄️${sr.frz > 1 ? sr.frz : ''}</span>` : ''}</div>
      </div>
      ${bilgi}${askiKart}${sprintGecisKarti()}${guven}
      ${spA ? sprintSerit(S.sprint, bloklar) : ''}
      <div class="hero">
        <div class="halka-kap">${halka3(Math.min(yapildi, turHedef), turHedef, (d.n % b) / b, ic)}</div>
        <div class="hero-metin">
          <div class="hero-baslik">${baslik}</div>
          <div class="merak">${esc(merak)}</div>
          ${ilkGun ? '' : dkSatiri()}
          <button class="btn ana buyuk basla-btn${sabit ? ' basla-sabit' : ''}" ${btnAct} type="button">${btnMetin}</button>
          ${toparlanma}
        </div>
      </div>
      ${sayilar}
      ${ilkGun ? '' : aksamKarti()}
      ${ilkGun || spA ? '' : gramGirisKarti(grGiris)}
      ${spA ? sprintBlokHTML(bloklar) : tamam && !ilkGun ? ikinciIs(grGiris.length > 0) : ''}
      ${bugunKarti()}
      ${isler.length ? `<div class="isler">${isler.slice(0, 2).join('')}</div>` : ''}
      ${notlar}
      ${hs ? `<div class="hafta-seviye">Bu hafta <b>+${hs}</b> seviye</div>` : ''}
      ${senkron}`;
    rozetGuncelle(gunAktif(tag()) ? 0 : 1);
  }
  function rozetGuncelle(n) {
    try { if (navigator.setAppBadge && standalone()) (n ? navigator.setAppBadge(n) : navigator.clearAppBadge()).catch(() => {}); } catch (e) { /* yok */ }
  }
  // Çalış'a geç: tur başlar (bitmiş ya da yoksa yenisi)
  function calisBasla(m, boyu) {
    try { if (window.speechSynthesis && !session.sesIsindi) { session.sesIsindi = true; const u = new SpeechSynthesisUtterance(' '); u.volume = 0; u.lang = 'de-DE'; speechSynthesis.speak(u); } } catch (e) { /* yok */ }
    // soru turu sürerken yan bölüme (fiil metni, gramer, okuma …) geçilirse tur ve oturum kuyruğu saklanır; dönünce sürer
    const tu0 = session.tur;
    if (m && !SORU_MODI.has(m) && tu0 && !tu0.bitti && tu0.n > 0 && SORU_MODI.has(tu0.mod || session.modus)) session.parkTur = { tur: tu0, ot: session.ot, mod: tu0.mod || session.modus };
    if (m) setModus(m);
    const pk = session.parkTur;
    if (pk && !boyu && pk.mod === session.modus && (!session.tur || session.tur.bitti || session.tur.mod !== session.modus)) { session.tur = pk.tur; session.ot = pk.ot; session.parkTur = null; otRender(); }
    else if (!session.tur || session.tur.bitti || boyu || (m && session.tur.mod !== session.modus)) { if (SORU_MODI.has(session.modus)) session.parkTur = null; turBaslat(); session.tur.mod = session.modus; if (boyu) session.tur.boyu = boyu; }
    zeigView('calis');
    window.scrollTo(0, 0);   // ünite / paket / bölüm açılışı sayfanın başından
    zeige();
  }
  // ---- takvim hatırlatıcısı (.ics): her gün seçilen saatte, telefon takvimi bildirir ----
  function hatirlaticiIndir() {
    const saat = ($('#a-saat') && $('#a-saat').value) || '19:00';
    const [hh, mm] = saat.split(':');
    const yarin = new Date(now() + DAY), ymd = `${yarin.getFullYear()}${String(yarin.getMonth() + 1).padStart(2, '0')}${String(yarin.getDate()).padStart(2, '0')}`;
    const url = location.href.split('#')[0].split('?')[0];
    const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Almanca Tekrar//TR', 'CALSCALE:GREGORIAN', 'BEGIN:VEVENT',
      'UID:almanca-tekrar-gunluk@tekrar', `DTSTAMP:${new Date(now()).toISOString().replace(/[-:]/g, '').slice(0, 15)}Z`,
      `DTSTART:${ymd}T${hh}${mm}00`, 'DURATION:PT10M', 'RRULE:FREQ=DAILY', 'SUMMARY:Almanca: 1 tur (4 dk)',
      `DESCRIPTION:Seri bozulmasın. ${url}`, `URL:${url}`, 'BEGIN:VALARM', 'TRIGGER:PT0M', 'ACTION:DISPLAY', 'DESCRIPTION:Almanca: tek dokunuşla 1 tur, seri bozulmasın', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    herunterladen('almanca-hatirlatici.ics', ics, 'text/calendar;charset=utf-8');
  }

  // Android'de .ics içe aktarılamıyor: Google Takvim'de tek dokunuşla her gün tekrarlayan etkinlik
  function googleTakvim() {
    const saat = ($('#a-saat') && $('#a-saat').value) || '19:00';
    const [hh, mm] = saat.split(':');
    const y = new Date(now() + DAY), ymd = `${y.getFullYear()}${String(y.getMonth() + 1).padStart(2, '0')}${String(y.getDate()).padStart(2, '0')}`;
    const bit = new Date(y.getFullYear(), y.getMonth(), y.getDate(), +hh, +mm + 10);
    const hm2 = `${String(bit.getHours()).padStart(2, '0')}${String(bit.getMinutes()).padStart(2, '0')}`;
    const url = location.href.split('#')[0].split('?')[0];
    const q = new URLSearchParams({ action: 'TEMPLATE', text: 'Almanca: 1 tur (4 dk)', dates: `${ymd}T${hh}${mm}00/${ymd}T${hm2}00`,
      ctz: Intl.DateTimeFormat().resolvedOptions().timeZone || 'Europe/Berlin', recur: 'RRULE:FREQ=DAILY', details: `Seri bozulmasın: ${url}?tur=kisa` });
    window.open('https://calendar.google.com/calendar/render?' + q.toString(), '_blank', 'noopener');
  }



  // ================= Artikel 60 sn (mini oyun) =================
  // Öğrendiğin isimler (önce vadesi gelen ve zayıf artikel kartları), 60 saniyede olabildiğince çok der/die/das. Kombo, kişisel rekor.
  // Vadesi gelen artikel kartı normal tekrar sayılır (FSRS); vadesi gelmemişte yanlış → kart yarın sorulur, doğru → takvim değişmez.
  const OYUN_SN = 60;
  function oyunHavuz() {
    const t = now();
    const ids = Object.keys(S.items).filter(id => kind(id) === 'n' && byId[id] && !byId[id].plOnly && gueltig(id + ':x') && S.items[id].art && S.items[id].art.S);
    const pr = id => { const c = S.items[id].art; return (c.due <= t ? 0 : 2) + (c.lastG === 1 ? -1 : 0) + Math.random(); };
    return ids.sort((a, b) => pr(a) - pr(b));
  }
  function artOyunRender() {
    const o = session.oyun;
    $('#durum-satiri').innerHTML = ''; $('#hinweis').hidden = true; $('#umlaut').hidden = true;
    otRender(); $('#ot-cubuk').hidden = false; $('#ot-sayi').textContent = '';
    if (!o || o.durum === 'giris') {
      const havuz = oyunHavuz(), rekor = (S.oyun && S.oyun.rekor) || 0;
      session.oyun = { durum: 'giris' };
      aktuell = { typ: 'oyun' };
      kart.innerHTML = `<div class="tur-sonu"><div class="ts-rozet" aria-hidden="true">⏱️</div><div class="ts-baslik">Artikel ${OYUN_SN} sn</div>
        <div class="soluk">Öğrendiğin isimler geliyor: der, die ya da das? Olabildiğince çok, olabildiğince doğru. Tuşlar: <kbd>1</kbd> der · <kbd>2</kbd> die · <kbd>3</kbd> das</div>
        ${havuz.length < 8 ? '<div class="kural">Henüz yeterli isim öğrenmedin (en az 8). Birkaç tur sonra gel.</div>' : `<div class="ts-istat" style="grid-template-columns:repeat(2,1fr)"><div><b>${havuz.length}</b><span>isim</span></div><div><b>${rekor}</b><span>rekor</span></div></div>`}
        <div class="ts-btns">${havuz.length >= 8 ? '<button class="btn ana buyuk" data-act="oyun-basla" type="button">Başla <kbd>Enter</kbd></button>' : ''}<button class="btn buyuk" data-git="ana" type="button">Geri</button></div></div>`;
      return;
    }
    if (o.durum === 'oyun') {
      const id = o.sira[o.i % o.sira.length], n = byId[id];
      aktuell = { typ: 'oyun', id };
      const kalan = Math.max(0, OYUN_SN - (now() - o.start) / 1000);
      kart.innerHTML = `<div class="oyun">
        <div class="oyun-ust"><span>⏱️ <b id="oyun-sn">${Math.ceil(kalan)}</b> sn</span><span>✓ <b>${o.dogru}</b></span><span>${o.kombo >= 3 ? `🔥 ${o.kombo}` : ''}</span></div>
        <div class="oyun-kelime${o.son ? ' son-' + o.son : ''}">${esc(n.lemma)}<span>${esc(kurzTr(n.tr))}</span></div>
        ${o.duzelt ? `<div class="oyun-duzelt">${o.duzelt}</div>` : '<div class="oyun-duzelt"></div>'}
        <div class="art-sec">${['der', 'die', 'das'].map((a, i) => `<button class="btn art-btn art-${a}" data-oyun="${a}" type="button"><kbd>${i + 1}</kbd> ${a}</button>`).join('')}</div></div>`;
      return;
    }
    // sonuç
    const yeniRekor = o.dogru > (o.eskiRekor || 0);
    aktuell = { typ: 'oyun', bitti: true };
    const yanlis = [...new Set(o.yanlis)];
    kart.innerHTML = `<div class="tur-sonu"><div class="ts-rozet ${yeniRekor ? 'altin' : ''}" aria-hidden="true">${yeniRekor ? '🏆' : '⏱️'}</div>
      <div class="ts-baslik">${yeniRekor ? 'Yeni rekor!' : 'Süre doldu'}</div>
      <div class="ts-istat" style="grid-template-columns:repeat(3,1fr)"><div><b>${o.dogru}</b><span>doğru</span></div><div><b>%${o.toplam ? Math.round(o.dogru / o.toplam * 100) : 0}</b><span>doğruluk</span></div><div><b>${o.enKombo}</b><span>en iyi kombo</span></div></div>
      ${yanlis.length ? `<div class="ts-grup"><div class="ts-et">karıştırdıkların</div>${yanlis.slice(0, 10).map(id => `<div class="oyun-ders">${artHTML(byId[id])} <span class="soluk">${esc(kurzTr(byId[id].tr))}</span>${regelHTML(byId[id])}</div>`).join('')}</div>` : ''}
      <div class="ts-btns"><button class="btn ana buyuk" data-act="oyun-basla" type="button">Bir daha <kbd>Enter</kbd></button><button class="btn buyuk" data-git="ana" type="button">Bitir</button></div></div>`;
  }
  function oyunBasla() {
    const sira = oyunHavuz(); if (sira.length < 8) return;
    session.oyun = { durum: 'oyun', sira, i: 0, start: now(), dogru: 0, toplam: 0, kombo: 0, enKombo: 0, yanlis: [], eskiRekor: (S.oyun && S.oyun.rekor) || 0 };
    clearTimers();
    const tik = () => {
      const o = session.oyun; if (!o || o.durum !== 'oyun') return;
      const kalan = OYUN_SN - (now() - o.start) / 1000;
      const el = $('#oyun-sn'); if (el) el.textContent = Math.max(0, Math.ceil(kalan));
      const d = $('#ot-dolu'); if (d) d.style.width = Math.max(0, kalan / OYUN_SN * 100) + '%';
      if (kalan <= 0) { oyunBitir(); return; }
      later(tik, 200);
    };
    artOyunRender(); later(tik, 200);
  }
  function oyunCevap(a) {
    const o = session.oyun; if (!o || o.durum !== 'oyun' || !aktuell || !aktuell.id) return;
    const id = aktuell.id, n = byId[id], ok = a === n.art, t = now();
    if (t - o.start > OYUN_SN * 1000) return oyunBitir();
    if (o.sonT && t - o.sonT < 250) return;  // basılı tutma / çift dokunuş sayılmaz
    const dusunulmus = !o.sonT || t - o.sonT >= 400;
    o.sonT = t;
    o.toplam++; o.i++;
    if (ok) { o.dogru++; o.kombo++; o.enKombo = Math.max(o.enKombo, o.kombo); o.son = 'ok'; o.duzelt = ''; ton(o.kombo % 5 === 0 ? 'seri' : 'tik'); titret(8); }
    else { o.kombo = 0; o.son = 'yanlis'; o.yanlis.push(id); o.duzelt = `${artHTML(n)}`; ton('yanlis'); titret([12, 40, 12]); }
    // artikel hafızası (yan kural): günün ilk cevabı ve (vadeli ya da R < 0,9); < 0,4 sn basış ve basılı tutma yok sayılır
    if (dusunulmus && S.items[id] && S.items[id].art) hafizaYaz({ id, sel: {}, bicim: 'artikel', antwort: a, ziel: n.art + ' ' + n.lemma }, { bicim: 'artikel', tip: 'flas', dogru: ok, sure: t - (o.oncekiT || o.start) }, t, { yan: true, log: false });
    o.oncekiT = t;
    // oyun günlük hedefe / seriye sayılmaz (emek harcamadan dolmasın); yalnız artikel kartlarını ilerletir
    const d = heute(); d.oyun = (d.oyun || 0) + 1; heuteM('artoyun').n++; tageTuret(tag());
    xpEkle(ok ? 2 : 0);
    artOyunRender();
  }
  function oyunBitir() {
    const o = session.oyun; if (!o) return;
    o.durum = 'sonuc';
    S.oyun = S.oyun || {}; S.oyun.rekor = Math.max(S.oyun.rekor || 0, o.dogru); S.oyun.son = o.dogru;
    logEintrag({ modus: 'artoyun', id: 'artikel60', item: 'Artikel 60 sn', frage: '', antwort: '', ergebnis: o.dogru > (o.eskiRekor || 0) ? 'rekor' : 'bitti', loesung: '', notiz: `doğru:${o.dogru} | toplam:${o.toplam} | kombo:${o.enKombo} | yanlış:${[...new Set(o.yanlis)].map(label).join(', ')}` });
    save();
    if (o.dogru > (o.eskiRekor || 0)) { konfeti(); ton('tur'); }
    artOyunRender();
  }

  // sekmeler: Bugün · Kelimeler · İlerleme · Diğer (Zayıflar, Geçmiş, Ayarlar Diğer'in altında; #/zayif, #/ayar adresleri çalışır)
  const SEKME_UST = { zayif: 'diger', ayar: 'diger', kayit: 'diger' };
  function zeigView(v) {
    const sv = SEKME_UST[v] || v;
    altKapat();
    document.querySelectorAll('.tabs button').forEach(b => b.setAttribute('aria-selected', b.dataset.v === sv ? 'true' : 'false'));
    document.querySelectorAll('.alt-nav button').forEach(b => { if (b.dataset.v === sv) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
    document.querySelectorAll('.view').forEach(s => { s.hidden = s.id !== 'v-' + v; });
    document.body.classList.toggle('calis-modu', v === 'calis');
    if (v !== 'calis') kart.querySelectorAll('audio').forEach(a => { try { a.pause(); } catch (e) { /* yok */ } });
    document.body.dataset.view = v;
    if (v === 'ana') { renderAna(); window.scrollTo(0, 0); }
    if (v === 'liste') renderListe();
    if (v === 'zayif') renderZayif();
    if (v === 'gecmis') renderGecmis();
    if (v === 'ayar') renderAyar();
    if (v === 'diger') renderDiger();
    if (v === 'kayit') renderKayit();
    if (v === 'calis') { const i = $('#cevap'); if (i) i.focus(); }
    else { window.scrollTo(0, 0); toastBosalt(); }
    // Prüfung sayacı yalnız Çalış görünümündeyken çalışır (çıkınca sınav bırakılmış sayılır, boş sınav loglanmaz)
    if (v !== 'calis' && window.Pruefung && Pruefung.reset) Pruefung.reset();
    if (v !== 'calis' && window.Cumle && Cumle.cik) Cumle.cik();   // atölye: yarım oturum log'a (tur;cumle yarıda)
    // adres: #/liste (öğe kimliğiyle çakışmasın: #liste sayfayı o öğeye kaydırıyordu).
    // Bugün dışındaki görünümler geçmişe bir kayıt ekler: Android geri tuşu uygulamayı kapatmaz, Bugün'e döner (popstate)
    try {
      const adres = v === 'ana' ? location.pathname + location.search : '#/' + v;
      if (gecmisPop) history.replaceState(null, '', adres);
      else if (v === 'ana') {
        if (gecmisItildi) { gecmisItildi = false; gecmisYoksay = true; history.back(); }
        else history.replaceState(null, '', adres);
      } else if (gecmisItildi) history.replaceState({ at: 1 }, '', adres);
      else { history.pushState({ at: 1 }, '', adres); gecmisItildi = true; }
    } catch (e) { /* file:// */ }
  }
  var gecmisItildi = false, gecmisYoksay = false, gecmisPop = false;   // var: zeigView açılışta bu satırdan önce de çağrılabilir
  // geri tuşu: alt sayfa açıksa yalnız onu kapatır; tur / bölüm içindeyse bekleyen cevap işlenir, Bugün'e dönülür
  window.addEventListener('popstate', () => {
    if (gecmisYoksay) { gecmisYoksay = false; return; }
    gecmisItildi = false;
    const gorunen = document.body.dataset.view || 'ana';
    if (!$('#alt-sayfa').hidden) {
      altKapat();
      if (gorunen !== 'ana') { try { history.pushState({ at: 1 }, '', '#/' + gorunen); gecmisItildi = true; } catch (e) { /* yok */ } }
      return;
    }
    if (gorunen === 'ana') return;
    if (gorunen === 'calis' && session.modus === 'pruefung' && window.Pruefung && Pruefung.aktifMi && Pruefung.aktifMi() && !confirm('Sınavı yarıda bırak?')) {
      try { history.pushState({ at: 1 }, '', '#/calis'); gecmisItildi = true; } catch (e) { /* yok */ }
      return;
    }
    gecmisPop = true;
    try { if (gorunen === 'calis') { clearTimers(); cikisNotla(); } zeigView('ana'); } finally { gecmisPop = false; }
  });

  // ================= Olaylar =================
  document.addEventListener('click', e => {
    const b = e.target.closest('.tabs button, .alt-nav button, .marke');
    if (!b || !b.dataset.v) return;
    if (b.dataset.v === 'calis') calisBasla(); else zeigView(b.dataset.v);
  });
  // cevaplanmış ama işlenmemiş soru (sonuç paneli açıkken çıkış): sistem notuyla kaydedilir, cevap kaybolmaz
  function cikisNotla() {
    const q = aktuell;
    if (q && q.typ === 'akt') aktLogYaz(q);
    // turdaki gramer sorusu cevaplanmış ama Devam'a basılmadan X / Escape: cevap Gramer'de notlanır (yoksa log / hayalet / Bilmediklerim kaybolur)
    if (q && q.typ === 'gramTur' && window.Gramer && typeof Gramer.turBitir === 'function') { try { Gramer.turBitir(); } catch (e) { console.warn(e); } }
    if (q && q.done && !q.islendi && q.sonuc) { try { cevapIsle(q, q.sonuc, true); } catch (e) { console.warn(e); } }
  }
  // uygulama gizlenirken / kapanırken: bekleyen cevap işlenir ama ekran kalır (dönünce Devam sonraki karta geçer)
  function arkaPlanNotla() {
    const q = aktuell;
    if (q && q.done && !q.islendi && q.sonuc) { cikisNotla(); if (q.islendi) q.arkaPlan = true; }
  }
  // Prüfung: sınav sürerken çıkış onay ister; giriş ekranında sormaz. Sayaç her çıkışta durur
  const pruefungCik = () => {
    if (window.Pruefung && Pruefung.aktifMi && Pruefung.aktifMi() && !confirm('Sınavı yarıda bırak?')) return false;
    if (window.Pruefung) Pruefung.reset();
    return true;
  };
  $('#calis-kapat').addEventListener('click', () => { if (session.modus === 'pruefung' && aktuell && aktuell.typ === 'pruefung' && !pruefungCik()) return; clearTimers(); cikisNotla(); zeigView('ana'); });
  $('#ses-btn').addEventListener('click', () => { S.einst.ses = !sesAcik(); save(); otRender(); if (sesAcik()) ton('dogru'); });
  $('#ana').addEventListener('click', e => {
    const a = e.target.closest('[data-act-ana]'); if (!a) return;
    const act = a.dataset.actAna;
    if (act === 'basla') calisBasla('akis');
    else if (act === 'kisa') calisBasla('blitz', 8);
    else if (act === 'uzun') calisBasla('akis', 25);
    else if (act === 'kur' && kurPrompt) { kurPrompt.prompt(); kurPrompt.userChoice.finally(() => { kurPrompt = null; renderAna(); }); }
    else if (act === 'kur-gizle') { S.einst.kurGizle = true; save(); renderAna(); }
    else if (act === 'guven-tamam') { session.guvenAcik = false; renderAna(); }
    else if (act === 'blok') blokBasla(a.dataset.blok);
    else if (act === 'sprint-gecis') { (S.ayar4.gosterildi = S.ayar4.gosterildi || {}).sprintGecis = S.sprint && S.sprint.hedef; save(); renderAna(); }
    else if (act === 'gecmis') zeigView('kayit');
    else if (act === 'aski-tamam' || act === 'aski-git') { const k = (S.ayar4.gosterildi || {}).askiKart; if (k) k.ok = true; save(); if (act === 'aski-git') { session.listeSekme = 'aski'; $('#ara').value = ''; zeigView('liste'); } else renderAna(); }
    else if (act === 'notlar-tamam' || act === 'notlar-hepsi') { S.ayar4.fbGorulen = feedbackListe().length; save(); if (act === 'notlar-hepsi') zeigView('kayit'); else renderAna(); }
    else if (act === 'token-kopya') { ghSync(true, { zorla: true }); try { navigator.clipboard.writeText(ghToken()).then(() => toast('Anahtar kopyalandı: ana ekran uygulamasında "Getir"e yapıştır.')); } catch (e) { toast('Kopyalanamadı: Ayarlar → GitHub\'dan al.'); } }
    else if (act === 'getir') {
      const v = ($('#getir-token').value || '').trim(); if (!v) return;
      try { localStorage.setItem('almanca-tekrar-gh', v); } catch (e) { /* yok */ }
      toast('İlerleme GitHub\'dan alınıyor…'); ghLaden().then(() => toast(Object.keys(S.items).length ? 'İlerlemen geldi ✓' : 'Alınamadı: anahtarı ve internet bağlantını kontrol et.', 3500));
    }
  });

  kart.addEventListener('submit', e => {
    e.preventDefault();
    const inp = $('#cevap');
    if (e.target.id === 'paket-form') { if (aktuell && aktuell.warte) paketWeiter(); else if (inp && inp.value.trim()) paketPruefen(inp.value); return; }
    if (!inp || !inp.value.trim() || !aktuell || aktuell.done) return;
    auswerten(inp.value);
  });
  kart.addEventListener('mousedown', e => { if (e.target.closest('.klavye.ic, .kb-chip, .cy-btn')) e.preventDefault(); });
  kart.addEventListener('click', e => {
    const uk = e.target.closest('.klavye.ic button');
    if (uk) { const i = uk.closest('.duzelt-kutu:not(.akt)') ? $('#duzelt-inp') : letzteEingabe && kart.contains(letzteEingabe) && (letzteEingabe.classList.contains('u-luecke') || letzteEingabe.classList.contains('g-inp')) && !letzteEingabe.disabled && !letzteEingabe.readOnly ? letzteEingabe : $('#cevap') || kart.querySelector('.g-inp:not([disabled])'); if (i && !i.readOnly) { const p = i.selectionStart == null ? i.value.length : i.selectionStart; i.value = i.value.slice(0, p) + uk.dataset.c + i.value.slice(i.selectionEnd == null ? p : i.selectionEnd); i.setSelectionRange(p + 1, p + 1); i.focus(); if (i.id === 'duzelt-inp') duzeltKontrol(false); else if (i.dataset && i.dataset.dz != null) aktDuzeltKontrol(i); } return; }
    if (aktuell && aktuell.typ === 'gramTur') { if (gramTurOlay(e, false)) return; }
    if (aktuell && aktuell.mc && !aktuell.offen && !aktuell.done && !e.target.closest('[data-act]')) { mcAufdecken(aktuell); return; }
    const kb = e.target.closest('.kb-chip'); if (kb) { bankaEkle(kb); return; }
    const fv = e.target.closest('[data-fav]');
    if (fv) { const f = S.kalipFav = S.kalipFav || {}; f[fv.dataset.fav] = !f[fv.dataset.fav]; fv.textContent = f[fv.dataset.fav] ? '✓ yazmada' : '+ yazmaya ekle'; fv.classList.toggle('an', !!f[fv.dataset.fav]); save(); return; }
    const ef = e.target.closest('[data-einfuegen]');
    if (ef) { const ta = $('#metin'); if (ta) { const p0 = ta.selectionStart || ta.value.length; const t = ef.dataset.einfuegen.split(' / ')[0].replace(/ …$|…/g, ''); ta.value = ta.value.slice(0, p0) + t + ' ' + ta.value.slice(p0); ta.focus(); ta.dispatchEvent(new Event('input')); } return; }
    const lw = e.target.closest('.lw');
    const ak = e.target.closest('[data-akt]'); if (ak) { aktAktion(ak.dataset.akt); return; }
    const spy = e.target.closest('[data-sprich-yavas]'); if (spy) { sprich(spy.dataset.sprichYavas, 0.65); return; }
    const usec = e.target.closest('[data-unite-sec]'); if (usec) { session.uniteSecili = usec.dataset.uniteSec; uniteRender(); window.scrollTo(0, 0); return; }
    const ut = e.target.closest('[data-utext]'); if (ut) { uTextAc(ut.dataset.utext); return; }
    const umc = e.target.closest('[data-umc]'); if (umc) { uMc(+umc.dataset.umc); return; }
    const um = e.target.closest('[data-um]'); if (um) { uMatch(um.dataset.um); return; }
    const uo = e.target.closest('[data-uo]'); if (uo) { uOrdnen(+uo.dataset.uo); return; }
    const sp = e.target.closest('[data-sprich]'); if (sp) { sprich(sp.dataset.sprich); return; }
    // soru kelimesine dokunma: Almancası gösterilen soruda yeniden oku (Türkçesi gösterilen soruda cevabı ele vermez)
    const sk = e.target.closest('#kart .soru'); if (sk && aktuell && aktuell.id && ['anla', 'metinde', 'artikel', 'kok', 'kokSatz'].includes(aktuell.bicim) && !e.target.closest('button, input, a')) { sprich(label(aktuell.id).replace('sich(D)', 'sich')); return; }
    const ua = e.target.closest('[data-uaufgabe]');
    if (ua) {
      const U = uAktuell(), st = uState(U), a = U.aufgaben.find(x => x.id === ua.dataset.uaufgabe), ta = document.querySelector(`textarea[data-aufgabe="${a.id}"]`), txt = ta.value.trim();
      if (!txt) return;
      (st.texteSchreiben = st.texteSchreiben || {})[a.id] = txt;
      const benutzt = a.woerter.filter(w => txt.toLowerCase().includes(w.replace(/^sich /, '').split(' ').pop().toLowerCase().slice(0, 6)));
      logEintrag({ modus: 'text', id: a.id, item: a.titel, frage: a.de, antwort: txt.replace(/\n+/g, ' ¶ '), ergebnis: 'neu', loesung: '', notiz: `kelime:${txt.split(/\s+/).length} | zorunlu:${benutzt.length}/${a.woerter.length}` });
      // onay düğmenin kendisinde (flash ekranın dışında kalıyordu); ikinci basış çift satır yazmasın
      ua.textContent = 'Kaydedildi ✓ · Claude düzeltir'; ua.disabled = true;
      save(); flash('Kaydedildi. "Sonuçlarıma bak" de, düzelteyim.'); return;
    }
    const fvt = e.target.closest('[data-fvt]');
    if (fvt) { fvTestAntwort(fvt.dataset.fvt); return; }
    if (lw && lw.dataset.fv) { const [id, form, zeit] = lw.dataset.fv.split('|'); const v = vById[id], box = $('#lesen-wort'); document.querySelectorAll('#lesen-text .lw.aktiv').forEach(x => x.classList.remove('aktiv')); lw.classList.add('aktiv'); box.hidden = false; box.innerHTML = `<b>${esc(form)}</b> → <b>${esc(v.anz)}</b> (${esc(v.tr)}) · <b>${esc(zeit)}</b><br>${formen(v).map(f => `${esc(f.et)}: er ${esc(f.soll)}`).join(' · ')}${kalipZeile(id) ? '<br>' + kalipZeile(id) : ''}`; return; }
    if (lw) { lesenWort(lw); return; }
    const ga = e.target.closest('[data-ga]');
    if (ga) { const [i, v] = ga.dataset.ga.split(':'); goetheAntwort(+i, v); return; }
    const ln = e.target.closest('[data-lernen]');
    if (ln) { ogeYarim(ln.dataset.lernen, 'lesen'); save(); ln.replaceWith(Object.assign(document.createElement('span'), { className: 'soluk', textContent: ' eklendi ✓' })); return; }
    const mc = e.target.closest('[data-mc]');
    if (mc) { mcWahl(+mc.dataset.mc); return; }
    if (session.modus === 'gram' && !$('#v-calis').hidden && e.target.closest('[data-g]')) { if (Gramer.klick(e)) return; }
    if (session.modus === 'pruefung' && !$('#v-calis').hidden && e.target.closest('[data-p]')) { if (Pruefung.klick(e)) return; }
    if (session.modus === 'cumle' && !$('#v-calis').hidden && e.target.closest('[data-ca]')) { if (Cumle.klick(e)) return; }
    const oy = e.target.closest('[data-oyun]'); if (oy) { oyunCevap(oy.dataset.oyun); return; }
    const ar = e.target.closest('[data-art]');
    if (ar) { artWahl(ar.dataset.art); return; }
    const ay = e.target.closest('[data-ayir]');
    if (ay) { ayirWahl(+ay.dataset.ayir); return; }
    const a = e.target.closest('[data-act]');
    if (!a) return;
    const act = a.dataset.act;
    if (act === 'devam') ilerle();
    else if (act === 'itiraz') itirazEt();
    else if (act === 'aski' || act === 'aski-geri') askiPanel(act === 'aski-geri');
    else if (act === 'ceviri-kotu') cevPanel();
    else if (act === 'ipucu-ac') ipucuAc();
    else if (act === 'cumle-yardim') cumleYardim();
    else if (act === 'hatirlat-evet') { const sa = $('#a-saat'); S.ayar4.saat = session.hatirlatSaat || sikSaat(); if (sa) sa.value = S.ayar4.saat; save(); googleTakvim(); const h = $('#ts-hatirlat'); if (h) h.remove(); }
    else if (act === 'hatirlat-hayir') { const h = $('#ts-hatirlat'); if (h) h.remove(); }
    else if (act === 'kur' && kurPrompt) { kurPrompt.prompt(); kurPrompt.userChoice.finally(() => { kurPrompt = null; }); }
    else if (act === 'tanit-devam') tanitDevam();
    else if (act === 'tanit-sor') tanitSor();
    else if (act === 'ek-yeni') ekYeniAl();
    else if (act === 'weiss-nicht' || act === 'goster') auswerten('', true);
    else if (act === 'mc-weiss-nicht') mcWahl(-1, true);
    else if (act === 'duzelt-gec') duzeltGec();
    else if (act === 'mc-ac' && aktuell && aktuell.mc && !aktuell.offen) mcAufdecken(aktuell);
    else if (act === 'paket-weiter') paketWeiter();
    else if (act === 'metin-gonder') metinGonder();
    else if (act === 'claude-gonder') { e.target.disabled = true; claudeGonder().then(ok => { if (!ok) e.target.disabled = false; }); }
    else if (act === 'lesen-baska') lesenRender(true);
    else if (act === 'lesen-oku' || act === 'lesen-oku-yavas') { const L = session.lesen; if (L) sprich(L.text.split('\n').slice(0, 12).join('. '), act === 'lesen-oku-yavas' ? 0.75 : 0.95); }
    else if (act === 'fv-test') fvTestStart();
    else if (act === 'u-weiter') uWeiter();
    else if (act === 'u-text-pruef') uTextPruef();
    else if (act === 'u-ordnen-zurueck') uOrdnen('zurueck');
    else if (act === 'u-ordnen-pruef') uOrdnenPruef();
    else if (act === 'fv-weiter') fvWeiter();
    else if (act === 'lesen-fertig') { const L = session.lesen; (S.gelesen = S.gelesen || {})[L.id] = now(); heuteM('lesen').n++; xpEkle(25); logEintrag({ modus: 'lesen', id: L.id, item: L.titel, frage: L.thema, antwort: '', ergebnis: 'gelesen', loesung: '', notiz: L.url }); save(); renderPlan(); lesenRender(true); flash('Okundu ✓ Sıradaki metin.'); }
    else if (act === 'kalip-weiter') { session.kalipSeite = (session.kalipSeite || 0) + 1; kalipRender(); window.scrollTo(0, 0); }
    else if (act === 'kalip-zurueck') { session.kalipSeite = Math.max(0, (session.kalipSeite || 0) - 1); kalipRender(); window.scrollTo(0, 0); }
    else if (act === 'kalip-panel') { const pn = $('#kalip-panel'); pn.hidden = !pn.hidden; }
    else if (act === 'metin-baska') yazmaRender(true);
    else if (act === 'paket-lesen') { aktuell.schritt = 'lesen'; aktuell.gelesen = true; aktuell.schrittStart = now(); paketRender(aktuell); }
    else if (act === 'weiter') zeige();
    else if (act === 'tur-devam') { const b = session.tur && session.tur.boyu; turBaslat(); session.tur.mod = session.modus; if (b) session.tur.boyu = b; zeige(); }
    else if (act === 'oyun-basla') oyunBasla();
  });
  document.addEventListener('click', e => {
    const g = e.target.closest('[data-git]');
    if (g) { zeigView(g.dataset.git); return; }
    const go = e.target.closest('[data-gram-oku]');
    if (go && window.Gramer) { calisBasla('gram'); Gramer.oku(go.dataset.gramOku); return; }
    // Bugün → ikinci iş gramer kartı: Gramer bölümü önerilen konuyla açılır ('ac' giriş · 'derin' boylu boyuna · 'tekrar' set)
    const gi = e.target.closest('[data-gram-is]');
    if (gi) {
      calisBasla('gram');
      const hedef = { dataset: { g: gi.dataset.gramIs, id: gi.dataset.gramId } };
      if (window.Gramer && Gramer.GR && Gramer.GR[gi.dataset.gramId]) { try { Gramer.klick({ target: { closest: () => hedef } }); } catch (err) { /* liste kalır */ } }
      return;
    }
    const b = e.target.closest('[data-modus]');
    if (!b) return;
    calisBasla(b.dataset.modus);
  });

  // ilk dokunuş: tanıtım kartında ses bundan sonra kendiliğinden çalar (tarayıcı izni)
  const etkilesim = () => { session.etkilesim = true; };
  document.addEventListener('pointerdown', etkilesim, { once: true, capture: true });
  document.addEventListener('keydown', etkilesim, { once: true, capture: true });
  // klavye açıkken görünür yükseklik (yazma kutusu klavyenin üstünde kalsın)
  if (window.visualViewport) { const vv = () => document.documentElement.style.setProperty('--vvh', Math.round(visualViewport.height) + 'px'); visualViewport.addEventListener('resize', vv); vv(); }
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !$('#alt-sayfa').hidden) { altKapat(); return; }
    // Bugün'de Enter: ekrandaki birincil düğme (sprintte sıradaki blok: Gramer / Beceri olabilir; 6.11 denetim), yoksa Çalış
    if (!$('#v-ana').hidden && e.key === 'Enter' && !/^(INPUT|SELECT|TEXTAREA|BUTTON)$/.test(e.target.tagName)) { e.preventDefault(); const b = $('#v-ana .basla-btn'); if (b) b.click(); else calisBasla('akis'); return; }
    if ($('#v-calis').hidden || !aktuell) return;
    const q = aktuell;
    const inInput = /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName);
    // doğru cevabın geri sayımı: Boşluk durdurur (sonra Enter / Devam); gramer modülü Boşluk'u yine alır
    if (e.key === ' ' && q.oto && q.oto.dur !== 'elle' && !inInput) { otoDur('elle'); if (q.typ !== 'gramTur') { e.preventDefault(); return; } }
    if (q.typ === 'pruefung') { if (e.key === 'Escape') { e.preventDefault(); if (pruefungCik()) { clearTimers(); zeigView('ana'); } } return; }
    if (e.key === 'Escape' && !(q.typ === 'akt' && q.art === 'angebot')) { e.preventDefault(); clearTimers(); cikisNotla(); zeigView('ana'); return; }
    if (q.typ === 'gram') { if (Gramer.tus(e)) return; return; }
    if (q.typ === 'gramTur') { gramTurOlay(e, true); return; }
    if (q.typ === 'cumle') { Cumle.tus(e); return; }
    if (q.typ === 'oyun') {
      if (e.repeat) return;
      if (!inInput && /^[123]$/.test(e.key) && session.oyun && session.oyun.durum === 'oyun') { e.preventDefault(); oyunCevap(['der', 'die', 'das'][+e.key - 1]); }
      else if (e.key === 'Enter' && !inInput && (!session.oyun || session.oyun.durum !== 'oyun')) { e.preventDefault(); oyunBasla(); }
      return;
    }
    if (q.typ === 'turSonu') {
      // Enter ekrandaki birincil düğme: "Bir tur daha" yoksa (akşam turunda aday kalmadı) Bitir gibi ana sayfaya (8.11)
      if (e.key === 'Enter' && !inInput) { e.preventDefault(); if (q.teklif) ekYeniAl(); else if (q.sebep === 'leer' || !kart.querySelector('[data-act="tur-devam"]')) zeigView('ana'); else { const b = session.tur && session.tur.boyu; turBaslat(); session.tur.mod = session.modus; if (b) session.tur.boyu = b; zeige(); } }
      return;
    }
    if (q.typ === 'akt') {
      if (e.key !== 'Enter') return;
      if (q.wartet) { e.preventDefault(); if (e.repeat) return; if (e.target.dataset && e.target.dataset.dz != null) { aktDuzeltKontrol(e.target); if (!devamHazir(q)) return; } aktWeiter(); return; }
      if (e.target.classList && e.target.classList.contains('u-luecke')) { e.preventDefault(); const nx = document.querySelector(`.u-luecke[data-al="${+e.target.dataset.al + 1}"]`); if (nx) nx.focus(); else aktPruef(); return; }
      return;
    }
    if (q.typ === 'unite') {
      const st = uState(uAktuell()), sel = st.aktuell;
      if (e.key === 'Enter') {
        if (e.target.classList && e.target.classList.contains('u-luecke')) { e.preventDefault(); const nx = document.querySelector(`.u-luecke[data-ul="${+e.target.dataset.ul + 1}"]`); if (nx) nx.focus(); else uTextPruef(); return; }
        if (e.target.tagName === 'TEXTAREA') return;
        e.preventDefault();
        if (q.wartet || (sel && sel.stufe === 'intro') || (sel && sel.art === 'match' && Object.keys(sel.paare || {}).length === sel.ids.length)) { uWeiter(); return; }
        if (e.target.id === 'cevap') { uEingabe(); return; }
        return;
      }
      if (sel && sel.art === 'item' && ['mc', 'mcrev', 'art'].includes(sel.stufe) && sel.cevap == null && !inInput && /^[1-4]$/.test(e.key) && +e.key <= sel.opts.length) { e.preventDefault(); uMc(+e.key - 1); return; }
      return;
    }
    if (q.typ === 'lesen' && session.modus === 'fiilmetin' && e.key === 'Enter' && document.querySelector('[data-act="fv-weiter"]')) { e.preventDefault(); fvWeiter(); return; }
    if (q.typ === 'lesen' && session.modus === 'fiilmetin' && /^[1-4]$/.test(e.key)) { const b = document.querySelectorAll('[data-fvt]:not([disabled])')[+e.key - 1]; if (b) { e.preventDefault(); fvTestAntwort(b.dataset.fvt); return; } }
    if (q.typ === 'yazma' || q.typ === 'lesen' || q.typ === 'kalip') return;
    if (q.typ === 'leer' && e.key === 'Enter' && !inInput) { e.preventDefault(); if (q.teklif) ekYeniAl(); return; }
    if (q.typ === 'tanit') { if (e.key === 'Enter' && !inInput) { e.preventDefault(); if (!e.repeat) tanitDevam(); } return; }
    if (q.typ === 'paket') {
      if (e.key === 'Enter' && (!inInput || q.warte)) { e.preventDefault(); paketWeiter(); }
      return;
    }
    // cevaplandı: Enter = Devam (doğruda zaten kendiliğinden geçer); not tuşları yok, not sistemin
    // düzeltme kutusunda Enter: önce denetim (doğruysa ve kilit bittiyse devam); basılı tutulan Enter (repeat) hiçbir şey yapmaz
    if (q.done && !q.islendi && e.target.id === 'duzelt-inp') { if (e.key === 'Enter') { e.preventDefault(); if (!e.repeat && (q.duzelt && q.duzelt.ok ? true : duzeltKontrol(true))) ilerle(); } return; }
    if (q.done && (!q.islendi || q.arkaPlan)) { if (e.key === 'Enter') { e.preventDefault(); if (!e.repeat) ilerle(); } return; }
    if (q.mc) {
      if (inInput) return;
      if (/^[1-6]$/.test(e.key) && +e.key <= q.optionen.length) { e.preventDefault(); mcWahl(+e.key - 1); }
      else if (e.key === '0') { e.preventDefault(); mcWahl(-1, true); }
      else if ((e.key === ' ' || e.key === 'Enter') && !q.offen) { e.preventDefault(); if (!e.repeat) mcAufdecken(q); }
      return;
    }
    if (q.artFrage) {
      const a = { 1: 'der', 2: 'die', 3: 'das' }[e.key]; if (a) { e.preventDefault(); artWahl(a); }
      return;
    }
    if (q.ayir) { if (/^[12]$/.test(e.key) && !inInput) { e.preventDefault(); ayirWahl(+e.key - 1); } return; }
  });

  // ä kısayolları
  const KURZ = { 'a:': 'ä', 'o:': 'ö', 'u:': 'ü', 's:': 'ß', 'A:': 'Ä', 'O:': 'Ö', 'U:': 'Ü' };
  kart.addEventListener('input', e => {
    const i = e.target; if (!cevapKutusu(i)) return;
    const pos = i.selectionStart, two = i.value.slice(pos - 2, pos);
    if (KURZ[two]) { i.value = i.value.slice(0, pos - 2) + KURZ[two] + i.value.slice(pos); i.setSelectionRange(pos - 1, pos - 1); }
    if (i.id === 'duzelt-inp') duzeltKontrol(false);
    else if (i.dataset && i.dataset.dz != null) aktDuzeltKontrol(i);
  });
  $('#umlaut').addEventListener('mousedown', e => e.preventDefault());
  $('#umlaut').addEventListener('click', e => {
    const b = e.target.closest('button'); const i = letzteEingabe && document.body.contains(letzteEingabe) ? letzteEingabe : $('#cevap');
    if (!b || !i || i.disabled) return;
    const p = i.selectionStart; i.value = i.value.slice(0, p) + b.dataset.c + i.value.slice(i.selectionEnd); i.setSelectionRange(p + 1, p + 1); i.focus();
  });

  $('#ara').addEventListener('input', renderListe);
  $('#tur').addEventListener('change', renderListe);
  $('#seviye-sekme').addEventListener('click', e => { const b = e.target.closest('[data-sekme]'); if (!b) return; session.listeSekme = b.dataset.sekme; renderListe(); });
  // Kelimeler / Zayıflar satırı → alt sayfa
  document.addEventListener('click', e => {
    const o = e.target.closest('[data-oge]'); if (o) { ogeSayfa(o.dataset.oge); return; }
    if (e.target.closest('[data-alt-kapat]') || e.target.id === 'alt-sayfa') altKapat();
  });  document.addEventListener('click', e => {
    const b = e.target.closest('[data-aski-al], [data-aski-geri]'); if (!b) return;
    const id = b.dataset.askiAl || b.dataset.askiGeri;
    if (b.dataset.askiAl) { if (askiyaAl(id, 'el')) toast(`${esc(label(id))} askıya alındı: artık sorulmaz.`); }
    else if (askidanGeriAl(id)) toast(`${esc(label(id))} geri alındı: yine tekrar edilir.`);
    if (!$('#alt-sayfa').hidden) ogeSayfa(id);
    if (!$('#v-liste').hidden) renderListe();
  });
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-add]'); if (!b) return;
    ogeYarim(b.dataset.add, 'liste');   // yeni sıranın başına
    save();
    if (!$('#alt-sayfa').hidden) ogeSayfa(b.dataset.add);
    if (!$('#v-liste').hidden) renderListe();
  });
  function setModus(m) {
    if (!MODI[m]) m = 'akis';
    session.modus = m;
    if (m === 'artoyun') session.oyun = null;
    $('#odak').value = m;
    themaUI();
    try { localStorage.setItem('almanca-tekrar-bolum', JSON.stringify({ m, tag: tag() })); } catch (e) { /* yok */ }
    renderHedef();
  }
  function themaUI() {
    const sel = $('#thema-sec');
    if (!sel) return;
    sel.hidden = session.modus !== 'thema';
    if (sel.hidden) return;
    sel.innerHTML = THEMEN.map(t => { const n = t.items.filter(id => S.items[id]).length; return `<option value="${t.id}">${esc(t.tr)} · ${esc(t.de)} (${n}/${t.items.length})</option>`; }).join('');
    sel.value = themaId();
  }
  $('#thema-sec').addEventListener('change', e => { S.einst.thema = e.target.value; save(); session.tur = null; themaUI(); zeige(); });
  $('#zayif-basla').addEventListener('click', () => { setModus('zayif'); zeigView('calis'); zeige(); });
  $('#odak').addEventListener('change', e => { setModus(e.target.value); zeige(); });

  $('#v-ayar').addEventListener('click', e => {
    if (e.target.closest('[data-ses-ornek]')) { _ses = null; sprich(SES_ORNEK); return; }
    const b = e.target.closest('[data-ayar] button'); if (!b) return;
    const ad = b.parentElement.dataset.ayar, v = +b.dataset.val;
    if (ad === 'ret') { S.einst.ret = v || 0.85; S.einst.retSecildi = true; }
    else if (ad === 'yeni') { S.ayar4.yeniGunluk = Math.max(2, Math.min(10, v || 6)); S.ayar4.secildi = true; }
    else if (ad === 'seshiz') { S.einst.sesHiz = SES_HIZLAR.includes(v) ? v : 0.9; sprich(SES_ORNEK); }
    else if (ad === 'otogecis') S.einst.otoGecis = OTO_SECENEK.includes(v) ? v : OTO_VARSAYILAN;
    else if (ad === 'ilksoru') S.einst.ilkSoru = v === 2 ? 'yarin' : 'gun';
    else if (ad === 'gramsev') { const yeni = v === 2 ? 'B2' : 'B1'; if (S.einst.gramSeviye !== yeni) logEintrag({ modus: 'akt', id: 'gramSeviye', item: '', frage: '', antwort: yeni, ergebnis: 'ayar', loesung: '', notiz: '' }); S.einst.gramSeviye = yeni; }
    else if (ad === 'hedef') { S.ayar4.turHedef = Math.max(1, Math.min(8, v || 2)); S.ayar4.secildi = true; }
    save(); renderAyar();
  });
  $('#a-saat').addEventListener('change', e => {
    const m = /^(\d{1,2})[:.]?(\d{2})$/.exec(e.target.value.trim());
    if (m && +m[1] < 24 && +m[2] < 60) { S.ayar4.saat = String(+m[1]).padStart(2, '0') + ':' + m[2]; save(); }
    e.target.value = S.ayar4.saat || sikSaat();
  });
  $('#v-ayar').addEventListener('change', e => {
    const id = e.target.id || '';
    const m = id.slice(2);
    void m;
    if (id === 'a-turhedef') S.ayar4.turHedef = Math.max(1, Math.min(8, +e.target.value || 3));
    else if (id === 'a-yeni') S.ayar4.yeniGunluk = Math.max(2, Math.min(10, +e.target.value || 6));
    else if (id === 'a-ret') { S.einst.ret = +e.target.value || 0.85; S.einst.retSecildi = true; }
    else if (id === 'a-tur') { S.einst.tur = +e.target.value; otRender(); }
    else if (id === 'a-ses') S.einst.ses = !!e.target.checked;
    else if (id === 'a-sesadi') { S.einst.sesAdi = e.target.value || null; _ses = null; sprich(SES_ORNEK); }
    else if (id === 'a-titresim') S.einst.titresim = !!e.target.checked;
    else if (id === 'a-saat') return;
    else if (id === 'a-sprint' || id === 'a-sprint-tarih') {
      const sp = S.sprint = S.sprint || Object.assign({}, SPRINT0, { acik: false });
      if (id === 'a-sprint') sp.acik = !!e.target.checked;
      else if (/^\d{4}-\d\d-\d\d$/.test(e.target.value)) { sp.hedef = e.target.value; sp.son_yeni = gunEkle(sp.hedef, -4); }
      sp.z = now();   // elle değişiklik: cihazlar arası birleştirmede en son değiştirilen kazanır (Kern.birlestir)
      save(); renderAyar(); return;
    }
    else return;
    save(); renderHedef(); renderPlan();
  });
  $('#klasor').addEventListener('click', ordnerVerbinden);
  $('#a-hatirlat').addEventListener('click', hatirlaticiIndir);
  $('#a-gtakvim').addEventListener('click', googleTakvim);
  $('#gh-token').value = ghToken() ? '••••••••' : '';
  if (ghToken()) ghDurum('Anahtar kayıtlı: cevaplar GitHub\'a yazılıyor.');
  $('#gh-kaydet').addEventListener('click', async () => {
    const v = $('#gh-token').value.trim();
    if (!v || v.startsWith('•')) return;
    try { localStorage.setItem('almanca-tekrar-gh', v); } catch (e) { /* yok */ }
    $('#gh-token').value = '••••••••';
    ghDurum('Deneniyor…');
    try { await ghApi(''); S.ghPending = S.log.slice(); save(); await ghSync(true, { zorla: true }); }
    catch (e) { ghDurum('Anahtar çalışmadı: ' + e.message); }
  });
  $('#gh-simdi').addEventListener('click', () => ghSync(true, { zorla: true }));
  $('#v-ayar').addEventListener('click', e => {
    const b = e.target.closest('[data-unite-ac]'); if (!b) return;
    const U = UNITEN.find(u => u.id === b.dataset.uniteAc); if (!U) return;
    const st = uState(U);
    st.aktiv = !uOffen(U);   // kalıcı (uOffen bunu okur); U nesnesine dokunulmaz
    save(); renderAyar(); renderPlan(); if (!$('#v-ana').hidden) renderAna();
    toast(st.aktiv ? `${U.titel}: açıldı, yeni kelimeleri Çalış'ta gelir.` : `${U.titel}: kapatıldı.`);
  });
  $('#gh-claude').addEventListener('click', e => { e.target.disabled = true; claudeGonder().then(() => { e.target.disabled = false; }); });
  // A1 + modal fiiller: bilinen say (öğrencinin bilmediği dört kelime hariç). İsimlerde yalnız artikel sorulur,
  // ama bariz artikeller atlanır: -e / -ung / -heit / -keit / -ion … kuralına uyan die'ler, -in ile biten kadın isimleri,
  // erkek meslek ve aile isimleri (der), das Bier / das Wasser. Fiilde çekim (1 aya yayılı). Tekrar basılırsa düzeltir.
  const A1_HARIC = new Set(['Bahnsteig', 'Gleis', 'Postleitzahl', 'Stadtplan']);
  const A1_DER_PERSON = new Set(['Arzt', 'Chef', 'Kellner', 'Kollege', 'Lehrer', 'Schüler', 'Student', 'Verkäufer', 'Mann', 'Herr', 'Junge', 'Vater', 'Bruder', 'Sohn', 'Opa', 'Freund', 'Nachbar', 'Türke']);
  function artikelBariz(n) {
    if (n.regel && n.regel[1] === n.art && ['e', 'ung', 'heit', 'keit', 'schaft', 'ion', 'tät', 'ei'].includes(n.regel[0])) return true;
    if (n.art === 'die' && /in$/.test(n.lemma) && NL.some(m => m.art === 'der' && m.lemma + 'in' === n.lemma.replace(/ä/, 'a'))) return true;
    if (n.art === 'die' && /in$/.test(n.lemma) && NL.some(m => m.art === 'der' && n.lemma.startsWith(m.lemma.replace(/e$/, '')))) return true;
    if (n.art === 'der' && A1_DER_PERSON.has(n.lemma)) return true;
    return n.art === 'das' && /^(Bier|Wasser)$/.test(n.lemma);
  }
  $('#a1-bekannt').addEventListener('click', () => {
    const t = now();
    const modal = /^(können|müssen|dürfen|sollen|wollen|mögen|möchten)$/;
    const ids = NL.filter(n => n.tier === 1).map(n => n.id).concat(VERBEN.filter(v => v.tier === 1 || modal.test(v.inf)).map(v => v.id), WOERTER.filter(w => w.tier === 1).map(w => w.id));
    let n = 0, art = 0, bariz = 0, stamm = 0;
    ids.forEach((id, i) => {
      const k = kind(id);
      if (k === 'n' && A1_HARIC.has(byId[id].lemma)) {
        // daha önce yanlışlıkla bilinen sayıldıysa geri al: normal yeni kelime olarak gelsin
        if (S.items[id] && S.items[id].quelle === 'a1' && !(S.items[id].m && S.items[id].m.S)) delete S.items[id];
        return;
      }
      if (S.items[id] && S.items[id].quelle !== 'a1') { S.items[id].a1 = true; return; }
      if (!S.items[id]) { S.items[id] = { seit: t, bekannt: true, a1: true, quelle: 'a1' }; n++; }
      // isim: yalnız artikel hafızası (bariz artikeller atlanır), 2 haftaya yayılı vade
      if (k === 'n' && !byId[id].plOnly) {
        const it = S.items[id];
        if (artikelBariz(byId[id])) bariz++;
        else { if (!it.art) it.art = { S: 2, D: 5, last: t, due: t + (art % 14) * DAY + (i % 24) * 3600000, reps: 1, lapses: 0, lastG: 3 }; art++; }
      }
      // düzensiz fiil: kök (formları görüldü sayılır; yeni kök sırayla açılır)
      const v = vById[id];
      if (k === 'v' && v.stark && v.frmDrill) { S.kok = S.kok || {}; if (!S.kok[v.base]) { S.kok[v.base] = { ornek: id, yeni: 1 }; stamm++; } (S.formGesehen = S.formGesehen || {})[id] = true; }
    });
    save();
    logEintrag({ modus: 'a1', id: '', item: '', frage: '', antwort: '', ergebnis: 'bekannt', loesung: '', notiz: `${n} öğe bilinen sayıldı; ${art} artikel sorulacak, ${bariz} bariz artikel atlandı` });
    $('#a1-durum').textContent = `${n} öğe bilinen sayıldı. ${art} ismin artikeli 2 haftaya yayılarak sorulacak, ${bariz} bariz artikel atlandı, ${stamm} düzensiz fiilin kökü sıraya girdi. Bahnsteig, Gleis, Postleitzahl, Stadtplan normal öğrenilecek.`;
  });
  $('#gh-yukle').addEventListener('click', ghLaden);
  $('#log-indir').addEventListener('click', () => herunterladen('log.csv', '﻿' + CSV_KOPF + '\n' + S.log.map(csvZeile).join('\n') + '\n', 'text/csv;charset=utf-8'));
  $('#yedek-indir').addEventListener('click', () => herunterladen('zustand.json', JSON.stringify(S), 'application/json'));
  $('#yedek-yukle').addEventListener('change', async e => {
    const f = e.target.files[0]; if (!f) return;
    try { S = normalize(JSON.parse(await f.text())); kernAc(); save(); renderAyar(); renderHedef(); zeige(); }
    catch (err) { $('#klasor-durum').textContent = 'Dosya okunamadı: ' + err.message; }
  });
  $('#sifirla').addEventListener('click', () => { $('#sifirla-onay').hidden = false; });
  $('#sifirla-hayir').addEventListener('click', () => { $('#sifirla-onay').hidden = true; });
  $('#sifirla-evet').addEventListener('click', () => {
    S = normalize({}); save(); $('#sifirla-onay').hidden = true; renderHedef(); zeige();
  });

  // ================= Başlat =================
  // Gramer bölümü (js/gramer.js): uygulama yardımcıları
  const gramTurAcik = () => !!(aktuell && aktuell.typ === 'gramTur');
  (function gramerBagla() {
    const labelIdx = {};
    try { NL.forEach(n => { labelIdx[label(n.id)] = n.id; }); VERBEN.forEach(v => { labelIdx[v.anz || v.inf] = v.id; if (v.inf) labelIdx[v.inf] = labelIdx[v.inf] || v.id; }); WOERTER.forEach(w => { labelIdx[w.de] = w.id; }); } catch (e) { console.warn(e); }
    Gramer.init({
      S: () => S, save, logEintrag, bilmedik: bilmedikIsle, xpEkle: n => { if (!gramTurAcik()) xpEkle(n); }, heuteM, toast, sprich, esc, deHTML, now, tag, FSRS, G, later, konfeti, tastatur, devamBtn, otoMs,
      kart: () => kart, ret: () => S.einst.ret, durum: t => { const d = $('#durum-satiri'); if (d) d.innerHTML = t; }, umlaut: UMLAUT_IC,
      // turdaki gram sorusunda (gramTur) sayaç / puan / fx uygulamanın (gramTurBitti): Gramer çağırsa da iki kez sayılmasın
      fx: u => { if (!gramTurAcik()) fxCevap(u); }, soruSayisi: () => session.q, odakla: () => !!(window.matchMedia && matchMedia('(hover: hover)').matches),
      aktifKapitel: () => { const U = uAktivler()[0]; return U && U.kapitel ? 'K' + U.kapitel : null; },
      birikme: () => faellig().length > 1.2 * kota().kap,
      kelimeAnlam: w => { const id = labelIdx[w]; return id ? trOf(id) : ''; }, kelimeGesehen: w => { const id = labelIdx[w]; return !id || !!S.items[id]; },
      sayac: urteil => { if (gramTurAcik()) return; const d = heute(); d.n++; d[urteil] = (d[urteil] || 0) + 1; session.q++; gunSayac(tageTuret(tag())); if (session.tur && !session.tur.bitti) { session.tur.n++; session.tur[urteil]++; otRender(); } },
      leech: (id, ad) => logEintrag({ modus: 'leech', id, item: ad, frage: '', antwort: '', ergebnis: 'takiliyor', loesung: '', notiz: 'gramer' }),
    });
  })();
  // Cümle atölyesi (js/cumle.js): uygulama yardımcıları; Kern hafızasına yazmaz, yalnız log + gün sayacı
  (function cumleBagla() {
    if (!window.Cumle) return;
    Cumle.init({
      S: () => S, save, logEintrag, bilmedik: bilmedikIsle, xpEkle, heuteM, toast, sprich, esc, deHTML, deItemHTML, harfFark, now, tag, G, later, konfeti, tastatur, devamBtn, otoMs,
      kart: () => kart, durum: t => { const d = $('#durum-satiri'); if (d) d.innerHTML = t; }, fx: u => fxCevap(u), umlaut: UMLAUT_IC,
      kind, label, trOf, wortLuecke, hilfe: (de, id) => hilfeHTML(de, id), karismaTablosu, cinsEk, cinsNot: cinsNotHTML,
      sayac: urteil => { const d = heute(); d.n++; if (urteil) d[urteil] = (d[urteil] || 0) + 1; session.q++; gunSayac(tageTuret(tag())); },
    });
  })();
  (function pruefungBagla() {
    Pruefung.init({ S: () => S, save, logEintrag, xpEkle, heuteM, toast, sprich, esc, now, tag, zeitStr, konfeti, tastatur, kart: () => kart,
      durum: t => { const d = $('#durum-satiri'); if (d) d.innerHTML = t; }, kalipHTML: a => yazmaKalipHTML(a), senkron: () => ghSync(true) });
  })();
  (function willkommen() {
    // ara verdiysen: önce birikmişler, kısa tur önerisi
    const tage = Object.keys(S.tage).filter(k => S.tage[k].n > 0).sort();
    const letzter = tage.filter(k => k < tag()).pop();
    if (letzter) {
      const pause = Math.round((new Date(tag()) - new Date(letzter)) / DAY);
      if (pause >= 2) { session.donusBonus = true; mesajEkle('Tekrar hoş geldin! İlk tur çift puan; en iyi hatırladıkların önce gelir.'); }
    }
  })();
  if (!S.retGoc) { if (!S.einst.retSecildi && (S.einst.ret == null || S.einst.ret === 0.9)) S.einst.ret = 0.85; S.retGoc = true; save(); }
  // v5 göçü retGoc'tan SONRA (vadeler son hedef hatırlamayla). Spesifikasyon §8 sırası: ilk göçte, anahtar varsa önce GitHub'daki
  // durum çekilip birleştirilir (en çok 5 sn), göç birleşmiş durumda çalışır: başka cihazın henüz çekilmemiş cevapları göçe girer,
  // uzak zaten göçmüşse ikinci 'akt;goc4' satırı yazılmaz. Çekme zaman aşımına uğrarsa göç yerelde çalışır; geç gelen birleştirme
  // kernAc'i yeniden çalıştırır ve v3Yetis göçün görmediği kartları (kartenV3'e göre) uygular.
  let ghCekZaman = 0, acilisBitti = false;
  const ilkGocBekle = !S.goc4 && !!ghToken() && (Object.keys(S.karten).length > 0 || Object.keys(S.items).length > 0);
  if (ilkGocBekle) {
    ghCekZaman = now();
    { const d = $('#durum-satiri'); if (d) d.textContent = 'GitHub\'daki ilerleme alınıyor…'; }
    // bekleme görünür olsun (Bugün ekranı henüz çizilmedi; alt gezinti de beklesin)
    { const a = $('#ana'); if (a) a.innerHTML = '<div class="ana-kart"><div class="buyuk">İlerlemen getiriliyor…</div><div class="soluk">GitHub\'daki kayıt bu cihazdakiyle birleştiriliyor (en çok birkaç saniye).</div></div>'; }
    { const n = document.querySelector('.alt-nav'); if (n) n.style.pointerEvents = 'none'; }
    const cek = ghCek(true).catch(() => false);
    Promise.race([cek, new Promise(r => setTimeout(r, 5000))]).then(baslat, baslat);
    cek.then(d => { if (d && acilisBitti && !$('#v-ana').hidden) renderAna(); });   // zaman aşımından sonra gelirse ekranı yenile
  } else baslat();
  function baslat() {
  if (acilisBitti) return; acilisBitti = true;
  { const d = $('#durum-satiri'); if (d && /alınıyor…$/.test(d.textContent)) d.textContent = ''; }
  { const n = document.querySelector('.alt-nav'); if (n) n.style.pointerEvents = ''; }
  kernAc(); sprintKur(); save();
  seriBakim();
  if (session.donduruldu) mesajEkle(`❄️ Seri dondurucu kullanıldı: kaçırdığın ${session.donduruldu} gün serini bozmadı.`);
  const start = (location.hash || '').replace(/^#\/?/, '');
  zeigView(['zayif', 'liste', 'gecmis', 'ayar', 'diger', 'kayit'].includes(start) ? start : 'ana');
  // başka cihazda çalışıldıysa: açılışta ve uygulamaya dönünce GitHub'daki ilerlemeyle birleştir
  const ghCekVeCiz = () => {
    if (!ghToken() || now() - ghCekZaman < 60000) return;
    ghCekZaman = now();
    ghCek(true).then(d => { if (d && !$('#v-ana').hidden) renderAna(); });
  };
  ghCekVeCiz();
  // gün değişimi: uygulama arka planda açık kalıp ertesi gün dönülünce de seri / yayma / Bugün ekranı yenilenir
  let sonGun = tag();
  function gunKontrol() {
    if (tag() === sonGun) return;
    sonGun = tag();
    seriBakim();
    // sürmekte olan tur (gece yarısını geçen) bozulmaz: tanıtım sırası ve kuyruk kalır, tur sonunda log satırı yazılır
    if (session.tur && (session.tur.bitti || !session.tur.n)) session.tur = null;
    if (!$('#v-ana').hidden) renderAna(); else renderHedef();
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { gunKontrol(); ghCekVeCiz(); } });
  window.addEventListener('focus', gunKontrol);
  window.addEventListener('pageshow', gunKontrol);
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(e => console.warn('service worker', e)));
    let sonKontrol = 0, yeniSurum = false;
    // ilk kurulumda (sayfayı henüz SW yönetmiyorken) gelen ilk controllerchange güncelleme değildir; sonrakilerin hepsi güncellemedir
    let ilkKurulum = !navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (ilkKurulum) { ilkKurulum = false; return; }
      yeniSurum = true;
      yenileGoster();
    });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) { save(); return; }
      if (yeniSurum && !$('#v-ana').hidden && !session.tur) { location.reload(); return; }
      // sayfa görünür olunca yeni sürüm var mı bak (en çok dakikada bir)
      if (now() - sonKontrol > 60000) { sonKontrol = now(); navigator.serviceWorker.getRegistration().then(r => r && r.update()).catch(() => {}); }
    });
  }
  // ana ekran kısayolları: ?tur=kisa (klavyesiz 8), ?tur=artikel (Artikel 60 sn)
  try {
    const sp = new URLSearchParams(location.search), tp = sp.get('tur');
    if (tp) { sp.delete('tur'); history.replaceState(null, '', location.pathname + (sp.toString() ? '?' + sp : '') + location.hash); }
    if (tp === 'kisa') setTimeout(() => calisBasla('blitz', 8), 0); else if (tp === 'artikel') setTimeout(() => calisBasla('artoyun'), 0);
  } catch (e) { /* yok */ }
  try { if (navigator.storage && navigator.storage.persist) navigator.storage.persisted().then(p => p || navigator.storage.persist()).catch(() => {}); } catch (e) { /* yok */ }
  // Kapanmış ünite: ünitede çalıştığın (basamağa giren) kelimeler tekrar sistemine; çalışmadıkların alınmaz (B1 listesindeyse sırası gelince gelir)
  (function uniteSchliessen() {
    const t = now();
    UNITEN.forEach(U => {
      const st = S.unite && S.unite[U.id];
      if (!uZu(U) || !st || st.uebernommen) return;
      const gearbeitet = U.items.filter(it => st.idx[it.id] != null || st.done[it.id]);
      const alinan = [], ohne = [];
      gearbeitet.forEach(it => {
        const id = uMainId(it);
        if (!id) { ohne.push(it.de); return; }
        if (ogeYarim(id, 'unite')) alinan.push(label(id));
      });
      st.uebernommen = true; st.ohne = ohne; st.alinan = alinan;
      logEintrag({ modus: 'unite', id: U.id + ':ende', item: U.titel, frage: 'ünite kapandı', antwort: alinan.join(', '), ergebnis: 'gelesen', loesung: '', notiz: `alındı:${alinan.length} listede yok:${ohne.length}` });
      mesajEkle(`Ünite kapandı: çalıştığın ${alinan.length} kelime tekrar listene eklendi (${alinan.slice(0, 6).join(', ')}${alinan.length > 6 ? ' …' : ''}). Çalışmadıkların eklenmedi.`);
      save();
    });
  })();
  (function startModus() {
    // aynı gün içinde son bölüm; yeni günde planın ilk bitmemiş adımı
    let m = null;
    try { const x = JSON.parse(localStorage.getItem('almanca-tekrar-bolum') || 'null'); if (x && x.tag === tag()) m = x.m; } catch (e) { /* eski biçim */ }
    if (!S.akisEingefuehrt) { S.akisEingefuehrt = true; m = null; save(); }  // tek akışa geçiş: ilk açılışta Çalış
    setModus(m && MODI[m] ? m : 'akis');
  })();
  // açılışta soru yalnız Çalış görünürken seçilir (gizli zeige() tur hakkı yemesin)
  // önceki oturumda cevaplanmış ama işlenmemiş soru (sonuç paneli açıkken uygulama arka planda kapatıldı): hafıza + log + gün sayacı
  (function bekleyenIsle() {
    let r = null; try { r = JSON.parse(localStorage.getItem(BEKLEYEN_KEY) || 'null'); } catch (e) { r = null; }
    bekleyenSil();
    if (!r || !r.id || !r.sonuc || !(byId[r.id] || vById[r.id] || wById[r.id]) || !(now() - r.t < 3 * DAY) || r.t > now() + 5 * 60000) return;
    const m0 = session.modus;
    try {
      if (r.modusB && MODI[r.modusB]) session.modus = r.modusB;
      const h = hafizaYaz(r, r.sonuc, r.t, { ek: 'arka planda kapandı', zeit: r.t });
      // gün sayacı yalnız aynı öğrenme günündeyse (dün kapanıp bugün açıldıysa dünün cevabı bugünün hedefine sayılmaz)
      if (Kern.gun4(r.t) === Kern.gun4(now())) { r.ungezaehlt = h.sayilmadi; zaehlen(r, h.ergebnis); }
      if (r.kontext) kxEkle(r.id, r.kontext, r.t);
      if (r.ipucuTur) (S.ipTur = S.ipTur || {})[r.id] = r.ipucuTur;
      if (r.yoklama) { if (h.ergebnis !== 'falsch' && !r.bos) yoklamaBildi(r.id, r, h, r.t); }
      else if (h.ergebnis === 'falsch' && !KOK_BICIM.has(r.bicim) && r.modus !== 'stamm' && r.bicim !== 'ayir') leechPruefen(r.id);
    } catch (e) { console.warn('bekleyen cevap işlenemedi', e); }
    finally { session.modus = m0; save(); }
  })();
  if (!$('#v-calis').hidden) zeige();
  ordnerLaden();
  window.__tekrar = { Kern: window.Kern, CODE_SURUM, seri: { say: () => seriSay(), bakim: () => seriBakim(), durum: () => seriDurum() }, get S() { return S; }, get aktuell() { return aktuell; }, starte: (m, boyu) => calisBasla(m, boyu), get tur() { return session.tur; }, get ot() { return session.ot; },
    saat: ms => { saatOfs += +ms || 0; return now(); }, kota, aksamDurum, UNITE_IT: uById, satzPool, kontextSaetze, formIdx, aktSaetze, wortSuchen, kind, deHTML, gunOzeti, hafizaYaz, fvImSatz, ikinciIs, ifadeBosPruef, bosAlts, secTest: () => sec(), tag, zeitStr, logGun, faellig, gueltig, wortLuecke, uMainId, uKand, UNITEN, VERBEN, byId, wById, pById, G,
    toast, konfeti, mesajEkle, karismaTablosu, optionen, optionenDE, duzen1411, onarimSinif, ilerleme: () => Kern.ilerleme(S, now()),
    // test (cümle çeşitliliği): cümle seçimi, geçmiş, yazma ipucu türü, kök cümlesi
    satzWahl, tazeCumle, kxSay, kxEkle, yazIpucu, frageYaz, kokSatz: id => frageStammSatz(vById[id]),
    // test: Kern seçimi (sel) ile soruyu doğrudan çiz (artOb / kalip / ayir / kok …); ayirCiftleri, artSetKur
    soruGoster: sel => { const q = frage(Object.assign({ b: 0, tur: 'm', kaynak: 'test' }, sel)); if (!q) return null; aktuell = q; render(q); return { bicim: q.bicim, typ: q.typ, ziel: q.ziel, frageText: q.frageText }; },
    // test: artikel kural kartı (5.12: cevaptan sonra, ardından soru yok); önce bir tur başlatılmış olmalı
    bonusYeni: () => bonusYeni(),
    kuralKartAc: id => kuralKartGoster(id),
    ayirCiftleri: () => ayirCiftleri(), ayirKoy: () => { session.ot.ayirVar = false; return ayirKoy(session.ot); },
    // test: metin etkinliğini (art 'luecke') doğrudan aç; adaylar = hafızası olan öğeler (14.11: dikte kaldırıldı)
    metinAc: art => { const ad = Object.keys(S.items).filter(id => S.items[id].m && S.items[id].m.S && kind(id) !== 'p').slice(0, 40); const q = metinKur({ tur: 'metin', adaylar: ad }); if (!q || (art && q.art !== art)) return false; aktuell = q; render(q); return true; },
    // test: verilen seçimle soruyu doğrudan aç (ör. { id, tur: 'm', bicim: 'cumle', b: 4, zor: true }); önce bir tur başlatılmış olmalı
    frageAc: sel => { const q = frage(Object.assign({ tur: 'm', b: 4 }, sel)); if (!q) return false; aktuell = q; render(q); return true; },
    diktatPruef,
    // test: Okuma bölümünde verilen metni aç (id: dw…)
    lesenAc: id => { const L = LT.find(x => x.id === id); if (!L) return false; setModus('lesen'); zeigView('calis'); session.lesen = L; session.lesenCevap = {}; session.lesenFv = false; lesenRender(); return true; },
    LT,
    // test (tests/e2e_not.js): cevap kontrolü ve kendiliğinden geçiş
    // test: turdaki gramer sorusunu doğrudan aç (önce bir tur başlatılmış olmalı)
    gramAc: () => { const ot = session.ot; if (!ot || !gramApi()) return false; let soru = null; try { soru = Gramer.turSorusu(now(), []); } catch (e) { soru = null; } if (!soru) return false; ot.gramSoru = soru; const q = gramTurFrage({ tur: 'gram', kaynak: 'test' }); if (!q) return false; aktuell = q; gramTurRender(q); return true; },
    _not: { artObPruef: (id, inp, ziel, kasus) => artObPruef(byId[id], inp, ziel, kasus), uPruef, bosA, notVerF, otoMs, yenidenNot, saatEk, hedefListe, cinsNotHTML, cumleKabul: (x, inp) => cumlePruef(inp, hedefListe(x), '', null).urteil,
      pruefWort: (id, inp) => pruefWort(byId[id], inp), pruefAbr: (id, inp, kalip) => pruefAbr(vById[id], inp, kalip),
      stammTekPruef: (id, hedef, inp, tur, et, auxK) => stammTekPruef(vById[id], hedef, inp, tur, et, null, auxK), vById: id => vById[id] },
    _testOrdner: h => { ordner = h; return dateiSchreiben(true); } };
  }
})();
