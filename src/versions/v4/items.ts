/**
 * Build-time data for the Desk version: every row the palette can show, the
 * app tiles, and what each tile or row puts in the sheet. All words come from
 * content.ts, profile.ts and live.json.
 */
import {
  siBuffer,
  siClaude,
  siCloudflare,
  siGithub,
  siGooglechrome,
  siObsidian,
  siRaycast,
  siSubstack,
  siTailscale,
  siTldraw,
  siTodoist,
  siWarp,
} from 'simple-icons';
import { profile } from '../../config/profile';
import { withBase } from '../../lib/paths';
import {
  howIWork,
  intro,
  links,
  live,
  newsletter,
  notes,
  showcase,
  uses,
  ventures,
  work,
} from '../content';

const base = import.meta.env.BASE_URL;

export const paths = {
  home: withBase('/v4/', base),
  uses: withBase('/v4/uses/', base),
  howIWork: withBase('/v4/how-i-work/', base),
};

/** Headings given in the version brief. */
export const headings = {
  uses: { lead: 'My desk.', rest: 'The tools I use every day.' },
  howIWork: { lead: 'How I work.', rest: 'From voice note to shipped.' },
};

/* ---------- dates ---------- */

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
export const shortDate = (iso: string) => dayMonth.format(new Date(iso));
export const longDate = (iso: string) => dayMonthYear.format(new Date(iso));

export const slugify = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

/* ---------- sheet ---------- */

export interface SheetData {
  title: string;
  paras: string[];
  meta?: string;
  href?: string;
  cta?: string;
  glyph?: string;
  initial?: string;
  own?: boolean;
}

/* ---------- app tiles ---------- */

const glyphs: Record<string, string> = {
  Warp: siWarp.path,
  'Claude Code': siClaude.path,
  Raycast: siRaycast.path,
  Obsidian: siObsidian.path,
  Chrome: siGooglechrome.path,
  GitHub: siGithub.path,
  Cloudflare: siCloudflare.path,
  Tailscale: siTailscale.path,
  Substack: siSubstack.path,
  Todoist: siTodoist.path,
  tldraw: siTldraw.path,
  Buffer: siBuffer.path,
};

interface LiveProject {
  release: { tag: string; date: string } | null;
}
const liveProjects = live.projects as Record<string, LiveProject | undefined>;

const projectHref = (project: (typeof showcase)[number]) =>
  project.url ?? (project.repo ? `https://github.com/${project.repo}` : '');

const releaseFact = (repo: string | undefined) => {
  const release = repo ? liveProjects[repo]?.release : null;
  return release ? `${release.tag}, ${shortDate(release.date)}` : undefined;
};

const initials = (name: string) =>
  name
    .split(' ')
    .slice(0, 2)
    .map((word) => word.charAt(0))
    .join('');

/** Every sheet, by key. Rendered once as JSON; tiles and rows point at a key. */
export const sheets: Record<string, SheetData> = {};

export interface Tile {
  name: string;
  role: string;
  glyph?: string;
  initial: string;
  own: boolean;
  /** Key into `sheets`. */
  sheet: string;
}

function toTile(item: { name: string; role: string }): Tile {
  const project = showcase.find(
    (entry) => entry.name.toLowerCase() === item.name.toLowerCase(),
  );
  const glyph = glyphs[item.name];
  const initial = initials(item.name);
  const fact = releaseFact(project?.repo);
  const href = project ? projectHref(project) : '';
  const key = `tool-${slugify(item.name)}`;
  sheets[key] = {
    title: item.name,
    paras: [item.role],
    initial,
    own: Boolean(project),
    ...(glyph ? { glyph } : {}),
    ...(fact ? { meta: fact } : {}),
    ...(href ? { href, cta: 'View project' } : {}),
  };
  return {
    name: item.name,
    role: item.role,
    initial,
    own: Boolean(project),
    sheet: key,
    ...(glyph ? { glyph } : {}),
  };
}

export const tileGroups = uses.map((group) => ({
  group: group.group,
  tiles: group.items.map(toTile),
}));

const dockGroups = ['Every day', 'Made by me, used daily'];
export const dockTiles = tileGroups
  .filter((group) => dockGroups.includes(group.group))
  .flatMap((group) => group.tiles);

/* ---------- palette rows ---------- */

export type IconName =
  | 'box'
  | 'briefcase'
  | 'pen'
  | 'note'
  | 'app'
  | 'grid'
  | 'mic'
  | 'home'
  | 'turn'
  | 'calendar'
  | 'rss'
  | 'mail'
  | 'at';

export const groupNames = [
  'Projects',
  'Essays',
  'Tools',
  'Pages',
  'Links',
] as const;
export type GroupName = (typeof groupNames)[number];

export interface Row {
  id: string;
  icon: IconName;
  title: string;
  sub: string;
  tag: string;
  /** Extra words to match on that the row does not show. */
  more?: string;
  href?: string;
  external?: boolean;
  /** Key into `sheets`: the row opens a sheet instead of a link. */
  sheet?: string;
}

const newestEssay = live.writing[0];
const lidrun = showcase.find((project) => project.slug === 'lidrun');
const [callTitle = '', callRest = ''] = work.call.split(/\.\s+(.*)/s);
const emailAddress = links.email.replace('mailto:', '');
const bare = (url: string) => url.replace(/^https?:\/\/(www\.)?/, '');

