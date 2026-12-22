/* Notes admin UI. Plain JS, no build step. Talks to admin/server.mjs. */
import {
  icon as kitIcon,
  openSheet,
  closeSheet,
  sheetOpen,
  toast,
  slideIn,
  isMobile,
} from './kit.js';

/* ── helpers ─────────────────────────────────────────────── */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) =>
  String(s ?? '').replace(
    /[&<>"']/g,
    (c) =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[
        c
      ],
  );

const EXTRA = {
  'arrow-left': 'M19 12H5M11 18l-6-6 6-6',
  sparkles:
    'M12 3l1.6 4.4L18 9l-4.4 1.6L12 15l-1.6-4.4L6 9l4.4-1.6zM18.5 15l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z',
  mic: 'M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM5 11a7 7 0 0 0 14 0M12 18v3',
  terminal: 'M4 17l6-6-6-6M12 19h8',
  file: 'M14 3H6v18h12V7zM14 3v4h4M9 13h6M9 17h4',
  upload: 'M12 19V5M5 12l7-7 7 7',
};
const icon = (name, size = 20) =>
  EXTRA[name]
    ? `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${(28.8 / size).toFixed(2)}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${EXTRA[name]}"/></svg>`
    : kitIcon(name, size);

async function api(path, { method = 'GET', body } = {}) {
  let res;
  try {
    res = await fetch(path, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : {},
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error('Could not reach the admin server. Is it running?');
  }
  let data = null;
  try {
    data = await res.json();
  } catch {}
  if (!res.ok)
    throw new Error(data?.error || `Something went wrong (${res.status}).`);
  return data;
}

const fmtDate = (d) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(d || '')) return d || '';
  const [y, m, day] = d.split('-').map(Number);
  return new Date(y, m - 1, day).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};
const fmtTime = (s) =>
  `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
const plural = (n, one, many = one + 's') => `${n} ${n === 1 ? one : many}`;
const countWords = (s) =>
  String(s || '')
    .split(/\s+/)
    .filter(Boolean).length;
const TOPICS = ['Building', 'Tools', 'Business', 'Writing', 'Life'];

function grow(el) {
  if (!el) return;
  el.style.height = 'auto';
  el.style.height = el.scrollHeight + 'px';
}

/* ── Markdown preview (small, safe: everything is escaped first) ── */
function inline(s) {
  const codes = [];
  let t = esc(s).replace(
    /`([^`]+)`/g,
    (_, c) => `\u0000${codes.push(c) - 1}\u0000`,
  );
  t = t
    .replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, '$1')
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, text, url) => {
      const u = url.replace(/&amp;/g, '&');
      return /^(https?:|mailto:|\/|#)/i.test(u)
        ? `<a href="${esc(u)}" target="_blank" rel="noopener">${text}</a>`
        : text;
    })
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[^*\w])\*([^*\n]+)\*/g, '$1<em>$2</em>')
    .replace(/(^|[^_\w])_([^_\n]+)_(?!\w)/g, '$1<em>$2</em>');
  return t.replace(/\u0000(\d+)\u0000/g, (_, i) => `<code>${codes[i]}</code>`);
}

