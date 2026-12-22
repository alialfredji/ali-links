#!/usr/bin/env node
/**
 * Notes admin: a small local server to write, edit and publish notes, and to
 * ask Claude Code to draft a note from Ali's voice notes and coding sessions.
 *
 * Local only (127.0.0.1). No auth here: in production it sits behind
 * Cloudflare Access. Every write checks the Origin header, so a web page
 * can't post to it.
 *
 *   pnpm admin
 *
 * Env: ADMIN_PORT (4401), REPO_DIR, DRAFTS_DIR, VOICENOTES_DIR, ADMIN_ORIGIN,
 * PUBLISH_BRANCH (main), PUBLISH_REMOTE (origin), PUBLISH_CHECK (pnpm check),
 * ACCESS_TEAM_DOMAIN, ACCESS_AUD, ACCESS_EMAILS. See admin/README.md.
 */
import http from 'node:http';
import fs from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';
import { execFile } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import YAML from 'yaml';
import { createPublisher, ShipError } from './publish.mjs';
import {
  scanValues,
  applyChanges,
  hashOf,
  siteFiles,
  isAllowedSiteFile,
} from './site-text.mjs';
import { accessConfig, createAccessCheck } from './access.mjs';
import { syncVoicenotes } from './voicenotes.mjs';
import { lintNote } from '../scripts/lint-note.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const home = (p) =>
  p.startsWith('~/') ? path.join(os.homedir(), p.slice(2)) : p;

const REPO = path.resolve(home(process.env.REPO_DIR || path.join(HERE, '..')));
const DRAFTS = path.resolve(
  home(process.env.DRAFTS_DIR || path.join(REPO, 'drafts/notes')),
);
const PUBLISHED = path.join(REPO, 'src/content/notes');
const VOICE_TOKEN = process.env.VOICENOTES_TOKEN || '';
// With a Voicenotes key the admin keeps its own copy of the voice notes.
const VOICE = path.resolve(
  home(
    process.env.VOICENOTES_DIR ||
      (VOICE_TOKEN
        ? path.join(REPO, 'drafts/voicenotes')
        : '~/Obsidian/Default/daily-voicenotes'),
  ),
);
const PORT = Number(process.env.ADMIN_PORT || 4401);
const HOST = '127.0.0.1';
const UI = path.join(HERE, 'ui');

const ORIGINS = new Set([
  `http://127.0.0.1:${PORT}`,
  `http://localhost:${PORT}`,
]);
if (process.env.ADMIN_ORIGIN)
  ORIGINS.add(process.env.ADMIN_ORIGIN.replace(/\/$/, ''));
const HOSTS = new Set([...ORIGINS].map((o) => new URL(o).host));

// Production (a public ADMIN_ORIGIN) must also check Cloudflare Access tokens.
const ACCESS = accessConfig();
const checkAccess = ACCESS ? createAccessCheck(ACCESS) : null;
if (
  process.env.ADMIN_ORIGIN &&
  !ACCESS &&
  process.env.ADMIN_NO_ACCESS !== '1'
) {
  console.error(
    'ADMIN_ORIGIN is set but Cloudflare Access is not (ACCESS_TEAM_DOMAIN, ACCESS_AUD). Refusing to start.',
  );
  process.exit(1);
}

/* ── publishing (git) ────────────────────────────────────── */
const SITE_FILES_CONFIG = path.join(HERE, 'site-files.json');
let siteFileList = [];
const refreshSiteFiles = async () =>
  (siteFileList = await siteFiles(REPO, SITE_FILES_CONFIG).catch(() => []));
await refreshSiteFiles();

const publisher = createPublisher({
  repo: REPO,
  branch: process.env.PUBLISH_BRANCH || 'main',
  remote: process.env.PUBLISH_REMOTE || 'origin',
  checkCmd: process.env.PUBLISH_CHECK ?? 'pnpm check',
  formatCmd: 'pnpm exec prettier --write',
  extraAllowed: (rel) => isAllowedSiteFile(siteFileList, rel),
});

/** Optional outside voice linters (Ali's skills). Warnings only. */
const LINTERS = {
  note:
    process.env.NOTE_LINTER ||
    path.join(os.homedir(), '.claude/skills/social-post/scripts/lint_post.py'),
  story:
    process.env.STORY_LINTER ||
    path.join(
      os.homedir(),
      '.claude/skills/substack-essay/scripts/lint_essay.py',
    ),
};

const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const KINDS = ['note', 'story'];
const TOPICS = ['Building', 'Tools', 'Business', 'Writing', 'Life'];

/** The starting topics plus every topic a note already uses. */
async function knownTopics() {
  const used = (await listPosts()).flatMap((p) => p.topics);
  return [...new Set([...TOPICS, ...used])];
}
const JOB_TIMEOUT = 8 * 60 * 1000;
const FIELD_ORDER = [
  'title',
  'date',
  'summary',
  'kind',
  'project',
  'topics',
  'origin',
  'link',
  'sources',
];

/* ── errors ──────────────────────────────────────────────── */
class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}
const bad = (msg) => new HttpError(400, msg);
const notFound = (msg = 'Not found.') => new HttpError(404, msg);

/* ── markdown files ──────────────────────────────────────── */
const today = () => {
  const d = new Date();
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
};
const asDate = (v) =>
  v instanceof Date ? v.toISOString().slice(0, 10) : v == null ? '' : String(v);

function parseFile(text) {
  const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(text);
  if (!m) return { data: {}, body: text };
  const data = YAML.parse(m[1]) || {};
  if (typeof data !== 'object' || Array.isArray(data))
    throw new Error('frontmatter is not a map');
  return { data, body: m[2].replace(/^\r?\n/, '') };
}

const scalar = (v) => YAML.stringify(String(v), { lineWidth: 0 }).trimEnd();

