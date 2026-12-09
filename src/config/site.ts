import { profile } from './profile';

export const siteConfig = {
  name: profile.name,
  shortName: profile.name,
  title:
    'Ali Alfredji - AI systems and products that fix real business problems',
  description:
    'Ali Alfredji builds AI systems and products that fix real business problems. Tech entrepreneur and engineer, for people, teams and companies.',
  email: profile.email,
  // 1200x630 card made by scripts/generate-social-image.mjs.
  socialImage: '/og-image.png',
  socialImageWidth: 1200,
  socialImageHeight: 630,
  socialImageAlt: `${profile.name}. ${profile.headline}`,
  languageTag: 'en',
  openGraphLocale: 'en_US',
  productionHostname: 'ali.alfredji.com',
  analytics: {
    // Public GA4 measurement id; it ships in the page HTML by design.
    googleMeasurementId: 'G-0H1WJFH61B',
  },
} as const;