function markdown(src) {
  const lines = String(src || '')
    .replace(/\r\n?/g, '\n')
    .split('\n');
  const out = [];
  const isBlock = (l) =>
    /^(#{1,6}\s|>|```|\s*[-*+]\s+|\s*\d+[.)]\s+|(-{3,}|\*{3,})\s*$)/.test(l);
  for (let i = 0; i < lines.length;) {
    const l = lines[i];
    if (!l.trim()) {
      i++;
      continue;
    }
    if (/^```/.test(l)) {
      const code = [];
      for (i++; i < lines.length && !/^```/.test(lines[i]); i++)
        code.push(lines[i]);
      i++;
      out.push(`<pre><code>${esc(code.join('\n'))}</code></pre>`);
      continue;
    }
    let m;
    if ((m = /^(#{1,6})\s+(.*)$/.exec(l))) {
      const n = Math.min(4, Math.max(2, m[1].length));
      out.push(`<h${n}>${inline(m[2])}</h${n}>`);
      i++;
      continue;
    }
    if (/^(-{3,}|\*{3,})\s*$/.test(l)) {
      out.push('<hr>');
      i++;
      continue;
    }
    if (/^>/.test(l)) {
      const q = [];
      for (; i < lines.length && /^>/.test(lines[i]); i++)
        q.push(lines[i].replace(/^>\s?/, ''));
      out.push(`<blockquote>${markdown(q.join('\n'))}</blockquote>`);
      continue;
    }
    const ul = /^\s*[-*+]\s+/,
      ol = /^\s*\d+[.)]\s+/;
    if (ul.test(l) || ol.test(l)) {
      const re = ul.test(l) ? ul : ol;
      const tag = re === ul ? 'ul' : 'ol';
      const items = [];
      for (
        ;
        i < lines.length &&
        (re.test(lines[i]) || (/^\s{2,}\S/.test(lines[i]) && items.length));
        i++
      ) {
        if (re.test(lines[i])) items.push(lines[i].replace(re, ''));
        else items[items.length - 1] += ' ' + lines[i].trim();
      }
      out.push(
        `<${tag}>${items.map((x) => `<li>${inline(x)}</li>`).join('')}</${tag}>`,
      );
      continue;
    }
    const p = [];
    for (; i < lines.length && lines[i].trim() && !isBlock(lines[i]); i++)
      p.push(lines[i].trim());
    if (!p.length) {
      p.push(l);
      i++;
    }
    out.push(`<p>${inline(p.join(' '))}</p>`);
  }
  return out.join('\n');
}

/* ── state ───────────────────────────────────────────────── */
const S = {
  view: null, // 'list' | 'edit' | 'site' | 'site-file'
  ship: null, // the last publish (checks, commit, push)
  site: null,
  posts: [],
  projects: [],
  tab: 'drafts',
  q: '',
  editor: null,
  job: null,
  dw: {
    ask: '',
    kind: 'note',
    project: '',
    voicenotes: new Map(),
    sessions: new Map(),
  },
};
const view = () => $('#view');
const projectName = (slug) =>
  S.projects.find((p) => p.slug === slug)?.name || slug;

async function loadProjects() {
  if (S.projects.length) return;
  try {
    S.projects = (await api('/api/projects')).projects;
  } catch {}
}

/* ── list view ───────────────────────────────────────────── */
function sourceHint(types) {
  if (!types?.length) return '';
  const v = types.filter((t) => /voice/i.test(t)).length;
  const s = types.filter((t) => /session/i.test(t)).length;
  const o = types.length - v - s;
  if (v && !s && !o)
    return v === 1 ? 'From a voice note' : `From ${v} voice notes`;
  if (s && !v && !o) return s === 1 ? 'From a session' : `From ${s} sessions`;
  const bits = [];
  if (v) bits.push(plural(v, 'voice note'));
  if (s) bits.push(plural(s, 'session'));
  if (o) bits.push(plural(o, 'other source'));
  const last = bits.pop();
  return `From ${bits.length ? `${bits.join(', ')} and ${last}` : last}`;
}

function rowHtml(p) {
  const meta = [
    fmtDate(p.date),
    p.kind === 'story' ? 'Story' : 'Note',
    p.project ? projectName(p.project) : '',
  ]
    .filter(Boolean)
    .join(', ');
  const hint = sourceHint(p.sourceTypes);
  const hintIcon =
    /session/.test(hint) && !/voice/.test(hint) ? 'terminal' : 'mic';
  return `<a class="row enter" href="#/edit/${esc(p.slug)}">
    <span class="row-main">
      <span class="row-title">${esc(p.title)}</span>
      <span class="row-meta num">${esc(meta)}</span>
      ${hint ? `<span class="row-hint">${icon(hintIcon, 16)}${esc(hint)}</span>` : ''}
      ${p.error ? `<span class="row-hint bad">Frontmatter has an error</span>` : ''}
    </span>
    ${icon('chevron-right', 16)}
  </a>`;
}

function renderRows() {
  const box = $('#rows');
  if (!box) return;
  const drafts = S.tab === 'drafts';
  const q = S.q.trim().toLowerCase();
  const all = S.posts.filter((p) => p.draft === drafts);
  const shown = q
    ? all.filter((p) =>
        `${p.title} ${p.summary} ${p.project} ${p.topics.join(' ')}`
          .toLowerCase()
          .includes(q),
      )
    : all;
  if (shown.length) {
    box.innerHTML = `<div class="group rows">${shown.map(rowHtml).join('')}</div>`;
  } else if (q) {
    box.innerHTML = `<div class="empty"><p>No notes match "${esc(S.q)}".</p><button type="button" class="btn btn-soft" data-act="clear">Clear search</button></div>`;
  } else if (drafts) {
    box.innerHTML = `<div class="empty"><p>No drafts yet.</p><button type="button" class="add-row" data-act="new">${icon('plus', 16)} New note</button></div>`;
  } else {
    box.innerHTML = `<div class="empty"><p>Nothing published yet. Open a draft and press Publish.</p></div>`;
  }
  const counts = {
    drafts: S.posts.filter((p) => p.draft).length,
    published: S.posts.filter((p) => !p.draft).length,
  };
  $$('[data-tab]').forEach((b) => {
    b.setAttribute('aria-pressed', String(b.dataset.tab === S.tab));
    $('.count', b).textContent = counts[b.dataset.tab];
  });
}

async function showList(tab) {
  if (tab) S.tab = tab;
  if (S.view !== 'list') {
    S.view = 'list';
    S.editor = null;
    view().innerHTML = `
      <header class="topbar">
        <h1>Notes</h1>
        <a class="btn btn-ghost site-link" href="#/site">Site text</a>
        <div class="head-actions">
          <button type="button" class="btn btn-secondary" data-act="draft">${icon('sparkles', 16)}Draft with Claude</button>
          <button type="button" class="btn btn-primary" data-act="new">${icon('plus', 16)}New note<kbd class="kbd-inv">N</kbd></button>
        </div>
      </header>
      <div id="job-slot"></div>
      <div class="list-tools">
        <div class="seg" role="group" aria-label="Show">
          <button type="button" data-tab="drafts" aria-pressed="true">Drafts <span class="count num">0</span></button>
          <button type="button" data-tab="published" aria-pressed="false">Published <span class="count num">0</span></button>
        </div>
        <label class="search">${icon('search', 16)}<input class="input" type="search" id="q" placeholder="Search notes" aria-label="Search notes" enterkeyhint="search" autocomplete="off" value="${esc(S.q)}"></label>
      </div>
      <div id="rows"><div class="group rows">${'<div class="row"><span class="skel sk sk-60"></span></div>'.repeat(3)}</div></div>
      <div class="dock">
        <button type="button" class="btn btn-secondary btn-lg" data-act="draft">${icon('sparkles', 16)}Draft with Claude</button>
        <button type="button" class="btn btn-primary btn-lg" data-act="new">${icon('plus', 16)}New note</button>
      </div>`;
    $('#q').addEventListener('input', (e) => {
      S.q = e.target.value;
      renderRows();
    });
    slideIn(view(), -1);
  }
  renderRows();
  renderJobPill();
  try {
    await loadProjects();
    S.posts = (await api('/api/posts')).posts;
    renderRows();
  } catch (e) {
    $('#rows').innerHTML = `<div class="verdict bad">${esc(e.message)}</div>`;
  }
}

/* ── editor ──────────────────────────────────────────────── */
function formState() {
  const ed = S.editor;
  return {
    data: {
      title: $('#f-title').value.trim(),
      date: $('#f-date').value,
      summary: $('#f-summary').value.trim(),
      kind: $('#f-kind [aria-pressed="true"]')?.dataset.v || 'note',
      project: $('#f-project').value,
      topics: $$('#f-topics [aria-pressed="true"]').map((b) => b.dataset.v),
      origin: $('#f-origin').value.trim(),
      link: $('#f-link').value.trim(),
      ...(ed.post.draft && ed.post.data.sources
        ? { sources: ed.post.data.sources }
        : {}),
    },
    body: $('#f-body').value,
  };
}
const snapshot = () => JSON.stringify(formState());

function markDirty() {
  const ed = S.editor;
  if (!ed) return;
  ed.dirty = snapshot() !== ed.saved;
  const btn = $('#save');
  btn.className = `btn ${ed.dirty ? 'btn-primary' : 'btn-soft'}`;
  btn.innerHTML = ed.dirty ? 'Save' : `${icon('check', 16)}Saved`;
  $('#unsaved').hidden = !ed.dirty;
  $('#wc').textContent = plural(countWords($('#f-body').value), 'word');
}

function sourcesHtml(post) {
  const list = post.data.sources || [];
  if (!post.draft) return '';
  return `<section class="side-sec">
    <h2 class="group-label">Sources</h2>
    ${
      list.length
        ? `<div class="group">${list
            .map(
              (s) => `<div class="src">
                <span class="ic">${icon(/session/i.test(s.type) ? 'terminal' : 'mic', 16)}</span>
                <span class="src-main"><span class="src-label">${esc(s.label)}</span>
                <span class="src-meta num">${esc([s.type, fmtDate(s.date)].filter(Boolean).join(', '))}</span></span>
              </div>`,
            )
            .join('')}</div>
          <p class="note-line">Private. Removed when you publish.</p>`
        : `<p class="note-line">Written by hand.</p>`
    }
  </section>`;
}

function renderEditor() {
  const ed = S.editor;
  const p = ed.post;
  const d = p.data;
  const projOpts = ['<option value="">None</option>']
    .concat(
      S.projects.map(
        (x) =>
          `<option value="${esc(x.slug)}" ${x.slug === d.project ? 'selected' : ''}>${esc(x.name)}</option>`,
      ),
    )
    .concat(
      d.project && !S.projects.some((x) => x.slug === d.project)
        ? [
            `<option value="${esc(d.project)}" selected>${esc(d.project)}</option>`,
          ]
        : [],
    )
    .join('');
  const topics = [
    ...new Set([
      ...TOPICS,
      ...S.posts.flatMap((p) => p.topics || []),
      ...(d.topics || []),
    ]),
  ];
  view().innerHTML = `
    <header class="topbar ed-top">
      <a class="btn btn-ghost btn-icon" href="#/${p.draft ? '' : 'published'}" aria-label="Back to notes">${icon('arrow-left')}</a>
      <span class="badge ${p.draft ? '' : 'ok'}">${p.draft ? 'Draft' : 'Published'}</span>
      <span class="unsaved" id="unsaved" hidden>Unsaved</span>
      <span class="grow"></span>
      <button type="button" id="save" class="btn btn-soft">Save</button>
      ${
        p.draft
          ? `<button type="button" class="btn btn-primary desk-only" data-act="publish">${icon('upload', 16)}Publish</button>`
          : `<button type="button" class="btn btn-secondary desk-only" data-act="unpublish">Unpublish</button>`
      }
    </header>
    <div id="ship-slot" class="ship-slot"></div>
    ${p.error ? `<div class="verdict bad">${esc(p.error)}</div>` : ''}
    <div class="ed">
      <section class="ed-main">
        <div class="mode-row">
          <div class="seg" role="group" aria-label="Mode" id="mode">
            <button type="button" data-mode="write" aria-pressed="true">Write</button>
            <button type="button" data-mode="preview" aria-pressed="false">Preview</button>
          </div>
          <span class="wc num" id="wc"></span>
        </div>
        <div class="paper" id="paper">
          <textarea id="f-title" class="ed-title" rows="1" placeholder="Title" aria-label="Title" enterkeyhint="next">${esc(d.title)}</textarea>
          <textarea id="f-body" class="ed-body" placeholder="Write in Markdown." aria-label="Note text">${esc(p.body)}</textarea>
        </div>
        <article class="paper prose" id="preview" hidden></article>
      </section>
      <aside class="ed-side">
        <section class="side-sec">
          <h2 class="group-label">Details</h2>
          <div class="fields">
            <div class="field"><label class="label" for="f-date">Date</label>
              <input class="input" type="date" id="f-date" value="${esc(d.date)}" required></div>
            <div class="field"><span class="label" id="l-kind">Kind</span>
              <div class="seg" role="group" aria-labelledby="l-kind" id="f-kind">
                <button type="button" data-v="note" aria-pressed="${d.kind !== 'story'}">Note</button>
                <button type="button" data-v="story" aria-pressed="${d.kind === 'story'}">Story</button>
              </div></div>
            <div class="field"><label class="label" for="f-project">Project</label>
              <select class="input" id="f-project">${projOpts}</select></div>
            <div class="field"><span class="label" id="l-topics">Topics</span>
              <div class="chip-wrap" role="group" aria-labelledby="l-topics" id="f-topics">
                ${topics.map((t) => `<button type="button" class="chip" data-v="${esc(t)}" aria-pressed="${(d.topics || []).includes(t)}">${esc(t)}</button>`).join('')}
              </div>
              <input class="input" id="f-topic-new" type="text" maxlength="30" placeholder="Add a topic, then press Enter" aria-label="New topic" enterkeyhint="done" autocomplete="off"></div>
            <div class="field"><label class="label" for="f-summary">Summary</label>
              <textarea class="input textarea" id="f-summary" rows="2" placeholder="One line for lists and previews">${esc(d.summary)}</textarea></div>
            <div class="field"><label class="label" for="f-origin">Origin</label>
              <input class="input" id="f-origin" value="${esc(d.origin)}" placeholder="Started as a voice note." autocomplete="off"></div>
            <div class="field"><label class="label" for="f-link">Link</label>
              <input class="input" id="f-link" type="url" inputmode="url" value="${esc(d.link)}" placeholder="https://" autocomplete="off"></div>
          </div>
        </section>
        ${sourcesHtml(p)}
        <section class="side-sec actions" id="actions">
          ${
            p.draft
              ? `<button type="button" class="btn btn-primary btn-lg btn-block phone-only" data-act="publish">${icon('upload', 16)}Publish</button>
                 <div id="del-slot"><button type="button" class="btn btn-ghost btn-block danger" data-act="ask-delete">${icon('trash', 16)}Delete draft</button></div>`
              : `<button type="button" class="btn btn-secondary btn-lg btn-block" data-act="unpublish">Move back to drafts</button>
                 <p class="note-line">Saving a published note puts the change live. It runs the checks, commits and pushes to GitHub.</p>`
          }
        </section>
      </aside>
    </div>`;

  ed.saved = snapshot();
  markDirty();
  if (S.ship) renderShip();
  const title = $('#f-title'),
    body = $('#f-body');
  requestAnimationFrame(() => [title, body, $('#f-summary')].forEach(grow));
  document.fonts?.ready.then(() =>
    [title, body, $('#f-summary')].forEach(grow),
  );
  title.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      body.focus();
    }
  });
}

