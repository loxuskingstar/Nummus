// Histoire : souverains, légendes, lettres d'atelier, pouvoir d'achat, familles, parcours, frontières (point dans un polygone).
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const dir = path.join(__dirname, '..', 'js');
const stub = () => new Proxy(function () {}, { get: (t, k) => (k === Symbol.toPrimitive ? () => '' : stub()), apply: () => stub(), set: () => true });
const ctx = vm.createContext({ console, document: stub(), localStorage: { getItem: () => null, setItem() {} }, navigator: {}, Intl, URL, URLSearchParams, setTimeout, clearTimeout });
ctx.window = ctx;
vm.runInContext('var addModule=()=>{},homeWidget=()=>{},EXT={detail:[],views:{},after:{}},ACT={},CH={},SUBMIT={},vit=()=>false,privateKeys=()=>new Set(),MINT_DB=[],mintPlace=()=>null,state={items:[],people:[]};', ctx);
const load = (f) => vm.runInContext(fs.readFileSync(path.join(dir, f), 'utf8'), ctx, { filename: f });
['utils.js', 'data-histoire.js', 'feat-histoire.js', 'feat-empires.js'].forEach(load);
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
  assert.equal(r.length, 8);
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
