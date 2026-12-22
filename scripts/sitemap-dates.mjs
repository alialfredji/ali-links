import { readdirSync, readFileSync } from 'node:fs';

/**
 * The date in each note's header, by slug (the file name).
 * @param {URL} folder
 * @returns {Map<string, string>}
 */
export function noteDates(folder) {
  const dates = new Map();
  for (const file of readdirSync(folder)) {
    if (!file.endsWith('.md')) continue;
    const header = readFileSync(new URL(file, folder), 'utf8').split('---')[1];
    const date = header?.match(/^date:\s*['"]?(\d{4}-\d{2}-\d{2})/m)?.[1];
    if (date) dates.set(file.slice(0, -3), date);
  }
  return dates;
}

/**
 * Adds a last changed date to notes, and to the notes list (its newest note).
 * Other pages get none: a wrong date is worse than no date.
 * @template {{ url: string, lastmod?: string | undefined }} T
 * @param {T} item
 * @param {Map<string, string>} dates
 * @returns {T}
 */
export function withLastmod(item, dates) {
  const path = new URL(item.url).pathname.match(/\/notes\/(?:([^/]+)\/)?$/);
  if (!path) return item;
  const lastmod = path[1]
    ? dates.get(path[1])
    : [...dates.values()].sort().at(-1);
  return lastmod ? { ...item, lastmod } : item;
}
