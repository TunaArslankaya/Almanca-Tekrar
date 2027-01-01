// node tests/test_grammatik.js
const G = require('../js/grammatik.js');
const FSRS = require('../js/fsrs.js');
let fail = 0;
const eq = (a, b, m) => { if (a !== b) { fail++; console.log('✗', m, '\n   bekl:', b, '\n   gelen:', a); } };

// Präsens
const V = (base, p3, extra) => Object.assign({ base, p3, pre: '', sp: '' }, extra || {});
eq(G.praesensForms(V('fahren', 'fährt')).join(','), 'fahre,fährst,fährt,fahren,fahrt,fahren', 'fahren');
eq(G.praesensForms(V('halten', 'hält')).join(','), 'halte,hältst,hält,halten,haltet,halten', 'halten');
eq(G.praesensForms(V('lesen', 'liest')).join(','), 'lese,liest,liest,lesen,lest,lesen', 'lesen');
eq(G.praesensForms(V('arbeiten', 'arbeitet')).join(','), 'arbeite,arbeitest,arbeitet,arbeiten,arbeitet,arbeiten', 'arbeiten');
eq(G.praesensForms(V('ändern', 'ändert')).join(','), 'ändere,änderst,ändert,ändern,ändert,ändern', 'ändern');
eq(G.praesensForms(V('sammeln', 'sammelt')).join(','), 'sammle,sammelst,sammelt,sammeln,sammelt,sammeln', 'sammeln');
eq(G.praesensForms(V('öffnen', 'öffnet')).join(','), 'öffne,öffnest,öffnet,öffnen,öffnet,öffnen', 'öffnen');
eq(G.praesensForms(V('tanzen', 'tanzt')).join(','), 'tanze,tanzt,tanzt,tanzen,tanzt,tanzen', 'tanzen');
eq(G.praesensForms(V('nehmen', 'nimmt')).join(','), 'nehme,nimmst,nimmt,nehmen,nehmt,nehmen', 'nehmen');
eq(G.praesensForms(V('laden', 'lädt')).join(','), 'lade,lädst,lädt,laden,ladet,laden', 'laden');
eq(G.praesensForms(V('treten', 'tritt')).join(','), 'trete,trittst,tritt,treten,tretet,treten', 'treten');
eq(G.praesensForms(V('waschen', 'wäscht')).join(','), 'wasche,wäschst,wäscht,waschen,wascht,waschen', 'waschen');
eq(G.praesensForms(V('lassen', 'lässt')).join(','), 'lasse,lässt,lässt,lassen,lasst,lassen', 'lassen');
eq(G.praesensForms(V('heißen', 'heißt')).join(','), 'heiße,heißt,heißt,heißen,heißt,heißen', 'heißen');
eq(G.praesensForms(V('lernen', 'lernt')).join(','), 'lerne,lernst,lernt,lernen,lernt,lernen', 'lernen');
eq(G.praesensForms(V('atmen', 'atmet')).join(','), 'atme,atmest,atmet,atmen,atmet,atmen', 'atmen');
// 8.11: ch + n / m → -e- (rechnet, zeichnet; "Rechnt ihr" üretiliyordu); uzunluk h'si değil (wohnt, lehnt)
eq(G.praesensForms(V('rechnen', 'rechnet')).join(','), 'rechne,rechnest,rechnet,rechnen,rechnet,rechnen', 'rechnen');
eq(G.praesensForms(V('zeichnen', 'zeichnet')).join(','), 'zeichne,zeichnest,zeichnet,zeichnen,zeichnet,zeichnen', 'zeichnen');
eq(G.praesensForms(V('berechnen', 'berechnet')).join(','), 'berechne,berechnest,berechnet,berechnen,berechnet,berechnen', 'berechnen');
eq(G.praesensForms(V('wohnen', 'wohnt')).join(','), 'wohne,wohnst,wohnt,wohnen,wohnt,wohnen', 'wohnen');
eq(G.praesensForms(V('lehnen', 'lehnt')).join(','), 'lehne,lehnst,lehnt,lehnen,lehnt,lehnen', 'lehnen');

// NP
const N = (art, lemma, x) => Object.assign({ art, lemma, tr: '?' }, x || {});
eq(G.np(N('der', 'Urlaub'), 'A', { det: 'def' }).join(' '), 'den Urlaub', 'den Urlaub');
eq(G.np(N('der', 'Bruder'), 'D', { det: 'poss', poss: 'du' }).join(' '), 'deinem Bruder', 'deinem Bruder');
eq(G.np(N('die', 'Reise'), 'A', { det: 'poss', poss: 'ihr', adj: 'lang' }).join(' '), 'eure lange Reise', 'eure lange Reise');
eq(G.np(N('das', 'Auto'), 'A', { det: 'indef', adj: 'neu' }).join(' '), 'ein neues Auto', 'ein neues Auto');
eq(G.np(N('der', 'Kollege', { weak: true }), 'D', { det: 'def' }).join(' '), 'dem Kollegen', 'weak');
eq(G.np(N('der', 'Herr', { weak: true }), 'A', { det: 'def' }).join(' '), 'den Herrn', 'Herrn');
eq(G.np(N('das', 'Kind', { plf: 'Kinder' }), 'D', { det: 'def', plural: true }).join(' '), 'den Kindern', 'Dat pl');
eq(G.np(N('der', 'Film'), 'D', { det: 'def', adj: 'teuer' }).join(' '), 'dem teuren Film', 'teuer');
eq(G.pluralForm('Bahnhof', '¨-e'), 'Bahnhöfe', 'plural uml');
eq(G.pluralForm('Haus', '¨-er'), 'Häuser', 'plural Haus');
eq(G.pluralForm('Vater', '¨-'), 'Väter', 'plural Vater');
eq(G.withPrep('zu', ['der', 'Ärztin'], true).join(' '), 'zur Ärztin', 'zur');

// Satz
const freuen = { anz: 'sich freuen auf', inf: 'freuen', base: 'freuen', pre: '', sp: '', p3: 'freut', aux: 'hat', p2: 'gefreut', refl: 'A', obj: [{ p: 'auf', k: 'A' }] };
const anrufen = { anz: 'anrufen', inf: 'anrufen', base: 'rufen', pre: 'an', sp: '', p3: 'ruft', aux: 'hat', p2: 'angerufen', refl: '', obj: [{ k: 'A' }] };
const reise = N('die', 'Reise');
const S = cfg => G.bauen(cfg);
eq(S({ v: freuen, subj: { pk: 'wir' }, tempus: 'perf', typ: 'aussage', neg: true, objs: [{ slot: freuen.obj[0], noun: reise, det: 'def' }] }).de,
  'Wir haben uns nicht auf die Reise gefreut.', 'perf neg refl');
eq(S({ v: freuen, subj: { pk: 'du' }, tempus: 'praes', typ: 'frage', objs: [{ slot: freuen.obj[0], noun: reise, det: 'def' }] }).de,
  'Freust du dich auf die Reise?', 'frage');
eq(S({ v: freuen, subj: { pk: 'du' }, tempus: 'perf', typ: 'wfrage', wIdx: 0, objs: [{ slot: freuen.obj[0], noun: reise, det: 'def' }] }).de,
  'Worauf hast du dich gefreut?', 'wfrage');
eq(S({ v: freuen, subj: { pk: 'ich' }, tempus: 'modal', modal: 'können', typ: 'neben', konj: 'weil', objs: [{ slot: freuen.obj[0], noun: reise, det: 'def' }] }).de,
  'weil ich mich auf die Reise freuen kann', 'neben modal');
eq(S({ v: anrufen, subj: { pk: 'ich' }, tempus: 'praes', typ: 'aussage', zeit: { de: 'morgen' }, objs: [{ slot: anrufen.obj[0], pron: 'du' }] }).de,
  'Morgen rufe ich dich an.', 'inversion sep');
eq(S({ v: anrufen, subj: { pk: 'ich' }, tempus: 'praes', typ: 'neben', konj: 'weil', neg: true, objs: [{ slot: anrufen.obj[0], pron: 'du' }] }).de,
  'weil ich dich nicht anrufe', 'neben sep neg');
const r = S({ v: freuen, subj: { name: 'Anna', k: '3sg', pk: 'sie' }, tempus: 'praes', typ: 'aussage', zeit: { de: 'heute' }, objs: [{ slot: freuen.obj[0], noun: reise, det: 'def' }] });
eq(r.de, 'Heute freut sich Anna auf die Reise.', 'name');
eq(r.alts.includes('Heute freut Anna sich auf die Reise.'), true, 'name alt');

eq(G.np(N('der', 'Nachbar', { weak: true }), 'D', { det: 'poss', poss: 'du' }).join(' '), 'deinem Nachbarn', 'Nachbarn');
eq(G.np(N('die', 'Eltern'), 'D', { det: 'poss', poss: 'er', plural: true }).join(' '), 'seinen Eltern', 'Eltern Dat');

// Prüfen
eq(G.pruefen('wir haben uns nicht auf die Reise gefreut', 'Wir haben uns nicht auf die Reise gefreut.').urteil, 'richtig', 'richtig');
eq(G.pruefen('Wir haben nicht auf die Reise gefreut.', 'Wir haben uns nicht auf die Reise gefreut.').tags.includes('dönüşlü zamir'), true, 'refl tag');
eq(G.pruefen('Wir haben uns nicht auf die Reise gefreut', 'Wir haben uns nicht auf den Reise gefreut.').urteil, 'falsch', 'artikel');
eq(G.pruefen('Ich fahre nach Munchen', 'Ich fahre nach München.').urteil, 'fast', 'umlaut');

// Lücke
const abfahren = { inf: 'abfahren', base: 'fahren', pre: 'ab', sp: '', p3: 'fährt', pt3: 'fuhr', p2: 'abgefahren' };
eq(G.luecke(abfahren, 'Wann fährt der Zug ab?').answer, 'fährt ab', 'luecke sep');
eq(G.luecke(abfahren, 'Der Zug ist schon abgefahren.').answer, 'abgefahren', 'luecke p2');

// n-Deklination, Genitiv
eq(G.np(N('der', 'Name', { weak: true, gen: 'Namens' }), 'G', { det: 'def' }).join(' '), 'des Namens', 'Genitiv Namens');
eq(G.np(N('der', 'Student', { weak: true, gen: 'Studenten' }), 'A', { det: 'indef' }).join(' '), 'einen Studenten', 'einen Studenten');
eq(G.np(N('der', 'Lehrer', { gen: 'Lehrers' }), 'D', { det: 'poss', poss: 'ich' }).join(' '), 'meinem Lehrer', 'kein n bei Lehrer');
eq(G.np(N('der', 'Arzt', { gen: 'Arztes' }), 'G', { det: 'def' }).join(' '), 'des Arztes', 'des Arztes');

// Dönüşlü: emir kipi
const IV = (base, p3, x) => Object.assign({ base, p3, pre: '', sp: '' }, x || {});
eq(G.imperativDu(IV('beeilen', 'beeilt')), 'beeil', 'beeil dich');
eq(G.imperativDu(IV('beruhigen', 'beruhigt')), 'beruhige', 'beruhige dich');
eq(G.imperativDu(IV('bewerben', 'bewirbt')), 'bewirb', 'bewirb dich');
eq(G.imperativDu(IV('sehen', 'sieht', { pre: 'an' })), 'sieh', 'sieh es dir an');
eq(G.imperativDu(IV('konzentrieren', 'konzentriert')), 'konzentrier', 'konzentrier dich');
eq(G.imperativDu(IV('kümmern', 'kümmert')), 'kümmere', 'kümmere dich');
eq(G.imperativDu(IV('ziehen', 'zieht', { pre: 'an' })), 'zieh', 'zieh dich an');
eq(G.imperativDu(IV('lesen', 'liest')), 'lies', 'lies');

// v5 §4.3 yazım hoşgörüsü (G.pruefen(…, {lemma:true})): sözlük gerçek veriden (lemmalar + çoğullar + fiil biçimleri)
{
  const fs = require('fs');
  global.window = global.window || {};
  ['verben', 'nomen', 'woerter'].forEach(f => eval(fs.readFileSync(__dirname + '/../daten/' + f + '.js', 'utf8')));
  const LEX = new Set();
  const ekle = x => { if (x) String(x).split(/[ /]+/).forEach(w => w.length > 1 && LEX.add(w.toLowerCase())); };
  window.NOMEN.liste.forEach(n => { ekle(n.lemma); ekle(n.plf); });
  window.VERBEN.forEach(v => { ekle(v.inf); ekle(v.p2); ekle((v.pt3 || '').split('/')[0]); try { G.praesensForms(v).forEach(ekle); } catch (e) { /* yok */ } });
  (window.WOERTER || []).forEach(w => ekle(w.de));
  G.lexSetzen(LEX);
  const L = (inp, ziel) => G.pruefen(inp, ziel, [], { lemma: true });
  // anlam değiştiren çiftler yazım hatası SAYILMAZ (sözlükte başka kelime ya da umlaut farkı)
  [['liegen', 'legen'], ['legen', 'liegen'], ['setzen', 'sitzen'], ['sitzen', 'setzen'], ['bitten', 'bieten'], ['bieten', 'bitten'],
    ['Stadt', 'Staat'], ['Staat', 'Stadt'], ['schon', 'schön'], ['schön', 'schon'], ['zahlen', 'zählen'], ['zählen', 'zahlen'], ['drucken', 'drücken'], ['drücken', 'drucken']]
    .forEach(([a, b]) => { const r = L(a, b); eq(r.tip !== 'yazim' && r.tip !== 'dogru', true, `${a} ≠ ${b} (yazım sayılmaz: ${r.tip})`); });
  eq(L('liegen', 'legen').tip, 'karisma', 'liegen/legen karışma (5.12: bir harf uzaktaki başka kelime küçük hata)');
  eq(L('Staat', 'Stadt').tip, 'karisma', 'Staat/Stadt karışma');
  eq(L('schön', 'schon').tip, 'umlaut', 'schon/schön umlaut');
  // umlaut: Mutter/Mütter → fast (m2)
  const mu = L('Mutter', 'Mütter'); eq(mu.tip + ' ' + mu.urteil, 'umlaut fast', 'Mutter/Mütter umlaut fast');
  eq(L('Mütter', 'Mutter').tip, 'umlaut', 'Mütter/Mutter umlaut');
  // ae/oe/ue/ss tam doğru
  eq(L('Strasse', 'Straße').urteil, 'richtig', 'ss = ß');
  eq(L('Gemuese', 'Gemüse').urteil, 'richtig', 'ue = ü');
  eq(L('hoeren', 'hören').urteil, 'richtig', 'oe = ö');
  eq(L('Aerztin', 'Ärztin').urteil, 'richtig', 'Ae = Ä');
  eq(L('Fuehrerschein', 'Führerschein').urteil, 'richtig', 'ue bileşik');
  // uzunluk kuralı: ≥ 5 harf + lev 1, ≥ 10 harf + lev ≤ 2 → yazım; kısa kelimede yanlış
  eq(L('Banhof', 'Bahnhof').tip, 'yazim', 'Bahnhof lev 1 yazım');
  eq(L('Tiscch', 'Tisch').tip, 'yazim', 'Tisch (5) lev 1 yazım');
  eq(L('Krankenhuas', 'Krankenhaus').tip, 'yazim', 'Krankenhaus (11) lev 2 yazım');
  eq(L('Krnknhuas', 'Krankenhaus').tip, 'yanlis', 'lev 3 yanlış');
  eq(L('Hous', 'Haus').tip, 'yazim', 'Haus (4) lev 1 yazım (5.12: 4+ harfte 1 harf)');
  eq(L('Fahrkate', 'Fahrkarte').tip, 'yazim', 'Fahrkarte lev 1 yazım');
  eq(L('Fahrkrtae', 'Fahrkarte').tip, 'yazim', 'Fahrkarte (9) lev 2 yazım (5.12: 8+ harfte 2 harf)');
  // 5.11: yer değiştirmiş komşu harfler tek hata (Situaiton); aynı kelimenin başka eki çekim (Schmerzen → Schmerz, folgende → folgend)
  eq(L('Situaiton', 'Situation').tip, 'yazim', 'yer değiştirme tek yazım hatası');
  eq(L('Fahrkrate', 'Fahrkarte').tip, 'yazim', 'Fahrkarte yer değiştirme yazım');
  eq(L('Schmerzen', 'Schmerz').tip, 'cekim', 'çoğul / ek → çekim');
  eq(L('folgende', 'folgend').tip, 'cekim', 'sıfat eki → çekim');
  eq(L('Mahnung', 'Behauptung').tip, 'yanlis', 'başka kelime yanlış');
  eq([['fett', 'fette'], ['macht', 'mache'], ['Aptheke', 'Apotheken'], ['Tablette', 'Tabletten']].map(([a, b]) => G.yakin(a, b)).join(), 'cekim,cekim,yazim,cekim', 'yakin: ek farkı çekim (Aptheke: 8+ harfli hedefte yalnız 2 harf atlama → yazım)');
  eq([['wartn', 'warten'], ['Semestar', 'Semester'], ['eingespanned', 'eingespannt']].map(([a, b]) => G.yakin(a, b)).join(), 'yazim,yazim,yazim', 'yakin: harf atlama / tek harf yazım');
  eq(G.yakin('ehrenamt', 'ehrenamtlichen'), null, 'yakin: başka kelime (Ehrenamt ≠ ehrenamtlich) değil');
  G.lexSetzen(new Set(['eignen', 'eigen', 'fett']), new Set(['eignen', 'eigen', 'fett']));
  eq([G.yakin('eignen', 'eigen'), G.yakin('fett', 'fette')].join(), ',cekim', 'yakin: iki ayrı sözlük kelimesi yakın değil (eignen ≠ eigen); lemma → çekimli biçim çekim');
  G.lexSetzen(LEX);
  eq([G.bosPruef('die Hilfsbereitschaft', 'Hilfsbereitschaft').tags[0], G.bosPruef('fett', 'fette').tip, G.bosPruef('Semestar', 'Semester').tip, G.bosPruef('dem Keller', 'den Keller').urteil].join(), 'fazla artikel,cekim,yazim,falsch', 'boşluk: fazla artikel / çekim / yazım; artikel hatası pruefen etiketiyle');
  eq(L('Bahnhof', 'Bahnhof').urteil, 'richtig', 'tam doğru');
  eq(L('bahnhof', 'Bahnhof').urteil, 'richtig', 'baş harf küçük');
  eq(L('warten auf', 'warten auf').urteil, 'richtig', 'kalıp');
  eq(L('wartn auf', 'warten auf').tip, 'yazim', 'kalıpta tek yazım');
}

