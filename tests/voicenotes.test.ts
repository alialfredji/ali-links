import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

import {
  syncVoicenotes,
  voiceFileName,
  voiceMarkdown,
} from '../admin/voicenotes.mjs';

const API = 'https://api.voicenotes.com/api/integrations/obsidian-sync';

const rec = (id: string, updated: string, title = 'A title') => ({
  recording_id: id,
  created_at: '2026-12-21T19:24:54.000000Z',
  updated_at: updated,
  title,
  transcript: 'Hello<br>world <b>there</b>',
  tags: [{ name: 'website' }],
});

describe('voicenotes sync', () => {
  it('names files by date and recording id only', () => {
    expect(voiceFileName(rec('ab/C1', 'x'))).toBe('2026-12-21 abC1.md');
    expect(voiceFileName({ title: 'no id' })).toBeNull();
    expect(
      voiceFileName({ recording_id: 'x1', created_at: '../../etc/x' }),
    ).toBe('undated x1.md');
  });

  it('writes the transcript without HTML', () => {
    const md = voiceMarkdown(rec('a1', 'x', 'Swim'));
    expect(md).toContain('# Swim');
    expect(md).toContain('## Transcript\n\nHello\nworld there');
  });

  it('follows pages, remembers the newest change, ignores foreign links', async () => {
    const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'vn-'));
    const seen: Array<{ url: string; last: unknown }> = [];
    const pages: Record<string, unknown> = {
      [`${API}/recordings`]: {
        data: [rec('a1', '2026-12-21T10:00:00Z')],
        links: { next: `${API}/recordings?page=2` },
      },
      [`${API}/recordings?page=2`]: {
        data: [rec('b2', '2026-12-21T12:00:00Z')],
        links: { next: 'https://evil.example/steal' },
      },
    };
    const fetchPage = async (url: string, _t: string, body: any) => {
      seen.push({ url, last: body.last_synced_note_updated_at });
      return pages[url];
    };
    const n = await syncVoicenotes({ token: 't', dir, fetchPage, pause: 0 });
    expect(n).toBe(2);
    expect(seen.map((s) => s.url)).toEqual(Object.keys(pages));
    expect((await fs.readdir(dir)).sort()).toEqual([
      '.sync-state.json',
      '2026-12-21 a1.md',
      '2026-12-21 b2.md',
    ]);
    await syncVoicenotes({
      token: 't',
      dir,
      fetchPage: async (url: string, _t: string, body: any) => {
        seen.push({ url, last: body.last_synced_note_updated_at });
        return { data: [], links: {} };
      },
    });
    expect(seen.at(-1)?.last).toBe('2026-12-21T12:00:00Z');
  });

  it('goes on from the page where a run stopped', async () => {
    const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'vn-'));
    const urls: string[] = [];
    let fail = true;
    const fetchPage = async (url: string) => {
      urls.push(url);
      if (url.endsWith('page=2') && fail) throw new Error('429');
      return url.endsWith('page=2')
        ? { data: [rec('b2', '2026-12-21T12:00:00Z')], links: {} }
        : {
            data: [rec('a1', '2026-12-21T10:00:00Z')],
            links: { next: `${API}/recordings?page=2` },
          };
    };
    await expect(
      syncVoicenotes({ token: 't', dir, fetchPage, pause: 0 }),
    ).rejects.toThrow('429');
    fail = false;
    expect(await syncVoicenotes({ token: 't', dir, fetchPage, pause: 0 })).toBe(
      1,
    );
    expect(urls.at(-1)).toBe(`${API}/recordings?page=2`);
    const state = JSON.parse(
      await fs.readFile(path.join(dir, '.sync-state.json'), 'utf8'),
    );
    expect(state).toEqual({ last: '2026-12-21T12:00:00Z' });
  });
});
