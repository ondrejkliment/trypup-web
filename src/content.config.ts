import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const blog = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    date: z.coerce.date(),
    tag: z.string().optional(),
    /** Překlad (složky en/, de/): id českého článku, podle něj se páruje hreflang a přepínač jazyka. */
    original: z.string().optional(),
    /** Poslední změna nebo vydání překladu (sitemap lastmod, dateModified). */
    updated: z.coerce.date().optional(),
    /** Sezonní článek: ve výpisu až za ostatními (src/lib/blog.ts). */
    seasonal: z.boolean().optional(),
  }),
});

export const collections = { blog };