async function showEditor(slug) {
  if (S.editor?.slug !== slug) S.ship = null;
  S.view = 'edit';
  view().innerHTML = `<div class="topbar"><span class="skel sk sk-40"></span></div><div class="paper"><span class="skel sk sk-title"></span><span class="skel sk sk-line"></span></div>`;
  try {
    await loadProjects();
    const post = await api(`/api/posts/${encodeURIComponent(slug)}`);
    S.editor = { slug, post, saved: '', dirty: false };
    renderEditor();
    slideIn(view(), 1);
  } catch (e) {
    S.editor = null;
    view().innerHTML = `<header class="topbar"><a class="btn btn-ghost btn-icon" href="#/" aria-label="Back to notes">${icon('arrow-left')}</a></header>
      <div class="empty"><p>${esc(e.message)}</p><a class="btn btn-soft" href="#/">Back to notes</a></div>`;
  }
}

async function save({ quiet = false } = {}) {
  const ed = S.editor;
  if (!ed) return true;
  if (!ed.dirty) {
    if (!quiet) toast('Saved');
    return true;
  }
  const state = formState();
  if (!state.data.title) {
    toast('The note needs a title.');
    $('#f-title').focus();
    return false;
  }
  try {
    const { ship, ...post } = await api(
      `/api/posts/${encodeURIComponent(ed.slug)}`,
      { method: 'PUT', body: state },
    );
    ed.post = post;
    ed.saved = snapshot();
    markDirty();
    if (ship) watchShip(ship);
    else if (!quiet) toast('Saved');
    return true;
  } catch (e) {
    toast(e.message);
    return false;
  }
}

