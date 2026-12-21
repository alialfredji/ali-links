import type { APIRoute } from 'astro';
import { siteConfig } from '../config/site';
import { features } from '../data/features';
import { withBase } from '../lib/paths';

export const prerender = true;

export const GET: APIRoute = ({ site }) => {
  const origin = site ?? new URL('https://example.com');
  const url = (path: string) =>
    new URL(withBase(path, import.meta.env.BASE_URL), origin).href;
  const body = [
    `# ${siteConfig.name}`,
    ``,
    `> ${siteConfig.description}`,
    ``,
    `## Pages`,
    ``,
    `- [Home](${url('/')}): who I am and what I'm building now`,
    `- [About](${url('/about/')}): my story since 2015`,
    `- [Projects](${url('/projects/')}): apps and tools I made`,
    `- [Notes](${url('/notes/')}): short notes on what I build and learn`,
    `- [Log](${url('/log/')}): what I shipped, wrote and learned, by date`,
    ...(features.workWithMe
      ? [`- [Work with me](${url('/work-with-me/')}): ways to work together`]
      : []),
    `- [RSS feed](${url('/rss.xml')}): everything new on the site`,
    ``,
  ].join('\n');

  return new Response(body, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
