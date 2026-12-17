/** Small helpers for the Workshop version: dates, live facts, links, the feed. */
import { withBase } from '../../lib/paths';
import type { Note } from '../../lib/notes';
import { live, log, showcase, type ShopItem } from '../content';

export type Project = (typeof showcase)[number];
export type Tone = Project['tone'];
export type { ShopItem };
export type Section = 'projects' | 'notes' | 'log' | 'about' | 'shop' | 'work';

export interface Release {
  tag: string;
  name: string;
  date: string;
  url: string;
}

export interface LiveProject {
  language: string | null;
  createdAt: string;
  pushedAt: string;
  stars: number;
  release: { tag: string; date: string } | null;
  releases?: Release[];
}

const base = import.meta.env.BASE_URL;
export const href = (path: string) => withBase(path, base);

// UTC, so a release date reads the same as its line in the log
const TZ = 'UTC';
const short = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  timeZone: TZ,
});
const long = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: TZ,
});
const month = new Intl.DateTimeFormat('en-GB', {
  month: 'long',
  year: 'numeric',
  timeZone: TZ,
});
const relative = new Intl.RelativeTimeFormat('en-GB', { numeric: 'always' });

type DateLike = string | Date;
const toDate = (value: DateLike) => new Date(value);

/** "16 Dec" */
export const shortDate = (value: DateLike) => short.format(toDate(value));
/** "16 Dec 2026" */
export const longDate = (value: DateLike) => long.format(toDate(value));
/** "December 2026" */
export const monthName = (value: DateLike) => month.format(toDate(value));
/** "2026-12-16", for datetime attributes and sorting by day. */
export const isoDay = (value: DateLike) =>
  toDate(value).toISOString().slice(0, 10);

/** "2 days ago", measured against the last data sync (build time). */
export function ago(iso: string) {
  const ms = new Date(live.syncedAt).getTime() - new Date(iso).getTime();
  const hours = Math.max(1, Math.round(ms / 36e5));
  if (hours < 24) return relative.format(-hours, 'hour');
  const days = Math.round(hours / 24);
  if (days < 31) return relative.format(-days, 'day');
  return relative.format(-Math.round(days / 30), 'month');
}

export function liveFor(project: Project): LiveProject | undefined {
  if (!project.repo) return undefined;
  return (live.projects as Record<string, LiveProject | undefined>)[
    project.repo
  ];
}

/** The live chip on a tile: "v0.4.2, 15 Dec" or "Updated 4 Dec". */
export function liveChip(project: Project): string | undefined {
  const data = liveFor(project);
  if (!data) return undefined;
  if (data.release)
    return `${data.release.tag}, ${shortDate(data.release.date)}`;
  return `Updated ${shortDate(data.pushedAt)}`;
}

export const repoUrl = (project: Project) =>
  project.repo ? `https://github.com/${project.repo}` : undefined;

export const projectHref = (project: Project) =>
  href(`/v2/projects/${project.slug}/`);

export const projectBySlug = (slug?: string) =>
  slug ? showcase.find((item) => item.slug === slug) : undefined;

/** How many tiles the home page shows before "All projects". */
export const HOME_TILES = 9;

export type TileSize = 'big' | 'wide' | 'regular' | 'small';

/**
 * Tile sizes for a project grid. Lidrun leads, Focus Veil lies wide, and if
 * the regular tiles would leave a hole in the last row, the last one goes
 * wide too, so the grid always closes.
 */
export function tileSizes(projects: readonly Project[]): TileSize[] {
  const sizes = projects.map<TileSize>((project) =>
    project.slug === 'lidrun'
      ? 'big'
      : project.slug === 'focus-veil'
        ? 'wide'
        : 'regular',
  );
  const regular = sizes.filter((size) => size === 'regular').length;
  const last = sizes.lastIndexOf('regular');
  if (regular % 2 === 1 && last > 0) sizes[last] = 'wide';
  return sizes;
}

/** The next few projects after this one, wrapping round. */
export function moreProjects(project: Project, count = 3) {
  const at = showcase.findIndex((item) => item.slug === project.slug);
  return Array.from(
    { length: Math.min(count, showcase.length - 1) },
    (_, i) => showcase[(at + 1 + i) % showcase.length]!,
  );
}

/* ---------- shop ---------- */

export const shopHref = (item: ShopItem) => href(`/v2/shop/${item.slug}/`);