async function publish() {
  const ed = S.editor;
  if (!(await save({ quiet: true }))) return;
  try {
    const { ship, ...post } = await api(
      `/api/posts/${encodeURIComponent(ed.slug)}/publish`,
      { method: 'POST', body: {} },
    );
    ed.post = post;
    S.ship = ship;
    renderEditor();
    history.replaceState(null, '', `#/edit/${ed.slug}`);
    watchShip(ship);
  } catch (e) {
    toast(e.message);
  }
}

async function unpublish() {
  const ed = S.editor;
  if (!(await save({ quiet: true }))) return;
  try {
    const { ship, ...post } = await api(
      `/api/posts/${encodeURIComponent(ed.slug)}/unpublish`,
      { method: 'POST', body: {} },
    );
    ed.post = post;
    S.ship = ship;
    renderEditor();
    watchShip(ship);
  } catch (e) {
    toast(e.message);
  }
}

function askDelete() {
  $('#del-slot').innerHTML =
    `<div class="confirm" role="group" aria-label="Delete draft">
    <p>Delete this draft? This can't be undone.</p>
    <div class="confirm-btns">
      <button type="button" class="btn btn-soft" data-act="keep">Keep</button>
      <button type="button" class="btn btn-danger" data-act="delete">Delete</button>
    </div></div>`;
  $('[data-act="keep"]').focus();
}

async function del() {
  const ed = S.editor;
  try {
    await api(`/api/posts/${encodeURIComponent(ed.slug)}`, {
      method: 'DELETE',
    });
    S.editor = null;
    S.posts = S.posts.filter((p) => p.slug !== ed.slug || !p.draft);
    location.hash = '#/';
    toast('Draft deleted');
  } catch (e) {
    toast(e.message);
  }
}

function setMode(mode) {
  $$('#mode button').forEach((b) =>
    b.setAttribute('aria-pressed', String(b.dataset.mode === mode)),
  );
  const prev = $('#preview');
  if (mode === 'preview') {
    const s = formState();
    prev.innerHTML = `<h1>${esc(s.data.title || 'Untitled')}</h1>${
      s.data.summary ? `<p class="lede-s">${esc(s.data.summary)}</p>` : ''
    }${markdown(s.body) || '<p class="muted">Nothing written yet.</p>'}`;
  }
  prev.hidden = mode !== 'preview';
  $('#paper').hidden = mode === 'preview';
  if (mode === 'write') grow($('#f-body'));
}

/* ── New note sheet ──────────────────────────────────────── */
function openNewSheet() {
  openSheet({
    title: 'New note',
    body: `<form id="new-form" class="field"><label class="label" for="new-title">Title</label>
      <input class="input" id="new-title" placeholder="What is it about?" autocomplete="off" enterkeyhint="go" required></form>`,
    foot: `<button type="submit" form="new-form" class="btn btn-primary btn-lg">Create draft</button>`,
    onClose: () =>
      location.hash === '#/new' && history.replaceState(null, '', '#/'),
  });
  $('#new-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const title = $('#new-title').value.trim();
    if (!title) {
      $('#new-title').setAttribute('aria-invalid', 'true');
      $('#new-title').focus();
      return;
    }
    const btn = $('.sheet-foot .btn');
    btn.disabled = true;
    try {
      const post = await api('/api/posts', { method: 'POST', body: { title } });
      await closeSheet();
      location.hash = `#/edit/${post.slug}`;
    } catch (err) {
      btn.disabled = false;
      toast(err.message);
    }
  });
}

/* ── Draft with Claude sheet ─────────────────────────────── */
const PICK_LIMIT = 4;

function pickerHtml(kind, label, placeholder) {
  return `<section class="picker" data-picker="${kind}">
    <div class="picker-head"><h3 class="label">${label}</h3><span class="picked-count num"></span></div>
    <div class="picked" aria-label="Picked ${label.toLowerCase()}"></div>
    <label class="search">${icon('search', 16)}<input class="input" type="search" placeholder="${placeholder}" aria-label="${placeholder}" enterkeyhint="search" autocomplete="off"></label>
    <div class="results"></div>
  </section>`;
}

function renderPicked(kind) {
  const sec = $(`[data-picker="${kind}"]`);
  if (!sec) return;
  const map = S.dw[kind];
  $('.picked', sec).innerHTML = [...map.values()]
    .map(
      (
        x,
      ) => `<button type="button" class="chip chip-x" data-unpick="${esc(x.key)}" aria-label="Remove ${esc(x.title)}">
        <span>${esc(x.title)}</span>${icon('x', 16)}</button>`,
    )
    .join('');
  $('.picked-count', sec).textContent = map.size ? `${map.size} picked` : '';
  $$('input[type="checkbox"]', sec).forEach(
    (c) => (c.checked = map.has(c.value)),
  );
}

