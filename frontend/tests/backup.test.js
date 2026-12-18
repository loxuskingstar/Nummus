// Sauvegarde JSON : un export réimporté redonne les mêmes fiches (dont le module Histoire), et un fichier piégé est assaini.
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const dir = path.join(__dirname, '..', 'js');
const ctx = vm.createContext({
  console: { ...console, warn() {}, error() {} }, Intl, URL, TextEncoder, TextDecoder, setTimeout, clearTimeout, structuredClone,
  document: { addEventListener() {}, querySelector: () => null, querySelectorAll: () => [] },
  localStorage: { getItem: () => null, setItem() {}, removeItem() {} }, navigator: {}, location: { host: 'x' }, addEventListener() {}, matchMedia: () => ({ addEventListener() {} }),
});
ctx.window = ctx; ctx.ACT = {};
for (const f of ['config.js', 'utils.js', 'store.js', 'state.js']) vm.runInContext(fs.readFileSync(path.join(dir, f), 'utf8'), ctx, { filename: f });
vm.runInContext("Store=MemoryAdapter();state={userId:'autre',items:[]};", ctx);
const run = async (c) => JSON.parse(JSON.stringify((await vm.runInContext(`(async()=>{${c}})()`, ctx)) ?? null));

const item = {
  id: 'r1', type: 'coin', status: 'owned', denomination: 'Louis d’or', country: '250', year: 1690, ruler: 'Louis XIV', created: 1,
  legend: 'LVD XIIII D G FR ET NAV REX', exergue: '', findspot: 'Rouen', story: 'Trouvée **au grenier**',
  journey: [{ id: 'j1', k: 'mint', p: 'Paris', lat: 48.857, lon: 2.352, y: 1690, sure: true, n: '' }],
  pins: [{ id: 'p1', m: 'im1', x: 30, y: 40, t: 'Lettre A : Paris' }, { id: 'p2', m: 'im1', x: 50, y: 50, c: 'portrait', h: 'Portrait de Louis XV', t: 'Tête laurée' }],
  sources: [{ id: 's1', title: 'Louis XIV', text: 'Roi de France', d: 1 }],
};

test('export puis import : les champs Histoire sont conservés', async () => {
  const back = await run(`
    await Store.items.bulkPut('u',[${JSON.stringify(item)}]);
    await Store.meta.put('u','prefs',{people:[{id:'louis xiv',title:'Louis XIV',text:'…'}]});
    const json=JSON.parse(JSON.stringify(await DataIO.export('u')));
    await DataIO.import('v',json,'replace');
    return {items:await Store.items.list('v'),prefs:await Store.meta.get('v','prefs')};`);
  const it = back.items.find((x) => x.id === 'r1');
  for (const k of ['story', 'journey', 'pins', 'sources', 'legend', 'findspot', 'ruler']) assert.deepEqual(it[k], item[k], k);
  assert.deepEqual(back.prefs.people.map((p) => p.title), ['Louis XIV']);
});

test('fichier piégé : identifiant, miniature externe et structures assainis', async () => {
  const s = await run(`return sanitizeItem(${JSON.stringify({
    id: '"><img src=x>', cover: 'https://pisteur.example/p.gif', denomination: 'x',
    pins: [{ id: 'a"b', x: 'abc', y: 10, t: 't' }, { id: 'ok', m: 'im', x: 50, y: 150 }, { id: 'p2', m: 'im', x: 10, y: 20, t: 'z'.repeat(1000), c: '<script>', h: 'h'.repeat(200) }, 'texte'],
    journey: [{ lat: 95, lon: 0 }, { id: 'j', k: 'use', p: 'Lyon', lat: '45.7', lon: '4.8', y: 'abc' }],
    sources: 'pas une liste',
  })})`);
  assert.match(s.id, /^[A-Za-z0-9_.:-]+$/);
  assert.equal(s.cover, '');
  assert.equal(s.pins.length, 1); assert.equal(s.pins[0].t.length, 300); assert.match(s.pins[0].id, /^p2$/); assert.equal(s.pins[0].c, undefined); assert.equal(s.pins[0].h.length, 80);
  assert.deepEqual(s.journey.map((j) => [j.lat, j.lon, j.y]), [[45.7, 4.8, '']]);
  assert.deepEqual(s.sources, []);
  const keep = await run(`return sanitizeItem({id:'a',cover:'data:image/jpeg;base64,AAAA'}).cover`);
  assert.equal(keep, 'data:image/jpeg;base64,AAAA');
});
