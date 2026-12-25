#!/usr/bin/env node
/**
 * Zkouška logiky novinek z /admin/notices (blok NOTICES CORE): bez prohlížeče, sítě a databáze.
 *
 *   node scripts/check-admin-notices.mjs [<cesta k appNoticeStore.ts v repu aplikace>]
 *
 * Hlídá, co by se jinak poznalo až na živých datech:
 *  - úprava nesmí ztratit pole, jazyky ani země, které formulář nezná (adultsOnly, pt-BR, budoucí pole);
 *  - zápis mění jen jednu zprávu, i když seznam mezitím narostl nebo je v něm neplatná zpráva;
 *  - prázdný výběr jazyků nebo zemí pushe se nesmí odeslat (server by ho vzal jako „všem“);
 *  - délky textů a tvar zprávy podle aplikace. S cestou k appNoticeStore.ts porovná kontrolu tvaru
 *    přímo se zdrojovým kódem aplikace na stovkách variant.
 */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';

const page = readFileSync(fileURLToPath(new URL('../src/pages/admin/notices.astro', import.meta.url)), 'utf8');
const src = page.split('// == NOTICES CORE START ==')[1]?.split('// == NOTICES CORE END ==')[0];
if (!src) throw new Error('V notices.astro chybí značky NOTICES CORE.');
const zakazane = src.match(/\b(?:document|window|localStorage)\.\w+|\b(?:fetch|getDoc|setDoc|updateDoc|runTransaction|confirm|alert)\(/);
if (zakazane) throw new Error(`Jádro novinek nesmí volat ${zakazane[0]}.`);
const C = new Function(`${src}; return { APP_LANGS, LANG_META, COUNTRIES, isValidNotice, countriesOf, extraCountries, extraLangs, countryName, composeNotice, stable, applyChange, audienceLine, languageWarnings, pushChoice, pushTextKey, statusCs };`)();

let n = 0;
const test = (name, fn) => { try { fn(); n++; } catch (e) { console.error(`✗ ${name}\n  ${e.message}`); process.exitCode = 1; } };

const T = (title, body = '') => ({ title, body });
/** Formulář tak, jak ho stránka po „Upravit“ naplní ze zprávy (jen to, co formulář zná). */
const formOf = (m, over = {}) => ({
  texts: Object.fromEntries(C.APP_LANGS.map((l) => [l, { title: m.text[l]?.title || '', body: m.text[l]?.body || '' }])),
  expiresAt: m.expiresAt, eventAt: m.eventAt, url: m.url || '', countries: C.countriesOf(m), adultsOnly: m.adultsOnly === true, ...over,
});
const zprava = {
  id: 'n_1', publishedAt: 1766600000000, expiresAt: 1766620800123, countries: ['BR', 'JP', 'LU'], adultsOnly: true, retractedNote: 'x', pinned: { a: 1 },
  text: { cs: { title: 'Cena', body: 'Text', tag: 'nech' }, en: T('Price'), 'pt-BR': T('Preço'), ja: T('価格'), hu: T('Ár') },
};

test('úprava beze změny vrátí stejnou zprávu', () => assert.deepEqual(C.composeNotice(zprava, formOf(zprava)), zprava));
test('oprava překlepu nechá adultsOnly, neznámá pole, jazyky i země', () => {
  const f = formOf(zprava); f.texts.cs.title = 'Cena opravená';
  const out = C.composeNotice(zprava, f);
  assert.equal(out.text.cs.title, 'Cena opravená');
  assert.equal(out.text.cs.tag, 'nech');
  assert.deepEqual({ ...out, text: { ...out.text, cs: zprava.text.cs } }, zprava);
  assert.equal(zprava.text.cs.title, 'Cena', 'původní zpráva se nesmí změnit na místě');
});
test('vyprázdněný jazyk se smaže, jazyk mimo formulář zůstane', () => {
  const f = formOf(zprava); f.texts.ja = { title: '', body: '' };
  const out = C.composeNotice(zprava, f);
  assert.equal('ja' in out.text, false); assert.deepEqual(out.text.hu, zprava.text.hu);
});
test('vyprázdněná pole a odškrtnuté „od 16 let“ klíče odstraní (žádné undefined)', () => {
  const out = C.composeNotice(zprava, formOf(zprava, { expiresAt: undefined, url: '', countries: [], adultsOnly: false }));
  for (const k of ['expiresAt', 'eventAt', 'url', 'countries', 'adultsOnly']) assert.equal(k in out, false, k);
});
test('země mimo nabídku se poznají a pojmenují', () => {
  assert.deepEqual(C.extraCountries(C.countriesOf(zprava)), ['LU']);
  assert.equal(C.countryName('LU'), 'Lucembursko'); assert.equal(C.countryName('BR'), 'Brazílie');
  assert.deepEqual(C.extraLangs(zprava), ['hu']);
});

const seznam = [zprava, { id: 'n_2', publishedAt: 1, text: { en: T('B') } }, { id: 'rozbita' }];
test('přidání nechá ostatní zprávy, i neplatnou', () => {
  const r = C.applyChange(seznam, { op: 'add', id: 'n_3', publishedAt: 5, form: formOf({ text: { cs: T('Nová'), en: T('New') } }) });
  assert.equal(r.items.length, 4); assert.deepEqual(r.items.slice(1), seznam);
  assert.deepEqual(r.items[0], { id: 'n_3', publishedAt: 5, text: { cs: T('Nová'), en: T('New') } });
});
test('úprava nad delším seznamem (skript mezitím přidal zprávu) změní jen svou', () => {
  const cerstve = [{ id: 'skript', publishedAt: 9, text: { en: T('S') } }, ...seznam];
  const f = formOf(zprava); f.texts.en.title = 'Price 2';
  // Firestore vrací klíče v jiném pořadí než stránka: nesmí to vypadat jako cizí změna.
  const jinePoradi = Object.fromEntries(Object.entries(zprava).reverse());
  const r = C.applyChange(cerstve, { op: 'edit', id: 'n_1', original: jinePoradi, form: f });
  assert.equal(r.error, undefined); assert.equal(r.items.length, 4);
  assert.equal(r.items[1].text.en.title, 'Price 2'); assert.deepEqual([r.items[0], r.items[2], r.items[3]], [cerstve[0], seznam[1], seznam[2]]);
});
test('souběžná úprava stejné zprávy a smazaná zpráva skončí chybou', () => {
  const jina = [{ ...zprava, retracted: true }];
  assert.match(C.applyChange(jina, { op: 'edit', id: 'n_1', original: zprava, form: formOf(zprava) }).error, /změnil někdo jiný/);
  for (const op of ['edit', 'patch', 'remove']) assert.match(C.applyChange([], { op, id: 'n_1', original: zprava, form: formOf(zprava), patch: {} }).error, /už v seznamu není/);
});
test('ukončení, stažení a smazání se dotknou jen jedné zprávy (stáhnout jde i neplatnou)', () => {
  assert.deepEqual(C.applyChange(seznam, { op: 'patch', id: 'rozbita', patch: { retracted: true } }).items, [seznam[0], seznam[1], { id: 'rozbita', retracted: true }]);
  assert.deepEqual(C.applyChange(seznam, { op: 'remove', id: 'n_2' }).items, [seznam[0], seznam[2]]);
});
test('dlouhý titulek nebo text se neuloží', () => {
  for (const t of [T('x'.repeat(201)), T('a', 'x'.repeat(2001))]) assert.ok(C.applyChange([], { op: 'add', id: 'n', publishedAt: 1, form: formOf({ text: { en: t } }) }).error);
  assert.ok(C.applyChange([], { op: 'add', id: 'n', publishedAt: 1, form: formOf({ text: { en: T('x'.repeat(200), 'x'.repeat(2000)) } }) }).items);
});

test('push: bez omezení = null, prázdný výběr = chyba', () => {
  assert.deepEqual(C.pushChoice(null, 'e'), {}); assert.deepEqual(C.pushChoice([], 'e'), { error: 'e' }); assert.deepEqual(C.pushChoice(['BR'], 'e'), { value: ['BR'] });
  assert.equal(C.pushTextKey('pt-BR'), 'pt-br');
});
test('potvrzení říká pravdu o zemích, věku a chybějících jazycích', () => {
  assert.equal(C.audienceLine({ text: {} }), 'Uvidí ji lidé ve všech zemích. Uvidí ji i děti pod 16 let.');
  assert.equal(C.audienceLine({ countries: ['CZ', 'SK'], adultsOnly: true, text: {} }), 'Uvidí ji jen lidé v zemích: Česko, Slovensko. Jen od 16 let.');
  assert.deepEqual(C.languageWarnings({ text: { cs: T('a'), en: T('b') } }), []);
  assert.equal(C.languageWarnings({ text: { sk: T('a') } }).length, 2);
});
test('každý jazyk má název a každá země kód o dvou písmenech, bez opakování', () => {
  for (const l of C.APP_LANGS) assert.equal(C.LANG_META[l]?.length, 2, l);
  assert.equal(new Set(C.APP_LANGS).size, C.APP_LANGS.length);
  assert.equal(new Set(C.COUNTRIES.map((c) => c.code)).size, C.COUNTRIES.length);
  for (const c of C.COUNTRIES) assert.match(c.code, /^[A-Z]{2}$/);
  assert.equal(C.statusCs('done'), 'Odesláno');
});

// Porovnání se skutečnou kontrolou tvaru z aplikace.
const storePath = process.argv[2];
let porovnano = 0;
if (storePath) {
  const ts = (await import('typescript')).default;
  const store = readFileSync(storePath, 'utf8');
  const from = store.indexOf('const MAX_TITLE'); const to = store.indexOf('/** Text pro jazyk');
  if (from < 0 || to < from) throw new Error('V appNoticeStore.ts nejde najít kontrolu tvaru (MAX_TITLE … textFor).');
  const js = ts.transpileModule(store.slice(from, to).replace(/^export /gm, ''), { compilerOptions: { target: 'ES2022' } }).outputText;
  const appValid = new Function(`${js}; return isValidNotice;`)();
  const hodnoty = {
    id: ['n', '', '  ', 5, undefined], publishedAt: [1, NaN, '1', undefined, Infinity], expiresAt: [undefined, 1, NaN, '1', null], eventAt: [undefined, 2, NaN, null],
    url: [undefined, 'https://a.cz', 'HTTPS://a', 'http://a', '', null, 5], adultsOnly: [undefined, true, false, 'ano', null, 1],
    countries: [undefined, [], ['CZ'], ['CZE'], 'CZ', [1], null, ['CZ', 'JP']],
    text: [undefined, {}, [], { en: T('a') }, { en: T('') }, { en: T(' ') }, { en: { title: 'a' } }, { en: T('a', null) }, { 'pt-BR': T('a'), xx: T('b') }, { en: T('x'.repeat(200), 'x'.repeat(2000)) }, { en: T('x'.repeat(201)) }, { en: T('a', 'x'.repeat(2001)) }],
  };
  const dobra = { id: 'n', publishedAt: 1, text: { en: T('a') } };
  const klice = Object.keys(hodnoty);
  const over = (x) => { porovnano++; assert.equal(C.isValidNotice(x), appValid(x), JSON.stringify(x)?.slice(0, 160)); };
  test('kontrola tvaru je stejná jako v aplikaci', () => {
    for (const x of [null, undefined, 5, 'a', []]) over(x);
    for (const a of klice) for (const va of hodnoty[a]) for (const b of klice) for (const vb of hodnoty[b]) over({ ...dobra, [a]: va, [b]: vb });
  });
  test('zprávu složenou adminem aplikace přijme', () => { assert.equal(appValid(C.composeNotice(zprava, formOf(zprava))), true); });
}

if (process.exitCode) console.error('Novinky: kontrola neprošla.');
else console.log(`Novinky v pořádku: ${n} zkoušek${storePath ? `, kontrola tvaru shodná s aplikací na ${porovnano} variantách` : ' (bez porovnání s aplikací, chybí cesta k appNoticeStore.ts)'}.`);