// Tam cümle kontrolü G.cumleKontrol (sözleşme §3) — cümleler quellen/saetze.txt ve wort_saetze.txt'ten; sözlük (LEX) yukarıda kuruldu, uygulamadaki gibi
{
  const CK = G.cumleKontrol;
  let n = 0;
  // beklenen: urteil; olmalı: etiketler (hepsi bulunmalı); olmamalı: etiketler (hiçbiri bulunmamalı)
  const K = (giris, hedefler, urteil, olmali, olmamali, opts, m) => {
    n++;
    const r = CK(giris, hedefler, opts);
    const ad = `cümle: ${m || giris} → ${r.urteil} [${r.tags.join(', ')}] ${r.skor}`;
    eq(r.urteil, urteil, ad);
    (olmali || []).forEach(t => eq(r.tags.includes(t), true, ad + ' / etiket ' + t));
    (olmamali || []).forEach(t => eq(r.tags.includes(t), false, ad + ' / etiket olmamalı ' + t));
    return r;
  };
  const fark = r => r.diff.filter(x => x.t !== 'ok').map(x => x.t + ':' + x.w + '>' + x.d).join(' ');
  const H1 = 'Ich freue mich schon auf meinen nächsten Urlaub.';
  // 1–5 tam doğru, noktalama, büyük/küçük harf, ae/oe/ue/ss
  let r = K('Ich freue mich schon auf meinen nächsten Urlaub.', [H1], 'richtig', [], ['yazım']);
  eq(r.skor, 1, 'cümle: tam doğru skor 1'); eq(r.diff.every(x => x.t === 'ok'), true, 'cümle: tam doğru diff hep ok'); eq(r.enYakin, H1, 'cümle: enYakin');
  K('ich freue mich schon auf meinen nächsten urlaub', [H1], 'richtig', ['büyük/küçük harf']);
  K('Ich freue mich schon auf meinen naechsten Urlaub!', [H1], 'richtig', [], ['yazım', 'umlaut']);
  K('Ich habe gehört dass Herr Müller im Krankenhaus liegt', ['Ich habe gehört, dass Herr Müller im Krankenhaus liegt.'], 'richtig', [], [], null, 'virgülsüz yan cümle');
  K('„Die Strasse ist sehr schoen.“', ['Die Straße ist sehr schön.'], 'richtig', [], [], null, 'ss = ß, oe = ö, tırnak');
  // 6–7 tek hedef string, boş cevap
  K('Haben Sie meinen Brief bekommen', 'Haben Sie meinen Brief bekommen?', 'richtig', [], [], null, 'hedef string');
  r = K('', ['Haben Sie meinen Brief bekommen?'], 'falsch', ['boş']);
  eq(r.diff.length === 5 && r.diff.every(x => x.t === 'eksik'), true, 'cümle: boş cevap → hepsi eksik');
  // 8–9 alternatif hedef
  r = K('Biegen Sie an der nächsten Kreuzung links ab.', ['An der nächsten Kreuzung müssen Sie links abbiegen.', 'Biegen Sie an der nächsten Kreuzung links ab.'], 'richtig', [], [], { hedefKelime: 'abbiegen' }, 'alternatif hedef');
  eq(r.enYakin, 'Biegen Sie an der nächsten Kreuzung links ab.', 'cümle: enYakin alternatif');
  r = K('An der nächsten Kreuzung müssen Sie links abbigen.', ['An der nächsten Kreuzung müssen Sie links abbiegen.', 'Biegen Sie an der nächsten Kreuzung links ab.'], 'fast', ['yazım'], [], null, 'en yakın hedef seçilir');
  eq(r.enYakin, 'An der nächsten Kreuzung müssen Sie links abbiegen.', 'cümle: enYakin ilk hedef');
  // 10–13 yazım / umlaut
  r = K('Ist hier in der Nähe eine Apoteke?', ['Ist hier in der Nähe eine Apotheke?'], 'fast', ['yazım']);
  eq(fark(r), 'yazim:Apoteke>Apotheke', 'cümle: yazım diff');
  K('Die Frist fur die Anmeldung zum Deutschkurs ist abgelaufen.', ['Die Frist für die Anmeldung zum Deutschkurs ist abgelaufen.'], 'fast', ['umlaut'], ['edat']);
  K('Er liegt schon seit drei Wochen im Krankenhuas.', ['Er liegt schon seit drei Wochen im Krankenhaus.'], 'fast', ['yazım']);
  K('Er liegt schon seit drei Wochen im Hous.', ['Er liegt schon seit drei Wochen im Haus.'], 'falsch', ['yanlış kelime'], ['yazım'], null, 'kısa kelimede lev 1 yazım sayılmaz (Haus)');
  // 14–18 artikel / çekim
  r = K('Der Arzt hat ihn vor das Rauchen gewarnt.', ['Der Arzt hat ihn vor dem Rauchen gewarnt.'], 'fast', ['artikel/çekim']);
  eq(fark(r), 'yanlis:das>dem', 'cümle: artikel diff das > dem');
  K('Ich habe gestern mit meine Mutter telefoniert.', ['Ich habe gestern mit meiner Mutter telefoniert.'], 'fast', ['artikel/çekim']);
  K('Ich brauche einen neue Drucker für meinen Computer.', ['Ich brauche einen neuen Drucker für meinen Computer.'], 'fast', ['artikel/çekim'], [], null, 'sıfat eki');
  K('Mario fahre mit dem Auto zur Arbeit.', ['Mario fährt mit dem Auto zur Arbeit.'], 'fast', ['artikel/çekim'], [], null, 'fiil çekimi fahre/fährt');
  K('Mario fährt mit Auto zur Arbeit.', ['Mario fährt mit dem Auto zur Arbeit.'], 'fast', ['artikel/çekim'], ['eksik kelime'], null, 'artikel eksik');
  // 19–21 kaynaşmış edat
  r = K('Er liegt schon seit drei Wochen in dem Krankenhaus.', ['Er liegt schon seit drei Wochen im Krankenhaus.'], 'fast', ['kaynaştırma']);
  eq(fark(r), 'yazim:in dem>im', 'cümle: kaynaştırma tek diff öğesi');
  K('Mario fährt mit dem Auto zu der Arbeit.', ['Mario fährt mit dem Auto zur Arbeit.'], 'fast', ['kaynaştırma']);
  K('Wir trainieren einmal pro Woche in Sportverein.', ['Wir trainieren einmal pro Woche im Sportverein.'], 'fast', ['artikel/çekim'], ['edat'], null, 'im yerine in (artikel düştü)');
  // 22–24 yardımcı fiil
  r = K('Ich habe gegangen.', ['Ich bin gegangen.'], 'fast', ['yardımcı fiil']);
  eq(fark(r), 'yanlis:habe>bin', 'cümle: yardımcı fiil diff');
  K('Letztes Jahr habe ich in einen Sportverein eingetreten.', ['Letztes Jahr bin ich in einen Sportverein eingetreten.'], 'fast', ['yardımcı fiil']);
  K('Der Sturm ist viele Häuser zerstört.', ['Der Sturm hat viele Häuser zerstört.'], 'fast', ['yardımcı fiil']);
  // 25–29 fiil yeri (yan cümle sonu, V2)
  r = K('Ich habe gehört, dass Herr Müller liegt im Krankenhaus.', ['Ich habe gehört, dass Herr Müller im Krankenhaus liegt.'], 'fast', ['fiil yeri', 'kelime sırası']);
  eq(r.diff.some(x => x.t === 'yer' && x.w === 'liegt'), true, 'cümle: yer öğesi liegt');
  K('Ich bleibe zu Hause, weil ich bin krank.', ['Ich bleibe zu Hause, weil ich krank bin.'], 'fast', ['fiil yeri']);
  K('Letztes Jahr ich bin in einen Sportverein eingetreten.', ['Letztes Jahr bin ich in einen Sportverein eingetreten.'], 'fast', ['fiil yeri']);
  K('Morgen ich gehe ins Kino.', ['Morgen gehe ich ins Kino.'], 'fast', ['fiil yeri']);
  K('Wenn ich Zeit habe, ich komme.', ['Wenn ich Zeit habe, komme ich.'], 'fast', ['fiil yeri']);
  K('Er schon seit drei Wochen im Krankenhaus liegt.', ['Er liegt schon seit drei Wochen im Krankenhaus.'], 'fast', ['fiil yeri']);
  // 31–33 kelime sırası (fiil yeri değil: yanlış pozitif yok)
  K('Er liegt seit drei Wochen schon im Krankenhaus.', ['Er liegt schon seit drei Wochen im Krankenhaus.'], 'fast', ['kelime sırası'], ['fiil yeri']);
  K('Ich gehe ins Kino morgen.', ['Morgen gehe ich ins Kino.'], 'fast', ['kelime sırası'], ['fiil yeri']);
  K('Einen Film habe ich gestern gesehen.', ['Ich habe gestern einen Film gesehen.'], 'fast', ['kelime sırası'], ['fiil yeri']);
  // 34–38 geçerli başka diziliş (Vorfeld / yan cümle yer değiştirir) → doğru
  r = K('Ich gehe morgen ins Kino.', ['Morgen gehe ich ins Kino.'], 'richtig', [], [], null, 'Vorfeld: Ich gehe morgen');
  eq(r.enYakin, 'Ich gehe morgen ins Kino.', 'cümle: değişik diziliş enYakin');
  K('Gestern habe ich mit meiner Mutter telefoniert.', ['Ich habe gestern mit meiner Mutter telefoniert.'], 'richtig', [], [], null, 'Vorfeld: Gestern habe ich');
  K('Ich bin letztes Jahr in einen Sportverein eingetreten.', ['Letztes Jahr bin ich in einen Sportverein eingetreten.'], 'richtig', [], [], null, 'Vorfeld: Ich bin letztes Jahr');
  K('Am Wochenende fahre ich nach Berlin.', ['Ich fahre am Wochenende nach Berlin.'], 'richtig', [], [], null, 'Vorfeld: Am Wochenende');
  K('Weil ich krank bin, bleibe ich zu Hause.', ['Ich bleibe zu Hause, weil ich krank bin.'], 'richtig', [], [], null, 'yan cümle öne');
  K('Ich komme, wenn ich Zeit habe.', ['Wenn ich Zeit habe, komme ich.'], 'richtig', [], [], null, 'yan cümle arkaya');
  // 40–46 eksik / fazla / yanlış kelime
  r = K('Ich freue schon auf meinen nächsten Urlaub.', [H1], 'falsch', ['dönüşlü zamir'], [], { fiil: { base: 'freuen', p3: 'freut', refl: 'A' } }, 'dönüşlü zamir eksik');
  eq(fark(r), 'eksik:>mich', 'cümle: eksik diff');
  K('Der Unfall ereignete am frühen Morgen.', ['Der Unfall ereignete sich am frühen Morgen.'], 'falsch', ['dönüşlü zamir']);
  K('Ich freue mich schon für meinen nächsten Urlaub.', [H1], 'falsch', ['edat']);
  K('Ich habe die Betten noch gemacht.', ['Ich habe die Betten noch nicht gemacht.'], 'falsch', ['eksik kelime'], [], null, 'nicht eksik: anlam değişir');
  K('Ich brauche keinen neuen Drucker für meinen Computer.', ['Ich brauche einen neuen Drucker für meinen Computer.'], 'falsch', ['yanlış kelime'], ['artikel/çekim'], null, 'kein ↔ ein');
  // 1.1.2027: kipsel parçacık (mal / denn / doch / ja / halt) eksikse hata değil; başka küçük kelime eksikse küçük hata
  K('Kannst du kurz meine Handtasche halten?', ['Kannst du mal kurz meine Handtasche halten?'], 'richtig', [], [], null, 'kipsel parçacık (mal) eksik');
  K('Kannst du mal meine Handtasche halten?', ['Kannst du mal kurz meine Handtasche halten?'], 'fast', ['eksik kelime'], [], null, 'uzun cümlede tek küçük kelime eksik');
  K('Stress verursacht häufig Kopfschmerzen.', ['Stress verursacht oft Kopfschmerzen.'], 'richtig', [], [], null, 'hedef dışı tam eş anlamlı (häufig = oft)');
  K('Stress verursacht oft Kopfschmerzen.', ['Stress verursacht häufig Kopfschmerzen.'], 'falsch', ['hedef kelime'], [], { hedefKelime: 'häufig' }, 'hedef kelime eş anlamlıyla yazıldı: hedef yok');
  K('Bitte hör mir zu!', ['Hör mir bitte zu!'], 'richtig', [], [], null, 'bitte\'nin yeri serbest');
  K('Hör mir zu!', ['Hör mir bitte zu!'], 'fast', ['eksik kelime'], [], null, 'bitte eksik: küçük hata');
  K('Hast du gegessen?', ['Hast du schon gegessen?'], 'fast', ['eksik kelime'], [], null, 'schon eksik: küçük hata (kısa cümlede de)');
  K('Der Zug fährt um 8 ab.', ['Der Zug fährt um 8 Uhr ab.'], 'richtig', [], [], null, 'sayıdan sonra Uhr isteğe bağlı');
  K('Konzentrier dich!', ['Konzentriere dich!'], 'richtig', [], [], null, 'emirde isteğe bağlı -e');
  K('Wenn es regnet, dann bleibe ich zuhause.', ['Wenn es regnet, bleibe ich zu Hause.'], 'richtig', [], [], null, 'wenn …, dann … ve zuhause');
  K('Je mehr ich lerne, umso besser verstehe ich.', ['Je mehr ich lerne, desto besser verstehe ich.'], 'richtig', [], [], null, 'umso = desto');
  K('Ich habe kein Geld.', ['Ich habe kein Geld mehr.'], 'falsch', ['eksik kelime'], [], null, 'anlam taşıyan kelime (mehr) eksik: yanlış kalır');
  K('Was machst du?', ['Was machst du denn?'], 'falsch', ['hedef kelime'], [], { hedefKelime: 'denn' }, 'parçacık hedef kelimeyse eksikliği hata');
  r = K('Ich brauche einen sehr neuen Drucker für meinen Computer.', ['Ich brauche einen neuen Drucker für meinen Computer.'], 'fast', ['fazla kelime']);
  eq(fark(r), 'fazla:sehr>', 'cümle: fazla diff');
  K('Ich brauche einen neuen Drucker.', ['Ich brauche einen neuen Drucker für meinen Computer.'], 'falsch', ['eksik kelime']);
  K('Hier ist Leben teuer.', ['Hier ist das Leben teuer.'], 'fast', ['artikel/çekim'], [], null, 'kısa cümlede artikel eksik');
  K('Hier ist das Essen teuer.', ['Hier ist das Leben teuer.'], 'falsch', ['yanlış kelime'], [], null, 'kısa cümlede tek yanlış kelime');
  K('Ich habe gestern mit meinem Vater telefoniert.', ['Ich habe gestern mit meiner Mutter telefoniert.'], 'falsch', ['yanlış kelime']);
  // 51–52 tamamen başka cümle
  r = K('Gibt es hier eine Apotheke?', ['Ist hier in der Nähe eine Apotheke?'], 'falsch', ['farklı cümle']);
  eq(r.skor < 0.5, true, 'cümle: başka cümle skor düşük');
  K('Das Wetter ist heute schön.', ['Ich habe gestern mit meiner Mutter telefoniert.'], 'falsch', ['farklı cümle']);
  // 53–58 hedef kelime
  K('Ich habe die Quittung verloren.', ['Ich habe die Quittung verloren.'], 'richtig', [], [], { hedefKelime: 'die Quittung' });
  K('Ich habe die Quitung verloren.', ['Ich habe die Quittung verloren.'], 'fast', ['yazım'], ['hedef kelime'], { hedefKelime: 'die Quittung' });
  K('Ich habe den Beleg verloren.', ['Ich habe die Quittung verloren.'], 'falsch', ['hedef kelime'], [], { hedefKelime: 'die Quittung' });
  K('Ich habe verloren.', ['Ich habe die Quittung verloren.'], 'falsch', ['hedef kelime'], [], { hedefKelime: 'Quittung' });
  K('Ich muss morgen früh aufwachen.', ['Ich muss morgen früh aufstehen.'], 'falsch', ['hedef kelime'], [], { hedefKelime: 'aufstehen' });
  K('Ich bin ins Kino gegangen.', ['Ich bin ins Kino gegangen.'], 'richtig', [], [], { hedefKelime: 'gehen' }, 'hedef lemma cümlede bulunmazsa ceza yok');
  K('Ich habe die Quittungen verloren.', ['Ich habe die Quittung verloren.'], 'fast', ['artikel/çekim'], ['hedef kelime'], { hedefKelime: 'Quittung' }, 'hedef kelimenin çekimi yanlış: fast');
  // 60 çok cümleli hedef
  K('Die Operation ist gut gelaufen. Wir können Sie nächste Woche entlassen aus dem Krankenhaus.', ['Die Operation ist gut gelaufen. Wir können Sie nächste Woche aus dem Krankenhaus entlassen.'], 'fast', ['kelime sırası']);
  // diff sırası öğrencinin sırasında, her öğe {t, w, d}
  r = CK('Ich freue mich schon für meinen nächsten Urlaub.', [H1]);
  eq(r.diff.map(x => x.w).filter(Boolean).join(' '), 'Ich freue mich schon für meinen nächsten Urlaub', 'cümle: diff öğrenci sırası');
  eq(r.diff.every(x => 'twd'.split('').every(k => k in x) && ['ok', 'yazim', 'yanlis', 'eksik', 'fazla', 'yer'].includes(x.t)), true, 'cümle: diff biçimi');
  eq(G.pruefen('Ich habe gegangen', 'Ich bin gegangen.').urteil, 'falsch', 'cümle: G.pruefen davranışı değişmedi');
  // performans: 20+ kelimelik cümle, 2 hedef, birkaç hata
  const uzun = 'Wir haben uns gestern Abend nach der Arbeit mit unseren Kollegen in einem kleinen Restaurant in der Stadt getroffen und lange gesprochen.';
  const t0 = Date.now();
  for (let i = 0; i < 100; i++) CK('wir haben gestern Abend uns nach der Arbeit mit unsere Kollegen in einem klein Restaurant in Stadt getroffen und lange gesprochen', [uzun, uzun.replace('gestern Abend', 'am Abend')]);
  const ms = (Date.now() - t0) / 100;
  eq(ms < 25, true, 'cümle: 20+ kelime < 25 ms (' + ms + ' ms; tipik 2–5, yük altında oynak)');
  eq(n >= 40, true, 'cümle: en az 40 vaka (' + n + ')');

  // 8.11 bölümler arası tutarlılık (7.11 denetimi: kullan-1..4, log-1..3, kod-1..3): ae / oe / ue / ss her yerde tam doğru, virgül sayılmaz,
  // geçerli devrik dizilişler doğru, tamamen karışık cümle küçük hata değil, bileşiği ayrı yazmak yazım, zehn = 10, gern = gerne
  K('Morgen kann ich dir helfen.', ['Ich kann dir morgen helfen.'], 'richtig', [], [], null, 'Vorfeld: zamir nesne araya girer');
  K('Am Wochenende treffe ich meine Freunde.', ['Ich treffe meine Freunde am Wochenende.'], 'richtig', [], [], null, 'Vorfeld: sondaki edat öbeği');
  K('Beim Chef habe ich mich beschwert.', ['Ich habe mich beim Chef beschwert.'], 'richtig', [], [], null, 'Vorfeld: dönüşlü zamirden sonra edat öbeği');
  K('Gestern habe ich mich für die Prüfung angemeldet.', ['Ich habe mich gestern für die Prüfung angemeldet.'], 'richtig', [], [], null, 'Vorfeld: dönüşlü zamirden sonra zarf');
  K('Nach dem Unfall hat er sich nicht bewegt.', ['Er hat sich nach dem Unfall nicht bewegt.'], 'richtig', [], [], null, 'Vorfeld: sich + edat öbeği');
  K('Gern fahre ich mit dem Zug.', ['Ich fahre gern mit dem Zug.'], 'richtig', [], [], null, 'Vorfeld: gern');
  K('Ich fahre gerne mit dem Zug.', ['Ich fahre gern mit dem Zug.'], 'richtig', [], ['artikel/çekim'], null, 'gern = gerne');
  K('Am Sonntag kocht meine Mutter immer Suppe.', ['Meine Mutter kocht am Sonntag immer Suppe.'], 'richtig', [], [], null, 'Vorfeld: özne isim öbeği');
  K('Meine Mutter kocht am Sonntag immer Suppe.', ['Am Sonntag kocht meine Mutter immer Suppe.'], 'richtig', [], [], null, 'Vorfeld: isim öbeği özne öne');
  K('Auf den Urlaub freue ich mich sehr.', ['Ich freue mich sehr auf den Urlaub.'], 'richtig', [], [], null, 'Vorfeld: edatlı nesne');
  // geçersiz dizilişler varyant sayılmaz
  K('Bei Herrn soll ich dieses Päckchen Müller abgeben.', ['Ich soll dieses Päckchen bei Herrn Müller abgeben.'], 'fast', ['kelime sırası'], [], null, 'öbek bölünmez (bei Herrn Müller)');
  K('Für Kinder gibt es eine Ermäßigung und Senioren.', ['Es gibt eine Ermäßigung für Kinder und Senioren.'], 'fast', ['kelime sırası'], [], null, 'bağlaçlı öbek bölünmez');
  K('Zu Hause komme ich gerade von.', ['Ich komme gerade von zu Hause.'], 'fast', ['kelime sırası'], [], null, 'edat öbeğinin içinden taşınmaz');
  K('Immer kannst du dich nicht auf andere verlassen.', ['Du kannst dich nicht immer auf andere verlassen.'], 'fast', ['kelime sırası'], [], null, 'nicht immer: kapsam');
  K('Auf besseres Wetter alle wir hoffen.', ['Wir alle hoffen auf besseres Wetter.'], 'fast', ['kelime sırası'], [], null, 'alle fiil değil');
  K('Die Liste ist hier der erforderlichen Zutaten für den Kuchen.', ['Hier ist die Liste der erforderlichen Zutaten für den Kuchen.'], 'fast', ['kelime sırası'], [], null, 'Genitiv öbeği bölünmez');
  // tamamen karışık / ters cümle: küçük hata değil; tek öbek taşıma küçük hata kalır
  K('ist. hoch so Bremen in Miete die dass gewundert, mich habe Ich', ['Ich habe mich gewundert, dass die Miete in Bremen so hoch ist.'], 'falsch', ['kelime sırası'], [], null, 'tamamen ters');
  K('bezahlt getrennt Restaurant im haben Wir', ['Wir haben im Restaurant getrennt bezahlt.'], 'falsch', [], [], null, 'kısa cümle ters');
  K('Bestanden mein Freund hat die Prüfung.', ['Mein Freund hat die Prüfung bestanden.'], 'fast', ['fiil yeri'], [], null, 'tek kelime yer: küçük hata');
  // bileşik ayrı, sayı, umlaut harfinde yer değiştirme, ß → s, çift harf, ek almayan kelime
  K('Diese schmerz Tabletten gibt es nur auf Rezept', ['Diese Schmerztabletten gibt es nur auf Rezept.'], 'fast', ['yazım'], ['yanlış kelime', 'fazla kelime'], null, 'bileşik ayrı yazıldı');
  K('Diese Schmerztableten gibt es nur auf Rezept.', ['Diese Schmerztabletten gibt es nur auf Rezept.'], 'fast', ['yazım'], ['artikel/çekim'], null, 'çift harf eksik: yazım');
  K('Wir machen zehn Minuten Pause.', ['Wir machen 10 Minuten Pause.'], 'richtig', [], ['büyük/küçük harf'], null, 'zehn = 10');
  K('Der Zug fährt um 10 Uhr ab.', ['Der Zug fährt um zehn Uhr ab.'], 'richtig', [], [], null, '10 = zehn');
  K('Sie hat zwanzig Euro bezahlt.', ['Sie hat 30 Euro bezahlt.'], 'falsch', ['yanlış kelime'], [], null, 'başka sayı yanlış');
  K('Ein dicker Schal scühtzt gut vor der Kälte.', ['Ein dicker Schal schützt gut vor der Kälte.'], 'fast', ['yazım'], [], null, 'umlautlu harfte yer değiştirme');
  K('Die Strase ist sehr lang.', ['Die Straße ist sehr lang.'], 'fast', ['yazım'], ['artikel/çekim'], null, 'ß → s yazım');
  K('Die Strasse ist sehr lang.', ['Die Straße ist sehr lang.'], 'richtig', [], [], null, 'ss = ß');
  K('Ich komme morgem.', ['Ich komme morgen.'], 'fast', ['yazım'], ['artikel/çekim'], null, 'morgem: ek almayan kelimede yazım');
  K('Wegen der hohen Kosten verzichten wir dieses Jahr auf den.', ['Wegen der hohen Kosten verzichten wir dieses Jahr auf den Urlaub.'], 'falsch', ['eksik kelime'], [], null, 'eksik içerik ismi ağır');
  K('Ich verzichte auch heute auf den Kaffee.', ['Ich verzichte heute auf den Kaffee.'], 'fast', ['fazla kelime'], [], null, 'fazla auch: küçük hata');
  K('Er liest das Buch.', ['Er las das Buch.'], 'fast', ['artikel/çekim'], [], null, 'aynı fiilin başka biçimi: çekim');

  // tek kelime: G.kelimeSinifi / G.yakin / G.bosPruef / G.pruefen
  const KS = (a, b) => G.kelimeSinifi(a, b);
  eq([['Strasse', 'Straße'], ['Pruefung', 'Prüfung'], ['gerne', 'gern'], ['Prüfung', 'Prüfung']].map(([a, b]) => KS(a, b)).join(), 'dogru,dogru,dogru,dogru', 'kelimeSinifi: ae / ss / gerne doğru');
  eq([KS('prüfung', 'Prüfung'), KS('Prufung', 'Prüfung'), KS('Bruder', 'Brüder'), KS('Strase', 'Straße'), KS('gros', 'groß')].join(), 'buyukKucuk,umlaut,umlaut,yazim,yazim', 'kelimeSinifi: harf büyüklüğü / umlaut / ß → s');
  eq(['Kläte|Kälte', 'Prfüung|Prüfung', 'Gemsüe|Gemüse', 'Behröde|Behörde', 'flißeend|fließend', 'Frhüjahr|Frühjahr', 'fhärt|fährt', 'mdüe|müde', 'hoche|hohe']
    .map(p => KS(...p.split('|'))).join(), 'yazim,yazim,yazim,yazim,yazim,yazim,yazim,yazim,yazim', 'kelimeSinifi: umlautlu harfte yer değiştirme / 4 harfte fazla harf yazım');
  eq(['Hous|Haus', 'hieß|heiß', 'legt|liegt', 'legen|liegen', 'Staat|Stadt', 'verschieben|verschrieben', 'setzen|sitzen', 'bitten|bieten', 'etwaen|etwa']
    .map(p => String(KS(...p.split('|')))).join(), 'yazim,null,karisma,karisma,karisma,karisma,karisma,karisma,null', 'kelimeSinifi: 4 harfte harf değişimi yazım / bir harf uzaktaki başka kelime karışma / zarfa ek yanlış');
  eq(['können|kann', 'werden|wird', 'regnet|geregnet', 'liest|lesen', 'gelöscht|löschen', 'fährst|fährt', 'gibt|geben', 'nimmt|nehmen', 'wendet|gewendet', 'läufst|läuft', 'Häuser|Haus']
    .map(p => G.yakin(...p.split('|'))).join(), 'cekim,cekim,cekim,cekim,cekim,cekim,cekim,cekim,cekim,cekim,cekim', 'yakin: ünlü değişimi / ge- / aynı aile çekim');
  eq(['morgem|morgen', 'Feuerwehrman|Feuerwehrmann', 'Komilitone|Kommilitone', 'Schmerztableten|Schmerztabletten'].map(p => G.yakin(...p.split('|'))).join(), 'yazim,yazim,yazim,yazim', 'yakin: morgem / çift harf yazım');
  const BP = (a, b) => (r => r.urteil + ':' + (r.tip || '') + ':' + r.tags.join('+'))(G.bosPruef(a, b));
  eq([BP('Strasse', 'Straße'), BP('Pruefung', 'Prüfung'), BP('fliessend', 'fließend')].join(' '), 'richtig:: richtig:: richtig::', 'boşluk: ae / ss tam doğru (kelime yazmadaki gibi)');
  eq([BP('Prufung', 'Prüfung'), BP('Fruhjahr', 'Frühjahr')].join(' '), 'fast:umlaut:umlaut/ß fast:umlaut:umlaut/ß', 'boşluk: umlaut düşmesi umlaut (yazım değil)');
  eq([BP('legen', 'liegen'), BP('verschieben', 'verschrieben'), BP('Gedacht', 'Gedicht')].map(x => x.split(':')[0]).join(), 'fast,fast,fast', 'boşluk: bir harf uzaktaki başka kelime küçük hata (karışma)');
  eq([BP('Mahnung', 'Behauptung'), BP('gehen', 'liegen')].map(x => x.split(':')[0]).join(), 'falsch,falsch', 'boşluk: uzak başka kelime yanlış');
  eq([BP('kann', 'können'), BP('regnet', 'geregnet'), BP('gelöscht', 'löschen'), BP('wird', 'werden')].map(x => x.split(':')[1]).join(), 'cekim,cekim,cekim,cekim', 'boşluk: aynı fiilin başka biçimi çekim');
  eq(BP('Kläte', 'Kälte'), 'fast:yazim:yazım', 'boşluk: umlautlu yer değiştirme yazım');
  eq(G.pruefen('Es gab mehr Arbeit als ich erwartet habe', 'Es gab mehr Arbeit, als ich erwartet habe.').urteil, 'richtig', 'pruefen: virgül eksik doğru');
  eq(G.pruefen('Ich trinke heissen Tee.', 'Ich trinke heißen Tee.').urteil, 'richtig', 'pruefen: ss = ß (gramer cümlesi)');
  eq(G.pruefen('Ich habe das Buch auf den Tisch gelegt', 'Ich habe das Buch auf den Tisch gelegt.').urteil, 'richtig', 'pruefen: aynı');
  eq(G.pruefen('Der Mann legt im Bett', 'Der Mann liegt im Bett.').tags.includes('yazım'), false, 'pruefen: legt / liegt yazım değil');
  eq(G.pruefen('Er wohnt in einer kleinen Staat', 'Er wohnt in einer kleinen Stadt.').tags.includes('artikel/çekim'), false, 'pruefen: Staat / Stadt artikel/çekim değil');
  const L = (inp, ziel) => G.pruefen(inp, ziel, [], { lemma: true });
  eq(L('Kläte', 'Kälte').tip + ' ' + L('fährst', 'fährt').tip + ' ' + L('liest', 'lesen').tip, 'yazim cekim cekim', 'lemma: Kläte yazım, fährst çekim (sözlük umlautlu da aranır), liest çekim');

  // 12.11: ek sözlük (EK_LEX): drüber gerçek kelime → drüben'in yazım hatası değil (log 10.11 18:35:28); drüebn yine yazım
  eq([String(KS('drüber', 'drüben')), KS('drüebn', 'drüben'), L('drüber', 'drüben').urteil, L('drüebn', 'drüben').urteil].join(), 'karisma,yazim,fast,fast', 'EK_LEX: drüber ≠ drüben (karışma, yazım değil), drüebn yazım');
  eq(G.cumleKontrol('Siehst du das Café da drüber?', ['Siehst du das Café da drüben?']).urteil, 'falsch', 'EK_LEX: cümlede drüber yanlış');
  // 12.11: G.kisiCekimi (aynı fiilin aynı zamandaki başka kişi çekimi); mastar / Partizip yerinde değil
  const KC = (a, b, c, i) => G.kisiCekimi(a, b, c ? { kelimeler: c.split(' '), i } : null);
  eq([KC('besuche', 'besucht'), KC('sind', 'ist'), KC('wohnt', 'wohnen'), KC('fährst', 'fährt'), KC('ging', 'gingen')].join(), 'true,true,true,true,true', 'kisiCekimi: kişi çekimi');
  eq([KC('ging', 'gehe'), KC('besucht', 'besuchte'), KC('Haus', 'Häuser'), KC('kann', 'kann')].join(), 'false,false,false,false', 'kisiCekimi: başka zaman / isim / aynı kelime değil');
  eq([KC('arbeite', 'arbeiten', 'Ich muss heute arbeiten', 3), KC('besuche', 'besucht', 'Er hat mich besucht', 3), KC('arbeite', 'arbeiten', 'Ich habe keine Lust zu arbeiten', 5), KC('arbeitet', 'arbeiten', 'weil er arbeiten muss', 2)].join(), 'false,false,false,false', 'kisiCekimi: modal / haben / zu / yan cümle mastar yeri');
  eq(KC('besuche', 'besucht', 'Am Wochenende besucht meine Familie mich', 2), true, 'kisiCekimi: çekimli fiil yeri (2.)');
  // 12.11: bosPruef cümle + artikel: belirleyici yokken uyan artikel doğru; belirleyici varken fast 'fazla artikel' (tip cumleFast, yazım değil)
  const BO = (a, b, cumle, art) => (r => r.urteil + ':' + (r.tip || '') + ':' + r.tags.join('+'))(G.bosPruef(a, b, null, { cumle, art }));
  eq(BO('die Mahnung', 'Mahnung', 'Wenn du die Rechnung nicht pünktlich bezahlst, bekommst du eine _____.', 'die'), 'richtig:dogru:bilgi: boşlukta artikel gerekmiyordu', 'bosPruef: belirleyici var, sözlük artikeli + isim → doğru + bilgi (5.12; log 10.11 18:20:04)');
  eq(BO('die Mahnung', 'Mahnung', 'Ich habe eine sehr teure _____ bekommen.', 'die'), 'richtig:dogru:bilgi: boşlukta artikel gerekmiyordu', 'bosPruef: belirleyici + sıfat, sözlük artikeli + isim → doğru + bilgi');
  // 5.12 (Tuna: "bazı kelimelerde 1 harf yanlış diye hatalar veriyor"): yazım hoşgörüsü kelime uzadıkça genişler
  eq(['Wet|Wert', 'Schmertz|Schmerz', 'Wonung|Wohnung', 'Bäkerei|Bäckerei', 'Erfarung|Erfahrung'].map(p => L(...p.split('|')).tip + '/' + L(...p.split('|')).urteil).join(), 'yazim/fast,yazim/fast,yazim/fast,yazim/fast,yazim/fast', 'yazım: 4+ harfte 1 harf küçük hata');
  eq(['Kinderheit|Kindheit', 'ubedings|unbedingt', 'Teknologie|Technologie', 'intressant|interessant', 'Mindheit|Minderheit'].map(p => L(...p.split('|')).tip).join(), 'yazim,yazim,yazim,yazim,yazim', 'yazım: 8+ harfte 2 harf');
  eq(L('Gerechkeit', 'Gerechtigkeit').tip + ' ' + L('Gerihn', 'Gehirn').tip, 'yazim yazim', 'yazım: 13+ harfte 3 harf; aynı harfler başka sırada (5+ harf)');
  eq(L('Tad', 'Tag').tip + ' ' + L('Zeichnung', 'Zeichen').tip + ' ' + L('Mahnung', 'Behauptung').tip, 'yanlis yanlis yanlis', 'yazım: 3 harfli kelime / başka kelime yanlış kalır');
  // 5.12 doğrulama (kör kontrol): 2 harf farkında yazılan da ≥ 8 harf olmalı; fark kelimenin son parçasına toplanmışsa (son ≤ 3 harf) yazım değil
  eq([['Bundeswa', 'Bundestag'], ['stätzen', 'schätzen'], ['Wissenscha', 'Wissenschaft']].map(p => G.yazimUzak(p[0], p[1])).join(), '0,0,0', 'yazım: Bundeswa / stätzen / yarım kelime hoşgörü dışı');
  eq(L('Bundeswa', 'Bundestag').urteil + ' ' + L('stätzen', 'schätzen').urteil, 'falsch falsch', 'yazım: son parçası tutmayan / kısa kelimede 2 harf yanlış kalır');
  eq([['Botenschaft', 'Botschaft'], ['Geselchaft', 'Gesellschaft'], ['Gleichbereitgung', 'Gleichberechtigung']].map(p => G.yazimUzak(p[0], p[1])).join(), '2,2,3', 'yazım: uzun kelimede 2–3 harf hoşgörüsü sürüyor');
  eq([['Abeilng', 'Abteilung'], ['Erlaubniiis', 'Erlaubnis'], ['Dokumennnt', 'Dokument']].map(p => G.yazimUzak(p[0], p[1])).join(), '2,2,2', 'yazım: yalnız harf atlama / çiftleme kısa yazılsa da hoşgörü içinde');
  // 5.12 doğrulama (yanlış kabul avı): önek değişimi başka kelime (yazım değil; tek harfse karışma), karışma gerçek tek harf + aynı baş harf
  eq([['abmelden', 'anmelden'], ['Vortrag', 'Vertrag'], ['entladen', 'einladen'], ['ausschalten', 'anschalten']].map(p => String(G.kelimeSinifi(p[0], p[1]))).join(), 'karisma,karisma,null,null', 'önek değişimi: tek harf karışma, iki harf başka kelime');
  eq([['rauchen', 'brauchen'], ['Ente', 'Rente'], ['Rose', 'Größe']].map(p => String(G.karisma(p[0], p[1]))).join(), 'false,false,false', 'karışma: baş harf farklı / umlaut katlamasıyla tek harf sayılmaz');
  eq(String(G.kelimeSinifi('legen', 'liegen')) + ' ' + String(G.kelimeSinifi('außer', 'außen')), 'karisma karisma', 'karışma: liegen / legen, außen / außer sürüyor');
  eq(L('U Bahn', 'U-Bahn').urteil, 'fast', 'tire yerine boşluk küçük hata (yazım)');
  eq(BO('der Abbildung', 'Abbildung', 'Schau dir diese _____ an.', 'die').split(':')[0] + ' ' + BO('die Abbildung', 'Abbildung', 'Schau dir diese _____ an.', 'die').split(':')[0] + ' ' + BO('der Abbildung', 'Abbildung', 'Das sieht man auf _____.', 'die').split(':')[0],
    'fast richtig richtig', 'bosPruef: belirleyici varken yalnız sözlük artikeli doğru; belirleyici yokken hâl biçimi de');
  eq(BO('das Mahnung', 'Mahnung', 'Ich habe eine sehr teure _____ bekommen.', 'die'), 'fast:cumleFast:fazla artikel', 'bosPruef: cinsiyete uymayan artikel + isim → küçük hata');
  eq(BO('die Mahnung', 'Mahnung', 'Gestern kam _____ mit der Post.', 'die').split(':')[0], 'richtig', 'bosPruef: belirleyicisiz boşlukta artikel + isim doğru');
  eq(BO('die Mahnung', 'Mahnung', 'Gestern habe ich _____ bekommen.', 'die'), 'richtig:dogru:', 'bosPruef: belirleyici yok + uyan artikel → doğru');
  eq(BO('das Mahnung', 'Mahnung', 'Gestern habe ich _____ bekommen.', 'die'), 'fast:cumleFast:fazla artikel', 'bosPruef: belirleyici yok + uymayan artikel → fazla artikel');
  eq(BO('den Kindern', 'Kindern', 'Ich helfe _____ gern.', ['das', 'Pl']), 'richtig:dogru:', 'bosPruef: çoğul boşluk + çoğul artikel doğru');
  eq(BP('die Mahnung', 'Mahnung'), 'fast:cumleFast:fazla artikel', 'bosPruef: cümle yoksa fazla artikel, yazım etiketi yok');
}