function renderResults(kind, results, all = false) {
  const sec = $(`[data-picker="${kind}"]`);
  if (!sec) return;
  const box = $('.results', sec);
  sec._results = results;
  if (!results.length) {
    box.innerHTML = `<p class="note-line">Nothing found.</p>`;
    return;
  }
  const shown = all ? results : results.slice(0, PICK_LIMIT);
  box.innerHTML =
    `<div class="group">${shown
      .map((r) => {
        const key = kind === 'voicenotes' ? r.file : r.id;
        const where =
          kind === 'sessions' && r.dir
            ? r.dir.split('/').filter(Boolean).pop()
            : '';
        const meta = [fmtDate(r.date), where].filter(Boolean).join(', ');
        return `<label class="pick">
          <input type="checkbox" value="${esc(key)}" ${S.dw[kind].has(key) ? 'checked' : ''}>
          <span class="pick-main"><span class="pick-title">${esc(r.title)}</span>
          <span class="pick-meta num">${esc(meta)}</span>
          ${r.snippet ? `<span class="pick-snip">${esc(r.snippet)}</span>` : ''}</span>
        </label>`;
      })
      .join('')}</div>` +
    (!all && results.length > PICK_LIMIT
      ? `<button type="button" class="btn btn-ghost btn-block" data-more="${kind}">Show ${results.length - PICK_LIMIT} more</button>`
      : '');
}

async function searchPicker(kind, q) {
  const sec = $(`[data-picker="${kind}"]`);
  if (!sec) return;
  const seq = (sec._seq = (sec._seq || 0) + 1);
  $('.results', sec).innerHTML =
    `<div class="group">${'<div class="pick"><span class="skel sk sk-70"></span></div>'.repeat(2)}</div>`;
  try {
    const { results } = await api(
      `/api/sources/${kind}?q=${encodeURIComponent(q)}`,
    );
    if (seq === sec._seq) renderResults(kind, results);
  } catch (e) {
    if (seq === sec._seq)
      $('.results', sec).innerHTML = `<p class="err">${esc(e.message)}</p>`;
  }
}

function dwFormHtml() {
  const dw = S.dw;
  return `
    <div class="field"><label class="label" for="dw-ask">What should it be about?</label>
      <textarea class="input textarea" id="dw-ask" rows="3" placeholder="A short note on why I built convos">${esc(dw.ask)}</textarea></div>
    <div class="dw-row">
      <div class="field"><span class="label" id="l-dwkind">Kind</span>
        <div class="seg" role="group" aria-labelledby="l-dwkind" id="dw-kind">
          <button type="button" data-v="note" aria-pressed="${dw.kind !== 'story'}">Note</button>
          <button type="button" data-v="story" aria-pressed="${dw.kind === 'story'}">Story</button>
        </div></div>
      <div class="field"><label class="label" for="dw-project">Project</label>
        <select class="input" id="dw-project"><option value="">None</option>${S.projects
          .map(
            (p) =>
              `<option value="${esc(p.slug)}" ${p.slug === dw.project ? 'selected' : ''}>${esc(p.name)}</option>`,
          )
          .join('')}</select></div>
    </div>
    <p class="label">Sources are optional. Without them Claude writes only from your words above.</p>
    ${pickerHtml('voicenotes', 'Voice notes', 'Search voice notes')}
    ${pickerHtml('sessions', 'Coding sessions', 'Search sessions')}`;
}

function wireDraftForm(sheet) {
  const body = $('.sheet-body', sheet);
  const timers = {};
  body.addEventListener('input', (e) => {
    if (e.target.id === 'dw-ask') {
      S.dw.ask = e.target.value;
      grow(e.target);
    }
    const sec = e.target.closest('[data-picker]');
    if (sec && e.target.type === 'search') {
      clearTimeout(timers[sec.dataset.picker]);
      timers[sec.dataset.picker] = setTimeout(
        () => searchPicker(sec.dataset.picker, e.target.value),
        280,
      );
    }
  });
  body.addEventListener('change', (e) => {
    if (e.target.id === 'dw-project') S.dw.project = e.target.value;
    const sec = e.target.closest('[data-picker]');
    if (sec && e.target.type === 'checkbox') {
      const kind = sec.dataset.picker;
      const r = (sec._results || []).find(
        (x) => (kind === 'voicenotes' ? x.file : x.id) === e.target.value,
      );
      if (e.target.checked && r)
        S.dw[kind].set(e.target.value, { key: e.target.value, title: r.title });
      else S.dw[kind].delete(e.target.value);
      renderPicked(kind);
    }
  });
  body.addEventListener('click', (e) => {
    const k = e.target.closest('#dw-kind button');
    if (k) {
      S.dw.kind = k.dataset.v;
      $$('#dw-kind button').forEach((b) =>
        b.setAttribute('aria-pressed', String(b === k)),
      );
    }
    const un = e.target.closest('[data-unpick]');
    if (un) {
      const kind = un.closest('[data-picker]').dataset.picker;
      S.dw[kind].delete(un.dataset.unpick);
      renderPicked(kind);
    }
    const more = e.target.closest('[data-more]');
    if (more) {
      const sec = more.closest('[data-picker]');
      renderResults(more.dataset.more, sec._results || [], true);
    }
  });
  ['voicenotes', 'sessions'].forEach((k) => {
    renderPicked(k);
    searchPicker(k, '');
  });
}

function openDraftSheet() {
  if (S.job && S.job.status === 'running') return openProgressSheet();
  const sheet = openSheet({
    title: 'Draft with Claude',
    full: isMobile(),
    body: dwFormHtml(),
    foot: `<button type="button" class="btn btn-primary btn-lg" data-act="start">${icon('sparkles', 16)}Start draft</button>`,
    onClose: () =>
      location.hash === '#/draft' && history.replaceState(null, '', '#/'),
  });
  sheet.classList.add('sheet-wide');
  wireDraftForm(sheet);
}

async function startDraft() {
  const dw = S.dw;
  const ask = ($('#dw-ask')?.value || dw.ask).trim();
  if (!ask) {
    $('#dw-ask').setAttribute('aria-invalid', 'true');
    $('#dw-ask').focus();
    toast('Say what the note should be about.');
    return;
  }
  const btn = $('[data-act="start"]');
  if (btn) btn.disabled = true;
  try {
    S.job = await api('/api/draft', {
      method: 'POST',
      body: {
        ask,
        kind: dw.kind,
        project: dw.project,
        voicenotes: [...dw.voicenotes.keys()],
        sessions: [...dw.sessions.keys()],
      },
    });
    S.job.localStart = Date.now() - S.job.seconds * 1000;
    try {
      sessionStorage.setItem('draft-job', S.job.id);
    } catch {}
    pollJob();
    openProgressSheet();
  } catch (e) {
    if (btn) btn.disabled = false;
    toast(e.message);
  }
}

