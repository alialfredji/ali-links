/**
 * Share images: the picture a link preview shows on LinkedIn, Threads,
 * Slack and the rest. One per note, per project and per main page, made
 * at build time by `src/pages/og/[...card].png.ts`.
 *
 * A page whose path has a card here gets it as og:image. Any other page
 * (the 404, for one) falls back to the portrait.
 */
import { about, notesPage } from '../versions/about';
import { heads, intro, person, shop, workWithMe } from '../versions/content';
import { features } from '../data/features';
import { getNotes } from './notes';
import { formatLong, isProjectStory, paths } from '../versions/v1/format';
import { showcase } from '../data/showcase';

export interface ShareCard {
  /** Site path of the page, e.g. "/notes/why-i-built-lidrun/". */
  path: string;
  /** Image file below /og/, without ".png", e.g. "notes/why-i-built-lidrun". */
  key: string;
  /** Grey first part of the headline, if any. */
  lead?: string | undefined;
  /** Ink part of the headline. */
  rest: string;
  /** Small line at the bottom, e.g. "Note, 15 December 2026". */
  meta?: string | undefined;
}

/** "/" is "home", "/about/" is "about", "/notes/x/" is "notes/x". */
export function cardKey(path: string): string {
  const trimmed = path.replace(/^\/+|\/+$/g, '');
  return trimmed === '' ? 'home' : trimmed;
}

export function cardImagePath(card: ShareCard): string {
  return `/og/${card.key}.png`;
}

function card(path: string, rest: string, lead?: string, meta?: string) {
  return { path, key: cardKey(path), lead, rest, meta } satisfies ShareCard;
}

export async function shareCards(): Promise<ShareCard[]> {
  const cards: ShareCard[] = [
    card(paths.home, intro.v1.headline, `${person.name}.`),
    card(paths.about, about.headline.rest, about.headline.muted),
    card(paths.projects, heads.projects.rest, heads.projects.lead),
    card(paths.notes, notesPage.lead, `${notesPage.title}.`),
  ];
  if (features.log) cards.push(card(paths.log, heads.log.rest, heads.log.lead));
  if (features.workWithMe)
    cards.push(
      card(paths.workWithMe, workWithMe.headline, `${workWithMe.title}.`),
    );
  if (features.tools)
    cards.push(card(paths.tools, heads.tools.rest, heads.tools.lead));
  if (features.shop)
    cards.push(card(paths.shop, shop.headline, `${shop.title}.`));

  for (const project of showcase)
    cards.push(
      card(
        paths.project(project.slug),
        project.line,
        `${project.name}.`,
        project.kind,
      ),
    );

  for (const note of await getNotes()) {
    if (isProjectStory(note)) continue;
    cards.push(
      card(
        paths.note(note.id),
        note.data.title,
        undefined,
        `Note, ${formatLong(note.data.date)}`,
      ),
    );
  }
  return cards;
}

/** The card for a page, if it has one. */
export async function shareCardFor(
  path: string,
): Promise<ShareCard | undefined> {
  const key = cardKey(path);
  return (await shareCards()).find((c) => c.key === key);
}
