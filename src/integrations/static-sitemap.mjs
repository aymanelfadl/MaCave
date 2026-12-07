import { writeFile } from 'node:fs/promises';
import { escapeXml } from '../lib/xml.mjs';

/** @returns {import('astro').AstroIntegration} */
export function staticSitemap() {
  let origin;
  let basePath;

  return {
    name: 'static-sitemap',
    hooks: {
      'astro:config:done': ({ config }) => {
        origin = config.site ?? `http://localhost:${config.server.port}`;
        basePath = config.base === '/' ? '' : `/${config.base.replace(/^\/+|\/+$/g, '')}`;
      },
      'astro:build:done': async ({ pages, dir }) => {
        const urls = new Set();
        for (const { pathname } of pages) {
          const route = `/${pathname.replace(/^\/+/, '')}`;
          if (/^\/(?:404|500)(?:\.html)?\/?$/.test(route)) continue;
          const path = route === basePath || route.startsWith(`${basePath}/`) ? route : `${basePath}${route}`;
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