function progressHtml() {
  const j = S.job;
  if (j.status === 'failed') {
    return `<div class="verdict bad"><strong>The draft didn't work.</strong><p>${esc(j.error)}</p></div>`;
  }
  return `<div class="working">
    <span class="pulse" aria-hidden="true"></span>
    <h3>Claude is writing your draft</h3>
    <p class="elapsed num" id="elapsed">${fmtTime(j.seconds || 0)}</p>
    <p class="note-line">It reads your sources first, then writes. This usually takes a few minutes. You can close this. It keeps going.</p>
  </div>`;
}

function openProgressSheet() {
  const failed = S.job?.status === 'failed';
  openSheet({
    title: 'Draft with Claude',
    body: progressHtml(),
    foot: failed
      ? `<button type="button" class="btn btn-soft btn-lg" data-act="dismiss-job">Close</button><button type="button" class="btn btn-primary btn-lg" data-act="retry">Try again</button>`
      : `<button type="button" class="btn btn-soft btn-lg" data-act="hide">Hide</button>`,
    onClose: () => {
      if (location.hash === '#/draft') history.replaceState(null, '', '#/');
      renderJobPill();
    },
  });
}

let pollTimer = null,
  tickTimer = null;
function pollJob() {
  clearInterval(pollTimer);
  clearInterval(tickTimer);
  tickTimer = setInterval(() => {
    if (!S.job || S.job.status !== 'running') return;
    const s = Math.round((Date.now() - S.job.localStart) / 1000);
    const el = $('#elapsed');
    if (el) el.textContent = fmtTime(s);
    const pill = $('#job-elapsed');
    if (pill) pill.textContent = fmtTime(s);
  }, 1000);
  pollTimer = setInterval(async () => {
    if (!S.job) return clearInterval(pollTimer);
    try {
      const j = await api(`/api/jobs/${S.job.id}`);
      S.job = { ...j, localStart: S.job.localStart };
    } catch (e) {
      S.job = { ...S.job, status: 'failed', error: e.message };
    }
    if (S.job.status === 'running') return;
    clearInterval(pollTimer);
    clearInterval(tickTimer);
    try {
      sessionStorage.removeItem('draft-job');
    } catch {}
    onJobEnd();
  }, 2000);
}

async function onJobEnd() {
  const j = S.job;
  const open = sheetOpen() && $('.working');
  if (j.status === 'done') {
    S.job = null;
    S.dw = {
      ask: '',
      kind: 'note',
      project: '',
      voicenotes: new Map(),
      sessions: new Map(),
    };
    const msg = j.flags?.length
      ? `Draft ready. Check: ${j.flags.join(', ')}`
      : 'Draft ready';
    if (open || location.hash === '#/draft') {
      await closeSheet();
      location.hash = `#/edit/${j.slug}`;
      toast(msg);
    } else {
      renderJobPill();
      toast(msg, () => (location.hash = `#/edit/${j.slug}`), 'Open');
    }
  } else {
    if (open) openProgressSheet();
    else {
      renderJobPill();
      toast("The draft didn't work.", () => openProgressSheet(), 'Why');
    }
  }
}

function renderJobPill() {
  const slot = $('#job-slot');
  if (!slot) return;
  const j = S.job;
  if (!j) return (slot.innerHTML = '');
  const failed = j.status === 'failed';
  slot.innerHTML = `<button type="button" class="job-pill" data-act="job">
    ${failed ? icon('x', 16) : '<span class="pulse sm" aria-hidden="true"></span>'}
    <span>${failed ? "The draft didn't work" : 'Claude is drafting'}</span>
    ${failed ? '' : `<span class="num muted" id="job-elapsed">${fmtTime(Math.round((Date.now() - j.localStart) / 1000))}</span>`}
    ${icon('chevron-right', 16)}
  </button>`;
}

async function resumeJob() {
  let id;
  try {
    id = sessionStorage.getItem('draft-job');
  } catch {}
  if (!id) return;
  try {
    const j = await api(`/api/jobs/${id}`);
    S.job = { ...j, localStart: Date.now() - j.seconds * 1000 };
    if (j.status === 'running') pollJob();
    else {
      try {
        sessionStorage.removeItem('draft-job');
      } catch {}
      if (j.status === 'failed') renderJobPill();
      else S.job = null;
    }
    renderJobPill();
  } catch {
    try {
      sessionStorage.removeItem('draft-job');
    } catch {}
  }
}

/* ── ship status: checks, commit, push ───────────────────── */
let shipTimer = null;

function shipHtml(j) {
  if (!j) return '';
  if (j.status === 'running')
    return `<div class="ship ship-run" role="status"><span class="pulse sm" aria-hidden="true"></span>
      <span><b>${esc(j.label)}.</b> ${esc(j.stageText)}…</span><span class="num muted">${fmtTime(j.seconds || 0)}</span></div>`;
  const warn = j.warnings?.length
    ? `<p class="ship-warn">Worth a look: ${esc(j.warnings.join(' '))}</p>`
    : '';
  if (j.status === 'done')
    return `<div class="verdict ok ship" role="status">
      <p><b>${j.changed === false ? 'Nothing new to publish.' : 'Done. Live on the site in about a minute.'}</b>
      ${j.commit ? (j.url ? `<a href="${esc(j.url)}" target="_blank" rel="noopener">Commit ${esc(j.commit)}</a>` : `Commit ${esc(j.commit)}`) : ''}</p>${warn}</div>`;
  return `<div class="verdict bad ship" role="alert">
    <p><b>${esc(j.error)}</b>${j.reverted ? ' Your files are back the way they were.' : ''}</p>
    ${j.output ? `<details><summary>Details</summary><pre>${esc(j.output)}</pre></details>` : ''}
    <button type="button" class="btn btn-soft" data-act="ship-ok">OK</button></div>`;
}

function renderShip() {
  const slot = $('#ship-slot');
  if (slot) slot.innerHTML = shipHtml(S.ship);
}

function watchShip(ship) {
  S.ship = ship;
  renderShip();
  clearTimeout(shipTimer);
  const tick = async () => {
    try {
      S.ship = await api(`/api/ships/${S.ship.id}`);
    } catch (e) {
      S.ship = { ...S.ship, status: 'failed', error: e.message };
    }
    renderShip();
    if (S.ship.status === 'running') shipTimer = setTimeout(tick, 1200);
    else shipDone(S.ship);
  };
  shipTimer = setTimeout(tick, 800);
}