// Gramer bölümü: yeni alıştırma türleri (ceviri, text, eslestir, kategori, dinle) — derleme + kontrol (js/gramer.js Gramer.pruef)
{
  const fs = require('fs'), path = require('path'), os = require('os'), cp = require('child_process');
  const ROOT = path.join(__dirname, '..');
  global.window = global.window || {};
  window.G = G;
  eval(fs.readFileSync(ROOT + '/daten/grammatik.js', 'utf8'));
  eval(fs.readFileSync(ROOT + '/js/gramer.js', 'utf8'));
  const Gr = window.Gramer, durum = {};
  let saat = Date.UTC(2026, 9, 18, 10);
  Gr.init({ S: () => durum, G, now: () => saat, soruSayisi: () => 0 });
  const W = window.GRAMMATIK['weil-dass'], U = n => W.uebungen.find(u => u.n === n);
  const bul = tur => W.uebungen.find(u => u.tur === tur && !u.aus);
  // derleme
  const tx = bul('text'), es = bul('eslestir'), kt = bul('kategori'), cv = bul('ceviri'), dn = bul('dinle');
  eq(!!(tx && es && kt && cv && dn), true, 'weil-dass: her yeni türden örnek var');
  eq(tx.parcalar.length, (tx.soru.match(/___/g) || []).length, 'text: parça sayısı = boşluk sayısı');
  eq(JSON.stringify(tx.parcalar[2]), JSON.stringify(['bestehe', 'bestehen werde']), 'text: parçada alternatifler');
  eq(tx.cevap[0], 'studieren will ; geworden ist ; bestehe', 'text: cevap[0] = ilk alternatifler');
  eq(es.sol.length === es.sag.length && es.sol.length >= 3, true, 'eslestir: sol = sağ');
  eq(es.sag[1], 'ich habe hohes Fieber.', 'eslestir: sağ öğe ayrıştırma');
  eq(kt.gruplar.map(g => g.ad + ':' + g.oge.length).join(' '), 'Verb am Ende:3 Verb direkt danach:2 Subjekt + Verb:2', 'kategori: gruplar');
  eq(cv.tr, '-', 'ceviri: Türkçe alanı -');
  eq(U(33).teil, 'v-end', '@teil yeniden açma: v-end');
  eq(U(39).teil, 'dass-das', '@teil yeniden açma: dass-das');
  // ceviri (umform gibi)
  eq(Gr.pruef(cv, 'Weil ich krank bin, bleibe ich heute zu Hause.').urteil, 'richtig', 'ceviri: alternatif doğru');
  eq(Gr.pruef(cv, 'ich bleibe heute zu Hause, weil ich krank bin').urteil, 'richtig', 'ceviri: nokta / baş harf');
  eq(Gr.pruef(cv, 'Ich bleibe heute zu Hause, weil ich bin krank.').urteil, 'falsch', 'ceviri: weil + V2 yanlış');
  eq(Gr.pruef(cv, 'Ich bleibe heute zu Hause, weil ich krank bin.').antwort, 'Ich bleibe heute zu Hause, weil ich krank bin.', 'ceviri: antwort');
  // text
  const T = a => Gr.pruef(tx, a);
  eq(T(['studieren will', 'geworden ist', 'bestehe']).urteil, 'richtig', 'text: hepsi doğru');
  eq(T(['studieren will', 'geworden ist', 'bestehen werde']).urteil, 'richtig', 'text: alternatif');
  eq(T(['studieren will', 'geworden ist', 'bestehen']).urteil, 'fast', 'text: 2/3 doğru → fast');
  eq(T(['will studieren', 'ist geworden', 'bestehe']).urteil, 'falsch', 'text: 1/3 doğru → falsch');
  eq(T(['studieren will', 'geworden ist', 'bestehe']).antwort, 'studieren will ; geworden ist ; bestehe', 'text: antwort ; ile');
  eq(T(['studieren will', 'geworden ist', 'bestehe']).detay.join(','), 'richtig,richtig,richtig', 'text: detay');
  // eslestir: giris[i] = sol i'ye eşlenen sağ öğenin sırası
  eq(Gr.pruef(es, [0, 1, 2]).urteil, 'richtig', 'eslestir: hepsi doğru');
  eq(Gr.pruef(es, [1, 0, 2]).urteil, 'fast', 'eslestir: bir karışıklık → fast');
  eq(Gr.pruef(es, [1, 2, 0]).urteil, 'falsch', 'eslestir: üç yanlış → falsch');
  eq(Gr.pruef(es, [1, 0, 2]).antwort.split(' ;; ')[0], 'Ich gehe heute nicht zur Arbeit, weil → ich habe hohes Fieber.', 'eslestir: antwort eşler');
  eq(Gr.loesung(es).split(' ;; ')[2], 'Ich habe hohes Fieber, deshalb → gehe ich heute nicht zur Arbeit.', 'eslestir: loesung');
  // kategori: { öğe: grup sırası }
  const kDogru = {}; kt.gruplar.forEach((g, gi) => g.oge.forEach(o => { kDogru[o] = gi; }));
  eq(Gr.pruef(kt, kDogru).urteil, 'richtig', 'kategori: hepsi doğru');
  eq(Gr.pruef(kt, Object.assign({}, kDogru, { denn: 0 })).urteil, 'fast', 'kategori: bir yanlış → fast');
  eq(Gr.pruef(kt, Object.assign({}, kDogru, { denn: 0, deshalb: 0 })).urteil, 'falsch', 'kategori: iki yanlış → falsch');
  eq(Gr.pruef(kt, kDogru).antwort, kt.cevap[0], 'kategori: antwort cevapla aynı biçimde');
  // dinle: noktalama / büyük harf yok sayılır; tek harf yazım fast; dass/das gibi kısa kelime yanlış
  const dn2 = U(39), dn1 = U(37);
  eq(Gr.pruef(dn2, 'ich hoffe dass das wetter morgen schön ist').urteil, 'richtig', 'dinle: noktalama ve harf büyüklüğü');
  eq(Gr.pruef(dn2, 'Ich hoffe, das das Wetter morgen schön ist.').urteil, 'fast', 'dinle: das/dass küçük hata (5.12: bir harf; tür 14.11\'den beri seçilmiyor)');
  eq(Gr.pruef(dn2, 'Ich hoffe, dass das Wetter morgen schon ist.').urteil, 'fast', 'dinle: umlaut fast');
  eq(Gr.pruef(dn1, 'Ich bin müde, weil ich gestern lange gearbetet habe').urteil, 'fast', 'dinle: uzun kelimede tek harf → fast');
  eq(Gr.pruef(dn1, 'Ich bin müde, weil ich gestern lange gearbeitet hab').urteil, 'falsch', 'dinle: hab/habe çekim → falsch');
  eq(Gr.pruef(dn1, 'Ich bin müde, weil ich habe gestern lange gearbeitet').urteil, 'falsch', 'dinle: kelime sırası → falsch');
  // sınıflandırma ve set seçimi
  eq(['ceviri', 'text', 'dinle', 'umform', 'ordnen', 'fehler'].every(t => Gr.yazarak({ tur: t })), true, 'yazarak türler');
  eq(['eslestir', 'kategori', 'wahl'].some(t => Gr.yazarak({ tur: t })) || Gr.yazarak({ tur: 'luecke', opt: ['a', 'b'] }), false, 'seçmeli türler');
  durum.gram = { konu: { 'weil-dass': { karte: null, teil: {}, gesehen: {}, lern: null, acildi: 1 } }, ghost: {} };
  let ihlal = 0, dinleVar = false;
  for (let i = 0; i < 300; i++) {
    const set = Gr.tekrarSeti('weil-dass'), turler = set.map(u => u.tur);
    if (set.length !== 5 || new Set(turler.slice(0, 3)).size !== 3 || set.filter(Gr.yazarak).length < 2 || new Set(set.map(u => u.n)).size !== 5 || turler.filter(t => t === 'eslestir' || t === 'kategori').length > 1) ihlal++;
    if (turler.includes('dinle')) dinleVar = true;
  }
  eq(ihlal, 0, 'tekrar seti 5 (ilk üçü farklı tür, ≥ 2 yazarak), tekrarsız, eslestir + kategori ≤ 1');
  eq(dinleVar, false, 'dinle (dikte) türü seçilmez (14.11)');
  {   // her konuda tekrar 5; boylu boyuna (derin): hep doğru → her teil z1→z3 tamam, tekrar yok; hep yanlış → teil'e geri döner, havuz bitince biter
    const az = [], D = Gr._ic;
    Object.keys(Gr.GR).forEach(id => { durum.gram.konu[id] = durum.gram.konu[id] || { karte: null, teil: {}, gesehen: {}, lern: null, acildi: 1 };
      if (Gr.tekrarSeti(id).length !== 5) az.push(id + ':tekrar');
      const d = D.derinYeni(id, true); let u, k = 0; const gor = new Set();
      while ((u = D.derinSonraki(id, d)) && k < 400) { if (gor.has(u.n)) { az.push(id + ':yineleme'); break; } gor.add(u.n); D.derinIsle(id, d, u, 3); k++; }
      const ts = Object.values(d.teil);
      if (!ts.every(t => t.tamam) || k < ts.length * 2) az.push(id + ':derin ' + k);
      const d2 = D.derinYeni(id, true); let k2 = 0, ard = 0, onceki = null;
      while ((u = D.derinSonraki(id, d2)) && k2 < 2000) { if (onceki === u.teil && Object.values(d2.teil).filter(t => !t.tamam).length > 1) ard++; onceki = u.teil; D.derinIsle(id, d2, u, 1); k2++; }
      if (k2 !== Gr.GR[id].uebungen.filter(x => !x.aus && x.teil && x.tur !== 'dinle').length) az.push(id + ':derin-yanlis ' + k2);
    });
    eq(az.join(','), '', 'bütün konularda tekrar 5; boylu boyuna: hep doğru → bütün bölümler tamam, hep yanlış → bütün havuz, tekrar yok');
  }

  // build denetimi (quellen/grammatik/pruef_grammatik.py): geçerli dosya + hatalı satırlar
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'gr-')), dosya = path.join(dir, 'test-konu.txt');
  const KOPF = '@id test-konu\n@titel Test\n@tr Test\n@stufe B1\n@goethe 1 | Lesen\n@kurz kısa\n@erklaerung\nmetin\n@ende\n@teil a | A | bağlaç\n@teil b | B | bağlaç\n';
  const pruefe = satirlar => { fs.writeFileSync(dosya, KOPF + satirlar.join('\n') + '\n'); const r = cp.spawnSync('python3', ['-I', ROOT + '/quellen/grammatik/pruef_grammatik.py', dosya, ROOT], { encoding: 'utf8' }); return { kod: r.status, cikti: r.stdout + r.stderr }; };
  const iyi = [
    '@teil a',
    'ceviri | 2 | Hastayım. | Ich bin krank. | | - | açıklama | ',
    'text | 2 | Ich ___ (sein) krank, weil ich Fieber ___ (haben). | bin ; habe | | Hastayım. | açıklama | ',
    'eslestir | 1 | a ;; b ;; c | x ;; y ;; z | | - | açıklama | ',
    'kategori | 1 | Dativ oder Akkusativ? | Dativ: mit, bei ;; Akkusativ: für, ohne | | - | açıklama | ',
    'dinle | 2 | Ich bin krank. | Ich bin krank. | | Hastayım. | açıklama | ',
  ];
  let r0 = pruefe(iyi);
  eq(r0.kod, 0, 'denetim: geçerli dosya (' + r0.cikti.split('\n').filter(x => x.startsWith('HATA')).join(' / ') + ')');
  const hata = (satir, beklenen, m) => { const r = pruefe(['@teil b', satir]); eq(r.kod === 1 && r.cikti.includes(beklenen), true, 'denetim: ' + m + ' → ' + r.cikti.split('\n').filter(x => x.startsWith('HATA')).join(' / ')); };
  hata('text | 2 | Ich ___ krank. | bin ; habe | | - | a | ', "1 boşluk ama cevapta 2 parça", 'text boşluk ≠ parça');
  hata('eslestir | 1 | a ;; b ;; c | x ;; y | | - | a | ', 'sol 3, sağ 2', 'eslestir sol ≠ sağ');
  hata('eslestir | 1 | a ;; b | x ;; y | | - | a | ', '3–5 eş', 'eslestir 2 eş');
  hata('kategori | 1 | ? | Dativ: mit, bei, aus | | - | a | ', '2–3 grup', 'kategori tek grup');
  hata('kategori | 1 | ? | Dativ: mit, bei ;; Akkusativ: mit, für | | - | a | ', 'aynı öğe iki kez', 'kategori öğe tekrarı');
  hata('kategori | 1 | ? | Dativ: mit ;; Akkusativ: | | - | a | ', 'en az 1 öğesi', 'kategori boş grup');
  hata('ceviri | 2 | Hastayım. |  | | - | a | ', 'boş olamaz', 'ceviri boş cevap');
  hata('dinle | 2 | Ich bin krank. | Du bist krank. | | - | a | ', 'cevaplardan biri', 'dinle soru ≠ cevap');
  hata('ceviri | 2 | Hastayım. | Ich bin krank. | x | - | a | ', '5. alan boş', 'ceviri 5. alan dolu');
  const r1 = pruefe(['@teil yok', 'ceviri | 2 | Hastayım. | Ich bin krank. | | - | a | ']);
  eq(r1.kod === 1 && r1.cikti.includes('tanımsız'), true, 'denetim: tanımsız teil yeniden açılamaz');
  fs.rmSync(dir, { recursive: true, force: true });
}

