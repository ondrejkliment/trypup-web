// Blog: české články v src/content/blog/*.md, překlady v src/content/blog/{en,de}/*.md (frontmatter `original`
// = id českého článku). Nový jazyk = složka, řádek v BLOG_LANGS a v TEXTS, stránky src/pages/<jazyk>/blog/.
import { getCollection, type CollectionEntry } from 'astro:content';
import type { Lang } from './operator';
import { SITE, langPrefix } from './routes';

export const BLOG_LANGS = ['cs', 'en', 'de'] as const;
export type BlogLang = (typeof BLOG_LANGS)[number];
type Post = CollectionEntry<'blog'>;

export const postLang = (p: Post): BlogLang => BLOG_LANGS.find((l) => p.id.startsWith(`${l}/`)) ?? 'cs';
export const postSlug = (p: Post): string => postLang(p) === 'cs' ? p.id : p.id.slice(postLang(p).length + 1);
export const blogHome = (lang: BlogLang): string => `${langPrefix(lang)}/blog/`;
export const postPath = (p: Post): string => `${blogHome(postLang(p))}${postSlug(p)}/`;

// Řazení: od nejnovějšího, sezonní (`seasonal: true` ve frontmatteru, např. článek o štěněti
// jako dárku) až za ostatními, ať po svátcích nezůstane první na úvodní stránce.
const byBlogOrder = (a: Post, b: Post) =>
  Number(a.data.seasonal ?? false) - Number(b.data.seasonal ?? false) || b.data.date.valueOf() - a.data.date.valueOf();

export async function postsIn(lang: BlogLang): Promise<Post[]> {
  return (await getCollection('blog')).filter((p) => postLang(p) === lang).sort(byBlogOrder);
}

export type Alternate = { lang: Lang; href: string };
/** Jazykové verze jednoho článku (včetně něj); u překladu bez českého originálu build spadne. */
export async function postAlternates(post: Post): Promise<Alternate[]> {
  const all = await getCollection('blog');
  const key = post.data.original ?? post.id;
  if (!all.some((p) => p.id === key && postLang(p) === 'cs')) throw new Error(`blog: ${post.id} má neznámý original „${key}“`);
  return BLOG_LANGS.flatMap((l) => all.filter((p) => postLang(p) === l && (p.data.original ?? p.id) === key).map((p) => ({ lang: l, href: postPath(p) })));
}
export const homeAlternates: Alternate[] = BLOG_LANGS.map((l) => ({ lang: l, href: blogHome(l) }));

/** hreflang z verzí, které opravdu existují; x-default = angličtina, jinak čeština. */
export function alternatesHreflang(alts: Alternate[]): { hreflang: string; href: string }[] {
  if (alts.length < 2) return [];
  const def = alts.find((a) => a.lang === 'en') ?? alts[0];
  return [...alts.map((a) => ({ hreflang: a.lang as string, href: SITE + a.href })), { hreflang: 'x-default', href: SITE + def.href }];
}

export const formatDate = (d: Date, lang: BlogLang): string =>
  lang === 'cs' ? d.toLocaleDateString('cs-CZ') : d.toLocaleDateString(lang === 'en' ? 'en-GB' : 'de-DE', { day: 'numeric', month: 'long', year: 'numeric' });

export const TEXTS: Record<BlogLang, { title: string; description: string; sub: string; back: string; fromBlog: string }> = {
  cs: {
    title: 'Blog – Trypup', description: 'Články o zodpovědné péči o psa, adopci a o tom, jak poznat, jestli na psa máte.',
    sub: 'Fakta a tipy o zodpovědné péči a adopci.', back: '← Zpět na blog', fromBlog: 'Z blogu',
  },
  en: {
    title: 'Blog – Trypup', description: 'Articles on responsible dog care, adoption and how to tell whether you are ready for a dog.',
    sub: 'Facts and tips on responsible dog care and adoption.', back: '← Back to the blog', fromBlog: 'From the blog',
  },
  de: {
    title: 'Blog – Trypup', description: 'Artikel über verantwortungsvolle Hundepflege, Adoption und die Frage, ob Sie für einen Hund bereit sind.',
    sub: 'Fakten und Tipps zu verantwortungsvoller Pflege und Adoption.', back: '← Zurück zum Blog', fromBlog: 'Aus dem Blog',
  },
};