async function shipDone(j) {
  if (j.status === 'done') {
    toast(j.changed === false ? 'Already live' : 'Live in about a minute');
    return;
  }
  toast("That didn't go out.");
  // A failed publish puts the note back as a draft: reload what is on disk.
  // A failed edit of a live note keeps your text here, unsaved, to fix.
  if (S.view === 'edit' && S.editor && j.reverted) {
    try {
      const post = await api(`/api/posts/${encodeURIComponent(S.editor.slug)}`);
      if (post.draft !== S.editor.post.draft) {
        S.editor.post = post;
        renderEditor();
      } else {
        S.editor.saved = '';
        markDirty();
      }
    } catch {}
  }
  // A failed site text save: the file is back as it was; keep the edits here.
  if (S.view === 'site-file' && S.site && j.reverted) {
    try {
      S.site.file = await api(
        `/api/site?path=${encodeURIComponent(S.site.path)}`,
      );
      markSiteDirty();
    } catch {}
  }
}

/* ── site text ───────────────────────────────────────────── */
async function showSiteList() {
  S.view = 'site';
  S.editor = null;
  S.site = null;
  view().innerHTML = `
    <header class="topbar">
      <a class="btn btn-ghost btn-icon" href="#/" aria-label="Back to notes">${icon('arrow-left')}</a>
      <h1>Site text</h1>
    </header>
    <p class="note-line">The words and on/off switches the site uses. Saving runs the checks, commits the file and pushes it, so it is live in about a minute and kept in git.</p>
    <div id="site-files"><div class="group rows">${'<div class="row"><span class="skel sk sk-60"></span></div>'.repeat(3)}</div></div>`;
  slideIn(view(), 1);
  try {
    const { files } = await api('/api/site');
    const groups = [...new Set(files.map((f) => f.group))];
    $('#site-files').innerHTML = files.length
      ? groups
          .map(
            (g) => `<h2 class="group-label">${esc(g || 'Files')}</h2>
          <div class="group rows">${files
            .filter((f) => f.group === g)
            .map(
              (
                f,
              ) => `<a class="row enter" href="#/site/${encodeURIComponent(f.path)}">
              <span class="row-main"><span class="row-title">${esc(f.label)}</span>
              <span class="row-meta">${esc(f.path)}</span></span>${icon('chevron-right', 16)}</a>`,
            )
            .join('')}</div>`,
          )
          .join('')
      : `<div class="empty"><p>No site text files found.</p></div>`;
  } catch (e) {
    $('#site-files').innerHTML =
      `<div class="verdict bad">${esc(e.message)}</div>`;
  }
}

function siteFieldHtml(f) {
  const label = `${esc(f.key || 'Text')} <span class="muted num">line ${f.line}</span>`;
  if (f.kind === 'boolean')
    return `<label class="sf sf-bool" data-i="${f.index}">
      <span class="sf-label">${label}</span>
      <input type="checkbox" class="switch" data-i="${f.index}" ${f.value ? 'checked' : ''} aria-label="${esc(f.key || 'Switch')}"></label>`;
  return `<div class="sf" data-i="${f.index}">
    <label class="sf-label" for="sf-${f.index}">${label}</label>
    <textarea class="input textarea" id="sf-${f.index}" data-i="${f.index}" rows="1">${esc(f.value)}</textarea></div>`;
}

function siteChanges() {
  const st = S.site;
  const changes = [];
  for (const f of st.file.fields) {
    const el = $(`[data-i="${f.index}"].switch, textarea[data-i="${f.index}"]`);
    if (!el) continue;
    const value = f.kind === 'boolean' ? el.checked : el.value;
    if (value !== f.value) changes.push({ index: f.index, value });
  }
  return changes;
}

function markSiteDirty() {
  const st = S.site;
  if (!st) return;
  const n = siteChanges().length;
  st.dirty = n > 0;
  const btn = $('#site-save');
  btn.className = `btn ${n ? 'btn-primary' : 'btn-soft'}`;
  btn.disabled = !n;
  btn.textContent = n ? `Publish ${n}` : 'Saved';
  btn.title = n ? `Save and publish ${plural(n, 'change')}` : '';
}

function filterSite(q) {
  const t = q.trim().toLowerCase();
  for (const f of S.site.file.fields) {
    const el = $(`.sf[data-i="${f.index}"]`);
    if (!el) continue;
    el.hidden = !!t && !`${f.key} ${f.value}`.toLowerCase().includes(t);
  }
}

async function loadSiteFile(p, keepShip = false) {
  S.view = 'site-file';
  S.editor = null;
  if (!keepShip) S.ship = null;
  view().innerHTML = `<div class="topbar"><span class="skel sk sk-40"></span></div>`;
  try {
    const file = await api(`/api/site?path=${encodeURIComponent(p)}`);
    S.site = { path: p, file, dirty: false };
    const bools = file.fields.filter((f) => f.kind === 'boolean');
    const texts = file.fields.filter((f) => f.kind === 'string');
    view().innerHTML = `
      <header class="topbar ed-top">
        <a class="btn btn-ghost btn-icon" href="#/site" aria-label="Back to site text">${icon('arrow-left')}</a>
        <h1 class="sf-title">${esc(file.label)}</h1>
        <button type="button" id="site-save" class="btn btn-soft" disabled>Saved</button>
      </header>
      <div id="ship-slot" class="ship-slot"></div>
      <p class="note-line">${esc(file.path)}. Only the words and switches can change here, never the code around them.</p>
      ${bools.length ? `<h2 class="group-label">On/off</h2><div class="group sf-group">${bools.map(siteFieldHtml).join('')}</div>` : ''}
      ${
        texts.length
          ? `<div class="list-tools"><h2 class="group-label">Text</h2>
        <label class="search">${icon('search', 16)}<input class="input" type="search" id="sf-q" placeholder="Find text" aria-label="Find text" autocomplete="off"></label></div>
        <div class="group sf-group">${texts.map(siteFieldHtml).join('')}</div>`
          : ''
      }`;
    $$('.sf textarea').forEach((t) => requestAnimationFrame(() => grow(t)));
    $('#sf-q')?.addEventListener('input', (e) => filterSite(e.target.value));
    if (S.ship) renderShip();
    slideIn(view(), 1);
  } catch (e) {
    view().innerHTML = `<header class="topbar"><a class="btn btn-ghost btn-icon" href="#/site" aria-label="Back">${icon('arrow-left')}</a></header>
      <div class="empty"><p>${esc(e.message)}</p></div>`;
  }
}