// Gramer: B1 sprinti — açılış göçü, tanı testi, sprint sırası / kuralları, ana turda soru (S2 API; sahte DOM ile)
{
  const fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..');
  global.window = global.window || {};
  window.G = G;
  if (!window.GRAMMATIK) eval(fs.readFileSync(ROOT + '/daten/grammatik.js', 'utf8'));
  eval(fs.readFileSync(ROOT + '/js/gramer.js', 'utf8'));
  const Gr = window.Gramer, GR = window.GRAMMATIK, DAY = 86400000;
  const gunStr = t => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  // sahte DOM: kart elemanı (yalnız gramer.js'in kullandığı kadar)
  const inp = v => ({ value: v, readOnly: false, classList: { add() {} } });
  const mkEl = () => { const e = { innerHTML: '', inputs: [], tam: null, sonuc: { innerHTML: '' },
    querySelector(s) { return s === '#g-sonuc' ? e.sonuc : s === '.g-tam' ? e.tam : s === '.g-inp' ? (e.inputs[0] || e.tam) : null; },
    querySelectorAll(s) { return s === '.g-inp' ? (e.inputs.length ? e.inputs : e.tam ? [e.tam] : []) : []; }, contains: () => true }; return e; };
  const B = (g, ds) => ({ dataset: Object.assign({ g }, ds || {}), closest() { return this; } });
  const ENTER = { key: 'Enter', preventDefault() {}, target: { tagName: 'DIV' } };
  const temiz = s => (s || '').replace(/[.,!?;:]+$/, '');
  // doğru cevabı ekrana "yaz" ve kontrol et (klick: Gr.klick ya da Gr.turKlick)
  function dogruCevap(elm, klick) {
    const s = Gr._ic.ses(), u = s.set[s.i], q = s.q;
    elm.inputs = []; elm.tam = null;
    if (u.tur === 'luecke') { elm.inputs = u.cevap[0].split(' ; ').map(inp); return klick({ target: B('kontrol') }); }
    if (u.tur === 'umform' || u.tur === 'ceviri') { elm.tam = inp(u.cevap[0]); return klick({ target: B('kontrol') }); }
    if (u.tur === 'ordnen') {
      // parçalar birbirinin başı olabilir (ich / ich habe): geri izlemeli eşleme
      const hedef0 = u.cevap[0].replace(/[.!?]+$/, '').replace(/,/g, '').replace(/\s+/g, ' ').trim().toLowerCase();
      const ara = (hedef, secim) => { if (!hedef) return secim.length === q.parcalar.length ? secim : null;
        for (let k = 0; k < q.parcalar.length; k++) { const p = q.parcalar[k].replace(/,/g, '').toLowerCase(); if (secim.includes(k) || !(hedef === p || hedef.startsWith(p + ' '))) continue; const r = ara(hedef.slice(p.length).trim(), secim.concat(k)); if (r) return r; } return null; };
      q.secim = ara(hedef0, []) || []; return klick({ target: B('kontrol') });
    }
    if (u.tur === 'fehler') {
      if (!u.hata || u.hata === '-') return klick({ target: B('hata-yok') });
      const toks = u.soru.split(/(\s+)/), hw = u.hata.split(/\s+/).map(temiz), i = toks.findIndex(t => /\S/.test(t) && hw.includes(temiz(t)));
      klick({ target: B('tok', { i: String(i) }) });
      if (Gr._ic.ses().q.adim === 2) { elm.tam = inp(u.cevap[0]); klick({ target: B('kontrol') }); }
    }
  }
  let saat = new Date(2026, 9, 28, 10).getTime();
  const t0 = saat, logs = [], later = [], hm = {};
  const kartEl = mkEl();
  const D = { sprint: { hedef: '2026-11-09', son_yeni: '2026-11-05', acik: true }, gram: { konu: {
    'tuerkisch-fallen': { karte: null, teil: {}, gesehen: {}, lern: null, acildi: saat - 10 * DAY },
    perfekt: { karte: null, teil: {}, gesehen: {}, lern: null, acildi: saat - 3600000 },
    adjektiv: { karte: { reps: 1, lapses: 0, S: 2.3, D: 2.1, last: saat - 10 * DAY, due: saat - 9 * DAY, lastG: 3 }, teil: {}, gesehen: {}, lern: null, acildi: saat - 10 * DAY } }, ghost: {} } };
  Gr.init({ S: () => D, G, FSRS, now: () => saat, tag: gunStr, ret: () => 0.85, soruSayisi: () => 0, logEintrag: x => logs.push(x), save() {}, heuteM: m => (hm[m] = hm[m] || { n: 0 }),
    xpEkle() {}, sayac() {}, toast() {}, esc: s => String(s), deHTML: s => String(s), kart: () => kartEl, durum() {}, later: f => later.push(f), fx() {}, odakla: () => false, sprich() {} });
  const runLater = () => { while (later.length) later.shift()(); };
  // göç: kartsız, bir günden eski açılış kapanır (vadeli değil); bugün açılmış kartsız konu açık kalır ama vadeli değil
  eq(Gr.acik('tuerkisch-fallen') || Gr.vadeli('tuerkisch-fallen'), false, 'göç: tuerkisch-fallen kapandı, vadeli değil');
  eq(D.gram.konu['tuerkisch-fallen'].yarim, 1, 'göç: yarım işareti');
  eq(Gr.acik('perfekt') && !Gr.vadeli('perfekt'), true, 'kartsız bugünkü açılış: açık ama vadeli değil');
  eq(Gr.sprintDurum().vadeli.join(','), 'adjektiv', 'sprintDurum.vadeli yalnız kartlı vadeli konu');
  eq(Gr._ic.konuDurum('tuerkisch-fallen'), 'denenmedi', 'göçten sonra denenmedi');
  D.gram.konu.perfekt.acildi = 0;
  // sıra (S6)
  const sd0 = Gr.sprintDurum();
  eq(sd0.konular.slice(0, 4).map(k => k.id).join(','), 'verbstellung,satzklammer-tekamolo,nebensatz-satzbau,weil-dass', 'sprint sırası başı');
  eq(sd0.konular.length, Object.keys(GR).length, 'sprint sırası: bütün konular');
  eq(sd0.konular.every((k, i) => k.oncelik === i + 1 && k.ad && ['denenmedi', 'zayif', 'ogreniliyor', 'biliyor'].includes(k.durum)), true, 'konular: oncelik / ad / durum');
  const sira = Gr._ic.sprintSira(), sp = Gr.SPRINT_SIRA.filter(id => GR[id]);
  eq(sira.slice(0, sp.length).join(','), sp.join(','), 'yalnız var olan sprint konuları, sabit sırada');
  eq(sd0.tani.bitti === false && sd0.tani.yapilan === 0 && sd0.tani.toplam >= 40, true, 'tanı başlamadı');
  eq(sd0.bugunYeni, null, 'tanı yokken yeni konu yok');
  eq(sd0.bugunYapildi, false, 'blok yapılmadı');
  // tanı sorusu: yazarak, seçeneksiz, z2–3
  const q1 = Gr._ic.taniSoru();
  eq(q1.konu === 'verbstellung' && q1.sira === 1 && q1.u.z === 2 && ['luecke', 'umform', 'ceviri', 'ordnen'].includes(q1.u.tur) && !q1.u.opt, true, 'tanı: ilk soru z2 yazarak');
  // tanı oturumu (sahte DOM): verbstellung ikisi doğru → biliyor; satzklammer bilmiyorum → zayif; nebensatz doğru + bilmiyorum → zayif; kalanlar bilmiyorum
  Gr.blokBaslat();
  eq(Gr._ic.ses().ekran === 'tani-giris' && kartEl.innerHTML.includes('Gramer testi'), true, 'blok: tanı bitmedi → test girişi');
  Gr.klick({ target: B('tani-basla') });
  let n = 0, tusEngel = true;
  while (Gr._ic.ses() && Gr._ic.ses().ekran === 'ueb' && n < 60) {
    const s = Gr._ic.ses(), id = s.id;
    const dogru = id === 'verbstellung' || (id === 'nebensatz-satzbau' && s.taniSira === 1);
    if (dogru) dogruCevap(kartEl, Gr.klick); else Gr.klick({ target: B('bilmiyorum') });
    eq(Gr._ic.ses().q.done, true, 'tanı: cevaplandı ' + id + ' ' + s.set[0].tur);
    if (Gr.tus({ key: '3', target: { tagName: 'DIV' } })) tusEngel = false;
    Gr.tus(ENTER); n++;
  }
  eq(tusEngel, true, 'tanı: 1/2/3 ile itiraz yok');
  eq(Gr._ic.ses().ekran, 'tani-son', 'tanı: oturum sonu ekranı');
  eq(n >= 25 && n <= 26, true, 'tanı: oturum ~25 madde (' + n + ')');
  const tl = logs.filter(x => /^g:[a-z0-9-]+:tani:\d+$/.test(x.id));
  eq(tl.length, n, 'tanı: madde başına log g:<konu>:tani:<n>');
  eq(tl[0].notiz.startsWith('tanı:1 | tür:') && tl[1].notiz.startsWith('tanı:2 | '), true, 'tanı: notiz tanı:<sıra> önde');
  eq(tl.filter(x => x.id.startsWith('g:verbstellung:')).every(x => x.ergebnis === 'richtig'), true, 'tanı: doğru cevap richtig (' + tl.filter(x => x.id.startsWith('g:verbstellung:')).map(x => x.ergebnis + '/' + x.notiz).join(' ; ') + ')');
  eq(tl.find(x => x.id.startsWith('g:satzklammer-tekamolo:')).notiz.includes('bilmiyorum'), true, 'tanı: bilmiyorum loglandı');
  const son = logs.filter(x => x.id === 'g:tani').pop();
  eq(!!son && son.ergebnis === 'ara' && /^puan:\d+\/\d+ \| konu:\d+\/\d+ \| biliyor:verbstellung \| zayif:satzklammer-tekamolo,nebensatz-satzbau,/.test(son.notiz), true, 'tanı: oturum sonu g:tani (' + (son && son.notiz) + ')');
  const vb = D.gram.konu.verbstellung;
  eq(Gr.acik('verbstellung') && vb.karte.S <= 5 && vb.karte.due - saat >= 4 * DAY && vb.karte.due - saat <= 5 * DAY && !Gr.vadeli('verbstellung'), true, 'biliyor: açıldı, kısa vade (4–5 gün, S ≤ 5)');
  eq(Gr._ic.konuDurum('verbstellung'), 'biliyor', 'biliyor durumu');
  eq(Gr.acik('satzklammer-tekamolo'), false, 'zayif: açılmadı');
  eq(Gr._ic.konuDurum('satzklammer-tekamolo'), 'zayif', 'zayif durumu');
  eq(Object.keys(D.gram.ghost).some(k => k.startsWith('satzklammer-tekamolo:') || k.startsWith('nebensatz-satzbau:')), false, 'kapalı konuya hayalet açılmaz (açılınca)');
  eq(D.gram.tani.konu['nebensatz-satzbau'].yanlis.length, 1, 'zayif: yanlış teil kaydı');
  eq(Object.keys(D.gram.ghost).some(k => k.startsWith('adjektiv:')) || !tl.some(x => x.id.startsWith('g:adjektiv:')), true, 'açık konunun testte yanlış teil\'i hayalet');
  const sd1 = Gr.sprintDurum();
  eq(sd1.bugunYapildi && sd1.tani.yapilan > 0 && !sd1.tani.bitti, true, 'tanı oturumu bitti → bugunYapildi');
  eq(sd1.bugunYeni, 'satzklammer-tekamolo', 'tanı sürerken: sırada ilk zayıf konu');
  // tanının kalanı (DOM'suz): hepsi yanlış
  let guv = 0; for (let q; (q = Gr._ic.taniSoru()) && guv < 200; guv++) Gr._ic.taniCevap(q.konu, q.u, 'falsch', false, saat);
  eq(Gr._ic.taniDurum().bitti, true, 'tanı bitti');
  // günün bloğu: vadeli yok → bugünün yeni konusu (tanıtım + giriş)
  D.gram.konu.adjektiv.karte.due = saat + 3 * DAY;
  Gr.blokBaslat();
  eq(Gr._ic.ses().ekran === 'tanit' && Gr._ic.ses().id === 'satzklammer-tekamolo', true, 'blok: yeni konu tanıtımı');
  eq(logs.some(x => x.id === 'g:satzklammer-tekamolo' && x.ergebnis === 'neu'), true, 'blok: tanıtım logu');
  eq(Gr.sprintDurum().bugunYeni, 'satzklammer-tekamolo', 'bugunYeni: bugün açılan');
  eq(Gr._ic.ekYeni(), 'nebensatz-satzbau', 'isteğe bağlı +1: sıradaki zayıf');
  Gr._ic.yeniAc('nebensatz-satzbau');
  eq(Gr._ic.ekYeni() === null && Gr._ic.bugunAcilan().length === 2, true, 'sprint: günde en çok 2');
  eq(Gr._ic.bugunAcilan().includes('verbstellung'), false, 'testten açılan bugün sayılmaz');
  // son_yeni / hedef
  const s0 = saat;
  saat = new Date(2026, 10, 6, 10).getTime(); eq(Gr.sprintDurum().bugunYeni, null, 'son_yeni sonrası yeni konu yok');
  saat = new Date(2026, 10, 10, 10).getTime(); eq(Gr.sprintDurum().bugunYeni !== null, true, 'sprint bitti: normal kural');
  saat = s0;
  // sprint vadesi: hedefe kalan sürenin ~%40'ı
  eq(Gr._ic.sprintVade({ due: saat + 30 * DAY }, saat).due, saat + 5 * DAY, 'sprintVade: 12 gün kala ≤ 5 gün');
  D.sprint.acik = false; eq(Gr._ic.sprintVade({ due: saat + 30 * DAY }, saat).due, saat + 30 * DAY, 'sprint kapalı: sınır yok'); D.sprint.acik = true;
  // ana turda soru (S2): 5 gün sonra verbstellung ve adjektiv vadeli
  saat = t0 + 5 * DAY + 3600000;
  // 15.11: tanıda biliyor (verbstellung), tuerkisch-fallen ve TeKaMoLo turda yalnız hayalet; vergleich (açık, vadeli) normal aday
  D.gram.konu.vergleich = { karte: { reps: 1, lapses: 0, S: 2.3, D: 5, last: saat - 4 * DAY, due: saat - DAY, lastG: 3 }, teil: {}, gesehen: {}, lern: null, acildi: saat - 6 * DAY, kaynak: 'el' };
  D.gram.konu['tuerkisch-fallen'] = { karte: { reps: 1, lapses: 0, S: 2.3, D: 5, last: saat - 9 * DAY, due: saat - 5 * DAY, lastG: 3 }, teil: {}, gesehen: {}, lern: null, acildi: saat - 9 * DAY, kaynak: 'el' };
  const kartOnce = JSON.stringify([D.gram.konu.verbstellung.karte, D.gram.konu.adjektiv.karte, D.gram.konu.vergleich.karte]);
  eq(Gr.vadeli('verbstellung') && Gr.vadeli('tuerkisch-fallen'), true, 'biliyor / tuerkisch-fallen vadeli');
  eq(Gr._ic.yalnizHayalet('verbstellung') && Gr._ic.yalnizHayalet('tuerkisch-fallen') && Gr._ic.yalnizHayalet('satzklammer-tekamolo') && !Gr._ic.yalnizHayalet('adjektiv'), true, 'yalnız hayalet konular');
  const vs = Gr.vadeliSirali(saat);
  eq(vs[vs.length - 1] === 'tuerkisch-fallen' && vs.indexOf('verbstellung') > vs.indexOf('adjektiv') && vs.indexOf('verbstellung') > vs.indexOf('vergleich'), true, 'vadeliSirali: tuerkisch-fallen en sonda, biliyor sonra', vs);
  eq(Gr.sprintDurum(saat).vadeli.join(','), vs.join(','), 'sprintDurum.vadeli = vadeliSirali');
  const ts1 = Gr.turSorusu(saat, []);
  eq(!!ts1 && ['vergleich', 'adjektiv'].includes(ts1.konu) && ['luecke', 'umform', 'ceviri', 'ordnen', 'fehler'].includes(ts1.tur) && !GR[ts1.konu].uebungen.find(u => u.n === ts1.n).opt, true, 'turSorusu: vadeli konudan yazarak soru (biliyor / tuerkisch-fallen değil)');
  eq(Gr.turSorusu(saat, []), ts1, 'turSorusu: aynı soru (önbellek)');
  const ts2 = Gr.turSorusu(saat, [ts1.konu]);
  eq(!!ts2 && ts2.konu !== ts1.konu && ['vergleich', 'adjektiv'].includes(ts2.konu), true, 'turSorusu: haric konu atlanır');
  eq(Gr.turSorusu(saat, ['vergleich', 'adjektiv']), null, 'turSorusu: aday yok → null (biliyor / tuerkisch-fallen yalnız hayalet)');
  eq(Gr.turSorusu(t0, []), null, 'turSorusu: vadeli yokken null');
  // turRender: gramer bölümündeki oturum korunur; doğru → bitti richtig, log tur:akis, konu kartı değişmez
  const bolumOnce = Gr._ic.ses(), turEl = mkEl(), sonuclar = [];
  eq(Gr.turKlick({ target: B('kontrol') }), false, 'turKlick: tur yokken false');
  eq(Gr.turRender(turEl, ts1, r => sonuclar.push(r)), true, 'turRender çizdi');
  eq(turEl.innerHTML.length > 0 && kartEl.innerHTML.includes('satzklammer') === kartEl.innerHTML.includes('satzklammer'), true, 'turRender verilen elemana');
  const turU = Gr._ic.ses().set[0], teilOnce = ((D.gram.konu[ts1.konu].teil[turU.teil] || {}).d || 0);
  dogruCevap(turEl, Gr.turKlick); runLater();
  eq(sonuclar.length === 1 && sonuclar[0].urteil === 'richtig', true, 'tur: doğru → bitti richtig (' + JSON.stringify(sonuclar) + ')');
  const tlog = logs[logs.length - 1];
  eq(tlog.modus === 'gram' && tlog.id === `g:${ts1.konu}:${ts1.n}` && tlog.notiz.startsWith('tur:akis | tür:'), true, 'tur: log g:<konu>:<n>, notiz tur:akis');
  eq(JSON.stringify([D.gram.konu.verbstellung.karte, D.gram.konu.adjektiv.karte, D.gram.konu.vergleich.karte]), kartOnce, 'tur: konu kartı değişmez');
  eq(D.gram.konu[ts1.konu].teil[turU.teil].d, teilOnce + 1, 'tur: teil istatistiği');
  // 12.11: turda doğru → konu turlardan 2 gün çekilir (konu kartı vadeli kalsa da); yanlışta sıfırlanır
  { const v = D.gram.konu[ts1.konu].turV; eq(!!v && v.ok === 1 && v.due >= saat + 2 * 86400000 - 60000, true, 'tur: doğru → turV 2 gün', v); }
  eq(Gr.turSorusu(saat + 3600000, [], ).konu !== ts1.konu || !!Gr.turSorusu(saat + 3600000, []).ghost, true, 'tur: doğru cevaplanan konu turda hemen yine gelmez');
  eq(Gr._ic.ses(), bolumOnce, 'tur: bölüm oturumu geri geldi');
  eq(Gr.turKlick({ target: B('kontrol') }) || Gr.turTus(ENTER), false, 'tur bitti: olay tüketilmez');
  // yanlış → hayalet, bitti falsch
  const ts3 = Gr.turSorusu(saat, []);
  Gr.turRender(turEl, ts3, r => sonuclar.push(r));
  const u3 = Gr._ic.ses().set[0];
  eq(Gr.turKlick({ target: B('bilmiyorum') }), true, 'turKlick: bilmiyorum tüketildi');
  eq(Gr.turTus(ENTER), true, 'turTus: Enter (Devam) tüketildi');
  eq(sonuclar.length === 2 && sonuclar[1].urteil === 'falsch', true, 'tur: bilmiyorum → falsch');
  eq(!!D.gram.ghost[ts3.konu + ':' + u3.teil], true, 'tur: yanlış teil hayalet');
  eq(logs[logs.length - 1].notiz.includes('bilmiyorum'), true, 'tur: bilmiyorum loglandı');
}

