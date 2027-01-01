# Doğrulanmış öğe önerileri: Türkçe anlam (kaynak dosyalar) + öğe başına eş anlamlı listesi (daten/anlamdas_oge.js)
# Kullanım: python3 uygula_o.py <depo> <cikti klasörü> [--yaz]
import json, sys, os, re, collections, subprocess
REPO, CIK = sys.argv[1], sys.argv[2]; YAZ = '--yaz' in sys.argv
def jl(f): return [json.loads(l) for l in open(os.path.join(CIK, f), encoding='utf-8') if l.strip()]
O = sum((jl(f + '.jsonl') for f in ['o1', 'o2', 'o3', 'o4', 'o5', 'o6']), [])
V = {x['id']: x for f in ['vo1', 'vo2', 'vo3', 'vo45', 'vo6'] for x in jl(f + '.jsonl')}
# öğeler (daten/*.js)
js = r"""
const fs=require('fs'); global.window={};
['verben','nomen','woerter'].forEach(f=>eval(fs.readFileSync(process.argv[1]+'/daten/'+f+'.js','utf8')));
const out={};
(window.VERBEN.liste||window.VERBEN).forEach(v=>out[v.id]={k:'v',anz:v.anz,inf:v.inf,tr:v.tr});
window.NOMEN.liste.forEach(n=>out[n.id]={k:'n',art:n.art,lemma:n.lemma,tr:n.tr,plOnly:!!n.plOnly});
(window.WOERTER.liste||window.WOERTER).forEach(w=>out[w.id]={k:'w',de:w.de,tr:w.tr});
console.log(JSON.stringify(out));
"""
IT = json.loads(subprocess.run(['node', '-e', js, REPO], capture_output=True, text=True, check=True).stdout)
say = collections.Counter(); sorun = []
# ---------- Türkçe anlam ----------
D = {f: open(os.path.join(REPO, 'quellen', f), encoding='utf-8').read().split('\n') for f in ['verben.txt', 'nomen.txt', 'nomen_extra.txt', 'woerter.txt']}
def alanlar(l): return [x.strip() for x in l.split('|')]
def bul(it, tr_eski):
    aday = []
    for f, L in D.items():
        if (it['k'] == 'v') != (f == 'verben.txt') or (it['k'] == 'w') != (f == 'woerter.txt'): continue
        for i, l in enumerate(L):
            if not l.strip() or l.startswith('#'): continue
            a = alanlar(l)
            ti = 3 if f in ('verben.txt', 'woerter.txt') else 2
            if len(a) <= ti or a[ti] != tr_eski: continue
            if it['k'] == 'v' and a[0] == it['anz'].replace('sich(D)', 'sich(D)'): aday.append((f, i, ti))
            elif it['k'] == 'w' and a[0] == it['de']: aday.append((f, i, ti))
            elif it['k'] == 'n' and re.sub(r',.*$', '', a[0]).split(' ', 1)[-1].strip() == it['lemma']: aday.append((f, i, ti))
    return aday
trdeg = []
for x in O:
    if not x.get('tr_yeni'): continue
    it = IT.get(x['id']); v = V.get(x['id'], {})
    if not it: sorun.append((x['id'], 'öğe yok')); continue
    yeni = x['tr_yeni'].strip()
    if v.get('tr') == 'red': say['tr red (doğrulayıcı)'] += 1; continue
    if v.get('tr') and v['tr'] not in ('kabul', 'red'): yeni = v['tr'].strip(); say['tr düzeltildi (doğrulayıcı)'] += 1
    if x.get('emin') == 0 and not v.get('tr'): say['tr emin değil: atlandı'] += 1; continue
    if yeni == it['tr']: say['tr aynı'] += 1; continue
    if '|' in yeni or '\n' in yeni or not yeni: sorun.append((x['id'], 'tr biçimi: ' + yeni)); continue
    a = bul(it, it['tr'])
    if len(a) != 1: sorun.append((x['id'], f"kaynak satırı {len(a)} eşleşme: {it.get('anz') or it.get('lemma') or it.get('de')} | {it['tr']}")); continue
    f, i, ti = a[0]; al = D[f][i].split('|')
    al[ti] = ' ' + yeni + (' ' if ti < len(al) - 1 else '')
    D[f][i] = '|'.join(al); say['tr uygulandı'] += 1; trdeg.append((x['id'], it['tr'], yeni))
