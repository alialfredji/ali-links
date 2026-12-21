/**
 * One way to read notes for every page. Published notes always; drafts only
 * in a preview build (SHOW_DRAFTS=1), marked with `draft: true`.
 */
import { getCollection, type CollectionEntry } from 'astro:content';

export const showDrafts = process.env.SHOW_DRAFTS === '1';

export type Note = (CollectionEntry<'notes'> | CollectionEntry<'drafts'>) & {
  draft: boolean;
};

export async function getNotes(): Promise<Note[]> {
  const published = (await getCollection('notes')).map((n) => ({
    ...n,
    draft: false,
  }));
  const ids = new Set(published.map((n) => n.id));
  const drafts = showDrafts
    ? (await getCollection('drafts'))
        .filter((n) => !ids.has(n.id))
        .map((n) => ({ ...n, draft: true }))
    : [];
  return [...published, ...drafts].sort(
    (a, b) => b.data.date.getTime() - a.data.date.getTime(),
  );
}

/** Short notes only (no project stories), newest first. */
export async function getShortNotes(): Promise<Note[]> {
  return (await getNotes()).filter((n) => n.data.kind === 'note');
}

/** The write-up behind a project, if there is one. */
export async function getStory(project: string): Promise<Note | undefined> {
  return (await getNotes()).find(
    (n) => n.data.kind === 'story' && n.data.project === project,
  );
}

/** Notes about a project, newest first. */
export async function notesFor(project: string): Promise<Note[]> {
  return (await getNotes()).filter(
    (n) => n.data.kind === 'note' && n.data.project === project,
  );
}

/** Minutes to read, at 220 words a minute, at least 1. */
export function readingMinutes(note: Note): number {
  const words = (note.body ?? '').split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
}
