import assert from 'node:assert/strict';
import { readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { test } from 'node:test';
import { createTestProject, buildProject } from './helpers/astro.mjs';

async function writeMarkdown(path, metadata, body) {
  const frontMatter = Object.entries(metadata).map(([key, value]) => `${key}: ${JSON.stringify(value)}`).join('\n');
  await writeFile(path, `---\n${frontMatter}\n---\n\n${body}\n`);
}

test('notes and experiments build grouped archives and detail pages from published Markdown', async () => {
  const root = await createTestProject();
  try {
    const content = join(root, 'src/content');
    const dist = join(root, 'dist');
    const metadata = { date: '2026-01-03', category: 'Engineering', draft: false };
    const noteBody = '## An observation\n\nA **rendered note**.';
    const experimentBody = '## What I tried\n\nA **rendered experiment**.\n\n```text\nexample output\n```';
    const fixtures = [
      ['notes/current.md', { title: 'Later note', description: 'The later Markdown excerpt.', slug: 'journal/later' }, noteBody],
      ['notes/first.md', { title: 'Earlier note', date: '2026-01-01', description: 'An earlier Markdown excerpt.' }, noteBody],
      ['notes/old.md', { title: 'Prior-year note', date: '2025-12-31', description: 'An older Markdown excerpt.' }, noteBody],
      ['experiments/explore.md', { title: 'An exploration', description: 'An exploration excerpt.', kind: 'exploration' }, experimentBody],
      ['experiments/project.md', {
        title: 'A longer project', date: '2026-01-05', description: 'A project excerpt.', kind: 'project',
        sourceUrl: 'https://example.test/source', demoUrl: 'https://example.test/demo',
      }, experimentBody],
    ];
    for (const [file, details, body] of fixtures) {
      await writeMarkdown(join(content, file), { ...metadata, ...details }, body);
    }

    await buildProject(root);
    const notesPath = join(dist, 'notes/index.html');
    const experimentsPath = join(dist, 'experiments/index.html');
    const notes = await readFile(notesPath, 'utf8');
    const experiments = await readFile(experimentsPath, 'utf8');
    const note = await readFile(join(dist, 'notes/journal/later/index.html'), 'utf8');
    const exploration = await readFile(join(dist, 'experiments/explore/index.html'), 'utf8');
    const project = await readFile(join(dist, 'experiments/project/index.html'), 'utf8');

    assert.match(notes, /id="month-2026-01"[^>]*>January 2026<\/h2>[\s\S]*Later note[\s\S]*Earlier note[\s\S]*id="month-2025-12"[^>]*>December 2025<\/h2>[\s\S]*Prior-year note/);
    assert.match(notes, /href="\/notes\/journal\/later\/"/);
    assert.match(notes, /The later Markdown excerpt\./);
    assert.match(notes, /Engineering  \/  Jan 3/);
    assert.match(note, /href="\/notes\/"[^>]*>← Notes<\/a>/);
    assert.match(note, /<time datetime="2026-01-03"[^>]*>Jan 3, 2026<\/time>/);
    assert.match(note, /<h2 id="an-observation">An observation<\/h2>[\s\S]*<strong>rendered note<\/strong>/);

    assert.match(experiments, /id="exploration"[\s\S]*An exploration[\s\S]*id="project"[\s\S]*A longer project/);
    assert.doesNotMatch(experiments, /A note on experiments|experiments-note-title/);
    assert.match(experiments, /Engineering  \/  Experiment/);
    assert.match(experiments, /Engineering  \/  Project/);
    assert.match(project, /href="\/experiments\/"[^>]*>← Experiments<\/a>/);
    assert.match(project, /<strong>rendered experiment<\/strong>/);
    assert.match(project, /<pre\b[^>]*><code class="language-text">example output/);
    assert.match(project, /href="https:\/\/example\.test\/source"[^>]*>Source code<\/a>/);
    assert.match(project, /href="https:\/\/example\.test\/demo"[^>]*>Live demo<\/a>/);
    assert.doesNotMatch(exploration, /aria-label="Experiment links"/);

    await assert.rejects(readFile(join(dist, 'notes/shared-state/index.html')), { code: 'ENOENT' });
    await assert.rejects(readFile(join(dist, 'experiments/mutual-exclusion/index.html')), { code: 'ENOENT' });
    for (const html of [notes, experiments, note, exploration, project]) {
      assert.doesNotMatch(html, /A note on shared state|Mutual exclusion from scratch|<script\b/);
    }

    for (const [file] of fixtures) {
      const path = join(content, file);
      await writeFile(path, (await readFile(path, 'utf8')).replace('draft: false', 'draft: true'));
    }
    await buildProject(root);
    assert.deepEqual(await readdir(join(dist, 'notes')), ['index.html']);
    assert.deepEqual(await readdir(join(dist, 'experiments')), ['index.html']);
    const emptyNotes = await readFile(notesPath, 'utf8');
    const emptyExperiments = await readFile(experimentsPath, 'utf8');
    assert.match(emptyNotes, /No notes have been published yet\./);
    assert.match(emptyExperiments, /No experiments have been published yet\./);
    assert.doesNotMatch(emptyExperiments, /A note on experiments|experiments-note-title/);
    assert.doesNotMatch(emptyNotes + emptyExperiments, /class="content-entry"/);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});
