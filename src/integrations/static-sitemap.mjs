import { writeFile } from 'node:fs/promises';
import { escapeXml } from '../lib/xml.mjs';

/** @returns {import('astro').AstroIntegration} */
export function staticSitemap() {
  let origin;

  return {
    name: 'static-sitemap',
    hooks: {
      'astro:config:done': ({ config }) => {
        origin = config.site ?? `http://localhost:${config.server.port}`;
      },
      'astro:build:done': async ({ pages, dir }) => {
        const urls = new Set();
        for (const { pathname } of pages) {
          const path = `/${pathname.replace(/^\/+/, '')}`;
          if (/^\/(?:404|500)(?:\.html)?\/?$/.test(path)) continue;
          urls.add(new URL(path, origin).href);
        }

        const entries = [...urls].sort().map(url => `  <url><loc>${escapeXml(url)}</loc></url>`);
        const xml = [
          '<?xml version="1.0" encoding="UTF-8"?>',
          '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
          ...entries,
          '</urlset>',
          '',
        ].join('\n');
        await writeFile(new URL('sitemap.xml', dir), xml);
      },
    },
  };
}
