import { defineConfig } from 'astro/config';
import { satteri } from '@astrojs/markdown-satteri';
import { codeBlockFocus } from './src/integrations/code-block-focus.mjs';
import { staticSitemap } from './src/integrations/static-sitemap.mjs';

const siteInput = process.env.SITE_URL?.trim();
const site = siteInput ? URL.parse(siteInput) : undefined;
const githubPages = process.env.GITHUB_PAGES === 'true';
const base = githubPages ? '/MaCave' : '/';
if (siteInput && (!site || !['https:', 'http:'].includes(site.protocol) || site.href !== `${site.origin}/`)) {
  throw new Error('SITE_URL must be an HTTP(S) origin, such as https://example.com.');
}

export default defineConfig({
  output: 'static',
  site: site?.href,
  base,
  prerenderConflictBehavior: 'error',
  integrations: [staticSitemap()],
  markdown: {
    syntaxHighlight: false,
    processor: satteri({ hastPlugins: [codeBlockFocus({ base })] }),
  },
});
