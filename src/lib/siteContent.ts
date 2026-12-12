/**
 * Trypup web — registr editovatelných textů/prvků (CMS katalog).
 *
 * JEDINÝ zdroj pravdy o tom, co lze přes /admin/content měnit. Každé pole má
 * stabilní `key`, který je na stránce zapsaný jako `data-cms="key"` (text) nebo
 * `data-cms-href="key"` (odkaz). Hydratace v Base.astro načte přepisy z Firestore
 * `site_content/content` a aplikuje je na elementy s tímto atributem; když přepis
 * neexistuje, zůstane vestavěný text ve stránce (`default` zde slouží editoru jako
 * placeholder / „obnovit na výchozí"). Přidání nového pole = sem doplnit záznam +
 * na stránku přidat `data-cms="<key>"`. Nic víc.
 *
 * Pozn.: upravené textové pole se hydratuje jako prostý text (`textContent`) —
 * případné vnitřní formátování (tučné, barevné zvýraznění) ve výchozím textu
 * zůstává, dokud pole nepřepíšeš; po přepisu je z něj prostý text.
 */

export type CmsFieldType = 'text' | 'textarea' | 'url';

export interface CmsField {
  key: string;
  label: string;
  group: string;
  type: CmsFieldType;
  default: string;
}

export const CMS_FIELDS: CmsField[] = [
  // ─────────────────────────── Domů (CZ) ───────────────────────────
  { key: 'home.cs.hero.badge', group: 'Domů CZ · Hero', type: 'text', label: 'Štítek nad nadpisem', default: 'Pes na zkoušku na 30 dní' },
  { key: 'home.cs.hero.title', group: 'Domů CZ · Hero', type: 'text', label: 'Hlavní nadpis', default: 'Méně psů v útulcích' },
  { key: 'home.cs.hero.lead', group: 'Domů CZ · Hero', type: 'textarea', label: 'Podnadpis (lead)', default: 'Kvůli tomu Trypup vznikl. Měsíc se staráte o psa nanečisto: chodíte s ním ven, krmíte ho, cvičíte a počítáte, kolik stojí. O skutečném psovi pak rozhodujete s vlastní zkušeností.' },
  { key: 'home.cs.hero.ctaPrimary', group: 'Domů CZ · Hero', type: 'text', label: 'Tlačítko 1 (text)', default: 'Stáhnout zdarma' },
  { key: 'home.cs.hero.ctaGhost', group: 'Domů CZ · Hero', type: 'text', label: 'Tlačítko 2 (text)', default: 'Jak to funguje' },

  { key: 'home.cs.story.quote', group: 'Domů CZ · Proč Trypup vznikl', type: 'textarea', label: 'Citát autora (ČT24)', default: '„Dlouho jsem přemýšlel, zda domů pořídit psa. Máme dvě malé děti a to rozhodování je složité, protože chodíte do práce, nemáte úplně plno času a pes by neměl být sám déle než čtyři hodiny. Tak mě napadlo vyzkoušet si to nejdřív na sobě. Říkal jsem si, že by to mohlo pomoci i dalším lidem rozhodnout se dřív, než si psa pořídí, aby zbytečně neskončil v útulku, když zjistí, že na něj nemají čas.“' },

  { key: 'home.cs.how.title', group: 'Domů CZ · Jak Trypup přispívá', type: 'text', label: 'Nadpis sekce', default: 'Jak k tomu Trypup přispívá' },
  { key: 'home.cs.how.sub', group: 'Domů CZ · Jak Trypup přispívá', type: 'textarea', label: 'Podnadpis sekce', default: 'Psi většinou nekončí v útulku kvůli své povaze, ale kvůli okolnostem na straně lidí. Proto Trypup ukazuje, co pes obnáší, ještě před rozhodnutím.' },

  { key: 'home.cs.dl.title', group: 'Domů CZ · Stažení', type: 'text', label: 'Nadpis sekce', default: 'Stáhnout Trypup' },
  { key: 'home.cs.dl.sub', group: 'Domů CZ · Stažení', type: 'textarea', label: 'Podnadpis sekce', default: 'Zdarma pro iPhone i Android. Vyzkoušejte si péči o psa dřív, než si ho pořídíte. A když už psa máte, Pes doma vám pohlídá jeho termíny.' },

  // ─────────────────────────── Domů (EN) ───────────────────────────
  { key: 'home.en.hero.badge', group: 'Domů EN · Hero', type: 'text', label: 'Badge', default: 'A 30-day dog on trial' },
  { key: 'home.en.hero.title', group: 'Domů EN · Hero', type: 'text', label: 'Headline', default: 'Fewer dogs in shelters' },
  { key: 'home.en.hero.lead', group: 'Domů EN · Hero', type: 'textarea', label: 'Lead', default: 'That\'s why Trypup exists. For a month you look after a dog for practice: you take it out, feed it, train it and add up what it costs. Then you decide about a real dog from your own experience.' },
  { key: 'home.en.hero.ctaPrimary', group: 'Domů EN · Hero', type: 'text', label: 'Button 1', default: 'Download for free' },
  { key: 'home.en.hero.ctaGhost', group: 'Domů EN · Hero', type: 'text', label: 'Button 2', default: 'How it works' },

  { key: 'home.en.story.quote', group: 'Domů EN · Why Trypup exists', type: 'textarea', label: 'Founder quote (ČT24, translated)', default: '“For a long time I wondered whether to get a dog. We have two small children, and the decision is hard: you go to work, you don\'t have that much time, and a dog shouldn\'t be left alone for more than four hours. So I thought I\'d try it on myself first. I thought it could also help other people decide before they get a dog, so that it doesn\'t end up in a shelter for nothing when they find out they don\'t have time for it.”' },

  { key: 'home.en.how.title', group: 'Domů EN · How Trypup helps', type: 'text', label: 'Section title', default: 'How Trypup helps' },
  { key: 'home.en.how.sub', group: 'Domů EN · How Trypup helps', type: 'textarea', label: 'Section sub', default: 'Dogs mostly end up in shelters not because of their temperament, but because of their owners\' circumstances. So Trypup shows you what a dog takes before you decide.' },

  { key: 'home.en.dl.title', group: 'Domů EN · Get', type: 'text', label: 'Section title', default: 'Get Trypup' },
  { key: 'home.en.dl.sub', group: 'Domů EN · Get', type: 'textarea', label: 'Section sub', default: 'Free for iPhone and Android. Try caring for a dog before you get one. And if you already have a dog, Dog at home keeps track of its dates.' },

  // ─────────────────────────── O aplikaci (CZ) ───────────────────────────
  { key: 'about.cs.title', group: 'O aplikaci CZ', type: 'text', label: 'Nadpis', default: 'O aplikaci' },
  { key: 'about.cs.meta', group: 'O aplikaci CZ', type: 'text', label: 'Meta řádek', default: 'Pes na zkoušku · zodpovědné rozhodnutí · Pes doma' },
  { key: 'about.cs.intro', group: 'O aplikaci CZ', type: 'textarea', label: 'Úvodní odstavec', default: 'Trypup je edukativní simulátor péče o psa pro každého, kdo vážně uvažuje o pořízení skutečného psa – pro dospělé i rodiny s dětmi. Cílem je snížit počty psů v útulcích tím, že lidi přiměje přemýšlet PŘED rozhodnutím – ne po něm. Od verze 2.0 pomáhá Trypup v režimu Pes doma i těm, kdo už psa mají.' },
  { key: 'about.cs.whyTitle', group: 'O aplikaci CZ', type: 'text', label: 'Nadpis „Proč vznikl"', default: 'Proč Trypup vznikl' },
  { key: 'about.cs.whyText', group: 'O aplikaci CZ', type: 'textarea', label: 'Text „Proč vznikl"', default: 'Psi většinou nekončí v útulku kvůli své povaze, ale kvůli okolnostem na straně lidí – čas, peníze, bydlení, životní změny. Trypup vás každodenní rutinou provede nanečisto, bez následků pro živé zvíře.' },
  { key: 'about.cs.breedsTitle', group: 'O aplikaci CZ', type: 'text', label: 'Nadpis „Plemena"', default: 'Plemena' },
  { key: 'about.cs.breedsText', group: 'O aplikaci CZ', type: 'textarea', label: 'Text „Plemena"', default: 'Pro psa na zkoušku jsou zdarma čtyři plemena – jedno od každého vzrůstu (malé, střední, velké) a navíc voříšek z útulku – a další jako Premium (Border kolie, Sibiřský husky, Německý ovčák, Zlatý retrívr, Bernský salašnický pes a další).' },
  { key: 'about.cs.commitTitle', group: 'O aplikaci CZ', type: 'text', label: 'Nadpis „Upřímná zkouška"', default: 'Upřímná zkouška' },
  { key: 'about.cs.commitText', group: 'O aplikaci CZ', type: 'textarea', label: 'Text „Upřímná zkouška"', default: 'Trypup není hra na výhru – je to upřímná zkouška, jestli na psa máte.' },
  { key: 'about.cs.cta', group: 'O aplikaci CZ', type: 'text', label: 'Tlačítko dole', default: 'Vyzkoušet Trypup' },

  // ─────────────────────────── O aplikaci (EN) ───────────────────────────
  { key: 'about.en.title', group: 'O aplikaci EN', type: 'text', label: 'Title', default: 'About the app' },
  { key: 'about.en.meta', group: 'O aplikaci EN', type: 'text', label: 'Meta line', default: 'Dog on trial · a responsible decision · Dog at home' },
  { key: 'about.en.intro', group: 'O aplikaci EN', type: 'textarea', label: 'Intro paragraph', default: 'Trypup is an educational dog-care simulator for anyone seriously considering getting a real dog — adults and families with children alike. The goal is to reduce the number of dogs in shelters by getting people to think BEFORE they decide — not after. Since version 2.0, Trypup also helps people who already have a dog, in Dog at home mode.' },
  { key: 'about.en.whyTitle', group: 'O aplikaci EN', type: 'text', label: '„Why" title', default: 'Why Trypup exists' },
  { key: 'about.en.whyText', group: 'O aplikaci EN', type: 'textarea', label: '„Why" text', default: 'Dogs mostly end up in shelters not because of their temperament, but because of their owners\' circumstances — time, money, housing, life changes. Trypup walks you through the daily routine as a dry run, with no consequences for a living animal.' },
  { key: 'about.en.breedsTitle', group: 'O aplikaci EN', type: 'text', label: '„Breeds" title', default: 'Breeds' },
  { key: 'about.en.breedsText', group: 'O aplikaci EN', type: 'textarea', label: '„Breeds" text', default: 'For the dog on trial, four breeds are free — one of each size (small, medium, large) plus the Shelter Mix — and more are available as Premium (Border Collie, Siberian Husky, German Shepherd, Golden Retriever, Bernese Mountain Dog and others).' },
  { key: 'about.en.commitTitle', group: 'O aplikaci EN', type: 'text', label: '„Commitment" title', default: 'Our commitment' },
  { key: 'about.en.commitText', group: 'O aplikaci EN', type: 'textarea', label: '„Commitment" text', default: 'Trypup isn\'t a game you win — it\'s an honest test of whether you\'re ready for a dog.' },
  { key: 'about.en.cta', group: 'O aplikaci EN', type: 'text', label: 'Bottom button', default: 'Try Trypup' },

  // ─────────────────────────── Společné (lišta) ───────────────────────────
  { key: 'common.social.instagram', group: 'Společné · Odkazy', type: 'url', label: 'Instagram URL (lišta)', default: 'https://www.instagram.com/trypupapp/' },
];

/** Mapa key → default (rychlý lookup pro editor / fallback). */
export const CMS_DEFAULTS: Record<string, string> = Object.fromEntries(
  CMS_FIELDS.map((f) => [f.key, f.default]),
);
