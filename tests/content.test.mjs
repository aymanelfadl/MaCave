import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { test } from 'node:test';
import { cp, mkdir, mkdtemp, readFile, readdir, rename, rm, symlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const project = fileURLToPath(new URL('../', import.meta.url));
const privateMarker = 'DRAFT-CONTENT-MUST-NOT-SHIP';

async function createProject() {
  const root = await mkdtemp(join(tmpdir(), 'silent-observer-content-'));
  try {
    await mkdir(join(root, 'src/pages'), { recursive: true });
    await mkdir(join(root, 'src/lib'), { recursive: true });
    await symlink(join(project, 'node_modules'), join(root, 'node_modules'), 'dir');
    await writeFile(join(root, 'package.json'), '{"type":"module"}\n');
    await writeFile(join(root, 'astro.config.mjs'), `import config from ${JSON.stringify(pathToFileURL(join(project, 'astro.config.mjs')).href)};\nexport default { ...config, cacheDir: './.cache' };\n`);
    await cp(join(project, 'src/content.config.ts'), join(root, 'src/content.config.ts'));
    await cp(join(project, 'src/lib/content.ts'), join(root, 'src/lib/content.ts'));
    await cp(join(project, 'src/content'), join(root, 'src/content'), { recursive: true });
    await cp(join(project, 'tests/fixtures/content-check.astro.txt'), join(root, 'src/pages/index.astro'));

    const samples = [
      ['writings', 'on-belief-and-identity', 'stable-name', 'published-writing'],
      ['notes', 'shared-state', 'published-note', 'published-note'],
      ['library', 'oblomov', 'published-book', 'published-book'],
      ['experiments', 'mutual-exclusion', 'published-experiment', 'published-experiment'],
      ['personal', 'now', 'published-now', 'published-now'],
    ];
    for (const [collection, sampleId, fileName, publicId] of samples) {
      const originalPath = join(root, 'src/content', collection, `${sampleId}.md`);
      const source = await readFile(originalPath, 'utf8');
      let published = source.replace('draft: true', 'draft: false');
      published = published.includes('\nslug: ')
        ? published.replace(/^slug: .*$/m, `slug: ${publicId}`)
        : published.replace('draft: false', `slug: ${publicId}\ndraft: false`);
      await writeFile(join(root, 'src/content', collection, `${fileName}.md`), published);
      await writeFile(originalPath, `${source}\n${privateMarker}\n`);
    }
    const writing = await readFile(join(root, 'src/content/writings/stable-name.md'), 'utf8');
    await writeFile(join(root, 'src/content/writings/alpha.md'), writing.replace('slug: published-writing', 'slug: alpha-writing'));
    await writeFile(join(root, 'src/content/writings/older.md'), writing.replace('slug: published-writing', 'slug: older-writing').replace('date: "2026-12-06"', 'date: 2025-12-06'));
    return root;
  } catch (error) {
    await rm(root, { recursive: true, force: true });
    throw error;
  }
}

// A separate CLI process finishes all loader work before the fixture directory is removed.
function buildProject(root) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [join(project, 'node_modules/astro/bin/astro.mjs'), 'build', '--root', root], {
      cwd: root,
      env: { ...process.env, ASTRO_TELEMETRY_DISABLED: '1' },
      timeout: 30000,
    });
    let output = '';
    child.stdout.on('data', (chunk) => { output += chunk; });
    child.stderr.on('data', (chunk) => { output += chunk; });
    child.on('error', reject);
    child.on('close', (code) => {
      if (code === 0) resolve();
      else reject(new Error(output || `Astro exited with code ${code}`));
    });
  });
}

async function assertNoDraftOutput(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) await assertNoDraftOutput(path);
    else assert.equal((await readFile(path)).includes(Buffer.from(privateMarker)), false, `Draft leaked into ${path}`);
  }
}

test('native collections validate metadata, filter drafts, sort, group, and render Markdown', async () => {
  const root = await createProject();
  try {
    await buildProject(root);
    const html = await readFile(join(root, 'dist/index.html'), 'utf8');
    assert.match(html, /<strong>validation sample<\/strong>/);
    assert.match(html, /<ul>[\s\S]*<li>/);
    assert.match(html, /<a href="\/writings\/">internal link<\/a>/);
    assert.match(html, /<code>inline code<\/code>/);
    assert.match(html, /<pre><code class="language-ts">/);
    assert.ok(!html.includes('astro-code'));
    const report = JSON.parse(html.match(/<script[^>]*id="validation-results"[^>]*>(.*?)<\/script>/s)[1]);
    assert.ok(report.schemaChecks >= 50);
    assert.equal(report.publicationChecks, 5);
    assert.deepEqual(report.sortedIds, ['alpha-writing', 'published-writing', 'older-writing']);
    assert.equal(report.excerpt, 'A short excerpt that invites the reader to explore.');
    await assertNoDraftOutput(join(root, 'dist'));
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('an explicit slug preserves the identifier after a file rename', async () => {
  const root = await createProject();
  try {
    await rename(join(root, 'src/content/writings/stable-name.md'), join(root, 'src/content/writings/renamed-file.md'));
    await buildProject(root);
    const html = await readFile(join(root, 'dist/index.html'), 'utf8');
    assert.ok(html.includes('published-writing'));
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('duplicate identifiers fail the native content build', async () => {
  const root = await createProject();
  try {
    await cp(join(root, 'src/content/writings/stable-name.md'), join(root, 'src/content/writings/duplicate.md'));
    await assert.rejects(buildProject(root), /Duplicate|duplicate|same slug/i);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('missing required metadata fails during native content loading', async () => {
  const root = await createProject();
  try {
    const path = join(root, 'src/content/notes/shared-state.md');
    await writeFile(path, (await readFile(path, 'utf8')).replace(/^title: .*\n/m, ''));
    await assert.rejects(buildProject(root), /title/);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('a draft flag with the wrong type fails during native content loading', async () => {
  const root = await createProject();
  try {
    const path = join(root, 'src/content/experiments/mutual-exclusion.md');
    await writeFile(path, (await readFile(path, 'utf8')).replace('draft: true', 'draft: "false"'));
    await assert.rejects(buildProject(root), /draft|boolean/);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('an impossible quoted calendar date fails during native content loading', async () => {
  const root = await createProject();
  try {
    const path = join(root, 'src/content/notes/shared-state.md');
    await writeFile(path, (await readFile(path, 'utf8')).replace('date: "2026-12-05"', 'date: "2026-02-30"'));
    await assert.rejects(buildProject(root), /date|Invalid/);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});
