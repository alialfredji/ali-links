import { execFileSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, cpSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';

import { createPublisher, webUrl } from '../admin/publish.mjs';

// CI runners have no git identity; the throwaway test repos need one to commit.
for (const [key, value] of Object.entries({
  GIT_AUTHOR_NAME: 'Test',
  GIT_AUTHOR_EMAIL: 'test@example.com',
  GIT_COMMITTER_NAME: 'Test',
  GIT_COMMITTER_EMAIL: 'test@example.com',
})) {
  process.env[key] ??= value;
}

const ROOT = path.resolve(import.meta.dirname, '..');
const temps: string[] = [];
const tmp = () => {
  const d = mkdtempSync(path.join(tmpdir(), 'ali-links-publish-'));
  temps.push(d);
  return d;
};
afterAll(() =>
  temps.forEach((d) => rmSync(d, { recursive: true, force: true })),
);

const git = (cwd: string, ...args: string[]) =>
  execFileSync('git', args, {
    cwd,
    encoding: 'utf8',
    env: {
      ...process.env,
      GIT_AUTHOR_NAME: 'Test',
      GIT_AUTHOR_EMAIL: 'test@example.com',
      GIT_COMMITTER_NAME: 'Test',
      GIT_COMMITTER_EMAIL: 'test@example.com',
    },
  }).trim();

const NOTE = `---
title: A test note
date: 2026-12-18
kind: note
topics: [Building]
---

I wrote this to test the publish flow.
`;

/** A throwaway bare "GitHub" and a clone that plays the admin's repo. */
function setup() {
  const base = tmp();
  const remote = path.join(base, 'remote.git');
  const work = path.join(base, 'work');
  git(base, 'init', '--bare', '-b', 'main', remote);
  git(base, 'clone', remote, work);
  git(work, 'config', 'core.hooksPath', '/dev/null');
  git(work, 'checkout', '-b', 'main');
  writeFileSync(path.join(work, '.gitignore'), 'drafts/\n');
  writeFileSync(path.join(work, 'README.md'), 'site\n');
  git(work, 'add', '.');
  git(work, 'commit', '-m', 'init');
  git(work, 'push', '-u', 'origin', 'main');
  mkdirSync(path.join(work, 'src/content/notes'), { recursive: true });
  mkdirSync(path.join(work, 'drafts/notes'), { recursive: true });
  return { base, remote, work };
}

const remoteFiles = (remote: string) =>
  git(remote, 'ls-tree', '-r', '--name-only', 'main').split('\n');

describe('publish flow', () => {
  let env: ReturnType<typeof setup>;
  beforeEach(() => {
    env = setup();
  });

  it('commits only the note and pushes it', async () => {
    const { work, remote } = env;
    writeFileSync(path.join(work, 'src/content/notes/a-test-note.md'), NOTE);
    writeFileSync(path.join(work, 'drafts/notes/secret.md'), 'private');
    // Someone else's staged change must stay out of the commit.
    writeFileSync(path.join(work, 'README.md'), 'changed\n');
    git(work, 'add', 'README.md');

    const pub = createPublisher({ repo: work, checkCmd: '' });
    const r = await pub.ship({
      files: ['src/content/notes/a-test-note.md'],
      message: 'notes: publish "A test note"',
    });
    expect(r.ok).toBe(true);
    expect(r.changed).toBe(true);
    expect(git(remote, 'log', '-1', '--format=%s', 'main')).toBe(
      'notes: publish "A test note"',
    );
    expect(
      git(remote, 'show', '--name-only', '--format=', 'main').split('\n'),
    ).toEqual(['src/content/notes/a-test-note.md']);
    expect(remoteFiles(remote)).not.toContain('drafts/notes/secret.md');
    // README is not committed and not lost (autostash may unstage it).
    expect(git(work, 'status', '--porcelain', 'README.md')).toMatch(/README/);
    expect(git(work, 'show', 'HEAD:README.md')).toBe('site');
  });

  it('rebases onto a newer main before pushing', async () => {
    const { base, work, remote } = env;
    const other = path.join(base, 'other');
    git(base, 'clone', remote, other);
    writeFileSync(path.join(other, 'other.txt'), 'x');
    git(other, 'add', '.');
    git(other, 'commit', '-m', 'someone else');
    git(other, 'push', 'origin', 'main');

    writeFileSync(path.join(work, 'src/content/notes/a-test-note.md'), NOTE);
    const pub = createPublisher({ repo: work, checkCmd: '' });
    await pub.ship({
      files: ['src/content/notes/a-test-note.md'],
      message: 'notes: publish',
    });
    const log = git(remote, 'log', '--format=%s', 'main').split('\n');
    expect(log.slice(0, 2)).toEqual(['notes: publish', 'someone else']);
  });

  it('ships a removed note (unpublish)', async () => {
    const { work, remote } = env;
    const file = 'src/content/notes/a-test-note.md';
    writeFileSync(path.join(work, file), NOTE);
    const pub = createPublisher({ repo: work, checkCmd: '' });
    await pub.ship({ files: [file], message: 'publish' });
    rmSync(path.join(work, file));
    await pub.ship({ files: [file], message: 'unpublish' });
    expect(remoteFiles(remote)).not.toContain(file);
  });

  it('refuses drafts, .env and anything outside the allowed files', async () => {
    const pub = createPublisher({ repo: env.work, checkCmd: '' });
    for (const f of [
      'drafts/notes/secret.md',
      '.env',
      'README.md',
      '../x.md',
      'src/content/notes/../../README.md',
    ])
      await expect(
        pub.ship({ files: [f], message: 'x' }),
      ).rejects.toMatchObject({ stage: 'input' });
  });

  it('refuses to push from another branch', async () => {
    git(env.work, 'checkout', '-b', 'feature');
    writeFileSync(path.join(env.work, 'src/content/notes/a.md'), NOTE);
    const pub = createPublisher({ repo: env.work, checkCmd: '' });
    await expect(
      pub.ship({ files: ['src/content/notes/a.md'], message: 'x' }),
    ).rejects.toMatchObject({ stage: 'branch' });
  });

  it('commits nothing when the checks fail', async () => {
    const { work, remote } = env;
    writeFileSync(path.join(work, 'src/content/notes/a.md'), NOTE);
    const pub = createPublisher({ repo: work, checkCmd: 'false' });
    await expect(
      pub.ship({ files: ['src/content/notes/a.md'], message: 'x' }),
    ).rejects.toMatchObject({ stage: 'checks' });
    expect(git(remote, 'log', '--format=%s', 'main')).toBe('init');
    expect(git(work, 'log', '--format=%s')).toBe('init');
  });

  it('pushes to a configurable branch', async () => {
    const { work, remote } = env;
    git(work, 'checkout', '-b', 'site-preview');
    git(work, 'push', '-u', 'origin', 'site-preview');
    writeFileSync(path.join(work, 'src/content/notes/a.md'), NOTE);
    const pub = createPublisher({
      repo: work,
      branch: 'site-preview',
      checkCmd: '',
    });
    await pub.ship({ files: ['src/content/notes/a.md'], message: 'preview' });
    expect(git(remote, 'log', '-1', '--format=%s', 'site-preview')).toBe(
      'preview',
    );
    expect(git(remote, 'log', '-1', '--format=%s', 'main')).toBe('init');
  });
});

describe('webUrl', () => {
  it('turns GitHub remotes into commit link bases', () => {
    expect(webUrl('git@github.com:alialfredji/ali-links.git')).toBe(
      'https://github.com/alialfredji/ali-links',
    );
    expect(webUrl('https://github.com/alialfredji/ali-links')).toBe(
      'https://github.com/alialfredji/ali-links',
    );
    expect(webUrl('/tmp/remote.git')).toBeNull();
  });
});

describe('pre-commit hook', () => {
  it('blocks a draft, a private rules file, an .env and a note with sources', () => {
    const repo = tmp();
    git(repo, 'init', '-b', 'main');
    cpSync(path.join(ROOT, '.githooks'), path.join(repo, '.githooks'), {
      recursive: true,
    });
    mkdirSync(path.join(repo, 'scripts'));
    for (const f of ['guard-commit.mjs', 'lint-note.mjs'])
      cpSync(path.join(ROOT, 'scripts', f), path.join(repo, 'scripts', f));
    git(repo, 'config', 'core.hooksPath', '.githooks');
    git(repo, 'add', '.');
    git(repo, 'commit', '-m', 'hooks');

    const blocked = (file: string, text: string) => {
      mkdirSync(path.dirname(path.join(repo, file)), { recursive: true });
      writeFileSync(path.join(repo, file), text);
      git(repo, 'add', '-f', file);
      let failed = false;
      try {
        git(repo, 'commit', '-m', 'try');
      } catch {
        failed = true;
      }
      git(repo, 'reset', '-q');
      rmSync(path.join(repo, file));
      return failed;
    };

    expect(blocked('drafts/notes/fake.md', 'a draft')).toBe(true);
    expect(blocked('PRIVATE-RULES.md', 'rules')).toBe(true);
    expect(blocked('.env', 'KEY=1')).toBe(true);
    expect(
      blocked(
        'src/content/notes/x.md',
        '---\ntitle: x\nsources:\n  - type: voice note\n---\nhi\n',
      ),
    ).toBe(true);
    expect(blocked('src/content/notes/ok.md', NOTE)).toBe(false);
  });

  it('formats the files before the commit', async () => {
    const { base, work } = setup();
    const fmt = path.join(base, 'fmt.mjs');
    writeFileSync(
      fmt,
      "import fs from 'node:fs';for (const f of process.argv.slice(2)) fs.writeFileSync(f, fs.readFileSync(f, 'utf8').trimEnd() + '\\n');",
    );
    const file = 'src/content/notes/a.md';
    writeFileSync(path.join(work, file), `${NOTE}\n\n\n`);
    const pub = createPublisher({
      repo: work,
      checkCmd: '',
      formatCmd: `node ${fmt}`,
    });
    await pub.ship({ files: [file], message: 'publish' });
    expect(git(work, 'show', `HEAD:${file}`)).toBe(NOTE.trim());
    expect(git(work, 'status', '--porcelain')).toBe('');
  });
});
