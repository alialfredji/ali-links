/** Small helpers for the Workshop version: dates, live facts, links. */
import { live, log, showcase } from '../content';

export type Project = (typeof showcase)[number];
export type LogEntry = (typeof log)[number];

interface LiveProject {
  pushedAt: string;
  stars: number;
  release: { tag: string; date: string } | null;
}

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

/** "16 Dec" */
export const shortDate = (iso: string) => short.format(new Date(iso));
/** "16 Dec 2026" */
export const longDate = (iso: string) => long.format(new Date(iso));
/** "December 2026" */
export const monthName = (iso: string) => month.format(new Date(iso));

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

/** Where a tile goes when it has no page of its own. */
export const outUrl = (project: Project) =>
  project.url ?? repoUrl(project) ?? 'https://github.com/alialfredji';
