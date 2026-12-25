// Plemena pro náhled v administraci Party (src/data/breed-icons.json): { id: { name, svg } }.
//
//   node scripts/gen-breed-icons.mjs <cesta k repu aplikace>
//
// Zdroj pravdy je aplikace: kresba src/components/breedVisuals.ts (breedIconSvg, stejná jako BreedIcon)
// a české názvy z src/locales/cs.ts. Pusť po přidání plemene, jinak administrace místo psa ukáže tlapku.
import { build } from 'esbuild';
import { writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const app = process.argv[2] && resolve(process.argv[2]);
if (!app) { console.error('Použití: node scripts/gen-breed-icons.mjs <cesta k repu aplikace>'); process.exit(2); }
const dir = mkdtempSync(join(tmpdir(), 'breeds-'));
const load = async (entry, out) => {
  const outfile = join(dir, out);
  await build({ entryPoints: [join(app, entry)], outfile, bundle: true, format: 'esm', platform: 'node', logLevel: 'error', tsconfigRaw: '{}' });
  return import(pathToFileURL(outfile));
};
try {
  const { BREED_VISUALS, breedIconSvg } = await load('src/components/breedVisuals.ts', 'visuals.mjs');
  const cs = await load('src/locales/cs.ts', 'cs.mjs');
  const names = (cs.default ?? cs.cs).breeds;
  const out = {};
  for (const id of Object.keys(BREED_VISUALS)) {
    if (!names[id]?.name) throw new Error(`Plemeno ${id} nemá český název`);
    out[id] = { name: names[id].name, svg: breedIconSvg(id).replace(/ xmlns="[^"]*"| width="200" height="200"/g, '') };
  }
  writeFileSync(new URL('../src/data/breed-icons.json', import.meta.url), JSON.stringify(out, null, 1) + '\n');
  console.log(`Plemen: ${Object.keys(out).length}`);
} finally {
  rmSync(dir, { recursive: true, force: true });
}
