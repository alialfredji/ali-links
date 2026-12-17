/** Live GitHub facts for the showcase, in the shapes the v3 pages need. */
import type { ShowcaseProject } from '../../data/showcase';
import { live, showcase } from '../content';
import { fullDate, shortDate } from './format';

export interface Release {
  tag: string;
  name: string;
  date: string;
  url: string;
}

export interface LiveProject {
  description: string | null;
  language: string | null;
  createdAt: string;
  pushedAt: string;
  stars: number;
  release: { tag: string; date: string } | null;
  releases?: Release[];
}

const liveProjects = live.projects as Record<string, LiveProject | undefined>;

export const liveFor = (project: ShowcaseProject) =>
  project.repo ? liveProjects[project.repo] : undefined;

/** "v0.4.2, 15 Dec", or the last update when there is no release yet. */
export function latestFact(project: ShowcaseProject): string | undefined {
  const data = liveFor(project);
  if (!data) return undefined;
  if (data.release)
    return `${data.release.tag}, ${shortDate(data.release.date)}`;
  return `Updated ${shortDate(data.pushedAt)}`;
}

/** Facts for the side column of a project page, only the ones that exist. */
export function factsFor(project: ShowcaseProject) {
  const data = liveFor(project);
  const facts: { label: string; value: string }[] = [];
  if (!data) return facts;
  if (data.release)
    facts.push({
      label: 'Latest release',
      value: `${data.release.tag}, ${fullDate(data.release.date)}`,
    });
  facts.push({ label: 'Started', value: fullDate(data.createdAt) });
  facts.push({ label: 'Last update', value: fullDate(data.pushedAt) });
  if (data.language) facts.push({ label: 'Language', value: data.language });
  if (data.stars > 0) facts.push({ label: 'Stars', value: String(data.stars) });
  return facts;
}

export { showcase };
