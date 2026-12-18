#!/usr/bin/env node
/**
 * Voice and safety linter for one published note (Markdown with front matter).
 *
 * errors   block a publish: long dashes, dot separators, "It's not X, it's Y",
 *          "Here's the thing", a private `sources:` list, things that look like
 *          keys, and any word from the private banned list.
 * warnings never block: buzzwords, hashtags, emoji.
 *
 * The private banned list (names that must never be public) lives outside git
 * in `drafts/banned-words.txt`, one word or phrase per line. It is read when
 * it exists, so the public repo never has to name them.
 *
 *   node scripts/lint-note.mjs src/content/notes/<slug>.md [...]
 */
import { readFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

export const SECRET_PATTERNS = [
  /-----BEGIN [A-Z ]*PRIVATE KEY-----/,
  /\bAKIA[0-9A-Z]{16}\b/,
  /\bgh[pousr]_[A-Za-z0-9]{30,}/,
  /\bgithub_pat_[A-Za-z0-9_]{20,}/,
  /\bsk-(?:ant-)?[A-Za-z0-9_-]{20,}/,
  /\bxox[abprs]-[A-Za-z0-9-]{10,}/,
  /\bAIza[0-9A-Za-z_-]{35}\b/,
];

/** Words and phrases from the private list. Empty when the file is missing. */
export function bannedWords(root = ROOT) {
  const file =
    process.env.BANNED_WORDS_FILE || path.join(root, 'drafts/banned-words.txt');
  if (!existsSync(file)) return [];
  return readFileSync(file, 'utf8')
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith('#'));
}

function frontMatter(text) {
  const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(text);
  return m ? { head: m[1], body: m[2] } : { head: '', body: text };
}

const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Lint one note. Returns plain-words problems. */
export function lintNote(text, { banned = bannedWords() } = {}) {
  const errors = [];
  const warnings = [];
  const { head, body } = frontMatter(String(text));
  const all = String(text);

  if (/^sources\s*:/m.test(head))
    errors.push('The front matter still has the private sources list.');
  if (/[—–]/.test(all)) errors.push('Long dash. Use a full stop or a comma.');
  if (/\s[·•]\s|\s\|\s(?![-:|])/.test(body.replace(/^\|.*\|$/gm, '')))
    errors.push('Dot separator (· or •). Use a new line, a comma or "and".');
  if (
    /\b(?:it|this|that)['’]?s not\b[^.!?\n]{0,60}[,;]\s*(?:it|this|that)['’]?s\b/i.test(
      body,
    )
  )
    errors.push('"It\'s not X, it\'s Y" pattern.');
  if (/here['’]?s the thing|here['’]?s what nobody tells you/i.test(body))
    errors.push('"Here\'s the thing" opener.');
  if (SECRET_PATTERNS.some((re) => re.test(all)))
    errors.push('Something that looks like a key or token.');
  for (const word of banned) {
    if (new RegExp(`\\b${escapeRe(word)}\\b`, 'i').test(all))
      errors.push(`A word from the private banned list: "${word}".`);
  }

  const buzz = body.match(
    /\b(leverag\w*|unlock\w*|unleash\w*|delv\w*|landscape|navigat\w*|game-changer|seamless\w*|agentic|harness)\b/gi,
  );
  if (buzz)
    warnings.push(
      `Buzzwords: ${[...new Set(buzz.map((w) => w.toLowerCase()))].join(', ')}.`,
    );
  if (/(^|\s)#[A-Za-z]\w+/.test(body.replace(/^#+\s.*$/gm, '')))
    warnings.push('Hashtag.');
  if (/\p{Extended_Pictographic}/u.test(body)) warnings.push('Emoji.');
  return { errors, warnings };
}

// CLI
if (
  process.argv[1] &&
  fileURLToPath(import.meta.url) === path.resolve(process.argv[1])
) {
  let failed = false;
  for (const file of process.argv.slice(2)) {
    const { errors, warnings } = lintNote(readFileSync(file, 'utf8'));
    for (const e of errors) console.error(`${file}: ${e}`);
    for (const w of warnings) console.warn(`${file}: (warning) ${w}`);
    if (errors.length) failed = true;
  }
  process.exit(failed ? 1 : 0);
}
