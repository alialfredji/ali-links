import sitemap from '@astrojs/sitemap';
import { defineConfig } from 'astro/config';

const site = process.env.SITE_URL ?? 'https://example.com';
const base = process.env.BASE_PATH ?? '/';

export default defineConfig({
  site,
  base,
  output: 'static',
  trailingSlash: 'always',
  vite: {
    server: {
      allowedHosts: ['tunnel-4321.alfredji.com'],
    },
  },
  integrations: [sitemap()],
  markdown: {
    // Code in notes follows the site's light and dark mode (see global.css).
    shikiConfig: {
      themes: { light: 'github-light', dark: 'github-dark' },
    },
  },
});
