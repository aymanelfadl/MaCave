import assert from 'node:assert/strict';
import { readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { test } from 'node:test';
import { createTestProject, buildProject } from './helpers/astro.mjs';

test('the archive and article routes follow the published Markdown collection', async () => {
  const root = await createTestProject();
  try {
    const folder = join(root, 'src/content/writings');
    const dist = join(root, 'dist');
    const entries = [
      { file: 'source-a', slug: 'essays/oldest', title: 'Oldest essay', date: '2025-12-31' },
      { file: 'Middle Essay', title: 'Middle essay', date: '2026-01-01' },
      { file: 'unpublished', title: 'PRIVATE-WRITING-TITLE', date: '2026-01-02', draft: true },
      { file: 'source-z', slug: 'latest', title: 'Latest essay', date: '2026-01-03' },
    ];
    for (const { file, slug, title, date, draft = false } of entries) {
      const source = [
        '---',
        `title: ${title}`,
        'description: A description from Markdown.',
        `date: "${date}"`,
        'category: Reflections',
        ...(slug ? [`slug: ${slug}`] : []),
        `draft: ${draft}`,
        '---',
        '',
        '## The body',
        '',
        draft ? 'PRIVATE-WRITING-BODY' : 'This is **rendered Markdown**.',
        '',
      ].join('\n');
      await writeFile(join(folder, `${file}.md`), source);
    }

    await buildProject(root);
    const paths = (await readdir(dist, { recursive: true }))
      .filter(path => path.endsWith('.html') && (path === 'index.html' || path.startsWith('writings/')))
      .sort();
    assert.deepEqual(paths, [
      'index.html', 'writings/essays/oldest/index.html', 'writings/index.html',
      'writings/latest/index.html', 'writings/middle-essay/index.html',
    ]);
    const html = new Map();
    for (const path of paths) {
      const page = await readFile(join(dist, path), 'utf8');
      assert.doesNotMatch(page, /PRIVATE-WRITING-/i, path);
      if (path.startsWith('writings/')) assert.doesNotMatch(page, /<script\b/i, path);
      html.set(path, page);
    }

    const archive = html.get('writings/index.html');
    assert.match(archive, /id="year-2026"[\s\S]*Latest essay[\s\S]*Middle essay[\s\S]*id="year-2025"[\s\S]*Oldest essay/);
    assert.match(archive, /<time datetime="2025-12-31"[^>]*>Dec 31<\/time>/);
    assert.ok(archive.includes('A description from Markdown.'));
    assert.match(html.get('index.html'), /href="\/writings\/latest\/"/);

    const latest = html.get('writings/latest/index.html');
    const middle = html.get('writings/middle-essay/index.html');
    const oldest = html.get('writings/essays/oldest/index.html');
    assert.match(latest, /href="\/writings\/middle-essay\/" rel="prev"/);
    assert.doesNotMatch(latest, /rel="next"/);
    assert.match(middle, /href="\/writings\/"[^>]*>← All writings<\/a>/);
    assert.match(middle, /href="\/writings\/essays\/oldest\/" rel="prev"/);
    assert.match(middle, /href="\/writings\/latest\/" rel="next"/);
    assert.match(middle, /<h2 id="the-body">The body<\/h2>/);
    assert.match(middle, /<strong>rendered Markdown<\/strong>/);
    assert.match(oldest, /href="\/writings\/middle-essay\/" rel="next"/);
    assert.doesNotMatch(oldest, /rel="prev"/);

    // A rebuild after unpublishing keeps the archive but drops every article route.
    for (const { file } of entries) {
      const path = join(folder, `${file}.md`);
      await writeFile(path, (await readFile(path, 'utf8')).replace('draft: false', 'draft: true'));
    }
    await buildProject(root);
    assert.deepEqual(await readdir(join(dist, 'writings')), ['index.html']);
    const emptyArchive = await readFile(join(dist, 'writings/index.html'), 'utf8');
    assert.match(emptyArchive, /No writings have been published yet\./);
    assert.doesNotMatch(emptyArchive, /class="content-entry"|PRIVATE-WRITING-/);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});
