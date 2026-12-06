import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { project } from './astro.mjs';

export const homepageFixtures = [
  { id: 'on-belief-and-identity', title: 'On belief and identity', category: 'Reflections', minutes: 5 },
  { id: 'concurrency-from-first-principles', title: 'Concurrency from first principles', category: 'Engineering', minutes: 8 },
  { id: 'what-does-it-mean-to-learn', title: 'What does it mean to learn?', category: 'Notes', minutes: 4 },
];

// Only copies in an isolated test project are published; source fixtures stay drafts.
export async function setHomepageFixtures(root, draft) {
  for (const { id, minutes } of homepageFixtures) {
    const source = await readFile(join(project, 'tests/fixtures/homepage', `${id}.md`), 'utf8');
    const body = 'word '.repeat((minutes - 1) * 200);
    await writeFile(join(root, 'src/content/writings', `${id}.md`), `${source.replace('draft: true', `draft: ${draft}`)}\n${body}\n`);
  }
}
