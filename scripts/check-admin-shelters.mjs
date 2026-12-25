#!/usr/bin/env node
/**
 * Zkouška logiky útulků z /admin/shelters (blok SHELTERS CORE): bez prohlížeče, sítě a databáze.
 *
 *   node scripts/check-admin-shelters.mjs
 *
 * Shodu vestavěných seznamů s aplikací hlídá `node scripts/build-admin-shelters.mjs <shelters.ts> --check`.
 */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';

const at = (p) => readFileSync(fileURLToPath(new URL(p, import.meta.url)), 'utf8');
const src = at('../src/pages/admin/shelters.astro').split('// == SHELTERS CORE START ==')[1]?.split('// == SHELTERS CORE END ==')[0];
if (!src) throw new Error('V shelters.astro chybí značky SHELTERS CORE.');
const { formProblem, differences } = new Function(`${src}; return { formProblem, differences };`)();
const bundled = JSON.parse(at('../src/data/shelters-bundled.json'));

for (const [lang, m] of Object.entries(bundled)) {
  assert.equal(formProblem(m), null, `vestavěný seznam ${lang} musí jít uložit`);
  assert.deepEqual(differences(m, m), [], lang);
}
const sk = bundled.sk; const s = (over) => ({ name: 'A', city: 'B', url: 'https://a.sk', ...over });
const m = (list, mapsUrl = sk.mapsUrl) => ({ mapsUrl, list });
assert.match(formProblem(m([s({}), s({}), s({ name: '' })])), /^Řádek 3 nemá název nebo odkaz/);
assert.match(formProblem(m([s({ url: '' })])), /^Řádek 1 nemá název nebo odkaz/);
assert.match(formProblem(m([s({ url: 'http://a.sk' })])), /https:\/\//);
assert.match(formProblem(m([s({ url: 'https://' })])), /https:\/\//);
assert.match(formProblem(m([s({ city: '' })])), /nemá město/);
assert.match(formProblem(m([s({})], 'http://mapy.cz')), /Odkaz na mapu/);
assert.match(formProblem(m([])), /aspoň jeden/);

// Skutečný nález z 25. 12. 2026: uložený slovenský seznam má staré město a přebíjí opravu v aplikaci.
const stary = { ...sk, list: sk.list.map((x) => (x.name === 'OZ Pomoc psíkom' ? { ...x, city: 'Šarišské Michaľany' } : x)) };
assert.deepEqual(differences(stary, sk), ['OZ Pomoc psíkom: tady Šarišské Michaľany, ve vestavěném seznamu Nová Dedinka']);
assert.deepEqual(differences(m(sk.list.slice(1)), sk), [`${sk.list[0].name}: tady chybí`]);
assert.deepEqual(differences(m([...sk.list].reverse()), sk), ['jiné pořadí']);
assert.equal(differences(m([...sk.list, s({})]), sk).length, 1);
console.log(`Útulky v pořádku: kontrola formuláře i porovnání s vestavěným seznamem (${Object.keys(bundled).length} jazyků).`);
