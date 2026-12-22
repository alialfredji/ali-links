import { noteDates, withLastmod } from './scripts/sitemap-dates.mjs';
import sitemap from '@astrojs/sitemap';
import { defineConfig } from 'astro/config';

const site = process.env.SITE_URL ?? 'https://example.com';
const base = process.env.BASE_PATH ?? '/';

/** Notes tell search engines when they were written. */
const dates = noteDates(new URL('./src/content/notes/', import.meta.url));
/** @param {import('@astrojs/sitemap').SitemapItem} item */
const withNoteDate = (item) => withLastmod(item, dates);

/** `astro dev` shows switched-off pages with a Hidden label. Builds do not. */
const showHiddenInDev = {
  name: 'show-hidden-in-dev',
  hooks: {
    /** @param {{ command: string }} options */
    'astro:config:setup': ({ command }) => {
      if (command === 'dev') process.env.SHOW_HIDDEN ??= '1';
    },
  },
};

export default defineConfig({
  site,
  base,
  output: 'static',
  trailingSlash: 'always',
  vite: {
    server: {
      // Extra hosts allowed in dev, for example a tunnel. Comma separated.
      allowedHosts: (process.env.DEV_ALLOWED_HOSTS ?? '')
        .split(',')
        .filter(Boolean),
    },
  },
  integrations: [sitemap({ serialize: withNoteDate }), showHiddenInDev],
  markdown: {
    // Code in notes follows the site's light and dark mode (see global.css).
    shikiConfig: {
      themes: { light: 'github-light', dark: 'github-dark' },
    },
  },
});
