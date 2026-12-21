// Tests de la logique pure (sans navigateur) : utils.js et search.js sont chargés dans un contexte vm
// qui fournit le strict minimum de DOM.
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const dir = path.join(__dirname, '..', 'js');
const stub = () => new Proxy(function () {}, { get: () => stub(), apply: () => stub() });
const ctx = vm.createContext({ console, document: stub(), window: {}, localStorage: { getItem: () => null, setItem() {} }, navigator: {}, Intl, URL, TextEncoder, TextDecoder, setTimeout, clearTimeout });
ctx.window = ctx;
for (const f of ['utils.js', 'search.js']) {
  try { vm.runInContext(fs.readFileSync(path.join(dir, f), 'utf8'), ctx, { filename: f }); }
  catch (e) { console.error('chargement', f, e.message); }
}
// dépendances d'état fournies par d'autres scripts (mode vitrine, pays, quantité…)
vm.runInContext("var vit=()=>false;var privateKeys=()=>new Set();var searchText=i=>norm(Object.values(i).join(' '));",ctx);
const run = (code) => vm.runInContext(code, ctx);

test('norm : minuscules sans accents', () => {
  assert.equal(run("norm('Évêché ÉTÉ')"), 'eveche ete');
});
test('yearSpan : année simple, plage, année avant J.-C.', () => {
  assert.equal(run("yearSpan({year:1920})"), '1920');
  assert.match(run("yearSpan({year:-44,yearEnd:-31})"), /44.*–.*31/);
  assert.equal(run("yearSpan({year:1900,yearEnd:1900})"), '1900');
  assert.equal(run("yearSpan({})"), '');
});
test('recherche : ET implicite, OR, négation, champ numérique', () => {
  const it = (o) => JSON.stringify(o);
  const m = (q, o) => run(`matchItem(${it(Object.assign({ id: 'x', type: 'coin', status: 'owned' }, o))},{q:${JSON.stringify(q)}})`);
  assert.equal(m('franc argent', { denomination: '1 franc', metal: 'Argent' }), true);
  assert.equal(m('franc or', { denomination: '1 franc', metal: 'Argent' }), false);
  assert.equal(m('franc OR dollar', { denomination: '1 dollar' }), true);
  assert.equal(m('-franc', { denomination: '1 franc' }), false);
  assert.equal(m('annee:1900..1950', { denomination: 'x', year: 1920 }), true);
  assert.equal(m('poids:>10', { denomination: 'x', weight: 5 }), false);
});
test('recherche : champs ajoutés (graveur, dynastie, symbole)', () => {
  const m = (q, o) => run(`matchItem(${JSON.stringify(Object.assign({ id: 'x', type: 'coin', status: 'owned', denomination: 'd' }, o))},{q:${JSON.stringify(q)}})`);
  assert.equal(m('graveur:dupre', { engraver: 'Dupré' }), true);
  assert.equal(m('dynastie:capetiens', { dynasty: 'Capétiens' }), true);
  assert.equal(m('symbole:aigle', { symbols: 'Aigle, croix' }), true);
});
test('statuts et reste à faire : filtre et recherche', () => {
  vm.runInContext(fs.readFileSync(path.join(dir, 'feat-marks.js'), 'utf8').split('/* ---------- édition rapide')[0] + ';var state={settings:{}};', ctx);
  const m = (f, o) => run(`matchItem(${JSON.stringify(Object.assign({ id: 'x', type: 'coin', status: 'owned', denomination: 'd' }, o))},${JSON.stringify(f)})`);
  assert.equal(m({ mark: 'vendre' }, { marks: ['vendre'] }), true);
  assert.equal(m({ mark: 'vendre' }, { marks: ['photo'] }), false);
  assert.equal(m({ mark: '_todo' }, { todo: 'peser la pièce' }), true);
  assert.equal(m({ mark: '_todo' }, { todo: '   ' }), false);
  assert.equal(m({ q: 'statut:vendre' }, { marks: ['vendre'] }), true);
  assert.equal(m({ q: 'is:afaire' }, { todo: 'photo de la tranche' }), true);
  assert.equal(m({ q: 'afaire:tranche' }, { todo: 'photo de la tranche' }), true);
});
test('Numista : N# collé (numéro ou adresse) et adresses d’image', () => {
  const src = fs.readFileSync(path.join(dir, 'feat-photo.js'), 'utf8');
  for (const name of ['nmPicUrl', 'nmNum']) vm.runInContext(src.match(new RegExp('function ' + name + '[\\s\\S]*?\\r?\\n}\\r?\\n'))[0], ctx);
  assert.equal(run("nmNum('201686')"), '201686');
  assert.equal(run("nmNum(' N# 201686 ')"), '201686');
  assert.equal(run("nmNum('https://fr.numista.com/catalogue/note201686.html')"), '201686');
  assert.equal(run("nmNum('https://en.numista.com/catalogue/pieces2086.html#issues')"), '2086');
  assert.equal(run("nmNum('https://en.numista.com/201686')"), '201686');
  assert.equal(run("nmNum('P 115')"), '');
  assert.equal(run("nmPicUrl({picture:'https://en.numista.com/catalogue/photos/a.jpg'})"), 'https://en.numista.com/catalogue/photos/a.jpg');
  assert.equal(run("nmPicUrl({thumbnail:'/catalogue/photos/b-180.jpg'})"), 'https://en.numista.com/catalogue/photos/b-180.jpg');
  assert.equal(run("nmPicUrl('http://fr.numista.com/x.jpg')"), 'https://fr.numista.com/x.jpg');
  assert.equal(run("nmPicUrl({picture:'https://evil.example/x.jpg'})"), '');
});
test('Numista : cadre des photos liées rangé dans l’adresse', () => {
  const src = fs.readFileSync(path.join(dir, 'feat-photo.js'), 'utf8');
  vm.runInContext(src.match(/const NMC_RE=[\s\S]*?const nmcUrl=.*\r?\n/)[0], ctx);
  const u = 'https://en.numista.com/catalogue/photos/a.jpg';
  assert.equal(run(`nmcUrl('${u}',{s:'c',x:.1,y:.05,w:.8,h:.9})`), u + '#nmc=c,0.1000,0.0500,0.8000,0.9000');
  assert.equal(run(`JSON.stringify(nmcParse('${u}#nmc=q,0.1000,0.0500,0.8000,0.9000'))`), JSON.stringify({ base: u, c: { s: 'q', x: .1, y: .05, w: .8, h: .9 } }));
  assert.equal(run(`JSON.stringify(nmcParse('${u}'))`), JSON.stringify({ base: u, c: null }));
  assert.equal(run(`nmcParse('${u}#nmc=c,0,0,0,0').c`), null);
  assert.equal(run(`nmcUrl('${u}',null)`), u);
});
test('filtre : origine des photos (perso, Numista, mixte, aucune)', () => {
  const m = (f, o) => run(`matchItem(${JSON.stringify(Object.assign({ id: 'x', type: 'coin', status: 'owned', denomination: 'd' }, o))},${JSON.stringify(f)})`);
  const own = { imgs: [{ id: 'im_1', role: 'front' }] }, nm = { imgs: [{ id: 'nmw_1', role: 'front', src: 'numista' }] };
  const mix = { imgs: [{ id: 'im_1', role: 'front' }, { id: 'nmw_2', role: 'back', src: 'numista' }] };
  assert.equal(m({ photo: 'own' }, own), true);
  assert.equal(m({ photo: 'own' }, mix), false);
  assert.equal(m({ photo: 'nm' }, nm), true);
  assert.equal(m({ photo: 'nm' }, mix), true);
  assert.equal(m({ photo: 'nm' }, own), false);
  assert.equal(m({ photo: 'mix' }, mix), true);
  assert.equal(m({ photo: 'none' }, {}), true);
  assert.equal(m({ photo: 'none' }, own), false);
  assert.equal(m({ q: 'is:numista' }, mix), true);
  assert.equal(m({ q: 'is:perso' }, nm), false);
  assert.equal(m({ q: 'photo:sans' }, {}), true);
  assert.equal(m({ q: 'is:sansphoto' }, own), false);
});
test('types : regroupement par N° Numista ou par nom', () => {
  const src = fs.readFileSync(path.join(dir, 'feat-types.js'), 'utf8');
  vm.runInContext(src.match(/const typeName=[\s\S]*?\nconst yOf=/)[0].replace(/\nconst yOf=$/, ''), ctx);
  const l = [
    { id: 'a', type: 'coin', country: '250', denomination: '1 centime Épi', metal: 'Acier', year: 1962, numista: '1002' },
    { id: 'b', type: 'coin', country: '250', denomination: '1 centime  épi', metal: 'acier', year: 1963 },
    { id: 'c', type: 'coin', country: '250', denomination: '1 centime Épi', metal: 'Inox', year: 1964, numista: 'N# 1002' },
    { id: 'd', type: 'coin', country: '250', denomination: 'Denier', ruler: 'Louis le Pieux', year: 820 },
    { id: 'e', type: 'coin', country: '250', denomination: 'Denier', ruler: 'Auguste', year: 20 },
  ];
  const k = JSON.parse(run(`JSON.stringify([...typeKeys(${JSON.stringify(l)}).entries()])`));
  const m = new Map(k);
  assert.equal(m.get('a'), m.get('b'));   // même nom (casse, accents, espaces)
  assert.equal(m.get('a'), m.get('c'));   // même N# malgré un autre métal
  assert.notEqual(m.get('d'), m.get('e')); // souverains différents
});
