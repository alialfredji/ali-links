/** Everything new on the site as an RSS feed: notes, projects, releases. */
import rss from '@astrojs/rss';
import type { APIRoute } from 'astro';
import { siteConfig } from '../config/site';
import { getNotes } from '../lib/notes';
import { withBase } from '../lib/paths';
import { buildFeed } from '../versions/v1/feed';

const escapeXml = (text: string) =>
  text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

export const GET: APIRoute = async (context) => {
  const site =
    context.site ?? new URL(`https://${siteConfig.productionHostname}`);
  const base = import.meta.env.BASE_URL;
  const absolute = (href: string) =>
    href.startsWith('http') ? href : new URL(withBase(href, base), site).href;

  return rss({
    title: siteConfig.name,
    description:
      'Everything new on my site: notes, projects, releases and essays.',
    site: new URL(withBase('/', base), site).href,
    items: buildFeed(await getNotes()).map((item) => {
      const link = absolute(item.href);
      return {
        title: item.title,
        link,
        pubDate: new Date(`${item.day}T12:00:00Z`),
        description: item.description,
        categories: [item.category],
        customData: `<guid isPermaLink="false">${escapeXml(`${siteConfig.productionHostname}:${item.key}`)}</guid>`,
      };
    }),
    customData: `<language>${siteConfig.languageTag}</language>`,
  });
};
