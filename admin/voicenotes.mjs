/**
 * Pulls Ali's voice notes straight from Voicenotes (voicenotes.com) into a
 * private folder, one Markdown file per recording. The admin reads that folder
 * like before, so Obsidian is no longer needed.
 *
 * Env: VOICENOTES_TOKEN (the key the Voicenotes Obsidian integration uses).
 * Without it nothing syncs and the folder is read as it is.
 */
import fs from 'node:fs/promises';
import path from 'node:path';

const API = 'https://api.voicenotes.com/api/integrations/obsidian-sync';
const MAX_PAGES = 200;

/** One file name per recording, so an edited note replaces its old file. */
export function voiceFileName(r) {
  const day = String(r.created_at || '').slice(0, 10);
  const date = /^\d{4}-\d{2}-\d{2}$/.test(day) ? day : 'undated';
  const id = String(r.recording_id || r.id || '').replace(
    /[^A-Za-z0-9_-]/g,
    '',
  );
  return id ? `${date} ${id}.md` : null;
}

/** The Markdown file for one recording, in the shape parseVoice reads. */
export function voiceMarkdown(r) {
  const clean = (s) =>
    String(s ?? '')
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<[^>]+>/g, '')
      .trim();
  const title = clean(r.title).replace(/\s+/g, ' ') || 'Voice note';
  const tags = (r.tags || []).map((t) => t?.name).filter(Boolean);
  return [
    '---',
    `recording_id: ${JSON.stringify(String(r.recording_id || r.id || ''))}`,
    `created_at: ${JSON.stringify(String(r.created_at || ''))}`,
    `updated_at: ${JSON.stringify(String(r.updated_at || ''))}`,
    ...(tags.length ? [`tags: ${JSON.stringify(tags)}`] : []),
    '---',
    `# ${title}`,
    '',
    '## Transcript',
    '',
    clean(r.transcript),
    '',
  ].join('\n');
}

async function call(url, token, body) {
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      Authorization: `Bearer ${token}`,
      'X-API-KEY': token,
    },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(20_000),
  });
  if (!res.ok) throw new Error(`Voicenotes answered ${res.status}.`);
  return res.json();
}

/**
 * Fetch every recording changed since the last run and write it to `dir`.
 * Returns how many files were written.
 */
export async function syncVoicenotes({
  token,
  dir,
  fetchPage = call,
  pause = 400,
}) {
  await fs.mkdir(dir, { recursive: true });
  const stateFile = path.join(dir, '.sync-state.json');
  const state = JSON.parse(
    await fs.readFile(stateFile, 'utf8').catch(() => '{}'),
  );
  const body = {
    obsidian_deleted_recording_ids: [],
    last_synced_note_updated_at: state.last || null,
  };
  // A run that stopped half way (rate limit, network) goes on from that page.
  let latest = state.resume?.latest || state.last || '';
  let written = 0;
  let url = state.resume?.url?.startsWith(API)
    ? state.resume.url
    : `${API}/recordings`;
  for (let page = 0; url && page < MAX_PAGES; page++) {
    if (page && pause) await new Promise((r) => setTimeout(r, pause));
    let d;
    try {
      d = await fetchPage(url, token, body);
    } catch (e) {
      const resume = { url, latest };
      await fs.writeFile(
        stateFile,
        JSON.stringify({ last: state.last || '', resume }),
        'utf8',
      );
      e.written = written;
      throw e;
    }
    for (const r of d?.data || []) {
      const name = voiceFileName(r);
      if (!name) continue;
      const file = path.join(dir, name);
      if (path.dirname(path.resolve(file)) !== path.resolve(dir)) continue;
      const tmp = `${file}.${process.pid}.tmp`;
      await fs.writeFile(tmp, voiceMarkdown(r), 'utf8');
      await fs.rename(tmp, file);
      written++;
      if (String(r.updated_at || '') > latest) latest = String(r.updated_at);
    }
    const next = d?.links?.next;
    url = typeof next === 'string' && next.startsWith(API) ? next : null;
  }
  await fs.writeFile(stateFile, JSON.stringify({ last: latest }), 'utf8');
  return written;
}
