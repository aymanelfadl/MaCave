import assert from 'node:assert/strict';
import { access, readFile, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { test } from 'node:test';
import { createTestProject, buildProject } from './helpers/astro.mjs';

test('Home renders the About journey and Now shows only its published snapshot', async () => {
  const root = await createTestProject();
  try {
    const aboutPath = join(root, 'src/content/personal/about.md');
    const snapshotPath = join(root, 'src/content/personal/now.md');
    const homepageOutput = join(root, 'dist/index.html');
    const nowOutput = join(root, 'dist/now/index.html');
    const aboutSource = await readFile(aboutPath, 'utf8');
    const originalContact = aboutSource.match(/^  href: (.+)$/m)[1];
    const draft = await readFile(snapshotPath, 'utf8');
    await writeFile(snapshotPath, `${draft}\nPRIVATE-NOW-SNAPSHOT\n`);
    await buildProject(root);

    const homepage = await readFile(homepageOutput, 'utf8');
    const emptyNow = await readFile(nowOutput, 'utf8');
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
    assert.doesNotMatch(homepage + emptyNow, /href="\/about\/"/);
    assert.match(emptyNow, /href="\/now\/" aria-current="page"/);
    assert.match(emptyNow, /No snapshot has been published yet\./);
    assert.doesNotMatch(emptyNow, /<time\b|PRIVATE-NOW-SNAPSHOT|A validation sample/);

    await writeFile(aboutPath, aboutSource.replace(`href: ${originalContact}`, 'href: mailto:author@example.test'));
    await writeFile(snapshotPath, `---
kind: now
title: Now
description: A published update from Markdown.
updated: "2026-12-07"
draft: false
---

## Building

Working on a **public update**.

---

## Reading

Keeping notes in the [Library](/library/).
`);
    await buildProject(root);

    const updatedHome = await readFile(homepageOutput, 'utf8');
    const publishedNow = await readFile(nowOutput, 'utf8');
    assert.match(updatedHome, /href="mailto:author@example.test"[^>]*>Get in touch →<\/a>/);
    assert.match(publishedNow, /<time datetime="2026-12-07"[^>]*>December 7, 2026<\/time>/);
    assert.match(publishedNow, /A published update from Markdown\./);
    assert.match(publishedNow, /<h2 id="building">Building<\/h2>[\s\S]*<strong>public update<\/strong>/);
    assert.match(publishedNow, /<a href="\/library\/">Library<\/a>/);
    assert.doesNotMatch(publishedNow, /No snapshot has been published yet\.|PRIVATE-NOW-SNAPSHOT/);
    assert.doesNotMatch(emptyNow + publishedNow, /<script\b/);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});
