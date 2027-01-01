// Gramer bölümü: konu başına tek FSRS kartı, alt kural (teil) istatistiği, hayalet tekrarı (yanlışın kısa süreli dönüşü), karışık tekrar.
// İçerik: quellen/grammatik/<id>.txt → daten/grammatik.js (biçim ve kurallar: quellen/grammatik/FORMAT.md).
// Uygulamaya bağlantı: app.js `Gramer.init(api)` çağırır; bölüm ekranı `Gramer.render()`, tıklamalar `[data-g]` ile `Gramer.klick(e)`.
// Durum: S.gram = { konu: { id: { karte, teil: {kod: {d, y, son}}, gesehen: {n: ts}, lern, acildi } }, ghost: { 'id:teil': {adim, due, dogru} } }
(function (root) {
  'use strict';
  const GR = root.GRAMMATIK || {};
  let api = null, S = null;
  const DAY = 86400000;
  const TUR_AD = { luecke: 'boşluk', wahl: 'seçmeli', ordnen: 'cümle diz', fehler: 'hatayı bul', umform: 'dönüştür', ceviri: 'çeviri', text: 'metin', eslestir: 'eşleştir', kategori: 'grupla', dinle: 'dinle-yaz' };
  // eslestir / kategori seçmeli sayılır; bir sette bunlardan en çok 1
  const SECMELI_EK = new Set(['eslestir', 'kategori']);
  const UMFORM_TR = [[/^Imperativ \((du|ihr|Sie)\)$/, (h, m) => `emir kipine çevir (${m[1]})`], [/^Genitiv$/i, () => 'Genitiv ile yaz'], [/^Plural$/i, () => 'çoğul yap'],
    [/^Komparativ$/i, () => 'Komparativ yap (-er / als)'], [/^Superlativ$/i, () => 'Superlativ yap (am …sten)'], [/^Partizip$/i, () => 'Partizip (sıfat-fiil) ile yaz'], [/^Adjektiv$/i, () => 'sıfatla yaz'],
    [/^(weil|dass|obwohl|wenn|als|damit|ob|nachdem|bevor|während|seit|bis|so dass|falls|trotzdem|deshalb|denn)$/i, h => `„${h}“ ile birleştir`],
    [/^um … zu$|^um \.\.\. zu$/i, () => '„um … zu“ ile birleştir'], [/^Passiv$/i, () => 'Passiv yap'], [/^Perfekt$/i, () => 'Perfekt yap'], [/^Präteritum$/i, () => 'Präteritum yap'],
    [/^Plusquamperfekt$/i, () => 'Plusquamperfekt yap'], [/^Futur( I)?$/i, () => 'Futur I yap'], [/^indirekt$/i, () => 'dolaylı soru yap (Können Sie mir sagen, …?)'],
    [/^Relativsatz$/i, () => 'ilgi cümlesiyle tek cümle yap'], [/^Konjunktiv II$/i, () => 'kibar / dilek cümlesi yap (Konjunktiv II)'], [/^Nebensatz$/i, () => 'yan cümle yap'],
    [/^verneinen$/i, () => 'olumsuz yap (nicht / kein)'], [/^(kein|nicht) … sondern$/i, () => '„nicht/kein …, sondern …“ ile düzelt'],
    [/^je … desto$/i, () => '„je …, desto …“ ile tek cümle yap'], [/^zwar … aber$/i, () => '„zwar …, aber …“ ile birleştir'],
    [/^(danach|dann|deshalb|trotzdem|vorher|außerdem|sonst)$/i, h => `„${h}“ ile ikinci cümleyi bağla`],
    [/^(Wegen|Trotz|Während) /i, h => `„${h.replace(/ …$/, '')}“ ile başla (Genitiv)`],
    [/^(.+?) …$/, h => `„${h.replace(/ …$/, '')}“ ile başlayarak yeniden kur`]];
  const umformYonerge = hedef => { for (const [re, f] of UMFORM_TR) { const m = hedef.match(re); if (m) return f(hedef, m); } // Türkçe yazılmış yönerge (ile yaz, kullan, yap, …) olduğu gibi; yalnız Almanca kalıp kalan hedef "… ile yeniden yaz"
    if (/[çğıöşü]|\b(ile|yaz|kullan|yap|etmeden|yerine|cümle)\b/i.test(hedef)) return hedef.charAt(0).toUpperCase() + hedef.slice(1);
    return `„${hedef}“ ile yeniden yaz`; };

  // ---------- durum ----------
  // S her erişimde app'ten tazelenir (GitHub birleştirmesi S'yi değiştirir; Bugün ekranı sprintDurum'u yenile'den önce okuyabilir)
  const st = () => {
    if (api && api.S) { const s = api.S(); if (s && s !== S) { S = s; gocGerek = true; } }
    const g = S.gram || (S.gram = { konu: {}, ghost: {} });
    if (gocGerek) { gocGerek = false; goc(g); turVGoc(g); }
    return g;
  };
  let gocGerek = false;
  // açılış göçü: kartı olmayan, bir günden eski açılış (tanıtım okunmuş, giriş seti yapılmamış: tuerkisch-fallen 18.10) kapanır;
  // vadeli sayılmaz, yeniden "yeni konu" olur (eskiden kartsız açık konu hep vadeliydi: ikinci iş her gün "Gramer tekrarı")
  // doğru cevapta kendiliğinden geçiş: Ayarlar → Doğru cevapta geçiş (app.js otoMs; 0 = elle); yoksa 1,4 sn
  const otoSure = () => (api && api.otoMs ? api.otoMs() : 1400);
  // kendiliğinden açılan B2 konusu (kaynak 'oto', 15.11) kartsız da açık kalır: turda z1–z2 alıştırmalarıyla çalışılır, giriş seti isteğe bağlı
  function goc(g) { const t = now(); Object.values(g.konu || {}).forEach(k => { if (k && k.acildi && !k.karte && k.kaynak !== 'oto' && t - k.acildi > DAY) { k.acildi = 0; k.yarim = (k.yarim || 0) + 1; } }); }
  // turV ilk kurulum (12.11): log'daki son tur cevaplarından (tur:akis, ipucusuz / itirazsız doğrular art arda) — bir kez, turV'siz konulara
  function turVGoc(g) {
    if (g.turVKur || !api || !api.S) return;
    const log = (api.S().log || []), son = {};
    for (const e of log) {
      if (!e || e.modus !== 'gram' || !/^tur:akis/.test(e.notiz || '')) continue;
      const m = /^g:([^:]+):\d+$/.exec(e.id || ''); if (!m || /ghost:/.test(e.notiz || '')) continue;
      const t = Date.parse(String(e.zeit).replace(' ', 'T')); if (isNaN(t)) continue;
      const x = son[m[1]] || (son[m[1]] = { ok: 0, t: 0, u: '' });
      const itz = /öneri:/.test(e.notiz || '');
      if (e.ergebnis === 'richtig' && !itz) x.ok++; else if (e.ergebnis === 'falsch') x.ok = 0;
      x.t = t; x.u = e.ergebnis;
    }
    Object.entries(son).forEach(([id, x]) => {
      const k = g.konu[id]; if (!k || k.turV || !x.ok) return;
      k.turV = { ok: x.ok, t: x.t, due: x.t + TUR_ARALIK[Math.min(x.ok, TUR_ARALIK.length) - 1] * DAY };
    });
    g.turVKur = 1;
  }
  const konuSt = id => { const g = st(); return g.konu[id] || (g.konu[id] = { karte: null, teil: {}, gesehen: {}, lern: null, acildi: 0 }); };
  const now = () => api.now();
  const gun = (t = now()) => { if (api.tag) return api.tag(t); const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const acik = id => !!st().konu[id] && !!st().konu[id].acildi;
  // vadeli: açık VE kartlı VE vadesi gelmiş (kartsız konu vadeli değil; giriş seti bekliyor)
  const vadeliT = (id, t) => { const k = st().konu[id]; return !!(k && k.acildi && k.karte && k.karte.due <= t); };
  const vadeli = id => vadeliT(id, now());
  const kararlilik = id => { const k = st().konu[id]; return k && k.karte && k.karte.S ? k.karte.S : 0; };
  const aktifKapitel = () => (api.aktifKapitel ? api.aktifKapitel() : null);   // ör. "K9"
  // açılış sırası: aktif Kapitel → goethe 3 → goethe 2 → diğer; @voraus açık olmalı
  function acilabilir() {
    const ids = Object.keys(GR).filter(id => !acik(id));
    const kap = aktifKapitel();
    const puan = id => { const k = GR[id].kopf; return (kap && (k.kapitel || '').includes(kap) ? 100 : 0) + (k.goethe.stufe || 1) * 10 - (k.voraus || []).filter(v => !acik(v)).length * 50; };
    return ids.filter(id => (GR[id].kopf.voraus || []).every(v => acik(v) || !GR[v])).sort((a, b) => puan(b) - puan(a));
  }
  const buHafta = () => Object.values(st().konu).filter(k => k.acildi && k.kaynak !== 'tani' && now() - k.acildi < 7 * DAY).length;
  const gunFark = (a, b) => Math.round((new Date(b + 'T12:00:00') - new Date(a + 'T12:00:00')) / DAY);

  // ---------- B2 sırası (15.11, Tuna: "B2 kursundayım, Türkçeden gelen hatalar / TeKaMoLo ne, sürekli aynı yerde dönüyorum") ----------
  // Yeni konu kelime birikmesinden bağımsız: sprint dışında 3 günde bir B2_SIRA'dan bir konu kendiliğinden açılır (kaynak 'oto'; Gramer bölümüne
  // girmeye gerek yok). Açılan konu turda z1–z2 alıştırmalarıyla gelir; giriş seti (tanıtım + boylu boyuna) Bugün'deki gramer kartında / Gramer
  // bölümünde. Sırada zaten açık olan konu (adjektiv) açılmaz, o slotta "odak" olur (ks.odak: turda öncelik, bölümde Boylu boyuna önerisi).
  // Tanıda zayıf çıkan (ya da teste girmemiş: 14.11'de eklenen B2 dosyaları) konular sırada öne; dosyası olmayan konular atlanır.
  // 15.11 sabah (E9): sıra gerçek B2'den başlar (eskiden ilk 9 konu B1 düzeyindeydi: konjunktiv2-verg, passiv, relativ …; gerçek B2 ~27. günde).
  const B2_SIRA = ['nominal-verbal', 'konnektoren-b2', 'zweiteilig', 'passiversatz', 'partizipialattribut', 'konjunktiv1',
    'konjunktiv2-verg', 'passiv', 'relativ', 'partizip-adj', 'genitiv', 'praep-verben'];
  // 20.11 (Tuna: "daha B1.2'yi bitirmedim, niye B2 gramer var"; 6.11'den beri B1.2'yi tekrar ediyor, 14.11'deki "B2 olduğum hâlde" yanlış
  // anlaşılmıştı): gramer seviyesi S.einst.gramSeviye — 'B1' (varsayılan) | 'B2' (Ayarlar → Gramer seviyesi). B1'de B2 konuları (B2_KONU ya da
  // @stufe B2) kendiliğinden açılmaz, turda (hayalet dahil) sorulmaz, Bugün'de / tekrar listesinde önerilmez, bölümde ayrı başlıkta (yalnız kural);
  // kendiliğinden açılış sırası B1_SIRA: Netzwerk neu B1.2 (Kapitel 7–12) konuları, sonra B1 çekirdeği. Açılmış B2 konusunun durumu silinmez
  // (B2'ye geçince kaldığı yerden).
  const B2_KONU = new Set(['nominal-verbal', 'konnektoren-b2', 'passiversatz', 'partizipialattribut', 'konjunktiv1']);
  const B1_SIRA = ['plusquamperfekt', 'temporal', 'konjunktiv2-verg', 'adjektiv', 'negation', 'wortbildung', 'passiv', 'relativ', 'je-desto', 'partizip-adj',
    'zweiteilig', 'genitiv', 'praep-verben', 'zu-infinitiv', 'damit-um-zu', 'statt-ohne-zu', 'lassen-brauchen', 'nomen-verb', 'konjunktiv2'];
  const gramB2 = () => { st(); return !!(S && S.einst && S.einst.gramSeviye === 'B2'); };
  const b2KonuMu = id => B2_KONU.has(id) || /^B2/.test(String(((GR[id] || {}).kopf || {}).stufe || ''));
  const kapali = id => b2KonuMu(id) && !gramB2();
  const OTO_ARALIK = 3;     // gün: iki kendiliğinden açılış arası
  const ODAK_GUN = 7;       // açılan / odak konu bu kadar gün turda öncelikli (kartı vadeli olmasa da)
  // turda yalnız hayalet olarak (yanlıştan sonra) gelen konular: tanıda "biliyor" olanlar + B2 için temel kalan iki konu
  // (12.11 / 14.11 analizi: tuerkisch-fallen v2 / kasus 12/12 doğru, TeKaMoLo'da gerçek sıra hatası 1–2). Gramer bölümünde listenin sonunda.
  const TUR_HAYALET = new Set(['tuerkisch-fallen', 'satzklammer-tekamolo']);
  const yalnizHayalet = id => TUR_HAYALET.has(id) || taniSonuc(id) === 'biliyor';
  // TUR_HAYALET konularının turdaki hayaleti (15.11 sabah, E9): yanlışta adım sayacı sıfırlanmaz (ertesi gün, adım korunur), turda haftada ≤ 2
  const TH_HAFTA = 2;
  const zayifVeyaYeni = id => { const s = taniSonuc(id); return !s || s === 'zayif'; };
  // kendiliğinden açılış sırası (seviyeye göre B1_SIRA / B2_SIRA; adı eski: b2Sira / b2Rank)
  const otoListe = () => gramB2() ? B2_SIRA : B1_SIRA;
  const b2Sira = () => otoListe().filter(id => GR[id] && !kapali(id)).map((id, i) => [id, i]).sort((a, b) => (zayifVeyaYeni(a[0]) ? 0 : 1) - (zayifVeyaYeni(b[0]) ? 0 : 1) || a[1] - b[1]).map(x => x[0]);
  const b2Rank = id => { const i = otoListe().indexOf(id); return i < 0 ? 99 : i; };
  // sıradaki B2 adımı: kapalı konu → aç; açık ama kaynağı oto değil, odaksız, oturmamış (S < 21) → odak; diğerleri atlanır
  const b2Adim = () => {
    for (const id of b2Sira()) {
      const k = st().konu[id];
      if (!acik(id)) { if (taniSonuc(id) !== 'biliyor') return { id, is: 'ac' }; continue; }
      if (k.kaynak === 'oto' || k.odak || k.kaynak === 'tani' || (k.karte && k.karte.S >= 21)) continue;
      return { id, is: 'odak' };
    }
    return null;
  };
  // son B2 adımı: kendiliğinden açılış ya da odak; yoksa son elle / sprint açılışı (tanıdan açılanlar sayılmaz)
  const sonAdim = () => Math.max(0, ...Object.values(st().konu).map(k => (k && k.acildi && k.kaynak !== 'tani' ? k.acildi : 0) || 0), ...Object.values(st().konu).map(k => (k && k.odak) || 0));
  function otoAc(t = now()) {
    if (!api || !Object.keys(GR).length || sprintAktif(t)) return null;
    const g = st();
    if (!Object.values(g.konu).some(k => k && k.acildi)) return null;   // gramere hiç başlamamış (yeni cihaz / boş kayıt): kendiliğinden açma
    const son = sonAdim();
    if (son && (son > t || gunFark(gun(son), gun(t)) < OTO_ARALIK)) return null;
    const a = b2Adim(); if (!a) return null;
    const ks = konuSt(a.id), titel = GR[a.id].kopf.titel;
    if (a.is === 'ac') { ks.acildi = t; ks.kaynak = 'oto'; }
    else ks.odak = t;
    turCache = null;
    api.logEintrag && api.logEintrag({ modus: 'gram', id: 'g:' + a.id, item: titel, frage: 'oto', antwort: '', ergebnis: a.is === 'ac' ? 'acildi' : 'odak', loesung: '', notiz: `${gramB2() ? 'b2' : 'b1'}:${otoListe().indexOf(a.id) + 1}` });
    api.save && api.save();
    return a;
  }
  // kendiliğinden açılmış ama giriş seti yapılmamış (kartsız) konu: turdaki sorusu z1 + kural özetiyle gelir
  const girisYok = id => { const k = st().konu[id]; return !!(k && k.acildi && k.kaynak === 'oto' && !k.karte) && !kapali(id); };
  // giriş seti bekleyen bütün B2 konuları (en yeni önce; 15.11 sabah E9: eskiden yalnız en yenisi önerilirdi, eskisinin girişi kayboluyordu)
  const girisBekleyen = () => Object.keys(GR).filter(girisYok).sort((a, b) => st().konu[b].acildi - st().konu[a].acildi);
  const otoBekleyen = () => girisBekleyen()[0] || null;
  // turda öncelikli: son ODAK_GUN gün içinde kendiliğinden açılan ya da odak olan konu
  const yeniOdak = (id, t) => { const k = st().konu[id]; if (!k || !k.acildi) return false; const x = k.kaynak === 'oto' ? k.acildi : k.odak || 0; return !!x && x <= t && t - x < ODAK_GUN * DAY; };
  // vadeli konular öncelik sırasıyla (Gramer bölümü listesi, karışık tekrar, Bugün'deki gramer kartı): yeni / odak → turda son 7 günde yanlış →
  // B2 sırası → diğerleri → tanıda biliyor → tuerkisch-fallen / TeKaMoLo en sonda. İlk grubun içinde gün gün döner (kart her gün aynı konu olmasın).
  function vadeliSirali(t = now()) {
    const grup = id => { const k = st().konu[id], v = k.turV; return TUR_HAYALET.has(id) ? 4 : taniSonuc(id) === 'biliyor' ? 3 : yeniOdak(id, t) ? 0 : v && !v.ok && v.t && t - v.t < 7 * DAY ? 1 : 2; };
    const ids = Object.keys(GR).filter(id => vadeliT(id, t) && !kapali(id)).sort((a, b) => grup(a) - grup(b) || b2Rank(a) - b2Rank(b) || konuSt(a).karte.due - konuSt(b).karte.due);
    if (!ids.length) return ids;
    const g0 = grup(ids[0]), n = ids.filter(id => grup(id) === g0).length, r = n > 1 ? Math.floor(new Date(gun(t) + 'T12:00:00').getTime() / DAY) % n : 0;
    return ids.slice(r, n).concat(ids.slice(0, r), ids.slice(n));
  }
  // Bugün'deki gramer kartı için günün önerisi: giriş seti bekleyen B2 konusu → odak (boylu boyuna) → vadeli tekrar (vadeliSirali) → null
  // o.girisHaric: giriş bekleyenler atlanır (Bugün'de ayrı giriş kartı onları zaten gösteriyor)
  function gunOnerisi(t = now(), sec = {}) {
    const gb = sec.girisHaric ? [] : girisBekleyen(); if (gb.length) return { id: gb[0], is: 'giris', ad: GR[gb[0]].kopf.titel, bekleyen: gb };
    const o = Object.keys(GR).find(id => { const k = st().konu[id]; return k && k.odak && yeniOdak(id, t) && !kapali(id); });
    if (o && !bugunYapildi(t)) return { id: o, is: 'derin', ad: GR[o].kopf.titel };
    const v = vadeliSirali(t); if (v.length) return { id: v[0], is: 'tekrar', ad: GR[v[0]].kopf.titel, n: v.length };
    return null;
  }

  // ---------- B1 sprinti (28.10 → 9.11): tanı testi, sprint sırası, günün bloğu ----------
  // S.sprint = { hedef: '2026-11-09', son_yeni: '2026-11-05', acik: true } (P2 kurar). Sprintte: günde 1 yeni konu (+1 isteğe bağlı),
  // haftada 2 sınırı yok, son_yeni'den sonra yeni konu yok; konu vadesi hedefe kalan sürenin ~%40'ını aşmaz.
  const SPRINT_SIRA = ['verbstellung', 'satzklammer-tekamolo', 'nebensatz-satzbau', 'weil-dass', 'negation', 'zweiteilig', 'konnektoren-deshalb-trotzdem',
    'nominal-verbal', 'vergleich', 'es-korrelat', 'relativ', 'adjektiv', 'praep-verben', 'praep-nomen-adj', 'zu-infinitiv', 'damit-um-zu', 'passiv',
    'konjunktiv2', 'genitiv', 'n-deklination', 'partizip-adj', 'perfekt', 'praeteritum', 'reflexiv', 'wortbildung'];
  const TANI_OTURUM = 25;   // tanı oturumu ~25 madde (yarım konu bitirilir)
  const sprint = () => { st(); return (S && S.sprint) || null; };
  const sprintAktif = (t = now()) => { const sp = sprint(); return !!(sp && sp.acik !== false && sp.hedef && gun(t) < sp.hedef); };
  const sprintYeniVar = (t = now()) => sprintAktif(t) && (!sprint().son_yeni || gun(t) <= sprint().son_yeni);
  const kalanGun = t => Math.max(0, Math.round((new Date(sprint().hedef + 'T12:00:00') - new Date(gun(t) + 'T12:00:00')) / DAY));
  // sprintte vade sınırı: en çok max(2, %40 × kalan gün) (aralık hedefe kalan sürenin %20–40'ı)
  const sprintVade = (karte, t) => { if (karte && karte.due && sprintAktif(t)) karte.due = Math.min(karte.due, t + Math.max(2, Math.round(0.4 * kalanGun(t))) * DAY); return karte; };
  // sıra: SPRINT_SIRA (yalnız var olan konular) → kalanlar Goethe önemine göre
  const sprintSira = () => { const ic = SPRINT_SIRA.filter(id => GR[id]); return ic.concat(Object.keys(GR).filter(id => !ic.includes(id)).sort((a, b) => (GR[b].kopf.goethe.stufe || 1) - (GR[a].kopf.goethe.stufe || 1))); };
  // ---- tanı testi ----
  // S.gram.tani = { konu: { id: { a: [{ n, teil, u, ip }], s: 'biliyor'|'zayif'|null, t, yanlis: [teil] } }, oturum }
  // konu başına uyarlamalı: 1 yazarak alıştırma (z2, seçeneksiz); doğruysa 2. (z3, başka teil). İkisi de tam doğru (ipucusuz) → biliyor, değilse zayif.
  const taniSt = () => { const g = st(); return g.tani || (g.tani = { konu: {}, oturum: 0 }); };
  const taniUygun = u => (u.z === 2 || u.z === 3) && ((u.tur === 'luecke' && !u.opt) || u.tur === 'umform' || u.tur === 'ceviri' || u.tur === 'ordnen');
  const taniHavuz = id => uebungen(id).filter(taniUygun);
  const taniKonular = () => sprintSira().filter(id => taniHavuz(id).length);
  const taniSonuc = id => { const k = taniSt().konu[id]; return (k && k.s) || null; };
  const taniDurum = () => { const ks = taniKonular(), yap = ks.filter(taniSonuc).length; return { bitti: yap >= ks.length, yapilan: yap, toplam: ks.length }; };
  // sıradaki tanı sorusu: yarım konu (ilk doğru, ikincisi bekliyor) önce, yoksa sırada ilk denenmemiş konu
  function taniSoru() {
    const T = taniSt();
    const id = Object.keys(T.konu).find(x => GR[x] && !T.konu[x].s && (T.konu[x].a || []).length) || taniKonular().find(x => !taniSonuc(x));
    if (!id) return null;
    const onceki = (T.konu[id] || {}).a || [], havuz = taniHavuz(id), teils = new Set(onceki.map(x => x.teil)), nler = new Set(onceki.map(x => x.n));
    const z = onceki.length ? 3 : 2;
    let aday = havuz.filter(u => !teils.has(u.teil) && !nler.has(u.n) && u.z === z);
    if (!aday.length) aday = havuz.filter(u => !teils.has(u.teil) && !nler.has(u.n));
    if (!aday.length) aday = havuz.filter(u => !nler.has(u.n));
    if (!aday.length) { T.konu[id].s = onceki.every(x => x.u === 'richtig' && !x.ip) ? 'biliyor' : 'zayif'; return taniSoru(); }
    return { konu: id, u: secUebung(id, aday, new Set()), sira: onceki.length + 1 };
  }
  // tanı cevabını işle; konu sonuçlandıysa 'biliyor' | 'zayif' döner (yoksa null)
  function taniCevap(id, u, urteil, ipucu, t = now()) {
    const T = taniSt(), k = T.konu[id] || (T.konu[id] = { a: [], s: null });
    k.a.push({ n: u.n, teil: u.teil, u: urteil, ip: !!ipucu });
    const tam = urteil === 'richtig' && !ipucu;
    if (!tam) k.yanlis = [...new Set((k.yanlis || []).concat(u.teil))];
    let son = !tam || k.a.length >= 2;
    if (!son && !taniHavuz(id).some(x => !k.a.some(y => y.n === x.n))) son = true;
    if (!son) return null;
    k.s = tam && k.a.every(x => x.u === 'richtig' && !x.ip) ? 'biliyor' : 'zayif'; k.t = t;
    const ks = konuSt(id);
    if (k.s === 'biliyor') taniAc(id, t);
    else if (ks.acildi && ks.karte) ks.karte.due = Math.min(ks.karte.due, t + DAY);   // açık konu testte zayıf: yarın tekrar
    return k.s;
  }
  // testte bilinen konu açılır; kart KISA vadeli (bedava seviye yok): S ≤ 5, ilk tekrar 4–5 gün sonra (gün içinde dönüşümlü)
  function taniAc(id, t) {
    const ks = konuSt(id);
    if (ks.acildi && ks.karte) return;   // zaten açık ve kartlı: kart değişmez
    const T = taniSt(), bugun = Object.keys(T.konu).filter(x => T.konu[x].s === 'biliyor' && T.konu[x].t && gun(T.konu[x].t) === gun(t)).length;
    const karte = api.FSRS.review({}, 3, t, api.ret ? api.ret() : undefined);
    karte.S = Math.min(karte.S, 5); karte.due = t + (bugun % 2 ? 5 : 4) * DAY;
    ks.karte = karte; ks.acildi = ks.acildi || t; ks.kaynak = 'tani';
  }
  // ---- sprint durumu ----
  // bugün açılan (testten açılanlar sayılmaz)
  const bugunAcilan = (t = now()) => Object.keys(st().konu).filter(id => GR[id] && st().konu[id].acildi && st().konu[id].kaynak !== 'tani' && gun(st().konu[id].acildi) === gun(t)).sort((a, b) => st().konu[a].acildi - st().konu[b].acildi);
  // sıradaki yeni konu: sırada testte zayıf ya da (test bittiyse) denenmemiş ilk kapalı konu; testte bilinenler atlanır
  const sprintAday = () => { const tb = taniDurum().bitti; return sprintSira().find(id => !acik(id) && taniSonuc(id) !== 'biliyor' && (tb || taniSonuc(id) === 'zayif')) || null; };
  function bugunYeni(t = now()) {
    const ac = bugunAcilan(t);
    if (ac.length) return ac[0];
    if (sprintAktif(t)) return sprintYeniVar(t) ? sprintAday() : null;
    // 15.11: kelime birikmesi yeni konuyu durdurmaz (eskiden api.birikme() → B2 konuları hiç açılmadı); önce kendiliğinden açılıp giriş seti bekleyen
    const b = otoBekleyen(); if (b) return b;
    if (buHafta() >= 2) return null;
    return yeniSira()[0] || null;
  }
  // sprint dışında yeni konu sırası: B2 sırası (kapalı, tanıda biliyor değil) → kalanlar eski açılış sırasıyla
  const yeniSira = () => { const b2 = b2Sira().filter(id => !acik(id) && taniSonuc(id) !== 'biliyor'); return b2.concat(acilabilir().filter(id => !b2.includes(id) && !kapali(id))); };
  // blok bitince isteğe bağlı +1 (sprintte günde en çok 2)
  const ekYeni = (t = now()) => (sprintYeniVar(t) && bugunAcilan(t).length === 1 ? sprintAday() : null);
  function konuDurum(id) {
    const k = st().konu[id], ts = taniSonuc(id);
    if (!k || !k.acildi) return ts === 'zayif' ? 'zayif' : ts === 'biliyor' ? 'biliyor' : 'denenmedi';
    const c = k.karte;
    if (!c) return 'ogreniliyor';
    if (c.lastG === 1) return 'zayif';
    if (c.S >= 21 || (ts === 'biliyor' && k.kaynak === 'tani')) return 'biliyor';
    return 'ogreniliyor';
  }
  // günün işi sayacı: S.gram.gun = { g: gün, set, tani } (set sonu ya da tanı oturumu sonu)
  const gunIs = tur => { const g = st(); if (!g.gun || g.gun.g !== gun()) g.gun = { g: gun(), set: 0, tani: 0 }; g.gun[tur] = (g.gun[tur] || 0) + 1; };
  const bugunYapildi = (t = now()) => { const g = st().gun; return !!(g && g.g === gun(t) && (g.set > 0 || g.tani > 0)); };
  // vadeli: öncelik sırasıyla (vadeliSirali; tuerkisch-fallen / TeKaMoLo sonda) · oneri: Bugün'deki gramer kartı (gunOnerisi)
  function sprintDurum(t = now()) {
    otoAc(t);
    return { tani: taniDurum(), konular: sprintSira().map((id, i) => ({ id, ad: GR[id].kopf.titel, durum: konuDurum(id), oncelik: i + 1 })),
      bugunYeni: bugunYeni(t), vadeli: vadeliSirali(t), bugunYapildi: bugunYapildi(t), oneri: gunOnerisi(t) };
  }

  // ---------- alıştırma seçimi ----------
  // 14.11 (Tuna: "dinleme aşırı zor"): dinle (dikte) türü seçilmez; içerik dosyalarda kalır
  const uebungen = id => (GR[id].uebungen || []).filter(u => !u.aus && u.teil && u.tur !== 'dinle');
  const teilBasari = (id, kod) => { const t = konuSt(id).teil[kod] || { d: 0, y: 0 }; return (t.d + 1) / (t.d + t.y + 2); };
  // yazarak üretilen türler (hayalette 'fast' da açılır; tekrar setinde en az biri)
  const YAZARAK = new Set(['umform', 'ordnen', 'fehler', 'ceviri', 'text', 'dinle']);
  const yazarak = u => YAZARAK.has(u.tur) || (u.tur === 'luecke' && !u.opt);
  const ekSecmeliVar = turler => [...turler].some(t => SECMELI_EK.has(t));
  function secUebung(id, aday, kullanilan) {
    const g = konuSt(id).gesehen;
    const c = aday.filter(u => !kullanilan.has(u.n));
    if (!c.length) return null;
    const taze = c.filter(u => !g[u.n] || now() - g[u.n] > 14 * DAY);
    const havuz = taze.length ? taze : c.slice().sort((a, b) => (g[a.n] || 0) - (g[b.n] || 0)).slice(0, Math.max(1, Math.ceil(c.length / 3)));
    return havuz[Math.floor(Math.random() * havuz.length)];
  }
  // tekrar seti: 5 alıştırma (31.10; eskiden 3) — en zayıf teil, en eski teil, rastgele, sonra zayıf ve başka bir teil'den birer yazarak; zorluk kararlılığa göre; üç farklı tür, en az biri yazarak
  // (ceviri / dinle / text / umform / ordnen / fehler / seçeneksiz luecke), eslestir + kategori en çok 1
  function tekrarSeti(id) {
    const all = uebungen(id), ks = konuSt(id), Sg = kararlilik(id);
    const teile = Object.keys(GR[id].teile || {}).filter(k => all.some(u => u.teil === k));
    const ghostlu = new Set(Object.keys(st().ghost).filter(k => k.startsWith(id + ':')).map(k => k.split(':')[1]));
    let t = teile.filter(k => !ghostlu.has(k)); if (t.length < 2) t = teile;
    const zayif = t.slice().sort((a, b) => teilBasari(id, a) - teilBasari(id, b))[0];
    const eski = t.filter(k => k !== zayif).sort((a, b) => ((ks.teil[a] || {}).son || 0) - ((ks.teil[b] || {}).son || 0))[0];
    const kalan = t.filter(k => k !== zayif && k !== eski); const rast = kalan.length ? kalan[Math.floor(Math.random() * kalan.length)] : null;
    const zorluk = Sg < 4 ? [[1, 2], [2], [1, 2]] : Sg < 21 ? [[2, 3], [3], [2, 3]] : [[3], [3], [2, 3]];
    const out = [], used = new Set(), turler = new Set();
    [zayif, eski, rast].filter(Boolean).forEach((kod, i) => {
      const ekOk = u => !(SECMELI_EK.has(u.tur) && ekSecmeliVar(turler));
      let aday = all.filter(u => u.teil === kod && zorluk[i].includes(u.z) && !turler.has(u.tur) && ekOk(u));
      if (!aday.length) aday = all.filter(u => u.teil === kod && !turler.has(u.tur) && ekOk(u));
      if (!aday.length) aday = all.filter(u => !turler.has(u.tur) && ekOk(u) && !used.has(u.n));   // tür farkı teil'den önce gelir
      if (!aday.length) aday = all.filter(u => u.teil === kod && ekOk(u)); if (!aday.length) aday = all.filter(u => u.teil === kod); if (!aday.length) aday = all;
      const u = secUebung(id, aday, used); if (u) { out.push(u); used.add(u.n); turler.add(u.tur); }
    });
    if (out.length && !out.some(yazarak)) {
      const diger = new Set(out.slice(0, -1).map(u => u.tur)), yz = all.filter(u => yazarak(u) && !used.has(u.n));
      const y = secUebung(id, yz.filter(u => !diger.has(u.tur)).length ? yz.filter(u => !diger.has(u.tur)) : yz, used); if (y) { out[out.length - 1] = y; used.add(y.n); }
    }
    [zayif, rast || eski].filter(Boolean).forEach(kod => {
      const yok = u => !used.has(u.n) && !SECMELI_EK.has(u.tur);
      const yeniTur = u => !out.some(x => x.tur === u.tur);
      const aday = [u => u.teil === kod && yazarak(u) && yeniTur(u), u => yazarak(u) && yeniTur(u), u => u.teil === kod && yazarak(u), u => u.teil === kod, () => true].map(f => all.filter(u => f(u) && yok(u))).find(c => c.length) || [];
      const u = secUebung(id, aday, used); if (u) { out.push(u); used.add(u.n); }
    });
    return out;
  }
  // ---------- boylu boyuna çalışma (derin; 31.10, Tuna: "konuyu burada boylu boyuna alıştırmak istiyorum") ----------
  // Konu bölüm (teil) bölüm, kolaydan zora: her teil z1 → z2 → z3; art arda 2 doğru → bir üst zorluk, z3'te 2 doğru → teil tamam.
  // Yanlış → bir alt zorluk + 2 alıştırma sonra aynı teil'e başka alıştırmayla dönüş; küçük hata → seri sıfır, 3 alıştırma sonra dönüş.
  // Teil'ler karışık sırayla (en uzun süredir sorulmayan önce, art arda aynı teil yok); z ≥ 2'de çoğunlukla yazarak. Bütün teil'ler tamam,
  // havuz biter ya da "Bitir" → biter. Konu kartı oturum başına bir kez ("Devam et"le süren oturumda yeniden yazılmaz).
  const DERIN_SERI = 2;
  function derinYeni(id, giris) {
    const all = uebungen(id), teil = {};
    Object.keys(GR[id].teile || {}).filter(k => all.some(u => u.teil === k)).forEach(k => {
      teil[k] = { z: !giris && teilBasari(id, k) >= 0.75 ? 2 : 1, seri: 0, d: 0, y: 0, tamam: false, son: 0 };
    });
    return { teil, kuyruk: [], adim: 0, kul: [], sonKod: null, kart: false };
  }
  function derinSonraki(id, d, rnd = Math.random) {
    const all = uebungen(id), T = d.teil;
    for (;;) {
      const acikT = Object.keys(T).filter(k => !T[k].tamam);
      if (!acikT.length) return null;
      d.adim++;
      const ki = d.kuyruk.findIndex(x => x.at <= d.adim && T[x.kod] && !T[x.kod].tamam);
      let kod;
      if (ki >= 0) kod = d.kuyruk.splice(ki, 1)[0].kod;
      else { const sira = acikT.slice().sort((a, b) => T[a].son - T[b].son); kod = sira.find(k => k !== d.sonKod) || sira[0]; }
      const t = T[kod], kul = new Set(d.kul), bos = u => u.teil === kod && !kul.has(u.n), yazT = t.z >= 2 && rnd() < 0.7;
      const aday = [u => bos(u) && u.z === t.z && (!yazT || yazarak(u)), u => bos(u) && u.z === t.z, u => bos(u) && Math.abs(u.z - t.z) === 1, bos].map(f => all.filter(f)).find(c => c.length);
      if (!aday) { t.tamam = true; t.tukendi = true; continue; }   // bu teil'in alıştırması bitti
      const u = secUebung(id, aday, kul);
      d.kul.push(u.n); t.son = d.adim; d.sonKod = kod;
      return u;
    }
  }
  function derinIsle(id, d, u, n) {
    const t = d.teil[u.teil]; if (!t) return;
    if (n === 3) {
      t.d++; t.seri++;
      if (t.seri >= DERIN_SERI) {
        const kul = new Set(d.kul), ustVar = uebungen(id).some(x => x.teil === u.teil && x.z > t.z && !kul.has(x.n));
        if (t.z < 3 && ustVar) { t.z++; t.seri = 0; } else t.tamam = true;
      }
    } else {
      t.y++; t.seri = 0;
      if (n === 1) t.z = Math.max(1, t.z - 1);
      d.kuyruk.push({ kod: u.teil, at: d.adim + (n === 1 ? 2 : 3) });
    }
  }
  // tamam = ustalaşılan bölüm (alıştırması biten bölüm sayılmaz), kalan = sürecek bölüm
  const derinOzet = d => { const ts = Object.values(d.teil); return { tamam: ts.filter(t => t.tamam && !t.tukendi).length, kalan: ts.filter(t => !t.tamam).length, toplam: ts.length }; };
  function derinBaslat(id, giris, d) {
    if (!GR[id]) return;
    d = d || derinYeni(id, giris);
    const u = derinSonraki(id, d);
    if (!u) { api.toast('Bu konunun bütün bölümleri tamam ✓'); ses = { ekran: 'liste' }; return render(); }
    ses = { ekran: 'ueb', id, art: 'derin', giris: !!giris, set: [u], i: 0, erg: [], q: null, derin: d };
    render();
  }
  function ghostUebung(id, kod, ausser) {
    const all = uebungen(id).filter(u => u.teil === kod);
    const c = all.filter(u => u.n !== ausser); const havuz = c.length ? c : all;
    return havuz.length ? havuz[Math.floor(Math.random() * havuz.length)] : null;
  }
  // bugün vadesi gelen hayalet adımı (oturum içi adım 1'ler zamanı gelince)
  function hayaletHazir(t = now()) {
    const g = st().ghost;
    // adım 1: aynı oturumda ≥ 8 soru sonra; sayaç oturumla sıfırlandıysa (soruSayisi < q: başka oturum) hemen hazır (27.10 denetim: q 63'te kalan hayalet hiç gelmiyordu)
    const sq = api.soruSayisi();
    return Object.keys(g).filter(k => g[k].due <= t && (g[k].adim > 1 || sq < (g[k].q || 0) || sq - (g[k].q || 0) >= 8)).sort((a, b) => g[a].due - g[b].due);
  }

  // ---------- ana turda gramer sorusu (S2/S3) ----------
  // yalnız yazarak türler: seçeneksiz luecke, umform, ceviri, ordnen, fehler (text / dinle uzun ya da sesli: yok)
  const TUR_TUR = new Set(['luecke', 'umform', 'ceviri', 'ordnen', 'fehler']);
  const turUygun = u => TUR_TUR.has(u.tur) && !u.opt;
  const TUR_GUN = 3;   // bir vadeli konu turlarda günde en çok 3 kez (hayalet hariç)
  // son turdaki gramer soruları (log, notiz tur:akis; en yeni önce): { tur, ghost }
  const TUR_SON = 5;
  function turSon(n = TUR_SON) {
    const log = (api && api.S && api.S() && api.S().log) || [], out = [];
    for (let i = log.length - 1; i >= 0 && out.length < n; i--) {
      const e = log[i]; if (!e || e.modus !== 'gram' || !/^tur:akis/.test(e.notiz || '')) continue;
      const m = /(?:^| )tür:([a-z]+)/.exec(e.notiz); out.push({ tur: m ? m[1] : '', ghost: /(?:^| )ghost:/.test(e.notiz) });
    }
    return out;
  }
  // "hata bul" (fehler) turdaki gramerin en çok 1/3'ü (15.11; 8–14.11'de %38): son 5 tur sorusuyla birlikte bu soru fehler olursa oran ≤ 1/3 mü
  const fehlerTurIzin = () => { const s = turSon(); return (s.filter(x => x.tur === 'fehler').length + 1) * 3 <= s.length + 1; };
  // z: giriş seti yapılmamış konu z1 (yoksa z2); yeni / odak konu (kartsız ya da genç) z1–z2; kararlı konu z2–z3; diğer z2. fehlerYok: hata bul türü bu soruda yok
  function turUebung(id, teil, ausser, o = {}) {
    const tum = uebungen(id).filter(u => turUygun(u) && (!teil || u.teil === teil) && !(o.fehlerYok && u.tur === 'fehler'));
    let aday = tum.filter(u => u.n !== ausser); if (!aday.length) aday = tum;
    if (!aday.length) return null;
    // giriş setsiz konu: turda art arda 2 doğruya kadar z1 (B2 dosyalarında z1 çoğunlukla seçmeli: wahl / seçenekli boşluk — kural özetiyle
    // tanıma önce), sonra en alt yazarak zorluk (z2)
    if (o.giris) {
      if ((((st().konu[id] || {}).turV || {}).ok || 0) < 2) {
        const z1 = uebungen(id).filter(u => u.z === 1 && (turUygun(u) || u.tur === 'wahl' || (u.tur === 'luecke' && u.opt)) && (!teil || u.teil === teil) && u.n !== ausser && !(o.fehlerYok && u.tur === 'fehler'));
        // 4.12 (zweiteilig:8 beş kez, konjunktiv2-verg aynı 3 soru her gün): son 3 günde görülen z1 gelmez; taze z1 yoksa z2'ye geçilir
        const gs = konuSt(id).gesehen || {}, taze = a => a.filter(u => !gs[u.n] || now() - gs[u.n] > 3 * DAY);
        const z1y = taze(z1.filter(turUygun)), z1t = taze(z1); if (z1y.length || z1t.length) return secUebung(id, z1y.length ? z1y : z1t, new Set());
      }
      const z2g = aday.filter(u => u.z === 2); if (z2g.length) return secUebung(id, z2g, new Set());
    }
    const z = o.yeni ? [1, 2] : kararlilik(id) >= 4 ? [2, 3] : [2], zli = aday.filter(u => z.includes(u.z)), z2 = aday.filter(u => u.z >= 2);
    return secUebung(id, zli.length ? zli : z2.length ? z2 : aday, new Set());
  }
  const turSayi = (id, t) => { const x = (st().konu[id] || {}).tur; return x && x.g === gun(t) ? x.n : 0; };
  // turdaki gramer sorusunun kendi takvimi (12.11, Tuna: "Türkçeden gelen hatalarım yok, yine de her vakit çıkıyor"): turdaki cevap konu kartını
  // değiştirmediği için Gramer bölümünde tekrar edilmeyen açık konular hep vadeli kalıyor, en eski vadeli konu (tuerkisch-fallen) her turda başa geçiyordu.
  // Turda ipucusuz, itirazsız doğru → konu turlardan 2 / 4 / 8 / 16 gün çekilir (art arda doğru sayısıyla); küçük hata → 1 gün; yanlış → sıfırlanır, hemen uygun.
  const TUR_ARALIK = [2, 4, 8, 16];
  const turHazir = (id, t) => { const v = (st().konu[id] || {}).turV; return !(v && v.due > t); };
  // 4.12: kolay (z1 ya da kural / Türkçe ipucu açık) doğru ok'u artırır (giriş setsiz konu z2'ye geçsin) ama konuyu en çok 1 gün öteler
  function turVYaz(ks, urteil, itiraz, t, kolay) {
    const v = ks.turV || { ok: 0 };
    if (urteil === 'richtig' && !itiraz) { v.ok = (v.ok || 0) + 1; v.due = t + (kolay ? 1 : TUR_ARALIK[Math.min(v.ok, TUR_ARALIK.length) - 1]) * DAY; }
    else if (urteil === 'falsch') { v.ok = 0; v.due = 0; }
    else v.due = t + DAY;
    v.t = t; ks.turV = v;
  }
  // turdaki hayalet sınırları (15.11 sabah, E9; 8 günde turdaki gramerin %54'ü hayaletti, aynı konunun hayaleti günde 2–3 kez):
  // pay ≤ 1/3 (son HAY_PENCERE tur gramer sorusuyla birlikte), aynı konunun hayaleti turda günde ≤ 1, tuerkisch-fallen / TeKaMoLo haftada ≤ TH_HAFTA.
  // ks.hayT = turda sorulan hayalet zamanları (son 8 gün)
  const HAY_PENCERE = 8;
  const hayaletIzin = () => { const s = turSon(HAY_PENCERE); return (s.filter(x => x.ghost).length + 1) * 3 <= s.length + 1; };
  function turHayaletUygun(id, t) {
    const hs = ((st().konu[id] || {}).hayT || []).filter(x => x <= t);
    if (hs.some(x => gun(x) === gun(t))) return false;
    return !TUR_HAYALET.has(id) || hs.filter(x => t - x < 7 * DAY).length < TH_HAFTA;
  }
  let turCache = null, turEl = null, turOnceki = null;
  // turdaki normal (hayalet olmayan) soru adayı: tanıda biliyor / tuerkisch-fallen / TeKaMoLo değil (onlar yalnız hayalet) ve
  // ya yeni / odak (son 7 gün, kartı vadeli olmasa da) ya da kartı vadeli ya da kendiliğinden açılıp giriş seti yapılmamış (kartsız: turda
  // çalışılmaya devam eder); hepsinde 12.11 turV takvimi (turHazir)
  const turAday = (id, t) => { const k = st().konu[id]; return !yalnizHayalet(id) && acik(id) && !kapali(id) && (yeniOdak(id, t) || vadeliT(id, t) || (k.kaynak === 'oto' && !k.karte && k.acildi <= t)) && turHazir(id, t); };
  const TUR_EK_GUN = 2;
  const odakT = id => { const k = st().konu[id] || {}; return k.kaynak === 'oto' ? k.acildi || 0 : k.odak || 0; };
  const ekAday = (id, t) => !yalnizHayalet(id) && acik(id) && !kapali(id) && yeniOdak(id, t) && turSayi(id, t) < TUR_EK_GUN;
  // { konu, n, tur, ghost?, ek? } | null — haric = bu turda sorulan konular. Sıra: açık konuların hazır hayaletleri (önceki tur sorusu hayaletse ve
  // normal aday varsa önce normal: hayalet art arda en çok 1), sonra yeni / odak B2 konusu, sonra vadeli konular (turda az sorulan, turV'de az doğrulu,
  // B2 sırası, en eski vade). "Hata bul" en çok 1/3 (fehlerTurIzin).
  function turSorusu(t, haric) {
    if (!api || !Object.keys(GR).length) return null;
    t = t == null ? now() : t;
    otoAc(t);
    const h = new Set(haric || []), key = [...h].sort().join(','), c = turCache;
    if (c && c.key === key && Math.abs(t - c.t) < 10 * 60000 && !h.has(c.soru.konu) && (c.soru.ghost ? !!st().ghost[c.soru.ghost] : c.soru.ek ? ekAday(c.soru.konu, t) : turAday(c.soru.konu, t))) return c.soru;
    const fehlerYok = !fehlerTurIzin(), son = turSon(1)[0];
    let soru = null, normal = null;
    const normalBul = () => {
      if (normal !== null) return normal;
      const turOk = id => ((st().konu[id] || {}).turV || {}).ok || 0, grup = id => (yeniOdak(id, t) ? 0 : 1);
      const due = Object.keys(GR).filter(id => turAday(id, t) && !h.has(id) && turSayi(id, t) < TUR_GUN)
        .sort((a, b) => grup(a) - grup(b) || turSayi(a, t) - turSayi(b, t) || turOk(a) - turOk(b) || b2Rank(a) - b2Rank(b) || ((konuSt(a).karte || {}).due || 0) - ((konuSt(b).karte || {}).due || 0));
      for (const id of due) { const u = turUebung(id, null, null, { fehlerYok, giris: girisYok(id), yeni: grup(id) === 0 && kararlilik(id) < 4 && ((konuSt(id).turV || {}).ok || 0) < 2 }); if (u) return (normal = { konu: id, n: u.n, tur: u.tur }); }
      return (normal = false);
    };
    if (!(son && son.ghost && normalBul()) && hayaletIzin()) {
      for (const k of hayaletHazir(t)) {
        const [id, kod] = k.split(':');
        if (!GR[id] || !acik(id) || kapali(id) || h.has(id) || !turHayaletUygun(id, t)) continue;
        const u = turUebung(id, kod, st().ghost[k].son, { fehlerYok }); if (u) { soru = { konu: id, n: u.n, tur: u.tur, ghost: k }; break; }
      }
    }
    if (!soru) soru = normalBul() || null;
    // boş kalan yuva (hayalet sınırda, turV'ye göre hazır konu yok): son 7 günde açılan / odak B2 konusuna, turV beklemeden (günde ≤ TUR_EK_GUN; E9)
    if (!soru) {
      const ek = Object.keys(GR).filter(id => ekAday(id, t) && !h.has(id))
        .sort((a, b) => (girisYok(b) ? 1 : 0) - (girisYok(a) ? 1 : 0) || turSayi(a, t) - turSayi(b, t) || odakT(b) - odakT(a));
      for (const id of ek) { const u = turUebung(id, null, null, { fehlerYok, giris: girisYok(id), yeni: kararlilik(id) < 4 }); if (u) { soru = { konu: id, n: u.n, tur: u.tur, ek: true }; break; } }
    }
    turCache = soru ? { key, t, soru } : null;
    return soru;
  }
  // soruyu verilen kart elemanına çizer; Devam'dan sonra (doğruda 1,4 sn sonra kendiliğinden) bitti({ urteil, antwort, oneri }) çağrılır.
  // Log satırı, teil istatistiği ve hayalet burada; konu kartı, gün sayacı, xp, fx, tur sayacı app'te (bitti).
  function turRender(elm, soru, bitti) {
    const u = soru && GR[soru.konu] && (GR[soru.konu].uebungen || []).find(x => x.n === soru.n);
    if (!u || !elm) return false;
    if (!(ses && ses.art === 'tur')) turOnceki = ses;   // gramer bölümünde yarım kalan oturum korunur
    turEl = elm; turCache = null;
    ses = { ekran: 'ueb', id: soru.konu, art: 'tur', set: [u], i: 0, erg: [], q: null, turBitti: bitti, ghostKey: soru.ghost || null };
    renderUebung();
    return true;
  }
  const turAktif = () => !!(ses && ses.art === 'tur' && turEl);
  function turKlick(e) {
    if (!turAktif() || !e || !e.target || !e.target.closest) return false;
    const b = e.target.closest('[data-g]');
    if (!b || (turEl.contains && !turEl.contains(b))) return false;
    return klick(e);
  }
  const turTus = e => (turAktif() ? tus(e) : false);

  // ---------- cevap kontrolü ----------
  const norm = s => (s || '').replace(/[„“"«»”]/g, '').replace(/\s+/g, ' ').trim().replace(/\s*[.!?]+$/, '').replace(/\s+([,?.!])/g, '$1');
  // acikL: ae/oe/ue/ss yazımı ä/ö/ü/ß ile aynı (CLAUDE.md: "ae/oe/ue/ss tam doğru"); fold = acikL, virgülsüz.
  // (7.11 denetim: eski fold "ue"yi de "u"ya indiriyordu: neu ↔ neue, hatte ↔ haette eşit sayılıyordu; ae yazımı küçük hataydı)
  const acikL = s => String(s || '').toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss');
  const fold = s => acikL(s).replace(/,/g, '');
  // umlaut düşürme (Prüfung → Prufung): ä/ö/ü tek harfe iner (ae yazımı burada değil, o tam doğru)
  const uml0 = s => String(s || '').toLowerCase().replace(/ä/g, 'a').replace(/ö/g, 'o').replace(/ü/g, 'u').replace(/ß/g, 'ss');
  // umlautsuz yazılınca başka bir dilbilgisel biçim olan kelimeler (Konjunktiv II ↔ Präteritum, er/ihr-Präsens, tekil ↔ çoğul,
  // sıfat ↔ Komparativ): bunlarda umlaut farkı küçük hata değil, yanlış biçim (7.11, log: "Hattest" / "hatte" fast sayılıyordu)
  const UML_BICIM = new Set(('hatte hattest hatten hattet konnte konntest konnten konntet musste musstest mussten musstet durfte durftest durften durftet ' +
    'wurde wurdest wurden wurdet mochte mochtest mochten mochtet waren warst wart kamen kamst kamt gaben gabst gabt taten tatest tatet ' +
    'fahrt lauft schlaft tragt fallt wascht wachst lasst halt grabt ' +
    'mutter vater bruder tochter apfel garten vogel mantel laden ofen boden nagel').split(' '));
  const UML_SIFAT = { alt: 'ält', arm: 'ärm', groß: 'größ', hart: 'härt', jung: 'jüng', kalt: 'kält', klug: 'klüg', krank: 'kränk', kurz: 'kürz', lang: 'läng',
    nah: 'näh', scharf: 'schärf', schwach: 'schwäch', stark: 'stärk', warm: 'wärm', oft: 'öft', gesund: 'gesünd', dumm: 'dümm' };   // Komparativ / Superlativ gövdesi
  function umlautBaska(w, t) {
    const a = String(w || '').toLowerCase(), b = String(t || '').toLowerCase();
    if (!a || a === b || acikL(a) === acikL(b) || uml0(a) !== uml0(b)) return false;   // yalnız umlaut düşürme
    if (UML_BICIM.has(acikL(a))) return true;
    return Object.keys(UML_SIFAT).some(s => acikL(a).startsWith(acikL(s)) && b.startsWith(UML_SIFAT[s]) && /^e?(r|st)(e|en|em|er|es)?$/.test(b.slice(UML_SIFAT[s].length)));
  }
  // hitap zamiri (Sie / Ihnen / Ihr …) ↔ küçük harfli üçüncü çoğul (sie / ihnen / ihr): anlam değişir, büyük/küçük harf burada küçük hata
  const HITAP = new Set(['Sie', 'Ihnen', 'Ihr', 'Ihre', 'Ihren', 'Ihrem', 'Ihrer', 'Ihres']);
  const hitapFark = (w, t) => w !== t && acikL(w) === acikL(t) && (HITAP.has(t) || HITAP.has(w));
  // yer değiştirmeli Levenshtein (Situaiton = tek hata)
  function dlev(a, b) {
    const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
    for (let j = 1; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
    return d[a.length][b.length];
  }
  // tek kelimede yazım hatası mı (ek / çekim farkı değil): G.yakin 'yazim'; ya da aynı harfler yer değiştirmiş (Kläte, Aphoteke: ≥ 5 harf, ≤ 2 adım)
  const harfler = s => s.split('').sort().join('');
  // 5.12 (denetim): teil fiil / kelime biçimini sınıyorsa (etiket artikel/çekim, zaman, yardımcı fiil) hedef fiil biçiminde yalnız ünlü
  // farkı (Sprech ← Sprich, gebt ← gibt) yazım değil, sınanan kuralın hatası
  const unsuzIsk = x => acikL(String(x)).replace(/[aeiouy]/g, '');
  let bicimAktif = true;
  function yazimMi(w, t) {
    const a = String(w || ''), b = String(t || '');
    if (!a || !b || acikL(a) === acikL(b)) return false;
    if (bicimAktif && unsuzIsk(a) === unsuzIsk(b) && Gx() && Gx().fiilBicimiMi && Gx().fiilBicimiMi(b)) return false;
    const k = Gx() && Gx().yakin ? Gx().yakin(a, b) : null;
    if (k === 'yazim') return true;
    if (k === 'cekim') return false;
    const al = a.toLowerCase(), bl = b.toLowerCase();
    return bl.length >= 5 && harfler(al) === harfler(bl) && dlev(al, bl) <= 2;
  }
  // tek boşluk (parça): { s: 'richtig'|'fast'|'falsch', tag } · bas: boşluk cümle başında (büyük/küçük harf hiç sayılmaz)
  let iyelikSecim = false;
  function parcaPruef(giris, hedefler, bas) {
    const u = norm(giris);
    if (!u) return { s: 'falsch' };
    for (const h of hedefler) {
      const n = norm(h);
      if (u === n) return { s: 'richtig' };
      if (acikL(u) === acikL(n)) {   // büyük/küçük harf ya da ae/oe/ue/ss: doğru; hitap zamirinde (ihnen ↔ Ihnen) küçük hata
        const uw = u.split(' '), nw = n.split(' ');
        if (uw.some((w, i) => !(bas && i === 0) && hitapFark(w, nw[i] || ''))) return { s: 'fast', tag: 'büyük/küçük harf' };
        return { s: 'richtig' };
      }
    }
    // umlaut düşürme: küçük hata; umlautsuz biçim başka bir dilbilgisel biçimse (hatte ↔ hätte) yanlış
    for (const h of hedefler) {
      const n = norm(h);
      if (uml0(u) === uml0(n)) {
        const uw = u.split(' '), nw = n.split(' ');
        // 5.12: yalnız fiil / kelime biçimini sınayan teil'de (verbstellung'da "fahrt ← fährt" klavye kayması: küçük hata)
        if (bicimAktif && uw.some((w, i) => umlautBaska(w, nw[i]))) return { s: 'falsch', tag: 'umlaut (başka biçim)' };
        return { s: 'fast', tag: 'umlaut' };
      }
    }
    // kaynaşmış edat (im / in dem, zum / zu dem …): listede yoksa küçük hata (dilbilgisel olarak doğru, yalnız biçim)
    for (const h of hedefler) { if (kaynasAc(fold(u)) === kaynasAc(fold(norm(h)))) return { s: 'fast', tag: 'kaynaştırma' }; }
    // 5.12: iyelik gövdesi seçilecekken ("(sein · ihr)") gövde doğru, eki yanlış (seiner ← seine): iki adımın biri doğru → küçük hata
    if (iyelikSecim) for (const h of hedefler) {
      const IY = /^(mein|dein|sein|ihr|unser|euer|eur)(e|en|em|er|es)?$/, mu = IY.exec(acikL(u)), mh = IY.exec(acikL(norm(h)));
      if (mu && mh && mu[1] === mh[1] && (mu[2] || '') !== (mh[2] || '')) return { s: 'fast', tag: 'ek (gövde doğru)' };
    }
    // konuşma dili (FORMAT.md 4.7): Genitiv yerine von + Dativ, wegen / trotz / während + Dativ → doğru Almanca, yazı dilinde Genitiv: küçük hata
    for (const h of hedefler) { if (konusmaDili(u, h)) return { s: 'fast', tag: 'konuşma dili (yazıda Genitiv)' }; }
    // tek kelimede yazım hatası (Mnoaten, gleesen; 7.11 denetim: 574 denemenin 573'ü tam yanlıştı); ek / çekim farkı gramer hatası kalır
    for (const h of hedefler) {
      const uw = u.split(' '), nw = norm(h).split(' ');
      if (uw.length !== nw.length) continue;
      const fark = nw.map((t, i) => [uw[i], t]).filter(([w, t]) => acikL(w) !== acikL(t));
      if (fark.length === 1 && yazimMi(fark[0][0], fark[0][1])) return { s: 'fast', tag: 'yazım' };
    }
    return { s: 'falsch' };
  }
  // 28.10 (Tuna: "von meinen Eltern teknik olarak doğru değil mi"): Genitiv belirleyicisinin Dativ karşılıkları
  // boşluk başına: cümle başında mı (soru başı ya da . ! ? : „ sonrası)
  const bosBas = soru => {
    const seg = String(soru || '').split(/___(?:\s*\([^)]*\))?/);
    return seg.slice(0, -1).map((_, i) => { const once = seg.slice(0, i + 1).join('___').trim(); return !once || /[.!?:„“"]$/.test(once); });
  };
  // umform yönergesi belli bir başlangıç istiyorsa ("„Gestern“ ile başlayarak yeniden kur", "„Wegen“ ile başla"): o kelime(ler);
  // alternatiflerden biri onunla başlamıyorsa denetim yok
  function umformBas(u) {
    const hedef = (String(u.soru || '').split(' → ')[1] || '').trim();
    if (!hedef || !/ile başla/.test(umformYonerge(hedef))) return null;
    const bas = norm(hedef.replace(/\s*…$/, '').replace(/^„|“$/g, ''));
    return bas && u.cevap.every(c => acikL(norm(c)).startsWith(acikL(bas))) ? bas : null;
  }
  const GEN_DAT = { des: ['dem'], eines: ['einem'], keines: ['keinem'], dieses: ['diesem'], jedes: ['jedem'], der: ['der', 'den'], einer: ['einer'], keiner: ['keiner', 'keinen'], dieser: ['dieser', 'diesen'], jeder: ['jeder'] };
  const datVon = g => GEN_DAT[g] || ((m => m ? (m[2] === 'es' ? [m[1] + 'em'] : [m[1] + 'er', m[1] + 'en']) : null)(g.match(/^(mein|dein|sein|ihr|unser|eur)(es|er)$/)));
  const kokAyni = (a, b) => { const k = w => w.replace(/(es|en|s|n)$/, ''); return a === b || k(a) === b || a === k(b) || k(a) === k(b); };
  function konusmaDili(giris, hedef) {
    const a = fold(norm(giris)).split(' '), h = fold(norm(hedef)).split(' ');
    let ai, hi;
    if (a[0] === 'von' && a.length === h.length + 1 && h[0] !== 'von') { ai = 1; hi = 0; }
    else if (['wegen', 'trotz', 'waehrend', 'statt', 'innerhalb', 'ausserhalb'].includes(h[0]) && a[0] === h[0] && a.length === h.length) { ai = 1; hi = 1; }
    else return false;
    const d = datVon(h[hi] || ''); if (!d || !d.includes(a[ai])) return false;
    for (let i = 1; hi + i < h.length; i++) if (!kokAyni(a[ai + i] || '', h[hi + i])) return false;
    return true;
  }
  const KAYNAS = { im: 'in dem', ins: 'in das', am: 'an dem', ans: 'an das', zum: 'zu dem', zur: 'zu der', beim: 'bei dem', vom: 'von dem', aufs: 'auf das', uebers: 'ueber das', durchs: 'durch das', fuers: 'fuer das' };
  const kaynasAc = s => s.replace(/\b(im|ins|am|ans|zum|zur|beim|vom|aufs|uebers|durchs|fuers)\b/g, m => KAYNAS[m]);
  const Gx = () => (api && api.G) || root.G;
  // gramer alıştırmasında anlam zarfı / parçacığı eksik ya da fazla (noch, schon, auch …) yapı hatası değildir: küçük hata (28.10, Tuna:
  // "Ich weiß nicht, ob ich die Prüfung bestanden habe" — yalnız "noch" eksik — tam yanlış sayılıp konu testte zayıf çıkıyordu)
  const ZARF = new Set(['noch', 'schon', 'auch', 'nur', 'immer', 'gern', 'gerne', 'sehr', 'wirklich', 'leider', 'jetzt', 'heute', 'gestern', 'morgen', 'bald', 'mal', 'eigentlich', 'vielleicht', 'oft', 'wieder', 'endlich', 'gerade', 'bitte', 'schnell', 'genau', 'etwas', 'sogar']);   // dann / danach / zuerst / trotzdem / so / doch / ja konuların hedefi olabilir: listede değil
  const CEKIM = [['bin', 'bist', 'ist', 'sind', 'seid'], ['habe', 'hast', 'hat', 'haben', 'habt'], ['werde', 'wirst', 'wird', 'werden', 'werdet'], ['war', 'warst', 'waren', 'wart'], ['hatte', 'hattest', 'hatten', 'hattet'], ['kann', 'kannst', 'koennen', 'koennt'], ['muss', 'musst', 'muessen', 'muesst'], ['will', 'willst', 'wollen', 'wollt'], ['darf', 'darfst', 'duerfen', 'duerft'], ['soll', 'sollst', 'sollen', 'sollt'], ['moechte', 'moechtest', 'moechten', 'moechtet']].map(l => new Set(l));
  const zarfsiz = x => kaynasAc(fold(norm(x))).replace(/[.,!?;:„“"]/g, ' ').split(/\s+/).filter(w => w && !ZARF.has(w)).join(' ');
  // tam cümle (umform / ceviri / ordnen / fehler düzeltmesi): ana turdaki G.cumleKontrol (7.11; eskiden G.pruefen): geçerli başka diziliş
  // (Vorfeld, yan cümle önde) doğru, eksik virgül / nokta / büyük harf hata değil, etiketler kelime düzeyinde. Gramerde hedef yapı sınanır:
  // küçük hata yalnız yazım, umlaut, kaynaştırma (in dem → im), hitap zamirinde büyük/küçük harf, zarf eksik / fazla, özne–fiil uyumu;
  // artikel / çekim, yardımcı fiil, fiil yeri, kelime sırası, edat, dönüşlü zamir, eksik / yanlış kelime → yanlış.
  // Yalnız kelime sırası farkı (fiil yerinde: çekimli fiil 2. yerde / yan cümlede sonda) başka bir geçerli diziliş olabilir
  // (Dem Praktikanten habe ich …): sırayı sınayan teil'lerde (etiket kelime sırası / bağlaç: TeKaMoLo, Mittelfeld, bağlaçlar) yanlış,
  // diğerlerinde küçük hata. Teil bilinmiyorsa (DOM'suz test) yanlış.
  const KUCUK_T = new Set(['yazım', 'umlaut', 'kaynaştırma']);
  let konuOf = null;
  const siraSinar = u => {
    if (!konuOf) { konuOf = new Map(); Object.keys(GR).forEach(id => (GR[id].uebungen || []).forEach(x => konuOf.set(x, id))); }
    const g = GR[konuOf.get(u)]; if (!g) return true;
    const e = ((g.teile || {})[u.teil] || {}).etiket || g.kopf.etiket;
    return e === 'kelime sırası' || e === 'bağlaç';
  };
  // art arda aynı kelime (Ich habe mir die die Ausstellung …): ikincisi atılır; virgülle ayrılan tekrar (…, die die) kalır
  function tekrarAt(giris) {
    const w = String(giris || '').trim().split(/\s+/), out = [];
    w.forEach(x => { const o = out[out.length - 1]; if (o && !/[,.;:!?]$/.test(o) && acikL(o.replace(/^[„“"«»(]+/, '')) === acikL(x.replace(/[.,!?;:„“"«»)]+$/, ''))) return; out.push(x); });
    return out.length === w.length ? null : out.join(' ');
  }
  // özne–fiil uyumu (12.11, log 11.11 20:33:15 "Am Wochenende besuche meine Familie mich"): tek fark aynı fiilin aynı zamandaki başka
  // kişi çekimi (G.kisiCekimi); hedef kelime mastar / Partizip yerindeyse ("Ich muss heute arbeite") değil
  function kisiUyum(giris, alts) {
    const Gq = Gx(); if (!Gq || !Gq.kisiCekimi) return false;
    const ham = x => norm(x).replace(/[.!?;:„“"«»()]/g, ' ').replace(/,/g, ' , ').split(/\s+/).filter(Boolean);
    const gh = ham(giris).filter(w => w !== ',');
    return alts.some(a => {
      const kel = [], seg = []; let sg = 0;
      ham(a).forEach(x => { if (x === ',') sg++; else { kel.push(x); seg.push(sg); } });
      if (kel.length !== gh.length) return false;
      const fark = kel.map((_, i) => i).filter(i => acikL(kel[i]) !== acikL(gh[i]));
      return fark.length === 1 && Gq.kisiCekimi(gh[fark[0]], kel[fark[0]], { kelimeler: kel, seg, i: fark[0] });
    });
  }
  // kip konuları (15.11, B2 içerik ajanı: Konjunktiv I yerine Indikativ "sie hat" özne uyumu / yazım diye küçük hata alıyordu): bu konularda
  // aynı fiilin başka çekimi konunun asıl hatasıdır → yanlış ('fiil biçimi (kip)')
  const KIP_KONU = new Set(['konjunktiv1', 'konjunktiv2', 'konjunktiv2-verg']);
  let kipAktif = false;
  function kipHatasi(giris, alts) {
    const Gq = Gx(); if (!Gq || !Gq.kelimeSinifi) return false;
    const ham = x => norm(x).replace(/[.,!?;:„“"]/g, ' ').split(/\s+/).filter(Boolean);
    const gh = ham(giris);
    return alts.map(ham).some(h => { if (h.length !== gh.length) return false; const f = h.map((w, i) => [gh[i], w]).filter(([x, w]) => acikL(x) !== acikL(w)); return f.length === 1 && Gq.kelimeSinifi(f[0][0], f[0][1]) === 'cekim'; });
  }
  function cumlePruef(giris, alts, siraSert = true, tekrarsiz) {
    const x = cumlePruef0(giris, alts, siraSert, tekrarsiz);
    if (kipAktif && x.urteil === 'fast' && ((x.tags || []).some(t => /özne uyumu/.test(t)) || kipHatasi(giris, alts))) return { urteil: 'falsch', tags: ['fiil biçimi (kip)'], diff: x.diff };
    return x;
  }
  function cumlePruef0(giris, alts, siraSert = true, tekrarsiz) {
    const r = Gx().cumleKontrol(giris, alts), diff = r.diff || [];
    const sonuc = (urteil, tags) => ({ urteil, tags, diff });
    // kelime tekrarı (12.11, log 10.11 18:20:32 "die die"): tekrar atılınca doğruysa küçük hata (yazım), itirazsız da
    if (r.urteil !== 'richtig' && !tekrarsiz) { const t = tekrarAt(giris); if (t && cumlePruef(t, alts, siraSert, true).urteil === 'richtig') return sonuc('fast', ['yazım', 'kelime tekrarı']); }
    // (Sie / sie hariç: cümle ya da bölüm başındaki özne "Sie" geçerli dizilişte ortaya gelir: Weil sie …, war sie krank)
    const hitap = diff.some((x, i) => x.t === 'ok' && i > 0 && acikL(x.d) !== 'sie' && hitapFark(x.w || '', x.d || ''));
    // umlautsuz biçim başka bir dilbilgisel biçim (hätte → hatte, würde → wurde): yanlış
    if (bicimAktif && diff.some(x => x.w && x.d && umlautBaska(x.w, x.d))) return sonuc('falsch', ['umlaut (başka biçim)']);
    if (r.urteil === 'richtig') return hitap ? sonuc('fast', ['büyük/küçük harf']) : sonuc('richtig', []);
    const tags = (r.tags || []).filter(t => t !== 'büyük/küçük harf');
    if (r.urteil === 'fast' && tags.length && tags.every(t => KUCUK_T.has(t) || (!siraSert && t === 'kelime sırası'))) return sonuc('fast', hitap ? tags.concat('büyük/küçük harf') : tags);
    // tek fark aynı fiilin başka kişi çekimi (sind → ist, hat → haben …): özne–fiil uyumu hatası, hedef yapı doğru → küçük hata
    // (28.10, Tuna: "Diese Aufgabe sind nicht lösbar" -bar alıştırmasında tam yanlış + yanlış etiket "yardımcı fiil" alıyordu)
    const tk = x => kaynasAc(fold(norm(x))).replace(/[.,!?;:„“"]/g, ' ').split(/\s+/).filter(Boolean);
    const g = tk(giris), cek = alts.map(tk).find(h => h.length === g.length && h.filter((w, i) => w !== g[i]).length === 1);
    if (cek) {
      const i = cek.findIndex((w, j) => w !== g[j]);
      if (CEKIM.some(c => c.has(cek[i]) && c.has(g[i])) || kisiUyum(giris, alts)) return sonuc('fast', ['fiil çekimi (özne uyumu)']);
      // tek kelimede harf kayması (Aphoteke: G.yakin ≥ 10 harf ister): aynı harfler, ≤ 2 adım → yazım
      const ham = x => norm(x).replace(/[.,!?;:„“"]/g, ' ').split(/\s+/).filter(Boolean);
      const gh = ham(giris), yz = alts.map(ham).find(h => h.length === gh.length && h.filter((w, j) => acikL(w) !== acikL(gh[j])).length === 1);
      if (yz) { const j = yz.findIndex((w, k) => acikL(w) !== acikL(gh[k])); if (yazimMi(gh[j], yz[j])) return sonuc('fast', ['yazım']); }
    }
    // gramer alıştırmasında anlam zarfı / parçacığı eksik ya da fazla (noch, schon, auch …) yapı hatası değil: küçük hata (28.10)
    // (yalnız gerçekten eksik / fazla: yeri değişmiş zarf "Ich gestern bin …" kelime sırası hatasıdır)
    const ga = norm(giris).split(/\s+/).length, za = alts.find(a => zarfsiz(a) === zarfsiz(giris) && norm(a).split(/\s+/).length !== ga);
    if (za) return sonuc('fast', [norm(za).split(/\s+/).length > ga ? 'eksik kelime' : 'fazla kelime', 'zarf']);
    return sonuc('falsch', tags.length ? tags : ['farklı cümle']);
  }
  function lev(a, b) {
    const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
    for (let j = 1; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return d[a.length][b.length];
  }
  // dinle: noktalama ve büyük/küçük harf yok sayılır; umlaut/ß yazımı ya da uzun kelimede (≥ 5 harf, son iki harf aynı = çekim değil) tek harf → fast
  const dinleNorm = s => String(s || '').replace(/[.,!?;:„“”"«»–]/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase();
  function dinlePruef(giris, alts) {
    const u = dinleNorm(giris), hs = alts.map(dinleNorm);
    if (hs.includes(u) || hs.some(h => acikL(h) === acikL(u))) return { urteil: 'richtig', tags: [] };   // ae/oe/ue/ss da doğru
    for (const h of hs) if (uml0(u) === uml0(h)) {
      const uw = u.split(' '), hw = h.split(' ');
      return uw.some((w, i) => umlautBaska(w, hw[i])) ? { urteil: 'falsch', tags: ['umlaut (başka biçim)'] } : { urteil: 'fast', tags: ['umlaut'] };
    }
    const ut = u.split(' ');
    for (const h of hs) {
      const ht = h.split(' ');
      if (ht.length !== ut.length) continue;
      const fark = ht.map((t, i) => [ut[i], t]).filter(([x, t]) => acikL(x) !== acikL(t));
      if (fark.length === 1) { const [x, t] = fark[0]; if ((t.length >= 5 && lev(x, t) === 1 && x.slice(-2) === t.slice(-2)) || yazimMi(x, t)) return { urteil: 'fast', tags: ['yazım'] }; }
    }
    // yanlış: etiketler ana turun cümle kontrolünden (kelime düzeyinde; anlamsız cevapta "farklı cümle")
    const r = Gx().cumleKontrol(giris, alts);
    const tags = (r.tags || []).filter(t => t !== 'yazım' && t !== 'umlaut' && t !== 'büyük/küçük harf');
    return { urteil: 'falsch', tags: tags.length ? tags : ['farklı'] };
  }
  // ordnen (12.11, log 8.11 06:06:10 "den roten Rock schöner als den blauen"): sırayı sınamayan teil'de aynı yapıdaki iki eş değer kelimenin
  // yer değiştirmesi doğru. Dar kural: tam olarak iki kelime yer değiştirmiş, ikisi de aynı belirleyiciden (den … den) sonra gelen, aynı ekli
  // sıfat (küçük harf, içerik kelimesi, -e / -en / -er / -es / -em). İsim, fiil, zamir, edat yer değiştirmesi kabul edilmez (anlam / hâl değişir).
  const ES_DET = /^(der|die|das|den|dem|des|ein|eine|einen|einem|einer|eines|kein(e|en|em|er|es)?|mein(e|en|em|er|es)?|dein(e|en|em|er|es)?|sein(e|en|em|er|es)?|ihr(e|en|em|er|es)?|unser(e|en|em|er|es)?|eur(e|en|em|er|es)|dies(e|er|es|en|em)|jed(e|er|es|en|em)|welch(e|er|es|en|em))$/;
  const ES_DEGIL = new Set(['andere', 'anderen', 'anderer', 'anderes', 'anderem', 'gleiche', 'gleichen', 'selbe', 'selben', 'naechste', 'naechsten', 'letzte', 'letzten', 'erste', 'ersten', 'zweite', 'zweiten', 'beiden', 'beide', 'meisten', 'ganze', 'ganzen']);
  function esDeger(h, i, j) {
    if (i < 1 || j < 1 || acikL(h[i - 1]) !== acikL(h[j - 1]) || !ES_DET.test(acikL(h[i - 1]))) return false;
    const sif = w => /^[a-zäöüß]{3,}$/.test(w) && /(e|en|er|es|em)$/.test(w) && !ES_DEGIL.has(acikL(w));
    if (!sif(h[i]) || !sif(h[j])) return false;
    const ek = w => w.match(/(en|er|es|em|e)$/)[1];
    return ek(h[i]) === ek(h[j]);
  }
  function esTakas(giris, alts) {
    const tk = x => norm(x).replace(/[.!?,]/g, ' ').split(/\s+/).filter(Boolean);
    const g = tk(giris);
    return alts.some(a => {
      const h = tk(a);
      if (h.length !== g.length) return false;
      const f = h.map((_, i) => i).filter(i => acikL(h[i]) !== acikL(g[i]));
      return f.length === 2 && acikL(h[f[0]]) === acikL(g[f[1]]) && acikL(h[f[1]]) === acikL(g[f[0]]) && esDeger(h, f[0], f[1]);
    });
  }
  // tek giriş noktası (DOM'suz; testten çağrılır). giris türüne göre:
  // wahl / seçenekli luecke: seçilen metin · luecke / text: boşluk girişleri dizisi · ordnen / umform / ceviri / dinle: cümle
  // eslestir: dizi, giris[i] = sol i'ye eşlenen sağ öğenin dosyadaki sırası (null = eşlenmedi) · kategori: { öğe: grup sırası }
  const uKonu = u => { const kur = () => { konuOf = new Map(); Object.keys(GR).forEach(id => (GR[id].uebungen || []).forEach(x => konuOf.set(x, id))); }; if (!konuOf) kur(); if (!konuOf.has(u)) kur(); return konuOf.get(u); };
  // teil'in etiketi (FORMAT.md: o teil'de sınanan hata türü): biçim (artikel/çekim, zaman, yardımcı fiil) sınanıyor mu
  const teilEtiket = u => { const g = GR[uKonu(u)]; return g ? (((g.teile || {})[u.teil] || {}).etiket || g.kopf.etiket || '') : ''; };
  const BICIM_ET = new Set(['artikel/çekim', 'zaman', 'yardımcı fiil', '']);
  // Türkçe klavye (1.1.2027): İ → I, ı → i (Almancada yok; "Zİel")
  const trK = x => typeof x === 'string' ? x.replace(/İ/g, 'I').replace(/ı/g, 'i').replace(/\u0307/g, '') : Array.isArray(x) ? x.map(y => typeof y === 'string' ? trK(y) : y) : x;
  function pruef(u, giris) {
    // yalnız yazılan Almanca cevapta (seçmeli türlerin şıkları Türkçe olabilir: "Hadi birlikte yemek yapalım!")
    if ((u.tur === 'luecke' && !u.opt) || ['text', 'ceviri', 'umform', 'dinle'].includes(u.tur)) giris = trK(giris);
    kipAktif = KIP_KONU.has(uKonu(u)); bicimAktif = BICIM_ET.has(teilEtiket(u));
    iyelikSecim = /\((?:[^()]*\b(?:mein|dein|sein|ihr|unser|euer)\b[^()]*·[^()]*\b(?:mein|dein|sein|ihr|unser|euer)\b[^()]*)\)/.test(String(u.soru || ''));
    try { return pruef0(u, giris); } finally { kipAktif = false; bicimAktif = true; iyelikSecim = false; }
  }
  // 5.12 (denetim d8): tam cümlede TEK hata var ve o hata teil'in sınadığı türden değilse küçük hata. Sayılanlar: artikel / edat gibi
  // işlev kelimesinin yanlışı ya da eksik edat (… nicht den Sport ← zum Sport; als München ← als in München), aynı fiilin başka biçimi
  // (heiratet ← geheiratet), kısa kelimede tek harf (Ome ← Oma). Eksik fiil, yanlış içerik kelimesi, kelime sırası sayılmaz.
  const ISLEV_ART = /^(der|die|das|den|dem|des|ein|eine|einen|einem|einer|eines|kein\w*|mein\w*|dein\w*|sein\w*|ihr\w*|unser\w*|eur\w*)$/i;
  const ISLEV_EDAT = /^(an|auf|in|ueber|unter|vor|hinter|neben|zwischen|mit|nach|zu|von|bei|aus|seit|fuer|um|gegen|ohne|durch|am|im|zum|zur|vom|beim|ans|ins|aufs)$/i;
  function konuDisiTek(u, r) {
    const d = (r.diff || []).filter(x => x.t !== 'ok' && !(x.t === 'yazim'));
    if (d.length !== 1) return null;
    const x = d[0], et = teilEtiket(u), w = acikL(x.w || ''), h = acikL(x.d || ''), Gq = Gx();
    const artT = et === 'artikel/çekim' || et === 'hâl', edatT = et === 'edat' || et === 'hâl', bicimT = BICIM_ET.has(et);
    if (x.t === 'yanlis' && w && h) {
      if (ISLEV_ART.test(w) && ISLEV_ART.test(h)) return artT ? null : 'artikel/çekim';
      // 1.1.2027 (denetim, g:wortbildung:34: "Danke für ihre Einladung" ← deine): iyelik kişisi farklı, eki aynı (deine / ihre / Ihre / eure) ve
      // teil iyelik / artikel sınamıyorsa konu dışı tek hata
      { const IY = /^(mein|dein|sein|ihr|unser|euer|eur)(e|en|em|er|es)?$/, mw = IY.exec(w), mh = IY.exec(h);
        if (mw && mh && (mw[2] || '') === (mh[2] || '') && mw[1] !== mh[1]) return artT || iyelikSecim ? null : 'iyelik'; }
      if ((ISLEV_EDAT.test(w) || ISLEV_ART.test(w)) && ISLEV_EDAT.test(h)) return edatT || (ISLEV_ART.test(w) && artT) ? null : 'edat';
      if (Gq && Gq.aileAyni && Gq.aileAyni(x.w, x.d)) return bicimT ? null : 'fiil biçimi';
      if (h.length <= 4 && h.length >= 3 && w[0] === h[0] && dlev(w, h) === 1 && !(Gq && Gq.fiilBicimiMi && Gq.fiilBicimiMi(x.d))) return 'yazım';
      return null;
    }
    if (x.t === 'eksik' && h && ISLEV_EDAT.test(h)) return edatT ? null : 'edat';
    return null;
  }
  function pruef0(u, giris) {
    const T = u.tur;
    if (T === 'wahl' || (T === 'luecke' && u.opt)) return { urteil: u.cevap.includes(giris) ? 'richtig' : 'falsch', tags: [], antwort: String(giris == null ? '' : giris) };
    if (T === 'luecke' || T === 'text') {
      const parcalar = (giris || []).map(x => (x == null ? '' : String(x)).trim());
      const basta = bosBas(u.soru);   // boşluk cümle başında mı (büyük/küçük harf orada hiç sayılmaz)
      let hedef, sn;
      if (T === 'text') { hedef = u.parcalar; sn = parcalar.map((p, i) => parcaPruef(p, hedef[i] || [], basta[i])); }
      else {
        // luecke: her alternatif TAM bir set ("habe ; gearbeitet / bin ; gegangen"); setler karışmasın diye en iyi uyan set seçilir
        const puan = d => d.reduce((a, x) => a + (x.s === 'richtig' ? 2 : x.s === 'fast' ? 1 : 0), 0);
        let enIyi = null;
        for (const c of u.cevap) { const set = c.split(' ; '); const d = parcalar.map((p, i) => parcaPruef(p, [set[i] || ''], basta[i])); if (!enIyi || puan(d) > puan(enIyi.d)) enIyi = { d, set }; }
        sn = enIyi ? enIyi.d : []; hedef = (enIyi ? enIyi.set : []).map(x => [x]);
        // 5.12 (doğrulama): sıra / yapı sınayan teil'de çok kelimeli boşlukta tek artikel biçimi farkı (in der Türkei ← in die Türkei,
        // öbek soruda verilmiş) konu dışı tek hata: küçük hata. Artikel / hâl / edat / biçim sınayan teil'de katı kalır.
        const et = teilEtiket(u), yanlis = sn.map((x, i) => (x.s === 'falsch' ? i : -1)).filter(i => i >= 0);
        if (yanlis.length === 1 && !(BICIM_ET.has(et) || et === 'hâl' || et === 'edat')) {
          const i = yanlis[0], wa = acikL(norm(parcalar[i])).split(/\s+/), wh = acikL(norm(String((hedef[i] || [])[0] || ''))).split(/\s+/);
          const f = wa.length >= 2 && wa.length === wh.length ? wa.map((w, k) => [w, wh[k]]).filter(x => x[0] !== x[1]) : [];
          if (f.length === 1 && ISLEV_ART.test(f[0][0]) && ISLEV_ART.test(f[0][1])) sn[i] = { s: 'fast', tag: 'artikel/çekim' };
        }
      }
      const detay = sn.map(x => x.s), n = (hedef || []).length || 1;
      // text: boşlukların en az üçte ikisi doğru ya da küçük hatalı → küçük hata (7.11; eskiden yarısı yeterdi: 4 dönüşlü zamirin 2'si yanlış "fast")
      const urteil = detay.length === n && detay.every(x => x === 'richtig') ? 'richtig'
        : T === 'luecke' ? (detay.every(x => x !== 'falsch') ? 'fast' : 'falsch')
        : detay.filter(x => x !== 'falsch').length / n >= 2 / 3 - 1e-9 ? 'fast' : 'falsch';
      // etiket yalnız gerçek küçük hata türü (yazım, umlaut, kaynaştırma, hitap harfi, konuşma dili) ya da umlautla başka biçim
      const tags = [...new Set(sn.filter(x => x.tag && (x.s === 'fast' || x.s === 'falsch')).map(x => x.tag))];
      return { urteil, tags, antwort: parcalar.join(' ; '), detay };
    }
    if (T === 'ordnen' || T === 'umform' || T === 'ceviri') {
      // ordnen'de parçalar boşlukla birleşir, virgül girilemez: virgül iki tarafta da yok sayılır (eskiden virgüllü her ordnen cevabı yanlış çıkıyordu)
      const antwort = String(giris || ''), virgulsuz = x => x.replace(/\s*,\s*/g, ' ').replace(/\s+/g, ' ').trim();
      // 5.12 (denetim: "es geht besser wieder meiner Oma" küçük hata alıyordu): sıralama alıştırmasının tek işi diziliş; geçerli başka
      // dizilişler (alternatifler, G.cumleKontrol varyantları, esTakas) doğru, gerisi yanlış
      const r = T === 'ordnen' ? cumlePruef(virgulsuz(antwort), u.cevap.map(virgulsuz), true) : cumlePruef(antwort, u.cevap, siraSinar(u));
      if (T !== 'ordnen' && r.urteil === 'falsch') { const y = konuDisiTek(u, r); if (y && !(umformBas(u) && !acikL(norm(antwort)).startsWith(acikL(umformBas(u))))) return { urteil: 'fast', tags: [y, 'tek hata (konu dışı)'], antwort }; }
      if (T === 'ordnen' && r.urteil === 'fast' && r.tags.every(t => t === 'büyük/küçük harf')) r.urteil = 'richtig';
      if (T === 'ordnen' && r.urteil !== 'richtig' && !siraSinar(u) && esTakas(virgulsuz(antwort), u.cevap.map(virgulsuz))) return { urteil: 'richtig', tags: [], antwort };
      // "„Gestern“ ile başlayarak yeniden kur": cümle istenen kelimeyle başlamıyorsa (başka geçerli diziliş de olsa) dönüştürme yapılmamış
      if (T === 'umform' && r.urteil !== 'falsch') {
        const bas = umformBas(u);
        if (bas && !acikL(norm(antwort)).startsWith(acikL(bas))) return { urteil: 'falsch', tags: ['kelime sırası'], antwort };
      }
      return { urteil: r.urteil, tags: r.tags, antwort };
    }
    if (T === 'dinle') { const r = dinlePruef(giris, u.cevap); return { urteil: r.urteil, tags: r.tags, antwort: String(giris || '') }; }
    if (T === 'eslestir') {
      const g = giris || [], detay = u.sol.map((_, i) => g[i] === i), yanlis = detay.filter(x => !x).length;
      // bir karışıklık (iki eşin yer değiştirmesi = 2 yanlış eş) küçük hata
      return { urteil: yanlis === 0 ? 'richtig' : yanlis <= 2 ? 'fast' : 'falsch', tags: [], detay,
        antwort: u.sol.map((s, i) => `${s} → ${g[i] != null && u.sag[g[i]] != null ? u.sag[g[i]] : '—'}`).join(' ;; ') };
    }
    if (T === 'kategori') {
      const g = giris || {}, hepsi = u.gruplar.flatMap((gr, gi) => gr.oge.map(o => ({ o, gi })));
      const yanlis = hepsi.filter(x => g[x.o] !== x.gi).length;
      return { urteil: yanlis === 0 ? 'richtig' : yanlis === 1 ? 'fast' : 'falsch', tags: [], detay: hepsi.map(x => g[x.o] === x.gi),
        antwort: u.gruplar.map((gr, gi) => `${gr.ad}: ${hepsi.filter(x => g[x.o] === gi).map(x => x.o).join(', ')}`).join(' ;; ') };
    }
    return { urteil: 'falsch', tags: [], antwort: String(giris || '') };
  }
  // "Hatayı bul": dokunulduğunda doğru sayılan kelimeler (küçük harf, noktalamasız). Hata aralığı ("einen neue") doğru cümlede de geçen
  // kelimeler içeriyorsa yalnız değişen kelime(ler) (neue) doğru; aralığın bütün kelimeleri doğru cümlede varsa (sıra / fazla kelime hatası:
  // "ich gehe") aralığın hepsi. (7.11, log: "einen neue"de doğru "einen"e dokunmak doğru sayıldı)
  const fTemiz = s => String(s || '').replace(/^[„“"«»(]+|[.,!?;:„“"«»)]+$/g, '').toLowerCase();
  function fehlerIzin(u) {
    const hw = String(u.hata || '').split(/\s+/).map(fTemiz).filter(Boolean);
    if (!hw.length || u.hata === '-') return new Set();
    const ws = u.soru.split(/\s+/).map(fTemiz).filter(Boolean), cs = String(u.cevap[0] || '').split(/\s+/).map(fTemiz).filter(Boolean);
    let bas = -1; for (let i = 0; i + hw.length <= ws.length; i++) if (hw.every((h, k) => ws[i + k] === h)) { bas = i; break; }
    if (bas < 0) return new Set(hw);
    // saf kelime sırası hatası (12.11, log 9.11 18:22:07 TeKaMoLo:47 "morgen"): soru ile doğru cümle aynı kelimeler; yeri değişen bölgenin
    // (ilk farklı konumdan son farklı konuma) yerinde durmayan bütün kelimeleri doğru; bölge dışında ve yerinde duranlar değil
    const sirala = a => a.slice().sort().join(' ');
    let bolge = null;
    u.cevap.forEach(c => {
      const ct = String(c || '').split(/\s+/).map(fTemiz).filter(Boolean);
      if (ct.length !== ws.length || sirala(ct) !== sirala(ws)) return;
      const f = ws.map((_, i) => i).filter(i => ws[i] !== ct[i]);
      if (!f.length) return;
      const b = new Set(); for (let i = f[0]; i <= f[f.length - 1]; i++) if (ws[i] !== ct[i]) b.add(ws[i]);
      if (!bolge || b.size < bolge.size) bolge = b;
    });
    if (bolge) return new Set([...hw, ...bolge]);
    if (hw.every(h => cs.includes(h))) return new Set(hw);
    // soru ↔ doğru cümle LCS: aralıkta eşleşmeyen (değişmiş) kelimeler
    const L = Array.from({ length: ws.length + 1 }, () => new Array(cs.length + 1).fill(0));
    for (let i = ws.length - 1; i >= 0; i--) for (let j = cs.length - 1; j >= 0; j--) L[i][j] = ws[i] === cs[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
    const ayni = new Set(); for (let i = 0, j = 0; i < ws.length && j < cs.length;) { if (ws[i] === cs[j]) { ayni.add(i); i++; j++; } else if (L[i + 1][j] >= L[i][j + 1]) i++; else j++; }
    const deg = hw.filter((_, k) => !ayni.has(bas + k));
    return new Set(deg.length ? deg : hw);
  }
  // log'daki loesung: antwort ile aynı biçimde
  const loesung = u => u.tur === 'eslestir' ? u.sol.map((s, i) => `${s} → ${u.sag[i]}`).join(' ;; ') : u.cevap[0];
  // text: boşlukları doldurulmuş düz metin (ses ve düzeltme için)
  const textDolu = (u, f) => { let i = 0; return u.soru.replace(/___(\s*\([^)]*\))?/g, () => f(u.parcalar[i++] || [''])); };

  // ---------- oturum ----------
  let ses = null;  // { ekran: 'liste'|'tanit'|'ueb', id, set: [...], i, art: 'giris'|'tekrar'|'ghost'|'kontrast', erg: [], q }
  const reset = () => { ses = null; };
  const el = () => (ses && ses.art === 'tur' && turEl ? turEl : api.kart());
  const esc = s => api.esc(s == null ? '' : String(s));
  const de = s => api.deHTML(s == null ? '' : String(s));
  // "-e mi -en mi?": ek başındaki tire satır sonunda kopmasın (bölünmez tire)
  const tire = s => String(s == null ? '' : s).replace(/(^|[\s(/„"])-(?=\p{L})/gu, '$1\u2011');
  const karistir = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

  function render() {
    // turda yarım kalmış gramer sorusu gramer bölümünde çizilmesin (27.10 denetim: Devam'dan sonra kart donuyordu): bölümün kendi oturumuna dön
    if (ses && ses.art === 'tur') { ses = turOnceki; turOnceki = null; turEl = null; }
    if (!ses) ses = { ekran: 'liste' };
    api.durum('');
    if (ses.ekran === 'liste') return renderListe();
    if (ses.ekran === 'tanit') return renderTanit();
    if (ses.ekran === 'ueb') return renderUebung();
    if (ses.ekran === 'son') return renderSon();
    if (ses.ekran === 'tani-giris') return renderTaniGiris();
    if (ses.ekran === 'tani-son') return renderTaniSon();
  }
  // içerikteki "doğrulanmadı" işareti (?) öğrenciye gösterilmez
  const kapTemiz = s => String(s || '').replace(/\s*\?/g, '');
  // 4.12: ä ö ü ß düğmeleri (uygulamanın UMLAUT_IC'i; "a:" → ä kısayolu uygulamada, .g-inp kutularında da)
  const uml = () => (api && api.umlaut) || '';
  // ---- konu listesi ----
  function renderListe() {
    const ids = Object.keys(GR);
    if (!ids.length) { el().innerHTML = '<div class="bos">Gramer içeriği yok.</div>'; return; }
    otoAc();
    const sp = sprintAktif(), td = taniDurum(), by = bugunYeni();
    // 15.11: kendiliğinden açılan (giriş seti bekleyen) B2 konuları ve odak konu en üstte; tekrar listesi vadeliSirali (tuerkisch-fallen / TeKaMoLo sonda)
    const bekle = ids.filter(id => { const k = st().konu[id]; return k && k.acildi && k.kaynak === 'oto' && !k.karte && !kapali(id); }).sort((a, b) => st().konu[b].acildi - st().konu[a].acildi);
    const odak = ids.filter(id => { const k = st().konu[id]; return k && k.odak && yeniOdak(id, now()) && !kapali(id); });
    const b2ler = ids.filter(kapali);   // 20.11: B1 seviyesinde B2 konuları ayrı başlıkta, yalnız kural
    const due = vadeliSirali(), ac = ids.filter(id => acik(id) && !vadeli(id) && !bekle.includes(id) && !odak.includes(id) && !kapali(id)).sort((a, b) => (TUR_HAYALET.has(a) ? 1 : 0) - (TUR_HAYALET.has(b) ? 1 : 0)), yeni = sp ? sprintSira().filter(id => !acik(id) && taniSonuc(id) !== 'biliyor' && !kapali(id)) : yeniSira();
    const ghosts = hayaletHazir();
    const pil = id => { const Sg = kararlilik(id); return !acik(id) ? (taniSonuc(id) === 'zayif' ? '<span class="durum-pil schwach">testte zayıf</span>' : '') : vadeli(id) ? '<span class="durum-pil schwach">tekrar</span>' : Sg >= 21 ? '<span class="durum-pil sitzt">oturdu</span>' : '<span class="durum-pil lernt">öğreniliyor</span>'; };
    const satir = (id, btn) => { const k = GR[id].kopf; return `<div class="oge g-oge"><span class="de">${esc(k.titel)}${k.goethe.stufe === 3 ? ' <span class="soluk">★ sınavda şart</span>' : ''}</span><span class="tr">${esc(k.tr)}${k.kapitel ? ` · <span class="soluk">${esc(kapTemiz(k.kapitel))}</span>` : ''}</span><span class="yan">${pil(id)} ${btn}</span></div>`; };
    const h = [`<div class="tur"><span class="yeni">gramer</span><span>konu başına kısa kural + alıştırma · yanlışlar kısa aralıkla geri gelir</span></div>`];
    if (!td.bitti) h.push(`<div class="kural">📝 Gramer testi: ${td.yapilan}/${td.toplam} konu · bildiğin konular açılır, bilmediklerin sırayla öğretilir <button class="btn mini ana" data-g="tani" type="button">${td.yapilan ? 'Devam et' : 'Başla'}</button></div>`);
    if (sp) h.push(`<div class="sira"><button class="btn${bugunYapildi() ? '' : ' ana'}" data-g="blok" type="button">${bugunYapildi() ? '✓ ' : ''}Günün gramer bloğu${!td.bitti ? ' · test' : by && !(acik(by) && konuSt(by).karte) ? ' · yeni: ' + esc(GR[by].kopf.titel) : ''}</button></div>`);
    if (ghosts.length) h.push(`<div class="kural">⚡ ${ghosts.length} hayalet tekrar hazır (az önce yanlış yaptığın kurallar) <button class="btn mini ana" data-g="ghost-basla" type="button">Çöz</button></div>`);
    if (bekle.length) h.push(`<h2>Yeni açıldı</h2><p class="aciklama">Kendiliğinden açıldı (3 günde bir): alıştırmaları turlarda geliyor. Kuralı okuyup giriş setini yaparsan daha iyi oturur.</p>` + bekle.map(id => satir(id, `<button class="btn mini ana" data-g="ac" data-id="${id}" type="button">Başla</button>`)).join(''));
    if (odak.length) h.push(`<h2>Bu hafta odak</h2>` + odak.map(id => satir(id, `<button class="btn mini" data-g="oku" data-id="${id}" type="button">Kural</button> <button class="btn mini ana" data-g="derin" data-id="${id}" type="button">Boylu boyuna</button>`)).join(''));
    if (due.length) h.push(`<h2>Tekrar zamanı (${due.length})</h2>${due.length > 1 ? `<div class="sira"><button class="btn ana" data-g="karisik" type="button">Karışık tekrar · ${due.length} konu</button></div>` : ''}` + due.map(id => satir(id, `<button class="btn mini ana" data-g="tekrar" data-id="${id}" type="button">Tekrar et</button> <button class="btn mini" data-g="derin" data-id="${id}" type="button">Boylu boyuna</button>`)).join(''));
    if (ac.length) h.push(`<h2>Açık konular</h2>` + ac.map(id => satir(id, `<button class="btn mini" data-g="oku" data-id="${id}" type="button">Kural</button> <button class="btn mini" data-g="tekrar" data-id="${id}" type="button">5 alıştırma</button> <button class="btn mini ana" data-g="derin" data-id="${id}" type="button">Boylu boyuna</button>`)).join(''));
    if (yeni.length) {
      // sprintte haftada 2 sınırı yok; günde 2'den fazlası yalnız uyarı
      // 15.11: kelime birikmesi yeni gramer konusunu durdurmaz
      const sinir = sp ? bugunAcilan().length >= 2 : buHafta() >= 2;
      const not = sp ? 'Bugün 2 konu açtın: yenisi yarın daha iyi oturur (istersen yine açabilirsin).' : 'Bu hafta 2 yeni konu açıldı: yenisi için biraz bekle (istersen yine açabilirsin).';
      h.push(`<h2>Yeni konu${sp ? ' · sprint sırası' : ''}</h2>${sinir ? `<p class="aciklama">${not}</p>` : ''}` +
        yeni.slice(0, 8).map(id => satir(id, `<button class="btn mini${sinir || (sp && id !== by) ? '' : ' ana'}" data-g="ac" data-id="${id}" type="button">Başla</button>`)).join(''));
    }
    if (b2ler.length) h.push(`<h2>B2 konuları · B1.2 bitince</h2><p class="aciklama">Turlarda sorulmaz, önerilmez. B1.2'yi bitirince Ayarlar → Gramer seviyesi → B2.</p>` +
      b2ler.map(id => satir(id, `<button class="btn mini" data-g="oku" data-id="${id}" type="button">Kural</button>`)).join(''));
    el().innerHTML = h.join('');
  }
  // ---- tanıtım ----
  function renderTanit() {
    const g = GR[ses.id], k = g.kopf;
    const paras = (g.erklaerung || '').split(/\n\s*\n/).map(p => {
      const ls = p.split('\n');
      if (ls.every(l => /^\d+\.\s/.test(l))) return `<ol class="erkl">${ls.map(l => `<li>${de(l.replace(/^\d+\.\s/, ''))}</li>`).join('')}</ol>`;
      return `<p>${de(p)}</p>`;
    }).join('');
    const tablolar = (g.tabellen || []).map(t => `<div class="tablo-kap"><table class="tablo"><caption>${esc(t.titel)}</caption><thead><tr>${t.kopf.map(c => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${t.zeilen.map(z => `<tr>${z.map(c => `<td>${de(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`).join('');
    const bsp = (g.beispiele || []).map(([a, t]) => `<li>${de(a)} <button class="ses-mini" data-g="ses" data-metin="${esc(a)}" type="button" aria-label="dinle">🔊</button><br><span class="soluk">${esc(t)}</span></li>`).join('');
    el().innerHTML = `<div class="tur"><span class="yeni">gramer · kural</span><span>${esc(k.stufe)}${k.kapitel ? ' · ' + esc(kapTemiz(k.kapitel)) : ''}</span></div>
      <div class="soru">${esc(k.titel)}</div><div class="soluk">${esc(k.tr)}</div>
      <div class="kural g-kurz">${de(k.kurz)}</div>
      <div class="g-erkl">${paras}</div>${tablolar}${bsp ? `<ul class="erkl g-bsp">${bsp}</ul>` : ''}
      <div class="sira"><button class="btn ana devam-btn" data-g="${ses.sonra === 'giris' ? 'giris-basla' : 'liste'}" type="button">${ses.sonra === 'giris' ? 'Alıştırmalara geç' : 'Tamam'} <kbd>Enter</kbd></button></div>`;
    ses.tanitBasi = now();
  }
  // ---- alıştırma ----
  function baslatSet(id, art, set) {
    if (!set || !set.length) { api.toast('Bu konuda alıştırma yok.'); ses = { ekran: 'liste' }; return render(); }
    ses = { ekran: 'ueb', id, art, set, i: 0, erg: [], q: null };
    render();
  }
  // turda giriş seti yapılmamış konunun sorusu: üstte 1–2 satırlık kural özeti (@kurz'un ilk cümlesi; devamı açılır), Gramer bölümüne gitmeden
  // (15.11 sabah, E9: B2 konuları kural görülmeden turda soruluyordu)
  function kurzOzet(k) {
    const s = String(k || '').trim(); if (s.length <= 130) return [s, ''];
    // baştan cümle cümle (≤ 150 harf; ilk cümle tek başına uzunsa ≤ 170)
    let ilk = '', kalan = s, m;
    while ((m = /^.+?[.!?](?=\s+[A-ZÄÖÜÇĞİŞ(„])/.exec(kalan)) && (ilk ? ilk.length + 1 + m[0].length <= 150 : m[0].length <= 170)) { ilk = ilk ? ilk + ' ' + m[0] : m[0]; kalan = kalan.slice(m[0].length).trim(); }
    if (ilk && ilk.length < 60 && kalan.includes(' · ')) { const p = kalan.split(' · '); let i = 0; while (i < p.length - 1 && (ilk + ' ' + p.slice(0, i + 1).join(' · ')).length <= 130) i++; if (i) { ilk += ' ' + p.slice(0, i).join(' · '); kalan = p.slice(i).join(' · '); } }
    if (ilk) return [ilk, kalan];
    const p = s.split(' · '); let a = p[0], i = 1; while (i < p.length && (a + ' · ' + p[i]).length <= 130) a += ' · ' + p[i++];
    return i < p.length ? [a, p.slice(i).join(' · ')] : [s, ''];
  }
  // 4.12 (6 inceleme: turdaki kural özeti ve bölüm adı cevabı veriyordu, "Keşke: Hätte ich doch …!"): özet düğmeyle açılır, açılırsa ipucu
  function turKural() {
    if (!(ses && ses.art === 'tur' && !ses.ghostKey && girisYok(ses.id))) return '';
    if (!(ses.q && ses.q.kuralAcik)) return `<div class="kural g-kurz g-tur-kural"><button class="btn mini" data-g="kural-ac" type="button" title="açarsan ipuçlu sayılır">Kuralı göster</button></div>`;
    const [ilk, kalan] = kurzOzet(GR[ses.id].kopf.kurz);
    return `<div class="kural g-kurz g-tur-kural"><b>Kural</b> · ${de(ilk)}${kalan ? ` <details class="g-tur-kural-devam"><summary>devamı</summary>${de(kalan)}</details>` : ''}</div>`;
  }
  function renderUebung() {
    const u = ses.set[ses.i], g = GR[ses.id];
    if (!ses.q || ses.q.n !== u.n || ses.q.id !== ses.id) ses.q = { n: u.n, id: ses.id, start: now(), ipucu: false, secim: [], adim: 1, done: false, ok: null };
    const q = ses.q, teil = (g.teile || {})[u.teil] || { name: u.teil };
    const dz = ses.art === 'derin' ? ses.derin : null, dzO = dz && derinOzet(dz);
    const sayac = ses.art === 'tani' ? ` · test ${ses.tani.n + 1}/~${TANI_OTURUM}` : ses.art === 'tur' ? '' : dz ? ` · ${ses.i + 1}. alıştırma · ${dzO.tamam}/${dzO.toplam} bölüm tamam` : ` · ${ses.i + 1}/${ses.set.length}`;
    const ust = `<div class="tur"><span class="yeni">gramer · ${esc(TUR_AD[u.tur] || u.tur)}</span><span>${esc(ses.art === 'tur' ? g.kopf.titel.split(':')[0] : g.kopf.titel)}${ses.art === 'tani' || ses.art === 'tur' ? '' : ' · ' + esc(teil.name)}${sayac}${ses.art === 'ghost' || (ses.art === 'tur' && ses.ghostKey) ? ' · hayalet' : ''}</span></div>`
      // boylu boyuna: bölüm çubukları (tamam / zorluk basamağı), istediğin an Bitir
      + (dz ? `<div class="g-derin"><span class="soluk">bölümler</span>${Object.keys(dz.teil).map(k => { const t = dz.teil[k]; return `<span class="g-derin-t${t.tamam ? ' tamam' : k === u.teil ? ' simdi' : ''}" title="${esc((g.teile[k] || {}).name || k)}">${t.tamam && !t.tukendi ? '✓' : t.tamam ? '–' : ['', '●○○', '●●○', '●●●'][t.z]}</span>`; }).join('')}<button class="btn mini" data-g="derin-bitir" type="button">Bitir</button></div>` : '');
    // her türde "Bilmiyorum" (tahmin yerine; Zayıflar → Bilmediklerim listesine girer); yazı kutusu yoksa 0 tuşu
    const bilmBtn = '<button class="btn" data-g="bilmiyorum" type="button">Bilmiyorum</button>';
    const trVar = u.tr && u.tr !== '-';
    // ordnen'de Türkçe baştan görünür (12.11: eş değer dizilişlerden hangisinin istendiği anlamdan belli olsun; ipucu sayılmaz)
    const ipucu = !trVar ? '' : (u.z === 1 && ses.art !== 'tur') || q.ipucu || u.tur === 'ordnen' ? `<div class="soluk g-tr">${esc(u.tr)}</div>` : `<div class="soluk"><button class="btn mini" data-g="ipucu" type="button">Türkçesi (ipucu)</button></div>`;
    const hover = api.odakla && api.odakla();
    const woerter = (u.woerter || []).filter(w => api.kelimeAnlam && !api.kelimeGesehen(w)).map(w => `<span class="chip" title="${esc(api.kelimeAnlam(w) || '')}">${esc(w)}${api.kelimeAnlam(w) ? ' = ' + esc(api.kelimeAnlam(w)) : ''}</span>`).join('');
    let govde = '';
    if (u.tur === 'wahl' || (u.tur === 'luecke' && u.opt)) {
      if (!q.opts) q.opts = karistir(u.opt);
      govde = `<div class="soru g-soru">${de(tire(u.soru))}</div>${ipucu}<div class="mc${q.opts.every(o => o.length < 14) ? ' kisa' : ''}">${q.opts.map(o => `<button class="mc-opt" data-g="sec" data-v="${esc(o)}" type="button">${de(o)}</button>`).join('')}</div><div class="sira">${bilmBtn.replace('>Bilmiyorum<', '>Bilmiyorum <kbd>0</kbd><')}</div>`;
    } else if (u.tur === 'luecke') {
      const n = (u.soru.match(/___/g) || []).length; let i = 0;
      const html = esc(u.soru).replace(/___/g, () => `<input class="g-inp" data-i="${i++}" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="boşluk ${i}">`);
      govde = `<div class="soru g-soru g-luecke">${html}</div>${uml()}${ipucu}<div class="sira"><button class="btn ana" data-g="kontrol" type="button">Kontrol <kbd>Enter</kbd></button><button class="btn" data-g="bilmiyorum" type="button">Bilmiyorum</button></div>${n > 1 ? '<div class="soluk">Tab ile sonraki boşluğa geç.</div>' : ''}`;
    } else if (u.tur === 'ordnen') {
      if (!q.parcalar) q.parcalar = karistir(u.soru.split(' / ').map(x => x.trim()));
      const kalan = q.parcalar.map((p, i) => ({ p, i })).filter(x => !q.secim.includes(x.i));
      govde = `<div class="soru g-soru">${ipucu ? '' : ''}Cümleyi diz:</div>${ipucu}<div class="g-dizi">${q.secim.length ? q.secim.map(i => `<button class="chip g-sec" data-g="geri" data-i="${i}" type="button">${esc(q.parcalar[i])}</button>`).join(' ') : '<span class="soluk">parçalara sırayla dokun</span>'}</div>
        <div class="chips">${kalan.map(x => `<button class="chip" data-g="parca" data-i="${x.i}" type="button">${esc(x.p)}</button>`).join('')}</div>
        <div class="sira"><button class="btn ana" data-g="kontrol" type="button"${kalan.length ? ' disabled' : ''}>Kontrol <kbd>Enter</kbd></button><button class="btn mini" data-g="geri-son" type="button">← geri al</button>${bilmBtn}</div>`;
    } else if (u.tur === 'fehler') {
      const toks = u.soru.split(/(\s+)/);
      const hataVar = u.hata && u.hata !== '-';
      if (q.adim === 1) govde = `<div class="soru g-soru g-fehler">${toks.map((t, i) => /\S/.test(t) ? `<button class="g-tok${q.tok === i ? ' secili' : ''}" data-g="tok" data-i="${i}" type="button">${esc(t)}</button>` : ' ').join('')}</div>${ipucu}
        <p class="aciklama">Hatalı kelimeye dokun; cümle doğruysa „Hata yok“.</p><div class="sira"><button class="btn" data-g="hata-yok" type="button">Hata yok</button>${bilmBtn}</div>`;
      else govde = `<div class="soru g-soru"><s>${esc(u.hata)}</s> hatalı. Cümlenin doğrusunu yaz:</div><div class="soluk">${esc(u.soru)}</div>${ipucu}<div class="cevap"><input id="cevap" class="g-inp g-tam" type="text" autocomplete="off" autocapitalize="off" spellcheck="false">${uml()}</div><div class="sira"><button class="btn ana" data-g="kontrol" type="button">Kontrol <kbd>Enter</kbd></button>${bilmBtn}</div>`;
      if (!hataVar && q.adim === 2) q.adim = 1;
    } else if (u.tur === 'umform') {
      const [kaynak, hedef] = u.soru.split(' → ');
      govde = `<div class="soru g-soru">${de(kaynak)}</div><div class="kural">${esc(umformYonerge((hedef || '').trim()))}</div>${ipucu}<div class="cevap"><input id="cevap" class="g-inp g-tam" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="yeni cümle">${uml()}</div><div class="sira"><button class="btn ana" data-g="kontrol" type="button">Kontrol <kbd>Enter</kbd></button><button class="btn" data-g="bilmiyorum" type="button">Bilmiyorum</button></div>`;
    } else if (u.tur === 'ceviri') {
      govde = `<div class="soluk g-yonerge">Almancası</div><div class="soru g-soru g-ceviri">${esc(u.soru)}</div>${ipucu}<div class="cevap"><input id="cevap" class="g-inp g-tam" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Almanca cümle" lang="de">${uml()}</div><div class="sira"><button class="btn ana" data-g="kontrol" type="button">Kontrol <kbd>Enter</kbd></button><button class="btn" data-g="bilmiyorum" type="button">Bilmiyorum</button></div>`;
    } else if (u.tur === 'text') {
      let i = 0;
      const html = esc(u.soru).replace(/___(\s*\(([^)]*)\))?/g, (m, p, ip) => { const k = i++; return `<span class="g-bos"><input class="g-inp" data-i="${k}" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" lang="de" aria-label="boşluk ${k + 1}">${ip ? `<span class="g-ip">(${ip})</span>` : ''}</span>`; });
      govde = `<div class="soluk g-yonerge">Metindeki boşlukları doldur</div><div class="soru g-soru g-luecke g-text">${html}</div>${uml()}${ipucu}<div class="sira"><button class="btn ana" data-g="kontrol" type="button">Kontrol <kbd>Enter</kbd></button><button class="btn" data-g="bilmiyorum" type="button">Bilmiyorum</button></div>`;
    } else if (u.tur === 'eslestir') {
      if (!q.sagSira) { q.sagSira = karistir(u.sag.map((_, j) => j)); q.es = {}; q.solSec = 0; }
      const solOf = j => { const k = Object.keys(q.es).find(i => q.es[i] === j); return k == null ? null : +k; };
      const tam = Object.keys(q.es).length === u.sol.length;
      const sol = u.sol.map((t, i) => `<button class="g-es g-es-sol${q.solSec === i && !tam ? ' secili' : ''}${q.es[i] != null ? ' eslendi' : ''}" data-g="es-sol" data-i="${i}" type="button"><span class="g-no">${i + 1}</span><span class="g-es-t">${de(t)}</span></button>`).join('');
      const sag = q.sagSira.map((j, k) => { const s0 = solOf(j); return `<button class="g-es g-es-sag${s0 != null ? ' eslendi' : ''}" data-g="es-sag" data-j="${j}" type="button">${s0 != null ? `<span class="g-no">${s0 + 1}</span>` : hover ? `<kbd class="g-kbd">${k + 1}</kbd>` : ''}<span class="g-es-t">${de(u.sag[j])}</span></button>`; }).join('');
      govde = `<div class="soru g-soru">Eşleştir</div><p class="aciklama">Soldakine, sonra sağdaki eşine dokun. Eşi bozmak için yeniden dokun.</p>${ipucu}<div class="g-esle"><div class="g-kol">${sol}</div><div class="g-kol">${sag}</div></div>
        <div class="sira"><button class="btn ana" data-g="kontrol" type="button"${tam ? '' : ' disabled'}>Kontrol <kbd>Enter</kbd></button>${bilmBtn}</div>`;
    } else if (u.tur === 'kategori') {
      if (!q.ogeler) { q.ogeler = karistir(u.gruplar.flatMap((g2, gi) => g2.oge.map(o => ({ o, gi })))); q.kat = {}; }
      const aktif = q.ogeler.findIndex((_, k) => q.kat[k] == null);
      const rows = q.ogeler.map((x, k) => `<div class="g-kat-oge${q.kat[k] != null ? ' atandi' : ''}${aktif === k ? ' aktif' : ''}" data-k="${k}"><span class="g-kat-ad">${de(x.o)}</span><span class="g-kat-btns">${u.gruplar.map((g2, gi) => `<button class="btn mini g-kat-btn${q.kat[k] === gi ? ' an' : ''}" data-g="kat" data-k="${k}" data-gi="${gi}" type="button">${hover && aktif === k ? `<kbd>${gi + 1}</kbd> ` : ''}${esc(g2.ad)}</button>`).join('')}</span></div>`).join('');
      govde = `<div class="soru g-soru">${de(tire(u.soru))}</div>${ipucu}<div class="g-kat">${rows}</div>
        <div class="sira"><button class="btn ana" data-g="kontrol" type="button"${aktif === -1 ? '' : ' disabled'}>Kontrol <kbd>Enter</kbd></button>${bilmBtn}</div>`;
    } else if (u.tur === 'dinle') {
      govde = `<div class="soluk g-yonerge">Dinle, duyduğun cümleyi yaz</div><div class="sira g-dinle"><button class="btn buyuk ana" data-g="dinle" type="button">🔊 Dinle</button><button class="btn mini" data-g="dinle" data-hiz="yavas" type="button">🐢 yavaş</button></div>${ipucu}
        <div class="cevap"><input id="cevap" class="g-inp g-tam" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="duyduğun cümle" lang="de">${uml()}</div><div class="sira"><button class="btn ana" data-g="kontrol" type="button">Kontrol <kbd>Enter</kbd></button><button class="btn" data-g="bilmiyorum" type="button">Bilmiyorum</button></div>`;
      // ilk gösterimde bir kez kendiliğinden oku (tarayıcı izni: kullanıcı sayfaya dokunduysa)
      if (!q.caldi && root.navigator && root.navigator.userActivation && root.navigator.userActivation.hasBeenActive) { q.caldi = true; api.later(() => { if (ses && ses.q === q && !q.done) api.sprich(u.soru); }, 250); }
    }
    el().innerHTML = ust + turKural() + govde + (woerter ? `<div class="soluk g-woerter">kelimeler: ${woerter}</div>` : '') + '<div id="g-sonuc"></div>';
    api.tastatur && api.tastatur();
    const inp = el().querySelector('.g-inp'); if (inp && api.odakla()) inp.focus();
  }
  // ---- değerlendirme ----
  // ekrandan / oturumdan türün girişini topla (pruef'in beklediği biçimde)
  function girisTopla(u, q, giris) {
    if ((u.tur === 'luecke' && !u.opt) || u.tur === 'text') return Array.from(el().querySelectorAll('.g-inp')).map(i => i.value);
    if (u.tur === 'ordnen') return q.secim.map(i => q.parcalar[i]).join(' ');
    if (u.tur === 'eslestir') return u.sol.map((_, i) => (q.es && q.es[i] != null ? q.es[i] : null));
    if (u.tur === 'kategori') { const o = {}; (q.ogeler || []).forEach((x, k) => { if (q.kat[k] != null) o[x.o] = q.kat[k]; }); return o; }
    return giris;
  }
  function cevapla(giris, bilmiyorum) {
    const q = ses.q, u = ses.set[ses.i], g = GR[ses.id];
    if (q.done) return;
    let urteil = 'falsch', tags = [], antwort = giris == null ? '' : String(giris);
    q.detay = null;
    if (bilmiyorum) { tags = ['bilmiyorum']; antwort = ''; }
    else if (u.tur === 'fehler') {
      if (q.adim === 1) {
        const hataVar = u.hata && u.hata !== '-';
        const tok = q.tok != null ? u.soru.split(/(\s+)/)[q.tok] : null;
        // yalnız hatalı kelime(ler) doğru sayılır; aralıktaki doğru kelime (einen neue → einen) değil (fehlerIzin)
        const ok = giris === '-' ? !hataVar : hataVar && fehlerIzin(u).has(fTemiz(tok));
        antwort = giris === '-' ? 'hata yok' : tok || '';
        if (ok && hataVar && u.z >= 3) { q.adim = 2; q.tok1 = tok; return renderUebung(); }   // z3: doğrusunu da yaz
        // etiket hatanın kendisi değil, ne olduğu (eskiden teil'in sabit etiketi: "kelime sırası" gerçek hata gibi log'a geçiyordu)
        urteil = ok ? 'richtig' : 'falsch'; if (!ok) tags = [giris === '-' ? 'hatayı görmedi' : hataVar ? 'yanlış kelime seçildi' : 'cümle doğruydu'];
      } else { const r = cumlePruef(antwort, u.cevap, siraSinar(u)); urteil = r.urteil; tags = r.tags; antwort = (q.tok1 || '') + ' → ' + antwort; }
    } else { const r = pruef(u, girisTopla(u, q, antwort)); urteil = r.urteil; tags = r.tags; antwort = r.antwort; q.detay = r.detay || null; }
    q.done = true; q.urteil = urteil; q.antwort = antwort; q.tags = tags; q.sek = Math.round((now() - q.start) / 1000); q.bilmiyorum = !!bilmiyorum;
    q.oneri = urteil === 'richtig' ? 3 : urteil === 'fast' ? 2 : 1; q.son = q.oneri;
    // tek itiraz (kural 8, ana turdaki gibi): yazarak cevapta yanlış ama hedefe çok yakın → "yazım hatasıydı" (küçük hata);
    // tam cümlede yanlış / küçük hata → "aslında doğru". Bilmiyorum'dan sonra ve tanı testinde yok; seçmeli türlerde yok. İlk karar log'da öneri:
    if (!bilmiyorum && ses.art !== 'tani') q.itirazVar = itirazTuru(u, q, urteil);
    // yanlışta Devam 4 sn, küçük hatada 2,5 sn kilitli (açıklama okunsun; 12.11: gramer yanlışında 2,5 sn kısaydı); turda kilit uygulamanın
    // (app.js gramSonucGor, aynı süreler), tanı testinde yok
    if (urteil !== 'richtig' && ses.art !== 'tur' && ses.art !== 'tani') q.kilitBis = now() + kilitMs(urteil);
    el().querySelectorAll('.mc-opt').forEach(b => { b.disabled = true; if (u.cevap.includes(b.dataset.v)) b.classList.add('dogru'); else if (b.dataset.v === antwort) b.classList.add('yanlis'); });
    el().querySelectorAll('.g-inp').forEach((inp, i) => { inp.readOnly = true; if (q.detay && !bilmiyorum && typeof q.detay[i] === 'string') inp.classList.add(q.detay[i] === 'richtig' ? 'dogru' : q.detay[i] === 'fast' ? 'yakin' : 'yanlis'); });
    if (u.tur === 'eslestir') el().querySelectorAll('.g-es').forEach(b => { b.disabled = true; if (b.dataset.i != null && q.detay) b.classList.add(q.detay[+b.dataset.i] ? 'dogru' : 'yanlis'); });
    if (u.tur === 'kategori') el().querySelectorAll('.g-kat-oge').forEach(r => { const x = q.ogeler[+r.dataset.k]; r.classList.add(q.kat[+r.dataset.k] === x.gi ? 'dogru' : 'yanlis'); r.querySelectorAll('button').forEach(b => { b.disabled = true; if (+b.dataset.gi === x.gi) b.classList.add('g-hedef'); }); });
    sonucCiz(u, g, q);
    if (ses.art !== 'tur') api.fx && api.fx(urteil);   // turda fx app'te (bitti)
    if (urteil === 'richtig' && otoSure()) api.later(() => { if (ses && ses.q === q) notla(); }, otoSure());
    else if (q.kilitBis) api.later(() => kilitAc(q), Math.max(0, q.kilitBis - now()));
  }
  const KILIT_MS = 2500, KILIT_YANLIS_MS = 4000;
  const kilitMs = urteil => (urteil === 'falsch' ? KILIT_YANLIS_MS : KILIT_MS);
  const kilitli = q => !!(q && q.kilitBis && now() < q.kilitBis);
  function kilitAc(q) {
    if (!ses || ses.q !== q) return;
    q.kilitBis = 0;
    const b = el().querySelector('#g-sonuc .devam-btn.kilitli');
    if (b) { b.disabled = false; b.classList.remove('kilitli'); b.removeAttribute && b.removeAttribute('aria-disabled'); const gs = b.querySelector && b.querySelector('.geri-sayim'); if (gs) gs.remove(); }
  }
  // itiraz türü: 'yazim' | 'dogru' | null
  const YAZILI = new Set(['luecke', 'text', 'umform', 'ordnen', 'ceviri', 'dinle']);
  function itirazTuru(u, q, urteil) {
    const cumle = ['umform', 'ordnen', 'ceviri'].includes(u.tur) || (u.tur === 'fehler' && q.adim === 2);
    if (!(cumle || (YAZILI.has(u.tur) && !u.opt))) return null;
    if (urteil === 'falsch' && yakinCevap(u, q)) return 'yazim';
    return cumle && urteil !== 'richtig' ? 'dogru' : null;
  }
  // cevap hedefe harf düzeyinde çok yakın mı (≤ 2 harf; 5 harften kısa hedefte ≤ 1): "yazım hatasıydı" itirazı sunulur
  function yakinCevap(u, q) {
    const ac = s => acikL(norm(s)).replace(/[.,!?;:]/g, '');
    const yakin = (a, b) => { const x = ac(a), y = ac(b); return !!x && dlev(x, y) <= (y.length >= 5 ? 2 : 1); };
    const ant0 = String(q.antwort || '').replace(/^.* → /, ''), ant = u.tur === 'text' ? ant0 : tekrarAt(ant0) || ant0;   // "die die" + yazım hatası: yazım hatasıydı
    if (u.tur === 'text') { const p = ant.split(' ; '); return u.parcalar.reduce((a, alt, i) => a + Math.min(...alt.map(h => dlev(ac(p[i] || ''), ac(h)))), 0) <= 2 && p.some(x => x.trim()); }
    return u.cevap.some(c => yakin(ant, c));
  }
  // sonuç paneli (cevaptan sonra ve itirazdan sonra yeniden)
  function sonucCiz(u, g, q) {
    const urteil = q.urteil, tags = q.tags || [], antwort = q.antwort, bilmiyorum = q.bilmiyorum;
    const baslik = { richtig: '✓ Doğru', fast: '≈ Küçük hata', falsch: bilmiyorum ? '✗ Bilmiyorum' : '✗ Yanlış' }[urteil];
    const dogru = u.tur === 'fehler' && q.adim === 1 ? (u.hata === '-' ? 'Cümle doğru: ' + u.soru : `${u.hata} → ${u.cevap[0]}`) : u.cevap[0];
    const dogruHTML = u.tur === 'text' ? (() => { let i = 0; const seg = u.soru.split(/___(?:\s*\([^)]*\))?/); return seg.map((x, k) => de(x) + (k < seg.length - 1 ? `<b>${esc((u.parcalar[i++] || [''])[0])}</b>` : '')).join(''); })() : null;
    const alt = u.cevap.length > 1 && !(u.tur === 'fehler' && q.adim === 1) ? `<div class="soluk">başka doğru: ${u.cevap.slice(1).map(de).join(' · ')}</div>` : '';
    const sesMetin = u.tur === 'text' ? textDolu(u, p => p[0]) : SECMELI_EK.has(u.tur) ? '' : u.cevap[0];
    const dogruGoster = u.tur === 'text' ? dogruHTML
      : u.tur === 'eslestir' ? u.sol.map((s0, i) => `${de(s0)} → <b>${de(u.sag[i])}</b>`).join('<br>')
      : u.tur === 'kategori' ? u.gruplar.map(g2 => `<b>${esc(g2.ad)}</b>: ${g2.oge.map(de).join(', ')}`).join('<br>')
      : de(dogru);
    el().querySelector('#g-sonuc').innerHTML = `<div class="sonuc ${urteil}"><div class="baslik">${baslik}${tags.length ? `<span class="etiketler">${tags.map(t => `<span class="etiket">${esc(t)}</span>`).join('')}</span>` : ''}</div>
      ${urteil !== 'richtig' ? `<div class="satir"><span class="et">senin</span><span class="deger fark">${esc(antwort).replace(/ ;; /g, '<br>') || '—'}</span></div>` : ''}
      <div class="satir"><span class="et">doğru</span><span class="deger">${dogruGoster}${sesMetin ? ` <button class="ses-mini" data-g="ses" data-metin="${esc(sesMetin)}" type="button" aria-label="dinle">🔊</button>` : ''}</span></div>${alt}
      <div class="satir"><span class="et">neden</span><span class="deger">${de(u.aciklama)}</span></div>
      ${urteil === 'falsch' ? `<div class="kural">${de(g.kopf.kurz)}</div>` : ''}
      ${!(u.z === 1 || q.ipucu || u.tur === 'ordnen') && u.tr && u.tr !== '-' ? `<div class="soluk">${esc(u.tr)}</div>` : ''}
      ${q.itiraz ? `<div class="soluk">İtiraz kaydedildi (sistem: ${['', 'yanlış', 'küçük hata', 'doğru'][q.oneri]}); Claude gece bakar.</div>` : ''}
      <div class="notlar">${kilitli(q)
        ? `<button class="btn ana devam-btn kilitli" data-g="not" type="button" disabled aria-disabled="true"><span class="geri-sayim" style="animation-duration:${Math.max(200, q.kilitBis - now())}ms"></span>Devam <kbd>Enter</kbd></button>`
        : `<button class="btn ana devam-btn${urteil === 'richtig' ? ' otomatik' : ''}" data-g="not" type="button">${urteil === 'richtig' ? '<span class="dolum" style="animation-duration:1.4s"></span>' : ''}Devam <kbd>Enter</kbd></button>`}${q.itirazVar && !q.itiraz ? `<button class="btn mini itiraz" data-g="itiraz" type="button">${q.itirazVar === 'yazim' ? 'yazım hatasıydı' : 'aslında doğru'}</button>` : ''}</div></div>`;
  }
  // itiraz (soru başına bir kez, düğmeyle): "yazım hatasıydı" → küçük hata, "aslında doğru" → doğru; sistemin ilk kararı q.oneri (log: öneri:)
  function itirazEt() {
    const q = ses && ses.q, u = ses && ses.set && ses.set[ses.i];
    if (!q || !q.done || q.notlandi || !q.itirazVar || q.itiraz) return;
    q.itiraz = true;
    const yazim = q.itirazVar === 'yazim';
    q.urteil = yazim ? 'fast' : 'richtig'; q.son = yazim ? 2 : 3;
    // yanlış tanısı etiketleri kalmaz; "aslında doğru" bütün hata etiketlerini düşürür
    q.tags = yazim ? [...new Set((q.tags || []).filter(t => !['farklı', 'farklı cümle', 'yanlış kelime', 'eksik kelime', 'fazla kelime'].includes(t)).concat('yazım'))] : [];
    if (q.urteil === 'richtig') q.kilitBis = 0;   // küçük hatada kilit sürer (ana turdaki gibi)
    sonucCiz(u, GR[ses.id], q);
    if (ses.art !== 'tur') api.fx && api.fx(q.urteil);
    if (q.urteil === 'richtig' && otoSure()) api.later(() => { if (ses && ses.q === q) notla(); }, otoSure());
  }
  // not = sistemin kararı (q.son: ilk karar ya da tek itirazdan sonraki). zorla: kilidi aşar (Bitir)
  function notla(_, zorla) {
    if (!ses || !ses.q || !ses.set) return;
    const q = ses.q, u = ses.set[ses.i], g = GR[ses.id], ks = konuSt(ses.id);
    if (!q || !q.done || q.notlandi) return;
    if (!zorla && kilitli(q)) return;
    q.notlandi = true;
    const n = q.son || q.oneri;
    const urteil = n === 3 ? 'richtig' : n === 2 ? 'fast' : 'falsch';
    // teil istatistiği, görülme
    const t = ks.teil[u.teil] || (ks.teil[u.teil] = { d: 0, y: 0, son: 0 });
    if (n === 3) t.d++; else t.y++; t.son = now(); ks.gesehen[u.n] = now();
    ses.erg.push({ n: u.n, teil: u.teil, not: n, tur: u.tur, z: u.z, konu: ses.id });
    // hayalet: yanlış → aynı teil kısa aralıkla; üretim türünde küçük hata da
    const key = ses.id + ':' + u.teil, gh = st().ghost;
    const ghostModu = ses.art === 'ghost' || (ses.art === 'tur' && ses.ghostKey === key);
    if (ghostModu) {
      const h = gh[key];
      if (h) { if (n === 3) { h.dogru = (h.dogru || 0) + 1; if (h.dogru >= 2) delete gh[key]; else { h.adim = Math.min(3, h.adim + 1); h.due = now() + (h.adim === 2 ? DAY : 3 * DAY); } }
        // tuerkisch-fallen / TeKaMoLo (E9): yanlışta sayaç sıfırlanmaz (doğru sayısı ve adım kalır), ertesi gün; 4 yanlışta leech
        else if (TUR_HAYALET.has(ses.id)) { h.deneme = (h.deneme || 0) + 1; h.adim = Math.max(2, h.adim || 1); h.due = now() + DAY; if (h.deneme >= 4) { api.leech && api.leech('g:' + key, g.kopf.titel + ' / ' + ((g.teile[u.teil] || {}).name || u.teil)); delete gh[key]; } }
        else { h.dogru = 0; h.deneme = (h.deneme || 0) + 1; h.adim = 1; h.due = now() + 5 * 60000; h.q = api.soruSayisi(); if (h.deneme >= 4) { api.leech && api.leech('g:' + key, g.kopf.titel + ' / ' + ((g.teile[u.teil] || {}).name || u.teil)); delete gh[key]; } } }
    } else if (ses.art !== 'deneme' && (ses.art !== 'tani' || acik(ses.id)) && (n === 1 || (n === 2 && yazarak(u)))) {   // testte kapalı konunun yanlış teil'i: açılınca hayalet
      if (!gh[key]) { if (Object.keys(gh).length >= 6) { const eski = Object.keys(gh).sort((a, b) => gh[a].due - gh[b].due)[0]; delete gh[eski]; }
        gh[key] = { adim: 1, due: now() + 5 * 60000, q: api.soruSayisi(), son: u.n, dogru: 0, deneme: 0 }; }
    }
    // notiz'de yalnız gerçek hata etiketleri (7.11: teil'in sabit etiketi her yanlışa "kelime sırası" gibi ekleniyordu; teil zaten item'da)
    const notiz = [`tür:${u.tur}`, `z:${u.z}`].concat(q.tags.filter(x => x !== 'bilmiyorum'), q.tags.includes('bilmiyorum') ? ['bilmiyorum'] : [],
      ghostModu ? ['ghost:' + ((gh[key] || {}).adim || 0)] : [], q.ipucu ? ['ipucu:1'] : [], q.oneri !== n ? [`öneri:${['', 'falsch', 'fast', 'richtig'][q.oneri]}`] : [], [`sek:${q.sek}`]);
    // test: id g:<konu>:tani:<n>, notiz tanı:<konudaki sıra> önde · tur: notiz tur:akis önde
    const onEk = ses.art === 'tani' ? [`tanı:${ses.taniSira}`] : ses.art === 'tur' ? ['tur:akis'] : [];
    // Bilmediklerim: "Bilmiyorum" → listeye; sonra yazarak üretilen doğru cevaplar (başka günlerde iki kez; seçmeli / eşleştir / dokunma sayılmaz)
    // "artık biliyorsun"a taşır; listedeki teil'de yeni yanlış sayacı sıfırlar (7.11: iki doğrudan sonraki yanlışlar listeyi geri açmıyordu)
    const bKey = `g:${ses.id}:${u.teil}`, uretim = yazarak(u) && !(u.tur === 'fehler' && q.adim !== 2);
    if (api.bilmedik && (q.tags.includes('bilmiyorum') || (n === 3 && uretim))) api.bilmedik(bKey, `${g.kopf.titel.split(":")[0]} · ${(g.teile[u.teil] || {}).name || u.teil}`, !q.tags.includes('bilmiyorum'));
    else if (n === 1) { const B = api.S && api.S() && api.S().bilmedik; if (B && B[bKey]) { B[bKey].d = 0; B[bKey].dt = 0; } }
    api.logEintrag({ modus: 'gram', id: ses.art === 'tani' ? `g:${ses.id}:tani:${u.n}` : `g:${ses.id}:${u.n}`, item: `${ses.id}/${u.teil}`, frage: u.soru, antwort: q.antwort, ergebnis: urteil, loesung: loesung(u), notiz: onEk.concat(notiz).join(' | ') });
    if (ses.art === 'tur') {   // turda: konu kartı, gün sayacı, xp, fx değişmez (app bitti'de sayar)
      const x = ks.tur && ks.tur.g === gun() ? ks.tur : (ks.tur = { g: gun(), n: 0 }); if (!ghostModu) x.n++;
      if (ghostModu) { const t0 = now(); ks.hayT = (ks.hayT || []).filter(y => t0 - y < 8 * DAY).concat(t0); }
      if (!ghostModu) turVYaz(ks, urteil, !!q.itiraz, now(), u.z === 1 || !!q.ipucu);
      api.save && api.save();
      const cb = ses.turBitti, sonuc = { urteil, antwort: q.antwort, oneri: ['', 'falsch', 'fast', 'richtig'][q.oneri] };
      ses = turOnceki; turOnceki = null; turEl = null;
      if (cb) cb(sonuc);
      return;
    }
    if (ses.art === 'tani') {
      // testte konu bilgisi ölçülür: yalnız konuyla ilgisiz küçük hata (zarf eksik/fazla, yazım, büyük/küçük harf, kaynaştırma) konuyu zayıf yapmaz
      // etiket adları kontrol fonksiyonlarının ürettikleri (7.11: listede 'groß/klein' / 'umlaut/ß' yoktu, boşluğun küçük hatası etiketsizdi);
      // eksik / fazla kelime yalnız zarfsa
      const KUCUK = new Set(['zarf', 'yazım', 'büyük/küçük harf', 'groß/klein', 'kaynaştırma', 'umlaut', 'umlaut/ß', 'noktalama', 'virgül']);
      const tg = q.tags || [], zarf = tg.includes('zarf');
      const gecti = urteil === 'richtig' || (urteil === 'fast' && tg.length && tg.every(x => KUCUK.has(x) || (zarf && (x === 'eksik kelime' || x === 'fazla kelime'))));
      const o = ses.tani, sonuc = taniCevap(ses.id, u, gecti ? 'richtig' : urteil, q.ipucu);
      o.n++; if (urteil === 'richtig') o.d++; if (sonuc) o[sonuc].push(ses.id);
    }
    api.heuteM('gram').n++; api.heuteM('gram')[urteil] = (api.heuteM('gram')[urteil] || 0) + 1;
    api.xpEkle(n === 3 ? (u.z >= 3 ? 15 : 10) : n === 2 ? 5 : 0);
    api.sayac && api.sayac(urteil);
    api.save();
    if (ses.art === 'tani') return taniIleri();
    if (ses.art === 'derin') { derinIsle(ses.id, ses.derin, u, n); const nx = derinSonraki(ses.id, ses.derin); if (nx) ses.set.push(nx); }
    ses.i++;
    if (ses.i >= ses.set.length) setBitti(); else { ses.q = null; render(); }
  }
  // set notu 2 (oran 0,5–0,8: küçük hata) konu aralığını uzatmaz: en çok önceki aralık (7.11: 3/5 doğru setten sonra 31 gün)
  function zorAralik(karte, alt, not, t) {
    if (not !== 2 || !alt || !alt.due || !alt.last || !karte || !karte.due) return karte;
    karte.due = Math.min(karte.due, t + Math.max(DAY, alt.due - alt.last));
    return karte;
  }
  function setBitti() {
    const g = GR[ses.id], ks = konuSt(ses.id), t = now();
    const puan = ses.erg.reduce((a, e) => a + (e.not === 3 ? 1 : e.not === 2 ? 0.5 : 0), 0), n = ses.erg.length;
    const oran = n ? puan / n : 0;
    // boylu boyuna: konu kartı oturum başına bir kez; yeni konuda giriş gibi (ertesi gün tekrar)
    const girisMi = ses.art === 'giris' || (ses.art === 'derin' && ses.giris);
    const kartYok = ses.art === 'ghost' || ses.art === 'deneme' || !n || (ses.art === 'derin' && ses.derin.kart);
    const setNot = kartYok ? null : oran >= 0.8 ? 3 : oran >= 0.5 ? 2 : 1;
    if (ses.art === 'derin' && setNot) ses.derin.kart = true;
    if (ses.art === 'derin' && !setNot && n) {
      const o = derinOzet(ses.derin);
      api.logEintrag({ modus: 'gram', id: `g:${ses.id}`, item: g.kopf.titel, frage: 'derin', antwort: '', ergebnis: oran >= 0.8 ? 'richtig' : oran >= 0.5 ? 'fast' : 'falsch', loesung: '', notiz: `puan:${puan}/${n} | teil-tamam:${o.tamam}/${o.toplam} | devam` });
    }
    if (setNot) {
      const alt = ks.karte && ks.karte.S ? ks.karte : {};
      ks.karte = api.FSRS.review(alt, setNot, t, api.ret());
      zorAralik(ks.karte, alt, setNot, t);
      // öğrenme adımları: giriş setinden sonra ertesi gün kesin tekrar; yanlışsa 1 gün içinde
      if (girisMi || setNot === 1) ks.karte.due = Math.min(ks.karte.due, t + DAY);
      if (girisMi) ks.karte.due = t + DAY;
      sprintVade(ks.karte, t);
      // testte yanlış çıkan teil'ler: giriş setinden sonra hayalet (ertesi gün)
      const tk = girisMi && taniSt().konu[ses.id], gh = st().ghost;
      if (tk) (tk.yanlis || []).forEach(kod => { const key = ses.id + ':' + kod; if (!gh[key] && (GR[ses.id].teile || {})[kod]) { if (Object.keys(gh).length >= 6) delete gh[Object.keys(gh).sort((a, b) => gh[a].due - gh[b].due)[0]]; gh[key] = { adim: 2, due: t + DAY, q: api.soruSayisi(), son: 0, dogru: 0, deneme: 0 }; } });
      gunIs('set');
      api.logEintrag({ modus: 'gram', id: `g:${ses.id}`, item: g.kopf.titel, frage: girisMi ? 'giriş' : ses.art === 'derin' ? 'derin' : ses.art === 'kontrast' ? 'kontrast' : 'tekrar', antwort: '', ergebnis: ['', 'falsch', 'fast', 'richtig'][setNot], loesung: '', notiz: `puan:${puan}/${n} | teil:${[...new Set(ses.erg.map(e => e.teil))].join(',')}` + (ses.art === 'derin' ? ` | teil-tamam:${derinOzet(ses.derin).tamam}/${derinOzet(ses.derin).toplam}` : '') });
    }
    api.save();
    ses.ekran = 'son'; ses.puan = puan; ses.n = n; ses.setNot = setNot;
    render();
  }
  function renderSon() {
    const g = GR[ses.id], ks = konuSt(ses.id);
    const gun = ks.karte && ks.karte.due ? Math.max(0, Math.round((ks.karte.due - now()) / DAY)) : 0;
    // teil adı alıştırmanın kendi konusundan (karışık tekrarda konular farklı)
    const zayif = [...new Set(ses.erg.filter(e => e.not < 3).map(e => { const gg = GR[e.konu] || g; return (gg.teile[e.teil] || {}).name || e.teil; }))];
    const dahaDue = vadeliSirali().filter(id => id !== ses.id);
    // günün bloğu sürüyor: bugünün yeni konusu henüz öğrenilmedi → ana düğme; giriş setinden sonra sprintte isteğe bağlı +1
    const by = blokYeni(), ek = !by && ses.art === 'giris' ? ekYeni() : null;
    const sonraki = id => { const kk = konuSt(id).karte; const dk = kk && kk.due ? kk.due - now() : 0; return dk < DAY ? (dk < 3600000 ? 'birazdan' : 'yarın') : Math.round(dk / DAY) + ' gün sonra'; };
    const kopf = ses.karisikOzet && ses.karisikOzet.length > 1
      ? `<div class="ts-baslik">Karışık tekrar · ${ses.karisikOzet.length} konu</div>${ses.karisikOzet.map(o => `<div class="oge"><span class="de">${esc(GR[o.id].kopf.titel)}</span><span class="tr">${o.p}/${o.n} puan · sıradaki tekrar ${sonraki(o.id)}</span></div>`).join('')}`
      : `<div class="ts-baslik">${esc(g.kopf.titel)}</div><div class="soluk">${ses.puan}/${ses.n} puan${ses.setNot || ses.art === 'derin' ? ` · sıradaki tekrar ${gun === 0 ? 'yarın' : gun === 1 ? 'yarın' : gun + ' gün sonra'}` : ' · hayalet tekrar'}</div>`;
    // "5 tane daha": bu sette en çok hata yapılan konudan (yoksa bu konudan)
    const hataSay = {}; ses.erg.forEach(e => { if (e.not < 3 && GR[e.konu]) hataSay[e.konu] = (hataSay[e.konu] || 0) + 1; });
    const dahaId = Object.keys(hataSay).sort((a, b) => hataSay[b] - hataSay[a])[0] || (GR[ses.id] ? ses.id : null);
    const dahaBtn = dahaId && ses.art !== 'deneme' && ses.art !== 'derin' ? `<button class="btn" data-g="derin" data-id="${dahaId}" type="button">${esc(GR[dahaId].kopf.titel.split(':')[0])}: boylu boyuna çalış</button>` : '';
    // boylu boyuna oturumu: bölüm bölüm durum + devam
    const dz = ses.art === 'derin' ? ses.derin : null, dzO = dz && derinOzet(dz);
    const derinHTML = dz ? `<div class="g-derin-son">${Object.keys(dz.teil).map(k => { const t = dz.teil[k]; return `<div class="oge"><span class="de">${t.tamam && !t.tukendi ? '✓' : ['', '●○○', '●●○', '●●●'][t.z]} ${esc((g.teile[k] || {}).name || k)}</span><span class="tr">${t.d} doğru · ${t.y} yanlış${t.tukendi ? ' · alıştırma bitti' : ''}</span></div>`; }).join('')}</div>` : '';
    const devamBtn = dz && dzO.kalan ? `<button class="btn ana" data-g="derin-devam" type="button">Devam et (${dzO.kalan} bölüm kaldı)</button>` : '';
    el().innerHTML = `<div class="tur-sonu"><div class="ts-rozet">${ses.setNot === 3 ? '🏆' : ses.setNot === 2 ? '👍' : ses.art === 'ghost' ? '👻' : '🌱'}</div>
      ${kopf}${dz ? `<div class="kural">${dzO.tamam === dzO.toplam ? `Bütün bölümler tamam (${dzO.toplam}/${dzO.toplam}) 🎉` : `${dzO.tamam}/${dzO.toplam} bölüm tamam${dzO.kalan ? '' : ' · kalan bölümlerde alıştırma bitti (gece yenileri yazılır)'}`}</div>${derinHTML}` : ''}
      ${zayif.length ? `<div class="kural">Zayıf kaldı: ${zayif.map(esc).join(', ')} → kısa aralıkla yeniden gelecek.</div>` : ''}
      <div class="sira ts-btns">${devamBtn}${by ? `<button class="btn${devamBtn ? '' : ' ana'}" data-g="ac" data-id="${by}" type="button">Bugünün yeni konusu: ${esc(GR[by].kopf.titel)}</button>` : ''}${dahaDue.length ? `<button class="btn${by || devamBtn ? '' : ' ana'}" data-g="tekrar" data-id="${dahaDue[0]}" type="button">Sıradaki konu: ${esc(GR[dahaDue[0]].kopf.titel)}</button>` : ''}${ek ? `<button class="btn" data-g="ac" data-id="${ek}" type="button">İstersen +1 yeni konu: ${esc(GR[ek].kopf.titel)}</button>` : ''}${dahaBtn}<button class="btn${dahaDue.length || by || devamBtn ? '' : ' ana'}" data-g="liste" type="button">Konu listesi</button><button class="btn" data-g="oku" data-id="${ses.id}" type="button">Kuralı oku</button></div></div>`;
    if (ses.setNot === 3 && api.konfeti) api.konfeti();
  }

  // ---------- olaylar ----------
  function klick(e) {
    const b = e && e.target && e.target.closest('[data-g]'); if (!b) return false;
    const a = b.dataset.g, id = b.dataset.id;
    if (a === 'liste') { ses = { ekran: 'liste' }; render(); }
    else if (a === 'oku') { ses = { ekran: 'tanit', id, sonra: 'liste' }; render(); }
    else if (a === 'ac') yeniAc(id);
    else if (a === 'tani') taniBaslat();
    else if (a === 'tani-basla') { ses = { tani: { n: 0, d: 0, biliyor: [], zayif: [], basla: now() } }; taniIleri(); }
    else if (a === 'blok') blokBaslat();
    else if (a === 'giris-basla') { const sek = ses.tanitBasi ? Math.round((now() - ses.tanitBasi) / 1000) : 0; if (sek) api.logEintrag({ modus: 'gram', id: 'g:' + ses.id, item: GR[ses.id].kopf.titel, frage: 'okudu', antwort: '', ergebnis: 'gelesen', loesung: '', notiz: `sek:${sek}` }); derinBaslat(ses.id, true); }
    else if (a === 'tekrar') baslatSet(id, 'tekrar', tekrarSeti(id));
    else if (a === 'derin') derinBaslat(id, false);
    else if (a === 'derin-devam') derinBaslat(ses.id, false, ses.derin);
    else if (a === 'derin-bitir') { const q = ses.q; if (q && q.done && !q.notlandi) notla(null, true); if (ses.ekran === 'ueb' && ses.art === 'derin') { if (ses.erg.length) setBitti(); else { ses = { ekran: 'liste' }; render(); } } }
    else if (a === 'karisik') karisikBaslat();
    else if (a === 'ghost-basla') ghostBaslat();
    else if (a === 'ses') api.sprich(b.dataset.metin);
    else if (a === 'ipucu') { ses.q.ipucu = true; renderUebung(); }
    else if (a === 'kural-ac') { ses.q.kuralAcik = true; ses.q.ipucu = true; renderUebung(); }
    else if (a === 'sec') cevapla(b.dataset.v);
    else if (a === 'kontrol') kontrol();
    else if (a === 'bilmiyorum') cevapla('', true);
    else if (a === 'parca') { ses.q.secim.push(+b.dataset.i); renderUebung(); }
    else if (a === 'geri') { ses.q.secim = ses.q.secim.filter(i => i !== +b.dataset.i); renderUebung(); }
    else if (a === 'geri-son') { ses.q.secim.pop(); renderUebung(); }
    else if (a === 'tok') { ses.q.tok = +b.dataset.i; cevapla('tok'); }
    else if (a === 'hata-yok') cevapla('-');
    else if (a === 'dinle') { const u = ses.set[ses.i]; api.sprich(u.soru, b.dataset.hiz === 'yavas' ? 0.65 : 0.9); const i = el().querySelector('#cevap'); if (i && api.odakla()) i.focus(); }
    else if (a === 'es-sol') esSol(+b.dataset.i);
    else if (a === 'es-sag') esSag(+b.dataset.j);
    else if (a === 'kat') { if (!ses.q.done) { ses.q.kat[+b.dataset.k] = +b.dataset.gi; renderUebung(); } }
    else if (a === 'not') notla();
    else if (a === 'itiraz') itirazEt();
    else return false;
    return true;
  }
  // eslestir: sola dokun → seç (eşliyse eşi boz); sağa dokun → seçili solla eşle (eşliyse eşi boz). Sonraki eşsiz sol kendiliğinden seçilir.
  const sonrakiSol = (u, q) => { const i = u.sol.findIndex((_, k) => q.es[k] == null); return i === -1 ? null : i; };
  function esSol(i) {
    const q = ses.q, u = ses.set[ses.i]; if (!q || q.done) return;
    if (q.es[i] != null) delete q.es[i];
    q.solSec = i; renderUebung();
  }
  function esSag(j) {
    const q = ses.q, u = ses.set[ses.i]; if (!q || q.done) return;
    const k = Object.keys(q.es).find(i => q.es[i] === j);
    if (k != null) { delete q.es[k]; q.solSec = +k; return renderUebung(); }
    if (q.solSec == null || q.es[q.solSec] != null) q.solSec = sonrakiSol(u, q);
    if (q.solSec == null) return;
    q.es[q.solSec] = j; q.solSec = sonrakiSol(u, q); renderUebung();
  }
  function kontrol() {
    const q = ses.q, u = ses.set[ses.i];
    if (!q || q.done) return;
    if (u.tur === 'ordnen') { if (q.secim.length === q.parcalar.length) cevapla(); return; }
    if (u.tur === 'eslestir') { if (Object.keys(q.es || {}).length === u.sol.length) cevapla(); return; }
    if (u.tur === 'kategori') { if (q.ogeler && q.ogeler.every((_, k) => q.kat[k] != null)) cevapla(); return; }
    const inp = el().querySelector('.g-tam') || el().querySelector('.g-inp');
    if (u.tur === 'luecke' || u.tur === 'text') { if (Array.from(el().querySelectorAll('.g-inp')).some(i => i.value.trim())) cevapla(''); return; }
    if (u.tur === 'ceviri' || u.tur === 'dinle') { if (inp && inp.value.trim()) cevapla(inp.value.trim()); return; }
    if (inp) cevapla(inp.value.trim());
  }
  function tus(e) {
    if (!ses) return false;
    if (e.key === 'Enter') {
      if (ses.ekran === 'tanit') { e.preventDefault(); klick({ target: el().querySelector('[data-g="giris-basla"], [data-g="liste"]') }); return true; }
      if (ses.ekran === 'son' || ses.ekran === 'tani-son') { e.preventDefault(); const b = el().querySelector('.ts-btns .btn.ana'); if (b) klick({ target: b }); return true; }
      if (ses.ekran === 'tani-giris') { e.preventDefault(); klick({ target: el().querySelector('[data-g="tani-basla"]') }); return true; }
      if (ses.ekran === 'ueb') {
        e.preventDefault();
        if (ses.q && ses.q.done) { notla(); return true; }   // kilitliyse yok sayılır
        // text: odaktaki boşluktan sonra boş kutu varsa ona geç, yoksa kontrol
        const u = ses.set[ses.i];
        if (u && u.tur === 'text' && e.target && e.target.classList && e.target.classList.contains('g-inp')) {
          const ins = Array.from(el().querySelectorAll('.g-inp')), i = ins.indexOf(e.target), bos = ins.slice(i + 1).find(x => !x.value.trim());
          if (bos) { bos.focus(); return true; }
        }
        kontrol(); return true;
      }
    }
    // eslestir: rakam = sağdaki sıradaki öğe (seçili sol ile eşle); kategori: rakam = sıradaki öğenin grubu
    if (ses.ekran === 'ueb' && ses.q && !ses.q.done && /^[1-9]$/.test(e.key) && !/^(INPUT|TEXTAREA)$/.test(e.target.tagName)) {
      const u = ses.set[ses.i], q = ses.q, k = +e.key - 1;
      if (u.tur === 'eslestir' && q.sagSira && k < q.sagSira.length) { esSag(q.sagSira[k]); return true; }
      if (u.tur === 'kategori' && q.ogeler && k < u.gruplar.length) { const a = q.ogeler.findIndex((_, i) => q.kat[i] == null); if (a !== -1) { q.kat[a] = k; renderUebung(); } return true; }
    }
    if (ses.ekran === 'ueb' && ses.q && !ses.q.done && e.key === '0' && !/^(INPUT|TEXTAREA)$/.test(e.target.tagName)) { cevapla('', true); return true; }
    // (7.11) cevaptan sonra 1 / 2 / 3 tuşu notu değiştirmez: not sistemin, itiraz yalnız düğmeyle ve soru başına bir kez (kural 8)
    return false;
  }
  // karışık tekrar: vadeli konulardan dönüşümlü (A, B, C, A, …), aynı konudan art arda en çok 2
  // limit: en çok bu kadar konu (vadesi en eski önce); ghostN: araya serpilen hazır hayalet sayısı (günün bloğu)
  function karisikBaslat(limit, ghostN) {
    // vadeliSirali: tuerkisch-fallen / TeKaMoLo / tanıda biliyor sonda (limitle günün bloğuna girmezler)
    let due = vadeliSirali();
    if (limit) due = due.slice(0, limit);
    const ghosts = ghostN ? hayaletHazir().slice(0, ghostN).map(k => { const [id, kod] = k.split(':'); const u = GR[id] ? ghostUebung(id, kod, st().ghost[k].son) : null; return u ? { id, u, ghost: k } : null; }).filter(Boolean) : [];
    if (!due.length && !ghosts.length) return false;
    const setler = due.map(id => ({ id, set: tekrarSeti(id), i: 0 }));
    const sira = []; let kaldi = true;
    while (kaldi) { kaldi = false; setler.forEach(s => { if (s.i < s.set.length) { sira.push({ id: s.id, u: s.set[s.i++] }); kaldi = true; } }); }
    ghosts.forEach((x, i) => sira.splice(Math.min(sira.length, 2 + i * 4), 0, x));
    ses = { ekran: 'ueb', karisik: setler.map(s => ({ id: s.id, erg: [] })), sira, k: 0, sonId: (due[0] || ghosts[0].id) };
    karisikAdim();
    return true;
  }
  function karisikAdim() {
    // her alıştırma kendi konusunun seti gibi tek tek koşulur; set sonunda konu başına FSRS
    const kar = ses.karisik, sira = ses.sira;
    if (ses.k >= sira.length) { karisikBitir(kar); return; }
    const x = sira[ses.k++];
    const erg = x.ghost ? [] : kar.find(s => s.id === x.id).erg;   // hayalet konu kartını değiştirmez
    ses = Object.assign(ses, { ekran: 'ueb', id: x.id, art: x.ghost ? 'ghost' : 'tekrar', set: [x.u], i: 0, erg, q: null, karisikDevam: true });
    render();
  }
  function karisikBitir(kar) {
    const t = now(); let toplam = 0, n = 0;
    const ozetler = [];
    kar.forEach(s => { if (!s.erg.length) return; const ks = konuSt(s.id); const p = s.erg.reduce((a, e) => a + (e.not === 3 ? 1 : e.not === 2 ? 0.5 : 0), 0); const o = p / s.erg.length; const nt = o >= 0.8 ? 3 : o >= 0.5 ? 2 : 1;
      ozetler.push({ id: s.id, p, n: s.erg.length, nt });
      const alt = ks.karte && ks.karte.S ? ks.karte : {};
      ks.karte = api.FSRS.review(alt, nt, t, api.ret()); zorAralik(ks.karte, alt, nt, t); if (nt === 1) ks.karte.due = Math.min(ks.karte.due, t + DAY); sprintVade(ks.karte, t);
      api.logEintrag({ modus: 'gram', id: 'g:' + s.id, item: GR[s.id].kopf.titel, frage: 'tekrar', antwort: '', ergebnis: ['', 'falsch', 'fast', 'richtig'][nt], loesung: '', notiz: `puan:${p}/${s.erg.length} | karışık` }); toplam += p; n += s.erg.length; });
    if (ozetler.length) gunIs('set');
    api.save();
    ses = { ekran: 'son', id: ozetler.length ? ozetler[0].id : ses.sonId, erg: kar.flatMap(s => s.erg), puan: toplam, n, setNot: n ? (toplam / n >= 0.8 ? 3 : toplam / n >= 0.5 ? 2 : 1) : null, art: n ? 'tekrar' : 'ghost', karisikOzet: ozetler };
    render();
  }
  function ghostBaslat() {
    const keys = hayaletHazir(); if (!keys.length) return;
    const g = st().ghost, [id, kod] = keys[0].split(':'), u = ghostUebung(id, kod, g[keys[0]].son);
    if (!u) { delete g[keys[0]]; return render(); }
    ses = { ekran: 'ueb', id, art: 'ghost', set: [u], i: 0, erg: [], q: null };
    render();
  }
  // notla → set bitince: karışık moddaysa sıradaki alıştırmaya
  const _setBitti = setBitti;
  setBitti = function () { if (ses && ses.karisikDevam) { karisikAdim(); return; } _setBitti(); };

  // ---------- yeni konu, tanı oturumu, günün bloğu ----------
  function yeniAc(id) {
    if (!GR[id]) return;
    const ks = konuSt(id);
    // kendiliğinden açılan B2 konusunun tanıtımı ilk açışta loglanır (açılış satırı frage:oto ayrı)
    const otoIlk = ks.acildi && ks.kaynak === 'oto' && !ks.tanit;
    if (!ks.acildi || otoIlk) { if (!ks.acildi) { ks.acildi = now(); ks.kaynak = sprintAktif() ? 'sprint' : 'el'; } ks.tanit = now(); api.save(); api.logEintrag({ modus: 'gram', id: 'g:' + id, item: GR[id].kopf.titel, frage: 'tanıtım', antwort: '', ergebnis: 'neu', loesung: '', notiz: otoIlk ? 'oto' : '' }); }
    ses = { ekran: 'tanit', id, sonra: 'giris' }; render();
  }
  function taniBaslat() { ses = { ekran: 'tani-giris' }; render(); }
  // sıradaki test maddesi; oturum ~25 maddede biter (yarım konu tamamlanır)
  function taniIleri() {
    const o = ses.tani, sq = taniSoru();
    if (!sq || !sq.u || (o.n >= TANI_OTURUM && sq.sira === 1)) return taniBitir();
    ses = { ekran: 'ueb', art: 'tani', id: sq.konu, set: [sq.u], i: 0, erg: [], q: null, tani: o, taniSira: sq.sira };
    render();
  }
  function taniBitir() {
    const o = ses.tani, d = taniDurum(), T = taniSt();
    if (o.n) {
      T.oturum = (T.oturum || 0) + 1;
      api.logEintrag({ modus: 'gram', id: 'g:tani', item: 'Gramer testi', frage: `oturum:${T.oturum}`, antwort: '', ergebnis: d.bitti ? 'bitti' : 'ara', loesung: '',
        notiz: `puan:${o.d}/${o.n} | konu:${d.yapilan}/${d.toplam} | biliyor:${o.biliyor.join(',')} | zayif:${o.zayif.join(',')} | dk:${Math.max(1, Math.round((now() - o.basla) / 60000))}` });
      gunIs('tani');
    }
    api.save();
    ses = { ekran: 'tani-son', tani: o }; render();
  }
  function renderTaniGiris() {
    const d = taniDurum();
    el().innerHTML = `<div class="tur"><span class="yeni">gramer · test</span><span>${d.yapilan}/${d.toplam} konu</span></div>
      <div class="soru">Gramer testi</div><div class="soluk">B1'in bütün konuları: ne biliyorsun, ne öğrenilecek?</div>
      <div class="g-erkl"><p>Her konudan 1–2 kısa soru, yazarak. Bilmiyorsan „Bilmiyorum“ de, tahmin etme: test bilmediğini bulmak için.</p>
      <p>İki sorusu da doğru (ipucusuz) olan konu açılır; ilk tekrarı 4–5 gün sonra, orada yine sınanır. Zayıf çıkanlar sprint sırasına girer: her gün biri öğretilir.</p></div>
      <div class="soluk">Bu oturum ~${TANI_OTURUM} soru (~8 dk)${d.yapilan ? ' · kaldığın yerden' : ''}</div>
      <div class="sira"><button class="btn ana devam-btn" data-g="tani-basla" type="button">${d.yapilan ? 'Devam et' : 'Başla'} <kbd>Enter</kbd></button><button class="btn" data-g="liste" type="button">Konu listesi</button></div>`;
  }
  function renderTaniSon() {
    const o = ses.tani, d = taniDurum(), ad = id => esc(GR[id].kopf.titel), y = bugunYeni(), yeni = y && !acik(y) ? y : null;
    const kisa = ids => ids.slice(0, 4).map(ad).join(' · ') + (ids.length > 4 ? ` <span class="soluk">+ ${ids.length - 4} konu</span>` : '');
    el().innerHTML = `<div class="tur-sonu"><div class="ts-rozet">📝</div><div class="ts-baslik">Gramer testi · ${d.bitti ? 'bitti' : `${d.yapilan}/${d.toplam} konu`}</div>
      <div class="soluk">${o.d}/${o.n} soru doğru</div>
      ${o.biliyor.length ? `<div class="kural">Biliyorsun: ${o.biliyor.length} konu (açıldı, ilk tekrar 4–5 gün sonra): ${kisa(o.biliyor)}</div>` : ''}
      ${o.zayif.length ? `<div class="kural">Öğrenilecek: ${o.zayif.length} konu (sprint sırasına girdi): ${kisa(o.zayif)}</div>` : ''}
      ${d.bitti ? '' : `<p class="aciklama">Kalan ${d.toplam - d.yapilan} konu: sonraki gramer bloğunda kaldığın yerden.</p>`}
      <div class="sira ts-btns"><button class="btn ana" data-g="liste" type="button">Tamam</button>${yeni ? `<button class="btn" data-g="ac" data-id="${yeni}" type="button">İstersen yeni konu: ${ad(yeni)}</button>` : ''}${d.bitti ? '' : '<button class="btn" data-g="tani-basla" type="button">İstersen teste devam</button>'}</div></div>`;
  }
  // günün bloğu (S2): test bitmediyse test oturumu (kaldığı yerden); yoksa vadeli konuların karışık tekrarı (en çok 5 konu + 3 hayalet),
  // ardından bugünün yeni konusu (tanıtım + giriş seti). Çağıran: app, starte('gram') sonrası.
  let blok = null;
  const blokYeni = () => { const y = blok && blok.gun === gun() && blok.yeni; return y && GR[y] && !(acik(y) && konuSt(y).karte) ? y : null; };
  function blokBaslat() {
    if (!api) return;
    st();
    if (!taniDurum().bitti) return taniBaslat();
    const y = bugunYeni();
    blok = { gun: gun(), yeni: y && !(acik(y) && konuSt(y).karte) ? y : null };
    if (karisikBaslat(5, 3)) return;
    if (blok.yeni) return yeniAc(blok.yeni);
    ses = { ekran: 'liste' }; render();
  }

  // ---------- Çalış akışı için dış arayüz ----------
  // vadeli konu sayısı / hayalet; Bugün ekranı ve plan buradan okur
  const ozet = () => ({ due: Object.keys(GR).filter(id => vadeli(id)).length, acik: Object.keys(GR).filter(id => acik(id)).length, ghost: hayaletHazir().length, toplam: Object.keys(GR).length });
  function init(a) { api = a; S = null; turCache = null; if (api.S) st(); }
  // bölüme girişte (app: Gramer.yenile) sırası gelen B2 konusu kendiliğinden açılır
  function yenile() { if (api && api.S) { st(); otoAc(); } }
  // test / önizleme: belirli alıştırmaları sırayla göster (FSRS'e ve hayalete yazmaz, log'a yazar)
  function dene(id, nler) { const set = (nler || []).map(n => (GR[id].uebungen || []).find(u => u.n === n)).filter(Boolean); baslatSet(id, 'deneme', set); }
  // konunun kural sayfası (Zayıflar → Bilmediklerim'den)
  function oku(id) { if (!GR[id]) return; ses = { ekran: 'tanit', id, sonra: 'liste' }; render(); }
  // turda cevaplanmış ama Devam'a basılmamış gramer sorusu (X / Esc / arka plan): not işlenir (log, teil, hayalet, Bilmediklerim), bitti çağrılır
  function turBitir() { if (!turAktif() || !ses.q || !ses.q.done || ses.q.notlandi) return false; notla(null, true); return true; }
  root.Gramer = { init, yenile, render, klick, tus, ozet, reset, GR, vadeli, acik, pruef, yazarak, loesung, oku, tekrarSeti: id => tekrarSeti(id), dene,
    // B1 sprinti (S2): durum, günün bloğu, ana turda soru
    SPRINT_SIRA, sprintDurum, blokBaslat, turSorusu, turRender, turKlick, turTus, turBitir,
    // 15.11 B2 sırası: vadeli konular öncelik sırasıyla (tuerkisch-fallen / TeKaMoLo sonda), Bugün'deki gramer kartı önerisi { id, is: 'giris'|'derin'|'tekrar', ad, n? } | null
    B2_SIRA, B1_SIRA, B2_KONU, kapali: id => kapali(id), vadeliSirali: t => vadeliSirali(t == null ? now() : t), gunOnerisi: (t, o) => { otoAc(t == null ? now() : t); return gunOnerisi(t == null ? now() : t, o || {}); },
    // giriş seti bekleyen (kendiliğinden açılmış, kartsız) konular, en yeni önce: [{ id, ad, tr }] (Bugün'deki giriş kartı; hedef bitmeden de)
    girisBekleyen: t => { otoAc(t == null ? now() : t); return girisBekleyen().map(id => ({ id, ad: GR[id].kopf.titel, tr: GR[id].kopf.tr })); },
    // bugün gramer bölümünde bir set ya da tanı oturumu bitti mi (turdaki tek tek gramer soruları sayılmaz; Bugün → ikinci iş için)
    bugunYapildi: t => bugunYapildi(t),
    // DOM'suz iç işler (test): tanı sorusu / cevabı, sıra, konu durumu, +1 aday
    _ic: { pruef, cumlePruef, siraSinar, otoAc, b2Sira, turUebung, kurzOzet, hayaletIzin, turHayaletUygun, girisYok, turSon, fehlerTurIzin, yalnizHayalet, derinYeni, derinSonraki, derinIsle, taniSoru, taniCevap, taniDurum, sprintSira, konuDurum, ekYeni, bugunAcilan, sprintVade, yeniAc, fehlerIzin, zorAralik, esTakas, KILIT_MS, KILIT_YANLIS_MS, ses: () => ses } };
})(window);
