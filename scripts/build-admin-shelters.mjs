#!/usr/bin/env node
/**
 * Vestavěné seznamy útulků z aplikace (src/data/shelters.ts) → src/data/shelters-bundled.json,
 * ze kterých /admin/shelters předvyplňuje jazyky bez úpravy a vrací vestavěný seznam.
 *
 *   node scripts/build-admin-shelters.mjs <cesta k shelters.ts>            vygeneruje JSON
 *   node scripts/build-admin-shelters.mjs <cesta k shelters.ts> --check    jen porovná (neshoda = chyba)
 *
 * Seznam se nikdy neupravuje ručně tady: oprava patří do aplikace a sem se přegeneruje. Názvy jsou
 * 1:1 z aplikace (i s dlouhou pomlčkou ve španělských, portugalských a bulharských názvech).
 */
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const [file, mode] = process.argv.slice(2);
if (!file || !existsSync(file) || (mode && mode !== '--check')) {
  console.error('Použití: node scripts/build-admin-shelters.mjs <cesta k src/data/shelters.ts v repu aplikace> [--check]');
  process.exit(2);
}
const out = fileURLToPath(new URL('../src/data/shelters-bundled.json', import.meta.url));

// Jen objekt SHELTERS_BY_LANG (soubor aplikace importuje moduly, které tu nejsou).
const source = ts.createSourceFile(file, readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true);
let literal = null;
source.forEachChild((node) => {
  if (!ts.isVariableStatement(node)) return;
  for (const d of node.declarationList.declarations) if (d.name.getText(source) === 'SHELTERS_BY_LANG') literal = d.initializer;
});
if (!literal || !ts.isObjectLiteralExpression(literal)) { console.error('V souboru chybí objekt SHELTERS_BY_LANG.'); process.exit(2); }

/** Objekt smí mít jen texty, seznamy a další objekty: nic se nespouští, jen čte. */
function read(node) {
  if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) return node.text;
  if (ts.isArrayLiteralExpression(node)) return node.elements.map(read);
  if (ts.isObjectLiteralExpression(node)) return Object.fromEntries(node.properties.map((p) => {
    if (!ts.isPropertyAssignment(p)) throw new Error(`Nečekaný zápis: ${p.getText(source).slice(0, 60)}`);
    return [ts.isStringLiteral(p.name) ? p.name.text : p.name.getText(source), read(p.initializer)];
  }));
  throw new Error(`Nečekaná hodnota: ${node.getText(source).slice(0, 60)}`);
}
const data = read(literal);

const errors = [];
for (const [lang, m] of Object.entries(data)) {
  if (!/^https:\/\//.test(m.mapsUrl || '')) errors.push(`${lang}: odkaz na mapu není https`);
  if (!m.list?.length) errors.push(`${lang}: prázdný seznam`);
  for (const s of m.list || []) if (!s.name || !s.city || !/^https:\/\//.test(s.url || '')) errors.push(`${lang}: neúplný útulek ${JSON.stringify(s)}`);
}
if (errors.length) { console.error(errors.join('\n')); process.exit(1); }

// Jeden útulek na řádek, ať je v gitu vidět, co se změnilo.
const json = '{\n' + Object.entries(data).map(([lang, m]) =>
  `${JSON.stringify(lang)}:{"mapsUrl":${JSON.stringify(m.mapsUrl)},"list":[\n${m.list.map((s) => JSON.stringify({ name: s.name, city: s.city, url: s.url })).join(',\n')}\n]}`).join(',\n') + '\n}\n';
const count = `${Object.keys(data).length} jazyků, ${Object.values(data).reduce((a, m) => a + m.list.length, 0)} útulků`;

if (mode === '--check') {
  if (!existsSync(out) || readFileSync(out, 'utf8') !== json) {
    console.error('Vestavěné seznamy útulků v adminu se liší od aplikace. Přegenerujte je: node scripts/build-admin-shelters.mjs <cesta k shelters.ts>');
    process.exit(1);
  }
  console.log(`Útulky v pořádku: admin má stejné vestavěné seznamy jako aplikace (${count}).`);
} else {
  writeFileSync(out, json);
  console.log(`Zapsáno src/data/shelters-bundled.json (${count}).`);
}