// Gramer 15.11 (D9 + sabah E9/E13): B2 sırası gerçek B2'den kendiliğinden açılır (birikmeden bağımsız, 3 günde bir), turda yalnız hayalet konular,
// hayalet payı ≤ 1/3, aynı konunun hayaleti günde ≤ 1, tuerkisch-fallen / TeKaMoLo haftada ≤ 2 (yanlışta sıfırlanmaz), giriş setsiz konu z1 + kural özeti
{
  const Gr = window.Gramer, GR = window.GRAMMATIK, DAY = 86400000;
  const gunStr = t => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  let saat = new Date(2026, 10, 15, 10).getTime();
  const logs = [];
  const inp = v => ({ value: v, readOnly: false, classList: { add() {} } });
  const mkEl = () => { const e = { innerHTML: '', inputs: [], tam: null, sonuc: { innerHTML: '' },
    querySelector(s) { return s === '#g-sonuc' ? e.sonuc : s === '.g-tam' ? e.tam : s === '.g-inp' ? (e.inputs[0] || e.tam) : null; },
    querySelectorAll(s) { return s === '.g-inp' ? (e.inputs.length ? e.inputs : e.tam ? [e.tam] : []) : []; }, contains: () => true }; return e; };
  const B = (g, ds) => ({ dataset: Object.assign({ g }, ds || {}), closest() { return this; } });
  const ENTER = { key: 'Enter', preventDefault() {}, target: { tagName: 'DIV' } };
  const kart = mkEl(), turEl = mkEl();
  const K = (S, due, extra) => Object.assign({ karte: { reps: 2, lapses: 0, S, D: 5, last: due - 3 * DAY, due, lastG: 3 }, teil: {}, gesehen: {}, lern: null, acildi: saat - 20 * DAY, kaynak: 'el' }, extra || {});
  // 20.11: bu blok B2 seviyesini sınar (varsayılan B1'de B2 konuları kapalı; B1 bloğu aşağıda)
  const D = { einst: { gramSeviye: 'B2' }, sprint: { hedef: '2026-11-09', son_yeni: '2026-11-05', acik: false }, log: [], gram: { konu: {
    adjektiv: K(5, saat - 2 * DAY), vergleich: K(2, saat - 2 * DAY), 'tuerkisch-fallen': K(2.3, saat - 10 * DAY, { kaynak: 'tani' }),
    'satzklammer-tekamolo': K(1.3, saat - 9 * DAY, { kaynak: 'sprint', acildi: saat - 14 * DAY }), reflexiv: K(2.3, saat - 8 * DAY, { kaynak: 'tani' }),
    partizipialattribut: K(5, saat - 2 * DAY) },
    ghost: {}, tani: { konu: { 'nominal-verbal': { s: 'zayif', a: [] }, zweiteilig: { s: 'biliyor', a: [] }, relativ: { s: 'biliyor', a: [] }, reflexiv: { s: 'biliyor', a: [] }, 'tuerkisch-fallen': { s: 'biliyor', a: [] } }, oturum: 1 } } };
  const later = [];
  const api = { S: () => D, G, FSRS, now: () => saat, tag: gunStr, ret: () => 0.9, soruSayisi: () => 0, logEintrag: x => { logs.push(x); D.log.push(Object.assign({ zeit: gunStr(saat) }, x)); }, save() {},
    heuteM: () => ({ n: 0 }), xpEkle() {}, sayac() {}, toast() {}, esc: s => String(s), deHTML: s => String(s), kart: () => kart, durum() {}, later: f => later.push(f), fx() {}, odakla: () => false, sprich() {},
    birikme: () => true, otoMs: () => 0 };
  Gr.init(api);
  eq(Gr.B2_SIRA.slice(0, 6).join(','), 'nominal-verbal,konnektoren-b2,zweiteilig,passiversatz,partizipialattribut,konjunktiv1', 'B2 sırası: gerçek B2 önce');
  eq(Gr.B2_SIRA.includes('adjektiv'), false, 'B2 sırası: A2–B1 adjektiv yok');
  eq(Gr._ic.b2Sira().slice(0, 3).join(','), 'nominal-verbal,konnektoren-b2,passiversatz', 'B2 sırası: zayıf / denenmemiş öne (sıra korunur), biliyor (zweiteilig) arkaya');
  eq(Gr._ic.b2Sira().indexOf('zweiteilig') > Gr._ic.b2Sira().indexOf('praep-verben'), true, 'B2 sırası: tanıda biliyor en arkada');
  eq(Gr._ic.b2Sira().every(id => GR[id]), true, 'B2 sırası: yalnız dosyası olan konular');
  // birikme var (api.birikme true) ama yeni konu açılır: tur sorusu istenince
  const ts = Gr.turSorusu(saat, []);
  eq(Gr.acik('nominal-verbal') && D.gram.konu['nominal-verbal'].kaynak === 'oto', true, 'oto: birikmeye rağmen nominal-verbal açıldı');
  eq(logs.some(x => x.id === 'g:nominal-verbal' && x.frage === 'oto' && x.ergebnis === 'acildi'), true, 'oto: açılış logu frage:oto ergebnis:acildi');
  eq(ts && ts.konu, 'nominal-verbal', 'tur: yeni açılan B2 konusu önce');
  const tu = ts && GR['nominal-verbal'].uebungen.find(u => u.n === ts.n);
  eq(!!tu && tu.z === 1 && ['luecke', 'wahl', 'umform', 'ceviri', 'ordnen', 'fehler'].includes(tu.tur), true, 'tur: giriş seti yapılmamış konuda z1 (seçmeli olabilir)', tu && { z: tu.z, tur: tu.tur });
  { const ks = D.gram.konu['nominal-verbal'], v0 = ks.turV; ks.turV = { ok: 2, due: 0, t: saat };
    const zz = new Set(); for (let i = 0; i < 20; i++) { const u = Gr._ic.turUebung('nominal-verbal', null, null, { giris: true }); zz.add(u.z + (u.opt ? 'o' : '')); }
    eq([...zz].join(','), '2', 'tur: giriş setsiz konu turda 2 doğrudan sonra z2 yazarak', [...zz]); ks.turV = v0; }
  eq(Gr._ic.girisYok('nominal-verbal') && !Gr._ic.girisYok('adjektiv'), true, 'girisYok: kartsız oto konu');
  // kural özeti: giriş setsiz konunun tur sorusunda üstte @kurz (ilk cümleler), hayalette / kartlı konuda yok
  Gr.turRender(turEl, ts, () => {});
  // 4.12: kural özeti düğmeyle açılır (açılırsa ipucu); turda başlıkta bölüm adı yok
  eq(/g-tur-kural/.test(turEl.innerHTML) && /data-g="kural-ac"/.test(turEl.innerHTML) && !turEl.innerHTML.includes(Gr._ic.kurzOzet(GR['nominal-verbal'].kopf.kurz)[0]), true, '4.12 tur: kural özeti kapalı, düğme var');
  { const teilAd = ((GR['nominal-verbal'].teile || {})[(GR['nominal-verbal'].uebungen.find(x => x.n === ts.n) || {}).teil] || {}).name;
    eq(!teilAd || !turEl.innerHTML.includes(teilAd), true, '4.12 tur: başlıkta bölüm adı yok', teilAd); }
  Gr.turKlick({ target: B('kural-ac') });
  eq(turEl.innerHTML.includes(Gr._ic.kurzOzet(GR['nominal-verbal'].kopf.kurz)[0]), true, 'tur: "Kuralı göster" ile giriş setsiz konuda kural özeti');
  Gr.turKlick({ target: B('bilmiyorum') }); Gr.turTus(ENTER); while (later.length) later.shift()();
  { const [a, b] = Gr._ic.kurzOzet(GR.passiv.kopf.kurz); eq(a.length <= 150 && a.length > 40 && (a + ' ' + b).replace(/\s+/g, ' ').length >= GR.passiv.kopf.kurz.replace(/\s+/g, ' ').length - 2, true, 'kurzOzet: kısa baş + devamı (kayıpsız)', [a, b]); }
  eq(Gr._ic.kurzOzet('Kısa kural.')[1], '', 'kurzOzet: kısa kural bölünmez');
  eq(Gr.sprintDurum(saat).bugunYeni, 'nominal-verbal', 'bugunYeni: giriş seti bekleyen oto konu (birikmeden bağımsız)');
  eq(JSON.stringify(Gr.gunOnerisi(saat) && [Gr.gunOnerisi(saat).id, Gr.gunOnerisi(saat).is]), '["nominal-verbal","giris"]', 'gunOnerisi: giriş bekleyen konu');
  eq(Gr.gunOnerisi(saat, { girisHaric: true }) && Gr.gunOnerisi(saat, { girisHaric: true }).is !== 'giris', true, 'gunOnerisi girisHaric: giriş önerilmez');
  // aynı gün / 2 gün sonra yeni açılış yok; 3. gün sıradaki
  Gr._ic.otoAc(saat + 3600000); saat += 2 * DAY; Gr._ic.otoAc(saat);
  eq(Gr.acik('konnektoren-b2'), false, 'oto: 3 gün dolmadan yeni açılış yok');
  // kartsız oto konu göçte kapanmaz (eskiden 1 günden eski kartsız açılış kapanıyordu)
  Gr.init(Object.assign({}, api, { S: () => JSON.parse(JSON.stringify(D)) })); Gr.yenile();
  eq(Gr.acik('nominal-verbal'), true, 'göç: kartsız oto konu açık kalır');
  Gr.init(api);
  saat += DAY; Gr._ic.otoAc(saat);
  eq(Gr.acik('konnektoren-b2') && D.gram.konu['konnektoren-b2'].kaynak === 'oto', true, 'oto: 3 gün sonra sıradaki (konnektoren-b2)');
  // eski açılmış ama giriş seti yapılmamış konu da görünür (yalnız en yeni değil)
  eq(Gr.girisBekleyen(saat).map(x => x.id).join(','), 'konnektoren-b2,nominal-verbal', 'girisBekleyen: bütün giriş setsiz konular, en yeni önce');
  eq((Gr.gunOnerisi(saat).bekleyen || []).length, 2, 'gunOnerisi: bekleyen listesi');
  // zweiteilig tanıda biliyor → atlanır; passiversatz; sonra partizipialattribut zaten açık → odak (açılmaz, turda öncelik, bölümde Boylu boyuna)
  saat += 3 * DAY; Gr._ic.otoAc(saat);
  eq(!Gr.acik('zweiteilig') && Gr.acik('passiversatz'), true, 'oto: biliyor atlanır, passiversatz açılır');
  saat += 3 * DAY; Gr._ic.otoAc(saat);
  eq(!!D.gram.konu.partizipialattribut.odak && D.gram.konu.partizipialattribut.kaynak === 'el', true, 'oto: açık partizipialattribut odak olur');
  eq(logs.some(x => x.id === 'g:partizipialattribut' && x.ergebnis === 'odak'), true, 'oto: odak logu');
  saat += 3 * DAY; Gr._ic.otoAc(saat);
  eq(Gr.acik('konjunktiv1'), true, 'oto: sonra konjunktiv1');
  // giriş seti yapılınca (kart) konu bekleyenden çıkar
  D.gram.konu['nominal-verbal'].karte = { reps: 1, lapses: 0, S: 2.3, D: 5, last: saat, due: saat + DAY, lastG: 3 };
  eq(Gr.girisBekleyen(saat).map(x => x.id).includes('nominal-verbal') || Gr._ic.girisYok('nominal-verbal'), false, 'giriş seti yapılan konu bekleyende değil');
  // sprint açıkken ya da gramere hiç başlanmamışsa kendiliğinden açılış yok
  { const D2 = { sprint: { hedef: '2026-12-30', son_yeni: '2026-12-20', acik: true }, gram: { konu: { adjektiv: K(5, saat) }, ghost: {} }, log: [] };
    Gr.init(Object.assign({}, api, { S: () => D2 })); eq(Gr._ic.otoAc(saat), null, 'oto: sprintte yok');
    const D3 = { gram: { konu: {}, ghost: {} }, log: [] }; Gr.init(Object.assign({}, api, { S: () => D3 })); eq(Gr._ic.otoAc(saat) === null && !Object.keys(D3.gram.konu).some(id => D3.gram.konu[id].acildi), true, 'oto: boş kayıtta yok'); }
  Gr.init(api);
  // turda yalnız hayalet: tanıda biliyor (reflexiv), tuerkisch-fallen, TeKaMoLo normal soru olarak gelmez
  const gorulen = new Set();
  for (let i = 0; i < 60; i++) { const q = Gr.turSorusu(saat + i * 11 * 60000, []); if (q && !q.ghost) gorulen.add(q.konu); }
  eq(['reflexiv', 'tuerkisch-fallen', 'satzklammer-tekamolo'].some(id => gorulen.has(id)), false, 'tur: biliyor / tuerkisch-fallen / TeKaMoLo normal soru değil', [...gorulen]);
  // hayalet payı ≤ 1/3: son tur gramer soruları hayaletsizken hayalet gelir; son 8'de 3 hayalet varken gelmez
  const turSatir = (ghost, n) => { for (let i = 0; i < n; i++) D.log.push({ modus: 'gram', id: 'g:x:1', notiz: `tur:akis | tür:luecke | z:2${ghost ? ' | ghost:1' : ''} | sek:5` }); };
  turSatir(false, 8);
  eq(Gr._ic.hayaletIzin(), true, 'hayalet payı: 0/8 → izin');
  const tfKod = GR['tuerkisch-fallen'].uebungen.find(u => u.tur === 'ceviri').teil, tfKey = 'tuerkisch-fallen:' + tfKod;
  D.gram.ghost[tfKey] = { adim: 2, due: saat - 60000, q: 0, son: 0, dogru: 0, deneme: 0 };
  const hq = Gr.turSorusu(saat + 999 * 60000, []);
  eq(!!hq && hq.konu === 'tuerkisch-fallen' && !!hq.ghost, true, 'tur: tuerkisch-fallen hayaleti gelir', hq);
  // yanlış: TUR_HAYALET konusunda sayaç sıfırlanmaz (adım ≥ 2, doğru sayısı kalır), ertesi gün; turda hayT yazılır
  D.gram.ghost[tfKey].dogru = 1;
  Gr.turRender(turEl, hq, () => {}); Gr.turKlick({ target: B('bilmiyorum') }); Gr.turTus(ENTER); while (later.length) later.shift()();
  { const h = D.gram.ghost[tfKey]; eq(!!h && h.dogru === 1 && h.adim === 2 && h.deneme === 1 && h.due >= saat + DAY - 60000, true, 'tuerkisch-fallen hayaleti: yanlışta sıfırlanmaz, ertesi gün', h); }
  eq((D.gram.konu['tuerkisch-fallen'].hayT || []).length, 1, 'tur hayaleti: hayT yazıldı');
  // aynı konunun hayaleti turda günde ≤ 1
  D.gram.ghost[tfKey].due = saat - 60000;
  eq(Gr._ic.turHayaletUygun('tuerkisch-fallen', saat + 2 * 3600000), false, 'aynı konu hayaleti günde ≤ 1');
  eq(Gr._ic.turHayaletUygun('tuerkisch-fallen', saat + DAY), true, 'ertesi gün yine olabilir (haftada 1 kez sorulmuş)');
  // tuerkisch-fallen / TeKaMoLo haftada ≤ 2
  D.gram.konu['tuerkisch-fallen'].hayT.push(saat + DAY);
  eq(Gr._ic.turHayaletUygun('tuerkisch-fallen', saat + 3 * DAY), false, 'tuerkisch-fallen hayaleti haftada ≤ 2');
  eq(Gr._ic.turHayaletUygun('tuerkisch-fallen', saat + 8 * DAY + 3600000), true, 'bir hafta sonra yine');
  D.gram.konu.vergleich.hayT = [saat - 3 * DAY, saat - 2 * DAY, saat - DAY];
  eq(Gr._ic.turHayaletUygun('vergleich', saat + 3600000), true, 'diğer konularda haftalık sınır yok (yalnız günde 1)');
  // payı dolu: son 8 tur sorusunda 3 hayalet → bu soru hayalet olmaz
  D.gram.konu['tuerkisch-fallen'].hayT = [];
  turSatir(false, 5); turSatir(true, 3);
  eq(Gr._ic.hayaletIzin(), false, 'hayalet payı: 3/8 → izin yok');
  const hq3 = Gr.turSorusu(saat + 5 * DAY, []);
  eq(!hq3 || !hq3.ghost, true, 'hayalet payı doluyken hayalet gelmez', hq3);
  // önceki tur sorusu hayaletse ve normal aday varsa önce normal (hayalet art arda en çok 1)
  turSatir(false, 8); D.log.push({ modus: 'gram', id: 'g:x:1', notiz: 'tur:akis | tür:luecke | z:2 | ghost:1 | sek:5' });
  const hq2 = Gr.turSorusu(saat + 5 * DAY + 3600000, []);
  eq(!!hq2 && !hq2.ghost, true, 'tur: hayaletten sonra normal soru', hq2);
  // hata bul ≤ 1/3: son 5 tur sorusunda 2 fehler → bu soru fehler olamaz
  ['fehler', 'luecke', 'fehler', 'ceviri', 'luecke'].forEach(t => D.log.push({ modus: 'gram', id: 'g:x:1', notiz: `tur:akis | tür:${t} | z:2 | sek:5` }));
  eq(Gr._ic.fehlerTurIzin(), false, 'fehler: 2/5 → izin yok');
  let fh = 0; for (let i = 0; i < 80; i++) { const q = Gr.turSorusu(saat + (2000 + i * 11) * 60000, []); if (q && q.tur === 'fehler') fh++; }
  eq(fh, 0, 'fehler: kota doluyken hata bul gelmez');
  ['luecke', 'ceviri', 'luecke', 'umform', 'luecke'].forEach(t => D.log.push({ modus: 'gram', id: 'g:x:1', notiz: `tur:akis | tür:${t} | z:2 | sek:5` }));
  eq(Gr._ic.fehlerTurIzin(), true, 'fehler: 0/5 → izin var');
  // boş yuva: turV'ye göre hazır konu yokken son 7 günde açılan B2 konusu (günde ≤ 2)
  Object.keys(D.gram.konu).forEach(id => { const k = D.gram.konu[id]; k.turV = { ok: 1, due: saat + 30 * DAY, t: saat }; if (k.karte) k.karte.due = saat + 30 * DAY; });
  D.gram.ghost = {};
  const ekq = Gr.turSorusu(saat + 3600000, []);
  eq(!!ekq && ekq.ek && ekq.konu === 'konjunktiv1', true, 'boş yuva: yeni açılan B2 konusu (turV beklemeden)', ekq);
  // Gramer bölümü listesi: tuerkisch-fallen / TeKaMoLo tekrar listesinin sonunda
  Object.keys(D.gram.konu).forEach(id => { const k = D.gram.konu[id]; if (k.karte) k.karte.due = saat - DAY; });
  const vs = Gr.vadeliSirali(saat);
  eq(vs.slice(-2).sort().join(','), 'satzklammer-tekamolo,tuerkisch-fallen', 'vadeliSirali: tuerkisch-fallen / TeKaMoLo en sonda', vs);
  eq(vs[0], 'partizipialattribut', 'vadeliSirali: odak konu önce', vs);
  // ilk grup gün gün döner (Bugün'deki kart sabit aynı konu olmasın); odak bitince
  D.gram.konu.partizipialattribut.odak = saat - 8 * DAY;
  const ilk = new Set(); for (let d = 0; d < 4; d++) ilk.add(Gr.vadeliSirali(saat + d * DAY)[0]);
  eq(ilk.size > 1, true, 'vadeliSirali: ilk konu gün gün değişir', [...ilk]);
}

