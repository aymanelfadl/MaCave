import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const text = z.string().trim().min(1);
const slug = z.string().regex(
  /^[a-z0-9]+(?:-[a-z0-9]+)*(?:\/[a-z0-9]+(?:-[a-z0-9]+)*)*$/,
  'Use lowercase words separated by hyphens, with optional path segments.',
);
const date = z.union([
  z.date(),
  z.iso.date().transform((value) => new Date(`${value}T00:00:00.000Z`)),
]);
const httpUrl = z.url().refine(
  (value) => ['http:', 'https:'].includes(new URL(value).protocol),
  'Use an HTTP(S) URL.',
);
const href = text.refine((value) => {
  if (/^\/(?!\/)[^\s\\]*$/.test(value)) return true;
  if (httpUrl.safeParse(value).success) return true;
  try {
    const url = new URL(value);
    return url.protocol === 'mailto:' && z.email().safeParse(decodeURIComponent(url.pathname)).success;
  } catch {
    return false;
  }
}, 'Use a root-relative path, an HTTP(S) URL, or a mailto link.');

const publicationFields = {
  slug: slug.optional(),
  draft: z.boolean().default(false),
};
const datedFields = {
  ...publicationFields,
  title: text,
  description: text,
  date,
  tags: z.array(text).default([]),
};

export const writingsSchema = z.object({
  ...datedFields,
  category: text,
  updated: date.optional(),
}).strict();

export const notesSchema = z.object({
  ...datedFields,
  category: text,
  updated: date.optional(),
}).strict();

const readingStatus = z.enum(['reading', 'finished', 'to-read']);

export const librarySchema = z.object({
  ...datedFields,
  author: text,
  status: readingStatus,
  publicationYear: z.number().int().min(1).max(9999).optional(),
  relatedWritings: z.array(text).default([]),
}).strict();

const experimentKind = z.enum(['exploration', 'project']);

export const experimentsSchema = z.object({
  ...datedFields,
  category: text,
  kind: experimentKind,
  sourceUrl: httpUrl.optional(),
  demoUrl: httpUrl.optional(),
}).strict();

const link = z.object({ label: text, href }).strict();
const siteSchema = z.object({
  ...publicationFields,
  kind: z.literal('site').default('site'),
  title: text,
  lang: text,
  identity: z.object({ wordmark: text, homeHref: href }).strict(),
  skipLinkLabel: text,
  footer: z.object({
    heading: text,
    rss: link,
    externalLinks: z.array(z.object({ label: text, href: href.optional() }).strict()),
    copyright: text,
    navigationLabel: text,
    navigationGroups: z.array(z.array(link).min(1)).length(2),
  }).strict(),
}).strict();

const personalPageFields = {
  ...publicationFields,
  title: text,
  description: text,
};
export const personalSchema = <ImageSchema extends z.ZodType>(
  { image }: { image: () => ImageSchema },
) => z.discriminatedUnion('kind', [
  siteSchema,
  z.object({
    ...personalPageFields,
    kind: z.literal('home'),
    eyebrow: text,
    closing: text,
    recentWritings: z.object({
      heading: text,
      limit: z.number().int().nonnegative(),
      readingTimeLabel: text,
      archive: link,
    }).strict(),
  }).strict(),
  z.object({
    ...personalPageFields,
    kind: z.literal('writings'),
    emptyMessage: text,
    articleNavigation: z.object({
      label: text,
      backLabel: text,
      previousLabel: text,
      nextLabel: text,
    }).strict(),
  }).strict(),
  z.object({
    ...personalPageFields,
    kind: z.literal('library'),
    emptyMessage: text,
    statusLabels: z.record(readingStatus, text),
    readingNotesLabel: text,
    bookLabels: z.object({
      back: text,
      journal: text,
      relatedWriting: text,
    }).strict(),
  }).strict(),
  z.object({
    ...personalPageFields,
    kind: z.literal('notes'),
    emptyMessage: text,
    backLabel: text,
  }).strict(),
  z.object({
    ...personalPageFields,
    kind: z.literal('experiments'),
    emptyMessage: text,
    backLabel: text,
    kindLabels: z.record(experimentKind, z.object({ heading: text, entry: text }).strict()),
    closing: z.object({ title: text, description: text }).strict(),
    linkLabels: z.object({ navigation: text, source: text, demo: text }).strict(),
  }).strict(),
  z.object({
    ...personalPageFields,
    kind: z.literal('about'),
    contact: z.object({ description: text, label: text, href }).strict(),
    journey: z.object({
      introduction: text.optional(),
      label: text,
      scrollLabel: text,
      returnLabel: text,
      stops: z.array(z.object({
        id: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
        label: text,
        title: text,
        year: z.number().int().min(1).max(9999).optional(),
        detail: text.optional(),
        image: z.object({
          src: image(),
          alt: text,
          fit: z.enum(['cover', 'contain']).default('cover'),
        }).strict().optional(),
      }).strict()).min(2).refine(
        (stops) => new Set(stops.map((stop) => stop.id)).size === stops.length,
        'Each journey stop needs a unique ID.',
      ),
    }).strict().optional(),
  }).strict(),
  z.object({
    ...personalPageFields,
    kind: z.literal('now-page'),
    eyebrow: text,
    updatedLabel: text,
    emptyMessage: text,
    closing: text,
  }).strict(),
  z.object({ ...personalPageFields, kind: z.literal('page'), updated: date.optional() }).strict(),
  z.object({ ...personalPageFields, kind: z.literal('now'), updated: date }).strict(),
]);

const writings = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/writings' }),
  schema: writingsSchema,
});
const notes = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/notes' }),
  schema: notesSchema,
});
const library = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/library' }),
  schema: librarySchema,
});
const experiments = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/experiments' }),
  schema: experimentsSchema,
});
const personal = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/personal' }),
  schema: ({ image }) => personalSchema({ image }),
});

export const collections = { writings, notes, library, experiments, personal };
