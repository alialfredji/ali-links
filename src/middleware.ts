import { defineMiddleware } from 'astro:middleware';
import { siteConfig } from './config/site';
import { openExternalInNewTab } from './lib/external-links';

/** Every page, in dev and in the build: links off the site open a new tab. */
export const onRequest = defineMiddleware(async (_context, next) => {
  const response = await next();
  if (!response.headers.get('content-type')?.includes('text/html'))
    return response;
  const html = openExternalInNewTab(await response.text(), [
    siteConfig.productionHostname,
  ]);
  return new Response(html, {
    status: response.status,
    statusText: response.statusText,
    headers: response.headers,
  });
});
