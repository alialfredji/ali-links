/**
 * Every project the site shows: the hand-written rows in `showcase.ts` first,
 * then any public repo tagged `showcase` on GitHub that has no row yet
 * (`pnpm sync` and the nightly build list them in `live.json` under `extra`).
 *
 * A hand-written row always wins. To give a tagged repo better words, add a
 * row for it in `showcase.ts` (see the site-projects skill).
 */
import live from './live.json';
import { showcase, type ProjectKind, type ShowcaseProject } from './showcase';

export interface LiveRepo {
  name: string;
  description: string | null;
  homepage: string | null;
  language: string | null;
  topics: string[];
}

export interface LiveData {
  projects: Record<string, LiveRepo>;
  extra?: string[];
}

const TONES: ShowcaseProject['tone'][] = [
  'sand',
  'sage',
  'sky',
  'blush',
  'lilac',
];

/** Best guess at what kind of thing a repo is, from its topics and language. */
export function kindOf(repo: LiveRepo): ProjectKind {
  const t = new Set(repo.topics.map((x) => x.toLowerCase()));
  if (t.has('raycast') || t.has('raycast-extension'))
    return 'Raycast extension';
  if (t.has('macos') || t.has('mac-app') || repo.language === 'Swift')
    return 'Mac app';
  if (t.has('cli')) return 'CLI';
  if (t.has('mcp') || t.has('plugin') || t.has('claude-code-plugin'))
    return 'Plugin';
  if (t.has('library') || t.has('sdk')) return 'Library';
  if (repo.homepage) return 'Web';
  return 'Kit';
}

const slugOf = (full: string) =>
  (full.split('/').pop() ?? full).toLowerCase().replace(/[^a-z0-9-]+/g, '-');

/** Hand-written rows, then tagged repos that are not in them yet. */
export function withTopicProjects(
  rows: readonly ShowcaseProject[],
  data: LiveData,
): ShowcaseProject[] {
  const repos = new Set(rows.map((p) => p.repo?.toLowerCase()).filter(Boolean));
  const slugs = new Set(rows.map((p) => p.slug));
  const out = [...rows];
  for (const full of data.extra ?? []) {
    const info = data.projects[full];
    const slug = slugOf(full);
    if (!info || repos.has(full.toLowerCase()) || slugs.has(slug)) continue;
    slugs.add(slug);
    out.push({
      slug,
      name: info.name,
      kind: kindOf(info),
      line:
        info.description?.trim() ||
        `${info.name}, one of my open source projects.`,
      repo: full,
      ...(info.homepage ? { url: info.homepage } : {}),
      tone: TONES[out.length % TONES.length] ?? 'sand',
    });
  }
  return out;
}

export const projects: readonly ShowcaseProject[] = withTopicProjects(
  showcase,
  live as unknown as LiveData,
);
