import crypto from 'node:crypto';
import { describe, expect, it } from 'vitest';

// @ts-expect-error plain JS module
import { scanValues, applyChanges } from '../admin/site-text.mjs';
// @ts-expect-error plain JS module
import { createAccessCheck } from '../admin/access.mjs';
// @ts-expect-error plain JS module
import { lintNote } from '../scripts/lint-note.mjs';
// @ts-expect-error plain JS module
import { checkFile } from '../scripts/guard-commit.mjs';
// @ts-expect-error plain JS module
import { toConsider } from '../scripts/new-repos.mjs';
import { withTopicProjects, kindOf } from '../src/data/projects';
import type { ShowcaseProject } from '../src/data/showcase';

const SRC = `import x from './x';
export interface Flags { shop: boolean; mode: 'a' | 'b' }
export type Kind = 'one' | 'two';
// a comment with 'quotes'
export const features = {
  shop: true,
  workWithMe: false,
  title: 'It\\'s mine',
  'quoted-key': "Two \\"words\\"",
  tpl: \`not \${'editable'}\`,
  list: ['first', 'second'],
};
`;

describe('site text', () => {
  it('finds only values, never keys, types, imports or comments', () => {
    const v = scanValues(SRC);
    expect(v.map((x: { value: unknown }) => x.value)).toEqual([
      true,
      false,
      "It's mine",
      'Two "words"',
      'first',
      'second',
    ]);
    expect(v.map((x: { key: string }) => x.key)).toEqual([
      'shop',
      'workWithMe',
      'title',
      'quoted-key',
      'list',
      'list[]',
    ]);
  });

  it('changes values and keeps the code the same', () => {
    const out = applyChanges(SRC, [
      { index: 0, value: false },
      { index: 2, value: "Ali's new 'line'\nnext" },
    ]);
    expect(out).toContain('shop: false,');
    expect(out).toContain("title: 'Ali\\'s new \\'line\\'\\nnext',");
    expect(
      out.replace(/title: .*\n/, '').replace('shop: false', 'shop: true'),
    ).toBe(SRC.replace(/title: .*\n/, ''));
    expect(scanValues(out)[2].value).toBe("Ali's new 'line'\nnext");
  });

  it('refuses the wrong type and unknown fields', () => {
    expect(() => applyChanges(SRC, [{ index: 0, value: 'yes' }])).toThrow();
    expect(() => applyChanges(SRC, [{ index: 99, value: 'x' }])).toThrow();
  });

  it('edits JSON and keeps it valid', () => {
    const json = '{\n  "on": true,\n  "line": "hello"\n}\n';
    const out = applyChanges(json, [{ index: 1, value: 'say "hi"' }], {
      json: true,
    });
    expect(JSON.parse(out).line).toBe('say "hi"');
  });
});

describe('note linter', () => {
  const note = (body: string, head = 'title: x') =>
    `---\n${head}\n---\n\n${body}\n`;
  it('blocks the hard rules', () => {
    expect(
      lintNote(note('A long dash — here.'), { banned: [] }).errors,
    ).toHaveLength(1);
    expect(lintNote(note('One · two'), { banned: [] }).errors).toHaveLength(1);
    expect(
      lintNote(note("It's not a tool, it's a habit."), { banned: [] }).errors,
    ).toHaveLength(1);
    expect(
      lintNote(note('ok', 'title: x\nsources:\n  - type: a'), { banned: [] })
        .errors,
    ).toHaveLength(1);
    expect(
      lintNote(note('I worked at Acme.'), { banned: ['Acme'] }).errors,
    ).toHaveLength(1);
  });
  it('only warns on buzzwords and emoji', () => {
    const r = lintNote(note('We leverage this 🚀'), { banned: [] });
    expect(r.errors).toEqual([]);
    expect(r.warnings.length).toBe(2);
  });
  it('passes a plain note', () => {
    const r = lintNote(note('I built this on a Sunday. It works.'), {
      banned: [],
    });
    expect(r).toEqual({ errors: [], warnings: [] });
  });
});

describe('draft-leak guard', () => {
  it('flags private paths and sources', () => {
    expect(checkFile('drafts/notes/a.md', 'x')).toHaveLength(1);
    expect(checkFile('drafts/PRIVATE-RULES.md', 'x').length).toBeGreaterThan(0);
    expect(checkFile('.env.local', null)).toHaveLength(1);
    expect(checkFile('.env.example', null)).toHaveLength(0);
    expect(
      checkFile('src/content/notes/a.md', '---\ntitle: a\nsources:\n---\n'),
    ).toHaveLength(1);
    expect(checkFile('src/content/notes/a.md', '---\ntitle: a\n---\n')).toEqual(
      [],
    );
    expect(checkFile('src/a.ts', 'I was at Acme', ['Acme'])).toHaveLength(1);
  });
});

