import type { APIRoute } from 'astro';
import { profile } from '../config/profile';
import { siteConfig } from '../config/site';
import { withBase } from '../lib/paths';

export const prerender = true;

export const GET: APIRoute = ({ site }) => {
  const origin = site ?? new URL('https://example.com');
  const profileUrl = new URL(withBase('/', import.meta.env.BASE_URL), origin);
  const { workWithMe, newsletter } = profile;
  const body = [
    `# ${siteConfig.name}`,
    ``,
    `> ${profile.headline} ${profile.subline}`,
    ``,
    ...(profile.bio ? [profile.bio.join(' '), ``] : []),
    `## Work with me`,
    ``,
    workWithMe.intro,
    ``,
    ...workWithMe.services.map(
      (service) => `- ${service.title}: ${service.description}`,
    ),
    ``,
    `${workWithMe.callToAction} Book a call: ${workWithMe.button.href} Email: ${siteConfig.email}`,
    ``,
    `## Links`,
    ``,
    `- [Profile links](${profileUrl.href}): ${siteConfig.description}`,
    `- [${newsletter.name}](${newsletter.publicationUrl}): ${newsletter.pitch} ${newsletter.cadence}`,
    ...profile.socials.map((social) => `- [${social.label}](${social.href})`),
    ``,
  ].join('\n');

  return new Response(body, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
