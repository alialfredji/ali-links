#!/usr/bin/env node
/**
 * Finds public repos of alialfredji that the site doesn't show yet, and keeps
 * one GitHub issue, "New repos to consider", up to date with the list.
 *
 * - New = made in the last NEW_REPOS_DAYS days (default 60; 0 = all).
 * - Shown = a row in src/data/showcase.ts, or tagged `showcase` (live.json).
 * - Skipped for good = listed in src/data/projects-skip.json.
 * - One issue only: found by its title and label, then its body is replaced.
 *   No new repos: the issue is closed. New ones later: it is reopened.
 *
 * Env: GITHUB_TOKEN (needs issues: write on this repo), GITHUB_REPOSITORY
 * (owner/repo, set by Actions). Without a token it only prints the list.
 *
 *   node scripts/new-repos.mjs [--dry-run]
 */
import { readFile } from 'node:fs/promises';
import { showcase } from '../src/data/showcase.ts';

const OWNER = 'alialfredji';
const TITLE = 'New repos to consider';
const LABEL = 'new-repos';
const token = process.env.GITHUB_TOKEN;
const site = process.env.GITHUB_REPOSITORY || `${OWNER}/ali-links`;
const dry = process.argv.includes('--dry-run') || !token;

async function gh(path, { method = 'GET', body } = {}) {
  const res = await fetch(`https://api.github.com/${path}`, {
    method,
    headers: {
      accept: 'application/vnd.github+json',
      'user-agent': 'ali-links-new-repos',
      ...(token ? { authorization: `Bearer ${token}` } : {}),
      ...(body ? { 'content-type': 'application/json' } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok)
    throw new Error(`${method} ${path}: ${res.status} ${await res.text()}`);
  return res.status === 204 ? null : res.json();
}

/** Repos that need a look: public, own, not forks or archived, not shown. */
export function toConsider(repos, shown, skip, siteRepo, since = 0) {
  const known = new Set(
    [...shown, ...skip, siteRepo].map((r) => r.toLowerCase()),
  );
  return (
    repos
      .filter((r) => !r.private && !r.fork && !r.archived)
      .filter((r) => !known.has(r.full_name.toLowerCase()))
      // Profile README, Pages site and Homebrew tap are never projects.
      .filter((r) => !/^(homebrew-|[^/]+\.github\.io$)/i.test(r.name ?? ''))
      .filter(
        (r) =>
          !r.owner || r.name?.toLowerCase() !== r.owner.login?.toLowerCase(),
      )
      .filter((r) => !since || Date.parse(r.created_at) >= since)
      .sort((a, b) => b.pushed_at.localeCompare(a.pushed_at))
  );
}

export function issueBody(list, days = 60) {
  const rows = list.map(
    (r) =>
      `- [${r.full_name}](${r.html_url})${r.description ? `: ${r.description.replace(/\n/g, ' ')}` : ''} (last push ${r.pushed_at.slice(0, 10)})`,
  );
  return [
    `New public repos (made in the last ${days} days) that are not on the site yet. The nightly build updates this list.`,
    '',
    ...rows,
    '',
    'For each one, pick one:',
    '- Show it: add the topic `showcase` to the repo on GitHub, or ask Claude to "add <repo> to my site" (the site-projects skill writes the row).',
    '- Never show it: add `"owner/name"` to `src/data/projects-skip.json`.',
  ].join('\n');
}

async function main() {
  const repos = [];
  for (let page = 1; page < 10; page++) {
    const batch = await gh(
      `users/${OWNER}/repos?type=owner&per_page=100&page=${page}`,
    );
    repos.push(...batch);
    if (batch.length < 100) break;
  }
  const live = JSON.parse(
    await readFile(new URL('../src/data/live.json', import.meta.url), 'utf8'),
  );
  const skip = JSON.parse(
    await readFile(
      new URL('../src/data/projects-skip.json', import.meta.url),
      'utf8',
    ).catch(() => '[]'),
  );
  const shown = [
    ...showcase.map((p) => p.repo).filter(Boolean),
    ...(live.extra ?? []),
  ];
  // "New" = made in the last DAYS days (default 60), so old repos don't flood it.
  const days = Number(process.env.NEW_REPOS_DAYS || 60);
  const since = days > 0 ? Date.now() - days * 86_400_000 : 0;
  const list = toConsider(repos, shown, skip, site, since);
  console.log(`new repos to consider: ${list.length}`);
  for (const r of list) console.log(`  ${r.full_name}`);
  if (dry) return;

  const open = await gh(
    `repos/${site}/issues?state=all&labels=${LABEL}&per_page=20`,
  ).catch(() => []);
  const issue = open.find((i) => i.title === TITLE && !i.pull_request);
  const body = issueBody(list, days);
  if (!list.length) {
    if (issue && issue.state === 'open') {
      await gh(`repos/${site}/issues/${issue.number}`, {
        method: 'PATCH',
        body: { body, state: 'closed', state_reason: 'completed' },
      });
      console.log(`closed #${issue.number}`);
    }
    return;
  }
  if (issue) {
    if (issue.body === body && issue.state === 'open') return;
    await gh(`repos/${site}/issues/${issue.number}`, {
      method: 'PATCH',
      body: { body, state: 'open' },
    });
    console.log(`updated #${issue.number}`);
  } else {
    const made = await gh(`repos/${site}/issues`, {
      method: 'POST',
      body: { title: TITLE, body, labels: [LABEL] },
    });
    console.log(`opened #${made.number}`);
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch((e) => {
    // Never fail the site build over this.
    console.error(`new-repos: ${e.message}`);
  });
}
