import { sitePath } from './site-path';

export const writingsPath = sitePath('/writings/');

export function writingPath(id: string): string {
  return sitePath(`/writings/${id.split('/').map(encodeURIComponent).join('/')}/`);
}