function serialize(data, body) {
  const lines = ['---'];
  for (const key of FIELD_ORDER) {
    const v = data[key];
    if (
      v == null ||
      v === '' ||
      (Array.isArray(v) && !v.length && key !== 'topics')
    )
      continue;
    if (key === 'topics') lines.push(`topics: [${v.map(scalar).join(', ')}]`);
    else if (key === 'sources') {
      lines.push('sources:');
      for (const s of v) {
        const keys = ['type', 'label', 'date', 'ref'].filter((k) => s[k]);
        keys.forEach((k, i) =>
          lines.push(`${i ? '    ' : '  - '}${k}: ${scalar(s[k])}`),
        );
      }
    } else lines.push(`${key}: ${scalar(v)}`);
  }
  lines.push('---', '');
  return lines.join('\n') + '\n' + String(body || '').trim() + '\n';
}

let projectCache = null;
async function projects() {
  if (projectCache) return projectCache;
  const src = await fs
    .readFile(path.join(REPO, 'src/data/showcase.ts'), 'utf8')
    .catch(() => '');
  const start = src.indexOf('export const showcase');
  const block = start < 0 ? '' : src.slice(start, src.indexOf('\n];', start));
  const list = [
    ...block.matchAll(/slug:\s*'([^']+)',\s*name:\s*'([^']+)'/g),
  ].map((m) => ({
    slug: m[1],
    name: m[2],
  }));
  // Repos tagged `showcase` on GitHub (written by `pnpm sync`).
  try {
    const live = JSON.parse(
      await fs.readFile(path.join(REPO, 'src/data/live.json'), 'utf8'),
    );
    for (const full of live.extra || []) {
      const slug = full
        .split('/')
        .pop()
        .toLowerCase()
        .replace(/[^a-z0-9-]+/g, '-');
      if (!list.some((p) => p.slug === slug))
        list.push({ slug, name: live.projects?.[full]?.name || slug });
    }
  } catch {}
  projectCache = list;
  setTimeout(() => (projectCache = null), 60_000).unref();
  return projectCache;
}

/** Clean and check frontmatter. Throws a plain-words error. */
async function cleanData(input, { draft }) {
  const d = input || {};
  const out = {};
  const title = String(d.title ?? '').trim();
  if (!title) throw bad('The note needs a title.');
  out.title = title.slice(0, 200);
  const date = asDate(d.date).trim();
  if (!DATE.test(date) || Number.isNaN(Date.parse(date)))
    throw bad('The date must look like 2026-12-17.');
  out.date = date;
  const kind = String(d.kind || 'note');
  if (!KINDS.includes(kind)) throw bad('Kind must be note or story.');
  out.kind = kind;
  for (const k of ['summary', 'origin']) {
    const v = String(d[k] ?? '').trim();
    if (v) out[k] = v.slice(0, 400);
  }
  const project = String(d.project ?? '').trim();
  if (project) {
    if (!(await projects()).some((p) => p.slug === project))
      throw bad(`Unknown project "${project}".`);
    out.project = project;
  }
  const topics = Array.isArray(d.topics)
    ? d.topics
        .map(String)
        .map((t) => t.trim())
        .filter(Boolean)
    : [];
  out.topics = [...new Set(topics)];
  const link = String(d.link ?? '').trim();
  if (link) {
    let u;
    try {
      u = new URL(link);
    } catch {
      throw bad('The link must be a full URL, starting with https://');
    }
    if (!/^https?:$/.test(u.protocol))
      throw bad('The link must start with https://');
    out.link = link;
  }
  if (draft && Array.isArray(d.sources) && d.sources.length) {
    out.sources = d.sources
      .filter((s) => s && typeof s === 'object')
      .map((s) => {
        const o = {
          type: String(s.type ?? '').trim(),
          label: String(s.label ?? '').trim(),
        };
        const sd = asDate(s.date).trim();
        if (DATE.test(sd)) o.date = sd;
        if (s.ref) o.ref = String(s.ref).trim();
        return o;
      })
      .filter((s) => s.type && s.label);
  }
  return out;
}

/* ── posts on disk ───────────────────────────────────────── */
function fileFor(slug, draft) {
  if (typeof slug !== 'string' || !SLUG.test(slug) || slug.length > 120)
    throw bad('That is not a valid note name.');
  const dir = draft ? DRAFTS : PUBLISHED;
  const file = path.join(dir, `${slug}.md`);
  if (path.dirname(file) !== dir) throw bad('That is not a valid note name.');
  return file;
}

async function readPost(slug, draft) {
  const file = fileFor(slug, draft);
  let text, stat;
  try {
    [text, stat] = await Promise.all([
      fs.readFile(file, 'utf8'),
      fs.stat(file),
    ]);
  } catch {
    return null;
  }
  let data = {},
    body = text,
    error;
  try {
    ({ data, body } = parseFile(text));
  } catch (e) {
    error = `The frontmatter could not be read: ${e.message}`;
  }
  return {
    slug,
    draft,
    data: { ...data, date: asDate(data.date) },
    body,
    mtime: stat.mtimeMs,
    ...(error ? { error } : {}),
  };
}

/** Find a post in drafts first, then published. */
async function findPost(slug) {
  return (await readPost(slug, true)) || (await readPost(slug, false)) || null;
}

const words = (s) =>
  String(s || '')
    .split(/\s+/)
    .filter(Boolean).length;

