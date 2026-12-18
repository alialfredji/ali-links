// Pulls live data for the site into src/data/live.json:
// - for every project in src/data/showcase.ts (and any public repo with the
//   GitHub topic `showcase`): description, start date, last update, stars and
//   the latest releases (they become the project's build log)
// - the Modern Builder essays from the Substack RSS feed. The feed only lists
//   the newest 20, so older essays are kept from the previous run.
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
  const list = (await gh(`repos/${full}/releases?per_page=10`)) ?? [];
  const releases = list
    .filter((r) => !r.draft && !r.prerelease)
    .map((r) => ({
      tag: r.tag_name,
      name: r.name || r.tag_name,
      date: r.published_at,
      url: r.html_url,
    }));
  return {
    name: repo.name,
    description: repo.description,
    homepage: repo.homepage || null,
    language: repo.language,
    topics: repo.topics ?? [],
    createdAt: repo.created_at,
    pushedAt: repo.pushed_at,
    stars: repo.stargazers_count,
    release: releases[0]
      ? { tag: releases[0].tag, date: releases[0].date }
      : null,
    releases,
  };
}

const picked = showcase.filter((p) => p.repo).map((p) => p.repo);
const topic = await gh(
  `search/repositories?q=user:${OWNER}+topic:showcase&sort=updated`,
);
// Public, non-fork repos only: a local token can see private repos too.
// If GitHub is down, keep the last good list.
const extra = topic
  ? topic.items
      .filter((r) => !r.private && !r.fork && !r.archived)
      .map((r) => r.full_name)
      .filter((full) => !picked.includes(full))
  : (previous.extra ?? []);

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
    const fresh = items.map((item) => ({
      title: tag(item, 'title'),
      subtitle: tag(item, 'description'),
      url: tag(item, 'link'),
      date: new Date(tag(item, 'pubDate')).toISOString(),
      image: item.match(/<enclosure url="([^"]+)"/)?.[1] ?? null,
    }));
    const seen = new Set(fresh.map((e) => e.url));
    writing = [...fresh, ...writing.filter((e) => !seen.has(e.url))].sort(
      (a, b) => b.date.localeCompare(a.date),
    );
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
