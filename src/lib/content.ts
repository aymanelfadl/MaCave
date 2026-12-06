import { getCollection, getEntry, type CollectionEntry, type CollectionKey } from 'astro:content';

/** Public content uses this policy in every environment, including production builds. */
export function isPublished(entry: { data: { draft: boolean } }): boolean {
  return !entry.data.draft;
}

export async function getPublishedCollection<C extends CollectionKey>(
  collection: C,
): Promise<CollectionEntry<C>[]> {
  return getCollection(collection, isPublished);
}

export async function getPublishedEntry<C extends CollectionKey>(
  collection: C,
  id: string,
): Promise<CollectionEntry<C> | undefined> {
  // Preserve C across Astro's conditional return type for a dynamic string ID.
  const entry = await getEntry(collection, id) as CollectionEntry<C> | undefined;
  return entry && isPublished(entry) ? entry : undefined;
}

export async function getSiteSettings() {
  const entry = await getPublishedEntry('personal', 'site');
  if (!entry || entry.data.kind !== 'site') {
    throw new Error('A published personal/site entry with site settings is required.');
  }
  return entry.data;
}

export async function getWritingsSettings() {
  const entry = await getPublishedEntry('personal', 'writings');
  if (!entry || entry.data.kind !== 'writings') {
    throw new Error('A published personal/writings entry with archive settings is required.');
  }
  return entry.data;
}

export async function getLibrarySettings() {
  const entry = await getPublishedEntry('personal', 'library');
  if (!entry || entry.data.kind !== 'library') {
    throw new Error('A published personal/library entry with library settings is required.');
  }
  return entry.data;
}

export async function getNotesSettings() {
  const entry = await getPublishedEntry('personal', 'notes');
  if (!entry || entry.data.kind !== 'notes') {
    throw new Error('A published personal/notes entry with notes settings is required.');
  }
  return entry.data;
}

export async function getExperimentsSettings() {
  const entry = await getPublishedEntry('personal', 'experiments');
  if (!entry || entry.data.kind !== 'experiments') {
    throw new Error('A published personal/experiments entry with experiment settings is required.');
  }
  return entry.data;
}

interface DatedEntry {
  id: string;
  data: { date: Date };
}

/** Newest first, with a stable identifier order for entries sharing a date. */
export function sortByDate<T extends DatedEntry>(entries: readonly T[]): T[] {
  return [...entries].sort((a, b) => {
    const difference = b.data.date.getTime() - a.data.date.getTime();
    return difference || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
  });
}

/** UTC year or YYYY-MM groups, newest first, with sorted entries in every group. */
export function groupByDate<T extends DatedEntry>(
  entries: readonly T[],
  period: 'year' | 'month',
): Map<string, T[]> {
  const groups = new Map<string, T[]>();
  for (const entry of sortByDate(entries)) {
    const key = entry.data.date.toISOString().slice(0, period === 'year' ? 4 : 7);
    const group = groups.get(key);
    if (group) group.push(entry);
    else groups.set(key, [entry]);
  }
  return groups;
}

/** Approximate reading time from Markdown source words, at 200 words per minute. */
export function estimateReadingMinutes(body: string | undefined): number {
  const words = body?.match(/\S+/gu)?.length ?? 0;
  return Math.max(1, Math.ceil(words / 200));
}
