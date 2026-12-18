// Vérifie que les pages Wikipédia citées par frontend/js/data-histoire.js, data-antique.js, data-royal.js et data-monde.js existent (et signale les redirections).
// node tools/check-histoire.js [--extraits]   : avec --extraits, affiche l'introduction des pages de trésors, pour relecture.
const fs = require('fs'), path = require('path'), vm = require('vm');
const ctx = vm.createContext({ rulerOf: () => null, hasYear: () => false, norm: (s) => s, cname: (c) => c, isEmpty: (v) => v == null, MINT_DB: [], ovn: (s) => String(s || '').toLowerCase(), fromRoman: () => 0 });
const src = ['data-histoire.js', 'data-antique.js', 'data-royal.js', 'data-monde.js'].map((f) => fs.readFileSync(path.join(__dirname, '..', 'frontend', 'js', f), 'utf8')).join('\n;');
vm.runInContext(src + ';var D={H_EVENTS,H_RULERS,H_PAGE,H_FAMILIES,H_UNIONS,H_HOARDS,H_REGIMES,H_CITIES};', ctx);
const D = ctx.D, pages = [...new Set([...D.H_EVENTS, ...D.H_FAMILIES, ...D.H_UNIONS, ...D.H_HOARDS, ...D.H_CITIES].map((x) => x.w).filter((w) => !w.startsWith('en:')).concat(D.H_RULERS.map((r) => D.H_PAGE[r.n] || r.n.replace(/’/g, "'")), D.H_REGIMES.map((r) => r[0])))];
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
async function api(params) {
  for (;;) {
    const r = await fetch('https://fr.wikipedia.org/w/api.php?' + new URLSearchParams({ action: 'query', format: 'json', redirects: 1, ...params }), { headers: { 'User-Agent': 'check-histoire/1.0 (script hors ligne)' } });
    if (r.status !== 429) return r.json();
    await wait(1000 * (+r.headers.get('retry-after') || 30));
  }
}
(async () => {
  let bad = 0;
  for (let i = 0; i < pages.length; i += 50) {
    const q = (await api({ titles: pages.slice(i, i + 50).join('|'), prop: 'pageprops|description' })).query;
    for (const p of Object.values(q.pages)) {
      if (p.missing !== undefined) { bad++; console.log('ABSENTE      ', p.title); } else if (p.pageprops && p.pageprops.disambiguation !== undefined) { bad++; console.log('HOMONYMIE    ', p.title); } else if (process.argv.includes('--tout')) console.log('ok', p.title, '—', p.description || '');
    }
    (q.redirects || []).forEach((r) => console.log('redirection  ', r.from, '->', r.to));
    await wait(2000);
  }
  if (process.argv.includes('--extraits')) for (const h of D.H_HOARDS.filter((x) => !x.w.startsWith('en:'))) {
    const p = Object.values((await api({ titles: h.w, prop: 'extracts|coordinates', exintro: 1, explaintext: 1 })).query.pages)[0];
    console.log('\n##', h.n, h.lat, h.lon, h.f, '|', h.t, '\n  ', JSON.stringify(p.coordinates || ''), (p.extract || '').slice(0, 900)); await wait(2000);
  }
  console.log(pages.length + ' pages, ' + bad + ' à corriger'); process.exitCode = bad ? 1 : 0;
})();
