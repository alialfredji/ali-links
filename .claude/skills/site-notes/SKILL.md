---
name: site-notes
description: Draft notes and project stories for Ali's personal website from his own voice notes, AI coding sessions and repos. Use when Ali asks to "write a note about…", "turn this voice note into a note", "draft a site note", "write up <project> for the site", or to fill the notes inbox. Drafts only; Ali publishes from the admin.
---

# Site notes

Notes are Markdown files. Drafts are private; published notes are public.

- Drafts: `drafts/notes/<slug>.md` (git-ignored, never commit).
- Published: `src/content/notes/<slug>.md`. Never write here. Ali publishes
  from the admin (`pnpm admin`, then http://127.0.0.1:4401). Publish runs the
  checks, commits only that note and pushes to `main`; the site is live in
  about a minute.

## Steps

1. Read `admin/draft-prompt.md` (format, voice and banned patterns),
   `admin/voice-guide.md` if it exists, and `drafts/PRIVATE-RULES.md`
   (what must never be published). Follow all three.
2. Find Ali's own words on the topic:
   - Voice notes: grep `~/Obsidian/Default/daily-voicenotes/` (one file per
     recording), newest first. Read the best matches in full.
   - AI coding sessions: `convos search "<words>" --json --no-refresh`, then
     `convos show <id> --format digest --transcript`.
   - Projects: the repo README, `gh release list -R alialfredji/<repo>`,
     `src/data/showcase.ts` and `src/data/live.json`.
3. Write the draft to `drafts/notes/<slug>.md` with every source listed under
   `sources` (type, label, date, ref). Use his sentences. Never invent lived
   experience. Explain any name or tool the first time, for a stranger.
4. Check: `NODE_ENV=production pnpm check` (validates the frontmatter),
   `node scripts/lint-note.mjs drafts/notes/<slug>.md` (the hard rules that
   block a publish; ignore its `sources` error, publish strips them) and
   the linter `~/.claude/skills/social-post/scripts/lint_post.py` for notes
   or `~/.claude/skills/substack-essay/scripts/lint_essay.py` for stories.
5. Tell Ali the title, the slug and the sources, and that it is waiting in
   the admin's Drafts.
