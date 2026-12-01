// Build-time sitemap.xml and robots.txt for the pages Astro generates.
// Redirect and noindex pages (old-site aliases) and the raw legacy archive are left out.
import { readFileSync, writeFileSync } from 'node:fs';

const EXCLUDED_PREFIXES = ['legacy/', 'old_entry/'];

/** True when a built page should not be offered to search engines. */
export function isExcluded(pathname, html) {
  return EXCLUDED_PREFIXES.some(prefix => pathname.startsWith(prefix))
    || /<meta[^>]+http-equiv="refresh"/i.test(html)
    || /<meta[^>]+name="robots"[^>]+noindex/i.test(html);
}

const escapeXml = value => value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export function sitemapXml(urls) {
  const entries = urls.map(url => `  <url><loc>${escapeXml(url)}</loc></url>`).join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>\n`;
}

export function sitemap() {
  let siteRoot;
  return {
    name: 'site-sitemap',
    hooks: {
      'astro:config:done': ({ config }) => {
        if (!config.site) throw new Error('sitemap: `site` must be set in astro.config.mjs');
        siteRoot = new URL(config.base.endsWith('/') ? config.base : `${config.base}/`, config.site);
      },
      'astro:build:done': ({ dir, pages, logger }) => {
        const urls = pages
          .map(({ pathname }) => pathname.replace(/^\/+/, ''))
          .filter(pathname => !isExcluded(pathname, readFileSync(new URL(`${pathname}index.html`, dir), 'utf8')))
          .sort()
          .map(pathname => new URL(pathname, siteRoot).href);
        writeFileSync(new URL('sitemap.xml', dir), sitemapXml(urls));
        writeFileSync(new URL('robots.txt', dir), `User-agent: *\nAllow: /\n\nSitemap: ${new URL('sitemap.xml', siteRoot).href}\n`);
        logger.info(`sitemap.xml lists ${urls.length} pages`);
      },
    },
  };
}
