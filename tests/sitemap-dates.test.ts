import { describe, expect, it } from 'vitest';
import { noteDates, withLastmod } from '../scripts/sitemap-dates.mjs';

const dates = new Map([
  ['old', '2026-10-14'],
  ['new', '2026-12-10'],
]);
const at = (path: string) =>
  withLastmod({ url: `https://example.com${path}` }, dates);

describe('sitemap dates', () => {
  it('dates a note and gives the list its newest note', () => {
    expect(at('/notes/old/')).toHaveProperty('lastmod', '2026-10-14');
    expect(at('/notes/')).toHaveProperty('lastmod', '2026-12-10');
  });

  it('leaves pages without a known date alone', () => {
    expect(at('/')).not.toHaveProperty('lastmod');
    expect(at('/projects/old/')).not.toHaveProperty('lastmod');
    expect(at('/notes/unknown/')).not.toHaveProperty('lastmod');
  });

  it('reads a date from every published note', () => {
    const real = noteDates(new URL('../src/content/notes/', import.meta.url));
    expect(real.size).toBeGreaterThan(0);
  });
});
