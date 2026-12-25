#!/usr/bin/env node
/**
 * Zkouška logiky přepínačů z /admin/prepinace (blok SWITCHES CORE): bez prohlížeče, sítě a databáze.
 *
 *   node scripts/check-admin-switches.mjs [<cesta k src/modules/pesdoma/appModeData.ts v repu aplikace>]
 *
 * S cestou zkontroluje i to, že stránka ukazuje všechny příznaky, které aplikace čte (REMOTE_FLAGS).
 */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';

const page = readFileSync(fileURLToPath(new URL('../src/pages/admin/prepinace.astro', import.meta.url)), 'utf8');
const src = page.split('// == SWITCHES CORE START ==')[1]?.split('// == SWITCHES CORE END ==')[0];
if (!src) throw new Error('V prepinace.astro chybí značky SWITCHES CORE.');
const { SWITCHES, READONLY, unknownKeys, planSwitch, readVersion, partyFrom } = new Function(`${src}; return { SWITCHES, READONLY, unknownKeys, planSwitch, readVersion, partyFrom };`)();
const sw = (k) => SWITCHES.find((s) => s.key === k);

/** Pravidlo databáze pro remote_config/pes_doma (firestore.rules): tvar dokumentu PO změně. */
const rulesAccept = (d) => typeof d.android === 'boolean' && 'iosMinVersion' in d && (d.iosMinVersion === null || typeof d.iosMinVersion === 'string');
const d = { android: true, iosMinVersion: '2.0.0', family: true, smeckaOpen: true, smeckaTesting: true, smeckaMinNative: '2.2.7' };

// Přepnout jdou jen tři pole a zápis je vždy jen jedno z nich.
assert.deepEqual(SWITCHES.map((s) => s.key), ['smeckaOpen', 'family', 'familySyncOff']);
for (const s of SWITCHES) for (const on of [true, false]) {
  const { patch } = planSwitch(d, s.key, on, d[s.key]);
  assert.deepEqual(Object.keys(patch), [s.key]);
  assert.equal(s.on({ ...d, ...patch }), on, `${s.key} → ${on}`);
  assert.equal(rulesAccept({ ...d, ...patch }), true);
}
assert.deepEqual(planSwitch(d, 'familySyncOff', false, undefined).patch, { familySyncOff: true }, 'pozastavení synchronizace = true');
assert.deepEqual(planSwitch(d, 'smeckaOpen', false, true).patch, { smeckaOpen: false });

// Co se zapsat nesmí.
assert.match(planSwitch(d, 'android', false, true).error, /měnit nejde/);
assert.match(planSwitch(null, 'family', false, true).error, /chybí/);
assert.match(planSwitch({ family: true }, 'family', false, true).error, /tvar/);
assert.match(planSwitch({ ...d, family: false }, 'family', false, true).error, /někdo jiný/);
assert.match(planSwitch({ ...d, smecka: true }, 'smeckaOpen', false, true).error, /starší přepínač/);
assert.ok(planSwitch({ ...d, smeckaOpen: false, smecka: false }, 'smeckaOpen', true, false).patch);

// Stav a věty.
assert.equal(sw('smeckaOpen').on({ smecka: true }), true);
assert.equal(sw('familySyncOff').on({}), true);
assert.match(sw('smeckaOpen').off(d), /Testerům/);
assert.doesNotMatch(sw('smeckaOpen').off({ ...d, smeckaTesting: false }), /Testerům/);
assert.equal(partyFrom({ smeckaMinNative: 'x' }), '2.2.7'); assert.equal(partyFrom({ smeckaMinNative: '2.3.0' }), '2.3.0');
assert.equal(readVersion('0.0'), null); assert.equal(readVersion(' 2.2 '), '2.2');
assert.deepEqual(unknownKeys({ ...d, updatedAt: 1, novy: true }), ['novy']);

const appPath = process.argv[2];
if (appPath) {
  const app = readFileSync(appPath, 'utf8');
  const flags = [...(app.match(/REMOTE_FLAGS = \[([^\]]*)\]/)?.[1] || '').matchAll(/'([^']+)'/g)].map((m) => m[1]);
  assert.ok(flags.length, 'V appModeData.ts nejde najít REMOTE_FLAGS.');
  const shown = [...SWITCHES.map((s) => s.key), ...READONLY.map((r) => r[0])];
  assert.deepEqual([...flags, 'android', 'iosMinVersion', 'smeckaMinNative'].filter((f) => !shown.includes(f)), [], 'příznaky aplikace, které na stránce chybí');
}
console.log(`Přepínače v pořádku: ${SWITCHES.length} k přepnutí, ${READONLY.length} jen ke čtení${appPath ? ', všechny příznaky aplikace jsou na stránce' : ''}.`);
