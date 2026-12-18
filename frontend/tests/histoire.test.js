// Histoire : souverains, légendes, lettres d'atelier, pouvoir d'achat, familles, parcours, frontières (point dans un polygone).
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const dir = path.join(__dirname, '..', 'js');
const stub = () => new Proxy(function () {}, { get: (t, k) => (k === Symbol.toPrimitive ? () => '' : stub()), apply: () => stub(), set: () => true });
const ctx = vm.createContext({ console, document: stub(), localStorage: { getItem: () => null, setItem() {} }, navigator: {}, Intl, URL, URLSearchParams, setTimeout, clearTimeout });
ctx.window = ctx;
vm.runInContext('var addModule=()=>{},homeWidget=()=>{},EXT={detail:[],views:{},after:{}},ACT={},CH={},SUBMIT={},vit=()=>false,privateKeys=()=>new Set(),MINT_DB=[],ovn=s=>String(s||"").toLowerCase(),mintPlace=()=>null,state={items:[],people:[]};', ctx);
const load = (f) => vm.runInContext(fs.readFileSync(path.join(dir, f), 'utf8'), ctx, { filename: f });
vm.runInContext(fs.readFileSync(path.join(dir, 'views.js'), 'utf8').match(/function kanjiNum[\s\S]*?\r?\n}\r?\n/)[0], ctx);   // lecture des nombres japonais, partagée avec la vue Outils
['utils.js', 'data-histoire.js', 'data-antique.js', 'data-royal.js', 'data-monde.js', 'feat-histoire.js', 'feat-empires.js'].forEach(load);
const run = (c) => JSON.parse(JSON.stringify(vm.runInContext(c, ctx) ?? null));
const it = (o) => JSON.stringify({ type: 'coin', ...o });

test('souverain reconnu selon le pays et l’année', () => {
  assert.equal(run(`rulerOf(${it({ ruler: 'Louis XIV', country: '250', year: 1690 })}).n`), 'Louis XIV');
  assert.equal(run(`rulerOf(${it({ ruler: 'Louis XIV', country: '250', year: 1800 })})`), null);   // hors règne
  assert.equal(run(`rulerOf(${it({ ruler: 'Napoléon III', country: '250', year: 1856 })}).n`), 'Napoléon III');
  assert.notEqual(run(`rulerOf(${it({ ruler: 'Napoléon III', country: '250', year: 1856 })}).n`), 'Napoléon Ier');
  const t = run(`rulerOf(${it({ ruler: 'Trajan', country: '380', year: 110 })})`);
  assert.equal(t && t.n, 'Trajan');
  assert.ok(run(`reignsAt(${it({ country: '826', year: 1900 })})`).some((r) => r.n === 'Victoria'));
});

test('décodage des légendes', () => {
  const d = run(`decodeLegend('IMP CAES NERVA TRAIAN AVG GERM P M','R')`).filter((x) => x.t).map((x) => x.s);
  for (const w of ['IMP', 'CAES', 'AVG', 'GERM', 'P M']) assert.ok(d.includes(w), w);
  assert.ok(run(`decodeLegend('Liberté · Égalité · Fraternité','F')`).some((x) => x.t));
  assert.deepEqual(run(`decodeLegend('','')`), []);
  assert.match(run(`datesHTML('An 12')`), /1803/);
  assert.match(run(`datesHTML('MDCCLXXXIX')`), /1789/);
});

test('lettre d’atelier et légende tirée des descriptions', () => {
  assert.equal(run(`markCity(${it({ mint: 'A', country: '250', year: 1850 })})`), 'Paris');
  assert.equal(run(`markCity(${it({ mint: 'A', country: '250' })})`), '');
  assert.match(run(`legendOf(${it({ obverse: 'Tête laurée, « LOUIS XIV ROY DE FRANCE »' })})`), /LOUIS XIV/);
});

test('pouvoir d’achat en France', () => {
  const w = run(`worthOf(${it({ denomination: '1 franc', country: '250', year: 1901 })})`);
  assert.ok(w.bread > 1 && w.bread < 5, 'kilos de pain');
  assert.ok(w.eur > 2 && w.eur < 8, 'euros 2025');
  const c = run(`worthOf(${it({ denomination: '10 centimes', country: '250', year: 1960 })})`);
  assert.ok(c && c.n === 0.1 && c.eur > 0.1 && c.eur < 0.4, 'nouveau franc');
  assert.equal(run(`worthOf(${it({ denomination: '1 euro', country: '250', year: 1990 })})`), null);
  assert.equal(run(`worthOf(${it({ denomination: '1 franc', country: '756', year: 1900 })})`), null);
});

test('familles et unions monétaires', () => {
  assert.ok(run(`familyOf(${it({ denomination: 'Denier', country: '250', year: 1200 })})`));
  assert.ok(run(`unionsOf(${it({ denomination: '2 euros', country: '276', year: 2010, metal: 'Bimétallique' })})`).some((u) => u.k === 'euro'));
  assert.ok(run(`unionsOf(${it({ denomination: '5 francs', country: '250', year: 1870, metal: 'Argent' })})`).some((u) => u.k === 'latine'));
});

