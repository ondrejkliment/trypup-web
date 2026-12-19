// Data a pomocné funkce pro stránku /jmena-pro-psa/ (zatím jen česky).
// Zdroj: src/data/dog-names.json = snímek databáze jmen z aplikace Trypup,
// generuje ho scripts/gen-dog-names.mjs (ručně neupravovat).
// suggestNames + seededRandom jsou 1:1 z aplikace (src/modules/pesdoma/names.ts);
// klientská kopie losování je ve skriptu stránky.
import data from '../data/dog-names.json';

export type Sex = 'male' | 'female' | 'unisex';
export type CsName = { id: string; name: string; sex: Sex; date: string; reason: string | null; /** jiný zápis: české jméno, se kterým slaví */ of?: string };

type Entry = { id: string; forms: { cs?: string }; sex: Sex; date: string; reasonKey?: string; aliases?: string[] };
const reasonsCs = data.reasons.cs as Record<string, string>;
const collator = new Intl.Collator('cs');

/** Česká typografie: nezlomitelná mezera za jednopísmennou předložkou/spojkou a uvnitř data („3. 11. 1957“). */
export function czTypo(text: string): string {
  let out = text;
  for (let i = 0; i < 2; i++) out = out.replace(/(^|[\s(„])([AIKOSUVZaikosuvz])\s+/g, '$1$2\u00a0');
  return out.replace(/(\b\d{1,2}\.) (?=\d)/g, '$1\u00a0');
}

/** Jména s českým tvarem, seřazená podle české abecedy (Ch za H, Č za C…). */
export const CS_NAMES: CsName[] = (data.names as Entry[])
  .filter((e) => e.forms.cs)
  .map((e) => ({ id: e.id, name: e.forms.cs!, sex: e.sex, date: e.date, reason: e.reasonKey && reasonsCs[e.reasonKey] ? czTypo(reasonsCs[e.reasonKey]) : null }))
  .sort((a, b) => collator.compare(a.name, b.name));

/** Klíč pro porovnání jmen (malá písmena bez diakritiky, jen a–z), pro české tvary stačí. */
const key = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z]/g, '');

/**
 * Jména i jiné zápisy (aliasy z aplikace, např. Maiki slaví s Majky): řádky pro seznam A–Z a kalendář.
 * Jiný zápis má datum jména, se kterým slaví, a `of` = to jméno.
 * Počty na stránce počítají řádky (jméno i jiný zápis), viz `countRows`.
 */
export const CS_ROWS: CsName[] = (() => {
  const seen = new Set(CS_NAMES.map((n) => key(n.name)));
  const rows: CsName[] = [...CS_NAMES];
  for (const e of data.names as Entry[]) {
    if (!e.forms.cs || !e.aliases) continue;
    for (const a of e.aliases) {
      const k = key(a);
      if (!k || seen.has(k)) continue;
      seen.add(k);
      rows.push({ id: `${e.id}~${k}`, name: a.charAt(0).toLocaleUpperCase('cs') + a.slice(1), sex: e.sex, date: e.date, reason: null, of: e.forms.cs });
    }
  }
  return rows.sort((a, b) => collator.compare(a.name, b.name));
})();

export const MONTHS_GENITIVE = ['ledna', 'února', 'března', 'dubna', 'května', 'června', 'července', 'srpna', 'září', 'října', 'listopadu', 'prosince'];
const MONTHS_NOMINATIVE = ['Leden', 'Únor', 'Březen', 'Duben', 'Květen', 'Červen', 'Červenec', 'Srpen', 'Září', 'Říjen', 'Listopad', 'Prosinec'];

/** „3. listopadu“ z MM-DD (s nezlomitelnou mezerou). */
export function formatNameDay(md: string): string {
  const [m, d] = md.split('-').map(Number);
  return `${d}.\u00a0${MONTHS_GENITIVE[m - 1]}`;
}

export const SEX_LABEL: Record<Sex, string> = { male: 'pes', female: 'fena', unisex: 'pes i\u00a0fena' };

/** 1 jméno, 2–4 jména, 0 a 5+ jmen (stejné pravidlo má klientský přepočet na stránce). */
export function namesWord(n: number): string {
  return n === 1 ? 'jméno' : n >= 2 && n <= 4 ? 'jména' : 'jmen';
}
export function namesCount(n: number, sep = ' '): string {
  return `${n}${sep}${namesWord(n)}`;
}

/**
 * Jediné pravidlo počítání na stránce: každý řádek seznamu A–Z je jedno jméno,
 * včetně jiných zápisů („Maiki · slaví s Majky“). Kalendář ukazuje tytéž řádky,
 * takže součet písmen = součet měsíců = číslo v úvodu i v meta popisu.
 */
export function countRows(list: CsName[]): number {
  return list.length;
}

// ---------- Jména z adminu (/admin/names → Firestore site_content/dog_names) ----------
// Web je ukáže hned, ještě než je měsíční úloha přenese do aplikace a do snímku dog-names.json.
// Při sestavení stránky je načteme sem (statické HTML i meta mají správné počty);
// co přibude po sestavení, doplní klientský skript stránky a čísla přepočítá.
export const ADMIN_NAMES_URL = 'https://firestore.googleapis.com/v1/projects/trypupapp/databases/(default)/documents/site_content/dog_names?key=AIzaSyCrFi62rqFPVJuyFcS8HHuEGhZ1PfElgAs';

