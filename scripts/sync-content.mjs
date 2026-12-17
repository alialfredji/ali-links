// Pulls live data for the site into src/data/live.json:
// - for every project in src/data/showcase.ts (and any public repo with the
//   GitHub topic `showcase`): last update, stars, latest release
// - the newest Modern Builder essays from the Substack RSS feed
// Run: `pnpm sync`. The nightly build runs it too, so the site stays current
// without edits. If a source is down, the last good data is kept.
import { readFile, writeFile } from 'node:fs/promises';
import { showcase } from '../src/data/showcase.ts';

const OWNER = 'alialfredji';
const FEED = 'https://alialf.substack.com/feed';
const OUT = new URL('../src/data/live.json', import.meta.url);
const token = process.env.GITHUB_TOKEN;

const previous = JSON.parse(await readFile(OUT, 'utf8').catch(() => '{}'));

async function gh(path) {
  const res = await fetch(`https://api.github.com/${path}`, {
    headers: {
      accept: 'application/vnd.github+json',
      'user-agent': 'ali-links-sync',
      ...(token ? { authorization: `Bearer ${token}` } : {}),
    },
  });
  return res.ok ? res.json() : null;
}

async function repoInfo(full) {
  const repo = await gh(`repos/${full}`);
  if (!repo) return previous.projects?.[full] ?? null;
  const release = await gh(`repos/${full}/releases/latest`);
  return {
    name: repo.name,
    description: repo.description,
    homepage: repo.homepage || null,
    pushedAt: repo.pushed_at,
    stars: repo.stargazers_count,
    release: release
      ? { tag: release.tag_name, date: release.published_at }
      : null,
  };
}

const picked = showcase.filter((p) => p.repo).map((p) => p.repo);
const topic = await gh(
  `search/repositories?q=user:${OWNER}+topic:showcase&sort=updated`,
);
const extra = (topic?.items ?? [])
  .map((r) => r.full_name)
  .filter((full) => !picked.includes(full));

const projects = {};
for (const full of [...picked, ...extra]) {
  const info = await repoInfo(full);
  if (info) projects[full] = info;
}

function tag(xml, name) {
  const m = xml.match(
    new RegExp(`<${name}>(?:<!\\[CDATA\\[)?([\\s\\S]*?)(?:\\]\\]>)?</${name}>`),
  );
  return m ? decode(m[1].trim()) : '';
}

function decode(text) {
  return text
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([\da-f]+);/gi, (_, n) =>
      String.fromCodePoint(parseInt(n, 16)),
    )
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
}

let writing = previous.writing ?? [];
try {
  const res = await fetch(FEED, {
    headers: { 'user-agent': 'ali-links-sync' },
  });
  if (res.ok) {
    const xml = await res.text();
    const items = xml.split('<item>').slice(1);
    writing = items.map((item) => ({
      title: tag(item, 'title'),
      subtitle: tag(item, 'description'),
      url: tag(item, 'link'),
      date: new Date(tag(item, 'pubDate')).toISOString(),
    }));
  }
} catch {
  // keep the last good list
}

const out = {
  syncedAt: new Date().toISOString(),
  projects,
  extra,
  writing,
};
await writeFile(OUT, `${JSON.stringify(out, null, 2)}\n`);
console.log(
  `synced ${Object.keys(projects).length} projects, ${writing.length} essays`,
);
