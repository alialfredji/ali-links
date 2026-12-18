/**
 * On/off switches for parts of the site. Flip a value and rebuild.
 * A page that is off is not built, and its menu link goes away.
 */
export const features = {
  /** Work with me page and its links. */
  workWithMe: true,
  /** Shop page, its item pages and its menu link. */
  shop: true,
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

/**
 * getStaticPaths for a page behind a switch: one page at its folder's URL
 * when the switch is on, none when it is off. The page file is named
 * `[...page].astro` so Astro can skip it.
 */
export function pageIf(on: boolean) {
  return on ? [{ params: { page: undefined } }] : [];
}
