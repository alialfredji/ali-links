import { profile } from './profile';

export const siteConfig = {
  name: profile.name,
  shortName: profile.name,
  title: 'Ali Alfredji',
  description:
    'Ali Alfredji is a self-taught engineer and founder in Malmö. He runs ZAYL, a studio that builds software for businesses, and writes Modern Builder, a newsletter about what he builds.',
  email: profile.email,
  socialImage: profile.image.src.src,
  socialImageAlt: profile.image.alt,
  languageTag: 'en',
  openGraphLocale: 'en_US',
  productionHostname: 'ali.alfredji.com',
  analytics: {
    // Public GA4 measurement id; it ships in the page HTML by design.
    googleMeasurementId: 'G-0H1WJFH61B',
  },
} as const;
