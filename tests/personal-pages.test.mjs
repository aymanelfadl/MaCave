import assert from 'node:assert/strict';
import { readFile, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { test } from 'node:test';
import { createTestProject, buildProject } from './helpers/astro.mjs';

test('About renders Markdown and Now shows only its published snapshot', async () => {
  const root = await createTestProject();
  try {
    const aboutPath = join(root, 'src/content/personal/about.md');
    const snapshotPath = join(root, 'src/content/personal/now.md');
    const aboutOutput = join(root, 'dist/about/index.html');
    const nowOutput = join(root, 'dist/now/index.html');
    const aboutSource = await readFile(aboutPath, 'utf8');
    const originalContact = aboutSource.match(/^  href: (.+)$/m)[1];
    const draft = await readFile(snapshotPath, 'utf8');
    await writeFile(snapshotPath, `${draft}\nPRIVATE-NOW-SNAPSHOT\n`);
    await buildProject(root);

    const about = await readFile(aboutOutput, 'utf8');
    const emptyNow = await readFile(nowOutput, 'utf8');
    assert.match(about, /<title>About \| The Silent Observer<\/title>/);
    assert.match(about, /<h2 id="reading-and-questioning">Reading and questioning<\/h2>/);
    assert.equal(about.match(/<a\b[^>]*href="([^"]+)"[^>]*>Get in touch →<\/a>/)?.[1], originalContact);
    assert.match(about, /href="\/about\/" aria-current="page"/);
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

    const updatedAbout = await readFile(aboutOutput, 'utf8');
    const publishedNow = await readFile(nowOutput, 'utf8');
    assert.match(updatedAbout, /href="mailto:author@example.test"[^>]*>Get in touch →<\/a>/);
    assert.match(publishedNow, /<time datetime="2026-12-07"[^>]*>December 7, 2026<\/time>/);
    assert.match(publishedNow, /A published update from Markdown\./);
    assert.match(publishedNow, /<h2 id="building">Building<\/h2>[\s\S]*<strong>public update<\/strong>/);
    assert.match(publishedNow, /<a href="\/library\/">Library<\/a>/);
    assert.doesNotMatch(publishedNow, /No snapshot has been published yet\.|PRIVATE-NOW-SNAPSHOT/);
    assert.doesNotMatch(about + emptyNow + updatedAbout + publishedNow, /<script\b/);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});