type AdminDoc = {
  names: Record<string, { forms?: { cs?: string }; sex?: Sex; date?: string }>;
  aliases: Record<string, { name?: string; target?: string }>;
  dates: Record<string, { name?: string; date?: string }>;
};

function fsVal(v: any): any {
  if (!v) return null;
  if ('stringValue' in v) return v.stringValue;
  if ('integerValue' in v) return Number(v.integerValue);
  if ('doubleValue' in v) return v.doubleValue;
  if ('booleanValue' in v) return v.booleanValue;
  if ('arrayValue' in v) return (v.arrayValue.values || []).map(fsVal);
  if ('mapValue' in v) { const o: Record<string, any> = {}; const f = v.mapValue.fields || {}; for (const k in f) o[k] = fsVal(f[k]); return o; }
  return null;
}

/** Dokument jmen z adminu; při chybě sítě null (stránka se sestaví ze snímku a zbytek doplní prohlížeč). */
export async function loadAdminNames(): Promise<AdminDoc | null> {
  try {
    const res = await fetch(ADMIN_NAMES_URL, { signal: AbortSignal.timeout(8000) });
    if (!res.ok) return null;
    const doc = await res.json();
    if (!doc || !doc.fields) return null;
    return { names: fsVal(doc.fields.names) || {}, aliases: fsVal(doc.fields.aliases) || {}, dates: fsVal(doc.fields.dates) || {} };
  } catch {
    return null;
  }
}

const MD = /^\d\d-\d\d$/;

/** Řádky stránky doplněné o jména, změněná data a jiné zápisy z adminu (stejná logika jako klientský skript). */
export function withAdminRows(rows: CsName[], doc: AdminDoc | null): CsName[] {
  if (!doc) return rows;
  const out = rows.map((r) => ({ ...r }));
  const have = new Set(out.map((r) => key(r.name)));
  const targets: Record<string, { cs: string; date: string }> = {};
  for (const [id, x] of Object.entries(doc.names)) {
    const cs = x?.forms?.cs;
    if (!cs || !MD.test(x.date || '')) continue;
    targets[id] = { cs, date: x.date! };
    if (have.has(key(cs))) continue;
    have.add(key(cs));
    out.push({ id, name: cs, sex: x.sex && x.sex in SEX_LABEL ? x.sex : 'unisex', date: x.date!, reason: null });
  }
  for (const [id, x] of Object.entries(doc.dates)) {
    if (!x || !MD.test(x.date || '')) continue;
    for (const r of out) {
      const main = !r.of && (x.name ? r.name === x.name : key(r.name) === id);
      if (main || (x.name && r.of === x.name)) r.date = x.date!;
    }
  }
  for (const x of Object.values(doc.aliases)) {
    if (!x?.name || have.has(key(x.name))) continue;
    let t = x.target ? targets[x.target] : undefined;
    if (!t) {
      const r = out.find((o) => !o.of && key(o.name) === x.target);
      if (!r) continue;
      t = { cs: r.name, date: r.date };
    }
    have.add(key(x.name));
    const target = out.find((o) => !o.of && o.name === t!.cs);
    out.push({ id: `${x.target}~${key(x.name)}`, name: x.name, sex: target?.sex ?? 'unisex', date: t.date, reason: null, of: t.cs });
  }
  return out.sort((a, b) => collator.compare(a.name, b.name));
}

/** Písmeno české abecedy pro skupinu (Ch je samostatné, Á patří k A, Č ne). */
function czechLetter(name: string): string {
  if (/^ch/i.test(name)) return 'Ch';
  const c = name.charAt(0).toUpperCase();
  const base: Record<string, string> = { Á: 'A', É: 'E', Í: 'I', Ó: 'O', Ú: 'U', Ů: 'U', Ý: 'Y', Ď: 'D', Ť: 'T', Ň: 'N' };
  return base[c] ?? c;
}

export function byLetter(list: CsName[]): { letter: string; names: CsName[] }[] {
  const out: { letter: string; names: CsName[] }[] = [];
  for (const n of list) {
    const l = czechLetter(n.name);
    const last = out[out.length - 1];
    if (last && last.letter === l) last.names.push(n);
    else out.push({ letter: l, names: [n] });
  }
  return out;
}

export function byMonth(list: CsName[]): { month: number; label: string; count: number; days: { md: string; label: string; names: string[] }[] }[] {
  return MONTHS_NOMINATIVE.map((label, i) => {
    const mm = String(i + 1).padStart(2, '0');
    const inMonth = list.filter((n) => n.date.startsWith(mm + '-'));
    const dates = [...new Set(inMonth.map((n) => n.date))].sort();
    return {
      month: i + 1,
      label,
      count: countRows(inMonth),
      days: dates.map((md) => ({ md, label: formatNameDay(md), names: inMonth.filter((n) => n.date === md).sort((a, b) => Number(!!a.of) - Number(!!b.of)).map((n) => n.name) })),
    };
  });
}

/** Deterministický generátor z [0, 1) (mulberry32), stejný jako v aplikaci. */
export function seededRandom(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** `count` různých jmen, částečné Fisher-Yates (jako `suggestNames` v aplikaci, bez `exclude`). */
export function suggestNames<T>(pool: readonly T[], count: number, random: () => number): T[] {
  const arr = [...pool];
  const n = Math.min(count, arr.length);
  for (let i = 0; i < n; i++) {
    const j = i + Math.floor(random() * (arr.length - i));
    [arr[i], arr[j]] = [arr[j]!, arr[i]!];
  }
  return arr.slice(0, n);
}
