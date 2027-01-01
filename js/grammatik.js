// Dilbilgisi motoru: fiil çekimi, isim öbeği çekimi, cümle üretimi, cevap kontrolü.
// Tarayıcıda window.G, Node'da module.exports.
(function (root) {
  'use strict';

  // ---------- Kişiler ----------
  const PERS = {
    ich:    { k: '1sg', nom: 'ich', A: 'mich', D: 'mir',   rA: 'mich', rD: 'mir',  poss: 'mein',  tr: 'ben' },
    du:     { k: '2sg', nom: 'du',  A: 'dich', D: 'dir',   rA: 'dich', rD: 'dir',  poss: 'dein',  tr: 'sen' },
    er:     { k: '3sg', nom: 'er',  A: 'ihn',  D: 'ihm',   rA: 'sich', rD: 'sich', poss: 'sein',  tr: 'o (erkek)' },
    sie:    { k: '3sg', nom: 'sie', A: 'sie',  D: 'ihr',   rA: 'sich', rD: 'sich', poss: 'ihr',   tr: 'o (kadın)' },
    wir:    { k: '1pl', nom: 'wir', A: 'uns',  D: 'uns',   rA: 'uns',  rD: 'uns',  poss: 'unser', tr: 'biz' },
    ihr:    { k: '2pl', nom: 'ihr', A: 'euch', D: 'euch',  rA: 'euch', rD: 'euch', poss: 'euer',  tr: 'siz (samimi)' },
    sie_pl: { k: '3pl', nom: 'sie', A: 'sie',  D: 'ihnen', rA: 'sich', rD: 'sich', poss: 'ihr',   tr: 'onlar' },
    Sie:    { k: '3pl', nom: 'Sie', A: 'Sie',  D: 'Ihnen', rA: 'sich', rD: 'sich', poss: 'Ihr',   tr: 'siz (resmi)' },
  };
  const POSS_TR = { ich: 'benim', du: 'senin', er: 'onun (erkek)', sie: 'onun (kadın)', wir: 'bizim',
    ihr: 'sizin', sie_pl: 'onların', Sie: 'sizin (resmi)' };
  const NAMEN = [
    { name: 'Anna', k: '3sg', pk: 'sie' }, { name: 'Lukas', k: '3sg', pk: 'er' },
    { name: 'Frau Weber', k: '3sg', pk: 'sie' }, { name: 'Herr Yılmaz', k: '3sg', pk: 'er' },
  ];

  // ---------- Fiil çekimi ----------
  const IRR = {
    sein:    ['bin', 'bist', 'ist', 'sind', 'seid', 'sind'],
    haben:   ['habe', 'hast', 'hat', 'haben', 'habt', 'haben'],
    werden:  ['werde', 'wirst', 'wird', 'werden', 'werdet', 'werden'],
    wissen:  ['weiß', 'weißt', 'weiß', 'wissen', 'wisst', 'wissen'],
    tun:     ['tue', 'tust', 'tut', 'tun', 'tut', 'tun'],
    können:  ['kann', 'kannst', 'kann', 'können', 'könnt', 'können'],
    müssen:  ['muss', 'musst', 'muss', 'müssen', 'müsst', 'müssen'],
    dürfen:  ['darf', 'darfst', 'darf', 'dürfen', 'dürft', 'dürfen'],
    sollen:  ['soll', 'sollst', 'soll', 'sollen', 'sollt', 'sollen'],
    wollen:  ['will', 'willst', 'will', 'wollen', 'wollt', 'wollen'],
    mögen:   ['mag', 'magst', 'mag', 'mögen', 'mögt', 'mögen'],
    möchten: ['möchte', 'möchtest', 'möchte', 'möchten', 'möchtet', 'möchten'],
  };
  const KI = { '1sg': 0, '2sg': 1, '3sg': 2, '1pl': 3, '2pl': 4, '3pl': 5 };
  const MODAL = {
    können:  { tr: '-ebilmek (können)', praet: 'konnte' },
    müssen:  { tr: '-mek zorunda (müssen)', praet: 'musste' },
    wollen:  { tr: '-mek istemek (wollen)', praet: 'wollte' },
    möchten: { tr: '-mek istemek, kibar (möchten)', praet: null },
    sollen:  { tr: '-meli (sollen)', praet: 'sollte' },
    dürfen:  { tr: '-ebilir, izinli (dürfen)', praet: 'durfte' },
  };

  function stemOf(base) {
    if (/[^aeiouäöü](el|er)n$/.test(base) || /(el|er)n$/.test(base)) return base.slice(0, -1);
    return base.replace(/e?n$/, '');
  }
  // -e- ara ünlüsü: arbeit-et, öffn-et, atm-et; ch / ck + m / n de (rechn-et, zeichn-et; 7.11 denetim: "rechnt ihr" üretiliyordu),
  // ünlü + uzunluk h'si değil (wohn-t, lehn-t)
  const needsE = st => /[dt]$/.test(st) || /[^aeiouäöülrhmn][mn]$/.test(st) || /[^aeiouäöüy]h[mn]$/.test(st);
  const sEnd = st => /(s|ß|x|z|tz)$/.test(st);

  function regular(base) {
    const st = stemOf(base);
    const elEr = /(el|er)$/.test(st) && /(el|er)n$/.test(base);
    const e = !elEr && needsE(st);
    const ich = /el$/.test(st) && elEr ? st.slice(0, -2) + 'le' : st + 'e';
    const du = elEr ? st + 'st' : e ? st + 'est' : sEnd(st) ? st + 't' : st + 'st';
    const er = elEr ? st + 't' : e ? st + 'et' : st + 't';
    return [ich, du, er, base, er, base];
  }

  // v: {base, pre, sp, p3} ; gibt nur das finite Wort zurück (ohne abgetrenntes Präfix)
  function praesensForms(v) {
    const base = v.base;
    if (IRR[base]) return IRR[base].slice();
    const f = regular(base);
    const g3 = v.p3 ? v.p3.split('/')[0] : null;
    if (g3 && g3 !== f[2]) {
      const st = stemOf(base);
      let du;
      if (sEnd(st) && /(s|ß|z|x)t$/.test(g3)) du = g3;           // liest, isst, lässt
      else if (/t$/.test(st) && /t$/.test(g3)) du = g3 + 'st';    // hält → hältst
      else du = g3.replace(/t$/, '') + 'st';                        // fährt → fährst, lädt → lädst
      f[1] = du;
      f[2] = g3;
    }
    return f;
  }
  function praesens(v, k) { return praesensForms(v)[KI[k]]; }

  function praeteritumForms(p3) {
    const e = /e$/.test(p3);
    const t = /[dt]$/.test(p3);
    return [p3, p3 + (e ? 'st' : t ? 'est' : 'st'), p3,
      p3 + (e ? 'n' : 'en'), p3 + (e ? 't' : t ? 'et' : 't'), p3 + (e ? 'n' : 'en')];
  }

  // ---------- İsim öbeği ----------
  const DEF = { m: { N: 'der', A: 'den', D: 'dem', G: 'des' }, f: { N: 'die', A: 'die', D: 'der', G: 'der' },
    n: { N: 'das', A: 'das', D: 'dem', G: 'des' }, pl: { N: 'die', A: 'die', D: 'den', G: 'der' } };
  const EIN_END = { m: { N: '', A: 'en', D: 'em', G: 'es' }, f: { N: 'e', A: 'e', D: 'er', G: 'er' },
    n: { N: '', A: '', D: 'em', G: 'es' }, pl: { N: 'e', A: 'e', D: 'en', G: 'er' } };
  const ADJ_W = { m: { N: 'e', A: 'en', D: 'en' }, f: { N: 'e', A: 'e', D: 'en' },
    n: { N: 'e', A: 'e', D: 'en' }, pl: { N: 'en', A: 'en', D: 'en' } };
  const ADJ_M = { m: { N: 'er', A: 'en', D: 'en' }, f: { N: 'e', A: 'e', D: 'en' },
    n: { N: 'es', A: 'es', D: 'en' }, pl: { N: 'en', A: 'en', D: 'en' } };
  const GEN = { der: 'm', die: 'f', das: 'n' };
  const KASUS_TR = { N: 'Nominativ', A: 'Akkusativ', D: 'Dativ', G: 'Genitiv' };

  function adjStem(a) {
    if (a === 'hoch') return 'hoh';
    if (/[ae]uer$/.test(a)) return a.slice(0, -2) + 'r';
    if (/el$/.test(a)) return a.slice(0, -2) + 'l';
    return a;
  }

  function umlaut(w) {
    const m = w.match(/^(.*?)(au|a|o|u|A|O|U)([^aouAOU]*)$/);
    if (!m) return w;
    const map = { au: 'äu', a: 'ä', o: 'ö', u: 'ü', A: 'Ä', O: 'Ö', U: 'Ü' };
    return m[1] + map[m[2]] + m[3];
  }
  function pluralForm(lemma, pl) {
    if (!pl || /\//.test(pl)) return null;
    let base = lemma, suf = pl;
    if (suf[0] === '¨') { base = umlaut(base); suf = suf.slice(1); }
    return suf === '-' ? base : base + suf.replace(/^-/, '');
  }

  // noun: {art, lemma, weak, plf}; opt: {det:'def'|'indef'|'poss'|'none', poss: pk, adj, plural}
  function nounForm(noun, kasus, plural) {
    if (plural) {
      const p = noun.plf || noun.lemma;
      return kasus === 'D' && !/[ns]$/.test(p) ? p + 'n' : p;
    }
    if (kasus === 'G' && noun.art !== 'die') return noun.gen || noun.lemma + 's';
    if (noun.weak && kasus !== 'N') {
      if (/(e|Herr|Nachbar|Bauer)$/.test(noun.lemma)) return noun.lemma + 'n';
      return noun.lemma + 'en';
    }
    return noun.lemma;
  }

  function np(noun, kasus, opt) {
    opt = opt || {};
    const g = opt.plural ? 'pl' : GEN[noun.art];
    const parts = [];
    let adjTab = null;
    if (opt.det === 'def') { parts.push(DEF[g][kasus]); adjTab = ADJ_W; }
    else if (opt.det === 'indef') { parts.push('ein' + EIN_END[g][kasus]); adjTab = ADJ_M; }
    else if (opt.det === 'poss') {
      let st = PERS[opt.poss].poss;
      const end = EIN_END[g][kasus];
      if (st === 'euer' && end) st = 'eur';
      parts.push(st + end); adjTab = ADJ_M;
    }
    if (opt.adj) {
      const tab = adjTab || { m: { N: 'er', A: 'en', D: 'em' }, f: { N: 'e', A: 'e', D: 'er' },
        n: { N: 'es', A: 'es', D: 'em' }, pl: { N: 'e', A: 'e', D: 'en' } };
      parts.push(adjStem(opt.adj) + tab[g][kasus]);
    }
    parts.push(nounForm(noun, kasus, opt.plural));
    return parts;
  }

  const KONTR = { an: { dem: 'am', das: 'ans' }, in: { dem: 'im', das: 'ins' },
    zu: { dem: 'zum', der: 'zur' }, von: { dem: 'vom' }, bei: { dem: 'beim' } };
  function withPrep(prep, parts, kontr) {
    const c = KONTR[prep] && KONTR[prep][parts[0]];
    if (c && kontr) return [c].concat(parts.slice(1));
    return [prep].concat(parts);
  }
  const PREP_CASE = { mit: 'D', nach: 'D', zu: 'D', von: 'D', bei: 'D', aus: 'D', seit: 'D',
    für: 'A', um: 'A', gegen: 'A', ohne: 'A', durch: 'A' };
  function woWort(prep) { return (/^[aeiouäöü]/.test(prep) ? 'wor' : 'wo') + prep; }

  // ---------- Cümle kurma ----------
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

  // cfg: {v, subj:{pk}|{name,k,pk}|{np:{noun,det,poss}, k}, tempus, modal, typ, konj, neg, zeit, objs:[...], wIdx}
  // obj: {slot:{k,p}, pron: pk} | {slot, noun, det, poss, adj, plural}
  function render(cfg, variant) {
    const v = cfg.v;
    const kontr = variant.kontr;
    let subj, k;
    if (cfg.subj.np) { subj = np(cfg.subj.np.noun, 'N', cfg.subj.np).join(' '); k = cfg.subj.k; }
    else if (cfg.subj.name) { subj = cfg.subj.name; k = cfg.subj.k; }
    else { subj = PERS[cfg.subj.pk].nom; k = PERS[cfg.subj.pk].k; }
    const subjIsPron = !cfg.subj.np && !cfg.subj.name;

    // fiil parçaları
    let finite, right = [], nebenEnd;
    if (cfg.tempus === 'perf') {
      finite = praesens({ base: v.aux === 'ist' ? 'sein' : 'haben' }, k);
      right = [v.p2]; nebenEnd = v.p2 + ' ' + finite;
    } else if (cfg.tempus === 'modal') {
      finite = praesens({ base: cfg.modal }, k);
      right = [v.inf]; nebenEnd = v.inf + ' ' + finite;
    } else {
      finite = praesens(v, k);
      if (v.pre) { right = [v.pre]; nebenEnd = v.pre + v.sp + finite; }
      else nebenEnd = finite;
    }

    // orta alan blokları
    const pron = [];
    if (v.refl) {
      const p = subjIsPron ? PERS[cfg.subj.pk] : PERS[cfg.subj.pk || 'er'];
      pron.push(v.refl === 'D' ? p.rD : p.rA);
    }
    const pronA = [], pronD = [], npD = [], npA = [], prep = [];
    let wWort = null;
    cfg.objs.forEach((o, i) => {
      const s = o.slot;
      const isW = cfg.typ === 'wfrage' && i === cfg.wIdx;
      if (isW) {
        if (s.p) wWort = o.pron || o.person ? s.p + ' ' + (s.k === 'D' ? 'wem' : 'wen') : woWort(s.p);
        else wWort = o.pron || o.person ? (s.k === 'D' ? 'wem' : 'wen') : 'was';
        return;
      }
      let parts;
      if (o.pron) parts = [PERS[o.pron][s.k]];
      else parts = np(o.noun, s.k, o);
      if (s.p) prep.push(withPrep(s.p, parts, kontr).join(' '));
      else if (o.pron) (s.k === 'A' ? pronA : pronD).push(parts.join(' '));
      else (s.k === 'D' ? npD : npA).push(parts.join(' '));
    });
    // Özne isimse (gefallen, schmecken …) Dativ kişi öznenin önüne alınabilir: „Schmeckt der Ärztin der Salat?"
    const dFront = cfg.subj.np ? npD.splice(0) : [];
    const pronBlock = pron.concat(pronA, pronD, dFront);
    const mid = [].concat(npD, npA);
    const neg = cfg.neg ? ['nicht'] : [];
    const rest = [].concat(mid, neg, prep);

    // özne + zamir bloğu (isim öznede zamirler önce de gelebilir)
    const sp = variant.pronFirst && !subjIsPron ? pronBlock.concat([subj]) : [subj].concat(pronBlock);

    let toks, end = '.';
    if (cfg.typ === 'frage') {
      toks = [finite].concat(sp, rest, right); end = '?';
    } else if (cfg.typ === 'wfrage') {
      toks = [wWort, finite].concat(sp, rest, right); end = '?';
    } else if (cfg.typ === 'neben') {
      toks = [cfg.konj].concat(sp, rest, [nebenEnd]); end = '';
    } else if (cfg.zeit) {
      toks = [cfg.zeit.de, finite].concat(sp, rest, right);
    } else {
      toks = [subj, finite].concat(pronBlock, rest, right);
    }
    let s = toks.filter(Boolean).join(' ');
    if (cfg.typ !== 'neben') s = cap(s);
    return s + end;
  }

  function erklaeren(cfg) {
    const v = cfg.v, out = [];
    const k = cfg.subj.np ? cfg.subj.k : cfg.subj.name ? cfg.subj.k : PERS[cfg.subj.pk].k;
    out.push(`<b>${v.anz}</b>${v.obj && v.obj.length ? ' — ' + objMuster(v) : ''}`);
    if (cfg.tempus === 'perf') out.push(`Perfekt: <b>${v.aux === 'ist' ? 'sein' : 'haben'}</b> + ${v.p2} (Partizip II sona)`);
    else if (cfg.tempus === 'modal') out.push(`${cfg.modal}: çekimli modal fiil 2. sırada, <b>${v.inf}</b> mastar hâlinde sonda`);
    else if (v.pre) out.push(`Ayrılan fiil: <b>${praesens(v, k)} … ${v.pre}</b> (ön ek sona)`);
    if (v.refl) {
      const pk = cfg.subj.pk || 'er';
      out.push(`Dönüşlü zamir: ${cfg.subj.name ? cfg.subj.name : PERS[pk].nom} → <b>${v.refl === 'D' ? PERS[pk].rD : PERS[pk].rA}</b>${v.refl === 'D' ? ' (Dativ)' : ''}`);
    }
    cfg.objs.forEach((o, i) => {
      if (cfg.typ === 'wfrage' && i === cfg.wIdx) {
        const s = o.slot;
        if (s.p && !(o.pron || o.person)) out.push(`Şey sorulur → <b>${woWort(s.p)}</b> (wo(r) + ${s.p})`);
        else out.push(`Kişi sorulur → <b>${s.p ? s.p + ' ' : ''}${s.k === 'D' ? 'wem' : 'wen'}</b> (${KASUS_TR[s.k]})`);
        return;
      }
      const s = o.slot;
      if (o.pron) {
        out.push(`${s.p ? s.p + ' + ' : ''}${KASUS_TR[s.k]}: ${PERS[o.pron].nom} → <b>${PERS[o.pron][s.k]}</b>`);
      } else {
        const f = np(o.noun, s.k, o).join(' ');
        const g = o.plural ? 'çoğul' : o.noun.art;
        let t = `${s.p ? s.p + ' + ' : ''}${KASUS_TR[s.k]}: ${o.noun.art} ${o.noun.lemma} (${g}) → <b>${s.p ? withPrep(s.p, np(o.noun, s.k, o), true).join(' ') : f}</b>`;
        if (o.adj) t += ` · sıfat sonu: -${np(o.noun, s.k, o).slice(-2)[0].slice(adjStem(o.adj).length)}`;
        if (o.noun.weak && s.k !== 'N' && !o.plural) t += ' · n-Deklination';
        out.push(t);
      }
    });
    if (cfg.neg) out.push(cfg.objs.some(o => o.slot.p) ? '<b>nicht</b> edatlı nesnenin önüne' : '<b>nicht</b> nesnelerden sonra, fiilin son parçasından önce');
    if (cfg.typ === 'neben') out.push(`<b>${cfg.konj}</b> yan cümlesi: çekimli fiil en sona`);
    if (cfg.typ === 'frage') out.push('Evet/hayır sorusu: çekimli fiil başa');
    if (cfg.zeit) out.push(`Zaman ifadesi başta → fiil 2. sırada, özne fiilden sonra (Inversion)`);
    return out;
  }

  function objMuster(v) {
    return v.obj.map(o => (o.p ? o.p + ' + ' : '') + (o.k === 'A' ? 'Akk' : o.k === 'D' ? 'Dat' : o.k)).join(', ');
  }

  function bauen(cfg) {
    const seen = new Set(), alts = [];
    const hasName = !!(cfg.subj.name || cfg.subj.np);
    const auxe = cfg.tempus === 'perf' && cfg.v.auxAlt ? [cfg.v.aux, cfg.v.auxAlt] : [null];
    for (const aux of auxe) {
      const c = aux ? Object.assign({}, cfg, { v: Object.assign({}, cfg.v, { aux }) }) : cfg;
      for (const pronFirst of hasName ? [true, false] : [false]) {
        for (const kontr of [true, false]) {
          const s = render(c, { pronFirst, kontr });
          if (!seen.has(s)) { seen.add(s); alts.push(s); }
        }
      }
    }
    return { de: alts[0], alts: alts.slice(1), erkl: erklaeren(cfg) };
  }

  // ---------- Rastgele alıştırma üretimi ----------
  const ZEIT = {
    praes: [['heute', 'bugün'], ['morgen', 'yarın'], ['jetzt', 'şimdi'], ['am Wochenende', 'hafta sonu']],
    perf: [['gestern', 'dün'], ['letzte Woche', 'geçen hafta'], ['am Wochenende', 'hafta sonu'], ['vorgestern', 'evvelsi gün']],
  };
  const KONJ = [['weil', 'çünkü …'], ['dass', '… -dığını / -diğini'], ['wenn', 'eğer / -dığında'], ['obwohl', '… -mesine rağmen']];

  const pick = (arr, rnd) => arr[Math.floor(rnd() * arr.length)];

  // level: 0 = tam ipucu … 3 = ipucusuz
  function uebung(v, level, rnd, opts) {
    rnd = rnd || Math.random;
    opts = opts || {};
    const frames = v.rahmen;
    if (!frames || !frames.length) return null;
    const fr = pick(frames, rnd);
    const cfg = { v, objs: [], neg: false };

    // cümle tipi önce seçilir (soru cümlesinde özne 'ich' olmasın)
    const t = rnd();
    const rektion = o => (v.obj || []).some(x => x.p === o.p && x.k === o.k);
    const aus = fr.x || [];
    const wSlots = aus.includes('keinW') ? [] : (fr.o || []).map((o, i) => o.p && rektion(o) ? i : -1).filter(i => i >= 0);
    if (level >= 1 && t < 0.2) { cfg.typ = 'neben'; const kj = pick(KONJ, rnd); cfg.konj = kj[0]; cfg.konjTr = kj[1]; }
    else if (t < 0.38) cfg.typ = 'frage';
    else if (level >= 1 && wSlots.length && t < 0.55 && !fr.s) { cfg.typ = 'wfrage'; cfg.wIdx = pick(wSlots, rnd); }
    else cfg.typ = 'aussage';

    // özne
    const subjPool = Object.keys(PERS).filter(p => (!(cfg.typ === 'frage' || cfg.typ === 'wfrage') || p !== 'ich') &&
      (!aus.includes('plSubj') || PERS[p].k.endsWith('pl')));
    if (fr.s) {
      const n = pick(fr.s, rnd);
      const pl = !!n.plural;
      cfg.subj = { np: { noun: n, det: n.poss && rnd() < 0.5 ? 'poss' : 'def', poss: pick(Object.keys(PERS), rnd), plural: pl }, k: pl ? '3pl' : '3sg' };
    } else if (rnd() < 0.2 && cfg.typ !== 'frage' && !aus.includes('plSubj')) {
      const nm = pick(NAMEN, rnd); cfg.subj = { name: nm.name, k: nm.k, pk: nm.pk };
    } else cfg.subj = { pk: pick(subjPool, rnd) };
    const subjPk = cfg.subj.pk;
    // özneyle çakışan nesne zamirleri (wir … mich, ihr … dich) dışarıda
    const CLASH = { ich: ['ich', 'wir'], wir: ['ich', 'wir'], du: ['du', 'ihr'], ihr: ['du', 'ihr'],
      Sie: ['Sie', 'du', 'ihr'], er: [], sie: [], sie_pl: ['sie_pl'] };
    const used = new Set();
    const objPool = () => Object.keys(PERS).filter(p => !(subjPk && (CLASH[subjPk].includes(p) || p === subjPk && !cfg.subj.name)) && !used.has(p));
    // iyelik: yarı yarıya öznenin kendi iyeliği ya da başka biri
    const possPk = () => subjPk && !cfg.subj.name && rnd() < 0.5 ? subjPk : pick(Object.keys(PERS), rnd);

    // nesneler
    (fr.o || []).forEach(slot => {
      const cand = pick(slot.n, rnd);
      if (cand === 'P') {
        const pool = objPool();
        if (rnd() < 0.55 && pool.length) {
          const pk = pick(pool, rnd); used.add(pk);
          cfg.objs.push({ slot, pron: pk, person: true });
        } else {
          const n = pick(opts.personen || [], rnd);
          const det = n.poss && rnd() < 0.6 ? 'poss' : 'def';
          const o = { slot, noun: n, det, poss: possPk(), person: true, plural: !!n.plural };
          if (level >= 1 && n.adj && opts.adjPerson && rnd() < 0.25) o.adj = pick(opts.adjPerson, rnd);
          cfg.objs.push(o);
        }
      } else {
        const det = cand.bare ? 'none' : cand.poss && rnd() < 0.4 ? 'poss' : (cand.indef && rnd() < 0.5 ? 'indef' : 'def');
        const o = { slot, noun: cand, det, poss: possPk(), plural: !!cand.plural, person: !!cand.person };
        if (level >= 1 && cand.adj && !cand.bare && opts.adjSache && rnd() < 0.35) o.adj = pick(opts.adjSache, rnd);
        cfg.objs.push(o);
      }
    });

    // zaman
    const r = rnd();
    cfg.tempus = r < 0.4 ? 'praes' : r < 0.75 ? 'perf' : 'modal';
    if (fr.t && !fr.t.includes(cfg.tempus)) cfg.tempus = fr.t[0];
    if (fr.s && cfg.tempus === 'modal') cfg.tempus = 'praes';
    if (cfg.tempus === 'modal') cfg.modal = pick(['können', 'müssen', 'wollen', 'möchten', 'sollen'], rnd);

    if (cfg.typ !== 'wfrage' && rnd() < 0.3 && !cfg.objs.some(o => o.det === 'indef' || o.det === 'none' && !o.slot.p)) cfg.neg = true;
    if (cfg.typ === 'aussage' && !aus.includes('keineZeit') && rnd() < 0.35) {
      const z = pick(cfg.tempus === 'perf' ? ZEIT.perf : ZEIT.praes, rnd); cfg.zeit = { de: z[0], tr: z[1] };
    }

    const res = bauen(cfg);
    res.cfg = cfg;
    res.prompt = promptTr(cfg, level);
    return res;
  }

  function promptTr(cfg, level) {
    const v = cfg.v;
    const p = { chips: [], verb: {}, objs: [] };
    p.subj = cfg.subj.np ? null : cfg.subj.name || PERS[cfg.subj.pk].tr;
    if (cfg.subj.np) {
      const n = cfg.subj.np.noun;
      p.subjNP = { tr: (cfg.subj.np.det === 'poss' ? POSS_TR[cfg.subj.np.poss] + ' ' : '') + n.tr, art: cfg.subj.np.plural ? 'die (Pl.)' : n.art, de: level < 2 ? n.lemma : null };
    }
    p.chips.push(cfg.tempus === 'perf' ? 'geçmiş · Perfekt' : cfg.tempus === 'modal' ? MODAL[cfg.modal].tr : 'şimdiki / geniş zaman · Präsens');
    if (cfg.typ === 'frage') p.chips.push('evet/hayır sorusu');
    if (cfg.typ === 'wfrage') p.chips.push('soru kelimesiyle sor: ' + (cfg.objs[cfg.wIdx].pron || cfg.objs[cfg.wIdx].person ? 'kim?' : 'ne?'));
    if (cfg.typ === 'neben') p.chips.push('yan cümle: ' + cfg.konj + ' (' + cfg.konjTr + ')');
    if (cfg.neg) p.chips.push('olumsuz');
    if (cfg.zeit) p.chips.push(`„${cap(cfg.zeit.de)}" (${cfg.zeit.tr}) ile başla`);
    p.verb.tr = v.tr;
    if (level === 0) p.verb.de = v.anz + (v.obj && v.obj.length ? '  (' + objMuster(v) + ')' : '');
    else if (level === 1) p.verb.de = v.anz;
    cfg.objs.forEach((o, i) => {
      if (cfg.typ === 'wfrage' && i === cfg.wIdx) { p.objs.push({ tr: '?', frage: true }); return; }
      if (o.pron) { p.objs.push({ tr: PERS[o.pron].tr, pron: true }); return; }
      const x = { tr: o.noun.tr, art: o.plural ? 'die (Pl.)' : o.noun.art, de: level < 2 ? (o.plural ? o.noun.plf : o.noun.lemma) : null };
      if (o.det === 'poss') x.poss = POSS_TR[o.poss];
      if (o.det === 'indef') x.indef = true;
      if (o.det === 'none') x.bare = true;
      if (o.adj) x.adj = o.adj;
      p.objs.push(x);
    });
    return p;
  }

  // daten/*.js'deki kalıpları isim nesneleriyle çözer (id → isim)
  function rahmenAufloesen(v, byId) {
    if (!v.rahmen) return v;
    const res = r => Object.assign({}, byId[r.id], r);
    return Object.assign({}, v, {
      rahmen: v.rahmen.map(fr => Object.assign({}, fr, {
        s: fr.s && fr.s.map(res),
        o: fr.o.map(sl => Object.assign({}, sl, { n: sl.n.map(x => x === 'P' ? 'P' : res(x)) })),
      })),
    });
  }

  // ---------- n-Deklination alıştırması ----------
  const ND_PERSON = {
    N: [['___ kommt heute nicht.', 'özne'], ['___ wartet schon draußen.', 'özne'], ['Wo ist ___?', 'özne']],
    A: [['Ich frage ___.', 'fragen + Akk'], ['Kennst du ___?', 'kennen + Akk'], ['Wir warten auf ___.', 'warten auf + Akk'],
      ['Das Geschenk ist für ___.', 'für + Akk'], ['Ich rufe ___ morgen an.', 'anrufen + Akk'], ['Ich besuche ___ am Wochenende.', 'besuchen + Akk']],
    D: [['Ich helfe ___.', 'helfen + Dat'], ['Ich spreche mit ___.', 'mit + Dat'], ['Das Handy gehört ___.', 'gehören + Dat'],
      ['Ich habe ___ eine Nachricht geschickt.', 'schicken: kişi Dat'], ['Wir gehen mit ___ essen.', 'mit + Dat'], ['Ich danke ___.', 'danken + Dat']],
    G: [['Das ist das Auto ___.', 'kimin? → Genitiv'], ['Die Tasche ___ ist rot.', 'kimin? → Genitiv'], ['Ich kenne die Adresse ___ nicht.', 'kimin? → Genitiv']],
  };
  const ND_TIER = {
    N: [['___ schläft.', 'özne'], ['Wo ist ___?', 'özne']],
    A: [['Im Zoo sehen wir ___.', 'sehen + Akk'], ['Das Kind füttert ___.', 'füttern + Akk']],
    D: [['Das Kind gibt ___ eine Banane.', 'geben: alan Dat'], ['Wir haben Angst vor ___.', 'Angst vor + Dat']],
    G: [['Das Foto ___ ist schön.', 'kimin? → Genitiv']],
  };
  const ND_SACHE = {
    Name: { N: [['___ ist zu lang.', 'özne']], A: [['Ich habe ___ vergessen.', 'vergessen + Akk'], ['Wie schreibt man ___?', 'schreiben + Akk']], D: [['Unter ___ finde ich nichts.', 'unter (nerede?) + Dat']], G: [['Die Bedeutung ___ ist schön.', 'neyin? → Genitiv']] },
    Buchstabe: { N: [['___ ist schwer zu lesen.', 'özne']], A: [['Ich kann ___ nicht lesen.', 'lesen + Akk']], D: [['Das Wort beginnt mit ___.', 'mit + Dat']], G: [['Die Form ___ ist komisch.', 'neyin? → Genitiv']] },
    Gedanke: { N: [['___ ist gut.', 'özne']], A: [['Ich finde ___ interessant.', 'finden + Akk'], ['Ich denke oft an ___.', 'denken an + Akk']], D: [['Ich bin mit ___ nicht einverstanden.', 'mit + Dat']] },
    Automat: { N: [['___ ist kaputt.', 'özne']], A: [['Ich suche ___.', 'suchen + Akk']], D: [['Ich stehe vor ___.', 'vor (nerede?) + Dat']], G: [['Der Bildschirm ___ ist dunkel.', 'neyin? → Genitiv']] },
    Friede: { N: [['___ ist wichtig.', 'özne']], A: [['Alle wünschen sich ___.', 'wünschen + Akk']] },
    Käse: { N: [['___ ist lecker.', 'özne']], A: [['Ich kaufe ___.', 'kaufen + Akk']], D: [['Was machst du mit ___?', 'mit + Dat']], G: [['Der Preis ___ ist hoch.', 'neyin? → Genitiv']] },
    See: { N: [['___ ist kalt.', 'özne']], A: [['Wir sehen ___.', 'sehen + Akk']], D: [['Wir wohnen neben ___.', 'neben (nerede?) + Dat']], G: [['Das Wasser ___ ist klar.', 'neyin? → Genitiv']] },
    Bus: { N: [['___ kommt gleich.', 'özne']], A: [['Ich nehme ___.', 'nehmen + Akk']], D: [['Ich fahre mit ___.', 'mit + Dat']], G: [['Der Fahrer ___ ist nett.', 'neyin? → Genitiv']] },
  };
  const TIERE = ['Affe', 'Hase', 'Löwe', 'Bär', 'Elefant', 'Hund'];
  function ndTemplates(n) {
    const key = Object.keys(ND_SACHE).find(k => n.lemma === k || n.lemma.endsWith(k.toLowerCase()));
    if (key) return { tpl: ND_SACHE[key], sache: true };
    return { tpl: TIERE.includes(n.lemma) ? ND_TIER : ND_PERSON, sache: false };
  }
  const DET_TR = { def: 'belirli artikel (der/den/dem/des)', indef: 'belirsiz (ein/einen/einem/eines)' };
  function ndekAufgabe(n, rnd, level) {
    rnd = rnd || Math.random;
    const { tpl, sache } = ndTemplates(n);
    const kase = Object.keys(tpl);
    // Nominativ az sorulur (tuzak: orada -n yok), en çok Akk/Dat
    const gew = kase.map(k => k === 'N' ? 1 : k === 'G' ? 1.5 : 3);
    let r = rnd() * gew.reduce((a, b) => a + b, 0), k = kase[0];
    for (let i = 0; i < kase.length; i++) { r -= gew[i]; if (r <= 0) { k = kase[i]; break; } }
    const [text, why] = pick(tpl[k], rnd);
    // artikel seçimi isme göre: aile → der/mein, meslek → der/ein, bazıları iyelikle de doğal
    const FAMILIE = ['Bruder', 'Sohn', 'Vater', 'Onkel', 'Neffe', 'Mann', 'Partner', 'Junge'];
    const POSS_OK = FAMILIE.concat(['Kollege', 'Nachbar', 'Freund', 'Chef', 'Lehrer', 'Arzt', 'Professor', 'Dozent',
      'Kommilitone', 'Hund', 'Name', 'Vorname', 'Familienname', 'Schüler', 'Kunde', 'Patient']);
    const dets = ['def', 'def'];
    if (!FAMILIE.includes(n.lemma) && (!sache || n.lemma === 'Käse' || n.lemma === 'Bus')) dets.push('indef');
    if (POSS_OK.includes(n.lemma)) dets.push('poss', 'poss');
    const det = pick(dets, rnd);
    const poss = pick(['ich', 'du', 'er', 'sie', 'wir', 'ihr'], rnd);
    const antwort = np(n, k, { det, poss }).join(' ');
    const alts = [];
    if (k === 'G' && !n.weak && n.genAlt) alts.push(np(Object.assign({}, n, { gen: n.genAlt }), k, { det, poss }).join(' '));
    const satz = cap(text.replace('___', antwort));
    const erkl = [];
    erkl.push(`${KASUS_TR[k]}: ${why}`);
    if (n.weak) {
      const sp = n.gen && /ns$/.test(n.gen);
      erkl.push(`<b>${n.art} ${n.lemma}</b> n-Deklination: Nominativ dışında hep <b>-${nounForm(n, 'A').slice(n.lemma.length)}</b> → den / dem ${n.lemma === 'Herr' ? 'Herrn' : nounForm(n, 'A')}, des ${n.gen}${sp ? ' (Genitiv\'de ayrıca -s)' : ''}`);
      if (k === 'N') erkl.push('Nominativ\'de ek yok: ' + n.art + ' ' + n.lemma);
    } else {
      erkl.push(`<b>${n.art} ${n.lemma}</b> n-Deklination DEĞİL: den ${n.lemma}, dem ${n.lemma}, des ${n.gen}`);
    }
    return {
      text, antwort, alts, satz, kasus: k, det, poss, erkl,
      detTr: det === 'poss' ? POSS_TR[poss] + ' (' + PERS[poss].poss + '-)' : DET_TR[det],
    };
  }

  // ---------- Dönüşlü fiil alıştırması ----------
  const IMP_OK = ['beeilen', 'setzen', 'anziehen', 'ausziehen', 'umziehen', 'ausruhen', 'beruhigen', 'anschnallen',
    'anstrengen', 'konzentrieren', 'bewegen', 'vorbereiten', 'entscheiden', 'entschuldigen', 'bedanken', 'melden',
    'anmelden', 'informieren', 'kümmern', 'merken', 'ansehen', 'aussuchen', 'überlegen', 'vorstellen', 'waschen',
    'duschen', 'freuen', 'erholen'];
  const NUR_3 = ['ereignen', 'lohnen', 'eignen'];
  // tek başına cümle kurmayan (tümleç zorunlu, kalıbı yok) ya da öznesi şey olan fiiller: bu alıştırmada yok
  const REFL_AUS = NUR_3.concat(['befinden', 'verhalten', 'fühlen', 'ernähren', 'entschließen', 'nähern']);
  function imperativDu(v) {
    const f = praesensForms(v), reg = regular(v.base), st = stemOf(v.base);
    if (IRR[v.base]) return null;
    if (f[1] !== reg[1]) {
      // e → i / ie: gib, nimm, sieh, lies; a → ä: fahr, lauf (umlaut düşer)
      const stamm = f[2].replace(/t$/, '');
      if (/ä|äu|ö/.test(f[2]) && !/ä|ö/.test(st)) return st;
      if (/(s|ß|ss)t$/.test(f[2]) && /(s|ß|z)$/.test(st)) return f[2].replace(/t$/, '');
      return f[1].replace(/st$/, '') || stamm;
    }
    if (/el$/.test(st) && /eln$/.test(v.base)) return st.slice(0, -2) + 'le';
    if (/ig$|[dt]$|[^aeiouäöülrhmn][mn]$/.test(st) || (/er$/.test(st) && /ern$/.test(v.base))) return st + 'e';
    return st;
  }
  // edatlı dönüşlü fiillerde kalıptan bir edatlı nesne: "für die Musik", "mit dem Freund"
  function reflObjekt(v, rnd, opts) {
    const po = (v.obj || []).find(o => o.p);
    if (!po || !v.rahmen) return null;
    const slots = [];
    v.rahmen.forEach(fr => fr.o.forEach(sl => { if (sl.p === po.p && sl.k === po.k) slots.push(sl); }));
    if (!slots.length) return null;
    const sl = pick(slots, rnd);
    const things = sl.n.filter(x => x !== 'P');
    // kişi yalnızca kalıp kişi alıyorsa (P): "sich beteiligen am Onkel" gibi saçmalık olmasın
    const kannPerson = sl.n.includes('P') && opts && opts.personen;
    let noun = things.length && (!kannPerson || rnd() < 0.6) ? pick(things, rnd) : null;
    if (!noun && kannPerson) noun = pick(opts.personen.filter(x => !x.plural), rnd);
    if (!noun) return null;
    const det = noun.bare ? 'none' : 'def';
    return { de: withPrep(po.p, np(noun, po.k, { det, plural: !!noun.plural }), true).join(' '), noun, p: po.p, k: po.k,
      zeig: `${po.p} + ${noun.bare ? '' : (noun.plural ? 'die' : noun.art) + ' '}${noun.plural ? noun.plf || noun.lemma : noun.lemma}${noun.bare ? ' (artikelsiz)' : ''}` };
  }
  function reflAufgabe(v, rnd, opts) {
    rnd = rnd || Math.random;
    const obj = reflObjekt(v, rnd, opts);
    const po = obj ? [obj.de] : [];
    const nur3 = NUR_3.includes(v.base);
    const plur = v.base === 'einigen';
    const pool0 = nur3 ? ['er', 'sie', 'sie_pl'] : plur ? ['wir', 'ihr', 'sie_pl', 'Sie'] : Object.keys(PERS);
    // opts.ozne: izin verilen özneler (v5: dönüşlü zamir alıştırmasında ich / du; sich'ten farklı zamir)
    const pool = opts && opts.ozne && pool0.some(x => opts.ozne.includes(x)) ? pool0.filter(x => opts.ozne.includes(x)) : pool0;
    const typs = ['praes', 'praes', 'perf', 'perf'];
    const impOk = IMP_OK.includes(v.base) && !nur3;
    if (impOk) typs.push('imp', 'imp');
    const typ = pick(typs, rnd);
    const es = v.refl === 'D' ? ['es'] : [];
    let pk, satz, tr;
    const alts = [];
    if (typ === 'imp') {
      pk = pick(plur ? ['ihr', 'Sie'] : ['du', 'ihr', 'Sie'], rnd);
      const p = PERS[pk], r = v.refl === 'D' ? p.rD : p.rA;
      let fin;
      if (pk === 'du') fin = imperativDu(v);
      else if (pk === 'ihr') fin = praesens(v, '2pl');
      else fin = praesens(v, '3pl');
      const bau = f => cap((pk === 'Sie' ? [f, 'Sie'] : [f]).concat(es, [r], po, v.pre ? [v.pre] : []).join(' ')) + '!';
      satz = bau(fin);
      // du-emirde -e isteğe bağlı (Beeil dich! / Beeile dich!), e→i değişen fiillerde değil
      if (pk === 'du' && praesensForms(v)[1] === regular(v.base)[1]) alts.push(bau(/e$/.test(fin) ? fin.slice(0, -1) : fin + 'e'));
      tr = 'emir kipi · ' + (pk === 'du' ? 'sen' : pk === 'ihr' ? 'siz (samimi)' : 'siz (resmi)');
    } else {
      pk = pick(pool, rnd);
      const p = PERS[pk], r = v.refl === 'D' ? p.rD : p.rA;
      if (typ === 'praes') {
        satz = [p.nom, praesens(v, p.k)].concat(es, [r], po, v.pre ? [v.pre] : []).join(' ');
        tr = PERS[pk].tr + ' · Präsens';
      } else {
        const aux = praesens({ base: v.aux === 'ist' ? 'sein' : 'haben' }, p.k);
        satz = [p.nom, aux].concat(es, [r], po, [v.p2]).join(' ');
        tr = PERS[pk].tr + ' · Perfekt';
      }
      satz = cap(satz) + '.';
    }
    const p = PERS[pk];
    const erkl = [
      `Dönüşlü zamir (${v.refl === 'D' ? 'Dativ' : 'Akkusativ'}): ${pk === 'Sie' ? 'Sie' : p.nom} → <b>${v.refl === 'D' ? p.rD : p.rA}</b>`,
      v.refl === 'D' ? 'Dativ dönüşlü: mir, dir, sich, uns, euch, sich (nesne Akk: es / den Film …). Akk nesne zamirse zamirden önce gelir: es mir' :
        'Akkusativ dönüşlü: mich, dich, sich, uns, euch, sich',
    ];
    if (typ === 'perf') erkl.push(`Perfekt: ${v.aux === 'ist' ? 'sein' : 'haben'} + ${v.p2} (dönüşlü fiiller çoğunlukla haben alır)`);
    if (typ === 'imp') erkl.push(pk === 'du' ? 'du emir: -st düşer, özne yok (Beeil dich!)' : pk === 'ihr' ? 'ihr emir: ihr-biçimi, özne yok (Beeilt euch!)' : 'Sie emir: fiil + Sie + sich (Beeilen Sie sich!)');
    if (obj) erkl.push(`${obj.p} + ${KASUS_TR[obj.k]} → <b>${obj.de}</b>`);
    if (v.pre) erkl.push(`Ayrılan ön ek sona: … ${v.pre}`);
    // kaynaşmamış edat da kabul (an dem / am)
    if (obj) { const unk = obj.de.replace(/^(am|ans|im|ins|zum|zur|vom|beim)\b/, m => ({ am: 'an dem', ans: 'an das', im: 'in dem', ins: 'in das', zum: 'zu dem', zur: 'zu der', vom: 'von dem', beim: 'bei dem' }[m])); if (unk !== obj.de) alts.push(satz.replace(obj.de, unk)); }
    return { satz, alts, tr, typ, pk, erkl, esHinweis: v.refl === 'D', objZeig: obj && obj.zeig };
  }

  // ---------- Goethe örnek cümlesinden boşluk ----------
  function verbFormen(v) {
    const s = new Set();
    if (!v.pre && ['sein', 'haben', 'werden'].includes(v.base)) return s;
    praesensForms(v).forEach(f => s.add(f));
    if (v.pt3) praeteritumForms(v.pt3.split('/')[0].split(' ')[0]).forEach(f => s.add(f));
    return s;
  }
  function luecke(v, satz) {
    const toks = satz.split(/\s+/);
    const clean = t => t.replace(/^[„“"(]+|[.,!?;:“"”)…]+$/g, '');
    const finite = verbFormen(v);
    const whole = new Set([v.inf, v.p2, v.pre ? v.pre + 'zu' + v.base : 'zu ' + v.base].filter(Boolean));
    if (v.pre && !v.sp) finite.forEach(f => whole.add(v.pre + f));
    const hits = [];
    // 5.12 (denetim: "nur reiche Leute" → reichen, "an einigen Orten" → einigen): belirleyici / edat / derece zarfından sonra gelen, ardından
    // isim gelen ekli kelime sıfattır, fiil değil
    const SIFAT_ON = /^(der|die|das|den|dem|des|ein|eine|einen|einem|einer|eines|kein\w*|mein\w*|dein\w*|sein\w*|ihr\w*|unser\w*|eur\w*|dies\w*|jede\w*|viele|vielen|wenige|wenigen|alle|allen|manche|manchen|andere|anderen|nur|sehr|besonders|ganz|an|auf|in|über|unter|vor|hinter|neben|zwischen|mit|nach|von|bei|aus|seit|für|um|gegen|ohne|durch|am|im|zum|zur|vom|beim|ans|ins)$/i;
    const sifatYeri = i => i > 0 && SIFAT_ON.test(clean(toks[i - 1])) && /^[A-ZÄÖÜ]/.test(clean(toks[i + 1] || '')) && /(e|en|er|es|em)$/.test(clean(toks[i]));
    toks.forEach((t, i) => {
      const c = clean(t);
      const lc = i === 0 ? c.charAt(0).toLowerCase() + c.slice(1) : c;
      if (sifatYeri(i)) return;
      if (whole.has(c) || whole.has(lc)) hits.push(i);
      else if (!v.pre && (finite.has(c) || finite.has(lc))) hits.push(i);
      else if (v.pre && !v.sp && (finite.has(c) || finite.has(lc))) {
        const j = toks.findIndex((t2, j2) => j2 > i && clean(t2) === v.pre);
        if (j > i) { hits.push(i); hits.push(j); }
      }
    });
    const uniq = [...new Set(hits)].sort((a, b) => a - b);
    if (!uniq.length) return null;
    const answer = uniq.map(i => clean(toks[i])).join(' ');
    const text = toks.map((t, i) => uniq.includes(i) ? t.replace(clean(t), '_____') : t).join(' ');
    return { text, answer, n: uniq.length };
  }

  // ---------- Cevap kontrolü ----------
  function norm(s) {
    return s.replace(/[„“"«»”]/g, '').replace(/\s+/g, ' ').trim()
      .replace(/\s*[.!?]+$/, '').replace(/\s+([,?.!])/g, '$1');
  }
  const firstLow = s => s.charAt(0).toLowerCase() + s.slice(1);
  const fold = s => s.toLowerCase().replace(/ä/g, 'a').replace(/ö/g, 'o').replace(/ü/g, 'u').replace(/ß/g, 'ss').replace(/ae/g, 'a').replace(/oe/g, 'o').replace(/ue/g, 'u');
  const toks = s => norm(s).replace(/,/g, ' ,').split(' ').filter(Boolean);

  function lev(a, b) {
    const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
    for (let j = 1; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return d[a.length][b.length];
  }

  // Token-LCS: [{op:'eq'|'del'|'ins', t}]  (del = hedefte var, kullanıcıda yok; ins = kullanıcı fazladan)
  function diff(user, target) {
    const a = user, b = target;
    const L = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
    for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--)
      L[i][j] = a[i] === b[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
    const out = []; let i = 0, j = 0;
    while (i < a.length && j < b.length) {
      if (a[i] === b[j]) { out.push({ op: 'eq', t: a[i] }); i++; j++; }
      else if (L[i + 1][j] >= L[i][j + 1]) { out.push({ op: 'ins', t: a[i] }); i++; }
      else { out.push({ op: 'del', t: b[j] }); j++; }
    }
    while (i < a.length) out.push({ op: 'ins', t: a[i++] });
    while (j < b.length) out.push({ op: 'del', t: b[j++] });
    return out;
  }

  const FUNKTION = /^(der|die|das|den|dem|des|ein|eine|einen|einem|einer|eines|kein\w*|mein\w*|dein\w*|sein\w*|ihr\w*|unser\w*|eur\w*|Ihr\w*|mich|dich|sich|uns|euch|mir|dir|ihm|ihn|ihnen|Ihnen|am|im|zum|zur|vom|beim|ans|ins)$/;
  const PRAEP = /^(an|auf|in|über|unter|vor|hinter|neben|zwischen|mit|nach|zu|von|bei|aus|seit|für|um|gegen|ohne|durch)$/;

  // v5 §4.3 yazım hoşgörüsü (opts.lemma: tek kelime / kalıp cevabı): ae/oe/ue/ss yazımı tam doğru; umlaut farkı (Mutter/Mütter) 'umlaut';
  // 'yazım' yalnız lemma ≥ 5 harf ve lev 1 ya da ≥ 10 harf ve lev ≤ 2, fark umlaut değil ve yazılan sözlükte başka bir kelime değilse
  // (liegen/legen, Stadt/Staat ayrışır). Sözlük: opts.lex ya da lexSetzen() ile verilen küçük harfli küme (lemmalar + çoğullar + fiil biçimleri).
  let LEX = null, LEMMA = null, AILE = null, CEKIMSIZ = null, VERI = null;
  // sözlük: küçük harfli kümeler; aile / ek almayan kelimeler veriden (window.VERBEN / NOMEN / WOERTER ya da veriSetzen) ilk kullanımda kurulur
  const lexSetzen = (s, lem) => { LEX = s; LEMMA = lem || null; AILE = null; CEKIMSIZ = null; };
  const veriSetzen = v => { VERI = v || null; AILE = null; CEKIMSIZ = null; };
  const acik = s => s.replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/Ä/g, 'Ae').replace(/Ö/g, 'Oe').replace(/Ü/g, 'Ue').replace(/ß/g, 'ss');
  const umlFold = s => s.toLowerCase().replace(/ä/g, 'a').replace(/ö/g, 'o').replace(/ü/g, 'u');
  // umlaut / ß düşürme (Prufung, Fus, Strase): yazılan ä / ö / ü / ß tek harfe iner; ae / oe / ue / ss yazımı acik() ile zaten tam doğru
  const umlAt = s => s.toLowerCase().replace(/ä/g, 'a').replace(/ö/g, 'o').replace(/ü/g, 'u').replace(/ß/g, 's');
  // sözlükte var mı: kümede umlautlu biçim (fährst) durur; öğrenci ae / oe / ue ile yazdıysa (faehrst) açık biçimli kopyaya da bakılır
  const ACIK_LEX = typeof WeakMap !== 'undefined' ? new WeakMap() : null;
  function lexHas(lx, w) {
    if (!lx || !w) return false;
    const k = String(w).toLowerCase();
    if (lx.has(k)) return true;
    if (!ACIK_LEX || typeof lx.forEach !== 'function') return false;
    let ac = ACIK_LEX.get(lx);
    if (!ac) { ac = new Set(); lx.forEach(x => ac.add(acik(String(x)))); ACIK_LEX.set(lx, ac); }
    return ac.has(acik(k));
  }
  // 12.11 ek sözlük: Goethe listesinde olmayan ama gerçek, sık konuşma dili kelimeleri (da- birleşiklerinin kısa biçimi: drüber = darüber).
  // Yazılan kelime bunlardan biriyse başka bir kelimedir, hedefin yazım / çekim hatası sayılmaz (log 10.11: drüber → drüben "yazım" alıyordu)
  const EK_LEX = new Set('drueber drunter drauf dran drin drum draus drueben rueber runter rauf raus schatz'.split(' '));
  const ekLex = w => EK_LEX.has(acik(String(w || '').toLowerCase().trim()));
  const lemHas = w => (!!LEMMA && lexHas(LEMMA, w)) || ekLex(w);
  // yer değiştirmiş iki komşu harf (Situaiton) tek hata sayılır (Damerau)
  function dlev(a, b) {
    const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
    for (let j = 1; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
    return d[a.length][b.length];
  }
  // harf uzaklığı: umlaut tek harf (Kläte ↔ Kälte 1); ae / oe / ue açık biçimde ve umlautsuz biçimde de denenir, küçüğü
  const harfUzak = (a, b) => Math.min(dlev(a, b), dlev(acik(a), acik(b)), dlev(umlAt(a), umlAt(b)));
  // yazım hoşgörüsü: hedef kendi harf sayısıyla (ä tek harf) ≥ 5 harf ve uzaklık 1 ya da ≥ 10 harf ve ≤ 2; yalnız umlaut farkı ya da
  // yazılan sözlükte başka bir kelime / biçimse (legt / liegt, fährst / fährt, hieß / heiß) yazım değil. Girdi ham (umlautlu) ya da açık.
  // 5.12 (Tuna: "bazı kelimelerde 1 harf yanlış diye hatalar veriyor"; 9 denetçi 873 cevabı tek tek okudu): yazım mesafesi kelime uzadıkça
  // genişler: 4+ harfte 1 harf (Wet → Wert, Pane → Pate), 8+ harfte 2 (Botenschaft, Kinderheit, ubedings, Teknologie), 13+ harfte 3
  // (Gerechkeit → Gerechtigkeit, Gleichbereitgung); 2–3 harfte baş harf ya da son üç harf tutmalı. Aynı harfler başka sırada
  // (Gerihn → Gehirn) 5+ harfte 2 adım. Dönen: harf uzaklığı (1–3), hoşgörü dışıysa 0. Sözlükten bağımsız (başka kelime mi: yazimTok / karisma).
  const harfSira = s => umlAt(s).split('').sort().join('');
  function yazimUzak(x, t) {
    const a = String(x).toLowerCase(), b = String(t).toLowerCase();
    if (a === b) return 0;
    const d = harfUzak(a, b), L = b.length, tutar = a[0] === b[0] || a.slice(-3) === b.slice(-3);
    if (d === 1 && L >= 4) return 1;
    if (d === 2 && L >= 5 && harfSira(a) === harfSira(b)) return 2;
    // 5.12 (doğrulama): 2+ harfte yazılan da uzun olmalı (stätzen ← schätzen: 7 harfte 2 fark tahmin; yalnız harf atlama / ekleme
    // — Abeilng ← Abteilung — hariç) ve fark kelimenin son
    // parçasına toplanmamalı (Bundeswa ← Bundestag: ortak baştan sonra hedefin son 2–3 harfi tutmuyor: son parça bilinmiyor;
    // tek harflik ek farkı — eingespanned ← eingespannt — yazım kalır)
    let ob = 0; while (ob < a.length && ob < b.length && a[ob] === b[ob]) ob++;
    const altDizi = (k, u) => { let i = 0; for (const c of u) if (i < k.length && k[i] === c) i++; return i === k.length; };
    if (d >= 2 && ((Math.min(a.length, L) < 8 && !altDizi(a, b) && !altDizi(b, a)) || (L - ob >= 2 && L - ob <= 3 && a.length - ob <= 3))) return 0;
    if (d === 2 && L >= 8 && tutar) return 2;
    if (d === 3 && L >= 13 && tutar) return 3;
    return 0;
  }
  // 2–3 harf farkında yazılan, hedeften çok BAŞKA bir sözlük kelimesine yakınsa yazım değil (verwanden: verwenden'e 1, verbinden'e 2 harf;
  // stätzen: stützen'e 1, schätzen'e 2; bedürftnis: Bedürfnis'e 1, bedürftig'e 2)
  const BY_CACHE = new Map();
  function baskasinaYakin(x, t, d) {
    if (!LEMMA || typeof LEMMA[Symbol.iterator] !== 'function') return false;
    const a = String(x).toLowerCase(), k = a + '|' + t + '|' + d;
    if (BY_CACHE.has(k)) return BY_CACHE.get(k);
    let var_ = false;
    for (const w0 of LEMMA) {
      const w = String(w0);
      // baş harf aynı olmalı (yazım hatası baş harfi pek bozmaz: Mindheit, Kindheit'e 1 harf ama aranan Minderheit)
      if (/\s/.test(w) || w[0] !== a[0] || Math.abs(w.length - a.length) >= d + 1) continue;
      if (harfUzak(a, w) < d && !aileAyni(w, t)) { var_ = true; break; }
    }
    if (BY_CACHE.size > 500) BY_CACHE.clear();
    BY_CACHE.set(k, var_);
    return var_;
  }
  // 5.12 doğrulama: aynı gövdeye başka önek (an / ab, ein / ent, auf / aus, ver / vor …) yazım kayması değil başka kelimedir
  // (anmelden ↔ abmelden, einladen ↔ entladen, einschalten ↔ ausschalten zıt anlamlı). Gövde ≥ 4 harf.
  const ONEKLER = ['ab', 'an', 'auf', 'aus', 'bei', 'ein', 'mit', 'nach', 'vor', 'zu', 'be', 'ent', 'er', 'ver', 'zer', 'um', 'ueber', 'unter', 'durch', 'weg', 'her', 'hin', 'los', 'fest', 'ge', 'emp', 'miss'];
  function onekTakas(x, t) {
    const a = acik(String(x || '')).toLowerCase(), b = acik(String(t || '')).toLowerCase();
    if (a === b) return false;
    for (const pa of ONEKLER) { if (!a.startsWith(pa)) continue; for (const pb of ONEKLER) { if (pa !== pb && b.startsWith(pb) && a.length - pa.length >= 4 && a.slice(pa.length) === b.slice(pb.length)) return true; } }
    return false;
  }
  function yazimTok(x, t, lex) {
    const a = String(x).toLowerCase(), b = String(t).toLowerCase();
    if (a === b || acik(a) === acik(b) || umlAt(a) === umlAt(b) || umlFold(a) === umlFold(b)) return false;
    if (lexHas(lex, a) || ekLex(a) || onekTakas(a, b)) return false;
    const d = yazimUzak(a, b);
    return d === 1 || (d >= 2 && !baskasinaYakin(a, t, d));
  }
  // aynı sözlük ailesi (8.11): fiilin mastarı / Präsens / Präteritum / Partizip'i (kann ↔ können, liest ↔ lesen, wird ↔ werden,
  // geregnet ↔ regnet), ismin tekil / çoğul / Genitiv'i (Haus ↔ Häuser). Anahtar: açık küçük harfli biçim → aile kimlikleri
  function veri() {
    if (VERI) return VERI;
    const W = typeof window !== 'undefined' ? window : root;
    return W ? { verben: W.VERBEN, nomen: W.NOMEN && W.NOMEN.liste, woerter: W.WOERTER } : {};
  }
  function aile() {
    if (AILE) return AILE;
    const D = veri();
    if (!(D.verben && D.verben.length) && !(D.nomen && D.nomen.length)) return null;
    const m = new Map();
    const ekle = (f, id) => { f = String(f || '').trim(); if (!f || /\s/.test(f)) return; const k = acik(f.toLowerCase()); (m.get(k) || m.set(k, new Set()).get(k)).add(id); };
    const p2Temiz = p2 => String(p2 || '').replace(/\s*\(.*$/, '').split('/')[0].trim().split(/\s+/).pop();
    (D.verben || []).forEach(v => {
      if (!v || !v.inf || /\s/.test(v.inf)) return;
      const id = 'v:' + v.inf, kok = v.pre ? 'v:' + v.base : id;   // ayrılabilen fiilin çekimli biçimi (fährt … ab) kök fiilin ailesinde
      let f = []; try { f = praesensForms(v); } catch (e) { /* eksik fiil nesnesi */ }
      const pt = String(v.pt3 || '').split('/')[0].trim().split(/\s+/)[0];
      const ptf = pt ? praeteritumForms(pt) : [];
      [v.inf, p2Temiz(v.p2)].forEach(x => ekle(x, id));
      f.concat(ptf).forEach(x => { ekle(x, kok); if (v.pre) ekle(v.pre + x, id); });   // yan cümlede bitişik: (weil der Zug) abfährt
      if (v.pre) ekle(v.base, kok);
    });
    (D.nomen || []).forEach(n => {
      if (!n || !n.lemma) return;
      const id = 'n:' + n.lemma, pl = String(n.plf || '').split('/')[0].trim();
      [n.lemma, n.gen, pl].forEach(x => ekle(x, id));
      if (pl && !/[ns]$/.test(pl)) ekle(pl + 'n', id);   // Dativ çoğul (den Kindern)
      if (n.weak) ekle(/e$/.test(n.lemma) ? n.lemma + 'n' : n.lemma + 'en', id);   // n-Deklination (den Kollegen, dem Studenten)
    });
    return (AILE = m);
  }
  function aileAyni(x, t) {
    const m = aile(); if (!m) return false;
    const a = m.get(acik(String(x).toLowerCase())), b = m.get(acik(String(t).toLowerCase()));
    if (!a || !b) return false;
    for (const id of a) if (b.has(id)) return true;
    return false;
  }
  // 5.12: hedefin ailesindeki bütün biçimler (ters harita: aile kimliği → biçimler). Yazılan, bunlardan birine tek harf uzaksa aynı kelimenin
  // yanlış yazılmış başka çekimi (etwickeln → entwickelten: mastara 1 harf; fürctet → gefürchtet: fürchtet'e 1 harf)
  let AILE_TERS = null, AILE_TERS_KAYNAK = null;
  // kelime bir fiilin çekimli / mastar / Partizip biçimi mi (gramer: ünlü değişimi yazım hatası sayılmasın: Sprech ← Sprich)
  function fiilBicimiMi(w) {
    const m = aile(); if (!m) return false;
    const ids = m.get(acik(String(w || '').trim().toLowerCase()));
    if (!ids) return false;
    for (const id of ids) if (String(id).slice(0, 2) === 'v:') return true;
    return false;
  }
  function aileBicimleri(t) {
    const m = aile(); if (!m) return [];
    if (AILE_TERS_KAYNAK !== m) { AILE_TERS = new Map(); m.forEach((ids, f) => ids.forEach(id => (AILE_TERS.get(id) || AILE_TERS.set(id, []).get(id)).push(f))); AILE_TERS_KAYNAK = m; }
    const ids = m.get(acik(String(t).toLowerCase())); if (!ids) return [];
    const out = []; ids.forEach(id => (AILE_TERS.get(id) || []).forEach(f => out.push(f)));
    return out;
  }
  // kelime türü (sözlük biçimine göre): 'v' fiil mastarı, 'n' isim, 'w' sıfat / zarf / diğer. İki ayrı sözlük kelimesi aynı türdense birbirinin
  // yerine geçmez (Zeichnung ≠ Zeichen); tür farklıysa aynı kökün türetmesi olabilir (unterstützen ↔ Unterstützung, entwickeln ↔ Entwicklung)
  let SINIF = null, SINIF_KAYNAK = null;
  function sinifOf(w) {
    const D = veri();
    if (!SINIF || SINIF_KAYNAK !== D.verben) {
      SINIF = new Map(); SINIF_KAYNAK = D.verben;
      const ekle = (f, c) => { f = String(f || '').trim(); if (!f || /[\s…]/.test(f)) return; const k = acik(f.toLowerCase()); SINIF.set(k, (SINIF.get(k) || '') + c); };
      (D.verben || []).forEach(v => v && ekle(v.inf, 'v'));
      (D.nomen || []).forEach(n => n && ekle(n.lemma, 'n'));
      (D.woerter || []).forEach(x => x && ekle(x.de, 'w'));
    }
    return SINIF.get(acik(String(w || '').trim().toLowerCase())) || '';
  }
  const sinifOrtak = (x, t) => { const a = sinifOf(x), b = sinifOf(t); return !a || !b || [...a].some(c => b.includes(c)); };
  // aynı kökün başka türetmesi (isim ↔ fiil eki): ek atılınca kökler aynı (Wählung → Wahl, Verhaltung → Verhalten, Unterstützen → Unterstützung)
  // ya da uzun kökte tek harf farklı (entwickeln → Entwicklung)
  const TUR_EK = ['ungen', 'ung', 'eln', 'ern', 'en', 'er', 'e', 'n', 't'];
  const turKok = w => { for (const e of TUR_EK) if (w.length - e.length >= 4 && w.endsWith(e)) return w.slice(0, -e.length); return w; };
  // mod 'lemma' (iki gerçek kelime, tür farklı): kökler aynı ya da biri ötekinin bir harf uzunu (Donner / donnern, entwickeln / Entwicklung);
  // umlaut ayırt edilir, tek harf DEĞİŞİMİ sayılmaz (verwandt / verändern, Verwaltung / verhalten türetme değil).
  // mod 'esit' (uydurma kelime): umlaut yok sayılarak kökler aynı (Wählung → Wahl). Modsuz: kökler aynı ya da uzun kökte tek harf farklı
  function turetme(x, t, mod) {
    if (mod === 'lemma') {
      const a0 = turKok(String(x).toLowerCase()), b0 = turKok(String(t).toLowerCase()), n0 = Math.min(a0.length, b0.length);
      return n0 >= 5 && (a0 === b0 || (n0 >= 6 && Math.abs(a0.length - b0.length) === 1 && (a0.startsWith(b0) || b0.startsWith(a0))));
    }
    const a = turKok(umlAt(String(x))), b = turKok(umlAt(String(t))), n = Math.min(a.length, b.length);
    if (mod === 'esit') return n >= 4 && a === b;
    return n >= 4 && (a === b || (n >= 6 && dlev(a, b) <= 1));
  }
  // ek almayan kelimeler (zarf / bağlaç / edat: morgen, etwa, wegen): hedefe ek eklenmiş biçim çekim hatası olamaz (morgem → yazım, etwaen → yanlış)
  function cekimsizMi(t) {
    if (!CEKIMSIZ) {
      const D = veri(); if (!D.woerter || !D.woerter.length) return false;
      const c = new Set(), iki = new Set();
      D.woerter.forEach(w => { if (!w || !w.de || /[\s…]/.test(w.de)) return; if (/^(adv|konj|präp)$/.test(w.kl)) c.add(w.de); else iki.add(w.de); });
      iki.forEach(d => c.delete(d));   // aynı yazılış sıfat / zamir olarak da varsa ek alabilir
      CEKIMSIZ = c;
    }
    return CEKIMSIZ.has(String(t).trim());
  }
  // eşdeğer yazılışlar (gern = gerne)
  // 1.1.2027: alleine, vorne, umso (je … desto / umso), okay, selbständig, schwindelig de
  const ESDEGER = { gerne: 'gern', alleine: 'allein', vorne: 'vorn', umso: 'desto', okay: 'ok', selbstaendig: 'selbststaendig', schwindelig: 'schwindlig', nochmals: 'nochmal' };
  const esd = w => ESDEGER[w] || w;
  // çift harf eksik / fazla (Feuerwehrman ↔ Feuerwehrmann, Komilitone): ek değil yazım
  function ciftHarf(a, b) {
    const [k, u] = a.length < b.length ? [a, b] : [b, a];
    if (u.length !== k.length + 1) return false;
    for (let i = 1; i < u.length; i++) if (u[i] === u[i - 1] && u.slice(0, i) + u.slice(i + 1) === k) return true;
    return false;
  }
  // 5.11 (Tuna: "kelimeyi yazıyorum, çekiminde hata yapıyorum, kelimeyi bilmiyorsun diyor"): aynı kelimenin başka eki / çekimi
  // (fett → fette, Schmerzen → Schmerz, Aptheke → Apotheken) yanlış değil çekim hatası. Ekler atılınca gövdeler aynı ya da
  // (gövde ≥ 4 harf, yazılan sözlükte başka kelime değil) tek harf farklı → 'cekim'; yazım hoşgörüsüne giriyorsa 'yazim'; yoksa null.
  // 8.11: aynı fiilin / ismin ailesi (kann ↔ können, liest ↔ lesen, Häuser ↔ Haus) ve ge- önekli Partizip (geregnet, gelöscht) çekim;
  // umlautlu kelimede yer değiştirme (Kläte, Prfüung) yazım; çift harf (Feuerwehrman) yazım; ek almayan hedefte (morgen, etwa) çekim yok;
  // yazılanın sözlük biçimi umlautlu da aranır (fährst ↔ fährt çekim, yazım değil). Girdi ham (umlautlu) verilmeli.
  // Yalnız umlaut farkı (Prufung) → 'yazim' (eski sözleşme; umlaut'u ayırmak için kelimeSinifi).
  const EKLER = ['nen', 'ens', 'en', 'em', 'er', 'es', 'st', 'e', 'n', 's', 't', 'm', 'r'];
  const govde = w => { for (const e of EKLER) if (w.length - e.length >= 3 && w.endsWith(e)) return w.slice(0, -e.length); return w; };
  const ON_GE = /^(ab|an|auf|aus|bei|ein|fest|her|hin|los|mit|nach|vor|weg|zu|zurueck|zusammen|um)ge(.{3,})$/;
  const geSiz = w => { const m = w.match(ON_GE); if (m) return m[1] + m[2]; return /^ge.{4,}$/.test(w) ? w.slice(2) : null; };
  function yakin(x, t, lex) {
    const xs = String(x || '').trim(), ts = String(t || '').trim();
    const a = acik(xs).toLowerCase(), b = acik(ts).toLowerCase(), lx = lex || LEX;
    if (!a || !b || a === b) return null;
    if (esd(a) === esd(b)) return 'yazim';
    // 5.12: aynı kelimenin ailesi ÖNCE (die Regeln ← die Regel "regeln" fiiliyle, verboten ← verbieten sıfatla, Folge ← Folgen "folgen"
    // fiiliyle çakışıp başka kelime sayılıyordu)
    if (aileAyni(xs, ts)) return 'cekim';
    if (onekTakas(xs, ts)) return null;   // 5.12 doğrulama: önek değişimi (abziehen ← anziehen) çekim / yazım değil (tek harfse karisma)
    // ikisi de ayrı sözlük kelimesiyse (eignen / eigen, Gedicht / Geduld, liegen / legen) yakın değil; tür farklıysa (fiil yerine isim)
    // aynı kökün türetmesi çekim (der Unterstützen ← die Unterstützung). Tek harf uzaktaki başka kelime: karisma() (küçük hata)
    if (lemHas(xs) && lemHas(ts)) return !sinifOrtak(xs, ts) && turetme(xs, ts, 'lemma') ? 'cekim' : null;
    if (umlAt(xs) === umlAt(ts)) return 'yazim';   // yalnız umlaut / ß farkı
    const cekimsiz = cekimsizMi(ts), bilinen = lexHas(lx, xs) || ekLex(xs);
    if (ekLex(xs)) return null;   // ek sözlükte ayrı kelime (drüber ≠ drüben)
    if (!bilinen && ciftHarf(a, b) && yazimTok(xs, ts, lx)) return 'yazim';
    // yalnız ek farklı (fett → fette, macht → mache, Schmerzen → Schmerz): ortak baştan sonra kalanlar ek; biri ötekinin sonuysa
    // (wartn → warten) harf atlamadır, yazım
    let p = 0; while (p < a.length && p < b.length && a[p] === b[p]) p++;
    const ra = a.slice(p), rb = b.slice(p), ekMi = e => e === '' || EKLER.includes(e);
    if (!cekimsiz && p >= 3 && ekMi(ra) && ekMi(rb) && (!ra || !rb || !(ra.endsWith(rb) || rb.endsWith(ra)))) return 'cekim';
    if (yazimTok(xs, ts, lx)) return 'yazim';
    if (cekimsiz) return null;
    const ga = govde(a), gb = govde(b);
    if (ga === gb && Math.min(ga.length, gb.length) >= 3) return 'cekim';
    if (ga.length >= 4 && gb.length >= 4 && dlev(ga, gb) === 1 && !bilinen) return 'cekim';
    if (a.startsWith(b) && b.length >= 4 && a.length - b.length <= 3) return 'cekim';
    if (b.startsWith(a) && a.length >= 4 && b.length - a.length <= 3) return 'cekim';
    // ge- önekli Partizip ↔ başka biçim (regnet → geregnet, löschen → gelöscht, anmeldet → angemeldet)
    const ya = geSiz(a), yb = geSiz(b);
    for (const [p1, q1] of [[ya, b], [a, yb]]) {
      if (!p1 || !q1) continue;
      if (p1 === q1) return 'cekim';
      const g1 = govde(p1), g2 = govde(q1);
      if (g1 === g2 && g1.length >= 4) return 'cekim';
    }
    // yazılan başka bir kelimenin sıfat ekli biçimiyse (gebrachte = gebracht + e ← bringen) bulanık eşleme yok
    const cekimliBaska = (() => { const m = xs.toLowerCase().match(/^(.{5,}?)(e|en|er|es|em)$/); return !!m && lexHas(lx, m[1]) && !aileAyni(m[1], ts); })();
    if (!bilinen && !cekimliBaska) {
      const xl = xs.toLowerCase();
      // aynı kökten uydurma türetme (Wählung → Wahl, Verhaltung → Verhalten)
      if (turetme(xl, ts.toLowerCase(), 'esit')) return 'cekim';
      // ayrılmayan önekten sonra ge- (vergelauft → verlaufen, begesucht → besuchen): öğrenci Partizip'i, ge atılınca gövde aynı
      const m = a.match(/^(be|ver|er|ent|zer|emp|miss)ge(.{3,})$/);
      if (m && govde(m[1] + m[2]) === govde(b) && govde(b).length >= 4) return 'cekim';
      if (m && govde(m[1] + m[2]).replace(/t$/, '') === govde(b).replace(/t$/, '') && govde(b).length >= 5) return 'cekim';
      // yazılan başka bir sözlük kelimesine daha yakınsa (verwanden: verwenden) bulanık eşleme yok
      if (!baskasinaYakin(xs, ts, 2)) {
        // 5.12: yazım + çekim birlikte (etwickeln → entwickelten, fürctet → gefürchtet): hedefin başka bir biçimine tek harf uzak
        if (aileBicimleri(ts).some(f => f.length >= 5 && f !== b && harfUzak(acik(xl), f) === 1)) return 'cekim';
        if (turetme(xl, ts.toLowerCase())) return 'cekim';
      }
    }
    return null;
  }
  // 5.12 (Tuna: mitten → "mitteln" / "mitte", außen → "außer" yanlış sayıldı; "1 harf yanlış diye hata veriyor"): yazılan sözlükte BAŞKA
  // bir kelime (ya da başka kelimenin biçimi) ama hedefe yalnız tek harf uzak (hedef ≥ 5 harf): düz yanlış değil 'karışma' küçük hatası
  // (not 2: seviye atlatmaz, panel iki kelimeyi ayırır). İki harf ve üstü (feststehen / feststellen, Antrag / Auftrag) başka kelime kalır.
  function karisma(x, t, lex) {
    const xs = String(x || '').trim(), ts = String(t || '').trim(), lx = lex || LEX;
    if (!xs || ts.length < 5 || /\s/.test(xs) || /\s/.test(ts)) return false;
    // 5.12 doğrulama (yanlış kabul avı: sözlükteki 128 773 komşu çiftin 1 466'sı karışma çıkıyordu): tek harf gerçekten tek harf olsun
    // (umlaut / ß katlamasıyla değil: Größe ≠ Rose), baş harf aynı olsun (Rente ≠ Ente, brauchen ≠ rauchen)
    const a = xs.toLowerCase(), b = ts.toLowerCase();
    if (aileAyni(xs, ts) || a[0] !== b[0] || Math.min(dlev(a, b), dlev(acik(a), acik(b))) !== 1) return false;
    // önek değişimi (abmelden ← anmelden, Vortrag ← Vertrag): yazılan sözlükte olmasa da başka kelimedir (yazım değil karışma)
    return lemHas(xs) || lexHas(lx, xs) || ekLex(xs) || onekTakas(xs, ts);
  }
  // tek kelime sınıflayıcı (bölümler arası ortak kural; gramer / metin / paket / dinleme boşlukları da kullanabilir):
  // G.kelimeSinifi(yazilan, hedef, { lex }) → 'dogru' (aynı ya da ae / oe / ue / ss yazımı, gern = gerne) | 'buyukKucuk' (yalnız harf
  // büyüklüğü) | 'umlaut' (ä / ö / ü düşmüş: Prufung) | 'yazim' (tek harf / yer değiştirme / ß yerine s: Kläte, morgem, Feuerwehrman, Strase) |
  // 'cekim' (aynı kelimenin başka eki / çekimi: kann ↔ können, Apotheken, geregnet) | null (başka kelime: legt / liegt, Staat / Stadt).
  // Girdiler ham (umlautlu, noktalamasız tek kelime) verilmeli; sözlük lexSetzen ile (uygulamada lexSet()).
  function kelimeSinifi(x, t, opts) {
    const xs = String(x || '').trim(), ts = String(t || '').trim();
    if (!xs || !ts) return null;
    if (xs === ts || acik(xs) === acik(ts)) return 'dogru';
    const xl = acik(xs).toLowerCase(), tl = acik(ts).toLowerCase();
    if (esd(xl) === esd(tl)) return xl === tl ? 'buyukKucuk' : 'dogru';
    if (umlFold(xs) === umlFold(ts)) return 'umlaut';
    if (umlAt(xs) === umlAt(ts)) return 'yazim';   // ß yerine tek s (Strase, gros); ss tam doğru
    return yakin(xs, ts, opts && opts.lex) || (karisma(xs, ts, opts && opts.lex) ? 'karisma' : null);
  }
  function pruefenLemma(input, ziel, alts, opts) {
    const cands = [ziel].concat(alts || []), u = norm(input), lex = opts.lex || LEX;
    const sonuc = (urteil, tip, c, tags) => ({ urteil, tip, ziel: c, tags, diff: diff(toks(u), toks(norm(c))) });
    for (const c of cands) { const n = norm(c); if (u === n || firstLow(u) === firstLow(n) || acik(u) === acik(n) || firstLow(acik(u)) === firstLow(acik(n))) return sonuc('richtig', 'dogru', c, []); }
    for (const c of cands) { const n = norm(c); if (acik(u).toLowerCase() === acik(n).toLowerCase()) return sonuc('fast', 'yazim', c, ['groß/klein']); }
    for (const c of cands) { const n = norm(c); if (umlFold(acik(u)) === umlFold(acik(n)) || umlFold(u) === umlFold(n)) return sonuc('fast', 'umlaut', c, ['umlaut']); }
    // 5.12 (denetim: "vorallem" ← vor allem 'edat' yanlışı sayılıyordu): yalnız bitişik / ayrı yazım farkı küçük hata
    { const sik = x => acik(x).toLowerCase().replace(/[\s-]+/g, ''); for (const c of cands) if (sik(u) && sik(u) === sik(norm(c))) return sonuc('fast', 'yazim', c, ['yazım']); }
    for (const c of cands) {
      const ut = toks(u), zt = toks(norm(c));
      if (ut.length !== zt.length) continue;
      const fark = zt.map((t, i) => [ut[i], t]).filter(([x, t]) => x.toLowerCase() !== t.toLowerCase());
      if (fark.length === 1 && yakin(fark[0][0], fark[0][1], lex) === 'yazim') return sonuc('fast', 'yazim', c, ['yazım']);
    }
    for (const c of cands) {
      const ut = toks(u), zt = toks(norm(c));
      if (ut.length !== zt.length) continue;
      const fark = zt.map((t, i) => [ut[i], t]).filter(([x, t]) => x.toLowerCase() !== t.toLowerCase());
      if (fark.length === 1 && yakin(fark[0][0], fark[0][1], lex) === 'cekim') return sonuc('fast', 'cekim', c, ['çekim']);
    }
    for (const c of cands) {
      const ut = toks(u), zt = toks(norm(c));
      if (ut.length !== zt.length) continue;
      const fark = zt.map((t, i) => [ut[i], t]).filter(([x, t]) => x.toLowerCase() !== t.toLowerCase());
      if (fark.length === 1 && !FUNKTION.test(fark[0][1]) && !PRAEP.test(fark[0][1]) && karisma(fark[0][0], fark[0][1], lex)) return sonuc('fast', 'karisma', c, [`karışma: „${fark[0][0]}“ başka kelime`]);
    }
    const r = pruefen(input, ziel, alts);
    r.urteil = 'falsch'; r.tip = 'yanlis';
    r.tags = r.tags.filter(x => x !== 'yazım' && x !== 'umlaut/ß' && x !== 'groß/klein');
    if (!r.tags.length) r.tags.push('farklı');
    return r;
  }

  // Kategorisiert Fehler für Log & Analyse
  function pruefen(input, ziel, alts, opts) {
    if (opts && opts.lemma) return pruefenLemma(input, ziel, alts, opts);
    const cands = [ziel].concat(alts || []);
    const u = norm(input);
    // 8.11: ae / oe / ue / ss yazımı ve virgül farkı her bölümde tam doğru (CLAUDE.md "ae/oe/ue/ss tam doğru"; noktalama gramer hatası değil);
    // gern = gerne. Önceden boşlukta / gramerde / dinlemede ss → "umlaut" küçük hatası (m2) veriyordu, kelime yazmada doğruydu.
    const pAc = s => acik(s).replace(/\s*,\s*/g, ' ').replace(/\s+/g, ' ').trim().replace(/(^| )([Gg])erne(?= |$)/g, '$1$2ern');
    for (const c of cands) {
      const n = norm(c), ua = pAc(u), na = pAc(n);
      if (u === n || firstLow(u) === firstLow(n) || ua === na || firstLow(ua) === firstLow(na)) return { urteil: 'richtig', ziel: c, tags: [], diff: diff(toks(u), toks(n)) };
    }
    // en yakın aday
    let best = cands[0], bestD = Infinity;
    cands.forEach(c => { const d = lev(toks(u), toks(c)); if (d < bestD) { bestD = d; best = c; } });
    const ut = toks(u), zt = toks(best);
    const df = diff(ut, zt);
    const tags = new Set();
    let urteil = 'falsch';
    const vsz = s => s.replace(/\s*,\s*/g, ' ').replace(/\s+/g, ' ').trim();
    if (fold(pAc(u)) === fold(pAc(norm(best))) || umlAt(vsz(u)) === umlAt(vsz(norm(best)))) {
      // ß yerine tek s (Strase) yazım; umlaut düşmüş (Prufung) umlaut
      tags.add(pAc(u).toLowerCase() === pAc(norm(best)).toLowerCase() ? 'groß/klein' : fold(pAc(u)) === fold(pAc(norm(best))) ? 'umlaut/ß' : 'yazım');
      urteil = 'fast';
    } else {
      const dels = df.filter(x => x.op === 'del').map(x => x.t);
      const ins = df.filter(x => x.op === 'ins').map(x => x.t);
      const low = a => a.map(x => x.toLowerCase()).sort().join(' ');
      if (ut.length === zt.length && low(ut) === low(zt)) tags.add('kelime sırası');
      dels.forEach(t => {
        if (/^(sich|mich|dich|uns|euch|mir|dir)$/.test(t) && !ins.some(x => /^(sich|mich|dich|uns|euch|mir|dir)$/.test(x))) tags.add('dönüşlü zamir');
        else if (PRAEP.test(t)) tags.add('edat');
        else if (FUNKTION.test(t)) tags.add('artikel/çekim');
        else if (/^(hat|habe|hast|haben|habt|ist|bin|bist|sind|seid)$/.test(t)) tags.add('yardımcı fiil');
        else if (t === 'nicht') tags.add('nicht');
      });
      // aynı kök, farklı son → çekim hatası; yazım / umlaut / harf büyüklüğü ayrı (8.11: tek kelime sınıflayıcısı, sözlüklü: başka kelime
      // (Staat / Stadt, legen / liegen, Patenschaft / Pate) artık 'artikel/çekim' ya da 'yazım' değil)
      dels.forEach(t => ins.forEach(x => {
        if (x !== t && x.length > 2 && (t.slice(0, 3).toLowerCase() === x.slice(0, 3).toLowerCase() || aileAyni(x, t))) {   // kann ↔ können
          const s = kelimeSinifi(x, t);
          if (s === 'buyukKucuk') tags.add('groß/klein');
          else if (s === 'umlaut') tags.add('umlaut/ß');
          else if (s === 'cekim') tags.add('artikel/çekim');
        }
      }));
      // tek kelimede yazım hatası (Apoteke → Apotheke, Kläte → Kälte, morgem → morgen); son ek farklıysa çekim (mache → macht)
      const nonTrivial = dels.length + ins.length;
      if (nonTrivial === 2 && dels.length === 1 && !FUNKTION.test(dels[0]) && !PRAEP.test(dels[0]) &&
          kelimeSinifi(ins[0], dels[0]) === 'yazim' && !tags.has('artikel/çekim')) {
        tags.add('yazım'); urteil = 'fast';
      }
      if (!tags.size) tags.add(dels.length && !ins.length ? 'eksik kelime' : 'farklı');
    }
    return { urteil, ziel: best, tags: [...tags], diff: df };
  }

  // cümlede boşluk (bos / Goethe boşluğu): önce tam karşılaştırma; boşluk isimken başına eklenen artikel (die Hilfsbereitschaft →
  // Hilfsbereitschaft) kelimeyi bildiğini gösterir; tek kelime farkı yazım ya da çekimse fast (5.11).
  // 12.11 (log 10.11 18:20:04 "eine _____" → "die Mahnung": "yazım, fazla artikel"): opts = { cumle: boşluklu cümle (_____ ya da ___),
  // art: ismin artikeli (der / die / das / Pl) }. Boşluktan önce belirleyici yoksa (Ich habe _____ vergessen) ve artikel ismin cinsiyetine
  // uyuyorsa doğru; belirleyici varsa (eine / große _____) fast 'fazla artikel'. Cümle verilmezse (paket / metin) fast 'fazla artikel'.
  // 'yazım' değil: tip 'cumleFast' (m3, yazım etiketi / kısmi eklenmez).
  const ART_BAS = /^(der|die|das|den|dem|des|ein|eine|einen|einem|einer|eines)$/i;
  const BOS_DET = /^(der|die|das|den|dem|des|(k?ein|mein|dein|sein|ihr|unser|eur|euer)(e|en|em|er|es)?|dies(e|er|es|en|em)|jed(e|er|es|en|em)|welch(e|er|es|en|em)|jen(e|er|es|en|em)|manch(e|er|es|en|em)|im|am|ins|ans|zum|zur|vom|beim|aufs|fuers|uebers|durchs)$/;
  const ART_CINS = { m: ['der', 'den', 'dem', 'des', 'ein', 'einen', 'einem', 'eines'], f: ['die', 'der', 'eine', 'einer'], n: ['das', 'dem', 'des', 'ein', 'einem', 'eines'], pl: ['die', 'den', 'der'] };
  // boşluktan önceki isim öbeğinde belirleyici var mı (sıfat / sayı / zarf atlanır: eine große _____, die drei _____, ein sehr guter _____)
  function bosDetVar(cumle) {
    const on = String(cumle || '').split(/_{3,}/)[0];
    if (/[,.;:!?„“"()]\s*$/.test(on)) return false;
    const w = on.replace(/[„“"()]/g, ' ').trim().split(/\s+/).filter(Boolean);
    for (let i = w.length - 1, n = 0; i >= 0 && n < 4; i--, n++) {
      const k = acik(w[i].toLowerCase());
      if (/[,.;:!?]$/.test(w[i])) return false;
      if (BOS_DET.test(k)) return true;
      if (/^\d+$/.test(k) || /^(sehr|ganz|so|zu|ziemlich|besonders|viel|wenig|mehr|zwei|drei|vier|fuenf|zehn|beiden|beide|vielen|viele|einige|einigen|wenige|wenigen|mehrere|mehreren|ander(e|en|er|es|em))$/.test(k)) continue;
      if (/^[a-zäöüß]+(e|en|er|es|em)$/.test(w[i]) && !/^(gegen|unter|hinter|ueber|wegen|oder|aber|wenn|denn|sondern|nachdem|zwischen|neben|seit|bis|ohne|ihnen|wir|ihr|sie|er|es)$/.test(k)) continue;   // sıfat
      return false;
    }
    return false;
  }
  // art: 'der' | 'die' | 'das' | 'Pl' ya da bunların dizisi (boşluk hem tekil hem çoğul olabilir: Kollegen)
  function artUyar(art, ad) {
    const a = acik(String(ad || '').toLowerCase());
    return [].concat(art || []).some(x => {
      const g = String(x || '').trim().toLowerCase(), c = /^pl/.test(g) ? 'pl' : { der: 'm', die: 'f', das: 'n' }[g];
      return !!c && ART_CINS[c].includes(a);
    });
  }
  function bosPruef(input, ziel, alts, opts) {
    opts = opts || {};
    const r = pruefen(input, ziel, alts);
    if (r.urteil === 'richtig') return r;
    const cands = [ziel].concat(alts || []), ut = toks(input);
    for (const c of cands) {
      const zt = toks(c);
      if (ut.length === zt.length + 1 && ART_BAS.test(ut[0]) && !ART_BAS.test(zt[0])) {
        const kalan = ut.slice(1).join(' ');
        if (pruefen(kalan, c).urteil === 'richtig') {
          // 5.12 (denetim: "eine _____" → "die Mahnung" 7 kez küçük hata): sözlük biçimi (artikel + isim) boşlukta da doğru, artikel ismin
          // cinsiyetine uyuyorsa (boşluktan önce belirleyici olsun olmasın); uymuyorsa küçük hata
          // 5.12 doğrulama (yanlış kabul avı: "eine _____" → "der Abbildung" doğru sayılıyordu): belirleyici VARSA yalnız sözlük artikeli
          // (der / die / das; çoğul biçimde die) doğru + bilgi; çekimli / başka artikel küçük hata. Belirleyici yoksa öbeği kendisi kuruyor:
          // cinsiyete uyan hâl biçimi de (mit … der Abbildung, den Hafen) doğru.
          const det = bosDetVar(opts.cumle), a0 = acik(String(ut[0]).toLowerCase());
          const sozluk = [].concat(opts.art || []).some(x => { const g = String(x || '').trim().toLowerCase(); return /^pl/.test(g) ? a0 === 'die' : a0 === g; });
          if (opts.art && /^[A-ZÄÖÜ]/.test(zt[0]) && (det ? sozluk : artUyar(opts.art, ut[0]))) return Object.assign(r, { urteil: 'richtig', tip: 'dogru', ziel: c, tags: det ? ['bilgi: boşlukta artikel gerekmiyordu'] : [] });
          return Object.assign(r, { urteil: 'fast', tip: 'cumleFast', ziel: c, tags: ['fazla artikel'] });
        }
        // artikel + yazım / çekim hatası birlikte (das Verhaltung ← Verhalten): kelime kendi kuralıyla
        if (zt.length === 1) {
          const k = kelimeSinifi(kalan, zt[0]);
          if (k === 'umlaut') return Object.assign(r, { urteil: 'fast', tip: 'umlaut', ziel: c, tags: ['umlaut/ß'] });
          if (k === 'yazim' || k === 'buyukKucuk') return Object.assign(r, { urteil: 'fast', tip: 'yazim', ziel: c, tags: ['yazım'] });
          if (k === 'cekim') return Object.assign(r, { urteil: 'fast', tip: 'cekim', ziel: c, tags: ['çekim'] });
        }
      }
      if (ut.length !== zt.length) continue;
      const fark = zt.map((t, i) => [ut[i], t]).filter(([x, t]) => x.toLowerCase() !== t.toLowerCase());
      if (fark.length !== 1 || FUNKTION.test(fark[0][1]) || PRAEP.test(fark[0][1])) continue;
      // 8.11: yalnız umlaut düşmüşse (Prufung) 'umlaut' (m2; kelime yazmadaki gibi), yazım (m3) değil; sözlükte başka kelime (legt / liegt) yanlış
      const k = kelimeSinifi(fark[0][0], fark[0][1]);
      if (k === 'umlaut') return Object.assign(r, { urteil: 'fast', tip: 'umlaut', ziel: c, tags: ['umlaut/ß'] });
      if (k === 'yazim') return Object.assign(r, { urteil: 'fast', tip: 'yazim', ziel: c, tags: ['yazım'] });
      if (k === 'cekim') return Object.assign(r, { urteil: 'fast', tip: 'cekim', ziel: c, tags: ['çekim'] });
      if (k === 'karisma') return Object.assign(r, { urteil: 'fast', tip: 'karisma', ziel: c, tags: [`karışma: „${fark[0][0]}“ başka kelime`] });
    }
    // 5.12: boşluğun yanında zaten basılı kelimeler yeniden yazılmış (_____ allem → "vor allem", von der Größe _____ → "abhängig von") ya da
    // araya artikel girmiş (_____ Nebels → "Wegen des"): aranan kelime tam, fazlası cümlede var → doğru
    if (opts.cumle && r.urteil !== 'richtig') {
      const st = new Set(toks(String(opts.cumle).replace(/_{3,}/g, ' ').replace(/[.,!?;:„“"()…]/g, ' ')).map(w => w.toLowerCase()));
      for (const c of cands) {
        const zt = toks(c);
        if (ut.length <= zt.length || ut.length > zt.length + 3) continue;
        for (let i = 0; i + zt.length <= ut.length; i++) {
          if (pruefen(ut.slice(i, i + zt.length).join(' '), c).urteil !== 'richtig') continue;
          const ek = ut.slice(0, i).concat(ut.slice(i + zt.length));
          if (ek.every(w => st.has(w.toLowerCase()) || ART_BAS.test(w))) return Object.assign(r, { urteil: 'richtig', tip: 'dogru', ziel: c, tags: ['bilgi: yalnız boşluktaki kelime yeterliydi'] });
        }
      }
    }
    if (r.urteil === 'fast' && r.tags.includes('umlaut/ß')) r.tip = 'umlaut';
    return r;
  }

  // ---------- Tam cümle kontrolü (sözleşme §3): G.cumleKontrol(giris, hedefler, opts) ----------
  // Kelime düzeyinde ağırlıklı hizalama (DP): eşit 0, kaynaştırma / yazım 2, artikel-çekim 4, yardımcı fiil 5, edat 8, eksik / fazla 10;
  // ilişkisiz kelime yer değiştirmez (eksik + fazla olur), sonra aynı kelime eksik + fazla → 'yer', aynı boşlukta kalan eksik + fazla → 'yanlis'.
  const CK_KAY = { 'in dem': 'im', 'in das': 'ins', 'an dem': 'am', 'an das': 'ans', 'zu dem': 'zum', 'zu der': 'zur', 'bei dem': 'beim',
    'von dem': 'vom', 'auf das': 'aufs', 'ueber das': 'uebers', 'durch das': 'durchs', 'fuer das': 'fuers', 'um das': 'ums' };
  const CK_KAYP = {}; Object.keys(CK_KAY).forEach(k => { CK_KAYP[CK_KAY[k]] = k.split(' ')[0]; });
  const CK_PRAEP = new Set('an auf in ueber unter vor hinter neben zwischen mit nach zu von bei aus seit fuer um gegen ohne durch bis waehrend wegen trotz statt'.split(' '));
  const CK_DET = /^(der|die|das|den|dem|des|(k?ein|mein|dein|sein|ihr|unser|eur|euer)(e|en|em|er|es)?|dies(e|er|es|en|em)|jed(e|er|es|en|em)|welch(e|er|es|en|em))$/;
  const CK_REFL = new Set(['sich', 'mich', 'dich', 'uns', 'euch', 'mir', 'dir']);
  const CK_PRON = { ich: 1, mich: 1, mir: 1, du: 2, dich: 2, dir: 2, er: 3, ihn: 3, ihm: 3, wir: 4, uns: 4, euch: 5, ihnen: 6 };
  // eksikse affedilmeyen kelimeler (26.10 denetim): özne zamiri ve anlamı değiştiren parçacıklar
  const CK_AGIR = new Set(['ich', 'du', 'er', 'sie', 'es', 'wir', 'ihr', 'man', 'nur', 'sonst', 'auch', 'noch', 'immer', 'erst', 'schon']);
  const CK_NEG = new Set(['nicht', 'kein', 'keine', 'keinen', 'keinem', 'keiner', 'keines', 'nie', 'niemals', 'nichts', 'niemand']);
  const CK_SUB = new Set('weil dass ob obwohl wenn nachdem bevor damit falls sobald sodass seitdem waehrend als bis da'.split(' '));
  const CK_W = new Set('wann wo warum wie was wer wen wem wessen woher wohin wieso weshalb welche welcher welches welchen welchem'.split(' '));
  const CK_RELP = new Set('der die das den dem deren dessen denen'.split(' '));
  const CK_KONJ = new Set('und aber oder denn sondern doch auch nur noch schon nicht sogar so dann'.split(' '));
  const CK_SUBJ = new Set(['ich', 'du', 'er', 'wir', 'ihr', 'man', 'sie', 'es']);
  const CK_ENDS = /^(e|en|n|s|es|er|ern|r|m|em|t|st|et|est|te|ten|tet|test|tes|nen|se|sen)?$/;
  const CK_IRR = {}; Object.keys(IRR).forEach(b => IRR[b].concat(b).forEach(f => { CK_IRR[acik(f.toLowerCase())] = b; }));
  const CK_PRT = { sein: 'war', haben: 'hatte', werden: 'wurde', können: 'konnte', müssen: 'musste', wollen: 'wollte', sollen: 'sollte', dürfen: 'durfte', mögen: 'mochte' };
  Object.keys(CK_PRT).forEach(b => praeteritumForms(CK_PRT[b]).forEach(f => { CK_IRR[acik(f)] = b; }));
  ['gewesen', 'gehabt', 'geworden'].forEach((f, i) => { CK_IRR[f] = ['sein', 'haben', 'werden'][i]; });
  // ---------- özne–fiil uyumu (12.11): G.kisiCekimi(yazılan, hedef, bağlam) ----------
  // Aynı fiilin aynı zamandaki (Präsens / Präteritum) başka kişi çekimi mi (besuche ↔ besucht, sind ↔ ist, arbeitet ↔ arbeiten)?
  // Tablo: IRR + modal Präteritum'ları + veri (window.VERBEN ya da veriSetzen) fiillerinin Präsens / Präteritum biçimleri (ayrılabilen fiilde
  // bitişik biçim de: abfährt). Bağlam { kelimeler, i, seg } verilirse hedef kelime mastar / Partizip yerindeyse (modal / werden / haben /
  // sein / lassen'den sonra bölüm sonunda, yan cümlede onlardan önce ya da zu'dan sonra: "Ich muss heute arbeiten") uyum hatası sayılmaz.
  let KISI = null, KISI_V = null;
  function kisiTablo() {
    const D = veri();
    if (KISI && KISI_V === D.verben) return KISI;
    const m = new Map();
    const ekle = (f, key) => { f = acik(String(f || '').toLowerCase().trim()); if (!f || /\s/.test(f)) return; (m.get(f) || m.set(f, new Set()).get(f)).add(key); };
    Object.keys(IRR).forEach(b => IRR[b].forEach(f => ekle(f, b + '|pr')));
    Object.keys(CK_PRT).forEach(b => praeteritumForms(CK_PRT[b]).forEach(f => ekle(f, b + '|pt')));
    (D.verben || []).forEach(v => {
      if (!v || !v.inf || /\s/.test(v.inf)) return;
      let f = []; try { f = praesensForms(v); } catch (e) { /* eksik fiil nesnesi */ }
      const pt = String(v.pt3 || '').split('/')[0].trim().split(/\s+/)[0];
      let ptf = []; try { ptf = pt ? praeteritumForms(pt) : []; } catch (e) { /* */ }
      const kok = v.base || v.inf;
      f.forEach(x => { ekle(x, kok + '|pr'); if (v.pre) ekle(v.pre + x, v.inf + '|pr'); });
      ptf.forEach(x => { ekle(x, kok + '|pt'); if (v.pre) ekle(v.pre + x, v.inf + '|pt'); });
    });
    KISI_V = D.verben; KISI = m;
    return m;
  }
  const LASSEN = new Set(['lasse', 'laesst', 'lasst', 'lassen', 'liess', 'liesst', 'liessen', 'liesst']);
  const yardimciMi = w => { const k = acik(String(w || '').toLowerCase()); return k !== 'sein' && (!!CK_IRR[k] || LASSEN.has(k) || /^moechte(st|n|t)?$/.test(k)); };
  function mastarYeri(kel, seg, i) {
    const k = j => acik(String(kel[j] || '').toLowerCase());
    if (i > 0 && k(i - 1) === 'zu' && (!seg || seg[i - 1] === seg[i])) return true;
    const ayni = j => j >= 0 && j < kel.length && (!seg || seg[j] === seg[i]);
    const son = !ayni(i + 1);
    if (son) { for (let j = i - 1; ayni(j); j--) if (yardimciMi(kel[j])) return true; }
    if (ayni(i + 1) && !ayni(i + 2) && yardimciMi(kel[i + 1])) return true;   // yan cümle: …, weil ich heute arbeiten muss
    return false;
  }
  function kisiCekimi(x, t, ctx) {
    const a = acik(String(x || '').toLowerCase().trim()), b = acik(String(t || '').toLowerCase().trim());
    if (!a || !b || a === b) return false;
    const m = kisiTablo(), A = m.get(a), B = m.get(b);
    if (!A || !B || ![...A].some(key => B.has(key))) return false;
    if (ctx && ctx.kelimeler && ctx.i != null && mastarYeri(ctx.kelimeler, ctx.seg, ctx.i)) return false;
    return true;
  }
  const CK_PART = new Set('schon noch doch mal ja auch nur gern gerne sehr gar eben halt wohl etwa denn lieber immer so dann aber oder und sondern'.split(' '));
  const CK_ZEIT = /^(letzte[nsr]?|naechste[nsr]?|jede[nsr]?|diese[nsr]?|vorige[nsr]?)$/;
  const CK_ADV = new Set('morgen gestern heute jetzt dann hier dort da leider oft manchmal bald spaeter frueher abends morgens vorgestern uebermorgen zuerst danach endlich trotzdem deshalb'.split(' '));
  const ckKey = w => acik(w.toLowerCase());
  // sayı kelimesi = rakam (zehn Minuten = 10 Minuten; dikte TTS "zehn" okur); 'ein' artikel olduğu için yalnız 'eins'
  const CK_SAYI = {};
  'null eins zwei drei vier fuenf sechs sieben acht neun zehn elf zwoelf dreizehn vierzehn fuenfzehn sechzehn siebzehn achtzehn neunzehn zwanzig'.split(' ').forEach((w, i) => { CK_SAYI[w] = String(i); });
  'dreissig vierzig fuenfzig sechzig siebzig achtzig neunzig'.split(' ').forEach((w, i) => { CK_SAYI[w] = String(30 + 10 * i); });
  CK_SAYI.hundert = '100'; CK_SAYI.tausend = '1000';
  const ckUml = w => w.toLowerCase().replace(/ä/g, 'a').replace(/ö/g, 'o').replace(/ü/g, 'u').replace(/ß/g, 'ss');
  // cümle → kelime nesneleri {w: yazılan, k: anahtar, seg: virgül bölümü, kay: kaynaşmış edat ayrık yazıldı}
  function ckTok(s, izin) {   // izin: öğrencide yalnız hedefte de geçen kaynaşmış edatlar birleştirilir (auf. Das ≠ aufs)
    const parca = String(s || '').replace(/\b(zu|nach) Hause\b/gi, '$1hause').replace(/\bso dass\b/gi, 'sodass').replace(/\bnoch mal\b/gi, 'nochmal').replace(/\bmit Hilfe\b/gi, 'mithilfe').replace(/\bauf Grund\b/gi, 'aufgrund')
      .replace(/[„“"«»”‚‘’]/g, ' ').replace(/(\d)[.,:](?=\d)/g, '$1\u2027').replace(/[,;:]/g, ' , ').replace(/[.!?…]+(?=\s|$)/g, ' , ').replace(/[.!?…()[\]/]/g, ' ').split(/\s+/);
    const out = []; let seg = 0;
    parca.forEach(p => {
      if (p === ',') { if (out.length && out[out.length - 1].seg === seg) seg++; return; }
      p = p.replace(/^[-–—']+|[-–—']+$/g, '');
      if (p) { const k = /^\d/.test(p) ? p.replace(/\D/g, '') : ckKey(p); out.push({ w: p.replace(/\u2027/g, '.'), k: CK_SAYI[k] || esd(k), seg, kay: false, bas: !out.length }); }   // sayı: 20.00 = 20:00; zehn = 10; gerne = gern
    });
    for (let i = 0; i < out.length - 1; i++) {
      const k2 = CK_KAY[out[i].k + ' ' + out[i + 1].k];
      if (k2 && out[i].seg === out[i + 1].seg && (!izin || izin.has(k2))) { out.splice(i, 2, { w: out[i].w + ' ' + out[i + 1].w, k: k2, seg: out[i].seg, kay: true, bas: out[i].bas }); }
    }
    return out;
  }
  function ckKok(x, y) {   // aynı kök + çekim eki (gehe/geht, kleine/kleinen, machen/gemacht)
    const dene = (p, q) => { let c = 0; while (c < p.length && c < q.length && p[c] === q[c]) c++; return c >= 3 && CK_ENDS.test(p.slice(c)) && CK_ENDS.test(q.slice(c)); };
    return [[x, y], [x.replace(/^ge/, ''), y], [x, y.replace(/^ge/, '')]].some(([p, q]) => dene(p, q));
  }
  // 1.1.2027 (Tuna: "Stress verursacht häufig Kopfschmerzen." ← oft yanlış sayıldı; denetçiler: Uni / Universität, Oma / Großmutter,
  // deshalb / deswegen …): tam cümlede birbirinin yerine geçen kelimeler (anahtarlar ckKey biçiminde). Hedef kelimenin kendisi böyle
  // yazılırsa kabul edilmez (ckHedefVar: 'hedef kelime' → uygulama "tekrar dene" der). window.ANLAMDAS_TAM ile uzatılabilir.
  const CK_TAM_GRUP = [['oft', 'haeufig'], ['uni', 'universitaet'], ['oma', 'grossmutter'], ['opa', 'grossvater'], ['handy', 'smartphone', 'mobiltelefon'],
    ['rad', 'fahrrad'], ['foto', 'photo'], ['doktor', 'arzt'], ['samstag', 'sonnabend'], ['nur', 'bloss', 'lediglich'], ['jetzt', 'nun'], ['schon', 'bereits'],
    ['auch', 'ebenfalls'], ['deshalb', 'deswegen', 'daher', 'darum'], ['obwohl', 'obgleich'], ['toll', 'super', 'prima', 'klasse'],
    ['etwa', 'ungefaehr', 'circa', 'zirka', 'ca'], ['weil', 'da'], ['leute', 'menschen'], ['lkw', 'lastwagen'], ['pkw', 'auto'], ['mama', 'mutti'], ['papa', 'vati'],
    ['bezahlen', 'zahlen'], ['bezahle', 'zahle'], ['bezahlst', 'zahlst'], ['bezahlt', 'zahlt'], ['bekommen', 'kriegen'], ['bekomme', 'kriege'], ['bekommst', 'kriegst'], ['bekommt', 'kriegt'],
    ['schauen', 'gucken'], ['schaue', 'gucke'], ['schaust', 'guckst'], ['schaut', 'guckt'], ['geschaut', 'geguckt'], ['angeschaut', 'angeguckt'],
    ['januar', 'jaenner'], ['zweimal', '2mal'], ['vielen', 'herzlichen']];
  let CK_TAM = null;
  const ckTam = (x, y) => {
    if (!CK_TAM) {
      CK_TAM = new Map();
      const ek = (typeof window !== 'undefined' && Array.isArray(window.ANLAMDAS_TAM)) ? window.ANLAMDAS_TAM : [];
      CK_TAM_GRUP.concat(ek.map(g => (g || []).map(w => ckKey(String(w))).filter(w => w && !/\s/.test(w)))).forEach(g => g.forEach(w => { const m = CK_TAM.get(w) || CK_TAM.set(w, new Set()).get(w); g.forEach(v => { if (v !== w) m.add(v); }); }));
    }
    const m = CK_TAM.get(x); return !!m && m.has(y);
  };
  let ckEmir = false;   // hedef cümle emir mi ("!" ile bitiyor): cumleKontrol her hedef için kurar
  // Türkçede çoğu zaman karşılığı olmayan kipsel parçacıklar: cümle / bölüm başında değilse eksikliği ya da fazlalığı hata değil
  const CK_SERBEST = new Set(['mal', 'denn', 'doch', 'ja', 'halt']);
  // öğrenci kelimesi a ile hedef kelimesi b arasındaki ilişki: [tip, maliyet, etiket] ya da null (ilişkisiz)
  function ckIliski(a, b) {
    const x = a.k, y = b.k;
    if (x === y) return a.bit ? ['yazim', 2, 'yazım'] : a.kay === b.kay ? ['ok', 0, ''] : ['yazim', 2, 'kaynaştırma'];   // bit: bileşik ayrı yazıldı (schmerz Tabletten)
    if (ckTam(x, y)) return ['es', 1, 'eş anlamlı'];
    // emir kipinde isteğe bağlı -e (Überquer / Überquere, Konzentrier / Konzentriere dich): cümlenin ilk kelimesinde
    if (ckEmir && a.bas && b.bas && x.length >= 3 && (x + 'e' === y || y + 'e' === x) && !CK_DET.test(x) && !CK_DET.test(y)) return ['ok', 0, ''];
    const ua = ckUml(a.w), ub = ckUml(b.w), baskaKelime = ((LEX && lexHas(LEX, a.w)) || ekLex(a.w)) && a.w.toLowerCase() !== b.w.toLowerCase();
    if (ua === ub && !a.kay && !b.kay) return ['yazim', 2, 'umlaut'];
    if (umlAt(a.w) === umlAt(b.w) && !a.kay && !b.kay) return ['yazim', 2, 'yazım'];   // ß yerine tek s (Strase, gros): yazım (ss tam doğru)   // umlaut yerine düz ünlü (fur → für, Madchen): klavye hatası sayılır, küçük hata
    if (CK_NEG.has(x) !== CK_NEG.has(y)) return null;   // kein / nicht ↔ ein: anlam değişir
    if (ekLex(a.w)) return null;   // ek sözlükte ayrı kelime (drüber ≠ drüben): yazım / çekim değil
    if (CK_DET.test(x) && CK_DET.test(y)) return ['cekim', 4, 'artikel/çekim'];
    if (CK_REFL.has(x) && CK_REFL.has(y)) return ['cekim', 4, 'dönüşlü zamir'];   // mir ↔ mich: CLAUDE.md'ye göre falsch (aşağıda)
    if (CK_PRON[x] && CK_PRON[x] === CK_PRON[y]) return ['cekim', 4, 'artikel/çekim'];
    const ix = CK_IRR[x], iy = CK_IRR[y];
    if (ix && iy) {
      if (ix === iy) return ['cekim', 4, 'artikel/çekim'];
      if ((ix === 'haben' && iy === 'sein') || (ix === 'sein' && iy === 'haben')) return ['aux', 5, 'yardımcı fiil'];
    }
    const px = CK_PRAEP.has(x) ? x : CK_KAYP[x], py = CK_PRAEP.has(y) ? y : CK_KAYP[y];
    if (px && py) return px === py ? ['cekim', 4, 'artikel/çekim'] : ['edat', 8, 'edat'];
    if (px || py) return null;
    // yer değiştirme tek hata (5.11); 8.11: umlautlu harfte de (scühtzt → schützt), uzunluk hedefin kendi harfleriyle (ä tek harf)
    const tl = b.w.toLowerCase(), al = a.w.toLowerCase();
    let d = Math.abs(x.length - y.length) > 2 ? 3 : dlev(x, y);
    if (d > 1 && Math.abs(al.length - tl.length) <= 2 && /[äöüß]/.test(al + tl)) d = Math.min(d, dlev(al, tl), dlev(umlAt(al), umlAt(tl)));
    const hosgoru = (tl.length >= 5 && d === 1) || (tl.length >= 10 && d <= 2);
    const cekimsiz = cekimsizMi(b.w);
    if (hosgoru && !baskaKelime && ciftHarf(x, y)) return ['yazim', 2, 'yazım'];   // Feuerwehrman: çift harf, ek değil
    if (!cekimsiz && (ckKok(x, y) || ckKok(ua, ub))) return ['cekim', 4, 'artikel/çekim'];   // ek farkı her zaman çekim (sıfat / fiil eki), sözlükte olmasa da
    if (hosgoru && !baskaKelime) return ['yazim', 2, 'yazım'];
    if (!cekimsiz && aileAyni(a.w, b.w)) return ['cekim', 4, 'artikel/çekim'];   // aynı fiilin başka biçimi (liest ↔ lesen)
    return null;
  }
  // tek hedefe karşı hizalama → { diff, items, skor, ... }
  const ckFonk = k => /^\d/.test(k) || CK_DET.test(k) || CK_PRAEP.has(k) || !!CK_KAYP[k] || !!CK_PRON[k] || CK_REFL.has(k) || CK_SUB.has(k) || CK_W.has(k) || CK_KONJ.has(k) || CK_SUBJ.has(k) || CK_NEG.has(k);
  const ckBuyuk = t => t.w.charAt(0) !== t.w.charAt(0).toLowerCase();
  // hedef cümlenin yapısı: yan cümle bölümleri (weil/dass … ya da virgülden sonra W-sözcüğü / ilgi zamiri) ve ana cümlelerde çekimli fiil adayları
  function ckYapi(T, opts) {
    const ff = new Set();
    if (opts.fiil) { try { praesensForms(opts.fiil).forEach(f => ff.add(ckKey(f))); if (opts.fiil.pt3) praeteritumForms(opts.fiil.pt3.split('/')[0].split(' ')[0]).forEach(f => ff.add(ckKey(f))); } catch (e) { /* eksik fiil nesnesi */ } }
    const yanSeg = new Set(), fiilAday = new Set(), segs = [...new Set(T.map(t => t.seg))];
    segs.forEach((sg, si) => {
      const js = T.map((t, j) => j).filter(j => T[j].seg === sg), ilk = T[js[0]];
      if (CK_SUB.has(ilk.k) || (si > 0 && (CK_W.has(ilk.k) || CK_RELP.has(ilk.k))) || (/^(um|ohne|statt|anstatt)$/.test(ilk.k) && js.some(j => T[j].k === 'zu'))) { yanSeg.add(sg); return; }
      const irr = js.find(j => (CK_IRR[T[j].k] && T[j].k !== 'sein') || ff.has(T[j].k));   // ilk haben/sein/werden/modal ya da sorunun fiili
      if (irr != null) fiilAday.add(irr);
      js.forEach((j, n) => {
        const t = T[j], onc = n > 0 ? T[js[n - 1]] : null, sonra = n < js.length - 1 ? T[js[n + 1]] : null;
        if ((!t.bas && ckBuyuk(t)) || ckFonk(t.k) || CK_PART.has(t.k) || /^(alle|beide|selbst|selber|allein)$/.test(t.k)) return;   // Wir alle hoffen: alle fiil değil
        if (sonra && CK_SUBJ.has(sonra.k)) fiilAday.add(j);            // devrik: Morgen gehe ich …
        else if (n === 1 && CK_SUBJ.has(onc.k)) fiilAday.add(j);        // düz: Ich gehe …
        else if (n >= 1 && n <= 4 && !t.bas && ckOzne(js.slice(0, n).map(i => T[i]))) fiilAday.add(j);   // isim öbeği özne: Meine Mutter kocht … (8.11)
        else if (n >= 2 && n <= 5 && !t.bas && ckOge(js.slice(0, n).map(i => T[i]), 0, false) === n) fiilAday.add(j);   // edat öbeği Vorfeld: Am Sonntag kocht …
      });
    });
    return { yanSeg, fiilAday };
  }
  // geçerli başka dizilişler (yalnız öğrencide yer değişikliği varsa denenir): Vorfeld değişimi ve ana / yan cümle değişimi
  function ckZarf(R) {   // R'nin başındaki zaman / yer öbeğinin uzunluğu (0: yok)
    const k = R[0].k;
    if (!ckBuyuk(R[0]) && !ckFonk(k) && !CK_PART.has(k) && !CK_IRR[k] && !(R[1] && ckBuyuk(R[1]) && /(e|en|em|er|es)$/.test(k))) return 1;   // gestern, morgen, leider
    if (CK_PRAEP.has(k) || CK_KAYP[k]) { for (let i = 1; i < Math.min(R.length, 5); i++) if (ckBuyuk(R[i])) return i + 1; return 0; }
    if (CK_ZEIT.test(k) && R[1] && ckBuyuk(R[1])) return 2;   // letztes Jahr, nächste Woche
    return 0;
  }
  // 8.11: Vorfeld'e her zarf / edat öbeği taşınabilir (araya dönüşlü / nesne zamiri girse de: Gestern habe ich mich … angemeldet;
  // Beim Chef habe ich mich beschwert; Am Wochenende treffe ich meine Freunde); özne isim öbeği de olabilir (Am Sonntag kocht meine Mutter …)
  const CK_ZARF2 = new Set('gern lange oft immer selten meistens sofort plötzlich ploetzlich wieder schnell langsam allein gestern morgen heute'.split(' '));
  const CK_ZAMIR = new Set(['mich', 'dich', 'sich', 'uns', 'euch', 'mir', 'dir', 'ihm', 'ihn', 'ihr', 'ihnen', 'es']);
  function ckOge(R, p, ilk) {   // R[p]'den başlayan zarf / edat öbeğinin uzunluğu (0: yok); ilk: zamirlerden sonraki ilk konum (eski tek kelime kuralı)
    const t = R[p]; if (!t) return 0;
    const k = t.k;
    // edat öbeği: edat + (artikel / sıfat / sayı)* + isim (+ ardışık özel ad: bei Herrn Müller); edat + zarf (seit gestern, bis morgen).
    // Ardından und / oder ya da Genitiv artikeli geliyorsa (für Kinder und Senioren, die Liste der …) öbek bölünmez: 0
    if (CK_PRAEP.has(k) || CK_KAYP[k]) {
      if (R[p + 1] && CK_ADV.has(R[p + 1].k)) return 2;
      for (let i = p + 1; i < Math.min(R.length, p + 5); i++) {
        const u = R[i];
        if (ckBuyuk(u)) {
          let e = i + 1; while (e < R.length && ckBuyuk(R[e])) e++;
          if (R[e] && (/^(und|oder|sowie)$/.test(R[e].k) || /^(der|des)$/.test(R[e].k))) return 0;
          return e - p;
        }
        if (!(CK_DET.test(u.k) || /^\d/.test(u.k) || (!ckFonk(u.k) && !CK_ADV.has(u.k) && !CK_ZARF2.has(u.k) && !CK_PART.has(u.k) && !CK_IRR[u.k]))) return 0;
      }
      return 0;
    }
    if (CK_ZEIT.test(k) && R[p + 1] && ckBuyuk(R[p + 1])) return 2;   // letztes Jahr, nächste Woche
    if (R[p + 1] && /^(genug|wieder|noch|mehr)$/.test(R[p + 1].k)) return 0;   // lange genug, immer wieder / noch / mehr: birlikte
    if ((CK_ADV.has(k) || CK_ZARF2.has(k)) && R[p + 1] && /^(abend|morgen|mittag|vormittag|nachmittag|nacht|frueh)$/.test(R[p + 1].k) && ckBuyuk(R[p + 1])) return 2;   // heute Abend
    if (CK_ADV.has(k) || CK_ZARF2.has(k)) return 1;
    if (ilk && p + 1 < R.length && ckZarf(R.slice(p)) === 1) return 1;   // eski kural: gestern, leider …
    return 0;
  }
  // A (Vorfeld) özne mi: özne zamiri, artikel / iyelikle başlayan isim öbeği (meine Mutter), ya da tek büyük harfli ad (Mario)
  const ckOzne = A => (A.length === 1 && CK_SUBJ.has(A[0].k)) || (A.length >= 2 && A.length <= 4 && CK_DET.test(A[0].k) && ckBuyuk(A[A.length - 1]) && !A.some(t => CK_PRAEP.has(t.k)))
    || (A.length === 1 && !ckFonk(A[0].k) && !CK_ADV.has(A[0].k) && !CK_ZARF2.has(A[0].k) && !CK_PART.has(A[0].k) && /^[A-ZÄÖÜ]/.test(A[0].w) && !lexHas(LEX, A[0].w));   // ad: sözlükte yok (Herzlich değil)
  function ckVaryant(T, y) {
    const out = [], segs = [...new Set(T.map(t => t.seg))], parca = sg => T.filter(t => t.seg === sg);
    const kucult = t => t.bas && t.w !== 'Sie' && (ckFonk(t.k) || CK_ADV.has(t.k) || CK_ZARF2.has(t.k) || CK_ZEIT.test(t.k));
    const kopya = (arr, sg) => arr.map(t => Object.assign({}, t, { seg: sg, bas: false, ilk: t.bas || t.ilk, w: kucult(t) ? t.w.charAt(0).toLowerCase() + t.w.slice(1) : t.w }));
    const bas = V => { V[0] = Object.assign({}, V[0], { w: V[0].w.charAt(0).toUpperCase() + V[0].w.slice(1) }); return V; };
    segs.forEach(sg => {
      if (y.yanSeg.has(sg)) return;
      const P = parca(sg), j0 = T.indexOf(P[0]), vj = P.findIndex(t => y.fiilAday.has(T.indexOf(t)));
      if (vj < 1 || /^(und|aber|oder|denn|sondern)$/.test(P[0].k)) return;
      const A = P.slice(0, vj), V = P[vj], R = P.slice(vj + 1);
      const ekle = yeni => out.push(bas(T.slice(0, j0).concat(kopya(yeni, sg), T.slice(j0 + P.length))));
      const azarf = ckOge(A, 0, true) === A.length && !ckOzne(A);
      // Morgen gehe ich … → Ich gehe morgen …; Am Sonntag kocht meine Mutter … → Meine Mutter kocht am Sonntag …
      let nR = 0;
      if (R.length >= 2 && CK_SUBJ.has(R[0].k) && !(A.length === 1 && CK_SUBJ.has(A[0].k))) nR = 1;
      else if (azarf && R.length >= 3 && CK_DET.test(R[0].k)) {
        for (let i = 1; i < Math.min(R.length - 1, 4); i++) if (ckBuyuk(R[i])) { nR = i + 1; break; }
        if (nR && R[nR] && /^(und|oder|sowie|der|des)$/.test(R[nR].k)) nR = 0;   // die Liste der Zutaten: Genitiv / bağlaçlı öbek bölünmez
      }
      if (nR) { ekle(R.slice(0, nR).concat(V, A, R.slice(nR))); return; }
      // Ich gehe morgen … → Morgen gehe ich …; Ich habe mich gestern … → Gestern habe ich mich …; Ich treffe meine Freunde am Wochenende → Am Wochenende …
      if (!ckOzne(A)) return;
      let ilk = 0; while (ilk < R.length && CK_ZAMIR.has(R[ilk].k)) ilk++;
      for (let p = 0; p < R.length; p++) {
        if (/^(und|oder|aber|sondern|sowie)$/.test(R[p].k)) break;   // ikinci bağlaç öğesinden Vorfeld'e taşınmaz
        // von zu Hause; nicht immer / erst heute (kapsam: odak parçacığı ayrılmaz); Empfehlung von Herrn Weber (von + isim: ismin niteleyicisi)
        if (p > 0 && (CK_PRAEP.has(R[p - 1].k) || CK_KAYP[R[p - 1].k] || CK_NEG.has(R[p - 1].k) || /^(erst|nur|auch|sogar|schon|noch|so|zu)$/.test(R[p - 1].k))) continue;
        if (p > 0 && /^(von|vom)$/.test(R[p].k) && ckBuyuk(R[p - 1])) continue;
        const B = ckOge(R, p, p === ilk);
        if (!B) continue;
        ekle(R.slice(p, p + B).concat(V, A, R.slice(0, p), R.slice(p + B)));
        p += B - 1;
      }
    });
    if (segs.length === 2) {   // Ich komme, wenn … ↔ Wenn …, komme ich
      const P0 = parca(segs[0]), P1 = parca(segs[1]);
      if (!y.yanSeg.has(segs[0]) && y.yanSeg.has(segs[1]) && P0.length >= 2 && CK_SUBJ.has(P0[0].k) && y.fiilAday.has(T.indexOf(P0[1])))
        out.push(bas(kopya(P1, 0).concat(kopya([P0[1], P0[0]].concat(P0.slice(2)), 1))));
      else if (y.yanSeg.has(segs[0]) && !y.yanSeg.has(segs[1]) && P1.length >= 2 && y.fiilAday.has(T.indexOf(P1[0])) && CK_SUBJ.has(P1[1].k))
        out.push(bas(kopya([P1[1], P1[0]].concat(P1.slice(2)), 0).concat(kopya(P0, 1))));
    }
    return out;
  }
  const ckYaz = (T, orj) => T.map((t, i) => (i && T[i - 1].seg !== t.seg ? ', ' : i ? ' ' : '') + t.w).join('') + ((String(orj).trim().match(/[.!?]+$/) || [''])[0]);
  function ckHizala(S, T, opts, yapi) {
    const n = S.length, m = T.length, C = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
    const R = Array.from({ length: n }, (_, i) => T.map(t => ckIliski(S[i], t)));
    for (let i = n; i >= 0; i--) for (let j = m; j >= 0; j--) {
      if (i === n && j === m) continue;
      let c = Infinity;
      if (i < n && j < m && R[i][j]) c = R[i][j][1] + C[i + 1][j + 1];
      if (i < n) c = Math.min(c, 10 + C[i + 1][j]);
      if (j < m) c = Math.min(c, 10 + C[i][j + 1]);
      C[i][j] = c;
    }
    let it = [], i = 0, j = 0;
    while (i < n || j < m) {
      if (i < n && j < m && R[i][j] && C[i][j] === R[i][j][1] + C[i + 1][j + 1]) { it.push({ t: R[i][j][0], si: i, ti: j, rel: R[i][j] }); i++; j++; }
      else if (i < n && C[i][j] === 10 + C[i + 1][j]) it.push({ t: 'fazla', si: i++ });
      else it.push({ t: 'eksik', ti: j++ });
    }
    // yer değiştirme: fazla kelime başka yerde eksik olanla aynıysa (önce birebir, sonra yazım / çekim farkıyla; artikel / zamir hariç)
    [0, 1].forEach(tur => it.forEach(f => {
      if (f.t !== 'fazla') return;
      const e = it.find(x => x.t === 'eksik' && (r => r && (tur ? r[0] !== 'edat' && r[0] !== 'aux' && !CK_DET.test(T[x.ti].k) && !CK_PRON[T[x.ti].k] : r[0] === 'ok'))(ckIliski(S[f.si], T[x.ti])));
      if (e) { f.t = 'yer'; f.ti = e.ti; f.rel = ckIliski(S[f.si], T[e.ti]); e.sil = true; }
    }));
    it = it.filter(x => !x.sil);
    // aynı boşlukta kalan eksik + fazla → yanlış kelime (fazlanın yerinde)
    for (let a = 0; a < it.length;) {
      if (it[a].t !== 'fazla' && it[a].t !== 'eksik') { a++; continue; }
      let b = a; while (b < it.length && (it[b].t === 'fazla' || it[b].t === 'eksik')) b++;
      const fz = it.slice(a, b).filter(x => x.t === 'fazla'), ek = it.slice(a, b).filter(x => x.t === 'eksik');
      for (let k = 0; k < Math.min(fz.length, ek.length); k++) { fz[k].t = 'yanlis'; fz[k].ti = ek[k].ti; ek[k].sil = true; }
      a = b;
    }
    it = it.filter(x => !x.sil);
    // aynı kelime iki kez geçiyorsa (ich … ich) eşleşmeyi komşulara göre düzelt
    const uyum = (si, ti) => (si > 0 && ti > 0 && S[si - 1].k === T[ti - 1].k ? 1 : 0) + (S[si + 1] && T[ti + 1] && S[si + 1].k === T[ti + 1].k ? 1 : 0);
    const es = it.filter(x => x.t === 'ok' || x.t === 'yer');
    es.forEach(a => es.forEach(b => {
      if (a === b || S[a.si].k !== S[b.si].k || T[a.ti].k !== T[b.ti].k) return;
      if (uyum(a.si, b.ti) + uyum(b.si, a.ti) > uyum(a.si, a.ti) + uyum(b.si, b.ti)) { const t = a.ti; a.ti = b.ti; b.ti = t; }
    }));
    // etiketler, ceza
    const tags = new Set(), ana = [];
    let ceza = 0, kucuk = 0;
    const s2t = {}; it.forEach(x => { if (x.si != null && x.ti != null) s2t[x.si] = x.ti; });
    const { yanSeg, fiilAday } = yapi;
    it.forEach(x => {
      const sw = x.si != null ? S[x.si].w : '', tw = x.ti != null ? T[x.ti].w : '';
      x.w = sw; x.d = tw;
      if (x.t === 'es') { x.t = 'ok'; x.es = true; tags.add(`bilgi: „${sw}“ de olur (${tw})`); return; }
      if (x.t === 'ok') {
        if (sw !== tw && x.si > 0 && !T[x.ti].bas && !T[x.ti].ilk && sw.charAt(0) !== tw.charAt(0) && sw.charAt(0).toLowerCase() === tw.charAt(0).toLowerCase()) tags.add('büyük/küçük harf');   // zehn ↔ 10 harf büyüklüğü değil
        return;
      }
      if (x.t === 'yazim') { tags.add(x.rel[2]); ceza += x.rel[2] === 'kaynaştırma' ? 0.2 : 0.25; kucuk++; return; }
      if (x.t === 'cekim' || x.t === 'aux') { tags.add(x.rel[2]); ceza += 0.5; kucuk++; x.t = 'yanlis'; return; }
      if (x.t === 'edat') { tags.add('edat'); ceza += 1; ana.push(x); x.t = 'yanlis'; return; }
      if (x.t === 'yer') { tags.add('kelime sırası'); if (x.rel[0] !== 'ok') tags.add(x.rel[2]); ceza += 0.5 + (x.rel[0] === 'ok' ? 0 : 0.25); kucuk++; return; }
      if (x.t === 'yanlis') { tags.add('yanlış kelime'); ceza += 1; ana.push(x); return; }
      const k = (x.t === 'eksik' ? T[x.ti] : S[x.si]).k;
      // 1.1.2027: hata sayılmayan eksik / fazla kelimeler — kipsel parçacık (bölüm başında değilse), sayıdan sonra "Uhr" (um 8 / um 8 Uhr),
      // wenn / falls cümlesinden sonra ana cümle başında "dann"
      { const dz = x.t === 'eksik' ? T : S, i = x.t === 'eksik' ? x.ti : x.si, bolumBasi = i === 0 || dz[i - 1].seg !== dz[i].seg;
        if ((CK_SERBEST.has(k) && !bolumBasi) || (k === 'uhr' && i > 0 && /^\d+$/.test(dz[i - 1].k))
          || (k === 'dann' && x.t === 'fazla' && bolumBasi && i > 0 && T.some(t => t.k === 'wenn' || t.k === 'falls'))) { x.serbest = true; return; } }
      if (CK_DET.test(k)) { tags.add('artikel/çekim'); ceza += 0.5; kucuk++; return; }
      if (CK_PRAEP.has(k) || CK_KAYP[k]) tags.add('edat');
      else if (k === 'sich' || (CK_REFL.has(k) && opts.fiil && opts.fiil.refl)) tags.add('dönüşlü zamir');
      else tags.add(x.t === 'eksik' ? 'eksik kelime' : 'fazla kelime');
      ceza += 1; ana.push(x);
    });
    // fiil yeri: yalnız yer değişikliği varsa, sezgisel ve temkinli
    if (it.some(x => x.t === 'yer')) {
      const t2s = {}; Object.keys(s2t).forEach(s => { t2s[s2t[s]] = +s; });
      let fy = false;
      yanSeg.forEach(sg => {   // yan cümlede son kelime (fiil) öğrencide bölümün sonunda değil
        const js = T.map((t, j) => j).filter(j => T[j].seg === sg), son = js[js.length - 1];
        if (js.length < 3 || ckBuyuk(T[son]) || t2s[son] == null) return;
        if (js.slice(0, -1).some(j => t2s[j] != null && t2s[j] > t2s[son])) fy = true;
      });
      fiilAday.forEach(j => {   // ana cümlede fiilden önce tek öbek (hedefte bitişik kelimeler) olmalı
        const q = t2s[j]; if (q == null) return;
        const on = []; for (let s = 0; s < q; s++) { if (s2t[s] == null) return; on.push(s2t[s]); }
        if (!on.length) { if (j > 0) fy = true; return; }
        if (j === 0) { fy = true; return; }
        const mn = Math.min(...on), mx = Math.max(...on);
        if (mx - mn + 1 !== on.length || new Set(on).size !== on.length) fy = true;
      });
      if (fy) tags.add('fiil yeri');
    }
    const skor = Math.max(0, Math.round((1 - ceza / Math.max(S.length, T.length, 1)) * 100) / 100);
    return { it, tags, ana, kucuk, skor, S, T, fiilAday };
  }
  // hedef kelime (opts.hedefKelime) cevapta var mı: hedefteki karşılığı eşlenmiş mi, yoksa öğrencide aynı kök var mı
  function ckHedefVar(h, r) {
    const ht = ckTok(h).filter(t => !CK_DET.test(t.k) && t.k !== 'sich');
    const ON = /^(ab|an|auf|aus|ein|mit|nach|vor|zu|zurueck|weg|fern|her|hin|los|teil|fest|um|statt)/;
    return ht.every(h1 => {
      const varyant = [h1].concat(ON.test(h1.k) ? [{ w: h1.w.replace(ON, ''), k: h1.k.replace(ON, ''), kay: false }] : []);
      const tutar = t => varyant.some(v => v.k.length >= 2 && (r2 => r2 && ['ok', 'yazim', 'cekim'].includes(r2[0]))(ckIliski(t, v)));
      const tj = r.T.map((t, j) => j).filter(j => tutar(r.T[j]));
      if (!tj.length) return true;   // hedefte bulunamadı (ör. lemma gehen ↔ gegangen): denetlenemez, cezalandırma
      return tj.some(j => r.it.some(x => x.ti === j && x.t !== 'eksik' && !x.es && (x.t !== 'yanlis' || (x.rel && x.rel[0] === 'cekim') || tutar(r.S[x.si]))));
    });
  }
  // Not: hata yok → richtig (büyük/küçük harf, noktalama, ae/oe/ue/ss sayılmaz); yalnız sıra / küçük hatalar (yazım, umlaut, kaynaştırma,
  // artikel-çekim, yardımcı fiil, yer) ve skor ≥ 0,75 → fast; tek büyük hata yalnız ≥ 6 kelimelik cümlede tek eksik / fazla sıradan kelimeyse
  // ve skor ≥ 0,8 → fast; yanlış kelime, edat, dönüşlü zamir, olumsuzluk, fiil → falsch. opts.hedefKelime cevapta yok / başka kelime → falsch.
  // opts.fiil (fiil nesnesi, isteğe bağlı): çekimli biçimleri fiil yeri sezgisine ve dönüşlü zamir etiketine yardım eder.
  // bileşik isim ayrı yazıldı (Diese schmerz Tabletten → Schmerztabletten; dikte 7.11): öğrencinin yan yana iki kelimesi birleşince hedefte
  // bir kelimeyse tek kelime sayılır (ckIliski: 'yazım', küçük hata); parçalardan biri hedefte tek başına geçiyorsa birleştirilmez
  function ckBirlesik(S, T) {
    const tk = new Set(T.map(t => t.k));
    // 5.12: tireli bileşik ayrı yazılmış (Pizza Service ← Pizza-Service): tiresiz anahtar → hedefteki anahtar
    const tire = new Map(); T.forEach(t => { if (/-/.test(t.k)) tire.set(t.k.replace(/-/g, ''), t.k); });
    const out = S.slice();
    for (let i = 0; i < out.length - 1; i++) {
      const a = out[i], b = out[i + 1], k0 = a.k + b.k, k = tk.has(k0) ? k0 : tire.get(k0);
      if (a.seg !== b.seg || a.kay || b.kay || !k || tk.has(a.k) || tk.has(b.k)) continue;
      out.splice(i, 2, { w: a.w + ' ' + b.w, k, seg: a.seg, kay: false, bas: a.bas, bit: true });
    }
    return out;
  }
  function cumleKontrol(giris, hedefler, opts) {
    opts = opts || {};
    const hl = (Array.isArray(hedefler) ? hedefler : [hedefler]).filter(h => h && String(h).trim());
    if (!hl.length) return { urteil: 'falsch', tags: [], enYakin: '', skor: 0, diff: [] };
    const S0 = ckTok(giris, new Set());
    if (!S0.length) return { urteil: 'falsch', tags: ['boş'], enYakin: hl[0], skor: 0, diff: ckTok(hl[0]).map(t => ({ t: 'eksik', w: '', d: t.w })) };
    let en = null, S;
    const dene = (T, y, h) => {
      const r = ckHizala(S, T, opts, y); r.h = h;
      if (!en || r.skor > en.skor || (r.skor === en.skor && r.ana.length + r.kucuk < en.ana.length + en.kucuk)) en = r;
      return r;
    };
    // 1.1.2027: "bitte"nin yeri serbest (Bitte hör mir zu! = Hör mir bitte zu!): iki tarafta da tam bir kez geçiyorsa ikisinden de çıkarılır
    const bitteSiz = A => { const B = A.filter(t => t.k !== 'bitte'); if (B.length && !B[0].bas) B[0] = Object.assign({}, B[0], { bas: true }); return B; };
    hl.forEach(h => {
      ckEmir = /![“”"]?\s*$/.test(String(h));
      let T = ckTok(h);
      S = ckBirlesik(ckTok(giris, new Set(T.filter(t => CK_KAYP[t.k]).map(t => t.k))), T);
      if (T.filter(t => t.k === 'bitte').length === 1 && S.filter(t => t.k === 'bitte').length === 1 && T.length > 2) { T = bitteSiz(T); S = bitteSiz(S); }
      const y = ckYapi(T, opts);
      // soru, emir ve 'bitte' cümlelerinde başka diziliş anlamı değiştirir (Er hat wie …? / Sie füllen bitte …): varyant üretilmez
      const sabit = /[?!]\s*$/.test(h) || /\bbitte\b/i.test(h) || /^\s*(wer|wen|wem|wessen|was|wie|wo|wann|warum|wohin|woher|welche[rnms]?|wieso|weshalb|womit|worüber|wofür)\b/i.test(h);
      if (dene(T, y, h).it.some(x => x.t === 'yer') && !sabit) ckVaryant(T, y).forEach(V => dene(V, ckYapi(V, opts), ckYaz(V, h)));
    });
    const r = en, tags = r.tags, hata = r.ana.length + r.kucuk > 0;
    const yalnizSira = hata && !r.ana.length && r.it.every(x => x.t === 'ok' || (x.t === 'yer' && x.rel[0] === 'ok'));
    // 8.11: kelimeleri doğru ama sırası tamamen bozuk cümle (ist. hoch so Bremen … Ich) küçük hata değil: öğrenci sırasında hedef sırası
    // kırılan komşu çift sayısı ≥ 5 ve ≥ kelimelerin yarısıysa ya da ≥ 4 kırılma ve çiftlerin ≥ %55'i ters sıradaysa yanlış
    // (tek öbek taşıma + özne / fiil yer değişimi: ≤ 4 kırılma, ters çift oranı ~%50 altı → küçük hata kalır)
    const es = r.it.filter(x => x.si != null && x.ti != null).sort((a, b) => a.si - b.si);
    let kirik = 0, ters = 0; for (let i = 1; i < es.length; i++) if (es[i].ti !== es[i - 1].ti + 1) kirik++;
    for (let i = 0; i < es.length; i++) for (let j = i + 1; j < es.length; j++) if (es[i].ti > es[j].ti) ters++;
    const ciftN = es.length * (es.length - 1) / 2;
    const karisik = kirik >= Math.max(5, Math.ceil(r.S.length / 2)) || (kirik >= 4 && ciftN > 0 && ters / ciftN >= 0.55);
    let urteil;
    if (!hata) urteil = 'richtig';
    else if (karisik) urteil = 'falsch';
    else if (yalnizSira) urteil = 'fast';
    else if (!r.ana.length) urteil = r.skor >= 0.75 ? 'fast' : 'falsch';
    else {
      // tek büyük hata yalnız uzun cümlede, eksik / fazla tek kelimeyse affedilir (olumsuzluk, fiil, edat, dönüşlü zamir hariç);
      // 8.11: eksik içerik ismi (… auf den. — Urlaub yok) ağır; fazladan auch / noch / schon (anlamı az değiştiren parçacık) ağır değil
      const x = r.ana[0], k = x.t === 'eksik' ? r.T[x.ti].k : x.si != null ? r.S[x.si].k : '';
      const parcacik = x.t === 'fazla' && /^(auch|noch|schon)$/.test(k);
      const isimEksik = x.t === 'eksik' && !r.T[x.ti].bas && ckBuyuk(r.T[x.ti]) && !ckFonk(k);
      const agir = x.t === 'yanlis' || (CK_AGIR.has(k) && !parcacik) || CK_NEG.has(k) || CK_PRAEP.has(k) || CK_KAYP[k] || CK_REFL.has(k) || CK_IRR[k] || (x.t === 'eksik' && r.fiilAday.has(x.ti)) || isimEksik;
      urteil = r.ana.length === 1 && !agir && r.T.length >= 6 && r.skor >= 0.8 ? 'fast' : 'falsch';
      // 1.1.2027: tek hata eksik / fazla "schon" ya da "bitte" ise (Türkçe "-din mi?" schon'u söylemez) cümle uzunluğuna bakmadan küçük hata
      if (urteil === 'falsch' && r.ana.length === 1 && (x.t === 'eksik' || x.t === 'fazla') && /^(schon|bitte)$/.test(k) && r.T.length >= 3) urteil = 'fast';
      // 5.12 (denetim: "Der Arzt hat mich sehr untersucht" ← gründlich): hedef kelimeli cümlede tek hata hedef dışı bir zarf / sıfatsa
      // (isim, fiil, olumsuzluk, edat, zamir, artikel değil; hedefte küçük harfle yazılan içerik kelimesi) küçük hata
      if (urteil === 'falsch' && opts.hedefKelime && r.ana.length === 1 && x.t === 'yanlis' && x.ti != null && r.T.length >= 5 && r.skor >= 0.75) {
        const tk = r.T[x.ti].k, sk = x.si != null ? r.S[x.si].k : '';
        const yan = k1 => !!k1 && !CK_AGIR.has(k1) && !CK_NEG.has(k1) && !CK_PRAEP.has(k1) && !CK_KAYP[k1] && !CK_REFL.has(k1) && !CK_IRR[k1] && !ckFonk(k1);
        if (yan(tk) && yan(sk) && !ckBuyuk(r.T[x.ti]) && !r.fiilAday.has(x.ti) && !fiilBicimiMi(tk) && ckHedefVar(opts.hedefKelime, r)) urteil = 'fast';
      }
    }
    if (tags.has('dönüşlü zamir')) urteil = 'falsch';
    if (opts.hedefKelime && !ckHedefVar(opts.hedefKelime, r)) { urteil = 'falsch'; tags.add('hedef kelime'); }
    const SIRA = ['yazım', 'umlaut', 'kaynaştırma', 'artikel/çekim', 'yardımcı fiil', 'edat', 'dönüşlü zamir', 'fiil yeri', 'kelime sırası', 'eksik kelime', 'fazla kelime', 'yanlış kelime', 'hedef kelime', 'farklı cümle', 'büyük/küçük harf'];
    if (r.skor < 0.4 && urteil === 'falsch') { const hk = tags.has('hedef kelime'); tags.clear(); tags.add('farklı cümle'); if (hk) tags.add('hedef kelime'); }
    const tl = SIRA.filter(t => tags.has(t)).concat([...tags].filter(t => !SIRA.includes(t)));
    return { urteil, tags: tl, enYakin: r.h, skor: r.skor, diff: r.it.map(x => ({ t: x.t, w: x.w, d: x.d })) };
  }

  // ---------- 13.12: Türkçede cinsiyetsiz 3. tekil şahıs (o / onun / ona / onu …) → er ↔ sie, ihn ↔ sie, ihm ↔ ihr, sein- ↔ ihr- ----------
  // Tuna: "Onun iddiası doğru değil … o Almancada 3 farklı şey oluyor". Türkçe cümle kişinin cinsiyetini söylemiyorsa asıl Almanca cümlenin
  // öbür cinsiyetli biçimi de doğrudur. Üretilmez: Türkçede (erkek) / (kadın), cinsiyetli akrabalık / kişi sözcüğü (kocam, annesi, adam …),
  // özel ad (büyük harfle başlayan, cümle başı olmayan sözcük), "onlar"; Almancada zamirin önünde aynı cinsten isim (olası öncül: "mein Pass …
  // ihn", opts.genus) ya da durumu (yalın / -i hâli) kestirilemeyen "sie". Kibar "Sie" (cümle içinde büyük harf) dokunulmaz.
  // cinsAlts(de, tr, { genus: kelime → 'der' | 'die' | 'das' | null }) → [başka cinsiyetli cümle, …] (0–2 öğe)
  const TR_O = /(^|[^a-zçğıöşü])(o|onun|ona|onu|ondan|onda|onunla|onsuz|onunki)(?=[^a-zçğıöşü]|$)/i;
  const TR_CINS = /\((erkek|kadın|kız)\)|\b(koca\w*|karı(sı|m|n)\w*|erkek\w*|kadın\w*|kız\w*|oğ(ul|lu|lum|lun)\w*|anne\w*|baba\w*|abla\w*|ağabey\w*|abi\w*|amca\w*|dayı\w*|teyze\w*|hala\w*|dede\w*|nine\w*|bay\b|bayan\w*|hanım\w*|bey\b|beyi\w*|adam\w*|gelin\w*|damat\w*|enişte\w*|yenge\w*)/i;
  const POSS_M = { sein: 'ihr', seine: 'ihre', seinen: 'ihren', seinem: 'ihrem', seiner: 'ihrer', seines: 'ihres' };
  const POSS_F = { ihr: 'sein', ihre: 'seine', ihren: 'seinen', ihrem: 'seinem', ihrer: 'seiner', ihres: 'seines' };
  const DET_STOP = new Set(['ein', 'eine', 'einen', 'einem', 'einer', 'eines', 'der', 'die', 'das', 'den', 'dem', 'des', 'kein', 'keine', 'keinen', 'keinem', 'keiner',
    'diese', 'diesen', 'diesem', 'dieser', 'dieses', 'jede', 'jeden', 'jedem', 'jeder', 'jedes', 'alle', 'allen', 'viele', 'vielen', 'wenige', 'andere', 'anderen',
    'heute', 'gerne', 'lange', 'bitte', 'wieder', 'immer', 'aber', 'oder', 'später', 'früher', 'lieber', 'besser', 'weiter', 'sicher', 'morgen', 'oben', 'unten',
    'eben', 'gegen', 'ohne', 'unter', 'hinter', 'über', 'oft', 'mehr', 'sehr', 'schon', 'noch', 'gestern', 'damals', 'selten', 'manchmal', 'eigentlich', 'wirklich']);
  // yan cümle bağlacından sonraki "sie" yalın (özne: weil sie Geld braucht); und / aber / oder / denn / sondern'dan sonra fiile bakılır
  const CINS_KONJ = new Set(['weil', 'dass', 'ob', 'wenn', 'als', 'nachdem', 'bevor', 'obwohl', 'während', 'damit', 'bis', 'seit', 'seitdem', 'sobald', 'falls', 'wie', 'wo', 'warum', 'wann']);
  const AKK_PREP = new Set(['für', 'gegen', 'ohne', 'um', 'durch']);
  // cümlenin ilk kelimesi bunlardan biriyse ilk öğe özne değildir (özne fiilden sonra gelir)
  const VORFELD_OZNESIZ = new Set(('mit in im am an auf bei beim nach seit für von vom zu zum zur aus über unter vor wegen trotz während ohne durch gegen um ab bis hinter neben zwischen '
    + 'gestern heute morgen dann danach jetzt nun leider vielleicht deshalb deswegen trotzdem dort hier da später früher manchmal oft immer endlich plötzlich außerdem natürlich hoffentlich '
    + 'wahrscheinlich damals abends morgens mittags nachts zuerst bald gleich sofort dafür darum daher also so dennoch einmal zweimal letztes letzte letzten nächste nächstes nächsten jeden diesen '
    + 'warum wann wo wie was wohin woher wen wem wieso weshalb womit worüber wofür '
    + 'den dem einen einem meinen meinem deinen deinem seinen seinem ihren ihrem diesem mir mich dir dich uns euch ihm ihn ihnen '
    + 'wenn als weil obwohl nachdem bevor falls sobald seitdem dass ob').split(' '));
  const VERB3 = new Set(['ist', 'war', 'kann', 'muss', 'will', 'soll', 'darf', 'mag', 'weiß', 'wird']);
  const verb3sg = w => !!w && (VERB3.has(w) || (/t$/.test(w) && !/^(nicht|seit|jetzt|oft|bereit|gut|weit|zuerst|erst|selbst|sonst|meist|fast|halt)$/.test(w)) || (/[^n]e$/.test(w) && /^(hatte|hätte|wollte|würde|könnte|müsste|sollte|möchte|durfte|konnte|musste|wäre|ging|kam)$/.test(w)));
  // 1.1.2027 (Tuna: "Sivil cesaretle mağdura yardım etti." → "hat er" yazdı, beklenen "hat sie"): Türkçe özneyi / nesneyi çoğu zaman hiç
  // yazmaz (gizli özne) ve iyelik eki (annesi) cinsiyetsizdir: Türkçede zamir olmasa da üretilir. Öncül denetimi Almanca taraftan:
  //  · kişi zamiri (er / sie / ihn / ihm / ihr) kendi cümleciğindeki bir isme gönderme yapamaz → yalnız ÖNCEKİ cümleciklerdeki isimler öncül
  //    adayı (cümlecik sınırı: noktalama ya da und / oder / aber / denn / sondern); iyelikte (sein / ihr) önceki bütün isimler;
  //  · aday: cinsiyeti bilinen isim (opts.genus), Türkçede de geçen özel ad (Eva, Rico), gizli özne kipinde belirleyicisinden cinsiyeti
  //    sezilen bilinmeyen isim (die Nachbarin … sie), çoğul niceleyici (viele … ihre), jeder / man / niemand (… seine);
  //  · yüklem kişi ismi (er ist mein Onkel / Lehrer, sie ist meine Mutter / Ärztin) varsa o yön yok.
  const cinsFold = w => String(w || '').replace(/İ/g, 'i').replace(/I/g, 'i').toLowerCase().replace(/ı/g, 'i').replace(/[äâ]/g, 'a').replace(/ö/g, 'o').replace(/[üû]/g, 'u').replace(/ß/g, 'ss').replace(/ş/g, 's').replace(/ç/g, 'c').replace(/ğ/g, 'g');
  const TR_SIZ = /(^|[^a-zçğıöşü])(siz|sizin|size|sizi|sizde|sizden)(?=[^a-zçğıöşü]|$)|[aeıioöuü]n[ıiuü]z([a-zçğıöşü]{1,4})?(?=[^a-zçğıöşü]|$)/i;   // sizin / -(i)niz: kibar ya da çoğul "siz" (anneniz, evinize, gelirsiniz)
  const CINS_SINIR = /^(und|oder|aber|denn|sondern|doch)$/i;
  const MASK_KISI = /(mann|freund|sohn|onkel|opa|papa|cousin|arzt|koch|nachbar|herr|könig|held|kerl|enkel|chef|boss|typ|junge|bub|prinz|gatte|bräutigam|neffe|vater|bruder|schwager)$/i;
  const VERB3_PT = new Set('kam ging sah gab fand blieb schrieb las fuhr nahm trug lief rief stand verstand begann half traf sprach aß trank saß lag bekam zog fiel ließ hieß wusste dachte brachte kannte nannte tat bat bot flog lud schlief schloss schnitt sang sank starb stieg verlor vergaß warf wuchs zwang'.split(' '));
  const verb3sgX = w => !!w && (verb3sg(w) || /te$/.test(w) || VERB3_PT.has(w));
  function cinsAlts(de, tr, opts) {
    opts = opts || {};
    // "o kadar / o zaman / o yüzden …" zamir değil (işaret / bağlaç)
    const t = String(tr || '').replace(/(^|[^a-zçğıöşü])o\s+(kadar|zaman|yüzden|halde|sırada|anda|an|gün|günden|akşam|sabah|gece|saatte|sırada)(?=[^a-zçğıöşü]|$)/gi, '$1');
    if (!de || !t.trim() || /\bonlar/i.test(t) || /\((erkek|kadın|kız)\)/i.test(t)) return [];
    // sözlük kalıbı (jemandem seine Freundin vorstellen, seine Meinung ändern): cümle değil, "seine" sözlük biçimi
    if (!/^[A-ZÄÖÜ„"]/.test(String(de).trim())) return [];
    // Türkçe cinsiyeti söylüyor: özne "kadın / adam / kız …" (Almancada isim yoksa zamir odur), "karısı" (özne erkek), "kocası" (özne kadın)
    const trKisi = /(^|[^a-zçğıöşü])(kadın|adam|kız|oğlan|erkek|bayan|hanım|hanımefendi|beyefendi)(?=[^a-zçğıöşü]|$)/i.test(t.replace(/(kız|erkek)\s+(kardeş|arkadaş|çocu)/gi, '$2')) && !/\b(Frau|Mann|Mädchen|Junge|Dame|Herr|Tochter|Sohn)/.test(de);
    if (trKisi) return [];
    const trKari = /(^|[^a-zçğıöşü])karı(s[ıi]|m|n)[a-zçğıöşü]*(?=[^a-zçğıöşü]|$)/i.test(t), trKoca = /(^|[^a-zçğıöşü])koca(s[ıi][a-zçğıöşü]*|m(ı|a|dan|la|ın)?)(?=[^a-zçğıöşü]|$)/i.test(t);
    const gizli = !TR_O.test(t), sizli = TR_SIZ.test(t.replace(/(^|[^a-zçğıöşü])(henüz|deniz[a-zçğıöşü]*|geniz|beniz)(?=[^a-zçğıöşü]|$)/gi, '$1'));
    // cümle başında "-leri / -ları" (Evlilikleri, Çocukları): "onların" olabilir → cümle başı Ihr- dokunulmaz
    const trCogulIye = /^[^a-zçğıöşüA-ZÇĞİÖŞÜ]*[A-Za-zçğıöşüÇĞİÖŞÜ]+l[ae]r[ıi](?=[^a-zçğıöşü]|$)/.test(t.trim());
    // Türkçedeki büyük harfli sözcükler (ekinden önce): Almancada da geçiyorsa özel ad (Eva, Rico, Izmir)
    const trAd = new Set((t.match(/[A-ZÇĞİÖŞÜ][A-Za-zçğıöşüÇĞİÖŞÜ]+/g) || []).map(cinsFold));
    // Türkçenin hâli: yalnız "onu" (-i hâli) varsa belirsiz "sie" → ihn; yalnız yalın "o" varsa → er
    const trAkk = /(^|[^a-zçğıöşü])onu(?=[^a-zçğıöşü]|$)/i.test(t), trNom = /(^|[^a-zçğıöşü])o(?=[^a-zçğıöşü]|$)/i.test(t), trGen = /(^|[^a-zçğıöşü])onun(?=[^a-zçğıöşü]|$)/i.test(t);
    const parca = String(de).match(/[A-Za-zÄÖÜäöüß]+|[^A-Za-zÄÖÜäöüß]+/g) || [];
    const kel = [];   // { i: parca sırası, w }
    parca.forEach((p, i) => { if (/^[A-Za-zÄÖÜäöüß]/.test(p)) kel.push({ i, w: p }); });
    const ara = k => k > 0 ? parca.slice(kel[k - 1].i + 1, kel[k].i).join('') : '';
    const basMi = k => k === 0 || /[.!?:]/.test(ara(k));
    const virgulMu = k => k > 0 && /[,;–-]/.test(ara(k));
    // cümlecik başı: noktalamadan ya da bağlaçtan (und / aber …) sonraki ilk kelime
    const cumlecikBasi = k => { let j = k; while (j > 0 && !/[.!?:,;–]/.test(ara(j)) && !CINS_SINIR.test(kel[j - 1].w)) j--; return j; };
    const sifatMi = w => /^[a-zäöüß]{3,}(e|en|er|es|em)$/.test(w) && !DET_STOP.has(w);
    const isimArdi = k => { const a = kel[k + 1], b = kel[k + 2]; if (!a || /[.,!?;:]/.test(parca.slice(kel[k].i + 1, a.i).join(''))) return false;
      return /^[A-ZÄÖÜ]/.test(a.w) || (sifatMi(a.w) && !!b && /^[A-ZÄÖÜ]/.test(b.w)); };
    const genus0 = w => { try { return opts.genus ? opts.genus(w) : null; } catch (e) { return null; } };
    // isim cinsiyeti: doğrudan; yoksa hâl eki atılmış (Mitbewohners, Kollegen); yoksa bileşiğin son parçası (Arbeitsvertrag → Vertrag, Sportkurs → Kurs)
    const genusMemo = new Map();
    const genus = w => {
      if (genusMemo.has(w)) return genusMemo.get(w);
      let g = genus0(w) || genus0(w.replace(/e?s$/, '')) || (/(en|n)$/.test(w) ? genus0(w.replace(/e?n$/, '')) : null);
      if (!g && /^[A-ZÄÖÜ]/.test(w)) for (let i = 2; i <= w.length - 4 && !g; i++) { const son = w.slice(i); g = genus0(son[0].toUpperCase() + son.slice(1)) || genus0((son[0].toUpperCase() + son.slice(1)).replace(/e?s$/, '')); }
      genusMemo.set(w, g || null); return g || null;
    };
    // cinsiyeti bilinmeyen ismin önündeki belirleyici hangi cinsle bağdaşır (bütün hâller; der: eril yalın / dişil -e, -in; dem, vom, zum: eril ya da nötr)
    const DET_M = /^(der|den|dem|des|ein|einen|einem|eines|(m|d|s|k)ein(en|em|es)?|ihr(en|em|es)?|unser(en|em|es)?|dies(er|en|em|es)|jed(er|en|em|es)|welch(er|en|em)|vom|zum|im|am|beim)$/i,
      DET_F = /^(die|der|eine|einer|(m|d|s|k)eine|(m|d|s|k)einer|ihre|ihrer|unsere|unserer|eure|eurer|diese|dieser|jede|jeder|welche|welcher|zur)$/i,
      DET_N = /^(das|dieses|jedes|welches)$/i;
    // ismin belirleyicisi: en çok üç sıfat geriye (eine nette alte Dame)
    const detOnce = (j, re) => { for (let i = j - 1; i >= Math.max(0, j - 4); i--) { if (re.test(kel[i].w)) return true; if (!sifatMi(kel[i].w)) return false; } return false; };
    const BAS_ISIM_DEGIL = /^(Morgen|Weg|Dank|Mal|Laut|Kraft|Zeit|Trotz|Statt|Essen|Leben|Treffen|Schreiben|Teil)$/;
    // öncül adayı var mı: cins 'der' | 'die'; iyelik = true ise önceki bütün kelimeler, değilse yalnız önceki cümlecikler
    const aday = (j, cins, iyelik) => {
      const w = kel[j].w, g = genus(w);
      if (!/^[A-ZÄÖÜ]/.test(w)) return false;
      if (basMi(j) && (!g || g === 'das' || BAS_ISIM_DEGIL.test(w) || DET_STOP.has(w.toLowerCase()))) return false;   // cümle başı büyük harf: isim olduğu belli değil
      if (g === cins || (cins === 'die' && g === 'pl') || (iyelik && cins === 'der' && g === 'das')) return true;
      return gizli && !g && !basMi(j) && (detOnce(j, cins === 'der' ? DET_M : DET_F) || (iyelik && cins === 'der' && detOnce(j, DET_N)));
    };
    const cumleSonu = k => { let j = k; while (j < kel.length - 1 && !basMi(j + 1)) j++; return j; };
    const cumlecikSonu = k => { let j = k; while (j < kel.length - 1 && !/[.!?:,;–]/.test(ara(j + 1)) && !CINS_SINIR.test(kel[j + 1].w)) j++; return j; };
    const oncul = (k, cins, iyelik) => {
      const sinir = iyelik ? k : cumlecikBasi(k);
      // yan cümle önde (Weil sie nur zwei Zimmer hat, eignet sich diese Wohnung …): zamirin öncülü sonra gelen isim olabilir
      const cb = cumlecikBasi(k);
      if (!iyelik && basMi(cb) && CINS_KONJ.has(kel[cb].w.toLowerCase())) for (let j = cumlecikSonu(k) + 1; j <= cumleSonu(k); j++) if (aday(j, cins, false)) return true;
      for (let j = 0; j < sinir; j++) {
        const w = kel[j].w, l = w.toLowerCase();
        if (cins === 'die' && /^(viele|alle|beide|mehrere|einige|manche)$/.test(l)) return true;
        if (iyelik && cins === 'der' && /^(jeder|man|niemand|jemand|keiner|wer|einer|mancher)$/.test(l) && !(kel[j + 1] && /^[A-ZÄÖÜ]/.test(kel[j + 1].w))) return true;
        if (iyelik && cins === 'die' && l === 'jede' && !(kel[j + 1] && /^[A-ZÄÖÜ]/.test(kel[j + 1].w))) return true;
        if (!/^[A-ZÄÖÜ]/.test(w)) continue;
        if (!genus(w) && trAd.has(cinsFold(w)) && !(basMi(j) && DET_STOP.has(l))) return true;   // özel ad
        if (aday(j, cins, iyelik)) return true;
      }
      return false;
    };
    // yüklem kişi ismi (er ist Lehrer / mein Onkel; sie ist eine Gegnerin / meine Mutter): cinsiyete göre değişir, bu yön yok
    const PERS_EK = /(er|e|ent|ant|ist|or|ling|eur|at|loge|graf|soph|ier)$/;
    const FEM_KISI = /(frau|dame|mutter|schwester|tochter|tante|oma|mama|nichte|cousine|braut|witwe|hexe|nonne|schwägerin)$/i;
    const yuklem = cins => kel.some((x, k) => {
      if (!/^(ist|war|wird|wurde|bin|bist|sei|wäre|bleibt|blieb)$/.test(x.w)) return false;
      for (let j = k + 1; j < Math.min(kel.length, k + 5); j++) { const w = kel[j].w; if (/^[A-ZÄÖÜ]/.test(w)) {
        if (cins === 'der') return MASK_KISI.test(w) || (genus(w) === 'der' && (PERS_EK.test(w) || genus(w + 'in') === 'die' || genus(w.replace(/e$/, '') + 'in') === 'die'));
        return /in$/.test(w) ? genus0(w) !== 'der' && genus0(w) !== 'das' : FEM_KISI.test(w); } }   // Lehrerin, Gegnerin; Mutter, Dame (Person / Hilfe değil: herkes için)
      return false; })
      // "Ärztin zu werden / Arzt werden": öznenin olacağı kişi
      || kel.some((x, k) => /^(werden|sein)$/.test(x.w) && (k === kel.length - 1 || /[.,!?;:]/.test(ara(k + 1))) && [kel[k - 1], kel[k - 2]].some(y => y && /^[A-ZÄÖÜ]/.test(y.w) && (cins === 'der'
        ? genus0(y.w) === 'der' && (MASK_KISI.test(y.w) || PERS_EK.test(y.w)) : (/in$/.test(y.w) && genus0(y.w) !== 'der' && genus0(y.w) !== 'das') || FEM_KISI.test(y.w))))
      // "als" + kişi ismi öznenin rolüdür (Sie arbeitet als Friseurin; Er arbeitet als Koch)
      || kel.some((x, k) => x.w.toLowerCase() === 'als' && [kel[k + 1], kel[k + 2]].some(y => y && /^[A-ZÄÖÜ]/.test(y.w) && (cins === 'der'
        ? genus(y.w) !== 'das' && genus(y.w) !== 'die' && genus(y.w) !== 'pl' && (MASK_KISI.test(y.w) || PERS_EK.test(y.w))
        : /in$/.test(y.w) && genus(y.w) !== 'der' && genus(y.w) !== 'das')));
    const buyut = (yeni, eski) => /^[A-ZÄÖÜ]/.test(eski) ? yeni[0].toUpperCase() + yeni.slice(1) : yeni;
    // devrik cümlede fiilden sonraki "sie" özne mi (Mit Zivilcourage hat sie …, Gestern ist sie …, Hat sie …?): cümlenin ilk öğesi özne
    // olamayacak bir şeyse (edat, zarf, -i / -e hâlinde belirleyici, yan cümle, soru kelimesi) ya da cümle fiille başlıyorsa
    const cumleBasi = k => { let j = k; while (j > 0 && !basMi(j)) j--; return j; };
    const ozneSonra = k => { const b = cumleBasi(k - 1); return b === k - 1 || VORFELD_OZNESIZ.has(kel[b].w.toLowerCase()); };
    // tek kelimenin karşılığı: { y } | { dur: true } (bu yön üretilemez) | null (dokunulmaz)
    // ozne: bu yönde daha önce bir özne zamiri (er / yalın sie) dönüştürüldü → sonraki iyelik ona bağlı sayılır (Er bekommt jeden Monat sein Gehalt)
    const esle = (k, yon, ozne) => {
      const w = kel[k].w, l = w.toLowerCase(), bas = basMi(k), sonraki = (kel[k + 1] || {}).w;
      let y = null, iyelik = false;
      if (yon === 'm') {
        if (l === 'er' && (bas || w === 'er')) y = 'sie';
        else if (l === 'ihn' && w === 'ihn') y = 'sie';
        else if (l === 'ihm' && w === 'ihm') y = 'ihr';
        else if (POSS_M[l] && (l !== 'sein' || isimArdi(k)) && (bas || w === l)) { y = POSS_M[l]; iyelik = true; }
        if (y && !(iyelik && ozne) && oncul(k, 'der', iyelik)) return { dur: true };
      } else {
        if (l === 'sie') {
          if (w === 'Sie' && !bas) return { dur: true };   // kibar Sie
          const onceki = k > 0 ? kel[k - 1].w.toLowerCase() : '';
          if (bas) { if (sizli || !sonraki || /n$/.test(sonraki) || sonraki === 'sind' || /^[A-ZÄÖÜ]/.test(sonraki)) return { dur: true }; y = 'er'; }   // Sie kommen / sind: çoğul ya da kibar
          else if (CINS_KONJ.has(onceki)) y = verb3sgX(kel[cumlecikSonu(k)].w.toLowerCase()) ? 'er' : null;   // yan cümlede fiil sonda: dass sie kommt (tekil) / wenn sie verlieren, nass sind (çoğul → yok)
          else if (virgulMu(k) || /^(und|aber|oder|denn|sondern)$/.test(onceki)) y = verb3sgX(sonraki) ? 'er' : null;
          else if (AKK_PREP.has(onceki)) y = 'ihn';
          else if (verb3sgX(onceki) && ozneSonra(k)) y = 'er';
          else if (trAkk && !trNom) y = 'ihn';
          else if (trNom && !trAkk && verb3sgX(sonraki)) y = 'er';
          if (!y) return { dur: true };   // yalın mı -i hâli mi kestirilemedi: bu yön yok
        } else if (POSS_F[l] && (bas || w === l)) {
          if (w !== l && (sizli || (!trGen && !gizli) || trCogulIye)) return { dur: true };   // cümle başı Ihr / Ihre: kibar "sizin" (Telefonunuz … Ihr Handy) ya da "onların" (Evlilikleri … Ihre Ehe) olabilir
          // "ihr" = siz (2. çoğul özne: Dann könnt ihr …, Habt ihr …?): Türkçede -siniz / siz varsa ya da önceki kelime 2. çoğul fiilse dokunma
          if (l === 'ihr' && (sizli || /^(könnt|habt|seid|wollt|müsst|dürft|sollt|werdet|wisst|möchtet|wart|hattet)$/.test(k > 0 ? kel[k - 1].w.toLowerCase() : ''))) return { dur: true };
          if (l === 'ihr') { if (isimArdi(k)) { y = 'sein'; iyelik = true; } else y = 'ihm'; } else { y = POSS_F[l]; iyelik = true; }
        }
        if (y && !(iyelik && ozne) && oncul(k, 'die', iyelik)) return { dur: true };
      }
      return y ? { y, nom: y === 'er' || (yon === 'm' && l === 'er') } : null;
    };
    // yon: 'm' (eril → dişil), 'f' (dişil → eril), 'x' (ikisi birden: Er hat ihr geholfen → Sie hat ihm geholfen)
    const uret = yon => {
      const yonler = yon === 'x' ? ['m', 'f'] : [yon];
      if (yonler.some(v => yuklem(v === 'm' ? 'der' : 'die'))) return null;
      if ((trKari && yonler.includes('m')) || (trKoca && yonler.includes('f'))) return null;
      const out = parca.slice(), say = { m: 0, f: 0 }, ozne = { m: false, f: false };
      for (let k = 0; k < kel.length; k++) for (const v of yonler) {
        const e = esle(k, v, ozne[v]);
        if (!e) continue;
        if (e.dur) return null;
        out[kel[k].i] = buyut(e.y, kel[k].w); say[v]++; if (e.nom) ozne[v] = true;
        break;
      }
      if (yon === 'x' && !(say.m && say.f)) return null;
      return say.m + say.f ? out.join('') : null;
    };
    return ['m', 'f', 'x'].map(uret).filter((x, i, a) => x && x !== de && a.indexOf(x) === i);
  }

  const api = {
    PERS, NAMEN, MODAL, IRR, praesens, praesensForms, praeteritumForms, regular, stemOf, cumleKontrol, cinsAlts,
    np, pluralForm, umlaut, withPrep, woWort, bauen, uebung, luecke, pruefen, lexSetzen, norm, diff, toks, yakin, bosPruef,
    kelimeSinifi, veriSetzen, kisiCekimi, EK_LEX, karisma, yazimUzak, aileAyni, artUyar, fiilBicimiMi,
    objMuster, KASUS_TR, POSS_TR, PREP_CASE, rahmenAufloesen, ndekAufgabe, reflAufgabe, imperativDu, NUR_3, REFL_AUS,
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.G = api;
})(this);
