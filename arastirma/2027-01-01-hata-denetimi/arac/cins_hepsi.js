// bütün cümle kaynaklarında G.cinsAlts'ın ürettiği alternatifler (denetim listesi)
const G = require('js/grammatik.js'), fs = require('fs');
const genus = new Map(); global.window = {}; eval(fs.readFileSync('daten/nomen.js', 'utf8'));
window.NOMEN.liste.forEach(n => { if (n.plf && n.plf !== n.lemma && !genus.has(n.plf)) genus.set(n.plf, 'pl'); });
window.NOMEN.liste.forEach(n => { genus.set(n.lemma, n.plOnly ? 'pl' : n.art); });
const g = w => genus.get(w) || null;
const D = { 'quellen/saetze.txt': [1, 2], 'quellen/wort_saetze.txt': [2, 3], 'quellen/saetze_refl.txt': [1, 2], 'quellen/kaliplar.txt': [1, 2] };
let n = 0, m = 0; const out = [];
for (const [f, [di, ti]] of Object.entries(D)) fs.readFileSync('' + f, 'utf8').split('\n').forEach((l, no) => {
  if (!l.includes(' | ') || l.startsWith('#')) return;
  const p = l.split(' | ').map(x => x.trim()); if (p.length <= ti) return;
  const alts = p[di].split('||').map(x => x.trim()), tr = p[ti];
  const v = []; alts.forEach(a => G.cinsAlts(a, tr, { genus: g }).forEach(x => { if (!alts.includes(x) && !v.includes(x)) v.push(x); }));
  if (v.length) { n++; m += v.length; out.push(`${f.split('/')[1]}:${no + 1}\t${tr}\t${alts[0]}\t${v.join(' ‖ ')}`); }
});
fs.writeFileSync(process.argv[2], 'yer\tTürkçe\tasıl Almanca\türetilen alternatif(ler)\n' + out.join('\n') + '\n');
console.log('cümle', n, 'alternatif', m);