// Gramer 20.11 (Tuna: "daha B1.2'yi bitirmedim, niye B2 gramer var"): varsayılan seviye B1 — B2 konuları (açılmış olsa da) turda / hayalette /
// Bugün'de / tekrar listesinde yok, kendiliğinden açılış B1.2 sırasıyla; seviye B2 yapılınca kaldığı yerden
{
  const Gr = window.Gramer, GR = window.GRAMMATIK, DAY = 86400000;
  const gunStr = t => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  let saat = new Date(2026, 10, 20, 10).getTime();
  const logs = [];
  const K = (S, due, extra) => Object.assign({ karte: { reps: 2, lapses: 0, S, D: 5, last: due - 3 * DAY, due, lastG: 3 }, teil: {}, gesehen: {}, lern: null, acildi: saat - 20 * DAY, kaynak: 'el' }, extra || {});
  const oto = (gunOnce, extra) => Object.assign({ karte: null, teil: {}, gesehen: {}, lern: null, acildi: saat - gunOnce * DAY, kaynak: 'oto', turV: { ok: 0, due: 0 } }, extra || {});
  // Tuna'nın durumu: nominal-verbal (15.11) ve konnektoren-b2 (18.11) B2 sırasından açılmış; vergleich / adjektiv B1 açık
  const D = { sprint: { hedef: '2026-11-09', son_yeni: '2026-11-05', acik: false }, log: [], einst: {}, gram: { konu: {
    adjektiv: K(5, saat - 2 * DAY), vergleich: K(2, saat - 2 * DAY), 'nominal-verbal': oto(5), 'konnektoren-b2': oto(2), partizipialattribut: K(4, saat - DAY) },
    ghost: { 'konnektoren-b2:folge': { adim: 1, t: saat - DAY, son: null } }, tani: { konu: { zweiteilig: { s: 'biliyor', a: [] } }, oturum: 1 } } };
  const api = { S: () => D, G, FSRS, now: () => saat, tag: gunStr, ret: () => 0.9, soruSayisi: () => 0, logEintrag: x => { logs.push(x); D.log.push(Object.assign({ zeit: gunStr(saat) }, x)); }, save() {},
    heuteM: () => ({ n: 0 }), xpEkle() {}, sayac() {}, toast() {}, esc: s => String(s), deHTML: s => String(s), kart: () => ({}), durum() {}, later() {}, fx() {}, odakla: () => false, sprich() {},
    birikme: () => false, otoMs: () => 0 };
  Gr.init(api);
  eq(['nominal-verbal', 'konnektoren-b2', 'passiversatz', 'partizipialattribut', 'konjunktiv1'].every(id => Gr.kapali(id)), true, 'B1: B2 konuları kapalı');
  eq(['adjektiv', 'vergleich', 'passiv', 'relativ', 'zweiteilig', 'es-korrelat'].some(id => Gr.kapali(id)), false, 'B1: B1 konuları açık');
  eq(Gr.B1_SIRA.every(id => GR[id] && !Gr.kapali(id)), true, 'B1 sırası: yalnız var olan B1 konuları');
  const sorulan = new Set();
  for (let i = 0; i < 12; i++) { const s = Gr.turSorusu(saat + i * 60000, [...sorulan]); if (!s) break; sorulan.add(s.konu); }
  eq([...sorulan].some(id => Gr.kapali(id)), false, 'B1: turda B2 konusu yok (açılmış ve hayaleti olsa da)', [...sorulan]);
  eq(Gr.girisBekleyen(saat).length, 0, 'B1: Bugün giriş kartında B2 konusu yok');
  { const o = Gr.gunOnerisi(saat); eq(!o || !Gr.kapali(o.id), true, 'B1: günün önerisi B2 değil', o); }
  Object.keys(D.gram.konu).forEach(id => { const k = D.gram.konu[id]; if (k.karte) k.karte.due = saat - DAY; });
  eq(Gr.vadeliSirali(saat).includes('partizipialattribut'), false, 'B1: tekrar listesinde B2 konusu yok');
  // kendiliğinden açılış: 3 gün sonra B1.2 sırasından (plusquamperfekt), B2 değil; log b1:
  saat += 3 * DAY; Gr._ic.otoAc(saat);
  const acilan = Object.keys(D.gram.konu).filter(id => D.gram.konu[id].kaynak === 'oto' && D.gram.konu[id].acildi > saat - DAY);
  eq(acilan.join(','), 'plusquamperfekt', 'B1: kendiliğinden açılış B1.2 sırasından', acilan);
  eq(logs.some(x => x.id === 'g:plusquamperfekt' && x.frage === 'oto' && /^b1:1$/.test(x.notiz)), true, 'B1: açılış logu b1:1');
  // durum silinmez: B2'ye geçince açılmış B2 konusu yine turda
  eq(!!D.gram.konu['nominal-verbal'].acildi, true, 'B1: açılmış B2 konusunun durumu duruyor');
  D.einst.gramSeviye = 'B2';
  eq(Gr.kapali('nominal-verbal'), false, 'B2: B2 konuları açılır');
  eq(Gr.girisBekleyen(saat).map(x => x.id).includes('konnektoren-b2'), true, 'B2: giriş bekleyen B2 konusu yine görünür');
}

