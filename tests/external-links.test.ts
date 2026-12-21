import { describe, expect, it } from 'vitest';
import { openExternalInNewTab } from '../src/lib/external-links';

const run = (html: string) => openExternalInNewTab(html, ['ali.alfredji.com']);

describe('openExternalInNewTab', () => {
  it('opens other sites in a new tab, once', () => {
    const out = run('<a class="x" href="https://github.com/a">A</a>');
    expect(out).toContain('target="_blank"');
    expect(out).toContain('rel="noopener noreferrer"');
    expect(run(out)).toBe(out);
  });
  it('leaves own pages, email links and other tags alone', () => {
    for (const html of [
      '<a href="/notes/">Notes</a>',
      '<a href="#top">Top</a>',
      '<a href="https://ali.alfredji.com/about/">About</a>',
      '<a href="mailto:me@example.com">Email</a>',
      '<article data-u="https://github.com">x</article>',
    ])
      expect(run(html)).toBe(html);
  });
});
