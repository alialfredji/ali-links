/**
 * Links that leave the site open in a new tab. Works on the finished HTML, so
 * it also covers links written in notes. mailto: links are left alone.
 */
export function openExternalInNewTab(html: string, ownHosts: string[]) {
  return html.replace(/<a\s[^>]*>/gi, (tag) => {
    const href = tag.match(/\shref=["']?(https?:\/\/[^"'\s>]+)/i)?.[1];
    if (!href || !URL.canParse(href)) return tag;
    if (ownHosts.includes(new URL(href).hostname)) return tag;
    const clean = tag.replace(
      /\s(?:target|rel)=(?:"[^"]*"|'[^']*'|[^\s>]+)/gi,
      '',
    );
    return clean.replace(
      /^<a/i,
      '<a target="_blank" rel="noopener noreferrer"',
    );
  });
}
