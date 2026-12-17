/**
 * Version 7, "Index". Builds one dated list of everything Ali has made:
 * work, projects, releases, notes and essays. It grows by itself because
 * every row comes from data (content.ts, showcase, live.json and the notes).
 */
import type { ShowcaseProject } from '../../data/showcase';
import type { Note } from '../../lib/notes';
import { live, log, showcase, timeline, ventures } from '../content';

export type EntryType = 'Project' | 'Release' | 'Note' | 'Essay' | 'Work';

/** Filter order, and the tie-break when two rows share a date. */
export const entryTypes: readonly EntryType[] = [
  'Project',
  'Release',
  'Note',
  'Essay',
  'Work',
];

export const typePlural: Record<EntryType, string> = {
  Project: 'Projects',
  Release: 'Releases',
  Note: 'Notes',
  Essay: 'Essays',
  Work: 'Work',
};

export type Peek =
  | { kind: 'image'; src: string }
  | { kind: 'case'; tone: ShowcaseProject['tone']; name: string }
  | { kind: 'text'; text: string };

export interface Entry {
  id: string;
  time: number;
  year: number;
  date: string;
  title: string;
  type: EntryType;
  /** What the type column shows. Defaults to the type. */
  tag?: string | undefined;
  /** Values the filter matches on. Defaults to the type. */
  filters?: string[] | undefined;
  line?: string | undefined;
  href?: string | undefined;
  external?: boolean | undefined;
  draft?: boolean | undefined;
  peek?: Peek | undefined;
}

export interface YearGroup {
  year: number;
  entries: Entry[];
}

type LiveProject = {
  createdAt?: string;
  pushedAt?: string;
  stars?: number;
  language?: string | null;
  release?: { tag: string; date: string } | null;
  releases?: { tag: string; name?: string; date: string; url: string }[];
};

export function liveFor(repo?: string): LiveProject | undefined {
  if (!repo) return undefined;
  return (live.projects as Record<string, LiveProject>)[repo];
}

const MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

/** "16 Dec" (the year is shown by the group). */
export function shortDay(d: Date): string {
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`;
}

/** "16 Dec 2026". */
export function longDay(d: Date | string): string {
  const date = typeof d === 'string' ? new Date(d) : d;
  return `${shortDay(date)} ${date.getUTCFullYear()}`;
}

export const dayKey = (d: Date | string) =>
  (typeof d === 'string' ? new Date(d) : d).toISOString().slice(0, 10);

/** Substack serves resized covers; the originals are up to 2400px wide. */
export function coverSrc(url: string, width = 640): string {
  if (!url.includes('substack-post-media')) return url;
  return `https://substackcdn.com/image/fetch/w_${width},c_limit,f_auto,q_auto:good/${encodeURIComponent(url)}`;
}

const STOP = new Set([
  'about',
  'after',
  'every',
  'first',
  'their',
  'there',
  'these',
  'thing',
  'which',
  'while',
  'would',
  'could',
  'built',
]);
const words = (text: string) =>
  new Set(
    text
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter((w) => w.length >= 5 && !STOP.has(w)),
  );
const overlaps = (a: string, b: string) => {
  const wa = words(a);
  for (const w of words(b)) if (wa.has(w)) return true;
  return false;
};

const typeRank = (t: EntryType) => entryTypes.indexOf(t);

export function noteHref(note: Note, base: string) {
  return `${base}v7/notes/${note.id}/`.replace(/\/{2,}/g, '/');
}
export function projectHref(slug: string, base: string) {
  return `${base}v7/projects/${slug}/`.replace(/\/{2,}/g, '/');
}

export function noteEntry(note: Note, base: string): Entry {
  const d = note.data.date;
  return {
    id: `note-${note.id}`,
    time: d.getTime(),
    year: d.getUTCFullYear(),
    date: shortDay(d),
    title: note.data.title,
    type: 'Note',
    line: note.data.summary,
    href: noteHref(note, base),
    draft: note.draft,
    peek: note.data.summary
      ? { kind: 'text', text: note.data.summary }
      : undefined,
  };
}