describe('projects', () => {
  const rows = [
    {
      slug: 'lidrun',
      name: 'Lidrun',
      kind: 'Mac app',
      line: 'Hand-written.',
      repo: 'alialfredji/lidrun',
      tone: 'sky',
    },
  ] as ShowcaseProject[];
  const repo = (over: object) => ({
    name: 'x',
    description: 'A thing.',
    homepage: null,
    language: 'TypeScript',
    topics: ['showcase'],
    ...over,
  });

  it('adds tagged repos after hand-written rows; hand-written wins', () => {
    const out = withTopicProjects(rows, {
      projects: {
        'alialfredji/lidrun': repo({
          name: 'lidrun',
          description: 'From GitHub',
        }),
        'alialfredji/New_Tool': repo({ name: 'New_Tool', topics: ['cli'] }),
      },
      extra: ['alialfredji/lidrun', 'alialfredji/New_Tool'],
    });
    expect(out.map((p) => p.slug)).toEqual(['lidrun', 'new-tool']);
    expect(out[0]?.line).toBe('Hand-written.');
    expect(out[1]).toMatchObject({
      name: 'New_Tool',
      kind: 'CLI',
      line: 'A thing.',
      repo: 'alialfredji/New_Tool',
    });
  });

  it('guesses the kind', () => {
    expect(kindOf(repo({ language: 'Swift' }))).toBe('Mac app');
    expect(kindOf(repo({ topics: ['raycast'] }))).toBe('Raycast extension');
    expect(kindOf(repo({ homepage: 'https://x.dev' }))).toBe('Web');
  });
});

describe('new repos', () => {
  it('lists public own repos that are not shown or skipped', () => {
    const r = (full_name: string, over = {}) => ({
      full_name,
      private: false,
      fork: false,
      archived: false,
      pushed_at: '2026-12-01T00:00:00Z',
      ...over,
    });
    const list = toConsider(
      [
        r('alialfredji/shown'),
        r('alialfredji/skip-me'),
        r('alialfredji/ali-links'),
        r('alialfredji/secret', { private: true }),
        r('alialfredji/forked', { fork: true }),
        r('alialfredji/fresh'),
      ],
      ['alialfredji/shown'],
      ['alialfredji/skip-me'],
      'alialfredji/ali-links',
    );
    expect(list.map((x: { full_name: string }) => x.full_name)).toEqual([
      'alialfredji/fresh',
    ]);
  });
});

describe('Cloudflare Access check', () => {
  const { privateKey, publicKey } = crypto.generateKeyPairSync('rsa', {
    modulusLength: 2048,
  });
  const jwk = { ...publicKey.export({ format: 'jwk' }), kid: 'k1' };
  const conf = {
    team: 'team.cloudflareaccess.com',
    issuer: 'https://team.cloudflareaccess.com',
    aud: 'aud-1',
    emails: ['ali@example.com'],
  };
  const fetchImpl = async () =>
    new Response(JSON.stringify({ keys: [jwk] }), { status: 200 });
  const sign = (claims: object, kid = 'k1') => {
    const enc = (o: object) =>
      Buffer.from(JSON.stringify(o)).toString('base64url');
    const head = enc({ alg: 'RS256', kid });
    const body = enc(claims);
    const sig = crypto
      .sign('RSA-SHA256', Buffer.from(`${head}.${body}`), privateKey)
      .toString('base64url');
    return `${head}.${body}.${sig}`;
  };
  const good = {
    iss: conf.issuer,
    aud: [conf.aud],
    email: 'ali@example.com',
    exp: Date.now() / 1000 + 600,
  };

  it('accepts a valid token and refuses bad ones', async () => {
    const check = createAccessCheck(conf, { fetchImpl });
    await expect(check(sign(good))).resolves.toBe('ali@example.com');
    await expect(check(undefined)).rejects.toThrow();
    await expect(check(sign({ ...good, aud: ['other'] }))).rejects.toThrow();
    await expect(check(sign({ ...good, exp: 1 }))).rejects.toThrow();
    await expect(
      check(sign({ ...good, email: 'someone@example.com' })),
    ).rejects.toThrow();
    const forged = sign(good).replace(/\.[^.]+$/, '.AAAA');
    await expect(check(forged)).rejects.toThrow();
  });
});
