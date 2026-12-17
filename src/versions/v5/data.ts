/** Shapes the shared content into the rows version 5 shows. No copy lives here. */
import { live, notes, now, showcase } from '../content';
import { timeOf } from './time';

export interface NowRow {
  label: string;
  /** First sentence, in ink. */
  lead: string;
  /** The rest, in grey. */
  rest?: string;
  href?: string;
  /** ISO date of the live fact behind the row. */
  date?: string;
}

/** "ZAYL, my studio. We build…" becomes ["ZAYL, my studio.", "We build…"]. */
function splitLead(text: string): Pick<NowRow, 'lead' | 'rest'> {
  const match = /^(.+?[.!?])\s+(.+)$/s.exec(text);
  const lead = match?.[1];
  const rest = match?.[2];
  return lead && rest ? { lead, rest } : { lead: text };
}

/** The newest tagged release across the showcase repos. */
function newestRelease() {
  const released = Object.entries(live.projects)
    .flatMap(([repo, project]) =>
      project.release ? [{ repo, ...project.release }] : [],
    )
    .sort((a, b) => timeOf(b.date) - timeOf(a.date));
  const newest = released[0];
  if (!newest) return null;
  const project = showcase.find((item) => item.repo === newest.repo);
  return {
    name: project?.name ?? newest.repo.split('/')[1] ?? newest.repo,
    line: project?.line,
    version: newest.tag.replace(/^v/, ''),
    date: newest.date,
    href: project?.url ?? `https://github.com/${newest.repo}`,
  };
}

function shippedRow(fallback: (typeof now)[number]): NowRow {
  const release = newestRelease();
  if (!release) return { label: fallback.label, ...splitLead(fallback.text) };

  // The hand-written line wins while it still describes the newest release.
  const current =
    fallback.text.toLowerCase().includes(release.name.toLowerCase()) &&
    fallback.text.includes(release.version);
  const text = current
    ? fallback.text
    : [`${release.name} ${release.version}.`, release.line]
        .filter(Boolean)
        .join(' ');

  return {
    label: fallback.label,
    ...splitLead(text),
    href: release.href,
    date: release.date,
  };
}

function writingRow(): NowRow | null {
  const essay = live.writing[0];
  if (!essay) return null;
  return {
    label: 'Writing',
    lead: essay.title,
    href: essay.url,
    date: essay.date,
  };
}

/** The static Now items, with the two live rows in place. */
export const nowRows: NowRow[] = now.flatMap((item) => {
  if (item.label !== 'Just shipped') {
    return [
      {
        label: item.label,
        ...splitLead(item.text),
        ...(item.href ? { href: item.href } : {}),
      },
    ];
  }
  const writing = writingRow();
  return writing ? [shippedRow(item), writing] : [shippedRow(item)];
});

/** The newest live fact on the page. It gets the one yellow highlight. */
export const newestNowDate = nowRows
  .flatMap((row) => (row.date ? [row.date] : []))
  .sort((a, b) => timeOf(b) - timeOf(a))[0];

export const sortedNotes = [...notes].sort(
  (a, b) => timeOf(b.date) - timeOf(a.date),
);

export const notePath = (slug: string) => `/v5/notes/${slug}/`;

export interface FeedItem {
  type: 'Note' | 'Essay';
  date: string;
  title: string;
  excerpt?: string;
  href: string;
  external: boolean;
}

/** Notes and Modern Builder essays in one list, newest first. */
export const feed: FeedItem[] = [
  ...notes.map((note): FeedItem => ({
    type: 'Note',
    date: note.date,
    title: note.title,
    ...(note.body[0] ? { excerpt: note.body[0] } : {}),
    href: notePath(note.slug),
    external: false,
  })),
  ...live.writing.map((essay): FeedItem => ({
    type: 'Essay',
    date: essay.date,
    title: essay.title,
    ...(essay.subtitle ? { excerpt: essay.subtitle } : {}),
    href: essay.url,
    external: true,
  })),
].sort((a, b) => timeOf(b.date) - timeOf(a.date));
