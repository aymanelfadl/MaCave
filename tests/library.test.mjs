import assert from 'node:assert/strict';
import { readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { test } from 'node:test';
import { createTestProject, buildProject } from './helpers/astro.mjs';

async function writeMarkdown(path, metadata, body = '') {
  const frontMatter = Object.entries(metadata).map(([key, value]) => `${key}: ${JSON.stringify(value)}`).join('\n');
  await writeFile(path, `---\n${frontMatter}\n---\n\n${body}\n`);
}

test('the library renders published books and resolves only explicit published writing references', async () => {
  const root = await createTestProject();
  try {
    const content = join(root, 'src/content');
    const dist = join(root, 'dist');
    const current = join(content, 'library/current.md');
    const finished = join(content, 'library/finished.md');
    const planned = join(content, 'library/planned.md');
    const metadata = {
      date: '2026-11-29',
      author: 'A Test Author',
      description: 'The book description from Markdown.',
      draft: false,
    };
    await writeMarkdown(current, {
      ...metadata,
      title: 'Current book',
      slug: 'fiction/current-book',
      status: 'reading',
      publicationYear: 1859,
      relatedWritings: ['second-writing', 'on-belief-and-identity', 'missing-writing', 'first-writing', 'second-writing'],
    }, `## Reading notes

An observation with **emphasis**.

## Passages to return to

> A quoted passage.

## Reflections

My response to the passage.`);
    await writeMarkdown(finished, { ...metadata, title: 'Finished book', status: 'finished' }, '## Notes from the book\n\nA reflection.');
    await writeMarkdown(planned, { ...metadata, title: 'Planned book', status: 'to-read' });
    await writeMarkdown(join(content, 'library/hidden.md'), {
      ...metadata, title: 'PRIVATE-BOOK-TITLE', status: 'reading', draft: true,
    }, 'PRIVATE-BOOK-BODY');
    for (const id of ['first-writing', 'second-writing']) {
      await writeMarkdown(join(content, 'writings', `${id}.md`), {
        title: id, description: 'A related writing excerpt.', date: '2026-11-28', category: 'Reflections',
      });
    }

    await buildProject(root);
    const archivePath = join(dist, 'library/index.html');
    const archive = await readFile(archivePath, 'utf8');
    const detail = await readFile(join(dist, 'library/fiction/current-book/index.html'), 'utf8');
    const finishedDetail = await readFile(join(dist, 'library/finished/index.html'), 'utf8');
    const plannedDetail = await readFile(join(dist, 'library/planned/index.html'), 'utf8');
    assert.match(archive, /id="library-reading"[\s\S]*Current book[\s\S]*id="library-finished"[\s\S]*Finished book[\s\S]*id="library-to-read"[\s\S]*Planned book/);
    assert.match(archive, /href="\/library\/fiction\/current-book\/"/);
    assert.match(archive, /href="\/library\/fiction\/current-book\/#reading-notes"[^>]*>Reading notes →<\/a>/);
    assert.match(archive, /href="\/library\/finished\/#reading-notes"/);
    assert.doesNotMatch(archive, /href="\/library\/planned\/#reading-notes"/);
    assert.match(archive, /A Test Author/);
    assert.match(archive, /The book description from Markdown\./);
    assert.match(detail, /href="\/library\/"[^>]*>← Library<\/a>/);
    assert.match(detail, /A Test Author · 1859/);
    assert.equal((detail.match(/id="reading-notes"/g) ?? []).length, 1);
    assert.match(finishedDetail, /class="prose" id="reading-notes"/);
    assert.match(detail, /<strong>emphasis<\/strong>/);
    assert.match(detail, /<blockquote>\s*<p>A quoted passage\.<\/p>\s*<\/blockquote>/);
    assert.match(detail, /<h2 id="reflections">Reflections<\/h2>/);
    assert.match(detail, /id="related-writing-title"[\s\S]*href="\/writings\/second-writing\/"[\s\S]*href="\/writings\/first-writing\/"/);
    assert.equal((detail.match(/href="\/writings\/second-writing\/"/g) ?? []).length, 1);
    assert.doesNotMatch(detail, /writings\/(on-belief-and-identity|missing-writing)\//);
    assert.doesNotMatch(plannedDetail, /id="reading-notes"|id="related-writing-title"/);
    for (const html of [archive, detail, finishedDetail, plannedDetail]) {
      assert.doesNotMatch(html, /PRIVATE-BOOK-|<script\b/);
    }
    await assert.rejects(readFile(join(dist, 'library/hidden/index.html')), { code: 'ENOENT' });
    await assert.rejects(readFile(join(dist, 'library/oblomov/index.html')), { code: 'ENOENT' });

    for (const path of [finished, planned]) {
      await writeFile(path, (await readFile(path, 'utf8')).replace('draft: false', 'draft: true'));
    }
    await buildProject(root);
    const partialArchive = await readFile(archivePath, 'utf8');
    assert.match(partialArchive, /id="library-reading"/);
    assert.doesNotMatch(partialArchive, /id="library-(finished|to-read)"|No books have been added yet\./);

    await writeFile(current, (await readFile(current, 'utf8')).replace('draft: false', 'draft: true'));
    await buildProject(root);
    assert.deepEqual(await readdir(join(dist, 'library')), ['index.html']);
    const emptyArchive = await readFile(archivePath, 'utf8');
    assert.match(emptyArchive, /No books have been added yet\./);
    assert.doesNotMatch(emptyArchive, /class="content-entry"|PRIVATE-BOOK-/);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});
