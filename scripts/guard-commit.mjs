#!/usr/bin/env node
/**
 * Draft-leak guard. Stops private files from reaching the public repo.
 *
 *   node scripts/guard-commit.mjs          staged files (the pre-commit hook)
 *   node scripts/guard-commit.mjs --all    every tracked file (CI)
 *
 * Blocks:
 * - anything under drafts/ (private drafts and rules)
 * - any file named PRIVATE-RULES*
 * - .env files (except .env.example)
 * - a published note whose front matter still has `sources:`
 * - with the private list present (drafts/banned-words.txt, local only):
 *   any staged text that contains one of its words
 */
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { bannedWords } from './lint-note.mjs';

const all = process.argv.includes('--all');
const git = (...args) =>
  execFileSync('git', args, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });

/** Problems for one path and (optional) content. Exported for tests. */
export function checkFile(file, content, banned = []) {
  const problems = [];
  const base = path.posix.basename(file);
  if (/^drafts\//.test(file) || /(^|\/)drafts\/notes\//.test(file))
    problems.push('is a private draft (drafts/ is never committed)');
  if (/^PRIVATE-RULES/i.test(base)) problems.push('is a private rules file');
  if (/^\.env(\..+)?$/.test(base) && base !== '.env.example')
    problems.push('is an .env file');
  if (content != null && /^src\/content\/notes\/.+\.md$/.test(file)) {
    const head = /^---\r?\n([\s\S]*?)\r?\n---/.exec(content)?.[1] ?? '';
    if (/^sources\s*:/m.test(head))
      problems.push(
        'still has the private `sources:` list in its front matter',
      );
  }
  if (content != null && banned.length && !/^drafts\//.test(file)) {
    for (const word of banned) {
      const re = new RegExp(
        `\\b${word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`,
        'i',
      );
      if (re.test(content))
        problems.push(
          `contains a word from the private banned list ("${word}")`,
        );
    }
  }
  return problems;
}

function main() {
  const files = (
    all
      ? git('ls-files', '-z')
      : git('diff', '--cached', '--name-only', '-z', '--diff-filter=ACMR')
  )
    .split('\0')
    .filter(Boolean);
  // The banned list is private and local; CI has no copy, so it only runs here.
  const banned = all
    ? []
    : bannedWords(git('rev-parse', '--show-toplevel').trim());
  if (!all && !banned.length)
    console.warn(
      'guard: no private word list (drafts/banned-words.txt), so names are not checked.',
    );
  const found = [];
  for (const file of files) {
    let content = null;
    if (/\.(md|mdx|ts|tsx|js|mjs|astro|json|ya?ml|txt|html|css)$/.test(file)) {
      try {
        content = all ? git('show', `HEAD:${file}`) : git('show', `:${file}`);
      } catch {
        content = null;
      }
    }
    for (const p of checkFile(file, content, banned))
      found.push(`  ${file} ${p}`);
  }
  if (found.length) {
    console.error(
      `Blocked: private content would reach the public repo.\n${found.join('\n')}\n` +
        'Unstage these files (git restore --staged <file>) or fix them.',
    );
    process.exit(1);
  }
  if (all) console.log(`guard: ${files.length} tracked files are clean`);
}

if (
  process.argv[1] &&
  fileURLToPath(import.meta.url) === path.resolve(process.argv[1])
)
  main();
