import { profile } from './profile';

export const siteConfig = {
  name: profile.name,
  shortName: profile.name,
  title: 'Ali Alfredji - Software engineer and founder',
  description:
    'Ali Alfredji is a software engineer and founder who builds with AI every day. He writes Modern Builder and runs ZAYL Tech, a small studio that builds systems for businesses.',
  email: profile.email,
  // 1200x630 card made by scripts/generate-social-image.mjs.
  socialImage: '/og-image.png',
  socialImageWidth: 1200,
  socialImageHeight: 630,
  socialImageAlt: `${profile.name}. ${profile.headline}.`,
  languageTag: 'en',
  openGraphLocale: 'en_US',
  productionHostname: 'ali.alfredji.com',
  analytics: {
    // Cloudflare Web Analytics: no cookies, so no consent banner needed.
    // The site token is public; it ships in the page HTML by design.
    cloudflareToken: 'fe528b654fb4405c857c17df756ddb8b',
  },
} as const;
