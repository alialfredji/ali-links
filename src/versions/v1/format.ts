import { live } from '../content';

const syncedYear = new Date(live.syncedAt).getUTCFullYear();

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

/** "15 Dec", or "15 Dec 2025" when the year is not the current one. */
export function formatDay(iso: string): string {
  const date = new Date(iso);
  return date.getUTCFullYear() === syncedYear
    ? dayMonth.format(date)
    : dayMonthYear.format(date);
}

interface LiveProject {
  pushedAt: string | null;
  stars: number;
  release: { tag: string; date: string } | null;
}

/** Live facts for a repo: latest release, or last update, plus stars above 0. */
export function projectFacts(repo: string | undefined): string[] {
  if (!repo) return [];
  const data = (live.projects as Record<string, LiveProject | undefined>)[repo];
  if (!data) return [];
  const facts: string[] = [];
  if (data.release) {
    facts.push(`${data.release.tag}, ${formatDay(data.release.date)}`);
  } else if (data.pushedAt) {
    facts.push(`Updated ${formatDay(data.pushedAt)}`);
  }
  if (data.stars > 0) {
    facts.push(`${data.stars} ${data.stars === 1 ? 'star' : 'stars'}`);
  }
  return facts;
}