const projectRow = (project: (typeof showcase)[number]): Row => ({
  id: `project-${project.slug}`,
  icon: 'box',
  title: project.name,
  sub: project.line,
  tag: project.kind,
  more: [project.why, releaseFact(project.repo)].filter(Boolean).join(' '),
  href: projectHref(project),
  external: true,
});

const linkRows: Row[] = [
  {
    id: 'link-studio',
    icon: 'briefcase',
    title: 'Work with me at ZAYL',
    sub: work.line,
    tag: 'Link',
    more: `${work.what} ${work.who}`,
    href: links.studio,
    external: true,
  },
  {
    id: 'link-call',
    icon: 'calendar',
    title: callTitle,
    sub: callRest,
    tag: 'Link',
    href: links.call,
    external: true,
  },
  {
    id: 'link-subscribe',
    icon: 'rss',
    title: `Subscribe to ${newsletter.name}`,
    sub: newsletter.pitch,
    tag: 'Link',
    more: 'newsletter',
    href: links.subscribe,
    external: true,
  },
  {
    id: 'link-email',
    icon: 'mail',
    title: 'Email me',
    sub: emailAddress,
    tag: 'Link',
    more: 'contact',
    href: links.email,
  },
];

const pageRows: Row[] = [
  {
    id: 'page-uses',
    icon: 'grid',
    title: 'My desk',
    sub: headings.uses.rest,
    tag: 'Page',
    more: 'uses setup',
    href: paths.uses,
  },
  {
    id: 'page-how-i-work',
    icon: 'mic',
    title: 'How I work',
    sub: headings.howIWork.rest,
    tag: 'Page',
    href: paths.howIWork,
  },
];

const byId = (rows: Row[], id: string) => rows.find((row) => row.id === id);

/** Shown before anyone types. */
export const suggested: Row[] = [
  byId(linkRows, 'link-studio'),
  byId(linkRows, 'link-call'),
  byId(linkRows, 'link-subscribe'),
  newestEssay && {
    id: 'essay-newest',
    icon: 'pen' as const,
    title: newestEssay.title,
    sub: newestEssay.subtitle,
    tag: 'Essay',
    href: newestEssay.url,
    external: true,
  },
  lidrun && projectRow(lidrun),
  byId(pageRows, 'page-uses'),
  byId(pageRows, 'page-how-i-work'),
  byId(linkRows, 'link-email'),
]
  .filter((row): row is Row => Boolean(row))
  .map((row) => ({ ...row, id: `suggested-${row.id}` }));

const ownNames = new Set(showcase.map((project) => project.name.toLowerCase()));

export const groups: Record<GroupName, Row[]> = {
  Projects: [
    ...showcase.map(projectRow),
    ...ventures.map((venture): Row => ({
      id: `venture-${slugify(venture.name)}`,
      icon: 'briefcase',
      title: venture.name,
      sub: `${venture.role}, ${venture.years}`,
      tag: venture.name === newsletter.name ? 'Newsletter' : 'Company',
      more: venture.line,
      ...(venture.url ? { href: venture.url, external: true } : {}),
    })),
  ],
  Essays: [
    ...live.writing.map((essay): Row => ({
      id: `essay-${slugify(essay.title)}`,
      icon: 'pen',
      title: essay.title,
      sub: essay.subtitle,
      tag: shortDate(essay.date),
      href: essay.url,
      external: true,
    })),
    ...notes.map((note): Row => {
      const href = 'href' in note ? note.href : undefined;
      const key = `note-${note.slug}`;
      sheets[key] = {
        title: note.title,
        paras: [...note.body],
        meta: longDate(note.date),
        ...(href ? { href, cta: 'View project' } : {}),
      };
      return {
        id: `note-${note.slug}`,
        icon: 'note',
        title: note.title,
        sub: note.body[0] ?? '',
        tag: 'Note',
        sheet: key,
      };
    }),
  ],
  // The four tools Ali made himself already sit under Projects.
  Tools: tileGroups
    .flatMap((group) => group.tiles)
    .filter((tile) => !ownNames.has(tile.name.toLowerCase()))
    .map((tile): Row => ({
      id: `tool-${slugify(tile.name)}`,
      icon: 'app',
      title: tile.name,
      sub: tile.role,
      tag: 'Tool',
      sheet: tile.sheet,
    })),
  Pages: [
    {
      id: 'page-home',
      icon: 'home',
      title: 'Home',
      sub: intro.v4.headline,
      tag: 'Page',
      href: paths.home,
    },
    ...pageRows,
    ...howIWork.map((item): Row => ({
      id: `how-${slugify(item.title)}`,
      icon: 'turn',
      title: item.title,
      sub: 'How I work',
      tag: 'Page',
      more: item.body,
      href: `${paths.howIWork}#${slugify(item.title)}`,
    })),
  ],
  Links: [
    ...linkRows,
    ...profile.socials.map((social): Row => ({
      id: `social-${social.id}`,
      icon: 'at',
      title: social.label,
      sub: bare(social.href),
      tag: 'Social',
      href: social.href,
      external: true,
    })),
  ],
};

/** What the browser script searches. Rows themselves are rendered at build time. */
export const searchIndex = groupNames.flatMap((group) =>
  groups[group].map((row) => ({
    id: row.id,
    t: row.title,
    s: [row.sub, row.tag, row.more ?? ''].join(' '),
  })),
);
