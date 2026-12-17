/** Dates the way Ali reads them: "16 Dec 2026" and "16 Dec". */
const zone = 'Europe/Stockholm';
const full = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: zone,
});
const short = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  timeZone: zone,
});

type When = string | Date;
const asDate = (when: When) => (when instanceof Date ? when : new Date(when));

export const fullDate = (when: When) => full.format(asDate(when));
export const shortDate = (when: When) => short.format(asDate(when));
export const isoDate = (when: When) => asDate(when).toISOString().slice(0, 10);

/** Splits "First sentence. The rest." into its lead sentence and the rest. */
export function leadAndRest(text: string): [string, string] {
  const cut = text.indexOf('. ');
  if (cut === -1) return [text, ''];
  return [text.slice(0, cut + 1), text.slice(cut + 2)];
}

/** Substack cover URLs end in "_2400x1260.png"; read the size from there. */
export function coverSize(url: string): { width: number; height: number } {
  const match = /_(\d+)x(\d+)\.\w+$/.exec(url);
  if (!match) return { width: 1200, height: 630 };
  return { width: Number(match[1]), height: Number(match[2]) };
}