/* ---------- notes ---------- */

// a note without a project takes the colour of its first topic
const topicTone: Record<string, Tone> = {
  Building: 'sand',
  Tools: 'sky',
  Business: 'sage',
  Writing: 'lilac',
  Life: 'blush',
};

export function noteTone(note: Note): Tone {
  const project = projectBySlug(note.data.project);
  if (project) return project.tone;
  return topicTone[note.data.topics[0] ?? ''] ?? 'sand';
}

export const noteHref = (note: Note) => href(`/v2/notes/${note.id}/`);

/* ---------- the log: everything, by date ---------- */

export type FeedKind = 'shipped' | 'release' | 'note' | 'essay' | 'learned';

export interface FeedItem {
  key: string;
  day: string;
  kind: FeedKind;
  text: string;
  href?: string | undefined;
  external: boolean;
  draft?: boolean;
}

/** Singular labels on a row. */
export const kindLabel: Record<FeedKind, string> = {
  shipped: 'Shipped',
  release: 'Release',
  note: 'Note',
  essay: 'Essay',
  learned: 'Learned',
};

/** The filter, in the order it shows. */
export const feedFilters: { kind: FeedKind | 'all'; label: string }[] = [
  { kind: 'all', label: 'All' },
  { kind: 'shipped', label: 'Shipped' },
  { kind: 'release', label: 'Releases' },
  { kind: 'note', label: 'Notes' },
  { kind: 'essay', label: 'Essays' },
  { kind: 'learned', label: 'Learned' },
];

const repoOf = (url?: string) =>
  url?.match(/github\.com\/([^/]+\/[^/]+)/)?.[1]?.toLowerCase();

/**
 * Log lines, notes, essays and releases in one list, newest first.
 * A hand-written log line wins over the data it describes: an essay already
 * in the log is skipped, and so are a project's releases on a day the log
 * already mentions that project.
 */
export function buildFeed(notes: Note[]): FeedItem[] {
  const items: FeedItem[] = [];
  const loggedUrls = new Set<string>();
  const loggedRepoDays = new Set<string>();

  log.forEach((entry, i) => {
    const link = 'href' in entry ? entry.href : undefined;
    if (link) loggedUrls.add(link);
    const repo = repoOf(link);
    if (repo) loggedRepoDays.add(`${repo} ${entry.date}`);
    for (const project of showcase)
      if (link && project.url === link && project.repo)
        loggedRepoDays.add(`${project.repo.toLowerCase()} ${entry.date}`);
    items.push({
      key: `log-${i}`,
      day: entry.date,
      kind:
        entry.kind === 'Wrote'
          ? 'essay'
          : entry.kind === 'Learned'
            ? 'learned'
            : 'shipped',
      text: entry.text,
      href: link,
      external: true,
    });
  });

  for (const note of notes)
    items.push({
      key: `note-${note.id}`,
      day: isoDay(note.data.date),
      kind: 'note',
      text: note.data.title,
      href: noteHref(note),
      external: false,
      draft: note.draft,
    });

  live.writing.forEach((essay, i) => {
    if (loggedUrls.has(essay.url)) return;
    items.push({
      key: `essay-${i}`,
      day: isoDay(essay.date),
      kind: 'essay',
      text: essay.title,
      href: essay.url,
      external: true,
    });
  });

  for (const project of showcase) {
    for (const release of liveFor(project)?.releases ?? []) {
      const day = isoDay(release.date);
      if (loggedRepoDays.has(`${project.repo?.toLowerCase()} ${day}`)) continue;
      items.push({
        key: `release-${project.slug}-${release.tag}`,
        day,
        kind: 'release',
        text: `${project.name} ${release.tag}`,
        href: projectHref(project),
        external: false,
      });
    }
  }

  // newest day first; within a day keep the order above (log lines lead)
  return items
    .map((item, i) => ({ item, i }))
    .sort((a, b) => b.item.day.localeCompare(a.item.day) || a.i - b.i)
    .map(({ item }) => item);
}

/** Group feed items by month, keeping order. */
export function byMonth<T>(items: T[], dayOf: (item: T) => string) {
  const months: { name: string; items: T[] }[] = [];
  for (const item of items) {
    const name = monthName(dayOf(item));
    const last = months.at(-1);
    if (last && last.name === name) last.items.push(item);
    else months.push({ name, items: [item] });
  }
  return months;
}
