import { live, showcase } from '../content';
import type { ShowcaseProject } from '../../data/showcase';

const syncedYear = new Date(live.syncedAt).getUTCFullYear();

const dayMonth = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  timeZone: 'UTC',
});
const dayMonthYear = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});
const fullDate = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});

/** "15 Dec", or "15 Dec 2025" when the year is not the current one. */
export function formatDay(value: string | Date): string {
  const date = new Date(value);
  return date.getUTCFullYear() === syncedYear
    ? dayMonth.format(date)
    : dayMonthYear.format(date);
}

/** "15 December 2026", for the top of a note. */
export function formatLong(value: string | Date): string {
  return fullDate.format(new Date(value));
}

export interface LiveRelease {
  tag: string;
  name?: string | null;
  date: string;
  url?: string;
}

export interface LiveProject {
  createdAt?: string | null;
  pushedAt: string | null;
  stars: number;
  release: LiveRelease | null;
  releases?: LiveRelease[];
}

/** The synced GitHub data for a repo, if any. */
export function liveProject(repo: string | undefined): LiveProject | undefined {
  if (!repo) return undefined;
  return (live.projects as Record<string, LiveProject | undefined>)[repo];
}

/** Live facts for a repo: latest release, or last update, plus stars above 0. */
export function projectFacts(repo: string | undefined): string[] {
  const data = liveProject(repo);
  if (!data) return [];
  const facts: string[] = [];
  if (data.release) {
    facts.push(`${data.release.tag}, ${formatDay(data.release.date)}`);
  } else if (data.pushedAt) {
    facts.push(`Updated ${formatDay(data.pushedAt)}`);
  }
  if (data.stars > 0) {
    facts.push(`${data.stars} ${data.stars === 1 ? 'star' : 'stars'}`);
  }
  return facts;
}

/** A story whose project has a page: it is read there, not under notes. */
export function isProjectStory(note: {
  data: { kind: string; project?: string | undefined };
}): boolean {
  return (
    note.data.kind === 'story' &&
    showcase.some((project) => project.slug === note.data.project)
  );
}

/** Site paths for v1 pages, without the base. */
export const paths = {
  home: '/v1/',
  about: '/v1/about/',
  projects: '/v1/projects/',
  notes: '/v1/notes/',
  uses: '/v1/uses/',
  workWithMe: '/v1/work-with-me/',
  shop: '/v1/shop/',
  project: (slug: string) => `/v1/projects/${slug}/`,
  note: (id: string) => `/v1/notes/${id}/`,
  shopItem: (slug: string) => `/v1/shop/${slug}/`,
};

/**
 * Where a note lives. A project story is read on its project page, so it
 * gets no page of its own.
 */
export function notePath(note: {
  id: string;
  data: { kind: string; project?: string | undefined };
}): string {
  return isProjectStory(note)
    ? paths.project(note.data.project!)
    : paths.note(note.id);
}

export type { ShowcaseProject };

/**
 * A small copy of a Substack cover through Substack's own image resizer, so a
 * 112px thumbnail doesn't load a 2 MB original.
 */
export function coverThumb(url: string): string {
  if (!url.startsWith('https://substack-post-media.s3.amazonaws.com/')) {
    return url;
  }
  return `https://substackcdn.com/image/fetch/w_240,h_150,c_fill,f_auto,q_auto:good/${encodeURIComponent(url)}`;
}