// 13.12 cinsAlts (Tuna: "Onun iddiası doğru değil … o Almancada 3 farklı şey oluyor"): Türkçede cinsiyetsiz o / onun / ona / onu
{
  const gn = w => ({ Pass: 'der', Mann: 'der', Handtasche: 'die', Behauptung: 'die', Talent: 'das', Bruder: 'der', Respekt: 'der', Apfel: 'der', Buch: 'das', Studenten: 'pl', Jacken: 'pl', Lehrer: 'der', Experte: 'der' })[w] || null;
  const CA = (de, tr) => G.cinsAlts(de, tr, { genus: gn }).join(' | ');
  eq(CA('Seine Behauptung stimmt nicht.', 'Onun iddiası doğru değil.'), 'Ihre Behauptung stimmt nicht.', 'cins: onun → sein ↔ ihr');
  eq(CA('Ich habe mich lange mit ihr unterhalten.', 'Onunla uzun süre sohbet ettim.'), 'Ich habe mich lange mit ihm unterhalten.', 'cins: ihr (-e hâli) → ihm');
  eq(CA('Du solltest ihr mehr Respekt entgegenbringen.', 'Ona daha fazla saygı göstermelisin.'), 'Du solltest ihm mehr Respekt entgegenbringen.', 'cins: ihr + mehr (sıfat değil) → ihm');
  eq(CA('Sie möchte ihr erstes Buch veröffentlichen.', 'O ilk kitabını yayımlamak istiyor.'), 'Er möchte sein erstes Buch veröffentlichen.', 'cins: Sie + 3. tekil fiil, ihr + sıfat + isim → sein');
  eq(CA('Er will glücklich sein.', 'O mutlu olmak istiyor.'), 'Sie will glücklich sein.', 'cins: fiil "sein" değişmez');
  eq(CA('Ich habe sie gestern gesehen.', 'Onu dün gördüm.'), 'Ich habe ihn gestern gesehen.', 'cins: Türkçe -i hâli (onu) → ihn');
  eq(CA('Sie arbeitet, weil sie Geld braucht.', 'O çalışıyor çünkü paraya ihtiyacı var.'), 'Er arbeitet, weil er Geld braucht.', 'cins: yan cümle bağlacından sonra yalın');
  eq(CA('Sie hätten ihn vorher um Erlaubnis bitten müssen.', 'Ondan önceden izin istemeniz gerekirdi.'), 'Sie hätten sie vorher um Erlaubnis bitten müssen.', 'cins: kibar Sie dokunulmaz');
  eq(CA('Er hat sein Versprechen nicht erfüllt.', 'O (erkek) sözünü yerine getirmedi.'), '', 'cins: (erkek) yazıyorsa yok');
  eq(CA('Mein Mann ist nicht da. Soll ich ihm etwas ausrichten?', 'Kocam burada değil. Ona bir şey iletmemi ister misiniz?'), '', 'cins: cinsiyetli akraba sözcüğü (kocam) varsa yok');
  eq(CA('Wo ist mein Pass? Ich hatte ihn in die Handtasche gesteckt.', 'Pasaportum nerede? Onu el çantasına koymuştum.'), '', 'cins: önünde aynı cinsten isim (Pass … ihn) varsa yok');
  eq(CA("Eva kann nichts dafür. Mach ihr keine Vorwürfe.", "Eva'nın bunda suçu yok. Onu suçlama."), '', 'cins: özel ad (Eva) varsa yok');
  eq(CA('Ihr Handy ist kaputt? Wir schicken es zurück.', 'Telefonunuz mu bozuk? Onu geri gönderiyoruz.'), '', 'cins: cümle başı kibar Ihr (onun yok) dokunulmaz');
  eq(CA('Im Hörsaal ist es so kalt, dass viele Studenten ihre Jacken anlassen.', 'Amfi o kadar soğuk ki birçok öğrenci ceketini çıkarmıyor.'), '', 'cins: "o kadar" zamir değil; çoğul öncül');
  eq(CA('Wenn ich mich nicht irre, ist er Lehrer.', 'Yanılmıyorsam, o öğretmen.'), '', 'cins: yüklem kişi ismi (Lehrer → Lehrerin) varsa yok');
  eq(CA('Sie ist eine Gegnerin von Tierversuchen.', 'O, hayvan deneylerinin karşıtı.'), '', 'cins: yüklem -in ismi (Gegnerin) varsa yok');
  eq(CA('Ich habe sie gestern gesehen.', 'Onları dün gördüm.'), '', 'cins: onlar (çoğul) yok');
}
// 1.1.2027 cinsAlts: Türkçede zamir hiç yokken de (gizli özne, iyelik eki) — Tuna: "Sivil cesaretle mağdura yardım etti." → hat er / hat sie
{
  const gn = w => ({ Opfer: 'das', Zivilcourage: 'die', Schwester: 'die', Chef: 'der', Mitarbeiter: 'pl', Mutter: 'die', Kind: 'das', Wohnung: 'die', Zimmer: 'das', Vertrag: 'der', Kurs: 'der',
    Mitbewohner: 'der', Küche: 'die', Fliesen: 'pl', Bad: 'das', Eltern: 'pl', Kinder: 'pl', Dame: 'die', Person: 'die', Monat: 'der', Gehalt: 'das', Frau: 'die', Mann: 'der', Ehe: 'die', Spieler: 'der', Trainer: 'der', Meinung: 'die', Film: 'der' })[w] || null;
  const CA = (de, tr) => G.cinsAlts(de, tr, { genus: gn }).join(' | ');
  eq(CA('Mit Zivilcourage hat sie dem Opfer geholfen.', 'Medeni cesaret gösterip mağdura yardım etti.'), 'Mit Zivilcourage hat er dem Opfer geholfen.', 'cins gizli: devrik cümlede fiilden sonraki sie (aynı cümlecikteki isim öncül değil)');
  eq(CA('Er kommt immer zu spät.', 'Hep geç kalıyor.'), 'Sie kommt immer zu spät.', 'cins gizli: er → sie');
  eq(CA('Er hat ihr geholfen.', 'Ona yardım etti.'), 'Sie hat ihr geholfen. | Er hat ihm geholfen. | Sie hat ihm geholfen.', 'cins: iki kişi → üç biçim');
  eq(CA('Gestern hat er seine Schwester besucht.', 'Dün kız kardeşini ziyaret etti.'), 'Gestern hat sie ihre Schwester besucht.', 'cins gizli: "kız kardeş" öznenin cinsiyeti değil');
  eq(CA('Hat sie schon angerufen?', 'Aradı mı?'), 'Hat er schon angerufen?', 'cins gizli: soru');
  eq(CA('Er bekommt jeden Monat sein Gehalt.', 'Her ay maaşını alıyor.'), 'Sie bekommt jeden Monat ihr Gehalt.', 'cins gizli: özne zamiri dönüşünce iyelik ona bağlı (Monat öncül değil)');
  eq(CA('Seine Mutter ist krank.', 'Annesi hasta.'), 'Ihre Mutter ist krank.', 'cins gizli: iyelik eki (annesi)');
  eq(CA('Ihre Mutter ist krank.', 'Anneniz hasta.'), '', 'cins: -niz (siz) → Ihre kibar, dokunulmaz');
  eq(CA('Ich habe ihr noch nicht geantwortet.', 'Ona henüz cevap vermedim.'), 'Ich habe ihm noch nicht geantwortet.', 'cins: "henüz" siz eki değil');
  eq(CA('Sie ist eine nette Person.', 'O iyi bir insan.'), 'Er ist eine nette Person.', 'cins: Person herkes için');
  eq(CA('Sie ist eine nette alte Dame.', 'O sevimli yaşlı bir hanımefendi.'), '', 'cins: yüklem dişil kişi ismi (Dame)');
  eq(CA('Sie träumt davon, Ärztin zu werden.', 'Doktor olmayı hayal ediyor.'), '', 'cins: "Ärztin zu werden" cinsiyeti söylüyor');
  eq(CA('Sie arbeitet als Friseurin in einem Salon.', 'Bir salonda kuaför olarak çalışıyor.'), '', 'cins: als + -in');
  eq(CA('Der Chef lobt seine Mitarbeiter.', 'Patron çalışanlarını övüyor.'), '', 'cins: iyelik cümledeki isme bağlı');
  eq(CA('Das Kind sucht seine Mutter.', 'Çocuk annesini arıyor.'), '', 'cins: das Kind … seine');
  eq(CA('Eltern schützen ihre Kinder vor Gefahren.', 'Ebeveynler çocuklarını tehlikelerden korur.'), '', 'cins: cümle başı çoğul isim (Eltern … ihre)');
  eq(CA('Weil sie nur zwei Zimmer hat, eignet sich diese Wohnung nicht für eine WG.', 'Bu daire sadece iki odası olduğu için WG için uygun değil.'), '', 'cins: yan cümle önde, öncül sonra geliyor (sie = die Wohnung)');
  eq(CA('Ich habe den Arbeitsvertrag erst unterschrieben, nachdem ich ihn genau gelesen hatte.', 'İş sözleşmesini ancak dikkatlice okuduktan sonra imzaladım.'), '', 'cins: bileşik ismin cinsiyeti son parçadan (Arbeitsvertrag … ihn)');
  eq(CA('Das Verhalten meines Mitbewohners stört mich, weil er nie die Küche putzt.', 'Ev arkadaşımın davranışı beni rahatsız ediyor, çünkü mutfağı hiç temizlemiyor.'), '', 'cins: hâl ekli isim (Mitbewohners … er)');
  eq(CA('Die Fliesen im Bad sind sehr glatt, wenn sie nass sind.', 'Banyodaki fayanslar ıslakken çok kaygan oluyor.'), '', 'cins: çoğul sie (fiil sonda: sind)');
  eq(CA('Dann könnt ihr Schokolade essen.', 'Sonra çikolata yiyebilirsiniz.'), '', 'cins: ihr = siz');
  eq(CA('Er hat seine Frau betrogen.', 'Karısını aldattı.'), '', 'cins: "karısı" özneyi erkek yapar');
  eq(CA('Sie sprach viel, aber ihr Mann schwieg den ganzen Abend lang.', 'Kadın çok konuştu ama kocası bütün akşam sustu.'), '', 'cins: Türkçe "kadın" diyor');
  eq(CA('Ihre Ehe dauert schon zwanzig Jahre.', 'Evlilikleri yirmi yıldır sürüyor.'), '', 'cins: -leri (onların) → Ihre dokunulmaz');
  eq(CA('seine Meinung ändern', 'fikrini değiştirmek'), '', 'cins: sözlük kalıbı (cümle değil)');
  eq(CA('Der Film war gut. Er hat mir gefallen.', 'Film iyiydi. Hoşuma gitti.'), '', 'cins: önceki cümledeki isim öncül');
  eq(CA('Dann haben sie gegessen.', 'Sonra yediler.'), '', 'cins: çoğul sie (haben)');
}

// FSRS
let c = FSRS.review({}, 3, 0);
eq(Math.round(c.S * 100) / 100, 2.31, 'S0 good');
const c2 = FSRS.review(c, 3, c.due);
eq(c2.S > c.S * 2, true, 'S wächst');
const c3 = FSRS.review(c2, 1, c2.due);
eq(c3.S < c2.S, true, 'lapse');

console.log(fail ? `\n${fail} hata` : 'tüm testler geçti');
process.exit(fail ? 1 : 0);
