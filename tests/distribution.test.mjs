import assert from 'node:assert/strict';
import { readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { test } from 'node:test';
import { createTestProject, buildProject } from './helpers/astro.mjs';

test('RSS, canonical metadata, and sitemap use the configured origin and only published pages', async () => {
  const root = await createTestProject();
  try {
    const dist = join(root, 'dist');
    await buildProject(root, { SITE_URL: '' });
    const emptyFeed = await readFile(join(dist, 'rss.xml'), 'utf8');
    assert.match(emptyFeed, /<channel>[\s\S]*<title>The Silent Observer<\/title>/);
    assert.match(emptyFeed, /<link>http:\/\/localhost:4321\/<\/link>/);
    assert.doesNotMatch(emptyFeed, /<item>|On belief and identity/);
    const localHome = await readFile(join(dist, 'index.html'), 'utf8');
    assert.doesNotMatch(localHome, /rel="canonical"|property="og:url"/);
    assert.match(localHome, /rel="alternate" type="application\/rss\+xml"[^>]*href="\/rss.xml"/);

    const folder = join(root, 'src/content');
    const writing = { category: 'Reflections', draft: false };
    for (const [id, values] of [
      ['older', { title: 'Older essay', description: 'An older description.', date: '2025-12-06' }],
      ['current', {
        title: 'Curiosity & <attention>', description: 'Questions, "answers" and a reader’s choice.',
        date: '2026-12-06', updated: '2026-12-07', slug: 'essays/current',
      }],
    ]) {
      const metadata = Object.entries({ ...writing, ...values }).map(([key, value]) => `${key}: ${JSON.stringify(value)}`).join('\n');
      await writeFile(join(folder, 'writings', `${id}.md`), `---\n${metadata}\n---\n\nThe body is separate from the excerpt.\n`);
    }
    const notePath = join(folder, 'notes/shared-state.md');
    await writeFile(notePath, (await readFile(notePath, 'utf8')).replace('draft: true', 'draft: false'));
    await writeFile(join(root, 'src/pages/404.astro'), '<!doctype html><html lang="en"><title>Test 404</title><h1>Not found</h1></html>');

    const origin = 'https://observer.example';
    await buildProject(root, { SITE_URL: origin });

    const feed = await readFile(join(dist, 'rss.xml'), 'utf8');
    const items = feed.match(/<item>[\s\S]*?<\/item>/g);
    assert.equal(items.length, 2);
    assert.match(items[0], /<title>Curiosity &amp; &lt;attention&gt;<\/title>/);
    assert.match(items[0], /<description>Questions, &quot;answers&quot; and a reader’s choice\.<\/description>/);
    assert.match(items[0], /<guid isPermaLink="true">https:\/\/observer\.example\/writings\/essays\/current\/<\/guid>/);
    assert.match(items[0], /<pubDate>Sun, 06 Dec 2026 00:00:00 GMT<\/pubDate>/);
    assert.match(items[1], /<title>Older essay<\/title>/);
    assert.match(feed, /<atom:link href="https:\/\/observer\.example\/rss\.xml" rel="self"/);
    assert.doesNotMatch(feed, /A note on shared state|On belief and identity|The body is separate/);

    const article = await readFile(join(dist, 'writings/essays/current/index.html'), 'utf8');
    assert.match(article, /rel="canonical" href="https:\/\/observer\.example\/writings\/essays\/current\/"/);
    assert.match(article, /property="og:url" content="https:\/\/observer\.example\/writings\/essays\/current\/"/);
    assert.match(article, /property="og:type" content="article"/);
    assert.match(article, /property="article:published_time" content="2026-12-06T00:00:00.000Z"/);
    assert.match(article, /property="article:modified_time" content="2026-12-07T00:00:00.000Z"/);
    assert.match(article, /href="\/writings\/" aria-current="location"/);
    const about = await readFile(join(dist, 'about/index.html'), 'utf8');
    assert.match(about, /property="og:type" content="website"/);
    assert.match(about, /property="og:description" content="A little about the person behind this space\."/);

    const sitemap = await readFile(join(dist, 'sitemap.xml'), 'utf8');
    const listed = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, href]) => href).sort();
    const htmlPages = (await readdir(dist, { recursive: true }))
      .filter(path => path.endsWith('index.html'))
      .map(path => new URL(`/${path.slice(0, -'index.html'.length)}`, origin).href)
      .sort();
    assert.deepEqual(listed, htmlPages);
    assert.doesNotMatch(sitemap, /404|rss\.xml|on-belief-and-identity|localhost/);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});
