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

export const fullDate = (iso: string) => full.format(new Date(iso));
export const shortDate = (iso: string) => short.format(new Date(iso));

/** Splits "First sentence. The rest." into its lead sentence and the rest. */
export function leadAndRest(text: string): [string, string] {
  const cut = text.indexOf('. ');
  if (cut === -1) return [text, ''];
  return [text.slice(0, cut + 1), text.slice(cut + 2)];
}
