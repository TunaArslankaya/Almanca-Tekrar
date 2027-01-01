# Doğrulanmış cümle (t*) ve gramer (g*) önerilerini kaynak dosyalara uygular. Satır eklenmez / silinmez / yeri değişmez.
# Kullanım: python3 uygula_tg.py <depo> <cikti klasörü> [--yaz]
import json, sys, os, re, collections
REPO, CIK = sys.argv[1], sys.argv[2]; YAZ = '--yaz' in sys.argv
def jl(f):
    p = os.path.join(CIK, f)
    return [json.loads(l) for l in open(p, encoding='utf-8') if l.strip()] if os.path.exists(p) else []
def rel(d):
    d = d.replace('\\', '/')
    i = d.find('quellen/')
    return d[i:] if i >= 0 else ('quellen/grammatik/' + os.path.basename(d) if not d.startswith('quellen') and os.path.exists(os.path.join(REPO, 'quellen/grammatik', os.path.basename(d))) else 'quellen/' + os.path.basename(d))
ONER = {'t': ['t1', 't2', 't3', 't4', 't5', 't6', 't7', 't8', 't9'], 'g': ['g1', 'g2', 'g3']}
DOGR = {'t': ['vt1', 'vt2', 'vt3', 'vt4', 'vt5', 'vt6', 'vt79', 'vt8'], 'g': ['vg1', 'vg2', 'vg3']}
say = collections.Counter(); sorun = []; dosyalar = {}; glossen_deg = []
def satirlar(f):
    if f not in dosyalar: dosyalar[f] = open(os.path.join(REPO, f), encoding='utf-8').read().split('\n')
    return dosyalar[f]
def parca(line): return [x.strip() for x in line.replace(' || ', '\x00').split('|')]
def cumle_gecerli(f, eski, yeni):
    a, b = parca(eski), parca(yeni)
    n = 4 if f.endswith('wort_saetze.txt') else 3
    if len(a) != n: return 'eski satır biçimi beklenmedik'
    if len(b) != n: return f'alan sayısı {len(b)} (beklenen {n})'
    if a[0] != b[0]: return 'id değişmiş'
    if n == 4 and a[1] != b[1]: return 'kelime alanı değişmiş'
    de = b[n - 2].split('\x00'); tr = b[n - 1]
    if not tr or any(not x.strip() for x in de): return 'boş alan / alternatif'
    de = [x.strip() for x in de]
    if len(set(de)) != len(de): return 'yinelenen alternatif'
    if '\n' in yeni or '\t' in yeni: return 'satır sonu / sekme'
    if re.search(r'\|\|\S|\S\|\|', yeni): return '|| boşluksuz'
    if any(re.search(r'[a-zäöüß] / [a-zäöüßA-Z]', x) for x in de) and not any(' / ' in x for x in parca(eski)[n - 2].split('\x00')): return 'eğik çizgili alternatif'
    return None
def gramer_gecerli(eski, yeni):
    a, b = [x.strip() for x in eski.split('|')], [x.strip() for x in yeni.split('|')]
    if len(a) != len(b): return f'alan sayısı {len(b)} (eski {len(a)})'
    if a[0] != b[0] or a[1] != b[1]: return 'tür / zorluk değişmiş'
    if '\n' in yeni: return 'satır sonu'
    return None
for tur in ('t', 'g'):
    dog = {}
    for f in DOGR[tur]:
        for x in jl(f + '.jsonl'): dog[(rel(x['dosya']), int(x['satir']))] = x
    gorulen = set()
    for f in ONER[tur]:
        for x in jl(f + '.jsonl'):
            d, n = rel(x['dosya']), int(x['satir']); key = (d, n); say[tur + ' öneri'] += 1
            if key in gorulen: sorun.append((key, 'aynı satıra ikinci öneri')); continue
            gorulen.add(key)
            L = satirlar(d)
            if L[n - 1] != x['eski']: sorun.append((key, 'eski satır dosyayla uyuşmuyor')); continue
            v = dog.get(key); yeni = x['yeni']
            if v and v.get('karar') == 'red': say[tur + ' red (doğrulayıcı)'] += 1; continue
            if v and v.get('karar') == 'duzelt':
                if not v.get('yeni'): sorun.append((key, 'duzelt ama yeni yok')); continue
                yeni = v['yeni']; say[tur + ' düzeltildi (doğrulayıcı)'] += 1
            yeni = yeni.rstrip()
            if yeni == x['eski']: say[tur + ' değişiklik yok'] += 1; continue
            hata = cumle_gecerli(d, x['eski'], yeni) if tur == 't' else gramer_gecerli(x['eski'], yeni)
            if hata: sorun.append((key, hata + ' :: ' + yeni[:120])); say[tur + ' geçersiz'] += 1; continue
            if tur == 't':
                nn = 4 if d.endswith('wort_saetze.txt') else 3
                a, b = parca(x['eski']), parca(yeni)
                ea, eb = a[nn - 2].split('\x00'), b[nn - 2].split('\x00')
                if ea[0].strip() != eb[0].strip(): glossen_deg.append((ea[0].strip(), eb[0].strip(), key)); say['t asıl Almanca değişti'] += 1
                if a[nn - 1] != b[nn - 1]: say['t Türkçe değişti'] += 1
                say['t yeni alternatif'] += len([y for y in eb[1:] if y.strip() not in [z.strip() for z in ea]])
                say['t silinen alternatif'] += len([y for y in ea[1:] if y.strip() not in [z.strip() for z in eb]])
            else:
                a, b = [y.strip() for y in x['eski'].split('|')], [y.strip() for y in yeni.split('|')]
                if a[2] != b[2] or a[-1] != b[-1] or (len(a) > 5 and a[5] != b[5]): say['g soru / Türkçe değişti'] += 1
                say['g yeni alternatif'] += max(0, len(b[3].split(' / ')) - len(a[3].split(' / ')))
            L[n - 1] = yeni; say[tur + ' uygulandı'] += 1
    # doğrulayıcının yazdığı ama öneride olmayan satır
    for key in dog:
        if key not in gorulen: sorun.append((key, 'doğrulayıcı satırı öneride yok'))
# glossen anahtarları
G = satirlar('quellen/glossen.txt'); gi = {}
for i, l in enumerate(G):
    if ' | ' in l and not l.startswith('#'): gi.setdefault(l.split(' | ')[0].strip(), []).append(i)
for eski, yeni, key in glossen_deg:
    if eski in gi:
        for i in gi[eski]:
            if yeni in gi: say['glossen: yeni anahtar zaten var'] += 1
            else: G[i] = yeni + ' | ' + G[i].split(' | ', 1)[1]; say['glossen anahtarı güncellendi'] += 1
    else: say['glossen: anahtar yok (iş yok)'] += 1
for k in sorted(say): print(f'{say[k]:6d}  {k}')
print('sorun:', len(sorun))
for k, h in sorun[:60]: print('  ', k, h)
if YAZ:
    for f, L in dosyalar.items(): open(os.path.join(REPO, f), 'w', encoding='utf-8').write('\n'.join(L))
    print('yazıldı:', len(dosyalar), 'dosya')