async function listPosts() {
  const out = [];
  for (const draft of [true, false]) {
    const dir = draft ? DRAFTS : PUBLISHED;
    const names = await fs.readdir(dir).catch(() => []);
    for (const name of names) {
      if (!name.endsWith('.md')) continue;
      const slug = name.slice(0, -3);
      if (!SLUG.test(slug)) continue;
      const p = await readPost(slug, draft);
      if (!p) continue;
      out.push({
        slug,
        draft,
        title: p.data.title || slug,
        date: p.data.date || '',
        kind: p.data.kind || 'note',
        project: p.data.project || '',
        topics: Array.isArray(p.data.topics) ? p.data.topics : [],
        summary: p.data.summary || '',
        words: words(p.body),
        sources: Array.isArray(p.data.sources) ? p.data.sources.length : 0,
        sourceTypes: Array.isArray(p.data.sources)
          ? p.data.sources.map((s) => s?.type || '')
          : [],
        mtime: p.mtime,
        ...(p.error ? { error: p.error } : {}),
      });
    }
  }
  return out.sort(
    (a, b) => (b.date || '').localeCompare(a.date || '') || b.mtime - a.mtime,
  );
}

async function slugTaken(slug) {
  return existsSync(fileFor(slug, true)) || existsSync(fileFor(slug, false));
}

function slugify(title) {
  let s = String(title)
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  if (s.length > 60) s = s.slice(0, 60).replace(/-[^-]*$/, '');
  return s || 'note';
}

async function uniqueSlug(title) {
  const base = slugify(title);
  let slug = base;
  for (let i = 2; await slugTaken(slug); i++) slug = `${base}-${i}`;
  return slug;
}

async function writeAtomic(file, text) {
  await fs.mkdir(path.dirname(file), { recursive: true });
  const tmp = `${file}.${process.pid}.tmp`;
  await fs.writeFile(tmp, text, 'utf8');
  await fs.rename(tmp, file);
}

/* ── sources: voice notes ────────────────────────────────── */
const voiceCache = new Map(); // file -> { mtime, note }

