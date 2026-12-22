import type { APIRoute } from 'astro';
import { profile } from '../data/facts.ts';
import { defaultLocale, localeCodes } from '../i18n/locales.ts';
import { homePath, resumePath } from '../lib/paths.ts';

/** Every page in every language, each listing its counterparts in the other languages. */
export const GET: APIRoute = ({ site }) => {
  const absolute = (path: string) => new URL(path, site).href;

  const urls = [homePath, resumePath].flatMap((page) =>
    localeCodes.map((locale) =>
      [
        '  <url>',
        `    <loc>${absolute(page(locale))}</loc>`,
        `    <lastmod>${profile.updated}</lastmod>`,
        ...localeCodes.map(
          (code) => `    <xhtml:link rel="alternate" hreflang="${code}" href="${absolute(page(code))}"/>`,
        ),
        `    <xhtml:link rel="alternate" hreflang="x-default" href="${absolute(page(defaultLocale))}"/>`,
        '  </url>',
      ].join('\n'),
    ),
  );

  return new Response(
    [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
      ...urls,
      '</urlset>',
      '',
    ].join('\n'),
    { headers: { 'Content-Type': 'application/xml; charset=utf-8' } },
  );
};