test('parcours : les prédicats ne lèvent pas d’erreur', () => {
  const items = [{ denomination: '1 franc', country: '250', year: 1960, metal: 'Nickel' }, { denomination: 'Denier', ruler: 'Trajan', year: 110 }, { denomination: '' }];
  vm.runInContext(`var __its=${JSON.stringify(items)}`, ctx);
  const r = run(`H_TOURS.map(t=>tourRun(t,__its).map(s=>s.its.length))`);
  assert.equal(r.length, 14);
});

test('point dans un polygone, trous compris', () => {
  const g = { type: 'Polygon', coordinates: [[[0, 0], [10, 0], [10, 10], [0, 10], [0, 0]], [[4, 4], [6, 4], [6, 6], [4, 6], [4, 4]]] };
  const f = (x, y) => run(`inGeom(${JSON.stringify(g)},${x},${y})`);
  assert.equal(f(2, 2), true); assert.equal(f(5, 5), false); assert.equal(f(12, 5), false);
  assert.equal(run(`flatArea(${JSON.stringify({ type: 'Polygon', coordinates: [g.coordinates[0]] })})`), 100);
});

test('frontières : index et tranches cohérents', () => {
  const v = path.join(__dirname, '..', 'vendor', 'frontieres'), ix = JSON.parse(fs.readFileSync(path.join(v, 'index.json'), 'utf8'));
  ix.slices.slice(0, -1).forEach((s) => assert.ok(fs.existsSync(path.join(v, s + '.json')), s));
  const t = JSON.parse(fs.readFileSync(path.join(v, '1900.json'), 'utf8'));
  const g = t.objects.e.geometries;
  assert.ok(g.length > 50 && g.every((x) => ix.names[x.properties.i]));
});

test('antique : empereurs, impératrices, rois grecs, Byzance', () => {
  const r = (o) => (run(`rulerOf(${it(o)})`) || {}).n;
  assert.equal(r({ ruler: 'Constantin II', year: 338 }), 'Constantin II');
  assert.equal(r({ ruler: 'Constantin', year: 320 }), 'Constantin Ier');
  assert.equal(r({ ruler: 'Faustina II', year: 160 }), 'Faustine la Jeune');
  assert.equal(r({ ruler: 'Lysimaque', country: '300', year: -290 }), 'Lysimaque');
  assert.equal(r({ ruler: 'Basile II', year: 1000 }), 'Basile II');
  assert.equal(r({ ruler: 'Philippe II', year: 248 }), 'Philippe II (empereur romain)');
});

test('exergues du Bas-Empire', () => {
  const m = (s) => (run(`romanMint(${JSON.stringify(s)})`) || {}).city;
  assert.equal(m('PLG'), 'Lyon'); assert.equal(m('TRP•'), 'Trèves'); assert.equal(m('SMANTB'), 'Antioche');
  assert.equal(m('CONSA'), 'Constantinople'); assert.equal(m('SCONST'), 'Arles'); assert.equal(m('CONOB'), 'Constantinople');
  assert.equal(m('ASIS*'), 'Siscia'); assert.equal(m('AQP'), 'Aquilée'); assert.equal(m('SMHB'), 'Héraclée'); assert.equal(m('TSA'), 'Thessalonique');
  assert.equal(m('Lyon'), undefined); assert.equal(m(''), undefined);
  assert.equal(run(`markCity(${it({ ruler: 'Constantin', year: 320, exergue: 'PLG' })})`), 'Lyon');
  assert.equal(run(`markCity(${it({ mint: 'A', country: '250', year: 1850 })})`), 'Paris');   // pas d'effet sur les pièces modernes
});

test('légendes grecques et royales', () => {
  const t = (s, e = '') => run(`decodeLegend(${JSON.stringify(s)},${JSON.stringify(e)})`).filter((x) => x.t).map((x) => x.s);
  assert.deepEqual(t('ΒΑΣΙΛΕΩΣ ΑΛΕΞΑΝΔΡΟΥ', 'R'), ['ΒΑΣΙΛΕΩΣ', 'ΑΛΕΞΑΝΔΡΟΥ']);
  assert.ok(t('βασιλέως λυσιμάχου').includes('ΛΥΣΙΜΑΧΟΥ'));
  assert.ok(t('XPISTIANA RELIGIO', 'F').length === 1);
  assert.match(run(`datesHTML("l'an 4 de la liberté")`), /1792/);
});