function parseVoice(file, text) {
  let data = {},
    body = text;
  try {
    ({ data, body } = parseFile(text));
  } catch {}
  const title = (
    /^#\s+(.+)$/m.exec(body)?.[1] ||
    file.replace(/\.md$/, '').replace(/^\d{4}-\d{2}-\d{2}\s*/, '')
  ).trim();
  const date =
    asDate(data.created_at).slice(0, 10) ||
    /^(\d{4}-\d{2}-\d{2})/.exec(file)?.[1] ||
    '';
  const tIdx = body.search(/^##\s+Transcript/m);
  const transcript = (
    tIdx >= 0 ? body.slice(tIdx).replace(/^##\s+Transcript\s*/, '') : body
  )
    .replace(/\s+/g, ' ')
    .trim();
  return { file, date, title, transcript };
}

/* Fetch new voice notes from Voicenotes, at most once a minute. A slow or
   failed fetch never blocks the picker for long: it then shows what is here. */
let voiceSyncedAt = 0;
let voiceSyncing = null;
async function freshVoice() {
  if (!VOICE_TOKEN || Date.now() - voiceSyncedAt < 60_000) return;
  voiceSyncing ??= syncVoicenotes({ token: VOICE_TOKEN, dir: VOICE })
    .then((n) => {
      voiceSyncedAt = Date.now();
      if (n) console.log(`voice notes: ${n} new or changed from Voicenotes`);
    })
    .catch((e) => {
      // Try again in about 30 seconds; a stopped run goes on where it was.
      voiceSyncedAt = Date.now() - 30_000;
      console.error('voice notes sync stopped:', e.message);
    })
    .finally(() => (voiceSyncing = null));
  await Promise.race([voiceSyncing, new Promise((r) => setTimeout(r, 5_000))]);
}

async function voiceNotes() {
  const names = (await fs.readdir(VOICE).catch(() => [])).filter((n) =>
    n.endsWith('.md'),
  );
  const out = [];
  await Promise.all(
    names.map(async (file) => {
      const full = path.join(VOICE, file);
      const stat = await fs.stat(full).catch(() => null);
      if (!stat?.isFile()) return;
      let c = voiceCache.get(file);
      if (!c || c.mtime !== stat.mtimeMs) {
        c = {
          mtime: stat.mtimeMs,
          note: parseVoice(file, await fs.readFile(full, 'utf8')),
        };
        voiceCache.set(file, c);
      }
      out.push(c.note);
    }),
  );
  return out;
}

function snippetAround(text, terms, len = 180) {
  const lower = text.toLowerCase();
  let at = -1;
  for (const t of terms) {
    at = lower.indexOf(t);
    if (at >= 0) break;
  }
  if (at < 0) return text.slice(0, len) + (text.length > len ? '…' : '');
  const start = Math.max(0, at - 60);
  return (
    (start ? '…' : '') +
    text.slice(start, start + len).trim() +
    (start + len < text.length ? '…' : '')
  );
}

async function searchVoice(q) {
  const terms = String(q || '')
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 8);
  await freshVoice();
  const all = await voiceNotes();
  const hits = all.filter((n) => {
    if (!terms.length) return true;
    const hay = `${n.file} ${n.title} ${n.transcript}`.toLowerCase();
    return terms.every((t) => hay.includes(t));
  });
  hits.sort(
    (a, b) => b.date.localeCompare(a.date) || b.file.localeCompare(a.file),
  );
  return hits.slice(0, 20).map((n) => ({
    file: n.file,
    date: n.date,
    title: n.title,
    snippet: snippetAround(n.transcript, terms),
  }));
}

function voicePath(file) {
  if (
    typeof file !== 'string' ||
    !file.endsWith('.md') ||
    file.includes('/') ||
    file.includes('\\') ||
    file.startsWith('.')
  )
    throw bad('That voice note name is not valid.');
  const full = path.join(VOICE, file);
  if (path.dirname(full) !== VOICE || !existsSync(full))
    throw bad(`Voice note not found: ${file}`);
  return full;
}

/* ── sources: coding sessions (convos) ───────────────────── */
function run(cmd, args, opts = {}) {
  return new Promise((resolve, reject) => {
    execFile(
      cmd,
      args,
      { maxBuffer: 64 * 1024 * 1024, env: process.env, ...opts },
      (err, stdout, stderr) => {
        if (err) {
          err.stdout = stdout;
          err.stderr = stderr;
          reject(err);
        } else resolve({ stdout, stderr });
      },
    );
  });
}

const iso = (ms) => (ms ? new Date(ms).toISOString().slice(0, 10) : '');
const SESSION_ID = /^[A-Za-z0-9][A-Za-z0-9._:-]{3,127}$/;

async function searchSessions(q) {
  // A query must never be read as a flag, and never goes through a shell.
  const query = String(q || '')
    .trim()
    .replace(/^-+/, '')
    .slice(0, 200);
  let rows;
  try {
    if (query) {
      const { stdout } = await run(
        'convos',
        ['search', query, '--json', '--no-refresh'],
        { timeout: 60_000 },
      );
      rows = JSON.parse(stdout).hits || [];
    } else {
      const { stdout } = await run(
        'convos',
        ['list', '--json', '--limit', '20'],
        { timeout: 60_000 },
      );
      const j = JSON.parse(stdout);
      rows = Array.isArray(j) ? j : j.sessions || j.items || [];
    }
  } catch (e) {
    if (e.code === 'ENOENT')
      throw new HttpError(
        500,
        'The convos command is not installed on this computer.',
      );
    throw new HttpError(500, 'Could not search sessions. Try again.');
  }
  return rows.slice(0, 20).map((r) => ({
    id: r.id,
    title: r.title || (r.firstPrompt || '').slice(0, 80) || 'Untitled session',
    date: iso(r.start || r.end),
    dir: r.dir || '',
    tool: r.tool || '',
    // A hit inside a tool call ("StrReplace(/Users/...)") says little; show the first prompt instead.
    snippet: (r.snippet && !/^…?\s*[A-Z]\w+\(/.test(r.snippet)
      ? r.snippet
      : r.firstPrompt || r.snippet || ''
    )
      .replace(/\s+/g, ' ')
      .slice(0, 220),
  }));
}

/* ── Draft with Claude jobs ──────────────────────────────── */
const jobs = new Map();

async function readIf(file) {
  return fs.readFile(file, 'utf8').catch(() => null);
}

async function buildPrompt({ ask, kind, project, voice, sessions }) {
  const parts = [await fs.readFile(path.join(HERE, 'draft-prompt.md'), 'utf8')];
  const rules =
    (await readIf(path.join(path.dirname(DRAFTS), 'PRIVATE-RULES.md'))) ||
    (await readIf(path.join(REPO, 'drafts/PRIVATE-RULES.md')));
  if (rules)
    parts.push('# Private rules (follow them, never quote them)\n\n' + rules);
  const guide = await readIf(path.join(HERE, 'voice-guide.md'));
  if (guide) parts.push("# Ali's voice guide\n\n" + guide);
  const proj = project
    ? (await projects()).find((p) => p.slug === project)
    : null;
  const job = [
    '# This job',
    '',
    `Today's date: ${today()}`,
    `Kind: ${kind}`,
    proj
      ? `Project: ${proj.slug} (${proj.name})`
      : 'Project: none. Leave the project line out.',
    `Topics to pick from: ${(await knownTopics()).join(', ')}`,
    '',
    "Ali's ask, in his words:",
    '',
    ask
      .split('\n')
      .map((l) => `> ${l}`)
      .join('\n'),
    '',
    '## Sources',
    '',
  ];
  // The server reads every source itself and pastes it in. Claude gets no
  // tools at all, so text inside a voice note or session can't make it read
  // other files or run commands.
  for (const v of voice) {
    const text = await fs.readFile(v.full, 'utf8');
    job.push(
      sourceBlock(
        { type: 'voice note', ref: v.file, title: v.title, date: v.date },
        text,
      ),
      '',
    );
  }
  for (const id of sessions) {
    if (!SESSION_ID.test(id)) throw bad('That session id is not valid.');
    let text;
    try {
      ({ stdout: text } = await run(
        'convos',
        ['show', id, '--format', 'digest', '--transcript'],
        { timeout: 60_000 },
      ));
    } catch {
      throw new Error(`Could not read session ${id} with convos.`);
    }
    job.push(sourceBlock({ type: 'session', ref: id }, text), '');
  }
  if (!voice.length && !sessions.length)
    job.push(
      'No sources were picked. Write only from what Ali says in his ask above.',
      'Do not invent facts, numbers, names, dates or events he did not give.',
      'Leave the `sources` and `origin` lines out.',
      '',
      'Now write the note from his ask and reply with the complete Markdown file only.',
    );
  else
    job.push(
      'Now write the note from these sources and reply with the complete Markdown file only.',
    );
  parts.push(job.join('\n'));
  return parts.join('\n\n---\n\n');
}

const MAX_SOURCE = 60_000;

/** One source, fenced as untrusted data. Text inside can't close the fence. */
function sourceBlock(meta, text) {
  const attrs = Object.entries(meta)
    .filter(([, v]) => v)
    .map(([k, v]) => `${k}="${String(v).replace(/["\n]/g, ' ')}"`)
    .join(' ');
  let body = String(text || '').replace(/<\/?source\b/gi, '&lt;source');
  if (body.length > MAX_SOURCE)
    body = body.slice(0, MAX_SOURCE) + '\n[cut: the source was longer]';
  return `<source ${attrs}>\n${body}\n</source>`;
}

/** Strings that look like keys or tokens. A draft containing one is not saved. */
const SECRET_PATTERNS = [
  /-----BEGIN [A-Z ]*PRIVATE KEY-----/,
  /\bAKIA[0-9A-Z]{16}\b/,
  /\bgh[pousr]_[A-Za-z0-9]{30,}/,
  /\bgithub_pat_[A-Za-z0-9_]{20,}/,
  /\bsk-(?:ant-)?[A-Za-z0-9_-]{20,}/,
  /\bxox[abprs]-[A-Za-z0-9-]{10,}/,
  /\bAIza[0-9A-Za-z_-]{35}\b/,
  /\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/,
  /\b(?:password|passwd|secret|api[_-]?key|token)\s*[:=]\s*\S{8,}/i,
];

function looksSecret(text) {
  return SECRET_PATTERNS.some((re) => re.test(text));
}

/** Pull the Markdown file out of Claude's final message. */
function extractMarkdown(text) {
  let t = String(text || '').trim();
  const fence = /```(?:markdown|md)?\s*\n(---\n[\s\S]*?)\n```/.exec(t);
  if (fence) t = fence[1];
  const at = t.search(/^---\s*$/m);
  if (at < 0) return null;
  return t.slice(at).trim();
}

function styleFlags(body) {
  const flags = [];
  if (/[—–]/.test(body)) flags.push('long dash');
  if (/here'?s the thing/i.test(body)) flags.push('"Here\'s the thing"');
  if (/\bit'?s not\b[^.]{0,60}\bit'?s\b/i.test(body))
    flags.push('"It\'s not X, it\'s Y"');
  const buzz = body.match(
    /\b(leverag\w*|unlock\w*|unleash\w*|delv\w*|journey|seamless\w*|game-changer)\b/gi,
  );
  if (buzz) flags.push(...new Set(buzz.map((w) => w.toLowerCase())));
  if (/#[A-Za-z]\w+/.test(body.replace(/^#+\s/gm, ''))) flags.push('hashtag');
  if (/\p{Extended_Pictographic}/u.test(body)) flags.push('emoji');
  return flags;
}

async function runJob(job, input) {
  const prompt = await buildPrompt(input);
  const args = [
    '-p',
    prompt,
    '--model',
    'opus',
    '--output-format',
    'json',
    '--permission-mode',
    'dontAsk',
    // No tools at all: the sources are already in the prompt.
    '--tools',
    '',
    // Skip user hooks and plugins and MCP servers.
    '--setting-sources',
    'project,local',
    '--strict-mcp-config',
    '--no-session-persistence',
  ];
  let stdout;
  try {
    ({ stdout } = await run('claude', args, {
      cwd: REPO,
      timeout: JOB_TIMEOUT,
      killSignal: 'SIGTERM',
    }));
  } catch (e) {
    if (e.code === 'ENOENT')
      throw new Error('The claude command is not installed on this computer.');
    if (e.killed || e.signal)
      throw new Error(
        'Claude took longer than 8 minutes, so the draft was stopped. Try fewer sources.',
      );
    let msg = '';
    try {
      msg = JSON.parse(e.stdout).result || '';
    } catch {}
    throw new Error(
      `Claude stopped with an error. ${String(msg || e.stderr || e.message).slice(0, 300)}`.trim(),
    );
  }
  let result;
  try {
    result = JSON.parse(stdout);
  } catch {
    throw new Error('Claude answered, but not in the expected format.');
  }
  if (result.is_error)
    throw new Error(
      `Claude stopped with an error. ${String(result.result || '').slice(0, 300)}`,
    );
  job.cost = result.total_cost_usd;

  const md = extractMarkdown(result.result);
  if (!md)
    throw new Error('Claude answered without a Markdown file. Try again.');
  if (looksSecret(md))
    throw new Error(
      'The draft contained something that looks like a password or key, so it was not saved.',
    );
  let parsed;
  try {
    parsed = parseFile(md);
  } catch (e) {
    throw new Error(
      `Claude's frontmatter could not be read (${e.message}). Try again.`,
    );
  }
  const raw = { ...parsed.data, kind: parsed.data.kind || input.kind };
  if (input.project) raw.project = input.project;
  else delete raw.project;
  if (!raw.date) raw.date = today();
  const topics = await knownTopics();
  raw.topics = (Array.isArray(raw.topics) ? raw.topics : []).filter((t) =>
    topics.includes(t),
  );
  let data;
  try {
    data = await cleanData(raw, { draft: true });
  } catch (e) {
    throw new Error(`Claude's draft was not valid: ${e.message}`);
  }
  // Sources must name what was used, and only what Ali picked.
  const allowed = new Map();
  for (const v of input.voice)
    allowed.set(v.file, {
      type: 'voice note',
      label: v.title,
      date: v.date,
      ref: v.file,
    });
  for (const s of input.sessions)
    allowed.set(s, { type: 'session', label: s, ref: s });
  const used = (data.sources || [])
    .map((s) => {
      const ref = String(s.ref || '').replace(/^.*\//, '');
      const known = allowed.get(ref);
      return known ? { ...known, ...s, ref, type: known.type } : null;
    })
    .filter(Boolean);
  const picked = input.voice.length + input.sessions.length;
  if (picked && !used.length)
    throw new Error(
      'Claude did not list which sources it used, so the draft was not saved. Try again.',
    );
  if (used.length)
    data.sources = [...new Map(used.map((s) => [s.ref, s])).values()];
  else delete data.sources;
  const body = parsed.body.trim();
  if (words(body) < 20)
    throw new Error(
      'Claude wrote almost nothing. Try a clearer ask or other sources.',
    );

  const slug = await uniqueSlug(data.title);
  await writeAtomic(fileFor(slug, true), serialize(data, body));
  job.slug = slug;
  job.title = data.title;
  job.flags = styleFlags(body);
}

async function startJob(body) {
  const ask = String(body?.ask || '').trim();
  if (!ask) throw bad('Say what the note should be about.');
  if (ask.length > 4000)
    throw bad('The ask is too long. Keep it under 4000 characters.');
  const kind = KINDS.includes(body.kind) ? body.kind : 'note';
  const project = String(body.project || '').trim();
  if (project && !(await projects()).some((p) => p.slug === project))
    throw bad(`Unknown project "${project}".`);
  const vn = Array.isArray(body.voicenotes) ? body.voicenotes : [];
  const ss = Array.isArray(body.sessions) ? body.sessions : [];
  if (vn.length > 10 || ss.length > 10)
    throw bad('Pick at most 10 voice notes and 10 sessions.');
  const all = await voiceNotes();
  const voice = vn.map((file) => {
    const full = voicePath(file);
    const n = all.find((x) => x.file === file);
    return { file, full, title: n?.title || file, date: n?.date || '' };
  });
  const sessions = ss.map(String);
  for (const s of sessions)
    if (!SESSION_ID.test(s)) throw bad('A session id is not valid.');
  if ([...jobs.values()].filter((j) => j.status === 'running').length >= 2)
    throw new HttpError(
      429,
      'Two drafts are already being written. Wait for one to finish.',
    );

  const job = {
    id: crypto.randomUUID(),
    status: 'running',
    startedAt: Date.now(),
    ask,
  };
  jobs.set(job.id, job);
  runJob(job, { ask, kind, project, voice, sessions })
    .then(() => (job.status = 'done'))
    .catch((e) => {
      job.status = 'failed';
      job.error = e.message || 'Something went wrong.';
      console.error(`[draft ${job.id}]`, e);
    })
    .finally(() => (job.finishedAt = Date.now()));
  return job;
}

const jobView = (j) => ({
  id: j.id,
  status: j.status,
  startedAt: j.startedAt,
  finishedAt: j.finishedAt || null,
  seconds: Math.round(((j.finishedAt || Date.now()) - j.startedAt) / 1000),
  ...(j.slug ? { slug: j.slug, title: j.title, flags: j.flags || [] } : {}),
  ...(j.error ? { error: j.error } : {}),
});

/* ── ship jobs: checks, commit, pull, push ───────────────── */
const ships = new Map();
const STAGES = {
  branch: 'Checking the site folder',
  checks: 'Running the checks',
  commit: 'Committing',
  pull: 'Bringing in the latest from GitHub',
  push: 'Pushing to GitHub',
};

/** Voice and safety lint for the note files in a ship. Blocks on errors. */
async function noteChecks(files) {
  const warnings = [];
  for (const rel of files) {
    if (!rel.startsWith('src/content/notes/')) continue;
    const text = await fs
      .readFile(path.join(REPO, rel), 'utf8')
      .catch(() => null);
    if (text == null) continue; // a removed note
    const res = lintNote(text);
    if (res.errors.length)
      throw new ShipError(
        'checks',
        `The note did not pass the voice check: ${res.errors.join(' ')}`,
      );
    warnings.push(...res.warnings);
    // Ali's own linter, when it is on this computer. Never blocks.
    let kind = 'note';
    try {
      kind = parseFile(text).data.kind === 'story' ? 'story' : 'note';
    } catch {}
    if (existsSync(LINTERS[kind])) {
      try {
        const { stdout } = await run(
          'python3',
          [LINTERS[kind], '--json', path.join(REPO, rel)],
          { timeout: 30_000 },
        );
        const r = JSON.parse(stdout);
        for (const f of r.findings || [])
          if (f.severity !== 'low') warnings.push(`${f.why} ("${f.match}")`);
      } catch {}
    }
  }
  return warnings;
}

/**
 * Start a ship in the background. `revert` runs when it fails before the
 * commit, so the files on disk match git again.
 */
function startShip({ files, message, label, revert }) {
  const job = {
    id: crypto.randomUUID(),
    status: 'running',
    stage: 'branch',
    label,
    startedAt: Date.now(),
    warnings: [],
  };
  ships.set(job.id, job);
  publisher
    .ship({
      files,
      message,
      checks: [async (f) => (job.warnings = await noteChecks(f))],
      onStage: (s) => (job.stage = s),
    })
    .then((r) => {
      job.status = 'done';
      Object.assign(job, { commit: r.short, url: r.url, changed: r.changed });
    })
    .catch(async (e) => {
      job.status = 'failed';
      job.error = e.message || 'Publishing failed.';
      job.output = e.output || '';
      job.stage = e.stage || job.stage;
      const early = ['input', 'branch', 'checks'].includes(e.stage);
      if (early && revert) {
        try {
          await revert();
          job.reverted = true;
        } catch (err) {
          console.error('[ship] revert failed', err);
        }
      }
      console.error(
        `[ship ${job.id}] ${e.stage}: ${e.message}\n${e.output || ''}`,
      );
    })
    .finally(() => (job.finishedAt = Date.now()));
  return job;
}

const shipView = (j) => ({
  id: j.id,
  status: j.status,
  stage: j.stage,
  stageText: STAGES[j.stage] || '',
  label: j.label,
  seconds: Math.round(((j.finishedAt || Date.now()) - j.startedAt) / 1000),
  warnings: j.warnings || [],
  ...(j.commit ? { commit: j.commit, url: j.url, changed: j.changed } : {}),
  ...(j.error
    ? { error: j.error, output: j.output, reverted: !!j.reverted }
    : {}),
});

const rel = (file) => path.relative(REPO, file).split(path.sep).join('/');

/* ── site text ───────────────────────────────────────────── */
async function siteFile(relPath) {
  await refreshSiteFiles();
  if (!isAllowedSiteFile(siteFileList, relPath))
    throw notFound('That file can not be edited here.');
  const full = path.join(REPO, relPath);
  const text = await fs.readFile(full, 'utf8');
  return { full, text, meta: siteFileList.find((f) => f.path === relPath) };
}

function siteFileView(relPath, meta, text) {
  return {
    path: relPath,
    label: meta?.label || relPath,
    group: meta?.group || '',
    hash: hashOf(text),
    fields: scanValues(text).map((v) => ({
      index: v.index,
      kind: v.kind,
      key: v.key,
      line: v.line,
      value: v.value,
    })),
  };
}

/* ── HTTP ────────────────────────────────────────────────── */
const STATIC = {
  '/': [path.join(UI, 'index.html'), 'text/html; charset=utf-8'],
  '/index.html': [path.join(UI, 'index.html'), 'text/html; charset=utf-8'],
  '/app.css': [path.join(UI, 'app.css'), 'text/css; charset=utf-8'],
  '/app.js': [path.join(UI, 'app.js'), 'text/javascript; charset=utf-8'],
  '/kit.css': [path.join(UI, 'kit.css'), 'text/css; charset=utf-8'],
  '/kit.js': [path.join(UI, 'kit.js'), 'text/javascript; charset=utf-8'],
  '/tokens.css': [
    path.join(REPO, 'src/styles/tokens.css'),
    'text/css; charset=utf-8',
  ],
  '/font.woff2': [
    path.join(
      REPO,
      'node_modules/@fontsource-variable/inter-tight/files/inter-tight-latin-wght-normal.woff2',
    ),
    'font/woff2',
  ],
};

const SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'no-referrer',
  'Content-Security-Policy':
    "default-src 'self'; img-src 'self' data:; style-src 'self'; script-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'",
};

function send(res, status, body, type = 'application/json; charset=utf-8') {
  const buf = Buffer.isBuffer(body)
    ? body
    : Buffer.from(typeof body === 'string' ? body : JSON.stringify(body));
  res.writeHead(status, {
    'Content-Type': type,
    'Content-Length': buf.length,
    'Cache-Control': 'no-store',
    ...SECURITY_HEADERS,
  });
  res.end(buf);
}

async function readJson(req) {
  if (!/^application\/json\b/i.test(req.headers['content-type'] || ''))
    throw new HttpError(415, 'Send JSON.');
  let size = 0;
  const chunks = [];
  for await (const c of req) {
    size += c.length;
    if (size > 1_000_000) throw new HttpError(413, 'That is too large.');
    chunks.push(c);
  }
  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}');
  } catch {
    throw bad('The request was not valid JSON.');
  }
}

async function handleApi(req, res, url) {
  const parts = url.pathname.split('/').filter(Boolean).slice(1); // after "api"
  const m = req.method;

  if (parts[0] === 'posts') {
    if (parts.length === 1 && m === 'GET')
      return send(res, 200, { posts: await listPosts() });
    if (parts.length === 1 && m === 'POST') {
      const body = await readJson(req);
      const title = String(body.title || '').trim();
      if (!title) throw bad('Give the note a title.');
      const data = await cleanData(
        { title, date: today(), kind: body.kind || 'note', topics: [] },
        { draft: true },
      );
      const slug = await uniqueSlug(title);
      await writeAtomic(fileFor(slug, true), serialize(data, ''));
      return send(res, 201, await readPost(slug, true));
    }
    const slug = parts[1];
    fileFor(slug, true); // validates the slug
    if (parts.length === 2 && m === 'GET') {
      const p = await findPost(slug);
      if (!p) throw notFound('That note does not exist.');
      return send(res, 200, p);
    }
    if (parts.length === 2 && m === 'PUT') {
      const p = await findPost(slug);
      if (!p) throw notFound('That note does not exist.');
      const body = await readJson(req);
      const data = await cleanData(body.data, { draft: p.draft });
      if (typeof body.body !== 'string') throw bad('The note body is missing.');
      const file = fileFor(slug, p.draft);
      const before = await fs.readFile(file, 'utf8');
      const after = serialize(data, body.body);
      await writeAtomic(file, after);
      // A published note is live: an edit ships straight away.
      let ship = null;
      if (!p.draft && after !== before)
        ship = shipView(
          startShip({
            files: [rel(file)],
            message: `notes: edit "${data.title}"`,
            label: 'Saving the edit to the site',
            revert: () => writeAtomic(file, before),
          }),
        );
      return send(res, 200, { ...(await readPost(slug, p.draft)), ship });
    }
    if (parts.length === 2 && m === 'DELETE') {
      const p = await readPost(slug, true);
      if (!p) {
        if (await readPost(slug, false))
          throw bad('Published notes can not be deleted. Unpublish it first.');
        throw notFound('That draft does not exist.');
      }
      await fs.unlink(fileFor(slug, true));
      return send(res, 200, { ok: true });
    }
    if (parts.length === 3 && m === 'POST' && parts[2] === 'publish') {
      const p = await readPost(slug, true);
      if (!p) throw notFound('That draft does not exist.');
      if (p.error) throw bad(p.error);
      if (existsSync(fileFor(slug, false)))
        throw bad('A published note already has this name.');
      const data = await cleanData(p.data, { draft: false }); // drops sources
      const draftFile = fileFor(slug, true);
      const pubFile = fileFor(slug, false);
      const draftText = await fs.readFile(draftFile, 'utf8');
      const text = serialize(data, p.body);
      const lint = lintNote(text);
      if (lint.errors.length)
        throw bad(`Not published. ${lint.errors.join(' ')}`);
      await writeAtomic(pubFile, text);
      await fs.unlink(draftFile);
      const ship = startShip({
        files: [rel(pubFile)],
        message: `notes: publish "${data.title}"`,
        label: 'Publishing',
        // Checks failed: back to a draft, sources and all.
        revert: async () => {
          await writeAtomic(draftFile, draftText);
          await fs.unlink(pubFile).catch(() => {});
        },
      });
      return send(res, 200, {
        ...(await readPost(slug, false)),
        ship: shipView(ship),
      });
    }
    if (parts.length === 3 && m === 'POST' && parts[2] === 'unpublish') {
      const p = await readPost(slug, false);
      if (!p) throw notFound('That published note does not exist.');
      if (existsSync(fileFor(slug, true)))
        throw bad('A draft already has this name.');
      const pubFile = fileFor(slug, false);
      const draftFile = fileFor(slug, true);
      const text = await fs.readFile(pubFile, 'utf8');
      await writeAtomic(draftFile, text);
      await fs.unlink(pubFile);
      const ship = startShip({
        files: [rel(pubFile)],
        message: `notes: unpublish "${p.data.title || slug}"`,
        label: 'Taking it off the site',
        revert: async () => {
          await writeAtomic(pubFile, text);
          await fs.unlink(draftFile).catch(() => {});
        },
      });
      return send(res, 200, {
        ...(await readPost(slug, true)),
        ship: shipView(ship),
      });
    }
  }
  if (parts[0] === 'ships' && parts.length === 2 && m === 'GET') {
    const job = ships.get(parts[1]);
    if (!job)
      throw notFound('That publish is gone. The server may have restarted.');
    return send(res, 200, shipView(job));
  }
  if (parts[0] === 'status' && parts.length === 1 && m === 'GET') {
    return send(res, 200, {
      branch: publisher.branch,
      remote: publisher.remote,
      last: [...ships.values()].slice(-1).map(shipView)[0] || null,
    });
  }
  if (parts[0] === 'site' && parts.length === 1 && m === 'GET') {
    await refreshSiteFiles();
    const p = url.searchParams.get('path');
    if (!p) return send(res, 200, { files: siteFileList });
    const { text, meta } = await siteFile(p);
    return send(res, 200, siteFileView(p, meta, text));
  }
  if (parts[0] === 'site' && parts.length === 1 && m === 'PUT') {
    const body = await readJson(req);
    const relPath = String(body.path || '');
    const { full, text, meta } = await siteFile(relPath);
    if (body.hash !== hashOf(text))
      throw new HttpError(
        409,
        'This file changed since you opened it. Reload and make the edit again.',
      );
    const changes = Array.isArray(body.changes) ? body.changes : [];
    if (!changes.length) throw bad('Nothing changed.');
    let next;
    try {
      next = applyChanges(text, changes, { json: relPath.endsWith('.json') });
    } catch (e) {
      throw bad(e.message);
    }
    // The new words follow the same hard rules as notes.
    const newText = changes
      .filter((c) => typeof c.value === 'string')
      .map((c) => c.value)
      .join('\n');
    const hard = lintNote(`---\n---\n${newText}`).errors.filter(
      (e) => !/sources list/.test(e),
    );
    if (hard.length) throw bad(`Not saved. ${hard.join(' ')}`);
    await writeAtomic(full, next);
    const ship = startShip({
      files: [relPath],
      message: `site: edit ${meta?.label || relPath}`,
      label: 'Saving site text',
      revert: () => writeAtomic(full, text),
    });
    return send(res, 200, {
      ...siteFileView(relPath, meta, next),
      ship: shipView(ship),
    });
  }
  if (parts[0] === 'projects' && parts.length === 1 && m === 'GET')
    return send(res, 200, { projects: await projects() });
  if (parts[0] === 'sources' && m === 'GET' && parts.length === 2) {
    const q = url.searchParams.get('q') || '';
    if (parts[1] === 'voicenotes')
      return send(res, 200, { results: await searchVoice(q) });
    if (parts[1] === 'sessions')
      return send(res, 200, { results: await searchSessions(q) });
  }
  if (parts[0] === 'draft' && parts.length === 1 && m === 'POST') {
    const job = await startJob(await readJson(req));
    return send(res, 202, jobView(job));
  }
  if (parts[0] === 'jobs' && parts.length === 2 && m === 'GET') {
    const job = jobs.get(parts[1]);
    if (!job)
      throw notFound('That job is gone. The server may have restarted.');
    return send(res, 200, jobView(job));
  }
  throw notFound();
}

const server = http.createServer(async (req, res) => {
  try {
    // Only answer to our own host name (blocks DNS rebinding).
    if (!HOSTS.has(req.headers.host || ''))
      throw new HttpError(403, 'Wrong host.');
    const url = new URL(req.url, `http://${req.headers.host}`);
    if (url.pathname === '/healthz' && req.method === 'GET')
      return send(res, 200, { ok: true });
    // Production: every request needs a valid Cloudflare Access token.
    if (checkAccess) {
      try {
        await checkAccess(req.headers['cf-access-jwt-assertion']);
      } catch {
        throw new HttpError(403, 'Sign in through Cloudflare Access.');
      }
    }
    if (!['GET', 'HEAD'].includes(req.method)) {
      // A web page elsewhere must not be able to change anything here.
      if (!ORIGINS.has(req.headers.origin || ''))
        throw new HttpError(403, 'Requests from other sites are not allowed.');
    }
    if (url.pathname.startsWith('/api/')) return await handleApi(req, res, url);
    if (req.method !== 'GET' && req.method !== 'HEAD')
      throw new HttpError(405, 'Method not allowed.');
    const hit = STATIC[url.pathname];
    if (!hit) throw notFound();
    const buf = await fs.readFile(hit[0]).catch(() => null);
    if (!buf) throw notFound();
    return send(res, 200, buf, hit[1]);
  } catch (e) {
    const status = e instanceof HttpError ? e.status : 500;
    if (status === 500) console.error(e);
    send(res, status, {
      error:
        e instanceof HttpError
          ? e.message
          : 'Something went wrong on the server.',
    });
  }
});

server.listen(PORT, HOST, () => {
  console.log(`Notes admin on http://${HOST}:${PORT}/`);
  console.log(`  repo      ${REPO}`);
  console.log(`  drafts    ${DRAFTS}`);
  console.log(`  published ${PUBLISHED}`);
  console.log(
    `  voice     ${VOICE}${VOICE_TOKEN ? ' (synced from Voicenotes)' : ''}`,
  );
  freshVoice();
  console.log(
    `  publish   ${publisher.remote}/${publisher.branch} (checks: ${process.env.PUBLISH_CHECK ?? 'pnpm check'})`,
  );
  console.log(`  access    ${ACCESS ? ACCESS.team : 'off (local only)'}`);
});
