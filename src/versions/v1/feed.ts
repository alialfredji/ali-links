/**
 * The RSS feed: everything new on the site, newest first. It is the Log
 * (notes, releases, essays and the lines I write by hand) plus one item
 * for every new project.
 */
import type { Note } from '../../lib/notes';
import { showcase } from '../content';
import { liveProject, paths } from './format';
import { buildLog, logKindLabel, type LogEntry } from './log';

export interface FeedItem {
  /** Stable id, so readers don't show an item twice. */
  key: string;
  title: string;
  /** "2026-12-16" */
  day: string;
  /** A site path (no base) or a full URL. */
  href: string;
  description?: string | undefined;
  category: string;
}

const isoDay = (value: string | Date) =>
  new Date(value).toISOString().slice(0, 10);

function fromLog(entry: LogEntry, notes: Map<string, Note>): FeedItem {
  const note = entry.key.startsWith('note-')
    ? notes.get(entry.key.slice('note-'.length))
    : undefined;
  return {
    key: entry.key,
    title: entry.text,
    day: entry.day,
    href: entry.href ?? paths.log,
    description: note?.data.summary,
    category: logKindLabel[entry.kind],
  };
}

export function buildFeed(notes: Note[], limit = 60): FeedItem[] {
  const published = notes.filter((note) => !note.draft);
  const byId = new Map(published.map((note) => [note.id, note]));
  const items = buildLog(published).map((entry) => fromLog(entry, byId));

  for (const project of showcase) {
    const created = liveProject(project.repo)?.createdAt;
    if (!created) continue;
    items.push({
      key: `project-${project.slug}`,
      title: `New project: ${project.name}`,
      day: isoDay(created),
      href: paths.project(project.slug),
      description: project.line,
      category: 'Project',
    });
  }

  return items
    .map((item, i) => ({ item, i }))
    .sort((a, b) => b.item.day.localeCompare(a.item.day) || a.i - b.i)
    .map(({ item }) => item)
    .slice(0, limit);
}
