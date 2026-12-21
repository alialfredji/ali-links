/**
 * The log: everything Ali shipped, wrote and learned, newest first.
 * Hand-written lines come from `log` in content.ts; notes, essays and
 * project releases are added from the notes and the synced live data.
 */
import type { Note } from '../../lib/notes';
import { live, log, showcase } from '../content';
import { liveProject, notePath, paths } from './format';

export type LogKind = 'shipped' | 'release' | 'note' | 'essay' | 'learned';

export interface LogEntry {
  key: string;
  /** "2026-12-16" */
  day: string;
  kind: LogKind;
  text: string;
  /** A site path (no base) or a full URL. */
  href?: string | undefined;
  draft?: boolean;
}

/** Singular labels on a row. */
export const logKindLabel: Record<LogKind, string> = {
  shipped: 'Shipped',
  release: 'Release',
  note: 'Note',
  essay: 'Essay',
  learned: 'Learned',
};

/** The filter, in the order it shows. */
export const logFilters: { kind: LogKind; label: string }[] = [
  { kind: 'shipped', label: 'Shipped' },
  { kind: 'release', label: 'Releases' },
  { kind: 'note', label: 'Notes' },
  { kind: 'essay', label: 'Essays' },
  { kind: 'learned', label: 'Learned' },
];

const isoDay = (value: string | Date) =>
  new Date(value).toISOString().slice(0, 10);

const repoOf = (url?: string) =>
  url?.match(/github\.com\/([^/]+\/[^/]+)/)?.[1]?.toLowerCase();

/**
 * Log lines, notes, essays and releases in one list, newest first.
 * A hand-written log line wins over the data it describes: an essay already
 * in the log is skipped, and so are a project's releases on a day the log
 * already mentions that project.
 */
export function buildLog(notes: Note[]): LogEntry[] {
  const items: LogEntry[] = [];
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
    });
  });

  for (const note of notes)
    items.push({
      key: `note-${note.id}`,
      day: isoDay(note.data.date),
      kind: 'note',
      text: note.data.title,
      href: notePath(note),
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
    });
  });

  for (const project of showcase) {
    for (const release of liveProject(project.repo)?.releases ?? []) {
      const day = isoDay(release.date);
      if (loggedRepoDays.has(`${project.repo?.toLowerCase()} ${day}`)) continue;
      items.push({
        key: `release-${project.slug}-${release.tag}`,
        day,
        kind: 'release',
        text: `${project.name} ${release.tag}`,
        href: paths.project(project.slug),
      });
    }
  }

  // newest day first; within a day keep the order above (log lines lead)
  return items
    .map((item, i) => ({ item, i }))
    .sort((a, b) => b.item.day.localeCompare(a.item.day) || a.i - b.i)
    .map(({ item }) => item);
}

const monthFormat = new Intl.DateTimeFormat('en-GB', {
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});

/** Group entries by month, keeping order. */
export function byMonth(entries: LogEntry[]) {
  const months: { name: string; entries: LogEntry[] }[] = [];
  for (const entry of entries) {
    const name = monthFormat.format(new Date(entry.day));
    const last = months.at(-1);
    if (last && last.name === name) last.entries.push(entry);
    else months.push({ name, entries: [entry] });
  }
  return months;
}
