import { profile } from './profile';

export const siteConfig = {
  name: profile.name,
  shortName: profile.name,
  title: 'Ali Alfredji',
  description:
    'Ali Alfredji is a self-taught engineer and founder in Malmö. He runs ZAYL, an AI-native studio that gets businesses and professionals up to speed with AI, software and data. He also writes Modern Builder, a newsletter about what he builds.',
  email: profile.email,
  socialImage: profile.image.src.src,
  socialImageAlt: profile.image.alt,
  languageTag: 'en',
  openGraphLocale: 'en_US',
  productionHostname: 'ali.alfredji.com',
} as const;
