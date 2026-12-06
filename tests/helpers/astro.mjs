import { spawn } from 'node:child_process';
import { cp, mkdtemp, realpath, rm, symlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const project = fileURLToPath(new URL('../../', import.meta.url));

export async function createTestProject(pageFixture) {
  const root = await realpath(await mkdtemp(join(tmpdir(), 'silent-observer-test-')));
  try {
    await symlink(join(project, 'node_modules'), join(root, 'node_modules'), 'dir');
    await writeFile(join(root, 'package.json'), '{"type":"module"}\n');
    await writeFile(join(root, 'astro.config.mjs'), `import config from ${JSON.stringify(pathToFileURL(join(project, 'astro.config.mjs')).href)};\nexport default { ...config, cacheDir: './.cache' };\n`);
    await cp(join(project, 'src'), join(root, 'src'), { recursive: true });
    await cp(join(project, 'public'), join(root, 'public'), { recursive: true });
    if (pageFixture) await cp(join(project, pageFixture), join(root, 'src/pages/index.astro'));
    return root;
  } catch (error) {
    await rm(root, { recursive: true, force: true });
    throw error;
  }
}

// Wait for the CLI to finish all loader work before removing a temporary project.
export function buildProject(root, environment = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [join(project, 'node_modules/astro/bin/astro.mjs'), 'build', '--root', root], {
      cwd: root,
      env: { ...process.env, ASTRO_TELEMETRY_DISABLED: '1', ...environment },
      timeout: 30000,
    });
    let output = '';
    child.stdout.on('data', (chunk) => { output += chunk; });
    child.stderr.on('data', (chunk) => { output += chunk; });
    child.on('error', reject);
    child.on('close', (code) => {
      if (code === 0) resolve(output);
      else reject(new Error(output || `Astro exited with code ${code}`));
    });
  });
}
