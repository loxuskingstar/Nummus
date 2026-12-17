// Billets (numéros de série, origine des euros, dimensions) et lecture d'une fiche Numista.
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const dir = path.join(__dirname, '..', 'js');
const stub = () => new Proxy(function () {}, { get: (t, k) => (k === Symbol.toPrimitive ? () => '' : stub()), apply: () => stub(), set: () => true });
const ctx = vm.createContext({ console, document: stub(), localStorage: { getItem: () => null, setItem() {} }, navigator: {}, Intl, URL, TextEncoder, TextDecoder, setTimeout, clearTimeout });
ctx.window = ctx;
// DOMParser minimal : suffit pour vérifier que le HTML des commentaires est retiré
ctx.DOMParser = class { parseFromString(h) { return { body: { textContent: h.replace(/<[^>]+>/g, '') } }; } };
vm.runInContext('var addModule=()=>{},EXT={detail:[]},ACT={},CH={},vit=()=>false,privateKeys=()=>new Set();', ctx);
const load = (f) => vm.runInContext(fs.readFileSync(path.join(dir, f), 'utf8'), ctx, { filename: f });
['utils.js', 'integrations.js', 'feat-notes.js'].forEach(load);
const run = (c) => JSON.parse(JSON.stringify(vm.runInContext(c, ctx) ?? null));
const traits = (s) => run(`serialTraits(${JSON.stringify(s)})`).map((t) => t.k);

test('numéros remarquables', () => {
  assert.deepEqual(traits('A 77777777'), ['solid']);
  assert.ok(traits('12345678').includes('ladder'));
  assert.ok(traits('B12344321C').includes('radar'));
  assert.ok(traits('45454545').includes('repeater'));
  assert.ok(traits('45454545').includes('binary'));
  assert.deepEqual(traits('00000042'), ['low']);
  assert.deepEqual(traits('14071789'), ['date']);
  assert.deepEqual(traits('83650274'), []);
  assert.deepEqual(traits('1234'), []);      // trop court pour dire quoi que ce soit
  assert.deepEqual(traits(undefined), []);
});

test('billets en euros : pays, clé de contrôle, imprimeur', () => {
  const eu = (serial, o = {}) => run(`euroOrigin(${JSON.stringify({ type: 'note', denomination: '20 euros', serial, ...o })})`);
  // U = 21 ; chiffres de somme 5 → 26 ≡ 8 (mod 9)
  assert.deepEqual(eu('U00000000005'), { series: 1, letter: 'U', country: '250', ok: true });
  assert.equal(eu('U00000000006').ok, false);
  assert.equal(eu('EA1234567890').printer, 'Oberthur Fiduciaire');
  assert.equal(eu('U00000000005', { denomination: '20 francs' }), null);
  assert.equal(eu('U00000000005', { type: 'coin' }), null);
});

test('dimensions et proportions de la découpe', () => {
  assert.deepEqual(run("noteSize({size:'140 × 75'})"), { w: 140, h: 75 });
  assert.deepEqual(run("noteSize({size:'133,5 x 72 mm'})"), { w: 133.5, h: 72 });
  assert.equal(run("noteSize({size:'grand'})"), null);
  assert.equal(run("noteRatio({size:'140 x 70'},{width:100,height:200})"), 0.5);   // photo dressée
});

test('Numista : pièce frappée plusieurs années', () => {
  const m = run(`Integrations.numista.map(${JSON.stringify({
    id: 1, title: '5 Francs', category: 'coin', issuer: { name: 'France' }, min_year: 1960, max_year: 2001, orientation: 'coin', weight: 10, size: 29,
    ruler: [{ name: 'Cinquième République', wikidata_id: 'Q1' }], obverse: { engravers: ['Oscar Roty'], description: 'La Semeuse', lettering: 'REPUBLIQUE\nFRANÇAISE' },
    comments: '<p>Reprise du dessin de 1897.</p>', url: 'https://en.numista.com/1',
  })})`);
  assert.equal(m.year, undefined);            // on ne devine pas le millésime
  assert.equal(m.country, '250');
  assert.equal(m.axis, '6');
  assert.equal(m.engraver, 'Oscar Roty');
  assert.match(m.obverse, /REPUBLIQUE \/ FRANÇAISE/);
  assert.equal(m.anecdote, 'Reprise du dessin de 1897.');
  assert.match(m.anecdoteSrc, /^Numista, N# 1/);
  assert.deepEqual(m.wikidata, { ruler: 'Q1' });
});

test('Numista : billet et millésime', () => {
  const m = run(`Integrations.numista.map(${JSON.stringify({ id: 2, title: '10 Francs', category: 'banknote', issuer: { name: 'Empire ottoman' }, min_year: 1915, max_year: 1915, size: 150, size2: 80, composition: { text: 'Papier' }, printers: [{ name: 'X' }, { name: 'Y' }] })})`);
  assert.equal(m.year, 1915); assert.equal(m.size, '150 × 80'); assert.equal(m.material, 'Papier'); assert.equal(m.printer, 'X, Y');
  assert.equal(m.country, undefined);         // pas un pays actuel : laissé vide
  const i = run(`Integrations.numista.mapIssue(${JSON.stringify({ year: 1915, mintage: 5000, mint_letter: 'A', signatures: [{ signer_name: 'Dupont', signer_title: 'Caissier' }] })})`);
  assert.equal(i.year, 1915); assert.equal(i.signatures, 'Dupont (Caissier)'); assert.equal(i.mint, 'A');
});
