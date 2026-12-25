// Lokalizované cesty stránek, které existují ve všech 14 jazycích. JEDINÝ zdroj pro
// hreflang (Base.astro) i sitemap.xml (pages/sitemap.xml.ts). Navigace v Base.astro
// (STRINGS.*Href) musí vracet TYTÉŽ cesty — hlídá to assert v Base.astro. Smazání účtu
// v navigaci není, jeho cesty jsou jen tady.
import type { Lang } from './operator';

export const SITE = 'https://trypup.life';
// Japonština a brazilská portugalština od 25. 12. 2026. Brazílie má stránky pod /pt-br/, ale aplikace posílá
// pozvánky na /br/join…: Android otevírá aplikaci jen z dvoupísmenné předpony (intentFilters `/../join.*`),
// vercel.json je pak v prohlížeči přesměruje na /pt-br/… .
export const ALL_LANGS: Lang[] = ['cs', 'en', 'de', 'fr', 'pl', 'es', 'it', 'nl', 'pt', 'sk', 'bg', 'uk', 'ja', 'pt-BR'];

/** Předpona cesty: '' (cs), '/en', …, '/pt-br' (malými, hreflang zůstává pt-BR). */
export const langPrefix = (lang: Lang): string => lang === 'cs' ? '' : `/${lang.toLowerCase()}`;

/** Stránky s mutací ve všech 14 jazycích. `join` sem nepatří (noindex, kód pozvánky v URL). */
export type LocalizedPage = 'home' | 'about' | 'privacy' | 'terms' | 'support' | 'deleteAccount';
export const LOCALIZED_PAGES: LocalizedPage[] = ['home', 'about', 'privacy', 'terms', 'support', 'deleteAccount'];

const CS_PATHS: Record<LocalizedPage, string> = {
  home: '/', about: '/o-aplikaci/', privacy: '/zasady-ochrany/', terms: '/podminky/', support: '/podpora/',
  deleteAccount: '/smazat-ucet/',
};
const SLUG: Record<LocalizedPage, string> = {
  home: '', about: 'about/', privacy: 'privacy/', terms: 'terms/', support: 'support/',
  deleteAccount: 'delete-account/',
};

export function pagePath(page: LocalizedPage, lang: Lang): string {
  return lang === 'cs' ? CS_PATHS[page] : `${langPrefix(lang)}/${SLUG[page]}`;
}

/** hreflang sada pro stránku: 14 jazyků + x-default (= angličtina). */
export function hreflangSet(page: LocalizedPage): { hreflang: string; href: string }[] {
  const set = ALL_LANGS.map((l) => ({ hreflang: l, href: SITE + pagePath(page, l) }));
  set.push({ hreflang: 'x-default', href: SITE + pagePath(page, 'en') });
  return set;
}

/** Stránky jen česky (bez hreflang), mimo blog: jména pro psa a psí jmeniny. */
export const CS_ONLY_PAGES: string[] = ['/jmena-pro-psa/'];