/** Every row on the home index, newest first. */
export function buildIndex(notes: Note[], base: string): Entry[] {
  const entries: Entry[] = [];
  const usedLog = new Set<number>();

  // Work: ventures and career rows, merged by name, dated by start year.
  const work = new Map<
    string,
    { name: string; years: string; line: string; url?: string | undefined }
  >();
  for (const v of ventures)
    work.set(v.name, {
      name: v.name,
      years: v.years,
      line: v.line,
      url: v.url,
    });
  for (const t of timeline)
    if (!work.has(t.org))
      work.set(t.org, { name: t.org, years: t.years, line: t.role });
  for (const w of work.values()) {
    const year = Number(w.years.match(/\d{4}/)?.[0]);
    if (!year) continue;
    entries.push({
      id: `work-${w.name}`,
      time: Date.UTC(year, 0, 1),
      year,
      date: w.years,
      title: w.name,
      type: 'Work',
      line: w.line,
      href: w.url,
      external: !!w.url,
    });
  }

  // Projects (started) and their releases. Same-day releases become one row,
  // and a log "Shipped" line about the same release becomes its line.
  for (const p of showcase) {
    const data = liveFor(p.repo);
    const href = projectHref(p.slug, base);
    const peek: Peek = { kind: 'case', tone: p.tone, name: p.name };
    if (data?.createdAt) {
      const d = new Date(data.createdAt);
      entries.push({
        id: `project-${p.slug}`,
        time: d.getTime(),
        year: d.getUTCFullYear(),
        date: shortDay(d),
        title: p.name,
        type: 'Project',
        line: p.line,
        href,
        peek,
      });
    }
    const seenDays = new Set<string>();
    for (const r of data?.releases ?? []) {
      const day = dayKey(r.date);
      if (seenDays.has(day)) continue;
      seenDays.add(day);
      const d = new Date(r.date);
      const logIndex = log.findIndex(
        (l) =>
          l.kind === 'Shipped' &&
          'href' in l &&
          l.href === `https://github.com/${p.repo}` &&
          l.date === day,
      );
      if (logIndex >= 0) usedLog.add(logIndex);
      const title = `${p.name} ${r.tag.replace(/^v/, '')}`;
      const logText = logIndex >= 0 ? log[logIndex]!.text : '';
      // keep the log line only when it says more than the title
      const says = logText
        .toLowerCase()
        .replace(title.toLowerCase(), '')
        .replace(/[\s.,]/g, '');
      entries.push({
        id: `release-${p.slug}-${r.tag}`,
        time: d.getTime(),
        year: d.getUTCFullYear(),
        date: shortDay(d),
        title,
        type: 'Release',
        line: says ? logText : undefined,
        href,
        peek,
      });
    }
    // A "Shipped" line about the project on the day it started says the same
    // as the project row, so it doesn't get a row of its own.
    if (data?.createdAt) {
      const day = dayKey(data.createdAt);
      log.forEach((l, i) => {
        if (
          l.kind === 'Shipped' &&
          'href' in l &&
          l.href === `https://github.com/${p.repo}` &&
          l.date === day
        )
          usedLog.add(i);
      });
    }
  }

  // Notes. Project stories live on their project page instead.
  const shortNotes = notes.filter((n) => n.data.kind === 'note');
  for (const n of shortNotes) entries.push(noteEntry(n, base));

  // Essays.
  const essayUrls = new Set<string>();
  for (const e of live.writing) {
    const d = new Date(e.date);
    essayUrls.add(e.url);
    entries.push({
      id: `essay-${e.url}`,
      time: d.getTime(),
      year: d.getUTCFullYear(),
      date: shortDay(d),
      title: e.title,
      type: 'Essay',
      line: e.subtitle ?? undefined,
      href: e.url,
      external: true,
      peek: e.image ? { kind: 'image', src: coverSrc(e.image) } : undefined,
    });
  }

  // The log fills in what the other sources don't know about.
  log.forEach((l, i) => {
    if (usedLog.has(i)) return;
    const href = 'href' in l ? (l.href as string) : undefined;
    if (l.kind === 'Wrote' && href && essayUrls.has(href)) return;
    // A line without a link, on the day of a note about the same thing.
    if (
      !href &&
      shortNotes.some(
        (n) =>
          dayKey(n.data.date) === l.date &&
          overlaps(`${n.data.title} ${n.data.summary ?? ''}`, l.text),
      )
    )
      return;
    const d = new Date(`${l.date}T12:00:00Z`);
    const project = href
      ? showcase.find(
          (p) =>
            p.url === href ||
            (p.repo && href === `https://github.com/${p.repo}`),
        )
      : undefined;
    const type: EntryType =
      l.kind === 'Wrote' ? 'Essay' : l.kind === 'Shipped' ? 'Release' : 'Note';
    // A line that links to a project's code opens its project page, like the
    // releases do. A line about its site keeps the site link.
    const toProject =
      project?.repo && href === `https://github.com/${project.repo}`;
    entries.push({
      id: `log-${i}`,
      time: d.getTime(),
      year: d.getUTCFullYear(),
      date: shortDay(d),
      title: l.text,
      type,
      href: toProject ? projectHref(project.slug, base) : href,
      external: toProject ? false : !!href,
      peek: project
        ? { kind: 'case', tone: project.tone, name: project.name }
        : undefined,
    });
  });

  return entries.sort(
    (a, b) => b.time - a.time || typeRank(a.type) - typeRank(b.type),
  );
}

export function groupByYear(entries: Entry[]): YearGroup[] {
  const groups: YearGroup[] = [];
  for (const e of entries) {
    const last = groups.at(-1);
    if (last && last.year === e.year) last.entries.push(e);
    else groups.push({ year: e.year, entries: [e] });
  }
  return groups;
}