test('valeurs : système d’Auguste et livres tournois', () => {
  const a = run(`asWorth(${it({ denomination: 'Denier', ruler: 'Tibère', year: 20 })})`);
  assert.equal(a.as, 16); assert.equal(a.days, 1.6);
  assert.equal(run(`asWorth(${it({ denomination: 'Denier', ruler: 'Trajan', year: 110 })})`), null);   // hors de la période de Tacite
  const l = run(`livreWorth(${it({ denomination: 'Louis d’or', country: '250', year: 1750 })})`);
  assert.equal(l.v, 24); assert.ok(Math.abs(l.fr - 23.70) < 0.01);
  assert.equal(run(`lsd(1.2)`), '1 livre 4 sols');
  assert.equal(run(`livreWorth(${it({ denomination: 'Liard', country: '250', year: 1700 })}).v`), 0.0125);
  assert.ok(run(`livreWorth(${it({ denomination: 'Écu', country: '250', year: 1700 })}).early`));
  assert.equal(run(`livreWorth(${it({ denomination: '5 francs', country: '250', year: 1870 })})`), null);
});

test('cités grecques et catalogues en ligne', () => {
  assert.equal(run(`cityOf(${it({ issuer: 'Athènes', denomination: 'Tétradrachme', year: -440 })}).k`), 'athenes');
  assert.equal(run(`cityOf(${it({ mint: 'Marseille', denomination: '5 francs', year: 1870 })})`), null);   // pas Massalia
  const r = run(`refsOf(${it({ catalog: 'Crawford 494/23 ; RPC I 4567 ; RIC VII Lyon 45' })})`).map((x) => x.u);
  assert.ok(r.includes('https://numismatics.org/crro/id/rrc-494.23'));
  assert.ok(r.includes('https://rpc.ashmus.ox.ac.uk/coins/1/4567'));
  assert.ok(r.some((u) => u.startsWith('https://numismatics.org/ocre/results?q=')));
});

test('monde : Hégire, ères japonaises, sultans ottomans, Alexandrie', () => {
  assert.deepEqual(run('hijriStart(1)'), { y: 622, m: 7, d: 16 });
  const h = run('hijriStart(1223)');
  assert.equal(h.y, 1808); assert.ok(h.m === 2 || h.m === 3);
  assert.match(run(`datesHTML('1223/25')`), /Mahmoud II.*1247/);
  assert.match(run(`datesHTML('Meiji 10')`), /1877/);
  assert.match(run(`datesHTML('昭和五十年')`), /1975/);
  assert.match(run(`datesHTML('年十五和昭')`), /1975.*droite à gauche/);
  assert.match(run(`datesHTML('民國38年')`), /1949/);
  assert.match(run(`datesHTML('L IΓ')`), /an 13 du règne/);
});

test('monde : sapèques, légendes arabes, ateliers des Amériques', () => {
  const c = run(`cashRead('乾隆通宝')`);
  assert.equal(c.e.p, 'qian long'); assert.equal(c.end, '通寶'); assert.equal(c.turned, false);
  assert.equal(run(`cashRead('乾通隆寶')`).turned, true);
  assert.equal(run(`cashOf(${it({ denomination: 'Kangxi tongbao' })}).p`), 'kang xi');
  assert.equal(run(`cashOf(${it({ denomination: '1 franc' })})`), null);
  assert.ok(run(`decodeLegend('ضَرَب في قسطنطينيه','F')`).filter((x) => x.t).length >= 2);
  assert.equal(run(`markCity(${it({ country: '484', year: 1790, mint: 'Mo' })})`), 'Mexico');
  assert.equal(run(`markCity(${it({ country: '068', year: 1650, mint: 'PTS' })})`), 'Potosí');
  assert.equal(run(`rulerOf(${it({ ruler: 'Kangxi', country: '156', year: 1700 })}).n`), 'Kangxi');
});

test('antique : puissance tribunicienne et figures des revers', () => {
  const t = run(`trpOf(${it({ ruler: 'Trajan', issuer: 'Empire romain', year: 116, legend: 'IMP CAES NER TRAIANO OPTIMO AVG GER DAC P M TR P XX COS VI' })})`);
  assert.deepEqual([t.n, t.a, t.b, t.cos], [20, 115, 116, 6]);
  const b = run(`trpOf(${it({ ruler: 'Auguste', issuer: 'Empire romain', year: 13, legend: 'CAESAR AVGVSTVS TR POT XXXVII' })})`);
  assert.deepEqual([b.a, b.b], [14, 15]);   // 37e renouvellement : fin juin 14 (1re : juin 23 av. J.-C.)
  const z = run(`trpOf(${it({ ruler: 'Auguste', issuer: 'Empire romain', year: 1, legend: 'AVGVSTVS TR POT XXIV' })})`);
  assert.deepEqual([z.a, z.b], [1, 2]);   // pas d'année zéro
  assert.ok(run(`iconoOf(${it({ issuer: 'Empire romain', year: 330, legend: 'PROVIDENTIAE AVGG' })})`).some((x) => x.n === 'Providentia'));
  assert.deepEqual(run(`iconoOf(${it({ country: '250', year: 1900, legend: 'PAX' })})`), []);
});
