import assert from 'node:assert/strict';
import { readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { test } from 'node:test';
import { createTestProject, buildProject } from './helpers/astro.mjs';
import { homepageFixtures, setHomepageFixtures } from './helpers/homepage.mjs';

const privateMarker = 'PRIVATE-HOMEPAGE-DRAFT';

async function buildHomepage(root) {
  await buildProject(root);
  const html = await readFile(join(root, 'dist/index.html'), 'utf8');
  for (const file of await readdir(join(root, 'dist'), { recursive: true, withFileTypes: true })) {
    if (file.isFile()) {
      const content = await readFile(join(file.parentPath, file.name));
      assert.equal(content.includes(Buffer.from(privateMarker)), false, `Draft leaked into ${file.name}`);
    }
  }
  return html;
}

test('homepage reads Markdown, limits recent writings, and omits drafts and empty sections', async () => {
  const root = await createTestProject();
  try {
    await setHomepageFixtures(root, false);
    const homePath = join(root, 'src/content/personal/home.md');
    const home = await readFile(homePath, 'utf8');
    const writing = await readFile(join(root, 'src/content/writings/on-belief-and-identity.md'), 'utf8');
    const draftPath = join(root, 'src/content/writings/newest-draft.md');
    await writeFile(draftPath, writing
      .replace('slug: on-belief-and-identity', 'slug: newest-draft')
      .replace('title: On belief and identity', `title: ${privateMarker}`)
      .replace('date: "2026-11-29"', 'date: "2027-01-01"')
      .replace('draft: false', 'draft: true'));
    const olderPath = join(root, 'src/content/writings/older.md');
    await writeFile(olderPath, writing
      .replace('slug: on-belief-and-identity', 'slug: older')
      .replace('title: On belief and identity', 'title: Older validation writing')
      .replace('date: "2026-11-29"', 'date: "2020-01-01"'));

    let html = await buildHomepage(root);
    assert.match(html, /<h1\b[^>]*id="home-title"[^>]*>A space for thought\.<\/h1>/);
    assert.ok(html.includes('I read, write, build software, and question what I think I know.'));
    assert.match(html, /Always learning\. Never complete\.<\/p>\s*<p\b[^>]*>I’m Ayman Elfadl\. Here’s a small part of my story\.<\/p>\s*<\/section>\s*<section\b[^>]*data-about-journey/);
    assert.ok(html.includes('name="description" content="I read, write, build software'));
    assert.equal((html.match(/class="content-entry"/g) ?? []).length, 3);
    const titlePositions = [];
    for (const { id, title, category, minutes } of homepageFixtures) {
      assert.ok(html.includes(`href="/writings/${id}/"`));
      titlePositions.push(html.indexOf(`>${title}</a>`));
      assert.ok(html.includes(`${category}  /  ${minutes} MIN READ`));
    }
    assert.ok(titlePositions.every((position) => position >= 0));
    assert.deepEqual(titlePositions, [...titlePositions].sort((a, b) => a - b));
    assert.ok(html.includes('If our beliefs are shaped by things we never chose, in what sense are they truly ours?'));
    assert.ok(html.includes('href="/writings/"'));
    assert.ok(html.includes('All writings →'));
    assert.ok(!html.includes('Older validation writing'));

    // Prove editorial copy and the display count are read from Markdown at build time.
    await writeFile(homePath, home.replace('limit: 3', 'limit: 1').replace('A space for thought.', 'A revised Markdown title.'));
    html = await buildHomepage(root);
    assert.equal((html.match(/class="content-entry"/g) ?? []).length, 1);
    assert.ok(html.includes('A revised Markdown title.'));
    assert.ok(!html.includes('Concurrency from first principles'));

    await writeFile(homePath, home.replace('limit: 3', 'limit: 0'));
    html = await buildHomepage(root);
    assert.ok(!html.includes('id="recent-writings-title"'));
    assert.ok(!html.includes('All writings →'));

    // Restore every temporary publication before checking the all-draft state.
    await writeFile(homePath, home);
    await setHomepageFixtures(root, true);
    await writeFile(olderPath, (await readFile(olderPath, 'utf8')).replace('draft: false', 'draft: true'));
    html = await buildHomepage(root);
    assert.ok(!html.includes('class="content-entry"'));
    assert.ok(!html.includes('id="recent-writings-title"'));
    for (const { title } of homepageFixtures) assert.ok(!html.includes(title));

    // A genuinely empty collection follows the same natural-flow layout.
    for (const file of await readdir(join(root, 'src/content/writings'))) {
      await rm(join(root, 'src/content/writings', file));
    }
    html = await buildHomepage(root);
    assert.ok(!html.includes('id="recent-writings-title"'));
    assert.ok(html.includes('A space for thought.'));
    assert.ok(html.includes('<footer'));
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});
