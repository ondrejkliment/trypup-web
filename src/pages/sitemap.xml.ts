// sitemap.xml — statický endpoint (output: static → dist/sitemap.xml), bez integrace
// @astrojs/sitemap (žádný npm install). Obsah: 6 typů stránek × 14 jazyků s hreflang
// alternativami, české stránky (jména pro psa) a blog (cs, en, de; hreflang podle skutečných překladů). /join a /admin (noindex) ne.
import type { APIRoute } from 'astro';
import { SITE, ALL_LANGS, LOCALIZED_PAGES, pagePath, hreflangSet, CS_ONLY_PAGES } from '../lib/routes';
import { BLOG_LANGS, alternatesHreflang, blogHome, homeAlternates, postAlternates, postPath, postsIn } from '../lib/blog';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const alt = (links: { hreflang: string; href: string }[]) =>
  links.map((l) => `    <xhtml:link rel="alternate" hreflang="${l.hreflang}" href="${esc(l.href)}"/>`).join('\n');

export const GET: APIRoute = async () => {
  const urls: string[] = [];

  for (const page of LOCALIZED_PAGES) {
    const links = hreflangSet(page);
    for (const lang of ALL_LANGS) {
      urls.push(`  <url>\n    <loc>${esc(SITE + pagePath(page, lang))}</loc>\n${alt(links)}\n  </url>`);
    }
  }

  // Stránky jen česky (jména pro psa) → bez hreflang.
  for (const p of CS_ONLY_PAGES) urls.push(`  <url>\n    <loc>${esc(SITE + p)}</loc>\n  </url>`);

  // Blog: lastmod = datum poslední změny, jinak vydání (jiné spolehlivé nemáme).
  const entry = (href: string, links: { hreflang: string; href: string }[], mod?: Date) =>
    `  <url>\n    <loc>${esc(SITE + href)}</loc>\n${mod ? `    <lastmod>${mod.toISOString().slice(0, 10)}</lastmod>\n` : ''}${links.length ? alt(links) + '\n' : ''}  </url>`;
  for (const lang of BLOG_LANGS) {
    urls.push(entry(blogHome(lang), alternatesHreflang(homeAlternates)));
    for (const p of await postsIn(lang)) urls.push(entry(postPath(p), alternatesHreflang(await postAlternates(p)), p.data.updated ?? p.data.date));
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.join('\n')}
</urlset>
`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
