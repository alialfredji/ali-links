/**
 * On/off switches for parts of the site. Flip a value and rebuild.
 * A page that is off is not on the live site: not built, not in the menu.
 * In `pnpm dev` (or a build with SHOW_HIDDEN=1) it still shows, with a
 * "Hidden" label, so Ali can work on it.
 */
export const features = {
  /** Work with me page and its links. */
  workWithMe: true,
  /** Shop page, its item pages and its menu link. */
  shop: false,
  /** Tools I use page and its menu link. */
  tools: false,
  /** Log page: what I shipped, wrote and learned lately. */
  log: true,
  /** Now page. Not built yet: a prototype comes later. */
  now: false,
  /** Likes under notes. Comes after launch. */
  likes: false,
  /** Newsletter subscribe button and form. */
  newsletter: true,
} as const;

export type Feature = keyof typeof features;

/** Show switched-off pages with a "Hidden" label. `astro.config.mjs` turns it on for `pnpm dev`. */
export const showHidden = process.env.SHOW_HIDDEN === '1';

/**
 * getStaticPaths for a page behind a switch: one page at its folder's URL
 * when the switch is on (or hidden pages show), none when it is off. The page file is named
 * `[...page].astro` so Astro can skip it.
 */
export function pageIf(on: boolean) {
  return on || showHidden ? [{ params: { page: undefined } }] : [];
}
