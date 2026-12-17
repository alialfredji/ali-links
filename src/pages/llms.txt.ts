import type { APIRoute } from 'astro';
import { profile } from '../config/profile';
import { siteConfig } from '../config/site';
import { withBase } from '../lib/paths';

export const prerender = true;

export const GET: APIRoute = ({ site }) => {
  const origin = site ?? new URL('https://example.com');
  const profileUrl = new URL(withBase('/', import.meta.env.BASE_URL), origin);
  const { newsletter, company } = profile;
  const body = [
    `# ${siteConfig.name}`,
    ``,
    `> ${siteConfig.description}`,
    ``,
    profile.lead,
    ``,
    `## Links`,
    ``,
    `- [Profile links](${profileUrl.href}): ${siteConfig.description}`,
    `- [${company.name}](${company.url}): product and systems studio. Book a call: https://cal.com/zayltech/30min`,
    `- [${newsletter.name}](${newsletter.publicationUrl}): ${newsletter.pitch} ${newsletter.cadence}`,
    `- [Email](mailto:${siteConfig.email})`,
    ...profile.socials.map((social) => `- [${social.label}](${social.href})`),
    ``,
  ].join('\n');

  return new Response(body, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
