/**
 * Site text: edit the words and on/off switches in the site's data files
 * without touching their code.
 *
 * A file is scanned for its literal values: quoted strings and true/false.
 * Only those can change. Keys, imports, types, comments and template strings
 * stay exactly as they are, so a saved file is the same code with new words.
 * After a save the publish flow runs `pnpm check` (types and content), and
 * the change is reverted if that fails.
 *
 * Which files: `admin/site-files.json`, a list of globs. Only files that
 * exist are shown.
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';

/** Every literal value in a TS/JS/JSON source, with its position. */
export function scanValues(src) {
  const out = [];
  let i = 0;
  const n = src.length;
  const lineAt = (pos) => src.slice(0, pos).split('\n').length;
  let prev = ''; // previous significant char
  let prevWord = '';
  // Inside an `interface` or `type` declaration nothing is a value.
  let depth = 0;
  let typeMode = false;
  while (i < n) {
    const c = src[i];
    // comments
    if (c === '/' && src[i + 1] === '/') {
      i = src.indexOf('\n', i);
      if (i < 0) break;
      continue;
    }
    if (c === '/' && src[i + 1] === '*') {
      const end = src.indexOf('*/', i + 2);
      i = end < 0 ? n : end + 2;
      continue;
    }
    // template strings: skipped whole (they may hold code)
    if (c === '`') {
      let j = i + 1;
      while (j < n && src[j] !== '`') j += src[j] === '\\' ? 2 : 1;
      i = j + 1;
      prev = '`';
      continue;
    }
    if (c === "'" || c === '"') {
      let j = i + 1;
      let value = '';
      let ok = true;
      while (j < n && src[j] !== c) {
        if (src[j] === '\n') {
          ok = false;
          break;
        }
        if (src[j] === '\\') {
          const e = src[j + 1];
          const map = {
            n: '\n',
            t: '\t',
            r: '\r',
            '\\': '\\',
            "'": "'",
            '"': '"',
          };
          if (e === 'u' && /^[0-9a-fA-F]{4}$/.test(src.slice(j + 2, j + 6))) {
            value += String.fromCharCode(parseInt(src.slice(j + 2, j + 6), 16));
            j += 6;
            continue;
          }
          value += map[e] ?? e;
          j += 2;
          continue;
        }
        value += src[j++];
      }
      const end = j + 1;
      // What follows: a ":" means this is a key, not a value.
      let k = end;
      while (k < n && /[ \t]/.test(src[k])) k++;
      const isKey = src[k] === ':' && prev !== '?';
      const inType = src[k] === '|' || prev === '|';
      const isImport = prevWord === 'from' || prevWord === 'import';
      if (ok && !isKey && !inType && !isImport && !typeMode) {
        out.push({
          start: i,
          end,
          quote: c,
          kind: 'string',
          value,
          line: lineAt(i),
          key: keyBefore(src, i),
        });
      }
      i = end;
      prev = c;
      continue;
    }
    if (/[A-Za-z_$]/.test(c)) {
      let j = i;
      while (j < n && /[\w$]/.test(src[j])) j++;
      const word = src.slice(i, j);
      if (depth === 0 && (word === 'interface' || word === 'type'))
        typeMode = true;
      if ((word === 'true' || word === 'false') && prev === ':' && !typeMode) {
        out.push({
          start: i,
          end: j,
          kind: 'boolean',
          value: word === 'true',
          line: lineAt(i),
          key: keyBefore(src, i),
        });
      }
      prevWord = word;
      prev = 'w';
      i = j;
      continue;
    }
    if (c === '{') depth++;
    if (c === '}') {
      depth = Math.max(0, depth - 1);
      if (depth === 0) typeMode = false;
    }
    if (c === ';' && depth === 0) typeMode = false;
    if (!/\s/.test(c)) {
      prev = c;
      prevWord = '';
    }
    i++;
  }
  return out.map((v, index) => ({ ...v, index }));
}

/** The property name a value belongs to, for labels ("headline", "shop"). */
function keyBefore(src, pos) {
  const before = src.slice(Math.max(0, pos - 4000), pos);
  const m = /(?:^|[\s{,])['"]?([A-Za-z_$][\w$-]*)['"]?\s*:\s*\[?\s*$/.exec(
    before,
  );
  if (m) return m[1];
  // inside an array: name the array
  const arr = /([A-Za-z_$][\w$]*)['"]?\s*:\s*\[[^\][{}]*$/.exec(before);
  return arr ? `${arr[1]}[]` : '';
}

function quote(value, q, json) {
  let s = String(value)
    .replace(/\\/g, '\\\\')
    .replace(/\n/g, '\\n')
    .replace(/\r/g, '')
    .replace(/\t/g, '\\t');
  if (json || q === '"') s = s.replace(/"/g, '\\"');
  else s = s.replace(/'/g, "\\'");
  return `${json ? '"' : q}${s}${json ? '"' : q}`;
}

/** Apply [{index, value}] changes. Returns the new source. */
export function applyChanges(src, changes, { json = false } = {}) {
  const values = scanValues(src);
  const byIndex = new Map(values.map((v) => [v.index, v]));
  const edits = [];
  for (const ch of changes) {
    const v = byIndex.get(ch.index);
    if (!v) throw new Error(`Unknown field ${ch.index}.`);
    if (v.kind === 'boolean') {
      if (typeof ch.value !== 'boolean')
        throw new Error(`Field ${v.key || ch.index} is an on/off switch.`);
      edits.push([v.start, v.end, ch.value ? 'true' : 'false']);
    } else {
      if (typeof ch.value !== 'string')
        throw new Error(`Field ${v.key || ch.index} needs text.`);
      if (ch.value.length > 5000) throw new Error('That text is too long.');
      edits.push([v.start, v.end, quote(ch.value, v.quote, json)]);
    }
  }
  edits.sort((a, b) => b[0] - a[0]);
  let out = src;
  for (const [s, e, text] of edits) out = out.slice(0, s) + text + out.slice(e);
  // The code around the values must be unchanged.
  const after = scanValues(out);
  if (after.length !== values.length)
    throw new Error('The edit changed the file shape. Nothing was saved.');
  if (json) JSON.parse(out);
  return out;
}

export const hashOf = (text) =>
  crypto.createHash('sha256').update(text).digest('hex').slice(0, 16);

function globToRe(glob) {
  return new RegExp(
    `^${glob
      .split('*')
      .map((p) => p.replace(/[.+?^${}()|[\]\\]/g, '\\$&'))
      .join('[^/]*')}$`,
  );
}

/** Editable site files, from admin/site-files.json. */
export async function siteFiles(repo, configFile) {
  const conf = JSON.parse(await fs.readFile(configFile, 'utf8'));
  const deny = (conf.exclude || []).map(globToRe);
  const out = [];
  for (const entry of conf.files || []) {
    const dir = path.posix.dirname(entry.glob);
    const re = globToRe(entry.glob);
    const names = await fs.readdir(path.join(repo, dir)).catch(() => []);
    for (const name of names.sort()) {
      const rel = `${dir}/${name}`;
      if (!re.test(rel) || deny.some((d) => d.test(rel))) continue;
      if (out.some((f) => f.path === rel)) continue;
      out.push({
        path: rel,
        label: entry.labels?.[name] || name.replace(/\.(ts|json)$/, ''),
        group: entry.group || '',
      });
    }
  }
  return out;
}

export function isAllowedSiteFile(list, rel) {
  return list.some((f) => f.path === rel);
}
