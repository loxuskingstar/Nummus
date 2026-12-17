// Synchronisation et hors ligne : aucune modification ne doit se perdre (serveur en panne, session expirée, préférences illisibles).
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const dir = path.join(__dirname, '..', 'js');
const el = () => new Proxy(function () {}, { get: (t, k) => (k === Symbol.toPrimitive ? () => '' : el()), apply: () => el(), set: () => true });

function app() {
  const net = { mode: 'ok', writes: [], prefs: {} };
  const R = (status, body) => ({ ok: status < 400, status, json: async () => body });
  const ctx = vm.createContext({
    console: { ...console, warn() {}, error() {} }, Intl, URL, TextEncoder, TextDecoder, setTimeout, clearTimeout, setInterval: () => 0, structuredClone, AbortSignal,
    document: { addEventListener() {}, querySelector: () => null, querySelectorAll: () => [], visibilityState: 'visible' },
    localStorage: { getItem: () => null, setItem() {}, removeItem() {} }, navigator: {}, location: { host: 'x' }, addEventListener() {}, matchMedia: () => ({ addEventListener() {} }),
    fetch: async (u, o = {}) => {
      const m = o.method || 'GET';
      if (net.mode === 'down') throw Object.assign(new Error('réseau'), { name: 'TimeoutError' });
      if (net.mode === 'prefs500' && m === 'GET' && u.includes('/meta/')) return R(500);
      if (net.mode === '401') return R(401);
      if (m !== 'GET') { net.writes.push([m, u, o.body && JSON.parse(o.body)]); return R(204); }
      return R(200, u.includes('/meta/prefs') ? { value: net.prefs } : []);
    },
  });
  ctx.window = ctx; ctx.ACT = {};
  for (const f of ['config.js', 'utils.js', 'store.js', 'state.js', 'events.js', 'feat-offline.js']) vm.runInContext(fs.readFileSync(path.join(dir, f), 'utf8'), ctx, { filename: f });
  vm.runInContext(`var T=[];toast=m=>T.push(m);toastAction=m=>T.push(m);var Q=[],SEQ=0,ui={picked:new Set()};
   makeIdb=()=>Object.assign(MemoryAdapter(),{queue:{add:async e=>{Q.push({...e,seq:++SEQ})},list:async()=>[...Q],del:async s=>{Q=Q.filter(e=>e.seq!==s)}}});
   Store=OfflineRest(RestAdapter('/api'),'/api');`, ctx);
  return { net, run: (c) => vm.runInContext(c, ctx) };
}
const item = (id) => `putItems([{id:'${id}',denomination:'x',type:'coin',status:'owned'}])`;
const settle = () => new Promise((r) => setTimeout(r, 400));

test('préférences illisibles (500) : le profil ne s’ouvre pas et rien n’est écrasé', async () => {
  const { net, run } = app();
  net.mode = 'prefs500';
  await assert.rejects(run("loadUser('local')"));
  await settle();
  assert.deepEqual(net.writes.filter((w) => w[1].includes('/meta/')), []);
});

for (const [mode, nom] of [['401', 'session expirée'], ['down', 'serveur injoignable']])
  test(`${nom} : les écritures attendent puis sont rejouées dans l’ordre`, async () => {
    const { net, run } = app();
    await run("loadUser('local')"); await settle();
    net.mode = mode; net.writes.length = 0;
    for (const n of [1, 2, 3]) assert.equal(await run(item('c' + n)), true);
    await settle();
    assert.equal(net.writes.length, 0);
    assert.ok(run("Q.filter(e=>e.path.includes('/items')).length") >= 3);
    net.mode = 'ok'; await run('Store.flush()');
    assert.equal(run('Q.length'), 0);
    const ids = net.writes.filter((w) => w[1].includes('/items')).flatMap((w) => (w[2].items || [w[2]]).map((i) => i.id));
    assert.deepEqual(ids, ['c1', 'c2', 'c3']);
  });

test('diffPrefs : n’envoie que ce qui a changé', () => {
  const { run } = app();
  const d = (a, b) => JSON.parse(JSON.stringify(run(`diffPrefs(${JSON.stringify(a)},${JSON.stringify(b)})`) ?? null));
  assert.equal(d({ series: [{ id: 'a' }] }, { series: [{ id: 'a' }] }), null);
  const p = d({ series: [{ id: 'a' }, { id: 'b' }], journal: [] }, { series: [{ id: 'a', n: 1 }], journal: [] });
  assert.deepEqual(p.list.series.put, [{ id: 'a', n: 1 }]);
  assert.deepEqual(p.list.series.del, ['b']);
  assert.ok(!JSON.stringify(p).includes('journal'));
});
