/**
 * Version 6, "Notebook". Everything the stream and the project pages need,
 * built from the notes, the showcase picks and live.json.
 */
import { getNotes, readingMinutes, type Note } from '../../lib/notes';
import { live, log, showcase } from '../content';
import type { ShowcaseProject } from '../../data/showcase';
import { withBase } from '../../lib/paths';

export type Tone = ShowcaseProject['tone'];
export type Kind = 'note' | 'essay' | 'release' | 'story' | 'shipped';
/** The filter group an item belongs to. */
export type Group = 'notes' | 'essays' | 'projects';

export interface Release {
  tag: string;
  name: string;
  date: string;
  url: string;
}

export interface LiveProject {
  description: string | null;
  language: string | null;
  createdAt: string | null;
  pushedAt: string | null;
  stars: number;
  release: { tag: string; date: string } | null;
  releases: Release[];
}

export interface Essay {
  title: string;
  subtitle?: string | null;
  url: string;
  date: string;
  image?: string | null;
}

export interface Item {
  kind: Kind;
  group: Group;
  key: string;
  date: Date;
  title: string;
  text?: string | undefined;
  href: string;
  external: boolean;
  draft?: boolean | undefined;
  minutes?: number | undefined;
  image?: string | null | undefined;
  tone?: Tone | undefined;
  /** Earlier release tags folded into this one. */
  earlier?: Release[] | undefined;
  topics?: string[] | undefined;
}

const base = import.meta.env.BASE_URL;

export const kindLabel: Record<Kind, string> = {
  note: 'Note',
  essay: 'Essay',
  release: 'Release',
  story: 'Project',
  shipped: 'Shipped',
};

export function liveFor(repo?: string): LiveProject | undefined {
  if (!repo) return undefined;
  return (live.projects as Record<string, LiveProject | undefined>)[repo];
}

export const essays = (live.writing as Essay[]) ?? [];

const fmtDay = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  timeZone: 'UTC',
});
const fmtFull = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});
const fmtMonth = new Intl.DateTimeFormat('en-GB', {
  month: 'long',
  timeZone: 'UTC',
});

/** "15 Dec" */
export const day = (d: Date | string) => fmtDay.format(new Date(d));
/** "15 Dec 2026" */
export const fullDay = (d: Date | string) => fmtFull.format(new Date(d));
/** ISO date for <time datetime>. */
export const isoDay = (d: Date | string) =>
  new Date(d).toISOString().slice(0, 10);

/** A Substack cover, resized by Substack's image CDN. */
export const cover = (url: string, w: number) =>
  `https://substackcdn.com/image/fetch/w_${w},c_limit,f_auto,q_auto:good/${encodeURIComponent(url)}`;

/** First paragraph of a Markdown body, as plain text. */
export function firstParagraph(body: string | undefined): string {
  const para =
    (body ?? '')
      .split(/\n\s*\n/)
      .map((p) => p.trim())
      .find((p) => p && !/^(#|>|```|!\[|[-*] |\d+\. )/.test(p)) ?? '';
  return para
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[*_`]/g, '')
    .replace(/\s+/g, ' ');
}

export const href = (path: string) => withBase(path, base);
export const noteHref = (n: Note) => href(`/v6/notes/${n.id}/`);
export const projectHref = (slug: string) => href(`/v6/projects/${slug}/`);
export const itemHref = (slug: string) => href(`/v6/shop/${slug}/`);

export function noteItem(n: Note): Item {
  const story = n.data.kind === 'story' && n.data.project;
  return {
    kind: story ? 'story' : 'note',
    group: story ? 'projects' : 'notes',
    key: `note-${n.id}`,
    date: n.data.date,
    title: n.data.title,
    text: n.data.summary ?? firstParagraph(n.body),
    href: story ? projectHref(n.data.project!) : noteHref(n),
    external: false,
    draft: n.draft,
    minutes: readingMinutes(n),
    topics: n.data.topics,
    tone: story
      ? showcase.find((p) => p.slug === n.data.project)?.tone
      : undefined,
  };
}

const monthKey = (iso: string) => iso.slice(0, 7);

/** Releases of one project in the same month fold into the newest one. */
function releaseItems(): Item[] {
  const items: Item[] = [];
  for (const p of showcase) {
    const releases = liveFor(p.repo)?.releases ?? [];
    const groups = new Map<string, Release[]>();
    for (const r of releases) {
      const k = monthKey(r.date);
      groups.set(k, [...(groups.get(k) ?? []), r]);
    }
    for (const [, rs] of groups) {
      const [latest, ...earlier] = rs.sort((a, b) =>
        b.date.localeCompare(a.date),
      );
      if (!latest) continue;
      items.push({
        kind: 'release',
        group: 'projects',
        key: `rel-${p.slug}-${latest.tag}`,
        date: new Date(latest.date),
        title: `${p.name} ${latest.tag}`,
        text: p.line,
        href: projectHref(p.slug),
        external: false,
        tone: p.tone,
        earlier,
      });
    }
  }
  return items;
}

function essayItems(): Item[] {
  return essays.map((e) => ({
    kind: 'essay' as const,
    group: 'essays' as const,
    key: `essay-${e.url}`,
    date: new Date(e.date),
    title: e.title,
    text: e.subtitle ?? undefined,
    href: e.url,
    external: true,
    image: e.image,
  }));
}

/** The project a link points at: its GitHub repo or its own site. */
const projectAt = (url: string) =>
  showcase.find(
    (p) => (p.repo && url === `https://github.com/${p.repo}`) || p.url === url,
  );

/**
 * "Shipped" lines from the log that no release already covers. Essays come
 * from Substack and releases from GitHub, so those log lines are skipped.
 */
function shippedItems(): Item[] {
  const items: Item[] = [];
  log.forEach((e, i) => {
    if (e.kind !== 'Shipped' || !('href' in e)) return;
    const p = projectAt(e.href);
    const released = (liveFor(p?.repo)?.releases ?? []).some((r) =>
      r.date.startsWith(e.date),
    );
    if (released) return;
    items.push({
      kind: 'shipped',
      group: 'projects',
      key: `log-${e.date}-${i}`,
      date: new Date(e.date),
      title: e.text,
      href: p ? projectHref(p.slug) : e.href,
      external: !p,
      tone: p?.tone,
    });
  });
  return items;
}

/** Everything new, newest first. */
export async function getStream(): Promise<Item[]> {
  const notes = (await getNotes()).map(noteItem);
  return [...notes, ...essayItems(), ...releaseItems(), ...shippedItems()].sort(
    (a, b) => b.date.getTime() - a.date.getTime(),
  );
}

export interface Month {
  key: string;
  month: string;
  year: string;
  items: Item[];
}

/** Split a newest-first list into months. */
export function byMonth(items: Item[]): Month[] {
  const months: Month[] = [];
  for (const item of items) {
    const key = item.date.toISOString().slice(0, 7);
    let m = months.at(-1);
    if (!m || m.key !== key) {
      m = {
        key,
        month: fmtMonth.format(item.date),
        year: String(item.date.getUTCFullYear()),
        items: [],
      };
      months.push(m);
    }
    m.items.push(item);
  }
  return months;
}
