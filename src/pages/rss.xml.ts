import type { APIRoute } from 'astro';
import { getPublishedCollection, getSiteSettings, getWritingsSettings, sortByDate } from '../lib/content';
import { writingPath } from '../lib/writing-path';
import { escapeXml } from '../lib/xml.mjs';
import { sitePath } from '../lib/site-path';

export const GET: APIRoute = async ({ site, url }) => {
  const origin = site ?? url.origin;
  const [settings, archive, publishedWritings] = await Promise.all([
    getSiteSettings(),
    getWritingsSettings(),
    getPublishedCollection('writings'),
  ]);

  const items = sortByDate(publishedWritings).map(({ id, data }) => {
    const link = escapeXml(new URL(writingPath(id), origin).href);
    return `    <item>
      <title>${escapeXml(data.title)}</title>
      <link>${link}</link>
      <guid isPermaLink="true">${link}</guid>
      <description>${escapeXml(data.description)}</description>
      <category>${escapeXml(data.category)}</category>
      <pubDate>${data.date.toUTCString()}</pubDate>
    </item>`;
  });

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    '  <channel>',
    `    <title>${escapeXml(settings.title)}</title>`,
    `    <link>${escapeXml(new URL(sitePath('/'), origin).href)}</link>`,
    `    <description>${escapeXml(archive.description)}</description>`,
    `    <language>${escapeXml(settings.lang)}</language>`,
    `    <atom:link href="${escapeXml(new URL(sitePath('/rss.xml'), origin).href)}" rel="self" type="application/rss+xml" />`,
    ...items,
    '  </channel>',
    '</rss>',
    '',
  ].join('\n');

  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
};
