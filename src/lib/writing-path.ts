export const writingsPath = '/writings/';

export function writingPath(id: string): string {
  return `${writingsPath}${id.split('/').map(encodeURIComponent).join('/')}/`;
}