async function saveSite() {
  const st = S.site;
  const changes = siteChanges();
  if (!changes.length) return;
  const btn = $('#site-save');
  btn.disabled = true;
  try {
    const { ship, ...file } = await api('/api/site', {
      method: 'PUT',
      body: { path: st.path, hash: st.file.hash, changes },
    });
    st.file = file;
    st.dirty = false;
    markSiteDirty();
    watchShip(ship);
  } catch (e) {
    btn.disabled = false;
    toast(e.message);
  }
}

/* ── events ──────────────────────────────────────────────── */
document.addEventListener('click', async (e) => {
  const t = e.target.closest(
    '[data-act],[data-tab],[data-mode],#save,#site-save,#f-kind button,#f-topics .chip',
  );
  if (!t) return;
  if (t.dataset.tab) {
    if (S.tab === t.dataset.tab) return;
    const dir = t.dataset.tab === 'published' ? 1 : -1;
    S.tab = t.dataset.tab;
    history.replaceState(
      null,
      '',
      S.tab === 'published' ? '#/published' : '#/',
    );
    renderRows();
    slideIn($('#rows'), dir);
    return;
  }
  if (t.dataset.mode) return setMode(t.dataset.mode);
  if (t.id === 'save') return save();
  if (t.id === 'site-save') return saveSite();
  if (t.closest('#f-kind')) {
    $$('#f-kind button').forEach((b) =>
      b.setAttribute('aria-pressed', String(b === t)),
    );
    return markDirty();
  }
  if (t.closest('#f-topics')) {
    t.setAttribute(
      'aria-pressed',
      String(t.getAttribute('aria-pressed') !== 'true'),
    );
    return markDirty();
  }
  switch (t.dataset.act) {
    case 'new':
      return (location.hash = '#/new');
    case 'draft':
      return (location.hash = '#/draft');
    case 'clear':
      S.q = '';
      $('#q').value = '';
      return renderRows();
    case 'publish':
      return publish();
    case 'unpublish':
      return unpublish();
    case 'ask-delete':
      return askDelete();
    case 'keep':
      $('#del-slot').innerHTML =
        `<button type="button" class="btn btn-ghost btn-block danger" data-act="ask-delete">${icon('trash', 16)}Delete draft</button>`;
      return;
    case 'delete':
      return del();
    case 'start':
      return startDraft();
    case 'hide':
      return closeSheet();
    case 'job':
      return S.job?.status === 'failed'
        ? openProgressSheet()
        : openProgressSheet();
    case 'ship-ok':
      S.ship = null;
      return renderShip();
    case 'dismiss-job':
      S.job = null;
      return closeSheet();
    case 'retry':
      S.job = null;
      await closeSheet();
      return openDraftSheet();
  }
});

/** Add a new topic chip from the editor's topic box. */
function addTopic(input) {
  const raw = input.value.replace(/\s+/g, ' ').trim();
  if (!raw) return;
  const name = raw[0].toUpperCase() + raw.slice(1);
  const wrap = $('#f-topics');
  const same = $$('.chip', wrap).find(
    (c) => c.dataset.v.toLowerCase() === name.toLowerCase(),
  );
  if (same) same.setAttribute('aria-pressed', 'true');
  else
    wrap.insertAdjacentHTML(
      'beforeend',
      `<button type="button" class="chip" data-v="${esc(name)}" aria-pressed="true">${esc(name)}</button>`,
    );
  input.value = '';
  markDirty();
}

document.addEventListener('keydown', (e) => {
  if (e.target.id === 'f-topic-new' && e.key === 'Enter') {
    e.preventDefault();
    return addTopic(e.target);
  }
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') {
    e.preventDefault();
    if (S.view === 'edit') save();
    if (S.view === 'site-file') saveSite();
    return;
  }
  if (e.metaKey || e.ctrlKey || e.altKey || sheetOpen()) return;
  if (e.target.closest('input,textarea,select,[contenteditable]')) return;
  if (S.view === 'list' && e.key === 'n') {
    e.preventDefault();
    location.hash = '#/new';
  } else if (S.view === 'list' && e.key === '/') {
    e.preventDefault();
    $('#q')?.focus();
  }
});

const inEditor = (e) =>
  S.view === 'edit' && S.editor && e.target.closest?.('#view');
document.addEventListener('input', (e) => {
  if (!inEditor(e)) return;
  if (e.target.matches('textarea')) grow(e.target);
  markDirty();
});
document.addEventListener('change', (e) => inEditor(e) && markDirty());
document.addEventListener('input', (e) => {
  if (S.view !== 'site-file' || !e.target.matches?.('[data-i]')) return;
  if (e.target.matches('textarea')) grow(e.target);
  markSiteDirty();
});
document.addEventListener('change', (e) => {
  if (S.view === 'site-file' && e.target.matches?.('.switch')) markSiteDirty();
});

addEventListener('beforeunload', (e) => {
  if (S.editor?.dirty || (S.view === 'site-file' && S.site?.dirty)) {
    e.preventDefault();
    e.returnValue = '';
  }
});

/* ── router ──────────────────────────────────────────────── */
let lastHash = location.hash;
async function route() {
  const h = location.hash || '#/';
  // Leaving the editor with changes: save first, stay if that fails.
  if (S.editor?.dirty && !h.startsWith(`#/edit/${S.editor.slug}`)) {
    if (!(await save({ quiet: true }))) {
      history.replaceState(null, '', lastHash);
      return;
    }
    toast('Saved');
  }
  if (
    S.view === 'site-file' &&
    S.site?.dirty &&
    !confirm('Leave without saving these changes?')
  ) {
    history.replaceState(null, '', lastHash);
    return;
  }
  lastHash = h;
  if (h === '#/site') return showSiteList();
  const sf = /^#\/site\/(.+)$/.exec(h);
  if (sf) return loadSiteFile(decodeURIComponent(sf[1]));
  const m = /^#\/edit\/([a-z0-9-]+)$/.exec(h);
  if (m) {
    if (sheetOpen()) await closeSheet(true);
    return showEditor(m[1]);
  }
  if (h === '#/published') return showList('published');
  await showList(
    S.view === 'list' ? undefined : h === '#/' ? 'drafts' : undefined,
  );
  if (h === '#/draft') {
    await loadProjects();
    openDraftSheet();
  } else if (h === '#/new') openNewSheet();
}

addEventListener('hashchange', route);
resumeJob().finally(route);
