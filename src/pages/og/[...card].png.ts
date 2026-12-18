/** Share images, one PNG per card in src/lib/share.ts, made at build time. */
import type { APIRoute, GetStaticPaths } from 'astro';
import { siteConfig } from '../../config/site';
import { shareCards, type ShareCard } from '../../lib/share';
import { renderShareCard } from '../../lib/share-image';

export const getStaticPaths = (async () =>
  (await shareCards()).map((card) => ({
    params: { card: card.key },
    props: { card },
  }))) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ props }) => {
  const png = await renderShareCard(
    (props as { card: ShareCard }).card,
    siteConfig.productionHostname,
  );
  return new Response(new Uint8Array(png), {
    headers: { 'Content-Type': 'image/png' },
  });
};
