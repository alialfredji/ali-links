import { profile } from './profile';

export const siteConfig = {
  name: profile.name,
  shortName: profile.name,
  title: 'Ali Alfredji - Engineer and founder',
  description:
    'Ali Alfredji is a self-taught engineer and founder. He runs ZAYL Tech, a product and systems studio in Malmö, and writes Modern Builder.',
  email: profile.email,
  // 1200x630 card made by scripts/generate-social-image.mjs.
  socialImage: '/og-image.png',
  socialImageWidth: 1200,
  socialImageHeight: 630,
  socialImageAlt: `${profile.name}, engineer and founder`,
  languageTag: 'en',
  openGraphLocale: 'en_US',
  productionHostname: 'ali.alfredji.com',
  analytics: {
    // Cloudflare Web Analytics: no cookies, so no consent banner needed.
    // The site token is public; it ships in the page HTML by design.
    cloudflareToken: 'fe528b654fb4405c857c17df756ddb8b',
  },
} as const;
