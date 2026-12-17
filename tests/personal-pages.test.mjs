import assert from 'node:assert/strict';
import { access, readFile, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { test } from 'node:test';
import { createTestProject, buildProject } from './helpers/astro.mjs';

test('Home renders the About journey and contact link', async () => {
  const root = await createTestProject();
  try {
    const aboutPath = join(root, 'src/content/personal/about.md');
    const homepageOutput = join(root, 'dist/index.html');
    const aboutSource = await readFile(aboutPath, 'utf8');
    const originalContact = aboutSource.match(/^  href: (.+)$/m)[1];
    await buildProject(root);

    const homepage = await readFile(homepageOutput, 'utf8');
    await assert.rejects(access(join(root, 'dist/about/index.html')), { code: 'ENOENT' });
    assert.match(homepage, /<title>The Silent Observer<\/title>/);
    assert.match(homepage, /<h2 id="reading-and-questioning">Reading and questioning<\/h2>/);
    const stops = [...homepage.matchAll(/<article\b[^>]*id="journey-([^"]+)"[^>]*>([\s\S]*?)<\/article>/g)];
    assert.deepEqual(stops.map(([, id]) => id), [
      'estsb', 'algorithm', 'extrasys', 'extra-cash', 'piscine', 'bachelors', 'fsac', 'common-core', 'still-going',
    ]);
    for (const [, id, content] of stops) {
      if (id === 'extrasys' || id === 'bachelors') assert.doesNotMatch(content, /<img\b/);
      else assert.match(content, /<img\b[^>]+src="\/_astro\/[^"]+\.webp"/);
    }
    assert.match(stops.find(([, id]) => id === 'bachelors')[2], /<time\b[^>]*datetime="2025"[^>]*>2025<\/time>/);
    assert.match(homepage, /<script\b[^>]*type="module"/);
    assert.equal(homepage.match(/<a\b[^>]*href="([^"]+)"[^>]*>Get in touch →<\/a>/)?.[1], originalContact);
    assert.doesNotMatch(homepage, /href="\/about\/"/);

    await writeFile(aboutPath, aboutSource.replace(`href: ${originalContact}`, 'href: mailto:author@example.test'));
    await buildProject(root);

    const updatedHome = await readFile(homepageOutput, 'utf8');
    assert.match(updatedHome, /href="mailto:author@example.test"[^>]*>Get in touch →<\/a>/);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});