# ---------- eş anlamlılar ----------
def lemma(it): return (it['inf'] if it['k'] == 'v' else it['lemma'] if it['k'] == 'n' else it['de'])
def nk(w): return re.sub(r'[^a-zäöüß ]', ' ', w.lower()).replace('  ', ' ').strip()
def temiz(w, it):
    w = re.sub(r'\s+', ' ', str(w)).strip()
    w = re.sub(r'^(der|die|das)\s+', '', w); w = re.sub(r'^sich(\(D\))?\s+', '', w); w = re.sub(r'\s*\(.*\)\s*$', '', w)
    if not w or re.search(r'[^A-Za-zÄÖÜäöüß \-…]', w): return None
    hedef = nk(re.sub(r'^sich(\(D\))?\s+', '', lemma(it)))
    if nk(w) == hedef or nk(w) == nk(hedef.split(' ')[0]) and it['k'] == 'v': return None
    return w
OGE = {}
for x in O:
    it = IT.get(x['id'])
    if not it: continue
    v = V.get(x['id']); g = (v if v else x).get('guclu') or []; z = (v if v else x).get('zayif') or []
    if v: say['eş anlamlı: doğrulayıcı listesi'] += 1
    G = []; Z = []
    for w in g:
        t = temiz(w, it)
        if t and nk(t) not in [nk(y) for y in G]: G.append(t)
    for w in z:
        t = temiz(w, it)
        if t and nk(t) not in [nk(y) for y in G + Z]: Z.append(t)
    if G or Z: OGE[x['id']] = {k: l for k, l in (('g', G), ('z', Z)) if l}
say['eş anlamlı yazılan öğe'] = len(OGE); say['güçlü çift'] = sum(len(o.get('g', [])) for o in OGE.values()); say['zayıf çift'] = sum(len(o.get('z', [])) for o in OGE.values())
# cevap denetçilerinin (a*) eş anlamlı önerileri: listede yoksa raporla
ek = []
for f in ['a1', 'a2', 'a3', 'a4']:
    for x in jl(f + '.jsonl'):
        o = x.get('oneri') or {}
        if not isinstance(o, dict) or not o.get('anlamdas') or o.get('emin') == 0 or x.get('etiket') == 'sert': continue
        id_ = str(x.get('id', '')).split(':')[0]; it = IT.get(id_)
        if not it: continue
        for w in o['anlamdas'][1:]:
            t = temiz(w, it)
            if not t: continue
            var = OGE.get(id_, {})
            nerede = 'g' if nk(t) in [nk(y) for y in var.get('g', [])] else 'z' if nk(t) in [nk(y) for y in var.get('z', [])] else None
            ek.append((id_, lemma(it), t, o.get('guc'), nerede))
gor = set()
print('— cevap denetçisi eş anlamlıları (öğe listesinde durumu):')
for e in ek:
    if e in gor: continue
    gor.add(e); print('  ', e)
for k in sorted(say): print(f'{say[k]:6d}  {k}')
print('sorun:', len(sorun))
for s in sorun[:40]: print('  ', s)
json.dump({'oge': OGE, 'tr': trdeg, 'a_ek': sorted(gor, key=str)}, open(os.path.join(CIK, 'o_sonuc.json'), 'w', encoding='utf-8'), ensure_ascii=False)
if YAZ:
    for f, L in D.items(): open(os.path.join(REPO, 'quellen', f), 'w', encoding='utf-8').write('\n'.join(L))
    print('kaynaklar yazıldı')
